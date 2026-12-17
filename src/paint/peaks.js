// The mountains that stand far off round a land that is gentle itself (W.peaks in world.js): the Alps behind a pasture or a river in
// the foothills. Nobody comes there, so they are no part of the ground: they are strokes alone, laid down the slopes of a height of their
// own from the furthest to the nearest, behind everything else. The eye moves so little against how far off they are that the order holds.
import {mkRng,vn,clamp,lerp,smooth,mix3,mul,TAU,SEA} from '../world/world.js';
import {put,more} from './brush.js';
import {lit,SUN,SUNAZ,SUNEL,LIGHT,CANOPY} from './paint.js';
const NEAR=950,FAR=3500,SNOW=[.92,.92,.97];
export function paintPeaks(L,W){const P=W.peaks,R=mkRng(W.seed*23+9),sk=W.sky||{},g=W.ground;
 /* a ridge is where the noise turns: sharp above, wide below; the finer ridges stand on the higher ground */
 const ridged=(x,z)=>{let s=0,a=.56,w=1;for(let k=0;k<4;k++){const r=1-Math.abs(2*vn(x,z)-1),q=r*r*w;s+=a*q;w=clamp(q*1.7,.15,1);a*=.5;const t=x*1.66+z*1.2+7.3;z=z*1.66-x*1.2+3.1;x=t}return s};
 /* lower on some sides than on others, and toward a low sun so low that it stands clear above them */
 const under=clamp((SUNEL-4)/13,.2,1),side=(x,z,r)=>{let d=Math.atan2(x,-z)-SUNAZ;d-=Math.round(d/TAU)*TAU;return lerp(.5,1.1,smooth(.25,.7,vn(x/r*1.7+P.x,z/r*1.7+P.z)))*lerp(1,under,Math.exp(-d*d/.3))};
 const high=(x,z)=>{const r=Math.hypot(x,z),n=ridged(x*.00135+P.x,z*.00135+P.z);
  return(75*smooth(NEAR,1400,r)*(.5+.5*vn(x*.004+P.z,z*.004+P.x))+P.h*smooth(1350,2700,r)*(.16+1.1*n))*side(x,z,r)};
 const marks=[],seen=new Float32Array(720).fill(-1),haze=LIGHT.haze*(sk.thick||1);
 for(let r=NEAR,step;r<FAR;r+=step){step=lerp(32,58,(r-NEAR)/(FAR-NEAR));const n=Math.round(TAU*r/(r*.0185)),top=new Float32Array(720).fill(-1);
  for(let i=0;i<n;i++){const az=(i+R())/n*TAU,rr=r+(R()-.5)*50,sx=Math.sin(az),cz=-Math.cos(az),x=sx*rr,z=cz*rr,h=high(x,z),b=Math.floor(az/TAU*720)%720,el=h/rr;
   top[b]=Math.max(top[b],el);const j1=R(),j2=R(),j3=R(),seed=R(),born=R();
   if(h<4||el<seen[b]-.045)continue;   /* well behind what stands nearer: the strokes there lie lower than their place */
   const e=16,dx=(high(x+e,z)-high(x-e,z))/(2*e),dz=(high(x,z+e)-high(x,z-e))/(2*e),l=Math.hypot(dx,1,dz),N=[-dx/l,1/l,-dz/l];
   let vis=1;for(let k=1;k<9;k++){const d=k*k*9+20;vis=Math.min(vis,clamp((h+SUN[1]*d-high(x+SUN[0]*d,z+SUN[2]*d))/(d*.12)+.6,0,1))}
   /* what lies there: woods, meadow, rock, snow; where each begins wanders with the ground */
   const wa=(vn(x*.012,z*.012)-.5)*70,s=1-N[1],up=h+wa;
   let c=mix3(mul(CANOPY,.9),g.grassA,smooth(.45,.7,vn(x*.008+5,z*.008)));
   c=mix3(c,g.grassB,smooth(P.tree-25,P.tree+15,up));
   c=mix3(c,mul(mix3(g.rock,g.rock2,j3),.62),Math.max(smooth(P.tree+10,P.tree+75,up),smooth(.22,.4,s)*smooth(P.tree*.5,P.tree,up)));
   const sn=Math.max(smooth(P.snow-30,P.snow+35,up),W.snow?lerp(.45,.95,smooth(P.tree-30,P.tree+20,up)):0)*(1-.85*smooth(.34,.52,s+(j3-.5)*.12));c=mix3(c,SNOW,sn);
   const st=Math.hypot(dx,dz)||1,col=lit(c,N,vis,SEA+h,1),v=.93+.14*j1,v2=.9+.2*j2;
   /* the air before it: thicker low down, and where mist lies */
   const air=Math.min(.95,1-Math.exp(-haze*rr*(.1+.17*Math.exp(-h/110)))+(sk.mist||0)*.6*Math.exp(-h/90));
   const t=1.2+(1-(rr-NEAR)/(FAR-NEAR))*2.2+born;
   /* the list is laid down from its end: over the broad stroke one down the slope from there, a little aside */
   if(st>.25&&j3<.75){const len=rr*lerp(.02,.042,j1),w=len*lerp(.3,.5,j2),ux=-dx/st-cz*(j1-.5)*.8,uz=-dz/st+sx*(j1-.5)*.8,k=len/Math.hypot(1,st),P3=q=>[x+ux*q,high(x+ux*q,z+uz*q),z+uz*q],q=1.02+.14*(j2-.5);
    marks.push([P3(k*.25),P3(k*.7),P3(k*1.15),w,w*.5,mul(col,q*v),mul(col,q*v2),t+.5,.3+.3*j2,(seed+.37)%1,air])}
   /* under it a broad stroke along the ridge, that follows its crest and leaves no sky behind it */
   {const hl=rr*.017,P3=q=>[x-cz*q,high(x-cz*q,z+sx*q),z+sx*q],w=step*Math.min(st,2.4)*1.15+rr*.014;marks.push([P3(-hl),[x,h,z],P3(hl),w,w*.42,mul(col,v),mul(col,v2),t,.2+.2*j2,seed,air])}}
  for(let b=0;b<720;b++)seen[b]=Math.max(seen[b],Math.min(top[b],Math.max(top[(b+1)%720],top[(b+719)%720])))}
 marks.reverse();
 /* each lies lower by the half of its own width (dn), or it would lift the skyline */
 for(const own of marks){const[a,m,b,w,dn,c1,c2,t,dry,seed,air]=own;
  more(L,put(L,a[0],SEA+a[1]-dn,a[2],m[0],SEA+m[1]-dn,m[2],b[0],SEA+b[1]-dn,b[2],w,c1,c2,0,t,dry,1,seed),0,0,air,0)}}
