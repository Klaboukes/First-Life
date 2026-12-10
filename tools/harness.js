#!/usr/bin/env node
/* Headless tuning harness for the game.

   Reads the simulation (sim.js, everything before its export line), runs
   it under Node without a browser, and prints what happened. A full 20000-tick story takes about 4 seconds.

   Usage, from the repo root:
     node tools/harness.js sum                    12 seeds at default settings
     node tools/harness.js params                 one seed at 9 extreme settings
     node tools/harness.js detail <seed> [json]   snapshots and the whole chronicle
     node tools/harness.js sp <seed> [json]       every living species at the end
     node tools/harness.js hue                    plant colours across 8 seeds
     node tools/harness.js ev <seed> [ticks]      each event at fixed strengths
     node tools/harness.js div [n]                how much n worlds (24) differ: air, chapters, kinds, forms
     node tools/harness.js web [n]                who hunts whom in n worlds (12), what died of it, how unlike the living are
     node tools/harness.js order [n]              in what order n worlds (24) bring plants and animals, and where animals come before what feeds them

   [json] overrides starting parameters, each 0..1, for example
     node tools/harness.js detail 4242 "{\"warm\":0.9,\"ocean\":0.2}"
   Keys: warm, ocean, geo, tide (numbers) and nature (true/false). */

const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '..', 'sim.js');
const src = fs.readFileSync(file, 'utf8');

const end = src.lastIndexOf('\nexport');
if (end < 0) {
  throw new Error('Could not find the export line that ends sim.js.');
}
const sim = src.slice(0, end);

/* The tests run in the same scope as the simulation, so they see newSim,
   simTick and the rest directly. */
const tests = String.raw`
const [MODE = 'sum', ARG1, ARG2] = process.argv.slice(2);
const DEFAULTS = { warm: .5, ocean: .5, geo: .5, tide: .5, nature: true };
const frac = t => (t / TOTAL).toFixed(2);
const kindCounts = S => { const k = {}; for (const s of S.sp) if (s.est) k[s.kind] = (k[s.kind] || 0) + 1; return Object.entries(k).map(([a, b]) => a + ':' + b).join(' '); };
const steps = S => Object.entries(S.innFirst).map(([k, v]) => k + '@' + frac(v)).join(' ');

function run(seed, over) {
  const t0 = Date.now();
  const S = newSim(Object.assign({ seed }, DEFAULTS, over || {}));
  const snaps = [];
  for (let i = 0; i < TOTAL; i++) {
    simTick(S);
    if (S.tick % 2500 === 0) snaps.push({ t: S.tick, species: S.sp.length, o2: +S.o2.toFixed(3), ch4: +S.ch4.toFixed(3), h2: +S.h2.toFixed(3), T: +S.Tg.toFixed(1), sea: +S.sea.toFixed(1), ice: +S.iceFrac.toFixed(2), dust: +S.dust.toFixed(2), iron: +S.iron.toFixed(2), bio: S.stats.bio.map(Math.round), landPlants: Math.round(S.stats.photoLand), kinds: kindCounts(S) });
  }
  return { S, ms: Date.now() - t0, snaps };
}

if (MODE === 'sum') {
  for (const seed of [11, 222, 3333, 44444, 55555, 60606, 7, 81818, 1234, 90210, 31415, 27182]) {
    const { S, ms } = run(seed);
    console.log('seed', seed, '|', ms, 'ms | life@' + frac(S.lifeT), S.origin, '| chapters', S.chap.length, '| alive', S.sp.length, '| extinct', S.extinct);
    console.log('  steps:', steps(S));
    console.log('  chapters:', S.chap.map(c => c.k + '@' + frac(c.t)).join(' '));
    console.log('  kinds:', kindCounts(S));
    console.log('  o2', S.o2.toFixed(2), 'ch4', S.ch4.toFixed(2), 'h2', S.h2.toFixed(2), '| land plants', Math.round(S.stats.photoLand), '| land animals', Math.round(S.stats.landAnimal));
  }
} else if (MODE === 'params') {
  for (const P of [{ warm: 0 }, { warm: 1 }, { ocean: 0 }, { ocean: 1 }, { geo: 0 }, { geo: 1 }, { tide: 0 }, { tide: 1 }, { warm: .1, ocean: .9, geo: .1, tide: .1 }]) {
    const { S, snaps } = run(+ARG1 || 4242, P);
    console.log(JSON.stringify(P), '| life@' + frac(S.lifeT), S.origin, '| chapters', S.chap.length, '| alive', S.sp.length, '| extinct', S.extinct, '| T', S.Tg.toFixed(1), '| o2', S.o2.toFixed(3), 'ch4', S.ch4.toFixed(3));
    console.log('  steps:', steps(S));
    console.log('  end:  ', snaps[snaps.length - 1].kinds);
  }
} else if (MODE === 'detail') {
  const { S, snaps } = run(+ARG1 || 11, JSON.parse(ARG2 || '{}'));
  for (const s of snaps) console.log(JSON.stringify(s));
  for (const l of S.log) console.log((l.t / TOTAL * GYR).toFixed(2), l.c, l.s);
  console.log(JSON.stringify(saveSim(S)).length, 'bytes in a save');
} else if (MODE === 'sp') {
  const { S } = run(+ARG1 || 11, JSON.parse(ARG2 || '{}'));
  let sea = 0, shallow = 0;
  for (let k = 0; k < NR; k++) { if (S.e[k] < 0) sea++; if (S.e[k] < 0 && S.e[k] > -19) shallow++; }
  console.log('sea regions', sea, '| shallow', shallow, '| T', S.Tg.toFixed(1), '| o2', S.o2.toFixed(3));
  for (const s of S.sp) {
    let regions = 0, good = 0;
    for (let k = 0; k < NR; k++) { if (s.pop[k] > 0) regions++; if (s.suit[k] > .2) good++; }
    console.log(s.kind.padEnd(10), s.name.padEnd(28), 'pop', s.tot.toFixed(0).padStart(5), '| regions', regions, '| suitable', good, '| hab', s.hab.toFixed(2), '±' + s.htol.toFixed(2), '| temp', s.topt.toFixed(0), '±' + s.ttol.toFixed(0), '| size', s.size.toFixed(2), '| inn', s.inn, '| b', s.b.join(''), '| nic', s.nic, '| br', s.br, '| age', S.tick - s.born);
  }
} else if (MODE === 'hue') {
  const meanHue = (S, pick) => { let x = 0, y = 0, t = 0; for (const s of S.sp) if (pick(s)) { x += Math.cos(s.hue * Math.PI / 180) * s.tot; y += Math.sin(s.hue * Math.PI / 180) * s.tot; t += s.tot; } return t ? Math.round((Math.atan2(y, x) * 180 / Math.PI + 360) % 360) : 'none'; };
  for (const seed of [11, 222, 3333, 44444, 4242, 61562, 7, 1234]) {
    const { S } = run(seed);
    console.log('seed', seed, '| sea plants', meanHue(S, s => s.guild === 1 && !(s.inn & I.LAND)), '| land plants', meanHue(S, s => s.guild === 1 && (s.inn & I.LAND)), '| all:', S.sp.filter(s => s.guild === 1).map(s => Math.round(((s.hue % 360) + 360) % 360)).join(','));
  }
} else if (MODE === 'ev') {
  const describe = S => S.sp.length + ' species, biomass ' + Math.round(S.stats.total) + ' | ' + kindCounts(S);
  const S = newSim(Object.assign({ seed: +ARG1 || 44444 }, DEFAULTS, { nature: false }));
  for (let i = 0; i < (+ARG2 || 13000); i++) simTick(S);
  console.log('before      ', describe(S));
  const saved = JSON.stringify(saveSim(S));
  const copy = loadSim(JSON.parse(saved));
  for (let i = 0; i < 300; i++) { simTick(S); simTick(copy); }
  console.log('original+300', describe(S));
  console.log('reloaded+300', describe(copy));
  const cases = [
    ['meteor .95', T => evMeteor(T, 20, 20, .95, true)],
    ['meteor .3', T => evMeteor(T, 20, 20, .3, true)],
    ['volcano .95', T => evVolcano(T, 0, .95, true)],
    ['volcano .4', T => evVolcano(T, 0, .4, true)],
    ['solar .9', T => evSolar(T, .9, true)],
  ];
  for (const [name, fire] of cases) {
    const T = loadSim(JSON.parse(saved));
    fire(T);
    for (let i = 0; i < 200; i++) simTick(T);
    console.log(name.padEnd(12), describe(T), '| dust', T.dust.toFixed(2), '| T', T.Tg.toFixed(1));
    console.log('             ', T.log.filter(l => l.c === 'after').slice(-1).map(l => l.s).join(' / ') || '(no aftermath logged)');
  }
} else if (MODE === 'div') {
  const n = +ARG1 || 24, tally = {}, seen = {};
  const add = (k, v) => { (tally[k] = tally[k] || {})[v] = (tally[k][v] || 0) + 1; };
  for (let i = 0; i < n; i++) {
    const seed = 1000 + i * 7919 % 90000, { S } = run(seed, ARG2 ? JSON.parse(ARG2) : null);
    const kinds = {}; for (const s of S.sp) if (s.est) kinds[s.kind] = 1;
    for (const k in S.kinds) seen[k] = (seen[k] || 0) + 1;
    const air = S.o2 > .08 ? 'oxygen' : S.ch4 > .08 ? 'methane' : 'neither';
    const plans = ['-', 'R', 'B', 'S', 'C'], pl = {}; for (const s of S.sp) if (s.est && s.guild >= 2 && s.b[0]) pl[plans[s.b[0]]] = (pl[plans[s.b[0]]] || 0) + 1;
    const mind = S.sp.filter(s => s.inn & I.MIND).map(s => s.kind + ':' + s.b.join('')).join(',');
    add('air', air); add('steps', Object.keys(S.innFirst).length); add('mind', S.innFirst.mind === undefined ? 'none' : 'yes'); add('land', S.innFirst.land === undefined ? 'no' : 'yes'); add('sky', S.innFirst.flight !== undefined && S.innFirst.lift !== undefined ? 'both' : S.innFirst.flight !== undefined ? 'wings' : S.innFirst.lift !== undefined ? 'gas' : 'none');
    console.log(String(seed).padEnd(6), air.padEnd(8), 'ch', String(S.chap.length).padStart(2), 'sp', String(S.sp.length).padStart(2), 'kinds', String(Object.keys(kinds).length).padStart(2), 'plans', JSON.stringify(pl).replace(/"/g, ''), mind ? '| minds ' + mind : '');
    console.log('       ', S.chap.map(c => c.k).join(' > '));
    console.log('       ', Object.keys(kinds).join(' '));
    console.log('       ', steps(S), '| T', S.Tg.toFixed(0));
  }
  console.log(JSON.stringify(tally));
  console.log('kinds ever seen, in how many worlds:', Object.entries(seen).sort((a, b) => b[1] - a[1]).map(([a, b]) => a + ':' + b).join(' '));
  console.log('never:', Object.keys(KIND).filter(k => !seen[k]).join(' '));
} else if (MODE === 'web') {
  for (let i = 0; i < (+ARG1 || 12); i++) {
    const seed = 1000 + i * 7919 % 90000, { S, ms } = run(seed, ARG2 ? JSON.parse(ARG2) : null);
    const bodies = S.sp.filter(s => s.est && !speck(s)), seen = bodies.filter(s => s.tot > 5);
    const like = bodies.map(s => Math.min(...bodies.filter(o => o !== s && (o.guild < 2) === (s.guild < 2)).map(o => unlike(s, o)), 4));
    const hunters = S.sp.filter(s => s.prey);
    console.log('seed', seed, ms + ' ms', '| alive', S.sp.length, 'bodies', bodies.length, 'in numbers', seen.length, '| biomass', Math.round(S.stats.total), '| extinct', S.extinct, '| nearest look-alike', (like.reduce((a, b) => a + b, 0) / Math.max(1, like.length)).toFixed(2), '| same body', new Set(seen.map(s => s.guild + ':' + s.kind + s.b.join(''))).size, 'forms of', seen.length, '| hunters with a quarry', hunters.length, '| guilds', [0, 1, 2, 3].map(g => bodies.filter(s => s.guild === g).length).join('/'), '| land/sea/air animals', bodies.filter(s => s.guild > 1 && (s.inn & I.LAND) && !(s.inn & I.FLIGHT)).length + '/' + bodies.filter(s => s.guild > 1 && !(s.inn & (I.LAND | I.FLIGHT))).length + '/' + bodies.filter(s => s.guild > 1 && (s.inn & I.FLIGHT)).length, '| hunted out', S.dead.filter(d => d.by).length);
    for (const l of S.log) if (l.c === 'hunt' || l.c === 'hunted') console.log('   ', frac(l.t), l.c, l.s);
    for (const l of S.log) if (l.c === 'after') console.log('      ', frac(l.t), l.s);
  }
} else if (MODE === 'order') {
  /* The first tick at which each rung is established, plants beside animals. A rung is read off the lineages themselves, not off the
     steps in innFirst, so that the same test runs on any version of the simulation. */
  const pl = s => s.guild === 1 && (s.inn & I.MULTI) && !(s.inn & I.MOTILE) && !(s.inn & I.FLIGHT), an = s => s.guild >= 2 && (s.inn & I.MULTI), L = s => s.inn & I.LAND;
  const RUNG = { weeds: s => pl(s) && !L(s), bodies: s => an(s), movers: s => an(s) && (s.inn & I.MOTILE), landplants: s => pl(s) && L(s), landanimals: s => an(s) && L(s), stems: s => pl(s) && L(s) && (s.inn & I.VASC),
    trees: s => pl(s) && L(s) && (s.inn & I.VASC) && s.size > .52, walkers: s => an(s) && L(s) && (s.inn & I.LIMBS), flowers: s => pl(s) && (s.inn & I.SEED), flyers: s => an(s) && L(s) && (s.inn & I.FLIGHT), minds: s => s.inn & I.MIND };
  const PAIRS = [['weeds', 'bodies'], ['weeds', 'movers'], ['landplants', 'landanimals'], ['stems', 'walkers'], ['stems', 'trees'], ['trees', 'flowers'], ['landplants', 'flyers']];
  const n = +ARG1 || 24, bad = {}, when = {};
  for (let i = 0; i < n; i++) {
    const seed = 1000 + i * 7919 % 90000, S = newSim(Object.assign({ seed }, DEFAULTS, ARG2 ? JSON.parse(ARG2) : null)), t = {}, snap = [];
    for (let j = 0; j < TOTAL; j++) { simTick(S); if (j % 10) continue;
      for (const r in RUNG) if (t[r] === undefined && S.sp.some(s => s.est && RUNG[r](s))) t[r] = S.tick;
      if ((j + 1) % 2000 === 1 && j > 5000) { let w = 0, g = 0, a = 0, la = 0; for (const s of S.sp) { if (pl(s)) { if (L(s)) g += s.tot; else w += s.tot } else if (an(s)) { if (L(s)) la += s.tot; else a += s.tot } } snap.push(frac(S.tick) + ' ' + [w, a, g, la].map(Math.round).join('/')); } }
    const wrong = PAIRS.filter(([a, b]) => t[b] !== undefined && !(t[a] <= t[b]));
    for (const [a, b] of wrong) bad[a + ' after ' + b] = (bad[a + ' after ' + b] || 0) + 1;
    for (const r in RUNG) (when[r] = when[r] || []).push(t[r]);
    console.log(String(seed).padEnd(6), Object.keys(RUNG).map(r => r + '@' + (t[r] === undefined ? '--' : frac(t[r]))).join(' '), '| firsts', Object.keys(S.innFirst).length, '| sea plants/sea animals/land plants/land animals', snap.join('  '));
    if (wrong.length) console.log('       wrong way round:', wrong.map(([a, b]) => a + ' after ' + b).join(', '));
  }
  for (const r in when) { const v = when[r].filter(x => x !== undefined).sort((a, b) => a - b); console.log(r.padEnd(12), v.length + ' of ' + n, v.length ? 'earliest ' + frac(v[0]) + ' middle ' + frac(v[v.length >> 1]) + ' latest ' + frac(v[v.length - 1]) : ''); }
  console.log('wrong way round:', JSON.stringify(bad));
} else {
  console.log('Unknown mode "' + MODE + '". Modes: sum, params, detail, sp, hue, ev, div, web, order.');
}
`;

new Function('"use strict";' + sim + tests)();
