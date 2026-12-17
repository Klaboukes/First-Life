// Trees with a crown: how each is built and how it is painted. Broadleaf trees and birches, pines, spruces and firs, the umbrella
// thorns of the savanna and the baobab.
// A tree stands on a frame of its genus: how its trunk divides (a leader that goes on up through the crown, or a fork into limbs, or
// several stems from the foot), where its crown carries its mass (a dome, an egg, a cone, a vase, a flat lid, level tiers), and how its
// boughs and its leaf hang. The paint follows that, as a painter blocks a tree in: the trunk and the limbs that hold the crown, then the
// crown as a few masses of leaf on them, each with its dark heart, its shaded and its sunlit side, all lit as one body by where the sun is.
// Bare in winter, the limbs and the twigs at their ends are the tree. Every point sways by its height in the tree, so what joins moves
// together. flora.js lends the brush (each stroke gets a rank there: the trunk first, what is hidden in a crown last).
import {TAU,lerp,mul,mix3,clamp} from '../world/world.js';
import {W,lit,SUN,SUNH,add,norm} from '../paint/paint.js';
import {leafage} from '../paint/brush.js';

/* THE FRAMES. In shares of the tree's height h; the crown's half-width is h times the kind's own w (nature.js) times cw.
   stems: how many stems rise from the foot; clear: where the trunk divides (or the first bough leaves the leader); lead: a leader runs on
   up through the crown and the boughs leave it in turn; limbs: how many main limbs the trunk divides into; rise: how steeply they climb
   (radians over level); deep: how far down from the top the crown reaches; shape: its outline (SHAPE); lumps: how many masses of leaf
   it is made of, lump: how large one is (of the crown's half-width), flat: how high (of its width); dabs, lights: touches of the brush on
   a mass and of the sun on it; body: one dark heart for the whole crown, so that it reads as one mass (none in an open crown); airy: the
   crown is open, its limbs show through it; droop: the leaf hangs in curtains; gnarl: crooked limbs; flare: the foot of the trunk spreads;
   tw: how thick the trunk is; lean: how far it may lean; tiers: level layers of leaf (shape tiers); bark: 'birch' white with dark marks */
const BASE={stems:1,clear:.3,lead:0,limbs:3,rise:.85,deep:.68,shape:'dome',cw:1,lumps:5,lump:.55,flat:.82,dabs:5,lights:2,body:1,airy:0,droop:0,
 gnarl:0,flare:0,tw:1,lean:.04,tiers:0,bark:''};
const BROAD={
 oak:{clear:.3,limbs:4,rise:.5,deep:.68,cw:1.12,lumps:7,lump:.5,gnarl:.6,flare:.5,tw:1.7},
 holm:{clear:.26,limbs:4,rise:.75,deep:.74,lumps:6,lump:.54,gnarl:.3},
 beech:{clear:.2,limbs:4,rise:.95,deep:.8,shape:'egg',cw:.95,lumps:7,lump:.48,flare:.3},
 lime:{clear:.16,lead:1,limbs:6,rise:.5,deep:.82,shape:'egg',cw:.88,lumps:7,lump:.44},
 ash:{clear:.34,limbs:3,rise:1.05,deep:.62,lumps:6,lump:.46,dabs:4,airy:.45,body:0},
 alder:{clear:.12,lead:1,limbs:6,rise:.55,deep:.86,shape:'cone',cw:.9,lumps:6,lump:.42,airy:.2},
 willow:{stems:2,clear:.18,limbs:3,rise:1.1,deep:.78,lumps:6,lump:.46,droop:.5,airy:.25},
 poplar:{clear:.3,limbs:4,rise:1.15,deep:.68,shape:'vase',lumps:7,lump:.44,airy:.35,flare:.3,tw:1.1},
 fruit:{clear:.26,limbs:4,rise:.8,deep:.7,lumps:5,lump:.55},
 cherry:{clear:.24,limbs:4,rise:.55,deep:.6,shape:'flat',cw:1.02,lumps:6,lump:.5},
 maple:{clear:.25,limbs:4,rise:.85,deep:.74,lumps:6,lump:.52},
 tiered:{clear:.18,lead:1,limbs:5,rise:.3,deep:.7,shape:'tiers',tiers:3,cw:1.05,lumps:7,lump:.44,flat:.55,airy:.3,body:0},
 ginkgo:{clear:.12,lead:1,limbs:7,rise:.75,deep:.85,shape:'cone',cw:.8,lumps:7,lump:.36,dabs:4,airy:.55,body:0},
 olive:{clear:.22,limbs:3,rise:.65,deep:.7,lumps:6,lump:.45,dabs:4,airy:.45,gnarl:1,flare:.6,tw:1.3,body:0},
 fig:{clear:.22,limbs:5,rise:.4,deep:.6,shape:'flat',lumps:8,lump:.46,flare:1,tw:1.4},
 low:{stems:3,clear:.12,limbs:2,rise:1,deep:.8,lumps:5,lump:.55},
 plane:{clear:.3,limbs:4,rise:.8,deep:.72,lumps:8,lump:.43,airy:.25,flare:.35,tw:1.2},
 vase:{clear:.2,limbs:6,rise:1.15,deep:.75,shape:'vase',lumps:7,lump:.44},
 dense:{clear:.26,limbs:4,rise:.8,deep:.72,shape:'egg',lumps:6,lump:.55},
 yew:{stems:2,clear:.05,limbs:5,rise:.9,deep:.92,shape:'egg',lumps:7,lump:.54},
 holly:{clear:.06,lead:1,limbs:5,rise:.6,deep:.9,shape:'cone',cw:.95,lumps:6,lump:.5},
 thorn:{stems:3,clear:.1,limbs:2,rise:.7,deep:.6,shape:'flat',lumps:6,lump:.44,dabs:4,airy:.55,gnarl:.6,body:0},
 mangrove:{clear:.4,limbs:4,rise:.8,deep:.6,lumps:5,lump:.55,dabs:4,lights:1},
 sundari:{clear:.36,lead:1,limbs:5,rise:.6,deep:.6,shape:'egg',cw:.95,lumps:5,lump:.5,dabs:4,lights:1,flare:.7},
 stone:{clear:.42,limbs:4,rise:1,deep:.4,shape:'flat',cw:1,lumps:8,lump:.42,flat:.62,dabs:4,needle:1,tw:.9},
 avicennia:{clear:.2,limbs:4,rise:.6,deep:.66,lumps:6,lump:.5,dabs:4,lights:1,gnarl:.3},
 /* the birches: a slender leader, white bark, a narrow crown */
 birch:{clear:.3,lead:1,limbs:5,rise:.9,deep:.7,shape:'egg',lumps:8,lump:.62,dabs:4,droop:.55,airy:.4,body:0,tw:.55,lean:.07,bark:'birch'},
 downy:{clear:.3,lead:1,limbs:5,rise:1,deep:.7,shape:'egg',lumps:8,lump:.62,dabs:4,droop:.2,airy:.25,body:0,tw:.55,lean:.06,bark:'birch'},
 paper:{stems:2,clear:.32,lead:1,limbs:4,rise:1.05,deep:.66,shape:'egg',lumps:8,lump:.58,dabs:4,droop:.15,airy:.3,body:0,tw:.55,lean:.05,bark:'birch'},
 aspen:{clear:.46,lead:1,limbs:5,rise:1,deep:.5,shape:'egg',lumps:6,lump:.62,dabs:4,airy:.25,body:0,tw:.6,lean:.02,bark:'birch'},
 keora:{clear:.3,lead:1,limbs:5,rise:.55,deep:.7,shape:'egg',lumps:6,lump:.55,dabs:4,lights:1,droop:.7,airy:.35,body:0,tw:.85}};
/* which frame a kind is built on: by its full name where a genus holds more than one habit, else by its genus */
const KIND={Quercus:'oak','Quercus ilex':'holm',Fagus:'beech',Carpinus:'beech',Tilia:'lime','Prunus avium':'lime',Cercidiphyllum:'lime',
 Fraxinus:'ash',Sorbus:'ash',Alnus:'alder',Salix:'willow',Populus:'poplar','Prunus × yedoensis':'cherry',Prunus:'fruit',Malus:'fruit',
 Crataegus:'fruit',Amelanchier:'fruit',Diospyros:'fruit',Arbutus:'fruit',Cercis:'fruit',Magnolia:'dense','Acer palmatum':'tiered',Terminalia:'tiered',
 Acer:'maple',Ginkgo:'ginkgo',Olea:'olive','Ficus sycomorus':'fig',Cinnamomum:'fig',Pisonia:'fig','Ficus carica':'low',Punica:'low',Heliotropium:'thorn',
 Platanus:'plane',Zelkova:'vase',Artocarpus:'dense',Barringtonia:'dense',Thespesia:'dense',Kigelia:'dense',Sclerocarya:'plane',Ceratonia:'holm',
 Taxus:'yew',Ilex:'holly',Prosopis:'thorn',Olneya:'thorn',Parkinsonia:'thorn',Chilopsis:'thorn',Balanites:'thorn',Bursera:'thorn',
 Rhizophora:'mangrove',Bruguiera:'mangrove',Heritiera:'sundari',Avicennia:'avicennia',Excoecaria:'low',
 Betula:'birch','Betula pubescens':'downy','Betula papyrifera':'paper','Betula platyphylla':'downy',Sonneratia:'keora'};
/* the outline of a crown: its half-width at t (0 its foot, 1 its top) as a share of the widest, which is at c; p: how full (2 round, more boxy) */
const SHAPE={dome:{c:.36,p:2},egg:{c:.4,p:2.2},cone:{c:.1,p:1.3},vase:{c:.66,p:2.2},flat:{c:.5,p:3.2},tiers:{c:.25,p:1.6}};
const env=(s,t)=>{const u=Math.abs((t-s.c)/(t<s.c?s.c:1-s.c));return u>=1?0:Math.pow(1-Math.pow(u,s.p),1/s.p)};

/* the pines: a bare trunk, and clouds of needles held on boughs, high up. clear: where the crown begins; plates: how many clouds; plate: how
   wide one is (of the crown's half-width), thick: how deep (of its width); reach: how far out from the trunk the lowest stand; crook: how far the
   trunk bends; droop: needles that hang (a she-oak). A stone pine is built as a broadleaf tree is (BROAD.stone): limbs under one dome */
const PBASE={clear:.55,plates:4,plate:.55,thick:.32,reach:.7,crook:.05,lean:.03,droop:0,tufts:5,cw:1};
const PINE={sylv:{clear:.62,plates:4,plate:.72,thick:.42,reach:.5,crook:.07},
 ponderosa:{clear:.4,plates:6,plate:.6,thick:.5,reach:.55,crook:.02},
 black:{clear:.3,plates:4,plate:.7,thick:.36,reach:.7,crook:.14,lean:.26},
 aleppo:{clear:.42,plates:5,plate:.62,thick:.42,reach:.7,crook:.12,lean:.08,tufts:4},
 red:{clear:.5,plates:4,plate:.7,thick:.38,reach:.6,crook:.13,lean:.1},
 lodge:{clear:.55,plates:5,plate:.55,thick:.6,reach:.45,crook:.01,cw:1.1},
 arolla:{clear:.12,plates:7,plate:.7,thick:.6,reach:.35,crook:.02},
 shoak:{clear:.34,plates:5,plate:.62,thick:.45,reach:.65,crook:.06,droop:1,tufts:8}};
const PKIND={'Pinus sylvestris':'sylv','Pinus ponderosa':'ponderosa','Pinus thunbergii':'black','Pinus halepensis':'aleppo',
 'Pinus densiflora':'red','Pinus contorta':'lodge','Pinus cembra':'arolla',Casuarina:'shoak'};

/* the spruces, firs, larches and cedars: boughs tier on tier round one straight leader, and the outline is theirs: the dark body inside is narrower than they reach.
   foot: where the lowest boughs are; cw: how wide the kind stands (of its own w); pw: how the outline narrows upward (1 a straight cone, less: fuller), blunt: how wide it
   still is at the top, dome: an egg with a round top instead (a Japanese cedar); sag: how far a bough hangs in its middle, tip: how far below its root its tip ends (of its
   length; a spruce's sweeps down and levels out, a fir's lies level, a hinoki's arches over and hangs at the tip); bough: how broad a bough is; fan: its leaf lies in flat
   fans (a hinoki); curtain: twigs that hang under the boughs (a Norway spruce); tuft: the leaf stands in round tufts on the skin of the crown (a Japanese cedar); nod: the
   leader's tip nods; more: tiers more than the kind's own; leaf: how large a spray of its needles is (the flecks of its marks) */
const SBASE={foot:.08,cw:1,pw:1,blunt:.12,dome:0,sag:.3,tip:.3,bough:.44,fan:0,curtain:0,tuft:0,nod:0,airy:0,more:0,leaf:.2};
const SPIRE={spruce:{foot:.06,cw:1.12,pw:1.05,blunt:.08,sag:.34,tip:.3,bough:.56,curtain:1,leaf:.2},
 fir:{foot:.1,cw:.84,pw:.8,blunt:.1,sag:.06,tip:.04,bough:.5,more:2,leaf:.15},
 larch:{foot:.16,sag:-.07,tip:.07,bough:.55,airy:1,leaf:.22},
 sugi:{foot:.26,cw:.95,dome:1,tuft:1,leaf:.26},
 hinoki:{foot:.13,cw:1.1,pw:.7,blunt:.24,sag:-.06,tip:.42,bough:.62,fan:1,nod:1,leaf:.3}};
const SKIND={Picea:'spruce',Abies:'fir',Larix:'larch',Cryptomeria:'sugi',Chamaecyparis:'hinoki'};

/* the umbrella thorns: stems that fork low into crooked limbs under a flat crown of one to three level layers */
const UMB={tortilis:{stems:1,clear:.36,limbs:4,tiers:2,cw:.78,thick:.16,rim:8},fever:{stems:1,clear:.5,limbs:3,tiers:3,cw:.62,thick:.22,rim:6}};
const UKIND={'Vachellia tortilis':'tortilis','Vachellia xanthophloea':'fever'};

const frames=new Map();
/* the frame of a kind, or null where this file does not paint it (the corals of the umbrella form, under water) */
export function frame(d){let B=frames.get(d);if(B!==undefined)return B;const g=d.latin.split(' ')[0];
 if(d.form==='round'||d.form==='birch'){const k=KIND[d.latin]||(d.form==='birch'&&g==='Populus'?'aspen':KIND[g])||(d.form==='birch'?'birch':'fruit');B={...BASE,...BROAD[k],kind:k}}
 else if(d.form==='pine'&&d.latin==='Pinus pinea')B={...BASE,...BROAD.stone,kind:'stone'};
 else if(d.form==='pine')B={...PBASE,...PINE[PKIND[d.latin]||PKIND[g]||'sylv'],kind:'pine'};
 else if(d.form==='spire')B={...SBASE,...SPIRE[SKIND[g]||'spruce'],kind:'spire'};
 else if(d.form==='umbrella')B=UKIND[d.latin]?{...UMB[UKIND[d.latin]],kind:'umbrella'}:null;
 else if(d.form==='baobab')B={kind:'baobab'};else B=null;
 frames.set(d,B);return B}

/* THE BRUSH, lent by flora.js: ps(rank, start, middle, end, width, pigment, pigment two, shape, dryness, sway at start, at end, light through,
   glow); R its dice for this plant */
let ps=null,R=Math.random,X0=0,Y0=0,Z0=0,HT=1,SW=0,NEEDLE=0,LEAF=0;
/* a mark of leaf: its paint in flecks the size of a spray of this tree's leaves (LEAF, in metres; none: a whole mark) */
const lfy=(sh,w)=>LEAF?leafage(sh,w,LEAF):sh;
const q=(a,b)=>a+(b-a)*R();
/* how far a point sways with the wind: nothing at the foot, most at the top */
const sway=p=>SW*Math.pow(clamp((p[1]-Y0)/HT,0,1.3),1.5);
const S=(rk,a,m,b,w,c1,c2,shape,dry,trans=0,glow=0)=>ps(rk,a,m,b,w,c1,c2,shape,dry,sway(a),sway(b),trans,glow);
const vary=(c,k)=>{const a=1+(R()-.5)*k,b=(R()-.5)*k*.5;return[c[0]*a*(1+b),c[1]*a,c[2]*a*(1-b)]};
const one=c=>c?(Array.isArray(c[0])?c[Math.floor(R()*c.length)]:c):null;
const at=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const up=(p,k)=>[p[0],p[1]+k,p[2]];
const SNOWC=[.92,.92,.97];
/* a lighter touch of the same leaf, where the sun is on it; silver leaves (an olive, a willow) are paler and cooler there */
const lighter=(a,silver)=>silver?mix3([a[0]*1.12+.015,a[1]*1.1+.015,a[2]*1.02],[.36,.4,.36],.45):[a[0]*1.12+.015,a[1]*1.1+.015,a[2]*1.02];

/* wood: a trunk, a limb or a bough from a through m to b, w wide at a: its shaded body, and on a thick one the side the sun is on */
function wood(rk,a,m,b,w,bark,sv,bark2,shape=1){const dk=lit(bark,[-SUNH[0],.15,-SUNH[2]],sv,m[1]);S(rk,a,m,b,w,vary(dk,.12),vary(dk,.25),shape,.3);
 if(w>.17){const k=w*.26,o=[SUNH[0]*k,0,SUNH[2]*k],br=lit(bark2||[bark[0]*1.35+.01,bark[1]*1.3+.01,bark[2]*1.25+.01],[SUNH[0]*.8,.3,SUNH[2]*.8],sv,m[1],.95);
  S(rk||1,add(a,o),add(m,mul(o,.9)),add(b,mul(o,.5)),w*.42,br,mix3(br,dk,.3),shape,.6)}}
/* bare twigs: fine strokes that fan up and out from c */
function twigs(rk,c,r,bark,sv,n){const bk=lit([bark[0]*1.3+.03,bark[1]*1.3+.03,bark[2]*1.3+.04],[0,.6,0],sv,c[1]);
 for(let i=0;i<n;i++){const a=R()*TAU,u=q(.25,1),l=r*q(.7,1.15),e=[c[0]+Math.cos(a)*l*(1-u*.5),c[1]+l*u*.85,c[2]+Math.sin(a)*l*(1-u*.5)],col=vary(bk,.2);
  S(rk,up(c,-r*.25),[(c[0]+e[0])/2+q(-.1,.1)*r,(c[1]+e[1])/2,(c[2]+e[2])/2],e,.06+r*.025,col,mul(col,1.3),1,.5);
  /* and a finer one from it, seen only near by */
  const a2=a+q(-.8,.8),e2=[e[0]+Math.cos(a2)*l*.4,e[1]+l*q(.15,.4),e[2]+Math.sin(a2)*l*.4];S(2,at(c,e,.6),at(at(c,e,.6),e2,.5),e2,.03+r*.012,col,mul(col,1.3),1,.55)}}
/* snow lying on a mass */
function snowOn(c,rx,ry,sv){const sn=lit(SNOWC,[SUNH[0]*.3,.9,SUNH[2]*.3],sv,c[1]);
 for(let i=0;i<2;i++){const a=R()*TAU,o=rx*q(0,.5),p=[c[0]+Math.cos(a)*o,c[1]+ry*q(.55,.85),c[2]+Math.sin(a)*o],l=rx*q(.3,.45);
  S(1,[p[0]-l,p[1],p[2]],up(p,l*.12),[p[0]+l,p[1],p[2]],l*.55,sn,mul(sn,1.08),3,.4)}}

/* one touch of the brush on a mass of leaf at p, where its surface faces u: laid along the curve of the mass from below to above, so the
   mass reads round; or, where the leaf hangs, a pointed stroke that hangs from it */
function touch(p,u,r,col,col2,droop,rk=1){
 if(droop>0&&R()<droop){const l=r*q(1.4,2.1)*(NEEDLE?1.3:1);S(rk,up(p,r*.35),[p[0]+u[0]*r*.2,p[1]-l*.35,p[2]+u[2]*r*.2],[p[0]+u[0]*r*.32,p[1]-l,p[2]+u[2]*r*.32],r*(NEEDLE?.28:.6),col,col2,NEEDLE?2:lfy(2,r*.6),.45,.4);return}
 let m=[-u[0]*u[1],1-u[1]*u[1],-u[2]*u[1]];const l=Math.hypot(m[0],m[1],m[2]);
 if(l<.3){const a=R()*TAU;m=[Math.cos(a),.3,Math.sin(a)]}m=norm(m);
 /* turned about the way it faces by a chance angle, so that the touches do not all stand one way */
 const g=q(-1,1),cg=Math.cos(g),sg=Math.sin(g),x=[u[1]*m[2]-u[2]*m[1],u[2]*m[0]-u[0]*m[2],u[0]*m[1]-u[1]*m[0]],hh=r*.6;m=[m[0]*cg+x[0]*sg,m[1]*cg+x[1]*sg,m[2]*cg+x[2]*sg];
 S(rk,[p[0]-m[0]*hh,p[1]-m[1]*hh,p[2]-m[2]*hh],[p[0]+u[0]*hh*.2,p[1]+u[1]*hh*.2,p[2]+u[2]*hh*.2],[p[0]+m[0]*hh,p[1]+m[1]*hh,p[2]+m[2]*hh],r*q(.9,1.15)*(NEEDLE?.75:1),col,col2,NEEDLE?2:lfy(0,r),q(.3,.5),.4)}
/* a mass of leaf round c, rc wide and ry high, on the side of the crown that faces ne. As a painter blocks it in: the whole of it in the tone of
   its shade, then touches of the lit leaf over the side the sun is on, a broken one or two elsewhere, and the sun on its top. The lit touches lie
   toward the sun, so that they show from where the sun is seen to fall on it and are behind the mass from the other side */
function lump(c,rc,ry,ne,alb,sv,B,bloom,silver){const r=Math.min(rc*.66,ry*1.05),sun=ne[0]*SUN[0]+ne[1]*SUN[1]+ne[2]*SUN[2];
 if(B.core){const dk=mix3(lit(alb,norm([ne[0]*.4-SUNH[0]*.6,.25,ne[2]*.4-SUNH[2]*.6]),sv*.5,c[1],.95),lit(alb,ne,sv,c[1],.9),.4+.45*clamp(sun,0,1));const a=R()*TAU,tl=q(.1,.45)*Math.min(1,ry/rc)**2,tx=Math.cos(a)*tl*rc,tz=Math.sin(a)*tl*rc;S(.5,[c[0]-tx,c[1]-ry*1.05,c[2]-tz],[c[0]+ne[0]*rc*.08,c[1]-ry*.05,c[2]+ne[2]*rc*.08],[c[0]+tx,c[1]+ry*.95,c[2]+tz],rc*2.05,dk,vary(mul(dk,1.12),.14),lfy(2,rc*2.05),.3,.25)}
 const nf=B.fine===undefined?3:B.fine;
 for(let i=0;i<B.dabs+nf;i++){const fine=i>=B.dabs,u=norm([ne[0]*1.1+q(-.9,.9)+SUNH[0]*.25,ne[1]*.6+q(-.75,.85),ne[2]*1.1+q(-.9,.9)+SUNH[2]*.25]);
  const k=fine?q(.8,1.05):q(.4,.85),p=[c[0]+u[0]*rc*k,c[1]+u[1]*ry*k,c[2]+u[2]*rc*k],n=norm([u[0]*.35+ne[0]*.8,u[1]*.35+ne[1]*.8+.12,u[2]*.35+ne[2]*.8]),low=n[1]<-.25;
  const col=lit(alb,n,sv*(low?.6:1),p[1],q(.9,1.1)*(low?.82:1));
  /* in leafage the two pigments lie fleck by fleck: leaf in the light and leaf in the shade of it (their mean is what a whole mark had) */
  if(LEAF&&!NEEDLE)touch(p,u,r*(fine?q(.4,.6):q(.85,1.15)),mul(col,1.2),vary(mul(col,.92),.14),B.droop,fine?3:1);
  else touch(p,u,r*(fine?q(.4,.6):q(.85,1.15)),col,vary(mul(col,1.14),.16),B.droop,fine?3:1)}
 if(sun>-.4)for(let i=0;i<B.lights;i++){const u=norm([SUNH[0]*.8+ne[0]*.4+q(-.35,.35),q(.45,.95),SUNH[2]*.8+ne[2]*.4+q(-.35,.35)]),p=[c[0]+u[0]*rc*q(.65,.92),c[1]+u[1]*ry*q(.65,.92),c[2]+u[2]*rc*q(.65,.92)];
  const col=lit(lighter(alb,silver),SUN,sv,p[1],q(.98,1.1));touch(p,u,r*q(.45,.65),col,mul(col,1.1),B.droop*.5)}
 if(bloom)for(let i=0;i<3;i++){const u=norm([ne[0]+q(-.8,.8),ne[1]+q(-.3,.9),ne[2]+q(-.8,.8)]),p=[c[0]+u[0]*rc*q(.6,.95),c[1]+u[1]*ry*q(.6,.95),c[2]+u[2]*rc*q(.6,.95)];
  const col=lit(bloom,norm(add(u,[0,.4,0])),sv,p[1],q(.95,1.12));S(.7,up(p,-r*.22),[p[0]+q(-.05,.05),p[1],p[2]],up(p,r*.22),r*q(.45,.65),col,mul(col,1.1),0,.4,.25,.2)}}

/* A BROADLEAF TREE (and a birch): stems and limbs that hold a crown of a few masses of leaf */
function broad(x,y,z,h,f,sv,den,B){NEEDLE=B.needle||0;const d=f.def,leaf=one(f.leaf),bloom=one(f.bloom),sh=SHAPE[B.shape],bare=!leaf;
 const R0=h*d.w*B.cw*q(.88,1.1),D=h*B.deep*q(.94,1.05),yf=y+h-D,la=R()*TAU,ln=B.lean*h*q(.2,1),lx=Math.cos(la)*ln,lz=Math.sin(la)*ln;
 const ax=[x+lx,yf+D*.5,z+lz],tw=(h*.045+.14)*B.tw,a0=R()*TAU,core=B.body&&!bare&&B.airy<.3;
 const lb={...B,core:B.airy<.5,dabs:B.dabs,lights:B.lights};
 /* the masses of the crown: one at the top, the rest on its skin, round and up it by the golden angle; in tiers, level layers that narrow upward */
 const N=Math.round(B.lumps*1.3)+(R()<.5?1:0),L=[];
 for(let i=0;i<N;i++){let t,k,a=a0+i*2.4+q(-.3,.3);
  if(i===0){t=q(.8,.9);k=q(0,.15)}
  else if(B.tiers){const lv=(i-1)%B.tiers;t=lerp(.15,.75,lv/(B.tiers-1))+q(-.05,.05);k=env(sh,t)*q(.55,.85)}
  else{t=lerp(.1,.74,(i-1+q(.15,.85))/(N-1));k=env(sh,t)*q(.5,.8)}
  const c=[ax[0]+Math.cos(a)*R0*k,yf+t*D,ax[2]+Math.sin(a)*R0*k],rc=R0*B.lump*q(.85,1.15)*(.65+.35*env(sh,t))*(i===0?.9:1),ry=rc*B.flat;
  const ne=norm([Math.cos(a)*k,(t-.5)*4*R0/D*.5+.15,Math.sin(a)*k]);L.push({c,rc,ry,ne,t,a,k})}
 /* the stems: one, or several from the foot that lean apart */
 const st=[];for(let s=0;s<B.stems;s++){const sa=a0+s*TAU/B.stems+q(-.4,.4),sp=B.stems>1?h*q(.06,.12):0,fh=h*B.clear*(B.stems>1?q(.8,1.3):1);
  st.push({b:[x+Math.cos(sa)*sp*.15,y-.3,z+Math.sin(sa)*sp*.15],f:[x+lx*B.clear+Math.cos(sa)*sp,y+fh,z+lz*B.clear+Math.sin(sa)*sp],w:tw*(B.stems>1?.7:1),a:sa})}
 for(const s of st){const g=B.gnarl*h*.04,m=[(s.b[0]+s.f[0])/2+q(-g,g),(s.b[1]+s.f[1])/2,(s.b[2]+s.f[2])/2+q(-g,g)];
  /* a leader: each stem's own, up through the crown */
  if(B.lead)s.lead=[ax[0]+(s.f[0]-x)*1.3,yf+D*.9*(B.stems>1?q(.85,1):1),ax[2]+(s.f[2]-z)*1.3];
  if(B.bark==='birch'){/* a birch: white, with the dark marks its bark has (one stroke: two on one line would fight for the same pixels) */
   const wt=lit(d.trunk,[SUNH[0]*.5,.4,SUNH[2]*.5],sv,m[1]),dk=lit(d.trunk2,[0,.5,0],sv,s.b[1]+1),top=s.lead||s.f;
   S(0,s.b,at(s.b,top,.45),top,s.w*1.05,wt,mix3(wt,dk,.72),1,.35)}
  else{wood(0,s.b,m,s.f,s.w,d.trunk,sv,d.trunk2,0);if(s.lead)wood(0,s.f,at(s.f,s.lead,.5),s.lead,s.w*.6,d.trunk,sv,d.trunk2);
   if(B.flare){const fl=lit(d.trunk,[-SUNH[0],.2,-SUNH[2]],sv,s.b[1]+.5);S(0,up(s.b,-.1),up(s.b,h*.04*B.flare),up(s.b,h*.09*B.flare),s.w*(1.5+.6*B.flare),fl,mul(fl,1.15),0,.35)}}}
 /* the stem nearest a mass, by which way it leans */
 const near=l=>{let b=st[0],bd=9;for(const s of st){const da=Math.abs(Math.atan2(Math.sin(l.a-s.a),Math.cos(l.a-s.a)));if(da<bd){bd=da;b=s}}return b};
 /* roots: a mangrove stands on roots that arch out of its trunk and down into the mud */
 if(d.stilts){const s=st[0],bk=lit(d.trunk,[0,.3,0],sv*.7,y+1),n=4+Math.floor(R()*3);
  for(let i=0;i<n;i++){const a=R()*TAU,o=h*q(.1,.2),y0=y+h*B.clear*q(.3,.75),ex=x+Math.cos(a)*o,ez=z+Math.sin(a)*o;
   S(1,[x,y0,z],[x+Math.cos(a)*o*.75,y0-h*.02,z+Math.sin(a)*o*.75],[ex,y-.4,ez],h*.012+.07,bk,mul(bk,1.3),1,.4)}}
 /* the limbs. A leader goes on up the middle and each mass hangs on a bough from it; else the trunk parts into main limbs, each mass on one */
 const hidden=bare||B.airy>.3?1:2.5,svl=bare?sv:sv*.6;   /* in leaf the limbs stand in the shade of the crown */
 /* where a bough ends in its mass a twig runs on from it to the leaf: seen near by, where the leaf has gaps (bare, the twigs of winter are painted with the mass) */
 const sprig=(e,l)=>{if(bare)return;const bk=lit(d.trunk,[0,.4,0],svl,e[1]);{const u=norm([l.ne[0]+q(-.9,.9),q(-.1,.9),l.ne[2]+q(-.9,.9)]),k=q(.55,.85),t=[l.c[0]+u[0]*l.rc*k,l.c[1]+u[1]*l.ry*k,l.c[2]+u[2]*l.rc*k];
  S(3,e,[(e[0]+t[0])/2,(e[1]+t[1])/2+l.ry*.12,(e[2]+t[2])/2],t,.05+l.rc*.035,bk,mul(bk,1.25),1,.45)}};
 if(B.lead){
  for(const l of L){if(l===L[0])continue;const s=near(l),src=s.lead,base=s.f,yb=clamp(l.c[1]-Math.tan(B.rise)*l.k*R0*.7,base[1],src[1]),tb=(yb-base[1])/Math.max(src[1]-base[1],.1),p=at(base,src,tb);
   const e=at(p,l.c,.75);wood(l.t<.4?1:hidden,p,[(p[0]+e[0])/2,Math.max(p[1],e[1])+.15*l.rc*(B.droop>.3?1:.3),(p[2]+e[2])/2],e,s.w*.32*(1-tb*.5),d.trunk,svl);sprig(e,l)}}
 else{const nM=Math.max(Math.min(B.limbs,N-1),B.stems),M=[];
  for(let j=0;j<nM;j++){const s=st[j%st.length],am=a0+(j+.5)*TAU/nM+q(-.3,.3),rr=R0*q(.3,.48),g=B.gnarl*R0*.25;
   const e=[s.f[0]+Math.cos(am)*rr,Math.min(s.f[1]+rr*Math.tan(B.rise),yf+D*.62),s.f[2]+Math.sin(am)*rr],m=[(s.f[0]+e[0])/2+q(-g,g),(s.f[1]+e[1])/2+q(-g,g)*.5,(s.f[2]+e[2])/2+q(-g,g)];
   wood(1,s.f,m,e,s.w*.62,d.trunk,sv);M.push({e,am,w:s.w*.62})}
  for(const l of L){let best=M[0],bd=9;for(const mm of M){const da=Math.abs(Math.atan2(Math.sin(l.a-mm.am),Math.cos(l.a-mm.am)));if(da<bd){bd=da;best=mm}}
   const e=l===L[0]?at(st[0].f,l.c,.7):at(best.e,l.c,.72),src=l===L[0]?st[0].f:best.e,g=B.gnarl*l.rc*.3,ln=Math.hypot(e[0]-src[0],e[1]-src[1],e[2]-src[2]),b=ln*.13;
   /* a bough bends: up from its limb and over into its mass, and a little to one side */
   wood(hidden,src,[(src[0]+e[0])/2+q(-g,g)+q(-b,b),(src[1]+e[1])/2+q(-g,g)+b*q(.4,1.2),(src[2]+e[2])/2+q(-g,g)+q(-b,b)],e,best.w*.5,d.trunk,svl);sprig(e,l)}}
 /* the crown: a dark heart for the whole of it, then mass on mass */
 const shd=k=>sv*(1-.35*den*(1-k));
 /* (three strokes, not one large one: before the lens a stroke fades out at some three times its size, and one the size of the crown would
    be gone from a tree twenty units away) */
 if(core)for(let i=0;i<3;i++){const a=a0+i*2.1+1,t=.28+i*.2,k=env(sh,t)*.3,c=[ax[0]+Math.cos(a)*R0*k,yf+D*t,ax[2]+Math.sin(a)*R0*k],w=R0*env(sh,t)*1.05,hh=D*.24;
  const dk=lit(leaf,[-SUNH[0]*.5+Math.cos(a)*.3,.2,-SUNH[2]*.5+Math.sin(a)*.3],shd(t)*.6,c[1],.88);S(1,up(c,-hh),up(c,hh*.05),up(c,hh),w*1.6,dk,vary(mul(dk,1.12),.1),lfy(2,w*1.6),.35,.15)}
 const lf=leaf&&vary(leaf,.14);
 for(const l of L){
  if(bare){twigs(1,at(ax,l.c,.75),l.rc*1.1,d.trunk,sv,5);if(bloom)lump(l.c,l.rc*.8,l.ry*.8,l.ne,bloom,shd(l.t),{...lb,core:0,dabs:3,lights:0,droop:0},null,false)}
  else lump(l.c,l.rc,l.ry,l.ne,vary(lf,.08),shd(l.t),lb,bloom,d.silver);
  if(W.snow&&l.ne[1]>.2&&(bare||d.leaf.all))snowOn(l.c,l.rc,l.ry,sv)}}

/* A PINE: a trunk that bends where its kind bends it, bare up to its crown, and clouds of needles on boughs */
function pine(x,y,z,h,f,sv,den,B){const d=f.def,leaf=one(f.leaf),R0=h*d.w*B.cw*q(.9,1.1),la=R()*TAU,ln=B.lean*h*q(.4,1),lx=Math.cos(la)*ln,lz=Math.sin(la)*ln;
 const ka=R()*TAU,cr=B.crook*h,top=[x+lx,y+h*.94,z+lz],knee=[x+lx*.35+Math.cos(ka)*cr,y+h*.5,z+lz*.35+Math.sin(ka)*cr],tw=h*.035+.14;
 /* where the trunk is at a height: below the knee and above it */
 const on=yy=>yy<knee[1]?at([x,y,z],knee,(yy-y)/(knee[1]-y)):at(knee,top,clamp((yy-knee[1])/(top[1]-knee[1]),0,1));
 const a0=R()*TAU,sh=k=>sv*(1-.3*den*(1-k));
 wood(0,[x,y-.3,z],knee,top,tw,d.trunk,sv,d.trunk2);
 const n=Math.round(B.plates*1.5)+(R()<.5?1:0);
 for(let k=0;k<n;k++){const t=k/(n-1),yy=y+h*lerp(B.clear,.88,t),a=a0+k*2.3+q(-.4,.4),tp=on(yy-h*.04),o=R0*B.reach*(1-t*.75)*q(.6,1);
  const pr=R0*B.plate*lerp(1,.62,t)*q(.85,1.15),th=pr*B.thick,c=[tp[0]+Math.cos(a)*o,yy,tp[2]+Math.sin(a)*o];
  if(o>tw)wood(1,tp,[(tp[0]+c[0])/2,Math.max(tp[1],c[1]-th*.4)+(B.droop?th*.4:0),(tp[2]+c[2])/2],up(c,-th*.3),tw*.3,d.trunk,sv);
  cloud(c,pr,th,a,leaf,sh(t),B)}
 cloud(up(top,-h*.02),R0*B.plate*.55,R0*B.plate*.55*B.thick,a0,leaf,sh(1),B)}
/* a cloud of needles: a mass of leaf, flat, facing up and out, laid in with pointed touches */
function cloud(c,pr,th,a,alb,sv,B){const o=Math.hypot(c[0]-X0,c[2]-Z0)>.3?.6:.2,ne=norm([Math.cos(a)*o,.8,Math.sin(a)*o]);NEEDLE=1;
 lump(c,pr,th,ne,vary(alb,.08),sv,{core:1,dabs:B.tufts,lights:1,droop:B.droop},null,false);
 if(W.snow)snowOn(c,pr,th,sv)}

/* A SPRUCE, A FIR, A LARCH, A CEDAR: the dark of the whole, narrower than the boughs reach, then the boughs on it, tier on tier, and the leader at the top */
function spire(x,y,z,h,f,sv,den,B){const d=f.def,leaf=one(f.leaf),top=[x+q(-.015,.015)*h,y+h,z+q(-.015,.015)*h],r0=h*d.w*B.cw*q(.9,1.15),n=d.tiers+Math.floor(R()*2)+B.more,a0=R()*TAU;
 wood(0,[x,y-.3,z],[x,y+h*(leaf?.1:.5),z],leaf?[x,y+h*Math.max(.2,B.foot+.06),z]:top,h*.03+.12,d.trunk,sv);
 if(!leaf){/* a larch in winter: bare boughs that climb a little */
  for(let k=0;k<n;k++){const t=k/(n-1),yy=y+h*lerp(B.foot+.04,.95,t),r=r0*(1-t*.85);for(let i=0;i<2;i++){const a=a0+k*2.4+i*Math.PI+q(-.4,.4),bk=lit(d.trunk,[0,.5,0],sv,yy,1.3);
   S(1,[x,yy,z],[x+Math.cos(a)*r*.5,yy+r*.12,z+Math.sin(a)*r*.5],[x+Math.cos(a)*r,yy-r*.05,z+Math.sin(a)*r],.07+h*.004,bk,mul(bk,1.3),1,.5)}}
  return}
 const lf=(sh,w)=>leafage(sh,w,B.leaf),two=c=>[mul(c,1.18),vary(mul(c,.9),.16)];
 /* how wide the tree is at t of its crown's height */
 const pf=t=>B.dome?(t<.22?.72+.28*t/.22:Math.sqrt(Math.max(0,1-((t-.22)/.82)**2))):B.blunt+(1-B.blunt)*Math.pow(1-t,B.pw);
 /* the body: one dark stroke, broad at the foot and pointed at the top (a dome's is widest above its foot); its rim is broken, as needles are */
 {const dk=lit(leaf,[-SUNH[0]*.5,.25,-SUNH[2]*.5],sv*(.55-.2*den),y+h*.5,.8),w=r0*(B.airy?1:B.dome?1.75:1.6);
  S(0,[x,y+h*(B.foot-(B.dome?.06:0)),z],[x,y+h*(.5+B.foot*.4),z],[top[0],y+h*(B.dome?1:1.02),top[2]],w,B.airy?lit(d.trunk,[0,.3,0],sv,y+h*.5):dk,vary(mul(dk,1.2),.15),B.airy?1:lf(B.dome?2:1,w*.5),B.airy?.7:.3,.15)}
 for(let k=0;k<n;k++){const t=k/(n-1),yy=y+h*lerp(B.foot+.04,.93,t),r=r0*pf(t)*q(.88,1.1),m=B.tuft?5:t<.5?4:3,shd=sv*(1-.45*den*(1-t));
  /* low boughs hang most; toward the top they stand more and more upward */
  const hang=lerp(1.15,.35,t),lift=t*.32;
  for(let i=0;i<m;i++){const a=a0+k*1.9+i/m*TAU+q(-.3,.3),dx=Math.cos(a),dz=Math.sin(a),f2=dx*SUNH[0]+dz*SUNH[2],col=lit(leaf,[dx*.75,.5,dz*.75],shd,yy,q(.84,1.16));
   if(B.tuft){/* a tuft on the skin of the crown: a round touch laid up along it, the sun on those that face it, snow on its top */
    const u=norm([dx*.8,.45,dz*.8]),p=[x+dx*r*.8,yy+r*.1,z+dz*r*.8],rr=r*q(.42,.56),c2=two(col);
    S(1,[p[0]-dx*rr*.2,p[1]-rr*.55,p[2]-dz*rr*.2],[p[0]+u[0]*rr*.25,p[1],p[2]+u[2]*rr*.25],[p[0]-dx*rr*.3,p[1]+rr*.55,p[2]-dz*rr*.3],rr*1.05,c2[0],c2[1],lf(0,rr),.45,.25);
    if(f2>.2){const lc=lit(lighter(leaf),[dx*.5,.85,dz*.5],shd,yy,q(1,1.12)),o=rr*.18;S(1,[p[0]+dx*o,p[1]+rr*.05,p[2]+dz*o],[p[0]+dx*o*1.4,p[1]+rr*.3,p[2]+dz*o*1.4],[p[0]-dx*rr*.1,p[1]+rr*.55,p[2]-dz*rr*.1],rr*.5,lc,mul(lc,1.1),lf(0,rr*.5),.5,.3)}
    if(W.snow&&(i+k)%3){const sn=lit(SNOWC,[dx*.4,.9,dz*.4],shd,yy),sx=-dz*rr*.42,sz=dx*rr*.42,q0=[p[0]-dx*rr*.12,p[1]+rr*.5,p[2]-dz*rr*.12];S(1,[q0[0]-sx,q0[1]-rr*.1,q0[2]-sz],up(q0,rr*.08),[q0[0]+sx,q0[1]-rr*.1,q0[2]+sz],rr*.4,sn,mul(sn,1.1),2,.5)}
    continue}
   /* a bough: from the leader out, through where it hangs lowest, to its tip */
   const s=[x+dx*r*.06,yy+r*(.2+lift*.3),z+dz*r*.06],mm=[x+dx*r*.58,yy+r*(.14-B.sag*hang+lift*.8),z+dz*r*.58],e=[x+dx*r*1.02,yy+r*(lift*1.5-B.tip*hang),z+dz*r*1.02],bw=r*B.bough,c2=two(col);
   const on=u=>{const v=1-u;return[s[0]*v*v+mm[0]*2*u*v+e[0]*u*u,s[1]*v*v+mm[1]*2*u*v+e[1]*u*u,s[2]*v*v+mm[2]*2*u*v+e[2]*u*u]};
   S(1,s,mm,e,bw,B.airy?col:c2[0],B.airy?vary(mul(col,1.2),.2):c2[1],lf(B.fan?0:2,bw),.55,.25);
   /* the sun along the top of a bough that faces it */
   if(f2>.25){const lc=lit(lighter(leaf),[dx*.5,.85,dz*.5],shd,yy,q(1,1.12));S(1,up(on(.3),r*.07),up(on(.62),r*.09),up(on(.94),r*.04),bw*.42,lc,mul(lc,1.1),lf(2,bw*.42),.5,.3)}
   /* a Norway spruce's twigs hang in curtains under its boughs */
   if(B.curtain&&t<.75&&i%2===0){const cc=lit(leaf,[dx*.6,.1,dz*.6],shd*.8,yy,.85),p=on(.62);S(2,p,up(p,-r*.24),up(p,-r*.5),r*.2,cc,mul(cc,1.15),lf(2,r*.2),.5,.3)}
   /* snow lies along the boughs of a tier: a band across them, round the tree, so that it is a line from every side and not a dot on a bough that points at the eye */
   if(W.snow&&(i+k)%3){const sn=lit(SNOWC,[dx*.4,.9,dz*.4],shd,yy),c=on(.6),g=.6,ys=c[1]+r*.12,o=r*.62;
    S(1,[x+Math.cos(a-g)*o,ys,z+Math.sin(a-g)*o],[x+dx*r*.95,ys-r*(B.tip-B.sag)*.2,z+dz*r*.95],[x+Math.cos(a+g)*o,ys,z+Math.sin(a+g)*o],r*.2+.05,sn,mul(sn,1.1),2,.5)}}}
 /* the leader: a slim spike (a dome has none: its top is tufts); a hinoki's nods */
 const col=lit(leaf,[SUNH[0]*.5,.7,SUNH[2]*.5],sv,y+h),na=R()*TAU,tip=B.nod?[top[0]+Math.cos(na)*h*.045,y+h*.985,top[2]+Math.sin(na)*h*.045]:[top[0],y+h*1.03,top[2]];
 if(B.dome){const rr=r0*.36,c2=two(col);S(0,[top[0]-rr*.5,y+h*.95,top[2]],[top[0],y+h*1.01,top[2]],[top[0]+rr*.5,y+h*.95,top[2]],rr*1.1,c2[0],c2[1],lf(0,rr),.4)}
 else S(0,[x,y+h*.8,z],[top[0],y+h*.93,top[2]],tip,r0*(B.nod?.26:.2),col,mul(col,1.2),1,.4)}

/* AN UMBRELLA THORN: stems that fork into crooked limbs, and over them one flat crown, or a few level layers */
function umbrella(x,y,z,h,f,sv,den,B){const d=f.def,leaf=one(f.leaf),R0=h*d.w*B.cw*q(.85,1.1),la=R()*TAU,ln=q(.05,.18)*h,cx=x+Math.cos(la)*ln,cz=z+Math.sin(la)*ln,tw=h*.045+.14;
 const fork=[x+Math.cos(la)*ln*.4,y+h*B.clear*q(.85,1.15),z+Math.sin(la)*ln*.4];
 wood(0,[x,y-.3,z],[x+Math.cos(la)*ln*.1+q(-.15,.15),y+h*B.clear*.5,z+Math.sin(la)*ln*.1+q(-.15,.15)],fork,tw,d.trunk,sv);
 /* the layers: the widest on top, the others lower and to the side */
 const T=[];for(let k=0;k<B.tiers;k++){const a=R()*TAU,o=k?R0*q(.3,.55):0;T.push({c:[cx+Math.cos(a)*o,y+h*(k?q(.62,.8):.93),cz+Math.sin(a)*o],r:R0*(k?q(.42,.6):1)})}
 const a0=R()*TAU;
 for(let i=0;i<B.limbs;i++){const a=a0+i/B.limbs*TAU+q(-.3,.3),tg=T[i%T.length],e=[tg.c[0]+Math.cos(a)*tg.r*q(.3,.6),tg.c[1]-tg.r*B.thick*.6,tg.c[2]+Math.sin(a)*tg.r*q(.3,.6)];
  /* crooked: the limb climbs to a knee, then goes on out */
  const kn=[lerp(fork[0],e[0],.45)+q(-.3,.3),lerp(fork[1],e[1],.55),lerp(fork[2],e[2],.45)+q(-.3,.3)];
  wood(1,fork,at(fork,kn,.5),kn,tw*.55,d.trunk,sv);wood(1,kn,[(kn[0]+e[0])/2,lerp(kn[1],e[1],.6),(kn[2]+e[2])/2],e,tw*.38,d.trunk,sv)}
 const sh=sv*(1-.25*den);
 if(!leaf){for(const t of T)twigs(1,up(t.c,-t.r*B.thick),t.r*.6,d.trunk,sv,6);return}
 const lf=vary(leaf,.14);
 /* a layer is a few flat masses side by side, one in its middle and the rest round it, its edge broken where they end */
 for(const t of T){const m=t===T[0]?B.rim:Math.max(3,Math.round(B.rim*.5)),a1=R()*TAU;
  for(let i=0;i<m;i++){const a=a1+i*2.4,o=i?t.r*q(.45,.72):0,rc=t.r*(i?q(.4,.52):.55),c=[t.c[0]+Math.cos(a)*o,t.c[1]+t.r*B.thick*(i?q(-.35,.1):.15),t.c[2]+Math.sin(a)*o];
   const ne=norm([Math.cos(a)*(o/t.r)*.7,.75,Math.sin(a)*(o/t.r)*.7]);lump(c,rc,t.r*B.thick*q(.75,1),ne,vary(lf,.08),sh,{core:1,dabs:3,lights:1,droop:0},null,false)}}}

/* A BAOBAB: a bottle of a trunk, short thick limbs that spread from its top like roots, leaves only in the wet season */
function baobab(x,y,z,h,f,sv){const d=f.def,leaf=one(f.leaf),w=h*q(.3,.38),th=h*q(.52,.6);
 const dk=lit(d.trunk,[-SUNH[0],.15,-SUNH[2]],sv,y+th*.5),br=lit(d.trunk,[SUNH[0]*.8,.3,SUNH[2]*.8],sv,y+th*.5,1.02),o=k=>[SUNH[0]*w*k,0,SUNH[2]*w*k];
 /* the body: one pointed stroke whose lower end lies in the ground, so that what shows swells above the foot and narrows to the neck */
 S(0,[x,y-th*.35,z],[x,y+th*.35,z],[x,y+th*1.05,z],w,vary(dk,.1),vary(mul(dk,1.15),.15),2,.2);
 S(1,add([x,y-th*.3,z],o(.24)),add([x,y+th*.35,z],o(.26)),add([x,y+th*.98,z],o(.12)),w*.5,br,mix3(br,dk,.25),2,.45);
 /* folds in the bark, on the side the sun is on */
 for(let i=0;i<3;i++){const s=q(-.22,.22),p0=add([x,y,z],[SUNH[0]*w*.34-SUNH[2]*w*s,0,SUNH[2]*w*.34+SUNH[0]*w*s]),c=lit(mul(d.trunk,q(.8,1.1)),[SUNH[0]*.6,.3,SUNH[2]*.6],sv,y+th*.5);
  S(2,up(p0,th*q(.02,.1)),up(p0,th*.36),up(p0,th*q(.58,.68)),w*.07,c,mul(c,1.15),1,.5)}
 const nb=6+Math.floor(R()*3),a0=R()*TAU;
 for(let i=0;i<nb;i++){const a=a0+i/nb*TAU+q(-.3,.3),l=h*q(.22,.36),u=q(.45,1),b=[x+Math.cos(a)*w*.12,y+th*.9,z+Math.sin(a)*w*.12],e=[b[0]+Math.cos(a)*l*(1-u*.5),b[1]+l*u,b[2]+Math.sin(a)*l*(1-u*.5)];
  const m=[(b[0]+e[0])/2+Math.cos(a)*l*.15,(b[1]+e[1])/2-l*.05,(b[2]+e[2])/2+Math.sin(a)*l*.15],c=lit(d.trunk,[Math.cos(a)*.5,.5,Math.sin(a)*.5],sv,e[1]);
  S(1,b,m,e,w*.16,c,mul(c,1.25),1,.4);
  /* each limb parts into a few short thick branches */
  for(let k=0;k<2;k++){const a2=a+q(-.8,.8),e2=[e[0]+Math.cos(a2)*l*.32,e[1]+l*q(.08,.35),e[2]+Math.sin(a2)*l*.32];S(leaf?2.5:1,e,[(e[0]+e2[0])/2,(e[1]+e2[1])/2+l*.05,(e[2]+e2[2])/2],e2,w*.05,c,mul(c,1.2),1,.5)}
  if(leaf){const ne=norm([Math.cos(a),.6,Math.sin(a)]);lump(up(e,l*.12),l*.42,l*.3,ne,leaf,sv,{core:1,dabs:3,lights:1,droop:0},null,false)}}}

/* for the eye (main.js, hidden): where the crown of a tree begins, as a share of its height, and how wide its trunk is there; null where this
   file does not paint the kind */
export function crownFoot(d){const B=frame(d);if(!B)return null;
 if(B.kind==='baobab')return[.55,.34];if(B.kind==='umbrella')return[.62,.06];if(B.kind==='pine')return[B.clear,.04];if(B.kind==='spire')return[B.foot,.03];
 return[Math.max(.04,1-B.deep*1.04),.045*B.tw*(B.stems>1?1.6:1)]}
/* the same hand lent on to shrubs.js, for the plants that carry no crown on a trunk: the brush and dice of flora.js, the plant's foot and
   height, how far its top sways, whether its leaf is needles, and how large a spray of its leaves is (none: its marks are whole) */
export function hand(brush,rnd,x,y,z,h,sw,needle=0,leaf=0){ps=brush;R=rnd;X0=x;Y0=y;Z0=z;HT=h;SW=sw;NEEDLE=needle;LEAF=leaf}
export const needles=v=>{NEEDLE=v};
export {S,wood,twigs,snowOn,lump,touch,lighter};
/* paint a tree with a crown at (x, y, z), h high, with the brush of flora.js. Gives false where this file does not paint that kind */
export function tree(brush,rnd,x,y,z,h,f,sv,den){const B=frame(f.def);if(!B)return false;ps=brush;R=rnd;X0=x;Y0=y;Z0=z;HT=h;NEEDLE=0;LEAF=B.kind==='pine'||B.kind==='spire'?0:B.leaf||.32;
 SW=h*(B.kind==='spire'?.01:B.kind==='pine'?.01:B.kind==='umbrella'?.008:B.kind==='baobab'?.004:.012);
 if(B.kind==='pine')pine(x,y,z,h,f,sv,den,B);else if(B.kind==='spire')spire(x,y,z,h,f,sv,den,B);else if(B.kind==='umbrella')umbrella(x,y,z,h,f,sv,den,B);
 else if(B.kind==='baobab')baobab(x,y,z,h,f,sv);else broad(x,y,z,h,f,sv,den,B);
 return true}
