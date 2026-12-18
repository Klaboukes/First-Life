// Fish, and what swims as fish do under water (seals, sea lions, whales, dolphins): how each family is built, how it swims, and how it
// is painted.
// A kind is built on the frame of its family: the outline of its body (how deep, where it is deepest, how narrow the tail stalk), its fins
// (where they stand on the back and the belly, how tall, how far raked back), its tail (forked, a crescent, round, square, a shark's with
// the upper lobe long, a lyre, a whale's flat flukes), its head, and where it bends when it swims: a tuna at the tail alone, a jack in its
// rear half, a shark along most of it; a wrasse, a damselfish, a tang hardly bend and row with their breast fins instead, a sea lion flies
// with its fore flippers, a whale and a dolphin bend up and down. The clock of the beat runs with the water covered.
// A school goes round its own stretch of water as one, and weaves: each fish follows the way the one ahead went, so a turn runs through the
// school from front to back, and no fish turns faster than it travels. Fish that hover keep to their patch of water: each swims to a place
// in it, hangs a while with its fins working, and goes on, turning only as it travels.
// A fish is painted as masses that lie in its own planes: its side in the plane of its back and belly, so that seen from above it is a
// narrow back and head-on a thin upright lens; its back from above; its depth across head-on. Its marks (bands, stripes, spots, the tips
// of its fins) are in nature.js.
import {TAU,lerp,smooth,mul,mix3,WY,way,wideOf,weave} from '../world/world.js';
import {put,lie} from '../paint/brush.js';
import {H,lit,cam,SURF,GLINT} from '../paint/paint.js';

const rnd=Math.random,PI=Math.PI,clamp=(x,a,b)=>x<a?a:x>b?b:x,ONE=[1,1,1];
const cap=c=>{const m=Math.max(c[0],c[1],c[2]);if(m>1.2){const k=1.2/m;c[0]*=k;c[1]*=k;c[2]*=k}return c};

/* THE FRAMES, in shares of the kind's length from the snout (0) to the end of the tail (1); heights in shares of its depth (nature.js:
   deep). plane: 0 it bends from side to side, 1 up and down (a whale); wd: how thick it is, in shares of its depth; mx: where it is
   deepest; tl: how long the tail fin is; ped: how deep the tail stalk is; hd: its head (point: a small pointed snout, sn long; jaw: a
   barracuda's; hump: a humphead wrasse's brow; beak: a parrotfish's; mouth: a bass's wide mouth; big: a sheephead's; snout: a shark's;
   flat: a whale shark's broad head; seal; blunt: a sperm whale's; melon: a dolphin's; rostrum: a rorqual's); hu: how high the brow rises;
   tail: fork, lunate, lyre, round, trunc, het (a shark's), fluke (a whale's, lying flat), flip (a seal's hind flippers), clavus (a sunfish's);
   tsp: how far its lobes spread (radians), tw: how broad they are; dor, anal: the fins on the back and the belly, each [from, to, height,
   how far behind its base the tip lies]; pen: a pennant (the long first spines of a bannerfish), fil: a male's long dorsal spine, thr: the
   thread off the back of a butterflyfish's fin; fins: finlets (a tuna's); scute: the hard scales of a jack's tail stalk; gill: a shark's
   gill slits; pec: the breast fins [where, how long, how far they row; form: sickle, wing, flip]; swing: the fins on the back and the belly
   beat from side to side (a sunfish); web: the fins on the back and the belly are a membrane that runs out of the body all along it (the
   round fish of the reef), and a band across the body ends in a point inside its outline; round: the body is one round mass (how deep, in
   shares of its depth); jowl: a grouper's heavy lower jaw, lip and gill cover; muz: a sea lion's long muzzle.
   How it swims: amp, how far the tail goes to the side (in shares of the length); bp, how much of the body bends (more: only the tail);
   h0, how far the head goes along; kw, how far the wave falls behind from head to tail (radians); stride, how far it goes on one beat (in
   lengths); idle, how fast its fins go on when it hangs still; row, how far the breast fins row (they swim, and the tail is held).
   Of the frames whale and dolphin only how they swim counts here: whales and dolphins are painted in whales.js. */
const FISH={plane:0,eye:.05,wd:.45,mx:.36,tl:.2,ped:.12,hd:'',sn:0,hu:0,tail:'fork',tsp:.55,tw:.32,dor:[[.28,.72,.25,0]],anal:[[.58,.76,.22,0]],pen:0,fil:0,thr:0,fins:0,scute:0,gill:0,
 pec:[.25,.15,0,''],swing:0,web:0,round:0,jowl:0,muz:0,amp:.07,bp:2,h0:.05,kw:3.5,stride:.8,idle:.3,row:0};
const damsel={mx:.38,wd:.38,dor:[[.26,.76,.32,.04]],anal:[[.58,.78,.32,.04]],tail:'fork',tsp:.5,row:.8,amp:.035,bp:2.5,stride:.6,idle:.5,pec:[.26,.17,1,'']};
const disc={mx:.45,wd:.26,hd:'point',sn:.04,tl:.15,web:1,round:1,row:.75,amp:.04,bp:2.5,stride:.6,idle:.5,pec:[.3,.15,1,'']};
const BUILD={fusilier:{mx:.38,wd:.5,dor:[[.3,.74,.18,0]],anal:[[.6,.76,.16,0]],tl:.22,tsp:.62,amp:.08,bp:2.2},
 damsel,
 anthias:{...damsel,mx:.37,tail:'lyre',tl:.25,tsp:.55,tw:.26,fil:1},
 tang:{...disc,dor:[[.2,.86,.22,0]],anal:[[.48,.86,.2,0]],tail:'lunate',tl:.16,tsp:.8,tw:.24},
 banner:{...disc,pen:1,dor:[[.3,.82,.45,.03]],anal:[[.5,.84,.5,.05]],tail:'trunc',sn:.06},
 butterfly:{...disc,dor:[[.2,.85,.3,.02]],anal:[[.52,.85,.32,.02]],tail:'round',thr:1},
 jack:{mx:.36,wd:.42,ped:.06,dor:[[.3,.42,.22,0],[.46,.82,.16,0]],anal:[[.56,.82,.15,0]],tl:.24,tsp:.65,tw:.24,amp:.08,bp:2.6,kw:3,scute:1,pec:[.27,.22,0,'sickle']},
 tuna:{eye:.035,mx:.42,wd:.72,ped:.05,dor:[[.26,.4,.16,0],[.45,.53,.32,.05]],anal:[[.52,.6,.3,.05]],fins:7,tail:'lunate',tl:.22,tsp:1.02,tw:.17,amp:.06,bp:6,h0:.02,kw:1.6,stride:.7,pec:[.27,.16,0,'sickle']},
 barracuda:{eye:.035,mx:.45,wd:.75,hd:'jaw',dor:[[.36,.43,.45,.01],[.66,.73,.45,.02]],anal:[[.68,.75,.4,.02]],tl:.15,tsp:.62,amp:.06,bp:1.8,pec:[.22,.1,0,'']},
 wrasse:{mx:.36,wd:.45,dor:[[.24,.84,.18,0]],anal:[[.56,.84,.18,0]],tail:'round',tl:.17,tsp:.4,row:1,amp:.02,bp:3,stride:.55,idle:.5,pec:[.26,.14,1,'']},
 batfish:{mx:.4,wd:.2,tl:.17,web:1,round:1,tail:'trunc',dor:[[.24,.66,.45,.1]],anal:[[.42,.72,.42,.08]],row:.6,amp:.035,bp:2.5,stride:.6,idle:.5,pec:[.3,.12,1,'']},
 bass:{mx:.33,wd:.5,hd:'mouth',dor:[[.27,.8,.26,.01]],anal:[[.62,.78,.28,.01]],tail:'round',tl:.18,amp:.08,bp:2,pec:[.3,.15,.2,'']},
 chub:{mx:.42,wd:.4,dor:[[.26,.8,.2,0]],anal:[[.58,.8,.2,0]],tsp:.45,amp:.06},
 herring:{mx:.4,wd:.5,dor:[[.4,.52,.28,.01]],anal:[[.68,.78,.12,0]],tsp:.6,amp:.07},
 shark:{eye:.018,mx:.33,wd:.8,hd:'snout',dor:[[.33,.45,.8,.06],[.68,.73,.3,.02]],anal:[[.7,.74,.25,.02]],tail:'het',tl:.26,tw:.28,amp:.09,bp:1.4,h0:.08,kw:4,gill:1,pec:[.27,.2,0,'wing']},
 mola:{eye:.035,mx:.5,wd:.3,tl:.07,round:.8,tail:'clavus',dor:[[.56,.7,.5,.07]],anal:[[.56,.7,.5,.07]],swing:1,amp:0,stride:.5,idle:.7,pec:[.36,.08,.6,'']},
 seal:{eye:.04,mx:.4,wd:1,hd:'seal',tail:'flip',tl:.16,tsp:.3,tw:.38,dor:[],anal:[],amp:.12,bp:2.5,kw:2.5,stride:.9,pec:[.24,.11,0,'flip']},
 sealion:{eye:.035,mx:.4,wd:.95,hd:'seal',muz:1,tail:'flip',tl:.14,tsp:.25,tw:.35,dor:[],anal:[],row:1.3,amp:.025,bp:3,stride:1,pec:[.28,.24,1.3,'flip']},
 whale:{eye:.01,plane:1,mx:.33,wd:.95,hd:'rostrum',tail:'fluke',tl:.13,tsp:1,tw:.35,dor:[[.66,.71,.18,.02]],anal:[],amp:.06,bp:2.5,h0:.03,kw:2.5,stride:1,pec:[.26,.12,0,'flip']},
 dolphin:{eye:.02,plane:1,mx:.38,wd:.9,hd:'melon',tail:'fluke',tl:.13,tsp:1,tw:.35,dor:[[.42,.55,.75,.07]],anal:[],amp:.07,bp:2.5,h0:.03,kw:2.5,stride:1,pec:[.27,.13,0,'flip']}};
/* which frame a kind is built on, by its genus; and what a genus has besides */
const KIND={Caesio:'fusilier',Chromis:'damsel',Hypsypops:'damsel',Pseudanthias:'anthias',Paracanthurus:'tang',Zebrasoma:'tang',Zanclus:'banner',Heniochus:'banner',
 Chaetodon:'butterfly',Caranx:'jack',Seriola:'jack',Trachurus:'jack',Thunnus:'tuna',Sphyraena:'barracuda',Cetoscarus:'wrasse',Cheilinus:'wrasse',Bodianus:'wrasse',
 Oxyjulis:'wrasse',Platax:'batfish',Paralabrax:'bass',Stereolepis:'bass',Epinephelus:'bass',Girella:'chub',Medialuna:'chub',Sardinops:'herring',Carcharhinus:'shark',
 Triakis:'shark',Prionace:'shark',Rhincodon:'shark',Mola:'mola',Phoca:'seal',Zalophus:'sealion',Physeter:'whale',Balaenoptera:'whale',Delphinus:'dolphin',
 /* those of the surface, for a line-up under water (parade in fauna.js): how they swim there */
 Megaptera:'whale',Eschrichtius:'whale',Balaena:'whale',Delphinapterus:'dolphin',Monodon:'dolphin',Tursiops:'dolphin',Stenella:'dolphin',Lagenorhynchus:'dolphin',Phocoena:'dolphin',Orcaella:'dolphin'};
const GEN={Zanclus:{sn:.13,tail:'lunate',tsp:.75,tw:.22},
 Hypsypops:{tsp:.32,tw:.45},
 Zebrasoma:{tail:'trunc',sn:.06,dor:[[.2,.86,.36,0]],anal:[[.46,.86,.32,0]]},
 Caranx:{hu:.08,pec:[.27,.26,0,'sickle']},
 Trachurus:{mx:.38,dor:[[.3,.42,.2,0],[.46,.84,.12,0]],anal:[[.58,.84,.11,0]]},
 Cetoscarus:{hd:'beak',tail:'lunate',tsp:.55,tw:.28,tl:.19},
 Cheilinus:{hd:'hump',hu:.18,tl:.2,dor:[[.26,.86,.2,.04]],anal:[[.56,.86,.2,.04]]},
 Bodianus:{hd:'big',tail:'trunc',hu:.06},
 Oxyjulis:{wd:.55,mx:.4},
 Medialuna:{tail:'lunate',tsp:.8,tw:.22},
 Epinephelus:{hu:.04,jowl:1,dor:[[.27,.58,.18,0],[.58,.82,.28,.02]],anal:[[.62,.8,.28,.02]]},
 Stereolepis:{tail:'trunc',jowl:1,hu:.1,dor:[[.28,.56,.13,0],[.58,.82,.26,.02]],anal:[[.62,.8,.26,.02]]},
 Paralabrax:{tail:'trunc'},
 Rhincodon:{hd:'flat',wd:1.1,dor:[[.38,.5,.6,.04],[.7,.74,.2,.01]],anal:[[.72,.75,.18,.01]],amp:.06,bp:2,stride:.45,pec:[.27,.18,0,'wing'],lo:.7},
 Prionace:{pec:[.27,.32,0,'wing'],dor:[[.38,.48,.7,.05],[.7,.74,.25,.01]]},
 Triakis:{dor:[[.36,.46,.55,.03],[.62,.7,.45,.03]],tsp:.35,amp:.1,bp:1.2},
 Physeter:{hd:'blunt',mx:.25,dor:[[.62,.72,.1,0]],pec:[.24,.07,0,'flip']},
 Balaenoptera:{dor:[[.7,.74,.16,.02]],pec:[.22,.1,0,'flip']}};
function build(d){const g=d.latin.split(' ')[0],kind=KIND[g]||'chub',B={...FISH,...BUILD[kind],...(GEN[g]||{}),kind,genus:g};
 /* which of the kind's colours its belly is: its second colour, unless that is for its marks */
 const mk=d.mk||[],own=mk.some(m=>!Array.isArray(m[m.length-1]));
 B.mk=mk;B.tm=mk.find(m=>m[0]==='t')||null;B.belly=d.belly||(d.col2&&!own?d.col2:mix3(d.col,[1,1,1],.3));return B}
const frame=d=>d._f||(d._f=build(d));
export const fishFrame=frame;
/* how fast it travels, for the eye, which follows only what it can follow calmly */
export const fishSpeed=d=>d.hover?hoverPace(d):d.speed||1.5;
const hoverPace=d=>Math.min((d.speed||1)*.4,d.size*1.6);

/* A SCHOOL THAT LINGERS. Barracuda and jacks hang in the water in a school by day, batfish and amberjack come up to a diver and
   circle, bannerfish, blacksmith, halfmoon and opaleye hang in the water where it brings them food: such a school, when the eye comes within
   30 m of it, slows to a drift of .2 m/s while the eye stays within 45 m and a minute or so after (four minutes at the most), then goes on,
   and not again for some minutes. Its pace eases in two stages, over some ten seconds: the eye can look closer at it (main.js), as it
   cannot at a school going by at its pace */
const LINGER={Caranx:1,Seriola:1,Sphyraena:1,Platax:1,Heniochus:1,Chromis:1,Girella:1,Medialuna:1},DRIFT=.2;
function linger(G,d,time,dt){if(G.pace===undefined){G.pace=G.pace1=1;G.lin=0;G.lt=-1e9;G.gap=0;G.wt=time}
 let want=1;if(LINGER[frame(d).genus]&&!d.hover&&!G.show&&G.ox!==undefined){const dd=Math.hypot(G.ox-cam.x,G.oz-cam.z,(G.y===null?cam.y:G.y)-cam.y);
  if(G.lin>0){G.lin-=dt;G.lon+=dt;if(dd<45&&G.lon<240)G.lin=Math.max(G.lin,20);if(dd>60)G.lin=0;if(G.lin<=0){G.lt=time;G.gap=150+rnd()*150}}
  else if(dd<30&&time-G.lt>G.gap){G.lin=60+rnd()*40;G.lon=0}
  if(G.lin>0)want=Math.min(1,DRIFT/(d.speed||1.5))}
 const k=Math.min(1,dt/4.5);G.pace1+=(want-G.pace1)*k;G.pace+=(G.pace1-G.pace)*k;
 /* the clock of its slow sways goes with its pace, so that a fish that drifts does not slide about as fast as one that swims on */
 G.wt+=Math.min(dt,.1)*G.pace}
/* the school as a whole, each frame: where its middle is (into o: x, z, how far it reaches), how high it swims */
export function school(G,d,time,dt,o){const g=G.g,S=d.size,n=G.list.length;linger(G,d,time,dt);const sp=(d.speed||1.5)*G.pace;
 if(!G.m){const sp=d.speed||1.5;G.len=Math.cbrt(n)*S*2.6+S*2;G.wid=wideOf(n,S);G.m=weave(g,d,n);G.th=g.ph+g.dir*time*sp/g.rad}
 /* it goes on along its way at its pace, however the way bends */
 let cx=g.cx,cz=g.cz;if(!d.hover&&!G.show){way(g,G.m,G.th);G.vm=Math.hypot(WY[2],WY[3])||1;G.th+=g.dir*sp*Math.min(dt,.1)/G.vm;way(g,G.m,G.th);G.vm=Math.hypot(WY[2],WY[3])||1;cx=WY[0];cz=WY[1]}
 G.ox=cx;G.oz=cz;
 /* hovering fish all face a little into the water that goes by, and that turns slowly */
 G.cur=g.ph+Math.sin(time*.011+g.r*5)*1.4;
 if(!G.show){const gy=Math.min(H(cx,cz)+g.alt,SURF-1.5-S*.5);G.y=G.y===null?gy:G.y+(gy-G.y)*Math.min(1,dt*.3)}
 o[0]=cx;o[1]=cz;o[2]=G.len+(d.hover?g.rad:0)}

/* WHAT ONE FISH DOES. In a school that travels it keeps its place: so far behind the front, so far to the side and up, each changing
   slowly, on the way the school goes. Its heading and how sharply it turns are those of the way at its place. Low over the floor it
   keeps clear of it on a damped spring. fresh: the school was out of sight, and the fish is put where it is now */
export function swim(G,a,d,dt,time,fresh){const B=frame(d),s=d.size*a.s,g=G.g;fresh=fresh||a.am===undefined;
 if(G.show)return show(G,a,d,B,s,dt);
 if(d.hover)return hover(G,a,d,B,s,dt,time,fresh);
 const sp=d.speed||1.5,dir=g.dir,wt=G.wt,lag=(a.r-.5)*G.len+Math.sin(wt*.031+a.ph*3)*Math.min(s*1.5,2),th=G.th-dir*lag/G.vm;way(g,G.m,th);
 const vx=WY[2]*dir,vz=WY[3]*dir,vm=Math.hypot(vx,vz)||1,tx=vx/vm,tz=vz/vm,kap=(WY[2]*WY[5]-WY[3]*WY[4])*dir/(vm*vm*vm);
 const lat=(a.r2-.5)*G.wid*2+Math.sin(wt*.047+a.ph)*Math.min(s*1.2,1.5),q=1-kap*lat;
 a.x=WY[0]-tz*lat;a.z=WY[1]+tx*lat;a.h=Math.atan2(tz,tx);a.k=kap/Math.max(q,.2);a.v=sp*G.pace*vm/G.vm*q;
 const up=(a.sd-.5)*Math.min(G.wid*1.2,4)+Math.sin(wt*.06+a.ph*3)*Math.min(s*.6,1);let yT=G.y+up;
 /* low over the floor: clear of it here and a little ahead; the height it makes for moves no faster than .3 m/s */
 if(g.alt<8){if((a.ft-=dt)<=0||a.fy===undefined){a.ft=.5+a.r*.4;const q=2+sp*1.5;a.fy=Math.max(H(a.x,a.z),H(a.x+tx*q,a.z+tz*q))}a.fs=a.fs===undefined||fresh?a.fy:a.fs+(a.fy-a.fs)*Math.min(1,dt*1.2);yT=Math.max(yT,a.fs+s*.8)}
 yT=Math.min(yT,SURF-1.2-s*.3);
 if(fresh){a.y=a.yt=yT;a.vy=0;if(a.am===undefined){a.cl=a.r*3;a.am=1;a.pt=0}}
 const w=1.1,qd=Math.min(dt,.1);a.yt+=clamp((yT-a.yt)*.6,-.3,.3)*qd;a.vy+=(w*w*(a.yt-a.y)-2*w*a.vy)*qd;a.y+=a.vy*qd;
 gait(a,B,s,a.v,sp,dt)}
/* the clock of the beat runs with the water covered, and the fins go on slowly when it hangs; it points its nose where it climbs or sinks */
function gait(a,B,s,v,vn,dt){a.cl+=Math.max(v,vn*B.idle)*dt/(B.stride*s);const amT=.45+.55*clamp(v/vn,0,1),k=Math.min(1,dt*.8);a.am+=(amT-a.am)*k;
 const pt=clamp(Math.atan2(a.vy||0,Math.max(v,.05))*.7,-.4,.4);a.pt+=(pt-a.pt)*k}
/* A FISH THAT HOVERS: it swims to a place in its group's patch, best one ahead of it and into the water that goes by, hangs a while and
   goes on. Speed and turn are eased in two stages, it turns no sharper than a circle of three times its length and only as it travels;
   the height it makes for moves no faster than a quarter of its pace */
function hover(G,a,d,B,s,dt,time,fresh){const g=G.g,vn=hoverPace(d)*Math.sqrt(a.s),kmax=.35/s;
 if(a.v===undefined){const an=a.ph*5.3+a.r*7,rr=g.rad*Math.sqrt(a.r2)*.9;a.x=g.cx+Math.cos(an)*rr;a.z=g.cz+Math.sin(an)*rr;a.h=G.cur+(rnd()-.5)*2;
  a.v=a.v1=vn*.5;a.k=a.k1=0;a.vy=0;a.go=1;a.go1=1;a.gt=rnd()*8;a.cl=a.r*3;a.am=.6;a.pt=0;a.dy=(a.sd-.5)*g.alt*.8;a.y=null;pick(G,a,s)}
 a.t+=dt;const ex=a.tx-a.x,ez=a.tz-a.z,dd=Math.hypot(ex,ez);let dh=Math.atan2(ez,ex)-a.h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));
 if(dd<s*3||a.t>25||(dd<s*9&&Math.abs(dh)>1.4))pick(G,a,s);
 if((a.gt-=dt)<=0){a.go=a.go>.5?.12:1;a.gt=a.go>.5?4+rnd()*9:2+rnd()*5}a.go1+=(a.go-a.go1)*Math.min(1,dt*.6);
 const kt=clamp(dh*1.4,-1,1)*kmax,want=vn*a.go1*(.35+.65*smooth(-.3,.9,Math.cos(dh))),e1=Math.min(1,dt*.9),e2=Math.min(1,dt*1.2);
 a.v1+=(want-a.v1)*e1;a.v+=(a.v1-a.v)*e1;a.k1+=(kt-a.k1)*e2;a.k+=(a.k1-a.k)*e2;
 a.h+=a.k*a.v*dt;a.x+=Math.cos(a.h)*a.v*dt;a.z+=Math.sin(a.h)*a.v*dt;
 let yT=G.y+a.dy;if(g.alt<8){if((a.ft=(a.ft||0)-dt)<=0||a.fy===undefined){a.ft=.6+a.r*.4;a.fy=H(a.x,a.z)}yT=Math.max(yT,a.fy+s*1.2)}yT=Math.min(yT,SURF-1.2-s*.3);
 if(a.y===null||a.y===undefined){a.y=a.yt=yT;a.vy=0}
 const q=Math.min(dt,.1),lim=.25*vn+.01,w=.8;a.yt+=clamp((yT-a.yt)*.5,-lim,lim)*q;a.vy+=(w*w*(a.yt-a.y)-2*w*a.vy)*q;a.y+=a.vy*q;
 gait(a,B,s,a.v,vn,dt)}
function pick(G,a,s){const g=G.g;let best=null,bs=-1e9;
 for(let k=0;k<8;k++){const an=rnd()*TAU,rr=Math.sqrt(rnd())*g.rad,x=g.cx+Math.cos(an)*rr,z=g.cz+Math.sin(an)*rr,dx=x-a.x,dz=z-a.z,dd=Math.hypot(dx,dz);if(dd<s*6)continue;
  const ah=Math.atan2(dz,dx),sc=Math.cos(ah-a.h)+.7*Math.cos(ah-G.cur)+rnd()*.8;if(sc>bs){bs=sc;best=[x,z]}}
 if(best){a.tx=best[0];a.tz=best[1]}else{a.tx=g.cx;a.tz=g.cz}a.t=0;a.dy=(rnd()-.5)*g.alt*.8}
/* in the line-up: it holds its place and swims as if it went at its pace (1), or swims straight on (2) */
function show(G,a,d,B,s,dt){const vn=d.hover?hoverPace(d):d.speed||1.5;if(a.v===undefined){a.v=vn;a.k=0;a.cl=0;a.am=1;a.pt=0;a.vy=0}
 if(G.show===2){a.x+=Math.cos(a.h)*vn*dt;a.z+=Math.sin(a.h)*vn*dt}a.y=a.y0;gait(a,B,s,vn,vn,dt)}

/* THE PAINT. A stroke through three points, each given by how far along the fish it is (u, from the snout), how far up (v, in shares of its
   depth) and to its right (w, metres), set on the bent spine; lift brings it toward the eye by that share of the length, so that what lies
   on the body is painted over it. lay() makes the last stroke lie in a plane of the fish (along, up, right) at that place, tilted a little
   toward the eye so that edge-on it is a thin line and never nothing */
let LY=null,OP=1,BT=0,SD=0,ID=0,OX=0,OY=0,OZ=0,EX=0,EY=0,EZ=0,SS=1,DD=1,TH=0,AM=0,KB=0,BF=FISH;
const F=[1,0,0],U=[0,1,0],R=[0,0,1],TE=[0,0,1],NV=[0,0,0],NL=[0,0,0],LN=[0,0,0];
function basis(h,pt){const ch=Math.cos(h),sh=Math.sin(h),cp=Math.cos(pt),sp=Math.sin(pt);F[0]=ch*cp;F[1]=sp;F[2]=sh*cp;U[0]=-ch*sp;U[1]=cp;U[2]=-sh*sp;R[0]=-sh;R[1]=0;R[2]=ch}
/* the wave of the beat, and the body curled into its turn */
const wave=u=>SS*BF.amp*AM*(BF.h0+(1-BF.h0)*Math.pow(clamp(u,0,1.2),BF.bp))*Math.sin(TH-BF.kw*u);
const sideAt=u=>{const q=SS*(u-.45);return(BF.plane?0:wave(u))+KB*q*q*.5},upAt=u=>BF.plane?wave(u):0;
const sl=u=>(sideAt(u+.02)-sideAt(u-.02))/(-.04*SS),slu=u=>(upAt(u+.02)-upAt(u-.02))/(-.04*SS);
const P0=[0,0,0],P1=[0,0,0],P2=[0,0,0];
function at(u,v,w,o){const f=SS*(.5-u),l=sideAt(u)+w,up=v*DD+upAt(u);o[0]=OX+F[0]*f+U[0]*up+R[0]*l;o[1]=OY+F[1]*f+U[1]*up+R[1]*l;o[2]=OZ+F[2]*f+U[2]*up+R[2]*l}
function K(u0,v0,w0,u1,v1,w1,u2,v2,w2,w,c1,c2,shape,dry,lift,op){const id=ID++;if(op<=.004)return -1;at(u0,v0,w0,P0);at(u1,v1,w1,P1);at(u2,v2,w2,P2);const ex=EX*lift,ey=EY*lift,ez=EZ*lift;
 return put(LY,P0[0]+ex,P0[1]+ey,P0[2]+ez,P1[0]+ex,P1[1]+ey,P1[2]+ez,P2[0]+ex,P2[1]+ey,P2[2]+ez,w,c1,c2,shape,BT,dry,OP*op,(SD+id*.0731)%1)}
function nw(nf,nu,ns){NV[0]=F[0]*nf+U[0]*nu+R[0]*ns;NV[1]=F[1]*nf+U[1]*nu+R[1]*ns;NV[2]=F[2]*nf+U[2]*nu+R[2]*ns;return NV[0]*TE[0]+NV[1]*TE[1]+NV[2]*TE[2]}
function lay(i,nf,nu,ns,tilt=.22){if(i<0)return;const e=nw(nf,nu,ns),t=e<0?-tilt:tilt;NL[0]=NV[0]+TE[0]*t;NL[1]=NV[1]+TE[1]*t;NL[2]=NV[2]+TE[2]*t;
 const l=Math.hypot(NL[0],NL[1],NL[2]);NL[0]/=l;NL[1]/=l;NL[2]/=l;lie(LY,i,NL)}
/* in its side plane, flat from above, across head-on: at u */
const side=(i,u)=>lay(i,-sl(u),0,1),flat=(i,u)=>lay(i,-slu(u),1,0),across=(i,u)=>lay(i,1,0,sl(u));
const C=(al,L,k=1)=>cap([al[0]*L[0]*k,al[1]*L[1]*k,al[2]*L[2]*k]);
function Lf(nf,nu,ns){nw(nf,nu,ns);LN[0]=NV[0];LN[1]=NV[1];LN[2]=NV[2];return lit(ONE,LN,1,OY)}
let nb=0,n1=0,n2=0;
function sizes(size,dist,q){const ks=size/dist*.4663/Math.tan(cam.fov*PI/360),kd=ks*q;nb=smooth(.008,.013,kd);n1=smooth(.02,.036,kd);n2=smooth(.05,.09,kd);return ks}
/* IN A LARGE SCHOOL a fish gets its masses and fins later: a dozen strokes each for thousands of fish is more than a frame has time for, and so many are not seen one by one. Of a school
   of n fish that fills the picture, some .213 cbrt(n)/ks² are in it when one is ks of the picture's height long: it gets its masses once that is 600 or fewer (a school of 2500 from 66 px on
   a screen 960 high, where a fish alone has them from 12), and is the one stroke and its tail until then. Up to 500 fish every one is painted as a fish alone */
export const crowded=n=>n<=500?1:lerp(1,.013/Math.sqrt(.213*Math.cbrt(n)/600),smooth(500,900,n));
/* half the depth of the body at u, as the two masses paint it: the front one deepest at mx, the hind one tapering to the tail stalk */
function hd(u){const B=BF,e=1-B.tl,mx=B.mx;let h=0;if(u>0&&u<2*mx)h=Math.pow(Math.max(Math.sin(PI*u/(2*mx)),0),.62);
 if(u>mx&&u<=e){const t=(u-mx)/(e-mx);h=Math.max(h,.98*(1-.9*t*t))}else if(u>e)h=Math.max(h,.1);return .5*h}

/* A FISH. Far off one stroke, and its tail; near by its masses, its fins and tail, the breast fins, an eye, its marks */
export function fish(Ly,op,bt,a,d,time,q=1){const B=frame(d),S=d.size*a.s,D=S*(d.deep||.3);LY=Ly;OP=op;BT=bt;SD=a.sd;ID=0;OX=a.x;OY=a.y;OZ=a.z;BF=B;SS=S;DD=D;
 TH=TAU*a.cl;AM=a.am;KB=clamp((a.k||0)*1.3,-.5/S,.5/S);basis(a.h,a.pt||0);
 const vx=cam.x-a.x,vy=cam.y-a.y,vz=cam.z-a.z,dist=Math.hypot(vx,vy,vz)||1;TE[0]=vx/dist;TE[1]=vy/dist;TE[2]=vz/dist;EX=TE[0]*S;EY=TE[1]*S;EZ=TE[2]*S;
 const ks=sizes(S,dist,q),eU=nw(0,1,0),eF=nw(1,0,0),eR=nw(0,0,1),aU=Math.abs(eU),aF=Math.abs(eF),aR=Math.abs(eR),sg=eR<0?-1:1,e=1-B.tl,wd=B.wd*D;
 const Ls=Lf(0,.3,sg),cs=C(d.col,Ls),tailc=d.tail?C(d.tail,Ls):mul(cs,.85);
 /* FAR OFF: a stroke along it, as deep as it shows from here, and its tail */
 if(nb<1){const w=lerp(D,wd,aU*aU);ID=0;K(e,0,0,B.mx+.05,0,0,-.01,0,0,w*.95,mix3(cs,C(B.belly,Ls,.85),.3),cs,2,.3,0,1-nb);
  ID=1;if(ks>.005&&B.tail!=='clavus')K(e-.04,0,0,e+B.tl*.5,0,0,1,0,0,B.tl*S*(B.plane?.5:.9),tailc,tailc,1,.35,0,(1-nb)*smooth(.005,.008,ks))}
 if(nb<=0)return;
 const Lt=Lf(0,1,0),Lb=mix3(Lf(0,-1,0),Ls,.55),ct=C(d.col,Lt),cb=C(B.belly,Lb),cu=mix3(cs,ct,.35),finc=d.finc?C(d.finc,Ls):mix3(cs,cb,.25);
 B.cs=cs;B.tipc=B.tm?C(B.tm[1],Ls):null;
 const mx=B.mx,end=1-smooth(.82,.97,aF),hu=B.hu;
 /* THE MASSES. The side: in front deepest at mx, behind tapering to the tail stalk; the back over it, darker, and the paler belly */
 ID=2;side(K(0,hu*.3,0,mx,hu*.4,0,Math.min(2*mx,.85),0,0,D*(1+hu*.4),cs,cu,2,.25,0,nb),mx);
 ID=3;side(K(mx,0,0,(mx+e)/2,0,0,e+.01,0,0,D*.98,cs,cu,1,.25,0,nb),(mx+e)/2);
 /* (a sunfish's back and belly lie along the edge of its disc, not across it) */
 if(B.tail==='clavus'){const r=hd(mx)*1.1*B.round;ID=4;side(K(.14,r*.45,0,.5,r*.95,0,.84,r*.45,0,D*.2,ct,cu,2,.3,.002,nb),.5);ID=5;side(K(.16,-r*.45,0,.5,-r*.95,0,.84,-r*.45,0,D*.2,cb,mix3(cb,cs,.2),2,.3,.003,nb),.5)}
 else{const u0=.1,u1=(mx+e)/2,u2=e-.03,h0=hd(u0),h1=hd(u1),h2=hd(u2);ID=4;side(K(u0,h0*.5+hu*.4,0,u1,h1*.5+hu*.2,0,u2,h2*.4,0,D*hd(mx)*.95,ct,cu,2,.3,.002,nb),u1);
  ID=5;side(K(u0+.04,-hd(u0+.04)*.5,0,u1,-h1*.52,0,u2,-h2*.4,0,D*hd(mx)*.95,cb,mix3(cb,cs,.2),2,.3,.003,nb),u1)}
 /* a deep fish is round: a stroke across it */
 /* a round fish of the reef is a disc: one round mass that fills its outline from the gill to the tail stalk, so that its fins and its bands lie against it; a sunfish too, where strokes
    along it and one across it showed as a cross */
 if(B.round){ID=6;side(K(.01,0,0,(e+.02)/2,0,0,e+.01,0,0,D*hd(mx)*2.2*B.round,cs,cu,3,.25,.001,nb),mx)}
 else if(d.deep>=.5){const r=Math.min(d.deep*.62,.66)*S,h=hd(mx)*.95;ID=6;side(K(mx+.02,-h,0,mx+.04,0,0,mx+.06,h,0,r,cs,cu,2,.25,.001,nb),mx)}
 /* from above its back, as broad as it is thick; head-on its depth, across */
 {const lo=eU<0;ID=7;flat(K(.02,0,0,mx,.06,0,e,0,0,wd,lo?cb:ct,lo?cb:mix3(ct,cs,.3),2,.3,.004,nb*smooth(.3,.65,aU)*end),mx);
  ID=8;across(K(mx,-.47,0,mx-.02,0,0,mx,.47+hu*.4,0,wd*1.05,cu,cs,2,.3,.005,nb*smooth(.5,.85,aF)),mx)}
 ID=9;side(K(e-.12,0,0,e-.05,0,0,e+.02,0,0,Math.max(B.ped*D,S*.012),cs,cs,0,.3,.001,nb),e-.05);
 head(a,d,B,S,D,cs,ct,cb,cu,sg,aR);
 tail(B,S,D,tailc,finc,end);
 /* THE FINS on the back and the belly */
 for(let k=0;k<B.dor.length;k++){ID=20+k*2;fin(B.dor[k],1,finc,k)}
 for(let k=0;k<B.anal.length;k++){ID=26+k*2;fin(B.anal[k],-1,finc,k)}
 if(B.pen){const t=hd(.33)*.8;ID=30;side(K(.33,t,0,.45,t+.8,0,.82,t+1.15,0,S*.1,mix3(cs,GLINT,.15),cs,1,.35,.001,nb),.5)}
 if(B.fil&&a.male){const t=hd(.3);ID=31;side(K(.3,t,0,.33,t+.45,0,.38,t+.9,0,S*.02,finc,finc,1,.4,.001,nb),.32)}
 if(n1<=0)return marks(a,d,B,S,D,Ls,cs,aR,time);
 /* NEAR BY: the breast fins, rowing or held; an eye on the side turned to it */
 pecs(B,S,D,mix3(finc,cs,.3),sg,time);
 if(B.thr){const t=hd(.82);ID=39;side(K(.8,t+.15,0,.9,t+.12,0,1.0,t-.1,0,S*.012,finc,finc,1,.4,.001,n1),.9)}
 if(B.fins){const c=d.finc?finc:mul(cs,.9);for(let k=0;k<B.fins;k++){const u=.62+k*(e-.64)/B.fins,t=hd(u);ID=40+k*2;side(K(u-.008,t,0,u,t+.18,0,u+.012,t+.14,0,S*.012,c,c,1,.4,.001,n1),u);
  ID=41+k*2;side(K(u-.008,-t,0,u,-t-.18,0,u+.012,-t-.14,0,S*.012,c,c,1,.4,.001,n1),u)}}
 if(B.scute){ID=56;side(K(e-.22,0,sg*wd*.45,e-.12,.02,sg*wd*.4,e,0,sg*wd*.3,D*.07,mix3(cs,cb,.6),cs,0,.4,.006,n1*smooth(.2,.5,aR)),e-.12)}
 if(B.gill){const cg=mul(cs,.6);for(let k=0;k<5;k++){const u=.2+k*.022;ID=57+k;side(K(u,-.15,sg*wd*.48,u+.004,.02,sg*wd*.5,u+.008,.18,sg*wd*.48,S*.006,cg,cg,1,.4,.007,n2*smooth(.3,.6,aR)),u)}}
 {const ue=B.hd==='point'?.07+B.sn*.6:B.hd==='blunt'?.12:B.plane?.11:B.kind==='seal'||B.kind==='sealion'?.06:.085,ve=B.hd==='blunt'?-.15:B.plane?-.05:.1+hu*.5,r=Math.min(D*.3,S*B.eye),vis=n1*smooth(.25,.55,aR);
  const q=r/S*.7;ID=63;side(K(ue-q,ve,sg*wd*.48,ue,ve,sg*wd*.5,ue+q,ve,sg*wd*.48,r*1.4,mix3(cs,cb,.6),mix3(cs,cb,.5),3,.3,.008,vis*n2),ue);
  ID=64;side(K(ue-q*.65,ve,sg*wd*.5,ue,ve,sg*wd*.52,ue+q*.65,ve,sg*wd*.5,r*.9,mul(cs,.15),mul(cs,.12),3,.3,.01,vis),ue)}
 marks(a,d,B,S,D,Ls,cs,aR,time)}

/* THE HEAD, by its kind: a pointed snout, a barracuda's jaw, a humphead's brow, a parrotfish's beak, a bass's wide mouth, a shark's or a
   whale shark's, a seal's round head (a whale's and a dolphin's are whales.js's) */
function head(a,d,B,S,D,cs,ct,cb,cu,sg,aR){const h=B.hd,wd=B.wd*D,dark=mul(cs,.55);
 if(h==='point'){ID=18;side(K(.12,-.02,0,.05-B.sn*.4,-.05,0,-B.sn,-.08,0,D*.24,cs,cu,1,.3,.002,nb),.05)}
 else if(h==='jaw'){ID=18;side(K(-.02,-.1,0,.06,-.12,0,.16,-.14,0,D*.35,mix3(cs,cb,.5),cs,1,.3,.002,nb),.08)}
 else if(h==='hump'){/* a humphead wrasse's: the forehead rises steeply from the mouth to the hump over the eye and runs into the back (from above it is the head, broad, and no lump of its own);
    thick pale lips, the upper and the lower, with the dark of the mouth between them */
  const so=smooth(.2,.5,aR),lip=mix3(cb,cs,.25);
  ID=18;side(K(.0,.1,0,.055,.47,0,.25,.42,0,D*.3,cu,ct,2,.3,.002,nb*so),.1);
  ID=17;flat(K(.0,.3,0,.1,.42,0,.27,.42,0,wd*.95,ct,cu,2,.3,.004,nb*smooth(.35,.7,Math.abs(nw(0,1,0)))),.1);
  ID=19;side(K(-.012,.0,0,.012,.0,0,.045,-.015,0,D*.12,lip,mix3(lip,cs,.3),3,.3,.004,nb*n1),.02);
  ID=16;side(K(-.008,-.1,0,.014,-.115,0,.05,-.11,0,D*.13,lip,mix3(lip,cs,.3),3,.3,.004,nb*n1),.02);
  ID=15;side(K(-.004,-.05,sg*wd*.2,.03,-.058,sg*wd*.4,.07,-.035,sg*wd*.48,D*.03,dark,dark,1,.4,.007,n1*so),.03)}
 else if(h==='beak'){ID=18;side(K(-.01,-.02,0,.01,-.03,0,.04,-.04,0,D*.2,mix3(cb,[.9*GLINT[0],.95*GLINT[1],.9*GLINT[2]],.3),cb,3,.3,.004,nb),.02)}
 else if(h==='mouth'||h==='big'){ID=18;side(K(.01,-.06,sg*wd*.3,.08,-.13,sg*wd*.45,.15,-.18,sg*wd*.45,D*.04,dark,dark,1,.4,.006,n1*smooth(.25,.55,aR)),.08);
  if(h==='big'){ID=19;side(K(.04,-.3,0,.1,-.36,0,.18,-.34,0,D*.22,cb,cb,2,.3,.004,nb),.1)}
  /* a grouper's and a giant sea bass's head, a third of the fish: the lower jaw heavy and longer than the upper, the thick lip over the mouth, the edge of the gill cover behind */
  if(B.jowl){const so=smooth(.25,.55,aR),lip=mix3(cs,cb,.45);
   ID=19;side(K(-.014,-.17,0,.06,-.27,0,.2,-.3,0,D*.2,lip,mix3(lip,cs,.4),2,.3,.003,nb),.06);
   ID=17;side(K(-.004,-.03,0,.03,-.06,0,.1,-.1,0,D*.1,mix3(cs,cb,.25),cs,1,.3,.004,nb*n1),.03);
   ID=16;side(K(.27,.3,sg*wd*.4,.315,.0,sg*wd*.5,.26,-.33,sg*wd*.4,S*.014,dark,dark,1,.4,.006,n1*so),.29)}}
 else if(h==='flat'){ID=18;flat(K(-.01,.05,0,.06,.1,0,.2,.1,0,wd*1.15,ct,cu,0,.3,.006,nb*smooth(.25,.6,Math.abs(nw(0,1,0)))),.1);
  ID=19;side(K(-.008,-.1,-wd*.4,-.012,-.1,0,-.008,-.1,wd*.4,D*.06,mul(cs,.35),mul(cs,.35),1,.4,.006,n1*smooth(.5,.8,Math.abs(nw(1,0,0)))),0)}
 else if(h==='seal'){/* a seal's: round, with no neck: a mass that runs into the body, the short muzzle low on it and the dark nose; a sea lion's (muz) long and pointed, a dog's */
  const mz=B.muz,un=mz?-.058:-.04;
  ID=18;side(K(-.012,.02,0,.08,.07,0,.27,.04,0,D*(mz?.62:.72),cs,cu,2,.3,.002,nb),.08);
  if(mz){ID=19;side(K(.04,-.02,0,-.01,-.04,0,-.055,-.05,0,D*.34,mix3(cs,cb,.3),cs,1,.3,.004,nb),0)}
  else{ID=19;side(K(-.032,-.04,0,-.012,-.05,0,.02,-.05,0,D*.32,mix3(cs,cb,.4),cs,3,.3,.004,nb),0)}
  ID=17;side(K(un-.006,-.035,0,un,-.04,0,un+.006,-.045,0,D*.11,dark,dark,3,.3,.006,n1),0)}
}
/* A FIN on the back (up 1) or the belly (-1): [from, to, height, how far back its tip lies]. A tall one is a stroke from its base up to its tip,
   broad at the base; a long low one lies along the back. A sunfish's beat from side to side with the tail's clock */
function fin(f,up,c,k){const[a,b,h,r]=f,m=(a+b)/2,ta=hd(a)*.75,tb=hd(b)*.75,tm=hd(m)*.75,len=(b-a)*SS,tall=h*DD>len*.7,sw=BF.swing?Math.sin(TH)*h*DD*.5:0,tips=BF.tipc;
 /* a membrane: its foot lies under the masses of the body, so that no water shows between the fin and the back. A long one is one mass along the back that reaches from the
    middle of the body out to the fin's edge, pointed where the fin begins and where it ends at the tail stalk; a tall one a mass from inside the body out to its tip */
 if(BF.web){const c2=mix3(c,BF.cs||c,.2),hm=hd(m),va=hd(a)*.45,vb=Math.max(hd(b),.16)*.5,cm=(hm+h*.8)*.5;
  if(tall)side(K(lerp(a,b,.25),up*hm*.25,0,m+r*.6,up*(hm*.85+h*.5),0,b+r,up*(hm*.8+h*1.05),0,len*1.1,c,c2,2,.3,-.001,nb),m);
  else side(K(a,up*va,0,m+r,up*(2*cm-.5*(va+vb)),0,b+r*.3,up*vb,0,(hm+h*.8)*DD,c,c2,2,.3,-.001,nb),m);
  return}
 if(tall){const i=K(m,up*tm*.9,0,m+r*.4,up*(tm+h*.6),sw*.4,b+r,up*(tm+h*1.1),sw,len*.95,c,mix3(c,BF.cs||c,.2),1,.3,-.001,nb);side(i,m);
  if(tips){ID++;side(K(b+r*.75,up*(tm+h*.78),sw*.8,b+r*.88,up*(tm+h*.9),sw*.9,b+r,up*(tm+h),sw,len*.35,tips,tips,1,.3,.003,n1),b)}}
 else{const i=K(a,up*(ta+h*.35),0,m,up*(tm+h*.62),sw*.5,b+r,up*(tb+h*.3),sw,h*DD*1.25,c,mix3(c,BF.cs||c,.2),2,.3,-.001,nb);side(i,m)}}
/* THE TAIL, at the end of the bent spine: two lobes, a crescent, a fan, a square, a shark's upper lobe and its small lower one, a whale's
   flukes lying flat, a seal's hind flippers held together, a sunfish's clavus */
function tail(B,S,D,c,finc,end){const e=1-B.tl,L=B.tl,t=B.tail,sp=B.tsp,lw=B.tw*L*S,tips=B.tipc;ID=10;
 const lobe=(ang,len,w,id,shape=1,bow=.15)=>{const ue=e+L*len*Math.cos(ang),ve=L*len*Math.sin(ang)*S/D,um=e+L*len*.5*Math.cos(ang*(1-bow)),vm=L*len*.5*Math.sin(ang*(1+bow))*S/D;ID=id;
  side(K(e-.02,ve*.08,0,um,vm,0,ue,ve,0,w,c,mix3(c,finc,.3),shape,.3,0,nb),um);
  if(tips){ID=id+4;side(K(lerp(e,ue,.7),ve*.7,0,lerp(e,ue,.85),ve*.85,0,ue,ve,0,w*.6,tips,tips,1,.3,.002,n1),ue)}};
 if(t==='fork'||t==='lyre'){lobe(sp,1.05,lw,10);lobe(-sp,1.05,lw,11);if(t==='lyre'&&n1>0){lobe(sp*.8,1.5,lw*.35,12,1,.3);lobe(-sp*.8,1.5,lw*.35,13,1,.3)}}
 else if(t==='lunate'){lobe(sp,1.05,lw,10,1,-.25);lobe(-sp,1.05,lw,11,1,-.25);ID=12;side(K(e-.03,0,0,e+L*.15,0,0,e+L*.3,0,0,D*.18,c,c,2,.3,0,nb),e)}
 else if(t==='round'){lobe(.3,1,L*S*.62,10,2,.05);lobe(-.3,1,L*S*.62,11,2,.05)}
 else if(t==='trunc'){ID=10;side(K(e-.03,0,0,e+L*.45,0,0,1,0,0,L*S*1.15,c,mix3(c,finc,.3),0,.3,0,nb),e+L*.5)}
 else if(t==='het'){lobe(.62,1.25,lw*.75,10,1,.1);lobe(-.75,(B.lo||.45)*1.1,lw*.8,11,1,.1)}
 else if(t==='flip'){lobe(sp,1,lw,10,2,.05);lobe(-sp,1,lw,11,2,.05)}
 else if(t==='clavus'){ID=10;side(K(e+.01,-.38,0,e+.06,0,0,e+.01,.38,0,L*S*1.1,c,mix3(c,finc,.3),2,.3,0,nb),e)}
}
/* THE BREAST FINS: from behind the gill, out and back; a wrasse's and a damselfish's row, a sea lion's fly, a shark's are held out like wings.
   Each lies in its own plane: the line out along it and the line along the fish */
function pecs(B,S,D,c,sg,time){const[u0,len,row,form]=B.pec;if(len<=0)return;const wd=B.wd*D,L=len*S,rp=TH*(B.row?1:.5),ra=row*(.5+.5*AM);
 for(let k=0;k<2;k++){const s=k?sg:-sg,near=k===1;ID=33+k*3;
  let psi,phi;if(form==='wing'){psi=1.05;phi=-.4}else if(form==='flip'&&!row){psi=.75;phi=-.35}
  else{psi=.35+ra*.5*(1+Math.sin(rp));phi=-.15+ra*.35*Math.sin(rp+1.2)}
  const df=-Math.cos(psi)*Math.cos(phi),dw=Math.sin(psi)*Math.cos(phi)*s,du=Math.sin(phi),v0=B.plane?-.25:-.12,w0=s*wd*.3;
  const uf=u0-df*L/S,vf=v0+du*L/DD,wf=w0+dw*L,um=u0-df*L*.5/S,vm=v0+du*L*.5/DD,wm=w0+dw*L*.5;
  const i=K(u0,v0,w0,um,vm+(form==='sickle'?.04:0),wm,uf,vf,wf,form==='sickle'||form==='wing'?L*.32:L*.45,mul(c,near?1:.85),c,form==='sickle'||form==='wing'?1:2,.3,near?.006:-.002,n1);
  /* its plane: out along it, crossed with the line along the fish */
  const l=Math.hypot(dw,du);if(l<.05)lay(i,0,1,0);else lay(i,0,dw/l,-du/l,.3);
  if(BF.tipc&&form==='wing'){ID++;K(lerp(u0,uf,.75),lerp(v0,vf,.75),lerp(w0,wf,.75),lerp(u0,uf,.88),lerp(v0,vf,.88),lerp(w0,wf,.88),uf,vf,wf,L*.2,BF.tipc,BF.tipc,1,.3,near?.008:-.001,n1)}}}
/* THE MARKS, from nature.js: b a band across (from, to, how far its top lies behind its foot), v bars on the back (how many, from, to), s a
   stripe along (from, to, how high in shares of the half depth, how broad in shares of the depth), p spots (how many, how large, from,
   to, how high from and to), r the body behind u in the colour, h the head before u, t the tips of the fins. The colour last, else col2 */
function marks(a,d,B,S,D,Ls,cs,aR,time){const L=B.mk;if(!L.length)return;const vis=smooth(.12,.4,aR),e=1-B.tl;
 for(let j=0;j<L.length;j++){const m=L[j],last=m[m.length-1],c=C(Array.isArray(last)?last:d.col2||mul(d.col,.4),Ls),t=m[0];ID=70+j*8;
  if(t==='b'){const u=(m[1]+m[2])/2,h=hd(u)*.97,sl=m[3]||0;if(B.web)side(K(u-sl/2,-h*1.04,0,u,0,0,u+sl/2,h*1.04,0,(m[2]-m[1])*S*1.3,c,mul(c,1.05),2,.12,.006,nb*vis),u);
   else side(K(u-sl/2,-h,0,u,0,0,u+sl/2,h,0,(m[2]-m[1])*S,c,mul(c,1.05),0,.12,.006,nb*vis),u)}
  else if(t==='v'){const n=m[1];for(let k=0;k<n;k++){const u=lerp(m[2],m[3],k/(n-1||1)),h=hd(u);ID=70+j*8+(k%8);
   if(k>=8)ID=200+j*16+k;side(K(u+.015,h*.95,0,u-.004,h*.4,0,u-.012,-h*.1,0,S*.022,c,c,1,.4,.006,n1*vis),u)}}
  else if(t==='s'){const u=(m[1]+m[2])/2,v=m[3],w=m[4];side(K(m[1],v*hd(m[1]),0,u,v*hd(u),0,m[2],v*hd(m[2]),0,w*D,c,mul(c,1.06),1,.35,.006,nb*vis),u)}
  else if(t==='p'){const n=m[1],r=m[2]*D;for(let k=0;k<n;k++){const u=lerp(m[3],m[4],((k*.618+.13)%1)),v=lerp(m[5],m[6],((k*.7549+.29)%1))*hd(u);ID=300+j*40+k;
   const q=r/S*.5;side(K(u-q,v,0,u,v,0,u+q,v,0,r*.9,c,mul(c,1.08),3,.3,.007,n1*vis),u)}}
  else if(t==='r'){const u=m[1],h=hd(u);side(K(u,0,0,(u+e)/2,0,0,e+.01,0,0,h*D*1.95,c,mul(c,1.04),1,.3,.0045,nb*vis),(u+e)/2)}
  else if(t==='h'){const u=m[1];side(K(0,0,0,u*.55,.02,0,u,0,0,hd(u*.55)*1.95*D,c,mul(c,1.04),2,.3,.0045,nb*vis),u*.5)}}}
