package com.anviloffate.leaderboard;

/** Les quatre tableaux et leur ordre (docs/CLASSEMENT.md du jeu, section 4.1). */
public enum Board {
    /** Planètes différentes, puis le temps le plus court. */
    PLANETS("s.planets > 0", "s.planets desc, s.seconds"),
    /** Tous les ennemis confondus : normaux, spéciaux, rares et boss. */
    KILLS("s.kills > 0", "s.kills desc, s.seconds"),
    /** Plus haute planète, conquérants différents qui l'ont prise, puis couples (planète, conquérant). */
    CHAMPIONS("s.best_planet > 0", "s.best_planet desc, cardinality(s.best_characters) desc, s.pairs desc, s.seconds"),
    /** Or gagné dans la période ; les achats ne comptent pas. */
    GOLD("s.gold > 0", "s.gold desc, s.seconds");

    final String filter;
    final String order;

    Board(String filter, String order) {
        this.filter = filter;
        this.order = order;
    }
}
