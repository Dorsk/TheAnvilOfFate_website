package com.anviloffate.leaderboard;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.jdbc.core.simple.JdbcClient;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/** Service complet sur une vraie base PostgreSQL de test (scripts/test.ps1). */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {
        "anvil.admin-token=test-admin", "anvil.registrations-per-hour=100000", "anvil.writes-per-minute=100000",
        "anvil.reads-per-minute=100000"})
class LeaderboardTest {

    /** Horloge que le test déplace. */
    static class TestClock extends Clock {
        Instant now = Instant.parse("2026-12-30T12:00:00Z"); // mercredi

        @Override
        public ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            return this;
        }

        @Override
        public Instant instant() {
            return now;
        }
    }

    @TestConfiguration
    static class Config {
        @Bean
        @Primary
        TestClock testClock() {
            return new TestClock();
        }
    }

    record Player(String id, String auth) {
    }

    @LocalServerPort
    int port;
    @Autowired
    TestClock clock;
    @Autowired
    JdbcClient db;
    @Autowired
    LeaderboardService leaderboards;

    final JsonMapper json = JsonMapper.builder().build();
    final HttpClient http = HttpClient.newHttpClient();

    @BeforeEach
    void reset() {
        db.sql("delete from players").update();
        leaderboards.clearCache();
        clock.now = Instant.parse("2026-12-30T12:00:00Z");
    }

    HttpResponse<String> call(String method, String path, String auth, String body, String... headers) throws Exception {
        HttpRequest.Builder request = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + path))
                .method(method, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(body))
                .header("Content-Type", "application/json");
        if (auth != null) {
            request.header("Authorization", auth);
        }
        if (headers.length > 0) {
            request.headers(headers);
        }
        return http.send(request.build(), HttpResponse.BodyHandlers.ofString());
    }

    Player join(String pseudo) throws Exception {
        return join(pseudo, 100);
    }

    Player join(String pseudo, int startPlanet) throws Exception {
        HttpResponse<String> reply = call("POST", "/v1/players", null, json.writeValueAsString(new ApiController.PseudoBody(pseudo, startPlanet)));
        assertEquals(201, reply.statusCode(), reply.body());
        JsonNode node = json.readTree(reply.body());
        return new Player(node.get("id").asString(), "Bearer " + node.get("id").asString() + "." + node.get("secret").asString());
    }

    static RunService.Run run(String character, int planet, int seconds, int kills, boolean taken, long age) {
        return run(character, planet, seconds, kills, taken, age, 0);
    }

    static RunService.Run run(String character, int planet, int seconds, int kills, boolean taken, long age, long gold) {
        boolean victory = taken;
        return new RunService.Run(UUID.randomUUID(), character, "Plain", planet, kills, gold, seconds, victory, false, false, taken, false, age);
    }

    List<String> send(Player player, RunService.Run... runs) throws Exception {
        HttpResponse<String> reply = call("POST", "/v1/runs", player.auth(), json.writeValueAsString(new ApiController.RunsBody("test", List.of(runs))));
        assertEquals(200, reply.statusCode(), reply.body());
        List<String> out = new ArrayList<>();
        json.readTree(reply.body()).get("results").forEach(node -> out.add(node.get("status").asString()));
        return out;
    }

    JsonNode board(String board, String period, Player me) throws Exception {
        leaderboards.clearCache();
        HttpResponse<String> reply = call("GET", "/v1/leaderboards?board=" + board + "&period=" + period, me == null ? null : me.auth(), null);
        assertEquals(200, reply.statusCode(), reply.body());
        return json.readTree(reply.body());
    }

    static List<String> names(JsonNode page) {
        List<String> out = new ArrayList<>();
        page.get("rows").forEach(row -> out.add(row.get("pseudo").asString()));
        return out;
    }

    @Test
    void acceptsVictoryWithBossCalledEarly() throws Exception {
        assertEquals(List.of("accepted"), send(join("Audace"), run("Recruit", 1, 400, 4000, true, 0)));
        assertEquals(List.of("refused"), send(join("Triche"), run("Recruit", 1, 300, 1000, true, 0)));
    }

    @Test
    void countsWonAndLostTimeWithoutTenMinuteCap() throws Exception {
        Player player = join("Dorsk");
        assertEquals(List.of("accepted", "accepted"), send(player, run("Recruit", 1, 840, 500, true, 1000), run("Recruit", 1, 120, 20, false, 0)));
        JsonNode me = board("planets", "day", player).get("me");
        assertEquals(960, me.get("seconds").asLong());
        assertEquals(520, me.get("kills").asLong());
        assertEquals(1, me.get("planets").asInt());
    }

    @Test
    void ranksPlanetsThenShortestTimeAndCountsAPlanetOnce() throws Exception {
        Player slow = join("Lent");
        Player fast = join("Rapide");
        Player farmer = join("Fermier");
        send(slow, run("Recruit", 1, 900, 1, true, 5000), run("Recruit", 2, 900, 1, true, 0));
        send(fast, run("Recruit", 1, 700, 1, true, 5000), run("Recruit", 2, 700, 1, true, 0));
        send(farmer, run("Recruit", 1, 600, 1, true, 5000), run("Technomancer", 1, 600, 1, true, 3000), run("Recruit", 1, 600, 1, true, 0));
        assertEquals(List.of("Rapide", "Lent", "Fermier"), names(board("planets", "day", null)));
        assertEquals(1, board("planets", "day", farmer).get("me").get("planets").asInt());
    }

    @Test
    void ranksChampionsByHighestPlanetThenCharacters() throws Exception {
        Player many = join("Dix par cinq");
        Player high = join("Douze seul");
        Player alone = join("Dix seul");
        send(many, run("A", 10, 600, 1, true, 9000), run("B", 10, 600, 1, true, 7000), run("B", 10, 600, 1, true, 5000));
        send(high, run("A", 12, 600, 1, true, 0));
        send(alone, run("A", 10, 600, 1, true, 9000), run("A", 9, 600, 1, true, 7000));
        JsonNode page = board("champions", "week", null);
        assertEquals(List.of("Douze seul", "Dix par cinq", "Dix seul"), names(page));
        assertEquals(2, page.get("rows").get(1).get("characters").size());
    }

    @Test
    void ranksGoldEarnedAndRefusesImpossibleGold() throws Exception {
        Player rich = join("Riche");
        Player poor = join("Pauvre");
        assertEquals(List.of("accepted", "accepted"),
                send(rich, run("Recruit", 1, 600, 500, true, 5000, 700), run("Technomancer", 1, 120, 20, false, 0, 40)));
        assertEquals(List.of("accepted", "refused", "refused"), send(poor, run("Recruit", 1, 600, 900, false, 5000, 300),
                run("Recruit", 1, 60, 10, false, 3000, 1_000_000), run("Recruit", 1, 60, 10, false, 0, -5)));
        assertEquals(List.of("Riche", "Pauvre"), names(board("gold", "week", null)));
        assertEquals(740, board("gold", "all", rich).get("me").get("gold").asLong());
        assertEquals(List.of("Pauvre", "Riche"), names(board("kills", "day", null)));
    }

    @Test
    void refusesAPlanetBeforeThePreviousOneIsConquered() throws Exception {
        Player player = join("Dorsk", 1);
        assertEquals(List.of("refused", "accepted", "refused", "accepted", "accepted", "refused"), send(player,
                run("Recruit", 2, 700, 1, true, 20_000), // la 1 n'est pas prise
                run("Recruit", 1, 300, 1, false, 18_000),
                run("Recruit", 2, 300, 1, false, 16_000), // la 1 est jouée, pas prise
                run("Recruit", 1, 700, 1, true, 14_000),
                run("Recruit", 2, 700, 1, true, 12_000),
                run("Recruit", 4, 700, 1, true, 10_000)));
        Player veteran = join("Vétéran", 8);
        assertEquals(List.of("accepted", "accepted", "refused"), send(veteran, run("Recruit", 8, 700, 1, true, 9000),
                run("Recruit", 9, 700, 1, false, 5000), run("Recruit", 10, 700, 1, false, 1000)));
        // De retour après une pause : le jeu déclare sa nouvelle avance.
        assertEquals(204, call("PATCH", "/v1/players/me", veteran.auth(), "{\"pseudo\":\"Vétéran\",\"startPlanet\":12}").statusCode());
        assertEquals(List.of("accepted"), send(veteran, run("Recruit", 12, 200, 1, false, 0)));
        // Inscrit avant ce contrôle.
        db.sql("update players set start_planet = null").update();
        assertEquals(List.of("accepted"), send(player, run("Recruit", 30, 200, 1, false, 0)));
    }

    String suspects() throws Exception {
        assertEquals(404, call("GET", "/admin/suspects", null, null).statusCode());
        HttpResponse<String> reply = call("GET", "/admin/suspects", null, null, "X-Admin-Token", "test-admin");
        assertEquals(200, reply.statusCode(), reply.body());
        return reply.body();
    }

    @Test
    void reportsSuspectsUntilReviewed() throws Exception {
        Player honest = join("Honnête", 3);
        send(honest, run("Recruit", 1, 700, 1500, true, 9000, 90), run("Recruit", 1, 650, 1400, true, 0, 80));
        assertEquals("[]", suspects());

        join("Déclare", 50);
        Player fast = join("Rapide", 1);
        send(fast, run("Recruit", 1, 600, 30_000, false, 0));
        Player copy = join("Copie", 1);
        send(copy, run("Recruit", 1, 700, 900, false, 9000, 50), run("Recruit", 1, 700, 900, false, 6000, 50), run("Recruit", 1, 700, 900, false, 3000, 50));
        Player refused = join("Refusé", 1);
        send(refused, run("Recruit", 5, 700, 1, true, 9000), run("Recruit", 6, 700, 1, true, 6000), run("Recruit", 7, 700, 1, true, 3000));
        Player inventor = join("Inventeur", 1);
        assertEquals(List.of("accepted"), send(inventor, run("Imaginaire", 1, 300, 10, false, 0)));
        String found = suspects();
        for (String expected : List.of("planète 50", "50.0 ennemis par seconde", "parties identiques", "3 parties refusées", "nom inconnu du jeu (Imaginaire)", "planète précédente non conquise")) {
            assertTrue(found.contains(expected), expected + " : " + found);
        }
        assertTrue(!found.contains("Honnête"), found);

        assertEquals(204, call("POST", "/admin/players/" + copy.id() + "/review", null, null, "X-Admin-Token", "test-admin").statusCode());
        assertEquals(204, call("POST", "/admin/players/" + refused.id() + "/review", null, null, "X-Admin-Token", "test-admin").statusCode());
        found = suspects();
        assertTrue(!found.contains("Copie") && !found.contains("Refusé") && found.contains("Rapide"), found);
        assertEquals(1, names(board("kills", "all", null)).stream().filter("Rapide"::equals).count()); // signalé, pas masqué
    }

    @Test
    void reportsTooManyHoursInADay() throws Exception {
        Player player = join("Insomniaque", 1);
        clock.now = Instant.parse("2026-12-30T23:59:00Z");
        send(player, run("Recruit", 1, 36_100, 5000, false, 0), run("Recruit", 1, 36_200, 4000, false, 37_000));
        assertTrue(suspects().contains("plus de 20 h"), suspects());
    }

    @Test
    void sortsRunsIntoUtcDayWeekMonth() throws Exception {
        Player player = join("Dorsk");
        // Lundi 1er février 2027, 00:10 UTC : partie finie dimanche 31 janvier à 23:50.
        clock.now = Instant.parse("2027-02-01T00:10:00Z");
        send(player, run("Recruit", 1, 300, 10, false, 1200), run("Recruit", 1, 300, 5, false, 0));
        for (String period : List.of("day", "week", "month")) {
            assertEquals(5, board("kills", period, player).get("me").get("kills").asInt(), period);
        }
        assertEquals(15, board("kills", "all", player).get("me").get("kills").asInt());
        clock.now = Instant.parse("2027-01-31T23:59:00Z");
        assertEquals(10, board("kills", "month", player).get("me").get("kills").asInt());
        assertEquals(LocalDate.parse("2027-01-25"), Period.WEEK.startOf(clock.now));
    }

    @Test
    void countsVeryLateRunsAtReception() throws Exception {
        Player player = join("Dorsk");
        send(player, run("Recruit", 1, 300, 10, false, Duration.ofDays(20).toSeconds()));
        assertEquals(10, board("kills", "day", player).get("me").get("kills").asInt());
    }

    @Test
    void countsTheSameRunOnce() throws Exception {
        Player player = join("Dorsk");
        RunService.Run run = run("Recruit", 1, 300, 10, false, 0);
        assertEquals(List.of("accepted"), send(player, run));
        assertEquals(List.of("duplicate"), send(player, run));
        assertEquals(10, board("kills", "day", player).get("me").get("kills").asInt());
    }

    @Test
    void refusesImpossibleRuns() throws Exception {
        Player player = join("Dorsk");
        UUID id = UUID.randomUUID();
        assertEquals(List.of("refused", "refused", "refused", "refused", "accepted", "refused"), send(player,
                run("Recruit", 1, 100, 1, true, 50_000), // victoire avant le boss
                run("Recruit", 1, 10, 100_000, false, 40_000),
                new RunService.Run(id, "x'; drop", "Plain", 1, 1, 0, 60, false, false, false, false, false, 30_000),
                new RunService.Run(id, "Recruit", "Plain", 1, 1, 0, 600, false, false, false, true, false, 30_000), // prise sans victoire
                run("Recruit", 1, 600, 1, false, 100),
                run("Recruit", 1, 600, 1, false, 300))); // chevauche la précédente
    }

    @Test
    void acceptsRunsPlayedBackToBack() throws Exception {
        Player player = join("Dorsk");
        assertEquals(List.of("accepted", "accepted", "accepted"),
                send(player, run("Recruit", 1, 700, 1, false, 1405), run("Recruit", 1, 700, 1, false, 703), run("Recruit", 1, 700, 1, false, 0)));
    }

    @Test
    void filtersPseudos() throws Exception {
        for (String bad : List.of("ab", "x".repeat(21), "H1tler", "Le Nazi", "<b>gras</b>", "   ")) {
            assertEquals(422, call("POST", "/v1/players", null, json.writeValueAsString(new ApiController.PseudoBody(bad, null))).statusCode(), bad);
        }
        for (String good : List.of("Forgeron 1234", "Réputation", "勇者カズ", "Мастер", "김철수")) {
            join(good);
        }
    }

    @Test
    void protectsRenamesAndErases() throws Exception {
        Player player = join("Dorsk");
        send(player, run("Recruit", 1, 300, 10, false, 0));
        assertEquals(401, call("PATCH", "/v1/players/me", "Bearer " + player.id() + ".faux", "{\"pseudo\":\"Voleur\"}").statusCode());
        assertEquals(401, call("POST", "/v1/runs", null, "{\"runs\":[]}").statusCode());
        assertEquals(204, call("PATCH", "/v1/players/me", player.auth(), "{\"pseudo\":\"Nouveau\"}").statusCode());
        assertEquals(List.of("Nouveau"), names(board("kills", "day", null)));
        assertEquals(204, call("DELETE", "/v1/players/me", player.auth(), null).statusCode());
        assertEquals(List.of(), names(board("kills", "all", null)));
        assertEquals(0, db.sql("select count(*) from runs").query(Integer.class).single());
        assertEquals(401, call("DELETE", "/v1/players/me", player.auth(), null).statusCode());
    }

    @Test
    void hidesPlayersAndRebuildsTotals() throws Exception {
        Player cheater = join("Tricheur");
        send(cheater, run("Recruit", 1, 300, 10, false, 0));
        String path = "/admin/players/" + cheater.id() + "/hide";
        assertEquals(404, call("POST", path, null, null).statusCode());
        assertEquals(204, call("POST", path, null, null, "X-Admin-Token", "test-admin").statusCode());
        assertEquals(List.of(), names(board("kills", "day", null)));
        assertEquals(204, call("POST", path + "?hidden=false", null, null, "X-Admin-Token", "test-admin").statusCode());
        db.sql("update period_stats set kills = 999").update();
        assertEquals(200, call("POST", "/admin/rebuild", null, null, "X-Admin-Token", "test-admin").statusCode());
        assertEquals(10, board("kills", "all", null).get("rows").get(0).get("kills").asInt());
    }

    @Test
    void showsTopTenAndOwnRank() throws Exception {
        Player last = null;
        for (int index = 1; index <= 12; ++index) {
            last = join("Joueur " + index);
            send(last, run("Recruit", 1, 300, 100 - index, false, 0));
        }
        JsonNode page = board("kills", "month", last);
        assertEquals(10, page.get("rows").size());
        assertEquals(12, page.get("me").get("rank").asInt());
    }

    @Test
    void allowsOnlyTheSiteFromABrowser() throws Exception {
        String path = "/v1/leaderboards?board=kills&period=day";
        // L'en-tête Origin est réservé dans HttpClient : une socket suffit.
        assertTrue(raw(path, "http://localhost:4200").contains("Access-Control-Allow-Origin: http://localhost:4200"));
        assertTrue(raw(path, "http://ailleurs.example").startsWith("HTTP/1.1 403"));
        assertEquals(400, call("GET", "/v1/leaderboards?board=x&period=day", null, null).statusCode());
    }

    String raw(String path, String origin) throws Exception {
        try (var socket = new java.net.Socket("127.0.0.1", port)) {
            socket.getOutputStream().write(("GET " + path + " HTTP/1.1\r\nHost: localhost\r\nOrigin: " + origin + "\r\nConnection: close\r\n\r\n").getBytes());
            return new String(socket.getInputStream().readAllBytes());
        }
    }
}
