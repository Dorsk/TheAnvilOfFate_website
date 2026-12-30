// Envoie au service ce que le jeu enverrait, de plus en plus vite, puis vérifie que les totaux sont exacts.
// Lancé par stress.ps1 sur une base jetable. Usage : node stress.mjs <service> <service aux limites réelles>
import http from 'node:http';
import { randomUUID } from 'node:crypto';

const [BASE, LIMITED] = process.argv.slice(2);
const PLAYERS = 1000;
const HISTORY = 50;
const STEPS = [25, 100, 300, 600];
const STEP_MS = 8000;
const CHARACTERS = ['Warrior', 'Recruit', 'Scout', 'Archer', 'Artificer', 'Bastion', 'Dark', 'Disquaire', 'Engineer', 'Frozen', 'Kalo', 'LakeLancer', 'Pyromane'];
const TERRITORIES = ['Plain', 'Hills', 'Desert', 'Mountain', 'Aztec', 'Castle', 'PirateBay'];
const BOARDS = ['planets', 'kills', 'champions', 'gold'];
const PERIODS = ['day', 'week', 'month', 'all'];
const agent = new http.Agent({ keepAlive: true, maxSockets: 1000 });
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const between = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
let failures = 0;

function call(method, path, { body, auth, base = BASE, localAddress } = {}) {
  return new Promise((resolve) => {
    const data = body === undefined ? null : Buffer.from(typeof body === 'string' ? body : JSON.stringify(body));
    const headers = { Accept: 'application/json' };
    if (data) { headers['Content-Type'] = 'application/json; charset=utf-8'; headers['Content-Length'] = data.length; }
    if (auth) { headers.Authorization = `Bearer ${auth.id}.${auth.secret}`; }
    const from = performance.now();
    const done = (status, text) => {
      let json = null;
      try { json = JSON.parse(text); } catch { /* réponse vide ou erreur */ }
      resolve({ status, json, ms: performance.now() - from });
    };
    const request = http.request(base + path, { method, headers, agent, localAddress, timeout: 10_000 }, (response) => { // 10 s, comme le jeu
      const parts = [];
      response.on('data', (part) => parts.push(part));
      response.on('end', () => done(response.statusCode, Buffer.concat(parts).toString()));
      response.on('error', () => done(0, ''));
    });
    request.on('timeout', () => request.destroy());
    request.on('error', () => done(0, ''));
    request.end(data);
  });
}

async function pool(items, size, work) {
  const queue = items.values();
  await Promise.all(Array.from({ length: size }, async () => { for (const item of queue) { await work(item); } }));
}

function check(name, ok, detail = '') {
  failures += ok ? 0 : 1;
  console.log(`${ok ? 'OK    ' : 'ECHEC '} ${name}${detail === '' ? '' : ` : ${detail}`}`);
}

/** Un territoire vraisemblable, à la suite des précédents. */
function makeRun(player) {
  const victory = Math.random() < 0.5;
  const seconds = victory ? between(360, 620) : between(60, 600);
  player.age -= 900;
  const taken = victory && Math.random() < 0.3;
  const run = {
    id: randomUUID(), character: pick(CHARACTERS), territory: pick(TERRITORIES), planet: player.planet, kills: seconds * between(3, 15),
    gold: between(50, 900), seconds, victory, abandoned: !victory && Math.random() < 0.2, interrupted: false, planetTaken: taken,
    thirdPerson: Math.random() < 0.5, ageSeconds: player.age,
  };
  player.planet += taken ? 1 : 0;
  return run;
}

const send = (player, runs) => call('POST', '/v1/runs', { auth: player, body: { gameVersion: 'stress', runs } });

/** Ajoute aux totaux attendus ce que le service dit avoir accepté. */
function count(player, runs, reply) {
  if (reply.status !== 200) { player.unsure = true; return 0; }
  let accepted = 0;
  reply.json.results.forEach((result, index) => {
    if (result.status !== 'accepted') { return; }
    const run = runs[index];
    ++accepted;
    player.kills += run.kills; player.gold += run.gold; player.seconds += run.seconds;
    if (run.planetTaken) { player.taken.add(run.planet); }
  });
  return accepted;
}

const at = (sorted, share) => sorted.length ? Math.round(sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * share))]) : 0;

// --- Joueurs et historique ---
const players = [];
let from = performance.now();
await pool(Array.from({ length: PLAYERS }, (_, index) => index), 50, async (index) => {
  const reply = await call('POST', '/v1/players', { body: { pseudo: `Testeur ${index + 1000}`, startPlanet: 1 } });
  if (reply.status === 201) {
    players.push({ ...reply.json, planet: 1, age: 900 * 400, kills: 0, gold: 0, seconds: 0, taken: new Set(), busy: false, unsure: false });
  }
});
check('Inscriptions', players.length === PLAYERS, `${players.length} joueurs en ${((performance.now() - from) / 1000).toFixed(1)} s`);
from = performance.now();
let stored = 0;
await pool(players, 20, async (player) => {
  const runs = Array.from({ length: HISTORY }, () => makeRun(player));
  const reply = await send(player, runs);
  stored += count(player, runs, reply);
});
check('Historique envoyé par lots de 50', stored === PLAYERS * HISTORY, `${stored} parties en ${((performance.now() - from) / 1000).toFixed(1)} s`);

// --- Montée en charge : 65 % lecture du site, 15 % lecture du jeu, 20 % envoi d'une partie ---
console.log('\nsimultanés | demandes/s | parties/s | lecture p50/p95/p99 ms | envoi p50/p95/p99 ms | erreurs');
for (const size of STEPS) {
  const reads = [];
  const writes = [];
  const errors = {};
  const end = performance.now() + STEP_MS;
  from = performance.now();
  await Promise.all(Array.from({ length: size }, async () => {
    while (performance.now() < end) {
      const dice = Math.random();
      let reply;
      if (dice < 0.2) {
        let player = pick(players);
        while (player.busy) { player = pick(players); }
        player.busy = true; // Un jeu n'envoie qu'une chose à la fois.
        const run = makeRun(player);
        reply = await send(player, [run]);
        stored += count(player, [run], reply);
        if (reply.status === 200 && reply.json.results[0].status !== 'accepted') { errors[reply.json.results[0].reason] = (errors[reply.json.results[0].reason] ?? 0) + 1; }
        player.busy = false;
        writes.push(reply.ms);
      } else {
        reply = await call('GET', `/v1/leaderboards?board=${pick(BOARDS)}&period=${pick(PERIODS)}`, { auth: dice < 0.35 ? pick(players) : undefined });
        reads.push(reply.ms);
      }
      if (reply.status !== 200) { errors[reply.status] = (errors[reply.status] ?? 0) + 1; }
    }
  }));
  const seconds = (performance.now() - from) / 1000;
  reads.sort((a, b) => a - b);
  writes.sort((a, b) => a - b);
  const show = (list) => `${at(list, 0.5)}/${at(list, 0.95)}/${at(list, 0.99)}`;
  const failed = Object.keys(errors).length > 0;
  failures += failed ? 1 : 0;
  console.log(`${size} | ${Math.round((reads.length + writes.length) / seconds)} | ${Math.round(writes.length / seconds)} | ${show(reads)} | ${show(writes)} | ${failed ? JSON.stringify(errors) : 0}`);
}

// --- Envois anormaux ---
console.log('');
const one = players[0];
const other = players[1];
const good = makeRun(one);
const twice = await Promise.all(Array.from({ length: 30 }, () => send(one, [good])));
const states = twice.map((reply) => reply.json?.results?.[0]?.status ?? reply.status);
twice.forEach((reply) => { stored += count(one, [good], reply); });
check('Même partie envoyée 30 fois en même temps', states.filter((state) => state === 'accepted').length === 1 && states.filter((state) => state === 'duplicate').length === 29,
  JSON.stringify(Object.groupBy(states, (state) => state), (key, value) => (Array.isArray(value) ? value.length : value)));
// Deux joueurs, un même identifiant : un seul doit compter, sans erreur du service.
let clash = 0;
for (let turn = 0; turn < 20; ++turn) {
  const mine = makeRun(one);
  const theirs = { ...makeRun(other), id: mine.id };
  const [a, b] = await Promise.all([send(one, [mine]), send(other, [theirs])]);
  stored += count(one, [mine], a) + count(other, [theirs], b);
  clash += a.status >= 500 || b.status >= 500 ? 1 : 0;
}
check('Même identifiant pour deux joueurs au même instant', clash === 0, `${clash} erreurs 500 sur 20`);
const forged = [
  { kills: 9_999_999 }, { gold: 99_999_999 }, { planet: 500 }, { seconds: 10, kills: 0, gold: 0, victory: true, planetTaken: false },
  { victory: false, planetTaken: true }, { character: "x'; drop table runs;--" }, { kills: -5 },
];
const refused = await send(other, forged.map((change) => ({ ...makeRun(other), ...change })));
check('Parties truquées refusées', refused.status === 200 && refused.json.results.every((result) => result.status === 'refused'), `${refused.json?.results?.length} sur ${forged.length}`);
check('Mauvais secret', (await call('POST', '/v1/runs', { auth: { id: one.id, secret: 'faux' }, body: { runs: [good] } })).status === 401);
check('Texte illisible', (await call('POST', '/v1/runs', { auth: one, body: '{"runs":[' })).status === 400);
check('Envoi trop gros', (await call('POST', '/v1/runs', { auth: one, body: 'x'.repeat(200_000) })).status === 413);
check('Tableau inconnu', (await call('GET', '/v1/leaderboards?board=zzz&period=day')).status === 400);

// --- Exactitude ---
let wrong = 0;
let unsure = 0;
await pool(players, 50, async (player) => {
  if (player.unsure) { ++unsure; return; }
  const { json } = await call('GET', '/v1/leaderboards?board=kills&period=all', { auth: player });
  const me = json?.me;
  wrong += me && me.kills === player.kills && me.gold === player.gold && me.seconds === player.seconds && me.planets === player.taken.size ? 0 : 1;
});
check('Totaux de chaque joueur recalculés', wrong === 0 && unsure === 0, `${wrong} faux, ${unsure} non vérifiables`);
console.log(`PARTIES ${stored}`);

// --- Limites réelles, une seule adresse, encore jamais vue ---
const flood = await Promise.all(Array.from({ length: 400 }, () => call('GET', '/v1/leaderboards?board=kills&period=day', { base: LIMITED, localAddress: '127.0.0.9' })));
const passed = flood.filter((reply) => reply.status === 200).length;
// 240 si la minute change pendant l'essai.
check('Limite par adresse (120 lectures par minute)', (passed === 120 || passed === 240) && flood.every((reply) => [200, 429].includes(reply.status)), `${passed} passées sur 400`);

agent.destroy();
process.exitCode = failures ? 1 : 0;
