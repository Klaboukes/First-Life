// The plants that carry no crown on a trunk: palms, bamboo, cacti, columns (a cypress, a juniper, a boojum), wands (an ocotillo) and
// shrubs. Each stands on a frame of its genus, as the trees of trees.js do: a palm's stems and how its fronds arch and hang, a clump of
// bamboo culms with its leaf in sprays, a saguaro's arms or a cardon's branches, a prickly pear's pads, and a shrub by its habit (a dense
// dome, arching canes, an open thorny spray, a cushion that hugs the ground, a broom's rods). Painted with the hand of trees.js: masses
// of leaf, each with its dark heart, its shaded and its sunlit side, lit as one body by where the sun is. What grows under
// water in these forms (corals, anemones, the sea palm) is in seabed.js.
import {TAU,lerp,mul,mix3,clamp} from '../world/world.js';
import {W,lit,SUN,SUNH,add,norm} from '../paint/paint.js';
import {hand,needles,S,wood,twigs,snowOn,lump,lighter} from './trees.js';

let R=Math.random;
const q=(a,b)=>a+(b-a)*R();
const vary=(c,k)=>{const a=1+(R()-.5)*k,b=(R()-.5)*k*.5;return[c[0]*a*(1+b),c[1]*a,c[2]*a*(1-b)]};
const one=c=>c?(Array.isArray(c[0])?c[Math.floor(R()*c.length)]:c):null;
const at=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const up=(p,k)=>[p[0],p[1]+k,p[2]];
/* the middle of a curve that turns a corner at c; a place on the stroke that runs from a through m (its middle) to b */
const elbow=(a,c,b)=>[.5*c[0]+.25*(a[0]+b[0]),.5*c[1]+.25*(a[1]+b[1]),.5*c[2]+.25*(a[2]+b[2])];
const along=(a,m,b,t)=>{const s=1-t,o=[0,0,0];for(let i=0;i<3;i++)o[i]=a[i]*s*s+(2*m[i]-.5*(a[i]+b[i]))*2*s*t+b[i]*t*t;return o};

/* THE PALMS. In shares of the height h; a frond is h times the kind's own w (nature.js) long. stems: how many rise from one foot (a clump);
   lean: how far a stem leans (of its height), bow: how far it bends out and up again; top: where its head is; fronds: how many a head has;
   arch: how steeply a frond rises from the head, droop: how far its tip falls; tw: how thick the stem is; fan: the leaf is a fan on a
   stalk (else a feather of leaflets that hang from its midrib, comb); skirt: dead leaves hang down the stem under the head; fork: the stem
   forks into heads; strap: long leaves in tufts, how broad (a screw pine, a ti plant); roots: prop roots; low: no stem, the fronds rise out of
   the ground; dead: old fronds hang under the head; boots: the stubs of old fronds on the stem; nuts: coconuts under the head; len: of
   the frond */
const PBASE={stems:1,lean:.12,bow:.4,top:.88,fronds:14,arch:.45,droop:.55,tw:1,fan:0,comb:1,skirt:0,fork:0,strap:0,roots:0,low:0,dead:0,boots:0,nuts:0,len:1};
const PALM={
 cocos:{lean:.2,bow:.75,fronds:15,arch:.3,droop:.95,tw:.85,nuts:1,dead:1},
 phoenix:{stems:3,lean:.1,bow:.3,top:.8,fronds:17,arch:.55,droop:.35,tw:1.25,dead:1,boots:1},
 reclinata:{stems:4,lean:.24,bow:.65,fronds:14,arch:.45,droop:.55,tw:.75,dead:1,boots:1},
 paludosa:{stems:5,lean:.14,bow:.35,fronds:11,arch:.55,droop:.35,tw:.5,boots:1},
 hyphaene:{fork:1,fan:1,lean:.05,bow:.2,top:.84,fronds:12,arch:.4,droop:.22,tw:.9,dead:1},
 washingtonia:{fan:1,skirt:1,lean:.02,bow:.05,top:.9,fronds:18,arch:.3,droop:.18,tw:2},
 pandanus:{fork:2,strap:1,roots:1,lean:.1,bow:.3,top:.7,fronds:14,arch:.4,droop:.65,tw:1.25,len:1.5},
 nypa:{low:1,fronds:9,arch:.55,droop:.5,len:1.5},
 cordyline:{stems:3,strap:2.2,lean:.12,bow:.3,top:.68,fronds:11,arch:.75,droop:.4,tw:.35,len:1},
 fern:{low:1,fronds:11,arch:.85,droop:.6,len:1.1}};
const PKIND={Cocos:'cocos','Phoenix theophrasti':'phoenix','Phoenix reclinata':'reclinata','Phoenix paludosa':'paludosa',Phoenix:'phoenix',Hyphaene:'hyphaene',
 Washingtonia:'washingtonia',Pandanus:'pandanus',Nypa:'nypa',Cordyline:'cordyline',Acrostichum:'fern'};

/* the cacti that stand as columns: w how thick a stem is (of h); arms: a saguaro's arms that leave the stem and turn up; trunk: where a
   short trunk branches (a cardon low, a candelabra tree high, into a crown of branches as wide as crown); stems: how many rise from one foot
   (an organ pipe), spread: how far apart; shaggy: grey bristles on the tips (a senita) */
const CACTUS={saguaro:{w:.06,arms:1},cardon:{w:.07,trunk:.2,branch:7},organ:{w:.045,stems:11,spread:.24},senita:{w:.04,stems:13,spread:.2,shaggy:1},
 candelabra:{w:.04,trunk:.42,branch:15,crown:.3}};
const CKIND={Carnegiea:'saguaro',Pachycereus:'cardon',Stenocereus:'organ',Lophocereus:'senita',Euphorbia:'candelabra'};

/* THE SHRUBS, by habit. lumps: how many masses of leaf, lump: how large one is (of the shrub's half-width), flat: how high (of its width);
   spread: wider than the kind's own w; stems: how many stems show, arch: how far they bow over; rods: a broom's
   green rods; canes: leafy canes that bow over out of it; lift: its leaf stands clear of the ground on its stems; dabs, fine, lights: touches on a mass; droop: leaf that hangs; core: a dark heart in each mass (none in an open shrub);
   needle: needle tufts, shoots: how many stand out of it; heads: flowers in large round heads; spikes: flowers on spikes over the leaf; stilts: a mangrove on its roots;
   open: no body, its stems show (a thorn, a creosote bush); pads, cholla, barrel: the cacti that grow as shrubs */
const BBASE={lumps:4,lump:.66,flat:.85,spread:1.15,stems:0,arch:0,rods:0,dabs:3,fine:1,lights:1,droop:0,core:1,needle:0,heads:0,spikes:0,stilts:0,open:0,lift:0,canes:0,shoots:0,cact:''};
const BUSH={
 dome:{},
 mound:{lump:.68,flat:.72},
 heath:{lumps:5,lump:.55,flat:.5,spread:1.3,dabs:2,fine:2},
 vase:{lumps:6,lump:.5,flat:.85,stems:6,arch:.2,lift:.24},
 spray:{lumps:4,lump:.58,flat:.7,canes:7,arch:.75,droop:.25},
 thorn:{lumps:6,lump:.46,flat:.42,stems:6,arch:.35,open:1},
 rods:{rods:20,spread:1.3},
 needle:{lumps:5,lump:.6,flat:.8,stems:4,arch:.25,needle:1,dabs:4,shoots:12},
 drape:{lumps:5,lump:.62,flat:.9,droop:.55,spread:1.25},
 stilts:{lumps:5,lump:.6,flat:.75,stilts:1},
 elder:{lumps:6,lump:.5,flat:.8,stems:5,arch:.3,lift:.12,heads:1},
 heads:{lump:.64,flat:.8,heads:1},
 spikes:{lumps:5,lump:.56,flat:.7,spikes:1},
 pads:{cact:'pads'},cholla:{cact:'cholla'},barrel:{cact:'barrel'}};
const BKIND={Juniperus:'needle',Pinus:'needle',Ulex:'mound',Betula:'heath','Salix arctica':'heath',Salix:'vase',Vachellia:'thorn',Senegalia:'thorn',Rhizophora:'stilts',
 Ceriops:'stilts',Hibiscus:'dome',Bougainvillea:'spray',Spartium:'rods',Cytisus:'rods',Nerium:'vase',Larrea:'thorn',Encelia:'mound',Rhododendron:'dome',
 'Rhododendron tomentosum':'heath','Rhododendron lapponicum':'heath','Rhododendron ferrugineum':'heath',Camellia:'dome',Artemisia:'mound',Prunus:'dome',Rosa:'spray',
 Sambucus:'elder',Salvadora:'drape',Calotropis:'vase',Scaevola:'drape',Gardenia:'dome',Myrtus:'dome',Cistus:'mound',Pistacia:'dome',Salvia:'mound',Euphorbia:'mound',
 Simmondsia:'mound',Cylindropuntia:'cholla',Opuntia:'pads',Ferocactus:'barrel',Justicia:'thorn',Calliandra:'thorn',Empetrum:'heath',Cassiope:'heath',Arctous:'heath',
 Vaccinium:'heath',Hydrangea:'heads',Kerria:'spray',Nandina:'vase',Lespedeza:'spray',Enkianthus:'vase',Shepherdia:'vase',Ericameria:'mound',Elaeagnus:'vase',Rhus:'vase',
 Alnus:'vase',Acanthus:'spikes'};

const frames=new Map();
/* the frame of a kind, or null where this file does not paint it */
export function build(d){let B=frames.get(d);if(B!==undefined)return B;const g=d.latin.split(' ')[0],f=d.form;
 if(f==='palm'||(f==='shrub'&&PKIND[g]))B={...PBASE,...PALM[PKIND[d.latin]||PKIND[g]||'cocos'],kind:'palm'};
 else if(f==='bamboo')B={kind:'bamboo'};
 else if(f==='cactus')B={...CACTUS[CKIND[g]||'saguaro'],kind:'cactus'};
 else if(f==='column')B={kind:'column',sort:g==='Fouquieria'?'boojum':g==='Juniperus'?'juniper':'cypress'};
 else if(f==='wands'&&!d.twigs)B={kind:'wands'};
 else if(f==='shrub'){const k=BKIND[d.latin]||BKIND[g]||'dome';B={...BBASE,...BUSH[k],kind:'shrub',habit:k};if(d.airy){B.core=0;B.open=1}}
 else B=null;
 frames.set(d,B);return B}

/* A PALM: stems that lean and bow up toward their heads, and a head of fronds that arch out and hang */
function palm(x,y,z,h,f,sv,den,B){const d=f.def,leaf=one(f.leaf),sh=sv*(1-.3*den),a0=R()*TAU,heads=[],tw=(h*.022+.16)*B.tw;
 if(B.low)heads.push({c:[x,y+h*.02,z],s:1});
 else{const ns=B.stems>1?B.stems-1+Math.floor(R()*3):1;
  for(let s=0;s<ns;s++){const a=ns>1?a0+s*TAU/ns+q(-.5,.5):a0,hs=h*(s?q(.55,.92):1),ln=B.lean*hs*(ns>1?q(.6,1.2):q(.3,1)),w=tw*(ns>1?q(.75,1):1),o=ns>1?tw*q(.5,1.5):0;
   const b=[x+Math.cos(a)*o,y-.3,z+Math.sin(a)*o],t=[b[0]+Math.cos(a)*ln,y+hs*B.top,b[2]+Math.sin(a)*ln];
   /* the stem leans out from its foot and turns up toward its head: its middle lies further out than halfway */
   const m=[b[0]+Math.cos(a)*ln*(.5+B.bow*.3),y+hs*B.top*.5,b[2]+Math.sin(a)*ln*(.5+B.bow*.3)];
   if(B.roots){/* a screw pine stands on prop roots that slant out of its stem into the ground */
    const bk=lit(d.trunk,[0,.3,0],sv*.8,y+1),nr=5+Math.floor(R()*3);
    for(let i=0;i<nr;i++){const ra=a0+i*TAU/nr+q(-.3,.3),p0=at(b,t,q(.1,.22)),ro=hs*q(.09,.16),e=[b[0]+Math.cos(ra)*ro,y-.3,b[2]+Math.sin(ra)*ro];
     S(i<2?0:1,p0,[lerp(p0[0],e[0],.55),lerp(p0[1],e[1],.4),lerp(p0[2],e[2],.55)],e,.05+hs*.009,bk,mul(bk,1.25),1,.4)}}
   if(B.fork){/* a doum palm forks, a screw pine branches: up to the fork, then limbs that lean apart, each with a head */
    const fk=at(b,t,q(.42,.56));wood(0,b,at(b,fk,.5),fk,w,d.trunk,sv,null,0);
    const nf=B.fork+1+(R()<.4?1:0),fa=R()*TAU;
    for(let k=0;k<nf;k++){const a2=fa+k*TAU/nf+q(-.4,.4),l=hs*q(.2,.32),e=[fk[0]+Math.cos(a2)*l*.75,t[1]-hs*q(0,.12),fk[2]+Math.sin(a2)*l*.75];
     wood(0,fk,[lerp(fk[0],e[0],.6),lerp(fk[1],e[1],.45),lerp(fk[2],e[2],.6)],e,w*.7,d.trunk,sv);heads.push({c:e,s:.62})}}
   else{wood(0,b,m,t,w,d.trunk,sv,null,B.skirt?0:1);heads.push({c:t,s:ns>1?(s?.68:.82):1})}
   /* the stubs of old fronds on the side of the stem the sun is on, near by */
   if(B.boots){const bc=lit(mul(d.trunk,1.25),[SUNH[0]*.8,.3,SUNH[2]*.8],sv,t[1]);for(let i=0;i<3;i++){const p=add(along(b,m,t,q(.45,.92)),[SUNH[0]*w*.3,0,SUNH[2]*w*.3]);
    S(3,up(p,-w*.25),p,up(p,w*.25),w*.55,bc,mul(bc,1.15),3,.5)}}
   /* a fan palm's skirt: its dead leaves hang down the stem under the head, broad and ragged at their foot */
   if(B.skirt){const L=hs*q(.25,.5),e=at(t,b,L/(t[1]-b[1])),s0=up(t,-hs*.02),o2=[SUNH[0]*w*.4,0,SUNH[2]*w*.4];
    const sk=lit([.42,.35,.24],[-SUNH[0]*.4,.25,-SUNH[2]*.4],sv,e[1],.95),sl=lit([.5,.42,.29],[SUNH[0]*.8,.35,SUNH[2]*.8],sv,e[1],1.04);
    S(0,s0,at(s0,e,.5),e,w*2.1,sk,mul(sk,1.15),0,.55);S(1,add(s0,o2),add(at(s0,e,.5),o2),add(e,mul(o2,.5)),w*.75,sl,mix3(sl,sk,.3),0,.65);
    for(let i=0;i<3;i++){const a2=R()*TAU,p=[e[0]+Math.cos(a2)*w*.6,e[1]+L*.08,e[2]+Math.sin(a2)*w*.6];S(2,p,up(p,-L*.1),up(p,-L*.2),w*.35,sk,mul(sk,1.1),2,.5)}}}}
 for(const hd of heads)crown(hd.c,h*d.w*B.len*hd.s*q(.88,1.1),leaf,sh,B,d,hd.s);
 if(W.snow&&!B.low)for(const hd of heads)snowOn(hd.c,h*d.w*.25*hd.s,h*.02,sv)}
/* a head of fronds at c, l long. A frond leaves the head rising (the young ones at the top, steeply) and bends down toward its tip, the
   old ones lowest and most; it is lit by the way it faces, the lower ones in the shade of the head */
function crown(c,L,leaf,sv,B,d,s){const n=Math.max(5,Math.round(B.fronds*q(.85,1.15)*(s<.9?.8:1))),a0=R()*TAU;
 /* the dark heart of the head, where the fronds leave it */
 if(!B.low){const hc=lit(leaf,[-SUNH[0]*.5,.1,-SUNH[2]*.5],sv*.5,c[1],.8);S(.5,up(c,-L*.1),c,up(c,L*.09),L*(B.strap?.22:.3),hc,mul(hc,1.12),3,.35)}
 if(B.nuts){const nc=lit([.2,.17,.07],[0,-.2,0],sv*.6,c[1]);S(2,up(c,-L*.13),up(c,-L*.07),up(c,-L*.02),L*.15,nc,mul(nc,1.2),3,.3)}
 for(let i=0;i<n;i++){const e=Math.min(1,(i+q(0,.8))/n),a=a0+i*2.4+q(-.2,.2),dx=Math.cos(a),dz=Math.sin(a),l=L*q(.82,1.08)*(e<.15?.72:1);
  const th=(B.low?lerp(1.3,.55,e):lerp(1.15,-.35,e))+(B.arch-.45)*.7,ct=Math.cos(th),st=Math.sin(th),dr=B.droop*(.35+.6*e);
  const u=[dx*ct,st,dz*ct],pm=[c[0]+u[0]*l*.5,c[1]+u[1]*l*.5-dr*l*.25,c[2]+u[2]*l*.5],pe=[c[0]+u[0]*l,c[1]+u[1]*l-dr*l,c[2]+u[2]*l];
  const dim=1-.4*e,col=lit(vary(leaf,.1),norm([dx*.5,.85-e*.7,dz*.5]),sv*dim,pm[1],q(.9,1.12)*(1-.15*e)),col2=vary(mul(col,1.16),.14);
  if(B.fan){/* a fan: a stalk held out stiffly, and at its end the fan, its segments spread like fingers in a half round, pleated light and
    dark, their tips hanging (a stroke for the whole fan is a round blob) */
   const fb=along(c,pm,pe,.42),sc=lit(d.trunk,[dx*.5,.5,dz*.5],sv*dim,fb[1]),fl=l*.6,v=norm([pe[0]-fb[0],pe[1]-fb[1]+fl*.5,pe[2]-fb[2]]),sx=-dz,sz=dx;
   S(1,c,along(c,pm,pe,.25),fb,.04+l*.018,sc,mul(sc,1.2),1,.4);
   const ns=5,lc=lit(lighter(leaf),norm([dx*.5+SUNH[0]*.4,.8,dz*.5+SUNH[2]*.4]),sv*dim,fb[1],q(1,1.08));
   for(let k=0;k<ns;k++){const ph=lerp(-1.3,1.3,k/(ns-1))+q(-.12,.12),cp=Math.cos(ph),sp=Math.sin(ph),g=[v[0]*cp+sx*sp,v[1]*cp,v[2]*cp+sz*sp],ll=fl*q(.85,1.05),hang=ll*(.12+.3*Math.abs(sp))*(.5+B.droop*2);
    const e=[fb[0]+g[0]*ll,fb[1]+g[1]*ll-hang,fb[2]+g[2]*ll],m=[fb[0]+g[0]*ll*.5,fb[1]+g[1]*ll*.5+ll*.04,fb[2]+g[2]*ll*.5];
    S(k===2?.5:k===1||k===3?1:2,fb,m,e,ll*.26,k%2?col:lc,k%2?col2:mul(lc,1.06),2,.4,.35)}
   /* threads that hang from the segments' tips (a Washingtonia's), near by */
   if(B.skirt){const tp=[fb[0]+v[0]*fl,fb[1]+v[1]*fl-fl*.1,fb[2]+v[2]*fl];S(3,tp,up(tp,-fl*.15),up(tp,-fl*.32),fl*.1,mul(col,.85),col,2,.6,.3)}}
  else if(B.strap)S(i%2?1:.5,c,pm,pe,l*.1*B.strap,col,col2,2,.4,.45);
  else{/* a feather: the leaflets seen together, then those that hang from its outer half on either side, the comb it shows from the side */
   S(.5,c,pm,pe,l*(B.low?.085:.16),col,col2,2,.4,.5);
   if(B.low)for(let k=0;k<3;k++){/* a frond that rises from the ground is seen from above and before: its leaflets stand out on both sides, toward its tip */
    const t=.34+k*.2+q(-.05,.05),p=along(c,pm,pe,t),hl=l*q(.17,.22)*(1.15-t*.6),sd=k%2?1:-1,g=norm([u[0]*.7-dz*sd*.75,u[1]*.5-.15,u[2]*.7+dx*sd*.75]);
    const cc=lit(vary(leaf,.12),norm([-dz*sd*.5+dx*.3,.7,dx*sd*.5+dz*.3]),sv*dim,p[1],q(.9,1.15));
    S(k<2?1:2,p,[p[0]+g[0]*hl*.5,p[1]+g[1]*hl*.5,p[2]+g[2]*hl*.5],[p[0]+g[0]*hl,p[1]+g[1]*hl-hl*.2,p[2]+g[2]*hl],hl*.34,cc,vary(mul(cc,1.14),.1),2,.4,.45)}
   else if(R()<B.comb)for(let k=0;k<(s<.9?1:2);k++){const t=k?q(.6,.8):q(.32,.5),p=along(c,pm,pe,t),hl=l*q(.15,.22)*(.6+dr*.5),sd=k?1:-1,sx=-dz*sd,sz=dx*sd;
    const cc=lit(vary(leaf,.1),norm([dx*.3+sx*.4,.15,dz*.3+sz*.4]),sv*dim*.75,p[1],.86);
    S(k?3:1,p,[p[0]+dx*hl*.12+sx*hl*.25,p[1]-hl*.45,p[2]+dz*hl*.12+sz*hl*.25],[p[0]+dx*hl*.3+sx*hl*.35,p[1]-hl,p[2]+dz*hl*.3+sz*hl*.35],hl*.32,cc,mul(cc,1.14),2,.5,.45)}
   /* its midrib catches the light, near by */
   if(e<.6){const mc=lit(lighter(leaf),[dx*.4,.9,dz*.4],sv,pm[1],1.05);S(3,up(c,l*.02),up(pm,l*.035),up(pe,l*.02),.03+l*.012,mc,mul(mc,1.1),1,.5)}}}
 /* old fronds, dead and brown, hang down under the head */
 if(B.dead)for(let i=0;i<2;i++){const a=a0+i*2.9+.6,dx=Math.cos(a),dz=Math.sin(a),l=L*q(.6,.85),dc=lit([.34,.27,.17],norm([dx*.5,.1,dz*.5]),sv*.8,c[1]-l*.5,q(.9,1.05));
  S(1,up(c,-L*.04),[c[0]+dx*l*.22,c[1]-l*.42,c[2]+dz*l*.22],[c[0]+dx*l*.25,c[1]-l*.95,c[2]+dz*l*.25],l*(B.fan?.2:.12),dc,mul(dc,1.12),2,.6)}}

/* BAMBOO: a clump of tall culms that lean a little apart and nod at their tips, and its leaf in sprays that hang from their upper half */
function bamboo(x,y,z,h,f,sv,den){const d=f.def,leaf=one(f.leaf),n=8+Math.floor(R()*5),r0=h*.1,a0=R()*TAU,sh=sv*(1-.3*den),cul=[];
 for(let i=0;i<n;i++){const a=a0+i*2.4+q(-.3,.3),o=r0*Math.sqrt((i+.5)/n),hh=h*q(.72,1.03),ln=hh*(o/r0*.1+q(.03,.08));
  const b=[x+Math.cos(a)*o,y-.2,z+Math.sin(a)*o],t=[b[0]+Math.cos(a)*ln,y+hh,b[2]+Math.sin(a)*ln],m=[b[0]+Math.cos(a)*ln*.25,y+hh*.52,b[2]+Math.sin(a)*ln*.25];
  /* a culm is a greyer, deeper green than its leaf (the kind's own trunk colour alone stood yellow-green in a grove) */
  const c=lit(mix3(d.trunk,[.17,.25,.15],.55),norm([Math.cos(a)*.5+SUNH[0]*.4,.25,Math.sin(a)*.5+SUNH[2]*.4]),sh,m[1],q(.68,.95));
  S(i<3?0:1,b,m,t,.07+hh*.007,c,mul(c,1.25),1,.3);
  /* the tip nods over */
  const tp=[t[0]+Math.cos(a)*hh*.06,t[1]-hh*.02,t[2]+Math.sin(a)*hh*.06];S(2,at(m,t,.7),t,tp,.04+hh*.004,c,mul(c,1.2),1,.4);cul.push({b,m,t,a,hh})}
 /* the leaf: on each culm's upper half, sprays: a fine branch out from the culm, and narrow leaves that fan out and hang from it in a hand
    (as masses, with a heart each, a clump of bamboo read as broccoli on sticks) */
 const lf=vary(leaf,.1);
 for(const cu of cul){const ns=4+(R()<.3?1:0);
  for(let k=0;k<ns;k++){const tt=lerp(.45,.92,(k+q(.1,.9))/ns),p=along(cu.b,cu.m,cu.t,tt),a=cu.a+q(-1.3,1.3),bl=h*q(.05,.085)*(1.2-.4*tt),dx=Math.cos(a),dz=Math.sin(a);
   const e=[p[0]+dx*bl,p[1]+bl*q(.05,.3),p[2]+dz*bl],bc=lit(d.trunk,[dx*.5,.5,dz*.5],sv,p[1],.8),shd=sh*lerp(.65,1,tt);
   if(k%2)S(2,p,[(p[0]+e[0])/2,(p[1]+e[1])/2+bl*.08,(p[2]+e[2])/2],e,.03+h*.002,bc,mul(bc,1.2),1,.5);
   for(let j=0;j<3;j++){const s0=at(p,e,lerp(.4,1,j/2)),la=a+q(-.9,.9),ll=h*q(.055,.08),hang=q(.35,.9),ldx=Math.cos(la),ldz=Math.sin(la);
    const n=norm([ldx*.6,.55-hang*.4,ldz*.6]),c=lit(vary(lf,.1),n,shd*(j%2?.8:1),s0[1],q(.85,1.15));
    S(j===2?.5:1,s0,[s0[0]+ldx*ll*.5,s0[1]-ll*hang*.3,s0[2]+ldz*ll*.5],[s0[0]+ldx*ll*.85,s0[1]-ll*hang,s0[2]+ldz*ll*.85],ll*.3,c,vary(mul(c,1.15),.12),2,.4,.5)}}
  if(W.snow&&R()<.5)snowOn(along(cu.b,cu.m,cu.t,q(.6,.85)),h*.026,h*.015,sv)}}

/* a stem of a cactus from its rounded tip t, down through m, into p (in the ground or in the stem it grows from): its shaded body, the side
   the sun is on, and near by the ribs that run down it. The flat brush is round where it starts and runs dry where it ends */
function pillar(t,m,p,w,col,sv,rk,ribs=2){const dk=lit(col,[-SUNH[0]*.7,.15,-SUNH[2]*.7],sv,m[1],.92),lt=lit(mul(col,1.18),[SUNH[0]*.9,.35,SUNH[2]*.9],sv,m[1],1.04),o=[SUNH[0]*w*.2,0,SUNH[2]*w*.2];
 S(rk,t,m,p,w,dk,mul(dk,1.12),0,.2);
 S(rk<.4?1:rk,add(up(t,-w*.15),o),add(m,o),add(p,o),w*.45,lt,mix3(lt,dk,.2),0,.35);
 const sx=-SUNH[2]*w,sz=SUNH[0]*w,rc=mul(dk,.82);
 for(let k=0;k<ribs;k++){const g=(k/(Math.max(ribs,2)-1)-.5)*.5,oo=[sx*g+o[0]*.5,0,sz*g+o[2]*.5];S(3,add(up(t,-w*.3),oo),add(m,oo),add(p,oo),w*.07,rc,mul(rc,1.1),0,.5)}}
/* A CACTUS: a column with arms that leave it and turn up, a short trunk that branches, or stems from one foot */
function cactus(x,y,z,h,f,sv,B){const d=f.def,col=d.trunk,w=h*B.w*q(.88,1.1)+.12,a0=R()*TAU;
 if(B.stems){/* an organ pipe, a senita: stems from one foot that lean out a little and turn up, the middle ones tallest */
  const n=B.stems-2+Math.floor(R()*5),Rs=h*B.spread;
  for(let k=0;k<n;k++){const a=a0+k*2.4+q(-.3,.3),u=Math.sqrt((k+.5)/n),r=Rs*u*q(.75,1.15),hh=h*q(.65,1)*(1-.3*u*u),dx=Math.cos(a),dz=Math.sin(a);
   const T=[x+dx*r,y+hh,z+dz*r],C=[x+dx*r*.95,y+h*.08,z+dz*r*.95],P=[x+dx*w*.4,y-.3,z+dz*w*.4],ww=w*q(.85,1.1);
   pillar(T,elbow(T,C,P),P,ww,vary(col,.08),sv,k<3?0:.5);
   if(B.shaggy){const gc=lit([.45,.44,.38],[SUNH[0]*.5,.6,SUNH[2]*.5],sv,T[1],1.02);S(1,up(T,ww*.1),up(T,-hh*.1),up(T,-hh*.22),ww*1.15,gc,mul(gc,1.12),1,.75)}}
  return}
 if(B.trunk){/* a short trunk, and branches that leave it and climb, the inner ones tallest: a cardon's few and thick, a candelabra tree's
    many from the top of its trunk, in a round crown */
  const tk=[x,y+h*B.trunk,z],cb=B.crown?h*B.crown:w*2.2,n=B.branch-2+Math.floor(R()*4),tc=B.crown?mix3(col,[.32,.3,.24],.45):col;
  pillar(up(tk,w*.4),at([x,y-.3,z],tk,.5),[x,y-.3,z],w*(B.crown?1.6:1.15),tc,sv,0,2);
  for(let k=0;k<n;k++){const a=a0+k*2.4+q(-.3,.3),u=Math.sqrt((k+.5)/n),r=cb*u*q(.8,1.15),dx=Math.cos(a),dz=Math.sin(a),y0=B.crown?tk[1]:y+h*q(.1,.3);
   const T=[x+dx*r,y+h*(1-.3*u*u)*q(.85,1),z+dz*r],C=[x+dx*r,y0+w*.3,z+dz*r],P=[x+dx*w*.3,y0,z+dz*w*.3];
   pillar(T,elbow(T,C,P),P,w*q(.75,.95),vary(col,.08),sv,k<4?.5:1,B.crown?0:2)}
  return}
 /* a saguaro: one column, and in an old one arms that leave it at a third to a half of its height, go out a little and turn up */
 pillar([x,y+h,z],[x,y+h*.5,z],[x,y-.3,z],w,col,sv,0,2);
 const na=h>5.5?Math.floor(R()*(h>8?5:3.2)):0;
 for(let i=0;i<na;i++){const a=a0+i*2.4+q(-.4,.4),dx=Math.cos(a),dz=Math.sin(a),y0=y+h*q(.3,.55),r=w*q(1.3,2.1),y1=Math.min(y+h*q(.78,.95),y0+h*q(.22,.45));
  const T=[x+dx*r,y1,z+dz*r],C=[x+dx*r*1.04,y0-w*.4,z+dz*r*1.04],P=[x+dx*w*.15,y0,z+dz*w*.15];pillar(T,elbow(T,C,P),P,w*.78,col,sv,.5,1)}}

/* A COLUMN: a cypress's dark flame, a juniper's ragged spire, a boojum's tapering stem bristling with short twigs */
function column(x,y,z,h,f,sv,den,B){const d=f.def,leaf=one(f.leaf),a0=R()*TAU,la=R()*TAU,lx=Math.cos(la)*h*q(0,.025),lz=Math.sin(la)*h*q(0,.025),sh=sv*(1-.3*den);
 if(B.sort==='boojum'){const w=h*d.w*1.5+.1,ln=h*q(.03,.1),b=[x,y-.3,z],t=[x+Math.cos(la)*ln,y+h,z+Math.sin(la)*ln],m=[x+Math.cos(la)*ln*.2,y+h*.5,z+Math.sin(la)*ln*.2];
  /* the stem: broad at its foot, narrowing to a point that often bends over */
  const bc=lit(d.trunk,[-SUNH[0]*.35,.5,-SUNH[2]*.35],sv,m[1]),bl=lit(mul(d.trunk,1.12),[SUNH[0]*.8,.4,SUNH[2]*.8],sv,m[1],1.04),bo=[SUNH[0]*w*.25,0,SUNH[2]*w*.25];
  S(0,b,m,t,w,bc,mul(bc,1.1),1,.3);S(1,add(b,bo),add(m,mul(bo,.8)),add(at(m,t,.8),mul(bo,.4)),w*.45,bl,mix3(bl,bc,.25),1,.45);
  const bt=[t[0]+Math.cos(la)*h*.08,t[1]-h*.03,t[2]+Math.sin(la)*h*.08];if(R()<.6)S(1,at(m,t,.75),t,bt,w*.12,lit(d.trunk,[0,.5,0],sv,t[1]),lit(d.trunk,SUNH,sv,t[1]),1,.4);
  /* the short twigs it is covered with, in leaf after rain */
  const n=28+Math.floor(R()*8);
  for(let i=0;i<n;i++){const tt=lerp(.12,.95,(i+R())/n),p=along(b,m,t,tt),a=a0+i*2.4,ww=w*(1-.85*tt)*.5,l=h*q(.05,.09)*(1-.4*tt),e=[p[0]+Math.cos(a)*(ww+l),p[1]+l*q(.1,.5),p[2]+Math.sin(a)*(ww+l)];
   const c=lit(leaf,[Math.cos(a)*.7,.4,Math.sin(a)*.7],sh,p[1],q(.85,1.15));S(i%3?i%3:3,[p[0]+Math.cos(a)*ww*.5,p[1],p[2]+Math.sin(a)*ww*.5],at(p,e,.6),e,.08+h*.006,c,mul(c,1.2),1,.5,.3)}
  return}
 const r=h*d.w*q(.9,1.15)*(B.sort==='juniper'?1:1.05);
 wood(0,[x,y-.3,z],[x,y+h*.04,z],[x,y+h*.1,z],h*.02+.1,d.trunk,sv);
 /* the body: one dark flame, broad at its foot and pointed at the top, and the side the sun is on */
 const dk=lit(leaf,[-SUNH[0]*.8,.3,-SUNH[2]*.8],sh*.6,y+h*.5,.9),lt=lit(leaf,[SUNH[0]*.8,.45,SUNH[2]*.8],sh,y+h*.6,1.08),so=[SUNH[0]*r*.5,0,SUNH[2]*r*.5];
 S(0,[x,y+h*.04,z],[x+lx*.4,y+h*.5,z+lz*.4],[x+lx,y+h,z+lz],r*2.1,vary(dk,.12),vary(mul(dk,1.2),.15),1,.3);
 S(.5,add([x,y+h*.08,z],so),add([x+lx*.4,y+h*.48,z+lz*.4],mul(so,.9)),add([x+lx,y+h*.93,z+lz],mul(so,.25)),r*.95,lt,mul(lt,1.15),1,.45,.2);
 /* then up it, its masses: a cypress's upright flames, a juniper's ragged tufts */
 const m=B.sort==='juniper'?7:11;
 for(let k=0;k<m;k++){const tt=(k+q(.2,.8))/m,yy=y+h*lerp(.08,.9,tt),rw=r*Math.max(.15,1-.9*tt*tt),a=a0+k*2.3,dx=Math.cos(a),dz=Math.sin(a),p=[x+lx*tt+dx*rw*.55,yy,z+lz*tt+dz*rw*.55];
  const ne=norm([dx,.35,dz]),f2=dx*SUNH[0]+dz*SUNH[2],col=lit(vary(f2>.2?lighter(leaf):leaf,.1),ne,sh*(.75+.25*tt),yy,f2>.2?q(1.05,1.25):q(.8,1.05));
  if(B.sort==='juniper'){needles(1);lump(p,rw*.6,h*.06,ne,vary(leaf,.1),sh,{core:1,dabs:3,lights:1,droop:0,fine:1},null,false);needles(0)}
  /* a cypress's flames: upright touches that break its outline, lighter where they face the sun */
  else S(k%3?1:2,up(p,-h*.07),[p[0]+dx*rw*.12,yy,p[2]+dz*rw*.12],up(p,h*.08),rw*.7,col,vary(mul(col,1.15),.15),2,.4,.2)}
 for(let i=0;i<3;i++){const tt=q(.15,.8),rw=r*(1-.9*tt*tt),p=[x+lx*tt+SUNH[0]*rw*.75,y+h*tt,z+lz*tt+SUNH[2]*rw*.75],c=lit(lighter(leaf),[SUNH[0],.5,SUNH[2]],sh,p[1],q(1,1.1));
  S(3,up(p,-h*.04),p,up(p,h*.05),rw*.4,c,mul(c,1.1),2,.45,.2)}
 if(W.snow)snowOn([x+lx,y+h*.82,z+lz],r*.5,h*.04,sv)}

/* WANDS: an ocotillo's long canes from one foot, spreading as they rise, in leaf after rain, red at their tips in spring */
function wands(x,y,z,h,f,sv){const d=f.def,leaf=one(f.leaf),bloom=one(f.bloom),n=10+Math.floor(R()*7),a0=R()*TAU,sp0=h*d.w*.9;
 for(let i=0;i<n;i++){const a=a0+i*2.4+q(-.3,.3),u=Math.sqrt((i+.5)/n),sp=sp0*u*q(.8,1.15),hh=h*q(.72,1.02)*(1-.18*u),dx=Math.cos(a),dz=Math.sin(a);
  const b=[x+dx*.12,y-.1,z+dz*.12],e=[x+dx*sp,y+hh,z+dz*sp],m=[x+dx*sp*.4,y+hh*.52,z+dz*sp*.4],c=lit(d.trunk,[dx*.5,.5,dz*.5],sv,m[1],q(.85,1.18));
  S(i<4?0:1,b,m,e,.05+h*.011,c,mul(c,1.25),1,.4);
  if(leaf){const lc=lit(vary(leaf,.12),[dx*.6+SUNH[0]*.3,.5,dz*.6+SUNH[2]*.3],sv,e[1],q(.9,1.15));S(i%2?1:2,along(b,m,e,.3),along(b,m,e,.62),along(b,m,e,.95),.12+h*.012,lc,mul(lc,1.2),1,.75,.4)}
  if(bloom){const bc=lit(bloom,[dx*.4,.8,dz*.4],sv,e[1],1.05),p=along(b,m,e,.94);S(.7,p,[e[0]+dx*h*.01,e[1]+h*.025,e[2]+dz*h*.01],[e[0]+dx*h*.025,e[1]+h*.06,e[2]+dz*h*.025],.1+h*.014,bc,mul(bc,1.15),2,.3,.3,.3)}}}

/* A SHRUB: masses of leaf on the skin of a dome (a cushion's lie low and wide), on stems that show where it is open; bare in winter, its stems
   and twigs; its bloom on the leaf, in round heads, or on spikes over it */
function bush(x,y,z,h,f,sv,den,B){const d=f.def,leaf=one(f.leaf),bloom=one(f.bloom),bare=!leaf,a0=R()*TAU,sh=sv*(1-.3*den);
 let R0=h*d.w*.5*B.spread*q(.85,1.15),yb=y,hh=h*(d.tall?1:.92);
 if(B.stilts){const bk=lit(d.trunk,[0,.3,0],sv*.7,y+.5),n=4+Math.floor(R()*3);
  for(let i=0;i<n;i++){const a=a0+i*TAU/n+q(-.4,.4),o=R0*q(.65,1.1),y0=y+h*q(.25,.38),s=[x+Math.cos(a)*R0*.1,y0,z+Math.sin(a)*R0*.1],e=[x+Math.cos(a)*o,y-.4,z+Math.sin(a)*o];
   S(i<2?0:1,s,[lerp(s[0],e[0],.7),y0-h*.02,lerp(s[2],e[2],.7)],e,.05+h*.012,bk,mul(bk,1.3),1,.4)}yb=y+h*.28;hh=h*.72}
 /* the masses: one on top, a ring of them that sit on the ground round it, and between the two, in a taller one, a few more; they overlap,
    so that the shrub is one body standing on the ground */
 const N=B.lumps+(R()<.5?1:0),op=B.open,nl=op?N-1:Math.max(1,Math.round((N-1)*.65)),L=[];
 for(let i=0;i<N;i++){const lo=i>0&&i<=nl,a=lo?a0+i*TAU/nl+q(-.35,.35):a0+i*2.4,rc=R0*B.lump*q(.85,1.15)*(i||op?1:1.2),ry=clamp(rc*B.flat,hh*(op?.12:.32),hh*.5);
  /* an open one carries its leaf high and wide, on stems that show under it */
  const s=i===0?q(.85,1):op?q(.5,.95):lo?0:q(.35,.6),kk=i===0?q(0,.2):lo?q(.7,1):q(.4,.75),o=Math.max(R0-rc*(op?.6:.85),0)*kk,y0=yb+ry*.8+hh*B.lift,y1=Math.max(y0,yb+hh-ry*.95);
  const c=[x+Math.cos(a)*o,lerp(y0,y1,s),z+Math.sin(a)*o];L.push({c,rc,ry,a,lo:lo&&!op,ne:norm([Math.cos(a)*kk,s*1.3-.15,Math.sin(a)*kk]),s})}
 /* stems: an open shrub shows them, and so does any in winter */
 const ns=bare||op?Math.max(B.stems,N):B.stems;
 for(let j=0;j<ns;j++){const l=L[j%N],ja=l.a+(j>=N?q(-.6,.6):0),bs=[x+Math.cos(ja)*R0*.07,y-.1,z+Math.sin(ja)*R0*.07],e=up(l.c,-l.ry*.1);
  const m=[lerp(bs[0],e[0],.5-.2*B.arch),lerp(bs[1],e[1],.5+.25*B.arch),lerp(bs[2],e[2],.5-.2*B.arch)];wood(bare||op||B.lift?(j<2?0:1):2.5,bs,m,e,.025+h*.016,d.trunk,sv)}
 /* a broom: green rods from one foot that fan out, yellow along their upper half in bloom */
 if(B.rods){const n=B.rods-2+Math.floor(R()*5);
  for(let i=0;i<n;i++){const a=a0+i*2.4+q(-.3,.3),sp=R0*q(.45,1.1),h2=hh*q(.7,1.05),dx=Math.cos(a),dz=Math.sin(a),b=[x+dx*.05,y-.1,z+dz*.05],e=[x+dx*sp,y+h2,z+dz*sp],m=[x+dx*sp*.4,y+h2*.55,z+dz*sp*.4];
   const c=lit(vary(leaf||d.trunk,.12),norm([dx*.6,.5,dz*.6]),sh,m[1],q(.85,1.15));S(i<3?0:1,b,m,e,.035+h*.014,c,mul(c,1.2),1,.45,.3);
   if(bloom&&i%3){const bc=lit(vary(bloom,.12),[dx*.5,.8,dz*.5],sv,e[1],1.05);S(.7,along(b,m,e,.5),along(b,m,e,.75),along(b,m,e,.97),.08+h*.035,bc,mul(bc,1.12),2,.4,.3,.25)}}}
 /* a rose, a kerria, a bush clover: long canes that rise out of it and bow over to their tips, in leaf, their bloom along them */
 for(let i=0;i<B.canes;i++){const a=a0+i*2.4+q(-.3,.3),o=R0*q(.8,1.2),top=hh*q(.7,.98),dx=Math.cos(a),dz=Math.sin(a),b=[x+dx*R0*.15,yb+(bare?0:hh*.3),z+dz*R0*.15],e=[x+dx*o,yb+top*q(.4,.7),z+dz*o],m=[x+dx*o*.58,yb+top*.95,z+dz*o*.58];
  const c=lit(bare?mul(d.trunk,1.3):vary(leaf,.14),norm([dx*.6,.6,dz*.6]),sh,m[1],q(.85,1.08));S(1,b,m,e,(bare?.03:.06)+h*(bare?.012:.06),c,vary(mul(c,1.15),.12),1,.5,.35);
  if(bloom&&i%3){const bc=lit(vary(bloom,.1),[dx*.5,.8,dz*.5],sv,m[1],1.05);S(.7,along(b,m,e,.45),along(b,m,e,.65),along(b,m,e,.95),.05+h*.04,bc,mul(bc,1.1),1,.6,.3,.2)}}
 const lf=leaf&&vary(leaf,.14),lb={core:0,dabs:B.dabs,lights:B.lights,droop:B.droop,fine:B.fine};
 /* what stands in the dark between the low masses, so that no light shows through at the foot */
 if(leaf&&B.core&&!B.rods&&!op&&!B.lift&&!B.stilts){/* not as dark as it was (.55 of the light, .88 of the tone: the shaded side of a sagebrush or a mountain pine stood black), and round at its foot, not cut square */
  const dk=lit(lf,[-SUNH[0]*.4,.2,-SUNH[2]*.4],sh*.72,yb+hh*.3,.96);S(.5,[x,yb+hh*.8,z],[x,yb+hh*.3,z],[x,yb-hh*.25,z],R0*1.3,dk,mul(dk,1.1),2,.1,.15)}
 if(B.needle)needles(1);
 if(!B.rods)for(const l of L){const shd=sh*(.75+.25*l.s);
  if(bare){twigs(1,l.c,l.rc*1.1,d.trunk,sv,4);if(bloom)lump(l.c,l.rc*.8,l.ry*.8,l.ne,bloom,shd,{core:0,dabs:3,lights:0,droop:0,fine:0},null,false)}
  else{const alb=vary(lf,.08);
   /* the mass blocked in with the flat brush, round at its top and broken at its foot (the low ones lean in to the foot of the shrub), in the tone of the side of the shrub it is on (wider than it is high, a pointed one turns into spikes) */
   if(B.core){const sun=l.ne[0]*SUN[0]+l.ne[1]*SUN[1]+l.ne[2]*SUN[2],dk=mix3(lit(alb,norm([l.ne[0]*.4-SUNH[0]*.6,.25,l.ne[2]*.4-SUNH[2]*.6]),shd*.5,l.c[1],.95),lit(alb,l.ne,shd,l.c[1],.9),.45+.45*clamp(sun,0,1)),ta=l.lo?l.a:R()*TAU,tl=l.rc*(l.lo?q(.3,.5):q(.1,.35)),tx=Math.cos(ta)*tl,tz=Math.sin(ta)*tl;
    S(.5,[l.c[0]+tx,l.c[1]+l.ry,l.c[2]+tz],l.c,[l.c[0]-tx,l.c[1]-l.ry*(B.lift?1:1.15),l.c[2]-tz],l.rc*2,vary(mul(dk,1.1),.12),dk,0,B.stilts||B.lift?.5:.2,.25);
    /* and the light on its upper side, which stays far off too: without it a far shrub is a bare disc */
    const n=norm([l.ne[0]*.6+SUNH[0]*.5,.55,l.ne[2]*.6+SUNH[2]*.5]),lc=lit(lighter(alb),n,shd,l.c[1],q(.92,1.05)),r=l.rc*q(.55,.7),p=[l.c[0]+n[0]*l.rc*.45,l.c[1]+l.ry*.42,l.c[2]+n[2]*l.rc*.45],ga=R()*TAU,gx=Math.cos(ga)*r*.6,gz=Math.sin(ga)*r*.6;
    S(.5,[p[0]-gx,p[1]-r*.35,p[2]-gz],up(p,r*.2),[p[0]+gx,p[1]+r*.45,p[2]+gz],r*1.15,lc,vary(mul(lc,1.12),.14),0,.5,.35)}
   lump(l.c,l.rc,l.ry,l.ne,alb,shd,lb,B.heads||B.spikes||d.lush?null:bloom,d.silver)}
  if(bloom&&!bare){const bl=d.lush&&!B.heads&&!B.spikes;
   /* a shrub covered in flowers: a second mass of them over the leaf */
   if(bl)lump([l.c[0]+l.ne[0]*l.rc*.2,l.c[1]+l.ry*.15,l.c[2]+l.ne[2]*l.rc*.2],l.rc*.82,l.ry*.8,l.ne,bloom,shd,{core:0,dabs:3,lights:0,droop:0,fine:0},null,false);
   /* flowers in round heads, a hydrangea's */
   if(B.heads)for(let k=0;k<4;k++){const u=norm([l.ne[0]+q(-.6,.6),l.ne[1]+q(0,.8),l.ne[2]+q(-.6,.6)]),p=[l.c[0]+u[0]*l.rc*.7,l.c[1]+u[1]*l.ry*.75,l.c[2]+u[2]*l.rc*.7],r=l.rc*q(.32,.42);
    const c=lit(vary(bloom,.1),norm(add(u,[0,.5,0])),shd,p[1],q(.95,1.1));S(.7,up(p,-r*.4),p,up(p,r*.4),r*1.5,c,mul(c,1.1),3,.35,.2,.15)}
   /* flowers on spikes that stand over the leaf */
   if(B.spikes&&l.s>.2){const p=[l.c[0],l.c[1]+l.ry*.6,l.c[2]],sl=hh*q(.25,.4),c=lit(bloom,[SUNH[0]*.4,.8,SUNH[2]*.4],sv,p[1]+sl*.5,1.02);
    S(.7,p,up(p,sl*.55),[p[0]+q(-.05,.05)*sl,p[1]+sl,p[2]+q(-.05,.05)*sl],.08+sl*.12,c,mul(c,1.15),2,.4,.2,.2)}}}
 if(B.needle)needles(0);
 /* a mountain pine, a juniper: needled shoots that turn up out of it all round, and make its outline ragged */
 for(let i=0;i<B.shoots;i++){const a=a0+i*2.4,u=(i+.5)/B.shoots,r=R0*Math.sqrt(1-u*u)*q(.75,.95),dx=Math.cos(a),dz=Math.sin(a),p=[x+dx*r,yb+hh*(.15+.75*u),z+dz*r],l=hh*q(.2,.3),n=norm([dx*(1-u),.4+u*.6,dz*(1-u)]);
  const c=lit(lighter(vary(lf,.14)),n,sh,p[1],q(1,1.25));S(i%2?1:2,[p[0]-dx*l*.2,p[1]-l*.35,p[2]-dz*l*.2],[p[0]+dx*l*.1,p[1],p[2]+dz*l*.1],[p[0]+dx*l*.18,p[1]+l*.7,p[2]+dz*l*.18],l*.36,c,vary(mul(c,1.15),.1),2,.4,.25)}
 /* snow lies on it in caps, the top one of which stays far off */
 if(W.snow&&(bare||d.leaf.all))for(const l of L){if(l.lo)continue;if(bare){snowOn(l.c,l.rc,l.ry,sv);continue}
  const sn=lit([.92,.92,.97],[SUNH[0]*.3,.9,SUNH[2]*.3],sv,l.c[1]),a=R()*TAU,r=l.rc*q(.6,.8),dx=Math.cos(a)*r,dz=Math.sin(a)*r,p=up(l.c,l.ry*.8);
  S(l===L[0]?.5:1,[p[0]-dx,p[1]-l.ry*.15,p[2]-dz],up(p,l.ry*.25),[p[0]+dx,p[1]-l.ry*.2,p[2]+dz],l.ry*.75,sn,mul(sn,1.06),0,.5)}}

/* THE CACTI THAT GROW AS SHRUBS */
/* a prickly pear: flat round pads, each growing from the top edge of one below, lit one by one by the way each faces */
function pads(x,y,z,h,f,sv){const d=f.def,leaf=one(f.leaf),bloom=one(f.bloom),pw=h*q(.3,.36)+.04;let cnt=0;
 const grow=(p,a,tilt,dep)=>{if(cnt>=18)return;cnt++;const l=pw*q(.85,1.15)*(dep?1:1.1),dir=[Math.cos(a)*Math.sin(tilt),Math.cos(tilt),Math.sin(a)*Math.sin(tilt)],c=add(p,mul(dir,l*.5)),tp=add(p,mul(dir,l));
  const fa=a+q(-1.6,1.6),n=norm([Math.cos(fa)*.9,q(-.1,.5),Math.sin(fa)*.9]),col=lit(vary(leaf,.12),n,sv,c[1],q(.85,1.12)),dk=dep<1;
  S(dk?0:dep<2?.5:1,p,c,tp,l*.78,col,vary(mul(col,1.1),.1),3,.3);
  /* the light along the edge of a pad that faces the sun, near by */
  if(n[0]*SUNH[0]+n[2]*SUNH[2]>.2){const lc=lit(lighter(leaf),n,sv,tp[1],1.08);S(3,at(p,tp,.55),at(p,tp,.78),at(p,tp,.97),l*.25,lc,mul(lc,1.08),3,.4)}
  if(bloom&&dep>=1&&R()<.6){const bc=lit(bloom,[0,1,0],sv,tp[1],1.05);S(.7,up(tp,-l*.06),tp,up(tp,l*.1),l*.24,bc,mul(bc,1.12),3,.3,.2,.25)}
  if(dep<2){const k=R()<.5?1:2;for(let i=0;i<k;i++)grow(at(p,tp,.9),a+q(-.7,.7),clamp(tilt*.7+(k>1?(i?.45:-.45):0)+q(-.3,.3),-1.1,1.1),dep+1)}};
 /* it sprawls: a few chains of pads, side by side from the ground up */
 const a0=R()*TAU,n=4+Math.floor(R()*2);for(let i=0;i<n;i++){const a=a0+i*2.4,r=i?h*d.w*q(.14,.3):0;grow([x+Math.cos(a)*r,y-.05,z+Math.sin(a)*r],a,i?q(.15,.6):q(-.2,.2),0)}}
/* a teddy bear cholla: a dark trunk of old joints, and at its top a cluster of short pale joints, so densely spined that the light shines
   through them */
function cholla(x,y,z,h,f,sv){const d=f.def,leaf=one(f.leaf),la=R()*TAU,lx=Math.cos(la)*h*.06,lz=Math.sin(la)*h*.06,top=[x+lx,y+h*.5,z+lz];
 const tk=lit([.13,.1,.07],[-SUNH[0]*.5,.3,-SUNH[2]*.5],sv,y+h*.3);S(0,[x,y-.1,z],[x+lx*.4,y+h*.28,z+lz*.4],top,.08+h*.09,tk,mul(tk,1.2),1,.45);
 const n=14+Math.floor(R()*5),a0=R()*TAU;
 for(let i=0;i<n;i++){const a=a0+i*2.4,u=Math.sqrt((i+.5)/n),dx=Math.cos(a),dz=Math.sin(a),p=[top[0]+dx*h*.09*u,top[1]+h*lerp(.2,-.16,u)+h*q(-.04,.04),top[2]+dz*h*.09*u],l=h*q(.2,.3);
  const e=[p[0]+dx*l*(.3+u*.6),p[1]+l*(1-u*.5),p[2]+dz*l*(.3+u*.6)],c=lit(vary(leaf,.1),norm([dx*.7,.5,dz*.7]),sv,e[1],q(.9,1.15));
  S(i<4?.5:1,e,at(p,e,.5),p,h*.13,c,mul(c,1.12),0,.6,.85,.15)}}
/* a barrel cactus: one ribbed barrel, leaning a little, crowned with flowers in summer */
function barrel(x,y,z,h,f,sv){const d=f.def,leaf=one(f.leaf),bloom=one(f.bloom),w=h*d.w*q(1,1.2)+.08,la=R()*TAU,lx=Math.cos(la)*h*.07,lz=Math.sin(la)*h*.07,t=[x+lx,y+h,z+lz],m=[x+lx*.4,y+h*.45,z+lz*.4],b=[x,y-h*.1,z];
 const dk=lit(leaf,[-SUNH[0]*.5,.3,-SUNH[2]*.5],sv,m[1],.92),lt=lit(mul(leaf,1.12),[SUNH[0]*.9,.4,SUNH[2]*.9],sv,m[1],1.04),o=[SUNH[0]*w*.22,0,SUNH[2]*w*.22],sx=-SUNH[2]*w,sz=SUNH[0]*w;
 S(0,t,m,b,w,dk,mul(dk,1.1),3,.2);S(1,add(up(t,-h*.08),o),add(m,o),add(up(b,h*.12),o),w*.62,lt,mix3(lt,dk,.25),3,.3);
 /* its ribs bow out with it from the crown to the foot, red-brown with hooked spines */
 for(let k=0;k<5;k++){const g=(k/4-.5)*.8,rc=lit(k%2?mix3(leaf,[.5,.26,.15],.55):mul(leaf,.6),norm([SUNH[0]*.6+sx*g/w,.4,SUNH[2]*.6+sz*g/w]),sv,m[1],k%2?1:.8),O=u=>[sx*g*u+o[0]*1.35,0,sz*g*u+o[2]*1.35];
  S(k%2?1:2,add(up(t,-h*.04),O(.35)),add(m,O(1.15)),add(up(b,h*.08),O(.6)),w*.075,rc,mul(rc,1.1),1,.45)}
 if(bloom)for(let i=0;i<5;i++){const a=i*TAU/5+la,p=[t[0]+Math.cos(a)*w*.22,t[1]-h*.05,t[2]+Math.sin(a)*w*.22],c=lit(vary(bloom,.15),[Math.cos(a)*.4,.8,Math.sin(a)*.4],sv,p[1],1.05);S(.7,p,up(p,w*.09),up(p,w*.2),w*.2,c,mul(c,1.1),2,.3,.2,.25)}}

/* paint a plant without a crown on a trunk at (x, y, z), h high, with the hand of trees.js. Gives false where this file does not paint that
   kind (what grows under water) */
export function plant(brush,rnd,x,y,z,h,f,sv,den){if(W.under)return false;const B=build(f.def);if(!B)return false;R=rnd;
 const k=B.kind,sw=k==='palm'?h*(B.low?.02:.012):k==='bamboo'?h*.014:k==='cactus'||B.cact?0:k==='column'?h*.008:k==='wands'?h*.014:h*.02;
 /* a shrub in leaf has its marks in flecks, as a tree's crown has: smaller sprays (not one of needles, nor a cactus) */
 hand(brush,rnd,x,y,z,h,sw,0,k==='shrub'&&!B.needle&&!B.cact?.2:0);
 if(k==='palm')palm(x,y,z,h,f,sv,den,B);else if(k==='bamboo')bamboo(x,y,z,h,f,sv,den);else if(k==='cactus')cactus(x,y,z,h,f,sv,B);
 else if(k==='column')column(x,y,z,h,f,sv,den,B);else if(k==='wands')wands(x,y,z,h,f,sv);
 else if(B.cact==='pads')pads(x,y,z,h,f,sv);else if(B.cact==='cholla')cholla(x,y,z,h,f,sv);else if(B.cact==='barrel')barrel(x,y,z,h,f,sv);
 else bush(x,y,z,h,f,sv,den,B);
 return true}
