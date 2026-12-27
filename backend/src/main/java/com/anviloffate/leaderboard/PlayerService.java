package com.anviloffate.leaderboard;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.sql.Timestamp;
import java.time.Clock;
import java.util.HexFormat;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;

/** Joueurs : inscription sans compte, identifiés par un secret que seul leur jeu connaît. */
@Service
public class PlayerService {
    public record Credentials(UUID id, String secret) {
    }

    private final JdbcClient db;
    private final PseudoRules pseudos;
    private final Clock clock;
    private final SecureRandom random = new SecureRandom();

    public PlayerService(JdbcClient db, PseudoRules pseudos, Clock clock) {
        this.db = db;
        this.pseudos = pseudos;
        this.clock = clock;
    }

    public Credentials register(String rawPseudo, Integer startPlanet) {
        String pseudo = pseudos.check(rawPseudo);
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        Credentials created = new Credentials(UUID.randomUUID(), HexFormat.of().formatHex(bytes));
        db.sql("insert into players (id, pseudo, secret_hash, start_planet, created_at) values (?, ?, ?, ?, ?)")
                .params(created.id(), pseudo, hash(created.secret()), planet(startPlanet), Timestamp.from(clock.instant())).update();
        return created;
    }

    /** Joueur de l'en-tête « Authorization: Bearer id.secret », ou erreur 401. */
    public UUID authenticate(String header) {
        if (header != null && header.startsWith("Bearer ")) {
            String[] parts = header.substring(7).split("\\.", 2);
            try {
                UUID id = UUID.fromString(parts[0]);
                byte[] known = db.sql("select secret_hash from players where id = ?").param(id).query(byte[].class).optional().orElse(null);
                if (parts.length == 2 && known != null && MessageDigest.isEqual(known, hash(parts[1]))) {
                    return id;
                }
            } catch (IllegalArgumentException e) {
                // Identifiant illisible : même réponse qu'un secret faux.
            }
        }
        throw new ApiException(HttpStatus.UNAUTHORIZED, "Joueur inconnu");
    }

    /** Une planète déclarée plus haute qu'avant remet le joueur dans les cas à examiner. */
    public void rename(UUID player, String rawPseudo, Integer startPlanet) {
        String pseudo = pseudos.check(rawPseudo);
        int planet = planet(startPlanet);
        db.sql("""
                update players set pseudo = :pseudo,
                    reviewed_at = case when :planet > start_planet then null else reviewed_at end,
                    start_planet = greatest(start_planet, :planet)
                where id = :id""").param("pseudo", pseudo).param("planet", planet).param("id", player).update();
    }

    private static int planet(Integer declared) {
        return declared == null ? 1 : Math.clamp(declared, 1, 100_000);
    }

    /** Efface le joueur, ses parties et ses totaux (cascade). */
    public void delete(UUID player) {
        db.sql("delete from players where id = ?").param(player).update();
    }

    public boolean setHidden(UUID player, boolean hidden) {
        return db.sql("update players set hidden = ? where id = ?").params(hidden, player).update() > 0;
    }

    // Le secret est aléatoire sur 256 bits : une empreinte simple suffit, sans sel ni étirement.
    private static byte[] hash(String secret) {
        try {
            return MessageDigest.getInstance("SHA-256").digest(secret.getBytes(StandardCharsets.UTF_8));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
