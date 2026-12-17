// Turtles, rays and jellyfish: how each kind is built, how it swims, and how it is painted.
// A turtle rows with its front flippers, both at once: down and back slowly, up and forward again more quickly, while its hind flippers
// steer; between strokes it sails with them laid back. Where the floor is near, one now and then settles on it to rest, and a green turtle
// grazes there. A ray flies on its wings: they rise and fall in a wave that runs out along them to the tips and back over them from the
// leading edge to the trailing one, and between beats it sails. Both steer as a boat does, turning only as they travel, and a ray leans
// into its turn. A jellyfish pulses: its bell closes quickly and opens slowly, each beat lifts it a little and it sinks back between, and
// its arms and threads trail after it.
// A kind is built on a frame: a green turtle or a loggerhead; a manta, an eagle ray, a bat ray; a moon jelly, a sea nettle, a mauve stinger.
// Wings and flippers are flat: their strokes lie in the plane of the wing, tilted a little toward the eye, so that seen edge-on a ray is a
// thin line with its wings bent, as it is, and not a kite.
import {TAU,WS,lerp,smooth,mul,mix3} from '../world/world.js';
import {put,lie} from '../paint/brush.js';
import {H,nrm,lit,cam,SURF,W,GLINT} from '../paint/paint.js';

const rnd=Math.random,PI=Math.PI,clamp=(x,a,b)=>x<a?a:x>b?b:x,ONE=[1,1,1],ez=x=>x*x*(3-2*x);
const cap=c=>{const m=Math.max(c[0],c[1],c[2]);if(m>1.2){const k=1.2/m;c[0]*=k;c[1]*=k;c[2]*=k}return c};

/* THE FRAMES, in shares of the kind's span (nature.js: from one flipper tip or wing tip to the other); a jellyfish's in shares of its bell.
   A TURTLE. sl, sw, sh: the shell's length, half its width, how high it is domed; sb: how far the belly lies under the middle; taper: how
   much narrower the shell is behind (a loggerhead's is heart-shaped); nf: where the neck leaves the shell; hl, hw: the head's length and
   width; ff, fs: where the front flippers leave the body (forward, out); fl, fc: their length and chord; e0: how they are held (radians,
   less: down), amp: how far they row up and down, back: how far back they are swept; hf, hs, hlen: where the hind flippers are, and how long.
   A RAY. dl: how long the disc is; le: where its leading edge meets the head; tf: where the wing tips are (forward of the middle; less:
   back); bulge: how far the leading edge bows out (more: a rounder wing), hollow: how far the trailing edge curves in (less: a sickle);
   hp, hw, hup: how far the head stands out before the disc, how wide it is, how high it stands (a bat ray's brow); ceph: the horns of a
   manta (its cephalic fins); tl, tw: the tail's length and width; th: how thick the body is; amp: how far the tips go up and down; lagS,
   lagC: how far the wave falls behind from root to tip, and from the leading edge to the trailing one.
   Both: pace, how fast it cruises (m/s, times the root of how large it is); stride: how far it goes on one beat (in spans); turn: how fast
   it may turn at that pace; glide: what share of the time it sails between beats.
   A JELLYFISH. bh: how high the bell is; sq: how far it closes; per: seconds to a beat (a moon jelly a hand and a half wide 2.5, a mauve stinger of 10 cm hardly more than one); arms, al, aw: its oral arms, their length and width;
   frill: they are frilled; tent, tl: its threads, their length; fringe: a short fringe round the rim (a moon jelly's); rings: the four
   rings seen through the bell; stripes: dark rays on the bell; warts: pale dots on it */
const TURTLE={type:'turtle',sl:.56,sw:.21,sh:.1,sb:.05,taper:.1,nf:.27,hl:.12,hw:.055,ff:.17,fs:.1,fl:.37,fc:.1,e0:-.12,amp:.7,back:-.8,hf:-.22,hs:.08,hlen:.11,
 pace:.55,stride:1.1,turn:.2,glide:.2};
const RAY={type:'ray',dl:.42,le:.42,tf:-.06,bulge:1.3,hollow:.7,hp:.02,hw:.16,hup:0,ceph:.1,tl:.22,tw:.02,th:.055,amp:.13,lagS:1.1,lagC:1,
 pace:.9,stride:1.3,turn:.22,glide:.35};
const JELLY={type:'jelly',bh:.26,sq:.16,per:2.5,arms:4,al:.36,aw:.18,frill:0,tent:0,tl:0,fringe:1,rings:1,stripes:0,warts:0};
const BUILD={turtle:{},manta:{},
 eagle:{dl:.56,tf:-.1,bulge:1.1,hollow:.65,hp:.12,hw:.07,hup:.012,ceph:0,tl:1.6,tw:.012,th:.07,amp:.14,glide:.25,stride:1,pace:.85},
 batray:{dl:.58,tf:-.03,bulge:1.6,hollow:.8,hp:.07,hw:.1,hup:.04,ceph:0,tl:.9,tw:.014,th:.075,amp:.12,glide:.15,stride:.9,pace:.7},
 moon:{},
 nettle:{bh:.5,sq:.2,per:2.6,al:2.4,aw:.14,frill:1,tent:16,tl:2.8,fringe:0,rings:0,stripes:16},
 pelagia:{bh:.62,sq:.2,per:1.2,al:1.6,aw:.12,frill:1,tent:8,tl:4,fringe:0,rings:0,warts:1}};
/* which frame a kind is built on, by its genus; and what a genus has besides */
const KIND={Chelonia:'turtle',Caretta:'turtle',Mobula:'manta',Aetobatus:'eagle',Myliobatis:'batray',Aurelia:'moon',Chrysaora:'nettle',Pelagia:'pelagia'};
const GEN={Caretta:{hl:.155,hw:.085,taper:.35,sh:.11,sw:.2}};
function build(d){const g=d.latin.split(' ')[0],kind=KIND[g]||(d.form==='jelly'?'moon':d.shell?'turtle':'manta'),base=d.form==='jelly'?JELLY:kind==='turtle'?TURTLE:RAY;
 /* a kind's own: a devil ray's sickle wings */
 return{...base,...BUILD[kind],...(GEN[g]||{}),...(d.fr||{}),kind,genus:g}}
const frame=d=>d._g||(d._g=build(d));
export const glideFrame=frame;
/* how fast it travels, for the eye, which follows only what it can follow calmly */
export const glideSpeed=d=>d.form==='jelly'?.1:frame(d).pace;

/* WHAT A TURTLE OR A RAY DOES. It swims to a place in its group's water, and then to another, best one ahead of it and clear of where the
   others go. It starts and stops slowly and steers as a boat does: what it eases is how sharply it turns (a.k), never sharper than a circle
   of its own length or so, and it turns only as fast as that and its speed allow. It keeps its height over the floor, looking ahead to where
   the floor rises, by a damped spring, so that it never starts to climb or sink at once. show: in the line-up (1 it holds its place, 2 it
   swims straight on) */
const len=(B,S)=>(B.type==='turtle'?B.sl:B.dl)*S;
const open=(x,z,S)=>Math.abs(x)<WS*.47&&Math.abs(z)<WS*.47&&H(x,z)<SURF-4-S*.3;
function gstart(G,a,B,S,show){const g=G.g;
 if(!show){const an=a.ph*5.3,rr=g.rad*Math.sqrt(a.r)*.8;a.x=g.cx+Math.cos(an)*rr;a.z=g.cz+Math.sin(an)*rr;a.y=null}
 const vn=B.pace*Math.sqrt(a.s);a.v=a.v1=show===1?0:vn;a.k=a.k1=0;a.vy=0;a.cl=a.r*3;a.am=a.am1=1;a.fo=a.fo1=0;a.st=0;a.t=rnd()*20;a.bt=rnd()*8;a.beat=1;a.lk=0;
 a.pt=0;a.ro=0;a.gz=a.gz1=0;a.tx=a.x;a.tz=a.z;a.i=G.list.indexOf(a);if(!show)gpick(G,a,B,S,0)}
function gpick(G,a,B,S,away){const g=G.g;let best=null,bs=-1e9;
 for(let k=0;k<10;k++){const an=rnd()*TAU,rr=Math.sqrt(rnd())*g.rad,x=g.cx+Math.cos(an)*rr,z=g.cz+Math.sin(an)*rr,dx=x-a.x,dz=z-a.z,dd=Math.hypot(dx,dz);
  if(dd<g.rad*.3||!open(x,z,S))continue;let ok=true;
  for(const b of G.list)if(b!==a&&b.tx!==undefined&&Math.hypot(b.tx-x,b.tz-z)<S*3){ok=false;break}
  if(!ok)continue;const c=(dx*Math.cos(a.h)+dz*Math.sin(a.h))/dd,s=(away?-c:c)+rnd()*.8;if(s>bs){bs=s;best=[x,z]}}
 if(best){a.tx=best[0];a.tz=best[1]}else{a.tx=g.cx;a.tz=g.cz}a.st=0;a.t=0}
/* a turtle comes down to rest where it will come to the floor, gliding on slowly as it sinks: on level floor, not on a coral */
function settle(a,B,S){const q=1.7*a.v+2.5,x=a.x+Math.cos(a.h)*q,z=a.z+Math.sin(a.h)*q;if(nrm(x,z)[1]<.96)return false;
 for(const p of W.plants)if(Math.abs(p.x-x)<3.5&&Math.abs(p.z-z)<3.5)return false;
 a.st=1;a.t=25+rnd()*35;return true}
export function glide(G,a,d,dt,time,show){const B=frame(d),S=d.span*a.s;if(a.v===undefined)gstart(G,a,B,S,show);
 const g=G.g,L=len(B,S),vn=B.pace*Math.sqrt(a.s),kmax=Math.min(.6/L,B.turn/vn);let want=vn,kt=0;a.t-=dt;
 if(show)want=show===1?0:vn;
 else if(a.st===0){const ex=a.tx-a.x,ex2=a.tz-a.z,dd=Math.hypot(ex,ex2);let dh=Math.atan2(ex2,ex)-a.h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));
  /* there, or so near that it would only go round it: on to another place; a turtle where the floor is near may come down to rest */
  if(dd<L*2||(dd<2.4/kmax&&Math.abs(dh)>1.2)||a.t<-120){if(!(B.type==='turtle'&&g.alt<15&&rnd()<.4&&settle(a,B,S)))gpick(G,a,B,S,0)}
  else{kt=clamp(dh*1.6,-1,1)*kmax;want=vn*(.6+.4*smooth(-.3,.9,Math.cos(dh)));
   /* it looks ahead: the floor that rises to the surface, or the end of the world, and it turns away */
   if((a.lk-=dt)<=0){a.lk=.5;const q=2.4/kmax+a.v*3;if(!open(a.x+Math.cos(a.h)*q,a.z+Math.sin(a.h)*q,S))gpick(G,a,B,S,1)}}}
 else{want=vn*.4*smooth(.3,2.5,a.y-H(a.x,a.z)-S*B.sb);if(a.t<=0)gpick(G,a,B,S,0)}
 /* beats, or sails between them: spells of each, eased in and out */
 a.bt-=dt;if(a.bt<=0){a.beat=B.glide?(a.beat?0:1):1;const one=B.stride*S/vn;a.bt=a.beat?(2+rnd()*4)*one:(.6+rnd()*1.2)*one*B.glide/(1-B.glide)*2}
 const amT=a.st===1?0:a.beat,foT=a.st===1?1:a.beat?0:.55,ka=Math.min(1,dt*.9);a.am1+=(amT-a.am1)*ka;a.am+=(a.am1-a.am)*ka;a.fo1+=(foT-a.fo1)*ka;a.fo+=(a.fo1-a.fo)*ka;
 want*=.85+.15*a.am;
 /* eased in two steps, so that not even the change of speed or of turn jumps */
 const e1=Math.min(1,dt*.8),e2=Math.min(1,dt*1.2);
 a.v1+=(want-a.v1)*e1;a.v+=(a.v1-a.v)*e1;a.k1+=(kt-a.k1)*e2;a.k+=(a.k1-a.k)*e2;
 a.h+=a.k*a.v*dt;const ds=a.v*dt,ch=Math.cos(a.h),sh=Math.sin(a.h);a.x+=ch*ds;a.z+=sh*ds;
 /* the clock of the beat runs with the water covered; in the line-up as if it swam */
 a.cl+=(show===1?vn:Math.max(a.v,vn*.25))*dt/(B.stride*S);
 /* how high: over the floor here and ahead, by its group's height; one that rests lies on the floor */
 let yT;
 if(show)yT=a.y0;
 else if(a.st===1)yT=H(a.x,a.z)+S*(B.sb+.015);
 else{const fl=Math.max(H(a.x,a.z),H(a.x+ch*L*2,a.z+sh*L*2),H(a.x+ch*L*6,a.z+sh*L*6));yT=Math.min(fl+g.alt+a.i*1.6+Math.sin(time*.05+a.ph)*1.5,SURF-1.5-S*.15)}
 if(a.y===null)a.y=a.yt=yT;else if(a.yt===undefined)a.yt=a.y;
 /* the height it makes for moves on softly, and no faster than .3 m/s, so that where it changes at once (it comes down to rest) the pull of the spring does not */
 const q=Math.min(dt,.1),w=.4;a.yt+=clamp((yT-a.yt)*.4,-.3,.3)*q;a.vy+=(w*w*(a.yt-a.y)-2*w*a.vy)*q;a.y+=a.vy*q;
 /* it leans into its turn, and points its nose where it climbs or sinks */
 const rt=clamp(a.k*a.v*a.v*(B.type==='ray'?3:1.2),-.45,.45),kr=Math.min(1,dt*1.5);a.ro+=(rt-a.ro)*kr;
 const pt=clamp(Math.atan2(a.vy,Math.max(a.v,.15))*.8,-.45,.45)*smooth(.05,.35,a.v/vn);a.pt+=(pt-a.pt)*kr;
 /* a green turtle that rests grazes */
 const gzT=a.st===1&&a.v<.05&&B.genus==='Chelonia'?1:0;a.gz1+=(gzT-a.gz1)*Math.min(1,dt*.5);a.gz+=(a.gz1-a.gz)*Math.min(1,dt*.5)}

/* WHAT A JELLYFISH DOES. Its bell closes in the first third of a beat and opens in the rest; while it closes it pushes the jelly along its
   axis, and the water holds it back, so that its speed rises and falls smoothly with each beat. It sinks a little between. How hard it
   pushes goes by how far it is below the height its group drifts at, so it hangs there, rising and settling; its bell leans slowly toward
   where the water carries its group, and wanders. Its arms are chains that follow the bell, each link a little later than the one before:
   when it is pushed up they trail, and catch up again as it settles */
const squeeze=p=>p<.3?ez(p/.3):1-ez((p-.3)/.7);
const NODES=4;
function jstart(G,a,B,S,show){const g=G.g;
 if(!show){const rr=g.rad*Math.sqrt(a.r2),an=a.ph;a.x=g.cx+Math.cos(an)*rr;a.z=g.cz+Math.sin(an)*rr;a.y=null;a.gy=a.gyT=H(a.x,a.z);a.gt=rnd()*2}
 a.jv=0;a.jp=a.r*3;a.c=0;a.ax=a.ax1=0;a.az=a.az1=0;a.arm=null;a.seenT=-1e9}
/* the bell's own axes: A along it (up), P and Q across */
const A=[0,1,0],P=[1,0,0],Q=[0,0,1];
function axes(a){const l=Math.hypot(a.ax,1,a.az);A[0]=a.ax/l;A[1]=1/l;A[2]=a.az/l;const pl=Math.hypot(A[2],A[1]);P[0]=0;P[1]=A[2]/pl;P[2]=-A[1]/pl;
 Q[0]=A[1]*P[2]-A[2]*P[1];Q[1]=A[2]*P[0]-A[0]*P[2];Q[2]=A[0]*P[1]-A[1]*P[0]}
export function pulse(G,a,d,dt,time,show,near){const B=frame(d),S=d.size*a.s,g=G.g;if(a.jv===undefined)jstart(G,a,B,S,show);
 const per=B.per*(.85+.3*a.r),q=Math.min(dt,.1);a.jp+=q/per;const p=a.jp%1;a.c=squeeze(p);
 let hx,hz,hy;
 if(show){hx=a.hx;hz=a.hz;hy=a.hy}
 else{const rr=g.rad*Math.sqrt(a.r2),an=a.ph+time*.004*(a.male?1:-1);hx=g.cx+Math.cos(an)*rr;hz=g.cz+Math.sin(an)*rr;
  if((a.gt-=dt)<=0){a.gt=2;a.gyT=H(hx,hz)}a.gy+=(a.gyT-a.gy)*Math.min(1,dt*.3);
  hy=Math.min(a.gy+g.alt*(.5+a.r)+Math.sin(time*.06+a.ph)*1.2,SURF-1.5-S*(1+B.tl))}
 if(a.y===null)a.y=hy;
 /* it leans toward where its group's water is, and wanders */
 const lt=.3,xT=clamp((hx-a.x)*.08,-lt,lt)+Math.sin(time*.05+a.ph*3)*.12,zT=clamp((hz-a.z)*.08,-lt,lt)+Math.cos(time*.043+a.ph*2)*.12,e=Math.min(1,dt*.4);
 a.ax1+=(xT-a.ax1)*e;a.ax+=(a.ax1-a.ax)*e;a.az1+=(zT-a.az1)*e;a.az+=(a.az1-a.az)*e;axes(a);
 /* the push of each beat, the water that holds it back, and the slow sinking */
 const rate=p<.3?6*(p/.3)*(1-p/.3)/(.3*per):0,str=clamp(.55+.4*(hy-a.y)/(S*3+1),.1,1.5);
 a.jv+=(rate*.6*S*str-1.2*a.jv)*q;a.x+=A[0]*a.jv*q;a.y+=(A[1]*a.jv-.08*S)*q;a.z+=A[2]*a.jv*q;
 if(near){if(!a.arm||time-a.seenT>2)arms(a,B,S,time,0);else arms(a,B,S,time,q);a.seenT=time}}
/* the arms: the oral arms from under the middle of the bell, the threads from its rim; each a chain of NODES links */
function arms(a,B,S,time,q){const n=B.arms+B.tent,Wd=S*(1-B.sq*a.c),hb=S*B.bh*(1+.3*a.c);if(!a.arm)a.arm=new Float32Array(n*NODES*3);const v=a.arm;
 for(let j=0;j<n;j++){const oral=j<B.arms,an=oral?(j+.5)/B.arms*TAU+a.ph:(j-B.arms)/B.tent*TAU+a.ph*.7,r0=oral?Wd*.1:Wd*.48,L=(oral?B.al:B.tl)*S,seg=L/(NODES-1),c=Math.cos(an),s=Math.sin(an);
  const ox=P[0]*c+Q[0]*s,oy=P[1]*c+Q[1]*s,oz=P[2]*c+Q[2]*s,o=j*NODES*3,dn=oral?hb*.05:-hb*.02;
  v[o]=a.x+ox*r0-A[0]*dn;v[o+1]=a.y+oy*r0-A[1]*dn;v[o+2]=a.z+oz*r0-A[2]*dn;
  for(let i=1;i<NODES;i++){const k=o+i*3,sp=(oral?.12:.4)*(NODES-i)/NODES,wv=Math.sin(time*.45+i*.9+j*1.7)*.18,wx=Math.sin(time*.31+i*1.3+j*2.3)*.14;
   const tx=v[k-3]+(-A[0]+ox*sp+P[0]*wv+Q[0]*wx)*seg,ty=v[k-2]+(-A[1]+oy*sp+P[1]*wv+Q[1]*wx)*seg,tz=v[k-1]+(-A[2]+oz*sp+P[2]*wv+Q[2]*wx)*seg;
   if(!q){v[k]=tx;v[k+1]=ty;v[k+2]=tz;continue}
   const f=Math.min(1,q*(2.6-i*.5));v[k]+=(tx-v[k])*f;v[k+1]+=(ty-v[k+1])*f;v[k+2]+=(tz-v[k+2])*f;
   /* a link is never pulled out much past its length */
   const dx=v[k]-v[k-3],dy=v[k+1]-v[k-2],dz=v[k+2]-v[k-1],dl=Math.hypot(dx,dy,dz),mx=seg*1.25;if(dl>mx){const m=mx/dl;v[k]=v[k-3]+dx*m;v[k+1]=v[k-2]+dy*m;v[k+2]=v[k-1]+dz*m}}}}

/* THE PAINT. A stroke through three points, each given along the animal, up from it and to its right, in metres; lift brings it toward the
   eye by that share of the animal's span, so that what lies on the body is painted over it. lay() makes the last stroke lie flat in the
   plane its normal gives (along, up, right), tilted a little toward the eye so that edge-on it is a thin line and never nothing */
let LY=null,OP=1,BT=0,SD=0,ID=0,OX=0,OY=0,OZ=0,EX=0,EY=0,EZ=0;
const F=[1,0,0],U=[0,1,0],R=[0,0,1],TE=[0,0,1],NV=[0,0,0];
function basis(h,pt,ro){const ch=Math.cos(h),sh=Math.sin(h),cp=Math.cos(pt),sp=Math.sin(pt),cr=Math.cos(ro),sr=Math.sin(ro),u0=-ch*sp,u1=cp,u2=-sh*sp,r0=-sh,r2=ch;
 F[0]=ch*cp;F[1]=sp;F[2]=sh*cp;R[0]=r0*cr-u0*sr;R[1]=-u1*sr;R[2]=r2*cr-u2*sr;U[0]=u0*cr+r0*sr;U[1]=u1*cr;U[2]=u2*cr+r2*sr}
function K(f0,u0,s0,f1,u1,s1,f2,u2,s2,w,c1,c2,shape,dry,lift,op){const id=ID++;if(op<=.004)return -1;const ex=EX*lift,ey=EY*lift,ez=EZ*lift;
 return put(LY,OX+F[0]*f0+U[0]*u0+R[0]*s0+ex,OY+F[1]*f0+U[1]*u0+R[1]*s0+ey,OZ+F[2]*f0+U[2]*u0+R[2]*s0+ez,
  OX+F[0]*f1+U[0]*u1+R[0]*s1+ex,OY+F[1]*f1+U[1]*u1+R[1]*s1+ey,OZ+F[2]*f1+U[2]*u1+R[2]*s1+ez,
  OX+F[0]*f2+U[0]*u2+R[0]*s2+ex,OY+F[1]*f2+U[1]*u2+R[1]*s2+ey,OZ+F[2]*f2+U[2]*u2+R[2]*s2+ez,w,c1,c2,shape,BT,dry,OP*op,(SD+id*.0731)%1)}
/* a normal given along, up and right, in the world (into NV), and how far it faces the eye */
function nw(nf,nu,ns){NV[0]=F[0]*nf+U[0]*nu+R[0]*ns;NV[1]=F[1]*nf+U[1]*nu+R[1]*ns;NV[2]=F[2]*nf+U[2]*nu+R[2]*ns;return NV[0]*TE[0]+NV[1]*TE[1]+NV[2]*TE[2]}
const NL=[0,0,0];
function lay(i,nf,nu,ns,tilt=.22){if(i<0)return;const e=nw(nf,nu,ns),s=e<0?-tilt:tilt;NL[0]=NV[0]+TE[0]*s;NL[1]=NV[1]+TE[1]*s;NL[2]=NV[2]+TE[2]*s;
 const l=Math.hypot(NL[0],NL[1],NL[2]);NL[0]/=l;NL[1]/=l;NL[2]/=l;lie(LY,i,NL)}
const C=(al,L,k=1)=>cap([al[0]*L[0]*k,al[1]*L[1]*k,al[2]*L[2]*k]);
const LN=[0,0,0];
/* the light on a surface that faces along, up and right */
function Lf(nf,nu,ns){nw(nf,nu,ns);LN[0]=NV[0];LN[1]=NV[1];LN[2]=NV[2];return lit(ONE,LN,1,OY)}
/* how large it stands on the picture: nb the masses, n1 what shows from some 16 px, n2 from 40 px */
let nb=0,n1=0,n2=0;
function sizes(size,dist){const ks=size/dist*.4663/Math.tan(cam.fov*PI/360);nb=smooth(.008,.013,ks);n1=smooth(.02,.036,ks);n2=smooth(.05,.09,ks)}
function eye(x,y,z,S){const vx=cam.x-x,vy=cam.y-y,vz=cam.z-z,dist=Math.hypot(vx,vy,vz)||1;TE[0]=vx/dist;TE[1]=vy/dist;TE[2]=vz/dist;EX=TE[0]*S;EY=TE[1]*S;EZ=TE[2]*S;return dist}

export function glider(Ly,op,bt,a,d,time){const B=frame(d),S=d.span*a.s;LY=Ly;OP=op;BT=bt;SD=a.sd;ID=0;OX=a.x;OY=a.y;OZ=a.z;
 basis(a.h,a.pt,a.ro);const dist=eye(a.x,a.y,a.z,S);sizes(len(B,S),dist);
 if(B.type==='turtle')turtle(a,d,B,S,time);else ray(a,d,B,S,time)}

/* A TURTLE: the shell as two masses that cross, so that it is a dome from any side, the pale belly under it; the head on its neck; the
   front flippers rowing, the hind ones steering; near by the plates of the shell, its pale rim, the scales on the flippers, an eye */
function turtle(a,d,B,S,time){
 const sl=B.sl*S,sw=B.sw*S,sh=B.sh*S,sb=B.sb*S,eU=nw(0,1,0),eR=nw(0,0,1),eF=nw(1,0,0),el=Math.abs(eU),up=smooth(-.25,.25,eU),aF=Math.abs(eF),aR=Math.abs(eR);
 const Lt=Lf(0,1,0),Lb=Lf(0,-1,0),Ls=Lf(0,.3,eR<0?-1:1);
 const Lu=mix3(Lb,Ls,.6),cst=C(d.shell,Lt),css=C(d.shell,Ls,.85),cs=C(d.col,Ls),csu=C(d.col,Lt),csd=C(d.belly||mul(d.col,1.5),Lu),cb=C(d.belly||[.75,.7,.5],Lu),cme=mix3(css,cst,up);
 const end=1-smooth(.8,.97,aF);   /* a stroke along the body fades as it comes to point at the eye */
 /* THE SHELL, along the body and across it */
 ID=0;K(-sl*.52,sh*.28,0,sl*.02,sh*.5,0,sl*.52,sh*.28,0,lerp(sh*1.25+sb*.4,sw*2,el),cme,mix3(cme,cst,.5),3,.25,.003,end);
 if(nb<=0){ID=10;const hx=B.nf*S;K(hx-.04*S,sh*.1,0,hx+B.hl*S*.4,0,0,hx+B.hl*S,-sh*.15,0,B.hw*S*1.4,cs,cs,2,.3,.004,1);return}
 ID=1;{const f=sl*B.taper*.12;K(f,sh*.3,-sw*(1-.1*B.taper),f+sl*.02,sh*.55,0,f,sh*.3,sw*(1-.1*B.taper),lerp(sh*1.5,sl*.8,el),cme,cst,3,.25,.004,nb*(1-smooth(.5,.85,aR))*(1-smooth(.35,.75,el)))}
 /* from the side the dome has an edge: a mass along its top, where the round stroke under it ends soft */
 ID=3;K(-sl*.53,sh*.2,0,0,sh*.98,0,sl*.53,sh*.2,0,sh*.55,cst,cme,2,.25,.0035,nb*end*(1-smooth(.3,.65,el)));
 /* the belly: a pale band under the shell from the side, an oval from below */
 ID=2;K(-sl*.44,-sb*.05,0,0,-sb*.2,0,sl*.44,-sb*.05,0,lerp(sb*1.05,sw*1.6,Math.max(0,-eU)),cb,mul(cb,1.05),2,.3,eU<0?.008:.001,nb*end*(1-smooth(.3,.6,eU)));
 /* THE FRONT FLIPPERS: both row at once. th goes round once a beat, slowly through the stroke down and back, faster up and forward;
    the outer half follows the inner a little later. Sailing, or at rest, they are laid back along the shell */
 const ph=a.cl%1,th=TAU*ph+.25*(Math.cos(TAU*ph)-1),am=a.am,fo=a.fo;
 const e1=lerp(B.e0+am*B.amp*Math.cos(th),-.05,fo),e2=lerp(B.e0+am*B.amp*1.1*Math.cos(th-.5),-.1,fo),w1=lerp(B.back+am*.45*Math.cos(th-.7),-1.15,fo),w2=w1-lerp(.35,.12,fo)-am*.12*Math.sin(th);
 const side=eR<0?-1:1;
 for(let k=0;k<2;k++){const sg=k?side:-side,nearS=k===1,seg=B.fl*S*.5,r0f=B.ff*S,r0u=-sb*.1,r0s=sg*B.fs*S;
  const m0=r0f+Math.sin(w1)*Math.cos(e1)*seg,m1=r0u+Math.sin(e1)*seg,m2=r0s+sg*Math.cos(w1)*Math.cos(e1)*seg;
  const t0=m0+Math.sin(w2)*Math.cos(e2)*seg,t1=m1+Math.sin(e2)*seg,t2=m2+sg*Math.cos(w2)*Math.cos(e2)*seg;
  /* the flipper's plane: across its length and the line forward */
  let sf=t0-r0f,su=t1-r0u,ss=t2-r0s;const sl2=Math.hypot(sf,su,ss);sf/=sl2;su/=sl2;ss/=sl2;
  const hl=Math.hypot(sf,ss)||1,cf=ss*sg/hl,cs2=-sf*sg/hl;   /* the chord: level, across the flipper, forward */
  let pf=su*cs2,pu=ss*cf-sf*cs2,ps=-su*cf;   /* the flipper's normal, span times chord, turned up */
  if(pu<0){pf=-pf;pu=-pu;ps=-ps}
  const fe=nw(pf,pu,ps),cf1=mix3(mix3(csd,csu,.45),csu,smooth(-.15,.15,fe)),kk=nearS?1:.85;
  /* a blade on an arm: the arm from the shoulder narrow, the blade from before the wrist out to the tip, broadest behind the wrist and pointed */
  ID=4+k*3;const i=K(r0f,r0u,r0s,lerp(r0f,m0,.6),lerp(r0u,m1,.6),lerp(r0s,m2,.6),lerp(m0,t0,.12),lerp(m1,t1,.12),lerp(m2,t2,.12),B.fc*S*.55,mul(cf1,kk),mul(cf1,kk*1.06),2,.15,nearS?.006:.002,nb);lay(i,pf,pu,ps,.45);
  ID=6+k*3;const ib=K(lerp(r0f,m0,.55),lerp(r0u,m1,.55),lerp(r0s,m2,.55),lerp(m0,t0,.3),lerp(m1,t1,.3),lerp(m2,t2,.3),t0,t1,t2,B.fc*S*1.25,mul(cf1,kk),mul(cf1,kk*1.06),2,.15,nearS?.0062:.0022,nb);lay(ib,pf,pu,ps,.45);
  /* near by: the pale scales along its leading edge */
  if(n1>0){const lf=B.fc*S*.3;ID=5+k*3;const j=K(r0f+lf*.5*cf,r0u,r0s+lf*.5*cs2,m0+lf*cf,m1,m2+lf*cs2,t0+lf*.3*cf,t1,t2+lf*.3*cs2,B.fc*S*.3,mul(mix3(cf1,d.pale?C(d.pale,Ls):cf1,.5),kk),mul(cf1,kk),1,.35,nearS?.008:.003,n1);lay(j,pf,pu,ps,.45)}}
 /* THE HIND FLIPPERS, which steer */
 for(let k=0;k<2;k++){const sg=k?side:-side,sw2=Math.sin(time*.7+a.ph+k)*.012*S*(1-fo)+a.k*S*.3*sg;ID=16+k;
  const i=K(B.hf*S,-sb*.2,sg*B.hs*S,B.hf*S-B.hlen*S*.45,-sb*.25+sw2,sg*(B.hs*S+B.hlen*S*.35),B.hf*S-B.hlen*S*.85,-sb*.3+sw2*1.6,sg*(B.hs*S+B.hlen*S*.5),B.hlen*S*.6,csu,csu,2,.3,k?.004:.001,nb);lay(i,0,1,0)}
 /* THE HEAD on its neck, lowered when it grazes and nodding as it bites */
 {const gz=a.gz,nod=gz*Math.max(0,Math.sin(time*.9+a.ph))*.15,hf=B.nf*S,hl=B.hl*S,hw=B.hw*S,dn=gz*(.55+nod)*hl,bk=gz*.15*hl;ID=10;
  K(hf-.05*S,sh*.12,0,hf+hl*.15,sh*.05-dn*.3,0,hf+hl*.45-bk,-sh*.05-dn*.6,0,hw*1.2,cs,cs,2,.3,.004,1);
  K(hf+hl*.2-bk*.5,-sh*.02-dn*.4,0,hf+hl*.6-bk,-sh*.08-dn*.8,0,hf+hl-bk*1.5,-sh*.18-dn,0,hw*1.45,csu,cs,2,.25,.006,1);
  /* head-on the head is round */
  K(hf+hl*.55-bk,-sh*.06-dn*.7,-hw*.45,hf+hl*.58-bk,-sh*.05-dn*.7,0,hf+hl*.55-bk,-sh*.06-dn*.7,hw*.45,hw*1.3,cs,csu,3,.3,.007,nb*smooth(.55,.85,aF));
  /* near by the head has an upper and an under side: the crown darker, with its plates, and the pale throat and chin under it */
  if(n1>0){const so=n1*(1-smooth(.7,.95,aF)),cc=mul(csu,.72),ct2=mix3(cb,cs,.3);
   ID=40;K(hf+hl*.3-bk*.6,sh*.0-dn*.5+hw*.3,0,hf+hl*.62-bk,-sh*.06-dn*.8+hw*.34,0,hf+hl*.92-bk*1.4,-sh*.16-dn+hw*.2,0,hw*.6,cc,mix3(cc,csu,.4),2,.3,.008,so);
   ID=41;K(hf+hl*.05,-sh*.02-dn*.3-hw*.3,0,hf+hl*.5-bk,-sh*.08-dn*.75-hw*.42,0,hf+hl*.95-bk*1.5,-sh*.18-dn-hw*.3,0,hw*.55,ct2,mix3(ct2,cb,.5),2,.3,.008,so)}
  ID=13;
  /* near by: the beak and the eye, on the side turned to it */
  if(n2>0){const ce=mul(C(d.col,Ls),.15);K(hf+hl*.88-bk*1.4,-sh*.2-dn,0,hf+hl*.95-bk*1.5,-sh*.22-dn,0,hf+hl*1.02-bk*1.5,-sh*.24-dn,0,hw*.5,C(d.pale||d.belly||d.col,Ls),cs,1,.3,.009,n2);
   K(hf+hl*.62-bk,-sh*.02-dn*.75,side*hw*.5,hf+hl*.64-bk,-sh*.02-dn*.75,side*hw*.5,hf+hl*.66-bk,-sh*.02-dn*.75,side*hw*.5,hw*.32,ce,ce,3,.3,.012,n2*(1-smooth(.7,.95,aF)))}}
 if(n1<=0)return;
 /* NEAR BY. The plates of the shell: a row down the middle, a row on each side, light and dark streaks; its pale rim on the side turned to it */
 {const cm=C(d.mark||mul(d.shell,.6),Lt),cp=C(d.pale||mul(d.shell,1.4),Lt),vis=n1*smooth(-.05,.35,eU);ID=20;
  for(let k=0;k<5;k++){const f=sl*(.3-k*.15),c=mix3(k%2?cp:cm,cst,.45);K(f+sl*.07,sh*.62,0,f,sh*.66,0,f-sl*.07,sh*.62,0,sw*.38,c,mix3(c,cst,.4),0,.55,.012,vis*.85)}
  for(let sg=-1;sg<=1;sg+=2)for(let k=0;k<4;k++){const f=sl*(.25-k*.16),s=sg*sw*(.62-.06*Math.abs(k-1.5)),c=mix3((k+(sg>0?1:0))%2?cp:cm,cst,.4);ID=26+(sg>0?4:0)+k;
   K(f+sl*.02,sh*.55,s*.3,f,sh*.5,s*.65,f-sl*.03,sh*.35,s*1.02,sw*.36,c,mix3(c,cst,.5),2,.55,.01,vis*.8)}
  const rim=n1*(1-el)*.9;ID=36;K(-sl*.45,-sb*.15,side*sw*.75,0,-sb*.05,side*sw*1.0,sl*.45,-sb*.1,side*sw*.75,sh*.22,C(d.pale||cst,Ls),css,2,.35,.009,rim*end);
  ID=37;K(-sl*.5,-sb*.3,0,-sl*.55,-sb*.35,0,-sl*.5-.05*S,-sb*.4,0,.025*S,cs,cs,1,.35,.002,n1*end)}}

/* A RAY: each wing two bands, the leading one and the trailing one, from the root out to the tip, lying flat and bent by the wave of the
   beat; a body along the middle, flat from above and with its thickness from the side; the head (a manta's horns, an eagle ray's bill, a
   bat ray's brow) and the tail. The back is dark and the belly pale, and which shows goes by which side of each wing faces the eye. Near
   by: a manta's pale shoulders, an eagle ray's white spots, the leading edges, an eye, a manta's mouth and the spots on its belly */
function ray(a,d,B,S,time){
 const dl=B.dl*S,hs=S*.5,th=TAU*(a.cl%1),am=a.am,eU=nw(0,1,0),eF=nw(1,0,0),eR=nw(0,0,1),aF=Math.abs(eF),aR=Math.abs(eR),T=B.th*S;
 const Lt=Lf(0,1,0),Lb=mix3(Lf(0,-1,0),Lf(0,.2,eR<0?-1:1),.65),cT=C(d.col,Lt),cB=C(d.belly||[.85,.85,.82],Lb),cS=mix3(cT,cB,.5);
 const le=s=>lerp(dl*B.le,B.tf*S,Math.pow(s,B.bulge)),te=s=>lerp(-dl*.55,B.tf*S-.01*S,Math.pow(s,B.hollow));
 /* how far a place on the wing is lifted: s out along it, c back over it */
 const lift=(s,c)=>am*B.amp*S*Math.pow(s,1.5)*Math.sin(th-B.lagS*s-B.lagC*c)+(1-am)*.05*S*s*s+.02*S*s;
 const side=eR<0?-1:1,end=1-smooth(.8,.97,aF);
 /* THE BODY: flat from above, its thickness from the side, across it head-on */
 const top=smooth(-.12,.12,eU),cbd=mix3(cB,cT,top);
 ID=0;let i=K(-dl*.55,T*.2,0,0,T*.35,0,dl*.44,T*.1,0,B.hw*S*1.7,cbd,mix3(cbd,cT,.3),2,.3,.002,1);lay(i,0,1,0);
 /* THE WINGS, the far one first */
 for(let k=0;k<2;k++){const sg=k?side:-side,u1=lift(1,.5)-lift(0,.5),beta=Math.atan2(u1,hs),nu=Math.cos(beta),ns=-sg*Math.sin(beta),fe=nw(0,nu,ns);
  const Lw=lit(ONE,fe>=0?[NV[0],NV[1],NV[2]]:[-NV[0],-NV[1],-NV[2]],1,OY),cw=fe>=0?C(d.col,Lw):C(d.belly||[.85,.85,.82],mix3(Lw,Lb,.4)),cwn=k?cw:mul(cw,.88);   /* the pale underside of a lifted wing takes the light from the side it is turned to */
  for(let b=2;b>=0;b--){const c=[.17,.5,.83][b],P=s=>lerp(le(s),te(s),c),w=(le(.2)-te(.2))*.42,s0=.03,s1=.5,s2=1,kc=[1.08,1,.93][b];ID=2+k*4+b;
   const j=K(P(s0),lift(s0,c)+T*.1,sg*s0*hs,P(s1),lift(s1,c),sg*s1*hs,P(s2),lift(s2,c),sg*s2*hs,w,mul(cwn,kc),mul(cwn,kc*1.04),1,.25,(k?.003:0)+(2-b)*.0004,1);lay(j,0,nu,ns)}
  /* near by: the leading edge, a lighter line */
  if(n1>0){ID=12+k;const j=K(le(.08)-.01*S,lift(.08,0),sg*.08*hs,le(.55)-.005*S,lift(.55,0),sg*.55*hs,le(.97),lift(.97,0),sg*.97*hs,.022*S,mul(cwn,1.25),cwn,1,.35,(k?.004:.001),n1*.7);lay(j,0,nu,ns)}}
 /* the body's thickness from the side: the dark back over the pale belly; head-on, across */
 ID=14;K(-dl*.5,T*.22,0,0,T*.38,0,dl*.42,T*.18,0,T*.75,cT,cT,2,.3,.005,nb*end*(1-smooth(.5,.9,Math.abs(eU))));
 ID=15;K(-dl*.45,-T*.12,0,0,-T*.2,0,dl*.4,-T*.1,0,T*.6,cB,cB,2,.3,.004,nb*end*(1-smooth(.5,.9,Math.abs(eU))));
 ID=16;K(dl*.25,T*.05,-B.hw*S*.9,dl*.28,T*.3,0,dl*.25,T*.05,B.hw*S*.9,T*1.3,cS,cT,2,.3,.006,nb*smooth(.45,.8,aF)*(1-smooth(.5,.9,Math.abs(eU))));
 /* THE HEAD */
 const hf=dl*B.le;
 if(B.hp>0.03){ID=17;K(hf-B.hp*S*.4,T*.2+B.hup*S*.5,0,hf+B.hp*S*.3,T*.15+B.hup*S,0,hf+B.hp*S,-T*.05,0,B.hw*S,cT,mix3(cT,cB,.25),2,.3,.007,nb);
  ID=18;const ih=K(hf-B.hp*S*.3,T*.1,0,hf+B.hp*S*.3,T*.12,0,hf+B.hp*S*.95,-T*.02,0,B.hw*S*.9,cT,cT,2,.3,.006,nb);lay(ih,0,1,0)}
 if(B.ceph>0)for(let k=0;k<2;k++){const sg=k?side:-side,cur=Math.sin(time*.3+a.ph+k)*.01*S;ID=19+k;
  K(hf-.01*S,-T*.05,sg*B.hw*S*.44,hf+B.ceph*S*.55,-T*.15+cur,sg*B.hw*S*.5,hf+B.ceph*S,-T*.32+cur,sg*B.hw*S*.4,.04*S,cT,mix3(cT,cB,.2),1,.3,.007,nb)}
 /* THE TAIL, with a slow wave down it */
 {const tl=B.tl*S,t0=-dl*.5,w1=Math.sin(th-2)*.03*S*am+Math.sin(time*.6+a.ph)*.01*tl,w2=Math.sin(th-3)*.05*S*am+Math.sin(time*.6+a.ph-1)*.03*tl;ID=21;
  K(t0,0,0,t0-tl*.5,w1,Math.sin(time*.5+a.ph)*.02*tl,t0-tl,w2,Math.sin(time*.5+a.ph-1.2)*.05*tl,B.tw*S,cT,mul(cT,.8),1,.4,.003,nb)}
 if(n1<=0)return;
 /* NEAR BY. A manta's pale shoulders and an eagle ray's white spots, on its back */
 const back=n1*smooth(.05,.3,eU);
 if(d.patch&&back>0){const cp=C(d.patch,Lt);for(let k=0;k<2;k++){const sg=k?1:-1;ID=24+k;
  const j=K(dl*.3,T*.45,sg*.06*S,dl*.2,T*.42,sg*.11*S,dl*.08,T*.38,sg*.15*S,.05*S,cp,mix3(cp,cT,.3),2,.4,.012,back);lay(j,0,1,0)}}
 if(d.spots&&back>0){const cp=C(d.spots,Lt);for(let k=0;k<14;k++){const s=((k*.618)%1)*.85+.08,c=((k*.382+.17)%1)*.7+.15,sg=k%2?1:-1,f=lerp(le(s),te(s),c),u=lift(s,c);ID=26+k;
  const j=K(f+.008*S,u+T*.1,sg*s*hs,f,u+T*.1,sg*s*hs+.004*S,f-.008*S,u+T*.1,sg*s*hs,.02*S,cp,cp,3,.3,.014,back);lay(j,0,1,0)}}
 if(n2<=0)return;
 /* an eye on each side of the head; a manta's mouth, wide across its front, seen head-on; the dark spots on its pale belly, seen from below */
 const ce=mul(cT,.3);ID=42;K(hf-.02*S,T*.2,side*B.hw*S*.5,hf-.015*S,T*.21,side*B.hw*S*.5,hf-.01*S,T*.2,side*B.hw*S*.5,.022*S,ce,ce,3,.3,.016,n2);
 if(B.ceph>0){ID=43;K(hf+.005*S,-T*.15,-B.hw*S*.32,hf+.01*S,-T*.2,0,hf+.005*S,-T*.15,B.hw*S*.32,.03*S,mul(cT,.4),mul(cT,.4),1,.3,.016,n2*smooth(.5,.8,eF))}
 if(d.spot){const cp=C(d.spot,Lb),below=n2*smooth(.05,.3,-eU);for(let k=0;k<7;k++){const f=dl*(.2-k*.08),s=((k*.53)%1-.5)*.18*S;ID=44+k;
  const j=K(f+.006*S,-T*.3,s,f,-T*.3,s+.003*S,f-.006*S,-T*.3,s,.018*S,cp,cp,3,.3,.016,below);lay(j,0,1,0)}}}

/* A JELLYFISH, in a layer of its own that the water shows through. The bell: a dome from the side (a stroke from the middle of the rim up
   past the crown, broad at its start and narrowing), a disc from above or below (a round stroke that lies in the plane of the rim), the one
   giving way to the other as the eye goes round it. Its rim; under it the arms and threads, each one or two strokes along its chain. Near by:
   the rings of a moon jelly, the dark rays of a sea nettle, the pale warts of a mauve stinger */
export function jelly(Ly,op,bt,a,d,time){const B=frame(d),S=d.size*a.s;LY=Ly;OP=op;BT=bt;SD=a.sd;ID=0;
 const dist=eye(a.x,a.y,a.z,S);sizes(S*(1+Math.min(B.tl,1.5)*.4),dist);
 const Wd=S*(1-B.sq*a.c),hb=S*B.bh*(1+.3*a.c),ea=A[0]*TE[0]+A[1]*TE[1]+A[2]*TE[2],el=Math.abs(ea);
 const Lt=lit(ONE,A,1,a.y),Ls=lit(ONE,[TE[0]-A[0]*ea,TE[1]-A[1]*ea+.3,TE[2]-A[2]*ea],1,a.y),cb=C(d.col,Ls),ct=C(d.col,Lt,1.1),cr=mix3(ct,GLINT,.2);
 const X=(r,an,up)=>{const c=Math.cos(an),s=Math.sin(an);return[a.x+(P[0]*c+Q[0]*s)*r+A[0]*up,a.y+(P[1]*c+Q[1]*s)*r+A[1]*up,a.z+(P[2]*c+Q[2]*s)*r+A[2]*up]};
 const J=(p0,p1,p2,w,c1,c2,shape,dry,o)=>{const id=ID++;if(o<=.004)return -1;return put(LY,p0[0],p0[1],p0[2],p1[0],p1[1],p1[2],p2[0],p2[1],p2[2],w,c1,c2,shape,BT,dry,OP*o,(SD+id*.0731)%1)};
 /* the dome from the side, the disc from above */
 const top=[a.x+A[0]*hb*1.08,a.y+A[1]*hb*1.08,a.z+A[2]*hb*1.08],mid=[a.x+A[0]*hb*.5,a.y+A[1]*hb*.5,a.z+A[2]*hb*.5];
 J([a.x,a.y,a.z],mid,top,Wd,cb,ct,1,.2,.55*(1-smooth(.75,.97,el)));
 {const i=J(X(Wd*.5,0,hb*.3),X(0,0,hb*.32),X(Wd*.5,PI,hb*.3),Wd,ct,cb,3,.2,.45*(.25+.75*smooth(.2,.8,el)));if(i>=0)lie(LY,i,A)}
 /* far off: the threads and arms as one trail under it */
 const L=Math.max(B.al,B.tl)*S,far=1-nb;
 if(far>0){const v=a.arm;const p2=v?[v[(NODES-1)*3],v[(NODES-1)*3+1],v[(NODES-1)*3+2]]:[a.x-A[0]*L,a.y-A[1]*L,a.z-A[2]*L];J([a.x-A[0]*hb*.05,a.y-A[1]*hb*.05,a.z-A[2]*hb*.05],[(a.x+p2[0])*.5,(a.y+p2[1])*.5,(a.z+p2[2])*.5],p2,Wd*.35,C(d.arm||d.col,Ls),cb,1,.5,.35*far)}
 if(nb<=0||!a.arm)return;
 /* the rim: four arcs that lie in its plane */
 {const cr2=mul(cr,1.1);for(let k=0;k<4;k++){const a0=k*PI/2+a.ph;const i=J(X(Wd*.5,a0,0),X(Wd*.5,a0+PI/4,0),X(Wd*.5,a0+PI/2,0),S*.035,cr2,cr,2,.3,.4*nb);if(i>=0)lie(LY,i,A)}}
 /* a moon jelly's short fringe, hanging round the rim */
 if(B.fringe){const cf=mul(cb,1.05);for(let k=0;k<4;k++){const a0=k*PI/2+a.ph+PI/4,dn=-S*.06;const i=J(X(Wd*.5,a0,dn),X(Wd*.52,a0+PI/4,dn*1.2),X(Wd*.5,a0+PI/2,dn),S*.07,cf,cf,4,.3,.3*nb);if(i>=0)lie(LY,i,A)}}
 /* the arms and the threads, along their chains */
 {const v=a.arm,n=B.arms+B.tent,ca=C(d.arm||d.col,Ls),cth=C(d.tent||d.col,Ls);
  for(let j=0;j<n;j++){const oral=j<B.arms,o=j*NODES*3,p=i=>[v[o+i*3],v[o+i*3+1],v[o+i*3+2]];
   if(oral){const w=B.aw*S*(B.frill?1:.62),c=B.frill?ca:mix3(mix3(ca,cb,.5),cr,.35),o=B.frill?.5:.46;J(p(0),p(1),p(2),w,c,mul(c,1.1),2,.4,o*nb);J(p(1),p(2),p(3),w*.8,c,mul(c,.95),2,.45,o*.9*nb);
    /* the frills: a second, wavier band along it */
    if(B.frill&&n1>0){const q=p(2),wv=Math.sin(time*.7+j*2)*w*.6;J(p(1),[q[0]+P[0]*wv,q[1],q[2]+Q[2]*wv],p(3),w*.6,mul(c,1.15),c,2,.5,.4*n1)}}
   else{/* a thread: far off one line; near by two, the lower one fainter, with a slow wave across it that goes down the thread, so that it hangs and is no straight rod */
    const p1=p(1),p2=p(2),p3=p(3),an=j*2.4+a.ph,wl=Math.hypot(p3[0]-p1[0],p3[1]-p1[1],p3[2]-p1[2])*.16*n1,w1=Math.sin(time*.45+j*1.7)*wl,w2=Math.sin(time*.45+j*1.7-1.9)*wl,qx=P[0]*Math.cos(an)+Q[0]*Math.sin(an),qy=P[1]*Math.cos(an)+Q[1]*Math.sin(an),qz=P[2]*Math.cos(an)+Q[2]*Math.sin(an);
    J(p(0),[p1[0]+qx*w1,p1[1]+qy*w1,p1[2]+qz*w1],[lerp(p3[0],p2[0],n1),lerp(p3[1],p2[1],n1),lerp(p3[2],p2[2],n1)],S*.02,cth,mul(cth,.8),1,.5,.55*nb);
    J(p2,[(p2[0]+p3[0])*.5+qx*w2,(p2[1]+p3[1])*.5+qy*w2,(p2[2]+p3[2])*.5+qz*w2],p3,S*.016,mul(cth,.8),mul(cth,.7),1,.5,.4*n1)}}}
 if(n1<=0)return;
 /* NEAR BY */
 if(B.rings){const cg=C(d.ring||[.7,.5,.75],Lt);for(let k=0;k<4;k++){const a0=k*PI/2+a.ph+.3;const i=J(X(Wd*.2,a0-1.1,hb*.35),X(Wd*.28,a0,hb*.36),X(Wd*.2,a0+1.1,hb*.35),S*.05,cg,mul(cg,1.1),2,.3,.6*n1);if(i>=0)lie(LY,i,A)}}
 if(B.stripes){const cs=C(d.stripe||mul(d.col,.4),Ls);for(let k=0;k<B.stripes;k++){const a0=k/B.stripes*TAU+a.ph,c=Math.cos(a0),s=Math.sin(a0),fr=(P[0]*c+Q[0]*s)*TE[0]+(P[1]*c+Q[1]*s)*TE[1]+(P[2]*c+Q[2]*s)*TE[2];
  J(X(Wd*.07,a0,hb*.98),X(Wd*.36,a0,hb*.7),X(Wd*.5,a0,hb*.04),S*.03,cs,cs,1,.4,.5*n1*(.3+.7*smooth(-.3,.5,fr)))}}
 if(B.warts&&n2>0){const cw=C(d.wart||mul(d.col,1.3),Ls);for(let k=0;k<12;k++){const a0=k*2.4+a.ph,h=(.3+.6*((k*.618)%1)),r=Wd*.5*Math.sqrt(1-h*h*.8);J(X(r,a0,hb*h),X(r,a0+.04,hb*h),X(r,a0+.08,hb*h),S*.04,cw,cw,3,.3,.6*n2)}}}
