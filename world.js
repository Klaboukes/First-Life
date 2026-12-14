// The world: everything that a number decides. makeWorld(seed) gives the same land, the same light, the same
// plants in the same places and the same animals every time, and another world for another number.
// Nothing here draws anything; paint.js paints what this file describes.
import {BIOMES,FLORA,LOW,FAUNA} from './nature.js';

export const WS=480,HN=257,RG=8,RS=WS/RG,NR=RG*RG,HALF=WS/2,TAU=Math.PI*2,SEA=0;
export const clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
export const mix3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
export function mkRng(s){s=(s|0)||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export function h2(i,j){let n=Math.imul(i,374761393)+Math.imul(j,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296}
export function vn(x,y){const i=Math.floor(x),j=Math.floor(y);let fx=x-i,fy=y-j;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);return lerp(lerp(h2(i,j),h2(i+1,j),fx),lerp(h2(i,j+1),h2(i+1,j+1),fx),fy)}
export function fbm(x,y,o){let a=.5,s=0,n=0;for(let k=0;k<o;k++){s+=a*vn(x,y);n+=a;x=x*2.03+17.1;y=y*2.03+9.7;a*=.5}return s/n}

/* the height of the ground at a place, from the grid */
export function hAt(W,x,z){const h=W.h,fx=clamp((x/WS+.5)*(HN-1),0,HN-1.001),fz=clamp((z/WS+.5)*(HN-1),0,HN-1.001),i=fx|0,j=fz|0,u=fx-i,v=fz-j,o=j*HN+i;
 return(h[o]*(1-u)+h[o+1]*u)*(1-v)+(h[o+HN]*(1-u)+h[o+HN+1]*u)*v}
const pick=(R,w)=>{const ks=Object.keys(w);let t=0;for(const k of ks)t+=w[k];let x=R()*t;for(const k of ks){x-=w[k];if(x<0)return k}return ks[ks.length-1]};
/* a few of a list, which ones and in which order from the dice */
const some=(R,list,n)=>{const a=list.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,Math.min(n,a.length))};

/* THE LAND. Gentle: beaches, plains and low hills. A land signal m says how far inland a place is (above 0: land), shaped by the
   layout the world drew; the height follows from it. Everything goes under water well before the edge of the map. */
function land(W,R){const h=W.h=new Float32Array(HN*HN),ox=R()*900,oz=R()*900,lay=W.layout,rot=R()*TAU,cr=Math.cos(rot),sr=Math.sin(rot);
 const ax=lerp(185,228,R()),az=lerp(150,205,R()),bayA=R()*TAU,bayR=lerp(70,110,R()),bayD=lerp(120,165,R()),ringR=lerp(105,140,R()),ringW=lerp(26,40,R()),gapA=R()*TAU,lakeK=lerp(.57,.65,R());
 const isl=[];if(lay==='archipelago'){const n=4+Math.floor(R()*4);for(let i=0;i<n;i++){const a=R()*TAU,d=i?lerp(60,170,Math.sqrt(R())):lerp(0,50,R());isl.push([Math.cos(a)*d,Math.sin(a)*d,i?lerp(40,90,R()):lerp(85,120,R())])}}
 for(let j=0;j<HN;j++)for(let i=0;i<HN;i++){const x=i/(HN-1)*WS-HALF,z=j/(HN-1)*WS-HALF;
  const wx0=x+(fbm(x*.008+ox,z*.008+oz,3)-.5)*110,wz0=z+(fbm(x*.008+ox+31,z*.008+oz+17,3)-.5)*110,wx=wx0*cr+wz0*sr,wz=wz0*cr-wx0*sr;
  let m;
  if(lay==='archipelago'){m=-1;for(const[cx,cz,r]of isl)m=Math.max(m,(1-Math.hypot(wx0-cx,wz0-cz)/r)*r/95)}
  else if(lay==='atoll'){const r=Math.hypot(wx0,wz0),a=Math.atan2(wz0,wx0);let da=a-gapA;da-=Math.round(da/TAU)*TAU;
   m=(1-Math.abs(r-ringR)/ringW)*.42*(.55+.75*fbm(a*1.6+ox,r*.01,2))-smooth(.5,.15,Math.abs(da))*.6;
   m=Math.max(m,(1-Math.hypot(wx0-Math.cos(gapA+2.4)*ringR*.35,wz0-Math.sin(gapA+2.4)*ringR*.35)/38)*.5)}
  else{m=1-Math.hypot(wx/ax,wz/az);
   if(lay==='bay')m=Math.min(m,(Math.hypot(wx0-Math.cos(bayA)*bayD,wz0-Math.sin(bayA)*bayD)/bayR-1)*.9);
   if(lay==='lakes')m=Math.min(m,(lakeK-fbm(x*.0095+ox*3,z*.0095+oz*3,2))*2+.05)}
  m+=(fbm(x*.021+ox*2,z*.021+oz*2,3)-.5)*.34;
  m=Math.min(m,(214-Math.max(Math.abs(x),Math.abs(z)))/45);
  let e;
  if(m>0){const hills=smooth(.1,.6,m)*smooth(.3,.74,fbm(x*.0075+oz,z*.0075+ox,3)),roll=(fbm(x*.045+ox,z*.045+oz,2)-.5)*2.2*smooth(.06,.3,m);
   e=1.5*smooth(0,.11,m)+2.2*smooth(.07,.45,m)+W.hill*hills+roll;
   if(lay==='atoll')e=Math.min(e,2.2+m*5)}
  else e=-(3.2*-m+26*smooth(.1,1.1,-m))+(fbm(x*.045+ox,z*.045+oz,2)-.5)*1.2*smooth(0,.2,-m);
  h[j*HN+i]=SEA+e}}

/* the way the ground faces */
export function nrm(W,x,z){const e=1.6,dx=hAt(W,x-e,z)-hAt(W,x+e,z),dz=hAt(W,x,z-e)-hAt(W,x,z+e),l=Math.hypot(dx,2*e,dz);return[dx/l,2*e/l,dz/l]}
/* where woods stand (0 to 1) and which kind leads there: two slow noises, the world's own */
export function woodAt(W,x,z){return fbm(x*.0105+W.nx,z*.0105+W.nz,3)}
export function standAt(W,x,z){return fbm(x*.006+W.nz*1.7,z*.006+W.nx*1.3,2)}
export function fieldAt(W,x,z,k){return fbm(x*.014+W.nx*(2.1+k),z*.014+W.nz*(1.3+k*.7),3)}

/* THE PLANTS. Trees stand in woods and groves with open land between; within a wood one or two kinds lead. Each kind keeps to the
   ground it is known for on Earth: the shore, the wet low land, the dry heights, the open. */
function plant(W,R){const B=W.biomeDef,P=W.plants=[],byReg=W.plantsIn=Array.from({length:NR},()=>[]);
 const fl=W.flora,nT=fl.length;if(!nT)return;
 const place=(x,z,si,s)=>{const k=clamp(Math.floor((z+HALF)/RS),0,RG-1)*RG+clamp(Math.floor((x+HALF)/RS),0,RG-1),p={x,z,y:hAt(W,x,z),sp:si,s,r:R()};P.push(p);byReg[k].push(p)};
 for(let pass=0;pass<2;pass++){const small=pass===1,cs=small?4.2:6.2,n=Math.floor(WS/cs);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=-HALF+(i+R())*cs,z=-HALF+(j+R())*cs,roll=R(),r2=R(),r3=R();
   const e=hAt(W,x,z)-SEA;if(e<-.6)continue;const nn=nrm(W,x,z);if(nn[1]<.9)continue;
   const wood=woodAt(W,x,z),st=standAt(W,x,z);let best=-1,tot=0,fits=0;const ws=[];
   for(let q=0;q<nT;q++){const f=fl[q],d=f.def;if((d.small||false)!==small){ws.push(0);continue}
    const lo=d.e?d.e[0]:.9,hi=d.e?d.e[1]:99;let w=f.share*smooth(lo-.4,lo+.6,e)*(1-smooth(hi-1,hi+3,e));
    /* each kind has its own part of the stand noise, so that a wood is mostly of one or two kinds */
    const c=(q+.5)/nT,sd=Math.abs(st-(.3+.4*c));w*=.25+1.6*Math.exp(-sd*sd*90);
    /* in a wood, or alone in the open */
    const cover=d.solo?B.cover*.16*d.solo*(.03+(small?2.3:1.9)*smooth(small?.55:.46,small?.66:.6,fieldAt(W,x,z,q+11))):smooth(B.woodAt,B.woodAt+.13,wood)*B.cover*(d.cover||1)+(d.stray||0)*.03;
    fits+=w;w*=cover;ws.push(w);tot+=w}
   /* how likely a tree stands here: the cover of the kinds that fit, less where hardly any does */
   if(tot<=0||roll>tot/fits*clamp(fits/.6,0,1))continue;
   let pickW=r2*tot;for(let q=0;q<nT;q++){pickW-=ws[q];if(pickW<0){best=q;break}}if(best<0)continue;
   place(x,z,best,lerp(.62,1.12,Math.pow(r3,.8))*(.85+.3*smooth(B.woodAt,B.woodAt+.25,wood)))}}
 /* boulders, where the land has them */
 if(B.boulders){const n=Math.floor(B.boulders*(.6+.8*R()));W.boulders=[];for(let i=0;i<n*4&&W.boulders.length<n;i++){const x=(R()-.5)*WS*.86,z=(R()-.5)*WS*.86,e=hAt(W,x,z)-SEA;if(e<-.3||e>60)continue;W.boulders.push({x,z,y:hAt(W,x,z),s:lerp(.6,2.4,R()*R()),r:R()})}}
 else W.boulders=[]}

/* THE ANIMALS. Groups with a home: a meadow, a shore, shallows, open water, the sea beyond the land, the air. */
function animals(W,R){const G=W.groups=[];
 const open=(x,z)=>woodAt(W,x,z)<W.biomeDef.woodAt+.02||W.biomeDef.cover<.3;
 const find=(hab)=>{for(let t=0;t<400;t++){const x=(R()-.5)*WS*.84,z=(R()-.5)*WS*.84,e=hAt(W,x,z)-SEA,n=nrm(W,x,z);
   if(hab==='meadow'&&e>1.2&&n[1]>.96&&open(x,z))return[x,z];
   if(hab==='wood'&&e>1.5&&n[1]>.95)return[x,z];
   if(hab==='shore'&&e>.5&&e<2.6&&n[1]>.97)return[x,z];
   if(hab==='shallows'&&e<-.12&&e>-.55)return[x,z];
   if(hab==='water'&&e<-1.6&&e>-9&&Math.hypot(x,z)<200)return[x,z];
   if(hab==='sea'&&e<-9)return[x,z]}
  return null};
 for(const a of W.fauna){const d=a.def,ng=d.groups?d.groups[0]+Math.floor(R()*(d.groups[1]-d.groups[0]+1)):1;
  for(let g=0;g<ng;g++){const n=d.n[0]+Math.floor(Math.pow(R(),1.5)*(d.n[1]-d.n[0]+1));
   if(d.form==='flock'||d.form==='soar'){const a0=R()*TAU,rad=d.form==='soar'?lerp(30,70,R()):lerp(90,190,R());
    G.push({sp:a,n,air:true,cx:(R()-.5)*160,cz:(R()-.5)*160,rad,ph:a0,alt:d.alt?lerp(d.alt[0],d.alt[1],R()):lerp(18,40,R()),dir:R()<.5?1:-1,r:R()});continue}
   const at=find(d.hab);if(!at)continue;
   G.push({sp:a,n,x:at[0],z:at[1],rad:d.form==='whale'?40:Math.max(5,Math.sqrt(n)*lerp(3.4,5.5,R())*(d.spread||1)),r:R()})}}}

/* one world from one number */
export function makeWorld(seed){seed=(seed>>>0)||1;const R=mkRng(seed*9973+7),W={seed,nx:R()*900,nz:R()*900};
 W.biome=pick(R,Object.fromEntries(Object.entries(BIOMES).map(([k,b])=>[k,b.weight||1])));const B=W.biomeDef=BIOMES[W.biome];
 W.season=pick(R,B.seasons);const S=B.season[W.season]||{};
 W.layout=pick(R,B.layouts);W.hill=lerp(B.hill[0],B.hill[1],R());
 /* the light: one look with some of a second in it, a sun of its own height and bearing, more or less cloud */
 const lw={...B.looks,...(S.looks||{})},la=pick(R,lw),lw2={...lw};delete lw2[la];
 W.light={a:la,b:Object.keys(lw2).length?pick(R,lw2):la,t:lerp(0,.45,R()),el:(R()-.5)*7,az:R()*TAU,cloud:lerp(-.07,.1,R()),wind:lerp(.5,1.3,R())*(B.wind||1)};
 W.ground={...B.ground,...(S.ground||{})};W.snow=S.snow||0;
 W.far=Math.round(lerp(B.far[0],B.far[1],R()));W.farH=lerp(.6,1.3,R());
 land(W,R);
 /* who lives here: some of the kinds this part of the Earth has, in shares of their own */
 const leafOf=d=>d.leaf?(W.season in d.leaf?d.leaf[W.season]:d.leaf.all):null;
 const trees=some(R,B.trees,B.treeN[0]+Math.floor(R()*(B.treeN[1]-B.treeN[0]+1))),shrubs=some(R,B.shrubs||[],1+Math.floor(R()*2));
 W.flora=[...trees,...shrubs].map((k,i)=>{const d=FLORA[k];return{key:k,def:d,share:lerp(.35,1,R())*(i===0?1.6:1),leaf:leafOf(d),bloom:d.bloom&&d.bloom[W.season]||null}});
 const lows=(B.low||[]).filter(k=>{const d=LOW[k];return!d.when||d.when.includes(W.season)}),flowers=lows.filter(k=>LOW[k].kind!=='grass'&&LOW[k].kind!=='reed'),base=lows.filter(k=>LOW[k].kind==='grass'||LOW[k].kind==='reed');
 W.low=[...base,...some(R,flowers,2+Math.floor(R()*2))].map((k,i)=>({key:k,def:LOW[k],k:i,amount:lerp(.6,1,R())}));
 W.fauna=some(R,B.fauna.filter(k=>{const d=FAUNA[k];return!d.when||d.when.includes(W.season)}),B.faunaN[0]+Math.floor(R()*(B.faunaN[1]-B.faunaN[0]+1))).map(k=>({key:k,def:FAUNA[k]}));
 B.treeH=0;for(const f of W.flora)if(!f.def.small&&!f.def.solo)B.treeH=Math.max(B.treeH,f.def.h[1]*.9);
 plant(W,R);animals(W,R);
 const hourOf={golden:'golden evening',rose:'rose dawn',silver:'silver morning',ember:'last light',jade:'jade evening',azure:'clear afternoon',moon:'moonlit night'};
 W.title=B.title;W.sub=[S.name||W.season,hourOf[la]||la].join(', ');W.where=B.where;
 return W}
