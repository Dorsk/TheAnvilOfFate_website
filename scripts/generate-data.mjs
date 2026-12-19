// Régénère les données du site à partir du dépôt du jeu.
//
//   npm run data                         (jeu dans ../TheAnvilOfFate)
//   npm run data -- C:/chemin/TheAnvilOfFate
//
// Produit :
//   public/data/journal.json   notes de mise à jour (docs/CHANGELOG.md du jeu)
//   public/data/credits.json   crédits (docs/CREDITS.md du jeu, en HTML)
//
// Les personnages (public/data/characters.json) sont écrits à la main pour l'instant :
// ils vivent dans le code C++ du jeu, pas dans des fichiers de données lisibles.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';

const siteRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const gameRoot = path.resolve(process.argv[2] || process.env.ANVIL_PATH || path.join(siteRoot, '..', 'TheAnvilOfFate'));
const docs = path.join(gameRoot, 'docs');
if (!fs.existsSync(path.join(docs, 'CHANGELOG.md'))) {
  console.error(`Dépôt du jeu introuvable : ${gameRoot}\nPassez son chemin en argument : npm run data -- <chemin>`);
  process.exit(1);
}
const out = path.join(siteRoot, 'public', 'data');
fs.mkdirSync(out, { recursive: true });

// Journal : chaque « ## » du CHANGELOG devient une entrée (la plus récente en premier).
const changelog = fs.readFileSync(path.join(docs, 'CHANGELOG.md'), 'utf8');
const parts = changelog.split(/^## /m).slice(1);
// Le site ne publie ni les détails techniques, ni les tests, ni les commandes de développement.
const forPlayers = (text) => text
  .replace(/\r/g, '')
  .replace(/^### Technique[\s\S]*?(?=^### |(?![\s\S]))/gm, '')
  .split('\n')
  .filter((line) => !/^\s*- (Technique|Tests? :)/.test(line))
  .map((line) => line.replace(/[^.]*(commandes? console|commandes Anvil|Tests : \d+)[^.]*\./gi, ''))
  .filter((line) => !/Anvil(?!OfFate)[A-Z]\w+/.test(line))
  .join('\n');
const journal = parts.map((part, i) => {
  const [head, ...rest] = part.split('\n');
  const m = /^\[([^\]]+)\]\s*(.*)$/.exec(head.trim());
  return {
    version: m ? m[1] : head.trim(),
    title: m ? m[2] : head.trim(),
    date: '',
    html: marked.parse(forPlayers(rest.join('\n')).trim()),
  };
});
fs.writeFileSync(path.join(out, 'journal.json'), JSON.stringify(journal, null, 1));

const creditsPath = path.join(docs, 'CREDITS.md');
const credits = fs.existsSync(creditsPath) ? marked.parse(fs.readFileSync(creditsPath, 'utf8')) : '';
fs.writeFileSync(path.join(out, 'credits.json'), JSON.stringify({ html: credits }));
console.log(`journal.json : ${journal.length} entrées, credits.json : ${credits.length} caractères`);
