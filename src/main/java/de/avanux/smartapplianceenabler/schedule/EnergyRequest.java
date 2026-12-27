/*
 * Copyright (C) 2018 Axel Müller <axel.mueller@avanux.de>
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

import de.avanux.smartapplianceenabler.meter.Meter;
import de.avanux.smartapplianceenabler.mqtt.EVChargerSocChangedEvent;
import de.avanux.smartapplianceenabler.mqtt.MeterMessage;
import de.avanux.smartapplianceenabler.mqtt.MqttEventName;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import jakarta.xml.bind.annotation.XmlAccessType;
import jakarta.xml.bind.annotation.XmlAccessorType;
import jakarta.xml.bind.annotation.XmlAttribute;
import jakarta.xml.bind.annotation.XmlType;
import java.time.LocalDateTime;

@XmlAccessorType(XmlAccessType.FIELD)
@XmlType(propOrder = { "min", "max" })
public class EnergyRequest extends AbstractEnergyRequest implements Request {
    @XmlAttribute
    private Integer min;
    @XmlAttribute
    private Integer max;
    private transient double energyMetered;

    public EnergyRequest() {
    }

    public EnergyRequest(Integer min, Integer max) {
        this.min = min;
        this.max = max;
    }

    protected Logger getLogger() {
        return LoggerFactory.getLogger(EnergyRequest.class);
    }

    @Override
    public void init() {
        super.init();
        getMqttClient().subscribe(Meter.TOPIC, true, (topic, message) -> {
            if(isActive()) {
                var energy = ((MeterMessage) message).energy;
                if(energy > energyMetered) {
                    energyMetered = energy;
                }
            }
        });
        getMqttClient().subscribe(MqttEventName.EVChargerSocChanged, (topic, message) -> {
            if(message instanceof EVChargerSocChangedEvent) {
                setChargeLoss(((EVChargerSocChangedEvent) message).getChargeLoss());
            }
        });
    }

    public void remove() {
        super.remove();
        getMqttClient().unsubscribe(Meter.TOPIC);
        getMqttClient().unsubscribe(MqttEventName.EVChargerSocChanged);
    }

    @Override
    public boolean isUsingOptionalEnergy(LocalDateTime now) {
        Integer min = getMin(now);
        return min != null && min == 0 && getMax(now) > 0;
    }

    @Override
    public Boolean isAcceptControlRecommendations() {
        return super.isAcceptControlRecommendations() != null ? super.isAcceptControlRecommendations() : true;
    }

    public Integer getMin(LocalDateTime now) {
        if(this.min != null) {
            var min = applyChargeLoss(this.min) - getMeteredEnergy();
            return min > 0 ? min : 0;
        }
        return null;
    }

    public void setMin(Integer min) {
        this.min = min;
    }

    public Integer getMax(LocalDateTime now) {
        var max = this.max != null ? applyChargeLoss(this.max) - getMeteredEnergy() : 0;
        return max > 0 ? max : 0;
    }

    private int applyChargeLoss(int energy) {
        return Double.valueOf(energy * getChargeLossFactor()).intValue();
    }

    private int getMeteredEnergy() {
        return Double.valueOf(energyMetered * 1000.0f).intValue();
    }

    @Override
    public boolean isFinished(LocalDateTime now) {
        return getMax(now) <= 0;
    }

    public void setMax(Integer max) {
        this.max = max;
    }

    @Override
    public String toString() {
        return toString(LocalDateTime.now());
    }

    @Override
    public String toString(LocalDateTime now) {
        return toString(LocalDateTime.now(), true);
    }

    @Override
    public String toString(LocalDateTime now, boolean includeTimeframeInterval) {
        String text = super.toString();
        if(this.timeframeInterval != null && includeTimeframeInterval) {
            text += "::";
            text += this.timeframeInterval.toString(now, false);
        }
        text += "/";
        if(min != null) {
            text += getMin(now).toString();
        }
        else {
            text += "_";
        }
        text += "Wh/";
        text += getMax(now).toString();
        text += "Wh";
        return text;
    }
}
