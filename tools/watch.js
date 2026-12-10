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
  window.WATCH = { world, run, sums, limits, go, report: () => JSON.stringify(R), sheet, add, hide: () => { if (sh) sh.hidden = true; } };
})();
