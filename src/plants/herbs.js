// The low growth of the land: grasses, reeds, flowers and cushions, what stands nearest the eye. Each stands on a frame of its habit, as the
// trees of trees.js do on that of their genus: a tussock or a turf and the heads its grass carries; a reed's culm with its leaves and its
// plume; a flower by its head (rays round a disc, a cup, hanging bells, a spike, an umbel, a ball, a trumpet, an iris) on its stem with its
// own leaf, alone or in a clump; a cushion as a tight pad on a stone, a wiry heath, a runner over the sand, a tuft of lichen.
// A plant is painted twice, with the same dice for where its parts are. Level 0 is what the eye sees from where it drifts: blades, stems and
// heads as one touch each, and far off one patch of colour for the whole clump. Level 1 are the fine touches, petals and leaves and the heads of the grass,
// painted only where the lens comes near (tiles in paint.js). Each touch has a rank (how far off it lets go) and may have a
// distance from which it comes in (RANK and HERB in brush.js), so that one way of painting runs over into the other and nothing pops.
import {TAU,lerp,mul,mix3,mkRng} from '../world/world.js';
import {W,lit,SUN,SUNH,norm,GLINT} from '../paint/paint.js';
import {leafage} from '../paint/brush.js';

/* the brush that flora.js lends: PS(rank, a, middle, b, width, colour, colour 2, shape, dry, sway of a, sway of b, light through, glow, grow, from, reach).
   grow: how much broader it gets far off; from: how far off it comes in (a share of the way, 0 always there); reach: how much further than the grass it shows */
let PS=null,D=Math.random,T=Math.random,LV=0,SV=1,Y=0;
const q=(a,b)=>a+(b-a)*T(),qd=(a,b)=>a+(b-a)*D();   /* T: the dice of this level's touches; D: those of the plant, the same at both levels */
const vary=(c,k)=>{const a=1+(T()-.5)*k,b=(T()-.5)*k*.5;return[c[0]*a*(1+b),c[1]*a,c[2]*a*(1-b)]};
const L=(alb,n,k=1)=>lit(alb,n,SV,Y,k),UPN=()=>[SUNH[0]*.3,.9,SUNH[2]*.3],DIM=[0,.35,0];
const light=c=>[c[0]*1.2+.02*GLINT[0],c[1]*1.2+.02*GLINT[1],c[2]*1.2+.02*GLINT[2]];   /* GLINT: the lift is the light's own, or flower heads shine at night */
const pt=(p,d,k)=>[p[0]+d[0]*k,p[1]+d[1]*k,p[2]+d[2]*k];
const along=(a,m,b,t)=>{const s=1-t,o=[0,0,0];for(let i=0;i<3;i++)o[i]=a[i]*s*s+(2*m[i]-.5*(a[i]+b[i]))*2*s*t+b[i]*t*t;return o};
const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];
/* ranks: a touch of rank r is whole while more than r+.06 of the strokes are kept and gone at r (keep: 1 near by, .25 at 70 units, RANKL in paint.js).
   FINE shows from within some 10 units as the lens has it and is gone at 17; LEAF is gone at some 38; BODY stays the longest */
const FINE=.935,LEAF=.62,BODY=.3,NEARGO=.025,FARIN=.22,TURF=.12,TURFIN=.055;

/* GRASSES. turf: blades spread over the ground (else they fan out of one foot: a tussock); n, fine: blades at level 0 and the finer ones at level 1; wide: how broad a blade; fan: how far it leans out;
   stiff: 1 straight, 0 arching over; head: what it carries: airy (an open cloud of tiny spikelets), plume (a soft narrow one), brush (a bristly spike), fingers (spikes
   from one point), flag (combs that stand out sideways), nod (hanging spikelets), tuft (bunches of red spikelets down the stem), dark (a sedge's small dark spikes); hn: how many stems of them;
   hc: their colour; fern, sasa: fronds, broad leaves on canes */
const GBASE={turf:0,n:4,fine:3,wide:1,fan:.5,stiff:.4,head:'airy',hn:1,hc:[.5,.42,.26],tall:1.15,body:1};
const GRASS={
 poa:{turf:1,fan:.45,head:'airy',hc:[.46,.36,.3]},
 festuca:{fine:5,wide:.6,fan:.6,head:'plume',hc:[.5,.3,.2]},
 deschampsia:{fine:4,wide:.75,fan:.7,stiff:.15,head:'airy',hn:2,hc:[.62,.5,.36],tall:1.3},
 holcus:{turf:1,head:'plume',hn:2,hc:[.62,.4,.44]},
 themeda:{fine:3,fan:.45,head:'tuft',hn:2,hc:[.44,.22,.11],tall:1.12},
 andropogon:{fine:3,fan:.25,stiff:.75,head:'fingers',fingers:3,hn:2,hc:[.4,.26,.18],tall:1.15},
 carex:{fine:4,wide:.85,fan:.55,stiff:.6,head:'dark',hc:[.07,.05,.04],tall:1},
 paspalum:{turf:1,wide:1.1,fan:.7,head:'fingers',fingers:2,hc:[.4,.42,.2],tall:1.05},
 hilaria:{fine:4,wide:.8,fan:.5,stiff:.7,head:'brush',hn:2,hc:[.66,.56,.36]},
 chloris:{fine:3,fan:.45,head:'fingers',fingers:7,hn:2,hc:[.56,.46,.28],tall:1.15},
 cenchrus:{n:5,fine:3,wide:1.5,fan:.5,stiff:.2,head:'brush',hn:1,hc:[.62,.5,.22],tall:1.15},
 avena:{fine:3,fan:.4,head:'nod',hn:2,hc:[.7,.58,.32],tall:1.15},
 muhlenbergia:{fine:5,wide:.5,fan:.8,stiff:.5,head:'airy',hn:3,hc:[.5,.26,.36],tall:1.1},
 bouteloua:{fine:4,wide:.6,fan:.6,head:'flag',hn:2,hc:[.5,.38,.28],tall:1.25},
 porteresia:{fine:3,wide:1.2,fan:.25,stiff:.9,head:'plume',hc:[.5,.46,.24]},
 fern:{fern:1,head:''},sasa:{sasa:1,head:''}};
const GKIND={Poa:'poa',Festuca:'festuca',Deschampsia:'deschampsia',Holcus:'holcus',Themeda:'themeda',Andropogon:'andropogon',Carex:'carex',Paspalum:'paspalum',Hilaria:'hilaria',
 Chloris:'chloris',Cenchrus:'cenchrus',Avena:'avena',Muhlenbergia:'muhlenbergia',Bouteloua:'bouteloua',Porteresia:'porteresia',Nephrolepis:'fern',Sasa:'sasa'};

/* REEDS. leaf: ranks (blades that leave the culm in turn and arch over), straight (blades as tall as the plant), none; head: plume, club, mop */
const REED={Phragmites:{leaf:'ranks',head:'plume',hc:[.3,.18,.16],lean:.12},Typha:{leaf:'straight',head:'club',hc:[.16,.07,.03],lean:.06},Cyperus:{leaf:'none',head:'mop',hc:0,lean:.14},Arundo:{leaf:'ranks',head:'plume',hc:[.6,.5,.4],lean:.08,stout:1.4}};

/* FLOWERS. head: how it is built; r: its radius in metres (it is painted HK times as large: a touch of the brush stands for more than one flower);
   n: petals; per: heads to a stem; st: stems to a clump; hub: the colour of its heart, hr: how large; pw: how broad a petal (of its length); c2: a second colour; lf: its leaf (strap, sword, rosette, stem, broad,
   lobed, feather, mat, none), ll: how long (of the height), lw: how broad, lc: its colour; up: how far the petals stand up (1.4: a closed goblet, 0 flat, below 0 bent back);
   a spike: len: how much of the stem, w: its half-width (of the length), fl: floret (cup, bell, brush), side: all to one side, open: with gaps, whorls: in rings, arms: branches */
const HK=1.7,GOLD=[.95,.68,.08],GREEN=[.1,.2,.05],GREY=[.24,.32,.25];
const FBASE={head:'cup',r:.02,n:5,per:1,st:2,hub:GOLD,hr:.3,pw:.8,c2:0,lf:'stem',ll:.35,lw:.16,lc:GREEN,up:.3,nod:0,len:.45,w:.14,fl:'cup',side:0,open:0,whorls:0,arms:0,stem:1,sc:0};
const FLOWER={
 /* rays round a disc */
 Leucanthemum:{head:'rays',r:.025,n:10,pw:.4,up:.05,hr:.36,st:3,lf:'stem',ll:.2},
 Helianthus:{head:'rays',r:.04,n:11,pw:.36,up:.1,hub:[.1,.045,.02],hr:.4,per:3,st:1,lf:'broad',ll:.16,lw:.6,stem:1.4},
 Glebionis:{head:'rays',r:.03,n:9,pw:.55,up:.08,hr:.4,per:3,st:1,lf:'feather',ll:.25,lc:[.16,.28,.12]},
 Chrysanthemum:{head:'rays',r:.014,n:8,pw:.5,up:.1,hr:.45,per:7,st:2,lf:'lobed',ll:.2},
 Echinacea:{head:'rays',r:.035,n:10,pw:.28,up:-.75,hub:[.22,.08,.02],hr:.42,cone:1,st:2,lf:'stem',ll:.3},
 Gaillardia:{head:'rays',r:.032,n:9,pw:.6,up:.08,hub:[.3,.06,.02],hr:.4,c2:[.98,.75,.1],st:3,lf:'stem',ll:.3},
 Arnica:{head:'rays',r:.032,n:10,pw:.36,up:.05,hub:[.85,.5,.04],hr:.38,st:2,lf:'rosette',ll:.3,lw:.45},
 Baileya:{head:'rays',r:.024,n:12,pw:.5,up:.05,hub:[.9,.6,.05],hr:.36,st:5,lf:'rosette',ll:.3,lw:.2,lc:GREY},
 Aster:{head:'rays',r:.02,n:11,pw:.3,up:.1,hr:.4,st:3,lf:'rosette',ll:.4,lw:.3},
 Symphyotrichum:{head:'rays',r:.013,n:9,pw:.35,up:.1,hr:.35,per:8,st:2,lf:'stem',ll:.2},
 Leontopodium:{head:'rays',r:.02,n:7,pw:.45,up:0,hub:[.72,.66,.34],hr:.36,st:3,lf:'rosette',ll:.45,lw:.2,lc:[.42,.46,.36]},
 Rafinesquia:{head:'rays',r:.02,n:11,pw:.4,up:.25,hub:[.92,.88,.7],hr:.15,per:2,st:2,lf:'feather',ll:.3,lc:GREY},
 Centaurea:{head:'rays',r:.019,n:8,pw:.55,up:.35,hub:[.2,.08,.5],hr:.3,per:2,st:2,lf:'stem',ll:.3,lw:.06,lc:GREY},
 /* cups, bowls and saucers */
 'Papaver rhoeas':{r:.04,n:4,pw:1.1,up:.5,hub:[.02,.015,.03],hr:.26,st:3,lf:'feather',ll:.3},
 'Papaver radicatum':{r:.02,n:4,pw:1.1,up:.5,hub:[.6,.6,.1],st:5,lf:'rosette',ll:.35,lw:.25},
 Eschscholzia:{r:.028,n:4,pw:1.05,up:.75,hub:[.95,.35,.02],st:5,lf:'feather',ll:.5,lc:[.2,.32,.22]},
 Ranunculus:{r:.013,per:5,st:1,up:.4,lf:'lobed',ll:.3},
 Trollius:{head:'ball',r:.018,n:6,st:2,lf:'lobed',ll:.35},
 Caltha:{r:.02,per:4,st:1,up:.3,lf:'broad',ll:.4,lw:.9,lc:[.07,.2,.05]},
 'Anemone nemorosa':{r:.018,n:6,pw:.6,st:5,up:.25,lf:'lobed',ll:.5},
 'Anemone coronaria':{r:.028,n:6,pw:.8,up:.4,hub:[.04,.02,.08],hr:.3,st:2,lf:'feather',ll:.35},
 Pulsatilla:{r:.024,n:6,pw:.6,up:.8,st:4,lf:'feather',ll:.45,lc:[.26,.34,.22]},
 'Pulsatilla alpina':{r:.028,n:6,pw:.6,up:.35,st:3,lf:'feather',ll:.5},
 Dryas:{r:.016,n:7,pw:.6,up:.25,st:6,lf:'mat',ll:.6,lc:[.1,.16,.08]},
 Crocus:{r:.03,n:6,pw:.45,up:1.15,hub:[.95,.5,.05],hr:.16,st:5,lf:'strap',ll:.6,lw:.05,stem:.8},
 Geranium:{r:.018,per:4,st:2,up:.2,hub:[.8,.75,.8],hr:.2,lf:'lobed',ll:.3},
 Sphaeralcea:{head:'spike',len:.62,w:.065,open:1,fl:'cup',st:4,lf:'stem',ll:.14,lw:.5,lc:GREY},
 Cycnium:{r:.034,pw:1,up:.05,hub:[.8,.75,.5],hr:.12,st:4,lf:'stem',ll:.25},
 Oenothera:{r:.038,n:4,pw:1.1,up:.2,hub:[.85,.85,.35],hr:.16,st:3,lf:'rosette',ll:.5,lw:.3,lc:GREY},
 Borago:{r:.012,n:5,pw:.5,up:.1,nod:.7,hub:[.06,.03,.1],per:6,st:2,lf:'broad',ll:.3,lw:.45,lc:[.14,.22,.12]},
 Myosotis:{head:'spray',r:.006,per:9,st:4,hub:GOLD,lf:'rosette',ll:.4,lw:.25},
 'Chamaenerion latifolium':{head:'spike',len:.4,w:.3,open:1,fl:'cup',st:4,lf:'stem',ll:.28,lw:.3,lc:[.2,.3,.2]},
 Platycodon:{r:.03,n:5,pw:.75,up:.45,hub:[.8,.8,.75],hr:.12,per:2,st:2,lf:'stem',ll:.14,lw:.5,lc:[.14,.26,.16]},
 /* bells, and petals bent back */
 'Campanula rotundifolia':{head:'bell',r:.011,per:4,st:4,lf:'stem',ll:.14,lw:.06,stem:.7},
 'Campanula barbata':{head:'bell',r:.015,per:4,st:2,lf:'rosette',ll:.4,lw:.25},
 Hyacinthoides:{head:'spike',fl:'bell',side:1,arch:1,len:.42,w:.16,open:1,st:3,lf:'strap',ll:.8,lw:.05,lc:[.08,.22,.06]},
 Primula:{head:'bell',r:.011,per:7,top:1,st:2,lf:'rosette',ll:.45,lw:.45},
 Geum:{head:'bell',r:.013,per:3,top:1,st:3,hairs:1,lf:'feather',ll:.45},
 Erythronium:{r:.028,n:6,pw:.3,up:1,nod:1,back:1,hub:[.4,.2,.45],hr:.12,st:3,lf:'broad',ll:.6,lw:.4,lc:[.14,.2,.1]},
 Cyclamen:{r:.016,n:5,pw:.42,up:1.1,nod:1,back:1,hub:[.6,.1,.35],hr:.2,st:7,lf:'mat',ll:.5,lc:[.1,.18,.1]},
 Gloriosa:{r:.05,n:6,pw:.22,up:.9,nod:1,back:1,c2:[.98,.75,.1],hub:[.9,.75,.1],hr:.1,per:3,st:1,lf:'stem',ll:.2},
 Gentiana:{head:'trumpet',r:.026,n:5,long:2,up:1.1,st:4,stem:.5,lf:'rosette',ll:.6,lw:.5,hub:[.03,.06,.3],hr:.4},
 /* spikes */
 Chamaenerion:{head:'spike',len:.42,w:.15,st:3,lf:'stem',ll:.14,lw:.14,leaves:7},
 Lupinus:{head:'spike',len:.42,w:.13,st:3,fl:'cup',pale:.25,lf:'lobed',ll:.28,lc:[.17,.28,.18]},
 Digitalis:{head:'spike',len:.5,w:.13,fl:'bell',side:1,st:2,pale:.2,lf:'rosette',ll:.25,lw:.4},
 Solidago:{head:'spike',len:.32,w:.5,arms:6,st:3,fl:'brush',lf:'stem',ll:.12,lw:.16,leaves:7},
 Kniphofia:{head:'spike',len:.2,w:.28,fl:'bell',c2:[.95,.75,.12],st:3,dense:1,lf:'strap',ll:.75,lw:.05},
 Leonotis:{head:'spike',len:.6,w:.062,whorls:4,fl:'brush',st:2,lf:'stem',ll:.12,lw:.4},
 Asphodelus:{head:'spike',len:.42,w:.2,arms:3,open:1,fl:'star',st:1,lf:'strap',ll:.5,lw:.05,stem:1.2},
 Drimia:{head:'spike',len:.5,w:.07,fl:'star',st:2,dense:1,lf:'none',stem:1.2,sc:[.3,.2,.16]},
 'Castilleja miniata':{head:'spike',len:.28,w:.2,fl:'brush',st:4,lf:'stem',ll:.18,lw:.16},
 Castilleja:{head:'spike',len:.5,w:.2,fl:'brush',pale:.5,st:4,lf:'feather',ll:.35},
 Penstemon:{head:'spike',len:.55,w:.08,fl:'bell',open:1,st:4,lf:'rosette',ll:.25,lw:.35,lc:GREY},
 Pedicularis:{head:'spike',len:.6,w:.26,fl:'brush',dense:1,st:2,wool:1,lf:'feather',ll:.5},
 Bistorta:{head:'spike',len:.42,w:.1,fl:'brush',dense:1,st:5,lf:'stem',ll:.3,lw:.16},
 Liatris:{head:'spike',len:.55,w:.08,fl:'brush',dense:1,st:5,lf:'stem',ll:.2,lw:.05,leaves:6},
 'Gentiana lutea':{head:'spike',len:.5,w:.13,whorls:5,fl:'star',st:1,lf:'broad',ll:.25,lw:.5,lc:[.16,.28,.14],stem:1.8},
 Brassica:{head:'spike',len:.26,w:.5,fl:'cup',arms:3,st:3,lf:'broad',ll:.22,lw:.45,lc:[.15,.3,.15]},
 Cardamine:{head:'spike',len:.32,w:.28,fl:'cup',open:1,st:4,lf:'rosette',ll:.3,lw:.3},
 /* umbels and balls */
 Ferula:{head:'umbel',r:.09,per:6,rays:8,dome:.55,st:1,lf:'feather',ll:.35,stem:2,leaves:5},
 Patrinia:{head:'umbel',r:.05,per:5,rays:7,dome:.15,flat:1,st:2,lf:'stem',ll:.18,lw:.25},
 'Primula japonica':{head:'spike',len:.5,w:.16,whorls:3,fl:'cup',st:2,lf:'rosette',ll:.5,lw:.4,lc:[.14,.3,.09]},
 Lycoris:{head:'spider',r:.07,n:8,st:3,lf:'none',sc:[.24,.3,.12]},
 'Crinum asiaticum':{head:'spider',r:.11,n:9,st:2,lf:'strap',ll:.95,lw:.12,stem:1.6,leaves:7},
 Trifolium:{head:'ball',r:.016,n:8,per:2,st:4,lf:'lobed',ll:.35},
 Knautia:{head:'ball',r:.019,n:8,flat:.6,per:2,st:2,lf:'rosette',ll:.25,lw:.25},
 Monarda:{head:'ball',r:.03,n:9,shag:1,per:2,st:4,lf:'stem',ll:.12,lw:.35},
 Scadoxus:{head:'ball',r:.085,n:16,thin:1,st:1,lf:'broad',ll:.6,lw:.35,stem:1.6},
 Eriophorum:{head:'cotton',r:.024,n:5,per:3,st:4,lf:'strap',ll:.6,lw:.03},
 /* trumpets, lilies, irises, a hood */
 'Crinum macowanii':{head:'trumpet',r:.05,n:6,long:2.2,up:.6,nod:.7,per:4,top:1,st:1,lf:'strap',ll:.8,lw:.1,stem:1.5,hub:[.9,.6,.7],hr:.12},
 Pancratium:{head:'trumpet',r:.045,n:6,long:1.5,up:.35,per:3,top:1,st:1,lf:'strap',ll:.8,lw:.06,lc:GREY,hub:[.95,.95,.85],hr:.3},
 Narcissus:{head:'trumpet',r:.03,n:6,long:1,up:.1,nod:.35,st:4,lf:'strap',ll:.85,lw:.05,lc:[.14,.28,.16],hub:[.98,.72,.06],hr:.42,crown:1},
 Hemerocallis:{head:'trumpet',r:.05,n:6,long:1.6,up:.55,per:2,st:3,lf:'strap',ll:.85,lw:.04,hub:[.95,.5,.05],hr:.16,leaves:6},
 Iris:{head:'iris',r:.05,per:1,st:3,lf:'sword',ll:.9,lw:.055,lc:[.13,.28,.12]},
 Lysichiton:{head:'hood',r:.075,st:1,lf:'broad',ll:1.1,lw:.42,lc:[.16,.36,.08]},
 Miscanthus:{head:'silver'}};

/* CUSHIONS. body: pad (a tight dome, moss campion), heath (wiry sprays that stand up), dome (a rounded bushlet), leafy (low leaves in layers), runner (shoots over the ground), blades (a tuft of fine ones), puffs (lichen);
   lc: its own colour; fl: what it bears: dots, stars, spikes, balls on stalks, trumpets, cups, rays, berries, or none; nf: how many; stone: it sits on a stone; red: how much of its bloom's colour is in its leaf */
const CBASE={body:'leafy',lc:GREEN,fl:'dots',nf:7,fr:.012,stone:0,red:0,hub:GOLD};
const CUSHION={
 Calluna:{body:'heath',lc:[.1,.11,.05],fl:'spikes',nf:9},Lavandula:{body:'dome',lc:[.26,.32,.24],fl:'spikes',nf:13,long:.75},
 Saxifraga:{body:'pad',lc:[.08,.13,.05],fl:'stars',nf:16,fr:.011,stone:.3,red:.62},Silene:{body:'pad',lc:[.1,.22,.05],fl:'dots',nf:15,fr:.009,stone:.5,red:.4},
 'Vaccinium vitis-idaea':{lc:[.05,.13,.035],fl:'berries',nf:7,fr:.009},'Vaccinium myrtillus':{lc:[.24,.13,.05],fl:'none',red:.35},
 Rubus:{lc:[.16,.2,.06],fl:'berries',nf:4,fr:.013,big:1},Ipomoea:{body:'runner',lc:[.1,.26,.07],fl:'trumpets',nf:4,fr:.032,big:1},
 Vigna:{body:'runner',lc:[.13,.3,.07],fl:'cups',nf:5,fr:.014},Tribulus:{body:'runner',lc:[.17,.27,.12],fl:'cups',nf:5,fr:.02},
 Abronia:{body:'runner',lc:[.2,.28,.14],fl:'balls',nf:5,fr:.026},Armeria:{body:'blades',lc:[.12,.24,.08],fl:'balls',nf:8,fr:.014,stalk:1,stone:.35},
 Thymbra:{body:'dome',lc:[.18,.23,.13],fl:'balls',nf:10,fr:.012},Wollastonia:{lc:[.09,.2,.05],fl:'rays',nf:5,fr:.018,big:1},
 Cladonia:{body:'puffs',fl:'none'},Polytrichum:{body:'pad',lc:[.09,.2,.045],fl:'none'},Racomitrium:{body:'pad',lc:[.3,.35,.24],fl:'none'},
 'Trifolium repens':{lc:[.11,.29,.07],fl:'balls',nf:5,fr:.011,stalk:1},Antennaria:{lc:[.3,.36,.27],fl:'balls',nf:4,fr:.009,stalk:1},
 Potentilla:{body:'runner',lc:[.22,.3,.16],fl:'cups',nf:4,fr:.012},Bellis:{lc:[.1,.26,.06],fl:'rays',nf:6,fr:.011,stalk:1},Plantago:{body:'blades',lc:[.11,.25,.07],fl:'spikes',nf:5,long:.5},
 Oxalis:{lc:[.14,.33,.08],fl:'stars',nf:4,fr:.009},Empetrum:{body:'heath',lc:[.1,.2,.06],fl:'berries',nf:5,fr:.006},'Salix herbacea':{lc:[.14,.3,.07],fl:'none'},
 Hylocomium:{body:'pad',lc:[.22,.27,.07],fl:'none'},Fragaria:{lc:[.1,.27,.06],fl:'berries',nf:4,fr:.008},
 Sesuvium:{body:'runner',lc:[.2,.28,.08],fl:'stars',nf:4,fr:.01,fleshy:1}};

const frames=new Map();
/* the frame of a low plant */
export function habit(d){let B=frames.get(d);if(B)return B;const g=d.latin.split(' ')[0],pick=T=>T[d.latin]||T[g];
 B=d.kind==='grass'?{...GBASE,...GRASS[GKIND[g]||'poa']}:d.kind==='reed'?{...(pick(REED)||REED.Phragmites)}:d.kind==='cushion'?{...CBASE,...pick(CUSHION)}:{...FBASE,...(pick(FLOWER)||{})};
 frames.set(d,B);return B}

/* a stroke from a through m to b */
const S=(rk,a,m,b,w,c1,c2,sh,dry,s0,s2,tr=.3,gl=0,grow=0,from=0,reach=1)=>PS(rk,a,m,b,w,c1,c2,sh,dry,s0,s2,tr,gl,grow,from,reach);
/* a small dab round c: r its half-size */
const dab=(rk,c,r,c1,c2,sw,sh=3,flat=0,gl=.3,grow=.5,from=0,reach=1)=>{const h=r*(flat||.8);S(rk,[c[0]-r*.2,c[1]-h,c[2]],c,[c[0]+r*.2,c[1]+h,c[2]],r*1.9,c1,c2,sh,.25,sw,sw,.3,gl,grow,from,reach)};
/* two ways across an axis */
function across(ax){const u=norm(Math.abs(ax[1])>.9?[1,-ax[0]/(ax[1]||1),0]:[ax[2],0,-ax[0]]);return[u,[ax[1]*u[2]-ax[2]*u[1],ax[2]*u[0]-ax[0]*u[2],ax[0]*u[1]-ax[1]*u[0]]]}
/* petals round a heart at c, along the axis ax: n of them, r long, standing up by el (radians from flat; below 0 they hang back), pw broad (of r); each is lit by the way it faces */
function ring(c,ax,r,n,el,pw,col,c2,sw,o={}){if(n>6)n=Math.min(n,r<.035?7:r<.055?9:n);   /* a small head needs no more */
 const[u,v]=across(ax),a0=T()*TAU,ce=Math.cos(el),se=Math.sin(el),in0=o.in||.12,rk=o.rk||FINE;
 for(let i=0;i<n;i++){const a=a0+i*TAU/n+q(-.12,.12),cx=Math.cos(a),sx=Math.sin(a),d=[u[0]*cx+v[0]*sx,u[1]*cx+v[1]*sx,u[2]*cx+v[2]*sx],l=r*q(.86,1.12);
  const e=[c[0]+(d[0]*ce+ax[0]*se)*l,c[1]+(d[1]*ce+ax[1]*se)*l,c[2]+(d[2]*ce+ax[2]*se)*l],b=pt(c,d,r*in0),m=mid(b,e),k=(o.bow===undefined?.14:o.bow)*l;
  const n1=norm([ax[0]*ce*.5+d[0]*.2,Math.abs(ax[1])*ce*.6+.75,ax[2]*ce*.5+d[2]*.2]),cc=L(vary(col,.16),n1,q(.92,1.1));
  S(rk,b,[m[0]+d[0]*k*se+ax[0]*k*ce,m[1]+d[1]*k*se+ax[1]*k*ce,m[2]+d[2]*k*se+ax[2]*k*ce],e,l*pw,cc,c2?L(c2,n1):light(cc),o.sh===undefined?2:o.sh,.15,sw,sw,.5,.2)}}
/* a soft patch of colour that stands for the whole clump far off: the old way of painting a flower */
function farmark(d,x,y,z,hh,col,big=1,reach=1){const c=L(col,UPN(),q(.88,1.12)),c2=light(c);
 for(let k=0;k<(d.spike?1:2);k++){const fx=x+q(-.5,.5),fz=z+q(-.5,.5),t=y+hh*q(.75,1.05);
  if(d.spike)S(0,[fx,t-hh*.5,fz],[fx+q(-.04,.04),t-hh*.2,fz],[fx+q(-.08,.08),t+hh*.1,fz],(.1+hh*.07)*big,c,c2,2,.35,hh*.08,hh*.22,.4,.35,0,FARIN,reach);
  else{const s=(q(.15,.28)+hh*.08)*big;S(0,[fx-s*.5,t,fz],[fx,t+s*.15,fz],[fx+s*.5,t,fz],s,c,c2,3,.3,hh*.18,hh*.18,.4,.4,0,FARIN,reach)}}}

/* A GRASS at (x, z), hh tall, on ground of height at: al the colour of the meadow there. rip: how far its heads are out (0 none, spring; 1 full) */
export function grass(ps,lv,seed,d,x,z,hh,al,n,sv,at,rip){PS=ps;LV=lv;SV=sv;D=mkRng(seed);T=mkRng(seed+lv*7919+1);const B=habit(d),y0=Y=at(x,z),c=L(al,n,q(.95,1.2)),c2=[c[0]*1.22+.01*GLINT[0],c[1]*1.2+.01*GLINT[1],c[2]*1.1];
 if(B.fern)return fern(x,y0,z,hh,al,n);if(B.sasa)return sasa(x,y0,z,hh,al,n);
 const fx=B.turf?.55:.1+.1*hh,a0=D()*TAU;
 const blade=(rk,w,c,c2,k)=>{const a=B.turf?T()*TAU:a0+(k+T()*.8)*2.4,ln=hh*B.fan*q(.35,1.15),bx=x+q(-fx,fx),bz=z+q(-fx,fx),by=(B.turf?at(bx,bz):y0)-.04,bh=hh*q(.7,1.15)*(1-.25*B.fan*(1-B.stiff));
  const dx=Math.cos(a),dz=Math.sin(a),st=lerp(.2,.45,B.stiff);
  S(rk,[bx,by,bz],[bx+dx*ln*st,by+bh*lerp(.72,.56,B.stiff),bz+dz*ln*st],[bx+dx*ln,by+bh*lerp(.86,1,B.stiff),bz+dz*ln],w*(.75+.5*T()),c,c2,1,.45,0,bh*.3,.35,0,1.7)};
 if(!lv){/* the turf the tuft stands in: two low marks of leafage that face the eye, one at its foot and a smaller one toward the next tuft, each as broad as the step between tufts and as high as the grass
   is thick, pointed above and below. They come in between some 14 and 21 units (TURFIN), where the short grass of sward.js goes; from there they are whole and soft, and mark behind
   mark the meadow closes. They stay the longest of the tuft (TURF). Upright, so that none is ever seen end-on: a sliver of a mark flickers through the lens */
  const turf=(rk,mx,mz,th,wd,k,lt)=>{const y=at(mx,mz)+th*.3,dk=[c[0]*k,c[1]*k,c[2]*k];S(rk,[mx,y-th*.5,mz],[mx+q(-.1,.1),y,mz+q(-.1,.1)],[mx,y+th*.5,mz],wd,dk,lt,leafage(2,wd,.03+hh*.04),.3,0,0,.2,0,.25,TURFIN)};
  {const th=Math.min(1,Math.max(.55,hh*1.3))*B.body;turf(TURF*T(),x,z,th,(1.4+th*.65)*q(.8,1.2),q(.82,.92),[c[0]*1.06,c[1]*1.06,c[2]*1.02])}
  {const aa=T()*TAU,o=q(.55,.95),th=Math.min(.9,Math.max(.5,hh*1.1))*B.body;turf(TURF+TURF*T(),x+Math.cos(aa)*o,z+Math.sin(aa)*o,th,(1.15+th*.65)*q(.8,1.2),q(.84,.96),c)}
  for(let k=0;k<B.n;k++)blade(T()*.62,(.035+hh*.055)*B.wide,k%2?c2:c,k%2?[c2[0]*1.12,c2[1]*1.12,c2[2]*1.1]:c2,k);
  /* the heads as one touch each: a sheen of their colour over the meadow */
  if(rip>0&&B.head)for(let i=0;i<B.hn;i++){const h=stalk(B,x,y0,z,hh,i,at);if(h.d>rip)continue;const hc=L(mix3(al,mul(B.hc,.8),.7),UPN(),q(.9,1.1));
   S(.3+.4*T(),along(h.b,h.m,h.t,.62),along(h.b,h.m,h.t,.82),h.t,(.02+hh*.05)*(B.head==='airy'||B.head==='nod'?1.7:B.head==='fingers'||B.head==='flag'?1.3:1),hc,light(hc),2,.6,hh*.2,hh*.33,.5,.1,.6,NEARGO)}
  return}
 const nf=B.fine;for(let k=0;k<nf;k++){const t=q(.86,1.14),cc=[c[0]*t,c[1]*t,c[2]*t*.96];blade(FINE*q(.99,1.005),(.018+hh*.034)*B.wide,cc,[cc[0]*1.2+.01*GLINT[0],cc[1]*1.18+.01*GLINT[1],cc[2]*1.1],k)}
 if(rip>0&&B.head)for(let i=0;i<B.hn;i++){const h=stalk(B,x,y0,z,hh,i,at);if(h.d<=rip)ear(B,h,hh,al)}}
/* where a stem of the grass stands, the same at both levels */
function stalk(B,x,y0,z,hh,i,at){const f=B.turf?.5:.1,a=D()*TAU,b=[x+qd(-f,f),0,z+qd(-f,f)],h=hh*B.tall*qd(.88,1.08),ln=hh*B.fan*qd(.2,.55),dd=D();b[1]=(B.turf?at(b[0],b[2]):y0)-.04;
 return{b,a,h,d:dd,m:[b[0]+Math.cos(a)*ln*.3,b[1]+h*.56,b[2]+Math.sin(a)*ln*.3],t:[b[0]+Math.cos(a)*ln,b[1]+h,b[2]+Math.sin(a)*ln]}}
function ear(B,s,hh,al){const sc=L(mix3(al,B.hc,.45),[0,.8,0]),hc=L(mix3(al,mul(B.hc,.8),.75),UPN()),P=t=>along(s.b,s.m,s.t,t),sw=t=>hh*.33*t,w=.008+hh*.008;
 S(FINE,s.b,s.m,s.t,w*1.5,sc,sc,1,.1,0,sw(1),.3);
 const tw=(p,d,l,w,t,c,sh=2)=>S(FINE*q(.99,1.005),p,[p[0]+d[0]*l*.5,p[1]+d[1]*l*.5+l*.05,p[2]+d[2]*l*.5],[p[0]+d[0]*l,p[1]+d[1]*l,p[2]+d[2]*l],w*.75,c,light(c),sh,.45,sw(t),sw(t),.5,.1),C=()=>vary(hc,.3);
 const out=(k=1)=>{const a=T()*TAU;return[Math.cos(a)*k,0,Math.sin(a)*k]};
 switch(B.head){
 case'airy':for(let i=0;i<7;i++){const t=q(.58,.98),d=out(.8);d[1]=q(.3,.8);tw(P(t),d,hh*q(.12,.24)*(1.25-t*.7),.012+hh*.02,t,C())}break;
 case'plume':for(let i=0;i<4;i++){const t=.72+i*.075,d=out(.2);d[1]=.9;tw(P(t),d,hh*.15,.02+hh*.035,t,C())}break;
 case'brush':for(let i=0;i<5;i++){const t=.7+i*.065,d=out(.45);d[1]=.8;tw(P(t),d,hh*.1,.014+hh*.022,t,C())}break;
 case'fingers':{const n=B.fingers,a0=T()*TAU;for(let i=0;i<n;i++){const a=a0+i*TAU/n,u=n>3?1.1:2;tw(s.t,norm([Math.cos(a),u,Math.sin(a)]),hh*(n>3?.16:.2),.012+hh*.016,1,C())}}break;
 case'flag':{const a=s.a+1.2;for(let i=0;i<2;i++)tw(P(1-i*.14),[Math.cos(a),.12,Math.sin(a)],.07+hh*.12,.02+hh*.045,1-i*.14,C(),0)}break;
 case'nod':for(let i=0;i<7;i++){const t=.6+i*.06,p=P(t),d=out(.5),e=pt(p,d,hh*.14);e[1]+=hh*.02;S(FINE,p,[mid(p,e)[0],e[1]+hh*.03,mid(p,e)[2]],e,.006+hh*.005,sc,sc,1,.2,sw(t),sw(t));tw(e,[d[0]*.3,-.9,d[2]*.3],.04+hh*.07,.014+hh*.022,t,C())}break;
 case'tuft':for(let i=0;i<5;i++){const t=.56+i*.1,p=P(t),d=out(.7);d[1]=-.15;tw(p,d,hh*.1,.022+hh*.03,t,C());d[1]=-.7;tw(p,d,hh*.1,.016+hh*.02,t,C())}break;
 case'dark':for(let i=0;i<3;i++){const t=.8+i*.1,d=out(.3);d[1]=.9;tw(P(t),d,.05+hh*.07,.016+hh*.03,t,C())}}}
/* a sword fern: fronds that rise from one crown and arch over, leaflets on both sides */
function fern(x,y,z,hh,al,n){const a0=D()*TAU,nf=5;for(let i=0;i<nf;i++){const a=a0+i*TAU/nf+qd(-.3,.3),l=hh*qd(.8,1.15),dx=Math.cos(a),dz=Math.sin(a),b=[x,y-.03,z],t=[x+dx*l*.75,y+l*.62,z+dz*l*.75],m=[x+dx*l*.34,y+l*.52,z+dz*l*.34],c=L(mix3(al,[.1,.26,.06],.6),[dx*.4,.8,dz*.4],qd(.85,1.2));
  if(!LV)S(.15+.12*i,b,m,t,.04+hh*.085,c,light(c),2,.45,0,hh*.2,.5,0,1);
  else for(let k=0;k<7;k++){const f=.25+k*.11,p=along(b,m,t,f),s=k%2?1:-1,ll=l*.17*(1.3-f);S(FINE,p,[p[0]-dz*s*ll*.5+dx*ll*.2,p[1]+ll*.1,p[2]+dx*s*ll*.5+dz*ll*.2],[p[0]-dz*s*ll+dx*ll*.4,p[1]-ll*.15,p[2]+dx*s*ll+dz*ll*.4],.02+ll*.28,vary(light(c),.25),light(light(c)),2,.2,hh*.2*f,hh*.2*f,.5)}}}
/* a bamboo grass: thin canes with broad leaves that spread from their tops, pale along the edge */
function sasa(x,y,z,hh,al,n){for(let i=0;i<3;i++){const a=D()*TAU,b=[x+qd(-.3,.3),y-.03,z+qd(-.3,.3)],h=hh*qd(.5,1),t=[b[0]+Math.cos(a)*h*.15,y+h*.82,b[2]+Math.sin(a)*h*.15],nl=4,a1=D()*TAU,m0=mid(b,t);
  if(!LV){const k=L(mix3(al,[.3,.3,.1],.5),[0,.6,0],.8);S(.5,b,mid(b,t),t,.012+hh*.008,k,k,1,.3,0,h*.12)}
  for(let k=0;k<nl;k++){const p=along(b,m0,t,1-.17*k),aa=a1+k*2.4+qd(-.3,.3),l=h*qd(.34,.5),dx=Math.cos(aa),dz=Math.sin(aa),e=[p[0]+dx*l*.9,p[1]+l*qd(.05,.6),p[2]+dz*l*.9],m=[p[0]+dx*l*.45,p[1]+l*.4,p[2]+dz*l*.45],c=L(mix3(al,[.11,.24,.06],.6),[dx*.4,.85,dz*.4],qd(.85,1.2));
   if(!LV)S(.08+.07*k+.1*i,p,m,e,l*.36,c,light(c),2,.15,h*.12,h*.2,.45,0,.6);
   else S(FINE,p,[m[0]-dz*l*.1,m[1]+.005,m[2]+dx*l*.1],e,l*.04,light(light(c)),L([.4,.42,.2],[0,.9,0]),2,.4,h*.12,h*.2,.4)}}}

/* A REED: one culm at (x, z), hh tall. REACH: it stands taller than the grass and shows further off */
export function reed(ps,lv,seed,d,x,z,hh,col,sv,at,rip){PS=ps;LV=lv;SV=sv;D=mkRng(seed);T=mkRng(seed+lv*7919+1);const B=habit(d),y=at(x,z)-.05,st=B.stout||1,R=1.3;Y=Math.max(y,0)+1;
 const a=D()*TAU,ln=hh*B.lean*qd(.5,1.5),b=[x,y,z],t=[x+Math.cos(a)*ln,y+hh,z+Math.sin(a)*ln],m=[x+Math.cos(a)*ln*.3,y+hh*.54,z+Math.sin(a)*ln*.3],sw=hh*.2,c=L(col,UPN(),qd(.8,1.15)),c2=mul(c,1.3),w=(.02+hh*.012)*st;
 const r0=D()*.45;   /* some culms let go before others, whole: a bed far off is thinner, not a bed of stumps */
 if(!lv)S(r0,b,m,t,w*1.6,mul(c,.85),c,1,.2,0,sw,.5,0,1,0,R);
 if(B.leaf==='straight')for(let i=0;i<(lv?3:2);i++){const aa=T()*TAU,l=hh*q(.7,1.02),o=hh*q(.06,.22),cc=vary(c,.25);S(lv?FINE:r0+.1*i,[x+q(-.08,.08),y,z+q(-.08,.08)],[x+Math.cos(aa)*o*.35,y+l*.58,z+Math.sin(aa)*o*.35],[x+Math.cos(aa)*o,y+l,z+Math.sin(aa)*o],(.03+hh*.017)*(lv?.7:1),cc,mul(cc,1.3),1,.3,0,sw,.6,0,1,0,R)}
 else if(B.leaf==='ranks'){const nl=lv?5:3;for(let i=0;i<nl;i++){const f=lv?q(.3,.88):.36+i*.2,p=along(b,m,t,f),aa=a+(i%2?.5:-.5)+q(-.5,.5)+(st>1?i%2*Math.PI:0),l=hh*q(.16,.25)*st,cc=vary(c,.25);
   S(lv?FINE:r0+.12+.08*i,p,[p[0]+Math.cos(aa)*l*.5,p[1]+l*.42,p[2]+Math.sin(aa)*l*.5],[p[0]+Math.cos(aa)*l,p[1]+l*(st>1?-.05:.2),p[2]+Math.sin(aa)*l],(.025+l*.09)*(lv?.8:1.15),cc,mul(cc,1.3),2,.25,sw*f,sw*(f+.25),.6,0,.8,0,R)}}
 const hc=L(B.hc||col,UPN(),q(.9,1.15));
 if(B.head==='club'){if(D()<.6*rip){const e=[t[0],t[1]+hh*.02,t[2]],f=along(b,m,t,.86),g=mid(f,e),hh2=hc;if(!lv)S(r0*.7,f,g,e,.06+hh*.018,hh2,mul(hh2,1.5),0,.1,sw*.86,sw,.1,0,.5,0,R);else S(FINE,e,[e[0],e[1]+hh*.03,e[2]],[e[0],e[1]+hh*.07,e[2]],.012,c,c,1,.2,sw,sw)}}
 else if(B.head==='mop'){const n=lv?24:7,r=hh*.19;for(let i=0;i<n;i++){const aa=T()*TAU,u=q(-.25,1),o=Math.sqrt(Math.max(.1,1-u*u*.8)),cc=L(mix3(col,[.36,.42,.14],.4),[Math.cos(aa)*o,.4+u*.5,Math.sin(aa)*o],q(.85,1.2)),e=[t[0]+Math.cos(aa)*o*r*1.15,t[1]+u*r,t[2]+Math.sin(aa)*o*r*1.15];
   S(lv?FINE:r0+.06*i,t,[mid(t,e)[0],mid(t,e)[1]+r*.22,mid(t,e)[2]],e,lv?.008+hh*.003:.04+hh*.015,cc,light(cc),lv?1:2,lv?.15:.6,sw,sw*1.25,.7,.1,.6,lv?0:NEARGO,R)}}
 else if(D()<rip){const la=a+qd(-.3,.3),l=hh*.17*st,n=lv?6:2;for(let i=0;i<n;i++){const k=lv?q(0,.8):i*.35,p=[t[0],t[1]-l*(.5-k*.9),t[2]],aa=la+q(-.5,.5)*(lv?2:.6),e=[p[0]+Math.cos(aa)*l*.45,p[1]+l*(st>1?.6:.34),p[2]+Math.sin(aa)*l*.45],cc=vary(hc,.3);
   S(lv?FINE:r0*.7+.08*i,p,[mid(p,e)[0],mid(p,e)[1]+l*.14,mid(p,e)[2]],e,lv?l*.13:l*.34,cc,light(cc),2,lv?.45:.6,sw,sw*1.3,.7,.15,.5,lv?0:NEARGO,R)}}}

/* THE LEAVES of a flower, at the foot or up the stem s */
function leaves(B,s,hh,h,first){const lc=mix3(B.lc,GR,.25),n=B.leaves||0,w=B.lw,ll=B.ll*h,sw=h*.2,C=(dn=[0,.8,0],k=q(.85,1.2))=>L(vary(lc,.2),dn,k),lv=LV;
 const blade=(rk,a,l,up,wd,c,b=s.b,s0=0,droop=0)=>{const dx=Math.cos(a),dz=Math.sin(a),e=[b[0]+dx*l*(1-up*.75),b[1]+l*up-droop*l,b[2]+dz*l*(1-up*.75)],m=[b[0]+dx*l*.4*(1-up*.6),b[1]+l*(up*.62+.1),b[2]+dz*l*.4*(1-up*.6)];S(rk,b,m,e,wd,c,light(c),2,.2,s0,s0+(lv?.1:.12)*l,.5,0,.4)};
 switch(B.lf){
 case'strap':case'sword':{const k=B.lf==='sword'?.96:.78,nn=n||4;if(!lv){if(first)for(let i=0;i<Math.min(nn,4);i++)blade(.25+.12*i,T()*TAU,ll*q(.75,1.1),k*q(.85,1.02),.012+ll*w*1.2,C(),s.b,0,B.lf==='sword'?0:.12)}
   else for(let i=0;i<nn-1;i++)blade(FINE,T()*TAU,ll*q(.7,1.1),k*q(.8,1.02),.01+ll*w,C(),s.b,0,B.lf==='sword'?0:.12)}break;
 case'rosette':if(!lv){if(first)for(let i=0;i<2;i++)blade(LEAF-.1*i,T()*TAU,ll*q(.8,1.1),.3,.02+ll*w*1.2,C())}else for(let i=0;i<(first?5:2);i++)blade(FINE,T()*TAU,ll*q(.7,1.15),q(.15,.5),.01+ll*w,C());break;
 case'broad':if(!lv){for(let i=0;i<(first?3:1);i++)blade(.35+.12*i,T()*TAU,ll*q(.8,1.1),q(.35,.7),.02+ll*w,C(),along(s.b,s.m,s.t,first&&h>.6?.08+.14*i:0),0,.08)}
   else for(let i=0;i<2;i++)blade(FINE,T()*TAU,ll*q(.5,.8),q(.3,.7),.01+ll*w*.8,C(),along(s.b,s.m,s.t,h>.6?q(.1,.6):0));break;
 case'mat':if(!lv){if(first)for(let i=0;i<3;i++){const a=T()*TAU,r=q(.05,.22),c=C();dab(.35+.12*i,[s.b[0]+Math.cos(a)*r,s.b[1]+hh*.3,s.b[2]+Math.sin(a)*r],.09+hh*.35,c,light(c),0,0,.45,0)}}
   else for(let i=0;i<(first?5:2);i++)blade(FINE,T()*TAU,.03+ll*q(.4,.7),q(.1,.5),.02+ll*.22,C(),[s.b[0]+q(-.1,.1),s.b[1]+hh*.1,s.b[2]+q(-.1,.1)]);break;
 case'feather':if(!lv){if(first||n)for(let i=0;i<2;i++)blade(LEAF-.1*i,T()*TAU,ll*q(.7,1.1),q(.4,.7),.03+ll*.3,C(),n?along(s.b,s.m,s.t,.12+.25*i):s.b)}
   else for(let i=0;i<(first?5:2);i++){const f=T()<.6?q(0,.15):q(.15,.5);blade(FINE,T()*TAU,ll*q(.3,.75),q(.3,.8),.007+ll*.045,C(),along(s.b,s.m,s.t,f),sw*f)}break;
 case'lobed':if(!lv){for(let i=0;i<(first?2:1);i++)blade(LEAF-.12*i,T()*TAU,ll*q(.6,1),q(.4,.75),.02+ll*.32,C(),along(s.b,s.m,s.t,q(0,.35)))}
   else for(let i=0;i<(first?2:1);i++){const a=T()*TAU,p=along(s.b,s.m,s.t,q(.05,.5)),l=ll*q(.45,.7),e=[p[0]+Math.cos(a)*l,p[1]+l*.5,p[2]+Math.sin(a)*l],c=C();S(FINE,p,mid(p,e),e,.008,c,c,1,.2,sw*.3,sw*.35);
    for(let k=0;k<5;k++){const aa=a+(k-2)*.62;blade(FINE,aa,l*.55,.15,.008+l*.15,vary(c,.2),e,sw*.35)}}break;
 case'stem':{const nn=n||4;if(!lv){for(let i=0;i<(n>4?3:2);i++){const f=.12+.5*(i+T()*.6)/(n>4?3:2);blade(LEAF-.1*i,T()*TAU,ll*q(.8,1.1),q(.4,.7),.012+ll*w*1.2,C(),along(s.b,s.m,s.t,f),sw*f)}}
   else for(let i=0;i<nn;i++){const f=.08+.55*(i+T()*.5)/nn;blade(FINE,i*2.4+T(),ll*q(.7,1.1)*(1.15-f*.6),q(.3,.65),.008+ll*w,C(),along(s.b,s.m,s.t,f),sw*f)}}}}

let GR=GREEN;   /* the green of the meadow where the plant stands: its own leaf leans a little to it */
/* A FLOWER: a clump of them at (x, z), hh tall. al: the colour of the meadow there */
export function flower(ps,lv,seed,d,x,z,hh,col,al,sv,at){PS=ps;LV=lv;SV=sv;GR=al;D=mkRng(seed);T=mkRng(seed+lv*7919+1);const B=habit(d),y0=Y=at(x,z);
 if(B.head==='silver')return silver(x,y0,z,hh,col,al);
 if(!lv)farmark(d,x,y0,z,hh,col);
 const n=Math.max(1,Math.round(B.st*qd(.7,1.3))),a0=D()*TAU,sp=Math.min(.5,.06+.07*B.st+hh*.06);
 for(let k=0;k<n;k++){const a=a0+k*2.4,o=k?sp*Math.sqrt(k/n)*qd(.7,1.2):0,h=hh*(k?qd(.68,1.02):1),la=D()*TAU,ln=h*qd(.04,.2),b=[x+Math.cos(a)*o,0,z+Math.sin(a)*o];b[1]=at(b[0],b[2])-.03;
  const s={b,h,la,m:[b[0]+Math.cos(la)*ln*.3,b[1]+h*.54,b[2]+Math.sin(la)*ln*.3],t:[b[0]+Math.cos(la)*ln,b[1]+h,b[2]+Math.sin(la)*ln]},sw=h*.2;
  const stc=L(B.sc||mix3(B.lc,[.2,.26,.08],.4),[SUNH[0]*.4,.6,SUNH[2]*.4],qd(.8,1.1));
  /* from a little way off the stems of small flowers are lost in the grass, and the first two stems show the leaf of the clump */
  const r1=D();if(!lv){if(h>.16)S(LEAF-.1*r1,s.b,s.m,s.t,(.009+h*.009)*B.stem,stc,mul(stc,1.2),1,0,0,sw,.3,0,.6)}
  if(B.lf!=='none'&&(lv||k<2))leaves(B,s,hh,h,!k);
  blooms(B,s,h,col,stc,sw)}}
/* the heads of one stem. At level 0 each is one dab or one flick; at level 1 its petals */
function blooms(B,s,h,col,stc,sw){const lv=LV,r0=B.r*HK,up=UPN();
 if(B.head==='spike')return spike(B,s,h,col,stc,sw);
 /* where the heads are: the top of the stem, and for more than one the ends of small branches off it (top: all from its top) */
 for(let i=0;i<B.per;i++){const f=B.top?1:i?1-.38*Math.pow(D(),1.3):1,p=along(s.b,s.m,s.t,f),a=s.la+i*2.4+D(),l=B.per>1?(i||B.top?h*qd(.07,.16)+r0*.8:0):0,c=[p[0]+Math.cos(a)*l,p[1]+l*(B.top?(B.nod?.1:.5):1.1)+(B.top?0:(1-f)*h*.5),p[2]+Math.sin(a)*l],r=r0*qd(.85,1.15);
  const t1=D()*TAU,tl=qd(.1,.45),ax=norm([Math.cos(t1)*tl+SUNH[0]*.35,1,Math.sin(t1)*tl+SUNH[2]*.35]);
  if(l&&lv)S(FINE,p,[mid(p,c)[0],mid(p,c)[1]+l*.12,mid(p,c)[2]],c,.006+h*.003,stc,stc,1,.2,sw*f,sw);
  const cc=L(col,up,q(.9,1.12)),hc=L(B.hub,up);
  if(!lv){/* from a little way off: one dab, flat or round or long by what it is. It goes as the petals come */
   const rk=BODY+.3*(i/B.per),sh=B.head==='umbel'?.35:B.head==='ball'||B.head==='cotton'?.95:B.head==='bell'||B.head==='trumpet'||B.head==='iris'?1.1:B.up>.6?1:.62,k=B.head==='umbel'?.95:B.head==='iris'?.75:B.head==='spider'?.8:B.head==='hood'?1.5:B.head==='bell'?1.1:1;
   const p2=B.nod||B.head==='bell'?[c[0],c[1]-r*.8,c[2]]:c;dab(rk,p2,r*k,cc,B.c2?L(B.c2,up):light(cc),sw,B.head==='umbel'||B.head==='spider'?0:3,sh,.4,.9,NEARGO);
   if(B.head==='rays'&&r>.04)dab(LEAF,pt(c,ax,r*.12),r*B.hr,hc,hc,sw,3,.6,.1,.3,NEARGO);
   if(B.head==='hood')dab(BODY,[c[0],c[1]-r*.2,c[2]],r*.4,L([.75,.75,.2],up),L([.8,.8,.3],up),sw,3,1.6,.1);
   continue}
  switch(B.head){
  case'rays':{if(B.cone){ring(c,ax,r,B.n,B.up,B.pw,col,0,sw);const e=pt(c,ax,r*.5);S(FINE,pt(c,ax,-r*.1),pt(c,ax,r*.2),e,r*B.hr*2,hc,light(hc),0,.2,sw,sw)}
   else{ring(c,ax,r,B.n,B.up,B.pw,col,B.c2,sw);dab(FINE,pt(c,ax,r*.1),r*B.hr,hc,light(hc),sw,3,.75,.1)}}break;
  case'cup':{const A=B.nod?norm([Math.cos(a)*.7,-B.nod,Math.sin(a)*.7]):ax,c0=B.nod?[c[0],c[1]-r*.2,c[2]]:c;
   if(B.back){/* petals bent back over a hanging heart */const q0=[c[0],c[1]-r*.7,c[2]];S(FINE,c,[c[0]+Math.cos(a)*r*.25,c[1]+r*.1,c[2]+Math.sin(a)*r*.25],q0,.008+r*.08,stc,stc,1,.2,sw,sw);ring(q0,[0,1,0],r,B.n,B.up,B.pw,col,B.c2,sw,{bow:.3});dab(FINE,[q0[0],q0[1]-r*.15,q0[2]],r*B.hr*1.3,hc,hc,sw,3,1.2,.1)}
   else{ring(c0,A,r,B.n,B.up,B.pw,col,B.c2,sw,{sh:B.pw>.75?3:2,in:.2,bow:-.1});dab(FINE,pt(c0,A,r*.18),r*B.hr,hc,light(hc),sw,3,.8,.1)}}break;
  case'ball':{for(let k=0;k<B.n;k++){const u=lerp(-.35,1,(k+.5)/B.n),aa=k*2.4,o=Math.sqrt(1-u*u),dr=[Math.cos(aa)*o,u*(B.flat||1),Math.sin(aa)*o],l=r*(B.shag?q(.8,1.35):q(.85,1.1)),e=pt(c,dr,l),pc=L(vary(col,.25),norm([dr[0],dr[1]+.3,dr[2]]),q(.85,1.1));
    S(FINE,pt(c,dr,l*(B.thin?.1:.25)),[mid(c,e)[0],mid(c,e)[1]+l*.12,mid(c,e)[2]],e,B.thin?r*.1:r*(B.shag?.35:.6),pc,light(pc),B.thin?1:2,.2,sw,sw,.5,.2);if(B.thin)dab(FINE,e,r*.09,L([.95,.75,.2],up),L([.98,.8,.3],up),sw)}}break;
  case'cotton':{const bb=[c[0],c[1],c[2]];for(let k=0;k<B.n;k++){const aa=T()*TAU,e=[bb[0]+Math.cos(aa)*r*.7,bb[1]-r*q(.6,1.6),bb[2]+Math.sin(aa)*r*.7],pc=L(vary(col,.12),[Math.cos(aa)*.5,.6,Math.sin(aa)*.5]);S(FINE,bb,[mid(bb,e)[0]+Math.cos(aa)*r*.4,bb[1]-r*.15,mid(bb,e)[2]+Math.sin(aa)*r*.4],e,r*.75,pc,light(pc),2,.5,sw,sw,.7,.2)}}break;
  case'spray':for(let k=0;k<3;k++)dab(FINE,[c[0]+q(-1,1)*r*2,c[1]+q(-.5,.5)*r*2,c[2]+q(-1,1)*r*2],r*1.4,cc,light(cc),sw,3,.7);break;
  case'bell':{/* hanging bells: each a short skirt, broader at its foot, with a lighter lip */const b1=[c[0],c[1]-r*2.1,c[2]],m1=[c[0],c[1]-r,c[2]];S(FINE,c,m1,b1,r*2,mul(cc,.8),cc,0,0,sw,sw,.5,.2);
    ring([c[0],c[1]-r*1.9,c[2]],[0,-1,0],r*1.25,4,.25,.7,mix3(col,GLINT,.12),0,sw);if(B.hairs)for(let k=0;k<3;k++){const aa=T()*TAU;S(FINE,c,[c[0]+Math.cos(aa)*r,c[1]+r,c[2]+Math.sin(aa)*r],[c[0]+Math.cos(aa)*r*2.6,c[1]+r*2,c[2]+Math.sin(aa)*r*2.6],.008,cc,light(cc),1,.4,sw,sw)}}break;
  case'umbel':{const n=B.rays,foot=[c[0],c[1]-r*(B.flat?.9:.7),c[2]];for(let k=0;k<n;k++){const aa=k*2.4,o=Math.sqrt((k+.3)/n),e=[c[0]+Math.cos(aa)*o*r,c[1]+(1-o*o)*B.dome*r,c[2]+Math.sin(aa)*o*r],pc=L(vary(col,.2),[Math.cos(aa)*o*.6,.8,Math.sin(aa)*o*.6]);
    S(FINE,foot,[mid(foot,e)[0],mid(foot,e)[1]-r*.06,mid(foot,e)[2]],e,.008+r*.03,stc,stc,1,.2,sw,sw);dab(FINE,e,r*.2,pc,light(pc),sw,3,.6)}}break;
  case'spider':{/* narrow petals that spread and curl back, and long threads between them */ring(c,ax,r*.9,B.n,.15,.13,col,0,sw,{bow:.5,in:.05});const tc=L(mix3(col,[.98,.6,.5],.3),up);for(let k=0;k<6;k++){const aa=k*1.05+T()*.4,e=[c[0]+Math.cos(aa)*r*1.25,c[1]+r*q(.3,.75),c[2]+Math.sin(aa)*r*1.25];S(FINE,c,[c[0]+Math.cos(aa)*r*.8,c[1]+r*.05,c[2]+Math.sin(aa)*r*.8],e,.007,tc,light(tc),1,.2,sw,sw)}}break;
  case'trumpet':{const A=B.nod?norm([Math.cos(a),lerp(.4,-.9,B.nod),Math.sin(a)]):norm([Math.cos(a)*.6,1,Math.sin(a)*.6]),l=r*B.long,e=B.crown?c:pt(c,A,l*.6);if(!B.crown)S(FINE,pt(c,A,-l*.3),pt(c,A,l*.2),pt(e,A,r*.3),r*.75,mul(cc,.75),cc,1,0,sw,sw,.5,.2);
    ring(e,A,r,B.n,B.up,.42,col,0,sw);if(B.crown)S(FINE,c,pt(c,A,r*.5),pt(c,A,r),r*.8,hc,light(hc),0,0,sw,sw,.4,.2);else dab(FINE,pt(e,A,r*.15),r*B.hr,hc,hc,sw)}break;
  case'iris':{const g=L(GOLD,up);for(let k=0;k<3;k++){const aa=a+k*TAU/3,dx=Math.cos(aa),dz=Math.sin(aa),pc=L(vary(col,.15),[dx*.5,.7,dz*.5]);S(FINE,c,[c[0]+dx*r*.75,c[1]+r*.3,c[2]+dz*r*.75],[c[0]+dx*r*1.25,c[1]-r*.65,c[2]+dz*r*1.25],r*.75,pc,light(pc),2,.1,sw,sw,.5,.2);
     S(FINE,pt(c,[dx,.5,dz],r*.15),pt(c,[dx,.42,dz],r*.4),pt(c,[dx,.2,dz],r*.65),r*.14,g,g,2,.1,sw,sw);const a2=aa+TAU/6,e=[c[0]+Math.cos(a2)*r*.35,c[1]+r*1.05,c[2]+Math.sin(a2)*r*.35];S(FINE,c,[c[0]+Math.cos(a2)*r*.4,c[1]+r*.5,c[2]+Math.sin(a2)*r*.4],e,r*.32,light(pc),pc,2,.1,sw,sw,.5,.2)}}break;
  case'hood':{/* a white hood round a pale club */const A=[Math.cos(a),0,Math.sin(a)],w=L(col,[A[0]*-.4,.8,A[2]*-.4]),b1=[c[0]-A[0]*r*.4,c[1]-r*1.6,c[2]-A[2]*r*.4];S(FINE,b1,[c[0]-A[0]*r*.6,c[1]-r*.1,c[2]-A[2]*r*.6],[c[0]-A[0]*r*.1,c[1]+r*1.5,c[2]-A[2]*r*.1],r*1.5,w,light(w),2,.05,sw,sw,.5,.2);
    const y=L([.62,.66,.2],up);S(FINE,[c[0],c[1]-r*1.2,c[2]],[c[0],c[1]-r*.4,c[2]],[c[0],c[1]+r*.5,c[2]],r*.42,y,light(y),0,0,sw,sw)}}}}
/* a spike: a flick of colour along the top of the stem; near by its florets, larger below and buds at the tip */
function spike(B,s,h,col,stc,sw){const lv=LV,up=UPN(),f0=1-B.len,len=B.len*h,wd=B.w*len*(HK*.75),P=t=>{const p=along(s.b,s.m,s.t,t);if(B.arch){const k=Math.max(0,(t-f0)/B.len);p[0]+=Math.cos(s.la)*len*.45*k*k;p[2]+=Math.sin(s.la)*len*.45*k*k;p[1]-=len*.3*k*k}return p};
 const base=B.c2||(B.pale?mix3(col,[.95,.92,.92],B.pale):0),colAt=t=>base?mix3(base,col,Math.min(1,Math.max(0,(t-f0)/B.len*1.6-.2))):col;
 const bar=(a,m,b,w,k)=>{const c=L(colAt(f0+.1),up,q(.9,1.1)),c2=L(col,up,q(1,1.2));S(BODY+k,a,m,b,w,base?c:mul(c2,.85),c2,2,B.open?.55:.3,sw*f0,sw,.45,.3,.6,NEARGO)};
 const flo=(p,aa,r,t)=>{const dx=Math.cos(aa),dz=Math.sin(aa),c=L(vary(colAt(t),.2),norm([dx*.4,.9,dz*.4]),q(.86,1.14)),sg=sw*t;
  if(B.fl==='bell')S(FINE,p,[p[0]+dx*r*.7,p[1]+r*.12,p[2]+dz*r*.7],[p[0]+dx*r*1.15,p[1]-r*.85,p[2]+dz*r*1.15],r*.72,mul(c,.85),light(c),0,0,sg,sg,.5,.25);
  else if(B.fl==='brush')S(FINE,p,[p[0]+dx*r*.5,p[1]+r*.5,p[2]+dz*r*.5],[p[0]+dx*r*.95,p[1]+r*1.15,p[2]+dz*r*.95],r*.42,c,light(c),2,.25,sg,sg,.5,.25);
  else if(B.fl==='star'){const e=[p[0]+dx*r*.6,p[1]+r*.2,p[2]+dz*r*.6];ring(e,norm([dx,.6,dz]),r*.62,4,.15,.5,col,0,sg)}
  else{const e=[p[0]+dx*r*.5,p[1]+r*.12,p[2]+dz*r*.5];dab(FINE,e,r*(B.open?.5:.42),c,light(c),sg,3,.85,.25,0)}};
 if(B.arms){/* branches, each a small spike: a goldenrod's plume, an asphodel's candelabra, a mustard's dome */
  for(let i=0;i<B.arms+1;i++){const t=i?f0+(i-1)/B.arms*B.len*.8:f0,p=P(t),aa=s.la+i*2.4,l=len*(i?qd(.4,.62)*(1.15-.6*(i-1)/B.arms):1),ri=B.fl==='brush'?.45:1.15,e=i?[p[0]+Math.cos(aa)*l*.62,p[1]+l*ri*.85,p[2]+Math.sin(aa)*l*.62]:s.t,m=[lerp(p[0],e[0],.6),lerp(p[1],e[1],.62)+(i?l*.06:0),lerp(p[2],e[2],.6)],w=len*B.w*(i?.55:.7);
   if(!lv)bar(p,m,e,w,.04*i);else{S(FINE,p,m,e,.006+h*.004,stc,stc,1,.2,sw*t,sw);for(let k=0;k<5;k++){const f=.25+k*.17;flo(along(p,m,e,f),k*2.4+T(),w*(.62-.3*f)*1.2,lerp(t,1,f))}}}
  return}
 if(B.whorls){for(let i=0;i<B.whorls;i++){const t=f0+(i+.6)/B.whorls*B.len,p=P(Math.min(1,t)),r=wd*(1.25-.6*i/B.whorls);if(!lv){const c=L(col,up,q(.9,1.12));dab(BODY+.05*i,p,r,c,light(c),sw*t,0,.5,.3,.5,NEARGO)}else for(let k=0;k<7;k++)flo(p,k*TAU/7+T()*.4,r*.95,t)}return}
 if(!lv){bar(P(f0),P(f0+B.len*.5),P(1.02),wd*(B.open?1.3:1.7),0);if(B.wool){const c=L([.6,.55,.5],up);S(LEAF,P(f0),P(f0+.2),P(.9),wd*1.2,c,c,3,.5,sw*.5,sw)}return}
 const n=B.dense?15:B.open?9:14;for(let i=0;i<n;i++){const u=(i+.5)/n,t=f0+u*B.len,aa=B.side?s.la+q(-.9,.9):i*2.4+T()*.5;flo(P(Math.min(1,t)),aa,wd*lerp(1.2,.45,u*u)*q(.88,1.12)*(B.open?1.15:1),t)}
 const c=L(mix3(col,B.lc,.35),up,.9);S(FINE,P(.93),P(1),pt(P(1),[0,1,0],len*.05),wd*.5,c,c,2,.2,sw,sw)}
/* silver grass: a tussock of long arching blades, and over it fans of silver threads that lean with the wind */
function silver(x,y,z,hh,col,al){const lv=LV,n=3,a0=D()*TAU,R=1.3;
 for(let i=0;i<(lv?7:4);i++){const a=T()*TAU,l=hh*q(.6,.85),c=L(mix3(al,[.5,.44,.22],.35),[Math.cos(a)*.3,.8,Math.sin(a)*.3],q(.8,1.15));S(lv?FINE:.12+.13*i,[x+q(-.12,.12),y-.04,z+q(-.12,.12)],[x+Math.cos(a)*l*.28,y+l*.75,z+Math.sin(a)*l*.28],[x+Math.cos(a)*l*.75,y+l*.6,z+Math.sin(a)*l*.75],.02+hh*(lv?.012:.026),c,light(c),1,.35,0,hh*.2,.5,0,.8,0,R)}
 for(let k=0;k<n;k++){const a=a0+k*2.1,ln=hh*qd(.12,.3),b=[x+qd(-.2,.2),y-.04,z+qd(-.2,.2)],h=hh*qd(.85,1.08),t=[b[0]+Math.cos(a)*ln,y+h*.86,b[2]+Math.sin(a)*ln],st=L([.5,.44,.28],[0,.8,0]),sw=hh*.24,wa=a0+qd(-.5,.5),r0=.1*k;
  if(!lv){S(.35+r0,b,[b[0]+Math.cos(a)*ln*.3,y+h*.48,b[2]+Math.sin(a)*ln*.3],t,.02+hh*.012,st,mul(st,1.3),1,.2,0,sw,.5,0,.7,0,R);
   for(let i=0;i<2;i++){const aa=wa+(i-.5)*.9,l=hh*.22,c=L(col,UPN(),q(.9,1.1));S(r0+.12*i,[t[0],t[1]-hh*.04,t[2]],[t[0]+Math.cos(aa)*l*.22,t[1]+l*.55,t[2]+Math.sin(aa)*l*.22],[t[0]+Math.cos(aa)*l*.75,t[1]+l*.85,t[2]+Math.sin(aa)*l*.75],hh*.075,c,light(c),2,.6,sw,sw*1.4,.7,.2,.4,NEARGO,R)}}
  else for(let i=0;i<9;i++){const aa=wa+(i/8-.5)*2.1,l=hh*q(.18,.27),c=L(vary(col,.15),UPN(),q(.9,1.15));S(FINE,[t[0],t[1]-hh*.05+i*.008,t[2]],[t[0]+Math.cos(aa)*l*.25,t[1]+l*.6,t[2]+Math.sin(aa)*l*.25],[t[0]+Math.cos(aa)*l*.8,t[1]+l*.8,t[2]+Math.sin(aa)*l*.8],.01+hh*.006,c,light(c),2,.4,sw,sw*1.45,.8,.2)}}}

/* A CUSHION at (x, z), hh high and some half a metre across; rc, rs: the way its row runs, where it grows in rows (lavender); stone: the colour of the stone it sits on */
export function cushion(ps,lv,seed,d,x,z,hh,col,al,sv,at,rc,rs,stone){PS=ps;LV=lv;SV=sv;GR=al;D=mkRng(seed);T=mkRng(seed+lv*7919+1);const B=habit(d),y=Y=at(x,z),up=UPN(),rows=rc!==undefined,R=rows?.8:qd(.32,.6),a0=rows?0:D()*TAU,dx=rows?rc:Math.cos(a0),dz=rows?rs:Math.sin(a0),sw=hh*.1;
 const own=B.body==='puffs'?col:mix3(mix3(B.lc,al,.2),col,B.red),tone=(n,k)=>L(vary(own,.16),n,k),bl=L(col,up,q(.9,1.12)),hc=L(B.hub,up);
 const st=B.stone&&stone&&D()<B.stone?1:0,y1=y+(st?.07+hh*.35:0);
 /* on the mound: a place u along and v across (-1 to 1), and how high it stands there */
 const on=(u,v,k=1)=>[x+dx*u*R-dz*v*R*.8,y1+hh*k*Math.sqrt(Math.max(.05,1-u*u*.8-v*v*.8)),z+dz*u*R+dx*v*R*.8],rnd=()=>{const a=T()*TAU,r=Math.sqrt(T())*.95;return[Math.cos(a)*r,Math.sin(a)*r]};
 if(!lv){
  {const l=rows?.8:R*.95,c=L(col,up,q(.88,1.12));S(0,[x-dx*l,y+hh*.45,z-dz*l],[x,y+hh*.75,z],[x+dx*l,y+hh*.45,z+dz*l],hh*1.5+.25,c,light(c),3,.4,0,.04,.2,.3,0,FARIN)}
  if(st){/* the stone it sits on: its dark side, and its top in the light */const g=L(stone,[-SUNH[0]*.15,.7,-SUNH[2]*.15],.66),g2=L(stone,[SUNH[0]*.3,.9,SUNH[2]*.3]),r=R*.95,t=.12+hh*.6;
   S(.1,[x,y-.05,z],[x,y+t*.5,z],[x,y+t,z],r*2,g,mul(g,1.2),3,.1,0,0,0);S(.4,[x-dx*r*.6,y+t*.7,z-dz*r*.6],[x+SUNH[0]*.04,y+t*.95,z+SUNH[2]*.04],[x+dx*r*.6,y+t*.7,z+dz*r*.6],t*.55,g2,light(g2),0,.35,0,0,0)}
  if(B.body==='runner'){for(let i=0;i<4;i++){const a=a0+i*1.6+q(-.3,.3),l=R*q(.9,1.5),c=tone([Math.cos(a)*.3,.8,Math.sin(a)*.3],q(.85,1.15)),e=[x+Math.cos(a)*l,0,z+Math.sin(a)*l];e[1]=at(e[0],e[2])+hh*.35;S(.15+.14*i,[x,y+hh*.3,z],[(x+e[0])/2-Math.sin(a)*l*.15,y+hh*.6,(z+e[2])/2+Math.cos(a)*l*.15],e,.06+hh*.5,c,light(c),0,.55,0,0,.2,0,.4)}}
  else if(B.body==='heath'){const dk=tone([0,.5,0],.85);for(let i=0;i<2;i++){const u=i-.5;S(.1+.1*i,[x+dx*u*R*.8,y1-.03,z+dz*u*R*.8],[x+dx*u*R*.8,y1+hh*.35,z+dz*u*R*.8],[x+dx*u*R,y1+hh*.7,z+dz*u*R],R*1.25,dk,mul(dk,1.3),0,.6,0,sw,.1)}for(let i=0;i<6;i++){const[u,v]=rnd(),p=on(u,v,.45),c=L(mix3(own,col,.6),[u*dx,.8,u*dz],q(.85,1.15));S(.2+.09*i,p,[p[0]+u*.02,p[1]+hh*.3,p[2]+v*.02],[p[0]+dx*u*.08-dz*v*.08,p[1]+hh*.68,p[2]+dz*u*.08+dx*v*.08],.05+hh*.16,c,light(c),1,.55,sw*.5,sw*1.5,.4,.15,.5)}}
  else if(B.body==='blades'){for(let i=0;i<5;i++){const a=T()*TAU,l=R*q(.4,.7),c=tone([Math.cos(a)*.4,.8,Math.sin(a)*.4],q(.8,1.2));S(.15+.1*i,[x+Math.cos(a)*l*.2,y1,z+Math.sin(a)*l*.2],[x+Math.cos(a)*l*.5,y1+hh*.5,z+Math.sin(a)*l*.5],[x+Math.cos(a)*l,y1+hh*.45,z+Math.sin(a)*l],.06+hh*.2,c,light(c),2,.4,0,sw,.3,0,.4)}}
  else if(B.body==='puffs'){for(let i=0;i<5;i++){const[u,v]=rnd(),p=on(u,v,.6),c=L(vary(own,.12),[u*dx*.5+SUNH[0]*.3,.75,u*dz*.5+SUNH[2]*.3],q(.8,1.1));S(.12+.1*i,[p[0]-dx*.1,p[1]-hh*.3,p[2]-dz*.1],p,[p[0]+dx*.1,p[1]-hh*.3,p[2]+dz*.1],.1+hh*.6,mul(c,.8),c,0,.35,0,0,0,0,.3)}}
  else{/* a mound: upright touches side by side, so that it has a foot and a top from wherever it is seen. The shaded body first, then the side the sun is on */
   const dk=L(vary(mix3(B.lc,own,.35),.16),[-SUNH[0]*.15,.6,-SUNH[2]*.15],B.body==='pad'?.95:.8),md=tone([0,.7,0],.97),lt=tone([SUNH[0]*.5,.8,SUNH[2]*.5],1.1),tl=B.body==='pad'?.3:.55,nl=rows?4:3,wl=R*(rows?.85:1.1);
   S(.08,[x,y1-.04,z],[x,y1+hh*.36,z],[x,y1+hh*.8,z],R*(rows?1.1:B.body==='pad'?1.25:1.6),dk,mul(dk,1.15),3,.2,0,0,.1);
   for(let i=0;i<nl*2;i++){const u=((i%nl)+.5)/nl*1.7-.85+q(-.08,.08),v=i<nl?.25:-.45,k=Math.sqrt(1-u*u*.7),c=i%2?md:lt,b=[x+dx*u*R*.85-dz*v*R*.6,y1-.02+(i<nl?0:hh*.15),z+dz*u*R*.85+dx*v*R*.6];
    S(.1+.08*i,b,[b[0],b[1]+hh*.45*k,b[2]],[b[0]+dx*u*.03,b[1]+hh*.95*k,b[2]+dz*u*.03],wl*(B.body==='pad'?.85:.7),mul(c,.86),c,0,tl,0,sw,.25,0,.25)}}
  /* its bloom from a little way off: a few dabs over it */
  if(B.fl!=='none'){const n=Math.min(7,Math.ceil(B.nf*.5)),lift=B.stalk?1.5:B.fl==='spikes'?1.1:1;for(let i=0;i<n;i++){const[u,v]=rnd(),p=on(u,v,lift),c=L(vary(col,.12),up,q(.88,1.15)),r=B.fl==='berries'?.024:.03+B.fr*1.1;
    if(B.fl==='spikes')S(BODY+.05*i,[p[0],p[1]-hh*.15,p[2]],[p[0],p[1]+hh*.12,p[2]],[p[0]+dx*u*.06,p[1]+hh*(B.long||.4),p[2]+dz*u*.06],.03+hh*.06,c,light(c),2,.3,sw,sw*2.4,.4,.3,.8,NEARGO);
    else dab(BODY+.05*i,p,r*(B.fl==='trumpets'?1.1:1),c,light(c),sw,3,.6,.3,.9,NEARGO)}}
  return}
 /* LEVEL 1: its leaves and each of its flowers */
 const nl=B.body==='pad'?10:B.body==='puffs'?10:B.big?8:12;
 for(let i=0;i<nl;i++){const[u,v]=rnd(),a=T()*TAU,ca=Math.cos(a),sa=Math.sin(a),c=tone([ca*.4,.8,sa*.4],q(.75,1.3)),c2=light(c);
  if(B.body==='runner'){const p=on(u*1.5,v*1.5,.1);p[1]=at(p[0],p[2])+hh*q(.3,.6);const l=B.big?.07:B.fleshy?.035:.04;S(FINE,p,[p[0]+ca*l*.5,p[1]+l*(B.fleshy?.9:.25),p[2]+sa*l*.5],[p[0]+ca*l,p[1]+l*(B.fleshy?1.5:.1),p[2]+sa*l],l*(B.big?.95:B.fleshy?.4:.6),c,c2,B.big?3:2,.1,0,0,.4)}
  else if(B.body==='heath'||B.body==='blades'||B.body==='dome'){const p=on(u*.8,v*.8,.5),l=hh*q(.4,.7);S(FINE,p,[p[0]+ca*l*.12,p[1]+l*.55,p[2]+sa*l*.12],[p[0]+ca*l*.35,p[1]+l,p[2]+sa*l*.35],.01+hh*.03,c,c2,1,.3,sw*.5,sw*1.5,.4)}
  else if(B.body==='puffs'){const p=on(u,v,.7),l=.02+hh*.3;S(FINE,p,[p[0]+ca*l*.5,p[1]+l*.6,p[2]+sa*l*.5],[p[0]+ca*l,p[1]+l*.7,p[2]+sa*l],.018+hh*.08,c2,light(c2),1,.5,0,0,.2)}
  else{const p=on(u,v,.85),l=B.body==='pad'?.022:B.big?.07:.04;S(FINE,p,[p[0]+ca*l*.5,p[1]+l*.45,p[2]+sa*l*.5],[p[0]+ca*l,p[1]+l*.35,p[2]+sa*l],l*(B.big?.75:.5),c,c2,2,.15,sw,sw,.4)}}
 if(B.fl==='none')return;const n=Math.round(B.nf*qd(.8,1.3)),r=B.fr*HK;
 for(let i=0;i<n;i++){const[u,v]=rnd(),p=on(u,v,B.stalk?.6:1),c=L(vary(col,.15),up,q(.9,1.12)),ax=norm([dx*u*.5-dz*v*.5,1,dz*u*.5+dx*v*.5]);
  if(B.body==='runner')p[1]=at(p[0],p[2])+hh*q(.7,1.1);
  if(B.stalk){const b=p.slice();p[1]=y1+hh*q(1.3,1.9);const s=tone([0,.7,0],1);S(FINE,b,mid(b,p),p,.008,s,s,1,.1,0,sw*2)}
  switch(B.fl){
  case'spikes':{const l=hh*(B.long||.4)*q(.8,1.2),t=[p[0]+dx*u*.08,p[1]+l,p[2]+dz*u*.08];if(B.long){const s=tone([0,.7,0],1);S(FINE,[p[0],p[1]-hh*.3,p[2]],p,mid(p,t),.008,s,s,1,.1,sw,sw*2)}for(let k=0;k<3;k++){const f=(k+.6)/3,o=[lerp(p[0],t[0],f)+q(-.006,.006),lerp(p[1],t[1],f),lerp(p[2],t[2],f)+q(-.006,.006)],s=B.long?.022:.016;S(FINE,[o[0],o[1]-l*.14,o[2]],o,[o[0],o[1]+l*.16,o[2]],s*(1.2-.3*f),mul(c,q(.85,1.15)),light(c),2,.2,sw*2,sw*2.2,.4,.2)}}break;
  case'balls':for(let k=0;k<5;k++){const aa=k*1.26,e=[p[0]+Math.cos(aa)*r*.75,p[1]+r*q(.1,.6),p[2]+Math.sin(aa)*r*.75];dab(FINE,e,r*.5,vary(c,.2),light(c),sw*(B.stalk?2:1),3,.8)}break;
  case'berries':dab(FINE,[p[0],p[1]+r*.5,p[2]],r,c,[c[0]*1.5+.08*GLINT[0],c[1]*1.5+.08*GLINT[1],c[2]*1.5+.08*GLINT[2]],sw,3,.95,.1);break;
  case'stars':case'dots':ring(p,ax,r,5,.2,B.fl==='dots'?.8:.55,col,0,sw,{in:.1});dab(FINE,pt(p,ax,r*.15),r*.25,hc,hc,sw);break;
  case'cups':ring(p,ax,r,5,.35,.85,col,0,sw,{sh:3,in:.2});dab(FINE,pt(p,ax,r*.2),r*.28,hc,hc,sw);break;
  case'trumpets':ring(p,ax,r,5,.35,.95,col,0,sw,{sh:3,in:.2});dab(FINE,pt(p,ax,r*.12),r*.4,mul(c,.5),mul(c,.6),sw);break;
  case'rays':ring(p,ax,r,8,.08,.42,col,0,sw);dab(FINE,pt(p,ax,r*.12),r*.36,hc,hc,sw)}}}
