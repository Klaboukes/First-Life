// Crocodiles: the frame of the animal, how it lies and swims in the water, and how it is painted.
// A crocodile in the water is a low line: the tip of the snout with its nostrils, the two bumps of the eyes on a flat skull, a dip at the neck, the
// ridged back, and the crest of the tail that sculls behind it. It lies still for minutes, sinks until only eyes and nostrils show, swims with
// its tail alone, legs laid back, and when it strikes the head and shoulders come out of the water with the jaws open.
// It is painted whole, as masses along its spine, in a layer that the water cuts (FLOAT in brush.js): what is under the surface is not seen.
// What it hunts and when is the scene's (crossing.js); here is only how it moves to what it is told (drift) and its paint (croc).
import {TAU,SEA,lerp,smooth,mul,mix3} from '../world/world.js';
import {put,lie} from '../paint/brush.js';
import {lit,SUNH,LIGHT,cam} from '../paint/paint.js';

const clamp=(x,a,b)=>x<a?a:x>b?b:x,UPN=[0,1,0];
const cap=c=>{const m=Math.max(c[0],c[1],c[2]);if(m>1.2){const k=1.2/m;c[0]*=k;c[1]*=k;c[2]*=k}return c};
const hh=(sd,i)=>{const v=Math.sin((sd*91+i)*12.9898)*43758.5453;return v-Math.floor(v)};

/* THE FRAME, along the animal from the tip of the snout (0) to the tip of the tail (1): a Nile crocodile's head is a seventh of it, its tail half.
   TOP: how high its top line lies over the water as it floats, in metres for an animal of 4.2 m (the eyes are the highest of it); HALF: half its
   width there, as a share of its length. Its own place (x, z) is at SHO of its length, between the shoulders */
const TOPQ=[0,.02,.09,.118,.15,.19,.26,.4,.52,.65,.8,1],TOPY=[.04,.06,.05,.135,.105,.06,.125,.145,.115,.065,.01,-.06];
const HQ=[0,.02,.1,.15,.2,.3,.42,.52,.66,.82,1],HW=[.016,.021,.026,.04,.043,.07,.076,.06,.036,.016,.004];
const tab=(Q,V,q)=>{let i=1;while(i<Q.length-1&&Q[i]<q)i++;return lerp(V[i-1],V[i],clamp((q-Q[i-1])/(Q[i]-Q[i-1]),0,1))};
const SHO=.3;

/* IT MOVES to what it is told: tv how fast, th which way, tsub how deep it lies (0 afloat, .6 eyes and nostrils only, 1.6 gone), tup how far head and
   shoulders are lifted out, tjaw how far the jaws are open. It turns only as it swims; its tail beats faster and wider the faster it goes */
export function drift(a,d,dt,time){const strike=a.tv>5;a.v+=(a.tv-a.v)*Math.min(1,dt*(strike?7:1.1));
 let dh=a.th-a.h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));const wm=.12+.5*a.v;a.w+=(clamp(dh*1.4,-wm,wm)-a.w)*Math.min(1,dt*2.2);a.h+=a.w*dt;
 a.x+=Math.cos(a.h)*a.v*dt;a.z+=Math.sin(a.h)*a.v*dt;a.wv+=dt*(.45+2.1*Math.min(a.v,4));a.amp+=(.22+.78*smooth(.1,2.4,a.v)-a.amp)*Math.min(1,dt*1.5);
 a.sub+=(a.tsub-a.sub)*Math.min(1,dt*(a.tsub<a.sub?2.4:.7));a.up+=(a.tup-a.up)*Math.min(1,dt*(a.tup>a.up?8:2.2));a.jaw+=(a.tjaw-a.jaw)*Math.min(1,dt*(a.tjaw>a.jaw?10:16))}

/* where a place on its spine is: q along it, into o (x, how high its top line is over the water, z) */
function spine(a,L,q,o){const f=(SHO-q)*L,k=L/4.2,tail=Math.max(0,q-.3)/.7,bw=clamp(a.w,-.8,.8),
  /* the tail sculls in wide sweeps, more toward its tip, and the hind body goes with it: a wave that runs down it (it was a plank with a tip that wagged: the
     owner, 2026-12-17); and the whole of it bends into a turn, the head leading */
  lat=L*.15*a.amp*tail*(.25+.75*tail)*Math.sin(a.wv-q*5.2)+bw*L*.2*(q<SHO?SHO-q:-tail*.6);
 const c=Math.cos(a.h),s=Math.sin(a.h);o[0]=a.x+c*f-s*lat;o[2]=a.z+s*f+c*lat;
 o[1]=tab(TOPQ,TOPY,q)*k-a.sub*(q<.17?.075:.27)*k+a.up*L*.14*Math.max(0,1-q/.48);return o}
/* the tip of its snout, for the scene: where it strikes */
export const snout=(a,d,o)=>spine(a,d.size*a.s,.02,o);

/* THE PAINT. Ly: the layer the water cuts; Wl: soft strokes that lie on the water */
const P0=[0,0,0],P1=[0,0,0],P2=[0,0,0];
export function croc(Ly,Wl,op,bt,a,d,time,Fl){const L=d.size*a.s,k=L/4.2,vx=cam.x-a.x,vy=cam.y-SEA,vz=cam.z-a.z,dist=Math.hypot(vx,vy,vz)||1;
 /* how large it stands on the picture, by what shows of it: detail in two soft steps */
 const ks=L*.3/dist*.4663/Math.tan(cam.fov*Math.PI/360),n1=smooth(.02,.036,ks),n2=smooth(.05,.09,ks),ex=vx/dist*.04*k,ey=vy/dist*.04*k,ez=vz/dist*.04*k;
 const sv=a.sv===undefined?1:a.sv,Lm=lit([1,1,1],[SUNH[0]*.35,.75,SUNH[2]*.35],sv,SEA+.2,.9),C=(al,m)=>cap([al[0]*Lm[0]*m,al[1]*Lm[1]*m,al[2]*Lm[2]*m]);
 const back=C(d.col,1),back2=C(mix3(d.col,d.col2,.22),1.05),flank=C(mix3(d.col,d.col2,.5),1),dark=C(d.band,1),pale=C(d.col2,1.1);let id=0;
 /* a mass along the spine from q0 to q2, w wide; its top line is the spine's: the stroke lies half its width lower (h: how much of that, for what is flatter than wide) */
 const M=(q0,q2,w,c1,c2,shape,h,lift=0,o=1)=>{spine(a,L,q0,P0);spine(a,L,(q0+q2)/2,P1);spine(a,L,q2,P2);const dy=-w*h;
  put(Ly,P0[0]+ex*lift,SEA+P0[1]+dy+ey*lift,P0[2]+ez*lift,P1[0]+ex*lift,SEA+P1[1]+dy+ey*lift,P1[2]+ez*lift,P2[0]+ex*lift,SEA+P2[1]+dy+ey*lift,P2[2]+ez*lift,w,c1,c2,shape,bt,.3,op*o,(a.sd+(id++)*.0731)%1)};
 /* THE BODY: the trunk, the root of the tail, the tail's blade */
 M(.17,.4,HW[6]*2*L,back,back2,0,.47);M(.34,.56,HW[6]*1.9*L,back2,back,0,.47);
 M(.5,.8,HW[7]*1.7*L,back,flank,1,.44);
 M(.74,1,HW[9]*2.6*L,back,dark,1,.5);
 /* SEEN FROM ABOVE its back is as wide as the animal: what of it is out of the water, laid on the water in its own colours, the more the steeper the eye looks
    down on it and the less the deeper it lies. Without it a crocodile under a high eye was the thin line of its ridge */
 if(Fl){const top=clamp(vy/dist*2.2-.15,0,1)*clamp(1-a.sub/1.3,0,1);
  if(top>.02){const F=(q0,q2,w,c1,c2,sd)=>{spine(a,L,q0,P0);spine(a,L,(q0+q2)/2,P1);spine(a,L,q2,P2);const i=put(Fl,P0[0],SEA+.03,P0[2],P1[0],SEA+.03,P1[2],P2[0],SEA+.03,P2[2],w,c1,c2,2,bt,.3,op*top,(a.sd+sd)%1);lie(Fl,i,UPN)};
   F(.01,.13,HW[2]*2*L,back,back2,.11);F(.1,.21,HW[4]*2*L,back2,back,.13);F(.17,.42,HW[6]*2*L,back,back2,.15);F(.36,.6,HW[6]*1.8*L,back2,back,.17);F(.55,.82,HW[8]*2*L,back,dark,.19);F(.78,1,HW[9]*2*L,dark,dark,.21)}}
 /* THE HEAD: the skull behind the eyes and the neck, then the long flat snout. Jaws that open turn about their hinge under the eyes: the upper one with the head, the lower one drops */
 M(.105,.22,HW[4]*2.1*L,back,back2,2,.4,.3);
 {const j=a.jaw,hl=.13*L;spine(a,L,.135,P0);spine(a,L,.07,P1);spine(a,L,.004,P2);const w=HW[2]*2.2*L,lift=j*hl*.42;id=6;
  put(Ly,P0[0],SEA+P0[1]-w*.4,P0[2],P1[0],SEA+P1[1]-w*.4+lift*.5,P1[2],P2[0],SEA+P2[1]-w*.4+lift,P2[2],w,back,back2,0,bt,.3,op,(a.sd+.431)%1);
  if(j>.03){const drop=j*hl*.3;
   put(Ly,P0[0],SEA+P0[1]-w*.9,P0[2],P1[0],SEA+P1[1]-w*.75-drop*.5,P1[2],P2[0],SEA+P2[1]-w*.6-drop,P2[2],w*.8,flank,pale,0,bt,.3,op*smooth(.03,.2,j),(a.sd+.517)%1);
   /* the inside of the mouth, pale, between them */
   const cm=C([.74,.6,.42],1);put(Ly,P0[0]+ex,SEA+P0[1]-w*.62+ey,P0[2]+ez,P1[0]+ex,SEA+P1[1]-w*.5+lift*.25-drop*.25+ey,P1[2]+ez,(P1[0]+P2[0])/2+ex,SEA+(P1[1]+P2[1])/2-w*.45+lift*.4-drop*.4+ey,(P1[2]+P2[2])/2+ez,(lift+drop)*.45+.01,cm,mul(cm,.8),2,bt,.3,op*smooth(.1,.5,j),(a.sd+.603)%1)}}
 /* the eyes: two bumps, the highest of it; and the nostrils at the tip */
 id=10;for(let s=-1;s<=1;s+=2){spine(a,L,.118,P0);const c=Math.cos(a.h),sn=Math.sin(a.h),ox=-sn*s*HW[3]*L*.75,oz=c*s*HW[3]*L*.75,w=.027*L;
  put(Ly,P0[0]+ox-c*w*.5,SEA+P0[1]-w*.32,P0[2]+oz-sn*w*.5,P0[0]+ox,SEA+P0[1]-w*.26,P0[2]+oz,P0[0]+ox+c*w*.5,SEA+P0[1]-w*.34,P0[2]+oz+sn*w*.5,w,back,dark,3,bt,.3,op,(a.sd+.7+s*.05)%1)}
 {spine(a,L,.016,P0);const c=Math.cos(a.h),sn=Math.sin(a.h),w=.03*L;put(Ly,P0[0]-c*w*.5,SEA+P0[1]-w*.3,P0[2]-sn*w*.5,P0[0],SEA+P0[1]-w*.26,P0[2],P0[0]+c*w*.5,SEA+P0[1]-w*.3,P0[2]+sn*w*.5,w,back,back,3,bt,.3,op*n1,(a.sd+.81)%1)}
 /* NEAR BY: the ridges of the back in rows, the saw of the tail's crest, the dark bars over the tail */
 if(n1>0){const c=Math.cos(a.h),sn=Math.sin(a.h);
  /* the ridges run along it, in two rows, each a low tooth on the line of the back: drawn across it they would be beads from the side */
  for(let i=0;i<18;i++){const r=i%2?1:-1,q=lerp(.2,.53,(i>>1)/8)+(i%2)*.018;spine(a,L,q-.012,P0);spine(a,L,q+.05,P1);const hw=tab(HQ,HW,q+.02)*L*.42*r,w=.026*L;
   put(Ly,P0[0]-sn*hw+ex,SEA+P0[1]-w*.12+ey,P0[2]+c*hw+ez,(P0[0]+P1[0])/2-sn*hw+ex,SEA+(P0[1]+P1[1])/2-w*.12+ey,(P0[2]+P1[2])/2+c*hw+ez,P1[0]-sn*hw+ex,SEA+P1[1]-w*.12+ey,P1[2]+c*hw+ez,w,i%2?back:dark,i%2?dark:back,2,bt,.4,op*n1,(a.sd+.2+i*.047)%1)}
  for(let i=0;i<8;i++){const q=lerp(.55,.95,i/7);spine(a,L,q-.024,P0);spine(a,L,q+.062,P1);const w=.017*L*(1-.35*i/7);
   put(Ly,P0[0]+ex,SEA+P0[1]-w*.05+ey,P0[2]+ez,(P0[0]+P1[0])/2+ex,SEA+(P0[1]+P1[1])/2-w*.05+ey,(P0[2]+P1[2])/2+ez,P1[0]+ex,SEA+P1[1]-w*.05+ey,P1[2]+ez,w*1.8,dark,dark,2,bt,.4,op*n1,(a.sd+.3+i*.053)%1)}
  for(let i=0;i<4;i++){const q=lerp(.6,.9,i/3)+(hh(a.sd,i)-.5)*.03;M(q-.022,q+.022,tab(HQ,HW,q)*L*1.9,dark,dark,3,.55,1,n1*.8)}
  /* an eye, the pale edge of the jaw */
  if(n2>0){M(.015,.11,HW[2]*L*.5,pale,pale,0,2.1,1.4,n2*.7)}}
 /* WHAT THE WATER TAKES: a pale line along what lies in it, less the deeper it lies; the furrow behind one that swims */
 if(Wl){const hor=mix3(LIGHT.sky[0],LIGHT.sky[1],.5),wp=cap(mix3(hor,[LIGHT.pale[0]*LIGHT.tint[0],LIGHT.pale[1]*LIGHT.tint[1],LIGHT.pale[2]*LIGHT.tint[2]],.45)),o=clamp(1-a.sub/1.2,0,1);
  const flat=(q0,q2,w,oo,sd)=>{if(oo<=.004)return;spine(a,L,q0,P0);spine(a,L,(q0+q2)/2,P1);spine(a,L,q2,P2);const i=put(Wl,P0[0],SEA+.015,P0[2],P1[0],SEA+.015,P1[2],P2[0],SEA+.015,P2[2],w,wp,wp,4,bt,.3,op*oo,sd);lie(Wl,i,UPN)};
  flat(0,.62,L*.26,.2*o,(a.sd+.9)%1);
  const mv=smooth(.3,2,a.v);if(mv>0){const c=Math.cos(a.h),sn=Math.sin(a.h);spine(a,L,.3,P0);const i=put(Wl,P0[0],SEA+.015,P0[2],P0[0]-c*L*.8,SEA+.015,P0[2]-sn*L*.8,P0[0]-c*L*1.7,SEA+.015,P0[2]-sn*L*1.7,L*.5,wp,wp,4,bt,.3,op*.2*mv*clamp(1.4-a.sub,0,1),(a.sd+.95)%1);lie(Wl,i,UPN)}}}
