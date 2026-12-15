// What grows: trees and shrubs as masses of leaf, each kind in the form it has on Earth, their shadows on the ground,
// and the low growth of the meadow: grass that leans with the wind, reeds along the water, flowers in fields.
// Under water the same hands paint what stands on the sea floor: corals, sea fans, sponges, kelp, sea grass.
// Every form is a handful of strokes: a trunk, limbs, and dabs of leaf lit as one body.
import * as THREE from 'three';
import {RS,HALF,TAU,SEA,lerp,smooth,mix3,mul,mkRng,woodAt,fieldAt,fbm} from './world.js';
import {NF,layer,put,lie,more,strokeMesh,strokeMat} from './brush.js';
import {W,T0,H,nrm,lit,sunVis,shadeAt,groundAlb,meadowAlb,fieldMask,FIELDS,SUN,SUNH,SHL,SURF,colOf,hooks,hang,COMMON,add,mad,norm,LOWREACH,RANKD} from './paint.js';

const treeMat=strokeMat(COMMON,['WORLD','LENS 1.','RANK'],{uniforms:{uRank:{value:RANKD}}}),shadeMat=strokeMat(COMMON,['WORLD'],{blend:true,minPx:2});
const lowMat=strokeMat(COMMON,['WORLD','LENS 1.','THIN'],{blend:true,minPx:2,uniforms:{uLod:{value:new THREE.Vector2(LOWREACH*.6,LOWREACH*.95)}}});
const SNOWC=[.92,.92,.97];

/* the stroke being put down: into layer TL, at the second PB, with dice of the plant's own. RK: what the stroke is to the plant's form,
   0 its body (a trunk, the one dark stroke of a conifer or a cypress), 1 what shows of it (a dab of leaf or a light on it, the dark heart
   of a mass of leaf, a bough, a bare limb, twigs), .7 blossom, which goes a little later, 2 a small touch, a little sooner, 2.5 a limb inside
   a crown, which shows only where the leaf has gone, so it goes first. Far off the body stays and the rest thins out */
let TL=null,SL=null,PB=0,pr=Math.random,RK=1;
const q=(a,b)=>a+(b-a)*pr();
const cap=c=>{const m=Math.max(c[0],c[1],c[2]);if(m>1.15){const k=1.15/m;c[0]*=k;c[1]*=k;c[2]*=k}return c};
function PS(p0,pm,p2,w,c1,c2,shape,dry,s0,s2,trans,glow){const i=put(TL,p0[0],p0[1],p0[2],pm[0],pm[1],pm[2],p2[0],p2[1],p2[2],w,cap(c1),cap(c2),shape,PB,dry,1,pr());more(TL,i,s0||0,s2||0,trans||0,glow||0);TL.a[i+28]=RK;PB+=.014;return i}
/* the strokes of one plant, from..TL.n, get their ranks: the body first, then the rest in an order of the plant's own dice that mixes
   them, so that a far tree keeps some of each and the colour of the woods stays what it was (with the dark hearts kept first the far
   woods went dark). The ranks run evenly from 0 to 1, so that a plant that keeps a third keeps a third of its strokes.
   Slot 29: 1 where a stroke may grow broader as the others go (not the body: a conifer would grow fat) */
function ranks(from){const a=TL.a,n=TL.n-from,s=[];if(n<1)return;
 for(let j=0;j<n;j++){const c=a[(from+j)*NF+28];s.push([c<.4?pr()*.1:c<.8?.8+pr()*.8:c<1.5?.8+pr():c<2.2?.85+pr():1.2+pr(),j])}
 s.sort((x,y)=>x[0]-y[0]);for(let k=0;k<n;k++){const o=(from+s[k][1])*NF;a[o+29]=s[k][0]<.5?0:1;a[o+28]=(k+.5)/n}}
/* a region's strokes in order of rank, so that it can draw only the first of them; the ranks, sorted, go with the mesh */
function byRank(L){const n=L.n,a=L.a,o=new Uint32Array(n).map((_,i)=>i),b=new Float32Array(L.max*NF),rk=new Float32Array(n);
 o.sort((x,y)=>a[x*NF+28]-a[y*NF+28]);for(let k=0;k<n;k++){b.set(a.subarray(o[k]*NF,o[k]*NF+NF),k*NF);rk[k]=b[k*NF+28]}L.a=b;return rk}
/* how far the middles of a layer's strokes reach on the map, and a little more for the wind */
function reach(L){const a=L.a,e=[1e9,-1e9,1e9,-1e9];for(let i=0;i<L.n;i++){const o=i*NF,x=a[o+4]*.5+(a[o]+a[o+8])*.25,z=a[o+6]*.5+(a[o+2]+a[o+10])*.25;
  if(x<e[0])e[0]=x;if(x>e[1])e[1]=x;if(z<e[2])e[2]=z;if(z>e[3])e[3]=z}return[e[0]-4,e[1]+4,e[2]-4,e[3]+4]}
const vary=(c,k)=>{const a=1+(pr()-.5)*k,b=(pr()-.5)*k*.5;return[c[0]*a*(1+b),c[1]*a,c[2]*a*(1-b)]};
const one=c=>c?(Array.isArray(c[0])?c[Math.floor(pr()*c.length)]:c):null;
/* the middle of a stroke that turns a corner at c */
const elbow=(a,c,b)=>[.5*c[0]+.25*(a[0]+b[0]),.5*c[1]+.25*(a[1]+b[1]),.5*c[2]+.25*(a[2]+b[2])];
/* a place on the stroke that runs from a through m (its middle) to b */
const along=(a,m,b,t)=>{const s=1-t,o=[0,0,0];for(let i=0;i<3;i++)o[i]=a[i]*s*s+(2*m[i]-.5*(a[i]+b[i]))*2*s*t+b[i]*t*t;return o};

/* a trunk: its shaded body, and the side the sun is on */
function trunk(b,m,t,w,sw,sv,bark,bark2){const dk=lit(bark,[-SUNH[0],.15,-SUNH[2]],sv,m[1]);
 RK=0;PS(b,m,t,w,vary(dk,.15),vary(dk,.3),1,.3,0,sw,0,0);RK=1;
 const o=k=>[SUNH[0]*w*k,0,SUNH[2]*w*k],br=lit(bark2||[bark[0]*1.7+.03,bark[1]*1.5+.02,bark[2]*1.3+.01],SUN,sv,m[1],1.05);
 PS(add(b,o(.3)),add(m,o(.26)),add(t,o(.1)),w*.36,br,mul(br,1.25),1,.7,0,sw,0,0)}
/* a mass of leaves round c, as wide as rx and as high as ry: a dark heart that makes it one body, n dabs on it, each lit by the side of
   the body it sits on, and a few lighter touches where the sun falls. A dab stands upright (a stroke that lies level is a sliver when the eye
   looks along it). o: size or r (of a dab), flat (dabs wider than high), lights, trans, glow, core (0: no heart) */
function mass(c,rx,ry,n,alb,sv,sw,o={}){const R=o.r||Math.min(rx,ry*1.5)*(o.size||.7),tr=o.trans===undefined?.4:o.trans,flat=o.flat||0,gl=o.glow||0,rk=RK,bl=o.core===0&&gl>0;
 const dab=(p,r,col,col2)=>{const hh=flat?r*.34:r*.78,tx=q(-.9,.9)*hh,tz=q(-.9,.9)*hh;PS([p[0]-tx,p[1]-hh,p[2]-tz],[p[0]+q(-.15,.15)*r,p[1]+q(-.1,.1)*r,p[2]],[p[0]+tx,p[1]+hh,p[2]+tz],flat?r*1.7:r*q(.8,1.05),col,col2,flat?3:0,flat?.35:q(.3,.6),sw*.8,sw,tr,gl)};
 if(o.core!==0){const dk=lit(alb,[-SUNH[0]*.5,.25,-SUNH[2]*.5],sv*.5,c[1],.78);RK=1;PS([c[0],c[1]-ry*.72,c[2]],[c[0],c[1],c[2]],[c[0],c[1]+ry*.72,c[2]],rx*1.5,dk,vary(mul(dk,1.2),.15),3,.3,sw*.8,sw,tr*.5,gl)}
 RK=bl?.7:1;for(let i=0;i<n;i++){const a=pr()*TAU,yy=q(-.45,1),rr=Math.sqrt(Math.max(0,1-yy*yy)),k=q(.5,.92),d0=Math.cos(a)*rr,d2=Math.sin(a)*rr;
  const p=[c[0]+d0*rx*k,c[1]+yy*ry*k,c[2]+d2*rx*k],low=yy<-.15,col=lit(alb,[d0*.8,yy*.7+.3,d2*.8],sv*(low?.55:1),p[1],q(.86,1.14)*(low?.74:1));
  dab(p,R*q(.75,1.25),col,vary(mul(col,1.18),.2))}
 const nl=o.lights===undefined?Math.round(n*.35):o.lights;
 for(let i=0;i<nl;i++){const d=norm([SUNH[0]*q(.2,1)+q(-.5,.5),q(.25,1),SUNH[2]*q(.2,1)+q(-.5,.5)]),k=q(.75,1),p=[c[0]+d[0]*rx*k,c[1]+d[1]*ry*k,c[2]+d[2]*rx*k];
  const col=lit([alb[0]*1.12+.015,alb[1]*1.1+.015,alb[2]*1.02],SUN,sv,p[1],q(.95,1.12));
  dab(p,R*q(.45,.75),col,mul(col,1.12))}RK=rk}
/* bare twigs: fine strokes that fan up and out from c */
function twigs(c,r,bark,sv,sw,n=5){const bk=lit([bark[0]*1.3+.03,bark[1]*1.3+.03,bark[2]*1.3+.04],[0,.6,0],sv,c[1]),rk=RK;RK=1;
 for(let i=0;i<n;i++){const a=pr()*TAU,up=q(.2,1),l=r*q(.7,1.2),e=[c[0]+Math.cos(a)*l*(1-up*.5),c[1]+l*up*.9,c[2]+Math.sin(a)*l*(1-up*.5)];
  PS([c[0],c[1]-r*.3,c[2]],[(c[0]+e[0])/2+q(-.1,.1)*r,(c[1]+e[1])/2,(c[2]+e[2])/2],e,.06+r*.02,vary(bk,.2),mul(bk,1.3),1,.5,sw*.5,sw*1.4,0,0)}RK=rk}
/* snow lying on a mass */
function snowCap(c,rx,ry,sv,sw){const sn=lit(SNOWC,[SUNH[0]*.3,.9,SUNH[2]*.3],sv,c[1]);
 for(let i=0;i<3;i++){const a=pr()*TAU,o=rx*q(0,.6),p=[c[0]+Math.cos(a)*o,c[1]+ry*q(.5,.85),c[2]+Math.sin(a)*o],ta=pr()*TAU,l=rx*q(.3,.5);
  PS([p[0]-Math.cos(ta)*l,p[1],p[2]-Math.sin(ta)*l],[p[0],p[1]+l*.12,p[2]],[p[0]+Math.cos(ta)*l,p[1],p[2]+Math.sin(ta)*l],l*.55,sn,mul(sn,1.08),3,.4,sw*.8,sw,0,0)}}

/* THE FORMS. Each paints one plant at (x, y, z), h high. f is the kind as this world has it (its leaf and bloom for the season),
   sv how much sun the place gets, den how thick the wood is round it (the lower parts of a tree in a wood are in shade). */
const FORMS={
 /* a conifer: tiers of drooping boughs that narrow to a point */
 spire(x,y,z,h,f,sv,den){const d=f.def,leaf=one(f.leaf),sw=h*.01,top=[x+q(-.015,.015)*h,y+h,z+q(-.015,.015)*h],r0=h*d.w*q(.9,1.15),n=d.tiers+Math.floor(pr()*2),a0=pr()*TAU;
  trunk([x,y-.3,z],[x,y+h*(leaf?.1:.5),z],leaf?[x,y+h*.2,z]:top,h*.03+.12,sw*.3,sv,d.trunk);
  if(!leaf){for(let k=0;k<n;k++){const t=k/(n-1),yy=y+h*lerp(.2,.95,t),r=r0*(1-t*.85);for(let i=0;i<2;i++){const a=a0+k*2.4+i*Math.PI+q(-.4,.4),bk=lit(d.trunk,[0,.5,0],sv,yy,1.3);
    PS([x,yy,z],[x+Math.cos(a)*r*.5,yy+r*.1,z+Math.sin(a)*r*.5],[x+Math.cos(a)*r,yy-r*.1,z+Math.sin(a)*r],.07+h*.004,bk,mul(bk,1.3),1,.5,sw*t,sw*t*1.5,0,0)}}return}
  /* the body of the tree: one dark stroke, broad at the foot and pointed at the top; then the boughs on it, tier on tier */
  {const dk=lit(leaf,[-SUNH[0]*.5,.25,-SUNH[2]*.5],sv*(.55-.2*den),y+h*.5,.8);RK=0;PS([x,y+h*.1,z],[x,y+h*.52,z],[top[0],y+h*1.02,top[2]],r0*(d.airy?1.5:2.1),dk,vary(mul(dk,1.2),.15),1,d.airy?.55:.3,0,sw*1.6,.15,0);RK=1}
  for(let k=0;k<n;k++){const t=k/(n-1),yy=y+h*lerp(.16,.92,t),r=r0*(1-t*.84)*q(.85,1.12),m=t<.5?4:3,sh=sv*(1-.45*den*(1-t));
   for(let i=0;i<m;i++){const a=a0+k*1.9+i/m*TAU+q(-.3,.3),dx=Math.cos(a),dz=Math.sin(a),col=lit(leaf,[dx*.75,.5,dz*.75],sh,yy,q(.84,1.16));
    PS([x+dx*r*.1,yy+r*.3,z+dz*r*.1],[x+dx*r*.6,yy+r*.12,z+dz*r*.6],[x+dx*r*.98,yy-r*.36,z+dz*r*.98],r*(d.airy?.5:.7),col,vary(mul(col,1.2),.2),d.airy?2:0,.55,sw*t,sw*t*1.6,.25,0);
    if(W.snow&&i%2===0){const sn=lit(SNOWC,[dx*.4,.9,dz*.4],sh,yy);PS([x+dx*r*.1,yy+r*.44,z+dz*r*.1],[x+dx*r*.5,yy+r*.32,z+dz*r*.5],[x+dx*r*.85,yy-r*.08,z+dz*r*.85],r*.4,sn,mul(sn,1.1),2,.5,sw*t,sw*t*1.6,0,0)}}}
  const col=lit(leaf,[SUNH[0]*.5,.7,SUNH[2]*.5],sv,y+h);RK=0;PS([x,y+h*.84,z],[top[0],y+h*.94,top[2]],[top[0],y+h*1.03,top[2]],r0*.3,col,mul(col,1.2),2,.4,sw*.8,sw*1.6,.25,0)},
 /* a cypress: one dark flame */
 column(x,y,z,h,f,sv){const leaf=one(f.leaf),d=f.def,r=h*d.w*q(.9,1.2),sw=h*.008,lean=q(-.02,.02)*h;
  trunk([x,y-.3,z],[x,y+h*.04,z],[x,y+h*.09,z],h*.02+.1,0,sv,d.trunk);
  const dk=lit(leaf,[-SUNH[0]*.8,.3,-SUNH[2]*.8],sv*.6,y+h*.5,.9),lt=lit(leaf,[SUNH[0]*.8,.5,SUNH[2]*.8],sv,y+h*.6,1.2);
  RK=0;PS([x,y+.1,z],[x+lean*.4,y+h*.5,z],[x+lean,y+h,z],r*2.3,vary(dk,.15),vary(mul(dk,1.25),.2),2,.3,0,sw*2,.2,0);
  PS([x+SUNH[0]*r*.5,y+h*.08,z+SUNH[2]*r*.5],[x+SUNH[0]*r*.6+lean*.4,y+h*.5,z+SUNH[2]*r*.6],[x+lean+SUNH[0]*r*.1,y+h*.96,z+SUNH[2]*r*.1],r*1.1,lt,mul(lt,1.25),2,.45,0,sw*2,.3,0);
  RK=2;for(let i=0;i<5;i++){const t=q(.1,.82),a=pr()*TAU,o=r*q(.3,.8),c=lit(leaf,[Math.cos(a)*.7,.5,Math.sin(a)*.7],sv,y+h*t,q(.85,1.2)),bx=x+lean*t+Math.cos(a)*o,bz=z+Math.sin(a)*o;
   PS([bx,y+h*t,bz],[bx,y+h*(t+.07),bz],[bx-Math.cos(a)*o*.4,y+h*Math.min(t+.16,1),bz-Math.sin(a)*o*.4],r*.9,c,mul(c,1.2),1,.5,sw*t,sw*t*2,.3,0)}},
 /* a broadleaf tree: a trunk, limbs, a crown of several rounded masses; bare in winter, in blossom in spring where it is that kind */
 round(x,y,z,h,f,sv,den){const d=f.def,leaf=one(f.leaf),bloom=one(f.bloom),r=h*d.w*q(.85,1.1),th=h*q(.28,.4),lx=q(-.06,.06)*h,lz=q(-.06,.06)*h,sw=h*.012,top=[x+lx,y+th+r*.3,z+lz];
  trunk([x,y-.3,z],[x+lx*.5+(d.gnarl?q(-.5,.5):0),y+th*.55,z+lz*.5],top,h*.045+.14+(d.gnarl?.1:0),sw*.3,sv,d.trunk);
  /* a mangrove stands on roots that arch out of its trunk and down into the mud */
  if(d.stilts){const bk=lit(d.trunk,[0,.3,0],sv*.7,y+1),n=4+Math.floor(pr()*3);
   for(let i=0;i<n;i++){const a=pr()*TAU,o=h*q(.1,.2),y0=y+th*q(.35,.8),ex=x+Math.cos(a)*o,ez=z+Math.sin(a)*o;PS([x+lx*.4,y0,z+lz*.4],[x+Math.cos(a)*o*.75,y0-th*.04,z+Math.sin(a)*o*.75],[ex,Math.min(y,H(ex,ez))-.4,ez],h*.012+.07,bk,mul(bk,1.3),1,.4,0,0,0,0)}}
  const cy=y+h-r*.78,nL=3+Math.floor(pr()*3),a0=pr()*TAU,lf=leaf&&vary(leaf,.16);
  for(let k=0;k<nL;k++){const a=a0+k/nL*TAU+q(-.3,.3),o=k?r*q(.38,.6):0,c=[x+lx+Math.cos(a)*o,cy+(k?q(-.25,.3):.35)*r,z+lz+Math.sin(a)*o],lr=r*(k?q(.5,.66):.7);
   if(k&&(k<3||!leaf)){const bk=lit(d.trunk,[-SUNH[0],.2,-SUNH[2]],sv,c[1]);RK=leaf?2.5:1;PS(top,[(top[0]+c[0])/2,(top[1]+c[1])/2-r*.1,(top[2]+c[2])/2],c,h*.02+.08,bk,mul(bk,1.3),1,.4,sw*.3,sw*.8,0,0);RK=1}
   if(leaf){mass(c,lr,lr*.8,d.airy?3:5,lf,sv*(1-.35*den*(k?1:0)),sw,{size:d.airy?.5:.66,core:d.airy?0:1});
    if(bloom)mass(c,lr,lr*.8,d.airy?3:4,bloom,sv,sw,{size:.45,lights:1,trans:.25,glow:.2,core:0})}
   /* bare wood, and on some kinds the blossom or the fruit before the leaf */
   else{twigs(c,lr,d.trunk,sv,sw);if(bloom)mass(c,lr,lr*.8,3,bloom,sv,sw,{size:.4,lights:1,trans:.25,glow:.25,core:0})}
   if(W.snow&&(d.leaf.all||!leaf)&&k<2)snowCap(c,lr,lr*.6,sv,sw)}},
 /* a birch or an aspen: a slender pale trunk with dark marks, a light crown that hangs */
 birch(x,y,z,h,f,sv,den){const d=f.def,leaf=one(f.leaf),sw=h*.016,lx=q(-.07,.07)*h,lz=q(-.07,.07)*h,top=[x+lx,y+h*.94,z+lz],mid=[x+lx*.35+q(-.03,.03)*h,y+h*.5,z+lz*.35],w=h*.022+.1;
  const wt=lit(d.trunk,[SUNH[0]*.5,.4,SUNH[2]*.5],sv,mid[1]),dk=lit(d.trunk2,[0,.5,0],sv,mid[1]);
  RK=0;PS([x,y-.3,z],mid,top,w,wt,mix3(wt,dk,.75),1,.35,0,sw,0,0);RK=1;
  const c=[top[0]*.6+x*.4,y+h*.7,top[2]*.6+z*.4],rx=h*d.w*q(.9,1.15),ry=h*.3;
  if(leaf){const lf=vary(leaf,.14);mass(c,rx,ry,11,lf,sv*(1-.3*den),sw*1.3,{size:.62,lights:4,trans:.45});
   for(let i=0;i<3;i++){const a=pr()*TAU,o=rx*q(.5,.9),bx=c[0]+Math.cos(a)*o,bz=c[2]+Math.sin(a)*o,yy=c[1]-ry*q(.2,.6),col=lit(lf,[Math.cos(a)*.6,.5,Math.sin(a)*.6],sv,yy,q(.9,1.2));
    PS([bx,yy+ry*.3,bz],[bx,yy,bz],[bx+q(-.2,.2),yy-ry*.45,bz],rx*.34,col,mul(col,1.2),1,.5,sw*.6,sw*1.8,.45,0)}}
  else twigs(c,rx*1.2,[.2,.14,.12],sv,sw,7)},
 /* a pine: a bare trunk, warm where the sun is on it, and flat clouds of needles high up; one wide dome for a stone pine, a leaning one for a shore pine */
 pine(x,y,z,h,f,sv,den){const d=f.def,leaf=one(f.leaf),sw=h*.01,ln=d.lean?q(.12,.3)*(pr()<.5?-1:1):q(-.05,.05),la=pr()*TAU,lx=Math.cos(la)*ln*h,lz=Math.sin(la)*ln*h;
  const top=[x+lx,y+h*.9,z+lz],mid=[x+lx*(d.lean?.15:.5),y+h*.5,z+lz*(d.lean?.15:.5)];
  trunk([x,y-.3,z],mid,top,h*.035+.14,sw*.3,sv,d.trunk,d.trunk2);
  const nL=d.lobes+(d.lobes>1&&pr()<.5?1:0),R=h*d.w;
  for(let k=0;k<nL;k++){const t=nL>1?k/(nL-1):1,a=pr()*TAU,o=nL>1?R*q(.25,.6)*(1-t*.5):0,rx=nL>1?R*q(.5,.75)*(1-t*.25):R*q(.9,1.1),ry=rx*(d.flat?.34:d.deep?.6:.42);
   const c=[top[0]+Math.cos(a)*o-lx*(1-t)*.3,y+h*lerp(d.deep?.5:.66,.93,t)-(nL>1?0:ry*.2),top[2]+Math.sin(a)*o-lz*(1-t)*.3];
   if(nL>1&&o>R*.2){const bk=lit(d.trunk2||d.trunk,[0,.3,0],sv,c[1]),tm=[lerp(x,top[0],lerp(.6,.95,t)),c[1]-ry*.6,lerp(z,top[2],lerp(.6,.95,t))];PS(tm,[(tm[0]+c[0])/2,c[1]-ry*.5,(tm[2]+c[2])/2],c,h*.012+.07,bk,mul(bk,1.2),1,.4,sw*.4,sw,0,0)}
   mass(c,rx,ry,nL>1?5:10,leaf,sv*(1-.3*den*(1-t)),sw,{r:rx*(nL>1?.5:.36),flat:1,trans:.3});
   if(W.snow)snowCap(c,rx,ry,sv,sw)}},
 /* an umbrella thorn: a leaning trunk that forks under one flat crown */
 umbrella(x,y,z,h,f,sv){const d=f.def,leaf=one(f.leaf),sw=h*.008,la=pr()*TAU,ln=q(.05,.2)*h,R=h*d.w*q(.5,.62),cy=y+h*.92,cx=x+Math.cos(la)*ln,cz=z+Math.sin(la)*ln;
  const fork=[x+Math.cos(la)*ln*.4,y+h*q(.4,.5),z+Math.sin(la)*ln*.4];
  trunk([x,y-.3,z],[x+Math.cos(la)*ln*.1,y+h*.22,z+Math.sin(la)*ln*.1],fork,h*.045+.14,0,sv,d.trunk);
  const nb=3+Math.floor(pr()*2),a0=pr()*TAU,bk=lit(d.trunk,[-SUNH[0],.2,-SUNH[2]],sv,cy);
  for(let i=0;i<nb;i++){const a=a0+i/nb*TAU+q(-.3,.3),e=[cx+Math.cos(a)*R*q(.4,.7),cy-R*.12,cz+Math.sin(a)*R*q(.4,.7)];
   PS(fork,[(fork[0]+e[0])/2+q(-.2,.2),(fork[1]+e[1])/2-h*.03,(fork[2]+e[2])/2],e,h*.026+.13,bk,mul(bk,1.3),1,.4,0,sw,0,0)}
  mass([cx,cy,cz],R,R*.15,11,vary(leaf,.14),sv,sw,{r:R*.34,flat:1,lights:4,trans:.35})},
 /* a baobab: a bottle of a trunk and short thick limbs, bare in the dry season */
 baobab(x,y,z,h,f,sv){const d=f.def,leaf=one(f.leaf),w=h*q(.2,.27),th=h*q(.5,.6);
  const dk=lit(d.trunk,[-SUNH[0],.15,-SUNH[2]],sv,y+th*.5),br=lit(mul(d.trunk,1.25),SUN,sv,y+th*.5);
  RK=0;PS([x,y-.4,z],[x,y+th*.5,z],[x,y+th,z],w,vary(dk,.1),vary(mul(dk,1.2),.2),0,.2,0,0,0,0);
  PS([x+SUNH[0]*w*.28,y-.3,z+SUNH[2]*w*.28],[x+SUNH[0]*w*.3,y+th*.5,z+SUNH[2]*w*.3],[x+SUNH[0]*w*.2,y+th*.97,z+SUNH[2]*w*.2],w*.42,br,mul(br,1.2),0,.5,0,0,0,0);
  const nb=6+Math.floor(pr()*3),a0=pr()*TAU;RK=1;
  for(let i=0;i<nb;i++){const a=a0+i/nb*TAU+q(-.3,.3),l=h*q(.22,.38),up=q(.45,1),b=[x+Math.cos(a)*w*.25,y+th*.92,z+Math.sin(a)*w*.25],e=[b[0]+Math.cos(a)*l*(1-up*.5),b[1]+l*up,b[2]+Math.sin(a)*l*(1-up*.5)],m=[(b[0]+e[0])/2+Math.cos(a)*l*.15,(b[1]+e[1])/2,(b[2]+e[2])/2+Math.sin(a)*l*.15],c=lit(d.trunk,[Math.cos(a)*.5,.5,Math.sin(a)*.5],sv,e[1]);
   PS(b,m,e,w*.22,c,mul(c,1.25),1,.4,0,h*.004,0,0);
   if(leaf)mass(e,l*.42,l*.3,3,leaf,sv,h*.008,{size:.7,lights:1});
   else for(let k=0;k<2;k++){RK=2;const a2=a+q(-.9,.9),e2=[e[0]+Math.cos(a2)*l*.35,e[1]+l*q(.1,.4),e[2]+Math.sin(a2)*l*.35];PS(e,[(e[0]+e2[0])/2,(e[1]+e2[1])/2+l*.05,(e[2]+e2[2])/2],e2,.09,c,mul(c,1.2),1,.5,0,h*.006,0,0);RK=1}}},
 /* a palm: a thin trunk that bows, and fronds that arch out of its head and move with the wind */
 palm(x,y,z,h,f,sv){const d=f.def,leaf=one(f.leaf),la=pr()*TAU,ln=d.stout||d.low?q(0,.05):q(.08,.3),sw=h*.02,top=d.low?[x,y+h*.05,z]:[x+Math.cos(la)*ln*h,y+h*(d.stout?.72:.86),z+Math.sin(la)*ln*h],mid=[x+Math.cos(la)*ln*h*.25,y+h*.45,z+Math.sin(la)*ln*h*.25];
  const bk=lit(d.trunk,[-SUNH[0]*.6,.3,-SUNH[2]*.6],sv,mid[1]),br=lit(mul(d.trunk,1.3),SUN,sv,mid[1]);
  /* low: no trunk to speak of, the fronds stand up out of the mud */
  RK=0;if(!d.low)PS([x,y-.3,z],mid,top,d.stout?h*.06+.25:h*.022+.16,bk,br,0,.3,0,sw,0,0);
  const n=d.stout?13:10,L=(d.low?h*1.35:h*d.w)*q(.85,1.1),a0=pr()*TAU;RK=1;
  for(let i=0;i<n;i++){const a=a0+i/n*TAU+q(-.25,.25),hi=d.low?i%4!==0:i%3===0,up=hi?q(.5,.9):q(-.05,.35),dx=Math.cos(a),dz=Math.sin(a),l=L*q(.8,1.1)*(hi?.7:1);
   const pm=[top[0]+dx*l*.5,top[1]+l*(.22+up*.5),top[2]+dz*l*.5],pe=[top[0]+dx*l*(hi?.6:1),top[1]+l*(hi?.85:up*.4-.34),top[2]+dz*l*(hi?.6:1)];
   const c=lit(leaf,[dx*.5,.75,dz*.5],sv,pm[1],q(.85,1.2)),c2=lit(leaf,[dx*.5,-.2,dz*.5],sv*.6,pm[1],.8);
   PS(top,pm,pe,l*.24,i%2?c:mix3(c,c2,.5),vary(mul(c,1.25),.2),2,.4,sw,sw*2.2,.6,0)}
  if(!d.stout&&!d.low){const cc=lit([.12,.09,.05],[0,.2,0],sv,top[1]);RK=2;PS([top[0]-.25,top[1]-.25,top[2]],[top[0],top[1]-.45,top[2]],[top[0]+.25,top[1]-.25,top[2]],.5,cc,mul(cc,1.3),3,.3,sw,sw,0,0)}},
 /* bamboo: a clump of tall canes with light leaves in their upper half */
 bamboo(x,y,z,h,f,sv,den){const d=f.def,leaf=one(f.leaf),n=6+Math.floor(pr()*4),sw=h*.03;
  for(let i=0;i<n;i++){const bx=x+q(-1.8,1.8),bz=z+q(-1.8,1.8),hh=h*q(.7,1.05),a=pr()*TAU,ln=hh*q(.06,.2),top=[bx+Math.cos(a)*ln,y+hh,bz+Math.sin(a)*ln],mid=[bx+Math.cos(a)*ln*.2,y+hh*.55,bz+Math.sin(a)*ln*.2];
   const c=lit(d.trunk,[SUNH[0]*.4,.4,SUNH[2]*.4],sv*(1-.3*den),mid[1],q(.85,1.15));RK=0;PS([bx,y-.2,bz],mid,top,.16+hh*.008,c,mul(c,1.3),1,.35,0,sw,.2,0);RK=1;
   /* the leaves: a plume of fine drooping touches along the upper half, thickest at the nodding tip */
   for(let k=0;k<7;k++){const t=1-q(0,.55)*q(.3,1),p=[lerp(mid[0],top[0],t)+q(-.3,.3),y+hh*t+q(-.2,.2),lerp(mid[2],top[2],t)+q(-.3,.3)],a2=pr()*TAU,l=hh*q(.06,.1),lc=lit(leaf,[Math.cos(a2)*.5,.7,Math.sin(a2)*.5],sv*(1-.3*den*(1-t)),p[1],q(.85,1.2));
    PS(p,[p[0]+Math.cos(a2)*l*.55,p[1]-l*.1,p[2]+Math.sin(a2)*l*.55],[p[0]+Math.cos(a2)*l*.8,p[1]-l*.75,p[2]+Math.sin(a2)*l*.8],l*.34,lc,vary(mul(lc,1.25),.2),2,.5,sw*t,sw*t*1.7,.6,0)}}},
 /* a cactus: a ribbed column, with arms that turn upward, or a cluster of columns from one foot */
 cactus(x,y,z,h,f,sv){const d=f.def,col=d.trunk,pillar=(px,py,pz,hh,w)=>{const dk=lit(col,[-SUNH[0]*.7,.2,-SUNH[2]*.7],sv,py+hh*.5,.9),lt=lit(mul(col,1.25),[SUNH[0],.5,SUNH[2]],sv,py+hh*.5,1.1);
   RK=0;PS([px,py-.2,pz],[px,py+hh*.5,pz],[px,py+hh,pz],w,dk,mul(dk,1.3),0,.25,0,0,0,0);RK=1;
   PS([px+SUNH[0]*w*.25,py,pz+SUNH[2]*w*.25],[px+SUNH[0]*w*.25,py+hh*.5,pz+SUNH[2]*w*.25],[px+SUNH[0]*w*.15,py+hh*.97,pz+SUNH[2]*w*.15],w*.4,lt,mul(lt,1.2),0,.6,0,0,0,0)};
  if(d.many){const n=5+Math.floor(pr()*5);for(let i=0;i<n;i++){const a=pr()*TAU,o=q(.2,1.3);pillar(x+Math.cos(a)*o,y,z+Math.sin(a)*o,h*q(.55,1.05),h*.07+.22)}return}
  const w=h*.055+.3;pillar(x,y,z,h,w);
  const na=h>6.2?Math.floor(pr()*4):0;
  for(let i=0;i<na;i++){const a=pr()*TAU,dx=Math.cos(a),dz=Math.sin(a),y0=y+h*q(.3,.55),r=w*q(1.6,2.4),hh=h*q(.2,.38),dk=lit(col,[dx*.5,.3,dz*.5],sv,y0+hh*.5),p0=[x+dx*w*.3,y0,z+dz*w*.3],p2=[x+dx*r,y0+hh,z+dz*r];
   PS(p0,elbow(p0,[x+dx*r*1.05,y0-hh*.08,z+dz*r*1.05],p2),p2,w*.72,dk,mul(dk,1.3),0,.3,0,0,0,0)}},
 /* an ocotillo: long wands from one foot, tipped with red in spring */
 wands(x,y,z,h,f,sv){const d=f.def,bloom=one(f.bloom),n=d.twigs?d.twigs+Math.floor(pr()*3):7+Math.floor(pr()*5),sw=h*.012,wk=d.thick||1,ts=Math.min(1,h/3);
  for(let i=0;i<n;i++){const a=pr()*TAU,sp=q(.12,.42)*h*(d.twigs?d.w*2:1),hh=h*q(.7,1.05),e=[x+Math.cos(a)*sp,y+hh,z+Math.sin(a)*sp],m=[x+Math.cos(a)*sp*.35,y+hh*.55,z+Math.sin(a)*sp*.35],c=lit(d.trunk,[Math.cos(a)*.5,.5,Math.sin(a)*.5],sv,m[1],q(.85,1.2));
   PS([x,y-.1,z],m,e,(.11+h*.006)*wk*(d.twigs?ts*1.4:1),c,mul(c,1.3),1,.4,0,sw,0,0);
   if(bloom){const b=lit(bloom,SUN,sv,e[1],1.1);PS([e[0],e[1]-.1*ts,e[2]],[e[0]+.03,e[1]+.15*ts,e[2]],[e[0]+Math.cos(a)*.1,e[1]+.45*ts,e[2]+Math.sin(a)*.1],.3*ts*(d.twigs?1.3:1),b,mul(b,1.2),2,.3,sw,sw*1.3,.3,.3)}}},
 /* a mound on the sea floor: a brain coral, a boulder coral, a sponge. A dark body and the light on its top. knobs: all lumps; tall: a barrel with a dark mouth */
 dome(x,y,z,h,f,sv){const d=f.def,leaf=one(f.leaf),rx=h*d.w*.5*q(.85,1.15);
  const dk=lit(leaf,[-SUNH[0]*.4,.45,-SUNH[2]*.4],sv*.75,y+h*.5,.84),lt=lit(leaf,[SUNH[0]*.5,.7,SUNH[2]*.5],sv,y+h*.7,1.1);
  if(d.tall){const mo=lit(mul(leaf,.3),[0,1,0],sv*.4,y+h);
   RK=0;PS([x,y-.1,z],[x,y+h*.5,z],[x,y+h,z],rx*2,dk,mul(dk,1.25),0,.25,0,0,0,0);RK=1;
   PS([x+SUNH[0]*rx*.4,y,z+SUNH[2]*rx*.4],[x+SUNH[0]*rx*.45,y+h*.5,z+SUNH[2]*rx*.45],[x+SUNH[0]*rx*.35,y+h*.95,z+SUNH[2]*rx*.35],rx*.8,lt,mul(lt,1.2),0,.5,0,0,0,0);
   PS([x,y+h*.9,z],[x,y+h*.97,z],[x,y+h*1.04,z],rx*1.5,mo,mo,3,.3,0,0,0,0);return}
  RK=0;PS([x,y-h*.15,z],[x,y+h*.42,z],[x,y+h,z],rx*2.1,dk,vary(mul(dk,1.2),.15),3,.3,0,0,0,0);RK=1;
  const n=d.knobs?7:5;
  for(let i=0;i<n;i++){const a=pr()*TAU,o=i?q(.25,.85):0,dx=Math.cos(a)*o,dz=Math.sin(a)*o,r=(d.knobs?rx*q(.35,.55):rx*q(.45,.75)),p=[x+dx*rx,y+h*(1-o*o*.55)*q(.62,.82),z+dz*rx],c=lit(vary(leaf,.14),[dx*.6,.8,dz*.6],sv,p[1],q(.9,1.15));
   PS([p[0],p[1]-r*.36,p[2]],[p[0]+q(-.1,.1)*r,p[1],p[2]],[p[0],p[1]+r*.36,p[2]],r*(d.knobs?1.1:1.5),c,vary(mul(c,1.2),.2),3,.35,0,0,.1,0)}},
 /* a sea fan: branches that spread in one plane, across the swell, and a breath of colour between them for the mesh */
 fan(x,y,z,h,f,sv){const d=f.def,leaf=one(f.leaf),a=pr()*TAU,dx=Math.cos(a),dz=Math.sin(a),R=h*d.w*.5,sw=h*.03,n=4+Math.floor(pr()*3);
  {RK=0;const g=lit(leaf,[0,.6,0],sv,y+h*.5,.8),i=PS([x,y+h*.1,z],[x,y+h*.55,z],[x,y+h,z],R*1.9,g,g,4,.3,0,sw,.5,0);TL.a[i+23]=.5;RK=1}
  for(let i=0;i<n;i++){const t=(i+.5)/n*2-1,sp=t*R*q(.8,1.1),hh=h*(1-.3*t*t)*q(.8,1.05),c=lit(vary(leaf,.15),[dx*t*.5,.6,dz*t*.5],sv,y+hh*.6,q(.9,1.2)),sg=t<0?-1:1;
   PS([x,y-.05,z],[x+dx*sp*.3,y+hh*.5,z+dz*sp*.3],[x+dx*sp,y+hh,z+dz*sp],.05+h*.03,c,mul(c,1.25),1,.4,0,sw,.4,0);
   const m=[x+dx*sp*.42,y+hh*.6,z+dz*sp*.42],s2=sp+sg*R*q(.15,.35);PS(m,[x+dx*(sp*.42+s2)*.5,y+hh*.8,z+dz*(sp*.42+s2)*.5],[x+dx*s2,y+hh*q(.85,1),z+dz*s2],.04+h*.022,c,mul(c,1.2),1,.45,sw*.5,sw,.4,0)}},
 /* kelp: a long stem that rises from the rock toward the day and leans with the swell, blades all along it; where it reaches the surface
    it streams out under it. bulb: a float on top that carries the blades */
 kelp(x,y,z,h,f,sv){const d=f.def,leaf=one(f.leaf),room=Math.max(SURF-.7-y,2),hh=Math.min(h,room),up=hh>=room-.01,a=pr()*TAU,ln=hh*q(.05,.15),sw=hh*.06;
  const b=[x,y-.1,z],tp=[x+Math.cos(a)*ln,y+hh,z+Math.sin(a)*ln],md=[x+Math.cos(a)*ln*.35+q(-.5,.5),y+hh*.5,z+Math.sin(a)*ln*.35+q(-.5,.5)],st=lit(d.trunk,[0,.5,0],sv,y+hh*.5,.9);
  RK=0;PS(b,md,tp,.1+h*.006,st,mul(st,1.3),1,.3,0,sw,.3,0);RK=1;
  const blade=(p,a2,l,dn,t)=>{const c=lit(vary(leaf,.16),[Math.cos(a2)*.5,.6,Math.sin(a2)*.5],sv,p[1],q(.85,1.2));
   PS(p,[p[0]+Math.cos(a2)*l*.5,p[1]+l*.1*dn,p[2]+Math.sin(a2)*l*.5],[p[0]+Math.cos(a2)*l*.92,p[1]-l*.42*dn,p[2]+Math.sin(a2)*l*.92],l*.28,c,mul(c,1.25),2,.45,sw*t,sw*t*1.5,.7,0)};
  if(d.bulb){const c=lit(leaf,[0,.7,0],sv,tp[1],1.1);RK=0;PS([tp[0],tp[1]-.3,tp[2]],tp,[tp[0],tp[1]+.3,tp[2]],.55,c,mul(c,1.2),3,.3,sw,sw,.3,0);RK=1;
   for(let i=0;i<5;i++)blade(tp,CUR+q(-.5,.5),h*q(.2,.34),q(.3,1),1)}
  else{const n=Math.round(5+hh*.4);for(let i=0;i<n;i++){const t=q(.12,1);blade(along(b,md,tp,t),pr()*TAU,(1.2+h*.05)*q(.7,1.3),1,t)}
   if(up)for(let i=0;i<3;i++)blade([tp[0]+q(-.6,.6),tp[1]+q(-.2,.2),tp[2]+q(-.6,.6)],CUR+q(-.4,.4),h*q(.14,.26),.15,1)}},
 /* a shrub: one low mass, with its bloom on it where it has one; a mangrove stands on stilts in the water */
 shrub(x,y,z,h,f,sv){const d=f.def,leaf=one(f.leaf),bloom=one(f.bloom),rx=h*d.w*.5*q(.85,1.2),ry=h*.5,sw=h*.02,c=[x,y+ry*.9,z];
  if(d.stilts){const bk=lit(d.trunk,[0,.3,0],sv,SEA+.5);for(let i=0;i<4;i++){const a=pr()*TAU,o=rx*q(.6,1.1);PS([x,y+ry*.8,z],[x+Math.cos(a)*o*.7,y+ry*.6,z+Math.sin(a)*o*.7],[x+Math.cos(a)*o,y-.5,z+Math.sin(a)*o],.1,bk,mul(bk,1.3),1,.4,0,0,0,0)}c[1]+=ry*.4}
  if(leaf){const lf=vary(leaf,.14),n=d.tall?5:6;
   for(let i=0;i<n;i++){RK=i?1:0;const a=pr()*TAU,sp=i?q(.35,1):0,dx=Math.cos(a)*sp,dz=Math.sin(a)*sp,hh=ry*2*(1-.4*sp)*q(.8,1.1),col=lit(lf,[dx*.7,.6,dz*.7],sv,c[1],q(.85,1.15));
    PS([x+dx*rx*.2,c[1]-ry*.9,z+dz*rx*.2],[x+dx*rx*.55,c[1]-ry*.9+hh*.55,z+dz*rx*.55],[x+dx*rx*.95,c[1]-ry*.9+hh,z+dz*rx*.95],rx*q(.6,.85),col,vary(mul(col,1.2),.2),0,q(.4,.65),sw*.3,sw,.35,0)}
   RK=2;for(let i=0;i<(bloom?0:2);i++){const a=pr()*TAU,sp=q(.2,.7),col=lit([lf[0]*1.12+.015,lf[1]*1.1+.015,lf[2]*1.02],SUN,sv,c[1]),px=x+Math.cos(a)*sp*rx+SUNH[0]*rx*.3,pz=z+Math.sin(a)*sp*rx+SUNH[2]*rx*.3;
    PS([px,c[1]-ry*.1,pz],[px+q(-.1,.1),c[1]+ry*.3,pz],[px+q(-.2,.2)*rx,c[1]+ry*.7,pz],rx*.45,col,mul(col,1.12),0,.5,sw*.6,sw,.35,0)}}
  else twigs([x,y+ry*.3,z],rx*1.3,d.trunk,sv,sw,5);
  RK=1;if(bloom)mass([c[0],c[1]+ry*.15,c[2]],rx,ry*.85,d.lush?6:4,bloom,sv,sw,{size:.42,lights:0,trans:.25,glow:.3,core:0})}};
/* a boulder: a dark body and the side the light is on */
function boulder(b,sv){const s=b.s,g=W.ground,n=1+Math.floor(pr()*2.4);
 for(let i=0;i<n;i++){const ox=i?q(-.6,.6)*s:0,oz=i?q(-.6,.6)*s:0,r=s*q(.6,1)*(i?.7:1),p=[b.x+ox,H(b.x+ox,b.z+oz)+r*.4,b.z+oz];
  const dk=lit(g.rock,[-SUNH[0]*.6,.2,-SUNH[2]*.6],sv*.6,p[1],.85),lt=lit(W.snow?SNOWC:g.rock2,[SUNH[0]*.6,.7,SUNH[2]*.6],sv,p[1],1.1);
  PS([p[0]-r*.7,p[1]-r*.1,p[2]],[p[0],p[1]+r*.05,p[2]],[p[0]+r*.7,p[1]-r*.1,p[2]],r*1.05,dk,mul(dk,1.25),3,.3,0,0,0,0);
  PS([p[0]-r*.4+SUNH[0]*r*.25,p[1]+r*.25,p[2]+SUNH[2]*r*.25],[p[0]+SUNH[0]*r*.25,p[1]+r*.36,p[2]+SUNH[2]*r*.25],[p[0]+r*.4+SUNH[0]*r*.25,p[1]+r*.22,p[2]+SUNH[2]*r*.25],r*.5,lt,mul(lt,1.2),3,.5,0,0,0,0)}}
/* the shadow a thing throws: a soft dark stroke on the ground, away from the sun, in the colour the ground has in the shade */
function castShade(x,z,len,wid,op){if(shadeAt(x,z)<.35)return;const sx=x+SUNH[0]*len*.12,sz=z+SUNH[2]*len*.12,ex=x-SUNH[0]*len,ez=z-SUNH[2]*len,mx=(sx+ex)/2,mz=(sz+ez)/2,hm=H(mx,mz);if(hm<SEA+.15)return;
 const n=nrm(mx,mz),c=lit(groundAlb(mx,mz,hm,n[1]),n,0,hm,.8),i=put(SL,sx,H(sx,sz)+.28,sz,mx,hm+.3,mz,ex,Math.max(H(ex,ez),SEA)+.28,ez,wid,c,mul(c,1.12),4,PB-.3,.3,op,pr());lie(SL,i,n)}

/* a plant far off, past the edge of the map where the eye never comes: its dark body and the light on it, two or three strokes */
function farForm(x,y,z,h,f,sv){const d=f.def,leaf=one(f.leaf)||mix3(d.trunk,[.3,.26,.22],.4),bare=!f.leaf,sw=h*.012,w=d.w||.3;
 const dk=lit(leaf,[-SUNH[0]*.5,.25,-SUNH[2]*.5],sv*.55,y+h*.5,.82),lt=lit(leaf,[SUNH[0]*.6,.7,SUNH[2]*.6],sv,y+h*.7,1.08),dry=bare?.85:.35;
 if(d.form==='spire'||d.form==='column'||d.form==='bamboo'||d.form==='cactus'||d.form==='kelp'||d.form==='wands'){const r=h*Math.min(w,.3)*1.1;
  PS([x,y,z],[x,y+h*.5,z],[x,y+h,z],r*2,dk,vary(mul(dk,1.2),.15),1,dry,0,sw,.15,0);
  PS([x+SUNH[0]*r*.4,y+h*.1,z+SUNH[2]*r*.4],[x+SUNH[0]*r*.45,y+h*.5,z+SUNH[2]*r*.45],[x+SUNH[0]*r*.1,y+h*.95,z+SUNH[2]*r*.1],r,lt,mul(lt,1.2),1,dry+.15,0,sw,.25,0);return}
 const low=d.small||d.form==='dome'||d.form==='fan',r=h*w*.5,ry=low?h*.5:Math.min(r*.8,h*.45),cy=low?y+h*.5:y+h-ry;
 if(!low){const bk=lit(d.trunk,[-SUNH[0],.2,-SUNH[2]],sv,y+h*.3);PS([x,y-.2,z],[x,y+(cy-y)*.5,z],[x,cy,z],h*.045+.14,bk,mul(bk,1.3),1,.3,0,0,0,0)}
 PS([x,cy-ry*.8,z],[x,cy,z],[x,cy+ry*.8,z],r*2.1,dk,vary(mul(dk,1.2),.15),3,dry,sw*.8,sw,.2,0);
 PS([x+SUNH[0]*r*.35,cy-ry*.1,z+SUNH[2]*r*.35],[x+SUNH[0]*r*.35,cy+ry*.3,z+SUNH[2]*r*.35],[x+SUNH[0]*r*.3,cy+ry*.75,z+SUNH[2]*r*.3],r*1.3,lt,vary(mul(lt,1.15),.2),3,dry+.1,sw*.8,sw,.3,0)}
let CUR=0;   /* which way the swell carries what floats under the surface */
/* a region's trees, shrubs and boulders, and their shadows */
hooks.plants=(r,early,time)=>{const list=W.plantsIn[r.k],B=W.biomeDef;TL=layer(Math.max(64,list.length*(r.rim?8:26)));SL=layer(Math.max(16,list.length+8));CUR=mkRng(W.seed*5+2)()*TAU;
 for(const p of list){pr=mkRng(p.r*1e9);const f=W.flora[p.sp],d=f.def,h=lerp(d.h[0],d.h[1],p.s-.5>0?Math.min(1,(p.s-.5)*1.6):0)*(.9+.2*pr());
  PB=early?T0+4+pr()*4.5:time+pr()*1.5;
  const sv=sunVis(p.x,p.y+h*.7,p.z),den=d.solo?0:smooth(B.woodAt,B.woodAt+.16,woodAt(W,p.x,p.z))*Math.min(1,B.cover);
  /* a far form is two or three strokes already: it keeps them all (rank 0) */
  const from=TL.n;RK=1;if(Math.max(Math.abs(p.x),Math.abs(p.z))>HALF+70){RK=0;farForm(p.x,p.y,p.z,h,f,sv)}else{FORMS[d.form](p.x,p.y,p.z,h,f,sv,den);ranks(from)}
  const wide=d.form==='column'||d.form==='cactus'||d.form==='wands'||d.form==='bamboo'||d.form==='kelp'||d.form==='fan'?h*.18:d.form==='spire'?h*d.w*1.5:d.form==='shrub'||d.form==='dome'?h*d.w*.9:h*d.w*1.7;
  castShade(p.x,p.z,Math.min(h*SHL,46)*(d.form==='shrub'?1.1:.95),Math.max(wide,.5),d.form==='shrub'?.6:.74)}
 RK=0;for(const b of W.boulders){if(Math.abs(b.x-r.cx)>RS/2||Math.abs(b.z-r.cz)>RS/2)continue;pr=mkRng(b.r*1e9);PB=early?T0+3.5+pr()*3:time+pr();boulder(b,shadeAt(b.x,b.z));castShade(b.x,b.z,Math.min(b.s*.9*SHL,8),b.s*1.3,.7)}
 const rk=byRank(TL),tm=hang(strokeMesh(TL,treeMat,8),7),sm=hang(strokeMesh(SL,shadeMat,4),4.5);return{Ms:[tm,sm],rk,box:reach(TL)}};

/* THE LOW GROWTH of a region: one mark to a step of the ground or so. Grass takes the colour of the meadow it stands in and leans with
   the wind; reeds stand along the water; flowers stand where their kind has its fields (paint.js tints the ground there), in the open,
   under the trees or along the shore. Lavender grows in rows. */
hooks.low=(r,early,time)=>{const L=layer(2400),R=mkRng(r.k*977+W.seed*13),B=W.biomeDef,cs=1.7,n=Math.round(RS/cs),x0=r.cx-RS/2,z0=r.cz-RS/2;TL=L;pr=R;
 /* the grasses of the meadow (a world has two, each with its own stretches), the reed, and what stands in fields of its own: flowers, sea grass */
 const meadow=l=>l.def.kind==='grass'&&l.def.where!=='field',grasses=W.low.filter(meadow),reed=W.low.find(l=>l.def.kind==='reed'),flowers=W.low.filter(l=>!meadow(l)&&l.def.kind!=='reed');
 const rowA=mkRng(W.seed*5+1)()*TAU,rc=Math.cos(rowA),rs=Math.sin(rowA);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){let x=x0+(i+R())*cs,z=z0+(j+R())*cs;const h=H(x,z),e=h-SEA;if(e<-.4)continue;
  const nn=nrm(x,z);if(nn[1]<.86)continue;const sv=shadeAt(x,z);PB=early?T0+7+R()*3.5:time+R()*1.2;
  /* reeds: clumps in the shallows and on the wet shore */
  if(reed&&e<.9){if(fbm(x*.05+W.nx,z*.05+W.nz,2)>.52&&R()<.8){const col=colOf(reed.def);for(let k=0;k<2;k++){const bx=x+q(-.5,.5),bz=z+q(-.5,.5),hh=q(reed.def.h[0],reed.def.h[1]),a=R()*TAU,ln=hh*q(.05,.2),c=lit(col,[SUNH[0]*.3,.8,SUNH[2]*.3],sv,SEA+1,q(.8,1.2));
     PS([bx,H(bx,bz)-.05,bz],[bx+Math.cos(a)*ln*.3,H(bx,bz)+hh*.55,bz+Math.sin(a)*ln*.3],[bx+Math.cos(a)*ln,H(bx,bz)+hh,bz+Math.sin(a)*ln],.16+hh*.05,c,mul(c,1.3),1,.4,0,hh*.2,.6,0)}}}
  if(e<.9)continue;
  const wood=smooth(B.woodAt,B.woodAt+.13,woodAt(W,x,z))*Math.min(1,B.cover);
  /* grass: tufts in the colour of the meadow, lighter at the tip */
  const grass=grasses[grasses.length>1&&fieldAt(W,x,z,7)>.5?1:0];
  if(grass&&R()<(grass.def.sparse||1)*(1-.6*wood)*(W.snow?.3:1)*smooth(.9,2,e)){const d=grass.def,hh=q(d.h[0],d.h[1])*(.8+.5*fbm(x*.03+W.nz,z*.03+W.nx,2));
   const al=W.snow?[.5,.42,.26]:meadowAlb(x,z),c=lit(al,[nn[0],nn[1],nn[2]],sv,h,q(.95,1.2)),c2=[c[0]*1.22+.01,c[1]*1.2+.01,c[2]*1.1];
   for(let k=0;k<3;k++){const a=R()*TAU,ln=hh*q(.15,.6),bx=x+q(-.55,.55),bz=z+q(-.55,.55),by=H(bx,bz),bh=hh*q(.7,1.15);
    PS([bx,by-.05,bz],[bx+Math.cos(a)*ln*.3,by+bh*.6,bz+Math.sin(a)*ln*.3],[bx+Math.cos(a)*ln,by+bh,bz+Math.sin(a)*ln],.05+bh*q(.06,.11),c,c2,1,.5,0,bh*.3,.3,0)}}
  for(const fl of flowers){const d=fl.def,F=FIELDS.find(f=>f.low===fl);let m;
   if(F)m=fieldMask(F,x,z,e)*1.5;
   else if(d.where==='wood')m=wood*smooth(.5,.6,fieldAt(W,x,z,fl.k+5))*1.2;
   else if(d.where==='shore')m=(1-smooth(1.6,3.2,e))*smooth(.46,.56,fieldAt(W,x,z,fl.k+5));
   else m=smooth(.52,.62,fieldAt(W,x,z,fl.k+5))*(1-wood)*.8;
   if(m<=0||R()>m*fl.amount)continue;
   const col=colOf(d),hh=q(d.h[0],d.h[1]),c=lit(col,[SUNH[0]*.3,.9,SUNH[2]*.3],sv,h,q(.85,1.15)),c2=[c[0]*1.2+.02,c[1]*1.2+.02,c[2]*1.2+.02];
   /* sea grass: blades in its own green, that lean with the swell */
   if(d.kind==='grass'){for(let k=0;k<3;k++){const a=R()*TAU,ln=hh*q(.2,.6),bx=x+q(-.55,.55),bz=z+q(-.55,.55),by=H(bx,bz),bh=hh*q(.7,1.2);
     PS([bx,by-.05,bz],[bx+Math.cos(a)*ln*.3,by+bh*.6,bz+Math.sin(a)*ln*.3],[bx+Math.cos(a)*ln,by+bh,bz+Math.sin(a)*ln],.07+bh*q(.08,.13),c,c2,1,.45,0,bh*.4,.4,0)}}
   else if(d.kind==='cushion'){
    if(d.rows){const u=x*rc+z*rs,v=Math.round((z*rc-x*rs)/2.3)*2.3+q(-.12,.12);x=u*rc-v*rs;z=u*rs+v*rc}
    const y=H(x,z),l=d.rows?.8:q(.35,.6),dx=d.rows?rc:Math.cos(R()*TAU),dz=d.rows?rs:Math.sin(R()*TAU);
    PS([x-dx*l,y+hh*.45,z-dz*l],[x,y+hh*.75,z],[x+dx*l,y+hh*.45,z+dz*l],hh*1.5+.25,c,c2,3,.4,0,.04,.2,.3)}
   else if(d.kind==='plume'){const a=R()*TAU,ln=hh*.25,st=lit([.5,.44,.28],[0,.8,0],sv,h),tp=[x+Math.cos(a)*ln,h+hh,z+Math.sin(a)*ln];
    PS([x,h,z],[x+Math.cos(a)*ln*.3,h+hh*.55,z+Math.sin(a)*ln*.3],tp,.12+hh*.04,st,mul(st,1.3),1,.4,0,hh*.25,.5,0);
    PS([tp[0],tp[1]-hh*.2,tp[2]],[tp[0]+Math.cos(a)*.1,tp[1]+hh*.05,tp[2]+Math.sin(a)*.1],[tp[0]+Math.cos(a)*hh*.25,tp[1]+hh*.12,tp[2]+Math.sin(a)*hh*.25],hh*.2,c,c2,2,.4,hh*.25,hh*.4,.7,.2)}
   else for(let k=0;k<(d.spike?1:2);k++){const fx=x+q(-.6,.6),fz=z+q(-.6,.6),y=H(fx,fz)+hh*q(.75,1.05);
    if(d.spike)PS([fx,y-hh*.55,fz],[fx+q(-.04,.04),y-hh*.2,fz],[fx+q(-.08,.08),y+hh*.1,fz],.1+hh*.07,c,c2,2,.35,hh*.08,hh*.22,.4,.35);
    else{const s=q(.16,.3)+hh*.08;PS([fx-s*.5,y,fz],[fx,y+s*.15,fz],[fx+s*.5,y,fz],s,c,c2,3,.3,hh*.18,hh*.18,.4,.4)}}}}
 return{Ms:[hang(strokeMesh(L,lowMat,4),7.5)]}};
/* the grass of the meadow at (x, z) as the eye reckons it when it looks closer (main.js): [the least and the most a tuft is tall there, the share of
   steps of the ground that have a tuft]. The same sums as the grass in hooks.low above: change one and the other must follow */
export function grassAt(x,z){if(!W||W.under)return null;const e=H(x,z)-SEA;if(e<.9||nrm(x,z)[1]<.86)return null;
 const gs=W.low.filter(l=>l.def.kind==='grass'&&l.def.where!=='field');if(!gs.length)return null;
 const d=gs[gs.length>1&&fieldAt(W,x,z,7)>.5?1:0].def,B=W.biomeDef,wood=smooth(B.woodAt,B.woodAt+.13,woodAt(W,x,z))*Math.min(1,B.cover);
 const p=(d.sparse||1)*(1-.6*wood)*(W.snow?.3:1)*smooth(.9,2,e),m=.8+.5*fbm(x*.03+W.nz,z*.03+W.nx,2);return p>0?[d.h[0]*m,d.h[1]*m,p]:null}
