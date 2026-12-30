package com.anviloffate.leaderboard;

import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;

/** Réglages « anvil.* » de application.properties. */
@ConfigurationProperties("anvil")
public record Settings(
        List<String> allowedOrigins,
        String adminToken,
        int cacheSeconds,
        int readsPerMinute,
        int writesPerMinute,
        int registrationsPerHour,
        int maxRunSeconds,
        int minVictorySeconds,
        int maxKillsPerSecond,
        double goldPerPlanet,
        int maxBonusGold,
        int lateHours,
        int suspiciousStartPlanet,
        int suspiciousKillsPerSecond,
        int suspiciousRefusals,
        int suspiciousRepeats,
        int suspiciousHoursPerDay,
        List<String> knownCharacters,
        List<String> knownTerritories) {
}
