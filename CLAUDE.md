# A painted world

A seeded, procedurally painted world to watch: rough brush strokes, real plants and animals of one region of the Earth, a slow
drifting eye. No game, no story, no simulation. See `README.md` for what it does and which file holds what.

## What matters

- It is for relaxing viewing. Nothing may flash, pop, flicker or jolt; movement is slow.
- It must read as a painting: marks are brush strokes, not models. Plants and animals are a handful of strokes each.
- A seed fixes the world: land, light, season, species and their places come from `world.js` alone. Painting uses its own dice
  and never changes the world object.
- Plants and animals are real species with their scientific names (`nature.js`).
- Light on the machine: 30 frames a second, no build step, plain ES modules, three.js from `vendor/`.

## Running and checking

- `python tools/serve.py` serves the folder without caching (port 8765, or `PORT`).
- `node --check <file>` after an edit; there is no test suite.
- In the browser, `window.PW` helps to look at a world: `PW.look(x,y,z,yaw,pitch,fov)` fixes the eye and `PW.free()` lets it
  drift again, `PW.run(seconds,fps)` runs frames by hand (a page in the background gets about one frame a second),
  `PW.census()` lists the animal groups and where they are, `PW.another()` opens a new world.
- A world is chosen with the address: `/#41` opens seed 41. After changing the hash, reload the page.
- Judge changes by eye, in motion, in several regions and seasons; a still picture of one world proves little.
