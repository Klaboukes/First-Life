// First Life, the simulation. Pure and deterministic: no DOM, no Math.random, no drawing.
// game.js runs it and paint.js reads it. tools/harness.js runs this file on its own under Node,
// and cuts it at the line that starts with "export", so keep that line last.
const TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
function mkRng(seed){const o={a:seed>>>0};const f=()=>{o.a=o.a+0x6D2B79F5|0;let t=Math.imul(o.a^o.a>>>15,1|o.a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};f.o=o;return f}
const gauss=R=>(R()+R()+R()+R()-2)*1.732;
function hsl(h,s,l){h=((h%360)+360)%360/360;s=clamp(s,0,1);l=clamp(l,0,1);const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q,f=t=>{t=(t+1)%1;return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p};return[f(h+1/3),f(h),f(h-1/3)]}
const mix3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];

/* =====================================================================
   SIMULATION. Pure and deterministic: no DOM, no Math.random.
   Everything is driven by the seeded PRNG S.R, so a world number and a
   list of user events replay identically.
   ===================================================================== */
const WS=480,HN=192,RG=16,NR=RG*RG,RS=WS/RG,TOTAL=20000,NB=6,CAP=64,GYR=4;
const I={PHOTO:1,AERO:2,NUC:4,MULTI:8,MOTILE:16,SENSE:32,SHELL:64,SKEL:128,LAND:256,VASC:512,LIMBS:1024,FLIGHT:2048,WARM:4096,SEED:8192,MIND:16384};

/* ---------- content ---------- */
const CHEMN=['Energy flows','Atoms bond','Molecules gather','Reactions feed themselves','Chains copy chains','Membranes enclose'];
const CHEM=[
 'Light from above and heat from below keep the water moving. Loose atoms ride the currents.',
 'Carbon links into chains and rings. A handful of elements gives millions of possible molecules.',
 'Mineral pores, tidal pools and warm currents crowd rare molecules into the same small places.',
 'Some molecules speed up their own making. Each one that forms helps form the next.',
 'A strand becomes the mould for its partner. The pair splits and each half copies again, with occasional errors.',
 'Oily molecules close into bubbles around the strands. Each copier now keeps what it makes.'];
const ERAS=[
 ['A lifeless world',''],
 ['First cells','Bags of chemistry that copy themselves. They live on the heat and minerals of the planet.'],
 ['Eaters of light','Some cells learn to live on sunlight. They spread through the shallow seas and breathe out oxygen.'],
 ['The oxygen crisis','Oxygen fills water and air. It poisons the old world and powers a new one.'],
 ['Complex cells','Cells within cells. Larger, hungrier, and able to do many things at once.'],
 ['First bodies','Cells stay together and share the work. Fronds, tubes and mats cover the sea floor.'],
 ['Seas in motion','Muscles, mouths and eyes. Hunters and hunted push each other to change.'],
 ['Onto the land','Green creeps over bare rock, and animals follow the food ashore.'],
 ['Forests and wings','Tall plants shade the ground. Life walks, climbs and takes to the air.'],
 ['Minds','A lineage that plans, remembers and tends fires in the dark.']];
const KN={chemo:'vent microbes',ventgarden:'vent gardens',bloom:'sunlit microbes',alga:'algae',weed:'seaweeds',kelp:'kelp forests',moss:'mosses',fern:'ferns',treefern:'tree ferns',tree:'trees',flower:'flowering plants',
 microbe:'hunting microbes',protist:'complex cells',sponge:'sponges',coral:'reef builders',jelly:'jellies',worm:'worms',shellback:'shelled crawlers',squid:'tentacled swimmers',fish:'fish',whale:'sea giants',
 slug:'shore crawlers',bug:'land crawlers',winged:'winged crawlers',reptile:'scaled walkers',beast:'warm-blooded beasts',bird:'flyers',thinker:'thinkers'};
const INNTXT={
 photo:(n,p)=>`Light becomes food. In ${p}, ${n} starts to build itself from sunlight and water, and leaks oxygen.`,
 aero:n=>`Poison becomes fuel. ${n} learns to burn its food with oxygen.`,
 graze:(n,p)=>`The first eater. ${n} stops making its own food and swallows its neighbours in ${p}.`,
 nuc:n=>`One cell swallows another and keeps it alive inside. ${n} is the first complex cell.`,
 hunt:(n,p)=>`Eaters of eaters. ${n} begins to hunt in ${p}.`,
 multi:(n,p)=>`Cells stay together after dividing. ${n} is the first true body, in ${p}.`,
 motile:n=>`Muscle. ${n} moves where it wants to go.`,
 shell:n=>`Armour. ${n} builds a shell out of seawater.`,
 sense:n=>`Eyes open. ${n} sees the world for the first time.`,
 skel:n=>`A stiff rod along the back becomes a spine. ${n} can grow large and fast.`,
 land:(n,p)=>`Life leaves the water. ${n} takes hold in ${p}.`,
 vasc:(n,p)=>`Stems lift water against gravity. ${n} grows tall in ${p} and the first forests follow.`,
 limbs:(n,p)=>`Legs. ${n} walks across ${p}.`,
 seed:n=>`Seeds and flowers. ${n} wraps its young for the journey and colours the land.`,
 flight:(n,p)=>`${n} takes to the air over ${p}.`,
 warm:n=>`Warm blood. ${n} carries its own summer through the cold nights.`,
 mind:(n,p)=>`Something looks up at the stars and wonders. In ${p}, ${n} keeps a fire burning at night.`,
 sea:n=>`Back to the water. ${n} gives up its legs and returns to the sea.`};
const SY1=['Pro','Archi','Eo','Neo','Para','Meso','Xeno','Calli','Lepto','Macro','Micro','Poly','Aster','Chloro','Cyano','Rhodo','Thermo','Halo','Cryo','Ptero','Ichthy','Dendro','Phyllo','Ornitho','Thalasso','Litho','Nycto','Helio','Oxy','Plano','Strepto','Brachy','Acantho','Glypto','Mela','Leuco','Chryso','Hydro','Aero','Geo'];
const SY2=['bios','cella','zoon','phyton','morpha','derma','soma','spira','nema','pora','thrix','coccus','gaster','pteryx','saurus','therium','dendron','ceras','odon','lepis','mys','ops','stoma','plax','phora','cystis','nautes','ichthys','anthus','pus'];
const EPI=['prima','minor','major','lucida','obscura','vagans','tenax','agilis','ferox','placida','aurea','viridis','rubra','nivalis','abyssi','litoralis','montana','borealis','australis','ignea','gracilis','robusta','mirabilis','antiqua','nova','errans','radians','silens','velox','tarda'];

/* ---------- terrain ---------- */
function noise2(seed){const h=(i,j)=>{let n=Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(seed,974711)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
 return(x,y)=>{const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),a=h(i,j),b=h(i+1,j),c=h(i,j+1),d=h(i+1,j+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}}
function fbm(n,x,y,o){let a=.5,s=0,t=0;for(let i=0;i<o;i++){s+=a*n(x,y);t+=a;a*=.5;x=x*2.03+11.7;y=y*2.03+5.3}return s/t}
const rcx=k=>((k%RG)+.5)*RS-WS/2,rcz=k=>((k/RG|0)+.5)*RS-WS/2;
const regOf=(x,z)=>clamp(Math.floor((z+WS/2)/RS),0,RG-1)*RG+clamp(Math.floor((x+WS/2)/RS),0,RG-1);
function hAt(W,x,z){const fx=clamp((x/WS+.5)*(HN-1),0,HN-1.001),fz=clamp((z/WS+.5)*(HN-1),0,HN-1.001),i=fx|0,j=fz|0,u=fx-i,v=fz-j,h=W.h,o=j*HN+i;return(h[o]*(1-u)+h[o+1]*u)*(1-v)+(h[o+HN]*(1-u)+h[o+HN+1]*u)*v}
function stamp(W,x,z,R,fn){const h=W.h,c=WS/(HN-1),i0=Math.max(0,Math.floor((x-R+WS/2)/c)),i1=Math.min(HN-1,Math.ceil((x+R+WS/2)/c)),j0=Math.max(0,Math.floor((z-R+WS/2)/c)),j1=Math.min(HN-1,Math.ceil((z+R+WS/2)/c));
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const d=Math.hypot(i*c-WS/2-x,j*c-WS/2-z)/R;if(d<1)h[j*HN+i]+=fn(d)}}
function applyEdit(W,e){
 if(e.t==='c')stamp(W,e.x,e.z,e.r*1.6,d=>{const q=d*1.6;return(q<1?-e.d*(1-q*q):0)+e.d*.3*Math.exp(-Math.pow((q-1.08)/.22,2))});
 else stamp(W,e.x,e.z,e.r,d=>e.d*Math.pow(1-d,e.p||1.6)*(1-.55*Math.exp(-d*d*40)))}
/* ver says which land: 1 the first one, 2 the first with beaches and plains, 3 (the present one) the same with lower hills and volcanoes.
   A saved world keeps the land it was saved with (the save's v), so the older ones stay */
function genWorld(P,ver=3){const old=ver===1;
 const r=mkRng(P.seed*7919+13),n1=noise2(P.seed+1),n2=noise2(P.seed+77),n3=noise2(P.seed+191);
 const h=new Float32Array(HN*HN),ox=r()*40,oz=r()*40,sea=lerp(-13,11,P.ocean);
 /* the land as it was until December 2026: ridges wherever the land is high, a steep shore. Kept so that a world saved then stays the world it was */
 if(old)for(let j=0;j<HN;j++)for(let i=0;i<HN;i++){const nx=i/(HN-1)*2-1,nz=j/(HN-1)*2-1;
  const c=fbm(n1,nx*1.45+ox,nz*1.45+oz,5),rid=1-Math.abs(2*fbm(n2,nx*2.1+oz,nz*2.1+ox,4)-1),rr=Math.hypot(nx,nz);
  h[j*HN+i]=(c-.5)*110+Math.pow(rid,2.4)*30*smooth(.42,.68,c)-smooth(.45,1.08,rr)*58+6+(n3(nx*11,nz*11)-.5)*3}
 else{
 /* The outline of the land is the raw noise cut at sea level (e0). Its profile is made apart from that:
    e0 goes through a curve that is nearly flat around the waterline, which gives a shelf, a beach and low ground
    behind it. How far a place lies inside the land (m, the land mask blurred over some 35 units) then lifts the
    plain, lets uplands roll, and lets mountain ridges rise in belts. So height is gained inland, not at the shore.
    The belts take a share of each world's inland (10 to 34%), so every world has some high ground and none is all
    mountain; how much and how high follows the crust (P.geo) and the seed.
    Since land 3 the belts are hills, not mountains: lower (G.a), fewer (G.q), broad-backed (G.f, G.o, G.b, G.p) and with a long foot (G.w, G.bo), and away from the
    shore the small crinkle of the outline's noise is left out of the height (ES, G.s), which is what makes a plain lie flat. */
 const G=ver===2?{a:[14,28],q:[.1,.34],f:2.1,o:3,b:.3,p:1.7,s:0,u:10,ul:[.3,.75],l:5,w:[.08,.12],bo:3}:{a:[8,14],q:[.08,.24],f:1.6,o:2,b:.45,p:1.4,s:1,u:8,ul:[.42,.84],l:4,w:[.17,.21],bo:2};
 const n4=noise2(P.seed+313),n5=noise2(P.seed+419),r2=mkRng(P.seed*31+7),rel=clamp(.1+.7*P.geo+(r2()-.5)*.6,0,1),mA=G.a[0]+G.a[1]*rel,bx=r2()*40,bz=r2()*40;
 const up=e=>.18*e+.15*(e<12?0:e>40?e-26:28*Math.pow((e-12)/28,3)*(1-(e-12)/56)),dn=d=>.22*d+.95*(d<1?0:d>17?d-9:16*Math.pow((d-1)/16,3)*(1-(d-1)/32));
 const N=HN*HN,E=new Float32Array(N),M=new Float32Array(N),T=new Float32Array(N),B=new Float32Array(N),ES=G.s?new Float32Array(N):null,bw=13,bs=[];
 for(let j=0;j<HN;j++)for(let i=0;i<HN;i++){const nx=i/(HN-1)*2-1,nz=j/(HN-1)*2-1,o=j*HN+i;
  E[o]=(fbm(n1,nx*1.45+ox,nz*1.45+oz,5)-.5)*110-smooth(.45,1.08,Math.hypot(nx,nz))*58+9.5-sea;M[o]=E[o]>0?1:0;
  if(ES)ES[o]=(fbm(n1,nx*1.45+ox,nz*1.45+oz,2)-.5)*110-smooth(.45,1.08,Math.hypot(nx,nz))*58+9.5-sea}
 for(let p=0;p<3;p++){
  for(let j=0;j<HN;j++)for(let i=0;i<HN;i++){let q=0;for(let d=Math.max(0,i-bw),d1=Math.min(HN-1,i+bw);d<=d1;d++)q+=M[j*HN+d];T[j*HN+i]=q/(2*bw+1)}
  for(let j=0;j<HN;j++)for(let i=0;i<HN;i++){let q=0;for(let d=Math.max(0,j-bw),d1=Math.min(HN-1,j+bw);d<=d1;d++)q+=T[d*HN+i];M[j*HN+i]=q/(2*bw+1)}}
 for(let j=0;j<HN;j++)for(let i=0;i<HN;i++){const o=j*HN+i;if(E[o]>0){B[o]=fbm(n4,(i/(HN-1)*2-1)*2.3+bx,(j/(HN-1)*2-1)*2.3+bz,G.bo);if(M[o]>.82)bs.push(B[o])}}
 bs.sort((a,b)=>a-b);const bq=bs.length?bs[Math.min(bs.length-1,(1-lerp(G.q[0],G.q[1],rel))*bs.length|0)]-.02:9;
 for(let j=0;j<HN;j++)for(let i=0;i<HN;i++){const nx=i/(HN-1)*2-1,nz=j/(HN-1)*2-1,o=j*HN+i,e0=E[o],m=M[o];let e;
  if(e0>0){const rid=1-Math.abs(2*fbm(n2,nx*G.f+oz,nz*G.f+ox,G.o)-1),upl=smooth(G.ul[0],G.ul[1],fbm(n5,nx*2.2+bz,nz*2.2+bx,2));
   const es=ES?lerp(e0,Math.max(2,.25*e0+.75*ES[o]),smooth(.56,.86,m)):e0;
   e=up(es)+smooth(.58,.98,m)*(G.l+G.u*upl*upl)+smooth(.82,.995,m)*smooth(bq-G.w[0],bq+G.w[1],B[o])*mA*(G.b+(1-G.b)*Math.pow(rid,G.p))}
  else e=-dn(-e0);
  h[o]=sea+e+(n3(nx*11,nz*11)-.5)*1.6*(.2+.8*smooth(3,16,Math.abs(e0)))}}
 const W={P,h,sea0:sea,ver,old,volc:[],vents:[],edits:[]};
 const nv=1+(P.geo>.4?1:0)+(P.geo>.8?1:0);
 for(let v=0;v<nv;v++){let x=0,z=0;for(let t=0;t<40;t++){x=(r()-.5)*WS*.62;z=(r()-.5)*WS*.62;if(W.volc.every(o=>Math.hypot(o.x-x,o.z-z)>120))break}
  if(ver<3){const R=32+r()*12,base=hAt(W,x,z),H=Math.max(base,sea)+32+r()*16-base;
   stamp(W,x,z,R,d=>H*(Math.pow(1-Math.max(d,.15),1.7)-.2*Math.max(0,1-(d/.15)*(d/.15))));W.volc.push({x,z,R});continue}
  /* land 3: a low cone with a long foot, 33 degrees under its top and 20 half way down, where it was 55 to 75 all the way. One that stands in the sea is as much wider as it has further to rise,
     so that what shows above the water is no steeper than one on land */
  const top=16+r()*7,base=hAt(W,x,z),H=Math.max(base,sea)+top-base,R=Math.min(78,(48+r()*10)*Math.max(1,H/top));
  stamp(W,x,z,R,d=>{const q=1-Math.max(d,.1);return H*(q*q-.07*Math.max(0,1-(d/.1)*(d/.1)))});W.volc.push({x,z,R})}
 const nvent=3+Math.round(P.geo*5);
 for(let t=0;t<900&&W.vents.length<nvent;t++){const x=(r()-.5)*WS*.8,z=(r()-.5)*WS*.8,hh=hAt(W,x,z),need=t<450?sea-14:t<750?sea-4:1e9;
  if(hh<need&&W.vents.every(o=>Math.hypot(o.x-x,o.z-z)>46)&&W.volc.every(o=>Math.hypot(o.x-x,o.z-z)>o.R)){stamp(W,x,z,7,d=>6.5*Math.exp(-d*d*5));W.vents.push({x,z})}}
 return W}

/* ---------- sim state ---------- */
/* k and id say where it happened and to which lineage, so the camera can go and look */
function say(S,c,s,k,id){const l={t:S.tick,c,s};if(k!==undefined){l.k=k;l.id=id|0}S.log.push(l);if(S.log.length>260)S.log.splice(0,S.log.length-260);S.news++}
function dirName(k){const x=rcx(k)/(WS/2),z=rcz(k)/(WS/2),ns=z<-.3?'north':z>.3?'south':'',ew=x<-.3?'west':x>.3?'east':'';return ns&&ew?ns+'-'+ew+'ern':ns||ew?(ns||ew)+'ern':'central'}
function placeName(S,k){const e=S.e[k];
 return'the '+dirName(k)+' '+(e<-18?'deep':e<-2.5?'shallows':e<2.5?'shore':e<16?'lowlands':'highlands')}
function targetT(S){return 2+24*S.P.warm+9.8*Math.log(1+1.5*(S.co2+S.co2P))-13*Math.min(1,S.dust)-6*S.iceFrac}
function newSim(P,ver){
 const W=genWorld(P,ver),S={P,W,R:mkRng(P.seed*9973+71),tick:0,alive:false,lifeT:-1,chem:0,origin:'',era:0,
  sea:W.sea0,Tg:0,co2:.6+.9*P.geo,co2P:0,o2:0,iron:1,dust:0,acid:0,storm:0,stormAmp:0,ventBoost:1,iceFrac:0,blue:0,iceAge:0,
  sp:[],dead:[],nextId:1,innFirst:{},innBy:{},innTry:{},kinds:{},extinct:0,log:[],news:0,fx:[],pending:[],lastGone:-99,orgMax:0,orgK:0,
  stats:{photoSea:0,photoLand:0,landAnimal:0,bio:[0,0,0,0],total:0},envT:-99,terrainDirty:true};
 for(const n of['org','orgB','nutB','rElev','lat','nut','moist','rf','vent','e','hab','temp','light','o2r','Kc','Kp','prod','mProd','cons','tmp'])S[n]=new Float32Array(NR);
 S.ice=new Uint8Array(NR);S.Kq=new Float32Array(NR*NB);S.mG=new Float32Array(NR*NB);S.bt=new Float32Array(NR*24);
 const n=noise2(P.seed+501);
 for(let k=0;k<NR;k++){const x=rcx(k),z=rcz(k);S.lat[k]=z/(WS/2);S.nut[k]=.55+.45*n(x*.02,z*.02);S.moist[k]=clamp(.25+.95*n(x*.013+9,z*.013+3),.15,1);S.rf[k]=.75+.5*n(x*.37+31,z*.37)}
 regionElev(S);S.Tg=targetT(S);updateEnv(S);
 say(S,'era',CHEMN[0]+'. '+CHEM[0]);return S}
function regionElev(S){const W=S.W;
 for(let k=0;k<NR;k++){const x0=(k%RG)*RS-WS/2,z0=(k/RG|0)*RS-WS/2;let s=0;for(let j=0;j<5;j++)for(let i=0;i<5;i++)s+=hAt(W,x0+(i+.5)*RS/5,z0+(j+.5)*RS/5);S.rElev[k]=s/25;
  const cx=x0+RS/2,cz=z0+RS/2;let v=0;for(const o of W.vents){const d=Math.hypot(o.x-cx,o.z-cz);v=Math.max(v,Math.exp(-d*d/600))}
  for(const o of W.volc){const d=Math.hypot(o.x-cx,o.z-cz);v=Math.max(v,.3*Math.exp(-d*d/1400))}S.vent[k]=v}}
function updateEnv(S){
 S.envT=S.tick;let ice=0;const L0=Math.max(.06,1-S.dust*.75);
 for(let k=0;k<NR;k++){const e=S.rElev[k]-S.sea,lat=S.lat[k];S.e[k]=e;S.hab[k]=Math.tanh(e/22);let T,fz;
  if(e>0){T=S.Tg+7*lat-.38*e;S.light[k]=L0;S.o2r[k]=S.o2;fz=T<-4}
  else{const d=-e,m=smooth(2,45,d),Ts=S.Tg+5*lat;T=lerp(Ts,4,m)+10*S.vent[k];fz=Ts<-2;S.light[k]=L0*Math.exp(-d/16)*(fz?.3:1);S.o2r[k]=S.o2*lerp(1,.4,m)*(1-.8*S.vent[k])}
  S.temp[k]=T;S.ice[k]=fz?1:0;if(fz)ice++}
 S.iceFrac=ice/NR;for(const s of S.sp)calcSuit(S,s)}

/* ---------- species ---------- */
function kindOf(s){const i=s.inn,g=s.guild;
 if(g===0)return(i&I.MULTI)?'ventgarden':'chemo';
 if(g===1){if(!(i&I.NUC))return'bloom';if(!(i&I.MULTI))return'alga';if(!(i&I.LAND))return s.size>.5?'kelp':'weed';
  if(!(i&I.VASC))return'moss';if(!(i&I.SEED))return s.size>.55?'treefern':'fern';return s.size>.5?'tree':'flower'}
 if(!(i&I.NUC))return'microbe';if(!(i&I.MULTI))return'protist';
 if(!(i&I.MOTILE))return(i&I.SHELL)?'coral':'sponge';
 if(i&I.MIND)return'thinker';
 if(i&I.LAND){if(i&I.FLIGHT)return(i&I.SKEL)?'bird':'winged';if(i&I.LIMBS)return(i&I.SKEL)?((i&I.WARM)?'beast':'reptile'):'bug';return'slug'}
 if(i&I.SKEL)return(i&I.WARM)?'whale':'fish';
 if(!(i&I.SENSE))return g===3?'jelly':'worm';
 return(i&I.SHELL)?'shellback':'squid'}
function derive(s){const inn=s.inn,c=s.guild>=2;
 const mx=(inn&(I.SKEL|I.VASC))?1:(inn&I.MULTI)?.6:(inn&I.NUC)?.3:.12,mn=(inn&I.MULTI)?.34:(inn&I.NUC)?.17:.02;
 s.size=clamp(s.size,mn,mx);s.bin=Math.min(NB-1,s.size*NB|0);
 let eff=1;if(inn&I.AERO)eff*=c?1.45:1.1;if(inn&I.NUC)eff*=1.15;if(c&&(inn&I.MOTILE))eff*=1.25;if(inn&I.SENSE)eff*=s.guild===3?1.35:1.12;
 if(inn&I.VASC)eff*=1.7;if(inn&I.SEED)eff*=1.25;if(inn&I.LIMBS)eff*=1.2;if(inn&I.WARM)eff*=1.1;if(inn&I.MIND)eff*=1.35;s.eff=eff;
 s.def=(1-.4*s.size)*((inn&I.SHELL)?.45:1)*((inn&I.MOTILE)?.8:1)*((inn&I.SENSE)?.85:1)*((inn&I.FLIGHT)?.6:1);
 s.r=s.r0*(1.45-s.size)*((inn&I.SHELL)?.88:1)*((inn&I.WARM)?.9:1)*((inn&I.AERO)?1.2:1);
 s.disp=(inn&I.FLIGHT)?.1:(inn&I.MOTILE)?.05:.012;s.kind=kindOf(s)}
function calcSuit(S,s){
 const q=s.suit,inn=s.inn,land=inn&I.LAND,aero=inn&I.AERO,cons=s.guild>=2,hardy=!(inn&I.NUC);
 const need=aero&&cons?.015+s.size*.2:0,tt=s.ttol*((inn&I.WARM)?2.2:1),ht=s.htol*((inn&I.FLIGHT)?1.6:1),pk=(1.3-s.ttol/50)*(1.15-s.htol*.3),tid=1.2+3.5*S.P.tide,sh=(inn&I.SHELL)?1-.6*S.acid:1;
 for(let k=0;k<NR;k++){const e=S.e[k];let b=1;
  if(e>0){if(!land)b=e<tid?.35:0}else if(land)b=e>-tid?.6:.03;
  if(b===0){q[k]=0;continue}
  const T=S.temp[k],dT=(T-s.topt)/tt,dH=(S.hab[k]-s.hab)/ht;let v=b*pk*sh*Math.exp(-dT*dT-dH*dH);
  const o=S.o2r[k];if(aero){if(need>0)v*=smooth(need*.4,need,o)}else if(!(inn&I.PHOTO))v*=1-.95*smooth(.015,.08,o);
  if(!hardy)v*=(1-smooth(42,58,T))*smooth(-28,-8,T);
  if(e>0){const m=S.moist[k];v*=s.guild===1?((inn&I.VASC)?lerp(.45,1,m):m*m):lerp(.6,1,m);if(S.ice[k])v*=.12}
  q[k]=v<.004?0:v}}
function mkSpecies(S,par){const R=S.R,s={id:S.nextId++,parent:par?par.id:0,born:S.tick,est:false,gain:'',guild:0,inn:0,size:.05,topt:15,ttol:10,hab:-.3,htol:.25,r0:.24,mut:1,hue:0,hue2:0,v:null,
  pop:new Float32Array(NR),suit:new Float32Array(NR),tot:0,land:0,peak:0,name:''};
 if(par){s.guild=par.guild;s.inn=par.inn;s.size=par.size;s.topt=par.topt;s.ttol=par.ttol;s.hab=par.hab;s.htol=par.htol;s.r0=par.r0;s.mut=par.mut;s.hue=par.hue;s.hue2=par.hue2;s.v=par.v.slice()}
 else s.v=[R(),R(),R(),R(),R(),R()];
 return s}
function nameFor(S,par,fresh){const R=S.R,pick=a=>a[R()*a.length|0];let g=par&&!fresh&&R()<.65?par.name.split(' ')[0]:'';
 if(!g){const a=pick(SY1),b=pick(SY2);g=a+((/[aeiouy]$/.test(a)&&/^[aeiou]/.test(b))?b.slice(1):b)}
 return g+' '+pick(EPI)}
function scalePop(s,f){const p=s.pop;for(let k=0;k<NR;k++)if(p[k]>0)p[k]*=f}
function kill(S,s){const i=S.sp.indexOf(s);if(i>=0)S.sp.splice(i,1);if(!s.est)return;
 s.died=S.tick;const d={id:s.id,parent:s.parent,born:s.born,died:S.tick,hue:s.hue,name:s.name,kind:s.kind,peak:Math.round(s.peak)};if(s.gain)d.gain=s.gain;S.dead.push(d);S.extinct++;
 if(s.peak>150&&S.tick-S.lastGone>12){S.lastGone=S.tick;say(S,'gone',`${s.name}, once common among the ${KN[s.kind]}, is gone.`)}}
function establish(S,s){s.est=true;let told=false;let k=0,b=0;for(let i=0;i<NR;i++)if(s.pop[i]>b){b=s.pop[i];k=i}
 if(s.gain&&S.innFirst[s.gain]===undefined){S.innFirst[s.gain]=S.tick;S.innBy[s.gain]=s.id;say(S,'mile',INNTXT[s.gain](s.name,placeName(S,k)),k,s.id);told=true}
 if(!S.kinds[s.kind]){S.kinds[s.kind]=S.tick;if(!told&&s.kind!=='chemo')say(S,'kind',`The first ${KN[s.kind]} appear in ${placeName(S,k)}: ${s.name}.`,k,s.id)}}

/* ---------- innovations: prerequisites, base chance and the part of the run where they usually arrive ---------- */
const INN=[
 {k:'photo',bit:I.PHOTO,p:.03,t:.13,ok:(s,S,r)=>s.guild===0&&S.e[r]<0&&S.light[r]>.1},
 {k:'graze',bit:0,p:.04,t:.19,ok:(s,S,r)=>s.guild<2&&!(s.inn&I.LAND)&&S.prod[r]>6},
 {k:'aero',bit:I.AERO,p:.12,t:.25,ok:(s,S)=>S.o2>.015},
 {k:'nuc',bit:I.NUC,p:.08,t:.31,ok:(s,S)=>(s.inn&I.AERO)&&S.o2>.03},
 {k:'hunt',bit:0,p:.05,t:.33,ok:(s,S,r)=>s.guild===2&&S.cons[r]>3},
 {k:'multi',bit:I.MULTI,p:.07,t:.41,ok:(s,S)=>(s.inn&I.NUC)&&S.o2>.045},
 {k:'motile',bit:I.MOTILE,p:.07,t:.4,ok:s=>s.guild>=2&&(s.inn&I.MULTI)},
 {k:'shell',bit:I.SHELL,p:.03,t:.45,ok:s=>s.guild>=2&&(s.inn&I.MULTI)},
 {k:'sense',bit:I.SENSE,p:.06,t:.45,ok:s=>!!(s.inn&I.MOTILE)},
 {k:'skel',bit:I.SKEL,p:.07,t:.5,ok:s=>!!(s.inn&I.SENSE)},
 {k:'land',bit:I.LAND,p:.07,t:.5,ok:(s,S,r)=>(s.inn&I.MULTI)&&S.o2>.07&&S.e[r]>-5&&(s.guild===1||(s.guild>=2&&(s.inn&I.MOTILE)&&S.stats.photoLand>40))},
 {k:'vasc',bit:I.VASC,p:.07,t:.56,ok:s=>s.guild===1&&!!(s.inn&I.LAND)},
 {k:'limbs',bit:I.LIMBS,p:.12,t:.6,ok:s=>s.guild>=2&&(s.inn&I.LAND)&&!!(s.inn&(I.SKEL|I.SHELL))},
 {k:'seed',bit:I.SEED,p:.05,t:.66,ok:s=>!!(s.inn&I.VASC)},
 {k:'flight',bit:I.FLIGHT,p:.05,t:.72,ok:s=>(s.inn&I.LIMBS)&&s.size<.62},
 {k:'warm',bit:I.WARM,p:.06,t:.74,ok:(s,S)=>(s.inn&I.LIMBS)&&(s.inn&I.SKEL)&&S.o2>.11},
 {k:'sea',bit:0,p:.012,t:.86,ok:(s,S,r)=>s.guild>=2&&(s.inn&I.LIMBS)&&(s.inn&I.SKEL)&&!(s.inn&(I.FLIGHT|I.MIND))&&S.e[r]<3},
 {k:'mind',bit:I.MIND,p:.03,t:.9,ok:s=>(s.inn&I.WARM)&&(s.inn&I.SENSE)&&!(s.inn&I.FLIGHT)&&s.size>.3}];
const bits=x=>{let c=0;while(x){c+=x&1;x>>=1}return c};
const SIMPLE={chemo:1,bloom:1,microbe:1,alga:1,protist:1};
/* is this step already held by a living lineage on the same side of the food web? if not, it is treated as a first */
function heldBy(S,d,inn){const c=d.guild>=2,l=d.inn&I.LAND,any=inn.bit===I.LAND;
 if(inn.bit){for(const s of S.sp)if(s.est&&(s.guild>=2)===c&&(any||(s.inn&I.LAND)===l)&&(s.inn&inn.bit))return true;return false}
 const lvl=d.inn&(I.NUC|I.MULTI);
 if(inn.k==='graze'){for(const s of S.sp)if(s.est&&s.guild>=2&&(s.inn&lvl)===lvl)return true;return false}
 if(inn.k==='hunt'){for(const s of S.sp)if(s.est&&s.guild===3&&(s.inn&lvl)===lvl)return true;return false}
 return S.innFirst[inn.k]!==undefined}
/* The world holds at most CAP lineages, and only a handful of any one kind, so new kinds always find room.
   A newcomer to a full kind must bring something new: a fresh trait, or a better fit to its birthplace than any relative. */
function makeRoom(S,d,par,kf){const sp=S.sp,cnt={};let top='',tn=0;
 for(const s of sp){const c=cnt[s.kind]=(cnt[s.kind]||0)+1;if(c>tn){tn=c;top=s.kind}}
 const own=(cnt[d.kind]||0)>=(SIMPLE[d.kind]?7:9);
 if(!own&&sp.length<CAP)return true;
 const kind=own?d.kind:top;let w=null,best=0;
 for(const s of sp)if(s.kind===kind){if(s!==par&&(!w||s.tot<w.tot))w=s;if(s.suit[kf]>best)best=s.suit[kf]}
 if(!w||(!d.gain&&w.tot>12&&!(own&&d.suit[kf]>best*1.25)))return false;kill(S,w);return true}
function speciate(S){
 const R=S.R,sp=S.sp,n=sp.length;
 const mm=(1+4*S.stormAmp*Math.min(1,S.storm/60))*(.75+.5*S.P.warm);
 if(R()>.13*mm*(n<8?1.7:1))return;
 let tw=0;for(const s of sp){s._w=s.est?Math.min(1,Math.log10(1+s.tot)/2.3)*s.mut*(1+.35*bits(s.inn)):0;tw+=s._w}
 if(tw<=0)return;
 let x=R()*tw,par=null;for(const s of sp){x-=s._w;if(x<=0){par=s;break}}
 if(!par)return;
  const p=par.pop,q=par.suit;let t2=0,k=-1;
 for(let i=0;i<NR;i++)if(p[i]>.4){const w=p[i]*(1.25-Math.min(1,q[i]));t2+=w;if(R()*t2<w)k=i}
 if(k<0)return;
 let kf=k;
 if(R()<.55){const d=R()*4|0,nx=(k%RG)+(d===0?1:d===1?-1:0),nz=(k/RG|0)+(d===2?1:d===3?-1:0);if(nx>=0&&nx<RG&&nz>=0&&nz<RG)kf=nz*RG+nx}
 const d=mkSpecies(S,par);let fresh=false;
 for(const inn of INN){
  if(inn.bit&&(d.inn&inn.bit))continue;if(!inn.ok(d,S,kf))continue;
  const first=!heldBy(S,d,inn),tk=inn.k+(d.guild>=2?'c':'p')+((d.inn&I.LAND)?'l':''),pace=clamp(S.tick/(inn.t*TOTAL),.25,3);
  const pe=first?inn.p*pace*pace*(1+(S.innTry[tk]||0)/3):inn.p*.4*Math.min(1,pace);
  if(R()>=pe){if(first&&pace>=1)S.innTry[tk]=(S.innTry[tk]||0)+1;continue}
  S.innTry[tk]=0;
  d.gain=inn.k;d.inn|=inn.bit;fresh=true;
  if(inn.k==='photo'){d.guild=1;d.hue=[110,140,95,285,170,45,125,150,75][R()*9|0]+gauss(R)*10}
  else if(inn.k==='graze'){d.guild=2;d.inn&=~I.PHOTO;d.hue+=60+R()*240}
  else if(inn.k==='hunt'){d.guild=3;d.size+=.03;d.hue+=40+R()*120}
  else if(inn.k==='nuc')d.size=Math.max(d.size,.18);
  else if(inn.k==='multi')d.size=Math.max(d.size,.36);
  else if(inn.k==='vasc')d.size+=.12;
  else if(inn.k==='sea'){d.inn&=~(I.LAND|I.LIMBS);d.hab=-.3;d.size+=.15}
  else if(inn.k==='land'){
   if(S.e[kf]<=0){let f=-1;const x0=kf%RG,z0=kf/RG|0;for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x0+dx,nz=z0+dz;if(nx>=0&&nx<RG&&nz>=0&&nz<RG&&S.e[nz*RG+nx]>0)f=nz*RG+nx}
    if(f<0){S.nextId--;return}kf=f}
   d.hab=Math.max(.08,S.hab[kf])}
  break}
 const j=.3+.5*R();
 if(d.gain!=='land'&&d.gain!=='sea')d.hab=lerp(d.hab,S.hab[kf],j)+gauss(R)*.05;
 d.topt=lerp(d.topt,S.temp[kf],j)+gauss(R)*1.5;
 d.ttol=clamp(d.ttol*Math.exp(gauss(R)*.15),6,24);d.htol=clamp(d.htol*Math.exp(gauss(R)*.15),.14,.6);
 d.size+=gauss(R)*.05+.008;d.r0=clamp(d.r0*Math.exp(gauss(R)*.08),.12,.36);d.mut=clamp(d.mut*Math.exp(gauss(R)*.1),.5,2);
 d.hue+=gauss(R)*(R()<.1?55:13);d.hue2+=gauss(R)*30;
 for(let i=0;i<6;i++)d.v[i]=R()<.07?R():clamp(d.v[i]+gauss(R)*.1,0,1);
 derive(d);calcSuit(S,d);
 if(d.suit[kf]<.03){S.nextId--;return}
 if(!makeRoom(S,d,par,kf)){S.nextId--;return}
 const amt=Math.max(.8,.2*p[k]);p[k]=Math.max(.1,p[k]-amt*.5);d.pop[kf]=amt;d.tot=amt;
 d.name=nameFor(S,par,fresh||d.kind!==par.kind);sp.push(d)}

/* ---------- chemistry before (and under) life ---------- */
function chemStep(S){
 const P=S.P,org=S.org,gv=.4+1.2*P.geo,td=.25+1.3*P.tide;let mx=0,mk=0;
 for(let k=0;k<NR;k++){const e=S.e[k],T=S.temp[k],sh=Math.exp(-e*e/30),sf=e<0?Math.exp(e/12):Math.exp(-e/5);
  const src=3.6e-4*S.rf[k]*(1.6*S.vent[k]*gv+sh*td+.22*sf)+S.orgB[k]*.004;
  const tf=T<-2?.6:T>75?.25:.6+.4*clamp(T/40,0,1),dec=2.1e-4*(T<0?.35:1+Math.max(0,(T-45)/25));
  let o=org[k];o+=src*tf*(1-o)-dec*o;if(!S.alive&&o>.3)o+=.015*(o-.3)*(1-o)*tf*S.rf[k];
  org[k]=o>1?1:o;S.orgB[k]*=.994;S.nutB[k]*=.9985;if(o>mx){mx=o;mk=k}}
 S.orgMax=mx;S.orgK=mk;if(S.alive)return;
 const th=[.07,.18,.3,.55,.78];
 while(S.chem<5&&mx>th[S.chem]){S.chem++;say(S,'era',CHEMN[S.chem]+'. '+CHEM[S.chem])}
 if(mx>.93&&S.R()<.02)firstLife(S,mk)}
function firstLife(S,k){
 const e=S.e[k],T=S.temp[k],again=S.lifeT>=0;
 S.origin=S.vent[k]>.45?'vent':T<0?'ice':Math.abs(e)<4?'pool':'sea';
 const s=mkSpecies(S,null);s.topt=T;s.ttol=12;s.hab=Math.min(S.hab[k],-.03);s.htol=.32;s.r0=.26;
 s.hue={vent:26,ice:200,pool:55,sea:170}[S.origin]+gauss(S.R)*10;s.hue2=s.hue+120;
 derive(s);calcSuit(S,s);s.name=nameFor(S,null,true);
 let best=k;for(let i=0;i<NR;i++)if(s.suit[i]>s.suit[best]&&Math.hypot(rcx(i)-rcx(k),rcz(i)-rcz(k))<RS*1.6)best=i;
 if(s.suit[best]<=0)for(let i=0;i<NR;i++)if(s.suit[i]>s.suit[best])best=i;
 s.pop[best]=3;s.tot=3;S.sp.push(s);S.alive=true;S.lifeT=S.tick;S.chem=5;
 const where={vent:'In the mineral chimneys of a deep vent',ice:'In brine channels under the ice',pool:'In a tidal pool that fills and dries with the moon',sea:'In the sunlit shallows'}[S.origin];
 say(S,'era',(again?'Life, again. ':'First life. ')+where+', a membrane closes around a strand that copies itself. '+s.name+' divides.');
 if(S.era<1)S.era=1;S.fx.push({t:'life',k:best})}

/* ---------- populations ---------- */
function popStep(S){
 const sp=S.sp,bt=S.bt;bt.fill(0);
 for(const s of sp){const o=s.guild*NB+s.bin,p=s.pop;for(let k=0;k<NR;k++){const v=p[k];if(v>0)bt[k*24+o]+=v}}
 const Kc=S.Kc,Kp=S.Kp,prod=S.prod,mP=S.mProd,Kq=S.Kq,mG=S.mG,E=S.e;
 for(let k=0;k<NR;k++){const b=k*24,e=E[k];let pr=0,gz=0;for(let i=0;i<12;i++)pr+=bt[b+i];for(let i=12;i<18;i++)gz+=bt[b+i];
  prod[k]=pr;Kc[k]=55*S.vent[k]*S.ventBoost+28*S.org[k]*(e<0?1:.3);
  Kp[k]=(e>0?125*S.light[k]:100*S.light[k]*S.nut[k])*(1+S.nutB[k]);
  mP[k]=Math.min(.2,.1*gz/(pr+4));
  let below=0,pb=0,ct=gz;for(let i=0;i<NB;i++){below+=bt[b+12+i]+.5*pb;pb=bt[b+18+i];ct+=pb;Kq[k*NB+i]=.3*below}
  S.cons[k]=ct;
  let above=0;for(let i=NB-1;i>=0;i--){above+=bt[b+18+i];mG[k*NB+i]=Math.min(.22,.12*above/(gz+3))}}
 const st=S.stats;st.photoSea=st.photoLand=st.landAnimal=st.total=0;st.bio[0]=st.bio[1]=st.bio[2]=st.bio[3]=0;
 for(const s of sp){const p=s.pop,q=s.suit,g=s.guild,bn=s.bin,o=g*NB+bn,r=s.r,eff=s.eff,def=s.def,wu=g===1?.75:.4,wd=g===1?.2:.4;let tot=0,land=0,mx=0,km=0;
  for(let k=0;k<NR;k++){let v=p[k];if(v<=0)continue;const b=k*24+o;
   const K=q[k]*eff*(g===0?Kc[k]:g===1?Kp[k]:g===2?.32*prod[k]:Kq[k*NB+bn]);
   const crowd=bt[b]+(bn<NB-1?wu*bt[b+1]:0)+(bn>0?wd*bt[b-1]:0);
   let gr=K>.02?r*(1-crowd/K):-.5;if(gr<-.5)gr=-.5;
   const m=g<2?mP[k]:g===2?mG[k*NB+bn]:.5*mG[k*NB+Math.min(NB-1,bn+1)];
   v+=v*(gr-m*def);if(v<.03)v=0;p[k]=v;tot+=v;if(v>mx){mx=v;km=k}if(E[k]>0)land+=v}
  s.tot=tot;s.land=land;s.kmax=km;if(tot>s.peak)s.peak=tot;st.bio[g]+=tot;st.total+=tot;
  if(g===1){st.photoLand+=land;st.photoSea+=tot-land}else if(g>=2)st.landAnimal+=land}}
function disperse(S){const tmp=S.tmp;
 for(const s of S.sp){const p=s.pop,q=s.suit,d=s.disp;tmp.fill(0);
  for(let k=0;k<NR;k++){const v=p[k];if(v<.3)continue;const x=k%RG,z=k/RG|0,m=v*d;
   if(x>0&&q[k-1]>.04){tmp[k-1]+=m;tmp[k]-=m}if(x<RG-1&&q[k+1]>.04){tmp[k+1]+=m;tmp[k]-=m}
   if(z>0&&q[k-RG]>.04){tmp[k-RG]+=m;tmp[k]-=m}if(z<RG-1&&q[k+RG]>.04){tmp[k+RG]+=m;tmp[k]-=m}}
  for(let k=0;k<NR;k++)if(tmp[k]!==0)p[k]+=tmp[k];
  /* now and then a few individuals raft or drift to a place that is not next door */
  if(S.R()<.15){const k=s.kmax|0;if(p[k]>1){const x=clamp((k%RG)+Math.round((S.R()-.5)*13),0,RG-1),z=clamp((k/RG|0)+Math.round((S.R()-.5)*13),0,RG-1),t=z*RG+x;if(p[t]<=0&&q[t]>.15)p[t]=.3}}}}
function census(S){for(let i=S.sp.length-1;i>=0;i--){const s=S.sp[i];if(s.tot<.06)kill(S,s);else if(!s.est&&S.tick-s.born>25&&s.tot>3)establish(S,s)}}
function updEra(S){const f=S.innFirst;let e=S.era;
 if(e<2&&f.photo!==undefined)e=2;if(e===2&&S.o2>.03)e=3;if(e<4&&f.nuc!==undefined)e=4;if(e<5&&f.multi!==undefined)e=5;if(e<6&&f.motile!==undefined)e=6;
 if(e<7&&f.land!==undefined)e=7;if(e<8&&f.vasc!==undefined&&(f.limbs!==undefined||f.flight!==undefined))e=8;if(e<9&&f.mind!==undefined)e=9;
 if(e>S.era){S.era=e;say(S,'era','A new era: '+ERAS[e][0].toLowerCase()+'.')}}

/* ---------- planet ---------- */
function globals(S){
 const P=S.P,st=S.stats;
 S.dust*=.989;if(S.dust<.002)S.dust=0;S.acid*=.992;S.co2P*=.9975;S.ventBoost=1+(S.ventBoost-1)*.996;
 if(S.storm>0)S.storm--;else S.stormAmp=0;
 const ct=Math.max(.15,.6+.9*P.geo-.5*Math.min(1,st.photoLand/2500));S.co2+=(ct-S.co2)*.004;
 S.Tg+=(targetT(S)-S.Tg)*.03;S.sea+=(S.W.sea0-8*S.iceFrac-S.sea)*.008;
 const pp=st.photoSea+1.6*st.photoLand;
 if(S.iron>0&&pp>0){S.iron-=pp*4.5e-7*(1.4-.8*P.geo);if(S.iron<=0){S.iron=0;say(S,'air','The iron in the seas has rusted away. Oxygen starts to build in the water and the air.')}}
 S.o2+=(.31*(1-Math.exp(-pp/5200))*(S.iron>0?.04:1)-S.o2)*.004;
 if(!S.blue&&S.o2>.1){S.blue=1;say(S,'air','The haze clears. The sky turns blue.')}
 if(!S.iceAge&&S.iceFrac>.3){S.iceAge=1;say(S,'air','Ice spreads out from the cold north and the seas draw back.')}
 else if(S.iceAge&&S.iceFrac<.14){S.iceAge=0;say(S,'air','The ice retreats.')}}

/* ---------- events: each rolls a magnitude m in 0..1; effects range from a local scar to a mass extinction ---------- */
function blast(S,x,z,Rb,fmax,land){for(let k=0;k<NR;k++){const d=Math.hypot(rcx(k)-x,rcz(k)-z),f=clamp(1.2-d/Rb,0,1)*fmax;if(f<=0)continue;const g=land&&S.e[k]<-6?.4:1;for(const s of S.sp)s.pop[k]*=1-f*g}}
function evMeteor(S,x,z,m,user){
 const W=S.W,R=S.R;x=clamp(x,-225,225);z=clamp(z,-225,225);
 const rad=5+24*m,k0=regOf(x,z),wet=hAt(W,x,z)<S.sea-1,n0=S.sp.length,G=m*m,Rb=rad*4.5;
 const ed={t:'c',x,z,r:rad,d:rad*.4};W.edits.push(ed);applyEdit(W,ed);regionElev(S);S.terrainDirty=true;
 S.dust=Math.min(1.3,S.dust+G*1.3);blast(S,x,z,Rb,.995,false);
 for(let k=0;k<NR;k++){const d=Math.hypot(rcx(k)-x,rcz(k)-z),f=clamp(1.2-d/Rb,0,1);if(f>0){S.orgB[k]+=.5*m*f+.05;S.nutB[k]+=1.2*m*f}
  else if(wet&&Math.abs(S.e[k])<5)for(const s of S.sp)s.pop[k]*=1-.5*m}
 for(const s of S.sp){const ex=s.hab>0?1:lerp(.85,.2,clamp(-s.hab*1.2,0,1));scalePop(s,Math.exp(-30*G*(.12+.9*s.size)*ex*(.4+1.2*R())))}
 say(S,'event',(m>.7?'A mountain of rock and ice':m>.35?'A large meteor':'A meteor')+' strikes '+placeName(S,k0)+'.'+(m>.6?' Dust veils the sun and the world cools.':m>.3?' Dust dims the sky for a while.':wet?' The sea closes over it.':' The crater glows, then cools.')+(S.alive?'':' It brings water, carbon and heat.'));
 if(S.alive&&(user||m>.3))S.pending.push({at:S.tick+140,ext:S.extinct,n:n0});
 S.fx.push({t:'meteor',x,z,m,rad});updateEnv(S)}
function evVolcano(S,vi,m,user){
 const W=S.W,R=S.R,v=W.volc[vi];if(!v)return;const n0=S.sp.length,cat=m>.8,k0=regOf(v.x,v.z);
 /* on land 3 lava runs further and lies thinner, so that a cone does not grow into a spire over a story */
 const ed=W.ver>=3?{t:'l',x:v.x,z:v.z,r:v.R*(.8+.3*m),d:.6+2.4*m,p:1.3}:{t:'l',x:v.x,z:v.z,r:v.R*(.7+.5*m),d:2+9*m};W.edits.push(ed);applyEdit(W,ed);regionElev(S);S.terrainDirty=true;
 blast(S,v.x,v.z,30+70*m,.97*(.5+.5*m),true);
 for(let k=0;k<NR;k++){const d=Math.hypot(rcx(k)-v.x,rcz(k)-v.z);S.nutB[k]+=1.5*m*Math.exp(-d*d/16000)}
 S.dust=Math.min(1.3,S.dust+.22*m+(cat?.45:0));S.co2P+=.7*m;S.acid=Math.min(1,S.acid+.15*m+.7*m*m);S.ventBoost+=.8*m;
 for(const s of S.sp)scalePop(s,Math.exp(-(cat?18*(m-.6):1.5*m)*((s.inn&I.SHELL)?1.6:.8)*(s.hab<=0?1:.55)*(.4+.8*s.size)*(.4+1.2*R())));
 const nm='The '+dirName(k0)+' volcano';
 say(S,'event',cat?`The crust splits. ${nm} pours out lava and ash for an age. The seas turn sour and the air grows thick.`:m>.4?`${nm} erupts. Ash falls far and wide and the seas grow more acid.`:`${nm} rumbles and builds new rock.`);
 if(S.alive&&(user||m>.3))S.pending.push({at:S.tick+160,ext:S.extinct,n:n0});
 S.fx.push({t:'volcano',vi,m});updateEnv(S)}
function evSolar(S,m,user){
 const R=S.R,n0=S.sp.length,sh=clamp(S.o2/.17,0,1);
 S.storm=Math.max(S.storm,60+240*m);S.stormAmp=Math.max(S.stormAmp,m);
 for(const s of S.sp){const ex=s.hab>.02?1:s.hab>-.35?.45:0;if(ex)scalePop(s,Math.exp(-12*m*ex*(1-.88*sh)*(.4+1.2*R())))}
 for(let k=0;k<NR;k++)if(S.e[k]>-8)S.orgB[k]+=.25*m;
 say(S,'event',(m>.6?'A violent solar storm':'A solar storm')+' washes over the planet.'+(!S.alive?' Hard light breaks molecules apart and knits new ones.':sh<.4?' With no ozone to shield it, life near the surface burns. In the deep, nothing notices.':' The ozone layer takes most of the blow. Mutations run high for a while.'));
 if(S.alive&&(user||m>.3))S.pending.push({at:S.tick+120,ext:S.extinct,n:n0});
 S.fx.push({t:'solar',m})}
function nature(S){
 if(!S.P.nature)return;const R=S.R;
 if(R()<.0005*(1+5*Math.exp(-S.tick/1200)))evMeteor(S,(R()-.5)*WS*.9,(R()-.5)*WS*.9,Math.pow(R(),3),false);
 if(R()<.0004*(.3+1.7*S.P.geo))evVolcano(S,R()*S.W.volc.length|0,R()*R(),false);
 if(R()<.00035)evSolar(S,Math.pow(R(),1.7),false)}

function simTick(S){
 S.tick++;globals(S);if(S.tick-S.envT>=4)updateEnv(S);chemStep(S);
 if(S.alive){
  if(S.sp.length){popStep(S);if(S.tick&1)disperse(S);census(S);speciate(S);updEra(S)}
  if(!S.sp.length){S.alive=false;S.chem=5;const st=S.stats;st.photoSea=st.photoLand=st.landAnimal=st.total=0;say(S,'era','Nothing is left alive. The chemistry starts over.')}}
 nature(S);
 for(let i=S.pending.length-1;i>=0;i--){const p=S.pending[i];if(S.tick<p.at)continue;S.pending.splice(i,1);const lost=S.extinct-p.ext,fr=lost/Math.max(1,p.n);
  say(S,'after',lost<=0?'Life absorbs the blow.':fr>.5?`A mass extinction. ${lost} of ${p.n} lineages are gone, and the survivors inherit an emptied world.`:fr>.2?`${lost} of ${p.n} lineages did not survive the aftermath.`:`${lost} lineage${lost>1?'s were':' was'} lost in the aftermath.`)}}

/* ---------- save and load ---------- */
const r3=v=>Math.round(v*1000)/1000;
function saveSim(S){
 const arr=a=>Array.from(a,r3),sparse=a=>{const o=[];for(let k=0;k<NR;k++)if(a[k]>0)o.push(k,r3(a[k]));return o};
 return{v:S.W.ver,P:S.P,tick:S.tick,rng:S.R.o.a,alive:S.alive,lifeT:S.lifeT,chem:S.chem,origin:S.origin,era:S.era,
  g:[S.sea,S.Tg,S.co2,S.co2P,S.o2,S.iron,S.dust,S.acid,S.storm,S.stormAmp,S.ventBoost,S.blue,S.iceAge],
  org:arr(S.org),orgB:arr(S.orgB),nutB:arr(S.nutB),edits:S.W.edits,nextId:S.nextId,innFirst:S.innFirst,innBy:S.innBy,innTry:S.innTry,kinds:S.kinds,extinct:S.extinct,
  sp:S.sp.map(s=>({id:s.id,parent:s.parent,born:s.born,est:s.est,gain:s.gain,guild:s.guild,inn:s.inn,size:r3(s.size),topt:r3(s.topt),ttol:r3(s.ttol),hab:r3(s.hab),htol:r3(s.htol),r0:r3(s.r0),mut:r3(s.mut),hue:r3(s.hue),hue2:r3(s.hue2),v:s.v.map(r3),peak:r3(s.peak),name:s.name,pop:sparse(s.pop)})),
  dead:S.dead,log:S.log,pending:S.pending}}
function loadSim(o){
 const S=newSim(o.P,o.v>=2?o.v:1);for(const e of o.edits){S.W.edits.push(e);applyEdit(S.W,e)}regionElev(S);
 S.tick=o.tick;S.alive=o.alive;S.lifeT=o.lifeT;S.chem=o.chem;S.origin=o.origin;S.era=o.era;
 [S.sea,S.Tg,S.co2,S.co2P,S.o2,S.iron,S.dust,S.acid,S.storm,S.stormAmp,S.ventBoost,S.blue,S.iceAge]=o.g;
 S.org.set(o.org);S.orgB.set(o.orgB);S.nutB.set(o.nutB);S.nextId=o.nextId;S.innFirst=o.innFirst;S.innBy=o.innBy||{};S.innTry=o.innTry;S.kinds=o.kinds;S.extinct=o.extinct;
 S.dead=o.dead;S.log=o.log;S.pending=o.pending;
 for(const d of o.sp){const s=mkSpecies(S,null);S.nextId--;Object.assign(s,d,{pop:s.pop});let km=0,kv=0;for(let i=0;i<d.pop.length;i+=2){s.pop[d.pop[i]]=d.pop[i+1];s.tot+=d.pop[i+1];if(d.pop[i+1]>kv){kv=d.pop[i+1];km=d.pop[i]}}s.kmax=km;derive(s);S.sp.push(s)}
 updateEnv(S);S.terrainDirty=true;S.R.o.a=o.rng;return S}   /* the dice last: nothing above may have thrown them */


export{nature,TOTAL,TAU,rcx,rcz,hAt,clamp,NR,saveSim,newSim,loadSim,evMeteor,evVolcano,evSolar,GYR,CHEMN,ERAS,CHEM,hsl,KN,placeName,I,simTick,WS,HN,fbm,RG,mkRng,lerp,smooth,mix3,RS,regOf,noise2,gauss,applyEdit,stamp,kindOf,derive};
