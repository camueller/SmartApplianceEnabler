/*
 * Copyright (C) 2017 Axel Müller <axel.mueller@avanux.de>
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
import jakarta.xml.bind.annotation.XmlElement;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;

/**
 * A time range being valid from the start time on one day of week until the end time on another day of week.
 */
@XmlAccessorType(XmlAccessType.FIELD)
public class ConsecutiveDaysTimeframe extends AbstractTimeframe implements Timeframe {
    @XmlElement(name = "Start")
    private TimeOfDayOfWeek start;
    @XmlElement(name = "End")
    private TimeOfDayOfWeek end;
    private transient Schedule schedule;

    public ConsecutiveDaysTimeframe() {
    }

    public ConsecutiveDaysTimeframe(TimeOfDayOfWeek start, TimeOfDayOfWeek end) {
        this.start = start;
        this.end = end;
    }

    public TimeOfDayOfWeek getStart() {
        return withDefaultTime(start, DayTimeframe.DEFAULT_START);
    }

    public TimeOfDayOfWeek getEnd() {
        return withDefaultTime(end, DayTimeframe.DEFAULT_END);
    }

    /**
     * The time of day is optional. If omitted, the default for start or end is used.
     */
    private TimeOfDayOfWeek withDefaultTime(TimeOfDayOfWeek timeOfDayOfWeek, TimeOfDay defaultTime) {
        if(timeOfDayOfWeek != null && timeOfDayOfWeek.getHour() == null) {
            return new TimeOfDayOfWeek(timeOfDayOfWeek.getDayOfWeek(),
                    defaultTime.getHour(), defaultTime.getMinute(), defaultTime.getSecond());
        }
        return timeOfDayOfWeek;
    }

    public void setSchedule(Schedule schedule) {
        this.schedule = schedule;
    }

    public Schedule getSchedule() {
        return schedule;
    }

    public List<TimeframeInterval> getIntervals(LocalDateTime now) {
        TimeOfDayOfWeek start = getStart();
        TimeOfDayOfWeek end = getEnd();
        if(start != null && end != null) {
            LocalDateTime earliestStartNextOccurrence = start.toNextOccurrence(now);
            LocalDateTime latestEndNextOccurrence = end.toNextOccurrence(now);
            LocalDateTime earliestStartDateTime = earliestStartNextOccurrence;
            if(latestEndNextOccurrence.isBefore(earliestStartNextOccurrence) && now.isBefore(latestEndNextOccurrence)) {
                earliestStartDateTime = start.toLastOccurrence(now);
            }
            LocalDateTime latestEndDateTime = end.toNextOccurrence(earliestStartDateTime);
            Interval interval = new Interval(earliestStartDateTime, latestEndDateTime);
            TimeframeInterval timeframeInterval = createTimeframeInterval(interval, schedule.getRequest());
            return Collections.singletonList(timeframeInterval);
        }
        return null;
    }

    @Override
    public String toString() {
        String text = "";

        if(getStart() != null) {
            text += getStart().toString();
        }
        else {
            text += "?";
        }
        text += "-";
        if(getEnd() != null) {
            text += getEnd().toString();
        }
        else {
            text += "?";
        }

        return text;
    }
}
