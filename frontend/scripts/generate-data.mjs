// Régénère les données du site à partir du dépôt du jeu.
//
//   npm run data                         (jeu dans ../../TheAnvilOfFate)
//   npm run data -- C:/chemin/TheAnvilOfFate
//
// Produit :
//   public/data/journal.json      notes de mise à jour (docs/CHANGELOG.md du jeu)
//   public/data/journal.en.json   leur traduction (translations/journal-en/*.md)
//   public/data/credits.json   crédits (docs/CREDITS.md du jeu, en HTML)
//
// Les personnages (public/data/characters.json) sont écrits à la main pour l'instant :
// ils vivent dans le code C++ du jeu, pas dans des fichiers de données lisibles.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';

const siteRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const gameRoot = path.resolve(process.argv[2] || process.env.ANVIL_PATH || path.join(siteRoot, '..', '..', 'TheAnvilOfFate'));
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
  .replace(/^\*\*Technique\*\*[\s\S]*?(?=^\*\*|^### |(?![\s\S]))/gm, '')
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
})
  // Un lot purement technique n'a plus de texte : il n'est pas publié. Les notes de tournage non plus.
  .filter((entry) => entry.html.trim() && !entry.title.startsWith('Tournage'));
fs.writeFileSync(path.join(out, 'journal.json'), JSON.stringify(journal, null, 1));

// Journal anglais : traduit à la main depuis le français, une section par entrée
// (« ## titre français » puis « # titre anglais » et le texte). Sans traduction, l'entrée reste en français.
const translations = new Map();
const translationDir = path.join(siteRoot, 'translations', 'journal-en');
for (const file of fs.readdirSync(translationDir).filter((name) => name.endsWith('.md'))) {
  const text = fs.readFileSync(path.join(translationDir, file), 'utf8').replace(/\r/g, '');
  for (const section of text.split(/^## /m).slice(1)) {
    const [french, english, ...body] = section.split('\n');
    translations.set(french.trim(), { title: english.replace(/^# /, '').trim(), html: marked.parse(body.join('\n').trim()) });
  }
}
const journalEn = journal.map((entry) => ({
  ...entry,
  version: /^Non publi[ée]$/.test(entry.version) ? 'Unreleased' : entry.version,
  ...(translations.get(entry.title) ?? { untranslated: true }),
}));
fs.writeFileSync(path.join(out, 'journal.en.json'), JSON.stringify(journalEn, null, 1));
const untranslated = journalEn.filter((entry) => entry.untranslated).map((entry) => entry.title);
if (untranslated.length) console.warn(`Journal : ${untranslated.length} entrée(s) sans traduction anglaise :\n  ${untranslated.join('\n  ')}`);

const creditsPath = path.join(docs, 'CREDITS.md');
const credits = fs.existsSync(creditsPath) ? marked.parse(fs.readFileSync(creditsPath, 'utf8')) : '';
fs.writeFileSync(path.join(out, 'credits.json'), JSON.stringify({ html: credits }));
// Forge : l'arbre est lu dans le code du jeu, pour rester identique (noms, prix, prérequis, positions).
const forgeSource = path.join(gameRoot, 'TheAnvilOfFate/Source/TheAnvilOfFate/Progression/ProgressionSubsystem.cpp');
const cpp = fs.readFileSync(forgeSource, 'utf8');
const str = (s) => JSON.parse(`"${s}"`);
const BRANCHES = ['Survival', 'Arsenal', 'Mobility', 'Elemental', 'Core', 'Fury', 'Drone', 'Fate'];
const T = String.raw`LOCTEXT\("\w+",\s*"((?:[^"\\]|\\.)*)"\)`;
const places = new Map([...cpp.matchAll(/\{ TEXT\("(\w+)"\), (-?\d+), (-?\d+), (true|false) \}/g)]
  .map((m) => [m[1], { x: +m[2], y: +m[3], keystone: m[4] === 'true' }]));
const nodes = [];
const add = new RegExp(String.raw`Add\(TEXT\("(\w+)"\), ${T}, ${T}, S::(\w+), ([\d.]+)f, ([\w:]+), (\d+), B::(\w+), (\d+), (?:TEXT\("(\w+)"\)|NAME_None), (\d+)\)`, 'g');
for (const m of cpp.matchAll(add)) {
  nodes.push({ id: m[1], name: str(m[2]), description: str(m[3]), stat: m[4], maxRank: m[6].includes("Endless") ? 0 : +m[6],
    cost: +m[7], branch: m[8], tier: +m[9], requires: m[10] ?? '', requiredRank: +m[11], doubles: false });
}
const apexText = str(new RegExp(T).exec(cpp.slice(cpp.indexOf('const auto AddApex')))[1]);
for (const m of cpp.matchAll(new RegExp(String.raw`AddApex\(TEXT\("(\w+)"\), ${T}, B::(\w+), TEXT\("(\w+)"\)\)`, 'g'))) {
  nodes.push({ id: m[1], name: str(m[2]), description: apexText, stat: 'Damage', maxRank: 0, cost: 200, branch: m[3], tier: 4,
    requires: m[4], requiredRank: 1, doubles: true });
}
const forge = nodes.map((n) => ({ ...n, ...places.get(n.id) }));
const lost = forge.filter((n) => n.x === undefined).map((n) => n.id);
if (forge.length !== places.size || lost.length || forge.some((n) => !BRANCHES.includes(n.branch))) {
  console.error(`Forge illisible : ${forge.length} nœuds pour ${places.size} positions ${lost.join(' ')}`);
  process.exit(1);
}
fs.writeFileSync(path.join(out, 'forge.json'), JSON.stringify(forge, null, 1));

console.log(`forge.json : ${forge.length} nœuds`);
console.log(`journal.json : ${journal.length} entrées, credits.json : ${credits.length} caractères`);
