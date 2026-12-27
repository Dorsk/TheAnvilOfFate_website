package com.anviloffate.leaderboard;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;

/** Lecture des tableaux. La page publique est gardée quelques secondes en mémoire. */
@Service
public class LeaderboardService {
    private static final int TOP = 10;

    public record Row(int rank, String pseudo, int planets, long kills, long gold, long seconds, int bestPlanet, List<String> characters) {
    }

    public record Page(String board, String period, LocalDate start, List<Row> rows, Row me) {
    }

    private record Ranked(UUID player, Row row) {
    }

    private record Key(Board board, Period period, LocalDate start) {
    }

    private record Cached(Page page, Instant until) {
    }

    private final JdbcClient db;
    private final Settings settings;
    private final Clock clock;
    private final Map<Key, Cached> cache = new ConcurrentHashMap<>();

    public LeaderboardService(JdbcClient db, Settings settings, Clock clock) {
        this.db = db;
        this.settings = settings;
        this.clock = clock;
    }

    /** me : joueur identifié, ou null pour la page publique. */
    public Page read(Board board, Period period, UUID me) {
        Instant now = clock.instant();
        Key key = new Key(board, period, period.startOf(now));
        if (me != null) {
            return load(key, me); // Toujours à jour pour le joueur qui vient de finir une partie.
        }
        Cached known = cache.get(key);
        if (known != null && known.until().isAfter(now)) {
            return known.page();
        }
        cache.values().removeIf(old -> !old.until().isAfter(now));
        Page page = load(key, null);
        cache.put(key, new Cached(page, now.plusSeconds(settings.cacheSeconds())));
        return page;
    }

    public void clearCache() {
        cache.clear();
    }

    private Page load(Key key, UUID me) {
        // filter et order viennent de l'énumération Board, jamais du client.
        List<Ranked> found = db.sql("""
                with ranked as (
                    select s.*, p.pseudo, row_number() over (order by %s, s.player_id) as place
                    from period_stats s join players p on p.id = s.player_id
                    where s.period = :period and s.starts_on = :start and not p.hidden and %s)
                select * from ranked where place <= :top or player_id = cast(:me as uuid) order by place"""
                .formatted(key.board().order, key.board().filter))
                .param("period", key.period().key()).param("start", key.start()).param("top", TOP)
                .param("me", me == null ? null : me.toString(), java.sql.Types.VARCHAR)
                .query(LeaderboardService::map).list();
        List<Row> top = found.stream().map(Ranked::row).filter(row -> row.rank() <= TOP).toList();
        Row mine = found.stream().filter(row -> row.player().equals(me)).map(Ranked::row).findFirst().orElse(null);
        return new Page(key.board().name().toLowerCase(), key.period().key(), key.start(), top, mine);
    }

    private static Ranked map(ResultSet rs, int row) throws SQLException {
        return new Ranked(rs.getObject("player_id", UUID.class), new Row(rs.getInt("place"), rs.getString("pseudo"), rs.getInt("planets"),
                rs.getLong("kills"), rs.getLong("gold"), rs.getLong("seconds"), rs.getInt("best_planet"),
                List.of((String[]) rs.getArray("best_characters").getArray())));
    }
}
