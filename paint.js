// First Life, the painting. It reads the simulation but never writes to it and never calls S.R, so it cannot
// change how a world unfolds. Decorative randomness uses Math.random or its own seeded generators.
//
// Everything on screen is a brush stroke (brush.js). The world is painted the way a painter would:
// a wash, the sky, the land blocked in, the water, then the living things. After that the painter keeps
// working: sky and water are repainted for as long as you watch, a region whose plants, snow or shore have
// changed is worked over in its new colours, and a plant that appears is drawn stroke by stroke.
//
// THE MOTIF   the world from the simulation: light, ground, sky, water
// LIFE        plants, animals, the chemistry before life
// EVENTS      impacts, eruptions, storms
// THE EASEL   the passes, the camera, what game.js calls
import * as THREE from 'three';
import {WS,HN,RG,NR,RS,TAU,TOTAL,clamp,lerp,smooth,mix3,hsl,mkRng,hAt,rcx,rcz,I,eats,hunter,over,hilltop} from './sim.js';
/* THE QUIET WORLD (a trial; open the page with ?old to see what it replaces). Growth and animals made anew, to be calm to watch:
   one palette for all that grows, trees that stand together in groves, a meadow that leans with the wind, and animals that are
   movement in the land: birds in the air, herds far off. The banners of that name below have the parts. */
const CALM=typeof location==='undefined'||!/[?&]old\b/.test(location.search);
import {NF,layer,room,put,lie,more,U,commonGLSL,strokeMesh,strokeMat,plainMat} from './brush.js';

const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],mad=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function h2(i,j){let n=Math.imul(i,374761393)+Math.imul(j,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296}
function vn(x,y){const i=Math.floor(x),j=Math.floor(y);let fx=x-i,fy=y-j;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);return lerp(lerp(h2(i,j),h2(i+1,j),fx),lerp(h2(i,j+1),h2(i+1,j+1),fx),fy)}
function fbm(x,y,o){let a=.5,s=0,n=0;for(let k=0;k<o;k++){s+=a*vn(x,y);n+=a;x=x*2.03+17.1;y=y*2.03+9.7;a*=.5}return s/n}
const hr=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};

export const cv=document.getElementById('gl');
export const cam={x:0,y:46,z:215,yaw:0,pitch:-.2,vx:0,vy:0,vz:0,fov:52,soft:false};
export const cR=[1,0,0],cU=[0,1,0],cF=[0,0,-1];
export function camBasis(){const cp=Math.cos(cam.pitch),sp=Math.sin(cam.pitch),sy=Math.sin(cam.yaw),cy=Math.cos(cam.yaw);
 cF[0]=sy*cp;cF[1]=sp;cF[2]=-cy*cp;cR[0]=cy;cR[1]=0;cR[2]=sy;cU[0]=cR[1]*cF[2]-cR[2]*cF[1];cU[1]=cR[2]*cF[0]-cR[0]*cF[2];cU[2]=cR[0]*cF[1]-cR[1]*cF[0]}
let S=null,SEA=0,T0=0,NOW=0;const HALF=WS/2;

/* =====================================================================
   THE MOTIF
   ===================================================================== */
/* A low sun, a cool sky above, warm light thrown back by the ground. Each world has a light of its own, which goes from its morning to
   its evening while its story runs (THE DAY, below). A look is a whole palette that was tuned as one: where the sun stands, the colour it throws (sun), what
   the sky gives the shade (amb), what the ground throws back (bnc), the eighteen colours of the sky (the order is with
   skyBase in brush.js), the sun's disc, the far ranges in shade and in sun, what the sun does to the warm accents (tint),
   clear water, and the thickness of the air.

   GOLDEN is the golden hour, the first of them, that the others are measured against. FL.paint.light('golden') shows any
   world in it. */
const GOLDEN={name:'golden',dir:[.5,.3,-.81],sun:[1.45,.74,.3],amb:[.2,.21,.37],bnc:[.06,.038,.026],
 sky:[[.33,.20,.14],[.26,.22,.42],[1.02,.52,.13],[.95,.44,.13],[.25,.15,.11],[.09,.15,.40],[.60,.30,.13],[.44,.22,.36],[.12,.078,.06],[.022,.065,.21],
  [.9,.36,.08],[1.5,.9,.35],[.10,.07,.06],[.075,.07,.17],[.30,.11,.14],[.66,.36,.2],[.62,.27,.26],[1.35,.62,.2]],
 disc:[[2.6,1.5,.5],[3.2,2.1,.8]],far:[[.16,.15,.27],[.62,.36,.30]],tint:[1,1,1],water:[.012,.045,.065],haze:.0019,early:[1.32,.8,.56]};
GOLDEN.el=Math.asin(norm(GOLDEN.dir)[1])*180/Math.PI;
/* The other looks give the sky with oxygen and the light round the sun (c: horizon away from the sun and toward it, the band
   above it away and toward, overhead, a cloud's dark and bright side, the glow, the core, a cloud's dark and bright side near
   the sun). The sky before oxygen is made from those: the same values in the hue of that world's haze (early). */
const mulc=(a,b)=>[a[0]*b[0],a[1]*b[1],a[2]*b[2]],lum=c=>c[0]*.3+c[1]*.5+c[2]*.2;
function mkLook(name,el,sun,amb,bnc,c,early,tint,water,haze){const hz=x=>mul(early,lum(x)*.92),hs=mulc(c[1],[1.07,1.18,1]),ma=hz(c[2]),G=GOLDEN;
 return{name,el,sun,amb,bnc,sky:[hz(c[0]),c[0],hs,c[1],ma,c[2],mix3(hs,ma,.5),c[3],hz(c[4]),c[4],c[7],c[8],hz(c[5]),c[5],c[9],mix3(mul(early,lum(c[6])),c[10],.25),c[6],c[10]],
  disc:[mul(c[8],1.75),mul(c[8],2.2)],far:[mulc(G.far[0],[amb[0]/G.amb[0],amb[1]/G.amb[1],amb[2]/G.amb[2]]),mix3(mul(c[6],1.05),c[1],.12)],tint,water,haze,early}}
const LOOKS=[GOLDEN,
 /* a rose dawn: a peach sun, pink over mauve, soft */
 mkLook('rose',13,[1.34,.70,.50],[.23,.2,.37],[.058,.036,.032],[[.36,.26,.44],[1.0,.5,.3],[.13,.18,.42],[.56,.3,.42],[.035,.075,.23],[.1,.075,.18],[.74,.36,.38],[.9,.34,.2],[1.5,.85,.55],[.34,.12,.2],[1.35,.62,.4]],[1.42,.86,.72],[1,.95,1.25],[.014,.042,.068],.0021),
 /* a silver morning: a pale sun that stands higher, clear cool air, pearly clouds */
 mkLook('silver',25,[1.12,.9,.62],[.19,.25,.36],[.05,.045,.034],[[.36,.4,.5],[.95,.74,.42],[.12,.24,.46],[.5,.46,.46],[.03,.1,.27],[.13,.14,.2],[.78,.68,.58],[.8,.55,.25],[1.5,1.2,.75],[.34,.26,.2],[1.3,1.0,.62]],[1.22,.97,.7],[.92,1.08,1.3],[.011,.05,.07],.0016),
 /* embers: a red sun nearly down, magenta over violet */
 mkLook('ember',9.5,[1.5,.6,.2],[.19,.16,.35],[.07,.034,.022],[[.3,.17,.38],[1.1,.36,.09],[.1,.1,.34],[.56,.17,.28],[.028,.04,.17],[.085,.055,.15],[.7,.22,.22],[1.0,.26,.05],[1.6,.75,.22],[.34,.08,.1],[1.5,.48,.13]],[1.56,.8,.56],[1.06,.84,.8],[.014,.036,.06],.0022),
 /* a jade evening: a lemon sun in a sea-green sky */
 mkLook('jade',15,[1.22,.86,.4],[.15,.25,.33],[.045,.042,.03],[[.2,.34,.4],[.95,.64,.2],[.05,.2,.34],[.42,.42,.32],[.014,.08,.19],[.06,.1,.14],[.62,.46,.3],[.85,.5,.12],[1.5,1.05,.4],[.26,.16,.1],[1.3,.82,.28]],[1.15,1.0,.62],[.96,1.1,1.05],[.008,.052,.058],.0018)],SILVER=LOOKS[2],EMBER=LOOKS[3];
/* THE DAY. The light of a world goes from one look to another while its story runs: the same two for the same number (dayFor). Of the two it draws, the
   one with the higher sun is its morning, with some silver in it; the other is its evening, with much of the embers in it, so that every day begins clear and ends red and warm. The sun sinks
   from its morning height (20 to 34°) to 7.5 to 9.5°, straight down: its bearing is the world's own, so no shadow swings round. The Sun of the
   setup screen weighs in: a faint, far one is a small pale disc that leaves more to the sky and is found in the cool looks more often, a close,
   fierce one is large, strong and often red.

   The hour comes from the story (HOUR, 0 to 1), so a world that has ended keeps its last light. Sky, water, haze and animals take the light with every
   frame; what is baked into strokes is gone over a little at a time by dayLight (under THE EASEL) */
const SUN=[0,1,0],SUNH=[0,0,-1],SUNC=[0,0,0],AMB=[0,0,0],BNC=[0,0,0],GK=.3/Math.hypot(.5,.81);export let SUNAZ=0;
const SMOKE=[1.5,1.1,.9];let LIGHT=GOLDEN,SHK=1,FORCE=null,DAY=null,HOUR=0,HELD=null;   /* FORCE: a look by name that the console shows; HELD: the hour it holds the light at */
const hourNow=()=>HELD===null?clamp(S.tick/TOTAL,0,1):HELD;
function mixLook(A,B,t){const m=(a,b)=>mix3(a,b,t);return{sun:m(A.sun,B.sun),amb:m(A.amb,B.amb),bnc:m(A.bnc,B.bnc),sky:A.sky.map((c,i)=>m(c,B.sky[i])),disc:A.disc.map((c,i)=>m(c,B.disc[i])),far:A.far.map((c,i)=>m(c,B.far[i])),
 tint:m(A.tint,B.tint),water:m(A.water,B.water),haze:lerp(A.haze,B.haze,t),early:m(A.early,B.early)}}
function dayFor(P){
 const r=mkRng(P.seed*53+19),w=clamp(P.warm,0,1),wt=[1.3,1,lerp(1.6,.5,w),lerp(.4,1.7,w),lerp(1.5,.6,w)];
 const pick=skip=>{let t=0;for(let i=0;i<wt.length;i++)if(i!==skip)t+=wt[i];let x=r()*t;for(let i=0;i<wt.length;i++){if(i===skip)continue;x-=wt[i];if(x<0)return i}return skip?0:1};
 const ia=pick(-1),A=LOOKS[ia],B=LOOKS[pick(ia)],a=A.el>B.el?A:B,b=a===A?B:A,red=b===EMBER?1:lerp(.45,.65,r())+(b.name==='jade'?.25:0),e1=lerp(7.5,9.5,r()),e0=clamp(a.el+9+(r()-.5)*6,20,34),az=r()*TAU,pale=a===SILVER?0:lerp(.3,.5,r()),hz=(.9+.25*r())*lerp(.92,1.1,P.ocean===undefined?.5:P.ocean);
 const own=L=>({...L,sun:mul(L.sun,lerp(.86,1.14,w)),amb:mul(L.amb,lerp(1.08,.94,w)),haze:L.haze*hz});
 if(FORCE){const L=LOOKS.find(l=>l.name===FORCE);if(L)return{name:FORCE,a:L,b:L,e0:L.el,e1:L.el,az:L.dir?Math.atan2(L.dir[0],-L.dir[2]):az,size:1,desc:FORCE+' (shown)'}}
 return{name:A.name,a:own(mixLook(a,SILVER,pale)),b:own(mixLook(b,EMBER,red)),e0,e1,az,size:lerp(.72,1.36,w),desc:a.name+(pale?` with ${Math.round(pale*100)}% silver`:'')+' into '+b.name+(b===EMBER?'':` with ${Math.round(red*100)}% ember`)}}   /* name: the look drawn first, which the colours of what grows go by (growFor) all day */
function aim(el,az){const e=el*Math.PI/180,c=Math.cos(e);return[Math.sin(az)*c,Math.sin(e),-Math.cos(az)*c]}
/* the light of this hour: the colours go over slowly at first and faster toward the end, the sun sinks evenly.
   A methane sky (HZ, from air) is in the light, not in a thicker fog: the sun comes through it weaker and in the hue of that world's haze (early),
   and the shade takes more of that hue, so every stroke is lit in it and keeps its own colour and contrast */
function setLight(){const L=LIGHT=mixLook(DAY.a,DAY.b,Math.pow(HOUR,1.5)),d=aim(lerp(DAY.e0,DAY.e1,HOUR),DAY.az),eh=mul(L.early,1/lum(L.early)),
  sun=mul(mulc(L.sun,mix3([1,1,1],eh,.4*HZ)),1-.2*HZ),amb=mix3(L.amb,mul(eh,lum(L.amb)*1.3),.55*HZ);
 for(let i=0;i<3;i++){SUN[i]=d[i];SUNC[i]=sun[i];AMB[i]=amb[i];BNC[i]=L.bnc[i];SMOKE[i]=[1.5,1.1,.9][i]*(sun[i]+amb[i])/(GOLDEN.sun[i]+GOLDEN.amb[i])}   /* SMOKE: the light on smoke and ash (drawParts) */
 const hl=Math.hypot(d[0],d[2]);SUNH[0]=d[0]/hl;SUNH[1]=0;SUNH[2]=d[2]/hl;SUNAZ=DAY.az;SHK=clamp(GK/(d[1]/hl),.4,1.9);   /* SHK: how much longer a shadow is than in the golden hour */
 U.uSun.value.set(d[0],d[1],d[2]);U.uTint.value.set(L.tint[0],L.tint[1],L.tint[2]);L.sky.forEach((c,i)=>U.uSky.value.set(c,i*3))}
const shade=new Float32Array(HN*HN),GR={h:new Float32Array(HN*HN)};
function sunVis(x,y,z){let v=1;
 for(let k=1;k<=26;k++){const d=k*k*.6+1.5,g=hAt(GR,x+SUN[0]*d,z+SUN[2]*d),py=y+SUN[1]*d;v=Math.min(v,clamp((py-g)/(d*.045)+.55,0,1));if(v<=0)return 0}return v}
function bakeShade(j0=0,j1=HN){const c=WS/(HN-1);for(let j=j0;j<j1;j++)for(let i=0;i<HN;i++){const x=i*c-WS/2,z=j*c-WS/2;shade[j*HN+i]=sunVis(x,GR.h[j*HN+i]+.4,z)}}
function shadeAt(x,z){const fx=clamp((x/WS+.5)*(HN-1),0,HN-1.001),fz=clamp((z/WS+.5)*(HN-1),0,HN-1.001),i=fx|0,j=fz|0,u=fx-i,v=fz-j,o=j*HN+i;return(shade[o]*(1-u)+shade[o+1]*u)*(1-v)+(shade[o+HN]*(1-u)+shade[o+HN+1]*u)*v}
/* Paint for a surface: its own colour under this light. Light wraps a little round the form. Under water the
   sun is spread and filtered: no hard shade, less red, dimmer with depth. */
const LV=[0,0,0];
/* the light (LV) on a side that faces (nx,ny,nz), at height y and as far in the sun as vis says */
function lightOn(nx,ny,nz,vis,y){let d=Math.max((nx*SUN[0]+ny*SUN[1]+nz*SUN[2]+.38)/1.38,0);const up=.5+.5*ny;d*=y<SEA?.6+.4*vis:vis;
 if(y<SEA){const att=Math.exp(-(SEA-y)*.05),a=.45+.55*att;d=(d*.4+.3)*att;LV[0]=SUNC[0]*d*.55+AMB[0]*.5*a;LV[1]=SUNC[1]*d*1.05+AMB[1]*a;LV[2]=SUNC[2]*d*1.5+AMB[2]*.95*a}
 else for(let i=0;i<3;i++)LV[i]=SUNC[i]*d+AMB[i]*up+BNC[i]}
function lit(alb,n,vis,y,k=1){lightOn(n[0],n[1],n[2],vis,y);return[alb[0]*LV[0]*k,alb[1]*LV[1]*k,alb[2]*LV[2]*k]}
/* A stroke that lies on the ground keeps its colour as it is without any light (L.u, five numbers: the first pigment, how much lighter the second is, and the height
   it was lit at), so that it can be lit again at any hour of the day, where it lies, with nothing but its colours changed (relit) */
function unlit(L,i,alb,r,g,b,two,y){const u=L.u||(L.u=new Float32Array(L.max*5)),o=i/NF*5;u[o]=alb[0]*r;u[o+1]=alb[1]*g;u[o+2]=alb[2]*b;u[o+3]=two;u[o+4]=y}
function relit(L,from,n){const a=L.a,u=L.u;if(u)for(let i=from;i<from+n;i++){const o=i*NF,p=i*5;lightOn(a[o+20],a[o+21],a[o+22],shadeAt((a[o]+a[o+8])/2,(a[o+2]+a[o+10])/2),u[p+4]);
 for(let e=0;e<3;e++){const c=u[p+e]*LV[e];a[o+12+e]=c;a[o+16+e]=c*u[p+3]}}}
/* the height of the ground; outside the map the sea bed goes on (bedH): from the height at the edge it goes over to BED, the middle of what lies along the edges, and down in
   a long slope into the dark. groundH in brush.js has the same rule, but for the swells */
/* GR.h is the ground as the picture shows it, which goes slowly after the world's own (moveGround) */
let BED=-30;
const H=(x,z)=>x>=-HALF&&x<=HALF&&z>=-HALF&&z<=HALF?hAt(GR,x,z):bedH(x,z);
function bedH(x,z){const cx=clamp(x,-HALF,HALF),cz=clamp(z,-HALF,HALF),d=Math.hypot(x-cx,z-cz);return lerp(BED,hAt(GR,cx,cz),Math.exp(-d/45))-d*.1+(fbm(x*.03+NOX,z*.03+NOZ,2)-.5)*9*smooth(0,50,d)}
function bedLevel(){const h=GR.h;let s=0;for(let i=0;i<HN;i++)s+=h[i]+h[(HN-1)*HN+i]+h[i*HN]+h[i*HN+HN-1];BED=Math.min(s/(4*HN),SEA-12);U.uBed.value=BED}
function nrm(x,z){const e=1.6,dx=H(x-e,z)-H(x+e,z),dz=H(x,z-e)-H(x,z+e),l=Math.hypot(dx,2*e,dz);return[dx/l,2*e/l,dz/l]}

/* ---------- what the ground is made of ---------- */
let PAL={rockA:[.3,.2,.18],rockB:[.4,.3,.22],sand:[.6,.48,.32],bed:[.1,.15,.2]},NOX=0,NOZ=0,SEEDW=1;
function palette(P){const r=mkRng(P.seed*31+5),h=8+r()*34,sat=lerp(.1,.42,P.warm)*(.7+.6*r()),hb=h+(r()-.5)*40+(r()<.3?170:0);
 PAL={rockA:mul(hsl(h,sat,.36),.72),rockB:mul(hsl(hb,sat*.8,.5),.72),sand:mul(hsl(h+14,sat*.9+.14,.66),.9),bed:mul(hsl(195+r()*50,.28,.2),1.1)};NOX=r()*900;NOZ=r()*900;SEEDW=P.seed|0}
/* ---------- the colours of what grows ----------
   A world's plants belong together: they have a colour that carries the world (h, the hue, with w to either side of it), and a second one that stands against it (a), which
   few have. Which colours comes from the number and has to go with the light (fit: how well with each look, in the order of LOOKS, because a leaf is seen in the sun's
   colour: what is too near that of the sun and the ground is lost in it). s and l are how strong and how light leaves are, from and to; a lineage has a place of its own between.
   growFor is the one place that chooses, so whoever changes the light can ask it again. hueOf says what a lineage's hue (s.hue, which drifts round the whole circle) comes to
   in this world: a plant with a body is drawn into the palette, an animal keeps out of the hues that carry it, so that it shows against them, and the rest (specks, what
   lives on vents and the dead) is as it was. bloomOf does the same for a plant's blooms, which go round the second colour, some of them anywhere. */
const LEAF=[
 {name:'green',h:112,w:28,a:338,s:[.34,.62],l:[.3,.52],fit:[1.4,1.2,1.1,1,.5]},
 {name:'olive',h:68,w:20,a:268,s:[.38,.64],l:[.3,.52],fit:[.6,1,.9,.9,.4]},
 {name:'amber',h:34,w:16,a:200,s:[.46,.74],l:[.36,.56],fit:[.3,.5,1.2,.3,1]},
 {name:'crimson',h:354,w:20,a:165,s:[.4,.68],l:[.32,.5],fit:[.9,.6,1.2,.3,1.3]},
 {name:'rose',h:324,w:24,a:84,s:[.3,.56],l:[.42,.62],fit:[.7,.3,.8,.4,1.1]},
 {name:'violet',h:272,w:24,a:46,s:[.32,.56],l:[.36,.56],fit:[.9,.7,.8,.5,1.2]},
 {name:'blue',h:216,w:22,a:32,s:[.38,.64],l:[.34,.54],fit:[.8,1,.5,1,.9]},
 {name:'teal',h:174,w:22,a:10,s:[.38,.64],l:[.3,.5],fit:[1.2,1.2,.7,1.3,.3]},
 {name:'silver',h:196,w:30,a:348,s:[.05,.2],l:[.46,.66],fit:[.15,.3,.4,.2,.5]}];
let GROW=LEAF[0],FORCEL=null;
function growFor(P,look){if(FORCEL){const L=LEAF.find(l=>l.name===FORCEL);if(L)return L}
 const r=mkRng(P.seed*71+23),i=Math.max(0,LOOKS.findIndex(l=>l.name===look));let t=0;for(const l of LEAF)t+=l.fit[i];let x=r()*t,L=LEAF[0];for(const l of LEAF){x-=l.fit[i];if(x<0){L=l;break}}
 return{...L,h:L.h+(r()-.5)*16,a:L.a+(r()-.5)*40}}
const grows=s=>s.guild===1&&!!(s.inn&I.MULTI);
function hueOf(s){const G=GROW,t=s.hue*Math.PI/180;
 if(grows(s))return Math.cos(t-1)>((s.inn&I.WOOD)?.993:(s.inn&(I.MOTILE|I.FLIGHT))?.5:.88)?G.a+10*Math.sin(t*3):G.h+G.w*Math.sin(t);
 if(s.guild>=2&&(s.inn&I.MULTI)){const d=(((s.hue-G.h)%360)+360)%360;return G.h+48+d/360*264}
 return s.hue}
const bloomOf=s=>grows(s)&&Math.cos(s.hue2*Math.PI/180+2)<.7?GROW.a+38*Math.sin(s.hue2*Math.PI/180):s.hue2;
/* what grows in each region tints the ground there: colour and cover, read between region centres */
const veg=new Float32Array(NR*4),VG=[0,0,0,0];
function vegAt(x,z){const fx=clamp((x+WS/2)/RS-.5,0,RG-1.001),fz=clamp((z+WS/2)/RS-.5,0,RG-1.001),i=fx|0,j=fz|0,u=fx-i,v=fz-j,a=(j*RG+i)*4,b=a+4,c=a+RG*4,d=c+4;
 const wa=(1-u)*(1-v)*veg[a+3],wb=u*(1-v)*veg[b+3],wc=(1-u)*v*veg[c+3],wd=u*v*veg[d+3],t=wa+wb+wc+wd;VG[3]=t;if(t<1e-4)return;
 for(let q=0;q<3;q++)VG[q]=(veg[a+q]*wa+veg[b+q]*wb+veg[c+q]*wc+veg[d+q]*wd)/t}
/* A volcano's top has colours of its own, so that it reads as a crater from any side, also where the cone is low: dark ash round the top that
   runs down the flanks in tongues (CN[0]), a pale ring with sulphur on it at the rim (CN[1]), a black floor with rust in it (CN[2]).
   The tongues come from noise on the direction from the top, so they have no seam, and from the volcano's own place, so each cone has its own */
const CN=[0,0,0,0];
function coneAt(x,z,n3){CN[0]=CN[1]=CN[2]=0;for(const v of S.W.volc){const dx=x-v.x,dz=z-v.z,d=Math.hypot(dx,dz);if(d>v.R*.62)continue;
  const rc=.1*v.R,ux=dx/(d+.01),uz=dz/(d+.01),t1=vn(ux*2.3+v.x*.37+40,uz*2.3+v.z*.37),t2=vn(ux*7+v.z*.21,uz*7+v.x*.21+11);
  const reach=rc*(2.1+3.6*t1*t1+.9*t2),cap=1-smooth(reach*.62,reach,d+(n3-.5)*1.6),g=(d-rc*1.1)/(rc*.55);
  if(cap>CN[0]){CN[0]=cap;CN[3]=t2}CN[1]=Math.max(CN[1],Math.exp(-g*g));CN[2]=Math.max(CN[2],1-smooth(.5*rc,.95*rc,d))}}
/* how new the rock is (W.raw in sim.js): 1 where lava has just run. And what can root on it: lichens and mosses almost at once, what has stems later, trees last */
const RAWV={h:null},rawAt=(x,z)=>hAt(RAWV,x,z),tooNew=(s,w)=>w>((s.inn&I.WOOD)?.16:(s.inn&I.VASC)?.3:.9);
function groundAlb(x,z,h,ny){const e=h-SEA,sl=1-ny,X=x+NOX,Z=z+NOZ,n1=fbm(X*.11,Z*.11,3),n2=vn(X*.035+3,Z*.035),n3=vn(X*.9,Z*.9),n4=fbm(X*.33+9,Z*.33,2);
 const rock=mix3(PAL.rockA,PAL.rockB,smooth(.3,.7,n2+(n1-.5)*.6));let c=mix3(rock,[rock[0]*1.2+.04,rock[1]*1.2+.04,rock[2]*1.2+.04],smooth(14,42,e+n1*10));
 c=e>0?mix3(PAL.sand,c,smooth(.6,4.5,e+(n1-.5)*4)):mix3(PAL.sand,mix3(PAL.sand,PAL.bed,.62),smooth(1,20,-e+(n1-.5)*8));   /* the bed: sand, which goes over into the blue mud of the deep */
 c=mix3(c,e>0?mul(rock,.55):mix3(c,rock,.8),smooth(e>0?.2:.28,e>0?.48:.6,sl+(n3-.5)*.12));
 {const band=vn(h*.3+n1*3+NOX,n2*4),k=1+(band-.5)*.5*smooth(.1,.3,sl);c=[c[0]*k*(1+(n2-.5)*.24),c[1]*k,c[2]*k*(1-(n2-.5)*.3)]}   /* strata on the slopes, a warm and a cool side to the land */
 coneAt(x,z,n3);{const w=smooth(.08,.62,rawAt(x,z)+(n3-.5)*.16+(n4-.5)*.3);if(w>CN[0]){CN[0]=w;CN[3]=n4}}const cap=CN[0];   /* new rock is black, and weathers to the colour of the land in patches */
 if(cap>0){const k=.75+.5*CN[3];c=mix3(c,[(rock[0]*.22+.03)*k,(rock[1]*.2+.026)*k,(rock[2]*.23+.036)*k],cap*.94);
  if(CN[1]>.02)c=mix3(c,mix3([.56,.5,.44],[.76,.64,.3],smooth(.42,.62,n4)),CN[1]*(.7+.3*n3));
  if(CN[2]>0)c=mix3(c,mix3([.045,.04,.045],[.24,.085,.05],smooth(.5,.72,n4)),CN[2])}
 vegAt(x,z);const m=smooth(.02,.3,VG[3]*(CALM&&e>0?1.7:1.3)-n4*(CALM&&e>0?.4:.75)+(n3-.5)*.2)*(1-smooth(.45,.75,sl))*(1-cap);   /* the quiet world: the meadow covers the land more evenly */
 if(m>0){const k=(.62+.5*n1)*(.85+.3*n3);c=mix3(c,[VG[0]*k,VG[1]*k,VG[2]*k],m*(e>0?.85:.5)*(1-smooth(195,238,Math.max(Math.abs(x),Math.abs(z)))))}   /* not at the edge of the map: past it the bed has no tint */
 if(e>0){const T=S.Tg+7*z/240-.38*e,sn=(1-smooth(-6,-1.5,T+(n1-.5)*5))*(1-smooth(.5,.8,sl))*(1-cap);if(sn>0)c=mix3(c,[.93,.90,.97],sn)
  const wet=1-smooth(.05,.9,e);if(wet>0)c=mix3(c,[c[0]*.55,c[1]*.57,c[2]*.64],wet)}
 return c}

const COMMON=commonGLSL(WS,HN);
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:false,alpha:false,powerPreference:'high-performance'});
renderer.outputColorSpace=THREE.LinearSRGBColorSpace;renderer.autoClear=false;renderer.sortObjects=true;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(52,1,.3,16000);
const hang=(mesh,order)=>{mesh.renderOrder=order;mesh.frustumCulled=false;scene.add(mesh);return mesh};

/* the height of the ground, what events left on it, and where the sea is frozen, as textures for the brush */
const h16=new Uint16Array(HN*HN),texH=new THREE.DataTexture(h16,HN,HN,THREE.RedFormat,THREE.HalfFloatType);texH.magFilter=texH.minFilter=THREE.LinearFilter;U.tH.value=texH;
const FXN=128,fxData=new Uint8Array(FXN*FXN*4),texFx=new THREE.DataTexture(fxData,FXN,FXN);texFx.magFilter=texFx.minFilter=THREE.LinearFilter;U.tFx.value=texFx;let fxDirty=true,fxLive=false;
const iceData=new Uint8Array(NR),texIce=new THREE.DataTexture(iceData,RG,RG,THREE.RedFormat);texIce.magFilter=texIce.minFilter=THREE.LinearFilter;U.tIce.value=texIce;
function uploadHeights(){const h=GR.h;for(let i=0;i<h16.length;i++)h16[i]=THREE.DataUtils.toHalfFloat(h[i]);texH.needsUpdate=true}

/* ---------- the sky: long strokes on a dome, swept round the sun; repainted by the brush, and turned with the sun as it sinks ---------- */
const SKY=layer(3700),AUR=layer(380),FARL=layer(560);
const SKYN=3600;
/* one stroke of the sky, always the same for its number but for the way it lies, which is level far from the sun and round it near by. On it goes while the sun sinks (again:
   the stroke is there already, and keeps its beginning and its end) */
function skyStroke(i,again){const R=mkRng(i*7919+11),y=-.02+Math.pow(R(),1.55)*1.0,az=R()*TAU,c=Math.sqrt(Math.max(1-y*y,0)),d=[Math.sin(az)*c,y,-Math.cos(az)*c],a=SKY.a,o=i*NF;
 const sd=Math.max(dot(d,SUN),0),flat=norm(cross(d,[0,1,0])),v=cross(flat,d),ring=norm(cross(d,SUN)),k=Math.pow(sd,2.5)*.8,th=2*Math.atan2(dot(ring,v),dot(ring,flat)),f=.5*Math.atan2(k*Math.sin(th),1-k+k*Math.cos(th));   /* halfway from level to round, as lines without a direction */
 let t=add(mul(flat,Math.cos(f)),mul(v,Math.sin(f)));if(again&&t[0]*(a[o+8]-a[o])+t[1]*(a[o+9]-a[o+1])+t[2]*(a[o+10]-a[o+2])<0)t=mul(t,-1);
 const up=norm(cross(t,d)),j=(R()-.5)*(.25+.5*y);t=norm(add(mul(t,Math.cos(j)),mul(up,Math.sin(j))));
 const len=(.07+.13*R())*(.7+1.1*Math.max(y,0))*(1-.45*Math.pow(sd,6)),w=len*lerp(.2,.34,R()),bow=(R()-.5)*len*.3,p0=norm(mad(d,t,-len/2)),pm=norm(mad(d,up,bow)),p2=norm(mad(d,t,len/2));
 SKY.n=i;put(SKY,p0[0],p0[1],p0[2],pm[0],pm[1],pm[2],p2[0],p2[1],p2[2],w,[0,0,0],[0,0,0],0,.5+(1-y)*1.6+R()*1.6,lerp(.25,.6,R()),1,R())}
/* the disc of the sun, the last strokes of the layer */
function paintDisc(){const R=mkRng(13),ds=DAY.size,e1=norm(cross(SUN,[0,1,0])),e2=cross(e1,SUN);SKY.n=SKYN;
 for(let i=0;i<7;i++){const a=R()*TAU,r=i?.012*ds:0,d=norm(add(SUN,add(mul(e1,Math.cos(a)*r),mul(e2,Math.sin(a)*r)))),t=norm(add(mul(e1,Math.cos(a*3)),mul(e2,Math.sin(a*3)))),p0=norm(mad(d,t,-.02*ds)),p2=norm(mad(d,t,.02*ds));
  put(SKY,p0[0],p0[1],p0[2],d[0],d[1],d[2],p2[0],p2[1],p2[2],.034*ds,LIGHT.disc[0],LIGHT.disc[1],3,3.2+i*.12,.2,1,R())}
 skyM.sync(SKYN,7)}
function paintSky(){const R=mkRng(11),rr=(a,b)=>a+(b-a)*R();AUR.n=0;for(let i=0;i<SKYN;i++)skyStroke(i);paintDisc();
 /* the storm lights: tall curtains in the dark half of the sky, shown only while a storm lasts */
 const dir=(a,y)=>norm([Math.sin(a)*Math.sqrt(1-y*y),y,-Math.cos(a)*Math.sqrt(1-y*y)]);
 for(let cu=0;cu<7;cu++){const az0=SUNAZ+Math.PI+rr(-1.5,1.5),span=rr(.35,.85),yb=rr(.06,.2),ph=R()*7,n=26,lean=rr(-.05,.05);
  for(let j=0;j<n;j++){const u=j/(n-1),az=az0+(u-.5)*span+.02*Math.sin(u*11+ph),y0=yb+.03*Math.sin(u*9+ph)+.05*Math.sin(u*3.1+ph*2),
    hg=(.14+.24*(.5+.5*Math.sin(u*5+ph*1.7)))*rr(.75,1.1)*(.35+.65*Math.sin(Math.PI*u)),ym=y0+hg*.5,y1=y0+hg,wd=span/n*rr(1.5,2.3),sd=(cu*.17+u*.07)%1,
    g=mul([.1,.8,.36],rr(.8,1.35)),v=mul([.5,.16,.8],rr(.5,.95));let a=dir(az,y0),m=dir(az+lean*.25,(y0+ym)/2),b=dir(az+lean*.5,ym);
   put(AUR,a[0],a[1],a[2],m[0],m[1],m[2],b[0],b[1],b[2],wd,g,mul(g,1.3),4,cu*1.2+u*3,.3,1,sd);
   a=dir(az+lean*.4,ym-hg*.12);m=dir(az+lean*.7,(ym+y1)/2);b=dir(az+lean,y1);
   put(AUR,a[0],a[1],a[2],m[0],m[1],m[2],b[0],b[1],b[2],wd,v,mul(v,1.3),4,cu*1.2+u*3+.6,.3,1,sd+.004)}}
 skyM.sync();aurM.sync()}
hang(new THREE.Mesh(new THREE.SphereGeometry(6000,48,24),plainMat(COMMON,
 `out vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);}`,
 `in vec3 vD;void main(){vec3 d=normalize(vD);d.y*=uMirror;vec3 c;
  if(uUnder>.5)c=waterFog(d);else c=skyCol(d,uTime);
  float w=smoothstep(0.,.25,uWash*1.25-textureLod(tNoise,d.xz*.3+d.y*.2,0.).g);oCol=vec4(wash(c,w),1.);}`,{depthTest:false,depthWrite:false})),0);
const skyM=hang(strokeMesh(SKY,strokeMat(COMMON,['SKY'],{blend:true,depthTest:false,minPx:3}),6),1);
const aurM=hang(strokeMesh(AUR,strokeMat(COMMON,['SKY','AURORA'],{add:true,depthTest:false,minPx:3}),6),1.5);
const farM=hang(strokeMesh(FARL,strokeMat(COMMON,['WORLD','FAR'],{blend:true,depthTest:false,minPx:3}),4),2);
/* far islands: a few ranges on the horizon, hardly more than a breath of colour. Each world has its own. */
const FARU=[];   /* of each stroke: how far toward the sunny colour it lies, and how light its two pigments are */
function paintFar(){const R=mkRng(SEEDW*17+3),rr=(a,b)=>a+(b-a)*R();FARL.n=FARU.length=0;
 /* far ranges: rows of broad strokes that run along the skyline, the crest first and the foot in the haze last */
 for(let q=0;q<5;q++){const g={az:SUNAZ+rr(-2.9,2.9),wd:rr(.3,.8),d:rr(1700,3200),h:rr(110,240)},n=Math.max(5,Math.round(g.wd*24));
  const hf=f=>f<=0||f>=1?0:g.h*Math.pow(Math.sin(Math.PI*f),.7)*(.45+.8*fbm((g.az+(f-.5)*g.wd)*9+g.d,3,3));
  let da=SUNAZ-g.az;da-=Math.round(da/TAU)*TAU;const sg=da<0?1:-1;
  for(const lv of[.9,.62,.34,.1])for(let i=0;i<n;i++){const f0=(i+R()*.7-.4)/n,f1=f0+rr(1.3,2.1)/n,fm=(f0+f1)/2,h0=hf(f0),h1=hf(f1),hm=hf(fm);if(hm<6)continue;
   const P=(f,y)=>{const az=g.az+(f-.5)*g.wd;return[Math.sin(az)*g.d,SEA-3+y,-Math.cos(az)*g.d]},k=lv>.2?lv:lv*.3,a=P(f0,h0*k),m=P(fm,hm*k+(lv>.2?hm*.04*(R()-.5):0)),b=P(f1,h1*k);
   const sunny=clamp(.5+sg*(h1-h0)/(g.h*.5),0,1),k1=(.82+.2*lv)*(1+(R()-.5)*.12),k2=(.82+.2*lv)*(1+(R()-.5)*.2),c=mix3(LIGHT.far[0],LIGHT.far[1],sunny*.6);
   const i0=put(FARL,a[0],a[1],a[2],m[0],m[1],m[2],b[0],b[1],b[2],hm*.4+g.h*.07,mul(c,k1),mul(c,k2),0,1.6+R()*2,.4,1,R());if(i0>=0){more(FARL,i0,0,0,.8+.1*R(),0);FARU.push([sunny*.6,k1,k2])}}}
 farM.sync()}
function relitFar(){FARU.forEach(([s,k1,k2],i)=>{const c=mix3(LIGHT.far[0],LIGHT.far[1],s);for(let e=0;e<3;e++){FARL.a[i*NF+12+e]=c[e]*k1;FARL.a[i*NF+16+e]=c[e]*k2}});farM.sync()}

/* ---------- the land ----------
   Three sizes of stroke. The broad ones cover the whole world in one layer. The middle ones belong to a region
   and are painted as the regions come into use; the fine ones only where the eye is close. Every stroke keeps
   its place, so a region can be painted again in place: the old colour stays until the brush passes over it. */
const GLV=[{n:6,len:[9,16],wk:[.3,.45],dry:.25,v:.14,lift:.3},{n:14,len:[3.2,6.5],wk:[.22,.4],dry:.5,v:.22,lift:.2},{n:24,len:[1.2,2.6],wk:[.24,.42],dry:.6,v:.28,lift:.14}];
const N0=GLV[0].n**2,N1=GLV[1].n**2,N2=GLV[2].n**2,G0=layer(NR*N0);G0.n=NR*N0;
const groundMat=[strokeMat(COMMON,['WORLD','GROUND','REPAINT'],{blend:true,minPx:2}),
 strokeMat(COMMON,['WORLD','GROUND','REPAINT','LOD'],{blend:true,minPx:2,uniforms:{uLod:{value:new THREE.Vector2(100,135)}}}),
 strokeMat(COMMON,['WORLD','GROUND','REPAINT','LOD'],{blend:true,minPx:2,uniforms:{uLod:{value:new THREE.Vector2(46,62)}}})];
const g0M=hang(strokeMesh(G0,groundMat[0],4),4);
const reg=[];for(let k=0;k<NR;k++)reg.push({k,cx:rcx(k),cz:rcz(k),cy:0,rad:30,hsum:0,sig:new Float32Array(8),l1:null,l2:null,pl:null,pdirty:false,d:0,vis:true,visM:true});
function coprime(n){let s=Math.round(n*.618);const g=(a,b)=>b?g(b,a%b):a;while(g(s,n)!==1)s++;return s}
/* which way the sand of the sea bed runs: in long ripples that wander, one way over a wide stretch */
const bedRun=(x,z)=>vn((x+NOX)*.012,(z+NOZ)*.012)*TAU;
function buildGround(k,lv,L,base,fresh,time){
 const g=GLV[lv],N=g.n*g.n,R=mkRng(k*131+lv*7+SEEDW*3),rr=(a,b)=>a+(b-a)*R(),x0=(k%RG)*RS-WS/2,z0=(k/RG|0)*RS-WS/2,cs=RS/g.n,a=L.a,step=coprime(N);
 const sa=Math.random()*TAU,sx=Math.cos(sa),sz=Math.sin(sa),keep=L.n;
 for(let q=0;q<N;q++){const idx=(q*step)%N,x=x0+((idx%g.n)+R())*cs,z=z0+((idx/g.n|0)+R())*cs,len=rr(g.len[0],g.len[1]),wk=rr(g.wk[0],g.wk[1]),h=H(x,z),n=nrm(x,z),e=h-SEA,steep=1-n[1];
  /* rock runs down the fall line, sand runs along the water, the rest goes every way */
  let dx=n[0],dz=n[2];const gl=Math.hypot(dx,dz)||1;dx/=gl;dz/=gl;
  const bed=e<-1.1,run=bed?bedRun(x,z):0,ang=bed&&steep<.3?run+(R()-.5)*.8:Math.atan2(dz,dx)+(steep>.2||e>34?(R()-.5)*.6:Math.abs(e)<3?Math.PI/2+(R()-.5)*.3:steep>.08?Math.PI/2+(R()-.5)*1.1:(R()-.5)*TAU);dx=Math.cos(ang);dz=Math.sin(ang);
  const hl=len/2,bow=(R()-.5)*len*.16,lift=g.lift+len*.012,v1=(1+(R()-.5)*g.v)*(bed?1+.13*Math.sin((z*Math.cos(run)-x*Math.sin(run))*.9+n[0]*9):1),v2=1+(R()-.5)*g.v*1.8,t1=(R()-.5)*g.v*.6,kk=lv?rr(.9,1.12):1;
  const al=groundAlb(x,z,h,n[1]),c=lit(al,n,shadeAt(x,z),h,kk),o=(base+q)*NF,had=fresh<2&&a[o+3]>0,or=a[o+12],og=a[o+13],ob=a[o+14];
  const ax=x-dx*hl,az=z-dz*hl,bx=x+dx*hl,bz=z+dz*hl,mx=x-dz*bow,mz=z+dx*bow;
  L.n=base+q;const i=put(L,ax,H(ax,az)+lift,az,mx,H(mx,mz)+lift,mz,bx,H(bx,bz)+lift,bz,len*wk,[c[0]*v1*(1+t1),c[1]*v1,c[2]*v1*(1-t1)],[c[0]*v2*(1+t1),c[1]*v2,c[2]*v2*(1-t1)],0,
   fresh?(fresh>1?T0+(lv?2.6:1.1)+Math.random()*2.6:time+Math.random()*1.2):time+((x-x0)*sx+(z-z0)*sz+42)/84*3.2+Math.random()*.8,g.dry,1,R());
  lie(L,i,n);unlit(L,i,al,kk*v1*(1+t1),kk*v1,kk*v1*(1-t1),v2/v1,h);if(had){a[o+28]=or;a[o+29]=og;a[o+30]=ob;a[o+31]=1}}
 L.n=Math.max(keep,base+N)}
/* under the strokes: the ground as flat tone, so no gap between strokes is ever bare. Its colour changes as the strokes'
   does: each point keeps the colour it had (terWas) and goes over to the new one from terEase[0] on, at the rate terEase[1] */
/* round the map it goes on over the sea bed, in EDGE rings further and further out */
const RIM=[3,7,12,18,26,36,50,70,100,150,230,360],EDGE=RIM.length,TG=HN+2*EDGE,gridAt=i=>i<EDGE?-HALF-RIM[EDGE-1-i]:i>=EDGE+HN?HALF+RIM[i-EDGE-HN]:(i-EDGE)*WS/(HN-1)-HALF;
const terPos=new Float32Array(TG*TG*3),terCol=new Float32Array(TG*TG*3),terWas=new Float32Array(TG*TG*3),terEase=new Float32Array(TG*TG*2),terGeo=new THREE.BufferGeometry(),vertsOf=[];
for(let i=0;i<TG*TG;i++){terEase[i*2]=-1e6;terEase[i*2+1]=1}
{const idx=new Uint32Array((TG-1)*(TG-1)*6);let q=0;for(let j=0;j<TG-1;j++)for(let i=0;i<TG-1;i++){const a=j*TG+i;idx[q++]=a;idx[q++]=a+TG;idx[q++]=a+1;idx[q++]=a+1;idx[q++]=a+TG;idx[q++]=a+TG+1}
 terGeo.setAttribute('position',new THREE.BufferAttribute(terPos,3));terGeo.setAttribute('color',new THREE.BufferAttribute(terCol,3));terGeo.setIndex(new THREE.BufferAttribute(idx,1));
 terGeo.setAttribute('was',new THREE.BufferAttribute(terWas,3));terGeo.setAttribute('ease',new THREE.BufferAttribute(terEase,2));
 for(let k=0;k<NR;k++)vertsOf.push([]);const c=WS/(HN-1);
 for(let j=0;j<HN;j++)for(let i=0;i<HN;i++){const x=i*c-WS/2,z=j*c-WS/2,k=clamp(Math.floor((z+WS/2)/RS),0,RG-1)*RG+clamp(Math.floor((x+WS/2)/RS),0,RG-1);vertsOf[k].push(j*HN+i)}
 hang(new THREE.Mesh(terGeo,plainMat(COMMON,
  `in vec3 color;in vec3 was;in vec2 ease;out vec3 vC;out vec3 vW;void main(){vC=mix(was,color,smoothstep(0.,1.,(uTime-ease.x)*ease.y));vec3 p=position;if(max(abs(p.x),abs(p.z))<WS*.5+.01)p.y=groundH(p.xz);vW=p;p.y=uSea+(p.y-uSea)*uMirror;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  `uniform vec4 uRing;in vec3 vC;in vec3 vW;void main(){if(uMirror<0.&&vW.y<uSea)discard;vec3 c=vC*(.82+.36*texture(tNoise,vW.xz*.021).r);
   vec4 fx=texture(tFx,vW.xz/WS+.5);c=mix(c,vec3(.014,.011,.012),fx.r*.92)+vec3(2.8,.72,.1)*fx.g*fx.g+uRing.w*exp(-sq((length(vW.xz-uRing.xy)-uRing.z)/5.))*vec3(1.6,1.2,.7);
   c=hazed(c*(1.-.55*min(uDust,1.)),vW);
   float w=smoothstep(0.,.25,uWash*1.25-texture(tNoise,vW.xz*.0031).g);oCol=vec4(wash(c,w),1.);}`,{polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:2})),3)}
/* part of one of its attributes goes to the card: all of it is 1.5 MB. Many parts at once go as one */
function toneSend(A,from,n){const r=A.updateRanges;if(r.length>60){A.clearUpdateRanges();from=0;n=A.array.length}A.addUpdateRange(from,n);A.needsUpdate=true}
/* the tone of point q, which is at (x,z). What it is without any light is kept (toneU: its colour, the way the ground faces there, its height), so that toneRow can light a row of points again */
const toneU=new Float32Array(TG*TG*7);
function tone(q,x,z){const h=H(x,z),n=nrm(x,z),a=groundAlb(x,z,h,n[1]),u=q*7;for(let e=0;e<3;e++){toneU[u+e]=a[e]*.92;toneU[u+3+e]=n[e]}toneU[u+6]=h;toneLit(q,x,z)}
function toneLit(q,x,z){const u=q*7;lightOn(toneU[u+3],toneU[u+4],toneU[u+5],shadeAt(x,z),toneU[u+6]);for(let e=0;e<3;e++)terCol[q*3+e]=toneU[u+e]*LV[e]}
function toneRow(j){for(let i=0;i<TG;i++)toneLit(j*TG+i,gridAt(i),gridAt(j));toneSend(terGeo.attributes.color,j*TG*3,TG*3)}
/* the points of the map itself take their height from the texture of heights (groundH); these are the ones past it */
function terrainShape(){bedLevel();
 for(let j=0;j<TG;j++)for(let i=0;i<TG;i++){const o=(j*TG+i)*3,ii=i-EDGE,jj=j-EDGE,x=gridAt(i),z=gridAt(j);
  terPos[o]=x;terPos[o+2]=z;if(!(ii>=0&&jj>=0&&ii<HN&&jj<HN)){terPos[o+1]=bedH(x,z);tone(j*TG+i,x,z)}}
 terGeo.attributes.position.needsUpdate=true;toneSend(terGeo.attributes.color,0,terCol.length)}
/* a region's flat tone, going over to it in sec seconds from the colour that shows now (0: at once) */
function terrainColour(k,time,sec){const c=WS/(HN-1),A=terGeo.attributes;let at=0,run=0;   /* run: how many points of this row came before */
 for(const v of vertsOf[k]){const i=v%HN,j=v/HN|0,q=(j+EDGE)*TG+i+EDGE,o=q*3,e=q*2;
  if(sec>0){let t=clamp((time-terEase[e])*terEase[e+1],0,1);t=t*t*(3-2*t);for(let n=0;n<3;n++)terWas[o+n]+=(terCol[o+n]-terWas[o+n])*t;terEase[e]=time;terEase[e+1]=1/sec}
  else{terEase[e]=-1e6;terEase[e+1]=1}
  tone(q,i*c-WS/2,j*c-WS/2);
  if(v+1>=HN*HN||vertsOf[k][at+1]!==v+1){toneSend(A.color,(q-run)*3,run*3+3);toneSend(A.was,(q-run)*3,run*3+3);toneSend(A.ease,(q-run)*2,run*2+2);run=0}else run++;at++}}
function regionShape(r){let s=0,lo=1e9,hi=-1e9;for(const v of vertsOf[r.k]){const h=GR.h[v];s+=h;if(h<lo)lo=h;if(h>hi)hi=h}r.lo=lo;r.hi=hi;r.cy=(lo+hi)/2;r.rad=26+(hi-lo)/2+16;return s}
function regionSig(r,out){const o=r.k*4,e=S.rElev[r.k]-SEA,T=S.Tg+7*r.cz/240-.38*Math.max(e,0);out[0]=veg[o];out[1]=veg[o+1];out[2]=veg[o+2];out[3]=veg[o+3];out[4]=r.hi>SEA?1-smooth(-6,-1.5,T):0;out[5]=r.lo<SEA+1&&r.hi>SEA-1?SEA:0;
 let h=0,w=0;for(const v of vertsOf[r.k]){h+=clamp(GR.h[v]-S.W.sea0,-5,9);w+=RAWV.h[v]}out[6]=h/vertsOf[r.k].length;out[7]=w/vertsOf[r.k].length}   /* how high it lies and how much of it is new rock */
const SG=new Float32Array(8);
function staleness(r){regionSig(r,SG);const s=r.sig,a=Math.max(SG[3],s[3]);return(Math.abs(SG[0]-s[0])+Math.abs(SG[1]-s[1])+Math.abs(SG[2]-s[2]))*a*4+Math.abs(SG[3]-s[3])*1.6+Math.abs(SG[4]-s[4])*2+Math.abs(SG[5]-s[5])*.5+Math.abs(SG[6]-s[6])*.7+Math.abs(SG[7]-s[7])*1.4}
/* paint one region: fresh 2 at the start of a world (a bare canvas), 1 when its ground changed shape (quickly, in any order),
   0 to work it over in place (a slow pass across it). In 1 and 0 a stroke keeps its old colour until the brush comes to it. */
function paintRegion(r,fresh,time){r.due=false;   /* whatever painted it, a repaint that waited for it is done */
 buildGround(r.k,0,G0,r.k*N0,fresh,time);g0M.sync(r.k*N0,N0);
 if(r.l1&&r.l1.ok){buildGround(r.k,1,r.l1.L,0,fresh,time);r.l1.M.sync()}
 if(r.l2){buildGround(r.k,2,r.l2.L,0,fresh,time);r.l2.M.sync()}
 terrainColour(r.k,time,fresh>1?0:fresh?2:4.4);regionSig(r,r.sig)}
function fineLayer(r,lv,time){const L=layer(lv===1?N1:N2);buildGround(r.k,lv,L,0,time-T0<7?2:1,time);const M=hang(strokeMesh(L,groundMat[lv],4),4+lv*.1);return{L,M,ok:true}}

/* the sea bed past the map, in broad strokes as far as one can see there under water. Laid in once for a world, and drawn only for an eye under water near the edge */
const RIMG=layer(3400),rimM=hang(strokeMesh(RIMG,groundMat[0],4),3.9);
function paintRim(){const R=mkRng(SEEDW*7+9),rr=(a,b)=>a+(b-a)*R(),cs=8,w=HALF+88;RIMG.n=0;
 for(let j=-w;j<w;j+=cs)for(let i=-w;i<w;i+=cs){const x=i+R()*cs,z=j+R()*cs;if(Math.abs(x)<HALF-2&&Math.abs(z)<HALF-2)continue;
  const n=nrm(x,z),h=H(x,z),al=groundAlb(x,z,h,n[1]),kk=rr(.9,1.12),c=lit(al,n,shadeAt(x,z),h,kk),a=bedRun(x,z)+(R()-.5)*.7,len=rr(9,17)/2,dx=Math.cos(a)*len,dz=Math.sin(a)*len,v=rr(.9,1.1),q=put(RIMG,x-dx,H(x-dx,z-dz)+.35,z-dz,x,H(x,z)+.35,z,x+dx,H(x+dx,z+dz)+.35,z+dz,len*rr(.5,.8),c,mul(c,v),0,T0+1.1+R()*2.6,.25,1,R());if(q>=0){lie(RIMG,q,n);unlit(RIMG,q,al,kk,kk,kk,v,h)}}
 rimM.sync()}
/* ---------- the water ----------
   The sea is a sheet that takes the mirror image; flecks lie on it in four rings of growing size that repeat
   round the eye, each fleck with a piece of the mirror image of its own. */
const seaM=hang(new THREE.Mesh(new THREE.PlaneGeometry(30000,30000).rotateX(-Math.PI/2),(()=>{const m=plainMat(COMMON,
 `out vec3 vW;void main(){vW=vec3(position.x,uSea,position.z);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
 `uniform sampler2D tRefl;in vec3 vW;void main(){vec2 s=gl_FragCoord.xy/uRes;vec3 vd=normalize(vW-cameraPosition);
  float depth=uSea-groundH(vW.xz);vec4 nz=texture(tNoise,vW.xz*.013+vec2(uTime*.003,0.));
  /* from below: a bright ceiling, which runs out softly along the shore as the surface does from above */
  if(uUnder>.5){float g=.2+.5*smoothstep(.3,.75,nz.r*.55+texture(tNoise,vW.xz*.05-vec2(0.,uTime*.006)).g*.45),a=smoothstep(0.,.1,depth);
   oCol=vec4(hazed(ceiling(vd,g),vW)*a,a);return;}
  float F=mix(.34,1.,pow(1.-clamp(-vd.y,0.,1.),4.))*(1.-.45*shoal(depth));   /* over the shallows the eye sees through to the sand */
  vec3 c=mix(waterBody(depth)*.7,textureLod(tRefl,s,3.).rgb,F)*.94;float a=1.-(1.-F)*exp(-max(depth,0.)*mix(.21,.11,shoal(depth)))*.92;
  /* surf: broken touches of pale paint where the water thins out, sliding in and out with a slow swell */
  vec4 nf=texture(tNoise,vW.xz*.06+vec2(uTime*.002,0.));
  float lap=.5+.5*sin(uTime*.45+vW.x*.21+vW.z*.17+nz.r*5.),reach=.1+.22*lap+(nz.g-.5)*.3;
  float foam=smoothstep(reach+.2,reach-.05,depth)*smoothstep(.44,.64,nf.r*.65+nf.b*.35);
  vec3 pale=vec3(.84,.6,.42)*uTint*(1.-.5*min(uDust,1.));c=mix(c,pale*(.85+.3*nf.g),foam*.5);a=max(a,foam*.6);
  float ice=depth>0.?iceAt(vW.xz):0.;c=mix(c,pale*(.8+.3*nz.b),ice);a=max(a,ice);
  /* the water's edge follows the height of the ground and runs out softly, so it never shows where two surfaces cut each other */
  a*=smoothstep(0.,.1,depth);
  c=hazed(c,vW);float w=smoothstep(0.,.25,uWash*1.25-texture(tNoise,vW.xz*.0031).g);oCol=vec4(wash(c,w)*a,a);}`,
 {depthWrite:false});m.blending=THREE.CustomBlending;m.blendSrc=THREE.OneFactor;m.blendDst=THREE.OneMinusSrcAlphaFactor;m.blendSrcAlpha=THREE.OneFactor;m.blendDstAlpha=THREE.OneMinusSrcAlphaFactor;return m})()),5);
const WATER=layer(14000);
{const R=mkRng(5),rr=(a,b)=>a+(b-a)*R();
 for(const[T,near,far,n,l0,l1]of[[100,.01,48,4000,1.2,3.4],[400,36,190,4200,4.5,13],[1600,150,760,3200,17,50],[6400,600,3050,2400,70,200]])for(let i=0;i<n;i++){
  const len=rr(l0,l1),o=put(WATER,(R()-.5)*T,(R()-.5)*T,len,(R()-.5)*.1,(R()-.5)*.22,0,T,near,far,len*rr(.09,.2),[0,0,0],[0,0,0],R()<.7?2:0,3.4+R()*3.2,rr(.3,.7),1,R());
  WATER.a[o+4]=(R()-.5)*.1;WATER.a[o+5]=(R()-.5)*.22;WATER.a[o+8]=T;WATER.a[o+9]=near;WATER.a[o+10]=far}}
/* for an eye in the water: the far water, a shell of broad strokes round it that everything far off goes over into, and beams of light */
const DEEPS=layer(1100);{const R=mkRng(21),rr=(a,b)=>a+(b-a)*R();for(let i=0;i<1100;i++){const y=(R()-.5)*1.5*R()+.04,az=R()*TAU,c=Math.sqrt(Math.max(1-y*y,0)),d=[Math.sin(az)*c,y,-Math.cos(az)*c],f=norm(cross(d,[0,1,0])),j=(R()-.5)*.5,up=cross(f,d),t=norm(add(mul(f,Math.cos(j)),mul(up,Math.sin(j)))),len=rr(.1,.26),p0=mad(d,t,-len/2),pm=mad(d,up,(R()-.5)*len*.2),p2=mad(d,t,len/2);
 put(DEEPS,p0[0],p0[1],p0[2],pm[0],pm[1],pm[2],p2[0],p2[1],p2[2],len*rr(.22,.36),[1,1,1],[1,1,1],0,0,rr(.4,.75),.85,R())}}
const deepM=hang(strokeMesh(DEEPS,strokeMat(COMMON,['SKY','DEEP'],{blend:true,minPx:3}),6),6.5);
const BEAMS=layer(46);{const R=mkRng(9);for(let i=0;i<46;i++)put(BEAMS,(R()-.5)*86,(R()-.5)*86,86,0,0,0,0,0,0,.9+3.2*R()*R(),[1,1,1],[1,1,1],4,0,.3,.2+.16*R(),R());for(let i=0;i<46;i++){BEAMS.a[i*NF+4]=13+R()*17}}
const beamM=hang(strokeMesh(BEAMS,strokeMat(COMMON,['BEAM'],{add:true,minPx:2}),8),8.7);
const waterM=hang(strokeMesh(WATER,strokeMat(COMMON,['WATER'],{blend:true,minPx:2}),4),6);

/* =====================================================================
   LIFE
   ===================================================================== */
const VENTL=[.16,.075,.035],VROCK=[.2,.16,.15],VRUST=[.36,.2,.11],VSULPH=[.5,.43,.2],WHITE=[.95,.95,.92],DARK=[.08,.08,.1],BARK=[.15,.095,.075],ASHBARK=[.46,.43,.38],ASH=[.2,.19,.2],ATOMS=[[.5,.84,.91],[.95,.76,.3],[.94,.47,.42],[.73,.89,.78]],ACCENT=[1,.82,.48],WARM=[1,.59,.27];
/* How a lineage looks comes from what it is, not from what it is called: its steps (s.inn), its form genes (s.b, the list is in sim.js)
   and the six loose numbers of s.v. c1..cl are its colours as the interface shows them, a1..aL the same as pigments. F is the form the
   brush works from, dot its colour in a list. sess: it stands rooted in a place (plantRegion). Otherwise mv says how it moves (0 a speck adrift, 1 drifting,
   2 swimming, 3 on the sea bed, 4 on land, 5 in the air), how fast, and how long it is: mv[2] and mv[3] times its size more. */
const VC=new Map();
/* how the animals Earth knows move: [way (4 on land), speed, length at the least, length it gains with its size] */
const MOVE={centipede:[4,.9,.4,1.4],spider:[4,1.1,.25,.9],termite:[4,0,1,1.2],frog:[4,1.1,.5,1.2],newt:[4,.6,.6,1.6],snake:[4,.8,.9,3.2],tortoise:[4,.25,.9,2.2],croc:[4,.45,1.6,4.2],runner:[4,1.9,1,3.6],armour:[4,.45,1.2,4],antelope:[4,1.6,.8,2.6],climber:[4,.6,.8,1.4],
 shark:[2,2.4,1,3.6],octopus:[3,.35,.7,1.8],turtle:[2,.7,.9,2.2],seascorp:[3,.6,.8,2.6],plesio:[2,1.3,1.6,4],seal:[4,.2,1.1,2.2],cucumber:[3,.1,.7,1.6],wader:[4,.35,.9,1.6]};
/* a place of its own: 1 the crowns of the trees, 2 the land along the water, 3 the beach, 4 the shallows at the water's edge. And how high it flies: 1 low over the ground and the water, 2 high up */
const ZONE={climber:1,croc:2,seal:3,wader:4},FLY={dragonfly:1,bee:1,raptor:2};
/* ---------- the quiet world: one palette ----------
   All that grows on a world has one green, and a neighbour of it that its lineages lie between; what blooms has the world's one colour
   or cream. What lives on the rot is russet, the rooted animals of the sea the pale reds of coral, what swims silver. From the world's
   number and a generator of the painter's own. */
const FOLI=[[92,.4,.33],[108,.33,.35],[128,.36,.31],[150,.3,.32],[76,.44,.37]],BLOOM=[[46,.3,.86],[6,.66,.56],[268,.36,.68],[48,.74,.6],[338,.46,.72],[208,.42,.7]],
 COATS=[[[.23,.18,.14],[.38,.32,.25]],[[.13,.12,.11],[.26,.2,.16]],[[.29,.22,.15],[.16,.13,.11]]];
const FISH=[[[.09,.12,.16],[.3,.36,.42]],[[.6,.64,.66],[.86,.88,.88]],[[.8,.4,.14],[.9,.84,.74]]];let CP=null;
function calmPal(){if(CP&&CP.sd===SEEDW)return CP;const r=mkRng(((SEEDW*2654435761)>>>0)+29),f=FOLI[r()*FOLI.length|0],b=BLOOM[1+(r()*(BLOOM.length-1)|0)];
 CP={sd:SEEDW,h0:f[0],h1:f[0]+(r()<.5?-20:22),s:f[1],l:f[2],b,wind:r()*TAU,g1:mul(hsl(f[0]+10,f[1]*1.3,f[2]+.06),.6),gL:mul(hsl(f[0]+4,f[1]*1.35,f[2]+.2),.62),
  bird:r()<.6?[.82,.82,.8]:[.07,.07,.09],soar:[.13,.1,.08],coat:COATS[r()*COATS.length|0],fish:FISH[r()*FISH.length|0],pod:[.1,.12,.15],podL:[.34,.38,.42]};CP.coatD=CP.coat.map(c=>mul(c,.5));CP.coatL=CP.coat.map(c=>mul(c,1.35));return CP}
function calmCol(s,v){const P=calmPal(),g=s.guild,land=!!(s.inn&I.LAND),t=s.v[6],u=s.v[7],w=(s.id*.618)%1;let h,sa,l,b=w<.3?BLOOM[0]:P.b;
 if(!v.sess){h=200+24*t;sa=.2;l=.5+.14*u}
 else if(g>=2){h=[14,30,345][s.id%3];sa=.34;l=.5;b=BLOOM[0]}
 else if(g===0){h=26+10*t;sa=.3;l=.3}
 else{h=lerp(P.h0,P.h1,t)+(land?0:38);sa=P.s*(.85+.3*u)*(land?1:.8);l=P.l*(.9+.2*w)*(land?1:.85)}
 v.a1=mul(hsl(h,sa,l),.55);v.aL=mul(hsl(h-10,sa*.9,Math.min(.8,l+.17)),.55);v.aD=mul(hsl(h+16,sa*.8,l*.58),.7);v.aA=mul(hsl(b[0],b[1],b[2]),.9)}
export function vis(s){let v=VC.get(s.id);if(v&&v.kind===s.kind)return v;const h=hueOf(s),own=grows(s)?GROW:null,i=s.inn,b=s.b,g=s.guild,multi=!!(i&I.MULTI),plant=g<2&&!(i&I.MOTILE),sk=!!(i&I.SKEL),nuc=!!(i&I.NUC);
 const F={plan:multi?b[0]:0,n:b[1],legs:(i&I.LIMBS)?b[2]:0,pat:multi?[0,1,2,3,4,5][(s.v[6]*97|0)%6]:0,cover:(i&I.SHELL)||b[3]===5?b[3]:0,tail:b[4],head:(i&I.SENSE)?b[5]||1:0,crest:b[6],wing:(i&I.FLIGHT)?((i&I.GAS)?4:b[7]||1):0,
  air:!!(i&I.FLIGHT),gas:!!(i&I.GAS),land:!!(i&I.LAND),mind:!!(i&I.MIND),glow:!!(i&I.GLOW),skel:sk,warm:!!(i&I.WARM),green:g<2},F0=Object.assign({},F,{crest:F.crest===4?4:0});
 let mv=null,L=1;const sess=multi&&plant&&!(i&I.FLIGHT)||multi&&g>=2&&!(i&I.MOTILE);
 if(!sess){
  if(!multi)mv=[0,g>=2?(nuc?.6:.5):.3,nuc?(g>=2?.42:.36):(g>=2?.24:.2),0];
  else if(MOVE[s.kind]&&!F.mind)mv=MOVE[s.kind];
  else if(F.air)mv=F.plan===3||!sk?[5,4.5,.5,1.6]:[5,6,.8,3];
  else if(s.kind==='titan')mv=[4,1,4,4.5];
  else if(s.kind==='lookout')mv=[4,0,1,1.2];
  else if(F.land)mv=!F.legs?[4,.35,.6,1.5]:F.plan===1?[4,.9,1.1,4]:sk?[4,F.warm?1.6:1.2,1,F.warm?5:6]:[4,1.1,.5,2.2];
  else if(g<2)mv=[2,1.2,.6,2.2];
  else if(!F.head)mv=F.plan===1||F.plan===4?[1,.45,.6,2.4]:[3,.5,.8,2];
  else if(F.plan===1)mv=s.kind==='nautilus'?[2,.8,.8,2.4]:s.kind==='featherstar'?[3,.25,.8,2]:F.cover?[3,.4,.7,1.8]:[2,2.4,.9,3.4];
  else if(F.plan===3)mv=F.cover?[3,.6,.7,2.4]:[2,1.6,.6,2];
  else if(F.plan===4)mv=[2,1,.9,3];
  else if(s.kind==='seahorse')mv=[2,.5,.5,1.6];
  else if(s.kind==='gardeneel')mv=[3,0,1,3];
  else if(s.kind==='ray')mv=[2,1.5,1.4,4];
  else if(s.kind==='flatfish')mv=[3,.4,.9,2.6];
  else mv=sk?[2,2.2,.5,2.5]:F.cover?[3,.6,.7,2.4]:[2,1.6,.7,3];
  L=(mv[2]+s.size*mv[3])*(multi?lerp(.45,1,smooth(.36,.64,s.size)):1); /* the small are small indeed */
  if(multi&&F.air&&!F.gas&&!F.mind&&s.size<.72)L=.45+s.size*1.05;   /* what flies on wings is a swarm of small ones or a few large ones */
  /* the giants of the sea and of the sky */
  if(s.kind==='whale')L=Math.max(L,4.5+s.size*6);
  if(s.kind==='termite')L=1.5+s.size*1.2;
  if(s.kind==='pterosaur')L=2.4+s.size*2.6;if(s.kind==='raptor')L=1.7+s.size*1.5;   /* what soars is large, and few */   /* a mound is as large as a walker, so there are few of them */
  if(F.mind)mv=[mv[0],mv[1]*.75,mv[2],mv[3]]}
 /* a mind of the land that has a spine and two or four legs stands up on two of them */
 const up=F.mind&&!!mv&&mv[0]===4&&sk&&F.plan===2&&F.legs>0&&F.legs<3;if(up)L=1.25+s.size*1.1;
 /* how strong and how light its colours are is its own too (the last two of its loose numbers), so that two lineages of one hue still differ */
 const st=multi?s.v[7]:.6,li=multi?s.v[6]:.5,sA=own?lerp(own.s[0],own.s[1],st):plant?lerp(.3,.62,st):lerp(.28,.8,st),lA=own?lerp(own.l[0],own.l[1],li):plant?lerp(.33,.52,li):lerp(.34,.7,li);
 v={kind:s.kind,F,F0,c1:hsl(h,sA,lA),c2:hsl(bloomOf(s),.72,.6),c3:hsl(h+14,sA*.8,lA*.6),cl:hsl(h-8,sA*.92,Math.min(.82,lA+(plant?.2:.14))),sess,mv,L,up,dot:`hsl(${Math.round((h%360+360)%360)} ${Math.round(clamp(sA*115,24,70))}% 56%)`,pl:plant&&!sess&&multi,vent:g===0&&!(i&I.ROT)};v.crowd=multi&&!!mv&&mv[0]>0&&!F.mind&&!(F.gas&&F.air)&&L<(F.air?1.45:1.6);   /* small animals live in crowds (schools and swarms) */
 v.still=s.kind==='gardeneel'||s.kind==='lookout'||s.kind==='termite';   /* it lives in a hole and does not go about */
 v.zone=ZONE[s.kind]||0;v.fly=FLY[s.kind]||0;if(v.zone)v.crowd=false;   /* it keeps to a place of its own: the crowns, the shore */
 v.nd=mv&&mv[0]<3?Math.max(1.3,.9+.6*v.L):1.3;
 const k=plant?.55:.62;v.a1=mul(v.c1,k);v.aL=mul(v.cl,k);v.aD=mul(v.c3,plant?.7:.8);v.aA=mul(v.c2,.9);if(CALM)calmCol(s,v);VC.set(s.id,v);return v}

/* ---------- plants and other things that stay put ----------
   Each region has fixed places; a place holds whichever species its random number falls on. A plant is a
   handful of gestures, always the same ones for the same place and species, so a region can be rebuilt
   at any time without anything jumping. */
const SHAT=[.02,.5,1],SLOTS=14,NS=NR*SLOTS,slotX=new Float32Array(NS),slotZ=new Float32Array(NS),slotY=new Float32Array(NS),slotA=new Float32Array(NS),slotB=new Float32Array(NS),slotT=new Float32Array(NS),slotD=new Float32Array(NS),slotH=new Float32Array(NS),slotS=new Array(NS).fill(null),slotG=new Float32Array(NS),slotR=new Float32Array(NS);   /* G: since when it gives way to the eye (giveWay), R: when it came back */
const SHADE=layer(NS);SHADE.n=NS;
const shadeM=hang(strokeMesh(SHADE,strokeMat(COMMON,['WORLD','MORTAL'],{blend:true,minPx:2}),4),4.5),shadeLen=new Float32Array(NS);
/* the shadow at place i lies as long as the sun is low */
function shadeLay(i){const a=SHADE.a,o=i*NF,x=slotX[i],z=slotZ[i],l=shadeLen[i]*SHK;for(let e=0;e<3;e++){const k=l*SHAT[e],ax=x-SUNH[0]*k,az=z-SUNH[2]*k,q=o+e*4;a[q]=ax;a[q+1]=H(ax,az)+.4;a[q+2]=az}}
/* how near the eye a mark of a plant comes before it goes, against what moves (1): a still leaf may be large in the picture, as long as one does not see through it */
const LENSP=.4;
const lifeMat=strokeMat(COMMON,['WORLD','MORTAL','SUBMERGE','LENS '+LENSP]),FIXED=layer(640),fixedM=hang(strokeMesh(FIXED,lifeMat),7);
function slotGround(){for(let i=0;i<NS;i++)slotY[i]=H(slotX[i],slotZ[i])}
/* nothing roots on the upper cone of a volcano: none within .3 of its radius (the crater is .15), thinning in to there from .62 */
function initSlots(){for(let i=0;i<NS;i++){const k=i/SLOTS|0;slotX[i]=clamp(rcx(k)+(hr(i,1)-.5)*RS,-236,236);slotZ[i]=clamp(rcz(k)+(hr(i,2)-.5)*RS,-236,236);
  /* the quiet world: what grows stands together. A region has two groves, and six in seven of its places lie in one of them, close enough for the crowns to touch */
  if(CALM&&hr(i,5)<.86){const g=k*2+(hr(i,6)<.5?0:1),gx=rcx(k)+(hr(g,8)-.5)*RS*.66,gz=rcz(k)+(hr(g,9)-.5)*RS*.66;
   slotX[i]=clamp(clamp(gx+(hr(i,1)+hr(i,7)-1)*6.5,rcx(k)-RS/2,rcx(k)+RS/2),-236,236);slotZ[i]=clamp(clamp(gz+(hr(i,2)+hr(i,10)-1)*6.5,rcz(k)-RS/2,rcz(k)+RS/2),-236,236)}
  let grow=1;for(const v of S.W.volc)grow=Math.min(grow,smooth(.3,.62,Math.hypot(slotX[i]-v.x,slotZ[i]-v.z)/v.R));
  slotA[i]=grow>0?hr(i,3)/grow:2;slotB[i]=hr(i,4);slotS[i]=null;slotT[i]=0;slotD[i]=0;slotH[i]=0;slotG[i]=0;slotR[i]=0}
 slotGround();SHADE.a.fill(0);shadeM.sync()}
let PL=null,PB=0,PN=0,PD=0,pr=Math.random;
/* a flat-topped crown: while PWY is set, what a plant puts above that height is pressed down and spread out round (PWX,PWZ) */
let PWY=1e9,PWX=0,PWZ=0;const flat=p=>p[1]>PWY?[PWX+(p[0]-PWX)*1.55,PWY+(p[1]-PWY)*.42,PWZ+(p[2]-PWZ)*1.55]:p;
const q=(a,b)=>a+(b-a)*pr(),vary=(c,a)=>{const k=1+(pr()-.5)*a,h=(pr()-.5)*a*.6;return[c[0]*k*(1+h),c[1]*k,c[2]*k*(1-h)]};
function PS(p0,pm,p2,w,c1,c2,shape,dry,s0,s2,trans,glow){if(PWY<1e8){p0=flat(p0);pm=flat(pm);p2=flat(p2)}room(PL,1);const i=put(PL,p0[0],p0[1],p0[2],pm[0],pm[1],pm[2],p2[0],p2[1],p2[2],w,c1,c2,shape,PB+(PN++)*.03,dry,1,pr());more(PL,i,s0,s2,trans,glow);PL.a[i+28]=PD;return i}
const curveAt=(a,m,b,t)=>{const s=1-t,k=[0,1,2].map(i=>2*m[i]-.5*(a[i]+b[i]));return[a[0]*s*s+k[0]*2*s*t+b[0]*t*t,a[1]*s*s+k[1]*2*s*t+b[1]*t*t,a[2]*s*s+k[2]*2*s*t+b[2]*t*t]};
let BK=BARK;   /* the bark of the plant being drawn (plant): each lineage has its own */
function trunk(base,mid,top,w,sway,sv){const dk=lit(BK,[-SUNH[0],.1,-SUNH[2]],sv,mid[1]);
 PS(base,mid,top,w,vary(dk,.15),vary(dk,.3),1,.3,0,sway,0,0);
 const o=k=>[SUNH[0]*w*k,0,SUNH[2]*w*k],br=lit([.5,.26,.12],SUN,sv,mid[1],1.1);
 PS(add(base,o(.3)),add(mid,o(.26)),add(top,o(.1)),w*.3,br,mul(br,1.25),1,.7,0,sway,0,0)}
/* a parasol tree: a leaning trunk under flat tiers of ribs */
function parasol(x,y,z,h,v,bloom){const s=h/10.5,lx=q(-.18,.18)*h,lz=q(-.18,.18)*h,top=[x+lx,y+h,z+lz],mid=[x+lx*.5+q(-.1,.1)*h,y+h*.5,z+lz*.5+q(-.1,.1)*h],sw=h*.016,sv=sunVis(top[0],top[1],top[2]);
 trunk([x,y-.3,z],mid,top,s*q(.7,1),sw,sv);
 const r0=s*q(4,6.2),a0=pr()*TAU;
 for(let k=0;k<3;k++){const f=k/2,cy=lerp(.6,1.02,f),c=[lerp(x,top[0],cy)+q(-.4,.4)*s,y+h*cy,lerp(z,top[2],cy)+q(-.4,.4)*s],r=r0*(1-f*.5),nR=6+Math.floor(pr()*3),vv=sv*(.6+.4*f),pal=k===1?v.aL:v.a1;
  for(let i=0;i<nR;i++){const a=a0+i/nR*TAU+q(-.25,.25),d=[Math.cos(a),0,Math.sin(a)],rl=r*q(.75,1.15),n=norm([d[0]*.55,.8,d[2]*.55]);
   const p0=mad(c,d,rl*.06),p2=add(mad(c,d,rl),[0,-rl*q(.14,.3),0]),pm=add(mad(c,d,rl*.55),[0,rl*.1,0]),col=lit(pal,n,vv,c[1]);
   PS(p0,pm,p2,rl*q(.4,.58),vary(col,.2),vary(col,.4),2,.45,sw*cy,sw*cy*1.5,.55,0);
   if(dot(d,SUNH)>.15&&pr()<.5){const hi=lit(mix3(pal,[.6,.42,.1],.45),SUN,vv,c[1],1.15);PS(add(p0,[0,.12*s,0]),add(pm,[0,.2*s,0]),add(p2,[0,.14*s,0]),rl*.17,hi,mul(hi,1.3),2,.75,sw*cy,sw*cy*1.5,.8,0)}
   if(bloom&&pr()<.4){const b=lit(v.aA,[0,1,0],vv,c[1],1.2),e=.2*s+.12;PS(add(p2,[0,-e+.1,0]),add(p2,[e*.2,.1,0]),add(p2,[0,e+.1,0]),e*2,b,mul(b,1.3),3,.2,sw*cy*1.5,sw*cy*1.5,.4,0)}}}
 return[h*2.3,s*3.4]}
/* a fan tree: a thin bowed trunk and a burst of drooping fronds; with no trunk it is a ground fern */
function fan(x,y,z,h,ln,v,ground,bloom){const s=ln/5,lx=q(-.3,.3)*h,lz=q(-.3,.3)*h,top=[x+lx,y+h,z+lz],sw=ground?.06*s:h*.02;
 const sv=sunVis(top[0],top[1]+.3,top[2]);if(!ground)trunk([x,y-.3,z],[x+lx*.25,y+h*.5,z+lz*.25],top,s*q(.42,.6),sw,sv);
 const nF=ground?6+Math.floor(pr()*3):9+Math.floor(pr()*4),a0=pr()*TAU;
 for(let i=0;i<nF;i++){const a=a0+i/nF*TAU+q(-.2,.2),e=q(.15,1.15),d=[Math.cos(a),0,Math.sin(a)],l=ln*q(.7,1.15),n=norm([d[0]*.5,.85,d[2]*.5]);
  const pm=add(mad(top,d,l*.5*Math.cos(e)),[0,l*(.5*Math.sin(e)+.08),0]),p2=add(mad(top,d,l*(.55+.4*Math.cos(e))),[0,l*(.55*Math.sin(e)-q(.3,.75)),0]),col=lit(i&1?v.aL:v.a1,n,sv,top[1]);
  PS(top,pm,p2,l*q(.15,.23),vary(col,.2),vary(col,.45),2,.5,sw,sw*1.8,.75,0);
  if(dot(d,SUNH)>0&&pr()<.5){const hi=lit(mix3(v.a1,[.62,.45,.1],.5),SUN,sv,top[1],1.2);PS(add(top,[0,.1*s,0]),add(pm,[0,.14*s,0]),add(p2,[0,.1*s,0]),l*.06,hi,mul(hi,1.3),2,.7,sw,sw*1.8,.9,0)}}
 if(bloom){const b=lit(v.aA,[0,1,0],sv,top[1],1.2),e=.3*s;PS(add(top,[0,-e,0]),add(top,[e*.2,0,0]),add(top,[0,e,0]),e*2,b,mul(b,1.3),3,.2,sw,sw,.4,0)}
 return ground?null:[h*2.2,s*2.6]}
/* a spire: dark flames climbing round an axis */
function spire(x,y,z,h,v){const s=h/12,r0=h*.13,n=11+Math.floor(pr()*4),a0=pr()*TAU,sv=sunVis(x,y+h*.6,z),sw=h*.012;
 for(let i=0;i<n;i++){const f=i/n,a=a0+i*2.4,rad=r0*Math.pow(Math.sin(Math.PI*Math.min(f*.85+.12,1)),.7),d=[Math.cos(a),0,Math.sin(a)],nn=norm([d[0],.3,d[2]]);
  const p0=[x+d[0]*rad*.15,y+h*f*.86-.3,z+d[2]*rad*.15],p2=[x+d[0]*rad*.35,y+h*(f*.86+.3),z+d[2]*rad*.35],pm=[x+d[0]*rad,y+h*(f*.86+.13),z+d[2]*rad],col=lit(i%3?v.aD:v.a1,nn,sv,y+h*.5);
  PS(p0,pm,p2,rad*1.25+.25*s,vary(col,.2),vary(col,.4),1,.4,sw*f,sw*(f+.3),.25,0)}
 return[h*2.3,s*2.6]}
/* The habits below serve both the trees and the low growth of a kind: at a few units high they come out as shrubs. Each returns what its
   shadow needs (length, width) when it is tall enough to throw one. */
/* a pillar: bare columns that stand together like organ pipes; the tallest may have arms that turn up */
function pillar(x,y,z,h,v,s,bloom){const n=h>3?2+Math.floor(pr()*3):3,sv=sunVis(x,y+h*.6,z),sw=h*.004,arms=s.v[1]>.5;
 for(let i=0;i<n;i++){const hh=h*(i?q(.4,.8):1),bx=x+(i?q(-.16,.16)*h:0),bz=z+(i?q(-.16,.16)*h:0),w=h*.085*q(.8,1.15)+.12,by=i?H(bx,bz):y;
  const dk=lit(mix3(v.aD,v.a1,.75),[-SUNH[0]*.2,.5,-SUNH[2]*.2],sv,by+hh*.5,1.3),li=lit(v.aL,SUN,sv,by+hh*.5,1.1),tp=[bx+q(-.03,.03)*h,by+hh,bz+q(-.03,.03)*h];
  PS([bx,by-.5-hh*.1,bz],[bx,by+hh*.45,bz],tp,w,vary(dk,.15),vary(dk,.3),0,.35,0,sw,0,0);
  PS([bx+SUNH[0]*w*.28,by-.2,bz+SUNH[2]*w*.28],[bx+SUNH[0]*w*.3,by+hh*.5,bz+SUNH[2]*w*.3],[tp[0]+SUNH[0]*w*.2,tp[1],tp[2]+SUNH[2]*w*.2],w*.36,li,mul(li,1.25),1,.6,0,sw,0,0);
  if(arms&&!i&&h>3)for(let j=0;j<2;j++){const a=pr()*TAU,d=[Math.cos(a),0,Math.sin(a)],ay=by+hh*q(.35,.6),r=h*.14;PS([bx,ay,bz],[bx+d[0]*r,ay+r*.1,bz+d[2]*r],[bx+d[0]*r*1.05,ay+hh*.28,bz+d[2]*r*1.05],w*.7,vary(dk,.2),vary(li,.3),0,.4,0,sw,0,0)}
  if(s.v[4]>.6)for(let j=0;j<3;j++){const yy=by+hh*q(.2,.9),a=pr()*TAU;PS([bx,yy,bz],[bx+Math.cos(a)*w*.5,yy+.05,bz+Math.sin(a)*w*.5],[bx+Math.cos(a)*w*1.1,yy+.1,bz+Math.sin(a)*w*1.1],.06+w*.1,li,li,1,.5,0,0,0,0)}
  if(bloom&&pr()<.7){const b=lit(v.aA,[0,1,0],sv,tp[1],1.25),e=w*.6+.1;PS(add(tp,[0,-e*.3,0]),add(tp,[e*.2,e*.3,0]),add(tp,[0,e,0]),e*2,b,mul(b,1.3),3,.2,sw,sw,.4,0)}}
 return h>3?[h*1.9,h*.2+1]:null}
/* a cap on a stalk: a toadstool the size of a tree, its rim hanging, dark underneath. pale: one that lives on rot, with no green in it */
function capT(x,y,z,h,v,s,bloom,pale){const sv=sunVis(x,y+h,z),lx=q(-.1,.1)*h,lz=q(-.1,.1)*h,top=[x+lx,y+h,z+lz],r=h*q(.3,.48)+.3,sw=h*.01,tiers=h>3&&s.b[1]>1?2:1,lamp=pale&&(s.inn&I.GLOW);
 const st=lit(pale?mix3(WHITE,v.aL,.35):v.aD,[-SUNH[0]*.3,.3,-SUNH[2]*.3],sv,y+h*.5,pale?.7:1);
 PS([x,y-.3,z],[x+lx*.4,y+h*.5,z+lz*.4],top,h*.05+.12,vary(st,.15),vary(st,.3),0,.35,0,sw,0,0);
 for(let t=0;t<tiers;t++){const c=[top[0],top[1]-t*h*.3,top[2]],rr=r*(t?.6:1),pk=s.v[0]>.5?.5+.5*s.v[1]:.16,a0=pr()*TAU,n=h>3?6:4,un=lit(v.aD,[0,-1,0],sv*.4,c[1],.8);
  for(let i=0;i<n;i++){const a=a0+i*TAU/n+q(-.2,.2),d=[Math.cos(a),0,Math.sin(a)],col=lit(i&1?v.a1:s.v[3]>.6&&i===2?v.aA:v.aL,norm([d[0]*.5,.85,d[2]*.5]),sv,c[1]);
   PS(add(c,[0,rr*pk,0]),add(mad(c,d,rr*.55),[0,rr*(pk*.6+.02),0]),add(mad(c,d,rr),[0,-rr*.16,0]),rr*.85,vary(col,.2),vary(col,.4),2,.4,sw,sw*1.3,.3,0);
   if(h>3&&i%2===0)PS(add(mad(c,d,rr*.3),[0,-rr*.05,0]),add(mad(c,d,rr*.6),[0,-rr*.1,0]),add(mad(c,d,rr*.92),[0,-rr*.22,0]),rr*.3,un,un,2,.4,sw,sw*1.3,0,0);
   if((bloom||pale&&s.v[3]>.5)&&pr()<.5){const b=lamp?mul(v.c2,1.3):lit(v.aA,[0,1,0],sv,c[1],1.2),e=add(mad(c,d,rr*q(.5,.95)),[0,-rr*.25,0]);PS(e,add(e,[.02,-rr*.12,0]),add(e,[0,-rr*.3,0]),.1+rr*.07,b,mul(b,1.3),3,.3,sw,sw*2,.4,lamp?1:0)}}}
 return h>3?[h*2.2,r*1.3]:null}
/* a fan: ribs spread in one flat plane from the head of a short trunk, turned another way from tree to tree. sea: a sea fan, on a stalk */
function fanT(x,y,z,h,v,s,bloom,sea){const a=pr()*TAU,d=[Math.cos(a),0,Math.sin(a)],nn=[-d[2],.25,d[0]],sv=sunVis(x,y+h*.7,z),tk=h*.3,base=[x,y+tk,z],n=h>3?8:5,sw=h*(sea?.03:.012);
 if(!sea)trunk([x,y-.3,z],[x,y+tk*.5,z],base,h*.045+.1,sw*.3,sv);else{const st=lit(v.aD,[0,.5,.8],sv,y+tk*.5);PS([x,y-.1,z],[x,y+tk*.5,z],base,.12+h*.02,st,mul(st,1.2),1,.3,0,sw*.3,.2,0)}
 for(let i=0;i<n;i++){const t=(i/(n-1)-.5)*2.3+q(-.08,.08),l=(h-tk)*q(.8,1.08),ex=Math.sin(t)*l,ey=Math.cos(t)*l,col=lit(i&1?v.aL:v.a1,nn,sv,base[1]+ey*.6),tip=[base[0]+d[0]*ex,base[1]+ey,base[2]+d[2]*ex];
  PS(base,[base[0]+d[0]*ex*.5+nn[0]*l*.05,base[1]+ey*.55,base[2]+d[2]*ex*.5+nn[2]*l*.05],tip,l*.17+.06,vary(col,.2),vary(col,.4),2,.45,sw*.3,sw*1.6,.8,0);
  if(bloom&&pr()<.5){const b=lit(v.aA,[0,1,0],sv,tip[1],1.2),e=.12+h*.02;PS(add(tip,[0,-e,0]),add(tip,[e*.2,0,0]),add(tip,[0,e,0]),e*2,b,mul(b,1.3),3,.2,sw*1.6,sw*1.6,.4,0)}}
 /* the arcs that tie the ribs together */
 if(h>2)for(const f of[.5,.82]){const l=(h-tk)*f,p=t=>[base[0]+d[0]*Math.sin(t)*l,base[1]+Math.cos(t)*l,base[2]+d[2]*Math.sin(t)*l],col=lit(v.aD,nn,sv,base[1]+l*.7);PS(p(-1.05),p(0),p(1.05),.08+h*.012,col,mul(col,1.2),0,.6,sw*f,sw*f,.5,0)}
 return!sea&&h>3?[h*2,h*.25+1]:null}
/* a globe: a ball of leaf dabs, lit on the side of the sun, on a short trunk or sitting on the ground */
function globeT(x,y,z,h,v,s,bloom){
 /* one in two of these lineages carries its leaves in balls that stand apart, on arms of their own */
 if(s.v[2]>.5){const n=h>3?4+Math.floor(pr()*3):3,sv=sunVis(x,y+h*.8,z),sw=h*.012,a0=pr()*TAU,tp=[x+q(-.05,.05)*h,y+h*.55,z+q(-.05,.05)*h];
  if(h>3)trunk([x,y-.3,z],[(x+tp[0])/2+q(-.04,.04)*h,y+h*.3,(z+tp[2])/2],tp,h*.045+.1,sw*.5,sv);
  for(let i=0;i<n;i++){const a=a0+i*2.4,e=(i+.5)/n,rd=h*(.12+.22*(1-e)),c=[tp[0]+Math.cos(a)*rd,y+h*(.42+.55*e),tp[2]+Math.sin(a)*rd],r=h*(.1+.06*pr())+.12,st=lit(v.aD,[0,.5,.8],sv,c[1]);
   PS([x+(tp[0]-x)*.8,y+h*(.25+.28*e),z+(tp[2]-z)*.8],[(x+c[0])/2,c[1]-r,(z+c[2])/2],c,.08+h*.014,st,st,1,.3,sw*.4,sw,0,0);
   for(let j=0;j<(h>3?3:2);j++){const d=norm([q(-1,1),q(-.4,1),q(-1,1)]),p=mad(c,d,r*.45),rr=r*q(.65,.85),col=lit((i+j)%3?v.a1:j?v.aA:v.aL,norm(add(d,[0,.5,0])),sv,p[1]);PS(add(p,[0,-rr,0]),add(p,[rr*.15,0,0]),add(p,[0,rr,0]),rr*2,vary(col,.2),vary(col,.4),3,.4,sw,sw,.5,0)}
   if(bloom&&pr()<.6){const b=lit(v.aA,[0,1,0],sv,c[1],1.2),e2=r*.3+.06;PS(add(c,[0,r-e2,0]),add(c,[e2*.2,r,0]),add(c,[0,r+e2,0]),e2*2,b,mul(b,1.3),3,.2,sw,sw,.4,0)}}
  return h>3?[h*2,h*.3]:null}
 const tk=h>3?h*q(.3,.5):h*.15,r=(h-tk)*.5+.2,c=[x+q(-.06,.06)*h,y+tk+r,z+q(-.06,.06)*h],sv=sunVis(c[0],c[1]+r,c[2]),sw=h*.012,n=h>3?9:5;
 if(h>3)trunk([x,y-.3,z],[(x+c[0])/2,y+tk*.55,(z+c[2])/2],[c[0],y+tk+r*.3,c[2]],h*.05+.12,sw*.5,sv);
 for(let i=0;i<n;i++){const a=pr()*TAU,e=q(-.5,1),ce=Math.sqrt(Math.max(0,1-e*e)),d=[Math.cos(a)*ce,e,Math.sin(a)*ce],p=mad(c,d,r*q(.45,.8)),rr=r*q(.42,.62),col=lit(i%3?v.a1:v.aL,norm(add(d,[0,.4,0])),sv,p[1]);
  PS(add(p,[0,-rr,0]),add(p,[rr*.15,0,0]),add(p,[0,rr,0]),rr*2,vary(col,.2),vary(col,.4),3,.4,sw,sw,.5,0);
  if(bloom&&pr()<.45){const b=lit(v.aA,[0,1,0],sv,p[1],1.2),e2=rr*.25+.06,pb=mad(p,d,rr*.6);PS(add(pb,[0,-e2,0]),add(pb,[e2*.2,0,0]),add(pb,[0,e2,0]),e2*2,b,mul(b,1.3),3,.2,sw,sw,.4,0)}}
 return h>3?[h*2,r*1.5]:null}
/* a vine: at full height a mast wound round with its own stems, curtains of them hanging from its head; low, a creeper that runs over the ground */
function vineT(x,y,z,h,v,s,bloom){const sv=sunVis(x,y+h*.8,z),sw=h*.012;
 if(h<=3){for(let i=0;i<3;i++){const a=pr()*TAU,l=h*q(.9,1.7),c=Math.cos(a),sn=Math.sin(a),bd=q(-.3,.3)*l,p0=[x,y+.06,z],pm=[x+c*l*.5-sn*bd,0,z+sn*l*.5+c*bd],p2=[x+c*l,0,z+sn*l],st=lit(v.aD,UPN,sv,y,1.15);pm[1]=H(pm[0],pm[2])+.14;p2[1]=H(p2[0],p2[2])+.06;
   PS(p0,pm,p2,.08+h*.02,st,mul(st,1.25),1,.4,0,0,0,0);
   for(let j=0;j<3;j++){const p=curveAt(p0,pm,p2,q(.2,1)),lx=p[0]+q(-.12,.12),lz=p[2]+q(-.12,.12),ly=H(lx,lz)+.12,e=.18+h*.07,col=lit(j&1?v.aL:v.a1,UPN,sv,ly,q(.9,1.15)),b2=pr()*TAU;
    PS([lx-Math.cos(b2)*e,ly,lz-Math.sin(b2)*e],[lx,ly+e*.4,lz],[lx+Math.cos(b2)*e,ly,lz+Math.sin(b2)*e],e*1.2,vary(col,.2),vary(col,.4),2,.4,0,.02,.6,0);
    if(bloom&&!j){const b=lit(v.aA,UPN,sv,ly,1.2);PS([lx,ly+.05,lz],[lx+.03,ly+e*.5,lz],[lx,ly+e,lz],e*1.1,b,mul(b,1.3),3,.2,.02,.02,.4,0)}}}
  return null}
 const lx=q(-.16,.16)*h,lz=q(-.16,.16)*h,top=[x+lx,y+h,z+lz],mid=[x+lx*.4+q(-.07,.07)*h,y+h*.5,z+lz*.4+q(-.07,.07)*h],r=h*q(.2,.3),n=8+Math.floor(pr()*4),a0=pr()*TAU;
 trunk([x,y-.3,z],mid,top,h*.03+.12,sw,sv);
 for(let i=0;i<2;i++){const st=lit(i?v.a1:v.aD,[SUNH[0]*.4,.5,SUNH[2]*.4],sv,y+h*.5),o=(i?1:-1)*(h*.03+.15);PS([x+o,y,z-o],[mid[0]-o*1.4,mid[1],mid[2]+o*1.4],[top[0]+o*.5,top[1]-h*.06,top[2]-o*.5],.1+h*.012,st,mul(st,1.25),1,.4,0,sw,.3,0)}
 for(let i=0;i<3;i++){const a=a0+i*2.1+q(-.3,.3),d=[Math.cos(a),0,Math.sin(a)],col=lit(i&1?v.aL:v.a1,[d[0]*.4,.8,d[2]*.4],sv,top[1]);
  PS(add(top,[0,-h*.07,0]),add(mad(top,d,r*.55),[0,h*.05,0]),add(mad(top,d,r*1.1),[0,-h*.06,0]),h*.07+.25,vary(col,.2),vary(col,.4),2,.45,sw,sw*1.5,.55,0)}
 for(let i=0;i<n;i++){const a=a0+i*TAU/n+q(-.3,.3),rr=r*q(.25,1.1),d=[Math.cos(a),0,Math.sin(a)],p0=add(mad(top,d,rr),[0,-h*q(.02,.1),0]),l=h*q(.3,.66),col=lit(i&1?v.aL:v.a1,[d[0]*.6,.5,d[2]*.6],sv,p0[1]-l*.5),e=[p0[0]+q(-.03,.03)*h,p0[1]-l,p0[2]+q(-.03,.03)*h];
  PS(p0,[(p0[0]+e[0])/2+q(-.03,.03)*h,p0[1]-l*.5,(p0[2]+e[2])/2],e,.11+h*.012,vary(col,.2),vary(col,.4),1,.45,sw,sw*5,.6,0);
  if(bloom&&pr()<.4){const b=lit(v.aA,[0,1,0],sv,e[1],1.2),k=.14+h*.02;PS(add(e,[0,-k,0]),add(e,[k*.2,0,0]),add(e,[0,k,0]),k*2,b,mul(b,1.3),3,.2,sw*5,sw*5,.4,0)}}
 return[h*2,r*1.8]}
/* ribbed and fat: at full height a column with ribs down its length, spines on them and an arm or two that turn up; low, a barrel */
function ribT(x,y,z,h,v,s,bloom){const tall=h>3,sv=sunVis(x,y+h*.6,z),sx=SUNH[0],sz=SUNH[2];
 const body=(a,m,b,w)=>{const d=lit(mix3(v.aD,v.a1,.8),[-sx*.3,.45,-sz*.3],sv,m[1],1.25),l=lit(v.aL,SUN,sv,m[1],1.1);PS(a,m,b,w,vary(d,.15),vary(d,.3),0,.35,0,0,0,0);
  for(let j=-1;j<2;j++){const o=[(sz*j*.3+sx*.15)*w,0,(-sx*j*.3+sz*.15)*w],c=j?mix3(d,l,.45):l;PS(add(a,o),add(m,o),add(b,[o[0]*.5,0,o[2]*.5]),w*.17,c,mul(c,1.2),1,.55,0,0,0,0)}
  for(let j=0;j<3;j++){const p=curveAt(a,m,b,q(.2,.95)),sd=pr()<.5?1:-1,o=[sz*sd*w*.5,0,-sx*sd*w*.5];PS(add(p,o),add(p,[o[0]*1.3,w*.1,o[2]*1.3]),add(p,[o[0]*1.8,w*.2+.05,o[2]*1.8]),.05+w*.05,l,l,1,.5,0,0,0,0)}};
 const bud=(p,e)=>{const b=lit(v.aA,[0,1,0],sv,p[1],1.25);PS(add(p,[0,-e*.4,0]),add(p,[e*.2,e*.2,0]),add(p,[0,e,0]),e*1.8,b,mul(b,1.3),3,.2,0,0,.4,0)};
 if(!tall){const r=h*q(.34,.46)+.18,tp=[x,y+r*1.5,z];body([x,y-.1,z],[x+q(-.03,.03),y+r*.75,z],tp,r*1.7);if(bloom||s.v[3]>.5)bud(tp,r*.24+.05);return null}
 const w=h*.1*q(.85,1.15)+.3,tp=[x+q(-.03,.03)*h,y+h,z+q(-.03,.03)*h];body([x,y-.4,z],[x,y+h*.5,z],tp,w);if(bloom)bud(tp,w*.45);
 for(let i=0,n=s.v[1]>.35?1+(pr()<.5?1:0):0;i<n;i++){const a=pr()*TAU,d=[Math.cos(a),0,Math.sin(a)],ay=y+h*q(.3,.5),r=w*.9+h*.08,e=[x+d[0]*r,ay+h*q(.25,.4),z+d[2]*r];body([x+d[0]*w*.3,ay,z+d[2]*w*.3],[x+d[0]*r*1.05,ay+h*.04,z+d[2]*r*1.05],e,w*.7);if(bloom&&pr()<.6)bud(e,w*.35)}
 return[h*1.9,w*1.6]}
/* one great leaf: at full height a stalk that carries a single leaf like a sail; low, one broad leaf held to the light. The blade lies in a plane of its own;
   the midrib and the veins face the eye, so that the leaf is never lost when it is seen edge on */
function sailT(x,y,z,h,v,s,bloom){const a=pr()*TAU,d=[Math.cos(a),0,Math.sin(a)],sv=sunVis(x,y+h*.7,z),tall=h>3,sw=h*.012,nn=norm([-d[2],.25,d[0]]);
 const tk=tall?h*q(.28,.4):h*.25,base=[x,y+tk,z],lean=h*q(.05,.2),tip=[x+d[0]*lean,y+h,z+d[2]*lean],L=h-tk,w=L*q(.42,.56),mid=[x+d[0]*lean*.3,y+tk+L*.5,z+d[2]*lean*.3];
 if(tall)trunk([x,y-.3,z],[x,y+tk*.5,z],base,h*.04+.12,sw*.3,sv);else{const st=lit(v.aD,[0,.5,.8],sv,y+tk*.5);PS([x,y-.05,z],[x,y+tk*.5,z],base,.1+h*.03,st,mul(st,1.25),1,.3,0,sw*.3,.2,0)}
 const ln=norm([nn[0]*.5,.7,nn[2]*.5]),col=lit(v.a1,ln,sv,mid[1],1.05),lt=lit(v.aL,ln,sv,mid[1],1.15),j=PS(base,mid,tip,w,vary(col,.15),vary(lt,.25),2,.4,sw*.3,sw*2,.75,0);lie(PL,j,nn);
 const rb=lit(mix3(v.aL,v.aA,.25),SUN,sv,mid[1],1.2);PS(base,mid,tip,.07+L*.022,rb,mul(rb,1.25),1,.6,sw*.3,sw*2,.4,0);
 for(let i=0;i<(tall?4:2);i++){const t=q(.2,.8),p=curveAt(base,mid,tip,t),sd=i&1?1:-1,e=[p[0]+d[0]*w*.42*sd,p[1]+L*.12,p[2]+d[2]*w*.42*sd],c=i&1?lt:lit(v.aD,nn,sv,p[1]);PS(p,[(p[0]+e[0])/2,(p[1]+e[1])/2+L*.02,(p[2]+e[2])/2],e,.06+L*.02,c,mul(c,1.2),1,.6,sw*t,sw*2*t,.5,0)}
 if(bloom){const b=lit(v.aA,[0,1,0],sv,base[1],1.2),e=.2+h*.03;PS(add(base,[0,-e*.2,0]),add(base,[e*.3,e*.5,0]),add(base,[0,e*1.3,0]),e*1.3,b,mul(b,1.3),3,.2,sw*.3,sw*.3,.4,0)}
 return tall?[h*2,w*.9]:null}
/* canes: a grove of thin jointed stems, each with a tuft of narrow leaves at its head; low, a clump of reeds with dark heads */
function caneT(x,y,z,h,v,s,bloom){const tall=h>3,sv=sunVis(x,y+h*.7,z),n=tall?4+Math.floor(pr()*3):4+Math.floor(pr()*2),sw=h*.02;
 for(let i=0;i<n;i++){const bx=x+(i?q(-.14,.14)*h+q(-.3,.3):0),bz=z+(i?q(-.14,.14)*h+q(-.3,.3):0),by=i?H(bx,bz):y,hh=h*(i?q(.6,1):1),a=pr()*TAU,ln=hh*q(.04,.16),tp=[bx+Math.cos(a)*ln,by+hh,bz+Math.sin(a)*ln],md=[bx+Math.cos(a)*ln*.3,by+hh*.55,bz+Math.sin(a)*ln*.3],
   st=lit(mix3(v.a1,v.aL,tall?.5:.15),[SUNH[0]*.5,.4,SUNH[2]*.5],sv,by+hh*.5,i&1?.9:1.1),w=tall?.1+h*.014:.08+h*.025;
  PS([bx,by-.2,bz],md,tp,w,vary(st,.15),vary(st,.3),tall?0:1,.4,0,sw,.2,0);
  if(tall){for(let j=1;j<3;j++){const p=curveAt([bx,by,bz],md,tp,j/3+q(-.05,.05)),dk=mul(st,.55);PS([p[0]-w*.6,p[1],p[2]],p,[p[0]+w*.6,p[1]+.02,p[2]],.07,dk,dk,0,.5,sw*j/3,sw*j/3,0,0)}
   for(let j=0;j<3;j++){const b2=a+q(-1.2,1.2)+j*2.1,l=h*q(.1,.2),c=lit(j&1?v.aL:v.a1,[Math.cos(b2)*.4,.8,Math.sin(b2)*.4],sv,tp[1]);PS(tp,[tp[0]+Math.cos(b2)*l*.6,tp[1]+l*.15,tp[2]+Math.sin(b2)*l*.6],[tp[0]+Math.cos(b2)*l,tp[1]-l*.45,tp[2]+Math.sin(b2)*l],l*.2+.06,vary(c,.2),vary(c,.4),2,.5,sw,sw*2,.75,0)}
   if(bloom&&pr()<.5){const b=lit(v.aA,[0,1,0],sv,tp[1],1.2);PS(tp,add(tp,[.05,h*.04,0]),add(tp,[.1,h*.09,0]),.12+h*.012,b,mul(b,1.3),1,.4,sw,sw*1.4,.5,0)}}
  else if(i<3){const hd=lit(bloom?v.aA:v.aD,UPN,sv,tp[1],bloom?1.1:.9);PS([tp[0],tp[1]-hh*.24,tp[2]],[tp[0],tp[1]-hh*.1,tp[2]],[tp[0],tp[1]+.02,tp[2]],.13+hh*.04,hd,mul(hd,1.2),0,.3,sw*.8,sw,.2,0)}}
 return tall?[h*2,h*.16+.6]:null}
/* the bloom of a herb at the head of its stem (tip), e large: a flower, a tassel that hangs, a fruit; petals that close and open (the stroke
   shader folds a stroke whose first sway is below zero); a head of fluff, pale and round, with a few seeds standing out of it */
const FLUFF=[.93,.9,.82];
function bloomAt(bl,tip,a,e,b,sv,sw){
 if(bl===2)PS(tip,add(tip,[Math.cos(a)*e,-e*.6,Math.sin(a)*e]),add(tip,[Math.cos(a)*e*1.3,-e*2.2,Math.sin(a)*e*1.3]),e*.7,b,mul(b,1.3),1,.3,sw,sw*1.4,.5,0);
 else if(bl===4)for(let k=0;k<4;k++){const a2=a+k*TAU/4,c=Math.cos(a2)*e,sn=Math.sin(a2)*e;PS(tip,add(tip,[c*.6,e*.3,sn*.6]),add(tip,[c*1.25,e*.12,sn*1.25]),e*.75,k&1?b:mul(b,.85),mul(b,1.3),2,.3,-1,sw,.5,0)}
 else if(bl===5){const p=lit(FLUFF,UPN,sv,tip[1],1.1);PS(add(tip,[0,-e*.9,0]),add(tip,[e*.2,0,0]),add(tip,[0,e*.9,0]),e*2.1,mul(p,.9),p,3,.6,sw,sw,.9,0);
  for(let k=0;k<3;k++){const a2=a+k*2.1,c=Math.cos(a2)*e,sn=Math.sin(a2)*e;PS(tip,add(tip,[c*.7,e*.5,sn*.7]),add(tip,[c*1.4,e*(.6+.3*k),sn*1.4]),.03+e*.12,p,p,1,.7,sw,sw*1.5,.8,0)}}
 else PS(add(tip,[0,-e,0]),add(tip,[e*.2,0,0]),add(tip,[0,e,0]),e*(bl===3?1.4:2.1),b,mul(b,1.3),3,.2,sw,sw,.5,0)}
/* old trees and young ones: most near their full height, some half grown */
const grown=()=>pr()<.3?.42+.35*pr():.75+.5*pr();
/* What stands rooted in a place, drawn from what it is: a thing of the vents, of the rot, an animal that has settled, or a plant, whose
   habit (s.b[0]) and size say which of the shapes above it takes. A few of a low kind stand together */
/* ---------- the quiet world: what grows on land ----------
   A tree is a mass of leaf and not a thing with parts: a trunk and a dozen broad touches that run into each other, dark below and inside,
   light where the sun is. Three outlines: a round crown, a tall narrow one, a flat one on a long stem. A shrub is the same, low. */
function calmTrunk(base,mid,top,w,sway,sv){const dk=lit([.17,.14,.12],[-SUNH[0],.1,-SUNH[2]],sv,mid[1]),li=lit([.34,.29,.24],SUN,sv,mid[1],1.05),o=[SUNH[0]*w*.45,0,SUNH[2]*w*.45];
 PS(base,mid,top,w*1.5,vary(dk,.12),vary(dk,.25),1,.3,0,sway,0,0);PS(add(base,o),add(mid,o),add(top,o),w*.6,li,vary(li,.2),1,.4,0,sway,0,0)}
function calmDab(p,rr,flat,col,sw){PS(add(p,[0,-rr*flat,0]),add(p,[rr*.15,0,0]),add(p,[0,rr*flat,0]),rr*2.3,vary(col,.15),vary(col,.3),3,.4,sw,sw,.5,0)}
function calmPlant(s,v,x,y,z){const sz=s.size,seed=!!(s.inn&I.SEED),tree=sz>(s.guild?.52:.5),bloomy=seed&&s.id%3===0;
 if(!tree){
  if(s.kind==='grass'||s.kind==='reed'||s.b[0]===12){/* tall grass: clumps of blades that bow with the wind */
   const sv=shadeAt(x,z),W=calmPal().wind;for(let i=0;i<3;i++){const bx=x+q(-1.5,1.5),bz=z+q(-1.5,1.5),by=H(bx,bz),h=.7+sz*2+pr()*.5;
    for(let k=0;k<6;k++){const a=W+q(-.8,.8),lean=q(.15,.55)*h,l=h*q(.7,1),col=lit(k&1?v.aL:v.a1,[Math.cos(a)*.3,.8,Math.sin(a)*.3],sv,by+1,q(.85,1.1));
     PS([bx+q(-.2,.2),by-.05,bz+q(-.2,.2)],[bx+Math.cos(a)*lean*.25,by+l*.65,bz+Math.sin(a)*lean*.25],[bx+Math.cos(a)*lean,by+l,bz+Math.sin(a)*lean],.1+h*.02,col,vary(col,.3),1,.35,0,h*.16,.7,0)}}
   return null}
  const hs=.9+sz*2.6,sv=sunVis(x,y+hs,z),c=[x,y+hs*.45,z],sw=.02;
  for(let i=0;i<5;i++){const a=pr()*TAU,e=q(-.1,1),ce=Math.sqrt(Math.max(0,1-e*e)),d=[Math.cos(a)*ce,e,Math.sin(a)*ce],p=[c[0]+d[0]*hs*.42,c[1]+d[1]*hs*.3,c[2]+d[2]*hs*.42],rr=hs*q(.28,.4);
   calmDab(p,rr,.7,lit(i<2?v.aD:i%2?v.a1:v.aL,norm(add(d,[0,.5,0])),sv,p[1]),sw)}
  if(bloomy)for(let i=0;i<4;i++){const a=pr()*TAU,e=q(.2,1),ce=Math.sqrt(1-e*e),p=[c[0]+Math.cos(a)*ce*hs*.6,c[1]+e*hs*.5,c[2]+Math.sin(a)*ce*hs*.6];calmDab(p,hs*.1+.05,1,lit(v.aA,[0,1,0],sv,p[1],1.15),sw)}
  return[hs*1.6,hs*.5]}
 const h=(4+sz*12)*grown(),fm=s.b[0]%3,sv=sunVis(x,y+h*.8,z),sw=h*.012,pig=(d,e,i)=>e<-.05?v.aD:dot(d,SUN)>.25||e>.6?(i&1?v.aL:v.a1):i%3?v.a1:v.aD;
 if(fm===1){/* tall and narrow */
  const r=h*.1+.3,n=8;calmTrunk([x,y-.3,z],[x,y+h*.2,z],[x,y+h*.45,z],h*.03+.1,sw*.3,sv);
  for(let i=0;i<n;i++){const t=(i+.5)/n,a=pr()*TAU,rad=r*(1-.55*t*t)*(t<.15?.75:1),d=[Math.cos(a),.3,Math.sin(a)],p=[x+d[0]*rad*.35,y+h*(.14+.84*t),z+d[2]*rad*.35];
   PS(add(p,[0,-h*.1,0]),add(p,[rad*.1,0,0]),add(p,[0,h*.1,0]),rad*2.1,vary(lit(pig(d,t-.3,i),norm(d),sv,p[1]),.15),vary(lit(pig(d,t-.3,i),norm(d),sv,p[1]),.3),3,.4,sw*(.5+t),sw*(.5+2*t),.5,0)}
  return[h*2,r*1.3]}
 if(fm===2){/* a flat crown on a long stem */
  const tk=h*q(.55,.68),R=h*.34+.6,cx=x+q(-.07,.07)*h,cz=z+q(-.07,.07)*h,n=8;calmTrunk([x,y-.3,z],[(x+cx)/2+q(-.03,.03)*h,y+tk*.55,(z+cz)/2],[cx,y+tk+R*.1,cz],h*.04+.12,sw*.5,sv);
  for(let i=0;i<n;i++){const a=i*2.4+pr(),rd=R*Math.sqrt((i+.5)/n)*.85,under=i<2,d=[Math.cos(a)*.5,under?-.6:.8,Math.sin(a)*.5],rr=R*q(.36,.5),p=[cx+Math.cos(a)*rd,y+tk+R*(under?.02:.2*q(.3,1)*(1-rd/R*.6)+.08),cz+Math.sin(a)*rd];
   calmDab(p,rr,.42,lit(pig(d,under?-1:.7,i),norm(d),sv,p[1]),sw)}
  if(bloomy)for(let i=0;i<5;i++){const a=pr()*TAU,rd=R*q(.2,.9),p=[cx+Math.cos(a)*rd,y+tk+R*.3,cz+Math.sin(a)*rd];calmDab(p,R*.1,.8,lit(v.aA,[0,1,0],sv,p[1],1.15),sw)}
  return[h*1.8,R*1.3]}
 /* a round crown */
 const tk=h*q(.3,.42),r=(h-tk)*.55,c=[x+q(-.05,.05)*h,y+tk+r*.85,z+q(-.05,.05)*h],n=12;calmTrunk([x,y-.3,z],[(x+c[0])/2,y+tk*.6,(z+c[2])/2],[c[0],y+tk+r*.5,c[2]],h*.045+.12,sw*.5,sv);
 for(let i=0;i<n;i++){const a=pr()*TAU,e=q(-.45,1),ce=Math.sqrt(Math.max(0,1-e*e)),d=[Math.cos(a)*ce,e,Math.sin(a)*ce],t=q(.4,.8),p=[c[0]+d[0]*r*1.15*t,c[1]+d[1]*r*.8*t,c[2]+d[2]*r*1.15*t],rr=r*q(.4,.6);
  calmDab(p,rr,.75,lit(pig(d,e,i),norm(add(d,[0,.4,0])),sv,p[1]),sw)}
  /* and small touches at the rim, so that the crown is leaf and not a ball */
 for(let i=0;i<7;i++){const a=pr()*TAU,e=q(-.2,1),ce=Math.sqrt(Math.max(0,1-e*e)),d=[Math.cos(a)*ce,e,Math.sin(a)*ce],p=[c[0]+d[0]*r*1.3,c[1]+d[1]*r*.92,c[2]+d[2]*r*1.3];calmDab(p,r*q(.16,.26),.8,lit(pig(d,e,i+1),norm(add(d,[0,.4,0])),sv,p[1]),sw*1.5)}
 if(bloomy)for(let i=0;i<6;i++){const a=pr()*TAU,e=q(0,1),ce=Math.sqrt(1-e*e),p=[c[0]+Math.cos(a)*ce*r*1.2,c[1]+e*r*.9,c[2]+Math.sin(a)*ce*r*1.2];calmDab(p,r*.14,.9,lit(v.aA,[0,1,0],sv,p[1],1.15),sw)}
 return[h*1.9,r*1.2]}
function plant(s,v,x,y,z,top){BK=mix3(s.v[4]>.66?ASHBARK:BARK,v.aD,.15+.5*s.v[3]);if(CALM&&(s.inn&I.LAND)&&(s.inn&I.VASC))return calmPlant(s,v,x,y,z);const g=s.v,sz=s.size,inn=s.inn,hb=s.b[0],seed=!!(inn&I.SEED),bl=seed?s.b[6]||1:0;
 if(s.guild===0&&!(inn&I.ROT)){for(let i=0;i<5;i++){const bx=x+q(-.8,.8),bz=z+q(-.8,.8),h=1+sz*2.5+pr(),lean=q(-.2,.2),wh=mad(lit(WHITE,[0,.7,.7],1,y+h*.5,.8),VENTL,1.6),tip=[bx+lean,y+h,bz+lean*.5];
   PS([bx,y-.1,bz],[bx+lean*.3,y+h*.5,bz],tip,.2,wh,mul(wh,1.25),1,.3,0,.08,.2,0);
   const c=mul(v.c2,.9);PS(add(tip,[0,-.12,0]),add(tip,[.03,.1,0]),add(tip,[0,.34,0]),.26,c,mul(c,1.4),3,.2,.08,.12,0,1)}return null}
 if(!(inn&I.LAND)){
  if(s.guild===0){/* a mould of the sea: pale threads with a knot at the end */
   const sv=sunVis(x,y+1,z);for(let i=0;i<4;i++){const bx=x+q(-.9,.9),bz=z+q(-.9,.9),h=.5+sz*1.6+pr()*.5,col=lit(mix3(WHITE,v.aL,.5),[0,.7,.5],sv,y+h,.8),tip=[bx+q(-.3,.3),y+h,bz+q(-.3,.3)];
    PS([bx,y-.1,bz],[bx+q(-.2,.2),y+h*.5,bz],tip,.09,col,col,1,.4,0,.1,.3,0);const k=lit(v.a1,[0,1,0],sv,y+h),e=.14+sz*.16;PS(add(tip,[0,-e,0]),add(tip,[e*.2,0,0]),add(tip,[0,e,0]),e*2,k,vary(k,.3),3,.3,.1,.1,.2,(inn&I.GLOW)?1:0)}return null}
  if(s.guild>=2){const F=v.F,sv=sunVis(x,y+1,z);
   if(inn&I.SHELL)reefHead([0,0,1,2,3][F.plan]||0,x,y-.05,z,.55+.5*sz,top,reefCols(s,v),sv);   /* a builder of reefs: a head like those it leaves behind (below) */
   else if(F.plan===1){/* a flower animal: a column and a ring of arms that wave */
    const h=.5+sz*1.4,r=.3+sz*.5,col=lit(v.a1,[SUNH[0]*.5,.6,SUNH[2]*.5],sv,y+h*.5),n=Math.min(9,F.n+2);PS([x,y-.1,z],[x,y+h*.5,z],[x,y+h,z],r*1.4,col,vary(col,.3),0,.3,0,.03,.2,0);
    for(let i=0;i<n;i++){const a=i*TAU/n+q(-.2,.2),d=[Math.cos(a),0,Math.sin(a)],l=r*q(1.2,2),tc=lit(i&1?v.aA:v.aL,[d[0]*.5,.7,d[2]*.5],sv,y+h,1.1);
     PS([x+d[0]*r*.4,y+h,z+d[2]*r*.4],[x+d[0]*r*.9,y+h+l*.6,z+d[2]*r*.9],[x+d[0]*(r+l*.5),y+h+l*.85,z+d[2]*(r+l*.5)],.1+r*.12,tc,mul(tc,1.3),1,.4,.02,l*.14,.5,(inn&I.GLOW)?1:0)}}
   else if(F.plan===3){/* a sea lily: a jointed stalk and a crown of feathers */
    const h=Math.min(1.2+sz*4,top),lx=q(-.15,.15)*h,lz=q(-.15,.15)*h,nj=3,sw=h*.05;let p=[x,y-.1,z];
    for(let i=1;i<=nj;i++){const t=i/nj,o=[x+lx*t,y+h*t,z+lz*t],col=lit(i&1?v.aD:v.a1,[0,.5,.8],sv,o[1]);PS(p,[(p[0]+o[0])/2,(p[1]+o[1])/2,(p[2]+o[2])/2],o,.14+h*.014,col,mul(col,1.2),0,.3,sw*(t-1/nj),sw*t,.2,0);p=o}
    for(let i=0;i<5;i++){const a=i*TAU/5+q(-.2,.2),d=[Math.cos(a),0,Math.sin(a)],l=h*q(.28,.42),col=lit(i&1?v.aA:v.aL,[d[0]*.5,.7,d[2]*.5],sv,p[1],1.1);PS(p,add(mad(p,d,l*.6),[0,l*.35,0]),add(mad(p,d,l*.75),[0,l,0]),l*.24,vary(col,.2),vary(col,.4),2,.45,sw,sw*1.7,.6,0)}}
   else{const n=2+(g[0]*3|0);for(let i=0;i<n;i++){const bx=x+q(-.7,.7),bz=z+q(-.7,.7),h=.8+sz*2+pr(),col=lit(i&1?v.aL:v.a1,[SUNH[0]*.5,.6,SUNH[2]*.5],sv,y+h*.5);
     PS([bx,y-.1,bz],[bx+q(-.1,.1),y+h*.5,bz],[bx+q(-.15,.15),y+h,bz],.55+sz*.3,col,vary(col,.35),0,.3,0,.03,.2,0);
     const dk=lit(v.aD,[0,1,0],sv,y+h,.7);PS([bx-.18,y+h,bz],[bx,y+h+.03,bz],[bx+.18,y+h,bz],.36,dk,dk,3,.2,.03,.03,0,0)}}
   return null}
  if(inn&I.GAS){const sy=SEA+.06,n=4+(g[0]*3|0),sv=shadeAt(x,z);
   if(s.kind==='pad'){/* floating pads: a few great round leaves flat on the water, each with a notch, a bud standing among them, a stalk going down */
    for(let i=0;i<3;i++){const cx=x+(i?q(-2.6,2.6):0),cz=z+(i?q(-2.6,2.6):0),r=q(1,1.7)*(1+sz*.8),a=pr()*TAU,ex=Math.cos(a)*r,ez=Math.sin(a)*r,col=lit(i&1?v.aL:v.a1,[0,1,0],sv,sy,q(.85,1.1)),dk=lit(v.aD,[0,1,0],sv,sy,.8);
     let j=PS([cx-ex,sy,cz-ez],[cx,sy+.03,cz],[cx+ex,sy,cz+ez],r*1.9,col,vary(col,.25),3,.3,.06,.06,0,0);lie(PL,j,[0,1,0]);
     j=PS([cx,sy+.02,cz],[cx+ez*.3,sy+.03,cz-ex*.3],[cx+ez*.95,sy+.02,cz-ex*.95],r*.16,dk,dk,1,.5,.06,.06,0,0);lie(PL,j,[0,1,0]);
     if(!i){const b=lit(v.aA,[0,1,0],sv,sy+.5,1.2),e=.3+.2*sz,bx=cx+ex*1.2,bz=cz+ez*1.2;PS([bx,sy,bz],[bx+.04,sy+e,bz],[bx,sy+e*2,bz],e*1.3,b,mul(b,1.3),3,.25,.06,.1,.5,0)}
     const rc=lit(v.aD,[0,.5,.5],1,sy-1);PS([cx,sy-.05,cz],[cx+q(-.3,.3),sy-1.2,cz],[cx+q(-.6,.6),sy-2.2-sz*3,cz+q(-.4,.4)],.1,rc,rc,1,.4,.06,.3,.3,0)}return null}
   /* a floating garden: pads lying on the water, floats that hold them up, roots hanging under them */
   for(let i=0;i<n;i++){const cx=x+q(-2.4,2.4),cz=z+q(-2.4,2.4),r=q(.7,1.4)*(1+sz),a=pr()*TAU,ex=Math.cos(a)*r,ez=Math.sin(a)*r,col=lit(i&1?v.aL:v.a1,[0,1,0],sv,sy,q(.85,1.1));
    const j=PS([cx-ex,sy,cz-ez],[cx,sy+.03,cz],[cx+ex,sy,cz+ez],r*1.3,col,vary(col,.3),3,.3,.1,.1,0,0);lie(PL,j,[0,1,0]);
    if(i<3){const c=lit(v.aL,SUN,sv,sy+.3,1.15),e=.4+.25*sz;PS([cx,sy+.02,cz],[cx+.03,sy+e*.5,cz],[cx,sy+e,cz],e,c,mul(c,1.3),3,.3,.1,.14,.8,0);
     if(bl){const b=lit(v.aA,[0,1,0],sv,sy+e,1.2);PS([cx+.2,sy+e*.6,cz],[cx+.22,sy+e*.8,cz],[cx+.2,sy+e,cz],.24,b,mul(b,1.3),3,.2,.1,.14,.4,0)}}
    const rc=lit(v.aD,[0,.5,.5],1,sy-1);PS([cx,sy-.05,cz],[cx+q(-.2,.2),sy-.9,cz],[cx+q(-.4,.4),sy-1.6-sz*2.5,cz+q(-.3,.3)],.12,rc,rc,1,.4,.1,.25,.3,0)}return null}
  if(hb===6){fanT(x,y,z,Math.min(1.5+sz*6,top),v,s,false,true);return null}
  if(sz>.5){const Hh=Math.min(4+sz*14,top*.92),sv=sunVis(x,y+Hh*.6,z),nS=2+(pr()<.5?1:0);
   for(let k=0;k<nS;k++){const bx=x+q(-.9,.9),bz=z+q(-.9,.9),lx=q(-.12,.12)*Hh,lz=q(-.12,.12)*Hh,base=[bx,y-.2,bz],tp=[bx+lx,y+Hh*q(.8,1),bz+lz],mid=[bx+lx*.2+q(-.07,.07)*Hh,y+Hh*.5,bz+lz*.2+q(-.07,.07)*Hh],sw=Hh*.05;
    const st=lit(v.aD,[0,.5,.8],sv,mid[1]);PS(base,mid,tp,.24+Hh*.012,st,mul(st,1.3),1,.3,0,sw,.3,0);
    for(let b=0;b<4;b++){const t=.25+.7*b/3+q(-.05,.05),p=curveAt(base,mid,tp,t),a=pr()*TAU,l=(1+Hh*.11)*q(.7,1.3),d=[Math.cos(a),0,Math.sin(a)],col=lit(b&1?v.a1:v.aL,[d[0]*.4,.8,d[2]*.4],sv,p[1]);
     /* the habit shows in what a stem carries: blades, bladders, discs */
     if(hb===4||hb===8){const e=l*.3;PS(add(p,[d[0]*e,-e,d[2]*e]),add(p,[d[0]*e*1.1,0,d[2]*e*1.1]),add(p,[d[0]*e,e,d[2]*e]),e*2,vary(col,.2),vary(col,.4),3,.4,sw*t,sw*t,.7,0)}
     else PS(p,add(mad(p,d,l*.5),[0,l*(hb===5?.05:.35),0]),add(mad(p,d,l),[0,l*(hb===5?0:.15),0]),l*(hb===5?.7:.42),vary(col,.2),vary(col,.4),2,.45,sw*t,sw*t*1.4,.6,0)}}return null}
  if(hb===9||hb===12){/* sea grass: a tuft of many narrow blades that lean one way with the water */
   const sv=sunVis(x,y+1,z),a0=pr()*TAU;for(let i=0;i<9;i++){const bx=x+q(-1.1,1.1),bz=z+q(-1.1,1.1),by=H(bx,bz),a=a0+q(-.5,.5),len=Math.min((1.4+sz*4)*q(.6,1.2),SEA-.5-by),lean=q(.2,.5)*len,col=lit(i%3?v.a1:v.aL,[0,.9,.3],sv,by+len*.5,q(.7,1.15));
    if(len>.3)PS([bx,by-.05,bz],[bx+Math.cos(a)*lean*.3,by+len*.6,bz+Math.sin(a)*lean*.3],[bx+Math.cos(a)*lean,by+len,bz+Math.sin(a)*lean],.1+len*.02,col,vary(col,.4),1,.4,0,len*.16,.6,0)}return null}
  {const n=hb===11?2:4+(g[0]*3|0),sv=sunVis(x,y+1,z);for(let i=0;i<n;i++){const a=pr()*TAU,len=Math.min((1.2+sz*5)*q(.6,1.3),top),lean=q(.15,.5)*len,d=[Math.cos(a),0,Math.sin(a)],col=lit(i&1?v.aL:v.a1,[d[0]*.3,.9,d[2]*.3],sv,y+len*.5,q(.7,1.15)),tip=[x+d[0]*lean,y+len,z+d[2]*lean];
    PS([x+d[0]*.1,y-.05,z+d[2]*.1],[x+d[0]*lean*.3,y+len*.6,z+d[2]*lean*.3],tip,hb===3||hb===10?.34+len*.03:hb===11?.5+len*.14:.2+len*.035,col,vary(col,.4),hb===3||hb===10?0:hb===11?2:1,.35,0,len*.12,.6,0);
    if(hb===4||hb===8||hb===5){const e=.16+len*.05;PS(add(tip,[0,-e,0]),add(tip,[e*.2,0,0]),add(tip,[0,e,0]),e*(hb===5?3:2),vary(col,.2),mul(col,1.25),hb===5?2:3,.3,len*.12,len*.12,.7,0)}
    else if(hb===7)PS(tip,add(tip,[d[0]*len*.12,len*.06,d[2]*len*.12]),add(tip,[d[0]*len*.1,-len*.1,d[2]*len*.1]),.14+len*.02,col,vary(col,.3),1,.4,len*.12,len*.14,.6,0)}}
  return null}
 /* on land */
 if(s.guild===0){if((inn&I.VASC)&&sz>.5)return capT(x,y,z,(4+sz*12)*(.75+.5*pr()),v,s,false,true);
  for(let i=0;i<3;i++){const bx=x+q(-1.2,1.2),bz=z+q(-1.2,1.2);capT(bx,H(bx,bz),bz,.5+sz*1.6+pr()*.5,v,s,false,true)}return null}
 if(!(inn&I.VASC)){const n=nrm(x,z),sv=shadeAt(x,z);
  if(s.kind==='lichen'){/* lichen: thin crusts on the bare ground, pale at the rim, with a darker heart and here and there a bright cup */
   for(let i=0;i<5;i++){const cx=x+q(-1.9,1.9),cz=z+q(-1.9,1.9),cy=H(cx,cz)+.1,m=nrm(cx,cz),r=q(.35,.95),a=pr()*TAU,ex=Math.cos(a)*r,ez=Math.sin(a)*r,rim=lit(mix3(i&1?v.aL:v.a1,[.42,.43,.38],.35),m,sv,cy,q(.95,1.2)),core=lit(mix3(v.a1,v.aD,.4),m,sv,cy,q(.8,1));
    let j=PS([cx-ex,cy,cz-ez],[cx,cy+.02,cz],[cx+ex,cy,cz+ez],r*1.7,rim,vary(rim,.25),3,.45,0,0,0,0);lie(PL,j,m);
    j=PS([cx-ex*.5,cy+.03,cz-ez*.5],[cx,cy+.05,cz],[cx+ex*.5,cy+.03,cz+ez*.5],r*.8,core,vary(core,.3),3,.5,0,0,0,0);lie(PL,j,m);
    if(i<2){const c=lit(v.aA,m,sv,cy,1.2);PS([cx+ex*.2,cy,cz+ez*.2],[cx+ex*.2,cy+.1,cz+ez*.2],[cx+ex*.2,cy+.2,cz+ez*.2],.16,c,mul(c,1.2),3,.2,0,0,0,0)}}return null}
  if(hb===3||hb===8){for(let i=0;i<3;i++){const cx=x+q(-1.2,1.2),cz=z+q(-1.2,1.2),cy=H(cx,cz),r=q(.45,.85)*(1+sz),col=lit(i&1?v.aL:v.a1,[SUNH[0]*.4,.8,SUNH[2]*.4],sv,cy+r*.5,q(.85,1.1));
    PS([cx-r,cy+r*.15,cz],[cx,cy+r*.75,cz],[cx+r,cy+r*.15,cz],r*1.1,vary(col,.15),vary(col,.3),2,.35,0,0,.2,0)}return null}
  if(hb===9){/* a hanging moss with nothing to hang from: pale tufts whose threads trail over the ground */
   for(let i=0;i<4;i++){const cx=x+q(-1.3,1.3),cz=z+q(-1.3,1.3),cy=H(cx,cz),r=q(.4,.8),col=lit(mix3(i&1?v.aL:v.a1,[.5,.52,.46],.35),n,sv,cy,q(.9,1.15));
    PS([cx-r,cy+.1,cz],[cx,cy+r*.6,cz],[cx+r,cy+.1,cz],r*.9,vary(col,.15),vary(col,.3),2,.5,0,0,.3,0);
    for(let k=0;k<3;k++){const a=pr()*TAU,l=r*q(1,2),ex=cx+Math.cos(a)*l,ez=cz+Math.sin(a)*l;PS([cx,cy+r*.5,cz],[cx+Math.cos(a)*l*.5,cy+r*.5,cz+Math.sin(a)*l*.5],[ex,H(ex,ez)+.05,ez],.06,col,vary(col,.3),1,.6,0,.03,.5,0)}}return null}
  for(let i=0;i<4;i++){const dx=q(-1.3,1.3),dz=q(-1.3,1.3),r=q(.55,1.15),a=pr()*TAU,cx=x+dx,cz=z+dz,cy=H(cx,cz)+.12,ex=Math.cos(a)*r,ez=Math.sin(a)*r,col=lit(i&1?v.aL:v.a1,n,sv,cy,q(.85,1.1));
   const j=PS([cx-ex,cy,cz-ez],[cx,cy+.04,cz],[cx+ex,cy,cz+ez],r*1.5,col,vary(col,.3),3,.3,0,0,0,0);lie(PL,j,n)}return null}
 if(sz>.52){let h=(4+sz*12)*grown(),y0=y,sh;const cr=s.b[5],vb=bl===5?Object.assign({},v,{aA:mul(FLUFF,.62)}):v;
  if(s.b[4]===1){/* stilt roots: the tree stands on a ring of arching legs, in the tide or beside it */
   const lift=h*q(.18,.26),n=5+(pr()*3|0),a0=pr()*TAU,sv=sunVis(x,y+lift,z),dk=lit(BK,[-SUNH[0],.1,-SUNH[2]],sv,y+lift*.5),li=lit(mix3(BK,[.5,.3,.16],.5),SUN,sv,y+lift*.5,1.1);
   for(let i=0;i<n;i++){const a=a0+i*TAU/n+q(-.3,.3),r=h*q(.13,.22)+.4,ex=x+Math.cos(a)*r,ez=z+Math.sin(a)*r,c=i&1?dk:li;PS([x,y+lift+.15,z],[x+Math.cos(a)*r*.7,y+lift*.8,z+Math.sin(a)*r*.7],[ex,Math.min(H(ex,ez),y)-.3,ez],.1+h*.014,vary(c,.2),vary(c,.35),1,.4,0,0,0,0)}
   y0=y+lift;h-=lift*.6}
  if(cr===2){PWY=y0+h*.5;PWX=x;PWZ=z}
  switch(hb){case 3:sh=pillar(x,y0,z,h,vb,s,bl);break;case 5:sh=capT(x,y0,z,h,vb,s,bl,false);break;case 6:sh=fanT(x,y0,z,h,vb,s,bl,false);break;case 8:sh=globeT(x,y0,z,h,vb,s,bl);break;
   case 9:sh=vineT(x,y0,z,h,vb,s,bl);break;case 10:sh=ribT(x,y0,z,h,vb,s,bl);break;case 11:sh=sailT(x,y0,z,h,vb,s,bl);break;case 12:sh=caneT(x,y0,z,h,vb,s,bl);break;
   case 1:sh=fan(x,y0,z,h*.62,h*.3,vb,false,bl);break;default:sh=g[2]>.6?spire(x,y0,z,h,vb):parasol(x,y0,z,h,vb,bl)}
  PWY=1e9;
  if(cr===1){/* a weeping crown: curtains of thin strokes hang from it and go with the wind */
   const sv=sunVis(x,y0+h*.8,z),n=11+(pr()*5|0),a0=pr()*TAU,sw=h*.012;
   for(let i=0;i<n;i++){const a=a0+i*TAU/n+q(-.3,.3),c=Math.cos(a),sn=Math.sin(a),r=h*q(.14,.34),p0=[x+c*r,y0+h*q(.66,.9),z+sn*r],l=h*q(.36,.66),col=lit(i&1?v.aL:v.a1,[c*.6,.5,sn*.6],sv,p0[1]-l*.5);
    PS(p0,[p0[0]+c*h*.03,p0[1]-l*.45,p0[2]+sn*h*.03],[p0[0]+c*h*.02,Math.max(p0[1]-l,y+.3),p0[2]+sn*h*.02],.16+h*.018,vary(col,.2),vary(col,.4),1,.45,sw,sw*5,.6,0)}}
  else if(cr===2&&sh)sh=[sh[0]*.75,sh[1]*1.5];
  return sh}
 if(s.kind==='reed'){caneT(x,y,z,.9+sz*2.2+pr()*.5,v,s,bl);return null}
 if(s.kind==='grass'){/* grass: tussocks of thin blades that bow with the wind, a tassel or two above each */
  const sv=shadeAt(x,z);for(let i=0;i<3;i++){const bx=x+q(-1.6,1.6),bz=z+q(-1.6,1.6),by=H(bx,bz),h=.6+sz*1.8+pr()*.5;
   for(let k=0;k<6;k++){const a=pr()*TAU,d=[Math.cos(a),0,Math.sin(a)],lean=q(.15,.6)*h,l=h*q(.7,1),col=lit(k&1?v.aL:v.a1,[d[0]*.3,.8,d[2]*.3],sv,by+1,q(.85,1.1)),tip=[bx+d[0]*lean,by+l,bz+d[2]*lean];
    PS([bx+d[0]*.08,by-.05,bz+d[2]*.08],[bx+d[0]*lean*.25,by+l*.65,bz+d[2]*lean*.25],tip,.1+h*.02,col,vary(col,.35),1,.35,0,h*.1,.7,0);
    if(k<2){const b=lit(v.aA,[0,1,0],sv,by+h,1.1);PS(tip,add(tip,[d[0]*h*.08,h*.1,d[2]*h*.08]),add(tip,[d[0]*h*.22,h*.08,d[2]*h*.22]),.14+sz*.1,b,mul(b,1.25),1,.4,h*.1,h*.14,.5,0)}}}return null}
 if(seed){const sv=shadeAt(x,z);for(let i=0;i<4;i++){const bx=x+q(-1.3,1.3),bz=z+q(-1.3,1.3),by=H(bx,bz),h=.5+sz*1.6+pr()*.5,a=pr()*TAU,lean=q(.05,.3)*h,tip=[bx+Math.cos(a)*lean,by+h,bz+Math.sin(a)*lean],st=lit(v.a1,[0,.6,.8],sv,by+1),e=.2+sz*.12;
   PS([bx,by-.05,bz],[bx+Math.cos(a)*lean*.3,by+h*.55,bz+Math.sin(a)*lean*.3],tip,.13,st,mul(st,1.3),1,.3,0,h*.07,.5,0);
   bloomAt(bl,tip,a,e,lit(i&1?v.aA:v.aL,[0,1,0],sv,by+h,1.2),sv,h*.07);
   PS([bx,by+h*.3,bz],[bx+.2,by+h*.5,bz+.1],[bx+.45,by+h*.42,bz+.2],.2,st,mul(st,1.4),2,.4,0,.03,.6,0)}return null}
 const h=.9+sz*2.2+pr()*.5,low=f=>{for(let i=0;i<2;i++){const bx=x+(i?q(-1.4,1.4):0),bz=z+(i?q(-1.4,1.4):0);f(bx,i?H(bx,bz):y,bz,h*(i?q(.6,.9):1))}};
 switch(hb){case 2:low((a,b,c,d)=>fan(a,b,c,d*.6,d*.6,v,false,false));break;case 3:pillar(x,y,z,h,v,s,0);break;case 5:low((a,b,c,d)=>capT(a,b,c,d,v,s,false,false));break;
  case 6:low((a,b,c,d)=>fanT(a,b,c,d,v,s,0,false));break;case 8:low((a,b,c,d)=>globeT(a,b,c,d,v,s,0));break;case 9:vineT(x,y,z,h,v,s,0);break;case 10:low((a,b,c,d)=>ribT(a,b,c,d*.7,v,s,0));break;case 11:low((a,b,c,d)=>sailT(a,b,c,d,v,s,0));break;case 12:caneT(x,y,z,h,v,s,0);break;default:fan(x,y,z,.3+sz*.5,1.2+sz*3,v,true,false)}
 return null}
function plantRegion(r){
 if(!r.pl){const L=layer(96);r.pl={L,M:hang(strokeMesh(L,lifeMat),7),at:new Array(SLOTS).fill(0),who:new Array(SLOTS).fill(null)}}
 const L=r.pl.L;L.n=0;PL=L;r.pl.ball=null;
 for(let j=0;j<SLOTS;j++){const i=r.k*SLOTS+j,s=slotS[i],o=i*NF;r.pl.at[j]=L.n;r.pl.who[j]=s;if(!s){SHADE.a[o+23]=0;continue}
  const v=vis(s),x=slotX[i],z=slotZ[i],y=slotY[i];pr=mkRng(i*7919+s.id*31);PB=Math.max(slotT[i],slotR[i]);PN=0;PD=slotD[i]||slotG[i];
  const sh=plant(s,v,x,y,z,SEA-.6-y);
  if(sh&&y>SEA+.2){const n=nrm(x,z),c=lit(groundAlb(x,z,y,n[1]),n,0,y,.8);
   shadeLen[i]=sh[0];SHADE.n=i;put(SHADE,0,0,0,0,0,0,0,0,0,sh[1],c,mul(c,.85),2,PB+.4,.5,.62,pr());lie(SHADE,i*NF,n);SHADE.a[o+28]=PD;SHADE.n=NS;shadeLay(i)}
  else SHADE.a[o+23]=0}
 r.pl.M.sync();r.pdirty=false;shadeM.sync(r.k*SLOTS,SLOTS)}
/* A plant that the eye comes too near (some leaf of it nearer than about 1.6 times that leaf's size) gives way: the whole of it fades, and once the eye is well clear of
   it, sooner if it is behind the eye by then, it is painted on again. So none stays half gone, as a ghost that one sees the land through, nor hangs before the lens.
   What an eye that flies fast runs into all the same, the shader takes away (LENS, LENSP). */
let wayT=0;
function giveWay(time){
 if(time<wayT&&wayT-time<1)return;wayT=time+.3;
 for(const r of reg){const p=r.pl;if(!p||!p.L.n||r.pdirty)continue;const b=r.k*SLOTS,a=p.L.a;
  if(Math.abs(r.cx-cam.x)>RS*.5+40||Math.abs(r.cz-cam.z)>RS*.5+40){for(let j=0;j<SLOTS;j++)if(slotG[b+j]>0){slotG[b+j]=0;slotR[b+j]=time;r.pdirty=true}continue}
  for(let j=0;j<SLOTS;j++){const i=b+j;if(!slotS[i]||slotD[i]>0)continue;const n=j+1<SLOTS?p.at[j+1]:p.L.n,gone=slotG[i]>0,f=(slotX[i]-cam.x)*cF[0]+(slotY[i]+slotH[i]*.5-cam.y)*cF[1]+(slotZ[i]-cam.z)*cF[2]<0?1.15:1.4;let near=false,clear=true;
   for(let k=p.at[j];k<n&&!near;k++){const o=k*NF,ex=a[o+8]-a[o],ey=a[o+9]-a[o+1],ez=a[o+10]-a[o+2],l=ex*ex+ey*ey+ez*ez,q=Math.sqrt(a[o+3]*Math.sqrt(l));if(q<.7)continue;
    const ux=cam.x-a[o],uy=cam.y-a[o+1],uz=cam.z-a[o+2],t=clamp((ux*ex+uy*ey+uz*ez)/Math.max(l,1e-6),0,1),d=Math.hypot(ux-ex*t,uy-ey*t,uz-ez*t);
    if(!gone&&d<.8+1.6*q)near=true;if(d<f*(1.2+2.6*q)+1)clear=false}
   if(near){slotG[i]=time;r.pdirty=true}else if(gone&&clear&&time-slotG[i]>3){slotG[i]=0;slotR[i]=time;r.pdirty=true}}}}

/* ---------- low growth: what covers the ground between the places of the trees ----------
   A layer of its own, built only for the regions round the eye. A region has LG by LG sites on a loose grid, and a site holds one
   small plant of a few strokes: a crust, a cushion, a creeping mat, a rosette, a tussock, a flower's carpet, pads and caps on the rot,
   reeds where the ground meets the water, weed and sea grass on the bed of the shallows. Which sites are taken says the ground
   (patches with bare ground between them: P, from the same noise as the tint the ground strokes take, so that from far off the
   tint stands for them) and how much grows in the region (covL, covS, read between region centres). Whose plant it is: a lineage
   that lives in the region, the same one over a patch some units wide (lowPick), so its colours and forms are the world's own. A
   site keeps its lineage for as long as that one lives there (w.S: who stands where can be read from it); a plant that goes fades,
   one that comes is drawn on. The marks thin out with their distance from the eye (THIN in the stroke shader, uLod of lowMat). */
const LG=16,LN=LG*LG,covL=new Float32Array(NR),covS=new Float32Array(NR),lowAny=new Uint8Array(NR),UPN=[0,.92,.38],N3=[0,1,0];
const lowMat=strokeMat(COMMON,['WORLD','MORTAL','SUBMERGE','LENS 1.','THIN'],{blend:true,minPx:2,uniforms:{uLod:{value:new THREE.Vector2(44,58)}}});
let LOWON=true,nLow=0;
const lowReach=()=>lowMat.uniforms.uLod.value.y/.85;   /* beyond this no low mark shows */
function covAt(c,x,z){const fx=clamp((x+WS/2)/RS-.5,0,RG-1.001),fz=clamp((z+WS/2)/RS-.5,0,RG-1.001),i=fx|0,j=fz|0,u=fx-i,v=fz-j,a=j*RG+i;return(c[a]*(1-u)+c[a+1]*u)*(1-v)+(c[a+RG]*(1-u)+c[a+RG+1]*u)*v}
/* One small plant at (x,y,z), on ground that faces n. zone: 0 dry land, 1 the water's edge, 2 the bed of the shallows; top: how high it
   may stand there (the water above it); sv: how much sun the place gets */
function lowPlant(s,v,x,y,z,zone,sv,n,top){
 const sz=s.size,inn=s.inn,hb=s.b[0],g=s.v,gy=(dx,dz)=>y-(n[0]*dx+n[2]*dz)/n[1];
 /* a patch lying on the ground: a mat, a crust, a pad */
 const mat=(dx,dz,r,col,up,dry,round)=>{const a=pr()*TAU,sh=round||pr()<.4?3:0,l=sh?r:r*1.25,ex=Math.cos(a)*l,ez=Math.sin(a)*l,b=q(-.3,.3)*l,
  j=PS([x+dx-ex,gy(dx-ex,dz-ez)+up,z+dz-ez],[x+dx-ez*b/l,gy(dx,dz)+up+.02,z+dz+ex*b/l],[x+dx+ex,gy(dx+ex,dz+ez)+up,z+dz+ez],sh?r*q(1.25,1.7):r*q(.8,1.25),col,vary(col,.3),sh,sh?dry:dry+.2,0,0,0,0);lie(PL,j,n)};
 /* a blade, a stem, a peg: from the ground at (dx,dz) up to h, leaning out by lean toward a; returns its tip */
 const blade=(dx,dz,a,h,lean,w,col,shape,sway,trans)=>{const ca=Math.cos(a),sa=Math.sin(a),by=gy(dx,dz),tip=[x+dx+ca*lean,by+h,z+dz+sa*lean];PS([x+dx,by-.04,z+dz],[x+dx+ca*lean*.3,by+h*.62,z+dz+sa*lean*.3],tip,w,col,vary(col,.35),shape,.35,0,sway,trans,0);return tip};
 /* a round touch at p: a bloom, a bladder, a cup */
 const knob=(p,e,col,sway,trans,gl)=>PS([p[0],p[1]-e,p[2]],[p[0]+e*.2,p[1],p[2]],[p[0],p[1]+e,p[2]],e*2,col,mul(col,1.25),3,.25,sway,sway,trans,gl||0);
 const on=(c,k)=>lit(c,n,sv,y,k===undefined?q(.85,1.1):k),up=(c,h,k)=>lit(c,UPN,sv,y+h,k===undefined?q(.85,1.1):k);
 /* the quiet world: the land between the groves is a meadow. Every site is grass of the world's one green, a little of its lineage's in it,
    and its blades lean with the world's wind. Where a wide noise is high, what bears seed blooms: a drift of one colour, not a scatter of many */
 if(CALM&&zone!==1&&zone!==2&&(inn&I.LAND)&&(inn&I.VASC)){const P=calmPal(),k=.55+sz*.9,fl=!!(inn&I.SEED)&&fbm((x+NOX)*.045,(z+NOZ)*.045,2)>.56,gm=mix3(v.a1,P.g1,.6),gl=mix3(v.aL,P.gL,.6);
  for(let i=0;i<4;i++){const h=q(.5,1.15)*k;blade(q(-.85,.85),q(-.85,.85),P.wind+q(-.7,.7),h,h*q(.25,.6),.1+h*.06,up(i&1?gl:gm,h*.5),1,h*.18,.6)}
  if(fl)for(let i=0;i<3;i++){const h=q(.6,1.2)*k,tip=blade(q(-.85,.85),q(-.85,.85),P.wind+q(-.5,.5),h,h*.2,.05,up(gm,h*.5),1,h*.14,.4);knob([tip[0],tip[1]+.05,tip[2]],.17+.09*pr(),up(v.aA,h,1.15),h*.14,.5)}
  return}
 if(zone===1){/* reeds: thin stems in a clump at the water's edge, some with a dark head */
  const nb=3+(pr()*3|0);for(let i=0;i<nb;i++){const h=q(1.1,2.2)*(.75+.5*sz),tip=blade(q(-.7,.7),q(-.7,.7),pr()*TAU,h,q(.04,.26)*h,.09+h*.02,up(i&1?v.aL:v.a1,h*.5),1,h*.06,.5);
   if(i<2){const hd=up(v.aD,h,.9);PS([tip[0],tip[1]-h*.24,tip[2]],[tip[0],tip[1]-h*.11,tip[2]],[tip[0],tip[1]+.02,tip[2]],.15+h*.03,hd,mul(hd,1.2),0,.3,h*.05,h*.06,.2,0)}}return}
 if(zone===2){const hm=Math.max(.2,Math.min(top,(.6+sz*1.8)*(pr()<.25?q(1.5,2.3):1)));   /* one in four stands up well over the rest */
  if(s.guild===0){/* a mould of the sea: pale threads, each with a knot */
   for(let i=0;i<3;i++){const h=hm*q(.4,.8),tip=blade(q(-.6,.6),q(-.6,.6),pr()*TAU,h,q(.1,.4)*h,.08,up(mix3(WHITE,v.aL,.5),h,.8),1,.08,.3);knob(tip,.1+sz*.1,up(v.a1,h),.08,.2,(inn&I.GLOW)?1:0)}return}
  if(hb===6){/* a small sea fan */
   const a=pr()*TAU,d=[Math.cos(a),Math.sin(a)],l=hm*.8;for(let i=0;i<4;i++){const t=(i/3-.5)*2.1+q(-.1,.1),col=up(i&1?v.aL:v.a1,l*.5);PS([x,y-.05,z],[x+d[0]*Math.sin(t)*l*.5,y+Math.cos(t)*l*.55,z+d[1]*Math.sin(t)*l*.5],[x+d[0]*Math.sin(t)*l,y+Math.cos(t)*l,z+d[1]*Math.sin(t)*l],l*.16+.05,col,vary(col,.35),2,.45,0,l*.05,.8,0)}return}
  /* sea grass and weed: blades that go with the water; the habit shows in what they carry */
  if(hb===9||hb===12){/* sea grass: narrow blades that all lean one way */const a0=pr()*TAU;for(let i=0;i<6;i++){const h=hm*q(.6,1.25);blade(q(-.8,.8),q(-.8,.8),a0+q(-.5,.5),h,q(.2,.5)*h,.07+h*.02,up(i%3?v.a1:v.aL,h*.5),1,h*.16,.6)}return}
  const nb=hb===11?2:3+(g[0]*2.2|0);for(let i=0;i<nb;i++){const h=hm*q(.55,1),col=up(i&1?v.aL:v.a1,h*.5),tip=blade(q(-.7,.7),q(-.7,.7),pr()*TAU,h,q(.1,.45)*h,hb===3||hb===10?.16+h*.04:hb===11?.3+h*.14:.09+h*.035,col,hb===3||hb===10?0:hb===11?2:1,h*.14,.6);
   if((hb===4||hb===8)&&i<2)knob(tip,.09+h*.06,col,h*.14,.7);else if(hb===5&&i<2)PS([tip[0]-.16-h*.08,tip[1],tip[2]],[tip[0],tip[1]+.04,tip[2]],[tip[0]+.16+h*.08,tip[1],tip[2]],.2+h*.1,col,vary(col,.3),2,.4,h*.14,h*.14,.6,0)}return}
 if(s.guild===0){/* on the rot: a pale pad on the ground and little caps on it; some give light */
  const pale=mix3(WHITE,v.aL,.4),gl=(inn&I.GLOW)?1:0;mat(0,0,q(.4,.75),on(pale,q(.55,.75)),.1,.4,1);
  for(let i=0;i<2;i++){const h=q(.22,.55)*(.7+sz),r=h*q(.5,.8)+.08,tip=blade(q(-.6,.6),q(-.6,.6),pr()*TAU,h,h*.15,.06+h*.07,up(pale,h*.5,.7),0,0,0),a=pr()*TAU,ex=Math.cos(a)*r,ez=Math.sin(a)*r,col=gl?mul(v.c2,1.1):up(i?v.a1:v.aL,h);
   PS([tip[0]-ex,tip[1]-r*.2,tip[2]-ez],[tip[0],tip[1]+r*.3,tip[2]],[tip[0]+ex,tip[1]-r*.2,tip[2]+ez],r*1.1,col,vary(col,.3),2,.4,0,0,.3,gl)}return}
 if(!(inn&I.VASC)){
  if(s.kind==='lichen'){/* crusts: pale at the rim, a darker heart, now and then a bright cup */
   for(let i=0;i<2;i++){const dx=q(-.85,.85),dz=q(-.85,.85),r=q(.32,.8);mat(dx,dz,r,on(mix3(i?v.aL:v.a1,[.42,.43,.38],.35),q(.95,1.2)),.1,.45,1);if(pr()<.7)mat(dx,dz,r*.45,on(mix3(v.a1,v.aD,.4),q(.8,1)),.13,.5,1);
    if(!i&&pr()<.35)knob([x+dx,gy(dx,dz)+.16,z+dz],.08,on(v.aA,1.2),0,0)}return}
  if(hb===3||hb===8){/* cushions: tight humps, lit on the side of the sun */
   const nc=2+(pr()<.5?1:0);for(let i=0;i<nc;i++){const dx=q(-.75,.75),dz=q(-.75,.75),r=q(.32,.68)*(1+sz*.5),by=gy(dx,dz),a=pr()*TAU,ex=Math.cos(a)*r,ez=Math.sin(a)*r,col=lit(i&1?v.aL:v.a1,[SUNH[0]*.4,.8,SUNH[2]*.4],sv,by+r*.5,q(.85,1.1));
    PS([x+dx-ex,by+r*.1,z+dz-ez],[x+dx,by+r*.72,z+dz],[x+dx+ex,by+r*.1,z+dz+ez],r*1.05,vary(col,.15),vary(col,.3),2,.35,0,0,.2,0)}return}
  if(hb===9){const pale=c=>mix3(c,[.5,.52,.46],.35);
   if(top>0){/* a hanging moss under a crown: beards of thread that hang from the boughs and go with the wind */
    for(let i=0;i<3;i++){const dx=q(-.9,.9),dz=q(-.9,.9),ty=y+top+q(0,1.2),l=Math.min(q(1.1,2.8),ty-y-.5),col=lit(pale(i&1?v.aL:v.a1),UPN,sv,ty-l*.5,q(.9,1.15));
     if(l>.4)PS([x+dx,ty,z+dz],[x+dx+q(-.1,.1),ty-l*.5,z+dz+q(-.1,.1)],[x+dx+q(-.15,.15),ty-l,z+dz+q(-.15,.15)],.1+l*.03,col,vary(col,.3),1,.6,.02,.1+l*.08,.6,0)}return}
   /* with nothing to hang from: a pale tuft whose threads trail over the ground */
   mat(0,0,q(.4,.7),on(pale(v.a1)),.1,.5);for(let i=0;i<3;i++){const a=pr()*TAU,l=q(.5,1.2),c=Math.cos(a),sn=Math.sin(a),col=on(pale(i&1?v.aL:v.a1));PS([x,y+.25,z],[x+c*l*.5,gy(c*l*.5,sn*l*.5)+.22,z+sn*l*.5],[x+c*l,gy(c*l,sn*l)+.05,z+sn*l],.06,col,vary(col,.3),1,.6,0,.03,.5,0)}return}
  /* moss: mats that creep over the ground, a lighter and a darker one on the first */
  mat(0,0,q(.7,1.25),on(v.a1),.1,.3);mat(q(-.9,.9),q(-.9,.9),q(.4,.8),on(v.aL),.12,.35);if(pr()<.5)mat(q(-.9,.9),q(-.9,.9),q(.3,.6),on(v.aD,q(.9,1.1)),.13,.4);return}
 const tree=sz>.52,k=(tree?.75:1)*(.7+.6*sz),seed=!!(inn&I.SEED),bl=seed?s.b[6]||1:0;
 if(!tree&&s.kind==='grass'){/* a tussock: turf, blades that bow with the wind, a tassel */
  mat(0,0,q(.55,.95),on(mix3(v.a1,v.aD,.5),q(.8,1)),.08,.5);
  for(let i=0;i<4;i++){const h=q(.5,1.15)*k,a=pr()*TAU,tip=blade(q(-.4,.4),q(-.4,.4),a,h,q(.15,.6)*h,.08+h*.025,up(i&1?v.aL:v.a1,h*.5),1,h*.1,.7);
   if(!i){const b=up(v.aA,h,1.1);PS(tip,[tip[0]+Math.cos(a)*h*.08,tip[1]+h*.1,tip[2]+Math.sin(a)*h*.08],[tip[0]+Math.cos(a)*h*.22,tip[1]+h*.08,tip[2]+Math.sin(a)*h*.22],.12+sz*.08,b,mul(b,1.25),1,.4,h*.1,h*.14,.5,0)}}return}
 if(!tree&&hb===12){/* reeds: a clump of thin stems, some with a head */
  const nb=3+(pr()*2|0);for(let i=0;i<nb;i++){const h=q(.7,1.5)*k,tip=blade(q(-.5,.5),q(-.5,.5),pr()*TAU,h,q(.04,.26)*h,.08+h*.02,up(i&1?v.aL:v.a1,h*.5),1,h*.06,.5);
   if(i<2){const hd=up(bl?v.aA:v.aD,h,bl?1.1:.9);PS([tip[0],tip[1]-h*.24,tip[2]],[tip[0],tip[1]-h*.11,tip[2]],[tip[0],tip[1]+.02,tip[2]],.13+h*.03,hd,mul(hd,1.2),0,.3,h*.05,h*.06,.2,0)}}return}
 if(!tree&&seed&&bl>3){/* low leaves, and over them blooms that close and open, or heads of fluff */
  mat(0,0,q(.6,1.05),on(mix3(v.a1,v.aD,.3),q(.8,1)),.08,.4);
  for(let i=0;i<3;i++){const h=q(.2,.5)*k,tip=blade(q(-.8,.8),q(-.8,.8),pr()*TAU,h,h*.15,.05+h*.03,up(v.a1,h*.5),1,.02,.4);bloomAt(bl,tip,pr()*TAU,(.09+sz*.09+.05*pr()),lit(i===2?v.aL:v.aA,N3,sv,tip[1],q(1,1.25)),sv,.03)}return}
 if(!tree&&seed){/* a carpet of one flower: low leaves and the blooms over them */
  mat(0,0,q(.6,1.05),on(mix3(v.a1,v.aD,.3),q(.8,1)),.08,.4);const nb=3+(pr()<.5?1:0);
  for(let i=0;i<nb;i++){const dx=q(-.95,.95),dz=q(-.95,.95),h=q(.12,.4)*k,e=(.07+sz*.08+.06*pr())*(bl===3?.75:1),p=[x+dx,gy(dx,dz)+h,z+dz],b=lit(i%3===2?v.aL:v.aA,[0,1,0],sv,p[1],q(1,1.25)),a=pr()*TAU,c=Math.cos(a)*e,sn=Math.sin(a)*e;
   /* a bloom is a touch of the brush, not a bead: short and broad, or a tassel that hangs */
   if(bl===2)PS(p,[p[0]+c,p[1]-e*.5,p[2]+sn],[p[0]+c*1.3,p[1]-e*1.8,p[2]+sn*1.3],e*.8,b,mul(b,1.3),1,.3,.03,.05,.5,0);
   else PS([p[0]-c,p[1]-e*.25,p[2]-sn],[p[0],p[1]+e*.2,p[2]],[p[0]+c,p[1]-e*.25,p[2]+sn],e*q(1,1.5),b,mul(b,1.3),bl===3?2:0,q(.3,.55),.03,.03,.5,0)}return}
 /* the others by their habit, over the low leaves they stand in; a tree's seedling is the low form of its habit */
 if(hb>1)mat(q(-.3,.3),q(-.3,.3),q(.5,.95),on(mix3(v.a1,v.aD,.45),q(.75,.95)),.08,.45);
 switch(hb){
  case 3:{/* pegs */const nb=2+(pr()<.5?1:0);for(let i=0;i<nb;i++){const h=q(.3,.8)*k;blade(i?q(-.6,.6):0,i?q(-.6,.6):0,pr()*TAU,h,h*.06,.13+h*.13,up(mix3(v.aD,v.a1,i?.6:.85),h*.5),0,0,0)}break}
  case 4:{/* little bladders on threads */for(let i=0;i<2;i++){const h=q(.3,.7)*k,tip=blade(i?q(-.6,.6):0,i?q(-.6,.6):0,pr()*TAU,h,h*.2,.06,up(v.aD,h*.5),1,h*.05,.2);knob([tip[0],tip[1]+.1+h*.16,tip[2]],.1+h*.2,up(i?v.a1:v.aL,h,1.05),h*.05,.85)}break}
  case 5:{/* small caps */for(let i=0;i<2;i++){const h=q(.25,.6)*k,r=h*q(.55,.85)+.08,tip=blade(i?q(-.65,.65):0,i?q(-.65,.65):0,pr()*TAU,h,h*.12,.06+h*.06,up(v.aD,h*.5),0,0,0),a=pr()*TAU,ex=Math.cos(a)*r,ez=Math.sin(a)*r,col=up(i?v.a1:v.aL,h);
    PS([tip[0]-ex,tip[1]-r*.2,tip[2]-ez],[tip[0],tip[1]+r*.3,tip[2]],[tip[0]+ex,tip[1]-r*.2,tip[2]+ez],r*1.1,col,vary(col,.3),2,.4,0,0,.3,0)}break}
  case 6:{/* a small fan of ribs in one plane */const a=pr()*TAU,d=[Math.cos(a),Math.sin(a)],l=q(.5,.95)*k;for(let i=0;i<4;i++){const t=(i/3-.5)*2.2+q(-.1,.1),col=up(i&1?v.aL:v.a1,l*.5);
    PS([x,y,z],[x+d[0]*Math.sin(t)*l*.5,y+Math.cos(t)*l*.55+.05,z+d[1]*Math.sin(t)*l*.5],[x+d[0]*Math.sin(t)*l,y+Math.cos(t)*l+.05,z+d[1]*Math.sin(t)*l],l*.2+.05,col,vary(col,.35),2,.45,0,l*.04,.8,0)}break}
  case 7:{/* fiddleheads: stems that curl over at the top */const nb=2+(pr()<.5?1:0);for(let i=0;i<nb;i++){const h=q(.35,.85)*k,a=pr()*TAU,col=up(i&1?v.a1:v.aL,h*.5),tip=blade(i?q(-.5,.5):0,i?q(-.5,.5):0,a,h,h*.2,.07+h*.04,col,1,h*.05,.4),c=Math.cos(a),sn=Math.sin(a);
    PS(tip,[tip[0]+c*h*.26,tip[1]+h*.1,tip[2]+sn*h*.26],[tip[0]+c*h*.2,tip[1]-h*.2,tip[2]+sn*h*.2],.07+h*.05,col,vary(col,.3),1,.4,h*.05,h*.07,.5,0)}break}
  case 8:{/* a low bush: a few touches of leaf that run into each other, dark below and light on top */for(let i=0;i<3;i++){const dx=i?q(-.28,.28)+(i>1?SUNH[0]*.12:0):0,dz=i?q(-.28,.28)+(i>1?SUNH[2]*.12:0):0,r=(i>1?q(.13,.2):q(.26,.42))*k;knob([x+dx,gy(dx,dz)+(i>1?q(.45,.7)*k:r*(i?q(1,1.4):.8)),z+dz],r,lit(i>1?(g[3]>.6?v.aA:v.aL):i?v.a1:mix3(v.a1,v.aD,.5),[SUNH[0]*.4,.8,SUNH[2]*.4],sv,y+r,q(.85,1.1)),.02,.5)}break}
  case 9:{/* a creeper: runners over the ground, a leaf here and there */for(let i=0;i<2;i++){const a=pr()*TAU,l=q(.8,1.6)*k,c=Math.cos(a),sn=Math.sin(a),bd=q(-.3,.3)*l,mx=c*l*.5-sn*bd,mz=sn*l*.5+c*bd,st=on(v.aD,1.1);
    PS([x,y+.06,z],[x+mx,gy(mx,mz)+.12,z+mz],[x+c*l,gy(c*l,sn*l)+.05,z+sn*l],.07,st,mul(st,1.25),1,.4,0,0,0,0);
    for(let j=0;j<2;j++){const t=q(.3,1),dx=c*l*t+q(-.1,.1),dz=sn*l*t+q(-.1,.1),e=q(.13,.22)*k,b2=pr()*TAU,p=[x+dx,gy(dx,dz)+.1,z+dz],col=on(j?v.aL:v.a1);PS([p[0]-Math.cos(b2)*e,p[1],p[2]-Math.sin(b2)*e],[p[0],p[1]+e*.4,p[2]],[p[0]+Math.cos(b2)*e,p[1],p[2]+Math.sin(b2)*e],e*1.2,col,vary(col,.35),2,.4,0,.02,.6,0)}}break}
  case 10:{/* a little barrel: a fat body with a pale rib and a bud */for(let i=0;i<2;i++){const dx=i?q(-.6,.6):0,dz=i?q(-.6,.6):0,r=q(.2,.36)*k*(i?.7:1),by=gy(dx,dz),d=lit(mix3(v.aD,v.a1,.8),[-SUNH[0]*.3,.45,-SUNH[2]*.3],sv,by+r,1.25),l=up(v.aL,r,1.1);
    PS([x+dx,by-.05,z+dz],[x+dx,by+r*.8,z+dz],[x+dx,by+r*1.6,z+dz],r*1.7,d,vary(d,.3),0,.35,0,0,0,0);PS([x+dx+SUNH[0]*r*.3,by,z+dz+SUNH[2]*r*.3],[x+dx+SUNH[0]*r*.4,by+r*.8,z+dz+SUNH[2]*r*.4],[x+dx+SUNH[0]*r*.15,by+r*1.5,z+dz+SUNH[2]*r*.15],r*.3,l,mul(l,1.2),1,.55,0,0,0,0);
    if(!i&&g[3]>.5)knob([x,by+r*1.7,z],r*.22+.03,up(v.aA,r*2,1.2),0,.4)}break}
  case 11:{/* one broad leaf on a short stalk, held to the light */const a=pr()*TAU,c=Math.cos(a),sn=Math.sin(a),h=q(.5,.95)*k,w=h*q(.5,.7),nn=norm([-sn,.25,c]),base=[x,y+h*.2,z],tip=[x+c*h*.25,y+h,z+sn*h*.25],mid=[x+c*h*.08,y+h*.6,z+sn*h*.08],col=lit(v.a1,[nn[0]*.5,.7,nn[2]*.5],sv,y+h*.5,q(.9,1.1)),rb=up(v.aL,h*.5,1.15);
    PS([x,y-.04,z],[x,y+h*.1,z],base,.07,on(v.aD),on(v.aD),1,.3,0,0,.2,0);const j=PS(base,mid,tip,w,col,vary(lit(v.aL,nn,sv,y+h*.5,1.1),.25),2,.4,0,h*.04,.75,0);lie(PL,j,nn);PS(base,mid,tip,.05+h*.03,rb,mul(rb,1.25),1,.6,0,h*.04,.4,0);break}
  case 2:{/* a shrub: leaves that stand up from one foot */const nb=4;for(let i=0;i<nb;i++){const h=q(.35,.8)*k,a=i*TAU/nb+q(-.4,.4),col=up(i&1?v.aL:v.a1,h*.5);blade(0,0,a,h,h*q(.3,.7),.16+h*.14,col,2,h*.05,.6)}break}
  default:{/* a rosette of fronds that arch out from the middle and come down again */
   const nb=4+(pr()<.5?1:0),a0=pr()*TAU;for(let i=0;i<nb;i++){const a=a0+i*TAU/nb+q(-.25,.25),c=Math.cos(a),sn=Math.sin(a),l=q(.5,1.05)*k,col=lit(i&1?v.aL:v.a1,[c*.4,.85,sn*.4],sv,y+l*.3,q(.85,1.1));
    PS([x+c*.05,y+.03,z+sn*.05],[x+c*l*.5,gy(c*l*.5,sn*l*.5)+l*.42,z+sn*l*.5],[x+c*l,gy(c*l,sn*l)+l*.08,z+sn*l],l*.3,vary(col,.2),vary(col,.4),2,.5,.01,l*.05,.75,0)}}}}
/* the fixed side of a region's sites: where each is, how its ground lies, and how well the ground there takes growth */
function lowSites(r){const w=r.lw,k=r.k,x0=(k%RG)*RS-WS/2,z0=(k/RG|0)*RS-WS/2,cs=RS/LG;
 for(let i=0;i<LN;i++){const x=clamp(x0+(i%LG+h2(k*LN+i,11))*cs,-236,236),z=clamp(z0+((i/LG|0)+h2(k*LN+i,23))*cs,-236,236),n=nrm(x,z),sl=1-n[1],X=x+NOX,Z=z+NOZ,n3=vn(X*.9,Z*.9),n4=fbm(X*.33+9,Z*.33,2);
  let grow=1;for(const v of S.W.volc)grow=Math.min(grow,smooth(.3,.62,Math.hypot(x-v.x,z-v.z)/v.R));
  w.X[i]=x;w.Z[i]=z;w.Y[i]=H(x,z);w.NX[i]=n[0];w.NY[i]=n[1];w.NZ[i]=n[2];w.N1[i]=fbm(X*.11,Z*.11,3);
  /* patches: bare where the small noise is high (as the ground's tint thins there), wider gaps in poor spots, none on steep ground or a cone's top */
  w.P[i]=smooth(0,.25,.68+.3*vn(X*.045+31,Z*.045+7)-n4+(n3-.5)*.1)*(1-smooth(.4,.7,sl))*grow;
  w.E[i]=smooth(.4,.58,vn(X*.16+5,Z*.16+50))*grow;   /* reeds stand in clumps along the shore */
  w.A[i]=h2(k*LN+i,37);w.K[i]=.3+3*h2(k*LN+i,53)**2}}   /* K: how many of a lineage the region must hold for this site to keep one: as a lineage dwindles its plants go one by one, not all on the day it dies out */
/* which lineage a free site goes to: each has a field of its own over the land, and the strongest there takes the site, so that one
   kind holds a patch and the patches have ragged edges */
const LLs=[],LLw=[],LRs=[],LRw=[],LSs=[],LSw=[],LIVE=new Set(),CNP=[0];
function lowPick(ss,ww,x,z,i,k,need){let best=null,bs=-1;for(let j=0;j<ss.length;j++){const s=ss[j];if(s.pop[k]<need)continue;const sc=ww[j]*(.3+vn(x*.07+s.id*13.7,z*.07+s.id*5.3)+.3*h2(i,s.id));if(sc>bs){bs=sc;best=s}}return best}
/* bring a region's sites up to date (from sync, about once a second): what no longer belongs there begins to fade, a free site that
   the ground and the region's growth allow is given to a lineage. fresh: the layer is new, so everything is drawn on together */
function lowSync(r,time,fresh,ses){const w=r.lw,k=r.k,sea=SEA;   /* ses: the rooted lineages, in the order of S.sp, where sync has them already */
 if(w.wipe){if(time-w.wipe<3.2)return;lowSites(r);w.S.fill(null);w.V.fill(null);w.D.fill(0);w.wipe=0;w.dirty=true}
 LLs.length=LLw.length=LRs.length=LRw.length=LSs.length=LSw.length=0;LIVE.clear();
 for(const s of ses||S.sp){const p=s.pop[k];if(p<.3||!ses&&!vis(s).sess)continue;LIVE.add(s);if(p<.5)continue;const i=s.inn,wt=Math.pow(p,.3);
  if(i&I.LAND){const tree=(i&I.VASC)&&s.size>(s.guild?.52:.5);LLs.push(s);LLw.push(tree?wt*.3:wt);if((i&I.VASC)&&!tree&&s.guild===1){LRs.push(s);LRw.push(s.b[0]===12?wt*4:wt)}}
  else if(s.guild<2&&!(i&I.GAS)&&(s.guild===1||(i&I.ROT))){LSs.push(s);LSw.push(s.kind==='seagrass'?wt*2.5:wt)}}
 const young=time-T0<7;
 for(let i=0;i<LN;i++){const x=w.X[i],z=w.Z[i],e=w.Y[i]-sea,zone=e>.5?0:e>-.5?1:e<-.9&&e>-14?2:3;let d=0;
  if(zone===0){const T=S.Tg+7*z/240-.38*e,sn=(1-smooth(-6,-1.5,T+(w.N1[i]-.5)*5))*(1-smooth(.5,.8,1-w.NY[i]));d=covAt(covL,x,z)*w.P[i]*(1-sn)*smooth(.5,1.8,e)}
  else if(zone===1)d=covAt(covL,x,z)*w.E[i]*.8;
  else if(zone===2)d=covAt(covS,x,z)*Math.min(1,w.P[i]*1.2)*smooth(14,7,-e)*.95*(1-.6*S.reef.c[k]);   /* a reef leaves the weed less room */
  /* nothing grows on ground that an impact or lava has scorched, until that wears off (the same texture the ground strokes darken by) */
  if(d>0&&fxLive){const o=(clamp((z/WS+.5)*FXN|0,0,FXN-1)*FXN+clamp((x/WS+.5)*FXN|0,0,FXN-1))*4;d*=1-smooth(40,130,Math.max(fxData[o],fxData[o+1]))}
  const cur=w.S[i],rw=zone<2&&S.raw[k]>0?rawAt(x,z):0;
  if(cur){
   if(w.D[i]>0){if(time-w.D[i]<3)continue;w.S[i]=null;w.V[i]=null;w.D[i]=0;w.dirty=true}
   else{/* what no longer belongs here withers over some seconds, a lineage that is gone altogether over ten: a patch of one kind does not go out like a lamp */
    if(!LIVE.has(cur)||cur.pop[k]<w.K[i]||vis(cur)!==w.V[i]||zone!==w.Zn[i]||w.A[i]>d*1.2+.04||rw>0&&tooNew(cur,rw)||zone===0&&w.TP[i]>0&&canopy(x,z)<-1e8){w.D[i]=time+Math.random()*(LIVE.has(cur)?4:10);w.dirty=true}continue}}
  if(w.A[i]>=d)continue;const ss=zone===0?LLs:zone===1?LRs:LSs;if(!ss.length)continue;
  const s=lowPick(ss,zone===0?LLw:zone===1?LRw:LSw,x,z,i,k,w.K[i]*1.6+.2);if(!s||rw>0&&tooNew(s,rw))continue;w.S[i]=s;w.V[i]=vis(s);w.Zn[i]=zone;w.D[i]=0;w.SV[i]=shadeAt(x,z);w.TP[i]=sea-.45-w.Y[i];
  /* a hanging moss hangs where a crown stands over its site: from where that crown begins (TP, which on land has no other use) */
  if(zone===0&&s.kind==='beard'&&canopy(x,z,CNP)>-1e8)w.TP[i]=Math.max(1.5,CNP[0]-w.Y[i]);
  w.T[i]=young?Math.max(time,T0+4.5)+Math.random()*2.5:time+Math.random()*(fresh?.3:2.5);w.dirty=true}}
/* a region's low growth as strokes: always the same gestures for the same site and lineage, so it can be laid out again at any time */
function lowRegion(r){const w=r.lw;w.L.n=0;lowLay(r,0,LN);w.M.sync();w.dirty=false}
function lowLay(r,i0,i1){const w=r.lw,L=w.L;PL=L;
 for(let i=i0;i<i1;i++){const s=w.S[i];w.at[i]=L.n;if(!s)continue;N3[0]=w.NX[i];N3[1]=w.NY[i];N3[2]=w.NZ[i];pr=mkRng(r.k*7919+i*131+s.id*31);PB=w.T[i];PN=0;PD=w.D[i];
  lowPlant(s,w.V[i],w.X[i],w.Y[i],w.Z[i],w.Zn[i],w.SV[i],N3,w.TP[i])}}
/* a quarter of its sites (j: 0 to 3) in the light of the hour */
function lowLit(r,j){const w=r.lw,L=w.L,q=LN/4,i0=j*q,i1=i0+q,all=L.n,from=w.at[i0],to=j<3?w.at[i1]:all;for(let i=i0;i<i1;i++)if(w.S[i])w.SV[i]=shadeAt(w.X[i],w.Z[i]);
 L.n=from;lowLay(r,i0,i1);if(L.n!==to)lowRegion(r);else{L.n=all;w.M.sync(from,to-from)}}
function lowLayer(r,time){const L=layer(1100),f=()=>new Float32Array(LN);
 r.lw={L,M:hang(strokeMesh(L,lowMat,4),8.5),S:new Array(LN).fill(null),V:new Array(LN).fill(null),Zn:new Uint8Array(LN),T:f(),D:f(),X:f(),Z:f(),Y:f(),NX:f(),NY:f(),NZ:f(),N1:f(),P:f(),E:f(),A:f(),K:f(),SV:f(),TP:f(),at:new Uint16Array(LN),dirty:false,wipe:0};
 nLow++;lowSites(r);lowSync(r,time,true);lowRegion(r)}
function lowDrop(r){scene.remove(r.lw.M);r.lw.M.geometry.dispose();r.lw=null;nLow--}
/* ---------- reefs ----------
   The heads of stone that builders leave on the bed (S.reef in sim.js): RN strokes to each, in a layer of their own for the whole world, where a head keeps its strokes,
   so that only what changed is painted again. reefSync brings them up to date about once a second and lets nothing jump: a head grows and is worn down by easing
   (RF.g, how large it shows), a region's heads take on the colours of the lineage that builds there (RF.c: five of them, its own and two to either side of its hue: reefCols), and go pale in most of a minute when none does any more.
   A head stands on the bed and never reaches the surface, whatever the sea does. */
const RN=8,REEFL=layer(1200*RN),reefMat=strokeMat(COMMON,['WORLD','MORTAL','SUBMERGE','SHOAL','LENS 1.','THIN','FORM'],{blend:true,minPx:2,uniforms:{uLod:{value:new THREE.Vector2(120,170)}}}),reefM=hang(strokeMesh(REEFL,reefMat,4),8.4),reefs=new THREE.Object3D();reefM.visible=false;scene.add(reefs);
/* The layer is one, but it is drawn region by region, so that what the eye does not see costs nothing: a mesh for each region with places in it, that reads its own
   stretch of the layer (W.reefs goes by region). reefM itself is not drawn, it only keeps the layer */
function reefMeshes(){for(const m of reefs.children)m.geometry.dispose();reefs.clear();const G=reefM.geometry,ib=reefM.userData.ib;
 RF.v=S.W.reefV;S.W.reefAt.forEach((all,k)=>{for(let at=0;at<all.length;){let to=at+1;while(to<all.length&&all[to]===all[to-1]+1)to++;const l=all.slice(at,to);at=to;   /* the places that came with an island stand at the end of the layer: a mesh of their own */
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',G.getAttribute('position'));g.setIndex(G.index);for(let j=0;j<8;j++)g.setAttribute('a'+j,new THREE.InterleavedBufferAttribute(ib,4,l[0]*RN*NF+j*4));g.instanceCount=l.length*RN;
  const m=new THREE.Mesh(g,reefMat);m.frustumCulled=false;m.renderOrder=8.4;m.userData.r=reg[k];reefs.add(m)}})}
/* which of them this frame shows, and how fine (the ranges of strokeMesh's index: a stroke in four pieces, two or one) */
const REEFP=[[0,24],[24,12],[36,6]];
function reefShow(under,zf){const any=REEFON&&!!RF.any;reefs.visible=any;if(!any)return;reefMat.uniforms.uLod.value.set(under?45:120,under?68:170);
 for(const m of reefs.children){const r=m.userData.r,v=!!RF.on[r.k]&&r.d<(under?80:200)+r.rad&&seen(r,false);m.visible=v;if(v){const p=REEFP[r.d*zf<45*gov.q?0:r.d*zf<90*gov.q?1:2];m.geometry.setDrawRange(p[0],p[1])}}}
const RF={W:null,v:0,mv:new Uint8Array(NR),g:null,t:null,c:new Float32Array(NR*15),live:new Float32Array(NR*15),on:new Uint8Array(NR),last:new Float64Array(NR),q:0,at:0,sea:0,n:0},CORALINE=[.6,.57,.5];let REEFON=true;
function reefCols(s,v){const h=hueOf(s);return[v.a1,v.aL,v.aA,mul(hsl(h+55,.55,.56),.62),mul(hsl(h-65,.5,.6),.62)]}
/* one head: form 0 round, 1 shelves, 2 branches, 3 a fan; g how large (0 to 1), top how high it may stand, C its colours, sv how much sun. At most RN strokes */
function reefHead(form,x,y,z,g,top,C,sv){const k=pr(),m=pr(),main=k<.36?0:k<.5?1:k<.64?2:k<.83?3:4,c0=mix3(C[main],C[0],.25*m),c1=mix3(C[1],C[main],.55),c2=C[main===2?0:2],a0=pr()*TAU,room_=Math.max(.05,top),S1=(1.05+1.15*pr()*pr())*Math.pow(g,.8);
 if(form===0){/* a round head: one round touch for its bulk, curved ones that go over it and say that it is round, a few bosses */
  const r=1.25*S1,h=Math.min(r,room_),b=lit(mul(c0,.8),[SUNH[0]*.3,.5,SUNH[2]*.3],sv,y+h*.4);PS([x,y-h,z],[x+.02,y,z],[x,y+h,z],r*2,b,vary(b,.2),3,.2,0,0,.1,0);
  for(let i=0;i<5;i++){const a=a0+i*1.257,ca=Math.cos(a),sa=Math.sin(a),t=i?q(.35,.75):0,e=r*q(.45,.65),px=x+ca*r*t,pz=z+sa*r*t,py=y+h*(i?Math.sqrt(1-t*t):1),c=lit(mix3(c0,c1,.3+.7*pr()),[ca*t,.35+.6*(1-t),sa*t],sv,py,1.05);
   PS([px-sa*e,py-h*.22,pz+ca*e],[px+ca*r*.06,py+h*.03,pz+sa*r*.06],[px+sa*e,py-h*.22,pz-ca*e],r*q(.3,.45),vary(c,.12),vary(c,.3),2,.45,0,0,.1,0)}
  for(let i=0;i<2;i++){const a=a0+q(0,TAU),d=r*q(.2,.6),e=r*q(.1,.17),c=lit(c2,[SUNH[0]*.4,.8,SUNH[2]*.4],sv,y+h,1.08),px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d,py=Math.min(y+h*Math.sqrt(1-d*d/r/r),y+room_-e);PS([px,py-e,pz],[px+e*.2,py,pz],[px,py+e,pz],e*2,c,vary(c,.3),3,.25,0,0,.15,0)}return}
 if(form===1){/* shelves: plates one over the other on a short foot, each wider than it is thick, with a pale rim */
  const h=Math.min(1.5*S1,room_*.9),ft=lit(mul(c0,.85),[0,.5,.6],sv,y+h*.4);PS([x,y-.1,z],[x,y+h*.4,z],[x,y+h*.75,z],.34*S1,ft,vary(ft,.2),3,.3,0,0,0,0);
  for(let i=0;i<3;i++){const t=(i+1)/3,a=a0+i*2.3,l=S1*q(.75,1.15)*(1.1-.2*i),ox=Math.cos(a)*l*.45,oz=Math.sin(a)*l*.45,cx=x+ox,cz=z+oz,py=y+h*(.25+.72*t),ex=-Math.sin(a)*l,ez=Math.cos(a)*l,c=lit(i===1?c1:c0,[0,.95,.1],sv,py,.85+.12*i),rm=lit(i===2?c2:c1,[ox,.5,oz],sv,py,1.15);
   const j=PS([cx-ex,py,cz-ez],[cx,py+.06,cz],[cx+ex,py,cz+ez],l*1.35,vary(c,.12),vary(c,.3),3,.25,0,0,.2,0);lie(PL,j,[.12*Math.cos(a),1,.12*Math.sin(a)]);
   PS([cx-ex*.9,py-.04,cz-ez*.9],[cx+ox*1.5,py-.08,cz+oz*1.5],[cx+ex*.9,py-.04,cz+ez*.9],.14+.1*S1,rm,vary(rm,.3),2,.3,0,0,.1,0)}return}
 if(form===2){/* branches: short antlers that spread from one foot, light at the tips */
  for(let i=0;i<4;i++){const a=a0+i*1.57+q(-.4,.4),l=S1*q(.9,1.5),h=Math.min(l*q(.7,1.15),room_-.1),d=l*q(.35,.75),tx=x+Math.cos(a)*d,tz=z+Math.sin(a)*d,c=lit(i&1?c1:c0,[Math.cos(a)*.4,.75,Math.sin(a)*.4],sv,y+h*.6);
   PS([x,y-.1,z],[x+Math.cos(a)*d*.6,y+h*.35,z+Math.sin(a)*d*.6],[tx,y+h,tz],.2+.14*S1,vary(c,.15),vary(c,.3),0,.3,0,0,.15,0);
   const a2=a+q(.6,1.1)*(i&1?1:-1),e=l*.42,tp=lit(i===0?c2:mix3(c1,WHITE,.35),[0,1,0],sv,y+h,1.12),bx=x+Math.cos(a)*d*.75,bz=z+Math.sin(a)*d*.75,by=y+h*.6;PS([bx,by,bz],[bx+Math.cos(a2)*e*.6,by+Math.min(e*.4,h*.2),bz+Math.sin(a2)*e*.6],[bx+Math.cos(a2)*e*.8,Math.min(by+e,y+h),bz+Math.sin(a2)*e*.8],.13+.1*S1,tp,vary(tp,.3),0,.3,0,0,.2,0)}return}
 /* a fan: ribs in one plane, that go a little with the water */
 const d=[Math.cos(a0),Math.sin(a0)],l=Math.min(1.75*S1,room_);for(let i=0;i<7;i++){const t=(i/6-.5)*2.3+q(-.1,.1),o=l*q(.8,1),sx=Math.sin(t)*o,sy=Math.cos(t)*o,c=lit(i===3?c2:i&1?c1:c0,[d[1]*.5,.7,d[0]*.5],sv,y+l*.5,q(.9,1.1));PS([x,y-.05,z],[x+d[0]*sx*.4,y+sy*.55,z+d[1]*sx*.4],[x+d[0]*sx,y+sy,z+d[1]*sx],o*.2+.06,c,vary(c,.35),2,.4,0,o*.05,.6,0)}}
function reefPaint(i){const o=S.W.reefs[i],g=RF.g[i],a=REEFL.a,f0=i*RN,y=H(o.x,o.z),top=SEA-.5-y,sc=g*smooth(.2,1,top),k=o.k*15;REEFL.n=f0;
 if(sc>.01&&RF.on[o.k]){PL=REEFL;PB=RF.t[i];PN=0;PD=0;pr=mkRng(SEEDW*31+i*977+5);const c=j=>[RF.c[k+j],RF.c[k+j+1],RF.c[k+j+2]];reefHead(S.reef.f[i],o.x,y-.05,o.z,sc,top,[c(0),c(3),c(6),c(9),c(12)],shadeAt(o.x,o.z))}
 for(let n=REEFL.n;n<f0+RN;n++)a.fill(0,n*NF,n*NF+NF);REEFL.n=RF.n}
function reefSync(time,fresh){const B=S.reef,W=S.W,n=W.reefs.length;
 if(RF.W!==W||fresh){RF.W=W;RF.g=Float32Array.from(B.z,z=>z/250);RF.t=new Float32Array(B.z.length).map(()=>T0+4.5+Math.random()*2.5);RF.on.fill(0);RF.n=n*RN;RF.at=time;REEFL.a.fill(0);REEFL.n=RF.n;fresh=true;reefMeshes()}
 if(RF.v!==W.reefV){RF.n=REEFL.n=n*RN;reefMeshes()}
 const dt=clamp(time-RF.at,0,5),all=fresh||Math.abs(SEA-RF.sea)>.12;RF.at=time;if(all)RF.sea=SEA;let changed=0,any=false;RF.q++;
 W.reefAt.forEach((l,k)=>{let has=false;for(const i of l)if(B.z[i]||RF.g[i]>.005){has=true;break}if(!has)return;any=true;
  /* its colours: of the lineage that builds here, or those gone pale. They go a step of the way each time, far from the eye each fourth time */
  const s=B.by[k]?S.sp.find(q=>q.id===B.by[k]):null,o=k*15;let move=false;
  if(s){reefCols(s,vis(s)).forEach((c,j)=>{for(let e=0;e<3;e++)RF.live[o+j*3+e]=c[e]})}else if(!RF.on[k])for(let e=0;e<15;e++)RF.live[o+e]=CORALINE[e%3];
  if(!RF.on[k]||(k&3)===(RF.q&3)||Math.hypot(rcx(k)-cam.x,rcz(k)-cam.z)<100){let far=0;const step=RF.on[k]?clamp((time-RF.last[k])/16,0,1):1,w=s?0:.72;for(let e=0;e<15;e++){const t=RF.live[o+e]*(1-w)+CORALINE[e%3]*w*(1.1-.1*(e/3|0)),d=t-RF.c[o+e];if(Math.abs(d)>.004||step===1){far=1;RF.c[o+e]+=d*step}}if(far)move=true;RF.on[k]=1;RF.last[k]=time}
  for(const i of l){const d=B.z[i]/250-RF.g[i];let g=false;if(d!==0){if(RF.g[i]===0&&!fresh)RF.t[i]=time-9;RF.g[i]+=clamp(d,-.2*dt,.016*dt+.1*d*(d>.2?1:0));if(Math.abs(d)<.002)RF.g[i]=B.z[i]/250;g=true}
   if(g||move||all||RF.mv[k]){reefPaint(i);changed++;if(changed<60&&!all)reefM.sync(i*RN,RN)}}});
 RF.any=any;RF.mv.fill(0);if(all||changed>=60)reefM.sync()}
/* the ground under a region moved: its low growth fades, and is laid out again on the new ground */
function lowWipe(r,time){const w=r.lw;w.wipe=time;for(let i=0;i<LN;i++)if(w.S[i])w.D[i]=w.D[i]>0?Math.min(w.D[i],time):time;w.dirty=true}
/* ---------- for the camera: how high the plants stand at a place, and something alive to look at ---------- */
const tall=s=>{const i=s.inn;if(s.guild>=2)return 1.5;if(i&I.LAND)return(i&I.VASC)&&s.size>(s.guild?.52:.5)?(4+s.size*12)*(s.guild&&s.b[0]===1?.8:1.25):1.5;return s.guild===1&&!(i&I.GAS)&&s.b[0]!==6&&s.size>.5?4+s.size*14:1.5};
/* the top of the trees round a point, or far below if there are none: an eye inside a crown sees only a wall of leaves.
   With out, out[0] is also set to the height at which the lowest crown there begins (far above if there are no trees). */
export function canopy(x,z,out){const ci=clamp(Math.floor((x+WS/2)/RS),0,RG-1),cj=clamp(Math.floor((z+WS/2)/RS),0,RG-1);let top=-1e9,base=1e9;
 for(let j=Math.max(0,cj-1);j<=Math.min(RG-1,cj+1);j++)for(let i=Math.max(0,ci-1);i<=Math.min(RG-1,ci+1);i++){const b=(j*RG+i)*SLOTS;
  for(let q=b;q<b+SLOTS;q++){const h=slotH[q];if(h<3.5||!slotS[q]||slotY[q]<SEA)continue;const d=Math.hypot(slotX[q]-x,slotZ[q]-z),r=2+h*.5;if(d<r){top=Math.max(top,slotY[q]+h*Math.min(1.05,2.1*(1-d/r)));base=Math.min(base,slotY[q]+h*.36)}}}
 if(out)out[0]=base;return top}
/* With id: one of that lineage near (x,z), an animal in view or else a rooted plant. Without: the most watchable animal
   there, a swimmer if water is set, a walker or flyer if not. An animal is returned as it is, so its x, y, z keep moving. */
export function subject(id,x,z,water,rad=45,prev=null){let best=null,bs=-1e9;STAR=id;
 /* the quiet world: the animals of the simulation are not drawn. An animal lineage, or a look for something alive, is answered with a group of calmLife: birds, a herd, fish */
 if(CALM){let kind=0;if(id){const s=SPID.get(id);if(s){const v=vis(s),m=v.sess||!v.mv?0:v.mv[0];kind=(s.inn&I.FLIGHT)?5:m>=4?4:m>=1?2:0}}else kind=water?2:4;
  if(kind){const R=id?170:rad*2.4;for(const L of kind===5?[FLK]:kind===4?[HRD]:[SCH,POD])for(const g of L){if(!g.placed||g.go||g.sc<.5)continue;const d=Math.hypot(g.x-x,g.z-z);if(d>R)continue;const sc=(1.3-d/R)*(g===prev?1.4:1);if(sc>bs){bs=sc;best=g}}
   return best}}
 /* an eye over the water sees what is under it the less the deeper it is (SUBMERGE in brush.js), so from there the ones near the surface are the ones to watch */
 const air=cam.y>SEA,dim=y=>air&&y<SEA?.25+.75*Math.exp((y-SEA)*.17):1;
 if(!CALM)for(const a of actors){if(a.dying||a.sc<.3)continue;if(id?a.s.id!==id:(a.m<1||(water?a.m>3:a.m<4)))continue;const d=Math.hypot(a.x-x,a.z-z);if(d>rad)continue;
  let sc=(id?1:Math.min(a.L,4)*(a.m===5?.5:1))*(1.3-d/rad)*(a===prev?1.25:1)*(a.hunt&&id?1.5:1)*dim(a.y);if(sc<=bs)continue;   /* it stays with the one it has, unless another is clearly better */
  /* a walker in the open can be seen, one under the trees is leaves from above; and with open sky near by, a clearing or a shore, there is room for the eye to come down */
  if(a.m===4){let open=0;for(let i=0;i<6;i++)if(canopy(a.x+Math.cos(i*TAU/6)*13,a.z+Math.sin(i*TAU/6)*13)<-1e8)open++;sc*=(canopy(a.x,a.z)>-1e8?.3:1)*(.45+.55*open/6)}
  if(sc>bs){bs=sc;best=a}}
 if(!CALM)for(const h of SHOALS){if(h.dying||h.sc<.3||(id?h.s.id!==id:(water?h.m>3:h.m<4)))continue;const d=Math.hypot(h.x-x,h.z-z);if(d>rad)continue;
  const sc=2.4*(1.3-d/rad)*(h===prev?1.25:1)*(h.m===4&&canopy(h.x,h.z)>-1e8?.4:1)*dim(h.y);if(sc>bs){bs=sc;best=h}}
 /* a fast one cannot be followed closely without swinging the camera about. A school keeps together round one point, and its
    middle is steady where one fish is not; it stays with the school it has. A fast loner is returned as it is: the eye stands further back */
 if(best&&best.school&&best.spd>1.2){const T=new Map();
  for(const a of actors)if(a.s===best.s&&a.school&&!a.dying&&Math.hypot(a.x-x,a.z-z)<rad+25){let t=T.get(a.key);if(!t)T.set(a.key,t={n:0,x:0,y:0,z:0,vx:0,vz:0,key:a.key});t.n++;t.x+=a.x;t.y+=a.y;t.z+=a.z;t.vx+=a.hx*a.spd;t.vz+=a.hz*a.spd}
  let pick=prev&&prev.flock?T.get(prev.key):null;if(!pick||pick.n<2){let bn=-1;for(const t of T.values()){const sc=t.n*(1.3-Math.hypot(t.x/t.n-x,t.z/t.n-z)/(rad+25));if(sc>bn){bn=sc;pick=t}}}
  if(pick)return{x:pick.x/pick.n,y:pick.y/pick.n,z:pick.z/pick.n,L:best.L,m:best.m,spd:best.spd,hx:pick.vx/pick.n/best.spd,hz:pick.vz/pick.n/best.spd,flock:true,key:pick.key,n:pick.n}}   /* hx, hz: the way the school is heading, shorter than one where its fish disagree */
 if(best||!id)return best;
 for(let i=0;i<NS;i++){const s=slotS[i];if(!s||s.id!==id||slotD[i]>0||slotG[i]>0)continue;const d=Math.hypot(slotX[i]-x,slotZ[i]-z);const ds=air?d+Math.max(0,SEA-slotY[i]-slotH[i])*3:d;if(d<rad*2&&-ds>bs){bs=-ds;best={x:slotX[i],y:slotY[i]+slotH[i]*.55,z:slotZ[i],L:Math.max(1.5,slotH[i]*.8),m:slotY[i]<SEA?3:4,rooted:true}}}   /* of rooted things in the sea, from the air: one in the shallows before a nearer one in the deep */
 return best}
/* How many animals of a lineage a region shows next to the eye: more where more live, and of swimmers as many as the region
   has water for (its full number where half of it is deep enough). A lineage too thin to show anywhere, as every new one is,
   is still seen where it is densest: the first of a kind are few, but they are there to be found. */
const thinK=new Map();
function showN(s,v,k){const p=s.pop[k],m=v.mv[0],room=m<=3?Math.min(1,2*wetRoom(k,v.nd)):1;
 if(p>=.6)return Math.min(v.L>2.4||v.crowd?1:s.v[5]>.35&&(m===2||m===5)?4:2,Math.ceil(.4*Math.sqrt(p)))*room;
 if(m<1||!s.est||s.pop[s.kmax|0]>=.6)return 0;
 /* it keeps to the region it was first shown in while any of it lives there: where a thin lineage is densest changes from tick to tick */
 let t=thinK.get(s.id);if(t===undefined||!(s.pop[t]>.05)){t=s.kmax|0;thinK.set(s.id,t)}
 return k===t&&p>.05&&room>=.5?2:0}
/* The region in which a lineage can best be seen, or -1 while it cannot be seen anywhere: for an animal the region that
   shows most of it (showN), for a rooted kind the region where most of it stands. Of regions that are as good, one near (x,z). */
export function whereToSee(s,x,z,q){const v=vis(s),cnt=new Float32Array(NR),vq=q&&vis(q);   /* q: and best where this one is seen as well, the quarry of a hunter */
 if(v.sess){for(let i=0;i<NS;i++)if(slotS[i]===s&&!(slotD[i]>0))cnt[i/SLOTS|0]++}
 else if(v.mv)for(let k=0;k<NR;k++){cnt[k]=showN(s,v,k);if(v.mv[0]===4&&cnt[k]>0){let dry=0;for(let i=k*RGN,e=i+RGN;i<e;i++)if(regH[i]>SEA+.25)dry++;cnt[k]*=Math.min(1,.15+2*dry/RGN)}}   /* a walker is best seen where its region is land, not a tidal flat it wades through */
 if(vq&&vq.mv)for(let k=0;k<NR;k++)if(cnt[k]>0)cnt[k]=showN(q,vq,k)>=.5?cnt[k]+2:cnt[k]*.5;
 let bk=-1,bs=0;for(let k=0;k<NR;k++){if(cnt[k]<.5)continue;const d=Math.hypot(rcx(k)-x,rcz(k)-z),sc=(Math.min(cnt[k],4)+s.pop[k]*.002)*(d<150?1:Math.max(.45,1-(d-150)/400));if(sc>bs){bs=sc;bk=k}}
 return bk}
/* the chimneys of the deep vents */
function paintFixed(){FIXED.n=0;PL=FIXED;PD=0;PN=0;PB=T0+3;
 /* a chimney is built up, not cut out: narrow strokes standing round an axis and closing toward the top, ledges of rust and sulphur
    across them, a warm rim at the mouth. No sun comes down here; the side turned to the vent takes its glow */
 for(const v of S.W.vents){pr=mkRng((v.x*31+v.z*17)|0);for(let i=0;i<5;i++){
  const dx=i?q(-2.1,2.1):q(-.4,.4),dz=i?q(-2.1,2.1):q(-.4,.4),bx=v.x+dx,bz=v.z+dz,y=H(bx,bz),h=i?1.6+pr()*3.2:4.2+pr()*2.6,w=(i?.7:1)*q(.9,1.25),lx=q(-.25,.25)-dx*.08,lz=q(-.25,.25)-dz*.08,dl=Math.hypot(dx,dz)+.01;
  for(let j=0;j<4;j++){const a=j*TAU/4+q(-.5,.5),ca=Math.cos(a),sa=Math.sin(a),ox=ca*w*.3,oz=sa*w*.3,warm=i?.3+.9*Math.max(0,-(ca*dx+sa*dz)/dl):.75,
    c=mad(lit(VROCK,[ca*.5,.5,sa*.5],1,y+h*.5,q(.65,1.15)),VENTL,warm);
   PS([bx+ox,y-1.2,bz+oz],[bx+ox*.9+lx*.5+q(-.12,.12),y+h*.5,bz+oz*.9+lz*.5],[bx+ox*.35+lx,y+h*q(.86,1),bz+oz*.35+lz],w*q(.42,.6),c,vary(c,.45),0,q(.3,.5),0,0,0,0)}
  for(let j=h>3.5?3:2;j>0;j--){const t=q(.2,.85),yy=y+h*t,ww=w*(1-.55*t)*.5,a=pr()*TAU,ex=Math.cos(a)*ww,ez=Math.sin(a)*ww,cx=bx+lx*t,cz=bz+lz*t,c=mad(lit(pr()<.5?VRUST:VSULPH,[0,.8,0],1,yy,q(.7,1.1)),VENTL,.8);
   PS([cx-ex,yy,cz-ez],[cx,yy+q(.03,.1),cz],[cx+ex,yy+q(-.05,.05),cz+ez],q(.2,.34),c,vary(c,.4),3,.3,0,0,0,0)}
  const yy=y+h*.97,c=mad(lit(VRUST,[0,1,0],1,yy),VENTL,2.6),r=w*.22;PS([bx+lx-r,yy,bz+lz],[bx+lx,yy+.08,bz+lz],[bx+lx+r,yy,bz+lz],.26,c,vary(c,.3),3,.2,0,0,0,i?.25:.5)}}
 fixedM.sync()}

/* ---------- things that move: gathered again every frame ---------- */
const MOVING=layer(16000),GLOW=layer(7000);
const movingM=hang(strokeMesh(MOVING,strokeMat(COMMON,['WORLD','SUBMERGE','LENS 1.','FORM','SOFT']),4),8),glowM=hang(strokeMesh(GLOW,strokeMat(COMMON,['WORLD','SUBMERGE'],{add:true,minPx:2}),1),9);
export const actors=[];let MAXA=720,STAR=0;const T3=[0,0,0],groups=new Map();   /* STAR: the lineage the eye has come for (subject). It is given its animals even where the world is full of them */
function glow(x,y,z,size,c,al){const k=al*1.25;C1[0]=c[0]*k;C1[1]=c[1]*k;C1[2]=c[2]*k;const i=put(GLOW,x-cU[0]*size,y-cU[1]*size,z-cU[2]*size,x,y,z,x+cU[0]*size,y+cU[1]*size,z+cU[2]*size,size*2,C1,C1,5,0,0,1,.5);if(i>=0)GLOW.a[i+27]=1}
/* A place for an animal in its region. A swimmer needs water for the whole of its body: a.nd deep, and it keeps a.dr away from
   the bed and from the surface. One that is on its way (from) only takes a place it can reach in such water in a straight
   line, so nothing sets out across a beach or a spit of land. */
function findSpot(a,out,from){
 const m=a.m,cx=rcx(a.k),cz=rcz(a.k),sea=SEA,sp=m===5?3:1.5;
 for(let i=0,n=a.v.zone?24:6;i<n;i++){   /* a place of its own is a narrow band, and takes more looking for */const x=clamp(cx+(Math.random()-.5)*RS*sp,-234,234),z=clamp(cz+(Math.random()-.5)*RS*sp,-234,234),g=H(x,z);
  if(m<=3){if(g>sea-a.nd)continue;
   if(from){let ok=true;for(let j=1;j<6&&ok;j++)ok=H(a.x+(x-a.x)*j/6,a.z+(z-a.z)*j/6)<sea-a.nd*.8;if(!ok)continue}
   let lo=g+a.dr,hi=sea-a.dr;if(a.hi)lo=Math.max(lo,sea-6);if(a.lo)hi=Math.min(hi,g+5);out[0]=x;out[2]=z;out[1]=m===3?g+.15:lo+Math.random()*(hi-lo);return true}
  if(m===4&&a.v&&a.v.zone===4){if(g<sea-.4||g>sea+.15)continue;out[0]=x;out[1]=g;out[2]=z;return true}   /* a wader stands in water up to its knees */
  if(m===4){if(g<sea+.25)continue;
   if(a.v.zone===1){/* up in a crown, and on its way only to a place in the same crown or one that touches it */
    let X=x,Z=z;if(from){const an=Math.random()*TAU,r=1+Math.random()*2.5;X=a.x+Math.cos(an)*r;Z=a.z+Math.sin(an)*r;if(canopy((a.x+X)/2,(a.z+Z)/2)<-1e8)continue}
    const c=canopy(X,Z);if(c<-1e8)continue;out[0]=X;out[1]=c-.1;out[2]=Z;return true}
   if(a.v.zone===2&&g>sea+1.6||a.v.zone===3&&g>sea+1.2)continue;
   out[0]=x;out[1]=g;out[2]=z;return true}
  const fy=a.v?a.v.fly:0;out[0]=x;out[1]=Math.max(g,sea)+(fy===1?.8+Math.random()*2:fy===2?24+Math.random()*22:Math.max(5,a.al+1)+Math.random()*(a.al>2?26:20));out[2]=z;return true}
 return false}
/* how much of a region's water is deep enough: the ground at 25 points of the area its animals roam, kept until the land changes */
const RGN=25,regH=new Float32Array(NR*RGN);
function regGround(a=0,b=NR){for(let k=a;k<b;k++)for(let i=0;i<RGN;i++)regH[k*RGN+i]=H(clamp(rcx(k)+((i%5+.5)/5-.5)*RS*1.5,-234,234),clamp(rcz(k)+(((i/5|0)+.5)/5-.5)*RS*1.5,-234,234))}
function wetRoom(k,nd){let c=0;const lim=SEA-nd;for(let i=k*RGN,e=i+RGN;i<e;i++)if(regH[i]<lim)c++;return c/RGN}
function spawn(s,k,key,time){
 const v=vis(s),mv=v.mv,a={s,v,k,key,m:mv[0],x:0,y:0,z:0,hx:1,hy:0,hz:0,tx:0,ty:0,tz:0,tt:0,ph:Math.random()*TAU,sc:0,dying:false,sd:Math.random(),born:time+Math.random()*1.5,
  L:v.L*(Math.random()<.22?.5+.25*Math.random():.82+.4*Math.random()),hi:mv[0]<3&&(s.guild===1||mv[0]===2&&s.nic===2),lo:mv[0]<3&&(s.guild===0||mv[0]===2&&s.nic===0),al:2,lit:false,spd:0,turn:0,freq:0,ox:0,oy:0,oz:0,school:false,dr:0,nd:1.3,g:0,av:0,camp:false,cb:false,cl:0,ck:0,ct:time+1+Math.random()*7,cx:0,cy:0,cz:0,hunt:null,run:-1,sp:0,roll:0,gx:0,gy:0,gz:0,safe:time+6+Math.random()*25,eat:0,down:0,et:0,gr:false,fed:false,carry:null,psh:0};
 a.camp=v.F.mind&&a.m===4&&(a.sd*97|0)%4===0;a.lit=v.F.mind&&a.m!==4&&(a.sd*53|0)%2===0;
 /* what floats on gas keeps clear of the ground by what hangs under it */
 if(a.m===5&&v.F.gas)a.al=2+a.L*(v.pl||v.F.plan===1||v.F.plan===4?a.L<8?2.9:1.9:.7);
 a.dr=.3+.3*a.L;if(a.m<3)a.nd=Math.max(1.3,2*a.dr+.3);
 if(!findSpot(a,T3)||a.L>2.2&&Math.hypot(T3[0]-cam.x,T3[1]-cam.y,T3[2]-cam.z)<Math.min(34,8+a.L*2.5))return null;   /* nothing large comes up right before the eye */
 a.x=a.tx=T3[0];a.y=a.ty=T3[1];a.z=a.tz=T3[2];a.g=H(a.x,a.z);const an=Math.random()*TAU;a.hx=Math.cos(an);a.hz=Math.sin(an);
 a.spd=mv[1]*(a.m===2||a.m===4?.6+a.L*.25:1)*(.8+.4*Math.random());a.turn=a.m===5?(v.F.gas?.3:.8):a.m===2?1.6:1.2;a.freq=a.m<2?1:v.F.gas&&a.m===5?clamp(2.4/Math.sqrt(a.L),.5,1.6):clamp(5/Math.sqrt(a.L),1.2,9);
 a.sp=a.spd;a.school=(a.m===2||a.m===5)&&s.v[5]>.35;if(a.school){const r=2+a.L;a.ox=(Math.random()-.5)*r*2;a.oy=(Math.random()-.5)*r;a.oz=(Math.random()-.5)*r*2}
 actors.push(a);return a}
function stepActor(a,dt,now){
 /* one that a flyer has taken up hangs under it until it is gone */
 if(a.carry){const c=a.carry;a.ct+=dt;const k=Math.min(1,dt*(1+4*Math.min(1,a.ct)));a.x+=(c.x-a.x)*k;a.y+=(c.y-.3*c.L-a.y)*k;a.z+=(c.z-a.z)*k;if(a.dying)a.sc-=dt*.35;return}
 a.tt-=dt;const led=a.run>=0;   /* led: a hunt says where it goes and how fast (gx, gy, gz, run) */
 /* a walker on its skeleton does not go on and on: now and then it stands a few seconds, and looks about */
 let hold=false;if(TRIAL&&a.G&&!led&&now-a.G.t<.5&&!(a.et>now)){if(!(a.pn>0))a.pn=now+3+Math.random()*10;if(now>a.pn){a.pe=now+1.5+Math.random()*3.5;a.pn=a.pe+5+Math.random()*12}hold=now<a.pe}
 if(led){a.tx=a.gx;a.ty=a.gy;a.tz=a.gz;a.et=0;a.gr=false}
 let dx=a.tx-a.x,dy=a.ty-a.y,dz=a.tz-a.z,d=Math.hypot(dx,dy,dz);
 if(!led&&!(a.et>now)&&(d<1+a.L*.5||a.tt<0)){
  if(a.gr&&a.tt>=0){a.gr=false;a.et=now+4+Math.random()*5;a.tt=a.et-now+.1}   /* it has come to a plant: it stays and eats */
  else if(a.school){let g=groups.get(a.key);if(!g||g.until<now){if(!g){g={x:0,y:0,z:0,until:0};groups.set(a.key,g)}if(findSpot(a,T3,true)){g.x=T3[0];g.y=T3[1];g.z=T3[2]}else{g.x=a.x;g.y=a.y;g.z=a.z}g.until=now+7+Math.random()*8}
   a.tx=g.x+a.ox;a.ty=g.y+a.oy;a.tz=g.z+a.oz;a.tt=g.until-now+.2;
   /* its own place in the school has to be in the water too */
   if(a.m===2){const gg=H(a.tx,a.tz);if(gg>SEA-a.nd){a.tx=g.x;a.ty=g.y;a.tz=g.z}else a.ty=clamp(a.ty,gg+a.dr,SEA-a.dr)}}
  else if((a.v.zone===1||a.v.zone===4)&&(a.rs=!a.rs)){a.et=now+6+Math.random()*14;a.tt=a.et-now+.1}   /* a climber sits a while where it has come to, a wader stands and fishes */
  else if(a.m===4&&errand(a))a.tt=12+Math.random()*8;
  else{if(findSpot(a,T3,true)){a.tx=T3[0];a.ty=T3[1];a.tz=T3[2]}a.tt=5+Math.random()*10}
  dx=a.tx-a.x;dy=a.ty-a.y;dz=a.tz-a.z;d=Math.hypot(dx,dy,dz)}
 if(a.m>=3&&a.m<=4)dy=0;
 if(d>.05){const k=Math.min(1,a.turn*(led?2.2:1)*dt);a.hx+=(dx/d-a.hx)*k;a.hy+=(dy/d-a.hy)*k;a.hz+=(dz/d-a.hz)*k;const n=Math.hypot(a.hx,a.hy,a.hz)||1;a.hx/=n;a.hy/=n;a.hz/=n}
 a.sp+=((led?a.run:a.et>now||hold?0:a.spd*(a.amb||1)*(d<1.5?.3:1))-a.sp)*Math.min(1,dt*(led?2:3));
 const sp=a.sp;let nx=a.x+a.hx*sp*dt,nz=a.z+a.hz*sp*dt,g=H(nx,nz);a.y+=a.hy*sp*dt;
 if(led&&(a.m===4?g<SEA+.15&&g<a.g:a.m===3&&g>SEA-.7&&g>a.g)){nx=a.x;nz=a.z;g=a.g}   /* no one is chased out of the place it can live in */
 if(a.m<3){
  /* a swimmer does not go where the water gets too shallow for it: it stops short, and a fast one that sees the shallows
     coming turns off to the deeper side before it is there */
  const lim=SEA-a.nd*.75;let shy=g>lim&&g>a.g;
  if(shy){nx=a.x;nz=a.z;g=a.g}else if(a.m===2){const la=1.5+a.L+sp;shy=H(a.x+a.hx*la,a.z+a.hz*la)>lim}
  if(shy&&now>a.av){a.av=now+1.2;
   if(a.m===2){const r=4+a.L*1.5,lx=a.x-(a.hx*.4+a.hz)*r,lz=a.z-(a.hz*.4-a.hx)*r,rx=a.x-(a.hx*.4-a.hz)*r,rz=a.z-(a.hz*.4+a.hx)*r,left=H(lx,lz)<H(rx,rz);
    a.tx=left?lx:rx;a.tz=left?lz:rz;a.ty=a.y;a.tt=1.5+Math.random()*2}
   else a.tt=-1}}
 a.x=nx;a.z=nz;a.g=g;
 /* a walker in the water, or a crawler out of it, looks for another place: now and then, not anew with every frame */
 /* What is large keeps clear of the eye: it makes for a place further off and is eased away meanwhile; one the eye has run into all the same fades */
 if(a.L>1.3){const cx=a.x-cam.x,cy=a.y+.3*a.L-cam.y,cz=a.z-cam.z,R=SHY&&a.m>3?Math.min(38,8+a.L*7):Math.min(30,3.5+a.L*2.5),dd=Math.hypot(cx,cy,cz);let want=0;   /* SHY (a trial, with the eye that keeps its distance): on land and in the air from further off */
  if(dd<R&&!a.v.up){want=(1-dd/R)*(a.m===4||a.m===3?1.6:3+a.L*.5);if(!led&&now>a.av&&a.hx*cx+a.hz*cz<0){const h=Math.hypot(cx,cz)||1;a.av=now+2;a.tx=a.x+cx/h*16;a.tz=a.z+cz/h*16;a.ty=a.y+(a.m===5?4:0);a.tt=6}
   if(dd<1.5+a.L*.85)a.dying=true}
  a.psh+=(want-a.psh)*Math.min(1,dt*.8);if(a.psh>.02&&dd>.1){const k=a.psh*dt/dd,qx=a.x+cx*k,qz=a.z+cz*k,qg=H(qx,qz);if(a.m===5||(a.m===4?qg>SEA+.2:qg<SEA-a.nd)){a.x=qx;a.z=qz;a.g=g=qg;if(a.m===5)a.y+=Math.max(0,cy)*k}}}
 if(a.m===4){if(a.v.zone===1){const c=canopy(a.x,a.z);if(c>-1e8)a.y+=(c-.1-a.y)*Math.min(1,dt*1.5);else a.dying=true}else a.y=g;if(g<SEA-(a.v.zone===4?.5:.2)&&now>a.av){a.av=now+1.5;a.tt=-1}}else if(a.m===3){a.y=g+.15;if(g>SEA-.6&&now>a.av){a.av=now+1.5;a.tt=-1}}
 else if(a.m<3){
  /* held between the bed and the surface it levels out, and where the water has gone from under it (the sea fell, the land rose) it fades */
  const lo=g+a.dr,hi=SEA-a.dr;let held=false;if(a.y<lo){a.y=lo;held=a.hy<0}if(a.y>hi){a.y=hi;held=a.hy>0}
  if(held)a.hy-=a.hy*Math.min(1,6*dt);if(g>SEA-a.nd*.4)a.dying=true}
 else{const fl=Math.max(g,SEA)+(led?.5:a.v.fly===1?.6:a.al);if(a.y<fl)a.y+=Math.min(fl-a.y,(1+a.spd)*2*dt)}
 a.ph+=dt*a.freq*clamp(a.sp/(a.spd+.01),.12,1.9)*(1-a.down);a.eat+=((a.et>now||a.fed?1:0)-a.eat)*Math.min(1,dt*1.8);
 /* a roller goes part of its way rolled up in its shell, and all of it when it is chased */
 if(a.v.kind==='roller'){const on=a.down<.01&&!(a.et>now)&&(led||Math.sin(now*.16+a.sd*40)>.3);a.roll=clamp(a.roll+(on?dt:-dt),0,1)}
 if(a.dying)a.sc-=dt*(a.down>.5?.25:.5);else if(a.sc<1)a.sc=Math.min(1,a.sc+dt*.35)}
/* where a walker goes when it has no reason to go anywhere: one that eats plants to a plant, and one of a people that keeps herds to its animals */
function errand(a){const s=a.s;if(a.v.zone)return false;
 if(a.v.F.mind&&s.herd&&Math.random()<.6){let b=null,bd=45;for(const o of actors)if(o.s.id===s.herd&&!o.dying){const d=Math.hypot(o.x-a.x,o.z-a.z);if(d<bd){bd=d;b=o}}
  if(b&&b.g>SEA+.3){a.tx=b.x+(Math.random()-.5)*5;a.tz=b.z+(Math.random()-.5)*5;a.ty=H(a.tx,a.tz);return true}}
 if(s.guild===2&&Math.random()<.6)for(let n=0;n<4;n++){const i=a.k*SLOTS+(Math.random()*SLOTS|0),p=slotS[i];
  if(p&&p.guild<2&&!(slotD[i]>0)&&slotH[i]<4&&slotY[i]>SEA+.3){const an=Math.random()*TAU,r=.5+a.L*.45;a.tx=slotX[i]+Math.cos(an)*r;a.tz=slotZ[i]+Math.sin(an)*r;a.ty=H(a.tx,a.tz);a.gr=true;return true}}
 return false}

/* ---------- hunts ----------
   Who hunts whom comes from the simulation (s.prey, eats); here it is only acted out, a few at a time near the eye, and what
   happens to the animals on the picture changes nothing there. A hunter steals up on its quarry (0), runs it down (1), and either has it
   (2) or lets it go. Kin of the hunted scatter. Minds of the land go out in a band, close in from several sides and throw spears.
   A flyer takes its catch up with it. It is never sudden: speeds are eased (a.sp), what is caught goes down and fades. */
const HUNTS=[],SPEARS=[];let huntT=0;
const free=(a,time)=>!a.dying&&!a.hunt&&a.run<0&&a.sc>.85&&time>a.safe&&!a.v.zone;   /* what keeps to a place of its own is left out of the hunts */
function meets(a,b){const m=b.m;
 if(a.m===5)return m===5||m===4&&b.g>SEA||m===2&&b.y>SEA-3.5;
 if(a.m===4)return m===4&&b.g>SEA+.2||a.v.F.mind&&m===5&&b.y-Math.max(b.g,SEA)<11;
 if(a.m===2)return m>0&&m<4;
 return a.m===3&&m===3}
function seekHunt(time){if(time<huntT||HUNTS.length>=3)return;huntT=time+.5;
 const star=STAR?actors.filter(a=>a.s.id===STAR):null;
 for(let n=0;n<24;n++){const pool=star&&n<6&&star.length?star:actors,a=pool[Math.random()*pool.length|0];
  if(!a||a.m<2||!hunter(a.s)||!free(a,time)||Math.hypot(a.x-cam.x,a.z-cam.z)>130)continue;
  let b=null,bs=1e9;const R=Math.min(42,20+a.L*5)*(pool===star?1.4:1);
  for(const o of actors){if(o.s===a.s||o.m<1||!free(o,time)||!meets(a,o)||o.L<a.L*.22||!eats(a.s,o.s))continue;   /* nothing too small to be worth the trouble */
   const d=Math.hypot(o.x-a.x,o.y-a.y,o.z-a.z)*(o.s.id===a.s.prey?.5:1)/Math.sqrt(clamp(o.L,.6,4));if(d<R&&d<bs){bs=d;b=o}}
  if(!b){a.safe=time+3+Math.random()*4;continue}
  const h={a,b,st:0,until:time+9,win:Math.random()<(a.v.F.mind?.8:.6),band:[a],kin:[],next:0,thrown:0,reach:.4*(a.L+b.L)+.5,party:!!a.v.F.mind&&a.m===4,out:b.m===2||b.m===1};
  if(a.v.F.mind)for(const o of actors)if(h.band.length<5&&o!==a&&o.s===a.s&&!o.dying&&!o.hunt&&o.sc>.85&&Math.hypot(o.x-a.x,o.z-a.z)<34)h.band.push(o);
  for(const o of h.band)o.hunt=h;b.hunt=h;HUNTS.push(h);huntT=time+(star?8:9)+Math.random()*8;return}}
function lead(a,x,y,z,run){a.gx=clamp(x,-233,233);a.gy=y;a.gz=clamp(z,-233,233);a.run=run}
function flee(b,x,z,run,time){const dx=b.x-x,dz=b.z-z,l=Math.hypot(dx,dz)||1,w=Math.sin(time*1.1+b.sd*20)*.6;lead(b,b.x+(dx/l-dz/l*w)*10,b.y+(b.m===5?1.5:0),b.z+(dz/l+dx/l*w)*10,run)}
function letGo(a,time,rest){a.run=-1;a.hunt=null;a.fed=false;a.tt=Math.min(a.tt,.5+Math.random());a.safe=time+rest}
function endHunt(h,time){for(const o of h.band)letGo(o,time,25+Math.random()*40);for(const o of h.kin)letGo(o,time,10);if(!h.got)letGo(h.b,time,25);h.over=true}
function stepHunts(dt,time){seekHunt(time);
 for(let i=HUNTS.length-1;i>=0;i--){const h=HUNTS[i],a=h.a,b=h.b;
  if(a.dying||a.sc<=0||b.sc<=0||b.dying&&!h.got)endHunt(h,time);
  else{const d=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z);
  if(h.st===0){/* stealing up: slow, from several sides */
   const near=h.party?11:3+a.L*1.4+b.L,run=Math.max(.6,Math.min(a.spd,1.4));
   h.band.forEach((o,j)=>{const an=j*TAU/h.band.length+Math.atan2(a.z-b.z,a.x-b.x),r=h.band.length>1?near*.7:0;lead(o,b.x+Math.cos(an)*r,b.y,b.z+Math.sin(an)*r,run*(d>18?2.2:1.1))});
   if(d<near||time>h.until){h.st=1;h.until=time+(h.party?12:8)+Math.random()*3;h.next=time+.6;
    for(const o of actors)if(o!==b&&o.s===b.s&&h.kin.length<6&&!o.dying&&!o.hunt&&Math.hypot(o.x-b.x,o.z-b.z)<10){o.hunt=h;h.kin.push(o)}}}
  else if(h.st===1){
   const top=clamp(Math.max(a.spd*1.9,b.spd*1.9),b.m>3?2.6:2.2,9),fl=h.party?Math.min(b.spd*1.7,3.2):top*(h.win?.55:1.02);
   flee(b,a.x,a.z,h.hit?fl*.35:fl,time);for(const o of h.kin)flee(o,a.x,a.z,Math.max(o.spd*1.7,1.6),time);
   h.band.forEach((o,j)=>{if(h.party){const an=j*2.4+b.sd*6;lead(o,b.x+Math.cos(an)*5,b.y,b.z+Math.sin(an)*5,Math.min(3,o.spd*2.2))}else lead(o,b.x,b.y,b.z,top*(o===a?1:.95))});
   if(b.m===4&&b.sp>1.4&&b.g>SEA+.2&&Math.random()<dt*5)part(b.x,b.y+.1,b.z,(Math.random()-.5)*.5,.35,(Math.random()-.5)*.5,1.8,.22+b.L*.06,[.5,.44,.36],1,0);
   if(h.party&&time>h.next&&h.thrown<5){const o=h.band.find((o,j)=>(j+h.thrown)%h.band.length<2&&Math.hypot(o.x-b.x,o.z-b.z)<15)||h.band.find(o=>Math.hypot(o.x-b.x,o.z-b.z)<15);if(o){h.thrown++;h.next=time+.9;
     SPEARS.push({x:o.x,y:o.y+o.L*.9,z:o.z,b,t:0,T:.35+Math.hypot(o.x-b.x,o.z-b.z)/16,hit:h.win&&h.thrown>1,ox:(Math.random()-.5)*(h.win?.4:2.4),oz:(Math.random()-.5)*(h.win?.4:2.4),h,dx:0,dy:0,dz:0,px:0,py:0,pz:0})}}
   const got=h.party?h.hit&&time>h.hit+1.2:d<h.reach&&h.win;
   if(got){h.st=2;h.got=true;b.run=0;h.t0=time;h.up=a.m===5&&b.L<a.L*1.5&&!h.party;h.until=time+(h.up?6:h.out?1.2:10);for(const o of h.kin)letGo(o,time,10);h.kin.length=0}
   else if(time>h.until||d>55)endHunt(h,time)}
  else{/* it has it */
   if(h.up){if(!b.carry){b.carry=a;b.ct=0}lead(a,a.x+a.hx*14,a.y+5,a.z+a.hz*14,a.spd);for(const o of h.band)if(o!==a)lead(o,a.x+o.ox,a.y,a.z+o.oz,o.spd)}
   else{lead(b,b.x,b.y,b.z,0);b.down=Math.min(1,b.down+dt*.9);
    h.band.forEach((o,j)=>{const an=j*2.4+b.sd*6,r=h.reach*.75+(h.party?.5:0),tx=b.x+(j||h.party?Math.cos(an)*r:(a.x-b.x)/(d||1)*r),tz=b.z+(j||h.party?Math.sin(an)*r:(a.z-b.z)/(d||1)*r),dd=Math.hypot(o.x-tx,o.z-tz);lead(o,tx,b.y,tz,dd<.8?0:Math.min(2,o.spd*1.2));o.fed=dd<1.2;if(dd<.8){const l=Math.hypot(b.x-o.x,b.z-o.z)||1,kk=Math.min(1,dt*2);o.hx+=((b.x-o.x)/l-o.hx)*kk;o.hz+=((b.z-o.z)/l-o.hz)*kk}})}
   if(time>h.until){b.dying=true;endHunt(h,time)}}}
  if(h.over){HUNTS[i]=HUNTS[HUNTS.length-1];HUNTS.pop()}}
 /* spears: they fly in an arc, stay where they come down, and fade */
 for(let i=SPEARS.length-1;i>=0;i--){const s=SPEARS[i],b=s.b;s.t+=dt;const k=Math.min(1,s.t/s.T);
  if(s.t>=s.T+5||b.sc<=0){SPEARS.splice(i,1);continue}
  if(k<1||!s.down){const tx=b.x+s.ox,tz=b.z+s.oz,ty=(s.hit?b.y+b.L*.2:H(tx,tz)),arc=.16*Math.hypot(tx-s.x,tz-s.z),x=lerp(s.x,tx,k),z=lerp(s.z,tz,k),y=lerp(s.y,ty,k)+arc*4*k*(1-k);
   const vx=tx-s.x,vy=ty-s.y+arc*4*(1-2*k),vz=tz-s.z,l=Math.hypot(vx,vy,vz)||1;s.dx=vx/l;s.dy=vy/l;s.dz=vz/l;s.px=x;s.py=y;s.pz=z;
   if(k>=1){s.down=1;s.ax=x-b.x;s.ay=y-b.y;s.az=z-b.z;if(s.hit&&!s.h.over)s.h.hit=s.h.hit||time}}
  else if(s.hit){s.px=b.x+s.ax;s.py=b.y+s.ay*(1-.5*b.down);s.pz=b.z+s.az}
  const op=Math.min(1,s.t*6,(s.T+5-s.t)*.6)*(s.hit?clamp(b.sc,0,1):1),lg=1.15,c=lit(BARK,[0,1,0],.8,s.py,1.2);if(op>.02)put(MOVING,s.px-s.dx*lg,s.py-s.dy*lg,s.pz-s.dz*lg,s.px-s.dx*lg*.5,s.py-s.dy*lg*.5,s.pz-s.dz*lg*.5,s.px+s.dx*.1,s.py+s.dy*.1,s.pz+s.dz*.1,.09,c,c,2,0,.1,op,.3)}}
/* ---------- schools and swarms ----------
   Small animals live in crowds: schools of fish, swarms in the air, blooms of bells, columns on the ground. A crowd is one thing that
   moves, its middle (x,y,z), and a trail of where that has been. Each of its members has no more than a few numbers of its own: how
   long after the middle it passes (lag), and where round the trail (r, phi). From these and the time its place is worked out anew
   for every frame, so that a crowd of fifty costs next to nothing but its strokes, bends as it turns, and cannot jump. A hunter that
   comes near, and the eye too, push its members aside; a hunter that raids it takes one now and then. Small and far, a member is two
   or three marks; close by it is drawn as any animal is (drawActor). */
const SHOALS=[],RAIDS=[],MEM=64,TRAIL=40,TS=.2;let MAXM=2000,raidT=0,fullN=0;
/* by how it moves: most members, how crowded, how long the trail (s), pace, how fast it turns, how fast its members wind round the trail */
const CROWD={1:[18,1.7,5,.35,.4,.1],2:[48,1.3,2.4,1.7,.5,.32],3:[9,1.1,7,.35,.4,0],4:[17,1,6,.65,.45,0],5:[42,2.6,3,3.2,.5,.4]};
function newShoal(s,v,k,key,time){const m=v.mv[0],c=CROWD[m],p=s.pop[k],n=clamp(Math.round(c[0]*clamp(Math.sqrt(p)/4,.55,1)*clamp(1.15/v.L,.75,1.5)*(.7+.6*hr(k,s.id+5))),5,v.kind==='liner'?14:MEM),rad=v.L*c[1]*(m===3||m===4?.75*Math.sqrt(n):Math.cbrt(n));
 const h={s,v,k,key,m,n,nn:n,sc:0,dying:false,x:0,y:0,z:0,hx:1,hy:0,hz:0,tx:0,ty:0,tz:0,tt:0,sp:0,spd:Math.min(c[3],v.mv[1]*.8),ml:v.L,L:clamp(rad*.55,1.2,2.6),rad,sd:Math.random(),hi:m<3&&(s.guild===1||m===2&&s.nic===2),lo:m<3&&(s.guild===0||m===2&&s.nic===0),al:3,dr:m<3?.4+.3*v.L+rad*.3:0,nd:1.3,av:0,pt:TS,path:new Float32Array(TRAIL*5),mem:new Float32Array(MEM*5),out:new Float32Array(MEM),pos:new Float32Array(MEM*3),brave:new Float32Array(MEM),tgt:-1,seen:-9,full:c[2]};
 if(m<3)h.nd=2*h.dr+.4;if(!findSpot(h,T3))return null;h.x=h.tx=T3[0];h.y=h.ty=T3[1];h.z=h.tz=T3[2];const an=Math.random()*TAU;h.hx=Math.cos(an);h.hz=Math.sin(an);
 for(let j=0;j<TRAIL;j++){const o=j*5,l=j*TS*h.spd;h.path[o]=h.x-h.hx*l;h.path[o+1]=h.y;h.path[o+2]=h.z-h.hz*l;h.path[o+3]=h.hx;h.path[o+4]=h.hz}
 for(let i=0;i<MEM;i++){const o=i*5;h.mem[o]=Math.random();h.mem[o+1]=Math.sqrt(Math.random());h.mem[o+2]=Math.random()*TAU;h.mem[o+3]=Math.random()*TAU;h.mem[o+4]=.75+.45*Math.random();h.out[i]=-999}
 h.pos.fill(-1e4);SHOALS.push(h);return h}
/* which crowds there are: near the eye, where the lineage lives. One that has come stays until it is far behind */
const shoalKeys=new Set(),shoalOf=new Map();
function syncShoals(time){let total=0;shoalKeys.clear();shoalOf.clear();const live=new Set(S.sp);
 for(const h of SHOALS){if(!h.dying&&(!live.has(h.s)||vis(h.s)!==h.v||h.s.pop[h.k]<.25||Math.hypot(h.x-cam.x,h.z-cam.z)>245))h.dying=true;if(h.dying)continue;total+=h.n;shoalKeys.add(h.key);shoalOf.set(h.s.id,(shoalOf.get(h.s.id)||0)+1)}
 if(total>MAXM){let fh=null,fd=0;for(const h of SHOALS){if(h.dying)continue;const d=Math.hypot(h.x-cam.x,h.z-cam.z);if(d>fd){fd=d;fh=h}}if(fh)fh.dying=true;return}
 for(const key of nearK){const k=key%NR,d=(key-k)/NR;if(d>175)break;
  for(const s of CRW){const star=s.id===STAR;if(!s.est||s.pop[k]<.6||!star&&total>MAXM-60)continue;const v=vis(s);const id=s.id*NR+k;if(shoalKeys.has(id)||hr(k*3+1,s.id)>(star?1:.4+.4*Math.min(1,s.pop[k]/12)))continue;
   let c=shoalOf.get(s.id)||0;if(star){let n=0;for(const h of SHOALS)if(h.s===s&&Math.hypot(h.x-rcx(k),h.z-rcz(k))<60)n++;if(n>1||c>14)continue}else if(c>=((v.mv[0]===2||v.mv[0]===5)?5:4))continue;   /* where the eye goes to see a lineage, its crowds are there */
   
   const h=newShoal(s,v,k,id,time);if(h){total+=h.n;shoalKeys.add(id);shoalOf.set(s.id,c+1)}}}}
let SHY=true;   /* a trial: large animals and herds of walkers keep further from the eye (FL.aloof(false) puts it back) */
function stepShoal(h,dt,time){const c=CROWD[h.m];h.tt-=dt;
 /* a herd of large walkers that the eye has come near turns and walks off, at its own pace */
 if(SHY&&h.m===4&&h.ml>1&&time>(h.sv||0)){const ax=h.x-cam.x,az=h.z-cam.z,l=Math.hypot(ax,az,h.y-cam.y)+.01;
  if(l<14+h.rad+h.ml*6&&(h.rs||h.hx*ax+h.hz*az<.5*l)){h.sv=time+3;const tx=clamp(h.x+ax/l*22,-230,230),tz=clamp(h.z+az/l*22,-230,230),g=H(tx,tz);if(g>SEA+.2){h.tx=tx;h.tz=tz;h.ty=g;h.rs=false;h.tt=9}}}
 let dx=h.tx-h.x,dy=h.ty-h.y,dz=h.tz-h.z,d=Math.hypot(dx,dy,dz);
 /* a herd of walkers on a skeleton stays a while where it has come to: it grazes there, going on in small steps (h.rs, and h.re, which comes and goes slowly) */
 const tq=TRIAL&&h.tq;if(!tq)h.rs=false;h.tqe=(h.tqe||0)+((tq?1:0)-(h.tqe||0))*Math.min(1,dt*.5);h.re=(h.re||0)+((h.rs?1:0)-(h.re||0))*Math.min(1,dt*.7);
 if((d<1.5+h.rad*.3||h.tt<0)&&!(h.rs&&h.tt>=0)){if(tq&&!h.rs&&h.tt>=0){h.rs=true;h.tt=10+Math.random()*18}else{h.rs=false;if(findSpot(h,T3,true)){h.tx=T3[0];h.ty=T3[1];h.tz=T3[2]}h.tt=9+Math.random()*12}dx=h.tx-h.x;dy=h.ty-h.y;dz=h.tz-h.z;d=Math.hypot(dx,dy,dz)}
 if(h.m===3||h.m===4)dy=0;
 if(d>.1){const k=Math.min(1,c[4]*dt);h.hx+=(dx/d-h.hx)*k;h.hy+=(dy/d*.6-h.hy)*k;h.hz+=(dz/d-h.hz)*k;const n=Math.hypot(h.hx,h.hy,h.hz)||1;h.hx/=n;h.hy/=n;h.hz/=n}
 h.sp+=(h.spd*(h.rs?.07:1)-h.sp)*Math.min(1,dt);const nx=clamp(h.x+h.hx*h.sp*dt,-236,236),nz=clamp(h.z+h.hz*h.sp*dt,-236,236),g=H(nx,nz),g0=H(h.x,h.z),bar=h.m<4?g>SEA-h.nd*.7&&g>g0:h.m===4&&g<SEA+.2&&g<g0;
 if(bar){if(time>h.av){h.av=time+1;h.tt=-1;h.hx=-h.hx*.3+h.hz*.7;h.hz=-h.hz*.3}h.sp*=1-Math.min(1,dt*3)}else{h.x=nx;h.z=nz}
 h.y+=h.hy*h.sp*dt;const gg=bar?g0:g;if(h.m<3){const lo=gg+h.dr,hi=SEA-h.dr,y=lo>hi?(gg+SEA)*.5:clamp(h.y,lo,hi);h.y+=(y-h.y)*Math.min(1,dt*2);if(gg>SEA-.6)h.dying=true}else if(h.m<5)h.y=gg+(h.m===3?.15:0);else{const fl=Math.max(gg,SEA)+(h.v.fly===1?.8+h.rad*.15:3+h.rad*.3);if(h.y<fl)h.y+=(fl-h.y)*Math.min(1,dt*.8)}
 h.pt-=tq?dt*clamp(h.sp/(h.spd+.001),0,1):dt;if(h.pt<=0){h.pt+=TS;if(h.pt<0)h.pt=TS;h.path.copyWithin(5,0,(TRAIL-1)*5);const p=h.path,late=TS-h.pt,bk=bar?0:late*h.sp;p[0]=h.x-h.hx*bk;p[1]=h.y-h.hy*bk;p[2]=h.z-h.hz*bk;p[3]=h.hx;p[4]=h.hz}
 const p=S.sp.length?h.s.pop[h.k]:0,want=Math.min(MEM,h.n);h.nn+=clamp((p>.25?want:0)-h.nn,-dt*2,dt*2);
 h.sc=h.dying?h.sc-dt*.35:Math.min(1,h.sc+dt*.3)}
const FOES=[],HUNTERS=[],MA={s:null,v:null,m:0,x:0,y:0,z:0,hx:1,hy:0,hz:0,L:1,sc:1,sd:0,ph:0,born:0,eat:0,down:0,lit:false,g:0};
function drawShoal(h,time,cosView,under){if(CALM&&h.m>2)return;   /* the quiet world: of the crowds only what drifts and swims is drawn, as a few marks each */
 const c=CROWD[h.m],ml=h.ml,v=h.v,m=h.m,dx=h.x-cam.x,dy=h.y-cam.y,dz=h.z-cam.z,d=Math.hypot(dx,dy,dz),R=h.rad*1.4+c[2]*h.spd+5;
 if(d>232||under&&(d>85+R||h.y>SEA+R))return;
 if(dx*cF[0]+dy*cF[1]+dz*cF[2]<d*cosView-R){const my=2*SEA-h.y-cam.y;if(m!==5||under||dx*cF[0]+my*cF[1]+dz*cF[2]<Math.hypot(dx,my,dz)*cosView-R)return}
 h.seen=time;FOES.length=0;
 for(const a of HUNTERS)if(a.L>ml*1.25&&Math.abs(a.x-h.x)<R+5&&Math.abs(a.z-h.z)<R+5&&FOES.length<12)FOES.push(a);
 const lod=d<90?1:lerp(1,.5,smooth(90,200,d)),fade=1-smooth(190,232,d),P=h.path,e=TS-h.pt,frq=m<2?1.1:m===5?clamp(6.5/Math.sqrt(ml),5,9):clamp(5/Math.sqrt(ml),3,8),near=8+ml*9,mid=16+ml*16+(TRIAL&&h.tq?14:0),br=.8+.2*Math.sin(time*.3+h.sd*9);
 for(let i=0,n=Math.min(MEM,Math.ceil(h.nn));i<n;i++){const o=i*5,M=h.mem,u=M[o];
  let s=clamp(h.nn-i,0,1)*clamp(n*lod-i,0,1)*fade*smooth(0,1,clamp(h.sc*1.6-.6*u,0,1));const gone=time-h.out[i];if(gone<60)s*=Math.max(0,1-gone*1.8);else if(gone<64)s*=(gone-60)/4;
  if(s<.04){h.pos[i*3+1]=-1e4;continue}
  /* where the middle was lag seconds ago */
  const line=v.kind==='liner',wide=h.tqe||0,lag=line?(i+.5)/h.n*7:u*c[2]*(1+.3*wide);   /* wide: walkers on a skeleton are large for a crowd, and keep more room between them */let x,y,z,hx,hz;   /* line flyers are few and follow one another along the way the flock has come */
  if(lag<e||e<1e-4&&lag<TS){const f=e>1e-4?lag/e:0;x=lerp(h.x,P[0],f);y=lerp(h.y,P[1],f);z=lerp(h.z,P[2],f);hx=lerp(h.hx,P[3],f);hz=lerp(h.hz,P[4],f)}
  else{const q=(lag-e)/TS,j=Math.min(TRAIL-2,q|0),f=Math.min(1,q-j),a=j*5;x=lerp(P[a],P[a+5],f);y=lerp(P[a+1],P[a+6],f);z=lerp(P[a+2],P[a+7],f);hx=lerp(P[a+3],P[a+8],f);hz=lerp(P[a+4],P[a+9],f)}
  {const n=Math.sqrt(hx*hx+hz*hz)||1;hx/=n;hz/=n}
  const ph=M[o+3],r=M[o+1]*h.rad*(v.still?1.3:br*(1-.35*u)*(line?.1:1))*(1+.9*wide),phi=M[o+2]+c[5]*time*(h.sd<.5?1:-1)+.5*Math.sin(time*.35+lag*.8)*(1-.65*(h.tqe||0))*(1-(h.re||0)),lat=r*Math.cos(phi)+.16*ml*Math.sin(time*.9+ph)*(1-(h.re||0)),up=r*Math.sin(phi)*.55+.12*ml*Math.sin(time*1.1+ph*2);
  let hide=0;if(v.still){x=h.x+r*Math.cos(M[o+2]);z=h.z+r*Math.sin(M[o+2]);hx=Math.cos(ph);hz=Math.sin(ph)}   /* each has its hole, where it stays */
  else{x-=hz*lat;z+=hx*lat;if(m!==3&&m!==4)y+=up}
  /* what it keeps away from: hunters, and the eye */
  const br_=h.brave[i]=clamp(h.brave[i]+(i===h.tgt?.02:-.02),0,1);if(br_<1)for(const a of FOES){const ax=x-a.x,ay=(y-a.y)*1.2,az=z-a.z,l=Math.sqrt(ax*ax+ay*ay+az*az)+.01,K=1.6+a.L*1.1;if(l<K&&v.still)hide=Math.max(hide,smooth(0,.5,1-l/K)*(1-br_));else if(l<K){const k=(K-l)*(K-l)/K/(l+.7*K)*2*(1-br_)*clamp(a.sc,0,1);x+=ax*k;if(m!==3&&m!==4)y+=ay*k;z+=az*k}}
  {const ax=x-cam.x,ay=y-cam.y,az=z-cam.z,l=Math.sqrt(ax*ax+ay*ay+az*az)+.01,K=5+ml*3;if(l<K){const k=v.still?0:(K-l)/l*.8;x+=ax*k;z+=az*k;s*=smooth(1.2,3.2,l)}}
  const g=H(x,z);
  if(m<3){const q=.2+.25*ml,lo=g+q,hi=SEA-q;s*=clamp((hi-lo)*2,0,1);if(lo<hi)y=clamp(y,lo,hi)}
  else if(m===3){y=g+.15;s*=clamp((SEA-.5-g)*2,0,1)}else if(m===4){y=g;s*=clamp((g-SEA-.1)*3,0,1)}else y=Math.max(y,Math.max(g,SEA)+1);
  const w=i*3;if(s<.04){h.pos[w+1]=-1e4;continue}h.pos[w]=x;h.pos[w+1]=y;h.pos[w+2]=z;
  const ex=x-cam.x,ey=y-cam.y,ez=z-cam.z,D=Math.sqrt(ex*ex+ey*ey+ez*ez);if(m!==5&&ex*cF[0]+ey*cF[1]+ez*cF[2]<D*cosView-ml*3)continue;
  /* it turns its head a little the way it is winding */
  const tw=clamp(-r*Math.sin(phi)*c[5]*(h.sd<.5?1:-1)/(h.spd+.3),-.8,.8)+.12*Math.sin(time*.8+ph),fx=hx-hz*tw,fz=hz+hx*tw,fn=Math.sqrt(fx*fx+fz*fz)||1,L=ml*M[o+4]*s,sd=(ph*.159+i*.0137)%1,aph=ph+time*frq*(.9+.2*u);
  if(D<mid&&!CALM){const A=MA;A.s=h.s;A.v=v;A.m=m;A.x=x;A.y=y;A.z=z;A.hx=fx/fn;A.hy=h.hy*.6;A.hz=fz/fn;A.L=L;A.sd=sd;A.ph=aph;A.g=g;A.hide=hide;A.roll=v.kind==='roller'?smooth(-.15,.15,Math.sin(time*.16+ph)):0;const full=D<near&&fullN<45;if(full)fullN++;
   /* a walker on a skeleton has its feet on the ground in a herd too: each member keeps them (h.gs), and grazes or looks up while the herd rests */
   const q=TRIAL&&h.tq;if(q){A.memb=true;A.sp=h.sp;A.spd=h.spd;A.G=(h.gs||(h.gs=[]))[i];A.eat=h.re>.01?smooth(.3,.7,.5+.5*Math.sin(time*.21+ph*5))*h.re:0}
   USEDQ=false;drawActor(A,time,!full);if(q){h.gs[i]=A.G;A.G=undefined;A.sp=undefined;A.memb=false;A.eat=0}else if(USEDQ)h.tq=true;continue}
  /* two or three marks of the brush */
  if(MOVING.n>MOVING.max-40){for(let q=i+1;q<n;q++)h.pos[q*3+1]=-1e4;return}   /* the rest are not drawn: no raid goes for where they were */
  px=x;py=y;pz=z;LL=L;SD=sd;SN=0;AB=0;fx_=fx/fn;fz_=fz/fn;fy_=0;rx_=-fz_;rz_=fx_;ux_=0;uy_=1;uz_=0;lightAt(x,y,z);
  if(m===5){const fa=Math.sin(aph)*.7,cf=Math.cos(fa)*.95,sf=Math.sin(fa)*.95;ls(.38,0,0,-.42,0,0,.1,.05,v.a1);ls(.05,0,.02,-.16,cf,sf,.15,.03,v.aL);ls(.05,0,.02,-.16,-cf,sf,.15,.03,v.aL);if(v.kind==='lanternfly')dab(-.34,0,0,.05+.05*(.5+.5*Math.sin(aph*.13+sd*40)),v.c2,1.3,3)}
  else if(v.kind==='seahorse'){ls(.08,0,.42,-.02,0,-.2,.13,.08,v.a1);ls(-.02,0,-.2,-.16,0,-.42,.05,.02,v.aL)}
  else if(v.kind==='gardeneel')ls(0,0,-.05,.12,0,(.3+.4*smooth(-.4,.6,Math.sin(time*.25+sd*40)))*(1-hide),.06,.05,v.a1);
  else if(v.kind==='lookout'){ls(0,0,-.05,.04,0,.8*(.2+.8*smooth(-.5,.3,Math.sin(time*.22+sd*40)))*(1-hide),.13,.1,v.a1);dab(0,0,.02,.12,EARTH)}
  else if(m===2){const b=Math.sin(aph);ls(.5,0,0,-.25,b*.05,0,.17,.1,v.a1);ls(-.2,b*.05,0,-.62,-b*.14,0,.1,.03,v.aL)}
  else if(m===1){const b=Math.sin(aph);ls(0,-.36,.1,0,.36,.1,.26,.24,v.a1);ls(0,0,0,.1*b,.05,-.7,.2,.05,v.aL)}
  else{const b=Math.sin(aph)*.12;if(v.kind==='roller'){const q=smooth(-.15,.15,Math.sin(time*.16+ph));if(q>.01){LL=L*q;dab(0,0,.26,.28,v.a1);LL=L*(1-q);if(q>.99)continue}}
   const dn=TRIAL&&v.kind==='antelope'?coat(v):null,c1=dn?dn[0]:v.a1,cD=dn?dn[2]:v.aD;   /* far off it has the muted coat it has near */
   ls(-.32,0,.24,.36,0,.24,.2,.15,c1);ls(.15,.1,.2,.15+b,.22,0,.06,.03,cD);ls(-.15,-.1,.2,-.15-b,-.22,0,.06,.03,cD)}}}
/* a hunter among small prey: it goes for one of them, the others part before it, and it takes up to three */
function stepRaids(dt,time){
 if(time>raidT&&RAIDS.length<2&&SHOALS.length){raidT=time+.7;const h=SHOALS[Math.random()*SHOALS.length|0];
  if(!h.dying&&h.sc>.9&&time-h.seen<.2&&h.nn>7&&Math.hypot(h.x-cam.x,h.z-cam.z)<120)for(const a of actors){
   if(a.m<2||a.L<h.ml*1.3||a.L>7||!free(a,time)||Math.hypot(a.x-h.x,a.z-h.z)>38+h.rad||!(a.m===h.m||a.m===5&&(h.m===4||h.m===2&&h.y>SEA-4)||a.m===2&&(h.m===1||h.m===3))||!eats(a.s,h.s))continue;
   const r={a,h,n:0,next:time+1,until:time+18+Math.random()*6};a.hunt=r;h.tgt=-1;RAIDS.push(r);raidT=time+7+Math.random()*9;break}}
 for(let i=RAIDS.length-1;i>=0;i--){const r=RAIDS[i],a=r.a,h=r.h;
  if(a.dying||h.dying||time>r.until||r.n>2||time-h.seen>3){letGo(a,time,20+Math.random()*30);h.tgt=-1;RAIDS.splice(i,1);continue}
  if(h.tgt<0&&time>r.next){let b=-1,bd=1e9;for(let j=0;j<h.nn;j++){const w=j*3;if(h.pos[w+1]<-999||time-h.out[j]<70)continue;const d=Math.hypot(h.pos[w]-a.x,h.pos[w+1]-a.y,h.pos[w+2]-a.z);if(d<bd){bd=d;b=j}}h.tgt=b}
  const run=clamp(Math.max(a.spd*1.5,h.spd*1.9),1.3,6.5);
  if(h.tgt>=0&&h.pos[h.tgt*3+1]>-999){const w=h.tgt*3,x=h.pos[w],y=h.pos[w+1],z=h.pos[w+2];lead(a,x,y,z,run);
   if(Math.hypot(x-a.x,z-a.z)<.45*a.L+.5*h.ml+.4&&Math.abs(y-a.y)<.4*a.L+(a.m===5?2.6:1)){h.out[h.tgt]=time;h.tgt=-1;r.n++;r.next=time+1.2+Math.random()*1.5}}
  else if(time<r.next&&r.n)lead(a,a.x+a.hx*8,a.y+a.hy*3,a.z+a.hz*8,run*.8);   /* through, and round for another */
  else{h.tgt=-1;lead(a,h.x,h.y,h.z,run)}}}
/* A camp fire has a place of its own. One thinker in four lights one where it stands in the dark; it burns there for a minute
   or so while the thinker goes about, dies down, and after a while the thinker lights another. It grows and dies slowly (a.cl),
   goes with its thinker when that fades, and is drawn whether or not the thinker is in the picture: three licks of flame and
   a little warm light. */
function campFire(a,dt,time){
 if(a.cb){if(time>a.ct||a.dying||H(a.cx,a.cz)<SEA+.1){a.cb=false;a.ct=time+6+Math.random()*8}}
 else if(a.cl<=0&&time>a.ct&&!a.dying&&a.sc>.6&&a.g>SEA+.25){const dk=1-shadeAt(a.x,a.z);
  if(dk>.5){a.cx=a.x;a.cy=a.g;a.cz=a.z;a.ck=dk;a.cb=true;a.ct=time+35+Math.random()*50}else a.ct=time+2}
 a.cl=a.cb?Math.min(1,a.cl+dt*.5):Math.max(0,a.cl-dt*.4);if(a.cl<=0)return;
 const lv=a.cl*clamp(a.sc,0,1)*(1-smooth(210,265,Math.hypot(a.cx-cam.x,a.cy-cam.y,a.cz-cam.z)));if(lv<.004)return;
 /* fire needs oxygen. Under another sky the camp has a cold light instead: a lamp on a post, in the colour its makers carry */
 if(S.o2<.08){const c=a.v.c2,r=.17;C2[0]=c[0]*1.5;C2[1]=c[1]*1.5;C2[2]=c[2]*1.5;glow(a.cx,a.cy+.95,a.cz,2+.1*Math.sin(time*1.3+a.sd*40),c,a.ck*.3*lv);
  put(MOVING,a.cx,a.cy,a.cz,a.cx,a.cy+.4,a.cz,a.cx,a.cy+.8,a.cz,.07,DARK,DARK,1,0,.1,a.ck*lv,a.sd);
  const i=put(MOVING,a.cx-cU[0]*r,a.cy+.95-cU[1]*r,a.cz-cU[2]*r,a.cx+cR[0]*r*.1,a.cy+.95,a.cz+cR[2]*r*.1,a.cx+cU[0]*r,a.cy+.95+cU[1]*r,a.cz+cU[2]*r,r*2,C2,C2,3,0,.2,a.ck*lv,a.sd);if(i>=0)MOVING.a[i+27]=1;return}
 glow(a.cx,a.cy+.4,a.cz,2.4+.2*Math.sin(time*9+a.sd*40),FIRE1,a.ck*.22*lv);
 for(let j=0;j<3;j++){const ph=time*(7+j*1.7)+a.sd*40+j*2,hh=(.5+.2*Math.sin(ph)+(j===1?.25:0))*(.3+.7*lv),ox=(j-1)*.17,le=.14*Math.sin(ph*.7);
  put(MOVING,a.cx+cR[0]*ox,a.cy,a.cz+cR[2]*ox,a.cx+cR[0]*(ox+le*.4),a.cy+hh*.5,a.cz+cR[2]*(ox+le*.4),a.cx+cR[0]*(ox+le),a.cy+hh,a.cz+cR[2]*(ox+le),.34,FIRE1,FIRE2,1,0,.1,a.ck*lv,a.sd+j*.2)}}
/* local drawing frame for one creature: forward f, right r, up u, scale L. One call is one mark of the brush:
   a dab where the two ends meet, a flick where one end is fine, otherwise a leaf-shaped stroke. */
let px=0,py=0,pz=0,fx_=1,fy_=0,fz_=0,rx_=0,rz_=1,ux_=0,uy_=1,uz_=0,LL=1,SD=0,SN=0,AB=0;const AL=[1,1,1],C1=[0,0,0],C2=[0,0,0];
function ls(f1,r1,u1,f2,r2,u2,wa,wb,c,sh,style){
 if(MOVING.n>=MOVING.max)return;
 let x0=px+(fx_*f1+rx_*r1+ux_*u1)*LL,y0=py+(fy_*f1+uy_*u1)*LL,z0=pz+(fz_*f1+rz_*r1+uz_*u1)*LL,x2=px+(fx_*f2+rx_*r2+ux_*u2)*LL,y2=py+(fy_*f2+uy_*u2)*LL,z2=pz+(fz_*f2+rz_*r2+uz_*u2)*LL;
 const k=sh||1,un=style>=3;C1[0]=c[0]*k*(un?1.1:AL[0]);C1[1]=c[1]*k*(un?1.1:AL[1]);C1[2]=c[2]*k*(un?1.1:AL[2]);C2[0]=C1[0]*1.3;C2[1]=C1[1]*1.3;C2[2]=C1[2]*1.3;
 const seed=(SD+(SN++)*.1371)%1,w=2*Math.max(wa,wb)*LL;let dx=x2-x0,dy=y2-y0,dz=z2-z0,i;const len=Math.hypot(dx,dy,dz);
 if(len<.02*LL){const r=w*.5;i=put(MOVING,x0-cU[0]*r,y0-cU[1]*r,z0-cU[2]*r,x0+cR[0]*r*.1,y0,z0+cR[2]*r*.1,x0+cU[0]*r,y0+cU[1]*r,z0+cU[2]*r,w,C1,C2,3,AB,.2,style===1||style===4?.6:1,seed)}
 else{const e=w*.22/len;if(wa<wb*.5){const tx=x0,ty=y0,tz=z0;x0=x2;y0=y2;z0=z2;x2=tx;y2=ty;z2=tz;dx=-dx;dy=-dy;dz=-dz}
  i=put(MOVING,x0-dx*e,y0-dy*e,z0-dz*e,(x0+x2)/2,(y0+y2)/2,(z0+z2)/2,x2+dx*e,y2+dy*e,z2+dz*e,w,C1,C2,Math.min(wa,wb)<Math.max(wa,wb)*.5?1:2,AB,.3,1,seed)}
 if(un&&i>=0)MOVING.a[i+27]=1}
/* ---------- the parts animals are put together from ----------
   No animal has a drawing of its own. Each is put together from what its lineage has: a body plan (a spine, rays round a middle, a
   colony), and on that its number of rings, arms or legs, a cover, a tail, eyes, a crest, wings or a bag of gas. So two worlds
   that took the same steps in another form have other animals. All of it works in the frame that drawActor sets. */
let aw=0,aw2=0,afat=1,afar=false,aph=0,K1=null,K2=null,K3=null,KL=null,GV=null,VV=null,ADK=1;   /* ADK: how dark it is where the animal is. A light of its own shows in the dark and is all but lost in the sun */
function dab(f,r,u,rad,c,sh,style){ls(f,r,u,f,r,u,rad,rad,c,sh,style)}
/* one stroke bent through a middle point: a body that winds is one mark of the brush for each bend, not a string of beads. fine: it runs out thin at its end */
function lc(f1,r1,u1,fm,rm,um,f2,r2,u2,w,c,fine){
 if(MOVING.n>=MOVING.max)return;const P=(f,r,u,o)=>{o[0]=px+(fx_*f+rx_*r+ux_*u)*LL;o[1]=py+(fy_*f+uy_*u)*LL;o[2]=pz+(fz_*f+rz_*r+uz_*u)*LL},A=LCA,B=LCB,M=LCM;P(f1,r1,u1,A);P(fm,rm,um,M);P(f2,r2,u2,B);
 C1[0]=c[0]*AL[0];C1[1]=c[1]*AL[1];C1[2]=c[2]*AL[2];C2[0]=C1[0]*1.3;C2[1]=C1[1]*1.3;C2[2]=C1[2]*1.3;
 put(MOVING,A[0],A[1],A[2],M[0],M[1],M[2],B[0],B[1],B[2],2*w*LL,C1,C2,fine?1:2,AB,.3,1,(SD+(SN++)*.1371)%1)}
const LCA=[0,0,0],LCB=[0,0,0],LCM=[0,0,0];
/* a light at a place in the animal's frame, in its second colour */
function lamp(f,r,u,size,al){glow(px+(fx_*f+rx_*r+ux_*u)*LL,py+(fy_*f+uy_*u)*LL,pz+(fz_*f+rz_*r+uz_*u)*LL,size,VV.c2,al*ADK)}
/* the frame of what stands or hangs upright: f is up, r the way it is heading, u its side */
let aeat=0,adown=0,ahop=0,ahide=0;   /* how far it has its head down to eat, how far it has gone down, how far a hopper is off the ground and how far what lives in a hole has drawn back into it */
function upright(a){const hn=Math.hypot(a.hx,a.hz)||1,cx=a.hx/hn,cz=a.hz/hn;fx_=0;fy_=1-.62*adown;fz_=0;rx_=cx;rz_=cz;ux_=-cz;uy_=0;uz_=cx}
/* eyes on a head at (f,u) that is e wide to each side: 1 a pair, 2 one great eye, 3 on stalks, 4 a ring of them */
function eyes(h,f,u,e){
 switch(h){
 case 1:dab(f,e,u,.022,DARK);dab(f,-e,u,.022,DARK);break;
 case 2:dab(f+.03,0,u+.02,.05,WHITE);dab(f+.05,0,u+.02,.024,DARK);break;
 case 3:ls(f,e*.6,u,f+.05,e*1.8,u+.15,.014,.01,K3);ls(f,-e*.6,u,f+.05,-e*1.8,u+.15,.014,.01,K3);dab(f+.05,e*1.8,u+.16,.026,DARK);dab(f+.05,-e*1.8,u+.16,.026,DARK);break;
 case 4:dab(f,e,u,.018,DARK);dab(f,-e,u,.018,DARK);dab(f+.03,e*.5,u+e*.8,.018,DARK);dab(f+.03,-e*.5,u+e*.8,.018,DARK);break}}
/* the end of a tail, from its root backward: 1 forked, 2 a whip, 3 a fan, 4 a club, 5 a paddle, 6 a curl (it winds in on itself, down and forward). vert: the lobes stand upright, as a swimmer's do */
function tailEnd(t,f,r,u,tl,vert){const s=aw*.08,a=vert?0:tl*.6,b=vert?tl*.6:0;
 switch(t){
 case 1:ls(f,r,u,f-tl,r+s+a,u+b,.05,.014,K2);ls(f,r,u,f-tl,r+s-a,u-b,.05,.014,K2);break;
 case 2:ls(f,r,u,f-tl*1.2,r+aw*.18,u,.028,.02,K1);ls(f-tl*1.2,r+aw*.18,u,f-tl*2.3,r-aw*.22,u+.02,.02,.006,K1);break;
 case 3:for(let i=-1;i<2;i++)ls(f,r,u,f-tl*(i?.85:1),r+s+a*i*.8,u+b*i*.8+(vert?0:.06),.045,.012,i?K2:KL);break;
 case 4:ls(f,r,u,f-tl,r+s,u,.03,.025,K1);dab(f-tl,r+s,u,.07,K3);break;
 case 5:if(vert){ls(f,r,u,f-tl*.8,r+s+tl*.7,u,.06,.02,K3);ls(f,r,u,f-tl*.8,r+s-tl*.7,u,.06,.02,K3)}else ls(f,r,u,f-tl,r+s,u+tl*.15,.03,.065,K2);break;
 case 6:{const cf=f-tl*.75,cu=u-tl*.4;let pf=f,pu=u;for(let i=0,n=afar?3:5;i<n;i++){const an=.9+i*1.3,rr=tl*(.62-.11*i),nf=cf+Math.cos(an)*rr,nu=cu+Math.sin(an)*rr;ls(pf,r,pu,nf,r,nu,.032-.005*i,.027-.005*i,K1);pf=nf;pu=nu}}break}}
/* what it wears on its back, which runs from (f0,u0) behind to (f1,u1) in front and is bw wide: 1 a dome, 2 a coiled shell, 3 plates
   (bands across a low body), 4 spines, 5 fur */
function coverOn(c,f0,u0,f1,u1,bw,band){const m=(f0+f1)/2,um=(u0+u1)/2;
 switch(c){
 case 1:ls(lerp(m,f0,.85),0,lerp(um,u0,.85)+bw*.35,lerp(m,f1,.85),0,lerp(um,u1,.85)+bw*.35,bw*1.2,bw*1.05,K3);if(!afar)ls(lerp(m,f0,.5),0,lerp(um,u0,.5)+bw*.9,lerp(m,f1,.5),0,lerp(um,u1,.5)+bw*.9,bw*.4,bw*.3,KL,1.15);break;
 case 2:dab(m-.06,0,um+bw*1.1,bw*1.5,K3);if(!afar){dab(m-.08,0,um+bw*1.15,bw*.95,KL,1.05);dab(m-.09,0,um+bw*1.2,bw*.45,K3)}break;
 case 3:{const n=afar?2:4;for(let i=0;i<n;i++){const t=(i+.5)/n,f=lerp(f0,f1,t),u=lerp(u0,u1,t);if(band)ls(f,-bw*1.2,u+bw*.3,f,bw*1.2,u+bw*.3,.034,.034,K3);else ls(f,0,u+bw*.6,f-.03,0,u+bw*.6+.1+.1*GV[4],.05,.03,i&1?K2:K3)}break}
 case 4:{const n=afar?3:6;for(let i=0;i<n;i++){const t=(i+.5)/n,f=lerp(f0,f1,t),u=lerp(u0,u1,t)+bw*.5,sd=(i&1?1:-1)*bw*.5;ls(f,sd,u,f-.06,sd*2.2,u+.12+.1*GV[4],.026,.006,K2)}break}
 case 5:ls(lerp(m,f0,.9),0,u0+bw*.55,lerp(m,f1,.9),0,u1+bw*.55,bw*.75,bw*.55,KL,1.12);if(!afar){ls(m-.05,bw*.7,um+bw*.1,m-.12,bw*.9,um-bw*.9,.04,.012,KL,1.05);ls(m+.08,-bw*.7,um+bw*.1,m+.01,-bw*.9,um-bw*.9,.04,.012,KL,1.05)}break}}
/* the pattern of its coat along a back from (f0,u0) to (f1,u1), bw wide: 1 stripes, 2 spots, 3 a pale back, 4 a dark fore half, 5 a hind half in the second colour */
function patternOn(p,f0,u0,f1,u1,bw){const at=t=>[lerp(f0,f1,t),lerp(u0,u1,t)];
 switch(p){
 case 1:for(let i=0;i<4;i++){const[f,u]=at(.08+i*.27);ls(f,-bw*.92,u+bw*.2,f-.02,bw*.92,u+bw*.2,.032,.032,K3)}break;
 case 2:for(let i=0;i<6;i++){const[f,u]=at(.05+i*.17),sd=i&1?1:-1;dab(f,sd*bw*(.55+.3*((i*.37)%1)),u+bw*(.2+.5*((i*.61)%1)),bw*.26,K2)}break;
 case 3:ls(f0,0,u0+bw*.6,f1,0,u1+bw*.6,bw*.55,bw*.5,KL,1.2);break;
 case 4:{const[f,u]=at(.6);ls(f,0,u,f1+.04,0,u1,bw*1.06,bw,K3)}break;
 case 5:{const[f,u]=at(.42);ls(f0-.03,0,u0,f,0,u,bw*.95,bw*1.06,K2)}break}}
/* what it carries on its head at (f,u), or along its back, whose middle is (bf,bu): 1 a sail, 2 horns, 3 a frill, 4 a lantern, 5 a mane, 6 plumes */
function crestOn(c,f,u,e,bf,bu){
 switch(c){
 case 1:{const h=.16+.2*GV[1];for(let i=0;i<3;i++)ls(bf+.14-i*.13,0,bu,bf+.06-i*.16,0,bu+h*(i===1?1:.75),.05,.012,i&1?K2:KL)}break;
 case 2:ls(f-.02,e,u+.02,f+.07,e*1.9,u+.2,.028,.007,KL,1.2);ls(f-.02,-e,u+.02,f+.07,-e*1.9,u+.2,.028,.007,KL,1.2);break;
 case 3:for(let i=-1;i<2;i++)ls(f-.05,e*i,u,f-.16,e*i*3.2,u+(i?.1:.2),.05,.014,K2);break;
 case 4:ls(f,0,u+.03,f+.16,0,u+.2,.012,.008,K3);dab(f+.17,0,u+.22,.036,VV.c2,1.3,3);if(!afar)lamp(f+.17,0,u+.22,.35+.4*LL,.3);break;
 case 5:for(let i=0;i<3;i++)ls(f-.06-i*.07,0,u,f-.14-i*.08,(i-1)*e,u+.1,.04,.012,KL,1.1);break;
 case 6:for(let i=0,n=afar?2:4;i<n;i++){const k=i-(n-1)/2;ls(f-.02,k*e*.5,u+.02,f-.2-.05*i,k*e*1.6,u+.26+.04*Math.sin(aph*.5+i),.03,.008,i&1?K2:KL,1.1)}break}}
/* wings at a shoulder (f,u): 1 feathered, 2 two pairs that whirr, 3 a skin stretched from an arm, 5 broad and painted, with an eye on each */
function wingsOn(wg,a,f,u){const sp=.55+.3*GV[1];
 if(wg===5){const fa=Math.sin(aph*.8)*.55+.25,cf=Math.cos(fa)*sp*1.25,sf=Math.sin(fa)*sp*1.25;
  for(let k=-1;k<2;k+=2){ls(f+.06,.04*k,u,f+.12,cf*k,u+sf,.22,.16,K2);ls(f-.08,.04*k,u,f-.2,cf*k*.8,u+sf*.8,.18,.12,KL,1.05);if(!afar){dab(f+.1,cf*k*.72,u+sf*.72,.05,K3);dab(f+.1,cf*k*.72,u+sf*.72,.022,WHITE)}}
  return}
 if(wg===2){const fa=Math.sin(aph*3)*.9,cf=Math.cos(fa)*sp*1.2,sf=Math.sin(fa)*sp*1.2;
  ls(f+.04,.06,u+.03,f-.13,cf,sf+u+.03,.16,.07,KL,1.1);ls(f+.04,-.06,u+.03,f-.13,-cf,sf+u+.03,.16,.07,KL,1.1);
  ls(f-.08,.06,u+.02,f-.38,cf*.7,sf*.7+u,.12,.05,K2);ls(f-.08,-.06,u+.02,f-.38,-cf*.7,sf*.7+u,.12,.05,K2)}
 else if(wg===3){const fa=Math.sin(aph*.9)*.4+.12,cf=Math.cos(fa)*sp*1.3,sf=Math.sin(fa)*sp*1.3;
  for(let k=-1;k<2;k+=2){ls(f+.04,.05*k,u,f+.1,cf*k,u+sf,.03,.012,K3);ls(f-.04,.05*k,u,f-.1,cf*k*.66,u+sf*.66,.2,.13,KL,1.05);if(!afar)ls(f-.2,.04*k,u,f-.24,cf*k*.36,u+sf*.36,.13,.07,K1)}}
 else{const glide=a.L>2.4,fa=glide?Math.sin(aph*.6)*.25+.1:Math.sin(aph*1.6)*.75,cf=Math.cos(fa),sf=Math.sin(fa),s2=Math.sin(fa*1.4)*.8;
  for(let k=-1;k<2;k+=2){ls(f,.05*k,u,f-.1,sp*cf*k,u+sp*sf,.13,.1,K1);ls(f-.1,sp*cf*k,u+sp*sf,f-.2,sp*cf*1.8*k,u+sp*(sf+s2),.1,.02,KL)}}}
/* a body along a spine: a fish, an eel, a worm of rings, a walker on legs, a bird, an upright one that thinks. Its parts say which */
function spine(a,F){const g=GV,w=aw,m=a.m,seg=F.plan===3,col=F.plan===4,legs=m===4?F.legs:0,chain=seg||col||!F.skel||m===3||m===4&&!legs;
 let hg=0,lift=0,bf=.1,hf=.4,hu=0,he=.05,tf=-.45,tr=0,tu=0,tl=.2,b0=-.3,b1=.3;
 if(VV.up){const sw=w*.12;
  ls(0,.05,.45,sw,.06,0,.045,.04,K3);ls(0,-.05,.45,-sw,-.06,0,.045,.04,K3);ls(0,0,.45,.03,0,.82,.1,.1,K1);dab(.04,0,.95,.085,KL);
  ls(.03,.11,.78,.08-sw,.15,.48,.03,.025,KL);ls(.03,-.11,.78,.08+sw,-.15,.48,.03,.025,KL);ls(0,0,.5,0,0,.42,.11,.1,K2);
  if(a.s.prey&&!afar)ls(.1-sw,.2,.1,.04-sw*.5,.2,1.3,.012,.02,K3,.8);   /* a lineage that has a quarry goes armed */
  if(F.tail){ls(-.04,0,.46,-.26,w*.05,.3,.04,.02,K1);tailEnd(F.tail,-.26,w*.05,.3,.12,false)}
  if(F.cover===5&&!afar)ls(-.06,0,.5,-.04,0,.84,.05,.04,KL,1.1);
  if(F.crest&&!afar)crestOn(F.crest,.06,1,.05,-.06,.7);
  if(!afar&&F.head)eyes(F.head,.1,.97,.05);return}
 if(chain){
  hg=m===4?(legs?.13+.1*g[0]:.07):m===3?.09:0;
  const n=afar?3:seg?clamp(F.n,4,7):col?clamp(F.n,3,6):4,amp=(m===2?.13:m===5||legs?.03:.08)*(F.cover?.6:1),th=(seg?.1:col?.12:.085)*afat*(m===5?.9:1);
  let of=.48,or=0;
  for(let i=0;i<n;i++){const t=(i+1)/n,nf=.48-t*.96,nr=Math.sin(aph-i*1.1)*amp*t,k0=i?1-.35*i/n:1.1,k1=i===n-1?.35:1-.35*t;
   const cc=F.pat===4?(t<.55?K3:K1):F.pat===5?(t>.55?K2:K1):i&1?(F.pat===2?K2:F.pat===3||col?KL:K3):K1;if(col)dab((of+nf)/2,(or+nr)/2,hg,th*k0,cc);else ls(of,or,hg,nf,nr,hg,th*k0,th*k1,cc);of=nf;or=nr}
  bf=th;hf=.46;hu=hg+th*.25;he=th*.7;tf=of;tr=or;tu=hg;b0=-.34;b1=.34;
  if(!afar){if(seg){ls(.47,.04,hg+.03,.7,.14+w*.03,hg+.16,.012,.006,K3);ls(.47,-.04,hg+.03,.7,-.14-w*.03,hg+.16,.012,.006,K3)}
   if(seg&&F.crest===2&&m>=3&&m<5)for(let k=-1;k<2;k+=2){ls(.4,.08*k,hg,.6,.27*k,hg+.06,.03,.035,K3);dab(.66,.27*k,hg+.07,.085,K1);ls(.66,.27*k,hg+.07,.88,.2*k+w*.02,hg+.09,.05,.012,K2)}
   if(legs)for(let i=0,np=Math.min(legs,6);i<np;i++){const f=.34-i*(.72/np),qq=Math.sin(aph+i*2.1)*.1;ls(f,.08,hg,f+qq,.34,0,.02,.012,K3);ls(f,-.08,hg,f-qq,-.34,0,.02,.012,K3)}}}
 else if(m===4&&TRIAL&&legs===2&&VV.kind!=='hopper'){walker(a,F);return}
 else if(m===4){const sw=w*.14,sw2=aw2*.14,hop=VV.kind==='hopper',nk=VV.kind==='longneck'?1.5+g[1]*.8:g[1],tt=.3+g[2]*.5;   /* a long neck carries its head high; a hopper stands up on two strong legs */
  hg=VV.kind==='titan'?.34+g[0]*.1:.2+g[0]*.36;lift=legs===1||hop?.22:0;bf=(F.warm?.19:.16)*afat;
  ls(-.28,0,hg,.28,0,hg+lift,bf,bf*.9,K1);ls(-.2,0,hg-.03,.22,0,hg+lift-.04,bf*.7,bf*.6,KL);
  const long=nk>1;hf=long?.5+nk*.12:.42+nk*.34;hu=hg+lift+.06+nk*(long?.52:.46);if(aeat>.01){hf+=(long?.45:.1)*aeat;hu=lerp(hu,.1,aeat)}
  if(long){const mf=lerp(.28,hf,.42),mu=lerp(hg+lift,hu,.6);ls(.22,0,hg+lift-.02,mf,0,mu,bf*.62,bf*.4,K1);ls(mf,0,mu,hf,0,hu,bf*.42,bf*.3,K1)}else ls(.28,0,hg+lift,hf,0,hu,bf*.6,bf*.42,K1);ls(hf,0,hu,hf+.14,0,hu-.01,bf*.46,bf*.3,K1);
  tf=-.28-tt;tr=w*.08;tu=hg-.1+lift*.45;ls(-.28,0,hg,tf,tr,tu,bf*.6,.02,K1);tl=.15;
  if(hop)for(let k=-1;k<2;k+=2){const kf=-.34-.1*ahop,ku=hg*.45+.06*ahop;ls(-.2,.1*afat*k,hg,kf,.13*afat*k,ku,.075,.05,K3);ls(kf,.13*afat*k,ku,-.14-.2*ahop,.13*afat*k,.02+.1*ahop,.04,.03,K3)}
  else{ls(-.24,.1*afat,hg,-.24+sw,.12*afat,0,.055,.04,K3);ls(-.24,-.1*afat,hg,-.24-sw,-.12*afat,0,.055,.04,K3)}
  if(legs===1||hop){ls(.2,.1*afat,hg+lift-.05,.34,.12*afat,hg+lift-.2+sw*.3,.03,.02,K3);ls(.2,-.1*afat,hg+lift-.05,.34,-.12*afat,hg+lift-.2-sw*.3,.03,.02,K3)}
  else{ls(.24,.1*afat,hg,.24+sw2,.12*afat,0,.05,.035,K3);ls(.24,-.1*afat,hg,.24-sw2,-.12*afat,0,.05,.035,K3);
   if(legs>2&&!afar){ls(0,.11*afat,hg,-sw2,.13*afat,0,.05,.035,K3);ls(0,-.11*afat,hg,sw2,-.13*afat,0,.05,.035,K3)}}
  he=bf*.3;hf+=.07;hu+=.03;b0=-.24;b1=.24}
 else if(m===5){bf=.1*afat;
  ls(-.25,0,0,.22,0,0,.09*afat,bf,K1);ls(.22,0,.01,.36,0,.03,.07,.05,K1);ls(.36,0,.03,.48,0,.01,.025,.008,K2);ls(-.25,0,0,-.5,0,.02,.08,.03,K2);
  hf=.33;hu=.045;he=.05;tf=-.5;tu=.02;tl=.16;b0=-.2;b1=.16}
 else if(VV.kind==='ray'){/* a sea kite: a flat body between two broad fins that beat like wings */
  const fl=Math.sin(aph*.6)*.24,sp=.5+.25*g[1];
  ls(.42,0,0,-.35,0,0,.12*afat,.07,K1);
  for(let k=-1;k<2;k+=2){ls(.22,.05*k,0,-.02,sp*k,fl,.2,.05,K1);ls(.02,.05*k,0,-.22,sp*.72*k,fl*.7,.17,.04,K3);if(!afar){ls(.27,.06*k,.02,.08,sp*.85*k,fl*.9+.02,.045,.012,KL);ls(.4,.06*k,0,.54,.1*k,0,.03,.012,K2)}}
  ls(-.32,0,0,-.98,w*.07,.02,.035,.008,K3);hf=.38;hu=.05;he=.08;tf=-.9;tl=.12;bf=.12;b0=-.25;b1=.3}
 else{const wg=w*.16;bf=.17*afat;
  ls(.5,0,0,.05,wg*.3,0,.09*afat,bf,K1);ls(.05,wg*.3,0,-.45,-wg,0,bf,.04,K1);ls(.34,0,-.06*afat,-.22,-wg*.4,-.08*afat,.05*afat,.03,KL);
  if(F.crest!==1)ls(.12,wg*.2,.13*afat,-.16,0,(.2+.2*g[1])*afat,.05,.012,K2);
  if(!F.tail)ls(-.45,-wg,0,-.68,-wg*1.6,0,.09,.03,K2);
  if(!afar)for(let i=0,np=clamp(F.n,1,2);i<np;i++){const f=.2-i*.3;ls(f,.1*afat,-.06,f-.18,.26*afat,-.14,.04,.012,K2);ls(f,-.1*afat,-.06,f-.18,-.26*afat,-.14,.04,.012,K2)}
  hf=.37;hu=.03;he=.085*afat;tf=-.45;tr=-wg;tl=.25;bf*=.75;b0=-.25;b1=.25}
 if(m===5&&F.wing)wingsOn(F.wing,a,.08,chain?hg+.04:.02);
 if(F.pat&&!afar&&!chain)patternOn(F.pat,b0,hg,b1,hg+lift,bf);
 if(F.cover)coverOn(F.cover,b0,hg,b1,hg+lift,bf,chain);
 if(F.tail)tailEnd(F.tail,tf,tr,tu,tl,m<3);
 if(F.crest&&(!afar||F.crest===1)&&!(seg&&F.crest===2&&m>=3&&m<5))crestOn(F.crest,hf,hu,he,(b0+b1)/2,hg+lift*.5+bf*.7);
 if(!afar&&F.head)eyes(F.head,hf,hu,he)}
/* a body of rays round a middle: a bell that pulses, in the sea or under the clouds; a star on the ground; a dome on stilts;
   a swimmer that trails its arms */
function radial(a,F){const g=GV,w=aw,m=a.m,n=Math.min(F.n||5,afar?4:8);
 /* a spiral swimmer: a coiled shell that goes first, the arms and the eyes behind and below it */
 if(m===2&&F.cover===2){const sh=.25*afat;dab(.12,0,.08,sh,K3);
  if(!afar){for(let i=0;i<5;i++){const an=.5+i*1.1,c=Math.cos(an),sn=Math.sin(an);ls(.12+c*sh*.25,0,.08+sn*sh*.25,.12+c*sh*.95,0,.08+sn*sh*.95,.03,.02,i&1?KL:K2)}dab(.09,0,.05,sh*.3,KL,1.1)}
  for(let i=0,k=afar?3:Math.min(n,6);i<k;i++){const an=i*TAU/k;ls(-.06,Math.cos(an)*.05,Math.sin(an)*.05-.05,-.34-.06*Math.sin(aph+i),Math.cos(an)*.1,Math.sin(an)*.1-.1,.035,.01,KL)}
  ls(-.1,0,-.05,.05,0,-.04,.1,.09,K1);
  if(!afar){if(F.head<2){dab(-.05,.09*afat,-.02,.03,WHITE);dab(-.05,-.09*afat,-.02,.03,WHITE)}else eyes(F.head,-.06,-.02,.09*afat)}
  return}
 if(m===2){ls(-.1,0,0,.5,0,0,.17*afat,.04,K1);ls(.2,0,.1,.42,0,.22,.1,.02,K2);ls(.2,0,-.1,.42,0,-.22,.1,.02,K2);
  for(let i=0,k=afar?3:Math.min(n,6);i<k;i++){const an=i*TAU/k;ls(-.12,Math.cos(an)*.07,Math.sin(an)*.07,-.62-.1*Math.sin(aph+i),Math.cos(an)*.13*(1+.5*w),Math.sin(an)*.13*(1+.5*w),.04,.012,KL)}
  if(F.cover)coverOn(F.cover,.05,0,.42,0,.11*afat,false);
  if(!afar){if(F.crest)crestOn(F.crest,-.04,.06,.1*afat,.2,.1*afat);
   if(F.head===1){dab(-.02,.12*afat,.03,.035,WHITE);dab(-.02,-.12*afat,.03,.035,WHITE)}else if(F.head)eyes(F.head,-.05,.05,.12*afat)}
  return}
 if(m===5&&!F.gas){dab(0,0,0,.17*afat,K1);dab(.02,0,.06,.1*afat,KL,1.15);
  for(let i=0;i<n;i++){const an=i*TAU/n;ls(Math.cos(an)*.1,Math.sin(an)*.1,-.05,Math.cos(an)*.17+w*.02,Math.sin(an)*.17,-.36-.12*g[2],.02,.007,K3)}
  wingsOn(F.wing||2,a,.04,.05);if(!afar){if(F.head)eyes(F.head,.12,.03,.08);if(F.crest)crestOn(F.crest,.05,.12,.06,0,.12)}return}
 upright(a);
 /* a comb jelly: a clear egg with combs down its sides, and a light that runs down each of them */
 if(m===1&&VV.kind==='comb'){const pu=.5+.5*w,R=.24*(1-.1*pu)*afat,nb=afar?4:6;
  for(let i=0;i<nb;i++){const an=i*TAU/nb+a.sd*6,cx=Math.cos(an),cz=Math.sin(an);ls(.4,cx*.04,cz*.04,.05,cx*R,cz*R,.07,.11,i&1?KL:K1,1.5);ls(.05,cx*R,cz*R,-.3,cx*.05,cz*.05,.11,.06,i&1?KL:K1,1.5);
   const t=(aph*.11+i*.29)%1,sn=Math.sin(Math.PI*t),rr=R*1.05*sn;dab(lerp(.4,-.3,t),cx*rr,cz*rr,.034*sn,VV.c2,1.35,3)}
  if(!afar){lamp(.05,0,0,.3+.3*LL,.1);ls(-.3,.03,0,-.75-.1*w,.06+aw2*.04,0,.014,.006,K2);ls(-.3,-.03,0,-.72+.1*w,-.06-aw2*.04,0,.014,.006,K2)}
  return}
 if(m===1||m===5){const sky=m===5,pu=.5+.5*w,R=sky?.5:.42,nb=afar?4:sky?7:6,top=sky?.42:.3,tk=sky&&a.L<8?1.5:1,len=(.5+.4*g[2])*tk;
  for(let i=0;i<nb;i++){const an=i*TAU/nb,cx=Math.cos(an),cz=Math.sin(an),rd=R*(1-.14*pu);ls(top,cx*.05,cz*.05,-.12-.1*pu,cx*rd,cz*rd,sky?.24:.2,sky?.2:.16,F.pat===2||F.pat===5?(i%3?K1:K2):F.pat===4?(i&1?K3:K1):i&1?KL:K1,1.05)}
  if(sky)dab(top-.08,R*.2,0,.17,KL,1.3,1);
  for(let i=0,k=afar?3:Math.max(3,Math.min(n,7));i<k;i++){const an=i*TAU/k+.4,cx=Math.cos(an)*R*.7,cz=Math.sin(an)*R*.7,sw=Math.sin(aph-i)*.12;
   ls(-.05,cx,cz,-len,cx*.8+sw,cz*.8,.045,.035,KL);if(!afar)ls(-len,cx*.8+sw,cz*.8,-len*2-.1,cx*.6-sw,cz*.6,.035,.01,K2)}
  if(!afar){if(sky){ls(-.1,.04,0,-.5-.2*g[3],.08+w*.05,.03,.07,.03,K2);ls(-.1,-.04,0,-.45-.2*g[3],-.07-w*.05,-.04,.07,.03,K2)}
   if(F.head)for(let i=0;i<4;i++){const an=i*TAU/4+.8;dab(-.1,Math.cos(an)*R*.92,Math.sin(an)*R*.92,.022,DARK)}}
  if(F.crest===4||F.glow){dab(.08,0,0,.12,VV.c2,1.2,4);if(!afar)lamp(.08,0,0,.5+.5*LL,.3)}
  return}
 /* a feather star: arms that stand up from the bed and sway, each with fine barbs */
 if(m===3&&VV.kind==='featherstar'){const k=afar?5:Math.min(Math.max(n,5),7),rot=a.sd*6;
  for(let i=0;i<k;i++){const an=rot+i*TAU/k,cx=Math.cos(an),cz=Math.sin(an),cu=.05*Math.sin(aph*.4+i*1.7),c=i&1?K1:KL;
   ls(.06,cx*.05,cz*.05,.34+cu,cx*.3,cz*.3,.03,.024,c);ls(.34+cu,cx*.3,cz*.3,.7+cu*2.5,cx*(.36+cu),cz*(.36+cu),.024,.008,c);
   if(!afar)for(let j=0;j<3;j++){const t=.3+j*.25,f0=lerp(.06,.7,t)+cu*t,r0=lerp(.05,.36,Math.min(1,t*1.4)),sd=j&1?.1:-.1;ls(f0,cx*r0,cz*r0,f0+.09,cx*r0-cz*sd,cz*r0+cx*sd,.016,.004,K2)}}
  dab(.07,0,0,.1*afat,K3);return}
 if(m===3||!F.legs){const spn=F.cover===4,k=afar?Math.min(n,5):n,rot=a.sd*6;
  for(let i=0;i<k;i++){const an=rot+i*TAU/k,cx=Math.cos(an),cz=Math.sin(an),cu=.03+.03*Math.sin(aph+i*1.7);
   if(spn){ls(.1,cx*.1,cz*.1,.2+.12*(i&1),cx*.46,cz*.46,.022,.005,K2);if(!afar)ls(.14,cx*.05-cz*.06,cz*.05+cx*.06,.44,cx*.2-cz*.16,cz*.2+cx*.16,.022,.005,KL)}
   else ls(.05,cx*.07,cz*.07,.04+cu,cx*.5,cz*.5,.1*afat,.03,i&1?(F.pat===2||F.pat===5?K2:F.pat===3?KL:K3):K1)}
  dab(spn?.12:.07,0,0,spn?.2:.13*afat,spn?K3:K1);
  if(F.cover===1||F.cover===2){dab(.13,0,0,.2*afat,K3);if(!afar)dab(.17,0,0,.1*afat,KL,1.1)}
  else if(F.cover===3&&!afar)for(let i=0;i<k;i++){const an=rot+i*TAU/k;dab(.07,Math.cos(an)*.27,Math.sin(an)*.27,.04,K3)}
  if(!afar&&F.head){dab(.13,.06,.04,.02,DARK);dab(.13,.06,-.04,.02,DARK)}
  if(F.crest===4){ls(.1,0,0,.4,.05,0,.012,.008,K3);dab(.42,.05,0,.04,VV.c2,1.3,3);if(!afar)lamp(.42,.05,0,.35+.4*LL,.3)}
  return}
 /* a walker on stilts: a dome carried high on three to eight legs that step in turn */
 {const hb=.5+.3*g[0],nl=clamp(F.legs,3,8),k=afar?Math.min(nl,4):nl,br=.16*afat;
  for(let i=0;i<k;i++){const an=i*TAU/k+.3,cx=Math.cos(an),cz=Math.sin(an),st=Math.sin(aph+i*2.4)*.08,up=Math.max(0,Math.cos(aph+i*2.4))*.05;
   if(afar)ls(hb,cx*br*.5,cz*br*.5,up,cx*.44+st,cz*.44,.024,.01,K3);
   else{ls(hb-.02,cx*br*.6,cz*br*.6,hb+.1,cx*.3+st*.4,cz*.3,.026,.02,K3);ls(hb+.1,cx*.3+st*.4,cz*.3,up,cx*.46+st,cz*.46,.02,.008,K3)}}
  dab(hb,0,0,br,F.pat===4?K3:K1);dab(hb+br*.45,0,0,br*.55,F.pat===5?K2:KL,1.15);
  if(!afar&&(F.pat===1||F.pat===2))for(let i=0;i<5;i++){const an=i*TAU/5+.4;dab(hb+br*.15,Math.cos(an)*br*.8,Math.sin(an)*br*.8,br*.24,F.pat===1?K3:K2)}
  if(F.cover===1||F.cover===2)dab(hb+br*.5,0,0,br*1.15,K3);
  else if(F.cover===4)for(let i=0,ns=afar?3:5;i<ns;i++){const an=i*1.3;ls(hb+br*.6,Math.cos(an)*br*.4,Math.sin(an)*br*.4,hb+br*.6+.16,Math.cos(an)*br*1.1,Math.sin(an)*br*1.1,.024,.005,K2)}
  else if(F.cover===3)ls(hb,-br,0,hb,br,0,.03,.03,K3);
  else if(F.cover===5&&!afar)for(let i=0;i<4;i++){const an=i*TAU/4+.5;ls(hb,Math.cos(an)*br*.8,Math.sin(an)*br*.8,hb-.12,Math.cos(an)*br*1.1,Math.sin(an)*br*1.1,.03,.008,KL)}
  if(!afar){for(let i=-1;i<2;i+=2)ls(hb-br*.8,br*.3,i*.04,hb-br-.18-.1*g[2],br*.5+w*.03,i*.07,.016,.006,K2);
   switch(F.head){case 1:dab(hb+.02,br*.85,br*.4,.026,DARK);dab(hb+.02,br*.85,-br*.4,.026,DARK);break;
    case 2:dab(hb+.02,br*.9,0,.055,WHITE);dab(hb+.02,br*1.02,0,.026,DARK);break;
    case 3:for(let i=-1;i<2;i+=2){ls(hb+br*.6,br*.3,i*br*.4,hb+br+.14,br*.5,i*br*.7,.014,.01,K3);dab(hb+br+.15,br*.5,i*br*.7,.028,DARK)}break;
    case 4:for(let i=0;i<5;i++){const an=(i-2)*.7;dab(hb+.02,Math.cos(an)*br*.9,Math.sin(an)*br*.9,.02,DARK)}break}}
  switch(F.crest){case 1:for(let i=0;i<3;i++)ls(hb+br*.7,(1-i)*.06,0,hb+br*.7+.2+.15*g[1],(1-i)*.14,0,.05,.012,i&1?K2:KL);break;
   case 2:for(let i=-1;i<2;i+=2)ls(hb+br*.6,br*.3,i*br*.5,hb+br+.2,br*.6,i*br*1.2,.028,.007,KL,1.2);break;
   case 3:if(!afar)for(let i=-1;i<2;i++)ls(hb+br*.3,-br*.7,i*br*.5,hb+br*.9,-br*1.5,i*br*1.2,.05,.014,K2);break;
   case 4:ls(hb+br*.8,0,0,hb+br+.26,br*.4,0,.012,.008,K3);dab(hb+br+.28,br*.4,0,.04,VV.c2,1.3,3);if(!afar)lamp(hb+br+.28,br*.4,0,.35+.4*LL,.3);break;
   case 5:if(!afar)for(let i=0;i<3;i++)ls(hb+br*.7,-br*.3*i,0,hb+br*.7+.12,-br*(.6+.4*i),0,.04,.012,KL,1.1);break}}}
/* many small ones that live as one: a chain of clear bells adrift, a float with its train behind it, a bunch of balloons in the sky */
function colony(a,F){const g=GV,w=aw,m=a.m,n=afar?3:clamp(F.n,3,7);
 if(m===5){upright(a);
  for(let i=0;i<n;i++){const an=i*2.4+a.sd*6,rr=.1+.28*i/n,cx=Math.cos(an)*rr,cz=Math.sin(an)*rr,hh=.2+.5*((i*.37+a.sd)%1)+Math.sin(aph*.6+i)*.03,rd=.12+.03*(i%3);
   dab(hh,cx,cz,rd,i&1?KL:K1,1.1,1);if(!afar){dab(hh+rd*.4,cx,cz,rd*.4,KL,1.3,1);ls(hh-rd,cx,cz,-.15,cx*.2,cz*.2,.008,.008,K3)}}
  dab(-.18,0,0,.09,K1);for(let i=0,k=afar?1:3;i<k;i++)ls(-.2,(i-1)*.05,0,-.6-.3*g[2],(i-1)*.08+w*.05,.02,.014,.005,K2);
  if(F.glow){dab(-.18,0,0,.06,VV.c2,1.3,3);if(!afar)lamp(-.18,0,0,.4+.4*LL,.3)}return}
 if(m===2){dab(.4,0,.04,.14,KL,1.1);ls(.42,0,.16,.3,0,.27,.04,.01,K2);
  for(let i=0;i<n-1;i++){const f=.22-i*(.75/(n-1)),wr=Math.sin(aph-i*.9)*.07*(i+1)/n;dab(f,wr,0,.085*afat*(1-.4*i/n),i&1?K3:K1);if(!afar)ls(f,wr,-.05,f-.08,wr,-.3-.1*Math.sin(aph+i),.012,.005,K2)}
  if(!afar&&F.head)eyes(F.head,.48,.05,.06);if(F.crest===4){dab(.5,0,.2,.04,VV.c2,1.3,3);if(!afar)lamp(.5,0,.2,.35+.4*LL,.3)}return}
 for(let i=0;i<n;i++){const f=.45-i*(.9/(n-1)),wr=Math.sin(aph*.7-i*.8)*.08;dab(f,wr,0,.1*afat,i&1?KL:K1,1,1);if(!afar)dab(f,wr,0,.035,K2)}}
/* the light at a place: sun and shade on land, filtered sun under water */
function lightAt(x,y,z){const sv=shadeAt(x,z),dep=SEA-y;if(dep>0){const att=Math.exp(-dep*.05),d=(.55*sv+.25)*att,am=.45+.55*att;AL[0]=SUNC[0]*d*.55+AMB[0]*.4*am;AL[1]=SUNC[1]*d*1.05+AMB[1]*.8*am;AL[2]=SUNC[2]*d*1.5+AMB[2]*.75*am}
 else{const d=.2+.62*sv;AL[0]=SUNC[0]*d+AMB[0]+BNC[0];AL[1]=SUNC[1]*d+AMB[1]+BNC[1];AL[2]=SUNC[2]*d+AMB[2]+BNC[2]}}
/* a garden eel: it stands in the sand of the sea bed, sways, and rises and sinks back slowly */
function gardenEel(a){upright(a);const n=afar?2:4,h=(.3+.7*smooth(-.4,.6,Math.sin(NOW*.25+a.sd*40)))*(1-ahide),sw=.05*Math.sin(NOW*.9+a.sd*40);if(h<.03)return;let pf=-.05,pr=0;
 for(let i=1;i<=n;i++){const t=i/n,f=h*t,r=h*.3*t*t+sw*t;ls(pf,pr,0,f,r,0,.055,.05,i&1?K1:KL);pf=f;pr=r}
 dab(pf+.03,pr+.03,0,.066,K1);if(!afar){dab(pf+.05,pr+.05,.03,.016,DARK);dab(pf+.05,pr+.05,-.03,.016,DARK)}}
/* a burrower: it stands upright in its hole, a ring of dug earth, looks about, and goes down and comes up again in its own time */
const EARTH=[.12,.1,.085],MUD=[.3,.21,.14];
function lookout(a){const g=GV,rise=smooth(-.5,.3,Math.sin(NOW*.22+a.sd*40))*(1-ahide),h=.06+(.5+.35*g[0])*rise,look=.5*Math.sin(NOW*.45+a.sd*9)+.25*Math.sin(NOW*1.1+a.sd*5);
 {const c=Math.cos(look),s=Math.sin(look),x=fx_,z=fz_;fx_=x*c-z*s;fz_=x*s+z*c;const n=Math.hypot(fx_,fz_)||1;fx_/=n;fz_/=n;fy_=0;rx_=-fz_;rz_=fx_;ux_=0;uy_=1;uz_=0}
 for(let i=0,k=afar?3:6;i<k;i++){const an=i*TAU/k+a.sd*6,c=Math.cos(an),s=Math.sin(an);ls(c*.2-s*.1,s*.2+c*.1,.01,c*.16+s*.1,s*.16-c*.1,.05,.05,.04,EARTH,i&1?1:1.3)}
 if(rise<.02)return;
 const bw=.13*afat;ls(-.01,0,-.02,.0,0,h*.82,bw,bw*.75,K1);if(!afar)ls(.07,0,.04,.07,0,h*.72,bw*.55,bw*.4,KL,1.1);
 ls(-.05,0,h*.88,.17,0,h*.9,bw*.72,bw*.42,K1);
 if(afar)return;
 ls(.08,bw*.7,h*.6,.13,bw*.5,h*.42,.03,.022,K3);ls(.08,-bw*.7,h*.6,.13,-bw*.5,h*.42,.03,.022,K3);
 ls(-.04,bw*.45,h*.95,-.08,bw*.7,h*.95+.16,.035,.015,K2);ls(-.04,-bw*.45,h*.95,-.08,-bw*.7,h*.95+.16,.035,.015,K2);
 if(VV.F.head)eyes(VV.F.head,.08,h*.95,bw*.5)}
/* a flat thing of the sea bed: an oval that lies on the sand, with a hem of fin that ripples round it and both its eyes on top */
function flatFish(a,F){const w=aph*1.4;ls(.44,0,.05,-.4,0,.05,.2*afat,.1,K1);ls(-.36,0,.05,-.58,aw*.05,.05,.05,.1,K2);
 for(let k=-1;k<2;k+=2)for(let i=0,n=afar?3:5;i<n;i++){const t=(i+.5)/n,f=.4-t*.75,r=.36*Math.sqrt(Math.sin(Math.PI*(.12+.8*t)))*afat/.9;ls(f+.04,.05*k,.06,f-.06,r*k,.05+.035*Math.sin(w-i*1.2),.13,.06,K1,i&1?.8:.92)}
 if(afar)return;for(let i=0;i<3;i++)dab(.16-i*.2,(i&1?-.1:.1),.1,.045,K3);
 for(const k of[-.03,.1]){dab(.37,k,.11,.04,WHITE);dab(.385,k,.115,.02,DARK)}}
/* a roller in its shell: a ball of plates that turns as it goes */
function ball(a){const R=.33*afat,t=-a.ph*.9,n=afar?4:7;dab(0,0,R,R,K1);
 for(let i=0;i<n;i++){const a0=t+i*TAU/n,a1=a0+TAU/n*.8;ls(Math.cos(a0)*R*.82,0,R+Math.sin(a0)*R*.82,Math.cos(a1)*R*.82,0,R+Math.sin(a1)*R*.82,R*.3,R*.22,i&1?K3:KL,1.05);
  if(!afar)for(let k=-1;k<2;k+=2)ls(Math.cos(a0)*R*.2,R*.75*k,R+Math.sin(a0)*R*.2,Math.cos(a0)*R*.75,R*.5*k,R+Math.sin(a0)*R*.75,.045,.03,i&1?K2:K3)}}
/* ---------- animals Earth knows (increment 24) ----------
   Forms of their own, each of about as many marks as the parts above make, in the frame drawActor sets: f forward, r right, u up.
   Their kind says which; the genes still give colours, pattern, cover, tail, eyes and crest where the form has room for them. */
/* four legs under a body at height hg, the fore pair at f1 and the hind pair at f0, stepping in turn; spread: how far out they stand */
function legs4(f0,f1,hg,spread,wa,wb){const sw=Math.sin(aph)*.13,sw2=Math.cos(aph)*.13;
 for(let k=-1;k<2;k+=2){const s=k>0?sw:-sw,s2=k>0?sw2:-sw2;
  ls(f1,.08*afat*k,hg,f1+s2,spread*k,0,wa,wb,K3);ls(f0,.08*afat*k,hg,f0+s,spread*k,0,wa,wb,K3)}}
/* ---------- walkers on a skeleton (a trial: FL.paint.trial(false) draws them as before, to compare) ----------
   A four-legged walker is not put together from marks that each swing by themselves. It has a skeleton, hips and shoulders over four
   feet, and its paint is pinned to that:
   - gait: a foot that is down stays where it is on the ground, at the ground's own height, while the body goes on over it; then it is
     lifted and set down ahead. How far the gait is along goes by the way the animal has come, not by the clock, so no foot slides,
     and one that stands has four feet on the ground. Each leg has a knee (kneeAt). A member of a herd has its feet too (a.memb).
   - the body is a mass (quad): a barrel, round at chest and haunch, light on the back and dark under the belly, the legs of the far side
     in its shade. The light of a mark goes by the way its side faces (toneOn), in two plain values, so that it reads from far.
   - detail comes with nearness (det, by how large the animal is on the picture): shoulder and haunch, ribs, hooves, markings. A mark
     of detail grows out of the colour it lies on, so none appears at once.
   - head and tail come after the body: the head nods with the walk, goes into a turn first and looks about when the animal stands;
     the tail swings out and is flicked now and then, like the ears.
   - its shade goes with it over the ground (castShade), painted as the shade of a plant is: the ground's own colour out of the sun.
   All of it is the painter's own (a.G, Math.random): nothing of the world is read but where the animal is. */
let TRIAL=true,TSV=1,QT=0,QHD=0,QST=1,QNOD=0,QAL=0,QBD=0,QEAR=0,USEDQ=false,DTN=0,DT1=0,DT2=0;
const AL0=[1,1,1],TVN=[0,0,1],FTP=new Float32Array(12),FGR=new Float32Array(4),KN=[0,0,0],FE=[0,0,0],QHP=[0,0,0],QSH=[0,0,0],FRM=[0,0,0,0,0,0,0],SHC=[0,0,0],SHD=[0,0,0],NUP=[0,1,0],TCO=[1,1,1],TWA=[1,1,1],DC=[0,0,0],CT=[0,0,0],hsh=j=>{const x=Math.sin((j+1)*12.9898+SD*78.233)*43758.5453;return x-Math.floor(x)};   /* hsh: a number of its own for the j-th mark of this animal, the same in every frame */
const LEGO=[0,.25,.5,.75],STR=1.05;   /* the order a walk sets its feet down in: left hind, left fore, right hind, right fore; and how far the body goes over a foot that is down, in leg lengths */
const CAST=layer(1200),castM=hang(strokeMesh(CAST,strokeMat(COMMON,['WORLD'],{blend:true,minPx:2}),4),4.6);
/* The light on a mark whose side faces (nf,nr,nu) in the animal's frame, out of the light the animal has as a whole (AL0): what faces the sky is light and
   what faces the ground dark, and the side the sun is on is lighter by half again. Shade leans to the colour of the sky's light, light to the sun's. k: darker
   or lighter yet (a leg in the body's shade) */
function toneOn(nf,nr,nu,k){const nx=fx_*nf+rx_*nr,nz=fz_*nf+rz_*nr,l=Math.hypot(nx,nu,nz)||1,sky=.5+.5*nu/l,j=((SD+SN*.1371)%1-.5)*.1,
  sun=smooth(-.2+j,.45+j,(nx*SUN[0]+nu*SUN[1]+nz*SUN[2])/l)*TSV,f=(.5+.42*sky)*(1+.55*sun)*(k||1),co=(1-sun)*.12*(1-.5*sky),wa=sun*.2;
 for(let i=0;i<3;i++)AL[i]=AL0[i]*f*(1+(TCO[i]-1)*co+(TWA[i]-1)*wa)}
/* a bent mark with the light of its side */
function lcT(f1,r1,u1,fm,rm,um,f2,r2,u2,w,c,nf,nr,nu){toneOn(nf,nr,nu);lc(f1,r1,u1,fm,rm,um,f2,r2,u2,w,c,false)}
const plain=()=>{AL[0]=AL0[0];AL[1]=AL0[1];AL[2]=AL0[2]};   /* the light of the animal as a whole again, for the small parts */
/* A mark of detail, in the light that was set last. n (0 to 1): how far the eye has come near. It grows out of nothing in the colour cu of what it lies on,
   to its own width and colour (c, k times as light): nothing appears at once. One that is not there yet takes its turn in the row all the same (SN), so that
   the marks after it keep their bristles when it comes */
function det(f1,r1,u1,f2,r2,u2,wa,wb,c,cu,n,k){if(n<=0){SN++;return}const q=k||1,g=smooth(0,.7,n);DC[0]=lerp(cu[0],c[0]*q,n);DC[1]=lerp(cu[1],c[1]*q,n);DC[2]=lerp(cu[2],c[2]*q,n);ls(f1,r1,u1,f2,r2,u2,wa*g,wb*g,DC)}
/* the frame of a part that turns by itself, a head on a neck: its place in the animal's frame and how far it is turned; bodyFrame() gives the animal's back */
function partFrame(f,r,u,yaw){FRM[0]=px;FRM[1]=py;FRM[2]=pz;FRM[3]=fx_;FRM[4]=fz_;FRM[5]=rx_;FRM[6]=rz_;
 px+=(fx_*f+rx_*r)*LL;py+=uy_*u*LL;pz+=(fz_*f+rz_*r)*LL;const c=Math.cos(yaw),s=Math.sin(yaw),ax=fx_*c+rx_*s,az=fz_*c+rz_*s;rx_=rx_*c-fx_*s;rz_=rz_*c-fz_*s;fx_=ax;fz_=az}
function bodyFrame(){px=FRM[0];py=FRM[1];pz=FRM[2];fx_=FRM[3];fz_=FRM[4];rx_=FRM[5];rz_=FRM[6]}
/* Where the four feet are (FTP, in the animal's frame; FGR: the ground under each), for legs as long as hip, hind pair at f0 and fore pair at f1, sprd out to the sides.
   An animal near the eye keeps its feet in a.G, and so does a member of a herd; one far off has them by the clock, as before. How fast it goes and which way are
   measured from where it was (G.v, G.vx, G.vz), so that one that is pushed aside steps aside. */
function gait(a,time,hip,f0,f1,sprd){const l=hip*LL,live=a.sp!==undefined&&l>.03&&(!afar||a.memb);QAL=0;QEAR=0;QBD=0;
 if(!live){const st=a.sp===undefined?1:clamp(a.sp/(a.spd*.3+.01),0,1),ph=aph/TAU;QST=st;QT=aw*.05*st;QHD=0;QNOD=st*Math.sin(aph*2);
  for(let i=0;i<4;i++){const p=ph+LEGO[i]-Math.floor(ph+LEGO[i]),sw=p>=.7,k=sw?(p-.7)/.3:0;
   FTP[i*3]=(i&1?f1:f0)+(sw?k-.5:.5-p/.7)*hip*STR*st;FTP[i*3+1]=(i<2?-1:1)*sprd;FTP[i*3+2]=sw?Math.sin(Math.PI*k)*hip*.15*st:0;FGR[i]=0}
  return null}
 let G=a.G;if(!G)G=a.G={t:-9,x:px,z:pz,ph:a.ph/TAU,v:a.sp,vx:fx_,vz:fz_,P:new Float32Array(8),Q:new Float32Array(8),s:new Float32Array(4),sw:[0,0,0,0],pp:[0,0,0,0],yaw:0,w:0,tl:0,tv:0,hl:0,hv:0,lk:0,lt:0,ft:0,ear:0,uh:0,us:0,dt:0,fresh:true};
 const fresh=time-G.t>.3,dt=fresh?0:clamp(time-G.t,0,.1),mx=px-G.x,mz=pz-G.z;let dist=Math.hypot(mx,mz);
 if(fresh||dist>l*3){dist=0;G.v=a.sp;G.vx=fx_;G.vz=fz_;G.fx=undefined}
 else if(dt>0){const k=Math.min(1,dt*8);G.v+=(dist/dt-G.v)*k;if(dist>1e-5){G.vx+=(mx/dist-G.vx)*k;G.vz+=(mz/dist-G.vz)*k}}
 /* It faces the way it goes: one that the herd's path or the eye moves aside turns that way, as fast as an animal turns, and does not step sideways.
    Standing, it comes round to where it was told to face */
 if(G.fx===undefined){G.fx=fx_;G.fz=fz_}
 else if(dt>0){const w=clamp((G.v/l-.12)/.3,0,1),vn=Math.hypot(G.vx,G.vz)||1,cur=Math.atan2(G.fz,G.fx);let d=Math.atan2(lerp(fz_,G.vz/vn,w),lerp(fx_,G.vx/vn,w))-cur;d-=TAU*Math.round(d/TAU);
  const na=cur+clamp(d*Math.min(1,dt*5),-2.6*dt,2.6*dt);G.fx=Math.cos(na);G.fz=Math.sin(na)}
 fx_=G.fx;fz_=G.fz;rx_=-G.fz;rz_=G.fx;
 const v=G.v,mv=clamp(v/(l*.3),0,1);let hx=lerp(fx_,G.vx,mv),hz=lerp(fz_,G.vz,mv);{const n=Math.hypot(hx,hz)||1;hx/=n;hz/=n}
 const run=clamp((v/l-1.3)/3,0,1),beta=lerp(.7,.42,run),Lst=STR*l/beta;
 if(!a.memb)a.amb=clamp(1.45*l/(a.spd+.01),.3,1);   /* with nowhere to be it walks, a leg length and a half in a second: at its full speed, which is for the hunt, it would trot all day */
 G.ph+=dist/Lst;G.x=px;G.z=pz;G.t=time;G.dt=dt;G.fresh=fresh;QST=clamp(v/(l*.5),0,1);
 const ahead=STR*l*.5*Math.min(1,v/(l*.6)),Tsw=clamp((1-beta)*Lst/Math.max(v,1e-3),.2,.55);   /* how far before its place a foot is set down (not at all when it stands), and how long it is in the air */
 for(let i=0;i<4;i++){const o=i*2,hf=(i&1?f1:f0)*LL,hr=(i<2?-1:1)*sprd*LL,wx=px+fx_*hf+rx_*hr,wz=pz+fz_*hf+rz_*hr,q=G.ph+LEGO[i]+(i&1?.25*run:0),p=q-Math.floor(q);
  let X=G.P[o],Z=G.P[o+1],up=0,far=Math.hypot(X-wx,Z-wz);
  if(fresh||far>l*2.6){/* not seen for a while, or carried off: its feet are where the gait has them */
   G.sw[i]=p>=beta?1:0;G.s[i]=p>=beta?(p-beta)/(1-beta):0;const k=p<beta?1-2*p/beta:-1;X=G.P[o]=wx+hx*ahead*k;Z=G.P[o+1]=wz+hz*ahead*k;G.Q[o]=wx-hx*ahead;G.Q[o+1]=wz-hz*ahead;far=0}
  if(!G.sw[i]){const back=-((X-wx)*hx+(Z-wz)*hz);
   /* it is lifted when its turn comes, or when the body has gone too far from it and the other leg of its pair stands: so one that grazes shuffles on in small steps */
   if(p>=beta&&G.pp[i]<beta&&v>l*.05||!G.sw[i^2]&&(back>ahead+l*.22||far>l*.5)){G.sw[i]=1;G.s[i]=0;G.Q[o]=X;G.Q[o+1]=Z}}
  if(G.sw[i]){G.s[i]+=dt/Tsw;const s=Math.min(1,G.s[i]),rem=ahead+v*(1-s)*Tsw,tx=wx+hx*rem,tz=wz+hz*rem,e=s*s*(3-2*s);
   X=lerp(G.Q[o],tx,e);Z=lerp(G.Q[o+1],tz,e);up=Math.sin(Math.PI*s)*l*(.12+.1*run)*Math.min(1,.3+Math.hypot(tx-G.Q[o],tz-G.Q[o+1])/(l*.6));
   if(s>=1){G.sw[i]=0;G.P[o]=X;G.P[o+1]=Z}}
  G.pp[i]=p;FGR[i]=(H(X,Z)-py)/LL;FTP[i*3]=((X-px)*fx_+(Z-pz)*fz_)/LL;FTP[i*3+1]=((X-px)*rx_+(Z-pz)*rz_)/LL;FTP[i*3+2]=FGR[i]+up/LL}
 /* what comes after the body. w: how fast it turns. The tail swings out on a spring and is flicked now and then, with the ears; the head goes into the turn
    first, and looks about when the animal stands */
 const yaw=Math.atan2(fz_,fx_);let dy=yaw-G.yaw;dy-=TAU*Math.round(dy/TAU);G.yaw=yaw;
 if(fresh){G.w=G.tv=G.hv=0}else if(dt>0){G.w+=(clamp(dy/dt,-3,3)-G.w)*Math.min(1,dt*8);
  if(time>G.ft){if(G.ft>0){G.tv+=(Math.random()<.5?-1:1)*(1.5+Math.random()*1.5);G.ear=1}G.ft=time+2.5+Math.random()*6}
  G.ear=Math.max(0,G.ear-dt*3.5);
  G.tv+=((G.w*.22+.05*QST*Math.sin(G.ph*TAU)-G.tl)*40-G.tv*5.5)*dt;G.tl=clamp(G.tl+G.tv*dt,-.6,.6);
  if(time>G.lt){G.lt=time+1.5+Math.random()*4;G.lk=QST<.2&&aeat<.1&&Math.random()<.75?(Math.random()-.5)*1.7:0}
  G.hv+=((clamp(G.w*.3,-.5,.5)+G.lk*(1-QST)-G.hl)*14-G.hv*7.5)*dt;G.hl+=G.hv*dt}
 QT=G.tl;QHD=G.hl;QNOD=QST*Math.sin(G.ph*2*TAU+.6);QAL=(1-QST)*(1-aeat);QEAR=Math.sin(G.ear*Math.PI);QBD=clamp(G.w*.05,-.06,.06);return G}
/* the knee of a leg from a hip (hf,hr,hu) to foot i, whose two bones are up and lo long; fwd: 1 it stands out forward, -1 backward.
   KN is the knee, FE the foot, drawn in where the leg does not reach it (a toe that leaves the ground) */
function kneeAt(hf,hr,hu,i,up,lo,fwd){let df=FTP[i*3]-hf,dr=FTP[i*3+1]-hr,du=FTP[i*3+2]-hu,d=Math.hypot(df,dr,du)||1e-3;const mx=(up+lo)*.995;
 if(d>mx){const k=mx/d;df*=k;dr*=k;du*=k;d=mx}
 const a=clamp((up*up-lo*lo+d*d)/(2*d),-up,up),h=Math.sqrt(Math.max(up*up-a*a,0)),e=fwd*df/d;let pf=fwd-df/d*e,pr=-dr/d*e,pu=-du/d*e;const pl=Math.hypot(pf,pr,pu)||1;
 KN[0]=hf+df/d*a+pf/pl*h;KN[1]=hr+dr/d*a+pr/pl*h;KN[2]=hu+du/d*a+pu/pl*h;FE[0]=hf+df;FE[1]=hr+dr;FE[2]=hu+du}
/* The shade that goes with an animal, painted as the shade of a plant is: the colour the ground has there out of the sun. The body's shade is as large as the
   body (len long, bw half as wide) and lies away from the sun as far as the body stands high (ht) and the sun is low; the shade of the legs (at f0 and f1 along the
   body, lw wide) joins it to the feet. Under the body, where the sky does not reach either, a darker one in any light: it is what sets the animal on the ground when the sun is low or hidden */
function castShade(a,len,ht,bw,f0,f1,lw){const g=H(px,pz);if(CAST.n>CAST.max-4||g<SEA+.06)return;
 const k=a.sc*(1-smooth(120,180,Math.hypot(px-cam.x,pz-cam.z)))*(1-.5*adown);if(k<.03)return;
 const n=afar?NUP:nrm(px,pz),c=lit(groundAlb(px,pz,g,n[1]),n,0,g,.8),up=.3,hl=len*.5,sk=Math.min(SHK,4),ox=-SUNH[0]*ht*sk,oz=-SUNH[2]*ht*sk,cx=px+ox,cz=pz+oz;
 SHC[0]=c[0];SHC[1]=c[1];SHC[2]=c[2];SHD[0]=c[0]*.55;SHD[1]=c[1]*.55;SHD[2]=c[2]*.55;
 let x0=px-fx_*hl*.9,z0=pz-fz_*hl*.9,x2=px+fx_*hl*.9,z2=pz+fz_*hl*.9,i=put(CAST,x0,H(x0,z0)+up,z0,px,g+up,pz,x2,H(x2,z2)+up,z2,bw*2.5,SHD,SHD,2,AB,.3,.5*k,SD);lie(CAST,i,n);
 if(TSV<.06)return;const op=.62*k*TSV;
 x0=cx-fx_*hl;z0=cz-fz_*hl;x2=cx+fx_*hl;z2=cz+fz_*hl;i=put(CAST,x0,H(x0,z0)+up,z0,cx,H(cx,cz)+up,cz,x2,H(x2,z2)+up,z2,bw*(2.3+.5*sk),SHC,SHC,2,AB,.3,op,SD+.37);lie(CAST,i,n);
 if(afar||ht*sk<bw*1.5)return;
 for(let e=0;e<2;e++){const f=e?f1:f0,ax=px+fx_*f,az=pz+fz_*f,bx=ax+ox*.9,bz=az+oz*.9,mx=(ax+bx)/2,mz=(az+bz)/2;
  i=put(CAST,ax,H(ax,az)+up,az,mx,H(mx,mz)+up,mz,bx,H(bx,bz)+up,bz,lw,SHC,SHC,2,AB,.3,op*.85,SD+.5+e*.2);lie(CAST,i,n)}}
/* The body of a four-legged walker on its skeleton, and its legs. Q: hip (how long the legs are), f0 and f1 (where hips and shoulders are along it), bh and bs (how
   thick it is there), sp (how far out the feet stand), la and lb (how thick a leg is at the knee and at the foot), bc and uc (the colour of the back and of the belly).
   It leaves the hips in QHP and the shoulders in QSH, for what the kind puts on them, and the light as it was (plain). */
function quad(a,Q){const hip=Q.hip,f0=Q.f0,f1=Q.f1,bh=Q.bh,bs=Q.bs,bd=(bh+bs)/2;USEDQ=true;
 AL0[0]=AL[0];AL0[1]=AL[1];AL0[2]=AL[2];TSV=shadeAt(px,pz)*smooth(-.02,.08,SUN[1]);
 {const ma=(AMB[0]+AMB[1]+AMB[2])/3||1,ms=(SUNC[0]+SUNC[1]+SUNC[2])/3||1;for(let i=0;i<3;i++){TCO[i]=AMB[i]/ma;TWA[i]=SUNC[i]/ms}}
 const G=gait(a,NOW,hip,f0,f1,Q.sp),sag=hip*.985;
 /* hips and shoulders stand over their feet, as high as the legs let them: a leg that reaches far before or behind draws its end of the body down a little, and
    that is all the bob there is. On a slope the body leans with the ground */
 const mxl=hip*1.07;let uh=0,us=-.04*aeat;
 for(let i=0;i<4;i++){const df=FTP[i*3]-(i&1?f1:f0),m=(FGR[i]+Math.min(sag,Math.sqrt(Math.max(mxl*mxl-df*df,.25*hip*hip))))*.5;if(i&1)us+=m;else uh+=m}
 if(G){if(G.fresh){G.uh=uh;G.us=us}else{const k=Math.min(1,G.dt*10);G.uh+=(uh-G.uh)*k;G.us+=(us-G.us)*k}uh=G.uh;us=G.us}
 /* the weight goes from side to side with the legs, the shoulders a little after the hips, and the body bends into a turn */
 const ph=G?G.ph:aph/TAU,s0=.028*QST*Math.sin(ph*TAU),s1=.028*QST*Math.sin((ph-.2)*TAU),rm=(s0+s1)/2-QBD,um=(uh+us)/2;
 QHP[0]=f0;QHP[1]=s0;QHP[2]=uh;QSH[0]=f1;QSH[1]=s1;QSH[2]=us;
 /* the side the eye sees, for the marks that are seen from all round, and how large the animal is on the picture, for the detail */
 {const ex=cam.x-px,ey=cam.y-py,ez=cam.z-pz,d=Math.hypot(ex,ey,ez)||1;TVN[0]=ex*fx_+ez*fz_;TVN[1]=ex*rx_+ez*rz_;TVN[2]=ey*.6;
  DTN=afar?0:smooth(45,170,LL*innerHeight*.5/Math.tan(cam.fov*Math.PI/360)/d);DT1=Math.min(1,DTN*2);DT2=Math.max(0,DTN*2-1)}
 castShade(a,(f1-f0+.3)*LL,hip*LL,bd*LL,f0*LL,f1*LL,(Q.la*3+Q.sp*2)*LL);
 const bc=Q.bc||K1,uc=Q.uc||K1,vf=TVN[0],vr=TVN[1],vu=TVN[2],k=vr<0?-1:1,vl=bd*.7/(Math.hypot(vf,vr,vu/.6)||1),of=vf*vl,or=vr*vl,ou=vu/.6*vl,sd=vr/(Math.hypot(vf,vr)||1),e1=DT1*smooth(.06,.3,Math.abs(sd)),e2=DT2*smooth(.06,.3,Math.abs(sd));   /* of, or, ou: a step toward the eye, for what lies on the mass */
 lcT(f0-.03,s0,uh,0,rm,um,f1+.03,s1,us,bd*1.02,K1,vf,vr,vu);                                     /* the mass */
 dab(f0+.03,s0,uh-bh*.04,bh*1.02,K1);dab(f1-.03,s1,us-bs*.08,bs*1.02,K1);                        /* round at the haunch and at the chest */
 lcT(f0-.02+of*.4,s0+or*.4,uh+bh*.72+ou*.4,of*.4,rm+or*.4,um+bd*.74+ou*.4,f1+.04+of*.4,s1+or*.4,us+bs*.7+ou*.4,bd*.32,bc,0,0,1);                     /* the back, which the sky lies on */
 lcT(f0+.04+of,s0+or,uh-bh*.68+ou,of,rm+or,um-bd*.74+ou,f1-.02+of,s1+or,us-bs*.72+ou,bd*.36,uc,0,0,-1);                   /* the belly, in the body's own shade */
 /* legs: an upper part that is thick where it leaves the body, a thin lower one; the hind knee stands out backward, the fore leg is all but straight until it is
    lifted. The legs of the far side are in the body's shade */
 for(let i=0;i<4;i++){const s=i<2?-1:1,fore=i&1,b=fore?bs:bh,jf=fore?f1:f0,jr=(fore?s1:s0)+s*b*.55,ju=fore?us-b*.5:uh-b*.3,sh=lerp(.7,1,smooth(-.25,.25,s*sd)),nr=smooth(0,.25,s*sd);
  if(afar){toneOn(0,s,0,sh);ls(jf,jr,ju+b*.2,FTP[i*3],FTP[i*3+1],FTP[i*3+2],Q.la*1.5,Q.lb,K1);continue}
  const tot=(hip-b*(fore?.5:.3))*(fore?1.025:1.085);kneeAt(jf,jr,ju,i,tot*(fore?.5:.48),tot*(fore?.5:.52),fore?1:-1);
  toneOn(0,s,.1,sh);ls(jf,jr,ju+b*.2,KN[0],KN[1],KN[2],Q.la*(fore?1.7:2.2),Q.la,K1);
  toneOn(0,s,0,sh*.9);ls(KN[0],KN[1],KN[2],FE[0],FE[1],FE[2],Q.la*.9,Q.lb,K1);
  det(KN[0],KN[1],KN[2],KN[0],KN[1],KN[2],Q.la,Q.la,K1,K1,DT1,1.07);                                  /* the joint */
  det(FE[0],FE[1],FE[2]+Q.lb*2.2,FE[0]+.012,FE[1],FE[2]+Q.lb*.3,Q.lb*1.5,Q.lb*1.25,K3,K1,DT1);                          /* the hoof */
  det(KN[0]+.005,KN[1]+s*Q.la*.4,KN[2],FE[0]+.004,FE[1]+s*Q.lb*.4,FE[2]+Q.lb*3,Q.la*.32,Q.lb*.4,K1,K1,DT2*nr,1.3)} /* light down the shank */
 if(afar){plain();return}
 /* what a nearer eye sees on the side turned to it: shoulder and haunch stand out, nearer yet the ribs between them, and the light along the spine */
 toneOn(.3,k,.4);det(f1-.03,s1+k*bs*.8,us+bs*.55,f1+.035,s1+k*bs*.85,us-bs*.5,bs*.44,bs*.3,K1,K1,e1,1.24);
 toneOn(-.25,k,.4);det(f0+.09,s0+k*bh*.8,uh+bh*.55,f0-.035,s0+k*bh*.85,uh-bh*.55,bh*.52,bh*.36,K1,K1,e1,1.2);
 toneOn(0,k,.1);for(let j=0;j<3;j++){const f=lerp(f0+.11,f1-.09,(j+.5)/3);det(f+.03,rm+k*bd*.95,um+bd*.22,f-.03,rm+k*bd*.95,um-bd*.45,bd*.06,bd*.035,K1,K1,e2,.8)}
  toneOn(0,0,1);det(f0+.01,s0,uh+bh*.9,-.03,rm,um+bd*.92,bd*.13,bd*.1,KL,bc,DT2);det(.03,rm,um+bd*.92,f1,s1,us+bs*.9,bd*.13,bd*.1,KL,bc,DT2);
 /* The coat: short marks that lie on the side turned to the eye and follow the body, each with the light of its own place and a colour a little of its own.
    They come one by one as the eye comes near, and those on the chest or the rump when the eye is before or behind */
 {const cs=smooth(.06,.3,Math.abs(sd));
  for(let j=0;j<21;j++){const row=j%3,t=((j/3|0)+.5+(hsh(j)-.5)*.6)/7,ph=(row-1)*.9+(hsh(j+31)-.5)*.3,b=lerp(bh,bs,t),f=lerp(f0-.03,f1+.03,t),r=lerp(s0,s1,t)-QBD*4*t*(1-t)+k*b*Math.cos(ph)*.97,u=lerp(uh,us,t)+b*Math.sin(ph)*.97,
    h2=hsh(j+77),c=h2<.22?K3:h2>.74?KL:K1;CT[0]=lerp(K1[0],c[0],.6);CT[1]=lerp(K1[1],c[1],.6);CT[2]=lerp(K1[2],c[2],.6);
   toneOn(0,k*Math.cos(ph),Math.sin(ph));det(f+.04,r,u+.008,f-.04,r,u-.012,b*.2,b*.13,CT,K1,clamp(DTN*2.6-hsh(j+13)*1.6,0,1)*cs,.82+.4*hsh(j+5))}
  const ev=vf/(Math.hypot(vf,vr)||1),ne=smooth(.25,.7,Math.abs(ev)),be=ev<0?bh:bs,fe=ev<0?f0-.05:f1+.05,se=ev<0?s0:s1,ue=ev<0?uh:us-bs*.08,sg=ev<0?-1:1;
  for(let j=0;j<6;j++){const an=(j+hsh(j+50)*.7)*1.047,ca=Math.cos(an),sa=Math.sin(an);
   toneOn(sg,ca*.5,sa*.7);det(fe,se+ca*be*.35,ue+sa*be*.35,fe-sg*.01,se+ca*be*.8,ue+sa*be*.8-.01,be*.2,be*.12,K1,K1,clamp(DTN*2.6-hsh(j+60)*1.6,0,1)*ne,.82+.4*hsh(j+70))}}
 plain()}
/* the four-legged walker that the genes make, on the skeleton: how high it stands, how long its neck and its tail are and what it wears are its lineage's own */
function walker(a,F){const g=GV,kind=VV.kind,nk=kind==='longneck'?1.5+g[1]*.8:g[1],long=nk>1,tt=.3+g[2]*.5,hg=kind==='titan'?.34+g[0]*.1:.2+g[0]*.36,bf=(F.warm?.2:.17)*afat,e=aeat;
 quad(a,{hip:hg,f0:-.22,f1:.22,bh:bf*.95,bs:bf,sp:.1*afat,la:.036,lb:.02,bc:F.pat===3?KL:K1});
 const s1=QSH[1],s0=QHP[1],us=QSH[2],uh=QHP[2],vf=TVN[0],vr=TVN[1],vu=TVN[2],nf=(long?.22+nk*.12:.14+nk*.34)+(long?.45:.1)*e,
  hu=lerp(us+.06+nk*(long?.52:.46)+.05*QAL+.012*QNOD,us-hg+.1,e),hf=.24+nf*Math.cos(QHD),hr=s1+nf*Math.sin(QHD);
 /* the neck, broad where it leaves the shoulders, up to a head that turns by itself, and the tail, which comes after */
 toneOn(vf,vr,vu);
 if(long){const mf=lerp(.24,hf,.42),mr=lerp(s1,hr,.42),mu=lerp(us,hu,.6);ls(.19,s1,us-.02,mf,mr,mu,bf*.75,bf*.42,K1);ls(mf,mr,mu,hf,hr,hu,bf*.44,bf*.3,K1)}
 else ls(.2,s1,us,hf,hr,hu,bf*.78,bf*.38,K1);
 const tf=-.26-tt,tr=s0+QT*tt*1.6,tu=uh-.1;lc(-.22,s0,uh+bf*.1,-.24-tt*.5,s0+QT*tt*.45,uh-.02,tf,tr,tu,bf*.42,K1,true);plain();
 if(F.pat&&!afar)patternOn(F.pat,-.22,uh,.22,us,bf*.9);
 if(F.cover)coverOn(F.cover,-.22,uh,.22,us,bf*.9,false);
 if(F.tail)tailEnd(F.tail,tf,tr,tu,.15,false);
 if(F.crest===1)crestOn(1,0,0,0,0,(uh+us)/2+bf*.7);
 partFrame(hf,hr,hu,QHD*1.5);toneOn(vf,vr,vu);ls(-.03,0,.01,.16,0,-.02-.03*e,bf*.52,bf*.3,K1);
 toneOn(.2,0,1);det(-.02,0,bf*.26,.1,0,bf*.12,bf*.2,bf*.12,K1,K1,DT1,1.1);plain();
 if(F.crest>1&&!afar)crestOn(F.crest,.07,.03,bf*.3,0,0);
 if(!afar&&F.head)eyes(F.head,.07,.03,bf*.3);
 bodyFrame()}
/* many-legged crawlers: a long low chain of rings, a pair of short legs on every one of them, the legs going in a wave */
function centipede(a,F){const n=afar?4:9,th=.07*afat;let of=.46,or=0;
 for(let i=0;i<n;i++){const t=(i+1)/n,nf=.46-t*.92,nr=Math.sin(aph*.8-i*.9)*.05*t;ls(of,or,.05,nf,nr,.05,th*(i?1:1.1),th*(i===n-1?.6:1),i&1?K3:K1);
  if(!afar){const q=Math.sin(aph*2-i*1.3)*.06;ls(nf+.04,nr+.04,.04,nf+.04+q,nr+.17,0,.014,.008,K2);ls(nf+.04,nr-.04,.04,nf+.04-q,nr-.17,0,.014,.008,K2)}of=nf;or=nr}
 if(!afar){ls(.47,.02,.07,.66,.11,.14,.01,.005,K3);ls(.47,-.02,.07,.66,-.11,.14,.01,.005,K3);if(F.tail)ls(of,or,.05,of-.12,or+.06,.08,.012,.006,K3)}}
/* eight-legged crawlers: a round hind body, a small fore body and eight jointed legs that stand up at the knee. With a tail it is a scorpion:
   the tail curls up over the back with a sting, and pincers go before it */
function spider(a,F){const sc=F.tail===6||F.tail===2||F.crest===2,ab=.15*afat,cb=.09*afat;
 if(sc){ls(-.05,0,.08,.15,0,.08,.11*afat,.09*afat,K1);dab(.2,0,.08,cb,K3)}else{dab(-.14,0,.15,ab,K1);dab(.08,0,.1,cb,K3);if(!afar&&F.pat)dab(-.16,0,.15+ab*.7,ab*.35,K2)}
 for(let k=-1;k<2;k+=2)for(let i=0,n=afar?2:4;i<n;i++){const f0=.12-.07*i,st=Math.sin(aph+i*1.6+k)*.07,fk=f0+(.3-.2*i)*(1.5-i)*.4,ff=f0+(.22-.15*i)*(1.6-i)+st,up=Math.max(0,Math.sin(aph+i*1.6+k))*.04;
  if(afar){ls(f0,.06*k,.1,ff,.42*k,0,.018,.008,K3);continue}
  ls(f0,.05*k,.1,fk,.26*k,.26,.016,.012,K3);ls(fk,.26*k,.26,ff,.44*k,up,.012,.006,K3)}
 if(sc&&!afar){let pf=-.12,pu=.1;for(let i=0;i<5;i++){const an=-.4+i*.62,nf=-.28+Math.cos(an+Math.PI*.5)*.2,nu=.18+Math.sin(an+Math.PI*.5)*.22+.02*i;ls(pf,0,pu,nf,0,nu,.04-.005*i,.035-.005*i,i&1?K3:K1);pf=nf;pu=nu}dab(pf+.04,0,pu-.03,.03,K2);
  for(let k=-1;k<2;k+=2){ls(.24,.05*k,.08,.38,.14*k,.09,.025,.03,K3);ls(.38,.14*k,.09,.5,.1*k+.02*k*Math.sin(aph),.1,.045,.015,K1)}}}
/* mound builders: a tall mound of baked earth with a turret or two, and a few small ones going in and out at its foot */
function mound(a,F){const g=GV,h=.5+.3*g[0],c=MUD;
 ls(0,0,-.05,.02,0,h,.42,.2,c,1);ls(.08,.16,-.04,.1,.18,h*.55,.2,.1,c,1.12);ls(-.08,-.14,-.04,-.07,-.17,h*.45,.2,.09,c,.88);
 if(!afar){ls(-.12,.08,h*.15,-.04,.03,h*.8,.08,.05,K3,.7);ls(.12,-.05,h*.1,.06,-.04,h*.7,.07,.04,c,1.25);dab(.02,0,h*.95,.08,c,1.15);
  for(let i=0;i<5;i++){const an=NOW*(.25+.07*i)*(i&1?1:-1)+i*1.3+a.sd*9,rr=.26+.08*Math.sin(NOW*.6+i*2),x=Math.cos(an)*rr,y=Math.sin(an)*rr;dab(x,y,.01,.022,K1)}}}
/* pond hoppers: a squat body tilted up at the front, a wide head with eyes on top, hind legs folded under it that open on a hop */
function frog(a,F){const hp=ahop,bu=.12+.04*hp;
 ls(-.2,0,bu,.12,0,bu+.08,.15*afat,.12*afat,K1);ls(.1,0,bu+.07,.28,0,bu+.06,.12*afat,.08*afat,K1);
 if(!afar){ls(-.14,0,bu-.06,.2,0,bu,.08*afat,.06*afat,KL,1.1);for(let k=-1;k<2;k+=2){dab(.2,.07*afat*k,bu+.16,.04,K1);dab(.215,.075*afat*k,bu+.18,.02,DARK)}
  if(F.pat===2)for(let i=0;i<3;i++)dab(-.12+i*.1,(i&1?.05:-.05),bu+.12,.03,K3)}
 for(let k=-1;k<2;k+=2){const kf=-.06-.2*hp,ku=bu+.04-.06*hp;ls(-.16,.09*afat*k,bu,kf,.2*k,ku,.06,.045,K3);ls(kf,.2*k,ku,-.2-.3*hp,.14*k,.01,.035,.02,K3);
  ls(.14,.08*afat*k,bu,.2+.06*hp,.13*k,0,.03,.015,K3)}}
/* pond walkers: a long low body that winds as it goes, four legs splayed out to the sides, a long tail */
function newt(a,F){const th=.075*afat,P=q=>[.42-1.25*q,Math.sin(aph-q*5)*.07*Math.min(1,q*2.2)];
 const S=[0,.12,.3,.25,.45,.65,.6,.8,1].map(P);lc(...S[0],.06,...S[1],.06,...S[2],.055,th,K1);lc(...S[3],.055,...S[4],.05,...S[5],.05,th*.6,F.pat===4?K3:K1);lc(...S[6],.05,...S[7],.05,...S[8],.05,th*.35,K1,true);
 if(!afar)lc(...S[0],.06+th*.5,...S[1],.06+th*.5,...S[2],.055+th*.5,th*.35,F.crest===3?K2:KL);
 dab(.47,0,.06,th*1.05,K1);if(!afar){if(F.head)eyes(F.head,.5,.08,th*.7);
  for(let k=-1;k<2;k+=2){const q=Math.sin(aph+(k>0?0:Math.PI))*.07,[f1,r1]=P(.05),[f2,r2]=P(.24);ls(f1,r1+.05*k,.05,f1+.02+q,r1+.2*k,0,.028,.016,K3);ls(f2,r2+.05*k,.05,f2-q,r2+.2*k,0,.028,.016,K3)}}}
/* serpents: a long body in s-bends along the ground, a head a little wider than the neck; now and then a tongue */
function snake(a,F){const th=.055*afat,P=q=>[.5-1.05*q,Math.sin(aph*.7-q*7.6)*.15*Math.min(1,q*1.8)],c=F.pat===2||F.pat===4?K3:K1;
 const S=[0,.2,.4,.3,.5,.7,.6,.8,1].map(P);lc(...S[0],.045,...S[1],.045,...S[2],.045,th,K1);lc(...S[3],.045,...S[4],.045,...S[5],.045,th*.95,c);lc(...S[6],.045,...S[7],.045,...S[8],.045,th*.85,K1,true);
 if(!afar&&(F.pat===1||F.pat===3)){const T=[.1,.3,.5].map(P);lc(...T[0],.045+th*.6,...T[1],.045+th*.6,...T[2],.045+th*.6,th*.35,F.pat===1?K2:KL)}
 dab(.53,Math.sin(aph*.7)*.0,.05,th*1.35,K1);if(!afar){if(F.head)eyes(F.head,.56,.07,th*.7);if(Math.sin(NOW*2.3+a.sd*40)>.85)ls(.6,0,.04,.72,.02,.04,.008,.004,K2)}}
/* domed walkers: a high round shell with plates on it, four stumps of legs, a small head on a neck that comes and goes */
function tortoise(a,F){const sh=.3*afat,nk=.04*Math.sin(NOW*.3+a.sd*20);
 for(let k=-1;k<2;k+=2){const s=Math.sin(aph+(k>0?0:Math.PI))*.05;ls(.17,.16*k,.12,.2+s,.2*k,0,.06,.05,K1);ls(-.17,.16*k,.12,-.18-s,.2*k,0,.06,.05,K1)}
 ls(.25,0,.14,.4+nk,0,.18+nk*.5,.055,.045,K1);dab(.44+nk,0,.2+nk*.5,.065,K1);
 ls(-.34,0,.15,.34,0,.15,.07,.07,K2);ls(-.3,0,.2,.3,0,.2,sh*.75,sh*.75,K3);ls(-.2,0,.33,.2,0,.33,sh*.55,sh*.5,K3,1.1);
 if(!afar){ls(-.2,0,.37,.2,0,.37,.014,.014,K3,.6);for(let i=0;i<3;i++){const f=-.15+.15*i;ls(f,-sh*.55,.3,f,sh*.55,.3,.013,.013,K3,.6)}if(F.head)eyes(F.head,.47+nk,.23+nk*.5,.03)}}
/* shore lurkers: long, low and still in the sun at the water's edge; a long flat snout, eyes on top, a row of plates down the back and the tail */
function croc(a,F){const w=Math.sin(aph*.6)*.08,th=.12*afat;
 ls(-.22,0,.1,.3,0,.1,th,th*.9,K1);ls(-.22,0,.09,-.6,w,.07,th*.85,th*.45,K1);ls(-.6,w,.07,-1,w*2.2,.05,th*.45,.015,K1);
 ls(.3,0,.1,.66,0,.07,th*.55,th*.28,K1);
 for(let k=-1;k<2;k+=2){const q=Math.sin(aph+(k>0?0:Math.PI))*.06;ls(.2,.09*k,.08,.24+q,.24*k,0,.035,.025,K3);ls(-.16,.09*k,.08,-.18-q,.25*k,0,.04,.028,K3)}
 if(afar)return;ls(.36,0,.06,.64,0,.05,.012,.008,DARK);for(let k=-1;k<2;k+=2){dab(.33,.05*k,.17,.028,K1);dab(.34,.05*k,.185,.014,DARK)}
 for(let i=0;i<7;i++){const f=.24-i*.17,r=f<-.22?w*(-.22-f)/.38:0;dab(f,r,.1+th*.75*(f>-.22?1:.6),.028,K3,i&1?.8:1)}}
/* two-legged runners: the body held level over two long legs, a long tail behind to balance a neck and head before */
function runner(a,F){const g=GV,hg=.5+.18*g[0],bd=.12*afat,q=Math.sin(aph)*.2,up=Math.cos(aph);
 ls(-.18,0,hg,.18,0,hg+.04,bd,bd*.8,K1);ls(-.18,0,hg,-.62,.05*aw,hg+.06,bd*.7,.015,F.cover===5?KL:K1);
 const nf=.33+.05*g[1],nu=hg+.3+.12*g[1];ls(.14,0,hg+.04,nf,0,nu,bd*.45,bd*.32,K1);ls(nf,0,nu,nf+.14,0,nu-.03,bd*.4,bd*.22,K1);
 for(let k=-1;k<2;k+=2){const s=k*q,kf=.02+s*.6,ku=hg*.5+Math.max(0,k*up)*.08;ls(0,.06*k,hg-.04,kf+.06,.07*k,ku,.05,.035,K3);ls(kf+.06,.07*k,ku,kf-.04+s*.5,.07*k,Math.max(0,k*up)*.06,.025,.012,K3)}
 if(afar)return;ls(.12,.07,hg-.02,.2,.08,hg-.14,.02,.01,K3);ls(.12,-.07,hg-.02,.2,-.08,hg-.14,.02,.01,K3);
 if(F.cover===5)ls(-.12,0,hg+bd*.6,.1,0,hg+bd*.7,bd*.5,bd*.4,KL,1.1);if(F.crest&&F.crest!==4)crestOn(F.crest,nf+.08,nu+.02,.03,0,hg+bd);if(F.head)eyes(F.head,nf+.08,nu+.01,.035)}
/* armoured grazers: broad, low and heavy, with plates standing up along the back or spikes out to the sides, and a club at the tail or spikes on it */
function armour(a,F){const hg=.28,bd=.2*afat,w=Math.sin(aph*.5)*.06;
 legs4(-.2,.2,hg,.17*afat,.065,.05);ls(-.32,0,hg,.3,0,hg+.02,bd,bd*.85,K1);ls(-.3,0,hg-.02,-.78,w,hg-.04,bd*.5,.04,K1);ls(.3,0,hg,.48,0,hg-.08,bd*.45,bd*.3,K1);
 if(F.tail===4||F.cover===3)dab(-.8,w,hg-.04,.08,K3);
 const n=afar?3:6;for(let i=0;i<n;i++){const t=(i+.5)/n,f=lerp(.26,-.5,t),u=hg+bd*(.75-.3*Math.abs(t-.4));
  if(F.cover===4){for(let k=-1;k<2;k+=2)ls(f,bd*.5*k,u-.03,f-.05,bd*1.4*k,u+.04,.03,.006,K2)}else ls(f,0,u,f-.05,0,u+.13+.06*((i*.37)%1),.06,.015,i&1?K2:K3)}
 if(!afar&&F.head)eyes(F.head,.48,hg-.04,.05)}
/* horned beasts: slender legs, a deep chest, a neck held high and a pair of horns that sweep back; the head goes down to graze */
/* the coat of a grazer is a muted one: its lineage's colour half way to a warm grey, and not darker than a dun, so that light and shade show on it */
function dun(c,lo,k){const l=.3*c[0]+.59*c[1]+.11*c[2],o=[lerp(c[0],l*1.1,k),lerp(c[1],l,k),lerp(c[2],l*.86,k)],q=Math.min(1.8,Math.max(1,lo/Math.max(l,.01)));return[o[0]*q,o[1]*q,o[2]*q]}
const coat=v=>v.dun||(v.dun=[dun(v.a1,.3,.5),dun(v.aL,.42,.4),dun(v.aD,.15,.4)]);
function antelope(a,F){if(!TRIAL)return antelope0(a,F);{const d=coat(VV);K1=d[0];KL=d[1];K3=d[2]}const g=GV,hip=.46+.12*g[0],bd=.1+.047*(afat-.62),bs=bd*1.15,e=aeat;
 quad(a,{hip,f0:-.2,f1:.2,bh:bd,bs,sp:.065,la:.03,lb:.015});
 const s1=QSH[1],us=QSH[2],s0=QHP[1],uh=QHP[2],hl=QHD,rm=(s0+s1)/2-QBD,um=(uh+us)/2,vf=TVN[0],vr=TVN[1],vu=TVN[2],k=vr<0?-1:1,
  el=lerp(.72+.24*QAL-.1*QST+.05*QNOD,-.8,e),nl=lerp(.27,.45,e),c=Math.cos(el),bf=.2,bu=us+bs*.25,hf=bf+nl*c*Math.cos(hl),hr=s1+nl*c*Math.sin(hl),hu=bu+nl*Math.sin(el);
 /* the neck, broad at the withers, up to a head that turns by itself; it goes down to graze, nods with the walk and stands up when the animal looks about */
 toneOn(vf,vr,vu);ls(bf-.05,s1,bu-bs*.25,hf,hr,hu,bs*.8,bs*.36,K1);
 if(afar){ls(hf-.03,hr,hu+.01,hf+.13*Math.cos(hl),hr+.13*Math.sin(hl),hu-.05-.04*e,bd*.5,bd*.22,K1);plain();return}
 toneOn(0,0,1);ls(bf-.06,s1,bu+bs*.42,hf-.03*c,hr,hu+.02,bs*.2,bs*.13,K1);                      /* the light along its crest */
 toneOn(.5,0,-.8);det(bf+.05,s1,bu-bs*.7,hf+.02*c,hr,hu-.05,bs*.3,bs*.18,KL,K1,DT1);
 for(let j=0;j<4;j++){const t=(j+.5+(hsh(j+90)-.5)*.5)/4.6,w=lerp(bs*.6,bs*.3,t),f=lerp(bf-.04,hf,t),r=lerp(s1,hr,t)+k*w*.8,u=lerp(bu-bs*.1,hu,t);   /* the coat of the neck */
  toneOn(.2,k,.2);det(f-.02,r,u-.03,f+.02,r,u+.03,w*.42,w*.3,K1,K1,clamp(DTN*2.6-hsh(j+95)*1.6,0,1)*smooth(.06,.3,Math.abs(vr)/(Math.hypot(vf,vr)||1)),.82+.4*hsh(j+99))}              /* the throat, paler */
 toneOn(0,0,.6);for(let j=0;j<3;j++){const t=(j+.6)/3.4,f=lerp(bf-.04,hf,t),r=lerp(s1,hr,t),u=lerp(bu+bs*.5,hu+.03,t);det(f,r,u,f-.028,r,u+.012,.01,.005,K3,K1,DT2)}   /* a short mane */
 /* the short dark tail, the pale rump round it, and the dark band along the flank */
 toneOn(vf,vr,vu);ls(-.225,s0,uh+bd*.45,-.265,s0+QT*.3,uh-bd*.7,.02,.011,K3);
 toneOn(-1,0,.1);det(-.24,s0,uh-bd*.1,-.24,s0,uh-bd*.1,bd*.5,bd*.5,KL,K1,DT1);
 toneOn(0,k,-.2);det(-.09,rm+k*bd*.93,um-bd*.42,.15,rm+k*bd*.93,um-bd*.5,bd*.15,bd*.12,K3,K1,DT1*smooth(.06,.3,Math.abs(vr)/(Math.hypot(vf,vr)||1)));
 partFrame(hf,hr,hu,hl*1.5);
 toneOn(vf,vr,vu);ls(-.045,0,.02,.14,0,-.055-.05*e,bd*.54,bd*.22,K1);                         /* the head, a wedge down to the muzzle */
 toneOn(.2,0,1);ls(-.03,0,.052,.08,0,.004,bd*.22,bd*.13,K1);plain();dab(.138,0,-.058-.05*e,.019,K3);
 det(.02,k*.022,-.012,.1,k*.02,-.04,.012,.008,KL,K1,DT2*smooth(.06,.3,Math.abs(vr)/(Math.hypot(vf,vr)||1)));                                       /* the pale line of the cheek */
 for(let q=-1;q<2;q+=2){const ea=QEAR*.035;ls(-.03,.03*q,.035,-.08-ea,.09*q,.078+ea*.5,.024,.009,K1);det(-.04,.045*q,.045,-.07-ea,.078*q,.07+ea*.5,.01,.005,KL,K1,DT2);   /* ears, which it flicks */
  ls(0,.025*q,.04,-.08,.05*q,.2,.018,.011,KL,1.2);ls(-.08,.05*q,.2,-.04,.08*q,.32,.011,.005,KL,1.2);                                                               /* horns */
  for(let j=0;j<3;j++){const t=.25+j*.25;det(-.08*t,lerp(.025,.05,t)*q,lerp(.04,.2,t),-.08*t,lerp(.025,.05,t)*q,lerp(.04,.2,t),.013,.013,K3,KL,DT2)}}        /* and their rings */
 if(F.head)eyes(F.head,.06,0,.03);bodyFrame()}
function antelope0(a,F){const g=GV,hg=.46+.12*g[0],bd=.11*afat,e=aeat;
 const sw=Math.sin(aph)*.13,sw2=Math.cos(aph)*.13;for(let k=-1;k<2;k+=2){const s=k>0?sw:-sw,s2=k>0?sw2:-sw2;ls(.2,.06*k,hg,.22+s2,.07*k,0,.03,.014,K3);ls(-.2,.06*k,hg,-.22+s,.07*k,0,.035,.014,K3)}
 ls(-.24,0,hg,.22,0,hg+.03,bd,bd*1.05,K1);if(!afar)ls(-.2,0,hg-bd*.5,.18,0,hg-bd*.45,bd*.5,bd*.5,KL,1.15);
 const hf=lerp(.4,.42,e),hu=lerp(hg+.3,.08,e);ls(.2,0,hg+.04,hf,0,hu,bd*.55,bd*.4,K1);ls(hf,0,hu,hf+.12,0,hu-.05-.04*e,bd*.45,bd*.25,K1);
 if(!afar){for(let k=-1;k<2;k+=2){ls(hf,.025*k,hu+.03,hf-.08,.05*k,hu+.2,.016,.009,KL,1.2);ls(hf-.08,.05*k,hu+.2,hf-.04,.08*k,hu+.32,.009,.004,KL,1.2)}
  ls(-.24,0,hg+.02,-.3,.02*aw,hg-.1,.03,.015,K2);dab(-.22,0,hg,.06,KL,1.2);if(F.head)eyes(F.head,hf+.06,hu,.03)}}
/* tree climbers: up in a crown it sits hunched with its arms on a branch and its long tail hanging, and looks about; on its way it goes on all fours */
function climber(a,F){const go=clamp((a.sp||0)/(a.spd*.5+.01),0,1),look=.4*Math.sin(NOW*.5+a.sd*9),bd=.1*afat;
 if(go>.5){const hg=.2;legs4(-.15,.15,hg,.1,.035,.02);ls(-.18,0,hg,.16,0,hg+.03,bd,bd*.9,K1);dab(.24,0,hg+.07,bd*.8,K1);ls(-.18,0,hg,-.3,.1*aw,hg+.25,.03,.025,K2);ls(-.3,.1*aw,hg+.25,-.2,.05,hg+.45,.025,.012,K2);if(!afar&&F.head)eyes(F.head,.3,hg+.1,.035);return}
 ls(0,0,.02,.04,0,.32,bd*1.1,bd*.85,K1);dab(.07+.03*Math.cos(look),.03*Math.sin(look),.42,bd*.8,K1);
 for(let k=-1;k<2;k+=2){ls(.04,.07*k,.28,.16,.09*k,.08,.028,.02,K3);ls(.02,.07*k,.06,.13,.09*k,-.02,.035,.025,K3)}
 ls(-.04,0,.04,-.12,.06*aw,-.3,.035,.03,F.pat===1?K3:K2);ls(-.12,.06*aw,-.3,-.05,.04,-.62,.03,.012,F.pat===1?KL:K2);
 if(!afar){dab(.12+.03*Math.cos(look),.03*Math.sin(look),.42,bd*.45,KL,1.15);if(F.head)eyes(F.head,.14+.04*Math.cos(look),.45,.04);if(F.cover===5)ls(-.02,0,.3,.0,0,.12,bd*.6,bd*.5,KL,1.1)}}
/* tall-finned hunters: a long body pointed at the snout, a tall fin on the back, long fins at the breast, a tail with two lobes, one higher */
function shark(a,F){const w=aw*.1,b=.15*afat;
 ls(.52,0,.01,.05,0,0,.03,b,K1);ls(.05,0,0,-.48,w,0,b,.045,K1);ls(.4,0,-.05,-.3,w*.5,-.07,.05,.05,KL,1.05);
 ls(.06,0,b*.6,-.12,0,b*.6+.36*afat,.09,.008,K1);ls(-.48,w,0,-.68,w*1.5,.26,.05,.008,K1);ls(-.48,w,0,-.62,w*1.4,-.15,.04,.008,K1);
 for(let k=-1;k<2;k+=2)ls(.16,.1*afat*k,-.06,-.08,.4*afat*k,-.18,.07,.01,K1);
 if(afar)return;ls(-.3,w*.6,.06,-.38,w*.8,.16,.03,.005,K3);for(let i=0;i<3;i++)ls(.3-i*.04,.09*afat,0,.29-i*.04,.09*afat,-.07,.008,.008,K3);dab(.42,.06*afat,.03,.018,DARK);dab(.42,-.06*afat,.03,.018,DARK)}
/* eight-armed crawlers: a soft bag of a body with two eyes, and arms that curl out over the bed */
function octopus(a,F){const n=afar?4:8,rot=a.sd*6,bu=.16+.03*Math.sin(NOW*.6+a.sd*9);
 for(let i=0;i<n;i++){const an=rot+i*TAU/n,c=Math.cos(an),s=Math.sin(an),cu=.12*Math.sin(aph*.5+i*1.3),c2=Math.cos(an+cu*2.5),s2=Math.sin(an+cu*2.5);
  lc(c*.06,s*.06,.07,c*.28,s*.28,.03,c2*.48,s2*.48,.02+.04*Math.max(0,Math.sin(aph*.3+i)),.045,i&1?K1:K3,true)}
 ls(0,0,.08,-.16,0,bu+.18,.15*afat,.12*afat,K1);if(!afar){ls(-.04,0,.14,-.14,0,bu+.15,.07*afat,.05*afat,KL,1.1);for(let k=-1;k<2;k+=2){dab(.07,.07*k,.15,.035,KL,1.2);dab(.08,.075*k,.155,.016,DARK)}}}
/* sea turtles: a flat shell, long front flippers that beat slowly like wings, short hind ones, a head held out */
function turtle(a,F){const fl=Math.sin(aph*.5)*.22,sh=.22*afat;
 for(let k=-1;k<2;k+=2){ls(.14,.13*k,0,-.06,.56*k,fl,.075,.014,K1);ls(-.2,.1*k,0,-.36,.27*k,-fl*.4,.05,.012,K1)}
 ls(.24,0,.02,.44,0,.04,.065,.05,K1);dab(.46,0,.045,.06,K1);ls(-.3,0,.02,.3,0,.04,sh,sh*.95,K3);
 if(afar)return;ls(-.22,0,.08,.22,0,.09,sh*.6,sh*.55,K3,1.15);ls(-.24,0,.12,.24,0,.13,.012,.012,K3,.6);for(let i=0;i<3;i++){const f=-.14+.14*i;ls(f,-sh*.65,.11,f,sh*.65,.11,.012,.012,K3,.6)}
 for(let k=-1;k<2;k+=2){dab(.47,.035*k,.065,.014,DARK)}}
/* sea scorpions: a long body of plates that narrows to a spike, two broad paddles to row with, short legs and small pincers before */
function seascorp(a,F){const n=afar?3:6,w=aw*.04;let of=.36,ww=.15*afat;
 for(let i=0;i<n;i++){const t=(i+1)/n,nf=.36-t*.78,nw=.15*afat*(1-.6*t),nr=Math.sin(aph*.6-i)*w*t;ls(of,0,.06,nf,nr,.06,ww,nw,i&1?K3:K1);of=nf;ww=nw}
 ls(of,0,.06,of-.36,w*3,.08,.04,.005,K3);
 for(let k=-1;k<2;k+=2){const r=Math.sin(aph*.7+(k>0?0:.3))*.12;ls(.08,.12*k,.04,-.08+r,.42*k,.05,.05,.07,K2);if(!afar)for(let j=0;j<3;j++){const q=Math.sin(aph+j*1.7)*.04;ls(.3-j*.08,.1*k,.03,.32-j*.08+q,.25*k,-.02,.016,.01,K3)}}
 if(!afar){for(let k=-1;k<2;k+=2){ls(.36,.04*k,.06,.48,.08*k,.06,.02,.015,K3);dab(.28,.07*k,.11,.025,DARK)}}}
/* long-necked swimmers: a stout body rowed by four flippers, a short tail, and a long neck with a small head that goes ahead of it */
function plesio(a,F){const g=GV,fl=Math.sin(aph*.45)*.18,w=aw*.05,nk=.32+.18*g[1],hw=Math.sin(NOW*.4+a.sd*9)*.06;
 for(let k=-1;k<2;k+=2){ls(.06,.12*afat*k,-.03,-.12,.44*k,fl,.08,.015,K1);ls(-.2,.1*afat*k,-.03,-.34,.36*k,-fl*.8,.07,.013,K1)}
 ls(-.26,0,0,.14,0,.01,.15*afat,.15*afat,K1);ls(-.26,0,0,-.52,w,0,.11*afat,.015,K1);if(!afar)ls(-.2,0,-.07,.12,0,-.06,.08*afat,.07*afat,KL,1.1);
 lc(.12,0,.02,.12+nk*.6,hw*.5,.06,.12+nk*1.1,hw,.1,.05*afat,K1);dab(.14+nk*1.1,hw,.1,.055,K1);ls(.15+nk*1.1,hw,.1,.24+nk*1.1,hw,.09,.04,.015,K1);
 if(!afar){dab(.17+nk*1.1,hw+.03,.12,.012,DARK);dab(.17+nk*1.1,hw-.03,.12,.012,DARK)}}
/* beach sleepers: a heavy body that lies on the sand and tapers to the hind flippers, the head raised now and then, short fore flippers to hitch along on */
function seal(a,F){const lift=.06+.08*smooth(.2,.8,Math.sin(NOW*.21+a.sd*30)),go=clamp((a.sp||0)/(a.spd+.01),0,1),hb=Math.sin(aph*1.5)*.04*go;
 ls(.18,0,.15+hb,-.42,0,.08,.17*afat,.06,K1);ls(.15,0,.2+hb,.3,0,.2+lift+hb,.11*afat,.09*afat,K1);dab(.36,0,.22+lift+hb,.085*afat,K1);ls(.4,0,.21+lift+hb,.47,0,.2+lift+hb,.04,.03,K3);
 for(let k=-1;k<2;k+=2){ls(.12,.13*afat*k,.08,.2+hb,.26*afat*k,0,.045,.02,K3);ls(-.42,0,.08,-.56,.1*k,.06,.045,.012,K3)}
 if(afar)return;ls(.12,0,.05,-.3,0,.04,.1*afat,.05,KL,1.15);if(F.pat===2)for(let i=0;i<4;i++)dab(.08-i*.12,(i&1?.07:-.07),.2,.03,K3);
 for(let k=-1;k<2;k+=2)dab(.39,.045*k,.27+lift+hb,.016,DARK)}
/* sea cucumbers: a fat soft body that lies on the bed and hardly moves, warts along its back, a crown of short arms at the front */
function cucumber(a,F){const w=Math.sin(aph*.3)*.06,b=.13*afat;
 lc(.4,0,.07,0,w,.12,-.42,0,.07,b,K1);if(afar)return;lc(.36,0,.12,0,w,.18,-.36,0,.12,b*.4,KL);
 for(let i=0;i<5;i++){const f=.28-i*.14;dab(f,w*(1-Math.abs(f)*2)+(i&1?.05:-.05),.2,.022,K3,1.2)}
 for(let i=0;i<5;i++){const an=(i-2)*.55,c=Math.cos(an),s=Math.sin(an),q=.04*Math.sin(NOW*.8+i);ls(.42,0,.1,.5+c*.08,s*.12,.14+q+Math.abs(s)*.03,.02,.006,K2)}}
/* darters: a long thin body of rings, great eyes, and four long narrow wings held out flat that shimmer */
function dragonfly(a,F){const fl=Math.sin(aph*5)*.05;
 ls(.04,0,0,-.62,0,.02,.04,.014,K1);if(!afar)for(let i=1;i<4;i++)dab(-.1-i*.13,0,.005,.022,K3);dab(.1,0,0,.06,K1);
 for(let k=-1;k<2;k+=2){ls(.12,.03*k,.03,.04,.6*k,.04+fl,.06,.03,KL,1.25);ls(.04,.03*k,.03,-.06,.52*k,.03-fl,.055,.028,KL,1.15)}
 if(!afar){dab(.2,.04,.02,.045,K2);dab(.2,-.04,.02,.045,K2)}}
/* buzzing swarms: a round furry body in bands, a dark head, wings that are a blur over the back */
function bee(a,F){const b=.13*afat,fl=Math.sin(aph*6)*.06;
 ls(.1,0,0,-.22,0,0,b,b*.8,K1);dab(.18,0,0,.075,K3);
 if(!afar){for(let i=0;i<2;i++)ls(-.04-i*.1,-b*.9,.01,-.04-i*.1,b*.9,.01,.03,.03,K3);ls(-.22,0,0,-.3,0,0,.025,.006,K3)}
 for(let k=-1;k<2;k+=2)ls(.06,.03*k,.1,-.08,.26*k,.2+fl,.09,.05,KL,1.3)}
/* night flutterers: a small dark body with ears, and wings of skin held out on long fingers, beating quick and uneven */
function bat(a,F){const fl=Math.sin(aph*1.8)*.5+.1*Math.sin(aph*3.1),cf=Math.cos(fl),sf=Math.sin(fl),b=.09*afat;
 ls(.16,0,0,-.18,0,0,b,b*.6,K3);dab(.2,0,.02,.06,K3);
 if(!afar){ls(.22,.03,.05,.25,.04,.13,.025,.006,K3);ls(.22,-.03,.05,.25,-.04,.13,.025,.006,K3)}
 for(let k=-1;k<2;k+=2){const tx=.62*cf,tu=.62*sf;ls(.08,.04*k,0,.02,tx*k,tu,.13,.07,K1,.55);ls(-.02,.04*k,0,-.14,tx*.75*k,tu*.75,.12,.05,K3,.9);
  ls(.1,.04*k,.01,.02,tx*k,tu+.01,.02,.008,K3);if(!afar){ls(.02,tx*.4*k,tu*.4,-.1,tx*.85*k,tu*.85,.012,.006,K3);ls(.02,tx*.4*k,tu*.4,-.16,tx*.55*k,tu*.55,.012,.006,K3)}}}
/* great leather wings: long narrow wings of skin that hardly beat, a small body, a long beak and a crest that sweeps back from the head */
function pterosaur(a,F){const fl=Math.sin(aph*.5)*.22+.08,cf=Math.cos(fl),sf=Math.sin(fl),b=.08*afat;
 ls(.18,0,0,-.2,0,0,b,b*.5,K1);ls(.18,0,.02,.3,0,.04,.05,.04,K1);ls(.3,0,.04,.58,0,.01,.04,.006,K1);ls(.3,0,.06,.1,0,.2,.04,.006,K2);
 for(let k=-1;k<2;k+=2){ls(.1,.04*k,.01,.06,.95*cf*k,.95*sf,.035,.012,K3);ls(.06,.05*k,0,-.08,.8*cf*k,.8*sf,.16,.04,K1);ls(-.04,.05*k,0,-.16,.4*cf*k,.4*sf,.12,.05,KL,1.05)}
 if(!afar)dab(.32,.03,.06,.014,DARK)}
/* waders: they stand in the shallows on long thin legs, the neck folded in an s, a long bill; now and then the head goes down into the water */
function wader(a,F){const e=aeat,go=clamp((a.sp||0)/(a.spd+.01),0,1),st=Math.sin(aph*.8)*.12*go,hg=.55,bd=.09*afat;
 for(let k=-1;k<2;k+=2){const s=k>0?st:-st;ls(0,.03*k,hg,.02+s*.6,.04*k,hg*.5,.016,.012,K3);ls(.02+s*.6,.04*k,hg*.5,s,.04*k,0,.012,.008,K3)}
 ls(-.24,0,hg+.1,.1,0,hg+.14,bd,bd*.9,K1);ls(-.24,0,hg+.1,-.36,0,hg+.04,bd*.7,.02,KL,1.05);if(!afar)ls(-.2,0,hg+.14+bd*.4,.06,0,hg+.16+bd*.4,bd*.55,bd*.4,KL,1.1);
 const hf=lerp(.14,.38,e),hu=lerp(hg+.48,.12,e);lc(.08,0,hg+.16,lerp(.24,.32,e),0,lerp(hg+.3,hg*.6,e),hf,0,hu,.028*afat,K1);dab(hf,0,hu,.04,K1);
 ls(hf+.02,0,hu,hf+.24,0,hu-.04-.15*e,.018,.004,K2);if(!afar){dab(hf+.02,.025,hu+.01,.01,DARK);dab(hf+.02,-.025,hu+.01,.01,DARK);if(F.crest===6)crestOn(6,hf-.02,hu+.02,.02,0,hg+.2)}}
/* high soarers: broad wings held out still with the tips spread like fingers, a fanned tail, a pale head; it circles high and seldom beats */
function raptor(a,F){const fl=Math.sin(aph*.25)*.06+.05,cf=Math.cos(fl),sf=Math.sin(fl),b=.09*afat;
 ls(.26,0,0,-.22,0,0,b*.8,b,K1);dab(.3,0,.01,.055,KL,1.15);ls(.34,0,0,.4,0,-.03,.025,.008,K2);
 for(let k=-1;k<2;k+=2){ls(.08,.04*k,0,-.02,.48*cf*k,.48*sf,.14,.13,K1);ls(-.02,.48*cf*k,.48*sf,-.06,.82*cf*k,.82*sf,.12,.08,K1);
  if(!afar)for(let j=0;j<3;j++)ls(-.04-.04*j,.8*cf*k,.8*sf,-.08-.07*j,(.97-.03*j)*cf*k,(.97-.03*j)*sf,.022,.006,K3)}
 ls(-.2,0,0,-.42,.07,0,.05,.025,K2);ls(-.2,0,0,-.42,-.07,0,.05,.025,K2)}
const DRAW={centipede,spider,termite:mound,frog,newt,snake,tortoise,croc,runner,armour,antelope,climber,shark,octopus,turtle,seascorp,plesio,seal,cucumber,dragonfly,bee,bat,pterosaur,wader,raptor};
function drawActor(a,time,far){if(CALM)return;   /* the quiet world draws no animal by itself (calmLife) */
 const s=a.s,v=a.v,F=a.sd<.42?v.F0:v.F;   /* not every one of them wears the crest */
 px=a.x;py=a.y;pz=a.z;LL=a.L*a.sc*a.sc*(3-2*a.sc);SD=a.sd;SN=0;AB=a.born;
 ahop=v.kind==='hopper'||v.kind==='frog'?Math.max(0,Math.sin(a.ph*.7))*(a.sp===undefined?1:clamp(a.sp/(a.spd*.6+.01),0,1))*(1-a.eat)*(1-a.down):0;py+=ahop*.45*LL;
 lightAt(px,py,pz);
 {const k=.86+.28*a.sd;AL[0]*=k;AL[1]*=k;AL[2]*=k}aeat=a.eat;adown=a.down;ahide=!v.still?0:a.hide===undefined?smooth(.05,.6,a.sp):a.hide;
 let hx=a.hx,hy=a.hy,hz=a.hz;const mp=a.m===2?.42:.7;if(hy>mp||hy<-mp){hy=hy>0?mp:-mp;const n=Math.hypot(hx,hz)||1,qq=Math.sqrt(1-hy*hy)/n;hx*=qq;hz*=qq}
 const hn=Math.hypot(hx,hz)||1;fx_=hx;fy_=hy;fz_=hz;rx_=-hz/hn;rz_=hx/hn;ux_=-rz_*fy_;uy_=rz_*fx_-rx_*fz_;uz_=rx_*fy_;
 if(adown>.01){const k=1-.62*adown;ux_*=k;uy_*=k;uz_*=k}
 /* an upright swimmer holds its body on end */
 if(v.kind==='seahorse'){const c=.45,sn=.89,ax=fx_*c+ux_*sn,ay=fy_*c+uy_*sn,az=fz_*c+uz_*sn;ux_=ux_*c-fx_*sn;uy_=uy_*c-fy_*sn;uz_=uz_*c-fz_*sn;fx_=ax;fy_=ay;fz_=az}
 ADK=.25+.75*clamp(1.25-(AL[0]+AL[1]+AL[2])*.75,0,1);aw=Math.sin(a.ph);aw2=Math.cos(a.ph);afat=.62+s.v[0]*.95;afar=far;aph=a.ph;K1=v.a1;K2=v.aA;K3=v.aD;KL=v.aL;GV=s.v;VV=v;
 if(a.m===0){/* a speck: of the vents (it glows), of the light, a hunter with its lashes, a rotter with its tail, methane makers in twos */
  const nuc=s.inn&I.NUC,eat=s.guild>=2;
  dab(0,0,0,1,K1,1.1,v.vent?4:1);dab(.15,.1,0,.4,nuc&&eat?K2:KL,1.2,v.vent?4:0);
  if(!far){if(nuc&&eat)for(let i=0;i<3;i++){const an=i*2.1+aph*.2;ls(Math.cos(an),Math.sin(an),0,Math.cos(an)*1.7,Math.sin(an)*1.7,aw*.3,.12,.03,KL)}
   else if(eat||(s.inn&I.ROT))ls(-1,0,0,-2.2,aw*.5,0,.14,.05,KL);
   else if(s.inn&I.METH)dab(-1.1,.4,0,.6,K1,1,1)}
  return}
 if(DRAW[v.kind])DRAW[v.kind](a,F);else if(v.kind==='gardeneel')gardenEel(a);else if(v.kind==='lookout')lookout(a);else if(v.kind==='flatfish')flatFish(a,F);
 else if(v.kind==='roller'&&a.roll>.01){const q=smooth(0,1,a.roll),l=LL;LL=l*q;ball(a);if(q<.99){LL=l*(1-q);spine(a,F)}LL=l}
 else if(F.plan===1)radial(a,F);else if(F.plan===4&&(a.m===1||a.m===2||a.m===5&&F.gas))colony(a,F);else spine(a,F);
 /* a lantern fly: a light at its tail that comes and goes */
 if(v.kind==='lanternfly'){const pl=.5+.5*Math.sin(a.ph*.13+a.sd*40);dab(-.34,0,0,.05+.05*pl,v.c2,1.3,3);if(!far)lamp(-.34,0,0,.3+.4*LL,.34*pl)}
 if(far)return;
 if(F.glow&&F.crest!==4&&a.m!==5&&v.kind!=='comb')glow(a.x,a.y+.05*LL,a.z,.4+.5*LL,v.c2,.26*ADK);
 /* a mind of the sea or of the air carries its light with it; those of the land keep theirs at a camp */
 if(a.lit)glow(a.x,a.y+(a.m===5?-.1:.2)*LL,a.z,.9+.4*LL,v.c2,.34*ADK)}

/* ---------- motes: the chemistry before life, and the glow of vents ---------- */
const NM=640,motes=[];
function moteSpot(m){
 const W=S.W,sea=SEA;let k=0;for(let i=0;i<8;i++){k=Math.random()*NR|0;const o=S.org[k]/(S.orgMax+.02);if(Math.random()<o*o+.02)break}
 m.k=k;m.vent=null;
 if(S.vent[k]>.4&&W.vents.length){let b=null,bd=1e9;for(const v of W.vents){const d=Math.hypot(v.x-rcx(k),v.z-rcz(k));if(d<bd){bd=d;b=v}}
  if(b&&bd<40){m.vent=b;const an=Math.random()*TAU,r=Math.random()*Math.random()*14;m.x=b.x+Math.cos(an)*r;m.z=b.z+Math.sin(an)*r;m.y=H(m.x,m.z)+.5+Math.random()*16;return}}
 for(let i=0;i<6;i++){const x=clamp(rcx(k)+(Math.random()-.5)*RS,-236,236),z=clamp(rcz(k)+(Math.random()-.5)*RS,-236,236),g=H(x,z);
  if(g<sea-.3){m.x=x;m.z=z;m.y=Math.max(g+.3,sea-.3-Math.random()*Math.random()*5);return}
  if(g<sea+1.5){m.x=x;m.z=z;m.y=g+.25;return}}
 m.x=rcx(k);m.z=rcz(k);m.y=Math.min(H(m.x,m.z)+.3,sea-.5)}
function initMotes(){motes.length=0;for(let i=0;i<NM;i++){const m={k:0,x:0,y:0,z:0,ph:Math.random()*TAU,ci:Math.random()*4|0,sd:Math.random()*100,vent:null,life:Math.random()*30};moteSpot(m);motes.push(m)}}
function atom(x,y,z,r,c,seed){C1[0]=c[0]*1.1;C1[1]=c[1]*1.1;C1[2]=c[2]*1.1;const i=put(MOVING,x-cU[0]*r,y-cU[1]*r,z-cU[2]*r,x+cR[0]*r*.1,y,z+cR[2]*r*.1,x+cU[0]*r,y+cU[1]*r,z+cU[2]*r,r*2,C1,C1,3,0,.15,1,seed%1);if(i>=0)MOVING.a[i+27]=1}
function bond(x0,y0,z0,x2,y2,z2,seed){const i=put(MOVING,x0,y0,z0,(x0+x2)/2,(y0+y2)/2,(z0+z2)/2,x2,y2,z2,.05,WHITE,WHITE,2,0,.2,1,seed%1);if(i>=0)MOVING.a[i+27]=1}
function drawMotes(dt,time){
 const show=S.alive?Math.max(.22,1-(S.tick-S.lifeT)/700):1,n=NM*show|0,ch=S.chem,W=S.W;
 for(let i=0;i<n;i++){const m=motes[i];m.life-=dt;m.ph+=dt*.6;
  if(m.vent){m.y+=dt*(.5+.5*hr(m.sd,1));m.x+=Math.sin(m.ph+m.sd)*dt*.4;m.z+=Math.cos(m.ph*.8+m.sd)*dt*.4;if(m.y>SEA-.4)m.life=-1}
  else{m.x+=Math.sin(m.ph*.5+m.sd)*dt*.3;m.z+=Math.cos(m.ph*.4+m.sd*2)*dt*.3}
  if(m.life<0){moteSpot(m);m.life=18+Math.random()*24}
  const dx=m.x-cam.x,dz=m.z-cam.z,d2=dx*dx+dz*dz;if(d2>240*240)continue;
  const org=S.org[m.k],act=ch>=3&&hr(m.sd,2)<org*.9,c=act?ACCENT:ATOMS[m.ci],dy=m.y-cam.y,b=(.3+.7*org)*Math.min(1,m.life*.5,(42-m.life)*.5+1)*clamp((d2+dy*dy-16)/600,.12,1);   /* dimmer right before the eye */
  glow(m.x,m.y,m.z,act?1.7:1.1,c,b*(act?.75:.5));
  if(d2>70*70)continue;
  const r=.11,qq=m.ph,sd=m.sd*.01;
  if(ch>=5&&hr(m.sd,3)<.3)glow(m.x,m.y,m.z,.7,ACCENT,.5);
  if(ch>=4&&hr(m.sd,4)<.35){let ox=m.x-.4,oy=m.y;for(let j=0;j<5;j++){const nx=m.x-.4+j*.2,ny=m.y+Math.sin(qq*2+j)*.07;atom(nx,ny,m.z,r*.8,ATOMS[(m.ci+j)&3],sd+j*.13);if(j)bond(ox,oy,m.z,nx,ny,m.z,sd+.5);ox=nx;oy=ny}}
  else if(ch>=1){const k2=2+(hr(m.sd,5)*3|0);let ox=0,oy=0;for(let j=0;j<k2;j++){const an=qq+j*TAU/k2,nx=m.x+Math.cos(an)*.2,ny=m.y+Math.sin(an)*.2;atom(nx,ny,m.z,r,ATOMS[(m.ci+j)&3],sd+j*.13);if(j)bond(ox,oy,m.z,nx,ny,m.z,sd+.5);ox=nx;oy=ny}}
  else atom(m.x,m.y,m.z,r,c,sd)}
 for(const v of W.vents){const dx=v.x-cam.x,dz=v.z-cam.z;if(dx*dx+dz*dz>300*300)continue;const y=H(v.x,v.z),dy=y-cam.y;glow(v.x,y+1.5,v.z,11*S.ventBoost,WARM,(.42+.08*Math.sin(time*.9+v.x))*clamp(Math.sqrt(dx*dx+dy*dy+dz*dz)/34,.3,1));   /* from inside it, the glow would be all there is to see */
 
  if(Math.random()<dt*3)part(v.x+(Math.random()-.5)*2,y+1,v.z+(Math.random()-.5)*2,(Math.random()-.5)*.5,1.2+Math.random()*1.6,(Math.random()-.5)*.5,5+Math.random()*4,1.3,WARM,0,0,.5)}}

/* =====================================================================
   EVENTS
   ===================================================================== */
const parts=[],FIRE1=[1.9,.6,.12],FIRE2=[2.4,1.5,.45];
function part(x,y,z,vx,vy,vz,life,size,c,type,grav,al){if(parts.length<2600)parts.push({x,y,z,vx,vy,vz,life,max:life,size,c,type,grav,al:al||1,sd:Math.random()})}
/* fluff: a seed head lets go of a speck now and then, from plants near the eye, and the wind takes it */
let fluffT=0;
function fluff(time){if(time<fluffT)return;fluffT=time+.3;
 for(let t=0;t<8;t++){const x=cam.x+(Math.random()-.5)*120,z=cam.z+(Math.random()-.5)*120;if(Math.abs(x)>236||Math.abs(z)>236)continue;
  const k=clamp(Math.floor((z+WS/2)/RS),0,RG-1)*RG+clamp(Math.floor((x+WS/2)/RS),0,RG-1),w=reg[k].lw;let s=null,fx=0,fy=0,fz=0;
  if((t&1)||!w){const i=k*SLOTS+(Math.random()*SLOTS|0);s=slotS[i];if(s&&!(slotD[i]>0)){fx=slotX[i];fz=slotZ[i];fy=slotY[i]+(s.size>.52?slotH[i]*.7:1)}}
  else{const i=Math.random()*LN|0;s=w.S[i];if(s&&!(w.D[i]>0)){fx=w.X[i];fz=w.Z[i];fy=w.Y[i]+.4}}
  if(!s||s.b[6]!==5||s.guild!==1||!(s.inn&I.SEED)||fy<SEA)continue;
  part(fx+(Math.random()-.5),fy,fz+(Math.random()-.5),.5+Math.random()*.6,.22+Math.random()*.3,.2+Math.random()*.4,7+Math.random()*6,.09+Math.random()*.06,lit(FLUFF,UPN,shadeAt(fx,fz),fy,1.1),2,-.03);return}}
function drawParts(dt){
 for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.life-=dt;if(p.life<=0){parts[i]=parts[parts.length-1];parts.pop();continue}
  p.vy-=p.grav*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const f=p.life/p.max,ed=Math.hypot(p.x-cam.x,p.y-cam.y,p.z-cam.z);   /* ed: how far from the eye. What is right before it thins out: one puff or glow there was all there was to see, and the picture went pale in two seconds */
  if(p.type===0)glow(p.x,p.y,p.z,p.size*(.5+.5*f),p.c,p.al*f*smooth(p.size*.5,p.size*5+4,ed));
  else if(p.type===2){const r=p.size,sw=Math.sin(p.sd*40+p.life*1.3)*.15;put(MOVING,p.x+sw-cU[0]*r,p.y-cU[1]*r,p.z-cU[2]*r,p.x+sw+cR[0]*r*.1,p.y,p.z+cR[2]*r*.1,p.x+sw+cU[0]*r,p.y+cU[1]*r,p.z+cU[2]*r,r*2,p.c,p.c,3,0,.6,Math.min(1,(1-f)*6)*Math.min(1,f*4)*.8,p.sd)}
  else{/* smoke and ash: three curled strokes that turn slowly round the puff, lighter where they face up */
   const r=p.size*(1+(1-f)*1.6)*Math.min(1,f*4),sh=(.8+.4*f)*(.4+.5*shadeAt(p.x,p.z)),fade=Math.min(1,f*2.5)*smooth(r*.6+3,r*2.4+16,ed),op=.92*(p.al<1?p.al*Math.min(1,(p.max-p.life)*.7):1),rot=p.sd*40+(p.max-p.life)*(.2+p.sd*.3)*(p.sd>.5?1:-1);
   if(op>.01&&fade>.02)for(let j=0;j<3;j++){const a=rot+j*2.1,m=a+1.05,b=a+2.1,k=sh*(1+.3*Math.sin(m));
    for(let e=0;e<3;e++)C1[e]=p.c[e]*k*SMOKE[e];C2[0]=C1[0]*1.35;C2[1]=C1[1]*1.35;C2[2]=C1[2]*1.35;
    const ca=Math.cos(a)*r*.7,sa=Math.sin(a)*r*.7,cm=Math.cos(m)*r*1.1,sm=Math.sin(m)*r*1.1,cb=Math.cos(b)*r*.7,sb=Math.sin(b)*r*.7;
    const at=put(MOVING,p.x+cR[0]*ca+cU[0]*sa,p.y+cR[1]*ca+cU[1]*sa,p.z+cR[2]*ca+cU[2]*sa,p.x+cR[0]*cm+cU[0]*sm,p.y+cR[1]*cm+cU[1]*sm,p.z+cR[2]*cm+cU[2]*sm,
     p.x+cR[0]*cb+cU[0]*sb,p.y+cR[1]*cb+cU[1]*sb,p.z+cR[2]*cb+cU[2]*sb,r*.95,C1,C2,0,0,.4,op,p.sd+j*.31);if(at>=0){MOVING.a[at+28]=clamp(r*.5,.3,4);MOVING.a[at+29]=1-fade}}   /* it ends some way above the ground, and thins out (fade) by being eaten from its edges, not by turning see-through: SOFT in brush.js */
   p.vx*=1-dt*.4;p.vz*=1-dt*.4}}}
function stampFx(x,z,r,scorch,lava){const c=WS/FXN,i0=Math.max(0,Math.floor((x-r+WS/2)/c)),i1=Math.min(FXN-1,Math.ceil((x+r+WS/2)/c)),j0=Math.max(0,Math.floor((z-r+WS/2)/c)),j1=Math.min(FXN-1,Math.ceil((z+r+WS/2)/c));
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const d=Math.hypot((i+.5)*c-WS/2-x,(j+.5)*c-WS/2-z)/r;if(d>=1)continue;const f=1-d*d,o=(j*FXN+i)*4;
  fxData[o]=Math.max(fxData[o],255*scorch*f);fxData[o+1]=Math.max(fxData[o+1],255*lava*f*f)}fxDirty=fxLive=true}
let fxClock=0;
function decayFx(dt){fxClock+=dt;if(fxClock<.5)return;fxClock=0;if(!fxLive)return;let any=false;const slow=Math.random()<.25;
 for(let o=0;o<fxData.length;o+=4){if(fxData[o+1]>0){fxData[o+1]=Math.max(0,fxData[o+1]-2);any=true}if(slow&&fxData[o]>0){fxData[o]--;any=true}else if(fxData[o]>0)any=true}
 fxLive=any;fxDirty=true}
/* This is a picture to have on beside your work, so an event must not startle: the light of an impact swells and
   fades (flash follows flashT), the ground rumbles slowly instead of rattling, and both are weaker from far away. */
const fxs=[];let flash=0,flashT=0,shake=0,stormVis=0,stormT=0,holdTerrain=0;
const near=(x,z)=>Math.exp(-Math.hypot(x-cam.x,z-cam.z)/300);
/* delay: seconds to wait before it shows, so the camera can turn that way first. The ground keeps its old shape until then. */
export function startFx(e,delay=0){
 if(e.t==='meteor'){fxs.push({t:'meteor',x:e.x,z:e.z,m:e.m,rad:e.rad,age:-delay,hit:false});holdTerrain++}
 else if(e.t==='volcano'){const v=S.W.volc[e.vi];fxs.push({t:'volcano',x:v.x,z:v.z,R:v.R,m:e.m,age:-delay,dur:9+16*e.m,on:false});holdTerrain++}
 else if(e.t==='solar'){if(stormT<=0&&stormVis<.05)U.uStormT.value=NOW;stormT=25+45*e.m;flashT=Math.max(flashT,.05+.07*e.m)}
 else if(e.t==='life')fxs.push({t:'life',k:e.k,age:-delay})}
function stepFx(dt,time){
 const ring=U.uRing.value;flash+=(flashT-flash)*(1-Math.exp(-dt*4));flashT*=Math.exp(-dt*.9);shake*=Math.exp(-dt*1.2);ring.z+=75*dt;ring.w*=Math.exp(-dt*.8);
 if(stormT>0){stormT-=dt;stormVis=Math.min(1,stormVis+dt*.5)}else stormVis=Math.max(0,stormVis-dt*.12);
 const W=S.W;
 for(let i=fxs.length-1;i>=0;i--){const f=fxs[i];f.age+=dt;if(f.age<0)continue;
  if(f.t==='life'){const x=rcx(f.k),z=rcz(f.k),y=Math.min(H(x,z)+3,SEA-1);fxs.splice(i,1);
   for(let j=0;j<70;j++){const a=Math.random()*TAU,b=Math.random()*1.7;part(x,y,z,Math.cos(a)*b,(Math.random()-.3)*1.3,Math.sin(a)*b,5+Math.random()*6,1.1,ACCENT,0,0,.9)}}
  else if(f.t==='meteor'){const T=1.7,y0=Math.max(H(f.x,f.z),SEA);
   if(!f.hit){const qq=1-f.age/T,x=f.x-150*qq,y=y0+210*qq,z=f.z-80*qq,s=5+18*f.m;glow(x,y,z,s*2.4,[1,.9,.7],1);glow(x,y,z,s,WHITE,1);
    for(let j=0;j<4;j++)part(x+(Math.random()-.5)*s*.3,y+(Math.random()-.5)*s*.3,z,(Math.random()-.5)*4,Math.random()*4,(Math.random()-.5)*4,1+Math.random()*1.4,s*(.5+Math.random()*.5),[1,.6,.25],0,0,.8);
    if(f.age>=T){f.hit=true;holdTerrain--;const nr=near(f.x,f.z);flashT=Math.max(flashT,(.1+.14*f.m)*nr);shake=Math.max(shake,(.08+.2*f.m)*nr);ring.set(f.x,f.z,f.rad,.5+.8*f.m);
     stampFx(f.x,f.z,f.rad*2.2,.95,0);stampFx(f.x,f.z,f.rad*1.2,1,.9);const wet=H(f.x,f.z)<SEA-1,n=50+110*f.m,v0=9+22*f.m;
     for(let j=0;j<n;j++){const a=Math.random()*TAU,b=Math.random(),u=v0*(.4+.6*Math.random());part(f.x+Math.cos(a)*f.rad*b*.6,y0+1,f.z+Math.sin(a)*f.rad*b*.6,Math.cos(a)*u*.55,u,Math.sin(a)*u*.55,2+Math.random()*3,1.2+Math.random()*2.5,wet&&j&1?[.8,.9,1]:[1,.55,.2],0,11,1)}
     for(let j=0;j<24+50*f.m;j++){const a=Math.random()*TAU,b=Math.random()*f.rad;part(f.x+Math.cos(a)*b,y0+1+Math.random()*4,f.z+Math.sin(a)*b,Math.cos(a)*2,2.5+Math.random()*(5+9*f.m),Math.sin(a)*2,6+Math.random()*9,2+Math.random()*(2+5*f.m),wet?[.82,.86,.9]:ASH,1,0)}}}
   else if(f.age>T+1)fxs.splice(i,1)}
  else if(f.t==='volcano'){const y=H(f.x,f.z)+2;
   if(!f.on){f.on=true;holdTerrain--;stampFx(f.x,f.z,f.R*(.2+.2*f.m),.85,1);shake=Math.max(shake,(.05+.1*f.m)*near(f.x,f.z))}
   if(f.age>f.dur){fxs.splice(i,1);continue}
   const k=Math.min(1,(f.dur-f.age)/3);glow(f.x,y+2,f.z,(16+30*f.m)*k,[1,.45,.1],.8);
   let n=(14+70*f.m)*dt*k;while(n>Math.random()){n--;const a=Math.random()*TAU,u=6+Math.random()*(8+22*f.m);part(f.x,y,f.z,Math.cos(a)*u*.32,u,Math.sin(a)*u*.32,2+Math.random()*3,.9+Math.random()*1.8,[1,.5+Math.random()*.3,.15],0,10,1)}
   n=(5+14*f.m)*dt*k;while(n>Math.random()){n--;part(f.x+(Math.random()-.5)*6,y+2,f.z+(Math.random()-.5)*6,2+Math.random()*3,4+Math.random()*(4+8*f.m),(Math.random()-.5)*3,9+Math.random()*10,3+Math.random()*(3+6*f.m),ASH,1,0)}
   if(f.m>.4)shake=Math.max(shake,.035*f.m*k*near(f.x,f.z))}}
 for(const v of W.volc){const dx=v.x-cam.x,dz=v.z-cam.z;if(dx*dx+dz*dz<330*330&&Math.random()<dt*.7)part(v.x+(Math.random()-.5)*3,H(v.x,v.z)+1,v.z+(Math.random()-.5)*3,1+Math.random(),1.6+Math.random()*1.5,(Math.random()-.5),14+Math.random()*8,2.2+Math.random()*2,[.5,.48,.5],1,0)}}

/* ---------- lava that runs, islands that are built ----------
   What is under way stands in S.W.edits (groundStep in sim.js): 'l' a run of lava along the path p, 'i' an eruption of an island. LAVA keeps each with how far it has got (f: 1 when
   it has run, 2 when it is cold), which goes smoothly where the ticks go in steps. A run of lava is touches laid along its path, one after the other: they glow as they come and darken
   from the sides; under them the ground is lit (stampFx), and by the time they have faded the ground itself is painted black (W.raw). Where it meets the sea there is steam. */
const LAVA=[],STEAM=[.31,.43,.51],HOT=[2.1,.72,.15],COAL=[.5,.075,.03],CRUST=[.035,.03,.034];let lavaT=0;
function steam(x,z,r,v=1){const a=Math.random()*TAU,d=r*Math.sqrt(Math.random()),px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d,y=Math.max(SEA,H(px,pz))+.3;part(px,y,pz,.4+Math.random()*.8,(.7+Math.random()*1.2)*v,(Math.random()-.5)*.6,8+Math.random()*7,(1+Math.random()*1.4)*v,lit(STEAM,UPN,.6,y+1),1,0,.62)}
function stepLava(dt,time){const E=S.W.edits,soon=time>=lavaT||lavaT-time>1,done=over(S);if(soon){lavaT=time+.5;
  if(!done)for(let i=E.length-1;i>=0&&i>E.length-24;i--){const e=E[i];if(e.t!=='c'&&S.tick<e.at+e.dur*2&&!LAVA.some(l=>l.e===e))LAVA.push({e,f:(S.tick-e.at)/e.dur})}}
 for(let i=LAVA.length-1;i>=0;i--){const l=LAVA[i],e=l.e;l.f=done?l.f+dt/90:l.f+(Math.min(2.1,(S.tick-e.at)/e.dur)-l.f)*(1-Math.exp(-dt/2.5));if(l.f>=2){LAVA.splice(i,1);continue}
  if(Math.hypot(e.x-cam.x,e.z-cam.z)>340)continue;const f=l.f;
  if(e.t==='i'){const k=clamp(Math.min(f*6,(1.15-f)*5),0,1),[x,z]=hilltop(e),g=H(x,z);if(k<=0)continue;
   if(g>SEA-5)for(let n=dt*1.5*k;n>Math.random();n--)steam(x,z,e.r*.7,1.15);
   if(g>SEA+.4){const b=k*smooth(SEA+.4,SEA+1.6,g);glow(x,g+1.5,z,11,FIRE1,.4*b);if(soon)stampFx(x,z,e.r*.4,0,.75*b)}
   continue}
  const p=e.p,n=p.length/2;
  for(let j=0;j<n;j++){const t=f-.7*j/n;if(t<=0)break;const ag=clamp((t-.08)/.75,0,1);if(ag>=1)continue;
   const x=p[2*j],z=p[2*j+1],y=H(x,z),q=Math.min(j+1,n-1),r=Math.max(j-1,0);
   if(y<SEA+1.2&&y>SEA-2.5&&t<.5&&Math.random()<dt*.4)steam(x,z,e.w*.6);
   if(y<SEA-.5)continue;
   if(soon&&ag<.7)stampFx(x,z,e.w*.75,0,.8*smooth(0,.1,t)*(1-ag));
   let dx=p[2*q]-p[2*r],dz=p[2*q+1]-p[2*r+1];const dl=Math.hypot(dx,dz)||1;dx/=dl;dz/=dl;
   for(let m=0;m<4;m++){const h=m-1.5,o=h*e.w*.2+(hr(j*4+m,e.at)-.5)*1.6,u=(hr(j*4+m,7)-.5)*2,grow=smooth(0,.09,t-.012*Math.abs(h)),len=(3.4+2*hr(j*4+m,3))*grow;if(len<.2)continue;
    const heat=clamp(1-ag*(1+.45*Math.abs(h)),0,1)*(.88+.12*Math.sin(time*.4+j*1.7+m*2.3)),op=Math.min(1,grow*1.5)*(1-smooth(.6,1,ag))*.95,ax=x-dz*o+dx*(u-1.5),az=z+dx*o+dz*(u-1.5),b=(hr(j*4+m,11)-.5)*1.4,bx=ax+dx*len,bz=az+dz*len,mx=(ax+bx)/2-dz*b,mz=(az+bz)/2+dx*b;
    const a1=smooth(0,.4,heat),a2=smooth(.35,1,heat);for(let c=0;c<3;c++){C1[c]=lerp(lerp(CRUST[c],COAL[c],a1),HOT[c],a2);C2[c]=C1[c]*lerp(.45,1.25,a2)}
    const at=put(MOVING,ax,H(ax,az)+.2,az,mx,H(mx,mz)+.28,mz,bx,H(bx,bz)+.2,bz,.7+.9*hr(j*4+m,5),C1,C2,0,0,.45,op,hr(j*4+m,13));if(at>=0){lie(MOVING,at,nrm(mx,mz));MOVING.a[at+27]=a2*.8}}}}
 /* a young island goes on steaming for a while */
 const I_=S.isle,last=I_.cur||I_.old[I_.old.length-1];if(last&&last.up&&!(last.end&&S.tick-last.end>700)&&Math.hypot(last.x-cam.x,last.z-cam.z)<300&&Math.random()<dt*.5)steam(last.x,last.z,last.r*.5,.8)}

/* ---------- keep the painting in step with the simulation: about once a second ---------- */
/* how many of a region's places a rooted lineage gets: a little more where there is more of it, so that no one kind has a whole wood to itself */
const turn=p=>Math.pow(p,.22);
const want=new Map(),have=new Map(),tally=new Map(),nearK=[],order=[];
const bulk=v=>Math.pow(v.L/2.2,1.2);
/* what sync asks of each lineage over and over, region by region, sorted out once a call. Every list keeps the order of S.sp, so every sum
   below is taken in the same order as when each region asked vis itself, and comes out the same to the last bit */
const VS=[],VA=[],VF=[],SES=[],AN=[],ANV=[],BG=[],BGV=[],BGB=[],CRW=[],SPID=new Map(),lsT=[],llT=[],ltT=[];
export function sync(time){
 const sp=S.sp;NOW=time;
 VS.length=VA.length=VF.length=SES.length=AN.length=ANV.length=BG.length=BGV.length=BGB.length=CRW.length=0;SPID.clear();
 for(const s of sp){const v=vis(s);if(!SPID.has(s.id))SPID.set(s.id,s);if(!(s.guild>=2||(s.inn&I.MOTILE)?!v.sess:v.pl)){VS.push(s);VA.push(CALM&&(s.inn&I.LAND)&&s.guild===1?mix3(v.aL,calmPal().gL,.75):v.a1);VF.push(s.guild===0?.5:s.kind==='lichen'?.6:1)}
  if(v.sess){SES.push(s);continue}AN.push(s);ANV.push(v);if(v.L>2.2){BG.push(s);BGV.push(v);BGB.push(bulk(v))}if(v.crowd)CRW.push(s)}
 /* what grows where, as a tint for the ground and the shallows */
 for(let k=0;k<NR;k++){let r=0,g=0,b=0,t=0;for(let j=0;j<VS.length;j++){const p=VS[j].pop[k];if(p<=.2)continue;const c=VA[j],w=p*VF[j];r+=c[0]*w;g+=c[1]*w;b+=c[2]*w;t+=w}
  const o=k*4;if(t>0){veg[o]=r/t;veg[o+1]=g/t;veg[o+2]=b/t}veg[o+3]=Math.min(1,t/55);iceData[k]=S.ice[k]&&S.e[k]<0?255:0}
 texIce.needsUpdate=true;
 /* regions whose look has moved on are worked over again, the most changed first; many at once after a long absence */
    /* they wait in DUE and render paints one a frame, within its time for owed work: two or ten at once were 2 to 17 ms in this one frame */
 order.length=0;for(const r of reg){if(r.due)continue;const st=staleness(r);if(st>.11)order.push([st/(1+r.d*.004),r])}
 if(order.length){order.sort((a,b)=>b[0]-a[0]);const n=Math.min(order.length,order.length>50?10:2);for(let i=0;i<n;i++){const r=order[i][1];r.due=true;DUE.push(r)}}
 /* rooted things */
 const sea=SEA,ls_=[],ll=[],lt=[];
 for(let k=0;k<NR;k++){ls_.length=0;ll.length=0;lt.length=0;lsT.length=llT.length=ltT.length=0;let ts=0,tl=0,ws=0,wl=0,tt=0,wt=0,ch=false,cl=0,cs=0;
  for(const s of SES){const p=s.pop[k];if(p<.5)continue;const i=s.inn,tp=turn(p);   /* turn(p) once: the places below ask it of every lineage again */
   if(i&I.LAND){ll.push(s);llT.push(tp);tl+=p;wl+=tp;if(s.kind==='stilt'){lt.push(s);ltT.push(tp);tt+=p;wt+=tp}cl+=(i&I.VASC)&&s.size>(s.guild?.52:.5)?p*.3:p}else{ls_.push(s);lsT.push(tp);ts+=p;ws+=tp;if(s.guild<2&&!(i&I.GAS)&&(s.guild===1||(i&I.ROT)))cs+=p}}
  /* how much low growth a region carries, on land and on the bed of its shallows: the first settlers show, 50 fill it (trees count for less) */
  covL[k]=Math.min(1,Math.pow(cl/50,.6));covS[k]=Math.min(1,Math.pow(cs/50,.6));
  /* a place in the tide, down to 2.6 under the water, goes to a tree on stilt roots where one lives; otherwise the wet places are the sea's */
  for(let j=0;j<SLOTS;j++){const i=k*SLOTS+j,y=slotY[i],wet=y<sea-.9,dry=y>sea+.3,st=!dry&&y>sea-2.6&&lt.length>0,list=st?lt:wet?ls_:dry?ll:null,lT=st?ltT:wet?lsT:llT,tot=st?tt*3:wet?ts:tl;let pick=null;
   if(list&&list.length&&slotA[i]<Math.min(.82,tot/44)){let x=slotB[i]*(st?wt:wet?ws:wl);for(let q=0;q<list.length;q++){x-=lT[q];if(x<=0){pick=list[q];break}}if(!pick)pick=list[list.length-1]}
   if(pick&&list===ll&&S.raw[k]>0&&tooNew(pick,rawAt(slotX[i],slotZ[i])))pick=null;
   const cur=slotS[i];
   if(cur&&slotD[i]>0){if(time-slotD[i]>3){slotS[i]=null;slotD[i]=0;ch=true}continue}
   if(cur===pick)continue;
   if(cur){slotD[i]=time;ch=true}else{slotS[i]=pick;slotH[i]=pick?tall(pick):0;slotT[i]=Math.max(time,T0+4.5)+Math.random()*2.5;slotD[i]=0;slotG[i]=0;slotR[i]=0;ch=true}}
  if(ch)reg[k].pdirty=true}
 for(let k=0;k<NR;k++){const i=k%RG,j=k/RG|0;let any=0;for(let b=Math.max(0,j-1);b<=Math.min(RG-1,j+1)&&!any;b++)for(let a=Math.max(0,i-1);a<=Math.min(RG-1,i+1);a++)if(covL[b*RG+a]>0||covS[b*RG+a]>0){any=1;break}lowAny[k]=any}
 for(const r of reg)if(r.lw)lowSync(r,time,false,SES);
 reefSync(time,false);
 /* moving things, only near the eye; of swimmers as many as the region has water for: its full number where half of it is deep enough */
 /* No lineage takes more than its share of the picture, however many of it there are: the fewer lineages a world has, the more of each
    are shown, and of large animals fewer than of small. The regions nearest the eye are served first. */
 /* What is large fills the picture, so a region has room for only so many: one of four units, two of two and a half; of a giant it is
    by a fixed chance in some regions and not in others. Small animals are not counted: they come in crowds (syncShoals). */
 want.clear();have.clear();tally.clear();nearK.length=0;let nl=0;for(const s of AN)if(s.est)nl++;
 const share=clamp(MAXA*1.1/Math.max(10,nl),9,40);
 for(let k=0;k<NR;k++){const d=Math.hypot(rcx(k)-cam.x,rcz(k)-cam.z);if(d<260)nearK.push(Math.round(d)*NR+k)}nearK.sort((a,b)=>a-b);
 for(const key of nearK){const k=key%NR,d=(key-k)/NR,lod=d<120?1:d<200?.5:.25;
  let big=0;for(let j=0;j<BG.length;j++){const s=BG[j];if(s.pop[k]<.6)continue;big+=showN(s,BGV[j],k)*BGB[j]}const fit=Math.min(1,2/(big+.001));
  for(let j=0;j<AN.length;j++){const s=AN[j];if(s.pop[k]<.6&&k!==(s.kmax|0)&&k!==thinK.get(s.id))continue;const v=ANV[j];let n=showN(s,v,k)*(v.L>2.2&&s.id!==STAR?fit:1)*lod;n=Math.floor(n+hr(k,s.id));   /* the odd one by a fixed chance for this place, so that it does not come and go */
  if(n<=0)continue;
   {const got=tally.get(s.id)||0;n=Math.min(n,(Math.max(2,share*(v.L>6?.16:v.L>3.5?.3:v.crowd?.4:1)|0))*(s.id===STAR?2:1)-got);if(n<=0)continue;tally.set(s.id,got+n)}
   want.set(s.id*NR+k,n)}}
 for(const a of actors){if(a.dying)continue;const n=(have.get(a.key)||0)+1;if(n>(want.get(a.key)||0)||a.v.kind!==a.s.kind)a.dying=true;else have.set(a.key,n)}
 if(actors.length<MAXA||STAR)for(const[key,n]of want){const h=have.get(key)||0;if(h>=n)continue;const k=key%NR,id=(key-k)/NR,cap=MAXA+(id===STAR?12:0);if(actors.length>=cap)continue;const s=SPID.get(id);if(!s)continue;for(let i=h;i<n&&actors.length<cap;i++)if(!spawn(s,k,key,time))break}
 syncShoals(time);
 if(groups.size>600)groups.clear();if(thinK.size>300)thinK.clear()}

/* =====================================================================
   THE EASEL
   ===================================================================== */
/* the picture is painted into a buffer, the mirror image into a smaller one, and the last pass puts it on canvas */
const rtOpt={type:THREE.HalfFloatType,samples:4,depthBuffer:true,magFilter:THREE.LinearFilter,minFilter:THREE.LinearMipmapLinearFilter,generateMipmaps:true};
const picture=new THREE.WebGLRenderTarget(4,4,rtOpt),mirror=new THREE.WebGLRenderTarget(4,4,rtOpt);U.tRefl.value=mirror.texture;
const postScene=new THREE.Scene(),postCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
/* THROUGH THE SURFACE. Over the water and under it are two pictures with nothing in common, and where the eye goes through the surface the one must not cut to the other. So the last
   picture before that is kept (before), and over SWEEP seconds the other side is painted over it, stroke by stroke: short dabs lying a little aslant all over the picture, each
   at a moment of its own, quickest at first and slowing toward the end, and each laid on over a fifth of that time. No line moves over the picture, which the eye took for a
   fall or a lift. The kept picture stands still but for the turning of the eye, which it follows (uTurn) */
const before=new THREE.WebGLRenderTarget(4,4,{...rtOpt,samples:0,depthBuffer:false}),uMix={value:9},uTurn={value:new THREE.Matrix3()},SWEEP=[.8,2],LN0={t:-99,sec:1,under:null,x:0,y:0,z:0,p:new THREE.Matrix3(),w:new THREE.Matrix3()};   /* SWEEP: where the hand steers, and where the eye drifts */
const keepScene=new THREE.Scene();keepScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,uniforms:{tPic:{value:picture.texture}},depthTest:false,depthWrite:false,
 vertexShader:`out vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`layout(location=0) out highp vec4 oCol;in vec2 vUv;uniform sampler2D tPic;void main(){oCol=textureLod(tPic,vUv,0.);}`})));
const M3A=new THREE.Matrix3(),M3B=new THREE.Matrix3();
/* called for every frame when the eye stands where it will be painted from; the picture still holds the frame before. The crossing is taken
   to have begun .08 s before, so that already the first frame on the other side shows its first dabs and no frame is the one before again */
function crossing(under,time){const c=LN0,far=Math.hypot(cam.x-c.x,cam.y-c.y,cam.z-c.z)>4;c.x=cam.x;c.y=cam.y;c.z=cam.z;
 const t=Math.tan(camera.fov*Math.PI/360),e=camera.matrixWorld.elements,lens=M3A.set(t*camera.aspect,0,0,0,t,0,0,0,-1),turn=M3B.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]);   /* a point of the window as a direction before the eye, and that as one in the world */
 if(far)c.t=-99;   /* a cut to somewhere else */
 else if(c.under!==null&&under!==c.under){before.setSize(picture.width,picture.height);renderer.setRenderTarget(before);renderer.render(keepScene,postCam);c.t=time-.08;c.sec=SWEEP[cam.soft?1:0];c.w.copy(c.p)}
 c.under=under;turn.multiply(lens);c.p.copy(turn).invert();
 const k=(time-c.t)/c.sec;if(k<0||k>=1){uMix.value=9;return}
 uMix.value=1-(1-k)*(1-k);uTurn.value.copy(c.w).multiply(turn)}   /* at full pace from the first frame, slowing toward the last: the moment of going through is never a still one */
postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,uniforms:{tPic:{value:picture.texture},uRes:U.uRes,tNoise:U.tNoise,uExpo:U.uExpo,uGlow:U.uGlow,uFlash:U.uFlash,uUnder:U.uUnder,uTime:U.uTime,tWas:{value:before.texture},uMix,uTurn,uDeep:U.uDeep,uLit:U.uLit},depthTest:false,depthWrite:false,
 vertexShader:`void main(){gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:/* glsl */`layout(location=0) out highp vec4 oCol;uniform sampler2D tPic,tNoise,tWas;uniform vec2 uRes;uniform float uExpo,uGlow,uFlash,uUnder,uTime,uMix;uniform vec3 uDeep,uLit;uniform mat3 uTurn;float sq(float x){return x*x;}
 /* a picture, and the light that spreads a little in its varnish: the brightest paint glows into what is next to it */
 vec3 look(sampler2D t,vec2 uv){vec3 g=(textureLod(t,uv,3.).rgb+textureLod(t,uv,4.).rgb+textureLod(t,uv,5.).rgb+textureLod(t,uv,6.5).rgb)*.25;return textureLod(t,uv,0.).rgb+max(g-.42,0.)*uGlow;}
 void main(){vec2 q=gl_FragCoord.xy,uv=q/uRes,u0=uv;
  if(uUnder>.5)uv+=vec2(sin(uv.y*26.+uTime*1.3),cos(uv.x*22.+uTime*1.1))*.0014;
  vec3 c=look(tPic,uv);
  /* THROUGH THE SURFACE: the strokes of the other side. The noise is turned into the share of the picture below it (its spread measured: a logistic of
     scale .114 about .442), so that each dab's moment is spread evenly over the crossing, and the first frame shows none of them and the last all */
  if(uMix<5.){vec2 s=vec2(u0.x*uRes.x/uRes.y,u0.y);s=vec2(s.x*.95+s.y*.31,s.y*.95-s.x*.31);
   float n=texture(tNoise,vec2(s.x,s.y*4.)).r*.75+texture(tNoise,vec2(s.x*4.,s.y*17.)+.37).g*.25,r=1./(1.+exp(-(n-.442)/.114));
   float a=smoothstep(r-.1,r+.1,uMix*1.2-.1);
   vec3 d=uTurn*vec3(u0*2.-1.,1.);vec3 was=look(tWas,clamp(d.xy/max(d.z,.1)*.5+.5,vec2(.001),vec2(.999)));c=mix(was,c,a);
   c=mix(c,mix(uDeep,uLit,.55),.12*sq(4.*a*(1.-a)));}   /* a dab that is being laid on is still wet with the water */
  c*=uExpo;c=c*(1.+uFlash*1.5)+uFlash*vec3(.5,.34,.18);
  /* roll the brightest paint off without bleaching it: the curve works on the strongest channel and the hue is kept */
  float m=max(max(c.r,c.g),max(c.b,1e-4)),tm=m*(2.51*m+.03)/(m*(2.43*m+.59)+.14);
  c=mix(c/m*tm,vec3(tm),smoothstep(1.2,5.,m)*.55);
  /* no weave of a canvas and no tooth here: whatever is laid on the window stays where it is while the world turns under it, and reads
     as dust on a glass (the owner's recording). The strokes carry their own grain (bristles, in the stroke shader). What the tooth also
     did, by the way, was to hide the steps of 256 levels in smooth dark water: those come back as faint lines that follow the depth.
     A nudge of half a level, another for every pixel and the same in every frame, breaks them up and is far too small and too fine to
     be seen (interleaved gradient noise: no blob, no pattern a hand's width across, no shimmer) */
  vec2 d=uv-.5;c*=1.-.3*pow(dot(d,d)*2.,1.4);
  float dz=fract(52.9829189*fract(dot(q,vec2(.06711056,.00583715))))-.5;
  oCol=vec4(pow(clamp(c,0.,1.),vec3(1./2.2))+dz/255.,1.);}`})));

let detail=1;const size=new THREE.Vector2();
/* THE GOVERNOR. On a graphics card that cannot keep up the picture is made smaller by itself, a step at a time (gov.q is the
   scale of its width and height), and the distance at which plants go over to coarse strokes shrinks with it. A change of
   size is seen, so there must be few of them:
   - the measure is the time from frame to frame, which is what the eye gets: 30% over what a frame may take, for three
     seconds, is too slow. (The card's own time for a frame says less than it seems to: one that idles between frames clocks
     down and then reports 25 to 50 ms for a frame it draws in 10 when pressed.)
   - a step down has to buy something. If the frames come no sooner for it, the size was not the trouble (a throttled tab, a
     busy processor, a card held up by the number of strokes): the step is taken back and the governor rests for 15 minutes, then 30...
   - it grows back only after half a minute of keeping pace, and where the browser can time the card (a timer query, one frame
     in six) only if that says there is room. A step up that proved too much is not tried again for five minutes, then ten...
   From the console: FL.paint.gov shows the state, gov.auto=false switches it off. */
const QS=[1,.85,.72,.61,.52],gov={auto:true,timer:false,level:0,q:1,iv:0,gpu:0,budget:16.7,slow:0,easy:0,judge:false,before:0,since:-1e9,tried:-1e9,ban:-1e9,wait:1,off:-1e9,rest:1,last:0,changes:0};
function govSet(l,time){gov.slow=gov.easy=0;gov.iv=0;gov.since=time;gov.level=l;gov.q=QS[l];gov.changes++;resize()}
function govFeed(ms,time){const dt=clamp(time-gov.last,0,1);gov.last=time;
 if(!gov.auto||time-T0<15||time<gov.off)return;   /* not while a world is being laid in */
 gov.iv=gov.iv?gov.iv+(ms-gov.iv)*.1:ms;if(time-gov.since<4)return;   /* nor before a change has settled */
 if(gov.judge){gov.judge=false;if(gov.iv>gov.before*.93){gov.off=time+900*gov.rest;gov.rest=Math.min(8,gov.rest*2);govSet(gov.level-1,time);return}}
 const slow=gov.iv>gov.budget*1.3,easy=gov.iv<gov.budget*1.12;
 gov.slow=slow?gov.slow+dt:Math.max(0,gov.slow-dt*2);gov.easy=easy?gov.easy+dt:0;
 if(gov.slow>3&&gov.level<QS.length-1){if(time-gov.tried<25){gov.ban=time+gov.wait*300;gov.wait=Math.min(8,gov.wait*2)}gov.before=gov.iv;govSet(gov.level+1,time);gov.judge=true}
 else if(gov.easy>30&&gov.level>0&&time>gov.ban&&(!gov.timer||gov.gpu&&gov.gpu<gov.budget*.55)){gov.tried=time;govSet(gov.level-1,time)}}
let gext=null,gq=null,gopen=false,gwait=false,gn=0;
/* game.js tells how long the last frame took from start to start, how many frames a second are wanted when the owner looks
   (0 for all of them), and whether that is the rate now: while the frames are held back the time between them says nothing */
export function pace(ms,lim,steady){gov.budget=1000/(lim||60);if(!steady||ms>250||document.visibilityState!=='visible')return;govFeed(ms,NOW)}
export function resize(){const iw=Math.max(320,innerWidth),ih=Math.max(240,innerHeight),dpr=Math.min(devicePixelRatio||1,1.5),k=Math.min(1,Math.sqrt([.7e6,1.3e6,2.1e6][detail]/(iw*ih*dpr*dpr)))*gov.q;renderer.setPixelRatio(dpr*k);renderer.setSize(iw,ih,false);
 renderer.getDrawingBufferSize(size);picture.setSize(size.x,size.y);mirror.setSize(Math.round(size.x/2.5),Math.round(size.y/2.5));camera.aspect=iw/ih;camera.updateProjectionMatrix()}
/* Light draws fewer pixels, leaves out the finest ground strokes and keeps fewer animals in view */
export function setDetail(n){detail=n;MAXA=n?720:460;MAXM=n?2000:900;lowMat.uniforms.uLod.value.set(n?44:32,n?58:44);if(actors.length>MAXA)actors.length=MAXA;gov.wait=gov.rest=1;gov.judge=false;gov.ban=gov.off=-1e9;gov.changes--;govSet(0,NOW)}

/* a new world: everything is laid in again from a bare canvas */
export function setWorld(world,time){
 S=world;SEA=S.sea;T0=NOW=time;U.uT0.value=time;U.uSea.value=SEA;palette(S.P);DAY=dayFor(S.P);HOUR=hourNow();owing=0;HZ=hazeOf();setLight();GROW=growFor(S.P,DAY.name);paintSky();VC.clear();thinK.clear();
 RAWV.h=S.W.raw;GR.h.set(S.W.h);GRAT.set(GR.h);MVK.fill(0);MV.hv=S.W.hv;MV.on=false;MV.row=HN;LAVA.length=0;uploadHeights();bakeShade();regGround();S.terrainDirty=false;veg.fill(0);terrainShape();paintRim();iceData.fill(0);texIce.needsUpdate=true;
 for(const r of reg){r.hsum=regionShape(r);if(r.l1){r.l1.ok=false;r.l1.M.visible=false}if(r.l2){scene.remove(r.l2.M);r.l2.M.geometry.dispose();r.l2=null}if(r.pl){r.pl.L.n=0;r.pl.M.sync()}if(r.lw)lowDrop(r);r.pdirty=false}
 covL.fill(0);covS.fill(0);lowAny.fill(0);G0.a.fill(0);DUE.length=0;for(const r of reg)paintRegion(r,2,time);reefSync(time,true);
 paintFar();initSlots();paintFixed();initMotes();
 actors.length=0;HUNTS.length=SPEARS.length=SHOALS.length=RAIDS.length=0;FLK.length=HRD.length=SCH.length=POD.length=0;huntT=raidT=time+8;groups.clear();parts.length=0;fxs.length=0;holdTerrain=0;fxData.fill(0);fxDirty=true;fxLive=false;flash=0;flashT=0;shake=0;stormT=0;stormVis=0;U.uRing.value.w=0;air(1)}
/* the ground changed shape at once: an impact. Regions that moved are painted over, on their new shape. */
function terrainChanged(time){GR.h.set(S.W.h);uploadHeights();bakeShade();regGround();slotGround();GRAT.set(GR.h);MVK.fill(0);RF.mv.fill(1);
 for(const r of reg){const s=regionShape(r);if(Math.abs(s-r.hsum)>.5){r.hsum=s;paintRegion(r,1,time);r.pdirty=true;if(r.lw)lowWipe(r,time)}}paintFixed();RF.sea=-999}
/* ---------- the ground that moves ----------
   Lava, islands and the weather change the world's ground by a little every ten to a hundred ticks (groundStep in sim.js). The picture goes after it so slowly that nothing is seen
   to move: GR.h, the ground that everything here stands on, comes two thirds of the way in MVT seconds, a quarter of its rows with each frame. When the ground of a region has come
   further from where its strokes were laid (GRAT) than shows (MVK), the strokes and what grows there are set on it again (settleOn), one region a frame: the same strokes in the same
   colours, a hand's breadth higher or lower. Its colours follow when there is something to see in them (regionSig: how high it lies, how much is new rock), by the slow pass of the
   brush that any change of colour gets; and the shade is worked out again, two rows a frame. */
const MVT=14,GRAT=new Float32Array(HN*HN),MVK=new Float32Array(NR),MV={hv:0,on:false,part:0,last:[0,0,0,0],still:0,row:HN,again:false},REGV=new Uint8Array(HN*HN);
for(let k=0;k<NR;k++)for(const v of vertsOf[k])REGV[v]=k;
function settleOn(r){const k=r.k;
 const lay=(L,at,n,lift)=>{const a=L.a;for(let q=at;q<at+n;q++){const o=q*NF,x0=a[o],z0=a[o+2],x2=a[o+8],z2=a[o+10];if(!(a[o+3]>0))continue;const l=lift+Math.hypot(x2-x0,z2-z0)*.012,y0=H(x0,z0)+l,y2=H(x2,z2)+l;a[o+1]=y0;a[o+9]=y2;a[o+5]=2*(H(.5*a[o+4]+.25*(x0+x2),.5*a[o+6]+.25*(z0+z2))+l)-.5*(y0+y2)}};
 lay(G0,k*N0,N0,GLV[0].lift);g0M.sync(k*N0,N0);if(r.l1&&r.l1.ok){lay(r.l1.L,0,N1,GLV[1].lift);r.l1.M.sync()}if(r.l2){lay(r.l2.L,0,N2,GLV[2].lift);r.l2.M.sync()}
 for(let i=k*SLOTS;i<(k+1)*SLOTS;i++){slotY[i]=H(slotX[i],slotZ[i]);if(slotS[i])r.pdirty=true}
 const w=r.lw;if(w&&!w.wipe){for(let i=0;i<LN;i++)w.Y[i]=H(w.X[i],w.Z[i]);w.dirty=true}
 r.hsum=regionShape(r);regGround(k,k+1);RF.mv[k]=1;for(const v of vertsOf[k])GRAT[v]=GR.h[v];MVK[k]=0}
function moveGround(time){const W=S.W;
 if(W.hv!==MV.hv){MV.hv=W.hv;if(!MV.on)MV.last.fill(time-1/30);MV.on=true;MV.still=0;MV.again=true}
 if(MV.on){const p=MV.part,f=1-Math.exp(-clamp(time-MV.last[p],0,1)/MVT);MV.last[p]=time;MV.part=(p+1)%4;let any=false;
  for(let j=p;j<HN;j+=4)for(let o=j*HN,e=o+HN;o<e;o++){const d=W.h[o]-GR.h[o];if(d===0)continue;any=true;GR.h[o]=Math.abs(d)<.001?W.h[o]:GR.h[o]+d*f;h16[o]=THREE.DataUtils.toHalfFloat(GR.h[o]);const g=Math.abs(GR.h[o]-GRAT[o]),k=REGV[o];if(g>MVK[k])MVK[k]=g}
  if(any){MV.still=0;texH.needsUpdate=true}else if(++MV.still>8)MV.on=false}
 {let best=-1,bs=1;for(let k=0;k<NR;k++){if(MVK[k]<.015)continue;const d=reg[k].d,q=MVK[k]/(d<60?.015:d<130?.035:.1);if(q>bs){bs=q;best=k}}if(best>=0)settleOn(reg[best])}
 if(MV.row>=HN&&MV.again){MV.row=0;MV.again=false}if(MV.row<HN){bakeShade(MV.row,Math.min(HN,MV.row+2));MV.row+=2}}
/* the air and the water take their colour from the state of the world */
/* Before there is oxygen the sky has one hue, that of the haze. All the way there (uAir 0) the picture is a brown veil with no
   colour left in it, so a young world starts AIR0 of the way to clear air and oxygen brings the rest. */
/* Methane does the opposite of oxygen: a world whose air fills with it keeps its one hue. The haze between the eye and the far land stays as thin as
   under oxygen (a thicker one lay over the whole picture like a veil); the methane is in the light instead (setLight). */
/* The light under water: what the sky of this look throws in, in the colour that this world's water lets through (w: green and thick in a young world, clear later), and the
   sun's beams, which the water bends down to some fifty degrees. air: how clear the sky is (uAir) */
function waterLight(w,air,dm){const K=LIGHT.sky,at=i=>mix3(K[i],K[i+1],air),m=Math.max(w[0],w[1],w[2]),ab=w.map(v=>.22+.78*v/m),
  sk=mulc(add(mul(at(8),.5),add(mul(at(4),.2),add(mul(at(6),.12),add(mul(at(2),.06),mul(at(0),.12))))),ab);
 const put3=(u,c,k)=>{const l=lum(c),q=1.4+.6*(1-smooth(.3,.75,1-Math.min(...c)/Math.max(...c)));u.value.set(...c.map(v=>Math.max(.004,l+(v-l)*q)*k))};   /* stronger in colour than the sum of them, the more so the greyer that is: water is not grey */
 dm*=clamp(Math.pow(lum(at(0))/.272,.7),.85,1.4)*lerp(.6,1,smooth(.15,.9,air));   /* under a pale sky it is lighter in the water too, and under a thick one darker, so that the picture keeps about its brightness on the way in */
 put3(U.uLit,mad(mul(w,4),sk,1.2),dm);put3(U.uDeep,mad(mul(w,1.6),sk,.2),dm);U.uBeam.value.set(SUNC[0]*.36,SUNC[1]*.6,SUNC[2]*.75).multiplyScalar((.45+.55*air)*dm);
 const x=SUN[0]/1.33,z=SUN[2]/1.33;U.uSunW.value.set(x,Math.sqrt(Math.max(.05,1-x*x-z*z)),z)}
const AIR0=.4,hazeOf=()=>smooth(.04,.22,S.ch4);let HZ=0;
function air(k){const hz=hazeOf(),o2k=(AIR0+(1-AIR0)*smooth(.005,.11,S.o2))*(1-.45*hz),cold=1-smooth(4,16,S.Tg),a=U.uAir,d=U.uDust;a.value+=(o2k-a.value)*k;HZ+=(hz-HZ)*k;U.uHaze.value=LIGHT.haze;{const t=Math.min(1.3,S.dust);if(t<d.value||!holdTerrain)d.value+=(t-d.value)*k}   /* the dust of an impact that is still to show waits with it */

 const w=mix3(mix3([.05,.062,.03],LIGHT.water,a.value),[.03,.05,.07],cold*.4),dm=1-.5*Math.min(1,d.value);U.uWaterC.value.set(w[0]*dm,w[1]*dm,w[2]*dm);waterLight(w,a.value,dm);U.uStorm.value=stormVis}

/* The day goes on (THE DAY, above). With every tick of the story the light is a hair further on (setLight): sky, water, haze and animals have it with the next frame. What the
   light is mixed into, the strokes of the land and the plants, gets it a piece at a time: CHORES is the whole of it in some thousand small pieces, and once round them
   is a thousandth of the day, which is half a minute of eight hours: a step of 0.1 of 255, that cannot be seen. A piece is the same strokes in the same places with other
   colours. owing is how much of a round the painter has still to do, in rounds; it is worked off in some three seconds, a piece or two in a frame.
   Where the hour jumps (a tab that was hidden, the console) it is all done at once, some tenth of a second */
const DAYSTEP=.001,JUMP=.004;let CHORES=[],chore=0,owing=0;
const CHORE={shade:j=>bakeShade(j,j+4),tone:toneRow,
 land:k=>{const r=reg[k];relit(G0,k*N0,N0);g0M.sync(k*N0,N0);if(r.l1&&r.l1.ok){relit(r.l1.L,0,N1);r.l1.M.sync()}if(r.l2){relit(r.l2.L,0,N2);r.l2.M.sync()}},
 plants:k=>{const r=reg[k];if(r.pl&&!r.pdirty&&r.pl.L.n)plantRegion(r)},low:k=>{const r=reg[k>>2];if(r.lw)lowLit(r,k&3)},
 shadow:q=>{const k=q%NR,r=reg[k];if(!r.pl||Math.hypot(rcx(k)-cam.x,rcz(k)-cam.z)>150)return;for(let i=k*SLOTS;i<k*SLOTS+SLOTS;i++)if(SHADE.a[i*NF+23])shadeLay(i);shadeM.sync(k*SLOTS,SLOTS)},   /* the shadows of the plants, which are sharp, in steps of a few seconds */
 reef:k=>{if(RF.on[k])for(const i of S.W.reefAt[k]||[]){reefPaint(i);reefM.sync(i*RN,RN)}},
 sky:j=>{for(let i=j;i<j+40;i++)skyStroke(i,true);SKY.n=SKYN+7;skyM.sync(j,40)},far:relitFar,vents:paintFixed,rim:j=>{const n=Math.min(425,RIMG.n-j);if(n>0){relit(RIMG,j,n);rimM.sync(j,n)}}};
/* what there is to do, in an order that does not go across the land as a front */
function chores(){const l=[],of=(what,n,step=1)=>{for(let i=0;i<n;i+=step)l.push([what,i])};of('shade',HN,4);of('tone',TG);of('land',NR);of('shadow',NR*8);of('sky',SKYN,40);of('rim',RIMG.n,425);l.push(['far',0],['vents',0]);
 for(const r of reg){if(r.pl)l.push(['plants',r.k]);if(r.lw)for(let j=0;j<4;j++)l.push(['low',r.k*4+j]);if(RF.on[r.k])l.push(['reef',r.k])}
 const s=coprime(l.length);CHORES=l.map((c,i)=>l[i*s%l.length]);chore=0}
function dayAtOnce(){bakeShade();chores();for(const[what,i]of CHORES)if(what!=='shade')CHORE[what](i);owing=0}
function dayLight(dt){const h=hourNow(),d=Math.abs(h-HOUR);
 if(d>0){HOUR=h;setLight();paintDisc();if(d>JUMP){dayAtOnce();return}owing=Math.min(1,owing+d/DAYSTEP)}
 if(!owing||holdTerrain||S.terrainDirty)return;   /* ground that is about to change is lit when it has */
 const t0=performance.now();let n=Math.min(40,Math.ceil(owing*CHORES.length*Math.min(1,dt*.7)));
 while(n-->0&&performance.now()-t0<.7){if(chore>=CHORES.length)chores();const[what,i]=CHORES[chore++];CHORE[what](i);owing=Math.max(0,owing-1/CHORES.length)}}

const DUE=[];
const coarseInMirror=[g0M,skyM,farM,movingM,fixedM,shadeM],LOD1=105,LOD2=230;
const frustum=new THREE.Frustum(),pm=new THREE.Matrix4(),sph=new THREE.Sphere(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function seen(r,mir){sph.center.set(r.cx,mir?2*SEA-r.cy:r.cy,r.cz);sph.radius=r.rad;return frustum.intersectsSphere(sph)}
/* ---------- the quiet world: animals are movement in the land ----------
   Herds: large grazers that live at places of their own in the open land, graze, take a few steps and now and then move on; a herd the eye comes up to
   walks off. Birds: flocks that come into the picture from its side and cross it in a loose wedge, beating and gliding, and a few large ones that circle.
   In the sea: schools of fish that mill round in the shallows, and backs that roll through the surface of the deep, one after the other.
   There are fish once the world has swimmers, backs once it has large ones, herds once it has walkers on legs, birds once it has flyers.
   Each group is an object the camera can be given (subject): x, y, z, L, m, spd, hx, hz. The painter's own, with Math.random. */
const FLK=[],HRD=[],SCH=[],POD=[],SHDW=[.04,.04,.05],FOAM=[.78,.82,.84];let calmT=0,nFly=0,nWalk=0,nSwim=0,nBig=0,nLand=0;
const BUILD=[{LL:3.2,lg:.38,bw:.2,bd:.17,nk:.2,hd:.2,hw:.08,hump:.09,n:4,sp:.4},{LL:2.6,lg:.4,bw:.15,bd:.13,nk:.32,hd:.15,hw:.05,hump:0,n:6,sp:.5}];   /* a heavy build and a slender one */
const calmFade=(n0,k)=>{if(k<1)for(let i=n0;i<MOVING.n;i++)MOVING.a[i*NF+23]*=k};
const calmSeen=(x,y,z,r,cv)=>{const dx=x-cam.x,dy=y-cam.y,dz=z-cam.z;return dx*cF[0]+dy*cF[1]+dz*cF[2]>=Math.hypot(dx,dy,dz)*cv-r};
const inW=(x,z)=>Math.abs(x)<224&&Math.abs(z)<224;
const herdSpot=(x,z)=>{if(!inW(x,z)||H(x,z)<SEA+.9||nrm(x,z)[1]<.93||canopy(x,z)>-1e8)return false;for(let i=0;i<5;i++){const a=i*TAU/5,px=x+Math.cos(a)*8,pz=z+Math.sin(a)*8;if(!inW(px,pz)||canopy(px,pz)>-1e8||H(px,pz)<SEA+.3)return false}return true};
const fishSpot=(x,z)=>{if(!inW(x,z))return false;const d=SEA-H(x,z);return d>3&&d<11};
const apart=(L,g,x,z,r)=>{for(const o of L)if(o!==g&&o.placed&&Math.hypot(o.x-x,o.z-z)<r)return false;return true};
/* a place at the side of the picture, d ahead of the eye and at a height that is in it (e: how far up the picture, -1 to 1): where it is, and the heading that crosses the picture */
function calmEdge(d,e,extra,out){const fl=Math.hypot(cF[0],cF[2])||1,fx=cF[0]/fl,fz=cF[2]/fl,side=Math.random()<.5?-1:1,th=Math.tan(cam.fov*Math.PI/360),lat=side*(d*th*camera.aspect+extra);
 out.x=cam.x+fx*d-fz*lat;out.z=cam.z+fz*d+fx*lat;out.cx=cam.x+fx*d;out.cz=cam.z+fz*d;out.hd=Math.atan2(-side*fx,side*fz)+(Math.random()-.5)*.9;out.y=cam.y+Math.tan(Math.asin(clamp(cF[1],-1,1))+e*Math.atan(th))*d;return out}
const CE={x:0,z:0,cx:0,cz:0,hd:0,y:0};
function calmLife(dt,time,under,cosView){
 if(time>calmT||time<calmT-3){calmT=time+2;nFly=nWalk=nSwim=nBig=0;
  nLand=0;for(const s of S.sp)if(s.est&&s.tot>1){const v=vis(s),mv=!v.sess&&v.mv?v.mv[0]:0;if(s.inn&I.FLIGHT)nFly++;else if(s.inn&I.LAND){if(s.inn&I.LIMBS)nWalk++;if(mv>=3||(s.inn&I.LIMBS))nLand++}else if(mv===2){nSwim++;if(v.L>2)nBig++}}}
 /* herds come with the first animals of the land, birds with the walkers on legs (or with flyers): in the simulation legs come halfway through a story and flight in half the worlds only */
 const P=calmPal(),nB=nFly||(nWalk?1:0),wantF=nB?Math.min(4,1+nB):0,wantH=nLand?Math.min(12,2+2*nLand):0,wantS=nSwim?Math.min(14,4+2*nSwim):0,wantP=nBig?Math.min(2,nBig):0;
 while(FLK.length<wantF)FLK.push({placed:false,sc:0,go:false,sd:Math.random(),wait:Math.random()*14,out:0,x:0,y:0,z:0,L:2.4,m:5,spd:4,hx:1,hz:0});
 while(HRD.length<wantH)HRD.push({placed:false,sc:0,go:false,mem:[],x:0,y:0,z:0,L:2.4,m:4,spd:.2,hx:1,hz:0,av:0});
 while(SCH.length<wantS)SCH.push({placed:false,sc:0,go:false,fish:[],x:0,y:0,z:0,L:1.6,m:2,spd:.45,hx:1,hz:0});
 while(POD.length<wantP)POD.push({placed:false,sc:0,go:false,mem:[],wait:6+Math.random()*20,out:0,x:0,y:0,z:0,L:3,m:2,spd:1.6,hx:1,hz:0});
 /* birds */
 for(let i=FLK.length-1;i>=0;i--){const f=FLK[i];
  if(!f.placed){if(i>=wantF){FLK.splice(i,1);continue}f.wait-=dt;if(f.wait>0||under)continue;f.wait=1;f.big=i===1;
   const d=f.big?70+Math.random()*50:30+Math.random()*55,c=calmEdge(d,f.big?.1+Math.random()*.5:(Math.random()-.5)*1.3,f.big?0:16,CE),gx=clamp(c.cx,-236,236),gz=clamp(c.cz,-236,236),g=Math.max(H(gx,gz),SEA);
   if(c.y<g+(f.big?18:5)||c.y>g+(f.big?60:42))continue;
   f.n=f.big?2+(Math.random()*3|0):7+(Math.random()*13|0);f.alt=c.y-g;f.y=c.y;f.hd=c.hd;f.w=f.wt=0;f.tt=0;f.sc=0;f.go=false;f.out=0;f.placed=true;
   if(f.big){const u=(Math.random()-.5)*d*Math.tan(cam.fov*Math.PI/360)*camera.aspect,fl=Math.hypot(cF[0],cF[2])||1;f.x=c.cx-cF[2]/fl*u;f.z=c.cz+cF[0]/fl*u}else{f.x=c.x;f.z=c.z}continue}
  const dx=f.x-cam.x,dz=f.z-cam.z,D=Math.hypot(dx,dz),cx=Math.cos(f.hd),cz=Math.sin(f.hd);
  f.out=calmSeen(f.x,f.y,f.z,f.big?40:16,cosView)?0:f.out+dt;if(D>230||f.out>(f.big?25:10)||i>=wantF)f.go=true;f.sc=clamp(f.sc+(f.go?-dt*.5:dt*.3),0,1);
  if(f.go&&f.sc<=0){f.placed=false;f.wait=f.big?20+Math.random()*40:15+Math.random()*35;continue}
  f.tt-=dt;if(f.tt<0){f.tt=8+Math.random()*14;f.wt=f.big?0:(Math.random()-.5)*.2}
  let wt=f.wt;
  if(Math.hypot(dx,f.y-cam.y,dz)<30&&cx*dx+cz*dz<0)wt=(cz*dx-cx*dz>0?-1:1)*.4;                       /* away from the eye */
  else if((Math.abs(f.x)>250||Math.abs(f.z)>250)&&cx*f.x+cz*f.z>0)wt=(cz*f.x-cx*f.z>0?1:-1)*.3;    /* and back from the world's edge */
  f.w+=(wt-f.w)*Math.min(1,dt*.6);f.hd+=f.w*dt;const sp=f.big?1:4;f.x+=cx*sp*dt;f.z+=cz*sp*dt;f.hx=cx;f.hz=cz;f.spd=sp;
  f.y+=(Math.max(H(clamp(f.x,-236,236),clamp(f.z,-236,236)),SEA)+f.alt-f.y)*Math.min(1,dt*.3);
  if(under||f.sc<=0)continue;const far=D>150,col=f.big?P.soar:P.bird,dir=f.sd<.5?1:-1,n0=MOVING.n;
  for(let j=0;j<f.n;j++){if(MOVING.n>MOVING.max-8)break;const jj=j*1.7+f.sd*20;let bx,by,bz,hx=cx,hz=cz,gl,roll;
   if(f.big){const a=f.sd*9+j*2.1+time*.15*dir,rad=9+3*j;bx=f.x+Math.cos(a)*rad;bz=f.z+Math.sin(a)*rad;by=f.y+j*2.5+Math.sin(time*.1+jj);hx=-Math.sin(a)*dir;hz=Math.cos(a)*dir;gl=1;roll=dir*.28}
   else{const rank=(j+1)>>1,side=j&1?1:-1,back=rank*2.3+.7*Math.sin(time*.23+jj),lat=side*rank*1.9+.8*Math.sin(time*.17+jj*1.3);
    bx=f.x-cx*back-cz*lat;bz=f.z-cz*back+cx*lat;by=f.y+.6*Math.sin(time*.4+jj)-rank*.2;gl=smooth(.1,.6,Math.sin(time*.21+jj*2.1));roll=clamp(-f.w*1.5,-.3,.3)}
   px=bx;py=by;pz=bz;LL=f.big?3:1.7+.5*((jj*.37)%1);SD=(f.sd+j*.137)%1;SN=0;AB=0;fx_=hx;fz_=hz;fy_=0;rx_=-hz;rz_=hx;ux_=0;uy_=1;uz_=0;lightAt(bx,by,bz);
   const t=Math.sin(time*(f.big?.9:5.5)+jj*1.3)*lerp(.5,.05,gl)+(f.big?.16:.1);
   for(let s=-1;s<2;s+=2){const tu=t+s*roll*.5;if(far)ls(.02,0,0,-.06,s*.5,tu,.07,.025,col);else{ls(.04,0,0,0,s*.27,tu*.6+.03,.09,.07,col);ls(0,s*.27,tu*.6+.03,-.09,s*.55,tu,.07,.02,col)}}
   if(!far)ls(.22,0,-.01,-.26,0,0,.05,.03,col)}
  calmFade(n0,f.sc)}
 /* herds */
 for(let i=HRD.length-1;i>=0;i--){const h=HRD[i];
  if(!h.placed){if(i>=wantH){HRD.splice(i,1);continue}
   for(let t=0;t<4&&!h.placed;t++){const x=(Math.random()-.5)*444,z=(Math.random()-.5)*444;if(!herdSpot(x,z)||Math.hypot(x-cam.x,z-cam.z)<45||!apart(HRD,h,x,z,42))continue;
    const B=h.B=BUILD[i%3===2?1:0],n=B.n+(Math.random()*4|0);h.x=h.tx=x;h.z=h.tz=z;h.y=H(x,z)+1;h.tt=30+Math.random()*60;h.sc=0;h.go=false;h.placed=true;h.mem=[];h.L=B.LL*.75;
    for(let j=0;j<n;j++){const calf=j>=3&&j>=n-2&&Math.random()<.7,b=Math.random()*TAU;let r=2.5+Math.random()*7;if(H(x+Math.cos(b)*r,z+Math.sin(b)*r)<SEA+.4)r=1;
     h.mem.push({x:x+Math.cos(b)*r,z:z+Math.sin(b)*r,ox:Math.cos(b)*r,oz:Math.sin(b)*r,hd:Math.random()*TAU,tt:Math.random()*14,sz:calf?.52+.1*Math.random():.85+.3*Math.random(),c:Math.random()<.7?0:1,ph:Math.random()*9,walk:0,mo:calf?j-n+2+(Math.random()*2|0):-1})}}
   continue}
  const D=Math.hypot(h.x-cam.x,h.z-cam.z),B=h.B;if(i>=wantH||H(h.x,h.z)<SEA+.4)h.go=true;h.sc=clamp(h.sc+(h.go?-dt*.4:dt*.28),0,1);if(h.go&&h.sc<=0){h.placed=false;continue}
  h.tt-=dt;
  if(D<48&&time>h.av){h.av=time+5;const a=Math.atan2(h.z-cam.z,h.x-cam.x)+(Math.random()-.5),x=h.x+Math.cos(a)*24,z=h.z+Math.sin(a)*24;if(inW(x,z)&&H(x,z)>SEA+.8){h.tx=x;h.tz=z;h.tt=40}}   /* the eye has come up to it: it walks off */
  else if(h.tt<0){h.tt=50+Math.random()*70;const a=Math.random()*TAU,r=12+Math.random()*10,x=h.x+Math.cos(a)*r,z=h.z+Math.sin(a)*r;if(herdSpot(x,z)){h.tx=x;h.tz=z}}
  {const dx=h.tx-h.x,dz=h.tz-h.z,d=Math.hypot(dx,dz),v=d>.5?(D<52?.7:.22):0;if(v){h.x+=dx/d*v*dt;h.z+=dz/d*v*dt;h.hx=dx/d;h.hz=dz/d}h.spd=v;h.y=H(h.x,h.z)+1}
  const show=!under&&D<250&&calmSeen(h.x,h.y,h.z,18,cosView),n0=MOVING.n;
  for(const m of h.mem){m.tt-=dt;if(m.tt<0){m.tt=8+Math.random()*18;const b=Math.random()*TAU,r=2.5+Math.random()*7.5;m.ox=Math.cos(b)*r;m.oz=Math.sin(b)*r}
   /* it turns to where it is going and walks there: a few steps, then it grazes again. A young one keeps by its mother */
   const mo=m.mo>=0?h.mem[m.mo]:null,gx=mo?mo.x+m.ox*.22:h.x+m.ox,gz=mo?mo.z+m.oz*.22:h.z+m.oz,dx=gx-m.x,dz=gz-m.z,d=Math.hypot(dx,dz),L=B.LL*m.sz;m.walk+=((d>(mo?1.6:.6)?1:0)-m.walk)*Math.min(1,dt*1.2);
   if(d>.05){let dd=Math.atan2(dz,dx)-m.hd;dd-=TAU*Math.round(dd/TAU);m.hd+=clamp(dd,-.6*dt,.6*dt)*m.walk}
   const st=B.sp*(.8+.8*smooth(3,10,d))*(.5+.5*m.sz)*m.walk*dt,nx=m.x+Math.cos(m.hd)*st,nz=m.z+Math.sin(m.hd)*st;if(H(nx,nz)>SEA+.3){m.x=nx;m.z=nz;m.ph+=st/(.48*L)}
   if(!show||MOVING.n>MOVING.max-14)continue;const nm=MOVING.n;
   const y=H(m.x,m.z),coat=P.coat[m.c],dk=P.coatD[m.c],lt=P.coatL[m.c],hu=lerp(smooth(.55,.8,Math.sin(time*.09+m.ph*3)),1,m.walk),sw=Math.sin(m.ph*TAU)*.12*m.walk,lg=B.lg,bu=lg+B.bd,bw=B.bw,hf=lerp(.38+B.nk,.38+B.nk*.55,hu),hy=lerp(.14,bu+B.nk*.95,hu);
   px=m.x;py=y;pz=m.z;LL=L;SD=(m.sz*7.3+m.c*.31)%1;SN=0;AB=0;fx_=Math.cos(m.hd);fz_=Math.sin(m.hd);fy_=0;rx_=-fz_;rz_=fx_;ux_=0;uy_=1;uz_=0;lightAt(m.x,y+.5,m.z);
   ls(-.5,.2,.02,.45,.2,.02,bw*.6,bw*.6,SHDW);
   ls(.28,.07,lg,.28+sw,.07,.05,.04,.03,dk);ls(-.3,.07,lg,-.3-sw,.07,.05,.045,.03,dk);ls(.26,-.07,lg,.26-sw,-.07,.05,.036,.028,dk);ls(-.32,-.07,lg,-.32+sw,-.07,.05,.04,.028,dk);
   ls(-.44,0,bu,.4,0,bu+.02,bw,bw*.88,coat);ls(-.3,0,bu-B.bd*.75,.3,0,bu-B.bd*.7,.07,.06,dk);
   if(B.hump)ls(.02,0,bu+B.bd*.5,.34,0,bu+B.bd*.5+B.hump,bw*.62,bw*.5,coat);
   ls(-.36,0,bu+B.bd*.8,.32,0,bu+B.bd*.85+B.hump,.07,.06,lt);
   ls(.36,0,bu+.03,hf,0,hy,bw*.5,bw*.36,B.hump?dk:coat);ls(hf,0,hy,hf+B.hd,0,hy-B.hd*.35,B.hw,B.hw*.7,B.hump?dk:coat);ls(-.44,0,bu+.05,-.5,0,bu-.22,.03,.015,dk);
   calmFade(nm,smooth(20,36,Math.hypot(m.x-cam.x,y-cam.y,m.z-cam.z)))}   /* figures for the middle distance: one the eye comes near thins out and is gone */
  if(show)calmFade(n0,h.sc*(1-smooth(205,250,D)))}
 /* schools of fish in the shallows */
 for(let i=SCH.length-1;i>=0;i--){const h=SCH[i];
  if(!h.placed){if(i>=wantS){SCH.splice(i,1);continue}
   for(let t=0;t<5&&!h.placed;t++){const x=(Math.random()-.5)*444,z=(Math.random()-.5)*444;if(!fishSpot(x,z)||!apart(SCH,h,x,z,30))continue;
    h.x=x;h.z=z;h.hd=Math.random()*TAU;h.w=0;h.tt=0;h.sc=0;h.go=false;h.placed=true;h.dir=Math.random()<.5?1:-1;h.fish=[];const n=10+(Math.random()*12|0);
    for(let j=0;j<n;j++)h.fish.push({a:Math.random()*TAU,r:1.5+Math.random()*4.5,dy:Math.random()*1.5,sz:1.2+.6*Math.random(),ph:Math.random()*9,w:.2+.1*Math.random(),c:j%4===3?1:0})}
   continue}
  const D=Math.hypot(h.x-cam.x,h.z-cam.z),dep=SEA-H(h.x,h.z);if(i>=wantS||dep<2.2)h.go=true;h.sc=clamp(h.sc+(h.go?-dt*.4:dt*.28),0,1);if(h.go&&h.sc<=0){h.placed=false;continue}
  h.tt-=dt;if(h.tt<0){h.tt=1.5;const cx=Math.cos(h.hd),cz=Math.sin(h.hd);h.w=fishSpot(h.x+cx*9,h.z+cz*9)?(Math.random()-.5)*.16:(fishSpot(h.x+(cx-cz)*7,h.z+(cz+cx)*7)?.5:-.5)}
  h.hd+=h.w*dt;h.hx=Math.cos(h.hd);h.hz=Math.sin(h.hd);{const nx=h.x+h.hx*.45*dt,nz=h.z+h.hz*.45*dt;if(inW(nx,nz)&&SEA-H(nx,nz)>2.6){h.x=nx;h.z=nz}}h.y=SEA-1.4;
  if(h.sc<=0||D>(under?80:170)||!calmSeen(h.x,h.y,h.z,9,cosView))continue;const n0=MOVING.n,top=Math.min(.8,dep*.3);
  for(const m of h.fish){if(MOVING.n>MOVING.max-4)break;m.a+=h.dir*m.w*dt;const r=m.r*(1+.16*Math.sin(time*.13+m.ph)),ca=Math.cos(m.a),sa=Math.sin(m.a),x=h.x+ca*r,z=h.z+sa*r,y=SEA-top-m.dy*Math.min(1,dep*.25)+.12*Math.sin(time*.5+m.ph);
   px=x;py=y;pz=z;LL=m.sz;SD=(m.ph*.37)%1;SN=0;AB=0;fx_=-sa*h.dir;fz_=ca*h.dir;fy_=0;rx_=-fz_;rz_=fx_;ux_=0;uy_=1;uz_=0;lightAt(x,y,z);
   const col=P.fish[m.c],wag=.13*Math.sin(time*4.2+m.ph*5);ls(.45,0,0,-.3,wag*.3,0,.1,.045,col);ls(-.28,wag*.3,0,-.52,wag,0,.02,.075,col)}
  calmFade(n0,h.sc*(1-smooth(under?55:130,under?80:170,D)))}
 /* backs that roll through the surface of the deep */
 for(let i=POD.length-1;i>=0;i--){const h=POD[i];
  if(!h.placed){if(i>=wantP){POD.splice(i,1);continue}h.wait-=dt;if(h.wait>0||under)continue;h.wait=2;
   const d=26+Math.random()*40,c=calmEdge(d,0,8,CE),el=Math.atan2(SEA-cam.y,d)-Math.asin(clamp(cF[1],-1,1));if(Math.abs(el)>Math.atan(Math.tan(cam.fov*Math.PI/360))*.8||!inW(c.x,c.z)||!inW(c.cx,c.cz)||H(c.x,c.z)>SEA-5||H(c.cx,c.cz)>SEA-5)continue;
   h.x=c.x;h.z=c.z;h.hd=c.hd;h.w=0;h.tt=0;h.sc=0;h.go=false;h.out=0;h.placed=true;h.mem=[];const n=3+(Math.random()*3|0);
   for(let j=0;j<n;j++)h.mem.push({b:j*3.4+Math.random()*2,l:(Math.random()-.5)*8,ph:Math.random(),sz:.8+.4*Math.random()});
   continue}
  const D=Math.hypot(h.x-cam.x,h.z-cam.z);h.out=calmSeen(h.x,SEA,h.z,14,cosView)?0:h.out+dt;if(D>200||h.out>14||i>=wantP||H(h.x,h.z)>SEA-3)h.go=true;h.sc=clamp(h.sc+(h.go?-dt*.5:dt*.3),0,1);
  if(h.go&&h.sc<=0){h.placed=false;h.wait=25+Math.random()*60;continue}
  h.tt-=dt;if(h.tt<0){h.tt=1.5;const cx=Math.cos(h.hd),cz=Math.sin(h.hd),deep=(x,z)=>inW(x,z)&&H(x,z)<SEA-4.5;h.w=deep(h.x+cx*14,h.z+cz*14)?(Math.random()-.5)*.1:(deep(h.x+(cx-cz)*10,h.z+(cz+cx)*10)?.4:-.4)}
  h.hd+=h.w*dt;h.hx=Math.cos(h.hd);h.hz=Math.sin(h.hd);h.x+=h.hx*1.6*dt;h.z+=h.hz*1.6*dt;h.y=SEA-.4;
  if(under||h.sc<=0)continue;const n0=MOVING.n;
  for(const m of h.mem){if(MOVING.n>MOVING.max-8)break;const cyc=(time*.115+m.ph)%1;if(cyc>.44)continue;const rise=Math.sin(Math.PI*cyc/.44),top=.34*rise-.14,x=h.x-h.hx*m.b-h.hz*m.l,z=h.z-h.hz*m.b+h.hx*m.l;
   px=x;py=SEA;pz=z;LL=5*m.sz;SD=m.ph;SN=0;AB=0;fx_=h.hx;fz_=h.hz;fy_=0;rx_=-fz_;rz_=fx_;ux_=0;uy_=1;uz_=0;lightAt(x,SEA+.3,z);
   ls(-.44,0,top-.2,0,0,top,.09,.13,P.pod);ls(0,0,top,.44,0,top-.22,.13,.08,P.pod);ls(-.22,0,top+.06,.22,0,top+.05,.04,.03,P.podL);
   if(rise>.35)ls(-.06,0,top+.08,-.2,0,top+.08+.26*rise,.07,.02,P.pod);
   if(top>0){const k=Math.min(1,top*6);ls(.2,-.16,.02,.5,.05,.02,.05*k,.03*k,FOAM);ls(-.5,.14,.02,-.22,-.05,.02,.03*k,.05*k,FOAM)}}
  calmFade(n0,h.sc)}}
export function render(time,dt){
 NOW=time;if(S.terrainDirty){if(!holdTerrain){terrainChanged(time);S.terrainDirty=false}}else moveGround(time);
 if(Math.abs(S.sea-SEA)>.02){SEA=S.sea;U.uSea.value=SEA}
 if(fxDirty){texFx.needsUpdate=true;fxDirty=false}
 const sk=shake*(reduced?0:1),ex=cam.x+sk*(Math.sin(time*13.1)*.6+Math.sin(time*20.3+1.3)*.4),ey=cam.y+sk*.5*(Math.sin(time*15.7+2.1)*.6+Math.sin(time*23.9)*.4),ez=cam.z+sk*Math.sin(time*11.9+.7)*.7;
 if(camera.fov!==cam.fov){camera.fov=cam.fov;camera.updateProjectionMatrix()}
 camBasis();camera.position.set(ex,ey,ez);camera.lookAt(ex+cF[0],ey+cF[1],ez+cF[2]);camera.updateMatrixWorld();
 const under=ey<SEA;crossing(under,time);U.uUnder.value=under?1:0;U.uTime.value=time;U.uWash.value=smooth(0,2.2,time-T0);U.uTone.value=.2+.8*smooth(1.4,6.5,time-T0);U.uFlash.value=flash;dayLight(dt);air(1-Math.exp(-dt*.5));
 /* this frame's moving strokes and lights */
 MOVING.n=0;GLOW.n=0;CAST.n=0;fullN=0;drawMotes(dt,time);fluff(time);if(!CALM){stepHunts(dt,time);stepRaids(dt,time)}
 const cosView=Math.cos(Math.min(1.5,Math.atan(Math.tan(cam.fov*Math.PI/360)*Math.hypot(1,camera.aspect))+.06));
 for(let i=actors.length-1;i>=0;i--){const a=actors[i];stepActor(a,dt,time);if(a.sc<=0&&a.dying){actors[i]=actors[actors.length-1];actors.pop();continue}
  if(a.camp&&!CALM)campFire(a,dt,time);
  const dx=a.x-cam.x,dy=a.y-cam.y,dz=a.z-cam.z,d2=dx*dx+dy*dy+dz*dz;if(d2>(under?75*75:270*270)||under&&a.y>SEA+a.L)continue;   /* under water nothing shows further off than that, nor anything over the surface */
  /* an animal outside the picture lives on but is not drawn: most of them are behind the eye or off to the side */
  if(dx*cF[0]+dy*cF[1]+dz*cF[2]<Math.sqrt(d2)*cosView-a.L*2.5-4){
   /* one above the water may still show as a reflection in it */
   const my=2*SEA-a.y-cam.y;if(a.y<SEA||under||dx*cF[0]+my*cF[1]+dz*cF[2]<Math.sqrt(dx*dx+my*my+dz*dz)*cosView-a.L*2.5-4)continue}
  if(a.m<2&&a.v.L<.5&&d2>95*95){glow(a.x,a.y,a.z,.9,a.v.c1,.35);a.m0=a.m1=0;a.mt=time;continue}
  a.m0=MOVING.n;drawActor(a,time,d2>(40+a.L*22)*(40+a.L*22));a.m1=MOVING.n;a.mt=time;
  /* a large one right before the lens thins out as a whole (its marks one by one do so in the shader, LENS): an animal that flew past there was all the picture for two seconds */
  if(a.L>1&&d2<(2.5+1.6*a.L)*(2.5+1.6*a.L)){const k=smooth(.8+.6*a.L,2.5+1.6*a.L,Math.sqrt(d2));for(let i=a.m0;i<a.m1;i++)MOVING.a[i*NF+23]*=k}
  if(a.v.vent&&a.m===0)glow(a.x,a.y,a.z,.9,a.v.c1,.4);
}
 HUNTERS.length=0;for(const a of actors)if(a.s.guild===3&&a.m>1)HUNTERS.push(a);   /* what crowds keep away from (drawShoal) */
 for(let i=SHOALS.length-1;i>=0;i--){const h=SHOALS[i];stepShoal(h,dt,time);if(h.sc<=0&&h.dying){SHOALS.splice(i,1);continue}h.m0=MOVING.n;drawShoal(h,time,cosView,under);h.m1=MOVING.n;h.mt=time}
 if(CALM)calmLife(dt,time,under,cosView);
 stepFx(dt,time);stepLava(dt,time);drawParts(dt);decayFx(dt);movingM.sync();glowM.sync();castM.sync();
 giveWay(time);
 /* painting that is still owed: middle strokes for every region, fine strokes near the eye, plants that changed. A few each frame. */
 {const t0=performance.now(),lowR=lowReach()+30;while(DUE.length){const r=DUE.shift();if(r.due){paintRegion(r,0,time);break}}   /* one stale region a frame; its brush pass takes some four seconds, so a frame or two later cannot be seen */
    /* a region's low growth is laid out before any of it can show */let best=null,bd=1e9,n2=0,far2=null,fd=0,farL=null,fl=0;
  for(const r of reg){r.d=Math.hypot(r.cx-ex,r.cy-ey,r.cz-ez);if(r.l2){n2++;if(r.d>fd){fd=r.d;far2=r}}if(r.lw&&r.d>fl){fl=r.d;farL=r}}
  for(let pass=0;pass<24&&performance.now()-t0<5;pass++){best=null;bd=1e9;let what=0;
   for(const r of reg){const w=r.pdirty?1:!r.l1||!r.l1.ok?2:!r.l2&&r.d<70&&detail>0?3:!r.lw?(LOWON&&r.d<lowR&&lowAny[r.k]?4:0):r.lw.dirty?5:0;if(!w)continue;const d=r.d+(w===2?60:0);if(d<bd){bd=d;best=r;what=w}}
   if(!best)break;
   if(what===1)plantRegion(best);else if(what===2){if(best.l1){buildGround(best.k,1,best.l1.L,0,time-T0<7?2:1,time);best.l1.M.sync();best.l1.ok=true}else best.l1=fineLayer(best,1,time)}else if(what===3){best.l2=fineLayer(best,2,time);n2++}else if(what===4)lowLayer(best,time);else lowRegion(best)}
  if(n2>26&&far2&&far2.d>110){scene.remove(far2.l2.M);far2.l2.M.geometry.dispose();far2.l2=null}
  if(farL&&(fl>lowR+70||nLow>44&&fl>lowR+25))lowDrop(farL);   /* low growth that the eye has left behind */}
 pm.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(pm);
 /* the card's own time for a frame, when the browser can give it: one query at a time, answered a few frames later */
 const gl=renderer.getContext();if(gext===null){gext=gl.getExtension('EXT_disjoint_timer_query_webgl2')||false;gov.timer=!!gext;if(gext)gq=gl.createQuery()}
 if(gext){if(gwait&&gl.getQueryParameter(gq,gl.QUERY_RESULT_AVAILABLE)){gwait=false;const ms=gl.getQueryParameter(gq,gl.QUERY_RESULT)/1e6;if(!gl.getParameter(gext.GPU_DISJOINT_EXT))gov.gpu=gov.gpu?gov.gpu+(ms-gov.gpu)*.2:ms}
  if(!gwait&&gn++%6===0){gl.beginQuery(gext.TIME_ELAPSED_EXT,gq);gopen=true}}
 skyM.visible=farM.visible=!under;beamM.visible=deepM.visible=under;rimM.visible=under&&Math.max(Math.abs(ex),Math.abs(ez))>150;waterM.geometry.instanceCount=under?6000:WATER.n;waterM.coarse(under?1:0);   /* under water: the two near rings of flecks, as the ceiling */
 aurM.visible=!under&&stormVis>.01;
 /* the mirror image: the same world upside down, seen with the same eye. Not needed from under water. */
 if(!under){U.uMirror.value=-1;seaM.visible=waterM.visible=reefs.visible=false;U.uRes.value.set(mirror.width,mirror.height);
  for(const m of coarseInMirror)m.coarse(1);
  for(const r of reg){const v=r.hi>SEA&&r.d<420&&seen(r,true);if(r.l1){r.l1.M.visible=v&&r.l1.ok&&r.d<110;r.l1.M.coarse(1)}if(r.l2)r.l2.M.visible=false;if(r.lw)r.lw.M.visible=false;if(r.pl){r.pl.M.visible=v&&r.d<260&&r.pl.L.n>0;r.pl.M.coarse(2)}}
  renderer.setRenderTarget(mirror);renderer.clear();renderer.render(scene,camera);seaM.visible=waterM.visible=true;for(const m of coarseInMirror)m.coarse(0)}
 U.uMirror.value=1;U.uRes.value.set(picture.width,picture.height);
 /* a plant far off is a few pixels: half the pieces to a stroke will do, then a quarter. A narrow lens brings it nearer. */
 const zf=Math.tan(cam.fov*Math.PI/360)/Math.tan(26*Math.PI/180),lowV=lowReach()+22;reefShow(under,zf);
 for(const r of reg){const v=seen(r,false);if(r.l1){r.l1.M.visible=v&&r.l1.ok&&r.d<(under?62:135)+r.rad;r.l1.M.coarse(0)}if(r.l2)r.l2.M.visible=v&&detail>0&&r.d<62+r.rad;if(r.pl){r.pl.M.visible=v&&r.pl.L.n>0&&(!under||r.d<68+r.rad);r.pl.M.coarse(r.d*zf<LOD1*gov.q?0:r.d*zf<LOD2*gov.q?1:2)}
  /* low growth is small: the full stroke only right under the eye, then half its pieces, then one */
  if(r.lw){r.lw.M.visible=v&&LOWON&&r.lw.L.n>0&&r.d<lowV;r.lw.M.coarse(r.d*zf<28*gov.q?0:r.d*zf<52*gov.q?1:2)}}
 renderer.setRenderTarget(picture);renderer.clear();renderer.render(scene,camera);
 renderer.setRenderTarget(null);renderer.render(postScene,postCam);
 if(gopen){gl.endQuery(gext.TIME_ELAPSED_EXT);gopen=false;gwait=true}
 readLight(gl,time)}

/* LIGHT UNDER THE LETTERS: how light the finished picture is in a part of the window, for the interface, which writes its caption and its
   frame in ink where the ground is pale and in cream where it is dark (game.js). Each part has a name (lightUnder(key, x, y, w, h), in CSS
   pixels from the top left) and is read once a second, one part at a time and at least a fifth of a second apart: it is copied into a buffer
   on the card and read when the card is done with it, a frame or more later, so the frame never waits for it. What it gives is the linear
   lightness (0 to 1, as contrast is reckoned) that a tenth of the part is darker than (lo) and that a tenth is lighter than (hi), or null
   before the first reading */
const LU={parts:new Map(),key:null,buf:null,fence:null,n:0,at:-9};
export function lightUnder(key,x,y,w,h){let p=LU.parts.get(key);if(!p)LU.parts.set(key,p={want:null,at:-9,out:null});p.want=[x,y,w,h];return p.out}
const LIN=new Float32Array(256).map((_,i)=>{const v=i/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});
function readLight(gl,time){
 if(LU.fence){const s=gl.clientWaitSync(LU.fence,0,0);if(s===gl.TIMEOUT_EXPIRED)return;gl.deleteSync(LU.fence);LU.fence=null;
  if(s===gl.WAIT_FAILED)return;
  const px=new Uint8Array(LU.n);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,LU.buf);gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,px);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);
  const hist=new Uint32Array(512);let n=0;for(let i=0;i<px.length;i+=12){hist[Math.min(511,(.2126*LIN[px[i]]+.7152*LIN[px[i+1]]+.0722*LIN[px[i+2]])*512|0)]++;n++}
  const p=LU.parts.get(LU.key);
  if(p&&n>20){let c=0,lo=-1,hi=0;for(let b=0;b<512;b++){c+=hist[b];if(lo<0&&c>=n*.1)lo=b;if(c<n*.9)hi=b+1}p.out={lo:lo/512,hi:(hi+1)/512}}
  return}
 if(time-LU.at<.2)return;
 let key=null,p=null;for(const[k,q]of LU.parts)if(q.want&&time-q.at>=1&&(!p||q.at<p.at)){key=k;p=q}
 if(!p)return;LU.at=p.at=time;LU.key=key;
 renderer.getDrawingBufferSize(size);const k=size.x/Math.max(1,cv.clientWidth),[x,y,w,h]=p.want,
  x0=clamp(Math.round(x*k),0,size.x-1),x1=clamp(Math.round((x+w)*k),x0+1,size.x),y1=clamp(Math.round(size.y-y*k),1,size.y),y0=clamp(Math.round(size.y-(y+h)*k),0,y1-1);
 LU.n=(x1-x0)*(y1-y0)*4;if(!LU.buf)LU.buf=gl.createBuffer();
 gl.bindBuffer(gl.PIXEL_PACK_BUFFER,LU.buf);gl.bufferData(gl.PIXEL_PACK_BUFFER,LU.n,gl.STREAM_READ);
 gl.readPixels(x0,y0,x1-x0,y1-y0,gl.RGBA,gl.UNSIGNED_BYTE,0);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);
 LU.fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush()}

/* =====================================================================
   PICKING: what living thing is under a point of the window
   ===================================================================== */
/* Nothing is kept for this but which strokes are whose: a plant's place in its region's layer (r.pl.at, who), a site's in the low growth
   (w.at), and an animal's or a crowd's among the moving strokes of the last frame (m0 to m1, as long as mt is that frame's time). pick
   (px, py in the window, reach in pixels) lays the strokes near that point on the window as the shader would and measures how far outside
   each one the point is. What lies behind a plant or an animal that is right under the point is out (an animal may have some low growth before it); of the rest the nearest to the
   point wins, with a few pixels' start for an animal over a plant and for a plant over the low growth, and never one behind a hill.
   Returns {s the lineage, x, y, z, what: 'animal' | 'crowd' | 'plant' | 'low' | 'speck', it: the animal or the crowd}, or null */
const START={animal:0,crowd:0,speck:2,plant:4,low:4.5};
/* the profile of a stroke along its length (prof in brush.js); a dab is a disc */
const wide=(t,sh)=>sh>2.5?Math.sqrt(Math.max(0,1-(2*t-1)**2)):sh<.5?1:sh<1.5?1-.9*t*t:Math.pow(Math.max(0,Math.sin(Math.PI*t)),.62);
/* a ball round all the strokes of each plant of a region (rafts drift far above their place): made at the first click after it was painted */
function balls(L,at){const B=new Float32Array(SLOTS*4),a=L.a;for(let j=0;j<SLOTS;j++){const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],n=j+1<SLOTS?at[j+1]:L.n;if(at[j]>=n)continue;
  for(let i=at[j];i<n;i++)for(const p of[0,4,8])for(let k=0;k<3;k++){const v=a[i*NF+p+k];if(v<lo[k])lo[k]=v;if(v>hi[k])hi[k]=v}
  for(let k=0;k<3;k++)B[j*4+k]=(lo[k]+hi[k])/2;B[j*4+3]=Math.hypot(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])/2+1.5}return B}
/* the land stands between the eye and (x,y,z) */
function behind(x,y,z){const dx=x-cam.x,dy=y-cam.y,dz=z-cam.z,l=Math.hypot(dx,dz),n=clamp(l/1.3|0,4,240),end=1-3/Math.max(l,3);for(let i=1;i<n&&i/n<end;i++){const f=i/n;if(H(cam.x+dx*f,cam.z+dz*f)>cam.y+dy*f+.3)return true}return false}
export function pick(px,py,reach=12){
 const W=innerWidth,Hh=innerHeight,f=Hh/2/Math.tan(cam.fov*Math.PI/360),under=cam.y<SEA,far=lowMat.uniforms.uLod.value,found=[],P={e:0,z:0,x:0,y:0,z3:0,full:false,mid:0};
 const X=(x,y,z,d)=>W/2+((x-cam.x)*cR[0]+(y-cam.y)*cR[1]+(z-cam.z)*cR[2])/d*f,Y=(x,y,z,d)=>Hh/2-((x-cam.x)*cU[0]+(y-cam.y)*cU[1]+(z-cam.z)*cU[2])/d*f,D=(x,y,z)=>(x-cam.x)*cF[0]+(y-cam.y)*cF[1]+(z-cam.z)*cF[2];
 const dir=norm([0,1,2].map(i=>cF[i]*f+cR[i]*(px-W/2)-cU[i]*(py-Hh/2)));
 /* is the point within reach of stroke o of a layer? Then P is how far outside it (e) and where on it */
 const near=(a,o,low,lens=1)=>{const ax=a[o],ay=a[o+1],az=a[o+2],bx=a[o+8],by=a[o+9],bz=a[o+10],cx=a[o+4],cy=a[o+5],cz=a[o+6],w=a[o+3];
  const mx=ax*.25+cx*.5+bx*.25,my=ay*.25+cy*.5+by*.25,mz=az*.25+cz*.5+bz*.25,d=D(mx,my,mz),L=(Math.hypot(cx-ax,cy-ay,cz-az)+Math.hypot(bx-cx,by-cy,bz-cz)+Math.hypot(bx-ax,by-ay,bz-az))*.5;
  if(d<-L||d>L*2&&Math.hypot(X(mx,my,mz,d)-px,Y(mx,my,mz,d)-py)>(L*.55+w*.5+.3)*f/d*1.1+reach)return false;
  /* what cannot be seen: not yet there or on its way out, thinned out, sunk out of sight */
  if(a[o+11]>NOW-.6||a[o+28]>0&&NOW-a[o+28]>1.5)return false;
  const r=Math.hypot(mx-cam.x,my-cam.y,mz-cam.z);let op=a[o+23]*Math.min(1,w*f/Math.max(r,.1)/1.5);
  const lod=low==='reef'?reefMat.uniforms.uLod.value:far;if(low)op*=1-smooth(lod.x,lod.y,r*(.85+.3*(a[o+7]*5.31%1)));if(under){if(my>SEA+.3||r>70)return false}else op*=Math.exp(-Math.max(SEA-my,0)*.17);
  {const ex=bx-ax,ey=by-ay,ez=bz-az,ux=cam.x-ax,uy=cam.y-ay,uz=cam.z-az,l=ex*ex+ey*ey+ez*ez,t=clamp((ux*ex+uy*ey+uz*ez)/Math.max(l,1e-6),0,1),q=Math.sqrt(w*Math.sqrt(l));op*=smooth(lens*(.35+.55*q),lens*(1.2+2.6*q),Math.hypot(ux-ex*t,uy-ey*t,uz-ez*t))}   /* faded before the lens (LENS) */
  if(op<.16)return false;
  const ph=ax*.031+az*.023,g=.55+.45*Math.sin(NOW*.19+ph*.5),u=Math.sin(NOW*.7+ph)*g,v=Math.cos(NOW*.53+ph*1.3)*g,s0=Math.max(0,a[o+24]),s2=a[o+25],sh=a[o+15],nl=a[o+20]*a[o+20]+a[o+21]*a[o+21]+a[o+22]*a[o+22]>.01;
  let best=1e9,x0=0,y0=0,h0=-1,in0=0;
  for(let i=0;i<=8;i++){const t=i/8,q=1-t,k0=q*q,k1=2*q*t,k2=t*t,sw=s0*(k0+k1*.5)+s2*(k2+k1*.5),x=ax*k0+cx*k1+bx*k2+u*sw,y=ay*k0+cy*k1+by*k2,z=az*k0+cz*k1+bz*k2+v*sw,d=D(x,y,z);if(d<.25){h0=-1;continue}
   /* toward its end the brush runs out of paint; its edge is ragged, and thinner than its width */
   const load=sh>2.5?1:1-a[o+19]*(.2+.8*smooth(.1,1,t)),xx=X(x,y,z,d),yy=Y(x,y,z,d);if(load<.22){h0=-1;continue}
   let hw=w*.43*wide(t,sh)*f/d*Math.min(1,load*1.6);
   if(nl){/* it lies on the ground, or is a leaf with a side of its own: as wide as that side shows across the mark */const tx=(cx-ax)*q+(bx-cx)*t+1e-5,ty=(cy-ay)*q+(by-cy)*t,tz=(cz-az)*q+(bz-cz)*t,sx=ty*a[o+22]-tz*a[o+21],sy=tz*a[o+20]-tx*a[o+22],sz=tx*a[o+21]-ty*a[o+20],l=Math.hypot(sx,sy,sz)||1,e=.01,
     ux=X(x+tx*e,y+ty*e,z+tz*e,D(x+tx*e,y+ty*e,z+tz*e))-xx,uy=Y(x+tx*e,y+ty*e,z+tz*e,D(x+tx*e,y+ty*e,z+tz*e))-yy,vx=X(x+sx/l*e,y+sy/l*e,z+sz/l*e,D(x+sx/l*e,y+sy/l*e,z+sz/l*e))-xx,vy=Y(x+sx/l*e,y+sy/l*e,z+sz/l*e,D(x+sx/l*e,y+sy/l*e,z+sz/l*e))-yy;hw*=Math.abs(ux*vy-uy*vx)/(Math.hypot(ux,uy)+1e-9)/(e*f/d)}
   let e=1e9,hh=hw;
   if(h0>=0){const dx=xx-x0,dy=yy-y0,c=clamp(((px-x0)*dx+(py-y0)*dy)/(dx*dx+dy*dy+1e-6),0,1);hh=h0+(hw-h0)*c;e=Math.hypot(px-x0-dx*c,py-y0-dy*c)-hh}
   if(e<best){best=e;in0=e/Math.max(hh,.5);P.z=d;P.x=x;P.y=y;P.z3=z}x0=xx;y0=yy;h0=hw}
  P.full=in0<-.4&&op>.5&&sh<3.5&&!(low&&nl&&sh<.5);P.mid=Math.max(-1,Math.min(0,in0))*(low&&nl?1:2);
  P.e=best;return best<reach};
 /* does a ball of radius R round (x,y,z) come within reach of the point? */
 const round=(x,y,z,R)=>{const d=D(x,y,z);return d>-R&&(d<R*1.5||Math.hypot(X(x,y,z,d)-px,Y(x,y,z,d)-py)<R*f/d*1.2+reach)};
 const note=(s,what,it)=>{if(s)found.push({s,what,it,e:Math.max(0,P.e),d:P.z,x:P.x,y:P.y,z:P.z3,full:P.full,mid:P.mid})};
 for(const list of[actors,SHOALS])for(const a of list){if(a.mt!==NOW||a.dying&&a.sc<.4)continue;const what=list===SHOALS?'crowd':'animal';
  for(let i=a.m0;i<a.m1;i++)if(near(MOVING.a,i*NF,false))note(a.s,a.m===0?'speck':what,a);
  if(a.m0===a.m1&&what==='animal'&&a.m<2){/* a speck far off is a light */const d=D(a.x,a.y,a.z);if(d>1){P.e=Math.hypot(X(a.x,a.y,a.z,d)-px,Y(a.x,a.y,a.z,d)-py)-.4*f/d;if(P.e<Math.min(reach,6)){P.z=d;P.x=a.x;P.y=a.y;P.z3=a.z;found.push({s:a.s,what:'speck',it:a,e:Math.max(0,P.e),d,x:a.x,y:a.y,z:a.z,full:false,mid:0})}}}}
 for(const r of reg){const vx=r.cx-cam.x,vy=r.cy-cam.y,vz=r.cz-cam.z,al=vx*dir[0]+vy*dir[1]+vz*dir[2],dd=Math.hypot(vx,vy,vz);
  if(r.pl&&(!under||dd<68+r.rad)){const L=r.pl.L,at=r.pl.at,b=r.pl.ball||(r.pl.ball=balls(L,at));for(let j=0;j<SLOTS;j++){const s=r.pl.who[j];if(!s||!round(b[j*4],b[j*4+1],b[j*4+2],b[j*4+3]))continue;for(let i=at[j],n=j+1<SLOTS?at[j+1]:L.n;i<n;i++)if(near(L.a,i*NF,false,LENSP))note(s,'plant',null)}}
  if(REEFON&&RF.on[r.k]&&S.reef.by[r.k]&&dd<180){const s=S.sp.find(q=>q.id===S.reef.by[r.k]);for(const j of S.W.reefAt[r.k]||[]){const o=S.W.reefs[j];if(RF.g[j]>.05&&round(o.x,REEFL.a[j*RN*NF+1]+.8,o.z,2.5))for(let i=j*RN;i<j*RN+RN;i++)if(REEFL.a[i*NF+23]&&near(REEFL.a,i*NF,'reef'))note(s,'plant',null)}}
  if(al>-r.rad&&r.lw&&LOWON&&dd<lowReach()+22&&Math.hypot(vx-dir[0]*al,vy-dir[1]*al,vz-dir[2]*al)<r.rad+6+Math.max(0,al)*reach/f){const w=r.lw,L=w.L;for(let j=0;j<LN;j++){const s=w.S[j];if(!s||!round(w.X[j],w.Y[j]+1,w.Z[j],3+(s.kind==='beard'?w.TP[j]:0)))continue;for(let i=w.at[j],n=j+1<LN?w.at[j+1]:L.n;i<n;i++)if(near(L.a,i*NF,true))note(s,'low',null)}}}
 let front=1e9,grass=1e9;for(const h of found)if(h.full){if(h.what==='low')grass=Math.min(grass,h.d);else if(h.what!=='speck')front=Math.min(front,h.d)}
 const sc=h=>h.e+START[h.what]+h.mid+h.d*.004;   /* the middle of a mark counts for a little more than its edge */
 for(const h of found.filter(h=>h.d<=front+.8&&h.d<=(h.what==='plant'||h.what==='low'?grass+.8:grass*2)).sort((a,b)=>sc(a)-sc(b)))if(!behind(h.x,h.y,h.z))return{s:h.s,x:h.x,y:h.y,z:h.z,what:h.what,it:h.it};
 return null}

/* for the console, through FL in game.js */
export const debug={pick,under:()=>Object.fromEntries([...LU.parts].map(([k,p])=>[k,p.out])),moving:MOVING,U,renderer,scene,camera,reg,gov,govFeed,HUNTS,SPEARS,SHOALS,RAIDS,
 /* whether a lineage stands rooted: 0 no, 1 in the sea, 2 on land (tools/watch.js counts plains by it) */
 rooted:s=>vis(s).sess?(s.inn&I.LAND?2:1):0,
 /* low(false) leaves the low growth out of the picture and low(true) puts it back, to time a frame with and without it */
 low(on){if(on!==undefined)LOWON=!!on;return LOWON},
 /* trial(false) draws the four-legged walkers as they were before the skeleton, trial(true) on it again */
 shy(on){SHY=on!==false;return SHY},calm:{FLK,HRD,SCH,POD,get on(){return CALM},get n(){return[nFly,nWalk,nSwim,nBig,nLand]}},
 trial(on){if(on!==undefined){TRIAL=!!on;if(!TRIAL)for(const a of actors)a.amb=1}return TRIAL},
 /* the same for the reefs */
 reef(on){if(on!==undefined)REEFON=!!on;return REEFON},
 /* light() tells which light this world has; light('golden'|'rose'|'silver'|'ember'|'jade') lays it in again in that look, which then stays all day, light(null) in its own.
    hour(6.5) puts the light of this world at that hour of an 8-hour story and holds it there (nothing else changes), hour(null) lets it go with the story again; hour() tells */
 leaf(n){if(n!==undefined){FORCEL=n;setWorld(S,NOW)}return GROW.name+', hue '+Math.round(GROW.h)+', against it '+Math.round((GROW.a+360)%360)},
 light(n){if(n!==undefined){FORCE=n;setWorld(S,NOW)}return DAY.desc},hour(h){if(h!==undefined){HELD=h===null?null:clamp(h/8,0,1);HOUR=hourNow();setLight();paintDisc();dayAtOnce()}return`${(HOUR*8).toFixed(2)}: ${DAY.desc}, sun ${(Math.asin(SUN[1])*180/Math.PI).toFixed(1)}° up at ${Math.round(SUNAZ*180/Math.PI)}°`},mkLook,LOOKS,counts:()=>({ground0:G0.n,ground1:reg.filter(r=>r.l1).length*N1,ground2:reg.filter(r=>r.l2).length*N2,plants:reg.reduce((s,r)=>s+(r.pl?r.pl.L.n:0),0),low:reg.reduce((s,r)=>s+(r.lw?r.lw.L.n:0),0),lowRegions:nLow,water:WATER.n,sky:SKY.n,moving:MOVING.n,glow:GLOW.n,actors:actors.length,hunts:HUNTS.length,shoals:SHOALS.length,members:SHOALS.reduce((s,h)=>s+h.n,0),raids:RAIDS.length,calls:renderer.info.render.calls}),
 bench(n,time){const gl=renderer.getContext(),px=new Uint8Array(4);render(time,0);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const a=performance.now();for(let k=0;k<n;k++){render(time+k/60,0);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)}renderer.getDrawingBufferSize(size);return{ms:+((performance.now()-a)/n).toFixed(2),w:size.x,h:size.y}},
 probe(n,x,y,w,h,time,step){const gl=renderer.getContext(),f=[];renderer.getDrawingBufferSize(size);for(let k=0;k<n;k++){render(step?step():time+k/60,1/60);const b=new Uint8Array(w*h*4);gl.readPixels(Math.round(x*size.x),Math.round(y*size.y),w,h,gl.RGBA,gl.UNSIGNED_BYTE,b);const l=new Float32Array(w*h);for(let i=0;i<l.length;i++)l[i]=(b[i*4]+b[i*4+1]+b[i*4+2])/3;f.push(l)}
  let s=0;for(let k=2;k<n;k++){const a=f[k-2],b=f[k-1],c=f[k];for(let i=0;i<c.length;i++)s+=Math.abs(c[i]-2*b[i]+a[i])}return s/((n-2)*w*h)}};
