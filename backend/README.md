# Service du classement en ligne

Spring Boot 4.2 (Java 25) et PostgreSQL. Reçoit les parties envoyées par le jeu et sert les classements au jeu et au site. Règles et choix : `docs/CLASSEMENT.md` du dépôt du jeu.

Pour l'instant, tout reste sur ce PC : le service n'écoute que sur `127.0.0.1`.

## Démarrer

Le plus simple : `.\lancer-local.ps1` à la racine du dépôt lance aussi le site. Pour le service seul :

Depuis `backend/`, avec Java 25, Maven et PostgreSQL 19 installés :

```powershell
.\scripts\create-db.ps1   # une seule fois : crée la base et l'utilisateur « anvil »
.\scripts\start.ps1       # lance le service sur http://localhost:8080
```

Les scripts demandent le mot de passe ; il n'est écrit nulle part. Les tables se créent au premier lancement. Puis, dans un autre terminal, `npm start` depuis `frontend/` et ouvrir <http://localhost:4200/fr/leaderboard>.

Vérification rapide : <http://localhost:8080/v1/leaderboards?board=kills&period=day>

## Créer la base à la main

Facultatif : `create-db.ps1` et le premier lancement font déjà tout. Sinon, avec pgAdmin ou psql, exécuter dans l'ordre les deux scripts de `src/main/resources/sql/` :

1. `1-creer-base.sql`, connecté à `postgres` (mettre votre mot de passe à la place de `A_CHANGER`) ;
2. `2-creer-tables.sql`, connecté à `anvil_leaderboard`.

Le service reconnaît ces tables à son premier lancement. Pour changer une table ensuite, ajouter une migration `V4__...sql` dans `db/migration`, sans toucher à ces scripts.

## Tester

```powershell
.\scripts\test.ps1
```

Crée une base jetable à part, lance les tests puis l'efface. La vraie base n'est pas touchée.

## Essai de charge

```powershell
.\scripts\stress.ps1            # environ une minute
.\scripts\stress.ps1 -Garder    # laisse le site ouvert avec les faux joueurs
```

Lance une base jetable, le service et le site, puis envoie des parties comme le jeu : 1 000 joueurs, jusqu'à 600 demandes simultanées, parties truquées et doublons. Vérifie ensuite chaque total. La vraie base n'est pas touchée et tout est effacé à la fin. Les faux joueurs tournent sur le même PC : les débits ne valent que pour comparer.

## Routes

| Route | Rôle |
|---|---|
| `POST /v1/players` | créer un joueur (`pseudo`) ; renvoie `id` et `secret` |
| `PATCH /v1/players/me` | changer de pseudo |
| `DELETE /v1/players/me` | effacer le joueur et ses parties |
| `POST /v1/runs` | envoyer de 1 à 50 territoires joués |
| `GET /v1/leaderboards?board=&period=` | `planets`, `kills`, `champions`, `gold` ; `day`, `week`, `month`, `all` |

Le jeu s'identifie avec `Authorization: Bearer <id>.<secret>`. Pour chaque partie, la réponse dit `accepted`, `duplicate` ou `refused`.

## Examiner les scores suspects

```powershell
.\scripts\suspects.ps1                  # la liste, avec les raisons
.\scripts\suspects.ps1 -Masquer <id>    # retirer un joueur du classement (-Remontrer pour annuler)
.\scripts\suspects.ps1 -Valider <id>    # rien à signaler
```

Sont signalés : inscription à une planète élevée, refus répétés, trop d'ennemis par seconde, parties identiques, trop d'heures en un jour, conquérant ou territoire inconnu du jeu. Un signalement n'est pas une preuve et ne masque personne. Seuils : `anvil.suspicious-*` dans `application.properties`, à ajuster avec de vraies parties.

Une planète est refusée si la précédente n'a pas été conquise. À l'inscription, et quand on rejoint de nouveau le classement, le jeu déclare la planète déjà atteinte : le service ne peut pas la vérifier, il la signale à partir de la planète 10.

## Administrer

`start.ps1` crée une clé dans `%LOCALAPPDATA%\AnvilLeaderboard`, hors du dépôt. Joindre l'en-tête `X-Admin-Token`. Sans la variable `ANVIL_ADMIN_TOKEN`, ces routes répondent 404.

| Route | Rôle |
|---|---|
| `GET /admin/players?pseudo=` | trouver l'identifiant d'un joueur |
| `POST /admin/players/{id}/hide` | le masquer (`?hidden=false` pour le remontrer) |
| `GET /admin/suspects` | les joueurs à examiner |
| `POST /admin/players/{id}/review` | marquer comme examiné |
| `POST /admin/rebuild` | recalculer tous les totaux |

## Régler

Les limites (durée, ennemis par seconde, envois par minute) sont dans `src/main/resources/application.properties`. Si `RunDuration` change dans le jeu, adapter `anvil.min-victory-seconds`, sinon les victoires seront refusées. De même, `anvil.gold-per-planet` suit `DifficultyFragmentsPerPlanet`, et `anvil.max-bonus-gold` couvre les primes et le butin. À chaque nouveau conquérant ou territoire du jeu, compléter `anvil.known-characters` ou `anvil.known-territories`. Les pseudos interdits sont dans `pseudos-refuses.txt`.

Variables : `ANVIL_DB_URL`, `ANVIL_DB_USER`, `ANVIL_DB_PASSWORD`, `ANVIL_ADDRESS`, `ANVIL_PORT`, `ANVIL_ORIGINS`, `ANVIL_ADMIN_TOKEN`, `ANVIL_CACHE_SECONDS`.

## Avant une mise en ligne

- HTTPS devant le service, et `server.forward-headers-strategy` réglé pour que la limite par adresse voie la vraie adresse.
- Sauvegarde quotidienne de la base, restauration essayée.
- Adresse en ligne dans `frontend/src/app/data/leaderboard.ts` et dans `DefaultGame.ini` du jeu, adresse du site dans `ANVIL_ORIGINS`.
