// The window: which world is on the easel, the eye that drifts over it, and the few words that show while the mouse moves.
import {makeWorld,kindOf,SEA,TAU,clamp,lerp,smooth} from './world/world.js';
import {eye,spot,enter,ride,head,drag,back,park} from './eye/eye.js';
import * as paint from './paint/paint.js';
import {lineup} from './plants/flora.js';
import {stand} from './plants/seabed.js';
import {TAN25,clear,through,hidden,sightOf,post} from './eye/sight.js';
import {census,herds,groups} from './animals/fauna.js';
import {visit,visitOf,names,send,tend,space,OWN,ponder,pondering,drop,wheel} from './eye/visit.js';
import {fill,mark,rest,tone,caption} from './ui.js';
import {U} from './paint/brush.js';

const cam=paint.cam,KEY='paintedworld.seed';
let W=null,now=0,last=0,veil=1,next=0;   /* next: the number of the world that waits for the canvas to be bare */
const store={get(){try{return localStorage.getItem(KEY)}catch(e){return null}},set(v){try{localStorage.setItem(KEY,v)}catch(e){}}};
const fromHash=()=>{const n=parseInt(location.hash.slice(1),10);return n>0?n:0};

/* THE EYE. It goes round the land on its loop, or where the keys send it and then back (eye.js). Now and then it looks closer at something by itself: it leaves its loop a little for a place
   from which the animals stand clear, looks, and comes back (wander, below; the finding is visit.js's, the same as for a click on a name). A world may begin off the loop, at a group that the loop never shows (first in world.js): the eye stands there as the world is painted, looks closer
   once the animals have come, and then makes for its loop */
function setEye(){const n=near;n.G=null;n.on=0;n.wait=25;n.first=null;sightOf(W);enter(W,stand,post);visitOf(W,lists);
 const f=W.eye.first;if(f&&!n.off&&OWN.roam>0){const dx=f.lx-f.x,dz=f.lz-f.z;park(f.x,f.z,f.y,Math.atan2(dx,-dz),Math.atan2(f.ly-f.y,Math.hypot(dx,dz)));n.first=groups()[f.g]||null}
 place(0)}
function place(dt){if(eye.fixed)return;tend(dt,now);   /* visit.zoom: the lens */
 if(ride(dt))near.wait=Math.max(near.wait,12);   /* it has just left its loop, steered or for a name: no look of its own soon after */
 cam.x=eye.x;cam.y=eye.y;cam.z=eye.z;wander(dt);head(dt,0,0,visit.zoom);
 cam.yaw=eye.yaw;cam.pitch=eye.pitch;cam.fov=2*Math.atan(TAN25/visit.zoom)*360/TAU}

/* IT LOOKS CLOSER BY ITSELF. Back on its loop, after a while (OWN.every), it asks for a kind to look at and a place to look from (ponder in visit.js, a few milliseconds a frame); when one is
   found it goes there as calmly as it drifts (eye.calm; CALM in eye.js), looks, and joins its loop again. How far it leaves, how long it looks and how often: OWN in visit.js. For measuring,
   near.on says that it is at a look (from the moment it leaves until the lens opens), near.G at which group, near.why why the last one ended; near.off keeps it from looking */
function wander(dt){const n=near,V=visit;if(V.own&&!eye.calm)V.own=false;   /* someone took over */
 const on=V.own&&V.ph&&V.ph!=='out'?1:0;if(n.on&&!on)n.wait=OWN.every[0]+Math.random()*(OWN.every[1]-OWN.every[0]);n.on=on;if(V.own&&V.p){n.G=V.p.G||null;n.why=V.why}
 if(n.off&&(n.on||pondering()))drop('off');if(!eye.calm)n.first=null;
 if(V.ph||V.want||pondering())return;
 const may=()=>!n.off&&!next;
 if(eye.calm){   /* out by itself: where the world began, or on its way back, calmly until it is all the way back */
  if(n.first&&n.off)n.first=null;   /* it may not look closer: it does not wait where it began */
  if(n.first){if(may()&&!eye.pause&&now-paint.T0>OWN.first){ponder(n.first,may);n.first=null}return}
  if(eye.goal&&eye.goal.park){eye.goal=null;eye.idle=7}   /* nothing to look at where the world began: it makes for its loop */
  if(back()){eye.calm=false;V.own=false}}
 /* it may leave again before its head is all the way back, once it is on its loop and near where the loop has it */
 if(!may()||!(OWN.roam>0)||eye.free||eye.pause||eye.keys||eye.held||Math.hypot(eye.px.d,eye.pz.d)>6||Math.hypot(eye.gy.d,eye.gp.d)>.6)return;
 if((n.wait-=dt)<=0){n.wait=7;ponder(null,may)}}

const near={G:null,first:null,on:0,wait:25,why:'',off:false};

/* THE WORDS */
const $=id=>document.getElementById(id);
const said=()=>{if(W)$('seed').textContent='world '+W.seed+(fps===30?'':' · '+fps+' frames a second')};
function words(){$('title').textContent=W.title;$('sub').textContent=W.sub+' · '+W.where;said();
 lists();document.title=W.title+' · Landskip'}
/* the two lists (ui.js writes them). A name is a button: it can be clicked once it is known that the eye can be sent there (visit.js reckons that in the first seconds of a world), and is plain text until then, or for good */
function lists(){const pick=e=>{if(!next)send(e);list();awake(10000)};fill('fauna',names.who,W,pick);fill('flora',names.grows,W,pick)}
/* ?sky=night in the address gives every world of this visit that sky (SKIES in world.js: fair, before, behind, noon, grey, mist, rain, storm, snow, night), for looking at
   one; PW.sky('mist') opens the world that is on the easel again under it. Neither shows on the page */
const askSky=new URLSearchParams(location.search).get('sky'),askView=new URLSearchParams(location.search).get('view');   /* ?view=low or high: every world of this visit opens on that view, where it has room for it (dips in world.js), in place of the one its seed gives. */
function open(seed){const o={...nextOpt};if(askSky&&!o.sky)o.sky=askSky;if(askView&&!o.view)o.view=askView;W=makeWorld(seed,o);nextOpt={};store.set(String(W.seed));saw(W);lap=0;lastT=null;if(fromHash()!==W.seed)history.replaceState(null,'','#'+W.seed);
 paint.setWorld(W,now);setEye();words();tone(U.uSky.value)}
/* A NEW WORLD UNLIKE THE LAST ONES: a number is drawn until its region is none of the last six seen and its shape (LAYOUTS) neither of the last two; the worlds seen are kept
   between visits. Only which number is drawn is chosen this way: a number still gives the same world. If no such number comes up in some hundreds of throws, the shape is let go, then the region */
const SEENKEY='paintedworld.seen',REGIONS=6,SHAPES=2;
let seen=(()=>{try{const a=JSON.parse(localStorage.getItem(SEENKEY));return Array.isArray(a)?a:[]}catch(e){return[]}})();
function saw(W){seen=[[W.biome,W.layout],...seen].slice(0,REGIONS);try{localStorage.setItem(SEENKEY,JSON.stringify(seen))}catch(e){}}
function fresh(){const roll=()=>1+Math.floor(Math.random()*999983),rs=seen.map(x=>x[0]),ls=seen.slice(0,SHAPES).map(x=>x[1]);
 for(let i=0;i<600;i++){const n=roll(),k=kindOf(n);if(rs.includes(k.biome))continue;if(i<300&&ls.includes(k.layout))continue;return n}
 return roll()}
/* opt may name a biome, a layout or a season to have in that world, for looking at one kind: PW.another(7,{biome:'reef',layout:'bank'}) */
let nextOpt={};
/* ON BY ITSELF: once the eye has gone its loop round (eye.period, counted only while it goes along it), another world is painted, when the eye is back on its loop and nobody is looking
   at the page's own things or steering. The owner may keep every world (O, or the panel of the keys), which is kept */
const AUTOKEY='paintedworld.moveon';let lap=0,lastT=null,onward=(()=>{try{return localStorage.getItem(AUTOKEY)!=='0'}catch(e){return true}})();
const said2=()=>{$('onward').textContent=onward?'Stay in each world':'Go on to another world after one round'};
function setOnward(v){onward=v;said2();try{localStorage.setItem(AUTOKEY,v?'1':'0')}catch(e){}}
function round(){if(!W||next||eye.fixed)return;const d=eye.t-lastT;if(lastT!==null&&d>0&&d<2)lap+=d;lastT=eye.t;
 if(onward&&lap>=eye.period&&!eye.pause&&!eye.free&&!eye.calm&&!eye.hand&&!eye.keys&&!eye.held&&!visit.ph&&!isOpen()&&!isAwake())another()}
function another(seed,opt){if(!next){next=seed||fresh();nextOpt=opt||{}}}

/* what stands over the picture shows as long as the mouse moves and some three seconds after; an open list, which is read with the mouse at rest, some nine (a finger does not move over the page: six, and twenty). An open list that has gone shows again with the rest */
let wake=0;const PANELS=['who','grows','keys'],isOpen=()=>PANELS.some(p=>$(p).classList.contains('open')),isAwake=()=>document.body.classList.contains('awake');
const touch=()=>document.body.classList.contains('touch');let woke=0;
function awake(ms){if(!isAwake())woke=performance.now();document.body.classList.add('awake');clearTimeout(wake);wake=setTimeout(()=>{document.body.classList.remove('awake');if(touch())rest()},ms>0?ms:touch()?(isOpen()?20000:6000):isOpen()?9000:3200)}
/* the tap that wakes the buttons is not yet a tap on one of them */
document.addEventListener('click',e=>{if(e.detail&&touch()&&performance.now()-woke<450&&e.target.closest('.ui')){e.stopPropagation();e.preventDefault()}},true);
for(const t of ['mousemove','touchstart','focusin'])addEventListener(t,()=>awake(),{passive:true});
/* one panel at a time; a key shows one that was open and had gone. No id: the open one is put away */
function list(id){const on=!!id&&!($(id).classList.contains('open')&&isAwake());rest();for(const p of PANELS){const o=on&&p===id;$(p).classList.toggle('open',o);$('b'+p).ariaExpanded=String(o)}awake()}
$('bnew').onclick=()=>{if(isOpen())list();another()};
/* a click anywhere puts an open panel away: on the picture (but not at the end of a drag), in the panel, on a name. The buttons do what they say */
{let x=0,y=0;addEventListener('pointerdown',e=>{x=e.clientX;y=e.clientY},true);
 addEventListener('click',e=>{if(e.detail&&isOpen()&&!e.target.closest('#bar')&&Math.hypot(e.clientX-x,e.clientY-y)<8)list()})}
$('bwho').onclick=()=>list('who');$('bgrows').onclick=()=>list('grows');$('bkeys').onclick=()=>list('keys');
/* THE KEYS. Those that steer go by their place on the keyboard (code), so that they lie the same under the hand where the letters do not; the others by their
   letter, or by their place where the keyboard writes no Latin ones. With Ctrl, Alt or the Windows key a key is the browser's. down: those held now */
const STEER={KeyW:['push',1,1],KeyS:['push',1,-1],KeyD:['push',0,1],KeyA:['push',0,-1],KeyE:['push',2,1],KeyQ:['push',2,-1],ArrowRight:['turn',0,1],ArrowLeft:['turn',0,-1],ArrowUp:['turn',1,1],ArrowDown:['turn',1,-1]},down=new Set();
function steer(){eye.push[0]=eye.push[1]=eye.push[2]=eye.turn[0]=eye.turn[1]=0;for(const c of down){const [what,i,v]=STEER[c];eye[what][i]+=v}eye.keys=down.size>0}
/* what Space will do next, said in the panel of the keys */
let held=false;const hold=()=>{if(held!==eye.pause){held=eye.pause;$('hold').textContent=held?'Let the eye drift again':'Hold the eye still'}};
const letAll=()=>{down.clear();steer()};
const KEYS={n:()=>another(),l:()=>list('who'),g:()=>list('grows'),h:()=>list('keys'),escape:()=>{if(isOpen())list()},r:()=>{setFps(fps>30?30:60);awake()},o:()=>{setOnward(!onward);awake()},' ':()=>{eye.pause=!eye.pause;space()},f:()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>{})}};
addEventListener('keydown',e=>{if(e.key==='Tab')awake();if(e.ctrlKey||e.altKey||e.metaKey){letAll();return}
 if(STEER[e.code]){down.add(e.code);steer();e.preventDefault();return}
 const k=e.key.length>1||/[ a-z]/i.test(e.key)?e.key.toLowerCase():e.code.slice(3).toLowerCase();if(KEYS[k]&&!e.repeat)KEYS[k]();if(k===' ')e.preventDefault()});
/* a line in the panel of the keys does what its key does; a cross puts its panel away */
for(const b of document.querySelectorAll?.('[data-press]')||[])b.onclick=ev=>{if(ev.detail)b.blur();KEYS[b.dataset.press]()};
for(const b of document.querySelectorAll?.('.shut')||[])b.onclick=()=>list();
addEventListener('keyup',e=>{if(down.delete(e.code))steer()});
/* a key let go while another window has the keyboard is never heard of */
addEventListener('blur',letAll);document.addEventListener('visibilitychange',()=>{if(document.hidden)letAll()});
addEventListener('hashchange',()=>{const n=fromHash();if(n&&W&&n!==W.seed)another(n)});
{const cv=paint.cv;let px=0,py=0;
 cv.addEventListener('pointerdown',e=>{eye.held=true;px=e.clientX;py=e.clientY;cv.setPointerCapture(e.pointerId);cv.classList.add('drag')});
 cv.addEventListener('pointermove',e=>{if(!eye.held)return;const k=cam.fov*Math.PI/180/innerHeight;drag(-(e.clientX-px)*k,(e.clientY-py)*k);px=e.clientX;py=e.clientY});
 const up=()=>{eye.held=false;cv.classList.remove('drag')};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up)}
/* the wheel: the lens. A notch of a mouse is some 100 (Firefox may count it in lines), a finger on a pad sends many small ones; with Ctrl it is the browser's own */
paint.cv.addEventListener('wheel',e=>{if(e.ctrlKey)return;e.preventDefault();wheel(-clamp(e.deltaY*(e.deltaMode===1?33:e.deltaMode===2?300:1),-240,240)*.0016)},{passive:false});
addEventListener('resize',paint.resize);

/* THE FRAMES: thirty a second is enough for a slow picture, and leaves the machine to other work. Time is counted while the page is
   shown; a hidden page stands still. A machine with power to spare can be given sixty (the button, or R), which it keeps;
   ?fps=60 in the address asks for a rate for that visit alone. */
const FPSKEY='paintedworld.fps',fpsOf=v=>Math.min(120,Math.max(10,+v||30)),askFps=new URLSearchParams(location.search).get('fps');
let fps=fpsOf(askFps||(()=>{try{return localStorage.getItem(FPSKEY)}catch(e){return null}})()),STEP=1000/fps,acc=0,prev=0;
function setFps(v,keep=true){fps=fpsOf(v);STEP=1000/fps;acc=0;said();$('pace').textContent=fps+' frames a second';if(keep)try{localStorage.setItem(FPSKEY,String(fps))}catch(e){}}
function frame(ms){requestAnimationFrame(frame);if(!prev)prev=ms;const el=Math.min(ms-prev,250);prev=ms;acc+=el;if(acc<STEP-1)return;const dt=Math.min(acc,100)/1000;acc=acc>STEP*3?0:acc-STEP;
 step(dt)}
function step(dt){now+=dt;
 /* another world: the canvas goes bare, the new world is laid on it */
 if(next){veil=Math.min(1,veil+dt/1.1);if(veil>=1){open(next);next=0}}else if(veil>0)veil=Math.max(0,veil-dt/1.6);
 paint.setVeil(veil*veil*(3-2*veil));
 place(dt);round();if(PW.chase)PW.chase(cam);paint.render(now,dt);mark(visit.ph&&visit.ph!=='out'?visit.e:null,visit.ph);caption(next?null:visit.e,visit.ph,now);hold()}
setFps(fps,false);said2();
try{paint.resize();next=fromHash()||parseInt(store.get(),10)||fresh();requestAnimationFrame(frame)}
catch(e){console.error(e);$('err').style.display='flex'}
/* a picture of what the eye sees now, for showing the owner: the server (tools/serve.py) writes it as <name>.jpg outside the repo and gives its path back */
async function shot(name){paint.render(now,0);const blob=await new Promise(r=>paint.debug.renderer.domElement.toBlob(r,'image/jpeg',.9));return(await fetch('/shot?name='+encodeURIComponent(name),{method:'POST',body:blob})).text()}
/* the eye set before a herd of a kind, for its picture: on the side the sun is, low, at a place the land and the plants do not hide it from; o.k the herd (else the one seen best), o.pick the next best place,
   from the side where it can, o.d how far (12 of its heights unless the herd is wide: a longer lens keeps flowers at the eye's feet small), o.up how high in the animal's
   own heights (tall grass hides small kinds from low down), o.fov the lens */
function portrait(name,o={}){const all=herds(),hs=all.filter(h=>h.name.toLowerCase().includes(name.toLowerCase()));if(!hs.length)return null;
 const H=paint.H,S=paint.SUNH;
 function view(h){const d=o.d||Math.max(h.r*2.4+h.size*3,h.size*12),ty=h.y+h.size*.55,c=[];
  /* trees and shrubs near the herd, each as a post of its height and crown: one across the line of sight hides it as a hill does, one in the herd hides some of it from anywhere */
  const posts=[];let among=0;for(const p of W.plants){const e=Math.hypot(p.x-h.x,p.z-h.z);if(e>d+h.r+8)continue;const f=W.flora[p.sp];if(!f)continue;const D=f.def,ph=lerp(D.h[0],D.h[1],p.s>.5?Math.min(1,(p.s-.5)*1.6):0);
   if(ph>h.size*.8&&e<h.r+1)among++;posts.push([p.x,p.z,p.y,ph,Math.max(.4,ph*(D.w||.3)*.6)])}
  for(const g of all)if(g.name!==h.name&&!g.up===!h.up)for(const a of g.mem)if(Math.hypot(a.x-h.x,a.z-h.z)<d+h.r)posts.push([a.x,a.z,a.y,g.size,g.size*.6]);   /* and animals of other kinds */
  for(let a=0;a<16;a++){const an=a/16*Math.PI*2,x=h.x+Math.cos(an)*d,z=h.z+Math.sin(an)*d,y=Math.max(Math.max(H(x,z),0)+1.2+h.size*.5,h.y+h.size*(o.up||1.3));let block=0;
   for(let t=.15;t<.95;t+=.1)if(H(x+(h.x-x)*t,z+(h.z-z)*t)>y+(ty-y)*t-.3)block++;
   const vx=h.x-x,vz=h.z-z,end=Math.max(.3,1-h.r*.6/d);
   for(const [px,pz,py,ph,pr] of posts){const t=((px-x)*vx+(pz-z)*vz)/(d*d);if(t<0||t>end)continue;const ly=y+(ty-y)*t;
    if(Math.hypot(x+vx*t-px,z+vz*t-pz)<pr+h.size*.3&&ly>py-.2&&ly<py+ph)block+=t<.4?3:2}
   let side=0;for(const m of h.mem)if(m.h!==undefined)side+=Math.abs(Math.sin(an-m.h))/h.mem.length;   /* from the side, where its build shows */
   c.push({x,y,z,block,sc:Math.cos(an)*S[0]+Math.sin(an)*S[2]+side*1.2-block*5-(y-h.y)/d*2})}
  c.sort((p,q)=>q.sc-p.sc);return{h,d,ty,c,among,sc:c[0].sc-among*4+Math.min(h.n,6)*.3}}
 /* o.k a herd by its number; else the herd that is seen best */
 const v=o.k!==undefined?view(hs[o.k]):hs.map(view).sort((p,q)=>q.sc-p.sc)[0],{h,d,ty}=v,b=v.c[o.pick||0],bx=h.x-b.x,bz=h.z-b.z,fov=o.fov||clamp(2*Math.atan((h.r*1.15+h.size*1.6)/d)*57.3,9,34);
 PW.look(b.x,b.y,b.z,Math.atan2(bx,-bz),Math.atan2(ty-b.y,Math.hypot(bx,bz)),fov);PW.run(.4);return{name:h.name,k:hs.indexOf(h),of:hs.length,n:h.n,far:Math.round(d),fov:Math.round(fov),hidden:b.block,among:v.among}}
/* for the console: PW.chase=cam=>{...} sets the eye anew before every frame, to keep beside an animal that runs (with PW.look first, which holds the eye); PW.run(seconds) paints that much time at once, PW.drift(seconds) only moves the eye (for measuring it), PW.live(seconds) the eye and the animals, without painting, PW.send('Moose') is a click on a name, PW.another(n) opens world n,
   PW.another(n,{biome,layout,season,sky}) that world as another kind, PW.sky(kind) this world under another sky */
window.PW={chase:null,visit,names:()=>names,send:n=>send([...names.who,...names.grows].find(e=>e.name===n)),census,herds,lineup,near,shot,portrait,sky(kind){another(W.seed,{biome:W.biome,layout:W.layout,season:W.season,sky:kind||'fair'})},seeing:{through,hidden,spot,clear},look(x,y,z,yaw,pitch,fov){eye.fixed=true;cam.x=x;cam.y=y;cam.z=z;cam.yaw=yaw;cam.pitch=pitch;if(fov)cam.fov=fov},free(){eye.fixed=false;cam.fov=50},paint,eye,cam,get W(){return W},get now(){return now},another,run(sec,fps=15){for(let i=0;i<sec*fps;i++)step(1/fps)},drift(sec,fps=10){for(let i=0;i<sec*fps;i++)place(1/fps)},live(sec,fps=10){for(let i=0;i<sec*fps;i++){now+=1/fps;place(1/fps);paint.look();paint.hooks.step(1/fps,now,.5)}}};
