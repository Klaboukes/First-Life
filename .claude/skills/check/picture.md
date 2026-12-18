# Check: Picture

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

## On a phone

A phone has three pixels of the screen to one of the page and the picture has one and a half, so it is stretched to twice its size and every pixel of it is seen. There the brush paints finer
(`FINE`: `fine` in `brush.js`, `resize` in `paint.js`). No phone is needed to see it: the pane at 360x640, then in the console

```js
Object.defineProperty(window,'devicePixelRatio',{value:3});PW.paint.resize();const B=await import('/src/paint/brush.js');B.fine(false)   // as it was; B.fine(true): as a phone has it
```

and enlarge a screenshot: without it the rims and bristles of strokes have teeth two pixels of the picture wide (`dFdx` gives one slope to every two by two pixels), and crowns far off are bare diamonds
(two pieces to a stroke). After a change to `a`, `fr` or `h` in the fragment shader the same must be done in `bodyAt`. On 2026-12-15 it cost the mangrove nothing that could be measured at 540x960, and 8% at 1528x2716. How fast a real phone
paints was not measured.

## Skies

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
