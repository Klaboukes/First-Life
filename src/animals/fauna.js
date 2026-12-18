// The animals: a few strokes each, painted again every frame where they are by then. Herds graze and amble over the open land,
// birds cross the sky in lines or sail on the air, waders stand in the shallows, swans and ducks paddle on the water, and far out a whale shows
// its back now and then. Under water fish go round in schools or hang over a coral, rays and turtles glide, jellyfish drift.
// Nobody is in a hurry.
import {TAU,SEA,WS,lerp,smooth,mul,mix3,mkRng,grownAt,diet} from '../world/world.js';
import {layer,put,lie,strokeMesh,strokeMat,U} from '../paint/brush.js';
import {crownFoot} from '../plants/trees.js';
import {W,T0,H,nrm,lit,shadeAt,groundAlb,snowAt,SUNH,SHL,UNDER,SURF,cam,cF,hooks,hang,COMMON,LIGHT} from '../paint/paint.js';
import {FAUNA,ashore} from '../world/nature.js';
import {amble,beast,feed,mouth,reachTop,travel} from './beasts.js';
import {wade,wader} from './waders.js';
import {paddle,swimmer} from './swimmers.js';
import {glide,glider,pulse,jelly,glideSpeed} from './gliders.js';
import {school,swim,fish,fishSpeed,crowded} from './fishes.js';
import {fly,flier,heading,lead,stops} from './fliers.js';
import {surface,cetacean,blows,water,splash,shade,SHOWS,underSpine,isWhale,whaleFrame} from './whales.js';

const SC=1,BS=1;   /* animals and birds are painted at their true size: far off they are small, or hidden, and the eye looks closer now and then (main.js) */
const bodyMat=strokeMat(COMMON,['WORLD','FORM']),softMat=strokeMat(COMMON,['WORLD'],{blend:true,minPx:2});
const AL=layer(3000),CL=layer(600),PL=layer(300);
const aM=hang(strokeMesh(AL,bodyMat,6),7.2),cM=hang(strokeMesh(CL,softMat,4),4.6),pM=hang(strokeMesh(PL,softMat,4),7.3);
/* the birds on the water, cut where they meet it (FLOAT), and what the water takes from them: a wake, rings. That lies on the water, after it is painted, and not in its mirror */
const SL=layer(1500),WL=layer(800),sM=hang(strokeMesh(SL,strokeMat(COMMON,['WORLD','FORM','FLOAT']),6),7.2),wM=hang(strokeMesh(WL,softMat,4),6.5);
/* the jellyfish, in a layer the water shows through, painted after the bodies */
const JL=layer(1500),jM=hang(strokeMesh(JL,strokeMat(COMMON,['WORLD','FORM'],{blend:true,minPx:2}),6),7.25);
/* turtles and rays: large on the picture through the lens, so their strokes are drawn in finer pieces */
const GL=layer(600),gM=hang(strokeMesh(GL,bodyMat,10),7.2);
/* fish: their bodies bend as they swim, so their strokes too are drawn in finer pieces */
const XL=layer(12000),xM=hang(strokeMesh(XL,bodyMat,12),7.2);
/* the wings and tails of birds in the air: flat, so their strokes have no round body (fliers.js) */
const FWL=layer(2000),fwM=hang(strokeMesh(FWL,strokeMat(COMMON,['WORLD']),6),7.2);
/* whales and dolphins at the surface, cut where they meet the water (whales.js); their blows are soft, in PL */
const KL=layer(1500),kM=hang(strokeMesh(KL,strokeMat(COMMON,['WORLD','FORM','FLOAT']),8),7.2);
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
 /* a wader in the shallows stands where the water is no deeper than its legs carry it clear; a small one also on the wet shore */
 if(f==='wader')return d.hab==='shore'?e>.3&&e<3:d.hab==='meadow'?e>.9&&nrm(x,z)[1]>.92:e<(d.size<.5?.25:-.03)&&e>-Math.min(.7,.36*d.size);
 if(f==='swim')return e<-Math.max(.9,W.ice?W.ice+.35:0);
 return e<-5}

let ALL=[];
hooks.world=w=>{ALL=[];census.wary.length=census.went.length=0;const R=mkRng(w.seed*31+5);
 for(const g of w.groups){const d=g.sp.def,G={d,g,list:[],x:g.x,z:g.z,rad:g.rad,t:60+R()*120,y:null,pat:[]};
  /* a herd that grazes keeps to the grass (world.js, grownAt): it walks and moves on only where it grows. Not one that the world could put
     nowhere else, or it would stand still */
  G.fit=!g.air&&diet(d)==='grass'&&grownAt(w,g.x,g.z)>=.5?(d,x,z)=>fits(d,x,z)&&grownAt(w,x,z)>=.5:fits;
  for(let i=0;i<g.n;i++){const a={s:g.n>4&&R()<.18?.64:lerp(.88,1.12,R()),sd:R(),r:R(),r2:R(),male:R()<.4,h:R()*TAU,t:R()*20,st:0,gz:R()<.7?1:0,g:0,walk:0,ph:R()*TAU,x:0,z:0,y:0,tx:0,tz:0,sc:null,sn:UP,sx:1e9,sz:0,sv:1};
   if(!g.air){let ok=false;for(let k=0;k<14&&!ok;k++){const an=R()*TAU,rr=Math.sqrt(R())*g.rad;a.x=g.x+Math.cos(an)*rr;a.z=g.z+Math.sin(an)*rr;ok=G.fit(d,a.x,a.z)}
    if(!ok){a.x=g.x+(R()-.5)*3;a.z=g.z+(R()-.5)*3}a.y=H(a.x,a.z);a.g=d.nograze?0:a.gz}
   G.list.push(a)}
  ALL.push(G);if(diet(d)==='browse')G.twigs=twigs(w,G);
  /* a flock that comes down: the birds it is while it stands on the grass, a group of its own that is empty as long as they fly (land, below) */
  if(g.land){const wd=ashore(d);G.down={d:wd,g:{sp:{key:g.sp.key,def:wd},air:false,x:g.cx,z:g.cz,rad:8,n:g.n},of:G,list:[],x:g.cx,z:g.cz,rad:8,t:1e9,y:null,op:0,pat:[],fit:fits};ALL.push(G.down)}}
 /* in snow: the ground the wind has blown bare where the muskoxen are, and the patches that those of a herd that graze stand at */
 FOOD.on=!w.under&&(!!w.snow||w.snowline<1e8);
 if(FOOD.on)for(const G of ALL){const d=G.d;if(G.of)continue;
  /* a wader that feeds on the land finds its food where the wind has blown the ground bare, as a muskox does (waders.js) */
  if(d.form==='wader'&&d.hab!=='shallows'){bare(G,R,T0+4.5);for(const a of G.list)a.gz=0;continue}
  if(d.form!=='quad'||d.nograze)continue;if(d.bare)bare(G,R,T0+4.5);
  for(const a of G.list){if(!a.gz)continue;const S=d.size*a.s;
   /* a muskox that grazes stands on such ground from the first */
   if(d.bare){const p=FOOD.bare(G),m=mouth(d,S);if(p){const an=R()*TAU,rr=Math.sqrt(R())*Math.max(0,p.r*.7-m-.35*S),x=p.x+Math.cos(an)*rr,z=p.z+Math.sin(an)*rr;if(G.fit(d,x,z)){a.x=x;a.z=z;a.y=H(x,z)}}}
   feed(G,a,d,S,FOOD);a.g=a.gz}
  /* what is there from the first is painted on after the land */
  for(const p of G.pat)p.from=Math.max(p.from,T0+4.5)}};
/* what a herd of browsers has to eat on its ground: the shrubs, and the trees that hang low enough for it (beasts.js, twig): each [x, z, its foot, how high its leaf begins, how high it goes, half its width] */
function twigs(w,G){const o=[],r=G.rad+16,top=reachTop(G.d,G.d.size*1.1);
 for(const p of w.plants){if(Math.abs(p.x-G.x)>r+55||Math.abs(p.z-G.z)>r+55)continue;const D=w.flora[p.sp].def;if(D.form==='cactus'||w.season==='winter'&&0)continue;
  const h=lerp(D.h[0],D.h[1],p.s>.5?Math.min(1,(p.s-.5)*1.6):0),cf=D.small?null:crownFoot(D),lo=D.small||D.low?.1*h:cf?cf[0]*h:.4*h;
  if(h<G.d.size*.35||lo>top)continue;o.push([p.x,p.z,p.y,lo,h,Math.max(.3,h*(D.w||.3)*.5)])}
 return o}
hooks.mirror=on=>{cM.visible=!on;fM.visible=!on;wM.visible=!on;jM.visible=!on};

/* WHAT THE HERDS EAT IN WINTER. Where a herd grazes in snow, the snow is scraped away in patches and the lichen and the sedge under it show;
   muskoxen graze where the wind has blown the ground bare. Which animal grazes where is decided in amble (beasts.js), with this to ask.
   A patch opens over six seconds (o: how far, 0 to 1); one that no animal has used for a minute is snowed over again in forty-five, a bare
   stretch only once its herd has gone. None is ever there or gone at once. The colours are those of the ground under this world's light */
const FL=layer(800),fM=hang(strokeMesh(FL,softMat,4),4.55);
const LICHEN=[.44,.46,.36],STRAW=[.5,.41,.25],EARTH=[.15,.12,.09];
const FOOD={on:false,snow:(x,z)=>snowAt(x,z),
 /* a patch of the herd under this mouth that this animal may graze at: not a hollow another one stands at already */
 at(G,a,x,z){for(const p of G.pat)if((p.bare||!p.who||p.who===a)&&(p.bare||!G.d.bare)&&Math.hypot(p.x-x,p.z-z)<p.r*.75)return p;return null},
 dig(G,x,z,S){const d=G.d,p=patch(x,z,(.55+.15*rnd())*d.len*S,false,d.lichen);G.pat.push(p);return p},
 bare(G){const L=G.pat.filter(p=>p.bare&&p.want);return L.length?L[rnd()*L.length|0]:null},
 use(a,p){a.pat=p;p.who=a;p.want=1},
 done(a){const p=a.pat;if(p){if(p.who===a)p.who=null;p.used=NOW;a.pat=null}}};
/* bare ground for a herd of muskoxen, where it has none yet: on the rises of its ground, where the wind takes the snow off */
function bare(G,R,from){const d=G.d,n=Math.ceil(G.list.length/2)+1;let k=G.pat.filter(p=>p.bare&&p.want&&Math.hypot(p.x-G.x,p.z-G.z)<G.rad).length;
 for(let t=0;t<12&&k<n;t++){let best=null,bs=-1e9;
  for(let c=0;c<5;c++){const an=R()*TAU,rr=Math.sqrt(R())*G.rad*.8,x=G.x+Math.cos(an)*rr,z=G.z+Math.sin(an)*rr,r=(2.2+1.4*R())*d.size;
   if(!G.fit(d,x,z)||snowAt(x,z)<.3||G.pat.some(p=>Math.hypot(p.x-x,p.z-z)<p.r+r))continue;
   const rise=H(x,z)-(H(x+8,z)+H(x-8,z)+H(x,z+8)+H(x,z-8))/4;if(rise>bs){bs=rise;best=[x,z,r]}}
  if(best){const p=patch(best[0],best[1],best[2],true,false);p.from=from;G.pat.push(p);k++}}}
/* a new patch, and the strokes it is painted with, lying on the ground. A hollow scraped in the snow: its floor of sedge and dry grass (of
   lichen, for reindeer), the wall toward the sun in shade, the snow thrown out on the far rim in the light. Bare ground: sedge, grass and
   lichen, a stone or two, and tongues of snow over its edge */
function patch(x,z,r,isBare,lichen){const h=H(x,z),n=nrm(x,z),sv=shadeAt(x,z),g=W.ground,sa=groundAlb(x,z,h,n[1]),R=mkRng((rnd()*1e9)|0),rr=(a,b)=>a+(b-a)*R();
 const snow=lit(sa,n,sv,h,.95),shade=lit(sa,n,0,h,.75),sedge=lit(mix3(g.grassB,STRAW,.55),n,sv*.8,h),grass=lit(mix3(g.grassA,STRAW,.4),n,sv*.8,h),
  lich=lit(LICHEN,n,sv*.85,h),earth=lit(mix3(EARTH,g.grassA,.3),n,sv*.7,h),rock=lit(g.rock2,n,sv,h);
 const k=[],sx=SUNH[0],sz=SUNH[2],L=(ax,az,mx,mz,bx,bz,w,c1,c2,shape,dry,op)=>k.push([ax,H(ax,az)+.12,az,mx,H(mx,mz)+.12,mz,bx,H(bx,bz)+.12,bz,w,c1,c2,shape,dry,op,R()]);
 /* a stroke over the patch, its middle at (u, v) from the centre, along angle an, l long */
 const T=(u,v,an,l,w,c1,c2,shape,dry,op)=>{const cx=x+u,cz=z+v,dx=Math.cos(an)*l/2,dz=Math.sin(an)*l/2,b=rr(-.3,.3);L(cx-dx,cz-dz,cx-dz*b,cz+dx*b,cx+dx,cz+dz,w,c1,c2,shape,dry,op)};
 /* an arc along the rim, at q times the radius, round the side that (ux, uz) points to, sp to each side of it */
 const A=(ux,uz,q,sp,w,c1,c2,op,shape=2)=>{const a0=Math.atan2(uz,ux),P=t=>[x+Math.cos(a0+t)*r*q,z+Math.sin(a0+t)*r*q],p0=P(-sp),p1=P(0),p2=P(sp);L(p0[0],p0[1],p1[0],p1[1],p2[0],p2[1],w,c1,c2,shape,.35,op)};
 if(!isBare){const an=rr(0,TAU);
  T(0,0,an,r*1.9,r*1.5,earth,sedge,4,.3,1);
  T(rr(-.15,.15)*r,rr(-.15,.15)*r,an+rr(-.4,.4),r*1.5,r*.75,sedge,grass,2,.6,.95);
  T(rr(-.25,.25)*r,rr(-.25,.25)*r,an+rr(1,2),r*1.1,r*.5,lichen?lich:grass,lichen?mul(lich,1.1):sedge,2,.6,.9);
  A(sx,sz,.78,.8,r*.55,shade,mul(shade,1.1),1,4);
  A(-sx,-sz,1.1,.9,r*.26,mul(snow,1.06),snow,.8)}
 else{const run=rr(0,TAU);for(let i=0;i<2;i++)T(rr(-.2,.2)*r,rr(-.2,.2)*r,run+rr(-.5,.5),r*rr(1.4,1.8),r*rr(.8,1),i?sedge:earth,grass,4,.3,.9);
  for(let i=0;i<8;i++){const a=rr(0,TAU),q=Math.sqrt(R())*r*.55,c=[sedge,grass,lich,sedge,earth,grass,sedge,lich][i];T(Math.cos(a)*q,Math.sin(a)*q,run+rr(-.6,.6),r*rr(.6,1),r*rr(.24,.38),c,mul(c,1.1),2,.55,.9)}
  for(let i=0;i<3;i++){const a=rr(0,TAU),q=rr(.2,.6)*r;T(Math.cos(a)*q,Math.sin(a)*q,rr(0,TAU),r*.14,r*rr(.1,.16),rock,mul(rock,1.15),3,.3,.95)}
  for(let i=0;i<4;i++){const a=i*TAU/4+rr(-.5,.5);A(Math.cos(a),Math.sin(a),rr(.82,.98),rr(.4,.7),r*rr(.2,.3),snow,mul(snow,1.04),.8)}}
 return{x,z,y:h,r,n,bare:isBare,o:0,from:0,want:1,who:null,used:NOW,k}}
/* each frame: a patch opens, or is snowed over, as it is used or not, and is painted where it may be seen */
function upkeep(G,dt,cv){const L=G.pat;if(!L||!L.length)return;let crs=0;
 for(let i=L.length-1;i>=0;i--){const p=L[i];if(p.who)p.used=NOW;
  if(p.want&&!p.who&&NOW-p.used>(p.bare?(Math.hypot(p.x-G.x,p.z-G.z)>G.rad+25?30:1e9):60))p.want=0;
  if(p.want&&!p.bare&&++crs>G.list.length*3+6&&!p.who)p.want=0;   /* too many hollows: the oldest are let go */
  p.o=p.want?(NOW>=p.from?Math.min(1,p.o+dt/6):p.o):Math.max(0,p.o-dt/45);
  if(!p.want&&p.o<=0){L.splice(i,1);continue}
  if(p.o<=0||!vis(p.x,p.y,p.z,260,cv))continue;const op=p.o*p.o*(3-2*p.o);
  for(const s of p.k){const j=put(FL,s[0],s[1],s[2],s[3],s[4],s[5],s[6],s[7],s[8],s[9],s[10],s[11],s[12],BT,s[13],s[14]*op,s[15]);lie(FL,j,p.n)}}}

/* the shadow of an animal on the ground, in the colour the ground has in the shade */
function shadow(a,L,S){if(a.sv<.4)return;
 if(!a.sc||Math.hypot(a.x-a.sx,a.z-a.sz)>1.5){const h=H(a.x,a.z),n=nrm(a.x,a.z);a.sc=lit(groundAlb(a.x,a.z,h,n[1]),n,0,h,.8);a.sn=n;a.sx=a.x;a.sz=a.z}
 const len=Math.min(S*SHL,11),sx=a.x+SUNH[0]*L*.25,sz=a.z+SUNH[2]*L*.25,ex=a.x-SUNH[0]*len,ez=a.z-SUNH[2]*len,mx=(sx+ex)/2,mz=(sz+ez)/2;
 const i=put(CL,sx,a.y+.14,sz,mx,Math.max(H(mx,mz),SEA)+.16,mz,ex,Math.max(H(ex,ez),SEA)+.14,ez,L*.8,a.sc,a.sc,4,BT,.3,.62*OP,a.sd);lie(CL,i,a.sn)}

/* THE FOUR-LEGGED ANIMALS: the herd here; how each walks and how it is painted is in beasts.js */
function quads(G,d,time,dt,cv){if(G.g.cross)return herd(G,d,time,cv);
 /* the herd moves on now and then, to a place nearby */
 G.t-=dt;if(G.t<=0){G.t=80+rnd()*160;
  /* a hunter goes toward a herd as often as not, though never nearer than 70 */
  let to=null;if(d.hunt&&rnd()<.6){let b=170;for(const o of ALL)if(prey(o,d)){const q=Math.hypot(o.x-G.x,o.z-G.z);if(q<b){b=q;to=o}}}
  for(let k=0;k<8;k++){const an=to?Math.atan2(to.z-G.z,to.x-G.x)+(rnd()-.5)*1.6:rnd()*TAU,rr=20+rnd()*35,x=G.x+Math.cos(an)*rr,z=G.z+Math.sin(an)*rr;
   /* not toward the hunters, and a hunter not in among a herd */
   if((G.fit||fits)(d,x,z)&&!ALL.some(o=>o!==G&&o.d.form==='quad'&&!o.d.hunt!==!d.hunt&&Math.hypot(o.x-x,o.z-z)<70)){if(d.hunt!==1&&ALL.some(o=>o!==G&&o.d===d&&Math.hypot(o.x-x,o.z-z)<o.rad+G.rad))continue;   /* nor on top of another herd of its kind */
   G.x=x;G.z=z;if(G.twigs)G.twigs=twigs(W,G);if(FOOD.on&&d.bare)bare(G,rnd,NOW);break}}}
 watch(G,d,dt);
 for(const a of G.list){const S=d.size*a.s*SC;if(G.show&&G.g.v)travel(a,d,dt,a.x+Math.cos(G.g.h)*50,a.z+Math.sin(G.g.h)*50,G.g.v,.7,0);else amble(G,a,d,dt,G.show?ANY:G.fit||fits,G.show?null:FOOD);   /* how it walks, or in a line-up at a pace, and how it is painted: beasts.js */
  if(!vis(a.x,a.y+S*.6,a.z,330,cv))continue;
  mark(a.x,a.y,a.z,S);a.sv=shadeAt(a.x,a.z);const dist=DIST;beast(AL,OP,BT,a,d,time);if(dist<200)shadow(a,d.len*S,S)}}
/* A HERD AND ITS HUNTERS. Twice a second a herd looks for a hunter that could take one of it. One that is within WARY of its edge is watched: heads go up (G.wary: for how long now; beasts.js). Within
   CLOSE the herd moves off, all of it, at a quick walk, to ground further from the hunter; it does not run: nothing hunts in earnest here */
const WARY=62,CLOSE=50,prey=(G,h)=>G.d.form==='quad'&&!G.d.hunt&&!G.show&&G.d.size<h.size*2.7&&G.d.size>h.size*.35;
function watch(G,d,dt){if(G.show||d.hunt)return;G.look=(G.look===undefined?rnd()*.5:G.look)-dt;G.calm=Math.max(0,(G.calm||0)-dt);if(G.look>0){if(G.wary>0)G.wary+=dt;return}G.look=.5;
 let best=1e9,hx=0,hz=0;for(const o of ALL){if(!o.d.hunt||!prey(G,o.d))continue;for(const b of o.list){const q=Math.hypot(b.x-G.x,b.z-G.z);if(q<best){best=q;hx=b.x;hz=b.z}}}
 best-=G.rad;
 /* it is watched until it has gone well off, or until they have got used to it */
 if(!(G.wary>0)){if(best<WARY&&!G.calm){G.wary=.01;census.wary.push([NOW-T0,d.name,best])}}else if(best>WARY*1.2||G.wary>38){G.wary=0;G.calm=50}
 if(G.wary>6&&best<CLOSE&&!G.went){const aw=Math.atan2(G.z-hz,G.x-hx);
  for(let k=0;k<14;k++){const an=aw+(rnd()-.5)*(1+k*.15),rr=30+rnd()*25,x=G.x+Math.cos(an)*rr,z=G.z+Math.sin(an)*rr;
   if(!(G.fit||fits)(d,x,z)||ALL.some(o=>o!==G&&o.d.form==='quad'&&(!!o.d.hunt!==!!d.hunt?Math.hypot(o.x-x,o.z-z)<80:o.d===d&&Math.hypot(o.x-x,o.z-z)<o.rad+G.rad)))continue;
   G.x=x;G.z=z;G.went=60;G.t=Math.max(G.t,90);if(G.twigs)G.twigs=twigs(W,G);if(FOOD.on&&d.bare)bare(G,rnd,NOW);census.went.push([NOW-T0,d.name,best]);for(const a of G.list){a.cr=0;a.up=0;a.hy=1;a.go1=1;if(!a.st)a.t=Math.min(a.t,rnd()*5)}break}
  if(!G.went)G.went=15}
 if(G.went){G.went-=.5;if(G.went<=0)G.went=0}}
const ANY=()=>true;
/* ONE OF A GREAT HERD THAT STANDS SMALL: its body, its neck and head, and its legs as two touches that swing as it goes; one that swims (a.fl: how high the water is) lies in it to its back,
   its head held up (the layer the water cuts takes the rest away). In the colours of its coat under this light. Made for the thousand wildebeest of the river crossing (tag river-crossing-2026-12-17), and kept for the
   next crowd; nothing uses it now. ks: how large it stands on the picture, S/distance*.4663/tan(half the lens). Under .02 this alone; from .02 to .027 the whole animal (beast) is painted
   over it, and from .028 to .034 it goes: neither is there or gone at once */
const ONE3=[1,1,1];
export function mote(Ly,op,a,d,S,ks){const L=(d.len||1.2)*S,fx=Math.cos(a.h),fz=Math.sin(a.h),x=a.x,z=a.z,g=H(x,z),sw=a.fl!==undefined&&g<a.fl,y=sw?a.fl:g,sd=a.sd;
 const C=d._mc||(d._mc={b:d.mark?mix3(d.coat,d.coat2,.3):d.coat,h:d.hump?mul(d.coat,.4):d.mark?mix3(d.coat,d.coat2,.4):mul(d.coat,.8),l:mul(d.coat,.6)});
 const m=lit(ONE3,[SUNH[0]*.35,.75,SUNH[2]*.35],a.sv,y+S,.86),c=(al,k)=>cap([al[0]*m[0]*k,al[1]*m[1]*k,al[2]*m[2]*k]),cb=c(C.b,1),hu=d.hump||0;
 put(Ly,x-fx*.47*L,y+.66*S,z-fz*.47*L,x,y+.72*S,z,x+fx*.42*L,y+(.74+hu*.5)*S,z+fz*.42*L,.52*S,cb,c(C.b,.84),2,BT,.25,op,sd);
 const hy=y+S*(sw?1.02:.5+.6*(d.na||.4)-(a.g||0)*.3);put(Ly,x+fx*.38*L,y+.84*S,z+fz*.38*L,x+fx*.58*L,(y+.84*S+hy)*.5+.06*S,z+fz*.58*L,x+fx*.76*L,hy,z+fz*.76*L,.25*S,c(C.h,1),c(C.h,.85),2,BT,.3,op,(sd+.0731)%1);
 if(!sw&&ks>.006){const s=Math.sin((a.cl||0)*TAU)*.2*L*Math.min(1,(a.v||0)/1.4),cl=c(C.l,.9),q=(f,sg,k)=>put(Ly,x+fx*f,y+.52*S,z+fz*f,x+fx*(f+sg*s*.4),y+.27*S,z+fz*(f+sg*s*.4),x+fx*(f+sg*s),y+.02*S,z+fz*(f+sg*s),.15*S,cl,cl,2,BT,.3,op,(sd+k*.0731)%1);
  q(.31*L,1,2);q(-.37*L,-1,3)}}
/* BIRDS IN THE AIR: a flock goes round its loop in its own shape, a bird that soars circles; where each is, how its wings go and how it is
   painted is in fliers.js. A flock holds its height over the ground below its loop, eased; a soaring bird circles over the ground where
   its group is */
function flock(G,d,time,dt,cv){const g=G.g;if(G.y===null&&G.show)G.y=g.alt;let was=OP;if(G.down){const k=landed(G,d,time);if(k>=1)return;OP*=1-k}flock1(G,d,time,dt,cv);OP=was}
function flock1(G,d,time,dt,cv){const g=G.g;
 if(!G.show){lead(G,d,time,P0);const gy=Math.max(H(P0[0],P0[1]),SEA)*.8+g.alt;G.y=G.y===null?gy:G.y+(gy-G.y)*Math.min(1,dt*.25);
  if(!vis(P0[0],G.y,P0[1],520+g.rad*.5,cv-.3))return}
 birds(G,d,time,cv)}
function soar(G,d,time,dt,cv){const g=G.g;if(G.y===null)G.y=G.show?g.alt:Math.max(H(g.cx,g.cz),SEA)*.7+g.alt;birds(G,d,time,cv)}
function birds(G,d,time,cv){fly(G,d,time);const S=d.span*BS;
 for(const a of G.list){if(!vis(a.x,a.y,a.z,520,cv))continue;mark(a.x,a.y,a.z,S,S*.45);flier(AL,FWL,OP,BT,a,d,time)}}
const P0=[0,0];
/* IT COMES DOWN, stands on the grass for some minutes, and goes up again (g.land; fliers.js has the way). On the ground each bird is painted and moved as one that walks (waders.js), in the group
   G.down, put where the flying bird came down; over FADE seconds the one is laid over the other. Before they leave they turn and walk the way they will fly, and where each has got to by then is
   where it flies up from (ox, oz: from its place in the V). Gives how far the birds that walk have taken over, 0 to 1 */
const FADE=.9;
function landed(G,d,time){const D=G.down,s=stops(G,d,time),to=s[0],off=s[1],k=s[2],stay=G.g.land.stay,on=to===0&&off===0,in1=s[3];
 if(on&&G.stop!==k){G.stop=k;lead(G,d,time,P0);for(const a of G.list)a.ox=a.oz=0;if(G.y===null)G.y=Math.max(H(P0[0],P0[1]),SEA)*.8+G.g.alt;fly(G,d,time);let x=0,z=0,r=0;
  D.list=G.list.map((a,i)=>({s:a.s,sd:a.sd,r:a.r,r2:a.r2,male:a.male,h:a.h,ph:a.ph,x:a.x,z:a.z,y:H(a.x,a.z),t:2+a.r*6,st:0,gz:a.r2<.8?1:0,g:0,walk:0,tx:0,tz:0,sc:null,sn:UP,sx:1e9,sz:0,sv:1,fl:a}));
  for(const a of D.list){x+=a.x;z+=a.z}x/=D.list.length;z/=D.list.length;for(const a of D.list)r=Math.max(r,Math.hypot(a.x-x,a.z-z));D.x=x;D.z=z;D.rad=Math.max(7,r*.9);G.gone=-1}
 if(!D.list.length)return 0;
 D.left=on?stay-in1:0;
 if(on){if(D.left<9){const h=heading(G,d,time);for(const a of D.list){a.st=1;a.t=0;a.gz=0;a.cr=0;a.tx=a.x+Math.cos(h)*30;a.tz=a.z+Math.sin(h)*30}}
  return D.op=smooth(0,FADE,in1)}
 /* they are off: each from where it stood */
 if(G.gone!==k){G.gone=k;const t0=time-off;for(const a of D.list)a.fl.ox=a.fl.oz=0;fly(G,d,t0);for(const a of D.list){a.fl.ox=a.x-a.fl.x;a.fl.oz=a.z-a.fl.z}}
 if(off>=FADE&&off<1e8||to<1e8&&to>0){D.list=[];D.op=0;return 0}
 return D.op=1-smooth(0,FADE,off)}

/* THE WADERS: the group here; how each walks and feeds and how it is painted is in waders.js */
function waders(G,d,time,dt,cv){for(const a of G.list){const T=d.size*a.s*SC;wade(G,a,d,dt,G.show?ANY:fits,G.show?null:FOOD,time);
  if(!vis(a.x,a.by+T*.5,a.z,300,cv))continue;
  mark(a.x,a.by,a.z,T,T*.8);a.sv=shadeAt(a.x,a.z);const dist=DIST;wader(AL,OP,BT,a,d,time);if(dist<160&&a.by>SEA+.03)shadow(a,T*.4,T)}}

/* THE BIRDS ON THE WATER: the group here; how each paddles and feeds and how it is painted is in swimmers.js. Its wake is painted out to 150 */
function swims(G,d,time,dt,cv){for(const a of G.list){const T=d.size*a.s*SC;paddle(G,a,d,dt,fits,time);
  if(!vis(a.x,SEA+T*.15,a.z,280,cv))continue;
  const dist=DIST;if(a.dv<.985)mark(a.x,SEA,a.z,T,T*.6);a.sv=shadeAt(a.x,a.z);swimmer(SL,WL,OP,BT,a,d,time,1-smooth(110,150,dist))}}

/* WHALES AND DOLPHINS at the surface: how each comes up to breathe, blows and dives, and how it is painted, is in whales.js. The body is cut
   where it meets the water (FLOAT); its blow hangs in the air, and the water takes a pale line where it breaks the surface and a smooth
   patch where its tail went down; where a leaping dolphin falls back there is a splash; and one that swims just under the surface shows through the water as a
   shape (shade). Where its ring passes over water too shallow for it (a ring that found no room), it is not seen */
function cetaceans(G,d,time,dt,cv){surface(G,d,time,dt);const L=d.size,B=whaleFrame(d);
 for(const a of G.list){const x=a.P[15],z=a.P[17];if(a.top<=SEA-SHOWS&&!a.blows.length&&!a.marks.length&&!a.spl.length)continue;
  const deep=smooth(-1,-G.rt.need,H(x,z)-SEA);if(deep<=0)continue;
  if(a.blows.length&&vis(x,SEA+B.bh*.5,z,600,cv-.1))blows(PL,OP*deep*(1-smooth(520,600,DIST)),BT,a,d,time,W.light.wind||0);
  if(!vis(x,SEA,z,560,cv-.1))continue;const dist=DIST,op=OP*deep*(1-smooth(480,560,dist));
  /* what shows of it under the water, out to 330; what the water takes, out to 220; the splash of a leap */
  if(dist<330)shade(WL,op*(1-smooth(260,330,dist)),BT,a,d,time);
  if(dist<220||a.spl.length){const vx=cam.x-x,vz=cam.z-z,hv=Math.hypot(vx,vz)||1,sside=clamp(.5-.5*(vx*SUNH[0]+vz*SUNH[2])/hv,0,1),hor=mix3(LIGHT.sky[0],LIGHT.sky[1],Math.pow(sside,1.6));
   if(dist<220)water(WL,op*(1-smooth(160,220,dist)),BT,a,d,time,hor,G.list);
   if(a.spl.length)splash(PL,dist<260?WL:null,op,BT,a,d,time,hor,G.list)}
  if(a.top<=SEA)continue;mark(x,SEA,z,L,L*B.deep*2);cetacean(KL,op,BT,a,d,time)}}

/* UNDER WATER. A SCHOOL goes round its own stretch of water as one; the kinds that hover keep to one place. How each fish swims and how it
   is painted is in fishes.js. A school that is out of sight is not moved; when it comes back each fish is put where it is by then */
/* FAINT: a fish shorter on the picture than a thousandth of its height (one pixel) is not painted, and comes on up to twice that; a school all of whose fish are so far
   off is not moved either. In the clear water of a reef the eye sees further than the map is wide, and thousands of fish no larger than a point each took their time of every frame */
const SC3=[0,0,0],FAINT=[.001,.0018];
function schools(G,d,time,dt,cv){school(G,d,time,dt,SC3);if(!G.show&&!vis(SC3[0],G.y,SC3[1],Math.min(SIGHT,d.size*1.12*ZM/FAINT[0])+SC3[2],cv-.45))return;
 const fresh=G.seen===undefined||NOW-G.seen>1;G.seen=NOW;if(G.q===undefined)G.q=G.show?1:crowded(G.list.length);const va=Math.acos(clamp(cv,-1,1));
 for(const a of G.list){swim(G,a,d,dt,time,fresh);a.px=a.x;a.py=a.y;a.pz=a.z;const s=d.size*a.s,vx=a.x-cam.x,vy=a.y-cam.y,vz=a.z-cam.z,dd=Math.hypot(vx,vy,vz),ks=s/dd*ZM;if(dd>SIGHT||ks<=FAINT[0])continue;
  /* a fish wholly outside the picture is not painted: through the long lens a school's fish outside it would all be painted at their finest */
  if(dd>s&&(vx*cF[0]+vy*cF[1]+vz*cF[2])/dd<Math.cos(Math.min(Math.PI,va+Math.asin(Math.min(1,s/dd)))))continue;
  mark(a.x,a.y,a.z,s,s*Math.max(d.deep||.3,.3)*1.6);if(G.wh===undefined)G.wh=isWhale(d);if(G.wh){underSpine(a,d);cetacean(XL,OP,BT,a,d,time)}else fish(XL,OP*smooth(FAINT[0],FAINT[1],ks),BT,a,d,time,G.q)}}
/* RAYS AND TURTLES: the group here; how each swims and how it is painted is in gliders.js */
function glides(G,d,time,dt,cv){G.seen=NOW;for(const a of G.list){glide(G,a,d,dt,time,G.show);a.px=a.x;a.py=a.y;a.pz=a.z;
  if(!vis(a.x,a.y,a.z,SIGHT,cv))continue;const S=d.span*a.s;mark(a.x,a.y,a.z,S,S*.5);glider(GL,OP,BT,a,d,time)}}
/* JELLYFISH: the group here; how each pulses and drifts and how it is painted is in gliders.js */
function jellies(G,d,time,dt,cv){G.seen=NOW;for(const a of G.list){const near=a.y!==undefined&&a.y!==null&&vis(a.x,a.y,a.z,SIGHT*.8,cv);pulse(G,a,d,dt,time,G.show,near);a.px=a.x;a.py=a.y;a.pz=a.z;
  if(!near)continue;mark(a.x,a.y,a.z,d.size*a.s);jelly(JL,OP,BT,a,d,time)}}

const DRAW={quad:quads,flock,soar,wader:waders,swim:swims,whale:cetaceans,dolphin:cetaceans,school:schools,glide:glides,jelly:jellies};
hooks.step=(dt,time,cv)=>{NOW=time;AL.n=0;CL.n=0;PL.n=0;FL.n=0;SL.n=0;WL.n=0;JL.n=0;GL.n=0;XL.n=0;FWL.n=0;KL.n=0;SEEN.fill(0);CV=cv;ZM=.4663/Math.tan(cam.fov*Math.PI/360);if(!W)return;dt=Math.min(dt||0,.1);
 /* the animals come last, when the land has been painted */
 OP=smooth(T0+9.5,T0+13.5,time);BT=time-60;SIGHT=UNDER?3.2/U.uHaze.value:1e9;
 if(FOOD.on&&!census.food.off)for(const G of ALL)upkeep(G,dt,cv);   /* off: to measure what the patches cost */
 /* their own time runs from the moment the world opened, so that flocks and schools too are where the seed has them, whatever was looked at before */
 if(OP>0){for(const G of ALL){GR=G.g.air?0:2;if(G.of){const o=OP;OP*=G.op;if(G.op>0)DRAW[G.d.form](G,G.d,time-T0,dt,cv);OP=o}else DRAW[G.d.form](G,G.d,time-T0,dt,cv)}}
 aM.sync();cM.sync();pM.sync();fM.sync();sM.sync();wM.sync();jM.sync();gM.sync();xM.sync();fwM.sync();kM.sync()};
/* for the eye, which looks closer at a herd now and then: in each group of the ground and the water, and under water each school, the
   animals that are closest together (mem), where they are at this moment, how wide, how large their kind is and how fast it travels (a school
   that lingers, at its pace of the moment; on land and on the water: how fast those animals go together at this moment, nothing while they stand and feed), and which way they go together (vx, vz). With a
   group and its animals given: where those are now. A school that is out of sight is not moved, and is stale */
const SEAF={school:1,glide:1,jelly:1},LANDF={quad:1,wader:1,swim:1};
export function herds(only,mem){const o=[];for(const G of ALL){const d=G.d,f=d.form,sea=SEAF[f];if(!G.list.length||G.of&&!only&&G.left<70||(only&&G!==only)||!(sea?UNDER:LANDF[f]&&!G.g.air))continue;
 const stale=sea&&G.seen!==NOW;if(stale&&!mem)continue;
 const size=(d.size||d.span)*(sea?1:SC),rc=Math.max(size*5,sea?1.5:3.5),X=a=>sea?a.px:a.x,Y=a=>sea?a.py:f==='swim'?SEA:a.y,Z=a=>sea?a.pz:a.z;let m=mem;
 if(!m){const L=sea?G.list.filter(a=>a.px!==undefined):G.list,st=Math.max(1,Math.floor(L.length/24));if(!L.length)continue;let best=-1;
  for(let i=0;i<L.length;i+=st){const a=L[i];let c=0;for(const b of L)if(Math.hypot(X(a)-X(b),Y(a)-Y(b),Z(a)-Z(b))<rc)c++;if(c>best){best=c;m=a}}
  const a=m;m=L.filter(b=>Math.hypot(X(a)-X(b),Y(a)-Y(b),Z(a)-Z(b))<rc)}
 let x=0,y=0,z=0,r=0,vx=0,vz=0;const n=m.length;for(const a of m){x+=X(a);y+=Y(a);z+=Z(a);if(a.v){vx+=Math.cos(a.h)*a.v;vz+=Math.sin(a.h)*a.v}}x/=n;y/=n;z/=n;vx/=n;vz/=n;for(const a of m)r=Math.max(r,Math.hypot(X(a)-x,Z(a)-z));
 o.push({G,mem:m,x,y,z,r,n,size,up:sea?0:size*.7,spd:!sea?Math.hypot(vx,vz):f==='jelly'||f==='glide'?glideSpeed(d):fishSpeed(d)*(d.hover||G.pace===undefined?1:G.pace),far:sea?SIGHT*.2:1e9,vx,vz,stale,name:d.name})}return o}
/* every group with its animals, and the height a group in the air will fly at in the seconds to come, from now on, one every st seconds (flock and soar, above): for the eye that is sent to one (visit.js) */
export const groups=()=>ALL;
export function aloft(G,t0,n,st){const d=G.d,g=G.g,o=[];let y=G.y;if(d.form==='soar'){if(y===null)y=Math.max(H(g.cx,g.cz),SEA)*.7+g.alt;for(let i=0;i<n;i++)o.push(y);return o}
 for(let i=0;i<n;i++){lead(G,d,t0+i*st,P0);const gy=Math.max(H(P0[0],P0[1]),SEA)*.8+g.alt;y=y===null?gy:y+(gy-y)*(1-Math.exp(-.25*(i?st:0)));o.push(y)}return o}
export const census=()=>ALL.map(G=>({name:G.d.name,form:G.d.form,n:G.list.length,x:G.x,z:G.z,air:G.g.air?[G.g.cx,G.g.cz,G.g.rad,G.g.alt]:null,first:G.list[0]&&[G.list[0].x,G.list[0].y,G.list[0].z]}));
/* for measuring step 35: when a herd saw a hunter, and when it moved off: [second, kind, how far the hunter was from its edge] */
census.wary=[];census.went=[];
census.seen=SEEN;census.kinds=FAUNA;
/* for measuring step 12: the groups of birds in the air (fly in fliers.js puts each where it is at a given time) */
census.air=()=>ALL.filter(G=>G.d.form==='flock'||G.d.form==='soar');
/* for measuring step 15: the groups of whales and dolphins at the surface (surface in whales.js moves them on and lays each body) */
census.cet=()=>ALL.filter(G=>G.d.form==='whale'||G.d.form==='dolphin');
/* for measuring step 9: of the grazers on the ground, how many stand where the grass grows (grownAt half or more), by kind [on it, all] */
census.grown=()=>{const o={on:0,all:0,kinds:{}};for(const G of ALL){if(G.show||G.g.air||diet(G.d)!=='grass')continue;const k=o.kinds[G.d.name]||(o.kinds[G.d.name]=[0,0]);
 for(const a of G.list){const on=grownAt(W,a.x,a.z)>=.5;o.all++;k[1]++;if(on){o.on++;k[0]++}}}return o};
/* for measuring step 4 (and the waders of step 6): of the four-legged animals and waders with the head down (more than half) once they are painted, how many have their mouth where snow lies, how many of
   those at a patch that is more than half open (list: which, and where their mouths are), and the others; the patches (open: each, o is how far it is open) */
census.food=()=>{const o={down:0,snow:0,at:0,bad:[],patches:0,open:[],list:[]};
 for(const G of ALL){const d=G.d,wd=d.form==='wader';if((d.form!=='quad'&&!wd)||G.show)continue;o.patches+=G.pat.length;for(const p of G.pat)o.open.push(p);
  for(const a of G.list){if(a.g<=.5||OP<=0||!a.ft)continue;o.down++;const m=wd?0:mouth(d,d.size*a.s),x=wd?a.mx:a.x+Math.cos(a.h)*m,z=wd?a.mz:a.z+Math.sin(a.h)*m;if(snowAt(x,z)<.3)continue;o.snow++;
   if(G.pat.some(p=>p.o>.5&&Math.hypot(p.x-x,p.z-z)<p.r)){o.at++;o.list.push([d.name,+x.toFixed(1),+z.toFixed(1)])}else o.bad.push({name:d.name,x,z,g:a.g,st:a.st,pat:a.pat?[a.pat.o,Math.hypot(a.pat.x-x,a.pat.z-z)/a.pat.r]:null})}}
 return o};
/* for looking at how the kinds are painted: the named four-legged kinds and waders in a row from (x, z), nose to tail along x, instead of the
   animals of this world. o: walk (they walk on), graze (heads down), sit (one that sits up does), live (each rests, feeds and walks about within rad), h (which way they
   face), male, s (how large), gap; up: how high over the floor fish, turtles, rays and jellyfish hang; wet: a wader is moved a little along z, or else on along x, until it stands in water of that depth (a share of its size, -.17 if true; not a bird of the dry plains).
   A bird on the water is always moved so, until it floats where its kind may swim.
   It gives the animals back */
const hh0=i=>{const v=Math.sin((i*7.13+3.7)*12.9898)*43758.5453;return v-Math.floor(v)};
census.parade=(keys,x,z,o={})=>{ALL=[];const out=[];
 let air=0;const x0=x;
 for(const k of keys){const d=FAUNA[k];if(!d)continue;
  /* birds in the air: o.walk flies them one behind the other round a circle about (x, z), rad wide (o.rad, 30), up over the ground
     (o.up, 20), at o.v (6 m/s); else they hold still in a row along x, facing o.h, their wings going as they do. o.n of a kind flies as a
     flock, in its shape */
  if(d.form==='flock'||d.form==='soar'){const n=o.n||1,rad=o.rad||30,up=o.up!==undefined?o.up:20,list=[],hh=(i,k)=>{const v=Math.sin((i*7.13+k*3.7+air*1.9)*12.9898)*43758.5453;return v-Math.floor(v)};
   const fl=!!o.walk,cx=fl?x0:x+d.span*.6,cz=z;
   for(let i=0;i<n;i++)list.push({s:o.s||1,sd:hh(i,1),r:n>1?hh(i,2):.5,r2:n>1?hh(i,3):.5,male:i%2===0,ph:hh(i,4)*TAU,x:cx,y:0,z:cz,h:o.h||0});
   ALL.push({d,g:{cx,cz,rad,alt:H(cx,cz)+up,air:true,ph:-air*(o.gap||14)/rad,dir:1,r:.5,round:1,v:o.v||6,h:o.h||0},list,x:cx,z:cz,rad:1,t:1e9,y:null,show:fl?2:1,pat:[]});
   out.push(...list);air++;if(!fl)x+=d.span*1.2+(o.gap||.6);continue}
  /* turtles, rays and jellyfish hang at a depth: up over the floor (o.up, else a little more than their own size), and hold their place
     as they swim or pulse (o.walk: they swim straight on) */
  if(d.form==='glide'||d.form==='jelly'){const gl=d.form==='glide',half=gl?d.span*.55:d.size*.9,up=o.up!==undefined?o.up:gl?1.5+d.span*.6:1+d.size*4;x+=half;
   const a={s:o.s||1,sd:.37,r:.5,r2:.5,male:true,h:o.h||0,ph:1,x,z,y:H(x,z)+up,t:0,st:0};a.y0=a.y;a.hx=x;a.hz=z;a.hy=a.y;
   ALL.push({d,g:{cx:x,cz:z,rad:o.rad||1,alt:up,air:true},list:[a],x,z,rad:1,t:1e9,y:null,show:gl&&o.walk?2:1,pat:[]});out.push(a);x+=half+(o.gap||.6);continue}
  /* fish hang at a depth too, side by side along x, and swim where they are (o.walk: straight on) */
  /* under water a whale or a dolphin of the surface is swum as a fish is, whole: to look at how it is built */
  if(d.form==='school'||UNDER&&(d.form==='whale'||d.form==='dolphin')){const fd=d.form==='school'?d:(d._sub||(d._sub={...d,form:'school',speed:whaleFrame(d).v,_w:null,_f:null})),half=d.size*(o.s||1)*.55,up=o.up!==undefined?o.up:1.5+d.size*.6;x+=half;
   const a={s:o.s||1,sd:.37,r:.5,r2:.5,male:o.male!==false,h:o.h||0,ph:1,x,z,y:H(x,z)+up,t:0,st:0};a.y0=a.y;
   ALL.push({d:fd,g:{cx:x,cz:z,rad:o.rad||1,alt:up,air:true,r:.5,ph:0,dir:1},list:[a],x,z,rad:1,t:1e9,y:a.y,show:o.walk?2:1,pat:[]});out.push(a);x+=half+(o.gap||.6);continue}
  /* whales and dolphins swim along x at the surface where the water is deep enough, moved along z or on along x until it is: rolling where
     they are (o.walk: on along their way), breathing twice and diving, again and again; o.leap: every breath that may be a leap is one */
  if(d.form==='whale'||d.form==='dolphin'){const L=d.size,half=L*.55,need=L>=5?4:2.5,ok=(u,v)=>H(u,v)<SEA-need;x+=half;let zz=z,i=0;
   for(;i<=300;i++){const t=z+(i%2?1:-1)*Math.ceil(i/2)*.5;if(ok(x,t)&&ok(x-half,t)&&ok(x+half,t)){zz=t;break}}if(i>300)for(let j=0;j<=600;j++){const t=x+j*.5;if(ok(t,z)){x=t;break}}
   const a={s:1,sd:hh0(out.length),r:.5,r2:.5,male:o.male!==false,h:o.h||0,ph:1,x,z:zz};
   const G={d,g:{x,z:zz,rad:1,air:false},list:[a],x,z:zz,rad:1,t:1e9,y:null,show:o.walk?2:1,leap:!!o.leap,pat:[]};a.G=G;ALL.push(G);out.push(a);x+=half+(o.gap||L*.3);continue}
  if(d.form!=='quad'&&d.form!=='wader'&&d.form!=='swim')continue;const wd=d.form==='wader',sw=d.form==='swim',half=wd?d.size*.35:sw?d.size*.5:d.size*d.len*.6;x+=half;let zz=z;
  if(sw){let i=0;for(;i<=200;i++){const t=z+(i%2?1:-1)*Math.ceil(i/2)*.1;if(fits(d,x,t)){zz=t;break}}if(i>200)for(let j=0;j<=400;j++){const t=x+j*.1;if(fits(d,t,z)){x=t;break}}}
  if(wd&&o.wet&&d.hab!=='meadow'){const want=o.wet===true?-.17:o.wet,ok=(u,v)=>Math.abs((H(u,v)-SEA)/d.size-want)<.09;let i=0;
   for(;i<=120;i++){const t=z+(i%2?1:-1)*Math.ceil(i/2)*.1;if(ok(x,t)){zz=t;break}}if(i>120)for(let j=0;j<=300;j++){const t=x+j*.1;if(ok(t,z)){x=t;break}}}
  const a={s:o.s||1,sd:.37,r:.5,r2:.5,male:o.male!==false,h:o.h||0,t:o.live?1:1e9,st:0,gz:o.graze?1:0,g:o.graze?1:0,up:o.sit?1:0,walk:0,ph:1,x,z:zz,y:H(x,zz),tx:0,tz:0,sc:null,sn:UP,sx:1e9,sz:0,sv:1};
  if(wd||sw)a.g=0;
  if(o.walk){a.st=1;a.t=0;a.tx=x+Math.cos(a.h)*1e4;a.tz=zz+Math.sin(a.h)*1e4}
  ALL.push({d,g:{x,z:zz,rad:1,air:false,sp:{def:d},v:d.form==='quad'&&o.walk?o.v:0,h:a.h},list:[a],x,z:zz,rad:o.rad||1,t:1e9,y:null,show:1,pat:[]});out.push(a);x+=half+(o.gap||.6)}
 return out};
