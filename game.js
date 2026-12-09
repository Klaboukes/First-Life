// First Life, the play: camera, clock, saving and the interface. sim.js is the world, paint.js paints it.
import {TOTAL,TAU,rcx,rcz,hAt,clamp,NR,saveSim,newSim,loadSim,evMeteor,evVolcano,evSolar,GYR,CHEMN,ERAS,CHEM,KN,placeName,I,simTick,smooth,HN,WS} from './sim.js';
import {cv,cam,cF,cR,camBasis,vis,setWorld,sync,render,startFx,resize,setDetail,actors,debug,SUNAZ,canopy,subject,pace} from './paint.js';
const $=id=>document.getElementById(id);
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const SAVE='firstlife.game.v1';
let P={seed:10000+Math.floor(Math.random()*90000),warm:.5,ocean:.5,geo:.5,tide:.5,nature:true,dur:480};
let S=null,mode='setup',paused=false,speed=1,tickAcc=0,clock=300+Math.random()*90,lastT=performance.now(),lastSync=-9,lastHud=0,lastSave=0,frameNo=0;
const rate=()=>TOTAL/(P.dur*60),hurried=()=>rate()*speed>12;   /* ticks a second; above 12 the world runs fast: the 15-minute story, or a longer one hurried along */

/* ---------- camera ----------
   Left alone, the camera works like a patient film crew. It holds one shot at a time: a place, a distance, a height
   and a slow turn round it. When the shot is over it glides on to the next, as a rule a short way off. Where it stands
   and where it looks are both eased by a spring with a top speed (ease), so nothing starts or stops with a jerk.
   News from the world (a new kind of life, an impact) is queued as a visit: the next shot goes there, moves in
   close and narrows the lens. The kinds of shot: orbit (the plain one), vista (high and wide), close (near the
   ground, on an animal if there is one), dive (under water), low (just over the water, against the sun),
   witness (an impact or eruption from a safe distance), sky (the storm lights). */
const keys=new Set(),FOV=52,drift={on:!reduced,manual:-99,shot:null,wy:0,wp:0,wf:0,queue:[],recent:[],keep:null,lastEv:-99};
const wrap=a=>((a+Math.PI)%TAU+TAU)%TAU-Math.PI;
let SUNSIDE=0;   /* the bearing from a subject to an eye that sees it against the sun; each world has its own sun (worldChanged) */
/* Which light a new world is painted in: 1 its own, from its number and its sun (lightFor in paint.js); 0 the golden hour that
   every world had at first. A world keeps the one it began with (P.light in its save; saves from before have none: golden). */
const LIGHT=1;
/* move cur toward tgt like a damped spring: the speed (kept in o[key]) never jumps and never passes top */
function ease(cur,tgt,o,key,tau,dt,top){const w=2/tau,x=w*dt,e=1/(1+x+.48*x*x+.235*x*x*x),ch=clamp(cur-tgt,-top*tau,top*tau),t=(o[key]+w*ch)*dt;o[key]=(o[key]-w*t)*e;return cur-ch+(ch+t)*e}
/* the lowest eye height at (tx,tz) from which the subject of a shot is not hidden behind the ground in between */
function sightH(sh,tx,tz,hh){const W=S.W;hh=Math.max(hh,hAt(W,tx,tz)+4);for(let i=1;i<7;i++){const f=i/8;hh=Math.max(hh,Math.min(170,(hAt(W,tx+(sh.x-tx)*f,tz+(sh.z-tz)*f)+2.5*(1-f)-sh.y*f)/(1-f)))}return hh}
function wet(x0,z0,x1,z1,room){const W=S.W;for(let i=0;i<=6;i++){const f=i/6;if(hAt(W,x0+(x1-x0)*f,z0+(z1-z0)*f)>S.sea-room)return false}return true}
/* a new shot of a place. o overrides anything; the eye starts on the side it is already on, so it never flies over its subject */
function shoot(kind,x,z,time,o={}){
 x=clamp(x,-225,225);z=clamp(z,-225,225);
 const W=S.W,sea=S.sea,g=hAt(W,x,z),top=Math.max(g,sea),r=Math.random;
 if(kind==='dive'&&g>sea-4.5)kind='close';
 const sh={kind,x,z,y:top+1,hx:x,hz:z,still:false,floor:false,pin:null,rad:60,up:18,h:0,can:-1e9,fov:FOV,dur:70,w:.024,ang:0,under:kind==='dive',id:0,who:null,seek:0,start:time,until:0,hold:0,hurry:false,text:'',vx:0,vy:0,vz:0,yaw:0,fit:true};
 if(kind==='dive'){sh.y=g+(sea-g)*.35;sh.h=clamp(g+(sea-g)*.55,g+2.5,sea-1.3);sh.rad=18+r()*14;sh.dur=55+r()*20;sh.w=.02}
 else if(kind==='vista'){sh.y=top;sh.rad=115+r()*55;sh.up=50+r()*40;sh.dur=50+r()*25;sh.w=.012}
 else if(kind==='close'){sh.rad=17+r()*12;sh.up=5+r()*5;sh.fov=46;sh.dur=45+r()*20;sh.w=.016}
 else if(kind==='low'){sh.y=top+.5;sh.rad=50+r()*25;sh.up=2.4+r()*1.8;sh.dur=45+r()*15;sh.w=.006}
 else if(kind==='sky'){sh.x=sh.hx=cam.x;sh.z=sh.hz=cam.z;sh.rad=0;sh.h=cam.y;sh.w=0;sh.dur=26;sh.until=time+26;sh.yaw=cam.yaw+clamp(wrap(SUNAZ+Math.PI-cam.yaw),-1.9,1.9)*.75}
 else{sh.rad=45+r()*40;sh.up=10+r()*16;sh.dur=60+r()*35;sh.w=.018+r()*.012}
 Object.assign(sh,o);
 const here=Math.atan2(cam.z-sh.z,cam.x-sh.x),ring=a=>[clamp(sh.x+Math.cos(a)*sh.rad,-232,232),clamp(sh.z+Math.sin(a)*sh.rad,-232,232)];
 if(sh.under){
  for(let n=0;n<4;n++){let ok=true;for(let i=0;i<8&&ok;i++){const p=ring(i*TAU/8);ok=hAt(W,p[0],p[1])<sea-3}if(ok)break;sh.rad*=.72}
  /* under water it stands over the deeper side and looks up the slope, where the light comes down */
  let bc=1e9;for(let i=0;i<8;i++){const a=here+i*TAU/8,p=ring(a),c=hAt(W,p[0],p[1])+Math.abs(wrap(a-here))*2.5;if(c<bc){bc=c;sh.ang=a}}
  sh.w*=r()<.5?.6:-.6}
 else if(kind!=='sky'){
  /* of a few places to stand, the one that needs the least climbing to see the subject */
  let bc=1e9;for(const off of[0,.45,-.45,.9,-.9]){const a=(kind==='low'?SUNSIDE:here)+off+(r()-.5)*.2,p=ring(a),lo=Math.max(hAt(W,p[0],p[1]),sea)+sh.up,c=sightH(sh,p[0],p[1],lo)-lo+Math.abs(off)*4;if(c<bc){bc=c;sh.ang=a}}
  /* it turns toward the side from which the sun is in the picture, most of the time */
  sh.w=Math.abs(sh.w)*(r()<.25?(r()<.5?1:-1):Math.sign(wrap(SUNSIDE-sh.ang))||1);
  overTrees(sh)}
 drift.shot=sh;drift.recent.push([sh.hx,sh.hz]);if(drift.recent.length>5)drift.recent.shift();
 if(sh.text)showNews(sh.text,28);
 return sh}
/* the eye passes over the trees on its way round, and stands far enough back that it does not look straight down on them */
function overTrees(sh,steep=.55){for(let n=0;n<2;n++){let c=-1e9;for(let i=0;i<=8;i++){const a=sh.ang+sh.w*sh.dur*i/8;c=Math.max(c,canopy(clamp(sh.x+Math.cos(a)*sh.rad,-232,232),clamp(sh.z+Math.sin(a)*sh.rad,-232,232)))}
  sh.can=c;if(c+3-sh.y>sh.rad*steep)sh.rad=(c+3-sh.y)/steep;else break}}
/* the roof of the land: the highest ground within some ten units of a place. A travelling eye stays above it, so no sharp peak or ridge can come up in front of it */
const RFN=49;let roofH=new Float32Array(RFN*RFN),roofW=null,roofE=-1;
function roofAt(x,z){const W=S.W;
 if(roofW!==W||roofE!==W.edits.length){roofW=W;roofE=W.edits.length;const h=W.h;
  for(let nj=0;nj<RFN;nj++)for(let ni=0;ni<RFN;ni++){let m=-1e9;const i0=Math.max(0,ni*4-4),i1=Math.min(HN-1,ni*4+4),j0=Math.max(0,nj*4-4),j1=Math.min(HN-1,nj*4+4);
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const v=h[j*HN+i];if(v>m)m=v}roofH[nj*RFN+ni]=m}}
 const fx=clamp((x/WS+.5)*(HN-1)/4,0,RFN-1.001),fz=clamp((z/WS+.5)*(HN-1)/4,0,RFN-1.001),i=fx|0,j=fz|0,u=fx-i,v=fz-j,o=j*RFN+i;
 return(roofH[o]*(1-u)+roofH[o+1]*u)*(1-v)+(roofH[o+RFN]*(1-u)+roofH[o+RFN+1]*u)*v}
/* how worth seeing a region is: what lives there, or before life the chemistry, the vents and the shore */
function score(k){let sc=0;
 if(S.alive)for(const s of S.sp){const p=s.pop[k];if(p>.5){const v=vis(s);sc+=Math.min(1.5,p/15)*(v.sess||(v.mv&&v.mv[0]>=1)?1:.3)}}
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
function wander(time){
 if(drift.keep){const p=drift.keep,under=cam.y<S.sea;drift.keep=null;   /* stay about where it was left */
  return shoot(under?'dive':'orbit',p[0],p[1],time,p[2]||(under?{}:{rad:clamp(Math.hypot(cam.x-p[0],cam.z-p[1]),25,120),up:clamp(cam.y-Math.max(hAt(S.W,cam.x,cam.z),S.sea),4,70)}))}
 const k=bestRegion(true),x=rcx(k)+(Math.random()-.5)*14,z=rcz(k)+(Math.random()-.5)*14,e=hAt(S.W,x,z)-S.sea,r=Math.random();
 let walk=false,swim=false;if(S.alive)for(const s of S.sp)if(s.pop[k]>.6){const v=vis(s);if(!v.sess&&v.mv){if(v.mv[0]>=4)walk=true;else if(v.mv[0]>=1)swim=true}}
 const kind=mode==='setup'?(r<.3?'vista':'orbit'):e<-6?(r<(swim?.45:.3)?'dive':r<.62?'low':r<.86?'orbit':'vista'):e<4?(r<.3?'low':r<.46&&walk?'close':r<.86?'orbit':'vista'):(r<.32&&walk?'close':r<.8?'orbit':'vista');
 return shoot(kind,x,z,time)}
/* something happened: go and look. Returns false when there is nothing left to see there. */
function startVisit(v,time){
 if(v.t==='vista'){const k=bestRegion(false);shoot('vista',rcx(k),rcz(k),time,{text:v.text,dur:40,hold:16});return true}
 if(v.t==='sky'){if(cam.y<S.sea)return false;shoot('sky',cam.x,cam.z,time,{hold:10});return true}
 if(v.t==='witness'){shoot('witness',v.x,v.z,time,{rad:clamp(Math.hypot(cam.x-v.x,cam.z-v.z),95,150),up:24,w:.007,hurry:true,dur:v.dur,until:time+v.dur,hold:v.dur-8,text:v.text||''});return true}
 /* the first cell is a speck; the picture is the place where it happened, and the sparks going out from it */
 if(v.t==='life'){const x=rcx(v.k),z=rcz(v.k);shoot(hAt(S.W,x,z)<S.sea-4.5?'dive':'close',x,z,time,{fov:44,rad:17,up:7,dur:36,hold:22,fit:false,still:true});return true}
 const s=S.sp.find(q=>q.id===v.id);if(!s)return false;
 let k=s.kmax|0;if(!(s.pop[k]>.3))k=v.k;const x=rcx(k),z=rcz(k),vv=vis(s),sea=!(s.inn&I.LAND)&&(!vv.mv||vv.mv[0]<4);
 shoot(sea?'dive':'close',x,z,time,{id:s.id,fov:40,dur:34,hold:20,text:v.text||'',fit:true});return true}
function visit(v,now){v.at=clock;if(now){if(v.t==='user')drift.queue.length=0;drift.manual=-99;if(!startVisit(v,clock))return false;return true}
 const q=drift.queue;q.push(v);if(q.length>3){const i=q.findIndex(o=>o.t==='kind');q.splice(i<0?0:i,1)}return true}
const drifting=()=>drift.on&&clock-drift.manual>=22;
/* on its way to a new kind of life, or just arrived there: nature's fireworks do not call it away */
const busy=time=>{const sh=drift.shot;return!!(sh&&sh.hold&&sh.id&&(!sh.until||time<sh.until-sh.dur+sh.hold))};
/* an event of nature's own: turn that way first. Returns the seconds the event should wait before it shows. */
function watch(e,time){
 if(!drifting()||mode!=='run')return 0;
 if(e.t==='life'){const x=rcx(e.k),z=rcz(e.k),s=S.sp[S.sp.length-1];if(!s)return 0;drift.lastEv=time;
  if(!visit({t:'life',k:e.k,id:s.id,text:''},true))return 0;return clamp(Math.hypot(x-cam.x,z-cam.z)/20+4,5,16)}
 if(e.t==='solar'){if(time-drift.lastEv>40&&!(drift.shot&&drift.shot.hurry)&&!busy(time))visit({t:'sky'},true);return 0}
 /* small ones that come one upon the other are left to happen where they happen */
 if(time-drift.lastEv<(e.m>.3?20:75)||busy(time))return 0;drift.lastEv=time;
 const p=e.t==='volcano'?S.W.volc[e.vi]:e,turn=Math.abs(wrap(Math.atan2(p.x-cam.x,-(p.z-cam.z))-cam.yaw)),delay=clamp(turn/.24+4.5,5,16);
 visit({t:'witness',x:p.x,z:p.z,dur:delay+(e.t==='volcano'?24+16*e.m:30)},true);return delay}
function auto(dt,time){
 const W=S.W,sea=S.sea,q=drift.queue;let sh=drift.shot;
 /* in a fast story there is more news than the eye can calmly go and see: it then stays longer where it is, lets old news go sooner,
    and of the places waiting takes the nearest, not the oldest */
 const fast=hurried();while(q.length&&time-q[0].at>(fast?70:100))q.shift();
 if(q.length&&(!sh||!sh.hold||sh.until&&time>sh.until-sh.dur+sh.hold+(fast?9:0))){let i=0;
  if(fast&&q[0].k!==undefined){let bd=1e9;for(let j=0;j<q.length;j++){if(q[j].k===undefined)continue;const d=Math.hypot(rcx(q[j].k)-cam.x,rcz(q[j].k)-cam.z);if(d<bd){bd=d;i=j}}}
  const v=q.splice(i,1)[0];if(startVisit(v,time))sh=drift.shot}
 if(!sh||sh.until&&time>sh.until)sh=wander(time);
 /* the subject: once a second, look for something alive to follow; the shot closes in to suit its size */
 if(time>sh.seek&&!sh.still&&sh.kind!=='sky'&&(sh.id||sh.kind==='close'||sh.kind==='dive')){sh.seek=time+1.1;
  const a=subject(sh.id,sh.hx,sh.hz,sh.under,sh.id?70:42,sh.who);
  if(a&&a!==sh.who){sh.who=a;if(a.flock)a.t0=time;if(sh.fit){sh.fit=false;const L=a.L||1,swims=a.m<4;
    sh.rad=a.flock?clamp(10+L*6,16,34):sh.id?clamp(5+L*7.5,9,34):clamp(9+L*6,12,sh.rad);
    if(swims&&a.spd>1.2){sh.rad=Math.max(sh.rad,Math.min(40,a.spd*11));sh.fov=Math.max(sh.fov,46)}   /* a fast swimmer from further off and a little wider: it then crosses the picture slowly enough to be followed */
    if(sh.id&&swims){
     /* a swimmer: stand on the side where the water is deepest. With room there for the eye it is met under water, in the shallows it is seen from just above */
     let bc=1e9,ba=sh.ang,bg=0;for(let i=0;i<8;i++){const an=sh.ang+i*TAU/8,g=hAt(W,clamp(a.x+Math.cos(an)*sh.rad,-232,232),clamp(a.z+Math.sin(an)*sh.rad,-232,232)),c=g+Math.abs(wrap(an-sh.ang))*1.5;if(c<bc){bc=c;ba=an;bg=g}}
     const room=bg<sea-5&&a.y<sea-1.8&&hAt(W,a.x,a.z)<sea-3.5;sh.under=room;sh.kind=room?'dive':'close';sh.ang=ba;sh.w=Math.sign(sh.w||1)*.012;if(!room)sh.rad=Math.min(sh.rad,a.spd>1.2?22:13)}
    if(!sh.under){sh.up=swims?Math.max(3.5,sh.rad*.45):Math.max(a.m===5?6:3,sh.rad*.3);
     /* a walker among trees: from above there would be nothing but leaves. Look for a gap to stand in, with nothing but air between the eye and the animal,
        or with the crowns high enough to look in under them, between the trunks. The eye then stays in its gap and only turns */
     if(a.m===4&&!a.rooted){const o=[0],free=(x,z)=>canopy(clamp(x,-232,232),clamp(z,-232,232),o)<-1e8;
      let any=false;for(let i=0;i<=8&&!any;i++){const an=sh.ang+sh.w*sh.dur*i/8;any=!free(a.x+Math.cos(an)*sh.rad,a.z+Math.sin(an)*sh.rad)}
      if(any)for(const rr of[sh.rad,sh.rad*1.45,sh.rad*.7])for(let i=0;i<12&&!sh.pin;i++){const an=sh.ang+(i&1?-1:1)*((i+1)>>1)*TAU/12,cx=Math.cos(an),cz=Math.sin(an),px=a.x+cx*rr,pz=a.z+cz*rr;
        if(!free(px,pz)||!free(px+2.5,pz)||!free(px-2.5,pz)||!free(px,pz+2.5)||!free(px,pz-2.5))continue;
        let room=1e9;for(const f of[.75,.5,.25]){const x=a.x+cx*rr*f,z=a.z+cz*rr*f;if(!free(x,z))room=Math.min(room,o[0]-hAt(W,x,z))}
        if(room>5.5){sh.pin=[clamp(px,-232,232),clamp(pz,-232,232)];sh.rad=rr;sh.ang=an;sh.w=0;sh.can=-1e9;sh.floor=room<1e8;sh.up=sh.floor?Math.min(3.2,room-2.6):Math.max(3,sh.rad*.3)}}}
     if(!sh.pin)overTrees(sh,sh.id&&a.m===4&&!a.rooted&&canopy(a.x,a.z)<-1e8?1.15:.55)}}}   /* no gap: from above then, and steeply down on one that stands between the crowns */
  else if(!a)sh.who=null}
 /* the eye is slow on purpose, so on something fast it looks where that will be in a moment, not where it is */
 if(sh.who){const a=sh.who,fast=a.spd>1.2&&a.m!==4&&!a.rooted,ld=fast?(a.flock?time-a.t0:0)+2.5:0,ax=a.x+(fast?a.hx*a.spd*ld:0),az=a.z+(fast?a.hz*a.spd*ld:0),tf=fast?1.5:2.5,tp=fast?8:5;
  sh.x=ease(sh.x,ax,sh,'vx',tf,dt,tp);sh.y=ease(sh.y,a.y+(a.rooted?0:.2),sh,'vy',2.5,dt,5);sh.z=ease(sh.z,az,sh,'vz',tf,dt,tp)}
 /* where to stand */
 sh.ang+=sh.w*dt;
 const tx=sh.pin?sh.pin[0]:clamp(sh.x+Math.cos(sh.ang)*sh.rad,-232,232),tz=sh.pin?sh.pin[1]:clamp(sh.z+Math.sin(sh.ang)*sh.rad,-232,232),dist=Math.hypot(tx-cam.x,tz-cam.z),gc=hAt(W,cam.x,cam.z),below=cam.y<sea;
 if(!sh.until&&(dist<24||time-sh.start>30))sh.until=time+sh.dur;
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
 /* the ground it is heading for, a few seconds on: start the climb in time, and where a slope is too steep to climb at this pace, go slower */
 let slow=1e9;{const sp=Math.hypot(cam.vx,cam.vz),cl=below?2.5:6,rw=smooth(below?1.5:2,below?4.5:7,sp);   /* rw: only an eye that is going somewhere keeps to the roof; one that has arrived comes down to its subject */
  if(sp>.5)for(let i=0;i<5;i++){const t=i*.9,x=clamp(cam.x+cam.vx*t,-236,236),z=clamp(cam.z+cam.vz*t,-236,236),h0=hAt(W,x,z),g=h0+(roofAt(x,z)-h0)*rw+3.5;
   if(g>hh&&(!sh.under||hh>sea||g<sea-1.3))hh=g;if(i&&g>cam.y+.5)slow=Math.min(slow,cl*sp*t/(g-cam.y))}}
 /* the higher, the faster it may go: the ground then passes at the same quiet pace */
 {let top=Math.min(Math.max(2,slow),below?5.5:clamp(7+(cam.y-Math.max(gc,sea))*.32,8,sh.hurry?34:26));const tau=5,w=2/tau,x=w*dt,e=1/(1+x+.48*x*x+.235*x*x*x);
  /* a glide, not a plunge: coming in high, it goes no faster forward than the way down allows, or it would end up above the subject looking straight down */
  if(fin<1e8){const need=Math.max(0,cam.y-Math.max(fin,sea+3))/8+(fin<sea?Math.max(0,Math.min(cam.y,sea+3)-fin)/3.2:0);   /* seconds the way down will take: through the air, then through the water */
   if(need>1.5)top=Math.min(top,Math.max(3,dist/(need*.8)))}
  let cx=cam.x-tx,cz=cam.z-tz;const l=Math.hypot(cx,cz),mc=top*tau;if(l>mc){cx*=mc/l;cz*=mc/l}
  const ax=(cam.vx+w*cx)*dt,az=(cam.vz+w*cz)*dt;cam.vx=(cam.vx-w*ax)*e;cam.vz=(cam.vz-w*az)*e;cam.x+=-cx+(cx+ax)*e;cam.z+=-cz+(cz+az)*e}
 cam.y=ease(cam.y,hh,cam,'vy',3.2,dt,below?3.5:hh<sea?3.5+5.5*smooth(sea+1,sea+12,cam.y):9);
 /* where to look: at the subject, a little left of it and a little low, so that it sits clear of the words */
 const dx=sh.x-cam.x,dy=sh.y-cam.y,dz=sh.z-cam.z,d=Math.hypot(dx,dz),tw=sh.hurry?.26:.135;
 let ty=cam.yaw,tp=cam.pitch;
 if(sh.kind==='sky'){ty=sh.yaw;tp=.2}else if(d>2){ty=Math.atan2(dx,-dz)-(mode==='setup'?.2:.035);tp=clamp(Math.atan2(dy,d)-.03,-1.25,.9);
  if(sh.under&&!below)tp=Math.max(tp,-.5)}   /* on the way to something under water there is nothing to see straight down: look ahead at the sea, and the eye goes under looking almost level */
 cam.yaw=ease(cam.yaw,cam.yaw+wrap(ty-cam.yaw),drift,'wy',2.6,dt,tw);/* looking far too high or too low means the subject is out of the picture: tilt a little quicker then */
 /* ...but pan and tilt together stay under 18 degrees a second (.29 rad/s here, the rest is room for the spring): the tilt gets what the pan leaves.
    Without this an event that began while the eye looked far up swung it round at 23 */
 const pan=drift.wy*Math.cos(cam.pitch);
 cam.pitch=ease(cam.pitch,tp,drift,'wp',2.6,dt,Math.min(tw*(.7+1.1*smooth(.25,.7,Math.abs(tp-cam.pitch))),Math.sqrt(Math.max(.01,.0841-pan*pan))));
 cam.fov=ease(cam.fov,sh.until?sh.fov:FOV,drift,'wf',3,dt,4);
 return hh-sea}
function steer(dt,time){
 let want=0;
 if(drifting()&&mode!=='x')want=auto(dt,time);
 else{
  let f=0,r=0,u=0;if(keys.has('w')||keys.has('arrowup'))f++;if(keys.has('s')||keys.has('arrowdown'))f--;if(keys.has('d'))r++;if(keys.has('a'))r--;if(keys.has('e'))u++;if(keys.has('q'))u--;
  if(keys.has('arrowleft'))cam.yaw-=dt*1.2;if(keys.has('arrowright'))cam.yaw+=dt*1.2;
  const sp=(keys.has('shift')?52:17)*(cam.y<S.sea?.7:1),k=Math.min(1,dt*5);
  cam.vx+=((cF[0]*f+cR[0]*r)*sp-cam.vx)*k;cam.vy+=((cF[1]*f+u)*sp-cam.vy)*k;cam.vz+=((cF[2]*f+cR[2]*r)*sp-cam.vz)*k;
  cam.x+=cam.vx*dt;cam.y+=cam.vy*dt;cam.z+=cam.vz*dt;want=cam.vy;
  /* when the camera is let go again it takes up what it was left looking at, from where it was left */
  drift.wy=drift.wp=0;cam.fov=ease(cam.fov,FOV,drift,'wf',2,dt,8);
  if(drift.shot){drift.shot=null;drift.queue.length=0}if(drift.on){const p=aimPoint();drift.keep=p?[p[0],p[1]]:null}}
 cam.x=clamp(cam.x,-236,236);cam.z=clamp(cam.z,-236,236);cam.pitch=clamp(cam.pitch,-1.45,1.45);
 const g=hAt(S.W,cam.x,cam.z)+1.3;if(cam.y<g){cam.y=g;if(cam.vy<0)cam.vy=0}if(cam.y>190)cam.y=190;
 if(Math.abs(cam.y-S.sea)<.35)cam.y=S.sea+((Math.abs(want)>.3?want<0:cam.y<S.sea)?-.35:.35)}
function touchCam(){drift.manual=clock}
const ptrs=new Map();let pinch=0;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,[e.clientX,e.clientY,0]);cv.classList.add('drag');pinch=0});
cv.addEventListener('pointermove',e=>{const p=ptrs.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;p[2]+=Math.hypot(dx,dy);if(p[2]<5&&ptrs.size<2)return;touchCam();
 if(ptrs.size>=2){const a=[...ptrs.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);if(pinch){const m=(d-pinch)*.25;cam.x+=cF[0]*m;cam.y+=cF[1]*m;cam.z+=cF[2]*m}pinch=d}
 else{cam.yaw-=dx*.004;cam.pitch+=dy*.004}});
const ptrUp=e=>{const p=ptrs.get(e.pointerId);ptrs.delete(e.pointerId);pinch=0;if(!ptrs.size)cv.classList.remove('drag');
 /* no mouse to move: a tap on the picture that was not a drag brings the frame, a second one sends it away */
 if(p&&p[2]<5&&e.type==='pointerup'&&e.pointerType!=='mouse'){if(document.body.classList.contains('awake'))rest(true);else wake(6000)}};
cv.addEventListener('pointerup',ptrUp);cv.addEventListener('pointercancel',ptrUp);
cv.addEventListener('wheel',e=>{e.preventDefault();touchCam();const m=-e.deltaY*.06;cam.vx+=cF[0]*m;cam.vy+=cF[1]*m;cam.vz+=cF[2]*m},{passive:false});
function aimPoint(){for(let t=3;t<520;t+=2){const x=cam.x+cF[0]*t,y=cam.y+cF[1]*t,z=cam.z+cF[2]*t;if(Math.abs(x)>232||Math.abs(z)>232)break;if(y<Math.max(hAt(S.W,x,z),cam.y>S.sea?S.sea:-1e9))return[x,z]}return null}

/* ---------- worlds ---------- */
const fresh=()=>newSim(Object.assign({},P,{light:LIGHT}));
function worldChanged(){setWorld(S,clock);SUNSIDE=Math.atan2(Math.cos(SUNAZ),-Math.sin(SUNAZ));lastSync=-9;shownEra=-2;shownNews=-1;logN=-1;markN=-1;seenNews=S.news;drift.shot=null;drift.queue.length=0;drift.recent.length=0;drift.lastEv=-99}
function save(){if(mode!=='run')return;try{localStorage.setItem(SAVE,JSON.stringify({sim:saveSim(S),wall:Date.now(),paused,acc:tickAcc,speed}))}catch(e){}}
function readSave(){try{const o=JSON.parse(localStorage.getItem(SAVE)||'null');return o&&o.sim&&(o.sim.v===1||o.sim.v===2)?o:null}catch(e){return null}}
function setPaused(v){paused=v;$('play').textContent=v?'Play':'Pause';$('pz').hidden=!v;lastHud=0}
function begin(){S=fresh();worldChanged();enter();tickAcc=0;setPaused(false);save()}
function resume(o){S=loadSim(o.sim);P=Object.assign({},S.P);worldChanged();enter();speed=o.speed||1;$('speed').value=String(speed);setPaused(!!o.paused);
 tickAcc=(o.acc||0)+(o.paused?0:Math.min(TOTAL,Math.max(0,(Date.now()-o.wall)/1000)*rate()))}
function enter(){mode='run';$('setup').hidden=true;$('hud').hidden=false;$('seedno').textContent=S.P.seed;drift.manual=-99;lastSave=performance.now();
 document.body.classList.add('run');lastHud=0;wake(5000)}
function showP(){for(const[id,key]of[['pWarm','warm'],['pOcean','ocean'],['pGeo','geo'],['pTide','tide']])$(id).value=Math.round(P[key]*100);$('pSeed').value=P.seed;$('pNature').checked=P.nature!==false;
 document.querySelectorAll('input[name=dur]').forEach(r=>{r.checked=+r.value===P.dur});forecast()}
function toSetup(){save();showP();mode='setup';rest(true);document.body.classList.remove('run');$('setup').hidden=false;$('hud').hidden=true;$('side').hidden=true;$('btnNotes').setAttribute('aria-pressed','false');showSave();fitSetup();preview()}
function showSave(){const o=readSave(),b=$('cont');b.hidden=!o;if(o)b.textContent=`Continue No. ${o.sim.P.seed} (${yearsText(o.sim.tick)})`}
let pvT=0;
/* the world on the setup screen changes under the camera, which stays with the place it was showing */
function preview(){clearTimeout(pvT);pvT=setTimeout(()=>{if(mode!=='setup')return;const sh=drift.shot,keep=sh&&sh.kind!=='sky'?[sh.hx,sh.hz,{rad:Math.max(45,sh.rad),up:Math.max(14,sh.up)}]:null;S=fresh();worldChanged();drift.keep=keep;drift.manual=-99},90)}
function forecast(){
 const a=P.warm<.25?'A cold':P.warm>.75?'A hot':'A mild',b=P.ocean<.25?'world of broad continents and enclosed seas':P.ocean>.75?'ocean world dotted with islands':'world of seas and continents';
 const c=P.geo>.7?'restless with volcanoes and deep vents':P.geo<.3?'with a quiet crust and few vents':'with a few volcanoes and vents',d=P.tide>.7?'Strong tides wash wide shores.':P.tide<.3?'The shores barely move.':'Gentle tides work the shores.';
 $('fore').textContent=`${a} ${b}, ${c}. ${d}`}
for(const[id,key]of[['pWarm','warm'],['pOcean','ocean'],['pGeo','geo'],['pTide','tide']])$(id).addEventListener('input',e=>{P[key]=e.target.value/100;forecast();preview()});
$('pNature').addEventListener('change',e=>{P.nature=e.target.checked});
document.querySelectorAll('input[name=dur]').forEach(r=>r.addEventListener('change',()=>{if(r.checked)P.dur=+r.value}));
$('pSeed').addEventListener('change',e=>{const v=parseInt(e.target.value.replace(/\D/g,''),10);P.seed=clamp(isNaN(v)?P.seed:v,1,99999);e.target.value=P.seed;preview()});
$('shuffle').addEventListener('click',()=>{P.seed=10000+Math.floor(Math.random()*90000);$('pSeed').value=P.seed;preview()});
$('begin').addEventListener('click',begin);
$('cont').addEventListener('click',()=>{const o=readSave();if(o)resume(o)});
$('btnNew').addEventListener('click',toSetup);

/* ---------- events ---------- */
function trigger(t){
 if(mode!=='run')return;const R=S.R,aim=aimPoint();
 if(t==='meteor'){const p=aim||[(Math.random()-.5)*300,(Math.random()-.5)*300];evMeteor(S,p[0],p[1],.15+.85*Math.pow(R(),1.3),true)}
 else if(t==='volcano'){const p=aim||[cam.x,cam.z];let bi=0,bd=1e9;S.W.volc.forEach((v,i)=>{const d=Math.hypot(v.x-p[0],v.z-p[1]);if(d<bd){bd=d;bi=i}});evVolcano(S,bi,.15+.85*Math.pow(R(),1.3),true);
  const v=S.W.volc[bi];if(drift.on)visit({t:'witness',x:v.x,z:v.z,dur:44},true)}
 else{evSolar(S,.2+.8*Math.pow(R(),1.2),true);if(drifting())visit({t:'sky'},true)}
 /* what you set off yourself shows at once; nature's own events wait for the camera (watch) */
 for(const e of S.fx)startFx(e);S.fx.length=0;
 for(const id of['evMeteor','evVolcano','evSolar'])$(id).disabled=true;setTimeout(()=>{for(const id of['evMeteor','evVolcano','evSolar'])$(id).disabled=false},3500);save()}
$('evMeteor').addEventListener('click',()=>trigger('meteor'));$('evVolcano').addEventListener('click',()=>trigger('volcano'));$('evSolar').addEventListener('click',()=>trigger('solar'));

/* ---------- interface ---------- */
function yearsText(t){const y=t/TOTAL*GYR*1e9;return y<5e5?'Year zero':y<1e9?Math.round(y/1e6)+' million years':(y/1e9).toFixed(2)+' billion years'}
let shownEra=-2,shownNews=-1,seenNews=0,logN=-1,markN=-1,newsT=0,newsS=0,newsW='',newsOff=0,eraT=0,tab='life',treeT=0;
const ERA_SEC=16,AWAY='The world moved on while you were away…';
/* a line of news under the legend, for sec seconds. The text only changes while the line cannot be seen: one that is
   replaced fades out first, and so does one that was on its way out already. newsW is the line that waits for that */
function showNews(text,sec){const n=$('news'),now=performance.now(),on=n.classList.contains('on');
 if(newsW===text)return;if(on&&!newsW&&n.textContent===text){newsT=now+sec*1000;return}
 const put=()=>{newsW='';n.textContent=text;n.classList.add('on');newsT=performance.now()+sec*1000};
 clearTimeout(newsS);if(on){n.classList.remove('on');newsOff=now}newsT=0;
 const wait=newsOff+850-now;if(wait>0){newsW=text;newsS=setTimeout(put,wait)}else put()}
/* news with a place to it becomes a visit for the camera; quiet: the world is catching up, there is no time to go and look */
function readNews(quiet){const n=Math.min(S.news-seenNews,S.log.length,6);seenNews=S.news;if(quiet||n<=0||mode!=='run'||!drifting())return;
 /* where the world runs fast (the 15-minute story, or a longer one hurried along) the milestones alone come every half minute:
    a visit to every new kind of life on top of that would keep the eye travelling all the time. The field notes still tell of them */
 const fast=hurried();
 for(const l of S.log.slice(-n)){if(l.k!==undefined&&(l.c==='mile'||(l.c==='kind'&&!fast)))visit({t:l.c,k:l.k,id:l.id,text:l.s});else if(l.c==='air')visit({t:'vista',text:l.s})}}
function updateHud(now){
 $('clock').textContent=yearsText(S.tick);
 /* the era's name and what it means come up when a world is entered and when the era changes, stay for ERA_SEC seconds
    and go again; they are also there while the frame shows (CSS) and for as long as the world is paused */
 const key=S.era*10+(S.alive||S.era>0?9:S.chem),L=$('legend');
 if(key!==shownEra){const first=shownEra<0;shownEra=key;const put=()=>{$('num').textContent=S.era+1;
   $('name').textContent=S.era===0?CHEMN[Math.min(5,S.chem)]:ERAS[S.era][0];$('cap').textContent=S.era===0?CHEM[Math.min(5,S.chem)]:ERAS[S.era][1];L.classList.remove('swap');eraT=performance.now()+ERA_SEC*1000;lastHud=0};
  if(first)put();else{L.classList.add('swap');setTimeout(put,720)}}
 L.classList.toggle('show',paused||now<eraT);
 /* catching up on a long absence: say so, and keep the news of those ages for the field notes */
 if(!paused&&tickAcc>=300){shownNews=S.news;showNews(AWAY,1.5)}
 else if(S.news!==shownNews){const first=shownNews<0;shownNews=S.news;const l=S.log[S.log.length-1];if(l&&!first&&l.c!=='era')showNews(l.s,15)}
 if(newsT&&now>newsT){$('news').classList.remove('on');newsT=0;newsOff=now}
 const den=Math.max(TOTAL,S.tick);$('fill').style.width=(S.tick/den*100).toFixed(2)+'%';
 $('pace').textContent=S.tick<TOTAL?`${P.dur>=60?P.dur/60+'-hour':P.dur+'-minute'} story · ${Math.floor(S.tick/TOTAL*100)}%`:'Beyond the story';
 if(S.log.length+S.tick*0!==markN||S.tick>TOTAL){markN=S.log.length;let h='';for(const l of S.log)if(l.c==='mile'||l.c==='event'||(l.c==='era'&&/life/i.test(l.s)))h+=`<b class="${l.c==='event'?'ev':''}" style="left:${(l.t/den*100).toFixed(2)}%" title="${l.s.replace(/"/g,'&quot;')}"></b>`;$('marks').innerHTML=h}
 if($('side').hidden)return;
 if(tab==='life'){
  let n=0;for(const s of S.sp)if(s.est)n++;$('sN').textContent=n;$('sX').textContent=S.extinct;$('sO').textContent=(S.o2*100).toFixed(S.o2<.1?1:0)+'%';$('sT').textContent=Math.round(S.Tg)+' °C';
  const top=S.sp.filter(s=>s.est).sort((a,b)=>b.tot-a.tot).slice(0,12),mx=top.length?top[0].tot:1;
  $('spList').innerHTML=top.length?top.map(s=>`<button class="sp" type="button" data-id="${s.id}"><i style="background:hsl(${Math.round(((s.hue%360)+360)%360)} 65% 56%)"></i><b>${s.name}</b><span>${KN[s.kind]} · ${placeName(S,s.kmax|0).replace('the ','')}</span><u style="width:${Math.max(4,Math.sqrt(s.tot/mx)*100).toFixed(0)}%"></u></button>`).join(''):`<p class="empty">${S.alive?'The first cells are finding their feet.':'Nothing lives here yet. Watch the vents and the shorelines.'}</p>`}
 else if(tab==='log'){if(logN!==S.news){logN=S.news;$('logList').innerHTML=S.log.slice(-140).reverse().map(l=>`<li class="${l.c}"><time>${yearsText(l.t)}</time>${l.s}</li>`).join('')}}
 else if(now-treeT>1500){treeT=now;drawTree()}}
$('spList').addEventListener('click',e=>{const b=e.target.closest('.sp');if(!b)return;const s=S.sp.find(q=>q.id===+b.dataset.id);if(!s)return;
 drift.on=true;$('btnDrift').setAttribute('aria-pressed','true');visit({t:'user',k:s.kmax|0,id:s.id},true)});
function setTab(t){tab=t;for(const[k,b,p]of[['life','tLife','pLife'],['log','tLog','pLog'],['tree','tTree','pTree']]){$(b).setAttribute('aria-selected',k===t);$(p).hidden=k!==t}$('side').classList.toggle('wide',t==='tree');logN=-1;treeT=0;lastHud=0}
$('tLife').addEventListener('click',()=>setTab('life'));$('tLog').addEventListener('click',()=>setTab('log'));$('tTree').addEventListener('click',()=>setTab('tree'));
function toggleNotes(){const s=$('side');s.hidden=!s.hidden;$('btnNotes').setAttribute('aria-pressed',!s.hidden);lastHud=0;logN=-1;treeT=0}
$('btnNotes').addEventListener('click',toggleNotes);$('sideX').addEventListener('click',toggleNotes);
function toggleDrift(){drift.on=!drift.on;drift.manual=-99;$('btnDrift').setAttribute('aria-pressed',drift.on)}
$('btnDrift').addEventListener('click',toggleDrift);$('btnDrift').setAttribute('aria-pressed',drift.on);
$('play').addEventListener('click',()=>{setPaused(!paused);save()});
$('speed').addEventListener('change',e=>{speed=+e.target.value});
/* ---------- the frame ----------
   The picture is the whole of it. Title, buttons and timeline (.frame in game.html) are there while the hand is at the mouse
   and go a few seconds after it rests, and the pointer goes with them. Looking round and flying (a drag, the keys) do not
   bring them. What holds them a little longer: the pointer lying on them, the keyboard being in them, the More menu open. */
let awakeT=0,wokeT=0,lastPT='mouse',kbd=false,seenX=-1,seenY=-1;
function showMenu(v){$('menu').hidden=!v;$('btnMore').setAttribute('aria-expanded',v)}
function wake(ms=3200){if(mode!=='run')return;wokeT=performance.now();document.body.classList.add('awake');clearTimeout(awakeT);awakeT=setTimeout(rest,ms)}
function rest(now){clearTimeout(awakeT);
 if(now!==true){const idle=performance.now()-wokeT,H=$('hud');
  if(lastPT==='mouse'&&idle<12000&&H.querySelector('.controls:hover,.menu:hover,.timeline:hover')||(kbd&&H.contains(document.activeElement)||!$('menu').hidden)&&idle<20000){awakeT=setTimeout(rest,1000);return}}
 showMenu(false);document.body.classList.remove('awake')}
/* some browsers send a move when the page changes under a pointer that lies still: only a move to another place counts */
window.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||e.buttons||Math.abs(e.screenX-seenX)+Math.abs(e.screenY-seenY)<3)return;const first=seenX<0;seenX=e.screenX;seenY=e.screenY;lastPT='mouse';if(!first)wake()});
window.addEventListener('pointerdown',e=>{lastPT=e.pointerType;kbd=false;if(!$('menu').hidden&&!e.target.closest('#menu,#btnMore'))showMenu(false);if($('hud').contains(e.target))wake(lastPT==='mouse'?3200:6000)},true);
$('hud').addEventListener('focusin',()=>{if(kbd)wake()});$('hud').addEventListener('change',()=>wake());
$('btnMore').addEventListener('click',()=>{showMenu($('menu').hidden);wake()});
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
 if(e.key==='Tab')kbd=true;if(kbd&&$('hud').contains(e.target))wake();
 if(e.key==='Escape'&&mode==='run'){if(!$('menu').hidden){showMenu(false);$('btnMore').focus()}else if(!$('side').hidden)toggleNotes();return}
 const tg=e.target.tagName;if(tg==='INPUT'||tg==='SELECT'||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();
 if(['w','a','s','d','q','e','shift','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){keys.add(k);touchCam();if(k.startsWith('arrow'))e.preventDefault();return}
 if(mode!=='run')return;
 if(k===' '&&tg!=='BUTTON'){e.preventDefault();setPaused(!paused)}else if(k==='1')trigger('meteor');else if(k==='2')trigger('volcano');else if(k==='3')trigger('solar');
 else if(k==='n')toggleNotes();else if(k==='f')toggleDrift();else if(k==='h')document.body.classList.toggle('bare')});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
window.addEventListener('blur',()=>keys.clear());
window.addEventListener('resize',()=>{resize();fitSetup()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
window.addEventListener('pagehide',save);

/* ---------- tree of life: time runs left to right, one line per lineage ---------- */
function drawTree(){
 const c=$('treeC'),w=c.clientWidth,h=c.clientHeight;if(w<20||h<20)return;const d=Math.min(2,window.devicePixelRatio||1);c.width=w*d;c.height=h*d;
 const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);
 const all=new Map(),now=Math.max(1,S.tick);
 for(const s of S.dead)all.set(s.id,{id:s.id,par:s.parent,b:s.born,d:s.died,hue:s.hue,name:s.name,kids:[]});
 for(const s of S.sp)if(s.est)all.set(s.id,{id:s.id,par:s.parent,b:s.born,d:-1,hue:s.hue,name:s.name,kids:[]});
 if(!all.size){g.fillStyle='#a9bab7';g.font='13px "Hanken Grotesk",sans-serif';g.fillText('The tree starts with the first cell.',10,24);return}
 const link=()=>{const roots=[];for(const n of all.values())n.kids=[];for(const n of all.values()){const p=all.get(n.par);if(p)p.kids.push(n);else roots.push(n)}return roots};
 const top=18,maxRows=Math.floor((h-top-8)/3);let roots=link(),thr=40;
 while(all.size>maxRows&&thr<now*2){for(const n of[...all.values()])if(!n.kids.length&&n.d>=0&&n.d-n.b<thr)all.delete(n.id);
  for(const n of all.values()){let p=n.par,guard=0;while(p&&!all.has(p)&&guard++<50){const q=S.dead.find(x=>x.id===p);p=q?q.parent:0}n.par=p}roots=link();thr*=1.6}
 const rows=[];const walk=n=>{n.kids.sort((a,b)=>a.b-b.b);const half=n.kids.length>>1;for(let i=0;i<half;i++)walk(n.kids[i]);n.row=rows.length;rows.push(n);for(let i=half;i<n.kids.length;i++)walk(n.kids[i])};
 roots.sort((a,b)=>a.b-b.b).forEach(walk);
 const dy=Math.min(16,(h-top-8)/rows.length),lab=dy>=10?118:0,x=t=>8+t/now*(w-16-lab),y=r=>top+(r+.5)*dy;
 g.font='11px "Hanken Grotesk",sans-serif';g.fillStyle='#a9bab7';g.strokeStyle='rgba(236,242,239,.12)';g.lineWidth=1;
 const step=now/TOTAL*GYR>2?1:.5;for(let q=0;q<=now/TOTAL*GYR;q+=step){const xx=x(q/GYR*TOTAL);g.beginPath();g.moveTo(xx,top-4);g.lineTo(xx,h);g.stroke();g.fillText(q?q+' bn':'0',xx+3,11)}
 g.strokeStyle='rgba(255,138,106,.5)';for(const l of S.log)if(l.c==='event'){const xx=x(l.t);g.beginPath();g.moveTo(xx,top-4);g.lineTo(xx,h);g.stroke()}
 for(const n of rows){const p=all.get(n.par),col=`hsl(${Math.round(((n.hue%360)+360)%360)} 70% ${n.d<0?66:52}%)`;
  if(p){g.strokeStyle='rgba(236,242,239,.22)';g.lineWidth=1;g.beginPath();g.moveTo(x(n.b),y(p.row));g.lineTo(x(n.b),y(n.row));g.stroke()}
  g.globalAlpha=n.d<0?1:.55;g.strokeStyle=col;g.lineWidth=n.d<0?Math.min(2.2,Math.max(1.2,dy*.3)):1;g.beginPath();g.moveTo(x(n.b),y(n.row));g.lineTo(x(n.d<0?now:n.d),y(n.row));g.stroke();g.globalAlpha=1;
  if(lab&&n.d<0){g.fillStyle=col;g.fillText(n.name,x(now)+6,y(n.row)+3.5)}}}

/* ---------- main loop ---------- */
/* what the last ticks brought: news for the camera, events for the painter. big: the world is catching up on a long absence */
function happen(big){if(S.news!==seenNews)readNews(big);if(S.fx.length){for(const e of S.fx)if(!big||e.t==='life')startFx(e,big?0:watch(e,clock));S.fx.length=0}}
function frame(now){
 requestAnimationFrame(frame);
 /* a frame-rate limit skips whole frames: a few ms of slack, or a 60 Hz screen would give 20 instead of 30 */
 const lim=fpsNow();if(lim&&now-lastDraw<1000/lim-4)return;lastDraw=now;
 const real=Math.max(0,(now-lastT)/1000);lastT=now;const dt=Math.min(real,.05);clock+=dt;
 {const want=fps===30?30:0;pace(real*1000,want,lim===want)}
 if(mode==='run'&&!paused){
  tickAcc=Math.min(tickAcc+real*rate()*speed,TOTAL);const big=tickAcc>40,t0=performance.now(),budget=big?clamp(real*400,24,220):6;
  while(tickAcc>=1&&performance.now()-t0<budget){simTick(S);tickAcc--}

  happen(big)}
 else if(S.fx.length){for(const e of S.fx)startFx(e);S.fx.length=0}
 steer(dt,clock);
 if(clock-lastSync>1.1){sync(clock);lastSync=clock}
 frameNo++;render(clock,dt);
 if(mode==='run'){if(now-lastHud>300){lastHud=now;updateHud(now)}if(now-lastSave>20000){lastSave=now;save()}}}

$('pSeed').value=P.seed;forecast();resize();
/* a world that is under way is simply there again, as it would be had the page stayed open. The setup screen is for the
   first visit and for New world (game.html keeps it hidden while this module loads if there is a save) */
{const o=readSave();let back=false;if(o)try{resume(o);back=true}catch(e){}
 if(!back){showP();$('setup').hidden=false;showSave();S=fresh();worldChanged()}}
/* the setup screen is fitted to the window (fitSetup in game.html): again now that its texts are in, and when the fonts are */
fitSetup();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitSetup);
camBasis();
/* From the console: FL.S the world, FL.tick(n), FL.warp(sec,tps) (tps: let the world run meanwhile, ticks a second), FL.look(x,y,z,tx,ty,tz),
   FL.shoot(kind,x,z) a shot for the drifting camera, FL.visit({t:'user',id},true) go and see a lineage, FL.bench(n) milliseconds a frame,
   FL.probe(n,x,y,w,h,move) a flicker score for a patch (x, y as fractions from the lower left, w, h in pixels; move=true lets
   the camera drift meanwhile), FL.counts() the strokes. */
window.FL={get clock(){return clock},set clock(v){clock=v},warp:(sec,tps=0)=>{let acc=0;for(let t=0;t<sec;t+=.05){clock+=.05;if(tps){acc+=tps*.05;while(acc>=1){simTick(S);acc--}}happen(false);steer(.05,clock);if(clock-lastSync>1.1){sync(clock);lastSync=clock}render(clock,.05)}},
 look:(x,y,z,tx,ty,tz)=>{drift.on=false;drift.manual=clock;drift.shot=null;cam.x=x;cam.y=y;cam.z=z;const dx=tx-x,dy=ty-y,dz=tz-z;cam.yaw=Math.atan2(dx,-dz);cam.pitch=Math.atan2(dy,Math.hypot(dx,dz))},shoot:(kind,x,z,o)=>{drift.on=true;drift.manual=-99;return shoot(kind,x,z,clock,o)},visit,steer,hAt:(x,z)=>hAt(S.W,x,z),
 bench:(n=60)=>debug.bench(n,clock),probe:(n,x,y,w,h,move)=>debug.probe(n,x,y,w,h,clock,move?()=>{clock+=1/60;steer(1/60,clock);return clock}:null),counts:debug.counts,paint:debug,frames:()=>frameNo,get S(){return S},cam,drift,trigger,get actors(){return actors},tick:n=>{for(let i=0;i<n;i++)simTick(S)},
 /* an event as nature sends them, at a random place: the camera gets to turn to it first */
 event:(t,m=.5)=>{if(t==='meteor')evMeteor(S,(Math.random()-.5)*380,(Math.random()-.5)*380,m,false);else if(t==='volcano')evVolcano(S,Math.random()*S.W.volc.length|0,m,false);else evSolar(S,m,false)},set speed(v){speed=v}};
requestAnimationFrame(frame);
