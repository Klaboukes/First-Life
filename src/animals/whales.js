// Whales and dolphins: how each kind is built, how it comes up to breathe and goes down again, and how it is painted.
// A kind is built on the frame of its genus: how deep and broad its body is and where, its head (a rorqual's flat pointed one, a gray
// whale's narrow one, a bowhead's great bowed jaw, a sperm whale's box, a beluga's and a dolphin's melon and beak, a porpoise's round one),
// its fin on the back (a dolphin's tall and curved, a rorqual's small and far back, a humpback's on its hump; none on a bowhead, a gray
// whale, a beluga or a narwhal), its flippers and its flukes; and how it breathes: how many breaths before it dives, how much of its back
// shows, how steeply it goes down, whether its flukes lift as it does, whether it leaps, and the blow it makes (a humpback's bushy one, a
// fin whale's tall column, a gray whale's heart, a bowhead's V).
// At the surface each animal goes along a way in the water whose height rises to a breath and falls again, and every part of its body
// follows the head along it, as a train its rails: so the back rolls through the surface from the head to the tail, and on a deep dive the
// back arches and the tail stock, and a humpback's flukes, lift out as it goes down. What is under the water is not seen (FLOAT in
// brush.js): the body meets the water in one line. Under water (the deep) the same animals swim with fishes.js and are painted whole here.
import {TAU,SEA,lerp,smooth,mul,mix3} from '../world/world.js';
import {put,lie,U as UNI} from '../paint/brush.js';
import {H,lit,cam,LIGHT,SUNH,UNDER,GLINT} from '../paint/paint.js';
import {fishFrame} from './fishes.js';

const rnd=Math.random,PI=Math.PI,clamp=(x,a,b)=>x<a?a:x>b?b:x,ONE=[1,1,1],N=10;
const cap=c=>{const m=Math.max(c[0],c[1],c[2]);if(m>1.2){const k=1.2/m;c[0]*=k;c[1]*=k;c[2]*=k}return c};
const hash=x=>{const v=Math.sin(x*12.9898)*43758.5453;return v-Math.floor(v)};

/* THE FRAMES. Lengths in shares of the kind's length (nature.js: size), heights in shares of its depth.
   deep: how deep the body is; wd: how broad, in shares of its depth; mx: where it is deepest; h0: how deep the snout is (a sperm whale's
   box: nearly all); ped: the tail stock; tl: how long the flukes are from notch to tip, span: from tip to tip; head: its kind (rostrum,
   narrow, bow, box, melon, round), beak: how long a beak is, ns: where the body begins behind it (the crease under the melon), mel: how far the forehead bulges, knob: a humpback's knobs; rag: flukes with a ragged edge; dor: the fin on the back
   [from, to, height, how far behind its base the tip is raked]; hump: a low hump before it or in its place; knuck: how many knuckles
   along the tail stock; ridge: a low ridge on the back; tusk: a narwhal's; pec: the flippers [where, how long (of the length), pale];
   blow: its kind (bush, column, low, heart, v, slant, puff) and bh how tall (metres); hole: where the blowhole is.
   How it surfaces: v its pace (m/s), a how steeply it comes up and goes down to breathe (degrees), show how much of its depth shows at a
   breath, nb how many breaths before a dive, ib the seconds between them, dive how long it stays down, dang how steeply it dives, fl how
   far the tail lifts as it does (radians: the flukes show), leap how often a breath is a leap, lh how high, spin how often it turns over
   in the air */
const BASE={deep:.18,wd:.95,mx:.34,h0:.12,ped:.1,tl:.12,span:.25,head:'rostrum',beak:0,ns:0,mel:0,rag:0,knob:0,dor:null,hump:0,knuck:0,ridge:0,tusk:0,pec:[.27,.1,0],
 blow:'',bh:0,hole:.2,v:1.6,a:15,show:.3,nb:[3,5],ib:14,dive:[50,80],dang:35,fl:0,leap:0,lh:0,spin:0};
const BUILD={
 humpback:{deep:.24,mx:.36,h0:.1,knob:1,rag:1,dor:[.64,.7,.14,.025],hump:.12,pec:[.3,.31,1],span:.33,blow:'bush',bh:4,hole:.22,v:1.7,a:17,show:.33,nb:[3,5],ib:13,dive:[55,85],dang:62,fl:.85},
 rorqual:{deep:.16,mx:.33,h0:.07,dor:[.7,.75,.22,.05],span:.24,blow:'column',bh:6,v:2.6,a:12,show:.25,nb:[3,5],ib:13,dive:[50,75],dang:30},
 minke:{deep:.19,dor:[.64,.69,.26,.05],blow:'low',bh:2,v:2.2,a:16,show:.27,nb:[2,4],ib:9,dive:[35,55]},
 gray:{deep:.21,mx:.38,h0:.1,head:'narrow',hump:.1,knuck:8,span:.26,blow:'heart',bh:3.5,v:1.9,a:15,show:.3,ib:14,dive:[45,70],dang:50,fl:.65},
 bowhead:{deep:.32,mx:.42,h0:.22,head:'bow',span:.36,blow:'v',bh:5,hole:.24,v:1.2,a:12,show:.42,nb:[3,6],dive:[55,85],dang:55,fl:.7},
 sperm:{deep:.22,wd:.72,mx:.22,h0:.44,head:'box',dor:[.62,.7,.07,.01],knuck:5,span:.26,pec:[.3,.06,0],blow:'slant',bh:4,hole:.02,fl:.6},
 beluga:{deep:.24,mx:.4,h0:.5,ped:.2,head:'melon',beak:.025,ns:.025,mel:.3,ridge:1,span:.2,pec:[.22,.1,0],blow:'puff',bh:1.1,hole:.12,v:1.5,a:18,show:.4,nb:[2,4],ib:8,dive:[25,40],dang:30},
 narwhal:{deep:.23,mx:.4,h0:.42,ped:.2,head:'round',mel:.12,ridge:1,tusk:1,span:.23,pec:[.2,.08,0],blow:'puff',bh:1,hole:.12,v:1.5,a:18,show:.36,nb:[2,4],ib:8,dive:[25,40]},
 dolphin:{deep:.24,mx:.38,h0:.34,ped:.19,head:'melon',beak:.065,ns:.065,mel:.2,dor:[.42,.54,.42,.08],span:.27,pec:[.27,.13,0],hole:.12,v:2.4,a:18,show:.5,nb:[1,3],ib:6,dive:[10,20],dang:30,leap:.25,lh:.8},
 spinner:{deep:.19,beak:.105,ns:.105,mel:.16,dor:[.44,.54,.45,.02],v:2.6,leap:.5,lh:1.1,spin:1},
 whitesided:{deep:.25,beak:.03,ns:.03,mel:.14,dor:[.41,.54,.52,.13],v:2.6,leap:.35,lh:.9},
 porpoise:{deep:.26,mx:.42,h0:.46,head:'round',beak:0,ns:0,mel:.1,dor:[.46,.56,.3,.02],span:.25,v:1.6,a:20,show:.45,nb:[2,4],ib:5,dive:[8,14],leap:0},
 irrawaddy:{deep:.25,mx:.4,h0:.5,head:'round',beak:0,ns:0,mel:.22,dor:[.56,.64,.18,.05],v:1.3,a:16,show:.4,nb:[2,3],ib:6,dive:[10,18],leap:0}};
/* which frame a genus is built on (and the frame of its own that it has besides), and a species that differs from its genus */
const KIND={Megaptera:['humpback'],Balaenoptera:['rorqual'],Eschrichtius:['gray'],Balaena:['bowhead'],Physeter:['sperm'],Delphinapterus:['beluga'],Monodon:['narwhal'],
 Tursiops:['dolphin'],Delphinus:['dolphin'],Stenella:['dolphin','spinner'],Lagenorhynchus:['dolphin','whitesided'],Phocoena:['dolphin','porpoise'],Orcaella:['dolphin','irrawaddy']};
const SPEC={'Balaenoptera acutorostrata':'minke'};
function build(d){const g=d.latin.split(' ')[0],k=KIND[g]||['dolphin'],B={...BASE};for(const n of k)Object.assign(B,BUILD[n]);if(SPEC[d.latin])Object.assign(B,BUILD[SPEC[d.latin]]);
 if(d.deep)B.deep=d.deep;B.kind=k[k.length-1];B.genus=g;B.belly=d.col2||mix3(d.col,ONE,.35);return B}
const frame=d=>d._w||(d._w=build(d));
export const whaleFrame=frame;
export const isWhale=d=>d.form==='whale'||d.form==='dolphin'||(d.form==='school'&&!!KIND[d.latin.split(' ')[0]]);

/* half the depth of the body at u (in shares of its depth): from the snout it fills out to mx, then tapers to the tail stock */
function hd(B,u){const e=1-B.tl;if(u<B.mx)return .5*lerp(B.h0,1,Math.pow(Math.sin(PI/2*Math.max(u-B.ns,0)/(B.mx-B.ns)),.7));
 if(u<e){const t=(u-B.mx)/(e-B.mx);return .5*(1-(1-B.ped)*Math.pow(t,1.6))}return .5*B.ped}
/* half its breadth at u, in metres: the tail stock is narrow from side to side */
const hw=(B,u,D)=>hd(B,u)*D*B.wd*(u>B.mx?lerp(1,.4,smooth(B.mx,1-B.tl,u)):1);

/* THE WAY IT GOES. Round a ring of open water that is deep enough along all of it (the largest that fits, near where the world put the
   group), each animal of a group at its own place along it and a little to the side, one following the other */
function ring(G,d,B,L){const need=d.hab==='channel'?1.6:L>=5?4:2.5,R0=d.hab==='channel'?14:L>=5?lerp(45,70,rnd()):lerp(30,50,rnd());
 const fit=(cx,cz,R)=>{let n=0;for(let k=0;k<48;k++){const t=k/48*TAU;if(H(cx+Math.cos(t)*R,cz+Math.sin(t)*R)<SEA-need)n++}return n/48};
 let best=null,bs=-1;
 for(const k of [1,.8,.62,.48,.36,.26]){const R=Math.max(R0*k,L*1.6);for(let c=0;c<7;c++){const an=c*TAU/6,o=c?R*.6:0,cx=G.x+Math.cos(an)*o,cz=G.z+Math.sin(an)*o,s=fit(cx,cz,R)+k*.001;if(s>bs){bs=s;best=[cx,cz,R]}}if(bs>=1)break}
 return{cx:best[0],cz:best[1],R:best[2],dir:rnd()<.5?1:-1,a0:rnd()*TAU,need}}
/* where on its way a place X is (into WP: x, z, and which way it heads); lat: how far to the side */
const WP=[0,0,0];
function wayAt(rt,X,lat){if(rt.line){if(rt.x0===undefined)rt.x0=X;X-=rt.x0;WP[0]=rt.cx+Math.cos(rt.h)*X-Math.sin(rt.h)*lat;WP[1]=rt.cz+Math.sin(rt.h)*X+Math.cos(rt.h)*lat;WP[2]=rt.h;return}
 const th=rt.a0+rt.dir*X/rt.R,r=rt.R+lat*rt.dir;WP[0]=rt.cx+Math.cos(th)*r;WP[1]=rt.cz+Math.sin(th)*r;WP[2]=th+rt.dir*PI/2}

/* THE HEIGHTS ALONG THE WAY, shared by a group: keys, each the end of a stretch [x, y, q0, q1, type]. In a stretch the height goes from
   the last key's to this one's, its slope rising smoothly to the most it takes over q0 of it, and falling back to level over q1: so
   neither the slope nor how fast it bends ever jumps. Type 2 is the stretch down into a dive. A leap is five keys that know each other by
   the same id (lid): 3 a run down to gather speed, 1 up and out to the top (y for one that leaps, yr for one that rolls), 4 down and in, 5 up
   to just under the surface again. In the air it goes as a thing thrown: at an even pace over the water (vx) along a parabola that gravity
   bends (pa: 1 the parabola ends the stretch, 2 it begins it; its first fifth or so, as the body leaves the water, is rounded: PE) */
const PE=.25,PK=1/(2*PE-PE*PE),PC=2*PK*PE,arc=w=>{const b=1-PE;return w<b?PC*w*w/2:PC*b*b/2+w-b-PK*(PE**3-(1-w)**3)/3},PJ=arc(1),GR=9.81;
const ease=x=>x*x*x-x*x*x*x/2;
function prof(t,q0,q1,pa){const F0=pa===2?arc:ease,F1=pa===1?arc:ease,a0=pa===2?PJ:.5,a1=pa===1?PJ:.5,m=1-q0-q1;let g;
 if(t<q0)g=q0*F0(t/q0);else if(t<=1-q1)g=q0*a0+t-q0;else g=q0*a0+m+q1*(a1-F1((1-t)/q1));return g/(q0*a0+m+q1*a1)}
/* a bout: some breaths, then a dive and a long stretch down, and up again to just under the surface */
function bout(G,B,D,L,show){const K=G.keys,last=K[K.length-1];let x=last.x;const ta=Math.tan(B.a*PI/180),yc=-(D*.5+.5+.05*L),yp=-D*.5+B.show*D,yd=-(L*.6+5),up=(yc-yd)/(.5*Math.tan(.35));
 const key=(dx,y,q0=.5,q1=.5,t=0,yr=y,o)=>{x+=Math.max(dx,.5);K.push({x,y,q0,q1,t,yr,id:G.kid++,...o})};
 if(last.y<yc-.5)key(up,yc);
 const n=show?2:B.nb[0]+Math.floor(rnd()*(B.nb[1]-B.nb[0]+1));
 for(let i=0;i<n;i++){const lastB=i===n-1,dr=(yp-yc)/(.5*ta),leap=B.leap>0&&!lastB,ya=D*.5+B.lh*(.8+.4*rnd());
  key(Math.max(.5,(show?B.ib*.6:B.ib*(.8+.4*rnd()))*B.v-(leap?16:2*dr)),yc);
  /* a leap, at 45 degrees out of the water: the pace is what carries it as high as ya */
  if(leap){const up=4,st=.6,yl=-(up/2+st),pa=ya/PJ,dl=up+st+pa,o={lid:G.kid,vx:Math.sqrt(GR*pa/PC),pw:pa};
   key(4.5,yl,.5,.5,3,yc,o);key(dl,ya,up/dl,pa/dl,1,yp,{...o,pa:1});key(dl,yl,pa/dl,up/dl,4,yc,{...o,pa:2});key(5,yc,.5,.5,5,yc,o);continue}
  key(dr,lastB?yp+.12*D:yp);
  if(!lastB)key(dr,yc);
  else{/* the dive: from level it bends down quickly (over some third of its length), then goes straight down */
   const dy=yp+.12*D-yd,tn=Math.tan(B.dang*PI/180),r0=Math.max(.9*L,6)*B.dang*PI/180;let dx=dy/tn/.7,q0=.3;for(let k=0;k<4;k++){q0=clamp(r0/dx,.05,.65);dx=dy/tn/(1-q0/2-.125)}
   G.dv.push(x);key(dx,yd,q0,.25,2);key((show?8:B.dive[0]+rnd()*(B.dive[1]-B.dive[0]))*B.v-dx-up,yd)}}}
/* where its way takes it in so many seconds (into o: x, z, and how fast it goes there, x and z) */
export function sails(G,a,s,o){const B=frame(G.d),X=a.X+B.v*.95*s-G.d.size*.2;wayAt(G.rt,X,a.lat);o[0]=WP[0];o[1]=WP[1];o[2]=Math.cos(WP[2])*B.v;o[3]=Math.sin(WP[2])*B.v;return o}
/* when this animal will show at the surface in the seconds to come, for the eye that waits for it (visit.js): of each breath how many seconds from now, and where */
export function breaths(G,a,secs){const B=frame(G.d),L=G.d.size,D=B.deep*L,K=G.keys,o=[];if(!K)return o;while(K[K.length-1].x<a.X+secs*B.v*1.2)bout(G,B,D,L,false);
 let t=0,x=a.X,y=K[a.kp-1]?K[a.kp-1].y:K[a.kp].y;for(let i=a.kp;i<K.length&&t<secs;i++){const k=K[i];if(runs(a,k)){const x0=K[i-1]?K[i-1].x:x;for(let j=0;j<8;j++)t+=(k.x-x)/8/lerp(B.v,k.vx,rush(k,(lerp(x,k.x,(j+.5)/8)-x0)/(k.x-x0)))}
  else t+=Math.hypot(k.x-x,i>a.kp?yK(a,k)-y:0)/B.v;x=k.x;y=yK(a,k);if(y>-D*.5){wayAt(G.rt,x-L*.3,a.lat);o.push([t,WP[0],WP[1]])}}return o}
/* the height of the way at X for this animal: from its keys (kp: the stretch it is in) */
function yAt(G,a,X){const K=G.keys;while(a.kp<K.length-1&&K[a.kp].x<=X)a.kp++;const k1=K[a.kp],k0=K[a.kp-1]||k1;if(k1===k0||X>=k1.x)return yK(a,k1);
 const t=clamp((X-k0.x)/(k1.x-k0.x),0,1);return lerp(yK(a,k0),yK(a,k1),prof(t,k1.q0,k1.q1,k1.pa))}
/* the same anywhere along the way, for the body: the stretch found by halving */
function yAny(G,a,X){const K=G.keys;let lo=0,hi=K.length-1;if(X>=K[hi].x)return yK(a,K[hi]);if(X<=K[0].x)return yK(a,K[0]);
 while(hi-lo>1){const m=(lo+hi)>>1;if(K[m].x<=X)lo=m;else hi=m}const k0=K[lo],k1=K[hi],t=(X-k0.x)/(k1.x-k0.x);return lerp(yK(a,k0),yK(a,k1),prof(t,k1.q0,k1.q1,k1.pa))}
/* does this animal leap at this key; and how much of the pace of a leap it has, t of the way along the stretch to it */
const runs=(a,k)=>k.lid!==undefined&&hash(a.sd*97.1+k.lid*13.7)<a.lp;
const rush=(k,t)=>k.t===3?smooth(0,1,t):k.t===5?1-smooth(0,1,t):1;
const yK=(a,k)=>k.lid!==undefined&&!runs(a,k)?k.yr:k.y;

/* WHAT ONE ANIMAL DOES at the surface, each frame: the group goes on along its way; each animal keeps the heights its head has passed
   (ty, and the length along them, tA), and its body is laid along them, each part as far behind the head as it is along the body.
   Out: the spine, from the snout (0) to the tips of the flukes (N), in a.P, with which way is forward (a.F), up (a.U) and to its right
   (a.R) at each place */
export function surface(G,d,time,dt){const B=frame(d),L=d.size;
 if(!G.rt){G.rt=G.show?{line:1,cx:G.x,cz:G.z,h:G.list[0].h||0,dir:1,need:2.5}:ring(G,d,B,L);G.keys=[{x:-4*L,y:-(L*.6+5),q0:.5,q1:.5,t:0,yr:-(L*.6+5),id:0}];G.kid=1;G.dv=[];
  G.X=0;bout(G,B,B.deep*L,L,!!G.show);G.X=G.show?G.keys[1].x+2:G.keys[1].x+rnd()*(G.keys[G.keys.length-1].x-G.keys[1].x);
  const gap=L>=5?L*1.7:L*1.4;G.list.forEach((a,i)=>{a.off=G.show?0:i*gap*(.8+.4*rnd())+(L<5?rnd()*6:0);a.lat=G.show?0:(i?(rnd()-.5)*(L>=5?L*.9:7):0);a.lp=G.leap?1:B.leap;
   a.kp=1;a.dX=L/600;a.tn=0;a.tx0=0;a.ty=new Float32Array(1600);a.tA=new Float64Array(1600);a.P=new Float32Array(3*N+3);a.F=new Float32Array(3*N+3);a.U=new Float32Array(3*N+3);a.R=new Float32Array(3*N+3);a.yb=-9;a.ysn=-9;a.blows=[];a.marks=[];a.spl=[];a.top=-9;a.X=G.X-a.off})}
 /* each goes on at its pace along the way, slower over the ground where it goes down a slope (its pace is along the way). One that has
    leapt is ahead of its place in the pod: it goes a little slower until the others are up with it, and they a little faster */
 let mean=0;for(const a of G.list)mean+=(a.X+a.off)/G.list.length;
 if(!G.hold)for(const a of G.list){const sl=a.tn>1?(a.ty[a.tn-1]-a.ty[a.tn-2])/a.dX:0,want=B.v*(B.leap>0&&!G.show?1-clamp((a.X+a.off-mean)*.06,-.3,.3):1),k=Math.min(1,Math.min(dt,.1)*.7);
  /* its pace along the way eased in two stages, so that not even how fast it speeds up jumps; over the ground it goes slower where the way is steep */
  if(a.vv===undefined)a.vv=a.v1=want;a.v1+=(want-a.v1)*k;a.vv+=(a.v1-a.vv)*k;let v=a.vv/Math.sqrt(1+sl*sl);
  const k1=G.keys[a.kp],k0=G.keys[a.kp-1];if(k0&&runs(a,k1)&&a.xm!==undefined){/* it is the middle of the body that flies as a thing thrown, not the snout */
   const j=clamp(Math.floor((a.xm-a.tx0)/a.dX),0,a.tn-2),sm=(a.ty[j+1]-a.ty[j])/a.dX;v=lerp(v,k1.vx*Math.sqrt((1+sm*sm)/(1+sl*sl)),rush(k1,clamp((a.X-k0.x)/(k1.x-k0.x),0,1)))}
  a.X+=v*Math.min(dt,.1)}
 let x0=1e9,x1=-1e9;for(const a of G.list){x0=Math.min(x0,a.X);x1=Math.max(x1,a.X)}
 /* more keys ahead of the first, fewer behind the last */
 const lead=x1+3*L;while(G.keys[G.keys.length-1].x<lead)bout(G,B,B.deep*L,L,!!G.show);
 if(G.keys.length>60&&G.list.every(a=>a.kp>45))   /* a leap is five keys close together: enough of them stay for the tail, and for the dives behind it */
 {G.keys.splice(0,30);for(const a of G.list)a.kp-=30;G.dv=G.dv.filter(x=>x>x0-L*20)}
 for(const a of G.list)follow(G,a,d,B,L,time)}
function follow(G,a,d,B,L,time){const X=a.X,dX=a.dX,rt=G.rt;
 if(a.tn===0){a.tx0=X-1.3*L;a.kp=1;a.ty[0]=yAt(G,a,a.tx0);a.tA[0]=0;a.tn=1}
 while(a.tx0+(a.tn-1)*dX<X+dX){if(a.tn>=1600){a.ty.copyWithin(0,800);a.tA.copyWithin(0,800);a.tx0+=800*dX;a.tn-=800}
  const j=a.tn,y=yAt(G,a,a.tx0+j*dX);a.ty[j]=y;a.tA[j]=a.tA[j-1]+Math.hypot(dX,y-a.ty[j-1]);a.tn++}
 const P=a.P,F=a.F,U=a.U,R=a.R,fh=(X-a.tx0)/dX,jh=Math.min(Math.floor(fh),a.tn-2),uh=fh-jh,Ah=lerp(a.tA[jh],a.tA[jh+1],uh);let j=jh,top=-9;
 for(let i=0;i<=N;i++){const tA=Ah-i/N*L;if(a.tA[j]>tA){let lo=0,hi=j;while(hi-lo>1){const m=(lo+hi)>>1;if(a.tA[m]>tA)hi=m;else lo=m}j=lo}const f=clamp((tA-a.tA[j])/((a.tA[j+1]-a.tA[j])||1),0,1),Xi=a.tx0+(j+f)*dX,y=yAny(G,a,Xi);
  if(G.show===1)rt.x0=0;wayAt(rt,G.show===1?Xi-X:Xi,a.lat);P[i*3]=WP[0];P[i*3+1]=SEA+y;P[i*3+2]=WP[1];if(i===5)a.xm=Xi}
 /* the tail on a deep dive: it straightens out from the tail stock and lifts as the body goes down, so that the flukes rise from the water
    and slide down into it */
 if(B.fl>0){const k=7,Xk=a.xm-.2*L;let w=0;for(const x0 of G.dv)w=Math.max(w,smooth(x0-.4*L,x0+.15*L,Xk)*(1-smooth(x0+2*L,x0+3*L,Xk)));
  if(w>0){const o=k*3,dx=P[o-3]-P[o+3],dy=P[o-2]-P[o+4],dz=P[o-1]-P[o+5],dh=Math.hypot(dx,dz)||1e-6,r=Math.atan2(dy,dh)-B.fl*w,ph=r>-1?r:-1-.45*Math.tanh((-1-r)/.45),c=Math.cos(ph),s=Math.sin(ph);
   for(let i=k+1;i<=N;i++){const q=(i-k)/N*L,p=i*3;P[p]=lerp(P[p],P[o]-dx/dh*c*q,w);P[p+1]=lerp(P[p+1],P[o+1]-s*q,w);P[p+2]=lerp(P[p+2],P[o+2]-dz/dh*c*q,w)}}}
 frames(a,B,L);
 /* a spinner dolphin turns over in the air */
 if(B.spin&&a.lp>0){const K=G.keys;let r=0;for(let k=Math.max(1,a.kp-3);k<K.length&&K[k-1].x<a.xm+L;k++){const kk=K[k];if(kk.t===1&&runs(a,kk))r+=TAU*smooth(kk.x-kk.pw,kk.x+kk.pw,a.xm)}
  if(r)spin(a,r)}
 for(let i=0;i<=N;i++)top=Math.max(top,P[i*3+1]+Math.abs(U[i*3+1])*hd(B,i/N)*B.deep*L);a.top=top;
 /* the blow: once each time the blowhole comes out of the water; and where the tail goes down after a roll, a smooth patch on the water */
 if(B.blow){const i=Math.round(B.hole*N),yb=P[i*3+1]+U[i*3+1]*hd(B,B.hole)*B.deep*L;if(yb>SEA-.05&&a.yb<=SEA-.05&&U[i*3+1]>.6&&P[1]<SEA+.5){a.blows.push({t:time,x:P[i*3],z:P[i*3+2],fx:F[i*3],fz:F[i*3+2]});if(a.blows.length>3)a.blows.shift()}a.yb=yb}
 const yt=P[N*3+1];if(L>=4&&a.ytl>SEA&&yt<=SEA){a.marks.push({t:time,x:P[N*3],z:P[N*3+2],r:L*.25});if(a.marks.length>3)a.marks.shift()}a.ytl=yt;
 /* a leap ends in a splash: where the snout of one that flew goes back into the water (k: how large, by the animal's size) */
 const ys=P[1];if(a.ysn>SEA&&ys<=SEA&&F[1]<-.25&&top>SEA+B.deep*L*.7){a.spl.push({t:time,x:P[0],z:P[2],fx:F[0],fz:F[2],k:Math.sqrt(L/2.8)*(.85+.3*hash(a.sd*53.1+time))});if(a.spl.length>2)a.spl.shift()}a.ysn=ys}
/* forward, up and right at each place of the spine */
function frames(a,B,L){const P=a.P,F=a.F,U=a.U,R=a.R;
 for(let i=0;i<=N;i++){const p=Math.max(i-1,0)*3,q=Math.min(i+1,N)*3,o=i*3;let fx=P[p]-P[q],fy=P[p+1]-P[q+1],fz=P[p+2]-P[q+2];const l=Math.hypot(fx,fy,fz)||1;fx/=l;fy/=l;fz/=l;F[o]=fx;F[o+1]=fy;F[o+2]=fz;
  /* up: square to forward, in the upright plane that holds it */
  let ux=-fx*fy,uy=1-fy*fy,uz=-fz*fy;const ul=Math.hypot(ux,uy,uz);if(ul<1e-3){ux=U[o-3]||0;uy=U[o-2]||1;uz=U[o-1]||0}else{ux/=ul;uy/=ul;uz/=ul}U[o]=ux;U[o+1]=uy;U[o+2]=uz;
  R[o]=fy*uz-fz*uy;R[o+1]=fz*ux-fx*uz;R[o+2]=fx*uy-fy*ux}}
function spin(a,r){const U=a.U,R=a.R,c=Math.cos(r),s=Math.sin(r);for(let i=0;i<=N;i++){const o=i*3;for(let k=0;k<3;k++){const u=U[o+k],w=R[o+k];U[o+k]=u*c+w*s;R[o+k]=w*c-u*s}}}

/* UNDER WATER the animal swims with fishes.js (swim): its spine from where it is and how it heads and pitches, the beat of its flukes up
   and down, and how it curls into a turn */
export function underSpine(a,d){const B=frame(d),fb=fishFrame(d),S=d.size*a.s,L=S;if(!a.P){a.P=new Float32Array(3*N+3);a.F=new Float32Array(3*N+3);a.U=new Float32Array(3*N+3);a.R=new Float32Array(3*N+3)}
 const ch=Math.cos(a.h),sh=Math.sin(a.h),pt=a.pt||0,cp=Math.cos(pt),sp=Math.sin(pt),Fx=ch*cp,Fy=sp,Fz=sh*cp,Ux=-ch*sp,Uy=cp,Uz=-sh*sp,Rx=-sh,Rz=ch,TH=TAU*a.cl,AM=a.am,KB=clamp((a.k||0)*1.3,-.5/S,.5/S);
 for(let i=0;i<=N;i++){const u=i/N,f=S*(.5-u),up=S*fb.amp*AM*(fb.h0+(1-fb.h0)*Math.pow(u,fb.bp))*Math.sin(TH-fb.kw*u),q=S*(u-.45),sd=KB*q*q*.5,o=i*3;
  a.P[o]=a.x+Fx*f+Ux*up+Rx*sd;a.P[o+1]=a.y+Fy*f+Uy*up;a.P[o+2]=a.z+Fz*f+Uz*up+Rz*sd}
 frames(a,B,L);a.top=-1e9}

/* THE PAINT. A stroke through three points, each given by how far along the body it is (u, from the snout), how far up (v, in shares of
   its depth) and to its right (w, metres), on the spine; lift brings it toward the eye by that share of the length, so that what lies on
   the body is painted over it. Above the water a stroke that lies wholly under it is not put down at all */
let LY=null,OP=1,BT=0,SD=0,ID=0,EX=0,EY=0,EZ=0,LL=1,DD=1,A=null,BF=BASE,DRY=false;
const TE=[0,0,1],FR=[0,0,0,0,0,0,0,0,0,0,0,0],P0=[0,0,0],P1=[0,0,0],P2=[0,0,0],NV=[0,0,0],NL=[0,0,0];
/* the spine at u (into FR: place, forward, up, right) */
function loc(u){const f=clamp(u,0,1)*N,i=Math.min(Math.floor(f),N-1),t=f-i,o=i*3,P=A.P,F=A.F,U=A.U,R=A.R,ex=u<0?u*LL:u>1?(u-1)*LL:0;
 for(let k=0;k<3;k++){FR[3+k]=lerp(F[o+k],F[o+3+k],t);FR[6+k]=lerp(U[o+k],U[o+3+k],t);FR[9+k]=lerp(R[o+k],R[o+3+k],t);FR[k]=lerp(P[o+k],P[o+3+k],t)-FR[3+k]*ex}}
function at(u,v,w,o){loc(u);const up=v*DD;for(let k=0;k<3;k++)o[k]=FR[k]+FR[6+k]*up+FR[9+k]*w}
function K(u0,v0,w0,u1,v1,w1,u2,v2,w2,w,c1,c2,shape,dry,lift,op){const id=ID++;if(op<=.004)return -1;at(u0,v0,w0,P0);at(u1,v1,w1,P1);at(u2,v2,w2,P2);
 if(DRY&&Math.max(P0[1],P1[1],P2[1])+w*.5<SEA)return -1;const ex=EX*lift,ey=EY*lift,ez=EZ*lift;
 return put(LY,P0[0]+ex,P0[1]+ey,P0[2]+ez,P1[0]+ex,P1[1]+ey,P1[2]+ez,P2[0]+ex,P2[1]+ey,P2[2]+ez,w,c1,c2,shape,BT,dry,OP*op,(SD+id*.0731)%1)}
/* a direction in the body's own frame at u (forward, up, right), and how far it faces the eye */
function nw(u,nf,nu,ns){loc(u);for(let k=0;k<3;k++)NV[k]=FR[3+k]*nf+FR[6+k]*nu+FR[9+k]*ns;return NV[0]*TE[0]+NV[1]*TE[1]+NV[2]*TE[2]}
/* the last stroke lies in that plane, tilted a little toward the eye, so that edge-on it is a thin line and never nothing */
function lay(i,u,nf,nu,ns,tilt=.22){if(i<0)return;const e=nw(u,nf,nu,ns),t=e<0?-tilt:tilt;for(let k=0;k<3;k++)NL[k]=NV[k]+TE[k]*t;const l=Math.hypot(NL[0],NL[1],NL[2]);NL[0]/=l;NL[1]/=l;NL[2]/=l;lie(LY,i,NL)}
const side=(i,u)=>lay(i,u,0,0,1),flat=(i,u)=>lay(i,u,0,1,0),across=(i,u)=>lay(i,u,1,0,0);
const C=(al,L,k=1)=>cap([al[0]*L[0]*k,al[1]*L[1]*k,al[2]*L[2]*k]);
function Lf(u,nf,nu,ns,y){nw(u,nf,nu,ns);return lit(ONE,[NV[0],NV[1],NV[2]],1,y)}
let nb=0,n1=0,n2=0;

/* A WHALE OR A DOLPHIN, where its spine is. Far off a stroke or two along the back; near by its masses (the flank, the back from above
   with the sky on it when it is wet, the paler belly), its head, the fin on its back, flukes, flippers, an eye and its marks */
export function cetacean(Ly,op,bt,a,d,time){const B=frame(d),S=d.size*(a.s||1),D=S*B.deep;LY=Ly;OP=op;BT=bt;SD=a.sd;ID=0;A=a;LL=S;DD=D;BF=B;DRY=!UNDER;
 const mid=5*3,vx=cam.x-a.P[mid],vy=cam.y-a.P[mid+1],vz=cam.z-a.P[mid+2],dist=Math.hypot(vx,vy,vz)||1;TE[0]=vx/dist;TE[1]=vy/dist;TE[2]=vz/dist;EX=TE[0]*S;EY=TE[1]*S;EZ=TE[2]*S;
 const ks=S/dist*.4663/Math.tan(cam.fov*PI/360);nb=smooth(.008,.013,ks);n1=smooth(.02,.036,ks);n2=smooth(.05,.09,ks);
 const y0=UNDER?a.P[mid+1]:SEA+1,eR=nw(.4,0,0,1),sg=eR<0?-1:1,aF=Math.abs(nw(.4,1,0,0)),aU=Math.abs(nw(.4,0,1,0)),e=1-B.tl,mx=B.mx;
 const Ls=Lf(.4,0,.3,sg,y0),Lt=Lf(.4,0,1,0,y0),Lb=mix3(Lf(.4,0,-1,0,y0),Ls,.55),cs=C(d.col,Ls);
 /* the back is wet above the water, and has the sky in it */
 const sky=UNDER?null:mix3(LIGHT.sky[4],LIGHT.sky[3],.5),ct0=C(d.col,Lt),ct=sky?mix3(ct0,mul(sky,.8),.16):ct0,cu=mix3(cs,ct,.4),cb=C(B.belly,Lb),cap0=d.cape?C(d.cape,Ls):null;
 const fin=d.finc?C(d.finc,Ls):cap0||mul(cs,.9),cfu=d.fu?C(d.fu,Lb):mix3(cs,cb,.45);
 /* FAR OFF: the back, in two strokes along the bent spine, and the fin on it */
 if(nb<1){const w=lerp(D*.8,hw(B,mx,D)*1.8,aU*aU),o=1-nb;ID=0;K(.02,.05,0,.22,.15,0,.48,.1,0,w,cu,cs,2,.3,0,o);ID=1;K(.42,.1,0,.62,.08,0,.9,0,0,w*.75,cs,cu,2,.3,0,o);
  if(B.dor){const f=B.dor,m=(f[0]+f[1])/2,t=hd(B,m);ID=2;K(m,t*.8,0,m+f[3]*.5,t+f[2]*.6,0,f[1]+f[3],t+f[2],0,(f[1]-f[0])*S,fin,fin,1,.3,.001,o*smooth(.004,.008,ks))}
  if(B.fl&&a.P[N*3+1]>SEA){ID=3;tail(B,S,D,cs,cfu,o)}}
 if(nb<=0)return;
 /* THE MASSES. The flank in three along the spine, deepest at mx; the back over it, from above as broad as the body; the belly */
 /* the flank: five broad strokes, each as deep as the body where it lies, overlapping along the spine; the last tapers to the tail stock */
 const ns=B.ns,fr=u=>ns>0&&u<ns?ns:u;   /* behind a beak the body begins at the crease under the melon */
 for(let k=0;k<5;k++){const um=fr(lerp(.1,e-.1,k/4)-.04)+.04,u0=fr(um-.13)-(ns>0?.012:0),u1=um+(k===4?.15:.13),h=hd(B,um);ID=10+k;
  side(K(u0,0,0,um,0,0,u1,0,0,D*h*2*(k===4?1.05:.97),k%2?cs:mix3(cs,cu,.25),cu,k===4?1:0,.22,0,nb),um)}
 for(let k=0;k<3;k++){const um=[.2,.46,.7][k],u0=um-.24,u1=um+.24,h=hd(B,um);
  ID=15+k;const lo=nw(um,0,1,0)<0,hv=lo?-.85:.85;flat(K(fr(u0+.02),hd(B,fr(u0+.02))*hv,0,um,h*hv,0,u1-.02,hd(B,u1-.02)*hv,0,hw(B,um,D)*1.85,lo?cb:ct,lo?cb:cu,2,.3,.003,nb*smooth(.15,.5,aU)),um);
  ID=18+k;side(K(fr(u0+.03),-h*.55,0,um,-h*.6,0,u1-.03,-h*.5,0,D*h*.95,cb,mix3(cb,cs,.25),2,.3,.004,nb),um)}
 /* a dark cape over the back (a spinner's, a white-sided dolphin's, a porpoise's) */
 if(cap0){for(let k=0;k<2;k++){const u0=k?.42:fr(.05),u1=k?.85:.5,um=(u0+u1)/2,h=hd(B,um);ID=24+k;side(K(u0,h*.45,0,um,h*.55,0,u1,h*.4,0,D*h*.9,cap0,cap0,2,.3,.005,nb),um)}}
 /* the line of the back: narrower strokes along its top, so that what shows over the water is the solid middle of a stroke and its
    edge is the outline of the back; on it, the sky in the wet skin */
 for(let k=0;k<4;k++){const um=lerp(.12,e-.08,k/3),u0=fr(um-.12),u1=um+.12,h=hd(B,um);ID=26+k;side(K(u0,hd(B,u0)*.6,0,um,h*.62,0,u1,hd(B,u1)*.6,0,h*D*.95,mix3(cs,ct,.45),cu,0,.22,.002,nb),um)}
 if(sky&&n1>0){const cl=mix3(ct,mul(sky,1.05),.3);for(let k=0;k<2;k++){const u0=k?.42:fr(.06),u1=k?e-.06:.48,um=(u0+u1)/2;ID=21+k;side(K(u0,hd(B,u0)*.84,0,um,hd(B,um)*.9,0,u1,hd(B,u1)*.84,0,hd(B,um)*D*.2,cl,ct,1,.4,.005,n1*.8),um)}}
 /* head-on: its depth, across */
 ID=23;across(K(mx,-.47,0,mx-.02,0,0,mx,.47,0,hw(B,mx,D)*2,cu,cs,2,.3,.005,nb*smooth(.75,.95,aF)),mx);
 head(a,d,B,S,D,cs,ct,cb,cu,sg,Ls);
 /* THE FIN on the back, a hump, the knuckles along the tail stock, a ridge */
 if(B.dor){const f=B.dor,m=(f[0]+f[1])/2,t=hd(B,m)*.9,h=f[2]+(B.hump?B.hump*.6:0),len=(f[1]-f[0])*S;ID=30;
  side(K(m-(f[1]-f[0])*.15,t,0,m+f[3]*.4,t+h*.6,0,f[1]+f[3],t+h,0,len*1.1,fin,mix3(fin,cs,.25),1,.3,.001,nb),m);
  if(d.fin2){const c2=C(d.fin2,Ls);ID=31;side(K(m+.01,t+h*.15,0,m+f[3]*.5+.01,t+h*.55,0,f[1]+f[3]*.9,t+h*.85,0,len*.5,c2,c2,1,.3,.003,nb),m)}}
 if(B.hump){const u=B.dor?B.dor[0]:.62,t=hd(B,u);ID=32;side(K(u-.11,t*.7,0,u-.02,t*.8+B.hump*.5,0,u+.07,t*.7,0,D*.3,cu,cs,0,.25,.001,nb),u)}
 if(B.knuck&&n1>0){for(let k=0;k<B.knuck;k++){const u=lerp(B.hump?.68:.66,e-.04,k/(B.knuck-1||1)),t=hd(B,u);ID=33+k;side(K(u-.012,t*.95,0,u,t+.1,0,u+.012,t*.95,0,S*.022,cu,cs,3,.3,.002,n1),u)}}
 if(B.ridge&&n1>0){ID=42;side(K(.48,hd(B,.48)*.98,0,.6,hd(B,.6)+.04,0,.74,hd(B,.74)*.98,0,D*.06,mul(cu,.92),cs,1,.4,.002,n1),.6)}
 tail(B,S,D,cs,cfu,nb);
 flippers(d,B,S,D,cs,cb,sg,Ls);
 marks(a,d,B,S,D,Ls,cs,sg);
 /* an eye, on the side turned to the eye that looks */
 if(n2>0){const ue=B.head==='box'?.3:B.head==='bow'?.31:B.head==='melon'||B.head==='round'?ns+.07:.24,ve=B.head==='box'?-.3:B.head==='bow'?-.05:B.head==='melon'||B.head==='round'?-.045:-.08,r=S*(B.head==='melon'||B.head==='round'?.012:.006);
  ID=45;side(K(ue-r/S,ve,sg*hw(B,ue,D)*.95,ue,ve,sg*hw(B,ue,D)*1.02,ue+r/S,ve,sg*hw(B,ue,D)*.95,r*1.4,mul(cs,.25),mul(cs,.2),3,.3,.008,n2*smooth(.25,.55,Math.abs(eR))),ue)}}

/* THE HEAD, by its kind */
function head(a,d,B,S,D,cs,ct,cb,cu,sg,Ls){const h=B.head,ns=B.ns,dark=mul(cs,.55),w0=hw(B,.12,D),sideOn=smooth(.25,.55,Math.abs(nw(.15,0,0,1)));
 if(h==='rostrum'||h==='narrow'){/* flat and pointed from above, the ridge before the blowholes, the line of the mouth */
  ID=50;flat(K(-.005,B.h0*.4,0,.12,hd(B,.12)*.85,0,.26,hd(B,.26)*.9,0,w0*(h==='narrow'?1.3:1.8),ct,cu,2,.3,.004,nb),.12);
  ID=51;side(K(.17,hd(B,.17)*.9,0,.2,hd(B,.2)*1.02,0,.23,hd(B,.23)*.95,0,D*.12,cu,ct,3,.3,.006,n1),.2);
  ID=52;side(K(.0,-.02,sg*w0*.4,.12,-.12,sg*w0*.9,.25,-.16,sg*hw(B,.25,D),D*.035,dark,dark,1,.4,.007,n1*sideOn),.12);
  if(B.knob&&n1>0){for(let k=0;k<7;k++){const u=.02+k*.025,ww=(k%2?.35:-.35)*hw(B,u,D);ID=53+k;flat(K(u-.006,hd(B,u)*.95,ww,u,hd(B,u)*1.02,ww,u+.006,hd(B,u)*.95,ww,S*.012,mul(ct,.8),cs,3,.3,.008,n1),u)}}}
 else if(h==='bow'){/* the bowhead's great head: the crown over the blowholes, the line of the jaw bowed down and up, the white chin */
  ID=50;side(K(.04,hd(B,.04)*.9,0,.16,hd(B,.16)*1.1,0,.3,hd(B,.3)*.95,0,D*.32,cu,ct,2,.3,.003,nb),.16);
  ID=51;side(K(.01,.02,sg*w0*.5,.16,-.26,sg*w0*.95,.31,-.02,sg*hw(B,.31,D),D*.05,dark,dark,1,.4,.007,n1*sideOn),.16);
  if(d.chin){const c=C(d.chin,Ls);ID=52;side(K(.02,-.3,0,.07,-.38,0,.14,-.34,0,D*.28,c,mul(c,.95),2,.3,.006,nb),.07)}}
 else if(h==='box'){/* the sperm whale's box: square from the side, a flat face from ahead, the narrow jaw under it with its pale lips */
  ID=50;side(K(-.005,.04,0,.15,.06,0,.32,.05,0,D*1.02,cs,cu,0,.25,.002,nb),.15);
  {const o=nb*smooth(.3,.7,Math.abs(nw(0,1,0,0))),ww=hw(B,.2,D)*2.1;ID=51;across(K(.004,-.46,0,0,.01,0,.004,.48,0,ww,cu,cs,0,.25,.004,o),0);ID=58;across(K(.004,.46,0,0,0,0,.004,-.44,0,ww*.9,cs,cu,0,.25,.005,o),0);
   /* its corners: the crown and the underside of the box each a firm mass across the face, where the ends of the strokes down it frayed */
   ID=59;across(K(.004,.37,-ww*.36,0,.41,0,.004,.37,ww*.36,D*.24,cu,ct,2,.25,.0055,o),0);ID=61;across(K(.004,-.36,-ww*.33,0,-.39,0,.004,-.36,ww*.33,D*.2,cs,cs,2,.25,.0055,o),0)}
  /* and from the side the face is flat: one stroke down it */
  ID=62;side(K(.014,-.37,0,.008,.03,0,.014,.43,0,S*.05,cs,cu,0,.25,.0025,nb),.01);
  ID=52;flat(K(.0,.42,0,.15,.47,0,.3,.45,0,w0*1.8,ct,cu,0,.3,.004,nb*smooth(.2,.5,Math.abs(nw(.15,0,1,0)))),.15);
  ID=53;side(K(.06,-.44,0,.16,-.47,0,.27,-.42,0,D*.09,mix3(cb,GLINT,.4),cb,1,.35,.006,nb),.16);
  if(n1>0)for(let k=0;k<4;k++){const u=.36+k*.06;ID=54+k;side(K(u,.3,0,u+.012,0,0,u,-.3,0,S*.008,mul(cs,.8),mul(cs,.8),1,.45,.006,n1*.7),u)}}
 else if(h==='melon'||h==='round'){/* a dolphin's head: the forehead (the melon) rises steeply from the crease behind the beak and runs into the back; the beak before it, the upper jaw dark
    and the lower one paler and a little longer, with the line of the mouth between them turning up toward the eye. A porpoise and a narwhal have the forehead without the beak.
    From before: the round of the head, and the beak as a pale dot low in it */
  const bk=B.beak,vb=-.07,fa=smooth(.6,.9,Math.abs(nw(.1,1,0,0))),top=hd(B,ns+.12)*.92;
  ID=50;side(K(ns-.004,vb+.03,0,ns+.018,B.mel,0,ns+.13,top,0,D*(.2+B.mel*.9),cu,ct,2,.3,.003,nb),ns+.05);
  if(bk>0){const bw=D*lerp(.19,.105,clamp((bk-.03)/.075,0,1)),cj=d.beakc?C(d.beakc,Ls):cs,cl=mix3(d.beakc?cj:cs,cb,.6);
   ID=51;side(K(.004,vb,0,bk*.5,vb+.005,0,bk+.045,vb+.03,0,bw,cj,cs,0,.2,.004,nb),bk*.5);
   ID=52;side(K(-.004,vb-.085,0,bk*.5,vb-.09,0,bk+.05,vb-.1,0,bw*.7,cl,mix3(cl,cb,.4),0,.2,.0035,nb),bk*.5)}
  /* the line of the mouth */
  {const o=n1*sideOn;ID=53;side(K(bk>0?.006:ns+.002,vb-.05,sg*w0*.5,ns+.03,vb-.058,sg*w0*.8,ns+.062,vb-.02,sg*w0*.95,D*.028,dark,dark,1,.35,.007,o),ns+.03)}
  ID=54;across(K(ns+.03,-.3,0,ns+.02,.02,0,ns+.03,top*.95,0,hw(B,ns+.1,D)*2,cu,ct,3,.3,.004,nb*fa),ns+.03);
  if(bk>0){ID=55;across(K(.004,vb-.12,0,0,vb-.04,0,.004,vb+.04,0,D*.17,mix3(cs,cb,.45),cs,3,.3,.007,nb*fa),0)}}
 /* a narwhal's tusk, on the left of its upper jaw, held a little up: a male's */
 if(B.tusk&&a.male&&d.tusk){const c=C(d.tusk,Ls,1.1);ID=60;K(.01,-.02,-D*.12,-.25,.2,-D*.12,-.52,.55,-D*.12,S*.018,c,mul(c,.9),1,.35,.004,nb)}}
/* THE FLUKES, flat, from the notch out to their tips and swept back; from below (a humpback's) pale */
function tail(B,S,D,cs,cfu,o){const e=1-B.tl,sp=B.span*S*.5,under=nw(e+B.tl*.5,0,1,0)<0,c=under?cfu:cs;
 for(let k=0;k<2;k++){const s=k?1:-1;ID=70+k;flat(K(e-.01,0,s*sp*.08,e+B.tl*.45,0,s*sp*.6,1,0,s*sp,B.tl*S*.55,c,mix3(c,cs,.3),1,.3,.001,o),e+B.tl*.5)}
 ID=72;side(K(e-.08,0,0,e-.03,0,0,e+.02,0,0,D*B.ped*1.6,cs,cs,2,.3,0,o),e);
 /* a humpback's: broad, and their trailing edge ragged: teeth of unequal length that point back from it, longest near the notch */
 if(B.rag&&n1>0)for(let k=0;k<2;k++){const s=k?1:-1;for(let j=0;j<4;j++){const t=(j+.6)/4.5,u=lerp(e+B.tl*.4,1-B.tl*.1,t),w=s*sp*lerp(.13,.84,t),l=B.tl*(.17-.02*j)*(1+.3*Math.sin(j*2.4+k*1.3));ID=61+k*4+j;
  flat(K(u-l*.6,0,w*.96,u+l*.2,0,w,u+l,0,w*1.02,B.tl*S*.17,c,mix3(c,cs,.3),1,.3,.0012,o*n1),u)}}}
/* THE FLIPPERS: a humpback's long and pale */
function flippers(d,B,S,D,cs,cb,sg,Ls){const[u0,len,pale]=B.pec;if(len<=0)return;const L=len*S,c=pale&&d.flip?C(d.flip,Ls):mix3(cs,cb,.2);
 for(let k=0;k<2;k++){const s=k?sg:-sg,w0=s*hw(B,u0,D)*.8;ID=75+k;const i=K(u0,-.3,w0,u0+len*.35,-.45,w0+s*L*.45,u0+len*.75,-.55,w0+s*L*.75,L*(pale?.2:.4),k?c:mul(c,.85),c,2,.3,k?.006:-.002,n1);lay(i,u0+len*.3,0,1,s*.5,.3)}}
/* THE MARKS, from nature.js: ['s', from, to, how high (of the half depth), how broad (of the depth), colour] a stripe or a patch along
   the flank; ['p', how many, how large (of the depth), from, to, how high from and to, colour] spots; jaw (a fin whale's pale right jaw);
   flip (a minke's band) */
function marks(a,d,B,S,D,Ls,cs,sg){const L=d.mk||[],vis=smooth(.12,.4,Math.abs(nw(.4,0,0,1)));
 for(let j=0;j<L.length;j++){const m=L[j],last=m[m.length-1],c=C(Array.isArray(last)?last:d.col2||mul(d.col,.4),Ls);ID=80+j*30;
  if(m[0]==='s'){const u=(m[1]+m[2])/2,v=m[3];side(K(m[1],v*hd(B,m[1]),sg*hw(B,m[1],D)*.3,u,v*hd(B,u),sg*hw(B,u,D)*.3,m[2],v*hd(B,m[2]),sg*hw(B,m[2],D)*.3,m[4]*D,c,mul(c,1.05),1,.35,.006,nb*vis),u)}
  else if(m[0]==='p'){const n=m[1],r=m[2]*D;for(let k=0;k<n;k++){const u=lerp(m[3],m[4],(k*.618+.13)%1),v=lerp(m[5],m[6],(k*.7549+.29)%1)*hd(B,u),q=r/S*.5;ID=80+j*30+k%30;
   if(v>hd(B,u)*.8){flat(K(u-q,hd(B,u)*.97,(k%3-1)*hw(B,u,D)*.5,u,hd(B,u)*1.0,(k%3-1)*hw(B,u,D)*.5,u+q,hd(B,u)*.97,(k%3-1)*hw(B,u,D)*.5,r*.9,c,mul(c,1.06),3,.3,.008,n1),u)}
   else side(K(u-q,v,sg*hw(B,u,D)*.4,u,v,sg*hw(B,u,D)*.4,u+q,v,sg*hw(B,u,D)*.4,r*.9,c,mul(c,1.06),3,.3,.007,n1*vis),u)}}}
 if(d.jaw&&sg>0){const c=C(d.jaw,Ls);ID=78;side(K(.01,-.1,0,.12,-.22,0,.25,-.3,0,D*.3,c,c,2,.3,.006,nb*vis),.12)}}

/* THE BLOW: a breath that rises out of the blowhole in a moment, hangs in the air, spreads and drifts off on the wind, and is gone in some
   seconds. Each kind's own: a humpback's bushy, a fin whale's tall and straight, a minke's low and faint, a gray whale's heart, a
   bowhead's V, a sperm whale's slanted forward to the left, a beluga's and a narwhal's small puff. Its colour is the light's, on vapour */
export function blows(Bl,op,bt,a,d,time,wind){const B=frame(d);if(!a.blows||!a.blows.length)return;const life=3+B.bh*.75,hb=B.bh;
 const lv=lit([.88,.9,.93],[SUNH[0]*.3,.95,SUNH[2]*.3],1,SEA+hb),sh=lit([.8,.83,.88],[-SUNH[0]*.5,.85,-SUNH[2]*.5],1,SEA+hb),sky=mix3(LIGHT.sky[0],LIGHT.sky[2],.5),c1=cap(mix3(lv,sky,.2)),c2=cap(mix3(sh,sky,.3));
 for(let b=0;b<a.blows.length;b++){const o=a.blows[b],age=time-o.t;if(age<0||age>life)continue;
  const g=1-Math.pow(1-Math.min(age/.9,1),2),fade=smooth(0,.3,age)*(1-smooth(life*.35,life,age)),dr=age*.35*(.4+wind),dx=-SUNH[2]*dr,dz=SUNH[0]*dr,x=o.x,z=o.z,y=SEA-.35;
  if(fade<=.004)continue;const k=.4+.6*g+.1*age,H=hb*(.25+.75*g)+age*.1,rx=-o.fz,rz=o.fx,sd=(a.sd*7.3+b*.37)%1;let id=0;
  const S=(x0,y0,z0,x1,y1,z1,x2,y2,z2,w,o2)=>put(Bl,x0,y0,z0,x1,y1,z1,x2,y2,z2,w,c1,c2,4,bt,.3,op*fade*o2,(sd+(id++)*.113)%1);
  if(B.blow==='column'){S(x,y,z,x+dx*.3,y+H*.5,z+dz*.3,x+dx*.6,y+H*.85,z+dz*.6,H*.16*k,.85);S(x+dx*.5,y+H*.55,z+dz*.5,x+dx*.8,y+H*.85,z+dz*.8,x+dx,y+H*1.05,z+dz,H*.28*k,.7)}
  else if(B.blow==='bush'){/* a humpback's: low and broad, a bush of spray: streaks that fan out and up from the blowholes to unequal heights, thin enough for the sky to show through
     them, with no stem and no ball on it (that read as a lamp). It spreads as it hangs */
   for(let i=0;i<6;i++){const h1=hash(sd*91+i*7.3),a1=i*1.2566+sd*6.28,r=i<5?H*(.3+.07*age)*(.7+.5*h1):0,hh=H*(i<5?.62+.34*h1:.8),ax=Math.cos(a1)*r,az=Math.sin(a1)*r;
    S(x+ax*.1,y,z+az*.1,x+ax*.5+dx*.4,y+hh*.62,z+az*.5+dz*.4,x+ax+dx,y+hh,z+az+dz,H*(i<5?.24:.3)*k,i<5?.36:.3)}}
  else if(B.blow==='heart'||B.blow==='v'){const sp=B.blow==='v'?.32:.22,hh=B.blow==='v'?1:.8;for(let s=-1;s<=1;s+=2){const tx=x+dx+rx*s*H*sp,tz=z+dz+rz*s*H*sp;
   S(x+rx*s*.15,y,z+rz*s*.15,lerp(x,tx,.5),y+H*hh*.5,lerp(z,tz,.5),tx,y+H*hh,tz,H*.2*k,.8);S(lerp(x,tx,.6),y+H*hh*.7,lerp(z,tz,.6),lerp(x,tx,.85),y+H*hh*.9,lerp(z,tz,.85),tx+rx*s*.2,y+H*hh*1.05,tz+rz*s*.2,H*.3*k,.6)}}
  else if(B.blow==='slant'){const fx=o.fx*.7-rx*.5,fz=o.fz*.7-rz*.5;S(x,y,z,x+fx*H*.35+dx*.3,y+H*.35,z+fz*H*.35+dz*.3,x+fx*H*.7+dx*.6,y+H*.7,z+fz*H*.7+dz*.6,H*.25*k,.8)}
  else{const lo=B.blow==='low'?.55:.75;S(x,y,z,x+dx*.4,y+H*.5,z+dz*.4,x+dx*.7,y+H,z+dz*.7,H*.45*k,lo)}}}

/* WHAT THE WATER TAKES: where the body breaks the surface a pale line round it, and where the tail went down a smooth patch that spreads and
   is gone in twenty seconds. Wl lies on the water, and is not in its mirror */
const UPN=[0,1,0];
/* A POD'S PATCHES DO NOT ADD UP: eight dolphins that go down in one place would leave eight patches of foam, one on the other, a grey blot wider than any of them
   (found in step 29). So each patch is as much fainter as the pod's other patches lie on it (list: 'marks' or 'spl'; E how strong one is at an age, R how wide):
   where they all lie in one place together they are as strong as one. One alone keeps what it had, and nothing jumps: a new patch counts from nothing, as it shows */
const ME=age=>age<0||age>20?0:smooth(0,1,age)*(1-age/20),MR=(m,age)=>m.r*(1+age*.06),PFE=age=>age<=0||age>2.2?0:smooth(0,.22,age)*(1-smooth(.7,2.1,age)),PFR=(s,age)=>(.45+1.15*smooth(0,1.5,age))*s.k;
function share(pod,list,E,R,x,z,r,time){let n=0;if(pod)for(const b of pod)for(const q of b[list]){const age=time-q.t,e=E(age);if(e>0)n+=e*(1-smooth(.35,1,Math.hypot(q.x-x,q.z-z)/(r+R(q,age))))}return Math.max(1,n)}
export function water(Wl,op,bt,a,d,time,hor,pod){const B=frame(d),S=d.size,D=S*B.deep,P=a.P,U=a.U;
 const pale=cap(mix3(hor,[LIGHT.pale[0]*LIGHT.tint[0],LIGHT.pale[1]*LIGHT.tint[1],LIGHT.pale[2]*LIGHT.tint[2]],.45));let id=0;
 const W=(x0,z0,x1,z1,x2,z2,w,c,o)=>{if(o<=.004)return;const i=put(Wl,x0,SEA+.015,z0,x1,SEA+.015,z1,x2,SEA+.015,z2,w,c,c,4,bt,.3,op*o,(a.sd+(id++)*.0613)%1);lie(Wl,i,UPN)};
 if(a.top>SEA){let i0=-1,i1=-1;for(let i=0;i<=N;i++){const y=P[i*3+1],h=hd(B,i/N)*D*Math.abs(U[i*3+1]);if(y+h>SEA&&y-h<SEA){if(i0<0)i0=i;i1=i}}
  if(i0>=0){const im=(i0+i1)>>1,w=hw(B,im/N,D)*2.6+.2;W(P[i0*3],P[i0*3+2],P[im*3],P[im*3+2],P[i1*3],P[i1*3+2],w,pale,.24)}}
 for(const m of a.marks){const age=time-m.t;if(age<0||age>20)continue;const r=MR(m,age),o=.13*ME(age)/share(pod,'marks',ME,MR,m.x,m.z,r,time);
  W(m.x-r,m.z,m.x,m.z+r*.2,m.x+r,m.z,r*1.6,mix3(hor,pale,.3),o)}}

/* THE SPLASH where a leaping dolphin falls back: a crown of spray thrown up and out, most of it ahead, each jet a thing thrown (up at its own pace, down again as
   gravity has it: a metre high at the most and back in the water within a second), and the foam it leaves on the water, which spreads and is gone in two seconds.
   Nothing of it is there at once: each jet grows out of the water and thins as it falls. Its colour is the light's, on spray (Bl) and on foam (Wl) */
export function splash(Bl,Wl,op,bt,a,d,time,hor,pod){
 const lv=lit([.9,.92,.94],[SUNH[0]*.3,.95,SUNH[2]*.3],1,SEA+.5),sh=lit([.8,.83,.88],[-SUNH[0]*.5,.85,-SUNH[2]*.5],1,SEA+.5),sky=mix3(LIGHT.sky[0],LIGHT.sky[2],.5),c1=cap(mix3(lv,sky,.25)),c2=cap(mix3(sh,sky,.35));
 const pale=cap(mix3(hor,[LIGHT.pale[0]*LIGHT.tint[0],LIGHT.pale[1]*LIGHT.tint[1],LIGHT.pale[2]*LIGHT.tint[2]],.5));
 for(let b=0;b<a.spl.length;b++){const s=a.spl[b],age=time-s.t;if(age<=0||age>2.2)continue;const k=s.k,rk=Math.sqrt(k),sd=(a.sd*5.1+s.t*.137)%1,fl=Math.hypot(s.fx,s.fz)||1,fx=s.fx/fl,fz=s.fz/fl,rx=-fz,rz=fx;
  /* the body goes on in for a moment: the splash follows it a little */
  const go=1.5*k*smooth(0,.45,age),x=s.x+fx*go,z=s.z+fz*go,rise=smooth(0,.16,age);
  for(let j=0;j<7;j++){const h1=hash(sd*31.7+j*7.3),h2=hash(sd*17.1+j*3.9),an=j?(j-3.5)*.72+(h1-.5)*.5:0,uo=j?(.8+1.1*h2)*rk:.25,vy=(j?2.7+1.5*h1:4.5)*rk,T=vy/4.9;
   const dx=fx*Math.cos(an)+rx*Math.sin(an),dz=fz*Math.cos(an)+rz*Math.sin(an),y=vy*age-4.9*age*age,q=uo*age,o=rise*(1-smooth(.45*T,T,age))*(j?.62:.7);
   if(age<T)put(Bl,x+dx*q*.3,SEA-.05,z+dz*q*.3,x+dx*q*.7,SEA+y*.62,z+dz*q*.7,x+dx*q,SEA+y,z+dz*q,(.2+.55*age)*k,c1,c2,4,bt,.3,op*o,(sd+j*.113)%1);
   /* and drops flung further than the spray: a thin streak along the way each goes, its head where the drop is and its tail where it was a moment before */
   if(j){const u2=uo*1.7,v2=vy*1.25,T2=v2/4.9,a0=Math.max(age-.09,0),y1=v2*age-4.9*age*age,y0=v2*a0-4.9*a0*a0,am=(age+a0)/2,ym=v2*am-4.9*am*am,o2=rise*(1-smooth(.6*T2,T2,age))*.55;
    if(age<T2)put(Bl,x+dx*u2*a0,SEA+y0,z+dz*u2*a0,x+dx*u2*am,SEA+ym,z+dz*u2*am,x+dx*u2*age,SEA+y1,z+dz*u2*age,(.05+.04*h2)*k,c1,c1,2,bt,.5,op*o2,(sd+.5+j*.071)%1)}}
  const r=PFR(s,age),o=.5*PFE(age)/share(pod,'spl',PFE,PFR,s.x,s.z,r,time);
  if(Wl&&o>.004){let i=put(Wl,x-rx*r,SEA+.02,z-rz*r,x+fx*r*.25,SEA+.02,z+fz*r*.25,x+rx*r,SEA+.02,z+rz*r,r*1.5,pale,pale,4,bt,.3,op*o,(sd+.81)%1);lie(Wl,i,UPN);
   i=put(Wl,x-fx*r*.9,SEA+.02,z-fz*r*.9,x+rx*r*.15,SEA+.02,z+rz*r*.15,x+fx*r*1.3,SEA+.02,z+fz*r*1.3,r*1.15,pale,pale,4,bt,.3,op*o*.8,(sd+.93)%1);lie(Wl,i,UPN)}}}

/* THE SHAPE UNDER THE WATER. A whale or a dolphin that swims just under the surface, between its breaths and before it comes up, shows through clear water as a dark
   shape (a beluga and a humpback's flippers as a pale one): its body in two soft strokes and its flukes, lying on the water where the eye sees each part through it
   (the water bends the eye's line down, so it lies a little nearer than the animal). How much shows goes by how deep each part lies, and by how flat the eye looks
   over the water (flat, the water mirrors the sky and hides what is in it); its colour is the animal's in this light, gone toward the water's own with the depth.
   So it comes up out of the deep slowly and is never there at once. SHOWS: from how deep on anything of it is to be seen */
export const SHOWS=6;
const SQ=[0,0,0,0,0,0,0,0,0],WB=[0,0,0];let YM=0;
function seen(P,R,i,side,k,ey,h){const o=i*3,px=P[o]+R[o]*side,pz=P[o+2]+R[o+2]*side,py=P[o+1]+R[o+1]*side+h,dp=Math.max(SEA-py,0),ex=cam.x-px,ez=cam.z-pz,he=Math.hypot(ex,ez)||1,sa=he/Math.hypot(he,ey),sw=sa/1.33,tw=sw/Math.sqrt(1-sw*sw),sh=dp*tw/he;
 SQ[k*3]=px+ex*sh;SQ[k*3+1]=pz+ez*sh;if(py>YM)YM=py;return dp/Math.sqrt(1-sw*sw)}
export function shade(Wl,op,bt,a,d,time){const B=frame(d),S=d.size,D=S*B.deep,P=a.P,R=a.R,ey=Math.max(cam.y-SEA,.5);if(a.top<SEA-SHOWS)return;
 const dx=cam.x-P[15],dz=cam.z-P[17],dist=Math.hypot(dx,ey,dz),up=ey/dist,gl=Math.min(.75,1.25*(1-lerp(.34,1,Math.pow(1-up,4)))),wc=UNI.uWaterC.value;WB[0]=wc.x;WB[1]=wc.y;WB[2]=wc.z;
 const Lt=lit(ONE,UPN,1,SEA-1),ct=C(d.col,Lt),air=D*.5;let id=0;   /* the light as it is under the surface */
 /* what lies on the water is seen flat from a low eye: a stroke that lies across the eye's line is made broader by as much, so that the shape keeps some height on the picture
    (fa: one along the body, fc: one across it) */
 const bx=P[0]-P[N*3],bz=P[2]-P[N*3+2],cr=(bx*dz-bz*dx)/((Math.hypot(bx,bz)||1)*(Math.hypot(dx,dz)||1)),fl=clamp(.5/up,1,4),fa=lerp(1,fl,cr*cr),fc=lerp(fl,1,cr*cr);
 /* a stroke over three places of the spine (i, to the side by s metres): how much of it shows goes by the way through the water to each */
 const W=(i0,s0,i1,s1,i2,s2,w,c,k)=>{YM=-1e9;const top=s0||s2?0:1,TC=[0,0,0],z0=seen(P,R,i0,s0,0,ey,top*hd(B,i0/N)*D),z1=seen(P,R,i1,s1,1,ey,top*hd(B,i1/N)*D),z2=seen(P,R,i2,s2,2,ey,top*hd(B,i2/N)*D),zp=(z0+2*z1+z2)*.25,t=Math.exp(-.16*zp),
   o=Math.min(.9,2.2*k*gl*t)*(1-smooth(air,air*2.2,YM-SEA));id++;if(o<=.004)return;
  /* the water takes the red out of its colour first */
  TC[0]=c[0]*Math.exp(-.3*zp);TC[1]=c[1]*Math.exp(-.07*zp);TC[2]=c[2]*Math.exp(-.035*zp);
  const j=put(Wl,SQ[0],SEA+.012,SQ[1],SQ[3],SEA+.012,SQ[4],SQ[6],SEA+.012,SQ[7],w,mix3(WB,TC,.3+.7*t),mix3(WB,TC,.2+.7*t),4,bt,.3,op*o,(a.sd+.47+id*.0613)%1);lie(Wl,j,UPN)};
 {const w=Math.max(D*hd(B,B.mx)*2.6,.9)*fa;W(0,0,3,0,6,0,w,ct,1);W(1,0,5,0,9,0,w*.8,ct,.8);W(4,0,7,0,N,0,w*.62,ct,.9)}
 {const sp=B.span*S*.5;W(N,-sp,N-1,0,N,sp,B.tl*S*fc,ct,.85)}
 /* a humpback's long flippers are pale: under the water they show first */
 if(B.pec[2]&&d.flip){const c=C(d.flip,Lt),hw0=hw(B,.3,D),Lf=B.pec[1]*S;for(let s=-1;s<=1;s+=2)W(3,s*hw0,4,s*(hw0+Lf*.5),5,s*(hw0+Lf*.8),Lf*.25*Math.min(fc,2),c,.45)}}
