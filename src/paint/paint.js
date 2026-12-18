// The painting. Everything on screen is a brush stroke (brush.js). The world is painted the way a painter would:
// a wash, the sky, the land blocked in, the water, then what grows and what moves (flora.js, fauna.js). After that
// the painter keeps working: sky and water are repainted for as long as you watch.
//
// THE LIGHT   the looks, and the light on a surface
// THE LAND    the ground as flat tone and as strokes of three sizes
// THE SKY     the dome, the sun, far ranges
// THE WATER   the sea sheet and its flecks
// THE EASEL   regions, the passes, what main.js calls
//
// Painting uses Math.random or its own seeded generators, and never changes the world it paints.
import * as THREE from 'three';
import {WS,HN,RG,RS,NR,HALF,AH,TAU,SEA,clamp,lerp,smooth,mix3,mul,mkRng,vn,fbm,groundAt,woodAt,fieldAt,LAYOUTS} from '../world/world.js';
import {NF,layer,put,lie,more,U,commonGLSL,strokeMesh,strokeMat,plainMat,weather,FINE,fine} from './brush.js';
import {paintPeaks} from './peaks.js';

export const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mad=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const mulc=(a,b)=>[a[0]*b[0],a[1]*b[1],a[2]*b[2]],lum=c=>c[0]*.3+c[1]*.5+c[2]*.2;

export const cv=document.getElementById('gl');
export const cam={x:0,y:46,z:215,yaw:0,pitch:-.2,fov:50};
export const cF=[0,0,-1];
export let W=null,T0=0,NOW=0;
/* an underwater world: the eye is below the surface (SURF: how high that lies), and the light goes out on the way down (ATT) */
export let UNDER=false,SURF=0,ATT=0;

/* =====================================================================
   THE LIGHT
   A low sun, a cool sky above, warm light thrown back by the ground. A look is a whole palette that was tuned as one: how high
   the sun stands, the colour it throws (sun), what the sky gives the shade (amb), what the ground throws back (bnc), the eleven
   colours of the sky (the order is with skyBase in brush.js), what the sun does to warm accents (tint), clear water, the
   thickness of the air, and the foam. A world's light is one look with some of a second in it (world.js draws them).
   ===================================================================== */
const GAMB=[.2,.21,.37],GFAR=[.16,.15,.27],Z3=[0,0,0];
function mkLook(name,el,sun,amb,bnc,sky,tint,water,haze,pale){
 return{name,el,sun,amb,bnc,sky,disc:[mul(sky[8],1.75),mul(sky[8],2.2)],far:[mulc(GFAR,[amb[0]/GAMB[0],amb[1]/GAMB[1],amb[2]/GAMB[2]]),mix3(mul(sky[6],1.05),sky[1],.12)],tint,water,haze,pale:pale||[.84,.6,.42]}}
export const LOOKS={
 /* the golden hour, the first of them, that the others are measured against */
 golden:mkLook('golden',17.5,[1.45,.74,.3],[.2,.21,.37],[.06,.038,.026],[[.26,.22,.42],[.95,.44,.13],[.09,.15,.40],[.44,.22,.36],[.022,.065,.21],[.075,.07,.17],[.62,.27,.26],[.9,.36,.08],[1.5,.9,.35],[.30,.11,.14],[1.35,.62,.2]],[1,1,1],[.012,.045,.065],.0019),
 /* a rose dawn: a peach sun, pink over mauve, soft */
 rose:mkLook('rose',13,[1.34,.70,.50],[.23,.2,.37],[.058,.036,.032],[[.36,.26,.44],[1.0,.5,.3],[.13,.18,.42],[.56,.3,.42],[.035,.075,.23],[.1,.075,.18],[.74,.36,.38],[.9,.34,.2],[1.5,.85,.55],[.34,.12,.2],[1.35,.62,.4]],[1,.95,1.25],[.014,.042,.068],.0021),
 /* a silver morning: a pale sun that stands higher, clear cool air, pearly clouds */
 silver:mkLook('silver',25,[1.12,.9,.62],[.19,.25,.36],[.05,.045,.034],[[.36,.4,.5],[.95,.74,.42],[.12,.24,.46],[.5,.46,.46],[.03,.1,.27],[.13,.14,.2],[.78,.68,.58],[.8,.55,.25],[1.5,1.2,.75],[.34,.26,.2],[1.3,1.0,.62]],[.92,1.08,1.3],[.011,.05,.07],.0016,[.84,.74,.6]),
 /* embers: a red sun nearly down, magenta over violet */
 ember:mkLook('ember',9.5,[1.5,.6,.2],[.19,.16,.35],[.07,.034,.022],[[.3,.17,.38],[1.1,.36,.09],[.1,.1,.34],[.56,.17,.28],[.028,.04,.17],[.085,.055,.15],[.7,.22,.22],[1.0,.26,.05],[1.6,.75,.22],[.34,.08,.1],[1.5,.48,.13]],[1.06,.84,.8],[.014,.036,.06],.0022),
 /* a jade evening: a lemon sun in a sea-green sky */
 jade:mkLook('jade',15,[1.22,.86,.4],[.15,.25,.33],[.045,.042,.03],[[.2,.34,.4],[.95,.64,.2],[.05,.2,.34],[.42,.42,.32],[.014,.08,.19],[.06,.1,.14],[.62,.46,.3],[.85,.5,.12],[1.5,1.05,.4],[.26,.16,.1],[1.3,.82,.28]],[.96,1.1,1.05],[.008,.052,.058],.0018),
 /* a clear afternoon: a high white sun, blue over a pale horizon, white clouds */
 azure:mkLook('azure',36,[1.2,1.06,.86],[.2,.27,.4],[.05,.05,.04],[[.42,.56,.72],[.8,.8,.74],[.16,.34,.66],[.36,.5,.74],[.045,.16,.46],[.3,.34,.42],[1.0,.98,.94],[.5,.46,.36],[1.6,1.5,1.2],[.44,.44,.46],[1.4,1.3,1.1]],[.9,1.04,1.2],[.008,.055,.085],.0013,[.88,.88,.84]),
 /* high noon: a white sun far up, deep blue overhead over a pale rim, heaped white clouds with grey-blue feet; short shadows */
 noon:mkLook('noon',64,[1.22,1.14,.98],[.2,.29,.46],[.06,.058,.045],[[.46,.6,.78],[.62,.72,.8],[.14,.34,.7],[.22,.42,.74],[.03,.13,.5],[.34,.38,.48],[1.05,1.04,1.0],[.4,.4,.36],[1.6,1.55,1.35],[.5,.5,.52],[1.4,1.36,1.2]],[.9,1.05,1.15],[.006,.05,.09],.0012,[.9,.9,.88]),
 /* a grey day: the sky is closed. The cloud itself is the lamp: a wide soft light from above with hardly a shadow, a pearly brightness where the sun stands behind it,
    slate and lilac in the cloud's feet. The colours of the land keep their strength */
 grey:mkLook('grey',38,[.4,.385,.36],[.42,.45,.5],[.05,.05,.044],[[.5,.53,.58],[.8,.75,.66],[.4,.43,.5],[.66,.64,.6],[.47,.5,.56],[.2,.22,.29],[.6,.61,.63],[.34,.3,.22],[.5,.46,.36],[.36,.35,.37],[.95,.9,.78]],[.8,.95,1.1],[.012,.04,.05],.0026,[.8,.8,.78]),
 /* before the storm: a wall of slate and indigo cloud, and under its edge a low brassy sun that still lights the land */
 storm:mkLook('storm',12,[1.25,.78,.34],[.13,.15,.26],[.05,.034,.024],[[.15,.17,.27],[1.0,.62,.2],[.07,.085,.17],[.42,.3,.25],[.045,.055,.12],[.035,.04,.08],[.26,.27,.34],[.9,.45,.1],[1.5,.95,.38],[.22,.12,.12],[1.3,.7,.28]],[1.05,.9,.8],[.01,.03,.045],.002,[.8,.62,.45]),
 /* night: the moon is the sun of it. Silver-blue light on the land, the sky a deep blue that grows lighter and greener toward its rim, pale clouds; sun: the moon's
    light, the disc: the moon itself */
 moon:mkLook('moon',24,[.36,.47,.7],[.05,.075,.15],[.012,.016,.026],[[.035,.07,.13],[.07,.12,.2],[.01,.03,.1],[.025,.06,.15],[.005,.016,.07],[.012,.02,.045],[.085,.115,.19],[.04,.065,.12],[.2,.25,.33],[.04,.055,.09],[.3,.36,.47]],[.4,.6,1.1],[.003,.012,.03],.0017,[.6,.55,.42]),
 /* UNDER WATER the colours of the sky are those of the water (the order is with seaCol in brush.js), sun is the light as it comes through the
    surface, amb what the water itself gives, and the thickness of the air is how soon the water hides a thing.
    The bright shallows of a lagoon: */
 lagoon:mkLook('lagoon',66,[1.3,1.22,.98],[.25,.4,.42],[.05,.06,.045],[[.07,.36,.44],[.13,.47,.5],[.03,.17,.25],[.17,.56,.6],[.62,.95,.9],Z3,Z3,[.3,.42,.32],[.5,.6,.45],Z3,Z3],[1,1,1],[.01,.06,.07],.0105),
 /* clear blue water over a reef */
 blue:mkLook('blue',62,[1.2,1.2,1.1],[.19,.31,.48],[.04,.05,.05],[[.03,.2,.42],[.06,.28,.5],[.012,.08,.22],[.08,.36,.6],[.42,.76,.9],Z3,Z3,[.2,.35,.4],[.4,.55,.55],Z3,Z3],[1,1,1],[.008,.05,.08],.0085),
 /* green water with gold in it, where the kelp stands */
 green:mkLook('green',58,[1.3,1.15,.7],[.14,.32,.2],[.05,.05,.03],[[.07,.24,.15],[.17,.36,.15],[.025,.1,.07],[.2,.42,.2],[.7,.85,.45],Z3,Z3,[.5,.45,.12],[.7,.6,.2],Z3,Z3],[1,1,1],[.01,.05,.04],.014),
 /* emerald water */
 emerald:mkLook('emerald',62,[1.15,1.2,.9],[.1,.34,.3],[.04,.05,.04],[[.03,.25,.22],[.07,.34,.26],[.012,.1,.1],[.1,.42,.34],[.5,.85,.66],Z3,Z3,[.3,.45,.25],[.5,.6,.35],Z3,Z3],[1,1,1],[.008,.055,.05],.012),
 /* the blue of the deep, far below the day */
 indigo:mkLook('indigo',70,[1.0,1.1,1.2],[.06,.16,.42],[.02,.03,.05],[[.012,.06,.2],[.02,.09,.26],[.004,.02,.09],[.03,.14,.36],[.16,.4,.68],Z3,Z3,[.1,.2,.35],[.2,.3,.45],Z3,Z3],[1,1,1],[.006,.03,.08],.0062)};
LOOKS.moon.disc=[[1,1.08,1.2],[1.25,1.32,1.45]];   /* the moon itself is brighter than the light round it */
export const SUN=[0,1,0],SUNH=[0,0,-1],SUNC=[0,0,0],AMB=[0,0,0],BNC=[0,0,0];
export let LIGHT=LOOKS.golden,SUNAZ=0,SUNEL=17,SHL=3,SUNK=1,BACK=0;   /* SHL: how many times its height a shadow is long; SUNK: how much of the light comes straight from the sun (0 under a closed sky and under water), BACK: that, for a sun that stands low (uBack in the brush) */
let FALLS=false;   /* snow is falling */
/* what a highlight is lifted by, in the light's own colour: white by day, less and bluer under the moon (herbs.js, seabed.js; the brush has it as uGlint) */
export const GLINT=[1,1,1];
function mixLook(A,B,t){const m=(a,b)=>mix3(a,b,t);return{sun:m(A.sun,B.sun),amb:m(A.amb,B.amb),bnc:m(A.bnc,B.bnc),sky:A.sky.map((c,i)=>m(c,B.sky[i])),disc:A.disc.map((c,i)=>m(c,B.disc[i])),far:A.far.map((c,i)=>m(c,B.far[i])),
 tint:m(A.tint,B.tint),water:m(A.water,B.water),pale:m(A.pale,B.pale),haze:lerp(A.haze,B.haze,t),el:lerp(A.el,B.el,t)}}
/* under water the sky shows as the light that comes through the surface. A low sun: its light comes in at a slant (it is bent toward the upright: never lower than some
   45 degrees), warmer and less of it. A grey sky: little straight light and hardly a net of it on the floor, the window overhead pale and even. A night: the moon's light,
   a faint silver net. L.net: how strong the net of light is against a day's */
function seaSky(L,sk){const each=f=>{L.sky=L.sky.map(f)};L.net=1;
 if(sk.kind==='low'){L.el=47;L.sun=mulc(L.sun,[1,.74,.46]);L.amb=mulc(L.amb,[.78,.82,.9]);each((c,i)=>i===4?mulc(c,[1,.84,.6]):i===7||i===8?mulc(c,[1.6,1.1,.5]):i===1?mulc(c,[1.3,1.1,.82]):i===0?mulc(c,[.72,.78,.86]):mul(c,.86));L.net=.8}
 else if(sk.kind==='grey'){const dull=(c,k)=>mix3(c,[lum(c),lum(c),lum(c)],k);L.sun=mul(dull(L.sun,.4),.4);L.amb=mul(dull(L.amb,.2),1.04);each((c,i)=>i===4?mul(dull(c,.6),.58):i===7||i===8?mul(c,.15):mul(dull(c,.3),.8));L.net=.14}
 else if(sk.kind==='night'){const k=lerp(.7,1,sk.moon.lit);L.sun=mulc(L.sun,mul([.15,.22,.36],k));L.amb=mulc(L.amb,[.1,.16,.3]);L.bnc=mulc(L.bnc,[.1,.16,.3]);
  each((c,i)=>i===4?mulc(c,mul([.2,.3,.46],k)):i===7||i===8?mulc(c,mul([.3,.42,.55],k)):mulc(c,[.09,.15,.28]));L.pale=mulc(L.pale,[.2,.3,.45]);L.net=.9}}
function setLight(){const wl=W.light,sy=W.sky||{},A=LOOKS[wl.a]||LOOKS.golden,B=LOOKS[wl.b]||A,L=LIGHT=mixLook(A,B,wl.t);
 if(UNDER)seaSky(L,sy);
 /* a thin moon gives less light than a full one, and leaves the sky darker */
 else if(sy.moon){const k=lerp(.62,1,sy.moon.lit),q=lerp(.8,1,sy.moon.lit);L.sun=mul(L.sun,k);L.amb=mul(L.amb,q);L.sky=L.sky.map((c,i)=>i===8?c:mul(c,q));L.far=L.far.map(c=>mul(c,q))}
 SUNEL=clamp(L.el+wl.el,7.5,wl.top||90);SUNAZ=wl.az;const e=SUNEL*Math.PI/180,c=Math.cos(e),d=[Math.sin(SUNAZ)*c,Math.sin(e),-Math.cos(SUNAZ)*c];
 for(let i=0;i<3;i++){SUN[i]=d[i];SUNC[i]=L.sun[i];AMB[i]=L.amb[i];BNC[i]=L.bnc[i]}
 const hl=Math.hypot(d[0],d[2]);SUNH[0]=d[0]/hl;SUNH[1]=0;SUNH[2]=d[2]/hl;SHL=Math.min(1/Math.tan(e),4.2);
 /* under water, how deep the eye is decides how bright the window overhead still is */
 if(UNDER){const k=Math.exp(-Math.max(SURF-W.hill-12,0)*ATT*1.1);L.sky=L.sky.map((c,i)=>i===4?mix3(mul(L.sky[3],1.25),c,k):i===7||i===8?mul(c,k):c)}
 U.uSun.value.set(d[0],d[1],d[2]);U.uTint.value.set(L.tint[0],L.tint[1],L.tint[2]);L.sky.forEach((c,i)=>U.uSky.value.set(c,i*3));
 U.uPale.value.set(L.pale[0]*L.tint[0],L.pale[1]*L.tint[1],L.pale[2]*L.tint[2]);U.uHaze.value=L.haze*(sy.thick||1);U.uCloud.value=wl.cloud;U.uWind.value=wl.wind;U.uGlow.value=.45;
 /* the shadows of clouds on the land. Under a closed sky the light is the cloud's already: what drifts over the land then is a little lighter and darker, no more.
    Under water: how strong the net of light on the floor is */
 {const shut=smooth(-.1,-.24,wl.cloud);U.uCloudS.value=lerp(wl.cloud,0,shut);SUNK=UNDER?0:smooth(.5,.72,lum(L.sun)/(lum(L.sun)+lum(L.amb)+1e-6))*(1-shut);U.uBack.value=BACK=SUNK*(1-smooth(20,52,SUNEL));U.uShadow.value=UNDER?.7*Math.exp(-Math.max(SURF-W.hill-4,0)*ATT*1.3)*L.net:lerp(lerp(.85,.35,smooth(-.07,.1,wl.cloud)),.2,shut)}
 /* the weather, for the brush: the bank of a storm or of far rain, mist in the low ground, falling snow; and the glint of wet paint, which is the light's own */
 {const b=sy.bank,m=sy.mist||0,R=mkRng(W.seed*29+3),wa=R()*TAU,ws=(.18+.3*R())*Math.min(wl.wind,1.2);
  if(b&&!UNDER)U.uBank.value.set(Math.sin(b.az),-Math.cos(b.az),b.amt,b.wide>3?-2:Math.cos(b.wide));   /* wider than 3: all round */else U.uBank.value.set(1,0,0,0);
  U.uMist.value.set(UNDER?0:m*.042,sy.mistH||4,UNDER?0:Math.min(1,m*.95),sy.moon&&!UNDER?.8:0);weather(!UNDER&&m>0);
  U.uSnow.value.set(Math.cos(wa)*ws,Math.sin(wa)*ws,UNDER?0:sy.snow||0,1);FALLS=!UNDER&&sy.snow>0;
  const l=lum(L.sun)+lum(L.amb),c=add(L.sun,L.amb),g=.1*Math.min(1,l),t=clamp((1-l)*2,0,1),lc=lum(c)||1;for(let i=0;i<3;i++)GLINT[i]=g*10*lerp(1,c[i]/lc,t);U.uGlint.value.set(GLINT[0]*.1,GLINT[1]*.1,GLINT[2]*.1);
  /* a flake in the air has the light of the whole sky on it: a little lighter than the snow that lies */
  const fl=lit(SNOW,[SUN[0]*.5,.87,SUN[2]*.5],1,SEA+10,1.12);U.uFlake.value.set(fl[0],fl[1],fl[2])}
 /* the water: its own colour (the look's, or the world's where it has one, seen by this light: GLINT), and the light that is in it over the shallows */
 const w=W.ground.water?mix3(L.water,mulc(W.ground.water,GLINT),.7):L.water,K=L.sky,m=Math.max(w[0],w[1],w[2]),ab=w.map(v=>.22+.78*v/m);
 const sk=mulc(add(mul(K[4],.5),add(mul(K[2],.2),add(mul(K[3],.12),add(mul(K[1],.06),mul(K[0],.12))))),ab),lt=mad(mul(w,4),sk,1.2),l=lum(lt),q=1.4+.6*(1-smooth(.3,.75,1-Math.min(...lt)/Math.max(...lt)));
 {const up=[0,1,0],s=lit(SNOW,up,1,SEA+.1,.97),b=lit([.36,.44,.5],up,1,SEA);U.uIce.value=UNDER?0:W.ice||0;U.uIceS.value.set(s[0],s[1],s[2]);U.uIceB.value.set(b[0],b[1],b[2])}
 U.uWaterC.value.set(w[0],w[1],w[2]);U.uLit.value.set(...lt.map(v=>Math.max(.004,l+(v-l)*q)));}
/* how much of the sun a place gets past the hills between */
const shade=new Float32Array(HN*HN);
export function sunVis(x,y,z){let v=1;
 for(let k=1;k<=26;k++){const d=k*k*.6+1.5,g=H(x+SUN[0]*d,z+SUN[2]*d),py=y+SUN[1]*d;v=Math.min(v,clamp((py-g)/(d*.045)+.55,0,1));if(v<=0)return 0}return v}
function bakeShade(){const c=WS/(HN-1),h=W.h;for(let j=0;j<HN;j++)for(let i=0;i<HN;i++){const x=i*c-HALF,z=j*c-HALF;shade[j*HN+i]=h[j*HN+i]<SEA-3?1:sunVis(x,h[j*HN+i]+.4,z)}}
export function shadeAt(x,z){const fx=clamp((x/WS+.5)*(HN-1),0,HN-1.001),fz=clamp((z/WS+.5)*(HN-1),0,HN-1.001),i=fx|0,j=fz|0,u=fx-i,v=fz-j,o=j*HN+i;return(shade[o]*(1-u)+shade[o+1]*u)*(1-v)+(shade[o+HN]*(1-u)+shade[o+HN+1]*u)*v}
/* Paint for a surface: its own colour under this light. Light wraps a little round the form. Under water the
   sun is spread and filtered: no hard shade, less red, dimmer with depth. */
const LV=[0,0,0];
function lightOn(nx,ny,nz,vis,y){let d=Math.max((nx*SUN[0]+ny*SUN[1]+nz*SUN[2]+.38)/1.38,0);const up=.5+.5*ny;
 /* in an underwater world: the day from above, spread wide, the red of it gone first on the way down */
 if(UNDER){const a=Math.exp(-Math.max(SURF-y,0)*ATT),ab=Math.sqrt(a);d*=.4+.6*vis;LV[0]=SUNC[0]*d*a*ab+AMB[0]*up*a+BNC[0]*a;LV[1]=SUNC[1]*d*a+AMB[1]*up*ab+BNC[1]*ab;LV[2]=SUNC[2]*d*ab+AMB[2]*up*ab+BNC[2]*ab;return}
 d*=y<SEA?.6+.4*vis:vis;
 if(y<SEA){const att=Math.exp(-(SEA-y)*.05),a=.45+.55*att;d=(d*.4+.3)*att;LV[0]=SUNC[0]*d*.55+AMB[0]*.5*a;LV[1]=SUNC[1]*d*1.05+AMB[1]*a;LV[2]=SUNC[2]*d*1.5+AMB[2]*.95*a}
 else for(let i=0;i<3;i++)LV[i]=SUNC[i]*d+AMB[i]*up+BNC[i]}
export function lit(alb,n,vis,y,k=1){lightOn(n[0],n[1],n[2],vis,y);return[alb[0]*LV[0]*k,alb[1]*LV[1]*k,alb[2]*LV[2]*k]}

/* =====================================================================
   THE LAND
   ===================================================================== */
/* the height of the ground, on the map and past its edge (world.js) */
export const H=(x,z)=>groundAt(W,x,z);
export function nrm(x,z){const e=1.6,dx=H(x-e,z)-H(x+e,z),dz=H(x,z-e)-H(x,z+e),l=Math.hypot(dx,2*e,dz);return[dx/l,2*e/l,dz/l]}

/* what the ground is made of: meadow in two colours, fields of flowers, the darker floor of a wood, rock on the slopes, sand along the
   water and under it, snow in winter. FIELDS: the low plants that colour the ground where they stand in numbers (flora.js plants them there) */
export let FIELDS=[],BLOOMS=[];
const SNOW=[.92,.92,.97],BEDC=[.1,.15,.2];
export let CANOPY=[.06,.12,.05];   /* the woods seen from far off, as one tone: what this world's trees have for leaves */
export const colOf=d=>d.col&&!Array.isArray(d.col)?(d.col[W.season]||d.col.all):d.col;
export function fieldMask(f,x,z,e){if(e<1.1)return 0;const B=W.biomeDef;
 return smooth(f.th,f.th+.07,fieldAt(W,x,z,f.k))*smooth(1.1,2.4,e)*(1-.85*smooth(B.woodAt-.02,B.woodAt+.1,woodAt(W,x,z))*Math.min(1,B.cover*1.2))}
/* the meadow: two colours in patches, and over wide stretches a drier, paler ground or a darker, lusher one */
export function meadowAlb(x,z){const g=W.ground,X=x+W.nx,Z=z+W.nz,n1=fbm(X*.11,Z*.11,3),n4=fbm(X*.33+9,Z*.33,2),pv=fbm(X*.0065+11,Z*.0065+3,2);
 const c=mul(mix3(g.grassA,g.grassB,smooth(.36,.64,fbm(X*.017+5,Z*.017,3)+(n4-.5)*.3)),.78+.44*n1),dry=smooth(.52,.7,pv),lush=smooth(.48,.3,pv);
 return[c[0]*(1+.16*dry-.2*lush),c[1]*(1+.04*dry-.06*lush),c[2]*(1-.18*dry-.1*lush)]}
/* snow: all over the land in winter, and all year above the snowline of a mountain, save on the steepest rock. e: how high above the sea,
   sl: how steep, n1 to n4: the grain of the ground there, as groundAlb has it */
function snowOf(e,sl,n1,n2,n3,n4){if(e<=0)return 0;let sn=W.snow?smooth(.28,.5,W.snow*1.15-n4*.5+(n1-.5)*.3)*(1-smooth(.3,.55,sl))*smooth(.25,.9,e):0;
 if(e>W.snowline-40)sn=Math.max(sn,smooth(W.snowline-16,W.snowline+12,e+(n1-.5)*22+(n2-.5)*14)*(1-smooth(.5,.8,sl+(n3-.5)*.1)));return sn}
/* how much snow lies at one place (0 to 1): for the animals that graze there (fauna.js) */
export function snowAt(x,z){const e=H(x,z)-SEA;if(e<=0||!W.snow&&e<W.snowline-40)return 0;const X=x+W.nx,Z=z+W.nz;
 return snowOf(e,1-nrm(x,z)[1],fbm(X*.11,Z*.11,3),vn(X*.035+3,Z*.035),vn(X*.9,Z*.9),fbm(X*.33+9,Z*.33,2))}
export function groundAlb(x,z,h,ny){const g=W.ground,B=W.biomeDef,e=h-SEA,sl=1-ny,X=x+W.nx,Z=z+W.nz,n1=fbm(X*.11,Z*.11,3),n2=vn(X*.035+3,Z*.035),n3=vn(X*.9,Z*.9),n4=fbm(X*.33+9,Z*.33,2);
 const rock=mix3(g.rock,g.rock2,smooth(.3,.7,n2+(n1-.5)*.6));
 let c=meadowAlb(x,z);
 if(e>1.1)for(const f of FIELDS){const m=fieldMask(f,x,z,e);if(m>0)c=mix3(c,f.col,m*f.tint*(.75+.5*n4))}
 /* the flowers that stand in stretches (stand in flora.js: the same sums) are painted one by one only near the eye, and from far off their meadow was plain green: a breath of their colour in the ground, and here and there a touch that has more of it */
 if(e>.9&&BLOOMS.length){const wd=smooth(B.woodAt,B.woodAt+.13,woodAt(W,x,z))*Math.min(1,B.cover),fl=.1+.3*smooth(.5,.8,n3);
  for(const f of BLOOMS){const v=fieldAt(W,x,z,f.k+5),m=f.where==='wood'?wd*smooth(.5,.6,v):f.where==='shore'?(1-smooth(1.6,3.2,e))*smooth(.46,.56,v):smooth(.52,.62,v)*(1-wd);if(m>0)c=mix3(c,f.col,Math.min(1,m*f.amount)*fl)}}
 if(e>0){const wd=smooth(B.woodAt,B.woodAt+.13,woodAt(W,x,z))*Math.min(1,B.cover);
  if(UNDER)c=mix3(c,rock,.7*wd);   /* a reef is rock under its corals */
  else{c=mul(c,1-.32*wd);
   /* past what is painted tree by tree, the woods go on as a tone of the ground */
   const far=smooth(HALF+60,AH-4,Math.max(Math.abs(x),Math.abs(z)));if(far>0&&e>.9)c=mix3(c,CANOPY,far*wd*(1-smooth(W.treeline-12,W.treeline+6,e))*.85)}
  /* above the trees of a mountain the meadow gives way to stone */
  if(e>W.treeline)c=mix3(c,rock,.75*smooth(W.treeline,W.treeline+45,e+(n2-.5)*24))}
 {const band=vn(h*.3+n1*3+W.nx,n2*4),k=1+(band-.5)*.5*smooth(.1,.3,sl);c=mix3(c,[rock[0]*k*(1+(n2-.5)*.24),rock[1]*k,rock[2]*k*(1-(n2-.5)*.3)],smooth(.16,.4,sl+(n3-.5)*.12))}
 c=e>0?mix3(g.sand,c,smooth(.5,2.3,e+(n1-.5)*2)):mix3(g.sand,mix3(g.sand,g.bed||BEDC,.62),smooth(1,20,-e+(n1-.5)*8));
 {const sn=snowOf(e,sl,n1,n2,n3,n4);if(sn>0)c=mix3(c,SNOW,sn*.96)}
 if(e>0){const wet=1-smooth(.05,.8,e);if(wet>0)c=mix3(c,[c[0]*.55,c[1]*.57,c[2]*.64],wet)}
 return c}

const COMMON=commonGLSL(WS,HN);
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:false,alpha:false,powerPreference:'high-performance'});
renderer.outputColorSpace=THREE.LinearSRGBColorSpace;renderer.autoClear=false;renderer.sortObjects=true;
export const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(50,1,.3,16000);
export const hang=(mesh,order)=>{mesh.renderOrder=order;mesh.frustumCulled=false;scene.add(mesh);return mesh};
export {COMMON};

/* the height of the ground as a texture for the brush: the water's edge and the surf follow it */
const h16=new Uint16Array(HN*HN),texH=new THREE.DataTexture(h16,HN,HN,THREE.RedFormat,THREE.HalfFloatType);texH.magFilter=texH.minFilter=THREE.LinearFilter;U.tH.value=texH;
function uploadHeights(){const h=W.h;for(let i=0;i<h16.length;i++)h16[i]=THREE.DataUtils.toHalfFloat(h[i]);texH.needsUpdate=true}

/* under the strokes: the ground as flat tone, so no gap between strokes is ever bare. Round the map it goes on over the sea bed, in rings further and further out */
const RIM=[];{let d=0,st=6;while(d<180){d+=6;RIM.push(d)}while(d<1150){st*=1.12;d+=st;RIM.push(Math.round(d))}}   /* fine where the land may be painted on (to 180), then wider and wider */
const EDGE=RIM.length,TG=HN+2*EDGE,gridAt=i=>i<EDGE?-HALF-RIM[EDGE-1-i]:i>=EDGE+HN?HALF+RIM[i-EDGE-HN]:(i-EDGE)*WS/(HN-1)-HALF;
const terPos=new Float32Array(TG*TG*3),terCol=new Float32Array(TG*TG*3),terGeo=new THREE.BufferGeometry();
{const idx=new Uint32Array((TG-1)*(TG-1)*6);let q=0;for(let j=0;j<TG-1;j++)for(let i=0;i<TG-1;i++){const a=j*TG+i;idx[q++]=a;idx[q++]=a+TG;idx[q++]=a+1;idx[q++]=a+1;idx[q++]=a+TG;idx[q++]=a+TG+1}
 terGeo.setAttribute('position',new THREE.BufferAttribute(terPos,3));terGeo.setAttribute('color',new THREE.BufferAttribute(terCol,3));terGeo.setIndex(new THREE.BufferAttribute(idx,1));
 hang(new THREE.Mesh(terGeo,plainMat(COMMON,
  /* centroid: the colour is read inside the triangle. Read at the middle of the pixel it is carried on past the edge of a triangle that covers
     only a corner of it: far ground seen flat is all slivers, and past a sliver that has one corner in the sun and one in the shade the colour
     came out negative (to -1.6), or far too bright */
  `in vec3 color;centroid out vec3 vC;out vec3 vW;void main(){vC=color;vec3 p=position;vW=p;p.y=uSea+(p.y-uSea)*uMirror;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  `centroid in vec3 vC;in vec3 vW;void main(){if(uMirror<0.&&vW.y<uSea)discard;vec3 c=max(vC,0.)*(.82+.36*texture(tNoise,vW.xz*.021).r);
   c=hazed(clouded(c,vW.xz),vW);
   float w=smoothstep(0.,.25,uWash*1.25-texture(tNoise,vW.xz*.0031).g);oCol=vec4(wash(c,w),1.);}`,{polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:2})),3)}
function paintTerrain(){
 for(let j=0;j<TG;j++)for(let i=0;i<TG;i++){const o=(j*TG+i)*3,x=gridAt(i),z=gridAt(j),h=H(x,z),n=nrm(x,z),a=groundAlb(x,z,h,n[1]),out=Math.max(Math.abs(x),Math.abs(z))-HALF;
  const c=lit(a,n,out>0?(out<200&&h>SEA?sunVis(x,h+.4,z):1):shadeAt(x,z),h,.92);
  terPos[o]=x;terPos[o+1]=h;terPos[o+2]=z;terCol[o]=c[0];terCol[o+1]=c[1];terCol[o+2]=c[2]}
 terGeo.attributes.position.needsUpdate=true;terGeo.attributes.color.needsUpdate=true}

/* Three sizes of stroke. The broad ones cover the whole world in one layer. The middle ones belong to a region
   and are painted as the regions come into use; the fine ones only where the eye is close. */
const GLV=[{n:6,len:[9,16],wk:[.3,.45],dry:.25,v:.14,lift:.3},{n:14,len:[3.2,6.5],wk:[.22,.4],dry:.5,v:.22,lift:.2},{n:24,len:[1.2,2.6],wk:[.24,.42],dry:.6,v:.28,lift:.14}];
const N0=GLV[0].n**2,N1=GLV[1].n**2,N2=GLV[2].n**2,G0=layer(NR*N0);G0.n=NR*N0;
const groundMat=[strokeMat(COMMON,['WORLD'],{blend:true,minPx:2}),
 strokeMat(COMMON,['WORLD','LOD'],{blend:true,minPx:2,uniforms:{uLod:{value:new THREE.Vector2(100,135)}}}),
 strokeMat(COMMON,['WORLD','LOD'],{blend:true,minPx:2,uniforms:{uLod:{value:new THREE.Vector2(46,62)}}})];
const g0M=hang(strokeMesh(G0,groundMat[0],4),4);hang(strokeMesh(layer(1),groundMat[1],4),4.1);   /* empty: it has the brush of the finer ground built in the first frame (flora.js) */
/* the regions: those of the map, and a rim round it (rim) that is painted only in a world whose land goes on past the map (off: not in this one) */
export const reg=[];for(let k=0;k<NR;k++){const cx=(k%RG+.5)*RS-AH,cz=((k/RG|0)+.5)*RS-AH;reg.push({k,cx,cz,cy:0,rad:44,lo:0,hi:0,d:0,l1:null,l2:null,pl:null,work:null,land:false,rim:Math.abs(cx)>HALF||Math.abs(cz)>HALF,off:false})}
function coprime(n){let s=Math.round(n*.618);const g=(a,b)=>b?g(b,a%b):a;while(g(s,n)!==1)s++;return s}
/* which way the sand of the sea bed runs: in long ripples that wander, one way over a wide stretch */
const bedRun=(x,z)=>vn((x+W.nx)*.012,(z+W.nz)*.012)*TAU;
function buildGround(k,lv,L,base,early,time){
 const g=GLV[lv],N=g.n*g.n,R=mkRng(k*131+lv*7+W.seed*3),rr=(a,b)=>a+(b-a)*R(),x0=(k%RG)*RS-AH,z0=(k/RG|0)*RS-AH,cs=RS/g.n,step=coprime(N);
 const sa=Math.random()*TAU,sx=Math.cos(sa),sz=Math.sin(sa);
 for(let q=0;q<N;q++){const idx=(q*step)%N,x=x0+((idx%g.n)+R())*cs,z=z0+((idx/g.n|0)+R())*cs,len=rr(g.len[0],g.len[1]),wk=rr(g.wk[0],g.wk[1]),h=H(x,z),n=nrm(x,z),e=h-SEA,steep=1-n[1];
  /* rock runs down the fall line, sand runs along the water, the rest goes every way */
  let dx=n[0],dz=n[2];const gl=Math.hypot(dx,dz)||1;dx/=gl;dz/=gl;
  const bed=e<-1.1,run=bed?bedRun(x,z):0,ang=bed&&steep<.3?run+(R()-.5)*.8:Math.atan2(dz,dx)+(steep>.2?(R()-.5)*.6:Math.abs(e)<3?Math.PI/2+(R()-.5)*.3:steep>.08?Math.PI/2+(R()-.5)*1.1:(R()-.5)*TAU);dx=Math.cos(ang);dz=Math.sin(ang);
  const hl=len/2,bow=(R()-.5)*len*.16,lift=g.lift+len*.012,v1=(1+(R()-.5)*g.v)*(bed?1+.13*Math.sin((z*Math.cos(run)-x*Math.sin(run))*.9+n[0]*9):1),v2=1+(R()-.5)*g.v*1.8,t1=(R()-.5)*g.v*.6,kk=lv?rr(.9,1.12):1;
  const al=groundAlb(x,z,h,n[1]),c=lit(al,n,shadeAt(x,z),h,kk);
  const ax=x-dx*hl,az=z-dz*hl,bx=x+dx*hl,bz=z+dz*hl,mx=x-dz*bow,mz=z+dx*bow;
  L.n=base+q;const i=put(L,ax,H(ax,az)+lift,az,mx,H(mx,mz)+lift,mz,bx,H(bx,bz)+lift,bz,len*wk,[c[0]*v1*(1+t1),c[1]*v1,c[2]*v1*(1-t1)],[c[0]*v2*(1+t1),c[1]*v2,c[2]*v2*(1-t1)],0,
   early?T0+(lv?2.6:1.1)+Math.random()*2.6:time+((x-x0)*sx+(z-z0)*sz+42)/84*3.2+Math.random()*.8,g.dry,1,R());
  lie(L,i,n)}
 L.n=base+N}
function fineLayer(r,lv,time){const L=layer(lv===1?N1:N2);buildGround(r.k,lv,L,0,time-T0<7,time);return{L,M:hang(strokeMesh(L,groundMat[lv],4),4+lv*.1)}}
function regionShape(r){let lo=1e9,hi=-1e9;
 for(let j=0;j<=12;j++)for(let i=0;i<=12;i++){const h=H(r.cx+(i/12-.5)*RS,r.cz+(j/12-.5)*RS);if(h<lo)lo=h;if(h>hi)hi=h}
 r.lo=lo;r.hi=hi;r.cy=(Math.max(lo,SEA-4)+hi)/2+6;r.rad=RS*.72+(hi-Math.max(lo,SEA-4))/2+14;r.land=hi>SEA+.3}

/* =====================================================================
   THE SKY
   Long strokes on a dome, swept round the sun; repainted by the brush for as long as one watches.
   ===================================================================== */
const SKY=layer(5600),FARL=layer(700),SKYN=3600;
function skyStroke(i){const R=mkRng(i*7919+11),y=-.02+Math.pow(R(),1.55)*1.0,az=R()*TAU,c=Math.sqrt(Math.max(1-y*y,0)),d=[Math.sin(az)*c,y,-Math.cos(az)*c];
 const sd=Math.max(dot(d,SUN),0),flat=norm(cross(d,[0,1,0])),v=cross(flat,d),ring=norm(cross(d,SUN)),k=Math.pow(sd,2.5)*.8,th=2*Math.atan2(dot(ring,v),dot(ring,flat)),f=.5*Math.atan2(k*Math.sin(th),1-k+k*Math.cos(th));   /* halfway from level to round the sun, as lines without a direction */
 let t=add(mul(flat,Math.cos(f)),mul(v,Math.sin(f)));
 const up=norm(cross(t,d)),j=(R()-.5)*(.25+.5*y);t=norm(add(mul(t,Math.cos(j)),mul(up,Math.sin(j))));
 const len=(.07+.13*R())*(.7+1.1*Math.max(y,0))*(1-.45*Math.pow(sd,6)),w=len*lerp(.2,.34,R()),bow=(R()-.5)*len*.3,p0=norm(mad(d,t,-len/2)),pm=norm(mad(d,up,bow)),p2=norm(mad(d,t,len/2));
 SKY.n=i;put(SKY,p0[0],p0[1],p0[2],pm[0],pm[1],pm[2],p2[0],p2[1],p2[2],w,[0,0,0],[0,0,0],0,.5+(1-y)*1.6+R()*1.6,lerp(.25,.6,R()),1,R())}
/* a place in the sky: so far round (az), so high (y: the sine of it) */
const skyAt=(az,y)=>{const c=Math.sqrt(Math.max(1-y*y,0));return[Math.sin(az)*c,y,-Math.cos(az)*c]};
/* THE MOON, in one of its shapes. Its lit side faces the sun, which is under the horizon: down and to one side (tilt). A full moon and a waxing one are a disc of dabs
   as the sun is, and the waxing one has a stroke of the sky's own colour laid over its dark rim; a half moon and a thin one are strokes that run from horn to horn
   and are pointed at both ends, as a sickle is. x: toward the sun, y: across, in parts of its radius */
function paintMoon(R,e1,e2){const m=W.sky.moon,r=.03,f=m.lit,bx=Math.sin(m.tilt),by=-Math.cos(m.tilt),P=(x,y)=>norm(add(SUN,add(mul(e1,(bx*x-by*y)*r),mul(e2,(by*x+bx*y)*r))));
 const arc=(cx,w,c1,c2,own,birth)=>{const a=P(0,-1.04),b=P(cx,0),c=P(0,1.04),i=put(SKY,a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2],w*r,c1,c2,2,birth,.12,1,R());more(SKY,i,0,0,0,own)};
 if(f>.6){for(let i=0;i<5;i++){const a=R()*TAU,q=i?.4:0,k=i?.52:1.08,d=P(Math.cos(a)*q,Math.sin(a)*q),t=norm(add(mul(e1,Math.cos(a*3)),mul(e2,Math.sin(a*3)))),p0=norm(mad(d,t,-r*k)),p2=norm(mad(d,t,r*k));
   /* one round dab, and on it a few smaller ones a shade darker: its seas */
   put(SKY,p0[0],p0[1],p0[2],d[0],d[1],d[2],p2[0],p2[1],p2[2],r*k*2,i?mul(LIGHT.disc[0],.86):LIGHT.disc[0],i?mul(LIGHT.disc[0],.94):LIGHT.disc[1],3,3.2+i*.12,.15,i?.6:1,R())}
  if(f<.95)arc(-.9,.74,Z3,Z3,0,4.4)}   /* the dark rim: painted, and painted again, in the colour the sky has there */
 else{const n=f<.3?2:3;for(let j=0;j<n;j++)arc(lerp(1-2*f,1,(j+.5)/n)*(j===n-1?.97:1),2*f/n*1.7+.1,LIGHT.disc[j%2],LIGHT.disc[1],1,3.2+j*.3)}}
/* THE STARS: soft round lights, each of its own size and brightness, most of them faint. They do not sparkle: a star is a mark that stays as it was painted. A third of
   them stand along one slanting band across the sky, with a breath of light under them, as the Milky Way does. They pale toward the rim of the sky and round the moon, and a
   cloud that drifts before one hides it (the brush). Their colour is the moon's, a little warmer or cooler from one to the next */
function paintStars(){const n=Math.round(1500*W.sky.stars),R=mkRng(W.seed*31+7),c0=LIGHT.disc[0],pole=norm([R()-.5,.3+R()*.45,R()-.5]),ax=norm(cross(pole,[0,1,0])),ay=cross(pole,ax);
 const lost=d=>smooth(.012,.2,d[1])*(1-.92*Math.pow(Math.max(dot(d,SUN),0),9));
 for(let i=0;i<26;i++){const a=i/26*TAU+R()*.2,d=norm(add(add(mul(ax,Math.cos(a)),mul(ay,Math.sin(a))),mul(pole,(R()-.5)*.1))),k=lost(d);if(k<.05)continue;
  const t=norm(add(mul(ax,-Math.sin(a)),mul(ay,Math.cos(a)))),len=.2+.12*R(),p0=norm(mad(d,t,-len)),p2=norm(mad(d,t,len)),c=mul(c0,.06*(.7+.6*R()));
  const j=put(SKY,p0[0],p0[1],p0[2],d[0],d[1],d[2],p2[0],p2[1],p2[2],.11+.07*R(),c,c,4,2.5+R()*3,.5,k*.9,R());more(SKY,j,0,0,0,1)}
 for(let i=0;i<n;i++){let d;if(i%3===0){const a=R()*TAU,off=(R()+R()+R()-1.5)*.17;d=norm(add(add(mul(ax,Math.cos(a)),mul(ay,Math.sin(a))),mul(pole,off)))}else d=skyAt(R()*TAU,R());
  const b=Math.pow(R(),4.5),w=.0056+.0064*b+.0016*R(),hue=R(),k=lost(d),t=norm(cross(d,[.3,.9,.2])),p0=norm(mad(d,t,-w/2)),p2=norm(mad(d,t,w/2)),birth=3+R()*6,seed=R();if(k<.04)continue;
  const c=mulc(mul(c0,.2+.8*b),hue<.2?[1.12,.94,.74]:hue>.75?[.84,.94,1.12]:[1,1,1]);
  const j=put(SKY,p0[0],p0[1],p0[2],d[0],d[1],d[2],p2[0],p2[1],p2[2],w,c,c,5,birth,.5,k,seed);more(SKY,j,0,0,0,1)}}
/* RAIN THAT FALLS FAR OFF: under the bank a few veils hang from the cloud to the horizon, each a handful of long soft strokes that lean one way, in the colour of the
   cloud's foot thinned with that of the low sky. They are drawn from the cloud downward, and then stay */
function paintRain(){const b=W.sky.bank,R=mkRng(W.seed*53+11),K=LIGHT.sky,n=2+Math.round(W.sky.rain*3),lean=(R()<.5?-1:1)*lerp(.25,.7,R());
 for(let q=0;q<n;q++){const az=b.az+((q+.5)/n-.5)*b.wide*1.5+(R()-.5)*.15,wide=lerp(.07,.17,R()),top=lerp(.11,.21,R()),m=6+Math.floor(R()*6),side=Math.pow(.5+.5*Math.cos(az-SUNAZ),1.6),low=mix3(K[0],K[1],side);
  for(let i=0;i<m;i++){const a=az+((i+R())/m-.5)*wide,y1=top*lerp(.75,1.1,R()),y0=-.014,p0=skyAt(a+lean*y1,y1),p2=skyAt(a,y0),pm=skyAt(a+lean*y1*lerp(.3,.5,R()),(y0+y1)/2);
   const c=mul(mix3(mul(K[5],.7),low,lerp(.25,.5,R())),lerp(.9,1.1,R()));put(SKY,p0[0],p0[1],p0[2],pm[0],pm[1],pm[2],p2[0],p2[1],p2[2],lerp(.018,.04,R())*(wide/.1),c,mul(c,1.08),4,4+R()*5,.4,lerp(.4,.7,R()),R())}}}
function paintSky(){for(let i=0;i<SKYN;i++)skyStroke(i);
 /* the disc of the sun, the last strokes of the layer: smaller the higher it stands. Behind a closed sky it has none: there it is a brightness in the cloud. At night it
    is the moon, and the stars are out; rain hangs under its bank */
 const R=mkRng(13),ds=lerp(1.15,.7,smooth(10,36,SUNEL)),e1=norm(cross(SUN,[0,1,0])),e2=cross(e1,SUN),sk=W.sky||{};SKY.n=SKYN;
 if(UNDER);else if(sk.moon){paintMoon(R,e1,e2);paintStars()}
 else if(W.light.cloud>-.21)for(let i=0;i<7;i++){const a=R()*TAU,r=i?.012*ds:0,d=norm(add(SUN,add(mul(e1,Math.cos(a)*r),mul(e2,Math.sin(a)*r)))),t=norm(add(mul(e1,Math.cos(a*3)),mul(e2,Math.sin(a*3)))),p0=norm(mad(d,t,-.02*ds)),p2=norm(mad(d,t,.02*ds));
  put(SKY,p0[0],p0[1],p0[2],d[0],d[1],d[2],p2[0],p2[1],p2[2],.034*ds,LIGHT.disc[0],LIGHT.disc[1],3,3.2+i*.12,.2,1,R())}
 if(!UNDER&&sk.rain&&sk.bank)paintRain();
 skyM.sync()}
hang(new THREE.Mesh(new THREE.SphereGeometry(6000,48,24),plainMat(COMMON,
 `out vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);}`,
 `in vec3 vD;void main(){vec3 d=normalize(vD);d.y*=uMirror;vec3 c=skyCol(d,uTime);
  float w=smoothstep(0.,.25,uWash*1.25-textureLod(tNoise,d.xz*.3+d.y*.2,0.).g);oCol=vec4(wash(c,w),1.);}`,{depthTest:false,depthWrite:false})),0);
const skyM=hang(strokeMesh(SKY,strokeMat(COMMON,['SKY'],{blend:true,depthTest:false,minPx:3}),6),1);
const farM=hang(strokeMesh(FARL,strokeMat(COMMON,['WORLD','FAR'],{blend:true,depthTest:false,minPx:3}),4),2);
/* far ranges: rows of broad strokes that run along the skyline, the crest first and the foot in the haze last, hardly more than a
   breath of colour. Each world has its own, some none at all. Where a world has real mountains round it (W.peaks) those stand there instead. */
function paintFar(){const R=mkRng(W.seed*17+3),rr=(a,b)=>a+(b-a)*R();FARL.n=0;if(W.peaks){paintPeaks(FARL,W);farM.sync();return}
 for(let q=0;q<W.far;q++){const g={az:SUNAZ+rr(-3.1,3.1),wd:rr(.3,.9),d:rr(1700,3200),h:rr(90,220)*W.farH},n=Math.max(5,Math.round(g.wd*24));
  const hf=f=>f<=0||f>=1?0:g.h*Math.pow(Math.sin(Math.PI*f),.7)*(.45+.8*fbm((g.az+(f-.5)*g.wd)*9+g.d,3,3));
  let da=SUNAZ-g.az;da-=Math.round(da/TAU)*TAU;const sg=da<0?1:-1;
  for(const lv of[.9,.62,.34,.1])for(let i=0;i<n;i++){const f0=(i+R()*.7-.4)/n,f1=f0+rr(1.3,2.1)/n,fm=(f0+f1)/2,h0=hf(f0),h1=hf(f1),hm=hf(fm);if(hm<6)continue;
   const P=(f,y)=>{const az=g.az+(f-.5)*g.wd;return[Math.sin(az)*g.d,SEA-3+y,-Math.cos(az)*g.d]},k=lv>.2?lv:lv*.3,a=P(f0,h0*k),m=P(fm,hm*k+(lv>.2?hm*.04*(R()-.5):0)),b=P(f1,h1*k);
   const sunny=clamp(.5+sg*(h1-h0)/(g.h*.5),0,1),k1=(.82+.2*lv)*(1+(R()-.5)*.12),k2=(.82+.2*lv)*(1+(R()-.5)*.2),c=mix3(LIGHT.far[0],LIGHT.far[1],sunny*.6);
   const i0=put(FARL,a[0],a[1],a[2],m[0],m[1],m[2],b[0],b[1],b[2],hm*.4+g.h*.07,mul(c,k1),mul(c,k2),0,1.6+R()*2,.4,1,R());more(FARL,i0,0,0,.8+.1*R(),0)}}
 farM.sync()}

/* =====================================================================
   THE WATER
   The sea is a sheet that takes the mirror image; flecks lie on it in four rings of growing size that repeat
   round the eye, each fleck with a piece of the mirror image of its own.
   ===================================================================== */
const seaM=hang(new THREE.Mesh(new THREE.PlaneGeometry(30000,30000).rotateX(-Math.PI/2),(()=>{const m=plainMat(COMMON,
 `out vec3 vW;void main(){vW=vec3(position.x,uSea,position.z);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
 `uniform sampler2D tRefl;in vec3 vW;void main(){vec2 s=gl_FragCoord.xy/uRes;vec3 vd=normalize(vW-cameraPosition);
  float depth=uSea-groundH(vW.xz);vec4 nz=texture(tNoise,vW.xz*.013+vec2(uTime*.003,0.));
  float F=mix(.34,1.,pow(1.-clamp(-vd.y,0.,1.),4.))*(1.-.45*shoal(depth));   /* over the shallows the eye sees through to the sand */
  vec3 c=mix(waterBody(depth)*.7,textureLod(tRefl,s,3.).rgb,F)*.94;float a=1.-(1.-F)*exp(-max(depth,0.)*mix(.21,.11,shoal(depth)))*.92;
  /* surf: broken touches of pale paint where the water thins out, sliding in and out with a slow swell */
  vec4 nf=texture(tNoise,vW.xz*.06+vec2(uTime*.002,0.));
  float lap=.5+.5*sin(uTime*.45+vW.x*.21+vW.z*.17+nz.r*5.),reach=.1+.22*lap+(nz.g-.5)*.3;
  float foam=smoothstep(reach+.2,reach-.05,depth)*smoothstep(.44,.64,nf.r*.65+nf.b*.35);
  float ic=iceAt(vW.xz,depth);foam*=1.-ic;
  c=mix(c,uPale*(.85+.3*nf.g),foam*.5);a=max(a,foam*.6);
  /* a frozen lake: the ice over all of it, nothing of the mirror */
  c=mix(c,iceCol(vW.xz)*(.96+.08*nz.b),ic);a=mix(a,1.,ic);
  /* the water's edge follows the height of the ground and runs out softly, so it never shows where two surfaces cut each other */
  a*=smoothstep(0.,.1,depth);
  c=hazed(c,vW);float w=smoothstep(0.,.25,uWash*1.25-texture(tNoise,vW.xz*.0031).g);oCol=vec4(wash(c,w)*a,a);}`,
 {depthWrite:false});m.blending=THREE.CustomBlending;m.blendSrc=THREE.OneFactor;m.blendDst=THREE.OneMinusSrcAlphaFactor;m.blendSrcAlpha=THREE.OneFactor;m.blendDstAlpha=THREE.OneMinusSrcAlphaFactor;return m})()),5);
const WATER=layer(14000);
{const R=mkRng(5),rr=(a,b)=>a+(b-a)*R();
 for(const[T,near,far,n,l0,l1]of[[100,.01,48,4000,1.2,3.4],[400,36,190,4200,4.5,13],[1600,150,760,3200,17,50],[6400,600,3050,2400,70,200]])for(let i=0;i<n;i++){
  const len=rr(l0,l1),o=put(WATER,(R()-.5)*T,(R()-.5)*T,len,(R()-.5)*.1,(R()-.5)*.22,0,T,near,far,len*rr(.09,.2),[0,0,0],[0,0,0],R()<.7?2:0,3.4+R()*3.2,rr(.3,.7),1,R());
  WATER.a[o+4]=(R()-.5)*.1;WATER.a[o+5]=(R()-.5)*.22;WATER.a[o+8]=T;WATER.a[o+9]=near;WATER.a[o+10]=far}}
const waterM=hang(strokeMesh(WATER,strokeMat(COMMON,['WATER'],{blend:true,minPx:2}),4),6);

/* FALLING SNOW: flakes in two boxes that repeat round the eye, the near ones small and few, the further ones larger and soft. Each is a touch of pale paint that falls
   slowly and sways (the brush moves them: SNOW); a world's sky says how many of them fall */
const FLAKES=layer(12600);
{const R=mkRng(9),rr=(a,b)=>a+(b-a)*R();
 for(const[T,near,far,n,w0,w1]of[[70,5,27,4500,.12,.2],[230,21,90,8000,.3,.5]])for(let i=0;i<n;i++){
  const o=put(FLAKES,(R()-.5)*T,(R()-.5)*T,(R()-.5)*T,0,0,0,T,near,far,rr(w0,w1),[1,1,1],[1,1,1],5,0,.5,rr(.4,.8),R()),a=FLAKES.a;
  a[o+4]=rr(.1,.45);a[o+5]=R()*TAU;a[o+6]=rr(.45,.95);a[o+8]=T;a[o+9]=near;a[o+10]=far}}
const snowM=hang(strokeMesh(FLAKES,strokeMat(COMMON,['SNOW'],{blend:true,minPx:3}),1),8.6);snowM.visible=false;

/* =====================================================================
   THE EASEL
   The picture is painted into a buffer, the mirror image into a smaller one, and the last pass puts it on canvas.
   ===================================================================== */
const rtOpt={type:THREE.HalfFloatType,samples:4,depthBuffer:true,magFilter:THREE.LinearFilter,minFilter:THREE.LinearMipmapLinearFilter,generateMipmaps:true};
const picture=new THREE.WebGLRenderTarget(4,4,rtOpt),mirror=new THREE.WebGLRenderTarget(4,4,rtOpt);U.tRefl.value=mirror.texture;
const postScene=new THREE.Scene(),postCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),uVeil={value:0};
postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,uniforms:{tPic:{value:picture.texture},uRes:U.uRes,uExpo:U.uExpo,uGlow:U.uGlow,uVeil},depthTest:false,depthWrite:false,
 vertexShader:`void main(){gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:/* glsl */`layout(location=0) out highp vec4 oCol;uniform sampler2D tPic;uniform vec2 uRes;uniform float uExpo,uGlow,uVeil;
 /* a picture, and the light that spreads a little in its varnish: the brightest paint glows into what is next to it */
 vec3 look(sampler2D t,vec2 uv){vec3 g=(textureLod(t,uv,3.).rgb+textureLod(t,uv,4.).rgb+textureLod(t,uv,5.).rgb+textureLod(t,uv,6.5).rgb)*.25;return textureLod(t,uv,0.).rgb+max(g-.42,0.)*uGlow;}
 void main(){vec2 q=gl_FragCoord.xy,uv=q/uRes;
  vec3 c=look(tPic,uv)*uExpo;
  /* roll the brightest paint off without bleaching it: the curve works on the strongest channel and the hue is kept */
  float m=max(max(c.r,c.g),max(c.b,1e-4)),tm=m*(2.51*m+.03)/(m*(2.43*m+.59)+.14);
  c=mix(c/m*tm,vec3(tm),smoothstep(1.2,5.,m)*.55);
  vec2 d=uv-.5;c*=1.-.3*pow(dot(d,d)*2.,1.4);
  /* the veil: the bare canvas, which one world goes back to before the next is painted */
  c=mix(c,vec3(.21,.165,.115)*.8,uVeil);
  /* a nudge of half a level, another for every pixel and the same in every frame, breaks up the steps of 256 levels in smooth dark water */
  float dz=fract(52.9829189*fract(dot(q,vec2(.06711056,.00583715))))-.5;
  oCol=vec4(pow(clamp(c,0.,1.),vec3(1./2.2))+dz/255.,1.);}`})));

/* the picture at the screen's own size, up to that of a 1920x1080 screen (on a larger one it is stretched a little); it was held to 1.5 megapixels
   until 2026-12-15, 85% of such a screen */
const size=new THREE.Vector2(),PIXELS=2.1e6;let quality=1;
/* a phone has three pixels where the picture has one and a half: every pixel of the picture is seen there, and the strokes are painted so that it can be (FINE).
   STRETCH: how many times as wide as its own a pixel of the picture may stand on the screen before that is done. A 1920x1080 screen has 1 */
const STRETCH=1.4;
export function resize(){const iw=Math.max(320,innerWidth),ih=Math.max(240,innerHeight),dpr=Math.min(devicePixelRatio||1,1.5),k=Math.min(1,Math.sqrt(PIXELS/(iw*ih*dpr*dpr)))*quality;fine(devicePixelRatio*quality>dpr*k*STRETCH);renderer.setPixelRatio(dpr*k);renderer.setSize(iw,ih,false);
 renderer.getDrawingBufferSize(size);picture.setSize(size.x,size.y);mirror.setSize(Math.round(size.x/2.5),Math.round(size.y/2.5));camera.aspect=iw/ih;camera.updateProjectionMatrix()}
export function setQuality(q){quality=q;resize()}
export function setVeil(v){uVeil.value=v}

/* what flora.js and fauna.js hang on the easel: plants(r, early) paints a region's trees and their shadows, a piece at a time, and gives its meshes,
   herbs(t, level, early) the low growth of a tile of land or sea floor, a piece at a time, step(dt, time, view) moves and draws the animals, world() is told of a new world, mirror(on) of the mirror pass */
export const hooks={plants:null,herbs:null,step:null,world:null,mirror:null};
/* fewer strokes on far plants: from near to far (x to y, in units as the eye's own lens sees them) the share of its strokes a plant keeps goes
   from all to least (z), and the strokes it keeps grow broader by up to w. The brush (RANK) fades each stroke by this; a region draws only the
   strokes its nearest plant still keeps (its ranks are sorted) */
export const RANKD=new THREE.Vector4(40,200,1/3,.5);
/* under water the water hides what is far, and a coral is a metre high: there the strokes go sooner */
const rankIn=under=>{if(under){RANKD.set(14,90,.2,.7);RANKL.set(4,42,.2,3)}else{RANKD.set(40,200,1/3,.5);RANKL.set(5,70,.25,2.6)}};
export const keepAt=(d,K=RANKD)=>1-(1-K.z)*smooth(K.x,K.y,d);
function ranked(p,zf){const rk=p.rk,b=p.box;
 /* the nearest the middle of one of the region's strokes can be: on the map, so never more than it is */
 const dx=Math.max(0,b[0]-cam.x,cam.x-b[1]),dz=Math.max(0,b[2]-cam.z,cam.z-b[3]),k=keepAt((p.d=Math.hypot(dx,dz))*zf);let lo=0,hi=rk.length;
 while(lo<hi){const m=(lo+hi)>>1;if(rk[m]<k)lo=m+1;else hi=m}p.M.geometry.instanceCount=lo}
/* is any of it in the picture (a piece of a region under water; on land a region goes by its ball, seen) */
const pieceSeen=p=>{const b=p.box;bx.min.set(b[0],b[4],b[2]);bx.max.set(b[1],b[5],b[3]);return frustum.intersectsBox(bx)};
const LOWREACH=86,lowAll=()=>UNDER?LOWREACH*.75:LOWREACH;   /* how far the low growth shows with the eye's own lens: less far under water */
const frustum=new THREE.Frustum(),pm=new THREE.Matrix4(),sph=new THREE.Sphere();
/* THE LOW GROWTH (herbs.js, under water seabed.js) is painted in tiles, at two levels: 0, a quarter of a region, from here to LOWREACH; 1, its fine touches, in
   tiles a third as wide, painted only where the lens is near (NEARLOW, in units as the eye's own lens sees them) and let go when it has left. RANKL is for it what
   RANKD is for the trees. Through a long lens it shows further off, as far as a herd may be looked at (LOWLOD): it comes in there as slowly as the
   lens draws in. A tile is painted a piece at a time (WORKLOW ms a frame), so that a rich one never holds up a frame */
export const RANKL=new THREE.Vector4(5,70,.25,2.6),LOWLOD=new THREE.Vector2(LOWREACH*.6,LOWREACH*.95);
/* is a tile of fine touches (k: its level) near enough to be painted, at d through the lens zf. Level 2 is the ground close to the eye (sward.js; not under water): it shows to 30, and through a long lens no further than its REACH */
const nearBy=(k,d,zf,far=1)=>k<2?d*zf<NEARLOW*far:!UNDER&&d*zf<NEARBED*far&&d<lowFar*.7*far;
/* the ground close to the eye is painted before it comes into the picture: what lies beside the picture too, as far as some 75 degrees from where the eye looks, or the grass would be seen to grow along its edge as the head turns */
const beside=t=>{const x=t.cx-cam.x,z=t.cz-cam.z;return x*cF[0]+z*cF[2]>.26*Math.hypot(x,z)-t.half*1.5};
const NEARLOW=17,NEARBED=31,WORKLOW=4,FULL=Math.tan(25*Math.PI/180)/Math.tan(26*Math.PI/180);let lowFar=LOWREACH;
const tile=(cx,cz,half,k)=>({cx,cz,half,k,lo:0,hi:-1e9,d:1e9,o:null,work:null,sub:k?[]:[1,2].flatMap(l=>[-1,0,1].flatMap(b=>[-1,0,1].map(a=>tile(cx+a*half*2/3,cz+b*half*2/3,half/3,l))))});
/* k by k tiles to a region: 2 on land; 4 under water, where a meadow of sea grass has many strokes and most of them are soon too far to show */
const tilesOf=(r,k)=>Array.from({length:k*k},(_,i)=>tile(r.cx+((i%k+.5)/k-.5)*RS,r.cz+(((i/k|0)+.5)/k-.5)*RS,RS/k/2,0));
for(const r of reg)r.tiles=tilesOf(r,2);
export function dropTile(t){if(t.o&&t.o.M){scene.remove(t.o.M);t.o.M.geometry.dispose()}t.o=t.work=null;for(const s of t.sub)dropTile(s)}
/* how near the nearest of a tile can be: a clump stands a little over its edge, a reed some metres over its ground. Never more than it is, or a stroke would pop: once it is painted it is
   measured from the middles of its strokes (box, flora.js) */
function tileDist(t,whole){const b=!whole&&t.o&&t.o.box;if(b)return Math.hypot(Math.max(0,b[0]-cam.x,cam.x-b[1]),Math.max(0,b[2]-cam.y,cam.y-b[3]),Math.max(0,b[4]-cam.z,cam.z-b[5]));
 return Math.hypot(Math.max(0,Math.abs(cam.x-t.cx)-t.half-2),Math.max(0,Math.abs(cam.z-t.cz)-t.half-2),Math.max(0,cam.y-t.hi-3))}
const bx=new THREE.Box3();
function tileSeen(t){const b=t.o&&t.o.box;if(b){bx.min.set(b[0]-.7,b[2]-.7,b[4]-.7);bx.max.set(b[1]+.7,b[3]+.7,b[5]+.7)}else{bx.min.set(t.cx-t.half-1,t.lo-.5,t.cz-t.half-1);bx.max.set(t.cx+t.half+1,t.hi+3,t.cz+t.half+1)}return frustum.intersectsBox(bx)}
function tileShape(t){t.lo=1e9;t.hi=-1e9;for(let j=0;j<=6;j++)for(let i=0;i<=6;i++){const h=H(t.cx+(i/3-1)*t.half,t.cz+(j/3-1)*t.half);if(h<t.lo)t.lo=h;if(h>t.hi)t.hi=h}for(const s of t.sub){s.lo=t.lo;s.hi=t.hi}}
/* what is still to be painted of a tile, for the nearest of which is painted first: calls owe(tile, how soon) */
function tileOwes(t,zf,owe){if(t.hi<-1e8)tileShape(t);if(t.hi<SEA-.4)return;const d=t.d=tileDist(t,true);
 if(!t.o){if(d<lowAll()*1.46||d<lowFar*1.46&&tileSeen(t))owe(t,d+15);return}
 if(d*zf<NEARBED)for(const s of t.sub)if(!s.o&&nearBy(s.k,s.d=tileDist(s,true),zf)){if(tileSeen(s))owe(s,s.d-28+s.k*8);else if(s.k>1&&beside(s))owe(s,s.d+8)}}
/* paint on it for a while; true when it is done */
function paintTile(t,early){if(!t.work)t.work=hooks.herbs(t,t.k,early);const t1=performance.now()+WORKLOW;
 try{do{const g=t.work.next();if(g.done){t.o=g.value||{M:null};t.work=null;return true}}while(performance.now()<t1);return false}
 catch(e){console.error(e);t.o={M:null};t.work=null;return true}}   /* a tile that fails stays bare; the rest goes on */
/* and on the plants of a region, the same way */
function paintPlants(r,early){if(!r.work)r.work=hooks.plants(r,early);const t1=performance.now()+WORKLOW;
 try{do{const g=r.work.next();if(g.done){r.pl=g.value;r.work=null;return true}}while(performance.now()<t1);return false}
 catch(e){console.error(e);r.pl={Ms:[],parts:[],sm:null};r.work=null;return true}}
/* a tile in this frame: how many of its strokes are drawn, the nearer tiles over the further ones */
function showTile(t,v,zf,order=7.5+.3*Math.max(0,1-tileDist(t)/260)){const o=t.o,d=t.d=tileDist(t),dw=tileDist(t,true);if(!o)return;
 if(t.k&&!nearBy(t.k,dw,zf,1.6)||dw>lowFar*1.75){dropTile(t);return}   /* by the whole tile, as when it was begun, or one with a few plants in its far corner would come and go */
 if(o.M){const M=o.M,rk=o.rk,kp=keepAt(d*zf,RANKL);v=v&&d<lowFar*1.5&&tileSeen(t);let lo=0,hi=rk.length;while(lo<hi){const m=(lo+hi)>>1;if(rk[m]<kp)lo=m+1;else hi=m}
  M.visible=v&&lo>0;M.geometry.instanceCount=lo;M.coarse(d*zf<(t.k?8:16)?0:1);M.renderOrder=order}
 for(const s of t.sub)showTile(s,v,zf,order+(s.k>1?-1e-4:1e-4))}   /* the ground under what stands on it */

/* a new world on the easel: the light, the land, the sky; the rest is painted region by region in the frames that follow */
export function setWorld(w,time){W=w;T0=time;NOW=time;U.uT0.value=time;U.uSea.value=SEA;const out=LAYOUTS[w.layout].out;
 UNDER=!!w.under;rankIn(UNDER);SURF=w.surf||0;ATT=w.att||0;U.uUnder.value=UNDER?1:0;U.uBed.value=w.bed;U.uOut.value.set(w.out.dx,w.out.dz,w.out.off,w.out.base);seaM.visible=waterM.visible=!UNDER;
 for(const r of reg){for(const key of['l1','l2','pl']){const o=r[key];if(o){for(const M of o.Ms||[o.M]){scene.remove(M);M.geometry.dispose()}r[key]=null}}r.work=null;for(const t of r.tiles){dropTile(t);t.hi=-1e9}const k=UNDER?4:2;if(r.tiles.length!==k*k)r.tiles=tilesOf(r,k)}
 BLOOMS=w.under?[]:w.low.filter(l=>l.def.kind==='flower'&&l.def.where!=='field').map(l=>({k:l.k,col:colOf(l.def),amount:l.amount,where:l.def.where}));
 FIELDS=w.low.filter(l=>l.def.where==='field'||l.def.kind==='cushion'&&l.def.where==='meadow').map(l=>({k:l.k,col:colOf(l.def),th:lerp(.6,.5,l.amount),tint:l.def.kind==='grass'?.55:l.def.kind==='cushion'?.22:.1,low:l}));
 {let c=[0,0,0],n=0;for(const f of w.flora){if(f.def.small)continue;const lf=f.leaf?(Array.isArray(f.leaf[0])?f.leaf[0]:f.leaf):mix3(f.def.trunk,w.ground.grassA,.5);c=add(c,mul(lf,f.share));n+=f.share}CANOPY=n?mul(c,.8/n):[.06,.12,.05]}
 setLight();bakeShade();uploadHeights();paintTerrain();
 let base=0;for(const r of reg){r.off=r.rim&&!out;if(r.off){r.land=false;continue}regionShape(r);buildGround(r.k,0,G0,base,true,time);base+=N0}G0.n=base;g0M.sync();
 paintSky();paintFar();if(hooks.world)hooks.world(w,time)}

function seen(r,mirrored){sph.center.set(r.cx,mirrored?2*SEA-r.cy:r.cy,r.cz);sph.radius=r.rad;return frustum.intersectsSphere(sph)}
/* which way the eye looks, from how its head is turned */
export function look(){const cp=Math.cos(cam.pitch),sp=Math.sin(cam.pitch);cF[0]=Math.sin(cam.yaw)*cp;cF[1]=sp;cF[2]=-Math.cos(cam.yaw)*cp}
export function render(time,dt){NOW=time;const sight=UNDER?3.4/U.uHaze.value:1e9;   /* under water: past this the water has hidden everything */
 look();
 if(camera.fov!==cam.fov){camera.fov=cam.fov;camera.updateProjectionMatrix()}
 camera.position.set(cam.x,cam.y,cam.z);camera.lookAt(cam.x+cF[0],cam.y+cF[1],cam.z+cF[2]);camera.updateMatrixWorld();
 U.uTime.value=time;U.uWash.value=smooth(0,2.2,time-T0);U.uTone.value=.2+.8*smooth(1.4,6.5,time-T0);
 const cosView=Math.cos(Math.min(1.5,Math.atan(Math.tan(cam.fov*Math.PI/360)*Math.hypot(1,camera.aspect))+.06));
 if(hooks.step)hooks.step(dt,time,cosView);
 const zf=Math.tan(cam.fov*Math.PI/360)/Math.tan(26*Math.PI/180);
 lowFar=lowAll()/Math.min(1,Math.max(zf/FULL,.5));LOWLOD.set(lowFar*.6,lowFar*.95);
 /* painting that is still owed: trees for every region, middle strokes for every region, fine strokes and low growth near the eye. A few each frame. */
 {const t0=performance.now(),early=time-T0<9;let n2=0,far2=null,fd=0;
  for(const r of reg){r.d=Math.hypot(r.cx-cam.x,r.cy-cam.y,r.cz-cam.z);if(r.l2){n2++;if(r.d>fd){fd=r.d;far2=r}}}
  for(let pass=0;pass<24&&performance.now()-t0<5;pass++){let best=null,bd=1e9,what=0;
   for(const r of reg){if(r.off||r.d>sight+r.rad+40)continue;
    if(hooks.herbs&&r.land&&r.l1&&r.d<lowFar*1.5+r.rad)for(const t of r.tiles)tileOwes(t,zf,(s,d)=>{if(d<bd){bd=d;best=s;what=5}});
    const w=!r.pl&&r.land&&hooks.plants?1:!r.l1?2:!r.l2&&r.d<70+r.rad*.3?3:0;if(!w)continue;const d=r.d+(w===2?60:w===1?-40:0);if(d<bd){bd=d;best=r;what=w}}
   if(!best)break;
   if(what===5){if(!paintTile(best,early))break}else if(what===1){if(!paintPlants(best,early))break}else if(what===2)best.l1=fineLayer(best,1,time);else{best.l2=fineLayer(best,2,time);n2++}}
  if(n2>26&&far2&&far2.d>120){scene.remove(far2.l2.M);far2.l2.M.geometry.dispose();far2.l2=null}}
 pm.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(pm);
 /* a plant far off is a few pixels: half the pieces to a stroke will do, then a quarter, and fewer strokes (ranked). A narrow lens brings it nearer.
    Of a quarter a pointed stroke is a bare diamond: on a stretched picture (FINE) that is large enough to see, and it stays at half */
 for(const r of reg)if(r.pl)for(const p of r.pl.parts)ranked(p,zf);
 /* the mirror image: the same world upside down, seen with the same eye */
 snowM.visible=false;
 if(!UNDER){U.uMirror.value=-1;seaM.visible=waterM.visible=false;U.uRes.value.set(mirror.width,mirror.height);g0M.coarse(1);if(hooks.mirror)hooks.mirror(true);
 for(const r of reg){if(r.off)continue;const v=r.hi>SEA&&r.d<420&&seen(r,true);if(r.l1){r.l1.M.visible=v&&r.d<110;r.l1.M.coarse(1)}if(r.l2)r.l2.M.visible=false;for(const t of r.tiles){if(t.o&&t.o.M)t.o.M.visible=false;for(const s of t.sub)if(s.o&&s.o.M)s.o.M.visible=false}
  if(r.pl){for(const{M}of r.pl.parts){M.visible=v&&r.d<300;M.coarse(2)}if(r.pl.sm)r.pl.sm.visible=false}}
 renderer.setRenderTarget(mirror);renderer.clear();renderer.render(scene,camera);seaM.visible=waterM.visible=true;g0M.coarse(0);if(hooks.mirror)hooks.mirror(false)}
 U.uMirror.value=1;U.uRes.value.set(picture.width,picture.height);snowM.visible=FALLS;
 for(const r of reg){if(r.off)continue;const v=r.d<sight+r.rad&&seen(r,false);if(r.l1){r.l1.M.visible=v&&r.d<135+r.rad;r.l1.M.coarse(0)}if(r.l2)r.l2.M.visible=v&&r.d<62+r.rad;
  if(r.pl){for(const p of r.pl.parts){p.M.visible=v&&p.M.geometry.instanceCount>0&&(!p.cut||pieceSeen(p));p.M.coarse(p.cut&&UNDER?p.d*zf<12?0:p.d*zf<45?1:2:p.cut?p.d*zf<75?0:p.d*zf<180||FINE?1:2:r.d*zf<85?0:r.d*zf<190||FINE?1:2)}if(r.pl.sm)r.pl.sm.visible=v&&r.d<330}
  for(const t of r.tiles)showTile(t,v,zf)}
 renderer.setRenderTarget(picture);renderer.clear();renderer.render(scene,camera);
 renderer.setRenderTarget(null);renderer.render(postScene,postCam)}
export const debug={renderer,scene,camera,reg,U,LOOKS,picture,mirror,layers:{SKY,G0,WATER,FARL,FLAKES}};
