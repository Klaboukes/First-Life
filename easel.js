// First Life, the easel study: a painting that paints itself.
// Everything on screen is a gesture stroke: a curved ribbon of paint pinned to the world, with its own bristles,
// its own two pigments and a moment at which it is put down. The picture is laid in the way a painter works
// (a wash, the sky, the land blocked in, the water, then the living things), and sky and water are worked over
// again and again for as long as you watch. Only three.js is used; the painter itself is all in this file.
//
// THE MOTIF   what is where: the bay, the light, the plants, the animals
// THE BRUSH   one shader that turns a stroke into paint
// THE EASEL   the passes (mirror image for the water, the picture, the canvas), the camera and the keys
import * as THREE from 'three';

const $=id=>document.getElementById(id);
const TAU=Math.PI*2,clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
function mkRng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function h2(i,j){let n=Math.imul(i,374761393)+Math.imul(j,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296}
function vn(x,y){const i=Math.floor(x),j=Math.floor(y);let fx=x-i,fy=y-j;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);return lerp(lerp(h2(i,j),h2(i+1,j),fx),lerp(h2(i,j+1),h2(i+1,j+1),fx),fy)}
function fbm(x,y,o){let a=.5,s=0,n=0;for(let k=0;k<o;k++){s+=a*vn(x,y);n+=a;x=x*2.03+17.1;y=y*2.03+9.7;a*=.5}return s/n}
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const mad=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],vlen=a=>Math.hypot(a[0],a[1],a[2]);
const norm=a=>{const l=vlen(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},mix3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
let R=mkRng(11);
const rr=(a,b)=>a+(b-a)*R();

/* =====================================================================
   THE MOTIF
   ===================================================================== */
/* The bay is the one from the other studies: land rising to the left, one mountain, two sea stacks. */
const TW=1000,GN=513,GC=TW/(GN-1);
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

/* Where the painter stands: on the wet sand, looking down the shore into the light. */
const HOME={x:shoreX(112)-1.5,z:112},VIEW=.3,EYE=2.7;
const RT=[Math.cos(VIEW),Math.sin(VIEW)],FW=[Math.sin(VIEW),-Math.cos(VIEW)];
const at=(r,f)=>[HOME.x+RT[0]*r+FW[0]*f,HOME.z+RT[1]*r+FW[1]*f];
const rOf=(x,z)=>Math.hypot(x-HOME.x,z-HOME.z);

/* The light: a low sun at the end of the shore, a cool sky above, warm light thrown back by the ground. */
const SUN=norm([.545,.118,-.839]),SUNH=norm([SUN[0],0,SUN[2]]),SUNAZ=Math.atan2(SUN[0],-SUN[2]);
const SUNC=[1.45,.74,.3],AMB=[.085,.115,.21],BNC=[.06,.038,.026];
const crowns=[];   /* round shapes that throw shade: x, y, z, radius */
function sunVis(x,y,z,noCrowns){let v=1;
 for(let k=1;k<=26;k++){const d=k*k*.6+1.5,g=Hg(x+SUN[0]*d,z+SUN[2]*d),py=y+SUN[1]*d;v=Math.min(v,clamp((py-g)/(d*.045)+.55,0,1));if(v<=0)return 0}
 if(!noCrowns)for(let i=0;i<crowns.length;i++){const c=crowns[i],vx=c[0]-x,vy=c[1]-y,vz=c[2]-z,t=vx*SUN[0]+vy*SUN[1]+vz*SUN[2];if(t<=0||t>260)continue;
  const d2=vx*vx+vy*vy+vz*vz-t*t,r=c[3]*(1+t*.004);if(d2<r*r)v*=1-.8*smooth(r,r*.45,Math.sqrt(d2))/(1+t*.012)}
 return v}
/* Paint for a surface: its own colour under this light. Light wraps a little round the form, as it does in a painting. */
function lit(alb,n,vis,k=1){const d=Math.max((dot(n,SUN)+.38)/1.38,0)*vis,up=.5+.5*n[1];
 return[alb[0]*(SUNC[0]*d+AMB[0]*up+BNC[0])*k,alb[1]*(SUNC[1]*d+AMB[1]*up+BNC[1])*k,alb[2]*(SUNC[2]*d+AMB[2]*up+BNC[2])*k]}
const vary=(c,a)=>{const k=1+(R()-.5)*a,h=(R()-.5)*a*.6;return[c[0]*k*(1+h),c[1]*k,c[2]*k*(1-h)]};
function groundAlb(x,z,h,n){const m=mats(x,z,h,n[1]),sn=snowAt(x,z,h),v1=fbm(x*.021+40,z*.021+7,2),v2=fbm(x*.09+3,z*.09+71,2);
 let veg=mix3([.13,.25,.06],[.40,.34,.09],smooth(.35,.7,v1));veg=mix3(veg,[.36,.13,.12],smooth(.6,.8,v2)*.55);
 const sand=mix3([.56,.42,.28],[.72,.57,.40],v2),rock=mix3([.24,.20,.22],[.38,.29,.25],v1),soil=[.29,.20,.13];
 let c=[0,1,2].map(i=>sand[i]*m[0]+veg[i]*m[1]+rock[i]*m[2]+soil[i]*m[3]);
 c=mix3(c,[.93,.90,.97],sn);
 const wet=1-smooth(.05,.7,h);return mix3(c,[c[0]*.5,c[1]*.52,c[2]*.6],wet)}
function groundPaint(x,z,k=1){const h=Hg(x,z),n=nrm(x,z);return lit(groundAlb(x,z,h,n),n,sunVis(x,h+.3,z),k)}

/* ---------- strokes ----------
   28 numbers each. A stroke is a curve from p0 through pm to p2, w wide, in two pigments c1 and c2.
   shape: 0 flat brush, 1 flick (loaded start, pointed end), 2 leaf (pointed both ends), 3 dab, 4 soft glaze.
   n: the surface a stroke lies on; without it the stroke turns its face to the eye.
   s0, s2: how far the two ends sway. trans: how much light comes through it from behind. */
function layer(max){return{a:new Float32Array(max*28),n:0,max}}
const SKY=layer(4200),FAR=layer(900),GROUND=layer(90000),SHADE=layer(3000),WATER=layer(26000),LIFE=layer(110000),MOVING=layer(900),GLAZE=layer(400);
let SEED=-1;
function S(L,p0,pm,p2,w,c1,c2,o){if(L.n>=L.max)return;const a=L.a,i=L.n++*28;o=o||{};
 a[i]=p0[0];a[i+1]=p0[1];a[i+2]=p0[2];a[i+3]=w;
 a[i+4]=2*pm[0]-.5*(p0[0]+p2[0]);a[i+5]=2*pm[1]-.5*(p0[1]+p2[1]);a[i+6]=2*pm[2]-.5*(p0[2]+p2[2]);a[i+7]=o.seed!==undefined?o.seed:SEED>=0?SEED:R();
 a[i+8]=p2[0];a[i+9]=p2[1];a[i+10]=p2[2];a[i+11]=o.birth||0;
 a[i+12]=c1[0];a[i+13]=c1[1];a[i+14]=c1[2];a[i+15]=o.shape||0;
 a[i+16]=c2[0];a[i+17]=c2[1];a[i+18]=c2[2];a[i+19]=o.dry===undefined?.5:o.dry;
 const n=o.n;a[i+20]=n?n[0]:0;a[i+21]=n?n[1]:0;a[i+22]=n?n[2]:0;a[i+23]=o.op===undefined?1:o.op;
 a[i+24]=o.s0||0;a[i+25]=o.s2||0;a[i+26]=o.trans||0;a[i+27]=o.glow||0}

/* When things are put down, in seconds from a bare canvas. */
const T={sky:1.2,far:3.5,land:4.5,water:8,life:11.5,glaze:15,herd:20};

/* ---------- the sky: long strokes on a dome, swept round the sun ---------- */
function sky(){
 for(let i=0;i<3600;i++){const y=-.02+Math.pow(R(),1.55)*1.0,az=R()*TAU,c=Math.sqrt(Math.max(1-y*y,0)),d=[Math.sin(az)*c,y,-Math.cos(az)*c];
  const sd=Math.max(dot(d,SUN),0),flat=norm(cross(d,[0,1,0])),ring=norm(cross(d,SUN)),k=Math.pow(sd,2.5)*.8;
  let t=norm(add(mul(flat,1-k),mul(ring,k*(dot(flat,ring)<0?-1:1))));const up=norm(cross(t,d)),j=(R()-.5)*(.25+.5*y);t=norm(add(mul(t,Math.cos(j)),mul(up,Math.sin(j))));
  const len=(.07+.13*R())*(.7+1.1*Math.max(y,0))*(1-.45*Math.pow(sd,6)),w=len*rr(.2,.34),bow=(R()-.5)*len*.3;
  S(SKY,norm(mad(d,t,-len/2)),norm(mad(d,up,bow)),norm(mad(d,t,len/2)),w,[0,0,0],[0,0,0],{birth:T.sky+(1-y)*2.4+R()*2.2,dry:rr(.25,.6)})}
 /* the sun itself: a few loaded touches */
 const e1=norm(cross(SUN,[0,1,0])),e2=cross(e1,SUN);
 for(let i=0;i<7;i++){const a=R()*TAU,r=i?.012:0,d=norm(add(SUN,add(mul(e1,Math.cos(a)*r),mul(e2,Math.sin(a)*r)))),t=norm(add(mul(e1,Math.cos(a*3)),mul(e2,Math.sin(a*3))));
  S(SKY,norm(mad(d,t,-.02)),d,norm(mad(d,t,.02)),.034,[2.6,1.5,.5],[3.2,2.1,.8],{shape:3,birth:T.sky+5+i*.12,dry:.2})}}

/* ---------- far islands: a few ranges on the horizon, hardly more than a breath of colour ---------- */
function far(){
 const ranges=[{az:SUNAZ-1.5,wd:.8,d:2300,h:230},{az:SUNAZ-.34,wd:.36,d:3100,h:120},{az:SUNAZ+.47,wd:.56,d:2500,h:200},{az:SUNAZ+1.4,wd:.7,d:2000,h:210}];
 for(const g of ranges){const n=Math.round(g.wd*70);
  for(let i=0;i<n;i++){const f=i/(n-1),az=g.az+(f-.5)*g.wd,env=Math.pow(Math.sin(Math.PI*f),.7),hh=g.h*env*(.45+.8*fbm(az*9+g.d,3,3));if(hh<8)continue;
   const dx=Math.sin(az),dz=-Math.cos(az),bx=HOME.x+dx*g.d,bz=HOME.z+dz*g.d,side=[-dz,0,dx],lean=(R()-.5)*hh*.7;
   const sunny=clamp(dot(side,SUNH)*(lean>0?1:-1)*.5+.5,0,1),c=mix3([.16,.15,.27],[.62,.36,.30],sunny*.6);
   S(FAR,[bx,-4,bz],[bx+side[0]*lean*.4,hh*.55,bz+side[2]*lean*.4],[bx+side[0]*lean,hh,bz+side[2]*lean],g.d*.028*rr(.8,1.4),vary(c,.12),vary(c,.2),{birth:T.far+R()*2,dry:.45,trans:.72+.1*R()})}}}

/* ---------- the land: lying strokes, bigger the farther off, each following the ground it lies on ---------- */
function landStroke(x,z,len,wk,o){const h=Hg(x,z);if(h<.02)return;const n=nrm(x,z),m=mats(x,z,h,n[1]),steep=1-n[1];
 /* rock runs down the fall line, sand runs along the water, grass goes every way */
 let dx=n[0],dz=n[2];const g=Math.hypot(dx,dz)||1;dx/=g;dz/=g;
 let a=Math.atan2(dz,dx)+(steep>.1||h>30?(R()-.5)*.5:m[0]>.5?Math.PI/2+(R()-.5)*.3:Math.PI/2+(R()-.5)*1.6);
 dx=Math.cos(a);dz=Math.sin(a);const hl=len/2,bow=(R()-.5)*len*.16,lift=.12+len*.012;
 const P=k=>{const px=x+dx*hl*k-dz*bow*(1-k*k),pz=z+dz*hl*k+dx*bow*(1-k*k);return[px,Math.max(Hg(px,pz),0)+lift,pz]};
 const alb=groundAlb(x,z,h,n),vis=sunVis(x,h+.4,z),c=lit(alb,n,vis,o.k||1);
 S(GROUND,P(-1),P(0),P(1),len*wk,vary(c,o.v||.14),vary(c,(o.v||.14)*1.8),{n,birth:o.birth,dry:o.dry,shape:o.shape||0,op:o.op})}
function land(){
 const spot=()=>{const a=R()<.62?VIEW+(R()-.5)*2.1:R()*TAU,r=3+560*Math.pow(R(),1.55);return[HOME.x+Math.sin(a)*r,HOME.z-Math.cos(a)*r,r]};
 for(let i=0;i<10000;i++){const[x,z,r]=spot();landStroke(x,z,(1.1+r*.19)*rr(.7,1.4),rr(.3,.45),{birth:T.land+(1-r/560)*3+R()*1.5,dry:.25})}
 /* the mountain and the stacks get their own passes, or they would be three strokes each */
 for(let i=0;i<5200;i++){const a=R()*TAU,r=175*Math.sqrt(R()),x=-75+Math.cos(a)*r,z=-205+Math.sin(a)*r;if(Hg(x,z)<20)continue;
  landStroke(x,z,rr(9,22),rr(.3,.5),{birth:T.land+.5+R()*2.5,dry:.4,v:.1})}
 for(const[cx,cz,cr]of[[66,-70,17],[84,-52,12]])for(let i=0;i<260;i++){const a=R()*TAU,r=cr*Math.sqrt(R());landStroke(cx+Math.cos(a)*r,cz+Math.sin(a)*r,rr(3,7),rr(.3,.5),{birth:T.land+2+R()*2,dry:.4})}
 for(let i=0;i<17000;i++){const[x,z,r]=spot();landStroke(x,z,(.5+r*.08)*rr(.6,1.5),rr(.22,.4),{birth:T.land+3+(1-r/560)*2.5+R()*2,dry:.6,v:.26,k:rr(.9,1.15)})}
 /* the tide line: pale broken strokes where the water meets the sand */
 for(let z=HOME.z+140;z>HOME.z-430;z-=rr(1.2,3.2)){const x=shoreX(z),r=rOf(x,z),len=(1.2+r*.06)*rr(.8,1.6);if(x<=-299)continue;
  const zz=z+rr(-1,1),x0=shoreX(zz-len/2),x1=shoreX(zz+len/2),off=rr(-.5,.9),c=lit([.85,.8,.74],[0,1,0],sunVis(x,.4,z),rr(.75,1.1));
  S(GROUND,[x0+off,.14,zz-len/2],[(x0+x1)/2+off+rr(-.3,.3),.16,zz],[x1+off,.14,zz+len/2],len*rr(.07,.14),c,mul(c,1.2),{n:[0,1,0],birth:T.water+2+R()*3,dry:.75,shape:2})}}

/* ---------- the water: flecks lying on the bay; the brush gives each one a piece of the mirror image ---------- */
function water(){
 for(let i=0;i<22000;i++){const a=R()<.65?VIEW+(R()-.5)*2.2:R()*TAU,r=2.5+900*Math.pow(R(),1.7),x=HOME.x+Math.sin(a)*r,z=HOME.z-Math.cos(a)*r;
  if(Math.abs(x)<TW/2&&Math.abs(z)<TW/2&&Hg(x,z)>-.06)continue;
  /* flecks lie level across the view; in the shallows they grow short and thin, so the water has no hard edge at the sand */
  const b=a+Math.PI/2+(R()-.5)*.22,dx=Math.sin(b),dz=-Math.cos(b),k=Math.abs(x)<TW/2&&Math.abs(z)<TW/2?smooth(-2.2,-.15,Hg(x,z)):0;
  const len=(1.1+r*.16)*rr(.55,1.5)*lerp(1,.4,k),hl=len/2,bow=(R()-.5)*len*.1;
  S(WATER,[x-dx*hl,.04,z-dz*hl],[x-dz*bow,.04,z+dx*bow],[x+dx*hl,.04,z+dz*hl],len*rr(.09,.2),[0,0,0],[0,0,0],{n:[0,1,0],birth:T.water+R()*3.5,dry:rr(.3,.7),shape:R()<.7||k>0?2:0,op:1-.7*k})}}

/* ---------- living things, each a handful of gestures ---------- */
const LEAF={green:[.15,.29,.07],olive:[.31,.30,.07],teal:[.06,.24,.17],russet:[.44,.15,.06],plum:[.30,.09,.20],gold:[.5,.36,.08]};
const BARK=[.15,.095,.075];
let tLife=0,nLife=0;const born=()=>tLife+(nLife++)*.035;
/* the edge of a trunk that catches the sun, as seen from where the painter stands */
function rimDir(p){const v=norm([p[0]-HOME.x,0,p[2]-HOME.z]),d=dot(SUNH,v);return norm([SUNH[0]-v[0]*d,0,SUNH[2]-v[2]*d])}
function trunk(base,mid,top,w,sway){const vis=sunVis(mid[0],mid[1],mid[2],true),e=rimDir(mid),dk=lit(BARK,[-SUNH[0],.1,-SUNH[2]],vis);
 S(LIFE,base,mid,top,w,vary(dk,.15),vary(dk,.3),{shape:1,birth:born(),dry:.3,s2:sway});
 const o=k=>mad([0,0,0],e,w*k),br=lit([.5,.26,.12],SUN,vis,1.1);
 S(LIFE,add(base,o(.3)),add(mid,o(.26)),add(top,o(.1)),w*.3,br,mul(br,1.25),{shape:1,birth:born(),dry:.7,s2:sway})}
function castShadow(x,z,len,w){const y=Hg(x,z);if(y<.1)return;const P=k=>{const px=x-SUNH[0]*len*k,pz=z-SUNH[2]*len*k;return[px,Math.max(Hg(px,pz),0)+.2,pz]};
 const n=nrm(x,z),c=lit(groundAlb(x,z,y,n),n,0,.62);S(SHADE,P(.02),P(.5),P(1),w,c,mul(c,.85),{n,shape:1,birth:tLife+.5,dry:.5,op:.78})}
/* a parasol tree: a leaning trunk under flat tiers of ribs */
function parasol(x,z,s,pal){const y=Hg(x,z),h=s*rr(8,13),lx=rr(-.18,.18)*h,lz=rr(-.18,.18)*h,top=[x+lx,y+h,z+lz],mid=[x+lx*.5+rr(-.1,.1)*h,y+h*.5,z+lz*.5+rr(-.1,.1)*h],sw=h*.016;
 trunk([x,y-.3,z],mid,top,s*rr(.7,1),sw);
 const nT=3+(R()<.4?1:0),r0=s*rr(4,6.2),a0=R()*TAU;
 for(let k=0;k<nT;k++){const f=k/(nT-1),cy=lerp(.6,1.02,f),c=[lerp(x,top[0],cy)+rr(-.4,.4)*s,y+h*cy,lerp(z,top[2],cy)+rr(-.4,.4)*s],r=r0*(1-f*.5),nR=8+Math.floor(R()*5),vis=sunVis(c[0],c[1],c[2],true)*(.6+.4*f);
  for(let i=0;i<nR;i++){const a=a0+i/nR*TAU+rr(-.25,.25),d=[Math.cos(a),0,Math.sin(a)],rl=r*rr(.75,1.15),n=norm([d[0]*.55,.8,d[2]*.55]);
   const p0=mad(c,d,rl*.06),p2=add(mad(c,d,rl),[0,-rl*rr(.14,.3),0]),pm=add(mad(c,d,rl*.55),[0,rl*.1,0]),col=lit(pal,n,vis);
   S(LIFE,p0,pm,p2,rl*rr(.34,.5),vary(col,.2),vary(col,.4),{shape:2,birth:born(),dry:.45,trans:.55,s0:sw*cy,s2:sw*cy*1.5});
   if(dot(d,SUNH)>.15&&R()<.7){const hi=lit(mix3(pal,[.6,.42,.1],.45),SUN,vis,1.15);S(LIFE,add(p0,[0,.12*s,0]),add(pm,[0,.2*s,0]),add(p2,[0,.14*s,0]),rl*.17,hi,mul(hi,1.3),{shape:2,birth:born(),dry:.75,trans:.8,s0:sw*cy,s2:sw*cy*1.5})}}
  crowns.push([c[0],c[1]-r*.1,c[2],r*.8])}
 castShadow(x,z,Math.min(h*4,46),s*1.6)}
/* a fan tree: a thin bowed trunk and a burst of drooping fronds; with no trunk it is a ground fern */
function fan(x,z,s,pal,ground){const y=Hg(x,z),h=ground?s*.3:s*rr(9,15),lx=rr(-.3,.3)*h,lz=rr(-.3,.3)*h,top=[x+lx,y+h,z+lz],sw=ground?.06*s:h*.02;
 if(!ground)trunk([x,y-.3,z],[x+lx*.25,y+h*.5,z+lz*.25],top,s*rr(.42,.6),sw);
 const nF=ground?7+Math.floor(R()*4):10+Math.floor(R()*5),vis=sunVis(top[0],top[1],top[2],true),a0=R()*TAU,ln=s*(ground?rr(1.2,2):rr(4,6.2));
 for(let i=0;i<nF;i++){const a=a0+i/nF*TAU+rr(-.2,.2),e=rr(.15,1.15),d=[Math.cos(a),0,Math.sin(a)],l=ln*rr(.7,1.15),n=norm([d[0]*.5,.85,d[2]*.5]);
  const pm=add(mad(top,d,l*.5*Math.cos(e)),[0,l*(.5*Math.sin(e)+.08),0]),p2=add(mad(top,d,l*(.55+.4*Math.cos(e))),[0,l*(.55*Math.sin(e)-rr(.3,.75)),0]),col=lit(pal,n,vis);
  S(LIFE,top,pm,p2,l*rr(.13,.2),vary(col,.2),vary(col,.45),{shape:2,birth:born(),dry:.5,trans:.75,s0:sw,s2:sw*1.8});
  if(dot(d,SUNH)>0&&R()<.6){const hi=lit(mix3(pal,[.62,.45,.1],.5),SUN,vis,1.2);S(LIFE,add(top,[0,.1*s,0]),add(pm,[0,.14*s,0]),add(p2,[0,.1*s,0]),l*.06,hi,mul(hi,1.3),{shape:2,birth:born(),dry:.7,trans:.9,s0:sw,s2:sw*1.8})}}
 if(!ground){crowns.push([top[0],top[1]-ln*.1,top[2],ln*.55]);castShadow(x,z,Math.min(h*4,50),s*1.1)}}
/* a spire: dark flames climbing round an axis */
function spire(x,z,s){const y=Hg(x,z),h=s*rr(9,16),r0=h*.13,n=13+Math.floor(R()*6),a0=R()*TAU,vis=sunVis(x,y+h*.6,z,true),sw=h*.012;
 for(let i=0;i<n;i++){const f=i/n,a=a0+i*2.4,rad=r0*Math.pow(Math.sin(Math.PI*Math.min(f*.85+.12,1)),.7),d=[Math.cos(a),0,Math.sin(a)],nn=norm([d[0],.3,d[2]]);
  const p0=[x+d[0]*rad*.15,y+h*f*.86-.3,z+d[2]*rad*.15],p2=[x+d[0]*rad*.35,y+h*(f*.86+.3),z+d[2]*rad*.35],pm=[x+d[0]*rad,y+h*(f*.86+.13),z+d[2]*rad],col=lit(LEAF.teal,nn,vis);
  S(LIFE,p0,pm,p2,rad*1.25+.25*s,vary(col,.2),vary(col,.4),{shape:1,birth:born(),dry:.4,trans:.25,s0:sw*f,s2:sw*(f+.3)})}
 crowns.push([x,y+h*.5,z,r0*1.3]);crowns.push([x,y+h*.25,z,r0*1.2]);castShadow(x,z,Math.min(h*4,50),s*1.4)}
/* lantern reeds: bent stalks, each carrying a little light */
function lanterns(x,z,s){const y=Math.max(Hg(x,z),0),n=3+Math.floor(R()*5);
 for(let i=0;i<n;i++){const bx=x+rr(-1,1)*s,bz=z+rr(-1,1)*s,by=Math.max(Hg(bx,bz),0),h=s*rr(1.1,2.5),a=R()*TAU,lean=rr(.1,.45)*h,tip=[bx+Math.cos(a)*lean,by+h,bz+Math.sin(a)*lean],sw=h*.07;
  const st=lit([.2,.22,.08],[0,.6,.8],sunVis(bx,by+1,bz,true));
  S(LIFE,[bx,by-.1,bz],[bx+Math.cos(a)*lean*.2,by+h*.55,bz+Math.sin(a)*lean*.2],tip,.05*s,st,mul(st,1.4),{shape:1,birth:born(),dry:.3,trans:.5,s2:sw});
  const g=R()<.75?[1.7,.6,.1]:[1.5,.34,.22],q=.11*s*rr(.8,1.3);
  S(LIFE,add(tip,[0,-q,0]),add(tip,[q*.15,0,0]),add(tip,[0,q,0]),q*1.9,g,mul(g,1.25),{shape:3,birth:born(),dry:.15,s0:sw,s2:sw,glow:1})}
 void y}
/* a tuft of grass: flicks from one root */
function tuft(x,z,s,alb){const y=Hg(x,z);if(y<.25)return;const n=6+Math.floor(R()*5),vis=sunVis(x,y+.5,z);
 for(let i=0;i<n;i++){const a=R()*TAU,h=s*rr(.45,1.2),lean=rr(.15,.7)*h,d=[Math.cos(a),0,Math.sin(a)],col=lit(alb,[d[0]*.3,.9,d[2]*.3],vis,rr(.45,1.15));
  S(LIFE,[x+d[0]*.05*s,y-.05,z+d[2]*.05*s],[x+d[0]*lean*.3,y+h*.6,z+d[2]*lean*.3],[x+d[0]*lean,y+h*(1-.25*lean/h),z+d[2]*lean],s*rr(.045,.085),col,vary(col,.4),{shape:1,birth:born(),dry:.35,trans:.6,s2:h*.13})}}
/* a shrub: a dome of short arcs, there for its colour */
function shrub(x,z,s,pal){const y=Hg(x,z),r=s*rr(1.2,2.2),c=[x,y+r*.25,z],n=9+Math.floor(R()*6),vis=sunVis(x,y+r,z);
 for(let i=0;i<n;i++){const a=R()*TAU,e=rr(.1,1.35),d=[Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e)],col=lit(pal,d,vis);
  S(LIFE,mad(c,d,r*.2),add(mad(c,d,r*.65),[0,r*.2,0]),mad(c,d,r),r*rr(.4,.6),vary(col,.25),vary(col,.5),{shape:2,birth:born(),dry:.5,trans:.5,s2:.05*r})}
 crowns.push([x,y+r*.5,z,r*.8])}

const groves=[];   /* where the trees are, for the animals to keep clear of */
function life(){
 const list=[];
 /* a few placed by hand to frame the view: right, forward from the painter in metres, then size */
 list.push(['parasol',...at(-17,30),1.25],['fan',...at(-9,21),1.05],['fan',...at(-26,44),1.2],['parasol',...at(-34,70),1.2],['spire',...at(-22,58),1],['spire',...at(-27,63),.8],['fan',...at(-13,52),.9]);
 for(const[f,d,s]of[[30,4,1.2],[37,7,.95],[70,3,1.1],[78,7,.9],[118,5,1.2],[150,3,1],[190,6,1.2],[240,4,1.3]]){const z=HOME.z-f;list.push(['fan',shoreX(z)-d,z,s])}
 /* the rest by rule: groves where the ground is green and not too steep */
 const C=9.5;for(let gx=-430;gx<430;gx+=C)for(let gz=-430;gz<430;gz+=C){const x=gx+R()*C,z=gz+R()*C,h=Hg(x,z);if(h<1.6||h>46)continue;const n=nrm(x,z);if(n[1]<.9)continue;
  const r=rOf(x,z);if(r<26)continue;const g=fbm(x*.011+9,z*.011+2,3),m=mats(x,z,h,n[1]),p=smooth(.36,.58,g)*(.3+m[1])*.75;if(R()>p)continue;
  const k=fbm(x*.02+31,z*.02+17,2),kind=h<5?(R()<.75?'fan':'parasol'):h>24||k>.62?'spire':k<.42?'parasol':'fan';list.push([kind,x,z,rr(.75,1.25)])}
 list.sort((a,b)=>rOf(b[1],b[2])-rOf(a[1],a[2]));   /* far ones first, so they are painted first */
 list.forEach((t,i)=>{const[kind,x,z,s]=t,pk=fbm(x*.017+5,z*.017+50,2);tLife=T.life+i/list.length*7+R()*.6;nLife=0;groves.push([x,z]);
  if(kind==='parasol')parasol(x,z,s,pk>.6?LEAF.russet:pk>.5?LEAF.olive:LEAF.green);
  else if(kind==='fan')fan(x,z,s,pk>.62?LEAF.gold:pk<.38?LEAF.teal:LEAF.green);
  else spire(x,z,s)});
 /* undergrowth near the painter: ferns, shrubs, flowers, grass, all growing with distance so the marks stay the same size on the canvas */
 for(let i=0;i<620;i++){const a=VIEW+(R()-.5)*2.6,r=7+210*Math.pow(R(),1.3),x=HOME.x+Math.sin(a)*r,z=HOME.z-Math.cos(a)*r,h=Hg(x,z);if(h<1.3||h>40)continue;const n=nrm(x,z),m=mats(x,z,h,n[1]);if(m[1]<.25||n[1]<.86)continue;
  tLife=T.life+3+(1-r/220)*4+R();nLife=0;const pk=R();
  if(pk<.45)fan(x,z,(1+r*.012)*rr(.7,1.3),R()<.3?LEAF.teal:LEAF.green,true);else shrub(x,z,(.6+r*.012)*rr(.7,1.3),pk<.62?LEAF.plum:pk<.8?LEAF.russet:pk<.9?LEAF.gold:LEAF.olive)}
 for(let z=HOME.z+60;z>HOME.z-300;z-=rr(5,17)){const sx=shoreX(z);if(sx<=-299)continue;const x=sx-rr(-.6,5),r=rOf(x,z);if(r<11)continue;tLife=T.life+4+(1-Math.min(r,300)/300)*4+R();nLife=0;lanterns(x,z,(1+r*.011)*rr(.8,1.2))}
 for(let i=0;i<4600;i++){const a=R()<.8?VIEW+(R()-.5)*2.4:R()*TAU,r=2.2+170*Math.pow(R(),1.5),x=HOME.x+Math.sin(a)*r,z=HOME.z-Math.cos(a)*r,h=Hg(x,z);if(h<.5)continue;const n=nrm(x,z),m=mats(x,z,h,n[1]);if(R()>m[1]*1.5+m[0]*.12+m[3]*.5)continue;
  tLife=T.life+5+(1-r/170)*3.5+R();nLife=0;tuft(x,z,(.55+r*.034)*rr(.7,1.3),mix3([.14,.3,.07],[.5,.38,.1],R()))}
 /* flowers: small loaded dabs in drifts */
 for(let i=0;i<2600;i++){const a=VIEW+(R()-.5)*2.4,r=4+130*Math.pow(R(),1.4),x=HOME.x+Math.sin(a)*r,z=HOME.z-Math.cos(a)*r,h=Hg(x,z);if(h<1.2)continue;const f=fbm(x*.06+77,z*.06+13,2);if(f<.56)continue;const n=nrm(x,z);if(mats(x,z,h,n[1])[1]<.3)continue;
  const pk=fbm(x*.02+3,z*.02+91,2),alb=pk>.58?[.95,.9,.8]:pk>.5?[.9,.62,.1]:pk>.42?[.8,.12,.1]:[.5,.3,.8],q=(.06+r*.0042)*rr(.7,1.4),y=h+rr(.15,.5)*(1+r*.01),c=lit(alb,[0,1,0],sunVis(x,y,z),1.15);
  S(LIFE,[x,y-q,z],[x+q*.2,y,z],[x,y+q,z],q*2,c,vary(c,.3),{shape:3,birth:T.life+8+R()*3,dry:.2,trans:.5,s0:.04,s2:.04})}}

/* ---------- mist: a few thin warm glazes laid over the finished picture ---------- */
function glaze(){
 for(let i=0;i<110;i++){const f=rr(90,520),r=rr(-170,150),[x,z]=at(r,f),y=Math.max(Hg(x,z),0)+rr(1,16),len=rr(60,170)*(.6+f/400),a=VIEW+Math.PI/2+rr(-.25,.25),dx=Math.sin(a),dz=-Math.cos(a);
  const c=mix3([.6,.3,.13],[.42,.26,.3],R());
  S(GLAZE,[x-dx*len/2,y,z-dz*len/2],[x,y+rr(-2,3),z],[x+dx*len/2,y+rr(-2,2),z+dz*len/2],len*rr(.09,.2),c,c,{shape:4,birth:T.glaze+R()*4,op:rr(.1,.22)})}}

/* ---------- animals: redrawn every frame from a few lines each ---------- */
const INK=[.03,.022,.03],RIM=[1.25,.55,.16];
const herd=[],flock=[],drifters=[],motes=[];
function cast(){
 const rA=mkRng(77),q=(a,b)=>a+(b-a)*rA();
 for(let i=0;i<7;i++){let x,z,ok=0;for(let k=0;k<40&&!ok;k++){const zz=HOME.z-q(34,120),sx=shoreX(zz);x=sx-q(3,16);z=zz;ok=Hg(x,z)>.5&&groves.every(g=>Math.hypot(g[0]-x,g[1]-z)>5)}
  herd.push({x,z,s:i<5?q(.9,1.2):q(.5,.65),ph:q(0,TAU),w:q(.018,.03),amp:q(4,11),born:T.herd+i*.7})}
 for(let i=0;i<13;i++)flock.push({k:i,side:i%2?1:-1,row:Math.ceil(i/2),ph:q(0,TAU),s:q(.85,1.2)});
 for(let i=0;i<5;i++){const[x,z]=at(q(8,95),q(38,230));drifters.push({x,z,y:q(7,26),r:q(1.3,2.6),ph:q(0,TAU),born:T.herd+3+i*.9})}
 for(let i=0;i<30;i++){const[x,z]=at(q(-22,14),q(6,60));motes.push({x,z,y:q(.8,6),ph:q(0,TAU),born:T.herd+2+q(0,4)})}}
function animals(t){MOVING.n=0;let id=0;const sd=()=>(++id*.6180339+.137)%1;
 /* grazers: a body, a neck, four legs and a line of light along the back */
 for(const g of herd){const sdir=[SUNH[0],SUNH[2]],u=Math.sin(t*g.w+g.ph),vel=Math.cos(t*g.w+g.ph),hd=vel>=0?1:-1,x=g.x+sdir[0]*g.amp*u,z=g.z+sdir[1]*g.amp*u,s=g.s*2.7,f=[sdir[0]*hd,0,sdir[1]*hd],sdv=[-f[2],0,f[0]];
  const move=smooth(.25,.6,Math.abs(vel)),graze=(1-move)*smooth(-.3,.3,Math.sin(t*.09+g.ph*3)),step=t*1.5+g.ph,y=Hg(x,z),lh=s*.92,b={birth:g.born};
  const F=(p,k,up)=>[p[0]+f[0]*s*k,p[1]+s*up,p[2]+f[2]*s*k];
  const mid=[x,y+lh,z],hip=F(mid,-.72,0),sh=F(mid,.72,.06),bm=F(mid,0,.17);
  SEED=sd();S(MOVING,hip,bm,sh,s*.5,INK,mul(INK,1.5),{...b,shape:2,dry:.2});
  const head=F(sh,lerp(.42,.8,graze),lerp(1.0,-.74,graze)+Math.sin(t*.9+g.ph)*.03),nm=F(mix3(sh,head,.5),lerp(-.08,.14,graze),lerp(-.05,-.02,graze));
  SEED=sd();S(MOVING,F(sh,-.1,-.06),nm,head,s*.2,INK,mul(INK,1.4),{...b,shape:1,dry:.2});
  SEED=sd();S(MOVING,F(head,-.04,0),F(head,.12,-.02),F(head,.3,-.09),s*.15,INK,INK,{...b,shape:3,dry:.2});
  for(let l=0;l<4;l++){const fr=l<2?1:-1,sdn=l%2?1:-1,ph=step+(l===0||l===3?0:Math.PI),sw=Math.sin(ph)*s*.3*move,up=Math.max(Math.cos(ph),0)*s*.12*move;
   const top=[x+f[0]*s*.56*fr+sdv[0]*s*.1*sdn,y+lh*1.0,z+f[2]*s*.56*fr+sdv[2]*s*.1*sdn],fx=top[0]+f[0]*sw,fz=top[2]+f[2]*sw,foot=[fx,Hg(fx,fz)+up,fz],kn=add(mix3(top,foot,.5),[f[0]*s*.05*fr,0,f[2]*s*.05*fr]);
   SEED=sd();S(MOVING,top,kn,foot,s*.1,INK,mul(INK,1.3),{...b,shape:1,dry:.25})}
  const tl=Math.sin(t*1.3+g.ph)*s*.1;SEED=sd();S(MOVING,hip,add(F(hip,-.16,-.12),[sdv[0]*tl,0,sdv[2]*tl]),add(F(hip,-.2,-.5),[sdv[0]*tl*2,0,sdv[2]*tl*2]),s*.06,INK,INK,{...b,shape:1});
  SEED=sd();S(MOVING,F(hip,0,.17),F(bm,0,.25),F(sh,0,.2),s*.075,RIM,mul(RIM,1.3),{...b,shape:2,dry:.6,glow:1});
  SEED=sd();S(MOVING,F(sh,-.06,.1),F(nm,-.03,.1),F(head,0,.08),s*.05,RIM,RIM,{...b,shape:2,dry:.7,glow:1})}
 /* a skein of birds: one bent stroke each */
 {const w=.04,cx=at(50,340),a=t*w,c=[cx[0]+Math.cos(a)*150,64+Math.sin(t*.07)*9,cx[1]+Math.sin(a)*90],f=norm([-Math.sin(a)*150,0,Math.cos(a)*90]),sv=[-f[2],0,f[0]];
  for(const b of flock){const p=add(add(c,mul(f,-b.row*7.5)),add(mul(sv,b.side*b.row*6),[0,Math.sin(t*.5+b.ph)*1.6-b.row*.6,0])),sp=2.7*b.s,fl=Math.sin(t*4.2+b.ph),tipY=sp*(.1+.5*fl);
   SEED=sd();S(MOVING,add(mad(p,sv,-sp*(.9-.2*fl)),[0,tipY,0]),add(mad(p,f,sp*.12),[0,-tipY*.25,0]),add(mad(p,sv,sp*(.9-.2*fl)),[0,tipY,0]),sp*.2,INK,mul(INK,1.4),{birth:T.herd+5+b.k*.25,shape:2,dry:.3})}}
 /* drifters: bells of thin skin that hang in the warm air over the bay, trailing threads */
 for(const d of drifters){const pul=.5+.5*Math.sin(t*.8+d.ph),r=d.r*(1-.14*pul),c=[d.x+Math.sin(t*.021+d.ph)*14,d.y+Math.sin(t*.13+d.ph)*1.6+pul*.3,d.z+Math.cos(t*.017+d.ph)*11],b={birth:d.born};
  for(let i=0;i<7;i++){const a=i/7*TAU+d.ph,dv=[Math.cos(a),0,Math.sin(a)],col=i%2?[.7,.26,.2]:[.85,.42,.2];
   SEED=sd();S(MOVING,add(c,[0,r*.75,0]),add(mad(c,dv,r*.74),[0,r*.52,0]),add(mad(c,dv,r*(1-.1*pul)),[0,-r*(.22+.16*pul),0]),r*.62,col,mul(col,1.3),{...b,shape:2,dry:.35,trans:.5,glow:1})}
  for(let i=0;i<5;i++){const a=i/5*TAU+d.ph*2,dv=[Math.cos(a),0,Math.sin(a)],p0=add(mad(c,dv,r*.45),[0,-r*.2,0]),ln=r*(2.2+1.4*((i*37)%5)/5),wv=Math.sin(t*.9+i*1.7+d.ph)*r*.35,wv2=Math.cos(t*.7+i*2.3+d.ph)*r*.5;
   SEED=sd();S(MOVING,p0,add(p0,[wv,-ln*.5,-wv]),add(p0,[-wv2,-ln,wv2*.6]),r*.1,[.9,.4,.2],[1.1,.6,.3],{...b,shape:1,dry:.5,glow:1})}}
 /* motes: seed fluff and small lights in the air near the painter */
 for(const m of motes){const x=m.x+Math.sin(t*.11+m.ph)*3,y=m.y+Math.sin(t*.17+m.ph*2)*.8,z=m.z+Math.cos(t*.09+m.ph)*3,q=.02+rOf(x,z)*.0022,o=.35+.65*(.5+.5*Math.sin(t*.4+m.ph*3));
  SEED=sd();S(MOVING,[x,y-q,z],[x+q*.2,y,z],[x,y+q,z],q*2,[1.5,.95,.4],[1.7,1.2,.55],{birth:m.born,shape:3,dry:.1,op:o,glow:1})}
 SEED=-1}

/* lay the picture in */
const CLOCK=[['start',performance.now()]],mark=k=>CLOCK.push([k,Math.round(performance.now()-CLOCK[0][1])]);
sky();far();
{R=mkRng(29);life()}          /* first, so that the land knows where the shade falls */
mark('life');R=mkRng(5);land();mark('land');water();glaze();cast();mark('water');

/* =====================================================================
   THE BRUSH
   ===================================================================== */
const renderer=new THREE.WebGLRenderer({antialias:false,alpha:false,powerPreference:'high-performance'});
renderer.outputColorSpace=THREE.LinearSRGBColorSpace;renderer.autoClear=false;renderer.sortObjects=true;
document.body.prepend(renderer.domElement);const cv=renderer.domElement;

/* one tile of soft noise, four different grains in its four channels; every bristle and blotch comes out of it */
function noiseTex(){const N=256,d=new Uint8Array(N*N*4);
 for(let c=0;c<4;c++){const rnd=mkRng(101+c*17),oct=[8,16,32,64].map(p=>{const g=new Float32Array(p*p);for(let i=0;i<g.length;i++)g[i]=rnd();return{p,g}});
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){let s=0,a=.5,n=0;for(const{p,g}of oct){const fx=x/N*p,fy=y/N*p,i=fx|0,j=fy|0;let u=fx-i,v=fy-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const i1=(i+1)%p,j1=(j+1)%p;
    s+=a*lerp(lerp(g[j*p+i],g[j*p+i1],u),lerp(g[j1*p+i],g[j1*p+i1],u),v);n+=a;a*=.5}
   d[(y*N+x)*4+c]=clamp((s/n-.5)*1.9+.5,0,1)*255}}
 const t=new THREE.DataTexture(d,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}

const U={uTime:{value:0},uMirror:{value:1},uWash:{value:0},uTone:{value:1},uRes:{value:new THREE.Vector2(1,1)},uSun:{value:new THREE.Vector3(...SUN)},tNoise:{value:noiseTex()},tRefl:{value:null},
 uHaze:{value:.0017},uTouch:{value:new THREE.Vector4(0,0,0,-1e4)},uTouchR:{value:0},uRipple:{value:.8},uRelief:{value:1.7},uExpo:{value:.8},uGlow:{value:.6}};

const OUT='layout(location=0) out highp vec4 oCol;';
const COMMON=/* glsl */`
uniform float uTime,uMirror,uWash,uTone,uHaze;uniform vec2 uRes;uniform vec3 uSun;uniform sampler2D tNoise;
const vec3 CANVAS=vec3(.21,.165,.115);
/* the wash: thin umber at first, values only; it takes its colour as the strokes arrive */
vec3 wash(vec3 c,float w){float l=dot(c,vec3(.3,.5,.2));return mix(CANVAS,mix(vec3(1.5,1.08,.72)*l,c,uTone),w);}
/* the clear sky: gold and rose toward the sun, lilac away from it, deep blue overhead */
vec3 skyBase(vec3 d){float h=clamp(d.y,0.,1.),s=max(dot(d,uSun),0.);
 float side=.5+.5*dot(normalize(d.xz+vec2(1e-4)),normalize(uSun.xz));
 vec3 hor=mix(vec3(.26,.22,.42),vec3(.95,.44,.13),pow(side,1.6));
 vec3 mid=mix(vec3(.09,.15,.40),vec3(.44,.22,.36),pow(side,1.3)*.9);
 vec3 zen=vec3(.022,.065,.21);
 vec3 c=mix(hor,mid,smoothstep(0.,.13,h));c=mix(c,zen,smoothstep(.05,.5,h));
 c+=vec3(.9,.36,.08)*pow(s,10.)*.55+vec3(1.5,.9,.35)*pow(s,90.);
 return c;}
float cloudDen(vec3 d,float t){vec2 uv=d.xz/(max(d.y,0.)+.16)*.13+vec2(t*.0016,t*.0006);
 return textureLod(tNoise,uv,0.).r*.62+textureLod(tNoise,uv*2.7+.31,0.).g*.28+textureLod(tNoise,uv*6.3+.7,0.).b*.1;}
/* the sky with its clouds, lit from below by a sun that is nearly down */
vec3 skyCol(vec3 d,float t){vec3 c=skyBase(d);float n=cloudDen(d,t);
 float cov=smoothstep(.55,.70,n)*smoothstep(-.01,.09,d.y);
 float n2=cloudDen(normalize(d+uSun*.07-vec3(0.,.03,0.)),t);
 float l=clamp((n-n2)*7.+.42,0.,1.),s=max(dot(d,uSun),0.);cov*=1.-.85*pow(s,14.);
 vec3 dark=mix(vec3(.075,.07,.17),vec3(.30,.11,.14),pow(s,2.5));
 vec3 bright=mix(vec3(.62,.27,.26),vec3(1.35,.62,.2),pow(s,2.5));
 return mix(c,mix(dark,bright,l*l),cov*.94);}
/* air between the eye and a thing: thicker low down, warm toward the sun */
vec3 hazed(vec3 c,vec3 p){vec3 v=p-cameraPosition;float d=length(v);v/=d;
 float f=1.-exp(-d*uHaze*(.3+.7*exp(-abs(p.y)*.022)));
 return mix(c,skyBase(normalize(vec3(v.x,.035,v.z)))*.92,f);}
`;

const VS_STROKE=/* glsl */`
${COMMON}
in vec4 a0;in vec4 a1;in vec4 a2;in vec4 a3;in vec4 a4;in vec4 a5;in vec4 a6;
uniform sampler2D tRefl;uniform vec4 uTouch;uniform float uTouchR,uRipple;
out vec2 vUV;flat out vec3 vC1;flat out vec3 vC2;flat out vec3 vOld;flat out vec4 vP;flat out vec4 vQ;out float vY;
vec3 bez(vec3 a,vec3 c,vec3 b,float t){float s=1.-t;return a*(s*s)+c*(2.*s*t)+b*(t*t);}
float prof(float t,float sh){
 if(sh<.5||sh>2.5)return 1.;
 if(sh<1.5)return (1.-.9*t*t)*smoothstep(-.03,.07,t);
 return pow(max(sin(3.14159265*t),0.),.62);}
float h11(float x){return fract(sin(x*127.1+1.3)*43758.5453);}
#ifdef WATER
/* a fleck of water takes its colour from the mirror image, a little above or below where it lies: that is what ripples do */
vec3 waterCol(vec3 M,float k){vec4 cp=projectionMatrix*viewMatrix*vec4(M,1.);vec2 s=cp.xy/max(cp.w,.01)*.5+.5;
 vec3 vd=normalize(M-cameraPosition);float F=mix(.34,1.,pow(1.-clamp(-vd.y,0.,1.),4.));
 float r1=h11(k*5.3),r2=h11(k*8.9+.3)-.5;
 vec2 off=vec2((r1-.5)*.035,r2>0.?r2*r2*4.*uRipple:-r2*r2*.5);
 vec3 refl=textureLod(tRefl,clamp(s+off,.003,.997),1.5).rgb;
 return mix(vec3(.008,.032,.046),refl,F)*(.86+.28*r1);}
#endif
void main(){
 vec3 A=a0.xyz,C=a1.xyz,B=a2.xyz,N=a5.xyz;float w=a0.w,seed=a1.w,birth=a2.w,shape=a3.w,op=a5.w,hasOld=0.;
 vec3 c1=a3.rgb,c2=a4.rgb,old=vec3(0.);
 float dur=.45+.8*h11(seed*3.7);
#ifdef SKY
 if(shape<2.5){vec3 dm=normalize(A+2.*C+B);
  float per=85.+80.*h11(seed*9.1),tt=uTime-birth,cyc=floor(tt/per);if(tt<0.)op=0.;
  birth+=cyc*per;hasOld=cyc>.5?1.:0.;
  c1=skyCol(dm,birth)*(1.+(h11(seed*2.3+cyc*.37)-.5)*.16);old=skyCol(dm,birth-per)*(1.+(h11(seed*2.3+(cyc-1.)*.37)-.5)*.16);
  c2=c1*vec3(1.09,1.05,1.);dur*=2.2;}
 vec3 mf=vec3(1.,uMirror,1.);A=cameraPosition+A*mf*5000.;C=cameraPosition+C*mf*5000.;B=cameraPosition+B*mf*5000.;w*=5000.;
#else
 vec3 M0=(A+B)*.5;float dT=distance(M0,uTouch.xyz),tb=uTouch.w+.5+dT*.05;
 bool reworked=dT<uTouchR&&uTime>uTouch.w+dT*.015;
#endif
#ifdef WORLD
 if(reworked)birth=max(birth,tb);
 float ph=A.x*.031+A.z*.023;
 vec2 sw=vec2(sin(uTime*.7+ph),cos(uTime*.53+ph*1.3))*(.55+.45*sin(uTime*.19+ph*.5));
 A.xz+=sw*a6.x;B.xz+=sw*a6.y;C.xz+=sw*(a6.x+a6.y)*.5;
 vec3 M=A*.25+C*.5+B*.25,vd=normalize(M-cameraPosition);
#ifdef FAR
 c1=mix(c1,skyBase(normalize(vec3(vd.x,.03,vd.z))),a6.z);c2=mix(c2,skyBase(normalize(vec3(vd.x,.03,vd.z))),a6.z);
#else
 vec3 thru=1.+a6.z*pow(max(dot(vd,uSun),0.),3.)*vec3(1.5,1.2,.4);c1*=thru;c2*=thru;
 float hz=1.-.6*a6.w;c1=mix(c1,hazed(c1,M),hz);c2=mix(c2,hazed(c2,M),hz);
#endif
#endif
#ifdef WATER
 vec3 M=A*.25+C*.5+B*.25;
 float per=9.+12.*h11(seed*9.1),tt=uTime-birth,cyc=floor(tt/per);if(tt<0.)op=0.;
 birth+=cyc*per;hasOld=cyc>.5?1.:0.;
 if(reworked&&uTime<tb+2.5){birth=tb;hasOld=0.;}
 c1=hazed(waterCol(M,seed+cyc*.61),M);old=hazed(waterCol(M,seed+(cyc-1.)*.61),M);c2=c1*1.12;
#endif
#ifndef SKY
 A.y*=uMirror;C.y*=uMirror;B.y*=uMirror;N.y*=uMirror;
#endif
 float t=position.x;vec3 p=bez(A,C,B,t),tg=normalize(mix(C-A,B-C,t)+vec3(1e-5,2e-5,0.));
 vec3 vc=cameraPosition-p;float dist=length(vc);vc/=dist;
 vec3 n=dot(a5.xyz,a5.xyz)>.01?N:vc;
 vec3 sd=cross(tg,n);float sl=length(sd);sd=sl>1e-4?sd/sl:vec3(0.);
 float L=(length(C-A)+length(B-C)+length(B-A))*.5;
 /* never thinner than a pixel or so: a mark that small is thinned out instead, so it cannot sparkle */
 float ppu=uRes.y*.5*projectionMatrix[1][1]/max(dist,.1),k=max(1.,float(MINPX)/max(w*ppu,1e-4));
 w*=k;op/=k;
 p+=sd*(position.y*w*.5*prof(t,shape));
 vY=p.y*uMirror;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 float front=(uTime-birth)/dur;
 vUV=vec2(position.y,t);vC1=c1;vC2=c2;vOld=old;
 vP=vec4(L/w,seed,front,exp(-max(uTime-birth-dur,0.)/9.));vQ=vec4(shape,a4.w,op,hasOld);
}`;

const FS_STROKE=/* glsl */`
${COMMON}
layout(location=0) out highp vec4 oCol;
uniform float uRelief;
in vec2 vUV;flat in vec3 vC1;flat in vec3 vC2;flat in vec3 vOld;flat in vec4 vP;flat in vec4 vQ;in float vY;
void main(){
 if(uMirror<0.&&vY<0.)discard;
 float u=vUV.x,v=vUV.y,asp=vP.x,seed=vP.y,front=vP.z,wet=vP.w,shape=vQ.x,dry=vQ.y,op=vQ.z;
 if(op<=0.||front<=0.)discard;
 vec2 so=vec2(fract(seed*13.71),fract(seed*7.33));
 vec4 nb=texture(tNoise,vec2(u*.31,v*asp*.035)+so);       /* bristles: fine across the stroke, drawn out along it */
 vec4 nw=texture(tNoise,vec2(u*.1,v*asp*.1)+so.yx);        /* broad unevenness */
 float a,e=1.-abs(u);
 if(shape>3.5){a=(1.-u*u)*sin(3.14159*v);a*=a*(.5+nw.r);}
 else if(shape>2.5){a=smoothstep(1.,.7,length(vec2(u,v*2.-1.))+(nw.r-.5)*.34+(nb.r-.5)*.1);}
 else{
  a=smoothstep(0.,.3,e+(nw.g-.5)*.36+(nb.r-.5)*.22);
  float ds=v*asp*2.,de=(1.-v)*asp*2.;
  if(shape<.5)a*=smoothstep(1.03,.8,length(vec2(u,1.-min(ds,1.)))+(nw.b-.5)*.24);
  /* the brush runs out of paint: toward the end only the fuller bristles still mark */
  float load=1.-dry*(.2+.8*smoothstep(.1,1.,v));
  if(shape<.5)load-=smoothstep(1.8,0.,de)*.55;
  a*=smoothstep(nb.g-.09,nb.g+.09,load+.12);}
 /* the stroke being drawn: paint only behind the moving tip */
 float fr=smoothstep(.025,-.025,v+(nb.b-.5)*.07-front);
 vec3 col=mix(vC1,vC2,smoothstep(.34,.66,nw.a))*(.9+.2*nb.r);
 if(vQ.w>.5)col=mix(vOld*(.9+.2*nb.r),col,fr);else a*=fr;
 /* body of the paint, lit from the upper left like a picture on a wall */
 float h=a*(.4+.6*nb.r)+.3*a*smoothstep(.5,.15,e);
 float rel=clamp(dot(vec2(dFdx(h),dFdy(h)),vec2(.6,-.8))*uRelief,-.3,.34);
 col*=1.+rel;col+=wet*smoothstep(.1,.3,rel)*.22*(col+.1);
 a*=op;
#ifdef BLEND
 oCol=vec4(col*a,a);
#else
 if(a<.06)discard;
 oCol=vec4(col,a);
#endif
}`;

const SEG=8;
function strokeGeo(L,dynamic){const g=new THREE.InstancedBufferGeometry(),pos=[],idx=[];
 for(let i=0;i<=SEG;i++)pos.push(i/SEG,-1,0,i/SEG,1,0);
 for(let i=0;i<SEG;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}
 g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);
 const ib=new THREE.InstancedInterleavedBuffer(dynamic?L.a:L.a.slice(0,Math.max(L.n,1)*28),28,1);if(dynamic)ib.setUsage(THREE.DynamicDrawUsage);
 for(let k=0;k<7;k++)g.setAttribute('a'+k,new THREE.InterleavedBufferAttribute(ib,4,k*4));
 g.instanceCount=L.n;g.userData.ib=ib;return g}
function strokeMat(kinds,{blend=false,depthTest=true,depthWrite=!blend,minPx=1.5}={}){const defines={MINPX:minPx.toFixed(1)};kinds.forEach(k=>defines[k]=1);if(blend)defines.BLEND=1;
 const m=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,uniforms:U,vertexShader:VS_STROKE,fragmentShader:FS_STROKE,defines,side:THREE.DoubleSide,transparent:true,depthTest,depthWrite});
 m.forceSinglePass=true;
 if(blend){m.blending=THREE.CustomBlending;m.blendEquation=THREE.AddEquation;m.blendSrc=THREE.OneFactor;m.blendDst=THREE.OneMinusSrcAlphaFactor;m.blendSrcAlpha=THREE.OneFactor;m.blendDstAlpha=THREE.OneMinusSrcAlphaFactor}
 else{m.blending=THREE.NoBlending;m.alphaToCoverage=true}
 return m}

/* =====================================================================
   THE EASEL
   ===================================================================== */
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(48,1,.4,16000);
const put=(mesh,order)=>{mesh.renderOrder=order;mesh.frustumCulled=false;scene.add(mesh);return mesh};
const plain=(vs,fs,o={})=>{const m=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,uniforms:U,vertexShader:COMMON+vs,fragmentShader:COMMON+OUT+fs,transparent:true,blending:THREE.NoBlending,side:THREE.DoubleSide,...o});m.forceSinglePass=true;return m};

/* under the strokes: the wash. Sky, ground and water as flat tone, so no gap between strokes is ever bare */
const dome=put(new THREE.Mesh(new THREE.SphereGeometry(6000,48,24),plain(
 `out vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);}`,
 `in vec3 vD;void main(){vec3 d=normalize(vD);d.y*=uMirror;vec3 c=skyCol(d,uTime);
  float w=smoothstep(0.,.25,uWash*1.25-textureLod(tNoise,d.xz*.3+d.y*.2,0.).g);oCol=vec4(wash(c,w),1.);}`,{depthTest:false,depthWrite:false})),0);
{const n=257,step=(GN-1)/(n-1),pos=new Float32Array(n*n*3),col=new Float32Array(n*n*3),idx=new Uint32Array((n-1)*(n-1)*6);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const o=(j*n+i)*3,x=i*step*GC-TW/2,z=j*step*GC-TW/2,h=hg[j*step*GN+i*step];pos[o]=x;pos[o+1]=h;pos[o+2]=z;
  const c=h>-1?groundPaint(x,z,.92):[.1,.1,.1];col[o]=c[0];col[o+1]=c[1];col[o+2]=c[2]}
 let q=0;for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const a=j*n+i;idx[q++]=a;idx[q++]=a+n;idx[q++]=a+1;idx[q++]=a+1;idx[q++]=a+n;idx[q++]=a+n+1}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setIndex(new THREE.BufferAttribute(idx,1));
 put(new THREE.Mesh(g,plain(
  `in vec3 color;out vec3 vC;out vec3 vW;void main(){vC=color;vW=position;vec3 p=position;p.y*=uMirror;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  `in vec3 vC;in vec3 vW;void main(){if(uMirror<0.&&vW.y<0.)discard;vec3 c=vC*(.82+.36*texture(tNoise,vW.xz*.021).r);c=hazed(c,vW);
   float w=smoothstep(0.,.25,uWash*1.25-texture(tNoise,vW.xz*.0031).g);oCol=vec4(wash(c,w),1.);}`,{polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:2})),3)}
const sea=put(new THREE.Mesh(new THREE.PlaneGeometry(30000,30000).rotateX(-Math.PI/2),plain(
 `out vec3 vW;void main(){vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
 `uniform sampler2D tRefl;in vec3 vW;void main(){vec2 s=gl_FragCoord.xy/uRes;vec3 vd=normalize(vW-cameraPosition);float F=mix(.34,1.,pow(1.-clamp(-vd.y,0.,1.),4.));
  vec3 c=hazed(mix(vec3(.008,.032,.046),textureLod(tRefl,s,3.).rgb,F)*.94,vW);
  float w=smoothstep(0.,.25,uWash*1.25-texture(tNoise,vW.xz*.0031).g);oCol=vec4(wash(c,w),1.);}`)),5);

mark('underlay');
const skyM=put(new THREE.Mesh(strokeGeo(SKY),strokeMat(['SKY'],{blend:true,depthTest:false,minPx:3})),1);
put(new THREE.Mesh(strokeGeo(FAR),strokeMat(['WORLD','FAR'],{blend:true,depthTest:false,minPx:3})),2);
put(new THREE.Mesh(strokeGeo(GROUND),strokeMat(['WORLD'],{blend:true,minPx:2})),4);
put(new THREE.Mesh(strokeGeo(SHADE),strokeMat(['WORLD'],{blend:true,minPx:2})),4.5);
const waterM=put(new THREE.Mesh(strokeGeo(WATER),strokeMat(['WATER'],{blend:true,minPx:2})),6);
put(new THREE.Mesh(strokeGeo(LIFE),strokeMat(['WORLD'])),7);
const movingGeo=strokeGeo(MOVING,true);put(new THREE.Mesh(movingGeo,strokeMat(['WORLD'])),8);
const glazeM=put(new THREE.Mesh(strokeGeo(GLAZE),strokeMat(['WORLD'],{blend:true,minPx:2})),9);

/* the picture is painted into a buffer, the mirror image into a smaller one, and the last pass puts it on canvas */
const rtOpt={type:THREE.HalfFloatType,samples:4,depthBuffer:true,magFilter:THREE.LinearFilter};
const picture=new THREE.WebGLRenderTarget(4,4,{...rtOpt,minFilter:THREE.LinearMipmapLinearFilter,generateMipmaps:true});
const mirror=new THREE.WebGLRenderTarget(4,4,{...rtOpt,minFilter:THREE.LinearMipmapLinearFilter,generateMipmaps:true});
U.tRefl.value=mirror.texture;
const postScene=new THREE.Scene(),postCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
const postM=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,uniforms:{tPic:{value:picture.texture},uRes:U.uRes,tNoise:U.tNoise,uExpo:U.uExpo,uGlow:U.uGlow},depthTest:false,depthWrite:false,
 vertexShader:`void main(){gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:/* glsl */`layout(location=0) out highp vec4 oCol;uniform sampler2D tPic,tNoise;uniform vec2 uRes;uniform float uExpo,uGlow;
 void main(){vec2 q=gl_FragCoord.xy,uv=q/uRes;vec3 c=textureLod(tPic,uv,0.).rgb;
  /* light spreads a little in the varnish: the brightest paint glows into what is next to it */
  vec3 g=(textureLod(tPic,uv,3.).rgb+textureLod(tPic,uv,4.).rgb+textureLod(tPic,uv,5.).rgb+textureLod(tPic,uv,6.5).rgb)*.25;
  c+=max(g-.42,0.)*uGlow;c*=uExpo;
  /* roll the brightest paint off without bleaching it: the curve works on the strongest channel and the hue is kept */
  float m=max(max(c.r,c.g),max(c.b,1e-4)),tm=m*(2.51*m+.03)/(m*(2.43*m+.59)+.14);
  c=mix(c/m*tm,vec3(tm),smoothstep(1.2,5.,m)*.55);
  /* the weave of the canvas, and the tooth it gives the paint */
  float weave=sin(q.x*2.094)*sin(q.y*2.094)*.5+.5,tooth=texture(tNoise,q/256.).a;
  c*=1.+(weave-.5)*.05+(tooth-.5)*.07;
  vec2 d=uv-.5;c*=1.-.3*pow(dot(d,d)*2.,1.4);
  oCol=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}`});
postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),postM));

const MAXPX=1.6e6,size=new THREE.Vector2();
function fit(){const dpr=Math.min(devicePixelRatio||1,1.5),k=Math.min(1,Math.sqrt(MAXPX/(innerWidth*innerHeight*dpr*dpr)));renderer.setPixelRatio(dpr*k);renderer.setSize(innerWidth,innerHeight);
 renderer.getDrawingBufferSize(size);picture.setSize(size.x,size.y);mirror.setSize(Math.round(size.x/2.5),Math.round(size.y/2.5));camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
fit();mark('gpu');

const eye={x:HOME.x,z:HOME.z,yaw:VIEW,pitch:.075};
const keys=new Set();let still_=false,T0=performance.now(),last=T0;
function draw(t,dt){
 const sp=(keys.has('shift')?16:5)*dt,f=(keys.has('w')||keys.has('arrowup')?1:0)-(keys.has('s')||keys.has('arrowdown')?1:0),r=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0);
 if(f||r){eye.x+=(Math.sin(eye.yaw)*f+Math.cos(eye.yaw)*r)*sp;eye.z+=(-Math.cos(eye.yaw)*f+Math.sin(eye.yaw)*r)*sp;eye.x=clamp(eye.x,-470,470);eye.z=clamp(eye.z,-470,470)}
 /* the easel is never quite still: a slow sway, as if the painter shifted weight */
 const d=still_?0:1,ex=eye.x+Math.cos(eye.yaw)*Math.sin(t*.043)*1.6*d,ez=eye.z+Math.sin(eye.yaw)*Math.sin(t*.043)*1.6*d,ey=Math.max(Hg(ex,ez),0)+EYE+Math.sin(t*.061)*.18*d;
 const yaw=eye.yaw+Math.sin(t*.031)*.03*d,pit=eye.pitch+Math.sin(t*.027)*.008*d;
 camera.position.set(ex,ey,ez);camera.lookAt(ex+Math.sin(yaw)*Math.cos(pit),ey+Math.sin(pit),ez-Math.cos(yaw)*Math.cos(pit));
 U.uTime.value=t;U.uWash.value=smooth(.2,4.5,t);U.uTone.value=.2+.8*smooth(3,13,t);
 animals(t);movingGeo.instanceCount=MOVING.n;movingGeo.userData.ib.needsUpdate=true;
 /* the mirror image: the same world upside down, seen with the same eye */
 U.uMirror.value=-1;sea.visible=waterM.visible=glazeM.visible=false;U.uRes.value.set(mirror.width,mirror.height);
 renderer.setRenderTarget(mirror);renderer.clear();renderer.render(scene,camera);
 U.uMirror.value=1;sea.visible=waterM.visible=glazeM.visible=true;U.uRes.value.set(picture.width,picture.height);
 renderer.setRenderTarget(picture);renderer.clear();renderer.render(scene,camera);
 renderer.setRenderTarget(null);renderer.render(postScene,postCam)}
let first=true;
function tick(now){const dt=Math.min((now-last)/1000,.1);last=now;draw((now-T0)/1000,dt);if(first){first=false;renderer.getContext().finish();mark('first frame')}requestAnimationFrame(tick)}

/* touch the picture and the painter works that place over again */
function rework(cx,cy){const v=new THREE.Vector3(cx/innerWidth*2-1,1-cy/innerHeight*2,.5).unproject(camera).sub(camera.position).normalize(),p=camera.position;
 let hit=null;for(let d=2;d<900;d*=1.045){const x=p.x+v.x*d,y=p.y+v.y*d,z=p.z+v.z*d;if(y<Math.max(Hg(x,z),0)){hit=[x,Math.max(y,0),z,d];break}}
 if(!hit)return;U.uTouch.value.set(hit[0],hit[1],hit[2],U.uTime.value);U.uTouchR.value=5+hit[3]*.22}
const restart=()=>{T0=performance.now();U.uTouch.value.w=-1e4};

addEventListener('resize',fit);
addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys.add(k);if(k==='h')document.body.classList.toggle('bare');if(k==='r')restart()});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',()=>keys.clear());
{let drag=null;
 cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,yaw:eye.yaw,pitch:eye.pitch,moved:0};cv.setPointerCapture(e.pointerId);cv.classList.add('drag')});
 cv.addEventListener('pointermove',e=>{if(!drag)return;drag.moved=Math.max(drag.moved,Math.hypot(e.clientX-drag.x,e.clientY-drag.y));if(drag.moved<5)return;eye.yaw=drag.yaw-(e.clientX-drag.x)*.0025;eye.pitch=clamp(drag.pitch+(e.clientY-drag.y)*.0025,-.7,.9)});
 const end=e=>{if(drag&&drag.moved<5&&e.type==='pointerup')rework(e.clientX,e.clientY);drag=null;cv.classList.remove('drag')};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end)}
{const b=$('again');if(b)b.addEventListener('click',restart)}
/* #t=40 in the address starts with the picture already laid in */
{const m=/t=(\d+)/.exec(location.hash);if(m)T0-=+m[1]*1000}

/* From the console: PT.bench(n) milliseconds a frame, PT.probe(n,x,y,w,h) a flicker score for a patch of the picture
   (x, y as fractions from the lower left, w, h in pixels), PT.freeze(t) holds the clock, PT.counts() the strokes. */
let frozen=null;
window.PT={CLOCK,eye,U,renderer,scene,camera,parts:{skyM,waterM,glazeM},rework,restart,
 freeze(t){frozen=t;T0=performance.now()-t*1000},set still(v){still_=v},
 counts:()=>({sky:SKY.n,far:FAR.n,ground:GROUND.n,water:WATER.n,life:LIFE.n,moving:MOVING.n,glaze:GLAZE.n,calls:renderer.info.render.calls}),
 probe(n,x,y,w,h,t0=60){const gl=renderer.getContext(),f=[];renderer.getDrawingBufferSize(size);for(let k=0;k<n;k++){draw(t0+k/60,0);const b=new Uint8Array(w*h*4);gl.readPixels(Math.round(x*size.x),Math.round(y*size.y),w,h,gl.RGBA,gl.UNSIGNED_BYTE,b);const l=new Float32Array(w*h);for(let i=0;i<l.length;i++)l[i]=(b[i*4]+b[i*4+1]+b[i*4+2])/3;f.push(l)}
  let s=0;for(let k=2;k<n;k++){const a=f[k-2],b=f[k-1],c=f[k];for(let i=0;i<c.length;i++)s+=Math.abs(c[i]-2*b[i]+a[i])}return s/((n-2)*w*h)},
 bench(n=120,t0=60){const gl=renderer.getContext(),px=new Uint8Array(4);draw(t0,0);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const a=performance.now();for(let k=0;k<n;k++){draw(t0+k/60,0);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)}renderer.getDrawingBufferSize(size);return{ms:+((performance.now()-a)/n).toFixed(2),w:size.x,h:size.y}}};
requestAnimationFrame(tick);
