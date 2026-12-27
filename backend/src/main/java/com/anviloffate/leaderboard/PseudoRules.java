package com.anviloffate.leaderboard;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.text.Normalizer;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

/** Forme et contenu d'un pseudo public. */
@Component
public class PseudoRules {
    private static final Pattern SHAPE = Pattern.compile("[\\p{L}\\p{M}\\p{N}][\\p{L}\\p{M}\\p{N} _.'-]{1,18}[\\p{L}\\p{M}\\p{N}]");
    private final List<String> refused;

    public PseudoRules() {
        try {
            String text = new ClassPathResource("pseudos-refuses.txt").getContentAsString(StandardCharsets.UTF_8);
            refused = text.lines().map(String::strip).filter(line -> !line.isEmpty() && !line.startsWith("#")).toList();
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    /** Pseudo nettoyé, ou erreur 422. */
    public String check(String raw) {
        String pseudo = Normalizer.normalize(raw == null ? "" : raw, Normalizer.Form.NFKC).strip().replaceAll(" {2,}", " ");
        if (!SHAPE.matcher(pseudo).matches() || isRefused(pseudo)) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "Pseudo refusé");
        }
        return pseudo;
    }

    /** Un mot court n'est cherché que seul : « puta » ne doit pas refuser « Reputation ». */
    private boolean isRefused(String pseudo) {
        String whole = flatten(pseudo);
        List<String> words = Arrays.stream(pseudo.split("[ _.'-]+")).map(PseudoRules::flatten).toList();
        return refused.stream().anyMatch(word -> word.length() < 6 ? whole.equals(word) || words.contains(word) : whole.contains(word));
    }

    /** Sans accents, ponctuation ni chiffres déguisés en lettres. */
    private static String flatten(String text) {
        return Normalizer.normalize(text, Normalizer.Form.NFD).toLowerCase(Locale.ROOT)
                .replace('0', 'o').replace('1', 'i').replace('3', 'e').replace('4', 'a').replace('5', 's').replace('7', 't')
                .replaceAll("[^\\p{L}]", "");
    }
}
