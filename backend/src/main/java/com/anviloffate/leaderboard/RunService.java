package com.anviloffate.leaderboard;

import java.sql.Timestamp;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Pattern;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Reçoit les territoires joués, écarte l'impossible et met à jour les totaux. */
@Service
public class RunService {
    public static final int MAX_BATCH = 50;
    private static final Pattern NAME = Pattern.compile("[A-Za-z0-9_]{1,40}");
    /** Écart toléré entre l'horloge du PC et la durée mesurée par le jeu. */
    private static final Duration TOLERANCE = Duration.ofSeconds(60);

    public record Run(UUID id, String character, String territory, int planet, int kills, long gold, int seconds, boolean victory,
                      boolean abandoned, boolean interrupted, boolean planetTaken, boolean thirdPerson, long ageSeconds) {
    }

    /** status : accepted, duplicate ou refused. */
    public record Result(UUID id, String status, String reason) {
    }

    private record Slot(Period period, LocalDate start) {
    }

    private final JdbcClient db;
    private final Settings settings;
    private final Clock clock;

    public RunService(JdbcClient db, Settings settings, Clock clock) {
        this.db = db;
        this.settings = settings;
        this.clock = clock;
    }

    @Transactional
    public List<Result> record(UUID player, List<Run> runs, String gameVersion) {
        // Un seul envoi à la fois par joueur : les totaux relisent toutes ses parties.
        db.sql("select id from players where id = ? for update").param(player).query(UUID.class).optional();
        Instant now = clock.instant();
        String version = gameVersion == null ? "?" : gameVersion.substring(0, Math.min(32, gameVersion.length()));
        List<Result> results = new ArrayList<>();
        Set<Slot> touched = new HashSet<>();
        for (Run run : runs) {
            String refusal = refusal(run);
            if (refusal != null) {
                results.add(refuse(player, run, refusal, now));
                continue;
            }
            if (db.sql("select count(*) from runs where id = ?").param(run.id()).query(Integer.class).single() > 0) {
                results.add(new Result(run.id(), "duplicate", null));
                continue;
            }
            Instant ended = now.minusSeconds(run.ageSeconds());
            Instant started = ended.minusSeconds(run.seconds());
            boolean overlaps = db.sql("select count(*) from runs where player_id = ? and ended_at > ? and started_at < ?")
                    .params(player, Timestamp.from(started.plus(TOLERANCE)), Timestamp.from(ended.minus(TOLERANCE)))
                    .query(Integer.class).single() > 0;
            if (overlaps) {
                results.add(refuse(player, run, "chevauche une autre partie", now));
                continue;
            }
            if (!isPlanetOpen(player, run.planet())) {
                results.add(refuse(player, run, "planète précédente non conquise", now));
                continue;
            }
            Instant counted = run.ageSeconds() > settings.lateHours() * 3600L ? now : ended;
            // L'identifiant peut arriver au même instant par un autre joueur : le premier enregistré compte.
            int added = db.sql("""
                    insert into runs (id, player_id, character_id, planet, territory, victory, abandoned, interrupted, planet_taken,
                                      third_person, seconds, kills, gold, started_at, ended_at, received_at, counted_at, game_version)
                    values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    on conflict (id) do nothing""")
                    .params(run.id(), player, run.character(), run.planet(), run.territory(), run.victory(), run.abandoned(), run.interrupted(),
                            run.planetTaken(), run.thirdPerson(), run.seconds(), run.kills(), run.gold(), Timestamp.from(started), Timestamp.from(ended),
                            Timestamp.from(now), Timestamp.from(counted), version)
                    .update();
            if (added == 0) {
                results.add(new Result(run.id(), "duplicate", null));
                continue;
            }
            for (Period period : Period.values()) {
                touched.add(new Slot(period, period.startOf(counted)));
            }
            results.add(new Result(run.id(), "accepted", null));
        }
        touched.forEach(slot -> refresh(player, slot.period(), slot.start()));
        return results;
    }

    /** Garde le motif : des refus répétés signalent un joueur à examiner. */
    private Result refuse(UUID player, Run run, String reason, Instant now) {
        db.sql("""
                insert into refusals (player_id, reason, count, last_at) values (?, ?, 1, ?)
                on conflict (player_id, reason) do update set count = refusals.count + 1, last_at = excluded.last_at""")
                .params(player, reason, Timestamp.from(now)).update();
        return new Result(run.id(), "refused", reason);
    }

    /** Planète déclarée à l'inscription ou avant, sinon la précédente doit avoir été prise dans une partie reçue. */
    private boolean isPlanetOpen(UUID player, int planet) {
        return db.sql("""
                select p.start_planet is null or :planet <= greatest(p.start_planet,
                    1 + coalesce((select max(planet) from runs where player_id = p.id and planet_taken), 0))
                from players p where p.id = :id""").param("planet", planet).param("id", player).query(Boolean.class).single();
    }

    /** Motif de refus, ou null si la partie est possible. */
    private String refusal(Run run) {
        if (run.id() == null || run.character() == null || !NAME.matcher(run.character()).matches()
                || run.territory() == null || !NAME.matcher(run.territory()).matches()) {
            return "identifiant invalide";
        }
        if (run.planet() < 1 || run.planet() > 100_000 || run.ageSeconds() < 0 || run.ageSeconds() > 3650L * 86400) {
            return "valeur impossible";
        }
        if (run.seconds() < 0 || run.seconds() > settings.maxRunSeconds()) {
            return "durée impossible";
        }
        if (run.kills() < 0 || run.kills() > (run.seconds() + 5L) * settings.maxKillsPerSecond()) {
            return "trop d'ennemis pour cette durée";
        }
        if (run.gold() < 0 || run.gold() > maxGold(run)) {
            return "trop d'Or pour cette partie";
        }
        if (run.victory() && (run.abandoned() || run.interrupted() || run.seconds() < settings.minVictorySeconds())) {
            return "victoire impossible";
        }
        if (run.planetTaken() && !run.victory()) {
            return "planète prise sans victoire";
        }
        return null;
    }

    /**
     * Plafond large : la formule du jeu (ennemis, temps, niveaux, victoire) sans son multiplicateur de 0,35, triplée pour le
     * Péril, plus les primes de conquête et le butin des coffres. La hausse par planète suit DifficultyFragmentsPerPlanet.
     */
    private double maxGold(Run run) {
        double planet = Math.min(1000, Math.pow(settings.goldPerPlanet(), run.planet() - 1));
        return (run.kills() / 5.0 + run.seconds() + 100) * planet * 3 + settings.maxBonusGold();
    }

    private void refresh(UUID player, Period period, LocalDate start) {
        OffsetDateTime from = start.atStartOfDay().atOffset(ZoneOffset.UTC);
        OffsetDateTime to = period.endOf(start).atStartOfDay().atOffset(ZoneOffset.UTC);
        db.sql("""
                with mine as (select * from runs where player_id = :player and counted_at >= :from and counted_at < :to),
                     taken as (select distinct planet, character_id from mine where planet_taken),
                     best as (select max(planet) as planet from taken)
                insert into period_stats (period, starts_on, player_id, planets, kills, gold, seconds, runs, best_planet, best_characters, pairs)
                select :period, :start, :player,
                       (select count(distinct planet) from taken), sum(kills), sum(gold), sum(seconds), count(*),
                       coalesce((select planet from best), 0),
                       coalesce((select array_agg(character_id order by character_id) from taken where planet = (select planet from best)), '{}'),
                       (select count(*) from taken)
                from mine having count(*) > 0
                on conflict (period, starts_on, player_id) do update set
                    planets = excluded.planets, kills = excluded.kills, gold = excluded.gold, seconds = excluded.seconds, runs = excluded.runs,
                    best_planet = excluded.best_planet, best_characters = excluded.best_characters, pairs = excluded.pairs""")
                .param("player", player).param("from", from).param("to", to).param("period", period.key()).param("start", start)
                .update();
    }

    /** Recalcule tous les totaux depuis les parties (après un changement de règle). */
    @Transactional
    public int rebuild() {
        db.sql("delete from period_stats").update();
        int count = 0;
        for (Period period : Period.values()) {
            record Key(UUID player, Instant counted) {
            }
            Set<List<Object>> done = new HashSet<>();
            List<Key> keys = db.sql("select distinct player_id, date_trunc('day', counted_at, 'UTC') as day from runs")
                    .query((rs, row) -> new Key(rs.getObject(1, UUID.class), rs.getTimestamp(2).toInstant())).list();
            for (Key key : keys) {
                LocalDate start = period.startOf(key.counted());
                if (done.add(List.of(key.player(), start))) {
                    refresh(key.player(), period, start);
                    ++count;
                }
            }
        }
        return count;
    }
}
