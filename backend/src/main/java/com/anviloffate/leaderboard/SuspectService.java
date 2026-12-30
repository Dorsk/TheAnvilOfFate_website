package com.anviloffate.leaderboard;

import java.sql.Timestamp;
import java.time.Clock;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Joueurs aux scores étonnants, à examiner par l'administrateur. Un signalement n'est pas une preuve. */
@Service
public class SuspectService {
    public record Suspect(UUID id, String pseudo, boolean hidden, String reasons, int runs, int bestPlanet, long kills, long gold, double hours) {
    }

    private final JdbcClient db;
    private final Settings settings;
    private final Clock clock;

    public SuspectService(JdbcClient db, Settings settings, Clock clock) {
        this.db = db;
        this.settings = settings;
        this.clock = clock;
    }

    public List<Suspect> list() {
        return db.sql("""
                with fresh as (
                    select r.* from runs r join players p on p.id = r.player_id
                    where p.reviewed_at is null or r.received_at > p.reviewed_at),
                found (player_id, reason) as (
                    select id, 'inscrit déjà à la planète ' || start_planet from players
                    where start_planet >= :startPlanet and reviewed_at is null
                    union all
                    select player_id, sum(count) || ' parties refusées (' || string_agg(reason, ', ' order by reason) || ')'
                    from refusals group by player_id having sum(count) >= :refusals
                    union all
                    select player_id, 'jusqu''à ' || round(max(kills::numeric / seconds), 1) || ' ennemis par seconde'
                    from fresh where seconds >= 60 group by player_id having max(kills::numeric / seconds) > :killRate
                    union all
                    select distinct player_id, 'parties identiques'
                    from fresh where seconds >= 60 and kills > 0 group by player_id, seconds, kills, gold having count(*) >= :repeats
                    union all
                    select distinct player_id, 'plus de ' || :hours || ' h jouées en un jour'
                    from fresh group by player_id, date_trunc('day', ended_at, 'UTC') having sum(seconds) > :hours * 3600
                    union all
                    select player_id, 'nom inconnu du jeu (' || min(name) || ')'
                    from (select player_id, character_id as name from fresh where lower(character_id) not in (:characters)
                          union all
                          select player_id, territory from fresh where lower(territory) not in (:territories)) unknown
                    group by player_id)
                select p.id, p.pseudo, p.hidden, string_agg(distinct f.reason, ' ; ') as reasons,
                       coalesce(s.runs, 0) as runs, coalesce(s.best_planet, 0) as best_planet, coalesce(s.kills, 0) as kills,
                       coalesce(s.gold, 0) as gold, round(coalesce(s.seconds, 0) / 3600.0, 1)::float8 as hours
                from found f join players p on p.id = f.player_id
                left join period_stats s on s.player_id = p.id and s.period = 'all'
                group by p.id, s.runs, s.best_planet, s.kills, s.gold, s.seconds
                order by count(distinct f.reason) desc, p.pseudo""")
                .param("startPlanet", settings.suspiciousStartPlanet()).param("refusals", settings.suspiciousRefusals())
                .param("killRate", settings.suspiciousKillsPerSecond()).param("repeats", settings.suspiciousRepeats())
                .param("hours", settings.suspiciousHoursPerDay())
                .param("characters", lower(settings.knownCharacters())).param("territories", lower(settings.knownTerritories()))
                .query(Suspect.class).list();
    }

    private static List<String> lower(List<String> names) {
        return names.stream().map(name -> name.toLowerCase(Locale.ROOT)).toList();
    }

    /** Examiné : le joueur ne revient dans la liste que pour des faits nouveaux. */
    @Transactional
    public boolean markReviewed(UUID player) {
        db.sql("delete from refusals where player_id = ?").param(player).update();
        return db.sql("update players set reviewed_at = ? where id = ?").params(Timestamp.from(clock.instant()), player).update() > 0;
    }
}
