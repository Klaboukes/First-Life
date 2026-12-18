// The brush: one shader that turns a stroke into paint. paint.js decides what is painted where.
// A stroke is a curved ribbon pinned to the world, with its own bristles, two pigments and the second at which
// it is put down. It draws itself on from its start, has body that catches light from the upper left, and
// shines while it is wet. Nothing here knows what the picture is of.
import * as THREE from 'three';

export const NF=32;   /* numbers per stroke */
/* 0-2 start, 3 width | 4-6 control point, 7 seed | 8-10 end, 11 birth | 12-14 pigment one, 15 shape
   16-18 pigment two, 19 dryness | 20-22 the surface it lies on (none: it faces the eye), 23 opacity
   24, 25 sway of the two ends, 26 light coming through, 27 glows (less haze) | 28 rank (RANK: the order in which a far plant lets its strokes go), 29 how much broader it grows then | 30, 31 (HERB, low growth) from how far
   off it comes in, how much further than the rest it shows
   shape: 0 flat brush, 1 flick (loaded start, pointed end), 2 leaf (pointed both ends), 3 dab, 4 soft glaze, 5 soft round light.
   A fraction on 0, 1 or 2 (under .45) makes the mark leafage: its paint lies in flecks, a hundred times the fraction of them across its width (leafage below, leafy in the shader) */
export function layer(max){return{a:new Float32Array(max*NF),n:0,max}}
export function room(L,n){if(L.n+n<=L.max)return;let m=L.max;while(m<L.n+n)m=Math.ceil(m*1.6)+64;const a=new Float32Array(m*NF);a.set(L.a.subarray(0,L.n*NF));L.a=a;L.max=m}
let SEEDN=0;
export const nextSeed=()=>(SEEDN=(SEEDN+.6180339887)%1);
/* one stroke from three points on the curve: start, middle, end */
export function put(L,x0,y0,z0,xm,ym,zm,x2,y2,z2,w,c1,c2,shape,birth,dry,op,seed){
 if(L.n>=L.max)room(L,1);const a=L.a,i=L.n++*NF;
 a[i]=x0;a[i+1]=y0;a[i+2]=z0;a[i+3]=w;
 a[i+4]=2*xm-.5*(x0+x2);a[i+5]=2*ym-.5*(y0+y2);a[i+6]=2*zm-.5*(z0+z2);a[i+7]=seed===undefined?nextSeed():seed;
 a[i+8]=x2;a[i+9]=y2;a[i+10]=z2;a[i+11]=birth||0;
 a[i+12]=c1[0];a[i+13]=c1[1];a[i+14]=c1[2];a[i+15]=shape||0;
 a[i+16]=c2[0];a[i+17]=c2[1];a[i+18]=c2[2];a[i+19]=dry===undefined?.5:dry;
 a[i+20]=0;a[i+21]=0;a[i+22]=0;a[i+23]=op===undefined?1:op;
 a[i+24]=0;a[i+25]=0;a[i+26]=0;a[i+27]=0;a[i+28]=0;a[i+29]=0;a[i+30]=0;a[i+31]=0;return i}
/* the extras, set on the stroke that put() just returned */
/* the shape of a mark of leafage w wide whose flecks are leaf across (the same units): what a leaf or a spray of leaves is to a crown */
export const leafage=(shape,w,leaf)=>shape+Math.min(.44,Math.max(.02,w/leaf*.01));
export const lie=(L,i,n)=>{const a=L.a;a[i+20]=n[0];a[i+21]=n[1];a[i+22]=n[2]};
export const more=(L,i,s0,s2,trans,glow)=>{const a=L.a;a[i+24]=s0||0;a[i+25]=s2||0;a[i+26]=trans||0;a[i+27]=glow||0};

/* one tile of soft noise, four different grains in its four channels; every bristle and blotch comes out of it */
function noiseTex(){const N=256,d=new Uint8Array(N*N*4),lerp=(a,b,t)=>a+(b-a)*t;
 for(let c=0;c<4;c++){let s=101+c*17;const rnd=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const oct=[8,16,32,64].map(p=>{const g=new Float32Array(p*p);for(let i=0;i<g.length;i++)g[i]=rnd();return{p,g}});
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){let v=0,a=.5,n=0;for(const{p,g}of oct){const fx=x/N*p,fy=y/N*p,i=fx|0,j=fy|0;let u=fx-i,w=fy-j;u=u*u*(3-2*u);w=w*w*(3-2*w);const i1=(i+1)%p,j1=(j+1)%p;
    v+=a*lerp(lerp(g[j*p+i],g[j*p+i1],u),lerp(g[j1*p+i],g[j1*p+i1],u),w);n+=a;a*=.5}
   d[(y*N+x)*4+c]=Math.min(1,Math.max(0,(v/n-.5)*1.9+.5))*255}}
 const t=new THREE.DataTexture(d,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}

/* Shared by every material. The colours of the light are set by paint.js for each world. */
export const U={uTime:{value:0},uT0:{value:0},uMirror:{value:1},uWash:{value:1},uTone:{value:1},uRes:{value:new THREE.Vector2(1,1)},uSun:{value:new THREE.Vector3(0,1,0)},tNoise:{value:noiseTex()},
 tRefl:{value:null},tH:{value:null},uSea:{value:0},uWaterC:{value:new THREE.Vector3(.012,.045,.065)},uLit:{value:new THREE.Vector3(.1,.2,.25)},uBed:{value:-30},uOut:{value:new THREE.Vector4(0,0,1e6,3.7)},uUnder:{value:0},
 uHaze:{value:.0019},uCloud:{value:0},uCloudS:{value:0},
 /* the weather (paint.js sets it from the world's sky). uBank: a bank of heavy cloud on one side of the sky: which way (x, z), how much, how far round it reaches (a cosine).
    uMist: mist that lies in the low ground: how thick, how high it reaches, how much of it stands on the horizon; and in w how far the moon is drawn out into a path on the water. uGlint: what wet paint shines with, the light's own.
    uSnow: falling snow: the wind (x, z), how many of the flakes fall, how fast. uFlake: a flake's colour in this light */
 uIce:{value:0},uIceS:{value:new THREE.Vector3(.8,.8,.85)},uIceB:{value:new THREE.Vector3(.3,.36,.4)},
 uBank:{value:new THREE.Vector4(1,0,0,0)},uMist:{value:new THREE.Vector4(0,5,0,0)},uGlint:{value:new THREE.Vector3(.1,.1,.1)},uSnow:{value:new THREE.Vector4(0,0,0,1)},uFlake:{value:new THREE.Vector3(1,1,1)},uWind:{value:1},uShadow:{value:.7},uBack:{value:0},uRipple:{value:.8},uRelief:{value:1.7},uExpo:{value:.8},uGlow:{value:.6},uLod:{value:new THREE.Vector2(1e6,1e6)},uLeaf:{value:new THREE.Vector4(5,12,.045,1.5)},
 /* the eleven colours of the sky, in the order skyBase and skyCol take them, the colour of the foam and what the sun does to warm accents */
 uSky:{value:new Float32Array(33)},uTint:{value:new THREE.Vector3(1,1,1)},uPale:{value:new THREE.Vector3(.84,.6,.42)}};

export const OUT='layout(location=0) out highp vec4 oCol;';
export const commonGLSL=(WS,HN)=>/* glsl */`
uniform float uIce;uniform vec3 uIceS,uIceB;uniform float uTime,uT0,uMirror,uWash,uTone,uHaze,uSea,uCloud,uCloudS,uWind,uShadow,uBack;uniform vec2 uRes;uniform vec3 uSun,uWaterC,uLit,uTint,uPale,uGlint,uFlake,uSky[11];uniform float uBed,uUnder;uniform vec4 uOut,uBank,uMist,uSnow;uniform sampler2D tNoise,tH;
float sq(float x){return x*x;}
const vec3 CANVAS=vec3(.21,.165,.115);const float WS=${WS.toFixed(1)},HN=${HN.toFixed(1)};
/* the wash: thin umber at first, values only; it takes its colour as the strokes arrive */
vec3 wash(vec3 c,float w){float l=dot(c,vec3(.3,.5,.2));return mix(CANVAS,mix(vec3(1.5,1.08,.72)*l,c,uTone),w);}
/* outside the map the ground goes on: from the height at the edge over to the sea bed (uBed) and down in a long slope, or, on the side
   where the land goes on (uOut: which way, from where, how high), to the level of that land. The same sum as groundAt in world.js */
float groundH(vec2 p){vec2 q=clamp(p,-WS*.5,WS*.5);float d=distance(p,q),h=textureLod(tH,((q/WS+.5)*(HN-1.)+.5)/HN,0.).r;
 float side=smoothstep(-80.,80.,dot(p,uOut.xy)-uOut.z);return d>0.?mix(mix(uBed,uOut.w,side),h,exp(-d/45.))-d*.1*(1.-side):h;}
/* under water there is no sky but the water itself: darker below, lighter above, and overhead the round window in which the day shows.
   uSky there: 0 the water at the height of the eye away from the sun, 1 toward it, 2 the deep below, 3 the lighter water above, 4 the window,
   7 the glow round the sun and 8 its core */
vec3 seaCol(vec3 d,float side){vec3 c=mix(uSky[0],uSky[1],pow(side,1.6));c=mix(c,uSky[2],smoothstep(0.,-.75,d.y));return mix(c,uSky[3],smoothstep(0.,.55,d.y));}
/* the colour of mist seen the way v: the low air with the pale of a cloud in it, lighter toward the sun */
vec3 mistCol(vec3 v){vec3 d=normalize(vec3(v.x,.035,v.z));float side=clamp(.5+.5*dot(normalize(d.xz+vec2(1e-4)),normalize(uSun.xz+vec2(1e-5))),0.,1.);
 return mix(mix(uSky[0],uSky[1],pow(side,1.6)),uSky[6],.42)*1.04+uSky[7]*pow(max(dot(d,uSun),0.),6.)*.22;}
/* the clear sky. uSky: 0 the horizon away from the sun, 1 toward it, 2 the band above it away, 3 toward, 4 overhead,
   5 the dark of a cloud, 6 its bright side, 7 the glow round the sun, 8 its core, 9 and 10 a cloud's dark and bright side near the sun */
vec3 skyBase(vec3 d){float h=clamp(d.y,0.,1.),s=max(dot(d,uSun),0.);
 /* clamped: straight away from the sun the sum can come out a hair below 0, and pow of that is not a number */
 float side=clamp(.5+.5*dot(normalize(d.xz+vec2(1e-4)),normalize(uSun.xz+vec2(1e-5))),0.,1.);
 vec3 hor=mix(uSky[0],uSky[1],pow(side,1.6));
 vec3 mid=mix(uSky[2],uSky[3],pow(side,1.3)*.9);
 vec3 c=mix(hor,mid,smoothstep(0.,.13,h));c=mix(c,uSky[4],smoothstep(.05,.5,h));
#ifdef MIST
 /* where mist lies in the low ground the foot of the sky stands in it */
 c=mix(c,mistCol(d),uMist.z*smoothstep(.075,-.005,d.y));
#endif
 /* uMist.w: in the mirror the core of the light is drawn out downward, as ripples draw the moon out into a path over the water */
 return uUnder>.5?mix(seaCol(d,side),uSky[4],smoothstep(.56,.84,d.y))+uSky[7]*pow(s,6.)*.5+uSky[8]*pow(s,40.):c+uSky[7]*pow(s,10.)*.55+uSky[8]*pow(uMirror<0.&&uMist.w>0.?max(dot(normalize(vec3(d.x,mix(d.y,uSun.y,uMist.w),d.z)),uSun),0.):s,90.);}
/* the colour of far air: the sky low down, with only a breath of the glow round the sun, so that land seen against the sun keeps its darks */
vec3 airCol(vec3 v){vec3 d=normalize(vec3(v.x,.035,v.z));float side=clamp(.5+.5*dot(normalize(d.xz+vec2(1e-4)),normalize(uSun.xz+vec2(1e-5))),0.,1.);
 return uUnder>.5?seaCol(normalize(v+vec3(0.,1e-5,0.)),side):mix(mix(uSky[0],uSky[1],pow(side,1.6)),mix(uSky[2],uSky[3],pow(side,1.3)*.9),.27)+uSky[7]*pow(max(dot(d,uSun),0.),10.)*.12;}
/* the shadows of clouds: wide soft patches that drift over the land */
float cloudSh(vec2 p){float n=textureLod(tNoise,p*.0031+vec2(uTime*.0036,uTime*.0015),0.).r*.66+textureLod(tNoise,p*.0083+vec2(.3-uTime*.0012,uTime*.0021),0.).g*.34;return smoothstep(.5+uCloudS,.7+uCloudS,n)*uShadow;}
/* under water the light that the waves bundle: a slow net of brighter lines over everything that is lit from above */
float caust(vec2 p){float a=textureLod(tNoise,p*.019+vec2(uTime*.006,uTime*.0035),0.).r,b=textureLod(tNoise,p*.023+vec2(.4-uTime*.0045,.7+uTime*.005),0.).g,c=1.-smoothstep(0.,.13,abs(a-b));return c*c;}
vec3 dapple(vec2 p){return uUnder>.5?vec3(1.+(caust(p)-.3)*uShadow):mix(vec3(1.),vec3(.58,.64,.78),cloudSh(p));}
vec3 clouded(vec3 c,vec2 p){return c*dapple(p);}
float cloudDen(vec3 d,float t){vec2 uv=d.xz/(max(d.y,0.)+.16)*.13+vec2(t*.0016,t*.0006);
 return textureLod(tNoise,uv,0.).r*.62+textureLod(tNoise,uv*2.7+.31,0.).g*.28+textureLod(tNoise,uv*6.3+.7,0.).b*.1;}
/* how much heavy cloud stands the way d: the bank of a storm or of rain far off, thickest low down on its own side of the sky */
float bankAt(vec3 d){return uBank.z*smoothstep(uBank.w-.3,uBank.w+.3,dot(normalize(d.xz+vec2(1e-4)),uBank.xy))*smoothstep(1.05,.2,d.y);}
/* how much of the sky a cloud covers the way d, from how thick it is there (n) and how near the sun (s: the cosine): round the sun it thins out */
float cloudCov(vec3 d,float n,float s,float bk){float th=uCloud-.42*bk;return smoothstep(.55+th,.70+th,n)*smoothstep(-.01,.09,d.y)*(1.-.85*pow(s,14.)*(1.-.6*bk));}
/* the sky with its clouds, lit from the side by a low sun */
vec3 skyCol(vec3 d,float t){vec3 c=skyBase(d);
 /* from below, the surface: slow bands of light and dark in the window */
 vec2 uv=d.xz/(max(d.y,0.)+.25)*.2+vec2(t*.004,t*.0025);vec3 below=c*(1.+(textureLod(tNoise,uv,0.).r*.6+textureLod(tNoise,uv*2.3+.4,0.).g*.4-.5)*1.1*smoothstep(.15,.7,d.y));
 float n=cloudDen(d,t),s=max(dot(d,uSun),0.),bk=bankAt(d);
 float cov=cloudCov(d,n,s,bk);
 float n2=cloudDen(normalize(d+uSun*.07-vec3(0.,.03,0.)),t);
 /* a bank is darker than the clouds of a fair day, and its light side is low: the sun does not reach into it */
 float l=clamp((n-n2)*7.+.42,0.,1.)*(1.-.55*bk);
 vec3 dark=mix(uSky[5],uSky[9],pow(s,2.5))*(1.-.3*bk);
 vec3 bright=mix(uSky[6],uSky[10],pow(s,2.5));
 return uUnder>.5?below:mix(c,mix(dark,bright,l*l),cov*.94);}
/* the water's own colour seen from above: over the shallows the light that comes up again from the sand, over the deep the dark of it. shoal: 1 at the shore, 0 over the deep */
float shoal(float depth){return exp(-sq(max(depth,0.)/6.5));}
/* ICE on the lakes in a hard winter (uIce: out to where the water is that deep; 0: none): snow lying on it in drifts, grey-blue ice between, under the light of the world (uIceS, uIceB) and the shadows of the clouds */
float iceAt(vec2 p,float depth){if(uIce<=0.)return 0.;float n=textureLod(tNoise,p*.021,0.).r;return smoothstep(uIce+.3,uIce-.3,depth+(n-.5)*.9);}
vec3 iceCol(vec2 p){vec4 n=textureLod(tNoise,p*.0137+vec2(.31,.17),0.);return mix(uIceB,uIceS,smoothstep(.35,.62,n.r*.7+n.g*.3))*dapple(p);}
vec3 waterBody(float depth){return mix(uWaterC,uLit*.55,.8*shoal(depth));}
/* what lies between the eye and a thing: water over what is under the surface, and air, thicker low down and the colour of the horizon. Of the thing's own colour
   the share T is left, and A is added: a stroke asks once for both its pigments */
void hazeOf(vec3 p,out vec3 T,out vec3 A){vec3 v=p-cameraPosition;float d=length(v);v/=d;vec3 air=airCol(v);
 /* under water: the water takes the red out of a thing first, and then all of it, the same at every height */
 if(uUnder>.5){float fu=1.-exp(-d*uHaze);T=mix(vec3(1.),vec3(.5,.86,1.),fu)*(1.-fu);A=air*fu;return;}
 float dp=max(uSea-p.y,0.),fw=1.-exp(-dp*.12),f=1.-exp(-d*uHaze*(.3+.7*exp(-abs(p.y-uSea)*.022)));
 float t=(1.-fw)*(1.-f);vec3 a=waterBody(dp)*(fw*(1.-f))+air*(.92*f);
#ifdef MIST
 /* mist in the low ground (a world that has it: MIST): thickest at the level of the water and thinner upward, in drifts that wander slowly. What is between the eye
    and the place is the sum of it along the way: an eye above it sees down through little, and across it through much */
 {float y0=max(cameraPosition.y-uSea,0.)/uMist.y,y1=max(p.y-uSea,0.)/uMist.y,dy=y1-y0,k=abs(dy)>.02?(exp(-y0)-exp(-y1))/dy:exp(-y0);
  float fm=1.-exp(-d*uMist.x*k*(.3+1.4*textureLod(tNoise,p.xz*.0021+vec2(uTime*.0006,uTime*.00035),0.).r));t*=1.-fm;a=a*(1.-fm)+mistCol(v)*fm;}
#endif
 T=vec3(t);A=a;}
vec3 hazed(vec3 c,vec3 p){vec3 T,A;hazeOf(p,T,A);return c*T+A;}
`;

const VS=/* glsl */`
in vec4 a0;in vec4 a1;in vec4 a2;in vec4 a3;in vec4 a4;in vec4 a5;in vec4 a6;in vec4 a7;
uniform sampler2D tRefl;uniform float uRipple;uniform vec2 uLod;
#ifdef RANK
uniform vec4 uRank;
#endif
out vec2 vUV;flat out vec3 vC1;flat out vec3 vC2;flat out vec3 vOld;flat out vec4 vP;flat out vec4 vQ;flat out float vPx;out float vY;out float vPf;
#ifdef LENS
flat out float vLens;
#endif
#ifdef FORM
out vec2 vF;
#endif
vec3 bez(vec3 a,vec3 c,vec3 b,float t){float s=1.-t;return a*(s*s)+c*(2.*s*t)+b*(t*t);}
float prof(float t,float sh){
 if(sh<.5||sh>2.5)return 1.;
 if(sh<1.5)return (1.-.9*t*t)*smoothstep(-.03,.07,t);
 return pow(max(sin(3.14159265*t),0.),.62);}
float h11(float x){return fract(sin(x*127.1+1.3)*43758.5453);}
#ifdef WATER
/* a fleck of water takes its colour from the mirror image, a little above or below where it lies: that is what ripples do */
vec3 waterCol(vec3 M,float k,float depth){vec4 cp=projectionMatrix*viewMatrix*vec4(M,1.);vec2 s=cp.xy/max(cp.w,.01)*.5+.5;
 vec3 vd=normalize(M-cameraPosition);float F=mix(.34,1.,pow(1.-clamp(-vd.y,0.,1.),4.));
 float r1=h11(k*5.3),r2=h11(k*8.9+.3)-.5;
 vec2 off=vec2((r1-.5)*.035,r2>0.?r2*r2*4.*uRipple:-r2*r2*.5);
 vec3 refl=textureLod(tRefl,clamp(s+off,.003,.997),1.5).rgb;
 return mix(waterBody(depth)*.7,refl,F*(1.-.45*shoal(depth)))*(.86+.28*r1);}
#endif
void main(){
 float surf=0.,deep=99.,icy=0.;
 vec3 A=a0.xyz,C=a1.xyz,B=a2.xyz,N=a5.xyz;float w=a0.w,seed=a1.w,birth=a2.w,shape=a3.w,op=a5.w,hasOld=0.;
 vec3 c1=a3.rgb,c2=a4.rgb,old=vec3(0.);
 float dur=.45+.8*h11(seed*3.7);
#ifdef SKY
 birth+=uT0;
 /* the sky is never finished: each of its strokes is painted again, in the colour the sky has there by then, every two minutes or so */
 /* a6.w: a mark of the sky that keeps its own colour: the moon; a star (a soft round light) and the breath of light under the stars, which are hidden where a
    cloud stands before them. A star comes on slowly */
 if(shape>3.5&&a6.w>.5){vec3 dm=normalize(A+B);op*=1.-.97*cloudCov(dm,cloudDen(dm,uTime),max(dot(dm,uSun),0.),bankAt(dm));if(shape>4.5)dur*=7.;}
 if(shape<2.5&&a6.w<.5){vec3 dm=normalize(A+2.*C+B);
  float per=85.+80.*h11(seed*9.1),tt=uTime-birth,cyc=floor(tt/per);if(tt<0.)op=0.;
  birth+=cyc*per;hasOld=cyc>.5?1.:0.;
  c1=skyCol(dm,birth)*(1.+(h11(seed*2.3+cyc*.37)-.5)*.16);old=skyCol(dm,birth-per)*(1.+(h11(seed*2.3+(cyc-1.)*.37)-.5)*.16);
  c2=c1*vec3(1.09,1.05,1.);dur*=2.2;}
 vec3 mf=vec3(1.,uMirror,1.);A=cameraPosition+A*mf*5000.;C=cameraPosition+C*mf*5000.;B=cameraPosition+B*mf*5000.;w*=5000.;
#endif
#ifdef WATER
 /* flecks live in a tile that repeats round the eye: a0 = place in the tile, length, width; a1 = bow, turn; a2 = tile, near edge, far edge */
 {float T=a2.x;vec2 ctr=a0.xy;
  ctr+=floor((cameraPosition.xz-ctr)/T+.5)*T;
  vec3 Mw=vec3(ctr.x,uSea+.04,ctr.y);float dc=distance(Mw,cameraPosition),len=a0.z*clamp(dc/(a2.z*.45),.45,1.6);w*=clamp(dc/(a2.z*.45),.45,1.6);
  op*=smoothstep(a2.y*.72,a2.y,dc)*(1.-smoothstep(a2.z*.8,a2.z,dc));
  float depth=uSea-groundH(ctr);deep=depth;icy=iceAt(ctr,depth);float k=1.-smoothstep(.15,2.4,depth);if(depth<.06)op=0.;
  /* surf: where the water runs out, some of the flecks turn into pale touches laid along the shore */
  surf=(1.-smoothstep(.12,.9,depth))*step(.2,fract(seed*7.13))*(1.-icy);vec2 g=vec2(0.);
  if(surf>0.){g=vec2(groundH(ctr+vec2(1.2,0.))-groundH(ctr-vec2(1.2,0.)),groundH(ctr+vec2(0.,1.2))-groundH(ctr-vec2(0.,1.2)));surf*=smoothstep(.05,.22,length(g));}   /* only where the ground slopes: not all over a flat sandbank */
  len*=mix(mix(1.,.4,k),1.05,surf);w*=mix(1.,.6,surf);if(surf>0.)len=mix(len,min(len,7.),surf);op*=mix(mix((1.-.7*k)*(1.-.55*shoal(depth)),.72,surf),.8,icy);if(k>0.)shape=surf>.4?0.:2.;
  vec2 vh=normalize(ctr-cameraPosition.xz+vec2(1e-4)),dr=vec2(-vh.y,vh.x);dr=dr*cos(a1.y)+vec2(-dr.y,dr.x)*sin(a1.y);
  if(surf>0.){
   if(dot(g,g)>1e-6){vec2 tc=normalize(vec2(-g.y,g.x));if(dot(tc,dr)<0.)tc=-tc;dr=normalize(mix(dr,tc,surf)+vec2(1e-5));}}
  A=Mw-vec3(dr.x,0.,dr.y)*len*.5;B=Mw+vec3(dr.x,0.,dr.y)*len*.5;C=Mw+vec3(-dr.y,0.,dr.x)*a1.x*len;N=vec3(0.,1.,0.);birth=a2.w+uT0;}
#endif
#ifdef SNOW
 /* falling snow: flakes live in a box that repeats round the eye (a0 = place in the box, width; a1 = how far it sways, when, how fast it falls; a2 = the box, near edge,
    far edge). Each falls slowly, leans with the wind and sways, and is a short soft touch along its fall. It shows between the near and the far edge, which lies
    inside the box: where a flake goes from one side of the box to the other it is not seen */
 {float T=a2.x;vec3 q=a0.xyz;q.y-=uTime*a1.z*uSnow.w;q.xz+=uSnow.xy*uTime+vec2(sin(uTime*.5+a1.y),cos(uTime*.37+a1.y*1.7))*a1.x;
  q+=floor((cameraPosition-q)/T+.5)*T;float dc=distance(q,cameraPosition);
  op*=smoothstep(a2.y*.6,a2.y,dc)*(1.-smoothstep(a2.z*.75,a2.z,dc))*smoothstep(uSea,uSea+.5,q.y)*smoothstep(4.,12.,uTime-uT0)*step(fract(seed*3.37),uSnow.z);
  vec3 fall=normalize(vec3(uSnow.x+cos(uTime*.5+a1.y)*.5*a1.x,-a1.z*uSnow.w,uSnow.y-sin(uTime*.37+a1.y*1.7)*.37*a1.x));
  A=q-fall*w*.9;B=q+fall*w*.9;C=q;birth=-1e3;c1=c2=uFlake*(.86+.28*h11(seed*5.3));}
#endif
#ifdef WORLD
 /* the wind: every mark leans with it by its own sway, in slow gusts that cross the land */
 float ph=A.x*.031+A.z*.023;
 vec2 sw=vec2(sin(uTime*.7+ph),cos(uTime*.53+ph*1.3))*(.55+.45*sin(uTime*.19+ph*.5))*uWind;
 A.xz+=sw*a6.x;B.xz+=sw*a6.y;C.xz+=sw*(a6.x+a6.y)*.5;
 vec3 M=A*.25+C*.5+B*.25,vd=normalize(M-cameraPosition);
#ifdef CULL
 /* a mark that lies outside the picture is let go before anything is reckoned for it: through a long lens most of a tile does, and of the plants that stand
    round the eye. In the mirror it is the mark upside down that counts */
 {vec4 q=viewMatrix*vec4(M.x,uSea+(M.y-uSea)*uMirror,M.z,1.);float r=length(B-A)+length(C-A)+w*6.;vec2 pj=vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
  if(q.z>r||any(greaterThan(abs(q.xy)*pj,vec2(-q.z)+r*(pj+1.)))){gl_Position=vec4(2.,2.,2.,1.);return;}}
#endif
#ifdef THIN
 /* low growth thins out with the distance, each mark at a distance of its own (from its seed), so there is no ring where it stops */
#ifdef HERB
 op*=1.-smoothstep(uLod.x,uLod.y,distance(M,cameraPosition)*(.85+.3*fract(seed*5.31))/max(a7.w,.1));
#else
 op*=1.-smoothstep(uLod.x,uLod.y,distance(M,cameraPosition)*(.85+.3*fract(seed*5.31)));
#endif
 if(op<=.004){gl_Position=vec4(2.,2.,2.,1.);return;}
#endif
#ifdef LENS
 /* before the lens a mark fades: from the eye to the nearest point of it is less than some three times its own size, so that a branch or a wing
    that passes close by never hangs across the picture. It does not turn see-through but runs dry, in the fragment shader */
 {vec3 ab=B-A,e=cameraPosition-A;float r=sqrt(w*length(ab))*(fract(shape)>.004?.6:1.);vLens=smoothstep(LENS*(.35+.55*r),LENS*(1.2+2.6*r),distance(e,ab*clamp(dot(e,ab)/max(dot(ab,ab),1e-6),0.,1.)));
 if(vLens<=.004){gl_Position=vec4(2.,2.,2.,1.);return;}}
#endif
#ifdef RANK
 /* far off a plant keeps fewer of its strokes: the last in rank (a7.x: the small touches) run dry first, the rest grow a little broader.
    By the distance it seems to be at, the lens counted in (26 degrees: half the eye's own lens), so it changes as slowly as the eye moves.
    keepAt in paint.js is the same sum, for how many strokes a region draws at all */
 {float far=smoothstep(uRank.x,uRank.y,distance(M,cameraPosition)/(projectionMatrix[1][1]*.48773)),keep=1.-(1.-uRank.z)*far;
#ifdef HERB
  vLens*=smoothstep(a7.x,a7.x+.06,keep);   /* low growth is nearer: a shorter way is as slow */
#else
  vLens*=smoothstep(a7.x,max(min(a7.x+.15,1.),a7.x+.001),keep);   /* the fade ends at 1 at the latest: near by (keep 1) the last in rank stand in full too; the max keeps the two edges apart at rank 1 */
#endif
  w*=1.+uRank.w*far*a7.y;
#ifdef HERB
  /* a touch that stands for what is painted finer near by: it comes in as that goes (herbs.js) */
  if(a7.z>0.)vLens*=smoothstep(a7.z,a7.z*1.8+.05,far);
#endif
  if(vLens<=.004){gl_Position=vec4(2.,2.,2.,1.);return;}}
#endif
#ifdef FAR
 birth+=uT0;
 c1=mix(c1,skyBase(normalize(vec3(vd.x,.03,vd.z))),a6.z);c2=mix(c2,skyBase(normalize(vec3(vd.x,.03,vd.z))),a6.z);
#else
#ifdef HERB
 /* low growth against a low sun (uBack: how low it stands and how straight its light is; none under a closed sky or at noon): the eye sees the side that is in the shade, so it is darker,
    and what is thin (a6.z: a blade, a petal, a plume) has the light coming through it and glows. With the sun behind the eye it is lit in full. Under water the light comes from overhead, as it did */
 float ag=dot(normalize(vd.xz+vec2(1e-5)),normalize(uSun.xz+vec2(1e-5))),bk=uBack*smoothstep(-.25,.9,ag);
 vec3 thru=(1.-.5*bk+.1*uBack*(1.-smoothstep(-.9,.1,ag))+(min(max(a6.z-.3,0.)*5.,.6)*bk*smoothstep(.15,1.,ag)+(uUnder>.5?a6.z*pow(max(dot(vd,uSun),0.),3.):0.))*vec3(1.5,1.2,.4)*uTint)*dapple(M.xz);c1*=thru;c2*=thru;
#else
 vec3 thru=(1.+a6.z*pow(max(dot(vd,uSun),0.),3.)*vec3(1.5,1.2,.4)*uTint)*dapple(M.xz);c1*=thru;c2*=thru;
#endif
 float hz=1.-.6*a6.w;vec3 hT,hA;hazeOf(M,hT,hA);c1=mix(c1,c1*hT+hA,hz);c2=mix(c2,c2*hT+hA,hz);
#ifdef LOD
 op*=1.-smoothstep(uLod.x,uLod.y,distance(M,cameraPosition));
#endif
#endif
#endif
#ifdef WATER
 vec3 M=A*.25+C*.5+B*.25;
 float per=9.+12.*h11(seed*9.1),tt=uTime-birth,cyc=floor(tt/per);if(tt<0.)op=0.;
 birth+=cyc*per;hasOld=cyc>.5?1.:0.;
 vec3 pale=uPale*(.8+.35*h11(seed*5.3));
 vec3 hT,hA;hazeOf(M,hT,hA);vec3 ice=iceCol(M.xz)*(.9+.2*h11(seed*4.1));c1=mix(mix(waterCol(M,seed+cyc*.61,deep),pale,surf*.62),ice,icy)*hT+hA;old=mix(mix(waterCol(M,seed+(cyc-1.)*.61,deep),pale,surf*.62),ice,icy)*hT+hA;c2=c1*1.12;
#endif
#ifndef SKY
 A.y=uSea+(A.y-uSea)*uMirror;C.y=uSea+(C.y-uSea)*uMirror;B.y=uSea+(B.y-uSea)*uMirror;N.y*=uMirror;
#endif
#ifdef HERB
 /* low growth that stands, seen from above, shows only its end, and the ground under the eye lay bare in a round patch: there it leans over a way of its own, as grass looked down on splays out */
 if(dot(a5.xyz,a5.xyz)<=.01){vec3 ab=B-A,mm=A*.25+C*.5+B*.25;float ln=length(ab),fl=1.-smoothstep(.25,.8,length(cross(ab/max(ln,1e-5),normalize(mm-cameraPosition))));vec3 ow=vec3(cos(seed*61.7),0.,sin(seed*61.7))*ln*fl*.8;B+=ow;C+=ow*.4;}
#endif
 float t=position.x;vec3 p=bez(A,C,B,t),tg=normalize(mix(C-A,B-C,t)+vec3(1e-5,2e-5,0.));
 vec3 vc=cameraPosition-p;float dist=length(vc);vc/=dist;
 vec3 n=dot(a5.xyz,a5.xyz)>.01?N:vc;
#ifdef CULL
 /* a mark that lies on a skin (seabed.js) and is seen from its edge turns to the eye by as much as keeps it some two pixels high: thinner it would sparkle */
 if(dot(a5.xyz,a5.xyz)>.01){float c=dot(N,vc),nd=min(2.2/max(w*uRes.y*.5*projectionMatrix[1][1]/max(dist,.1),1e-3),1.);if(abs(c)<nd)n=normalize(N+vc*(c<0.?-1.:1.)*(nd-abs(c)));}
#endif
 vec3 sd=cross(tg,n);float sl=length(sd);sd=sl>1e-4?sd/sl:vec3(0.);
#ifdef HERB
 /* low growth that stands, seen from above: a touch that faces the eye turns its width across the line to the point under the eye, and a field of them drew rings round that point.
    Seen along itself it turns its width a way of its own instead, as a tuft seen from above lies any way */
 if(dot(a5.xyz,a5.xyz)<=.01){float on=smoothstep(.2,.75,sl);vec3 own=vec3(cos(seed*61.7),0.,sin(seed*61.7));own-=tg*dot(own,tg);sd=normalize(mix(own,sd,on)+vec3(1e-4,0.,2e-4));w*=mix(.7,1.,on);}
#endif
 float L=(length(C-A)+length(B-C)+length(B-A))*.5;
 /* never thinner than a pixel or so: a mark that small is thinned out instead, so it cannot sparkle */
 float ppu=uRes.y*.5*projectionMatrix[1][1]/max(dist,.1),k=max(1.,float(MINPX)/max(w*ppu,1e-4));
 if(op<=.004){gl_Position=vec4(2.,2.,2.,1.);return;}
 w*=k;op/=k;vPx=w*ppu;
 float pf=prof(t,shape);p+=sd*(position.y*w*.5*pf);
 vY=uSea+(p.y-uSea)*uMirror;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 float front=(uTime-birth)/dur;
 /* across the mark not from -1 to 1 but by how wide it is here, and that width beside it: both run straight over each piece of the ribbon, and the brush divides them. A mark that narrows (a leaf, a flick) had its
    bristles and its rim in zigzags, piece by piece: -1 to 1 does not run straight over a piece whose two ends differ in width */
 vUV=vec2(position.y*pf,t);vPf=pf;vC1=c1;vC2=c2;vOld=old;
#ifdef FORM
 /* which way the mark runs on the picture, for the light on a rounded body */
 vF=vec2(dot((viewMatrix*vec4(sd,0.)).xy,vec2(-.35,.94)),dot((viewMatrix*vec4(tg,0.)).xy,vec2(-.35,.94)));
#endif
 vP=vec4(L/w,seed,front,exp(-max(uTime-birth-dur,0.)/9.));vQ=vec4(shape,a4.w,op,hasOld);
}`;

const FS=/* glsl */`
layout(location=0) out highp vec4 oCol;
uniform float uRelief;uniform vec4 uLeaf;
in vec2 vUV;flat in vec3 vC1;flat in vec3 vC2;flat in vec3 vOld;flat in vec4 vP;flat in vec4 vQ;flat in float vPx;in float vY;in float vPf;
#ifdef LENS
flat in float vLens;
#endif
#ifdef FORM
in vec2 vF;
#endif
/* leafage: a mark whose paint is broken into flecks, as a loaded brush dabbed on end leaves them. Close together in the middle of the mark, loose toward its rim, where what is behind shows between
   them: the leaves at the edge of a mass, and the sky holes in it. lf: the fraction of its shape, a hundredth of how many flecks lie across its width. Far off, where a fleck is smaller than a pixel,
   the mark is whole, a little narrower and soft at its rim (uLeaf: between which sizes of a fleck, in pixels; how sharp a fleck's edge is; how much coarser the noise is looked at, so that a fleck has
   no parts of a pixel or two): so a far crown is a mass, a near one leaves, and nothing changes at one step between them. A fleck has no body that catches the light: its rim would be a line of one pixel.
   Every value is held: on a sliver of a triangle U and v may lie far outside the stroke, and then d is far below 0 and the rim's share is all that is left */
/* n: the grain. Such a mark takes its two looks at the noise as wide as its flecks and half as wide (LEAFQ), in place of the bristles and the broad unevenness, so a fleck costs no more than a bristle;
   d: how far inside the mark, from its sides (U runs to pf, its width here) and from its two ends, in half-widths */
#define LEAFQ(U,v,asp,lf) (vec2((U)*.62,(v)*(asp))*((lf)*12.5))
float leafy(float n,float U,float pf,float v,float asp,float lf){float d=min(pf-abs(U),min(v,1.-v)*asp*2.);
 /* a fleck of a few pixels would come and go as the eye moves: as its flecks come under uLeaf.y pixels the mark goes over into a whole one with a soft rim, which it is at uLeaf.x */
 return mix(smoothstep(.1,.32,d),smoothstep(-uLeaf.z,uLeaf.z,n-mix(.86,.37,smoothstep(0.,.45,d))),smoothstep(uLeaf.x,uLeaf.y,vPx/(lf*100.)));}
#ifdef FINE
/* how thick the paint lies at (u, v) of this stroke: the same sum as a, fr and h in main below; change one and the other must follow */
float bodyAt(float u,float v,vec2 so){float asp=vP.x,shape=vQ.x,e=1.-abs(u),a,lf=shape<2.5?fract(shape):0.;vec4 nb=texture(tNoise,(lf>.004?LEAFQ(u*vPf,v,asp,lf):vec2(u*.31,v*asp*.035))+so,lf>.004?uLeaf.w:0.),nw=texture(tNoise,(lf>.004?LEAFQ(u*vPf,v,asp,lf)*2.1+.37:vec2(u*.1,v*asp*.1))+so.yx,lf>.004?uLeaf.w:0.);
 if(shape>3.5){a=clamp(1.-u*u,0.,1.)*clamp(sin(3.14159*v),0.,1.);a*=a*(.5+nw.r);}
 else if(shape>2.5)a=smoothstep(1.,.7,length(vec2(u,v*2.-1.))+(nw.r-.5)*.34+(nb.r-.5)*.1);
 else{a=lf>.004?leafy(nb.a*.62+nw.r*.38,u*vPf,vPf,v,asp,lf):smoothstep(0.,.3,e+(nw.g-.5)*.36+(nb.r-.5)*.22);float ds=v*asp*2.,de=(1.-v)*asp*2.,load=1.-vQ.y*(.2+.8*smoothstep(.1,1.,v));
  if(shape<.5){a*=smoothstep(1.03,.8,length(vec2(u,1.-min(ds,1.)))+(nw.b-.5)*.24);load-=smoothstep(1.8,0.,de)*.55;}
#ifdef LENS
  load=mix(-.3,load,vLens);
#endif
  a*=smoothstep(nb.g-.09,nb.g+.09,load+.12);}
#ifdef LENS
 if(shape>2.5)a*=vLens;
#endif
 if(vQ.w<.5)a*=smoothstep(.025,-.025,v+(nb.b-.5)*.07-vP.z);
 return a*(.4+.6*nb.r)+.3*a*smoothstep(.5,.15,e);}
#endif
void main(){
 if(uMirror<0.&&vY<uSea)discard;
#ifdef FLOAT
 /* a bird on the water: what lies under the surface is not seen, so its body meets the water in one line */
 if(uMirror>0.&&vY<uSea)discard;
#endif
 float u=clamp(vUV.x/max(vPf,1e-3),-8.,8.),v=vUV.y,asp=vP.x,seed=vP.y,front=vP.z,wet=vP.w,shape=vQ.x,dry=vQ.y,op=vQ.z;
 /* a stroke that is still to come shows nothing, unless it has an old colour: that one stays until the brush passes */
 if(op<=0.||(front<=0.&&vQ.w<.5))discard;
 if(shape>4.5){vec2 q=vec2(u,v*2.-1.);float g=max(exp(-dot(q,q)*3.6)-.027,0.)*op*clamp(front,0.,1.);
#ifdef ADD
  oCol=vec4(vC1*g,0.);
#else
  oCol=vec4(vC1*g,g);
#endif
  return;}
 vec2 so=vec2(fract(seed*13.71),fract(seed*7.33));
 float lf=shape<2.5?fract(shape):0.,U=clamp(vUV.x,-8.,8.);
 vec4 nb=texture(tNoise,(lf>.004?LEAFQ(U,v,asp,lf):vec2(u*.31,v*asp*.035))+so,lf>.004?uLeaf.w:0.);       /* bristles: fine across the stroke, drawn out along it; in leafage the grain of its flecks */
 vec4 nw=texture(tNoise,(lf>.004?LEAFQ(U,v,asp,lf)*2.1+.37:vec2(u*.1,v*asp*.1))+so.yx,lf>.004?uLeaf.w:0.);        /* broad unevenness; in leafage a finer grain */
 float a,e=1.-abs(u);
 /* clamped: on a sliver of a triangle seen edge-on, u and v at a sample can lie far outside the stroke */
 if(shape>3.5){a=clamp(1.-u*u,0.,1.)*clamp(sin(3.14159*v),0.,1.);a*=a*(.5+nw.r);}
 else if(shape>2.5){a=smoothstep(1.,.7,length(vec2(u,v*2.-1.))+(nw.r-.5)*.34+(nb.r-.5)*.1);}
 else{
  a=lf>.004?leafy(nb.a*.62+nw.r*.38,U,vPf,v,asp,lf):smoothstep(0.,.3,e+(nw.g-.5)*.36+(nb.r-.5)*.22);
  float ds=v*asp*2.,de=(1.-v)*asp*2.;
  if(shape<.5)a*=smoothstep(1.03,.8,length(vec2(u,1.-min(ds,1.)))+(nw.b-.5)*.24);
  /* the brush runs out of paint: toward the end only the fuller bristles still mark */
  float load=1.-dry*(.2+.8*smoothstep(.1,1.,v));
  if(shape<.5)load-=smoothstep(1.8,0.,de)*.55;
#ifdef LENS
  load=mix(-.3,load,vLens);   /* before the lens the brush runs dry: the mark comes apart into bristles, and is never a veil that one sees through */
#endif
  a*=smoothstep(nb.g-.09,nb.g+.09,load+.12);}
#ifdef LENS
 if(shape>2.5)a*=vLens;
#endif
 /* the stroke being drawn: paint only behind the moving tip */
 float fr=smoothstep(.025,-.025,v+(nb.b-.5)*.07-front);
 vec3 col=mix(vC1,vC2,smoothstep(.34,.66,nw.a))*(.9+.2*nb.r);
 if(vQ.w>.5)col=mix(vOld*(.9+.2*nb.r),col,fr);else a*=fr;
 /* body of the paint, lit from the upper left like a picture on a wall */
 float h=a*(.4+.6*nb.r)+.3*a*smoothstep(.5,.15,e);
 /* a small mark has no body to speak of: without this, far strokes turn to hair. Small is what it measures on the
    picture, across or along: ground seen at a flat angle is a few pixels high however near it lies, and body on
    that is a comb of light and dark rows that crawls when the eye moves */
 float px=min(vPx,min(2./max(length(vec2(dFdx(u),dFdy(u))),1e-4),1./max(length(vec2(dFdx(v),dFdy(v))),1e-4)));
#ifdef FINE
 /* the slope of the paint by a second look at it one pixel away from the light (which comes from the upper left). dFdx and dFdy give one slope to every two by two pixels: on a phone, whose picture
    is stretched over more pixels than it has, those stand along the rim of a stroke, and on its bristles, as the teeth of a saw */
 float slope=bodyAt(u+dFdx(u)*.6-dFdy(u)*.8,v+dFdx(v)*.6-dFdy(v)*.8,so)-h;
#else
 float slope=dot(vec2(dFdx(h),dFdy(h)),vec2(.6,-.8));
#endif
 float rel=clamp(slope*uRelief,-.3,.34)*smoothstep(5.,22.,px);if(lf>.004)rel=0.;
 col*=1.+rel;col+=wet*smoothstep(.1,.3,rel)*.22*(col+uGlint);
#ifdef FORM
 /* a body, not a cut-out: lighter where the mark turns up to the light, darker underneath */
 if(shape<3.5)col*=1.+.3*clamp((u*vF.x+(v*2.-1.)*asp*vF.y)/max(asp,1.),-1.,1.);
#endif
 /* no mark puts out more than the picture holds (the disc of the sun with the body of its paint on it came to 4 and more, and to 4.8 in the mirror): the
    brightest keep their hue and stop at 3.7 */
 a=clamp(a*op,0.,1.);col=max(col,0.);col*=min(1.,3.7/max(max(col.r,col.g),max(col.b,1e-3)));
#ifdef ADD
 oCol=vec4(col*a,0.);
#else
#ifdef BLEND
 oCol=vec4(col*a,a);
#else
 if(a<.06)discard;
 oCol=vec4(col,a);
#endif
#endif
}`;

/* a mesh for a layer of strokes, each a ribbon of seg pieces. Call sync() after the layer's numbers changed;
   sync(from,count) when only some strokes did. Triangles are what a frame costs, so a mesh can also be drawn
   coarser: coarse(1) uses half the pieces, coarse(2) a quarter, for strokes that are far off or only mirrored. */
export function strokeMesh(L,mat,seg=8){const g=new THREE.InstancedBufferGeometry(),pos=[],idx=[],lod=[];
 for(let i=0;i<=seg;i++)pos.push(i/seg,-1,0,i/seg,1,0);
 for(let st=1;st<=4&&seg%st===0;st*=2){lod.push([idx.length,seg/st*6]);for(let i=0;i<seg;i+=st){const a=i*2,b=a+st*2;idx.push(a,a+1,b,a+1,b+1,b)}}
 g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.setDrawRange(0,lod[0][1]);
 const m=new THREE.Mesh(g,mat);m.frustumCulled=false;let cur=0;
 m.coarse=n=>{n=Math.min(n,lod.length-1);if(n!==cur){cur=n;g.setDrawRange(lod[n][0],lod[n][1])}};
 const bind=()=>{const ib=new THREE.InstancedInterleavedBuffer(L.a,NF,1);ib.setUsage(THREE.DynamicDrawUsage);for(let k=0;k<8;k++)g.setAttribute('a'+k,new THREE.InterleavedBufferAttribute(ib,4,k*4));m.userData.ib=ib;m.userData.arr=L.a};
 bind();g.instanceCount=L.n;
 m.sync=(from=0,count=L.n)=>{if(m.userData.arr!==L.a){g.dispose();bind()}else if(count>0){const ib=m.userData.ib,r=ib.updateRanges;let lo=from*NF,hi=lo+count*NF;
  if(r.length>=48){for(const q of r){if(q.start<lo)lo=q.start;if(q.start+q.count>hi)hi=q.start+q.count}ib.clearUpdateRanges()}
  ib.addUpdateRange(lo,hi-lo);ib.needsUpdate=true}g.instanceCount=L.n};
 return m}
/* every material made here. A world with mist has it compiled into them (MIST): the others do not reckon it at all. A set of shaders is built once and kept */
const MATS=[];
export function weather(mist){for(const m of MATS)if(!!m.defines.MIST!==mist){if(mist)m.defines.MIST=1;else delete m.defines.MIST;m.needsUpdate=true}}
/* where the picture is stretched over more pixels than it has (resize in paint.js), the slope of the paint is reckoned for every pixel by itself (FINE in FS) */
export let FINE=false;
export function fine(on){if(on===FINE)return;FINE=on;for(const m of MATS)if(m.defines.MINPX){if(on)m.defines.FINE=1;else delete m.defines.FINE;m.needsUpdate=true}}
export function strokeMat(common,kinds,{blend=false,add=false,depthTest=true,depthWrite=!blend&&!add,minPx=1.5,uniforms=null}={}){const defines={MINPX:minPx.toFixed(1)};kinds.forEach(k=>{const[n,v]=k.split(' ');defines[n]=v||1});if(blend||add)defines.BLEND=1;if(add)defines.ADD=1;if(FINE)defines.FINE=1;
 const m=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,uniforms:uniforms?{...U,...uniforms}:U,vertexShader:common+VS,fragmentShader:common+FS,defines,side:THREE.DoubleSide,transparent:true,depthTest,depthWrite});
 m.forceSinglePass=true;
 if(blend||add){m.blending=THREE.CustomBlending;m.blendEquation=THREE.AddEquation;m.blendSrc=THREE.OneFactor;m.blendDst=THREE.OneMinusSrcAlphaFactor;m.blendSrcAlpha=THREE.OneFactor;m.blendDstAlpha=THREE.OneMinusSrcAlphaFactor}
 else{m.blending=THREE.NoBlending;m.alphaToCoverage=true}
 MATS.push(m);return m}
/* a plain surface under the strokes, sharing the same air and wash */
export function plainMat(common,vs,fs,o={}){const{uniforms,...rest}=o;
 const m=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,uniforms:uniforms?{...U,...uniforms}:U,vertexShader:common+vs,fragmentShader:common+OUT+fs,defines:{},transparent:true,blending:THREE.NoBlending,side:THREE.DoubleSide,...rest});m.forceSinglePass=true;MATS.push(m);return m}
