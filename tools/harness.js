#!/usr/bin/env node
/* Headless tuning harness for the game.

   Reads the simulation (sim.js, everything before its export line), runs
   it under Node without a browser, and prints what happened. A full 20000-tick story takes some 8 to 12 seconds.
   story.js is read after it (without its import line and its export line): what the game puts on the picture.

   Usage, from the repo root:
     node tools/harness.js sum                    12 seeds at default settings
     node tools/harness.js params                 one seed at 9 extreme settings
     node tools/harness.js detail <seed> [json]   snapshots and the whole chronicle
     node tools/harness.js sp <seed> [json]       every living species at the end
     node tools/harness.js hue                    plant colours across 8 seeds
     node tools/harness.js ev <seed> [ticks]      each event at fixed strengths
     node tools/harness.js div [n]                how much n worlds (24) differ: air, chapters, kinds, forms
     node tools/harness.js web [n]                who hunts whom in n worlds (12), what died of it, how unlike the living are
     node tools/harness.js day [n]                n worlds (10) as an 8-hour day: when life begins and shows, chapters, firsts and events by hour, captions an hour (the rule in story.js), mass dyings, the closing sentence, news after the end
     node tools/harness.js alike [n]              how much n worlds (12) have in common: kinds they share, kinds that nearly all have
     node tools/harness.js order [n]              in what order n worlds (24) bring plants and animals, and where animals come before what feeds them
     node tools/harness.js land [n]               the ground of n worlds (40) as they begin: the shape of their land, how much land, shallow and deep water, how steep
     node tools/harness.js made [n]               n worlds (8): what their ground becomes over a story: land gained and lost, how steep, the cones, the islands that rose and what settled them, reefs that stand dry, and whether a save comes back onto the same ground
     node tools/harness.js rolled [n]             n planets (100) as Shuffle rolls them, sliders and all: does each get life, plants on land, animals on land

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

/* story.js: its one import line names what sim.js has in this scope already, and its export line is its last */
const told = fs.readFileSync(path.join(__dirname, '..', 'story.js'), 'utf8');
const toldEnd = told.lastIndexOf('\nexport');
if (toldEnd < 0 || (told.match(/^import /gm) || []).length !== 1) {
  throw new Error('story.js should have one import line and end with its export line.');
}
const story = told.slice(0, toldEnd).replace(/^import .*$/m, '');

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
} else if (MODE === 'day') {
  /* A world as somebody sees it who has it open through a working day: TOTAL ticks are eight hours. "Seen" is a lineage with a body
     that the painter would show. A caption is text that game.js puts on the picture: a line of news that the rule in story.js lets
     through (capWorth, capGate, the same two the game asks), or the legend of a new chapter or stage (the lines of class era).
     The game shows a first's line when the camera has found its subject, later than here or not at all; here it is offered
     at its own tick. The chronicle is every line that was said, on the picture or not. The story's last caption is its closing sentence
     (closing in story.js), counted in the last hour; the world is then run on for two hours more, in which it should stand still. */
  const n = +ARG1 || 10, HOUR = TOTAL / 8, SEC = 8 * 3600 / TOTAL, h = t => t === null ? ' -- ' : (t / HOUR).toFixed(2), all = { life: [], first: [], five: [], twenty: [], caps: [], legs: [], said: [], gone: [], late: [], peak: [], over: [], after: [], empty: [], ev1: [], new: Array(8).fill(0) };
  for (let i = 0; i < n; i++) {
    const seed = 3000 + i * 6151 % 90000, S = newSim(Object.assign({ seed }, DEFAULTS)), caps = Array(8).fill(0), legs = Array(8).fill(0), seen = [], by = {}, said = {}, dying = [], gate = capGate(), firsts = Array(8).fill(0), evs = Array(8).fill(0);
    let news = S.news, first = null, five = null, twenty = null, fresh = 0, close = '', small = 0, past = false, news0 = 0;
    const hr = () => Math.min(7, (S.tick - 1) / HOUR | 0), show = l => { caps[hr()]++; by[l.c] = (by[l.c] || 0) + 1; };
    for (let j = 0; j < TOTAL * 1.25; j++) {
      const was = S.tick; simTick(S);
      const d = S.news - news; news = S.news;
      if (d > 0) for (const l of S.log.slice(-Math.min(d, S.log.length))) {
        if (past) { if (l.c === 'mile' || l.c === 'kind') fresh++; continue; }
        said[l.c] = (said[l.c] || 0) + 1;
        if (l.c === 'mile' || l.c === 'kind') firsts[hr()]++; if (l.c === 'event') evs[hr()]++;
        if (l.c === 'after' && /mass extinction/.test(l.s)) dying.push(S.tick);
        if (l.c === 'event' && S.tick > TOTAL * .875) small++;
        if (l.c === 'era') { legs[hr()]++; continue; }
        if (gate.ask(capWorth(S, l), S.tick * SEC, l)) show(l);
      }
      if (!past) { const l = gate.take(S.tick * SEC); if (l) show(l); }
      if (!past && S.tick === TOTAL) { past = true; news0 = S.news; close = closing(S); if (gate.now(2, S.tick * SEC)) show({ c: 'close' }); }
      if (S.tick !== was && S.tick <= TOTAL && S.tick % 10 === 0) {
        let v = 0; for (const s of S.sp) if (s.est && !speck(s) && s.tot > 5) v++;
        if (v > 0 && first === null) first = S.tick; if (v >= 5 && five === null) five = S.tick; if (v >= 20 && twenty === null) twenty = S.tick;
        if (S.tick % HOUR === 0) seen.push(v);
      }
    }
    const sum = a => a.reduce((x, y) => x + y, 0), both = caps.map((c, q) => c + legs[q]);
    const chaps = Array(8).fill(0);
    for (const c of S.chap) if (c.t <= TOTAL) chaps[Math.min(7, (c.t - 1) / HOUR | 0)]++;
    const empty = chaps.filter(c => !c).length;
    all.life.push(S.lifeT < 0 ? null : S.lifeT); all.empty.push(empty); all.ev1.push(evs[0]); firsts.forEach((v, q) => all.new[q] += v / n);
    all.first.push(first); all.five.push(five); all.twenty.push(twenty); all.caps.push(sum(caps)); all.legs.push(sum(legs)); all.said.push(sum(Object.values(said))); all.gone.push((by.gone || 0) + (by.hunted || 0)); all.late.push(dying.some(t => t > TOTAL * .875) ? 1 : 0); all.peak.push(Math.max(...both)); all.over.push(both.filter(c => c > 8).length); all.after.push(S.news - news0);
    console.log('seed', seed, '| life', h(S.lifeT < 0 ? null : S.lifeT) + 'h | first seen', h(first) + 'h, five', h(five) + 'h, twenty', h(twenty) + 'h | seen by hour', seen.join(' '), '| captions by hour', both.join(' '), 'news', JSON.stringify(by).replace(/"/g, ''), 'chapters and stages', sum(legs), '| the chronicle', JSON.stringify(said).replace(/"/g, ''), '| mass dyings', dying.map(h).join(' ') || 'none', '| chapters', S.chap.map(c => c.k + '@' + (c.t / HOUR).toFixed(1)).join(' '), '| chapters by hour', chaps.join(' '), '(' + empty + ' without)', '| firsts by hour', firsts.join(' '), '| events by hour', evs.join(' '), '| events in the last hour', small, '| news in the two hours after the end', S.news - news0, 'of it firsts', fresh, '| stands at', h(S.tick) + 'h |', close);
  }
  const mid = a => { const v = a.filter(x => x !== null).sort((x, y) => x - y); return v.length ? h(v[0]) + ' / ' + h(v[v.length >> 1]) + ' / ' + h(v[v.length - 1]) : 'never'; }, mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  console.log('hours until life begins, earliest / middle / latest:', mid(all.life), '| events of nature in the first hour, least / middle / most:', [...all.ev1].sort((a, b) => a - b).filter((v, q, a) => q === 0 || q === a.length >> 1 || q === a.length - 1).join(' / '));
  console.log('hours without a new chapter, world by world:', all.empty.join(' '), '| worlds with more than one such hour:', all.empty.filter(e => e > 1).length, 'of', n, '| firsts (steps and kinds) an hour, by hour:', all.new.map(v => v.toFixed(1)).join(' '));
  console.log('hours until something can be seen, earliest / middle / latest:', mid(all.first), '| five lineages', mid(all.five), '| twenty', mid(all.twenty));
  console.log('captions an hour:', ((mean(all.caps) + mean(all.legs)) / 8).toFixed(1), '(lines of news', (mean(all.caps) / 8).toFixed(1) + ', chapters and stages', (mean(all.legs) / 8).toFixed(1) + '), the busiest hour of any world', Math.max(...all.peak) + ', hours with more than 8:', all.over.reduce((a, b) => a + b, 0), 'of', n * 8, '| of them lineages that are gone:', Math.round(100 * mean(all.gone) / Math.max(1, mean(all.caps) + mean(all.legs))) + '%', '| lines an hour in the chronicle:', (mean(all.said) / 8).toFixed(1), '| worlds with a mass dying in the last hour:', all.late.reduce((a, b) => a + b, 0), 'of', n, '| worlds with news after the end:', all.after.filter(x => x > 0).length, 'of', n);
} else if (MODE === 'alike') {
  /* Do two worlds hold the same things? For each pair the share of their kinds that both have, at 70% of the story and at its end. */
  const n = +ARG1 || 12, at = [TOTAL * .7, TOTAL], W = [];
  for (let i = 0; i < n; i++) {
    const seed = 1000 + i * 7919 % 90000, S = newSim(Object.assign({ seed }, DEFAULTS)), m = [];
    for (let j = 0; j < TOTAL; j++) { simTick(S); if (at.includes(S.tick)) m.push(new Set(S.sp.filter(s => s.est && !speck(s) && s.tot > 5).map(s => s.kind))); }
    W.push(m);
  }
  for (const t of [0, 1]) {
    const pair = [], c = {};
    for (let i = 0; i < n; i++) { for (const k of W[i][t]) c[k] = (c[k] || 0) + 1; for (let j = i + 1; j < n; j++) { const A = W[i][t], B = W[j][t]; let x = 0; for (const k of A) if (B.has(k)) x++; pair.push(x / (A.size + B.size - x || 1)); } }
    pair.sort((a, b) => a - b); const com = Object.entries(c).filter(e => e[1] >= n * .83).map(e => e[0]);
    console.log(t ? 'at the end    ' : 'at 70%        ', 'kinds in each', W.map(w => w[t].size).join(' '), '| in common, least / middle / most', [0, pair.length >> 1, pair.length - 1].map(q => Math.round(100 * pair[q]) + '%').join(' / '), '| kinds that nearly every world has:', com.length, com.join(' '));
  }
} else if (MODE === 'land') {
  /* The ground as genWorld makes it, on the height grid: shares of the map that are land, shallow water (down to 8 units) and deep (below 20), the share of the land
     steeper than 27 degrees, and the slope of the shore (the middle of the cells within a unit of the sea). By shape of land (outline in sim.js), and of all. */
  const n = +ARG1 || 40, c = WS / (HN - 1), by = {};
  for (let i = 0; i < n; i++) {
    const seed = 1000 + i * 7919 % 90000, W = genWorld(Object.assign({ seed }, DEFAULTS, ARG2 ? JSON.parse(ARG2) : null)), h = W.h, v = { land: 0, shallow: 0, deep: 0, steep: 0, shore: [] };
    for (let o = 0; o < h.length; o++) {
      const x = o % HN, z = o / HN | 0, e = h[o] - W.sea0, x0 = Math.max(0, x - 1), x1 = Math.min(HN - 1, x + 1), z0 = Math.max(0, z - 1), z1 = Math.min(HN - 1, z + 1);
      const deg = Math.atan(Math.hypot((h[z * HN + x1] - h[z * HN + x0]) / ((x1 - x0) * c), (h[z1 * HN + x] - h[z0 * HN + x]) / ((z1 - z0) * c))) * 180 / Math.PI;
      if (e > 0) { v.land++; if (deg > 27) v.steep++; } else if (e > -8) v.shallow++; else if (e < -20) v.deep++;
      if (Math.abs(e) < 1) v.shore.push(deg);
    }
    v.steep *= 100 / v.land; for (const k of ['land', 'shallow', 'deep']) v[k] *= 100 / h.length; v.shore = v.shore.sort((a, b) => a - b)[v.shore.length >> 1];
    for (const k of [W.shape, 'all']) (by[k] = by[k] || []).push(v);
  }
  for (const k in by) console.log(k.padEnd(10), by[k].length, 'worlds |', ['land', 'shallow', 'deep', 'steep', 'shore'].map(q => { const a = by[k].map(v => v[q]).sort((x, y) => x - y); return q + ' ' + [a[0], a[a.length >> 1], a[a.length - 1]].map(x => x.toFixed(1)).join(' / ') + (q === 'shore' ? ' degrees' : '%'); }).join(' | '));
} else if (MODE === 'made') {
  /* What becomes of the ground over a story. Measured against the sea as it was at the start, so that an ice age does not count as land: the share of the map that
     is land at the start and at the end, the land that was sea at the start and the sea that was land (both in hundredths of the land there was), the share of
     the land steeper than 27 degrees, the highest ground within a quarter of each volcano's radius. At two moments (the first while an island is being built, if
     one is) the world is saved and loaded, and its ground compared. */
  const n = +ARG1 || 8, c = WS / (HN - 1), all = { land: [], steep: [], gain: [], lost: [], cone: [], isles: [], off: 0 }, hr = t => (t / TOTAL * 8).toFixed(1);
  const look = (W, h) => { let land = 0, steep = 0; for (let j = 0; j < HN; j++) for (let i = 0; i < HN; i++) { const o = j * HN + i; if (h[o] <= W.sea0) continue; land++; const x0 = Math.max(0, i - 1), x1 = Math.min(HN - 1, i + 1), z0 = Math.max(0, j - 1), z1 = Math.min(HN - 1, j + 1); if (Math.hypot((h[j * HN + x1] - h[j * HN + x0]) / ((x1 - x0) * c), (h[z1 * HN + i] - h[z0 * HN + i]) / ((z1 - z0) * c)) > .5095) steep++; } return { land, steep: 100 * steep / land }; };
  const tops = (W, h) => W.volc.map(v => { let m = -1e9; for (let o = 0; o < h.length; o++) if (Math.hypot((o % HN) * c - WS / 2 - v.x, (o / HN | 0) * c - WS / 2 - v.z) < v.R * .25) m = Math.max(m, h[o]); return m - W.sea0; });
  const across = (W, h, x, z) => { const at = (px, pz) => clamp(Math.round((pz + WS / 2) / c), 0, HN - 1) * HN + clamp(Math.round((px + WS / 2) / c), 0, HN - 1), seen = new Set(), todo = []; let top = -1e9; for (let d = 0; d < 9 && !todo.length; d += c) for (let a = 0; a < 8; a++) { const o = at(x + Math.cos(a * TAU / 8) * d, z + Math.sin(a * TAU / 8) * d); if (h[o] > W.sea0) { todo.push(o); seen.add(o); break; } } while (todo.length && seen.size < 9000) { const o = todo.pop(); top = Math.max(top, h[o]); for (const q of [o - 1, o + 1, o - HN, o + HN]) if (h[q] > W.sea0 && !seen.has(q)) { seen.add(q); todo.push(q); } } return [2 * Math.sqrt(seen.size * c * c / Math.PI), top - W.sea0]; };
  for (let i = 0; i < n; i++) {
    const seed = 3000 + i * 6151 % 90000, S = newSim(Object.assign({ seed }, DEFAULTS, ARG2 ? JSON.parse(ARG2) : null)), W = S.W, h0 = W.h.slice(), a = look(W, h0), t0 = tops(W, h0), tests = []; let dry = 0, half = false, ms = 0;
    for (let j = 0; j < TOTAL; j++) {
      simTick(S);
      const busy = S.isle && S.isle.cur && S.isle.cur.j >= 3; if (S.tick === 15000 || busy && !half) { if (busy) half = true; const s0 = Date.now(), L = loadSim(JSON.parse(JSON.stringify(saveSim(S)))); ms = Math.max(ms, Date.now() - s0); let m = 0; for (let o = 0; o < W.h.length; o++) m = Math.max(m, Math.abs(W.h[o] - L.W.h[o])); tests.push(hr(S.tick) + 'h ' + (m ? 'OFF BY ' + m.toFixed(4) : 'same')); if (m || L.W.reefs.length !== W.reefs.length) all.off++; }
      if (S.tick % 500 === 0) for (let q = 0; q < W.reefs.length; q++) if (S.reef.z[q] > 40 && hAt(W, W.reefs[q].x, W.reefs[q].z) > S.sea) dry++;
    }
    const b = look(W, W.h), t1 = tops(W, W.h); let gain = 0, lost = 0, most = 0; for (let o = 0; o < h0.length; o++) { if (h0[o] <= W.sea0 && W.h[o] > W.sea0) gain++; if (h0[o] > W.sea0 && W.h[o] <= W.sea0) lost++; }
    const isles = S.isle ? S.isle.old.concat(S.isle.cur || []) : [];
    all.land.push(b.land / a.land); all.steep.push(b.steep); all.gain.push(100 * gain / a.land); all.lost.push(100 * lost / a.land); all.cone.push(Math.max(...t1.map((t, q) => t - t0[q]))); all.isles.push(isles.length);
    console.log('seed', seed, (W.shape || '').padEnd(9), '| land', (100 * a.land / h0.length).toFixed(1) + '% and', (100 * b.land / h0.length).toFixed(1) + '%: gained', (100 * gain / a.land).toFixed(1) + '%, lost', (100 * lost / a.land).toFixed(1) + '% of it | steep', a.steep.toFixed(1), 'and', b.steep.toFixed(1) + '% | cones', t0.map((t, q) => t.toFixed(1) + ' to ' + t1[q].toFixed(1)).join(', '), '| edits', W.edits.length, '| reefs over the water', dry, '| saved and loaded', tests.join(', '), ms + ' ms');
    for (const o of isles) { const [d, top] = across(W, W.h, o.x, o.z); console.log('    island in region', o.k, 'begun', hr(o.t0) + 'h, over the water', hr(o.up) + 'h, done', hr(o.end) + 'h | at the end', d.toFixed(0), 'across and', top.toFixed(1), 'high | lichens or moss', hr(o.li) + 'h, stems', hr(o.fe) + 'h, trees', hr(o.tr) + 'h | lives there at the end:', S.sp.filter(s => s.pop[o.k] > .5 && (s.inn & I.LAND)).map(s => s.kind + ' ' + s.pop[o.k].toFixed(1)).join(', ')); }
    for (const l of S.log) if (/island|lava|volcano/i.test(l.s)) console.log('      ', hr(l.t) + 'h', l.c, l.m === undefined ? '' : l.m, l.s);
  }
  const span = (v, f) => [Math.min(...v), v.reduce((x, y) => x + y, 0) / v.length, Math.max(...v)].map(x => x.toFixed(f)).join(' / ');
  console.log('least / mean / most: land at the end as a share of the land at the start', span(all.land, 2), '| gained, % of it', span(all.gain, 1), '| lost', span(all.lost, 1), '| steeper than 27 degrees at the end, %', span(all.steep, 1), '| the cones rose by', span(all.cone, 1), '| islands', all.isles.join(' '), '| saves that came back on other ground:', all.off);
} else if (MODE === 'rolled') {
  /* Planets as Shuffle makes them: a number, and the sun, water, inner heat and moon that the number rolls (roll in sim.js, the one the game
     uses). Every one of them has to get life and to get it ashore; the ones that do not are listed with their sliders, to show which corner fails. */
  const n = +ARG1 || 100, bad = [], got = { life: 0, plants: 0, animals: 0, green: 0, walk: 0 }, when = { life: [], plants: [], animals: [] }, spread = { warm: [0, 0, 0, 0, 0], ocean: [0, 0, 0, 0, 0], geo: [0, 0, 0, 0, 0], tide: [0, 0, 0, 0, 0] };
  for (let i = 0; i < n; i++) {
    const seed = 10000 + (4321 + i * 7919) % 90000, P = Object.assign({ seed, nature: true }, roll(seed)), S = newSim(P), tag = (S.W.shape || '').padEnd(9);
    for (let j = 0; j < TOTAL; j++) simTick(S);
    const life = S.lifeT >= 0, pl = S.innFirst.crust, an = S.innFirst.land, green = Math.round(S.stats.photoLand), walk = Math.round(S.stats.landAnimal), set = ['warm', 'ocean', 'geo', 'tide'].map(k => k + ' ' + P[k].toFixed(2)).join(' ');
    for (const k in spread) spread[k][Math.min(4, P[k] * 5 | 0)]++;
    if (life) { got.life++; when.life.push(S.lifeT); } if (pl !== undefined) { got.plants++; when.plants.push(pl); } if (an !== undefined) { got.animals++; when.animals.push(an); } if (green > 0) got.green++; if (walk > 0) got.walk++;
    if (!life || pl === undefined || an === undefined || !green) bad.push(seed + ' (' + set + '): ' + [!life && 'no life', life && pl === undefined && 'no plants on land', life && an === undefined && 'no animals on land', pl !== undefined && !green && 'no plants on land at the end'].filter(Boolean).join(', '));
    console.log(String(seed).padEnd(6), tag, set, '| life@' + (life ? frac(S.lifeT) : '--'), S.origin || '', '| plants on land@' + (pl === undefined ? '--' : frac(pl)), '| animals on land@' + (an === undefined ? '--' : frac(an)), '| at the end: alive', S.sp.length, 'land plants', green, 'land animals', walk, '| o2', S.o2.toFixed(2), 'ch4', S.ch4.toFixed(2), '| T', S.Tg.toFixed(0), '| steps', Object.keys(S.innFirst).length);
  }
  const mid = a => { const v = a.slice().sort((x, y) => x - y); return v.length ? frac(v[0]) + ' / ' + frac(v[v.length >> 1]) + ' / ' + frac(v[v.length - 1]) : 'never'; };
  console.log('of', n, 'rolled planets: life', got.life, '| plants on land', got.plants, '| animals on land', got.animals, '| plants on land at the end', got.green, '| animals on land at the end', got.walk);
  console.log('when, earliest / middle / latest, as a share of the story: life', mid(when.life), '| plants on land', mid(when.plants), '| animals on land', mid(when.animals));
  console.log('the sliders, how many in each fifth from low to high:', Object.entries(spread).map(([k, v]) => k + ' ' + v.join(' ')).join(' | '));
  console.log(bad.length ? 'short of life on land:\n  ' + bad.join('\n  ') : 'every one has life, plants on land and animals on land');
} else {
  console.log('Unknown mode "' + MODE + '". Modes: sum, params, detail, sp, hue, ev, div, web, order, day, alike, land, made, rolled.');
}
`;

new Function('"use strict";' + sim + story + tests)();
