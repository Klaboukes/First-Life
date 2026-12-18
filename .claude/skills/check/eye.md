# Check: Eye

The drifting eye is measured, not judged by eye. One whole loop takes 780 seconds; step it at 0.1 s and log where the eye is. `PW.drift(seconds, fps)` moves the eye without painting, so a whole loop takes a second:

```js
PW.free();PW.eye.pause=false;const p=[];
for(let i=0;i<7800;i++){PW.drift(.1,10);const c=PW.cam;p.push([c.x,c.y,c.z,c.yaw,c.pitch,c.y-Math.max(PW.paint.H(c.x,c.z),0)])}
```

From `p`: speed and acceleration from first and second differences, the turn from yaw and pitch. Measure more than one shape of world: an island, one whose land goes on past the map (a wetland has the most water's edges), a valley, one under water. What it measured on 2026-12-14 over ten shapes, the worst of each, and the most it may be:

| | Measured | At most |
| --- | --- | --- |
| Speed | 2.8 units/s | 5 |
| Acceleration | 0.7 units/s² | 6 |
| Pan | 0.7 °/s | 2 |
| Tilt | 1.0 °/s | 2 |
| Least height over the ground | 9 units | not under 6 |

Now and then the eye looks closer at a herd (`wander` in `main.js`): it goes there and the lens draws in, up to eight times. That turn is part of the measure, so log the lens too (`PW.eye.zoom`) and take the turn times the lens: through a long lens the picture slips that much faster. `PW.near.off=true` keeps the eye from looking closer, to measure the loop alone; animals do not walk during `PW.drift`. On 2026-12-14, over eight worlds on land, the worst of each:

| | Measured | At most |
| --- | --- | --- |
| Pan while it looks closer | 1.7 °/s | 2 |
| Tilt | 1.2 °/s | 2 |
| Turn times the lens | 5.4 °/s | 8 |
| Change of the pan | 1.6 °/s² (0.01 without) | 3, and no single step that stands out |
| The lens | 0.16 a second (16% larger each second) | 0.25 |

Under water it looks closer too, at fish that are near, slow enough to follow, and at least 45 px high through the lens: jellyfish, turtles, a sunfish, a wrasse. Fish only swim while the picture is painted, so there measure with `PW.run(.1, 10)` in place of `PW.drift`, in one call without a pause (200 seconds take about 20): between two calls the page paints frames of its own, and those showed as 7 to 17 units/s² that were not there. Over 200 seconds each in a reef, a kelp forest, a bank and the deep, and on land with the animals walking: pan 1.7 °/s, tilt 0.9, turn times the lens 5.6, change of the pan 0.4, the lens 0.15.

Speed and acceleration of the eye were the same with and without. Letting go of a herd with one small last step of the head (0.09°) measured as 6 to 10 °/s²: the way back now runs out to nothing. It looked closer for 50 to 190 of 900 seconds; not at all in a mangrove wetland and on a small island, where no herd stood within reach and clear of trees.

Since 2026-12-15 (step 8) it picks a herd it will see well from where it will be while it looks, may turn its head to the side and a little behind on land (slower the wider), and lets go once the animals walk into grass. Count the looks over one whole loop from the seed's start (`PW.drift`, a rising edge of `PW.near.on`) on 20 seeds of land: each should look closer at least once (1, 2, 3, 4, 6, 7, 8, 9, 11, 12, 13, 15, 16, 17, 18, 19, 20, 29, 30, 34 all did: 1 to 5 a loop, pan 1.6 °/s, tilt 1.3, turn times the lens 6.0, change of the pan 0.35, the lens 0.15). `PW.near.why` says why the last look ended (time, off, near, far, hid: trees in the way for six seconds, grass); `PW.seeing` has tests for what stands in the way (`hidden`, `through`, `clear`, `spot`). (Until 2026-12-17 it looked from its loop, by `closer`; that went with the river crossing, and the figures above are from then.)

`tools/closer.mjs` measures the closer looks in node with the animals moving, nothing painted: `node --import ./tools/headless.mjs tools/closer.mjs 8 30 113 14 secs=900` gives for each world
the looks, the lens, and the worst of each figure of the table above with the second it happened at. Since 2026-12-16 (step 25) the animals walk at their true pace, twice as fast as
before: the lens goes by how fast a herd moves (`spd` in `herds`, `fauna.js`), and once a look has ended the place the eye looked at no longer chases the animals (before that mend a
herd that walked off pulled the head after it at 4.4 °/s). On 2026-12-17 over 8, 30, 113, 11, 36, 34, 14, 5 and 48: pan 1.9 °/s, tilt 1.1, turn times the lens 6.0, change of
the pan 1.2, the lens 0.16; 2 to 7 looks in 900 seconds. Runs differ a little from one to the next (the head's own dice): take a few. After a change to how fast a kind goes, also
`tools/paces.mjs` (the `kind` skill) and `tools/visits.mjs` below: a bird that flies faster leaves the eye fewer places to wait for it.

**Since 2026-12-17 (step 26) the eye leaves its loop for its own looks** (`wander` in `main.js`; `fancy`, `OWN` and the tests `tight`, `legs`, `veiled` in `visit.js`; `CALM` in `eye.js`). A look is a visit with `PW.visit.own` set: `PW.near.on` is 1 from the moment it leaves until the lens opens,
`PW.near.G` the group, `PW.near.why` why it ended (time; hid: the animal went behind something; mates: one of its herd did, and the lens could not keep it out; fast: it walked off faster than the head follows; late: 90 seconds without the
lens in; off), `PW.eye.zoom` the lens, `PW.eye.calm` true until it is all the way back. `PW.near.off=true` keeps it on its loop, as before; so does `OWN.roam = 0`. The limits are the loop's own (the tables above), there and back.
`tools/closer.mjs` lists each look (when, the kind, how long, the lens, how far from where it left the loop, why it ended) and gives the fewest looks and kinds in any 400 seconds; `roam=90` or `every=40,80` after the seeds tries a value of
`OWN`. On 2026-12-17 over 20 worlds, 1200 seconds each: 3 to 10 looks with the lens in (7.5 on the average; 0 to 4 before), two or more in every 400 seconds in 11 of the 20, speed 3.67, acceleration 1.48, pan 1.87, tilt 1.70, turn
times the lens 6.98, change of the pan 2.05, the lens 0.15. Two runs differ (the eye's dice, and a search that is cut in slices by the clock): take the whole set, not one world. Test with keys, Space, a click and N in the middle of a look.

Whether grass or trees hide the animals looked at: `tools/hidden.js` does what follows, in the pane: `const H=await import('/tools/hidden.js'); H.drive(30,10)` drives a world through ten looks, and `H.state` has for each look the animals in the picture 2, 8 and 14 seconds after the lens is in, with the share of each that is hidden (`over`: how many over a quarter). The pane must be kept awake by a script that waits on it (`await` the promise for half a minute at a time): left alone a hidden pane stands still. On 2026-12-17, two runs of ten looks each: savanna 30, 5 of 47 views over a quarter and 0 of 42; prairie 8, 0 of 44 and 4 of 37; reef 14, 0 of 139 and 1 of 148. By hand: at a look with `PW.near.c` over .9 (or `PW.visit.own` and `PW.visit.ph==='look'`), render the picture four times (the frame as it is, without the plant meshes, render orders 7, 7.5 and 4.5, and that without the animal bodies too, orders 7.2, 7.25 and 7.3), read each as half floats as in the picture scan, and for each animal of `PW.herds(PW.near.G,PW.near.mem)[0].mem` take its rows on the picture: a pixel is the animal where the picture without plants differs from that without animals too (by .06 or more, the three colours summed); it shows where the frame as it is lies within half of that from the picture without plants. A row is hidden when less than half of its pixels show; water and ground do not count. Drive it with `PW.run(.5, 10)` so that the animals walk. On 2026-12-15, ten looks each: prairie 8, none of 33 views hidden over a quarter; savanna 30, one gazelle in one look of ten hidden 47 to 71% (it walked into grass taller than itself), the rest under a quarter.

Under water the eye keeps close over the floor on purpose (3 units at the least) and stays 3.5 or more under the surface.

A jump in acceleration is a fault even when the speed is low: it is a sudden start. (Height that followed the ground by a plain ease gave 34 units/s²; the damped spring in `ride` (`eye.js`) cured it. A wood that began at once at the water's edge gave 4 units/s² in a wetland; it comes in softly now.)

## Steered

Since 2026-12-17 the eye is taken over where it is (`eye.hand`, `take` in `eye.js`): with its height, and with its lens (`mine` in `visit.js`), also in the middle of a closer look. It flies where it looks, E and Q go straight up and
down, the wheel is the lens (`wheel` in `visit.js`; past the widest lens it draws the eye back and up, `eye.roll`), and only the ground, the water, corals and trunks hold it (`NEAR`, `least`). `node --import ./tools/headless.mjs tools/steered.mjs 8 30 14 15 113` measures that: the takeover, flying
level, straight down, random keys with the wheel, and the way back. Over 8, 15, 4, 29, 17, 14, 45, 5, 20, 34, 113: speed 7.4, acceleration 3.9 (back 1.7), least height 0.38, the last stop over the ground (`eye.hard`) never needed. Since 2026-12-18 a steered eye answers on quicker springs (`TAUPH` .5, `TAUGH` .3, the owner found it sluggish): over 8, 14, 15, 30, 113 acceleration with random keys up to 10.1, back 4.9 (that is it braking as the keys are let go; the way back itself is as calm as before);
the height goes on from where it was, and the lens draws in by some 8% at the most, where it was still drawing in. The table below is from before: of it the heights over the ground and the trees, the distance to a kelp's blades and the lens that opens no longer hold
for a steered eye.

W, A, S, D move the eye off its loop and the arrow keys turn its head (`eye.js`); thirty seconds after the last key (`HOLD`) it goes back. Steer it by real keys, so that
the keys are tested with it, and log it as above, at 30 and at 60 frames a second; `PW.near.off=true` keeps closer looks out of it:

```js
const key=(on,c)=>dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code:c,key:'x'})),p=[],fps=30;PW.free();PW.near.off=true;
const log=s=>{for(let i=0;i<s*fps;i++){PW.drift(1/fps,fps);const c=PW.cam;p.push([c.x,c.y,c.z,c.yaw,c.pitch])}};
key(1,'KeyW');log(20);key(1,'ArrowRight');log(5);key(0,'ArrowRight');key(0,'KeyW');for(let i=0;i<30;i++){key(i%2<1,'KeyW');log(1.25)}key(0,'KeyW');log(90)   /* the last 90 s: rest, the way back, the loop */
```

Do that all in one call: between two calls the page paints frames of its own. `PW.eye.free` is true while it is off its loop, `PW.eye.over` until its height is the loop's
again, `PW.eye.goal={x,z}` sends it to a place by itself. `eye.js` and `world.js` run in node too (`enter(W)`, then `ride(dt)` and `head(dt,0,0,1)`), which is quick enough for random keys in
many worlds. What to try: a key hammered, at every pace (a press every 1.25 s is the worst), opposite keys, keys held through a turn, several together, uneven frames (1/60 to 1/10 s), a key
in the middle of a closer look and as the head turns to one. Where: a valley's wall, the edge of reach, between kelps, over a tree alone. Measured on 2026-12-15, random keys
in 20 worlds on land and 13 under water, the worst of each, and the most it may be:

| | Steered | On the way back | At most |
| --- | --- | --- | --- |
| Speed, up and down counted with it | 7.9 units/s (4.6 under water) | 5.3 | 8 |
| Acceleration (uneven frames) | 4.4 units/s² (4.9) | 1.8 (2.4) | 6 |
| Its change from one frame to the next, at 30 a second | 0.35 | 0.12 | no step that stands out |
| Pan, and its change | 20 °/s, 25 °/s² | 6.3, 5.0 (8.6 until step 21) | |
| Height over the ground; over a tree near it | 9.8 units; 3.8 | 9.9; 4.5 | not under 6; not under 2 |
| Beside a kelp's blades | 0.1 units | 0.3 | not under 0 |
| Pressing W in a look at 7 times: the lens | 0.22 a second | | 0.25 |

(The loop itself still goes through a kelp now and then, as before.) Does it keep its pace while it paints what it comes to: `tools/bench.html?seeds=168,29,30,14&steer=1&mp=2.07` in Firefox gives, for
each world, drifting and then steered at full speed: frames a second / the middle / slowest 1% / longest time between two frames, in ms. On 2026-12-15
all four gave 30.0 / 33 / 33 / 42 both ways: no frame was late that was not late in drifting too. `tools/bench.html` needs an uncovered window for it.

## Sent to a name

A click on a name in a list sends the eye to one of that kind (`visit.js`). `tools/visits.mjs` clicks every name of the worlds it is given, in node, with the page itself but nothing that
draws (`tools/headless.mjs`); its head says how it is used and what it prints:

```bash
node --import ./tools/headless.mjs tools/visits.mjs 8 30 14 5 127:biome=alpine/season=summer/layout=valley bad=1
```

A world takes some 40 seconds and one core; run worlds side by side in processes of their own. What it must give: every name with a line at 60 px or more on a screen 768 high (an animal: as its strokes
are really painted, its middle in the picture, for three seconds at the least), and the limits of a steered eye on the way there and back. Two worlds of every region and season (70), on 2026-12-15, the worst of each:

| | There | On the way back | At most |
| --- | --- | --- | --- |
| Speed, up and down counted with it | 7.9 units/s | 5.6 | 8 |
| Acceleration | 3.8 units/s² | 2.1 | 6 |
| Its change from one frame to the next, at 30 a second (at 10) | 0.20 (0.65) | 0.11 (0.39) | no step that stands out |
| The turn; times the lens | 7.1 °/s; 7.5 | 6.4; 6.8 | 8 |
| The lens | 0.20 a second | 0.20 | 0.25 |
| From the click until it first stands at 60 px | plants 20 s (nine of ten within 35), animals 36 (62), the longest 181 | back on the loop after some 60 to 85 s in all | |

A click on the name the eye is looking at takes it on to another of that kind (step 36: another group, another plant, or another animal of a herd that stands; a school, a flock or a pod that is the only one keeps the eye, which then stays longer). It goes the same way as a click on another name during a look; on the savanna 30 and the reef 14, every name clicked twice: 45 of 47 went on, none lost its link, speed 7.4, acceleration 1.7, turn 7.1, lens 0.20 at the most.

Of 1677 names 1654 could be clicked; 23 not: birds in the air, all but two of them. Of the 1654, two found nothing when they were clicked and one (an ibis far off) came to 55 px; seven reached 60 px for two to three
and a half seconds only (birds, whales). A name may stand for two kinds (lesser flamingo, white stork, fin whale: on the ground or in the water, and in the air or the deep). Whatever is changed here: look for a value that is not a
number after hundreds of visits with keys pressed in between; the eye never finds its way back from one.

In the pane, `PW.send('Moose')` is a click on that name and `PW.visit` the state of it (`ph`: go, look, out, stay; `p`: the plan; `f`: how high the thing stands, as a share of the picture;
`zoom`; `why` it ended); `PW.names()` the two lists, each name with `go`. Then look at it: is it the thing itself that one sees, at a height that shows its side, with nothing across it. Through a
lens of five times and more, small things in the shadow of a tree showed the stroke of that shadow as a cloth over them; a fish is thin from before, a bird from the side of its wing.
`PW.live(seconds, fps)` moves eye and animals without painting. The keys, the mouse and Space in the middle of it: another name on the way and in the look; W on the way and in the look; Space on the way (it stops; again: it goes on), before the
click (it goes there and is held there) and in the look (it stays as long as it is held); a drag and an arrow on the way and in the look (the head comes back after two and a half seconds); N; a click in a closer look.
`tools/bench.html?visit=1` in Firefox gives the cost of a frame with the lens in at five names of each world, and how the page keeps its pace on the way to one:
in 168, 29, 8 and 14 at the pixels of a 1920x1080 screen a frame cost 9.2, 10.2, 8.0 and 6.6 ms drifting and 3.1 to 14.1 with the lens in (the dearest: ferns
and a flock of pelicans in 168; the limit is 25), and the page kept 30.0 frames a second, the longest time between two 42 to 49 ms, the same drifting and sent. (The title of a window is cut off after some 250 letters: two worlds at a time.)

Since 2026-12-18 the kinds that mass (sardines, mackerel, fusiliers, anthias, chromis, blacksmith) swim in schools of 500 to 2500, and an underwater world holds 4500 fish on the average (9000 at the most: `MOSTSEA`; 800 to 1700 before). Two things pay for it: a fish in a
school of more than 500 gets its masses and fins only once few enough fit in the picture (`crowded` in `fishes.js`: a dozen strokes each for a whole school in view gave 44 ms a frame in the pane), and a school whose fish are under a pixel long is neither moved nor painted (`FAINT` in `fauna.js`: in
a reef the eye sees 327 units, the whole map). After a change to how many fish there are or to either rule: `tools/bench.html?seeds=75,58&visit=1&mp=2.07&names=fusilier,sardine,blacksmith` (`names`: the eye is sent to those, a part of a name will do). On 2026-12-18 the reef 75
(9087 fish) 13.3 ms drifting and 9.9 beside its fusiliers, the kelp 58 11.8, 4.9 beside the sardines and 8.1 at the blacksmiths, the kelp 40 8.3 and 9.9; all kept 30.0 / 33 / 33 / 42.
