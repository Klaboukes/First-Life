// What grows: which plant stands where, its shadow on the ground, and the order in which its strokes are let go far off. The plants themselves are painted
// elsewhere: trees with a crown on a trunk in trees.js; palms, bamboo, cacti, columns, wands and shrubs in shrubs.js; the low growth of the land (grass
// that leans with the wind, reeds along the water, flowers in fields) in herbs.js; what grows under water (corals, sea fans, sponges, kelp, sea grass) in
// seabed.js. What is left here paints the boulders and the far forms.
import * as THREE from 'three';
import {RS,RG,AH,HALF,TAU,SEA,lerp,smooth,mix3,mul,mkRng,woodAt,fieldAt,fbm} from '../world/world.js';
import {NF,layer,put,lie,more,strokeMesh,strokeMat} from '../paint/brush.js';
import {tree} from './trees.js';
import {plant} from './shrubs.js';
import {rooted,floor as floorP,scarce} from './seabed.js';
import {sward} from './sward.js';
import {grass as grassP,reed as reedP,flower as flowerP,cushion as cushionP} from './herbs.js';
import {W,T0,NOW,H,nrm,lit,sunVis,shadeAt,SUNK,BACK,groundAlb,meadowAlb,snowAt,fieldMask,FIELDS,SUN,SUNH,SHL,SURF,colOf,hooks,hang,COMMON,RANKD,keepAt,RANKL,LOWLOD,dropTile,reg,scene} from '../paint/paint.js';
import {FLORA,LOW} from '../world/nature.js';

const treeMat=strokeMat(COMMON,['WORLD','LENS 1.','RANK','CULL'],{uniforms:{uRank:{value:RANKD}}}),shadeMat=strokeMat(COMMON,['WORLD'],{blend:true,minPx:2});
const herbMat=strokeMat(COMMON,['WORLD','LENS 1.','THIN','RANK','HERB','CULL'],{blend:true,minPx:2,uniforms:{uLod:{value:LOWLOD},uRank:{value:RANKL}}});
/* a brush is built when it is first drawn with, which holds up that frame for .1 to .2 s. A mesh without a stroke has these built with the rest, while the canvas is bare (in paint.js that of the finer ground) */
for(const m of[treeMat,herbMat])hang(strokeMesh(layer(1),m),7);
const SNOWC=[.92,.92,.97];

/* the stroke being put down: into layer TL, at the second PB, with dice of the plant's own. RK: what the stroke is to the plant's form,
   0 its body (a trunk, the one dark stroke of a conifer or a cypress), .5 a mass of a crown blocked in, which stays nearly as long,
   1 what shows of it (a dab of leaf or a light on it, the dark heart of a mass of leaf, a bough, a bare limb, twigs), .7 blossom, which goes
   a little later, 2 a small touch, a little sooner, 2.5 a limb inside a crown, which shows only where the leaf has gone, so it goes first,
   3 a touch seen only near by, first of all. Far off the body stays and the rest thins out */
let TL=null,SL=null,PB=0,pr=Math.random,RK=1;
const q=(a,b)=>a+(b-a)*pr();
/* the brush lent to trees.js, shrubs.js and seabed.js: a stroke with its rank, and this plant's dice; nn: the way the surface faces that it lies on (none: it faces the eye), op: how far it covers */
const brush=(rk,a,m,b,w,c1,c2,sh,dry,s0,s2,tr,gl,nn,op)=>{RK=rk;const i=PS(a,m,b,w,c1,c2,sh,dry,s0,s2,tr,gl);if(nn)lie(TL,i,nn);if(op)TL.a[i+23]=op;return i},dice=()=>pr();
const cap=c=>{const m=Math.max(c[0],c[1],c[2]);if(m>1.15){const k=1.15/m;c[0]*=k;c[1]*=k;c[2]*=k}return c};
function PS(p0,pm,p2,w,c1,c2,shape,dry,s0,s2,trans,glow){const i=put(TL,p0[0],p0[1],p0[2],pm[0],pm[1],pm[2],p2[0],p2[1],p2[2],w,cap(c1),cap(c2),shape,PB,dry,1,pr());more(TL,i,s0||0,s2||0,trans||0,glow||0);TL.a[i+28]=RK;PB+=.014;return i}
/* the strokes of one plant, from..TL.n, get their ranks: the body first, then the rest in an order of the plant's own dice that mixes
   them, so that a far tree keeps some of each and the colour of the woods stays what it was (with the dark hearts kept first the far
   woods went dark). The ranks run evenly from 0 to 1, so that a plant that keeps a third keeps a third of its strokes. A plant of many
   strokes (a tree of trees.js) keeps no more than KF far off: its first KF share the ranks up to the least that is kept, the rest the others.
   .5: a mass of a crown blocked in (trees.js), kept right after the body, so that a far crown keeps its outline. 3: a touch that only shows
   near by (a tree's fine touches), which goes first of all.
   small: a shrub keeps no more than KS, and lets the rest go sooner, between some 50 and 130 units: it is a fifth of a tree's height. A coral is as small:
   KC; and no stroke under water ranks above .85, or the last of them would never show in full, also close by (the fade of RANK runs .15 past the rank).
   Slot 29: 1 where a stroke may grow broader as the others go (not the body: a conifer would grow fat) */
const KF=16,KS=10,KC=9;
function ranks(from,small){const a=TL.a,n=TL.n-from,s=[];if(n<1)return;
 for(let j=0;j<n;j++){const c=a[(from+j)*NF+28];s.push([c<.4?pr()*.1:c<.6?.5+pr()*.1:c<.8?.8+pr()*.8:c<1.5?.8+pr():c<2.2?.85+pr():c<2.8?1.2+pr():2.2+pr(),j])}
 const z=RANKD.z,k0=Math.min(n*z,small?W.under?KC:KS:KF),top=W.under?.85:small?.74:1;
 s.sort((x,y)=>x[0]-y[0]);for(let k=0;k<n;k++){const o=(from+s[k][1])*NF;a[o+29]=s[k][0]<.5?0:1;a[o+28]=k<k0?(k+.5)/k0*z:z+(k-k0+.5)/(n-k0)*(top-z)}}
/* a coral has many strokes that show only near by, and a world under water some 13000 plants: where the eye never comes near one (its loop wanders no
   further out than 1.36 times W.ring, nor can it be steered: RM in eye.js) the strokes that it would never be seen to keep are not kept in memory either */
function prune(from,x,z){const far=Math.hypot(x-W.mid[0],z-W.mid[1])-W.ring*1.36;if(far<RANKD.x)return;const a=TL.a,k=keepAt(far)+.03;let j=from;
 for(let i=from;i<TL.n;i++)if(a[i*NF+28]<=k){if(i>j)a.copyWithin(j*NF,i*NF,i*NF+NF);j++}TL.n=j}
/* a region's strokes in order of rank, so that it can draw only the first of them; the ranks, sorted, go with the mesh */
function byRank(L){const n=L.n,a=L.a;L.max=Math.max(1,n);const o=new Uint32Array(n).map((_,i)=>i),b=new Float32Array(L.max*NF),rk=new Float32Array(n);
 o.sort((x,y)=>a[x*NF+28]-a[y*NF+28]);for(let k=0;k<n;k++){b.set(a.subarray(o[k]*NF,o[k]*NF+NF),k*NF);rk[k]=b[k*NF+28]}L.a=b;return rk}
/* how far the middles of a layer's strokes reach on the map, and a little more for the wind; and from how low to how high they go */
function reach(L){const a=L.a,e=[1e9,-1e9,1e9,-1e9,1e9,-1e9];for(let i=0;i<L.n;i++){const o=i*NF,x=a[o+4]*.5+(a[o]+a[o+8])*.25,z=a[o+6]*.5+(a[o+2]+a[o+10])*.25;
  if(x<e[0])e[0]=x;if(x>e[1])e[1]=x;if(z<e[2])e[2]=z;if(z>e[3])e[3]=z;const y0=Math.min(a[o+1],a[o+9]),y1=Math.max(a[o+1],a[o+9]);if(y0<e[4])e[4]=y0;if(y1>e[5])e[5]=y1}return[e[0]-4,e[1]+4,e[2]-4,e[3]+4,e[4]-1,e[5]+2]}
const vary=(c,k)=>{const a=1+(pr()-.5)*k,b=(pr()-.5)*k*.5;return[c[0]*a*(1+b),c[1]*a,c[2]*a*(1-b)]};
const one=c=>c?(Array.isArray(c[0])?c[Math.floor(pr()*c.length)]:c):null;
/* a boulder: a dark body and the side the light is on */
function boulder(b,sv){const s=b.s,g=W.ground,n=1+Math.floor(pr()*2.4);
 for(let i=0;i<n;i++){const ox=i?q(-.6,.6)*s:0,oz=i?q(-.6,.6)*s:0,r=s*q(.6,1)*(i?.7:1),p=[b.x+ox,H(b.x+ox,b.z+oz)+r*.4,b.z+oz];
  const dk=lit(g.rock,[-SUNH[0]*.6,.2,-SUNH[2]*.6],sv*.6,p[1],.85),lt=lit(W.snow?SNOWC:g.rock2,[SUNH[0]*.6,.7,SUNH[2]*.6],sv,p[1],1.1);
  PS([p[0]-r*.7,p[1]-r*.1,p[2]],[p[0],p[1]+r*.05,p[2]],[p[0]+r*.7,p[1]-r*.1,p[2]],r*1.05,dk,mul(dk,1.25),3,.3,0,0,0,0);
  PS([p[0]-r*.4+SUNH[0]*r*.25,p[1]+r*.25,p[2]+SUNH[2]*r*.25],[p[0]+SUNH[0]*r*.25,p[1]+r*.36,p[2]+SUNH[2]*r*.25],[p[0]+r*.4+SUNH[0]*r*.25,p[1]+r*.22,p[2]+SUNH[2]*r*.25],r*.5,lt,mul(lt,1.2),3,.5,0,0,0,0)}}
/* the shadow a thing throws: a soft dark stroke on the ground, away from the sun, in the colour the ground has in the shade */
function castShade(x,z,len,wid,op){if(shadeAt(x,z)<.35)return;const sx=x+SUNH[0]*len*.12,sz=z+SUNH[2]*len*.12,ex=x-SUNH[0]*len,ez=z-SUNH[2]*len,mx=(sx+ex)/2,mz=(sz+ez)/2,hm=H(mx,mz);if(hm<SEA+.15)return;
 const n=nrm(mx,mz),c=lit(groundAlb(mx,mz,hm,n[1]),n,0,hm,.8),i=put(SL,sx,H(sx,sz)+.28,sz,mx,hm+.3,mz,ex,Math.max(H(ex,ez),SEA)+.28,ez,wid,c,mul(c,1.12),4,PB-.3,.3,op,pr());lie(SL,i,n)}

/* a plant far off, past the edge of the map where the eye never comes: its dark body and the light on it, two or three strokes */
function farForm(x,y,z,h,f,sv){const d=f.def,leaf=one(f.leaf)||mix3(d.trunk,[.3,.26,.22],.4),bare=!f.leaf,sw=h*.012,w=d.w||.3;
 const dk=lit(leaf,[-SUNH[0]*.5,.25,-SUNH[2]*.5],sv*.55,y+h*.5,.82),lt=lit(leaf,[SUNH[0]*.6,.7,SUNH[2]*.6],sv,y+h*.7,1.08),dry=bare?.85:.35;
 if(d.form==='spire'||d.form==='column'||d.form==='bamboo'||d.form==='cactus'||d.form==='kelp'||d.form==='wands'){const r=h*Math.min(w,.3)*1.1;
  PS([x,y,z],[x,y+h*.5,z],[x,y+h,z],r*2,dk,vary(mul(dk,1.2),.15),1,dry,0,sw,.15,0);
  PS([x+SUNH[0]*r*.4,y+h*.1,z+SUNH[2]*r*.4],[x+SUNH[0]*r*.45,y+h*.5,z+SUNH[2]*r*.45],[x+SUNH[0]*r*.1,y+h*.95,z+SUNH[2]*r*.1],r,lt,mul(lt,1.2),1,dry+.15,0,sw,.25,0);return}
 const low=d.small||d.form==='dome'||d.form==='fan',r=h*w*.5,ry=low?h*.5:Math.min(r*.8,h*.45),cy=low?y+h*.5:y+h-ry;
 if(!low){const bk=lit(d.trunk,[-SUNH[0],.2,-SUNH[2]],sv,y+h*.3);PS([x,y-.2,z],[x,y+(cy-y)*.5,z],[x,cy,z],h*.045+.14,bk,mul(bk,1.3),1,.3,0,0,0,0)}
 PS([x,cy-ry*.8,z],[x,cy,z],[x,cy+ry*.8,z],r*2.1,dk,vary(mul(dk,1.2),.15),3,dry,sw*.8,sw,.2,0);
 PS([x+SUNH[0]*r*.35,cy-ry*.1,z+SUNH[2]*r*.35],[x+SUNH[0]*r*.35,cy+ry*.3,z+SUNH[2]*r*.35],[x+SUNH[0]*r*.3,cy+ry*.75,z+SUNH[2]*r*.3],r*1.3,lt,vary(mul(lt,1.15),.2),3,dry+.1,sw*.8,sw,.3,0)}
/* how high a plant stands (r: the first of its own dice), and how wide and how long its shadow lies on land */
const highOf=(p,d,r)=>lerp(d.h[0],d.h[1],p.s-.5>0?Math.min(1,(p.s-.5)*1.6):0)*(.9+.2*r);
const wideOf=(d,h)=>d.form==='column'||d.form==='cactus'||d.form==='wands'||d.form==='bamboo'||d.form==='kelp'||d.form==='fan'?h*.18:d.form==='spire'?h*d.w*1.5:d.form==='shrub'||d.form==='dome'?h*d.w*.9:h*d.w*1.7;
const longOf=(d,h)=>Math.min(h*SHL,46)*(d.form==='shrub'?1.1:.95);
/* the shadows of the plants that fall within r of (cx, cz), as castShade lays them: shade(x, z) is how deep they lie at a place, 0 to 1. What is painted on the ground there after the
   shadow (sward.js) must take its light from this, or it lies lit in the shade */
function shades(cx,cz,r){const S=[];for(const p of W.plants){if(Math.abs(p.x-cx)>r+48||Math.abs(p.z-cz)>r+48)continue;const d=W.flora[p.sp].def,h=highOf(p,d,mkRng(p.r*1e9)()),len=longOf(d,h),wid=Math.max(wideOf(d,h),.5);
  const sx=p.x+SUNH[0]*len*.12,sz=p.z+SUNH[2]*len*.12,ex=p.x-SUNH[0]*len,ez=p.z-SUNH[2]*len;if(Math.min(sx,ex)-wid>cx+r||Math.max(sx,ex)+wid<cx-r||Math.min(sz,ez)-wid>cz+r||Math.max(sz,ez)+wid<cz-r||shadeAt(p.x,p.z)<.35||H((sx+ex)/2,(sz+ez)/2)<SEA+.15)continue;
  const dx=ex-sx,dz=ez-sz,l=Math.hypot(dx,dz);if(l<.01)continue;S.push([sx,sz,dx/l,dz/l,1/l,2/wid,d.form==='shrub'?.6:.74])}
 return(x,z)=>{let k=1;for(const s of S){const ax=x-s[0],az=z-s[1],t=(ax*s[2]+az*s[3])*s[4];if(t<=0||t>=1)continue;const u=(ax*s[3]-az*s[2])*s[5];if(u<=-1||u>=1)continue;const a=(1-u*u)*Math.sin(Math.PI*t);k*=1-a*a*s[6]}return(1-k)*.6}}   /* .6: the glaze is thin paint, and lets the lit ground through */
/* in a closed wood (den) the trees stand in each other's shade: the light is in the crowns, and what is below them, the trunks and the shrubs between, is in the dark.
   The more so the lower the sun; not under a closed sky */
function crowded(from,y,h,den,small){const K=den*(.5*SUNK+.5*BACK);if(K<.03)return;const a=TL.a;
 for(let i=from;i<TL.n;i++){const o=i*NF,k=small?1-.3*K:lerp(1-.38*K,1+.1*K,smooth(.4,.85,(a[o+5]-y)/h));for(const c of[12,13,14,16,17,18])a[o+c]*=k}}
/* a region's trees, shrubs and boulders, and their shadows. A generator, as hooks.herbs below: paint.js lets it go on for some milliseconds a frame (a reef region
   takes 30), and between two pieces other things are painted, so the layers are taken up again; a stroke is born after the region has come to stand (LATE) */
const LATE=.35,CELLS=4;
hooks.plants=function*(r,early){if(SHOW&&SHOW.W!==W)SHOW=null;const P=SHOW||W,list=P.plantsIn[r.k],B=W.biomeDef;let c=0;
 /* under water, where the eye comes near, a region is cut in CELLS by CELLS pieces: all stand close by there and have many strokes, and each piece draws only those that
    its own nearest plant still keeps. On land too (step 36), where the eye can come within the 200 units in which a tree lets its strokes go: a piece is also left out when it is not in the picture,
    and has its strokes as fine as its own distance asks (paint.js). In the mangrove that is 1.7 ms of a frame */
 const N=(W.under||!r.rim)&&Math.hypot(r.cx-W.mid[0],r.cz-W.mid[1])-W.ring*1.36<(W.under?110:200)?CELLS:1,T1=[],S1=layer(Math.max(16,list.length+8)),lay1=(x,z)=>{const g=v=>Math.min(N-1,Math.max(0,Math.floor((v/RS+.5)*N))),k=N<2?0:g(z-r.cz)*N+g(x-r.cx);return T1[k]||(T1[k]=layer(Math.max(64,Math.ceil(list.length/N/N)*(W.under?N<2?12:60:r.rim?8:N<2?26:52))))};
 for(const p of list){if(!(c++%8)&&c>1)yield;TL=lay1(p.x,p.z);SL=S1;pr=mkRng(p.r*1e9);const f=P.flora[p.sp],d=f.def,h=highOf(p,d,pr());
  PB=Math.max(early?T0+4+pr()*4.5:0,NOW+LATE+pr()*1.5);
  const sv=sunVis(p.x,p.y+h*.7,p.z),den=d.solo?0:smooth(B.woodAt,B.woodAt+.16,woodAt(W,p.x,p.z))*Math.min(1,B.cover);
  /* a far form is two or three strokes already: it keeps them all (rank 0) */
  const from=TL.n;RK=1;if(Math.max(Math.abs(p.x),Math.abs(p.z))>HALF+70){RK=0;farForm(p.x,p.y,p.z,W.under?Math.min(h,SURF-.7-p.y):h,f,sv)}else{if(W.under)rooted(brush,dice,p.x,p.y,p.z,h,f,sv);else if(!tree(brush,dice,p.x,p.y,p.z,h,f,sv,den))plant(brush,dice,p.x,p.y,p.z,h,f,sv,den);RK=1;if(!W.under)crowded(from,p.y,h,den,d.small);ranks(from,W.under?d.form!=='kelp':d.small);if(W.under)prune(from,p.x,p.z)}
  const wide=wideOf(d,h);
  /* under water the sun stands high and its light is spread: a coral has its shade about its foot */
  if(W.under&&d.form!=='kelp')castShade(p.x,p.z,h*d.w*.75+.1,h*d.w*1.3+.1,.62);
  else castShade(p.x,p.z,longOf(d,h),Math.max(wide,.5),d.form==='shrub'?.6:.74)}
 yield;SL=S1;
 RK=0;if(!SHOW)for(const b of W.boulders){if(Math.abs(b.x-r.cx)>RS/2||Math.abs(b.z-r.cz)>RS/2)continue;TL=lay1(b.x,b.z);pr=mkRng(b.r*1e9);PB=Math.max(early?T0+3.5+pr()*3:0,NOW+LATE+pr());boulder(b,shadeAt(b.x,b.z));castShade(b.x,b.z,Math.min(b.s*.9*SHL,8),b.s*1.3,.7)}
 yield;const parts=[];for(const L of T1)if(L&&L.n){const rk=byRank(L);parts.push({M:strokeMesh(L,treeMat,8),rk,box:reach(L),d:0,cut:N>1});if(N>1&&!(parts.length%4))yield}
 const sm=hang(strokeMesh(S1,shadeMat,4),4.5);for(const p of parts)hang(p.M,7);return{Ms:[...parts.map(p=>p.M),sm],parts,sm}};

/* THE LINE-UP (the kind skill): the named kinds (keys of FLORA) in a row from (x, z) along x (or o.a: the way the row runs, in radians from x toward z), in place of this world's plants, as they are in
   season o.season (the world's own if not given). o.n of each, side by side along z, o.gap apart (else by the widest crown); o.s how tall,
   0 to 1 between the kind's least and greatest height (.8). Low plants (keys of LOW: grasses, reeds, flowers, cushions) stand as a patch of o.n (7) each, o.gap (2) apart. Only what is painted changes: the world is as it was, and lineup() with no kinds,
   or a reload, gives the world's own plants back. It gives where each kind stands */
let SHOW=null;
export function lineup(keys,x=0,z=0,o={}){const out=[];SHOW=null;
 if(keys&&keys.length){const se=o.season||W.season,n=o.n||1,ca=Math.cos(o.a||0),sa=Math.sin(o.a||0);let u=0;const s=.5+(o.s===undefined?.8:o.s)/1.6,leafOf=d=>d.leaf?(se in d.leaf?d.leaf[se]:d.leaf.all!==undefined?d.leaf.all:d.leaf.summer!==undefined?d.leaf.summer:Object.values(d.leaf)[0]):null;
  SHOW={W,plantsIn:W.plantsIn.map(()=>[]),flora:[],low:[]};
  for(const k of keys){const l=LOW[k];if(l){const g=o.gap||2,m=o.n||7;u+=g*.5;for(let j=0;j<m;j++){const a=j*2.4,rr=g*.36*Math.sqrt(j/m),px=x+ca*u+Math.cos(a)*rr,pz=z+sa*u+Math.sin(a)*rr;SHOW.low.push({d:l,x:px,z:pz,hh:lerp(l.h[0],l.h[1],(o.s===undefined?.5+.5*((j*.618+.3)%1):o.s)),id:out.length*101+j*7+1})}
    out.push({k,x:+(x+ca*u).toFixed(1),z:+(z+sa*u).toFixed(1),h:l.h});u+=g*.5;continue}
   const d=FLORA[k];if(!d)continue;const i=SHOW.flora.length,w=d.h[1]*(d.w||.3)*2.2,g=o.gap||Math.max(w,3);
   SHOW.flora.push({key:k,def:d,share:1,leaf:leafOf(d),bloom:d.bloom&&(d.bloom[se]||d.bloom.all)||null});u+=g*.5;
   for(let j=0;j<n;j++){const v=(j-(n-1)/2)*g,px=x+ca*u-sa*v,pz=z+sa*u+ca*v,p={x:px,z:pz,y:H(px,pz),sp:i,s,r:((i*7.13+j*3.1)*.618)%1};
    SHOW.plantsIn[Math.min(RG-1,Math.max(0,Math.floor((pz+AH)/RS)))*RG+Math.min(RG-1,Math.max(0,Math.floor((px+AH)/RS)))].push(p)}
   out.push({k,x:+(x+ca*u).toFixed(1),z:+(z+sa*u).toFixed(1),h:d.h});u+=g*.5}}
 for(const r of reg)for(const t of r.tiles)dropTile(t);
 for(const r of reg)if(r.pl){for(const M of r.pl.Ms){scene.remove(M);M.geometry.dispose()}r.pl=null}
 for(const r of reg)r.work=null;
 return out}
/* THE LOW GROWTH, a tile of it (paint.js) at a level (herbs.js, which paints each plant; under water seabed.js): one plant or clump to a step of the ground or so.
   Grass takes the colour of the meadow it stands in; reeds stand in beds along the water; flowers where their kind has its fields (paint.js tints the
   ground there), in the open, under the trees or along the shore. Each step has dice of its own, so both levels find the same plants.
   It is a generator: paint.js lets it go on for some milliseconds a frame, and between two pieces other things are painted (so the brush is set again). */
const LOWN=36,CS=RS/LOWN,RIPE={spring:.25,wet:.7,summer:.9,winter:.6};
const lay=(rk,p0,pm,p2,w,c1,c2,shape,dry,s0,s2,trans,glow,grow,from,reach,nn)=>{const i=put(TL,p0[0],p0[1],p0[2],pm[0],pm[1],pm[2],p2[0],p2[1],p2[2],w,cap(c1),cap(c2),shape,PB,dry,1,pr()),a=TL.a;more(TL,i,s0,s2,trans,glow);if(nn)lie(TL,i,nn);a[i+28]=rk;a[i+29]=grow;a[i+30]=from;a[i+31]=reach;PB+=.014};
/* WHAT STANDS ON ONE STEP OF THE GROUND (ci, cj: which step), by dice of its own, so that the painter finds the same plants at both levels, and the eye (plots, below) the same as the painter.
   begin(x, z, n, e) is called once where anything may grow at all: the step's middle, the way the ground faces, its height; then out(kind, its dice, x, z, how high) for each plant.
   lowKinds: the grasses of the meadow (a world has two, each with its own stretches), the reed, the flowers and cushions, and which way what is planted in rows runs */
const UPN=[0,1,0];
/* how thick the flowers and cushions of one kind (fl, of W.low) stand at a place: in its fields, under the trees, along the shore or in stretches of the open */
function stand(fl,x,z,e,wood){const F=FIELDS.find(f=>f.low===fl),d=fl.def;if(F)return fieldMask(F,x,z,e)*1.5;
 if(d.floor)return d.where==='shore'?(1-smooth(1.8,3.6,e))*smooth(.5,.6,fieldAt(W,x,z,fl.k+5))*.6:(d.where==='wood'?wood:1-wood)*smooth(.55,.65,fieldAt(W,x,z,fl.k+5))*.5;   /* what covers the ground: in stretches, a patch here and there */
 if(d.where==='wood')return wood*smooth(.5,.6,fieldAt(W,x,z,fl.k+5))*1.2;
 if(d.where==='shore')return(1-smooth(1.6,3.2,e))*smooth(.46,.56,fieldAt(W,x,z,fl.k+5));
 return smooth(.52,.62,fieldAt(W,x,z,fl.k+5))*(1-wood)*.8}
function lowKinds(){const rowA=mkRng(W.seed*5+1)()*TAU;return{B:W.biomeDef,grasses:W.low.filter(l=>l.def.kind==='grass'),reed:W.low.find(l=>l.def.kind==='reed'),flowers:W.low.filter(l=>l.def.kind!=='grass'&&l.def.kind!=='reed'),rc:Math.cos(rowA),rs:Math.sin(rowA)}}
function sow(ci,cj,{B,grasses,reed,flowers,rc,rs},begin,out){const P=mkRng(Math.imul(ci,73856093)^Math.imul(cj,19349663)^Math.imul(W.seed,83492791)),p=(a,b)=>a+(b-a)*P(),id=()=>Math.floor(P()*1e9)+1;
 const x=(ci+P())*CS-AH,z=(cj+P())*CS-AH,h=H(x,z),e=h-SEA;if(e<-.4)return;const nn=nrm(x,z);if(nn[1]<.86)return;begin(x,z,nn,e);
 /* reeds: beds in the shallows and on the wet shore */
 if(reed&&e<.9){if(fbm(x*.05+W.nx,z*.05+W.nz,2)>.52&&P()<.8){const d=reed.def;for(let k=0;k<3;k++)out(d,id(),x+p(-.7,.7),z+p(-.7,.7),p(d.h[0],d.h[1]))}}
 if(e<.9)return;
 const wood=smooth(B.woodAt,B.woodAt+.13,woodAt(W,x,z))*Math.min(1,B.cover);
 /* under water: sea grass and the crusts in fields of their own, what lies and sits on the floor between the corals */
 if(W.under){for(const fl of W.low){const F=FIELDS.find(f=>f.low===fl),m=F?fieldMask(F,x,z,e)*1.5:smooth(.52,.62,fieldAt(W,x,z,fl.k+5))*(1-wood)*.8;
   if(m>0&&P()<=m*fl.amount*scarce(fl.def))out(fl.def,id(),x+p(-.4,.4),z+p(-.4,.4),p(fl.def.h[0],fl.def.h[1]))}
  return}
 const g=grasses[grasses.length>1&&fieldAt(W,x,z,7)>.5?1:0];
 if(g&&P()<(g.def.sparse||1)*(1-.6*wood)*(W.snow?.3:1)*smooth(.9,2,e))out(g.def,id(),x,z,p(g.def.h[0],g.def.h[1])*(.8+.5*fbm(x*.03+W.nz,z*.03+W.nx,2)));
 for(const fl of flowers){const d=fl.def,m=stand(fl,x,z,e,wood);
  if(m<=0||P()>m*fl.amount)continue;
  let fx=x+p(-.4,.4),fz=z+p(-.4,.4);const hh=p(d.h[0],d.h[1]);
  if(d.rows){const u=fx*rc+fz*rs,v=Math.round((fz*rc-fx*rs)/2.3)*2.3+p(-.12,.12);fx=u*rc-v*rs;fz=u*rs+v*rc}
  out(d,id(),fx,fz,hh)}}
/* WHERE THE LOW PLANTS ARE, for the eye that is sent to one (visit.js): a Map of each kind to places where it stands ({x, z, h}), spread over the ground within r of the middle of the land. One step of nine is
   looked at, and all of them for a kind that this did not find. A generator: some steps of the ground at a time */
export function* plots(r){const o=new Map(),K=lowKinds(),[mx,mz]=W.mid,a=v=>Math.floor((v+AH)/CS),n0=Math.max(0,a(mx-r)),n1=Math.min(RG*LOWN-1,a(mx+r)),m0=Math.max(0,a(mz-r)),m1=Math.min(RG*LOWN-1,a(mz+r));for(const l of W.low)o.set(l.def,[]);
 for(const full of [0,1]){if(full&&![...o.values()].some(v=>v.length<3))break;const st=full?1:3;let c=0;
  for(let j=m0;j<=m1;j+=st)for(let i=n0;i<=n1;i+=st){if(Math.hypot((i+.5)*CS-AH-mx,(j+.5)*CS-AH-mz)>r)continue;if(!(++c%12))yield;
   sow(i,j,K,()=>{},(d,id,x,z,h)=>{const L=o.get(d);if(!full||L.few||L.length<3){if(full)L.few=1;L.push({x,z,h})}})}}
 return o}
/* THE GROUND CLOSE TO THE EYE (sward.js): level 2, a tile of it. The colours, the light and what grows are reckoned at the corners of the steps and run over between them */
/* how far down the slope the open sea is looked for from a shore, and the colour of what it leaves there: sargassum in the trade winds, the brown ribbons of sea grass by the Mediterranean, wrack in cold water */
const DOWN=[12,25,45,70,100],WRACK={tropical:[.3,.2,.06],mangrove:[.3,.2,.06],desert:[.3,.2,.06],mediterranean:[.24,.18,.09]};
function* nearGround(n,i0,j0,own,L){const K=lowKinds(),{B,grasses}=K,m=n+1,cs=[],leaves=[];
 for(const f of W.flora){if(f.def.small||!f.leaf||f.def.form==='spire')continue;for(const c of Array.isArray(f.leaf[0])?f.leaf:[f.leaf])leaves.push(c)}
 for(let j=0;j<m;j++)for(let i=0;i<m;i++){const x=(i0+i)*CS-AH,z=(j0+j)*CS-AH,h=H(x,z),nn=nrm(x,z);cs.push({x,z,e:h-SEA,n:nn,sv:shadeAt(x,z),g:groundAlb(x,z,h,nn[1]),m:meadowAlb(x,z),sn:snowAt(x,z),wood:smooth(B.woodAt,B.woodAt+.13,woodAt(W,x,z))*Math.min(1,B.cover)})}
 const born=()=>{PB=NOW+own()*4},cones=W.flora.some(f=>f.def.form==='spire'),shade=shades((i0+n/2)*CS-AH,(j0+n/2)*CS-AH,n*CS/2+.5),stones=Math.min(.4,.05+(B.boulders||10)/300),wrack=WRACK[W.biome]||[.17,.13,.05];
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){if(!(i%2))yield;TL=L;pr=own;const a=cs[j*m+i],c=[a,cs[j*m+i+1],cs[j*m+m+i],cs[j*m+m+i+1]];
  if(Math.max(a.e,c[3].e)<.03||a.n[1]<.86)continue;
  const x=a.x+CS/2,z=a.z+CS/2,hn=Math.hypot(a.n[0],a.n[2]),salt=a.e<1.5&&W.toSea&&hn>.004&&DOWN.some(d=>W.toSea(x+a.n[0]/hn*d,z+a.n[2]/hn*d))?1:0,g=grasses[grasses.length>1&&fieldAt(W,x,z,7)>.5?1:0],heads=[];
  for(const fl of K.flowers)if(fl.def.kind==='flower'){const k=stand(fl,x,z,a.e,a.wood)*fl.amount;if(k>.03)heads.push({d:fl.def,col:colOf(fl.def),m:Math.min(1,k)})}
  sward(lay,born,own,H,c,{grass:g?Math.min(1,(g.def.sparse||1)*.95):0,tall:g?Math.min(.36,Math.max(.12,(g.def.h[0]+g.def.h[1])*.24)):.12,stones,heads,leaves,shade,cones,salt,wrack,ripe:W.snow?0:RIPE[W.season]||1,fresh:W.season==='autumn'?.85:.15})}}
hooks.herbs=function*(t,lv,early){const L=layer(lv>1?5000:lv?4000:2500),B=W.biomeDef,n=Math.round(t.half*2/CS),i0=Math.round((t.cx+AH)/CS-n/2),j0=Math.round((t.cz+AH)/CS-n/2),rip=RIPE[W.season]||1,own=mkRng(i0*31+j0*977+lv*7+W.seed);TL=L;pr=own;
 const K=lowKinds(),{rc,rs}=K;
/* one plant, by its kind */
 const one1=(d,id,x,z,hh,col,al,nn,sv)=>W.under?floorP(lay,lv,id,d,x,z,hh,col,nn,sv,H):d.kind==='grass'?grassP(lay,lv,id,d,x,z,hh,al,nn,sv,H,rip):d.kind==='reed'?reedP(lay,lv,id,d,x,z,hh,col,sv,H,rip):d.kind==='cushion'?cushionP(lay,lv,id,d,x,z,hh,col,al,sv,H,d.rows?rc:undefined,rs,W.ground.rock2||W.ground.rock):flowerP(lay,lv,id,d,x,z,hh,col,al,sv,H);
 if(SHOW&&SHOW.W!==W)SHOW=null;
 if(SHOW&&lv<2)for(const s of SHOW.low)if(Math.abs(s.x-t.cx)<=t.half&&Math.abs(s.z-t.cz)<=t.half){PB=NOW+pr();one1(s.d,s.id,s.x,s.z,s.hh,colOf(s.d),meadowAlb(s.x,s.z),nrm(s.x,s.z),shadeAt(s.x,s.z))}
 /* a tuft under a tree stands in its shade, as the short grass of sward.js does */
 let nn=UPN,sv=1,al=0;const shade=W.under||lv>1||SHOW?null:shades(t.cx,t.cz,t.half+.5),begin=(x,z,n,e)=>{nn=n;sv=shadeAt(x,z);if(shade)sv*=1-shade(x,z);PB=Math.max(early?T0+7+pr()*3.5:0,NOW+pr()*1.2);al=e<.9||W.under?0:W.snow?[.5,.42,.26]:meadowAlb(x,z)};   /* by the clock of this frame: the tile may have been begun some frames ago */
 if(lv>1){if(!SHOW)yield* nearGround(n,i0,j0,own,L)}
 else if(!SHOW)for(let j=0;j<n;j++)for(let i=0;i<n;i++){if(!(i%3)){yield;TL=L;pr=own}sow(i0+i,j0+j,K,begin,(d,id,x,z,hh)=>one1(d,id,x,z,hh,colOf(d),al,nn,sv))}
 const m=L.n;if(!m)return{M:null};yield;L.max=m;const rk=byRank(L),box=[1e9,-1e9,1e9,-1e9,1e9,-1e9],a=L.a;   /* where the middles of its strokes are, and a little more for the wind */
 for(let k=0;k<m;k++)for(let c=0,o=k*NF;c<3;c++){const v=a[o+c]*.25+a[o+4+c]*.5+a[o+8+c]*.25;if(v-.5<box[c*2])box[c*2]=v-.5;if(v+.5>box[c*2+1])box[c*2+1]=v+.5}
 return{box,M:hang(strokeMesh(L,herbMat,4),7.5),rk}};
/* the grass of the meadow at (x, z) as the eye reckons it when it looks closer (sight.js): [the least and the most a tuft is tall there, the share of
   steps of the ground that have a tuft]. The same sums as the grass and the reeds in sow above: change one and the other must follow. REEDS: what share of a step three culms with their leaf
   close, against a tuft of grass */
const REEDS=.55;
export function grassAt(x,z){if(!W||W.under)return null;const e=H(x,z)-SEA;
 /* a bed of reeds, which hides a wader that stands behind it */
 if(e<.9){if(e<-.4||fbm(x*.05+W.nx,z*.05+W.nz,2)<=.52)return null;const r=W.low.find(l=>l.def.kind==='reed');return r?[r.def.h[0],r.def.h[1],REEDS]:null}
 if(nrm(x,z)[1]<.86)return null;
 const gs=W.low.filter(l=>l.def.kind==='grass'&&l.def.where!=='field');if(!gs.length)return null;
 const d=gs[gs.length>1&&fieldAt(W,x,z,7)>.5?1:0].def,B=W.biomeDef,wood=smooth(B.woodAt,B.woodAt+.13,woodAt(W,x,z))*Math.min(1,B.cover);
 const p=(d.sparse||1)*(1-.6*wood)*(W.snow?.3:1)*smooth(.9,2,e),m=.8+.5*fbm(x*.03+W.nz,z*.03+W.nx,2);return p>0?[d.h[0]*m,d.h[1]*m,p]:null}
