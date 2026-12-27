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

## Tester

```powershell
.\scripts\test.ps1
```

Crée une base jetable à part, lance les tests puis l'efface. La vraie base n'est pas touchée.

## Routes

| Route | Rôle |
|---|---|
| `POST /v1/players` | créer un joueur (`pseudo`) ; renvoie `id` et `secret` |
| `PATCH /v1/players/me` | changer de pseudo |
| `DELETE /v1/players/me` | effacer le joueur et ses parties |
| `POST /v1/runs` | envoyer de 1 à 50 territoires joués |
| `GET /v1/leaderboards?board=&period=` | `planets`, `kills`, `champions`, `gold` ; `day`, `week`, `month`, `all` |

Le jeu s'identifie avec `Authorization: Bearer <id>.<secret>`. Pour chaque partie, la réponse dit `accepted`, `duplicate` ou `refused`.

## Administrer

Définir `ANVIL_ADMIN_TOKEN` avant de lancer le service, puis joindre l'en-tête `X-Admin-Token`. Sans cette variable, ces routes répondent 404.

| Route | Rôle |
|---|---|
| `GET /admin/players?pseudo=` | trouver l'identifiant d'un joueur |
| `POST /admin/players/{id}/hide` | le masquer (`?hidden=false` pour le remontrer) |
| `POST /admin/rebuild` | recalculer tous les totaux |

## Régler

Les limites (durée, ennemis par seconde, envois par minute) sont dans `src/main/resources/application.properties`. Si `RunDuration` change dans le jeu, adapter `anvil.min-victory-seconds`, sinon les victoires seront refusées. De même, `anvil.gold-per-planet` suit `DifficultyFragmentsPerPlanet`, et `anvil.max-bonus-gold` couvre les primes et le butin. Les pseudos interdits sont dans `pseudos-refuses.txt`.

Variables : `ANVIL_DB_URL`, `ANVIL_DB_USER`, `ANVIL_DB_PASSWORD`, `ANVIL_ADDRESS`, `ANVIL_PORT`, `ANVIL_ORIGINS`, `ANVIL_ADMIN_TOKEN`, `ANVIL_CACHE_SECONDS`.

## Avant une mise en ligne

- HTTPS devant le service, et `server.forward-headers-strategy` réglé pour que la limite par adresse voie la vraie adresse.
- Sauvegarde quotidienne de la base, restauration essayée.
- Adresse en ligne dans `frontend/src/app/data/leaderboard.ts` et dans `DefaultGame.ini` du jeu, adresse du site dans `ANVIL_ORIGINS`.
