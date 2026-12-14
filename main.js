// The window: which world is on the easel, the eye that drifts over it, and the few words that show while the mouse moves.
import {makeWorld,hAt,woodAt,HALF,HN,WS,SEA,TAU,clamp,lerp,smooth,mkRng} from './world.js';
import * as paint from './paint.js';
import './flora.js';
import {census} from './fauna.js';

const cam=paint.cam,KEY='paintedworld.seed';
let W=null,now=0,last=0,veil=1,next=0;   /* next: the number of the world that waits for the canvas to be bare */
const store={get(){try{return localStorage.getItem(KEY)}catch(e){return null}},set(v){try{localStorage.setItem(KEY,v)}catch(e){}}};
const fromHash=()=>{const n=parseInt(location.hash.slice(1),10);return n>0?n:0};

/* THE EYE. It goes round the land in a wide, wandering loop, low over the water and the fields, and looks across the land to a place
   that moves ahead of it. Everything it does is a slow sum of sines, so it never starts, stops or turns suddenly. Dragging turns the
   head; let go and it finds its way back. */
const eye={t:0,cx:0,cz:0,R0:140,R1:22,R2:12,p1:0,p2:0,p3:0,p4:0,dir:1,period:780,y:30,lookY:4,yawOff:0,pitchOff:0,held:false,idle:9,pause:false,vy:0,vl:0};
function ground(x,z){return Math.abs(x)<HALF&&Math.abs(z)<HALF?Math.max(hAt(W,x,z),SEA):SEA}
function setEye(){const R=mkRng(W.seed*77+5);let sx=0,sz=0,n=0,s2=0;const h=W.h,c=WS/(HN-1);
 for(let j=0;j<HN;j+=4)for(let i=0;i<HN;i+=4)if(h[j*HN+i]>SEA+.5){sx+=i*c-HALF;sz+=j*c-HALF;n++}
 eye.cx=n?sx/n:0;eye.cz=n?sz/n:0;
 for(let j=0;j<HN;j+=4)for(let i=0;i<HN;i+=4)if(h[j*HN+i]>SEA+.5)s2+=(i*c-HALF-eye.cx)**2+(j*c-HALF-eye.cz)**2;
 const rms=n?Math.sqrt(s2/n):100;
 eye.R0=clamp(rms*1.02+18,80,165);eye.R1=lerp(.1,.24,R())*eye.R0;eye.R2=lerp(.05,.12,R())*eye.R0;eye.p1=R()*TAU;eye.p2=R()*TAU;eye.p3=R()*TAU;eye.p4=R()*TAU;eye.dir=R()<.5?1:-1;eye.t=R()*eye.period;
 eye.yawOff=eye.pitchOff=0;place(0,true)}
function place(dt,first){const e=eye;if(e.fixed)return;if(!e.pause)e.t+=dt;
 const th=e.dir*e.t*TAU/e.period,R=e.R0+e.R1*Math.sin(2*th+e.p1)+e.R2*Math.sin(3*th+e.p2),x=e.cx+Math.cos(th)*R,z=e.cz+Math.sin(th)*R;
 /* how high: a slow rise and fall, and always clear of the ground round about */
 let g=SEA;for(let k=0;k<8;k++){const a=k*TAU/8;g=Math.max(g,ground(x+Math.cos(a)*10,z+Math.sin(a)*10),ground(x+Math.cos(a)*22,z+Math.sin(a)*22)-2)}
 /* and over the trees where a wood stands, here or close by */
 const B=W.biomeDef;let wd=0;for(let k=0;k<17;k++){const a=k*TAU/8,rr=k<8?14:k<16?27:0,px=x+Math.cos(a)*rr,pz=z+Math.sin(a)*rr;if(ground(px,pz)>SEA+.5)wd=Math.max(wd,smooth(B.woodAt-.05,B.woodAt+.06,woodAt(W,px,pz)))}
 wd*=Math.min(1,B.cover*1.5)*B.treeH*1.2;
 const want=g+wd+9+8*(.5+.5*Math.sin(th*2+e.p3))+6*(.5+.5*Math.sin(th*5+e.p4));
 /* where it looks: across the land, to a place that goes ahead of it on a smaller loop */
 const la=th+e.dir*(.95+.3*Math.sin(th*3+e.p4)),lr=e.R0*(.3+.14*Math.sin(th*2+e.p2)),lx=e.cx+Math.cos(la)*lr,lz=e.cz+Math.sin(la)*lr,ly=ground(lx,lz)+3;
 /* height and gaze follow as a damped spring, so that neither ever starts or stops at once: a step in the ground ahead becomes a slow swell */
 if(first){e.y=want;e.vy=0;e.lookY=ly;e.vl=0}
 else{const w=.5,h=Math.min(dt,.1);e.vy+=(w*w*(want-e.y)-2*w*e.vy)*h;e.y+=e.vy*h;e.vl+=(w*w*(ly-e.lookY)-2*w*e.vl)*h;e.lookY+=e.vl*h}
 cam.x=x;cam.z=z;cam.y=e.y;
 const dx=lx-x,dz=lz-z,dy=e.lookY-e.y;
 /* the head: turned by hand, and from five seconds after the hand lets go it finds its way back */
 if(!e.held){e.idle+=dt;const b=smooth(5,9,e.idle)*dt*.25;e.yawOff-=e.yawOff*b;e.pitchOff-=e.pitchOff*b}
 cam.yaw=Math.atan2(dx,-dz)+e.yawOff;cam.pitch=clamp(Math.atan2(dy,Math.hypot(dx,dz))+e.pitchOff,-1.2,.9)}

/* THE WORDS */
const $=id=>document.getElementById(id);
function words(){$('title').textContent=W.title;$('sub').textContent=W.sub+' · '+W.where;$('seed').textContent='world '+W.seed;
 const li=(d)=>`<li>${d.name} <i>${d.latin}</i></li>`,uniq=a=>a.filter((d,i)=>a.findIndex(o=>o.name===d.name)===i);
 $('flora').innerHTML=uniq([...W.flora.map(f=>f.def),...W.low.map(l=>l.def)]).map(li).join('');
 $('fauna').innerHTML=uniq(W.groups.map(g=>g.sp.def)).map(li).join('');
 document.title=W.title+' · a painted world'}
function open(seed){W=makeWorld(seed);store.set(String(W.seed));if(fromHash()!==W.seed)history.replaceState(null,'','#'+W.seed);
 paint.setWorld(W,now);setEye();words()}
const fresh=()=>1+Math.floor(Math.random()*999983);
function another(seed){if(!next)next=seed||fresh()}

let wake=0;
function awake(){document.body.classList.add('awake');clearTimeout(wake);wake=setTimeout(()=>{if(!$('who').classList.contains('open'))document.body.classList.remove('awake')},3200)}
addEventListener('mousemove',awake);addEventListener('touchstart',awake,{passive:true});
$('bnew').onclick=()=>another();
$('bwho').onclick=()=>{$('who').classList.toggle('open');awake()};
addEventListener('keydown',e=>{if(e.key==='n'||e.key==='N')another();else if(e.key==='w'||e.key==='W')$('bwho').click();else if(e.key===' '){eye.pause=!eye.pause;e.preventDefault()}else if(e.key==='f'||e.key==='F'){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>{})}});
addEventListener('hashchange',()=>{const n=fromHash();if(n&&W&&n!==W.seed)another(n)});
{const cv=paint.cv;let px=0,py=0;
 cv.addEventListener('pointerdown',e=>{eye.held=true;px=e.clientX;py=e.clientY;cv.setPointerCapture(e.pointerId);cv.classList.add('drag')});
 cv.addEventListener('pointermove',e=>{if(!eye.held)return;const k=cam.fov*Math.PI/180/innerHeight;eye.yawOff-=(e.clientX-px)*k;eye.pitchOff=clamp(eye.pitchOff+(e.clientY-py)*k,-.9,.9);px=e.clientX;py=e.clientY});
 const up=()=>{eye.held=false;eye.idle=0;cv.classList.remove('drag')};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up)}
addEventListener('resize',paint.resize);

/* THE FRAMES: thirty a second is enough for a slow picture, and leaves the machine to other work. Time is counted while the page is
   shown; a hidden page stands still. */
const STEP=1000/30;let acc=0,prev=0;
function frame(ms){requestAnimationFrame(frame);if(!prev)prev=ms;const el=Math.min(ms-prev,250);prev=ms;acc+=el;if(acc<STEP-1)return;const dt=Math.min(acc,100)/1000;acc=acc>STEP*3?0:acc-STEP;
 step(dt)}
function step(dt){now+=dt;
 /* another world: the canvas goes bare, the new world is laid on it */
 if(next){veil=Math.min(1,veil+dt/1.1);if(veil>=1){open(next);next=0}}else if(veil>0)veil=Math.max(0,veil-dt/1.6);
 paint.setVeil(veil*veil*(3-2*veil));
 place(dt,false);paint.render(now,dt)}
try{paint.resize();next=fromHash()||parseInt(store.get(),10)||fresh();requestAnimationFrame(frame)}
catch(e){console.error(e);$('err').style.display='flex'}
/* for the console: PW.run(seconds) paints that much time at once, PW.another(n) opens world n */
window.PW={census,look(x,y,z,yaw,pitch,fov){eye.fixed=true;cam.x=x;cam.y=y;cam.z=z;cam.yaw=yaw;cam.pitch=pitch;if(fov)cam.fov=fov},free(){eye.fixed=false;cam.fov=50},paint,eye,cam,get W(){return W},get now(){return now},another,run(sec,fps=15){for(let i=0;i<sec*fps;i++)step(1/fps)}};
