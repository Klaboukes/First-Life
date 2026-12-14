---
name: check
description: Test a change to the painted world - run the checks that fit what was touched (same seed same world, the picture, the drifting eye, speed, the page) and say plainly what was measured and what was not. Use after changing world.js, nature.js, brush.js, paint.js, flora.js, fauna.js, main.js or index.html and before showing or landing it, and when the owner says "/check", "test it", "does it still work", "is it still calm", "measure it", "controleer het".
argument-hint: "[nothing for what was changed | world | picture | eye | speed | page | all]"
---

# Check

There is no test suite. These are the measures that have caught real faults. Run the ones that fit what was touched; with `all`, every one.

| Touched | Run |
| --- | --- |
| `world.js`, `nature.js` | World, Picture |
| `brush.js`, `paint.js`, `flora.js`, `fauna.js` | Picture, Speed |
| `main.js` | Eye, Page |
| `index.html` | Page |

Always first: `node --check` on every `.js` file in the root.

## The browser

Use the preview pane (`.claude/launch.json`, server `painted-world`). If this session is not on screen the pane paints about one frame a second, so drive it by hand in the page's console:

- `PW.run(seconds, fps)` paints that much time at once. Run 40 seconds or so before judging a picture: the world paints itself on, and the animals come last.
- `PW.look(x, y, z, yaw, pitch, fov)` fixes the eye, `PW.free()` lets it drift again. `PW.census()` says where the animals are.
- A world is `/#<seed>`; set `location.hash`, then `location.reload()`.
- After a `PW.run`, wait two or three seconds before a screenshot, so that the pane shows the last frame.
- No errors in the console, at any point.

## World

The same seed must give the same world twice, and worlds must differ.

```bash
node --input-type=module -e "
import('file:///C:/source/First%20Life/world.js').then(m=>{const seen=new Set();
for(const s of [1,2,3,5,17,20,23,27,41,112]){const a=m.makeWorld(s),b=m.makeWorld(s);
 if(a.biome!==b.biome||a.plants.length!==b.plants.length||a.groups.length!==b.groups.length||a.plants[0].x!==b.plants[0].x)throw new Error('seed '+s+' is not fixed');
 seen.add(a.biome+'/'+a.season);console.log(s,a.biome,a.season,a.layout,'plants',a.plants.length,'groups',a.groups.length)}
console.log(seen.size,'different region and season pairs in 10 seeds')})"
```

After a change to the land, also give the share of ground steeper than 20 degrees: the owner wants gentle land.

## Picture

Look at several regions and seasons, not one: a drift view and one close view of a wood and of a herd. Seeds that give each region are in the output of the World check.

Then scan the picture for runaway values. The glow turns one over-bright pixel into a pale blob, and a negative one into a dark box. Nothing in the picture should be above 4; it measured 2.4.

```js
const d=PW.paint.debug,rt=d.picture,w=rt.width,h=rt.height,buf=new Uint16Array(w*h*4);
const hf=v=>{const e=(v>>10)&31,f=v&1023;return e===0?2**-14*(f/1024):e===31?1e9:2**(e-15)*(1+f/1024)};
let over=0,max=0;for(const yaw of [0,1.5,3,4.5]){PW.look(PW.cam.x,PW.cam.y,PW.cam.z,yaw,-.2,50);PW.paint.render(PW.now,0);
 d.renderer.readRenderTargetPixels(rt,0,0,w,h,buf);for(let i=0;i<buf.length;i++){const v=hf(buf[i]&0x7fff);if(v>4)over++;if(v>max)max=v}}
PW.free();({over,max})
```

The picture buffer holds half floats: read it into a `Uint16Array` as above, a `Float32Array` comes back as zeros. To find which layer a bad pixel comes from, set a mesh's `geometry.instanceCount` to 0 and scan again; `mesh.visible` is set again every frame and proves nothing.

## Eye

The drifting eye is measured, not judged by eye. One whole loop takes 780 seconds; step it at 0.1 s and log where the eye is. Between two console calls the page goes on by itself, which shows as one false jump: pause the eye at the end of each call.

```js
// first call: PW.free();PW.run(15,10);window.M={p:[]};  then this, as often as it takes to reach 7800 steps
PW.eye.pause=false;const t0=performance.now();
while(performance.now()-t0<24000&&M.p.length<7800){PW.run(.1,10);const c=PW.cam;M.p.push([c.x,c.y,c.z,c.yaw,c.pitch,c.y-Math.max(PW.paint.H(c.x,c.z),0)])}
PW.eye.pause=true;M.p.length
```

From `M.p`: speed and acceleration from first and second differences, the turn from yaw and pitch. What it measured on 2026-12-14 (seed 41, hills and woods), and the most it may be:

| | Measured | At most |
| --- | --- | --- |
| Speed | 3.6 units/s | 5 |
| Acceleration | 4.3 units/s² | 6 |
| Pan | 0.7 °/s | 2 |
| Tilt | 1.0 °/s | 2 |
| Least height over the ground | 14 units | not under 6 |

A jump in acceleration is a fault even when the speed is low: it is a sudden start. (Height that followed the ground by a plain ease gave 34 units/s²; the damped spring in `place` cured it.)

## Speed

It runs beside other work at 30 frames a second, so a frame has 33 ms and should use a fraction of it. In a world with large herds (seed 27), after 40 seconds:

```js
const d=PW.paint.debug,gl=d.renderer.getContext(),px=new Uint8Array(4),ts=[];let t=PW.now;
for(let i=0;i<50;i++){t+=1/30;const t0=performance.now();PW.paint.render(t,1/30);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);ts.push(performance.now()-t0)}
ts.sort((a,b)=>a-b);({median:ts[25],p90:ts[45],size:[d.picture.width,d.picture.height]})
```

It measured 6 to 7 ms at 1366x768 on the owner's laptop (GTX 1650 Ti). Say that the pane was in the background if it was: the number is then a guide, not a fact.

## Page

At 1366x768 (`resize_window`, and back to `desktop` afterwards): press W, and the list of who lives here must fit without scrolling (`scrollHeight` equal to `clientHeight` of `#who`). N opens another world, the address and `localStorage` take its seed, Space holds the eye, and the name and buttons go away when the mouse rests.

## Report

Short and in plain words: what was run and what it gave, as numbers where there are numbers. Then what was not checked. How it looks in motion over minutes nearly always belongs there: say so, and ask the owner to look, or to send a recording (`/recording`).
