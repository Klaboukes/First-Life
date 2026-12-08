# First Life

A generative artwork and the game built from it. No build step. The game and the look studies load three.js from `vendor/`, so they must be served over http, not opened from disk.

- `index.html`: the original 2D generative artwork that animates how life could arise from lifeless matter, in seven stages. One self-contained file.
- `game.html` with `sim.js`, `brush.js`, `paint.js`, `game.js`: the game. A painted 3D planet you fly around while evolution runs from chemistry to complex life over a chosen real-time span (15 minutes to 8 hours). Every mark on screen is a brush stroke.

The other pages are studies that led to the game's look. The game does not use them.

- `studies.html`: one fixed shoreline drawn entirely from brush strokes, in nine switchable looks (raw WebGL2). Studies 2 to 4 each put paint down differently (`tech` in `STYLES`): thick dabs, pointillist, watercolour. The other six share the bristle brush and differ in light, palette and finish. `ST.bench(n)` and `ST.probe(...)` work from the console.
- `painter.html` with `painter.js`: the same shoreline on the MIT oil painter from patch.gg/blendi/oil-paint (`vendor/oilpaint`, unchanged), as a trial for moving to three.js. `PT.bench(n)`, `PT.probe(n,x,y,w,h)`, `PT.counts()`.
- `easel.html` with `easel.js`: a painter of our own on three.js ("a painting that paints itself"), the look the game was then built on. One bay, hand-placed plants and animals. `brush.js` and `paint.js` grew out of this file, so the two share ideas but no code. Click repaints a place, R starts from a bare canvas, `#t=40` skips the laying-in. `PT.bench(n)`, `PT.probe(n,x,y,w,h)`, `PT.freeze(t)`, `PT.counts()`.

`vendor/three` is three.js 0.186.1, unchanged (`vendor/README.md` has sources and licences). `.claude/launch.json` serves the folder on port 8765 for the preview pane through `tools/serve.py`, which is `python -m http.server` with caching switched off. Use it for development (`python tools/serve.py`): with a plain server a reload can keep running an older `brush.js` or `paint.js` for minutes, because the browser only asks again for the page, not for the modules. The repo is also served by GitHub Pages from `main`, so a push publishes every page.

`tools/harness.js` is an optional Node script for tuning the game's simulation headlessly. Nothing else needs Node; `tools/serve.py` needs Python.

## The game

### How it is organized

`game.html` holds the markup and CSS and loads `game.js` as a module (with an import map for `three`). Four modules:

1. **`sim.js`, the simulation.** Abstract, deterministic and serializable. No DOM, no WebGL. Everything the others need is in the one `export{...}` line at the end.
   - Constants: world is 480 units wide (`WS`), heights on a 192×192 grid (`HN`), split into a 16×16 grid of regions (`NR = 256`). `TOTAL = 20000` ticks is the whole story (shown as 4 billion years).
   - `genWorld(P)`: terrain heights, volcanoes, vents. Terrain edits from events (craters, lava cones) are kept in `W.edits` and replayed on load.
   - `newSim(P)` / `simTick(S)`: one tick does environment, chemistry (`chemStep`), `firstLife`, `popStep`, `disperse`, `census`, `speciate`, `updEra`, `globals`, `nature`.
   - A species is a trait vector plus `pop: Float32Array(NR)`. `kindOf` turns traits and innovation bits (`I.PHOTO`, `I.LAND`, `I.MIND`, …) into a display kind such as `fish` or `tree`.
   - `INN` lists the innovations with their prerequisites and target times. A pacing governor makes steps likelier when the world is behind schedule, so most worlds get far, but none is guaranteed to reach land, flight or minds.
   - `makeRoom` enforces the caps (64 species, 7 or 9 per kind).
   - `evMeteor`, `evVolcano`, `evSolar`: events. Each takes a magnitude 0..1 and kills selectively (by size, habitat, shell, ozone cover).
   - `saveSim` / `loadSim`: JSON save, 60 to 90 KB. A loaded world continues plausibly but is not bit-identical to an unsaved run (values are rounded).
2. **`brush.js`, the brush.** Knows nothing about the world.
   - A stroke is 32 numbers (`NF`): a curve through three points, a width, two pigments, a shape (0 flat brush, 1 flick, 2 leaf, 3 dab, 4 soft glaze, 5 round light), the second it is put down, dryness, opacity, an optional surface normal to lie on, sway, and either the colour it had before (for repainting in place) or the second it dies. The layout is in the header comment.
   - `layer(max)` is a store of strokes; `put(...)` adds one and returns its index, `lie` and `more` set the optional fields. `strokeMesh(layer, material, segments)` draws a layer as one instanced mesh; `mesh.sync(from, count)` uploads only the strokes that changed.
   - One vertex and one fragment shader serve every stroke, switched by defines given to `strokeMat`: `SKY`, `AURORA`, `WATER`, `WORLD`, `FAR`, `GROUND`, `REPAINT`, `MORTAL`, `LOD`, `SUBMERGE`, `FORM`, and the options `blend`, `add`, `minPx`. Bristles, dry-brush break-up, the stroke drawing itself on from its start, raised paint lit from the upper left and a wet shine that dries all come from one noise texture.
   - `U` holds the uniforms shared by all materials (time, sun, sea level, air and dust, haze, the place being reworked, the shock ring, the storm).
3. **`paint.js`, the painter.** Reads the simulation, never writes to it. Its parts are marked by banners.
   - THE MOTIF: a fixed low sun (`SUN`, a perpetual golden hour; there is no day and night), a shade map baked from the height grid (`bakeShade`), and `lit(albedo, normal, sunVis, y)`, which mixes every colour on the CPU. `groundAlb` gives rock, sand, sea bed, vegetation tint, snow and wet sand.
   - Sky: strokes on a dome that repaint themselves in cycles with the colour the sky has at that moment, so clouds drift without popping. Storm lights (`AUR`) and far ranges (`paintFar`) are separate layers.
   - Land: three sizes of stroke (`GLV`). The broad ones cover the whole world in one layer (`G0`); middle and fine ones belong to a region and are built when the eye comes near. A region whose vegetation, snow or shoreline changed is repainted in place: the old colour stays until the brush passes (`regionSig`, `staleness`, `paintRegion`).
   - Water: a sea sheet plus flecks in four rings that follow the eye and take their colour from a mirror-image pass of the world.
   - LIFE: `vis(s)` caches pigments per species (and the colours the interface shows). `plantRegion` builds a region's plants as strokes that are drawn when a plant appears and wiped when it dies. Animals near the eye are `actors`; `drawActor` puts their marks into the `MOVING` layer every frame through `ls(...)`. Glows and motes go to the additive `GLOW` layer.
   - EVENTS: `startFx` / `stepFx` play meteor, eruption, solar storm and first life from the `S.fx` queue; `stampFx` scorches the ground and lights lava through a small texture.
   - THE EASEL: a flat wash (dome, terrain mesh, sea) under the strokes, the mirror pass at 1/2.5 size, the picture pass on a 4× MSAA target, and a last pass with glow, tone curve, canvas weave and vignette. `setWorld(S, time)` starts a world from a bare canvas, `sync(time)` (about once a second) brings plants, animals and stale regions up to date, `render(time, dt)` draws a frame and spends up to 5 ms building whatever is still owed, nearest first.
   - Ground strokes, glazes, water and sky are alpha-blended without depth write and drawn in buffer order; plants and animals write depth and use alpha to coverage. Every material is marked `transparent` only so that three.js keeps to `renderOrder`.
4. **`game.js`, play.** Camera and drift autopilot (`steer`), setup screen, event buttons (`trigger`), HUD, field notes panel, tree of life (`drawTree`), saving, and the main loop (`frame`).

### Things to keep in mind

- All randomness in the simulation comes from `S.R`. Painting and camera code use `Math.random` or their own `mkRng` and must never call `S.R` or change `S`, or the same seed stops giving the same world.
- Event magnitudes are drawn from `S.R` inside `trigger`, so user events are part of the world's history.
- Time is wall-clock based. `frame` adds ticks from real elapsed time, and a save stores the wall time, so a hidden tab or a closed page catches up on return (capped at one full story).
- Saves live in `localStorage` under `firstlife.game.v1`, wrapped in try/catch because some hosts block storage.
- Nothing may pop. A new mark is drawn on by its `birth` second, a changed one is repainted over its old colour, a dead one fades. Keep to that when adding things; it is what keeps the picture free of flicker.
- In the shaders, never give `pow` a base that can be negative, not even by rounding (clamp it, or use `sq(x)` for a square): the result is not a number. One such pixel in the mirror image is smeared into black boxes on the water, because the water reads the blurred levels of that image. This happened with the sky colour straight away from the sun.
- The water's edge is drawn by the sea sheet fading out with the depth read from the height texture, not by the sheet cutting the terrain; surf is water flecks that turn pale and lie along the shore (`surf` in the `WATER` part of the stroke shader).
- Detail levels: all three cap the pixel count (0.7, 1.3, 2.1 million); Light also leaves out the finest ground strokes and keeps 750 animals in view instead of 1300.
- `window.FL` is a debug handle: `FL.S`, `FL.tick(n)`, `FL.warp(sec)` (renders through simulated seconds; use it when the tab is throttled), `FL.look(x,y,z,tx,ty,tz)`, `FL.clock`, `FL.bench(n)` milliseconds a frame, `FL.probe(n,x,y,w,h,move)` a flicker score for a patch (x, y as fractions from the lower left, w, h in pixels, `move` lets the camera drift), `FL.counts()`, `FL.rework(clientX,clientY)`, `FL.trigger('meteor')`, `FL.paint` (uniforms, renderer, regions). `FL.tick` queues every event it passes; empty `FL.S.fx` afterwards or they all play at once. `FL.warp` does not start queued events, a real frame does.
- `tools/harness.js` runs `sim.js` under Node, which is how the simulation was tuned: a full story takes about 4 seconds headless. It cuts the file at the last `export` line, so keep the exports as that one last line. Run `node tools/harness.js sum` from the repo root after changing simulation numbers; the other modes are listed at the top of the file.
- Libraries, several files and a build step are all allowed when they make the game better. Only `index.html` has a reason to stay self-contained: it was published as a Claude artifact, which blocks network requests other than a short list of CDNs and Google Fonts.
- The painter before this one (raw WebGL2 with a Kuwahara filter, all inline in `game.html`) is in git history: the version of `game.html` from before the commit that added `paint.js`.

### What has been checked

- Headless: 12 seeds at default settings and 9 extreme parameter sets all reach life; most reach land plants and animals, about a third reach minds. (Checked before the split; `sum` still runs on `sim.js`.)
- In the browser pane (GTX 1650 Ti, 1280×960 drawing buffer), one world followed from a bare planet to era 9: setup screen with live preview, Begin and the laying-in, Continue from a save, meteor, eruption and solar storm, sea life, land plants, animals and flyers, field notes panel, the three detail levels, phone layout, click to rework.
- Measured there with a full late world (1300 animals, about 110,000 strokes in store): 11 to 12 ms a frame at Fine, 10 ms at Light. Flicker score with a still camera 0.0 on land and 0.1 on water; with the camera drifting mostly 0.3 to 3, and 4 to 10 on water close under the eye while the camera hurries to a new place (the Golden hour study scored 2.6 on land). That score also counts plain motion of contrasty marks, so the high numbers are not proof of flicker, and not proof of its absence.
- After a screen recording from the user (world No. 66144, Light): black boxes on the water and a hard, crawling shoreline were fixed; 420 stepped frames of that world then showed no black pixel, and a shore patch scored 0.02 to 0.07 with a still camera.
- Not checked: motion by eye (the pane throttles frames, everything above was stepped with `FL.warp`), an ice age and a large change of sea level on this painter, thinkers' fires since they became strokes, offline catch-up and the tree of life since the port, a real multi-hour run, touch input on a real phone, browsers other than Chromium, weaker GPUs.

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
