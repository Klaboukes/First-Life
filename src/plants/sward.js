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
const DEAD=[.3,.2,.11],TWIG=[.2,.15,.11],STRAW=[.52,.43,.24],CONE=[.27,.17,.1],DRIFT=[.5,.47,.42],SHELL=[[.86,.82,.72],[.8,.66,.56],[.2,.19,.24],[.9,.88,.84]];
/* c: the corners of the step (x, z, the colour of the ground, of the meadow, the way it faces, sun, height over the sea, how much wood, how much snow), as flora.js reckons them: [00, 10, 01, 11];
   o: for the step: grass (how thick, 0 to 1), tall (how high the grass of the place is), stones (how many lie about), heads [{d, col, m}], leaves (colours of the trees' leaves), shade(x, z): how deep the shadow of a tree lies there (0 to 1), cones: conifers grow in this world, salt: the water below is the sea, wrack: the colour of the weed it leaves, ripe: how far the grass is in seed (0 to 1);
   put: the brush, born(): when the next mark is put down, R: dice, at: the height of the ground */
/* where the stones lie: not spread evenly but gathered, in stretches a few steps wide with hardly any between them, and in a line along the water where the waves leave them */
const stony=(X,Z,e)=>.1+1.5*smooth(.57,.75,vn(X*.4+31,Z*.4+5)*.7+vn(X*1.3,Z*1.3+11)*.3)+1.7*smooth(.3,.5,e)*smooth(1,.65,e)*smooth(.35,.6,vn(X*.11+3,Z*.11+17));
export function sward(put,born,R,at,c,o){const q=(a,b)=>a+(b-a)*R(),G=W.ground,[A,B,C,D]=c;
 const bl=(k,i,u,v)=>(A[k][i]*(1-u)+B[k][i]*u)*(1-v)+(C[k][i]*(1-u)+D[k][i]*u)*v,v3=(k,u,v)=>[bl(k,0,u,v),bl(k,1,u,v),bl(k,2,u,v)],v1=(k,u,v)=>(A[k]*(1-u)+B[k]*u)*(1-v)+(C[k]*(1-u)+D[k]*u)*v;
 const rank=(p=1)=>NEARBY+(.995-.06-NEARBY)*Math.pow(R(),p),tip=c=>[c[0]*1.12+.006*GLINT[0],c[1]*1.1+.006*GLINT[1],c[2]*1.05];
 /* a mark that lies on the ground, l long, the way a */
 const flat=(rk,x,z,l,a,w,c1,c2,sh,dry,n,up=.02,bow=0)=>{const dx=Math.cos(a)*l/2,dz=Math.sin(a)*l/2;put(rk,[x-dx,at(x-dx,z-dz)+up,z-dz],[x-dz*bow,at(x,z)+up*1.3,z+dx*bow],[x+dx,at(x+dx,z+dz)+up,z+dz],w,c1,c2,sh,dry,0,0,0,0,0,0,REACH,n)};
 /* a pebble, s its half-length. It lies: wider than it is high, a little sunk, of one tone that is its own (some dark, some pale, none far from the ground it lies on). One that is large enough to be seen
    as a thing has a thin shadow beside it on the ground and a touch of light on top; grit is one dab. A cobble (from 20 cm) has a side away from the sun as well, and shows as far as the near ground does */
 const pebble=(x,z,y,s,gr,n,sv)=>{const up=[SUNH[0]*.3,.9,SUNH[2]*.3],L=(alb,k,nn=n)=>lit(alb,nn,sv,y,k),al=mix3(R()<.5?G.rock:G.rock2,gr,s>.1?q(.1,.4):q(.3,.65)),k=q(.78,1.1),bd=L(al,k,up),a=R()*TAU,dx=Math.cos(a)*s,dz=Math.sin(a)*s,hh=s*q(.5,.8),rk=s>.1?NEARBY+.03*R():rank(s>.06?1.6:.8);
  if(s>.04){const sc=lit(gr,n,sv*.5,y,.93),ox=-SUNH[0]*s*.5,oz=-SUNH[2]*s*.5;flat(rk-.004,x+ox,z+oz,s*1.8,a,hh*1.15,sc,sc,3,.1,n,.012)}
  if(s>.1){const dk=L(al,k*.93,[-SUNH[0]*.3,.7,-SUNH[2]*.3]);put(rk,[x-dx,y+hh*.28,z-dz],[x,y+hh*.4,z],[x+dx,y+hh*.28,z+dz],hh*1.4,dk,mul(dk,1.06),3,.2,0,0,0,0,0,0,REACH);
   const tx=SUNH[0]*s*.16,tz=SUNH[2]*s*.16;put(rk+.004,[x-dx*.8+tx,y+hh*.5,z-dz*.8+tz],[x+tx,y+hh*.66,z+tz],[x+dx*.8+tx,y+hh*.5,z+dz*.8+tz],hh*.85,bd,mul(bd,1.08),3,.3,0,0,0,0,0,0,REACH);return}
  put(rk,[x-dx,y+hh*.3,z-dz],[x,y+hh*.42,z],[x+dx,y+hh*.3,z+dz],hh*1.35,bd,mul(bd,q(.94,1.06)),3,.15,0,0,0,0,0,0,REACH);
  if(s>.055){const lt=mul(bd,1.14),tx=SUNH[0]*s*.22,tz=SUNH[2]*s*.22;put(Math.min(.935,rk+.004),[x-dx*.5+tx,y+hh*.62,z-dz*.5+tz],[x+tx,y+hh*.72,z+tz],[x+dx*.5+tx,y+hh*.6,z+dz*.5+tz],hh*.5,lt,tip(lt),3,.2,0,0,0,0,0,0,REACH)}};
 /* a stick that lies, l long the way a: round, so it faces the eye; its light side up. tw: how many twigs it still has */
 const stick=(x,z,l,a,w,alb,sv,tw,rk)=>{const y=at(x,z),dx=Math.cos(a)*l/2,dz=Math.sin(a)*l/2,bw=q(-.12,.12)*l,c=lit(alb,[SUNH[0]*.3,.85,SUNH[2]*.3],sv,y,q(.8,1.12)),p=t=>[x+dx*t-dz/l*bw*(1-t*t)*2,0,z+dz*t+dx/l*bw*(1-t*t)*2];
  if(w>.07){const sc=lit(mix3(alb,[.3,.27,.22],.6),UP,sv*.45,y,.8);flat(rk-.004,x-SUNH[0]*w,z-SUNH[2]*w,l*1.02,a,w*2.6,sc,sc,4,.1,UP,.015)}
  const p0=p(-1),pm=p(0),p2=p(1);p0[1]=at(p0[0],p0[2])+w*.45;pm[1]=at(pm[0],pm[2])+w*.6;p2[1]=at(p2[0],p2[2])+w*.4;put(rk,p0,pm,p2,w,mul(c,.86),c,1,.4,0,0,0,0,0,0,REACH);
  for(let k=0;k<tw;k++){const t=q(-.5,.6),b=a+(R()<.5?1:-1)*q(.5,.95),tl=l*q(.14,.3),o=p(t),e=[o[0]+Math.cos(b)*tl,0,o[2]+Math.sin(b)*tl];o[1]=at(o[0],o[2])+w*.5;e[1]=at(e[0],e[2])+w*.3+tl*q(0,.25);put(rk+.01,o,[(o[0]+e[0])/2,(o[1]+e[1])/2+tl*.05,(o[2]+e[2])/2],e,w*.5,c,c,1,.3,0,0,0,0,0,0,REACH)}};
 /* THE LARGER THINGS THAT LIE, few to a step: cobbles where the stones are gathered, a fallen branch and cones under the trees, wood the water has left along its line */
 {const e=v1('e',.5,.5),sn=v1('sn',.5,.5),wood=v1('wood',.5,.5),x0=lerp(A.x,B.x,.5),z0=lerp(A.z,C.z,.5),gr=v3('g',.5,.5),n=v3('n',.5,.5),sv0=v1('sv',.5,.5),at2=()=>[x0+q(-.8,.8),z0+q(-.8,.8)];
  if(e>.25&&sn<.4){born();
   if(R()<o.stones*.55*stony(x0+W.nx,z0+W.nz,e)*(1-.6*o.grass*smooth(.7,2,e))){const m=1+Math.floor(R()*2.6),[cx,cz]=at2();for(let k=0;k<m;k++){const x=cx+(k?q(-.5,.5):0),z=cz+(k?q(-.5,.5):0);pebble(x,z,at(x,z),q(.1,.2)*(k?.75:1),gr,n,sv0*(1-o.shade(x,z)))}}
   if(wood>.25&&R()<.2*wood){const[x,z]=at2();stick(x,z,q(.6,1.7),R()*TAU,q(.035,.075),mix3(TWIG,[.36,.31,.26],q(0,.7)),sv0*(1-o.shade(x,z)),1+Math.floor(R()*2.5),NEARBY+.04*R())}
   if(o.cones&&wood>.3)for(let k=0;k<3;k++)if(R()<.4*wood){const[x,z]=at2(),y=at(x,z),s=q(.03,.055),a=R()*TAU,c=lit(CONE,[SUNH[0]*.3,.9,SUNH[2]*.3],sv0*(1-o.shade(x,z)),y,q(.8,1.2));put(rank(),[x-Math.cos(a)*s,y+s*.28,z-Math.sin(a)*s],[x,y+s*.42,z],[x+Math.cos(a)*s,y+s*.28,z+Math.sin(a)*s],s*.85,mul(c,.85),c,2,.35,0,0,0,0,0,0,REACH)}
   /* along the water: driftwood, now and then a whole trunk, bleached; and in stretches heaps of what the water carried: on the sea its weed, dark and wet, on a lake old stalks of reed */
   if(e<1.15&&R()<.16*smooth(.2,.4,e)){const[x,z]=at2(),big=R()<.16;if(at(x,z)>.2)stick(x,z,big?q(1.8,3.4):q(.5,1.5),Math.atan2(n[0],-n[2])+q(-.5,.5),big?q(.11,.18):q(.05,.1),mix3(DRIFT,gr,.2),sv0,R()<.3?1:0,NEARBY+.04*R())}
   {const line=smooth(.4,.55,e)*smooth(1,.8,e)*smooth(.36,.52,vn((x0+W.nx)*.21+40,(z0+W.nz)*.21+2));if(R()<line*(o.salt?.9:.45)){const[cx,cz]=at2(),al=Math.atan2(n[0],-n[2]),m=5+Math.floor(R()*5),alb=o.salt?o.wrack:mix3(STRAW,TWIG,q(.2,.6));
     if(o.salt){const d=lit(mix3(alb,gr,.5),n,sv0,at(cx,cz),.8);flat(NEARBY,cx,cz,q(.9,1.3),al+q(-.2,.2),q(.4,.6),d,d,4,.2,n,.02)}
     for(let k=0;k<m;k++){const x=cx+q(-.4,.4),z=cz+q(-.22,.22),y=at(x,z),b=lit(mix3(alb,gr,q(0,.2)),n,sv0,y,q(.7,1.15));if(y<.12)continue;
      if(o.salt)flat(NEARBY+.1*R(),x,z,q(.2,.45),al+q(-.9,.9),q(.1,.2),mul(b,.85),k%3?b:mul(b,1.4),k%2?2:0,.35,n,.03,q(-.35,.35));else flat(NEARBY+.1*R(),x,z,q(.25,.6),al+q(-.4,.4),q(.018,.04),b,tip(b),1,.3,n,.03,q(-.15,.15))}}}}}
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const u=(i+R())/N,v=(j+R())/N,e=v1('e',u,v);if(e<.03)continue;
  const x=lerp(A.x,B.x,u),z=lerp(A.z,C.z,v),sv=v1('sv',u,v)*(1-o.shade(x,z)),n=v3('n',u,v),wood=v1('wood',u,v),sn=v1('sn',u,v),gr=v3('g',u,v),y=at(x,z),L=(alb,k,nn=n)=>lit(alb,nn,sv,y,k);
  born();
  /* it stands in patches a few steps wide, thick and dark or short and light, and within one it leans the same way */
  const X=x+W.nx,Z=z+W.nz,lean=vn(X*.16+3,Z*.16+9)*2*TAU,pt=vn(X*.55,Z*.55)*.65+vn(X*1.7+7,Z*1.7)*.35,pk=smooth(.25,.75,pt),thick=o.grass*smooth(.7,2,e)*(1-.55*wood)*(W.snow?.3*(1-.8*sn):1-.85*sn)*lerp(.72,1.08,pk);
  if(R()<thick){/* a spray of short grass: first its dark foot, broad and low, then the spray itself, then single blades */
   const al=W.snow?[.5,.42,.26]:mul(v3('m',u,v),1-.3*wood),c0=R()<.05?mix3(al,STRAW,.35):al,h=o.tall*q(.6,1.45)*lerp(.75,1.3,pk),a=lean+q(-.7,.7),ln=h*q(.25,.75),lx=Math.cos(a)*ln,lz=Math.sin(a)*ln,nn=[SUNH[0]*.3,.9,SUNH[2]*.3],t=lerp(1.07,.9,pk);
   const dk=L(c0,q(.78,.87)*t,nn),md=L(c0,q(.92,1.03)*t,nn),w=q(.05,.09)+h*.07;
   put(rank(1.6),[x,y-.06,z],[x+lx*.12,y+h*.32,z+lz*.12],[x+lx*.6,y+h*.85,z+lz*.6],w*1.25,dk,mul(dk,1.1),1,.3,0,h*.1,.2,0,.4,0,REACH);
   for(let k=0;k<2;k++){const bx=x+q(-.13,.13),bz=z+q(-.13,.13),g=q(.8,1.1);put(rank(1.1),[bx,y-.04,bz],[bx+lx*.25,y+h*.62*g,bz+lz*.25],[bx+lx*g,y+h*g,bz+lz*g],w,md,tip(md),1,.3,0,h*.25,.35,0,.4,0,REACH)}
   /* from some 16 units, and whole at 8: one or two single blades, thin, of uneven height, in tones close to the spray's, so that from near by it is grass and not chips of paint; one in seed where the season has it */
   for(let k=0,nb=R()<.5?2:1;k<nb;k++){const b=a+q(-1.3,1.3),kh=h*q(.6,1.8),r=kh*q(.15,.5),bx=x+q(-.17,.17),bz=z+q(-.17,.17),cb=L(c0,q(.9,1.12)*t,nn),ex=bx+Math.cos(b)*r,ez=bz+Math.sin(b)*r;
    put(.9+.035*R(),[bx,y-.02,bz],[bx+(ex-bx)*.3,y+kh*.62,bz+(ez-bz)*.3],[ex,y+kh,ez],.012+kh*.035,cb,tip(cb),1,.2,0,kh*.3,.4,0,0,0,REACH);
    if(!k&&kh>h&&R()<o.ripe*.45){const hd=L(mix3(c0,STRAW,.6),q(.95,1.12),nn);put(.935,[ex,y+kh*.94,ez],[ex+(ex-bx)*.12,y+kh*1.06,ez+(ez-bz)*.12],[ex+(ex-bx)*.3,y+kh*1.17,ez+(ez-bz)*.3],.018+kh*.03,hd,tip(hd),2,.3,kh*.3,kh*.36,.4,0,0,0,REACH)}}
   continue}
  /* bare ground: so that no broad stroke of it lies bare, thin soft paint of its own colour, a little lighter or darker, and among it a touch of the brush that shows.
     In one stretch they run much the same way, as a brush goes; by the water, where the sand is wet, they are darker and run along the shore. (Touches alone, each with its ridge of paint, lay on sand like wood shavings) */
  const wet=smooth(.32,.08,e),along=Math.atan2(n[0],-n[2]);
  if(R()<.6){const k=q(.86,1.1)*(1-.13*wet),b=L(gr,k),hard=R()<.32;flat(NEARBY+.05*R(),x,z,hard?q(.25,.6):q(.45,1),wet>.5?along+q(-.3,.3):lean+q(-.7,.7),hard?q(.08,.17):q(.22,.45),hard?mul(b,lerp(1,1/k,.5)):b,mul(b,q(.97,1.04)),hard?0:4,.45,n,.025,q(-.2,.2))}
  if(sn>.45){if(R()<.04){const h=q(.1,.28),a=R()*TAU,s=L(STRAW,.8,UP);put(rank(),[x,y-.03,z],[x+Math.cos(a)*h*.1,y+h*.6,z+Math.sin(a)*h*.1],[x+Math.cos(a)*h*.4,y+h,z+Math.sin(a)*h*.4],.02,s,s,1,.3,0,h*.2,.2,0,0,0,REACH)}continue}
  /* grit: a grain of the ground's stone, seen from near by only */
  if(R()<.14*(1-thick)*(.4+o.stones*2)){const g=.007+.012*R(),c=L(mix3(R()<.5?G.rock:G.rock2,gr,q(.35,.7)),q(.74,1.14)),a=R()*TAU;put(Math.max(.87,rank(.5)),[x-Math.cos(a)*g,y+g*.5,z-Math.sin(a)*g],[x,y+g*.65,z],[x+Math.cos(a)*g,y+g*.5,z+Math.sin(a)*g],g*1.3,c,c,3,.1,0,0,0,0,0,0,REACH)}
  /* the line where the water leaves what it carried: bits of stalk and wood, dark, lying along the shore */
  {const line=smooth(.48,.58,e)*smooth(.82,.7,e)*smooth(.3,.5,vn(X*.21+40,Z*.21+2));if(line>0&&R()<.8*line){
    if(o.salt){const b=L(mix3(o.wrack,gr,q(.2,.5)),q(.85,1.3));if(R()<.35){const d=L(mix3(o.wrack,gr,.62),.9);flat(NEARBY,x,z,q(.6,1.1),along+q(-.2,.2),q(.25,.4),d,d,4,.2,n,.02)}flat(NEARBY+.12*R(),x,z,q(.3,.7),along+q(-.35,.35),q(.08,.18),mul(b,.88),b,R()<.4?2:0,.4,n,.03,q(-.25,.25))}
    else{const b=L(mix3(TWIG,STRAW,q(.2,.8)),q(.75,1.1));flat(rank(),x,z,q(.15,.45),along+q(-.45,.45),q(.016,.04),b,tip(b),1,.3,n,.03,q(-.2,.2))}continue}}
  /* shells, on a shore of the sea: whole or broken, pale, a few dark ones of mussels; most where the water left its line */
  if(o.salt&&e<1.3&&R()<.022+.12*smooth(.35,.5,e)*smooth(1,.75,e)){const g=.009+.032*R()*R(),c=L(SHELL[Math.floor(R()*4)],q(.72,.98),[SUNH[0]*.3,.9,SUNH[2]*.3]),a=R()*TAU;put(Math.max(.84,rank(.5)),[x-Math.cos(a)*g,y+g*.45,z-Math.sin(a)*g],[x,y+g*.7,z],[x+Math.cos(a)*g,y+g*.45,z+Math.sin(a)*g],g*1.25,c,mul(c,1.06),R()<.5?2:3,.15,0,0,0,0,0,0,REACH);continue}
  const r=R();
  if(r<wood*.8){/* under trees: an old leaf, or a twig */
   if(R()<.12){const b=L(TWIG,q(.8,1.2));flat(rank(),x,z,q(.2,.55),R()*TAU,q(.018,.035),b,tip(b),1,.2,n,.04,q(-.3,.3))}
   else{const lf=o.leaves.length&&R()<o.fresh?o.leaves[Math.floor(R()*o.leaves.length)]:DEAD,b=L(mix3(lf,DEAD,q(0,.5)),q(.75,1.25));flat(rank(),x,z,q(.09,.17),R()*TAU,q(.05,.09),b,tip(b),2,.15,[n[0]+q(-.4,.4),n[1],n[2]+q(-.4,.4)],.035,q(-.3,.3))}}
  else if(R()<o.stones*(1-.75*thick)*stony(X,Z,e))pebble(x,z,y,.018+.095*Math.pow(R(),3.4),gr,n,sv);
  else if(e>1&&R()<.1+.25*o.grass){const b=L(mix3(STRAW,gr,.4),q(.8,1.15));flat(rank(),x,z,q(.15,.4),R()*TAU,q(.016,.03),b,tip(b),1,.3,n,.03,q(-.4,.4))}}   /* a dry stalk that lies */
 /* single heads of the flowers that have their field here, lower than the clumps */
 for(const f of o.heads)for(let k=0;k<5;k++){if(R()>f.m*.55)continue;const u=R(),v=R(),e=v1('e',u,v);if(e<1.1||v1('sn',u,v)>.4)continue;const x=lerp(A.x,B.x,u),z=lerp(A.z,C.z,v),y=at(x,z),b=habit(f.d),d=f.d,h=Math.min(d.h[1],Math.max(d.h[0]*q(.55,.95),o.tall*q(.8,1.2)));
  const sv=v1('sv',u,v)*(1-o.shade(x,z)),a=R()*TAU,lx=Math.cos(a)*h*.12,lz=Math.sin(a)*h*.12,r=clamp((b.r||.02)*1.7,.022,.07)*q(.8,1.15),nn=[SUNH[0]*.3,.9,SUNH[2]*.3],cc=lit(f.col,nn,sv,y,q(.88,1.14)),st=lit(mix3(b.lc||[.1,.2,.05],v3('m',u,v),.5),nn,sv,y,.8),sw=h*.2,rk=rank(.9);born();
  put(Math.min(.935,rk+.04),[x,y-.02,z],[x+lx*.3,y+h*.55,z+lz*.3],[x+lx,y+h,z+lz],.008+h*.012,st,st,1,.2,0,sw,.3,0,0,0,REACH);
  if(b.head==='spike')put(rk,[x+lx*.6,y+h*.62,z+lz*.6],[x+lx*.8,y+h*.82,z+lz*.8],[x+lx,y+h*1.04,z+lz],.03+h*.05,cc,tip(cc),2,.35,sw*.6,sw,.4,.2,0,0,REACH);
  else put(rk,[x+lx-r*.6,y+h-r*.25,z+lz],[x+lx,y+h+r*.1,z+lz],[x+lx+r*.6,y+h+r*.2,z+lz],r*1.6,cc,tip(cc),3,.2,sw,sw,.4,.2,0,0,REACH)}}
