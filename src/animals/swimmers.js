// The birds on the water: swans, geese, ducks, loons, grebes, coots and pelicans: how each kind is built, how it paddles and feeds, and
// how it is painted.
// A kind is built on one of a few frames (a swan, a goose, a dabbling duck, a diving duck, an eider, a loon, a grebe, a coot, a pelican):
// how long its body is and how high it rides on the water, how its stern and tail are carried, how long its neck is and how it is held,
// its head and its bill. Only what is above the water is seen: the paint of the body is cut where it meets the surface (FLOAT in brush.js),
// so that a bird that floats low, one that tips up to feed and one that dives all meet the water in one line.
// It steers like a boat: it turns only as it travels, never on the spot. Where it has paddled the water keeps a soft wake for a while; where
// it dives, or comes up, or tips up, rings go out.
import {TAU,SEA,lerp,smooth,mul,mix3} from '../world/world.js';
import {put,lie} from '../paint/brush.js';
import {lit,SUNH,cam,LIGHT} from '../paint/paint.js';

const rnd=Math.random,PI=Math.PI,clamp=(x,a,b)=>x<a?a:x>b?b:x,ONE=[1,1,1],ez=x=>x*x*(3-2*x);
const cap=c=>{const m=Math.max(c[0],c[1],c[2]);if(m>1.2){const k=1.2/m;c[0]*=k;c[1]*=k;c[2]*=k}return c};
const hh=(sd,i)=>{const v=Math.sin((sd*91+i)*12.9898)*43758.5453;return v-Math.floor(v)};

/* THE FRAMES. All in shares of the kind's size (nature.js: its length from the tip of the bill to the tip of the tail).
   bl, bh, bw: the body's length, how high it stands out of the water (how low the bird floats), half its width; stern: how high the stern
   is carried, in shares of bh (less than 0: it lies in the water); tl, tup: the tail's length and how steeply it is cocked;
   nbf, nbu: where the neck leaves the body (along it, in shares of bl, and up, in shares of bh); nl: how long the neck is; nw, nt: how thick
   at the base and under the head; up, rest: where the head is when it looks about and when it rests, from the base of the neck (forward,
   up); bow: how far the neck is bent out when it is shorter than its length (a swan's S); kink: how far each half of it bends besides;
   hl, hd: the head's length and depth; bk, bkw: the bill's length and its depth at the base; bill: its form; face: which way the head
   points (0 level, less: down); pace: how fast it paddles (times the root of its size, in m/s: the pace the real one swims at when it goes somewhere, a mallard 0.5 m/s, a swan 0.7, a loon 0.7); turn: how fast it may turn at that pace (rad/s);
   chase: under water it chases fish (else it feeds on the bottom); feed: how it feeds (upend: tips up, the tail in the air; dabble: the bill on the surface; dive: goes under; scoop: a pelican's bill and
   pouch through the water); nod: how far the head goes to and fro with each stroke of the feet (a coot) */
const BASE={bl:.6,bh:.17,bw:.13,stern:.45,tl:.08,tup:.35,nbf:.34,nbu:.6,nl:.13,nw:.13,nt:.11,up:[.07,.15],rest:[.03,.08],bow:.1,kink:.03,
 hl:.14,hd:.11,bk:.11,bkw:.035,bill:'duck',face:-.12,pace:.65,turn:.7,feed:'upend',nod:0};
const BUILD={dabbler:{},
 swan:{bl:.6,bh:.17,bw:.14,stern:.9,tl:.06,tup:.55,nbf:.4,nbu:.6,nl:.5,nw:.065,nt:.035,up:[.1,.4],rest:[-.12,.17],bow:.55,kink:.1,hl:.08,hd:.045,bk:.085,bkw:.03,bill:'swan',face:-.45,pace:.55,turn:.5},
 goose:{bl:.56,bh:.19,bw:.12,stern:.5,tl:.07,tup:.35,nbf:.38,nbu:.6,nl:.3,nw:.065,nt:.045,up:[.05,.28],rest:[.02,.14],bow:.25,kink:.05,hl:.09,hd:.06,bk:.07,bkw:.03,bill:'goose',face:-.15,pace:.64,feed:'dabble'},
 diver:{bl:.62,bh:.13,bw:.15,stern:-.1,tl:.07,tup:.05,nbf:.34,nl:.11,nw:.13,nt:.11,up:[.06,.13],rest:[.02,.07],bow:0,kink:0,hl:.15,hd:.12,bk:.09,bkw:.04,face:-.08,pace:.72,feed:'dive'},
 eider:{bl:.64,bh:.15,bw:.16,stern:.15,tl:.06,tup:.2,nbf:.34,nl:.11,nw:.13,nt:.11,up:[.06,.12],rest:[.02,.07],bow:0,kink:0,hl:.16,hd:.09,bk:.1,bkw:.045,bill:'wedge',face:-.22,pace:.78,feed:'dive'},
 loon:{bl:.7,bh:.09,bw:.12,stern:-.2,tl:.03,tup:0,nbf:.36,nbu:.5,nl:.16,nw:.095,nt:.07,up:[.08,.12],rest:[.04,.07],bow:.1,kink:.02,hl:.12,hd:.068,bk:.12,bkw:.025,bill:'dagger',face:-.02,pace:.8,turn:.55,feed:'dive',chase:1},
 grebe:{bl:.5,bh:.13,bw:.13,stern:.25,tl:0,tup:0,nbf:.38,nbu:.6,nl:.3,nw:.045,nt:.035,up:[.04,.3],rest:[0,.13],bow:.15,kink:.05,hl:.1,hd:.055,bk:.11,bkw:.02,bill:'dagger',face:-.05,pace:.8,feed:'dive',chase:1},
 coot:{bl:.62,bh:.2,bw:.14,stern:.45,tl:.04,tup:.3,nbf:.36,nbu:.6,nl:.13,nw:.11,nt:.09,up:[.06,.14],rest:[.03,.09],bow:.1,kink:.02,hl:.13,hd:.09,bk:.07,bkw:.035,bill:'coot',face:-.1,pace:.7,feed:'dive',nod:.5},
 pelican:{bl:.5,bh:.2,bw:.14,stern:.3,tl:.05,tup:.2,nbf:.36,nbu:.6,nl:.24,nw:.085,nt:.065,up:[.0,.17],rest:[-.05,.12],bow:.6,kink:.06,hl:.07,hd:.055,bk:.3,bkw:.05,bill:'pouch',face:-.38,pace:.52,turn:.5,feed:'scoop'}};
/* which frame a kind is built on, by its genus; and what a genus has besides */
const KIND={Cygnus:'swan',Alopochen:'goose',Dendrocygna:'goose',Anas:'dabbler',Spatula:'dabbler',Aix:'dabbler',Aythya:'diver',Bucephala:'diver',Clangula:'diver',
 Somateria:'eider',Gavia:'loon',Podiceps:'grebe',Fulica:'coot',Pelecanus:'pelican'};
/* a whistling duck: a duck that stands tall on the water, its neck upright and as thick as a duck's, a large head; an Egyptian goose: a thick neck of middle length, a small head, the stern high */
const GEN={Dendrocygna:{bl:.58,nl:.24,nw:.09,nt:.07,up:[.05,.215],rest:[.03,.12],bow:.12,kink:.03,bh:.18,stern:.3,tl:.04,hl:.12,hd:.085,bk:.085,bkw:.034,bill:'duck',face:-.1},
 Alopochen:{nl:.25,nw:.09,nt:.062,up:[.05,.235],rest:[.02,.12],bow:.2,kink:.04,bh:.2,stern:.6,hl:.1,hd:.07,bk:.065,bkw:.036},
 Aix:{hd:.09,stern:.6},
 Spatula:{bk:.11,bkw:.03},
 Bucephala:{hd:.13,hl:.14,bk:.07},
 Clangula:{bk:.06,hd:.09},
 Aythya:{hd:.11}};
function build(d){const g=d.latin.split(' ')[0],kind=KIND[g]||'dabbler',B={...BASE,...BUILD[kind],...(GEN[g]||{}),kind,genus:g};
 /* the swans that carry the neck straight; the bill a red-throated loon holds a little up */
 if(d.straight){B.bow=.08;B.kink=.03;B.face=-.12;B.up=[.05,.44]}
 if(d.upbill)B.face=.12;
 /* what one kind has of its own: a pintail's longer neck */
 if(d.fr)Object.assign(B,d.fr);
 return B}
const frame=d=>d._s||(d._s=build(d));
export const swimFrame=frame;

/* THE POSE, from how it feeds (pm, and how far: g), how alert it is (al), how far into a dive (dv) and the nod of its head.
   Out in ps, along the bird and up from the water, in shares of its size: 0 the body's tilt (less than 0: breast down); 1 how far it has
   gone down; 2,3 the base of the neck; 4,5 the middle of the neck; 6,7 the back of the head; 8 which way the head points */
function solve(ps,B,pm,g,al,dv,nod){
 const ke=ez(g),kd=ez(dv),kh=ez(Math.min(1,dv*2.5));
 let tau=0;if(pm==='upend')tau=-1.3*ke;tau-=.3*kd;
 const lift=-kd*(B.up[1]+B.hd*1.6+B.bh+.05)*1.1,ce=Math.cos(tau),se=Math.sin(tau);
 const bx=B.nbf*B.bl,by=B.nbu*B.bh,Bf=bx*ce-by*se,Bu=bx*se+by*ce+lift;
 /* the head looks about, or rests on the shoulders */
 let Pf=Bf+lerp(B.rest[0],B.up[0],al)+nod,Pu=Bu+lerp(B.rest[1],B.up[1],al),ph=lerp(B.face-.15,B.face,al);
 if(ke>0){
  /* tipped up: the neck goes on along the body, down into the water. Dabbling: the bill on the surface in front. Scooping: the bill under it */
  let qf,qu,qp;
  if(pm==='upend'){qf=Bf+ce*B.nl*.85;qu=Bu+se*B.nl*.85;qp=tau-.25}
  else if(pm==='scoop'){qf=Bf+B.nl*.6;qu=B.hd*.2;qp=-1.05}
  else{qf=Bf+B.nl*.72;qu=B.hd*.55;qp=-.55}
  Pf=lerp(Pf,qf,ke);Pu=lerp(Pu,qu,ke);ph=lerp(ph,qp,ke)}
 /* into a dive: the head goes down to the water first, and the body follows it under */
 if(kh>0){Pf=lerp(Pf,Bf+B.nl*.7,kh);Pu=lerp(Pu,lift+B.hd*.3,kh);ph=lerp(ph,-.4,kh)}
 /* the neck is shorter than its length: the middle of it is bent out to the side bow says */
 const cx=Pf-Bf,cy=Pu-Bu,c=Math.hypot(cx,cy)||1e-6,off=Math.sqrt(Math.max(0,B.nl*B.nl*.25-c*c*.25))*B.bow;
 ps[0]=tau;ps[1]=lift;ps[2]=Bf;ps[3]=Bu;ps[4]=(Bf+Pf)*.5-cy/c*off;ps[5]=(Bu+Pu)*.5+cx/c*off;ps[6]=Pf;ps[7]=Pu;ps[8]=ph}

/* WHAT IT DOES. It rests, its head on its shoulders or looking about; it feeds as its kind does: a dabbling duck, a swan or a goose tips up,
   its tail in the air, or dabbles with its bill on the surface as it paddles slowly on; a diving duck, a loon, a grebe or a coot goes under
   and comes up again a little way on; a pelican scoops with its bill. Then it paddles to another place on its group's water. It starts and
   stops slowly and steers like a boat: what it eases is how sharply it turns (a.k), never sharper than once round a circle as wide as two
   of its bodies, and it turns only as fast as that and its speed allow. fits(d, x, z) says whether it may swim there */
const NT=16,TREC=.5;   /* the trail of the wake: where it was, every half second */
function start(a,B,T){a.v=a.v1=0;a.k=a.k1=0;a.w=0;a.st=0;a.t=rnd()*8;a.g=a.g1=0;a.gt=0;a.al=a.al1=a.alr=1;a.dv=a.dv1=0;a.dvt=0;a.pm=a.fm=null;a.cl=rnd();a.kk=0;a.lk=0;
 a.tr=new Float32Array(NT*3);a.tn=0;a.ti=0;a.tt=0;a.rg=[];a.ps=new Float64Array(10);a.nod=0}
export function paddle(G,a,d,dt,fits,time){const T=d.size*a.s,B=frame(d);if(a.tr===undefined)start(a,B,T);
 const L=B.bl*T,vn=B.pace*Math.sqrt(T),kmax=Math.min(1/L,B.turn/vn);let want=0,kt=0,gt=0;a.t-=dt;
 const ring=(x,z,r)=>{a.rg.push([x,z,time,r]);if(a.rg.length>3)a.rg.shift()};
 if(a.st===1){const ex=a.tx-a.x,ez2=a.tz-a.z,dd=Math.hypot(ex,ez2);let dh=Math.atan2(ez2,ex)-a.h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));
  /* there; or so near that it would only go round it */
  if(dd<.3*T+L*.5||(dd<2.4/kmax&&Math.abs(dh)>1.2)||a.t<-60)arrive(a,d,B);
  else{kt=clamp(dh*1.6,-1,1)*kmax;want=vn*Math.min(1,.3+dd/(2*T))*(.55+.45*smooth(-.3,.9,Math.cos(dh)));
   /* it looks ahead: water that is too shallow, or land, and it turns away to other water */
   if((a.lk-=dt)<=0){a.lk=.4;const q=2.4/kmax+a.v*2;if(!fits(d,a.x+Math.cos(a.h)*q,a.z+Math.sin(a.h)*q)){if(!pick(G,a,d,B,T,fits,1))arrive(a,d,B)}}}}
 else if(a.st===0){
  /* feeding: the way of its kind. The pose changes from one way to another only once the head is up */
  if(a.pm!==a.fm&&a.g<.02&&a.dv<.02)a.pm=a.fm;
  const f=a.pm===a.fm?a.fm:null;a.kk-=dt;
  if(f==='upend'){if(a.kk<=0){a.gt=a.gt?0:1;a.kk=a.gt?3+rnd()*4:2+rnd()*4;ring(a.x+Math.cos(a.h)*L*.4,a.z+Math.sin(a.h)*L*.4,B.bw*T)}gt=a.gt}
  else if(f==='dabble'){gt=1;want=vn*.22;kt=Math.sin(time*.23+a.ph*5)*.6*kmax}
  else if(f==='scoop'){if(a.kk<=0){a.gt=a.gt?0:1;a.kk=a.gt?1.6+rnd():3+rnd()*5;if(a.gt)ring(a.x+Math.cos(a.h)*L*.9,a.z+Math.sin(a.h)*L*.9,B.bw*T*1.5)}gt=a.gt;want=vn*.25;kt=Math.sin(time*.17+a.ph*5)*.5*kmax}
  else if(f==='dive'){
   /* down, a while under, up again a little way on, a while on the surface */
   if(a.dvt===1&&a.dv>.985){a.st=3;a.kk=5+rnd()*8}
   else if(a.kk<=0&&a.dvt===0&&a.dv<.02&&a.t>0){a.dvt=1;ring(a.x,a.z,B.bw*T)}
   want=a.dvt?vn*.35:0}
  /* paddling slowly as it feeds, it looks ahead too, and stops where the water ends */
  if(want>0&&(a.lk-=dt)<=0){a.lk=.4;const q=1.2/kmax+a.v*2;if(!fits(d,a.x+Math.cos(a.h)*q,a.z+Math.sin(a.h)*q)){a.blk=1;a.t=Math.min(a.t,0)}}
  if(a.blk){want=0;gt=0;a.gt=0}
  /* time to move on: once the head is up and it is on the surface */
  if(a.t<=0&&a.g<.1&&a.dv<.02&&a.dvt===0){a.fm=null;a.gt=0;if(pick(G,a,d,B,T,fits,a.blk?1:0))a.blk=0;else a.t=3}}
 if(a.st===3){
  /* under water, unseen: a loon and a grebe chase fish, faster than they paddle (a loon 1.1 m/s), and come up some way on; a diving duck, an eider and a coot go down to the
     bottom and come up near where they went under */
  want=vn*(B.chase?1.5:.22);kt=Math.sin(time*.2+a.ph*3)*.5*kmax;
  if((a.lk-=dt)<=0){a.lk=.4;const q=2.4/kmax+a.v*2;if(!fits(d,a.x+Math.cos(a.h)*q,a.z+Math.sin(a.h)*q))a.kk=Math.min(a.kk,0)}
  a.kk-=dt;if(a.kk<=0){a.st=0;a.dvt=0;a.kk=3+rnd()*6;ring(a.x,a.z,B.bw*T)}}
 /* eased in two steps, so that not even the change of speed or of turn jumps */
 const e1=Math.min(1,dt*1.6),e2=Math.min(1,dt*1.6);
 a.v1+=(want-a.v1)*e1;a.v+=(a.v1-a.v)*e1;a.k1+=(kt-a.k1)*e2;a.k+=(a.k1-a.k)*e2;
 a.w=a.k*a.v;a.h+=a.w*dt;const ds=a.v*dt;a.x+=Math.cos(a.h)*ds;a.z+=Math.sin(a.h)*ds;a.cl+=ds/(L*.5);
 /* the head goes down to feed, the tail up, in a second; a dive takes less than one */
 const kg=Math.min(1,dt*4);a.g1+=(gt-a.g1)*kg;a.g+=(a.g1-a.g)*kg;
 const kv=Math.min(1,dt*5);a.dv1+=(a.dvt-a.dv1)*kv;a.dv+=(a.dv1-a.dv)*kv;
 const ka=Math.min(1,dt*.6);a.al1+=((a.al||a.st||a.fm?1:0)-a.al1)*ka;a.alr+=(a.al1-a.alr)*ka;
 /* the head of a coot goes to and fro with each stroke of its feet */
 a.nod=B.nod?B.nod*.06*Math.sin(a.cl*TAU)*Math.min(1,a.v/vn)*(1-a.g):0;
 /* the trail of the wake */
 a.tt+=dt;if(a.tt>=TREC||!a.tn){a.tt=0;a.ti=(a.ti+NT-1)%NT;const o=a.ti*3;a.tr[o]=a.x;a.tr[o+1]=a.z;a.tr[o+2]=a.v;if(a.tn<NT)a.tn++}
 solve(a.ps,B,a.pm,a.g,a.alr,a.dv,a.nod)}
/* come to a rest at the place it has reached: it feeds there, or rests */
function arrive(a,d,B){a.st=0;a.dvt=0;
 if(!d.nograze&&rnd()<.75){const f=B.feed;a.fm=f==='upend'?(rnd()<.6?'upend':'dabble'):f==='dive'&&B.kind==='coot'?(rnd()<.6?'dive':'dabble'):f;a.t=10+rnd()*25;a.kk=1+rnd()*2;a.gt=0;a.al=1}
 else{a.fm=null;a.t=8+rnd()*25;a.al=rnd()<.55?1:0}}
/* another place on its group's water: best ahead of it, clear of the others; away, if it must turn from the shore */
function pick(G,a,d,B,T,fits,away){let best=null,bs=-1e9;
 for(let k=0;k<8;k++){const an=rnd()*TAU,rr=Math.sqrt(rnd())*G.rad,x=G.x+Math.cos(an)*rr,z=G.z+Math.sin(an)*rr,dx=x-a.x,dz=z-a.z,dd=Math.hypot(dx,dz);
  if(dd<2*T||!fits(d,x,z))continue;let ok=true;
  for(const b of G.list)if(b!==a&&(Math.hypot(b.x-x,b.z-z)<T*1.6||(b.st===1&&Math.hypot(b.tx-x,b.tz-z)<T*1.6))){ok=false;break}
  if(!ok)continue;const c=(dx*Math.cos(a.h)+dz*Math.sin(a.h))/dd,s=(away?-c:c)+rnd()*.8;if(s>bs){bs=s;best=[x,z]}}
 if(!best)return false;a.tx=best[0];a.tz=best[1];a.st=1;a.t=0;a.fm=null;a.gt=0;a.al=1;return true}

/* THE PAINT. A stroke through three points, each given along the bird, up from the water, and to its right, in metres; lift brings it toward
   the eye by that share of the bird's size, so that what lies on the body is painted over it */
let LY=null,OP=1,BT=0,SD=0,ID=0,OX=0,OY=0,OZ=0,FX=1,FZ=0,EX=0,EY=0,EZ=0;
function K(f0,u0,s0,f1,u1,s1,f2,u2,s2,w,c1,c2,shape,dry,lift,op){const ex=EX*lift,ey=EY*lift,ez=EZ*lift;
 return put(LY,OX+FX*f0-FZ*s0+ex,OY+u0+ey,OZ+FZ*f0+FX*s0+ez,OX+FX*f1-FZ*s1+ex,OY+u1+ey,OZ+FZ*f1+FX*s1+ez,OX+FX*f2-FZ*s2+ex,OY+u2+ey,OZ+FZ*f2+FX*s2+ez,
  w,c1,c2,shape,BT,dry,OP*op,(SD+(ID++)*.0731)%1)}
const UPN=[0,1,0];

/* THE PLUMAGE of a kind, from nature.js: one table for the drake (or for both, where they are alike) and one for the duck.
   col the flanks, col2 the head; breast, back (and folded wings), stern, tail, bill, tip (of the bill), crown, cheek, ring (round the neck),
   throat, spec (the bright patch on the wing), patch (on the flank), crest, check (the white dots on a loon's back), shield, knob, pouch, feet,
   neckc (the neck, where it is not the head's), brow (a stripe over the eye), sail (a mandarin's), pin (the long tail feathers), ruff, eye, prim (the long feathers of the wing);
   mott (the dark middles of the feathers of flank and back: a hen's mottling; pale: a mandarin hen's spots), scal (pale edges to the feathers of the back: a whistling duck's),
   line (a dark line through the eye), mask (a patch round the eye: an Egyptian goose's), spot (a dark spot on the breast), wingbar (white along the folded wing).
   fem the duck's flanks, femh her head, femb her bill, femp what else she has of her own, by the same names. Every plumage has every name, null where the kind has none: one make-up for all */
const NONE={};
function plumage(d,fem){const k=fem?'_pf':'_pm';if(d[k])return d[k];const c=d.col,f=fem&&d.fem?d.fem:null,q=f?d.femp||NONE:d,hd=f?d.femh||mul(f,1.08):d.col2||c;
 return d[k]={fl:f||c,hd,nk:f?d.femh||mul(f,1.05):d.neckc||hd,br:q.breast||(f?mul(f,1.05):c),bk:q.back||(f?mul(f,.78):mul(c,.9)),st:q.stern||(f?mul(f,.9):c),tl:q.tail||q.stern||(f?mul(f,.75):mul(c,.85)),
  bill:(f&&d.femb)||d.bill||[.2,.18,.16],tip:q.tip||null,crown:q.crown||null,cheek:q.cheek||null,ring:q.ring||null,throat:q.throat||null,spec:q.spec||d.spec||null,patch:q.patch||null,crest:q.crest||null,
  check:q.check||null,shield:q.shield||null,knob:q.knob||null,pouch:q.pouch||null,brow:q.brow||null,sail:q.sail||null,pin:q.pin||null,ruff:q.ruff||null,feet:d.feet||null,eye:q.eye||null,prim:q.prim||null,
  mott:q.mott||null,scal:q.scal||null,line:q.line||null,mask:q.mask||null,spot:q.spot||null,wingbar:q.wingbar||null}}

/* the wake: where the bird was A seconds ago (into PA) and which way it was going (PN, across), from its trail */
const PA=[0,0],PN=[0,0];
function at(a,A){let x,z;if(A<=a.tt||a.tn<1){const u=a.tt>0?A/a.tt:0,o=a.ti*3;x=lerp(a.x,a.tr[o],u);z=lerp(a.z,a.tr[o+1],u)}
 else{const q=(A-a.tt)/TREC,j=Math.min(Math.floor(q),a.tn-1),j1=Math.min(j+1,a.tn-1),u=j1>j?q-j:0,o0=((a.ti+j)%NT)*3,o1=((a.ti+j1)%NT)*3;x=lerp(a.tr[o0],a.tr[o1],u);z=lerp(a.tr[o0+1],a.tr[o1+1],u)}
 PA[0]=x;PA[1]=z}
function across(a,A){at(a,A+.3);const x1=PA[0],z1=PA[1];at(a,Math.max(0,A-.3));const dx=PA[0]-x1,dz=PA[1]-z1,l=Math.hypot(dx,dz);if(l>1e-4){PN[0]=-dz/l;PN[1]=dx/l}else{PN[0]=-Math.sin(a.h);PN[1]=Math.cos(a.h)}}

/* WHAT THE WATER TAKES: a wake behind a bird that paddles, the water parted at its breast, a soft line round it where it floats, and
   rings where it went under, came up or tipped up. Wl is a layer of soft strokes that lie on the water */
function water(Wl,a,d,B,T,time,near,hor,lo){const L=B.bl*T,vn=B.pace*Math.sqrt(T),bw=B.bw*T,y=SEA+.015,h=a.h,c=Math.cos(h),s=Math.sin(h),sp=smooth(.06,.5,a.v/vn)*(1-a.dv);
 const pale=cap(mix3(hor,[LIGHT.pale[0]*LIGHT.tint[0],LIGHT.pale[1]*LIGHT.tint[1],LIGHT.pale[2]*LIGHT.tint[2]],.45)),dk=mul(hor,.7);let id=0;
 const W=(x0,z0,x1,z1,x2,z2,w,c1,c2,shape,dry,op)=>{if(op<=.004)return;const i=put(Wl,x0,y,z0,x1,y,z1,x2,y,z2,w,c1,c2,shape,BT,dry,OP*op*near,(a.sd+(id++)*.0613)%1);lie(Wl,i,UPN)};
 /* where it floats: a soft ring round the body, darker where the water is in its shade */
 if(a.dv<.9){const k=(1-a.dv),fx=c,fz=s;W(a.x-fx*L*.62,a.z-fz*L*.62,a.x,a.z,a.x+fx*L*.58,a.z+fz*L*.58,bw*2.7,dk,pale,4,.3,.22*k);
  /* the water parted at its breast */
  if(sp>0){const bx=a.x+fx*L*.5,bz=a.z+fz*L*.5;W(bx-s*bw*1.25-fx*L*.08,bz+c*bw*1.25-fz*L*.08,bx+fx*L*.1,bz+fz*L*.1,bx+s*bw*1.25-fx*L*.08,bz-c*bw*1.25-fz*L*.08,T*.05,pale,pale,1,.4,.5*sp)}}
 /* the wake: two arms that open out behind it, as far as where it was four seconds ago, and the furrow it leaves. From low over the water (lo) an arm that lies flat is a thin line: it is
    painted broader there, as the low eye sees the swell of it */
 if(sp>0&&a.tn>2){const A1=1.6,A2=4,sx=a.x-c*L*.45,sz=a.z-s*L*.45;
  at(a,A1);const p1x=PA[0],p1z=PA[1];across(a,A1);const n1x=PN[0],n1z=PN[1];at(a,A2);const p2x=PA[0],p2z=PA[1];across(a,A2);const n2x=PN[0],n2z=PN[1];
  const s1=bw*.9+.42*Math.hypot(p1x-sx,p1z-sz),s2=bw*.9+.42*Math.hypot(p2x-sx,p2z-sz);
  for(let sg=-1;sg<=1;sg+=2)W(sx-s*sg*bw*.8,sz+c*sg*bw*.8,p1x+n1x*sg*s1,p1z+n1z*sg*s1,p2x+n2x*sg*s2,p2z+n2z*sg*s2,T*(.15+.22*lo),pale,mix3(pale,hor,.5),4,.6,(.26+.12*lo)*sp);
  at(a,1.6);W(sx,sz,(sx+PA[0])*.5,(sz+PA[1])*.5,PA[0],PA[1],bw*1.3,pale,hor,4,.3,.25*sp)}
 /* rings: they go out and fade in three seconds */
 for(const r of a.rg){const age=time-r[2];if(age>3||age<0)continue;const R=r[3]+age*.18*Math.sqrt(T),op=.3*(1-age/3)**2*smooth(0,.4,age);
  for(let k=0;k<4;k++){const a0=k*PI/2+r[2]*7.3,x0=r[0]+Math.cos(a0)*R,z0=r[1]+Math.sin(a0)*R,x2=r[0]+Math.cos(a0+PI/2)*R,z2=r[1]+Math.sin(a0+PI/2)*R,xm=r[0]+Math.cos(a0+PI/4)*R,zm=r[1]+Math.sin(a0+PI/4)*R;
   W(x0,z0,xm,zm,x2,z2,T*.06+R*.1,pale,pale,4,.6,op)}}}

export function swimmer(Ly,Wl,op,bt,a,d,time,wnear){const T=d.size*a.s,B=frame(d),ps=a.ps,P=plumage(d,!a.male);
 LY=Ly;OP=op;BT=bt;SD=a.sd;FX=Math.cos(a.h);FZ=Math.sin(a.h);OX=a.x;OY=SEA+Math.sin(time*1.1+a.ph*3)*.006*T;OZ=a.z;
 const vx=cam.x-a.x,vy=cam.y-OY,vz=cam.z-a.z,dist=Math.hypot(vx,vy,vz)||1;EX=vx/dist*T;EY=vy/dist*T;EZ=vz/dist*T;
 /* the water's colours: the low sky it mirrors, on the side toward the sun or away from it */
 const hv=Math.hypot(vx,vz)||1,sside=clamp(.5-.5*(vx*SUNH[0]+vz*SUNH[2])/hv,0,1),hor=mix3(LIGHT.sky[0],LIGHT.sky[1],Math.pow(sside,1.6));
 if(wnear>0)water(Wl,a,d,B,T,time,wnear,hor,1-smooth(.08,.4,Math.abs(vy)/dist));
 if(a.dv>.985)return;   /* under water */
 /* how large it stands on the picture: nb the masses, n1 what shows from some 16 px of bird, n2 from 40 px */
 const ks=T/dist*.4663/Math.tan(cam.fov*PI/360),nb=smooth(.008,.013,ks),n1=smooth(.02,.036,ks),n2=smooth(.05,.09,ks),far=nb<=0;
 /* which side is turned to the eye, and how far: 1 its right, -1 its left, 0 seen end on */
 const sd=clamp((-FZ*vx+FX*vz)/hv,-1,1);
 /* THE LIGHT: the side turned to the eye is in the sun or in the shade, the far wing darker */
 const sv=a.sv,Lm=lit(ONE,[SUNH[0]*.35,.75,SUNH[2]*.35],sv,SEA+T,.86);
 const sun=.5+.5*clamp((-FZ*SUNH[0]+FX*SUNH[2])*sd*1.6,-1,1),kn=lerp(.76,1.04,sun),kf=.66,kw=sg=>lerp(kf,kn,.5+.5*sg*sd);
 const C=(al,k)=>cap([al[0]*Lm[0]*k,al[1]*Lm[1]*k,al[2]*Lm[2]*k]);
 const cfl=C(P.fl,kn),cbk=C(P.bk,kn),cbr=C(P.br,kn),cst=C(P.st,kn),chd=C(P.hd,kn),cnk=C(P.nk,kn),cbill=C(P.bill,kn),cdk=C(mul(P.hd,.15),kn);
 /* THE POSE, from paddle */
 const S=T,tau=ps[0],ce=Math.cos(tau),se=Math.sin(tau),lf=ps[1]*S,Bf=ps[2]*S,Bu=ps[3]*S,Mf=ps[4]*S,Mu=ps[5]*S,Pf=ps[6]*S,Pu=ps[7]*S,ph=ps[8];
 const bl=B.bl*S,bh=B.bh*S,bw=B.bw*S,r=bh/bl,X=(x,yy)=>(x*ce-yy*se)*bl,Y=(x,yy)=>(x*se+yy*ce)*bl+lf;   /* a place on the body: along it and up from the water, in shares of its length */
 const hf=Math.cos(ph),hu=Math.sin(ph),HL=B.hl*S,HD=B.hd*S,BK=B.bk*S,st=B.stern,ns=sd*bw*.85;   /* ns: the flank turned to the eye */
 /* THE BODY, as much of it as is out of the water. The flank turned to the eye, from the round breast to the stern; over it the body as
    it shows from above, as wide as the bird when the eye looks down on it and no higher than the flank when it looks across; the breast,
    which shows when the bird swims toward the eye or away; the stern, raised or low */
 const el=Math.abs(vy)/dist,ae=smooth(.45,.95,1-Math.abs(sd)),fr=(FX*vx+FZ*vz)/hv,af=ae*smooth(0,.5,fr),ab=ae*smooth(0,.5,-fr),ke=a.pm==='upend'?ez(a.g):0;
 /* seen from before or behind and from low, a folded wing is a stroke seen end on, a flap beside the body: there the two are painted as one mass across the back (wo, below) */
 const wo=lerp(smooth(.12,.5,Math.abs(sd)),1,smooth(.3,.6,el));
 ID=0;K(X(.46,r*.08),Y(.46,r*.08),ns*.6,X(0,-r*.04),Y(0,-r*.04),ns*1.1,X(-.44,r*st*.7),Y(-.44,r*st*.7),ns*.4,bh*1.8,cfl,mul(cfl,1.04),1,.25,0,1);
 if(far){ID=10;K(Bf,Bu,0,Mf,Mu,0,Pf,Pu,0,B.nw*S*1.1,cnk,chd,1,.3,0,1);ID=12;K(Pf-hf*HL*.2,Pu-hu*HL*.2,0,Pf+hf*HL*.5,Pu+hu*HL*.5,0,Pf+hf*(HL+BK),Pu+hu*(HL+BK),0,HD*1.1,chd,cbill,1,.3,0,1);return}
 const ctop=mix3(cfl,cbk,.25+.5*el);
 ID=1;K(X(.42,r*.4),Y(.42,r*.4),0,X(-.02,r*.48),Y(-.02,r*.48),0,X(-.48,r*(.42+st*.45)),Y(-.48,r*(.42+st*.45)),0,lerp(bh*.85,bw*2,el),ctop,mul(ctop,1.05),1,.3,.004,nb);
 if(ae>0){ID=2;K(X(.32,r*.38),Y(.32,r*.38),-bw*.75,X(.4,r*.42),Y(.4,r*.42),0,X(.32,r*.38),Y(.32,r*.38),bw*.75,bh*1.05,cbr,mul(cbr,1.05),2,.3,.008,nb*ae);
  /* from before or behind: the back and the folded wings across it, behind the breast; from behind the stern below them */
  if(wo<1){ID=37;K(X(-.05,r*.66),Y(-.05,r*.66),-bw*.78,X(-.05,r*.92),Y(-.05,r*.92),0,X(-.05,r*.66),Y(-.05,r*.66),bw*.78,bh*.62,cbk,mul(cbk,1.06),2,.3,.004,nb*ae*(1-wo)*(1-ke))}
  if(ab>0){ID=38;K(X(-.4,r*(.3+st*.3)),Y(-.4,r*(.3+st*.3)),-bw*.6,X(-.44,r*(.36+st*.4)),Y(-.44,r*(.36+st*.4)),0,X(-.4,r*(.3+st*.3)),Y(-.4,r*(.3+st*.3)),bw*.6,bh*.8,cst,mul(cst,1.04),2,.3,.01,nb*ab)}}
 /* TIPPED UP: what stands out of the water is the hind half of the body, broad where it meets the water and narrowing to the tail: a wedge */
 if(ke>0){const cw=mix3(cst,cfl,.5);ID=39;K(X(.03,r*.15),Y(.03,r*.15),ns*.5,X(-.22,r*.2),Y(-.22,r*.2),ns*.5,X(-.5,r*(.2+st*.3)),Y(-.5,r*(.2+st*.3)),ns*.3,bh*1.9,cw,cst,1,.25,.01,nb*ke)}
 ID=3;K(X(-.24,r*.25),Y(-.24,r*.25),ns*.8,X(-.42,r*(.3+st*.45)),Y(-.42,r*(.3+st*.45)),ns*.6,X(-.53,r*(st+.08)),Y(-.53,r*(st+.08)),ns*.3,bh*.85,cst,mul(cst,1.04),1,.3,.008,nb);
 /* a patch on the flank (a teal's white spot, the cream before a pintail's stern) */
 if(P.patch){const cp=C(P.patch,kn);ID=4;K(X(-.36,r*.22),Y(-.36,r*.22),ns*1.02,X(-.29,r*.27),Y(-.29,r*.27),ns*1.02,X(-.22,r*.22),Y(-.22,r*.22),ns*1.02,bh*.55,cp,cp,2,.3,.012,nb)}
 /* the folded wings, on each side of the back, from the shoulder to over the tail: the far one first, in its shade; the long feathers at
    their tips; the bright patch on them; a mandarin's sail */
 for(let k=0;k<2;k++){const sg=k?(sd<0?-1:1):(sd<0?1:-1),kk=kw(sg),cw=C(P.bk,kk),ss=(sg*bw*.5+ns*.25)*(1-.5*ke),lft=.016*(.5+.5*sg*sd),wy=1-.45*ke;ID=5+k*2;
  K(X(.22,r*.6*wy),Y(.22,r*.6*wy),ss,X(-.14,r*.76*wy),Y(-.14,r*.76*wy),ss*1.1,X(-.54,r*(.66+st*.45)*wy),Y(-.54,r*(.66+st*.45)*wy),ss*.6,bh*.72*(1-.3*ke),cw,mul(cw,1.06),2,.3,lft,nb*wo);
  if(P.prim){const cp=C(P.prim,kk);K(X(-.3,r*(.74+st*.25)),Y(-.3,r*(.74+st*.25)),ss*.9,X(-.45,r*(.72+st*.38)),Y(-.45,r*(.72+st*.38)),ss*.7,X(-.6,r*(.66+st*.48)),Y(-.6,r*(.66+st*.48)),ss*.4,bh*.42,cp,mul(cp,1.1),1,.3,lft+.004,nb*wo)}
  if(P.spec&&n1>0){const cs=C(P.spec,kk);K(X(-.14,r*.56),Y(-.14,r*.56),ss*1.1,X(-.22,r*.59),Y(-.22,r*.59),ss*1.1,X(-.3,r*.62),Y(-.3,r*.62),ss*1.05,bh*.26,cs,cs,2,.3,lft+.005,n1)}
  if(P.sail&&n1>0){const cs=C(P.sail,kk);K(X(-.1,r*.75),Y(-.1,r*.75),ss,X(-.15,r*1.0),Y(-.15,r*1.0),ss*1.1,X(-.21,r*1.2),Y(-.21,r*1.2),ss,bh*.4,cs,mul(cs,.9),1,.3,lft+.006,n1)}}
 /* THE TAIL: cocked, or lying on the water; the long pins of a pintail or a long-tailed duck */
 if(B.tl>0){const tl=B.tl*S,ta=tau+B.tup,t0f=X(-.46,r*(st+.1)),t0u=Y(-.46,r*(st+.1)),ctl=C(P.tl,kn);ID=8;
  K(t0f+Math.cos(ta)*tl*.4,t0u-Math.sin(ta)*tl*.4,0,t0f-Math.cos(ta)*tl*.3,t0u+Math.sin(ta)*tl*.3,0,t0f-Math.cos(ta)*tl,t0u+Math.sin(ta)*tl,0,bh*.4,ctl,mul(ctl,.9),1,.3,.012,nb);
  if(P.pin){const cp=C(P.pin,kn),pl=S*.16,pa=tau+.35;ID=9;K(t0f-Math.cos(pa)*tl*.5,t0u+Math.sin(pa)*tl*.5,0,t0f-Math.cos(pa)*(tl+pl*.5),t0u+Math.sin(pa)*(tl+pl*.5),0,t0f-Math.cos(pa+.12)*(tl+pl),t0u+Math.sin(pa+.12)*(tl+pl),0,bh*.12,cp,cp,1,.35,.014,n1)}}
 /* THE NECK: thick where it leaves the body; in one curve, or in two parts that each bend a little (a swan's S) and overlap */
 {const k=B.kink,nw=B.nw*S,nt=B.nt*S,cn2=cnk;ID=10;
  K(X(.24,r*.35),Y(.24,r*.35),0,Bf+(Mf-Bf)*.15,Bu+(Mu-Bu)*.15,0,Bf+(Mf-Bf)*.55,Bu+(Mu-Bu)*.55,0,nw*1.3,P.ring||P.nk===P.hd?cbr:cnk,cnk,2,.25,.012,1);
  if(k<.04)K(Bf,Bu,0,Mf,Mu,0,Pf,Pu,0,(nw+nt)*.5,cnk,cn2,0,.15,.014,1);
  else{const ax=Mf-Bf,ay=Mu-Bu,bx=Pf-Mf,by=Pu-Mu;
   K(Bf,Bu,0,(Bf+Mf)*.5+ay*k,(Bu+Mu)*.5-ax*k,0,Mf+bx*.18,Mu+by*.18,0,nw*.92,cnk,cnk,0,.15,.014,1);
   K(Mf-ax*.18,Mu-ay*.18,0,(Mf+Pf)*.5-by*k,(Mu+Pu)*.5+bx*k,0,Pf,Pu,0,(nw+nt)*.45,cnk,cn2,0,.15,.016,1)}
  /* a drake mallard's white ring, low on the neck */
  if(P.ring&&n1>0){const cr=C(P.ring,kn),q0=.3,q1=.42;ID=14;K(lerp(Bf,Mf,q0),lerp(Bu,Mu,q0),-nw*.3,lerp(Bf,Mf,(q0+q1)/2),lerp(Bu,Mu,(q0+q1)/2),0,lerp(Bf,Mf,q1),lerp(Bu,Mu,q1),nw*.3,nw*.5,cr,cr,3,.3,.02,n1)}}
 const Hx=(x,yy)=>Pf+(x*hf-yy*hu)*HL,Hy=(x,yy)=>Pu+(x*hu+yy*hf)*HL;   /* a place on the head: forward from the back of the skull, and up, in head lengths */
 ID=12;K(Hx(-.25,.05),Hy(-.25,.05),0,Hx(.4,.08),Hy(.4,.08),0,Hx(1.02,-.02),Hy(1.02,-.02),0,HD*1.1,chd,chd,2,.25,.02,1);
 /* THE BILL: a duck's broad and flat one, a goose's short deep one, a swan's, a loon's or grebe's dagger, an eider's wedge that runs on
    from the forehead, a coot's with the white shield above it, a pelican's long one with the pouch under it */
 {const b0=.9,L=BK/HL,bkw=B.bkw*S,tipc=mul(cbill,.88);ID=13;
  if(B.bill==='pouch'){const cp=C(P.pouch||P.bill,kn),pw=bkw*(1.1+.9*a.g);
   K(Hx(b0-.2,0),Hy(b0-.2,0),0,Hx(b0+L*.5,-.02),Hy(b0+L*.5,-.02),0,Hx(b0+L,-.06),Hy(b0+L,-.06),0,bkw*.75,cbill,tipc,0,.3,.024,1);
   K(Hx(b0-.1,-.25),Hy(b0-.1,-.25),0,Hx(b0+L*.4,-.45-.4*a.g),Hy(b0+L*.4,-.45-.4*a.g),0,Hx(b0+L*.85,-.15),Hy(b0+L*.85,-.15),0,pw,cp,mul(cp,.9),2,.3,.022,1)}
  else if(B.bill==='wedge')K(Hx(b0-.35,.12),Hy(b0-.35,.12),0,Hx(b0+L*.35,-.05),Hy(b0+L*.35,-.05),0,Hx(b0+L,-.15),Hy(b0+L,-.15),0,bkw*1.3,cbill,tipc,1,.3,.024,1);
  else{const w=B.bill==='goose'?bkw*1.25:B.bill==='dagger'?bkw:bkw*1.05,sh=B.bill==='duck'||B.bill==='swan'?0:1;
   K(Hx(b0-.15,-.05),Hy(b0-.15,-.05),0,Hx(b0+L*.5,-.1),Hy(b0+L*.5,-.1),0,Hx(b0+L,-.13+(B.face>0?.1:0)),Hy(b0+L,-.13+(B.face>0?.1:0)),0,w,cbill,tipc,sh,.3,.024,1)}
  /* a mute swan's black knob, a coot's white shield and a king eider's orange one, a whooper's yellow wedge */
  if(P.knob){const cw=C(P.knob,kn);ID=15;K(Hx(b0-.15,.05),Hy(b0-.15,.05),0,Hx(b0,.1),Hy(b0,.1),0,Hx(b0+.12,.04),Hy(b0+.12,.04),0,HD*(B.kind==='swan'?.55:.5),cw,cw,3,.3,.028,nb)}
  /* a bill of two colours: its tip (a whooper's black one, a spot-billed duck's yellow one) */
  if(P.tip&&B.bill!=='pouch'){const ct=C(P.tip,kn),q=B.face>0?.1:0;ID=17;K(Hx(b0+L*.55,-.1+q*.5),Hy(b0+L*.55,-.1+q*.5),0,Hx(b0+L*.78,-.12+q*.75),Hy(b0+L*.78,-.12+q*.75),0,Hx(b0+L*1.01,-.13+q),Hy(b0+L*1.01,-.13+q),0,B.bkw*S*.95,ct,ct,B.bill==='dagger'||B.bill==='goose'?1:0,.3,.028,nb)}
  if(P.shield){const cw=C(P.shield,kn);ID=16;K(Hx(b0-.05,.02),Hy(b0-.05,.02),0,Hx(b0-.2,.2),Hy(b0-.2,.2),0,Hx(b0-.35,.3),Hy(b0-.35,.3),0,HD*.45,cw,cw,1,.3,.03,nb)}}
 /* from before or behind the head is a stroke seen end on: it is painted across; and, from before, the bill as broad as it is */
 if(ae>0){const hx=Hx(.38,.06),hy=Hy(.38,.06);ID=18;K(hx,hy,-HD*.4,hx,hy+HD*.05,0,hx,hy,HD*.4,HD*1.02,chd,chd,3,.25,.02,ae);
  if(af>0&&B.bill!=='pouch'){const L=BK/HL,hw=HD*(B.bill==='dagger'?.14:B.bill==='goose'||B.bill==='coot'?.26:.36),bx=Hx(.9+L*.45,-.1),by=Hy(.9+L*.45,-.1);ID=19;K(bx,by,-hw,bx,by-B.bkw*S*.15,0,bx,by,hw,B.bkw*S*1.3,cbill,mul(cbill,.88),2,.3,.03,af)}}
 const up=(x,yy)=>[Hx(x,yy),Hy(x,yy)],ss=sd*HD*.3;
 const dab=(x0,y0,x1,y1,x2,y2,w,col,shape,lift,o=n1,s=ss)=>{const p0=up(x0,y0),p1=up(x1,y1),p2=up(x2,y2);K(p0[0],p0[1],s,p1[0],p1[1],s,p2[0],p2[1],s,w,col,col,shape,.3,lift,o)};
 /* what tells a kind from far: a dark patch round the eye and a dark spot on the breast (an Egyptian goose), white along the folded wing */
 if(P.mask!==null){ID=40;dab(.2,.1,.47,.17,.74,.08,HD*.5,C(P.mask,kn),2,.03,nb)}
 if(P.spot!==null){const cs=C(P.spot,kn);ID=41;K(X(.36,r*.66),Y(.36,r*.66),ns*.6,X(.4,r*.5),Y(.4,r*.5),ns*.62,X(.38,r*.34),Y(.38,r*.34),ns*.6,bh*.3,cs,cs,2,.3,.014,nb)}
 if(P.wingbar!==null){const cw=C(P.wingbar,kn),s2=(sd<0?-1:1)*bw*.5+ns*.3;ID=42;K(X(.12,r*.5),Y(.12,r*.5),s2,X(-.1,r*.55),Y(-.1,r*.55),s2*1.05,X(-.34,r*(.56+st*.2)),Y(-.34,r*(.56+st*.2)),s2,bh*.3,cw,cw,2,.3,.022,nb*smooth(.15,.5,Math.abs(sd)))}
 if(n1<=0)return;
 /* NEAR BY. The dark middles of the feathers of the flank and the back (a hen's mottling), the pale edges of those of the back; a cap, a line through the eye, a patch on the cheek,
    a pale stripe over the eye, the throat; a crest, a grebe's ear tufts and ruff, a tufted duck's tuft */
 if(P.mott!==null||P.scal!==null){const cm=P.mott!==null?C(P.mott,kn):null,cs=P.scal!==null?C(P.scal,kn):null,sw=(sd<0?-1:1)*bw*.5+ns*.3,ms=n1*smooth(.15,.5,Math.abs(sd));ID=44;
  if(cm!==null)for(let k=0;k<7;k++){const j=hh(a.sd,k),x=.3-k*.1+(j-.5)*.06,yy=r*((k%2?.13:.33)+(hh(a.sd,k+9)-.5)*.1),w=bh*(.15+.1*j);K(X(x,yy),Y(x,yy),ns*1.04,X(x-.03,yy-r*.03),Y(x-.03,yy-r*.03),ns*1.04,X(x-.065,yy-r*.1),Y(x-.065,yy-r*.1),ns*1.02,w,cm,cm,1,.35,.013,ms)}
  if(cs!==null){ID=52;for(let k=0;k<7;k++){const x=.16-k*.085+(hh(a.sd,k+20)-.5)*.04,yy=r*((k%2?.58:.8)+st*.06*k);K(X(x+.03,yy+r*.07),Y(x+.03,yy+r*.07),sw,X(x-.03,yy),Y(x-.03,yy),sw,X(x+.02,yy-r*.1),Y(x+.02,yy-r*.1),sw,bh*.085,cs,cs,0,.35,.024,ms)}}
  else{ID=52;for(let k=0;k<4;k++){const x=.1-k*.14+(hh(a.sd,k+20)-.5)*.06,yy=r*(.74+st*.1*k);K(X(x,yy),Y(x,yy),sw,X(x-.035,yy-r*.02),Y(x-.035,yy-r*.02),sw,X(x-.075,yy-r*.08),Y(x-.075,yy-r*.08),sw,bh*.17,cm,cm,1,.35,.024,ms)}}}
 ID=20;
 if(P.crown)dab(-.15,.35,.3,.45,.8,.3,HD*.45,C(P.crown,kn),2,.03);
 if(P.cheek)dab(.35,-.05,.5,-.08,.65,-.1,HD*.55,C(P.cheek,kn),3,.034);
 if(P.line!==null)dab(.05,.12,.45,.17,.9,.1,HD*.15,C(P.line,kn),1,.037);
 if(P.brow)dab(.0,.25,.35,.3,.7,.22,HD*.18,C(P.brow,kn),1,.036);
 if(P.ruff){const cr=C(P.ruff,kn);dab(.1,-.25,-.1,-.6,-.25,-.85,HD*.8,cr,2,.03,n1,ss*1.4)}
 if(P.crest){const cc=C(P.crest,kn);
  if(B.kind==='grebe'){for(let k=-1;k<=1;k+=2)dab(.1,.35,-.15,.7,-.35,.9,HD*.35,cc,1,.035,n1,ss+k*HD*.25)}
  else if(B.genus==='Aythya')dab(-.1,.3,-.45,.25,-.8,.0,HD*.35,cc,1,.032);
  else if(B.genus==='Aix')dab(.2,.4,-.25,.45,-.65,.15,HD*.6,cc,2,.032);
  else if(B.kind==='pelican')dab(-.1,.4,-.35,.5,-.6,.4,HD*.4,cc,1,.032);
  else dab(-.1,.35,-.4,.4,-.7,.2,HD*.45,cc,2,.032)}
 if(P.throat&&B.kind==='loon'){const ct=C(P.throat,kn);ID=24;K(lerp(Bf,Mf,.6),lerp(Bu,Mu,.6),sd*B.nw*S*.4,lerp(Mf,Pf,.3),lerp(Mu,Pu,.3),sd*B.nw*S*.4,lerp(Mf,Pf,.85),lerp(Mu,Pu,.85),sd*B.nw*S*.35,B.nw*S*.7,ct,ct,2,.3,.03,n1)}
 /* a loon's white dots on the black back */
 if(P.check){const cc=C(P.check,kn);ID=26;for(let k=0;k<5;k++){const x=.15-k*.12,o=(k%2?.55:.35)*sd*bw;K(X(x,r*.88),Y(x,r*.88)+bh*.02,o,X(x-.03,r*.9),Y(x-.03,r*.9)+bh*.02,o,X(x-.06,r*.88),Y(x-.06,r*.88)+bh*.02,o,bh*.28,cc,cc,3,.3,.026,n1)}}
 /* feet, paddling in the air, when it has tipped up */
 if(a.pm==='upend'&&a.g>.6&&P.feet){const cf=C(P.feet,kn),q=(a.g-.6)/.4,sw=Math.sin(time*3+a.ph)*.2;ID=30;
  for(let sg=-1;sg<=1;sg+=2){const f0=X(-.25,0),u0=Y(-.25,0);K(f0,u0,sg*bw*.4,f0-bl*.08,u0+bl*(.06+sg*sw*.04),sg*bw*.6,f0-bl*.14,u0+bl*.1,sg*bw*.7,bw*.5,cf,cf,1,.3,.02,n1*q)}}
 /* the eye */
 ID=36;{const p=up(.45,.12);K(p[0]-HL*.025,p[1],sd*HD*.42,p[0],p[1],sd*HD*.42,p[0]+HL*.025,p[1],sd*HD*.42,HD*.22,P.eye?C(P.eye,kn):cdk,cdk,3,.3,.04,n2)}}
