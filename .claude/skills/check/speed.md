# Check: Speed

The rule (`CLAUDE.md`): 30 frames a second on the owner's laptop, and the heaviest world under 25 ms a frame in Firefox at
the screen's size. The time is there to be spent on beauty; the roadmap shares it out ("The budget").

**In Firefox, the figure that counts.** With the server running, open `tools/bench.html?seeds=29,30,14` in Firefox
(`Start-Process firefox ...` on the server's port) and leave the window uncovered: each world paints on for 40 seconds, at
the window's full resolution, and the result comes into the window's title, which a script can read:

```powershell
(Get-Process firefox | Where-Object MainWindowTitle).MainWindowTitle
```

A Firefox window is seldom the whole screen: add `&mp=2.07` to measure at the pixels of a 1920x1080 screen whatever the window's size
(`mp=1.5` is the size the page had there before 2026-12-15, when it was held to 1.5 megapixels). Run one bench at a time, and nothing in
the pane meanwhile: they share the GPU. Each run opens a window of its own; the title of the one that ran last says `mp=` when it was given.

**A covered window.** Firefox on Windows stops painting a window that another one covers, and the bench then never ends. A profile whose `user.js` has
`user_pref("widget.windows.window_occlusion_tracking.enabled", false);` goes on painting when covered (start Firefox with `-no-remote -profile <folder> -new-instance`; steps 30 to 36 of the sweep ran all their benches so, in one
shared profile). The bench itself was left as it is (step 36). A window that is minimised still stops. A world may be asked for twice (`seeds=29,29`, since step 36): each page gets an address of its own.

**To compare two versions, add `&still=1`** (since step 28): the eye stays where the world begins, the same picture in every run (a `=` after the seed in the title says so). Left to itself the eye goes to its own
looks by its own dice (step 26), the picture after 40 seconds is another each time, and with it the frame: in step 28 one version gave the mangrove 5.4 and 9.8 ms in two runs. Take the versions in turn, a few runs
of each, and the old one again in the same hour. **One world to a window** (`seeds=29`, a fresh Firefox for each), or `&same=1`: the worlds after the first are opened in the same page, as the N key does
(a `+` after the seed). Several pages one after the other in one window cannot be trusted: in step 28 the second and third came out 2 to 4 ms dearer in some runs, for the old code too. Since 2026-12-17 the bench takes a page down before it opens the next (`gone`: its WebGL context given up, its frame replaced, so that no page is kept in the frame's history); one run then gave the savanna delta 6.8 ms as the first page and 6.8 as the fourth. One run only: until more agree, keep to one world to a window or `same=1` for a figure that counts. On 2026-12-17, still, one to a
window: the mangrove 29 10.2 ms, the palm shore 168 9.8, the savanna delta 30 6.8, the same to 0.1 ms from run to run. After step 36 (woods on land drawn in pieces, `CELLS` in `flora.js`): the mangrove 9.8 ms where it had 10.7 that hour, the savanna delta 6.8 for 7.1.

`&at=330` with `still=1` (since step 32) moves the eye that many seconds along its loop first, without painting, and holds it there (a `>330` after the seed): the cost of a frame at another place than the beginning. On reef 14 the dearest
place is at 330: 6.4 ms on 2026-12-17 before step 32, against 5.5 where the world begins.

`seeds=28:snow,29:mist` gives a world a sky (the heaviest weather: falling snow, mist, a night with its stars).
`done nv | 29 1921x880 7.9ms fps 120/8.3 88/33.3 47/25 32/33.3 | ...` is per world: the picture's size, the cost of a frame
with frames rendered back to back, then frames a second / the slowest 1% in ms with 0, 1, 2 and 3 frames more each refresh.
`nv` means Firefox runs on the NVIDIA GPU; anything else is a fault of the machine's settings, not of the page. The real cost
of a frame is about the one at which the frames a second fall: on 2026-12-14 the mangrove 10 ms, the savanna 6.
On 2026-12-15, after far trees kept a third of their strokes (step 24), back to back at `mp=2.07`: the mangrove 7.4 ms, the
savanna 5.1, the reef 4.3. To see a far tree as it was before, in the pane: the tree material's `uRank` (`RANKD` in `paint.js`)
with `x` and `y` set to 1e5 keeps every stroke.

**In the pane, to compare two versions.** Render frames back to back and wait once at the end. Never wait after each frame:
that adds idle time the page never has and gave 13 to 15 ms for a frame that costs 6 to 10.

```js
const d=PW.paint.debug,gl=d.renderer.getContext(),px=new Uint8Array(4);let t=PW.now;
const run=n=>{for(let i=0;i<n;i++){t+=1/30;PW.paint.render(t,1/30)}gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)};
run(200);const t0=performance.now();run(60);({ms:(performance.now()-t0)/60,size:[d.picture.width,d.picture.height]})
```

Warm up first (the 200 frames): the GPU lowers its clock when idle, and the first figure after a pause comes out up to half
again too high. Measure the two versions in turn, three times each, and take the middle. To see what a part costs, hide its
meshes just before each `renderer.render` (wrap it: `render()` sets `visible` again every frame) and take the difference.
Say that the pane was in the background if it was: the number is then a guide, not a fact.

Measure the heaviest kinds too, not an island alone: a mangrove wetland (seed 29: woods past the map on every side) and a reef (seed 14). On 2026-12-14, in one sitting at 1280x960, waiting after each frame (so compare these only with each other): island 8 ms, valley 9.5, reef 7.7, and the mangrove 13.5 before a world's plants were capped at 10000 (after it, 14% over the island). No world may have plants without end: `plant()` in `world.js` holds the cap, and `animals()` one for the animals (`MOST`). On 2026-12-14, with three and a half times the animals on the ground, old and new in one sitting: savanna delta 8.0 and 8.5 ms, mangrove 13.2 and 14.0, kelp 7.3 and 7.3.
