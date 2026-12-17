// The crossing: what happens at the ford of a world that has one (W.scene, world.js). A horde: more than a thousand wildebeest come over the plain in a
// broad column that has no end, mass on the bluff over the river, and pour down the gully they have worn in it, at a gallop, body to body; they plunge in,
// swim over in one dark stream that the river carries down, climb the steeper gully of the far bank and go on over the plain. The stream breaks off only
// when the bluff has emptied, and begins again as soon as it has filled. Those that have gone come again from where the column comes from.
// Crocodiles lie in the river: when the herd swims they close in under water, lunge, and now and then one takes an animal and drags it under.
// Here is who does what and when; how a wildebeest gallops and is painted is in beasts.js, a crocodile in crocs.js. Nothing here changes the world.
import {TAU,SEA,clamp,lerp,smooth,mix3,mul} from '../world/world.js';
import {put,lie} from '../paint/brush.js';
import {H,nrm,lit,shadeAt,groundAlb,SUNH,LIGHT,cam} from '../paint/paint.js';
import {amble,travel} from './beasts.js';
import {drift,snout} from './crocs.js';

const rnd=Math.random,UPN=[0,1,0],DS=2,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const cap=c=>{const m=Math.max(c[0],c[1],c[2]);if(m>1.2){const k=1.2/m;c[0]*=k;c[1]*=k;c[2]*=k}return c};
/* what an animal of the herd is doing (a.md): it comes, it waits on the bank, it crosses, it goes, a crocodile has it */
const COME=0,WAIT=1,CROSS=2,GO=3,HELD=4;
/* the paces, in metres a second, for an animal 1.35 high at the shoulder (others by the root of their height): the column on the march (a herd on its way goes
   at a brisk walk that breaks into a jog), hurrying when the herd ahead is going over, the gallop down the bank, through the shallows, swimming, and out again */
const WALK=2.1,HURRY=3.4,RUN=9.5,SPLASH=5,SWIM=1.9,OUT=8.5,POUR=12;   /* POUR: how many leave the bluff in a second */
let X=null;
export const scene=()=>X;

/* THE WAY, from the six places the world gives: its corners rounded, and a place on it every two metres. P is a place at s metres along it (into AT: x, z, and which way it runs) */
function way(pts){let P=pts.map(p=>[p[0],p[1]]);
 for(let it=0;it<3;it++){const Q=[P[0]];for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];Q.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}Q.push(P[P.length-1]);P=Q}
 const xs=[P[0][0]],zs=[P[0][1]];let need=DS;
 for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);let t=need;while(t<=l){xs.push(lerp(a[0],b[0],t/l));zs.push(lerp(a[1],b[1],t/l));t+=DS}need=t-l}
 return{x:Float64Array.from(xs),z:Float64Array.from(zs),n:xs.length,len:(xs.length-1)*DS}}
const AT=[0,0,1,0];
function at(s){const p=X.way,f=clamp(s/DS,0,p.n-1.001),i=f|0,u=f-i,dx=p.x[i+1]-p.x[i],dz=p.z[i+1]-p.z[i],l=Math.hypot(dx,dz)||1;AT[0]=p.x[i]+dx*u;AT[1]=p.z[i]+dz*u;AT[2]=dx/l;AT[3]=dz/l;return AT}
const sOf=(x,z)=>{const p=X.way;let b=0,bd=1e9;for(let i=0;i<p.n;i++){const d=(p.x[i]-x)**2+(p.z[i]-z)**2;if(d<bd){bd=d;b=i}}return b*DS};
/* how wide the herd goes, to each side of the way: a column on the plain, the whole of the bank where it gathers, a funnel into the water, a stream in the river, a fan up the far bank */
function wide(s){const x=X;return s<x.s0-30?6.5:s<x.s0-5?lerp(6.5,22,smooth(x.s0-30,x.s0-5,s)):s<x.s0+16?lerp(22,8,smooth(x.s0-5,x.s0+16,s)):s<x.sA?8:s<x.sA+7?lerp(8,6,smooth(x.sA,x.sA+7,s)):s<x.sB?6:s<x.s1+12?lerp(6,6.5,smooth(x.sB,x.s1,s)):lerp(6.5,7,smooth(x.s1+12,x.s1+60,s))}
/* where an animal is on the way (a.s1) and how far to its side (a.lt), from where it stands */
function along(a){at(a.s1);const ex=a.x-AT[0],ez=a.z-AT[1];a.s1=clamp(a.s1+ex*AT[2]+ez*AT[3],0,X.way.len);a.lt=ez*AT[2]-ex*AT[3]}
const depth=(x,z)=>SEA-H(x,z);

/* THE HERD OPENS. list: every animal of the kinds that cross, with its kind. As the world opens most of the herd stands on the bank already, the column is on its way to
   it, and some have gone over before and are walking away. R: the dice of the animals (fauna.js) */
export function open(w,groups,R){const sc=w.scene;X=null;if(!sc||sc.kind!=='crossing')return null;
 const x=X={w,sc,way:way(sc.pts),list:[],crocs:null,run:0,t:0,wait:14+R()*8,runT:0,born:null,dust:[],spray:[],foam:[],swim:[],buck:[],n:0,took:0,tried:0,runs:0};
 x.s0=sOf(sc.pts[1][0],sc.pts[1][1]);x.sA=sOf(sc.pts[2][0],sc.pts[2][1]);x.sB=sOf(sc.pts[3][0],sc.pts[3][1]);x.s1=sOf(sc.pts[4][0],sc.pts[4][1]);
 for(let i=0;i<Math.ceil(x.way.len/3)+2;i++)x.buck.push([]);
 /* the ground where it gathers: behind the water's edge, as a group that ambles there (amble in beasts.js asks for one) */
 const u=sc.u;x.stage={x:sc.pts[2][0]-u[0]*50,z:sc.pts[2][1]-u[1]*50,rad:32,list:[]};   /* on the bluff, behind the head of the gully */
 x.fit=(d,px,pz)=>{const ex=px-sc.pts[2][0],ez=pz-sc.pts[2][1],f=ex*u[0]+ez*u[1];return f<-.6&&f>-84&&Math.abs(ez*u[0]-ex*u[1])<(f<-25?34:9)&&H(px,pz)>SEA+.12};
 for(const G of groups){if(G.g.cross===2){x.crocs=G;continue}if(G.g.cross!==1)continue;const d=G.d;
  for(const a of G.list){const q=R();a.vw=lerp(.9,1.12,R())*Math.sqrt(d.size*a.s/1.35);a.ln=R()*2-1;a.op=1;a.dl=0;a.pan=0;a.wet=0;a.fl=undefined;a.hu=0;a.v=a.v1=a.w=0;
   if(q<.4){a.md=WAIT;let ok=false;for(let k=0;k<30&&!ok;k++){const an=R()*TAU,rr=Math.sqrt(R())*x.stage.rad;a.x=x.stage.x+Math.cos(an)*rr;a.z=x.stage.z+Math.sin(an)*rr;ok=x.fit(d,a.x,a.z)}
    a.h=Math.atan2(u[1],u[0])+(R()-.5)*1.6;a.s1=sOf(a.x,a.z);x.stage.list.push(a)}
   else{const come=q<.74;a.md=come?COME:GO;a.s1=come?lerp(6,x.s0-6,R()):lerp(x.s1+25,x.way.len-4,R());at(a.s1);const l=a.ln*wide(a.s1);a.x=AT[0]-AT[3]*l;a.z=AT[1]+AT[2]*l;a.h=Math.atan2(AT[3],AT[2]);a.st=1;a.gz=0;a.g=0}
   a.y=H(a.x,a.z);a.lt=0;x.list.push({a,d,G})}}
 x.n=x.list.length;
 /* the crocodiles: each has its place in the deep water, up or down the river from where the herd swims */
 if(x.crocs){const G=x.crocs,f=sc.flow,mx=sc.x,mz=sc.z;let i=0;
  for(const c of G.list){const side=i%2?1:-1,off=side*lerp(9,24,R()),acr=(R()-.5)*sc.wide*.45;let px=mx+f[0]*off+u[0]*acr,pz=mz+f[1]*off+u[1]*acr;
   for(let k=0;k<8&&depth(px,pz)<1.6;k++){px=lerp(px,mx+f[0]*off,.35);pz=lerp(pz,mz+f[1]*off,.35)}
   Object.assign(c,{x:px,z:pz,hx:px,hz:pz,y:SEA,h:Math.atan2(-u[1],-u[0])+(R()-.5)*1.2,v:0,w:0,tv:0,th:0,sub:.3,tsub:.3,up:0,tup:0,jaw:0,tjaw:0,wv:R()*TAU,amp:.25,md:0,cd:8+R()*14,t:0,tg:null,s:lerp(.8,1.12,R()),ph:R()*TAU});c.th=c.h;i++}}
 return x}

/* THE HERD MOVES, each frame */
export function move(dt,time){const x=X;if(!x||dt<=0)return;const sc=x.sc,B=x.buck,L=x.list,tf=.4663/Math.tan(cam.fov*Math.PI/360);if(x.born===null)x.born=time;
 for(const b of B)b.length=0;for(const e of L){const a=e.a;if(a.md!==HELD)along(a);B[Math.min(B.length-1,a.s1/3|0)].push(a)}
 /* WHEN IT GOES. The herd waits until enough stand on the bank and a while has passed; then the one nearest the water goes, and each of the others as the wave
    reaches it from there, and all that come while it pours go straight down. A few of those on the bluff do not dare this time (a.dl past counting) and
    stand there until the next: the bluff is never bare. It stops when all that would go have gone: those that come after that stand and gather again */
 let nw=0,near=0,ready=0,lead=null,ls=-1;for(const e of L){const a=e.a;if(a.md===WAIT){nw++;if(a.dl<1e8)ready++;if(a.s1>ls){ls=a.s1;lead=a}}if(a.md===CROSS&&a.s1<x.sA+2)near++}
 x.t+=dt;
 if(!x.run){if(time-x.born>10&&x.t>x.wait&&nw>=x.n*.27&&lead){x.run=1;x.runT=0;x.runs++;const Q=[];for(const e of L){const a=e.a;if(a.md===WAIT){if(a!==lead&&rnd()<.13)a.dl=1e9;else{a.dl=Math.hypot(a.x-lead.x,a.z-lead.z);Q.push(a)}}}
   /* the nearest first, some nine a second: the gully takes no more, and the bluff empties over the better part of a minute, not all at once */
   Q.sort((p,q)=>p.dl-q.dl);Q.forEach((a,i)=>a.dl=i/POUR+rnd()*1.5)}}
 else{x.runT+=dt;if(x.runT>20&&ready<6){x.run=0;x.t=0;x.wait=8+rnd()*8}}
 x.swim.length=0;
 for(const e of L){const a=e.a,d=e.d,S=d.size*a.s,k=a.vw,small=S/Math.max(Math.hypot(a.x-cam.x,a.y-cam.y,a.z-cam.z),1)*tf<.018;let want=0,acc=.7,up=0;
  if(a.md===WAIT){a.dl-=dt;if(x.run&&a.dl<=0){a.md=CROSS;a.ln=clamp(a.lt/wide(a.s1),-1,1);const i=x.stage.list.indexOf(a);if(i>=0)x.stage.list.splice(i,1)}
   else{if(!small||a.st||!a.ft)amble(x.stage,a,d,dt,x.fit,null);continue}}   /* one that stands small and still is left as it stands */
  if(a.md===HELD){held(a,d,dt);continue}
  const dep=depth(a.x,a.z);
  if(a.md===COME){want=(x.run&&a.s1>x.s0-45?HURRY:WALK)*k;
   if(a.s1>x.s0-22-a.sd*40){if(x.run){a.md=CROSS}else{a.md=WAIT;a.dl=0;x.stage.list.push(a);a.st=0;a.t=0;a.cr=0;a.gz=rnd()<.2?1:0;
     /* it goes on to a free place on the bank, the nearer the water the better */
     for(let t=0;t<10;t++){const an=rnd()*TAU,rr=Math.sqrt(rnd())*x.stage.rad,px=x.stage.x+sc.u[0]*(14-t*2)+Math.cos(an)*rr,pz=x.stage.z+sc.u[1]*(14-t*2)+Math.sin(an)*rr;
      if(x.fit(d,px,pz)&&!x.stage.list.some(b=>b!==a&&Math.hypot((b.st?b.tx:b.x)-px,(b.st?b.tz:b.z)-pz)<d.len*S*1.2)){a.tx=px;a.tz=pz;a.st=1;break}}
     continue}}}
  if(a.md===CROSS){a.fl=SEA-.84*S;const wet=dep>.04;if(wet)a.wet=1;
   if(a.s1<x.sA+1&&!wet)want=RUN*k;else if(wet){want=(dep<.45*S?lerp(RUN*.8,SPLASH,dep/(.45*S)):dep<.8*S?lerp(SPLASH,SWIM,smooth(.45*S,.8*S,dep)):SWIM)*k;up=smooth(.5*S,.8*S,dep);acc=1.6;
    if(dep>.75*S){x.swim.push(e);const dr=(sc.speed||1)*.28*dt;a.x+=sc.flow[0]*dr;a.z+=sc.flow[1]*dr}}
   else{want=lerp(OUT,WALK,smooth(x.sB+45,x.sB+110,a.s1))*k;if(a.s1>x.sB+12)a.fl=undefined;if(a.s1>x.sB+112)a.md=GO}
   if(a.pan>0){a.pan-=dt;want*=1.55;acc=2.2}
   splash(a,d,S,dep,dt,time)}
  else if(a.md===GO){want=WALK*k;if(a.s1>=x.way.len-1){again(a);continue}}
  /* not into the one ahead of it: on land it holds back, and may stand. In the water none stands and waits: it swims on, close behind, and makes for the open
     water beside the one that is in its way (they stood still in knots in mid-river, each behind another, and the river carried the knots off: the owner, 2026-12-16) */
  {const b0=a.s1/3|0,Lb=d.len*S,gap=Lb*1.15+a.v*.28;let near=1e9,nv=0,nl=0;
   for(let bi=b0;bi<=Math.min(B.length-1,b0+2+(gap/3|0));bi++)for(const b of B[bi]){if(b===a||b.md===HELD||b.md===WAIT)continue;const ds=b.s1-a.s1;if(ds<=0||ds>gap||Math.abs(b.lt-a.lt)>.75)continue;if(ds<near){near=ds;nv=b.v||0;nl=b.lt}}
   if(near<1e8){const lim=Math.max(0,nv+(near-Lb*.9)*2.2),wet=a.md===CROSS&&dep>.04;
    if(lim<want&&a.md===CROSS){const sd=a.lt>nl?1:a.lt<nl?-1:a.sd<.5?1:-1;a.ln=clamp(a.ln+sd*dt*.9/wide(a.s1),-1,1)}
    want=Math.min(want,wet?Math.max(lim,want*.7):lim)}}
  const look=4+a.v*.9;at(a.s1+look);const l=a.ln*wide(a.s1+look);
  go(a,d,S,dt,AT[0]-AT[3]*l,AT[1]+AT[2]*l,want,acc,up,small);
  a.op=smooth(0,26,a.s1)*smooth(x.way.len,x.way.len-30,a.s1);
  /* dust under a galloping herd, on dry ground */
  if(a.v>3.5&&dep<-.1&&x.dust.length<420&&rnd()<dt*a.v*.07)puff(a,S,time)}
 hunt(dt,time);
 /* WHERE IT HAPPENS NOW, for the eye that looks closer (herds in fauna.js): where a crocodile strikes; else among those that swim; else where they plunge in;
    else the crowd on the bank. It goes from the one to the next softly */
 {let tx,tz;const kc=x.crocs&&x.crocs.list.find(c=>c.md===2||c.md===3&&c.t<6);
  if(kc){tx=kc.x;tz=kc.z}
  else if(x.swim.length>6){tx=tz=0;for(const e of x.swim){tx+=e.a.x;tz+=e.a.z}tx/=x.swim.length;tz/=x.swim.length}
  else if(x.run&&x.runT<14){tx=sc.pts[2][0];tz=sc.pts[2][1]}
  else{tx=x.stage.x+sc.u[0]*10;tz=x.stage.z+sc.u[1]*10}
  /* no faster than half a metre a second (the eye may be as near as 14 m: that is 2 degrees a second), and its pace eased: the herd may run, the eye that follows it may not */
  if(x.fx===undefined){x.fx=tx;x.fz=tz;x.fvx=x.fvz=0}const ex=tx-x.fx,ez=tz-x.fz,dd=Math.hypot(ex,ez)||1,sp=Math.min(.5,dd/6),k=Math.min(1,dt*.5);
  x.fvx+=(ex/dd*sp-x.fvx)*k;x.fvz+=(ez/dd*sp-x.fvz)*k;x.fx+=x.fvx*dt;x.fz+=x.fvz*dt}}
/* IT GOES to a place at a pace: travel in beasts.js, which sets its feet. One that stands small in the picture is moved without them (herd in fauna.js paints it with a
   few strokes): the same steering and the same pace; when it comes near again it is stood on its feet at the pace it has */
function go(a,d,S,dt,tx,tz,want,acc,up,small){
 if(!small){if(!a.ft){const v=a.v,v1=a.v1,w=a.w;travel(a,d,0,tx,tz,want,acc,up);a.v=v;a.v1=v1;a.w=w}travel(a,d,dt,tx,tz,want,acc,up);return}
 const dh=wrap(Math.atan2(tz-a.z,tx-a.x)-a.h),wm=1.1+a.v*.3;a.w+=(clamp(dh*1.6,-wm,wm)-a.w)*Math.min(1,dt*3);a.h+=a.w*dt;
 a.v1+=(want*smooth(-.2,.7,Math.cos(dh))-a.v1)*Math.min(1,dt*acc);a.v+=(a.v1-a.v)*Math.min(1,dt*acc*1.6);const ds=a.v*dt;a.x+=Math.cos(a.h)*ds;a.z+=Math.sin(a.h)*ds;
 a.cl=(a.cl||0)+ds/(1.5*S);a.hu=(a.hu||0)+((up||0)-(a.hu||0))*Math.min(1,dt*1.6);a.g=0;a.ft=null;const g=H(a.x,a.z);a.y=a.by=a.fl!==undefined&&g<a.fl?a.fl:g}
/* one that has gone the whole way comes again from where the column comes from */
function again(a){a.md=COME;a.s1=rnd()*5;a.ln=rnd()*2-1;at(a.s1);const l=a.ln*wide(a.s1);a.x=AT[0]-AT[3]*l;a.z=AT[1]+AT[2]*l;a.h=Math.atan2(AT[3],AT[2]);a.ft=null;a.op=0;a.fl=undefined;a.hu=0;a.wet=0;a.pan=0;a.y=H(a.x,a.z);a.sx=1e9}

/* THE CROCODILES HUNT. One that lies in wait (0) picks an animal that swims near it, a small one sooner, and closes in under water with only its eyes out (1). Within
   a length of it, it lunges (2): out of the water, jaws open. Most often it misses, the animal bolts, and it sinks back (5). When it has one (3), it holds it,
   the two thrash, and it drags it under. After that it stays down for a good while, comes back to its place and lies in wait again */
function hunt(dt,time){const x=X,G=x.crocs;if(!G)return;const d=G.d,sc=x.sc;
 for(const c of G.list){const L=d.size*c.s;c.cd-=dt;c.t+=dt;
  if(c.md===0){const hd=Math.hypot(c.hx-c.x,c.hz-c.z);c.tv=hd>3?.35:.05;c.th=hd>3?Math.atan2(c.hz-c.z,c.hx-c.x):Math.atan2(-sc.u[1],-sc.u[0])+Math.sin(time*.05+c.ph)*.7;c.tsub=.28+.22*Math.sin(time*.09+c.ph*3);c.tup=0;c.tjaw=0;
   if(c.cd<=0&&x.swim.length){let best=null,bk=1e9;for(const e of x.swim){const a=e.a;if(a.jw)continue;const dd=Math.hypot(a.x-c.x,a.z-c.z);if(dd>30)continue;const k=dd+(a.s<.8?-8:0)+(G.list.some(o=>o!==c&&o.tg===a)?40:0);if(k<bk){bk=k;best=e}}
    if(best){c.tg=best.a;c.td=best.d;c.md=1;c.t=0}}}
  else if(c.md===1){const a=c.tg,S=c.td.size*a.s;snout(c,d,SN);const dd=Math.hypot(a.x-SN[0],a.z-SN[2]);
   if(a.md!==CROSS||depth(a.x,a.z)<.7*S||dd>36||c.t>25){c.md=0;c.tg=null;c.cd=4+rnd()*5}
   else{const tt=Math.min(dd/2.4,3),ax=a.x+Math.cos(a.h)*a.v*tt,az=a.z+Math.sin(a.h)*a.v*tt;c.th=Math.atan2(az-c.z,ax-c.x);c.tv=2.5;c.tsub=.6;if(dd<L*.75){c.md=2;c.t=0;x.tried++}}}
  else if(c.md===2){const a=c.tg,S=c.td.size*a.s;c.th=Math.atan2(a.z+Math.sin(a.h)*a.v*.3-c.z,a.x+Math.cos(a.h)*a.v*.3-c.x);c.tv=7.5;   /* at where it will be: it swims on */c.tsub=-.1;c.tup=1;c.tjaw=c.t<.42?1:0;snout(c,d,SN);
   if(rnd()<dt*26)drop(SN[0]+(rnd()-.5)*L*.3,SN[2]+(rnd()-.5)*L*.3,time,1.4);
   /* the moment its jaws are at the animal decides it, once: it has it, or the animal tears loose and bolts */
   if(!c.bit&&c.t>.2&&a.md===CROSS&&Math.hypot(a.x-SN[0],a.z-SN[2])<S*1.25){c.bit=1;if(rnd()<.35){a.md=HELD;a.jw=c;a.sk=0;c.md=3;c.t=0;c.bit=0;x.took++}}
   if(c.md===2&&c.t>.75){a.pan=2.6;c.md=5;c.cd=20+rnd()*22;c.tg=null;c.t=0;c.bit=0}}
  else if(c.md===3){const a=c.tg;c.tv=c.t<3.6?.25:.7;c.th=c.h+Math.sin(time*2.3+c.ph)*.5+(c.t>3.6?.35:0);c.tup=c.t<3.6?.55:0;c.tjaw=.22;c.tsub=c.t<3.6?0:lerp(0,1.7,smooth(3.6,8,c.t));a.sk=smooth(3.6,8.2,c.t);
   snout(c,d,SN);if(c.t<5&&rnd()<dt*(c.t<3.6?9:4))drop(SN[0]+(rnd()-.5)*2,SN[2]+(rnd()-.5)*2,time,1.2);
   if(c.t>8.6){a.jw=null;again(a);c.md=5;c.cd=45+rnd()*35;c.tg=null;c.t=0}}
  else{c.tv=.6;c.th=Math.atan2(c.hz-c.z,c.hx-c.x);if(Math.hypot(c.hx-c.x,c.hz-c.z)<2)c.tv=.05;c.tsub=1.7;c.tup=0;c.tjaw=0;if(c.cd<7&&c.sub>1.2||c.cd<0){c.md=0;c.cd=Math.max(c.cd,6)}}
  /* it keeps to water deep enough to lie in */
  if(depth(c.x+Math.cos(c.h)*L*.5,c.z+Math.sin(c.h)*L*.5)<.9&&c.md!==2){c.th=Math.atan2(sc.z-c.z,sc.x-c.x);c.tv=Math.min(c.tv,.5)}
  drift(c,d,dt,time)}}
const SN=[0,0,0];
/* one that a crocodile has: it is held by the hindquarters where the jaws are, struggles with its head high, and goes down with it (sk: how far) */
function held(a,d,dt){const c=a.jw,S=d.size*a.s;if(!c){again(a);return}snout(c,X.crocs.d,SN);const tx=SN[0]+Math.cos(a.h)*d.len*S*.42,tz=SN[2]+Math.sin(a.h)*d.len*S*.42,k=Math.min(1,dt*4);
 a.x+=(tx-a.x)*k;a.z+=(tz-a.z)*k;a.h+=Math.sin(c.t*3.1+a.sd*9)*dt*.9;a.fl=SEA-S*(.84+1.25*a.sk);
 travel(a,d,dt,a.x+Math.cos(a.h)*9,a.z+Math.sin(a.h)*9,.5,2,1);a.s1=sOf(a.x,a.z)}

/* WHAT THE GROUND AND THE WATER GIVE BACK: dust that hangs behind the gallop, water thrown up where the herd runs into the river and where a crocodile strikes, and
   the foam that stays on the water for a few seconds. None of them is there or gone at once */
function puff(a,S,time){const f=(rnd()-.3)*S,x=a.x-Math.cos(a.h)*f,z=a.z-Math.sin(a.h)*f,h=H(x,z),n=nrm(x,z),w=X.w.light.wind||1;
 X.dust.push({x,z,y:h+.15*S,t:time,r:(.6+rnd()*.7)*S,c:cap(lit(mul(groundAlb(x,z,h,n[1]),1.5),UPN,shadeAt(x,z),h+1,.95)),vx:Math.cos(a.h)*a.v*.12-SUNH[2]*.3*w,vz:Math.sin(a.h)*a.v*.12+SUNH[0]*.3*w,sd:rnd(),life:4+rnd()*3})}
function drop(x,z,time,k){if(X.spray.length<340)X.spray.push({x,z,t:time,r:(.3+rnd()*.4)*k,vy:(2.2+rnd()*2.6)*Math.sqrt(k),vx:(rnd()-.5)*1.6,vz:(rnd()-.5)*1.6,sd:rnd(),life:.75+rnd()*.5});
 if(X.foam.length<240&&rnd()<.45)X.foam.push({x,z,t:time,r:(.5+rnd()*.7)*k,sd:rnd(),life:3.5+rnd()*2.5})}
function splash(a,d,S,dep,dt,time){if(dep<.03){a.in=0;return}const fx=Math.cos(a.h),fz=Math.sin(a.h),L=d.len*S;
 /* the plunge: where it first goes in to its belly */
 if(!a.in&&dep>.3*S){a.in=1;if(a.v>3)for(let i=0;i<3;i++)drop(a.x+fx*L*.4+(rnd()-.5)*L,a.z+fz*L*.4+(rnd()-.5)*L,time,1.5)}
 if(dep<.8*S){if(rnd()<dt*a.v*.4)drop(a.x+fx*L*(rnd()-.3)*.8+(rnd()-.5)*.8,a.z+fz*L*(rnd()-.3)*.8+(rnd()-.5)*.8,time,.7+a.v*.07)}
 else if(rnd()<dt*.9&&X.foam.length<240)X.foam.push({x:a.x+fx*L*.3,z:a.z+fz*L*.3,t:time,r:.5+rnd()*.4,sd:rnd(),life:3+rnd()*2})}

/* THEIR PAINT. Pl: a layer of soft strokes in the air, Wl: one of soft strokes that lie on the water */
export function marks(Pl,Wl,op,bt,time){const x=X;if(!x)return;const rx=Math.cos(cam.yaw),rz=Math.sin(cam.yaw);
 for(let i=x.dust.length-1;i>=0;i--){const p=x.dust[i],t=time-p.t;if(t>p.life){x.dust[i]=x.dust[x.dust.length-1];x.dust.pop();continue}
  const r=p.r*(1+t*.75),px=p.x+p.vx*t,pz=p.z+p.vz*t,y=p.y+t*.42+r*.25,o=.17*smooth(0,.5,t)*(1-smooth(p.life*.3,p.life,t));
  put(Pl,px-rx*r,y,pz-rz*r,px,y+r*.12,pz,px+rx*r,y+r*.04,pz+rz*r,r*1.5,p.c,p.c,4,bt,.3,op*o,p.sd)}
 const silt=x.w.silt?.3:0,WA=mix3([.88,.9,.93],x.w.ground.sand,silt),WB=mix3([.8,.83,.88],x.w.ground.sand,silt),sky=mix3(LIGHT.sky[0],LIGHT.sky[2],.5),wh=cap(mix3(lit(WA,[SUNH[0]*.3,.95,SUNH[2]*.3],1,SEA+1),sky,.2)),sh=cap(mix3(lit(WB,[-SUNH[0]*.5,.85,-SUNH[2]*.5],1,SEA+1),sky,.3));
 for(let i=x.spray.length-1;i>=0;i--){const p=x.spray[i],t=time-p.t;if(t>p.life){x.spray[i]=x.spray[x.spray.length-1];x.spray.pop();continue}
  const r=p.r*(1+t*.5),px=p.x+p.vx*t,pz=p.z+p.vz*t,y=SEA+Math.max(0,p.vy*t-3.6*t*t),o=.62*smooth(0,.09,t)*(1-smooth(p.life*.4,p.life,t));
  /* a touch of the brush along the way the water flies: short, narrow, not a cloud */
  const vy=p.vy-7.2*t,l=.09;put(Pl,px-p.vx*l,Math.max(SEA,y-vy*l),pz-p.vz*l,px+rx*r*.05,y+r*.05,pz+rz*r*.05,px+p.vx*l,Math.max(SEA,y+vy*l),pz+p.vz*l,r*.3,wh,sh,2,bt,.6,op*o,p.sd)}
 const hor=mix3(LIGHT.sky[0],LIGHT.sky[1],.5),pale=cap(mix3(hor,[LIGHT.pale[0]*LIGHT.tint[0],LIGHT.pale[1]*LIGHT.tint[1],LIGHT.pale[2]*LIGHT.tint[2]],.5));
 const flat=(x0,z0,x1,z1,x2,z2,w,o,sd)=>{if(o<=.004)return;const i=put(Wl,x0,SEA+.015,z0,x1,SEA+.015,z1,x2,SEA+.015,z2,w,pale,pale,4,bt,.3,op*o,sd);lie(Wl,i,UPN)};
 for(let i=x.foam.length-1;i>=0;i--){const p=x.foam[i],t=time-p.t;if(t>p.life){x.foam[i]=x.foam[x.foam.length-1];x.foam.pop();continue}
  const r=p.r*(1+t*.35),fv=x.sc.speed||.4,fx=x.sc.flow[0]*t*fv,fz=x.sc.flow[1]*t*fv,a=p.sd*TAU,c=Math.cos(a),s=Math.sin(a);flat(p.x+fx-c*r,p.z+fz-s*r,p.x+fx-s*r*.25,p.z+fz+c*r*.25,p.x+fx+c*r,p.z+fz+s*r,r*1.5,.34*smooth(0,.3,t)*(1-smooth(p.life*.3,p.life,t)),p.sd)}
 /* each that swims: the water parted at its chest, and the furrow behind it */
 for(const e of x.swim){const a=e.a,S=e.d.size*a.s,L=e.d.len*S,fx=Math.cos(a.h),fz=Math.sin(a.h),o=a.op*smooth(.75*S,.9*S,depth(a.x,a.z));if(Math.hypot(a.x-cam.x,a.z-cam.z)>170)continue;
  flat(a.x+fx*L*.5-fz*L*.4,a.z+fz*L*.5+fx*L*.4,a.x+fx*L*.75,a.z+fz*L*.75,a.x+fx*L*.5+fz*L*.4,a.z+fz*L*.5-fx*L*.4,L*.5,.3*o,a.sd);
  flat(a.x-fx*L*.2,a.z-fz*L*.2,a.x-fx*L*1.2,a.z-fz*L*1.2,a.x-fx*L*2.4,a.z-fz*L*2.4,L*.55,.2*o,(a.sd+.37)%1)}}
