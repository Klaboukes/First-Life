/* Watches the drifting camera in the browser and says how calm the picture is. Not part of the game: from the console of the game,

     await fetch('tools/watch.js').then(r => r.text()).then(eval)
     WATCH.go([[11211, 2, 600], [33633, 5, 900]])     worlds to watch one after the other: number, hour of an 8-hour story, seconds
     WATCH.report()                                    what came of it so far; done: true when all are through

   It steps the game (FL.warp) at the 8-hour pace, so it runs faster than real time, also in a pane that is throttled, and shrinks every
   half second's picture to 64 by 40 pixels to measure its brightness (0 to 255). The game's own frames go on in between, so the eye's time
   is read from the game's clock. For each world the report has the shots an hour and of which kind, the trips through the water's surface,
   the largest change of brightness in two seconds (and the largest that was the camera's doing alone, with no light or dust of an event in
   it), what each change over 25 was (changes; WATCH.pics has the small pictures before and after), the story's trail in full, and which
   firsts of weight 3 came as news and never got as far as 'shown' (firstsOfWeight3; one that came in the last minutes may still be waiting). It also

     WATCH.limits(180)          the camera's top speed, acceleration and turn over so many seconds of the world that is open, from frame to
                                frame (limits: 27 units/s, 30 units/s², 18°/s); the step through the water's surface is left out and counted
                                (more than a minute or two: in pieces, or the console gives up waiting)
     await WATCH.hands()        steering by hand at 60 frames a second, with made-up mouse, keys, wheel and fingers: for each thing one can do the
                                largest change of speed (units/s) and of turn (degrees/s) from one frame to the next, the top speed,
                                acceleration and turn, and whether the frame came up; hands(['dive', 'drag']) does only those
     await WATCH.clicks(20)     so many clicks on living things in the picture as it is, and how often the card named the right lineage
     WATCH.world(11211, 5)      goes to a world at an hour of its story (with sliders if wanted: {pOcean: 80})
     WATCH.sheet(2, 2); WATCH.add('a label'); ...; WATCH.hide()      a sheet of pictures over the page, for one screenshot
     await WATCH.form(pick, change)   a form to look at: the commonest lineage that pick accepts, remade by change (see form below)
     await WATCH.plot(list); WATCH.at(i)   specimens on bare ground, each in a region of its own, and the eye before number i (see plot below)
     WATCH.green()              the eye ten units over the middle plain where something grows, and the share of the ground within 40
                                units that has something low on it; WATCH.cover(x, z) counts at any place, WATCH.plains() lists the plains

   Nothing is saved from the moment it is loaded until the page is reloaded, so the world kept in this browser stays as it was. */
(() => {
  Storage.prototype.setItem = () => {};
  const W = 64, H = 40, small = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = small.getContext('2d', { willReadFrequently: true }), pic = document.getElementById('gl');
  const TPS = 20000 / 28800;   /* the 8-hour story */
  let log = [], tr = [], had = new Set(), ring = [], pics = [], due = 0, sh = null, sg = null, cols = 2, rows = 2, cell = 0;
  const bright = () => { g.drawImage(pic, 0, 0, W, H); const d = g.getImageData(0, 0, W, H).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += .2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2]; return s / (W * H); };
  const set = (id, v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input')); e.dispatchEvent(new Event('change')); };

  function world(seed, hour = 0, sliders = {}) {
    document.getElementById('btnNew').click();
    for (const k in sliders) set(k, sliders[k]);
    document.querySelector('input[name=dur][value="480"]').click();
    set('pSeed', seed); document.getElementById('begin').click(); FL.drift.trail.length = 0;
    FL.tick(Math.round(hour * 2500)); FL.S.fx.length = 0; FL.warp(8); log = []; tr = []; had = new Set();
  }
  /* FL.warp(sec, ticks) starts counting anew each time, so in pieces this short the world would stand still */
  function live(sec) { for (due += sec * TPS; due >= 1; due--) FL.tick(1); FL.warp(sec); }
  function run(sec) {
    for (let t = 0; t < sec; t += .5) {
      const x = FL.cam.x, y = FL.cam.y, z = FL.cam.z; live(.5);
      log.push({ light: bright(), speed: 2 * Math.hypot(FL.cam.x - x, FL.cam.y - y, FL.cam.z - z), under: FL.cam.y < FL.S.sea, shot: FL.drift.shot && FL.drift.shot.start, kind: FL.drift.shot ? FL.drift.shot.kind : '', clock: FL.clock, pitch: FL.cam.pitch, yaw: FL.cam.yaw, x: FL.cam.x, z: FL.cam.z, y: FL.cam.y - FL.S.sea, lens: FL.cam.fov, wash: FL.drift.wash || 0, flash: FL.paint.U.uFlash.value, dust: FL.paint.U.uDust.value });
      /* the small pictures before and after a change of brightness over 25 are kept (WATCH.pics, the last twelve), to see what it was */
      ring.push(small.toDataURL()); if (ring.length > 5) ring.shift();
      { const n = log.length, l = log[n - 1], o = log[n - 5]; if (o && Math.abs(l.light - o.light) > 25 && !(pics.length && n - pics[pics.length - 1].n < 12)) { pics.push({ n, seed: FL.S.P.seed, second: Math.round(l.clock - log[0].clock), from: Math.round(o.light), to: Math.round(l.light), before: ring[0], after: ring[4] }); if (pics.length > 12) pics.shift(); } }
      for (const e of FL.drift.trail) if (!had.has(e)) { had.add(e); tr.push(e); }   /* the game keeps the last 80 lines of its trail; a long watch keeps them all */
    }
  }
  function sums() {
    /* the game's own frames go on between the steps, so the eye's time is read from its clock: by the number of steps a slow machine counted too many shots an hour */
    const n = log.length, sec = n ? log[n - 1].clock - log[0].clock + .5 : 1, hour = k => Math.round(k * 3600 / sec * 10) / 10; let cross = 0, shots = 0, jumps = 0, jump = 0, mine = 0, calm = 0, under = 0, last = -99;
    const kinds = {}, what = [];   /* what: each change of brightness over 25: the second, from and to, the shots, the tilt, the pan and the lens in degrees, the way gone and the height over the water, and whether the surface was passed or the water's wash was on the picture */
    for (let i = 0; i < n; i++) {
      const l = log[i], p = log[i - 1]; if (l.under) under++; if (l.speed < 4) calm++; if (!p) continue;
      if (l.under !== p.under) cross++; if (l.shot !== p.shot) { shots++; kinds[l.kind] = (kinds[l.kind] || 0) + 1; }
      if (i > 3) { const d = Math.abs(l.light - log[i - 4].light), o = log[i - 4], ev = Math.abs(l.dust - o.dust) > .015 || log.slice(i - 4, i + 1).some(q => q.flash > .008);   /* ev: the light or the dust of an event, which is not the camera's doing */
      jump = Math.max(jump, d); if (!ev) mine = Math.max(mine, d); if (d > 25 && i - last > 12) { jumps++; last = i; what.push(`${Math.round(l.clock - log[0].clock)}s ${Math.round(o.light)}>${Math.round(l.light)} ${o.kind}${o.shot !== l.shot ? '>' + l.kind : ''} tilt ${Math.round(o.pitch * 57.3)}>${Math.round(l.pitch * 57.3)} pan ${Math.round(Math.abs(Math.atan2(Math.sin(l.yaw - o.yaw), Math.cos(l.yaw - o.yaw))) * 57.3)} lens ${Math.round(o.lens)}>${Math.round(l.lens)} gone ${Math.round(Math.hypot(l.x - o.x, l.z - o.z))} height ${Math.round(o.y)}>${Math.round(l.y)}${l.wash > .02 || o.wash > .02 ? ' wash' : ''}${ev ? ' event' : ''}${log.slice(Math.max(0, i - 8), i + 1).some(q => q.under !== l.under) ? ' surface' : ''}`); } }
    }
    /* the firsts of weight 3: how many came as news, and which of them never got as far as 'shown' */
    const big = { news: 0, shown: 0, lost: [] }, got = new Set(tr.filter(e => e[1] === 'shown').map(e => e[3]));
    for (const e of tr) if (e[1] === 'news' && e[2] >= 3) { big.news++; if (got.has(e[3])) big.shown++; else big.lost.push(e[3]); }
    return { minutes: Math.round(sec / 6) / 10, shotsAnHour: hour(shots), throughTheSurfaceAnHour: hour(cross), underWater: +(under / n).toFixed(2), nearlyStill: +(calm / n).toFixed(2), largestBrightnessChangeIn2s: Math.round(jump), ofTheCameraAlone: Math.round(mine), suchChangesOver25AnHour: hour(jumps), shots: kinds, changes: what, firstsOfWeight3: big, trail: tr.slice() };
  }
  let last = null, lim = null;
  function limits(sec, more) {
    if (!more || !lim) { last = null; lim = { seconds: 0, speed: 0, acceleration: 0, turn: 0, throughTheSurface: 0 }; }
    last = null;   /* the game's own frames moved the eye since the call before */
    for (let t = 0; t < sec; t += .05) {
      live(.05); const c = FL.cam, p = last, e = Math.cos(c.pitch), n = { x: c.x, y: c.y, z: c.z, d: [Math.sin(c.yaw) * e, Math.sin(c.pitch), -Math.cos(c.yaw) * e], under: c.y < FL.S.sea, v: null };
      if (p) {
        n.v = [(n.x - p.x) / .05, (n.y - p.y) / .05, (n.z - p.z) / .05];
        if (n.under !== p.under) { lim.throughTheSurface++; n.v = null; }
        else { lim.speed = Math.max(lim.speed, Math.hypot(...n.v)); if (p.v) lim.acceleration = Math.max(lim.acceleration, Math.hypot(n.v[0] - p.v[0], n.v[1] - p.v[1], n.v[2] - p.v[2]) / .05); }
        const x = p.d[1] * n.d[2] - p.d[2] * n.d[1], y = p.d[2] * n.d[0] - p.d[0] * n.d[2], z = p.d[0] * n.d[1] - p.d[1] * n.d[0], dot = p.d[0] * n.d[0] + p.d[1] * n.d[1] + p.d[2] * n.d[2];
        lim.turn = Math.max(lim.turn, Math.atan2(Math.hypot(x, y, z), dot) * 180 / Math.PI / .05);
      }
      last = n; lim.seconds += .05;
    }
    return JSON.stringify(lim, (k, v) => typeof v === 'number' ? +v.toFixed(1) : v);
  }
  /* Steering by hand (increment 17 of the roadmap). Each of TRY is a thing to do with mouse, keys or fingers: a place to start from, and what
     the hand does at which second; the eye is stepped at 60 frames a second without drawing anything. drift: the camera drifts by itself
     when it begins (taking over), or takes the eye back at the end (handing back); quiet: the seconds from which the eye is measured */
  async function hands(only) {
    const { camBasis, cv } = await import('./paint.js'), S = FL.S, V = S.W.volc, H = FL.hAt, out = {}; cv.setPointerCapture = () => {};
    const key = (t, k) => window.dispatchEvent(new KeyboardEvent(t ? 'keydown' : 'keyup', { key: k, bubbles: true }));
    const ptr = (type, x, y, o = {}) => cv.dispatchEvent(new PointerEvent('pointer' + type, { clientX: x, clientY: y, pointerId: o.id || 1, pointerType: o.touch ? 'touch' : 'mouse', button: type === 'move' ? -1 : o.button || 0, buttons: type === 'up' ? 0 : o.button === 2 ? 2 : 1, bubbles: true }));
    const wheel = (n, x = innerWidth / 2, y = innerHeight * .6) => cv.dispatchEvent(new WheelEvent('wheel', { deltaY: -100 * n, clientX: x, clientY: y, bubbles: true, cancelable: true }));
    const cx = innerWidth / 2, cy = innerHeight * .6, held = (k, a, b) => [[a, () => key(1, k)], [b, () => key(0, k)]];
    /* a drag from a to b seconds, by (dx, dy) pixels in all, that speeds up and, with flick, is let go at full speed */
    const drag = (a, b, dx, dy, o = {}) => { const n = Math.round((b - a) * 60), l = [[a, () => ptr('down', cx, cy, o)]], f = t => o.flick ? t * t : t * t * (3 - 2 * t); for (let i = 1; i <= n; i++) l.push([a + i / 60, () => ptr('move', cx + dx * f(i / n), cy + dy * f(i / n), o)]); l.push([b + .005, () => ptr('up', cx + dx, cy + dy, o)]); return l; };
    const pinch = (a, b, from, to, o = {}) => { const n = Math.round((b - a) * 60), l = [[a, () => { ptr('down', cx - from / 2, cy, { touch: true, id: 1 }); ptr('down', cx + from / 2, cy, { touch: true, id: 2 }); }]]; for (let i = 1; i <= n; i++) l.push([a + i / 60, () => { const t = i / n, w = from + (to - from) * t * t * (3 - 2 * t), x = cx + (o.dx || 0) * t * t * (3 - 2 * t); ptr('move', x - w / 2, cy, { touch: true, id: 1 }); ptr('move', x + w / 2, cy, { touch: true, id: 2 }); }]); l.push([b + .005, () => { ptr('up', cx, cy, { touch: true, id: 1 }); ptr('up', cx, cy, { touch: true, id: 2 }); }]); return l; };
    const twice = (a, x, y, o = {}) => [0, .12].map(d => [a + d, () => { ptr('down', x, y, o); ptr('up', x, y, o); }]);
    /* places: an open shore with the land ahead, deep water, before the tallest volcano */
    const v = V.slice().sort((a, b) => H(b.x, b.z) - H(a.x, a.z))[0]; let deep = [0, 0, 1e9]; for (let x = -180; x <= 180; x += 10) for (let z = -180; z <= 180; z += 10) { const h = Math.max(...[[0, 0], [20, 0], [-20, 0], [0, 20], [0, -20]].map(p => H(x + p[0], z + p[1]))); if (h < deep[2]) deep = [x, z, h]; }
    const at = (x, z, up, dx, dz, dy = 0) => () => { const y = Math.max(H(x, z), S.sea) + up; FL.look(x, y, z, x + dx, y + dy, z + dz); };
    const far = v.x > 0 ? -1 : 1, home = at(v.x + far * 70, v.z, 14, -far * 60, 8, -14), sea = at(deep[0], deep[1], 8, 30, 0, -4), low = at(v.x + far * 60, v.z, 3, -far * 40, 0, 0), edge = at(150, deep[1], 30, 80, 0, 0);
    const begin = () => { home(); FL.drift.on = true; FL.drift.manual = -99; FL.shoot('orbit', -v.x * .6, -v.z * .6); };
    const TRY = {
      'keys': [home, 5, [...held('w', .2, 2), ...held('d', 1, 2.5)]],
      'hurry': [home, 6, [...held('shift', .1, 3), ...held('w', .2, 3)]],
      'arrows': [home, 4, [...held('arrowright', .2, 1.4), ...held('arrowleft', 1.6, 2.2)]],
      'drag': [home, 3, drag(.2, 1.4, 420, 60)],
      'flick': [home, 3, drag(.2, .7, 260, -30, { flick: true })],
      'finger': [home, 3, drag(.2, 1.2, -320, 40, { touch: true, flick: true })],
      'wheel in': [home, 4, [0, .12, .24, .36, .48, .6].map(t => [.2 + t, () => wheel(1)])],
      'wheel out': [home, 4, [0, .12, .24, .36].map(t => [.2 + t, () => wheel(-1)])],
      'slide': [home, 4, drag(.2, 1.4, 300, 160, { button: 2 })],
      'pinch': [home, 4, pinch(.2, 1.2, 120, 360)],
      'two fingers': [home, 4, pinch(.2, 1.2, 200, 205, { dx: 260 })],
      'double click': [home, 14, twice(.2, cx + 120, cy + 40)],
      'double tap': [home, 14, twice(.2, cx - 120, cy + 60, { touch: true })],
      'dive': [sea, 14, [...held('q', .2, 5), ...held('e', 7, 12)]],
      'under way into the sea': [at(deep[0], deep[1], 14, 30, 0, -30), 10, held('w', .2, 6)],
      'up the volcano': [low, 12, held('w', .2, 9)],
      'up the volcano in a hurry': [low, 8, [...held('shift', .1, 6), ...held('w', .2, 6)]],
      'over the edge': [edge, 9, [...held('shift', .1, 6), ...held('w', .2, 6)]],
      'taking over, keys': [begin, 14, held('w', 10, 13), 1],
      'taking over, wheel': [begin, 14, [10, 10.15, 10.3].map(t => [t, () => wheel(1)]), 1],
      'taking over, a touch': [begin, 14, drag(10, 10.2, 8, 0), 1],
      'handing back': [home, 60, [...held('w', .2, 2), [4, () => { FL.drift.on = true; FL.drift.manual = FL.clock - 22; }]], 1, 2.8],
      'handing back at speed': [home, 40, [...held('shift', .1, 4), ...held('w', .2, 4), [4, () => { FL.drift.on = true; FL.drift.manual = FL.clock - 22; }]], 1, 4],
    };
    for (const name in TRY) {
      if (only && !only.includes(name)) continue;
      const [start, sec, list, drift, quiet = 0] = TRY[name]; start(); camBasis(); FL.drift.keep = null; let p = null, i = 0, woke = false, snaps = 0; const ev = list.slice().sort((a, b) => a[0] - b[0]);
      const m = { speedJump: 0, turnJump: 0, speed: 0, acceleration: 0, turn: 0 }, big = (k, x, t) => { if (x > m[k]) { m[k] = x; if (k === 'speedJump') m.at = t; } }; document.body.classList.remove('awake');
      for (let n = 0; n < sec * 60; n++) {
        const t = n / 60; while (i < ev.length && ev[i][0] <= t) ev[i++][1]();
        FL.clock += 1 / 60; FL.steer(1 / 60, FL.clock); camBasis(); if (document.body.classList.contains('awake')) woke = true;
        const c = FL.cam, e = Math.cos(c.pitch), q = { x: c.x, y: c.y, z: c.z, d: [Math.sin(c.yaw) * e, Math.sin(c.pitch), -Math.cos(c.yaw) * e], under: c.y < S.sea, v: null, w: null };
        if (p) {
          if (p.under !== q.under) snaps++;
          else {
            q.v = [(q.x - p.x) * 60, (q.y - p.y) * 60, (q.z - p.z) * 60];
            q.w = [p.d[1] * q.d[2] - p.d[2] * q.d[1], p.d[2] * q.d[0] - p.d[0] * q.d[2], p.d[0] * q.d[1] - p.d[1] * q.d[0]].map(x => x * 60 * 180 / Math.PI);
            if (t >= quiet) {
              big('speed', Math.hypot(...q.v)); big('turn', Math.hypot(...q.w));
              if (p.v) { const j = Math.hypot(q.v[0] - p.v[0], q.v[1] - p.v[1], q.v[2] - p.v[2]); big('speedJump', j, t); big('acceleration', j * 60); big('turnJump', Math.hypot(q.w[0] - p.w[0], q.w[1] - p.w[1], q.w[2] - p.w[2])); }
            }
          }
        }
        p = q;
      }
      for (const k in m) m[k] = +m[k].toFixed(2); out[name] = Object.assign(m, snaps ? { snaps } : {}, woke ? { frame: 'came' } : {}, { end: [FL.cam.x, FL.cam.y - Math.max(H(FL.cam.x, FL.cam.z), S.sea), FL.cam.z].map(x => Math.round(x)).join() });
      for (const k of ['w', 'a', 's', 'd', 'q', 'e', 'shift', 'arrowleft', 'arrowright']) key(0, k);
    }
    FL.drift.on = true; return out;
  }
  /* Clicks on living things (increment 18 of the roadmap). In the picture as it is, n times: a thing that is painted (an animal, a crowd, a
     plant, a low plant, as many of each as there are), a point on one of its strokes, and whether it can be seen there, which the picture itself
     says: it is painted once with the thing and once without, and the point has to change. Then a click there; right when the card names its
     lineage. shift moves the click so many pixels off the point, any way */
  async function clicks(n = 20, shift = 0, kinds = ['animal', 'crowd', 'plant', 'low']) {
    const { render, actors, cam, camBasis, cF, cR, cU, cv } = await import('./paint.js'), P = FL.paint, r = P.renderer, gl = r.getContext(), out = { right: 0, wrong: [], tried: 0, of: {} }; cv.setPointerCapture = () => {};
    const px = new Uint8Array(25 * 4), bw = gl.drawingBufferWidth, bh = gl.drawingBufferHeight, pickOne = l => l[Math.random() * l.length | 0];
    const look = (x, y) => { render(FL.clock, 0); gl.readPixels(Math.round(x / innerWidth * bw) - 2, Math.round(bh - y / innerHeight * bh) - 2, 5, 5, gl.RGBA, gl.UNSIGNED_BYTE, px); return Array.from(px); };
    const change = (a, b) => { let s = 0; for (let i = 0; i < 100; i++) s += Math.abs(a[i] - b[i]); return s / 75; };
    /* a thing: its lineage, where one of its strokes is, and how to leave it out and put it back */
    const at = (a, i) => [0, 1, 2].map(k => a[i * 32 + k] * .25 + a[i * 32 + 4 + k] * .5 + a[i * 32 + 8 + k] * .25);
    const thing = kind => {
      if (kind === 'animal' || kind === 'crowd') {
        const a = pickOne((kind === 'animal' ? actors : P.SHOALS).filter(a => a.mt === FL.clock && a.m1 > a.m0 && !a.dying && a.sc > .6)); if (!a) return null; const sc = a.sc;
        return { s: a.s, speck: a.m === 0, p: at(P.moving.a, a.m0 + (Math.random() * (a.m1 - a.m0) | 0)), off: () => { a.sc = 0; }, on: () => { a.sc = sc; } };
      }
      const g = pickOne(P.reg.filter(g => { const l = kind === 'plant' ? g.pl : g.lw; return l && l.L.n && g.d < (kind === 'plant' ? 170 : 55); })); if (!g) return null;
      const l = kind === 'plant' ? g.pl : g.lw, a = l.L.a, i = Math.random() * l.L.n | 0, who = kind === 'plant' ? l.who : l.S; let j = who.length - 1; while (j > 0 && (l.at[j] > i || !who[j])) j--; let e = j + 1; while (e < who.length && l.at[e] <= l.at[j]) e++;
      const from = l.at[j], to = e < who.length ? l.at[e] : l.L.n, keep = []; if (!who[j] || a[i * 32 + 28] > 0 || kind === 'low' && a[i * 32 + 15] < .5 && a[i * 32 + 21]) return null;   /* not the earth under a low plant */
      return { s: who[j], p: at(a, i), off: () => { for (let q = from; q < to; q++) { keep.push(a[q * 32 + 23]); a[q * 32 + 23] = 0; } l.M.sync(); }, on: () => { for (let q = from; q < to; q++) a[q * 32 + 23] = keep[q - from]; l.M.sync(); } };
    };
    for (let tries = 0; tries < n * 60 && out.tried < n; tries++) {
      render(FL.clock, 0); camBasis(); const kind = kinds[tries % kinds.length], t = thing(kind); if (!t || !t.s) continue;
      const d = [t.p[0] - cam.x, t.p[1] - cam.y, t.p[2] - cam.z], z = d[0] * cF[0] + d[1] * cF[1] + d[2] * cF[2], f = innerHeight / 2 / Math.tan(cam.fov * Math.PI / 360); if (z < 1.5) continue;
      const x = innerWidth / 2 + (d[0] * cR[0] + d[1] * cR[1] + d[2] * cR[2]) / z * f, y = innerHeight / 2 - (d[0] * cU[0] + d[1] * cU[1] + d[2] * cU[2]) / z * f; if (x < 30 || x > innerWidth - 30 || y < 30 || y > innerHeight - 30) continue;
      const with_ = look(x, y); t.off(); const without = look(x, y); t.on(); const c = change(with_, without); if (c < 18) continue;
      const an = Math.random() * 6.3, X = x + Math.cos(an) * shift, Y = y + Math.sin(an) * shift; render(FL.clock, 0);
      const t0 = performance.now(), hit = P.pick(X, Y), ms = performance.now() - t0; out.ms = Math.max(out.ms || 0, ms);
      /* first one in a far corner, so that two clicks near each other are not taken for a double one */
      for (const [x, y] of [[X < innerWidth / 2 ? innerWidth - 3 : 3, 3], [X, Y]]) for (const type of ['down', 'up']) cv.dispatchEvent(new PointerEvent('pointer' + type, { clientX: x, clientY: y, pointerId: 1, pointerType: 'mouse', button: 0, bubbles: true }));
      out.tried++; const name = t.speck ? 'speck' : kind, o = out.of[name] = out.of[name] || [0, 0]; o[1]++;
      if (FL.card && FL.card.id === t.s.id) { out.right++; o[0]++; } else  out.wrong.push(`${kind} ${t.s.kind} at ${Math.round(x)},${Math.round(y)}, ${Math.round(z)} away, change ${Math.round(c)}: named ${FL.card ? FL.card.kind + (hit ? ' (' + hit.what + ' ' + Math.round(Math.hypot(hit.x - cam.x, hit.y - cam.y, hit.z - cam.z)) + ' away)' : '') : 'nothing'}`);
    }
    return out;
  }
  const R = { done: true };
  function go(jobs) {
    R.done = false; let j = -1, left = 0;
    const step = () => {
      if (left <= 0) {
        if (j >= 0) R[jobs[j].join('/')] = sums();
        if (++j >= jobs.length) { R.done = true; return; }
        world(jobs[j][0], jobs[j][1]); left = jobs[j][2];
      }
      run(5); left -= 5; setTimeout(step, 15);
    };
    setTimeout(step, 15); return 'watching';
  }
  function sheet(c = 2, r = 2) { if (!sh) { sh = Object.assign(document.createElement('canvas'), { width: 1280, height: 800 }); sh.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:99999;background:#000'; sg = sh.getContext('2d'); document.body.append(sh); } cols = c; rows = r; cell = 0; sg.fillStyle = '#000'; sg.fillRect(0, 0, 1280, 800); sh.hidden = false; }
  function add(label = '') { const w = 1280 / cols, h = 800 / rows, x = cell % cols * w, y = (cell / cols | 0) * h, high = Math.min(pic.height, pic.width * h / w); FL.warp(.05); sg.drawImage(pic, 0, (pic.height - high) / 2, pic.width, high, x, y, w - 3, h - 3); sg.font = '20px sans-serif'; sg.fillStyle = '#000a'; sg.fillRect(x, y, sg.measureText(label).width + 14, 28); sg.fillStyle = '#fff'; sg.fillText(label, x + 7, y + 20); cell++; }
  /* How much of the ground has something low on it (increment 21 of the roadmap). The ground within rad units of a point is cut into
     cells of one unit; the dry ones are counted (0.3 above the sea and up), and of those the ones that a low mark of a living thing
     touches. A mark is a stroke of a region's plants (pl) or of its low growth (lw); it is low when its start, middle and end are all
     within 2.5 units of the ground under them, so a trunk and a crown are not; it has to be drawn already, not on its way out, and not
     thinned away by its distance from an eye that hangs `up` units above the point (the rule of the stroke shader for a layer with
     uLod, here in the same numbers). It touches the cells that five points along it fall in, and for a broad dab those whose middle
     lies within half its width of such a point. What is counted is paint that is there, not how much of a cell it fills. */
  function cover(x, z, rad = 40, up = 10) {
    const P = FL.paint, sea = FL.S.sea, H = FL.hAt, now = FL.clock, N = 2 * rad, hit = new Uint8Array(N * N), ey = H(x, z) + up; let strokes = 0;
    const mark = (px, pz) => { const i = Math.floor(px - x + rad), j = Math.floor(pz - z + rad); if (i >= 0 && j >= 0 && i < N && j < N) hit[j * N + i] = 1; };
    for (const r of P.reg) {
      if (Math.abs(r.cx - x) > rad + 16 || Math.abs(r.cz - z) > rad + 16) continue;
      for (const lay of [r.pl, r.lw]) {
        if (!lay || !lay.L.n) continue; const a = lay.L.a, lod = lay.M.material.uniforms.uLod, thin = !!lay.M.material.defines.THIN;
        for (let s = 0; s < lay.L.n; s++) {
          const o = s * 32, ax = a[o], ay = a[o + 1], az = a[o + 2], bx = a[o + 8], by = a[o + 9], bz = a[o + 10], cx = a[o + 4], cy = a[o + 5], cz = a[o + 6], w = a[o + 3];
          if (a[o + 23] <= 0 || a[o + 11] > now - .5 || a[o + 28] > 0) continue;
          const mx = ax * .25 + cx * .5 + bx * .25, my = ay * .25 + cy * .5 + by * .25, mz = az * .25 + cz * .5 + bz * .25;
          if (ay - H(ax, az) > 2.5 || by - H(bx, bz) > 2.5 || my - H(mx, mz) > 2.5 || my < sea) continue;
          if (thin) { const d = Math.hypot(mx - x, my - ey, mz - z) * (.85 + .3 * ((a[o + 7] * 5.31) % 1)); if (d > (lod.value.x + lod.value.y) / 2) continue; }
          strokes++;
          for (let t = 0; t <= 1; t += .25) {
            const u = 1 - t, px = ax * u * u + cx * 2 * u * t + bx * t * t, pz = az * u * u + cz * 2 * u * t + bz * t * t; mark(px, pz);
            if (w > 1) for (let dx = -Math.ceil(w / 2); dx <= Math.ceil(w / 2); dx++) for (let dz = -Math.ceil(w / 2); dz <= Math.ceil(w / 2); dz++) { const qx = Math.floor(px + dx) + .5, qz = Math.floor(pz + dz) + .5; if (Math.hypot(qx - px, qz - pz) <= w / 2) mark(qx, qz); }
          }
        }
      }
    }
    let cells = 0, on = 0;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const px = x - rad + i + .5, pz = z - rad + j + .5; if (Math.hypot(px - x, pz - z) > rad || H(px, pz) < sea + .3) continue; cells++; if (hit[j * N + i]) on++; }
    return { dryCells: cells, withSomethingLow: on, share: cells ? +(on / cells).toFixed(3) : 0, marks: strokes };
  }
  /* The plains of the open world where something grows: regions that are dry all over and nearly flat (8 units from lowest to highest),
     in which the rooted plants of the land number 22 or more (half of what fills a region's places), the most grown first */
  function plains() {
    const S = FL.S, out = [];
    for (const r of FL.paint.reg) {
      if (!(r.lo > S.sea + 1) || r.hi - r.lo > 8) continue; let p = 0;
      for (const s of S.sp) if (s.pop[r.k] >= .5 && FL.paint.rooted(s) === 2) p += s.pop[r.k];
      if (p >= 22) out.push({ k: r.k, x: r.cx, z: r.cz, plants: Math.round(p) });
    }
    return out.sort((a, b) => b.plants - a.plants);
  }
  /* green(): the eye goes ten units above the middle plain of the open world (which: 0 the most grown, .5 the middle one, 1 the least), the
     painter gets twelve seconds to lay everything in, and cover() counts. Returns the place too, for a look or a bench there. */
  function green(which = .5, rad = 40) {
    const list = plains(); if (!list.length) return { plains: 0 };
    const p = list[Math.min(list.length - 1, Math.round(which * (list.length - 1)))], y = FL.hAt(p.x, p.z);
    FL.look(p.x, y + 10, p.z, p.x + 30, y + 2, p.z + 18); FL.warp(12);
    return Object.assign({ plains: list.length, x: p.x, z: p.z, plants: p.plants }, cover(p.x, p.z, rad));
  }
  /* form(pick, change): a form to look at. The most numerous living lineage that pick accepts is replaced by a copy of itself that change has
     worked on (its genes s.b, its steps s.inn, its size, its colours), under a new number, so that the painter draws it anew in the same places
     and numbers. With keep the original stays beside it. It changes the world, which is why nothing is saved once this file is loaded. For example
       await WATCH.form(s => s.kind === 'tree', s => { s.b[0] = 9 })      the commonest crown tree becomes a hanging vine
     then FL.warp(8) to let the old one fade and the new one be drawn. */
  async function form(pick, change, keep) {
    const sim = await import('./sim.js'), S = FL.S, t = S.sp.filter(s => s.est && pick(s)).sort((a, b) => b.tot - a.tot)[0]; if (!t) return null;
    const d = Object.assign({}, t, { id: S.nextId++, b: t.b.slice(), v: t.v.slice(), pop: t.pop.slice(), suit: t.suit.slice() });
    change(d); sim.derive(d); if (!keep) S.sp.splice(S.sp.indexOf(t), 1); S.sp.push(d); return { kind: d.kind, id: d.id, was: t.kind, b: d.b.join(''), size: d.size, at: d.kmax };
  }
  /* plot(list): specimens on bare ground, to look at forms one by one. Use it in a young world, before anything grows on land (WATCH.world(777, 1)).
     Each entry is the genes of a made-up lineage, given over those of a plain green thing: { inn, b, size, guild, v, hue, count, ... }, and where: 'land' (a
     flat dry region, the default), 'sea' (water all over, the shallowest first) or 'tide' (a flat that the tide covers). Each gets a region to itself, 58 units or more
     from the next of its kind of place, and count of it there (45). Specimens of an earlier call are taken away. Returns the kinds; then FL.warp(12),
     and WATCH.at(i, dist, up, ang) puts the eye before number i. A world that plot has worked on is not a world any more: reload afterwards.
       const TREE = 1+2+4+8+256+512+524288, HERB = 783, MOSS = 271, WEED = 15;     the steps a tree, a low plant, a moss and a seaweed have taken (I in sim.js)
       await WATCH.plot([{ inn: TREE, size: .8, b: [9, 2, 0, 0, 0, 0, 0, 0] }, { inn: WEED, size: .4, b: [12, 2, 0, 0, 0, 0, 0, 0], where: 'sea' }]) */
  let spots = null, plots = [], painter = null;
  async function plot(list) {
    const sim = await import('./sim.js'), S = FL.S, t = S.sp[0]; painter = await import('./paint.js');
    if (!spots) {
      spots = { land: [], sea: [], tide: [] };
      for (let k = 0; k < 256; k++) {
        const x = (k % 16 + .5) * 30 - 240, z = ((k / 16 | 0) + .5) * 30 - 240; let lo = 1e9, hi = -1e9, tide = 0;
        for (let i = 0; i < 25; i++) { const h = FL.hAt(x + ((i % 5 + .5) / 5 - .5) * 30, z + (((i / 5 | 0) + .5) / 5 - .5) * 30) - S.sea; lo = Math.min(lo, h); hi = Math.max(hi, h); if (h > -2.4 && h < .2) tide++; }
        if (Math.abs(x) > 200 || Math.abs(z) > 200) continue;
        if (lo > 1 && hi - lo < 12) spots.land.push({ x, z, k, r: hi - lo }); else if (hi < -1.5 && lo > -45) spots.sea.push({ x, z, k, r: -lo }); else if (tide >= 7) spots.tide.push({ x, z, k, r: -tide });
      }
      for (const w in spots) { const far = []; for (const p of spots[w].sort((a, b) => a.r - b.r)) if (far.every(q => Math.hypot(q.x - p.x, q.z - p.z) > (w === 'sea' ? 44 : 58))) far.push(p); spots[w] = far; }
    }
    S.sp = S.sp.filter(s => s.name !== 'Specimen'); plots = []; const used = { land: 0, sea: 0, tide: 0 };
    { const b = document.getElementById('play'); if (b.textContent === 'Pause') b.click(); }   /* the story is held, or the simulation makes of a made-up animal what it likes */
    return list.map(spec => {
      const where = spec.where || 'land', p = spots[where][used[where]++]; if (!p) return 'no ' + where + ' left';
      const g = spec.guild === undefined ? 1 : spec.guild, tm = S.sp.find(s => s.guild === g && s.name !== 'Specimen') || t;   /* an animal is made from an animal, so that it has what the simulation asks of one */
      const d = Object.assign({}, tm, { id: S.nextId++, est: true, parent: 0, guild: 1, ph: 1, br: 1, nic: 0, hue: 100 + Math.random() * 60, hue2: Math.random() * 360, name: 'Specimen', pop: new Float32Array(256), suit: new Float32Array(256).fill(1), v: [.3, .6, .3, .7, .3, .5, .5, .6], b: [0, 2, 0, 0, 0, 0, 0, 0] }, spec);
      d.b = d.b.slice(); d.pop[p.k] = spec.count || 45; d.tot = d.pop[p.k]; d.kmax = p.k; delete d.where; delete d.count; sim.derive(d); S.sp.push(d); plots.push({ p, d }); return d.kind;
    });
  }
  /* a specimen that moves is looked at where one of it is, or its crowd: the eye dist away and up above it, looking at the animal itself (lift: so much higher) */
  function at(i, dist = 34, up = 9, ang = .7, lift = 0) {
    const { p, d } = plots[i], mv = painter.vis(d).mv; let a = null;
    for (let n = 0; n < (mv ? 4 : 1); n++) {
      a = mv ? painter.subject(d.id, n ? FL.cam.x : p.x, n ? FL.cam.z : p.z, true, 70) : null; if (mv && !a && n) break;
      const x = a ? a.x : p.x, z = a ? a.z : p.z, y = (a ? a.y : Math.max(FL.hAt(p.x, p.z), FL.S.sea)) + lift;
      FL.look(x + Math.cos(ang) * dist, y + up, z + Math.sin(ang) * dist, x, a ? y : y + up * .45, z); FL.warp(a ? n ? .05 : .4 : 1.5);
    }
    return d.kind + ' ' + d.b.join('') + (a ? ' seen' : mv ? ' none there' : '');
  }
  window.WATCH = { world, run, hands, clicks, sums, limits, go, get log() { return log; }, get pics() { return pics; }, report: () => JSON.stringify(R), sheet, add, hide: () => { if (sh) sh.hidden = true; }, cover, plains, green, form, plot, at };
})();
