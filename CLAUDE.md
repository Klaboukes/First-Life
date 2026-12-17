# Landskip

A seeded, procedurally painted world to watch: rough brush strokes, real plants and animals of one region of the Earth, a slow
drifting eye. No game, no story, no simulation. See `README.md` for what it does and which file holds what.

The game this grew from (evolution, stories, saves) was dropped on 2026-12-14 and is kept only as a reference, at tag
`pre-reset-2026-12-14` and branch `old-world-quiet-trial`. Do not read it for direction.

## What the owner wants

- **Relaxing to watch.** Nothing pops, flashes, flickers or jolts; the eye moves slowly. They notice flicker at once.
- **Animals move as fast as they really do.** Reality goes before calm (the owner, 2026-12-15, of leaping dolphins): do not slow an
  animal down to make it restful. The calm comes from the eye and from pictures that do not flicker.
- **Rough brush strokes**: an impression of living things, a handful of strokes each, not models.
- **Animals at their true size.** None is painted larger to be seen: far off it may be small, or hidden. To show them the eye
  looks closer at a herd now and then, through a longer lens (`wander` in `main.js`); one that stands large on the picture
  gets more strokes. That is only worth it if they are nice to look at: the owner found them not so on 2026-12-14.
- **Real plants and animals**, with their scientific names (`nature.js`). No invented forms.
- **Worlds that differ**, each fixed by its seed: in region, in shape (islands, shores, plains, hills, a valley, wetlands, under
  water), in sky (the weather, where the sun stands, a night: `SKIES` in `world.js`), and in which of the region's kinds live there. Few large animals; crowds only of small ones
  (`few` and `crowd` in `world.js`).
- **A world that could be.** The owner asks of a picture what the animals in it eat. A kind is there only in the seasons it
  really is; land where little grows, or under snow, feeds few (`lean`); hunters and herds stand apart (`hunt`).
- **Scenes where something happens** (asked for on 2026-12-16). The first, the wildebeest crossing a river, was dropped on 2026-12-17: the brush is poor at one animal
  doing one fast thing (tag `river-crossing-2026-12-17`). There is none now, and none is planned. In a scene the animals may run, crowd and be caught: the calm asked for above does not hold for them. The eye keeps its own limits, and nothing may flicker or pop.
- **Gentle land** where the eye travels: beaches, plains, low hills. Mountains were asked for as one kind of world (the valley):
  they stand round it. Steep ground anywhere else reads as a fault.
- **Nothing in the way of the picture.** Anything on it is hidden until the mouse moves. No screen may need scrolling, also on
  a small laptop (1366x768).
- **Beauty first, at 30 frames a second on the owner's laptop** (GTX 1650 Ti, 1920x1080). Since 2026-12-14 it is a showcase,
  not something that runs beside other work: the time a frame has is there to be spent on beauty. The heaviest world, in
  Firefox at the screen's size, stays under 25 ms a frame of the 33 (`tools/bench.html`; `/check` says how), and no single
  frame jolts. 60 (R) is for machines with power to spare and is not owed. Spend strokes where the eye sees them: more near,
  fewer far off.

## Working here

- `python tools/serve.py` serves the folder without caching (port 8765, or the one in `PORT`); a plain server keeps running old
  modules for minutes. `.claude/launch.json` does this for the preview pane.
- **Showing a change:** when it is ready to be looked at, open it in Firefox without being asked:
  `Start-Process firefox 'http://localhost:8765/'` (on the port the server has). The pane is for measuring; the owner looks in
  Firefox. First make sure nothing can show old code: one server only, run from this checkout. Stop a server left from an
  earlier session of this project; leave other projects' servers alone.
- Test a change with `/check`. The owner judges by eye, in motion: when they send a screen recording, `/recording` reads it.
- Adding a plant or an animal, or reworking how one is painted or moves, goes by `/kind`: one standard for all of them, so
  that no session invents its own. `beasts.js` is the example.
- The code is in `src/`: `main.js` and `ui.js`, and by subject `world/`, `eye/`, `paint/`, `plants/`, `animals/`. Files are named here and in the skills by
  their bare name; no two have the same. A new module goes into the folder of its subject. `index.html` stays in the root: GitHub Pages serves it from there.
- No build step, plain ES modules, three.js from `vendor/`. A library or more files are fine when they make it better.
- A line goes into this file only if every session needs it.

## Rules

- **A seed fixes the world.** Land, light, season, species, their places and the loop the eye goes come from `world.js` and its
  own generators alone.
  Painting and the eye use `Math.random` or their own `mkRng`, and never change the world object, or the same seed stops giving
  the same world. Changing what a seed gives between versions is fine.
- **Nothing may pop.** A new mark is drawn on from its `birth` second; sky and water are repainted over their old colour.
  Animals fade in after the land is painted. Keep to that when adding things: it is what keeps the picture free of flicker.
- **A colour that belongs to the light** does not go into a shader or a stroke as a plain number: it comes from the world's
  light (`LIGHT` and `lit` in `paint.js`, `uSky` and `uTint` in the shaders), or it is right in one light only. That holds for
  what is added to a lit colour or mixed into it as well (`GLINT` is the white of the world's light): at night such a thing
  shines. `/check` has a black light that finds them.
- **In the shaders, no value may run away.** Never give `pow` a base that can be negative, not even by rounding: the result is
  not a number. Clamp what a soft stroke puts out: on a sliver of a triangle seen edge-on, the coordinates at a sample lie far
  outside the stroke. One such pixel is smeared by the glow into a blob, or by the mirror into boxes on the water.
- **The eye is measured, not judged by eye:** speed, acceleration and turn, over a whole loop (`/check` has the numbers). A jump
  in acceleration is a fault even at low speed. Through a long lens a turn shows enlarged: count it times the lens.
- **The water's edge** is the sea sheet fading out with the depth read from the height texture, not the sheet cutting the land;
  surf is water flecks that turn pale along the shore.
- **The ground has one height**, on the map and past its edge: `groundAt` in `world.js`. `groundH` in `brush.js` is the same sum
  for the water's edge; change one and the other must follow.
- **Under water** (`W.under`) the floor is the land: nothing lies below `SEA`, the surface is `W.surf`, and there is no sea sheet
  and no mirror. What differs is in the light: `uUnder` in the shaders, `UNDER` in `lightOn`.
