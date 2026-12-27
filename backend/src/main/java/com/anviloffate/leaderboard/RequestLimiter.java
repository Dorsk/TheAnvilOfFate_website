package com.anviloffate.leaderboard;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.time.Clock;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

/** Limite les appels par adresse, en mémoire seulement. */
@Component
public class RequestLimiter implements HandlerInterceptor {
    private static final int MAX_BODY = 64 * 1024;

    private record Window(long index, int count) {
    }

    private final Map<String, Window> windows = new ConcurrentHashMap<>();
    private final Settings settings;
    private final Clock clock;

    public RequestLimiter(Settings settings, Clock clock) {
        this.settings = settings;
        this.clock = clock;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        String method = request.getMethod();
        if (method.equals("OPTIONS")) {
            return true;
        }
        boolean read = method.equals("GET");
        // Une longueur inconnue (envoi par morceaux) échapperait à la limite de taille.
        if (request.getHeader("Transfer-Encoding") != null || request.getContentLengthLong() > MAX_BODY) {
            throw new ApiException(HttpStatus.CONTENT_TOO_LARGE, "Envoi trop gros");
        }
        String address = request.getRemoteAddr();
        boolean allowed = read ? take("r " + address, 60, settings.readsPerMinute()) : take("w " + address, 60, settings.writesPerMinute());
        if (allowed && method.equals("POST") && request.getRequestURI().equals("/v1/players")) {
            allowed = take("p " + address, 3600, settings.registrationsPerHour());
        }
        if (!allowed) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "Trop de demandes");
        }
        return true;
    }

    private boolean take(String key, int seconds, int limit) {
        long index = clock.instant().getEpochSecond() / seconds;
        if (windows.size() > 10_000) {
            windows.clear(); // Garde-fou de mémoire ; les compteurs repartent simplement de zéro.
        }
        return windows.merge(key, new Window(index, 1), (old, first) -> old.index() == index ? new Window(index, old.count() + 1) : first).count() <= limit;
    }
}
