// What the eye can see from where: whether the land, a tree, a kelp, a coral or the grass stands between it and a thing. Nothing here moves or paints. main.js asks it
// when the eye looks closer at a herd, visit.js when it looks for a place to look from. The world is only read, never changed.
import {groundAt,SEA,TAU,RS,RG,AH,clamp,lerp} from '../world/world.js';
import {cam} from '../paint/paint.js';
import {grassAt} from '../plants/flora.js';
import {crownFoot} from '../plants/trees.js';
import {stand} from '../plants/seabed.js';
import {tallNow} from '../animals/beasts.js';

let W=null;
export function sightOf(w){W=w;POSTS=new Map()}
export const TAN25=Math.tan(25*TAU/360),ground=(x,z)=>Math.max(groundAt(W,x,z),SEA);
/* is there nothing between an eye at (ex, ey, ez) and that place: no rise in the ground, and no tree. A tree close to the eye would fill a long lens,
   so there it may not stand anywhere in the picture; close to the herd it may not stand before it. A kelp is not a crown but a stem with its
   blades, as wide as they reach and it sways (stand in seabed.js; a bull kelp is a bare stem up to the float that carries its blades); one that stands
   to the side of the picture leaves the fish in its middle free, and a kelp forest is full of them */
export function clear(x,y,z,Z,ex=cam.x,ey=cam.y,ez=cam.z,list=W.plants){const dx=x-ex,dz=z-ez,d2=dx*dx+dz*dz,d=Math.sqrt(d2),half=d*TAN25/Z;
 for(let i=1;i<12;i++){const t=i/12;if(ground(ex+dx*t,ez+dz*t)>lerp(ey,y,t)-.5)return false}
 for(const p of list){const ax=p.x-ex,az=p.z-ez,t=(ax*dx+az*dz)/d2;if(t<.02||t>.97)continue;
  const df=W.flora[p.sp].def,kp=W.under&&stand(df),ry=lerp(ey,y,t),rad=kp?ry<p.y+kp[0]*Math.min(df.h[0],W.surf-p.y)?kp[2]:kp[1]:Math.max(1.5,df.h[1]*.4),lat=Math.abs(ax*dz-az*dx)/d,top=p.y+df.h[1]*1.05;
  if(t<.8?lat<rad+t*half*(kp?.6:2.2)&&top>ry-t*half*1.2:lat<rad*.5&&top>ry)return false}
 return true}
/* how much of the line from a point y0 over an animal's feet to the eye gets through the grass in front of it (grassAt in flora.js: how tall the
   tufts stand there and how many there are), from 1 (all) down. GK: how much of a step's width a tuft covers that stands above the line */
const GK=.7,taller=(h0,h1,y)=>{let f=0;for(let i=0;i<4;i++)f+=clamp((1.15-y/lerp(h0,h1,(i+.5)/4))/.45,0,1);return f/4};
export function through(ax,az,y0,ex,ey,ez){const dx=ex-ax,dz=ez-az,d=Math.hypot(dx,dz),ux=dx/d,uz=dz/d,sl=(ey-y0)/d;let k=0;
 for(let s=.25;s<Math.min(d,12);s+=.5){const x=ax+ux*s,z=az+uz*s,over=y0+sl*s-ground(x,z);if(over<0)return 0;if(over>2.6)break;const g=grassAt(x,z);if(g)k+=GK*g[2]*taller(g[0],g[1],over)*.5}
 return Math.exp(-k)}
/* a plant as a post: its place, its foot, its height, half the width of its crown, from what height that begins, and half the width of its trunk. Under the crown of a tree
   (where its frame in trees.js puts it, else from CROWN of its height up, by its form) only its trunk stands; a low palm's fronds rise from the ground; a kelp: its blades */
const CROWN={round:.3,birch:.4,pine:.5,baobab:.55,umbrella:.75,palm:.6};
export const tall=p=>{const D=W.flora[p.sp].def;return lerp(D.h[0],D.h[1],p.s>.5?Math.min(1,(p.s-.5)*1.6):0)};
export function post(p){const D=W.flora[p.sp].def,kp=W.under&&stand(D);if(kp){const h=Math.min(tall(p),W.surf-p.y);return[p.x,p.z,p.y,h,kp[1],p.y+kp[0]*h,kp[2],p]}
 const ph=tall(p),cf=D.small||W.under?null:crownFoot(D),lo=D.small||W.under?0:cf?cf[0]:D.low?0:CROWN[D.form]||0;
 return[p.x,p.z,p.y,ph,Math.max(W.under?.15:.4,ph*(D.w||.3)*.6),p.y+ph*lo,cf?Math.max(.2,ph*cf[1]*.5):Math.max(.2,ph*.03),p]}
/* do grass or the plants that stand by them hide the animals of a herd, seen from (ex, ey, ez): two fifths of their height up must be seen through the
   grass, and the line to the middle of each pass the plants by. A plant is a post of its height and crown, as for a picture (portrait in main.js) */
export function hidden(h,ex,ey,ez,list=W.plants){const A0=h.size*1.15,posts=[];let A=A0;   /* A: each animal as high as it is in the posture it has now (tallNow in beasts.js) */
 for(const p of list)if(Math.hypot(p.x-h.x,p.z-h.z)<=h.r+14&&W.flora[p.sp])posts.push(post(p));
 const swim=h.G.d.form==='swim'||h.G.d.form==='croc',at=(ax,az,ay)=>{if(!W.under&&!swim&&through(ax,az,ay+A*.4,ex,ey,ez)<.55)return true;
  const y=ay+A*.5,dx=ex-ax,dz=ez-az,d=Math.hypot(dx,dz),ux=dx/d,uz=dz/d,sl=(ey-y)/d;
  for(const [px,pz,py,ph,pr,lo,tr] of posts){const s=(px-ax)*ux+(pz-az)*uz;if(s<0||s>16)continue;const ly=y+sl*s;if(ly<py-.2||ly>py+ph)continue;
   if(Math.abs((px-ax)*uz-(pz-az)*ux)<(ly<lo?tr:pr)+h.size*.3)return true}
  return false};
 /* each animal where it stands, and one that walks also where it is going (no further than a few of its lengths) */
 for(let i=0;i<h.mem.length&&i<24;i++){const a=h.mem[i];A=A0*tallNow(a,h.G.d);if(at(a.x,a.z,swim?SEA:Math.max(a.y,SEA)))return true;   /* one that wades or swims: from the water up */
  if(a.st>0&&a.tx!==undefined){const gx=a.tx-a.x,gz=a.tz-a.z,g=Math.hypot(gx,gz),k=Math.min(1,h.size*4/(g||1)),x=a.x+gx*k,z=a.z+gz*k;if(g>.5&&at(x,z,swim?SEA:ground(x,z)))return true}}
 return false}

/* HOW MUCH OF ONE THING SHOWS from a place (shown): five lines of sight, three up its height and one to each side, past the land and the plants as posts, and through the grass.
   around: the posts within r of a place, by the regions they stand in (a region's are reckoned once) */
let POSTS=new Map();
export function around(x,z,r){const o=[],a=clamp(Math.floor((x-r+AH)/RS),0,RG-1),b=clamp(Math.floor((x+r+AH)/RS),0,RG-1),c=clamp(Math.floor((z-r+AH)/RS),0,RG-1),d=clamp(Math.floor((z+r+AH)/RS),0,RG-1);
 for(let j=c;j<=d;j++)for(let i=a;i<=b;i++){const k=j*RG+i;let L=POSTS.get(k);if(!L)POSTS.set(k,L=W.plantsIn[k].map(post));for(const q of L)if(Math.abs(q[0]-x)<r&&Math.abs(q[1]-z)<r)o.push(q)}
 return o}
/* t: {x, y its foot, z, h how tall, w how wide, grass: is it seen through the grass, me: a plant, that does not hide itself} */
export function shown(t,ex,ey,ez,posts,rough){const dx=ex-t.x,dz=ez-t.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d,near=Math.min(t.w,t.h)*.4;let ok=0;
 for(let k=0;k<5;k++){const o=k<3?0:(k-3.5)*.6*t.w,ax=t.x-uz*o,az=t.z+ux*o,y=t.y+t.h*(k===0?.35:k===1?.6:k===2?.85:.6),sl=(ey-y)/d;let hit=false;
  for(let s=Math.max(near,.4);s<d&&!hit;s+=Math.max(1,d/16))if(groundAt(W,ax+ux*s,az+uz*s)>y+sl*s-.03)hit=true;
  for(let i=0;i<posts.length&&!hit;i++){const q=posts[i];if(q[7]===t.me)continue;const s=(q[0]-ax)*ux+(q[1]-az)*uz;if(s<0||s>d)continue;const lat=Math.abs((q[0]-ax)*uz-(q[1]-az)*ux),wide=q[4]*1.15+.25;if(lat>wide)continue;
   const ly=y+sl*s;if(ly>q[2]-.2&&ly<q[2]+q[3]&&lat<(ly<q[5]?q[6]:wide))hit=true}
  if(!hit)ok++}
 return ok/5*(rough||!t.grass||W.under||!ok?1:Math.min(1,through(t.x,t.z,t.y+t.h*.5,ex,ey,ez)*1.15))}
