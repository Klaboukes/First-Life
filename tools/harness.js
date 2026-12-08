#!/usr/bin/env node
/* Headless tuning harness for game.html.

   Pulls the simulation section out of game.html (everything in the script
   before the PAINTING banner), runs it under Node without a browser, and
   prints what happened. A full 20000-tick story takes about 4 seconds.

   Usage, from the repo root:
     node tools/harness.js sum                    12 seeds at default settings
     node tools/harness.js params                 one seed at 9 extreme settings
     node tools/harness.js detail <seed> [json]   snapshots and the whole chronicle
     node tools/harness.js sp <seed> [json]       every living species at the end
     node tools/harness.js hue                    plant colours across 8 seeds
     node tools/harness.js ev <seed> [ticks]      each event at fixed strengths

   [json] overrides starting parameters, each 0..1, for example
     node tools/harness.js detail 4242 "{\"warm\":0.9,\"ocean\":0.2}"
   Keys: warm, ocean, geo, tide (numbers) and nature (true/false). */

const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '..', 'game.html');
const html = fs.readFileSync(file, 'utf8');

const start = html.indexOf('<script>');
const banner = html.indexOf('PAINTING.');
const end = html.lastIndexOf('/*', banner);
const domHelper = 'const $=id=>document.getElementById(id),';
if (start < 0 || banner < 0 || end < start) {
  throw new Error('Could not find the simulation section in game.html (script tag or PAINTING banner missing).');
}
let sim = html.slice(start + '<script>'.length, end);
if (!sim.includes(domHelper)) {
  throw new Error('The first line of the script changed; update domHelper in tools/harness.js.');
}
sim = sim.replace(domHelper, 'const ');

/* The tests run inside the game's own closure, so they see newSim, simTick
   and the rest directly. */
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
    if (S.tick % 2500 === 0) snaps.push({ t: S.tick, species: S.sp.length, o2: +S.o2.toFixed(3), T: +S.Tg.toFixed(1), sea: +S.sea.toFixed(1), ice: +S.iceFrac.toFixed(2), dust: +S.dust.toFixed(2), iron: +S.iron.toFixed(2), bio: S.stats.bio.map(Math.round), landPlants: Math.round(S.stats.photoLand), kinds: kindCounts(S) });
  }
  return { S, ms: Date.now() - t0, snaps };
}

if (MODE === 'sum') {
  for (const seed of [11, 222, 3333, 44444, 55555, 60606, 7, 81818, 1234, 90210, 31415, 27182]) {
    const { S, ms } = run(seed);
    console.log('seed', seed, '|', ms, 'ms | life@' + frac(S.lifeT), S.origin, '| era', S.era + 1, 'of 10 | alive', S.sp.length, '| extinct', S.extinct);
    console.log('  steps:', steps(S));
    console.log('  o2', S.o2.toFixed(2), '| land plants', Math.round(S.stats.photoLand), '| land animals', Math.round(S.stats.landAnimal));
  }
} else if (MODE === 'params') {
  for (const P of [{ warm: 0 }, { warm: 1 }, { ocean: 0 }, { ocean: 1 }, { geo: 0 }, { geo: 1 }, { tide: 0 }, { tide: 1 }, { warm: .1, ocean: .9, geo: .1, tide: .1 }]) {
    const { S, snaps } = run(+ARG1 || 4242, P);
    console.log(JSON.stringify(P), '| life@' + frac(S.lifeT), S.origin, '| era', S.era + 1, 'of 10 | alive', S.sp.length, '| extinct', S.extinct, '| T', S.Tg.toFixed(1), '| o2', S.o2.toFixed(3));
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
    console.log(s.kind.padEnd(10), s.name.padEnd(28), 'pop', s.tot.toFixed(0).padStart(5), '| regions', regions, '| suitable', good, '| hab', s.hab.toFixed(2), '±' + s.htol.toFixed(2), '| temp', s.topt.toFixed(0), '±' + s.ttol.toFixed(0), '| size', s.size.toFixed(2), '| inn', s.inn, '| age', S.tick - s.born);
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
} else {
  console.log('Unknown mode "' + MODE + '". Modes: sum, params, detail, sp, hue, ev.');
}
`;

new Function(sim + tests + '\n})();')();
