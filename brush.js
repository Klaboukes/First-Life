// First Life, the brush: one shader that turns a stroke into paint. paint.js decides what is painted where.
// A stroke is a curved ribbon pinned to the world, with its own bristles, two pigments and the second at which
// it is put down. It draws itself on from its start, has body that catches light from the upper left, and
// shines while it is wet. Nothing here knows about the game.
import * as THREE from 'three';

export const NF=32;   /* numbers per stroke */
/* 0-2 start, 3 width | 4-6 control point, 7 seed | 8-10 end, 11 birth | 12-14 pigment one, 15 shape
   16-18 pigment two, 19 dryness | 20-22 the surface it lies on (none: it faces the eye), 23 opacity
   24, 25 sway of the two ends (24 below zero: a petal that folds up and opens again, see WORLD in the vertex shader), 26 light coming through, 27 glows (less haze)
   28-30 the colour it had before (REPAINT) or 28 the second it is wiped away (MORTAL), 31 has an old colour
   shape: 0 flat brush, 1 flick (loaded start, pointed end), 2 leaf (pointed both ends), 3 dab, 4 soft glaze, 5 soft round light */
export function layer(max){return{a:new Float32Array(max*NF),n:0,max}}
export function room(L,n){if(L.n+n<=L.max)return;let m=L.max;while(m<L.n+n)m=Math.ceil(m*1.6)+64;const a=new Float32Array(m*NF);a.set(L.a.subarray(0,L.n*NF));L.a=a;L.max=m;L.grown=true}
let SEEDN=0;
export const nextSeed=()=>(SEEDN=(SEEDN+.6180339887)%1);
/* one stroke from three points on the curve: start, middle, end */
export function put(L,x0,y0,z0,xm,ym,zm,x2,y2,z2,w,c1,c2,shape,birth,dry,op,seed){
 if(L.n>=L.max)return-1;const a=L.a,i=L.n++*NF;
 a[i]=x0;a[i+1]=y0;a[i+2]=z0;a[i+3]=w;
 a[i+4]=2*xm-.5*(x0+x2);a[i+5]=2*ym-.5*(y0+y2);a[i+6]=2*zm-.5*(z0+z2);a[i+7]=seed===undefined?nextSeed():seed;
 a[i+8]=x2;a[i+9]=y2;a[i+10]=z2;a[i+11]=birth||0;
 a[i+12]=c1[0];a[i+13]=c1[1];a[i+14]=c1[2];a[i+15]=shape||0;
 a[i+16]=c2[0];a[i+17]=c2[1];a[i+18]=c2[2];a[i+19]=dry===undefined?.5:dry;
 a[i+20]=0;a[i+21]=0;a[i+22]=0;a[i+23]=op===undefined?1:op;
 a[i+24]=0;a[i+25]=0;a[i+26]=0;a[i+27]=0;a[i+28]=0;a[i+29]=0;a[i+30]=0;a[i+31]=0;return i}
/* the extras, set on the stroke that put() just returned */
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

/* Shared by every material. uAir runs from the brown haze of a world without oxygen (0) to clear air (1). */
export const U={uTime:{value:0},uT0:{value:0},uMirror:{value:1},uWash:{value:1},uTone:{value:1},uRes:{value:new THREE.Vector2(1,1)},uSun:{value:new THREE.Vector3(0,1,0)},tNoise:{value:noiseTex()},
 tRefl:{value:null},tH:{value:null},tFx:{value:null},uSea:{value:0},uUnder:{value:0},uAir:{value:1},uDust:{value:0},tIce:{value:null},uWaterC:{value:new THREE.Vector3(.012,.045,.065)},
 /* under water (paint.js sets them, from the look and the air): the water far down, the water with the light in it, a beam of the sun in it, the way the sun stands as seen from
    there, and the height the sea bed goes over to outside the map */
 uDeep:{value:new THREE.Vector3()},uLit:{value:new THREE.Vector3()},uBeam:{value:new THREE.Vector3()},uSunW:{value:new THREE.Vector3(0,1,0)},uBed:{value:-30},
 uHaze:{value:.0019},uRing:{value:new THREE.Vector4(0,0,0,0)},uStorm:{value:0},uStormT:{value:0},
 uRipple:{value:.8},uRelief:{value:1.7},uExpo:{value:.8},uGlow:{value:.6},uFlash:{value:0},uLod:{value:new THREE.Vector2(1e6,1e6)},
 /* the light of this world (paint.js sets them): the eighteen colours of its sky, in the order skyBase and skyCol take them,
    and what its sun does to the warm accents (surf, light through a leaf, rays under water). The values here are the golden hour. */
 uSky:{value:new Float32Array([.33,.20,.14, .26,.22,.42, 1.02,.52,.13, .95,.44,.13, .25,.15,.11, .09,.15,.40, .60,.30,.13, .44,.22,.36, .12,.078,.06, .022,.065,.21,
  .9,.36,.08, 1.5,.9,.35, .10,.07,.06, .075,.07,.17, .30,.11,.14, .66,.36,.2, .62,.27,.26, 1.35,.62,.2])},uTint:{value:new THREE.Vector3(1,1,1)}};

export const OUT='layout(location=0) out highp vec4 oCol;';
export const commonGLSL=(WS,HN)=>/* glsl */`
uniform float uTime,uT0,uMirror,uWash,uTone,uHaze,uSea,uUnder,uAir,uDust;uniform vec2 uRes;uniform vec3 uSun,uWaterC,uTint,uSky[18],uDeep,uLit,uBeam,uSunW;uniform float uBed;uniform sampler2D tNoise,tH,tFx,tIce;
float sq(float x){return x*x;}
const vec3 CANVAS=vec3(.21,.165,.115);const float WS=${WS.toFixed(1)},HN=${HN.toFixed(1)};
/* the wash: thin umber at first, values only; it takes its colour as the strokes arrive */
vec3 wash(vec3 c,float w){float l=dot(c,vec3(.3,.5,.2));return mix(CANVAS,mix(vec3(1.5,1.08,.72)*l,c,uTone),w);}
float iceAt(vec2 p){vec2 u=p/WS+.5;return smoothstep(.38,.62,textureLod(tIce,clamp(u,0.,1.),0.).r+(textureLod(tNoise,p*.011,0.).r-.5)*.5);}
/* outside the map the sea bed goes on: from the height at the edge over to uBed, and down in a long slope (bedH in paint.js has the same rule) */
float groundH(vec2 p){vec2 q=clamp(p,-WS*.5,WS*.5);float d=distance(p,q),h=textureLod(tH,((q/WS+.5)*(HN-1.)+.5)/HN,0.).r;return d>0.?mix(uBed,h,exp(-d/45.))-d*.1:h;}
/* the clear sky. In the golden hour: gold and rose toward the sun, lilac away from it, deep blue overhead; before there is
   oxygen, ochre and umber. uSky: 0-3 the horizon (away from the sun without and with oxygen, toward it without and with),
   4-7 the band above it in the same order, 8, 9 overhead, 10 the glow round the sun, 11 its core, 12-14 the dark of a cloud
   (without oxygen, with, near the sun), 15-17 its bright side */
vec3 skyBase(vec3 d){float h=clamp(d.y,0.,1.),s=max(dot(d,uSun),0.);
 /* clamped: straight away from the sun the sum can come out a hair below 0, and pow of that is not a number */
 float side=clamp(.5+.5*dot(normalize(d.xz+vec2(1e-4)),normalize(uSun.xz)),0.,1.);
 vec3 hor=mix(mix(uSky[0],uSky[1],uAir),mix(uSky[2],uSky[3],uAir),pow(side,1.6));
 vec3 mid=mix(mix(uSky[4],uSky[5],uAir),mix(uSky[6],uSky[7],uAir),pow(side,1.3)*.9);
 vec3 zen=mix(uSky[8],uSky[9],uAir);
 vec3 c=mix(hor,mid,smoothstep(0.,.13,h));c=mix(c,zen,smoothstep(.05,.5,h));
 c+=uSky[10]*pow(s,10.)*.55+uSky[11]*pow(s,90.);
 return mix(c,vec3(.115,.085,.07)*(1.+3.*pow(s,5.)),min(uDust,1.)*.82);}
float cloudDen(vec3 d,float t){vec2 uv=d.xz/(max(d.y,0.)+.16)*.13+vec2(t*.0016,t*.0006);
 return textureLod(tNoise,uv,0.).r*.62+textureLod(tNoise,uv*2.7+.31,0.).g*.28+textureLod(tNoise,uv*6.3+.7,0.).b*.1;}
/* the sky with its clouds, lit from below by a sun that is nearly down */
vec3 skyCol(vec3 d,float t){vec3 c=skyBase(d);float n=cloudDen(d,t);
 float cov=smoothstep(.55,.70,n)*smoothstep(-.01,.09,d.y);
 float n2=cloudDen(normalize(d+uSun*.07-vec3(0.,.03,0.)),t);
 float l=clamp((n-n2)*7.+.42,0.,1.),s=max(dot(d,uSun),0.);cov*=1.-.85*pow(s,14.);
 vec3 dark=mix(mix(uSky[12],uSky[13],uAir),uSky[14],pow(s,2.5));
 vec3 bright=mix(mix(uSky[15],uSky[16],uAir),uSky[17],pow(s,2.5));
 return mix(c,mix(dark,bright,l*l)*(1.-.6*min(uDust,1.)),cov*.94);}
/* what lies between the eye and a thing: air, thicker low down and warm toward the sun, or water */
/* what the water looks like in a direction, from an eye in it: lighter upward and toward the sun, and dimmer the deeper the eye is. All that is more
   than some fifty units away is this colour */
vec3 waterFog(vec3 d){float k=exp(-max(uSea-cameraPosition.y-d.y*20.,0.)*.026);
 return mix(uDeep,uLit,smoothstep(-.8,.55,d.y)*(.25+.75*k))*(.4+.6*k)+uBeam*pow(max(dot(d,uSunW),0.),5.)*.55*k;}
/* the surface seen from below: touches of light on the water's own colour, and right overhead the sky itself. n: 0 to 1, how much of the light this place takes */
vec3 ceiling(vec3 d,float n){vec3 s=skyBase(normalize(vec3(d.x,.3+.5*d.y,d.z)));
 return mix(uLit*(.72+.6*n),s*.8+uLit*.4,smoothstep(.4,.95,n)*.55+smoothstep(.5,.9,d.y+(n-.5)*.2)*.3)+uBeam*pow(max(dot(d,uSunW),0.),14.)*2.*n;}
/* the net of light that the surface throws on the sea bed: where two slow noises are alike, a line of light */
float lightNet(vec2 p){float a=texture(tNoise,p*.05+vec2(uTime*.0045,uTime*.003)).r,b=texture(tNoise,p*.064+vec2(.37-uTime*.004,uTime*.005)).g;return sq(smoothstep(.5,1.,1.-abs(a-b)*4.));}
/* the water's own colour seen from above: over the shallows the light that comes up again from the sand, over the deep the dark of it. shoal: 1 at the shore, 0 over the deep */
float shoal(float depth){return exp(-sq(max(depth,0.)/6.5));}
vec3 waterBody(float depth){return mix(uWaterC,uLit*.55,.8*shoal(depth));}
vec3 hazed(vec3 c,vec3 p){vec3 v=p-cameraPosition;float d=length(v);v/=d;
 if(uUnder>.5)return mix(c*mix(vec3(1.),uLit/max(dot(uLit,vec3(.3,.5,.2)),.01),.3),waterFog(v),1.-exp(-sq(d/27.)));
 {float dp=max(uSea-p.y,0.);c=mix(c,waterBody(dp),1.-exp(-dp*.12));}
 float f=1.-exp(-d*uHaze*(1.+3.*uDust)*(.3+.7*exp(-abs(p.y-uSea)*.022)));
 return mix(c,skyBase(normalize(vec3(v.x,.035,v.z)))*.92,f);}
`;

const VS=/* glsl */`
in vec4 a0;in vec4 a1;in vec4 a2;in vec4 a3;in vec4 a4;in vec4 a5;in vec4 a6;in vec4 a7;
uniform sampler2D tRefl;uniform vec4 uRing;uniform float uRipple,uStorm,uStormT;uniform vec2 uLod;
out vec2 vUV;flat out vec3 vC1;flat out vec3 vC2;flat out vec3 vOld;flat out vec4 vP;flat out vec4 vQ;flat out float vPx;out float vY;
#ifdef REPAINT
flat out vec3 vOld2;
#endif
#ifdef LENS
flat out float vLens;
#endif
#ifdef FORM
out vec2 vF;
#endif
#ifdef GROUND
out vec3 vG;
#endif
#ifdef SOFT
out vec3 vS;flat out vec2 vSoft;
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
 float surf=0.,deep=99.;
 vec3 A=a0.xyz,C=a1.xyz,B=a2.xyz,N=a5.xyz;float w=a0.w,seed=a1.w,birth=a2.w,shape=a3.w,op=a5.w,hasOld=0.;
 vec3 c1=a3.rgb,c2=a4.rgb,old=vec3(0.),old2=vec3(0.);
 float dur=.45+.8*h11(seed*3.7);
#ifdef SKY
#ifdef AURORA
 birth+=uStormT;op*=uStorm*(.68+.32*sin(uTime*.45+seed*40.));dur*=4.;
#elif defined(DEEP)
 /* the far water for an eye under the surface: a shell of broad touches round it, all of them the water's own colour, a little lighter or darker */
 {float per=40.+50.*h11(seed*9.1),tt=uTime+per*h11(seed*4.7),cyc=floor(tt/per);birth=uTime-(tt-cyc*per);hasOld=1.;dur*=4.;c1=waterFog(normalize(A+2.*C+B));
  old=c1*(1.+(h11(seed*2.3+(cyc-1.)*.37)-.5)*.15);c1*=1.+(h11(seed*2.3+cyc*.37)-.5)*.15;c2=c1*1.07;}
#else
 birth+=uT0;
 if(shape<2.5){vec3 dm=normalize(A+2.*C+B);
  float per=85.+80.*h11(seed*9.1),tt=uTime-birth,cyc=floor(tt/per);if(tt<0.)op=0.;
  birth+=cyc*per;hasOld=cyc>.5?1.:0.;
  c1=skyCol(dm,birth)*(1.+(h11(seed*2.3+cyc*.37)-.5)*.16);old=skyCol(dm,birth-per)*(1.+(h11(seed*2.3+(cyc-1.)*.37)-.5)*.16);
  c2=c1*vec3(1.09,1.05,1.);dur*=2.2;}
 else{c1*=1.-.75*min(uDust,1.);c2*=1.-.75*min(uDust,1.);}
#endif
#ifdef DEEP
 A=cameraPosition+A*46.;B=cameraPosition+B*46.;C=cameraPosition+C*46.;w*=46.;
#else
 vec3 mf=vec3(1.,uMirror,1.);A=cameraPosition+A*mf*5000.;C=cameraPosition+C*mf*5000.;B=cameraPosition+B*mf*5000.;w*=5000.;
#endif
#endif
#ifdef WATER
 /* flecks live in a tile that repeats round the eye: a0 = place in the tile, length, width; a1 = bow, turn; a2 = tile, near edge, far edge */
 {float T=a2.x;vec2 ctr=a0.xy;ctr+=floor((cameraPosition.xz-ctr)/T+.5)*T;
  vec3 Mw=vec3(ctr.x,uSea+.04,ctr.y);float dc=distance(Mw,cameraPosition),len=a0.z*clamp(dc/(a2.z*.45),.45,1.6);w*=clamp(dc/(a2.z*.45),.45,1.6);
  op*=smoothstep(a2.y*.72,a2.y,dc)*(1.-smoothstep(a2.z*.8,a2.z,dc));
  float depth=uSea-groundH(ctr);deep=depth;float k=1.-smoothstep(.15,2.4,depth);if(depth<.06)op=0.;
  /* surf: where the water runs out, some of the flecks turn into pale touches laid along the shore */
  surf=(1.-smoothstep(.12,.9,depth))*step(.2,fract(seed*7.13));vec2 g=vec2(0.);
  if(surf>0.){g=vec2(groundH(ctr+vec2(1.2,0.))-groundH(ctr-vec2(1.2,0.)),groundH(ctr+vec2(0.,1.2))-groundH(ctr-vec2(0.,1.2)));surf*=smoothstep(.05,.22,length(g));}   /* only where the ground slopes: not all over a flat sandbank */
  len*=mix(mix(1.,.4,k),1.05,surf);w*=mix(1.,.6,surf);if(surf>0.)len=mix(len,min(len,7.),surf);op*=mix((1.-.7*k)*(1.-.55*shoal(depth)),.72,surf)*(1.-iceAt(ctr));if(k>0.)shape=surf>.4?0.:2.;
  vec2 vh=normalize(ctr-cameraPosition.xz+vec2(1e-4)),dr=vec2(-vh.y,vh.x);dr=dr*cos(a1.y)+vec2(-dr.y,dr.x)*sin(a1.y);
  if(surf>0.){
   if(dot(g,g)>1e-6){vec2 tc=normalize(vec2(-g.y,g.x));if(dot(tc,dr)<0.)tc=-tc;dr=normalize(mix(dr,tc,surf)+vec2(1e-5));}}
  A=Mw-vec3(dr.x,0.,dr.y)*len*.5;B=Mw+vec3(dr.x,0.,dr.y)*len*.5;C=Mw+vec3(-dr.y,0.,dr.x)*a1.x*len;N=vec3(0.,1.,0.);birth=a2.w+uT0;}
#endif
#ifdef BEAM
 /* a beam of light in the water: it comes down from the surface the way the sun shines through it, in a tile that repeats round the eye (a0: place in the
    tile, its size; a1: how long). It comes and goes slowly, and is gone near the eye, far off and deep down */
 {vec2 ctr=a0.xy;ctr+=floor((cameraPosition.xz-ctr)/a0.z+.5)*a0.z;A=vec3(ctr.x,uSea-.2,ctr.y);B=A-uSunW*a1.x;C=(A+B)*.5;
  float q=distance(C.xz,cameraPosition.xz),l=.5+.5*sin(uTime*(.1+.09*h11(seed*3.1))+seed*47.);
  op*=l*l*smoothstep(4.,13.,q)*(1.-smoothstep(28.,42.,q))*exp(-max(uSea-cameraPosition.y,0.)*.045);c1=uBeam;c2=uBeam*1.15;birth=-1e3;}
#endif
#ifdef WORLD
 float ph=A.x*.031+A.z*.023;
 vec2 sw=vec2(sin(uTime*.7+ph),cos(uTime*.53+ph*1.3))*(.55+.45*sin(uTime*.19+ph*.5));
 float s0=max(a6.x,0.);
 /* a petal (its first sway is below zero): it stands up against its fellows and lies open again, once in three minutes and over twenty seconds, a field of them in a slow wave */
 if(a6.x<0.){float f=smoothstep(-.35,.35,sin(uTime*.035+ph*6.))*min(1.,-a6.x)*.92;B=mix(B,A+vec3(0.,distance(A,B),0.),f);C=mix(C,A+vec3(0.,distance(A,C),0.),f);}
 A.xz+=sw*s0;B.xz+=sw*a6.y;C.xz+=sw*(s0+a6.y)*.5;
 vec3 M=A*.25+C*.5+B*.25,vd=normalize(M-cameraPosition);
#ifdef GROUND
 if(uUnder>.5&&distance(M,cameraPosition)>70.){gl_Position=vec4(2.,2.,2.,1.);return;}   /* out of sight in the water: the flat tone under it is enough */
#endif
#ifdef THIN
 /* low growth thins out with the distance, each mark at a distance of its own (from its seed), so there is no ring where it stops;
    what is gone is dropped here, before the work on its colour */
 op*=1.-smoothstep(uLod.x,uLod.y,distance(M,cameraPosition)*(.85+.3*fract(seed*5.31)));
 if(op<=.004){gl_Position=vec4(2.,2.,2.,1.);return;}
#endif
#ifdef LENS
 /* before the lens a living mark fades: from the eye to the nearest point of it is less than some three times its own size (the mean of its length and
    its width), so that a wing, an arm of a jelly or a leaf that passes close by never hangs across the picture. LENS is a factor on that (LENS .4: nearer). It does not turn
    see-through but runs dry, in the fragment shader: a leaf that one saw the land through, for as long as the eye stayed there, looked like a ghost. pick in paint.js has the same rule */
 {vec3 ab=B-A,e=cameraPosition-A;float r=sqrt(w*length(ab));vLens=smoothstep(LENS*(.35+.55*r),LENS*(1.2+2.6*r),distance(e,ab*clamp(dot(e,ab)/max(dot(ab,ab),1e-6),0.,1.)));
 if(vLens<=.004){gl_Position=vec4(2.,2.,2.,1.);return;}}
#endif
#ifdef FAR
 birth+=uT0;
 c1=mix(c1,skyBase(normalize(vec3(vd.x,.03,vd.z))),a6.z);c2=mix(c2,skyBase(normalize(vec3(vd.x,.03,vd.z))),a6.z);
#else
#ifdef REPAINT
 /* one old colour is kept. The two pigments differ by the same factor at every repainting, which gives the other */
 old=a7.rgb;hasOld=a7.w;old2=old*(dot(c2,vec3(1.))/max(dot(c1,vec3(1.)),1e-4));
#endif
#ifdef MORTAL
 if(a7.x>0.)op*=1.-smoothstep(0.,2.5,uTime-a7.x);
#endif
#ifdef GROUND
 /* what an impact or an eruption left: scorched ground, lava that is still bright, the shock running outward */
 {vec4 fx=textureLod(tFx,M.xz/WS+.5,0.);vec3 soot=vec3(.014,.011,.012);float fl=.7+.3*sin(uTime*.8+seed*50.);
  vec3 hot=vec3(2.8,.72,.1)*fx.g*fx.g*fl+uRing.w*exp(-sq((length(M.xz-uRing.xy)-uRing.z)/5.))*vec3(1.6,1.2,.7);
  c1=mix(c1,soot,fx.r*.92)+hot;c2=mix(c2,soot,fx.r*.85)+hot*1.25;old=mix(old,soot,fx.r*.92)+hot;old2=mix(old2,soot,fx.r*.85)+hot*1.25;}
#endif
 float dim=1.-.55*min(uDust,1.);
 vec3 thru=(1.+a6.z*pow(max(dot(vd,uSun),0.),3.)*vec3(1.5,1.2,.4)*uTint)*mix(dim,1.,a6.w);c1*=thru;c2*=thru;old*=thru;old2*=thru;
 float hz=1.-.6*a6.w;c1=mix(c1,hazed(c1,M),hz);c2=mix(c2,hazed(c2,M),hz);old=mix(old,hazed(old,M),hz);old2=mix(old2,hazed(old2,M),hz);
#ifdef LOD
 op*=1.-smoothstep(uLod.x,uLod.y,distance(M,cameraPosition));
#endif
#ifdef SUBMERGE
 if(uUnder>.5&&min(A.y,B.y)>uSea+.3){gl_Position=vec4(2.,2.,2.,1.);return;}
 /* seen from the air, a thing under water sinks out of sight with its depth */
#ifdef SHOAL
 if(uUnder<.5)op*=exp(-max(uSea-M.y,0.)*.1);   /* a reef is what one sees best through the water */
#else
 if(uUnder<.5)op*=exp(-max(uSea-M.y,0.)*.17);
#endif
#endif
#endif
#endif
#ifdef WATER
 vec3 M=A*.25+C*.5+B*.25;
 float per=9.+12.*h11(seed*9.1),tt=uTime-birth,cyc=floor(tt/per);if(tt<0.)op=0.;
 birth+=cyc*per;hasOld=cyc>.5?1.:0.;
 vec3 pale=vec3(.84,.6,.42)*uTint*(1.-.5*min(uDust,1.))*(.8+.35*h11(seed*5.3));
 if(uUnder>.5){vec3 vd=normalize(M-cameraPosition);float r1=h11(seed*5.3+cyc*.61),r2=h11(seed*5.3+(cyc-1.)*.61);   /* from below: the light of the sky on it */
  c1=hazed(ceiling(vd,r1),M)*(.9+.2*r1);old=hazed(ceiling(vd,r2),M)*(.9+.2*r2);c2=c1*1.1;}
 else{c1=hazed(mix(waterCol(M,seed+cyc*.61,deep),pale,surf*.62),M);old=hazed(mix(waterCol(M,seed+(cyc-1.)*.61,deep),pale,surf*.62),M);c2=c1*1.12;}
#endif
#ifndef SKY
 A.y=uSea+(A.y-uSea)*uMirror;C.y=uSea+(C.y-uSea)*uMirror;B.y=uSea+(B.y-uSea)*uMirror;N.y*=uMirror;
#endif
 float t=position.x;vec3 p=bez(A,C,B,t),tg=normalize(mix(C-A,B-C,t)+vec3(1e-5,2e-5,0.));
 vec3 vc=cameraPosition-p;float dist=length(vc);vc/=dist;
 vec3 n=dot(a5.xyz,a5.xyz)>.01?N:vc;
 vec3 sd=cross(tg,n);float sl=length(sd);sd=sl>1e-4?sd/sl:vec3(0.);
 float L=(length(C-A)+length(B-C)+length(B-A))*.5;
 /* never thinner than a pixel or so: a mark that small is thinned out instead, so it cannot sparkle */
 float ppu=uRes.y*.5*projectionMatrix[1][1]/max(dist,.1),k=max(1.,float(MINPX)/max(w*ppu,1e-4));
 if(op<=.004){gl_Position=vec4(2.,2.,2.,1.);return;}
 w*=k;op/=k;vPx=w*ppu;
 p+=sd*(position.y*w*.5*prof(t,shape));
 vY=uSea+(p.y-uSea)*uMirror;
#ifdef GROUND
 vG=p;
#endif
#ifdef SOFT
 vS=vec3(p.x,vY,p.z);vSoft=vec2(a7.x,max(a7.y,
#ifdef LENS
 1.-vLens
#else
 0.
#endif
 ));
#endif
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 float front=(uTime-birth)/dur;
 vUV=vec2(position.y,t);vC1=c1;vC2=c2;vOld=old;
#ifdef REPAINT
 vOld2=old2;
#endif
#ifdef FORM
 /* which way the mark runs on the picture, for the light on a rounded body */
 vF=vec2(dot((viewMatrix*vec4(sd,0.)).xy,vec2(-.35,.94)),dot((viewMatrix*vec4(tg,0.)).xy,vec2(-.35,.94)));
#endif
 vP=vec4(L/w,seed,front,exp(-max(uTime-birth-dur,0.)/9.));vQ=vec4(shape,a4.w,op,hasOld);
}`;

const FS=/* glsl */`
layout(location=0) out highp vec4 oCol;
uniform float uRelief;
in vec2 vUV;flat in vec3 vC1;flat in vec3 vC2;flat in vec3 vOld;flat in vec4 vP;flat in vec4 vQ;flat in float vPx;in float vY;
#ifdef REPAINT
flat in vec3 vOld2;
#endif
#ifdef LENS
flat in float vLens;
#endif
#ifdef FORM
in vec2 vF;
#endif
#ifdef GROUND
in vec3 vG;
#endif
#ifdef SOFT
in vec3 vS;flat in vec2 vSoft;
#endif
void main(){
 if(uMirror<0.&&vY<uSea)discard;
#ifndef SKY
 if(uUnder>.5&&vY>uSea+.3)discard;   /* from under water the surface is a ceiling: nothing shows over it */
#endif
 float u=vUV.x,v=vUV.y,asp=vP.x,seed=vP.y,front=vP.z,wet=vP.w,shape=vQ.x,dry=vQ.y,op=vQ.z;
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
#ifdef SOFT
  /* a puff of smoke (vSoft.x, how far above the ground it ends, is above zero) is large and faces the eye. Seen through, as it thins out near
     the eye or at the end of its life, it was a sheet of glass standing on the slope; run dry, its bristles were blocks. So it is eaten from its
     edges inward with a ragged edge, by vSoft.y (from the stroke, and LENS), until nothing is left. Where it goes into the ground it would be cut
     off along a straight line, the edge of a card on the flank of a cone: it ends instead with a ragged edge some way above the ground */
  if(vSoft.x>0.){
   a*=smoothstep(0.,.3,min(e,min(v,1.-v)*2.*asp)-vSoft.y*1.35+(nw.g-.5)*.36+(nb.r-.5)*.22);
   a*=smoothstep(0.,.3,(vS.y-groundH(vS.xz))/vSoft.x-.3+(nw.r-.5)*.5+(nb.b-.5)*.2);}
  else
#endif
  {
#ifdef LENS
  load=mix(-.3,load,vLens);   /* before the lens the brush runs dry: the mark comes apart into bristles, and is never a veil that one sees through */
#endif
  }
  a*=smoothstep(nb.g-.09,nb.g+.09,load+.12);}
#ifdef LENS
 if(shape>2.5)a*=vLens;
#endif
 /* the stroke being drawn: paint only behind the moving tip */
 float fr=smoothstep(.025,-.025,v+(nb.b-.5)*.07-front);
 vec3 col=mix(vC1,vC2,smoothstep(.34,.66,nw.a))*(.9+.2*nb.r);
#ifdef REPAINT
 /* ground painted over: the old paint keeps its two pigments where they were, and it is dry, only the new paint shines */
 vec3 was=mix(vOld,vOld2,smoothstep(.34,.66,nw.a));wet*=fr;
#else
 vec3 was=vOld;
#endif
 if(vQ.w>.5)col=mix(was*(.9+.2*nb.r),col,fr);else a*=fr;
 /* body of the paint, lit from the upper left like a picture on a wall */
 float h=a*(.4+.6*nb.r)+.3*a*smoothstep(.5,.15,e);
 /* a small mark has no body to speak of: without this, far strokes turn to hair. Small is what it measures on the
    picture, across or along: ground seen at a flat angle is a few pixels high however near it lies, and body on
    that is a comb of light and dark rows that crawls when the eye moves */
 float px=min(vPx,min(2./max(length(vec2(dFdx(u),dFdy(u))),1e-4),1./max(length(vec2(dFdx(v),dFdy(v))),1e-4)));
 float rel=clamp(dot(vec2(dFdx(h),dFdy(h)),vec2(.6,-.8))*uRelief,-.3,.34)*smoothstep(5.,22.,px);
 col*=1.+rel;col+=wet*smoothstep(.1,.3,rel)*.22*(col+.1);
#ifdef FORM
 /* a body, not a cut-out: lighter where the mark turns up to the light, darker underneath */
 if(shape<3.5)col*=1.+.3*clamp((u*vF.x+(v*2.-1.)*asp*vF.y)/max(asp,1.),-1.,1.);
#endif
#ifdef GROUND
 if(uUnder>.5){float d=distance(vG,cameraPosition);col+=(col*.9+.015)*uBeam*lightNet(vG.xz)*3.4*exp(-d*.045-max(uSea-vG.y,0.)*.05);}
#endif
 a*=op;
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
 /* three.js sends the ranges of a mesh only when it draws it, so a mesh that is not drawn for an hour (the reefs while none is near) would gather
    ranges without end and sort them all in the frame it shows again: past 48 they become one range over all of them */
 m.sync=(from=0,count=L.n)=>{if(m.userData.arr!==L.a){g.dispose();bind()}else if(count>0){const ib=m.userData.ib,r=ib.updateRanges;let lo=from*NF,hi=lo+count*NF;
  if(r.length>=48){for(const q of r){if(q.start<lo)lo=q.start;if(q.start+q.count>hi)hi=q.start+q.count}ib.clearUpdateRanges()}
  ib.addUpdateRange(lo,hi-lo);ib.needsUpdate=true}g.instanceCount=L.n};
 return m}
export function strokeMat(common,kinds,{blend=false,add=false,depthTest=true,depthWrite=!blend&&!add,minPx=1.5,uniforms=null}={}){const defines={MINPX:minPx.toFixed(1)};kinds.forEach(k=>{const[n,v]=k.split(' ');defines[n]=v||1});if(blend||add)defines.BLEND=1;if(add)defines.ADD=1;
 const m=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,uniforms:uniforms?{...U,...uniforms}:U,vertexShader:common+VS,fragmentShader:common+FS,defines,side:THREE.DoubleSide,transparent:true,depthTest,depthWrite});
 m.forceSinglePass=true;
 if(blend||add){m.blending=THREE.CustomBlending;m.blendEquation=THREE.AddEquation;m.blendSrc=THREE.OneFactor;m.blendDst=THREE.OneMinusSrcAlphaFactor;m.blendSrcAlpha=THREE.OneFactor;m.blendDstAlpha=THREE.OneMinusSrcAlphaFactor}
 else{m.blending=THREE.NoBlending;m.alphaToCoverage=true}
 return m}
/* a plain surface under the strokes, sharing the same air and wash */
export function plainMat(common,vs,fs,o={}){const{uniforms,...rest}=o;
 const m=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,uniforms:uniforms?{...U,...uniforms}:U,vertexShader:common+vs,fragmentShader:common+OUT+fs,transparent:true,blending:THREE.NoBlending,side:THREE.DoubleSide,...rest});m.forceSinglePass=true;return m}
