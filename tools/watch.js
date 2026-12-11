/* Watches the drifting camera in the browser and says how calm the picture is. Not part of the game: from the console of the game,

     await fetch('tools/watch.js').then(r => r.text()).then(eval)
     WATCH.go([[11211, 2, 600], [33633, 5, 900]])     worlds to watch one after the other: number, hour of an 8-hour story, seconds
     WATCH.report()                                    what came of it so far; done: true when all are through

   It steps the game (FL.warp) at the 8-hour pace, so it runs faster than real time, also in a pane that is throttled, and shrinks every
   half second's picture to 64 by 40 pixels to measure its brightness (0 to 255). It also

     WATCH.limits(180)          the camera's top speed, acceleration and turn over so many seconds of the world that is open, from frame to
                                frame (limits: 27 units/s, 30 units/s², 18°/s); the step through the water's surface is left out and counted
                                (more than a minute or two: in pieces, or the console gives up waiting)
     WATCH.world(11211, 5)      goes to a world at an hour of its story (with sliders if wanted: {pOcean: 80})
     WATCH.sheet(2, 2); WATCH.add('a label'); ...; WATCH.hide()      a sheet of pictures over the page, for one screenshot
     WATCH.green()              the eye ten units over the middle plain where something grows, and the share of the ground within 40
                                units that has something low on it; WATCH.cover(x, z) counts at any place, WATCH.plains() lists the plains

   Nothing is saved from the moment it is loaded until the page is reloaded, so the world kept in this browser stays as it was. */
(() => {
  Storage.prototype.setItem = () => {};
  const W = 64, H = 40, small = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = small.getContext('2d', { willReadFrequently: true }), pic = document.getElementById('gl');
  const TPS = 20000 / 28800;   /* the 8-hour story */
  let log = [], due = 0, sh = null, sg = null, cols = 2, rows = 2, cell = 0;
  const bright = () => { g.drawImage(pic, 0, 0, W, H); const d = g.getImageData(0, 0, W, H).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += .2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2]; return s / (W * H); };
  const set = (id, v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input')); e.dispatchEvent(new Event('change')); };

  function world(seed, hour = 0, sliders = {}) {
    document.getElementById('btnNew').click();
    for (const k in sliders) set(k, sliders[k]);
    document.querySelector('input[name=dur][value="480"]').click();
    set('pSeed', seed); document.getElementById('begin').click();
    FL.tick(Math.round(hour * 2500)); FL.S.fx.length = 0; FL.warp(8); log = [];
  }
  /* FL.warp(sec, ticks) starts counting anew each time, so in pieces this short the world would stand still */
  function live(sec) { for (due += sec * TPS; due >= 1; due--) FL.tick(1); FL.warp(sec); }
  function run(sec) {
    for (let t = 0; t < sec; t += .5) {
      const x = FL.cam.x, y = FL.cam.y, z = FL.cam.z; live(.5);
      log.push({ light: bright(), speed: 2 * Math.hypot(FL.cam.x - x, FL.cam.y - y, FL.cam.z - z), under: FL.cam.y < FL.S.sea, shot: FL.drift.shot && FL.drift.shot.start });
    }
  }
  function sums() {
    const n = log.length, hour = k => Math.round(k * 7200 / n * 10) / 10; let cross = 0, shots = 0, jumps = 0, jump = 0, calm = 0, under = 0, last = -99;
    for (let i = 0; i < n; i++) {
      const l = log[i], p = log[i - 1]; if (l.under) under++; if (l.speed < 4) calm++; if (!p) continue;
      if (l.under !== p.under) cross++; if (l.shot !== p.shot) shots++;
      if (i > 3) { const d = Math.abs(l.light - log[i - 4].light); jump = Math.max(jump, d); if (d > 25 && i - last > 12) { jumps++; last = i; } }
    }
    return { minutes: n / 120, shotsAnHour: hour(shots), throughTheSurfaceAnHour: hour(cross), underWater: +(under / n).toFixed(2), nearlyStill: +(calm / n).toFixed(2), largestBrightnessChangeIn2s: Math.round(jump), suchChangesOver25AnHour: hour(jumps) };
  }
  let last = null, lim = null;
  function limits(sec, more) {
    if (!more || !lim) { last = null; lim = { seconds: 0, speed: 0, acceleration: 0, turn: 0, throughTheSurface: 0 }; }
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
  window.WATCH = { world, run, sums, limits, go, report: () => JSON.stringify(R), sheet, add, hide: () => { if (sh) sh.hidden = true; }, cover, plains, green };
})();
