// First Life, the play: camera, clock, saving and the interface. sim.js is the world, paint.js paints it.
import {TOTAL,TAU,rcx,rcz,hAt,clamp,NR,saveSim,newSim,loadSim,evMeteor,evVolcano,evSolar,GYR,CHEMN,ERAS,CHEM,KN,placeName,I,simTick} from './sim.js';
import {cv,cam,cF,cR,camBasis,vis,setWorld,sync,render,startFx,resize,setDetail,rework,actors,debug} from './paint.js';
const $=id=>document.getElementById(id);
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const SAVE='firstlife.game.v1';
let P={seed:10000+Math.floor(Math.random()*90000),warm:.5,ocean:.5,geo:.5,tide:.5,nature:true,dur:480};
let S=null,mode='setup',paused=false,speed=1,tickAcc=0,clock=300+Math.random()*90,lastT=performance.now(),lastSync=-9,lastHud=0,lastSave=0,frameNo=0;
const rate=()=>TOTAL/(P.dur*60);

/* ---------- camera ---------- */
const keys=new Set(),drift={on:!reduced,fx:0,fy:0,fz:0,ang:Math.random()*TAU,rad:70,h:30,next:0,manual:-99};
function focusOn(k,time,dive){
 const x=rcx(k),z=rcz(k),g=hAt(S.W,x,z),sea=S.sea;drift.fx=x;drift.fz=z;
 if(dive===undefined)dive=g<sea-6&&Math.random()<.55;
 if(dive&&g<sea-4){drift.fy=g+(sea-g)*.35;drift.h=clamp(g+(sea-g)*.55,g+2.5,sea-1.2);drift.rad=20+Math.random()*14}
 else{drift.fy=Math.max(g,sea)+1;drift.h=Math.max(g,sea)+8+Math.random()*16;drift.rad=42+Math.random()*40}
 drift.next=time+36+Math.random()*30}
function pickFocus(time){
 let best=-1,bk=0;
 for(let i=0;i<28;i++){const k=Math.random()*NR|0;let sc=Math.random()*.8;
  if(S.alive)for(const s of S.sp){const p=s.pop[k];if(p>.5){const v=vis(s);sc+=Math.min(1.5,p/15)*(v.sess||(v.mv&&v.mv[0]>=1)?1:.3)}}
  else sc+=S.org[k]/(S.orgMax+.05)*3+S.vent[k]*1.5+Math.exp(-S.e[k]*S.e[k]/40);
  if(Math.hypot(rcx(k),rcz(k))>205)sc*=.35;if(sc>best){best=sc;bk=k}}
 focusOn(bk,time)}
function steer(dt,time){
 const manual=time-drift.manual<22;let want=0;
 if(drift.on&&!manual&&mode!=='x'){
  if(time>drift.next)pickFocus(time);
  drift.ang+=dt*.03;const tx=drift.fx+Math.cos(drift.ang)*drift.rad,tz=drift.fz+Math.sin(drift.ang)*drift.rad,k=1-Math.exp(-dt*.22);
  let hh=drift.h;if(drift.h>S.sea){hh=Math.max(hh,hAt(S.W,tx,tz)+5);for(let i=1;i<4;i++){const f=i/4;hh=Math.max(hh,Math.min(150,(hAt(S.W,tx+(drift.fx-tx)*f,tz+(drift.fz-tz)*f)+2-drift.fy*f)/(1-f)))}}
  cam.x+=(tx-cam.x)*k;cam.z+=(tz-cam.z)*k;cam.y+=(hh-cam.y)*(1-Math.exp(-dt*.5));want=hh-S.sea;
  const dx=drift.fx-cam.x,dy=drift.fy-cam.y,dz=drift.fz-cam.z,d=Math.hypot(dx,dz)||1,ty=Math.atan2(dx,-dz),tp=clamp(Math.atan2(dy,d),-1.2,1.2),k2=1-Math.exp(-dt*.5);
  let da=ty-cam.yaw;da=((da+Math.PI)%TAU+TAU)%TAU-Math.PI;cam.yaw+=da*k2;cam.pitch+=(tp-cam.pitch)*k2;cam.vx=cam.vy=cam.vz=0}
 else{
  let f=0,r=0,u=0;if(keys.has('w')||keys.has('arrowup'))f++;if(keys.has('s')||keys.has('arrowdown'))f--;if(keys.has('d'))r++;if(keys.has('a'))r--;if(keys.has('e'))u++;if(keys.has('q'))u--;
  if(keys.has('arrowleft'))cam.yaw-=dt*1.2;if(keys.has('arrowright'))cam.yaw+=dt*1.2;
  const sp=(keys.has('shift')?52:17)*(cam.y<S.sea?.7:1),k=Math.min(1,dt*5);
  cam.vx+=((cF[0]*f+cR[0]*r)*sp-cam.vx)*k;cam.vy+=((cF[1]*f+u)*sp-cam.vy)*k;cam.vz+=((cF[2]*f+cR[2]*r)*sp-cam.vz)*k;
  cam.x+=cam.vx*dt;cam.y+=cam.vy*dt;cam.z+=cam.vz*dt;want=cam.vy}
 cam.x=clamp(cam.x,-236,236);cam.z=clamp(cam.z,-236,236);cam.pitch=clamp(cam.pitch,-1.45,1.45);
 const g=hAt(S.W,cam.x,cam.z)+1.3;if(cam.y<g)cam.y=g;if(cam.y>190)cam.y=190;
 if(Math.abs(cam.y-S.sea)<.35)cam.y=S.sea+((Math.abs(want)>.3?want<0:cam.y<S.sea)?-.35:.35)}
function touchCam(){drift.manual=clock;$('help').classList.add('off')}
const ptrs=new Map();let pinch=0;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,[e.clientX,e.clientY,0]);cv.classList.add('drag');pinch=0});
cv.addEventListener('pointermove',e=>{const p=ptrs.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;p[2]+=Math.hypot(dx,dy);if(p[2]<5&&ptrs.size<2)return;touchCam();
 if(ptrs.size>=2){const a=[...ptrs.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);if(pinch){const m=(d-pinch)*.25;cam.x+=cF[0]*m;cam.y+=cF[1]*m;cam.z+=cF[2]*m}pinch=d}
 else{cam.yaw-=dx*.004;cam.pitch+=dy*.004}});
/* a click that did not drag: the painter works that place over again */
const ptrUp=e=>{const p=ptrs.get(e.pointerId);if(p&&p[2]<5&&ptrs.size===1&&e.type==='pointerup')rework(e.clientX,e.clientY);ptrs.delete(e.pointerId);pinch=0;if(!ptrs.size)cv.classList.remove('drag')};
cv.addEventListener('pointerup',ptrUp);cv.addEventListener('pointercancel',ptrUp);
cv.addEventListener('wheel',e=>{e.preventDefault();touchCam();const m=-e.deltaY*.06;cam.vx+=cF[0]*m;cam.vy+=cF[1]*m;cam.vz+=cF[2]*m},{passive:false});
function aimPoint(){for(let t=3;t<520;t+=2){const x=cam.x+cF[0]*t,y=cam.y+cF[1]*t,z=cam.z+cF[2]*t;if(Math.abs(x)>232||Math.abs(z)>232)break;if(y<Math.max(hAt(S.W,x,z),cam.y>S.sea?S.sea:-1e9))return[x,z]}return null}

/* ---------- worlds ---------- */
function worldChanged(){setWorld(S,clock);lastSync=-9;shownEra=-2;shownNews=-1;logN=-1;markN=-1}
function save(){if(mode!=='run')return;try{localStorage.setItem(SAVE,JSON.stringify({sim:saveSim(S),wall:Date.now(),paused,acc:tickAcc,speed}))}catch(e){}}
function readSave(){try{const o=JSON.parse(localStorage.getItem(SAVE)||'null');return o&&o.sim&&o.sim.v===1?o:null}catch(e){return null}}
function setPaused(v){paused=v;$('play').textContent=v?'Play':'Pause'}
function begin(){S=newSim(Object.assign({},P));worldChanged();enter();tickAcc=0;setPaused(false);save()}
function resume(o){S=loadSim(o.sim);P=Object.assign({},S.P);worldChanged();enter();speed=o.speed||1;$('speed').value=String(speed);setPaused(!!o.paused);
 tickAcc=(o.acc||0)+(o.paused?0:Math.min(TOTAL,Math.max(0,(Date.now()-o.wall)/1000)*rate()))}
function enter(){mode='run';$('setup').hidden=true;$('hud').hidden=false;$('seedno').textContent=S.P.seed;drift.manual=-99;drift.next=0;lastSave=performance.now();
 setTimeout(()=>$('help').classList.add('off'),16000)}
function toSetup(){save();mode='setup';$('setup').hidden=false;$('hud').hidden=true;$('side').hidden=true;$('btnNotes').setAttribute('aria-pressed','false');showSave();preview()}
function showSave(){const o=readSave(),b=$('cont');b.hidden=!o;if(o)b.textContent=`Continue world No. ${o.sim.P.seed} (${yearsText(o.sim.tick)})`}
let pvT=0;
function preview(){clearTimeout(pvT);pvT=setTimeout(()=>{if(mode!=='setup')return;S=newSim(Object.assign({},P));worldChanged();drift.next=0;drift.manual=-99},90)}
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
  const v=S.W.volc[bi];if(drift.on){drift.fx=v.x;drift.fz=v.z;drift.fy=hAt(S.W,v.x,v.z);drift.h=drift.fy+14;drift.rad=95;drift.next=clock+40;drift.manual=-99}}
 else evSolar(S,.2+.8*Math.pow(R(),1.2),true);
 for(const id of['evMeteor','evVolcano','evSolar'])$(id).disabled=true;setTimeout(()=>{for(const id of['evMeteor','evVolcano','evSolar'])$(id).disabled=false},3500);save()}
$('evMeteor').addEventListener('click',()=>trigger('meteor'));$('evVolcano').addEventListener('click',()=>trigger('volcano'));$('evSolar').addEventListener('click',()=>trigger('solar'));

/* ---------- interface ---------- */
function yearsText(t){const y=t/TOTAL*GYR*1e9;return y<5e5?'Year zero':y<1e9?Math.round(y/1e6)+' million years':(y/1e9).toFixed(2)+' billion years'}
let shownEra=-2,shownNews=-1,logN=-1,markN=-1,newsT=0,tab='life',treeT=0;
function updateHud(now){
 $('clock').textContent=yearsText(S.tick);
 const key=S.era*10+(S.alive||S.era>0?9:S.chem);
 if(key!==shownEra){const first=shownEra<0;shownEra=key;const L=$('legend'),put=()=>{$('num').textContent=S.era+1;const pre=S.era===0||!S.alive&&S.era<1;
   $('name').textContent=S.era===0?CHEMN[Math.min(5,S.chem)]:ERAS[S.era][0];$('cap').textContent=S.era===0?CHEM[Math.min(5,S.chem)]:ERAS[S.era][1];L.classList.remove('swap')};
  if(first)put();else{L.classList.add('swap');setTimeout(put,520)}}
 if(S.news!==shownNews){const first=shownNews<0;shownNews=S.news;const l=S.log[S.log.length-1];if(l&&!first&&l.c!=='era'){$('news').textContent=l.s;$('news').classList.add('on');newsT=now+15000}}
 if(newsT&&now>newsT){$('news').classList.remove('on');newsT=0}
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
 drift.on=true;$('btnDrift').setAttribute('aria-pressed','true');drift.manual=-99;focusOn(s.kmax|0,clock,!(s.inn&I.LAND)&&s.kind!=='bird');drift.rad=Math.min(drift.rad,30)});
function setTab(t){tab=t;for(const[k,b,p]of[['life','tLife','pLife'],['log','tLog','pLog'],['tree','tTree','pTree']]){$(b).setAttribute('aria-selected',k===t);$(p).hidden=k!==t}$('side').classList.toggle('wide',t==='tree');logN=-1;treeT=0;lastHud=0}
$('tLife').addEventListener('click',()=>setTab('life'));$('tLog').addEventListener('click',()=>setTab('log'));$('tTree').addEventListener('click',()=>setTab('tree'));
function toggleNotes(){const s=$('side');s.hidden=!s.hidden;$('btnNotes').setAttribute('aria-pressed',!s.hidden);lastHud=0;logN=-1;treeT=0}
$('btnNotes').addEventListener('click',toggleNotes);$('sideX').addEventListener('click',toggleNotes);
function toggleDrift(){drift.on=!drift.on;drift.manual=-99;$('btnDrift').setAttribute('aria-pressed',drift.on)}
$('btnDrift').addEventListener('click',toggleDrift);$('btnDrift').setAttribute('aria-pressed',drift.on);
$('play').addEventListener('click',()=>{setPaused(!paused);save()});
$('speed').addEventListener('change',e=>{speed=+e.target.value});
$('detail').addEventListener('change',e=>setDetail(+e.target.value));
window.addEventListener('keydown',e=>{
 const tg=e.target.tagName;if(tg==='INPUT'||tg==='SELECT'||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();
 if(['w','a','s','d','q','e','shift','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){keys.add(k);touchCam();if(k.startsWith('arrow'))e.preventDefault();return}
 if(mode!=='run')return;
 if(k===' '&&tg!=='BUTTON'){e.preventDefault();setPaused(!paused)}else if(k==='1')trigger('meteor');else if(k==='2')trigger('volcano');else if(k==='3')trigger('solar');
 else if(k==='n')toggleNotes();else if(k==='f')toggleDrift();else if(k==='h')document.body.classList.toggle('bare')});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
window.addEventListener('blur',()=>keys.clear());
window.addEventListener('resize',resize);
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
function frame(now){
 requestAnimationFrame(frame);
 const real=Math.max(0,(now-lastT)/1000);lastT=now;const dt=Math.min(real,.05);clock+=dt;
 if(mode==='run'&&!paused){
  tickAcc=Math.min(tickAcc+real*rate()*speed,TOTAL);const big=tickAcc>40,t0=performance.now(),budget=big?clamp(real*400,24,220):6;
  while(tickAcc>=1&&performance.now()-t0<budget){simTick(S);tickAcc--}

  if(S.fx.length){for(const e of S.fx)if(!big||e.t==='life')startFx(e);S.fx.length=0}}
 else if(S.fx.length){for(const e of S.fx)startFx(e);S.fx.length=0}
 $('catch').hidden=mode!=='run'||paused||tickAcc<300;
 steer(dt,clock);
 if(clock-lastSync>1.1){sync(clock);lastSync=clock}
 frameNo++;render(clock,dt);
 if(mode==='run'){if(now-lastHud>300){lastHud=now;updateHud(now)}if(now-lastSave>20000){lastSave=now;save()}}}

$('pSeed').value=P.seed;forecast();resize();showSave();
S=newSim(Object.assign({},P));worldChanged();camBasis();
/* From the console: FL.S the world, FL.tick(n), FL.warp(sec), FL.look(x,y,z,tx,ty,tz), FL.bench(n) milliseconds a frame,
   FL.probe(n,x,y,w,h,move) a flicker score for a patch (x, y as fractions from the lower left, w, h in pixels; move=true lets
   the camera drift meanwhile), FL.counts() the strokes. */
window.FL={get clock(){return clock},set clock(v){clock=v},warp:sec=>{for(let t=0;t<sec;t+=.05){clock+=.05;steer(.05,clock);if(clock-lastSync>1.1){sync(clock);lastSync=clock}render(clock,.05)}},
 look:(x,y,z,tx,ty,tz)=>{drift.on=false;drift.manual=clock;cam.x=x;cam.y=y;cam.z=z;const dx=tx-x,dy=ty-y,dz=tz-z;cam.yaw=Math.atan2(dx,-dz);cam.pitch=Math.atan2(dy,Math.hypot(dx,dz))},focusOn,hAt:(x,z)=>hAt(S.W,x,z),
 bench:(n=60)=>debug.bench(n,clock),probe:(n,x,y,w,h,move)=>debug.probe(n,x,y,w,h,clock,move?()=>{clock+=1/60;steer(1/60,clock);return clock}:null),counts:debug.counts,paint:debug,rework,frames:()=>frameNo,get S(){return S},cam,drift,trigger,get actors(){return actors},tick:n=>{for(let i=0;i<n;i++)simTick(S)},set speed(v){speed=v}};
requestAnimationFrame(frame);
