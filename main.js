// The window: which world is on the easel, the eye that drifts over it, and the few words that show while the mouse moves.
import {makeWorld,groundAt,woodAt,LAYOUTS,SEA,TAU,clamp,lerp,smooth,mkRng} from './world.js';
import * as paint from './paint.js';
import './flora.js';
import {census,herds} from './fauna.js';

const cam=paint.cam,KEY='paintedworld.seed';
let W=null,now=0,last=0,veil=1,next=0;   /* next: the number of the world that waits for the canvas to be bare */
const store={get(){try{return localStorage.getItem(KEY)}catch(e){return null}},set(v){try{localStorage.setItem(KEY,v)}catch(e){}}};
const fromHash=()=>{const n=parseInt(location.hash.slice(1),10);return n>0?n:0};

/* THE EYE. It goes round the land in a wide, wandering loop, low over the water and the fields, and looks across the land to a place
   that moves ahead of it. Where the land goes on past the map it keeps to the middle of it (W.reach); under water it stays below the surface
   and close over the floor. Everything it does is a slow sum of sines, so it never starts, stops or turns suddenly. Dragging turns the
   head; let go and it finds its way back. Now and then it looks closer at a herd that stands before it (closer, below). */
const eye={t:0,cx:0,cz:0,R0:140,R1:22,R2:12,p1:0,p2:0,p3:0,p4:0,dir:1,period:780,y:30,lookY:4,yawOff:0,pitchOff:0,held:false,idle:9,pause:false,vy:0,vl:0};
function ground(x,z){return Math.max(groundAt(W,x,z),SEA)}
function setEye(){const t=W.eye;
 /* round the middle of the land, as wide as the world says and wandering as it says (middle and track in world.js) */
 eye.cx=W.mid[0];eye.cz=W.mid[1];eye.R0=W.ring;eye.R1=t.R1;eye.R2=t.R2;eye.p1=t.p1;eye.p2=t.p2;eye.p3=t.p3;eye.p4=t.p4;eye.dir=t.dir;eye.t=t.start*eye.period;
 eye.yawOff=eye.pitchOff=0;place(0,true)}
function place(dt,first){const e=eye;if(e.fixed)return;if(first)near.G=null,near.on=near.a=near.b=near.c=0,near.wait=25;if(!e.pause)e.t+=dt*(1-.85*near.c);
 const th=e.dir*e.t*TAU/e.period,R=e.R0+e.R1*Math.sin(2*th+e.p1)+e.R2*Math.sin(3*th+e.p2),x=e.cx+Math.cos(th)*R,z=e.cz+Math.sin(th)*R;
 /* how high: a slow rise and fall, and always clear of the ground round about */
 let g=SEA;for(let k=0;k<8;k++){const a=k*TAU/8;g=Math.max(g,ground(x+Math.cos(a)*10,z+Math.sin(a)*10),ground(x+Math.cos(a)*22,z+Math.sin(a)*22)-2)}
 /* and over the trees where a wood stands, here or close by */
 const B=W.biomeDef;let wd=0;for(let k=0;k<17;k++){const a=k*TAU/8,rr=k<8?14:k<16?27:0,px=x+Math.cos(a)*rr,pz=z+Math.sin(a)*rr;wd=Math.max(wd,smooth(B.woodAt-.05,B.woodAt+.06,woodAt(W,px,pz))*smooth(-.7,.6,groundAt(W,px,pz)-SEA))}   /* it comes in softly at the water's edge: a wood that began at once was a jolt */
 wd*=Math.min(1,B.cover*1.5)*W.treeH*1.2;
 const sw=.5+.5*Math.sin(th*2+e.p3),sw2=.5+.5*Math.sin(th*5+e.p4),deep=W.under&&W.surf-g>55,want=deep?g+8+8*sw+6*sw2:W.under?Math.min(g+3+4*sw+3*sw2,W.surf-3.5):g+wd+9+8*sw+6*sw2;
 /* where it looks: across the land, to a place that goes ahead of it on a smaller loop */
 const out=LAYOUTS[W.layout].out,la=th+e.dir*((out?2.2:.95)+.3*Math.sin(th*3+e.p4)),lr=e.R0*((out?.45:.3)+.14*Math.sin(th*2+e.p2)),lx=e.cx+Math.cos(la)*lr,lz=e.cz+Math.sin(la)*lr;
 /* on a small loop the gaze would fall steeply on the place it looks at: there it looks across the middle to the far side, and no lower than a
    little under the skyline; in a valley it looks level, at the mountains */
 const ly=Math.max(ground(lx,lz)+3,want+Math.hypot(lx-x,lz-z)*(W.layout==='valley'?.02:deep?.05:out?-.17:-9));
 /* height and gaze follow as a damped spring, so that neither ever starts or stops at once: a step in the ground ahead becomes a slow swell */
 if(first){e.y=want;e.vy=0;e.lookY=ly;e.vl=0}
 else{const w=.5,h=Math.min(dt,.1);e.vy+=(w*w*(want-e.y)-2*w*e.vy)*h;e.y+=e.vy*h;e.vl+=(w*w*(ly-e.lookY)-2*w*e.vl)*h;e.lookY+=e.vl*h}
 cam.x=x;cam.z=z;cam.y=e.y;
 const dx=lx-x,dz=lz-z,dy=e.lookY-e.y;
 /* the head: turned by hand, and from five seconds after the hand lets go it finds its way back */
 if(!e.held){e.idle+=dt;const b=smooth(5,9,e.idle)*dt*.25;e.yawOff-=e.yawOff*b;e.pitchOff-=e.pitchOff*b}
 const yb=Math.atan2(dx,-dz),pb=Math.atan2(dy,Math.hypot(dx,dz));closer(dt,yb,pb);
 cam.yaw=yb+near.dy+e.yawOff;cam.pitch=clamp(pb+near.dp+e.pitchOff,-1.2,.9);cam.fov=2*Math.atan(TAN25/near.zoom)*360/TAU}

/* IT LOOKS CLOSER. A herd that stands before the eye, not far off its gaze and with nothing in between: the head turns to it and the lens draws in
   until the animals stand large enough to be read, the eye travels on more slowly meanwhile, and after half a minute it lets go. The animals keep
   their true size: it is the lens that brings them near. Everything follows near.c, which goes from 0 to 1 and back through three slow steps one
   after the other, so that neither the turn nor the lens ever starts or stops at once; the place it looks at follows the herd as slowly. */
const TAN25=Math.tan(25*TAU/360),near={G:null,on:0,a:0,b:0,c:0,tau:2.4,wait:25,hold:0,chk:0,x:0,y:0,z:0,x1:0,y1:0,z1:0,vx:0,vy:0,vz:0,dy:0,dp:0,zoom:1,Z:1,far:0,last:null,rest:0,off:false};
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),turn=(off,dp,Z)=>clamp(Math.max(Math.hypot(off,dp)/.2,Math.log(Z)/.9),1,3)*2.4;   /* how slow a step is: slower for a wide turn and for a long lens */
/* how much the lens draws in on animals of this size at this distance: one of them a sixth of the picture high, those that stand together not cut
   off, eight times at most, and less on fish that travel: the lens enlarges the turn that follows them. And how far off a herd may be to be
   looked at: where eight times still shows it well, and under water no further than can be seen */
const lens=(h,d)=>clamp(Math.min(d*2*TAN25/(h.size*6),d*TAN25/Math.max(h.r*.6,h.size*2),h.spd?.175*d/h.spd:99),1,8);
const reach=h=>h.far<1e8?Math.min(h.far,h.size*160):Math.min(125,h.size*80);
/* is there nothing between the eye and that place: no rise in the ground, and no tree. A tree close to the eye would fill a long lens, so there
   it may not stand anywhere in the picture; close to the herd it may not stand before it */
function clear(x,y,z,Z){const dx=x-cam.x,dz=z-cam.z,d2=dx*dx+dz*dz,d=Math.sqrt(d2),half=d*TAN25/Z;
 for(let i=1;i<12;i++){const t=i/12;if(ground(cam.x+dx*t,cam.z+dz*t)>lerp(cam.y,y,t)-.5)return false}
 for(const p of W.plants){const ax=p.x-cam.x,az=p.z-cam.z,t=(ax*dx+az*dz)/d2;if(t<.02||t>.97)continue;
  const df=W.flora[p.sp].def,rad=Math.max(1.5,df.h[1]*.4),lat=Math.abs(ax*dz-az*dx)/d,top=p.y+df.h[1]*1.05,ry=lerp(cam.y,y,t);
  if(t<.8?lat<rad+t*half*2.2&&top>ry-t*half*1.2:lat<rad*.5&&top>ry)return false}
 return true}
function closer(dt,yb,pb){const n=near,e=eye;n.chk-=dt;n.rest-=dt;
 if(n.G){const h=herds(n.G,n.mem)[0];
  if(!h){n.G=null;n.on=n.a=n.b=n.c=0}
  else{/* the place it looks at goes after the animals softly, and learns their pace, so that it does not fall behind one that walks on */
   const k=Math.min(1,dt/1.2),w=.6,q=Math.min(dt,.1);n.x1+=(h.x-n.x1)*k;n.y1+=(h.y+h.up-n.y1)*k;n.z1+=(h.z-n.z1)*k;
   {const ex=n.x1-n.x,ey=n.y1-n.y,ez=n.z1-n.z;n.vx+=w*w*ex*q;n.vy+=w*w*ey*q;n.vz+=w*w*ez*q;n.x+=(n.vx+2*w*ex)*q;n.y+=(n.vy+2*w*ey)*q;n.z+=(n.vz+2*w*ez)*q}
   const dx=n.x-cam.x,dz=n.z-cam.z,d=Math.hypot(dx,dz),off=wrap(Math.atan2(dx,-dz)-yb);n.Z+=(lens(h,d)-n.Z)*Math.min(1,dt/3);
   const dp=Math.atan2(n.y-cam.y,d)-pb;
   if(n.on){n.hold-=dt;if(n.hold<=0||Math.abs(off)>.6||d<(W.under?4:14)||d>n.far*1.25||e.held||n.off||h.stale||h.spd/d>.026||(n.chk<=0&&(n.chk=1,!clear(n.x,n.y,n.z,n.Z*1.6)))){n.on=0;n.tau=turn(off,dp,n.Z)}}
   else if(n.c<1e-4&&n.b<1e-4){n.last=n.G;n.rest=140;n.G=null;n.a=n.b=n.c=0;n.wait=35+Math.random()*35}
   n.dy=off*n.c;n.dp=dp*n.c}}
 else if(!e.held&&!n.off&&!e.pause&&Math.abs(e.yawOff)<.02&&(n.wait-=dt)<=0&&n.chk<=0){n.chk=1.5;let best=null,bs=0;
  for(const h of herds()){const dx=h.x-cam.x,dz=h.z-cam.z,d=Math.hypot(dx,dz),off=Math.abs(wrap(Math.atan2(dx,-dz)-yb)),far=reach(h);
   const sl=(cam.y-h.y-h.up)/d;   /* seen from too high an animal is a back and four feet: it looks at those it sees from the side */
   /* under water all is nearer; and fish that would cross the picture faster than the head may turn are let go by */
   if(d<(W.under?7:26)||d>far||off>.5||sl>.42||sl<-.5||h.spd/d>.018||h.size*lens(h,d)/d<.055||(h.size<.5&&h.n<3)||(h.G===n.last&&n.rest>0))continue;const s=(1-off/.5)*.5+(1-Math.max(sl,0)/.4)*.7+(1-d/far)*.3+Math.min(h.n,8)*.1;if(s>bs&&clear(h.x,h.y+h.up,h.z,lens(h,d))){bs=s;best=h}}
  if(best){n.G=best.G;n.mem=best.mem;n.on=1;
   /* the further the head has to turn, the more time it takes for it: the turn stays as slow as the eye's own */
   {const bx=best.x-cam.x,bz=best.z-cam.z;n.tau=turn(wrap(Math.atan2(bx,-bz)-yb),Math.atan2(best.y+best.up-cam.y,Math.hypot(bx,bz))-pb,lens(best,Math.hypot(bx,bz)))}n.hold=20+n.tau*5+Math.random()*10;n.far=reach(best);n.x=n.x1=best.x;n.y=n.y1=best.y+best.up;n.z=n.z1=best.z;n.vx=n.vy=n.vz=0;n.Z=lens(best,Math.hypot(best.x-cam.x,best.z-cam.z))}}
 if(!n.G){n.dy=n.dp=0}
 const k=Math.min(1,dt/n.tau);n.a+=(n.on-n.a)*k;n.b+=(n.a-n.b)*k;n.c+=(n.b-n.c)*k;n.zoom=Math.pow(n.Z,n.c*n.c)}   /* the lens comes last and goes first: while the head still turns fast it is wide */

/* THE WORDS */
const $=id=>document.getElementById(id);
function words(){$('title').textContent=W.title;$('sub').textContent=W.sub+' · '+W.where;$('seed').textContent='world '+W.seed;
 const li=(d)=>`<li>${d.name} <i>${d.latin}</i></li>`,uniq=a=>a.filter((d,i)=>a.findIndex(o=>o.name===d.name)===i);
 $('flora').innerHTML=uniq([...W.flora.map(f=>f.def),...W.low.map(l=>l.def)]).map(li).join('');
 $('fauna').innerHTML=uniq(W.groups.map(g=>g.sp.def)).map(li).join('');
 document.title=W.title+' · a painted world'}
function open(seed){W=makeWorld(seed,nextOpt);nextOpt={};store.set(String(W.seed));if(fromHash()!==W.seed)history.replaceState(null,'','#'+W.seed);
 paint.setWorld(W,now);setEye();words()}
const fresh=()=>1+Math.floor(Math.random()*999983);
/* opt may name a biome, a layout or a season to have in that world, for looking at one kind: PW.another(7,{biome:'reef',layout:'bank'}) */
let nextOpt={};
function another(seed,opt){if(!next){next=seed||fresh();nextOpt=opt||{}}}

let wake=0;
function awake(){document.body.classList.add('awake');clearTimeout(wake);wake=setTimeout(()=>{if(!$('who').classList.contains('open'))document.body.classList.remove('awake')},3200)}
addEventListener('mousemove',awake);addEventListener('touchstart',awake,{passive:true});
$('bnew').onclick=()=>another();
$('bwho').onclick=()=>{$('who').classList.toggle('open');awake()};
addEventListener('keydown',e=>{if(e.key==='n'||e.key==='N')another();else if(e.key==='w'||e.key==='W')$('bwho').click();else if(e.key==='r'||e.key==='R')$('bfps').click();else if(e.key===' '){eye.pause=!eye.pause;e.preventDefault()}else if(e.key==='f'||e.key==='F'){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>{})}});
addEventListener('hashchange',()=>{const n=fromHash();if(n&&W&&n!==W.seed)another(n)});
{const cv=paint.cv;let px=0,py=0;
 cv.addEventListener('pointerdown',e=>{eye.held=true;px=e.clientX;py=e.clientY;cv.setPointerCapture(e.pointerId);cv.classList.add('drag')});
 cv.addEventListener('pointermove',e=>{if(!eye.held)return;const k=cam.fov*Math.PI/180/innerHeight;eye.yawOff-=(e.clientX-px)*k;eye.pitchOff=clamp(eye.pitchOff+(e.clientY-py)*k,-.9,.9);px=e.clientX;py=e.clientY});
 const up=()=>{eye.held=false;eye.idle=0;cv.classList.remove('drag')};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up)}
addEventListener('resize',paint.resize);

/* THE FRAMES: thirty a second is enough for a slow picture, and leaves the machine to other work. Time is counted while the page is
   shown; a hidden page stands still. A machine with power to spare can be given sixty (the button, or R), which it keeps;
   ?fps=60 in the address asks for a rate for that visit alone. */
const FPSKEY='paintedworld.fps',fpsOf=v=>Math.min(120,Math.max(10,+v||30)),askFps=new URLSearchParams(location.search).get('fps');
let fps=fpsOf(askFps||(()=>{try{return localStorage.getItem(FPSKEY)}catch(e){return null}})()),STEP=1000/fps,acc=0,prev=0;
function setFps(v,keep=true){fps=fpsOf(v);STEP=1000/fps;acc=0;$('bfps').textContent=fps+' fps';if(keep)try{localStorage.setItem(FPSKEY,String(fps))}catch(e){}}
function frame(ms){requestAnimationFrame(frame);if(!prev)prev=ms;const el=Math.min(ms-prev,250);prev=ms;acc+=el;if(acc<STEP-1)return;const dt=Math.min(acc,100)/1000;acc=acc>STEP*3?0:acc-STEP;
 step(dt)}
function step(dt){now+=dt;
 /* another world: the canvas goes bare, the new world is laid on it */
 if(next){veil=Math.min(1,veil+dt/1.1);if(veil>=1){open(next);next=0}}else if(veil>0)veil=Math.max(0,veil-dt/1.6);
 paint.setVeil(veil*veil*(3-2*veil));
 place(dt,false);paint.render(now,dt)}
setFps(fps,false);$('bfps').onclick=()=>{setFps(fps>30?30:60);awake()};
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
/* for the console: PW.run(seconds) paints that much time at once, PW.drift(seconds) only moves the eye (for measuring it), PW.another(n) opens world n,
   PW.another(n,{biome,layout,season}) that world as another kind */
window.PW={census,herds,near,shot,portrait,look(x,y,z,yaw,pitch,fov){eye.fixed=true;cam.x=x;cam.y=y;cam.z=z;cam.yaw=yaw;cam.pitch=pitch;if(fov)cam.fov=fov},free(){eye.fixed=false;cam.fov=50},paint,eye,cam,get W(){return W},get now(){return now},another,run(sec,fps=15){for(let i=0;i<sec*fps;i++)step(1/fps)},drift(sec,fps=10){for(let i=0;i<sec*fps;i++)place(1/fps,false)}};
