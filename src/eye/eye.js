// The eye: the loop it goes by itself, how it is steered off that loop, and how it finds its way back. Nothing here paints or reads a key: main.js
// tells it what is pushed and turned, lets it look closer at a herd, and hangs the picture's camera on it. The world is only read, never changed.
//
// THE LOOP    a wide, wandering way round the land, low over the water and the fields (eyeAt in world.js), that looks across the land to a place
//             that moves ahead of it. A slow sum of sines, so it never starts, stops or turns suddenly.
// AWAY        it leaves the loop when it is pushed (push) or given a place to go to (goal), travels, waits where it was left, and joins the loop again.
// BY HAND     the keys W, A, S, D, E, Q, the wheel, or a hand on the picture while it looks closer by itself (hand): it is taken over where it is, at the height and with the lens it has,
//             and flies where it looks, also up and down. It is kept off the ground and the water by a hand's breadth (NEAR), out of the trunks, and inside the painted land: nothing else holds it.
// SENT        visit.js sends it to a plant or an animal: goal is then where it is to stand and how high, and goes on as that moves; gaze is what it turns its head to.
//
// Everything that is steered goes by one rule: what is wanted moves a carrot, at a speed that is held down, and the eye goes after the carrot
// like a weight on a damped spring (follow). So its acceleration never jumps, however the keys are hammered; it is never faster than the carrot was;
// and where the carrot stands is exactly where the eye will come to rest, which is how it knows beforehand what it would run into.
import {eyeAt,trackAt,dipAt,DIP,gazeAt,highAt,swellAt,groundAt,SEA,TAU,RS,RG,AH,clamp,lerp,smooth} from '../world/world.js';

/* how fast: steered over land and under water (nearer the floor, in water one sees less far through), on the way back (the loop's own 2.8 comes to it), and up
   or down; units a second (faster to a place it is sent to, in ride: never more than 8 with its speed over the ground). RUNSEA: beside fish that go faster than it does itself. TAUP: how slowly it gathers and loses speed: .74 of the top speed over this is the most it accelerates, with keys hammered at the worst
   moments. TURN, TILT: the arrow keys, HOME: the way back of the head, radians a second. WAIT: how many seconds after the last key it sets off again, the head too */
export const FAST=7.4,FASTSEA=4.5,RUNSEA=5.6,BACK=4.4,BACKSEA=2.8,RISE=2.7,RISESEA=1.4,TAUP=1.25,TAUG=.6,TURN=20*TAU/360,TILT=12*TAU/360,HOME=5.7*TAU/360,WAIT=8;
/* BY HAND it answers sooner: TAUPH, TAUGH are TAUP and TAUG while it is steered and some seconds after (QUICK); the springs go from the one to the other over a few tenths of a
   second, so the acceleration does not jump. HOLD: how many seconds after the last hand on it an eye left where a hand put it makes for its loop again */
export const TAUPH=.5,TAUGH=.3,QUICK=3,HOLD=30;
/* GAZE: how fast the head turns to what the eye is sent to, through the eye's own lens; through a longer one as much slower as that enlarges. It and HOME stay under the eight degrees a second that
   the picture may slip by */
export const GAZE=6.6*TAU/360;
/* CALM: the eye that leaves its loop by itself for a closer look (visit.js, OWN), and comes back to it. Nobody asked it to go, so it goes as calmly as the loop does: how fast it travels there, over
   land and under water (go, sea; the loop's own pace is some 2.8 and 1), how much faster than the loop it comes back to it (back, backSea), how fast it climbs or sinks (rise, riseSea), and how fast
   its head turns to what it looks at and back (gaze: under the two degrees a second that a closer look always kept). Turn these down for a calmer eye */
export const CALM={go:3.2,sea:1.8,back:1.6,backSea:1,rise:1.8,riseSea:1,gaze:1.7*TAU/360};
/* NEAR: steered by hand, how near the ground, the water or a coral it may come, on land and under water, and how near the ground it never is; CLIMB: how fast the ground may lift it, SKY: how far over the loop's
   own height it may rise; LOWPACE: near the ground it goes this much slower, for what is close by slides past so much faster */
export const NEAR={land:.55,sea:.45,least:.25},CLIMB=5,SKY=45,LOWPACE=.5;
const WP=1/TAUP,WG=1/TAUG,WPH=1/TAUPH,WGH=1/TAUGH,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),soft=(x,m)=>m*Math.tanh(x/m);

/* a value d with its speed v that goes after its carrot c: the exact way of a critically damped spring, the same at any frame rate. Its speed is
   never more than the carrot's was, and left alone it comes to rest at c without going past it */
const thing=()=>({d:0,v:0,c:0});
function follow(f,w,h){const e=f.d-f.c,n=f.v+w*e,k=Math.exp(-w*h);f.d=f.c+(e+n*h)*k;f.v=(f.v-w*n*h)*k}
/* the same value told against something else that moves: s 1 to add, -1 to take off a place r with its speed v and its acceleration a. What is seen does not
   change at that moment, nor its speed, nor its acceleration */
function shift(f,s,r,v,a,w){f.d+=s*r;f.v+=s*v;f.c+=s*(r+2*v/w+a/w/w)}

/* px, pz, gy, gp: where the eye is and how its head is turned. On the loop they are counted from where the loop has it, so that all four are nothing when
   nobody steers; away from it (free) they are the place and the bearing themselves. push: [right, ahead, up], turn: [right, up], each -1 to 1 */
export const eye={t:0,dir:1,period:780,x:0,y:30,z:0,vy:0,lookY:4,vl:0,yb:0,pb:0,yaw:0,pitch:0,zoom:1,held:false,idle:9,pause:false,fixed:false,
 free:false,goal:null,gaze:null,gk:0,gs:0,push:[0,0,0],turn:[0,0],keys:false,px:thing(),pz:thing(),gy:thing(),gp:thing(),go:{d:1,v:0,c:1},
 yc:30,hr:0,over:false,wy:.5,base:null,still:0,calm:false,hand:false,roll:0,rolled:0};   /* calm: it is out by itself (CALM); hand: it is steered, or rests where a hand left it; roll: how many seconds the wheel still draws it back and up (below 0: in and down), rolled: how many it has, all told */
let wp=WP,wg=WG,W=null,standOf=()=>null,all=[],stems=[],trunks=[],nearBy=[],scan=0,plan=null,RM=165;
const spot=t=>eyeAt(W,eye.dir*t*TAU/eye.period),track=t=>trackAt(W,eye.dir*t*TAU/eye.period);
export {spot};

/* into a world, at the beginning of its loop. stand (seabed.js): of a kelp, how high it is bare, how wide there and above. post (sight.js): of a tree, its place, foot, height, where its crown begins and half the width of its trunk */
export function enter(w,stand,post){W=w;standOf=stand||standOf;const e=eye;e.dir=W.eye.dir;e.t=W.eye.start*e.period;
 for(const k of ['px','pz','gy','gp'])e[k]=thing();e.go={d:1,v:0,c:1};e.free=e.over=e.calm=e.hand=false;e.goal=e.gaze=null;e.gk=e.gs=0;e.near=1;e.hr=0;e.wy=.5;e.still=0;e.roll=e.rolled=0;wp=WP;wg=WG;
 /* how far out it may be steered: as far as the world lets an eye wander, and as far as its loop ever does (past that nothing is painted to be seen from close by: prune in flora.js) */
 RM=Math.max(W.reach,W.ring*1.36);
 /* the plants that stand up to it: their place, foot, height and half their width. A kelp reaches the surface and is gone round; all others it passes over */
 stems=[];trunks=[];all=[];nearBy=[];scan=0;plan=fresh();
 for(const p of W.plants){const d=W.flora[p.sp].def,h=lerp(d.h[0],d.h[1],p.s>.5?Math.min(1,(p.s-.5)*1.6):0)*1.1,kp=W.under&&h>4?standOf(d):null;
  if(kp)stems.push({x:p.x,z:p.z,y:p.y,h,lo:p.y+kp[0]*Math.min(h,W.surf-p.y),r0:kp[2],r1:kp[1]});else if(h>(W.under?.8:3.5))all.push({x:p.x,z:p.z,top:p.y+h,r:h*(d.w||.3)*.5});
  if(post&&!W.under&&h>3.5&&!d.small){const q=post(p);trunks.push({x:p.x,z:p.z,y:p.y,h:q[3]*.8,lo:1e9,r0:q[6],r1:q[6]})}}
 const [x,z,want,lx,lz,ly]=spot(e.t);e.x=x;e.z=z;e.y=e.yc=want;e.vy=0;e.lookY=ly;e.vl=0;e.base=known(e.t)}

/* HOW HIGH, off the loop: as high as the loop would go there (highAt), and over each single tree or coral, which the loop does not reckon with */
function high(x,z,sw){let h=highAt(W,x,z,sw[0],sw[1])[0];const m=W.under?1.6:4,r=W.under?1.5:4,out=W.under?6:16;let t=h;
 for(const p of nearBy){const d=Math.hypot(p.x-x,p.z-z);if(d<p.r+r+out&&p.top+m>h)t=Math.max(t,lerp(h,p.top+m,smooth(p.r+r+out,p.r+r,d)))}
 return W.under?Math.min(t,W.surf-3.5):t}
/* SENT to a place (goal) with a height of its own (y): over the last r1 units it sinks, or climbs, to that; clear of the ground, and of what stands close by. s: how many seconds from now, for a place that moves */
export const FOOT=u=>u?1.2:1.5;
export function lowest(W,x,z,c=FOOT(W.under),r=2.5){const g=groundAt,u=W.under;let m=Math.max(g(W,x,z),u?-1e9:SEA)+c;for(let k=0;k<6;k++){const a=k*TAU/6;m=Math.max(m,g(W,x+Math.cos(a)*r,z+Math.sin(a)*r)+c*.7)}return m}
function low(x,z,y){const u=W.under;let m=lowest(W,x,z);
 if(u)for(const p of nearBy){const d=Math.hypot(p.x-x,p.z-z);if(d<p.r+1.1)m=Math.max(m,lerp(m,p.top+.8,smooth(p.r+1.1,p.r+.3,d)))}
 return u?Math.min(Math.max(y,m),W.surf-2):Math.max(y,m)}
/* by hand: the least height there */
function least(x,z){const u=W.under,c=u?NEAR.sea:NEAR.land;let m=lowest(W,x,z,c,.8);if(!u)return m;
 for(const p of nearBy){const d=Math.hypot(p.x-x,p.z-z);if(d<p.r+1.8)m=Math.max(m,lerp(m,p.top+c,smooth(p.r+1.8,p.r+.3,d)))}
 return Math.min(m,W.surf-.9)}
function over(x,z,sw,s=0){const g=eye.goal;if(!g||g.y===undefined)return high(x,z,sw);const k=smooth(g.r0||3,g.r1||16,Math.hypot(x-g.x-(g.vx||0)*s,z-g.z-(g.vz||0)*s));return k>=1?high(x,z,sw):k<=0?low(x,z,g.y):lerp(low(x,z,g.y),high(x,z,sw),k)}
/* where it would go from a place and a speed with the carrot at (cx, cz) and that pushed on at (ux, uz) for hold seconds: n places, h seconds apart */
function ahead(x,z,vx,vz,cx,cz,ux,uz,hold,n,h,out){const a={d:x,v:vx,c:cx},b={d:z,v:vz,c:cz};
 for(let i=0;i<n;i++){const q=clamp(hold-i*h,0,h);a.c+=ux*q;b.c+=uz*q;follow(a,wp,h);follow(b,wp,h);out[i*2]=a.d;out[i*2+1]=b.d}return out}
const AH0=new Float64Array(24),AH1=new Float64Array(64);

/* BETWEEN THE KELPS. They reach the surface, so the eye has to go round them. Every fifth of a second it tries some ways a little to the side of what is
   wanted, and slower: one will do only if the eye, stopped right after, comes to rest without touching a kelp (so it can always at least stop), and the better
   the less it bends away and the further it could go on. Where a clump holds it up for longer than a moment it gives
   way to them less and less (steered by hand it keeps out of the stem alone, and so of the trunks on land), until it slips through between the blades, slowly, as the loop does now and then; never through a stem */
const SIDES=[0,.25,-.25,.5,-.5,.8,-.8,1.15,-1.15,1.6,-1.6,2.1,-2.1,2.7,-2.7],SLOWER=[1,.6,.3,.15],fresh=()=>({a:0,s:1,next:0,held:0});
function between(dt,x,y,z,vx,vz,cx,cz,ux,uz,far){const V=Math.hypot(ux,uz),hand=eye.hand,posts=hand&&!W.under?trunks:stems;if(!posts.length||V<.01)return[ux,uz];
 if((plan.next-=dt)<=0){plan.next=.2;const L=[],t=plan.held=far&&vx*ux+vz*uz<.2*V*V?plan.held+.2:Math.max(0,plan.held-.1);
  for(const s of posts){if(y-1.2>s.y+s.h)continue;const d=Math.hypot(s.x-x,s.z-z);if(d>26)continue;const r=hand?s.r0+.5:Math.max((y+1.5<s.lo?s.r0:s.r1)+1-.4*Math.max(0,t-1.5),s.r0);L.push([s.x,s.z,Math.min(r,d-.02)**2])}
  let best=1e9,pa=0,ps=0;
  const hit=(n,o)=>{for(let i=0;i<n;i++)for(const s of L)if((o[i*2]-s[0])**2+(o[i*2+1]-s[1])**2<s[2])return i;return n};
  if(!L.length){pa=0;ps=1}
  else for(const a of SIDES)for(const s of SLOWER){const cs=Math.cos(a)*s,sn=Math.sin(a)*s,wx=ux*cs-uz*sn,wz=uz*cs+ux*sn;
   let c=Math.abs(a)*.8+(1-s)*.9+Math.abs(a-plan.a)*.15;if(c>=best)continue;
   if(hit(16,ahead(x,z,vx,vz,cx,cz,wx,wz,.3,16,.3,AH1))<16)continue;
   c+=1.3*(1-hit(12,ahead(x,z,vx,vz,cx,cz,wx,wz,9,12,.3,AH1))/12);if(c<best){best=c;pa=a;ps=s}}
  plan.a=pa;plan.s=ps}
 const c=Math.cos(plan.a)*plan.s,s=Math.sin(plan.a)*plan.s;return[ux*c-uz*s,uz*c+ux*s]}

/* off the loop: from what moved it there */
function leave(){const e=eye,b=e.base;if(b){const f=[e.px,e.pz,e.gy,e.gp];for(let i=0;i<4;i++)shift(f[i],1,b.r[i],b.v[i],b.a[i],i<2?wp:wg)}
 e.free=e.over=true;plan.a=0;plan.next=0}
/* and to it again: of all its places the one that is near, lies the way the loop goes, and asks for little turning of the head. The loop goes on from there
   while the eye comes nearer, so it slides into it as a car does into a road. The head turns to where the loop will have it, not to a place it passes */
function bearing(t){const [x,z,,lx,lz,ly]=spot(t);return[x,z,Math.atan2(lx-x,-(lz-z)),Math.atan2(ly-eye.y,Math.hypot(lx-x,lz-z)),ly,lx-x,lz-z]}
const slowed=t=>1-DIP.slow*dipAt(W,eye.dir*t*TAU/eye.period);
const known=t=>{const h=.5,q=slowed(t),A=bearing(t-h),B=bearing(t),C=bearing(t+h),w=(v,i)=>i===2?B[2]+wrap(v[2]-B[2]):v[i],v=[],a=[];
 for(let i=0;i<5;i++){v.push((w(C,i)-w(A,i))/2/h*q);a.push((w(C,i)-2*B[i]+w(A,i))/h/h*q*q)}return{r:B,v,a,v2:true}};
function join(){const e=eye,N=156;let best=1e9,bt=e.t;
 for(let i=0;i<N;i++){const t=i/N*e.period,th=e.dir*t*TAU/e.period,[x,z]=trackAt(W,th),[x1,z1]=track(t+1),dx=x-e.px.c,dz=z-e.pz.c,d=Math.hypot(dx,dz),[lx,lz]=gazeAt(W,th);
  const c=d/(W.under?BACKSEA:BACK)+6*smooth(2,30,d)*(1-(dx*(x1-x)+dz*(z1-z))/(d*Math.hypot(x1-x,z1-z)||1))+.35*Math.abs(wrap(Math.atan2(lx-x,-(lz-z))-e.gy.c))/HOME;
  if(c<best){best=c;bt=t}}
 e.t=bt;const b=e.base=known(bt),far=Math.hypot(b.r[5],b.r[6]);
 /* the height it looks at follows the loop's as a spring, some way behind (ride): it starts as it would be by now */
 e.vl=b.v[4];e.lookY=b.r[4]-4*e.vl;b.r[3]=Math.atan2(e.lookY-e.y,far);b.v[3]=(e.vl-e.vy)/far*Math.cos(b.r[3])**2;b.a[3]=0;
 const f=[e.px,e.pz,e.gy,e.gp];for(let i=0;i<4;i++)shift(f[i],-1,b.r[i],b.v[i],b.a[i],i<2?wp:wg);
 const k=Math.round(e.gy.c/TAU)*TAU;e.gy.c-=k;e.gy.d-=k;e.free=e.hand=false;e.roll=e.rolled=0;e.go={d:1,v:0,c:1};plan.a=0}
/* a hand takes it over, wherever it is and whatever it was doing: it stays there, with its height and its lens */
export function take(){const e=eye;e.hand=true;e.calm=false;e.goal=e.gaze=null;e.idle=0}

/* ONE STEP. First where it is (ride), then main.js may have it look closer at something, then how its head is turned (head). pace: how much of its way along
   the loop it goes (less as it looks closer). It gives true at the moment the eye leaves the loop */
export function ride(dt,pace=1){const e=eye,U=W.under;let [kr,ka,ku]=e.push,left=false;
 /* the wheel past the widest lens: it is drawn back and up as by the keys, and softly comes to a stop */
 if(e.roll){const r=clamp(e.roll*2,-1,1);e.roll-=r*dt;if(Math.abs(e.roll)<.01)e.roll=0;ka-=r*.6;ku+=r*.8}
 const pushed=kr||ka||ku;
 if(e.held||e.keys||e.goal)e.idle=0;else e.idle+=dt;if(pushed||e.calm&&e.goal&&(e.turn[0]||e.turn[1]))take();else if(e.goal)e.hand=false;
 if((e.hand||e.goal&&!e.pause)&&!e.free){leave();left=true}
 else if(e.free&&!pushed&&!e.goal&&!e.pause&&e.idle>(e.hand?HOLD:WAIT)&&e.zoom<1.45)join();
 {const q=(e.hand||e.keys)&&e.idle<QUICK,k=Math.min(1,dt/.4);wp+=((q?WPH:WP)-wp)*k;wg+=((q?WGH:WG)-wg)*k}
 pace*=slowed(e.t);   /* low over the land it goes slower (reckoned once it is known where on the loop it is) */
 let X=0,Z=0,want=0,lv=null;
 if(!e.free){
  /* Space: the loop comes to a stop as softly as all else */
  e.go.c=e.pause?0:1;follow(e.go,1/.7,dt);e.t+=dt*pace*e.go.d;
  const [x,z,w,lx,lz,ly]=spot(e.t);X=x;Z=z;want=w;const h=Math.min(dt,.1),w0=.5;e.vl+=(w0*w0*(ly-e.lookY)-2*w0*e.vl)*h;e.lookY+=e.vl*h;e.look=[lx,lz]}
 const c=Math.hypot(e.px.c,e.pz.c),away=e.free||c>1e-6||Math.hypot(e.px.d,e.pz.d)>1e-6;
 if(away){let ux=0,uz=0,uy=0,x0=0,z0=0,vx=0,vz=0;
  if(e.free){
   /* pushed: ahead is where the head looks. Through a long lens it goes as much slower as that enlarges */
   let V=(e.calm?U?CALM.sea:CALM.go:U?FASTSEA:FAST)/e.zoom;
   if(pushed){/* it flies where it looks, up and down too; slower near the ground, and through a long lens, but not by all that the lens enlarges: what one looks at through it is far off */
    V=(U?FASTSEA:FAST)*Math.min(lerp(LOWPACE,1,smooth(0,U?4:8,e.y-least(X+e.px.d,Z+e.pz.d))),Math.pow(e.zoom,-.4));
    const l=Math.hypot(kr,ka,ku),s=Math.sin(e.gy.d),k=Math.cos(e.gy.d),cp=Math.cos(e.gp.d);V/=Math.max(1,l);ux=(s*cp*ka+k*kr)*V;uz=(-k*cp*ka+s*kr)*V;uy=(Math.sin(e.gp.d)*ka+ku*.7)*V}
   else if(e.goal&&!e.pause){const g=e.goal,dx=g.x+(g.vx||0)*2/wp-e.px.c,dz=g.z+(g.vz||0)*2/wp-e.pz.c,d=Math.hypot(dx,dz)||1e-9;
    /* a place that moves (vx, vz), as beside a school: the carrot goes as far ahead of it as the eye lags, and the eye goes along with it, at its pace also with the lens drawn in (run) */
    if(g.run)V=(e.calm?U?CALM.sea:CALM.go:U?RUNSEA:FAST)/e.near;
    const s=soft(d*.8,V);ux=dx/d*s+(g.vx||0);uz=dz/d*s+(g.vz||0);{const l=Math.hypot(ux,uz);if(l>V){ux*=V/l;uz*=V/l}}
    /* there, or as near as it can come */
    e.still=Math.hypot(e.px.v,e.pz.v)<(d<6?.5:.15)?e.still+dt:0;if(g.keep)g.there=d<.4&&Math.hypot(e.px.d-g.x,e.pz.d-g.z)<1.2||e.still>4;else if(d<.4&&e.still>0||e.still>4){e.goal=null;e.still=0}}}
  else{const [x1,z1]=track(e.t+.2),[x2,z2]=track(e.t-.2),g=pace*e.go.d/.4;vx=(x1-x2)*g;vz=(z1-z2)*g;x0=X+2*vx/wp;z0=Z+2*vz/wp;
   const s=c>1e-9?soft(c*.5,e.calm?U?CALM.backSea:CALM.back:U?BACKSEA:BACK)/c*e.go.d:0;ux=vx-e.px.c*s;uz=vz-e.pz.c*s}
  if(e.over){
   const x=X+e.px.d,z=Z+e.pz.d,wx=vx+e.px.v,wz=vz+e.pz.v,cx=x0+e.px.c,cz=z0+e.pz.c;
   /* the edge of what it may visit: it comes to a stop there, or goes on along it */
   if(e.free){const rx=e.px.c-W.mid[0],rz=e.pz.c-W.mid[1],r=Math.hypot(rx,rz)||1,o=(ux*rx+uz*rz)/r,most=RM-r;if(o>most){ux+=rx/r*(most-o);uz+=rz/r*(most-o)}}
   if(e.free||c>3||Math.hypot(e.px.d,e.pz.d)>3)[ux,uz]=between(dt,x,e.y,z,wx,wz,cx,cz,ux,uz,e.free?!e.goal||Math.hypot(e.goal.x-x,e.goal.z-z)>8:c>8);
   if((scan-=dt)<=0){scan=.3;nearBy=all.filter(p=>Math.abs(p.x-x)<85&&Math.abs(p.z-z)<85)}
   if(e.hand){
    /* by hand: it goes up and down as it is told, and the ground ahead lifts it only where it must; where it would have to climb faster than it can, it goes on the more slowly */
    const o=ahead(x,z,wx,wz,cx,cz,ux,uz,99,10,.6,AH0),h0=least(x,z),top=U?W.surf-.9:high(x,z,[1,1])+SKY,R=U?CLIMB*.6:CLIMB;let need=h0,f=1;
    for(let i=0;i<10;i++){const s=(i+1)*.6,h=least(o[i*2],o[i*2+1]),up=h-e.y;need=Math.max(need,h-R*.6*Math.max(0,s-2.8));if(up>0)f=Math.min(f,s/(1.6*Math.min(1,up/.6)+up/R))}
    const a=(need-e.yc)*4,b=(top-e.yc)*1.5;uy=Math.max(Math.min(uy,b<0?soft(b,R):b),a>0?soft(a,R):a);e.f=f;e.yc+=uy*dt;ux*=f;uz*=f}
   else{
   /* the ground ahead: it begins to rise in time, and where that is not enough it goes on the more slowly; it comes down only behind a hill */
   const sw=swellAt(W,e.dir*e.t*TAU/e.period),R=Math.min(e.calm?U?CALM.riseSea:CALM.rise:99,e.goal?U?2.2:Math.min(4.2,Math.sqrt(Math.max(4,58-e.px.v**2-e.pz.v**2))):U?RISESEA:RISE),o=ahead(x,z,wx,wz,cx,cz,ux,uz,99,10,.6,AH0);let to=over(x,z,sw),f=1;
   for(let i=0;i<10;i++){const s=(i+1)*.6,h=over(o[i*2],o[i*2+1],sw,s);to=Math.max(to,h-R*.5*Math.max(0,s-2.6));if(h-1.5>e.y)f=Math.min(f,s/(1.6+(h-1.5-e.y)/R))}
   e.f=f;e.yc+=soft((to-e.yc)*1.2,R)*dt;ux=vx+(ux-vx)*f;uz=vz+(uz-vz)*f}}
  e.px.c+=(ux-vx)*dt;e.pz.c+=(uz-vz)*dt;follow(e.px,wp,dt);follow(e.pz,wp,dt);
  /* back on the loop: from here its height is the loop's own again */
  if(!e.free&&e.over&&Math.hypot(e.px.c,e.pz.c)<.5&&Math.hypot(e.px.d,e.pz.d)<2){e.over=false;e.hr=e.yc-want}}
 else e.px=thing(),e.pz=thing();
 if(!e.over){if(Math.abs(e.hr)>1e-4)e.hr-=soft(e.hr*.5,1)*dt;else e.hr=0;e.yc=want+e.hr}
 /* the height is a damped spring too, so that a step in the ground ahead becomes a slow swell; off the loop, where it goes faster, a somewhat quicker one */
 {const h=Math.min(dt,.1),w=e.wy+=((e.over?.8:.5)-e.wy)*(e.over||e.wy>.5001?Math.min(1,dt/1.5):1);e.vy+=(w*w*(e.yc-e.y)-2*w*e.vy)*h;e.y+=e.vy*h;
  if(e.hand){const m=lowest(W,X+e.px.d,Z+e.pz.d,NEAR.least,.5);if(e.y<m){e.y=m;e.vy=Math.max(0,e.vy);e.hard=(e.hard||0)+1}}}   /* the last stop, over ground too rough for what it saw ahead (hard counts them, for measuring) */
 e.lx=X;e.lz=Z;e.x=X+e.px.d;e.z=Z+e.pz.d;
 if(e.free){e.yb=e.gy.d;e.pb=e.gp.d}
 else{const dx=e.look[0]-X,dz=e.look[1]-Z;e.yb=Math.atan2(dx,-dz);e.pb=Math.atan2(e.lookY-e.y,Math.hypot(dx,dz))}
 return left}
/* the head: dy and dp, how far it is turned to what it looks at more closely, and zoom, the lens, which makes the arrow keys as much slower. Off the loop it stays
   as it was left; on the loop it turns to where the loop looks, from WAIT less three seconds after the last hand on it, unless the
   eye is held (Space) */
export function head(dt,dy,dp,zoom,near=1){const e=eye,b=e.free?0:1;e.zoom=zoom;e.near=near;e.gy.c+=e.turn[0]*TURN/zoom*dt;e.gp.c+=e.turn[1]*TILT/zoom*dt;
 if(b&&!e.held&&!e.turn[0]&&!e.turn[1]){const v=e.base?Math.hypot(e.base.v[2],e.base.v[3]):0,m=e.calm?clamp(CALM.gaze*1.1-v,CALM.gaze*.25,CALM.gaze):clamp(6.6*TAU/360-v,HOME*.4,HOME),k=smooth(WAIT-3,WAIT+1,e.idle)*e.go.d*dt,l=Math.hypot(e.gy.c,e.gp.c)*.3,q=l>1e-9?soft(l,m)/l*.3*k:.3*k;e.gy.c-=e.gy.c*q;e.gp.c-=e.gp.c*q}   /* with what the loop turns it itself no faster than some seven degrees */
 if(e.gaze&&!b)look(dt,zoom);else e.gk=e.gs=0;
 const by=b*(e.yb+dy),bp=b*(e.pb+dp);if(e.turn[1]||!b)e.gp.c=clamp(e.gp.c,-1.1-bp,.8-bp);
 follow(e.gy,wg,dt);follow(e.gp,wg,dt);e.yaw=by+e.gy.d;e.pitch=clamp(bp+e.gp.d,-1.2,.9);
 /* how the loop moves it, for when it leaves */
 if(b&&dt>0){const r=[e.lx,e.lz,by,bp],o=e.base,v=o?r.map((q,i)=>(i===2?wrap(q-o.r[i]):q-o.r[i])/dt):[0,0,0,0];e.base={r,v,a:o&&o.v2?v.map((q,i)=>clamp((q-o.v[i])/dt,-.6,.6)):[0,0,0,0],v2:!!o}}}
/* to what it is sent to (gaze: yaw and pitch, and how fast they change, ry and rp): ahead of it by as much as the spring of the head lags, never faster than GAZE, and slowly to begin with. Once it has
   begun to turn one way round to a thing behind it, it goes on that way */
function look(dt,zoom){const e=eye,g=e.gaze;if(e.held||e.turn[0]||e.turn[1]||g.off){e.gk=0;return}e.gk=Math.min(1,e.gk+dt/2.5);
 const L=2/wg,m=(e.calm?Math.min(CALM.gaze,GAZE/zoom):GAZE/zoom)*smooth(0,1,e.gk),cp=Math.cos(e.gp.d);let a=wrap(g.yaw+g.ry*L-e.gy.c);if(Math.abs(a)>2.4&&e.gs&&Math.sign(a)!==e.gs)a+=e.gs*TAU;e.gs=Math.abs(a)>1?Math.sign(a):0;
 a=a*.9+g.ry;let b=(clamp(g.pitch,-1.1,.8)+g.rp*L-e.gp.c)*.9+g.rp;const l=Math.hypot(a*cp,b);if(l>m){a*=m/l;b*=m/l}e.gy.c+=a*dt;e.gp.c+=b*dt}
/* a hand on the picture turns it at once */
export function drag(dy,dp){const e=eye;if(e.calm&&e.goal||e.near>1.03)take();   /* while it looks closer by itself: from here on it is the hand's */
 e.gy.d+=dy;e.gy.c+=dy;const p=clamp(e.gp.c+dp,e.free?-1.1:-.9,e.free?.8:.9)-e.gp.c;e.gp.c+=p;e.gp.d+=p}
/* is it back on its loop after it was away, near enough for it to leave again by itself */
export const back=()=>!eye.free&&Math.hypot(eye.px.d,eye.pz.d)<2&&Math.hypot(eye.gy.d,eye.gp.d)<.06;
/* A WORLD THAT BEGINS OFF THE LOOP (first in world.js): the eye stands at (x, z) at height y, its head turned as given, calm, and stays (goal.park) until main.js lets it go: then it makes for its loop */
export function park(x,z,y,yaw,pitch){const e=eye;leave();e.calm=true;nearBy=all.filter(p=>Math.abs(p.x-x)<85&&Math.abs(p.z-z)<85);
 e.px={d:x,v:0,c:x};e.pz={d:z,v:0,c:z};e.gy={d:yaw,v:0,c:yaw};e.gp={d:pitch,v:0,c:pitch};e.x=x;e.z=z;e.y=e.yc=y;e.vy=0;e.yb=e.yaw=yaw;e.pb=e.pitch=pitch;e.goal={x,z,y,r1:16,keep:true,park:true,there:true,vx:0,vz:0};e.still=0}
