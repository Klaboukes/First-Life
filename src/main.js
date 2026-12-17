// The window: which world is on the easel, the eye that drifts over it, and the few words that show while the mouse moves.
import {makeWorld,SEA,TAU,clamp,lerp,smooth} from './world/world.js';
import {eye,spot,enter,ride,head,drag,home,back,park} from './eye/eye.js';
import * as paint from './paint/paint.js';
import {lineup} from './plants/flora.js';
import {stand} from './plants/seabed.js';
import {TAN25,clear,through,hidden,sightOf,post} from './eye/sight.js';
import {census,herds,groups} from './animals/fauna.js';
import {visit,visitOf,names,send,tend,space,OWN,ponder,pondering,drop,wheel,handOver} from './eye/visit.js';
import {fill,mark,rest,tone} from './ui.js';
import {U} from './paint/brush.js';

const cam=paint.cam,KEY='paintedworld.seed';
let W=null,now=0,last=0,veil=1,next=0;   /* next: the number of the world that waits for the canvas to be bare */
const store={get(){try{return localStorage.getItem(KEY)}catch(e){return null}},set(v){try{localStorage.setItem(KEY,v)}catch(e){}}};
const fromHash=()=>{const n=parseInt(location.hash.slice(1),10);return n>0?n:0};

/* THE EYE. It goes round the land on its loop, or where the keys send it and then back (eye.js). Now and then it looks closer at something by itself: it leaves its loop a little for a place
   from which the animals stand clear, looks, and comes back (wander, below; the finding is visit.js's, the same as for a click on a name). Where a scene plays it keeps to its loop and only
   turns its head (closer, below): there it slows as the head turns, a step ahead of the turn (near.b), and goes on again only as the lens lets go (near.c): the larger of
   the two, eased so that its pace has no kink. A world may begin off the loop, at a group that the loop never shows (first in world.js): the eye stands there as the world is painted, looks closer
   once the animals have come, and then makes for its loop */
function setEye(){const n=near;n.G=null;n.on=n.a=n.b=n.c=n.dy=n.dp=0;n.zoom=1;n.wait=25;n.q=[];n.first=null;sightOf(W);enter(W,stand,post);visitOf(W,lists);
 const f=W.eye.first;if(f&&!n.off&&OWN.roam>0){const dx=f.lx-f.x,dz=f.lz-f.z;park(f.x,f.z,f.y,Math.atan2(dx,-dz),Math.atan2(f.ly-f.y,Math.hypot(dx,dz)));n.first=groups()[f.g]||null}
 place(0)}
function place(dt){const n=near;if(eye.fixed)return;tend(dt,now);   /* z: the lens, where it is sent to look at something (visit.js) */
 if(ride(dt,1-(W.under?SLOW:.85)*(.5*(n.b+n.c+Math.hypot(n.b-n.c,.05))-.025))){letGo()}
 cam.x=eye.x;cam.y=eye.y;cam.z=eye.z;if(W.scene)closer(dt,eye.yb,eye.pb);else wander(dt);head(dt,n.dy,n.dp,n.zoom*visit.zoom,n.zoom);
 cam.yaw=eye.yaw;cam.pitch=eye.pitch;cam.fov=2*Math.atan(TAN25/(n.zoom*visit.zoom))*360/TAU}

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

/* IT LOOKS CLOSER FROM ITS LOOP, where a scene plays (crossing.js: the eye keeps close to it; everywhere else it goes by wander, above). A herd the eye can see, with nothing in between and neither grass nor trees hiding the animals: the head turns to it and the lens
   draws in until the animals stand large enough to be read, the eye travels on more slowly meanwhile, and after half a minute it lets go. The animals
   keep their true size: it is the lens that brings them near. Everything follows near.c, which goes from 0 to 1 and back through three slow steps one
   after the other, so that neither the turn nor the lens ever starts or stops at once; the place it looks at follows the herd as slowly. The eye's
   own way is the world's: it does not leave it for a herd. It picks a herd it will see well from where it is now and from where it will be while it
   looks, and on land it may turn its head as far as to the side and a little behind it for one: the wider the turn, the slower. */
const near={G:null,first:null,on:0,a:0,b:0,c:0,tau:2.4,tauT:2.4,wait:25,hold:0,chk:0,x:0,y:0,z:0,x1:0,y1:0,z1:0,vx:0,vy:0,vz:0,dy:0,dp:0,zoom:1,Z:1,far:0,o0:0,ou:0,q:[],blk:0,gh:0,why:'',last:null,rest:0,off:false};
/* how slow a step is: slower for a wide turn and for a long lens. Up to a turn of .6 as it always was; a wider one keeps the head no faster than that */
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),turn=(off,dp,Z)=>Math.max(clamp(Math.max(Math.hypot(off,dp)/.2,Math.log(Z)/.9),1,3),Math.hypot(off,dp)/.2)*2.4;
/* on land, how far off its gaze a herd may be when the head turns to it: a little more than to the side (under water .5); and how far the head
   follows it as the eye travels on, the further the wider it turned: as far as over its shoulder (follow; under water to 1.1) */
const TURN=1.9,follow=o=>W.under?Math.min(1.1,o+.6):Math.max(.6,Math.min(2.4,o+.6));
/* how far off the gaze a herd is counted on from where it was, so that one that falls behind as the eye travels on does not flip the head round
   the other way; and past how far the head follows, as it lets go, it follows ever less (soft), so that it does not turn round after a herd */
const soft=(x,L)=>{const a=Math.abs(x);return a<=L?x:Math.sign(x)*(L+.4*Math.tanh((a-L)/.4))};
/* how much the lens draws in on animals of this size at this distance: one of them a sixth of the picture high, those that stand together not cut
   off, eight times at most, and less on fish that travel and on animals that walk on: the lens enlarges the turn that follows them (on land a little less still, where an animal walks at 1.5 m/s as the real one does). And how far off a herd may be to be
   looked at: where eight times still shows it well (a bird on the water shows little more than half its height), and under water no further
   than can be seen */
const lens=(h,d)=>clamp(Math.min(d*2*TAN25/(h.size*6),cloud(h)?99:d*TAN25/Math.max(h.r*.6,h.size*2),h.spd?(W.under?.175:.13)*d/(h.spd+CRAWL):99),1,8);
const reach=h=>h.far<1e8?Math.min(h.far,h.size*(cloud(h)?200:160)):Math.min(125,h.size*(h.G.d.form==='swim'?60:100));
/* under water: a cloud of fish that hover over the reef (chromis, anthias) may fill the picture and run past its edges, and its fish, each
   a few centimetres long, need stand only some 33 px high through the lens (.04 of the picture) where others stand at .055. The eye
   that all but stops as it looks (SLOW) still drifts at some CRAWL m/s: the lens reckons with that as with the pace of the fish */
const SLOW=.93,CRAWL=.08,cloud=h=>W.under&&h.G.d.hover&&h.n>=10;
/* will the eye see this herd well while it looks. Under water: from where it is now. On land: from where it will be when the head has turned
   and when it is about to let go, and while the head still turns it must not have to turn too far. The eye slows as it looks (place): by then it
   has gone on about 1.25, 1.75, 2.1 and 2.5 times tau of its way. While the head turns the lens is still wide: what stands in the way then does not count.
   The herd may come further off the gaze while the head turns, as the eye travels on: the turn is made as slow as for the widest (tau, first
   reckoned from how far off it is now). Through the lens the animals must stand at least a twelfth of the picture high (.08). It gives that
   tau, or -1 if the herd will not be seen well */
function sees(h,yb,pb){const e=eye,dx=h.x-cam.x,dz=h.z-cam.z,d=Math.hypot(dx,dz),y=h.y+h.up,o=Math.abs(wrap(Math.atan2(dx,-dz)-yb)),dp=Math.atan2(y-cam.y,d)-pb;
 const most=follow(o),at=(k,tau)=>{const [x,z,ey,lx,lz]=spot(e.t+k*tau),ex=h.x-x,ez=h.z-z;return[x,z,ey,Math.hypot(ex,ez),Math.abs(wrap(Math.atan2(ex,-ez)-Math.atan2(lx-x,-(lz-z))))]};
 /* under water: from where it is now, and from where it will be while it looks, to where the fish will have swum by then (vx, vz). It all but
    stops as the head turns (SLOW): after k tau of the look it has gone on only go(k) tau of its way. What it passes slides across the gaze: the
    turn is as slow as for the furthest off the gaze the fish will be by then (no slower than for .6), and that may be no further than the head
    follows. Nothing may come between: in a kelp forest it would nearly stop by a stem */
 if(W.under){const Z=lens(h,d);if(!clear(h.x,y,h.z,Z))return -1;
  const go=k=>k-SLOW*(k-2+Math.exp(-k)*(2+k)),off=(k,tau)=>{const T=k*tau,[x,z,ey,lx,lz]=spot(e.t+go(k)*tau),fx=h.x+h.vx*T,fz=h.z+h.vz*T,ex=fx-x,ez=fz-z;return[x,z,ey,fx,fz,Math.abs(wrap(Math.atan2(ex,-ez)-Math.atan2(lx-x,-(lz-z))))]};
  let wide=o;for(const k of [1.25,1.75,2.5,3.5])wide=Math.max(wide,off(k,turn(Math.max(o,.6),dp,Z))[5]);if(wide>most)return -1;
  const tau=turn(Math.max(wide,.6),dp,Z);for(const k of [1.25,1.75,2.5,3.5]){const [x,z,ey,fx,fz]=off(k,tau);if(!clear(fx,y,fz,Z,x,ey,z))return -1}return tau}
 let wide=o;for(const k of [1.25,1.75])wide=Math.max(wide,at(k,turn(o,dp,lens(h,d)))[4]);const tau=turn(wide,dp,lens(h,d));
 const ps=[1.25,1.75,2.1,2.5].map(k=>at(k,tau));let x0=h.x,x1=h.x,z0=h.z,z1=h.z;
 for(const [x,z,ey,d1,o1] of ps){if(d1<16||o1>most||(ey-y)/d1>.7)return -1;x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
 /* only the plants in a box round where the eye will be and the herd: the rest cannot stand in the way */
 const m=16+h.r+(x1-x0+z1-z0)*.5,list=W.plants.filter(p=>p.x>x0-m&&p.x<x1+m&&p.z>z0-m&&p.z<z1+m);
 for(let i=1;i<4;i++){const [x,z,ey,d1]=ps[i],Z=lens(h,d1);if(d1>reach(h)*1.2||h.size*Z/d1<.08||!clear(h.x,y,h.z,Z,x,ey,z,list)||hidden(h,x,ey,z,list))return -1}
 return tau}
/* it leaves its loop, steered or for a name: the head stays where it was turned to, and the lens goes over to visit.js as it is: a hand keeps it, and on the way to a name it opens */
function letGo(){const n=near;n.q=[];n.wait=Math.max(n.wait,12);if(n.G&&W.scene){handOver(n.zoom,Math.log(n.Z)*2*n.c*(n.b-n.c)/n.tau);n.why='hand';n.last=n.G;n.rest=10;n.G=null;n.on=n.a=n.b=n.c=n.dy=n.dp=0;n.zoom=1}}
function closer(dt,yb,pb){const n=near,e=eye;n.chk-=dt;n.rest-=dt;
 if(n.G){const h=herds(n.G,n.mem)[0];
  if(!h){n.G=null;n.on=n.a=n.b=n.c=0}
  else{/* the place it looks at goes after the animals softly, and learns their pace, so that it does not fall behind one that walks on. Once it lets go it no longer goes after them:
      an animal that walks off at its pace is not followed by a head that is on its way back (it comes to rest where it was, as softly) */
   const k=n.on?Math.min(1,dt/1.2):0,w=.6,q=Math.min(dt,.1);n.x1+=(h.x-n.x1)*k;n.y1+=(h.y+h.up-n.y1)*k;n.z1+=(h.z-n.z1)*k;
   {const ex=n.x1-n.x,ey=n.y1-n.y,ez=n.z1-n.z;n.vx+=w*w*ex*q;n.vy+=w*w*ey*q;n.vz+=w*w*ez*q;n.x+=(n.vx+2*w*ex)*q;n.y+=(n.vy+2*w*ey)*q;n.z+=(n.vz+2*w*ez)*q}
   const dx=n.x-cam.x,dz=n.z-cam.z,d=Math.hypot(dx,dz),off=n.ou+wrap(Math.atan2(dx,-dz)-yb-n.ou),oe=W.under?off:soft(off,follow(n.o0));n.ou=off;n.Z+=(lens(h,d)-n.Z)*Math.min(1,dt/3);
   const dp=Math.atan2(n.y-cam.y,d)-pb;
   /* it lets go when the time is up, or the herd has gone too far off its gaze, too near, or (once the lens draws in) too far, or out of sight for
      six seconds (a tree or a kelp that passes before it is waited out), or when the animals have walked into grass or behind plants that hide them */
   if(n.on){n.hold-=dt;const late=n.c>.5;
    if(late&&n.chk<=0){n.chk=1;n.blk=clear(n.x,n.y,n.z,n.Z*1.6)?0:n.blk+1;n.gh=!W.under&&n.c>.9&&hidden(h,cam.x,cam.y,cam.z)?n.gh+1:0}
    n.why=n.hold<=0?'time':Math.abs(off)>follow(n.o0)?'off':d<(W.under?4:14)?'near':late&&d>n.far*(W.under?1.25:1.5)?'far':e.held||e.keys||n.off?'hand':h.stale||h.spd/d>.026?'fast':n.blk>5?'hid':n.gh>1?'grass':'';
    if(n.why){n.on=0;n.tauT=turn(off,dp,n.Z)}}   /* why: for measuring */
   else if(n.c*Math.max(.6,Math.abs(oe))<6e-5&&n.b<1e-4){n.last=n.G;n.rest=W.scene?10:140;n.G=null;n.a=n.b=n.c=0;n.wait=(35+Math.random()*35)*(W.scene?.3:1)}   /* where a scene plays it looks closer more often, and at the same herd again */
   n.dy=oe*n.c;n.dp=dp*n.c}}
 else if(home()&&!n.off&&(n.wait-=dt)<=0){
  /* now and then the herds that may be looked at, best first by how near the gaze, how low, how near and how many; then one of them a frame,
     until one will be seen well */
  if(!n.q.length){if(n.chk<=0){n.chk=1.5;const OFF=W.under?.5:TURN,c=[];
   for(const h of herds()){const dx=h.x-cam.x,dz=h.z-cam.z,d=Math.hypot(dx,dz),off=Math.abs(wrap(Math.atan2(dx,-dz)-yb)),far=reach(h);
    const sl=(cam.y-h.y-h.up)/d;   /* seen from too high an animal is a back and four feet: it looks at those it sees from the side; on land a little higher than under water, which sees over the grass */
    /* under water all is nearer; and fish that would cross the picture faster than the head may turn are let go by. On land a herd may still be
       further off than it is looked at from: the eye comes nearer while the head turns (sees) */
    if(d<(W.under?7:26)||d>far*(W.under?1:1.4)||off>OFF||sl>(W.under?.42:.6)||sl<-.5||h.spd/d>.018||W.under&&h.size*lens(h,d)/d<(cloud(h)?.04:.055)||(h.size<.5&&h.n<3)||(h.G===n.last&&n.rest>0))continue;
    c.push([(1-off/OFF)*.5+(1-Math.max(sl,0)/.4)*.7+(1-d/far)*.3+Math.min(h.n,8)*.1+(h.G.g.cross===1?1.5:0),h])}   /* where a scene plays, that first */
   n.q=c.sort((p,q)=>q[0]-p[0]).slice(0,8).map(v=>v[1])}}
  else if(n.chk<-1)n.q=[];   /* a list grown old is let go */
  else{const best=n.q.shift();
   const tau=sees(best,yb,pb);
   if(tau>=0){n.q=[];n.G=best.G;n.mem=best.mem;n.on=1;n.blk=n.gh=0;
    /* the further the head has to turn, the more time it takes for it (sees): the turn stays as slow as the eye's own */
    {const bx=best.x-cam.x,bz=best.z-cam.z,o=wrap(Math.atan2(bx,-bz)-yb);n.o0=Math.abs(o);n.ou=o;n.tau=n.tauT=tau}n.hold=20+n.tau*5+Math.random()*10;n.far=reach(best);n.x=n.x1=best.x;n.y=n.y1=best.y+best.up;n.z=n.z1=best.z;n.vx=n.vy=n.vz=0;n.Z=lens(best,Math.hypot(best.x-cam.x,best.z-cam.z))}}}
 if(!n.G){n.dy=n.dp=0}
 /* the pace of the way back eases to the turn it has to make, so that the head does not change its speed at once */
 n.tau+=(n.tauT-n.tau)*Math.min(1,dt/1.5);const k=Math.min(1,dt/n.tau);n.a+=(n.on-n.a)*k;n.b+=(n.a-n.b)*k;n.c+=(n.b-n.c)*k;n.zoom=Math.pow(n.Z,n.c*n.c)}   /* the lens comes last and goes first: while the head still turns fast it is wide */

/* THE WORDS */
const $=id=>document.getElementById(id);
const said=()=>{if(W)$('seed').textContent='world '+W.seed+(fps===30?'':' · '+fps+' frames a second')};
function words(){$('title').textContent=W.title;$('sub').textContent=W.sub+' · '+W.where;said();
 lists();document.title=W.title+' · Landskip'}
/* the two lists (ui.js writes them). A name is a button: it can be clicked once it is known that the eye can be sent there (visit.js reckons that in the first seconds of a world), and is plain text until then, or for good */
function lists(){const pick=e=>{if(!next)send(e);list();awake(10000)};fill('fauna',names.who,W,pick);fill('flora',names.grows,W,pick)}
/* ?sky=night in the address gives every world of this visit that sky (SKIES in world.js: fair, before, behind, noon, grey, mist, rain, storm, snow, night), for looking at
   one; PW.sky('mist') opens the world that is on the easel again under it. Neither shows on the page */
const askSky=new URLSearchParams(location.search).get('sky'),askScene=new URLSearchParams(location.search).get('scene');   /* ?scene=crossing: every world of this visit holds that scene (ford in world.js) */
function open(seed){const o={...nextOpt};if(askSky&&!o.sky)o.sky=askSky;if(askScene&&!o.scene&&!o.biome&&!o.layout)o.scene=askScene;W=makeWorld(seed,o);nextOpt={};store.set(String(W.seed));if(fromHash()!==W.seed)history.replaceState(null,'','#'+W.seed);
 paint.setWorld(W,now);setEye();words();tone(U.uSky.value)}
const fresh=()=>1+Math.floor(Math.random()*999983);
/* opt may name a biome, a layout or a season to have in that world, for looking at one kind: PW.another(7,{biome:'reef',layout:'bank'}) */
let nextOpt={};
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
const KEYS={n:()=>another(),l:()=>list('who'),g:()=>list('grows'),h:()=>list('keys'),escape:()=>{if(isOpen())list()},r:()=>{setFps(fps>30?30:60);awake()},' ':()=>{eye.pause=!eye.pause;space()},f:()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>{})}};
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
 place(dt);if(PW.chase)PW.chase(cam);paint.render(now,dt);mark(visit.ph&&visit.ph!=='out'?visit.e:null,visit.ph);hold()}
setFps(fps,false);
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
window.PW={chase:null,visit,names:()=>names,send:n=>send([...names.who,...names.grows].find(e=>e.name===n)),census,herds,lineup,near,shot,portrait,sky(kind){another(W.seed,{biome:W.biome,layout:W.layout,season:W.season,sky:kind||'fair'})},seeing:{through,hidden,sees,spot,clear,lens,reach,turn},look(x,y,z,yaw,pitch,fov){eye.fixed=true;cam.x=x;cam.y=y;cam.z=z;cam.yaw=yaw;cam.pitch=pitch;if(fov)cam.fov=fov},free(){eye.fixed=false;cam.fov=50},paint,eye,cam,get W(){return W},get now(){return now},another,run(sec,fps=15){for(let i=0;i<sec*fps;i++)step(1/fps)},drift(sec,fps=10){for(let i=0;i<sec*fps;i++)place(1/fps)},live(sec,fps=10){for(let i=0;i<sec*fps;i++){now+=1/fps;place(1/fps);paint.look();paint.hooks.step(1/fps,now,.5)}}};
