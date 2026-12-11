---
name: check
description: Test a change to First Life - run the simulation, camera, picture and speed tests that fit what was touched, and say plainly what was measured and what was not. Use after changing sim.js, brush.js, paint.js, game.js or index.html and before showing or landing it, and when the owner says "/check", "test it", "does it still work", "is it still calm", "measure it", "controleer het".
argument-hint: "[nothing for what was changed | life | picture | camera | speed | all]"
---

# Check

Without an argument: see what was changed (`git diff --stat`, also against `main`) and run the rows that fit. One worktree, one server; test scripts of your own go in the scratchpad.

| Touched | Run |
| --- | --- |
| numbers or steps in `sim.js` | Life: `sum`, `params`, and by what changed: `order 24` (when steps come), `div 24` and `web` (kinds, variety), `alike` (how much worlds share), `day` (the 8-hour day) |
| `sim.js` without wanting to change worlds | Life: the same worlds before and after |
| the shape or keys of a save | Start: save and reload; raise `SAVEV` if an older save would come out wrong |
| `paint.js`, `brush.js` | Start, Picture, Speed |
| the camera or the story in `game.js` | Start, Camera |
| `index.html`, the interface | Start, Screens |
| documents, tools | nothing of this; run the tool once |

Where a goal or an earlier number exists (`ROADMAP.md`, "The numbers to beat"; search `docs/checks.md`), measure before the change too and report both.

## Life

`node tools/harness.js <mode>` from the repo root; the modes are at the top of the file. A story takes some 5 seconds, so ten worlds a minute and 24 two to three: run those in the background. What has to hold:

- `sum`, `params`: every world reaches life, land plants and land animals.
- `order 24`: lists nothing the wrong way round.
- `div 24`: no one road much the likeliest, no kind that never shows, worlds that differ.
- `rolled`: a hundred planets as Shuffle rolls them, sliders and all (a quarter of an hour, in the background): every one gets life and plants on land. It lists the ones that do not, with their sliders.

It cuts `sim.js` at its last `export` line, so that line stays the last. For "the same worlds": run two or three numbers with different sliders some 9000 ticks on the old and the new `sim.js` and compare a hash of `W.h` and of `saveSim(S)`.

## Start

`preview_start` with `first-life`, at 1280 by 800 (reset the size afterwards). Then, with the console free of errors all the way (`read_console_messages` with `onlyErrors`):

1. A new world: number in, Begin, `FL.tick(12500)`, `FL.S.fx.length = 0`, `FL.warp(6)`. A young world (500 ticks) and a late one (17500), with a number nobody tuned on.
2. An event: `FL.trigger('volcano')`, `FL.warp(5)`.
3. Reload: the same number and tick are there again. (A world whose close was told does not come back: a reload then begins a new world and keeps the old one as yesterday's.)
4. Field notes (N), the tree, the More menu.

## Picture

Look at it: `FL.look(x,y,z, tx,ty,tz)` for a place, `FL.shoot(kind,x,z)` for a shot, then a screenshot. A young world, a late one, and the place the change is about, near and far, above the water and under it. Colours: one world with oxygen and one under methane, and `FL.paint.light('name')` for `golden`, `rose`, `silver`, `ember`, `jade`; `FL.paint.hour(0)`, `hour(4)` and `hour(8)` for the light of its morning, noon and evening (`hour(null)` lets it go).

Several on one sheet, for one screenshot: `WATCH.world(number, hour)`, `WATCH.sheet(3, 2)`, `WATCH.add('label')`, `WATCH.hide()`.

Green ground: `WATCH.green()` puts the eye ten units over the middle plain of the open world where something grows and says what share of the ground within 40 units has something low on it (`WATCH.cover(x, z)` for any place; how it counts is written over it in `tools/watch.js`). It was 61 to 75% in six late worlds (4 to 8% before the low growth), and 51 to 75% over three plains in each (`WATCH.green(0)` the most grown, `WATCH.green(1)` the least).

Flicker: `FL.probe(60, .5, .4, 256, 192)` on a still camera. It was 0.0 to 0.1; moving it counts plain motion too, so it proves little there.

## Camera

```js
await fetch('tools/watch.js').then(r => r.text()).then(eval)
WATCH.limits(120)                                    // then WATCH.limits(120, true) to go on counting
WATCH.go([[11211, 2, 600], [33633, 5, 900]])         // number, hour of the story, seconds; runs by itself
WATCH.report()
```

- `limits`: under 27 units/s, 30 units/s², 18°/s. The step through the water's surface is counted apart.
- `go`: calm over a longer time (shots an hour, trips through the surface, changes of brightness). Ten minutes a world at least: just after a jump in time the eye is busier than usual. In a story of four or eight hours: 25 to 30 shots an hour, a trip through the surface only for a first of weight 3 that lies deep, and no change of brightness over 25 of the camera's doing (`ofTheCameraAlone`; `changes` says what each one was, `WATCH.pics` shows it, and a meteor's own light still goes over). `firstsOfWeight3` lists the big firsts that were never shown. The page has to be in view while it watches (`show_pane` and `tabs_select`): hidden, it all but stands still.
- `await WATCH.clicks(12)` after a change to a stroke's form, to the plants, the low growth or the animals: the card has to name what was clicked, 19 times in 20 (`pick` in `paint.js`). More than some 16 at a time takes too long for one call.
- `FL.drift.trail` says what became of each big moment of the story.

Nothing is saved from the moment `watch.js` is loaded until the page is reloaded.

## Speed

`FL.bench(60)` gives milliseconds a frame: a late world, four fixed views, before and after, in turn. Some 8 to 11 at 1280 by 960 on this machine (GTX 1650 Ti). Time it before events are fired off, because those empty the world.

## Screens

The setup screen does not scroll at 1366×640, 1024×480, 640×280 and 375×660. The frame (title, buttons) goes away after the mouse rests, and nothing new stays on the picture.

## The console

| | |
| --- | --- |
| `FL.S`, `FL.tick(n)` | the world; let it run n ticks. It queues every event it passes: empty `FL.S.fx` afterwards or they all play at once |
| `FL.warp(sec, tps)` | render through so many seconds, also in a pane that is throttled. `tps` lets the world run meanwhile: 0.7 is the 8-hour story, but only in calls of two seconds and more |
| `FL.look(…)`, `FL.shoot(kind, x, z)` | put the eye somewhere; give the drifting camera a shot: orbit, vista, pano, close, dive, low, witness, sky |
| `FL.visit({t:'user', k, id}, true)` | go and see a lineage |
| `FL.event('meteor', m)`, `FL.trigger('meteor')` | an event as nature sends it, which the camera turns to first; one from the buttons |
| `FL.cam`, `FL.drift`, `FL.clock`, `FL.tree` | the eye, the drifting camera, the clock, the tree of life as laid out |
| `FL.ended`, `FL.endView()`, `FL.finale()` | whether the story is over (the world stands still from tick 20000, so `FL.tick` does nothing more); the closing panorama; go there again, which returns the closing sentence |
| `FL.morn` | the new world in the morning, for trying it with made-up times: `.end` the wall time the close was told (set it back a day), `.hand` the last sign of somebody (set it back two hours), `.person()` a sign now; `.toPast()`, `.toToday()`, `.guest` for yesterday's world |
| `FL.bench(n)`, `FL.probe(n, x, y, w, h, move)`, `FL.counts()` | milliseconds a frame; flicker of a patch (x, y as fractions from the lower left, w, h in pixels); strokes |
| `FL.paint` | uniforms, renderer, regions; `.light(name)` shows this world in that look, `null` in its own; `.gov` the governor; `.low(false)` leaves the low growth out, `.low(true)` puts it back |

A call that takes over half a minute fails: do it in pieces.

## Report

What was run, the numbers before and after, and what was **not** checked. The pane throttles frames and is stepped, so motion by eye, Firefox and a real eight hours nearly always belong there. A test that failed is said first.

For a change of any size add an entry to `docs/checks.md`, just above "Known weak spots": the date, what, the numbers, what was not checked. Ten lines are plenty.
