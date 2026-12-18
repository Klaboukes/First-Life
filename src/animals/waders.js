// The waders: cranes, herons, storks, flamingos, ibises and the small waders of the shore, and the big birds that walk the plains on two
// legs (an ostrich, a secretarybird, a roadrunner): how each kind is built, how it walks, and how it is painted.
// A kind is built on one of a few frames (a heron, a crane, a stork ...): how long its legs are, how its body is carried, how long its neck
// is and how it folds, its head and its bill. A leg is two bones below the body: from the knee, hidden in the feathers, down to the heel,
// the joint that bends backward, and from there to the foot. A foot that is down stays where it was put; the body travels on over it until
// that leg's turn comes to step. To feed, the bird leans and its neck reaches down until the bill is in the water or on the ground.
// The paint follows the masses of the bird: a body, the folded wings on it, the neck in two parts, a head and a bill; what only shows from
// near by comes on top of that, the larger the bird stands on the picture.
import {TAU,SEA,lerp,smooth,mul,mix3} from '../world/world.js';
import {put,lie} from '../paint/brush.js';
import {H,lit,SUNH,cam} from '../paint/paint.js';

const rnd=Math.random,PI=Math.PI,clamp=(x,a,b)=>x<a?a:x>b?b:x,ONE=[1,1,1];
const cap=c=>{const m=Math.max(c[0],c[1],c[2]);if(m>1.2){const k=1.2/m;c[0]*=k;c[1]*=k;c[2]*=k}return c};
const hh=(sd,i)=>{const v=Math.sin((sd*91+i)*12.9898)*43758.5453;return v-Math.floor(v)};

/* THE FRAMES. All in shares of the kind's size (nature.js: the height of a tall wader standing, the length of a small one).
   tib, tar: the bone from the knee to the heel and from the heel to the foot; kh: how high the knee stands, as a share of those two;
   kx: where the knee is under the body, along it; bl, bd, bw: the body's length, depth and half its width; tilt: how steeply the body is
   carried (0 level, more: breast up); lean, drop: how far it tips forward and sinks when it feeds;
   nbf, nbu: where the neck leaves the body (along it, up); nl: how long the neck is; nw, nt: how thick at the base and under the head;
   up, rest: where the head is when it looks about and when it rests, from the base of the neck (forward, up); bow: how far the neck is
   folded back when it is shorter than its length; kink: how far each half of it bends besides (an S);
   hl, hd: the head's length and depth; bk, bkw: the bill's length and its width at the base; bc: how far the bill curves down (less than
   0: up); bill: its form; face, feed: which way the head points when it is up, and when it feeds;
   fth: how far down the leg the feathers go; tw: the leg's width; toe: how long the toes are; lat: how far from the middle the feet stand;
   lift: how high a foot is lifted; pace: how fast it walks (times the root of its size, in m/s: a crane 0.65 m/s and an ostrich 1.0 at some two steps a
   second, a heron that hunts 0.3, a secretarybird 0.7); turn: how fast it turns; bob: how far its head keeps still while the body walks on (1: it
   stands still in the air for the first part of every step and is then thrust forward, as a heron's, a crane's and an ibis's does); hk: how fast
   the head goes down and up (a heron strikes at more than twice that); pr: how often it probes; mode: how it feeds (stalk, peck, probe, sweep,
   run); tail: short, bustle, long or plume; tln: how long a long tail is (in body lengths), tup: how far it is cocked up when the bird stands (a roadrunner's;
   it lies level when it runs); run: how far the body is levelled and the neck stretched forward as it goes; str: how long a stride is, in leg lengths
   (a heron, a crane and a stork reach further than the leg alone would let them: the thigh, hidden in the feathers, swings the knee to and fro); head: raptor
   (an eagle's skull over a hooked bill: the secretarybird); crest: crown (golden bristles), quill (a secretarybird's), shag (a roadrunner's, raised when it
   stands); bald: head and neck bare (a marabou). The small waders and the roadrunner keep the slow pace they had: at their true one their legs would
   go fifteen steps a second, which is a blur (the owner, 2026-12-16: the true pace is meant for the larger animals).
   Every frame has every number (BASE names them all): a frame that lacks one costs Firefox time each time it is asked for (beasts.js, step 27) */
const BASE={tib:.21,tar:.2,kh:.95,kx:.05,bl:.42,bd:.17,bw:.07,tilt:.45,lean:.5,drop:.05,nbf:.42,nbu:.2,nl:.5,nw:.05,nt:.032,up:[.06,.3],rest:[.02,.1],bow:.75,kink:.12,
 hl:.07,hd:.04,bk:.13,bkw:.02,bc:0,bill:'spear',face:-.1,feed:-1.3,fth:.35,tw:.016,toe:.075,lat:.04,lift:.05,pace:.32,turn:.8,bob:.9,hk:4,pr:2.2,mode:'stalk',tail:'short',tln:.7,tup:0,run:0,str:1.05,thw:2.6,head:'',crest:'',bald:0};
const BUILD={heron:{str:1.33},
 crane:{tib:.25,tar:.25,bl:.44,bd:.2,bw:.085,tilt:.12,lean:.35,nbf:.44,nbu:.3,nl:.42,nw:.06,nt:.035,up:[.03,.34],rest:[.06,.22],bow:-.25,kink:.04,hl:.075,hd:.045,bk:.1,bkw:.024,face:-.18,feed:-1.25,
  fth:.3,tw:.018,toe:.07,pace:.6,bob:.8,mode:'peck',tail:'bustle',str:1.25},
 stork:{tib:.22,tar:.23,bl:.47,bd:.22,bw:.1,tilt:.22,lean:.4,nbf:.42,nbu:.3,nl:.3,nw:.075,nt:.05,up:[.07,.22],rest:[.08,.13],bow:-.2,kink:.05,hl:.075,hd:.055,bk:.2,bkw:.045,bill:'heavy',face:-.5,feed:-1.35,
  fth:.25,tw:.024,toe:.07,pace:.55,bob:.7,mode:'peck',str:1.25},
 flamingo:{tib:.3,tar:.28,bl:.36,bd:.18,bw:.085,tilt:.05,lean:.2,drop:.03,nbf:.44,nbu:.3,nl:.6,nw:.036,nt:.03,up:[.07,.3],rest:[-.04,.12],bow:.9,kink:.2,hl:.055,hd:.042,bk:.085,bkw:.034,bc:.5,bill:'bent',face:-.55,feed:-2.3,
  fth:.12,tw:.014,toe:.05,pace:.4,bob:0,mode:'sweep'},
 ibis:{tib:.17,tar:.16,bl:.44,bd:.2,bw:.09,tilt:.18,lean:.5,nbf:.42,nbu:.25,nl:.36,nw:.055,nt:.04,up:[.1,.24],rest:[.06,.14],bow:.5,kink:.08,hl:.07,hd:.045,bk:.24,bkw:.022,bc:.7,bill:'curve',face:-.35,feed:-1.3,
  fth:.35,tw:.018,toe:.07,pace:.45,bob:.8,pr:6,mode:'probe'},
 small:{tib:.12,tar:.15,kx:.02,bl:.52,bd:.25,bw:.11,tilt:.12,lean:.35,drop:.04,nbf:.42,nbu:.22,nl:.13,nw:.12,nt:.085,up:[.07,.1],rest:[.04,.03],bow:-.2,kink:.02,hl:.1,hd:.075,bk:.1,bkw:.02,face:-.1,feed:-1.05,
  fth:.45,tw:.02,toe:.065,lat:.045,lift:.04,pace:.36,turn:.4,bob:.14,hk:1.4,mode:'probe'},
 /* a goose, a swan on the land: short legs under a heavy level body, a long neck; it walks on slowly with its bill in the grass, cropping (graze), and looks up now and then */
 goose:{tib:.1,tar:.13,bl:.66,bd:.29,bw:.135,tilt:.1,lean:.16,drop:.02,nbf:.4,nbu:.3,nl:.46,nw:.085,nt:.055,up:[.07,.38],rest:[.02,.17],bow:.3,kink:.05,hl:.1,hd:.07,bk:.075,bkw:.045,bill:'heavy',face:-.12,feed:-1.1,
  fth:.4,tw:.034,toe:.09,lat:.055,lift:.035,pace:.5,turn:.8,bob:.35,hk:3,mode:'graze'},
 swan:{tib:.08,tar:.1,bl:.6,bd:.25,bw:.125,tilt:.08,lean:.14,drop:.02,nbf:.42,nbu:.3,nl:.66,nw:.07,nt:.04,up:[.06,.52],rest:[-.06,.2],bow:.22,kink:.05,hl:.085,hd:.052,bk:.075,bkw:.034,bill:'heavy',face:-.14,feed:-1.1,
  fth:.4,tw:.026,toe:.08,lat:.05,lift:.03,pace:.45,turn:.6,bob:.2,hk:2.4,mode:'graze'},
 ostrich:{tib:.24,tar:.24,kh:.93,kx:.02,bl:.42,bd:.24,bw:.13,tilt:.12,lean:.25,nbf:.42,nbu:.3,nl:.42,nw:.078,nt:.046,up:[.06,.34],rest:[.06,.24],bow:-.4,kink:.06,hl:.068,hd:.05,bk:.052,bkw:.036,bill:'heavy',face:-.1,feed:-1.2,
  fth:.5,tw:.035,thw:3.6,toe:.06,lat:.05,pace:.78,str:1.45,bob:.14,mode:'peck',tail:'plume'},
 secretary:{tib:.25,tar:.27,bl:.42,bd:.215,bw:.1,tilt:.18,lean:.3,nbf:.42,nbu:.28,nl:.215,nw:.088,nt:.064,up:[.07,.19],rest:[.05,.13],bow:-.3,kink:.04,hl:.1,hd:.076,bk:.06,bkw:.044,bill:'hook',face:-.12,feed:-1.2,
  fth:.8,tw:.02,toe:.05,pace:.62,bob:.5,mode:'peck',tail:'long',tln:1.15,head:'raptor',crest:'quill'},
 roadrunner:{tib:.12,tar:.17,kx:.02,bl:.6,bd:.24,bw:.095,tilt:.3,run:.9,lean:.3,nbf:.42,nbu:.25,nl:.18,nw:.135,nt:.1,up:[.09,.14],rest:[.06,.09],bow:-.3,kink:.03,hl:.15,hd:.1,bk:.16,bkw:.042,bc:.3,bill:'heavy',face:-.05,feed:-1,
  fth:.45,tw:.028,toe:.07,lat:.05,lift:.05,pace:.4,str:1.35,turn:.4,bob:.14,hk:1.4,mode:'run',tail:'long',tln:1.35,tup:.75,crest:'shag'}};
/* which frame a kind is built on, by its genus; and what a genus has besides */
const KIND={Anser:'goose',Branta:'goose',Alopochen:'goose',Cygnus:'swan',Ardea:'heron',Egretta:'heron',Grus:'crane',Antigone:'crane',Balearica:'crane',Ciconia:'stork',Leptoptilos:'stork',Anastomus:'stork',Phoenicopterus:'flamingo',Phoeniconaias:'flamingo',
 Threskiornis:'ibis',Plegadis:'ibis',Nipponia:'ibis',Platalea:'ibis',Numenius:'small',Haematopus:'small',Pluvialis:'small',Himantopus:'small',Recurvirostra:'small',Calidris:'small',
 Struthio:'ostrich',Sagittarius:'secretary',Geococcyx:'roadrunner'};
const GEN={Egretta:{bd:.15,bw:.06,nw:.042,nt:.028,bk:.12,bkw:.016,pace:.5},
 Balearica:{bk:.065,bkw:.025,crest:'crown'},
 Leptoptilos:{bk:.28,bkw:.075,bd:.24,tilt:.35,nl:.24,nw:.07,up:[.06,.14],rest:[.06,.08],face:-.7,bald:1},
 Anastomus:{bk:.17},
 Phoeniconaias:{bk:.075},
 Platalea:{bill:'spoon',bc:0,bk:.25,bkw:.024,mode:'sweep'},
 Numenius:{tib:.15,tar:.17,bl:.5,tilt:.1,nl:.16,nw:.115,nt:.07,up:[.13,.085],rest:[.07,.03],hl:.085,hd:.065,bk:.27,bkw:.022,bc:.8,bill:'curve'},
 Haematopus:{bk:.16,bkw:.028,tar:.12,mode:'probe'},
 Pluvialis:{tib:.12,tar:.17,bl:.5,bd:.27,bw:.12,tilt:.3,nl:.085,nw:.15,nt:.12,up:[.045,.085],rest:[.03,.04],hl:.125,hd:.105,bk:.085,bkw:.03,mode:'run'},
 Himantopus:{tib:.22,tar:.33,bl:.48,bd:.2,bk:.13,bkw:.014,nl:.17,nw:.08,up:[.07,.15],tw:.012},
 Recurvirostra:{tib:.17,tar:.24,bl:.48,bd:.2,bk:.17,bkw:.016,bc:-.6,bill:'curve',nl:.2,nw:.08,up:[.07,.17],mode:'sweep'},
 Calidris:{tib:.1,tar:.14,str:1.25,tilt:.06,nl:.1,nw:.12,nt:.09,up:[.09,.07],rest:[.05,.03],hl:.1,hd:.075,bk:.17,bkw:.022,bc:.4,bill:'curve'}};
function build(d){const g=d.latin.split(' ')[0],kind=KIND[g]||'heron',B={...BASE,...BUILD[kind],...(GEN[g]||{}),kind,genus:g};
 B.pl=plumage(d,B,false);B.plf=d.fem?plumage(d,B,true):null;
 /* where the bill comes down when it feeds on level ground, and how far that is from where it stands */
 const ps=new Float64Array(20);solve(ps,B,1,0,1,0,0,0,0);B.mr=ps[14];
 return B}
/* THE PLUMAGE of a kind, from nature.js: col, and col2 where the kind has it (two: neck, head, wing, flight: the long feathers, back, belly, bustle, tail, thigh); bill, face (bare skin), crown,
   plume (a crest), prim (the long feathers of the wing), feet, tip (of a spoonbill's bill, of a roadrunner's tail); stripe (white, from behind a crane's eye down its dark neck); and what shows
   from near by: streak (dark, down the breast), fleck (dark middles of the feathers of the back), spangle (pale or golden edges there), patch (on the belly: a dunlin's), brow (over the eye).
   fem, fem2: a hen that is unlike the cock (an ostrich). Every plumage has every colour, null where the kind has none: one make-up for all */
function plumage(d,B,fem){const two=' '+(d.two||'')+' ',has=w=>two.includes(' '+w+' '),ost=B.kind==='ostrich',c1=fem?d.fem:d.col,c2=fem?d.fem2||mul(d.fem,.8):d.col2||mul(d.col,.8),
  skin=ost&&d.face?(fem?mix3(d.face,[.42,.38,.35],.6):d.face):null,nk2=has('neck')||has('head')||!!d.neckc,wing=has('wing')?c2:mul(c1,.92),belly=d.bellyc||(has('belly')?c2:c1),leg=fem&&ost?mix3(d.legc,[.42,.38,.35],.6):d.legc||[.2,.18,.15];
 return{c1,c2,neck:skin||d.neckc||(nk2?c2:c1),head:skin||d.neckc||(nk2?c2:c1),cheek:d.cheek||null,nk2,wing,wing2:has('wing')?c2:wing,belly,back:has('back')?c2:c1,tail:has('tail')?c2:has('flight')?c2:wing,bust:has('bustle')?c2:mul(c1,.82),
  thigh:ost?leg:has('thigh')?c2:belly,flight:has('flight'),prim:d.prim||(has('flight')?c2:has('wing')?mul(c2,.85):mul(wing,.7)),breast:has('neck')&&B.kind==='heron'?c2:belly,leg,feet:d.feet||leg,
  bill:d.bill||mul(leg,.9),face:d.face||null,crown:d.crown||null,plume:d.plume||null,tip:d.tip||null,stripe:d.stripe||null,streak:d.streak||null,fleck:d.fleck||null,spangle:d.spangle||null,
  patch:d.patch||null,brow:d.brow||null}}
const frame=d=>d._w||(d._w=build(d));
export const wadeFrame=frame;

/* THE POSE, from how far the head is down (g), how alert it is (al), and where the bill should come down (tu: how high, from the feet).
   Out in ps, along the bird and up, in shares of its size: 0,1 the knee; 2,3 the middle of the body; 4 its slope; 5,6 the base of the
   neck; 7,8 the back of the head; 9 which way the head points; 10,11 the middle of the neck; 12,13 nothing; 14,15 the tip of the bill */
function solve(ps,B,T,g,al,tu,bob,feedOk,go,ol=0){const lv=B.run*go;
 const tau=B.tilt*(1-lv)-B.lean*g,ce=Math.cos(tau),se=Math.sin(tau),kf=B.kx*B.bl,ku=(B.tib+B.tar)*B.kh-B.drop*g;
 const kx=B.kx*B.bl,ky=-B.bd*.42,Cf=kf-(kx*ce-ky*se),Cu=ku-(kx*se+ky*ce);
 const nx=B.nbf*B.bl,ny=B.nbu*B.bd,Bf=Cf+nx*ce-ny*se,Bu=Cu+nx*se+ny*ce;
 /* the head looks about, or rests on the shoulders */
 let Pf=Bf+lerp(B.rest[0],B.up[0],al)+bob,Pu=Bu+lerp(B.rest[1],B.up[1],al),ph=lerp(B.face-.15,B.face,al);
 /* a roadrunner that runs stretches its neck forward, low */
 if(lv>0){Pf+=lv*(B.up[0]*.9+B.nl*.25);Pu-=lv*B.up[1]*.55}
 /* to feed: the bill points down to where it comes down, and the neck reaches as far as it goes without being stretched */
 if(g>0){const fp=B.feed,L=B.hl+B.bk*(B.bill==='bent'?.8:1),qu=tu-Math.sin(fp)*L,du=qu-Bu,rc=B.nl*.86,df=Math.sqrt(Math.max(rc*rc-du*du,(rc*.25)**2)),qf=Bf+df;
  const k=g*g*(3-2*g);Pf=lerp(Pf,qf,k);Pu=lerp(Pu,Math.max(qu,Bu-rc*.97),k);ph=lerp(ph,fp,k)}
 /* asleep on one leg: the neck is laid back in a loop over the shoulders, the head on the back, the bill in the feathers */
 if(ol>0){const k=ol*ol*(3-2*ol);Pf=lerp(Pf,Cf-.02*B.bl,k);Pu=lerp(Pu,Cu+B.bd*.62,k);ph=lerp(ph,2.95,k)}
 /* the neck is shorter than its length: the middle of it is folded out to the side bow says */
 const cx=Pf-Bf,cy=Pu-Bu,c=Math.hypot(cx,cy)||1e-6,off=Math.sqrt(Math.max(0,B.nl*B.nl*.25-c*c*.25))*lerp(B.bow,-.62,ol);
 ps[0]=kf;ps[1]=ku;ps[2]=Cf;ps[3]=Cu;ps[4]=tau;ps[5]=Bf;ps[6]=Bu;ps[7]=Pf;ps[8]=Pu;ps[9]=ph;ps[10]=(Bf+Pf)*.5-cy/c*off;ps[11]=(Bu+Pu)*.5+cx/c*off;
 const L=B.hl+B.bk;ps[14]=Pf+Math.cos(ph)*L;ps[15]=Pu+Math.sin(ph)*L}

/* fold a leg from the knee (kf, ku) to the foot (ff, fu), the heel bending backward: the heel comes out in HF, HU */
let HF=0,HU=0;
function heel(kf,ku,ff,fu,a,b){const dx=ff-kf,dy=fu-ku,d=Math.hypot(dx,dy)||1e-6,dd=Math.min(d,(a+b)*.999),ca=clamp((a*a+dd*dd-b*b)/(2*a*dd),-1,1),sa=Math.sqrt(1-ca*ca),ux=dx/d,uy=dy/d;
 HF=kf+a*(ca*ux+sa*uy);HU=ku+a*(ca*uy-sa*ux)}

/* THE WALK. Feet are kept in the world, nine numbers each, as the four-legged animals keep theirs (beasts.js): where it is (x, z, y), where
   it was lifted (x, z, y), how far into its swing it is (1: it stands), which of its turns it has had, and how high the ground is where it
   comes down. The two legs take turns by a clock that runs with the ground covered */
const ORD=[0,.5];let FXh=0,FZh=0;
function home(a,T,B,i){const s=(i?1:-1)*B.lat*T,f=B.kx*B.bl*T*.5,c=Math.cos(a.h),n=Math.sin(a.h);FXh=a.x+c*f-n*s;FZh=a.z+n*f+c*s}
let G1=true;
function stand(a,d,T,B){const ft=a.ft=new Float32Array(18);a.cl=rnd()*4;a.v=a.v1=0;a.w=0;a.lk=0;a.cr=0;a.al=1;a.al1=1;a.g1=a.g=0;a.gt=0;a.k=0;a.ps=new Float64Array(20);a.tu=0;a.ol=a.ol1=0;a.one=0;let sy=0;
 /* of a flock of flamingos some are asleep already */
 if(B.kind==='flamingo'&&G1&&hh(a.sd,77)<.4){a.gz=0;a.al=a.al1=a.alr=0;a.one=a.ol=a.ol1=1;a.t=15+60*hh(a.sd,78)}
 const sg=(hh(a.sd,70)-.5)*.36*(B.tib+B.tar)*T;for(let i=0;i<2;i++){const o=i*9,k=(i?sg:-sg)+(hh(a.sd,i+71)-.5)*.3*B.lat*T;home(a,T,B,i);FXh+=Math.cos(a.h)*k;FZh+=Math.sin(a.h)*k;ft[o]=FXh;ft[o+1]=FZh;ft[o+2]=H(FXh,FZh);ft[o+6]=1;ft[o+7]=Math.floor(a.cl-ORD[i]);sy+=ft[o+2]}
 a.by=a.y=sy/2;a.mx=a.x;a.mz=a.z}
function step(a,T,B,dt,vn,Lc){const ft=a.ft,c=Math.cos(a.h),n=Math.sin(a.h),Tsw=.42*Lc/vn,k=Math.min(1,a.v/vn),A=(Lc*(.55+.45*k)-a.v*Tsw)*.5*smooth(0,.3,k);let sy=0;
 for(let i=0;i<2;i++){const o=i*9;home(a,T,B,i);let s=ft[o+6];
  if(s>=1){const due=Math.floor(a.cl-ORD[i]);
   /* its turn has come, or the body has gone too far from it; never both feet off the ground at once */
   if((due>ft[o+7]||Math.hypot(ft[o]-FXh,ft[o+1]-FZh)>.5*Lc)&&ft[(1-i)*9+6]>=1){ft[o+7]=due;ft[o+3]=ft[o];ft[o+4]=ft[o+1];ft[o+5]=ft[o+2];s=0;const ld=A+a.v*Tsw;ft[o+8]=H(FXh+c*ld,FZh+n*ld)}
   else if(due>ft[o+7]+1)ft[o+7]=due-1}
  if(s<1){s=Math.min(1,s+dt/Tsw);const ld=A+a.v*Tsw*(1-s),e=s*s*(3-2*s);
   ft[o]=ft[o+3]+(FXh+c*ld-ft[o+3])*e;ft[o+1]=ft[o+4]+(FZh+n*ld-ft[o+4])*e;ft[o+2]=ft[o+5]+(ft[o+8]-ft[o+5])*e;ft[o+6]=s}
  sy+=ft[o+2]}
 /* the body stands as high as its feet */
 a.by+=(sy/2-a.by)*Math.min(1,dt*3);a.y=a.by}

/* WHAT IT DOES: it stands and looks about, or rests; it feeds, as its kind does: a heron stands still over the water with its neck drawn
   forward and now and then strikes; a crane or a stork pecks, an ibis or a small wader probes, a flamingo or a spoonbill sweeps
   its bill through the water; between, it walks on a few steps. Then it stalks to another place on its group's ground. It starts and stops
   slowly, and turns no faster than it walks. fits(d, x, z) says whether its kind may stand there. In snow (food) a bird that feeds on the
   land feeds only where the ground is bare: food (fauna.js) holds those stretches */
export function wade(G,a,d,dt,fits,food,time){const T=d.size*a.s,B=frame(d);if(!a.ft){G1=!G.show;stand(a,d,T,B)}
 const vn=B.pace*Math.sqrt(T),Lc=(B.tib+B.tar)*T*B.str,land=d.hab!=='shallows',snow=!!(food&&food.on&&land);let want=0;a.t-=dt;
 if(a.st){const ex=a.tx-a.x,ez=a.tz-a.z,dd=Math.hypot(ex,ez);
  if(dd<.15*T||a.t<-60){if(a.st===1){a.gz=d.nograze?0:rnd()<.8?1:0;a.cr=a.gz?1+(rnd()*5|0):0;a.t=a.gz?3+rnd()*8:8+rnd()*30;a.al=a.gz||rnd()<.6?1:0;
    /* a flamingo that has fed enough sleeps where it stands, on one leg */
    if(B.kind==='flamingo'&&rnd()<.35){a.gz=0;a.cr=0;a.al=0;a.one=1;a.t=35+rnd()*70}}else a.t=a.cr>0?3+rnd()*7:6+rnd()*20;a.st=0;if(snow)a.fd=1}
  else{let dh=Math.atan2(ez,ex)-a.h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));
   a.w+=(clamp(dh*1.2,-B.turn,B.turn)-a.w)*Math.min(1,dt*2);
   want=vn*(a.st===2?(B.mode==='run'?1.2:.5):1)*smooth(.25,.9,Math.cos(dh))*Math.min(1,.2+dd/(1.2*T));
   if((a.lk-=dt)<=0){a.lk=.4;const q=a.v*1.8+.3*T;if(!fits(d,a.x+Math.cos(a.h)*q,a.z+Math.sin(a.h)*q)){a.st=0;a.t=3+rnd()*6;want=0;if(snow)a.fd=1}}}}
 else if(a.t<=0){
  /* in snow it lifts its head before it moves on, so that its bill never leaves the bare ground while it is down */
  if(snow&&a.g>.15){a.gz=0;a.t=.3}
  else if(a.ol>.03){a.one=0;a.al=1;a.t=.3}   /* awake: the head up and the foot down before it walks */
  else{a.t=3;if(snow)food.done(a);
   const m=B.mr*T;
   if(a.cr>0){a.cr--;const an=a.h+(rnd()-.5)*1.4,rr=(.4+rnd()*.8)*T,x=a.x+Math.cos(an)*rr,z=a.z+Math.sin(an)*rr;
    let ok=fits(d,x,z);if(ok&&snow&&food.snow(x+Math.cos(an)*m,z+Math.sin(an)*m)>=.3&&!food.at(G,a,x+Math.cos(an)*m,z+Math.sin(an)*m))ok=false;
    if(ok){a.tx=x;a.tz=z;a.st=2;a.t=0}}
   else{const pb=snow&&rnd()<.85?food.bare(G):null,rb=pb?Math.max(0,pb.r*.7-m-.3*T):0;
    for(let k=0;k<6;k++){const an=rnd()*TAU,rr=Math.sqrt(rnd())*(pb?rb:G.rad),x=(pb?pb.x:G.x)+Math.cos(an)*rr,z=(pb?pb.z:G.z)+Math.sin(an)*rr,keep=T*(B.mode==='stalk'?3:1.3);let ok=fits(d,x,z);
     /* not where another of its group stands or is going */
     if(ok)for(const b of G.list)if(b!==a&&(Math.hypot(b.x-x,b.z-z)<keep||(b.st&&Math.hypot(b.tx-x,b.tz-z)<keep))){ok=false;break}
     if(ok){a.tx=x;a.tz=z;a.st=1;a.t=0;break}}}}}
 if(!a.st)a.w-=a.w*Math.min(1,dt*2.5);
 a.h+=a.w*dt;a.v1+=(want-a.v1)*Math.min(1,dt*2);a.v+=(a.v1-a.v)*Math.min(1,dt*2);
 const ds=a.v*dt;a.x+=Math.cos(a.h)*ds;a.z+=Math.sin(a.h)*ds;
 a.cl+=(ds+Math.abs(a.w)*dt*.25*T)/(Lc*(.55+.45*Math.min(1,a.v/vn)));
 a.walk+=((a.st===1?1:0)-a.walk)*Math.min(1,dt*1.2);
 /* in snow it looks at the ground under its bill once it has come to a stand: it feeds only at bare ground that is open */
 if(a.fd&&a.st===0&&a.v<.03*T&&Math.abs(a.w)<.03){a.fd=0;food.done(a);a.snw=0;
  if(a.gz){const mx=a.x+Math.cos(a.h)*B.mr*T,mz=a.z+Math.sin(a.h)*B.mr*T;if(food.snow(mx,mz)>=.3){a.snw=1;const p=food.at(G,a,mx,mz);if(p&&p.bare){food.use(a,p);a.cr=Math.min(a.cr,2)}else{a.gz=0;a.cr=0}}}}
 /* how far the head is down: by the way its kind feeds */
 const feeding=a.gz&&!d.nograze&&a.st!==1&&(!snow||a.st===0&&!a.fd&&(!a.snw||a.pat&&a.pat.o>=.7));let gt=0;
 if(feeding){const m=B.mode;a.k-=dt;
  /* a heron watches the water for a long while and then reaches down; a crane pecks with its head down and looks up now and then; a plover
     runs a little way with its head up, stops and pecks; an ibis probes, a flamingo sweeps */
  const turn=(t0,t1)=>{if(a.k<=0){a.rch=!a.rch;a.k=a.rch?t0[0]+rnd()*t0[1]:t1[0]+rnd()*t1[1]}return a.rch};
  if(m==='stalk')gt=a.st?.3:turn([1.2,.8],[5,12])?1:.42;
  else if(m==='peck')gt=a.st?(snow?0:.6):turn([4,6],[1.6,.5])?1:.25;
  else if(m==='graze')gt=a.st?.96:turn([8,12],[1.8,2.4])?1:.02;
  else if(m==='run')gt=a.st?0:turn([1.4,.4],[2,3])?1:.05;
  else if(m==='probe')gt=a.st?.85:.88+.12*Math.sin(time*B.pr+a.ph*5);
  else gt=1}
 if(snow&&a.st)gt=0;
 /* the head goes down and up as fast as its kind's does; a heron's strike is the fastest thing it does */
 const kg=Math.min(1,dt*(B.mode==='stalk'&&gt>.9?B.hk*2.2:B.hk));a.g1+=(gt-a.g1)*kg;a.g+=(a.g1-a.g)*kg;
 {const k=Math.min(1,dt*1.5);a.ol1+=((a.one&&!a.st?1:0)-a.ol1)*k;a.ol+=(a.ol1-a.ol)*k;if(a.ol<.002&&!a.one)a.ol=0}
 const ka=Math.min(1,dt*.6);a.al1+=((a.al||a.st||feeding?1:0)-a.al1)*ka;a.alr=(a.alr===undefined?1:a.alr)+(a.al1-(a.alr===undefined?1:a.alr))*ka;
 step(a,T,B,dt,vn,Lc);
 /* the pose: the head keeps still in the air while the body walks on, for the first four tenths of a step, and is then thrust forward to where it belongs (bob); where the bill comes down: the water, or the ground */
 const u=(a.cl*2)%1,q=clamp((u-.4)/.6,0,1),bob=B.bob*Lc*.5*(q*q*q*(q*(q*6-15)+10)-u+.3)*Math.min(1,a.v/vn)*(1-a.g)/T;
 const sh=Math.max(H(a.mx,a.mz),SEA)-a.by-(H(a.mx,a.mz)<SEA?.012*T:0);a.tu+=(sh/T-a.tu)*Math.min(1,dt*2);
 a.go=smooth(.15,.8,a.v/vn);solve(a.ps,B,1,a.g,a.alr,a.tu,bob,1,a.go,a.ol);const mf=a.ps[14]*T;a.mx=a.x+Math.cos(a.h)*mf;a.mz=a.z+Math.sin(a.h)*mf}

/* THE PAINT. A stroke through three points, each given along the bird, up, and to its right, in metres from where it stands;
   lift brings it toward the eye by that share of the bird's size, so that what lies on the body is painted over it */
let LY=null,OP=1,BT=0,SD=0,ID=0,OX=0,OY=0,OZ=0,FX=1,FZ=0,EX=0,EY=0,EZ=0;
function K(f0,u0,s0,f1,u1,s1,f2,u2,s2,w,c1,c2,shape,dry,lift,op){const ex=EX*lift,ey=EY*lift,ez=EZ*lift;
 return put(LY,OX+FX*f0-FZ*s0+ex,OY+u0+ey,OZ+FZ*f0+FX*s0+ez,OX+FX*f1-FZ*s1+ex,OY+u1+ey,OZ+FZ*f1+FX*s1+ez,OX+FX*f2-FZ*s2+ex,OY+u2+ey,OZ+FZ*f2+FX*s2+ez,
  w,c1,c2,shape,BT,dry,OP*op,(SD+(ID++)*.0731)%1)}
/* a stroke that lies flat against the bird, not turned to the eye: a folded wing on its side (sg: which side), seen from the front only
   by its edge; up and out say how far its face looks up and out */
const NV=[0,0,0];function flat(i,sg,out,up){NV[0]=-FZ*sg*out;NV[1]=up;NV[2]=FX*sg*out;const l=Math.hypot(NV[0],NV[1],NV[2]);NV[0]/=l;NV[1]/=l;NV[2]/=l;lie(LY,i,NV)}
const LK=new Float64Array(6),LH=new Float64Array(6),LF=new Float64Array(6),LQ=new Float64Array(2),TOE2=[0,.3],TOE3=[-.5,0,.5];

export function wader(Ly,op,bt,a,d,time){const T=d.size*a.s,B=frame(d),ps=a.ps,P=a.male||B.plf===null?B.pl:B.plf,go=a.go||0;
 LY=Ly;OP=op;BT=bt;SD=a.sd;FX=Math.cos(a.h);FZ=Math.sin(a.h);OX=a.x;OY=a.by;OZ=a.z;
 const vx=cam.x-a.x,vy=cam.y-a.by-T*.6,vz=cam.z-a.z,dist=Math.hypot(vx,vy,vz)||1;EX=vx/dist*T;EY=vy/dist*T;EZ=vz/dist*T;
 /* how large it stands on the picture: nb the masses, n1 what shows from some 16 px of bird, n2 from 40 px */
 const ks=T/dist*.4663/Math.tan(cam.fov*PI/360),nb=smooth(.008,.013,ks),n1=smooth(.02,.036,ks),n2=smooth(.05,.09,ks),far=nb<=0;
 const side=-FZ*vx+FX*vz<0?-1:1;   /* which side is turned to the eye: 1 its right */
 /* how far the eye is before it or behind it (0: beside it). What lies along the bird is a sliver then: its head is painted across */
 const frn=smooth(.7,.94,Math.abs(FX*vx+FZ*vz)/(Math.hypot(vx,vz)||1));
 /* THE LIGHT, as on the four-legged animals: the side turned to the eye is in the sun or in the shade, the far wing darker, the belly in shade */
 const y=a.by,sv=a.sv,Lm=lit(ONE,[SUNH[0]*.35,.75,SUNH[2]*.35],sv,y+T,.86),Lu=lit(ONE,[-SUNH[0]*.4,.1,-SUNH[2]*.4],sv*.3,y);
 const sun=.5+.5*side*(-FZ*SUNH[0]+FX*SUNH[2]),kn=lerp(.76,1.04,sun),kf=.66;
 const C=(al,k)=>cap([al[0]*Lm[0]*k,al[1]*Lm[1]*k,al[2]*Lm[2]*k]),Un=(al,k)=>[al[0]*Lu[0]*k,al[1]*Lu[1]*k,al[2]*Lu[2]*k];
 /* THE PLUMAGE (plumage, above) */
 const c1=P.c1,neckA=P.neck,headA=P.head,wingA=P.wing,bellyA=P.belly,legA=P.leg;
 const cb1=C(P.back,kn),cb2=C(bellyA,kn),cwn=C(wingA,kn),cwf=C(wingA,kf),cn1=C(neckA,kn),ch1=C(headA,kn),cl=C(legA,kn*.92),clf=C(legA,kf),cun=mix3(C(bellyA,kn*.62),Un(bellyA,.9),.25),
  cbill=C(P.bill,kn),cdk=C(mul(headA,.18),kn);
 /* THE POSE, from wade: the knee, the body, the neck, the head */
 const S=T,kf0=ps[0]*S,ku0=ps[1]*S,Cf=ps[2]*S,Cu=ps[3]*S,tau=ps[4],ce=Math.cos(tau),se=Math.sin(tau),Bf=ps[5]*S,Bu=ps[6]*S,Pf=ps[7]*S,Pu=ps[8]*S,ph=ps[9],Mf=ps[10]*S,Mu=ps[11]*S;
 const bl=B.bl*S,bd=B.bd*S,bw=B.bw*S,X=(x,yy)=>Cf+(x*ce-yy*se)*bl,Y=(x,yy)=>Cu+(x*se+yy*ce)*bl;   /* a place on the body: along it and up, in shares of its length */
 const r=bd/bl,hf=Math.cos(ph),hu=Math.sin(ph),HL=B.hl*S,HD=B.hd*S,ol=a.ol||0,BK=B.bk*S*(1-.75*ol);
 /* sweeping, the head goes from side to side */
 const sw=B.mode==='sweep'?Math.sin(time*.7+a.ph*3)*.06*S*a.g:0;
 /* THE LEGS: from the knee down to the heel and the foot. The knee goes a little way with the foot, forward and back: the thigh that swings it is hidden in the feathers */
 const ft=a.ft,kr=(B.tib+B.tar)*S*.12;
 for(let i=0;i<2;i++){const o=i*9,dxw=ft[o]-a.x,dzw=ft[o+1]-a.z,s=ft[o+6],q=s<1?Math.sin(PI*s):i===(a.sd<.5?0:1)?ol:0,up1=s<1?0:ol*(i===(a.sd<.5?0:1)?1:0),f=lerp(dxw*FX+dzw*FZ,kf0+.02*S,up1),u=lerp(ft[o+2]-a.by+B.lift*S*q*(1-up1),ku0-.15*S,up1),fs=-dxw*FZ+dzw*FX,kq=kf0+clamp((f-kf0)*.25,-kr,kr);
  heel(kq,ku0,f,u,B.tib*S,B.tar*S);LK[i*3]=kq;LK[i*3+1]=ku0;LK[i*3+2]=(i?1:-1)*B.lat*S*.7;LH[i*3]=HF;LH[i*3+1]=HU;LH[i*3+2]=lerp(LK[i*3+2],fs,.5);LF[i*3]=f;LF[i*3+1]=u;LF[i*3+2]=fs;LQ[i]=q}
 for(let i=0;i<2;i++){const nearS=(i?1:-1)===side,c=nearS?cl:clf,b=i*3;ID=40+i*8;
  if(far){K(LK[b],LK[b+1],LK[b+2],LH[b],LH[b+1],LH[b+2],LF[b],LF[b+1],LF[b+2],B.tw*S*1.2,c,c,1,.3,0,1);continue}
  const k0f=LK[b],k0u=LK[b+1],hx=LH[b]-k0f,hy=LH[b+1]-k0u;
  /* the feathered top of the leg (an ostrich's bare thigh), then the bare bone to the heel, and the shank to the foot */
  flat(K(k0f+(Cf-k0f)*.3,k0u+(Cu-k0u)*.3,LK[b+2]*.8,k0f+hx*B.fth*.4,k0u+hy*B.fth*.4,LK[b+2],k0f+hx*B.fth,k0u+hy*B.fth,lerp(LK[b+2],LH[b+2],B.fth),B.tw*S*B.thw,nearS?C(P.thigh,kn):C(P.thigh,kf),c,2,.3,0,nb),i?1:-1,1,0);
  K(k0f+hx*B.fth*.7,k0u+hy*B.fth*.7,lerp(LK[b+2],LH[b+2],B.fth*.7),k0f+hx*.8,k0u+hy*.8,lerp(LK[b+2],LH[b+2],.8),LH[b],LH[b+1],LH[b+2],B.tw*S*1.15,c,c,0,.3,0,1);
  K(LH[b],LH[b+1],LH[b+2],(LH[b]+LF[b])*.5,(LH[b+1]+LF[b+1])*.5,(LH[b+2]+LF[b+2])*.5,LF[b],LF[b+1],LF[b+2],B.tw*S*.9,c,c,0,.3,0,1);
  /* near by: the heel, and the toes, spread on the ground, or hanging as the foot is carried */
  if(n1>0){K(LH[b]-B.tw*S*.4,LH[b+1],LH[b+2],LH[b],LH[b+1]-B.tw*S*.2,LH[b+2],LH[b]+B.tw*S*.4,LH[b+1],LH[b+2],B.tw*S*1.6,c,c,3,.3,.01,n1);
   if(ft[i*9+2]>SEA-.03){const q=LQ[i],tl=B.toe*S*(1-.45*q),ff=LF[b],fu=LF[b+1]+B.tw*S*.2,fsd=LF[b+2],dn=q*tl*.6,ct=C(P.feet,nearS?kn*.92:kf);
    const toes=B.kind==='ostrich'?TOE2:TOE3;for(const an of toes)K(ff,fu,fsd,ff+Math.cos(an)*tl*.5,fu-dn*.5,fsd+Math.sin(an)*tl*.5,ff+Math.cos(an)*tl,fu-dn,fsd+Math.sin(an)*tl,B.tw*S*.8,ct,ct,1,.3,0,n1);
    if(B.kind!=='ostrich')K(ff,fu,fsd,ff-tl*.18,fu-dn*.3,fsd,ff-tl*.35,fu-dn*.5,fsd,B.tw*S*.7,ct,ct,1,.3,0,n1)}}}
 /* THE BODY: an egg from the tail to the breast, and the breast across it, so that it has a front as well as a side */
 ID=0;K(X(-.5,0),Y(-.5,0),0,X(-.02,r*.06),Y(-.02,r*.06),0,X(.46,r*.05),Y(.46,r*.05),0,bd*1.02,cb1,cb2,2,.25,0,1);
 if(far){ID=10;K(Bf,Bu,0,Mf,Mu,0,Pf,Pu,sw,B.nw*S*1.1,cn1,cn1,1,.3,0,1);ID=12;K(Pf-hf*HL*.2,Pu-hu*HL*.2,sw,Pf+hf*HL*.5,Pu+hu*HL*.5,sw,Pf+hf*(HL+BK),Pu+hu*(HL+BK),sw,HD,ch1,cbill,1,.3,0,1);return}
 ID=1;K(Bf,Bu,0,X(.36,-r*.12),Y(.36,-r*.12),0,X(.22,-r*.42),Y(.22,-r*.42),0,bl*.3,C(P.breast,kn),cb2,2,.3,.01,nb);
 ID=2;K(X(-.34,-r*.36),Y(-.34,-r*.36),0,X(0,-r*.44),Y(0,-r*.44),0,X(.3,-r*.36),Y(.3,-r*.36),0,bd*.42,cun,cun,2,.45,.015,nb);
 /* a dark patch on the belly (a dunlin's in summer) */
 if(P.patch){const cp=C(P.patch,kn*.9);ID=58;K(X(-.2,-r*.2),Y(-.2,-r*.2),side*bw*.3,X(.02,-r*.36),Y(.02,-r*.36),side*bw*.35,X(.25,-r*.24),Y(.25,-r*.24),side*bw*.3,bd*.46,cp,cp,2,.35,.017,nb)}
 /* the folded wings, on each side, from the shoulder to the tips over the tail; the long feathers at their end */
 for(let sg=-1;sg<=1;sg+=2){const nearS=sg===side,ss=sg*bw*.7;ID=3+(sg+1);
  flat(K(X(.32,r*.12),Y(.32,r*.12),ss,X(-.12,r*.2),Y(-.12,r*.2),ss*1.1,X(-.66,r*-.02),Y(-.66,r*-.02),ss*.5,bd*.56,nearS?cwn:cwf,nearS?mul(cwn,1.06):cwf,2,.3,nearS?.02:0,nb),sg,.6,.8);
  {const fl=P.flight,f0=fl?.12:-.1;flat(K(X(f0,r*.1),Y(f0,r*.1),ss*1.05,X((f0-.72)*.5,r*.08),Y((f0-.72)*.5,r*.08),ss,X(-.72,r*-.06),Y(-.72,r*-.06),ss*.5,bd*(fl?.4:.26),C(P.prim,nearS?kn:kf),C(P.prim,(nearS?kn:kf)*.9),1,.3,nearS?.03:.005,fl?nb:n1),sg,.6,.8)}}
 /* the line of the back, in the light from above */
 ID=6;K(X(-.4,r*.4),Y(-.4,r*.4),0,X(-.05,r*.47),Y(-.05,r*.47),0,X(.3,r*.38),Y(.3,r*.38),0,bd*.24,C(mix3(P.back,wingA,.5),Math.min(kn*1.14,1.15)),cwn,2,.3,.012,nb);
 /* NEAR BY, on the plumage of the side turned to the eye: the dark middles and the pale or golden edges of the feathers of the back and the folded wing, in rows; streaks down the breast */
 if(n1>0&&(P.fleck!==null||P.spangle!==null)){const cf=P.fleck!==null?C(P.fleck,kn):null,cs=P.spangle!==null?C(P.spangle,kn*1.05):null,ss=side*bw*.72;ID=60;
  for(let k=0;k<9;k++){const row=k%3,x=.24-(k/3|0)*.24-row*.07+(hh(a.sd,80+k)-.5)*.05,yy=r*(.3-row*.14),col=k%2&&cs!==null?cs:cf!==null?cf:cs;
   K(X(x,yy),Y(x,yy),ss,X(x-.045,yy-r*.02),Y(x-.045,yy-r*.02),ss,X(x-.09,yy-r*.06),Y(x-.09,yy-r*.06),ss,bd*.11,col,col,1,.35,.034,n1)}}
 if(n1>0&&P.streak!==null){const cs=C(P.streak,kn);ID=70;
  for(let k=0;k<6;k++){const t=(k+.5)/6,x=lerp(.4,.2,t)+(hh(a.sd,90+k)-.5)*.04,yy=r*lerp(.28,-.34,t),s2=side*bw*(k%2?.5:.22);
   K(X(x,yy),Y(x,yy),s2,X(x-.012,yy-r*.07),Y(x-.012,yy-r*.07),s2,X(x-.03,yy-r*.14),Y(x-.03,yy-r*.14),s2,bd*.06,cs,cs,1,.35,.03,n1)}}
 /* THE TAIL: short; a crane's bustle of long feathers that droops over it; an ostrich's plumes; a long tail held out, or cocked up when the bird stands (a roadrunner's) */
 ID=7;{const tc=C(P.tail,kn);
  if(B.tail==='bustle'){const bc=C(P.bust,kn);K(X(-.15,r*.3),Y(-.15,r*.3),0,X(-.62,r*.32),Y(-.62,r*.32),0,X(-.74,-r*.5),Y(-.74,-r*.5),0,bd*.55,bc,mul(bc,.85),2,.3,.03,nb);
   K(X(-.3,r*.2),Y(-.3,r*.2),side*bw*.3,X(-.66,r*.1),Y(-.66,r*.1),side*bw*.4,X(-.7,-r*.75),Y(-.7,-r*.75),side*bw*.3,bd*.3,mul(bc,.8),mul(bc,.7),1,.35,.04,n1)}
  else if(B.tail==='plume'){K(X(-.4,r*.2),Y(-.4,r*.2),0,X(-.62,r*.3),Y(-.62,r*.3),0,X(-.72,r*.05),Y(-.72,r*.05),0,bd*.7,tc,mul(tc,1.08),3,.35,.02,nb);
   for(let sg=-1;sg<=1;sg+=2)K(X(.1,r*.1),Y(.1,r*.1),sg*bw*1.05,X(-.3,r*.2),Y(-.3,r*.2),sg*bw*1.1,X(-.55,-r*.05),Y(-.55,-r*.05),sg*bw*.9,bd*.55,C(P.wing2,sg===side?kn:kf),C(P.wing2,sg===side?kn:kf),2,.4,sg===side?.03:0,nb)}
  else if(B.tail==='long'){const ta=B.tup*(1-go)+.04,L=B.tln,ca=Math.cos(ta),sa=Math.sin(ta),x0=-.4,y0=r*.1,cock=B.tup>0;
   K(X(x0,y0),Y(x0,y0),0,X(x0-L*.5*ca,y0+L*.5*sa),Y(x0-L*.5*ca,y0+L*.5*sa),0,X(x0-L*ca,y0+L*sa),Y(x0-L*ca,y0+L*sa),0,bd*(cock?.34:.4),tc,mul(tc,.85),cock?0:1,.35,0,nb);
   if(P.tip!==null&&n1>0){const ct=C(P.tip,kn);K(X(x0-L*.84*ca,y0+L*.84*sa),Y(x0-L*.84*ca,y0+L*.84*sa),side*bw*.2,X(x0-L*.92*ca,y0+L*.92*sa),Y(x0-L*.92*ca,y0+L*.92*sa),side*bw*.2,X(x0-L*1.01*ca,y0+L*1.01*sa),Y(x0-L*1.01*ca,y0+L*1.01*sa),side*bw*.2,bd*.2,ct,ct,2,.35,.02,n1)}}
  else K(X(-.4,r*.05),Y(-.4,r*.05),0,X(-.55,-r*.02),Y(-.55,-r*.02),0,X(-.68,-r*.1),Y(-.68,-r*.1),0,bd*.36,tc,tc,1,.35,0,nb)}
 /* THE NECK: thick where it leaves the body; in one curve, or in two parts that each bend a little (an S) and overlap */
 {const k=B.kink,nw=B.nw*S,nt=B.nt*S,cn2=P.nk2?C(neckA,kn*1.04):cn1,cr=B.bald?C(P.face||c1,kn):cn2,ct=B.bald?C(P.face||c1,kn):ch1,cnb=P.stripe!==null?C(c1,kn):cn1;ID=10;
  K(X(.3,r*.05),Y(.3,r*.05),0,Bf+(Mf-Bf)*.15,Bu+(Mu-Bu)*.15,0,Bf+(Mf-Bf)*.45,Bu+(Mu-Bu)*.45,sw*.1,nw*1.35,B.bald?C(c1,kn):cnb,cnb,2,.25,.004,1);
  if(P.stripe!==null){
   /* a crane's neck: the grey of the body below, dark above, and from behind the eye a white stripe down the back of it. Places on its curve: q from the body to the head */
   const cf=2*Mf-.5*(Bf+Pf),cu=2*Mu-.5*(Bu+Pu),nf=q=>(1-q)*(1-q)*Bf+2*q*(1-q)*cf+q*q*Pf,nu=q=>(1-q)*(1-q)*Bu+2*q*(1-q)*cu+q*q*Pu,cs=C(P.stripe,kn),bk=-nt*.34;
   K(Bf,Bu,0,nf(.27),nu(.27),sw*.1,nf(.55),nu(.55),sw*.3,nw*.9,cnb,cnb,0,.15,.006,1);
   K(nf(.4),nu(.4),sw*.2,nf(.7),nu(.7),sw*.6,Pf,Pu,sw,(nw+nt)*.46,cn1,cr,0,.15,.008,1);
   ID=16;K(nf(.98)+bk,nu(.98)+nt*.1,sw+side*nt*.2,nf(.74)+bk,nu(.74),sw*.7+side*nt*.2,nf(.48)+bk*.6,nu(.48),sw*.4+side*nt*.2,nt*.62,cs,cs,1,.3,.014,nb)}
  else if(k<.07)K(Bf,Bu,0,Mf,Mu,sw*.4,Pf,Pu,sw,(nw+nt)*.5,cn1,cr,0,.15,.006,1);
  else{const ax=Mf-Bf,ay=Mu-Bu,bx=Pf-Mf,by=Pu-Mu;
   K(Bf,Bu,0,(Bf+Mf)*.5+ay*k,(Bu+Mu)*.5-ax*k,sw*.15,Mf+bx*.18,Mu+by*.18,sw*.45,nw*.92,cn1,cn2,0,.15,.006,1);
   K(Mf-ax*.18,Mu-ay*.18,sw*.35,(Mf+Pf)*.5-by*k,(Mu+Pu)*.5+bx*k,sw*.7,Pf,Pu,sw,(nw+nt)*.45,cn2,ct,0,.15,.008,1)}}
 const hs=sw,Hx=(x,yy)=>Pf+(x*hf-yy*hu)*HL,Hy=(x,yy)=>Pu+(x*hu+yy*hf)*HL,chd=B.bald?C(P.face||c1,kn):ch1,rap=B.head==='raptor';   /* a place on the head: forward from the back of the skull, and up, in head lengths */
 /* THE HEAD: a skull, an eagle's deeper and rounder; from before or behind it is painted across */
 ID=12;if(rap)K(Hx(-.3,.04),Hy(-.3,.04),hs,Hx(.35,.12),Hy(.35,.12),hs,Hx(.98,-.02),Hy(.98,-.02),hs,HD*1.12,chd,chd,2,.25,.012,1);
 else K(Hx(-.25,0),Hy(-.25,0),hs,Hx(.4,.04),Hy(.4,.04),hs,Hx(1.02,-.05),Hy(1.02,-.05),hs,HD*1.05,chd,chd,2,.25,.012,1);
 if(frn>0){ID=18;K(Hx(.4,.04),Hy(.4,.04),hs-HD*.62,Hx(.42,.1),Hy(.42,.1),hs,Hx(.4,.04),Hy(.4,.04),hs+HD*.62,HD*1.02,chd,chd,2,.25,.0125,frn)}
 /* the bill: along the head, curved down (an ibis) or up (an avocet), bent (a flamingo), broad at its end (a spoonbill), deep at its root and hooked (a secretarybird) */
 {const b0=.9,L=BK/HL,bkw=B.bkw*S;ID=13;
  if(B.bill==='bent'){const tipc=C([.05,.04,.04],kn),mid=b0+L*.5,dn=-.9,ex=mid+Math.cos(dn)*L*.55,ey=Math.sin(dn)*L*.55;
   K(Hx(b0-.1,-.02),Hy(b0-.1,-.02),hs,Hx(b0+L*.25,-.03),Hy(b0+L*.25,-.03),hs,Hx(mid,-.06),Hy(mid,-.06),hs,bkw,cbill,cbill,0,.3,.015,1);
   K(Hx(mid-.05,-.06),Hy(mid-.05,-.06),hs,Hx((mid+ex)*.5,(-.06+ey)*.5),Hy((mid+ex)*.5,(-.06+ey)*.5),hs,Hx(ex,ey),Hy(ex,ey),hs,bkw*.85,cbill,tipc,1,.3,.018,1)}
  else if(B.bill==='hook'){const tipc=C(mul(P.bill,.3),kn);
   K(Hx(b0-.22,.0),Hy(b0-.22,.0),hs,Hx(b0+L*.4,.0),Hy(b0+L*.4,.0),hs,Hx(b0+L*.88,-.14),Hy(b0+L*.88,-.14),hs,bkw*1.2,cbill,cbill,1,.3,.015,1);
   K(Hx(b0+L*.5,.02),Hy(b0+L*.5,.02),hs,Hx(b0+L*.92,-.08),Hy(b0+L*.92,-.08),hs,Hx(b0+L*.9,-.5),Hy(b0+L*.9,-.5),hs,bkw*.6,cbill,tipc,1,.3,.018,1)}
  else{const bc=B.bc*L*.18,w=B.bill==='heavy'?bkw*1.05:bkw;
   K(Hx(b0-.15,0),Hy(b0-.15,0),hs,Hx(b0+L*.5,-bc),Hy(b0+L*.5,-bc),hs,Hx(b0+L,-bc*2.6),Hy(b0+L,-bc*2.6),hs,w,cbill,mul(cbill,.92),1,.3,.015,1);
   if(B.bill==='spoon')K(Hx(b0+L*.82,0),Hy(b0+L*.82,0),hs,Hx(b0+L*.92,0),Hy(b0+L*.92,0),hs,Hx(b0+L*1.02,0),Hy(b0+L*1.02,0),hs,bkw*2.4,cbill,C(P.tip||P.bill,kn),2,.3,.02,n1)}}
 /* what tells the kind from far: the bare orange face of a secretarybird and the black quills behind its head; a roadrunner's shaggy crest, up when it stands and laid back as it runs */
 if(rap&&P.face!==null){const cf=C(P.face,kn),s2=hs+side*HD*.3;ID=19;K(Hx(.36,-.04),Hy(.36,-.04),s2,Hx(.7,.05),Hy(.7,.05),s2,Hx(1.04,.04),Hy(1.04,.04),s2,HD*.66,cf,cf,2,.3,.03,nb)}
 if(B.crest==='quill'&&P.plume!==null){const cp=C(P.plume,kn);ID=28;
  for(let k=0;k<5;k++){const an=ph+PI-.4+k*.24,L=HL*(1.25+.35*hh(a.sd,50+k)),bf=Hx(-.05,.2-k*.06),bu=Hy(-.05,.2-k*.06),s2=hs+(k-2)*HD*.1;
   K(bf+Math.cos(an)*L,bu+Math.sin(an)*L,s2,bf+Math.cos(an)*L*.5,bu+Math.sin(an)*L*.5+L*.04,s2,bf,bu,s2,HD*.3,cp,cp,1,.4,.02,nb)}}
 if(B.crest==='shag'&&P.plume!==null){const cp=C(P.plume,kn);ID=28;
  for(let k=0;k<4;k++){const an=ph+PI*.5+.3+k*.2+go*.85,L=HL*(.62-.07*k),bf=Hx(.5-k*.14,.36),bu=Hy(.5-k*.14,.36),s2=hs+(k%2?1:-1)*HD*.12;
   K(bf,bu,s2,bf+Math.cos(an)*L*.5,bu+Math.sin(an)*L*.5,s2,bf+Math.cos(an)*L,bu+Math.sin(an)*L,s2,HD*.34,cp,cp,1,.4,.02,nb)}}
 if(n1<=0)return;
 /* NEAR BY. The face: a bare patch of skin, a red crown, a crest of plumes, a crown of golden bristles; a pouch under a marabou's neck */
 const up=(x,yy)=>[Hx(x,yy),Hy(x,yy)];ID=20;
 if(P.face!==null&&!B.bald&&!rap){const p0=up(.55,-.05),p1=up(.75,-.08),p2=up(.95,-.1);K(p0[0],p0[1],hs,p1[0],p1[1],hs,p2[0],p2[1],hs,HD*.75,C(P.face,kn),C(P.face,kn),3,.3,.03,n1)}
 if(P.crown!==null&&B.crest!=='crown'){const p0=up(.2,.35),p1=up(.45,.42),p2=up(.75,.32);K(p0[0],p0[1],hs,p1[0],p1[1],hs,p2[0],p2[1],hs,HD*.5,C(P.crown,kn),C(P.crown,kn),3,.3,.035,n1)}
 if(B.crest==='crown'&&P.crown!==null){const cc=C(P.crown,kn);ID=22;for(let k=0;k<5;k++){const an=.6+k*.42,b=up(.3,.4),L=HL*.75;K(b[0],b[1],hs+(k-2)*HD*.06,b[0]+Math.cos(ph+an)*L*.5,b[1]+Math.sin(ph+an)*L*.5,hs+(k-2)*HD*.12,b[0]+Math.cos(ph+an)*L,b[1]+Math.sin(ph+an)*L,hs+(k-2)*HD*.2,HD*.35,cc,mul(cc,.85),1,.4,.03,n1)}}
 if(P.plume!==null&&B.crest===''){const cp=C(P.plume,kn);ID=28;for(let k=0;k<2;k++){const b=up(.05,.3-k*.1),L=HL*1.3,an=ph+PI-.25-k*.18;
   K(b[0],b[1],hs,b[0]+Math.cos(an)*L*.5,b[1]+Math.sin(an)*L*.5+L*.05,hs,b[0]+Math.cos(an)*L,b[1]+Math.sin(an)*L,hs,HD*.22,cp,cp,1,.4,.02,n1)}}
 if(B.genus==='Leptoptilos'){const cpo=C(P.face||[.75,.55,.5],kn);ID=33;K(Bf+S*.02,Bu-S*.02,0,Bf+S*.06,Bu-S*.08,0,Bf+S*.04,Bu-S*.13,0,B.nw*S*1.1,cpo,mul(cpo,.9),3,.3,.02,n1)}
 /* a pale stripe over the eye (a golden plover's) */
 if(P.brow!==null){const cw=C(P.brow,kn),s2=hs+side*HD*.3;ID=34;K(Hx(.2,.24),Hy(.2,.24),s2,Hx(.5,.3),Hy(.5,.3),s2,Hx(.85,.2),Hy(.85,.2),s2,HD*.2,cw,cw,2,.3,.036,n1)}
 /* a Canada goose: the white patch from its chin up behind the eye */
 if(P.cheek!==null){const cw=C(P.cheek,kn),s2=hs+side*HD*.34;ID=38;K(Hx(.5,-.4),Hy(.5,-.4),s2,Hx(.3,-.18),Hy(.3,-.18),s2,Hx(.14,.16),Hy(.14,.16),s2,HD*.5,cw,cw,2,.3,.036,n1)}
 /* the eye */
 ID=36;{const p=up(.42,.12);K(p[0]-HL*.02,p[1],hs+side*HD*.32,p[0],p[1],hs+side*HD*.32,p[0]+HL*.02,p[1],hs+side*HD*.32,HD*.24,cdk,cdk,3,.3,.04,n2)}}
