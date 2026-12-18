// The world: everything that a number decides. makeWorld(seed) gives the same land, the same light, the same
// plants in the same places and the same animals every time, and another world for another number.
// Nothing here draws anything; paint.js paints what this file describes.
import {BIOMES,FLORA,LOW,FAUNA,flightPace,ashore} from './nature.js';

/* the map is WS wide and has its heights on a grid; the ground that is painted (AREA, in regions of RS) reaches past it on every side,
   for the worlds whose land goes on beyond the map */
export const WS=480,HN=257,RS=60,RG=14,NR=RG*RG,HALF=WS/2,AREA=RG*RS,AH=AREA/2,TAU=Math.PI*2,SEA=0;
export const clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
export const mix3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
export function mkRng(s){s=(s|0)||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export function h2(i,j){let n=Math.imul(i,374761393)+Math.imul(j,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296}
export function vn(x,y){const i=Math.floor(x),j=Math.floor(y);let fx=x-i,fy=y-j;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);return lerp(lerp(h2(i,j),h2(i+1,j),fx),lerp(h2(i,j+1),h2(i+1,j+1),fx),fy)}
export function fbm(x,y,o){let a=.5,s=0,n=0;for(let k=0;k<o;k++){s+=a*vn(x,y);n+=a;x=x*2.03+17.1;y=y*2.03+9.7;a*=.5}return s/n}

/* THE SHAPES a world can have. The first five have the sea all round. out: the land goes on past the edge of the map, on every side (1)
   or on one side with the sea on the other (.5). under: the eye is under water, and the land is the floor of the sea.
   reach: how far from the middle the eye may wander. */
export const LAYOUTS={island:{},bay:{},lakes:{},archipelago:{},atoll:{},coast:{out:.5,reach:112},delta:{out:.5,reach:112},
 plain:{out:1,reach:112},hills:{out:1,reach:112},river:{out:1,reach:112},valley:{out:1,reach:90},wetland:{out:1,reach:112},
 reef:{out:1,under:1,reach:100},bank:{out:1,under:1,reach:100}};

/* the height of the ground at a place on the map, from the grid */
export function hAt(W,x,z){const h=W.h,fx=clamp((x/WS+.5)*(HN-1),0,HN-1.001),fz=clamp((z/WS+.5)*(HN-1),0,HN-1.001),i=fx|0,j=fz|0,u=fx-i,v=fz-j,o=j*HN+i;
 return(h[o]*(1-u)+h[o+1]*u)*(1-v)+(h[o+HN]*(1-u)+h[o+HN+1]*u)*v}
/* ... and anywhere. Past the edge of the map the height at the edge goes over to the sea bed, or, on the side where the land goes on, to the
   level of that land; the brush has the same sum for the water's edge (groundH in brush.js). Where that leaves dry land, the broad shapes
   of the world rise on it: its hills, its mountains (W.rise). */
export function groundAt(W,x,z){if(x>=-HALF&&x<=HALF&&z>=-HALF&&z<=HALF)return hAt(W,x,z);
 const o=W.out,cx=clamp(x,-HALF,HALF),cz=clamp(z,-HALF,HALF),d=Math.hypot(x-cx,z-cz),side=smooth(-80,80,x*o.dx+z*o.dz-o.off);
 const s=lerp(lerp(W.bed,o.base,side),hAt(W,cx,cz),Math.exp(-d/45))-d*.1*(1-side);
 /* between the two, round the water's edge, the ground is that sum alone: there the sea sheet must find the very ground the land has */
 return s>0?s+W.rise(x,z)*smooth(0,70,d)*smooth(0,2,s):s<-.5?s+(fbm(x*.03+W.nx,z*.03+W.nz,2)-.5)*9*smooth(0,50,d)*smooth(-.5,-4,s):s}
const pick=(R,w)=>{const ks=Object.keys(w);let t=0;for(const k of ks)t+=w[k];let x=R()*t;for(const k of ks){x-=w[k];if(x<0)return k}return ks[ks.length-1]};
/* a few of a list, which ones and in which order from the dice */
const some=(R,list,n)=>{const a=list.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,Math.min(n,a.length))};
const draw=(R,r)=>r[0]+Math.floor(R()*(r[1]-r[0]+1));

/* THE LAND. A land signal m says how far inland a place is (above 0: land), shaped by the layout the world drew; the height follows
   from it. Islands go under water well before the edge of the map; a shore, a plain, a valley go on past it. The land is gentle where
   the eye travels: beaches, plains, low hills. Only a mountain valley has steep ground, and that stands round it. */
function land(W,R){const h=W.h=new Float32Array(HN*HN),ox=R()*900,oz=R()*900,lay=W.layout,L=LAYOUTS[lay];
 /* a valley opens toward the sun, so that the light comes in through the pass */
 const sunA=Math.atan2(-Math.cos(W.light.az),Math.sin(W.light.az)),rot=lay==='valley'?sunA+(R()-.5)*.6:R()*TAU,cr=Math.cos(rot),sr=Math.sin(rot);
 const ax=lerp(185,228,R()),az=lerp(150,205,R()),bayA=R()*TAU,bayR=lerp(70,110,R()),bayD=lerp(120,165,R()),ringR=lerp(105,140,R()),ringW=lerp(26,40,R()),gapA=R()*TAU,lakeK=lerp(.57,.65,R());
 const isl=[];if(lay==='archipelago'){const n=4+Math.floor(R()*4);for(let i=0;i<n;i++){const a=R()*TAU,d=i?lerp(60,170,Math.sqrt(R())):lerp(0,50,R());isl.push([Math.cos(a)*d,Math.sin(a)*d,i?lerp(40,90,R()):lerp(85,120,R())])}}
 /* a shore: where it lies. A river: two bends laid over each other, and how wide it is. Ponds, a brook, a mountain lake. */
 const cOff=lerp(-25,45,R()),dS=lerp(5,35,R()),lobeR=lerp(95,120,R()),lobeW=lerp(105,150,R()),headS=dS+lerp(15,40,R());
 const rA1=lerp(30,60,R()),rL1=lerp(60,95,R()),rP1=R()*TAU,rA2=lerp(8,20,R()),rL2=lerp(22,36,R()),rP2=R()*TAU,rW=lerp(7,13,R());
 const pondK=lerp(.66,.75,R()),brook=R()<.6,wetK=lerp(.44,.52,R());
 const basR=lerp(102,128,R()),basQ=lerp(.8,1.15,R()),MT=lerp(70,115,R()),pass2=R()<.5?sunA+lerp(2,4.2,R()):null,tarn=R()<.65,tA=R()*TAU,tD=lerp(0,55,R()),tR=lerp(28,52,R());
 const arms=[];{const n=3+Math.floor(R()*3);for(let i=0;i<n;i++){const a=lerp(-1.1,1.1,n>1?i/(n-1):.5)+(R()-.5)*.25;arms.push([Math.cos(a),Math.sin(a),R()*TAU,lerp(4,11,R())])}}
 const river=(s,t)=>{const a1=s/rL1+rP1,a2=s/rL2+rP2,sl=rA1/rL1*Math.cos(a1)+rA2/rL2*Math.cos(a2);return Math.abs(t-rA1*Math.sin(a1)-rA2*Math.sin(a2))/Math.sqrt(1+sl*sl)};
 /* the broad shapes: hills as they were, softer and wider ones for hill country, mountains round a valley, the reefs of a sea floor */
 const hillN=(x,z)=>smooth(.3,.74,fbm(x*.0075+oz,z*.0075+ox,3));
 /* how much of a mountain stands at a place: none on the valley floor, all of it well outside, little in the passes, and less again far away */
 const mount=(x,z)=>{const r=Math.hypot(x,z*basQ),a=Math.atan2(z,x);let da=a-sunA;da-=Math.round(da/TAU)*TAU;let k=1-.82*Math.exp(-da*da/.3);
  if(pass2!==null){let d2=a-pass2;d2-=Math.round(d2/TAU)*TAU;k*=1-.6*Math.exp(-d2*d2/.2)}
  return Math.pow(smooth(basR-30,basR+175,r),1.4)*k*(1-.6*smooth(520,1050,r))};
 const hk={plain:.3,delta:.3,wetland:.1,river:.8}[lay]||1,hA=clamp(W.hill*1.1,8,17),B=W.biomeDef;
 W.rise=lay==='valley'?(x,z)=>{const u=mount(x,z),f=fbm(x*.0058+ox,z*.0058+oz,4),rid=1-Math.abs(2*f-1);return W.hill*.45*hillN(x,z)*(1-u)+MT*u*(.4+1.15*rid*rid)}
  :lay==='hills'?(x,z)=>hA*(.8*smooth(.2,.82,fbm(x*.0085+oz,z*.0085+ox,3))+.2*fbm(x*.021+ox,z*.021+oz,2))
  /* a reef stands where the corals grow (the same noise as the woods of the land) */
  :lay==='reef'?(x,z)=>W.hill*(.75*smooth(B.woodAt-.06,B.woodAt+.2,woodAt(W,x,z))+.4*hillN(x,z))
  :lay==='bank'?(x,z)=>W.hill*(1.5*Math.exp(-(x*x+z*z)/(150*150))+.5*hillN(x,z)+.3*smooth(B.woodAt-.06,B.woodAt+.2,woodAt(W,x,z)))
  :(x,z)=>W.hill*hk*hillN(x,z);
 const rollK={delta:.5,wetland:.4,plain:.7}[lay]||1;
 for(let j=0;j<HN;j++)for(let i=0;i<HN;i++){const x=i/(HN-1)*WS-HALF,z=j/(HN-1)*WS-HALF;
  const wx0=x+(fbm(x*.008+ox,z*.008+oz,3)-.5)*110,wz0=z+(fbm(x*.008+ox+31,z*.008+oz+17,3)-.5)*110,wx=wx0*cr+wz0*sr,wz=wz0*cr-wx0*sr;
  let m,cut=9;   /* cut: rivers, ponds and lakes, cut into the land after its outline is drawn */
  if(lay==='archipelago'){m=-1;for(const[cx,cz,r]of isl)m=Math.max(m,(1-Math.hypot(wx0-cx,wz0-cz)/r)*r/95)}
  else if(lay==='atoll'){const r=Math.hypot(wx0,wz0),a=Math.atan2(wz0,wx0);let da=a-gapA;da-=Math.round(da/TAU)*TAU;
   m=(1-Math.abs(r-ringR)/ringW)*.42*(.55+.75*fbm(a*1.6+ox,r*.01,2))-smooth(.5,.15,Math.abs(da))*.6;
   m=Math.max(m,(1-Math.hypot(wx0-Math.cos(gapA+2.4)*ringR*.35,wz0-Math.sin(gapA+2.4)*ringR*.35)/38)*.5)}
  /* a shore: the land lies on one side, toward (cr, sr), and goes on past the map there */
  else if(lay==='coast')m=(wx+cOff)/95;
  /* a delta: the shore bulges out into the sea, and the river parts at its head into arms that fan out over it */
  else if(lay==='delta'){const s=wx-dS,u0=wx-headS;m=Math.max(s/95,(1-Math.hypot(s/lobeR,wz/lobeW))*.55);
   if(u0>0)cut=(Math.abs(wz-rA2*Math.sin(u0/rL2+rP2)*smooth(0,50,u0))-rW)/30;
   for(const[ca,sa,ph,am]of arms){const u=wz*sa-u0*ca,w=u0*sa+wz*ca;if(u>0)cut=Math.min(cut,(Math.abs(w-am*Math.sin(u/26+ph)*smooth(0,40,u))-lerp(rW*.75,rW*.45,smooth(0,130,u)))/30)}}
  else if(lay==='river'){m=1;cut=(river(wx,wz)-rW)/34}
  else if(lay==='plain'){m=.8;cut=(pondK-fbm(x*.0095+ox*3,z*.0095+oz*3,2))*2+.05;if(brook)cut=Math.min(cut,(river(wx,wz)-3.4)/34)}
  else if(lay==='hills'){m=1;cut=(pondK+.02-fbm(x*.0095+ox*3,z*.0095+oz*3,2))*2+.05}
  /* a valley: a lake on its floor, or a river that leaves through the pass; neither cuts into the mountains */
  else if(lay==='valley'){m=1;cut=(tarn?(Math.hypot(wx0-Math.cos(tA)*tD,wz0-Math.sin(tA)*tD)/tR-1)*.9:(river(wx,wz)-rW*.7)/34)+mount(x,z)*5}
  /* a wetland: as much water as land, the water wide and shallow, with a channel through it */
  else if(lay==='wetland'){m=(fbm(x*.016+ox*3,z*.016+oz*3,3)-wetK)*1.6;cut=(river(wx,wz)-rW*.8)/34}
  else if(L.under)m=1;
  else{m=1-Math.hypot(wx/ax,wz/az);
   if(lay==='bay')m=Math.min(m,(Math.hypot(wx0-Math.cos(bayA)*bayD,wz0-Math.sin(bayA)*bayD)/bayR-1)*.9);
   if(lay==='lakes')m=Math.min(m,(lakeK-fbm(x*.0095+ox*3,z*.0095+oz*3,2))*2+.05)}
  /* the bank of a river or a pond rises half as fast as the water in it deepens: a gentle bank, and water deep enough to swim in */
  m=Math.min(m+(fbm(x*.021+ox*2,z*.021+oz*2,3)-.5)*.34,cut>0?cut*.5:cut);
  if(!L.out)m=Math.min(m,(214-Math.max(Math.abs(x),Math.abs(z)))/45);
  let e;
  if(m>0){const hills=smooth(.1,.6,m)*W.rise(x,z),roll=(fbm(x*.045+ox,z*.045+oz,2)-.5)*2.2*rollK*smooth(.06,.3,m);
   e=1.5*smooth(0,.11,m)+2.2*smooth(.07,.45,m)+hills+roll;
   if(lay==='atoll')e=Math.min(e,2.2+m*5)}
  else if(lay==='wetland')e=-(1.3*-m+14*smooth(.3,1.3,-m));
  else e=-(3.2*-m+26*smooth(.1,1.1,-m))+(fbm(x*.045+ox,z*.045+oz,2)-.5)*1.2*smooth(0,.2,-m);
  h[j*HN+i]=SEA+e}
 /* past the edge: the level of the sea bed there is what the edges that lie under water have on average; the land that goes on has the level of a plain */
 let s=0,n=0;for(let i=0;i<HN;i++)for(const v of[h[i],h[(HN-1)*HN+i],h[i*HN],h[i*HN+HN-1]])if(v<SEA){s+=v;n++}
 W.bed=Math.min(n?s/n:SEA-12,SEA-12);
 W.out={dx:L.out===.5?cr:0,dz:L.out===.5?sr:0,off:L.out===1?-1e6:L.out?(lay==='delta'?dS:-cOff)-32:1e6,base:SEA+3.7}}

/* where the eye goes: round the middle of the land (W.mid), in a loop about as wide as the land is (W.ring), and where the land goes on
   past the map no further out than W.reach. main.js sends the eye round it; the animals live where it comes. */
function middle(W){const h=W.h,c=WS/(HN-1);let sx=0,sz=0,n=0,s2=0;
 for(let j=0;j<HN;j+=4)for(let i=0;i<HN;i+=4)if(h[j*HN+i]>SEA+.5){sx+=i*c-HALF;sz+=j*c-HALF;n++}
 let cx=n?sx/n:0,cz=n?sz/n:0;if(LAYOUTS[W.layout].out){cx=clamp(cx,-45,45);cz=clamp(cz,-45,45)}
 for(let j=0;j<HN;j+=4)for(let i=0;i<HN;i+=4)if(h[j*HN+i]>SEA+.5)s2+=(i*c-HALF-cx)**2+(j*c-HALF-cz)**2;
 W.mid=[cx,cz];W.ring=Math.min(clamp((n?Math.sqrt(s2/n):100)*1.02+18,80,165),W.reach)}

/* the way the ground faces */
export function nrm(W,x,z){const e=1.6,dx=groundAt(W,x-e,z)-groundAt(W,x+e,z),dz=groundAt(W,x,z-e)-groundAt(W,x,z+e),l=Math.hypot(dx,2*e,dz);return[dx/l,2*e/l,dz/l]}
/* where woods stand (0 to 1) and which kind leads there: two slow noises, the world's own */
export function woodAt(W,x,z){return fbm(x*.0105+W.nx,z*.0105+W.nz,3)}
export function standAt(W,x,z){return fbm(x*.006+W.nz*1.7,z*.006+W.nx*1.3,2)}
export function fieldAt(W,x,z,k){return fbm(x*.014+W.nx*(2.1+k),z*.014+W.nz*(1.3+k*.7),3)}

/* THE PLANTS. Trees stand in woods and groves with open land between; within a wood one or two kinds lead. Each kind keeps to the
   ground it is known for on Earth: the shore, the wet low land, the dry heights, the open. Where the land goes on past the map the
   plants do too, thinning out toward the edge of what is painted. */
function plant(W,R){const B=W.biomeDef,byReg=W.plantsIn=Array.from({length:NR},()=>[]),ext=LAYOUTS[W.layout].out?AH:HALF;let P=W.plants=[];W.boulders=[];
 const fl=W.flora,nT=fl.length;if(!nT)return;
 const place=(x,z,si,s)=>P.push({x,z,y:groundAt(W,x,z),sp:si,s,r:R()});
 for(let pass=0;pass<2;pass++){const small=pass===1,cs=small?4.2:6.2,n=Math.floor(2*ext/cs),tl=W.treeline+(small?25:0);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=-ext+(i+R())*cs,z=-ext+(j+R())*cs,roll=R(),r2=R(),r3=R();
   const e=groundAt(W,x,z)-SEA;if(e<-.6||e>tl+6)continue;const nn=nrm(W,x,z);if(nn[1]<.9)continue;
   const thin=(1-smooth(HALF+60,AH-4,Math.max(Math.abs(x),Math.abs(z))))*(1-smooth(tl-12,tl+6,e));
   const wood=woodAt(W,x,z),st=standAt(W,x,z);let best=-1,tot=0,fits=0;const ws=[];
   for(let q=0;q<nT;q++){const f=fl[q],d=f.def;if((d.small||false)!==small){ws.push(0);continue}
    const lo=d.e?d.e[0]:.9,hi=d.e?d.e[1]:999;let w=f.share*smooth(lo-.4,lo+.6,e)*(1-smooth(hi-1,hi+3,e));
    /* each kind has its own part of the stand noise, so that a wood is mostly of one or two kinds */
    const c=(q+.5)/nT,sd=Math.abs(st-(.3+.4*c));w*=.25+1.6*Math.exp(-sd*sd*90);
    /* in a wood, or alone in the open */
    const cover=d.solo?B.cover*.16*d.solo*(.03+(small?2.3:1.9)*smooth(small?.55:.46,small?.66:.6,fieldAt(W,x,z,q+11))):smooth(B.woodAt,B.woodAt+.13,wood)*B.cover*(d.cover||1)+(d.stray||0)*.03;
    fits+=w;w*=cover;ws.push(w);tot+=w}
   /* how likely a tree stands here: the cover of the kinds that fit, less where hardly any does */
   if(tot<=0||roll>tot/fits*clamp(fits/.6,0,1)*thin)continue;
   let pickW=r2*tot;for(let q=0;q<nT;q++){pickW-=ws[q];if(pickW<0){best=q;break}}if(best<0)continue;
   place(x,z,best,lerp(.62,1.12,Math.pow(r3,.8))*(.85+.3*smooth(B.woodAt,B.woodAt+.25,wood)))}}
 /* no more than can be painted with ease: a world that would have more has every kind thinned alike */
 const most=W.under?20000:10000;if(P.length>most){const k=most/P.length;P=W.plants=P.filter(p=>p.r<k);for(const p of P)p.r/=k}
 for(const p of P)byReg[clamp(Math.floor((p.z+AH)/RS),0,RG-1)*RG+clamp(Math.floor((p.x+AH)/RS),0,RG-1)].push(p);
 /* boulders, where the land has them */
 if(B.boulders){const n=Math.floor(B.boulders*(.6+.8*R()));W.boulders=[];for(let i=0;i<n*4&&W.boulders.length<n;i++){const x=(R()-.5)*WS*.86,z=(R()-.5)*WS*.86,e=hAt(W,x,z)-SEA;if(e<-.3||e>60)continue;W.boulders.push({x,z,y:hAt(W,x,z),s:lerp(.6,2.4,R()*R()),r:R()})}}}

/* WHAT GROWS WHERE, for the animals that eat it. grownAt: how fully this world's grass grows at a place, 0 to 1, against the fullest it grows
   in this world (a desert's sparse grass counts as full where it is as thick as it gets there): none on the sand along the water, none where
   the ground is steep enough for rock, little on the stone above the trees, less in a wood. The same sums as the ground in paint.js (groundAlb)
   and the grass in flora.js (grassAt): change those and this must follow. Snow is left out: what grows is under it, and the herds scrape it
   open (fauna.js). browseAt: how many trees and shrubs stand within r */
export function grownAt(W,x,z){const B=W.biomeDef,e=groundAt(W,x,z)-SEA;if(e<.9)return 0;const ny=nrm(W,x,z)[1],sl=1-ny;if(ny<.86)return 0;
 const X=x+W.nx,Z=z+W.nz,n1=fbm(X*.11,Z*.11,3),sand=1-smooth(.5,2.3,e+(n1-.5)*2),rock=smooth(.16,.4,sl+(vn(X*.9,Z*.9)-.5)*.12);
 const stone=e>W.treeline?.75*smooth(W.treeline,W.treeline+45,e+(vn(X*.035+3,Z*.035)-.5)*24):0,wood=smooth(B.woodAt,B.woodAt+.13,woodAt(W,x,z))*Math.min(1,B.cover);
 return(1-sand)*(1-rock)*(1-stone)*(1-.6*wood)*smooth(.9,2,e)}
export function browseAt(W,x,z,r){let n=0;const i0=clamp(Math.floor((x-r+AH)/RS),0,RG-1),i1=clamp(Math.floor((x+r+AH)/RS),0,RG-1),j0=clamp(Math.floor((z-r+AH)/RS),0,RG-1),j1=clamp(Math.floor((z+r+AH)/RS),0,RG-1);
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)for(const p of W.plantsIn[j*RG+i])if((p.x-x)**2+(p.z-z)**2<r*r)n++;return n}
/* what an animal on the ground eats: grass (the grazers), browse (the leaves and twigs of trees and shrubs), wood (what lies on the floor of a
   wood: roots, mast); null for the hunters and for those that eat a little of everything */
export const diet=d=>d.form!=='quad'||d.hunt?null:d.eats||(d.nograze?null:'grass');

/* THE ANIMALS. Groups with a home: a meadow, a wood, a shore, shallows, open water, a channel, the sea beyond the land, the crags, the
   air; under water all of them swim. A world takes the kinds of its part of the Earth one after another, and keeps those that find a
   home in it: no whales on a meadow, no herds on a reef. A group looks for its home first in the band the eye looks across from near by
   (inside its loop, not at the very middle), then anywhere within the loop, and only then in the rest of the map: a herd 200 away is a
   speck, and one on the far side of a plain that goes on past the map is never seen at all. Of the small kinds there are more groups
   than of the large ones, and a kind that is given as keeping to one group (a bear, a pride of lions) stays scarce. */
/* THE LOOP OF THE EYE (main.js follows it): how its ring wanders, which way round; where it starts is chosen last (begin). It is part of the world, from a generator of
   its own, so that what lives under water can be where the eye comes: at its true size a fish is not seen from far */
function track(W){const R=mkRng(W.seed*77+5),R1=lerp(.1,.24,R())*W.ring,R2=lerp(.05,.12,R())*W.ring;W.eye={R1,R2,p1:R()*TAU,p2:R()*TAU,p3:R()*TAU,p4:R()*TAU,dir:R()<.5?1:-1,start:0,first:null}}
export function trackAt(W,th){const e=W.eye,r=W.ring+e.R1*Math.sin(2*th+e.p1)+e.R2*Math.sin(3*th+e.p2);return[W.mid[0]+Math.cos(th)*r,W.mid[1]+Math.sin(th)*r,r]}
/* how high the eye goes over any place: [height, whether the water there is deep]. A slow rise and fall (sw and sw2, 0 to 1: swellAt), and always clear of the
   ground round about. The loop goes by it, and an eye that is steered too (eye.js) */
export const swellAt=(W,th)=>[.5+.5*Math.sin(th*2+W.eye.p3),.5+.5*Math.sin(th*5+W.eye.p4)];
export function highAt(W,x,z,sw,sw2){const ground=(x,z)=>Math.max(groundAt(W,x,z),SEA);
 let g=SEA;for(let k=0;k<8;k++){const a=k*TAU/8;g=Math.max(g,ground(x+Math.cos(a)*10,z+Math.sin(a)*10),ground(x+Math.cos(a)*22,z+Math.sin(a)*22)-2)}
 /* and over the trees where a wood stands, here or close by */
 const B=W.biomeDef;let wd=0;for(let k=0;k<17;k++){const a=k*TAU/8,rr=k<8?14:k<16?27:0,px=x+Math.cos(a)*rr,pz=z+Math.sin(a)*rr;wd=Math.max(wd,smooth(B.woodAt-.05,B.woodAt+.06,woodAt(W,px,pz))*smooth(-.7,.6,groundAt(W,px,pz)-SEA))}   /* it comes in softly at the water's edge: a wood that began at once was a jolt */
 wd*=Math.min(1,B.cover*1.5)*W.treeH*1.2;
 const deep=W.under&&W.surf-g>55;return[deep?g+8+8*sw+6*sw2:W.under?Math.min(g+3+4*sw+3*sw2,W.surf-3.5):g+wd+9+8*sw+6*sw2,deep]}
/* where it looks at th of its loop: across the land, to a place that goes ahead of it on a smaller loop */
export function gazeAt(W,th){const e=W.eye,out=LAYOUTS[W.layout].out,la=th+e.dir*((out?2.2:.95)+.3*Math.sin(th*3+e.p4)),lr=W.ring*((out?.45:.3)+.14*Math.sin(th*2+e.p2));return[W.mid[0]+Math.cos(la)*lr,W.mid[1]+Math.sin(la)*lr]}
/* where the eye is at th of its loop, how high it would be, and the place it looks at: [x, z, height, look x, look z, look height] */
export function eyeAt(W,th){const [x,z]=trackAt(W,th),[want,deep]=highAt(W,x,z,...swellAt(W,th)),[lx,lz]=gazeAt(W,th),out=LAYOUTS[W.layout].out,k=dipAt(W,th);
 /* on a small loop the gaze would fall steeply on the place it looks at: there it looks across the middle to the far side, and no lower than a
    little under the skyline; in a valley it looks level, at the mountains */
 const ly=Math.max(Math.max(groundAt(W,lx,lz),SEA)+3,want+Math.hypot(lx-x,lz-z)*(W.layout==='valley'?.02:deep?.05:out?-.17:-9));
 if(!k)return[x,z,want,lx,lz,ly];
 /* low over open land (dips): it looks a little down, so that the skyline stays in the upper part of the picture and the ground before it fills the lower */
 const y=lerp(want,DY,k);return[x,z,y,lx,lz,lerp(ly,y-Math.hypot(lx-x,lz-z)*DIP.look,k)]}
/* how far the eye has come down at th of its loop, 0 to 1 (W.eye.dip, laid by dips below); DY: how high it is there when all the way down */
let DY=0;
export function dipAt(W,th){const D=W.eye.dip;if(!D)return 0;const n=D.w.length,f=((th/TAU)%1+1)%1*n,i=f|0,j=(i+1)%n,u=f-i;DY=lerp(D.y[i%n],D.y[j],u);return lerp(D.w[i%n],D.w[j],u)}
const AIR={flock:1,soar:1,school:1,glide:1,jelly:1},MOST=900,MOSTSEA=9000;   /* no more animals in one world than can be painted with ease; under water there is little else to paint */
/* how far a group may move from where the dice put it, to stand where its food is */
const NEAR=60;
/* fish are painted at their true size, and a small fish alone is not seen: of the kinds that school, the smaller the fish the larger the school */
/* few large animals: the larger a kind that walks, the fewer of it a world holds. Crowds are for the small */
const few=d=>d.form!=='quad'?1e9:d.size>=1.8?8:d.size>=1?24:d.size>=.7?40:1e9;
const crowd=d=>d.n[1]<12?1:d.form==='jelly'?2:d.form!=='school'?1:d.size<.15?5:d.size<.3?3.5:d.size<.6?2.4:d.size<1.1?1.5:1;
/* how many groups more than a kind is given, from and to */
function more(d){const s=d.size||d.span||1,one=d.groups?d.groups[1]===1:d.n[1]<=2,f=d.form;   /* one: a kind that lives alone, or as a pair, or a mother with her young */
 return f==='whale'?[0,0]:f==='dolphin'||f==='soar'||f==='flock'?[1,1]:f==='glide'?(s>=3?[0,1]:[1,1]):f==='jelly'?[1,2]:f==='school'?(s>3?[0,0]:s>=.6?[1,1]:[1,2])
  /* on the ground and on the water */
  :s>=1.8?[0,one?0:1]:s>=.7?(one?[0,1]:[2,4]):one?[1,2]:[3,5]}
/* THE OPEN SEA: the deep water that runs on to the edge of the map where the sea lies. A lake is not it, however deep: no whale in a mountain lake, no
   gannets over a pond on the plain. null where the land goes on all round */
function seaOf(W){if(LAYOUTS[W.layout].out===1)return null;const h=W.h,o=W.out,c=WS/(HN-1),m=new Uint8Array(HN*HN),q=[],at=(i,j)=>{const k=j*HN+i;if(i>=0&&j>=0&&i<HN&&j<HN&&!m[k]&&h[k]<SEA-3){m[k]=1;q.push(k)}};
 const rim=(i,j)=>{if((i*c-HALF)*o.dx+(j*c-HALF)*o.dz<o.off)at(i,j)};for(let i=0;i<HN;i++){rim(i,0);rim(i,HN-1);rim(0,i);rim(HN-1,i)}
 while(q.length){const k=q.pop(),i=k%HN,j=k/HN|0;at(i+1,j);at(i-1,j);at(i,j+1);at(i,j-1)}
 return(x,z)=>m[clamp(Math.round((z+HALF)/c),0,HN-1)*HN+clamp(Math.round((x+HALF)/c),0,HN-1)]===1}
function animals(W,R){const RW=R,F=mkRng(W.seed*131+17),G=W.groups=[],B=W.biomeDef,[mx,mz]=W.mid,ring=W.ring,
  lim=WS*.42,most=W.under?MOSTSEA:MOST;W.fauna=[];let all=0;
 /* what the land feeds: where little grows, and under snow, there are fewer herds on it, and smaller ones */
 const lean=W.snow?1:B.lean||0;
 /* hunters and herds stand apart: no bear lies among the caribou */
 const apart=(x,z,h)=>{let m=1e9;for(const o of G)if(!o.air&&o.sp.def.form==='quad'&&!!o.sp.def.hunt!==h)m=Math.min(m,Math.hypot(o.x-x,o.z-z));return m};
 /* open land: outside the woods, and where the woods are thin (a savanna, a desert, the tundra) among their trees as well */
 const open=(x,z)=>B.cover<=.6||woodAt(W,x,z)<B.woodAt+.04;
 /* the food it stands on (diet): a herd of grazers where the grass grows over most of its ground, a browser among trees or shrubs, what forages
    in a wood among its trees; a wader in shallows that lie still, where the shore is too flat for surf (brush.js: surf only where it slopes) */
 const fed=(d,hab,x,z,rr)=>{const f=diet(d);
  if(f==='grass'){if(grownAt(W,x,z)<.6)return false;let s=0;for(let k=0;k<6;k++){const a=k*TAU/6;s+=grownAt(W,x+Math.cos(a)*rr*.6,z+Math.sin(a)*rr*.6)}return s/6>=.6}
  if(f==='browse')return browseAt(W,x,z,rr+6)>=3;
  if(f==='wood')return browseAt(W,x,z,rr+4)>=5;
  /* not under the trees, where the eye would not see them, nor where waders stand already: still shallows may be few, and every flock of a
     world would gather in the one there is */
  if(hab==='shallows')return Math.hypot(hAt(W,x+1.2,z)-hAt(W,x-1.2,z),hAt(W,x,z+1.2)-hAt(W,x,z-1.2))<.05&&!browseAt(W,x,z,6)&&!G.some(o=>!o.air&&o.sp.def.hab==='shallows'&&Math.hypot(o.x-x,o.z-z)<25);
  return true};
 /* how far a place is from the loop of the eye */
 const T=[];for(let i=0;i<120;i++)T.push(trackAt(W,i/120*TAU));const loopD=(x,z)=>{let m=1e9;for(const p of T)m=Math.min(m,(p[0]-x)**2+(p[1]-z)**2);return Math.sqrt(m)};
 const toSea=W.toSea=seaOf(W);
 const find=(hab,d,rr,R=RW,near=null)=>{if(hab==='sea'&&!toSea)return null;for(let t=0;t<340;t++){let x,z;
   if(near){const a=R()*TAU,r=near[2]*Math.sqrt(R());x=near[0]+Math.cos(a)*r;z=near[1]+Math.sin(a)*r;if(Math.abs(x)>lim||Math.abs(z)>lim||loopD(x,z)>near[3]||G.some(o=>!o.air&&o.sp===near[4]&&Math.hypot(o.x-x,o.z-z)<25))continue}
   else if(t<260){const a=R()*TAU,r=t<180?ring*Math.sqrt(lerp(.06,.8,R())):(ring+25)*Math.sqrt(R());x=mx+Math.cos(a)*r;z=mz+Math.sin(a)*r;if(Math.abs(x)>lim||Math.abs(z)>lim)continue}
   else{x=(R()-.5)*lim*2;z=(R()-.5)*lim*2}
   const e=hAt(W,x,z)-SEA,n=nrm(W,x,z);
   const ok=hab==='meadow'?e>1.2&&e<W.treeline+20&&n[1]>.96&&open(x,z):hab==='wood'?e>1.5&&e<W.treeline&&n[1]>.95:hab==='crag'?e>16&&n[1]>.78&&n[1]<.95
    :hab==='shore'?e>.5&&e<2.6&&n[1]>.97:hab==='shallows'?!W.ice&&e<-.12&&e>-.55:hab==='water'?e<-Math.max(1.1,W.ice+.7)&&e>-9&&Math.hypot(x,z)<200:hab==='channel'?e<-3.4:hab==='sea'?e<-9&&toSea(x,z):false;
   if(ok&&(!d||fed(d,hab,x,z,rr)))return[x,z]}
  return null};
 const has={},can=hab=>hab==='sea'?!!toSea:hab in has?has[hab]:(has[hab]=!!find(hab));   /* the sea may lie just off the map, and its birds come over the land all the same */
 const gone=(B.season[W.season]||{}).away||[];   /* the kinds that are away this season: birds that have flown, animals asleep, whales in other seas */
 /* which ocean an island of the trade winds lies in (dice of its own): the birds of the other are not there */
 const ocean=B.oceans?B.oceans[mkRng(W.seed*3571+9)()*B.oceans.length|0]:null;if(ocean)W.where=ocean.where;
 const kinds=some(R,B.fauna.filter(k=>{const d=FAUNA[k];return(!d.when||d.when.includes(W.season))&&!gone.includes(k)&&!(ocean&&ocean.not.includes(k))}),999),want=draw(R,B.faunaN);
 for(const key of kinds){if(W.fauna.length>=want)break;const d=FAUNA[key],a={key,def:d},air=AIR[d.form];
  if(d.needs&&!can(d.needs))continue;
  const walks=d.form==='quad',thin=walks?lean:0,ng=(d.groups?draw(R,d.groups):1)+Math.round(draw(R,more(d))*(1-.8*thin)),big=(d.size||d.span||1)>=1.8,spread=Math.min(80,W.ring*.7),cr=W.under?crowd(d):1;let placed=0,mine=0;
  /* no kind takes more than a quarter of what a world may hold: the kinds that come after it have their share */
  for(let g=0;g<ng&&all<most&&mine<Math.min(most*.25,few(d)*(1-.5*thin));g++){const n=Math.max(1,Math.round((d.n[0]+Math.floor(Math.pow(R(),big?1.5:1)*(d.n[1]-d.n[0]+1)))*cr*(d.size>=.7?1-.3*thin:1)));
   if(air){all+=n;mine+=n;const a0=R()*TAU;let rad=d.rad?lerp(d.rad[0],d.rad[1],R()):d.form==='soar'?lerp(30,70,R()):lerp(90,190,R()),cx=mx+(R()-.5)*2*spread,cz=mz+(R()-.5)*2*spread;
    /* under water: what hangs over one place, or sails round one, has that place on the loop of the eye or a little inside it, where it looks;
       a school that travels goes round the middle on a loop as wide as the eye's, and crosses its way again and again */
    if(W.under){const [tx,tz,tr]=trackAt(W,R()*TAU),k=1+lerp(-18,6,R())/tr,q=R(),q2=R(),q3=R();
     if(d.hover||d.form!=='school'){cx=mx+(tx-mx)*k;cz=mz+(tz-mz)*k}else if(d.rad[1]<=120){cx=mx+(q-.5)*24;cz=mz+(q2-.5)*24;rad=W.ring*lerp(.78,1.02,q3)}}
    G.push({sp:a,n,air:true,cx,cz,rad,ph:a0,alt:d.alt?lerp(d.alt[0],d.alt[1],R()):lerp(18,40,R()),dir:R()<.5?1:-1,r:R()});placed++;continue}
   /* of some places the one furthest from the other sort; a group that finds none clear of it is not there */
   let at=null,far=-1;for(let t=0;t<16;t++){const c=find(d.hab)||(d.hab==='crag'?find('meadow'):null);if(!c)break;const m=walks?apart(c[0],c[1],!!d.hunt):1e9;if(m>far){far=m;at=c}if(m>80)break}
   const clear=d.hunt?80:60;if(!at||far<clear)break;all+=n;mine+=n;
   /* then where its food is, if there is such a place near by (NEAR), no further from the loop of the eye than it stood, not on another group
      of its kind, and no nearer the other sort: found with dice of their own (F), so that how many there are and the rest of the world stay
      as they were */
   const rr=Math.max(5,Math.sqrt(n)*4.45*(d.spread||1)),near=[at[0],at[1],NEAR,loopD(at[0],at[1])+15,a];
   if(!fed(d,d.hab,at[0],at[1],rr))for(const k of [1,2]){let bf=null,bfar=-1;near[2]=NEAR*k;   /* and if there is none, a little further */
    for(let t=0;t<16;t++){const c=find(d.hab,d,rr,F,near)||(d.hab==='crag'?find('meadow',d,rr,F,near):null);if(!c)break;const m=walks?apart(c[0],c[1],!!d.hunt):1e9;if(m>bfar){bfar=m;bf=c}if(m>80)break}
    if(bf&&bfar>=Math.min(far,80)){at=bf;break}}
   /* not on top of another herd of its kind: to a place clear of it, near by, further off, or anywhere; a herd that finds none is not there */
   if(walks){const clash=(x,z)=>G.some(o=>!o.air&&o.sp===a&&Math.hypot(o.x-x,o.z-z)<o.rad+rr*1.25+3);
    if(clash(at[0],at[1])){let to=null;for(let t=0;t<48&&!to;t++){const c=find(d.hab,d,rr,F,t<32?[at[0],at[1],NEAR*(t<16?1:2),loopD(at[0],at[1])+(t<16?15:40),a]:null);if(c&&!clash(c[0],c[1])&&apart(c[0],c[1],!!d.hunt)>=Math.max(70,clear))to=c}
     if(!to){all-=n;mine-=n;R();R();continue}at=to}}
   G.push({sp:a,n,x:at[0],z:at[1],rad:d.form==='whale'?40:Math.max(5,Math.sqrt(n)*lerp(3.4,5.5,R())*(d.spread||1)),r:R()});placed++}
  if(placed)W.fauna.push(a)}
 if(!W.under)onLand(W,G,find,apart)}
/* GEESE AND SWANS ON THE LAND, with dice of their own. Some of the swans and the Egyptian geese stand on the grass by the water instead of swimming; and a flock in a V may have a place on its way
   where it comes down to graze for some minutes and goes up again (g.land: at, how far along its way that is, in metres from where it starts; every: how far it flies between two such stops;
   stay: how many seconds it stays; fliers.js follows it) */
function onLand(W,G,find,apart){const Q=mkRng(W.seed*7393+51),B=W.biomeDef,many={},wood=(x,z)=>woodAt(W,x,z)>B.woodAt-.02&&B.cover>.6;
 const grassy=(x,z,r)=>{let s=0;for(let k=0;k<7;k++){const a=k*TAU/6,q=k<6?r:0;s+=grownAt(W,x+Math.cos(a)*q,z+Math.sin(a)*q)}return s/7};
 for(const g of G)if(!g.air)many[g.sp.key]=(many[g.sp.key]||0)+1;
 for(const g of G){const d=g.sp.def,w=ashore(d),roll=Q();if(!w)continue;
  if(d.form==='swim'){if(roll>(d.size<1?.6:many[g.sp.key]>1?.45:.25))continue;const r=Math.max(4,Math.sqrt(g.n)*3);
   for(let t=0;t<24;t++){const c=find('meadow',null,r,Q,[g.x,g.z,75,1e9,null]);if(!c)break;if(hAt(W,c[0],c[1])>SEA+6||wood(c[0],c[1])||grassy(c[0],c[1],r)<.6||browseAt(W,c[0],c[1],r)>1||apart(c[0],c[1],true)<15)continue;
    g.sp={key:g.sp.key,def:w};g.x=c[0];g.z=c[1];g.rad=r;g.ashore=true;break}}
  else if(d.form==='flock'&&d.vee&&!W.snow){let best=null,bs=-1e9;const L=g.rad*TAU,x0=g.cx,z0=g.cz,sh=[[0,0]];for(let i=0;i<7;i++){const a=Q()*TAU,r=20+35*Q();sh.push([Math.cos(a)*r,Math.sin(a)*r])}
   /* its whole loop may lie a little to one side, if it finds such a place then */
   const w2=Math.sqrt(g.n)*d.span*1.2;
   for(let i=0;i<72*sh.length;i++){const th=i/72*TAU,[sx,sz]=sh[i/72|0],P=u=>{const a=th+u/g.rad,R=g.rad*(1+.12*Math.sin(a*2+g.r*6)+.05*Math.cos(a*3+g.r*9));return[x0+sx+Math.cos(a)*R,z0+sz+Math.sin(a)*R]};
    /* the ground under the whole flock as it stands, behind its leader, and no trees where it comes in low and goes out low */
    let ok=true,s=0;for(let j=0;j<=4&&ok;j++){const c=P(-g.dir*j/4*g.n*.5*d.span*1.5),e=groundAt(W,c[0],c[1])-SEA;if(e<1.2){ok=false;break}const gr=grassy(c[0],c[1],w2*.5);s+=gr;if(e<1.2||gr<.45||nrm(W,c[0],c[1])[1]<.965||browseAt(W,c[0],c[1],w2*.5+5))ok=false}
    for(const j of [-38,-22,22,38])if(ok){const c=P(g.dir*j);if(browseAt(W,c[0],c[1],5))ok=false}
    if(!ok)continue;const c=P(0);if(Math.abs(c[0])>WS*.44||Math.abs(c[1])>WS*.44||G.some(o=>!o.air&&Math.hypot(o.x-c[0],o.z-c[1])<(o.sp.def.hunt?60:o.rad+12)))continue;
    const[tx,tz]=[c[0]-W.mid[0],c[1]-W.mid[1]],sc=s*.3-Math.abs(Math.hypot(tx,tz)/W.ring-.7)*2-Math.hypot(sx,sz)*.01;if(sc>bs){bs=sc;best=[th,sx,sz]}}
   if(best!==null){g.cx+=best[1];g.cz+=best[2];let at=g.dir*(best[0]-g.ph)*g.rad;at-=Math.floor(at/L)*L;while(at<420)at+=L;g.land={at,every:L*Math.max(2,Math.round(2600/L)),stay:lerp(150,260,Q())}}}}}

/* WHERE A SCHOOL GOES. Round its own stretch of water on a loop (rounder than the loop a flock of birds flies), and on that loop it
   weaves: wide and slow for a fast fish, so that none is pulled round hard. way() gives the place on the loop at th and how it runs there (first and second
   change with th), into WY; weave() how it weaves, wideOf() how wide a school of n fish
   of size S is. It is here for the eye, which begins where a school will be in its picture (begin); fishes.js moves the fish along it */
export const WY=new Float64Array(6);
export function way(g,M,th){const c=Math.cos(th),s=Math.sin(th),R=g.rad,a1=2*th+g.r*6,a2=3*th+g.r*9,s1=Math.sin(a1),c1=Math.cos(a1),s2=Math.sin(a2),c2=Math.cos(a2);
 const w=M.w,Rx=R*(1+w*s1),Rz=R*(1+w*c2),m1=M.k1*th+M.p1,m2=M.k2*th+M.p2,sm1=Math.sin(m1),cm1=Math.cos(m1),sm2=Math.sin(m2),cm2=Math.cos(m2);
 WY[0]=g.cx+c*Rx+M.A*sm1;WY[1]=g.cz+s*Rz+M.A*.8*cm2;
 WY[2]=-s*Rx+c*R*2*w*c1+M.A*M.k1*cm1;WY[3]=c*Rz-s*R*3*w*s2-M.A*.8*M.k2*sm2;
 WY[4]=-c*Rx-4*s*R*w*c1-c*R*4*w*s1-M.A*M.k1*M.k1*sm1;WY[5]=-s*Rz-6*c*R*w*s2-s*R*9*w*c2-M.A*.8*M.k2*M.k2*cm2}
export const wideOf=(n,S)=>n>2?Math.cbrt(n)*S*1.2+S*.5:S*.4*n;
export function weave(g,d,n){const sp=d.speed||1.5,lam=clamp(4*Math.max(sp*sp/.3,4*wideOf(n,d.size),8*d.size),30,300);
 return{w:.12*Math.min(1,2.2/sp),A:.025*lam,k1:TAU*g.rad/lam,k2:TAU*g.rad/lam*.63,p1:g.r*11,p2:g.r*17}}

/* WHERE THE EYE BEGINS. Of the places along its own loop the one whose first half minute holds the most of the world: land and sky and some
   water, plants near by and further off, flowers on the ground, and above all the ground of a herd, a flock on the water or a school, near
   enough to be seen. The picture is reckoned with, not painted: where the eye is and looks (eyeAt), 16 by 9, through its own lens. No dice are
   thrown, so nothing else of the world hangs on it. STOPS: how many places are looked at, ten seconds apart, as the eye goes */
const STOPS=78,LENSH=Math.tan(25*TAU/360),LENSW=LENSH*16/9;
/* what the picture at th holds: worth, for all that stands still, and what is needed to reckon with a school that swims by */
const holds=(W,th,size)=>holdsAt(W,eyeAt(W,th),size);
/* the same for an eye at any place: [x, z, height, look x, look z, look height] */
function holdsAt(W,[x,z,y,lx,lz,ly],size){const dx=lx-x,dz=lz-z,dl=Math.hypot(dx,dz)||1,fx=dx/dl,fz=dz/dl,pt=clamp(Math.atan2(ly-y,dl),-1.2,.9),cp=Math.cos(pt),sp=Math.sin(pt),U=W.under;
 /* a place on the picture: across and up, from -1 to 1, and how far before the eye */
 const on=(px,py,pz)=>{const ax=px-x,az=pz-z,f=ax*fx+az*fz,u=py-y,c=f*cp+u*sp;return[(az*fx-ax*fz)/(c*LENSW),(u*cp-f*sp)/(c*LENSH),c]};
 /* the land: seven lines of sight beside each other, each from near to far. What rises over all before it shows: land or water; what is left over them is sky */
 let water=0,sky=0,bare=0,bloom=0,low=1,high=-1;
 for(let c=0;c<7;c++){const s=((c+.5)/7*2-1)*LENSW,ux=fx*cp-fz*s,uz=fz*cp+fx*s,ul=Math.hypot(ux,uz);let t=-1;
  for(let d=10;d<(U?90:800)&&t<1;d*=1.3){const px=x+ux/ul*d,pz=z+uz/ul*d,e=groundAt(W,px,pz),q=on(px,U?e:Math.max(e,SEA),pz);if(q[2]<=0||q[1]<=t)continue;const v=Math.min(q[1],1)-t;t+=v;
   if(e<SEA&&!U)water+=v;else if(d<80&&!U){let f=0;if(e>1.3)for(const l of W.low)if(!l.def.floor&&(l.def.where==='field'||l.def.kind==='cushion'))f=Math.max(f,smooth(.52,.62,fieldAt(W,px,pz,l.k)));bloom+=v*f;if(e<1.2)bare+=v}}
  sky+=1-t;low=Math.min(low,t);high=Math.max(high,t)}
 water/=14;sky/=14;bare/=14;bloom/=14;
 /* the plants: how much of the picture those near by take, how many stand further off, and whether one stands against the lens (a kelp is a stem, and does not) */
 const R=U?60:170,N=U?28:75,list=[];let near=0,some=0,mid=0,wall=0,crowns=0,up=0;
 for(let k=0;k<NR;k++){const L=W.plantsIn[k];if(!L.length)continue;const cx=(k%RG+.5)*RS-AH-x,cz=((k/RG|0)+.5)*RS-AH-z;if(cx*cx+cz*cz>(R+43)**2||cx*fx+cz*fz<-43)continue;
  for(const p of L){const ax=p.x-x,az=p.z-z,f=ax*fx+az*fz;if(f<1||f>R)continue;const l=az*fx-ax*fz;if(Math.abs(l)>f*1.1+6)continue;
   const D=size[p.sp],h=p.s>.5?lerp(D[0],D[1],Math.min(1,(p.s-.5)*1.6)):D[0],u=p.y+h*.5-y,c=f*cp+u*sp;if(c<1)continue;
   const a=l/(c*LENSW),b=(u*cp-f*sp)/(c*LENSH),hh=h/(c*LENSH)*.5,ww=h*D[2]/(c*LENSW)*.5;if(Math.abs(a)>1+ww||b-hh>1||b+hh<-1)continue;
   list.push([ax,az,h*D[2]*.5,p.y,h]);
   /* big: the share of the picture that it takes */
   const big=f<N?(Math.min(a+ww,1)-Math.max(a-ww,-1))*(Math.min(b+hh,1)-Math.max(b-hh,-1))/4:0;if(!U||h<5){wall=Math.max(wall,big);crowns+=big}if(Math.abs(a)>.97)continue;
   if(f<N){near+=Math.min(big,.02);some++;if(b+hh>.1)up++}else mid++}}
 /* is the ground at (px, py, pz) in the picture, and does nothing stand before it */
 const sees=(px,py,pz)=>{const q=on(px,py,pz);if(q[2]<5||Math.abs(q[0])>.95||Math.abs(q[1])>.95)return 0;const ax=px-x,az=pz-z,d2=ax*ax+az*az;
  for(let i=2;i<12;i++){const t=i/12;if(groundAt(W,x+ax*t,z+az*t)>lerp(y,py,t))return 0}
  for(const [bx,bz,r,y0,h] of list){const t=(bx*ax+bz*az)/d2;if(t<.03||t>.97)continue;const ry=lerp(y,py,t);if(ry<y0+h&&ry>y0+h*.25&&Math.abs(bx*az-bz*ax)<r*Math.sqrt(d2))return 0}
  return smooth(1,.75,Math.abs(q[0]))*smooth(1,.8,Math.abs(q[1]))/q[2]*(U?Math.exp(-d2*(W.att/1.2)**2):1)};   /* under water what is far is hidden by the water */
 let worth;
 if(U)worth=.8*Math.min(1,some/4)+1.8*smooth(0,.35,Math.sqrt(near))+.6*smooth(4,40,mid)+.5*smooth(0,3,up)+.5*smooth(.05,.3,high-low)-2.5*smooth(.6,.75,sky);
 else worth=.8*Math.min(1,some/4)+1.1*smooth(0,.09,near)+.5*smooth(5,60,mid)+.7*smooth(0,.12,bloom)+.6*smooth(0,.06,water)-2*smooth(.22,.5,water)-3*smooth(.42,.54,sky)-smooth(.12,.35,bare)+.4*smooth(.05,.4,high-low)-1.6*smooth(.2,.6,crowns);
 return{x,y,z,fx,fz,worth,sees,some,water,sky,wall:U?.6*smooth(.1,.3,wall):smooth(.05,.13,wall)}}
/* how well a group shows there, 0 to 1: by how large one of it stands on the picture (less than half at some 10 px of 768, in full from 35), or, of a crowd, the crowd */
const shows=(g,v)=>{const d=g.sp.def,k=v*(d.size||d.span||1)*clamp(Math.sqrt(g.n)/2.5,1,6);return .4*smooth(.0085,.014,k)+.6*smooth(.014,.045,k)};
/* the way a flock on the wing (path in fliers.js, at the pace its kind flies; birds that wheel: the place they wheel about) or a school goes: where it is t seconds after the world opens */
const there=(g,t)=>{const d=g.sp.def;if(d.form==='school'){way(g,weave(g,d,g.n),g.ph+g.dir*t*(d.speed||1.5)/g.rad);return[WY[0],WY[1]]}
 const a=g.ph+g.dir*t*flightPace(d)*(d.swirl?.2:1)/g.rad,R=g.rad*(1+.12*Math.sin(a*2+g.r*6)+.05*Math.cos(a*3+g.r*9));return[g.cx+Math.cos(a)*R,g.cz+Math.sin(a)*R]};
const COUNT={whale:.2,dolphin:.5,glide:.5,soar:.22,flock:.22,school:.7};   /* a whale is under water most of the time, a ray somewhere on its round, and birds in the sky are soon gone */
function begin(W){const U=W.under,size=W.flora.map(f=>[f.def.h[0],f.def.h[1],f.def.w||.3]),at=[],dir=W.eye.dir,still=[],go=[];
 for(const g of W.groups){const d=g.sp.def;(g.air&&!d.hover&&(d.form==='school'||d.form==='flock')?go:still).push(g)}
 const height=(g,x,z)=>{const e=groundAt(W,x,z);return U?Math.min(e+g.alt,W.surf-2):g.air?Math.max(e,SEA)*.75+g.alt:Math.max(e,SEA)+g.sp.def.size*.5},none=(g,h,x,z)=>{const c=g.sp.def.hover?1:COUNT[g.sp.def.form]||1;return 1-c*.85*shows(g,h.sees(x,height(g,x,z),z))};
 for(let i=0;i<STOPS;i++){const h=holds(W,dir*i/STOPS*TAU,size);h.none=h.down=1;for(const g of still){const n=none(g,h,g.air?g.cx:g.x,g.air?g.cz:g.z);h.none*=n;if(U||!g.air)h.down*=n}at.push(h)}
 /* what the eye passes close by on its way from one stop to the next, on the side it looks to: a crown as high as it goes, a kelp that would hang across the picture */
 for(let i=0;i<STOPS;i++){const a=at[i],b=at[(i+1)%STOPS],vx=b.x-a.x,vz=b.z-a.z,v2=vx*vx+vz*vz||1,y=Math.min(a.y,b.y);
  for(let k=0;k<NR;k++){if(Math.abs((k%RG+.5)*RS-AH-a.x)>RS/2+35||Math.abs(((k/RG|0)+.5)*RS-AH-a.z)>RS/2+35)continue;
   for(const p of W.plantsIn[k]){const D=size[p.sp];if(D[1]<5)continue;const t=clamp(((p.x-a.x)*vx+(p.z-a.z)*vz)/v2,0,1),px=p.x-a.x-vx*t,pz=p.z-a.z-vz*t,d=Math.hypot(px,pz);
    if(d<(U?7:D[1]*D[2]*.5+9)&&p.y+lerp(D[0],D[1],clamp((p.s-.5)*1.6,0,1))>y-3&&px*lerp(a.fx,b.fx,t)+pz*lerp(a.fz,b.fz,t)>d*.5)a.wall=Math.max(a.wall,.5)}}}
 let best=-1e9;
 for(let i=0;i<STOPS;i++){let sum=0;
  /* as the land is laid on, when the animals have come, and at half a minute */
  for(const [k,w] of [[0,.2],[1,.5],[3,.3]]){const h=at[(i+k)%STOPS];let n=h.none,b=h.down;for(const g of go){const c=there(g,k*10),m=none(g,h,c[0],c[1]);n*=m;if(U)b*=m}
   sum+=w*(h.worth+2.7*(1-n));
   /* and above all neither may be missing when the picture is first whole: plants near by, a group in view, and not only in the sky (b) */
   if(k===1)sum+=1.2*smooth(1,5,h.some)+.5*smooth(.05,.5,1-n)+1.2*smooth(.02,.25,1-b)}
  /* and at no moment of it a crown against the lens */
  let wall=0;for(let k=0;k<4;k++)wall=Math.max(wall,at[(i+k)%STOPS].wall);sum-=2.5*wall;
  if(sum>best){best=sum;W.eye.start=i/STOPS}}
 /* how large the largest animal on the ground or the water stands in view when the picture is first whole, as a share of the picture's height times 2 LENSH (.012: some 10 px of 768).
    Birds in the sky do not count: they are soon gone, and not always where they were reckoned */
 const h1=at[(Math.round(W.eye.start*STOPS)+1)%STOPS];let big=0;for(const g of W.groups){const d=g.sp.def,c=go.includes(g)?there(g,10):[g.air?g.cx:g.x,g.air?g.cz:g.z],k=h1.sees(c[0],height(g,c[0],c[1]),c[1])*(d.size||d.span||1);if(!g.air||U)big=Math.max(big,k)}
 first(W,big,size)}
/* LOW OVER OPEN LAND. Now and then on its loop the eye comes down from where it sees far to where it sees the grass, and rises again before the trees. A world opens on the one view or the
   other (view: 'low' or 'high'), by a die of its own; the rest is reckoned. DIP: how many worlds open low, where they have room for it (low), how high over the ground it goes there, how many such stretches a loop has at the most, how many seconds it is down (stay) and takes to come down or
   to rise (ramp), how far apart their middles are at the least (apart), how high it may be at the most for it to count as low (most), how steeply it looks down (look: so much for every metre ahead), and how
   much slower it goes there (slow), for what is near slides by the faster. Nothing where no stretch is open enough: over a closed wood it stays up */
export const DIP={low:.5,over:5,times:3,stay:50,ramp:65,apart:190,most:8.5,look:.115,slow:.35};
function dips(W,view){const e=W.eye;e.dip=null;if(W.under||W.layout==='valley')return;
 const n=780,size=W.flora.map(f=>[f.def.h[0],f.def.h[1],f.def.w||.3]),T=[],need=new Float64Array(n),at=i=>((i%n)+n)%n,grd=(x,z)=>Math.max(groundAt(W,x,z),SEA),tall=[];
 for(const p of W.plants){const D=size[p.sp],h=p.s>.5?lerp(D[0],D[1],Math.min(1,(p.s-.5)*1.6)):D[0];if(h>2)tall.push([p.x,p.z,h*D[2]*.5+5,p.y+h+3])}
 /* the least height at each second of the loop (here in the order the eye goes): over the ground, and over what stands close by its way */
 for(let i=0;i<n;i++){const t=trackAt(W,e.dir*i/n*TAU);T.push(t);let g=grd(t[0],t[1]);for(let k=0;k<12;k++){const a=k*TAU/6,r=k<6?4:10;g=Math.max(g,grd(t[0]+Math.cos(a)*r,t[1]+Math.sin(a)*r)-(k<6?0:1))}
  need[i]=g+DIP.over;for(const p of tall){const dx=p[0]-t[0],dz=p[1]-t[1];if(dx*dx+dz*dz<p[2]*p[2])need[i]=Math.max(need[i],p[3])}}
 /* that, held for a while to both sides, with no slope over a third of a metre a second, and smooth */
 let y=need.map((_,i)=>{let m=-1e9;for(let k=-70;k<=70;k++)m=Math.max(m,need[at(i+k)]-Math.max(0,Math.abs(k)-12)*.33);return m});
 for(let q=0;q<3;q++)y=y.map((_,i)=>{let s=0;for(let k=-6;k<=6;k++)s+=y[at(i+k)];return s/13});
 /* what each ten seconds of the loop would show from down there */
 const S=n/10,V=[];for(let s=0;s<S;s++){const i=s*10,th=e.dir*i/n*TAU,[lx,lz]=gazeAt(W,th),[x,z]=T[i],h=holdsAt(W,[x,z,y[i],lx,lz,y[i]-Math.hypot(lx-x,lz-z)*DIP.look],size);let none=1;
  for(const g of W.groups){if(g.air)continue;none*=1-shows(g,h.sees(g.x,grd(g.x,g.z)+g.sp.def.size*.5,g.z))}
  V.push({open:y[i]-grd(x,z)<DIP.most&&h.wall<.4,s:h.worth+2*(1-none)-2*h.wall,none,good:h.some>3&&h.water<.34&&h.sky<.46&&none<.8})}
 const L=DIP.stay/10,c=[];for(let s=0;s<S;s++){let sum=0,ok=true;for(let k=0;k<=L;k++){const v=V[(s+k)%S];ok=ok&&v.open;sum+=v.s/(L+1)}if(ok)c.push({i:s*10,s:sum,open:V[(s+1)%S].good&&V[(s+2)%S].good?sum+1.5*(1-V[(s+1)%S].none):-1e9})}
 const gap=(a,b)=>{const d=at(a-b);return Math.min(d,n-d)},half=DIP.stay/2,got=[];
 /* it opens low only on a picture that has what a beginning should: plants near by, a group in view, not mostly water or sky (good). Where there is none it opens high */
 const o=c.reduce((a,b)=>b.open>a.open?b:a,{open:-1e8});if(view==='low'&&o.s!==undefined){got.push(o);e.start=at(o.i)/n;e.first=null}else view='high';
 /* a world that opens high stays so for its first minute */
 const s0=Math.round(e.start*n),clear=q=>view==='low'||gap(q.i+half,s0+30)>half+DIP.ramp+30;
 for(const q of c.sort((a,b)=>b.s-a.s))if(got.length<DIP.times&&got.every(o=>gap(o.i,q.i)>=DIP.apart)&&clear(q))got.push(q);
 if(!got.length)return;
 const w=new Float64Array(n),Y=new Float64Array(n);for(let i=0;i<n;i++){let m=0;for(const o of got)m=Math.max(m,1-smooth(half+4,half+4+DIP.ramp,gap(i,o.i+half)));const j=e.dir>0?i:at(-i);w[j]=m;Y[j]=y[i]}
 e.dip={w,y:Y,at:got.map(o=>o.i)}}
/* A WORLD THAT BEGINS OFF THE LOOP. Where the best place on the loop shows no group on the ground or the water (a coral island: its waders stand on the shore, and the loop looks across the
   middle), the eye begins at such a group instead: at a place near it, as near its own loop as may be, from which the picture holds what a beginning should (holdsAt: the group in view, plants near by,
   not mostly water or sky), and looks at it. It looks closer once the animals have come, and then makes for its loop (main.js; the eye leaves its loop by itself anyway: OWN in visit.js). Reckoned,
   no dice. W.eye.first: {x, z, y: where it stands, lx, lz, ly: what it looks at, g: which group}, or null. FIRST: how small the largest animal on the ground or the water in the loop's own first picture must stand for that beginning to be given up
   (as begin reckons it: .012 is some 10 px of 768); how many of the animal's heights off it stands; how high over the animal, as a share of how far off; how much water and sky the picture may hold; how many plants near by it needs */
const FIRST={under:.01215,far:[20,28,38,14],up:.17,water:.34,sky:.45,plants:4};
function first(W,big,size){W.eye.first=null;if(W.under||big>=FIRST.under)return;const RM=Math.max(W.reach,W.ring*1.36)-8;let best=null,bs=-1e9;
 const T=[];for(let i=0;i<120;i++)T.push(trackAt(W,i/120*TAU));const loopD=(x,z)=>{let m=1e9;for(const p of T)m=Math.min(m,(p[0]-x)**2+(p[1]-z)**2);return Math.sqrt(m)};
 for(let gi=0;gi<W.groups.length;gi++){const g=W.groups[gi],d=g.sp.def,f=d.form;if(g.air||(f!=='quad'&&f!=='wader'&&f!=='swim'))continue;
  const S=d.size,gy=Math.max(groundAt(W,g.x,g.z),SEA)+S*.5;
  for(const k of FIRST.far)for(let a=0;a<16;a++){const D=clamp(S*k,12,80),an=a/16*TAU,x=g.x+Math.cos(an)*D,z=g.z+Math.sin(an)*D;if(Math.hypot(x-W.mid[0],z-W.mid[1])>RM)continue;
   /* clear of the ground round about, as an eye that is sent somewhere is (lowest in eye.js) */
   let lo=Math.max(groundAt(W,x,z),SEA)+2.2;for(let q=0;q<6;q++)lo=Math.max(lo,groundAt(W,x+Math.cos(q*TAU/6)*3,z+Math.sin(q*TAU/6)*3)+1.6);const y=Math.max(lo,gy+FIRST.up*D);if((y-gy)/D>.45)continue;
   const p=holdsAt(W,[x,z,y,g.x,g.z,gy],size),v=p.sees(g.x,gy,g.z);if(!v||p.water>FIRST.water||p.sky>FIRST.sky||p.some<FIRST.plants||p.wall>.3)continue;
   /* and no crown about the place itself */
   let free=true;for(let r=0;r<NR&&free;r++){if(Math.abs((r%RG+.5)*RS-AH-x)>RS/2+12||Math.abs(((r/RG|0)+.5)*RS-AH-z)>RS/2+12)continue;
    for(const q of W.plantsIn[r]){const Dq=size[q.sp],hq=q.s>.5?lerp(Dq[0],Dq[1],Math.min(1,(q.s-.5)*1.6)):Dq[0];if(q.y+hq>y-1.5&&Math.hypot(q.x-x,q.z-z)<hq*Dq[2]*.6+3){free=false;break}}}
   if(!free)continue;
   const s=p.worth+2.7*shows(g,v)-.012*loopD(x,z)-Math.abs(k/FIRST.far[0]-1)*.4;if(s>bs){bs=s;best={x,z,y,lx:g.x,lz:g.z,ly:gy,g:gi}}}}
 W.eye.first=best}

/* THE SKY. What weather a world has, where its sun stands, or that it is night: from dice of its own, thrown after all the rest, so that the land, what lives on it,
   every place and the loop of the eye are what the seed gave without it. SKIES: how often each kind comes; a region and a season say how much more or less often
   there (sky in nature.js), and snow falls only where it lies. Under water (SEAS) the sky shows as the light that comes through the surface.
     fair    the looks as the first dice drew them, the sun anywhere
     before  a low sun before the eye as the world opens: the land stands dark against it
     behind  a low sun behind the eye: the land lit, the sky that lies away from the sun
     noon    a high sun, short shadows, heaped clouds
     grey    a sky closed with cloud, soft light and hardly a shadow
     mist    mist that lies in the low ground
     rain    rain that falls far off, under a bank of cloud
     storm   the sky before a storm: a dark bank, the land still in the sun
     snow    falling snow
     night   a moon in one of its shapes, stars, the land lit by them
   It changes the light the first dice drew (W.light) and says the rest in W.sky: sun (where it stands as the world opens: before, behind, side, high), mist (how thick, 0 to 1)
   and mistH (how high it reaches), bank (heavy cloud on one side of the sky: its bearing az, how far round it reaches, how much), rain, snow (how much falls), moon (its shape,
   how much of it is lit, how it is tilted), stars, thick (how many times thicker the air is). NIGHT is the one switch for nights: 0, and there are none. */
export const NIGHT=1,SKIES={fair:2,before:1.2,behind:1.2,noon:1,grey:1,mist:1,rain:1,storm:.8,snow:3.5,night:1.1},SEAS={fair:2.2,low:1.2,grey:.9,night:.5};
const LOWSUN=['golden','rose','ember','jade'],SOFT=['rose','silver','golden','jade'],MOONS={crescent:.17,half:.5,gibbous:.8,full:1};
function skyOf(W,ask){let askMoon;const S=mkRng(W.seed*4817+29),B=W.biomeDef,Se=B.season[W.season]||{},U=W.under,wl=W.light,valley=W.layout==='valley',r=[];for(let i=0;i<24;i++)r.push(S());
 const w={...(U?SEAS:SKIES)};if(!U&&!W.snow)w.snow=0;if(valley)w.before=w.behind=0;   /* a valley opens toward its sun (land): there the sun stays where the first dice put it */
 for(const m of [B.sky,Se.sky])if(m)for(const k in m)if(k in w)w[k]*=m[k];w.night*=NIGHT;
 let kind=pick(()=>r[0],w);
 /* asked for by name, to look at one ('night:half' also names the moon): under water the skies of the land show as the light they would give */
 if(ask){const[k0,m0]=String(ask).split(':');ask=k0;askMoon=m0;const a=U?({noon:'fair',before:'low',behind:'low',mist:'grey',rain:'grey',storm:'grey',snow:'grey'})[ask]||ask:ask==='low'?'before':ask;if(a in w)kind=a}
 const sky=W.sky={kind,sun:U?'high':'side',mist:0,mistH:6,bank:null,rain:0,snow:0,moon:null,stars:0,thick:1};
 /* one of some looks: the one the first dice drew if it is among them, else by how often the region has each */
 const lw={...B.looks,...(Se.looks||{})},of=(list,cur,q)=>{if(list.includes(cur))return cur;const o={};for(const k of list)if(lw[k])o[k]=lw[k];return Object.keys(o).length?pick(()=>q,o):list[0]};
 /* which way the eye looks as the world opens (g0; in a world that begins off its loop: at the group it begins at), and which way its gaze turns from there (tn): a sun before the eye stands a little ahead of the gaze, and comes into the picture */
 const th=W.eye.dir*W.eye.start*TAU,gz=t=>{const e=eyeAt(W,t);return Math.atan2(e[3]-e[0],-(e[4]-e[1]))},ef=W.eye.first,g0=ef?Math.atan2(ef.lx-ef.x,-(ef.lz-ef.z)):gz(th),tn=Math.sin(gz(th+W.eye.dir*.25)-g0)<0?-1:1;
 /* and low enough to stand in it: the picture ends some 13 degrees over the skyline (paint.js adds el to the look's own height, and never goes under 7.5) */
 const before=()=>{wl.az=g0+tn*lerp(.12,.5,r[1]);wl.el=kind==='night'?lerp(-15,-8,r[12]):lerp(-9,-3,r[12]);sky.sun='before'},behind=()=>{wl.az=g0+Math.PI+tn*lerp(-.3,.5,r[1]);sky.sun='behind'};
 /* how likely mist is here, against elsewhere: a grey day or a night has some now and then, seldom in a desert */
 const mk=Math.min(1.6,[B.sky,Se.sky].reduce((k,m)=>m&&m.mist!==undefined?k*m.mist:k,1));
 const moon=()=>{const shape=askMoon in MOONS?askMoon:pick(()=>r[2],{crescent:1,half:1.2,gibbous:1.2,full:1.4});sky.moon={shape,lit:MOONS[shape],tilt:lerp(.35,1.2,r[9])*(r[10]<.5?-1:1)};sky.stars=lerp(.75,1,r[11])*(1.15-.5*MOONS[shape])};
 if(U){if(kind==='night')moon();else if(kind==='low')sky.sun='low'}
 else if(kind==='before'||kind==='behind'){wl.a=of(LOWSUN,wl.a,r[2]);wl.b=of(LOWSUN,wl.b,r[3]);wl.el=Math.min(wl.el,1.5);if(kind==='before')before();else behind()}
 else if(kind==='noon'){wl.b=wl.a==='azure'||wl.a==='silver'?wl.a:'azure';wl.a='noon';wl.t=lerp(0,.3,r[2]);wl.el=(r[3]-.5)*14;wl.cloud=lerp(-.09,.05,r[4]);sky.sun='high'}
 else if(kind==='grey'){wl.b=wl.a;wl.a='grey';wl.t=lerp(.04,.26,r[2]);wl.el=(r[3]-.5)*16;wl.cloud=lerp(-.36,-.22,r[4]);if(r[5]<.3*mk){sky.mist=lerp(.25,.45,r[6]);sky.mistH=lerp(3,6,r[7])}}
 else if(kind==='mist'){wl.a=of(SOFT,wl.a,r[2]);wl.b=of(SOFT,wl.b,r[3]);wl.cloud=lerp(0,.1,r[4]);wl.wind*=.5;sky.mist=lerp(.7,1,r[6]);sky.mistH=lerp(2.6,5,r[7]);if(r[5]<.55&&!valley)before()}
 /* rain far off stands where the eye looks as the world opens, and the storm's bank too: the sun is behind the eye or beside it, and lights the land before them */
 else if(kind==='rain'){wl.b='grey';wl.t=lerp(.15,.35,r[2]);wl.cloud=lerp(-.08,0,r[4]);if(!valley)wl.az=g0+tn*lerp(0,.45,r[5])+Math.PI+(r[8]-.5)*2.2;
  sky.bank={az:valley?wl.az+Math.PI+(r[8]-.5):g0+tn*lerp(.1,.5,r[5]),wide:lerp(.5,.8,r[6]),amt:1};sky.rain=lerp(.6,1,r[7])}
 else if(kind==='storm'){wl.b=of(LOWSUN,wl.a,r[2]);wl.a='storm';wl.t=lerp(.04,.24,r[3]);wl.el=(r[9]-.5)*5;wl.cloud=lerp(-.2,-.1,r[4]);wl.wind=Math.min(wl.wind*1.35,1.5);
  if(!valley)wl.az=g0+tn*lerp(.1,.5,r[5])+Math.PI+(r[8]-.5)*1.1;sky.bank={az:wl.az+Math.PI,wide:lerp(1.9,2.3,r[6]),amt:1}}
 else if(kind==='snow'){wl.b=wl.a==='rose'||wl.a==='silver'?wl.a:'silver';wl.a='grey';wl.t=lerp(.15,.38,r[2]);wl.el=(r[3]-.5)*12-8;wl.cloud=lerp(-.46,-.32,r[4]);wl.wind*=.6;sky.snow=lerp(.55,1,r[6]);sky.thick=lerp(2,3,r[7]);sky.bank={az:0,wide:3.2,amt:.7}}   /* a snow sky is one even grey, darker than the land under it: a bank all round */
 /* a night: the moon is the light. A thin moon stands lower; now and then mist lies under it; more often than not it stands before the eye as the world opens */
 else if(kind==='night'){moon();wl.a=wl.b='moon';wl.t=0;wl.el=lerp(-9,13,r[3])-(sky.moon.lit<.3?5:0);wl.cloud=lerp(.03,.17,r[4]);
  if(r[5]<.25*mk){sky.mist=lerp(.4,.7,r[6]);sky.mistH=lerp(2.6,5,r[7])}if(r[8]<.6&&!valley)before()}
 /* the sun stays low over the tundra */
 if(B.sunTop&&kind!=='night')wl.top=B.sunTop}
/* the few words for the light: the hour, and the weather where it has some */
const HOUR={golden:'golden evening',rose:'rose dawn',silver:'silver morning',ember:'last light',jade:'jade evening',azure:'clear afternoon',noon:'high noon',grey:'a grey day',storm:'before the storm',moon:'night',
 lagoon:'bright shallows',blue:'clear blue water',green:'green-gold light',emerald:'emerald water',indigo:'the blue deep'};
function hour(W){const s=W.sky,h=HOUR[W.light.a]||W.light.a,m=s.moon?{crescent:'a thin moon',half:'a half moon',gibbous:'a waxing moon',full:'a full moon'}[s.moon.shape]:'';
 if(W.under)return h+(s.kind==='low'?', a low sun':s.kind==='grey'?', a grey sky above':s.kind==='night'?', '+m+' above':'');
 return s.kind==='night'?'night, '+m+(s.mist?', mist':''):s.kind==='snow'?'falling snow':s.kind==='rain'?h+', rain far off':s.kind==='mist'?h+', mist in the low ground':h+(s.mist?', mist':'')}

/* one world from one number. opt may name a biome, a layout or a season to have instead of the one the dice gave, or a sky (SKIES): for looking at a kind of world */
/* the first throws of a seed: its region, season and shape. kindOf gives them without making the world, for choosing a seed unlike the worlds seen last (fresh in main.js) */
function dice(seed,opt={}){const R=mkRng(seed*9973+7),D={R,nx:R()*900,nz:R()*900};
 D.biome=pick(R,Object.fromEntries(Object.entries(BIOMES).map(([k,b])=>[k,b.weight||1])));if(BIOMES[opt.biome])D.biome=opt.biome;
 const B=BIOMES[D.biome];D.season=pick(R,B.seasons);if(opt.season in B.seasons)D.season=opt.season;
 D.layout=pick(R,B.layouts);if(LAYOUTS[opt.layout])D.layout=opt.layout;return D}
export function kindOf(seed){const {biome,season,layout}=dice((seed>>>0)||1);return {biome,season,layout}}
export function makeWorld(seed,opt={}){seed=(seed>>>0)||1;const D=dice(seed,opt),R=D.R,W={seed,nx:D.nx,nz:D.nz};
 W.biome=D.biome;const B=W.biomeDef=BIOMES[W.biome];
 W.season=D.season;const S=B.season[W.season]||{};
 W.layout=D.layout;const L=LAYOUTS[W.layout],lay=W.layout;W.hill=lerp(B.hill[0],B.hill[1],R());
 W.under=!!L.under;W.reach=L.reach||165;
 /* the light: one look with some of a second in it, a sun of its own height and bearing, more or less cloud */
 const lw={...B.looks,...(S.looks||{})},la=pick(R,lw),lw2={...lw};delete lw2[la];
 W.light={a:la,b:Object.keys(lw2).length?pick(R,lw2):la,t:lerp(0,.45,R()),el:(R()-.5)*7,az:R()*TAU,cloud:lerp(-.07,.1,R()),wind:lerp(.5,1.3,R())*(B.wind||1)};
 W.ground={...B.ground,...(S.ground||{})};W.snow=S.snow||0;W.ice=B.under?0:S.ice||0;
 W.far=Math.round(lerp(B.far[0],B.far[1],R()))+(lay==='valley'?4:0);W.farH=lerp(.6,1.3,R())*(lay==='valley'?1.5:1);
 /* in a mountain valley: how high the trees go, and from where the snow lies all year (in winter it lies everywhere) */
 W.treeline=lay==='valley'?lerp(46,64,R()):1e9;W.snowline=lay==='valley'?lerp(78,112,R())-(W.season==='summer'?0:18):1e9;
 land(W,R);middle(W);track(W);
 /* under water: how far above the highest ground the surface lies, and how fast the light goes out on the way down */
 if(W.under){let mx=-1e9;for(let i=0;i<W.h.length;i++)if(W.h[i]>mx)mx=W.h[i];W.surf=mx+lerp(B.under.over[0],B.under.over[1],R());W.att=B.under.att}
 /* who lives here: some of the kinds this part of the Earth has, in shares of their own */
 const leafOf=d=>d.leaf?(W.season in d.leaf?d.leaf[W.season]:d.leaf.all!==undefined?d.leaf.all:d.leaf.summer):null;
 const trees=some(R,B.trees,draw(R,B.treeN)),shrubs=some(R,B.shrubs||[],draw(R,B.shrubN||[2,4]));
 W.flora=[...trees,...shrubs].map((k,i)=>{const d=FLORA[k];return{key:k,def:d,share:lerp(.35,1,R())*(i===0?1.6:1),leaf:leafOf(d),bloom:d.bloom&&(d.bloom[W.season]||d.bloom.all)||null}});
 const lows=(B.low||[]).filter(k=>{const d=LOW[k];return!d.when||d.when.includes(W.season)}),isBase=k=>LOW[k].kind==='grass'||LOW[k].kind==='reed',flowers=lows.filter(k=>!isBase(k)&&!LOW[k].floor),RF=mkRng(W.seed*7+3),floor=some(RF,lows.filter(k=>LOW[k].floor),4);
 /* the ground cover: two of the grasses, one kind of reed, and a handful of the flowers */
 const base=[...some(R,lows.filter(k=>LOW[k].kind==='grass'),2),...some(R,lows.filter(k=>LOW[k].kind==='reed'),1)];
 W.low=[...base,...some(R,flowers,draw(R,B.flowerN||[4,6]))].map((k,i)=>({key:k,def:LOW[k],k:i,amount:lerp(.6,1,R())}));
 /* and what covers the ground between them, by dice of its own: it changes nothing else of the world */
 for(const k of floor)W.low.push({key:k,def:LOW[k],k:W.low.length,amount:lerp(.6,1,RF())});
 W.treeH=0;for(const f of W.flora)if(!f.def.small&&!f.def.solo)W.treeH=Math.max(W.treeH,f.def.h[1]*.9);
 plant(W,R);
 /* mountains far off round land that is gentle itself (peaks.js paints them): how high they go, and from where there are no trees and the snow stays. Dice of their own */
 W.peaks=null;if(B.peaks&&L.out===1&&lay!=='valley'){const Q=mkRng(seed*6151+41);W.peaks={x:Q()*900,z:Q()*900,h:lerp(470,640,Q()),tree:lerp(105,140,Q()),snow:lerp(330,390,Q())-(W.season==='summer'?0:90)}}
 animals(W,R);begin(W);dips(W,opt.view==='low'||opt.view==='high'?opt.view:mkRng(seed*4271+23)()<DIP.low?'low':'high');skyOf(W,opt.sky);
 W.title=B.titles&&B.titles[lay]||B.title;W.sub=[S.name||W.season,hour(W)].join(', ');if(!W.where)W.where=B.where;
 return W}
