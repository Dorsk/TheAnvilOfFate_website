package com.anviloffate.leaderboard;

import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.temporal.TemporalAdjusters;

/** Périodes de classement, en temps universel. La semaine commence le lundi. */
public enum Period {
    DAY, WEEK, MONTH, ALL;

    /** Premier jour de la période qui contient cet instant. */
    public LocalDate startOf(Instant instant) {
        LocalDate day = LocalDate.ofInstant(instant, ZoneOffset.UTC);
        return switch (this) {
            case DAY -> day;
            case WEEK -> day.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
            case MONTH -> day.withDayOfMonth(1);
            case ALL -> LocalDate.EPOCH;
        };
    }

    /** Premier jour de la période suivante. */
    public LocalDate endOf(LocalDate start) {
        return switch (this) {
            case DAY -> start.plusDays(1);
            case WEEK -> start.plusWeeks(1);
            case MONTH -> start.plusMonths(1);
            case ALL -> LocalDate.of(9999, 1, 1);
        };
    }

    public String key() {
        return name().toLowerCase();
    }
}
