// The window: which world is on the easel, the eye that drifts over it, and the few words that show while the mouse moves.
import {makeWorld,groundAt,woodAt,LAYOUTS,SEA,TAU,clamp,lerp,smooth,mkRng} from './world.js';
import * as paint from './paint.js';
import {grassAt,lineup} from './flora.js';
import {crownFoot} from './trees.js';
import {stand} from './seabed.js';
import {census,herds} from './fauna.js';

const cam=paint.cam,KEY='paintedworld.seed';
let W=null,now=0,last=0,veil=1,next=0;   /* next: the number of the world that waits for the canvas to be bare */
const store={get(){try{return localStorage.getItem(KEY)}catch(e){return null}},set(v){try{localStorage.setItem(KEY,v)}catch(e){}}};
const fromHash=()=>{const n=parseInt(location.hash.slice(1),10);return n>0?n:0};

/* THE EYE. It goes round the land in a wide, wandering loop, low over the water and the fields, and looks across the land to a place
   that moves ahead of it. Where the land goes on past the map it keeps to the middle of it (W.reach); under water it stays below the surface
   and close over the floor. Everything it does is a slow sum of sines, so it never starts, stops or turns suddenly. Dragging turns the
   head; let go and it finds its way back. Now and then it looks closer at a herd it can see well (closer, below). */
const eye={t:0,cx:0,cz:0,R0:140,R1:22,R2:12,p1:0,p2:0,p3:0,p4:0,dir:1,period:780,y:30,lookY:4,yawOff:0,pitchOff:0,held:false,idle:9,pause:false,vy:0,vl:0};
function ground(x,z){return Math.max(groundAt(W,x,z),SEA)}
function setEye(){const t=W.eye;
 /* round the middle of the land, as wide as the world says and wandering as it says (middle and track in world.js) */
 eye.cx=W.mid[0];eye.cz=W.mid[1];eye.R0=W.ring;eye.R1=t.R1;eye.R2=t.R2;eye.p1=t.p1;eye.p2=t.p2;eye.p3=t.p3;eye.p4=t.p4;eye.dir=t.dir;eye.t=t.start*eye.period;
 eye.yawOff=eye.pitchOff=0;place(0,true)}
/* where the eye is at time t of its loop, how high it would be, and the place it looks at: [x, z, height, look x, look z, look height]. The eye
   follows this (place), and when it looks closer it reckons with where it will be (closer) */
function spot(t){const e=eye,th=e.dir*t*TAU/e.period,R=e.R0+e.R1*Math.sin(2*th+e.p1)+e.R2*Math.sin(3*th+e.p2),x=e.cx+Math.cos(th)*R,z=e.cz+Math.sin(th)*R;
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
 return[x,z,want,lx,lz,ly]}
/* it slows as the head turns to a herd, a step ahead of the turn (near.b), and goes on again only as the lens lets go (near.c): the larger of
   the two, eased so that its pace has no kink. Under water it all but stops (SLOW), as a diver hangs in the water to watch fish: what it
   looks at there is near, and its own drift would sweep the long lens across it */
function place(dt,first){const e=eye;if(e.fixed)return;if(first)near.G=null,near.on=near.a=near.b=near.c=0,near.wait=25,near.q=[];if(!e.pause)e.t+=dt*(1-(W.under?SLOW:.85)*(.5*(near.b+near.c+Math.hypot(near.b-near.c,.05))-.025));
 const [x,z,want,lx,lz,ly]=spot(e.t);
 /* height and gaze follow as a damped spring, so that neither ever starts or stops at once: a step in the ground ahead becomes a slow swell */
 if(first){e.y=want;e.vy=0;e.lookY=ly;e.vl=0}
 else{const w=.5,h=Math.min(dt,.1);e.vy+=(w*w*(want-e.y)-2*w*e.vy)*h;e.y+=e.vy*h;e.vl+=(w*w*(ly-e.lookY)-2*w*e.vl)*h;e.lookY+=e.vl*h}
 cam.x=x;cam.z=z;cam.y=e.y;
 const dx=lx-x,dz=lz-z,dy=e.lookY-e.y;
 /* the head: turned by hand, and from five seconds after the hand lets go it finds its way back */
 if(!e.held){e.idle+=dt;const b=smooth(5,9,e.idle)*dt*.25;e.yawOff-=e.yawOff*b;e.pitchOff-=e.pitchOff*b}
 const yb=Math.atan2(dx,-dz),pb=Math.atan2(dy,Math.hypot(dx,dz));closer(dt,yb,pb);
 cam.yaw=yb+near.dy+e.yawOff;cam.pitch=clamp(pb+near.dp+e.pitchOff,-1.2,.9);cam.fov=2*Math.atan(TAN25/near.zoom)*360/TAU}

/* IT LOOKS CLOSER. A herd the eye can see, with nothing in between and neither grass nor trees hiding the animals: the head turns to it and the lens
   draws in until the animals stand large enough to be read, the eye travels on more slowly meanwhile, and after half a minute it lets go. The animals
   keep their true size: it is the lens that brings them near. Everything follows near.c, which goes from 0 to 1 and back through three slow steps one
   after the other, so that neither the turn nor the lens ever starts or stops at once; the place it looks at follows the herd as slowly. The eye's
   own way is the world's: it does not leave it for a herd. It picks a herd it will see well from where it is now and from where it will be while it
   looks, and on land it may turn its head as far as to the side and a little behind it for one: the wider the turn, the slower. */
const TAN25=Math.tan(25*TAU/360),near={G:null,on:0,a:0,b:0,c:0,tau:2.4,tauT:2.4,wait:25,hold:0,chk:0,x:0,y:0,z:0,x1:0,y1:0,z1:0,vx:0,vy:0,vz:0,dy:0,dp:0,zoom:1,Z:1,far:0,o0:0,ou:0,q:[],blk:0,gh:0,why:'',last:null,rest:0,off:false};
/* how slow a step is: slower for a wide turn and for a long lens. Up to a turn of .6 as it always was; a wider one keeps the head no faster than that */
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),turn=(off,dp,Z)=>Math.max(clamp(Math.max(Math.hypot(off,dp)/.2,Math.log(Z)/.9),1,3),Math.hypot(off,dp)/.2)*2.4;
/* on land, how far off its gaze a herd may be when the head turns to it: a little more than to the side (under water .5); and how far the head
   follows it as the eye travels on, the further the wider it turned: as far as over its shoulder (follow; under water to 1.1) */
const TURN=1.9,follow=o=>W.under?Math.min(1.1,o+.6):Math.max(.6,Math.min(2.4,o+.6));
/* how far off the gaze a herd is counted on from where it was, so that one that falls behind as the eye travels on does not flip the head round
   the other way; and past how far the head follows, as it lets go, it follows ever less (soft), so that it does not turn round after a herd */
const soft=(x,L)=>{const a=Math.abs(x);return a<=L?x:Math.sign(x)*(L+.4*Math.tanh((a-L)/.4))};
/* how much the lens draws in on animals of this size at this distance: one of them a sixth of the picture high, those that stand together not cut
   off, eight times at most, and less on fish that travel: the lens enlarges the turn that follows them. And how far off a herd may be to be
   looked at: where eight times still shows it well (a bird on the water shows little more than half its height), and under water no further
   than can be seen */
const lens=(h,d)=>clamp(Math.min(d*2*TAN25/(h.size*6),cloud(h)?99:d*TAN25/Math.max(h.r*.6,h.size*2),h.spd?.175*d/(h.spd+CRAWL):99),1,8);
const reach=h=>h.far<1e8?Math.min(h.far,h.size*(cloud(h)?200:160)):Math.min(125,h.size*(h.G.d.form==='swim'?60:100));
/* under water: a cloud of fish that hover over the reef (chromis, anthias) may fill the picture and run past its edges, and its fish, each
   a few centimetres long, need stand only some 33 px high through the lens (.04 of the picture) where others stand at .055. The eye
   that all but stops as it looks (SLOW) still drifts at some CRAWL m/s: the lens reckons with that as with the pace of the fish */
const SLOW=.93,CRAWL=.08,cloud=h=>W.under&&h.G.d.hover&&h.n>=10;
/* is there nothing between an eye at (ex, ey, ez) and that place: no rise in the ground, and no tree. A tree close to the eye would fill a long lens,
   so there it may not stand anywhere in the picture; close to the herd it may not stand before it. A kelp is not a crown but a stem with its
   blades, as wide as they reach and it sways (stand in seabed.js; a bull kelp is a bare stem up to the float that carries its blades); one that stands
   to the side of the picture leaves the fish in its middle free, and a kelp forest is full of them */
function clear(x,y,z,Z,ex=cam.x,ey=cam.y,ez=cam.z,list=W.plants){const dx=x-ex,dz=z-ez,d2=dx*dx+dz*dz,d=Math.sqrt(d2),half=d*TAN25/Z;
 for(let i=1;i<12;i++){const t=i/12;if(ground(ex+dx*t,ez+dz*t)>lerp(ey,y,t)-.5)return false}
 for(const p of list){const ax=p.x-ex,az=p.z-ez,t=(ax*dx+az*dz)/d2;if(t<.02||t>.97)continue;
  const df=W.flora[p.sp].def,kp=W.under&&stand(df),ry=lerp(ey,y,t),rad=kp?ry<p.y+kp[0]*Math.min(df.h[0],W.surf-p.y)?kp[2]:kp[1]:Math.max(1.5,df.h[1]*.4),lat=Math.abs(ax*dz-az*dx)/d,top=p.y+df.h[1]*1.05;
  if(t<.8?lat<rad+t*half*(kp?.6:2.2)&&top>ry-t*half*1.2:lat<rad*.5&&top>ry)return false}
 return true}
/* how much of the line from a point y0 over an animal's feet to the eye gets through the grass in front of it (grassAt in flora.js: how tall the
   tufts stand there and how many there are), from 1 (all) down. GK: how much of a step's width a tuft covers that stands above the line */
const GK=.7,taller=(h0,h1,y)=>{let f=0;for(let i=0;i<4;i++)f+=clamp((1.15-y/lerp(h0,h1,(i+.5)/4))/.45,0,1);return f/4};
function through(ax,az,y0,ex,ey,ez){const dx=ex-ax,dz=ez-az,d=Math.hypot(dx,dz),ux=dx/d,uz=dz/d,sl=(ey-y0)/d;let k=0;
 for(let s=.25;s<Math.min(d,12);s+=.5){const x=ax+ux*s,z=az+uz*s,over=y0+sl*s-ground(x,z);if(over<0)return 0;if(over>2.6)break;const g=grassAt(x,z);if(g)k+=GK*g[2]*taller(g[0],g[1],over)*.5}
 return Math.exp(-k)}
/* do grass or the plants that stand by them hide the animals of a herd, seen from (ex, ey, ez): two fifths of their height up must be seen through the
   grass, and the line to the middle of each pass the plants by. A plant is a post of its height and crown, as for a picture (portrait, below);
   under the crown of a tree (where its frame in trees.js puts it, else from CROWN of its height up, by its form) only its trunk stands; a low palm's fronds rise from the ground */
const CROWN={round:.3,birch:.4,pine:.5,baobab:.55,umbrella:.75,palm:.6};
function hidden(h,ex,ey,ez,list=W.plants){const A=h.size*1.15,posts=[];
 for(const p of list){const e=Math.hypot(p.x-h.x,p.z-h.z);if(e>h.r+14)continue;const f=W.flora[p.sp];if(!f)continue;const D=f.def,ph=lerp(D.h[0],D.h[1],p.s>.5?Math.min(1,(p.s-.5)*1.6):0),cf=D.small?null:crownFoot(D),lo=D.small?0:cf?cf[0]:D.low?0:CROWN[D.form]||0;
  posts.push([p.x,p.z,p.y,ph,Math.max(.4,ph*(D.w||.3)*.6),p.y+ph*lo,cf?Math.max(.2,ph*cf[1]*.5):Math.max(.2,ph*.03)])}
 const swim=h.G.d.form==='swim',at=(ax,az,ay)=>{if(!W.under&&!swim&&through(ax,az,ay+A*.4,ex,ey,ez)<.55)return true;
  const y=ay+A*.5,dx=ex-ax,dz=ez-az,d=Math.hypot(dx,dz),ux=dx/d,uz=dz/d,sl=(ey-y)/d;
  for(const [px,pz,py,ph,pr,lo,tr] of posts){const s=(px-ax)*ux+(pz-az)*uz;if(s<0||s>16)continue;const ly=y+sl*s;if(ly<py-.2||ly>py+ph)continue;
   if(Math.abs((px-ax)*uz-(pz-az)*ux)<(ly<lo?tr:pr)+h.size*.3)return true}
  return false};
 /* each animal where it stands, and one that walks also where it is going (no further than a few of its lengths) */
 for(let i=0;i<h.mem.length&&i<24;i++){const a=h.mem[i];if(at(a.x,a.z,swim?SEA:a.y))return true;
  if(a.st>0&&a.tx!==undefined){const gx=a.tx-a.x,gz=a.tz-a.z,g=Math.hypot(gx,gz),k=Math.min(1,h.size*4/(g||1)),x=a.x+gx*k,z=a.z+gz*k;if(g>.5&&at(x,z,swim?SEA:ground(x,z)))return true}}
 return false}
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
function closer(dt,yb,pb){const n=near,e=eye;n.chk-=dt;n.rest-=dt;
 if(n.G){const h=herds(n.G,n.mem)[0];
  if(!h){n.G=null;n.on=n.a=n.b=n.c=0}
  else{/* the place it looks at goes after the animals softly, and learns their pace, so that it does not fall behind one that walks on */
   const k=Math.min(1,dt/1.2),w=.6,q=Math.min(dt,.1);n.x1+=(h.x-n.x1)*k;n.y1+=(h.y+h.up-n.y1)*k;n.z1+=(h.z-n.z1)*k;
   {const ex=n.x1-n.x,ey=n.y1-n.y,ez=n.z1-n.z;n.vx+=w*w*ex*q;n.vy+=w*w*ey*q;n.vz+=w*w*ez*q;n.x+=(n.vx+2*w*ex)*q;n.y+=(n.vy+2*w*ey)*q;n.z+=(n.vz+2*w*ez)*q}
   const dx=n.x-cam.x,dz=n.z-cam.z,d=Math.hypot(dx,dz),off=n.ou+wrap(Math.atan2(dx,-dz)-yb-n.ou),oe=W.under?off:soft(off,follow(n.o0));n.ou=off;n.Z+=(lens(h,d)-n.Z)*Math.min(1,dt/3);
   const dp=Math.atan2(n.y-cam.y,d)-pb;
   /* it lets go when the time is up, or the herd has gone too far off its gaze, too near, or (once the lens draws in) too far, or out of sight for
      six seconds (a tree or a kelp that passes before it is waited out), or when the animals have walked into grass or behind plants that hide them */
   if(n.on){n.hold-=dt;const late=n.c>.5;
    if(late&&n.chk<=0){n.chk=1;n.blk=clear(n.x,n.y,n.z,n.Z*1.6)?0:n.blk+1;n.gh=!W.under&&n.c>.9&&hidden(h,cam.x,cam.y,cam.z)?n.gh+1:0}
    n.why=n.hold<=0?'time':Math.abs(off)>follow(n.o0)?'off':d<(W.under?4:14)?'near':late&&d>n.far*(W.under?1.25:1.5)?'far':e.held||n.off?'hand':h.stale||h.spd/d>.026?'fast':n.blk>5?'hid':n.gh>1?'grass':'';
    if(n.why){n.on=0;n.tauT=turn(off,dp,n.Z)}}   /* why: for measuring */
   else if(n.c*Math.max(.6,Math.abs(oe))<6e-5&&n.b<1e-4){n.last=n.G;n.rest=140;n.G=null;n.a=n.b=n.c=0;n.wait=35+Math.random()*35}
   n.dy=oe*n.c;n.dp=dp*n.c}}
 else if(!e.held&&!n.off&&!e.pause&&Math.abs(e.yawOff)<.02&&(n.wait-=dt)<=0){
  /* now and then the herds that may be looked at, best first by how near the gaze, how low, how near and how many; then one of them a frame,
     until one will be seen well */
  if(!n.q.length){if(n.chk<=0){n.chk=1.5;const OFF=W.under?.5:TURN,c=[];
   for(const h of herds()){const dx=h.x-cam.x,dz=h.z-cam.z,d=Math.hypot(dx,dz),off=Math.abs(wrap(Math.atan2(dx,-dz)-yb)),far=reach(h);
    const sl=(cam.y-h.y-h.up)/d;   /* seen from too high an animal is a back and four feet: it looks at those it sees from the side; on land a little higher than under water, which sees over the grass */
    /* under water all is nearer; and fish that would cross the picture faster than the head may turn are let go by. On land a herd may still be
       further off than it is looked at from: the eye comes nearer while the head turns (sees) */
    if(d<(W.under?7:26)||d>far*(W.under?1:1.4)||off>OFF||sl>(W.under?.42:.6)||sl<-.5||h.spd/d>.018||W.under&&h.size*lens(h,d)/d<(cloud(h)?.04:.055)||(h.size<.5&&h.n<3)||(h.G===n.last&&n.rest>0))continue;
    c.push([(1-off/OFF)*.5+(1-Math.max(sl,0)/.4)*.7+(1-d/far)*.3+Math.min(h.n,8)*.1,h])}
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
window.PW={census,herds,lineup,near,shot,portrait,seeing:{through,hidden,sees,spot,clear,lens,reach,turn},look(x,y,z,yaw,pitch,fov){eye.fixed=true;cam.x=x;cam.y=y;cam.z=z;cam.yaw=yaw;cam.pitch=pitch;if(fov)cam.fov=fov},free(){eye.fixed=false;cam.fov=50},paint,eye,cam,get W(){return W},get now(){return now},another,run(sec,fps=15){for(let i=0;i<sec*fps;i++)step(1/fps)},drift(sec,fps=10){for(let i=0;i<sec*fps;i++)place(1/fps,false)}};
