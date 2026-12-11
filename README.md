# First Life

A relaxing game about watching life evolve on a painted 3D planet.

**[Play the game](https://klaboukes.github.io/First-Life/)**

You shape a young planet, then let it run while you get on with your day. Over the hours chemistry becomes cells, and cells become forests, swimmers and flyers. No two worlds turn out alike: each has land of its own shape (one continent, scattered islands, two lands with a strait, a ring round an inland sea, a long winding coast), its own cast of living kinds and its own colour of leaf, and not every world gets as far as land, flight or minds. The land changes as well: lava runs down to the sea, waves wear the shores, and once or twice a story an island rises from the water, black and bare, and turns green. The light goes along with your day: a clear morning when the story begins, a low red sun when it ends.

## How to play

1. Set the starting conditions: sun, water, inner heat and tides. Or press Shuffle: it rolls a whole planet, which may be an ocean world or a hot one of broad continents, and the sliders show what it rolled.
2. Choose how long the story should take: 15 minutes, 1 hour, 4 hours or 8 hours.
3. Press Begin and look around.

| Action | Control |
| --- | --- |
| Look around | Drag |
| Go nearer, or back off | The wheel, toward what the pointer is on (a pinch on a touch screen); toward the sea it takes you under |
| Slide over the land | Drag with the right button (two fingers) |
| Ask what something alive is | Click it (tap it): a small card says what it is, and shows its line in the tree of life or follows it |
| Fly to a place | Double click it (tap it twice) |
| Fly | W A S D (arrow keys move and turn): slow among the plants, brisk high up |
| Sink and rise | Q and E, also through the surface of the sea |
| Hurry | Shift |
| Meteor, eruption, solar storm | 1, 2, 3 or the painted signs at the top, which show while the mouse moves (point at a sign and its word comes up) |
| Field notes (species, chronicle, tree of life) | N |
| Drifting camera on or off | F |
| Pause | Space |
| Hide the interface | H |

Fly low and the ground between the trees is alive too: crusts, mosses, creepers, grasses and little flowers of whatever lives there, reeds along the shore and weed on the bed of the shallows. Round the land lie wide shallows with lagoons and banks of sand, and in most worlds reefs that build up there over the hours; a reef whose builders die out stays, and goes pale.

Nothing you do moves the picture with a jerk: it comes along softly and glides on a little. Let go, and after 22 seconds the camera drifts on by itself, beginning with what you were looking at.

Left alone, the camera drifts like somebody in no hurry: in a story of four or eight hours it stays with one view for a couple of minutes. It watches the life of the sea from just over the water, and goes under for a while about twice an hour.

A meteor lands where you are looking. Every event draws a random strength, so the same button can be a local nuisance or a mass extinction, and which lineages suffer depends on their size, habitat, shells and the ozone layer.

A story has an end. Its last hour is calm: nature sends only small events. When the time is up the camera goes to a last panorama and one caption says how far this world came; after that the world stands still, while the picture goes on moving.

A world whose story is told makes way for a new one: open the page again and a new planet is being painted, with a new number, rolled as Shuffle rolls it, its story as long as the last. A page that stays open overnight does the same when you first move the mouse the next day. The world that was told is kept: "Yesterday's world" in the More menu shows it once more, as it was left, and "Back to today" returns.

Of every world whose story you have seen to the end a page stays in the album (a tab of the field notes, and in the More menu): a small painting, its number, and what became of it. The last 24 are kept, and any of them can be begun again.

The world goes on while its tab is behind your other work. Close the page, or let the computer sleep, and it waits for you: it is saved in your browser and opens where you left it.

## What is in this repo

- [`index.html`](index.html): the game. Every mark on screen is a brush stroke, painted with three.js. It loads [`sim.js`](sim.js) (the simulation), [`brush.js`](brush.js) (the brush), [`paint.js`](paint.js) (the painter), [`story.js`](story.js) (which news goes on the picture, and the sentence that closes a story) and [`game.js`](game.js) (camera, interface, saving); how the interface looks is in [`hand/`](hand/). No build step. It needs a browser with WebGL 2.
- [`ROADMAP.md`](ROADMAP.md): what is to come.
- [`ARCHITECTURE.md`](ARCHITECTURE.md): how the code works.
- [`vendor/`](vendor/): three.js and the two faces of the interface, see [`vendor/README.md`](vendor/README.md).
- [`logo.svg`](logo.svg) and [`favicon.svg`](favicon.svg): the mark, a young plant in three strokes of the brush. Both are written by [`tools/logo.js`](tools/logo.js).
- [`tools/`](tools/): the development server, and scripts that measure the simulation (`node tools/harness.js sum`) and the camera.
- [`CLAUDE.md`](CLAUDE.md), [`docs/`](docs/) and [`.claude/`](.claude/): notes and instructions for working on it with Claude.

To run locally, serve the folder and open the address it prints (the game loads modules, so opening the file from disk does not work):

```
python tools/serve.py
```

## Thanks

The look grew from ["Oil paint"](https://patch.gg/blendi/oil-paint) by Blendi Byl: a three.js scene painted as brush strokes pinned in the world, not a filter laid over a rendered picture. An early study of this game ran on that painter (MIT); the brush here was then written from scratch for a planet that paints itself.
