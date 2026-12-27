-- Planète déjà atteinte à l'inscription ; les suivantes doivent être conquises dans l'ordre.
-- Null : joueur inscrit avant ce contrôle, jamais refusé pour cette raison.
alter table players add column start_planet integer;
-- Dernier examen par l'administrateur : seul ce qui suit peut de nouveau être signalé.
alter table players add column reviewed_at timestamptz;

create table refusals (
    player_id uuid        not null references players (id) on delete cascade,
    reason    text        not null,
    count     integer     not null,
    last_at   timestamptz not null,
    primary key (player_id, reason)
);
