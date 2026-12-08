# First Life

Two self-contained pages, each one HTML file with inline CSS and a single inline script. No build step, no dependencies beyond two Google Fonts.

- `index.html`: the original 2D generative artwork that animates how life could arise from lifeless matter, in seven stages.
- `game.html`: the game built from it. A painted 3D planet you fly around while evolution runs from chemistry to complex life over a chosen real-time span (15 minutes to 8 hours).

Open either file in a browser to run it. `.claude/launch.json` serves the folder on port 8765 for the preview pane. The repo is also served by GitHub Pages from `main`, so a push publishes both pages.

`tools/harness.js` is an optional Node script for tuning the game's simulation headlessly. Nothing else needs Node.

## game.html

### How the script is organized

The script is one IIFE in three parts, in this order.

1. **Simulation** (top, up to the `PAINTING` banner). Abstract, deterministic and serializable. No DOM, no WebGL.
   - Constants: world is 480 units wide, split into a 16×16 grid of regions (`NR = 256`). `TOTAL = 20000` ticks is the whole story (shown as 4 billion years).
   - `genWorld(P)`: terrain heights, volcanoes, vents. Terrain edits from events (craters, lava cones) are kept in `W.edits` and replayed on load.
   - `newSim(P)` / `simTick(S)`: one tick does environment, chemistry (`chemStep`), `firstLife`, `popStep`, `disperse`, `census`, `speciate`, `updEra`, `globals`, `nature`.
   - A species is a trait vector plus `pop: Float32Array(NR)`. `kindOf` turns traits and innovation bits (`I.PHOTO`, `I.LAND`, `I.MIND`, …) into a display kind such as `fish` or `tree`.
   - `INN` lists the innovations with their prerequisites and target times. A pacing governor makes steps likelier when the world is behind schedule, so most worlds get far, but none is guaranteed to reach land, flight or minds.
   - `makeRoom` enforces the caps (64 species, 7 or 9 per kind).
   - `evMeteor`, `evVolcano`, `evSolar`: events. Each takes a magnitude 0..1 and kills selectively (by size, habitat, shell, ozone cover).
   - `saveSim` / `loadSim`: JSON save, 60 to 90 KB. A loaded world continues plausibly but is not bit-identical to an unsaved run (values are rounded).
2. **Painting** (from the `PAINTING` banner). Raw WebGL2. Reads the simulation, never writes to it.
   - The scene renders to an offscreen buffer, then a Kuwahara filter with canvas grain gives the brushed look (`FS_POST`).
   - Everything alive is built from instanced brush strokes (`em(...)`), glows from `glow(...)`.
   - `vis(s)` caches colours per species. `plant(...)` draws rooted kinds into the static buffer; `drawActor` draws moving kinds each frame.
   - `syncLife` runs about once a second: ground tint, plant slots, and which animals exist near the camera.
   - `startFx` / `stepFx` play event visuals from the `S.fx` queue.
3. **Play** (from the `PLAY` banner). Camera and drift autopilot (`steer`), setup screen, event buttons (`trigger`), HUD, field notes panel, tree of life (`drawTree`), saving, and the main loop (`frame`).

### Things to keep in mind

- All randomness in the simulation comes from `S.R`. Painting and camera code use `Math.random` and must never call `S.R` or change `S`, or the same seed stops giving the same world.
- Event magnitudes are drawn from `S.R` inside `trigger`, so user events are part of the world's history.
- Time is wall-clock based. `frame` adds ticks from real elapsed time, and a save stores the wall time, so a hidden tab or a closed page catches up on return (capped at one full story).
- Saves live in `localStorage` under `firstlife.game.v1`, wrapped in try/catch because some hosts block storage.
- `window.FL` is a debug handle: `FL.S`, `FL.tick(n)`, `FL.warp(sec)`, `FL.look(x,y,z,tx,ty,tz)`, `FL.clock`, `FL.bench(n)`, `FL.trigger('meteor')`.
- `tools/harness.js` runs the simulation part under Node, which is how it was tuned: a full story takes about 4 seconds headless. It cuts the script at the `PAINTING` banner and strips the `$` helper from the first line, so keep both where they are. Run `node tools/harness.js sum` from the repo root after changing simulation numbers; the other modes are listed at the top of the file.
- Keep it a single file with no external fetches. The first page was published as a Claude artifact, which blocks network requests other than a short list of CDNs and Google Fonts.

### What has been checked

- Headless: 12 seeds at default settings and 9 extreme parameter sets all reach life; most reach land plants and animals, about a third reach minds.
- In the browser (GTX 1050, about 8 ms a frame at Fine with a full scene): setup screen, begin, save and continue, offline catch-up, all three events, field notes tabs, tree of life, detail levels, desktop and phone layouts, drag and W key movement.
- Not checked: a real multi-hour run left open, touch input on a real phone, browsers other than Chromium, GPUs weaker than the one above.

## index.html

### The seven stages

1. Energy flows: dust particles trace a flow field, with warm plumes over each mound
2. Atoms bond: loose atoms assemble into small molecules
3. Molecules gather: molecules migrate to sites above the mounds
4. Reactions feed themselves: activation spreads by contact and spawns new molecules
5. Chains copy chains: strands grow, pair, split and occasionally mutate
6. Membranes enclose: lipid ticks close into a membrane around a strand
7. Cells compete: cells grow, divide, mutate and are culled by division rate

Stage durations are in `DUR`, start times in `T0`, titles and captions in `STAGES`. The game reuses these stage names for its pre-life chemistry.

### How the script is organized

- `SETTINGS`: the three palettes and terrain parameters (`vent`, `pool`, `ice`)
- `buildWorld()`: everything static for a seed and window size (terrain, sites, flow field, light shafts, painted background and foreground canvases)
- `resetSim()` and `stepSim(dt, fast)`: the simulation. Fixed timestep `DT = 1/60`, driven by a seeded PRNG `R`, so a seed replays identically
- `seek(t)`: resets and fast-forwards the simulation to time `t`. Timeline jumps, setting changes and resizes all go through it
- `stepMol`, `stepCatalysis`, `stepStrand`, `stepCell`, `cull`: per-entity logic
- `stepDust` and `paintTrail`: the decorative current streaks. These use `Math.random`, not `R`, and are skipped during fast-forward
- `render()`: draws background, light shafts, glows, trails, molecules, strands, cells, then the foreground ridge
- Interface code is at the bottom: stage legend, timeline, Generate new, setting select, pause, keyboard shortcuts (Space, G, arrow keys)

### Things to keep in mind

- Never call `R()` from drawing or dust code. It would break seed determinism.
- The seed and setting live in the URL hash as `#s-<seed>-<setting>`.
- Checked so far: one seed in the deep vent setting, at desktop and phone sizes. The other two settings and long runs of stage 7 are unchecked.
