package com.anviloffate.leaderboard;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Commandes d'administration, fermées tant que ANVIL_ADMIN_TOKEN n'est pas défini. */
@RestController
@RequestMapping("/admin")
public class AdminController {
    private final JdbcClient db;
    private final PlayerService players;
    private final RunService runs;
    private final LeaderboardService leaderboards;
    private final SuspectService suspects;
    private final Settings settings;

    public AdminController(JdbcClient db, PlayerService players, RunService runs, LeaderboardService leaderboards,
                           SuspectService suspects, Settings settings) {
        this.db = db;
        this.players = players;
        this.runs = runs;
        this.leaderboards = leaderboards;
        this.suspects = suspects;
        this.settings = settings;
    }

    /** Joueurs portant ce pseudo, pour trouver l'identifiant à masquer. */
    @GetMapping("/players")
    public List<Map<String, Object>> find(@RequestHeader(name = "X-Admin-Token", required = false) String token, @RequestParam String pseudo) {
        check(token);
        return db.sql("select id, pseudo, hidden, created_at from players where lower(pseudo) = lower(?) order by created_at").param(pseudo)
                .query().listOfRows();
    }

    @PostMapping("/players/{id}/hide")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void hide(@RequestHeader(name = "X-Admin-Token", required = false) String token, @PathVariable UUID id,
                     @RequestParam(defaultValue = "true") boolean hidden) {
        check(token);
        if (!players.setHidden(id, hidden)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Joueur inconnu");
        }
        leaderboards.clearCache();
    }

    /** Joueurs à examiner et pourquoi. */
    @GetMapping("/suspects")
    public List<SuspectService.Suspect> suspects(@RequestHeader(name = "X-Admin-Token", required = false) String token) {
        check(token);
        return suspects.list();
    }

    @PostMapping("/players/{id}/review")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void review(@RequestHeader(name = "X-Admin-Token", required = false) String token, @PathVariable UUID id) {
        check(token);
        if (!suspects.markReviewed(id)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Joueur inconnu");
        }
    }

    @PostMapping("/rebuild")
    public Map<String, Integer> rebuild(@RequestHeader(name = "X-Admin-Token", required = false) String token) {
        check(token);
        int count = runs.rebuild();
        leaderboards.clearCache();
        return Map.of("totals", count);
    }

    private void check(String token) {
        String expected = settings.adminToken();
        if (expected == null || expected.isBlank() || token == null
                || !MessageDigest.isEqual(expected.getBytes(StandardCharsets.UTF_8), token.getBytes(StandardCharsets.UTF_8))) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Introuvable");
        }
    }
}
