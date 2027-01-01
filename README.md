# Site officiel de Anvil of Fate

| Dossier | Contenu |
|---|---|
| `frontend/` | le site (Angular), publié sur GitHub Pages à chaque push sur `main` |
| `backend/` | le service du classement en ligne (Spring Boot), voir son [README](backend/README.md) |

Tout lancer en local (base, service et site) : `.\lancer-local.ps1`. Il crée la base au premier lancement et ouvre le Hall of Fame.

La suite concerne le site. Lancer les commandes et lire les chemins depuis `frontend/`.

Squelette Angular 22 (composants autonomes, signaux), en français et en anglais, prévu pour GitHub Pages.
Même technique que le site de StellarForge.

## Commandes

| Commande | Rôle |
|---|---|
| `npm install` | installer les dépendances (une fois) |
| `npm start` | serveur de développement sur http://localhost:4200 |
| `npm run data` | régénérer le journal et les crédits depuis le jeu (`../../TheAnvilOfFate/docs`) |
| `npm run data -- C:/chemin/TheAnvilOfFate` | idem, avec un autre chemin vers le jeu |
| `npm run build:gh` | build de production pour GitHub Pages |

## Données

`scripts/generate-data.mjs` lit les docs du jeu et écrit `public/data/journal.json` (depuis `docs/CHANGELOG.md`)
et `public/data/credits.json` (depuis `docs/CREDITS.md`).
Il écrit aussi `public/data/journal.en.json` depuis `translations/journal-en/*.md` : après `npm run data`, traduire les entrées qu'il signale
(`## titre français`, puis `# titre anglais` et le texte) et relancer. Une entrée française modifiée est à retraduire à la main. Ces fichiers sont versionnés : le build GitHub n'a pas accès au jeu.
Les personnages (`public/data/characters.json`) sont écrits à la main pour l'instant.

## Textes

`src/app/i18n/fr.ts` (référence) et `en.ts` (mêmes clés, vérifiées à la compilation). Les noms du jeu restent en français ; le journal anglais vient de `translations/journal-en/`.

## Pages

URL avec la langue en premier (`/fr/...`, `/en/...`) : accueil, `game`, `characters`, `forge`, `territories`, `journal`, `roadmap`, `media`, `credits`, `leaderboard`, `privacy`.
La page `leaderboard` lit `http://localhost:8080` en développement. En production, elle annonce une ouverture prochaine tant qu'aucune adresse n'est réglée dans `src/app/data/leaderboard.ts`.
Contenu réel aujourd'hui : accueil, personnages, journal, feuille de route, crédits. Les autres pages sont des gabarits « Bientôt ».

## À faire pour publier

1. Dépôt GitHub nommé `TheAnvilOfFate_website` (sinon, changer `--base-href` dans `build:gh`).
2. Settings > Pages > Source : **GitHub Actions**.

## Image et logo officiels

Dans `public/images/brand/` : `artwork` (accueil, Médias et image de partage) et `logo` (barre de menu, pied de page).
Les icônes d'onglet `public/favicon.*` et `public/apple-touch-icon.png` viennent du même logo.
Sources, dans le dépôt du jeu : `docs/img/promo/The anvil of FATE - screen Art 5.png` et `docs/img/logo/logo-jeu.png`.
