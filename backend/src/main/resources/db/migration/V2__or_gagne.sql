-- Or gagné pendant la partie, butin compris. Les parties reçues avant cette colonne comptent 0.
alter table runs add column gold bigint not null default 0;
alter table period_stats add column gold bigint not null default 0;
