// The animals: a few strokes each, painted again every frame where they are by then. Herds graze and amble over the open land,
// birds cross the sky in lines or sail on the air, waders stand in the shallows, swans drift on the water, and far out a whale shows
// its back now and then. Under water fish go round in schools or hang over a coral, rays and turtles glide, jellyfish drift.
// Nobody is in a hurry.
import {TAU,SEA,WS,lerp,smooth,mul,mix3,mkRng} from './world.js';
import {layer,put,lie,strokeMesh,strokeMat,U} from './brush.js';
import {W,T0,H,nrm,lit,shadeAt,groundAlb,SUNH,SHL,UNDER,SURF,cam,cF,hooks,hang,COMMON} from './paint.js';
import {FAUNA} from './nature.js';
import {amble,beast} from './beasts.js';

const SC=1,BS=1;   /* animals and birds are painted at their true size: far off they are small, or hidden, and the eye looks closer now and then (main.js) */
const bodyMat=strokeMat(COMMON,['WORLD','FORM']),softMat=strokeMat(COMMON,['WORLD'],{blend:true,minPx:2});
const AL=layer(3000),CL=layer(600),PL=layer(64);
const aM=hang(strokeMesh(AL,bodyMat,6),7.2),cM=hang(strokeMesh(CL,softMat,4),4.6),pM=hang(strokeMesh(PL,softMat,4),7.3);
const rnd=Math.random,clamp=(x,a,b)=>x<a?a:x>b?b:x;
const cap=c=>{const m=Math.max(c[0],c[1],c[2]);if(m>1.2){const k=1.2/m;c[0]*=k;c[1]*=k;c[2]*=k}return c};
const UP=[0,.85,0];

/* the stroke being put down: all of an animal's strokes keep their own seed, so its paint does not crawl as it moves */
let OP=1,BT=0,SD=0,sk=0,DIST=0,NOW=0,SIGHT=1e9;   /* SIGHT: under water, how far off a thing can still be seen */
const P=(a,m,b,w,c1,c2,shape,dry)=>put(AL,a[0],a[1],a[2],m[0],m[1],m[2],b[0],b[1],b[2],w,c1,c2,shape,BT,dry,OP,(SD+(sk++)*.0731)%1);
/* for measuring (PW.census.seen): how many animals stand in the picture of the last frame large enough to be read, 8 px or more on a
   screen 768 high, and how many of those stand clear, at 24 px or more; then the same two for those that are not of the air */
const SEEN=[0,0,0,0];let CV=0,GR=0;
/* HOW LARGE an animal stands on the picture: its size over its distance, times what the lens enlarges (ZM: 1 at the eye's wide lens, more
   when it looks closer; KS, of which .012 is 10 px on a screen 768 high). From that follows how much
   of the detail it gets that only shows from near by (ND, 0 to 1: it comes in slowly between 16 and 30 px of body), and whether it counts as
   seen. size is what is measured for the count, body what the detail goes by: for a bird its body, not its wings. */
let KS=0,ND=0,dk=0,EX=0,EY=0,EZ=0,EM=1,ZM=1;
const mark=(x,y,z,size,body=size)=>{const vx=x-cam.x,vy=y-cam.y,vz=z-cam.z,d=Math.hypot(vx,vy,vz),k=size/d*ZM,e=-body*.12/d;KS=k;ND=smooth(.02,.036,body/d*ZM);dk=0;EM=1;EX=vx*e;EY=vy*e;EZ=vz*e;
 if(d>SIGHT*.7||vx*cF[0]+vy*cF[1]+vz*cF[2]<d*CV)return;if(k>.01)SEEN[GR]++;if(k>.03)SEEN[GR+1]++};
/* a stroke of that detail. It has seeds of its own: were it to take its seed from the row of the others, their paint would change the moment it came.
   And it lies a little toward the eye (EX, EY, EZ): a body is a mark that faces the eye, and what is laid on the middle of the animal is behind
   the lower half of it when seen from above */
const N=(a,m,b,w,c1,c2,shape,dry)=>put(AL,a[0]+EX*EM,a[1]+EY*EM,a[2]+EZ*EM,m[0]+EX*EM,m[1]+EY*EM,m[2]+EZ*EM,b[0]+EX*EM,b[1]+EY*EM,b[2]+EZ*EM,w,c1,c2,shape,BT,dry,OP*ND,(SD+.41+(dk++)*.0531)%1);
const vis=(x,y,z,far,cv)=>{const vx=x-cam.x,vy=y-cam.y,vz=z-cam.z,d=Math.hypot(vx,vy,vz);DIST=d;return d<far&&(d<25||(vx*cF[0]+vy*cF[1]+vz*cF[2])/d>cv-.12)};

/* may this kind stand or swim here? */
function fits(d,x,z){if(Math.abs(x)>WS*.47||Math.abs(z)>WS*.47)return false;const e=H(x,z)-SEA,f=d.form;
 if(f==='quad')return(d.hab==='shore'?e>.35&&e<4.5:d.hab==='crag'?e>8:e>.9)&&nrm(x,z)[1]>(d.hab==='crag'?.7:.92);
 if(f==='wader')return d.hab==='shore'?e>.3&&e<3:d.hab==='meadow'?e>.9&&nrm(x,z)[1]>.92:e<-.05&&e>-.7;
 if(f==='swim')return e<-.9;
 return e<-5}

let ALL=[];
hooks.world=w=>{ALL=[];const R=mkRng(w.seed*31+5);
 for(const g of w.groups){const d=g.sp.def,G={d,g,list:[],x:g.x,z:g.z,rad:g.rad,t:60+R()*120,y:null};
  for(let i=0;i<g.n;i++){const a={s:g.n>4&&R()<.18?.64:lerp(.88,1.12,R()),sd:R(),r:R(),r2:R(),male:R()<.4,h:R()*TAU,t:R()*20,st:0,gz:R()<.7?1:0,g:0,walk:0,ph:R()*TAU,x:0,z:0,y:0,tx:0,tz:0,sc:null,sn:UP,sx:1e9,sz:0,sv:1};
   if(!g.air){let ok=false;for(let k=0;k<14&&!ok;k++){const an=R()*TAU,rr=Math.sqrt(R())*g.rad;a.x=g.x+Math.cos(an)*rr;a.z=g.z+Math.sin(an)*rr;ok=fits(d,a.x,a.z)}
    if(!ok){a.x=g.x+(R()-.5)*3;a.z=g.z+(R()-.5)*3}a.y=H(a.x,a.z);a.g=d.nograze?0:a.gz}
   G.list.push(a)}
  ALL.push(G)}};
hooks.mirror=on=>{cM.visible=!on};

/* walking about: an animal rests (and grazes), then walks to another spot within its group's ground */
function roam(G,a,d,dt,v,stride,rest){a.t-=dt;
 if(a.st===1){const ex=a.tx-a.x,ez=a.tz-a.z,dd=Math.hypot(ex,ez);
  if(dd<.5||a.t<-45){a.st=0;a.t=rest[0]+rnd()*rest[1];a.gz=d.nograze?0:rnd()<.75?1:0}
  else{let dh=Math.atan2(ez,ex)-a.h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));a.h+=clamp(dh,-dt*1.3,dt*1.3);const k=Math.max(0,Math.cos(dh)),nx=a.x+Math.cos(a.h)*v*dt*k,nz=a.z+Math.sin(a.h)*v*dt*k;
   if(k>.5&&!fits(d,nx,nz)){a.st=0;a.t=3+rnd()*6}else{a.x=nx;a.z=nz;a.ph+=dt*v*k/stride*TAU}}}
 else if(a.t<=0){a.t=4;for(let k=0;k<6;k++){const an=rnd()*TAU,rr=Math.sqrt(rnd())*G.rad,x=G.x+Math.cos(an)*rr,z=G.z+Math.sin(an)*rr;if(fits(d,x,z)){a.tx=x;a.tz=z;a.st=1;a.t=0;break}}}
 a.walk+=((a.st===1?1:0)-a.walk)*Math.min(1,dt*2.5);a.g+=((a.st===0&&a.gz?1:0)-a.g)*Math.min(1,dt*.9)}

/* the shadow of an animal on the ground, in the colour the ground has in the shade */
function shadow(a,L,S){if(a.sv<.4)return;
 if(!a.sc||Math.hypot(a.x-a.sx,a.z-a.sz)>1.5){const h=H(a.x,a.z),n=nrm(a.x,a.z);a.sc=lit(groundAlb(a.x,a.z,h,n[1]),n,0,h,.8);a.sn=n;a.sx=a.x;a.sz=a.z}
 const len=Math.min(S*SHL,11),sx=a.x+SUNH[0]*L*.25,sz=a.z+SUNH[2]*L*.25,ex=a.x-SUNH[0]*len,ez=a.z-SUNH[2]*len,mx=(sx+ex)/2,mz=(sz+ez)/2;
 const i=put(CL,sx,a.y+.14,sz,mx,Math.max(H(mx,mz),SEA)+.16,mz,ex,Math.max(H(ex,ez),SEA)+.14,ez,L*.8,a.sc,a.sc,4,BT,.3,.62*OP,a.sd);lie(CL,i,a.sn)}

/* THE FOUR-LEGGED ANIMALS: the herd here; how each walks and how it is painted is in beasts.js */
function quads(G,d,time,dt,cv){
 /* the herd moves on now and then, to a place nearby */
 G.t-=dt;if(G.t<=0){G.t=80+rnd()*160;for(let k=0;k<8;k++){const an=rnd()*TAU,rr=20+rnd()*35,x=G.x+Math.cos(an)*rr,z=G.z+Math.sin(an)*rr;
   /* not toward the hunters, and a hunter not in among a herd */
   if(fits(d,x,z)&&!ALL.some(o=>o!==G&&o.d.form==='quad'&&!o.d.hunt!==!d.hunt&&Math.hypot(o.x-x,o.z-z)<70)){G.x=x;G.z=z;break}}}
 for(const a of G.list){const S=d.size*a.s*SC;amble(G,a,d,dt,G.show?ANY:fits);   /* how it walks and how it is painted: beasts.js */
  if(!vis(a.x,a.y+S*.6,a.z,330,cv))continue;
  a.sv=shadeAt(a.x,a.z);const dist=DIST;beast(AL,OP,BT,a,d,time);if(dist<200)shadow(a,d.len*S,S)}}
const ANY=()=>true;

/* A BIRD ON THE WING: a body and two wings that beat or are held out; fl is where the wing tips are, -1 down to 1 up */
function bird(x,y,z,h,S,cb,ct,fl,o){const dx=Math.cos(h),dz=Math.sin(h),rx=-dz,rz=dx,wd=S*(o.slim?.1:o.broad?.24:.16),k=S*.5*(1-.25*Math.abs(fl));
 P([x-dx*S*.2,y,z-dz*S*.2],[x,y,z],[x+dx*S*.2,y,z+dz*S*.2],S*.1,cb,cb,2,.3);
 for(let s=-1;s<=1;s+=2){const mx=x+rx*s*S*.26+dx*S*.03,my=y+fl*S*.2+S*.03,mz=z+rz*s*S*.26+dz*S*.03,tx=x+rx*s*k-dx*S*.07,ty=y+fl*S*.3,tz=z+rz*s*k-dz*S*.07;
  P([x,y,z],[mx,my,mz],[tx,ty,tz],wd,cb,o.tip?cb:ct,1,.35);
  if(o.tip)P([(mx+tx)/2,(my+ty)/2,(mz+tz)/2],[(mx+3*tx)/4,(my+3*ty)/4,(mz+3*tz)/4],[tx,ty,tz],wd*.75,ct,ct,1,.35);
  /* near by, on the broad wings of a bird that sails: the feathers at their tips, spread like fingers */
  if(ND>0&&o.broad)for(let j=-1;j<=1;j++){const bx=lerp(mx,tx,.72),by=lerp(my,ty,.72),bz=lerp(mz,tz,.72),ex=tx+rx*s*S*.07-dx*S*.055*j,ez=tz+rz*s*S*.07-dz*S*.055*j;N([bx,by,bz],[(bx+ex)/2,(by+ty)/2+S*.012,(bz+ez)/2],[ex,ty+fl*S*.05,ez],wd*.3,ct,ct,1,.4)}}
 /* and on any bird a tail and a bill */
 if(ND>0){const ck=mul(cb,.5);if(!o.pale)N([x-dx*S*.18,y,z-dz*S*.18],[x-dx*S*.26,y,z-dz*S*.26],[x-dx*S*.36,y-S*.01,z-dz*S*.36],S*.12,ct,ct,o.broad?3:2,.35);
  N([x+dx*S*.19,y,z+dz*S*.19],[x+dx*S*.24,y,z+dz*S*.24],[x+dx*S*.3,y-S*.012,z+dz*S*.3],S*.04,ck,ck,1,.3)}
 if(o.pale){P([x+dx*S*.12,y,z+dz*S*.12],[x+dx*S*.18,y,z+dz*S*.18],[x+dx*S*.25,y,z+dz*S*.25],S*.09,o.pale,o.pale,3,.3);P([x-dx*S*.14,y,z-dz*S*.14],[x-dx*S*.2,y,z-dz*S*.2],[x-dx*S*.28,y,z-dz*S*.28],S*.12,o.pale,o.pale,3,.3)}}

const P0=[0,0],P1=[0,0],P2=[0,0];
const path=(g,th,o)=>{o[0]=g.cx+Math.cos(th)*g.rad*(1+.28*Math.sin(th*2+g.r*6));o[1]=g.cz+Math.sin(th)*g.rad*(1+.28*Math.cos(th*3+g.r*9))};
function flock(G,d,time,dt,cv){const g=G.g,sp=9*(d.fast||1)*(d.swirl?.2:1),S=d.span*BS,n=G.list.length,th=g.ph+g.dir*time*sp/g.rad;
 path(g,th,P0);const cx=P0[0],cz=P0[1],gy=Math.max(H(cx,cz),SEA)*.8+g.alt;G.y=G.y===null?gy:G.y+(gy-G.y)*Math.min(1,dt*.25);
 if(!vis(cx,G.y,cz,520,cv-.3))return;
 const cb=cap(lit(d.col,UP,1,G.y)),ct=d.tip?cap(lit(d.tip,UP,1,G.y)):mul(cb,.8),fq=1.7/Math.sqrt(d.span)*TAU,o={tip:!!d.tip};
 for(let i=0;i<n;i++){const a=G.list[i];let x,y,z,h;
  if(d.swirl){const rr=6+a.r*24,dir=a.male?1:-1,be=a.ph+dir*time*9*d.fast/rr;x=cx+Math.cos(be)*rr;z=cz+Math.sin(be)*rr;y=G.y+(a.r2-.5)*16+Math.sin(time*.4+a.ph)*3;h=be+dir*Math.PI/2}
  else{const kk=d.vee?Math.ceil(i/2):0,side=i%2?1:-1,lag=d.vee?kk*S*1.5:(a.r-.5)*n*S*.9,thi=th-g.dir*lag/g.rad;path(g,thi,P1);path(g,thi+g.dir*.012,P2);h=Math.atan2(P2[1]-P1[1],P2[0]-P1[0]);
   const lat=d.vee?side*kk*S:(a.r2-.5)*Math.sqrt(n)*S*3+Math.sin(time*.21+a.ph)*S;x=P1[0]-Math.sin(h)*lat;z=P1[1]+Math.cos(h)*lat;
   y=G.y+(d.vee?Math.sin(time*.5+a.ph)*.3*S:(a.sd-.5)*Math.sqrt(n)*S*1.2+Math.sin(time*.3+a.ph*3)*S*.6)}
  a.walk+=((Math.sin(time*.31+a.ph*5)<(d.glide||0)*2-1?1:0)-a.walk)*Math.min(1,dt*3);
  mark(x,y,z,S,S*.45);SD=a.sd;sk=0;bird(x,y,z,h,S,cb,ct,lerp(Math.sin(time*fq+a.ph*7),.22,a.walk),o)}}
function soar(G,d,time,dt,cv){const g=G.g,S=d.span*BS*1.15,o={broad:!d.slim,slim:d.slim,tip:!!d.tip,pale:null};
 for(let i=0;i<G.list.length;i++){const a=G.list[i],rr=g.rad*(.4+.6*a.r),dir=a.male?1:-1,be=a.ph+dir*time*5.5/rr,x=g.cx+(a.r2-.5)*50+Math.cos(be)*rr,z=g.cz+(a.sd-.5)*50+Math.sin(be)*rr;
  const gy=Math.max(H(x,z),SEA)*.7+g.alt+i*5+Math.sin(time*.07+a.ph)*4;a.y=a.y?a.y+(gy-a.y)*Math.min(1,dt*.3):gy;
  if(!vis(x,a.y,z,520,cv))continue;
  const cb=cap(lit(d.col,UP,1,a.y)),ct=d.tip?cap(lit(d.tip,UP,1,a.y)):mul(cb,.8);o.pale=d.pale?cap(lit(d.pale,UP,1,a.y)):null;
  mark(x,a.y,z,S,S*.45);SD=a.sd;sk=0;bird(x,a.y,z,be+dir*Math.PI/2,S,cb,ct,(d.dihedral?.5:.2)+Math.sin(time*.5+a.ph)*.05,o)}}

/* A WADER: long legs, a body, a neck that it holds up or bends down to the water */
function waders(G,d,time,dt,cv){for(const a of G.list){const T=d.size*a.s*SC;
  a.gz=Math.sin(time*(.1+.08*a.r)+a.ph*3)>.1?1:0;roam(G,a,d,dt,T*.22,T*.5,[25,70]);
  a.y=Math.max(H(a.x,a.z),SEA);if(!vis(a.x,a.y+T*.5,a.z,300,cv))continue;
  mark(a.x,a.y,a.z,T,T*.8);a.sv=shadeAt(a.x,a.z);SD=a.sd;sk=0;const far=DIST>110,y=a.y,g=a.g,dx=Math.cos(a.h),dz=Math.sin(a.h),pt=(fw,up)=>[a.x+dx*fw,y+up,a.z+dz*fw],yl=T*.45;
  const nl=[SUNH[0]*.35,.75,SUNH[2]*.35],c1=cap(lit(d.col,nl,a.sv,y+T)),k2=d.col2?cap(lit(d.col2,nl,a.sv,y+T)):null,lc=lit(d.legc||[.2,.18,.15],UP,a.sv,y);
  const sw=Math.sin(a.ph)*a.walk*T*.1;
  P(pt(T*.03,yl),pt(T*.03+sw*.4,yl*.5),pt(T*.03+sw,0),T*.04,lc,lc,1,.3);if(!far)P(pt(-T*.04,yl),pt(-T*.04-sw*.4,yl*.5),pt(-T*.04-sw,0),T*.04,lc,lc,1,.3);
  P(pt(-T*.25,yl+T*.05),pt(0,yl+T*.12),pt(T*.2,yl+T*.1),T*.27,c1,mul(c1,1.1),3,.3);
  if(k2)P(pt(-T*.32,yl+T*(d.bustle?.0:.04)),pt(-T*.2,yl+T*.09),pt(-T*.06,yl+T*.13),T*.15,k2,k2,3,.4);
  const hx=lerp(T*.27,T*.44,g),hy=lerp(T*.93,T*.1,g),cn=d.bustle&&k2?k2:c1;
  P(pt(T*.16,yl+T*.13),pt(lerp(T*.1,T*.44,g),lerp(yl+T*.36,yl+T*.16,g)),pt(hx,hy),T*.055,cn,cn,1,.3);
  P(pt(hx-T*.03,hy+T*.01),pt(hx+T*.04,hy-g*T*.02),pt(hx+T*.14,hy-T*.02-g*T*.06),T*.06,c1,c1,1,.3);
  if(d.crown&&!far){const cc=cap(lit(d.crown,UP,a.sv,y+T));P(pt(hx-T*.03,hy+T*.035),pt(hx,hy+T*.045),pt(hx+T*.03,hy+T*.035),T*.04,cc,cc,3,.3)}
  /* near by: the folded wing, the bill in the colour of the legs, an eye */
  if(ND>0){const cw=mul(c1,.8),de=mul(c1,.2);N(pt(-T*.24,yl+T*.08),pt(-T*.06,yl+T*.17),pt(T*.13,yl+T*.12),T*.13,cw,mul(c1,.95),2,.4);
   N(pt(hx+T*.07,hy-T*.01-g*T*.03),pt(hx+T*.13,hy-T*.02-g*T*.06),pt(hx+T*.2,hy-T*.03-g*T*.09),T*.026,lc,lc,1,.3);
   N(pt(hx-T*.005,hy+T*.012),pt(hx+T*.005,hy+T*.012-g*T*.004),pt(hx+T*.015,hy+T*.01-g*T*.008),T*.016,de,de,3,.3)}
  if(DIST<160&&a.y>SEA+.05)shadow(a,T*.4,T)}}

/* A BIRD ON THE WATER: a body that floats, a neck, a head */
function swims(G,d,time,dt,cv){for(const a of G.list){const s=d.size*a.s*SC*.65;roam(G,a,d,dt,.5,1,[8,40]);   /* its size is its length, bill to tail: the body that floats is two thirds of that */
  if(!vis(a.x,SEA,a.z,280,cv))continue;
  mark(a.x,SEA,a.z,s,s*.6);SD=a.sd;sk=0;const y=SEA+.02+Math.sin(time*.9+a.ph)*.015,dx=Math.cos(a.h),dz=Math.sin(a.h),pt=(fw,up)=>[a.x+dx*fw,y+up,a.z+dz*fw],nk=d.neck*s;
  const nl=[SUNH[0]*.35,.75,SUNH[2]*.35],c1=cap(lit(d.col,nl,1,SEA+1)),ch=d.col2?cap(lit(d.col2,nl,1,SEA+1)):c1,dip=a.g*(d.neck>.5?1:0);
  P(pt(-s*.5,s*.12),pt(0,s*.2),pt(s*.48,s*.15),s*.4,c1,mul(c1,1.1),3,.3);
  const hx=lerp(s*.42+(d.straight?0:nk*.12),s*.75,dip),hy=lerp(s*.2+nk,s*.06,dip);
  P(pt(s*.36,s*.2),pt(lerp(d.straight?s*.4:s*.27,s*.6,dip),lerp(s*.2+nk*.55,s*.3,dip)),pt(hx,hy),s*.1,ch,ch,1,.3);
  P(pt(hx-s*.05,hy+s*.02),pt(hx+s*.05,hy),pt(hx+s*.2,hy-s*.04),s*.11,ch,ch,1,.3);
  /* near by: the folded wing, the tail, the bill */
  if(ND>0){const cw=mul(c1,.82),cb=d.bill?cap(lit(d.bill,nl,1,SEA+1)):mul(ch,.5);N(pt(-s*.42,s*.2),pt(-s*.1,s*.31),pt(s*.26,s*.22),s*.2,cw,mul(c1,.96),2,.4);
   N(pt(-s*.45,s*.16),pt(-s*.55,s*.2),pt(-s*.65,s*.27),s*.09,c1,c1,1,.35);
   N(pt(hx+s*.1,hy-s*.02),pt(hx+s*.17,hy-s*.035),pt(hx+s*.25,hy-s*.05),s*.055,cb,cb,1,.3)}}}

/* A WHALE: now and then a dark back rolls through the surface, with a breath that hangs in the air, and the flukes as it goes down */
function whales(G,d,time,dt,cv){const sz=d.size*SC*.9,c=cap(lit(d.col,UP,1,SEA+1)),pale=cap(lit([.86,.9,.94],UP,1,SEA+3));
 for(const a of G.list){const per=34+a.r*30,tt=time+a.r2*200,cyc=Math.floor(tt/per),u=(tt-cyc*per)/9;if(u>1)continue;
  const dir=a.male?1:-1,an=a.ph+cyc*.5*dir,rr=8+a.r*G.rad*.8,h=an+dir*Math.PI/2,dx=Math.cos(h),dz=Math.sin(h),x=G.x+Math.cos(an)*rr+dx*u*sz*.9,z=G.z+Math.sin(an)*rr+dz*u*sz*.9;
  if(H(x,z)>SEA-4||!vis(x,SEA,z,480,cv))continue;
  SD=a.sd;sk=0;const k=Math.sin(Math.PI*Math.min(u/.8,1)),ln=sz*(.25+.4*k);mark(x,SEA,z,ln);const ht=sz*.075*k+.03,rx=-dz,rz=dx;
  P([x-dx*ln/2,SEA+.03,z-dz*ln/2],[x,SEA+ht*1.2,z],[x+dx*ln/2,SEA+.03,z+dz*ln/2],ht*2.2+.15,c,mul(c,1.3),2,.25);
  if(!d.small&&u<.32){const q=Math.sin(Math.PI*u/.32),hs=sz*.34,bx=x+dx*ln*.3,bz=z+dz*ln*.3;put(PL,bx,SEA+.3,bz,bx,SEA+hs*.55,bz,bx-SUNH[2]*hs*.15,SEA+hs*(.6+.4*q),bz+SUNH[0]*hs*.15,hs*.42,pale,pale,4,BT,.3,.75*q*OP,a.sd)}
  if(!d.small&&u>.78){const q=Math.sin(Math.PI*(u-.78)/.22),hk=sz*.2*q,fx=x+dx*ln*.35,fz=z+dz*ln*.35;
   for(let s=-1;s<=1;s+=2)P([fx,SEA,fz],[fx+rx*s*hk*.2,SEA+hk*.7,fz+rz*s*hk*.2],[fx+rx*s*hk*.9,SEA+hk*.95,fz+rz*s*hk*.9],hk*.42+.05,c,c,2,.3)}}}

/* DOLPHINS: a pod that travels, each one leaping clear of the water in its turn */
function dolphins(G,d,time,dt,cv){const riv=d.hab==='channel',sz=d.size*SC,R=riv?5:30,th=G.list[0].ph+time*(riv?.5:3)/R,cx=G.x+Math.cos(th)*R,cz=G.z+Math.sin(th)*R,h=th+Math.PI/2,dx=Math.cos(h),dz=Math.sin(h);
 if(H(cx,cz)>SEA-(riv?1.6:3)||!vis(cx,SEA,cz,420,cv-.2))return;const c=cap(lit(d.col,UP,1,SEA+1)),lo=SEA-.05;
 for(const a of G.list){const per=4.5+a.r*5,u=((time+a.r2*50)%per)/1.4;if(u>1)continue;
  const fw=(a.sd-.5)*(riv?5:14)+u*sz*2.4-sz*1.2,sd=(a.r-.5)*(riv?3:12),x=cx+dx*fw-dz*sd,z=cz+dz*fw+dx*sd,hm=sz*.6,y=SEA+4*u*(1-u)*hm-.15,vy=4*(1-2*u)*hm,vx=sz*2.4,l=Math.hypot(vx,vy),tx=vx/l,ty=vy/l,hl=sz*.5;
  mark(x,y,z,sz,sz*.5);SD=a.sd;sk=0;P([x-dx*tx*hl,Math.max(lo,y-ty*hl),z-dz*tx*hl],[x,Math.max(lo,y+sz*.06),z],[x+dx*tx*hl,Math.max(lo,y+ty*hl),z+dz*tx*hl],sz*.26,c,mul(c,1.25),2,.25);
  /* near by: the fin on its back */
  if(ND>0){const yb=Math.max(lo,y+sz*.1);N([x+dx*sz*.05,yb,z+dz*sz*.05],[x-dx*sz*.02,yb+sz*.1,z-dz*sz*.02],[x-dx*sz*.12,yb+sz*.17,z-dz*sz*.12],sz*.09,c,c,1,.3)}}}

/* UNDER WATER. A FISH: a body pointed at both ends, a tail fin that beats, and what its kind has besides: the fin of a shark, the flat
   flukes of a whale or a seal, a blunt head */
function fish(x,y,z,h,S,d,c1,c2,ct,wag,far){const dx=Math.cos(h),dz=Math.sin(h),D=S*(d.deep||.3),pt=(fw,up,sd)=>[x+dx*fw-dz*sd,y+up,z+dz*fw+dx*sd];
 if(d.blunt)P(pt(S*.5,0,0),pt(S*.1,0,0),pt(-S*.42,0,wag*.4),D*1.1,c1,c2,1,.3);
 else P(pt(-S*.4,0,wag*.4),pt(0,0,0),pt(S*.5,0,0),D*(d.deep>.6?1.25:1.15),c1,c2,d.deep>.6?3:2,.3);
 if(d.fluke){if(!far)for(let s=-1;s<=1;s+=2)P(pt(-S*.38,0,wag*.4),pt(-S*.46,0,wag*.7+s*S*.06),pt(-S*.5,0,wag+s*S*.15),S*.06,c1,c1,1,.3)}
 else P(pt(-S*.6,0,wag*1.2),pt(-S*.48,0,wag*.8),pt(-S*.34,0,wag*.35),D*.8,ct,ct,1,.35);
 if(far)return;
 /* near by: the paler belly of the kinds that have one, and the fin on a shark's back */
 if(d.col2&&(d.deep||.3)<.45)P(pt(-S*.3,-D*.26,wag*.3),pt(0,-D*.34,0),pt(S*.38,-D*.2,0),D*.42,c2,c2,2,.4);
 if(d.shark)P(pt(S*.06,D*.4,0),pt(0,D*.75,0),pt(-S*.1,D*1.15,0),S*.13,c1,c1,1,.3);
 if(ND<=0)return;
 /* closer still: the fins on the back and under the belly, the fin at its side, an eye; on a deep fish of two colours its band. Only on a
    fish seen from the side: head-on its body is a sliver, and fins that stand up from it would make a cross */
 ND*=smooth(.25,.6,Math.abs(dx*(z-cam.z)-dz*(x-cam.x))/Math.max(Math.hypot(x-cam.x,z-cam.z),.01));
 const cf=mul(ct,.9),ce=mul(c1,.22);
 if(!d.shark&&!d.fluke){N(pt(S*.2,D*.42,0),pt(S*.02,D*.68,0),pt(-S*.22,D*.4,wag*.2),D*.3,cf,cf,2,.35);N(pt(S*.02,-D*.42,0),pt(-S*.1,-D*.62,0),pt(-S*.24,-D*.38,wag*.2),D*.24,cf,cf,2,.35)}
 N(pt(S*.22,-D*.1,D*.12),pt(S*.14,-D*.3,D*.3),pt(S*.04,-D*.42,D*.42),S*.05,cf,cf,1,.35);
 if(d.col2&&(d.deep||.3)>=.55)N(pt(S*.15,D*.5,0),pt(S*.12,0,0),pt(S*.15,-D*.5,0),S*.09,c2,c2,0,.3);
 N(pt(S*.35,D*.12,0),pt(S*.37,D*.12,0),pt(S*.39,D*.12,0),S*.045,ce,ce,3,.3)}
/* the floor under a swimmer, looked up now and then: it keeps clear of the reef without asking at every frame */
function floorAt(a,x,z,dt){a.t-=dt;if(a.t<=0||a.gy===undefined){a.t=.7+a.r;a.gy=H(x,z)}return a.gy}
/* A SCHOOL goes round its own stretch of water as one, long and loose; the kinds that hover hang over one place, each fish drifting about on its own */
function schools(G,d,time,dt,cv){const g=G.g,S=d.size,n=G.list.length,sp=d.speed||1.5,th=g.ph+g.dir*time*sp/g.rad;
 if(d.hover){P0[0]=g.cx;P0[1]=g.cz}else path(g,th,P0);
 const cx=P0[0],cz=P0[1],gy=Math.min(H(cx,cz)+g.alt,SURF-1.5-S*.5);G.y=G.y===null?gy:G.y+(gy-G.y)*Math.min(1,dt*.3);
 const len=Math.cbrt(n)*S*2.6+S*2,wid=Math.cbrt(n)*S*1.2+S*.5;
 if(!vis(cx,G.y,cz,SIGHT+len+g.rad*(d.hover?1:0),cv-.45))return;
 G.seen=NOW;const c1=cap(lit(d.col,UP,1,G.y)),c2=d.col2?cap(lit(d.col2,UP,1,G.y)):mul(c1,1.15),ct=d.tail?cap(lit(d.tail,UP,1,G.y)):mul(c1,.85),wq=clamp(2.6/Math.sqrt(S),1.2,4.5),low=g.alt<8;
 for(const a of G.list){let x,y,z,h;const s=S*a.s;
  if(d.hover){const an=a.ph+Math.sin(time*.05*(.5+a.r)+a.ph*3)*1.2,rr=g.rad*Math.sqrt(a.r2)*(.75+.25*Math.sin(time*.07+a.ph*5));
   x=cx+Math.cos(an)*rr;z=cz+Math.sin(an)*rr;y=G.y+(a.sd-.5)*g.alt*.8+Math.sin(time*.11+a.ph*2)*.4;h=an+(a.male?1:-1)*Math.PI/2+Math.sin(time*.13+a.ph)*.8}
  else{const lag=(a.r-.5)*len,thi=th-g.dir*lag/g.rad;path(g,thi,P1);path(g,thi+g.dir*.012,P2);h=Math.atan2(P2[1]-P1[1],P2[0]-P1[0]);
   const lat=(a.r2-.5)*wid*2+Math.sin(time*.17+a.ph)*s*.8;x=P1[0]-Math.sin(h)*lat;z=P1[1]+Math.cos(h)*lat;y=G.y+(a.sd-.5)*wid*1.2+Math.sin(time*.23+a.ph*3)*s*.5;h+=Math.sin(time*.3+a.ph*2)*.12}
  if(low){const want=Math.max(y,floorAt(a,x,z,dt)+s*.8);a.y=a.y?a.y+(want-a.y)*Math.min(1,dt*1.5):want;y=a.y}
  a.px=x;a.py=y;a.pz=z;const dist=Math.hypot(x-cam.x,y-cam.y,z-cam.z);if(dist>SIGHT)continue;
  mark(x,y,z,s,s*Math.max(d.deep||.3,.3)*1.6);SD=a.sd;sk=0;fish(x,y,z,h,s,d,c1,c2,ct,Math.sin(time*wq*(.8+.4*a.r)+a.ph*7)*s*.07,dist>40+s*30)}}
/* RAYS AND TURTLES: they sail round on slow wings */
function glides(G,d,time,dt,cv){const g=G.g,S=d.span;G.seen=NOW;
 for(let i=0;i<G.list.length;i++){const a=G.list[i],rr=g.rad*(.45+.55*a.r),dir=a.male?1:-1,be=a.ph+dir*time*(d.shell?1.1:2.2)/rr,x=g.cx+(a.r2-.5)*40+Math.cos(be)*rr,z=g.cz+(a.sd-.5)*40+Math.sin(be)*rr,h=be+dir*Math.PI/2;
  const gy=Math.min(floorAt(a,x,z,dt)+g.alt+i*2+Math.sin(time*.05+a.ph)*2,SURF-2);a.y=a.y?a.y+(gy-a.y)*Math.min(1,dt*.3):gy;a.px=x;a.py=a.y;a.pz=z;
  if(!vis(x,a.y,z,SIGHT,cv))continue;
  const y=a.y,cb=cap(lit(d.col,UP,1,y)),fl=Math.sin(time*(d.shell?.9:.7)+a.ph*5),dx=Math.cos(h),dz=Math.sin(h),rx=-dz,rz=dx;mark(x,y,z,S,S*.5);SD=a.sd;sk=0;
  if(d.shell){const cs=cap(lit(d.shell,UP,1,y));
   P([x-dx*S*.3,y,z-dz*S*.3],[x,y+S*.05,z],[x+dx*S*.3,y,z+dz*S*.3],S*.5,cs,mul(cs,1.25),3,.3);
   P([x+dx*S*.3,y,z+dz*S*.3],[x+dx*S*.38,y+S*.02,z+dz*S*.38],[x+dx*S*.48,y+S*.03,z+dz*S*.48],S*.14,cb,cb,3,.3);
   for(let s=-1;s<=1;s+=2)P([x+dx*S*.2+rx*s*S*.15,y,z+dz*S*.2+rz*s*S*.15],[x+dx*S*.25+rx*s*S*.4,y+fl*S*.1,z+dz*S*.25+rz*s*S*.4],[x+dx*S*.05+rx*s*S*.62,y+fl*S*.22,z+dz*S*.05+rz*s*S*.62],S*.13,cb,cb,1,.35);
   /* near by: the hind flippers and the ridge of the shell */
   if(ND>0){const cl=mul(cs,.7);for(let s=-1;s<=1;s+=2)N([x-dx*S*.24+rx*s*S*.12,y,z-dz*S*.24+rz*s*S*.12],[x-dx*S*.34+rx*s*S*.2,y-S*.02,z-dz*S*.34+rz*s*S*.2],[x-dx*S*.43+rx*s*S*.22,y-S*.03,z-dz*S*.43+rz*s*S*.22],S*.08,cb,cb,1,.35);
    N([x-dx*S*.24,y+S*.05,z-dz*S*.24],[x,y+S*.1,z],[x+dx*S*.24,y+S*.05,z+dz*S*.24],S*.07,cl,cl,0,.5)}}
  else{P([x-dx*S*.22,y,z-dz*S*.22],[x,y,z],[x+dx*S*.26,y,z+dz*S*.26],S*.34,cb,mul(cb,1.2),3,.3);
   for(let s=-1;s<=1;s+=2)P([x+dx*S*.05,y,z+dz*S*.05],[x+rx*s*S*.26,y+fl*S*.1,z+rz*s*S*.26],[x+rx*s*S*.5-dx*S*.08,y+fl*S*.24,z+rz*s*S*.5-dz*S*.08],S*.3,cb,mul(cb,1.15),1,.3);
   P([x-dx*S*.2,y,z-dz*S*.2],[x-dx*S*.45,y,z-dz*S*.45],[x-dx*S*.75,y,z-dz*S*.75],S*.03,cb,cb,1,.4);
   /* near by: the two lobes at the head of a ray */
   if(ND>0)for(let s=-1;s<=1;s+=2)N([x+dx*S*.22+rx*s*S*.06,y,z+dz*S*.22+rz*s*S*.06],[x+dx*S*.28+rx*s*S*.07,y-S*.01,z+dz*S*.28+rz*s*S*.07],[x+dx*S*.34+rx*s*S*.05,y-S*.02,z+dz*S*.34+rz*s*S*.05],S*.05,cb,cb,1,.35)}}}
/* JELLYFISH: a bell that opens and closes, and what trails under it; they go where the water goes */
function jellies(G,d,time,dt,cv){const g=G.g,S=d.size,o=OP;OP=o*.78;G.seen=NOW;
 for(const a of G.list){const rr=g.rad*Math.sqrt(a.r2),an=a.ph+time*.004*(a.male?1:-1),x=g.cx+Math.cos(an)*rr+Math.sin(time*.03+a.ph*3)*1.5,z=g.cz+Math.sin(an)*rr+Math.cos(time*.027+a.ph*2)*1.5;
  if(a.gy===undefined)a.gy=H(x,z);const y=Math.min(a.gy+g.alt*(.5+a.r)+Math.sin(time*.06+a.ph)*1.2,SURF-1.5);a.px=x;a.py=y;a.pz=z;if(!vis(x,y,z,SIGHT*.8,cv))continue;
  const pu=Math.sin(time*(.9+.4*a.r)+a.ph*4),s=S*a.s,w=s*(1+.14*pu),hh=s*(.62-.1*pu),c=cap(lit(d.col,UP,1,y)),tl=s*(d.long?2.8:1.2);mark(x,y,z,s);SD=a.sd;sk=0;
  P([x,y-hh*.5,z],[x,y,z],[x,y+hh*.5,z],w,c,mul(c,1.2),3,.3);
  for(let k=-1;k<=1;k++){const ox=k*w*.22,sw=Math.sin(time*.5+a.ph*3+k)*s*.12;P([x+ox,y-hh*.35,z],[x+ox+sw,y-hh*.35-tl*.5,z],[x+ox-sw,y-hh*.35-tl*(1-.1*pu),z],s*.07,c,c,1,.5)}
  /* near by: the frilled arms under the bell, between the threads */
  if(ND>0)for(let k=-1;k<=1;k+=2){const ox=k*w*.1,sw=Math.sin(time*.4+a.ph*2+k)*s*.1,cl=mul(c,1.15);N([x+ox,y-hh*.3,z],[x+ox+sw,y-hh*.3-tl*.3,z],[x+ox-sw*.6,y-hh*.3-tl*.6,z],s*.17,cl,c,0,.6)}}
 OP=o}

const DRAW={quad:quads,flock,soar,wader:waders,swim:swims,whale:whales,dolphin:dolphins,school:schools,glide:glides,jelly:jellies};
hooks.step=(dt,time,cv)=>{NOW=time;AL.n=0;CL.n=0;PL.n=0;SEEN.fill(0);CV=cv;ZM=.4663/Math.tan(cam.fov*Math.PI/360);if(!W)return;dt=Math.min(dt||0,.1);
 /* the animals come last, when the land has been painted */
 OP=smooth(T0+9.5,T0+13.5,time);BT=time-60;SIGHT=UNDER?3.2/U.uHaze.value:1e9;
 if(OP>0)for(const G of ALL){GR=G.g.air?0:2;DRAW[G.d.form](G,G.d,time,dt,cv)}
 aM.sync();cM.sync();pM.sync()};
/* for the eye, which looks closer at a herd now and then: in each group of the ground and the water, and under water each school, the
   animals that are closest together (mem), where they are at this moment, how wide, how large their kind is and how fast it travels. With a
   group and its animals given: where those are now. A school that is out of sight is not moved, and is stale */
const SEAF={school:1,glide:1,jelly:1},LANDF={quad:1,wader:1,swim:1};
export function herds(only,mem){const o=[];for(const G of ALL){const d=G.d,f=d.form,sea=SEAF[f];if(!G.list.length||(only&&G!==only)||!(sea?UNDER:LANDF[f]&&!G.g.air))continue;
 const stale=sea&&G.seen!==NOW;if(stale&&!mem)continue;
 const size=(d.size||d.span)*(sea?1:SC),rc=Math.max(size*5,sea?1.5:3.5),X=a=>sea?a.px:a.x,Y=a=>sea?a.py:f==='swim'?SEA:a.y,Z=a=>sea?a.pz:a.z;let m=mem;
 if(!m){const L=sea?G.list.filter(a=>a.px!==undefined):G.list,st=Math.max(1,Math.floor(L.length/24));if(!L.length)continue;let best=-1;
  for(let i=0;i<L.length;i+=st){const a=L[i];let c=0;for(const b of L)if(Math.hypot(X(a)-X(b),Y(a)-Y(b),Z(a)-Z(b))<rc)c++;if(c>best){best=c;m=a}}
  const a=m;m=L.filter(b=>Math.hypot(X(a)-X(b),Y(a)-Y(b),Z(a)-Z(b))<rc)}
 let x=0,y=0,z=0,r=0;const n=m.length;for(const a of m){x+=X(a);y+=Y(a);z+=Z(a)}x/=n;y/=n;z/=n;for(const a of m)r=Math.max(r,Math.hypot(X(a)-x,Z(a)-z));
 o.push({G,mem:m,x,y,z,r,n,size,up:sea?0:size*.7,spd:!sea?0:f==='jelly'?.1:f==='glide'?(d.shell?1.1:2.2):d.hover?.1:d.speed||1.5,far:sea?SIGHT*.2:1e9,stale,name:d.name})}return o}
export const census=()=>ALL.map(G=>({name:G.d.name,form:G.d.form,n:G.list.length,x:G.x,z:G.z,air:G.g.air?[G.g.cx,G.g.cz,G.g.rad,G.g.alt]:null,first:G.list[0]&&[G.list[0].x,G.list[0].y,G.list[0].z]}));
census.seen=SEEN;
/* for looking at how the kinds are painted: the named four-legged kinds in a row from (x, z), nose to tail along x, instead of the animals of
   this world. o: walk (they walk on), graze (heads down), h (which way they face), male, s (how large). It gives the animals back */
census.parade=(keys,x,z,o={})=>{ALL=[];const out=[];
 for(const k of keys){const d=FAUNA[k];if(!d||d.form!=='quad')continue;x+=d.size*d.len*.6;
  const a={s:o.s||1,sd:.37,r:.5,r2:.5,male:o.male!==false,h:o.h||0,t:o.live?1:1e9,st:0,gz:o.graze?1:0,g:o.graze?1:0,walk:0,ph:1,x,z,y:H(x,z),tx:0,tz:0,sc:null,sn:UP,sx:1e9,sz:0,sv:1};
  if(o.walk){a.st=1;a.t=0;a.tx=x+Math.cos(a.h)*1e4;a.tz=z+Math.sin(a.h)*1e4}
  ALL.push({d,g:{x,z,rad:1,air:false,sp:{def:d}},list:[a],x,z,rad:o.rad||1,t:1e9,y:null,show:1});out.push(a);x+=d.size*d.len*.6+(o.gap||.6)}
 return out};
