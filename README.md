# First Life

A relaxing game about watching life evolve on a painted 3D planet.

**[Play the game](https://klaboukes.github.io/First-Life/game.html)**

You shape a young planet, then let it run while you get on with your day. Over the hours chemistry becomes cells, and cells become forests, swimmers and flyers. No two worlds turn out alike, and not every world gets as far as land, flight or minds.

## How to play

1. Set the starting conditions: sun, water, inner heat and tides.
2. Choose how long the story should take: 15 minutes, 1 hour, 4 hours or 8 hours.
3. Press Begin and look around.

| Action | Control |
| --- | --- |
| Look around | Drag |
| Have the painter work a place over again | Click it |
| Fly | W A S D (arrow keys move and turn) |
| Sink and rise | Q and E |
| Hurry | Shift |
| Meteor, eruption, solar storm | 1, 2, 3 or the buttons |
| Field notes (species, chronicle, tree of life) | N |
| Drifting camera on or off | F |
| Pause | Space |
| Hide the interface | H |

A meteor lands where you are looking. Every event draws a random strength, so the same button can be a local nuisance or a mass extinction, and which lineages suffer depends on their size, habitat, shells and the ozone layer.

The world keeps evolving while the tab is in the background and is saved in your browser, so you can close the page and continue later.

## What is in this repo

- [`game.html`](game.html): the game. Every mark on screen is a brush stroke, painted with three.js. It loads [`sim.js`](sim.js) (the simulation), [`brush.js`](brush.js) (the brush), [`paint.js`](paint.js) (the painter) and [`game.js`](game.js) (camera, interface, saving). No build step. It needs a browser with WebGL 2.
- [`index.html`](index.html): the 2D generative artwork the game grew out of, showing how life could arise from lifeless matter in seven stages. [View it here](https://klaboukes.github.io/First-Life/).
- [`studies.html`](studies.html), [`painter.html`](painter.html), [`easel.html`](easel.html): the look studies that led to the game's painting style.
- [`vendor/`](vendor/): three.js, and the MIT oil painter from patch.gg/blendi/oil-paint that one of the studies uses. Sources and licences are in [`vendor/README.md`](vendor/README.md).
- [`logo.svg`](logo.svg) and [`favicon.svg`](favicon.svg): the mark, a double helix written in two strokes of the brush, and its small variation for the browser tab. Both are written by [`tools/logo.js`](tools/logo.js) (`node tools/logo.js`).
- [`tools/harness.js`](tools/harness.js): an optional Node script that runs the game's simulation without a browser, for tuning. Run `node tools/harness.js sum` from the repo root.
- [`CLAUDE.md`](CLAUDE.md): notes on how the code is organized.

To run locally, serve the folder and open the address it prints (the game loads modules, so opening the file from disk does not work):

```
python tools/serve.py
```
