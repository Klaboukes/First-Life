// The ground close to the eye: what lies and stands between the tufts where the eye comes low over the land. Sprays of short grass, each a dry
// upward touch that breaks into blades at its tip, with single blades among them; old leaves and twigs under the trees; pebbles, grit and dry
// stalks where little grows; here and there one head of a flower that has its field there. Level 2 of the low growth (flora.js sows it, paint.js lays it
// in tiles near the eye). It takes over from the soft turf of herbs.js, which stands for it from some 15 units on, and is gone at 30: each mark has a rank of its own
// between NEARBY and 1, so it thickens as the eye comes down and nothing comes on at once.
// Its tones lie close together and its touches are broad: thin blades in strong contrasts made the picture flicker as it slid by from low down.
import {TAU,lerp,smooth,clamp,mix3,mul,vn} from '../world/world.js';
import {W,lit,SUNH,GLINT} from '../paint/paint.js';
import {habit} from './herbs.js';

/* how many marks to a step of the ground (1.7 units square): across and along, two at each place where the grass is thick. NEARBY: the least rank (RANKL in paint.js: gone at 30 units).
   REACH: through a long lens it shows less far than the tufts do */
const N=8,NEARBY=.75,REACH=.6,UP=[0,1,0];
const DEAD=[.3,.2,.11],TWIG=[.2,.15,.11],STRAW=[.52,.43,.24];
/* c: the corners of the step (x, z, the colour of the ground, of the meadow, the way it faces, sun, height over the sea, how much wood, how much snow), as flora.js reckons them: [00, 10, 01, 11];
   o: for the step: grass (how thick, 0 to 1), tall (how high the grass of the place is), stones (how many lie about), heads [{d, col, m}], leaves (colours of the trees' leaves), shade(x, z): how deep the shadow of a tree lies there (0 to 1);
   put: the brush, born(): when the next mark is put down, R: dice, at: the height of the ground */
/* where the stones lie: not spread evenly but gathered, in stretches a few steps wide with hardly any between them, and in a line along the water where the waves leave them */
const stony=(X,Z,e)=>.05+1.5*smooth(.57,.75,vn(X*.4+31,Z*.4+5)*.7+vn(X*1.3,Z*1.3+11)*.3)+1.7*smooth(.3,.5,e)*smooth(1,.65,e)*smooth(.35,.6,vn(X*.11+3,Z*.11+17));
export function sward(put,born,R,at,c,o){const q=(a,b)=>a+(b-a)*R(),G=W.ground,[A,B,C,D]=c;
 const bl=(k,i,u,v)=>(A[k][i]*(1-u)+B[k][i]*u)*(1-v)+(C[k][i]*(1-u)+D[k][i]*u)*v,v3=(k,u,v)=>[bl(k,0,u,v),bl(k,1,u,v),bl(k,2,u,v)],v1=(k,u,v)=>(A[k]*(1-u)+B[k]*u)*(1-v)+(C[k]*(1-u)+D[k]*u)*v;
 const rank=(p=1)=>NEARBY+(.995-.06-NEARBY)*Math.pow(R(),p),tip=c=>[c[0]*1.12+.006*GLINT[0],c[1]*1.1+.006*GLINT[1],c[2]*1.05];
 /* a mark that lies on the ground, l long, the way a */
 const flat=(rk,x,z,l,a,w,c1,c2,sh,dry,n,up=.02,bow=0)=>{const dx=Math.cos(a)*l/2,dz=Math.sin(a)*l/2;put(rk,[x-dx,at(x-dx,z-dz)+up,z-dz],[x-dz*bow,at(x,z)+up*1.3,z+dx*bow],[x+dx,at(x+dx,z+dz)+up,z+dz],w,c1,c2,sh,dry,0,0,0,0,0,0,REACH,n)};
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const u=(i+R())/N,v=(j+R())/N,e=v1('e',u,v);if(e<.2)continue;
  const x=lerp(A.x,B.x,u),z=lerp(A.z,C.z,v),sv=v1('sv',u,v)*(1-o.shade(x,z)),n=v3('n',u,v),wood=v1('wood',u,v),sn=v1('sn',u,v),gr=v3('g',u,v),y=at(x,z),L=(alb,k,nn=n)=>lit(alb,nn,sv,y,k);
  born();
  /* it stands in patches a few steps wide, thick and dark or short and light, and within one it leans the same way */
  const X=x+W.nx,Z=z+W.nz,lean=vn(X*.16+3,Z*.16+9)*2*TAU,pt=vn(X*.55,Z*.55)*.65+vn(X*1.7+7,Z*1.7)*.35,pk=smooth(.25,.75,pt),thick=o.grass*smooth(.7,2,e)*(1-.55*wood)*(W.snow?.3*(1-.8*sn):1-.85*sn)*lerp(.72,1.08,pk);
  if(R()<thick){/* a spray of short grass: first its dark foot, broad and low, then the spray itself, then blades that stand out */
   const al=W.snow?[.5,.42,.26]:mul(v3('m',u,v),1-.3*wood),c0=R()<.05?mix3(al,STRAW,.35):al,h=o.tall*q(.75,1.25)*lerp(.75,1.3,pk),a=lean+q(-.7,.7),ln=h*q(.25,.75),lx=Math.cos(a)*ln,lz=Math.sin(a)*ln,nn=[SUNH[0]*.3,.9,SUNH[2]*.3],t=lerp(1.07,.9,pk);
   const dk=L(c0,q(.78,.87)*t,nn),md=L(c0,q(.92,1.03)*t,nn),w=q(.065,.11)+h*.09;
   put(rank(1.6),[x,y-.06,z],[x+lx*.12,y+h*.32,z+lz*.12],[x+lx*.6,y+h*.85,z+lz*.6],w*1.45,dk,mul(dk,1.1),1,.3,0,h*.1,.2,0,.4,0,REACH);
   for(let k=0;k<2;k++){const bx=x+q(-.13,.13),bz=z+q(-.13,.13),g=q(.8,1.1);put(rank(1.1),[bx,y-.04,bz],[bx+lx*.25,y+h*.62*g,bz+lz*.25],[bx+lx*g,y+h*g,bz+lz*g],w,md,tip(md),1,.3,0,h*.25,.35,0,.4,0,REACH)}
   if(R()<.7){const b=a+q(-1,1),k=h*q(1.05,1.6),r=k*q(.25,.6),bx=x+q(-.12,.12),bz=z+q(-.12,.12),lt=L(c0,q(.99,1.14)*t,nn);put(Math.max(.86,rank(.7)),[bx,y-.03,bz],[bx+Math.cos(b)*r*.28,y+k*.66,bz+Math.sin(b)*r*.28],[bx+Math.cos(b)*r,y+k*.95,bz+Math.sin(b)*r],.026+k*.065,lt,tip(lt),1,.3,0,k*.3,.4,0,0,0,REACH)}
   continue}
  /* bare ground: so that no broad stroke of it lies bare, thin soft paint of its own colour, a little lighter or darker, and among it a touch of the brush that shows.
     In one stretch they run much the same way, as a brush goes. (Touches alone, each with its ridge of paint, lay on sand like wood shavings) */
  if(R()<.6){const k=q(.86,1.1),b=L(gr,k),hard=R()<.25;flat(NEARBY+.05*R(),x,z,hard?q(.25,.6):q(.45,1),lean+q(-.7,.7),hard?q(.08,.17):q(.22,.45),hard?mul(b,lerp(1,1/k,.5)):b,mul(b,q(.97,1.04)),hard?0:4,.45,n,.025,q(-.2,.2))}
  if(sn>.45){if(R()<.04){const h=q(.1,.28),a=R()*TAU,s=L(STRAW,.8,UP);put(rank(),[x,y-.03,z],[x+Math.cos(a)*h*.1,y+h*.6,z+Math.sin(a)*h*.1],[x+Math.cos(a)*h*.4,y+h,z+Math.sin(a)*h*.4],.02,s,s,1,.3,0,h*.2,.2,0,0,0,REACH)}continue}
  const r=R();
  if(r<wood*.8){/* under trees: an old leaf, or a twig */
   if(R()<.12){const b=L(TWIG,q(.8,1.2));flat(rank(),x,z,q(.2,.55),R()*TAU,q(.018,.035),b,tip(b),1,.2,n,.04,q(-.3,.3))}
   else{const lf=o.leaves.length&&R()<o.fresh?o.leaves[Math.floor(R()*o.leaves.length)]:DEAD,b=L(mix3(lf,DEAD,q(0,.5)),q(.75,1.25));flat(rank(),x,z,q(.09,.17),R()*TAU,q(.05,.09),b,tip(b),2,.15,[n[0]+q(-.4,.4),n[1],n[2]+q(-.4,.4)],.035,q(-.3,.3))}}
  else if(R()<o.stones*(1-.75*thick)*stony(X,Z,e)){/* a pebble. It lies: wider than it is high, a little sunk, of one tone that is its own (some dark, some pale, none far from the ground it lies on).
   One that is large enough to be seen as a thing has a thin shadow beside it on the ground and a touch of light on top; grit is one dab */
   const s=.018+.095*Math.pow(R(),3.4),up=[SUNH[0]*.3,.9,SUNH[2]*.3],al=mix3(R()<.5?G.rock:G.rock2,gr,q(.3,.65)),bd=L(al,q(.78,1.1),up),a=R()*TAU,dx=Math.cos(a)*s,dz=Math.sin(a)*s,hh=s*q(.5,.8),rk=rank(s>.06?1.6:.8);
   if(s>.04){const sc=lit(gr,n,sv*.3,y,.9),ox=-SUNH[0]*s*.55,oz=-SUNH[2]*s*.55;flat(rk-.004,x+ox,z+oz,s*2.1,a,hh*1.5,sc,sc,3,.1,n,.012)}
   put(rk,[x-dx,y+hh*.3,z-dz],[x,y+hh*.42,z],[x+dx,y+hh*.3,z+dz],hh*1.35,bd,mul(bd,q(.94,1.06)),3,.15,0,0,0,0,0,0,REACH);
   if(s>.055){const lt=mul(bd,1.14),tx=SUNH[0]*s*.22,tz=SUNH[2]*s*.22;put(Math.min(.935,rk+.004),[x-dx*.5+tx,y+hh*.62,z-dz*.5+tz],[x+tx,y+hh*.72,z+tz],[x+dx*.5+tx,y+hh*.6,z+dz*.5+tz],hh*.5,lt,tip(lt),3,.2,0,0,0,0,0,0,REACH)}}
  else if(e>1&&R()<.1+.25*o.grass){const b=L(mix3(STRAW,gr,.4),q(.8,1.15));flat(rank(),x,z,q(.15,.4),R()*TAU,q(.016,.03),b,tip(b),1,.3,n,.03,q(-.4,.4))}}   /* a dry stalk that lies */
 /* single heads of the flowers that have their field here, lower than the clumps */
 for(const f of o.heads)for(let k=0;k<5;k++){if(R()>f.m*.55)continue;const u=R(),v=R(),e=v1('e',u,v);if(e<1.1||v1('sn',u,v)>.4)continue;const x=lerp(A.x,B.x,u),z=lerp(A.z,C.z,v),y=at(x,z),b=habit(f.d),d=f.d,h=Math.min(d.h[1],Math.max(d.h[0]*q(.55,.95),o.tall*q(.8,1.2)));
  const sv=v1('sv',u,v)*(1-o.shade(x,z)),a=R()*TAU,lx=Math.cos(a)*h*.12,lz=Math.sin(a)*h*.12,r=clamp((b.r||.02)*1.7,.022,.07)*q(.8,1.15),nn=[SUNH[0]*.3,.9,SUNH[2]*.3],cc=lit(f.col,nn,sv,y,q(.88,1.14)),st=lit(mix3(b.lc||[.1,.2,.05],v3('m',u,v),.5),nn,sv,y,.8),sw=h*.2,rk=rank(.9);born();
  put(Math.min(.935,rk+.04),[x,y-.02,z],[x+lx*.3,y+h*.55,z+lz*.3],[x+lx,y+h,z+lz],.008+h*.012,st,st,1,.2,0,sw,.3,0,0,0,REACH);
  if(b.head==='spike')put(rk,[x+lx*.6,y+h*.62,z+lz*.6],[x+lx*.8,y+h*.82,z+lz*.8],[x+lx,y+h*1.04,z+lz],.03+h*.05,cc,tip(cc),2,.35,sw*.6,sw,.4,.2,0,0,REACH);
  else put(rk,[x+lx-r*.6,y+h-r*.25,z+lz],[x+lx,y+h+r*.1,z+lz],[x+lx+r*.6,y+h+r*.2,z+lz],r*1.6,cc,tip(cc),3,.2,sw,sw,.4,.2,0,0,REACH)}}
