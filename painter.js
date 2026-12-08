// First Life on the three.js oil painter (vendor/oilpaint, MIT, by Patch). The same shoreline, plants and animals
// as studies.html, but every mark is one of that painter's dabs, the ground is its endless rings of lying dabs,
// and you can walk. This file has two parts: THE SCENE (what is where, copied from studies.html) and THE PAINT
// (how each thing is turned into dabs).
import * as THREE from 'three';
import { createShared, COMMON, createBrushSheet, dabMaterial, dabGeometry, dabMesh, groundRings, createShade, createFrame } from './vendor/oilpaint/index.js';

/* =====================================================================
   THE SCENE. Strokes are collected as 24 numbers each: A (xyz, half-width),
   B (xyz, half-width), normal + seed, palette (slot, slot, mix, value),
   (type, sway A, sway B, glow), (translucency, alpha, dryness, extra).
   Types: 1 solid, 2 leaf, 3 water, 5 far ridge, 6 sky.
   ===================================================================== */
const $=id=>document.getElementById(id);
const TAU=Math.PI*2,clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
function mkRng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function h2(i,j){let n=Math.imul(i,374761393)+Math.imul(j,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296}
function vn(x,y){const i=Math.floor(x),j=Math.floor(y);let fx=x-i,fy=y-j;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);return lerp(lerp(h2(i,j),h2(i+1,j),fx),lerp(h2(i,j+1),h2(i+1,j+1),fx),fy)}
function fbm(x,y,o){let a=.5,s=0,n=0;for(let k=0;k<o;k++){s+=a*vn(x,y);n+=a;x=x*2.03+17.1;y=y*2.03+9.7;a*=.5}return s/n}
let R=mkRng(11);

const TW=1000,GN=513,GC=TW/(GN-1),SHW=640,SHN=512;
function H(x,z){const r=Math.hypot(x,z);
 let L=(-x*.9-z*.35)/120+.15;
 L+=(fbm(x*.006+11,z*.006+5,5)-.5)*.95;
 L+=1.75*Math.exp(-((x+75)**2+(z+205)**2)/(105*105));
 L-=smooth(330,480,r)*2.4;
 let h=L>0?Math.pow(L,1.35)*34:L*16;
 h+=(fbm(x*.045,z*.045,3)-.5)*2.4*smooth(-.05,.5,L);
 h+=19*Math.exp(-((x-66)**2+(z+70)**2)/(8*8))+12*Math.exp(-((x-84)**2+(z+52)**2)/(5.5*5.5));
 return h}
const hg=new Float32Array(GN*GN);
for(let j=0;j<GN;j++)for(let i=0;i<GN;i++)hg[j*GN+i]=H(i*GC-TW/2,j*GC-TW/2);
function Hg(x,z){let fx=(x+TW/2)/GC,fz=(z+TW/2)/GC;fx=clamp(fx,0,GN-1.001);fz=clamp(fz,0,GN-1.001);const i=fx|0,j=fz|0,a=fx-i,b=fz-j,o=j*GN+i;
 return lerp(lerp(hg[o],hg[o+1],a),lerp(hg[o+GN],hg[o+GN+1],a),b)}
function nrm(x,z){const e=1.5,dx=Hg(x-e,z)-Hg(x+e,z),dz=Hg(x,z-e)-Hg(x,z+e),l=Math.hypot(dx,2*e,dz);return[dx/l,2*e/l,dz/l]}
function mats(x,z,h,ny){const n=fbm(x*.03+3,z*.03+8,3),n2=fbm(x*.011+1,z*.011+4,2),sl=1-ny;
 const sand=1-smooth(.8,2.8,h+(n-.5)*2.2),rock=clamp(smooth(.09,.2,sl+(n-.5)*.07)+smooth(34,50,h+(n-.5)*14),0,1);
 const rest=(1-sand)*(1-rock),veg=rest*(.3+.7*smooth(.36,.6,n*.5+n2*.5));return[sand,veg,rock*(1-sand),rest-veg]}
const snowAt=(x,z,h)=>smooth(50,64,h+(fbm(x*.03+3,z*.03+8,3)-.5)*18);
function shoreX(z){for(let x=220;x>-300;x-=.5)if(Hg(x,z)>0)return x;return-300}

const HOME={x:shoreX(112)+20,y:3.4,z:112},LOOKAT={x:HOME.x+8,y:9,z:-40};
const VIEW=Math.atan2(LOOKAT.x-HOME.x,-(LOOKAT.z-HOME.z)),PITCH0=Math.atan2(LOOKAT.y-HOME.y,152);
const rOf=(x,z)=>Math.hypot(x-HOME.x,z-HOME.z);


function collector(max){return{a:new Float32Array(max*24),n:0,max}}
let statB=collector(260000);const dynB=collector(4000),softB={n:0},softStatic=0;function soft(){}
const br={p0:0,p1:0,mix:0,val:1,type:1,swA:0,swB:0,glow:0,trans:0,alpha:1,dry:.6,extra:0};
function emRaw(B,ax,ay,az,wa,bx,by,bz,wb,nx,ny,nz){if(B.n>=B.max)return;const a=B.a,o=B.n++*24;
 a[o]=ax;a[o+1]=ay;a[o+2]=az;a[o+3]=wa;a[o+4]=bx;a[o+5]=by;a[o+6]=bz;a[o+7]=wb;a[o+8]=nx;a[o+9]=ny;a[o+10]=nz;a[o+11]=SEED<0?(B.n*.6180339+.137)%1:SEED;
 a[o+12]=br.p0;a[o+13]=br.p1;a[o+14]=br.mix;a[o+15]=br.val;a[o+16]=br.type;a[o+17]=br.swA;a[o+18]=br.swB;a[o+19]=br.glow;a[o+20]=br.trans;a[o+21]=br.alpha;a[o+22]=br.dry;a[o+23]=br.extra}
function setBr(type,p0,p1,mix,val){br.type=type;br.p0=p0;br.p1=p1;br.mix=mix;br.val=val;br.swA=br.swB=0;br.glow=0;br.trans=0;br.alpha=1;br.dry=.6;br.extra=0}
const blobs=[],glowsStatic=[];
const CRX=Math.cos(VIEW),CRZ=Math.sin(VIEW),FWX=Math.sin(VIEW),FWZ=-Math.cos(VIEW);/* camera right and forward at home */
let GEOM=0,emN=0,SEED=-1;/* SEED: a touch keeps its own look even when the count of touches before it changes */
/* Thick paint (geo 1): a long stroke becomes a run of short, fat touches, three abreast on anything round, and each touch gets its own mix. */
function em(B,ax,ay,az,wa,bx,by,bz,wb,nx,ny,nz){const ty=br.type;emN++;
 if(GEOM!==1||ty===0||ty===3||ty===6){emRaw(B,ax,ay,az,wa,bx,by,bz,wb,nx,ny,nz);return}
 if(ty===2){wa*=1.3;wb=Math.max(wb*1.3,wa*.7)}
 let dx=bx-ax,dy=by-ay,dz=bz-az;const L=Math.hypot(dx,dy,dz)||1e-4,wm=(wa+wb)*.5;dx/=L;dy/=L;dz/=L;
 const cd=CRX*dx+CRZ*dz;let sx=CRX-dx*cd,sy=-dy*cd,sz=CRZ-dz*cd;const sl=Math.hypot(sx,sy,sz)||1;sx/=sl;sy/=sl;sz/=sl;
 const lanes=ty===1&&br.glow<.3&&wm>rOf((ax+bx)*.5,(az+bz)*.5)*.006?3:1,many=lanes>1,hw=wm*(many?.5:1),tot=L+2*wm,n=Math.max(1,Math.round(tot/(hw*(ty===2?5.6:4))));
 const v0=br.val,m0=br.mix,s0=br.swA,s1=br.swB,loose=many||n>1;let k=emN*31;
 for(let j=0;j<lanes;j++){const o=many?j-1:0;let qx=nx+sx*o*.9,qy=ny+sy*o*.9,qz=nz+sz*o*.9;const ql=Math.hypot(qx,qy,qz);qx/=ql;qy/=ql;qz/=ql;
  for(let i=0;i<n;i++,k++){const r1=h2(k,1),r2=h2(k,2),r3=h2(k,3),r4=h2(k,4);
   const c=loose?-wm+(i+.5+(r1-.5)*.3)/n*tot:L*.5,len=Math.max(tot/n*(n>1?1.3:1)-2*hw,hw*.3),t0=clamp((c-len*.5)/L,0,1),t1=clamp((c+len*.5)/L,0,1),ws=(many?.5:1)*(loose?.85+.4*r2:1);
   const tw=loose?(r3-.5)*.3:0,ex=dx+sx*tw,ey=dy+sy*tw,ez=dz+sz*tw,off=o*wm*.62+(loose?(r4-.5)*hw*.3:0),px=ax+dx*c+sx*off,py=ay+dy*c+sy*off,pz=az+dz*c+sz*off;
   br.val=v0*(.86+.3*r2);br.mix=clamp(m0+(r4-.5)*.3,0,1);br.swA=br.swB=lerp(s0,s1,(t0+t1)*.5);SEED=(k*.6180339+.137)%1;
   emRaw(B,px-ex*len*.5,py-ey*len*.5,pz-ez*len*.5,lerp(wa,wb,t0)*ws,px+ex*len*.5,py+ey*len*.5,pz+ez*len*.5,lerp(wa,wb,t1)*ws,qx,qy,qz)}}
 br.val=v0;br.mix=m0;br.swA=s0;br.swB=s1;SEED=-1}

/* ---------- plants, as a painter would block them in ---------- */
function parasol(x,z,s,lod){const y=Hg(x,z),ht=s*(6.5+R()*3.5),lx=(R()-.5)*ht*.3,lz=(R()-.5)*ht*.3,R0=s*(3.6+R()*1.8),seg=lod>.4?5:2,tm=R()*R();
 let px=x,py=y-.3,pz=z;
 for(let i=1;i<=seg;i++){const t=i/seg,t0=(i-1)/seg,qx=x+lx*t*t,qy=y+ht*t,qz=z+lz*t*t,w0=s*lerp(.44,.17,t0),w1=s*lerp(.44,.17,t);
  setBr(1,4,2,.15+.2*R(),.8+.4*R());br.swA=.3*t0*t0*s;br.swB=.3*t*t*s;br.dry=.5;
  em(statB,px,py,pz,w0,qx,qy,qz,w1,.2,.15,.95);
  if(lod>.4){setBr(1,4,9,.45,1.25);br.swA=.3*t0*t0*s;br.swB=.3*t*t*s;br.dry=1.1;
   em(statB,px+CRX*w0*.55-FWX*w0,py,pz+CRZ*w0*.55-FWZ*w0,w0*.3,qx+CRX*w1*.55-FWX*w1,qy,qz+CRZ*w1*.55-FWZ*w1,w1*.3,.6,.3,-.7)}
  px=qx;py=qy;pz=qz}
 const nd=Math.round(lerp(7,105,lod)),sway=.3*s;
 for(let i=0;i<nd;i++){const th=R()*TAU,u=R()*1.25-.25,sr=Math.sqrt(1-Math.min(1,u*u)),nx=Math.cos(th)*sr,nz=Math.sin(th)*sr,rr=R0*(.7+.35*R());
  const ex=px+nx*rr,ey=py+u*rr*.42-(1-u)*R0*.1,ez=pz+nz*rr,len=R0*lerp(.56,.27,lod)*(.6+.8*R()),w=R0*lerp(.32,.115,lod)*(.6+.8*R()),tw=(R()-.5)*1.2;
  const dx=-Math.sin(th)*.8+nx*.4+tw*nx,dy=-.15-.45*R()+.25*u,dz=Math.cos(th)*.8+nz*.4+tw*nz,acc=R()<.04;
  setBr(2,acc?8:5,6,acc?0:clamp(tm+(R()-.5)*.35,0,1),acc?1.2:.6+.8*R());br.trans=.75;br.swA=sway;br.swB=sway*1.15;br.dry=.7;br.glow=acc?.8:0;
  const ny=u*1.3+.25,nl=Math.hypot(nx,ny,nz);
  em(statB,ex-dx*len*.5,ey-dy*len*.5,ez-dz*len*.5,w,ex+dx*len*.5,ey+dy*len*.5,ez+dz*len*.5,w*.6,nx/nl,ny/nl,nz/nl)}
 if(lod>.5){const nt=6+Math.round(R()*8);for(let i=0;i<nt;i++){const th=R()*TAU,rx=px+Math.cos(th)*R0*.92,rz=pz+Math.sin(th)*R0*.92,ry=py-R0*.12,ln=R0*(.35+.9*R());
   setBr(2,5,6,tm,.7);br.trans=.4;br.swA=sway;br.swB=sway*2.2;br.dry=.9;em(statB,rx,ry,rz,.07*s,rx,ry-ln,rz,.045*s,.2,.2,.9);
   setBr(1,9,8,.2,1.2);br.glow=.9;br.trans=1;br.swA=br.swB=sway*2.2;br.dry=.2;em(statB,rx,ry-ln,rz,.12*s,rx,ry-ln-.16*s,rz,.1*s,0,1,0);
   if(lod>.9&&i<3)glowsStatic.push([rx,ry-ln,rz,.7*s,9,.22])}}
 blobs.push({x,z,h:ht,R:R0})}
function frond(x,z,s,lod){const y=Hg(x,z),ht=s*(5+R()*5),ang=R()*TAU,bend=ht*(.1+.25*R()),bx=Math.cos(ang)*bend,bz=Math.sin(ang)*bend,seg=lod>.4?5:2;
 const P=t=>[x+bx*t*t,y+ht*t,z+bz*t*t];let p=[x,y-.2,z];
 for(let i=1;i<=seg;i++){const t=i/seg,t0=(i-1)/seg,q=P(t);setBr(1,4,7,.5,.8+.3*R());br.swA=.4*t0*t0*s;br.swB=.4*t*t*s;br.dry=.6;
  em(statB,p[0],p[1],p[2],s*lerp(.2,.06,t0),q[0],q[1],q[2],s*lerp(.2,.06,t),.2,.2,.95);p=q}
 const nw=lod>.4?3+Math.round(R()*3):2;
 for(let k=0;k<nw;k++){const t=lerp(.35,1,nw>1?k/(nw-1):1),c=P(t),nf=lod>.4?4+Math.round(R()*3):3,fl=s*lerp(2.8,1.1,t)*(.8+.4*R()),a0=R()*TAU;
  for(let f=0;f<nf;f++){const a=a0+f/nf*TAU+(R()-.5)*.5,cx=Math.cos(a),cz=Math.sin(a);let q=c;const ks=lod>.4?3:1;
   for(let m=1;m<=ks;m++){const u=m/ks,u0=(m-1)/ks,r=fl*u,yo=fl*(.55*u-.85*u*u),e=[c[0]+cx*r,c[1]+yo,c[2]+cz*r];
    setBr(2,7,5,.2+.5*R(),.75+.5*R());br.trans=.65;br.swA=.4*t*t*s+.15*u0*fl;br.swB=.4*t*t*s+.15*u*fl;br.dry=.8;
    em(statB,q[0],q[1],q[2],s*lerp(.26,.05,u0)*(lod>.4?1:1.8),e[0],e[1],e[2],s*lerp(.26,.05,u)*(lod>.4?1:1.8),cx*.5,.8,cz*.5);q=e}}}
 const top=P(1);setBr(1,8,9,.2*R(),1.15);br.glow=1;br.trans=1;br.swA=br.swB=.4*s;br.dry=.2;em(statB,top[0],top[1],top[2],.2*s,top[0]+bx*.03,top[1]+.5*s,top[2]+bz*.03,.1*s,0,1,0);
 if(lod>.7)glowsStatic.push([top[0],top[1]+.3*s,top[2],1.1*s,8,.28]);
 blobs.push({x,z,h:ht*.8,R:s*1.6})}
function bush(x,z,s,lod){const y=Hg(x,z),n=Math.round(lerp(4,16,lod));
 for(let i=0;i<n;i++){const a=R()*TAU,sp=.3+R()*.8,len=s*(.8+1.1*R()),ex=x+Math.cos(a)*sp*len,ez=z+Math.sin(a)*sp*len,ey=y+len;
  setBr(2,1,7,R(),.75+.5*R());br.trans=.6;br.swB=.12*len;br.dry=.9;em(statB,x+Math.cos(a)*.2*s,y,z+Math.sin(a)*.2*s,s*.2,ex,ey,ez,s*.06,Math.cos(a)*.5,.8,Math.sin(a)*.5);
  if(R()<.3){setBr(1,R()<.5?8:9,9,0,1.2);br.glow=.8;br.trans=1;br.swA=br.swB=.12*len;br.dry=.2;em(statB,ex,ey,ez,s*.11,ex,ey+s*.1,ez,s*.09,0,1,0)}}
 blobs.push({x,z,h:s,R:s*.9})}
function lantern(x,z,s,lod){const y=Hg(x,z),ht=s*(2+R()*2.4),a=R()*TAU,b=ht*.35,bx=Math.cos(a)*b,bz=Math.sin(a)*b;let p=[x,y-.1,z];
 for(let i=1;i<=3;i++){const t=i/3,t0=(i-1)/3,q=[x+bx*t*t,y+ht*(t-.12*t*t),z+bz*t*t];setBr(1,4,7,.4,.9);br.swA=.25*t0*t0*ht;br.swB=.25*t*t*ht;br.dry=.5;
  em(statB,p[0],p[1],p[2],.07*s,q[0],q[1],q[2],.045*s,.2,.2,.95);p=q}
 setBr(1,9,8,.15*R(),1.15);br.glow=1;br.trans=1;br.swA=br.swB=.25*ht;br.dry=.15;
 em(statB,p[0],p[1]-.05*s,p[2],.26*s,p[0],p[1]-.55*s,p[2],.2*s,0,.6,.8);
 em(statB,p[0]-.1*s,p[1]-.3*s,p[2],.2*s,p[0]+.1*s,p[1]-.32*s,p[2],.2*s,0,.9,.4);
 if(lod>.3)glowsStatic.push([p[0],p[1]-.3*s,p[2],1.4*s,9,.3])}
function reeds(x,z,s){const y=Hg(x,z),n=6+Math.round(R()*8);
 for(let i=0;i<n;i++){const ox=(R()-.5)*1.8*s,oz=(R()-.5)*1.8*s,len=s*(1.3+1.8*R()),ln=(R()-.5)*.5;
  setBr(2,15,7,.3*R(),.7+.5*R());br.trans=.5;br.swB=.1*len;br.dry=1;em(statB,x+ox,Math.min(y,0)-.1,z+oz,.05*s,x+ox+CRX*ln*len,Math.max(y,0)+len,z+oz+CRZ*ln*len,.02*s,.2,.3,.9);
  if(R()<.3){setBr(1,8,4,.3,1.1);br.glow=.6;br.swA=br.swB=.1*len;br.dry=.2;const tx=x+ox+CRX*ln*len,ty=Math.max(y,0)+len,tz=z+oz+CRZ*ln*len;em(statB,tx,ty-.25*s,tz,.07*s,tx,ty,tz,.05*s,0,1,0)}}}

function ridges(){const D=[950,1500,2300],HM=[130,250,400],FG=[.6,.77,.88];
 for(let L=2;L>=0;L--)for(let a=-2.1;a<1.9;a+=.0105){const ph=VIEW+a,env=smooth(.24,-.4,a)*smooth(-2.1,-1.5,a)+.3*smooth(.5,1.,a)*smooth(1.9,1.4,a),h=HM[L]*env*(.3+1.1*fbm(a*3.1+L*7.3,L*3.1,4));if(h<10)continue;
  const x=HOME.x+Math.sin(ph)*D[L],z=HOME.z-Math.cos(ph)*D[L],w=D[L]*.016;
  setBr(5,11,11,0,.88+.24*R());br.extra=FG[L];br.dry=.35;em(statB,x,-6,z,w,x+(R()-.5)*w,h,z,w*.8,0,1,0)}}
function skyDabs(){for(let i=0;i<1500;i++){const az=VIEW+(R()-.5)*3.5,el=Math.pow(R(),1.25)*1.3-.01,hl=(.05+.1*R())*(1+el*.8),hw=(.02+.03*R())*(1+el*.6);
  const g=GEOM===1;setBr(6,0,0,0,.94+.12*R());br.dry=.55;br.alpha=1;em(statB,Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el),hl*(g?.62:1),g?(h2(i,91)-.5)*.8:0,0,0,hw*(g?1.5:1),0,1,0)}}
function water(){const NW=6500;let n=0,tr=0;
 while(n<NW&&tr++<NW*20){const r=6*Math.pow(2600/6,Math.pow(R(),1.3)),ph=VIEW+(R()-.5)*2.7,x=HOME.x+Math.sin(ph)*r,z=HOME.z-Math.cos(ph)*r;
  const inside=Math.abs(x)<498&&Math.abs(z)<498,depth=inside?-Hg(x,z):18;if(depth<.25)continue;
  const hl=r*.05*(.3+1.5*R()*R())*Math.min(1,depth*.5+.25),hw=r*.003*(.5+2.6*Math.pow(R(),3));
  setBr(3,0,0,0,.85+.3*R());br.extra=depth;br.dry=.9;br.alpha=.92;em(statB,x,hw*.8,z,hl,0,0,0,hw,0,1,0);n++}}
function plants(){const placed=[];
 const free=(x,z,d)=>{for(const p of placed)if((p[0]-x)**2+(p[1]-z)**2<d*d)return false;placed.push([x,z]);return true};
 const hz=HOME.z-31,hx=shoreX(hz)-6;free(hx,hz,1);parasol(hx,hz,1.55,1);
 const fz=HOME.z-58,fx=shoreX(fz)-4;free(fx,fz,1);frond(fx,fz,1.4,1);
 for(let i=0;i<6000;i++){const r=16*Math.pow(470/16,Math.pow(R(),1.2)),ph=VIEW+(R()-.5)*2.9,x=HOME.x+Math.sin(ph)*r,z=HOME.z-Math.cos(ph)*r;
  if(Math.abs(x)>470||Math.abs(z)>470)continue;const h=Hg(x,z);if(h<1.7||h>46)continue;if(nrm(x,z)[1]<.8)continue;
  if(fbm(x*.02+40,z*.02+9,3)<.46+(h<2.2?.08:0))continue;if(!free(x,z,2.5+.035*r))continue;
  const lod=clamp(1.15-r/150,.06,1),k=R();
  if(k<.42)parasol(x,z,.7+R()*.75,lod);else if(k<.72)frond(x,z,.7+R()*.7,lod);else if(lod>.2){if(k<.88)bush(x,z,.8+R()*.8,lod);else lantern(x,z,.8+R()*.6,lod)}}
 for(let i=0;i<500;i++){const r=10+R()*110,ph=VIEW+(R()-.5)*2.2,x=HOME.x+Math.sin(ph)*r,z=HOME.z-Math.cos(ph)*r,h=Hg(x,z);if(h<1.5||h>9)continue;if(!free(x,z,1.6))continue;
  const lod=clamp(1.15-r/150,.2,1);R()<.6?bush(x,z,.6+R()*.7,lod):lantern(x,z,.7+R()*.6,lod)}
 for(let z=HOME.z+10;z>-120;z-=2.2){if(fbm(z*.06,3.3,2)<.58)continue;const x=shoreX(z)+R()*3.5-.8;if(Hg(x,z)<-.9)continue;reeds(x,z,.8+R()*.6)}}

GEOM=1;R=mkRng(11);skyDabs();skyDabs();ridges();water();R=mkRng(29);plants();

/* ---------- animals: a few bold marks each, redrawn every frame ---------- */
const herd=[];for(let i=0;i<6;i++)herd.push({z0:HOME.z-30-i*15-R()*8,inl:1.5+R()*4,s:1.7+R()*1.3,ph:R()*TAU,sp:.6+R()*.5,rng:8+R()*8});
const flock=[];for(let i=0;i<17;i++)flock.push({ox:(R()-.5)*70,oy:(R()-.5)*16,oz:(R()-.5)*50,ph:R()*TAU,sp:3+R()*2.5,fl:1.8+R()*.8});
const floaters=[[27,8,6.5,1.5],[50,-5,9.5,1.1],[78,17,7.5,1.3],[112,2,12,1.4],[150,24,9,1.2],[62,31,14,1]].map(f=>({x:HOME.x+FWX*f[0]+CRX*f[1],z:HOME.z+FWZ*f[0]+CRZ*f[1],y:f[2],rb:f[3],ph:R()*TAU}));
const motes=[];for(let i=0;i<170;i++)motes.push({x:HOME.x+(R()-.3)*70,y:.5+R()*11,z:HOME.z-6-R()*95,ph:R()*TAU,s:.05+R()*.09});
function sailback(c,t){const u=c.z0+Math.sin(t*.035*c.sp+c.ph)*c.rng,z=u,x=shoreX(z)-c.inl,z2=u+.5,x2=shoreX(z2)-c.inl,dirS=Math.cos(t*.035*c.sp+c.ph)>=0?1:-1;
 let fx=(x2-x)*dirS,fz=(z2-z)*dirS;const fl=Math.hypot(fx,fz);fx/=fl;fz/=fl;const s=c.s,y=Hg(x,z)+s*.95,wk=t*1.5*c.sp+c.ph,nx=.25,ny=.3,nz=.92;
 const P=(f,up,sd)=>[x+fx*f*s-fz*sd*s,y+up*s,z+fz*f*s+fx*sd*s];
 let a=P(-1,0,0),b=P(.8,.05,0);setBr(1,10,4,.3,1);br.dry=.45;em(dynB,a[0],a[1],a[2],.5*s,b[0],b[1],b[2],.4*s,nx,ny,nz);
 let q=P(-2.3,-.35+.08*Math.sin(wk*.5),0);em(dynB,a[0],a[1],a[2],.3*s,q[0],q[1],q[2],.04*s,nx,ny,nz);
 q=P(1.55,.12+.06*Math.sin(wk),0);em(dynB,b[0],b[1],b[2],.3*s,q[0],q[1],q[2],.15*s,nx,ny,nz);
 for(let k=0;k<4;k++){const f=k<2?-.6:.55,sd=k%2?.22:-.22,sw=Math.sin(wk+(k===0||k===3?0:Math.PI))*.38,hip=P(f,-.25,sd),ft=P(f+sw,0,sd);const gy=Hg(ft[0],ft[2])+Math.max(0,Math.cos(wk+(k===0||k===3?0:Math.PI)))*.12*s;
  setBr(1,10,4,.6,.8);br.dry=.5;em(dynB,hip[0],hip[1],hip[2],.14*s,ft[0],gy,ft[2],.07*s,nx,ny,nz)}
 for(let k=0;k<8;k++){const f=lerp(-.85,.65,k/7),hgt=.55+1.15*Math.sin(Math.PI*(k+.6)/8.2),base=P(f,.3,0),tip=P(f+(k/7-.5)*.5,.3+hgt,0);
  setBr(2,8,9,.1+.5*(k/7),1.05);br.trans=1;br.glow=.5;br.dry=.8;em(dynB,base[0],base[1],base[2],.24*s,tip[0],tip[1],tip[2],.09*s,nx,ny,nz)}}
function creatures(t){dynB.n=0;softB.n=softStatic;emN=1e5;
 for(const c of herd)sailback(c,t);
 /* flyers: a loose flock wheeling far out over the bay */
 const fa=t*.045,fcx=HOME.x+70+Math.cos(fa)*130,fcz=HOME.z-260+Math.sin(fa)*70,hx=-Math.sin(fa),hz=Math.cos(fa)*.54,hl=Math.hypot(hx,hz);
 for(const b of flock){const x=fcx+b.ox,y=46+b.oy+Math.sin(t*.3+b.ph)*3,z=fcz+b.oz,fx=hx/hl,fz=hz/hl,sp=b.sp,fp=Math.sin(t*b.fl+b.ph)*.75;
  setBr(1,10,4,.5,.9);br.dry=.5;
  for(const sgn of[-1,1]){const mx=x-fz*sgn*sp*.5,my=y+Math.sin(fp)*sp*.5+sp*.12,mz=z+fx*sgn*sp*.5,ex=x-fz*sgn*sp-fx*sp*.2,ey=y+Math.sin(fp)*sp*.75-sp*.05,ez=z+fx*sgn*sp-fz*sp*.2;
   em(dynB,x,y,z,sp*.13,mx,my,mz,sp*.11,0,.5,.8);em(dynB,mx,my,mz,sp*.11,ex,ey,ez,sp*.025,0,.5,.8)}
  em(dynB,x-fx*sp*.35,y-sp*.04,z-fz*sp*.35,sp*.03,x+fx*sp*.3,y,z+fz*sp*.3,sp*.09,0,.5,.8)}
 /* floaters: gas bags with trailing threads */
 for(const f of floaters){const x=f.x+Math.sin(t*.05+f.ph)*9,y=f.y+Math.sin(t*.11+f.ph*2)*1.6,z=f.z+Math.cos(t*.04+f.ph)*8,rb=f.rb*(1+.05*Math.sin(t*1.3+f.ph));
  for(let k=0;k<7;k++){const a=k/7*TAU+f.ph,cx=Math.cos(a),cz=Math.sin(a),mx=x+cx*rb,mz=z+cz*rb;
   setBr(2,9,8,.12+.25*(k%2),.9+.25*(k%3)*.5);br.trans=1;br.glow=.85;br.dry=.55;
   em(dynB,x+cx*rb*.15,y+rb*1.05,z+cz*rb*.15,rb*.3,mx,y+rb*.1,mz,rb*.5,cx*.8,.5,cz*.8);
   em(dynB,mx,y+rb*.1,mz,rb*.5,x+cx*rb*.3,y-rb*.75,z+cz*rb*.3,rb*.22,cx*.8,-.4,cz*.8)}
  for(let k=0;k<6;k++){const a=k/6*TAU+f.ph*3;let px=x+Math.cos(a)*rb*.3,py=y-rb*.75,pz=z+Math.sin(a)*rb*.3;
   for(let j=1;j<=3;j++){const qx=x+Math.cos(a)*rb*.3+Math.sin(t*1.1+k+j*.9+f.ph)*.22*j*rb,qy=y-rb*.75-j*rb*.95,qz=z+Math.sin(a)*rb*.3+Math.cos(t*.9+k*2+j*.8)*.16*j*rb;
    setBr(2,8,9,.3,1);br.trans=1;br.glow=.6;br.dry=.9;em(dynB,px,py,pz,rb*lerp(.08,.03,(j-1)/3),qx,qy,qz,rb*lerp(.08,.03,j/3),.2,.2,.9);px=qx;py=qy;pz=qz}}
  soft(x,y,z,rb*3.2,rb*3.2,9,.4,1)}
 /* something long, rolling through the bay */
 const sdx=FWX,sdz=FWZ,s0=55+Math.sin(t*.03)*30,bx=HOME.x+CRX*15,bz=HOME.z+CRZ*15;
 for(let k=0;k<5;k++){const hk=Math.sin(t*.7-k*.95)*1.5+.4;if(hk<.08)continue;const s=s0-k*4,cx=bx+sdx*s,cz=bz+sdz*s;
  setBr(1,10,12,.25,.95);br.dry=.5;
  em(dynB,cx-sdx*2.3,-.4,cz-sdz*2.3,.25,cx-sdx*.7,hk,cz-sdz*.7,.55,.3,.6,.7);em(dynB,cx-sdx*.7,hk,cz-sdz*.7,.55,cx+sdx*.7,hk,cz+sdz*.7,.55,.3,.8,.5);em(dynB,cx+sdx*.7,hk,cz+sdz*.7,.55,cx+sdx*2.3,-.4,cz+sdz*2.3,.25,.3,.6,.7);
  for(let j=-1;j<=1;j++){setBr(2,8,9,.3,1.05);br.trans=1;br.glow=.6;br.dry=.8;em(dynB,cx+sdx*j*.45,hk+.3,cz+sdz*j*.45,.13,cx+sdx*(j*.45-.2),hk+.75,cz+sdz*(j*.45-.2),.03,.3,.5,.8)}}
 for(const m of motes){const x=m.x+Math.sin(t*.13+m.ph)*3,y=m.y+Math.sin(t*.21+m.ph*2.3)*.9,z=m.z+Math.cos(t*.1+m.ph*1.7)*3;soft(x,y,z,m.s,m.s,9,.5+.4*Math.sin(t*.8+m.ph*5),2)}}


/* =====================================================================
   THE PAINT
   ===================================================================== */
const E=TW/2,FOV=48;
const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
renderer.autoClear=false;renderer.outputColorSpace=THREE.LinearSRGBColorSpace;
document.body.prepend(renderer.domElement);
const MAXPX=1.6e6;
function fit(){const dpr=Math.min(devicePixelRatio||1,1.5),k=Math.min(1,Math.sqrt(MAXPX/(innerWidth*innerHeight*dpr*dpr)));renderer.setPixelRatio(dpr*k);renderer.setSize(innerWidth,innerHeight)}
fit();

const shared=createShared();shared.tBrush.value=createBrushSheet();
const SUN=new THREE.Vector3(.36,.12,-.93).normalize();
shared.uSunDir.value.copy(SUN);shared.uExtent.value=E;
shared.uHaze.value.setRGB(.8,.58,.5);shared.uHazeSun.value.setRGB(1,.8,.5);shared.uHazeGlow.value.setRGB(.3,.16,.04);shared.uHazeDensity.value=.0021;
shared.uShadeBias.value=.0004;shared.uWind.value.set(.8,.6,.8);

/* Colours are paint: each palette slot is mixed three times, for light, half-tone and shade, from what the
   golden hour study's sun and sky did to it. */
const ALB=[[.66,.5,.36],[.36,.36,.12],[.37,.27,.27],[.2,.14,.13],[.15,.08,.09],[.05,.27,.25],[.46,.2,.1],[.2,.36,.13],[1.,.3,.1],[1.,.8,.4],[.27,.15,.2],[.36,.3,.47],[.03,.12,.2],[.1,.36,.38],[1.,.93,.86],[.24,.2,.07]];
const SUNC=[3.3,1.95,.95],AMB=[.36,.42,.66],GND=[.3,.18,.12];
const tone=x=>{x*=.95;return x<.6?x:.6+.4*(1-Math.exp(-(x-.6)/.4))};
const PAL=new Float32Array(48*3);
ALB.forEach((a,s)=>{for(let c=0;c<3;c++){PAL[s*9+c]=tone(a[c]*(AMB[c]*.9+SUNC[c]));PAL[s*9+3+c]=tone(a[c]*(AMB[c]*1.15+SUNC[c]*.4));PAL[s*9+6+c]=tone(a[c]*(AMB[c]*1.45+GND[c]*.5))}});
const V3=(r,g,b)=>({value:new THREE.Vector3(r,g,b)});
Object.assign(shared,{uPal:{value:PAL},uSkyHor:V3(.88,.62,.48),uSkyZen:V3(.16,.27,.55),uSkySun:V3(1.,.8,.46),uSunGlow:V3(1.,.6,.25),
 uCloudLit:V3(1.,.76,.5),uCloudMid:V3(.74,.5,.48),uCloudDark:V3(.4,.3,.44),uCloud:{value:.5},uGlow:{value:.3},uSway:{value:.5},uWave:{value:new THREE.Vector2(CRX,CRZ)}});

const OURS=/* glsl */`
uniform vec3 uPal[48];uniform vec3 uSkyHor,uSkyZen,uSkySun,uSunGlow,uCloudLit,uCloudMid,uCloudDark;uniform float uCloud,uGlow,uSway;uniform vec2 uWave;
vec3 pal3(float slot,float lit,float r){int i=int(slot+.5)*3;return paint3(uPal[i],uPal[i+1],uPal[i+2],lit,r);}
vec3 skyPaint(vec3 d){float y=max(d.y,0.),sd=max(dot(d,uSunDir),0.);vec3 c=mix(uSkyHor,uSkyZen,pow(y,.42));
 c=mix(c,uSkySun,pow(sd,5.)*exp(-y*7.)*.9);c+=uSunGlow*(pow(sd,10.)*.3+pow(sd,90.)*.6);
 return mix(c,vec3(1.,.96,.82),smoothstep(.99955,.9998,sd));}
float cloudBody(vec2 p){return texture(tNoise,p*.16).r*.65+texture(tNoise,p*.46+.3).g*.35;}
float cloudAt(vec3 d,out float lit){vec2 cp=d.xz/(max(d.y,0.)+.1)*vec2(.22,.5)+uTime*vec2(.004,.001);float b=cloudBody(cp);
 lit=clamp((b-cloudBody(cp+normalize(uSunDir.xz)*vec2(.22,.5)*.22))*5.+.42,0.,1.);
 return smoothstep(uCloud,uCloud+.2,b)*smoothstep(.01,.1,d.y);}
`;

/* ---------- what the painter needs to know about the land ---------- */
{const N=1025,hd=new Uint16Array(N*N),ld=new Uint8Array(N*N*4);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i/(N-1)*2-1)*E,z=(j/(N-1)*2-1)*E,h=Hg(x,z),o=j*N+i;hd[o]=THREE.DataUtils.toHalfFloat(h);
  const m=h>-1?mats(x,z,h,nrm(x,z)[1]):[1,0,0,0];ld[o*4]=m[0]*255;ld[o*4+1]=m[1]*255;ld[o*4+2]=m[2]*255;ld[o*4+3]=h>30?snowAt(x,z,h)*255:0}
 const th=new THREE.DataTexture(hd,N,N,THREE.RedFormat,THREE.HalfFloatType);th.minFilter=th.magFilter=THREE.LinearFilter;th.needsUpdate=true;shared.tHeight.value=th;
 const tl=new THREE.DataTexture(ld,N,N,THREE.RGBAFormat);tl.minFilter=tl.magFilter=THREE.LinearFilter;tl.needsUpdate=true;shared.tLand.value=tl}

const scene=new THREE.Scene(),still=new THREE.Scene();
const plain=(vs,fs,opt)=>new THREE.ShaderMaterial(Object.assign({glslVersion:THREE.GLSL3,uniforms:shared,vertexShader:vs,fragmentShader:COMMON+OURS+fs},opt||{}));
const VS_W=/* glsl */`out vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const add=(mesh,order)=>{mesh.frustumCulled=false;mesh.renderOrder=order;scene.add(mesh);return mesh};

/* ---------- underpainting: plain colour under the dabs, so a gap between two touches is never a hole ---------- */
const landGeo=new THREE.BufferGeometry();
{const M=257,p=new Float32Array(M*M*3),ix=new Uint32Array((M-1)*(M-1)*6);let o=0;
 for(let j=0;j<M;j++)for(let i=0;i<M;i++){const x=(i/(M-1)*2-1)*E,z=(j/(M-1)*2-1)*E,k=(j*M+i)*3;p[k]=x;p[k+1]=Hg(x,z);p[k+2]=z}
 for(let j=0;j<M-1;j++)for(let i=0;i<M-1;i++){const a=j*M+i;ix[o++]=a;ix[o++]=a+M;ix[o++]=a+1;ix[o++]=a+1;ix[o++]=a+M;ix[o++]=a+M+1}
 landGeo.setAttribute('position',new THREE.BufferAttribute(p,3));landGeo.setIndex(new THREE.BufferAttribute(ix,1))}
add(new THREE.Mesh(landGeo,plain(VS_W,/* glsl */`
in vec3 vW;layout(location=0) out vec4 outC;
void main(){vec2 xz=vW.xz;vec3 n=normalAt(xz);vec4 m=texture(tLand,landUv(xz));
 float lit=sunAt(vW+n*.3)*smoothstep(-.15,.3,dot(n,uSunDir)),soil=max(1.-m.r-m.g-m.b,0.);
 vec3 c=pal3(0.,lit,.5)*m.r+pal3(1.,lit,.5)*m.g+pal3(2.,lit,.5)*m.b+pal3(3.,lit,.5)*soil;
 c=mix(c,pal3(14.,lit,.5),m.a);outC=vec4(hazed(c*.9,vW),1.);}`,{side:THREE.DoubleSide})),1);
{const g=new THREE.PlaneGeometry(14000,14000);g.rotateX(-Math.PI/2);
 add(new THREE.Mesh(g,plain(VS_W,/* glsl */`
in vec3 vW;layout(location=0) out vec4 outC;
void main(){vec3 V=normalize(vW-cameraPosition);float t=uTime;
 float w1=texture(tNoise,vW.xz*.011+vec2(t*.008,t*.004)).r,w2=texture(tNoise,vW.xz*vec2(.008,.05)+vec2(-t*.006,t*.009)).g;
 vec3 n=normalize(vec3((w1-.5)*.14,1.,(w2-.5)*.22));float fr=.03+.97*pow(1.-max(dot(-V,n),0.),5.);vec3 Rf=reflect(V,n);Rf.y=abs(Rf.y);
 float depth=max(abs(vW.x),abs(vW.z))<uExtent?-heightAt(vW.xz):20.;
 vec3 body=mix(uPal[40],uPal[37],smoothstep(0.,5.,depth));body=mix(uPal[1],body,smoothstep(0.,.9,depth));
 outC=vec4(hazed(mix(body,skyPaint(Rf),fr),vW),1.);}`)),1)}
const dome=add(new THREE.Mesh(new THREE.SphereGeometry(8000,32,16),plain(VS_W,/* glsl */`
in vec3 vW;layout(location=0) out vec4 outC;
void main(){vec3 d=normalize(vW-cameraPosition);float lit,cov=cloudAt(d,lit);vec3 c=skyPaint(d);
 c=mix(c,mix(mix(uCloudDark,uCloudMid,smoothstep(.2,.5,lit)),uCloudLit,smoothstep(.5,.8,lit)),cov*.9);outC=vec4(c,1.);}`,{side:THREE.BackSide,depthTest:false,depthWrite:false})),-10);

/* ---------- sky: touches on a dome that travels with the eye ---------- */
const interleaved=(B,n,dynamic)=>{const g=dabGeometry(n),ib=new THREE.InstancedInterleavedBuffer(B,24,1);if(dynamic)ib.setUsage(THREE.DynamicDrawUsage);
 ['aA','aB','aN','aC','aM','aX'].forEach((k,i)=>g.setAttribute(k,new THREE.InterleavedBufferAttribute(ib,4,i*4)));g.userData.ib=ib;return g};
const pick=(types,sortKey)=>{const a=statB.a,list=[];for(let i=0;i<statB.n;i++)if(types.includes(a[i*24+16]))list.push(i);
 if(sortKey)list.sort((p,q)=>sortKey(a,q*24)-sortKey(a,p*24));const b=new Float32Array(list.length*24);list.forEach((s,i)=>b.set(a.subarray(s*24,s*24+24),i*24));return b};
const ATTR=/* glsl */`in vec4 aA;in vec4 aB;in vec4 aN;in vec4 aC;in vec4 aM;in vec4 aX;`;
{const b=pick([6]);
 add(dabMesh(interleaved(b,b.length/24),dabMaterial(shared,{head:OURS+ATTR,body:/* glsl */`
void makeDab(inout Dab d){vec3 sd=normalize(aA.xyz+vec3(0.,1e-4,0.));float lit,cov=cloudAt(sd,lit);vec4 r=hash4(aN.w*917.+1.);
 vec3 c=mix(skyPaint(sd),paint3(uCloudLit,uCloudMid,uCloudDark,lit,r.x),cov);
 vec3 e1=normalize(vec3(sd.z,0.,-sd.x));
 d.pos=cameraPosition+sd*6000.;d.dir=e1*cos(aB.x)+cross(sd,e1)*sin(aB.x);d.size=vec2(aB.w,aA.w)*2.6*6000.;
 d.c1=jitter(c*aC.w,r.yzw,.16);d.c2=d.c1*1.07;d.seed=aN.w*1000.;d.lift=0.;d.turnabout=1.;
 if(dot(sd,uSunDir)>.99)d.alive=0.;}`,minPx:[6,12],maxPx:[900,1600],depthTest:false,depthWrite:false})),-5)}

/* ---------- everything built from strokes: far ridges, plants, animals ---------- */
const STROKE=/* glsl */`
void makeDab(inout Dab d){
 int type=int(aM.x+.5);vec3 A=aA.xyz,B=aB.xyz,mid=(A+B)*.5;float seed=aN.w;vec4 r=hash4(seed*917.+3.);
 vec2 sw=vec2(sin(uTime*.8+A.x*.11+A.z*.06),cos(uTime*.63+A.z*.1-A.x*.05))*uSway*(.3+.9*gustAt(mid.xz));
 A.xz+=sw*aM.y;B.xz+=sw*aM.z;
 vec3 P=(A+B)*.5,ax=B-A;float L=length(ax),wm=(aA.w+aB.w)*.5;vec3 c;
 if(type==5)c=mix(uPal[34]*aC.w,airColour(normalize(P-cameraPosition)),aX.w);
 else{
  /* a leaf with the sun behind it is lit through */
  float sun=sunAt(mid),lit=sun*smoothstep(-.25,.45,dot(aN.xyz,uSunDir)),back=pow(max(dot(normalize(mid-cameraPosition),uSunDir),0.),4.);
  lit=max(lit,aX.x*sun*(.32+.6*back));
  c=mix(pal3(aC.x,lit,r.x),pal3(aC.y,lit,r.x),aC.z)*aC.w;
  c=hazed(mix(c,uPal[int(aC.x+.5)*3]*1.1,aM.w*uGlow),mid);}
 d.pos=P;d.dir=L>1e-4?ax/L:vec3(0.,1.,0.);d.size=vec2(wm*2.3,L+wm*2.2);
 d.c1=jitter(c,r.yzw,.4);d.c2=jitter(c*1.2,r.wzy,.4);d.seed=seed*1000.+3.;}`;
{const far=k=>(a,o)=>Math.hypot(a[o]-HOME.x,a[o+2]-HOME.z);
 const rb=pick([5],far());   /* far to near, and no depth: ranges this far off must never change places */
 add(dabMesh(interleaved(rb,rb.length/24),dabMaterial(shared,{head:OURS+ATTR,body:STROKE,minPx:[6,12],maxPx:[900,1600],depthWrite:false})),-2)}
const plantB=pick([1,2]);
add(dabMesh(interleaved(plantB,plantB.length/24),dabMaterial(shared,{head:OURS+ATTR,body:STROKE,minPx:[4,7],maxPx:[500,900]})),3);
const dynGeo=interleaved(dynB.a,0,true);
add(dabMesh(dynGeo,dabMaterial(shared,{head:OURS+ATTR,body:STROKE,minPx:[4,7],maxPx:[500,900]})),3);

/* ---------- water: long touches lying on the bay, each giving back a piece of the sky ---------- */
{const b=pick([3]);
 add(dabMesh(interleaved(b,b.length/24),dabMaterial(shared,{head:OURS+ATTR,body:/* glsl */`
void makeDab(inout Dab d){vec3 P=vec3(aA.x,0.,aA.z),V=normalize(P-cameraPosition);vec4 r=hash4(aN.w*917.+7.);
 float ph=uTime*(.16+.2*r.x)+r.y*50.;
 vec3 wn=normalize(vec3(((r.x-.5)*1.3+sin(ph)*.45)*.11,1.,((r.z-.5)*2.+cos(ph*1.31+1.)*.6)*.11));
 vec3 Rf=reflect(V,wn);Rf.y=abs(Rf.y);float fr=.03+.97*pow(1.-max(dot(-V,wn),0.),5.);
 vec3 c=mix(mix(uPal[40],uPal[37],smoothstep(0.,5.,aX.w))*aC.w,skyPaint(Rf),fr);
 float a=(r.w-.5)*.5;d.pos=P;d.dir=vec3(uWave.x*cos(a)-uWave.y*sin(a),0.,uWave.y*cos(a)+uWave.x*sin(a));
 d.size=vec2(aB.w*7.,aA.w*2.2);
 d.c1=hazed(jitter(c,r.yzw,.22),P);d.c2=hazed(c*1.16,P);d.seed=aN.w*1000.+7.;d.lie=1.;d.nrm=vec3(0.,1.,0.);d.height=.02+.12*r.w;d.turnabout=1.;}`,
  minPx:[5,9],maxPx:[4000,4000],depthWrite:false})),2)}

/* ---------- ground: the painter's endless rings. Every dab belongs to one small square of ground for good. ---------- */
const rings=groundRings(shared,{head:OURS,body:/* glsl */`
void makeDab(inout Dab d){
 vec2 cell;float sub;if(!ringCell(0.,true,cell,sub)){d.alive=0.;return;}
 vec4 r=hash4(cell,sub*3.+1.),q=hash4(cell+31.7,sub+11.);
 vec2 xz=(cell+r.xy)*uCell0;float lod,dist=distance(xz,cameraPosition.xz);
 d.alive=ringGrow(dist,lod);if(d.alive<=0.)return;
 float h=heightAt(xz);if(h<.06||max(abs(xz.x),abs(xz.y))>uExtent-3.){d.alive=0.;return;}
 vec3 P=vec3(xz.x,h,xz.y),Nn=normalAt(xz);vec4 m=texture(tLand,landUv(xz));
 float t=q.x*.999,slot=t<m.r?0.:t<m.r+m.g?1.:t<m.r+m.g+m.b?2.:3.;if(m.a>q.w)slot=14.;
 float lit=sunAt(P+Nn*.3)*smoothstep(-.15,.3,dot(Nn,uSunDir));
 vec3 contour=normalize(cross(Nn,vec3(0.,1.,0.))+vec3(1e-4,0.,0.)),down=cross(contour,Nn);
 float wa=(texture(tNoise,xz/31.).a-.5)*2.2+(q.y-.5)*.8;
 /* rock is cut downhill, sand and soil are swept loosely, and on a slope the strokes follow its form round */
 d.dir=normalize(slot>1.5&&slot<2.5?down+(q.xyz-.5)*.6:mix(vec3(cos(wa),0.,sin(wa)),contour,smoothstep(.97,.8,Nn.y)));
 d.size=uCell0*vec2(1.+.6*r.z,1.9+1.4*r.w)*lod;d.pos=P;
 d.c1=hazed(jitter(pal3(slot,lit,q.y),r.wzy,.4),P);d.c2=hazed(jitter(pal3(slot,lit+.14,q.w)*1.12,q.wzy,.4),P);
 d.seed=dot(cell,vec2(1.,57.))+sub*.37;d.turnabout=1.;d.lie=1.;d.nrm=Nn;d.height=(.03+.07*q.z)*pow(lod,.35);}`,
 per:2,n:192,cell0:.4,levels:5,minPx:[5,9],maxPx:[4000,4000],cells:[0,8]});
scene.add(rings.group);
const tufts=groundRings(shared,{head:OURS,body:/* glsl */`
void makeDab(inout Dab d){
 vec2 cell;float sub;if(!ringCell(7.,true,cell,sub)){d.alive=0.;return;}
 vec4 r=hash4(cell,sub*3.+5.),q=hash4(cell+13.7,sub+2.);
 vec2 xz=(cell+r.xy)*uCell0;float lod,dist=distance(xz,cameraPosition.xz);
 d.alive=ringGrow(dist,lod);if(d.alive<=0.)return;
 float h=heightAt(xz);vec4 m=texture(tLand,landUv(xz));
 if(h<.5||m.g<q.x*.9+.1||max(abs(xz.x),abs(xz.y))>uExtent-3.){d.alive=0.;return;}
 vec3 P=vec3(xz.x,h,xz.y);float g=gustAt(xz),sun=sunAt(P+vec3(0.,.4,0.)),back=pow(max(dot(normalize(P-cameraPosition),uSunDir),0.),4.);
 float lit=sun*(.4+.5*back+.2*q.z),slot=q.w>.94?(q.z>.5?8.:9.):(q.y>.6?7.:1.);
 d.pos=P;d.base=1.;d.dir=normalize(vec3((r.z-.5)*.9+uWind.x*g*.6,1.,(r.w-.5)*.9+uWind.y*g*.6));
 d.size=uCell0*vec2(.45+.3*q.z,1.3+1.5*q.y)*lod;
 d.c1=hazed(jitter(pal3(slot,lit,q.y),r.wzy,.45),P);d.c2=hazed(jitter(pal3(slot,lit+.2,q.w),q.wzy,.45),P);
 d.seed=dot(cell,vec2(1.,57.))+sub*.37+.5;d.lift=.2;}`,
 per:1,n:160,cell0:.5,levels:4,minPx:[3,8],maxPx:[200,500],cells:[0,8]});
scene.add(tufts.group);

/* ---------- shade: the still world as the sun sees it, drawn once ---------- */
{still.add(new THREE.Mesh(landGeo,new THREE.MeshBasicMaterial({side:THREE.DoubleSide})));
 const crown=new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,6),new THREE.MeshBasicMaterial(),blobs.length),trunk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.25,.4,1,6),new THREE.MeshBasicMaterial(),blobs.length),m=new THREE.Matrix4();
 blobs.forEach((b,i)=>{const y=Hg(b.x,b.z);m.makeScale(b.R,b.R*.45,b.R).setPosition(b.x,y+b.h,b.z);crown.setMatrixAt(i,m);m.makeScale(1,b.h,1).setPosition(b.x,y+b.h*.5,b.z);trunk.setMatrixAt(i,m)});
 still.add(crown,trunk)}
const shade=createShade(renderer,shared,still,{sun:SUN,size:[4096,1024],box:[720,150],centre:[0,45,0],back:1500,near:500,far:2500});
shade.update(new THREE.Scene(),new THREE.Vector3(0,-1e4,0));
const frame=createFrame(renderer,shared,{samples:4});
frame.uniforms.uShafts.value=.3;

/* ---------- the eye: it drifts on its own, and walks when asked ---------- */
const camera=new THREE.PerspectiveCamera(FOV,innerWidth/innerHeight,.5,9000);camera.rotation.order='YXZ';
const eye={x:HOME.x,z:HOME.z,y:HOME.y,yaw:VIEW,pitch:PITCH0},keys=new Set(),size=new THREE.Vector2();
let still_=false;
function draw(t,dt){
 const f=(keys.has('w')||keys.has('arrowup')?1:0)-(keys.has('s')||keys.has('arrowdown')?1:0),s=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0);
 if(f||s){const v=(keys.has('shift')?18:6)*dt/Math.hypot(f,s),sy=Math.sin(eye.yaw),cy=Math.cos(eye.yaw);
  eye.x=clamp(eye.x+(sy*f+cy*s)*v,-E+20,E-20);eye.z=clamp(eye.z+(-cy*f+sy*s)*v,-E+20,E-20)}
 const want=Math.max(Hg(eye.x,eye.z),0)+3.2;eye.y+=(want-eye.y)*Math.min(1,dt*4);
 const d=still_?0:t*.05;
 camera.position.set(eye.x+Math.sin(d)*2.5*CRX,eye.y+Math.sin(d*.8)*.3,eye.z+Math.sin(d)*2.5*CRZ+Math.sin(d*.6)*1.2);
 camera.rotation.set(clamp(eye.pitch+Math.sin(d*.5)*.012,-1,1),-(eye.yaw+Math.sin(d*.7+1)*.04),0);
 renderer.getDrawingBufferSize(size);shared.uTime.value=t;shared.uPixel.value=2*Math.tan(FOV*Math.PI/360)/size.y;
 shared.uFocus.value.set(camera.position.x,0,camera.position.z);dome.position.copy(camera.position);
 rings.follow(camera.position.x,camera.position.z);tufts.follow(camera.position.x,camera.position.z);
 creatures(t);dynGeo.userData.ib.needsUpdate=true;dynGeo.instanceCount=dynB.n;
 frame.render(scene,camera)}
let last=0,T0=performance.now();
function tick(now){const dt=Math.min((now-last)/1000,.1);last=now;draw((now-T0)/1000,dt);requestAnimationFrame(tick)}
addEventListener('resize',()=>{fit();camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();frame.resize()});
addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys.add(k);
 if(k==='h')document.body.classList.toggle('bare');
 if(k==='m'){const u=frame.uniforms.uShafts;u.value=u.value?0:.3}});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',()=>keys.clear());
{const cv=renderer.domElement;let drag=null;
 cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,yaw:eye.yaw,pitch:eye.pitch};cv.setPointerCapture(e.pointerId);cv.classList.add('drag')});
 cv.addEventListener('pointermove',e=>{if(!drag)return;eye.yaw=drag.yaw-(e.clientX-drag.x)*.0025;eye.pitch=clamp(drag.pitch+(e.clientY-drag.y)*.0025,-.9,.9)});
 const end=()=>{drag=null;cv.classList.remove('drag')};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end)}
/* From the console: PT.bench(n) gives milliseconds per frame, PT.probe(...) the same flicker score as studies.html, PT.counts() how many dabs there are. */
window.PT={eye,frame,shared,renderer,scene,parts:{rings:rings.group,tufts:tufts.group},freeze(t){T0=performance.now()-t*1000},set still(v){still_=v},
 counts:()=>({plants:plantB.length/24,moving:dynB.n,ground:192*192*2*5,tufts:160*160*4,calls:renderer.info.render.calls}),
 probe(n,x,y,w,h){const gl=renderer.getContext(),f=[];renderer.getDrawingBufferSize(size);for(let k=0;k<n;k++){draw(40+k/60,0);const b=new Uint8Array(w*h*4);gl.readPixels(Math.round(x*size.x),Math.round(y*size.y),w,h,gl.RGBA,gl.UNSIGNED_BYTE,b);const l=new Float32Array(w*h);for(let i=0;i<l.length;i++)l[i]=(b[i*4]+b[i*4+1]+b[i*4+2])/3;f.push(l)}
  let d2=0;for(let t=1;t<n-1;t++){const a=f[t-1],c=f[t],e=f[t+1];for(let i=0;i<c.length;i++)d2+=Math.abs(e[i]-2*c[i]+a[i])}return+(d2/((n-2)*w*h)).toFixed(3)},
 bench(n){const gl=renderer.getContext(),px=new Uint8Array(4),t0=performance.now();for(let i=0;i<n;i++)draw(30+i/60,1/60);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
  renderer.getDrawingBufferSize(size);return{ms:+((performance.now()-t0)/n).toFixed(2),w:size.x,h:size.y}}};
requestAnimationFrame(tick);
