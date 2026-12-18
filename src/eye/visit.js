// The eye sent to a plant or an animal: a name in one of the lists is clicked, and the eye goes there for a closer look and then back to its loop. Here is found which one of the
// kind it goes to, the place it looks from, and how far the lens draws in. eye.js carries it there (goal) and turns its head (gaze); main.js hangs the lens on the picture.
// Nothing here paints. The world is only read, never changed.
//
// THE SIZE    everything keeps its true size: a small thing is come nearer to, and the lens draws in as far as ZMAX. A plan is good only if the thing will stand at LEAST of the
//             picture's height at the least (60 px of 768); a kind for which no such plan is found has a name that cannot be clicked.
// STILL       a plant, a herd, birds on the water, fish that hover, jellyfish: of the places round it the one that sees it best (stands), near its own height and not above it.
// ALONG       a school that travels, a ray, a turtle: the eye swims beside it, at its pace.
// WHALE       a whale or dolphins: the eye waits over the water beside the one that comes up soonest, and the lens draws in for its breaths.
// AIR         birds in the air go faster than the head may turn after them. But where they go is known beforehand (birdAt in fliers.js): the eye waits beside their way, where they come
//             toward it at a slant, so that for some seconds they move slowly across the picture and grow.
// BY ITSELF   now and then the eye looks closer with nobody asking (OWN, fancy): it picks a kind that is near, finds a place for it in the same way, and goes there, but only a little way from its loop,
//             as calmly as the loop itself (CALM in eye.js), and only where every animal in the picture stands clear. Not to birds in the air or to whales.
// What is needed for it is reckoned a few milliseconds a frame (the generators).
import {groundAt,SEA,TAU,clamp,lerp,smooth,way,WY} from '../world/world.js';
import {cam,camera,SUNH,SHL,UNDER,SURF,T0,shadeAt} from '../paint/paint.js';
import {U} from '../paint/brush.js';
import {eye,take,FAST,FASTSEA,WAIT,HOLD,lowest,CALM} from './eye.js';
import {plots} from '../plants/flora.js';
import {groups,aloft} from '../animals/fauna.js';
import {birdAt,lands} from '../animals/fliers.js';
import {breaths,sails} from '../animals/whales.js';
import {tallNow} from '../animals/beasts.js';
import {fishSpeed} from '../animals/fishes.js';
import {glideSpeed} from '../animals/gliders.js';
import {TAN25,shown,around,tall,through} from './sight.js';

/* how far the lens draws in at most, and how fast (of its length, a second); how high a thing stands on the picture at the least, as a share of it (60 px of 768, and a little); and how
   long the eye looks once the lens is in, in seconds */
export const ZMAX=10,ZRATE=.2,LEAST=.084,LOOK=14;
/* THE EYE'S OWN LOOK, with nobody asking. It leaves its loop for it, which shows more than a turn of the head does and is a larger change to the picture: all that says how far and how often is here,
   to be turned down. roam: how far from where it is the place may lie that it goes to, on land and under water (units; 0: it never leaves by itself). far: how many times further off than after a
   click it stands, on land, so that it comes less near and less low, and the lens does more (but no further than the lens can make up for: a plover is small). look: how many seconds it looks once the lens is in. every: how many seconds it waits, back on its loop,
   before the next (from, to). again: how many seconds until it looks at the same kind once more (a pair of geese on open water is always there to be seen: it would have
   them every time). zmax, zrate: how far the lens draws in at most, and how fast. seen: how much of the animal it goes to must show past the land, the plants and the grass (.95: all of it; while it looks a fifth less will do, since they walk); another of its herd of which less shows is kept out of the picture
   by a longer lens, or the place will not do. grass: how much of the line of sight to a fifth of its height must come through the grass (a click is content with its back over the grass; by itself the eye
   stands higher, or leaves it). turn: how far the head may have to turn to it from where it looks now (radians; at CALM.gaze a radian takes half a minute: a place that asks for less is taken first). rate: how fast what it looks at
   may cross its gaze (radians a second): under water it keeps so far from a fish that swims about. farSea: how many times further off it swims beside a school, a ray or a turtle. first: in a world that begins off its loop (first in world.js), how many seconds after the opening it
   first looks closer: the animals have come by then */
export const OWN={roam:60,roamSea:30,far:2,farSea:2.2,look:18,every:[25,50],again:180,zmax:8,zrate:.15,seen:.95,turn:1.2,rate:.02,grass:.6,first:15};
/* how much of the picture's height a thing of size S, d away, takes at lens Z; and the lens for a share f */
const share=(S,d,Z)=>S*Z/(d*2*TAN25),lensFor=(S,d,f)=>clamp(f*d*2*TAN25/S,1,own||V.own?OWN.zmax:ZMAX);
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),slow=()=>{let t=performance.now();return()=>performance.now()-t>1.2&&(t=performance.now(),true)};
let W=null,now=0,RM=165,low=null,reg=null,hunt=null,again=null,loose=0,tellAll=()=>{};
/* own: what is being sought is for the eye's own look; muse: the search for it; mayOwn: may it begin now (main.js says); lastOwn, seenAt: the kind it looked at last, and when each was looked at */
let past=[],fresh=false;   /* past: what was looked at when its name was clicked once more, so that the next of its kind is another (fresh: that is being sought now) */
let own=false,muse=null,mayOwn=()=>true,lastOwn=null,seenAt=new Map(),OX=0,OZ=0;   /* OX, OZ: where the eye left its loop: the places it may go to are counted from there */
/* the state of a visit. ph: '' none, 'go' on its way, 'look' there with the lens in, 'out' the lens opens, 'stay' held there. lens: ln of how far it is drawn in */
export const visit={e:null,ph:'',p:null,t:0,hold:0,hand:0,stay:false,zoom:1,lens:{d:0,v:0,c:0},why:'',f:0,seen:1,up:0,hid:0,chk:0,tries:0,moved:0,got:false,want:null,own:false,need:0,hid2:0,fast:0,by:0,w:0,mine:null,quick:0};   /* own: the eye went by itself, and until it is back on its loop it goes calmly. by: what the wheel adds to the lens of a visit (ln), w: that lens without it; mine: the lens of an eye steered by hand; quick: the wheel was just turned */
const V=visit;

/* THE NAMES of the two lists: what stands in this world and nothing else. go: can the eye be sent to it (null: not yet known) */
export let names={who:[],grows:[]};
export function visitOf(w,tell){W=w;low=null;hunt=again=muse=null;V.own=false;lastOwn=null;seenAt=new Map();tellAll=tell;quit();V.zoom=1;V.lens={d:0,v:0,c:0};V.mine=null;RM=Math.max(W.reach,W.ring*1.36)-1;
 const add=(L,d,kind)=>{const e=L.find(o=>o.name===d.name);if(e){if(!e.defs.includes(d))e.defs.push(d)}else L.push({name:d.name,latin:d.latin,kind,defs:[d],go:null})},who=[],grows=[],n=new Set();
 for(const p of W.plants)n.add(W.flora[p.sp].def);
 for(const f of W.flora)if(n.has(f.def))add(grows,f.def,'plant');for(const l of W.low)add(grows,l.def,'low');for(const g of W.groups)add(who,g.sp.def,'beast');
 names={who,grows};reg=register()}
/* in the time the first picture is painted: where the low plants stand, and then for each name whether the eye could be sent to it from where it is. A kind of low plant that has no place is taken from the list */
function* register(){const g=plots(RM+6);let r;while(!(r=g.next()).done)yield;low=r.value;names.grows=names.grows.filter(e=>e.kind!=='low'||e.defs.some(d=>low.get(d).length));tellAll();
 /* and those that no plan was found for once more a little later, two times: an animal may have walked out of a thicket by then, and less of it will do (loose: 0, 1, 2) */
 for(let k=0;k<3;k++){for(const e of [...names.grows,...names.who])if(!e.go){loose=k?1:0;const p=yield* planOf(e);e.go=!!p;tellAll()}const t=now+25;while(now<t&&k<2)yield}}

/* A CLICK on a name */
export function send(e){if(!e||!e.go)return;V.own=false;eye.calm=false;eye.roll=0;muse=null;   /* from here on it is the hand's */
 /* what it is already at: it stays a little longer, and from a look it goes on to another of that kind, where there is one (none is found: it stays) */
 if(V.e===e&&(V.ph==='go'||V.ph==='look')){V.hold=Math.max(V.hold,LOOK);if(V.ph==='look'&&V.p&&!hunt){past.push(V.p);V.want=e;again=null;hunt=twice(e)}return}
 past=[];V.stay=eye.pause;eye.pause=false;V.want=e;V.tries=V.moved=0;V.got=false;again=null;hunt=search(e)}
/* what is sought when a name is clicked: as for the list; if the animals have just gone behind something, a place from which less of one shows will do; and else again some seconds later */
function* twice(e){for(let k=0;k<(own?1:3);k++){loose=k;const p=yield* planOf(e);if(p)return p}return null}
function* search(e){for(let k=0;k<10;k++){const p=yield* twice(e);if(p)return p;const t=now+3;while(now<t)yield}return null}
/* someone steers, or a new world: it is over. The lens opens by itself */
export function quit(why=''){if(V.ph&&eye.goal&&eye.goal.keep)eye.goal=null;eye.gaze=null;V.ph='';V.e=V.p=null;V.by=V.w=0;V.why=why;hunt=null;V.want=null;past=[]}
/* THE WHEEL draws the lens in (k above 0, of its length) or opens it. While the eye is at something, or on its way there, it goes on with that; else it is taken over, and stays where it is.
   Past the widest lens it draws the eye back and up (eye.roll, four seconds of that a length of the lens), and turned the other way it first comes down as far as it went so */
export function wheel(k){const top=Math.log(ZMAX);V.quick=1.5;
 if(V.ph==='go'||V.ph==='look'){V.by=clamp(V.w+V.by+k,0,top)-V.w;if(V.ph==='look')V.hold=Math.max(V.hold,8)}
 else{take();let m=(V.mine??V.lens.c)+k;
  if(k>0&&eye.rolled>0){const u=Math.min(k*4,eye.rolled);eye.rolled-=u;eye.roll=Math.max(eye.roll-u,-4);m-=u/4}
  else if(m<0){const u=-m*4;eye.rolled+=u;eye.roll=Math.min(eye.roll+u,4);m=0}
  V.mine=clamp(m,0,top)}}
/* Space: an eye that stops on the way stops there; what is at its end is left to what is pressed next */
export function space(){if(V.ph==='stay'){quit('space');eye.idle=WAIT-1;return}V.stay=false}

/* THE EYE'S OWN LOOK. Which kind: of those that live on the ground, on the water or in it and have a group near by, not the one it looked at last, rather one it has not looked at for long, and
   rather one near its gaze, which asks for little turning of the head; the first of them for which a place is found (planOf, with own: near by, and every animal in the picture clear). first: the
   group a world that begins off its loop begins at (main.js): that one before all others */
function* fancy(first){const c=[],R=UNDER?OWN.roamSea+25:OWN.roam+90;OX=eye.x;OZ=eye.z;
 for(const e of names.who){if(e.go===false)continue;let best=1e9;
  for(const G of groups()){const f=G.d.form;if(G.show||G.g.cross||!G.list.length||AIRF[f]||CETF[f]||!mine(e,G))continue;
   const a=G.list[0],sea=SEAF[f],x=sea?a.px!==undefined?a.px:G.g.cx:a.x,z=sea?a.pz!==undefined?a.pz:G.g.cz:a.z,d=Math.hypot(x-eye.x,z-eye.z),off=Math.abs(wrap(Math.atan2(x-eye.x,-(z-eye.z))-eye.yaw));
   if(G!==first&&d>R)continue;best=Math.min(best,d*.012+off*.2-(G===first?99:0))}
  if(best<1e9){const t=seenAt.get(e);if(t!==undefined&&now-t<OWN.again&&best>-50)continue;c.push([best+(t===undefined?-.6:Math.max(0,2.5-(now-t)/150))+(e===lastOwn?3:0),e])}}
 c.sort((p,q)=>p[0]-q[0]);
 for(const [,e] of c.slice(0,6)){loose=0;const p=yield* planOf(e);if(p)return{p,e};yield}
 return null}
/* main.js asks for a look: ok says whether the eye may still leave when a place has been found. pondering: is one being sought */
export function ponder(first,ok){if(!muse&&!hunt&&!V.ph&&!V.want){mayOwn=ok||(()=>true);muse=fancy(first)}}
export const pondering=()=>!!muse;
/* its own look is broken off (the lens opens, and it goes back): asked for by main.js when it may not look closer by itself any more */
export function drop(why){muse=null;if(V.own&&V.ph&&V.ph!=='out'&&V.ph!=='stay')out(why)}

/* WHERE TO STAND */
const inReach=(x,z)=>Math.hypot(x-W.mid[0],z-W.mid[1])<RM&&(!own||Math.hypot(x-OX,z-OZ)<(UNDER?OWN.roamSea:OWN.roam)),height=(x,z)=>UNDER?groundAt(W,x,z):Math.max(groundAt(W,x,z),SEA);
const pace=()=>own||V.own?UNDER?CALM.sea:CALM.go:UNDER?FASTSEA:FAST;
/* how long the eye takes from where it is to (x, z) at height y, some seconds to gather and lose its speed counted in */
const trip=(x,z,y)=>Math.max(Math.hypot(x-eye.x,z-eye.z)/(pace()*.93)+4.5,Math.abs(y-eye.y)/(UNDER?1.8:3.2)+3);
/* is the place (x, z), at height y, free: no crown or stem about it, and none on the last r1 units of the way there, where it sinks to y */
function free(x,z,y,r1){const L=around(x,z,r1+6),dx=eye.x-x,dz=eye.z-z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d,top=Math.max(eye.y,y+8),len=Math.min(d,r1);
 for(const q of L){const ax=q[0]-x,az=q[1]-z,s=clamp(ax*ux+az*uz,0,len),lat=Math.hypot(ax-ux*s,az-uz*s),ry=lerp(y,top,smooth(3,r1,s)),g=UNDER?1.1:1.6;if(lat<q[4]+g&&q[2]+q[3]+(UNDER?.4:1)>ry&&(s<4||!UNDER))return false}
 return true}
/* over how many units it sinks or climbs to y, the sooner the further that is: none where every way there is barred */
const sink=(x,z,y)=>{const h=Math.abs(eye.y-y);for(const r of UNDER?[clamp(h*3.2,9,80),9,5]:[clamp(h*1.8,13,70),26,13])if(free(x,z,y,r))return r;return 0};
/* how much of the picture a crown or a shrub close before the eye would take, at the side of what it looks at */
function crowded(p,t,posts){let w=0;const dx=t.x-p.x,dz=t.z-p.z,d=Math.hypot(dx,dz)||1,near=UNDER?3:12;for(const q of posts){if(q[7]===t.me)continue;const ax=q[0]-p.x,az=q[1]-p.z,f=(ax*dx+az*dz)/d;if(f<0||f>near)continue;
  const lat=Math.abs(ax*dz-az*dx)/d-q[4],side=f*TAN25*1.8/p.Z;if(lat<side&&q[2]+q[3]>p.y-f*TAN25/p.Z&&q[5]<p.y+f*TAN25/p.Z)w=Math.max(w,.9*(1-f/near)+.15)}return w}
/* the places round a thing t (shown in sight.js) of size S from which to look at it, best first reckoned roughly, then looked at one after the other until one sees it well. o: ds how far off, es how much
   higher than its middle the eye stands (of how far off), best the height it would have, f the share of the picture it should take, side its heading if it has a side to show, bias added to all */
function* stands(t,S,o){const least=o.least||LEAST,c=[],my=t.y+t.h*.5,far=own&&!UNDER?OWN.far:1,ds=[...new Set(o.ds.map(d=>Math.max(own?Math.max(d,Math.min(d*far,S*OWN.zmax*.9/(o.f*2*TAN25))):d,own&&o.near||0)))].filter(d=>share(S,d,lensFor(S,d,o.f))>=least);if(!ds.length)return null;
 const posts=around(t.x,t.z,Math.max(...ds)+4),dm=Math.hypot(eye.x-t.x,eye.z-t.z),tick=slow();
 for(const d of ds){const Z=lensFor(S,d,o.f);const n=16,a0=Math.atan2(eye.z-t.z,eye.x-t.x),mid=Math.atan2(W.mid[1]-t.z,W.mid[0]-t.x);
  for(let k=0;k<=n;k++){const a=k<n?a0+k*TAU/n:mid,x=t.x+Math.cos(a)*d,z=t.z+Math.sin(a)*d;if(!inReach(x,z))continue;const g=lowest(W,x,z),sky=UNDER?SURF-2:1e9;let was=-1e9;
   /* by itself: how far the head has to turn to it from there, which takes time at its calm pace */
   const turn=own?Math.abs(wrap(Math.atan2(t.x-x,-(t.z-z))-eye.yaw)):0;if(turn>OWN.turn)continue;
   for(const e of o.es){const y=clamp(Math.max(my+e*d,g+.1),-1e9,sky);if(Math.abs(y-was)<.2)continue;was=y;const el=(y-my)/d;if(el>o.top)continue;
    let w=trip(x,z,y)*.055+Math.abs(el-o.best)*2.2-.35*(Math.cos(a)*SUNH[0]+Math.sin(a)*SUNH[2])+(o.bias||0)+Math.abs(d/ds[0]-1)*(S<.6?.7:.35)+(own?Math.max(0,turn/CALM.gaze-trip(x,z,y))*.055+turn*.3:0);
    if(o.side!==undefined)w-=.4*Math.abs(Math.sin(a-o.side));if(dm>8&&d>2)w+=.8*smooth(.2,-.7,Math.cos(a-a0))*smooth(60,10,dm);   /* not round to the far side of it */
    c.push({x,z,y,d,Z,w})}}
  if(tick())yield}
 c.sort((p,q)=>p.w-q.w);let best=null,n=0;
 for(const p of c){if(best&&(p.w>best.w||n>60))break;const s0=shown(t,p.x,p.y,p.z,posts,true);if(tick())yield;if(s0<(own?.95:[.6,.4,.2][loose]))continue;if(!(p.r1=sink(p.x,p.z,p.y)))continue;
  n++;p.seen=shown(t,p.x,p.y,p.z,posts);if(tick())yield;if(p.seen<(own?OWN.seen:[.5,.33,.15][loose])||own&&legs(t,p.x,p.y,p.z)<OWN.grass)continue;
  if(own&&o.mates){p.need=tight(o.mates,t,p.x,p.y,p.z,posts,OWN.seen-.1);if(tick())yield;if(p.need>Math.min(OWN.zmax,.6*p.d*2*TAN25/S))continue}   /* by itself: only where the others of the herd in the picture stand clear too */
  if(own&&!UNDER&&veiled(p,t))continue;
  p.w+=(1-p.seen)*3+crowded(p,t,posts);if(!best||p.w<best.w)best=p}
 return best}
/* BY ITSELF the eye stands further off and higher than after a click, among the crowns: is there one close before the lens, on the first forty units of the line of sight or just beside or under it?
   Its strokes reach further than the post it is reckoned as (sight.js), and through a long lens one of them fills the picture */
function veiled(p,t){const dx=t.x-p.x,dz=t.z-p.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d,sl=(t.y+t.h*.5-p.y)/d;
 for(const q of around(p.x,p.z,46)){const ax=q[0]-p.x,az=q[1]-p.z,s=ax*ux+az*uz;if(s<-q[4]-2||s>Math.min(40,d-2))continue;const m=2.5+Math.max(s,0)*.08,ly=p.y+sl*Math.max(s,0);
  if(Math.abs(ax*uz-az*ux)<q[4]*1.3+m&&ly<q[2]+q[3]+m+1&&ly>q[5]-m)return true}
 return false}
/* BY ITSELF the eye shows no animal that is half hidden. The others of a herd (L, as things) stand round the one it looks at (t): the lens that keeps out of the picture, seen from (x, y, z),
   every one of them of which less than `least` shows; 0 if all show */
function tight(L,t,x,y,z,posts,least){let need=0;const dx=t.x-x,dz=t.z-z,d=Math.hypot(dx,dz)||1,a0=Math.atan2(dx,-dz),p0=Math.atan2(t.y+t.h*.5-y,d),asp=clamp(camera.aspect,.6,1.8);
 for(const q of L){const ax=q.x-x,az=q.z-z,e=Math.hypot(ax,az);if(e<1)continue;const u=Math.abs(wrap(Math.atan2(ax,-az)-a0)),v=Math.abs(Math.atan2(q.y+q.h*.5-y,e)-p0);if(u>.75||v>.48||e>=d*.55&&shown(q,x,y,z,posts)>=least&&legs(q,x,y,z)>=OWN.grass-.1)continue;   /* (one that stands less than half as far off fills the picture: that one too) */
  need=Math.max(need,1.12*Math.min(TAN25*asp/Math.tan(Math.max(u,.003)),TAN25/Math.tan(Math.max(v,.003))))}
 return need}

/* how much light a place gets (0 to 1): less in the shade of the land, or in the shadow that a tree throws (castShade in flora.js), which through a long lens lies like a cloth over what is small */
function light(x,z){let v=shadeAt(x,z);if(!UNDER)for(const q of around(x,z,40)){const ax=x-q[0],az=z-q[1],t=-(ax*SUNH[0]+az*SUNH[2]),l=Math.abs(ax*SUNH[2]-az*SUNH[0]);if(t>-1&&t<Math.min(q[3]*SHL,40)&&l<q[4]+1.2)v=Math.min(v,.2)}return v}
/* A PLAN for a kind, from where the eye is now: {mode, what it looks at, where it stands, Z: the lens}, or null where none will show it well */
const far2=(x,z)=>(x-eye.x)**2+(z-eye.z)**2,sight=()=>UNDER?3.2/U.uHaze.value:1e9;
function* planOf(e){return e.kind==='beast'?yield* beasts(e):yield* plants(e)}
function* plants(e){const tick=slow();let L=[];
 if(e.kind==='low'){while(!low)yield;for(const d of e.defs)for(const q of low.get(d)||[])L.push({d,x:q.x,z:q.z,h:q.h,w:lowWide(d,q.h)})}
 else for(const p of W.plants){const d=W.flora[p.sp].def;if(!e.defs.includes(d)||Math.hypot(p.x-W.mid[0],p.z-W.mid[1])>RM+40)continue;const h=UNDER?Math.min(tall(p),SURF-p.y):tall(p);L.push({d,x:p.x,z:p.z,h,w:h*(d.w||.3),p})}
 if(past.length&&!own)L=L.filter(q=>!past.some(p=>p.t&&p.t.x===q.x&&p.t.z===q.z));
 /* those near by first, a well-grown one before a small one, one in the light before one in the shade, and a small one where more of its kind stand */
 const hm=L.reduce((m,q)=>Math.max(m,q.h),0);for(const q of L)q.k=Math.sqrt(far2(q.x,q.z))*.02+(1-q.h/hm)*1.5;L.sort((a,b)=>a.k-b.k);let best=null;if(tick())yield;
 for(const q of L.slice(0,60))q.k+=(1-light(q.x,q.z))*.8;if(tick())yield;
 if(e.kind==='low'){for(const q of L.slice(0,60)){let m=0;for(const p of L)if(p!==q&&Math.abs(p.x-q.x)<7&&Math.abs(p.z-q.z)<7)m++;q.k-=Math.min(m,5)*.15}if(tick())yield}
 {const t=L.splice(0,60).sort((a,b)=>a.k-b.k);L=[...t,...L]}
 for(let i=0;i<L.length&&i<(best?8:40);i++){const q=L[i];if(tick())yield;if(best&&q.k>best.w)break;
  const kelp=UNDER&&q.h>6,S=Math.max(q.h,q.w),small=S<3,y=groundAt(W,q.x,q.z),t=kelp?{x:q.x,y:y+q.h*.35,z:q.z,h:q.h*.3,w:2,me:q.p}:{x:q.x,y,z:q.z,h:q.h,w:q.w,me:q.p,grass:e.kind==='low'?q.d.kind!=='grass'&&q.d.kind!=='reed':q.h<2.5};
  const f=lerp(.23,.55,smooth(.25,7,S)),b=UNDER?clamp(S*3.4,3.2,14):small?clamp(S*8,5,15):S*2.1,o={ds:kelp?[10,14,8]:small||UNDER?[b,b*1.5,b*.75,b*2.2]:[b,b*1.35,b*.8,b*2],f,bias:q.k};
  if(e.kind==='low'){o.es=UNDER?[.45,.3,.65]:[.4,.28,.55,.75];o.top=1;o.best=S>1?.2:.4}else if(small){o.es=[.25,.12,.4,.6];o.top=.75;o.best=.22}else{o.es=UNDER?[.1,.25,0]:[-.12,0,.14,.3];o.top=UNDER?.6:.4;o.best=.03}
  const s=yield* stands(t,S,o);if(s&&(!best||s.w<best.w))best={...s,mode:'still',t,S,f,h:q.h,aim:o2=>{o2[0]=t.x;o2[1]=t.y+t.h*.5;o2[2]=t.z},def:q.d}}
 return best}
/* how broad one of the low growth is: a cushion, a crust or a colony lies on the ground, wider than it is high; a star reaches out with its arms */
function lowWide(d,h){const g=d.latin.split(' ')[0];if(UNDER)return /Porolithon|Corynactis|Parazoanthus/.test(g)?.8:/Linckia|Ophidiaster|Pisaster|Patiria|Fungia|Tridacna/.test(g)?h*2.4:/Calliarthron/.test(g)?.6:h;return d.kind==='cushion'?Math.max(h,.65):h*.5}

const SEAF={school:1,glide:1,jelly:1},AIRF={flock:1,soar:1},CETF={whale:1,dolphin:1};
/* an animal as a thing to look at: its place, how high and how long it is */
const spotOf=(a,d,o)=>{const f=d.form;if(SEAF[f]){o[0]=a.px;o[1]=a.py;o[2]=a.pz}else if(CETF[f]){o[0]=a.P[15];o[1]=SEA+d.size*.03;o[2]=a.P[17]}else{const s=d.size*(a.s||1);o[0]=a.x;o[1]=f==='swim'?SEA+s*.18:(a.by!==undefined&&f==='wader'?a.by:a.y)+s*.55;o[2]=a.z}return o};
/* by itself: is an animal on land seen down to a fifth of its height through the grass, and one on the water through the reeds (1: all of that line comes through) */
const legs=(t,x,y,z)=>UNDER||!(t.grass||t.reed)?1:through(t.x,t.z,t.y+t.h*.2,x,y,z);
const thing=(a,d)=>{const s=(d.size||d.span)*(a.s||1),f=d.form;return f==='swim'?{x:a.x,y:SEA,z:a.z,h:s*.35,w:s,reed:true}:SEAF[f]?{x:a.px,y:a.py-s*.2,z:a.pz,h:s*.4,w:s*.7}:{x:a.x,y:a.y,z:a.z,h:s*tallNow(a,d),w:f==='wader'?s*.5:s*(d.len||1.2),grass:true}};   /* (one that beasts.js moves: as high as it is in the posture it has now) */
/* is this a group of that name: also a flock that has come down and walks (G.of, fauna.js), for as long as it will stay */
const mine=(e,G)=>G.of?e.defs.includes(G.of.d)&&G.left>80:e.defs.includes(G.d);
function* beasts(e){let all=groups().filter(G=>!G.show&&G.list.length&&mine(e,G)&&!(G.down&&G.down.list.length));
 if(past.length&&!own){const o=all.filter(G=>!past.some(p=>p.G===G));if(o.length)all=o}   /* clicked once more: another group first, or another animal of this one (still) */
 /* one name may stand for two: lesser flamingos that wade and lesser flamingos in the air. Those on the ground first */
 for(const f of [...new Set(all.map(G=>G.d.form))].sort((a,b)=>(AIRF[a]||0)-(AIRF[b]||0))){const p=yield* beast(all.filter(G=>G.d.form===f),f);if(p)return p}return null}
function* beast(Gs,f){
 /* what swims or flies is put where it is only once the land is painted */
 if(SEAF[f]||CETF[f])while(now<T0+9.8)yield;
 if(own&&(CETF[f]||AIRF[f]||Gs[0].d.speed>4.6))return null;   /* by itself the eye waits for no whale and for no bird */
 if(fresh&&(CETF[f]||AIRF[f]||Gs[0].d.speed>4.6||f==='glide'||f==='school'&&!Gs[0].d.hover)&&Gs.every(G=>past.some(p=>p.G===G)))return null;   /* a school, a flock or a pod is one thing to look at */
 return CETF[f]?yield* whales(Gs):AIRF[f]||Gs[0].d.speed>4.6?yield* birds(Gs):f==='glide'||f==='school'&&!Gs[0].d.hover?yield* along(Gs):yield* still(Gs)}
function* still(Gs){const c=[],tick=slow(),sea=UNDER;
 /* some of each group, those at rest before those that walk; of fish that hover those in the middle of their cloud; of a group that is out of sight its place */
 for(const G of Gs){const d=G.d,L=G.list.filter(a=>!SEAF[d.form]||a.px!==undefined),st=Math.max(1,Math.floor(L.length/(d.form==='school'?14:6)));
  for(let i=0;i<L.length;i+=st){if(tick())yield;const a=L[i];if(past.length&&!own&&past.some(p=>p.a===a))continue;const x=SEAF[d.form]?a.px:a.x,z=SEAF[d.form]?a.pz:a.z;let m=0;if(d.form==='school')for(const b of L)if(Math.hypot(b.px-x,b.pz-z,b.py-a.py)<1.3)m++;
   c.push({G,a,k:Math.sqrt(far2(x,z))*.02+(a.st?.5:0)+(1.1-a.s)*.8+(sea||d.form==='swim'?0:(1-light(x,z))*(d.size<.6?1.2:.4))-Math.min(m,10)*.12-(V.p&&V.p.G===G?V.p.a===a?1.5:1:0)})}
  if(!L.length&&!own&&!fresh)c.push({G,a:G.list[0],k:Math.hypot(G.g.cx-eye.x,G.g.cz-eye.z)*.02+1,blind:true})}
 c.sort((p,q)=>p.k-q.k);let best=null,n=0;
 for(const q of c){if(best&&(q.k>best.w||n>6)||n>30)break;n++;if(tick())yield;const G=q.G,d=G.d;let t;
  if(q.blind){const g=G.g,y=Math.min(groundAt(W,g.cx,g.cz)+g.alt,SURF-3);t={x:g.cx,y,z:g.cz,h:.3,w:.3}}else t=thing(q.a,d);
  const S=(d.size||d.span)*(q.a.s||1),b=sea?clamp(S*9,3.4,sight()*.3):clamp(S*12,8,38),swim=d.form==='swim',fr=sea?clamp(.15+S*.1,.25,.32):swim?.33:d.form==='wader'?.3:lerp(.19,.25,smooth(.3,1,S));   /* a bird on the water is measured from bill to tail, and shows little more than half of that */
  const s=yield* stands(t,S,{ds:[b,b*1.4,b*.75,b*2,b*3,b*5,b*8],f:fr,least:LEAST*(swim?2.6:sea?1:d.form==='wader'?1.8:1.3),bias:q.k,es:sea?[.08,.25,-.12]:swim?[.2,.12,.3]:[.18,.1,.28,.4,.55],top:sea?.5:.62,best:sea?.08:S<.5?.28:.18,side:d.form==='jelly'?undefined:q.a.h,near:sea?(d.form==='jelly'?glideSpeed(d):fishSpeed(d))/OWN.rate:0,mates:own&&!sea?G.list.filter(b=>b!==q.a).slice(0,24).map(b=>thing(b,d)):null});   /* (by itself: also the swimmers beside it must show) */
  if(s&&(!best||s.w<best.w)){best={...s,mode:'still',G,a:q.a,S,f:fr,t,def:d,aim:o=>q.blind&&best.a.px===undefined?(o[0]=t.x,o[1]=t.y,o[2]=t.z):spotOf(best.a,d,o)};if(q.blind)best.look=true}}
 return best}

/* ALONG: where the school will be when the eye comes (its own way, world.js), and the side of it and the height from which it shows */
const SL=[0,0,0,0];
const ahead=(G,s,a)=>{const d=G.d;if(CETF[d.form])return a?sails(G,a,s,SL):null;if(d.form!=='school'||G.th===undefined)return null;way(G.g,G.m,G.th+G.g.dir*(d.speed||1.5)*(G.pace||1)*s/G.vm);return WY};
function* along(Gs){let best=null;const tick=slow();
 for(const G of Gs){const d=G.d,S=d.size||d.span;if(own&&(d.form==='school'?fishSpeed(d)*(G.pace||1):glideSpeed(d))>CALM.sea*.8)continue;   /* by itself it swims beside none that is faster than it goes */
  /* a grown one, at the side of the school */
  const a=G.list.reduce((p,q)=>q.s>.8&&(p.s<=.8||Math.abs(q.r2-.5)>Math.abs(p.r2-.5))?q:p);
  const b=clamp(3.2+4.2*S,4.5,sight()*.34),f=clamp(.17+S*.11,.2,.5);
  /* from where it is now, and some seconds on: the first place the eye can be at as soon as the school */
  let s=0,x=0,z=0;for(let i=0;i<40;i++){s=i*1.5;const c=ahead(G,s);if(c){x=c[0];z=c[1]}else if(a.px!==undefined){x=a.px;z=a.pz}else{x=G.g.cx;z=G.g.cz}if(trip(x,z,eye.y)<s+3)break}
  const hd=ahead(G,s)?Math.atan2(WY[3]*G.g.dir,WY[2]*G.g.dir):a.h||0,y=G.y!==undefined&&G.y!==null?G.y:a.py!==undefined?a.py:groundAt(W,x,z)+G.g.alt;
  const t={x,y:y-S*.2,z,h:S*.4,w:S*.7};
  for(const side of [1,-1])for(const fw of [.35,0,.8,-.4])for(const k of [1,1.5,.6]){const D=own?Math.min(b*k*OWN.farSea,sight()*.5):b*k,an=hd+side*(TAU/4-fw),px=x+Math.cos(an)*D,pz=z+Math.sin(an)*D;if(tick())yield;if(!inReach(px,pz))continue;const g=lowest(W,px,pz),py=clamp(y+D*.06,g,SURF-2.2);if((py-y)/D>.7||own&&Math.abs(wrap(Math.atan2(x-px,-(z-pz))-eye.yaw))>OWN.turn)continue;
   const sh=shown(t,px,py,pz,around(x,z,D+4),true),Z=lensFor(S,D,f);if(share(S,D,Z)<LEAST)continue;const w0=trip(px,pz,py)*.055+(1-sh)*2.5+Math.abs(fw-.35)*.4+(k-1)*.6+(Math.hypot(px-eye.x,pz-eye.z)>Math.hypot(x-eye.x,z-eye.z)?.6:0);
   if(sh>(own?.75:[.3,.1,0][loose])&&(!best||w0<best.w))best={mode:'along',G,a,S,f,d:D,Z,w:w0,x:px,z:pz,y:py,r1:sink(px,pz,py)||9,ox:Math.cos(an)*D,oz:Math.sin(an)*D,oy:D*.06,def:d,t,aim:o=>{const A=best.a;if(A.px===undefined){o[0]=x;o[1]=y;o[2]=z}else spotOf(A,d,o)}}}}
 return best}

/* WHALES: the one that comes up soonest after the eye is there, and a place over the water beside where that will be */
function* whales(Gs){let best=null;const tick=slow();
 for(const G of Gs){const d=G.d,L=d.size,S=L*.33,f=L>=5?.2:.16;
  for(const a of G.list.slice(0,6)){const bs=breaths(G,a,150);if(tick())yield;
   for(const D of L>=5?[clamp(L*4.5,26,62),clamp(L*7,45,95),90,130,170]:[L*9+4,L*15,60,100,140]){const Z=lensFor(S,D,f);if(share(S,D,Z)<LEAST*1.2)continue;
    for(const b of bs)for(let k=0;k<13;k++){const an=k<12?k*TAU/12:Math.atan2(W.mid[1]-b[2],W.mid[0]-b[1]),x=b[1]+Math.cos(an)*D,z=b[2]+Math.sin(an)*D;if(!inReach(x,z))continue;
     const y=Math.max(height(x,z)+2,SEA+D*.13),T=trip(x,z,y),lead=b[0]-T;if(lead<2)continue;const t={x:b[1],y:SEA,z:b[2],h:L*.08,w:L*.3};
     /* a whale may not swim up to the eye while it looks; beside dolphins the eye goes along (ride) */
     if(L>=5&&bs.some(q=>q[0]>b[0]&&q[0]<b[0]+30&&Math.hypot(q[1]-x,q[2]-z)<D*.55))continue;
     const w=b[0]*.03+D*.006-.25*(Math.cos(an)*SUNH[0]+Math.sin(an)*SUNH[2]);if(best&&w>=best.w)continue;const pl=around(b[1],b[2],D+4);if(shown(t,x,y,z,pl,true)<.6||!free(x,z,y,26))continue;
     best={mode:'whale',G,a,S,f,d:D,Z,x,z,y,r1:26,w,t,def:d,at:now+b[0],ride:L<5&&G.rt.R>7,ox:x-b[1],oz:z-b[2],oy:y-SEA,
      /* those of a narrow channel go round a ring of a few metres: it looks at the middle of that */
      aim:L<5&&G.rt.R<=7?o=>{o[0]=G.rt.cx;o[1]=SEA+.1;o[2]=G.rt.cz}:o=>spotOf(a,d,o)}}
    if(tick())yield;if(best&&best.G===G&&best.a===a)break}}}
 return best}

/* BIRDS IN THE AIR, and the fish that swim faster than the eye (a bluefin tuna, a common dolphin). The ways of some of the birds over the next two minutes; for moments along them, places some way ahead of the bird on the line it flies at that moment (or behind it): how long it
   stays in a picture that turns evenly, no faster than the lens allows, and large enough. The longest, soonest one is taken. SPAN: how many seconds of it are enough */
const SPAN=4,ST=.5,NS=260;
function* birds(Gs){let best=null;const tick=slow(),t0=now-T0,P=[0,0,0];
 for(const G of Gs){const d=G.d,n=G.list.length,own=d.form==='soar'||d.swirl,m=Math.min(n,own?d.swirl?14:6:3),fish=d.form==='school',ys=fish?null:aloft(G,t0,NS,ST);if(tick())yield;if(fish&&G.th===undefined||G.down&&lands(G,d,t0,NS*ST))continue;   /* (nor a flock that comes down meanwhile) */
  for(let q=0;q<m;q++){let i=own?Math.floor(q*n/m):Math.floor(n*(.15+.35*q));for(let j=0;j<6&&(G.list[i].s||1)<.9;j++)i=(i+1)%n;const S=(d.span||d.size*.7)*(G.list[i].s||1),X=new Float64Array(NS*3);
   if(fish)swimsTo(G,G.list[i],X);else for(let k=0;k<NS;k++){birdAt(G,d,i,t0+k*ST,ys[k],P);X.set(P,k*3)}if(tick())yield;
   for(let k=24;k<NS-24;k+=4){const o=k*3,vx=X[o+3]-X[o-3],vz=X[o+5]-X[o-1],ul=Math.hypot(vx,vz)||1,v=ul/ST/2;if(tick())yield;
    for(const be of fish?ABEAM:BEARS){const c=Math.cos(be),n=Math.sin(be),ux=(vx*c-vz*n)/ul,uz=(vz*c+vx*n)/ul;
     for(const D of fish?[22,28,36]:[28,40,56,76,100,130,165]){const x=X[o]+ux*D,z=X[o+2]+uz*D;if(!inReach(x,z))continue;const go=Math.hypot(x-eye.x,z-eye.z)/(pace()*.93)+4.5,y=fish?clamp(X[o+1]-D*.06,lowest(W,x,z),SURF-2.2):Math.max(height(x,z)+5,X[o+1]-D*Math.max(.05,.22*Math.min(1,(11/v)**3)));if(k*ST<go)continue;
      for(const f of fish?[LEAST*1.15,LEAST*1.5,LEAST*2]:[LEAST*1.45,LEAST*1.9,LEAST*2.7]){const Z=Math.max(1,f*2*TAN25*D/S);if(Z>ZMAX)continue;
       /* not if it goes by faster than the head may turn and the picture is wide, and nothing that could not be better than what there is */
       const hf=TAN25/Z,w0=k*ST*.02-1.9-Math.abs(n)*1.3+Z*.07;if(v*Math.abs(n)/D>5.5*TAU/360/Z+hf*1.9/SPAN||best&&w0>=best.w)continue;
       const r=passes(X,k,x,y,z,S,Z);if(!r)continue;
       /* the eye has to be there, its head turned and the lens drawn in, before they come */
       const t=Math.max(trip(x,z,y),Math.abs(wrap(r[2]-cam.yaw))*57.3/5.2+3)+Math.log(Z)/ZRATE+1.5,j0=Math.max(r[0],Math.ceil(t/ST));if(r[1]-j0<SPAN/ST)continue;
       const len=(r[1]-j0)*ST,w=w0+1.9-Math.min(len,12)*.16+(c<0?.25:0)+(fish||skyAt(x,y,z,r[2]+r[4]*len/2,r[3]+r[5]*len/2)?0:.6);if(best&&w>=best.w)continue;const r1=sink(x,z,y);if(!r1)continue;
       const pl=around(x,z,60);let ok=true;for(const j of [j0,(j0+r[1])>>1,r[1]])if(shown({x:X[j*3],y:X[j*3+1]-.2,z:X[j*3+2],h:.4,w:S},x,y,z,pl,true)<.8)ok=false;if(!ok)continue;
       best={mode:'air',G,a:G.list[i],i,S,d:D,Z,f,x,z,y,r1,w,def:d,t0:T0+(t0+r[0]*ST),t1:T0+(t0+j0*ST),t2:T0+(t0+r[1]*ST),line:r.slice(2),len}}}}}
  if(tick())yield}}
 return best}
/* the way of a fish of a school that travels, as fishes.js has it swim */
function swimsTo(G,a,X){const g=G.g,d=G.d,lag=(a.r-.5)*G.len,lat=(a.r2-.5)*G.wid*2,up=a.py===undefined?0:a.py-G.y;let th=G.th,y=G.y;
 for(let k=0;k<NS;k++){way(g,G.m,th);const vm=Math.hypot(WY[2],WY[3])||1;way(g,G.m,th-g.dir*lag/vm);const l=Math.hypot(WY[2],WY[3])||1;X[k*3]=WY[0]-WY[3]*g.dir/l*lat;X[k*3+2]=WY[1]+WY[2]*g.dir/l*lat;X[k*3+1]=y+up;
  for(let j=0;j<5;j++){way(g,G.m,th);y+=(Math.min(groundAt(W,WY[0],WY[1])+g.alt,SURF-1.5-d.size*.5)-y)*.3*ST/5;th+=g.dir*(d.speed||1.5)*ST/5/(Math.hypot(WY[2],WY[3])||1)}}}
/* from which sides of its way a bird is looked at: from ahead of it, and the more from the side the better it shows; or from behind.
   A fish is thin from before: it is seen from the side or it is not seen */
const BEARS=[.75,-.75,.4,-.4,.2,-.2,0,Math.PI-.6,Math.PI+.6],ABEAM=[1.1,-1.1,.85,-.85,1.5,-1.5,Math.PI-.9,Math.PI+.9];
/* is there sky behind what stands at this yaw and pitch, or the land */
const skyAt=(x,y,z,yaw,pitch)=>{const s=Math.sin(yaw),c=-Math.cos(yaw),t=Math.tan(pitch-.03);for(let d=40;d<900;d*=1.35)if(height(x+s*d,z+c*d)>y+t*d)return false;return pitch>-.02};
/* the samples from which to which the bird of way X is in an even sweep of the picture, about sample k, seen from (x, y, z) through lens Z; and that sweep: the yaw and pitch at the first, and how fast each changes */
const AZ=new Float64Array(NS),EL=new Float64Array(NS);
function passes(X,k,x,y,z,S,Z){const half=Math.atan(TAN25/Z),hx=Math.min(half*clamp(camera.aspect,.6,1.8)*.8,.8),hy=half*.62,most=5.5*TAU/360/Z,ok=j=>{const o=j*3,dx=X[o]-x,dz=X[o+2]-z,h=Math.hypot(dx,dz),d=Math.hypot(h,X[o+1]-y);if(d<(UNDER?4:9)||share(S,d,Z)<LEAST*(UNDER?1.05:1.33))return false;AZ[j]=Math.atan2(dx,-dz);EL[j]=Math.atan2(X[o+1]-y,h);return EL[j]<.75};
 if(!ok(k))return null;let a=k,b=k;const base=AZ[k];AZ[k]=0;let r0=0,e0=EL[k],rz=0,re=0;
 const fit=(a,b)=>{const T=(b-a)*ST||1;rz=clamp((AZ[b]-AZ[a])/T,-most,most);re=clamp((EL[b]-EL[a])/T,-most*.6,most*.6);let lo=1e9,hi=-1e9,l2=1e9,h2=-1e9;for(let j=a;j<=b;j++){const u=AZ[j]-rz*(j-a)*ST,v=EL[j]-re*(j-a)*ST;if(u<lo)lo=u;if(u>hi)hi=u;if(v<l2)l2=v;if(v>h2)h2=v}r0=(lo+hi)/2;e0=(l2+h2)/2;return hi-lo<hx*1.7&&h2-l2<hy*1.7};
 let go=3,s=null;while(go&&b-a<32){
  if(go&1){const j=b+1;if(j<NS&&ok(j)){AZ[j]=wrap(AZ[j]-base);if(fit(a,j)){b=j;s=[r0,e0,rz,re]}else go&=2}else go&=2}
  if(go&2){const j=a-1;if(j>=0&&ok(j)){AZ[j]=wrap(AZ[j]-base);if(fit(j,b)){a=j;s=[r0,e0,rz,re]}else go&=1}else go&=1}}
 if(!s)return null;fit(a,b);return[a,b,base+r0,e0,rz,re]}

/* EACH FRAME, before the eye moves */
const A=[0,0,0],M={x:0,y:0,z:0,vx:0,vy:0,vz:0,ry:0,rp:0,a:null,mem:null},hold=p=>p.mode==='whale'?18:p.mode==='air'?1e9:LOOK;
function begin(p,e){const was=V.ph;V.e=e;V.p=p;V.ph='go';V.why='';V.t=0;V.hold=hold(p);V.up=0;V.hid=V.hid2=0;V.fast=0;V.need=p.need||0;if(!was)V.by=V.w=0;V.chk=0;V.seen=1;V.f=0;M.a=null;eye.goal={x:p.x,z:p.z,y:p.y,r1:p.r1,keep:true,there:false,vx:0,vz:0};eye.still=0;if(!was)eye.gk=0}
export function tend(dt,time){now=time;
 /* a few milliseconds: for what was clicked, or else for the names */
 const g=hunt||again||muse||reg,t0=performance.now(),ms=hunt?5:again?2.5:muse?3:2;own=g===muse||g===again&&V.own;fresh=g===hunt&&past.length>0;
 if(g)do{const r=g.next();if(r.done){if(g===muse){muse=null;const v=r.value;   /* a place for its own look: it leaves its loop, calmly, and looks for as long as OWN says */
    if(v&&!V.ph&&!V.want&&!eye.pause&&!eye.keys&&!eye.held&&mayOwn()){V.own=true;eye.calm=true;lastOwn=v.e;seenAt.set(v.e,now);V.stay=false;V.tries=V.moved=0;V.got=false;again=null;begin(v.p,v.e);V.hold=OWN.look}}
   else if(g===hunt){hunt=null;const e=V.want;V.want=null;if(r.value){if(past.length)V.tries=V.moved=0,V.got=false;begin(r.value,e)}else if(past.length)past=[];else{V.why='none';if(e){e.go=false;tellAll()}if(V.stay)eye.pause=true}}else if(g===again){again=null;if(V.ph&&r.value){const h=V.hold;begin(r.value,V.e);V.hold=h}else V.tries=9}else reg=null   /* nothing better: it goes on to what it was sent to */;break}}while(performance.now()-t0<ms);own=fresh=false;
 const L=V.lens,p=V.p;let want=0;
 if(V.ph){
  if(!eye.goal||!eye.goal.keep){quit('steered');V.stay=false;V.own=false}
  else if(V.ph==='stay'){if(!eye.pause){quit('space');eye.idle=WAIT-1}}
  else{/* Space on the way: it all stands still until it is pressed again */const still=eye.pause&&V.ph==='go';if(!still)V.t+=eye.pause?0:dt;want=V.w=attend(p,still?0:dt);if(V.ph==='go'||V.ph==='look')want=clamp(want+V.by,0,Math.log(ZMAX));if(still)eye.gaze.off=true}}
 /* steered by hand it keeps the lens it had when it was taken over, or that the wheel gives it, until it is time to go back */
 if(eye.hand&&!V.ph){if(eye.idle>HOLD&&!eye.pause)V.mine=null;else want=V.mine??=L.c}else V.mine=null;
 /* the lens: what it makes for moves no faster than ZRATE, and it goes after that on a damped spring; both quicker while the wheel turns */
 V.quick=Math.max(0,V.quick-dt);
 {const q=smooth(0,.8,V.quick),zr=lerp(V.own?OWN.zrate:ZRATE,1.6,q),c=clamp((want-L.c)*lerp(1.2,5,q),-zr,zr)*dt,w=lerp(1.2,5,q);L.c+=c;const h=Math.min(dt,.1),n=L.v+w*(L.d-L.c),k=Math.exp(-w*h),e=L.d-L.c;L.d=L.c+(e+n*h)*k;L.v=(L.v-w*n*h)*k;V.zoom=L.d<1e-5?1:Math.exp(L.d)}
 return V.zoom}
/* looks after the eye on its way and as it looks: where to, what at, and how far the lens may draw in. Gives ln of the lens */
function attend(p,dt){if(p.G&&p.G.of&&p.G.left<6&&V.ph!=='out')out('time');const g=eye.goal,G=p.G,hand=eye.held||eye.turn[0]||eye.turn[1];V.hand=hand?2.5:Math.max(0,V.hand-dt);
 const air=p.mode==='air';if(!air)p.aim(A);if(!air&&!Number.isFinite(A[0]+A[1]+A[2]))return out('lost');
 /* what it looks at, smoothed, and how fast that moves; another one of the herd is taken up without a jump */
 if(!air){const k=Math.min(1,dt/.5);if(M.a!==p){M.a=p;M.x=A[0];M.y=A[1];M.z=A[2];M.vx=M.vy=M.vz=M.ry=M.rp=0;M.mem=p.a}
  if(M.mem!==p.a){M.mem=p.a;M.x=A[0];M.y=A[1];M.z=A[2]}
  const ox=M.x,oy=M.y,oz=M.z;M.x+=(A[0]-M.x)*k+M.vx*dt*(1-k);M.y+=(A[1]-M.y)*k+M.vy*dt*(1-k);M.z+=(A[2]-M.z)*k+M.vz*dt*(1-k);
  if(dt>0){const q=Math.min(1,dt/1.2),u=(M.x-ox)/dt,v=(M.y-oy)/dt,w=(M.z-oz)/dt,l=Math.hypot(u,v,w);if(l<9){M.vx+=(u-M.vx)*q;M.vy+=(v-M.vy)*q;M.vz+=(w-M.vz)*q}}}
 const dx=M.x-eye.x,dz=M.z-eye.z,dh=Math.hypot(dx,dz),d=Math.hypot(dh,M.y-eye.y);let Z=p.Z,err;
 if(air){const [y0,e0,ry,rp]=p.line,s=clamp(now-p.t0,p.t1-p.t0-3,p.t2-p.t0+2),on=now>p.t1-3&&now<p.t2+2;
  /* where a fish really is by then may differ a little from what was reckoned (a bird is where it was reckoned to be): the sweep is shifted, so that it stays inside the picture */
  if(p.a.px!==undefined&&now>p.t1-1&&now<p.t2+1){const a=p.a,f=a.px!==undefined,h=Math.atan(TAN25/Math.max(V.zoom,1.2)),u=(f?a.px:a.x)-eye.x,v=(f?a.pz:a.z)-eye.z,w=(f?a.py:a.y)-eye.y,k=Math.min(1,dt*1.5),out=(e,m)=>Math.abs(e)>m&&Math.abs(e)<.8?e-Math.sign(e)*m:0;
   p.oy=(p.oy||0)+out(wrap(Math.atan2(u,-v)-y0-ry*s-(p.oy||0)),h*.75)*k;p.op=(p.op||0)+out(Math.atan2(w,Math.hypot(u,v))-e0-rp*s-(p.op||0),h*.5)*k}
  eye.gaze={yaw:y0+ry*s+(p.oy||0),pitch:e0+rp*s+(p.op||0),ry:on?ry:0,rp:on?rp:0,off:V.hand>0}}
 else{const ev=eye.free?[eye.px.v,eye.vy,eye.pz.v]:[0,0,0],rx=M.vx-ev[0],rz=M.vz-ev[2],ry=(rz*dx-rx*dz)/Math.max(dh*dh,1),pt=Math.atan2(M.y-eye.y,dh),rp=((M.vy-ev[1])*dh-(M.y-eye.y)*(rx*dx+rz*dz)/Math.max(dh,1))/Math.max(d*d,1),q=V.hand?0:1;
  M.ry+=(ry-M.ry)*Math.min(1,dt/.5);M.rp+=(rp-M.rp)*Math.min(1,dt/.5);const lim=.12;eye.gaze={yaw:Math.atan2(dx,-dz),pitch:pt,ry:clamp(M.ry,-lim,lim),rp:clamp(M.rp,-lim,lim),off:!q};Z=lensFor(p.S,d,p.f);if(V.own)Z=Math.min(OWN.zmax,Math.max(Z,V.need))}
 /* ALONG: the place beside it moves with it */
 if(p.mode==='along'||p.ride){const c=p.ride||p.a.px!==undefined,rem=Math.hypot(g.x-eye.x,g.z-eye.z)/pace(),s=Math.min(rem,30),f=ahead(G,s,p.a),near=c&&rem<4;
  /* once it has met them it keeps beside them, or behind the fast ones, and does not make for where they will be again unless it has lost them */
  if(near)p.met=true;else if(V.ph!=='look'&&d>p.d*4)p.met=false;
  if(c&&p.met||!f){if(c){const k=V.ph==='look'?0:smooth(1,4,rem),fx=f?lerp(M.x,f[0],k):M.x,fz=f?lerp(M.z,f[1],k):M.z;g.x=fx+p.ox;g.z=fz+p.oz;g.y=M.y+p.oy;g.vx=M.vx*(1-k);g.vz=M.vz*(1-k)}}else{g.x=f[0]+p.ox;g.z=f[1]+p.oz;if(!p.ride&&G.y!==null&&G.y!==undefined)g.y=G.y+p.oy;g.vx=g.vz=0}
  {const r=Math.hypot(g.x-W.mid[0],g.z-W.mid[1]);if(r>RM){const k=RM/r;g.x=W.mid[0]+(g.x-W.mid[0])*k;g.z=W.mid[1]+(g.z-W.mid[1])*k}}
  if(p.ride)g.y=p.y;else g.y=Math.min(g.y,SURF-2);g.run=V.ph==='look'||p.def.speed>2.4||Math.hypot(g.x-eye.x,g.z-eye.z)<p.d}
 err=Math.hypot(wrap(eye.gaze.yaw-eye.gy.d)*Math.cos(eye.gp.d),eye.gaze.pitch-eye.gp.d);
 const there=p.mode==='along'||p.ride?Math.hypot(g.x-eye.x,g.z-eye.z)<Math.max(3,p.d*.35):Math.hypot(g.x-eye.x,g.z-eye.z)<(UNDER?1:Math.max(1.5,p.d*.12))&&Math.abs(eye.y-g.y)<(UNDER?1:Math.max(1,p.d*.1))||g.there&&Math.abs(eye.y-g.y)<3;
 if(V.ph==='out'){if(V.zoom<1.45){const stay=V.stay;V.stay=false;eye.gaze=null;
   if(stay){eye.pause=true;V.ph='stay'}else{quit(V.why);eye.idle=WAIT-1}}return 0}
 /* once a second: is it still seen; a herd that has walked on, or one that another beast or a bush hides, is looked for anew before the lens draws in */
 if((V.chk-=dt)<=0&&!air){V.chk=1;const still=p.mode==='still'&&G;
  if(still&&!there&&V.zoom<1.15&&!again&&!eye.pause&&V.tries<9){const q=p.a,t=q.px===undefined&&p.look?p.t:thing(q,G.d);if(V.moved<4&&Math.hypot(t.x-p.t.x,t.z-p.t.z)>p.d*.4||p.look&&q.px!==undefined){V.moved++;again=twice(V.e)}}
  if(there||d<p.d*1.6){const a=p.a,t=!G||a.px===undefined&&SEAF[G.d.form]?p.t:CETF[G.d.form]?{x:A[0],y:SEA,z:A[2],h:p.S*.2,w:p.S}:thing(a,G.d);V.seen=shown(t,eye.x,eye.y,eye.z,around(t.x,t.z,d+3));if(V.own&&legs(t,eye.x,eye.y,eye.z)<OWN.grass-.1)V.seen=Math.min(V.seen,.5);V.hid=V.seen<(V.own?OWN.seen-.2:Math.min(.4,(p.seen||1)*.6))?V.hid+1:0;   /* (one found half hidden, with nothing better to be had, is looked at so) */
   /* hidden: another of the herd that shows, near by */
   if(V.hid>1&&G&&!CETF[G.d.form]){let b=null,bk=1e9;for(const o of G.list){if(o===a||SEAF[G.d.form]&&o.px===undefined)continue;const q=thing(o,G.d),e=Math.hypot(q.x-t.x,q.z-t.z);if(e<bk&&e<p.d*.8&&shown(q,eye.x,eye.y,eye.z,around(q.x,q.z,d+6))>=(V.own?OWN.seen:.6)){bk=e;b=o}}if(b){p.a=b;V.hid=0}}
   /* by itself: another of the herd that has gone behind something is kept out of the picture by a longer lens; where that cannot be, it lets go */
   if(V.own&&G&&!SEAF[G.d.form]&&!CETF[G.d.form]){V.need=tight(G.list.filter(o=>o!==p.a).slice(0,24).map(o=>thing(o,G.d)),t,eye.x,eye.y,eye.z,around(t.x,t.z,d+3),OWN.seen-.2);V.hid2=V.need>Math.min(OWN.zmax,.6*d*2*TAN25/p.S)?V.hid2+1:0}}}
 const late=V.t>(V.own?90:p.mode==='still'?110:p.mode==='whale'?210:170);
 if(air){/* the birds have passed, or the eye came too late for them: for the next */
  if(again)return 0;if(now>p.t1-1&&(!there||err>.25)&&V.zoom<1.3&&++V.tries<4){again=search(V.e);return 0}
  /* were they really in the picture: if not, for the next */
  {const a=p.a,f=a.px!==undefined,u=(f?a.px:a.x)-eye.x,v=(f?a.pz:a.z)-eye.z,h=Math.atan(TAN25/V.zoom);if(V.f&&Math.abs(wrap(Math.atan2(u,-v)-eye.gy.d))<h*1.4&&Math.abs(Math.atan2((f?a.py:a.y)-eye.y,Math.hypot(u,v))-eye.gp.d)<h)V.got=true}
  if(now>p.t2+.6&&!V.got&&++V.tries<4){V.ph='go';V.f=0;again=search(V.e);return 0}
  if(now>p.t2+.6||late)return out('time');V.f=now>=p.t1&&now<=p.t2?share(p.S,p.d,V.zoom):0;if(V.f)V.ph='look';return there||Math.hypot(p.x-eye.x,p.z-eye.z)<8?Math.log(Math.min(Z,Math.max(1,.5/Math.max(err,.02)))):0}
 V.f=share(p.S,d,V.zoom);
 if(late)return out('late');
 if(!there&&V.ph!=='look')return p.mode==='along'&&dh<p.d*1.5?Math.log(Math.min(Z,1.5)):0;
 if(p.mode==='whale'){const top=p.a.top>SEA+p.def.size*.03;if(now<p.at-9&&V.ph!=='look')return Math.log(Math.min(Z,1.3));if(top&&V.ph==='look')V.up+=dt;}
 const rate=Math.hypot(eye.gaze.ry,eye.gaze.rp)*360/TAU,zr=Math.min(Z,rate>.2?Math.max(1,5.2/rate):99),zl=Math.min(zr,Math.max(1,.2/Math.max(err,.02)));
 if(V.ph!=='look'&&V.zoom>zr*Math.exp(Math.min(0,V.by))*.9&&err<.3*Math.atan(TAN25/Z))V.ph='look';
 /* by itself it follows nothing that asks for a faster turn than is calm, and looks at nothing that has gone behind something: it lets go, or on its way there looks for another place once */
 if(V.own){V.fast=V.ph==='look'&&rate>1.5?V.fast+dt:0;if(V.fast>2.5)return out('fast');if(V.ph==='look'&&(V.hid>2||V.hid2>2))return out(V.hid>2?'hid':'mates');
  if(V.ph==='go'&&V.hid>2&&!again){if(V.tries<2){V.tries++;again=twice(V.e)}else return out('hid')}}
 /* a hand on the picture, or Space: it stays as long as it is held */
 if(V.ph==='look'&&!V.hand&&!eye.pause)V.hold-=dt;
 if(p.mode==='whale'){/* some breaths, and the dive after them */if(V.ph==='look'&&(V.up>4&&V.hold<4&&!(p.a.top>SEA)||V.hold<-45))return out('time')}
 else if(V.hold<=0)return out('time');
 /* hidden, by what it walked behind: it looks for another place, or another one; after that it goes back */
 if(!V.own&&V.hid>2&&G&&!again&&!eye.pause){if((V.ph==='go'||V.hold>LOOK-7)&&V.tries<4){V.tries++;again=twice(V.e)}else if(V.hid>4&&V.ph==='look')return out('hid')}
 if(V.hid&&V.ph==='go'&&V.tries<4)return 0;
 /* one that walks up to the eye: the eye gives way */
 if(p.mode==='still'&&G&&dh<p.d*.62&&!UNDER){const k=p.d*.75/Math.max(dh,1),x=M.x-dx*k,z=M.z-dz*k;if(inReach(x,z)&&free(x,z,g.y,6)){g.x=x;g.z=z}}
 return Math.log(zl)}
function out(why){V.ph='out';V.why=why;return 0}
