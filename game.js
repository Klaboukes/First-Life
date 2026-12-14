// First Life, the play: camera, clock, saving and the interface. sim.js is the world, paint.js paints it.
import {TOTAL,TAU,rcx,rcz,hAt,clamp,NR,saveSim,newSim,loadSim,evMeteor,evVolcano,evSolar,GYR,CHEMN,CHAP,CHEM,KIND,SAVEV,placeName,I,simTick,smooth,HN,WS,regOf,over,roll} from './sim.js';
import {cv,cam,cF,cR,cU,camBasis,vis,setWorld,sync,render,startFx,resize,setDetail,actors,debug,SUNAZ,canopy,subject,whereToSee,pace,pick,lightUnder} from './paint.js';
import {kindW,kindAt,weigh,capWorth,capGate,closing} from './story.js';
const $=id=>document.getElementById(id);
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const SAVE='firstlife.game.v1',PAST='firstlife.past.v1',ALBUM='firstlife.album.v1';   /* the world of today, yesterday's (whole, to look at again), and the album: a picture and a line of every world whose story was told */
/* A new number, and the planet that number rolls for itself (roll in sim.js): sun, water, inner heat and moon. Whether nature sends its own
   events and how long the story takes are the viewer's and stay as they were (old). A first visit is rolled too */
const newNo=()=>10000+Math.floor(Math.random()*90000);
const rolled=(seed,old)=>Object.assign({seed,nature:old?old.nature!==false:true,dur:old?old.dur:480},roll(seed));
let P=rolled(newNo());
let S=null,mode='setup',paused=false,speed=1,tickAcc=0,clock=300+Math.random()*90,lastT=performance.now(),lastSync=-9,lastHud=0,lastSave=0,frameNo=0;
const rate=()=>TOTAL/(P.dur*60),hurried=()=>rate()*speed>12;   /* ticks a second; above 12 the world runs fast: the 15-minute story, or a longer one hurried along */
/* How long the eye stays. In a story of four or eight hours a shot holds LONG times as long as in a fast one and turns as much slower,
   and what waits to be shown keeps as much longer (stale). In between (the story of an hour, a long one in time-lapse) it goes with the
   pace of the world: nothing of it at six ticks a second and up */
const LONG=2.6,LONGEST=180,calm=()=>1-smooth(1.5,6,rate()*speed),linger=()=>1+(LONG-1)*calm();   /* LONGEST: no shot is made longer than three minutes by it */
/* Under water. The eye goes under to a swimmer that has room, and wandering, but then not again for DIVE_GAP seconds (in a long story; noDive):
   a dive is a moment of the hour. In between the life of the sea is met from just over the water, but for a first of weight DIVE_W or more
   whose subject is more than DIVE_DEEP under the surface, where from the air it has faded to a third (SUBMERGE in brush.js) */
const DIVE_GAP=1500,DIVE_W=3,DIVE_DEEP=6,noDive=()=>cam.y>=S.sea&&clock-drift.dived<DIVE_GAP*calm();
/* The tilt of the eye in a long story, radians a second (1.7 degrees), however far it has to go: the sky is bright and the ground is dark, and where
   the horizon went through the picture faster the whole of it changed by more than 25 of 255 in two seconds. For the same reason the lens changes
   at a quarter of its speed there, the eye rises and sinks at a third of it (3 units a second: from higher up there is more haze between
   the eye and the ground, so in a young world the picture grows paler with every unit), travels at three fifths and pans at two thirds
   (5.2 degrees a second, 4 on its way to a shot: water is dark from close by and bright where it mirrors the sky on the sun's side). The speeds it may travel at
   toward rising ground follow from the climb (cl in auto). In a fast story all of it stays as quick as it was */
const TILT=.03;
/* The map ends 240 units from its middle. The sea bed goes on past it (bedH in paint.js), but nothing lives there: the drifting eye stands no further out than ROOM
   and does not look straight out from near there (outward: 0 to 1, how much a look from (ex,ez) at (x,z) does), and the hand is slowed down over the last 40 units and drifts back (byHand) */
const ROOM=208;
function outward(ex,ez,x,z){const dx=x-ex,dz=z-ez,l=Math.hypot(dx,dz)||1;return clamp((Math.max(Math.abs(ex+dx/l*60),Math.abs(ez+dz/l*60))-205)/55,0,1)}

/* ---------- camera ----------
   Left alone, the camera works like a patient film crew. It holds one shot at a time: a place, a distance, a height
   and a slow turn round it. When the shot is over it glides on to the next, as a rule a short way off. Where it stands
   and where it looks are both eased by a spring with a top speed (ease), so nothing starts or stops with a jerk.
   News from the world (a new kind of life, an impact) is queued as a visit: the next shot goes there, moves in
   close and narrows the lens. The kinds of shot: orbit (the plain one), vista (high, looking down on a place),
   pano (the panorama: far back and low enough for the horizon, with a wider lens), close (near the ground, on an
   animal if there is one), dive (under water), low (just over the water, against the sun), witness (an impact or
   eruption from a safe distance), sky (the storm lights).
   What it shows follows the story (the story, below): every first is owed a scene, which ends by drawing back into a
   panorama of the place, and between scenes the eye goes round three things in turn: a lineage of the story's
   present chapter, a panorama, a place worth a look. */
const keys=new Set(),FOV=52,drift={on:!reduced,manual:-99,shot:null,wy:0,wp:0,wf:0,queue:[],recent:[],keep:null,lastEv:-99,seq:1,cast:[],trail:[],dived:-1e9};
const wrap=a=>((a+Math.PI)%TAU+TAU)%TAU-Math.PI;
let SUNSIDE=0;   /* the bearing from a subject to an eye that sees it against the sun; each world has its own sun (worldChanged) */
/* move cur toward tgt like a damped spring: the speed (kept in o[key]) never jumps and never passes top */
function ease(cur,tgt,o,key,tau,dt,top){const w=2/tau,x=w*dt,e=1/(1+x+.48*x*x+.235*x*x*x),ch=clamp(cur-tgt,-top*tau,top*tau),t=(o[key]+w*ch)*dt;o[key]=(o[key]-w*t)*e;return cur-ch+(ch+t)*e}
/* the lowest eye height at (tx,tz) from which the subject of a shot is not hidden behind the ground in between */
function sightH(sh,tx,tz,hh){const W=S.W;hh=Math.max(hh,hAt(W,tx,tz)+4);for(let i=1;i<7;i++){const f=i/8;hh=Math.max(hh,Math.min(170,(hAt(W,tx+(sh.x-tx)*f,tz+(sh.z-tz)*f)+2.5*(1-f)-sh.y*f)/(1-f)))}return hh}
function wet(x0,z0,x1,z1,room){const W=S.W;for(let i=0;i<=6;i++){const f=i/6;if(hAt(W,x0+(x1-x0)*f,z0+(z1-z0)*f)>S.sea-room)return false}return true}
/* how much of a volcano's smoke a place to stand would be in, 0 to 1: the column rises over the top and leans a little with the wind */
function plume(x,z){let p=0;for(const v of S.W.volc)p=Math.max(p,1-smooth(22,52,Math.hypot(x-v.x-4,z-v.z)));return p}
/* a new shot of a place. o overrides anything; the eye starts on the side it is already on, so it never flies over its subject */
/* A trial: animals are seen as a landscape painter puts them in, from a distance, and the eye no longer closes in on one (FL.aloof(false): as before).
   aloof(L) is how far off it stands from an animal of size L: so far that it is some 60 pixels long in a window 900 high, twice as far as it was. At 58 units a herd is lost among the plants; at 32 it is a herd, and one does not see how each is made */
let ALOOF=true;const aloof=L=>clamp(21*L,30,72);
function shoot(kind,x,z,time,o={}){
 x=clamp(x,-225,225);z=clamp(z,-225,225);
 const W=S.W,sea=S.sea,g=hAt(W,x,z),top=Math.max(g,sea),r=Math.random;
 if(kind==='dive'&&g>sea-4.5)kind='close';
 const sh={kind,x,z,y:top+1,hx:x,hz:z,still:false,floor:false,pin:null,rad:60,up:18,h:0,can:-1e9,fov:FOV,dur:70,w:.024,ang:0,under:kind==='dive',id:0,who:null,seek:0,start:time,until:0,hold:0,hurry:false,vx:0,vy:0,vz:0,yaw:0,fit:true,beat:null,said:false,last:0,wet:false,fixed:false,k:1};
 if(kind==='dive'){sh.y=g+(sea-g)*.35;sh.h=clamp(g+(sea-g)*.55,g+2.5,sea-1.3);sh.rad=18+r()*14;sh.dur=55+r()*20;sh.w=.02}
 else if(kind==='vista'){sh.y=top;sh.rad=115+r()*55;sh.up=50+r()*40;sh.dur=50+r()*25;sh.w=.012}
 else if(kind==='pano'){sh.y=top;sh.rad=140+r()*45;sh.up=24+r()*18;sh.fov=58;sh.dur=34+r()*14;sh.w=.008}
 else if(kind==='close'){sh.rad=ALOOF?34+r()*14:17+r()*12;sh.up=ALOOF?7+r()*4:5+r()*5;sh.fov=46;sh.dur=45+r()*20;sh.w=.016}
 else if(kind==='low'){sh.y=top+.5;sh.rad=50+r()*25;sh.up=2.4+r()*1.8;sh.dur=45+r()*15;sh.w=.006}
 else if(kind==='sky'){sh.x=sh.hx=cam.x;sh.z=sh.hz=cam.z;sh.rad=0;sh.h=cam.y;sh.w=0;sh.dur=26;sh.until=time+26;sh.yaw=cam.yaw+clamp(wrap(SUNAZ+Math.PI-cam.yaw),-1.9,1.9)*.75}
 else{sh.rad=45+r()*40;sh.up=10+r()*16;sh.dur=60+r()*35;sh.w=.018+r()*.012}
 Object.assign(sh,o);
 /* in a long story it stays as much longer and turns as much slower (linger). Not on the setup screen, and not a shot that has a length of its own (fixed: an event, the close) */
 if(mode==='run'&&!sh.fixed&&kind!=='sky'){const k=sh.k=linger();sh.dur=Math.min(sh.dur*k,Math.max(sh.dur,LONGEST));sh.hold*=k;sh.w/=k}
 const here=Math.atan2(cam.z-sh.z,cam.x-sh.x),ring=a=>[clamp(sh.x+Math.cos(a)*sh.rad,-ROOM,ROOM),clamp(sh.z+Math.sin(a)*sh.rad,-ROOM,ROOM)];
 if(sh.under){
  for(let n=0;n<4;n++){let ok=true;for(let i=0;i<8&&ok;i++){const p=ring(i*TAU/8);ok=hAt(W,p[0],p[1])<sea-3}if(ok)break;sh.rad*=.72}
  /* under water it stands over the deeper side and looks up the slope, where the light comes down */
  let bc=1e9;for(let i=0;i<8;i++){const a=here+i*TAU/8,p=ring(a),c=hAt(W,p[0],p[1])+Math.abs(wrap(a-here))*2.5+outward(p[0],p[1],sh.x,sh.z)*14;if(c<bc){bc=c;sh.ang=a}}
  sh.w*=r()<.5?.6:-.6}
 else if(kind!=='sky'){
  /* of a few places to stand, the one that needs the least climbing to see the subject */
  let bc=1e9;if(o.ang===undefined)for(const off of[0,.45,-.45,.9,-.9]){const a=(kind==='low'?SUNSIDE:here)+off+(r()-.5)*.2,p=ring(a),lo=Math.max(hAt(W,p[0],p[1]),sea)+sh.up,c=sightH(sh,p[0],p[1],lo)-lo+Math.abs(off)*4+plume(p[0],p[1])*14+outward(p[0],p[1],sh.x,sh.z)*14;if(c<bc){bc=c;sh.ang=a}}
  /* it turns toward the side from which the sun is in the picture, most of the time */
  sh.w=Math.abs(sh.w)*(r()<.25?(r()<.5?1:-1):Math.sign(wrap(SUNSIDE-sh.ang))||1);
  overTrees(sh)}
 owe(drift.shot,time);drift.shot=sh;drift.recent.push([sh.hx,sh.hz]);if(drift.recent.length>5)drift.recent.shift();
 return sh}
/* A cut: the eye stands at a shot's place and looks at its subject at once, instead of gliding there. Only for the moment a whole new picture
   begins anyway: another world, on a bare canvas (Shuffle on the setup screen) */
function cut(sh){const W=S.W,tx=clamp(sh.x+Math.cos(sh.ang)*sh.rad,-ROOM,ROOM),tz=clamp(sh.z+Math.sin(sh.ang)*sh.rad,-ROOM,ROOM),lo=Math.max(hAt(W,tx,tz),S.sea)+sh.up;
 cam.x=tx;cam.z=tz;cam.y=Math.max(sightH(sh,tx,tz,lo),sh.can+3);cam.vx=cam.vy=cam.vz=0;drift.wy=drift.wp=drift.wf=0;
 const dx=sh.x-tx,dz=sh.z-tz;cam.yaw=Math.atan2(dx,-dz)-(mode==='setup'?.2:.035);cam.pitch=clamp(Math.atan2(sh.y-cam.y,Math.hypot(dx,dz))-.03,-1.25,.9);cam.fov=sh.fov}
/* the eye passes over the trees on its way round, and stands far enough back that it does not look straight down on them */
function overTrees(sh,steep=.55){for(let n=0;n<2;n++){let c=-1e9;for(let i=0;i<=8;i++){const a=sh.ang+sh.w*sh.dur*i/8;c=Math.max(c,canopy(clamp(sh.x+Math.cos(a)*sh.rad,-ROOM,ROOM),clamp(sh.z+Math.sin(a)*sh.rad,-ROOM,ROOM)))}
  sh.can=c;if(c+3-sh.y>sh.rad*steep)sh.rad=(c+3-sh.y)/steep;else break}}
/* the roof of the land: the highest ground within some ten units of a place. A travelling eye stays above it, so no sharp peak or ridge can come up in front of it */
const RFN=49;let roofH=new Float32Array(RFN*RFN),roofW=null,roofE=-1;
function roofAt(x,z){const W=S.W;
 if(roofW!==W||roofE!==W.hv){roofW=W;roofE=W.hv;const h=W.h;
  for(let nj=0;nj<RFN;nj++)for(let ni=0;ni<RFN;ni++){let m=-1e9;const i0=Math.max(0,ni*4-4),i1=Math.min(HN-1,ni*4+4),j0=Math.max(0,nj*4-4),j1=Math.min(HN-1,nj*4+4);
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const v=h[j*HN+i];if(v>m)m=v}roofH[nj*RFN+ni]=m}}
 const fx=clamp((x/WS+.5)*(HN-1)/4,0,RFN-1.001),fz=clamp((z/WS+.5)*(HN-1)/4,0,RFN-1.001),i=fx|0,j=fz|0,u=fx-i,v=fz-j,o=j*RFN+i;
 return(roofH[o]*(1-u)+roofH[o+1]*u)*(1-v)+(roofH[o+RFN]*(1-u)+roofH[o+RFN+1]*u)*v}
/* how worth seeing a region is: what lives there, or before life the chemistry, the vents and the shore */
function score(k){let sc=0;
 if(S.alive){for(const s of S.sp){const p=s.pop[k];if(p>.5){const v=vis(s);sc+=Math.min(1.5,p/15)*(v.sess||(v.mv&&v.mv[0]>=1)?1:.3)}}sc+=2*S.reef.c[k]}
 else sc=S.org[k]/(S.orgMax+.05)*3+S.vent[k]*1.5+Math.exp(-S.e[k]*S.e[k]/40);
 return sc}
function bestRegion(near){let best=-1,bk=0;
 for(let i=0;i<32;i++){const k=Math.random()*NR|0,x=rcx(k),z=rcz(k),d=Math.hypot(x-cam.x,z-cam.z);let sc=Math.random()*.8+score(k);
  if(Math.hypot(x,z)>205)sc*=.35;
  if(near){sc*=d<45?.35:d<170?1:Math.max(.3,1-(d-170)/260);                 /* as a rule a short glide away */
   for(const q of drift.recent)if(Math.hypot(x-q[0],z-q[1])<50)sc*=.4}       /* and not where it has just been */
  if(sc>best){best=sc;bk=k}}
 return bk}
/* nothing is asked for: find a place worth a look and a way to look at it */
function wander(time){const was=drift.shot;
 if(drift.keep){const p=drift.keep,under=cam.y<S.sea;drift.keep=null;   /* stay about where it was left, and for a while: the story does not snatch the eye back the moment it is let go */
  return shoot(under?'dive':'orbit',p[0],p[1],time,p[2]||Object.assign({hold:mode==='run'?24:0},under?{}:{rad:clamp(Math.hypot(cam.x-p[0],cam.z-p[1]),25,120),up:clamp(cam.y-Math.max(hAt(S.W,cam.x,cam.z),S.sea),4,70)}))}
 if(mode==='run'){
  /* a scene ends by drawing back: the place of what was just seen, in a panorama */
  if(was&&was.beat&&was.beat.seen>=SEEN&&was.beat.t!=='end'){drift.seq=2;return pano(time,[was.x,was.z])}
  const step=drift.seq++%3;
  if(step===0){const s=lead();if(s&&cast(s,time,{fov:42,dur:40+Math.random()*16})>0)return drift.shot}
  else if(step===1)return pano(time)}
 const k=bestRegion(true),x=rcx(k)+(Math.random()-.5)*14,z=rcz(k)+(Math.random()-.5)*14,e=hAt(S.W,x,z)-S.sea,r=Math.random();
 /* a reef: half the time the eye looks at that, from close over the water, or in it when it may dive and some of the reef lies deep enough */
 if(S.reef.c[k]>.25&&Math.random()<.5){const hs=S.W.reefAt[k].filter(i=>S.reef.z[i]>60).map(i=>S.W.reefs[i]),deep=hs.filter(o=>hAt(S.W,o.x,o.z)<S.sea-4.6),dive=!noDive()&&deep.length>2,l=dive?deep:hs;if(l.length){const o=l[Math.random()*l.length|0];return shoot(dive?'dive':'close',o.x,o.z,time,{wet:true})}}
 let walk=false,swim=false;if(S.alive)for(const s of S.sp)if(s.pop[k]>.6){const v=vis(s);if(!v.sess&&v.mv){if(v.mv[0]>=4)walk=true;else if(v.mv[0]>=1)swim=true}}
 /* over deep water it went under now and then; while noDive holds, it looks at the swimmers there from just over the water instead (wet), or at the water against the light */
 const sub=noDive()?(swim?'close':'low'):'dive',kind=mode==='setup'?(r<.3?'vista':'orbit'):e<-6?(r<(swim?.45:.3)?sub:r<.62?'low':r<.86?'orbit':'vista'):e<4?(r<.3?'low':r<.46&&walk?'close':r<.86?'orbit':'vista'):(r<.32&&walk?'close':r<.8?'orbit':'vista');
 return shoot(kind,x,z,time,e<-6&&kind==='close'?{wet:true}:{})}
/* something happened: go and look. Returns false when there is nothing left to see there. */
function startVisit(v,time){
 if(v.t==='vista'){pano(time,null,{dur:40,hold:16});return 1}
 /* the story's close: the world's best panorama (endView), held long, the eye moving sideways a third as fast as in other panoramas, so that it stays the view that was chosen */
 if(v.t==='end'){const b=endView(),sh=shoot('pano',b.x,b.z,time,{ang:b.ang,rad:b.rad,up:b.up,y:b.y+b.rad*.06,dur:END_SHOT,hold:END_SHOT,late:60,beat:v,fixed:true});sh.w=.003*(Math.sign(wrap(SUNSIDE-sh.ang))||1);return 1}
 if(v.t==='sky'){if(cam.y<S.sea)return 0;shoot('sky',cam.x,cam.z,time,{hold:10});return 1}
 if(v.t==='witness'){shoot('witness',v.x,v.z,time,{rad:clamp(Math.hypot(cam.x-v.x,cam.z-v.z),95,150),up:24,w:.007,hurry:true,dur:v.dur,until:time+v.dur,hold:v.dur-8,fixed:true});return 1}
 /* the first cell is a speck; the picture is the place where it happened, and the sparks going out from it */
 if(v.t==='life'){const x=rcx(v.k),z=rcz(v.k);shoot(hAt(S.W,x,z)<S.sea-Math.max(4.5,noDive()?DIVE_DEEP:0)?'dive':'close',x,z,time,{fov:44,rad:17,up:7,dur:36,hold:22,fit:false,still:true,fixed:true});return 1}   /* the greatest first of all: where it lies deep, the eye goes under for it */
 let s=S.sp.find(q=>q.id===v.id);
 /* the lineage that took the step is gone, or there is nothing of it to see where the painter looks: its kind carries the story on */
 if(v.w&&v.kind&&(!s||whereToSee(s,cam.x,cam.z)<0)){let b=null;for(const q of S.sp)if(q.est&&q.kind===v.kind&&q.born>=v.tick-30&&(!b||q.tot>b.tot)&&whereToSee(q,cam.x,cam.z)>=0)b=q;
  if(b)s=b;else if(!s&&S.sp.some(q=>q.kind===v.kind))return-1}
 if(!s)return 0;
 return cast(s,time,{fov:40,dur:34+10*calm(),hold:20,beat:v.w?v:null},v)}
/* a shot of a lineage, where most of it is to be seen. 1: on its way; 0: nothing there; -1: nothing to see of it yet */
function cast(s,time,o,v){const prey=v&&v.q?S.sp.find(p=>p.id===v.q):null;let k=whereToSee(s,cam.x,cam.z,prey);
 if(k<0){if(!v||v.t!=='user')return-1;k=s.kmax|0;if(!(s.pop[k]>.3))k=v.k}
 const vv=vis(s),sea=!(s.inn&I.LAND)&&(!vv.mv||vv.mv[0]<4);
 /* a lineage of the sea: the eye sets out over the water, and goes under only when it has found its subject and may (noDive, in auto) */
 shoot(sea&&!noDive()?'dive':'close',rcx(k),rcz(k),time,Object.assign({id:s.id,fit:true,wet:sea},o));
 drift.cast.push(s.id);if(drift.cast.length>3)drift.cast.shift();return 1}
function visit(v,now){v.at=clock;if(now){if(v.t==='user')drift.queue=drift.queue.filter(o=>o.w>=3);drift.manual=-99;return startVisit(v,clock)>0}
 /* more waiting than there will be time for: the least of them goes, of equals the oldest */
 const q=drift.queue;q.push(v);if(v.w)trail('news',v);if(q.length>8){let bi=0;for(let i=1;i<q.length;i++)if((q[i].w||1)<(q[bi].w||1))bi=i;trail('no room',q[bi]);q.splice(bi,1)}return true}

/* ---------- the story ----------
   The world's firsts are what the camera owes the viewer. Each is a beat with a weight: 3 for the steps that change the
   picture (the first body, the first to move, the first on land, legs, wings, a mind, the first forest, and the first
   plant or animal of sea, shore and land whoever takes that step), 2 for the other steps and kinds that can be seen,
   1 for what happens among specks. A beat waits its turn (queue), the weightiest first, and is not settled by the eye
   having gone there: only by its subject having been in the picture for SEEN seconds. Until then it comes back: when
   nothing of the lineage can be seen yet, when the eye was called away, when the viewer was steering or was away.
   What the eye does between beats is the story too: lead() picks a lineage of the present chapter to go back to. */
const SEEN=6;
/* what became of each beat, for FL.drift.trail: the second, what happened, the beat's weight and its line */
function trail(what,v,time=clock){const t=drift.trail;t.push([Math.round(time*10)/10,what,v.w||0,(v.text||v.t).slice(0,40)]);if(t.length>80)t.shift()}
/* What a first weighs (weigh, kindW) is in story.js, with the rule for which lines of news go on the picture. */
const kindN=k=>KIND[k]?KIND[k][0]:k;
/* how long a beat is worth going to: seconds, and for as long again as the story has not moved on from it */
const stale=(v,time,fast)=>{const w=v.w||1;return time-v.at>(w>=3?(fast?200:300):w>=2?(fast?80:150):100)*linger()&&!(S.tick-v.tick<=(w>=3?1600:w>=2?600:200))};
/* May a beat that waits take the eye from the shot it has? In a fast story as soon as the shot's hold is over, and from a shot without
   one at once. In a long story the eye is in no hurry. A big first (weight 3) waits for the hold, and where the shot has none, for two
   fifths of its time; it does turn round an eye that is on its way to a place nobody asked for. A lesser one waits until the shot is
   over, or has had its two minutes. The close of the story waits twenty seconds at most, as it did */
function mayCut(sh,v,time,fast){if(!sh)return true;const held=sh.until?time-sh.until+sh.dur:-1,w=v.w||1;   /* held: seconds since it arrived */
 if(v.t==='end')return!sh.hold||held>Math.min(sh.hold,20);
 if(fast||sh.k<1.05)return!sh.hold||sh.until>0&&held>sh.hold+(fast?9:0);
 if(held<0)return w>=3&&!sh.hold;
 return held>(w>=3?sh.hold||.4*sh.dur:Math.max(sh.hold,Math.min(sh.dur,45*sh.k)))}
/* the shot is going, for whatever reason, before its beat was seen: the beat is owed again */
function owe(sh,time,wait=15){const v=sh&&sh.beat;if(!v)return;sh.beat=null;if(v.seen>=SEEN)return;trail(sh.who?'cut short':'not found',v,time);if(v.tries<3){v.tries++;v.next=time+wait;drift.queue.push(v)}}
/* the story's present chapter: of the lineages that make a picture, those whose kind is new in the world come round most often */
function lead(){let pick=null,tot=0;
 for(const s of S.sp){if(!s.est||s.tot<6)continue;const v=vis(s);if(!v.sess&&!(v.mv&&v.mv[0]>=1))continue;
  const age=(S.tick-(S.kinds[s.kind]||0))/TOTAL,sc=kindW(s.kind)*(.12+Math.exp(-age*9))*(drift.cast.includes(s.id)?.1:1);
  tot+=sc;if(Math.random()*tot<sc)pick=s}
 return pick}
/* The panorama: far enough back and low enough for the horizon to be in the picture, the lens a little wider, the eye
   moving slowly sideways. at: a place to keep in the middle (the scene that just ended: the eye then stays on its side and
   only draws back); without it a place with life a short glide off. Of the ways to look at it, it takes the one that
   has both land and water in it, the light from the side or ahead, little to climb and not far to go. It looks a little
   over the place itself, which brings the horizon down into the picture. */
function pano(time,at,o={}){const W=S.W,sea=S.sea,r=Math.random;let best=null,bs=-1e9;
 for(let n=0;n<(at?1:3);n++){let x,z;if(at){x=at[0];z=at[1]}else{const k=bestRegion(true);x=rcx(k)+(r()-.5)*14;z=rcz(k)+(r()-.5)*14}
  x=clamp(x,-225,225);z=clamp(z,-225,225);
  const y=Math.max(hAt(W,x,z),sea),here=Math.atan2(cam.z-z,cam.x-x),rad=at?78+r()*30:140+r()*45,up=at?17+r()*11:24+r()*18,probe={x,y,z};
  for(const off of at?[0,.35,-.35,.7,-.7]:[0,.6,-.6,1.2,-1.2,2,-2,3]){const a=here+off+(r()-.5)*.2,ex=clamp(x+Math.cos(a)*rad,-ROOM,ROOM),ez=clamp(z+Math.sin(a)*rad,-ROOM,ROOM);
   let land=0;for(let i=0;i<9;i++){const f=i/8*1.7;if(hAt(W,ex+(x-ex)*f,ez+(z-ez)*f)>sea)land++}
   const lo=Math.max(hAt(W,ex,ez),sea)+up,climb=sightH(probe,ex,ez,lo)-lo,short=rad-Math.hypot(ex-x,ez-z),
    sc=Math.min(land,9-land)*.5+(1-Math.abs(wrap(a-SUNSIDE))/Math.PI)*1.5-climb*.07-short*.03-Math.abs(off)*(at?2.5:.5)-Math.hypot(ex-cam.x,ez-cam.z)*(at?0:.006)-plume(ex,ez)*4-outward(ex,ez,x,z)*3-Math.max(...[-.3,.3].map(q=>plume(x+Math.cos(a+q)*rad,z+Math.sin(a+q)*rad)))*1.5+r()*.6;
   if(sc>bs){bs=sc;best={x,y,z,ang:a,rad,up}}}}
 return shoot('pano',best.x,best.z,time,Object.assign({ang:best.ang,rad:best.rad,up:best.up,y:best.y+best.rad*.06},at?{dur:22+r()*6+14*calm(),hold:6,fov:56}:{},o))}
const drifting=()=>drift.on&&clock-drift.manual>=22;
/* on its way to a new kind of life, or just arrived there: nature's fireworks do not call it away */
const busy=time=>{const sh=drift.shot;return!!(sh&&sh.hold&&sh.id&&(!sh.until||time<sh.until-sh.dur+sh.hold))};
/* an event of nature's own: turn that way first. Returns the seconds the event should wait before it shows. */
function watch(e,time){
 if(!drifting()||mode!=='run')return 0;
 if(e.t==='life'){const x=rcx(e.k),z=rcz(e.k),s=S.sp[S.sp.length-1];if(!s)return 0;drift.lastEv=time;
  if(!visit({t:'life',k:e.k,id:s.id,text:''},true))return 0;return clamp(Math.hypot(x-cam.x,z-cam.z)/20+4,5,16)}
 /* In a long story the eye is not called away from a shot it has only just begun: all but a great event wait their turn as the story's beats do
    (mayCut: a middling one as a big first would, a small one as a lesser), and what cannot wait happens where it happens */
 const k=linger(),held=m=>k>1.05&&!mayCut(drift.shot,{w:m<.3?2:3},time,false);
 if(e.t==='solar'){if(time-drift.lastEv>40*k&&!(drift.shot&&drift.shot.hurry)&&!busy(time)&&!held(.5))visit({t:'sky'},true);return 0}
 /* small ones that come one upon the other are left to happen where they happen, and so is all but a great one while a step of the story waits to be shown */
 if(time-drift.lastEv<(e.m>=.6?20:(e.m>.3?20:75)*k)||busy(time)||e.m<.6&&(held(e.m)||drift.queue.some(v=>v.w>=3&&!(v.next>time))))return 0;drift.lastEv=time;
 const p=e.t==='volcano'?S.W.volc[e.vi]:e,turn=Math.abs(wrap(Math.atan2(p.x-cam.x,-(p.z-cam.z))-cam.yaw)),delay=clamp(turn/.24+4.5,5,16);
 visit({t:'witness',x:p.x,z:p.z,dur:delay+(e.t==='volcano'?24+16*e.m:30)},true);return delay}
function auto(dt,time){
 const W=S.W,sea=S.sea,q=drift.queue;let sh=drift.shot;
 /* What waits to be shown (the story, above): the weightiest first, of equals the one that has waited longest. In a fast story there is
    more news than the eye can calmly go and see: it then stays longer where it is, lets old news go sooner, and takes a near place
    before a far one */
 const fast=hurried();for(let i=q.length-1;i>=0;i--)if(stale(q[i],time,fast)){trail('too late',q[i],time);q.splice(i,1)}
 /* it has come for a lineage and nothing of it has shown for nine seconds: no use looking at the empty place. A beat is tried again later */
 if(sh&&sh.id&&(sh.beat||!sh.hold||sh.follow)&&sh.until&&!sh.who&&!sh.still&&time>Math.max(sh.until-sh.dur,sh.last)+9&&time<sh.until){owe(sh,time,45*sh.k);sh.hold=0;sh.until=time-.01}
 if(q.length&&!drift.keep){let bi=-1,bs=-1e9;   /* keep: let go by the viewer, it first takes up what it was left looking at (wander) */
  for(let j=0;j<q.length;j++){const v=q[j];if(v.next>time)continue;const sc=(v.w||1)*1e4+(time-v.at)*6-(fast&&v.k!==undefined?Math.hypot(rcx(v.k)-cam.x,rcz(v.k)-cam.z):0);if(sc>bs){bs=sc;bi=j}}
  if(bi>=0&&mayCut(sh,q[bi],time,fast)){const v=q.splice(bi,1)[0],go=startVisit(v,time);if(go>0){sh=drift.shot;trail('go',v,time)}else if(go<0){if(!v.hid){v.hid=1;trail('nothing to see yet',v,time)}v.next=time+12;q.push(v)}else trail('gone',v,time)}}
 if(!sh||sh.until&&time>sh.until)sh=wander(time);
 /* a beat counts as shown once its subject has been in the picture for a while. Its line of news comes with the subject, if it is one for
    the picture (v.cap) and there is room for a caption while the subject is in it (caps, the rule in story.js); otherwise it is left to the field notes */
 if(sh.who)sh.last=time;
 /* in the picture: the eye has turned to it, too (it turns slowly, and may arrive before it looks) */
 const inPic=()=>{const dx=sh.x-cam.x,dz=sh.z-cam.z;return Math.abs(wrap(Math.atan2(dx,-dz)-cam.yaw))<.4&&Math.abs(Math.atan2(sh.y-cam.y,Math.hypot(dx,dz))-cam.pitch)<.28};
 if(sh.beat&&(sh.beat.t==='end'||sh.who&&inPic())&&sh.until){const v=sh.beat;v.seen+=dt;if(!sh.said){sh.said=true;trail('shown',v,time)}
  if(v.t!=='end'&&v.cap&&!v.told&&caps.now(v.cap,time)){v.told=true;showNews(v.text,24)}}
 /* the subject: once a second, look for something alive to follow; the shot closes in to suit its size */
 if(time>sh.seek&&!sh.still&&sh.kind!=='sky'&&(sh.id||sh.kind==='close'||sh.kind==='dive')){sh.seek=time+1.1;
  /* one that is followed (the card) may go where it likes, and it stays the same one for as long as that one is there; of a fast school it is the middle */
  const one=sh.one,a=one&&!one.dying&&!(one.sc<.3)&&!(one.school&&one.spd>1.2)?one:subject(sh.id,sh.hx,sh.hz,sh.under||sh.wet,sh.id?70:42,sh.who);
  if(a&&sh.follow){sh.hx=a.x;sh.hz=a.z;if(sh.pin&&Math.hypot(a.x-sh.pin[0],a.z-sh.pin[1])>Math.max(26,sh.rad*1.7)){sh.pin=null;sh.floor=false;sh.who=null;sh.fit=true}}   /* it has walked out of the gap in the trees the eye stands in */
  if(a&&sh.pin&&ALOOF&&!a.rooted&&!sh.fit&&Math.hypot(a.x-sh.pin[0],a.z-sh.pin[1])<sh.rad*.5){sh.pin=null;sh.floor=false;sh.who=null;sh.fit=true}   /* it has walked up to the gap the eye stands in: the eye looks for a new stand, at its distance again */
  if(a&&a!==sh.who){sh.who=a;if(a.flock)a.t0=time;if(sh.fit){sh.fit=false;const L=a.L||1,swims=a.m<4,far=ALOOF&&!a.rooted;   /* far: an animal, in the trial; what is rooted is still seen from near by */
    sh.rad=far?aloof(L):a.flock?clamp(10+L*6,16,34):sh.id?clamp(5+L*7.5,9,34):clamp(9+L*6,12,sh.rad);
    if(swims&&a.spd>1.2){sh.rad=Math.max(sh.rad,Math.min(40,a.spd*11));sh.fov=Math.max(sh.fov,46)}   /* a fast swimmer from further off and a little wider: it then crosses the picture slowly enough to be followed */
    if(sh.id&&swims){
     /* a swimmer: stand on the side where the water is deepest. With room there for the eye it is met under water, in the shallows it is seen from just above */
     const ur=far?Math.min(sh.rad,40):sh.rad;   /* under water one does not see as far as in the air: there it stands at a middle distance */
     let bc=1e9,ba=sh.ang,bg=0;for(let i=0;i<8;i++){const an=sh.ang+i*TAU/8,g=hAt(W,clamp(a.x+Math.cos(an)*ur,-ROOM,ROOM),clamp(a.z+Math.sin(an)*ur,-ROOM,ROOM)),c=g+Math.abs(wrap(an-sh.ang))*1.5;if(c<bc){bc=c;ba=an;bg=g}}
     /* ...but soon after a dive under only for a big first that cannot be seen from above (DIVE_GAP) */
     const room=bg<sea-5&&a.y<sea-1.8&&hAt(W,a.x,a.z)<sea-3.5&&(!noDive()||sh.follow&&cam.y<sea||!!sh.beat&&sh.beat.w>=DIVE_W&&sea-a.y>DIVE_DEEP);sh.under=room;sh.kind=room?'dive':'close';if(room&&!sh.h){const g=hAt(W,sh.hx,sh.hz);sh.h=clamp(g+(sea-g)*.55,g+2.5,sea-1.3)}sh.ang=ba;sh.w=Math.sign(sh.w||1)*.012/sh.k;if(room)sh.rad=ur;else sh.rad=Math.min(sh.rad,far?(a.spd>1.2?36:28):a.spd>1.2?22:13)}   /* from over the water: nearer than on land, for what lies under water fades with its depth */
    if(!sh.under){sh.up=swims?Math.max(3.5,sh.rad*.45):Math.max(a.m===5?6:3,sh.rad*(far?.22:.3));
     /* a walker among trees: from above there would be nothing but leaves. Look for a gap to stand in, with nothing but air between the eye and the animal,
        or with the crowns high enough to look in under them, between the trunks. The eye then stays in its gap and only turns */
     if(a.m===4&&!a.rooted){const o=[0],free=(x,z)=>canopy(clamp(x,-ROOM,ROOM),clamp(z,-ROOM,ROOM),o)<-1e8;
      let any=false;for(let i=0;i<=8&&!any;i++){const an=sh.ang+sh.w*sh.dur*i/8;any=!free(a.x+Math.cos(an)*sh.rad,a.z+Math.sin(an)*sh.rad)}
      if(any)for(const rr of[sh.rad,sh.rad*1.45,sh.rad*.7])for(let i=0;i<12&&!sh.pin;i++){const an=sh.ang+(i&1?-1:1)*((i+1)>>1)*TAU/12,cx=Math.cos(an),cz=Math.sin(an),px=a.x+cx*rr,pz=a.z+cz*rr;
        if(!free(px,pz)||!free(px+2.5,pz)||!free(px-2.5,pz)||!free(px,pz+2.5)||!free(px,pz-2.5))continue;
        let room=1e9;for(const f of[.75,.5,.25]){const x=a.x+cx*rr*f,z=a.z+cz*rr*f;if(!free(x,z))room=Math.min(room,o[0]-hAt(W,x,z))}
        if(room>5.5){sh.pin=[clamp(px,-ROOM,ROOM),clamp(pz,-ROOM,ROOM)];sh.rad=rr;sh.ang=an;sh.w=0;sh.can=-1e9;sh.floor=room<1e8;sh.up=sh.floor?Math.min(3.2,room-2.6):Math.max(3,sh.rad*.3)}}}
     if(!sh.pin)overTrees(sh,sh.id&&a.m===4&&!a.rooted&&canopy(a.x,a.z)<-1e8?1.15:.55)}}}   /* no gap: from above then, and steeply down on one that stands between the crowns */
  else if(!a)sh.who=null}
 /* the eye is slow on purpose, so on something fast it looks where that will be in a moment, not where it is */
 if(sh.who){const a=sh.who,fast=a.spd>1.2&&a.m!==4&&!a.rooted,ld=fast?(a.flock?time-a.t0:0)+2.5:0,ax=a.x+(fast?a.hx*a.spd*ld:0),az=a.z+(fast?a.hz*a.spd*ld:0),tf=fast?1.5:2.5,tp=fast?8:5;
  sh.x=ease(sh.x,ax,sh,'vx',tf,dt,tp);sh.y=ease(sh.y,a.y+(a.rooted?0:.2),sh,'vy',2.5,dt,5);sh.z=ease(sh.z,az,sh,'vz',tf,dt,tp)}
 /* where to stand */
 const sl=sh.hurry||sh.fixed?0:calm();   /* 1 in a long story, where the eye travels, rises, turns and changes its lens slowly (TILT); not to an event, the first cell or the close, which do not wait */
 sh.ang+=sh.w*dt;
 const tx=sh.pin?sh.pin[0]:clamp(sh.x+Math.cos(sh.ang)*sh.rad,-ROOM,ROOM),tz=sh.pin?sh.pin[1]:clamp(sh.z+Math.sin(sh.ang)*sh.rad,-ROOM,ROOM),dist=Math.hypot(tx-cam.x,tz-cam.z),gc=hAt(W,cam.x,cam.z),below=cam.y<sea;
 let hh,fin=1e9;   /* fin: the height it will end at, once it is there */
 if(sh.kind==='sky')hh=Math.max(sh.h,gc+4,canopy(cam.x,cam.z)+2.5);
 else if(sh.under&&(dist<30||below&&dist<130&&wet(cam.x,cam.z,tx,tz,3.5))){const gt=Math.max(hAt(W,tx,tz),gc),a=sh.who,see=Math.max(sightH(sh,tx,tz,gt+3),sightH(sh,cam.x,cam.z,gc+3));
  fin=hh=Math.min(sea-1.3,Math.max(a?sh.y+sh.rad*(a.m===3||a.rooted?.42:.25):sh.h,see));
  if(below&&sh.until&&hAt(W,tx,tz)+3>sea-1.3)sh.rad=Math.max(8,sh.rad*(1-dt*.25))}   /* no room there between the bed and the surface: move in */
 else{const lo=Math.max(hAt(W,tx,tz),sea)+(sh.under?7:sh.up);
  hh=Math.max(sh.under?lo:sightH(sh,tx,tz,lo),sh.can+3,canopy(cam.x,cam.z)+2.5);   /* never down through a crown: only where the sky is open */
  fin=sh.under?Math.min(sea-1.3,Math.max(sh.who?sh.y+sh.rad*.25:sh.h,hAt(W,tx,tz)+3)):hh;hh+=Math.min(60,Math.max(0,dist-40)*.22);   /* a long way is flown high */
  if(!sh.under&&dist<70)hh=Math.max(hh,sightH(sh,cam.x,cam.z,gc+3.5));                                                      /* and the subject is in sight from where the eye is now, too */
  /* and never into a hillside: the ground under the eye and on the way ahead */
  const n=dist>1?Math.min(1,30/dist):0;hh=Math.max(hh,gc+3.5,hAt(W,cam.x+(tx-cam.x)*n*.4,cam.z+(tz-cam.z)*n*.4)+3.5,hAt(W,cam.x+(tx-cam.x)*n,cam.z+(tz-cam.z)*n)+3.5)}
 if(below)drift.dived=time;
 /* it has arrived, and the shot's time begins, when it is near its place and no longer high above it: a scene is not spent on the way down */
 if(!sh.until&&(dist<24&&(below||cam.y-hh<14)||time-sh.start>(sh.late||30+20*sl)))sh.until=time+sh.dur;
 /* the ground it is heading for, a few seconds on: start the climb in time, and where a slope is too steep to climb at this pace, go slower */
 let slow=1e9;{const sp=Math.hypot(cam.vx,cam.vz),cl=below?2.5:6-4*sl,rw=smooth(below?1.5:2,below?4.5:7,sp);   /* rw: only an eye that is going somewhere keeps to the roof; one that has arrived comes down to its subject */
  if(sp>.5)for(let i=0;i<5;i++){const t=i*.9,x=clamp(cam.x+cam.vx*t,-236,236),z=clamp(cam.z+cam.vz*t,-236,236),h0=hAt(W,x,z),g=h0+(roofAt(x,z)-h0)*rw+3.5;
   if(g>hh&&(!sh.under||hh>sea||g<sea-1.3))hh=g;if(i&&g>cam.y+.5)slow=Math.min(slow,cl*sp*t/(g-cam.y))}
  /* a wall close ahead (the upper cone of a volcano stands at 70 degrees): the spring that lifts the eye is too soft for it, so it goes
     no faster than it can climb, down to a creep. Without this the ground pushed the eye up with a jolt */
  let ux=cam.vx,uz=cam.vz,l=sp;if(sp<1){ux=tx-cam.x;uz=tz-cam.z;l=dist}
  if(l>.01)for(const d of[1.5,3.5,7]){const g=hAt(W,clamp(cam.x+ux/l*d,-236,236),clamp(cam.z+uz/l*d,-236,236)),rise=(g+2.6-cam.y)/d;
   if(rise>0){slow=Math.min(slow,(below?1.5:3-2*sl)/rise);if(g+3.5>hh&&(!sh.under||hh>sea||g+3.5<sea-1.3))hh=g+3.5}}}
 /* the higher, the faster it may go: the ground then passes at the same quiet pace */
 {let top=Math.min(Math.max(.6,slow),below?5.5:clamp(7+(cam.y-Math.max(gc,sea))*.32,8,sh.hurry?34:26)*(1-.4*sl));   /* in a long story at three fifths of that: what passes under the eye changes the picture's brightness too */const tau=5,w=2/tau,x=w*dt,e=1/(1+x+.48*x*x+.235*x*x*x);
  /* past a volcano slower still: its smoke is pale and its cone is dark, and close by either one fills the picture in two seconds */
  if(sl>0){let v2=1e9;for(const v of W.volc)v2=Math.min(v2,Math.hypot(v.x-cam.x,v.z-cam.z));top*=1-.6*sl*(1-smooth(25,65,v2))}
  /* a glide, not a plunge: coming in high, it goes no faster forward than the way down allows, or it would end up above the subject looking straight down */
  if(fin<1e8){const need=Math.max(0,cam.y-Math.max(fin,sea+3))/8+(fin<sea?Math.max(0,Math.min(cam.y,sea+3)-fin)/3.2:0);   /* seconds the way down will take: through the air, then through the water */
   if(need>1.5)top=Math.min(top,Math.max(3,dist/(need*.8)))}
  let cx=cam.x-tx,cz=cam.z-tz;const l=Math.hypot(cx,cz),mc=top*tau;if(l>mc){cx*=mc/l;cz*=mc/l}
  const ax=(cam.vx+w*cx)*dt,az=(cam.vz+w*cz)*dt;cam.vx=(cam.vx-w*ax)*e;cam.vz=(cam.vz-w*az)*e;cam.x+=-cx+(cx+ax)*e;cam.z+=-cz+(cz+az)*e}
 cam.y=ease(cam.y,hh,cam,'vy',3.2,dt,below?3.5:(hh<sea?3.5+5.5*smooth(sea+1,sea+12,cam.y):9)*(1-.67*sl));
 /* where to look: at the subject, a little left of it and a little low, so that it sits clear of the words */
 const dx=sh.x-cam.x,dy=sh.y-cam.y,dz=sh.z-cam.z,d=Math.hypot(dx,dz),tw=sh.hurry?.26:.135-(sh.until?.045:.065)*sl;   /* in a long story it turns slower, and slowest on its way to a shot: once there it has to keep up with what it follows */
 let ty=cam.yaw,tp=cam.pitch;
 if(sh.kind==='sky'){ty=sh.yaw;tp=.2}else if(d>2){ty=Math.atan2(dx,-dz)-(mode==='setup'?.2:.035);tp=clamp(Math.atan2(dy,d)-.03,-1.25,.9);
  if(sh.under&&!below)tp=Math.max(tp,-.5)}   /* on the way to something under water there is nothing to see straight down: look ahead at the sea, and the eye goes under looking almost level */
 if(sh.beat&&sh.beat.t==='end'&&sh.until&&Math.abs(wrap(ty-cam.yaw))<.15)tellEnd();   /* the close has no subject: its caption comes when the eye has arrived at the panorama and has turned to it */
 cam.yaw=ease(cam.yaw,cam.yaw+wrap(ty-cam.yaw),drift,'wy',2.6,dt,tw);/* looking far too high or too low means the subject is out of the picture: tilt a little quicker then */
 /* ...but pan and tilt together stay under 18 degrees a second (.29 rad/s here, the rest is room for the spring): the tilt gets what the pan leaves.
    Without this an event that began while the eye looked far up swung it round at 23 */
 const pan=drift.wy*Math.cos(cam.pitch);
 const tilt=tw*(.7+1.1*smooth(.25,.7,Math.abs(tp-cam.pitch)));
 cam.pitch=ease(cam.pitch,tp,drift,'wp',2.6,dt,Math.min(tilt+(TILT-tilt)*sl,Math.sqrt(Math.max(.01,.0841-pan*pan))));
 cam.fov=ease(cam.fov,sh.until?sh.fov:FOV,drift,'wf',3,dt,4-3*sl);
 return hh-sea}
/* ---------- the hand ----------
   Steering by hand is as smooth as the drift: nothing the hand does moves the eye at once. What it asks for is kept (H) and worked off.
   Looking: a drag asks for an angle (ry, rp), which is fed over a few frames into what there still is to turn (yaw, pitch); a spring (TURN)
   turns the eye by it, so the picture comes along softly and glides on a little when it is let go (gy, gp: the pace the drag had).
   Flying: the keys, the wheel and a slide over the land together ask for a velocity, and the eye's own goes over to it by a second spring
   (FLY), which speeds up and slows down by no more than 26 units/s² in the first second after the hand took over and 60 from then on.
   How fast the keys fly goes with the height over the ground (keyPace). The wheel and a pinch owe a way toward what the pointer is on, a part
   of the distance to it (reach); a drag with the right button, or with two fingers, owes the way by which the land follows it (slide); a
   double click flies there in an arc (flyTo). On its way the eye sees the ground coming and rises over it in time, slower toward a steep
   slope, comes to rest softly at the edge of the world, and keeps HOLD off the surface of the water until it is asked through (pass): then
   it goes on the way it was asked, and the painter lays the other side over the picture (THROUGH THE SURFACE in paint.js). It never comes
   to rest within BAND of the surface: through that it goes at least PASS a second.
   Its speeds are the drift's own (cam.vx, vy, vz and drift.wy, wp), so the hand takes over, and hands back, at the speed the eye has. One that
   is still going fast when it is let go to the drift (the F key) is first slowed down here (loose in steer). */
const TURN=.2,FLY=.4,HOLD=2,BAND=.9,PASS=1.6;
const H={on:false,t0:0,ax:0,ay:0,az:0,yaw:0,pitch:0,ry:0,rp:0,gy:0,gp:0,kr:0,kv:0,ox:0,oy:0,oz:0,sx:0,sz:0,fly:null,pass:0,dip:0,dipT:-9};
const part=(dt,tau)=>1-Math.exp(-dt/tau);
/* where the ray through a point of the window (pixels) goes, and what it meets: the ground, or the water from above (unless deep: then the bed under it).
   [x, y, z, how far], or null for the sky */
function ray(px,py){const t=Math.tan(cam.fov*Math.PI/360),a=(px/innerWidth*2-1)*t*innerWidth/innerHeight,b=(1-py/innerHeight*2)*t,d=[0,1,2].map(i=>cF[i]+cR[i]*a+cU[i]*b),l=Math.hypot(d[0],d[1],d[2]);return d.map(v=>v/l)}
function hitRay(d,deep){const at=t=>cam.y+d[1]*t-Math.max(hAt(S.W,cam.x+d[0]*t,cam.z+d[2]*t),cam.y>S.sea&&!deep?S.sea:-1e9);
 for(let t=1,o=0;t<520;o=t,t+=1+t*.012){if(Math.abs(cam.x+d[0]*t)>236||Math.abs(cam.z+d[2]*t)>236)return null;
  if(at(t)<0){for(let i=0;i<8;i++){const m=(o+t)/2;if(at(m)<0)t=m;else o=m}return[cam.x+d[0]*t,cam.y+d[1]*t,cam.z+d[2]*t,t]}}
 return null}
function aimPoint(){const h=hitRay(cF);return h?[h[0],h[2]]:null}
function keyPace(){const g=hAt(S.W,cam.x,cam.z),h=cam.y-g;return(cam.y<S.sea?clamp(4+.5*h,5,11):clamp(6+.4*(cam.y-Math.max(g,S.sea)),6.5,36))*(keys.has('shift')?2.6:1)}
/* toward what lies under that point of the window (n>0: so many notches of the wheel), or away from it */
function reach(px,py,n){const d=ray(px,py),over=cam.y>S.sea,h0=hitRay(d),wet=over&&n>0&&h0&&h0[1]<S.sea+.05,h=wet?hitRay(d,true)||h0:h0;   /* on the water: toward the bed under it */
 let far=clamp(h?h[3]-2:90,0,150);
 if(!over&&n>0&&d[1]>.05)far=Math.min(far,Math.max(0,(S.sea+2*HOLD-cam.y-H.oy)/d[1]));   /* from under the water up at the sky: toward a point a little over the surface, not into the air */
 const s=n>0?far*(1-Math.exp(-.13*n)):Math.max(far,8)*.15*n;H.fly=null;
 H.ox+=d[0]*s;H.oy+=d[1]*s;H.oz+=d[2]*s;const l=Math.hypot(H.ox,H.oy,H.oz),m=30;if(l>m){H.ox*=m/l;H.oy*=m/l;H.oz*=m/l}
 /* the way toward the other side asks through (byHand): down toward a point on the water (not on the land), or up toward the surface from under
    it; a way back takes that back. A nearly level way, along the surface, does neither */
 const go=Math.sign(d[1]*n);
 if(Math.abs(d[1])>.1){if(over?wet&&go<0:go>0){H.dip=go;H.dipT=clock}else if(over?go>0:go<0)H.dip=0}}
/* the land under the hand goes along with it */
let grab=null;
function slide(px,py,dx,dy){if(!grab){const d=ray(px,py),h=hitRay(d);grab={far:clamp(h?h[3]:60,4,130),steep:clamp(-d[1],.3,1)}}
 const k=grab.far*2*Math.tan(cam.fov*Math.PI/360)/innerHeight,l=Math.hypot(cF[0],cF[2])||1,fx=cF[0]/l,fz=cF[2]/l,f=dy*k/grab.steep;H.fly=null;
 H.sx+=fx*f-cR[0]*dx*k;H.sz+=fz*f-cR[2]*dx*k;const m=26,o=Math.hypot(H.sx,H.sz);if(o>m){H.sx*=m/o;H.sz*=m/o}}
/* to the place under that point of the window: the eye comes to stand before it, on the side it is on already */
function flyTo(px,py,at){const h=at?[at.x,at.y,at.z,Math.hypot(at.x-cam.x,at.y-cam.y,at.z-cam.z)]:hitRay(ray(px,py));if(!h)return false;const W=S.W,sea=S.sea,under=cam.y<sea,[x,y,z,far]=h,a=Math.atan2(cam.z-z,cam.x-x),rad=clamp(far*.3,9,36),tx=clamp(x+Math.cos(a)*rad,-ROOM,ROOM),tz=clamp(z+Math.sin(a)*rad,-ROOM,ROOM),g=hAt(W,tx,tz);
 const ty=under?Math.min(Math.max(g+rad*.3,g+2.5),sea-HOLD-.3):sightH({x,y:y+1,z},tx,tz,Math.max(g,sea)+clamp(rad*.42,4.5,14));
 if(under&&g+2.5>sea-HOLD)return false;
 touchCam();H.fly={x,y:y+1,z,tx,ty,tz,t:clock};H.ox=H.oy=H.oz=H.sx=H.sz=0;return true}
function byHand(dt,time){const W=S.W,sea=S.sea,under=cam.y<sea,free=!drifting();   /* free: it is the hand that steers, not the drift that waits for the eye to slow down */
 if(!H.on)Object.assign(H,{on:true,t0:time,ax:0,ay:0,az:0,yaw:drift.wy*TURN/2,pitch:drift.wp*TURN/2,gy:0,gp:0,kr:0,kv:0,ox:0,oy:0,oz:0,sx:0,sz:0,pass:0});
 let f=0,r=0,u=0,k=0;
 if(free){if(keys.has('w')||keys.has('arrowup'))f++;if(keys.has('s')||keys.has('arrowdown'))f--;if(keys.has('d'))r++;if(keys.has('a'))r--;if(keys.has('e'))u++;if(keys.has('q'))u--;if(keys.has('arrowright'))k++;if(keys.has('arrowleft'))k--}
 if(f||r||u||k||H.ry||H.rp||!free)H.fly=null;
 /* looking */
 {const n=part(dt,.045),y=H.ry*n,p=H.rp*n;H.ry-=y;H.rp-=p;if(Math.abs(H.ry)+Math.abs(H.rp)<1e-5)H.ry=H.rp=0;H.yaw+=y;H.pitch+=p;
  if(ptrs.size){const m=part(dt,.08);H.gy+=(y/dt-H.gy)*m;H.gp+=(p/dt-H.gp)*m}else{H.yaw+=H.gy*dt;H.pitch+=H.gp*dt;const m=1-part(dt,.28);H.gy*=m;H.gp*=m}
  H.kr=ease(H.kr,k*.95,H,'kv',.35,dt,4);H.yaw+=H.kr*dt;H.yaw=clamp(H.yaw,-1.4,1.4);H.pitch=clamp(H.pitch,-1.35-cam.pitch,1.35-cam.pitch)}
 let vx=0,vy=0,vz=0,tau=TURN,top=3;
 if(H.fly){const o=H.fly,dx=o.tx-cam.x,dz=o.tz-cam.z,l=Math.hypot(dx,dz),sp=Math.min(22,l/1.7),hh=o.ty+Math.min(26,Math.max(0,l-22)*.2);touchCam();
  if(l>.01){vx=dx/l*sp;vz=dz/l*sp}vy=clamp((hh-cam.y)/1.6,-8,8);const qx=o.x-cam.x,qz=o.z-cam.z,q=Math.hypot(qx,qz);tau=1.3;top=.5;
  if(q>2){H.yaw=wrap(Math.atan2(qx,-qz)-cam.yaw);H.pitch=clamp(Math.atan2(o.y-cam.y,q),-1.2,.6)-cam.pitch}
  if(l<1.2&&Math.abs(o.ty-cam.y)<1&&Math.abs(H.yaw)<.03||time-o.t>40){H.fly=null;H.yaw=drift.wy*TURN/2;H.pitch=drift.wp*TURN/2}}
 {const y=cam.yaw,p=cam.pitch;cam.yaw=ease(y,y+H.yaw,drift,'wy',tau,dt,top);cam.pitch=ease(p,p+H.pitch,drift,'wp',tau,dt,top);H.yaw-=cam.yaw-y;H.pitch-=cam.pitch-p}
 cam.fov=ease(cam.fov,FOV,drift,'wf',2,dt,8);
 /* flying: what is asked for */
 const sp=f||r||u?keyPace():0,ky=(cF[1]*f+u*.7)*sp;vx+=(cF[0]*f+cR[0]*r)*sp;vy+=ky;vz+=(cF[2]*f+cR[2]*r)*sp;
 {const n=part(dt,.45),m=part(dt,.14);vx+=(H.ox*n+H.sx*m)/dt;vy+=H.oy*n/dt;vz+=(H.oz*n+H.sz*m)/dt;H.ox*=1-n;H.oy*=1-n;H.oz*=1-n;H.sx*=1-m;H.sz*=1-m}
 /* what the world allows: the ground ahead, over the next two and a half seconds and the next few units */
 const va=Math.hypot(cam.vx,cam.vz),wa=Math.hypot(vx,vz);let slow=1e9,lift=-1e9,gMax=-1e9;
 const g0=hAt(W,cam.x,cam.z)+2.2;lift=(g0-cam.y)/.6;
 if(va>.3||wa>.3){const s=va>.3?va:wa,ux=va>.3?cam.vx/va:vx/wa,uz=va>.3?cam.vz/va:vz/wa;
  for(const d of[1.5,4,8,.4*s,.8*s,1.2*s,1.6*s,2*s,2.5*s]){const x=clamp(cam.x+ux*d,-238,238),z=clamp(cam.z+uz*d,-238,238),g=hAt(W,x,z)+2.2,c=g-cam.y;gMax=Math.max(gMax,g);if(c<=0)continue;
   lift=Math.max(lift,c/Math.max(.3,d/Math.max(s,2)-.35,c/13));slow=Math.min(slow,7*d/c)}}   /* it climbs at 7 units a second */
 /* through the water's surface, when the keys (or the wheel, toward the water: reach) ask for it, or where the bed comes up to it */
 const ask=Math.abs(ky)>1.2?Math.sign(ky):time-H.dipT<1.2?H.dip:0,off=cam.y-sea;
 /* under water the eye needs BAND under the surface and its 2.2 over the bed; where the bed comes up to that, it is sent up through (forced) */
 const room=sea-BAND-.4,forced=under&&(Math.max(g0,gMax)>room&&off>-HOLD-1.5&&va+wa>.5||g0>room);
 if(!H.pass){if(!under&&ask<0&&off<HOLD+6&&g0<room)H.pass=-1;else if(under&&(ask>0&&off>-HOLD-6||forced))H.pass=1}
 if(H.pass<0&&g0>room)H.pass=off>0?0:1;   /* no room under it here */
 if(H.pass&&ask!==H.pass&&!forced&&H.pass*off<=-BAND)H.pass=0;   /* no longer asked, and still clear of the band on this side: it stays where the way it was asked ends */
 if(H.pass&&H.pass*off>=BAND)H.pass=0;
 /* going through, it keeps the way it was asked to go, and only in the band does it go at least PASS: nothing pulls it on to a depth or a height */
 if(H.pass){vy=Math.max(vy,lift);if(H.pass*off>-BAND||forced)vy=H.pass<0?Math.min(vy,-PASS):Math.max(vy,PASS,Math.min(lift,8))}
 else{vy=Math.max(vy,lift);
  /* not asked through: it comes to rest HOLD off the surface, but where it already is nearer (just come through) it is not pushed away, only out of the band */
  if(under)vy=Math.min(vy,Math.max(0,(-HOLD-off)/.6),off>-BAND?(-BAND-off)/.4:1e9);else vy=Math.max(vy,Math.min(0,(HOLD-off)/.6),off<BAND?(BAND-off)/.4:-1e9)}
 vy=Math.min(vy,(186-cam.y)/.8);
 {const l=Math.hypot(vx,vz),m=Math.min(60,Math.max(slow,.8));if(l>m){vx*=m/l;vz*=m/l}
  /* toward the edge of the map slower and slower, to a stop; let go out there, it floats back a little */
  const e=.45,rim=f||r?228:214,hem=(v,p)=>{const o=(rim-Math.abs(p))*e,s=Math.sign(p);return v*s>Math.max(o,-1.2)?s*Math.max(o,-1.2):v};vx=hem(vx,cam.x);vz=hem(vz,cam.z)}
 /* ...and the eye goes over to it */
 {let dx=cam.vx-vx,dy=cam.vy-vy,dz=cam.vz-vz;const l=Math.hypot(dx,dy,dz),m=(26+(free?34*smooth(1,2.5,time-H.t0):0))*FLY;if(l>m){dx*=m/l;dy*=m/l;dz*=m/l}
  const px=cam.vx,py=cam.vy,pz=cam.vz;cam.vx=ease(px,px-dx,H,'ax',FLY,dt,1e3);cam.vy=ease(py,py-dy,H,'ay',FLY*.75,dt,1e3);cam.vz=ease(pz,pz-dz,H,'az',FLY,dt,1e3);
  cam.x+=cam.vx*dt;cam.y+=cam.vy*dt;cam.z+=cam.vz*dt}
 /* when the eye is let go again it takes up what it was left looking at, from where it was left */
 if(free){if(drift.shot){owe(drift.shot,time);drift.shot=null;drift.queue=drift.queue.filter(v=>v.w>=3)}if(drift.on){const p=aimPoint();drift.keep=p?[p[0],p[1]]:null}}
 return H.pass||cam.vy}
function steer(dt,time){
 if(keys.size||ptrs.size&&H.drag)touchCam();
 const loose=H.on&&drifting()&&(Math.hypot(cam.vx,cam.vy,cam.vz)>14||Math.hypot(drift.wy,drift.wp)>.15),want=drifting()&&!loose?(H.on=false,auto(dt,time)):byHand(dt,time);
 cam.soft=drifting();cam.x=clamp(cam.x,-236,236);cam.z=clamp(cam.z,-236,236);cam.pitch=clamp(cam.pitch,-1.45,1.45);
 const g=hAt(S.W,cam.x,cam.z)+1.3;if(cam.y<g){cam.y=g;if(cam.vy<0)cam.vy=0}if(cam.y>190)cam.y=190;
 if(Math.abs(cam.y-S.sea)<.35)cam.y=S.sea+((Math.abs(want)>.3?want<0:cam.y<S.sea)?-.35:.35)}
function touchCam(){drift.manual=clock}
/* Pointers on the picture: where each is, how far it went (under 5 pixels it is a click or a tap), whether it slides (the right button).
   One finger looks, two together slide over the land and pinch. A second click (or tap) close by within TWICE ms flies there */
const ptrs=new Map(),TWICE=380;let pinch=null,tap={t:-1e4,x:0,y:0},flownT=-1e4,tapT=0,tap0=null;
const mid=()=>{const[a,b]=[...ptrs.values()];return{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}};
cv.addEventListener('pointerdown',e=>{if(e.button===1)return;try{cv.setPointerCapture(e.pointerId)}catch(x){}
 ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY,far:0,slide:e.button===2});cv.classList.add('drag');grab=null;pinch=ptrs.size>1?mid():null});
cv.addEventListener('pointermove',e=>{const p=ptrs.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;p.far+=Math.hypot(dx,dy);if(p.far<5&&ptrs.size<2)return;touchCam();H.drag=true;hideCard();
 if(ptrs.size>1){const m=mid(),o=pinch||m;pinch=m;slide(m.x,m.y,m.x-o.x,m.y-o.y);if(o.d>20&&m.d>20)reach(m.x,m.y,clamp(Math.log(m.d/o.d),-.5,.5)*7.5)}
 else if(p.slide)slide(p.x,p.y,dx,dy);
 else{const k=.0035*cam.fov/FOV;H.ry-=dx*k;H.rp+=dy*k}});
const ptrUp=e=>{const p=ptrs.get(e.pointerId);if(!p)return;const was=ptrs.size;ptrs.delete(e.pointerId);pinch=null;grab=null;if(!ptrs.size){cv.classList.remove('drag');H.drag=false}
 if(p.far>=5||was>1){flownT=performance.now();return}
 if(e.type!=='pointerup'||p.slide)return;
 const t=performance.now(),twice=t-tap.t<TWICE&&Math.hypot(p.x-tap.x,p.y-tap.y)<24;tap=twice?{t:-1e4,x:0,y:0}:{t,x:p.x,y:p.y};
 clearTimeout(tapT);if(twice&&mode==='run'&&flyTo(p.x,p.y,tap0)){flownT=t;hideCard();return}
 tap0=mode==='run'&&!twice?pick(p.x,p.y,e.pointerType==='mouse'?12:18):null;if(tap0){card(tap0.s.id,p.x,p.y,tap0);return}
 /* no mouse to move: a tap on the picture that was not a drag brings the frame, a second one sends it away; it waits a moment for a second tap close by, which flies there and shows nothing */
 if(e.pointerType!=='mouse'&&!twice)tapT=setTimeout(()=>{if(document.body.classList.contains('awake'))rest(true);else wake(6000)},TWICE)};
cv.addEventListener('pointerup',ptrUp);cv.addEventListener('pointercancel',ptrUp);cv.addEventListener('contextmenu',e=>e.preventDefault());
/* a notch of the wheel is 100 pixels, or three lines; a pinch on a touchpad comes as small turns of the wheel with Ctrl */
cv.addEventListener('wheel',e=>{e.preventDefault();touchCam();hideCard();flownT=performance.now();reach(e.clientX,e.clientY,clamp(-e.deltaY*(e.deltaMode===1?33:e.deltaMode===2?400:1)*(e.ctrlKey?5:1)/100,-3,3))},{passive:false});

/* ---------- the close ----------
   When the story is over (over in sim.js) the eye goes to the world's best panorama, and when it has arrived one caption closes the
   story: the legend, with the closing sentence (closing in story.js) where a chapter has its meaning. After that the world stands still
   and the painting goes on: animals move, clouds drift, the eye wanders, and there is no news and nothing to set off. A finished world
   that is opened again begins with the same panorama and the same sentence.
   endV is the beat of the close, and says that this world's story is finished for as long as the world is open (theEnd makes it, from
   happen, also for a world that was saved after its end). It waits its turn like any beat, so the eye first finishes the scene it is
   holding, and comes back when the viewer was steering. Where the eye does not drift, the caption comes at once (updateHud).
   endView is the panorama: of every place and every side to see it from, the one with the most of the world's life in the picture, open
   water before the eye and land beyond it, the light from the side or ahead and little to climb. It is
   worked out from the world alone, without dice, so it is the same view whenever it is asked for (FL.finale goes there again). */
const END_SEC=45,END_SHOT=90;let endV=null;
function endView(){const W=S.W,sea=S.sea,life=new Float32Array(NR),rad=165,up=26;let top=.01,best=null,bs=-1e9;
 for(let k=0;k<NR;k++){life[k]=score(k);if(life[k]>top)top=life[k]}
 for(let k=0;k<NR;k++){const x=rcx(k),z=rcz(k);if(Math.abs(x)>200||Math.abs(z)>200)continue;
  const y=Math.max(hAt(W,x,z),sea),probe={x,y,z};
  for(let i=0;i<16;i++){const a=i*TAU/16,ex=x+Math.cos(a)*rad,ez=z+Math.sin(a)*rad;if(Math.abs(ex)>ROOM||Math.abs(ez)>ROOM)continue;
   /* what lives in the picture: along the line of sight and to both sides of it, the near counting most; a look out over the edge of the world counts for nothing */
   let lv=0,lw=0;for(const o of[-.3,0,.3])for(let d=60;d<=270;d+=30){const px=ex-Math.cos(a+o)*d,pz=ez-Math.sin(a+o)*d,w=1/(1+d/90);lw+=w;if(Math.abs(px)<240&&Math.abs(pz)<240)lv+=w*life[regOf(px,pz)]}
   /* along the line of sight, from the eye to well past the place: water under the eye and before it (nothing stands in front of the lens there), then land */
   let near=0,far=0;for(let j=0;j<8;j++){const f=j/8*1.7,dry=hAt(W,ex+(x-ex)*f,ez+(z-ez)*f)>sea;if(j<3){if(!dry)near++}else if(dry)far++}
   const lo=Math.max(hAt(W,ex,ez),sea)+up,climb=sightH(probe,ex,ez,lo)-lo,
    sc=3*lv/(lw*top)+.7*near+.4*far+(1-Math.abs(wrap(a-SUNSIDE))/Math.PI)*1.5-climb*.07;
   if(sc>bs){bs=sc;best={x,y,z,ang:a,rad,up}}}}
 return best}
function theEnd(){endV={t:'end',w:9,text:closing(S),tick:S.tick,next:0,tries:0,seen:0,told:false};tickAcc=0;document.body.classList.add('told');if(paused)setPaused(false);
 drift.queue.length=0;if(drift.on)visit(endV);lastHud=0;save()}
function tellEnd(){if(!endV||endV.told)return;endV.told=true;if(!guest&&!endAt){endAt=Date.now();save()}toAlbum();caps.now(2,clock);lastHud=0}

/* ---------- worlds ---------- */
/* the interface wears the colours of the world's light: the hand (hand/*.js) hears of them when they have changed, which through a day is some two dozen times, by no more
   at a time than can be seen. The hand paints all its signs anew for it */
let worn=null;function dress(){const sky=debug.U.uSky.value;if(!worn||sky.reduce((t,v,i)=>t+Math.abs(v-worn[i]),0)>.3){worn=Array.from(sky);document.dispatchEvent(new CustomEvent('look',{detail:worn}))}}
/* a button of the interface: its sign (data-s: a name in SIGN of the hand), its word */
function sign(b,s,word){if(s)b.querySelector('.sign').dataset.s=s;b.querySelector('u').textContent=word}
const fresh=()=>newSim(Object.assign({},P));
function worldChanged(){hideCard();for(const I of inkers)I.now=true;trHold=null;setWorld(S,clock);dress();SUNSIDE=Math.atan2(Math.cos(SUNAZ),-Math.sin(SUNAZ));lastSync=-9;shownEra=-2;shownNews=-1;logN=-1;markN=-1;seenNews=S.news;caps=capGate();endV=null;picAt=0;document.body.classList.remove('told');drift.shot=null;drift.queue.length=0;drift.recent.length=0;drift.cast.length=0;drift.seq=1;drift.lastEv=-99;lastHunt=clock-HUNT_GAP+60}
/* A save is the world and how it was left. end: the wall time at which the close of its story was told (0 until then), text: the closing sentence.
   A world whose story was told is not opened again as today's world: it makes way for a new one (the morning, below) */
let endAt=0;
const snap=()=>({sim:saveSim(S),wall:Date.now(),paused,acc:tickAcc,speed,end:endAt,text:endAt&&endV?endV.text:''});
function save(){if(mode!=='run'||guest)return;const o=JSON.stringify(snap());if(put(SAVE,o))return;try{localStorage.removeItem(PAST)}catch(e){}put(SAVE,o)}   /* no room: the album goes first, then yesterday's world */
/* writes to the browser's storage. Where it is full the album gives way, its oldest pages first; false where there is no room even so, or no storage at all */
function put(key,s){for(;;)try{localStorage.setItem(key,s);return true}catch(e){if(!thin())return false}}
function readSave(){try{const o=JSON.parse(localStorage.getItem(SAVE)||'null');return o&&o.sim&&o.sim.v===SAVEV?o:null}catch(e){return null}}
function setPaused(v){paused=v;sign($('play'),v?'play':'pause',v?'Play':'Pause');$('pz').hidden=!v;lastHud=0}
/* a new world takes the place of the saved one. If that one's story was told it is kept as yesterday's world (keepPast, after the new world's
   small save has made room); one that was under way is gone, as the menu says. Returns whether a world was kept */
function begin(){const o=readSave();S=fresh();worldChanged();enter();tickAcc=0;endAt=0;setPaused(false);save();return!!(o&&o.end&&keepPast(o))}
/* a saved world opens at the tick it was saved at, however long ago that was: it waits while the page is closed (acc is what the world still owed when it was saved) */
function resume(o){S=loadSim(o.sim);P=Object.assign({},S.P);worldChanged();enter();setSpeed(o.speed||1);setPaused(!!o.paused&&!over(S));
 tickAcc=o.acc||0;endAt=o.end||0}

/* ---------- the morning ----------
   A story that is told makes way. Opening the page on one starts a new world by itself (renew): a new number, the planet that number rolls,
   the story as long as the last. A page that was left open on one does the same at the first sign of somebody on a later day (person,
   morning): a move of the mouse, a key, a touch. Never under somebody's eyes: it takes a new day (which turns at four in the morning, so
   that a late evening is one day) and an hour in which nobody touched the page, and the picture goes dark between the two worlds (curtain).

   The world that was told is kept whole under PAST, as a list with one entry: its number, its settings, the tick and the moment it was told,
   its closing sentence, and its save (sim). What stays of the worlds before it is a page in the album, below. The More
   menu has "Yesterday's world" to look at it (toPast). It is looked at, not gone on with: it stands still as every told world does, nothing
   of it is saved (guest holds today's world as it was left, and save does nothing meanwhile), and today's world gets the time that passed
   when one goes back (toToday, owed), as it does for a tab behind other work. A page that is closed while it shows opens on today's world. */
const HOUR=3600e3,dayOf=t=>{const d=new Date(t-4*HOUR);return d.getFullYear()*1e4+d.getMonth()*100+d.getDate()};
let guest=null,owed=0,hand=Date.now(),swapping=false;
function keepPast(o){const e={seed:o.sim.P.seed,P:o.sim.P,tick:o.sim.tick,end:o.end,text:o.text||'',sim:o.sim},s=JSON.stringify({list:[e]});
 if(put(PAST,s))return true;try{localStorage.removeItem(PAST)}catch(x){}return put(PAST,s)}
function readPast(){try{const o=JSON.parse(localStorage.getItem(PAST)||'null'),e=o&&o.list&&o.list[0];return e&&e.sim&&e.sim.v===SAVEV?e:null}catch(x){return null}}
/* one world goes and another comes: the picture goes dark, the worlds change places behind it (swap), and it comes up again while the first strokes are laid */
function curtain(swap){if(swapping)return;swapping=true;const c=$('curtain');c.classList.add('on');
 setTimeout(()=>{try{swap()}finally{setTimeout(()=>{c.classList.remove('on');swapping=false},600)}},reduced?60:950)}
function renew(old){P=rolled(newNo(),old);setSpeed(1);const kept=begin();caps.now(2,clock);
 showNews(`A new world, No. ${P.seed}.`+(kept?" Yesterday's world is kept under More.":''),20)}
function morning(){curtain(()=>{const old=guest?guest.sim.P:S.P;if(guest){guest=null;guestUi()}else save();renew(old);if(drift.on)cut(pano(clock))})}
/* a sign of somebody at the page. True when it began a new world: the frame then waits for that one */
function person(){const n=Date.now(),idle=n-hand,e=guest?guest.end:endAt;hand=n;
 if(mode!=='run'||swapping||!e||idle<HOUR||dayOf(n)===dayOf(e))return false;morning();return true}
function guestUi(){const g=!!guest,b=$('btnPast');document.body.classList.toggle('guest',g);$('what').textContent=g?"Yesterday's world,":'World';$('btnBack').hidden=!g;
 if(g){b.hidden=false;b.textContent="Back to today's world";delete b.dataset.tip}else{const e=readPast();b.hidden=!e;if(e){b.textContent="Yesterday's world";b.dataset.tip=`World No. ${e.seed}, as its story left it`}}}
function toPast(){const e=readPast();if(!e||guest||mode!=='run'||swapping)return;showMenu(false);
 curtain(()=>{save();const t=snap();try{guest=t;owed=0;resume({sim:e.sim,end:e.end||1,text:e.text});if(drift.on&&over(S)){const b=endView();cut(shoot('pano',b.x,b.z,clock,{ang:b.ang,rad:b.rad,up:b.up,y:b.y+b.rad*.06}))}}
  catch(x){guest=null;resume(t)}guestUi()})}
function toToday(){if(!guest||swapping)return;showMenu(false);
 curtain(()=>{const o=guest;guest=null;resume(o);if(!paused)tickAcc=Math.min(tickAcc+owed*rate()*speed,TOTAL);guestUi();if(drift.on)cut(pano(clock))})}
$('btnPast').addEventListener('click',()=>guest?toToday():toPast());$('btnBack').addEventListener('click',toToday);

/* ---------- the album ----------
   Of every world whose story was told a page stays: its number and settings (P), the moment it was told (end, which is also what it is known
   by), the closing sentence, and a small picture of the closing panorama. tellEnd makes the page (toAlbum), and the picture is taken two
   seconds later from the frame just painted (picAt, picture, in paint). The newest is first and there are ALBUM_MAX at most: 24 are some
   0.35 MB, beside 0.5 for two whole worlds, of the 5 a browser gives. It is the first thing to go where that is not enough (put, thin): it is
   never in the way of a world. The page in the field notes shows one world large and all of them small (drawBook); the world that is shown
   can be begun again, by way of the setup screen, so that nothing under way is lost by one click. */
const ALBUM_MAX=24,PICW=400,PICH=250;let picAt=0,bookOn=0;
function readAlbum(){try{const o=JSON.parse(localStorage.getItem(ALBUM)||'null');return o&&Array.isArray(o.list)?o.list.filter(e=>e&&e.P&&e.end):[]}catch(x){return[]}}
const anyAlbum=()=>{try{return!!localStorage.getItem(ALBUM)}catch(x){return false}};
/* an album that does not fit loses its oldest pages until it does */
function writeAlbum(l){for(l=l.slice(0,ALBUM_MAX);l.length;l.pop())try{localStorage.setItem(ALBUM,JSON.stringify({list:l}));return}catch(x){}}
/* makes room for something that matters more: a third of the album, the oldest, or all that is left of it. False when there is none */
function thin(){try{if(!anyAlbum())return false;const l=readAlbum(),k=l.length-Math.ceil(l.length/3);localStorage.removeItem(ALBUM);if(k>0)writeAlbum(l.slice(0,k));return true}catch(x){return false}}
function toAlbum(pic){if(!endV||!(endAt>1))return;const l=readAlbum();let e=l.find(q=>q.end===endAt);
 if(!e){e={seed:S.P.seed,P:Object.assign({},S.P),end:endAt,text:endV.text};l.unshift(e);l.sort((a,b)=>b.end-a.end)}
 if(pic)e.pic=pic;else if(!e.pic)picAt=clock+2;
 writeAlbum(l);bookUi()}
/* the canvas as it was just painted, small: only in the task that painted it, afterwards the browser may have wiped it */
function picture(){try{const c=document.createElement('canvas'),g=c.getContext('2d'),k=Math.max(PICW/cv.width,PICH/cv.height),w=cv.width*k,h=cv.height*k;c.width=PICW;c.height=PICH;
  g.imageSmoothingQuality='high';g.drawImage(cv,(PICW-w)/2,(PICH-h)/2,w,h);const u=c.toDataURL('image/webp',.7);return u.startsWith('data:image/webp')?u:c.toDataURL('image/jpeg',.7)}catch(x){return''}}
function paint(dt){render(clock,dt);if(picAt&&clock>=picAt){picAt=0;const p=picture();if(p)toAlbum(p)}}
/* the page shows once there is something in it: a tab of the field notes, and a row in the More menu that opens it */
function bookUi(){const none=!anyAlbum();$('tBook').hidden=none;$('btnBook').hidden=none;if(tab==='book')none?setTab('life'):drawBook()}
const bookDay=t=>new Date(t).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
function drawBook(){if($('side').hidden||tab!=='book')return;const l=readAlbum(),w=$('bookWall');if(!l.some(e=>e.end===bookOn))bookOn=l.length?l[0].end:0;
 w.replaceChildren(...l.map(e=>{const b=document.createElement('button');b.type='button';b.dataset.end=e.end;b.dataset.tip=`World No. ${e.seed}, ${bookDay(e.end)}`;b.setAttribute("aria-label",b.dataset.tip);if(e.pic){const i=new Image();i.alt='';i.src=e.pic;b.append(i)}return b}));showPage(l)}
function showPage(l=readAlbum()){const e=l.find(q=>q.end===bookOn);$('bookOne').hidden=!e;for(const b of $('bookWall').children)b.setAttribute('aria-pressed',+b.dataset.end===bookOn);if(!e)return;
 $('bookPic').hidden=!e.pic;if(e.pic)$('bookPic').src=e.pic;$('bookPic').alt=`World No. ${e.seed} at the close of its story`;$('bookNo').textContent=`World No. ${e.seed}`;$('bookDay').textContent=bookDay(e.end);$('bookText').textContent=e.text||''}
$('bookWall').addEventListener('click',e=>{const b=e.target.closest('button');if(b){bookOn=+b.dataset.end;showPage()}});
$('bookGo').addEventListener('click',()=>{const e=readAlbum().find(q=>q.end===bookOn);if(e)toSetup(e.P)});
$('btnBook').addEventListener('click',()=>{showMenu(false);if($('side').hidden)toggleNotes();setTab('book')});
function enter(){mode='run';$('setup').hidden=true;$('hud').hidden=false;$('seedno').textContent=S.P.seed;drift.manual=-99;lastSave=performance.now();
 document.body.classList.add('run');lastHud=0;wake(5000)}
function showP(){for(const[id,key]of[['pWarm','warm'],['pOcean','ocean'],['pGeo','geo'],['pTide','tide']])$(id).value=Math.round(P[key]*100);$('pSeed').value=P.seed;$('pNature').checked=P.nature!==false;
 document.querySelectorAll('input[name=dur]').forEach(r=>{r.checked=+r.value===P.dur});forecast()}
/* p: the settings to show there, of a world in the album; without it those of the world that is open */
function toSetup(p){if(swapping)return;if(guest){P=Object.assign({},guest.sim.P);guest=null;guestUi()}else save();if(p)P=Object.assign({},p);showP();hideCard();mode='setup';rest(true);document.body.classList.remove('run');$('setup').hidden=false;$('hud').hidden=true;$('side').hidden=true;$('btnNotes').setAttribute('aria-pressed','false');showSave();fitSetup();preview(!!p)}
function showSave(){const o=readSave(),b=$('cont');b.hidden=!o;if(o)b.querySelector('u').innerHTML=`Continue <span>No. ${+o.sim.P.seed} (${yearsText(o.sim.tick)})</span>`}
let pvT=0;
/* the world on the setup screen changes under the camera, which stays with the place it was showing while a slider is moved. Another
   number is another planet (planet): that one is shown at once in a panorama of its own, so that one sees what was rolled */
function preview(planet){clearTimeout(pvT);pvT=setTimeout(()=>{if(mode!=='setup')return;const sh=drift.shot,keep=sh&&sh.kind!=='sky'?[sh.hx,sh.hz,{rad:Math.max(45,sh.rad),up:Math.max(14,sh.up)}]:null;S=fresh();worldChanged();
  if(planet&&drift.on)cut(pano(clock));else drift.keep=keep;drift.manual=-99},90)}
/* The forecast says the planet in four parts, as grade has them: sun and water in five steps, inner heat and moon in three. The longest it
   can get is the one fitSetup measures with (index.html): change the words here and that one has to follow */
const grade=p=>[Math.min(4,p.warm*5|0),Math.min(4,p.ocean*5|0),p.geo<.35?0:p.geo>.65?2:1,p.tide<.35?0:p.tide>.65?2:1];
const FORE=[['A cold','A cool','A mild','A warm','A hot'],['world of broad continents and enclosed seas','world of wide lands and winding seas','world of seas and continents','world of wide seas and long coasts','ocean world dotted with islands'],
 ['with a quiet crust and few vents','with a few volcanoes and vents','restless with volcanoes and deep vents'],['The shores barely move.','Gentle tides work the shores.','Strong tides wash wide shores.']];
function forecast(){const g=grade(P),w=FORE.map((f,i)=>f[g[i]]);$('fore').textContent=`${w[0]} ${w[1]}, ${w[2]}. ${w[3]}`}
/* Shuffle rolls the whole planet: a new number, and sun, water, inner heat and moon with it; the sliders move along and can still be put where
   one wants. A number is taken whose forecast none of the last nine had, and that differs from the last in two of its four parts at least
   (where forty tries find one), so that every press gives another planet to look at */
const fores=[grade(P).join('')];
function shuffle(){let p,g;for(let i=0;i<40;i++){p=rolled(newNo(),P);g=grade(p).join('');const last=fores[fores.length-1];let d=0;for(let j=0;j<4;j++)if(g[j]!==last[j])d++;
  if(!fores.includes(g)&&(d>1||i>25))break}
 fores.push(g);if(fores.length>9)fores.shift();P=p;showP();preview(true)}
for(const[id,key]of[['pWarm','warm'],['pOcean','ocean'],['pGeo','geo'],['pTide','tide']])$(id).addEventListener('input',e=>{P[key]=e.target.value/100;forecast();preview()});
$('pNature').addEventListener('change',e=>{P.nature=e.target.checked});
document.querySelectorAll('input[name=dur]').forEach(r=>r.addEventListener('change',()=>{if(r.checked)P.dur=+r.value}));
$('pSeed').addEventListener('change',e=>{const v=parseInt(e.target.value.replace(/\D/g,''),10);P.seed=clamp(isNaN(v)?P.seed:v,1,99999);e.target.value=P.seed;preview(true)});
$('shuffle').addEventListener('click',shuffle);
$('begin').addEventListener('click',begin);
$('cont').addEventListener('click',()=>{const o=readSave();if(o)resume(o)});
$('btnNew').addEventListener('click',()=>toSetup());

/* ---------- events ---------- */
function trigger(t){
 if(mode!=='run'||endV)return;const R=S.R,aim=aimPoint();
 if(t==='meteor'){const p=aim||[(Math.random()-.5)*300,(Math.random()-.5)*300];evMeteor(S,p[0],p[1],.15+.85*Math.pow(R(),1.3),true)}
 else if(t==='volcano'){const p=aim||[cam.x,cam.z];let bi=0,bd=1e9;S.W.volc.forEach((v,i)=>{const d=Math.hypot(v.x-p[0],v.z-p[1]);if(d<bd){bd=d;bi=i}});evVolcano(S,bi,.15+.85*Math.pow(R(),1.3),true);
  const v=S.W.volc[bi];if(drift.on)visit({t:'witness',x:v.x,z:v.z,dur:44},true)}
 else{evSolar(S,.2+.8*Math.pow(R(),1.2),true);if(drifting())visit({t:'sky'},true)}
 /* what you set off yourself shows at once, and is told at once whatever its size; nature's own events wait for the camera (watch) */
 for(const e of S.fx)startFx(e);S.fx.length=0;
 {const l=S.log[S.log.length-1];if(l&&l.c==='event'&&caps.now(2,clock))showNews(l.s,15)}
 for(const id of['evMeteor','evVolcano','evSolar'])$(id).disabled=true;clearTimeout(evT);evT=setTimeout(()=>{for(const id of['evMeteor','evVolcano','evSolar'])$(id).disabled=false},3500);save()}
$('evMeteor').addEventListener('click',()=>trigger('meteor'));$('evVolcano').addEventListener('click',()=>trigger('volcano'));$('evSolar').addEventListener('click',()=>trigger('solar'));

/* ---------- interface ---------- */
let evT=0;
function yearsText(t){const y=t/TOTAL*GYR*1e9;return y<5e5?'Year zero':y<1e9?Math.round(y/1e6)+' million years':(y/1e9).toFixed(2)+' billion years'}
let shownEra=-2,shownNews=-1,seenNews=0,logN=-1,markN=-1,newsT=0,newsS=0,newsW='',newsOff=0,eraT=0,tab='life',treeT=0,caps=capGate();
const ERA_SEC=16,AWAY='The world moved on while you were away…';
/* a line of news under the legend, for sec seconds. The text only changes while the line cannot be seen: one that is
   replaced fades out first, and so does one that was on its way out already. newsW is the line that waits for that */
function showNews(text,sec){const n=$('news'),now=performance.now(),on=n.classList.contains('on');
 if(newsW===text)return;if(on&&!newsW&&n.textContent===text){newsT=now+sec*1000;return}
 const put=()=>{newsW='';n.textContent=text;n.classList.add('on');newsT=performance.now()+sec*1000};
 clearTimeout(newsS);if(on){n.classList.remove('on');newsOff=now}newsT=0;
 const wait=newsOff+850-now;if(wait>0){newsW=text;newsS=setTimeout(put,wait)}else put()}
const HUNT_GAP=420;let lastHunt=-999;
/* news with a place to it becomes a visit for the camera; quiet: the world is catching up, there is no time to go and look */
function readNews(quiet){const n=Math.min(S.news-seenNews,S.log.length,quiet?60:6);seenNews=S.news;if(n<=0||mode!=='run')return;
 /* Every first is a beat for the camera, also while the viewer is steering: it waits. Where the world runs fast (the 15-minute story,
    or a longer one hurried along) there is no time for what happens among specks: those are left to the field notes. Of an absence
    the eye is shown what the story has not yet moved on from: such a beat is old already, so only the ticks since count (stale) */
 const fast=hurried(),least=quiet||fast?2:1;
 for(const l of S.log.slice(-n)){
  if(l.k!==undefined&&(l.c==='mile'||l.c==='kind')){const kind=kindAt(S,l),w=weigh(S,l,kind);   /* its lineage may be gone already: the kind that was new at that tick */
   if(w>=least){const v={t:l.c,k:l.k,id:l.id,kind,text:l.s,w,cap:capWorth(S,l),tick:l.t,next:0,tries:0,seen:0};visit(v);if(quiet)v.at-=1e3}}
  /* a lineage finds a new quarry: the eye goes to see the hunt, but not every time (HUNT_GAP seconds at least between two) */
  else if(l.c==='hunt'&&l.q&&!quiet&&!fast&&clock-lastHunt>HUNT_GAP*linger()){const s=S.sp.find(q=>q.id===l.id);if(s){lastHunt=clock;visit({t:'hunt',k:l.k,id:l.id,q:l.q,kind:s.kind,text:l.s,w:2,tick:l.t,next:0,tries:2,seen:0})}}
  else if(l.c==='air'&&!quiet&&drifting())visit({t:'vista',text:l.s,w:2,tick:l.t})}}
/* a chapter's name is written onto the picture: for some seconds the legend has the class write, and the hand (hand/*.css) says what that looks like */
/* the caption, and the frame's title, signs and time line, are written in ink over all but dark ground and in cream over ground that is
   dark all through (lightUnder in paint.js, once a second for each part: lo and hi, the lightness a tenth of it is darker and lighter than).
   Where ink lies over some ground too dark for it, a faint pale haze comes behind it (--veil, of .42 at most), just enough to lift that ground
   to the lightness of .21, against which ink stands 4.5 to 1; the hand says what ink, cream and the haze look like. There is no dark band
   behind the frame: the owner did not want large parts of the picture darkened each time the mouse moves. While a part can be seen it
   changes over only when three readings in a row ask for it; while it cannot, at once */
const inkers=[];   /* a part's first reading in a world that comes is taken at once, under the curtain (now) */
function inker(key,el,seen){const I={key,el,seen,inked:false,ask:0,v:null,now:true};inkers.push(I);return I}
function inkUnder(I,r=I.el.getBoundingClientRect()){if(r.width<2||r.height<2)return;
 const m=24,v=lightUnder(I.key,r.left-m,r.top-m,r.width+2*m,r.height+2*m);if(!v||v===I.v)return;I.v=v;
 const want=I.inked?v.hi>.08:v.hi>.12;
 if(want!==I.inked){if(!I.seen()||I.now||++I.ask>=3){I.inked=want;I.ask=0;I.el.classList.toggle('ink',I.inked)}}else I.ask=0;I.now=false;
 I.el.style.setProperty('--veil',(clamp((INK21-enc(v.lo))/(.99-enc(v.lo)),0,.42)/.42).toFixed(2))}
const awakeNow=()=>document.body.classList.contains('awake');
inker('cap',$('legend'),()=>$('legend').classList.contains('show')||awakeNow()||$('news').classList.contains('on'));
inker('title',$('title'),awakeNow);inker('signs',$('controls'),awakeNow);inker('line',$('timeline'),awakeNow);
/* lightness to the value on the screen, where the haze is blended */
const enc=l=>l<=.0031308?l*12.92:1.055*l**(1/2.4)-.055,INK21=enc(.21);
let writeT=0;function written(L){clearTimeout(writeT);L.classList.remove('write');void L.offsetWidth;L.classList.add('write');writeT=setTimeout(()=>L.classList.remove('write'),6000)}
/* text and style are written only where they changed, and the parts under which the light is read are measured before anything is written, so that
   this runs without forcing the browser to lay out the page again in between */
const setText=(id,t)=>{const e=$(id);if(e.textContent!==t)e.textContent=t};
function updateHud(now){
 const rects=inkers.map(I=>I.el.getBoundingClientRect());
 dress();
 setText('clock',yearsText(S.tick));
 /* the era's name and what it means come up when a world is entered and when the era changes, stay for ERA_SEC seconds
    and go again; they are also there while the frame shows (CSS) and for as long as the world is paused */
 /* the close of the story is told with the closing panorama (auto), or here and now where the eye is not on its way to it */
 if(endV&&!endV.told&&!(drift.on&&(drift.queue.includes(endV)||drift.shot&&drift.shot.beat===endV)))tellEnd();
 /* at the close the legend is the story's last caption, with the closing sentence where a chapter has its meaning; it stays longer (END_SEC),
    and it is what the frame shows from then on. A finished world that is opened again shows no chapter first: it waits for that caption */
 const end=endV&&endV.told?endV.text:'',key=end?-9:S.era*10+(S.alive||S.era>0?9:S.chem),L=$('legend');
 if(key!==shownEra){const first=shownEra===-2,wait=!!endV&&!end;shownEra=key;const put=()=>{const c=S.era?CHAP[S.chap[S.chap.length-1].k]:null;$('num').textContent=end?`After ${+(S.tick/TOTAL*GYR).toFixed(1)} billion years`:c?'Chapter '+S.era:'Before life';
   $('name').textContent=end?'The story is told':c?c[0]:CHEMN[Math.min(5,S.chem)];$('cap').textContent=end||(c?c[1]:CHEM[Math.min(5,S.chem)]);L.classList.remove('swap');if(!wait)written(L);eraT=wait?0:performance.now()+(end?END_SEC:ERA_SEC)*1000;lastHud=0};
  if(first)put();else{L.classList.add('swap');setTimeout(put,720)}}
 L.classList.toggle('show',paused||now<eraT);
 inkers.forEach((I,i)=>inkUnder(I,rects[i]));
 /* catching up on a long absence: say so, and keep the news of those ages for the field notes */
 if(!paused&&tickAcc>=300){shownNews=S.news;showNews(AWAY,1.5)}
 else{
  /* Every line is in the field notes; few go on the picture, and never two within five minutes (capWorth and the gate caps: the rule is
     in story.js). A first is told by the camera, when its subject is in the picture (auto), and here only while the eye does not drift */
  if(S.news!==shownNews){const n=shownNews<0?0:Math.min(S.news-shownNews,S.log.length);shownNews=S.news;
   for(const l of n?S.log.slice(-n):[]){const w=capWorth(S,l);if(w&&(!drift.on||l.c!=='mile'&&l.c!=='kind')&&caps.ask(w,clock,l.s))showNews(l.s,15)}}
  const s=caps.take(clock);if(s)showNews(s,15)}
 if(newsT&&now>newsT){$('news').classList.remove('on');newsT=0;newsOff=now}
 const den=Math.max(TOTAL,S.tick),fw=(S.tick/den*100).toFixed(2)+'%';if($('fill').style.width!==fw)$('fill').style.width=fw;
 setText('pace',S.tick<TOTAL?`${P.dur>=60?P.dur/60+'-hour':P.dur+'-minute'} story · ${Math.floor(S.tick/TOTAL*100)}%`:'The story is told');
 if(S.news!==markN){markN=S.news;let h='';for(const l of S.log)if(l.c==='mile'||l.c==='event'||(l.c==='era'&&/life/i.test(l.s)))h+=`<b class="${l.c==='event'?'ev':''}" style="left:${(l.t/den*100).toFixed(2)}%" data-t="${l.t}" data-tip="${l.s.replace(/"/g,'&quot;')}"></b>`;
  const was=tipOf&&tipOf.parentNode===$('marks')?tipOf.dataset.t+tipOf.dataset.tip:null;$('marks').innerHTML=h;
  if(was!==null){const b=[...$('marks').children].find(b=>b.dataset.t+b.dataset.tip===was);if(b){tipOf=b;if($('tip').classList.contains('on')){b.classList.add('lit');b.setAttribute('aria-describedby','tip')}}else tipOff()}}
 if(cardOn())fillCard();
 if($('side').hidden)return;
 if(tab==='life'){
  let n=0;for(const s of S.sp)if(s.est)n++;setText('sN',String(n));setText('sX',String(S.extinct));{const g=S.ch4>S.o2?S.ch4:S.o2>.004?S.o2:S.h2;setText('sO',(g*100).toFixed(g<.1?1:0)+'%');setText('sOl',(S.ch4>S.o2?'methane':S.o2>.004?'oxygen':'hydrogen')+' in the air')}setText('sT',Math.round(S.Tg)+' °C');
  const top=S.sp.filter(s=>s.est).sort((a,b)=>b.tot-a.tot).slice(0,12),mx=top.length?top[0].tot:1,L=$('spList'),
   row=s=>[`${kindN(s.kind)} · ${placeName(S,s.kmax|0).replace('the ','')}${preyName(s)}`,Math.max(4,Math.sqrt(s.tot/mx)*100).toFixed(0)+'%'],
   ids=top.length?top.map(s=>s.id+':'+s.name+':'+vis(s).dot).join():S.alive?'-1':'-2';
  /* the list is made again only when other lineages are on it or their order changed; otherwise each row is brought up to date where it is,
     so that a row under the pointer or with the keyboard's focus stays the same element */
  if(L.dataset.ids!==ids){L.dataset.ids=ids;L.innerHTML=top.length?top.map(s=>{const[t,w]=row(s);return`<button class="sp" type="button" data-id="${s.id}"><i style="background:${vis(s).dot}"></i><b>${s.name}</b><span>${t}</span><u style="width:${w}"></u></button>`}).join(''):`<p class="empty">${S.alive?'The first cells are finding their feet.':'Nothing lives here yet. Watch the vents and the shorelines.'}</p>`}
  else top.forEach((s,i)=>{const b=L.children[i],[t,w]=row(s),sp=b.querySelector('span'),u=b.querySelector('u');if(sp.textContent!==t)sp.textContent=t;if(u.style.width!==w)u.style.width=w})}
 else if(tab==='log'){if(logN!==S.news){logN=S.news;$('logList').innerHTML=(endV?`<li class="era"><time>${yearsText(S.tick)}</time>${endV.text}</li>`:'')+S.log.slice(-140).reverse().map(l=>`<li class="${l.c}"><time>${yearsText(l.t)}</time>${l.s}</li>`).join('')}}
 else if(tab==='tree'&&now-treeT>1500){treeT=now;drawTree()}}
$('spList').addEventListener('click',e=>{const b=e.target.closest('.sp');if(!b)return;const s=S.sp.find(q=>q.id===+b.dataset.id);if(!s)return;
 goSee(s);const r=b.getBoundingClientRect();card(s.id,r.left,r.top+r.height/2)});
/* what a lineage hunts, or who keeps it, for the Life list */
function preyName(s){const id=s.prey||s.kept,q=id&&S.sp.find(o=>o.id===id);return q?(s.prey?' · hunts ':' · kept by ')+q.name:''}
function setTab(t){tab=t;for(const[k,b,p]of[['life','tLife','pLife'],['log','tLog','pLog'],['tree','tTree','pTree'],['book','tBook','pBook']]){$(b).setAttribute('aria-selected',k===t);$(p).hidden=k!==t}$('side').classList.toggle('wide',t==='tree'||t==='book');logN=-1;treeT=0;lastHud=0;drawBook()}
$('tLife').addEventListener('click',()=>setTab('life'));$('tLog').addEventListener('click',()=>setTab('log'));$('tTree').addEventListener('click',()=>setTab('tree'));$('tBook').addEventListener('click',()=>setTab('book'));
function toggleNotes(){const s=$('side');s.hidden=!s.hidden;$('btnNotes').setAttribute('aria-pressed',!s.hidden);lastHud=0;logN=-1;treeT=0;bookUi()}
$('btnNotes').addEventListener('click',toggleNotes);$('sideX').addEventListener('click',toggleNotes);
function toggleDrift(){drift.on=!drift.on;drift.manual=-99;$('btnDrift').setAttribute('aria-pressed',drift.on)}
$('btnDrift').addEventListener('click',toggleDrift);$('btnDrift').setAttribute('aria-pressed',drift.on);
$('play').addEventListener('click',()=>{setPaused(!paused);save()});
/* a time-lapse has a sign of its own in the frame, that puts an end to it */
function setSpeed(v){speed=v;$('speed').value=String(v);const b=$('fast');b.hidden=v<=1;sign(b,'',`Time-lapse ${v}×`);b.setAttribute('aria-label',`Time-lapse ${v}×: back to the usual pace`)}
$('speed').addEventListener('change',e=>setSpeed(+e.target.value));
$('fast').addEventListener('click',()=>{setSpeed(1);if(kbd)$('btnMore').focus()});
/* ---------- the frame ----------
   The picture is the whole of it. Title, buttons and timeline (.frame in index.html) are there while the hand is at the mouse
   and go a few seconds after it rests, and the pointer goes with them. Looking round and flying (a drag, the keys) do not
   bring them. What holds them a little longer: the pointer lying on them, the keyboard being in them, the More menu open. */
let awakeT=0,wokeT=0,lastPT='mouse',kbd=false,seenX=-1,seenY=-1;
function showMenu(v){if(v){guestUi();bookUi()}$('menu').hidden=!v;$('btnMore').setAttribute('aria-expanded',v)}
function wake(ms=3200){if(mode!=='run')return;wokeT=performance.now();document.body.classList.add('awake');clearTimeout(awakeT);awakeT=setTimeout(rest,ms)}
function rest(now){clearTimeout(awakeT);
 if(now!==true){const idle=performance.now()-wokeT,H=$('hud');
  if(lastPT==='mouse'&&idle<12000&&H.querySelector('.controls:hover,.menu:hover,.timeline:hover')||(kbd&&H.contains(document.activeElement)||!$('menu').hidden)&&idle<20000){awakeT=setTimeout(rest,1000);return}}
 showMenu(false);tipOff();document.body.classList.remove('awake')}
/* some browsers send a move when the page changes under a pointer that lies still: only a move to another place counts. The mouse that
   moves a little while one flies (the keys, the wheel, just after a drag) does not bring the frame either */
const flying=()=>keys.size>0||performance.now()-flownT<700;
window.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||Math.abs(e.screenX-seenX)+Math.abs(e.screenY-seenY)<3)return;const first=seenX<0;seenX=e.screenX;seenY=e.screenY;lastPT='mouse';if(!first&&!e.buttons&&!person()&&!flying())wake()});
window.addEventListener('pointerdown',e=>{lastPT=e.pointerType;kbd=false;if(person())return;if(!e.target.closest('#who'))hideCard();if(!$('menu').hidden&&!e.target.closest('#menu,#btnMore'))showMenu(false);if($('hud').contains(e.target))wake(lastPT==='mouse'?3200:6000)},true);
$('hud').addEventListener('focusin',()=>{if(kbd)wake()});$('hud').addEventListener('change',()=>wake());
$('btnMore').addEventListener('click',()=>{showMenu($('menu').hidden);wake()});
/* ---------- hints ----------
   What a control does, or what a mark on the timeline was, is said on a small painted patch (#tip) in place of the browser's own box: an
   element with data-tip has one. It comes after the pointer has lain on the element a moment (TIP_WAIT), or at once when one was there just
   before, so that running the mouse along the timeline reads it mark by mark; it fades in and out and glides from one place to the next, and
   goes with the frame. The keyboard brings it too. A mark of the timeline is found by the pointer's nearness (a mark is narrow), lights up, and
   its hint has the age of the world, its first sentence as a heading when that is short, and the rest. */
const TIP_WAIT=420,TIP_WARM=500;let tipOf=null,tipT=0,tipGone=-1e9;
function tipHtml(el){const t=el.dataset.tip;if(el.dataset.t===undefined)return`<span>${t}</span>`;
 const m=/^(.{4,34}?[.!])\s+(.+)$/.exec(t),c=el.classList.contains('ev')?' class="ev"':'';
 return`<small>At ${ageText(+el.dataset.t)} years</small>`+(m?`<b${c}>${m[1].replace(/\.$/,'')}</b><span>${m[2]}</span>`:`<span>${t}</span>`)}
function tipPlace(el){const o=$('tip'),r=el.getBoundingClientRect(),w=o.offsetWidth,h=o.offsetHeight,W=innerWidth,Hh=innerHeight,
  side=el.closest('.menu');let x=Math.max(22,Math.min(W-w-22,r.left+r.width/2-w/2)),y=r.bottom+22+h<=Hh-16&&!el.closest('.timeline')?r.bottom+22:Math.max(16,r.top-h-20);
 /* beside the menu rather than over its next rows, where there is room */
 if(side){const m=side.getBoundingClientRect();if(m.left-w-44>=22){x=m.left-w-44;y=Math.max(16,Math.min(Hh-h-16,r.top+r.height/2-h/2))}}
 o.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px)`}
function tipShow(el){if(el===tipOf)return;clearTimeout(tipT);const o=$('tip'),was=o.classList.contains('on');
 if(tipOf){tipOf.classList.remove('lit');tipOf.removeAttribute('aria-describedby')}tipOf=el;
 const go=()=>{const el=tipOf;if(!el)return;o.classList.toggle('glide',o.classList.contains('on'));o.innerHTML=tipHtml(el);tipPlace(el);o.classList.add('on');el.classList.add('lit');el.setAttribute('aria-describedby','tip')};
 if(was||performance.now()-tipGone<TIP_WARM)go();else tipT=setTimeout(go,TIP_WAIT)}
function tipOff(){clearTimeout(tipT);const o=$('tip');if(o.classList.contains('on'))tipGone=performance.now();o.classList.remove('on');
 if(tipOf){tipOf.classList.remove('lit');tipOf.removeAttribute('aria-describedby')}tipOf=null}
{const T=document.querySelector('.timeline'),M=$('marks');
 /* the mark nearest the pointer, within 9 pixels of it, while the pointer is over the bar or a little above or below it */
 const near=e=>{const r=M.getBoundingClientRect();if(e.clientY<r.top-10||e.clientY>r.bottom+10)return null;let best=null,bd=9;
  for(const b of M.children){const d=Math.abs(b.getBoundingClientRect().left+2.5-e.clientX);if(d<bd){bd=d;best=b}}return best};
 document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse'||T.contains(e.target))return;const el=e.target.closest('[data-tip]');if(el)tipShow(el);else if(tipOf)tipOff()});
 T.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const b=near(e);if(b)tipShow(b);else if(tipOf)tipOff()});
 T.addEventListener('pointerleave',()=>{if(tipOf)tipOff()});
 document.addEventListener('pointerdown',()=>tipOff(),true);
 document.addEventListener('focusin',e=>{const el=e.target.closest&&e.target.closest('[data-tip]');if(kbd&&el)tipShow(el);else if(tipOf)tipOff()});
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&tipOf)tipOff()},true);
 window.addEventListener('blur',()=>tipOff())}
/* how the picture is drawn belongs to this screen, not to a world: kept apart from the save */
/* fps: 30 frames a second, which is the standard: this is a slow picture to have open through a working day, and it must not
   weigh on the machine. 0 is every frame the screen gives; -1 goes by itself: every frame while the window has the focus, 30 a
   second while the owner works in another one. Only a rate that was chosen is kept, so the standard can still change */
const PREFS='firstlife.prefs.v1';let fps=30,fpsChosen=false,lastDraw=0;const fpsNow=()=>fps<0?(document.hasFocus()?0:30):fps;
function keepPrefs(){try{const o={detail:+$('detail').value};if(fpsChosen)o.rate=fps;localStorage.setItem(PREFS,JSON.stringify(o))}catch(e){}}
try{const o=JSON.parse(localStorage.getItem(PREFS)||'null');if(o){if([0,1,2].includes(o.detail)&&o.detail!==1){$('detail').value=String(o.detail);setDetail(o.detail)}if([-1,0,30].includes(o.rate)){fps=o.rate;fpsChosen=true;$('rate').value=String(fps)}}}catch(e){}
$('detail').addEventListener('change',e=>{setDetail(+e.target.value);keepPrefs()});
$('rate').addEventListener('change',e=>{fps=+e.target.value;fpsChosen=true;keepPrefs()});
window.addEventListener('keydown',e=>{
 if(person())return;if(e.key==='Tab')kbd=true;if(kbd&&$('hud').contains(e.target))wake();
 if(e.key==='Escape'&&mode==='run'){if(cardOn())hideCard();else if(!$('menu').hidden){showMenu(false);$('btnMore').focus()}else if(!$('side').hidden)toggleNotes();return}
 const tg=e.target.tagName;if(tg==='INPUT'||tg==='SELECT'||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();
 if(['w','a','s','d','q','e','shift','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){keys.add(k);touchCam();hideCard();if(k.startsWith('arrow'))e.preventDefault();return}
 if(mode!=='run'||e.repeat)return;   /* a key held down sets off one event, and flips pause, notes, drift or the interface once */
 if(k===' '&&tg!=='BUTTON'){e.preventDefault();if(!endV)setPaused(!paused)}else if(k==='1')trigger('meteor');else if(k==='2')trigger('volcano');else if(k==='3')trigger('solar');
 else if(k==='n')toggleNotes();else if(k==='f')toggleDrift();else if(k==='h')document.body.classList.toggle('bare')});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
window.addEventListener('blur',()=>keys.clear());
window.addEventListener('resize',()=>{resize();fitSetup()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
window.addEventListener('pagehide',save);

/* ---------- tree of life: time runs left to right, one line per lineage ----------
   What a line is, is told four ways. Its colour is its family (FAM): nine colours that differ in lightness as well as in
   hue, so that they stay apart for colour-blind eyes too (measured over all pairs; a new one has to be measured again).
   The living lineages with the largest numbers have their names at the right. A dot with a word marks the branch on which
   something came into the world for the first time (MILE), a small wedge at the top an event. And the pointer on a line
   gives a note about it and lights up its descent from the first cell; a click on a living one sends the eye there.
   buildTree lays the tree out (every 1.5 seconds while it shows), paintTree draws it (also when the pointer moves on). */
const FAM=[['Vent and rot life','#a19577'],['Hunting cells','#8975c3'],['Sea plants','#098281'],['Land plants','#7ecb4c'],
 ['Simple animals','#f29bb7'],['Sea animals','#1bb2fb'],['Land animals','#ec6108'],
 ['Life of the air','#f9e847'],['Minds','#fcf3e9']],famOf=k=>KIND[k]?KIND[k][1]:0;
const MILE={photo:'Light as food',meth:'Making methane',graze:'Eating others',rot:'Living on the dead',breath:'Breathing',rebr:'Another breath',nuc:'Complex cells',hunt:'Hunting',weed:'Plants of the sea',mat:'Mats and moulds',multi:'Animals',motile:'Muscle',
 shell:'Shells',sense:'Eyes',skel:'A spine',gas:'Gas bladders',glow:'A light of its own',crust:'Plants on land',rotland:'Moulds on land',land:'Animals on land',vasc:'Stems',wood:'Trees',limbs:'Legs',seed:'Seeds',flight:'Wings',warm:'Warm blood',sea:'Back to the sea',mind:'Minds'};
const evName=s=>/solar storm/i.test(s)?'Solar storm':/ strikes /.test(s)?'Meteor':'Eruption';
const ageText=t=>{const y=t/TOTAL*GYR*1e9;return y<1e9?Math.max(1,Math.round(y/1e6))+' million':(y/1e9).toFixed(2)+' billion'};
/* the tree is painted on a canvas, so it asks the hand (hand/*.css) for its letters and colours: the tokens of :root there */
const tok=(css=>n=>css.getPropertyValue('--'+n).trim())(getComputedStyle(document.documentElement)),
 TH={f:tok('tree')+' '+tok('ui'),b:tok('treeb')+' '+tok('ui'),ink:tok('text'),soft:tok('muted'),ground:tok('ink'),ev:tok('event'),mark:tok('mark'),px:parseFloat(tok('tree'))||11};
let TR=null,trHold=null,trHov=0,trEv=-1,trFam=-1,trPin=-1,trFams='';
function buildTree(){
 const c=$('treeC'),w=c.clientWidth,h=c.clientHeight;TR=null;if(w<20||h<20)return;
 const all=new Map(),now=Math.max(1,S.tick),top=38,T={w,h,now,top,rows:[],all,miles:[],evs:[],dy:8,lab:0};TR=T;
 for(const s of S.dead)all.set(s.id,{id:s.id,par:s.parent,b:s.born,d:s.died,fam:famOf(s.kind),kind:s.kind,name:s.name,gain:s.gain||'',kids:[]});
 for(const s of S.sp)if(s.est||trHold&&s.id===trHold.id)all.set(s.id,{id:s.id,par:s.parent,b:s.born,d:-1,fam:famOf(s.kind),kind:s.kind,name:s.name,gain:s.gain||'',tot:s.tot,kmax:s.kmax|0,kids:[]});
 /* the lineage that was asked for (the card) always has a row, also one that died before it counted as established */
 if(trHold&&!all.has(trHold.id)){if(!(trHold.died>=0))trHold.died=S.tick;all.set(trHold.id,{id:trHold.id,par:trHold.parent,b:trHold.born,d:trHold.died,fam:famOf(trHold.kind),kind:trHold.kind,name:trHold.name,gain:'',kids:[]})}
 if(!all.size)return;
 const link=()=>{const roots=[];for(const n of all.values())n.kids=[];for(const n of all.values()){const p=all.get(n.par);if(p)p.kids.push(n);else roots.push(n)}return roots};
 let roots=link();
 /* the firsts, and the lineage each of them came with */
 const first=roots.reduce((a,n)=>!a||n.b<a.b?n:a,null);T.miles.push({t:first.b,id:first.id,text:'First cell'});
 const by=S.innBy;
 for(const g in S.innFirst){if(!MILE[g])continue;const t=S.innFirst[g];const id=by[g];
  if(all.has(id))T.miles.push({t,id,text:MILE[g],g})}
 T.miles.sort((a,b)=>a.t-b.t);
 /* no more rows than can be told apart. A lineage that died is followed on its row by its last-born heir, so a row is a line
    of descent and there are as many rows as there are ends. If that is still too many, short-lived twigs that left no heirs
    go, the shortest first; a lineage with a first to its name stays, and the one that is held */
 const keep=new Set(T.miles.map(m=>m.id).concat(trHold?trHold.id:[])),maxRows=Math.max(10,Math.floor((h-top-6)/7)),ends=()=>{let c=0;for(const n of all.values())if(n.d<0||!n.kids.length)c++;return c};let thr=40;
 while(ends()>maxRows&&thr<now*2){for(const n of[...all.values()])if(!n.kids.length&&n.d>=0&&n.d-n.b<thr&&!keep.has(n.id))all.delete(n.id);roots=link();thr*=1.6}
 const rows=T.rows,byRow=T.byRow=[];
 const walk=n=>{const chain=[n],sides=[];for(let c=n;c.d>=0&&c.kids.length;){let hr=c.kids[0];for(const k of c.kids)if(k.b>hr.b)hr=k;c.heir=hr;chain.push(hr);c=hr}
  for(const c of chain)for(const k of c.kids)if(k!==c.heir)sides.push(k);sides.sort((a,b)=>a.b-b.b);const half=sides.length>>1;
  for(let i=0;i<half;i++)walk(sides[i]);for(const c of chain){c.row=byRow.length;rows.push(c)}byRow.push(chain);for(let i=half;i<sides.length;i++)walk(sides[i])};
 roots.sort((a,b)=>a.b-b.b).forEach(walk);
 T.dy=Math.min(16,(h-top-6)/byRow.length);T.off=Math.min(2.8,T.dy*.36);T.lab=w>=420?Math.min(132,Math.round(w*.24)):0;
 T.x=t=>8+t/now*(w-16-T.lab);T.y=r=>top+(r+.5)*T.dy;
 /* names at the right for the living, the most numerous first, as far as there is room for them */
 const put=[];for(const n of rows.filter(n=>n.d<0).sort((a,b)=>b.tot-a.tot)){const yy=T.y(n.row);if(put.every(q=>Math.abs(q-yy)>=TH.px+.5)){put.push(yy);n.lbl=1}}
 for(const l of S.log)if(l.c==='event')T.evs.push({t:l.t,name:evName(l.s),text:l.s});
 const fs=[...new Set(rows.map(n=>n.fam))].sort((a,b)=>a-b),key=fs.join();
 if(key!==trFams){trFams=key;if(!fs.includes(trPin))trPin=trFam=-1;
  $('fams').innerHTML=fs.map(i=>`<button type="button" class="fam" data-f="${i}" aria-pressed="${trPin===i}"><i style="background:${FAM[i][1]}"></i>${FAM[i][0]}</button>`).join('')}}
function paintTree(){
 const c=$('treeC'),T=TR;if(!T)return;const{w,h,now,rows,all,top,dy}=T,d=Math.min(2,window.devicePixelRatio||1),W=Math.round(w*d),H=Math.round(h*d);
 if(c.width!==W||c.height!==H){c.width=W;c.height=H}
 const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);g.lineJoin='round';
 const INK=TH.ink,line=(x0,y0,x1,y1)=>{g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()};
 if(!rows.length){g.fillStyle=TH.soft;g.font=TH.f;g.fillText('The tree starts with the first cell.',10,24);return}
 const x=T.x,y=T.y;
 /* the years */
 g.font=TH.f;g.fillStyle=TH.soft;g.strokeStyle='rgba(236,242,239,.1)';g.lineWidth=1;
 const span=now/TOTAL*GYR,step=span>2?1:span>.8?.5:span>.3?.2:span>.12?.1:.05;
 for(let i=0;i*step<=span;i++){const q=i*step,xx=x(q/GYR*TOTAL);line(xx,top-4,xx,h);g.fillText(q?(step<.1?q.toFixed(2):+q.toFixed(1))+' bn':'0',xx+3,11)}
 /* the events: a line down the tree, a wedge at its head and its name where there is room */
 let right=-9;T.evs.forEach((e,i)=>{const xx=x(e.t),on=trEv===i;g.strokeStyle=`rgba(255,138,106,${on?.85:.26})`;line(xx,top-4,xx,h);
  g.fillStyle=on?'#ffd9cc':TH.ev;g.beginPath();g.moveTo(xx-3.5,top-10);g.lineTo(xx+3.5,top-10);g.lineTo(xx,top-4);g.fill();
  const tw=g.measureText(e.name).width,tx=clamp(xx-tw/2,2,w-tw-2);e.tx=tx;e.shown=tx>right+8;if(e.shown){right=tx+tw;if(!on)g.fillText(e.name,tx,26)}});
 if(trEv>=0&&T.evs[trEv]){const e=T.evs[trEv];g.strokeStyle=TH.ground;g.lineWidth=4;g.strokeText(e.name,e.tx,26);g.fillStyle='#ffd9cc';g.fillText(e.name,e.tx,26);g.lineWidth=1}
 /* the lineages. With the pointer on one, its descent is lit: its own line, and of each ancestor the stretch up to the branch */
 const hov=all.get(trHov)||trHold&&all.get(trHold.id),seg=new Map();if(hov){seg.set(hov.id,Infinity);for(let n=hov,p;(p=all.get(n.par));n=p)seg.set(p.id,n.b)}
 const hy=hov&&(hov.d<0||now-hov.d<now*.2)?y(hov.row):-99;
 /* of a lineage with an heir on its row the line runs to the heir's birth; the rest of its life is a thin line just under the heir's */
 const part=(xa,xb,yy,lw,xs,a1,a0)=>{if(xb<=xa)return;const xm=clamp(xs,xa,xb);g.lineWidth=lw;if(xm>xa){g.globalAlpha=a1;line(xa,yy,xm,yy)}if(xb>xm){g.globalAlpha=a0;line(xm,yy,xb,yy)}};
 for(const n of rows){const p=all.get(n.par),col=FAM[n.fam][1],live=n.d<0,x0=x(n.b),x1=x(live?now:n.d),xm=n.heir?x(n.heir.b):x1,yy=y(n.row),s=seg.get(n.id),on=s!==undefined;
  const lit=hov?on:trFam<0||trFam===n.fam,lw=live?clamp(dy*.34,1.4,2.6):clamp(dy*.24,1.1,1.8);
  if(p&&p.heir!==n){g.strokeStyle=INK;g.globalAlpha=hov?(on?.85:.07):lit?.3:.07;g.lineWidth=hov&&on?1.5:1;line(x0,y(p.row)+(p.heir&&n.b>p.heir.b?T.off:0),x0,yy)}
  g.strokeStyle=col;
  if(hov){const xs=on?(s===Infinity?1e9:x(s)):-1e9;part(x0,xm,yy,lw+(on?.8:0),xs,1,.14);part(xm,x1,yy+T.off,1,xs,.9,.1)}
  else{part(x0,xm,yy,lw,1e9,lit?(live?1:.66):.14,0);part(xm,x1,yy+T.off,1,1e9,lit?.42:.1,0)}
  if(T.lab&&live&&(n===hov||(n.lbl&&Math.abs(yy-hy)>=TH.px+.5))){g.globalAlpha=lit?(n===hov?1:.86):.25;g.fillStyle=INK;g.fillText(n.name,x1+7,yy+3.5)}
  else if(n===hov&&!live){/* one that is gone, held: its name by the end of its line */const tw=g.measureText(n.name).width,tx=x1+7+tw<w-2?x1+7:Math.max(2,x0-tw-7);g.globalAlpha=1;g.strokeStyle=TH.ground;g.lineWidth=3.5;g.strokeText(n.name,tx,yy+3.5);g.fillStyle=INK;g.fillText(n.name,tx,yy+3.5)}}
 g.globalAlpha=1;
 /* the firsts: a dot on the branch, and the word beside it where it is in nobody's way */
 g.font=TH.b;const ms=T.miles.filter(m=>{const n=all.get(m.id);return n&&n.row!==undefined}),boxes=ms.map((m,i)=>[x(m.t)-5,y(all.get(m.id).row)+5,10,i]);
 ms.forEach((m,i)=>{const n=all.get(m.id),mx=x(m.t),my=y(n.row),s=seg.get(n.id),lit=hov?s!==undefined&&m.t<=s:trFam<0||trFam===n.fam,tw=g.measureText(m.text).width;
  let at=null;for(const[tx,ty]of[[mx+7,my-5],[mx-7-tw,my-5],[mx+7,my+12],[mx-7-tw,my+12]]){
   if(tx<2||tx+tw>w-T.lab-2||ty-9<top-2||ty+2>h)continue;if(boxes.some(b=>b[3]!==i&&tx<b[0]+b[2]+4&&tx+tw+4>b[0]&&ty-10<b[1]+2&&ty+2>b[1]-10))continue;at=[tx,ty,tw,-1];break}
  if(at)boxes.push(at);
  g.globalAlpha=lit?1:.22;g.fillStyle=TH.ground;g.beginPath();g.arc(mx,my,4.2,0,TAU);g.fill();g.fillStyle=INK;g.beginPath();g.arc(mx,my,2.7,0,TAU);g.fill();
  if(at){g.strokeStyle=TH.ground;g.lineWidth=3.5;g.strokeText(m.text,at[0],at[1]);g.fillStyle=INK;g.fillText(m.text,at[0],at[1])}});
 g.globalAlpha=1}
function drawTree(){buildTree();if(TR&&trHov&&!TR.all.has(trHov)){trHov=0;treeNote(null)}paintTree()}
/* what lies under the pointer: an event at the head of the tree, a lineage in it */
function treeHit(mx,my){const T=TR;if(!T||!T.rows.length)return null;
 if(my<T.top){let b=-1,bd=8;T.evs.forEach((e,i)=>{const dd=Math.abs(T.x(e.t)-mx);if(dd<bd){bd=dd;b=i}});return b>=0?{ev:b}:null}
 const r=Math.floor((my-T.top)/T.dy);let best=null,bd=Math.max(5,T.dy*.5+1);
 for(let i=r-2;i<=r+2;i++){const ch=T.byRow[i];if(!ch)continue;const yy=T.y(i),dd=Math.abs(yy-my);if(dd>=bd)continue;let hit=null;
  for(const n of ch){const xe=n.d<0?T.w:T.x(n.d)+5,xm=n.heir?T.x(n.heir.b):xe;if(n.heir&&mx>=xm&&mx<=xe&&my>yy+1){hit=n;break}if(mx>=T.x(n.b)-(n===ch[0]?5:0)&&mx<xm)hit=n}
  if(hit){bd=dd;best=hit}}
 return best?{n:best}:null}
function treeNote(hit,mx,my){const o=$('tnote');if(!hit||!TR){o.classList.remove('on');return}
 let html;
 if(hit.ev!==undefined){const e=TR.evs[hit.ev];html=`<b class="ev">${e.name}</b><span>At ${ageText(e.t)} years</span><p>${e.text}</p>`}
 else{const n=hit.n,f=FAM[n.fam],live=n.d<0,firstOf=TR.miles.some(m=>m.id===n.id&&m.g&&m.g===n.gain);
  html=`<b>${n.name}</b><span><i style="background:${f[1]}"></i>${f[0]} · ${kindN(n.kind)}</span>`+
   `<span>${live?`Arose at ${ageText(n.b)} years and lives on`:`Lived from ${ageText(n.b)} to ${ageText(n.d)} years`}</span>`+
   (n.gain&&MILE[n.gain]?`<span>New with it: ${MILE[n.gain].toLowerCase()}${firstOf?', a first for this world':''}</span>`:'')+
   (TR.miles[0]&&TR.miles[0].id===n.id?'<span>The first cell of this world</span>':'')+
   (live?`<span>Most at home in ${placeName(S,n.kmax)}</span><em>${lastPT==='mouse'?'Click':'Tap again'} to go and look</em>`:'')}
 o.innerHTML=html;o.classList.add('on');const ow=o.offsetWidth,oh=o.offsetHeight;
 o.style.left=clamp(mx+14,2,Math.max(2,TR.w-ow-2))+'px';o.style.top=(my+18+oh>TR.h?Math.max(2,my-oh-10):my+18)+'px'}
{const c=$('treeC'),F=$('fams');
 const point=e=>{const r=c.getBoundingClientRect(),mx=e.clientX-r.left,my=e.clientY-r.top,hit=treeHit(mx,my),id=hit&&hit.n?hit.n.id:0,ev=hit&&hit.ev!==undefined?hit.ev:-1;
  c.classList.toggle('go',!!(hit&&hit.n));if(id!==trHov||ev!==trEv){trHov=id;trEv=ev;paintTree()}treeNote(hit,mx,my);return hit};
 const clear=()=>{c.classList.remove('go');if(trHov||trEv>=0){trHov=0;trEv=-1;paintTree()}treeNote(null)};
 c.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')point(e)});
 c.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')clear()});
 /* the mouse is on the line already when it clicks; a finger first asks what the line is and goes there with a second tap */
 c.addEventListener('click',e=>{const was=trHov,hit=point(e);if(!hit||!hit.n){trHold=null;paintTree();return}if(lastPT!=='mouse'&&was!==hit.n.id)return;
  hold(hit.n.id);const s=S.sp.find(q=>q.id===hit.n.id);if(s)goSee(s);treeNote(null);card(hit.n.id,e.clientX,e.clientY)});
 /* the key: pointing at a family (or the keyboard on it) shows that family alone, a click holds it */
 const fam=v=>{if(v!==trFam){trFam=v;paintTree()}},of=e=>{const b=e.target.closest('.fam');return b?+b.dataset.f:-1};
 F.addEventListener('pointerover',e=>{if(e.pointerType==='mouse'){const i=of(e);if(i>=0)fam(i)}});F.addEventListener('pointerleave',()=>fam(trPin));
 F.addEventListener('focusin',e=>{const i=of(e);if(i>=0&&kbd)fam(i)});F.addEventListener('focusout',()=>fam(trPin));
 F.addEventListener('click',e=>{const i=of(e);if(i<0)return;trPin=trPin===i?-1:i;trHold=null;for(const b of F.children)b.setAttribute('aria-pressed',+b.dataset.f===trPin);fam(trPin)})}

/* ---------- the card ----------
   A click on anything alive (pick in paint.js) brings a small card beside it: its name, what kind it is, how long it has lived, what it
   lives on, how many there are. The same card comes with a click on a lineage in the Life list or in the tree. It goes after CARD seconds
   (not while the pointer or the keyboard is in it), with a click elsewhere, with Escape, and as soon as one flies. cardOf is what it is
   about, kept apart from the world so that it outlives a lineage that dies while its card is open. Lineage opens the tree with that
   descent lit, and held there (trHold) until another line, a family or an empty place in the tree is clicked; Follow lets the drifting
   camera stay with it, up to FOLLOW seconds. Nothing looks for anything between clicks but the pointer's hand, while the mouse moves. */
const CARD=10,FOLLOW=600;let cardOf=null,cardT=0,cardS='';
const cardOn=()=>$('who').classList.contains('on');
function hideCard(){if(!cardOn())return;clearTimeout(cardT);const o=$('who');o.classList.remove('on');if(o.contains(document.activeElement))document.activeElement.blur()}
function cardWait(ms=CARD*1e3){clearTimeout(cardT);cardT=setTimeout(()=>{const o=$('who');if(o.matches(':hover')&&lastPT==='mouse'||kbd&&o.contains(document.activeElement))cardWait(1500);else hideCard()},ms)}
/* a lineage by its number, living or dead: what the card and the tree need of it */
function lineage(id){const s=S.sp.find(q=>q.id===id),d=s||S.dead.find(q=>q.id===id);return d?{id,live:s||null,parent:d.parent,born:d.born,died:s?-1:d.died,kind:d.kind,name:d.name,inn:s?s.inn:0}:null}
const nameOf=id=>{const l=lineage(id);return l&&l.name||''};
/* what it lives on */
function food(s){const i=s.inn,keeps=s.herd&&S.sp.some(q=>q.id===s.herd&&q.kept===s.id)?nameOf(s.herd):'',prey=s.prey&&S.sp.some(q=>q.id===s.prey)?nameOf(s.prey):'';
 return s.guild===0?i&I.ROT?'Lives on what the dead leave behind':i&I.METH?'Lives on hydrogen':'Lives on the chemistry of the vents':s.guild===1?s.ph===2?'Lives on light and sulphur':'Lives on light':
  keeps?`Keeps ${keeps} as its herd`:prey?`Hunts ${prey}`:s.guild===3?i&I.MULTI?'A hunter':'Hunts other cells':i&I.MULTI?i&I.MOTILE?'Eats plants':'Sifts its food from the water':'Eats smaller cells'}
function fillCard(){const c=cardOf,s=S.sp.find(q=>q.id===c.id),now=lineage(c.id);if(now)Object.assign(c,now);else if(!s&&c.died<0){c.died=S.tick;c.live=null}
 const f=FAM[famOf(c.kind)],many=s?s.tot:0,n=many<1e3?many<10?Math.max(1,Math.round(many)):Math.round(many/10)*10:Math.round(many/100)*100,
  t=[c.name||'A new lineage',`${f[0]} · ${kindN(c.kind)}`,s?S.tick-c.born<30?'New in the world':`Has lived for ${ageText(S.tick-c.born)} years`:`Died out after ${ageText(c.died-c.born)} years`,
   s?food(s)+(s.kept?`. Kept by ${nameOf(s.kept)}`:''):ageText(c.born)!==ageText(c.died)?`Lived from ${ageText(c.born)} to ${ageText(c.died)}`:'',s?(many<4?'Only a handful are left':`About ${n.toLocaleString('en')}`)+`, most of them near ${placeName(S,s.kmax|0)}`:''],k=t.join('|');
 if(k===cardS)return;cardS=k;['whoName','whoKind','whoAge','whoFood','whoMany'].forEach((id,i)=>{$(id).textContent=t[i];$(id).hidden=!t[i]});$('whoDot').style.background=f[1];$('whoGo').hidden=!s}
/* the card of a lineage, beside the point (x,y) of the window, on the side where there is room. at: what was clicked in the picture */
function card(id,x,y,at){const l=lineage(id);if(!l||mode!=='run')return;cardOf=Object.assign(l,{at});cardS='';fillCard();
 const o=$('who'),w=o.offsetWidth,h=o.offsetHeight,side=$('side').hidden?null:$('side').getBoundingClientRect(),low=side&&side.top>innerHeight*.3;
 let right=innerWidth-8,bottom=innerHeight-8;if(side&&!low&&side.left-16>=w)right=side.left-8;else if(low&&side.top-16>=h)bottom=side.top-8;   /* not over the field notes, where there is room beside them */
 x=Math.min(x,right);o.style.left=clamp(x+26+w<=right?x+26:x-26-w>=8?x-26-w:right-w,8,Math.max(8,right-w))+'px';o.style.top=clamp(y-h/2,8,Math.max(8,bottom-h))+'px';
 o.classList.add('on');cardWait()}
const driftOn=()=>{drift.on=true;$('btnDrift').setAttribute('aria-pressed','true')};
function goSee(s){driftOn();visit({t:'user',k:s.kmax|0,id:s.id},true)}
function follow(){const s=cardOf&&S.sp.find(q=>q.id===cardOf.id),p=cardOf&&cardOf.at;if(!s)return;hideCard();goSee(s);
 if(p){const it=p.it||{x:p.x,y:p.y,z:p.z,L:p.what==='low'?1:2.2,m:p.y<S.sea?3:4,rooted:true},m=vis(s).mv,{x,z}=it;shoot('close',x,z,clock,{id:s.id,one:it,fit:true,wet:!(s.inn&I.LAND)&&(!m||m[0]<4),fov:42})}
 const sh=drift.shot;if(sh&&sh.id===s.id){sh.follow=true;sh.dur=sh.hold=FOLLOW}}
function hold(id){const l=lineage(id)||cardOf&&cardOf.id===id&&cardOf;trHold=l||null;trPin=trFam=-1;for(const b of $('fams').children)b.setAttribute('aria-pressed','false');treeT=0}
$('whoGo').addEventListener('click',follow);
$('whoTree').addEventListener('click',()=>{if(!cardOf)return;const id=cardOf.id;hold(id);if(!lineage(id))trHold=cardOf;document.body.classList.remove('bare');if($('side').hidden)toggleNotes();setTab('tree');hideCard()});
/* over a creature the pointer is a hand: looked for at most eight times a second, and only while the mouse moves over the picture */
let handT=0;cv.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||e.buttons||mode!=='run'||flying())return;const n=performance.now();if(n-handT<125)return;handT=n;cv.classList.toggle('on',!!pick(e.clientX,e.clientY))});

/* ---------- main loop ---------- */
/* The world lives while the computer is on, also in a tab behind other work, and waits while the computer sleeps. A hidden tab gets no
   frames, so the first frame after it finds a long gap (real), and so does the first frame after a sleep: the gap does not tell the two
   apart. A timer does: in a hidden tab it goes on (every second, in some browsers once a minute after a while), in a sleeping computer
   it stops. beat adds up the time between its turns and leaves out a gap of BEAT_MAX or more, which is sleep (or a browser that froze
   the tab: the world then waits too). lived: the seconds the world has to live for a frame that comes real seconds after the last */
const BEAT_MAX=150e3;let beatT=Date.now(),awake=0;
function beat(){const n=Date.now(),d=n-beatT;beatT=n;if(d>0&&d<BEAT_MAX)awake+=d}
setInterval(beat,1000);
function lived(real){beat();const up=awake/1000;awake=0;return real>2?Math.min(real,up):real}
/* what the last ticks brought: news for the camera, events for the painter. big: the world is catching up on a long absence */
function happen(big){if(S.news!==seenNews)readNews(big);if(S.fx.length){for(const e of S.fx)if(!big||e.t==='life')startFx(e,big?0:watch(e,clock));S.fx.length=0}
 if(mode==='run'&&!endV&&over(S))theEnd()}   /* the story is over, or the world that was opened is one whose story was over already */
let saveK='';
function frame(now){
 requestAnimationFrame(frame);
 /* a frame-rate limit skips whole frames: a few ms of slack, or a 60 Hz screen would give 20 instead of 30 */
 const lim=fpsNow();if(lim&&now-lastDraw<1000/lim-4)return;lastDraw=now;
 const real=Math.max(0,(now-lastT)/1000);lastT=now;const dt=clamp(real,.001,.05);clock+=dt;   /* never nothing: the hand divides by it (byHand), and a first frame can come with no time passed */
 {const want=fps===30?30:0;pace(real*1000,want,lim===want)}
 const run=lived(real);if(guest)owed+=run;
 if(mode==='run'&&!paused){
  tickAcc=endV?0:Math.min(tickAcc+run*rate()*speed,TOTAL);const big=tickAcc>40,t0=performance.now(),budget=big?clamp(real*400,24,220):6;
  while(tickAcc>=1&&performance.now()-t0<budget){simTick(S);tickAcc--}

  happen(big)}
 else if(S.fx.length){for(const e of S.fx)startFx(e);S.fx.length=0}
 steer(dt,clock);
 if(clock-lastSync>1.1){sync(clock);lastSync=clock}
 frameNo++;paint(dt);
 if(mode==='run'){if(now-lastHud>300){lastHud=now;updateHud(now)}if(now-lastSave>20000){lastSave=now;const k=S.P.seed+'|'+S.tick+'|'+paused+'|'+speed+'|'+endAt+'|'+Math.floor(tickAcc)+'|'+S.news;if(k!==saveK){saveK=k;save()}}}}   /* a world that stands still (paused, or its story told) is not written again and again */

$('pSeed').value=P.seed;forecast();resize();
/* a world that is under way is simply there again, where it was left: it has waited. The setup screen is for the
   first visit and for New world (index.html keeps it hidden while this module loads if there is a save) */
{const o=readSave();let back=false;if(o)try{if(o.end)renew(o.sim.P);else resume(o);back=true}catch(e){}   /* a story that was told makes way for a new world (the morning) */
 if(!back){showP();$('setup').hidden=false;showSave();S=fresh();worldChanged()}}
/* the setup screen is fitted to the window (fitSetup in index.html): again now that its texts are in, and when the fonts are */
fitSetup();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitSetup);
camBasis();
/* From the console: FL.S the world, FL.tick(n), FL.warp(sec,tps) (tps: let the world run meanwhile, ticks a second), FL.look(x,y,z,tx,ty,tz),
   FL.shoot(kind,x,z) a shot for the drifting camera, FL.visit({t:'user',id},true) go and see a lineage, FL.drift.trail what became of
   each beat of the story (news, go, shown, nothing to see yet, not found, cut short, too late), FL.ended whether this world's story is over,
   FL.endView() the closing panorama (place, side, distance), FL.finale() go there again (it returns the closing sentence), FL.bench(n) milliseconds a frame,
   FL.probe(n,x,y,w,h,move) a flicker score for a patch (x, y as fractions from the lower left, w, h in pixels; move=true lets
   the camera drift meanwhile), FL.counts() the strokes. */
window.FL={get tree(){return TR},get clock(){return clock},set clock(v){clock=v},warp:(sec,tps=0)=>{let acc=0;for(let t=0;t<sec;t+=.05){clock+=.05;if(tps){acc+=tps*.05;while(acc>=1){simTick(S);acc--}}happen(false);steer(.05,clock);if(clock-lastSync>1.1){sync(clock);lastSync=clock}paint(.05)}},
 aloof:on=>{ALOOF=on!==false;debug.shy(ALOOF);return ALOOF},
 look:(x,y,z,tx,ty,tz)=>{drift.on=false;drift.manual=clock;drift.shot=null;cam.x=x;cam.y=y;cam.z=z;cam.vx=cam.vy=cam.vz=drift.wy=drift.wp=0;H.on=false;H.fly=null;H.ry=H.rp=0;const dx=tx-x,dy=ty-y,dz=tz-z;cam.yaw=Math.atan2(dx,-dz);cam.pitch=Math.atan2(dy,Math.hypot(dx,dz))},shoot:(kind,x,z,o)=>{drift.on=true;drift.manual=-99;return shoot(kind,x,z,clock,o)},visit,steer,hAt:(x,z)=>hAt(S.W,x,z),
 bench:(n=60)=>debug.bench(n,clock),probe:(n,x,y,w,h,move)=>debug.probe(n,x,y,w,h,clock,move?()=>{clock+=1/60;steer(1/60,clock);return clock}:null),counts:debug.counts,paint:debug,frames:()=>frameNo,get S(){return S},get caps(){return caps},get ended(){return!!endV},
 /* the morning, for trying it with made-up times: end the moment the close was told, hand the last sign of somebody (both wall times, to be set back), person() a sign now */
 morn:{get end(){return endAt},set end(v){endAt=v;save()},get hand(){return hand},set hand(v){hand=v},get guest(){return!!guest},get owed(){return owed},get busy(){return swapping},person,toPast,toToday,readPast,dayOf},get album(){return readAlbum()},picture,endView,finale:()=>{drift.on=true;drift.manual=-99;startVisit({t:'end',w:9,text:closing(S),tick:S.tick,next:0,tries:3,seen:0,told:true},clock);return closing(S)},cam,drift,hand:H,get card(){return cardOn()?cardOf:null},about:id=>card(id,innerWidth/2,innerHeight/2),trigger,get actors(){return actors},tick:n=>{for(let i=0;i<n;i++)simTick(S)},
 /* an event as nature sends them, at a random place: the camera gets to turn to it first */
 event:(t,m=.5)=>{if(t==='meteor')evMeteor(S,(Math.random()-.5)*380,(Math.random()-.5)*380,m,false);else if(t==='volcano')evVolcano(S,Math.random()*S.W.volc.length|0,m,false);else evSolar(S,m,false)},set speed(v){setSpeed(v)}};
requestAnimationFrame(frame);
