-- Étape 2 : les tables et leurs colonnes.
-- À exécuter une fois, connecté à la base « anvil_leaderboard » (en postgres ou en anvil).
-- Équivaut aux migrations V1 à V3 de db/migration. Ne pas modifier ensuite : toute évolution passe par une migration V4, V5...

begin;
set local role anvil; -- Les tables appartiennent à l'utilisateur du service.

-- Un joueur du classement.
create table players (
    id           uuid primary key,
    pseudo       text        not null,
    secret_hash  bytea       not null,                 -- empreinte du secret gardé par le jeu
    provider     text        not null default 'local', -- « local » pour l'instant ; Steam et Epic plus tard
    provider_id  text,
    hidden       boolean     not null default false,   -- masqué du classement par l'administrateur
    created_at   timestamptz not null,
    start_planet integer,                              -- planète déjà atteinte à l'inscription
    reviewed_at  timestamptz,                          -- dernier examen des scores suspects
    unique (provider, provider_id)
);

-- Une ligne par territoire joué. Source de tous les totaux.
create table runs (
    id           uuid primary key,                     -- créé par le jeu : une partie ne compte qu'une fois
    player_id    uuid        not null references players (id) on delete cascade,
    character_id text        not null,
    planet       integer     not null,
    territory    text        not null,
    victory      boolean     not null,
    abandoned    boolean     not null,
    interrupted  boolean     not null,                 -- jeu fermé en pleine partie
    planet_taken boolean     not null,                 -- dernier territoire : planète conquise ou reconquise
    third_person boolean     not null,
    seconds      integer     not null,
    kills        integer     not null,
    started_at   timestamptz not null,
    ended_at     timestamptz not null,
    received_at  timestamptz not null,
    counted_at   timestamptz not null,                 -- range la partie dans un jour, une semaine et un mois
    game_version text        not null,
    gold         bigint      not null default 0        -- Or gagné, butin compris
);
create index runs_player_counted on runs (player_id, counted_at);
create index runs_player_ended on runs (player_id, ended_at);

-- Totaux d'un joueur par jour, semaine, mois et depuis toujours, recalculés depuis runs.
create table period_stats (
    period          text    not null,                  -- day, week, month ou all
    starts_on       date    not null,
    player_id       uuid    not null references players (id) on delete cascade,
    planets         integer not null,
    kills           bigint  not null,
    seconds         bigint  not null,
    runs            integer not null,
    best_planet     integer not null,
    best_characters text[]  not null,                  -- conquérants qui ont pris best_planet
    pairs           integer not null,                  -- couples (planète, conquérant) différents
    gold            bigint  not null default 0,
    primary key (period, starts_on, player_id)
);

-- Parties refusées par le service, comptées par motif (scores suspects).
create table refusals (
    player_id uuid        not null references players (id) on delete cascade,
    reason    text        not null,
    count     integer     not null,
    last_at   timestamptz not null,
    primary key (player_id, reason)
);

commit;
