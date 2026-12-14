# A painted world

A picture to leave open and look at now and then. It paints a small world in rough brush strokes: a sky, a sea, gentle land,
the trees and flowers of one region of the Earth, and the animals that live there. A slow eye drifts round it.

Every world comes from one number, its seed. The same seed always gives the same world: the same land, light, season, plants
and animals in the same places. A new seed gives another world.

## Running it

It needs a web server, because browsers do not load modules from a file.

```powershell
python tools/serve.py
```

Then open http://localhost:8765/ in a browser.

## Using it

Move the mouse to see the name of the world and the buttons; they go away again when the mouse rests.

| Key or action | What it does |
| --- | --- |
| N | A new world |
| W | Who lives here: the plants and animals of this world, with their scientific names |
| Space | Hold the eye still, or let it drift again |
| F | Full screen |
| Drag | Look round; the eye finds its own way back after a few seconds |

The seed is in the address after `#`, so a world can be kept or passed on as a link. The last world opens again next time.

## What there is

Nine regions: boreal lake country, temperate woodland, savanna, coral island, Mediterranean shore, desert shore, Arctic tundra,
the hills of Japan, and prairie. Each has its seasons, its own trees, shrubs, grasses and flowers, and its own animals: herds
that graze, birds in flight, waders in the shallows, swans and ducks on the water, whales and dolphins out at sea.
All of them are real species; `nature.js` is the list.

## The files

| File | What it holds |
| --- | --- |
| `index.html`, `main.js` | The page, the drifting eye, the keys |
| `world.js` | A world from a seed: land, light, season, where each plant and animal is |
| `nature.js` | The regions and their plants and animals |
| `brush.js` | The brush: every mark is one stroke, drawn by one shader |
| `paint.js` | Sky, land, water, light, and the picture as a whole |
| `flora.js`, `fauna.js` | How plants and animals are painted |
| `vendor/` | three.js and two fonts |
