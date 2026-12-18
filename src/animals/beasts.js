// The four-legged animals: how each kind is built, how it walks, and how it is painted.
// A kind is built on one of a few frames (a deer, a horse, a bison, a cat, a dog, a bear ...): where its back and its belly run, how
// its neck and head are set on, how thick its legs are. Its legs are chains of bones that fold at the joints, and its feet stand on
// the ground: a foot that is down stays where it was put, and the body travels on over it until that leg's turn comes to step.
// The paint follows the masses of the animal, as a painter blocks one in: a barrel, a haunch and a shoulder on each side, a neck, a
// head, legs in two parts; what only shows from near by comes on top of that, the larger the animal stands on the picture.
import {TAU,lerp,smooth,mul,mix3} from '../world/world.js';
import {put} from '../paint/brush.js';
import {H,lit,SUNH,cam,W} from '../paint/paint.js';

const rnd=Math.random,PI=Math.PI,clamp=(x,a,b)=>x<a?a:x>b?b:x,ONE=[1,1,1];
const cap=c=>{const m=Math.max(c[0],c[1],c[2]);if(m>1.2){const k=1.2/m;c[0]*=k;c[1]*=k;c[2]*=k}return c};

/* THE FRAMES. All in shares of the height at the shoulder (for a kind with a hump: the top of the hump).
   croup: how high the rump is; dip: how far the back sags between; tuck: how deep the flank is, as a share of the chest;
   nbf, nbu: where the neck leaves the body (along the body, up); face: which way the face points when the head is up, graze: when it is down;
   hdd: how deep the head is at the brow, as a share of its length; mz: a blunt muzzle, as a share of that depth;
   nk: how thick the neck is at its base, as a share of the chest, nl: how long (times the kind's own), up: how steeply it is carried; arm, gask, can: the width of the forearm, the gaskin and the cannon;
   fh: how high the fetlock stands; lat: how far from the middle the feet stand; lift: how high a foot is lifted;
   pace: how fast it walks (times 1.15 times the root of its height, in m/s: the pace the real one walks at when it goes somewhere, a bison 1.5 m/s, an elephant 1.3, a wolf 1.3), turn: how fast it turns (rad/s); ear: how long its ears are, earup: they stand up; hs: a larger head than the kind's own number says;
   hq, sq: how heavy the haunch and the shoulder are; col: how far its legs are columns, straight under it (an elephant's), not folded (a deer's);
   swn, swt, swf: one that swims: how steeply it holds its neck, how far its forehand rides up, and where its face points (a wildebeest: head clear of the water, rump awash);
   str: how long its stride is at a walk, sw: for how much of it a foot is carried; head: a head of its own (HEAD below), in place of the one every build has;
   rump: how far the back falls away to the tail (a hare's round rump); wt: how high its shoulders are when they are not as high as it is said to stand (a hare crouches: 1 is when it sits up);
   th, sh, hft: a hind leg that stands on the whole of its foot (a hare's, a monkey's, a marmot's): how long thigh, shank and foot are, hipf, hipd: where the hip lies (along the body; under
   the croup), hfo: how far before the hip the ball of the foot stands; fj: the joints of a fore leg of its own (bones);
   ord: the order its feet go in when that is not a walk's (a hare: both hind feet, then the fore feet), hop: how far it rocks with that;
   sit: it sits up where it rests (how often), sita: how far its trunk turns up about its hips, sitb, sitd: how far its hips go back and down, sitn: how much of the turn its neck
   takes back, sitv: how fast; hand: where its fore feet go meanwhile (knee: onto its knees, hang: before its chest at hgf, hgu from the shoulder; else they stay on the ground) */
const BASE={croup:1.02,dip:.03,tuck:.78,nbf:.4,nbu:.8,face:-.55,graze:-1.35,hdd:.5,mz:0,nk:.62,nl:1.3,up:.95,arm:.13,gask:.17,can:.05,fh:.07,lat:.085,lift:.075,pace:1.05,turn:.8,
 tail:'flag',ear:1,earup:1,hq:1,sq:1,foot:'hoof',str:.9,sw:.27,sitn:0,
 /* what only some builds have, named here too: every frame then has the same make-up, and the painter reads one as fast as another (step 27: the crossing cost 1 ms more a frame in Firefox without it) */
 dk:0,hs:0,stf:0,hk:0,col:0,swn:0,swt:0,swf:0,wt:0,rump:0,head:'',th:0,sh:0,hft:0,hipf:0,hipd:0,hfo:0,fj:null,ffx:null,fhi:0,ord:null,hop:0,sit:0,sita:0,sitb:0,sitd:0,sitv:0,hand:'',hgf:0,hgu:0};
const BUILD={deer:{},
 antelope:{pace:1.15,up:1.05,arm:.11,gask:.15,can:.042,nk:.5,tuck:.74},
 goat:{pace:0.97,up:.75,nl:1.1,croup:1,dip:.01,tuck:.92,hdd:.55,arm:.14,can:.055,ear:.8,nk:.66},
 horse:{pace:1.1,up:.8,nl:1.15,croup:1,dip:.05,tuck:.9,nbu:.83,face:-.95,hdd:.44,mz:.62,nk:.7,arm:.15,gask:.2,can:.06,tail:'hair',ear:.55},
 bison:{up:-.15,nl:1,stf:.05,hk:.45,croup:.8,dip:0,tuck:.62,nbu:.66,face:-1.15,hdd:.78,mz:.6,nk:.95,arm:.2,gask:.24,can:.07,lat:.11,tail:'tuft',ear:.5,earup:0,pace:0.97,hq:.86,sq:1.15},
 ox:{up:.15,nl:1,croup:.97,dip:.02,tuck:.92,nbu:.72,face:-.8,hdd:.6,mz:.62,nk:.78,arm:.18,gask:.2,can:.075,lat:.11,tail:'tuft',ear:1.1,earup:0,pace:0.93},
 gnu:{pace:1.12,up:.2,nl:1.05,croup:.8,dip:0,tuck:.66,nbu:.72,face:-1.02,hdd:.46,mz:.66,nk:.68,arm:.12,gask:.15,can:.045,tail:'switch',earup:0,ear:.7,hq:.8,sq:1.15,swn:1.3,swt:.13,swf:-.6},
 muskox:{up:-.1,nl:1,croup:.9,dip:0,tuck:1,nbf:.43,nbu:.6,face:-.72,hdd:.8,mz:.62,nk:1,arm:.24,gask:.24,can:.11,lat:.11,tail:'none',ear:.4,earup:0,pace:0.84,head:'muskox'},
 moose:{pace:0.95,up:.5,nl:1.2,croup:.93,dip:.02,tuck:.8,nbu:.74,face:-.75,hdd:.5,mz:.85,nk:.6,arm:.13,gask:.17,can:.06,ear:1.1},
 elephant:{up:.25,nl:1,croup:.93,dip:.035,tuck:1,nbu:.86,face:-1.3,hdd:.8,nk:1,arm:.25,gask:.27,can:.17,fh:.05,lat:.13,lift:.05,tail:'thin',pace:0.63,turn:.45,foot:'pad',dk:.86,col:.9},
 giraffe:{up:1.25,nl:1.05,croup:.8,dip:0,tuck:.7,nbu:.9,face:-.45,hdd:.5,nk:.75,arm:.12,gask:.15,can:.055,tail:'tuft',ear:.8,pace:0.66},
 cat:{pace:1,up:.3,nl:.85,hs:1.2,croup:.98,dip:.03,tuck:.74,face:-.25,hdd:.8,mz:.56,nk:.72,arm:.17,gask:.2,can:.1,fh:.05,lift:.06,tail:'long',ear:.6,foot:'paw',head:'cat',str:1.08,sw:.33},
 /* a lynx: long legs under a short body, the rump higher than the shoulders, large paws, a bobbed tail; a cheetah: a deep chest and a waist drawn up, thin legs, a small head */
 lynx:{pace:1,up:.55,nl:.72,hs:1.08,croup:1.07,dip:.02,tuck:.82,nbu:.83,face:-.25,hdd:.88,mz:.5,nk:.86,arm:.2,gask:.25,can:.13,fh:.055,lat:.1,lift:.06,tail:'bob',ear:.6,foot:'paw',head:'cat',hq:1.1,str:1.05,sw:.33},
 cheetah:{pace:1,up:.45,nl:.95,croup:.98,dip:.045,tuck:.56,nbu:.84,face:-.25,hdd:.86,mz:.5,nk:.56,arm:.12,gask:.165,can:.065,fh:.05,lat:.075,lift:.06,tail:'long',ear:.45,foot:'paw',head:'cat',hq:.9,sq:.9,str:1.07,sw:.33},
 dog:{pace:1.3,up:.55,nl:1.1,croup:.97,dip:.02,tuck:.66,nbu:.82,face:-.2,hdd:.6,mz:.45,nk:.66,arm:.12,gask:.16,can:.07,fh:.05,tail:'brush',ear:.9,foot:'paw',head:'dog'},
 hyena:{pace:1.17,up:.55,nl:1.1,croup:.8,dip:0,tuck:.7,nbu:.8,face:-.3,hdd:.7,mz:.6,nk:.92,arm:.14,gask:.16,can:.08,fh:.05,tail:'tuft',ear:.6,foot:'paw',head:'dog'},
 bear:{up:.1,nl:1,croup:.98,dip:-.02,tuck:.95,nbu:.74,face:-.35,hdd:.75,mz:.55,nk:.9,arm:.27,gask:.28,can:.16,fh:.04,lat:.1,lift:.05,tail:'none',ear:.5,pace:1.02,foot:'pad',col:.35,head:'bear'},
 pig:{pace:1.08,up:-.1,nl:1,croup:.95,dip:-.02,tuck:1,nbu:.66,face:-.6,hdd:.62,mz:.5,nk:.9,arm:.17,gask:.2,can:.08,tail:'thin',ear:.8,head:'pig'},
 hippo:{up:-.05,nl:1,croup:.98,dip:-.02,tuck:1.02,nbu:.7,face:-.5,hdd:.85,mz:1,nk:1,arm:.28,gask:.28,can:.2,fh:.04,lat:.13,lift:.04,tail:'thin',ear:.4,pace:0.71,turn:.45,foot:'pad',col:.7},
 /* a hare: a back arched over long hind legs that are folded under it, a round rump, short fore legs, long ears. It hops: both hind feet, then the fore feet */
 hare:{pace:1.1,up:.7,nl:1,wt:.8,croup:.95,dip:-.1,rump:.36,tuck:1.05,nbf:.38,nbu:.62,face:-.3,graze:-.95,hdd:.7,mz:.62,nk:.9,arm:.12,gask:.16,can:.085,fh:.04,lat:.09,lift:.1,tail:'scut',foot:'paw',head:'hare',hq:1.25,sq:.75,
  th:.42,sh:.44,hft:.42,hipf:-.3,hipd:.28,hfo:.33,fj:(Lq,br,wt,fh)=>[[.22*Lq,.92*wt],[.39*Lq,br+.2],[.19*Lq,br+.02],[.3*Lq,fh+.06],[.3*Lq,fh]],ffx:[0,.2,.5,-.6],str:1.3,sw:.5,ord:[0,.5,.04,.58],hop:.11,
  sit:.5,sita:.38,sitb:0,sitd:0,sitn:.2,sitv:2.2},
 /* a marmot: low, long and stout on short legs, a blunt head, a short bushy tail; it sits bolt upright on its haunches to look about, its fore paws before its chest */
 marmot:{pace:.95,up:.3,nl:1,croup:1,dip:-.07,rump:.3,tuck:1,nbf:.43,nbu:.62,face:-.12,hdd:.82,mz:.72,nk:.62,arm:.2,gask:.2,can:.13,fh:.05,lat:.12,lift:.08,tail:'bush',ear:.3,foot:'paw',head:'marmot',hq:1.05,sq:.9,
  th:.34,sh:.34,hft:.36,hipf:-.3,hipd:.36,hfo:.24,fhi:3.4,str:1,sit:.7,sita:1.25,sitb:0,sitd:.2,sitn:.75,sitv:2.2,hand:'hang',hgf:.28,hgu:-.42},
 /* a raccoon dog: short legs under a long coat, a back a little arched, a short muzzle, a short bushy tail that hangs */
 tanuki:{pace:1,up:.3,nl:.9,croup:1,dip:-.04,rump:.12,tuck:1,nbf:.42,nbu:.74,face:-.3,hdd:.76,mz:.5,nk:.95,arm:.19,gask:.22,can:.11,fh:.05,lat:.1,lift:.07,tail:'bush',ear:.5,foot:'paw',head:'tanuki',hq:1.05,str:1.05},
 /* a monkey: arms as long as its legs, both long and straight under a short body, the feet set down whole; a round head with a bare face. It goes hind foot, then the fore foot
    of the other side, and sits where it rests, hands on its knees. A baboon: the shoulders higher than the rump, a long muzzle like a dog's, the tail up from its root and then down */
 monkey:{pace:1,up:.5,nl:1,croup:.97,dip:-.01,tuck:.86,nbf:.42,nbu:.82,face:-.3,hdd:.95,mz:.5,nk:.8,arm:.14,gask:.16,can:.085,fh:.04,lat:.08,lift:.07,tail:'ape',ear:.4,foot:'paw',head:'ape',hq:.8,sq:.62,
  th:.4,sh:.41,hft:.2,hipf:-.33,hipd:.16,hfo:.2,fj:(Lq,br,wt,fh)=>[[.25*Lq,.92*wt],[.39*Lq,br+.16],[.26*Lq,fh+(br+.1-fh)*.52],[.3*Lq,fh+.05],[.3*Lq,fh]],ffx:[0,.2,.5,-.5],fhi:3.2,str:1.05,sw:.33,ord:[0,.75,.5,.25],
  sit:.85,sita:.95,sitb:.4,sitd:.5,sitn:.45,sitv:2,hand:'knee',hgf:.05,hgu:.04},
 baboon:{pace:1.12,up:.3,nl:1,hs:1.15,croup:.87,dip:0,tuck:.8,nbf:.42,nbu:.84,face:-.4,hdd:.7,mz:.5,nk:.8,arm:.125,gask:.145,can:.08,fh:.04,lat:.085,lift:.07,tail:'ape',ear:.4,foot:'paw',head:'ape',hq:.8,sq:.75,
  th:.37,sh:.38,hft:.21,hipf:-.33,hipd:.14,hfo:.2,fj:(Lq,br,wt,fh)=>[[.25*Lq,.92*wt],[.39*Lq,br+.16],[.26*Lq,fh+(br+.1-fh)*.52],[.3*Lq,fh+.05],[.3*Lq,fh]],ffx:[0,.2,.5,-.5],fhi:3.2,str:1.15,sw:.35,ord:[0,.75,.5,.25],
  sit:.8,sita:.9,sitb:.36,sitd:.42,sitn:.45,sitv:2,hand:'knee',hgf:.05,hgu:.04}};
/* which frame a kind is built on, by its genus */
const KIND={Bison:'bison',Ovibos:'muskox',Syncerus:'ox',Taurotragus:'ox',Connochaetes:'gnu',Alces:'moose',Equus:'horse',Loxodonta:'elephant',Giraffa:'giraffe',
 Eudorcas:'antelope',Aepyceros:'antelope',Antilocapra:'antelope',Ovis:'goat',Capra:'goat',Rupicapra:'goat',Capricornis:'goat',Ursus:'bear',Vulpes:'dog',Canis:'dog',Lupulella:'dog',
 Nyctereutes:'tanuki',Crocuta:'hyena',Lynx:'lynx',Panthera:'cat',Acinonyx:'cheetah',Sus:'pig',Phacochoerus:'pig',Dicotyles:'pig',Hippopotamus:'hippo',Lepus:'hare',Marmota:'marmot',Papio:'baboon',Macaca:'monkey'};

/* a leg as a chain of bones, from where they lie when the animal stands (J: the joints, along the body and up). Each bone keeps its angle to
   the line from the first joint to the last; flex is what the joints do besides when the foot is carried forward */
function bones(J,flex,hi){const n=J.length-1,ax=Math.atan2(J[n][1]-J[0][1],J[n][0]-J[0][0]),len=[],beta=[];
 for(let i=0;i<n;i++){const dx=J[i+1][0]-J[i][0],dy=J[i+1][1]-J[i][1];len.push(Math.hypot(dx,dy));const b=Math.atan2(dy,dx)-ax;beta.push(Math.atan2(Math.sin(b),Math.cos(b)))}
 return{n,len,beta,flex,rf:J[0][0],ru:J[0][1],ff:J[n][0]+.005,hi:hi||2,plant:0,th:0,sh:0,ft:0,hh:0}}
function build(d){const kind=KIND[d.latin.split(' ')[0]]||'deer',B={...BASE,...BUILD[kind],kind},Lq=d.len,hump=d.hump||0,cr=B.croup,w0=B.wt||1,br=w0-d.deep*(B.dk||1),wt=w0-hump*.45;
 if(d.brush&&B.tail!=='bush')B.tail='brush';else if(d.tail===0&&B.tail==='flag')B.tail='stub';
 /* the line of the back and the line of the belly, from the rump (-.5) to the chest (.45) */
 const rump=B.rump||0;B.top=q=>{const t=clamp((q+.47)/.72,0,1),x=(q-.2)/.3,b=Math.max(0,1-x*x);return lerp(cr,wt,t)-B.dip*4*t*(1-t)+hump*.45*b*b-rump*smooth(.26,.5,-q)};
 const fu=B.top(-.3)-d.deep*(B.dk||1)*B.tuck,bm=Math.min(fu,br)-.012;
 B.bot=q=>q<0?lerp(fu,bm,smooth(-.35,0,q)):lerp(bm,br,smooth(0,.3,q));
 B.br=br;B.fu=fu;B.wt=wt;
 const fh=B.fh,eu=br+.03,su=fu+.03+(B.stf||0),col=B.col||0;
 /* the fore leg: top of the shoulder blade, point of the shoulder, elbow, knee, fetlock. The hind leg: hip, stifle, hock, fetlock */
 B.fore=B.fj?bones(B.fj(Lq,br,wt,fh),B.ffx,B.fhi):bones([[.25*Lq,.9*wt],[lerp(.4,.32,col)*Lq,br+.2],[lerp(.265,.28,col)*Lq,eu],[.285*Lq,fh+(eu-fh)*.47],[.285*Lq,fh]],[0,.15,.45,-.75],B.fhi);
 B.hind=B.th?{n:3,len:null,beta:null,flex:null,rf:B.hipf*Lq,ru:cr-B.hipd,ff:0,hi:0,plant:1,th:B.th,sh:B.sh,ft:B.hft,hh:fh}:bones([[-.33*Lq,cr-.17],[lerp(-.25,-.33,col)*Lq,su],[lerp(-.43,-.365,col)*Lq,fh+(su-fh)*(B.hk||.5)],[lerp(-.395,-.355,col)*Lq,fh]],[.2,-.3,.4]);
 B.hf=[B.th?B.hipf*Lq+B.hfo:lerp(-.385,-.35,col)*Lq,B.fore.ff];   /* where the hind feet and the fore feet stand, along the body */
 return B}
const frame=d=>d._b||(d._b=build(d));
export const beastFrame=frame;

/* fold a chain so that it reaches from its first joint (rf, ru) to (tf, tu): all its joints bend more, or less, by the same share; q is how
   far the foot is into being carried (0 on the ground, 1 at the top of its swing). The joints come out in JF and JU */
const JF=new Float64Array(5),JU=new Float64Array(5);let EVX=0,EVY=0;
function reach(ch,q,k){EVX=0;EVY=0;for(let i=0;i<ch.n;i++){const t=k*(ch.beta[i]+q*ch.flex[i]);EVX+=ch.len[i]*Math.cos(t);EVY+=ch.len[i]*Math.sin(t)}return Math.hypot(EVX,EVY)}
function fold(ch,q,rf,ru,tf,tu){const dx=tf-rf,dy=tu-ru,dist=Math.hypot(dx,dy);let lo=0,hi=ch.hi,k;
 if(reach(ch,q,0)<=dist)k=0;else if(reach(ch,q,hi)>=dist)k=hi;else{for(let it=0;it<10;it++){k=(lo+hi)/2;if(reach(ch,q,k)>dist)lo=k;else hi=k}k=(lo+hi)/2}
 reach(ch,q,k);const rot=Math.atan2(dy,dx)-Math.atan2(EVY,EVX);let f=rf,u=ru;JF[0]=f;JU[0]=u;
 for(let i=0;i<ch.n;i++){const t=rot+k*(ch.beta[i]+q*ch.flex[i]);f+=ch.len[i]*Math.cos(t);u+=ch.len[i]*Math.sin(t);JF[i+1]=f;JU[i+1]=u}}

/* a leg that stands on the whole of its foot: thigh and shank reach from the hip (rf, ru) to the heel, the knee before them, and the foot lies from the heel to its ball (tf, tu): flat
   while it stands, the heel up as it is carried (q), and up as far as the leg must stretch to reach. The joints come out in JF and JU: hip, knee, heel, ball */
function plant(ch,q,rf,ru,tf,tu){const L1=ch.th,L2=ch.sh,Lf=ch.ft,mx=(L1+L2)*.985;let ang=q*.8,hf=0,hu=0,d=0;
 const at=g=>{hf=tf-Lf*Math.cos(g);hu=tu+ch.hh+Lf*Math.sin(g);return d=Math.hypot(hf-rf,hu-ru)};
 if(at(ang)>mx){let lo=ang,hi=ang+1.5;if(at(hi)<=mx)for(let it=0;it<9;it++){const m=(lo+hi)/2;if(at(m)>mx)lo=m;else hi=m}at(hi)}
 if(d>mx){hf=rf+(hf-rf)*mx/d;hu=ru+(hu-ru)*mx/d;d=mx}
 const dd=Math.max(d,Math.abs(L1-L2)+1e-3),t1=Math.atan2(hu-ru,hf-rf)+Math.acos(clamp((L1*L1+dd*dd-L2*L2)/(2*L1*dd),-1,1));
 JF[0]=rf;JU[0]=ru;JF[1]=rf+L1*Math.cos(t1);JU[1]=ru+L1*Math.sin(t1);JF[2]=hf;JU[2]=hu;JF[3]=tf;JU[3]=tu+ch.hh*.6}

/* THE WALK. Feet are kept in the world, nine numbers each: where it is (x, z, y), where it was lifted (x, z, y), how far into its swing
   it is (1: it stands), which of its turns it has had, and how high the ground is where it comes down.
   The legs take turns by a clock that runs with the ground covered: left hind, left fore, right hind, right fore, a quarter apart. */
const ORD=[0,.25,.5,.75];let HX=0,HZ=0;
function home(a,S,B,Lq,i){const f=B.hf[i&1]*S,s=(i<2?-1:1)*B.lat*(i&1?1:1.08)*S,c=Math.cos(a.h),n=Math.sin(a.h);HX=a.x+c*f-n*s;HZ=a.z+n*f+c*s}
function stand(a,d,S,B){const ft=a.ft=new Float32Array(36);a.cl=rnd()*8;a.v=a.v1=0;a.w=0;a.lk=0;a.cr=0;a.g1=a.g;a.pt=0;a.gy=a.gp=a.gal=0;a.si=a.si1=0;a.b=a.b1=0;a.bu=1;a.tw=null;a.pn=0;a.hy=0;if(a.up===undefined)a.up=0;const O=B.ord||ORD;FL=a.fl===undefined?-1e9:a.fl;let sy=0;
 for(let i=0;i<4;i++){const o=i*9,k=(hh(a.sd,i+70)-.5)*.2*S;home(a,S,B,d.len,i);HX+=Math.cos(a.h)*k;HZ+=Math.sin(a.h)*k;ft[o]=HX;ft[o+1]=HZ;ft[o+2]=HF(HX,HZ);ft[o+6]=1;ft[o+7]=Math.floor(a.cl-O[i]);sy+=ft[o+2]}
 a.by=a.y=sy/4}
/* FASTER THAN A WALK. Up to its walking pace (vn) all is as above. Beyond it the stride grows longer (strideOf), the feet are on the ground for less of it (a
   walk .73 of the stride, a gallop .3), and their order goes over from the walk's, through a trot (the feet of a diagonal together), to the gallop's: the two hind
   feet one after the other, then the two fore feet, then all four in the air (gal: 0 a walk, 1 a gallop). The body rocks with it: the forehand up as the hind
   feet land, down on the fore feet, and highest when it is in the air (gy, gp: what the gallop adds to its height and its lean). fl: a floor under its feet
   where the ground is deeper than that: an animal that swims paddles on it. */
const GAL=[.3,.7,.42,.82];let FL=-1e9;const HF=(x,z)=>Math.max(H(x,z),FL);
export const strideOf=(v,vn,Lc)=>v>vn?Lc*(1+.33*(v/vn-1)):Lc*(.55+.45*v/vn);
function step(a,d,S,B,dt,vn,Lc){const ft=a.ft,c=Math.cos(a.h),n=Math.sin(a.h),r=a.v/vn,fast=r>1,k=Math.min(1,r),gal=a.gal=fast?smooth(1.3,3.4,r):0,Ls=strideOf(a.v,vn,Lc),O=B.ord||ORD,
  Tsw=fast?Ls/a.v*lerp(B.sw,.7,smooth(1,4.7,r)):B.sw*Lc/vn,A=(Ls-a.v*Tsw)*.5*smooth(0,.3,k);let sy=0,sf=0;FL=a.fl===undefined?-1e9:a.fl;
 for(let i=0;i<4;i++){const o=i*9;
  /* scraping snow away: a fore hoof is lifted, strikes forward and is drawn back, again and again from where it stood (pw: how many times) */
  if(a.pw>0&&i===a.pl){const q=a.pw%1,f=.16*S*Math.sin(PI*q);ft[o]=ft[o+3]+c*f;ft[o+1]=ft[o+4]+n*f;ft[o+2]=ft[o+5];ft[o+6]=q;sy+=ft[o+2];sf+=(i&1?1:-1)*ft[o+2];continue}
  home(a,S,B,d.len,i);let s=ft[o+6];
  if(s>=1){const due=Math.floor(a.cl-(gal>0?lerp(O[i],GAL[i],gal):O[i]));
   /* its turn has come, or the body has gone too far from it */
   if(due>ft[o+7]||Math.hypot(ft[o]-HX,ft[o+1]-HZ)>.6*S){ft[o+7]=Math.max(due,ft[o+7]);ft[o+3]=ft[o];ft[o+4]=ft[o+1];ft[o+5]=ft[o+2];s=0;const ld=A+a.v*Tsw;ft[o+8]=HF(HX+c*ld,HZ+n*ld)}}
  if(s<1){s=Math.min(1,s+dt/Tsw);const ld=A+a.v*Tsw*(1-s),e=s*s*(3-2*s);
   ft[o]=ft[o+3]+(HX+c*ld-ft[o+3])*e;ft[o+1]=ft[o+4]+(HZ+n*ld-ft[o+4])*e;ft[o+2]=ft[o+5]+(ft[o+8]-ft[o+5])*e;ft[o+6]=s}
  sy+=ft[o+2];sf+=(i&1?1:-1)*ft[o+2]}
 /* the body stands as high as its feet, and leans as the ground under them does */
 /* the body follows the height of its feet softly; one that runs over ground that falls or rises follows it sooner, or it rides high over a slope on legs drawn out
    long (the herd galloping down the gully of the crossing: the owner, 2026-12-17). At a walk as it always was */
 const kk=Math.min(1,dt*(3+2*Math.max(0,a.v-2)));a.by+=(sy/4-a.by)*kk;a.y=a.by;a.pt+=(sf/2/((B.hf[1]-B.hf[0])*S)-a.pt)*kk;
 /* one that hops: its rump comes up as the hind feet are carried forward under it */
 if(B.hop){const s=Math.sin(a.cl*TAU);a.gp=-B.hop*k*s;a.gy=S*B.hop*.3*k*s*s}
 else if(gal>0||a.gy){const ph=a.cl*TAU;a.gy=S*.05*gal*Math.sin(ph-.65*TAU);a.gp=.065*gal*Math.cos(ph-.05*TAU)}}

/* IT TRAVELS: to a place it is steered to (tx, tz), at the pace it is asked for (want, metres a second): at a walk, a trot or a gallop, as that pace needs. It gathers
   and loses speed in two eased steps (acc: how fast, per second), and turns no tighter than its pace allows. up: it carries its head high (a.hu), as one that swims does */
export function travel(a,d,dt,tx,tz,want,acc,up){const S=d.size*a.s,B=frame(d);if(!a.ft)stand(a,d,S,B);
 const vn=B.pace*1.15*Math.sqrt(S),Lc=B.str*S;let dh=Math.atan2(tz-a.z,tx-a.x)-a.h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));
 const wm=B.turn+a.v*.3;a.w+=(clamp(dh*1.6,-wm,wm)-a.w)*Math.min(1,dt*3);a.h+=a.w*dt;
 a.v1+=(want*smooth(-.2,.7,Math.cos(dh))-a.v1)*Math.min(1,dt*acc);a.v+=(a.v1-a.v)*Math.min(1,dt*acc*1.6);
 const ds=a.v*dt;a.x+=Math.cos(a.h)*ds;a.z+=Math.sin(a.h)*ds;a.cl+=(ds+Math.abs(a.w)*dt*.3*d.len*S)/strideOf(a.v,vn,Lc);
 const kg=Math.min(1,dt*3.2);a.g1+=(0-a.g1)*kg;a.g+=(a.g1-a.g)*kg;a.hu=(a.hu||0)+((up||0)-(a.hu||0))*Math.min(1,dt*1.6);a.st=1;a.walk+=(1-a.walk)*Math.min(1,dt*1.2);if(a.si>0){const k=Math.min(1,dt*3);a.si1-=a.si1*k;a.si+=(a.si1-a.si)*k}
 step(a,d,S,B,dt,vn,Lc)}

/* HOW HIGH ITS BACK IS AS IT IS NOW, of the height it is said to stand: for the eye's sight test (sight.js, visit.js), which took every animal to stand that high. One on
   all fours has its back at its shoulders or its croup (a hare crouches: .8); one that sits up (a.si) has its shoulders where the turn about its hips carries them,
   as the painting has it (beast: sita, sitd): a marmot upright is taller than it stands, a baboon on its haunches lower */
export function tallNow(a,d){const B=d._b;if(!B)return 1;const on4=Math.max(B.top(.2),B.top(-.47)),si=a.si||0;if(si<=0||!B.sit)return on4;
 const th=B.sita*si,h=B.hind,up=h.ru+(.25*d.len-h.rf)*Math.sin(th)+(B.top(.2)-h.ru)*Math.cos(th)-B.sitd*si;return Math.max(up,on4*(1-si))}

/* WHAT IT DOES: it rests, and grazes if its kind does, moving on a step or two with its head down; then it walks to another place on its
   group's ground. It starts and stops slowly, and turns no faster than it walks. fits(d, x, z) says whether its kind may stand there */
export function amble(G,a,d,dt,fits,food){const S=d.size*a.s,B=frame(d);if(!a.ft)stand(a,d,S,B);
 const vn=B.pace*1.15*Math.sqrt(S),Lc=B.str*S,snow=food&&food.on;let want=0;a.t-=dt;
 if(a.st){const ex=a.tx-a.x,ez=a.tz-a.z,dd=Math.hypot(ex,ez);
  if(dd<.3*S||a.t<-90){a.hy=0;if(a.st===1&&a.tw){/* at its shrub or tree: it eats there, its head at the leaves */
   a.up=0;a.gz=0;a.cr=0;a.t=12+rnd()*22;a.st=0;if(snow)food.done(a)}
   else if(a.st===1){/* one that sits up does so at some of its rests, a grazer at fewer; the others it grazes at, three in four */
   a.up=B.sit&&!snow&&rnd()<B.sit*(d.nograze?1:.45)?1:0;a.gz=d.nograze||a.up||d.eats==='browse'&&d.size>1.6?0:rnd()<.75?1:0;a.cr=a.gz?1+(rnd()*5|0):0;a.t=a.gz?2+rnd()*6:6+rnd()*30}else{a.t=a.cr>0?3+rnd()*8:5+rnd()*20;if(snow)a.gz=1}a.st=0;if(snow)wait(a,food)}
  else{let dh=Math.atan2(ez,ex)-a.h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));
   a.w+=(clamp(dh*1.2,-B.turn,B.turn)-a.w)*Math.min(1,dt*2);
   want=vn*(a.st===2?.25:1+.35*a.hy)*smooth(.25,.9,Math.cos(dh))*Math.min(1,.2+dd/(1.5*S));
   /* it looks ahead now and then, and stops in good time where it may not go */
   if((a.lk-=dt)<=0){a.lk=.4;const q=a.v*1.8+.3*S;if(!fits(d,a.x+Math.cos(a.h)*q,a.z+Math.sin(a.h)*q)){a.st=0;a.t=3+rnd()*6;want=0;if(snow)wait(a,food)}}}}
 else if(a.t<=0){
  /* one that sits up comes down on its four feet before it moves on; in snow it lifts its head first, so that its mouth never leaves the patch while it is down */
  if(a.si>.03){a.up=0;a.t=.2}
  else if(a.b>.12){a.tw=null;a.t=.3}   /* it lets go of the branch before it walks on */
  else if(snow&&(a.fd||a.pat||a.g>.2)){if(!a.fd){food.done(a);a.gz=0}a.t=.3}
  else{a.t=3;a.tw=null;
  if(d.mouse&&!snow1(a)&&rnd()<.4&&fits(d,a.x+Math.cos(a.h)*3.2*S,a.z+Math.sin(a.h)*3.2*S)){a.pn=1e-4;a.t=9}   /* a fox has heard something (pounce) */
  else if(twig(G,a,d,S,B,fits));
  else if(a.cr>0){a.cr--;const an=a.h+(rnd()-.5)*1.1,rr=(.6+rnd())*S,x=a.x+Math.cos(an)*rr,z=a.z+Math.sin(an)*rr;if(fits(d,x,z)){a.tx=x;a.tz=z;a.st=2;a.t=0}}
  else{/* a muskox in snow goes to ground that the wind has blown bare, and stands so that its mouth comes down on it */
   const pb=snow&&d.bare&&rnd()<.8?food.bare(G):null,rb=pb?Math.max(0,pb.r*.7-mouth(d,S)-.35*S):0;
   for(let k=0;k<6;k++){const an=rnd()*TAU,rr=Math.sqrt(rnd())*(pb?rb:G.rad),x=(pb?pb.x:G.x)+Math.cos(an)*rr,z=(pb?pb.z:G.z)+Math.sin(an)*rr,keep=d.len*S*1.3;let ok=fits(d,x,z);
   /* not where another of the herd stands or is going */
   if(ok)for(const b of G.list)if(b!==a&&(Math.hypot(b.x-x,b.z-z)<keep||(b.st&&Math.hypot(b.tx-x,b.tz-z)<keep))){ok=false;break}
   if(ok){a.tx=x;a.tz=z;a.st=1;a.t=0;break}}}}}
 if(a.pn>0&&pounce(a,S,dt))return;
 if(!a.st)a.w-=a.w*Math.min(1,dt*2.5);
 a.h+=a.w*dt;a.v1+=(want-a.v1)*Math.min(1,dt*2);a.v+=(a.v1-a.v)*Math.min(1,dt*2);
 const ds=a.v*dt;a.x+=Math.cos(a.h)*ds;a.z+=Math.sin(a.h)*ds;
 a.cl+=(ds+Math.abs(a.w)*dt*.3*d.len*S)/strideOf(a.v,vn,Lc);if(a.hu)a.hu=Math.max(0,a.hu-dt*.6);
 a.walk+=((a.st===1?1:0)-a.walk)*Math.min(1,dt*1.2);
 if(B.sit){const k=Math.min(1,dt*B.sitv);a.si1+=((a.up&&!a.st&&a.v<.03*S?1:0)-a.si1)*k;a.si+=(a.si1-a.si)*k}
 /* in snow it looks for its food once it has come to a stand, where its mouth will be */
 if(a.fd&&a.st===0&&a.v<.03*S&&Math.abs(a.w)<.03){a.fd=0;feed(G,a,d,S,food)}
 /* the head goes down to graze; in snow only where it stands still at a patch that is open */
 /* a hunter near by (G.wary): the head comes up, not all at the same moment, and stays up; a few go on grazing */
 const wary=G.wary>a.sd*3&&a.r<.85,down=!wary&&a.st!==1&&a.gz&&!d.nograze&&(!snow||a.st===0&&(!a.snw||a.pat&&a.pat.o>=.7));
 const kg=Math.min(1,dt*3.2);a.g1+=((down?1:a.pn>0?listen(a):0)-a.g1)*kg;a.g+=(a.g1-a.g)*kg;
 {const kb=Math.min(1,dt*1.8);a.b1+=((a.tw&&a.st===0&&!wary&&a.v<.1*S?1:0)-a.b1)*kb;a.b+=(a.b1-a.b)*kb}
 /* it scrapes with a fore hoof while the patch is opening, and ends the stroke it is in when that is done */
 if(snow){const dig=a.st===0&&a.pat&&!a.pat.bare&&a.pat.o<.7;
  if(dig&&!a.pw){const l=a.sd<.5?1:3,o=l*9;if(a.ft[o+6]>=1){a.pl=l;a.ft[o+3]=a.ft[o];a.ft[o+4]=a.ft[o+1];a.ft[o+5]=a.ft[o+2];a.pw=1e-3}}
  else if(a.pw>0){const was=a.pw;a.pw+=dt/.75;if(!dig&&Math.floor(a.pw)>Math.floor(was)){const o=a.pl*9;a.pw=0;a.ft[o]=a.ft[o+3];a.ft[o+1]=a.ft[o+4];a.ft[o+2]=a.ft[o+5];a.ft[o+6]=1}}}
 step(a,d,S,B,dt,vn,Lc)}

/* A BROWSER EATS LEAVES AND TWIGS (eats: browse, nature.js): it goes to a shrub, or to a tree whose boughs hang low enough, and stands before it with its mouth at the leaves: a
   giraffe looks up into a crown, a moose or a deer takes what is level with its face or lower. G.twigs (fauna.js): what stands within its ground, each [x, z, its foot, how high its leaf
   begins, how high it goes, half its width]. It walks straight up to the side that is nearest to it. reachUp: the neck and the face for a mouth that high (in shares of its
   height): NT, NP, and how far before it the mouth is then, NM */
let NT=0,NP=0,NM=0;
function reachUp(d,B,u){const nk=d.neck*B.nl,hl=d.head*(B.hs||1),u0=B.nbu+nk*Math.sin(B.up)+hl*Math.sin(B.face);NP=clamp(B.face+(u-u0)*(u>u0?1.6:.9),B.graze*.75,.75);
 NT=Math.asin(clamp((u-B.nbu-hl*Math.sin(NP))/nk,-.95,.985));NM=B.nbf*d.len+nk*Math.cos(NT)+hl*Math.cos(NP)}
export const reachTop=(d,S)=>{const B=frame(d);return(B.nbu+d.neck*B.nl*.985+d.head*(B.hs||1)*.6)*S};
function twig(G,a,d,S,B,fits){const L=G.twigs;if(!L||!L.length||rnd()>(d.size>1.6?.97:.72))return false;const top=reachTop(d,S);
 for(let k=0;k<24;k++){const p=L[rnd()*L.length|0],dx=p[0]-a.x,dz=p[1]-a.z,D=Math.hypot(dx,dz)||1;if(p===a.lt||p[2]+p[3]>a.y+top*.94||k<18&&d.neck>.7&&p[4]<1.3*S||D>G.rad*2+30||Math.hypot(p[0]-G.x,p[1]-G.z)>G.rad+16)continue;
  const lo=p[2]+p[3]-a.y,hi=Math.min(top,p[2]+p[4]*.9-a.y);if(hi<.25*S)continue;const y=lerp(Math.max(lo,.3*S),hi,top>hi+.2*S?.7:.45+.5*rnd());reachUp(d,B,y/S);
  /* how far from its middle the leaf is at that height: a crown is widest in its middle */
  const q=clamp((y-lo)/Math.max(.1,p[4]-p[3]),0,1),w=p[5]*Math.sqrt(Math.max(.25,1-(2*q-1)**2))*.85,off=w+NM*S,x=p[0]-dx/D*off,z=p[1]-dz/D*off;if(!fits(d,x,z))continue;
  let ok=true;for(const b of G.list)if(b!==a&&(Math.hypot(b.x-x,b.z-z)<d.len*S*1.2||b.st&&Math.hypot(b.tx-x,b.tz-z)<d.len*S*1.2)){ok=false;break}if(!ok)continue;
  a.tx=x;a.tz=z;a.st=1;a.t=0;a.tw=a.lt=p;a.bu=y/S;a.gz=0;return true}
 return false}
/* A FOX HUNTS MICE BY EAR. It stands still, its head low and its ears on one place, for some seconds; then it leaps, in a high bow, and comes down nose first on what it heard; it noses there for a while.
   a.pn: how long that has gone on. While it is in the air its feet go with it */
const HEAR=4,LEAP=.62,NOSE=2.6,snow1=a=>a.pn>0;
const listen=a=>a.pn<HEAR?.45:a.pn<HEAR+LEAP*.4?.2:1;
function pounce(a,S,dt){const was=a.pn;a.pn+=dt;a.t=2;if(a.pn<HEAR){a.st=0;return false}
 const s=(a.pn-HEAR)/LEAP,s0=Math.max(0,(was-HEAR)/LEAP),ft=a.ft,c=Math.cos(a.h),n=Math.sin(a.h);
 if(s0<1){const q=Math.min(1,s),ds=(q-s0)*2.6*S,y0=a.by;a.v=a.v1=a.w=0;a.x+=c*ds;a.z+=n*ds;a.by+=(H(a.x,a.z)-a.by)*Math.min(1,dt*8);a.y=a.by;a.gy=S*1.15*4*q*(1-q);a.gp=q>=1?0:.5*Math.cos(PI*q)*Math.sin(PI*q)*1.6;
  for(let i=0;i<4;i++){const o=i*9;ft[o]+=c*ds;ft[o+1]+=n*ds;ft[o+2]=H(ft[o],ft[o+1])+a.gy*.86;ft[o+6]=1}
  a.g1+=(listen(a)-a.g1)*Math.min(1,dt*9);a.g+=(a.g1-a.g)*Math.min(1,dt*9);if(q>=1)a.gy=a.gp=0;return true}
 if(a.pn>HEAR+LEAP+NOSE)a.pn=0;return false}

/* where its mouth comes down when it grazes: how far ahead of where it stands, as the head and neck are painted (beast) */
export function mouth(d,S){const B=frame(d),nk=d.neck*B.nl,hl=d.head*(B.hs||1),thg=Math.asin(clamp((.05-B.nbu-hl*Math.sin(B.graze))/nk,-1,Math.sin(B.up)));
 return(B.nbf*d.len+nk*Math.cos(thg)+hl*Math.cos(B.graze))*S}
/* WHAT IT EATS IN SNOW: when it comes to rest wanting to graze, it looks for the ground under its mouth. Where snow lies, it grazes only at a
   patch: one its herd has scraped open before, or else it scrapes a new one, and lowers its head when that is open. A muskox (bare) only grazes
   on ground the wind has blown bare. A hunter does not nose in the snow. food (fauna.js) holds the patches */
function wait(a,food){food.done(a);a.fd=1;a.snw=1}
export function feed(G,a,d,S,food){food.done(a);a.snw=0;if(!a.gz||d.nograze||a.tw)return;
 const m=mouth(d,S),mx=a.x+Math.cos(a.h)*m,mz=a.z+Math.sin(a.h)*m;if(food.snow(mx,mz)<.3)return;
 a.snw=1;const p=d.hunt?null:food.at(G,a,mx,mz)||(d.bare?null:food.dig(G,mx,mz,S));
 if(!p){a.gz=0;a.cr=0;return}
 food.use(a,p);a.cr=Math.min(a.cr,2);a.t=Math.max(0,.7-p.o)*6+1.5+5+rnd()*12}

/* THE PAINT. A stroke through three points, each given along the body, up, and to its right, in metres from where the animal stands;
   lift brings it toward the eye by that share of the animal's height, so that what lies on the body is painted over it */
let LY=null,OP=1,BT=0,SD=0,ID=0,OX=0,OY=0,OZ=0,FX=1,FZ=0,EX=0,EY=0,EZ=0,SH=0,ROT=0,SIT=0,RC=1,RS=0,PF=0,PU=0,TF=0,TU=0,QF=0,QU=0;
/* ONE THAT SITS UP: its trunk is turned about its hips (PF, PU) and moved (TF, TU), and all that is painted on the trunk with it (SIT); its legs stand in the world,
   and are painted with SIT off. turn: where a place on the trunk has gone */
function spin(f,u){const d=f-PF,e=u-PU;QF=PF+d*RC-e*RS+TF;QU=PU+d*RS+e*RC+TU}
function turn(f,u){if(ROT)spin(f,u);else{QF=f;QU=u}}
function K(f0,u0,s0,f1,u1,s1,f2,u2,s2,w,c1,c2,shape,dry,lift,op){const ex=EX*lift,ey=EY*lift,ez=EZ*lift;
 if(SIT){spin(f0,u0);f0=QF;u0=QU;spin(f1,u1);f1=QF;u1=QU;spin(f2,u2);f2=QF;u2=QU}
 put(LY,OX+FX*f0-FZ*s0+ex,OY+u0+f0*SH+ey,OZ+FZ*f0+FX*s0+ez,OX+FX*f1-FZ*s1+ex,OY+u1+f1*SH+ey,OZ+FZ*f1+FX*s1+ez,OX+FX*f2-FZ*s2+ex,OY+u2+f2*SH+ey,OZ+FZ*f2+FX*s2+ez,
  w,c1,c2,shape,BT,dry,OP*op,(SD+(ID++)*.0731)%1)}
const LF=new Float64Array(20),LU=new Float64Array(20),LS=new Float64Array(20),FF=new Float64Array(4),FU=new Float64Array(4),FS=new Float64Array(4);
const hh=(sd,i)=>{const v=Math.sin((sd*91+i)*12.9898)*43758.5453;return v-Math.floor(v)};

export function beast(Ly,op,bt,a,d,time){if(d.wint&&W.season==='winter')d=d._wd||(d._wd={...d,coat:d.wint,coat2:d.wint,_b:undefined,_wd:undefined});   /* a coat that turns white in winter */
 const S=d.size*a.s,B=frame(d),Lq=d.len,L=Lq*S,D=d.deep*(B.dk||1)*S,T=B.top,Bo=B.bot,hump=d.hump||0,kind=B.kind;
 LY=Ly;OP=op;BT=bt;SD=a.sd;FX=Math.cos(a.h);FZ=Math.sin(a.h);OX=a.x;OY=a.by+(a.gy||0);OZ=a.z;
 const vx=cam.x-a.x,vy=cam.y-a.by-S*.6,vz=cam.z-a.z,dist=Math.hypot(vx,vy,vz)||1;EX=vx/dist*S;EY=vy/dist*S;EZ=vz/dist*S;
 /* how large it stands on the picture: nb the masses of the body, n1 what shows from 16 px of body, n2 from 40 px */
 const ks=S/dist*.4663/Math.tan(cam.fov*PI/360),nb=smooth(.008,.013,ks),n1=smooth(.02,.036,ks),n2=smooth(.05,.09,ks);
 const side=-FZ*vx+FX*vz<0?-1:1;FRN=smooth(.75,.96,Math.abs(FX*vx+FZ*vz)/dist);   /* which flank is turned to the eye: 1 its right */
 /* THE LIGHT: the flank that is turned to the eye is in the sun, or it is the shaded one; what is under the body, and the legs of the far side, are darker */
 const y=a.by,sv=a.sv,Lm=lit(ONE,[SUNH[0]*.35,.75,SUNH[2]*.35],sv,y+S,.86),Lu=lit(ONE,[-SUNH[0]*.4,.1,-SUNH[2]*.4],sv*.3,y);
 const sun=.5+.5*side*(-FZ*SUNH[0]+FX*SUNH[2]),kn=lerp(.74,1.04,sun),kf=.64;
 const C=(al,k)=>cap([al[0]*Lm[0]*k,al[1]*Lm[1]*k,al[2]*Lm[2]*k]),Un=(al,k)=>[al[0]*Lu[0]*k,al[1]*Lu[1]*k,al[2]*Lu[2]*k];
 /* THE COAT. A coat with marks is the mix of its two pigments from afar; near by it is plain, and the marks are painted on it */
 const coat=d.mark?mix3(d.coat,d.coat2,(d.mark==='stripe'&&kind==='horse'?.48:.3)*(1-n1)):d.coat,two=   /* a zebra is half black: far off a grey, not a pale horse */d.mark?coat:d.pale?mul(coat,1.15):d.coat2;
 const bis=kind==='bison',gnu=kind==='gnu',capeA=bis?mul(mix3(d.coat,d.coat2,.9),1.2):coat,hindA=bis?mix3(d.coat,d.coat2,.35):coat,headA=bis?mul(d.coat,.6):gnu?mul(d.coat,.3):d.darkneck||coat,legA=d.legc||mul(d.coat,bis?.5:.68);
 const cb1=C(hindA,kn),cb2=C(bis?hindA:two,kn),cc1=C(capeA,kn),cc2=C(bis?mul(capeA,.8):two,kn),ch1=C(headA,kn),ch2=C(d.darkneck||bis||gnu?headA:two,kn),cl=C(legA,kn*.92),clf=C(legA,kf),cun=mix3(C(d.pale?mix3(d.coat,d.coat2,.5):hindA,kn*.66),Un(d.pale?mix3(d.coat,d.coat2,.5):hindA,.9),.22);
 const cfar1=C(hindA,kf),cfar2=C(capeA,kf),cdk=C(mul(headA,.32),kn),cpale=d.pale?C(d.coat2,kn):null;
 SH=a.pt+(a.gp||0)+(a.hu||0)*(B.swt||.1);const gal=a.gal||0;   /* one that swims lies in the water with its forehand high */
 /* THE LEGS: fold each from its root on the body to where its foot is */
 const ft=a.ft,si=B.sit?a.si||0:0,sit=si>.002?1:0;
 if(sit){const th=B.sita*si;RC=Math.cos(th);RS=Math.sin(th);PF=B.hind.rf*S;PU=B.hind.ru*S;TF=-B.sitb*si*S;TU=-B.sitd*si*S}ROT=SIT=sit;
 for(let i=0;i<4;i++){const o=i*9,fore=i&1,ch=fore?B.fore:B.hind,dxw=ft[o]-a.x,dzw=ft[o+1]-a.z,s=ft[o+6],q=s<1?Math.sin(PI*s):0;
  let f=(dxw*FX+dzw*FZ)/S,u=(ft[o+2]-OY)/S+B.lift*q*(1+2.2*gal)-f*SH;const rl=(i<2?-1:1)*B.lat*(fore?1:1.08);turn(ch.rf*S,ch.ru*S);const rf=QF/S,ru=QU/S;
  /* one that sits up takes its hands off the ground: onto its knees, or before its chest */
  if(fore&&sit&&B.hand){const hb=smooth(.05,.7,si);let tf,tu;if(B.hand==='knee'){tf=LF[(i-1)*5+1]/S+B.hgf;tu=LU[(i-1)*5+1]/S+B.hgu}else{turn((ch.rf+B.hgf)*S,(ch.ru+B.hgu)*S);tf=QF/S;tu=QU/S}f=lerp(f,tf,hb);u=lerp(u,tu,hb)}
  if(ch.plant)plant(ch,q*(1+.9*gal),rf,ru,f,u);else fold(ch,q*(1+.9*gal),rf,ru,f-(fore?.005:.012)*Lq+B.fh*.5*q,u+B.fh);
  for(let j=0;j<=ch.n;j++){LF[i*5+j]=JF[j]*S;LU[i*5+j]=JU[j]*S;LS[i*5+j]=lerp(rl,(-dxw*FZ+dzw*FX)/S,j/ch.n)*S}
  FF[i]=f*S;FU[i]=u*S;FS[i]=-dxw*FZ+dzw*FX}
 const far=nb<=0;
 /* THE BODY: a barrel from the rump to the chest */
 ID=0;{const q0=-.45,q1=-.02,q2=.4;K(-.49*L,(T(q0)+Bo(q0))*.5*S,0,q1*L,(T(q1)+Bo(q1))*.5*S,0,.44*L,(T(q2)+Bo(q2))*.5*S,0,(T(q1)-Bo(q1))*S*1.1,cb1,cb2,2,.25,0,1)}
 /* a muskox's long hair: its body reaches down over its legs */
 if(kind==='muskox')K(-.46*L,(Bo(-.45)+.03)*S,0,-.02*L,(Bo(0)+.02)*S,0,.43*L,(Bo(.4)+.03)*S,0,.24*S,cb1,cb1,2,.3,0,1);
 /* the hump over the shoulders */
 if(hump>.04){const wh=(.16+hump*.8)*S;K(-.1*L,(T(-.1)-.05)*S,0,.2*L,S-wh*.5,0,.47*L,(B.nbu+.02)*S,0,wh,cc1,cc2,2,.3,0,1)}
 /* THE NECK AND THE HEAD: up when it looks about, down in the grass when it grazes */
 const g=a.g,nk=d.neck*B.nl,hl=d.head*(B.hs||1),hd=B.hdd*hl,nbF=B.nbf*Lq,nbU=B.nbu,tha=B.up,thg=Math.asin(clamp((.05-nbU-hl*Math.sin(B.graze))/nk,-1,Math.sin(tha)));
 /* it nods as it walks, twice a stride; at a gallop once, the head going down as the fore feet land; a head carried high (hu: one that swims) */
 const hu=a.hu||0,nod=Math.sin(a.cl*2*TAU+1)*.03*Math.min(1,a.v*3/S)*(1-gal)-Math.cos(a.cl*TAU-.05*TAU)*.09*gal*(1-hu),sa=sit?B.sita*si:0,br=a.b||0,nib=br>.01?(reachUp(d,B,a.bu+.035*Math.sin(time*1.7+a.ph)*(1+Math.sin(time*.43+a.ph*3))),1):0,tha2=nib?lerp(tha,NT,br):tha,fa2=nib?lerp(B.face,NP,br):B.face,th=lerp(tha2,thg,g)+nod*(1-br)+hu*(Math.max(tha,B.swn||.92)-tha)-sa*B.sitn,ph=lerp(fa2,B.graze,g)+hu*((B.swf||-.12)-B.face)-sa,cf=Math.cos(ph),sf=Math.sin(ph);
 const pf=(nbF+nk*Math.cos(th))*S,pu=(nbU+nk*Math.sin(th))*S,HL=hl*S,HD=hd*S,c0f=pf+sf*HD*.3,c0u=pu-cf*HD*.3;   /* the poll, and the middle of the head below it */
 ID=4;{const sf0=(nbF-.09)*S,su0=(nbU-.04)*S,tf=c0f+cf*HL*.1,tu=c0u+sf*HL*.1,ax=tf-sf0,au=tu-su0,al=Math.hypot(ax,au)||1,ar=nk*S*.07*(1-g);
  K(sf0,su0,0,sf0+ax*.65-au/al*ar,su0+au*.65+ax/al*ar,0,sf0+ax*1.3,su0+au*1.3,0,B.nk*D,cc1,ch1,1,.25,0,1);
  if(B.head){HX0=c0f;HY0=c0u;HCF=cf;HSF=sf;HLN=HL;HDP=HD;HEAD[B.head](a,d,B,C,kn,side,ch1,ch2,headA,nb,n1,n2)}
  else{K(c0f-cf*HL*.12,c0u-sf*HL*.12,0,c0f+cf*HL*.5,c0u+sf*HL*.5,0,c0f+cf*HL*1.18,c0u+sf*HL*1.18,0,HD*1.05,ch1,ch2,1,.25,.02,1);
  if(B.mz>0)K(c0f+cf*HL*.62,c0u+sf*HL*.62,0,c0f+cf*HL*.82,c0u+sf*HL*.82,0,c0f+cf*HL*1.02,c0u+sf*HL*1.02,0,HD*B.mz,ch1,ch2,3,.3,.03,1)}}
 /* THE LEGS, each in two parts and a foot. From afar a leg is one line */
 SIT=0;for(let i=0;i<4;i++){const fore=i&1,b=i*5,n=fore?4:3,ju=fore?2:1,jm=ju+1,nearS=(i<2?-1:1)===side,c=nearS?cl:clf,cu=nearS?(fore?cc1:cb1):(fore?cfar2:cfar1);ID=10+i*6;
  if(far){K(LF[b+ju],LU[b+ju],LS[b+ju],LF[b+jm],LU[b+jm],LS[b+jm],FF[i],FU[i],FS[i],B.can*S*1.5,c,c,1,.3,0,1);continue}
  const xf=LF[b+jm]-LF[b+ju],xu=LU[b+jm]-LU[b+ju];
  K(LF[b+ju],LU[b+ju],LS[b+ju],LF[b+ju]+xf*.55,LU[b+ju]+xu*.55,(LS[b+ju]+LS[b+jm])*.5,LF[b+jm]+xf*.14,LU[b+jm]+xu*.14,LS[b+jm],(fore?B.arm:B.gask)*S,cu,c,1,.3,0,1);
  if(B.foot==='pad'){K(LF[b+ju]+xf*.35,LU[b+ju]+xu*.35,lerp(LS[b+ju],LS[b+jm],.35),LF[b+jm],LU[b+jm],LS[b+jm],FF[i]+B.can*S*.06,FU[i]-.02*S,FS[i],B.can*S*1.1,c,c,0,.1,0,1);
   K(FF[i]-B.can*S*.6,FU[i]+B.can*S*.2,FS[i],FF[i]+B.can*S*.05,FU[i]+B.can*S*.26,FS[i],FF[i]+B.can*S*.75,FU[i]+B.can*S*.2,FS[i],B.can*S*.46,c,c,2,.2,.005,1);continue}
  K(LF[b+jm],LU[b+jm],LS[b+jm],(LF[b+jm]+LF[b+n])*.5,(LU[b+jm]+LU[b+n])*.5,(LS[b+jm]+LS[b+n])*.5,LF[b+n],LU[b+n],LS[b+n],B.can*S,c,c,0,.3,0,1);
  if(B.foot==='paw')K(LF[b+n]-B.can*S*.3,LU[b+n],LS[b+n],FF[i]+B.can*S*.2,FU[i]+B.fh*S*.5,FS[i],FF[i]+B.can*S*1.1,FU[i]+B.fh*S*.3,FS[i],B.can*S*1.05,c,c,2,.3,0,1);
  else K(LF[b+n],LU[b+n],LS[b+n],(LF[b+n]+FF[i])*.5,(LU[b+n]+FU[i])*.5,FS[i],FF[i]+B.fh*S*.15,FU[i],FS[i],B.can*S*1.3,c,c,0,.3,0,1)}
 if(far){SIT=sit;return}
 /* the haunch and the shoulder of each side: they go with the leg under them */
 for(let sg=-1;sg<=1;sg+=2){const nearS=sg===side,hi=sg<0?0:2,fi=hi+1,wq=S*.3*d.deep*(B.dk||1)/.46;ID=40+(sg+1)*2;
  if(B.th){const w=wq*B.hq,f0=LF[hi*5],u0=LU[hi*5],f2=LF[hi*5+1],u2=LU[hi*5+1],s2=LS[hi*5+1];   /* a leg folded under it: the thigh, from the hip forward to the knee */
   K(f0-w*.3,u0+w*.22,sg*B.lat*S*.8,(f0+f2)*.5-w*.06,(u0+u2)*.5+w*.1,(sg*B.lat*S*.8+s2)*.5,f2+w*.16,u2-w*.1,s2,w,nearS?cb1:cfar1,nearS?cb2:cfar1,2,.3,0,nb)}
  else{const w=wq*B.hq,f0=-.33*L,u0=(T(-.33)-.02)*S,f2=LF[hi*5+2],u2=LU[hi*5+2],s2=LS[hi*5+2];   /* from the croup down the back of the thigh to the hock */
   K(f0,u0,sg*B.lat*S*.8,-.48*L+w*.42,lerp(T(-.45)*S,u2,.45),(sg*B.lat*S*.8+s2)*.5,f2+w*.05,u2+w*.1,s2,w,nearS?cb1:cfar1,nearS?cb2:cfar1,2,.3,0,nb)}
  {turn(.15*L,(T(.15)-.08)*S);const f0=QF,u0=QU,f2=LF[fi*5+2],u2=LU[fi*5+2],s2=LS[fi*5+2];
   K(f0,u0,sg*B.lat*S*.8,(f0+f2)*.5+.07*S*d.deep/.5,(u0+u2)*.5+.02*S,(sg*B.lat*S*.8+s2)*.5,f2,u2-.03*S,s2,wq*B.sq*.88,nearS?cc1:cfar2,nearS?cc2:cfar2,2,.3,0,nb)}}
 SIT=sit;
 /* the line of the back, in the light from above */
 ID=48;{const w=(T(0)-Bo(0))*S*.36;K(-.47*L,T(-.47)*S-w*.5,0,-.08*L,T(-.08)*S-w*.5,0,.32*L,T(.32)*S-w*.5,0,w,C(hindA,Math.min(kn*1.12,1.15)),cb2,2,.3,.01,nb)}
 /* the belly, in its own shade; the face, so that the head has a front as well as a side */
 ID=50;{const w=(T(0)-Bo(0))*S*.2;K(-.4*L,Bo(-.4)*S+w*.6,0,0,Bo(0)*S+w*.55,0,.38*L,Bo(.38)*S+w*.6,0,w,cun,cun,2,.45,.02,nb)}
 if(!B.head)K(c0f+cf*HL*.35-sf*HD*.5,c0u+sf*HL*.35+cf*HD*.5,0,c0f+cf*HL*.35,c0u+sf*HL*.35,0,c0f+cf*HL*.35+sf*HD*.5,c0u+sf*HL*.35-cf*HD*.5,0,HD*.9,ch1,ch2,3,.3,.01,nb);
 /* THE TAIL */
 {const t0=-.47*L,tu=(B.croup-.07)*S,sw=Math.sin(time*1.3+a.ph)*S*.04,tl=B.tail,ct=C(d.mane||mul(d.coat,.6),kn);ID=54;
  if(tl==='tuft'||tl==='thin')K(t0,tu,0,t0-.05*S,tu-(tl==='thin'?.14:.26)*S,sw,t0-.035*S,tu-(tl==='thin'?.3:.5)*S,sw*2,S*.035,ct,ct,1,.4,0,nb);
  else if(tl==='switch'){const fl=gal*S;   /* at a gallop it streams out behind */
   K(t0,tu,0,t0-.05*S-fl*.08,tu-.14*S+fl*.05,sw*.5,t0-.06*S-fl*.2,tu-.3*S+fl*.16,sw,S*.04,ct,ct,1,.4,0,nb);K(t0-.055*S-fl*.14,tu-.22*S+fl*.11,sw*.8,t0-.075*S-fl*.34,tu-.43*S+fl*.24,sw*1.5,t0-.06*S-fl*.52,tu-.64*S+fl*.3,sw*2,S*.075,ct,ct,2,.45,0,nb)}
  else if(tl==='hair')K(t0,tu,0,t0-.1*S,tu-.24*S,sw,t0-.07*S,tu-.62*S,sw*2,S*.13,ct,ct,1,.45,0,nb);
  else if(tl==='brush')K(t0+.03*S,tu-.03*S,0,t0-.2*S,tu-.14*S,sw,t0-.44*S,tu-.3*S,sw*2,D*.5,cb1,mul(cb1,1.2),2,.3,0,nb);
  else if(tl==='long')K(t0,tu,0,t0-.24*S,tu-.4*S,sw,t0-.46*S,tu-.3*S,sw*2,S*.06,cb1,cb1,0,.3,0,nb);
  else if(tl==='bob')K(t0+.04*S,tu+.01*S,0,t0-.035*S,tu-.04*S,sw*.4,t0-.07*S,tu-.15*S,sw*.8,S*.1,cb1,cb1,0,.3,0,nb)}
 if(n1<=0)return;
 /* NEAR BY. The pale rump and belly of the kinds that have them */
 if(d.pale){ID=62;K(-.5*L,(B.croup-.1)*S,0,-.5*L,(B.croup-.22)*S,0,-.46*L,(B.croup-.38)*S,0,D*.42,cpale,cpale,3,.4,.16,n1);
  K(-.32*L,(Bo(-.32)+.05)*S,0,0,(Bo(0)+.04)*S,0,.3*L,(Bo(.3)+.05)*S,0,D*.3,cpale,cpale,2,.5,.16,n1)}
 /* the short tail, pale under it on the kinds with a pale rump */
 if(B.tail==='flag'||B.tail==='stub'){const ct=d.pale?cpale:C(mul(d.coat,.72),kn),t0=-.47*L,tu=(B.croup-.07)*S,k=B.tail==='stub'?.5:1;ID=66;K(t0,tu,0,t0-.04*S*k,tu-.1*S*k,0,t0-.045*S*k,tu-.22*S*k,0,S*.04+D*.07,ct,ct,1,.4,.17,n1)}
 if(B.tail==='tuft'){const t0=-.47*L,tu=(B.croup-.07)*S,sw=Math.sin(time*1.3+a.ph)*S*.04;ID=67;K(t0-.04*S,tu-.42*S,sw*1.7,t0-.035*S,tu-.5*S,sw*2,t0-.03*S,tu-.6*S,sw*2.3,S*.075,cdk,cdk,2,.4,0,n1)}
 /* THE HEAD: ears, a dark nose, an eye */
 if(!B.head){const el=.42*hl*(d.ear||1)*B.ear*S,ce=C(mul(headA,.8),kn),bf=c0f-cf*HL*.03-sf*HD*.2,bu=c0u-sf*HL*.03+cf*HD*.2;ID=70;
  if(!d.ears)for(let s=-1;s<=1;s+=2){if(B.earup)K(bf,bu,s*HD*.2,bf-cf*el*.15-sf*el*.5,bu-sf*el*.15+cf*el*.5,s*(HD*.22+el*.2),bf-cf*el*.3-sf*(el*.95+HD*.25),bu-sf*el*.3+cf*(el*.95+HD*.25),s*(HD*.22+el*.38),el*.5,ch1,ce,1,.35,.03,n1);
   else K(bf,bu+HD*.1,s*HD*.25,bf-el*.1,bu+HD*.12,s*(HD*.25+el*.5),bf-el*.15,bu+HD*.08,s*(HD*.25+el*.95),el*.45,ch1,ce,1,.35,.03,n1)}
  ID=74;K(c0f+cf*HL*.84,c0u+sf*HL*.84,0,c0f+cf*HL*.93,c0u+sf*HL*.93,0,c0f+cf*HL*1.02,c0u+sf*HL*1.02,0,Math.max(HD*B.mz*.75,HD*.3),cdk,cdk,3,.4,.05,n1);
  K(c0f+cf*HL*.27-sf*HD*.16,c0u+sf*HL*.27+cf*HD*.16,side*HD*.2,c0f+cf*HL*.31-sf*HD*.16,c0u+sf*HL*.31+cf*HD*.16,side*HD*.2,c0f+cf*HL*.35-sf*HD*.15,c0u+sf*HL*.35+cf*HD*.15,side*HD*.2,HL*.085,cdk,cdk,3,.3,.06,n2)}
 /* hooves */
 if(B.foot==='hoof'){const chf=C(mul(legA,.4),kn);for(let i=0;i<4;i++){ID=80+i;K(FF[i]-B.fh*S*.1,FU[i]+B.fh*S*.6,FS[i],FF[i],FU[i]+B.fh*S*.3,FS[i],FF[i]+B.fh*S*.15,FU[i],FS[i],B.can*S*1.45,chf,chf,0,.3,.02,n1)}}
 if(kind==='elephant'){const cn=C([.6,.56,.5],kn);for(let i=0;i<4;i++){ID=84+i*3;for(let k=-1;k<=1;k++){const f=FF[i]+(k*.04+.05)*S;K(f,FU[i]+.006*S,FS[i],f,FU[i]+.02*S,FS[i],f,FU[i]+.034*S,FS[i],S*.028,cn,cn,3,.3,.05,n1)}}}
 extras(a,d,B,S,L,D,time,n1,n2,side,kn,C,{pf,pu,c0f,c0u,cf,sf,HL,HD,ph,g,nbF,nbU,ch1,cdk,coat,headA,cb1})}

/* A HEAD OF ITS OWN (a cat's here): painted from the skull out, in the head's own measure: x along the face in head lengths (0 under the poll, 1 the nose), y up
   from that line in head depths, z out to the side in head depths, and a width in head depths too. The masses first, then what lies across them, so that the head
   has its breadth from before; then what shows from near by */
let HX0=0,HY0=0,HCF=1,HSF=0,HLN=1,HDP=1,FRN=0;const BLACK=[.05,.045,.04];   /* FRN: how far the eye is before it or behind it, not beside it: there what lies across the head comes before what runs along it,
   and only there the dab across the muzzle is painted: from beside it that dab is a ring at the end of the nose */
function Hd(x0,y0,z0,x1,y1,z1,x2,y2,z2,w,c1,c2,shape,dry,lift,op){K(HX0+HCF*HLN*x0-HSF*HDP*y0,HY0+HSF*HLN*x0+HCF*HDP*y0,z0*HDP,HX0+HCF*HLN*x1-HSF*HDP*y1,HY0+HSF*HLN*x1+HCF*HDP*y1,z1*HDP,
 HX0+HCF*HLN*x2-HSF*HDP*y2,HY0+HSF*HLN*x2+HCF*HDP*y2,z2*HDP,w*HDP,c1,c2,shape,dry,lift,op)}
const HEAD={
 /* a cat: a round skull, a short blunt muzzle set low on it, a small dark nose, ears round and wide apart. A lynx has tufts on its ears and a ruff under its
    cheeks; a cheetah a dark line from the eye to the mouth; a tiger white cheeks and dark bars over the brow */
 cat(a,d,B,C,kn,side,ch1,ch2,headA,nb,n1,n2){const k=B.kind,lynx=k==='lynx',chee=k==='cheetah',tig=d.mark==='stripe',mz=B.mz,ck=C(BLACK,kn),cm=C(d.muz||mul(headA,1.25),kn),cr=C(mix3(headA,d.muz||headA,.55),kn),ce=C(mul(headA,lynx||tig?.4:.72),kn),mx=lynx||chee?.88:.97;ID=200;
  Hd(-.2,0,0,.2,.1,0,.7,-.03,0,1.04,ch1,ch2,2,.25,.02,1);
  Hd(.46,-.19,0,(.46+mx)*.5,-.2,0,mx,-.19,0,mz,mix3(ch1,cm,.4),cm,0,.3,.03,1);
  if(nb<=0)return;
  Hd(.3,0,-.5,.37,.04,0,.3,0,.5,1.1,ch1,ch2,3,.3,.012+.03*FRN,nb);Hd(mx-.17,-.21,-.29,mx-.11,-.2,0,mx-.17,-.21,.29,mz*.85,cm,cm,3,.3,.035+.02*FRN,nb*FRN);
  if(n1<=0)return;
  const eh=lynx?.92:.78;
  for(let s=-1;s<=1;s+=2){ID=206+(s+1)*4;
   Hd(.04,.28,s*.3,-.01,.3+(eh-.3)*.55,s*.4,-.05,eh,s*.43,lynx?.3:.36,ch1,ce,2,.35,.03,n1);
   if(lynx){const tf=d.bars?.6:1;Hd(-.045,eh-.06,s*.43,-.07,eh-.06+.16*tf,s*.44,-.1,eh-.06+.3*tf,s*.45,.075,ck,ck,1,.4,.035,n1);
    Hd(.36,-.08,s*.38,.27,-.34,s*.5,.16,-.58,s*.46,.7,ch1,cr,2,.4,.026,n1);if(n2>0)Hd(.25,-.3,s*.53,.2,-.42,s*.53,.15,-.55,s*.49,.07,ce,ce,1,.4,.03,n2)}
   }
  ID=216;Hd(mx-.1,.0,0,mx-.04,-.03,0,mx+.015,-.1,0,.19,ck,ck,2,.4,.05,n1);
  if(n2<=0)return;
  for(let s=-1;s<=1;s+=2){Hd(.45,.13,s*.31,.48,.135,s*.32,.51,.12,s*.31,.09,ck,ck,3,.3,.06,n2);
   if(chee)Hd(.52,.08,s*.31,.65,-.08,s*.3,.78,-.28,s*.26,.065,ck,ck,1,.3,.06,n2);
   if(tig)Hd(.33,-.24,s*.47,.27,-.34,s*.5,.22,-.47,s*.46,.06,ck,ck,1,.3,.035,n2)}
  if(tig)for(let i=0;i<3;i++)Hd(.06+i*.13,.4,-.2,.09+i*.13,.47,0,.06+i*.13,.4,.2,.065,ck,ck,2,.3,.04,n2)},
 /* a dog (wolf, fox, jackal): a skull with a stop before it, a long muzzle that tapers to a dark nose, pricked ears, larger on the small kinds. A hyena on the same
    skull: a blunt dark muzzle and round ears */
 dog(a,d,B,C,kn,side,ch1,ch2,headA,nb,n1,n2){const hy=B.kind==='hyena',ck=C(BLACK,kn),cm=C(d.muz||mul(headA,hy?.42:1.18),kn),ce=C(mul(headA,hy?.6:.5),kn),mw=B.mz*(hy?1:lerp(.82,1,clamp((d.size-.4)/.4,0,1))),
   ek=(d.ear||clamp(1.75-d.size*1.2,.9,1.45))*B.ear;ID=200;
  Hd(-.2,0,0,.14,.1,0,.54,-.03,0,.98,ch1,ch2,2,.25,.02,1);
  if(hy)Hd(.3,-.08,0,.64,-.12,0,.98,-.16,0,mw*1.5,mix3(ch1,cm,.45),cm,0,.3,.03,1);else Hd(.3,-.06,0,.66,-.1,0,1,-.15,0,mw*1.55,ch1,cm,0,.3,.03,1);
  if(nb<=0)return;
  Hd(.22,0,-.46,.28,.04,0,.22,0,.46,1.02,ch1,ch2,3,.3,.012+.03*FRN,nb);Hd(.8,-.17,-.2,.86,-.17,0,.8,-.17,.2,mw*.8,cm,cm,3,.3,.035+.02*FRN,nb*FRN);
  if(n1<=0)return;
  for(let s=-1;s<=1;s+=2){ID=206+(s+1)*2;
   if(hy)Hd(.04,.22,s*.36,0,.45,s*.46,-.03,.7,s*.5,.44,ch1,ce,2,.35,.03,n1);else Hd(.06,.2,s*.26,0,.28+.4*ek,s*.36,-.05,.28+.72*ek,s*.4,.36,ch1,ce,2,.35,.03,n1)}
  ID=212;Hd(.94,-.1,0,.99,-.14,0,1.04,-.22,0,.17,ck,ck,2,.4,.05,n1);
  if(n2>0)for(let s=-1;s<=1;s+=2)Hd(.37,.1,s*.33,.4,.105,s*.34,.43,.09,s*.33,.085,ck,ck,3,.3,.06,n2)},
 /* a pig: one long wedge from the high poll down to a flat disc of a snout, ears that stand up at the back; a boar's tusks turn up from the lower jaw (tusk in nature.js:
    1 the grown male's, 2 a warthog's, long and on both sexes) */
 pig(a,d,B,C,kn,side,ch1,ch2,headA,nb,n1,n2){const ck=C(BLACK,kn),cd=C(mul(headA,.62),kn),ce=C(mul(headA,.7),kn),eh=.3+.6*(d.ear||1)*B.ear;ID=200;
  Hd(-.24,.03,0,.3,0,0,1.06,-.2,0,1.08,ch1,ch2,1,.25,.02,1);
  Hd(.4,-.14,0,.72,-.18,0,1.01,-.22,0,B.mz*.8,ch1,cd,0,.3,.03,1);
  if(nb<=0)return;
  Hd(.14,.02,-.48,.2,.05,0,.14,.02,.48,1.06,ch1,ch2,3,.3,.012+.03*FRN,nb);Hd(.97,-.22,-.19,1,-.22,0,.97,-.22,.19,.4,cd,cd,3,.3,.035+.02*FRN,nb*FRN);
  if(n1<=0)return;
  for(let s=-1;s<=1;s+=2){ID=206+(s+1)*2;Hd(.05,.22,s*.3,-.03,.48,s*.4,-.1,eh,s*.44,.3,ch1,ce,2,.35,.03,n1)}
  ID=212;Hd(1,-.06,0,1.01,-.22,0,1,-.38,0,.09,cd,cd,0,.4,.045,n1*(1-FRN));
  if(n2<=0)return;
  for(let s=-1;s<=1;s+=2)Hd(.3,.14,s*.36,.33,.145,s*.37,.36,.13,s*.36,.075,ck,ck,3,.3,.06,n2);
  if(d.tusk>1||(d.tusk&&a.male&&a.s>.8)){const iv=C([.8,.76,.62],kn),t=d.tusk>1?1.6:1;ID=218;for(let s=-1;s<=1;s+=2)Hd(.74,-.34,s*.26,.76,-.34+.14*t,s*(.3+.1*t),.7,-.34+.3*t,s*(.3+.16*t),.07,iv,iv,1,.3,.05,n2)}},
 /* a bear: a broad skull, a short muzzle set low before it, paler on the black bears, small round ears wide apart. A polar bear's head is longer and has no stop */
 bear(a,d,B,C,kn,side,ch1,ch2,headA,nb,n1,n2){const pol=d.latin==='Ursus maritimus',ck=C(BLACK,kn),cm=C(d.muz||mul(headA,1.15),kn),ce=C(mul(headA,.75),kn);ID=200;
  Hd(-.26,0,0,.14,.1,0,.66,-.03,0,1.08,ch1,ch2,2,.25,.02,1);
  if(pol)Hd(.25,-.03,0,.64,-.08,0,1,-.13,0,B.mz*1.7,ch1,cm,0,.3,.03,1);else Hd(.46,-.1,0,.72,-.13,0,.96,-.16,0,B.mz*1.6,mix3(ch1,cm,.5),cm,0,.3,.03,1);
  if(nb<=0)return;
  Hd(.24,0,-.54,.3,.04,0,.24,0,.54,1.12,ch1,ch2,3,.3,.012+.03*FRN,nb);Hd(.8,-.18,-.25,.85,-.18,0,.8,-.18,.25,B.mz*.9,cm,cm,3,.3,.035+.02*FRN,nb*FRN);
  if(n1<=0)return;
  for(let s=-1;s<=1;s+=2){ID=206+(s+1)*2;Hd(0,.36,s*.42,-.02,.46,s*.47,-.04,.56,s*.5,.3,ch1,ce,3,.35,.03,n1)}
  ID=212;Hd(.9,-.08,0,.95,-.11,0,.99,-.18,0,.2,ck,ck,2,.4,.05,n1);
  if(n2>0)for(let s=-1;s<=1;s+=2)Hd(.42,.1,s*.3,.45,.105,s*.31,.48,.09,s*.3,.07,ck,ck,3,.3,.06,n2)},
 /* a hare: a long head with a full cheek, a large eye set high on its side, and long ears with black tips: up when it looks about, laid back as it feeds or goes */
 hare(a,d,B,C,kn,side,ch1,ch2,headA,nb,n1,n2){const ck=C(BLACK,kn),er=clamp(.75-a.g*.6-a.walk*.3+(a.si||0)*.7,0,1),el=.42*(d.ear||2.3)/B.hdd,ce=C(mul(headA,.8),kn);ID=200;
  Hd(-.2,.02,0,.22,.12,0,.74,-.05,0,1.02,ch1,ch2,2,.25,.02,1);
  Hd(.46,-.06,0,.7,-.08,0,.94,-.12,0,B.mz,ch1,ch2,0,.3,.03,1);
  if(nb<=0)return;
  /* the ears: the one on the far side a little before the other, so that both show from beside it */
  for(let s=-1;s<=1;s+=2){const ea=Math.min(2,lerp(1.45,.05,er)-Math.atan2(HSF,HCF))-(s===side?0:.22),ex=-Math.sin(ea)*B.hdd*el,ey=Math.cos(ea)*el,z0=s*.22,z2=s*(.22+.22*er),lf=s===side?.03:.004;ID=204+(s+1)*2;
   Hd(.02,.3,z0,.02+ex*.5-.03*er,.3+ey*.5+.05*(1-er),(z0+z2)*.5,.02+ex,.3+ey,z2,.42,ch1,ce,2,.3,lf,nb);
   if(n1>0)Hd(.02+ex*.82,.3+ey*.82,lerp(z0,z2,.82),.02+ex*.91,.3+ey*.91,lerp(z0,z2,.91),.02+ex,.3+ey,z2,.22,ck,ck,2,.35,lf+.006,n1)}
  ID=210;Hd(.3,0,-.48,.36,.04,0,.3,0,.48,1.1,ch1,ch2,3,.3,.012+.03*FRN,nb);Hd(.8,-.1,-.28,.86,-.1,0,.8,-.1,.28,B.mz,ch1,ch2,3,.3,.035+.02*FRN,nb*FRN);
  if(n1<=0)return;
  for(let s=-1;s<=1;s+=2)Hd(.36,.2,s*.42,.41,.2,s*.43,.46,.19,s*.42,.19,ck,ck,3,.3,.06,n1);
  Hd(.88,.04,0,.925,.0,0,.96,-.07,0,.15,C(mul(headA,.45),kn),ck,2,.4,.05,n2)},
 /* a monkey: a round head of fur about a bare face that slopes from the brow to the mouth (a macaque's is red or pink); a baboon's muzzle is long and dark, under a heavy brow */
 ape(a,d,B,C,kn,side,ch1,ch2,headA,nb,n1,n2){const bab=B.kind==='baboon',ck=C(BLACK,kn),cf=C(d.face||mul(headA,.6),kn),cf2=C(mul(d.face||mul(headA,.6),.8),kn);ID=200;
  Hd(-.26,.04,0,.14,.14,0,.62,0,0,1.04,ch1,ch2,2,.25,.02,1);
  /* the bare face is flat on the front of the head: narrow from beside it, broad from before it */
  if(bab)Hd(.4,-.08,0,.72,-.14,0,1.02,-.2,0,.5,cf,cf2,0,.3,.03,1);else{Hd(.46,.22,0,.56,-.03,0,.6,-.32,0,lerp(.22,.62,FRN),cf,cf2,2,.3,.03,1);Hd(.5,-.15,0,.61,-.19,0,.71,-.25,0,.3,cf,cf2,0,.3,.032,1)}
  if(nb<=0)return;
  Hd(.12,.05,-.5,.18,.1,0,.12,.05,.5,1.12,ch1,ch2,3,.3,.012+.03*FRN,nb);
  if(bab)Hd(.9,-.19,-.21,.95,-.19,0,.9,-.19,.21,.46,cf,cf2,3,.3,.035+.02*FRN,nb*FRN);
  if(n1<=0)return;
  /* a baboon's brow; small ears at the sides of the head; the eyes, close together */
  ID=206;if(bab)Hd(.36,.25,-.3,.43,.29,0,.36,.25,.3,.13,C(mul(headA,.55),kn),ch1,0,.35,.04+.02*FRN,n1);
  for(let s=-1;s<=1;s+=2){Hd(.14,.12,s*.48,.12,.03,s*.52,.14,-.07,s*.48,.12,cf2,cf2,2,.35,.022,n1);
   Hd(.49,.1,s*.15,.52,.1,s*.16,.55,.09,s*.15,.1,ck,ck,3,.3,.07,n1)}
  if(n2<=0)return;
  if(bab)Hd(.93,-.13,0,.98,-.15,0,1.02,-.2,0,.16,ck,ck,2,.4,.05,n2)},
 /* a marmot: a broad blunt head, dark over the crown and pale about the nose, small round ears set low */
 marmot(a,d,B,C,kn,side,ch1,ch2,headA,nb,n1,n2){const ck=C(BLACK,kn),cm=C(d.muz||mul(headA,1.3),kn),cd=C(mul(headA,.42),kn);ID=200;
  Hd(-.22,0,0,.26,.1,0,.84,-.03,0,1.04,ch1,ch2,2,.25,.02,1);
  Hd(.52,-.08,0,.74,-.1,0,.95,-.12,0,B.mz,ch1,cm,0,.3,.03,1);
  if(nb<=0)return;
  Hd(.28,0,-.5,.34,.04,0,.28,0,.5,1.1,ch1,ch2,3,.3,.012+.03*FRN,nb);Hd(.78,-.1,-.3,.83,-.1,0,.78,-.1,.3,B.mz*.9,cm,cm,3,.3,.035+.02*FRN,nb*FRN);
  if(n1<=0)return;
  ID=206;Hd(-.1,.33,0,.26,.4,0,.64,.2,0,.36,cd,cd,2,.35,.035,n1);Hd(.2,.34,-.3,.26,.38,0,.2,.34,.3,.3,cd,cd,3,.35,.03+.02*FRN,n1);
  for(let s=-1;s<=1;s+=2)Hd(.02,.1,s*.47,0,.18,s*.52,-.02,.26,s*.48,.15,ch1,cd,2,.35,.03,n1);
  Hd(.9,-.03,0,.935,-.06,0,.965,-.11,0,.2,ck,ck,2,.4,.05,n1);
  if(n2>0)for(let s=-1;s<=1;s+=2)Hd(.42,.14,s*.42,.455,.14,s*.43,.49,.13,s*.42,.12,ck,ck,3,.3,.06,n2)},
 /* a raccoon dog: a broad face with long fur at the cheeks, a short pointed muzzle, pale, and over each eye a dark patch that runs down and back to the cheek; pale above
    the eyes, small round ears */
 tanuki(a,d,B,C,kn,side,ch1,ch2,headA,nb,n1,n2){const ck=C(d.mask||BLACK,kn),cm=C(d.muz||mul(headA,1.5),kn),cd=C(mul(headA,.4),kn);ID=200;
  Hd(-.22,.02,0,.2,.12,0,.66,-.02,0,1.04,ch1,ch2,2,.25,.02,1);
  Hd(.44,-.1,0,.68,-.14,0,.94,-.19,0,B.mz,mix3(ch1,cm,.5),cm,0,.3,.03,1);
  if(nb<=0)return;
  Hd(.24,-.02,-.58,.3,.03,0,.24,-.02,.58,1.08,ch1,ch2,3,.3,.012+.03*FRN,nb);Hd(.72,-.16,-.22,.78,-.16,0,.72,-.16,.22,B.mz*.9,cm,cm,3,.3,.035+.02*FRN,nb*FRN);
  if(n1<=0)return;
  ID=206;Hd(.3,.3,-.32,.37,.34,0,.3,.3,.32,.2,cm,cm,3,.35,.03+.02*FRN,n1);
  for(let s=-1;s<=1;s+=2){Hd(.54,.12,s*.2,.42,.02,s*.4,.24,-.22,s*.54,.22,ck,ck,2,.35,.04+.012*FRN,n1);
   Hd(.02,.3,s*.36,-.02,.47,s*.44,-.05,.62,s*.44,.3,ch1,cd,2,.35,.03,n1)}
  Hd(.86,-.11,0,.9,-.135,0,.94,-.18,0,.17,ck,ck,2,.4,.05,n1)},
 /* a muskox: a broad head carried low in its long hair, pale about the nose */
 muskox(a,d,B,C,kn,side,ch1,ch2,headA,nb,n1,n2){const ck=C(BLACK,kn),cm=C(d.muz||mul(headA,3),kn);ID=200;
  Hd(-.2,0,0,.3,.07,0,.82,-.02,0,1.04,ch1,ch2,2,.25,.02,1);
  Hd(.6,-.04,0,.82,-.05,0,1.03,-.06,0,B.mz,ch1,cm,0,.3,.03,1);
  if(nb<=0)return;
  Hd(.3,0,-.5,.35,.03,0,.3,0,.5,1.1,ch1,ch2,3,.3,.012+.03*FRN,nb);Hd(.9,-.06,-.28,.95,-.06,0,.9,-.06,.28,B.mz,cm,cm,3,.3,.035+.02*FRN,nb*FRN);
  if(n2<=0)return;
  ID=206;for(let s=-1;s<=1;s+=2)Hd(.5,.12,s*.4,.53,.12,s*.41,.56,.11,s*.4,.09,ck,ck,3,.3,.06,n2);
  Hd(.97,.02,-.14,1,-.02,0,.97,.02,.14,.12,ck,ck,2,.4,.05+.02*FRN,n2)}};

/* a wildebeest: a lank black mane along the neck and over the withers, a pale beard down its throat (the white-bearded ones of East Africa),
   dark stripes down its neck and shoulders */
function gnuCoat(a,d,B,S,L,D,n1,n2,kn,C,h){const{pf,pu,c0f,c0u,cf,sf,HL,HD}=h,T=B.top,Bo=B.bot,cm=C(d.mane||[.035,.032,.03],kn),cbd=C(d.beard||mul(h.headA,.7),kn),sd=a.sd;
 const wf=.24*L,wu=(T(.24)-.03)*S,mf=(wf+pf)*.5,mu=(wu+pu)*.5+D*B.nk*.02;ID=110;
 K(.08*L,(T(.08)-.01)*S,0,.17*L,(T(.17)-.005)*S,0,wf+S*.03,wu+S*.005,0,S*.04,cm,cm,1,.45,.05,n1);
 K(wf,wu,0,mf,mu,0,pf-HL*.02,pu+HL*.02,0,S*.045,cm,cm,1,.45,.05,n1);
 K(wf+S*.02,wu-S*.05,0,mf+S*.01,mu-S*.05,0,pf-HL*.04,pu-HL*.08,0,S*.09,cm,C(mul(d.coat,.45),kn),2,.5,.045,n1);
 /* the beard: from the jaw, and on down the throat */
 const nf=(h.nbF-.09)*S,nu=(h.nbU-.04)*S,jf=c0f+cf*HL*.1,ju=c0u+sf*HL*.1,nx=jf-nf,ny=ju-nu,nl=Math.hypot(nx,ny)||1;ID=114;   /* rooted in the neck, along its under side */
 {const P=(t,dn)=>{const o=D*B.nk*.3*(1-.4*t)+dn;return[nf+nx*t+ny/nl*o,nu+ny*t-nx/nl*o]},[f0,u0]=P(.2,-S*.03),[f1,u1]=P(.62,S*.065),[f2,u2]=P(1.04,-S*.015);
  K(f0,u0,0,f1,u1,0,f2,u2,0,S*.075,cbd,cbd,2,.55,.05,n1*(1-(a.hu||0)))}
 /* the stripes */
 const cs=C(mul(d.coat,.5),kn);ID=140;for(let i=0;i<7;i++){const q=lerp(.0,.4,i/6)+(hh(sd,i)-.5)*.03,t=T(q)*S,b=Bo(q)*S,ln=lerp(.5,.72,hh(sd,i+9));
  K(q*L+.01*L,t-.03*S,0,q*L,lerp(t,b,ln*.5),0,q*L-.012*L,lerp(t,b,ln),0,D*lerp(.04,.065,hh(sd,i+17)),cs,cs,2,.25,.16,n2*(1-(a.hu||0)))}}   /* not on one that swims: they would stand out of the water */

/* a plains zebra: its stripes lie round the body, not in its middle plane: each runs from the spine out over the flank to the belly, so that it is striped from behind and from above
   as well. Narrow and upright on the barrel, fanning forward at the shoulder; over the haunch they leave the spine, bend back and run level to the buttock; bars across the legs down
   to the hooves; the neck's stripes run up through a short upright mane; a dark muzzle. Every other stripe comes with n1 and the ones between with n2, the first growing narrower as
   those come: far off there are few, and the brush thins them to a grey. The flank turned from the eye is left out (vis), each stroke keeps its own seed */
function zebraCoat(a,d,B,S,L,D,n1,n2,side,kn,C,h){const{pf,pu,c0f,c0u,cf,sf,HL,HD}=h,T=B.top,Bo=B.bot,sd=a.sd,hu=a.hu||0,dry=1-hu,cm=C(d.coat2,kn),cfar=C(d.coat2,.64),hw=S*.13,el=(-FZ*EX+FX*EZ)/S,eu=EY/S,w1=lerp(1,.62,n2);
 /* the mane's line from the withers to the poll, and the neck's from its root to the head */
 const wf=.22*L+.06*S,wu=(T(.22)-.02)*S,ex=pf-HL*.02,ey=pu+HL*.04,mx=(wf+ex)*.5-D*B.nk*.05,my=(wu+ey)*.5+D*B.nk*.05,gx=2*mx-.5*(wf+ex),gy=2*my-.5*(wu+ey),ml=Math.hypot(ex-wf,ey-wu)||1,mnx=-(ey-wu)/ml,mny=(ex-wf)/ml;
 const nf=h.nbF*S,nu=h.nbU*S,ax=c0f-nf,ay=c0u-nu,al=Math.hypot(ax,ay)||1,px=-ay/al,py=ax/al,nw=D*B.nk*.5,mh=S*.05;
 {const cg=C(mix3(d.coat,d.coat2,.3),kn),o=S*.022;ID=390;K(wf+mnx*o,wu+mny*o,0,mx+mnx*o,my+mny*o,0,ex+mnx*o,ey+mny*o,0,S*.06,cg,cg,0,.45,.05,n1)}
 for(let sg=-1;sg<=1;sg+=2){const vis=smooth(-.12,.22,sg*el+eu*.7);if(vis<=0)continue;const lf=.06+.1*vis,o1=n1*vis,o2=n2*vis,k0=sg>0?1:0;
  /* the barrel; one that swims: no further down than the water */
  for(let i=0;i<11;i++){const op=i&1?o2:o1;if(op<=0)continue;const q=lerp(.27,-.09,i/10)+(hh(sd,i)-.5)*.012,t=T(q)*S,b=lerp(Bo(q),lerp(T(q),Bo(q),.3),hu)*S,dx=((q-.1)*(q>.1?.5:.2)+(hh(sd,i+9)-.5)*.02)*L;ID=300+i*2+k0;
   K(q*L,t-.004*S,sg*hw*.12,q*L+dx*.35,lerp(t,b,.45),sg*hw,q*L+dx,lerp(t,b,q>.1?.93:1),sg*hw*.7,D*(i&1?.042:.07*w1)*(.85+.3*hh(sd,i+17)),cm,cm,1,.25,lf,op)}
  /* the haunch */
  for(let i=0;i<7;i++){const op=(i&1?o2:o1)*dry;if(op<=0)continue;const v=i/6,q0=lerp(-.125,-.18,v),f0=q0*L,u0=lerp(T(q0),lerp(T(q0),Bo(q0),.78),v)*S,f2=lerp(-.41,-.45,Math.sin(v*PI))*L,u2=lerp(B.croup-.07,B.croup-.5,v)*S;ID=340+i*2+k0;
   K(f0,u0,sg*hw*lerp(.15,1,Math.min(1,v*2.5)),lerp(f0,f2,.45),lerp(u0,u2,.72),sg*hw*1.05,f2,u2,sg*hw*.3,D*(i&1?.07:.12*w1)*(.85+.3*hh(sd,i+30)),cm,cm,2,.25,lf,op)}
  /* the shoulder: three that fork off before the first of the barrel, down to the breast */
  for(let k=0;k<3;k++){const op=(k&1?o2:o1)*dry;if(op<=0)continue;const f0=(.32+k*.02)*L,u0=(.88-k*.1)*S,f2=(.45-k*.01)*L,u2=(.7-k*.09)*S;ID=330+k*2+k0;K(f0,u0,sg*hw*.9,(f0+f2)*.5,(u0+u2)*.5+.01*S,sg*hw,f2,u2,sg*hw*.35,D*(k&1?.045:.075*w1),cm,cm,2,.25,lf,op)}
  /* the neck, each stripe from the top of the mane to the throat */
  for(let i=0;i<11;i++){const op=i&1?o2:o1;if(op<=0)continue;const t=lerp(.09,.97,i/10)+(hh(sd,i+40)-.5)*.02,v=1-t,m0=wf*v*v+gx*2*v*t+ex*t*t+mnx*mh,m1=wu*v*v+gy*2*v*t+ey*t*t+mny*mh,r=nw*lerp(1,.55,t)*.92,tx=nf+ax*t-px*r,ty=nu+ay*t-py*r;ID=360+i*2+k0;
   K(m0,m1,0,(m0+tx)*.5+ax/al*D*.03,(m1+ty)*.5+ay/al*D*.03,sg*S*.06*lerp(1,.65,t),tx,ty,sg*S*.02,D*(i&1?.045:.075*w1)*(.85+.3*hh(sd,i+52)),cm,cm,1,.25,lf+.005,op)}
  /* the cheek */
  if(o2>0)for(let k=0;k<4;k++){const x=.08+k*.15,hx=c0f+cf*HL*x,hy=c0u+sf*HL*x,r=HD*.45*(1-.35*x);ID=440+k*2+k0;K(hx-sf*r,hy+cf*r,0,hx+cf*HL*.03,hy+sf*HL*.03,sg*HD*.3,hx+sf*r*.8,hy-cf*r*.8,sg*HD*.12,HL*.045,cm,cm,2,.3,.045,o2)}}
 /* bars across the legs, bowed outward so that they show from before and from behind too; the legs of the far side in its shade */
 for(let i=0;i<4;i++){const fore=i&1,b=i*5,ju=fore?2:1,jm=ju+1,n=fore?4:3,sg=i<2?-1:1,c=sg===side?cm:cfar,o=(sg===side?1:.75)*dry;if(o<=0)continue;
  for(let k=0;k<5;k++){const op=(k&1?n2:n1)*o;if(op<=0)continue;const t=.08+k*.2,cx=lerp(LF[b+ju],LF[b+jm],t),cy=lerp(LU[b+ju],LU[b+jm],t),cs=lerp(LS[b+ju],LS[b+jm],t),w=(fore?B.arm:B.gask)*S*.5*(1-.55*t);ID=400+i*10+k;
   K(cx-w,cy+w*.2,cs,cx,cy,cs+sg*w*.7,cx+w,cy+w*.2,cs,w*(k&1?.3:.5*w1),c,c,2,.3,.04,op)}
  if(n2>0)for(let k=0;k<3;k++){const t=.2+k*.3,cx=lerp(LF[b+jm],LF[b+n],t),cy=lerp(LU[b+jm],LU[b+n],t),cs=lerp(LS[b+jm],LS[b+n],t),w=B.can*S*.6;ID=405+i*10+k;K(cx-w,cy,cs,cx,cy,cs+sg*w,cx+w,cy,cs,w*.55,c,c,0,.3,.03,n2*o)}}
 /* bars across the breast, where the eye is before it */
 {const o=n1*smooth(.25,.7,(FX*EX+FZ*EZ)/S)*dry;if(o>0)for(let k=0;k<3;k++){const u=(.58+k*.085)*S;ID=452+k;K(.43*L,u,-hw*.85,.47*L,u+.01*S,0,.43*L,u,hw*.85,D*.07*w1,cm,cm,2,.3,.1,o)}}
 /* the dark muzzle; the dark line along the spine, where the eye is over it */
 ID=450;K(c0f+cf*HL*.87,c0u+sf*HL*.87,0,c0f+cf*HL*.95,c0u+sf*HL*.95,0,c0f+cf*HL*1.03,c0u+sf*HL*1.03,0,HD*B.mz*.74,cm,cm,3,.35,.055,n1);
 {const o=n1*smooth(.15,.6,eu);if(o>0)K(-.46*L,T(-.46)*S,0,-.1*L,T(-.1)*S,0,.26*L,T(.26)*S,0,D*.05,cm,cm,2,.3,.17,o)}}

/* dark rings along a long tail (a tiger's, a cheetah's), and its dark tip: where the tail's stroke runs */
function rings(B,S,L,time,a,cm,n1){const t0=-.47*L,tu=(B.croup-.07)*S,sw=Math.sin(time*1.3+a.ph)*S*.04,ax=t0,ay=tu,mx=t0-.24*S,my=tu-.4*S,bx=t0-.46*S,by=tu-.3*S;
 for(let k=0;k<5;k++){const u=k<4?.3+k*.18:.98,v=1-u,cx=ax*v*v+(2*mx-.5*(ax+bx))*2*v*u+bx*u*u,cy=ay*v*v+(2*my-.5*(ay+by))*2*v*u+by*u*u,cz=sw*2*u*u+(2*sw-sw)*2*v*u;K(cx-S*.012,cy,cz,cx,cy,cz,cx+S*.012,cy,cz,S*(k<4?.058:.07),cm,cm,3,.3,.03,n1)}}
/* a lynx, a bobcat: a black tip to the bobbed tail, dark flecks over the back and the thighs, and the bobcat's barred legs */
function lynxCoat(a,d,B,S,L,D,time,n1,n2,side,kn,C){const T=B.top,Bo=B.bot,cf=C(d.fleck||mul(d.coat,.4),kn),ck=C(BLACK,kn),sd=a.sd,t0=-.47*L,tu=(B.croup-.07)*S,sw=Math.sin(time*1.3+a.ph)*S*.04;ID=170;
 K(t0-.055*S,tu-.09*S,sw*.5,t0-.065*S,tu-.125*S,sw*.7,t0-.072*S,tu-.16*S,sw*.8,S*.1,ck,ck,0,.35,.012,n1);
 if(n2<=0)return;const n=d.bars?30:22,w=D*.085;
 for(let i=0;i<n;i++){const q=lerp(-.46,.4,hh(sd,i)),v=lerp(.2,.9,hh(sd,i+20)),u=lerp(Bo(q),T(q),v)*S;K(q*L-w*.3,u,0,q*L,u+w*.04,0,q*L+w*.3,u,0,w*(.7+.5*hh(sd,i+40)),cf,cf,3,.3,.16,n2*.85)}
 for(let i=0;i<4;i++){const b=i*5,ju=i&1?2:1,nearS=(i<2?-1:1)===side;if(!nearS||!(d.bars||!(i&1)))continue;for(let k=0;k<3;k++){const t=.15+k*.3,cx=lerp(LF[b+ju],LF[b+ju+1],t),cy=lerp(LU[b+ju],LU[b+ju+1],t),cs=lerp(LS[b+ju],LS[b+ju+1],t),w2=(i&1?B.arm:B.gask)*S*.45*(1-.5*t);
   K(cx-w2,cy+w2*.25,cs,cx,cy,cs,cx+w2,cy+w2*.25,cs,w2*.6,cf,cf,2,.3,.04,n2)}}}
/* a hare: its scut, white, and dark on top where its kind has that */
function hareCoat(a,d,B,S,L,n1,kn,C){const t0=-.45*L,tu=(B.top(-.45)-.06)*S,cw=C(d.scutw||[.8,.78,.74],kn);ID=170;
 K(t0+.1*S,tu-.05*S,0,t0+.01*S,tu+.02*S,0,t0-.07*S,tu+.1*S,0,S*.12,cw,cw,2,.35,.01,n1);
 if(d.scut){const ct=C(d.scut,kn);K(t0+.09*S,tu-.01*S,0,t0+.01*S,tu+.055*S,0,t0-.06*S,tu+.125*S,0,S*.06,ct,ct,2,.35,.02,n1)}}
/* a monkey: its tail, and the bare skin under it. A baboon carries its tail up from the root and lets the rest hang; a rhesus macaque's hangs, a Japanese macaque has a stub.
   One that sits has it on the ground behind it */
function apeCoat(a,d,B,S,L,D,time,n1,kn,C,cb1){const bab=B.kind==='baboon',si=a.si||0,sw=Math.sin(time*1.1+a.ph)*S*.03*(1-si),tl=d.tail===0?.14:bab?1:.62,gr=a.by-OY+.03*S;ID=170;
 turn(-.47*L,(B.croup-.06)*S);const f0=QF,u0=QU,was=SIT;SIT=0;
 if(bab){const f1=f0-lerp(.1,.16,si)*S,u1=lerp(u0+.12*S,gr+.03*S,si),f2=f0-lerp(.15,.45,si)*S,u2=lerp(u0-.3*S,gr,si);
  K(f0+.03*S,u0-.02*S,0,(f0+f1)*.5-.02*S,(u0+u1)*.5+.03*S*(1-si),sw*.3,f1,u1,sw*.5,S*.06,cb1,cb1,0,.3,0,1);K(f1+.01*S,u1+.01*S,sw*.5,(f1+f2)*.5-.05*S,(u1+u2)*.5+.04*S,sw,f2,u2,sw*1.6,S*.05,cb1,cb1,1,.3,0,1)}
 else{const f2=f0-lerp(.2,.5,si)*S*tl,u2=lerp(u0-.52*S*tl,Math.max(gr,u0-.52*S*tl),si);K(f0+.03*S,u0,0,f0-.14*S*tl,lerp(u0-.12*S*tl,(u0+u2)*.5-.02*S,si),sw*.5,f2,u2,sw*1.5,S*(tl<.3?.07:.05),cb1,cb1,tl<.3?0:1,.3,0,1)}
 SIT=was;
 if(d.face&&n1>0){const cr=C(mul(d.face,.85),kn);ID=174;K(-.485*L,(B.croup-.14)*S,0,-.49*L,(B.croup-.2)*S,0,-.475*L,(B.croup-.27)*S,0,D*.2,cr,cr,2,.4,.02,n1)}}
/* a short bushy tail (a marmot's, a raccoon dog's), dark at its end; under one that sits upright it lies on the ground */
function bushTail(a,d,B,S,L,D,time,n1,kn,C,cb1){const si=B.sit?a.si||0:0,sw=Math.sin(time*1.2+a.ph)*S*.03*(1-si),tan=B.kind==='tanuki',ln=(tan?.62:.75)*S,gr=a.by-OY+.04*S,ct=C(mul(d.coat,.3),kn);ID=170;
 turn(-.46*L,(B.top(-.46)-.1)*S);const f0=QF,u0=QU,was=SIT;SIT=0;const f2=f0-ln*(tan?.5:.95),u2=lerp(u0-ln*(tan?.85:.2),gr,si),f1=(f0+f2)*.5-ln*.06,u1=(u0+u2)*.5+ln*(tan?0:.08)*(1-si);
 K(f0+.06*S,u0+.02*S,0,f1,u1,sw*.5,f2,u2,sw*1.4,D*(tan?.5:.42),cb1,mul(cb1,.8),2,.3,0,1);
 if(n1>0)K(lerp(f1,f2,.55),lerp(u1,u2,.55),sw,lerp(f1,f2,.8),lerp(u1,u2,.8),sw*1.2,f2,u2,sw*1.4,D*(tan?.3:.26),ct,ct,2,.35,.012,n1);SIT=was}
/* a raccoon dog: dark along the back and across the shoulders, a dark throat and chest */
function tanukiCoat(a,d,B,S,L,D,n1,kn,C){const T=B.top,Bo=B.bot,ck=C(mul(d.coat,.4),kn),cc=C(d.mask||BLACK,kn);ID=176;
 K(-.36*L,(T(-.36)-.06)*S,0,-.05*L,(T(-.05)-.05)*S,0,.26*L,(T(.26)-.06)*S,0,D*.14,ck,ck,2,.4,.02,n1*.8);
 K(.22*L,(T(.22)-.05)*S,0,.25*L,lerp(Bo(.25),T(.25),.6)*S,0,.29*L,lerp(Bo(.29),T(.29),.3)*S,0,D*.14,ck,ck,1,.4,.02,n1*.8);
 K(.36*L,(Bo(.36)+.06)*S,0,.42*L,(Bo(.42)+.05)*S,0,.47*L,(Bo(.45)+.12)*S,0,D*.22,cc,cc,2,.4,.015,n1)}
/* a muskox: long hair that hangs from its flanks nearly to the ground, a pale saddle behind the hump, and horns that come down beside the cheeks from a broad base and turn up at the tip */
function muskoxCoat(a,d,B,S,L,D,n1,n2,side,kn,C,cb1){const T=B.top,Bo=B.bot,sd=a.sd,cs=C(d.saddle||mul(d.coat2,2.4),kn),ch=C(mul(d.coat,.8),kn),fl=side*B.lat*S*1.15;ID=170;
 K(-.32*L,(T(-.32)-.07)*S,0,-.15*L,(T(-.15)-.06)*S,0,.02*L,(T(.02)-.08)*S,0,D*.3,cs,cs,3,.25,.03,n1);
 for(let i=0;i<11;i++){const q=lerp(-.45,.43,i/10)+(hh(sd,i)-.5)*.03,sway=Math.sin(a.cl*TAU*2+i*1.3)*.012*S*Math.min(1,a.v*2/S),top=lerp(Bo(q),T(q),.55)*S,bot=(.11+.09*hh(sd,i+9))*S;
  K(q*L,top,fl*.6,q*L-.01*S+sway*.5,(top+bot)*.5,fl,q*L-.025*S+sway,bot,fl,D*(.3+.12*hh(sd,i+20)),cb1,i%2?cb1:ch,1,.3,.012,n1)}}
/* what a kind has besides: horns and antlers, a mane, a beard, a trunk, the marks of its coat */
function extras(a,d,B,S,L,D,time,n1,n2,side,kn,C,h){const{pf,pu,c0f,c0u,cf,sf,HL,HD}=h,T=B.top,Bo=B.bot,kind=B.kind,grown=a.male&&a.s>.8;
 /* a place on the skull: back (-) or forward along the animal, up, and out to the side, turning with the head as it is lowered */
 const dr=h.ph-B.face,cr=Math.cos(dr),sr=Math.sin(dr),X=(x,y)=>pf+(x*cr-y*sr)*HL,Y=(x,y)=>pu+(x*sr+y*cr)*HL;
 const horn=(x0,y0,z0,x1,y1,z1,x2,y2,z2,w,c,shape)=>{for(let s=-1;s<=1;s+=2)K(X(x0,y0),Y(x0,y0),s*z0*HL,X(x1,y1),Y(x1,y1),s*z1*HL,X(x2,y2),Y(x2,y2),s*z2*HL,w,c,c,shape,.4,.04,n1)};
 if(d.horn){const dark=C([.1,.085,.07],1),pale=C([.42,.34,.24],1);ID=90;
  if(kind==='bison')horn(.02,-.08,.26,.02,.04,.5,-.02,.3,.44,HL*.11,dark,1);
  else if(kind==='ox'&&d.horn>1)horn(0,.02,.1,-.06,-.04,.62,-.1,.36,.8,HL*.17,dark,1);
  else if(kind==='ox')horn(0,.1,.1,-.3,.5,.16,-.62,.92,.2,HL*.09,dark,1);
  else if(kind==='gnu'){const m=a.male?1:.84,dark=C([.05,.045,.04],kn);horn(.03,.03,.07,.04,-.03,.26*m,.05,-.1,.44*m,HL*.16,dark,1);horn(.05,-.1,.42*m,.04,.08*m,.58*m,-.07,.36*m,.44*m,HL*.11,dark,1)}   /* out and down from the boss, then up and in */
  else if(kind==='muskox'){const base=C(d.boss||[.4,.36,.28],kn);horn(-.03,.05,.06,-.06,-.16,.46,.08,-.5,.5,HL*.22,base,1);horn(.06,-.46,.5,.2,-.6,.56,.36,-.4,.62,HL*.09,dark,1)}
  else if(d.horn>1){if(d.latin.startsWith('Ovis'))horn(0,.12,.12,-.5,.3,.42,-.2,-.22,.5,HL*.2,pale,1);else horn(0,.12,.1,-.5,.78,.26,-1.05,.42,.42,HL*.13,pale,1)}
  else if(kind==='goat')horn(.02,.1,.1,0,.5,.14,-.2,.62,.18,HL*.07,dark,1);
  else horn(.02,.1,.1,-.2,.62,.3,-.1,1.2,.2,HL*.07+.012,dark,1)}
 if(d.antler&&grown){const ac=C([.36,.3,.21],kn),wa=S*.025+.02;ID=96;
  if(d.antler==='palm'){horn(-.02,.06,.14,-.08,.3,.5,-.1,.55,.85,wa*1.4,ac,0);horn(-.5,.6,.9,-.1,.62,1.0,.36,.74,.9,HL*.34,ac,2);horn(-.3,.66,.95,-.38,.9,1.0,-.42,1.1,1.0,wa,ac,1);horn(.1,.68,.95,.16,.9,1.0,.24,1.08,1.0,wa,ac,1);horn(.3,.7,.9,.42,.86,.95,.52,1.0,.95,wa,ac,1)}
  else{horn(-.02,.1,.14,-.35,.85,.5,.05,1.45,.7,wa,ac,1);horn(-.18,.6,.4,.08,.75,.5,.34,1.0,.5,wa*.8,ac,1);horn(-.22,.9,.55,-.4,1.1,.62,-.52,1.38,.62,wa*.75,ac,1);horn(0,.2,.16,.2,.3,.2,.4,.52,.22,wa*.75,ac,1)}}
 /* the neck from the withers to the poll, for what grows along it */
 const wf=.22*L,wu=(T(.22)-.02)*S;
 if(kind==='gnu')gnuCoat(a,d,B,S,L,D,n1,n2,kn,C,h);else if(kind==='lynx')lynxCoat(a,d,B,S,L,D,time,n1,n2,side,kn,C);else if(kind==='hare')hareCoat(a,d,B,S,L,n1,kn,C);else if(B.tail==='ape')apeCoat(a,d,B,S,L,D,time,n1,kn,C,h.cb1);else if(B.tail==='bush'){bushTail(a,d,B,S,L,D,time,n1,kn,C,h.cb1);if(kind==='tanuki')tanukiCoat(a,d,B,S,L,D,n1,kn,C)}
 else if(kind==='muskox')muskoxCoat(a,d,B,S,L,D,n1,n2,side,kn,C,h.cb1);
 else if(d.mane&&!(kind==='horse'&&d.mark)){const cm=C(d.mane,kn);ID=110;   /* not a zebra's: zebraCoat paints its mane, striped */K(wf+S*.06,wu,0,(wf+S*.06+pf)*.5-D*B.nk*.05,(wu+pu)*.5+D*B.nk*.05,0,pf-HL*.02,pu+HL*.04,0,S*.07,cm,cm,0,.45,.05,n1);
  if(kind==='horse'&&!d.mark)K(pf-HL*.05,pu+HL*.08,0,pf+cf*HL*.18-sf*HD*.3,pu+sf*HL*.18+cf*HD*.3,side*HD*.1,pf+cf*HL*.36-sf*HD*.2,pu+sf*HL*.36+cf*HD*.2,side*HD*.15,S*.06,cm,cm,1,.5,.07,n1)}
 if(kind==='bison'||(kind==='goat'&&d.horn>1&&d.latin.startsWith('Capra'))){const cbd=C(mul(h.headA,.7),kn),bf=c0f+cf*HL*.72+sf*HD*.32,bu=c0u+sf*HL*.72-cf*HD*.32,ln=HL*(kind==='bison'?.5:.3);ID=114;
  K(bf,bu,0,bf-HL*.03,bu-ln*.5,0,bf-HL*.02,bu-ln,0,HL*(kind==='bison'?.3:.16),cbd,cbd,1,.5,.03,n1)}
 /* a bison's wool: over the brow, and down the forelegs */
 if(kind==='bison'){const cw=C(mul(h.headA,.8),kn);ID=116;K(pf-HL*.2,pu-HL*.05,0,pf+HL*.02,pu+HL*.1,0,pf+cf*HL*.3-sf*HD*.35,pu+sf*HL*.3+cf*HD*.35,0,HL*.5,cw,cw,3,.4,.04,n1)}
 if(d.ruff&&grown){const crf=C(d.ruff,kn);ID=118;K(wf+S*.05,wu-D*.1,0,(wf+pf)*.5+S*.02,(wu+pu)*.5-D*.12,0,c0f-HL*.05,c0u-HD*.55,0,D*.95,crf,mul(crf,1.25),3,.35,.05,n1)}
 if(d.trunk){const sw=Math.sin(time*.5+a.ph)*S*.05,c1=h.ch1,iv=C([.8,.76,.62],1),tf=c0f+cf*HL*.95,tu=c0u+sf*HL*.95;ID=120;
  K(c0f+cf*HL*.5,c0u+sf*HL*.5,0,tf+HL*.14,(tu+S*.12)*.5,sw*.5,tf+HL*.04+sw,S*.1,0,S*.125,c1,mul(c1,.9),1,.3,.02,1);
  K(tf+HL*.04+sw,S*.11,0,tf+HL*.1+sw,S*.05,0,tf+HL*.2+sw,S*.085,0,S*.045,c1,c1,1,.3,.02,n1);
  K(pf-HL*.16,pu-HL*.03,0,pf+HL*.04,pu+HL*.05,0,pf+cf*HL*.3+HL*.2,pu+sf*HL*.3+HL*.04,0,HL*.3,C(mul(h.headA,1.16),kn),c1,2,.3,.03,n1);
  for(let s=-1;s<=1;s+=2)K(tf-HL*.1,tu+HL*.12,s*HD*.2,tf+HL*.14,tu-HL*.12,s*HD*.26,tf+HL*.42,tu-HL*.06,s*HD*.3,S*.035,iv,iv,1,.3,.05,n1)}
 if(d.ears){const ce=C(mul(h.headA,1.3),kn),cs=C(mul(h.headA,.55),kn);ID=124;for(let s=-1;s<=1;s+=2){K(pf-HL*.04,pu+HL*.03,s*HD*.4,pf-HL*.52,pu-HL*.3,s*HD*.7,pf-HL*.26,pu-HL*.98,s*HD*.5,HL*.66,ce,mul(ce,.8),2,.3,s===side?.08:-.02,1);
   if(s===side)K(pf+HL*.02,pu+HL*.08,s*HD*.4,pf-HL*.14,pu-HL*.36,s*HD*.56,pf-HL*.12,pu-HL*.84,s*HD*.5,HL*.07,cs,cs,1,.4,.09,n1)}}
 if(kind==='giraffe'){const co=C(mul(d.coat2,.8),kn);ID=126;for(let s=-1;s<=1;s+=2)K(X(-.05,.1),Y(-.05,.1),s*HD*.2,X(-.1,.3),Y(-.1,.3),s*HD*.22,X(-.14,.5),Y(-.14,.5),s*HD*.24,HL*.1,co,co,0,.3,.04,n1)}
 if(kind==='moose'){const cbl=C(mul(d.coat,.8),kn);ID=128;K(c0f+cf*HL*.3+sf*HD*.5,c0u+sf*HL*.3-cf*HD*.5,0,c0f+cf*HL*.3+sf*HD*.5,c0u+sf*HL*.3-cf*HD*.5-HL*.2,0,c0f+cf*HL*.3+sf*HD*.5+HL*.02,c0u+sf*HL*.3-cf*HD*.5-HL*.42,0,HL*.14,cbl,cbl,1,.5,.03,n1)}
 /* THE MARKS of the coat, in its second pigment: stripes, spots, or the patches of a giraffe, each animal its own */
 if(d.mark){const cm=C(d.coat2,kn),sd=a.sd,nf=h.nbF*S,nu=h.nbU*S,nx=c0f-nf,ny=c0u-nu,nl=Math.hypot(nx,ny)||1,px=-ny/nl,py=nx/nl,nw=D*B.nk*.5;ID=140;
  if(d.mark==='stripe'&&kind==='horse')zebraCoat(a,d,B,S,L,D,n1,n2,side,kn,C,h);
  else if(d.mark==='stripe'){const n=11,tig=kind==='cat';
   if(tig){const m=17;for(let i=0;i<m;i++){const r1=hh(sd,i),r2=hh(sd,i+9),r3=hh(sd,i+23),r4=hh(sd,i+31),q=lerp(-.47,.43,(i+.1+r1*.8)/m),t=T(q)*S,b=Bo(q)*S,down=r3>.28,
      a0=down?0:lerp(.45,.68,r2),a1=down?lerp(.38,.9,r2):.97,y0=lerp(t,b,a0)-(down?.012*S:0),y1=lerp(t,b,a1),lean=((q<-.15?-.11:q>.2?.07:-.02)*(a1-a0)+(r4-.5)*.05)*L,bow=(r1-.5)*.07*L,w=D*lerp(.045,.105,r4);
     K(q*L,y0,0,q*L+lean*.5+bow,(y0+y1)*.5,0,q*L+lean,y1,0,w,cm,cm,down?1:2,.25,.16,n1);
     if(down&&r1>.6)K(q*L+lean*.4+bow*.8,lerp(y0,y1,.4),0,q*L+lean*.7+bow+D*.06,lerp(y0,y1,.68),0,q*L+lean+D*.13,lerp(y0,y1,.96),0,w*.5,cm,cm,1,.25,.16,n1)}
    rings(B,S,L,time,a,cm,n1)}
   else for(let i=0;i<n;i++){const q=lerp(-.46,.42,i/(n-1))+(hh(sd,i)-.5)*.03,ln=(q-.0)*-.1*L,t=T(q)*S,b=lerp(Bo(q),lerp(T(q),Bo(q),.3),a.hu||0)*S;   /* one that swims: no further down than the water */K(q*L+ln*.4,t-.01*S,0,q*L,(t+b)*.5,0,q*L-ln,b+.03*(t-b),0,D*.1*(.8+.5*hh(sd,i+9)),cm,cm,2,.25,.16,n1)}
   for(let i=0;i<5;i++){const t=.16+i*.17+(tig?(hh(sd,i+50)-.5)*.09:0),cx=nf+nx*t,cy=nu+ny*t,w=nw*lerp(1,.55,t)*(tig?.6+.5*hh(sd,i+55):1);K(cx-px*w,cy-py*w,0,cx+nx/nl*D*.04,cy+ny/nl*D*.04,0,cx+px*w,cy+py*w,0,D*(tig?.06:.085),cm,cm,2,.25,.16,n1)}
   for(let i=0;i<4;i++){const b=i*5,ju=i&1?2:1,nearS=(i<2?-1:1)===side;if(!nearS)continue;for(let k=0;k<3;k++){const t=.2+k*.3,cx=lerp(LF[b+ju],LF[b+ju+1],t),cy=lerp(LU[b+ju],LU[b+ju+1],t),cs=lerp(LS[b+ju],LS[b+ju+1],t),w=(i&1?B.arm:B.gask)*S*.5*(1-.6*t);
     K(cx-w,cy+w*.25,cs,cx,cy,cs,cx+w,cy+w*.25,cs,w*.7,cm,cm,2,.3,.04,n1)}}}
  else{const pa=d.mark==='patch',chee=kind==='cheetah',n=pa?16:chee?(n2>0?70:26):20,w=D*(pa?.28:chee?.07:.13);
   for(let i=0;i<n;i++){const q=chee?lerp(-.47,.43,(i*.618034+hh(sd,i)*.3)%1):lerp(-.46,.42,hh(sd,i)),v=lerp(chee?.1:.14,chee?.92:.86,chee?(i*.754878+hh(sd,i+20)*.25)%1:hh(sd,i+20)),u=lerp(Bo(q),T(q),v)*S,e=chee?.55:.3;K(q*L-w*e,u,0,q*L,u+w*.04,0,q*L+w*e,u,0,w*(.75+.5*hh(sd,i+40)),cm,cm,3,.3,.16,n1)}
   if(pa){for(let i=0;i<7;i++){const t=.08+i*.13,o=(i%2-.5)*nw*.7,cx=nf+nx*t+px*o,cy=nu+ny*t+py*o;K(cx-w*.2,cy,0,cx,cy,0,cx+w*.2,cy,0,w*.72,cm,cm,3,.3,.16,n1)}
    for(let i=0;i<4;i++){const b=i*5,ju=i&1?2:1,nearS=(i<2?-1:1)===side;if(!nearS)continue;for(let k=0;k<2;k++){const t=.2+k*.45,cx=lerp(LF[b+ju],LF[b+ju+1],t),cy=lerp(LU[b+ju],LU[b+ju+1],t),cs=lerp(LS[b+ju],LS[b+ju+1],t);K(cx-w*.15,cy,cs,cx,cy,cs,cx+w*.15,cy,cs,w*.5,cm,cm,3,.3,.04,n1)}}}
   /* a cheetah: spots down the thighs and the shoulders, and dark rings toward the end of its tail */
   if(chee){ID=190;for(let i=0;i<4;i++){const b=i*5,ju=i&1?2:1,nearS=(i<2?-1:1)===side;if(!nearS)continue;for(let k=0;k<4;k++){const t=-.25+k*.3,o=(hh(sd,i*4+k+60)-.5)*(i&1?B.arm:B.gask)*S*.7,cx=lerp(LF[b+ju],LF[b+ju+1],t)+o,cy=lerp(LU[b+ju],LU[b+ju+1],t),cs=lerp(LS[b+ju],LS[b+ju+1],t);K(cx-w*.2,cy,cs,cx,cy,cs,cx+w*.2,cy,cs,w*.6,cm,cm,3,.3,.04,n1)}}
    rings(B,S,L,time,a,cm,n1)}}}}
