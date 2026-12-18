---
name: check
description: Test a change to the painted world - run the checks that fit what was touched (same seed same world, the picture, the drifting eye, a click on a name, speed, the page) and say plainly what was measured and what was not. Use after changing world.js, nature.js, brush.js, paint.js, flora.js, fauna.js, main.js, eye.js, visit.js or index.html and before showing or landing it, and when the owner says "/check", "test it", "does it still work", "is it still calm", "measure it", "controleer het".
argument-hint: "[nothing for what was changed | world | picture | eye | speed | page | all]"
---

# Check

There is no test suite. These are the measures that have caught real faults. Run the ones that fit what was touched; with `all`, every one.

| Touched | Run |
| --- | --- |
| `world.js`, `nature.js` | World, Picture |
| `brush.js`, `paint.js`, `flora.js`, `trees.js`, `shrubs.js`, `herbs.js`, `sward.js`, `seabed.js`, `fauna.js` and the animals' files | Picture, Speed |
| The sky or the light (`skyOf` in `world.js`, `LOOKS`, `setLight`), or the colours a family is painted with | Picture with its Skies, Speed |
| `main.js`, `eye.js` | Eye, Page |
| `visit.js`, `sight.js`, or how any animal moves (`PW.census`, `way`, `path`, `bout`) | Eye: Sent to a name |
| `index.html`, `ui.js` | Page |

Always first: `node --check` on every `.js` file under `src/` (`git ls-files "src/*.js"`).

## The browser

Use the preview pane (`.claude/launch.json`, server `painted-world`). If this session is not on screen the pane paints about one frame a second, so drive it by hand in the page's console:

- `PW.run(seconds, fps)` paints that much time at once. Run 40 seconds or so before judging a picture: the world paints itself on, and the animals come last.
- `PW.look(x, y, z, yaw, pitch, fov)` fixes the eye, `PW.free()` lets it drift again. `PW.census()` says where the animals are.
- A world is `/#<seed>`; set `location.hash`, then `location.reload()`.
- `PW.another(seed, {biome, layout, season, sky})` opens that seed as another kind of world, for looking at one kind without hunting
  for a seed: `PW.another(7, {biome:'reef', layout:'bank'})`. Follow it with `PW.run(3)`: the canvas goes bare first.
- `PW.sky('night')` opens the world on the easel again under that sky (`SKIES` in `world.js`; `'night:half'` also names the moon), and
  `?sky=mist` in the address gives it to every world of the visit. Neither shows on the page. The land, the plants, the animals and the eye's
  loop stay the seed's: only the light, the sun's bearing and the weather change.
- A call that runs longer than half a minute fails with "Internal error": keep each `PW.run` to 20 seconds or so.
- After a `PW.run`, wait two or three seconds before a screenshot, so that the pane shows the last frame.
- No errors in the console, at any point.

## World

The same seed must give the same world twice, and worlds must differ.

```bash
node --input-type=module -e "
import('./src/world/world.js').then(m=>{const seen=new Set();
for(const s of [1,2,3,5,17,20,23,27,41,112]){const a=m.makeWorld(s),b=m.makeWorld(s);
 if(a.biome!==b.biome||a.plants.length!==b.plants.length||a.groups.length!==b.groups.length||a.plants[0].x!==b.plants[0].x)throw new Error('seed '+s+' is not fixed');
 seen.add(a.biome+'/'+a.season);console.log(s,a.biome,a.season,a.layout,'plants',a.plants.length,'groups',a.groups.length)}
console.log(seen.size,'different region and season pairs in 10 seeds')})"
```

Over 300 seeds every region and every shape (`LAYOUTS`) should turn up. Seeds for the kinds of world, as of 2026-12-14: island 3,
bay 20, hills 2 and 118, plain 8 and 23, coast 34, delta 30 and 70, river 223 and 113, wetland 29, valley 15 and 4, reef 14, coral bank 10,
kelp 5 and 40, the deep 48.

After a change to where groups stand, count how many herds of grazers stand where the ground is grown (`grownAt` in `world.js`, 0.5 or
more over half of a herd's circle) over 100 land worlds: 94.5% on 2026-12-15 (step 9), 84.1% before. `PW.census.grown()` counts it for the
animals as they walk.

The world picks where on its loop the eye begins (`begin` in `world.js`): change where plants or groups stand, how the eye goes or what the
picture holds, and the beginnings change with it. Look at a dozen as the page begins: open a seed, `PW.run(14, 18)`, a screenshot; then 20
seconds on, for a crown or a kelp against the lens. `PW.census.seen` at that moment (below) gives the animals in the picture: on 2026-12-15,
over the first 35 worlds on land and 15 under water, one at 24 px or more in 37 of the 50 (18 when the eye began anywhere), and none at
all in the coral islands 6 and 9. `makeWorld` took 95 ms on the average in node, 84 without the choice.

Since 2026-12-17 a world opens high or low (`dips` in `world.js`, `W.eye.dip`; `?view=low`, `makeWorld(seed,{view:'high'})` and `view=` in `tools/bench.html` ask for one), and the eye comes down over open land now and then.
After a change to `dips` or `DIP`: the beginnings (next), `tools/closer.mjs` (a pace that does not match where it joins the loop showed as 3 to 5 units/s²), and a look at low openings in a few regions. `1:view=low` after it opens world 1 low.

`tools/begins.mjs` is that measure in node: `node --import ./tools/headless.mjs tools/begins.mjs` gives, for the first 35 worlds on land and 15 under water twelve seconds after the opening, the plants near by, the largest group in
view, the water and the sky, and how many meet all of it (50 of 50 on 2026-12-17; `loop=1` is every world from its loop: 48). Since step 26 a world whose loop shows no animal on the ground at 10 px begins beside a herd, off
its loop (`first` in `world.js`, `W.eye.first`; 24 of 300 seeds): after a change to `begin`, `first` or where groups stand, count them again, and look at some as they open.

After a change to the land, also give the share of ground steeper than 20 degrees, for each shape: the owner wants gentle land.
Measured on 2026-12-14 over 160 seeds: plain 0.1%, hills 0.5%, island 1.0%, delta 1.0%, wetland 1.5%, bay 2.3%, coast 2.4%,
river 3.0%, lakes 4.7%, archipelago 9.1%. The valley has 58%: its mountains, which is what it is for.

## Picture

Look at several regions and seasons, not one: a drift view and one close view of a wood and of a herd. Seeds that give each region are in the output of the World check. After a change to the brush or the light, look at one world under water too, at a valley in winter (the brightest picture: its scan gave 3.1), and at the skies (below): a night and a grey day show what a day hides.

After a change to how an animal is painted, look at it the way the eye does when it looks closer: through a long lens, from where the eye goes. The detail an animal gets goes by how large it stands on the picture, lens included. Let the eye find a herd itself and paint that moment:

```js
for(let i=0;i<15000;i++){PW.drift(.2,5);if(PW.visit.own&&PW.visit.ph==='look'&&PW.visit.zoom>.9*PW.visit.p.Z)break}
PW.run(3,10);PW.near.G&&PW.near.G.d.name   // then take a screenshot
```

Add `&&PW.near.G.d.name.includes('zebra')` to wait for one kind. `PW.look(x, y, z, yaw, pitch, 8)` sets any view by hand; `PW.census()` gives the place of the first animal of each group on the ground. Look at fish from the side, and once head-on.

To see four-legged kinds side by side, whatever lives in this world: `PW.census.parade(['bison','reddeer','zebra'], x, z, {walk, graze, sit, live, rad, gap})` stands the named kinds (keys of `FAUNA`) nose to tail along x in place of the world's animals, and returns them; `walk` sets them walking straight on, `live` lets each rest, graze and walk about within `rad`, `sit` sits those up that do (hares, the marmot, monkeys). `tools/sheet.js` puts such a row on labelled sheets (the `kind` skill, section 2). It takes waders too (`waders.js`); with `wet:true` each wader is moved a little along z, or on along x, until it stands in shallow water (a sixth of its size deep). Birds on the water (`swimmers.js`) are always moved so, until they float where their kind may swim; `male:false` shows the ducks' plumage, not the drakes'. With `walk` and `v` a four-legged kind goes straight on at that pace (9: a gallop); `PW.chase=cam=>{...}` keeps the eye beside it from frame to frame. Turtles, rays and jellyfish (`gliders.js`) hang at a depth, `up` over the floor, and swim or pulse where they are (`walk`: rays and turtles swim straight on). Fish (`fishes.js`, the kinds whose form is `school`) hang at a depth too and swim where they are; `h:Math.PI/2` turns them to face an eye at +z, for head-on. Birds in the air (`fliers.js`, flocks and soarers) hold still in a row `up` over the ground (20), facing `h`, their wings going as they do; with `walk` they fly one behind the other round a circle about (x, z), `rad` wide, at `v` (6 m/s); `n` of a kind flies as a flock in its shape. `PW.census.air()` gives the groups in the air of a world, and `fly(G, G.d, t)` from `fliers.js` puts each bird where it is at time t, for measuring their calm without painting. Pick ground with short grass (a tundra plain in summer) or the legs are hidden. A reload brings the world's own animals back. For plants, `PW.lineup(['oak','birch','spruce'], x, z, {season, a, gap})` (`flora.js`) stands the named kinds (keys of `FLORA`) in a row in place of the world's plants, `a` the way the row runs; look from the side the sun is on. Low plants (keys of `LOW`: grasses, reeds, flowers, cushions) stand as patches of `n` (7), `gap` 1.3 is close enough; from 6 units with the eye's own lens they are as large as through the long lens, and nothing else grows meanwhile. `PW.lineup([])` or a reload brings the world's own back.

After a change to how many animals there are or where they live, count how many stand in the picture, over a whole loop of the eye. `PW.census.seen` holds, for the last frame painted: birds and fish at 8 px or more (on a screen 768 high), those at 24 px or more, then the same two for the animals of the ground and the water.
(Until step 18, 2026-12-15, the four-legged animals were left out of it since they got their own file: counts of the ground from before then are too low.)

```js
PW.free();PW.eye.pause=false;const f=PW.census.seen,t0=PW.now,s=[0,0,0,0];
for(let i=0;i<78;i++){PW.drift(10,10);PW.paint.render(t0+i*10,.1);for(let k=0;k<4;k++)s[k]+=f[k]}
s.map(v=>(v/78).toFixed(1))
```

These numbers are from before the animals were set to their true size, later that day: fish were painted two to five times their size till then, and a reef that had 77 at 8 px and 12 at 24 px has 18 and 4 now. On 2026-12-14, at 8 px, air and ground together: 14 (a coral island, seed 3) to 93 (a savanna delta, seed 30) on land, 40 to 110 under water; at 24 px, 2 to 15. Before the groups were put where the eye comes it was 4 to 26, and 0.2 to 6. An animal of 8 px is a speck: what counts for the eye is the 24 px number, and a herd more than 150 away adds nothing to it.

Then scan the picture for runaway values. The glow turns one over-bright pixel into a pale blob, and a negative one into a dark box. Nothing in the picture should be above 4, and nothing below zero: `neg` and `over` must both be 0. It measured 2.7 at the most. The mirror image is scanned too (not under water, where there is none): the water spreads a bad pixel of it into boxes.

A bad pixel is rare, one view in twenty or less, so scan many views: this goes along the eye's loop, 20 stops and four ways to look at each, in ten seconds. Do it in three kinds of world.

```js
const d=PW.paint.debug,bufs={},out={views:0,neg:0,over:0,max:0,min:0,bad:[]};
const hf=v=>{const e=(v>>10)&31,f=v&1023;return e===0?2**-14*(f/1024):e===31?1e9:2**(e-15)*(1+f/1024)};
/* a half float has its sign in the top bit: mask it off and -1.9 reads as 1.9. Alpha (every fourth) is not paint. Below zero counts from 0.01: less is rounding */
function scan(rt,name,view){const w=rt.width,h=rt.height,n=w*h*4,buf=bufs[n]||(bufs[n]=new Uint16Array(n));d.renderer.readRenderTargetPixels(rt,0,0,w,h,buf);
 for(let i=0;i<n;i++){if((i&3)===3)continue;const b=buf[i],m=b&0x7fff;if(m<0x211F)continue;const v=hf(m);
  if(b&0x8000){if(v>.01){out.neg++;if(-v<out.min)out.min=-v;if(out.bad.length<8){const p=i>>2;out.bad.push({in:name,x:p%w,y:p/w|0,rgb:[0,1,2].map(k=>{const q=buf[p*4+k];return+((q&0x8000?-1:1)*hf(q&0x7fff)).toFixed(3)}),view})}}}
  else{if(v>4)out.over++;if(v>out.max)out.max=v}}}
PW.near.off=true;for(let s=0;s<20;s++){PW.free();PW.drift(25,5);const c={...PW.cam};for(const yaw of [0,1.5,3,4.5]){const view=[c.x,c.y,c.z,yaw,-.2,50];PW.look(...view);PW.paint.render(PW.now,0);
 scan(d.picture,'picture',view);if(!PW.W.under)scan(d.mirror,'mirror',view);out.views++}}
PW.free();PW.near.off=false;out
```

`bad` holds the first of them: which buffer, the pixel (counted from the bottom left), its colour, and the view to give to `PW.look` to see it again. The picture buffer holds half floats: read it into a `Uint16Array` as above, a `Float32Array` comes back as zeros.

To find which layer a bad pixel comes from: for a layer of strokes, set its mesh's `geometry.instanceCount` to 0 and scan again (`mesh.visible` is set again every frame and proves nothing; a layer that is filled again every frame, like the animals, gets its count back). The flat ground, the sea sheet and the sky dome are not strokes and are missed that way. Paint one mesh alone instead, after a whole frame has set the light:

```js
const m=d.scene.children.find(m=>m.renderOrder===3&&!m.geometry.isInstancedBufferGeometry);   /* the flat ground; the dome has order 0, the sea sheet 5 */
PW.paint.render(PW.now,0);m.layers.enable(1);d.camera.layers.set(1);d.renderer.setRenderTarget(d.picture);d.renderer.clear();d.renderer.render(d.scene,d.camera);
d.renderer.setRenderTarget(null);d.camera.layers.set(0);m.layers.disable(1);scan(d.picture,'ground alone',0);out
```

What it found on 2026-12-14: the colour of the flat ground under the strokes was carried on past the edge of its triangles (a pixel is shaded at its middle, also where a triangle covers only a corner of it), and came out negative past a sliver of far ground with one corner in the sun and one in the shade. Strokes and water hid most of them: alone, the ground had them in 6 views of 120 in a savanna delta (down to -1.6), the whole picture in 3, the mirror image in 2; a mangrove wetland and a valley in winter had them too. `centroid` on that colour cured it. Any colour that a shader takes from the corners of a triangle and that differs between them needs the same; the strokes carry theirs `flat`, one colour to a stroke.

### On a phone

A phone has three pixels of the screen to one of the page and the picture has one and a half, so it is stretched to twice its size and every pixel of it is seen. There the brush paints finer
(`FINE`: `fine` in `brush.js`, `resize` in `paint.js`). No phone is needed to see it: the pane at 360x640, then in the console

```js
Object.defineProperty(window,'devicePixelRatio',{value:3});PW.paint.resize();const B=await import('/src/paint/brush.js');B.fine(false)   // as it was; B.fine(true): as a phone has it
```

and enlarge a screenshot: without it the rims and bristles of strokes have teeth two pixels of the picture wide (`dFdx` gives one slope to every two by two pixels), and crowns far off are bare diamonds
(two pieces to a stroke). After a change to `a`, `fr` or `h` in the fragment shader the same must be done in `bodyAt`. On 2026-12-15 it cost the mangrove nothing that could be measured at 540x960, and 8% at 1528x2716. How fast a real phone
paints was not measured.

### Skies

A world's sky (`W.sky`, from `skyOf` in `world.js`) is its weather, where its sun stands, or a night; it comes from dice of its own, thrown last,
so a change to it leaves the land, the kinds, their places and the eye's loop as they were (check that with the World check before and after). A seed whose own sky is each kind,
in two regions, as of 2026-12-15:

| Sky | Seeds |
| --- | --- |
| fair: the looks as they were, the sun anywhere | 2 prairie, 17 Alps |
| before: a low sun before the eye | 6 coral island, 1 tundra |
| behind: a low sun behind the eye | 13 Japan, 20 desert |
| noon | 27 coral island, 39 Alpine valley |
| grey | 23 savanna, 36 tundra (111 temperate, with mist) |
| mist in the low ground | 12 Alps, 22 temperate lakes (4 a valley in Japan, 29 the mangrove) |
| rain far off | 8 prairie, 62 Japan |
| storm: the sky before one | 11 temperate, 60 desert |
| snow that falls | 28 prairie, 216 Japan (125 an Alpine valley) |
| night | 3 coral island (waxing moon), 30 savanna (half), 53 prairie (full), 119 coral island (thin), 73 savanna (half moon, mist) |
| under water: a low sun, a grey sky, a night | 40 kelp and 45 reef; 14 reef and 5 kelp; 275 reef (thin moon) and 133 the deep (full) |

After a change to the sky, the light, or to how any family is painted, look at every sky in two regions, as the world opens and a minute on, and measure:

**How often.** Over the first 100 land worlds no look (`W.light.a`) may take more than a quarter. On 2026-12-15: golden 17, silver 15, moon 13, ember 12, rose 11,
jade 11, grey 8, storm 7, noon 5, azure 1 (before the skies: silver 29, golden 26). Over 1225 land worlds: fair 20%, rain 12, before 11, night 11, behind 10, noon 10, mist 9, grey 7, storm 7, snow 2.

**The scan** (above) under each sky, also looking at the sun: `PW.look` from where the eye is toward `PW.paint.SUN` at pitches -.25 to .2. No stroke puts out more than
3.7 (the brush stops it there, hue kept: the sun's disc with the body of its paint on it used to reach 4.8 in the mirror), so the sun reads exactly 3.70; a night 1.8, a grey day 1.8.

**The black light.** Every colour must come from the world's light: one that does not shows at night as a thing that shines (flower heads, the pale lip of a fish, a bird's eye,
a lagoon). Give the world a light that is black, and whatever is still in the picture is such a colour:

```js
const L=PW.paint.debug.LOOKS,z=[0,0,0],l=PW.W.light;
L.black={name:'black',el:24,sun:z,amb:z,bnc:z,sky:Array.from({length:11},()=>z),disc:[z,z],far:[z,z],tint:z,water:[1e-4,1e-4,1e-4],haze:.0017,pale:z};
l.a=l.b='black';PW.paint.setWorld(PW.W,PW.now-30);PW.run(9,10)   /* then the scan's `max` must be 0 from every view; PW.paint.debug.U.uExpo.value=30 shows what shines */
```

To find the stroke: every mesh of `PW.paint.debug.scene.children` with `userData.arr` holds its strokes, 32 numbers each; in a black light the colours (numbers 12 to 14 and 16 to 18)
of every stroke must be 0 (the flakes, render order 8.6, take theirs from `uFlake`). Animals are painted anew each frame: look at many moments. On 2026-12-15, 22 worlds of 13 regions:
found and mended were a constant added to or mixed into a lit colour (`+.02`, `mix3(c,[1,1,1],.2)`: `GLINT` in `paint.js` is the white of the world's light for that), an unlit colour mixed
with a lit one (a turtle's flipper), `mul(P.hd,.12)` for an eye, and the world's own water colour. Not covered: what only shows through the long lens.

**Flicker.** The eye fixed at a view and moved a centimetre to the side each frame of a thirtieth of a second, or turned by .0004 (its own pan), or left still; of the picture's pixels,
how many go up and then down again (or down and up) by 4 levels of 255 or more from one frame to the next:

```js
function flk(view,step=.01,yawStep=0,T=4,n=8){const gl=PW.paint.debug.renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,fr=[];let t=PW.now,all=0;
 for(let i=0;i<n;i++){const yaw=view.yaw+yawStep*i;PW.look(view.x+Math.cos(yaw)*step*i,view.y,view.z+Math.sin(yaw)*step*i,yaw,view.pitch,50);t+=1/30;PW.paint.render(t,1/30);
  const b=new Uint8Array(w*h*4),L=new Int16Array(w*h);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,b);for(let p=0;p<w*h;p++)L[p]=(b[p*4]*3+b[p*4+1]*5+b[p*4+2]*2)/10;fr.push(L)}
 for(let i=1;i<n-1;i++)for(let p=0;p<w*h;p++){const d1=fr[i][p]-fr[i-1][p],d2=fr[i+1][p]-fr[i][p];if((d1>=T&&d2<=-T)||(d1<=-T&&d2>=T))all++}
 return Math.round(all/(n-2))}
```

Compare the same view under two skies (`PW.sky`), never one number alone: a moving point of light counts at its peak, and near paint that slides by counts as grain. On 2026-12-15, of 1.23 million
pixels, moved / turned / still: prairie 8 as the world opens, fair 2571 / 9190 / 296, night 2547 / 9468 / 257, rain 3303 / 11947 / 402, storm 2979 / 11903 / 402, noon 2919 / 10413 / 354, grey and mist less;
palm shore 168 from 7 units up, fronds and grass against the sky, fair 19911 / 11310 / 347, night 12179 / 10496 / 322, storm 11609 / 13100 / 498, noon 18405 / 9543 / 571, grey 15767 / 9329 / 650,
mist 17936 / 9454 / 194 (still: the wind's sway, and a storm has more wind). Toward the sun or the moon while turning: night 3570, a golden sun 3439, storm 2892; stars add nothing (no red on them in a picture
of the pixels that count), and with the eye still the night sky has 25. Falling snow adds 10 to 40 (prairie 28: 1629 / 8843 / 665 with flakes, 1585 / 8827 / 656 without, 2247 / 13805 / 857 in fair weather).

An animal that moves counts too, in proportion to how fast it goes: paint that moves is not flicker, but the count cannot tell them apart. On 2026-12-16 (step 25), eye still, ten
four-legged animals walking past at 30 m gave 2186 at half their true pace and 3838 at the true one (some 2900 pixels for each metre a second, both times); sixteen large birds
beating on the spot at 30 m, 120 at three beats a second and 262 at their true four to five; ten small birds 43 and 57, their beat unchanged. So compare views with animals only at
the same pace and beat, or per metre a second. A row of animals to measure: `PW.census.parade(keys,x,z,{walk:1,v:1.4})` lets four-legged ones walk on at that pace, without
`walk` birds beat on the spot.

For something that happens (a leap, a splash, a whale coming up) `flicker(n)` in `tools/sheet.js` counts the same over `n` frames with the eye where it is and the animals moving: the mean of a frame and the most. On
2026-12-17 (step 29), of 786 thousand pixels, eye still: a pod of five dolphins leaping past at 30 m, 36 to 46 in the five seconds they pass and 1 to 5 after; a humpback from 60 m, 2 to 10 while it is under and 36
to 48 as it comes up and blows; a single frame may have a thousand (a fleck of the water). Take it twice: two runs of one version differ by 6.

**Speed.** The weather may cost half a millisecond a frame at the most (the roadmap's budget). In Firefox (below) with `seeds=168:mist,29:mist,28:snow` against the same worlds as `:fair`, on mains power:
on its battery the laptop's GPU runs four times slower and no figure counts. On 2026-12-15: mist 0.25 to 0.35 ms more, falling snow 0.35, rain far off or a night 0.15. Mist is compiled into the shaders only
of a world that has it (`MIST`; `weather` in `brush.js`): a term of the air that every stroke reckons costs 0.3 ms in every world, even behind an `if` on a uniform.

## Eye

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

### Steered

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

### Sent to a name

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

## Speed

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

## Page

At 1366x768 (`resize_window`, and back to `desktop` afterwards): press L, G and H: each panel must fit on the screen (the top of `#who`, `#grows` and `#keys` above 0, by `getBoundingClientRect`; nothing scrolls), never two open, Esc and a click anywhere put it away (on the picture, in the panel, on a name; not the end of a drag), and they and the buttons go when the mouse rests (three seconds; nine with a list open) and are then out of the way of the mouse and of Tab; the next move, or the key, shows an open list again. The longest of 700 worlds are 13 animals (51, a reef) and 22 plants (66); those end 84 px over the foot of the window and begin at some 400 and 247 of 768. Rest the mouse on a name: its card stands beside the panel and covers no name; on a button, with no panel open, above it. Tab reaches a name, Enter is a click.

Other screens: 360x633, 320x568 and 412x915 (a phone), 740x333 (on its side), 768x1024, 1024x768, 1920x1080, with `touch` on the body and without (ui.js sets it by the pointer used last). An iframe of that size, made by hand in the console, measures them all in one go: with seeds 66 and 51 every panel lies inside the screen and over the buttons, the buttons stand on one row and do not touch. By touch the first tap only wakes the buttons. A click or a tap on a name closes the list and leaves its card for ten seconds, long enough to read it.

The glass blurs the picture behind it every frame. In Firefox, 1920x995, asked for 60 frames a second, with the list of plants open against nothing shown: world 29 50.8 against 53.2 a second, world 168 60.0 and 60.0 (2026-12-15).

N opens another world, the address and `localStorage` take its seed, Space holds the eye, W, A, S, D and the arrows steer it, also on another keyboard (by `code`), and let go when the window loses the keyboard; with Ctrl, Alt or the Windows key nothing happens. R switches 30 and 60 frames a second (the panel of the keys says which, and the line under the world's name when it is not 30; a reload keeps it), and the name and buttons go away when the mouse rests.

## Report

Short and in plain words: what was run and what it gave, as numbers where there are numbers. Then what was not checked. How it looks in motion over minutes nearly always belongs there: say so, and ask the owner to look, or to send a recording (`/recording`).
