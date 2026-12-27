package com.anviloffate.leaderboard;

import java.util.List;
import java.util.Locale;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Routes du jeu et du site. */
@RestController
@RequestMapping("/v1")
public class ApiController {
    public record PseudoBody(String pseudo, Integer startPlanet) {
    }

    public record RunsBody(String gameVersion, List<RunService.Run> runs) {
    }

    public record RunsReply(List<RunService.Result> results) {
    }

    private final PlayerService players;
    private final RunService runs;
    private final LeaderboardService leaderboards;

    public ApiController(PlayerService players, RunService runs, LeaderboardService leaderboards) {
        this.players = players;
        this.runs = runs;
        this.leaderboards = leaderboards;
    }

    @PostMapping("/players")
    @ResponseStatus(HttpStatus.CREATED)
    public PlayerService.Credentials register(@RequestBody PseudoBody body) {
        return players.register(body.pseudo(), body.startPlanet());
    }

    @PatchMapping("/players/me")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void rename(@RequestHeader(name = "Authorization", required = false) String auth, @RequestBody PseudoBody body) {
        players.rename(players.authenticate(auth), body.pseudo(), body.startPlanet());
        leaderboards.clearCache();
    }

    @DeleteMapping("/players/me")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@RequestHeader(name = "Authorization", required = false) String auth) {
        players.delete(players.authenticate(auth));
        leaderboards.clearCache();
    }

    @PostMapping("/runs")
    public RunsReply send(@RequestHeader(name = "Authorization", required = false) String auth, @RequestBody RunsBody body) {
        var player = players.authenticate(auth);
        if (body.runs() == null || body.runs().isEmpty() || body.runs().size() > RunService.MAX_BATCH || body.runs().contains(null)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "De 1 à " + RunService.MAX_BATCH + " parties par envoi");
        }
        return new RunsReply(runs.record(player, body.runs(), body.gameVersion()));
    }

    @GetMapping("/leaderboards")
    public LeaderboardService.Page read(@RequestHeader(name = "Authorization", required = false) String auth,
                                        @RequestParam String board, @RequestParam String period) {
        return leaderboards.read(parse(Board.class, board), parse(Period.class, period), auth == null ? null : knownOrNull(auth));
    }

    /** Un joueur effacé du service peut toujours lire les classements. */
    private java.util.UUID knownOrNull(String auth) {
        try {
            return players.authenticate(auth);
        } catch (ApiException e) {
            return null;
        }
    }

    private static <E extends Enum<E>> E parse(Class<E> type, String value) {
        try {
            return Enum.valueOf(type, value.toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Valeur inconnue");
        }
    }
}
