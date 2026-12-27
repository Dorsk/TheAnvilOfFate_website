-- Étape 1 : l'utilisateur et la base du classement.
-- À exécuter une fois, en administrateur (postgres), connecté à la base « postgres ».
-- Dans pgAdmin, exécuter les deux commandes l'une après l'autre : « create database » refuse d'être groupée.
-- Remplacer A_CHANGER par votre mot de passe, sans l'enregistrer dans ce fichier (dépôt public).

create role anvil login password 'A_CHANGER';

create database anvil_leaderboard owner anvil encoding 'UTF8' template template0;
