# Vendored libraries

Copied in as they are, so the pages run without a build step or a network fetch.

- `three/`: three.js 0.186.1, the `build/three.module.js` and `build/three.core.js` files from the npm package. MIT, see `three/LICENSE`.
- `oilpaint/`: the painter from "Oil paint" by @blendi on Patch (https://patch.gg/blendi/oil-paint), the `src/oilpaint` folder at commit 804c65f (release 1.1.3). MIT, copyright Patch, see `oilpaint/LICENSE`. Unchanged. Only the painter is here, not the demo's scenes, figure or art.

`painter.js` uses both. `easel.js` and the game (`brush.js`, `paint.js`) use only `three/`.
