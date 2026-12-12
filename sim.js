// First Life, the simulation. Pure and deterministic: no DOM, no Math.random, no drawing.
// game.js runs it and paint.js reads it. tools/harness.js runs this file on its own under Node,
// and cuts it at the line that starts with "export", so keep that line last.
const TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
function mkRng(seed){const o={a:seed>>>0};const f=()=>{o.a=o.a+0x6D2B79F5|0;let t=Math.imul(o.a^o.a>>>15,1|o.a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};f.o=o;return f}
const gauss=R=>(R()+R()+R()+R()-2)*1.732;
/* The planet a number rolls for itself: sun, water, inner heat and moon, each the middle of two throws, so that the middle comes more often than
   the ends (one in twelve lies in the outer fifth at either end), in hundredths, as the sliders have them. From a generator of its own: there is
   no world yet, so nothing of this comes from S.R. Shuffle and a world that begins by itself use it (game.js), and tools/harness.js rolled */
function roll(seed){const r=mkRng(seed*6151+29),t=()=>Math.round((r()+r())*50)/100;return{warm:t(),ocean:t(),geo:t(),tide:t()}}
function hsl(h,s,l){h=((h%360)+360)%360/360;s=clamp(s,0,1);l=clamp(l,0,1);const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q,f=t=>{t=(t+1)%1;return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p};return[f(h+1/3),f(h),f(h-1/3)]}
const mix3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];

/* =====================================================================
   SIMULATION. Pure and deterministic: no DOM, no Math.random.
   Everything is driven by the seeded PRNG S.R, so a world number and a
   list of user events replay identically.

   Evolution has no fixed road. What a world's light-eaters live on decides what its air becomes
   (oxygen, methane, or neither); the body a lineage settles on when its cells first stay together is handed
   down with its arms, legs, armour, eyes and tail (s.b, the form genes); the sky can be reached on wings or
   on a bladder of gas; a mind can wake in the sea, on land or in the air. Each world also has dice of its own
   (S.aff) that make some steps come easily there and others hardly at all. A kind (kindOf) is only a name for
   what came out; the painter draws from the genes.

   A world is meant to hold many unlike forms, not many of one. Three things see to that: a branch that splits off changes
   something that shows, rather to what few others have (radiate, rarer); where there is no room the lineage goes that is most
   like another (unlike, makeRoom); and whatever is common in a place suffers for it there (OWN in popStep).
   Lineages also meet: hunters each have a quarry (hunting), and minds can hunt one out of the world, or learn to spare it.
   ===================================================================== */
const WS=480,HN=192,RG=16,NR=RG*RG,RS=WS/RG,TOTAL=20000,NB=6,NN=3,BW=4*NN*NB,CAP=84,GYR=4,SAVEV=10;   /* SAVEV: what a save has to say to be read. Change it whenever a save from before would come out wrong */
const I={PHOTO:1,AERO:2,NUC:4,MULTI:8,MOTILE:16,SENSE:32,SHELL:64,SKEL:128,LAND:256,VASC:512,LIMBS:1024,FLIGHT:2048,WARM:4096,SEED:8192,MIND:16384,GAS:32768,GLOW:65536,ROT:131072,METH:262144,WOOD:524288};

/* ---------- content ---------- */
const CHEMN=['Energy flows','Atoms bond','Molecules gather','Reactions feed themselves','Chains copy chains','Membranes enclose'];
const CHEM=[
 'Light from above and heat from below keep the water moving. Loose atoms ride the currents.',
 'Carbon links into chains and rings. A handful of elements gives millions of possible molecules.',
 'Mineral pores, tidal pools and warm currents crowd rare molecules into the same small places.',
 'Some molecules speed up their own making. Each one that forms helps form the next.',
 'A strand becomes the mould for its partner. The pair splits and each half copies again, with occasional errors.',
 'Oily molecules close into bubbles around the strands. Each copier now keeps what it makes.'];
/* The chapters of a story. None is certain and they come in the order the world takes them: a chapter opens when
   something happens for the first time that changes the whole picture (chapter, S.chap) */
const CHAP={
 life:['First cells','Bags of chemistry that copy themselves. They live on the heat and minerals of the planet.'],
 again:['A second beginning','Nothing was left alive. The chemistry started over and found the way again.'],
 photo1:['Eaters of light','Some cells learn to live on sunlight and water. They spread through the shallow seas and breathe out oxygen.'],
 photo2:['The purple seas','Some cells learn to live on sunlight and sulphur. They stain the shallows purple and leave the air as it was.'],
 meth:['Makers of methane','Cells that eat hydrogen spread through the open sea. What they breathe out gathers in the air.'],
 oxy:['The oxygen crisis','Oxygen fills water and air. It poisons the old world and powers a new one.'],
 haze:['The methane sky','Methane thickens into a warm haze. It feeds whatever learns to breathe it.'],
 burn:['The great poisoning','Oxygen burns the methane out of the sky. What breathed it must change or die.'],
 choke:['The air turns back','Methane swallows the oxygen. The breathers of the old air give way.'],
 nuc:['Complex cells','Cells within cells. Larger, hungrier, and able to do many things at once.'],
 weeds:['Gardens under the sea','Cells that live on light stay together and root in the shallows. Where there is green to eat, eaters will come.'],
 multi:['First animals','Eaters, too, learn to stay together and share the work. The shape they settle on is handed down for ages.'],
 motile:['Seas in motion','Muscles and mouths. Hunters and hunted push each other to change.'],
 land:['A living crust','A crust of lichen and moss creeps over the bare rock and makes the first soil.'],
 ashore:['Out of the water','There is food and shade on land now, and animals come ashore to find it.'],
 vasc:['The first forests','Tall growth shades the ground and changes the wind, the rain and the soil.'],
 limbs:['Walkers','Legs carry life away from the shore and across the land.'],
 seed:['Seeds','Plants wrap their young for the journey and send them out on the wind or with the animals. The land takes on new colours.'],
 flight:['Into the air','Life lets go of the ground and the water. From now on the sky is a place to live.'],
 warm:['Warm blood','Some animals carry their own summer with them. The cold nights and the high ground are open to them now.'],
 mind:['Minds','A lineage that plans, remembers and makes light in the dark.'],
 dying:['The great dying','Most of what lived is gone. The survivors inherit an emptied world and fill it with new forms.'],
 isle:['New land','Fire under the sea has built an island. It is black and bare, and everything that lives there will have to cross the water.'],
 ice:['The long winter','Ice spreads out from the cold north and the seas draw back.']};
const REPEAT={again:1,dying:1,ice:1};
/* The kinds: what a lineage is called, its family in the tree of life (0 vent and rot life, 1 hunting cells, 2 sea plants,
   3 land plants, 4 simple animals, 5 sea animals, 6 land animals, 7 life of the air, 8 minds), what its first is worth to the
   camera (1 a speck, 2 something to see, 3 a new picture), and the group whose very first weighs 3 whoever it is
   (1 plants of the sea, 2 plants of the land, 3 animals of the land, 4 life of the air, 5 forests, 6 swimmers) */
const KIND={chemo:['vent microbes',0,1,0],methano:['methane makers',0,1,0],rotter:['rot microbes',0,1,0],ventgarden:['vent gardens',0,1,0],seamould:['sea moulds',0,2,0],mould:['moulds',0,2,2],captower:['cap towers',0,2,5],
 bloom:['sunlit microbes',2,1,0],purple:['purple microbes',2,1,0],alga:['algae',2,1,0],weed:['seaweeds',2,2,1],kelp:['kelp forests',2,2,1],seafan:['sea fans',2,2,1],seagrass:['sea grasses',2,2,1],raft:['floating gardens',2,2,1],pad:['floating pads',2,2,1],
 lichen:['lichens',3,2,2],moss:['mosses',3,2,2],cushion:['cushion plants',3,2,2],beard:['hanging mosses',3,2,2],fern:['ferns',3,2,2],shrub:['shrubs',3,2,2],spike:['spike plants',3,2,2],umbel:['umbrella plants',3,2,2],fanleaf:['fan plants',3,2,2],bush:['ball bushes',3,2,2],flower:['flowering plants',3,2,2],grass:['grasses',3,2,2],
 creeper:['creepers',3,2,2],barrel:['barrel plants',3,2,2],bigleaf:['giant leaves',3,2,2],reed:['reeds',3,2,2],dayflower:['folding flowers',3,2,2],puff:['fluff heads',3,2,2],
 treefern:['tree ferns',3,2,5],tree:['trees',3,2,5],pillar:['pillar trees',3,2,5],captree:['parasol giants',3,2,5],fantree:['fan trees',3,2,5],globe:['globe trees',3,2,5],
 liana:['hanging vines',3,2,5],thorn:['thorn columns',3,2,5],sailtree:['sail trees',3,2,5],cane:['cane groves',3,2,5],stilt:['stilt trees',3,2,5],weeper:['weeping trees',3,2,5],table:['table trees',3,2,5],
 microbe:['hunting microbes',1,1,0],protist:['complex cells',1,1,0],
 sponge:['sponges',4,2,0],coral:['reef builders',4,2,0],anemone:['flower animals',4,2,0],sealily:['sea lilies',4,2,0],jelly:['jellies',4,2,0],chain:['chain drifters',4,2,0],worm:['worms',4,2,0],comb:['comb jellies',4,2,0],
 star:['star crawlers',5,2,0],urchin:['spined crawlers',5,2,0],squid:['tentacled swimmers',5,2,6],trilo:['plated crawlers',5,2,0],shrimp:['ringed swimmers',5,2,6],siphon:['colony swimmers',5,2,6],eel:['ribbon swimmers',5,2,6],shellback:['shelled crawlers',5,2,0],fish:['fish',5,2,6],whale:['sea giants',5,3,6],ray:['sea kites',5,2,6],claw:['clawed crawlers',5,2,0],nautilus:['spiral swimmers',5,2,6],featherstar:['feather stars',5,2,0],seahorse:['upright swimmers',5,2,6],gardeneel:['garden eels',5,2,0],flatfish:['flat lurkers',5,2,0],
 slug:['shore crawlers',6,2,3],bug:['land crawlers',6,2,3],reptile:['scaled walkers',6,2,3],beast:['warm-blooded beasts',6,2,3],titan:['land giants',6,3,3],hopper:['hoppers',6,2,3],longneck:['long necks',6,3,3],roller:['rollers',6,2,3],lookout:['burrowers',6,2,3],
 centipede:['many-legged crawlers',6,2,3],spider:['eight-legged crawlers',6,2,3],termite:['mound builders',6,2,3],frog:['pond hoppers',6,2,3],newt:['pond walkers',6,2,3],snake:['serpents',6,2,3],
 tortoise:['domed walkers',6,2,3],croc:['shore lurkers',6,3,3],runner:['two-legged runners',6,2,3],armour:['armoured grazers',6,3,3],antelope:['horned beasts',6,2,3],climber:['tree climbers',6,2,3],
 winged:['winged crawlers',7,2,4],glider:['kite gliders',7,2,4],bird:['flyers',7,2,4],skimmer:['wave skimmers',7,2,4],moth:['painted wings',7,2,4],lanternfly:['lantern flies',7,2,4],liner:['line flyers',7,2,4],
 shark:['tall-finned hunters',5,3,6],octopus:['eight-armed crawlers',5,2,0],turtle:['sea turtles',5,2,6],seascorp:['sea scorpions',5,2,0],plesio:['long-necked swimmers',5,3,6],seal:['beach sleepers',5,2,6],cucumber:['sea cucumbers',5,2,0],
 dragonfly:['darters',7,2,4],bee:['buzzing swarms',7,2,4],bat:['night flutterers',7,2,4],pterosaur:['great leather wings',7,3,4],wader:['waders',7,2,4],raptor:['high soarers',7,3,4],
 thinker:['thinkers',8,3,0]};
/* the form genes s.b: 0 the plan (animals: 1 arms round a middle, 2 two sides alike, 3 rings in a row, 4 a colony; rooted things: the habit, 1 fronds,
   2 crown, 3 column, 4 bladder, 5 cap, 6 fan, 7 coil, 8 ball, 9 vine, 10 ribbed and fat, 11 one great leaf, 12 canes), 1 how many (arms, pairs of fins, rings, members; tiers), 2 pairs of legs,
   3 cover (1 dome, 2 coiled shell, 3 plates, 4 spines, 5 fur), 4 tail (1 fork, 2 whip, 3 fan, 4 club, 5 paddle, 6 a curl), 5 eyes (1 a pair, 2 one, 3 on stalks, 4 a ring),
   6 crest (1 sail, 2 horns, 3 frill, 4 lantern, 5 mane, 6 plumes; plants: how they bloom, 1 flowers, 2 tassels, 3 fruit, 4 blooms that close and open, 5 heads of fluff), 7 into the air (1 wings, 2 four wings, 3 skin, 4 a bag of gas, 5 broad painted wings); in a walker that does not fly the same place holds its build (1 it hops, 2 a long neck, 3 it rolls up in its shell, 4 it digs, 5 it has lost its legs, 6 it climbs).
   A tree has two more, in the places a plant has no other use for: 4 its foot (1 stilt roots, which let it stand in the tide), 5 its crown (1 weeping, 2 flat-topped) */
const PLANTXT=['','a ring of arms round a mouth','a front, a back and two sides alike','one ring of flesh behind another, like beads on a string','a raft of small bodies that act as one'];
const HABTXT=['','a tuft of fronds','a stem under a spreading crown','a bare column','a bag of gas on a stalk','a broad cap on a stalk','a flat fan held up to the light','a stem that coils as it grows','a ball of green','a stem that creeps and climbs','a fat ribbed body that keeps its water','one great leaf','a clump of jointed canes'];
const NUM=['no','two','four','six','eight','ten','twelve','fourteen'],GASN=['','oxygen','methane','hydrogen'];
const legsOf=s=>s.b[0]===1?['no','one','two','three','four','five','six','seven','eight','nine'][s.b[2]]:NUM[s.b[2]];
const INNTXT={
 photo:(n,p,s)=>s.ph===2?`Light becomes food. In ${p}, ${n} turns purple and lives on sunlight and the sulphur in the water. It gives off no oxygen.`:`Light becomes food. In ${p}, ${n} starts to build itself from sunlight and water, and leaks oxygen.`,
 meth:n=>`${n} learns to live on the hydrogen dissolved in the sea, far from any vent, and breathes out methane.`,
 rot:n=>`Nothing is wasted any more. ${n} lives on what the dead leave behind.`,
 breath:(n,p,s)=>s.br===1?`Poison becomes fuel. ${n} learns to burn its food with oxygen.`:s.br===2?`${n} learns to burn its food with methane: a fuel for a hazy world.`:`${n} draws its strength from hydrogen, the lightest gas there is.`,
 rebr:(n,p,s)=>`${n} changes what it breathes, to ${GASN[s.br]}. Its kind will outlive the old air.`,
 graze:(n,p)=>`The first eater. ${n} stops making its own food and swallows its neighbours in ${p}.`,
 nuc:n=>`One cell swallows another and keeps it alive inside. ${n} is the first complex cell.`,
 hunt:(n,p)=>`Eaters of eaters. ${n} begins to hunt in ${p}.`,
 weed:(n,p,s)=>`Cells stay together after dividing. ${n} is the first plant with a body, rooted in the shallows of ${p}: ${HABTXT[s.b[0]]}.`,
 mat:(n,p)=>`${n} grows together into threads and cushions on the sea floor of ${p}.`,
 multi:(n,p,s)=>`The first animal. Among the weeds of ${p}, the cells of ${n} stay together: ${PLANTXT[s.b[0]]}.`,
 motile:n=>`Muscle. ${n} moves where it wants to go.`,
 shell:(n,p,s)=>['',`Armour. ${n} builds a domed shell out of seawater.`,`Armour. ${n} winds itself a coiled shell out of seawater.`,`Armour. ${n} covers itself in jointed plates.`,`Armour. ${n} bristles with spines.`][s.b[3]]||`Armour. ${n} builds a shell out of seawater.`,
 sense:(n,p,s)=>['',`Eyes open. ${n} sees the world for the first time.`,`One great eye opens. ${n} sees the world for the first time.`,`Eyes open, on stalks. ${n} sees the world for the first time.`,`A ring of eyes opens. ${n} sees every way at once.`][s.b[5]]||`Eyes open. ${n} sees the world for the first time.`,
 skel:(n,p,s)=>s.b[0]===2?`A stiff rod along the back becomes a spine. ${n} can grow large and fast.`:`${n} grows a frame of hard struts inside its body. It can grow large and fast.`,
 gas:(n,p,s)=>s.guild===1?`${n} grows floats full of gas and rises to the light. Rafts of it drift over the deep.`:`${n} fills a bladder with light gas and hangs in the water without effort.`,
 glow:(n,p,s)=>(s.inn&I.FLIGHT)?`${n} carries a light of its own through the dusk over ${p}.`:`${n} makes its own light in the dark of ${p}.`,
 crust:(n,p)=>`Life leaves the water. ${n} spreads over the bare rock of ${p} as a thin coloured crust.`,
 rotland:(n,p)=>`${n} follows the plants ashore in ${p} and turns what they shed into soil.`,
 land:(n,p)=>`The first animal comes ashore. ${n} creeps out among the low plants of ${p}.`,
 vasc:(n,p,s)=>`Stems lift water against gravity. ${n} stands up knee-high in ${p}: ${HABTXT[s.b[0]]}.`,
 wood:(n,p)=>`Wood. ${n} puts up trunks in ${p} and grows away from the shade of its neighbours. The first forests follow.`,
 limbs:(n,p,s)=>`Legs. ${n} walks across ${p} on ${legsOf(s)} of them.`,
 seed:(n,p,s)=>s.b[6]===4?`Seeds and flowers. ${n} opens its blooms and shuts them again, slowly, as if it breathed.`:s.b[6]===5?`Seeds on the wind. ${n} lets its young go as fluff.`:s.b[6]===2?`Seeds. ${n} hangs out tassels and trusts its young to the wind.`:s.b[6]===3?`Seeds in fruit. ${n} pays the animals to carry its young away.`:`Seeds and flowers. ${n} wraps its young for the journey and colours the land.`,
 flight:(n,p,s)=>s.b[7]===3?`${n} spreads skin between its limbs and glides out over ${p}.`:(s.inn&I.LAND)?`${n} takes to the air over ${p}.`:`${n} leaps from the waves and stays up. It takes to the air over ${p}.`,
 warm:n=>`Warm blood. ${n} carries its own summer through the cold nights.`,
 mind:(n,p,s,S)=>S.o2>.08?`Something looks up at the stars and wonders. In ${p}, ${n} keeps a fire burning at night.`:`Something looks up at the stars and wonders. In ${p}, ${n} hangs out lights against the dark: nothing burns in this air.`,
 sea:n=>`Back to the water. ${n} gives up its legs and returns to the sea.`};
const SY1=['Pro','Archi','Eo','Neo','Para','Meso','Xeno','Calli','Lepto','Macro','Micro','Poly','Aster','Chloro','Cyano','Rhodo','Thermo','Halo','Cryo','Ptero','Ichthy','Dendro','Phyllo','Ornitho','Thalasso','Litho','Nycto','Helio','Oxy','Plano','Strepto','Brachy','Acantho','Glypto','Mela','Leuco','Chryso','Hydro','Aero','Geo','Physo','Actino','Tricho','Cyclo','Penta','Hexa','Nemato','Sipho'];
const SY2=['bios','cella','zoon','phyton','morpha','derma','soma','spira','nema','pora','thrix','coccus','gaster','pteryx','saurus','therium','dendron','ceras','odon','lepis','mys','ops','stoma','plax','phora','cystis','nautes','ichthys','anthus','pus','medusa','brachion','physa','scolex'];
const EPI=['prima','minor','major','lucida','obscura','vagans','tenax','agilis','ferox','placida','aurea','viridis','rubra','nivalis','abyssi','litoralis','montana','borealis','australis','ignea','gracilis','robusta','mirabilis','antiqua','nova','errans','radians','silens','velox','tarda','volans','natans','gigas','pumila'];

/* ---------- terrain ---------- */
function noise2(seed){const h=(i,j)=>{let n=Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(seed,974711)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
 return(x,y)=>{const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),a=h(i,j),b=h(i+1,j),c=h(i,j+1),d=h(i+1,j+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}}
function fbm(n,x,y,o){let a=.5,s=0,t=0;for(let i=0;i<o;i++){s+=a*n(x,y);t+=a;a*=.5;x=x*2.03+11.7;y=y*2.03+5.3}return s/t}
const rcx=k=>((k%RG)+.5)*RS-WS/2,rcz=k=>((k/RG|0)+.5)*RS-WS/2;
const regOf=(x,z)=>clamp(Math.floor((z+WS/2)/RS),0,RG-1)*RG+clamp(Math.floor((x+WS/2)/RS),0,RG-1);
function hAt(W,x,z){const fx=clamp((x/WS+.5)*(HN-1),0,HN-1.001),fz=clamp((z/WS+.5)*(HN-1),0,HN-1.001),i=fx|0,j=fz|0,u=fx-i,v=fz-j,h=W.h,o=j*HN+i;return(h[o]*(1-u)+h[o+1]*u)*(1-v)+(h[o+HN]*(1-u)+h[o+HN+1]*u)*v}
function stamp(W,x,z,R,fn){const h=W.h,c=WS/(HN-1),i0=Math.max(0,Math.floor((x-R+WS/2)/c)),i1=Math.min(HN-1,Math.ceil((x+R+WS/2)/c)),j0=Math.max(0,Math.floor((z-R+WS/2)/c)),j1=Math.min(HN-1,Math.ceil((z+R+WS/2)/c));
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const d=Math.hypot(i*c-WS/2-x,j*c-WS/2-z)/R;if(d<1)h[j*HN+i]+=fn(d)}}
/* ---------- the ground changes ----------
   W.h is made by genWorld and then changes for as long as the story lasts, always slowly but for a meteor's crater. What has happened to it is W.edits, in the order in which
   it happened (at: the tick), and W.seas, how high the sea stood at each pass of the weather: from those two a saved world is brought back onto the same ground (regrow), so
   everything here works from them, from W and from nothing else, and no dice are thrown here.
   Every GT ticks groundStep does what is due: lava that runs (an edit 'l': it lies along a path, p, and creeps along it in dur ticks; where it meets the sea it fills the shallows and
   leaves new shore), an island that is being built (an edit 'i': one eruption of it), and every ET ticks the weather. W.raw: how new the rock is at each point, 1 for lava that has just
   run, half of that after 800 ticks; nothing but lichens and mosses grows on it at first. W.hv counts the changes. Nothing is changed near the edge of the map (EDGE_). */
const GT=10,ET=100,EDGE_=6,CELL=WS/(HN-1),ROOMIN=WS/2-EDGE_*CELL-1;
function cells(x,z,R,fn){const i0=Math.max(EDGE_,Math.ceil((x-R+WS/2)/CELL)),i1=Math.min(HN-1-EDGE_,Math.floor((x+R+WS/2)/CELL)),j0=Math.max(EDGE_,Math.ceil((z-R+WS/2)/CELL)),j1=Math.min(HN-1-EDGE_,Math.floor((z+R+WS/2)/CELL));
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const px=i*CELL-WS/2,pz=j*CELL-WS/2,d=Math.hypot(px-x,pz-z);if(d<R)fn(j*HN+i,px,pz,d)}}
/* a crater at once, with a low rim; but no rim on the head of a cone, which nothing is to make higher */
function crater(W,e){const head=[];for(const v of W.volc)cells(v.x,v.z,v.R*.5,o=>head.push(o,W.h[o]));
 W.hv++;stamp(W,e.x,e.z,e.r*1.6,d=>{const q=d*1.6;return(q<1?-e.d*(1-q*q):0)+e.d*.3*Math.exp(-Math.pow((q-1.08)/.22,2))})
 for(let i=0;i<head.length;i+=2)W.h[head[i]]=Math.min(W.h[head[i]],head[i+1])}
/* lava, from the share a of its run to the share b. A point of its path takes 30% of the run to fill. On land it lies thin (d), and it adds nothing to the top of its cone;
   in the sea it fills what is not too deep up to a little over the water */
function lava(W,e,a,b){const h=W.h,raw=W.raw,n=e.p.length/2,full=(i,f)=>clamp((f-.7*i/n)/.3,0,1);
 for(let i=0;i<n;i++){const was=full(i,a),now=full(i,b),k=now-was,w=e.w*(1+.22*Math.sin(i*.8+e.x));if(k<=0)continue;
  cells(e.p[2*i],e.p[2*i+1],w,(o,x,z,d)=>{const q=1-d*d/(w*w),f=q*q,deep=e.sea+.9-h[o];let up=e.d*.31*k*f*smooth(.3,.55,Math.hypot(x-e.x,z-e.z)/e.r);
   if(deep>0&&deep<8)up=Math.max(up,deep*Math.min(1,1.2*k*f));h[o]+=up;raw[o]=Math.max(raw[o],Math.min(1,2.2*f)*now)})}}
/* one eruption of an island. The whole of it, low land of some r units in radius with a ragged shore, a beach round it and a low hill on one side, stands s of the way up from the bed,
   s from s0 to s1 */
function isleShape(e,n,x,z){const dx=x-e.x,dz=z-e.z,c=Math.cos(e.a),sn=Math.sin(e.a),u=(dx*c+dz*sn)/e.f,v=(dz*c-dx*sn)*e.f,d=Math.hypot(u,v),q=d/(e.r*(.6+.6*n(u/(d+2)*1.5+40,v/(d+2)*1.5+40)+.3*n(u/(d+6)*4+70,v/(d+6)*4+70))),o=q-1,hu=u/e.r-.22,hv=v/e.r;
 return q<1?1.6*smooth(0,.55,-o)*(.75+.5*n(x*.2+90,z*.2))+(e.top-1.6)*Math.exp(-(hu*hu+hv*hv)/.11)*smooth(0,.4,-o):-e.r*(.12*Math.min(o,.35)+.32*Math.max(0,o-.35))}
const hilltop=e=>[e.x+Math.cos(e.a)*.22*e.r*e.f,e.z+Math.sin(e.a)*.22*e.r*e.f];   /* where its hill stands, and its crater */
function isle(W,e,a,b){const h=W.h,raw=W.raw,n=noise2(e.g),s=lerp(e.s0,e.s1,b),low=e.sea-(1-s)*(e.dep+e.top);
 cells(e.x,e.z,e.r*1.8+e.dep*3,(o,x,z,d)=>{const t=low+isleShape(e,n,x,z);if(t>h[o]){h[o]=t;raw[o]=1}});
 if(e.last&&b>=1)isleReefs(W,e)}
/* when an island is done, reefs can grow in the shallows round it: up to ISLER more places, at the end of W.reefs */
const ISLER=40;
function isleReefs(W,e){const r=mkRng(e.g*31+5),at=[],R=e.r+34;
 for(let z=e.z-R;z<e.z+R;z+=2.9)for(let x=e.x-R;x<e.x+R;x+=2.9){const px=x+(r()-.5)*2.3,pz=z+(r()-.5)*2.3,c=r(),q=e.sea-hAt(W,px,pz);if(q<1.8||q>7||Math.abs(px)>ROOMIN||Math.abs(pz)>ROOMIN||W.reefs.some(o=>Math.abs(o.x-px)<2&&Math.abs(o.z-pz)<2))continue;at.push({x:px,z:pz,k:regOf(px,pz),w:c})}
 for(const o of at.sort((a,b)=>a.w-b.w).slice(0,ISLER).sort((a,b)=>a.k-b.k)){(W.reefAt[o.k]=W.reefAt[o.k]||[]).push(W.reefs.length);W.reefs.push(o)}W.reefV++}
/* The weather, one pass of it. What is steep comes down: ground steeper than some 22 degrees gives what it has too much to what lies below it, so cones, the rims of craters and hillsides grow
   round and hollows fill; near the water it lies flatter still, which makes a beach. The sea gnaws at some coasts and not at others (W.gnaw), and more at new rock */
const ERO=new Float32Array(HN*HN),SEAS=new Int32Array((HN+1)*(HN+1));
function weather(W,sea){const h=W.h,raw=W.raw,D=ERO,A=SEAS;D.fill(0);
 for(let j=0;j<HN;j++){let t=0;for(let i=0;i<HN;i++){t+=h[j*HN+i]<sea-.3?1:0;A[(j+1)*(HN+1)+i+1]=A[j*(HN+1)+i+1]+t}}
 for(let j=EDGE_;j<HN-EDGE_;j++)for(let i=EDGE_;i<HN-EDGE_;i++){const o=j*HN+i,e=h[o]-sea;raw[o]=raw[o]<.02?0:raw[o]*.917;
  for(let n=0;n<2;n++){const q=n?o+HN:o+1,dh=h[o]-h[q],m=e-dh*.5,ad=Math.abs(dh),sand=m>-2.2&&m<2,tal=sand?.5:.98;let f=m>0?dh*.0012:0;if(ad>tal)f+=(dh>0?ad-tal:tal-ad)*(sand?.02:.014);if(f!==0){D[o]-=f;D[q]+=f}}
  if(e>-1.5&&e<3.5){const w=(A[(j+5)*(HN+1)+i+5]-A[(j-4)*(HN+1)+i+5]-A[(j+5)*(HN+1)+i-4]+A[(j-4)*(HN+1)+i-4])/81;if(w>.12)D[o]-=GNAW*smooth(.12,.5,w)*smooth(-1.5,-.3,e)*(1-smooth(1.5,3.5,e))*(W.gnaw[o]+.5*raw[o])}}
 for(let j=EDGE_;j<HN-EDGE_;j++)for(let i=EDGE_;i<HN-EDGE_;i++){const o=j*HN+i;h[o]+=D[o]}}
const GNAW=.004;
/* what is due at tick t (a multiple of GT); sea: how high the sea stands, for a pass of the weather. Says whether anything moved */
function groundStep(W,t,sea){let any=false;
 for(const e of W.edits){if(e.t==='c'||!(e.at<t)||t-GT>=e.at+e.dur)continue;const a=clamp((t-GT-e.at)/e.dur,0,1),b=Math.min(1,(t-e.at)/e.dur);(e.t==='l'?lava:isle)(W,e,a,b);any=true}
 if(t%ET===0){weather(W,sea);any=true}
 if(any)W.hv++;return any}
/* the ground of a world that was saved at this tick, from what had happened to it */
function regrow(W,edits,seas,tick){let n=0;const due=t=>{while(n<edits.length&&edits[n].at<t){const e=edits[n++];W.edits.push(e);if(e.t==='c')crater(W,e)}};
 for(let t=GT;t<=tick;t+=GT){due(t);groundStep(W,t,seas[t/ET-1])}due(1e9);W.seas=seas}
/* The outline of a world's land, one of five, from the number (by a generator of its own): one continent, islands scattered over the sea, two lands with
   a strait between them, a ring round an inland sea that is open to the sea outside in one place or two, a long coast that winds right across the map.
   outline gives back a function of a place (nx, nz, from -1 to 1 across the map): how much that place belongs to the land, in the units of the noise
   that roughens it; n: how strong that noise is. Where the shore then runs, that is how much land there is, genWorld decides */
const SHAPES={continent:.26,isles:.2,strait:.18,ring:.18,coast:.18};
function shapeOf(P){let x=mkRng(P.seed*1307+83)();for(const k in SHAPES){x-=SHAPES[k];if(x<0)return k}return'continent'}
function outline(P){const r=mkRng(P.seed*1307+83);r();const kind=shapeOf(P),a=r()*TAU,ca=Math.cos(a),sa=Math.sin(a),p1=r()*TAU,p2=r()*TAU,
  m1=noise2(P.seed+613),m2=noise2(P.seed+719),bend=k=>(x,z,f)=>f(x+k*(fbm(m1,x*1.9+20,z*1.9+20,3)-.5),z+k*(fbm(m2,x*1.9+20,z*1.9+20,3)-.5)),   /* nothing is drawn with a ruler: the place is moved about a little first */
  rim=(x,z)=>smooth(.72,1.12,Math.pow(x*x*x*x+z*z*z*z,.25))*85;   /* no land at the edge of the map */
 if(kind==='isles'){/* seven to ten of them, the large ones first, each clear of the others */
  const c=[],m=7+(r()*4|0),w=bend(.5);for(let t=0;t<600&&c.length<m;t++){const R=c.length<2?.24+.07*r():.09+.12*r(),b=r()*TAU,d=Math.sqrt(r())*.78,x=Math.cos(b)*d,z=Math.sin(b)*d,q=r()*TAU;if(c.every(o=>Math.hypot(o.x-x,o.z-z)>(o.R+R)*1.34))c.push({x,z,R,c:Math.cos(q),s:Math.sin(q),f:1+.8*r()})}
  return{kind,n:34,at:(x0,z0)=>w(x0,z0,(x,z)=>{let v=0;for(const o of c){const dx=x-o.x,dz=z-o.z,u=(dx*o.c+dz*o.s)/Math.sqrt(o.f),t=(dz*o.c-dx*o.s)*Math.sqrt(o.f);v=Math.max(v,Math.exp(-(u*u+t*t)/(o.R*o.R)*1.1))}return 42*v-rim(x0,z0)*.6})}}
 if(kind==='strait'){const off=(r()-.5)*.24,w=.12+.04*r(),wp=bend(.35);
  return{kind,n:88,at:(x0,z0)=>wp(x0,z0,(x,z)=>{const u=x*ca+z*sa,v=-x*sa+z*ca,q=(u-off-.13*Math.sin(v*2.6+p1)-.05*Math.sin(v*6+p2))/w;return-smooth(.5,1.1,Math.hypot(x,z))*52-62*Math.exp(-q*q)-rim(x0,z0)*.6})}}
 if(kind==='ring'){const cx=(r()-.5)*.16,cz=(r()-.5)*.16,R=.5+.06*r(),sq=.8+.15*r(),gaps=[p2];if(r()<.3)gaps.push(p2+2+r()*2.2);const wp=bend(.4);
  return{kind,n:42,at:(x0,z0)=>wp(x0,z0,(x,z)=>{const u=((x-cx)*ca+(z-cz)*sa)/sq*.9,v=(-(x-cx)*sa+(z-cz)*ca),d=Math.hypot(u,v),b=Math.atan2(v,u);let g=0;for(const o of gaps){const w=Math.atan2(Math.sin(b-o),Math.cos(b-o))*Math.max(d,.2)/.15;g=Math.max(g,Math.exp(-w*w)*smooth(.15,.3,d))}
   return-95*Math.max(0,Math.abs(d-R)-.1)-42*g-rim(x0,z0)})}}
 if(kind==='coast'){const k=.4+.1*r(),wp=bend(.4);
  return{kind,n:72,at:(x0,z0)=>wp(x0,z0,(x,z)=>{const u=x*ca+z*sa,v=-x*sa+z*ca,d=v-k*Math.sin(u*3.3+p1);return-110*Math.max(0,Math.abs(d)/Math.hypot(1,k*3.3*Math.cos(u*3.3+p1)*.8)-.1-.04*Math.sin(u*4+p2))-rim(x0,z0)*.7-smooth(.85,1.2,Math.abs(u))*25})}}
 return{kind,n:110,at:(x,z)=>-smooth(.45,1.08,Math.hypot(x,z))*58}}
const REEFS=1100;
function genWorld(P){
 const r=mkRng(P.seed*7919+13),n1=noise2(P.seed+1),n2=noise2(P.seed+77),n3=noise2(P.seed+191);
 const h=new Float32Array(HN*HN),ox=r()*40,oz=r()*40,sea=lerp(-13,11,P.ocean);
 /* The outline of the land is noise over one of the shapes (outline), cut at sea level (e0), and cut there where the planet's water leaves it the land it
    should have: 40% of the map on a dry planet, 16 on a wet one, 5 and a half more or less. Its profile is made apart from that:
    e0 goes through a curve that is nearly flat around the waterline, which gives a shelf, a beach and low ground
    behind it. How far a place lies inside the land (m, the land mask blurred over some 35 units) then lifts the
    plain, lets uplands roll, and lets hills rise in belts. So height is gained inland, not at the shore.
    The belts take a share of each world's inland (8 to 24%), so every world has some high ground and none is all
    hills; how much and how high follows the crust (P.geo) and the seed.
    The belts are hills, not mountains: low (mA), few, broad-backed and with a long foot, and away from the
    shore the small crinkle of the outline's noise is left out of the height (ES), which is what makes a plain lie flat. */
 const n4=noise2(P.seed+313),n5=noise2(P.seed+419),r2=mkRng(P.seed*31+7),rel=clamp(.1+.7*P.geo+(r2()-.5)*.6,0,1),mA=8+14*rel,bx=r2()*40,bz=r2()*40;
 const up=e=>.18*e+.15*(e<12?0:e>40?e-26:28*Math.pow((e-12)/28,3)*(1-(e-12)/56)),n6=noise2(P.seed+523),n7=noise2(P.seed+631);
 const N=HN*HN,E=new Float32Array(N),M=new Float32Array(N),T=new Float32Array(N),B=new Float32Array(N),ES=new Float32Array(N),bw=13,bs=[],SH=outline(P),lie=x=>{const v=x.slice().sort();return v[v.length*(1-clamp(lerp(.405,.163,P.ocean)+(r2()-.5)*.11,.1,.5))|0]};
 for(let j=0;j<HN;j++)for(let i=0;i<HN;i++){const nx=i/(HN-1)*2-1,nz=j/(HN-1)*2-1,o=j*HN+i;
  const g=SH.at(nx,nz);E[o]=(fbm(n1,nx*1.45+ox,nz*1.45+oz,5)-.5)*SH.n+g;ES[o]=(fbm(n1,nx*1.45+ox,nz*1.45+oz,2)-.5)*SH.n+g}
 {const c=lie(E);for(let o=0;o<N;o++){E[o]-=c;ES[o]-=c;M[o]=E[o]>0?1:0}}
 /* The bed of the sea. A broad shelf lies round the land: the water down to 8 units takes SHELF of the map (some 28%), wide before one coast and narrow before another (wide),
    and how far out that reaches (DS, in the units of e0) is again a quantile. From the beach it goes down as gently as the land behind it comes up, lies flat as a
    lagoon some four units deep, rises a little to a broken bar of sand near the shelf's edge and in banks here and there, which just reach the surface, and then
    goes down in a long slope into the deep. t: how far out on the shelf a place lies, 0 at the beach and 1 at its edge */
 const wide=new Float32Array(N),dist=[],SHELF=.285+.04*r2();
 for(let j=0;j<HN;j++)for(let i=0;i<HN;i++){const o=j*HN+i;if(E[o]>0)continue;const nx=i/(HN-1)*2-1,nz=j/(HN-1)*2-1;wide[o]=lerp(1.5,.6,smooth(.3,.7,fbm(n6,nx*1.7+bx,nz*1.7+bz,2)));dist.push(-E[o]*wide[o])}
 dist.sort((a,b)=>a-b);const DS=Math.max(6,dist[Math.min(dist.length-1,SHELF*N|0)]);
 const bed=(o,nx,nz)=>{const d=-E[o]*wide[o],t=d/DS;if(t>=1){const x=d-DS;return 8+.35*x+.8*(x-8*(1-Math.exp(-x/8)))}
  const flat=4.4*(1-Math.exp(-.27*d/4.4)),e=flat+(8-4.4*(1-Math.exp(-.27*DS/4.4)))*Math.pow(smooth(.5,1.04,t)/smooth(.5,1.04,1),1.2)+2*smooth(.06,.4,t)*(1-smooth(.45,.8,t)),q=(t-.64)/.17,
   bar=Math.exp(-q*q)*smooth(.49,.76,fbm(n7,nx*3.2+bz,nz*3.2+bx,2)),bank=smooth(.1,.4,t)*(1-smooth(.65,1,t))*smooth(.55,.84,fbm(n7,nx*5+bx,nz*5+bz,2));
  return lerp(e,Math.min(e,-.15),clamp(Math.max(bar*1.15,bank),0,1))};
 for(let p=0;p<3;p++){
  for(let j=0;j<HN;j++)for(let i=0;i<HN;i++){let q=0;for(let d=Math.max(0,i-bw),d1=Math.min(HN-1,i+bw);d<=d1;d++)q+=M[j*HN+d];T[j*HN+i]=q/(2*bw+1)}
  for(let j=0;j<HN;j++)for(let i=0;i<HN;i++){let q=0;for(let d=Math.max(0,j-bw),d1=Math.min(HN-1,j+bw);d<=d1;d++)q+=T[d*HN+i];M[j*HN+i]=q/(2*bw+1)}}
 for(let j=0;j<HN;j++)for(let i=0;i<HN;i++){const o=j*HN+i;if(E[o]>0){B[o]=fbm(n4,(i/(HN-1)*2-1)*2.3+bx,(j/(HN-1)*2-1)*2.3+bz,2);if(M[o]>.82)bs.push(B[o])}}
 bs.sort((a,b)=>a-b);const bq=bs.length?bs[Math.min(bs.length-1,(1-lerp(.08,.24,rel))*bs.length|0)]-.02:9;
 for(let j=0;j<HN;j++)for(let i=0;i<HN;i++){const nx=i/(HN-1)*2-1,nz=j/(HN-1)*2-1,o=j*HN+i,e0=E[o],m=M[o];let e;
  if(e0>0){const rid=1-Math.abs(2*fbm(n2,nx*1.6+oz,nz*1.6+ox,2)-1),upl=smooth(.42,.84,fbm(n5,nx*2.2+bz,nz*2.2+bx,2));
   const es=lerp(e0,Math.max(2,.25*e0+.75*ES[o]),smooth(.56,.86,m));
   e=up(es)+smooth(.58,.98,m)*(4+8*upl*upl)+smooth(.82,.995,m)*smooth(bq-.17,bq+.21,B[o])*mA*(.45+.55*Math.pow(rid,1.4))}
  else e=-bed(o,nx,nz);
  h[o]=sea+e+(n3(nx*11,nz*11)-.5)*1.6*(.2+.8*(e0>0?smooth(3,16,e0):.5*smooth(3,8,-e)+.5*smooth(8,20,-e)))}
 const W={P,h,shape:SH.kind,sea0:sea,volc:[],vents:[],edits:[],seas:[],raw:new Float32Array(N),hv:0,reefV:0};
 const nv=1+(P.geo>.4?1:0)+(P.geo>.8?1:0);
 for(let v=0;v<nv;v++){let x=0,z=0;for(let t=0;t<40;t++){x=(r()-.5)*WS*.62;z=(r()-.5)*WS*.62;if(W.volc.every(o=>Math.hypot(o.x-x,o.z-z)>120))break}
  /* a low cone with a long foot, 33 degrees under its top and 20 half way down. One that stands in the sea is as much wider as it has further to rise,
     so that what shows above the water is no steeper than one on land */
  const top=16+r()*7,base=hAt(W,x,z),H=Math.max(base,sea)+top-base,R=Math.min(78,(48+r()*10)*Math.max(1,H/top));
  stamp(W,x,z,R,d=>{const q=1-Math.max(d,.1);return H*(q*q-.07*Math.max(0,1-(d/.1)*(d/.1)))});W.volc.push({x,z,R})}
 const nvent=3+Math.round(P.geo*5);
 for(let t=0;t<900&&W.vents.length<nvent;t++){const x=(r()-.5)*WS*.8,z=(r()-.5)*WS*.8,hh=hAt(W,x,z),need=t<450?sea-14:t<750?sea-4:1e9;
  if(hh<need&&W.vents.every(o=>Math.hypot(o.x-x,o.z-z)>46)&&W.volc.every(o=>Math.hypot(o.x-x,o.z-z)>o.R)){stamp(W,x,z,7,d=>6.5*Math.exp(-d*d*5));W.vents.push({x,z})}}
 /* The places where a reef can grow: REEFS of them in all, on a loose grid over the bed of the shelf between 1.6 and 9 under the sea, in patches (a slow noise)
    and the more where it is some four deep. Where they are comes from the number alone; what stands on them is S.reef */
 const n8=noise2(P.seed+857),r4=mkRng(P.seed*23+5),at=[],G=2.9;
 for(let z=-WS/2+8;z<WS/2-8;z+=G)for(let x=-WS/2+8;x<WS/2-8;x+=G){const px=x+(r4()-.5)*G*.8,pz=z+(r4()-.5)*G*.8,c=r4(),q=sea-hAt(W,px,pz);if(q<1.6||q>9)continue;at.push({x:px,z:pz,k:regOf(px,pz),w:fbm(n8,px*.04+50,pz*.04+50,2)+.1*c-.004*(q-4)*(q-4)})}
 {const n9=noise2(P.seed+941);W.gnaw=new Float32Array(N);for(let o=0;o<N;o++)W.gnaw[o]=smooth(.36,.72,fbm(n9,(o%HN)*.045+9,(o/HN|0)*.045+9,2))}   /* where the sea gnaws at the land, and how much (weather) */
 W.reefs=at.sort((a,b)=>b.w-a.w).slice(0,REEFS).sort((a,b)=>a.k-b.k);W.reefAt=[];W.reefs.forEach((o,i)=>(W.reefAt[o.k]=W.reefAt[o.k]||[]).push(i));
 return W}

/* ---------- sim state ---------- */
/* k and id say where it happened and to which lineage, so the camera can go and look. It returns the line: a meteor's and an eruption's is given its magnitude m (story.js) */
function say(S,c,s,k,id,q){const l={t:S.tick,c,s};if(k!==undefined){l.k=k;l.id=id|0;if(q)l.q=q}S.log.push(l);
 /* the log is kept short, and what goes first is the passing news: the milestones mark the timeline */
 if(S.log.length>260){const i=S.log.findIndex(o=>o.c==='gone'||o.c==='hunt'||o.c==='hunted'||o.c==='after');S.log.splice(i>=0&&i<200?i:0,1)}S.news++;return l}
function dirName(k){const x=rcx(k)/(WS/2),z=rcz(k)/(WS/2),ns=z<-.3?'north':z>.3?'south':'',ew=x<-.3?'west':x>.3?'east':'';return ns&&ew?ns+'-'+ew+'ern':ns||ew?(ns||ew)+'ern':'central'}
function placeName(S,k){const e=S.e[k];
 return'the '+dirName(k)+' '+(e<-18?'deep':e<-2.5?'shallows':e<2.5?'shore':e<16?'lowlands':'highlands')}
/* a chapter is asked for when its first happens and opens when the one before has had its time (chapStep) */
function chapter(S,k){const last=S.chapN[k];if(last!==undefined&&!(REPEAT[k]&&S.tick-last>2500))return;S.chapN[k]=S.tick;S.chapQ.push(k)}
function chapStep(S){if(!S.chapQ.length||S.tick-S.chapT<240)return;const k=S.chapQ.shift();S.chapT=S.tick;S.chap.push({t:S.tick,k});S.era=S.chap.length;if(S.chap.length>1)say(S,'era','A new chapter: '+CHAP[k][0]+'.')}
function targetT(S){return 2+24*S.P.warm+9.8*Math.log(1+1.5*(S.co2+S.co2P))+24*S.ch4-13*Math.min(1,S.dust)-6*S.iceFrac}
/* The dice of a world: how easily each step is taken there, and which of its forms. They come from the world's number alone,
   so they need no saving, and from a generator of their own, so they take nothing from S.R */
function dice(P){const r=mkRng(P.seed*4099+7),g=s=>clamp(Math.exp(gauss(r)*s),.1,6),a={};
 for(const n of INN)a[n.k]=g(n.s);
 a.ph=[0,g(.6),g(.6)*(.35+.7*P.geo)];a.plan=[0,g(.9),g(.9)*1.3,g(.9),g(.9)*.8];a.habit=[0,g(.8),g(.8),g(.8),g(.8),g(.8),g(.8),g(.8),g(.8)];
 a.cover=[0,g(.8),g(.8),g(.8),g(.8)];a.head=[0,g(.8)*1.5,g(.8)*.6,g(.8),g(.8)*.7];a.legs=[0,g(.9)*.6,g(.9)*1.3,g(.9)];a.wing=[0,g(.8),g(.8)];
 /* The forms that came later are thrown last, so that the dice above stay what they were. A world has each of them or has it not (maybe): two worlds in five
    know a given one, the others never bring it forth, so that no world holds everything there is */
 const maybe=(p,k)=>r()<p?g(.8)*k:0;
 for(let i=0;i<4;i++)a.habit.push(maybe(.42,1));a.foot=maybe(.42,.25);a.crown=[0,maybe(.38,.12),maybe(.38,.12)];a.bloom=[0,1.3,.8,.8,maybe(.42,.5),maybe(.42,.5)];a.curl=maybe(.45,1);a.plume=maybe(.45,1);a.hop=maybe(.45,1);a.neck=maybe(.45,1);a.broad=maybe(.45,1);a.lantern=maybe(.45,1);a.roll=maybe(.45,1);a.dig=maybe(.45,1);a.legless=maybe(.45,1);a.climb=maybe(.45,1);a.cast=castOf(P,a);
 /* what the cast has, the dice give a chance, and the forms that only some worlds know are known where the cast calls for one */
 const c=a.cast,has=(...k)=>k.some(x=>c.has(x)),give=(o,i,k,w)=>{if(k&&!(o[i]>0))o[i]=w};
 a.habit[4]=a.habit[7]=0;   /* no bladders and no coils: plants grow in shapes Earth knows */
 for(let i=9;i<13;i++)give(a.habit,i,has(HERB[i],TREE[i])||i===9&&has('beard','seagrass')||i===12&&has('reed','seagrass')||i===11&&has('pad'),.8);
 give(a,'foot',has('stilt'),.25);give(a.crown,1,has('weeper'),.12);give(a.crown,2,has('table'),.12);give(a.bloom,4,has('dayflower'),.6);give(a.bloom,5,has('puff'),.6);
 for(const[g,k]of[['curl','seahorse'],['plume','featherstar'],['hop','hopper'],['neck','longneck'],['broad','moth'],['lantern','lanternfly'],['roll','roller'],['dig','lookout'],['dig','termite'],['legless','snake'],['climb','climber'],['hop','frog'],['plume','wader']])give(a,g,has(k),1);
 const ease=(w,o,...k)=>{if(has(...k))for(const n of o)a[n]=Math.max(a[n],w)};
 ease(2.6,['mind'],'thinker');ease(1.6,['flight'],'winged','bird','glider','skimmer','dragonfly','bee','bat','pterosaur','wader','raptor');ease(2,['rot','mat'],'seamould');ease(1.5,['rotland'],'mould');ease(2,['shell'],'coral');ease(3,['sea'],'plesio','seal');ease(1.5,['glow'],'comb','lanternfly');ease(1.6,['warm'],'reptile','titan','hopper','lookout','bird','glider','antelope','climber','bat');
 return a}
/* ---------- the cast of a world: the kinds that are at home in it, some thirty of all there are, of which two dozen live at the end ----------
   It is what a world is known by. The cast comes from the number and the planet (TASTE), by a generator of its own, so it is not saved and takes
   nothing from S.R. A branch that would make a body of some other kind is thrown again and mostly comes to nothing (fits, speciate), so a stranger is a find:
   some two in a story.
   Every place is filled, and by a road that can be walked: the sea has a plant of its own, the land its lichen, something low, something with stems and trees,
   and the animals begin with a body that rests, one that moves and one that sees, of the world's one to three plans, and go ashore as what that plan becomes there.
   TASTE: how much a kind favours a wet planet, a hot one and one with a methane sky (below zero: a dry, a cold one, oxygen) */
const TASTE={kelp:[1,-.5],raft:[1,0,.6],pad:[.6,.5],seagrass:[.3,.5],stilt:[.8,.4],weeper:[.5,0],liana:[.6,.4],treefern:[.6,.3],reed:[.5,0],cane:[.4,.2],whale:[1,-.6],ray:[.6,.3],siphon:[.6,0],
 barrel:[-1,.6],thorn:[-1,.6],table:[-.6,.5],grass:[-.6,0],spike:[-.6,.3],pillar:[-.4,0],longneck:[-.5,.2],lookout:[-.7,0],roller:[-.5,0],hopper:[-.4,0],titan:[-.4,0],
 fantree:[0,.6],sailtree:[0,.6],bigleaf:[.2,.6],reptile:[-.2,.4],moth:[0,.5],coral:[0,.6],winged:[0,.4],dayflower:[0,.4],shellback:[0,.3],
 cushion:[-.2,-.8],beard:[.4,-.6],moss:[.2,-.4],tree:[0,-.6],shrub:[0,-.5],beast:[0,-.6],urchin:[0,-.5],sealily:[0,-.5],comb:[0,-.5,.4],puff:[-.2,-.4],
 dragonfly:[.6,.4],bee:[-.2,.4],bat:[0,.3],pterosaur:[.2,.4],wader:[.8,.2],raptor:[-.4,0],
 shark:[.4,.3],octopus:[.3,.2],turtle:[.5,.6],seascorp:[0,.2],plesio:[.6,0],seal:[.5,-.8],cucumber:[.3,0],
 frog:[.6,.2],newt:[.6,-.2],croc:[.6,.6],tortoise:[-.4,.4],termite:[-.6,.6],antelope:[-.6,0],climber:[.4,.4],spider:[0,.3],centipede:[.3,.2],runner:[-.3,.2],armour:[-.3,.2],snake:[-.3,.6],
 captower:[0,0,.6],lanternfly:[0,0,.5],globe:[0,0,.4],ventgarden:[0,0,.5]};
function castOf(P,a){const r=mkRng(P.seed*2957+41),C=new Set(),wet=(P.ocean-.5)*2.4,hot=(P.warm-.5)*2.4,gas=clamp(Math.log(a.meth*a.ph[2]/a.ph[1])*.6,-1.2,1.2);
 const will=p=>r()<p,like=(k,w)=>{const t=TASTE[k];return t?w*Math.exp(t[0]*wet+t[1]*hot+(t[2]||0)*gas):w};
 /* n more out of these, each as likely as its weight; gives back which */
 const some=(n,o)=>{const out=[];for(;n>0;n--){const ks=Object.keys(o).filter(k=>o[k]>0&&!C.has(k)),ws=ks.map(k=>like(k,o[k]));let x=r()*ws.reduce((p,q)=>p+q,0);for(let i=0;i<ks.length;i++){x-=ws[i];if(x<0){C.add(ks[i]);out.push(ks[i]);break}}}return out};
 /* plants of the sea, what floats and what swims */
 some(1,{weed:1.2,seafan:.8,seagrass:.8});some(+will(.8),{weed:.8,seafan:1,seagrass:1,kelp:1.8});if(will(.5))some(1,{raft:1,pad:1});
 /* the land: lichen, something low, stems, trees, flowers */
 C.add('lichen');some(1+will(.35),{moss:1.2,cushion:1,beard:1});
 const tall={},low={};for(let i=1;i<13;i++)if(TREE[i]){tall[TREE[i]]=1;low[HERB[i]]=1}low.fern=3;
 const tr=some(2+will(.35),tall);if(will(.5))some(1,{stilt:1,weeper:1.1,table:1.1});for(const k of tr)if(will(.35))C.add(HERB[TREE.indexOf(k)]);some(2,low);some(1+will(.5),{flower:1.1,grass:1,dayflower:1,puff:1,reed:.9});
 /* what lives on vents and on the dead */
 {const x=r();if(x<.35)C.add('ventgarden');if(x>.22)C.add('seamould');if(x>.45)C.add('mould');if(x>.7)C.add('captower')}
 /* the plans of the animals (1 arms round a middle, 2 two sides, 3 rings, 4 a colony): the first is the one they begin with */
 const pl=[];for(let n=2+will(.45);n>0;n--){let t=0;for(let i=1;i<5;i++)if(!pl.includes(i))t+=Math.sqrt(a.plan[i])*(i===4?.75:1);let x=r()*t;for(let i=1;i<5;i++)if(!pl.includes(i)){x-=Math.sqrt(a.plan[i])*(i===4?.75:1);if(x<0){pl.push(i);break}}}
 const p0=pl[0],has=i=>pl.includes(i);
 C.add(['','anemone','sponge','sealily','sponge'][p0]);if(will(.98))C.add('coral');if(will(.3))some(1,{anemone:1,sealily:1,sponge:.5});
 C.add(['','jelly','worm','worm','chain'][p0]);if(has(1)&&will(.6))C.add('comb');if(will(.35))some(1,{jelly:1,worm:.6,chain:1});
 if(has(1)){some(1,{squid:1.2,star:1});some(1,{squid:.4,star:.4,urchin:1,nautilus:1,featherstar:1,octopus:1})}
 if(has(2)){some(1,{eel:1,shellback:1});some(1,{fish:1,ray:1,flatfish:1,whale:1});some(1,{fish:.8,ray:1,flatfish:1,whale:1,seahorse:1.4,gardeneel:1.9,shark:1.3,turtle:1});if(C.has('shark'))C.add('fish');if(will(.35))C.add('cucumber')}
 if(has(3)){some(1,{shrimp:1,trilo:1});some(will(.75),{shrimp:.5,trilo:.5,claw:1.2,seascorp:1})}
 if(has(4))C.add('siphon');
 /* ashore: first without legs, then on them. What is built round a middle (arms) stays in the sea, as on Earth */
 C.add('slug');some(1+will(.35),{bug:has(3)?1.3:.6,reptile:has(2)||has(4)?1.3:0});
  /* what has rings walks on six legs, on eight or on many; the first with a spine are of the water's edge, and the rest grow out of them */
 if(has(3))some(will(.75)+will(.4),{centipede:1.3,spider:1,bug:.5});
 if(C.has('reptile')){if(will(.75))C.add('newt');some(will(.6)+will(.4),{frog:1,snake:.8,croc:.7,tortoise:.6,runner:.8,armour:.6});if(will(.6))C.add('beast');if(C.has('beast'))some(will(.7)+will(.3),{antelope:1,climber:1})}
 some(1+will(.4),{hopper:1,roller:1,lookout:1,termite:has(3)?.7:0,longneck:has(2)&&C.has('reptile')?2.2:0,titan:.8});
 /* back to the sea: what has a long neck, a shell or warm blood may go back, and is then a swimmer of its own */
 if(C.has('longneck')?will(.75):C.has('reptile')&&will(.4))C.add('plesio');if(C.has('tortoise')&&will(.4))C.add('turtle');if(C.has('beast')&&will(.4))C.add('seal');
 /* the air, on wings */
 const wings=will(.9);
 if(wings){const up=C.has('reptile')?1:0;some(1+will(.4),{winged:C.has('bug')?1:.2,bird:up*1.2,glider:up*1.2});
  /* insects fly first, over the water and the flowers; then what has a spine: herons in the shallows, birds of prey high up, bats, the great leather wings */
  if(C.has('winged')||C.has('bug')||C.has('centipede'))some(will(.55)+will(.3),{dragonfly:1,bee:C.has('flower')||C.has('dayflower')||C.has('puff')?1.2:.3});
  if(up){some(will(.55)+will(.3),{wader:1,raptor:1,bat:C.has('beast')?1:.2,pterosaur:.7});if(C.has('wader')||C.has('raptor'))C.add('bird')}if(has(2)&&will(.3))C.add('skimmer');if(will(.65)){const[k]=some(1,{moth:1.1,lanternfly:1.1,liner:1});if(k==='liner')C.add('bird');if(k==='lanternfly'&&!C.has('winged'))C.add('bird')}}
 /* minds, on land */
 if(will(.92))C.add('thinker');
 return C}
function newSim(P){
 const W=genWorld(P),S={P,W,R:mkRng(P.seed*9973+71),aff:dice(P),tick:0,alive:false,lifeT:-1,chem:0,origin:'',era:0,chap:[],chapN:{},chapQ:[],chapT:-999,
  sea:W.sea0,Tg:0,co2:.6+.9*P.geo,co2P:0,o2:0,ch4:0,h2:.04+.1*P.geo,iron:1,dust:0,acid:0,storm:0,stormAmp:0,ventBoost:1,iceFrac:0,blue:0,hazy:0,iceAge:0,L0:1,
  sp:[],dead:[],nextId:1,innFirst:{},innBy:{},innTry:{},kinds:{},extinct:0,log:[],news:0,fx:[],pending:[],lastGone:-99,lastHunt:-999,orgMax:0,orgK:0,reef:{z:new Uint8Array(W.reefs.length+2*ISLER),f:new Uint8Array(W.reefs.length+2*ISLER),by:new Int32Array(NR),c:new Float32Array(NR),t:[0,0]},
  stats:{photoSea:0,photoLand:0,rotLand:0,landAnimal:0,weeds:0,green:0,ferns:0,trees:0,bodies:0,movers:0,ashore:0,walkers:0,oxy:0,meth:0,bio:[0,0,0,0],total:0},envT:-99,terrainDirty:true};
 for(const n of['org','orgB','nutB','rElev','lat','nut','moist','rf','vent','e','hab','temp','light','gf','Kc','Km','Kr','Ka','Kp','prod','mProd','cons','tmp','raw'])S[n]=new Float32Array(NR);
 for(const n of['chS','chT','chD','hotT','hotA','oxB','oxP'])S[n]=new Float64Array(NR);   /* what updateEnv works out once for every lineage and every tick: calcSuit, chemStep */
 S.ice=new Uint8Array(NR);S.Kq=new Float32Array(NR*NB);S.mG=new Float32Array(NR*NB);S.bt=new Float32Array(NR*BW);
 const n=noise2(P.seed+501);
 for(let k=0;k<NR;k++){const x=rcx(k),z=rcz(k);S.lat[k]=z/(WS/2);S.nut[k]=.55+.45*n(x*.02,z*.02);S.moist[k]=clamp(.25+.95*n(x*.013+9,z*.013+3),.15,1);S.rf[k]=.75+.5*n(x*.37+31,z*.37)}
 S.isle=islePlan(S);regionElev(S);S.Tg=targetT(S);updateEnv(S);
 say(S,'era',CHEMN[0]+'. '+CHEM[0]);return S}
function regionElev(S){const W=S.W;
 for(let k=0;k<NR;k++){const x0=(k%RG)*RS-WS/2,z0=(k/RG|0)*RS-WS/2;let s=0,n=0,w=0;for(let j=0;j<5;j++)for(let i=0;i<5;i++){const x=x0+(i+.5)*RS/5,z=z0+(j+.5)*RS/5,h=hAt(W,x,z);s+=h;if(h>S.sea){n++;w+=W.raw[Math.round((z+WS/2)/CELL)*HN+Math.round((x+WS/2)/CELL)]}}S.rElev[k]=s/25;S.raw[k]=n?w/n:0;
  const cx=x0+RS/2,cz=z0+RS/2;let v=0;for(const o of W.vents){const d=Math.hypot(o.x-cx,o.z-cz);v=Math.max(v,Math.exp(-d*d/600))}
  for(const o of W.volc){const d=Math.hypot(o.x-cx,o.z-cz);v=Math.max(v,.3*Math.exp(-d*d/1400))}S.vent[k]=v}}
/* gf: how much of the air's gases reaches a place (all of it on land, less in deep water and at a vent) */
function updateEnv(S,all=true){   /* all: every lineage's suitability now (a new world, an event); otherwise half of them, in turns */
 S.envT=S.tick;let ice=0;const L0=S.L0=Math.max(.06,1-S.dust*.75);
 for(let k=0;k<NR;k++){const e=S.rElev[k]-S.sea,lat=S.lat[k];S.e[k]=e;S.hab[k]=Math.tanh(e/22);let T,fz;
  if(e>0){T=S.Tg+7*lat-.38*e;S.light[k]=L0;S.gf[k]=1;fz=T<-4}
  else{const d=-e,m=smooth(2,45,d),Ts=S.Tg+5*lat;T=lerp(Ts,4,m)+10*S.vent[k];fz=Ts<-2;S.light[k]=L0*Math.exp(-d/16)*(fz?.3:1);S.gf[k]=lerp(1,.4,m)*(1-.8*S.vent[k])}
  S.temp[k]=T;S.ice[k]=fz?1:0;if(fz)ice++}
 S.iceFrac=ice/NR;
 /* what depends only on the place, worked out here once instead of for every lineage (calcSuit) and every tick (chemStep). The air and the
    warmth used are those of this pass, at most 8 ticks old when a lineage's suitability is made between two passes */
 const gv=.4+1.2*S.P.geo,td=.25+1.3*S.P.tide;
 for(let k=0;k<NR;k++){const e=S.e[k],T=S.temp[k],Ta=S.Tg+5*S.lat[k],sh=Math.exp(-e*e/30),sf=e<0?Math.exp(e/12):Math.exp(-e/5),o=S.o2*S.gf[k];
  S.chS[k]=3.6e-4*S.rf[k]*(1.6*S.vent[k]*gv+sh*td+.22*sf);S.chT[k]=T<-2?.6:T>75?.25:.6+.4*clamp(T/40,0,1);S.chD[k]=2.1e-4*(T<0?.35:1+Math.max(0,(T-45)/25));
  S.hotT[k]=(1-smooth(42,58,T))*smooth(-28,-8,T);S.hotA[k]=(1-smooth(42,58,Ta))*smooth(-28,-8,Ta);S.oxB[k]=smooth(.02,.1,o);S.oxP[k]=smooth(.015,.08,o)}
 S.oxB1=smooth(.02,.1,S.o2);S.oxP1=smooth(.015,.08,S.o2);   /* for what flies: all of the air reaches it */
 /* a lineage's suitability is made again every 8 ticks, half of them in each pass of 4: it was a third of a tick, every 4 ticks for all */
 const half=all?-1:(S.envN=(S.envN||0)+1)&1;for(const s of S.sp)if(half<0||(s.id&1)===half)calcSuit(S,s)}

/* ---------- species ---------- */
const TREE=['','treefern','tree','pillar','','captree','fantree','','globe','liana','thorn','sailtree','cane'],HERB=['','fern','shrub','spike','','umbel','fanleaf','','bush','creeper','barrel','bigleaf','reed'];
/* Some kinds part from a wider one by what no die steers (size, what it eats, how many rings): in a world whose cast has the wider kind
   and not this one, a lineage like that is of the wider kind, and is not thrown away (kindOf with the cast) */
const WIDER={newt:'reptile',croc:'reptile',frog:'hopper',antelope:'beast',termite:'lookout',cucumber:'worm',seal:'whale',whale:'seal',shark:'fish',octopus:'squid',squid:'octopus',
 turtle:'fish',plesio:'fish',seascorp:'trilo',pterosaur:'glider',bat:'glider',dragonfly:'winged',raptor:'bird'};
function kindOf(s,C){const k=kindAs(s);if(C&&!C.has(k)){const w=WIDER[k];if(w&&C.has(w))return w}return k}
function kindAs(s){const i=s.inn,g=s.guild,pl=s.b[0],land=i&I.LAND,air=i&I.FLIGHT;
 if(!(i&I.MULTI)){if(g===0)return(i&I.METH)?'methano':(i&I.ROT)?'rotter':'chemo';if(g===1)return(i&I.NUC)?'alga':s.ph===2?'purple':'bloom';return(i&I.NUC)?'protist':'microbe'}
 if(g<2&&!(i&I.MOTILE)){
  if(g===0)return!(i&I.ROT)?'ventgarden':!land?'seamould':(i&I.VASC)&&s.size>.5?'captower':'mould';
  if(!land)return(i&I.GAS)?(pl===11?'pad':'raft'):pl===6?'seafan':s.size>.5?'kelp':pl===9||pl===12?'seagrass':'weed';
  if(!(i&I.VASC))return s.size<.4?'lichen':pl===3||pl===8?'cushion':pl===9?'beard':'moss';
  {const bl=s.b[6];return s.size>.52?(s.b[4]===1?'stilt':s.b[5]===1?'weeper':s.b[5]===2?'table':TREE[pl]||'tree'):(i&I.SEED)?(bl===4?'dayflower':bl===5?'puff':pl===12?'reed':bl===2||pl===1?'grass':'flower'):HERB[pl]||'fern'}}
 if(!(i&I.MOTILE))return(i&I.SHELL)?'coral':pl===1?'anemone':pl===3?'sealily':'sponge';
 if(i&I.MIND)return'thinker';
 if(air){if(s.b[7]===5)return'moth';if((i&I.GLOW)&&s.size<.5)return'lanternfly';if(!land)return'skimmer';
  if(pl===3||!(i&I.SKEL))return s.b[7]===1?'bee':pl===3&&s.b[1]>=6?'dragonfly':'winged';   /* insects: one pair of wings a bee, a long body of rings a darter */
  if(s.b[7]===3)return s.size>.52?'pterosaur':(i&I.WARM)?'bat':'glider';
  return s.v[5]>.6&&s.size<.6?'liner':s.b[6]===6?'wader':s.guild===3&&s.b[4]===3?'raptor':'bird'}
 if(land){if(!(i&I.LIMBS))return'slug';const sk=i&I.SKEL,wm=i&I.WARM,bd=s.b[7];
  if(sk&&s.size>.74)return'titan';if(bd===1&&pl!==1)return sk&&!wm&&s.size<.5?'frog':'hopper';if(bd===3&&(i&I.SHELL)&&pl!==1)return'roller';if(bd===4&&s.size<.55)return pl===3?'termite':'lookout';
  if(bd===2&&sk&&pl===2&&s.size>.45)return'longneck';if(bd===5&&sk&&pl===2&&!wm)return'snake';if(bd===6&&sk&&wm)return'climber';
  /* what has rings: on three pairs of legs it is a crawler, on four it has eight, on more it has many */
  if(pl===3||!sk)return pl!==3?'bug':s.b[2]>=5?'centipede':s.b[2]===4?'spider':'bug';
  if(wm)return s.b[6]===2?'antelope':'beast';   /* warm blood first: a beast stays a beast on two legs or in plates */
  if(s.b[2]===1)return'runner';
  if(i&I.SHELL){const c=s.b[3];if(c===1||c===2)return'tortoise';if((c===3||c===4)&&s.size>.5)return'armour'}
  if(s.b[4]===5&&s.size>.55)return'croc';
  return s.size<.45&&!(i&I.SHELL)?'newt':'reptile'}
 if(!(i&I.SENSE))return pl===1?((i&I.GLOW)?'comb':'jelly'):pl===4?'chain':pl===2&&s.size>.5?'cucumber':'worm';
 if(pl===1)return(i&I.SHELL)?(s.b[3]===4?'urchin':s.b[3]===2?'nautilus':'star'):s.b[6]===6?'featherstar':s.b[4]===0?'octopus':'squid';   /* without a tail or fins it keeps to the bed */
 if(pl===3)return(i&I.SHELL)?(s.b[6]===2?'claw':s.b[4]===2?'seascorp':'trilo'):'shrimp';
 if(pl===4)return'siphon';
 if(s.b[4]===6&&s.size<.62&&!(i&I.WARM))return'seahorse';
 if(i&I.SKEL){if(s.b[7]===2)return'plesio';if(i&I.WARM)return s.size<.6?'seal':'whale';if((i&I.SHELL)&&(s.b[3]===1||s.b[3]===2))return'turtle';   /* a long neck, warm blood or a shell that came back to the sea */
  return s.size>.74?'whale':s.b[1]===3?'ray':s.nic===0&&s.b[1]===1&&s.size<.6?'flatfish':s.guild===3&&s.b[4]===1&&s.size>.55?'shark':'fish'}
 return(i&I.SHELL)?'shellback':s.b[4]===2&&s.size<.45?'gardeneel':'eel'}
/* what a breather finds of its gas in the air, on the scale of oxygen (hydrogen is thin, so it counts for more) */
const breath=(s,S)=>!(s.inn&I.AERO)?0:s.br===1?S.o2:s.br===2?S.ch4:S.h2*2.2;
function derive(s,C){const inn=s.inn,c=s.guild>=2,rooted=s.guild<2&&!(inn&I.MOTILE)&&(inn&I.MULTI);
 const mx=(inn&(I.SKEL|I.WOOD|I.GAS))?1:(inn&I.VASC)?.5:(inn&I.MULTI)?((inn&I.SHELL)?.78:.6):(inn&I.NUC)?.3:.12,mn=(inn&I.MULTI)?.34:(inn&I.NUC)?.17:.02;
 s.size=clamp(s.size,mn,mx);s.bin=Math.min(NB-1,s.size*NB|0);
 let eff=1;if(inn&I.AERO)eff*=c?[1,1.45,1.32,1.22][s.br]:1.1;if(inn&I.NUC)eff*=1.15;if(c&&(inn&I.MOTILE))eff*=1.25;if(inn&I.SENSE)eff*=s.guild===3?1.35:1.12;
 if(inn&I.VASC)eff*=1.35;if(inn&I.WOOD)eff*=1.26;if(inn&I.SEED)eff*=1.25;if(inn&I.LIMBS)eff*=1.2;if(inn&I.WARM)eff*=1.1;if(inn&I.MIND)eff*=1.35;if(inn&I.GAS)eff*=1.08;if((inn&I.GLOW)&&s.guild===3)eff*=1.1;s.eff=eff;
 s.def=(1-.4*s.size)*((inn&I.SHELL)?(s.b[3]===4?.4:.45):1)*((inn&I.MOTILE)?.8:1)*((inn&I.SENSE)?.85:1)*((inn&I.FLIGHT)?.6:1);
 s.r=s.r0*(1.45-s.size)*((inn&I.SHELL)?.88:1)*((inn&I.WARM)?.9:1)*((inn&I.AERO)?[1,1.2,1.12,1.06][s.br]:1);
 s.disp=(inn&I.FLIGHT)?(c||(inn&I.MOTILE)?.1:.06):(inn&I.MOTILE)?.05:(inn&I.GAS)?.03:.012;
 /* where it lives in a place: 0 low, 1 between, 2 high. For most a gene; what stands rooted or floats takes the place its shape gives it */
 if(inn&I.FLIGHT)s.nic=2;else if(rooted)s.nic=(inn&I.GAS)?2:(inn&I.LAND)?(!(inn&I.VASC)?0:s.size>.52?2:1):s.size>.5?1:0;
 s.grp=(s.guild*NN+s.nic)*NB+s.bin;s.kind=kindOf(s,C);s.fam=KIND[s.kind][1]}
function calcSuit(S,s){
 const q=s.suit,inn=s.inn,land=inn&I.LAND,air=inn&I.FLIGHT,gas=inn&I.GAS,cons=s.guild>=2,hardy=!(inn&I.NUC),br=(inn&I.AERO)?s.br:0,purple=(inn&I.PHOTO)&&s.ph===2,reefy=!land&&!air&&cons&&(inn&I.MULTI);
 const need=br&&cons?.015+s.size*.2:0,tt=s.ttol*((inn&I.WARM)?2.2:1),ht=s.htol*(air?(gas?2.6:1.6):1),pk=(1.3-s.ttol/50)*(1.15-s.htol*.3),tid=1.2+3.5*S.P.tide,sh=(inn&I.SHELL)?1-.6*S.acid:1;
 const gl=br===1?S.o2:br===2?S.ch4:S.h2*2.2,red=.4+7*S.h2,plant=s.guild<2&&!(inn&I.MOTILE),stilt=plant&&(inn&I.WOOD)&&s.b[4]===1;
 for(let k=0;k<NR;k++){const e=S.e[k];let b=1;
  /* wings keep to the side of the shore they came from; a bladder of gas drifts over land and sea alike */
  if(air){if(!gas&&(e>0)!==!!land)b=.45}
  else if(e>0){if(!land)b=e<tid?.35:0}else if(land)b=e>-tid?(stilt?1.1:.6):stilt&&e>-tid-2.5?.6:.03;   /* a tree on stilt roots is at home where the tide comes and goes */
  if(b===0){q[k]=0;continue}
  const gf=air?1:S.gf[k],T=air&&e<=0?S.Tg+5*S.lat[k]:S.temp[k],dT=(T-s.topt)/tt,dH=(S.hab[k]-s.hab)/ht,ex=-dT*dT-dH*dH;
  /* far from what it can bear it comes out under .004 whatever follows, so it is 0 without the rest: all the factors below and before
     together are at most 4.6 (b 1.1, pk 1.5, purple 1.8, reef 1.15 and 1.35), and 4.6*e^-7.5 is .0025. A new factor has to keep to that bound */
  if(ex<-7.5){q[k]=0;continue}let v=b*pk*sh*Math.exp(ex);
  /* its own gas feeds it; oxygen burns whatever breathes something else, or nothing at all */
  if(br){if(need>0)v*=smooth(need*.4,need,gl*gf);if(br>1)v*=1-.9*(air?S.oxB1:S.oxB[k])}else if(purple||!(inn&I.PHOTO))v*=1-(purple?.85:.95)*(air?S.oxP1:S.oxP[k]);
  if(purple)v*=Math.min(1.8,red+1.2*S.vent[k]);
  if(!hardy)v*=air&&e<=0?S.hotA[k]:S.hotT[k];
  if(e>0){const m=S.moist[k];v*=air?lerp(.8,1,m):plant?((inn&I.VASC)?lerp(.45,1,m):m*m):lerp(.6,1,m);if(S.ice[k])v*=air?.5:.12}
  /* new rock is settled in the old order: a crust, then mosses, then what has stems, trees last. And there is little to eat on it */
  if(land&&S.raw[k]>.03){const w=S.raw[k];v*=plant?((inn&I.WOOD)?1-smooth(.12,.26,w):(inn&I.VASC)?1-smooth(.28,.48,w):s.kind==='lichen'?1:1-smooth(.55,.8,w)):1-.7*smooth(.3,.7,w)}
  /* builders of reefs want the light of the shallows; and a reef is a good place to live for whatever has a body */
  if(reefy&&e<=0){if(s.kind==='coral')v*=lerp(.55,1.15,smooth(-18,-6,e));v*=1+.35*S.reef.c[k]}
  q[k]=v<.004?0:v}}
/* ---------- reefs ----------
   Builders of reefs (the kind coral) leave heads of stone behind them, on the places of W.reefs. S.reef: z how large the head on each place is (0 none, 250 full
   grown), f its form (0 a round head, 1 a shelf, 2 branches, 3 a fan; mostly what its builder's plan makes of it), by the lineage that builds in each region now (0
   none: what stands there is dead, and stays), c how full each region is of them (0 to 1), which is what makes it a good place to live (calcSuit, popStep); t when the
   first head was set and when the first reef was full. Every REEFT ticks some places get their turn where builders live: an empty one may get a head, sooner the more
   stand there, and a head there is grows. So a reef takes 3000 to 5000 ticks to fill. Heads that come to stand dry wear away, and a meteor clears those in its
   crater. No ground moves: a head is a thing that stands on the bed. */
const REEFT=20;
function reefCover(S){const R=S.reef;R.c.fill(0);S.W.reefAt.forEach((l,k)=>{let t=0;for(const i of l)t+=R.z[i];R.c[k]=t/(250*l.length)*Math.min(1,l.length/8)})}
function reefs(S){if(S.tick%REEFT)return;const B=S.reef,W=S.W,R=S.R,cs=S.sp.filter(s=>s.kind==='coral');if(!cs.length&&!B.t[0])return;
 W.reefAt.forEach((l,k)=>{let s=null;for(const c of cs)if(c.pop[k]>(s?s.pop[k]:.5))s=c;B.by[k]=s?s.id:0;if(!s)return;
  for(let n=Math.floor(.07*l.length*Math.min(1,.35+s.pop[k]/8)+R());n>0;n--){const i=l[R()*l.length|0],z=B.z[i],o=W.reefs[i],q=S.sea-hAt(W,o.x,o.z);
   if(q<.9)B.z[i]=Math.max(0,z-25);
   else if(z)B.z[i]=Math.min(250,z+14+(R()*12|0));
   else if(R()<.25+.75*B.c[k]){B.z[i]=16;B.f[i]=R()<.65?[0,0,1,2,3][s.b[0]]||0:R()*4|0;
    if(!B.t[0]){B.t[0]=S.tick;say(S,'mile',`${s.name} leaves its stone behind when it dies, and the next one settles on top of it. The first head of a reef stands in ${placeName(S,k)}.`,k,s.id)}}}});
 reefCover(S);
 if(B.t[0]&&!B.t[1])for(let k=0;k<NR;k++)if(B.c[k]>.8&&B.by[k]){B.t[1]=S.tick;say(S,'mile',`A reef has filled a whole reach of ${placeName(S,k)}. It is full of places to hide.`,k,B.by[k]);break}}
function mkSpecies(S,par){const R=S.R,s={id:S.nextId++,parent:par?par.id:0,born:S.tick,est:false,gain:'',guild:0,inn:0,ph:0,br:0,nic:0,size:.05,topt:15,ttol:10,hab:-.3,htol:.25,r0:.24,mut:1,hue:0,hue2:0,v:null,b:null,
  pop:new Float32Array(NR),suit:new Float32Array(NR),tot:0,land:0,peak:0,name:'',prey:0,hT:S.tick,hN:0,hA:0,kept:0,herd:0,bite:0};
 if(par){s.guild=par.guild;s.inn=par.inn;s.ph=par.ph;s.br=par.br;s.nic=par.nic;s.size=par.size;s.topt=par.topt;s.ttol=par.ttol;s.hab=par.hab;s.htol=par.htol;s.r0=par.r0;s.mut=par.mut;s.hue=par.hue;s.hue2=par.hue2;s.v=par.v.slice();s.b=par.b.slice()}
 else{s.v=[R(),R(),R(),R(),R(),R(),R(),R()];s.b=[0,0,0,0,0,0,0,0];s.nic=R()*NN|0}
 return s}
function nameFor(S,par,fresh){const R=S.R,pick=a=>a[R()*a.length|0];let g=par&&!fresh&&R()<.65?par.name.split(' ')[0]:'';
 if(!g){const a=pick(SY1),b=pick(SY2);g=a+((/[aeiouy]$/.test(a)&&/^[aeiou]/.test(b))?b.slice(1):b)}
 return g+' '+pick(EPI)}
function scalePop(s,f){const p=s.pop;for(let k=0;k<NR;k++)if(p[k]>0)p[k]*=f}
function kill(S,s){const i=S.sp.indexOf(s);if(i>=0)S.sp.splice(i,1);if(!s.est)return;
 s.died=S.tick;const d={id:s.id,parent:s.parent,born:s.born,died:S.tick,hue:s.hue,name:s.name,kind:s.kind,peak:Math.round(s.peak)};if(s.gain)d.gain=s.gain;S.dead.push(d);S.extinct++;
 const h=s.bite>.004?S.sp.find(o=>o.prey===s.id):null;
 if(h&&s.peak>25&&((h.inn&I.MIND)||S.tick-S.lastGone>25)){S.lastGone=S.tick;d.by=h.id;h.prey=0;h.hT=S.tick;
  say(S,'hunted',(h.inn&I.MIND)?`The last ${s.name} is taken. ${h.name} has hunted it out of the world.`:`${s.name} is gone, eaten out of the world by ${h.name}.`);return}
 if(s.peak>150&&S.tick-S.lastGone>40){S.lastGone=S.tick;say(S,'gone',`${s.name}, once common among the ${KIND[s.kind][0]}, is gone.`)}}
const CHAPOF={photo:s=>'photo'+s.ph,meth:'meth',nuc:'nuc',weed:'weeds',multi:'multi',motile:'motile',crust:'land',land:'ashore',wood:'vasc',limbs:'limbs',seed:'seed',flight:'flight',warm:'warm',mind:'mind'};
function establish(S,s){s.est=true;let told=false;let k=0,b=0;for(let i=0;i<NR;i++)if(s.pop[i]>b){b=s.pop[i];k=i}
 if(s.gain&&S.innFirst[s.gain]===undefined){S.innFirst[s.gain]=S.tick;S.innBy[s.gain]=s.id;say(S,'mile',INNTXT[s.gain](s.name,placeName(S,k),s,S),k,s.id);told=true;
  const c=CHAPOF[s.gain];if(c)chapter(S,typeof c==='string'?c:c(s))}
 if(!S.kinds[s.kind]){S.kinds[s.kind]=S.tick;if(!told&&s.kind!=='chemo')say(S,'kind',`The first ${KIND[s.kind][0]} appear in ${placeName(S,k)}: ${s.name}.`,k,s.id)}}

/* ---------- the steps life can take: what each needs, its base chance, about when in a story it comes (t), how much the worlds differ
   in it (s, the spread of the dice), how likely it is to be taken again by others (re, .4 unless given) and what its first is worth to the camera (w). Several have more than one form (apply).
   The order. What a step is and who takes it is open, but nothing comes before what it lives on: light-eaters with a body (weed) before
   animals (multi), a crust of lichen and moss (crust) before stems (vasc), stems before animals come ashore (land) and before wood, forests
   (wood) before seeds, green land before anything flies. The gates look at what is alive now (S.stats: weeds, green, ferns, trees), so
   after a great dying the order holds again. Because all the rest waits for them, the steps that carry the rest (lead) are pressed harder
   the longer they are overdue (late): a gate must never keep a world empty.
   The times. They are set for a day of eight hours, in which an hour is .125 of t: light as food and the first plants of
   the sea in the first hour, animals and a crust on land in the second, stems and animals ashore in the third, trees at about three hours, and
   then legs, seeds, the air, warm blood and minds over the second half of the day. A step is unlikely before its time (speciate: the cube of
   how far along it is, and never less than one chance in 25 of its own), and those that open a late chapter also keep time with each other (beat).
   behind, late and govern all read these times, so a step is moved by changing its t and nothing else. ---------- */
const INN=[
 {k:'photo',bit:I.PHOTO,p:.03,t:.03,s:.3,w:2,ok:(s,S,r)=>s.guild===0&&!(s.inn&(I.METH|I.ROT))&&S.e[r]<0&&S.light[r]>.1},
 {k:'meth',bit:I.METH,p:.01,t:.045,s:1.1,w:1,ok:(s,S,r)=>s.guild===0&&!(s.inn&I.ROT)&&S.e[r]<0&&S.h2>.03&&S.o2<.02},
 {k:'graze',bit:0,p:.04,t:.05,s:.3,w:1,ok:(s,S,r)=>s.guild<2&&!(s.inn&(I.LAND|I.MULTI))&&S.prod[r]>6},
 {k:'rot',bit:I.ROT,p:.02,t:.07,s:.9,w:1,ok:(s,S,r)=>s.guild===0&&!(s.inn&I.METH)&&S.prod[r]+S.cons[r]>30},
 {k:'breath',bit:I.AERO,p:.12,t:.045,s:.3,w:1,ok:(s,S)=>S.o2>.015||S.ch4>.04||S.h2>.03},
 {k:'rebr',bit:0,p:.1,t:.08,s:.3,w:1,ok:(s,S)=>(s.inn&I.AERO)&&(breath(s,S)<.045||s.br>1&&S.o2>.03)&&Math.max(S.o2,S.ch4,S.h2*2.2)>.045},
 {k:'nuc',bit:I.NUC,p:.08,t:.055,s:.3,w:1,ok:(s,S)=>breath(s,S)>.03},
 {k:'hunt',re:1.1,bit:0,p:.05,t:.09,s:.3,w:1,ok:(s,S,r)=>s.guild===2&&S.cons[r]>3},
 {k:'weed',lead:1,re:1.2,bit:I.MULTI,p:.09,t:.065,s:.3,w:3,ok:(s,S)=>s.guild===1&&(s.inn&I.NUC)&&breath(s,S)>.04},
 {k:'mat',re:1.2,bit:I.MULTI,p:.05,t:.12,s:.3,w:2,ok:(s,S)=>s.guild===0&&!!(s.inn&(I.NUC|I.ROT))&&breath(s,S)>.045&&S.stats.weeds>30},
 {k:'multi',lead:1,re:1.2,bit:I.MULTI,p:.07,t:.13,s:.3,w:3,ok:(s,S)=>s.guild>=2&&(s.inn&I.NUC)&&breath(s,S)>.045&&S.stats.weeds>30},
 {k:'motile',lead:1,re:.8,bit:I.MOTILE,p:.07,t:.15,s:.35,w:3,ok:s=>s.guild>=2&&(s.inn&I.MULTI)},
 {k:'shell',bit:I.SHELL,p:.03,t:.24,s:.8,w:2,ok:s=>s.guild>=2&&(s.inn&I.MULTI)&&!(s.inn&I.GAS)},
 {k:'sense',re:.6,bit:I.SENSE,p:.06,t:.2,s:.5,w:2,ok:s=>!!(s.inn&I.MOTILE)},
 {k:'skel',bit:I.SKEL,p:.07,t:.3,s:.8,w:3,ok:s=>s.guild>=2&&!!(s.inn&I.SENSE)},
 {k:'gas',re:.6,bit:I.GAS,p:.02,t:.32,s:1.1,w:2,ok:s=>(s.inn&I.MULTI)&&!(s.inn&(I.LAND|I.SHELL))&&(s.guild===1||s.guild>=2&&!!(s.inn&I.MOTILE))},
 {k:'glow',bit:I.GLOW,p:.02,t:.38,s:1,w:2,ok:(s,S,r)=>(s.inn&I.MULTI)&&(S.light[r]<.3||S.aff.lantern>0&&(s.inn&I.FLIGHT)&&!(s.inn&I.GAS)&&s.size<.5)},
 {k:'crust',lead:1,re:1.8,bit:I.LAND,p:.09,t:.18,s:.3,w:3,ok:(s,S,r)=>s.guild===1&&(s.inn&I.MULTI)&&!(s.inn&(I.FLIGHT|I.GAS|I.MOTILE))&&breath(s,S)>.05&&S.e[r]>-5},
 {k:'rotland',re:1.8,bit:I.LAND,p:.06,t:.22,s:.5,w:2,ok:(s,S,r)=>s.guild===0&&(s.inn&I.ROT)&&(s.inn&I.MULTI)&&breath(s,S)>.07&&S.e[r]>-5&&S.stats.green>40},
 {k:'land',lead:1,re:1.8,bit:I.LAND,p:.07,t:.29,s:.5,w:3,ok:(s,S,r)=>s.guild>=2&&s.b[0]!==1&&(s.inn&I.MULTI)&&(s.inn&I.MOTILE)&&!(s.inn&(I.FLIGHT|I.GAS))&&breath(s,S)>.07&&S.e[r]>-5&&S.stats.ferns>60},
 {k:'vasc',lead:1,re:.9,bit:I.VASC,p:.07,t:.22,s:.5,w:2,ok:(s,S)=>s.guild<2&&!(s.inn&I.MOTILE)&&!!(s.inn&I.LAND)&&S.stats.green>60},
 {k:'wood',fill:1,lead:1,re:.9,bit:I.WOOD,p:.06,t:.37,s:.4,w:3,ok:s=>s.guild<2&&!(s.inn&I.MOTILE)&&(s.inn&I.LAND)&&!!(s.inn&I.VASC)},
 {k:'limbs',fill:1,lead:1,re:1.3,bit:I.LIMBS,p:.12,t:.5,s:.6,w:3,ok:s=>s.guild>=2&&(s.inn&I.LAND)&&!!(s.inn&(I.SKEL|I.SHELL))},
 {k:'seed',fill:1,bit:I.SEED,p:.05,t:.6,s:.7,w:2,ok:(s,S)=>s.guild===1&&!!(s.inn&I.VASC)&&S.stats.trees>60},
 {k:'flight',re:1.2,bit:I.FLIGHT,p:.05,t:.68,s:.9,w:3,ok:(s,S)=>s.size<.62&&!(s.inn&I.GAS)&&S.stats.green>40&&((s.inn&I.LIMBS)||s.guild>=2&&(s.inn&I.SKEL)&&!(s.inn&I.LAND)&&s.b[0]===2)},
 {k:'warm',bit:I.WARM,p:.06,t:.78,s:.8,w:2,ok:(s,S)=>s.guild>=2&&(s.inn&I.SKEL)&&(s.inn&(I.LIMBS|I.FLIGHT))&&breath(s,S)>.11},
 {k:'sea',bit:0,p:.012,t:.85,s:.8,w:2,ok:(s,S,r)=>s.guild>=2&&(s.inn&I.LIMBS)&&(s.inn&I.SKEL)&&!(s.inn&(I.FLIGHT|I.MIND))&&S.e[r]<3},
 {k:'mind',bit:I.MIND,p:.02,t:.9,s:.9,w:3,ok:(s,S)=>s.guild>=2&&(s.inn&I.SENSE)&&(s.inn&I.MOTILE)&&(s.inn&I.LAND)&&!(s.inn&I.FLIGHT)&&s.size>.3&&bits(s.inn)>=8&&breath(s,S)>.09}   /* a mind is a walker's */];
const STEPW={},WHEN={};for(const n of INN){STEPW[n.k]=n.w;WHEN[n.k]=n.t}
const bits=x=>{let c=0;while(x){c+=x&1;x>>=1}return c};
/* is this step already held by a living lineage on the same side of the food web (eaters, light-eaters, what lives on the planet and the dead)? if not, it is treated as a first */
const side=s=>s.guild>=2?'c':s.guild===1?'p':'r';
function heldBy(S,d,inn){const c=side(d),l=d.inn&I.LAND,any=inn.bit===I.LAND;
 if(inn.bit){for(const s of S.sp)if(s.est&&side(s)===c&&(any||(s.inn&I.LAND)===l)&&(s.inn&inn.bit))return true;return false}
 const lvl=d.inn&(I.NUC|I.MULTI);
 if(inn.k==='graze'){for(const s of S.sp)if(s.est&&s.guild>=2&&(s.inn&lvl)===lvl)return true;return false}
 if(inn.k==='hunt'){for(const s of S.sp)if(s.est&&s.guild===3&&(s.inn&lvl)===lvl)return true;return false}
 return S.innFirst[inn.k]!==undefined}
/* how unlike two lineages look: 0 the same, about 1 a clear difference, 3 or more nothing in common */
function unlike(p,q){if(p.guild<2!==q.guild<2)return 4;const x=p.b,y=q.b;let d=x[0]!==y[0]?1.3:Math.min(.4,Math.abs(x[1]-y[1])*.2);
 for(let i=2;i<8;i++)if(x[i]!==y[i])d+=.35;
 if((p.inn^q.inn)&(I.LAND|I.FLIGHT|I.GAS))d+=1;
 d+=Math.min(1,Math.abs(p.size-q.size)*2.5)+Math.min(.8,Math.abs((((p.hue-q.hue)%360)+540)%360-180)/90);
 for(const i of[0,1,2,6,7])d+=.2*Math.abs(p.v[i]-q.v[i]);return d}
/* The world holds at most CAP lineages, and only a handful of any one kind, so new kinds always find room. Specks, which no one can
   tell apart, get fewer places once there are bodies to fill them. Who goes is the lineage with few numbers and a near double; and a
   newcomer to a full kind must bring something new: a fresh trait, a better fit to its birthplace, or a look of its own. */
const SPECKS=16,NEWS=400,speck=s=>!(s.inn&I.MULTI);
function makeRoom(S,d,par,kf){const sp=S.sp,cnt={};let top='',tn=0,ns=0;
 for(const s of sp){const c=cnt[s.kind]=(cnt[s.kind]||0)+1;if(speck(s))ns++;else if(c>tn){tn=c;top=s.kind}}
 const sk=speck(d),own=(cnt[d.kind]||0)>=(sk?(sp.length-ns>12?3:5):4),full=sk&&ns>=Math.max(SPECKS,44-(sp.length-ns));
 if(!own&&!full&&sp.length<CAP)return true;
 const pool=own?sp.filter(s=>s.kind===d.kind):full||ns>SPECKS?sp.filter(speck):sp.filter(s=>s.kind===(top||s.kind));
 let w=null,ws=1e9,wd=0,best=0,nov=9;
 for(const s of pool){if(s.suit[kf]>best)best=s.suit[kf];if(s===par||s.gain&&S.tick-s.born<NEWS)continue;   /* one that has just taken a step is let be for a while */
  let near=3;if(!sk)for(const o of pool)if(o!==s)near=Math.min(near,unlike(s,o));
  const sc=Math.log(2+s.tot)*(.3+near);if(sc<ws){ws=sc;w=s;wd=near}}
 if(!w)return false;
 if(!sk)for(const s of pool)if(s!==w)nov=Math.min(nov,unlike(d,s));
 if(!d.gain&&w.tot>12&&!(own&&d.suit[kf]>best*1.25)&&!(!sk&&(speck(w)||nov>wd*1.3+.25)))return false;
 /* a lineage that makes way for a newcomer is not lost to an event: an aftermath that is being counted (S.pending) does not count it, or every
    small meteor of a full world was told as a great dying, with a chapter of its own */
 if(w.est)for(const p of S.pending)p.ext++;
 kill(S,w);return true}
/* The governor. A story should keep bringing something new, but not the same things in the same order: so what is behind is the
   number of firsts a world has had, not any one of them. Each step still has a time before which it is unlikely. */
function govern(S){const fr=S.tick/TOTAL;let want=0;for(const n of INN)want+=clamp((fr-n.t)/.08+.5,0,1);return clamp(1+.35*(want*.76-Object.keys(S.innFirst).length),.6,3.5)}
/* The steps that carry the rest (lead): first the plants', then, once there is something to eat, the animals' as far as the first walkers.
   One that is overdue is pressed, up to six times; and so are the steps that lead a light-eater or an eater to its first body */
const late=(S,d,n)=>n.lead||d.guild&&(n.k==='breath'||n.k==='rebr'||n.k==='nuc')?1+5*clamp((S.tick/TOTAL-n.t)/.05,0,1):1;
/* The rhythm of the story. A step that would open one of the later chapters (animals ashore, forests, legs, seeds, the air, warm blood, minds) is held back
   while the last chapter is fresh and pressed the longer none has opened (x, in hours of an 8-hour day), so that the second half of a day brings its chapters
   one by one and not in a heap and then none. Those that every world takes sooner or later (fill: forests, legs, seeds) wait for a quiet hour and a bit and then come
   almost at once; the others are only nudged, to twice their chance at most, because no world is promised them. A chapter that is on its way counts as
   opened: one that waits its turn, or a newcomer with such a step that has yet to establish itself */
const opens=k=>typeof CHAPOF[k]==='string';
function beat(S,n){if(n.t<.25||!opens(n.k)||S.chapN[CHAPOF[n.k]]!==undefined)return 1;
 const due=S.chapQ.length||S.sp.some(s=>!s.est&&opens(s.gain)&&S.chapN[CHAPOF[s.gain]]===undefined),x=due?0:(S.tick-S.chapT)/(TOTAL/8);
 return n.fill?Math.min(8,Math.pow(x/1.15,4)):Math.min(2,1.2*x*x*x)}
/* which side of life is behind, and gets more of the tries: 1 the plants, 2 the animals, 0 neither. A side is behind when the time of a step has come (WHEN, from INN) and too little is alive that has taken it */
function behind(S){const s=S.stats,f=S.tick/TOTAL,T=WHEN;if(f>T.weed&&s.weeds<30||f>T.crust&&s.green<60||f>T.vasc&&s.ferns<60)return 1;return f>T.multi&&s.bodies<30||f>T.motile&&s.movers<30||f>T.land&&s.ashore<30||f>T.limbs&&s.walkers<30?2:0}
/* Of the forms a gene can take, how likely each is for a newcomer: what the world's dice give it (ws, by value), and the less the more of the living
   that lead such a life have it already. So a world keeps forms of its own and still holds a few of most others */
const anim=s=>s.guild>=2||!!(s.inn&I.MOTILE);
/* would this value of a gene leave the newcomer within the world's cast? One that would not is hardly ever taken */
const FOREIGN=.03;
function fits(S,d,g,ws){const b=d.b,was=b[g],o=ws.map((w,i)=>{if(!(w>0))return 0;b[g]=i;return w*(S.aff.cast.has(kindOf(d,S.aff.cast))?1:FOREIGN)});b[g]=was;return o}
function rarer(S,d,g,ws){const c=new Array(ws.length).fill(0),a=anim(d);for(const s of S.sp)if((s.inn&I.MULTI)&&anim(s)===a&&!((s.inn^d.inn)&(I.LAND|I.FLIGHT))&&s.b[g]<c.length)c[s.b[g]]++;return fits(S,d,g,ws).map((w,i)=>w/(1+.7*c[i]))}
const countOf=(p,R)=>p===1?3+(R()*7|0):p===2?1+(R()*3|0):p===3?4+(R()*5|0):3+(R()*5|0);
function pickW(ws,R){let t=0;for(const w of ws)t+=w;let x=R()*t;for(let i=0;i<ws.length;i++){x-=ws[i];if(x<0)return i}return ws.length-1}
const legCount=(S,d)=>d.b[0]===1?clamp(d.b[1],3,8):d.b[0]===2&&(d.inn&I.SKEL)?pickW(rarer(S,d,2,S.aff.legs),S.R):d.b[0]===3?pickW(fits(S,d,2,[0,0,0,1,1,1,1,1]),S.R):3+(S.R()*5|0);   /* rings: three to seven pairs, as the cast has room for */
/* A branch parts from its stem by something that shows: one to three of its characters take another form (one, where it takes a step as well) */
function radiate(S,d){const R=S.R,b=d.b,i=d.inn,W=S.aff,opt=[],is=f=>!!(i&f),mind=is(I.MIND),an=anim(d),
  other=(g,ws)=>{const w=rarer(S,d,g,ws);w[b[g]]=0;b[g]=pickW(w,R)},can=(w,f)=>opt.push([w,f]);
 can(.9,()=>{d.hue+=(R()<.5?-1:1)*(35+R()*120)});can(.6,()=>{d.hue2+=60+R()*240});
 can(1,()=>{for(const j of[0,1,2,3,4,6,7])if(R()<.5)d.v[j]=R()});
 if(!mind)can(.8,()=>{d.size+=(R()<.45?-1:1)*(.08+R()*.14)});
 if(an){
  if(d.guild>=2&&!mind&&!is(I.FLIGHT))can(is(I.SKEL)?.2:.8,()=>{other(0,W.plan);b[1]=countOf(b[0],R);if(is(I.LIMBS))b[2]=legCount(S,d)});
  if(is(I.LIMBS)&&!mind)can(.5,()=>{b[2]=legCount(S,d);if(b[0]===1)b[1]=clamp(b[1],3,8)});
  if(is(I.SHELL))can(.5,()=>other(3,W.cover));else if(is(I.WARM))can(.3,()=>{b[3]=b[3]?0:5});
  if(is(I.SENSE))can(.4,()=>other(5,W.head));
  if(is(I.MOTILE)){can(.6,()=>other(4,[.6,1,1,1,1,1,W.curl]));can(.7,()=>other(6,[.6,1,1,1,is(I.GLOW)?1.5:0,1,W.plume]))}
  if(is(I.FLIGHT)&&!is(I.GAS))can(.7,()=>other(7,[0,1,1,1,0,W.broad]));
  /* a walker's build: seldom, and the seldomer the more walkers have one already */
  else if(is(I.LIMBS)&&is(I.LAND)&&!is(I.FLIGHT)&&!mind){const ws=[0,b[0]!==1?W.hop:0,is(I.SKEL)&&b[0]===2&&d.size>.45?W.neck*2:0,is(I.SHELL)&&b[0]!==1?W.roll:0,d.size<.52?W.dig:0,is(I.SKEL)&&b[0]===2&&!is(I.WARM)?W.legless:0,is(I.SKEL)&&is(I.WARM)&&d.size<.6?W.climb:0],t=ws[1]+ws[2]+ws[3]+ws[4]+ws[5]+ws[6];let c=0;for(const s of S.sp)if((s.inn&I.LIMBS)&&!(s.inn&I.FLIGHT)&&s.b[7])c++;
   if(b[7]||t>0)can(b[7]?.15:.6*t/(1+c),()=>{b[7]=b[7]?0:pickW(fits(S,d,7,ws),R)})}   /* the build leans to what the world's cast has (a serpent, a climber) */
  can(.4,()=>{b[1]=countOf(b[0],R);if(b[0]===1&&b[2])b[2]=legCount(S,d)})}
 else{can(is(I.VASC)?1.6:1,()=>other(0,W.habit));can(.4,()=>{b[1]=R()*4|0});if(is(I.SEED))can(.7,()=>other(6,W.bloom));
  /* a tree's foot and crown: seldom, and the seldomer the more trees have one already; stilt roots only near the shore */
  if(is(I.WOOD)){const has=g=>{let c=0;for(const s of S.sp)if((s.inn&I.WOOD)&&s.b[g])c++;return c},cw=W.crown;
   if(b[4]||W.foot>0&&d.hab<.3)can(b[4]?.1:W.foot/(1+has(4)),()=>{b[4]=b[4]?0:1});
   if(b[5]||cw[1]+cw[2]>0)can(b[5]?.1:(cw[1]+cw[2])/(1+has(5)),()=>{b[5]=b[5]?0:R()*(cw[1]+cw[2])<cw[1]?1:2})}}
 for(let n=d.gain?1:1+(R()<.55?1:0)+(R()<.2?1:0);n>0&&opt.length;n--){const j=pickW(opt.map(o=>o[0]),R);opt[j][1]();opt.splice(j,1)}}
/* a step is taken: the form it takes here. Returns the region the newcomer starts in, or -1 if it cannot be taken after all */
function apply(S,d,k,kf){const R=S.R,W=S.aff,b=d.b,pick=ws=>{let t=0;for(const w of ws)t+=w;let x=R()*t;for(let i=0;i<ws.length;i++){x-=ws[i];if(x<0)return i}return ws.length-1},one=a=>a[R()*a.length|0];
 switch(k){
 case'photo':d.guild=1;d.ph=1+pick([W.ph[1],W.ph[2]*(S.o2>.02?.1:1)]);d.hue=(d.ph===1?one([110,140,95,170,45,125,150,75,190]):one([285,300,320,265,340,255,12]))+gauss(R)*10;break;
 case'meth':d.hue=40+gauss(R)*10;break;
 case'rot':d.hue=18+R()*36;d.hue2=d.hue+150+R()*120;break;
 case'graze':d.guild=2;d.inn&=~(I.PHOTO|I.METH|I.ROT);d.ph=0;d.hue+=60+R()*240;break;
 case'hunt':d.guild=3;d.size+=.03;d.hue+=40+R()*120;break;
 case'breath':case'rebr':{const o=S.o2,m=S.ch4,h=S.h2*2.2,w=[o*o,m*m,h*h];if(k==='rebr')w[d.br-1]=0;d.br=1+pick(w);break}
 case'nuc':d.size=Math.max(d.size,.18);break;
 case'multi':case'weed':case'mat':d.size=Math.max(d.size,.36);
  if(d.guild>=2){b[0]=pick(rarer(S,d,0,W.plan));b[1]=countOf(b[0],R)}
  else{b[0]=pick(rarer(S,d,0,W.habit));b[1]=R()*4|0}break;
 case'motile':b[4]=R()*6|0;break;
 case'shell':{const w=fits(S,d,3,W.cover);if(b[0]===3)w[3]*=3;if(b[0]===1)w[4]*=2;b[3]=pick(w);break}
 case'sense':b[5]=1+pick(W.head.slice(1));break;
 case'skel':d.size+=.04;if(b[0]===2&&!(d.inn&I.LAND)){const c=S.aff.cast,x=R();if(x<.5&&c.has('flatfish')){d.nic=0;b[1]=1}else if(x>.6&&c.has('ray'))b[1]=3}break;   /* the spine of a swimmer: it may lie flat, or spread its fins */
 case'glow':if(d.guild>=2&&!b[6])b[6]=4;break;
 case'vasc':d.size=clamp(d.size,.38,.46);if(R()<.6||!S.aff.cast.has(kindOf(d,S.aff.cast)))b[0]=pick(rarer(S,d,0,W.habit));break;
 case'wood':d.size=Math.max(.6,d.size+.16);if(!S.aff.cast.has(kindOf(d,S.aff.cast)))b[0]=pick(rarer(S,d,0,W.habit));break;   /* a world has a few shapes of tree: what stood lower in another shape takes one of those */
 case'limbs':b[2]=legCount(S,d);break;
 case'seed':b[6]=pick(fits(S,d,6,[0,1.3,.8,.6,W.bloom[4],W.bloom[5]]));if(!S.aff.cast.has(kindOf(d,S.aff.cast)))b[0]=pick(rarer(S,d,0,W.habit));break;
 case'flight':{const two=b[0]===3||!(d.inn&I.SKEL);b[7]=pick(fits(S,d,7,[0,two?.5:W.wing[1],two?1:0,two?0:W.wing[2],0,W.broad*.4]));if(S.aff.cast.has('liner')&&R()<.5)d.v[5]=.6+.4*R();break}
 case'warm':if(!b[3])b[3]=5;if((d.inn&I.LAND)&&(d.inn&I.SKEL)&&!b[7]&&d.size<.6&&S.aff.cast.has('climber')&&R()<.5)b[7]=6;break;   /* in a world with climbers a small walker that warms may take to the trees */
 case'sea':d.inn&=~(I.LAND|I.LIMBS);b[2]=0;d.hab=-.3;d.size+=.15;if((d.inn&I.SKEL)&&!(d.inn&I.WARM)&&b[0]===2)b[7]=pick(fits(S,d,7,[1,0,1]));break;   /* back in the sea a scaled walker keeps its long neck where the cast has long-necked swimmers */
 case'land':case'crust':case'rotland':
  if(k==='crust')d.size=.34;   /* lichen first: it is for its heirs to stand up */
  if(S.e[kf]<=0){let f=-1;const x0=kf%RG,z0=kf/RG|0;for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x0+dx,nz=z0+dz;if(nx>=0&&nx<RG&&nz>=0&&nz<RG&&S.e[nz*RG+nx]>0)f=nz*RG+nx}
   if(f<0)return-1;kf=f}
  d.hab=Math.max(.08,S.hab[kf]);break}
 return kf}
const THROWS=6,TWIN=.8,STRANGE=.08;
function speciate(S){
 const R=S.R,sp=S.sp,n=sp.length;
 const mm=(1+4*S.stormAmp*Math.min(1,S.storm/60))*(.75+.5*S.P.warm);
 if(R()>.165*mm*(n<8?1.7:1))return;
 const need=behind(S);
 let tw=0,ts=0;for(const s of sp){s._w=s.est?Math.min(1,Math.log10(1+s.tot)/2.3)*s.mut*(1+.35*Math.min(9,bits(s.inn))):0;tw+=s._w;if(need&&Math.min(2,s.guild)===need)ts+=s._w}
 /* the side that is behind gets three times the tries, and half of them at least, however few of it are left. Where no eater is left at all, the single cells that might turn to eating stand in */
 if(need){const on=ts>0?s=>Math.min(2,s.guild)===need:need===2?s=>s.guild<2&&!(s.inn&(I.MULTI|I.LAND)):null;
  if(on){if(!ts)for(const s of sp)if(on(s))ts+=s._w;const f=ts>0?Math.max(3,Math.min(60,(tw-ts)/ts)):1;for(const s of sp)if(on(s))s._w*=f;tw+=ts*(f-1)}}
 if(tw<=0)return;
 let x=R()*tw,par=null;for(const s of sp){x-=s._w;if(x<=0){par=s;break}}
 if(!par)return;
 const p=par.pop,q=par.suit;let t2=0,k=-1;
 for(let i=0;i<NR;i++)if(p[i]>.4){const w=p[i]*(1.25-Math.min(1,q[i]));t2+=w;if(R()*t2<w)k=i}
 if(k<0)return;
 let kf=k;
 if(R()<.55){const d=R()*4|0,nx=(k%RG)+(d===0?1:d===1?-1:0),nz=(k/RG|0)+(d===2?1:d===3?-1:0);if(nx>=0&&nx<RG&&nz>=0&&nz<RG)kf=nz*RG+nx}
 const id=S.nextId;let d=mkSpecies(S,par),got=null;
 /* every step that is open to it gets its chance; of those that come up, one is taken, the likelier the sooner */
 {const gov=govern(S),A=S.aff;let gt=0;const tries=[];
  for(const inn of INN){
   if(inn.bit&&(d.inn&inn.bit))continue;if(!inn.ok(d,S,kf))continue;
   const first=!heldBy(S,d,inn),tk=inn.k+side(d)+((d.inn&I.LAND)?'l':''),early=clamp(S.tick/(inn.t*TOTAL),.2,2);
   const pe=first?inn.p*(early<1?Math.max(.04,early*early*early):early*early)*gov*(1+Math.min(9,S.innTry[tk]||0)/4)*A[inn.k]*late(S,d,inn)*beat(S,inn):inn.p*(inn.re||.4)*Math.min(1,early)*Math.sqrt(A[inn.k]);
   if(R()<pe){gt+=pe;if(R()*gt<pe)got=[inn,tk]}else if(first&&early>=1)tries.push(tk)}
  if(!got)for(const tk of tries)S.innTry[tk]=(S.innTry[tk]||0)+1}
 /* What comes of it: the step, then the drift of its loose numbers, then something that shows. A body of a kind that is not in the world's cast is thrown again,
    and where that comes to nothing (THROWS), so does the branch, but for the rare stranger */
 const at=kf,cast=S.aff.cast;let home=false;
 for(let t=0;t<THROWS&&!home;t++){S.nextId=id;d=mkSpecies(S,par);kf=at;
  if(got){const inn=got[0];d.gain=inn.k;d.inn|=inn.bit;kf=apply(S,d,inn.k,kf);if(kf<0){S.nextId=id;return}}
  const j=.3+.5*R();
  if(d.gain!=='land'&&d.gain!=='crust'&&d.gain!=='rotland'&&d.gain!=='sea')d.hab=lerp(d.hab,S.hab[kf],j)+gauss(R)*.05;
  d.topt=lerp(d.topt,S.temp[kf],j)+gauss(R)*1.5;
  d.ttol=clamp(d.ttol*Math.exp(gauss(R)*.15),6,24);d.htol=clamp(d.htol*Math.exp(gauss(R)*.15),.14,.6);
  d.size+=gauss(R)*.05+.008;d.r0=clamp(d.r0*Math.exp(gauss(R)*.08),.12,.36);d.mut=clamp(d.mut*Math.exp(gauss(R)*.1),.5,2);
  d.hue+=gauss(R)*(R()<.25?70:22);d.hue2+=gauss(R)*30;
  for(let i=0;i<8;i++)d.v[i]=R()<.07?R():clamp(d.v[i]+gauss(R)*.1,0,1);
  if(R()<.14)d.nic=R()*NN|0;
  if(d.inn&I.MULTI)radiate(S,d);
  /* at home in the cast; the first throws are also thrown again when what comes out is much like one of its kind that lives (TWIN, on the scale of unlike) */
  derive(d,cast);home=speck(d)||cast.has(d.kind)&&(t>2||!S.sp.some(s=>s.kind===d.kind&&unlike(s,d)<TWIN))}
 /* a stranger: of a kind this world has not seen, two of them at a time at most */
 if(!home&&!(S.tick>TOTAL*.3&&!cast.has(d.kind)&&!S.kinds[d.kind]&&R()<STRANGE&&S.sp.filter(s=>!speck(s)&&!cast.has(s.kind)).length<2)){S.nextId=id;return}
 if(got)S.innTry[got[1]]=0;
 calcSuit(S,d);
 if(d.suit[kf]<.03){S.nextId--;return}
 if(!makeRoom(S,d,par,kf)){S.nextId--;return}
 const amt=Math.max(.8,.2*p[k]);p[k]=Math.max(.1,p[k]-amt*.5);d.pop[kf]=amt;d.tot=amt;
 d.name=nameFor(S,par,!!got||d.kind!==par.kind);sp.push(d)}

/* ---------- chemistry before (and under) life. On a planet without life it runs PRE times as fast, so that the first cell comes within a quarter of an hour of an 8-hour story ---------- */
const PRE=3.2;
function chemStep(S){
 const org=S.org,pre=S.alive?1:PRE;let mx=0,mk=0;
 for(let k=0;k<NR;k++){const src=S.chS[k]+S.orgB[k]*.004,tf=S.chT[k],dec=S.chD[k];   /* the parts that depend on the place alone: updateEnv */
  let o=org[k];o+=pre*src*tf*(1-o)-dec*o;if(!S.alive&&o>.3)o+=pre*.015*(o-.3)*(1-o)*tf*S.rf[k];
  org[k]=o>1?1:o;S.orgB[k]*=.994;S.nutB[k]*=.9985;if(o>mx){mx=o;mk=k}}
 S.orgMax=mx;S.orgK=mk;if(S.alive)return;
 const th=[.07,.18,.3,.55,.78];
 while(S.chem<5&&mx>th[S.chem]){S.chem++;say(S,'era',CHEMN[S.chem]+'. '+CHEM[S.chem])}
 if(mx>.93&&S.R()<.02)firstLife(S,mk)}
/* what a place has for those that live on chemistry: the vents and the soup (Kc in popStep) */
const feed=(S,k)=>55*S.vent[k]*S.ventBoost+28*S.org[k]*(S.e[k]<0?1:.3);
function firstLife(S,k){
 const e=S.e[k],T=S.temp[k],again=S.lifeT>=0;
 S.origin=S.vent[k]>.45?'vent':T<0?'ice':Math.abs(e)<4?'pool':'sea';
 const s=mkSpecies(S,null);s.topt=T;s.ttol=12;s.hab=Math.min(S.hab[k],-.03);s.htol=.32;s.r0=.26;
 s.hue={vent:26,ice:200,pool:55,sea:170}[S.origin]+gauss(S.R)*10;s.hue2=s.hue+120;
 derive(s);calcSuit(S,s);s.name=nameFor(S,null,true);
 let best=k;for(let i=0;i<NR;i++)if(s.suit[i]>s.suit[best]&&Math.hypot(rcx(i)-rcx(k),rcz(i)-rcz(k))<RS*1.6)best=i;
 if(s.suit[best]<=0)for(let i=0;i<NR;i++)if(s.suit[i]>s.suit[best])best=i;
 /* A beginning needs room to grow. Where the place it found has room for fewer than four (a pool behind a bar, a nook of deep water with
    nothing next door), the three cells dwindled to half a one that neither died nor spread, and that world stayed empty for its whole story:
    one world in 130. It begins in the nearest place that has the room then, or in the roomiest there is. Nothing here throws the dice */
 {const room=i=>NS*s.suit[i]*s.eff*feed(S,i);if(room(best)<4){let near=-1,nd=1e9,most=best;
   for(let i=0;i<NR;i++){const d=Math.hypot(rcx(i)-rcx(k),rcz(i)-rcz(k));if(room(i)>=4&&d<nd){nd=d;near=i}if(room(i)>room(most))most=i}best=near>=0?near:most}}
 s.pop[best]=3;s.tot=3;S.sp.push(s);S.alive=true;S.lifeT=S.tick;S.chem=5;
 const where={vent:'In the mineral chimneys of a deep vent',ice:'In brine channels under the ice',pool:'In a tidal pool that fills and dries with the moon',sea:'In the sunlit shallows'}[S.origin];
 say(S,'era',(again?'Life, again. ':'First life. ')+where+', a membrane closes around a strand that copies itself. '+s.name+' divides.');
 chapter(S,again?'again':'life');S.chapT=-999;chapStep(S);S.fx.push({t:'life',k:best})}

/* ---------- populations ----------
   In every region the living are counted in boxes: guild (0 chemistry and rot, 1 light, 2 grazers, 3 hunters), place (s.nic: low, between,
   high) and size. A lineage is crowded by its own box, less by the sizes next to it, and less again (XN) by the other places of its
   guild, which is what lets many kinds live side by side in one region. NS is the share of a region's keep that one place has: with all
   three places taken a region then feeds about what it fed when there was one. OWN: every kind has its own plagues and enemies, and they
   are the worse the more of it there is in a place. That holds down whoever does best there and leaves room for others beside it. */
const XN=.3,NS=.6,OWN=.7,GB=new Float32Array(NB),HB=new Float32Array(NB);
function popStep(S){
 const sp=S.sp,bt=S.bt;bt.fill(0);
 for(const s of sp){const o=s.grp,p=s.pop;for(let k=0;k<NR;k++){const v=p[k];if(v>0)bt[k*BW+o]+=v}}
 const Kc=S.Kc,Km=S.Km,Kr=S.Kr,Ka=S.Ka,Kp=S.Kp,prod=S.prod,mP=S.mProd,Kq=S.Kq,mG=S.mG,E=S.e,PB=2*NN*NB,L0=S.L0;
 for(let k=0;k<NR;k++){const b=k*BW,e=E[k];let pr=0,gz=0;for(let i=0;i<PB;i++)pr+=bt[b+i];
  for(let i=0;i<NB;i++){let g=0,h=0;for(let n=0;n<NN;n++){g+=bt[b+PB+n*NB+i];h+=bt[b+PB+(NN+n)*NB+i]}GB[i]=g;HB[i]=h;gz+=g}
  prod[k]=pr;Kc[k]=feed(S,k);
  Km[k]=(e<0?260:30)*S.h2;                                           /* hydrogen in the water, for those that live on it */
  Kp[k]=(e>0?125*S.light[k]:100*S.light[k]*S.nut[k])*(1+S.nutB[k])*(1+.3*S.reef.c[k]);
  Ka[k]=(e>0?70:85*S.nut[k])*L0*(1+S.nutB[k]);                        /* the light above the ground and at the top of the sea, for what floats */
  mP[k]=Math.min(.2,.1*gz/(pr+4));
  let below=0,pb=0,ct=gz;for(let i=0;i<NB;i++){below+=GB[i]+.5*pb;pb=HB[i];ct+=pb;Kq[k*NB+i]=.3*below}
  S.cons[k]=ct;Kr[k]=.11*Math.min(pr+ct,2.5*(Kp[k]+Kc[k]));                                     /* what the living leave behind, for the rot */
  let above=0;for(let i=NB-1;i>=0;i--){above+=HB[i];mG[k*NB+i]=Math.min(.22,.12*above/(gz+3))}}
 const st=S.stats;st.photoSea=st.photoLand=st.rotLand=st.landAnimal=st.oxy=st.meth=st.total=st.weeds=st.green=st.ferns=st.trees=st.bodies=st.movers=st.ashore=st.walkers=0;st.bio[0]=st.bio[1]=st.bio[2]=st.bio[3]=0;
 for(const s of sp){const p=s.pop,q=s.suit,g=s.guild,bn=s.bin,o=s.grp,inn=s.inn,r=s.r,eff=s.eff,def=s.def,wu=g===1?.75:.4,wd=g===1?.2:.4;let tot=0,land=0,mx=0,km=0;
  const o1=(g*NN+(s.nic+1)%NN)*NB+bn,o2=(g*NN+(s.nic+2)%NN)*NB+bn,me=inn&I.METH,ro=inn&I.ROT,up=g===1?((inn&I.FLIGHT)?2:(inn&I.GAS)&&!(inn&I.LAND)?1:0):0;
  for(let k=0;k<NR;k++){let v=p[k];if(v<=0)continue;const b=k*BW+o;
   const K=NS*q[k]*eff*(g===0?Kc[k]+(me?Km[k]:0)+(ro?Kr[k]:0):g===1?(up===2?Ka[k]:up===1?Math.max(Ka[k],Kp[k]):Kp[k]):g===2?.32*prod[k]:Kq[k*NB+bn]);
   const crowd=bt[b]+(bn<NB-1?wu*bt[b+1]:0)+(bn>0?wd*bt[b-1]:0)+XN*(bt[k*BW+o1]+bt[k*BW+o2]);
   let gr=K>.02?r*(1-(crowd+(g>1||s.inn&I.MULTI?OWN*v:0))/K):-.5;if(gr<-.5)gr=-.5;
   const m=g<2?mP[k]:g===2?mG[k*NB+bn]:.5*mG[k*NB+Math.min(NB-1,bn+1)];
   v+=v*(gr-m*def);if(v<.03)v=0;p[k]=v;tot+=v;if(v>mx){mx=v;km=k}if(E[k]>0)land+=v}
  s.tot=tot;s.land=land;s.kmax=km;if(tot>s.peak)s.peak=tot;st.bio[g]+=tot;st.total+=tot;
  if(g===1){st.photoLand+=land;st.photoSea+=tot-land;if(s.ph===1)st.oxy+=tot+.6*land;
   if((inn&I.MULTI)&&!(inn&(I.MOTILE|I.FLIGHT))){if(!(inn&I.LAND))st.weeds+=tot;else{st.green+=tot;if(inn&I.VASC)st.ferns+=tot;if(inn&I.WOOD)st.trees+=tot}}}else if(g>=2){st.landAnimal+=land;if(inn&I.MULTI){st.bodies+=tot;if(inn&I.MOTILE)st.movers+=tot;if(inn&I.LAND)st.ashore+=tot;if(inn&I.LIMBS)st.walkers+=tot}}else{if(ro)st.rotLand+=land;if(me)st.meth+=tot}}}
/* ---------- hunters and hunted ----------
   popStep deals in guilds: what is eaten there is eaten by size. On top of that every hunter with a body has a quarry of its own
   (s.prey, a lineage), and the painter shows those hunts. A common hunter takes from what is plentiful and leaves what is thin, so as a rule
   its quarry lives on, fewer. Minds hunt whatever they can reach, the larger the better, and do not stop when it grows rare: a quarry that
   has nowhere to go where they are not dies out, unless they see in time how few are left and keep the last as herds (kept, herd). */
const hunter=s=>(s.guild===3||!!(s.inn&I.MIND))&&(s.inn&I.MULTI)&&!!(s.inn&I.MOTILE);
/* can one eat the other: near enough in size, and in a place it can get at */
function eats(s,q){if(q===s||q.guild<2||!(q.inn&I.MULTI)||!(q.inn&I.MOTILE)||(q.inn&I.MIND)||q.kept||!hunter(s))return false;
 const mind=s.inn&I.MIND,sa=s.inn&I.FLIGHT,qa=q.inn&I.FLIGHT,sl=s.inn&I.LAND,ql=q.inn&I.LAND;
 if(!mind&&q.size>s.size*1.1+.05)return false;
 if(qa)return!!sa||!!(mind&&sl);
 if(sa)return!(s.inn&I.GAS)&&(!!ql||q.nic>0)||!!mind;
 return!!sl===!!ql}
function hunting(S){
 for(const s of S.sp)if(s.prey)preyOn(S,s);
 if(S.tick%20)return;const R=S.R;
 for(const s of S.sp.slice()){
  if(s.kept&&!S.sp.some(h=>h.id===s.kept)){s.kept=0}
  if(!s.est||!hunter(s)){s.prey=0;continue}
  const mind=s.inn&I.MIND;let cur=s.prey?S.sp.find(q=>q.id===s.prey):null;if(cur&&cur.kept)cur=null;
  if(s.prey&&!cur){s.prey=0;s.hT=S.tick}
  if(mind){
   if(cur){const t=S.tick-s.hT;
    if(!s.hA&&cur.tot<s.hN*.35){s.hA=1;if(R()<.4){cur.kept=s.id;s.herd=cur.id;s.prey=0;s.hT=S.tick;
      say(S,'hunt',`${s.name} sees how few are left of ${cur.name} and lets them be. The last of them live on under its guard.`,cur.kmax|0,s.id);S.lastHunt=S.tick;continue}}
    if(t>900){s.prey=0;s.hT=S.tick}
    continue}
   if(S.tick-s.hT<350)continue}
  let b=null,bs=0,bk=0,bo=0;
  for(const q of S.sp){if(!q.est||!eats(s,q))continue;let o=0,m=0,mk=0;
   for(let k=0;k<NR;k++){const v=Math.min(s.pop[k],q.pop[k]);if(v>.1){o+=v;if(v>m){m=v;mk=k}}}
   if(o<(mind?4:2))continue;
   const sc=Math.sqrt(o)*(mind?.15+q.size:q.def*(.3+q.size))*(q===cur?1.6:1);if(sc>bs){bs=sc;b=q;bk=mk;bo=o}}
  if(!b){s.prey=0;continue}
  if(b===cur)continue;
  s.prey=b.id;s.hT=S.tick;s.hN=b.tot;s.hA=0;
  if(mind){S.lastHunt=S.tick;say(S,'hunt',huntTxt(S,s,b,bk),bk,s.id,b.id)}
  else if(S.tick-S.lastHunt>420&&b.peak>20){S.lastHunt=S.tick;say(S,'hunt',huntTxt(S,s,b,bk),bk,s.id,b.id)}}}
function huntTxt(S,s,q,k){const p=placeName(S,k),what=q.name+', the '+KIND[q.kind][0];
 const n=s.name,nth=(S.tick/20|0)%3;
 if(s.inn&I.MIND){if(s.inn&I.FLIGHT)return[`${n} has learned to fall out of the clouds together on ${what} of ${p}.`,`${n} follows ${what}, from above, and waits for the weak ones in ${p}.`,`Over ${p}, ${n} turns on ${what}.`][nth];
  if(!(s.inn&I.LAND))return[`${n} drives ${what}, into rings of light in ${p}, and feeds on them.`,`${n} sets snares of light for ${what} of ${p}.`,`${n} turns on ${what} of ${p}.`][nth];
  return[q.size>s.size+.08?`${n} hunts in bands now. It goes after ${what} of ${p}, far larger than itself.`:`${n} goes out in bands after ${what} of ${p}.`,`${n} sharpens stone and bone, and hunts ${what} of ${p}.`,`${n} lies in wait for ${what}, along the paths of ${p}.`][nth]}
 if((s.inn&I.FLIGHT)&&!(q.inn&I.FLIGHT))return`${s.name} drops out of the sky over ${p} on ${what}.`;
 if(s.inn&I.FLIGHT)return`${s.name} chases ${what}, through the air over ${p}.`;
 return(s.inn&I.LAND)?`${s.name} runs down ${what}, in ${p}.`:`${s.name} hunts ${what}, through ${p}.`}
function preyOn(S,s){const q=S.sp.find(o=>o.id===s.prey);if(!q)return;const mind=s.inn&I.MIND,sk=mind?Math.min(1,.3+(S.tick-s.hT)/250):1,a=s.pop,b=q.pop;let took=0;
 for(let k=0;k<NR;k++){const P=a[k],N=b[k];if(P<=.1||N<=0)continue;
  const f=mind?.3*sk*P/(P+3):.07*P/(P+8)*q.def*N/(N+5),t=N*f;b[k]=N-t<.03?0:N-t;took+=t;a[k]+=t*.04}
 q.bite=q.bite*.97+.03*took/(q.tot+1)}
function disperse(S){const tmp=S.tmp;
 for(const s of S.sp){const p=s.pop,q=s.suit,d=s.disp;tmp.fill(0);
  for(let k=0;k<NR;k++){const v=p[k];if(v<.3)continue;const x=k%RG,z=k/RG|0,m=v*d;
   if(x>0&&q[k-1]>.04){tmp[k-1]+=m;tmp[k]-=m}if(x<RG-1&&q[k+1]>.04){tmp[k+1]+=m;tmp[k]-=m}
   if(z>0&&q[k-RG]>.04){tmp[k-RG]+=m;tmp[k]-=m}if(z<RG-1&&q[k+RG]>.04){tmp[k+RG]+=m;tmp[k]-=m}}
  for(let k=0;k<NR;k++)if(tmp[k]!==0)p[k]+=tmp[k];
  /* now and then a few individuals raft or drift to a place that is not next door */
  if(S.R()<.15){const k=s.kmax|0;if(p[k]>1){const x=clamp((k%RG)+Math.round((S.R()-.5)*13),0,RG-1),z=clamp((k/RG|0)+Math.round((S.R()-.5)*13),0,RG-1),t=z*RG+x;if(p[t]<=0&&q[t]>.15)p[t]=.3}}}}
function census(S){for(let i=S.sp.length-1;i>=0;i--){const s=S.sp[i];if(s.tot<.06)kill(S,s);else if(!s.est&&S.tick-s.born>25&&s.tot>3)establish(S,s)}}

/* ---------- planet ---------- */
/* The air. Light-eaters that split water give off oxygen (once the iron in the sea has rusted); eaters of hydrogen give off methane.
   The two burn each other up, so only what is left over of the stronger gathers in the air: a world has an oxygen sky or a
   methane sky, and can turn from one to the other. Hydrogen comes out of the planet itself and is eaten or burnt away. */
function globals(S){
 const P=S.P,st=S.stats;
 S.dust*=.989;if(S.dust<.002)S.dust=0;S.acid*=.992;S.co2P*=.9975;S.ventBoost=1+(S.ventBoost-1)*.996;
 if(S.storm>0)S.storm--;else S.stormAmp=0;
 const ct=Math.max(.15,.6+.9*P.geo-.5*Math.min(1,st.photoLand/2500));S.co2+=(ct-S.co2)*.004;
 S.Tg+=(targetT(S)-S.Tg)*.03;S.sea+=(S.W.sea0-8*S.iceFrac-S.sea)*.008;
 const pp=st.oxy;
 if(S.iron>0&&pp>0){S.iron-=pp*4.5e-7*(1.4-.8*P.geo);if(S.iron<=0){S.iron=0;say(S,'air','The iron in the seas has rusted away. Oxygen starts to build in the water and the air.')}}
 const A=.31*(1-Math.exp(-pp/5200))*(S.iron>0?.04:1),B=.3*(1-Math.exp(-st.meth/1900));
 S.o2+=(Math.max(0,A-.9*B)-S.o2)*.004;S.ch4+=(Math.max(0,B-.9*A)-S.ch4)*.004;
 S.h2+=((.04+.1*P.geo)*(1-clamp(S.o2/.04,0,1))*(1-.55*st.meth/(st.meth+1100))-S.h2)*.003;
 if(S.o2>.03)chapter(S,S.chapN.haze!==undefined&&S.chapN.oxy===undefined?'burn':'oxy');
 if(S.ch4>.08)chapter(S,S.chapN.oxy!==undefined&&S.chapN.haze===undefined?'choke':'haze');
 if(!S.blue&&S.o2>.1){S.blue=1;say(S,'air','The haze clears. The sky takes its colour.')}else if(S.blue&&S.o2<.04){S.blue=0;say(S,'air','The oxygen is used up. The haze comes back.')}
 if(!S.hazy&&S.ch4>.1){S.hazy=1;say(S,'air','Methane gathers into a haze and the world grows warmer under it.')}else if(S.hazy&&S.ch4<.03){S.hazy=0;say(S,'air','The methane haze thins away.')}
 if(!S.iceAge&&S.iceFrac>.3){S.iceAge=1;say(S,'air','Ice spreads out from the cold north and the seas draw back.');if(S.alive)chapter(S,'ice')}
 else if(S.iceAge&&S.iceFrac<.14){S.iceAge=0;say(S,'air','The ice retreats.')}}

/* ---------- events: each rolls a magnitude m in 0..1; effects range from a local scar to a mass extinction ---------- */
/* The close of a story is calm. From LATE of it on nature sends only small events: the same numbers are drawn from S.R as before and what
   comes of them is weakened, to a magnitude of .3 at most, which has no aftermath and so no mass dying. In the last LULL ticks it sends
   none, so that the air is clear when the story is over. What the viewer sets off stays as it is.
   over: the story is told. The world stands still from then on (simTick), and whoever asks whether a story is finished asks here. */
const LATE=.865,LULL=300,over=S=>S.tick>=TOTAL,calm=(S,m)=>S.tick>TOTAL-LULL?-1:m*lerp(1,.3,smooth(LATE-.025,LATE,S.tick/TOTAL));
function blast(S,x,z,Rb,fmax,land){for(let k=0;k<NR;k++){const d=Math.hypot(rcx(k)-x,rcz(k)-z),f=clamp(1.2-d/Rb,0,1)*fmax;if(f<=0)continue;const g=land&&S.e[k]<-6?.4:1;for(const s of S.sp)s.pop[k]*=1-f*g}}
function evMeteor(S,x,z,m,user){
 if(!user&&(m=calm(S,m))<0)return;
 const W=S.W,R=S.R;x=clamp(x,-225,225);z=clamp(z,-225,225);
 const rad=5+24*m,k0=regOf(x,z),wet=hAt(W,x,z)<S.sea-1,n0=S.sp.length,G=m*m,Rb=rad*4.5;
 const ed={t:'c',at:S.tick,x,z,r:rad,d:rad*.4};W.edits.push(ed);crater(W,ed);regionElev(S);S.terrainDirty=true;W.reefs.forEach((o,i)=>{if(Math.hypot(o.x-x,o.z-z)<rad*1.2)S.reef.z[i]=0});reefCover(S);
 S.dust=Math.min(1.3,S.dust+G*1.3);blast(S,x,z,Rb,.995,false);
 for(let k=0;k<NR;k++){const d=Math.hypot(rcx(k)-x,rcz(k)-z),f=clamp(1.2-d/Rb,0,1);if(f>0){S.orgB[k]+=.5*m*f+.05;S.nutB[k]+=1.2*m*f}
  else if(wet&&Math.abs(S.e[k])<5)for(const s of S.sp)s.pop[k]*=1-.5*m}
 for(const s of S.sp){const ex=s.hab>0||(s.inn&I.FLIGHT)?1:lerp(.85,.2,clamp(-s.hab*1.2,0,1));scalePop(s,Math.exp(-30*G*(.12+.9*s.size)*ex*(.4+1.2*R())))}
 say(S,'event',(m>.7?'A mountain of rock and ice':m>.35?'A large meteor':'A meteor')+' strikes '+placeName(S,k0)+'.'+(m>.6?' Dust veils the sun and the world cools.':m>.3?' Dust dims the sky for a while.':wet?' The sea closes over it.':' The crater glows, then cools.')+(S.alive?'':' It brings water, carbon and heat.')).m=r3(m);
 if(S.alive&&(user||m>.3))S.pending.push({at:S.tick+140,ext:S.extinct,n:n0});
 S.fx.push({t:'meteor',x,z,m,rad});updateEnv(S)}
function evVolcano(S,vi,m,user){
 if(!user&&(m=calm(S,m))<0)return;
 const W=S.W,R=S.R,v=W.volc[vi];if(!v)return;const n0=S.sp.length,cat=m>.8,k0=regOf(v.x,v.z);
 if(user||S.tick<LATE*TOTAL)for(let i=m>.75?3:m>.4?2:1;i>0;i--)W.edits.push(lavaRun(S,v,m));
 blast(S,v.x,v.z,30+70*m,.97*(.5+.5*m),true);
 for(let k=0;k<NR;k++){const d=Math.hypot(rcx(k)-v.x,rcz(k)-v.z);S.nutB[k]+=1.5*m*Math.exp(-d*d/16000)}
 S.dust=Math.min(1.3,S.dust+.22*m+(cat?.45:0));S.co2P+=.7*m;S.acid=Math.min(1,S.acid+.15*m+.7*m*m);S.ventBoost+=.8*m;S.h2+=.03*m;
 for(const s of S.sp)scalePop(s,Math.exp(-(cat?18*(m-.6):1.5*m)*((s.inn&I.SHELL)?1.6:.8)*(s.hab<=0?1:.55)*(.4+.8*s.size)*(.4+1.2*R())));
 const nm='The '+dirName(k0)+' volcano';
 say(S,'event',cat?`The crust splits. ${nm} pours out lava and ash for an age. The seas turn sour and the air grows thick.`:m>.4?`${nm} erupts. Ash falls far and wide and the seas grow more acid.`:`${nm} rumbles and builds new rock.`).m=r3(m);
 if(S.alive&&(user||m>.3))S.pending.push({at:S.tick+160,ext:S.extinct,n:n0});
 S.fx.push({t:'volcano',vi,m});updateEnv(S)}
/* Where lava runs: out of the crater on one side or another (of four the lowest) and down the slope it finds, on into the sea for a few steps, or until it has gone as far as it can.
   It runs far and lies thin, so that a cone does not grow into a spire over a story */
function lavaRun(S,v,m){const W=S.W,R=S.R,p=[],r1=x=>Math.round(x*10)/10;let a=0,lo=1e9;
 for(let i=0;i<4;i++){const b=R()*TAU,h=Math.max(S.sea-6,hAt(W,v.x+Math.cos(b)*v.R*1.1,v.z+Math.sin(b)*v.R*1.1));if(h<lo){lo=h;a=b}}
 let x=v.x+Math.cos(a)*v.R*.17,z=v.z+Math.sin(a)*v.R*.17,dx=Math.cos(a),dz=Math.sin(a),b=0;
 for(let i=0,wet=0,n=18+30*m;i<n&&wet<6;i++){const e=hAt(W,x,z)-S.sea;if(e<-5.5||Math.abs(x)>ROOMIN-14||Math.abs(z)>ROOMIN-14)break;if(e<0)wet++;p.push(r1(x),r1(z));
  const gx=hAt(W,x-4,z)-hAt(W,x+4,z),gz=hAt(W,x,z-4)-hAt(W,x,z+4),l=Math.hypot(gx,gz)||1,k=.5*Math.min(1,l/1.4),o=Math.hypot(x-v.x,z-v.z)||1;
  b=b*.8+(R()-.5)*.75;const nx=dx*.6+gx/l*k-dz*b*.6+(x-v.x)/o*.12,nz=dz*.6+gz/l*k+dx*b*.6+(z-v.z)/o*.12,q=Math.hypot(nx,nz)||1;dx=nx/q;dz=nz/q;x+=dx*3;z+=dz*3}
 return{t:'l',at:S.tick,dur:120+GT*Math.round(12*m),x:v.x,z:v.z,r:v.R,w:8+4*m,d:.5+m,sea:r3(S.sea),p}}
function evSolar(S,m,user){
 if(!user&&(m=calm(S,m))<0)return;
 const R=S.R,n0=S.sp.length,sh=clamp(S.o2/.17+S.ch4/.2,0,1);
 S.storm=Math.max(S.storm,60+240*m);S.stormAmp=Math.max(S.stormAmp,m);
 for(const s of S.sp){const ex=s.hab>.02||(s.inn&I.FLIGHT)?1:s.hab>-.35?.45:0;if(ex)scalePop(s,Math.exp(-12*m*ex*(1-.88*sh)*(.4+1.2*R())))}
 for(let k=0;k<NR;k++)if(S.e[k]>-8)S.orgB[k]+=.25*m;
 say(S,'event',(m>.6?'A violent solar storm':'A solar storm')+' washes over the planet.'+(!S.alive?' Hard light breaks molecules apart and knits new ones.':sh<.4?' With nothing in the air to shield it, life near the surface burns. In the deep, nothing notices.':S.o2>S.ch4?' The ozone layer takes most of the blow. Mutations run high for a while.':' The haze takes most of the blow. Mutations run high for a while.'));
 if(S.alive&&(user||m>.3))S.pending.push({at:S.tick+120,ext:S.extinct,n:n0});
 S.fx.push({t:'solar',m})}
/* ---------- islands ----------
   Once or twice in a story, and before its last hour, a vent in the sea builds a low island, 28 to 47 units across, over four to six eruptions of 200 ticks with quiet between them: the first
   comes to just under the water, the second over it. S.isle: at, the ticks at which one is to begin; cur, the one that is being built (k its region, j how many eruptions it has had, next the tick
   of the next, up when it came over the water, end when it was done, li, fe, tr when lichens or mosses, stems and trees first stood on it); old, those that are done. The wind brings plants to
   them (settle), and the new rock (S.raw) sees to the order. */
function islePlan(S){const R=S.R,at=[TOTAL*(.15+.17*R())|0],b=R(),c=R();if(b<.3+.4*S.P.geo)at.push(TOTAL*(.46+.14*c)|0);return{at,cur:null,old:[]}}
function islePlace(S,r){const W=S.W,R=S.R;
 for(let t=0;t<240;t++){const k=R()*NR|0,x=rcx(k)+(R()-.5)*9,z=rcz(k)+(R()-.5)*9,dep=S.sea-hAt(W,x,z),easy=t>140;
  if(Math.abs(x)>190||Math.abs(z)>190||dep<3.5||dep>(easy?16:10)||S.moist[k]<(easy?.3:.5)||S.ice[k]||W.volc.some(o=>Math.hypot(o.x-x,o.z-z)<o.R*.5+r)||S.isle.old.some(o=>Math.hypot(o.x-x,o.z-z)<70))continue;
  let open=true;for(let a=0;a<14&&open;a++)for(const q of[r*.8,r*1.3+(easy?3:8)])if(S.sea-hAt(W,x+Math.cos(a*TAU/14)*q,z+Math.sin(a*TAU/14)*q)<(easy?.8:1.5)){open=false;break}
  if(open)return{k,x,z,dep}}
 return null}
function isles(S){const L=S.isle,W=S.W,R=S.R,t=S.tick;let c=L.cur;
 if(!c&&L.at.length&&t>=L.at[0]&&S.P.nature){const r=14+9*R(),p=t<TOTAL*.72?islePlace(S,r):null;
  if(!p){if(t>=TOTAL*.72)L.at.shift();else L.at[0]=t+300;return}
  L.at.shift();c=L.cur=Object.assign(p,{r,top:2.6+.09*r,f:1+.3*R(),a:R()*TAU,g:R()*1e6|0,sea:r3(S.sea),n:4+(R()*3|0),j:0,next:t,t0:t,up:0,end:0,li:0,fe:0,tr:0});
  say(S,'event',`The sea boils in the ${dirName(c.k)} sea. A vent has opened in the floor, and rock piles up around it.`).m=.3}
 if(c&&c.j<c.n&&t>=c.next){const b=c.dep/(c.dep+c.top),at=j=>j<1?0:j<2?b*.94:b+(1-b)*(j-1)/(c.n-1),e={t:'i',at:t,dur:200,x:c.x,z:c.z,r:c.r,top:c.top,f:c.f,a:c.a,g:c.g,sea:c.sea,dep:c.dep,s0:at(c.j),s1:at(c.j+1)};
  c.j++;c.next=t+300+GT*(R()*26|0);if(c.j===c.n)e.last=1;W.edits.push(e);S.fx.push({t:'isle',x:c.x,z:c.z,m:c.j===2?.65:.3});
  for(let k=0;k<NR;k++){const d=Math.hypot(rcx(k)-c.x,rcz(k)-c.z);S.nutB[k]+=.6*Math.exp(-d*d/5000)}}
 if(c&&!c.up&&hAt(W,...hilltop(c))>S.sea+.4){c.up=t;say(S,'event',`An island breaks the surface of the ${dirName(c.k)} sea, black and steaming.`).m=.7;if(S.alive)chapter(S,'isle')}
 if(c&&c.j>=c.n&&t>c.next-60){c.end=t;L.old.push(c);L.cur=null;say(S,'event','The fire under the new island dies down. Its rock cools in the wind.').m=.2}
 if(S.alive&&t%20===0)for(const o of L.cur?L.old.concat(L.cur):L.old)if(o.up)settle(S,o)}
/* What the wind and the waves bring to an island: now and then a few of some land plant that can live there by now. And what is told of it */
function settle(S,o){const R=S.R,k=o.k,fit=S.sp.filter(s=>s.est&&s.guild===1&&(s.inn&I.LAND)&&(s.inn&I.MULTI)&&!(s.inn&I.FLIGHT)&&s.suit[k]>.04),x=R(),w=hAt({h:S.W.raw},o.x,o.z);   /* w: how new the rock still is. Its region can have a corner of old land, so what grows there is no news of the island yet */
 if(x<.16&&fit.length){const s=fit[R()*fit.length|0];if(s.pop[k]<.6)s.pop[k]=.6}
 for(const[key,top,f,what]of[['li',.95,s=>!(s.inn&I.VASC),'The first green on the new island: ${n} takes hold on the bare rock.'],['fe',.3,s=>(s.inn&I.VASC)&&!(s.inn&I.WOOD),''],['tr',.16,s=>s.inn&I.WOOD,'Trees on the new island. ${n} has found the soil deep enough.']]){
  if(o[key]||w>top)continue;const s=fit.find(s=>f(s)&&s.pop[k]>4);if(!s)continue;o[key]=S.tick;if(what)say(S,'mile',what.replace('${n}',s.name),k,s.id)}}
/* the ground, at the head of a tick */
function ground(S){const t=S.tick,W=S.W;if(t%GT)return;isles(S);let sea=0;if(t%ET===0)W.seas.push(sea=r3(S.sea));
 if(!groundStep(W,t,sea))return;regionElev(S);
 /* a reef that has come to stand dry wears away, also where nobody builds */
 if(t%ET===0){let any=false;const z=S.reef.z;W.reefs.forEach((o,i)=>{if(z[i]&&S.sea-hAt(W,o.x,o.z)<.9){z[i]=Math.max(0,z[i]-125);any=true}});if(any)reefCover(S)}}
function nature(S){
 if(!S.P.nature)return;const R=S.R;
 /* the young planet is struck more often, but only while it is bare: life comes early, and the rain of rock is over by then.
    What falls on young life is weaker too: half the strength at first, the whole of it from .3 of the story */
 const young=Math.exp(-S.tick/300);
 if(R()<.0005*(1+5*young))evMeteor(S,(R()-.5)*WS*.9,(R()-.5)*WS*.9,Math.pow(R(),3)*(S.alive?lerp(.5,1,smooth(.05,.3,S.tick/TOTAL)):1),false);
 if(R()<.0004*(.3+1.7*S.P.geo))evVolcano(S,R()*S.W.volc.length|0,R()*R(),false);
 if(R()<.00035)evSolar(S,Math.pow(R(),1.7),false)}

function simTick(S){
 if(over(S))return;
 S.tick++;ground(S);globals(S);if(S.tick-S.envT>=4)updateEnv(S,false);chemStep(S);
 if(S.alive){
  if(S.sp.length){popStep(S);hunting(S);if(S.tick&1)disperse(S);census(S);speciate(S);reefs(S)}
  if(!S.sp.length){S.alive=false;S.chem=5;const st=S.stats;st.photoSea=st.photoLand=st.rotLand=st.landAnimal=st.oxy=st.meth=st.total=st.weeds=st.green=st.ferns=st.trees=st.bodies=st.movers=st.ashore=st.walkers=0;say(S,'era','Nothing is left alive. The chemistry starts over.')}}
 chapStep(S);nature(S);
 for(let i=S.pending.length-1;i>=0;i--){const p=S.pending[i];if(S.tick<p.at)continue;S.pending.splice(i,1);const lost=S.extinct-p.ext,fr=lost/Math.max(1,p.n);if(fr>.5&&p.n>=8)chapter(S,'dying');
  say(S,'after',lost<=0?'Life absorbs the blow.':fr>.5?`A mass extinction. ${lost} of ${p.n} lineages are gone, and the survivors inherit an emptied world.`:fr>.2?`${lost} of ${p.n} lineages did not survive the aftermath.`:`${lost} lineage${lost>1?'s were':' was'} lost in the aftermath.`)}}

/* ---------- save and load ---------- */
const r3=v=>Math.round(v*1000)/1000;
function saveSim(S){
 const arr=a=>Array.from(a,r3),sparse=a=>{const o=[];for(let k=0;k<NR;k++)if(a[k]>0)o.push(k,r3(a[k]));return o};
 return{v:SAVEV,P:S.P,tick:S.tick,rng:S.R.o.a,alive:S.alive,lifeT:S.lifeT,chem:S.chem,origin:S.origin,chap:S.chap,chapN:S.chapN,chapQ:S.chapQ,chapT:S.chapT,
  g:[S.sea,S.Tg,S.co2,S.co2P,S.o2,S.iron,S.dust,S.acid,S.storm,S.stormAmp,S.ventBoost,S.blue,S.iceAge,S.ch4,S.h2,S.hazy],
  org:arr(S.org),orgB:arr(S.orgB),nutB:arr(S.nutB),edits:S.W.edits,seas:S.W.seas,isle:S.isle,nextId:S.nextId,innFirst:S.innFirst,innBy:S.innBy,innTry:S.innTry,kinds:S.kinds,extinct:S.extinct,
  sp:S.sp.map(s=>({id:s.id,parent:s.parent,born:s.born,est:s.est,gain:s.gain,guild:s.guild,inn:s.inn,ph:s.ph,br:s.br,nic:s.nic,b:s.b,size:r3(s.size),topt:r3(s.topt),ttol:r3(s.ttol),hab:r3(s.hab),htol:r3(s.htol),r0:r3(s.r0),mut:r3(s.mut),hue:r3(s.hue),hue2:r3(s.hue2),v:s.v.map(r3),prey:s.prey,hT:s.hT,hN:r3(s.hN),hA:s.hA,kept:s.kept,herd:s.herd,bite:r3(s.bite),peak:r3(s.peak),name:s.name,pop:sparse(s.pop)})),
  dead:S.dead,log:S.log,pending:S.pending,reef:[S.reef.t,Array.from(S.reef.z,(z,i)=>z*4+S.reef.f[i]),Array.from(S.reef.by)]}}
function loadSim(o){
 if(o.v!==SAVEV)throw new Error('a world from another version');
 const S=newSim(o.P);regrow(S.W,o.edits,o.seas,o.tick);S.isle=o.isle;
 S.tick=o.tick;S.alive=o.alive;S.lifeT=o.lifeT;S.chem=o.chem;S.origin=o.origin;S.chap=o.chap;S.chapN=o.chapN;S.chapQ=o.chapQ;S.chapT=o.chapT;S.era=S.chap.length;
 [S.sea,S.Tg,S.co2,S.co2P,S.o2,S.iron,S.dust,S.acid,S.storm,S.stormAmp,S.ventBoost,S.blue,S.iceAge,S.ch4,S.h2,S.hazy]=o.g;
 S.org.set(o.org);S.orgB.set(o.orgB);S.nutB.set(o.nutB);S.nextId=o.nextId;S.innFirst=o.innFirst;S.innBy=o.innBy;S.innTry=o.innTry;S.kinds=o.kinds;S.extinct=o.extinct;
 S.dead=o.dead;S.log=o.log;S.pending=o.pending;
 for(const d of o.sp){const s=mkSpecies(S,null);S.nextId--;Object.assign(s,d,{pop:s.pop});let km=0,kv=0;for(let i=0;i<d.pop.length;i+=2){s.pop[d.pop[i]]=d.pop[i+1];s.tot+=d.pop[i+1];if(d.pop[i+1]>kv){kv=d.pop[i+1];km=d.pop[i]}}s.kmax=km;derive(s,S.aff.cast);S.sp.push(s)}
 {const B=S.reef,[t,z,by]=o.reef;B.t=t;z.forEach((v,i)=>{B.z[i]=v>>2;B.f[i]=v&3});B.by.set(by);reefCover(S)}
 regionElev(S);updateEnv(S);S.terrainDirty=true;S.R.o.a=o.rng;return S}   /* the dice last: nothing above may have thrown them */


export{nature,TOTAL,TAU,rcx,rcz,hAt,clamp,NR,saveSim,newSim,loadSim,evMeteor,evVolcano,evSolar,GYR,CHEMN,CHAP,CHEM,hsl,KIND,STEPW,SAVEV,placeName,I,simTick,WS,HN,fbm,RG,mkRng,lerp,smooth,mix3,RS,regOf,noise2,gauss,stamp,GT,kindOf,derive,breath,eats,hunter,over,hilltop,roll};
