// Birds in the air: the flocks (geese in a V, pelicans in a line, gulls and terns in a loose crowd, swifts, swallows and starlings in a
// cloud that wheels) and the large birds that soar, circling on the warm air: how each kind is built, how it flies, and how it is painted.
// A kind is built on a frame by its genus (a goose, a gull, a tern, a crane, a heron, a vulture, an eagle, a buzzard, a kite ...): the body,
// the neck and how it is carried (stretched out, drawn in on the shoulders), the head and the bill, the tail and its form, the legs that a
// crane trails behind it, and the wing. A wing is two parts, the arm from the shoulder to the wrist and the hand from the wrist to the tip,
// with the bend between them: a gull's wrist is pushed forward and its hand swept back, a vulture's wing is a broad plank with its long
// feathers spread at the tip like fingers. It beats, or is held, as its kind flies: a goose rows on and on, a gull glides between a few
// beats, a vulture sails with its wings held up in a shallow V and beats them only now and then, a stork or a flamingo flies with its neck
// and legs stretched out. A wing goes down slower than it comes up, its hand follows the arm a little later, and on the way up the hand
// folds back.
// Where a bird is, is a function of the time alone: a flock goes round its own loop and each bird keeps its place in the flock's shape; a
// bird that soars circles. Which way it heads, how it banks into a turn and how it climbs follow from that path, so none turns faster than
// its way bends, and a bird out of sight needs nothing done.
// Wings and tail are flat: their strokes lie in their plane, tilted a little toward the eye (as a ray's in gliders.js), so that from the
// side a wing is a thin bent line and from below its whole outline. The upper side and the underside of a wing have colours of their own,
// and which shows goes by which faces the eye.
import {TAU,lerp,smooth,mul,mix3} from '../world/world.js';
import {put,lie} from '../paint/brush.js';
import {H,lit,cam} from '../paint/paint.js';
import {flightPace} from '../world/nature.js';

const PI=Math.PI,clamp=(x,a,b)=>x<a?a:x>b?b:x,ONE=[1,1,1];
const cap=c=>{const m=Math.max(c[0],c[1],c[2]);if(m>1.2){const k=1.2/m;c[0]*=k;c[1]*=k;c[2]*=k}return c};

/* THE FRAMES. All in shares of the kind's span (nature.js: from one wing tip to the other).
   THE BODY. bb, bf: how far the body goes back from the shoulders (to the root of the tail) and forward (to the breast); bd, bw: half its
   depth and half its width; nl, na, nw: the neck's length, how far it is raised (radians), its thickness; tuck: the neck is drawn in, the
   head on the shoulders (a heron, a pelican); hl, hd: the head's length and depth; bk, bkw, bc: the bill's length, its depth, how far it
   bends down; bill: its form (spear, goose, hook, heavy, dagger, bent, pouch); tl, tw, tail: the tail's length, half its width at the
   end, its form (square, fan, wedge, fork, deep: a frigatebird's, pins: long middle feathers, swallow: long outer ones, diamond); pin: how
   long those are; lg: how far the legs reach past the tail.
   THE WING. rw: where it leaves the body (out from the middle); ar: the arm's share of the rest of the half span, the hand has the rest;
   c0, c1, c2: how broad it is at the body, at the wrist and at the tip; fing, fl: how many long feathers are spread at its tip, and how
   long they are; af, hb: how far the arm is swept forward and the hand back (radians: the bend at the wrist).
   HOW IT FLIES. hold: how the arm is raised when it glides, and the hand from the arm (radians: more than 0 up, a V; a gull's hand
   down); mid, amp, hamp: the middle of the beat, how far the arm beats up and down, and the hand besides; lag: how much later in the
   beat the hand follows; fold: how far the hand folds back on the way up; down: the share of a beat that goes to the stroke down;
   fq: beats a second for a span of 1 m (a larger bird of the frame beats slower, by the root of its span). For the larger birds it is
   the beat of the real one: a greylag 4 times a second, a herring gull 2.7, a cormorant 4.6, a heron and a crane 2.6, a vulture 2.4.
   The small ones (SMALL) really beat 7 to 13 times a second; that is not painted (the owner, 2026-12-16: true wing beats for every
   bird would be overdone, the true pace is meant for the larger animals). They beat 3 times a second at the most, and far off less
   deeply, or they would sparkle. mode: row (beats on), flap (beats and glides in
   turn), soar (sails, a few beats now and then); gl: the share of the time it glides; fg: how quickly beating and gliding take turns;
   rock: how far it rocks from side to side as it sails (a turkey vulture); form: the shape a flock keeps (line: one behind the other;
   else as the kind says, a V or a loose crowd). How fast it flies is in nature.js (AIR) */
const BASE={bb:.13,bf:.07,bd:.05,bw:.045,nl:.04,na:0,nw:.035,tuck:0,hl:.05,hd:.035,bk:.03,bkw:.012,bc:0,bill:'spear',tl:.12,tw:.05,tail:'square',pin:0,lg:0,
 rw:.04,ar:.42,c0:.2,c1:.19,c2:.08,fing:0,fl:0,af:.08,hb:.2,
 hold:[.04,-.02],mid:.08,amp:.5,hamp:.25,lag:.1,fold:.3,down:.6,fq:4,mode:'row',gl:0,fg:.35,rock:0,form:''},SMALL={small:1,swift:1,swallow:1,beeeater:1,dove:1,parakeet:1};
const BUILD={small:{c0:.2,c1:.18,c2:.06,af:.15,hb:.32,tl:.13,amp:.55,fq:3},
 goose:{bb:.14,bf:.11,bd:.06,bw:.055,nl:.13,na:.04,nw:.03,hl:.055,hd:.035,bk:.035,bkw:.016,bill:'goose',tl:.06,tw:.04,rw:.05,c0:.19,c1:.17,c2:.05,af:.1,hb:.3,
  hold:[.02,-.04],mid:0,amp:.45,hamp:.28,fold:.35,fq:5},
 /* a large gull: a heavy body, a stout bill, long wings bent at the wrist, the hand swept back to a point; a hooded gull (GEN) is slighter, its wings narrower and more bent, its bill thin */
 gull:{bb:.12,bf:.085,bd:.055,bw:.05,nl:.03,nw:.04,hl:.055,hd:.04,bk:.04,bkw:.015,tl:.095,tw:.05,rw:.035,ar:.45,c0:.16,c1:.14,c2:.035,af:.3,hb:.55,
  hold:[.13,-.2],mid:.1,amp:.45,hamp:.3,lag:.12,fold:.5,fq:3.2,mode:'flap',gl:.5,fg:.7},
 tern:{bb:.1,bf:.07,bd:.035,bw:.035,nl:.03,hl:.045,hd:.03,bk:.045,bkw:.009,bc:.1,tl:.16,tw:.06,tail:'fork',rw:.03,ar:.42,c0:.12,c1:.11,c2:.02,af:.3,hb:.65,
  hold:[.1,-.16],mid:.12,amp:.65,hamp:.3,lag:.12,fold:.5,fq:3.6,mode:'flap',gl:.3,fg:.9},
 crane:{bb:.12,bf:.08,bd:.055,bw:.05,nl:.2,na:-.03,nw:.025,hl:.04,hd:.025,bk:.09,bkw:.016,bill:'heavy',tl:.08,tw:.05,lg:.18,rw:.04,c0:.22,c1:.22,c2:.13,fing:6,fl:.06,af:.03,hb:.06,
  hold:[.03,.03],mid:.04,amp:.4,hamp:.2,fold:.2,fq:3.8},
 heron:{bb:.12,bf:.06,bd:.05,bw:.045,tuck:1,nl:.06,na:.9,nw:.04,hl:.05,hd:.03,bk:.06,bkw:.012,tl:.07,tw:.05,lg:.12,c0:.2,c1:.21,c2:.12,af:.05,hb:.1,
  hold:[-.02,-.14],mid:-.02,amp:.55,hamp:.25,fq:3.6},
 vulture:{bb:.12,bf:.08,bd:.06,bw:.06,nl:.04,na:-.1,nw:.03,hl:.04,hd:.03,bk:.025,bkw:.015,bill:'hook',tl:.1,tw:.07,rw:.05,ar:.4,c0:.27,c1:.28,c2:.2,fing:7,fl:.09,af:.04,hb:.06,
  hold:[.09,.07],mid:.1,amp:.32,hamp:.15,fold:.15,fq:3.8,mode:'soar',gl:.98,fg:.12},
 eagle:{bb:.12,bf:.09,bd:.06,bw:.055,nl:.06,nw:.035,hl:.06,hd:.04,bk:.035,bkw:.02,bill:'hook',tl:.11,tw:.06,tail:'wedge',rw:.05,c0:.25,c1:.26,c2:.16,fing:6,fl:.075,af:.03,hb:.06,
  hold:[.05,.03],mid:.06,amp:.35,hamp:.15,fold:.2,fq:4,mode:'soar',gl:.97,fg:.12},
 buzzard:{nl:.03,hl:.05,hd:.04,bk:.025,bkw:.016,bill:'hook',tl:.16,tw:.08,tail:'fan',c0:.26,c1:.27,c2:.15,fing:5,fl:.055,af:.05,hb:.1,
  hold:[.12,0],mid:.08,amp:.45,fq:3.9,mode:'soar',gl:.9,fg:.2},
 kite:{nl:.03,hl:.05,bk:.022,bkw:.014,bill:'hook',tl:.2,tw:.08,tail:'fork',c0:.2,c1:.2,c2:.09,fing:5,fl:.05,af:.2,hb:.38,
  hold:[.03,-.13],mid:.02,amp:.4,fq:3.6,mode:'soar',gl:.9,fg:.2},
 osprey:{nl:.03,hl:.05,bk:.025,bkw:.016,bill:'hook',tl:.14,tw:.05,c0:.17,c1:.16,c2:.07,fing:4,fl:.045,af:.32,hb:.55,
  hold:[.12,-.17],mid:.08,amp:.45,fq:4.2,mode:'soar',gl:.85,fg:.2},
 falcon:{bb:.11,bd:.05,bw:.045,bk:.02,bkw:.012,bill:'hook',tl:.19,tw:.045,c0:.16,c1:.14,c2:.03,af:.2,hb:.5,
  hold:[.03,-.04],amp:.35,hamp:.2,fq:5,mode:'flap',gl:.5,fg:.5},
 frigate:{bb:.1,bd:.035,bw:.035,nl:.03,hl:.045,bk:.06,bkw:.01,bill:'hook',tl:.3,tw:.05,tail:'deep',c0:.13,c1:.12,c2:.025,af:.36,hb:.85,
  hold:[.05,-.1],amp:.3,fq:3.5,mode:'soar',gl:.97,fg:.12},
 booby:{bb:.12,bf:.1,bw:.05,nl:.05,hl:.05,bk:.06,bkw:.016,bill:'dagger',tl:.13,tw:.035,tail:'wedge',c0:.14,c1:.13,c2:.03,af:.1,hb:.3,
  hold:[.02,-.05],amp:.4,fq:4.7,mode:'flap',gl:.6,fg:.5},
 pelican:{bb:.12,bf:.08,bd:.06,bw:.06,tuck:1,nl:.04,na:.5,nw:.045,hl:.05,hd:.035,bk:.16,bkw:.025,bill:'pouch',tl:.06,tw:.05,c0:.23,c1:.22,c2:.13,fing:4,fl:.035,af:.04,hb:.08,
  hold:[.02,-.03],mid:.04,amp:.38,fq:4,mode:'flap',gl:.6,fg:.3,form:'line'},
 cormorant:{bb:.12,bf:.09,nl:.13,na:.08,nw:.025,hl:.05,hd:.03,bk:.04,bkw:.01,bill:'hook',tl:.14,tw:.05,tail:'wedge',c0:.18,c1:.17,c2:.06,af:.1,hb:.25,amp:.45,fq:5.4},
 /* a crow: broad wings held straight out, the tip blunt with its long feathers spread, the head and its heavy bill well before the wing, a long round tail. All that a gull is not */
 corvid:{bb:.14,bf:.08,bd:.055,bw:.05,nl:.05,nw:.04,hl:.06,hd:.042,bk:.045,bkw:.018,bill:'heavy',tl:.17,tw:.05,tail:'fan',rw:.045,ar:.44,c0:.22,c1:.23,c2:.13,fing:5,fl:.055,af:.04,hb:.08,
  hold:[.03,-.03],amp:.5,hamp:.25,fq:3.9},
 owl:{bb:.12,bf:.08,bd:.07,bw:.07,nl:0,hl:.07,hd:.07,bk:.015,bkw:.015,bill:'hook',tl:.11,tw:.07,c0:.25,c1:.26,c2:.15,fing:4,fl:.035,af:.04,hb:.12,
  hold:[.02,-.02],amp:.5,fq:3.5,mode:'flap',gl:.4,fg:.3},
 skua:{bb:.11,bd:.045,bw:.045,bk:.025,bill:'hook',tl:.12,tw:.04,tail:'pins',pin:.22,c0:.15,c1:.14,c2:.03,af:.2,hb:.5,hold:[.04,-.06],amp:.4,fq:4.1,mode:'flap',gl:.5,fg:.5},
 shearwater:{bb:.11,bd:.04,bw:.04,bk:.035,bkw:.01,bill:'hook',tl:.08,tw:.04,c0:.12,c1:.11,c2:.03,af:.05,hb:.18,hold:[-.04,-.06],mid:0,amp:.3,hamp:.05,fold:.08,fq:3.9,mode:'flap',gl:.8,fg:.5},
 tropicbird:{bk:.05,bkw:.014,bill:'dagger',tl:.08,tw:.04,tail:'pins',pin:.45,c0:.15,c1:.14,c2:.035,af:.12,hb:.35,amp:.45,fq:4.4},
 swift:{bb:.1,bf:.06,bd:.04,bw:.04,nl:0,hl:.05,hd:.04,bk:.01,bkw:.01,tl:.12,tw:.05,tail:'fork',ar:.32,c0:.13,c1:.11,c2:.02,af:.35,hb:1,
  hold:[.02,-.05],mid:.02,amp:.3,hamp:.1,fold:.15,fq:3,mode:'flap',gl:.5,fg:1},
 swallow:{bb:.1,bf:.06,bd:.04,bw:.04,nl:0,hl:.05,hd:.04,bk:.01,bkw:.01,tl:.2,tw:.05,tail:'swallow',pin:.12,ar:.35,c0:.16,c1:.13,c2:.025,af:.3,hb:.8,
  hold:[.02,-.05],amp:.45,hamp:.2,fold:.3,fq:3,mode:'flap',gl:.5,fg:1},
 beeeater:{bk:.04,bkw:.01,bc:.2,tl:.2,tw:.04,tail:'pins',pin:.12,c0:.18,c1:.16,c2:.04,af:.18,hb:.45,amp:.4,fq:3,mode:'flap',gl:.5,fg:.8},
 dove:{c0:.19,c1:.17,c2:.05,af:.12,hb:.35,tl:.18,tw:.06,tail:'fan',amp:.5,fq:3},
 parakeet:{c0:.18,c1:.16,c2:.04,af:.15,hb:.4,tl:.28,tw:.03,tail:'wedge',bk:.02,bkw:.018,bill:'hook',amp:.45,fq:3},
 lapwing:{c0:.2,c1:.25,c2:.22,af:.04,hb:.08,ar:.4,tl:.08,tw:.05,amp:.7,hamp:.4,fq:3.3}};
/* which frame a kind is built on, by its genus; and what a genus has besides */
const KIND={Anser:'goose',Branta:'goose',Larus:'gull',Leucophaeus:'gull',Chroicocephalus:'gull',Sterna:'tern',Gygis:'tern',Onychoprion:'tern',Anous:'tern',
 Grus:'crane',Antigone:'crane',Ciconia:'crane',Phoeniconaias:'crane',Phoenicopterus:'crane',Bubulcus:'heron',Ardea:'heron',Egretta:'heron',
 Gyps:'vulture',Cathartes:'vulture',Gypaetus:'vulture',Haliaeetus:'eagle',Aquila:'eagle',Icthyophaga:'eagle',Terathopius:'eagle',Buteo:'buzzard',Parabuteo:'buzzard',
 Milvus:'kite',Haliastur:'kite',Pandion:'osprey',Falco:'falcon',Fregata:'frigate',Morus:'booby',Sula:'booby',Pelecanus:'pelican',Phalacrocorax:'cormorant',
 Corvus:'corvid',Pyrrhocorax:'corvid',Bubo:'owl',Stercorarius:'skua',Calonectris:'shearwater',Phaethon:'tropicbird',Apus:'swift',Tachymarptis:'swift',
 Hirundo:'swallow',Merops:'beeeater',Zenaida:'dove',Psittacula:'parakeet',Vanellus:'lapwing'};
const GEN={Ciconia:{nl:.15,mode:'soar',gl:.95,fg:.12},
 Phoeniconaias:{bb:.1,bd:.045,bw:.04,nl:.28,na:-.08,nw:.016,bk:.05,bkw:.018,bc:.5,bill:'bent',tl:.05,lg:.3,c0:.15,c1:.14,c2:.04,fing:0,af:.08,hb:.2,amp:.45,fq:4},
 Cathartes:{hold:[.27,.04],rock:.12,tl:.14,c0:.22,c1:.23,c2:.15,fing:6,fl:.07,hd:.025,hl:.035},
 Gypaetus:{c0:.2,c1:.19,c2:.08,fing:3,fl:.04,af:.15,hb:.32,tl:.24,tw:.06,tail:'diamond',hold:[.03,-.06]},
 Aquila:{tail:'square',tl:.15,hold:[.12,.03],nl:.04,bk:.028},
 Icthyophaga:{tl:.1,hold:[.14,.02]},
 Terathopius:{tl:.04,tw:.06,tail:'square',hold:[.24,.02],rock:.15,c0:.24,c1:.25,c2:.12,fing:4,fl:.05,af:.12,hb:.3,nl:.03,hd:.045},
 Parabuteo:{tl:.2,tw:.07,tail:'square',hold:[.04,0]},
 Haliastur:{tail:'fan',tl:.15},
 Chroicocephalus:{bd:.042,bw:.04,hl:.045,hd:.032,bk:.03,bkw:.009,c0:.13,c1:.115,c2:.025,af:.33,hb:.64,ar:.42,tl:.1,tw:.045,hold:[.1,-.17],fq:3.4},
 Leucophaeus:{bd:.042,bw:.04,hl:.045,hd:.032,bk:.03,bkw:.009,c0:.13,c1:.115,c2:.025,af:.33,hb:.64,ar:.42,tl:.1,tw:.045,hold:[.1,-.17],fq:3.4},
 Gygis:{tail:'fork',tl:.12},Anous:{tail:'wedge',tl:.14,tw:.04},
 /* a chough: the wing broadest at the wrist, its tip deeply fingered, a small head with a thin bill; it sails and tumbles more than a crow */
 /* the small birds that fly in a cloud. A starling: a stout body, a short square tail, wings broad at the body and pointed: a small star. A quelea: short broad wings, a thick bill.
    A red-winged blackbird: broad wings and a long round tail. A snow bunting: long pointed wings, a notched tail */
 Sturnus:{bb:.13,bf:.09,bd:.055,bw:.05,hl:.055,hd:.04,bk:.045,bkw:.012,tl:.085,tw:.04,ar:.4,c0:.21,c1:.17,c2:.02,af:.1,hb:.42,amp:.5},
 Quelea:{bb:.13,bf:.08,bd:.06,bw:.055,hl:.055,hd:.048,bk:.026,bkw:.022,bill:'heavy',tl:.11,tw:.04,ar:.46,c0:.21,c1:.21,c2:.06,af:.06,hb:.2,amp:.6},
 Agelaius:{bb:.14,bf:.08,bd:.055,bw:.05,hl:.055,hd:.04,bk:.038,bkw:.015,tl:.2,tw:.05,tail:'fan',ar:.45,c0:.21,c1:.2,c2:.06,af:.07,hb:.24,amp:.55},
 Plectrophenax:{bb:.13,bf:.08,hl:.05,hd:.04,bk:.016,bkw:.018,bill:'heavy',tl:.13,tw:.045,tail:'fork',c0:.19,c1:.16,c2:.03,af:.14,hb:.46},
 Pyrrhocorax:{bk:.03,bkw:.01,bc:.15,bill:'spear',hl:.05,hd:.036,nl:.035,tl:.15,tw:.055,c0:.2,c1:.25,c2:.15,fing:6,fl:.07,af:.07,hb:.12,hold:[.06,-.02]}};
function build(d){const g=d.latin.split(' ')[0],kind=KIND[g]||'small',B={...BASE,...BUILD[kind],...(GEN[g]||{}),kind,genus:g};
 /* what one kind has of its own (a raven's wedge of a tail) */
 if(d.fr)Object.assign(B,d.fr);
 /* the kind's own share of gliding; a bird that soars and has no frame for it sails and beats in turn as it circles */
 if(d.glide!==undefined){B.gl=d.glide;if(B.mode==='row'&&d.glide>0)B.mode='flap'}
 if(d.form==='soar'&&B.mode==='row'){B.mode='flap';B.gl=Math.max(B.gl,.6)}
 if(B.mode==='row')B.gl=0;
 B.form=B.form||(d.swirl?'swirl':d.vee?'vee':'crowd');
 /* how often it beats: a larger bird as the real one does, a small one never more than 3 times a second */
 B.small=!!SMALL[kind];B.hz=B.fq/Math.sqrt(d.span);if(B.small)B.hz=Math.min(3,B.hz);
 return B}
const frame=d=>d._f||(d._f=build(d));
export const flyFrame=frame;

/* WHERE IT IS: a function of the time alone. A flock goes round its loop (path), which bends no tighter than two thirds of its width;
   each bird keeps its place in the flock's shape: lag metres behind the leader along the loop, lat to the side of it, up above it.
   A V: the leader in front, the others in two arms behind it, a second V behind the first when there are many; a line: one behind the
   other, a little to one side; a crowd: loosely, each drifting slowly in its place; birds that wheel: the place they wheel about goes slowly round the loop, and each
   flies its own circle about it, no tighter than its pace lets it bank; the small ones (starlings, swallows, swifts, queleas, buntings) at 6 m/s, as they did.
   A bird that soars circles on its own, slowly drifting, higher than the one before it */
const PT=[0,0];
/* A FLOCK THAT COMES DOWN (g.land, world.js): how far along its way it is at a time. It flies on at its pace, slows over the last SLOW seconds before its place, stands there for g.land.stay, and is off
   again. All of it follows from the time alone, so that the eye can reckon with it. Out in DN: 0 how long until it stands (or 0), 1 how long since it left, 2 which stop this is, counted from 0 (-1 while
   none is near), 3 how long it has stood */
const SLOW=9,OFF=7,DOWN=17,CLIMB=20,ramp=u=>u*u*u-u*u*u*u/2,DN=[1e9,1e9,-1,0];
function ran(g,v,t){const l=g.land;if(!l)return t*v;const P=l.stay+OFF/2+l.every/v+SLOW/2,x=t-(l.at/v+SLOW/2),k=Math.max(0,Math.floor((x+(P-l.stay)/2)/P)),y=x-k*P,D=l.at+k*l.every;
 DN[0]=y<0?-y:y<l.stay?0:1e9;DN[1]=y>l.stay?y-l.stay:y>=0?0:k>0?y+P-l.stay:1e9;DN[2]=k;DN[3]=y>=0&&y<l.stay?y:0;
 if(y<-SLOW)return k?D-v*(-y-SLOW/2):t*v;if(y<0)return D-v*SLOW*ramp(-y/SLOW);if(y<l.stay)return D;const z=y-l.stay;return z<OFF?D+v*OFF*ramp(z/OFF):D+v*(z-OFF/2)}
/* where a flock is in that: into DN, for fauna.js */
export function stops(G,d,t){ran(G.g,speed(G,d),t);return DN}
/* does it come down, or stand, within so many seconds of that time */
export function lands(G,d,t,secs){const v=speed(G,d);for(let s=0;s<=secs;s+=5){ran(G.g,v,t+s);if(DN[0]<6)return true}return false}
/* how much of its height it has at that time, 0 on the ground; each bird a little sooner or later than the next */
const aloftNow=a=>Math.min(smooth(.4+a.r,DOWN,DN[0]),DN[1]>1e8?1:smooth(.2+a.r*1.2,CLIMB,DN[1]));
export const heading=(G,d,t,o=PT)=>{const g=G.g,th=g.ph+g.dir*ran(g,speed(G,d),t)/g.rad;path(g,th,o);const x=o[0],z=o[1];path(g,th+g.dir*.01,o);return Math.atan2(o[1]-z,o[0]-x)};
function path(g,th,o){const R=g.round?g.rad:g.rad*(1+.12*Math.sin(th*2+g.r*6)+.05*Math.cos(th*3+g.r*9));o[0]=g.cx+Math.cos(th)*R;o[1]=g.cz+Math.sin(th)*R}
function place(G,d,B,a,i,t,o){const g=G.g,S=d.span*(a.s||1),n=G.list.length,v=G.v,vw=B.small?Math.min(6,v):v;
 if(d.form==='soar'&&!G.show){/* no circle tighter than it can bank into at its pace (35 degrees) */
  const rr=Math.max(16,v*v/6.7,g.rad*(.4+.6*a.r)),dir=a.male?1:-1,be=a.ph+dir*t*v/rr;
  o[0]=g.cx+(a.r2-.5)*50+Math.sin(t*.008+a.ph)*15+Math.cos(be)*rr;o[2]=g.cz+(a.sd-.5)*50+Math.cos(t*.011+a.ph)*15+Math.sin(be)*rr;o[1]=G.y+i*5+Math.sin(t*.07+a.ph)*4;return}
 let lag=0,lat=0,up=0;const f=B.form;
 if(f==='vee'){const ii=i%13,vi=Math.floor(i/13),kk=Math.ceil(ii/2),side=ii%2?1:-1;
  lag=kk*S*1.5+vi*S*10+Math.sin(t*.11+a.ph*2)*S*.25;lat=side*kk*S*1.1+(vi%2?1:-1)*vi*S*3+Math.sin(t*.13+a.ph)*S*.2;up=Math.sin(t*.2+a.ph)*S*.25+vi*S*.6}
 else if(f==='line'){const side=g.r<.5?1:-1;lag=i*S*1.3+Math.sin(t*.1+a.ph*2)*S*.2;lat=side*i*S*.4+Math.sin(t*.12+a.ph)*S*.15;up=Math.sin(t*.17+a.ph)*S*.15}
 else if(f==='swirl'){
  /* the middle of the cloud goes slowly round the loop; each bird circles it at its pace, in a circle it can bank into at that pace (some 35 degrees at the tightest). The small ones
     (vw) wheel at 6 m/s as they did, not at the 10 to 12 they fly: a bird 40 cm wide can be shown large only from within 38 m, and at 11 m/s it is gone from there in three seconds,
     so no eye that keeps its limits could look at one (visit.js; tried on 2026-12-16, as one cloud too: the names lost their link) */
  const th=g.ph+g.dir*t*v*.2/g.rad;if(G.show===1){o[0]=g.cx;o[2]=g.cz}else{path(g,th,PT);o[0]=PT[0];o[2]=PT[1]}
  if(n>1||!G.show){const r0=Math.max(18,vw*vw/6.7)*(1+1.45*a.r),rr=r0*(1+.1*Math.sin(t*.05+a.ph)),dir=a.male?1:-1,be=a.ph+dir*t*vw/r0;o[0]+=Math.cos(be)*rr;o[2]+=Math.sin(be)*rr;
   o[1]=G.y+(a.r2-.5)*16+Math.sin(t*.25+a.ph)*2.5}else o[1]=G.y;return}
 else if(n>1){lag=(a.r-.5)*n*S*.9+Math.sin(t*.07+a.ph)*S*1.5;lat=(a.r2-.5)*Math.sqrt(n)*S*3+Math.sin(t*.21+a.ph)*S;up=(a.sd-.5)*Math.sqrt(n)*S*1.2+Math.sin(t*.3+a.ph*3)*S*.6}
 /* the line-up holding still (parade): the leader where it was put, the others in their places behind it */
 if(G.show===1){const h=g.h||0,c=Math.cos(h),s=Math.sin(h);o[0]=g.cx-c*lag-s*lat;o[2]=g.cz-s*lag+c*lat;o[1]=G.y+up;return}
 const low=g.land&&!G.show,run=low?ran(g,v,t):t*v,k=low?aloftNow(a):1,th=g.ph+g.dir*(run-lag)/g.rad;if(low&&DN[0]===0&&DN[1]===0)up=0;path(g,th,PT);const x=PT[0],z=PT[1];path(g,th+g.dir*.01,PT);const h=Math.atan2(PT[1]-z,PT[0]-x);
 o[0]=x-Math.sin(h)*lat;o[2]=z+Math.cos(h)*lat;o[1]=G.y+up;
 /* coming down or going up: between its height and the ground under it; and from where it had walked to, back to its place in the V */
 if(low){if(a.ox&&DN[1]<14){const q=1-smooth(0,14,DN[1]);o[0]+=a.ox*q;o[2]+=a.oz*q}if(k<1){const gy=Math.max(H(o[0],o[2]),0)+S*.14;o[1]=lerp(gy,o[1],k)}}}

/* each bird of the group, where it is at this time, which way it heads, how fast, how it climbs and banks; and how its wings go: the
   beat (cl, in beats) and how far it beats (am, 0: held still, gliding). From three places a tenth of a second apart */
const P0=[0,0,0],P1=[0,0,0],P2=[0,0,0],EPS=.1;
const speed=(G,d)=>G.v=G.g.v||flightPace(d);
/* where the flock's loop has its leader at this time (the middle of a cloud that wheels), for the height of the ground under it */
export function lead(G,d,time,o){const g=G.g,v=speed(G,d)*(d.swirl?.2:1);path(g,g.ph+g.dir*(G.show?time*v:ran(g,v,time))/g.rad,o);return o}
/* where bird i of the group will be at a time to come, with the flock at height y: for the eye, which goes to where it will pass (visit.js) */
export function birdAt(G,d,i,time,y,o){const y0=G.y;speed(G,d);G.y=y;place(G,d,frame(d),G.list[i],i,time,o);G.y=y0;return o}
export function fly(G,d,time){const B=frame(d),g=G.g,low=g.land&&!G.show;speed(G,d);let hd=0,dn=0,cl=1e9;if(low){hd=heading(G,d,time);dn=DN[0];cl=DN[1]}
 for(let i=0;i<G.list.length;i++){const a=G.list[i];
  place(G,d,B,a,i,time-EPS,P0);place(G,d,B,a,i,time,P1);place(G,d,B,a,i,time+EPS,P2);
  a.x=P1[0];a.y=P1[1];a.z=P1[2];
  const vx=(P2[0]-P0[0])/(2*EPS),vy=(P2[1]-P0[1])/(2*EPS),vz=(P2[2]-P0[2])/(2*EPS),ax=(P2[0]-2*P1[0]+P0[0])/(EPS*EPS),az=(P2[2]-2*P1[2]+P0[2])/(EPS*EPS),vh=Math.hypot(vx,vz);
  if(low&&vh<5){const hv=vh>.05?Math.atan2(vz,vx):hd,q=smooth(1,5,vh);a.h=hd+Math.atan2(Math.sin(hv-hd),Math.cos(hv-hd))*q;a.w=vh>.3?(vx*az-vz*ax)/(vh*vh)*q:0}else if(vh>.3){a.h=Math.atan2(vz,vx);a.w=(vx*az-vz*ax)/(vh*vh)}else{a.h=g.h||0;a.w=0}
  a.v=vh;a.pt=clamp(Math.atan2(vy,Math.max(vh,1)),-.3,.3);
  /* it banks into its turn as much as the turn needs, and a turkey vulture or a bateleur rocks as it sails */
  a.ro=clamp(Math.atan(vh*a.w/9.8),-.6,.6)+B.rock*(Math.sin(time*.5+a.ph*3)+.5*Math.sin(time*1.3+a.ph*5));
  /* the beat. In a line each bird beats and glides when the one before it did */
  const tt=B.form==='line'?time-i*1.3*d.span/Math.max(G.v,1):time;
  a.cl=tt*B.hz+a.ph;
  a.am=B.mode==='row'||B.gl<=0?1:B.gl>=1?0:smooth(-.15,.15,Math.sin(tt*B.fg+a.ph*5)-(2*B.gl-1));
  /* down on held wings, and at the last it stands up on its tail and beats against its own fall */
  if(low&&dn<DOWN){a.am*=1-.9*smooth(DOWN,DOWN-3,dn)*smooth(2.2,4,dn);a.pt+=.55*smooth(3.4,1.2,dn)*smooth(-.1,.6,dn)}else if(low&&cl<CLIMB)a.pt+=.2*smooth(0,1,cl)*smooth(6,2,cl)}}

/* THE PAINT. A stroke through three points, each given along the bird, up from it and to its right, in metres; lift brings it toward the
   eye by that share of the bird's span, so that what lies on the body is painted over it. lay() makes the last stroke lie flat in the
   plane its normal gives, tilted a little toward the eye so that edge-on it is a thin line and never nothing */
let LY=null,LB=null,LF=null,OP=1,BT=0,SD=0,ID=0,OX=0,OY=0,OZ=0,EX=0,EY=0,EZ=0;
const F=[1,0,0],U=[0,1,0],R=[0,0,1],TE=[0,0,1],NV=[0,0,0];
function basis(h,pt,ro){const ch=Math.cos(h),sh=Math.sin(h),cp=Math.cos(pt),sp=Math.sin(pt),cr=Math.cos(ro),sr=Math.sin(ro),u0=-ch*sp,u1=cp,u2=-sh*sp,r0=-sh,r2=ch;
 F[0]=ch*cp;F[1]=sp;F[2]=sh*cp;R[0]=r0*cr-u0*sr;R[1]=-u1*sr;R[2]=r2*cr-u2*sr;U[0]=u0*cr+r0*sr;U[1]=u1*cr;U[2]=u2*cr+r2*sr}
function K(f0,u0,s0,f1,u1,s1,f2,u2,s2,w,c1,c2,shape,dry,lift,op){const id=ID++;if(op<=.004)return -1;const ex=EX*lift,ey=EY*lift,ez=EZ*lift;
 return put(LY,OX+F[0]*f0+U[0]*u0+R[0]*s0+ex,OY+F[1]*f0+U[1]*u0+R[1]*s0+ey,OZ+F[2]*f0+U[2]*u0+R[2]*s0+ez,
  OX+F[0]*f1+U[0]*u1+R[0]*s1+ex,OY+F[1]*f1+U[1]*u1+R[1]*s1+ey,OZ+F[2]*f1+U[2]*u1+R[2]*s1+ez,
  OX+F[0]*f2+U[0]*u2+R[0]*s2+ex,OY+F[1]*f2+U[1]*u2+R[1]*s2+ey,OZ+F[2]*f2+U[2]*u2+R[2]*s2+ez,w,c1,c2,shape,BT,dry,OP*op,(SD+id*.0731)%1)}
/* the same through three points given as arrays */
const K3=(p,m,q,w,c1,c2,shape,dry,lift,op)=>K(p[0],p[1],p[2],m[0],m[1],m[2],q[0],q[1],q[2],w,c1,c2,shape,dry,lift,op);
/* a normal given along, up and right, in the world (into NV), and how far it faces the eye */
function nw(nf,nu,ns){NV[0]=F[0]*nf+U[0]*nu+R[0]*ns;NV[1]=F[1]*nf+U[1]*nu+R[1]*ns;NV[2]=F[2]*nf+U[2]*nu+R[2]*ns;return NV[0]*TE[0]+NV[1]*TE[1]+NV[2]*TE[2]}
const NL=[0,0,0];
function lay(i,n,tilt=.22){if(i<0)return;const e=nw(n[0],n[1],n[2]),s=e<0?-tilt:tilt;NL[0]=NV[0]+TE[0]*s;NL[1]=NV[1]+TE[1]*s;NL[2]=NV[2]+TE[2]*s;
 const l=Math.hypot(NL[0],NL[1],NL[2]);NL[0]/=l;NL[1]/=l;NL[2]/=l;lie(LY,i,NL)}
const C=(al,L,k=1)=>cap([al[0]*L[0]*k,al[1]*L[1]*k,al[2]*L[2]*k]);
const LN=[0,0,0];
/* the light on a surface that faces along, up and right (in the air, always in the sun) */
function Lf(nf,nu,ns){nw(nf,nu,ns);LN[0]=NV[0];LN[1]=NV[1];LN[2]=NV[2];return lit(ONE,LN,1,OY)}
/* how large it stands on the picture, by its span: nb the masses, n1 what shows from some 16 px, n2 from 40 px */
let nb=0,n1=0,n2=0;
function sizes(size,dist){const ks=size/dist*.4663/Math.tan(cam.fov*PI/360);nb=smooth(.008,.013,ks);n1=smooth(.02,.036,ks);n2=smooth(.05,.09,ks)}

/* THE PLUMAGE, from nature.js: col the back and the upper wing, under the belly and the lining of the wing below, fore the upper wing
   along its front edge (a greylag's pale forewing), flight the long feathers of the wing (above, and below unless flightu says), tip the
   tips of the long feathers of the hand, head and tailc (or pale for both: an eagle's), bill, legc, carpal (a dark patch at the wrist below) */
function plumage(d){if(d._fp)return d._fp;const c=d.col,und=d.under||c,fl=d.flight||mul(c,.85);
 return d._fp={cov:c,fore:d.fore||c,und,fl,flu:d.flightu||d.flight||mix3(c,und,.5),hand:d.flight||c,handu:d.flightu||d.flight||mix3(c,und,.5),tip:d.tip||null,
  hd:d.head||d.pale||c,tl:d.tailc||d.pale||c,tlu:d.tailc||d.pale||mix3(c,und,.4),bill:d.bill||[.16,.14,.13],leg:d.legc||[.2,.17,.15],carpal:d.carpal||null,face:d.face||null}}

/* the wing's beat: E is 1 at the top and -1 at the bottom, down in the share D of the beat and up in the rest; UPS how far into the way up */
const E=(p,D)=>{p-=Math.floor(p);return p<D?Math.cos(PI*p/D):-Math.cos(PI*(p-D)/(1-D))};
const UPS=(p,D)=>{p-=Math.floor(p);return p<D?0:Math.sin(PI*(p-D)/(1-D))};
/* a wing, its joints along, up and right in metres: the shoulder (W0), the wrist (W1), the tip (W2); its broadness there (CH); the line back
   across the arm and the hand (CA, CH2), and their normals, up (NA, NH) */
const W0=[0,0,0],W1=[0,0,0],W2=[0,0,0],CA=[0,0,0],CB=[0,0,0],NA=[0,0,0],NH=[0,0,0],DA=[0,0,0],DH=[0,0,0];
function chord(d,c,n){c[0]=d[0]*d[0]-1;c[1]=d[0]*d[1];c[2]=d[0]*d[2];let l=Math.hypot(c[0],c[1],c[2])||1;c[0]/=l;c[1]/=l;c[2]/=l;
 n[0]=d[1]*c[2]-d[2]*c[1];n[1]=d[2]*c[0]-d[0]*c[2];n[2]=d[0]*c[1]-d[1]*c[0];l=Math.hypot(n[0],n[1],n[2])||1;if(n[1]<0)l=-l;n[0]/=l;n[1]/=l;n[2]/=l}
function wing(B,S,sg,cl,am,damp){const D=B.down,A=am*damp,ea=lerp(B.hold[0],B.mid+B.amp*E(cl,D),A),eh=lerp(B.hold[1],B.hamp*E(cl-B.lag,D)-.04,A),fo=A*B.fold*UPS(cl-B.lag*.5,D);
 const af=B.af+fo*.25,hb=B.hb+fo*.9,e2=ea+eh,half=(.5-B.rw)*S,LA=half*B.ar,LH=half*(1-B.ar);
 W0[0]=0;W0[1]=B.bd*S*.35;W0[2]=sg*B.rw*S;
 DA[0]=Math.sin(af)*Math.cos(ea);DA[1]=Math.sin(ea);DA[2]=sg*Math.cos(af)*Math.cos(ea);
 W1[0]=W0[0]+DA[0]*LA;W1[1]=W0[1]+DA[1]*LA;W1[2]=W0[2]+DA[2]*LA;
 DH[0]=-Math.sin(hb)*Math.cos(e2);DH[1]=Math.sin(e2);DH[2]=sg*Math.cos(hb)*Math.cos(e2);
 W2[0]=W1[0]+DH[0]*LH;W2[1]=W1[1]+DH[1]*LH;W2[2]=W1[2]+DH[2]*LH;
 chord(DA,CA,NA);chord(DH,CB,NH);return LA}
/* a place on the wing: at joint J, q of its broadness ch back from the leading edge along the line c (into out) */
const at=(J,c,ch,q,out)=>{const k=ch*(q-.1);out[0]=J[0]+c[0]*k;out[1]=J[1]+c[1]*k;out[2]=J[2]+c[2]*k;return out};
const Q0=[0,0,0],Q1=[0,0,0],Q2=[0,0,0],Q3=[0,0,0];
const mid=(p,q,out,k=.5)=>{out[0]=lerp(p[0],q[0],k);out[1]=lerp(p[1],q[1],k);out[2]=lerp(p[2],q[2],k);return out};

export function flier(Ly,Lf2,op,bt,a,d,time){const B=frame(d),S=d.span*(a.s||1),P=plumage(d);LB=LY=Ly;LF=Lf2;OP=op;BT=bt;SD=a.sd;ID=0;OX=a.x;OY=a.y;OZ=a.z;
 basis(a.h,a.pt||0,a.ro||0);
 const vx=cam.x-a.x,vy=cam.y-a.y,vz=cam.z-a.z,dist=Math.hypot(vx,vy,vz)||1;TE[0]=vx/dist;TE[1]=vy/dist;TE[2]=vz/dist;EX=TE[0]*S;EY=TE[1]*S;EZ=TE[2]*S;
 sizes(S,dist);
 const eU=nw(0,1,0),eR=nw(0,0,1),eF=nw(1,0,0),aU=Math.abs(eU),aF=Math.abs(eF),above=eU>0,side=eR<0?-1:1;
 const Lt=Lf(0,1,0),Lb=Lf(0,-1,0),Ls=Lf(0,.2,side),Lbs=mix3(Lb,Ls,.6);
 /* far off, small birds beat their wings less far, or they would sparkle; a large one beats as far as it does */
 const damp=B.small?lerp(.45,1,nb):1;
 /* THE BODY: along it, as deep as it is from the side and as wide as it is from below or above; head-on, across. The far mark of a bird
    is this and its two wings, and runs from the tail to the bill so that its length is there; near by its parts take over */
 const bb=B.bb*S,bf=B.bf*S,bd=B.bd*S,bw=B.bw*S,tl=B.tl*S;
 const cside=mix3(C(P.cov,Ls),C(P.und,Lbs),.5),cbody=mix3(cside,above?C(P.cov,Lt):C(P.und,Lbs),smooth(.2,.8,aU)),chd=mix3(C(P.hd,Ls),above?C(P.hd,Lt):C(P.hd,Lbs),aU*.6);
 const end=1-smooth(.8,.97,aF);
 /* the neck and head: stretched out on the line of the body, or drawn in on the shoulders */
 let nx,ny,hx,hy,ha;if(B.tuck){nx=bf+B.nl*S*.25;ny=bd*.9;hx=nx+B.hl*S*.3;hy=ny;ha=-.05}
 else{nx=bf*.85+Math.cos(B.na)*B.nl*S;ny=bd*.15+Math.sin(B.na)*B.nl*S;hx=nx+B.hl*S*.55;hy=ny+Math.sin(B.na)*B.hl*S*.4;ha=B.na*.5}
 const hl=B.hl*S,hdp=B.hd*S,bk=B.bk*S,ba=ha-B.bc*.5,bx=hx+hl*.45,by=hy-hdp*.1,tx=bx+Math.cos(ba)*bk,ty=by+Math.sin(ba)*bk;
 const fo=1-n1;
 ID=0;K(-bb-tl*.5,0,0,(bf-bb)*.3,bd*.15,0,B.tuck?tx:hx+hl*.4,B.tuck?ty:hy,0,lerp(bd*2,bw*2,aU)*.95,cbody,chd,2,.3,.028,end*Math.max(fo,.02));
 /* THE WINGS, the far one first: each from the shoulder to the wrist and on to the tip, bent there. They lie flat: in a layer of their own,
    with no round body to the strokes */
 LY=LF;for(let k=0;k<2;k++){const sg=k?side:-side;const LA=wing(B,S,sg,a.cl,a.am,damp);
  const c0=B.c0*S,c1=B.c1*S,c2=B.c2*S;
  /* which side of it faces the eye, and the light on it */
  const fa=nw(NA[0],NA[1],NA[2]),Lw=fa>=0?lit(ONE,[NV[0],NV[1],NV[2]],1,OY):mix3(lit(ONE,[-NV[0],-NV[1],-NV[2]],1,OY),Ls,.6),top=fa>=0,kk=k?1:.86;
  const cf=C(top?P.fore:P.und,Lw,kk),cb=C(top?P.fl:P.flu,Lw,kk),ch=C(top?P.hand:P.handu,Lw,kk),ct=P.tip?C(P.tip,Lw,kk):ch,cw=mix3(cf,cb,.4);
  const lk=k?.012:0;
  /* far: the wing as one mark */
  ID=2+k*20;{at(W0,CA,c0,.4,Q0);at(W1,CA,c1,.42,Q1);at(W2,CB,c2,.3,Q2);const i=K3(Q0,Q1,Q2,(c0+c1)*.42,cw,P.tip?ct:cw,1,.25,lk,Math.max(fo,.02));lay(i,NA)}
  if(nb<=0)continue;
  /* the arm: its long feathers from the body out to a little past the wrist, and over their front half the coverts (the lining below).
     A broad wing is painted in bands along it, side by side, so that no stroke is wider than half its length. The bands are as broad at the wrist as at the body (they were flicks that
     ended in a point there: a wing pinched in two at the wrist, seen wherever the bird is too small for its long feathers) */
  const ex=LA*.07,rw=B.rw*S,ca=(c0+c1)*.5;
  {const m=Math.min(3,Math.ceil(ca/(LA*.6)));for(let j=0;j<m;j++){const q=(j+.5)/m;ID=3+k*20+j;
    at(W0,CA,c0,q,Q0);Q0[0]-=DA[0]*rw;Q0[1]-=DA[1]*rw;Q0[2]-=DA[2]*rw;at(W1,CA,c1,q,Q2);Q2[0]+=DA[0]*ex;Q2[1]+=DA[1]*ex;Q2[2]+=DA[2]*ex;mid(Q0,Q2,Q1);
    const i=K3(Q0,Q1,Q2,ca/m*1.3,cb,mul(cb,.96),0,.2,lk,nb);lay(i,NA)}
   const m2=Math.min(2,Math.ceil(ca*.45/(LA*.6)));for(let j=0;j<m2;j++){const q=.06+.4*(j+.5)/m2;ID=6+k*20+j;
    at(W0,CA,c0,q,Q0);at(W1,CA,c1,q,Q2);Q2[0]+=DA[0]*ex*.5;Q2[1]+=DA[1]*ex*.5;Q2[2]+=DA[2]*ex*.5;mid(Q0,Q2,Q1);
    const i=K3(Q0,Q1,Q2,ca*.46/m2*1.25,cf,mul(cf,1.04),m2>1?0:1,.2,lk+.008,nb);lay(i,NA)}}
  /* the hand: pointed; or blunt with its long feathers spread like fingers at the end, in bands where it is broad; or round (a lapwing's, a quelea's): one round dab */
  const fg=B.fing,blunt=fg>0||B.c2>.06,he=fg>0?.72:1,LH=Math.hypot(W2[0]-W1[0],W2[1]-W1[1],W2[2]-W1[2]),chh=lerp(c1,c2,he*.5);
  {const round=blunt&&!fg,m=blunt&&fg>0?Math.min(3,Math.ceil(chh/(LH*he*.6))):1,tipped=P.tip&&!fg;mid(W1,W2,Q3,he);const che=lerp(c1,c2,he);
   for(let j=0;j<m;j++){const q=m>1?(j+.5)/m:.45;ID=8+k*20+j;at(W1,CB,c1,q,Q0);Q0[0]-=DH[0]*ex*1.5;Q0[1]-=DH[1]*ex*1.5;Q0[2]-=DH[2]*ex*1.5;at(Q3,CB,che,m>1?q:.4,Q2);mid(Q0,Q2,Q1);
    const i=K3(Q0,Q1,Q2,m>1?chh/m*1.35:round?(c1+c2)*.56:c1*1.02,ch,tipped?mix3(ch,ct,.3):ch,round?3:1,.2,lk+.002,nb);lay(i,NH)}}
  /* NEAR BY: the long feathers, each from the middle of the wing back to its own tip, side by side along the arm and the hand. Each is a flat stroke as broad as one and a half of
     the step to the next, so that they overlap and the back edge of the wing is one line, a little scalloped (they were flicks, each ending in a point: a row of teeth); those of the
     hand fan out a little toward the tip. Not on the small birds: their wing is its bands alone, a clean outline */
  if(n1>0&&!B.small){const fw=(J0,J1,c,dir,cA,cB,from,to,col,lift,fan)=>{const L=Math.hypot(J1[0]-J0[0],J1[1]-J0[1],J1[2]-J0[2]),w=(cA+cB)*.5*.3,m=Math.min(7,Math.max(2,Math.ceil(L/(w*.8))));
     for(let j=0;j<m;j++){const t=from+(to-from)*(j+.5)/m,cc=lerp(cA,cB,t),f=fan*t;mid(J0,J1,Q3,t);
      const gx=c[0]+dir[0]*f,gy=c[1]+dir[1]*f,gz=c[2]+dir[2]*f,gl=Math.hypot(gx,gy,gz);at(Q3,c,cc,.42,Q0);
      Q2[0]=Q0[0]+gx/gl*cc*.62;Q2[1]=Q0[1]+gy/gl*cc*.62;Q2[2]=Q0[2]+gz/gl*cc*.62;mid(Q0,Q2,Q1);
      const i=K3(Q0,Q1,Q2,Math.max(L/m*1.55,Math.min(w,cc*.4)*1.2),j%2?col:mul(col,.95),mul(col,.92),0,.2,lift,n1);lay(i,c===CA?NA:NH)}};
   ID=100+k*20;Q0[0]=W1[0]+DA[0]*ex;Q0[1]=W1[1]+DA[1]*ex;Q0[2]=W1[2]+DA[2]*ex;const wx=[Q0[0],Q0[1],Q0[2]];
   fw(W0,wx,CA,DA,c0,c1,.1,1,cb,lk+.004,0);
   const tp=fg>0?mid(W1,W2,[0,0,0],he):[W2[0],W2[1],W2[2]];
   fw(W1,tp,CB,DH,c1,fg>0?lerp(c1,c2,he):c2*.5,0,fg>0?1:.92,ch,lk+.005,.35)}
  /* the dark tips of the long feathers (a gull's, a snow goose's) */
  if(P.tip&&!fg){ID=11+k*20;mid(W1,W2,Q3,.55);at(Q3,CB,lerp(c1,c2,.55),.45,Q0);at(W2,CB,c2,.4,Q2);mid(Q0,Q2,Q1);const i=K3(Q0,Q1,Q2,lerp(c1,c2,.6)*.95,ct,ct,1,.3,lk+.009,nb);lay(i,NH)}
  /* the fingers */
  if(fg>0){const base=mid(W1,W2,Q3,he),cbase=lerp(c1,c2,he),fl=B.fl*S+(1-he)*(LA/B.ar)*(1-B.ar)*.6;
   for(let j=0;j<fg;j++){const q=fg>1?j/(fg-1):.5,an=-.12+q*.6,ca=Math.cos(an),sa=Math.sin(an),dx=DH[0]*ca+CB[0]*sa,dy=DH[1]*ca+CB[1]*sa,dz=DH[2]*ca+CB[2]*sa,L=fl*(.75+.35*Math.sin(PI*(.25+.6*(1-q))));
    at(base,CB,cbase,.1+.8*q,Q0);Q0[0]-=dx*L*.4;Q0[1]-=dy*L*.4;Q0[2]-=dz*L*.4;
    /* the finger bends up a little at its end as the air lifts it. Each is painted from its rounded tip in to where the hand hides it */
    const up=L*.08*(1-a.am);Q2[0]=Q0[0]+dx*L*1.4+NH[0]*up;Q2[1]=Q0[1]+dy*L*1.4+NH[1]*up;Q2[2]=Q0[2]+dz*L*1.4+NH[2]*up;mid(Q0,Q2,Q1);
    ID=12+k*20+j;const i=K3(Q2,Q1,Q0,cbase/fg*1.15,ct,ch,0,.15,lk+.003,nb);lay(i,NH)}}
  /* below: a dark patch at the wrist (an osprey's, a buzzard's) */
  if(P.carpal&&!top&&n1>0){ID=19+k*20;at(W1,CA,c1,.3,Q1);at(W1,CA,c1,.15,Q0);Q0[0]-=DA[0]*LA*.15;Q0[1]-=DA[1]*LA*.15;Q0[2]-=DA[2]*LA*.15;Q2[0]=Q1[0]+DH[0]*LA*.12;Q2[1]=Q1[1]+DH[1]*LA*.12;Q2[2]=Q1[2]+DH[2]*LA*.12;
   const cc=C(P.carpal,Lw,kk),i=K3(Q0,Q1,Q2,c1*.35,cc,cc,2,.3,lk+.011,n1);lay(i,NA)}}
 LY=LB;if(nb<=0)return;
 /* NEAR BY. The body: its mass, then across it where it is seen head-on or from behind */
 ID=50;K(-bb,bd*.05,0,(bf-bb)*.4,bd*.2,0,bf,bd*.15,0,lerp(bd*2,bw*2,aU),cbody,mix3(cbody,cside,.3),2,.25,.03,nb*end);
 ID=51;K(0,bd*.15,-bw*.9,bf*.2,bd*.3,0,0,bd*.15,bw*.9,bd*1.6,cbody,cside,3,.3,.031,nb*smooth(.6,.9,aF));
 /* the neck and the head on it, the bill; a tucked neck bulges under the chin */
 const cn=B.tuck?cbody:chd,cbill=C(P.bill,Ls);
 if(B.nl>0){ID=52;const ux=nx+(B.tuck?0:Math.cos(B.na)*hl*.35),uy=ny+(B.tuck?0:Math.sin(B.na)*hl*.35);K(bf*.6,bd*.25,0,(bf*.6+ux)*.5,(bd*.25+uy)*.5+(B.tuck?bd*.15:0),0,ux,uy,0,B.nw*S*(B.tuck?1.6:1.2),cn,cn,B.tuck?3:0,.15,.032,nb)}
 if(B.tuck){ID=53;K(bf*.5,-bd*.2,0,nx,-bd*.25,0,hx,ny-hdp*.6,0,B.nw*S*1.3,cside,cn,2,.3,.031,nb)}
 ID=54;K(hx-hl*.62,hy+hdp*.05,0,hx,hy+hdp*.1,0,hx+hl*.5,by,0,hdp*1.35,chd,chd,B.kind==='owl'?3:2,.25,.033,nb);
 ID=55;{const bw2=B.bkw*S;
  if(B.bill==='pouch'){K(bx-hl*.2,by,0,(bx+tx)*.5,(by+ty)*.5,0,tx,ty,0,bw2,cbill,mul(cbill,.9),0,.3,.034,nb);
   const cp=C(d.pouch||P.bill,Ls);K(bx,by-bw2*.6,0,(bx+tx)*.5,(by+ty)*.5-bw2*1.4,0,tx-bk*.1,ty-bw2*.5,0,bw2*1.6,cp,cp,2,.3,.035,nb)}
  else if(B.bill==='bent'){const kx=bx+Math.cos(ba)*bk*.5,ky=by+Math.sin(ba)*bk*.5;K(bx-hl*.1,by,0,kx,ky,0,kx+Math.cos(ba-.9)*bk*.5,ky+Math.sin(ba-.9)*bk*.5,0,bw2*1.3,cbill,C(d.billtip||[.08,.06,.06],Ls),1,.3,.034,nb)}
  else K(bx-hl*.15,by,0,(bx+tx)*.5,(by+ty)*.5,0,tx,ty-(B.bill==='hook'?bk*.35:0),0,bw2*(B.bill==='heavy'||B.bill==='goose'?1.5:B.bill==='hook'?1.6:1.1),cbill,mul(cbill,.9),1,.3,.034,nb)}
 /* the tail, flat; in its form */
 LY=LF;{const ctl=above?C(P.tl,Lt):C(P.tlu,Lbs),tw=B.tw*S,t0=-bb*.85,t1=-bb-tl,f=B.tail,TU=[0,1,0];ID=60;
  const T=(f0,s0,fm,sm,f1,s1,w,shape,lift=.02,o=nb)=>{const i=K(f0,0,s0,fm,0,sm,f1,0,s1,w,ctl,mul(ctl,.94),shape,.3,lift,o);lay(i,TU)};
  if(f==='fork'||f==='deep'||f==='swallow'){const sp=f==='deep'?.8:.9;T(t0,0,(t0+t1)*.5,0,t1*.85,0,tw*1.1,2);
   for(let s=-1;s<=1;s+=2){const L=f==='swallow'?tl+B.pin*S:tl;T(t0+tl*.2,s*tw*.2,t0-L*.5,s*tw*.6*sp,t0-L*1.05,s*tw*(f==='deep'?.9:1.1),tw*(f==='swallow'?.45:.6),1)}}
  else if(f==='fan'||f==='square'){const TW=tw*(f==='fan'?2.1:1.9),m=Math.max(1,Math.ceil(TW/(tl*1.1*.6)));
   for(let j=0;j<m;j++){const s=m>1?(j/(m-1)-.5)*TW*(1-1/m):0;T(t0,s*.5,(t0+t1)*.5,s*.8,t1+tl*(f==='fan'?.08:.05)*(1-Math.abs(s)/TW),s,TW/m*1.4,2)}}
  else if(f==='wedge')T(t0,0,(t0+t1)*.5,0,t1-tl*.1,0,tw*1.8,2);
  else if(f==='diamond')T(t0,0,(t0+t1)*.5,0,t1-tl*.05,0,tw*2.2,2);
  if(f==='pins'){T(t0,0,(t0+t1)*.5,0,t1,0,tw*1.6,2);for(let s=-1;s<=1;s+=2)T(t1+tl*.2,s*tw*.08,t1-B.pin*S*.5,s*tw*.1,t1-B.pin*S,s*tw*.12,tw*.3,1,.021,n1)}}
 LY=LB;
 /* the legs stretched out behind (a crane's, a stork's, a flamingo's, a heron's) */
 if(B.lg>0){const cl=C(P.leg,Ls),lw=Math.max(.012*S,B.bd*S*.18);ID=70;
  for(let s=-1;s<=1;s+=2){const f0=-bb*.4,f1=-bb-tl*.3-B.lg*S;K(f0,-bd*.55,s*bw*.3,(f0+f1)*.5,-bd*.45,s*bw*.2,f1,-bd*.3,s*bw*.12,lw,cl,cl,0,.25,.02,nb)}}
 if(n1<=0)return;
 /* the eye, and a bare face of its own colour (a turkey vulture's red head) */
 if(P.face){const cfc=C(P.face,Ls);ID=80;K(hx-hl*.25,hy,0,hx,hy+hdp*.05,0,hx+hl*.45,by,0,hdp*1.2,cfc,cfc,2,.3,.035,n1)}
 ID=81;{const ce=mul(C(P.hd,Ls),.12);K(hx+hl*.05,hy+hdp*.25,side*hdp*.5,hx+hl*.1,hy+hdp*.25,side*hdp*.5,hx+hl*.15,hy+hdp*.25,side*hdp*.5,hdp*.4,ce,ce,3,.3,.037,n2*(1-smooth(.6,.9,aU)))}}
