// The world: everything that a number decides. makeWorld(seed) gives the same land, the same light, the same
// plants in the same places and the same animals every time, and another world for another number.
// Nothing here draws anything; paint.js paints what this file describes.
import {BIOMES,FLORA,LOW,FAUNA} from './nature.js';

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
/* THE LOOP OF THE EYE (main.js follows it): how its ring wanders, which way round, where it starts. It is part of the world, from a generator of
   its own, so that what lives under water can be where the eye comes: at its true size a fish is not seen from far */
function track(W){const R=mkRng(W.seed*77+5),R1=lerp(.1,.24,R())*W.ring,R2=lerp(.05,.12,R())*W.ring;W.eye={R1,R2,p1:R()*TAU,p2:R()*TAU,p3:R()*TAU,p4:R()*TAU,dir:R()<.5?1:-1,start:R()}}
export function trackAt(W,th){const e=W.eye,r=W.ring+e.R1*Math.sin(2*th+e.p1)+e.R2*Math.sin(3*th+e.p2);return[W.mid[0]+Math.cos(th)*r,W.mid[1]+Math.sin(th)*r,r]}
const AIR={flock:1,soar:1,school:1,glide:1,jelly:1},MOST=900,MOSTSEA=2800;   /* no more animals in one world than can be painted with ease; under water there is little else to paint */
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
function animals(W,R){const RW=R,F=mkRng(W.seed*131+17),G=W.groups=[],B=W.biomeDef,[mx,mz]=W.mid,ring=W.ring,lim=WS*.42,most=W.under?MOSTSEA:MOST;W.fauna=[];let all=0;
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
 const find=(hab,d,rr,R=RW,near=null)=>{for(let t=0;t<340;t++){let x,z;
   if(near){const a=R()*TAU,r=near[2]*Math.sqrt(R());x=near[0]+Math.cos(a)*r;z=near[1]+Math.sin(a)*r;if(Math.abs(x)>lim||Math.abs(z)>lim||loopD(x,z)>near[3]||G.some(o=>!o.air&&o.sp===near[4]&&Math.hypot(o.x-x,o.z-z)<25))continue}
   else if(t<260){const a=R()*TAU,r=t<180?ring*Math.sqrt(lerp(.06,.8,R())):(ring+25)*Math.sqrt(R());x=mx+Math.cos(a)*r;z=mz+Math.sin(a)*r;if(Math.abs(x)>lim||Math.abs(z)>lim)continue}
   else{x=(R()-.5)*lim*2;z=(R()-.5)*lim*2}
   const e=hAt(W,x,z)-SEA,n=nrm(W,x,z);
   const ok=hab==='meadow'?e>1.2&&e<W.treeline+20&&n[1]>.96&&open(x,z):hab==='wood'?e>1.5&&e<W.treeline&&n[1]>.95:hab==='crag'?e>16&&n[1]>.78&&n[1]<.95
    :hab==='shore'?e>.5&&e<2.6&&n[1]>.97:hab==='shallows'?e<-.12&&e>-.55:hab==='water'?e<-1.1&&e>-9&&Math.hypot(x,z)<200:hab==='channel'?e<-3.4:hab==='sea'?e<-9:false;
   if(ok&&(!d||fed(d,hab,x,z,rr)))return[x,z]}
  return null};
 const has={},can=hab=>hab in has?has[hab]:(has[hab]=!!find(hab));
 const gone=(B.season[W.season]||{}).away||[];   /* the kinds that are away this season: birds that have flown, animals asleep, whales in other seas */
 const kinds=some(R,B.fauna.filter(k=>{const d=FAUNA[k];return(!d.when||d.when.includes(W.season))&&!gone.includes(k)}),999),want=draw(R,B.faunaN);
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
   G.push({sp:a,n,x:at[0],z:at[1],rad:d.form==='whale'?40:Math.max(5,Math.sqrt(n)*lerp(3.4,5.5,R())*(d.spread||1)),r:R()});placed++}
  if(placed)W.fauna.push(a)}}

/* one world from one number. opt may name a biome, a layout or a season to have instead of the one the dice gave: for looking at a kind of world */
export function makeWorld(seed,opt={}){seed=(seed>>>0)||1;const R=mkRng(seed*9973+7),W={seed,nx:R()*900,nz:R()*900};
 W.biome=pick(R,Object.fromEntries(Object.entries(BIOMES).map(([k,b])=>[k,b.weight||1])));if(BIOMES[opt.biome])W.biome=opt.biome;const B=W.biomeDef=BIOMES[W.biome];
 W.season=pick(R,B.seasons);if(opt.season in B.seasons)W.season=opt.season;const S=B.season[W.season]||{};
 W.layout=pick(R,B.layouts);if(LAYOUTS[opt.layout])W.layout=opt.layout;const L=LAYOUTS[W.layout],lay=W.layout;W.hill=lerp(B.hill[0],B.hill[1],R());
 W.under=!!L.under;W.reach=L.reach||165;
 /* the light: one look with some of a second in it, a sun of its own height and bearing, more or less cloud */
 const lw={...B.looks,...(S.looks||{})},la=pick(R,lw),lw2={...lw};delete lw2[la];
 W.light={a:la,b:Object.keys(lw2).length?pick(R,lw2):la,t:lerp(0,.45,R()),el:(R()-.5)*7,az:R()*TAU,cloud:lerp(-.07,.1,R()),wind:lerp(.5,1.3,R())*(B.wind||1)};
 W.ground={...B.ground,...(S.ground||{})};W.snow=S.snow||0;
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
 const lows=(B.low||[]).filter(k=>{const d=LOW[k];return!d.when||d.when.includes(W.season)}),isBase=k=>LOW[k].kind==='grass'||LOW[k].kind==='reed',flowers=lows.filter(k=>!isBase(k));
 /* the ground cover: two of the grasses, one kind of reed, and a handful of the flowers */
 const base=[...some(R,lows.filter(k=>LOW[k].kind==='grass'),2),...some(R,lows.filter(k=>LOW[k].kind==='reed'),1)];
 W.low=[...base,...some(R,flowers,draw(R,B.flowerN||[4,6]))].map((k,i)=>({key:k,def:LOW[k],k:i,amount:lerp(.6,1,R())}));
 W.treeH=0;for(const f of W.flora)if(!f.def.small&&!f.def.solo)W.treeH=Math.max(W.treeH,f.def.h[1]*.9);
 plant(W,R);animals(W,R);
 const hourOf={golden:'golden evening',rose:'rose dawn',silver:'silver morning',ember:'last light',jade:'jade evening',azure:'clear afternoon',moon:'moonlit night',
  lagoon:'bright shallows',blue:'clear blue water',green:'green-gold light',emerald:'emerald water',indigo:'the blue deep'};
 W.title=B.titles&&B.titles[lay]||B.title;W.sub=[S.name||W.season,hourOf[la]||la].join(', ');W.where=B.where;
 return W}
