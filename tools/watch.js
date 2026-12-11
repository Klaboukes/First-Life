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
     WATCH.world(11211, 5)      goes to a world at an hour of its story (with sliders if wanted: {pOcean: 80})
     WATCH.sheet(2, 2); WATCH.add('a label'); ...; WATCH.hide()      a sheet of pictures over the page, for one screenshot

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
  window.WATCH = { world, run, sums, limits, go, get log() { return log; }, get pics() { return pics; }, report: () => JSON.stringify(R), sheet, add, hide: () => { if (sh) sh.hidden = true; } };
})();
