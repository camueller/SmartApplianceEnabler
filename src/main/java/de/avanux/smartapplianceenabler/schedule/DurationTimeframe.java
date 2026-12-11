/*
 * Copyright (C) 2026 Axel Müller <axel.mueller@avanux.de>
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

import jakarta.xml.bind.annotation.XmlAccessType;
import jakarta.xml.bind.annotation.XmlAccessorType;
import jakarta.xml.bind.annotation.XmlAttribute;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;

/**
 * A time range starting immediately and ending after the given number of seconds.
 */
@XmlAccessorType(XmlAccessType.FIELD)
public class DurationTimeframe extends AbstractTimeframe implements Timeframe {
    @XmlAttribute
    private Integer duration;
    private transient Schedule schedule;

    public DurationTimeframe() {
    }

    public DurationTimeframe(Integer duration) {
        this.duration = duration;
    }

    public Integer getDuration() {
        return duration;
    }

    public void setSchedule(Schedule schedule) {
        this.schedule = schedule;
    }

    public Schedule getSchedule() {
        return schedule;
    }

    @Override
    public List<TimeframeInterval> getIntervals(LocalDateTime now) {
        if(duration != null) {
            Interval interval = new Interval(now, now.plusSeconds(duration));
            TimeframeInterval timeframeInterval = createTimeframeInterval(interval, schedule.getRequest());
            timeframeInterval.setDurationSeconds(duration);
            return Collections.singletonList(timeframeInterval);
        }
        return Collections.emptyList();
    }

    @Override
    public String toString() {
        return "duration=" + (duration != null ? duration + "s" : "?");
    }
}
