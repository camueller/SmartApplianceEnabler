/*
 * Copyright (C) 2020 Axel Müller <axel.mueller@avanux.de>
 *
 * This program is free software; you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation; either version 2 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License along
 * with this program; if not, write to the Free Software Foundation, Inc.,
 * 51 Franklin Street, Fifth Floor, Boston, MA 02110-1301 USA.
 */

package de.avanux.smartapplianceenabler.schedule;

import de.avanux.smartapplianceenabler.control.Control;
import de.avanux.smartapplianceenabler.meter.Meter;
import de.avanux.smartapplianceenabler.mqtt.ControlMessage;
import de.avanux.smartapplianceenabler.mqtt.MqttClient;
import org.apache.commons.lang3.builder.EqualsBuilder;
import org.apache.commons.lang3.builder.HashCodeBuilder;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import jakarta.xml.bind.annotation.XmlAccessType;
import jakarta.xml.bind.annotation.XmlAccessorType;
import jakarta.xml.bind.annotation.XmlAttribute;
import jakarta.xml.bind.annotation.XmlTransient;
import java.time.Duration;
import java.time.LocalDateTime;

@XmlAccessorType(XmlAccessType.FIELD)
abstract public class AbstractRequest implements Request {
    @XmlAttribute
    private Boolean enabled = true;
    private transient String applianceId;
    private transient Meter meter;
    private transient boolean next;
    private transient boolean enabledBefore;
    private transient int runtimeUntilLastStatusChange;
    private transient ControlMessage lastControlMessage;
    private transient LocalDateTime controlStatusChangedAt;
    private transient Boolean acceptControlRecommendations;
    protected transient TimeframeInterval timeframeInterval;
    private transient MqttClient mqttClient;
    private transient ControlMessage controlMessage;

    public AbstractRequest() {
    }

    protected Logger getLogger() {
        return LoggerFactory.getLogger(AbstractRequest.class);
    }

    protected MqttClient getMqttClient() {
        if(mqttClient == null) {
            mqttClient = new MqttClient(applianceId, getClass());
        }
        return mqttClient;
    }

    public void setMqttClient(MqttClient mqttClient) {
        this.mqttClient = mqttClient;
    }

    public void disconnectMqttClient() {
        if(mqttClient != null) {
            mqttClient.disconnect();
            mqttClient = null;
        }
    }

    public void setApplianceId(String applianceId) {
        this.applianceId = applianceId;
    }

    protected String getApplianceId() {
        return applianceId;
    }

    public void setMeter(Meter meter) {
        this.meter = meter;
    }

    protected Meter getMeter() {
        return meter;
    }

    protected ControlMessage getControlMessage() {
        return controlMessage;
    }

    public void setTimeframeInterval(TimeframeInterval timeframeInterval) {
        this.timeframeInterval = timeframeInterval;
    }

    abstract public Integer getMin(LocalDateTime now);

    abstract public Integer getMax(LocalDateTime now);

    @Override
    public Integer getMinOrMax(LocalDateTime now) {
        return getMin(now) != null ? getMin(now) : getMax(now);
    }

    @Override
    public boolean isNext() {
        return next;
    }

    @Override
    public void setNext(boolean next) {
        this.next = next;
    }

    @Override
    public boolean isEnabled() {
        return enabled;
    }

    @Override
    public void setEnabled(boolean enabled) {
        boolean newlyEnabled = enabled && !Boolean.TRUE.equals(this.enabled);
        this.enabled = enabled;
        if(newlyEnabled && timeframeInterval != null) {
            // the window of a duration based timeframe starts when the request is enabled
            timeframeInterval.adjustToDuration(LocalDateTime.now());
        }
    }

    @Override
    public boolean isEnabledBefore() {
        return enabledBefore;
    }

    protected void resetEnabledBefore() {
        this.enabledBefore = false;
    }

    public boolean isActive() {
        return this.timeframeInterval != null
                && this.timeframeInterval.getState() == TimeframeIntervalState.ACTIVE;
    }

    protected boolean isExpired() {
        return this.timeframeInterval != null
                && this.timeframeInterval.getState() == TimeframeIntervalState.EXPIRED;
    }

    public boolean isControlOn() {
        return controlMessage != null && controlMessage.on;
    }

    @Override
    public Boolean isAcceptControlRecommendations() {
        return this.acceptControlRecommendations;
    }

    @Override
    public void setAcceptControlRecommendations(Boolean acceptControlRecommendations) {
        this.acceptControlRecommendations = acceptControlRecommendations;
    }

    @Override
    public void init() {
        getMqttClient().subscribe(Control.TOPIC, true, true, (topic, message) -> {
            if(message instanceof ControlMessage) {
                controlMessage = (ControlMessage) message;
                getLogger().trace("{}: MQTT message received: {}", applianceId, controlMessage);
                if ((isActive() || isExpired()) && (lastControlMessage == null || lastControlMessage.on != controlMessage.on)) {
                    if (controlMessage.on) {
                        enabledBefore = true;
                        if (meter != null) {
                            meter.startEnergyMeter();
                        }
                    } else {
                        if (meter != null) {
                            meter.stopEnergyMeter();
                        }
                        runtimeUntilLastStatusChange += getSecondsSinceStatusChange(controlMessage.getTime());
                    }
                    controlStatusChangedAt = controlMessage.getTime();
                }
                lastControlMessage = controlMessage;
            }
        });
    }

    @Override
    public void update() {
    }

    @Override
    public void remove() {
        getMqttClient().unsubscribe(Control.TOPIC);
        disconnectMqttClient();
    }

    @Override
    public void timeframeIntervalCreated(LocalDateTime now, TimeframeInterval timeframeInterval) {
    }

    @Override
    public void activeIntervalChanged(LocalDateTime now, String applianceId, TimeframeInterval deactivatedInterval, TimeframeInterval activatedInterval, boolean wasRunning) {
    }

    @Override
    public Integer getRuntime(LocalDateTime now) {
        if(isEnabledBefore()) {
            return runtimeUntilLastStatusChange + (isControlOn() ? getSecondsSinceStatusChange(now) : 0);
        }
        return 0;
    }

    protected void resetRuntime() {
        runtimeUntilLastStatusChange = 0;
    }

    @Override
    public LocalDateTime getControlStatusChangedAt() {
        return controlStatusChangedAt;
    }

    protected int getSecondsSinceStatusChange(LocalDateTime now) {
        try {
            if(controlStatusChangedAt != null && now != null) {
                return Long.valueOf(
                        Duration.between(controlStatusChangedAt, LocalDateTime.from(now)).toSeconds()).intValue();
            }
        }
        catch(IllegalArgumentException e) {
            getLogger().warn("{} Invalid interval: start={} end={}", getApplianceId(), controlStatusChangedAt,
                    now);
        }
        return 0;
    }

    @Override
    public String toString() {
        return isEnabled() ? "ENABLED" : "DISABLED";
    }

    @Override
    public abstract String toString(LocalDateTime now);

    @Override
    public abstract String toString(LocalDateTime now, boolean includeTimeframeInterval);
}
