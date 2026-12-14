// The animals: a few strokes each, painted again every frame where they are by then. Herds graze and amble over the open land,
// birds cross the sky in lines or sail on the air, waders stand in the shallows, swans drift on the water, and far out a whale shows
// its back now and then. Nobody is in a hurry.
import {TAU,SEA,WS,lerp,smooth,mul,mkRng} from './world.js';
import {layer,put,lie,strokeMesh,strokeMat} from './brush.js';
import {W,T0,H,nrm,lit,shadeAt,groundAlb,SUNH,SHL,cam,cF,hooks,hang,COMMON} from './paint.js';

const SC=1.35,BS=1.9;   /* animals and birds are painted somewhat larger than life, so that they read from where the eye is */
const bodyMat=strokeMat(COMMON,['WORLD','FORM']),softMat=strokeMat(COMMON,['WORLD'],{blend:true,minPx:2});
const AL=layer(3000),CL=layer(600),PL=layer(64);
const aM=hang(strokeMesh(AL,bodyMat,6),7.2),cM=hang(strokeMesh(CL,softMat,4),4.6),pM=hang(strokeMesh(PL,softMat,4),7.3);
const rnd=Math.random,clamp=(x,a,b)=>x<a?a:x>b?b:x;
const cap=c=>{const m=Math.max(c[0],c[1],c[2]);if(m>1.2){const k=1.2/m;c[0]*=k;c[1]*=k;c[2]*=k}return c};
const UP=[0,.85,0];

/* the stroke being put down: all of an animal's strokes keep their own seed, so its paint does not crawl as it moves */
let OP=1,BT=0,SD=0,sk=0,DIST=0;
const P=(a,m,b,w,c1,c2,shape,dry)=>put(AL,a[0],a[1],a[2],m[0],m[1],m[2],b[0],b[1],b[2],w,c1,c2,shape,BT,dry,OP,(SD+(sk++)*.0731)%1);
const vis=(x,y,z,far,cv)=>{const vx=x-cam.x,vy=y-cam.y,vz=z-cam.z,d=Math.hypot(vx,vy,vz);DIST=d;return d<far&&(d<25||(vx*cF[0]+vy*cF[1]+vz*cF[2])/d>cv-.12)};

/* may this kind stand or swim here? */
function fits(d,x,z){if(Math.abs(x)>WS*.47||Math.abs(z)>WS*.47)return false;const e=H(x,z)-SEA,f=d.form;
 if(f==='quad')return(d.hab==='shore'?e>.35&&e<4.5:e>.9)&&nrm(x,z)[1]>.92;
 if(f==='wader')return d.hab==='shore'?e>.3&&e<3:e<-.05&&e>-.7;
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

/* A FOUR-LEGGED ANIMAL: legs, a body, a neck that carries the head high or lowers it to graze, and what its kind has besides */
function quad(a,d,time,far){const S=d.size*a.s*SC,L=d.len*S,D=d.deep*S,dx=Math.cos(a.h),dz=Math.sin(a.h),y=a.y,g=a.g;
 const pt=(fw,up,sd)=>[a.x+dx*fw-dz*sd,y+up,a.z+dz*fw+dx*sd];
 const nl=[SUNH[0]*.35,.75,SUNH[2]*.35],c1=cap(lit(d.coat,nl,a.sv,y+S,.86)),c2=cap(lit(d.pale?mul(d.coat,1.15):d.coat2,nl,a.sv,y+S,.86)),dk=lit(d.legc||mul(d.coat,.68),[0,.4,0],a.sv*.6,y),bl=lit(mul(d.coat,.62),[-SUNH[0]*.4,.1,-SUNH[2]*.4],a.sv*.3,y);
 const lw=S*(d.thick?.14:.075),top=S-D*.7,nleg=far?2:4;
 for(let i=0;i<nleg;i++){const fr=i%2?1:-1,sd=far?0:(i<2?1:-1)*D*.2,sw=Math.sin(a.ph+(i%2?0:Math.PI)+(i<2?0:Math.PI*.5))*a.walk*S*.17;
  P(pt(fr*L*.32,top,sd),pt(fr*L*.32+sw*.35,top*.5,sd),pt(fr*L*.32+sw,0,sd),lw,dk,mul(dk,1.2),1,.3)}
 P(pt(-L*.52,S-D*.55,0),pt(0,S-D*.44,0),pt(L*.5,S-D*.5,0),D*1.2,c1,c2,3,.3);
 if(!far)P(pt(-L*.44,S-D*.86,0),pt(0,S-D*.97,0),pt(L*.42,S-D*.84,0),D*.42,bl,bl,2,.45);   /* the belly, in its own shade */
 if(d.hump)P(pt(L*.02,S-D*.35,0),pt(L*.24,S-D*.12+d.hump*S*.55,0),pt(L*.47,S-D*.4,0),D*.75+d.hump*S,c1,mul(c1,1.15),3,.3);
 if(d.pale){const cp=cap(lit(d.coat2,nl,a.sv,y+S));P(pt(-L*.52,S-D*.8,0),pt(-L*.47,S-D*.55,0),pt(-L*.42,S-D*.3,0),D*.5,cp,cp,3,.4);if(!far)P(pt(-L*.3,S-D*.92,0),pt(0,S-D*.98,0),pt(L*.3,S-D*.9,0),D*.3,cp,cp,2,.5)}
 /* the head: up when it looks about, down in the grass when it grazes */
 const nk=d.neck*S,up=Math.min(d.na,1),hl=d.head*S,shx=L*.36,shy=S-D*.3;
 const ax=L*.4+nk*Math.sqrt(Math.max(.1,1-up*up)),ay=shy+nk*d.na,gx=L*.42+nk*.7,gy=Math.max(S*.13,shy-nk*1.7);
 const hx=lerp(ax,gx,g)+Math.sin(a.ph)*a.walk*S*.02,hy=lerp(ay,gy,g),cn=d.darkneck?cap(lit(d.darkneck,nl,a.sv,y+S)):c1;
 P(pt(shx,shy,0),pt((shx+hx)/2,(shy+hy)/2+nk*.08*(1-g),0),pt(hx,hy,0),D*(d.neck>.7?.3:.44),cn,d.darkneck?cn:c2,1,.25);
 P(pt(hx-hl*.2,hy+hl*.08,0),pt(hx+hl*.25,hy-hl*.05-g*hl*.2,0),pt(hx+hl*(.8-.4*g),hy-hl*(.18+.6*g),0),hl*.56,cn,d.darkneck?cn:c2,3,.3);
 if(d.mane){const cm=lit(d.mane,nl,a.sv,y+S);P(pt(shx-L*.05,shy+D*.12,0),pt((shx+hx)/2-nk*.08,(shy+hy)/2+nk*.16,0),pt(hx-hl*.2,hy+hl*.3,0),S*.07,cm,cm,1,.4)}
 if(d.tail||d.brush){const ct=d.brush?c1:lit(d.mane||mul(d.coat,.6),nl,a.sv,y+S),sw=Math.sin(time*1.3+a.ph)*S*.04;
  if(d.brush)P(pt(-L*.48,S-D*.4,0),pt(-L*.72,S-D*.55,sw),pt(-L*.98,S-D*.75,sw*2),D*.5,ct,mul(ct,1.2),2,.3);
  else P(pt(-L*.5,S-D*.28,0),pt(-L*.57,S*.62,sw),pt(-L*.55,S*.36,sw*2),S*.06,ct,ct,1,.4)}
 if(far)return;
 if(d.trunk){const sw=Math.sin(time*.5+a.ph)*S*.05;P(pt(hx+hl*.45,hy-hl*.15,0),pt(hx+hl*.75,hy*.55,sw*.5),pt(hx+hl*.5+sw,S*.05+g*0,0),S*.085,c1,c2,1,.3)}
 if(d.ears){for(let s=-1;s<=1;s+=2)P(pt(hx-hl*.15,hy+hl*.4,s*hl*.35),pt(hx-hl*.3,hy,s*hl*.7),pt(hx-hl*.3,hy-hl*.5,s*hl*.6),hl*.7,c2,c1,3,.3)}
 if(d.antler&&a.male&&a.s>.8){const ac=lit([.5,.42,.3],UP,a.sv,y+S),fx=g*hl*.6,wa=S*.03+.03;
  if(d.antler==='palm')for(let s=-1;s<=1;s+=2)P(pt(hx+fx*.3,hy+hl*.15,s*hl*.15),pt(hx+fx*.6,hy+hl*.45,s*hl*.6),pt(hx+fx,hy+hl*.55,s*hl*1.15),hl*.42,ac,mul(ac,1.2),3,.4);
  else for(let s=-1;s<=1;s+=2){P(pt(hx+fx*.2,hy+hl*.12,s*hl*.14),pt(hx-hl*.3+fx*.6,hy+hl*.85,s*hl*.5),pt(hx+hl*.05+fx,hy+hl*1.45,s*hl*.7),wa,ac,ac,1,.4);
   P(pt(hx-hl*.15+fx*.5,hy+hl*.6,s*hl*.4),pt(hx+hl*.1+fx*.7,hy+hl*.75,s*hl*.5),pt(hx+hl*.35+fx,hy+hl*1.0,s*hl*.5),wa*.8,ac,ac,1,.4)}}
 if(d.horn){const hc=lit(d.horn>1?[.42,.34,.24]:[.12,.1,.08],UP,a.sv,y+S),fx=g*hl*.4;
  for(let s=-1;s<=1;s+=2){if(d.horn>1)P(pt(hx+fx*.2,hy+hl*.2,s*hl*.15),pt(hx-hl*.5+fx*.4,hy+hl*.55,s*hl*.4),pt(hx-hl*.35+fx*.5,hy-hl*.05,s*hl*.5),hl*.2,hc,mul(hc,1.2),1,.4);
   else P(pt(hx+fx*.2,hy+hl*.15,s*hl*.16),pt(hx-hl*.05+fx*.4,hy+hl*.4,s*hl*.45),pt(hx+hl*.05+fx*.5,hy+hl*.75,s*hl*.38),S*.035+.02,hc,hc,1,.4)}}}

function quads(G,d,time,dt,cv){
 /* the herd moves on now and then, to a place nearby */
 G.t-=dt;if(G.t<=0){G.t=80+rnd()*160;for(let k=0;k<8;k++){const an=rnd()*TAU,rr=20+rnd()*35,x=G.x+Math.cos(an)*rr,z=G.z+Math.sin(an)*rr;if(fits(d,x,z)){G.x=x;G.z=z;break}}}
 for(const a of G.list){const S=d.size*a.s*SC;roam(G,a,d,dt,S*.42,S*.6,[6,30]);
  a.y+=(H(a.x,a.z)-a.y)*Math.min(1,dt*4);
  if(!vis(a.x,a.y+S*.6,a.z,330,cv))continue;
  a.sv=shadeAt(a.x,a.z);SD=a.sd;sk=0;const dist=DIST;quad(a,d,time,dist>120);if(dist<200)shadow(a,d.len*S,S)}}

/* A BIRD ON THE WING: a body and two wings that beat or are held out; fl is where the wing tips are, -1 down to 1 up */
function bird(x,y,z,h,S,cb,ct,fl,o){const dx=Math.cos(h),dz=Math.sin(h),rx=-dz,rz=dx,wd=S*(o.slim?.1:o.broad?.24:.16),k=S*.5*(1-.25*Math.abs(fl));
 P([x-dx*S*.2,y,z-dz*S*.2],[x,y,z],[x+dx*S*.2,y,z+dz*S*.2],S*.1,cb,cb,2,.3);
 for(let s=-1;s<=1;s+=2){const mx=x+rx*s*S*.26+dx*S*.03,my=y+fl*S*.2+S*.03,mz=z+rz*s*S*.26+dz*S*.03,tx=x+rx*s*k-dx*S*.07,ty=y+fl*S*.3,tz=z+rz*s*k-dz*S*.07;
  P([x,y,z],[mx,my,mz],[tx,ty,tz],wd,cb,o.tip?cb:ct,1,.35);
  if(o.tip)P([(mx+tx)/2,(my+ty)/2,(mz+tz)/2],[(mx+3*tx)/4,(my+3*ty)/4,(mz+3*tz)/4],[tx,ty,tz],wd*.75,ct,ct,1,.35)}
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
  SD=a.sd;sk=0;bird(x,y,z,h,S,cb,ct,lerp(Math.sin(time*fq+a.ph*7),.22,a.walk),o)}}
function soar(G,d,time,dt,cv){const g=G.g,S=d.span*BS*1.15,o={broad:!d.slim,slim:d.slim,tip:!!d.tip,pale:null};
 for(let i=0;i<G.list.length;i++){const a=G.list[i],rr=g.rad*(.4+.6*a.r),dir=a.male?1:-1,be=a.ph+dir*time*5.5/rr,x=g.cx+(a.r2-.5)*50+Math.cos(be)*rr,z=g.cz+(a.sd-.5)*50+Math.sin(be)*rr;
  const gy=Math.max(H(x,z),SEA)*.7+g.alt+i*5+Math.sin(time*.07+a.ph)*4;a.y=a.y?a.y+(gy-a.y)*Math.min(1,dt*.3):gy;
  if(!vis(x,a.y,z,520,cv))continue;
  const cb=cap(lit(d.col,UP,1,a.y)),ct=d.tip?cap(lit(d.tip,UP,1,a.y)):mul(cb,.8);o.pale=d.pale?cap(lit(d.pale,UP,1,a.y)):null;
  SD=a.sd;sk=0;bird(x,a.y,z,be+dir*Math.PI/2,S,cb,ct,(d.dihedral?.5:.2)+Math.sin(time*.5+a.ph)*.05,o)}}

/* A WADER: long legs, a body, a neck that it holds up or bends down to the water */
function waders(G,d,time,dt,cv){for(const a of G.list){const T=d.size*a.s*SC*1.25;
  a.gz=Math.sin(time*(.1+.08*a.r)+a.ph*3)>.1?1:0;roam(G,a,d,dt,T*.22,T*.5,[25,70]);
  a.y=Math.max(H(a.x,a.z),SEA);if(!vis(a.x,a.y+T*.5,a.z,300,cv))continue;
  a.sv=shadeAt(a.x,a.z);SD=a.sd;sk=0;const far=DIST>110,y=a.y,g=a.g,dx=Math.cos(a.h),dz=Math.sin(a.h),pt=(fw,up)=>[a.x+dx*fw,y+up,a.z+dz*fw],yl=T*.45;
  const nl=[SUNH[0]*.35,.75,SUNH[2]*.35],c1=cap(lit(d.col,nl,a.sv,y+T)),k2=d.col2?cap(lit(d.col2,nl,a.sv,y+T)):null,lc=lit(d.legc||[.2,.18,.15],UP,a.sv,y);
  const sw=Math.sin(a.ph)*a.walk*T*.1;
  P(pt(T*.03,yl),pt(T*.03+sw*.4,yl*.5),pt(T*.03+sw,0),T*.04,lc,lc,1,.3);if(!far)P(pt(-T*.04,yl),pt(-T*.04-sw*.4,yl*.5),pt(-T*.04-sw,0),T*.04,lc,lc,1,.3);
  P(pt(-T*.25,yl+T*.05),pt(0,yl+T*.12),pt(T*.2,yl+T*.1),T*.27,c1,mul(c1,1.1),3,.3);
  if(k2)P(pt(-T*.32,yl+T*(d.bustle?.0:.04)),pt(-T*.2,yl+T*.09),pt(-T*.06,yl+T*.13),T*.15,k2,k2,3,.4);
  const hx=lerp(T*.27,T*.44,g),hy=lerp(T*.93,T*.1,g),cn=d.bustle&&k2?k2:c1;
  P(pt(T*.16,yl+T*.13),pt(lerp(T*.1,T*.44,g),lerp(yl+T*.36,yl+T*.16,g)),pt(hx,hy),T*.055,cn,cn,1,.3);
  P(pt(hx-T*.03,hy+T*.01),pt(hx+T*.04,hy-g*T*.02),pt(hx+T*.14,hy-T*.02-g*T*.06),T*.06,c1,c1,1,.3);
  if(d.crown&&!far){const cc=cap(lit(d.crown,UP,a.sv,y+T));P(pt(hx-T*.03,hy+T*.035),pt(hx,hy+T*.045),pt(hx+T*.03,hy+T*.035),T*.04,cc,cc,3,.3)}
  if(DIST<160&&a.y>SEA+.05)shadow(a,T*.4,T)}}

/* A BIRD ON THE WATER: a body that floats, a neck, a head */
function swims(G,d,time,dt,cv){for(const a of G.list){const s=d.size*a.s*SC*1.3;roam(G,a,d,dt,.5,1,[8,40]);
  if(!vis(a.x,SEA,a.z,280,cv))continue;
  SD=a.sd;sk=0;const y=SEA+.02+Math.sin(time*.9+a.ph)*.015,dx=Math.cos(a.h),dz=Math.sin(a.h),pt=(fw,up)=>[a.x+dx*fw,y+up,a.z+dz*fw],nk=d.neck*s;
  const nl=[SUNH[0]*.35,.75,SUNH[2]*.35],c1=cap(lit(d.col,nl,1,SEA+1)),ch=d.col2?cap(lit(d.col2,nl,1,SEA+1)):c1,dip=a.g*(d.neck>.5?1:0);
  P(pt(-s*.5,s*.12),pt(0,s*.2),pt(s*.48,s*.15),s*.4,c1,mul(c1,1.1),3,.3);
  const hx=lerp(s*.42+(d.straight?0:nk*.12),s*.75,dip),hy=lerp(s*.2+nk,s*.06,dip);
  P(pt(s*.36,s*.2),pt(lerp(d.straight?s*.4:s*.27,s*.6,dip),lerp(s*.2+nk*.55,s*.3,dip)),pt(hx,hy),s*.1,ch,ch,1,.3);
  P(pt(hx-s*.05,hy+s*.02),pt(hx+s*.05,hy),pt(hx+s*.2,hy-s*.04),s*.11,ch,ch,1,.3)}}

/* A WHALE: now and then a dark back rolls through the surface, with a breath that hangs in the air, and the flukes as it goes down */
function whales(G,d,time,dt,cv){const sz=d.size*SC*.9,c=cap(lit(d.col,UP,1,SEA+1)),pale=cap(lit([.86,.9,.94],UP,1,SEA+3));
 for(const a of G.list){const per=34+a.r*30,tt=time+a.r2*200,cyc=Math.floor(tt/per),u=(tt-cyc*per)/9;if(u>1)continue;
  const dir=a.male?1:-1,an=a.ph+cyc*.5*dir,rr=8+a.r*G.rad*.8,h=an+dir*Math.PI/2,dx=Math.cos(h),dz=Math.sin(h),x=G.x+Math.cos(an)*rr+dx*u*sz*.9,z=G.z+Math.sin(an)*rr+dz*u*sz*.9;
  if(H(x,z)>SEA-4||!vis(x,SEA,z,480,cv))continue;
  SD=a.sd;sk=0;const k=Math.sin(Math.PI*Math.min(u/.8,1)),ln=sz*(.25+.4*k),ht=sz*.075*k+.03,rx=-dz,rz=dx;
  P([x-dx*ln/2,SEA+.03,z-dz*ln/2],[x,SEA+ht*1.2,z],[x+dx*ln/2,SEA+.03,z+dz*ln/2],ht*2.2+.15,c,mul(c,1.3),2,.25);
  if(!d.small&&u<.32){const q=Math.sin(Math.PI*u/.32),hs=sz*.34,bx=x+dx*ln*.3,bz=z+dz*ln*.3;put(PL,bx,SEA+.3,bz,bx,SEA+hs*.55,bz,bx-SUNH[2]*hs*.15,SEA+hs*(.6+.4*q),bz+SUNH[0]*hs*.15,hs*.42,pale,pale,4,BT,.3,.75*q*OP,a.sd)}
  if(!d.small&&u>.78){const q=Math.sin(Math.PI*(u-.78)/.22),hk=sz*.2*q,fx=x+dx*ln*.35,fz=z+dz*ln*.35;
   for(let s=-1;s<=1;s+=2)P([fx,SEA,fz],[fx+rx*s*hk*.2,SEA+hk*.7,fz+rz*s*hk*.2],[fx+rx*s*hk*.9,SEA+hk*.95,fz+rz*s*hk*.9],hk*.42+.05,c,c,2,.3)}}}

/* DOLPHINS: a pod that travels, each one leaping clear of the water in its turn */
function dolphins(G,d,time,dt,cv){const sz=d.size*SC*1.1,R=30,th=G.list[0].ph+time*3/R,cx=G.x+Math.cos(th)*R,cz=G.z+Math.sin(th)*R,h=th+Math.PI/2,dx=Math.cos(h),dz=Math.sin(h);
 if(H(cx,cz)>SEA-3||!vis(cx,SEA,cz,420,cv-.2))return;const c=cap(lit(d.col,UP,1,SEA+1)),lo=SEA-.05;
 for(const a of G.list){const per=4.5+a.r*5,u=((time+a.r2*50)%per)/1.4;if(u>1)continue;
  const fw=(a.sd-.5)*14+u*sz*2.4-sz*1.2,sd=(a.r-.5)*12,x=cx+dx*fw-dz*sd,z=cz+dz*fw+dx*sd,hm=sz*.6,y=SEA+4*u*(1-u)*hm-.15,vy=4*(1-2*u)*hm,vx=sz*2.4,l=Math.hypot(vx,vy),tx=vx/l,ty=vy/l,hl=sz*.5;
  SD=a.sd;sk=0;P([x-dx*tx*hl,Math.max(lo,y-ty*hl),z-dz*tx*hl],[x,Math.max(lo,y+sz*.06),z],[x+dx*tx*hl,Math.max(lo,y+ty*hl),z+dz*tx*hl],sz*.26,c,mul(c,1.25),2,.25)}}

const DRAW={quad:quads,flock,soar,wader:waders,swim:swims,whale:whales,dolphin:dolphins};
hooks.step=(dt,time,cv)=>{AL.n=0;CL.n=0;PL.n=0;if(!W)return;dt=Math.min(dt||0,.1);
 /* the animals come last, when the land has been painted */
 OP=smooth(T0+9.5,T0+13.5,time);BT=time-60;
 if(OP>0)for(const G of ALL)DRAW[G.d.form](G,G.d,time,dt,cv);
 aM.sync();cM.sync();pM.sync()};
export const census=()=>ALL.map(G=>({name:G.d.name,form:G.d.form,n:G.list.length,x:G.x,z:G.z,air:G.g.air?[G.g.cx,G.g.cz,G.g.rad,G.g.alt]:null,first:G.list[0]&&[G.list[0].x,G.list[0].y,G.list[0].z]}));
