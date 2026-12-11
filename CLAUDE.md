# First Life

A painted 3D planet to have open beside your work for a whole day: evolution runs on it from chemistry to complex life over a chosen time (15 minutes to 8 hours), and you fly around it or let the camera drift. Every mark on screen is a brush stroke.

Plain JavaScript modules, no build step. `index.html` (markup and layout), `hand/` (how the interface looks), `sim.js` (the world), `brush.js` (the brush), `paint.js` (the painter), `story.js` (which news goes on the picture), `game.js` (camera, interface, saving). three.js is in `vendor/`, so the page has to be served over http. GitHub Pages serves the repo from `main`: a push there publishes the game.

## Where things are written down

| File | What it is for |
| --- | --- |
| This file | what the owner wants and the rules that always hold. It is read at the start of every session, so it stays short |
| `ARCHITECTURE.md` | how the code works, a chapter for each module. **Read the chapter of a module before changing it** |
| `ROADMAP.md` | what is to be built next, and the numbers to beat. `/roadmap` works through it. Its goals go before older decisions where they disagree |
| `docs/checks.md` | the record of what was measured or looked at, and what never was. Look things up in it; do not read it whole |
| `/check` (`.claude/skills/check`) | how to test a change, by what it touched |
| `/add-kind` (`.claude/skills/add-kind`) | how to add a kind of life: its rule, its road in the cast, its painted form, the checks |
| `README.md` | for players |

## What the owner wants

- **A slow picture for a working day**, beautiful, calm and satisfying for eight hours, with a reason to come back the next morning. Not a fast 3D game. Judge it at the 8-hour pace; the 15-minute story is a debug mode.
- **Nothing pops, flashes or jerks.** They notice flicker at once.
- **Rough brush strokes**, an impression of living things rather than models of them. The look was chosen; it stays.
- **Nothing in the way of the picture.** Anything new on it is temporary, or hidden until the mouse moves. No screen may need scrolling, also on a small laptop.
- **Gentle land:** beaches, plains, low hills. Steep mountains and cones read as a fault.
- **Worlds that differ, and many unlike forms in each** rather than many copies of one, in body shapes Earth knows: no fantasy forms (floaters of the sky, swimming plants, balloon plants and the like; taken out in December 2026 as less calm to watch). Strange skies are welcome, carried by the colour of the light, not by a fog over the picture. Crowds only of small animals; large ones are few.
- **A natural order:** lichens and mosses, then ferns, then trees, and plants before the animals that live on them. They want to be told where their idea of it is wrong.
- **Creatures that deal with each other:** hunters and prey, thinkers that hunt something out or learn to keep it.
- **Light on the machine:** 30 frames a second is the standard.
- **No care for old worlds:** the game is in development, and worlds saved by older versions need not load.

Earlier decisions may be questioned; say so when one stands in the way.

## Working here

- Serve it with `python tools/serve.py` (port 8765, or the one in `PORT`), which switches caching off; a plain server keeps running old modules for minutes. `.claude/launch.json` does this for the preview pane.
- **Showing a change:** when it is ready to be looked at, open it in Firefox without being asked: `Start-Process firefox 'http://localhost:8765/'` (on the port the server has). The pane is for measuring and stepping; the owner looks in Firefox. First make sure nothing can show old code: one server only, run from this checkout. Look at what is listening (`Get-NetTCPConnection -State Listen` with each process's command line) and stop every other local server left from an earlier session, another folder or a plain `python -m http.server`. Firefox keeps a world of its own, apart from the pane's.
- Test a change with `/check`. After it, correct what is now untrue in `ARCHITECTURE.md` where it stands, and add a short entry to `docs/checks.md`. A line goes into this file only if every session needs it.
- `tools/harness.js` (the simulation under Node) and `tools/logo.js` (paints the logo) need Node; `tools/watch.js` is for the browser console. The two logo files are written by `tools/logo.js` and not by hand.
- Libraries, more files and a build step are allowed when they make the game better.
- In git history only: the 2D prototype and the look studies the game grew from (last in commit df34660), and the painter before this one (`game.html` from before the commit that added `paint.js`).

## Rules

- All randomness in the simulation comes from `S.R`. Painting and camera code use `Math.random` or their own `mkRng` and must never call `S.R` or change `S`, or the same seed stops giving the same world.
- Event magnitudes are drawn from `S.R` inside `trigger`, so user events are part of the world's history.
- Time is wall-clock based while the page is open and the computer is on. `frame` adds ticks from real elapsed time, so a tab that was hidden catches up on return (capped at one full story); it counts the gap by a timer that goes on in a hidden tab (`beat`, `lived`), so a computer that slept is not caught up. A closed page waits: a save opens at the tick it was saved at (`resume`), whatever its `wall` says.
- A story ends. From `TOTAL` ticks on `over(S)` (`sim.js`) is true, `simTick` does nothing and the world stands still; nature's events are weakened in the last hour and stop in the last 300 ticks (`calm`). Whatever needs to know that a story is finished asks `over`; the closing sentence is `closing(S)` in `story.js`, the closing panorama `endView()` in `game.js`.
- Saves live in `localStorage` under `firstlife.game.v1` (today's world) and `firstlife.past.v1` (the last world whose story was told, to look at again), and the album under `firstlife.album.v1`, which gives way to them (`put` in `game.js`); wrapped in try/catch because some hosts block storage. A world saved by an older version need not load: the game is still in development and nobody depends on one, so write nothing to keep old worlds going. Where a change makes old saves unusable, raise `SAVEV` in `sim.js`, so that they are refused and the setup screen shows.
- A new kind of life is an entry in `KIND` and a line in `kindOf` (`/add-kind` has the whole recipe); the painter draws it from its genes, or from a form of its own in `DRAW`. A new step is a line in `INN` with its text in `INNTXT`, its form in `apply` and its label in `MILE` (`game.js`). A new gene value needs its part in `paint.js` (`eyes`, `tailEnd`, `coverOn`, `crestOn`, `wingsOn`, or a habit in `plant` with its low form in `lowPlant`) and its words in `INNTXT`. After any of it run `div` and `web` (who hunts whom, how many different forms are alive) as well as `sum`: the point is that worlds differ, and a change that makes one road much the likeliest undoes it.
- A colour that belongs to the light does not go into a shader or a stroke as a plain number: it comes from the look (`LIGHT` in `paint.js`, `uSky` and `uTint` in the shaders), or it is right in the golden hour only. A new look is one more `mkLook(...)` line in `LOOKS` and a weight in `dayFor`; look at it with `FL.paint.light('name')` in a young world (no oxygen) and a late one before it goes in. `dayFor` uses its own generator, never `S.R`. The light changes all day: what has it baked in needs its piece in `CHORE` (`paint.js`).
- The nine family colours of the tree (`FAM` in `game.js`) differ in lightness as well as in hue, and were measured over all 36 pairs: for red-green colour-blind eyes the closest pair is 9.6 apart (OKLab distance times 100; 8 is the least that is safe), for ordinary eyes 16.1 (15 is the least), and each stands at least 3.7 to 1 against the panel. A changed or added colour has to be measured again; judging by eye does not do it.
- Text on the picture is rationed. Every line goes into the chronicle with `say`; whether it also becomes a caption is decided in `story.js` only (`capWorth`, and the gate `capGate` that keeps five minutes between two), which `node tools/harness.js day` counts with. Show no news past it.
- Nothing may pop. A new mark is drawn on by its `birth` second, a changed one is repainted over its old colour, a dead one fades. Keep to that when adding things; it is what keeps the picture free of flicker.
- In the shaders, never give `pow` a base that can be negative, not even by rounding (clamp it, or use `sq(x)` for a square): the result is not a number. One such pixel in the mirror image is smeared into black boxes on the water, because the water reads the blurred levels of that image. This happened with the sky colour straight away from the sun.
- The water's edge is drawn by the sea sheet fading out with the depth read from the height texture, not by the sheet cutting the terrain; surf is water flecks that turn pale and lie along the shore (`surf` in the `WATER` part of the stroke shader).
- The game is meant to run beside other work, through whole working days: it is a slow picture, not a fast 3D game, and it must not weigh on the machine. That is why 30 frames a second is the standard; weigh any new cost per frame against that. The 15-minute story is more or less a debug mode for trying things out, not meant for actual use: do not tune the camera or the pacing for it at the cost of the longer stories.
- Camera changes are measured, not judged by eye: `FL.warp` in steps of 0.05 s while logging `FL.cam` gives speed, acceleration and turn rate. The drifting camera stays under 27 units/s, 30 units/s², 18°/s; a jump in acceleration above that is a bug (the one exception is the 0.7 unit step through the water surface, which the painted crossing covers). Pan and tilt are eased apart, so the limit on the turn is kept by giving the tilt only what the pan leaves of it (in `auto`).
