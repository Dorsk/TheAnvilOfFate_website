create table players (
    id          uuid primary key,
    pseudo      text        not null,
    secret_hash bytea       not null,
    -- « local » pour l'instant ; Steam et Epic plus tard.
    provider    text        not null default 'local',
    provider_id text,
    hidden      boolean     not null default false,
    created_at  timestamptz not null,
    unique (provider, provider_id)
);

-- Une ligne par territoire joué. Source de tous les totaux.
create table runs (
    id           uuid primary key,
    player_id    uuid        not null references players (id) on delete cascade,
    character_id text        not null,
    planet       integer     not null,
    territory    text        not null,
    victory      boolean     not null,
    abandoned    boolean     not null,
    interrupted  boolean     not null,
    planet_taken boolean     not null,
    third_person boolean     not null,
    seconds      integer     not null,
    kills        integer     not null,
    started_at   timestamptz not null,
    ended_at     timestamptz not null,
    received_at  timestamptz not null,
    -- Date qui range la partie dans un jour, une semaine et un mois.
    counted_at   timestamptz not null,
    game_version text        not null
);
create index runs_player_counted on runs (player_id, counted_at);
create index runs_player_ended on runs (player_id, ended_at);

-- Totaux d'un joueur sur une période, recalculés depuis runs à chaque envoi.
create table period_stats (
    period          text    not null,
    starts_on       date    not null,
    player_id       uuid    not null references players (id) on delete cascade,
    planets         integer not null,
    kills           bigint  not null,
    seconds         bigint  not null,
    runs            integer not null,
    best_planet     integer not null,
    best_characters text[]  not null,
    -- Couples (planète, conquérant) différents.
    pairs           integer not null,
    primary key (period, starts_on, player_id)
);
