// What grows under water, and what sits on the floor there: corals, sea fans, sponges and anemones, kelp, sea grass, coralline crusts, sea stars,
// urchins. Each stands on the frame of its growth form, by its genus, as the trees of trees.js do: a thicket of antlers, plates on a foot, a
// mound with its valleys, lobes, a bush of stubs, upright blades, a heap of pipes, a toadstool, a fan across the swell, whips, a feather, a barrel; a
// kelp by how it carries its blades (all the way up its ropes, from a float at the surface, as a fringe, as one split hand, in two tufts).
// What has a body is built of touches that lie on its skin (hide), so that it is round from wherever the eye comes; what is thin faces the eye.
// `rooted` paints what stands (FLORA in nature.js), `floor` what is low (LOW): that at two levels, as herbs.js does: 0 from where the eye
// drifts, 1 the fine touches, only where the lens comes near.
import {TAU,lerp,clamp,mul,mix3,mkRng} from '../world/world.js';
import {W,SURF,lit,SUN,SUNH,norm,GLINT} from '../paint/paint.js';
import {leafage} from '../paint/brush.js';

/* the brush that flora.js lends: PS(rank, a, middle, b, width, colour, colour 2, shape, dry, sway of a, of b, light through, glow, n: the way the
   surface faces that it lies on, none: it faces the eye, how far it covers). R: the dice of this plant */
let PS=null,R=Math.random,SV=1,Y0=0,HT=1,SW=0,CUR=0,CW=null;
const q=(a,b)=>a+(b-a)*R();
/* how far a point goes with the swell: nothing at the foot, most at the top, and in between by its height, so that what hangs on a stem stays on it */
const sway=p=>SW*clamp((p[1]-Y0)/HT,0,1.1);
const S=(rk,a,m,b,w,c1,c2,sh,dry,tr=0,gl=0,n=null,loose=0,op=0)=>PS(rk,a,m,b,w,c1,c2,sh,dry,sway(a),sway(b)+loose,tr,gl,n,op);
const vary=(c,k)=>{const a=1+(R()-.5)*k,b=(R()-.5)*k*.5;return[c[0]*a*(1+b),c[1]*a,c[2]*a*(1-b)]};
const one=c=>c?(Array.isArray(c[0])?c[Math.floor(R()*c.length)]:c):null;
const at=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const pt=(p,d,k)=>[p[0]+d[0]*k,p[1]+d[1]*k,p[2]+d[2]*k];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const along=(a,m,b,t)=>{const s=1-t,o=[0,0,0];for(let i=0;i<3;i++)o[i]=a[i]*s*s+(2*m[i]-.5*(a[i]+b[i]))*2*s*t+b[i]*t*t;return o};
const L=(alb,n,y,k=1)=>lit(alb,n,SV,y,k);
const pale=(c,k)=>mix3(c,[.95,.93,.88],k),dark=(c,k)=>mul(c,k),light=c=>[c[0]*1.16+.006*GLINT[0],c[1]*1.16+.006*GLINT[1],c[2]*1.16+.006*GLINT[2]];
/* the way a thin thing is lit: by which way it stands out, the day from above */
const side=v=>norm([v[0]*.5+SUNH[0]*.25,.55,v[2]*.5+SUNH[2]*.25]);
const UPN=[0,1,0];

/* THE SKIN of a mound round c (the middle of its foot), rx wide and ry high: n touches that lie on it and bend with it, the upper ones first. o.low: how far it
   goes on below its middle (0 half a ball, 1 a ball), dry, big: how large a touch is against the room it has, ao: how dark it is at its foot */
function hide(c,rx,ry,n,alb,o={}){const low=o.low||0,a0=R()*TAU,r=rx*Math.sqrt(2*(1+low)/n)*(o.big||1.28),ao=o.ao===undefined?.3:o.ao;
 const on=p=>{const v=[(p[0]-c[0])/rx,(p[1]-c[1])/ry,(p[2]-c[2])/rx],l=Math.hypot(v[0],v[1],v[2])||1;return[c[0]+v[0]/l*rx,c[1]+v[1]/l*ry,c[2]+v[2]/l*rx]};
 for(let i=0;i<n;i++){const u=1-(i+.5)/n*(1+low),s=Math.sqrt(Math.max(0,1-u*u)),a=a0+i*2.4,d=[Math.cos(a)*s,u,Math.sin(a)*s],p=[c[0]+d[0]*rx,c[1]+u*ry,c[2]+d[2]*rx],N=norm([d[0]/rx,u/ry,d[2]/rx]);
  const t=norm(cross(N,Math.abs(N[1])>.95?[1,0,0]:UPN)),g=q(-.7,.7)+(o.up?1.57:0),b=cross(N,t),v=[t[0]*Math.cos(g)+b[0]*Math.sin(g),t[1]*Math.cos(g)+b[1]*Math.sin(g),t[2]*Math.cos(g)+b[2]*Math.sin(g)];
  const k=1-ao*clamp(.75-(u+low)/(1+low),0,1),cc=L(vary(alb,.14),norm([N[0]*.85,N[1]*.7+.28,N[2]*.85]),p[1],k*q(.93,1.07)),rr=r*q(.85,1.15);
  S(i<n*.45?.5:1,on(pt(p,v,-rr)),p,on(pt(p,v,rr)),rr*1.9,cc,vary(light(cc),.08),0,o.dry===undefined?.22:o.dry,o.tr||0,0,N)}}
/* the dark heart of a thing, that closes what its skin leaves open */
const heart=(x,y0,y1,z,w,alb,k=.6)=>{const c=L(alb,[0,.35,0],(y0+y1)/2,k);S(0,[x,y0,z],[x,(y0+y1)/2,z],[x,y1,z],w,c,mul(c,1.12),3,.2)};
/* a round touch that lies flat */
const disc=(rk,c,r,c1,c2,n=UPN,dry=.2,gl=0)=>{const u=Math.abs(n[1])>.95?[1,-n[0],0]:norm(cross(n,UPN)),t=norm(pt(u,n,-(u[0]*n[0]+u[1]*n[1]+u[2]*n[2])));S(rk,pt(c,t,-r),c,pt(c,t,r),r*2,c1,c2,3,dry,0,gl,n)};
/* a finger from its foot p to its round end e: laid in from the end, where the flat brush is round */
const finger=(rk,e,m,p,w,c,o={})=>S(rk,e,m,p,w,c,light(c),0,o.dry===undefined?.12:o.dry,o.tr||0,0,null,0);
/* a small dab */
const dab=(rk,c,r,c1,c2=c1,tr=.2,gl=.1)=>S(rk,[c[0],c[1]-r*.9,c[2]],c,[c[0],c[1]+r*.9,c[2]],r*1.9,c1,c2,3,.1,tr,gl);
/* some way across v, in the plane of a fan whose face is f, or any way round it */
function off(v,f,a){const g=f?norm(cross(f,v)):norm(cross(v,Math.abs(v[1])>.9?[1,0,0]:UPN));if(f)return mul(g,Math.cos(a)<0?-1:1);const b=cross(v,g);return[g[0]*Math.cos(a)+b[0]*Math.sin(a),g[1]*Math.cos(a)+b[1]*Math.sin(a),g[2]*Math.cos(a)+b[2]*Math.sin(a)]}

/* BRANCHES that part and part again, from p the way v, l long and w thick, and k times more. o: n into how many, an how far apart, sk how much shorter each time, up: how they
   turn to the light, f: the face of the plane they keep to (a fan), th: how much thinner each time, bend, tip: the colour of their ends, knot: swollen joints */
function branch(p,v,l,w,k,o,alb,rk=0){const b=off(v,o.f,R()*TAU),e=pt(p,v,l),m=pt(at(p,e,.5),b,l*q(-1,1)*(o.bend||.07)),c=L(vary(alb,.16),side(v),m[1],q(.86,1.12)*(o.deep?lerp(.72,1,clamp((e[1]-Y0)/HT,0,1)):1));
 finger(rk,e,m,p,Math.max(w,.012),c,{tr:o.tr});
 if(o.dots&&k<2)for(let i=0;i<3;i++){const t=pt(at(p,e,q(.1,1)),b,w*q(-.8,.8));dab(3,t,w*.34,o.dots,o.dots,.4,.1)}   /* open polyps, near by */
 if(o.knot&&k>1){const kc=L(light(o.knot),side(v),e[1]);dab(rk+.5,e,w*.95,kc,light(kc),0,0)}
 if(k<=0){if(o.tip){const t=L(o.tip,norm([v[0]*.4,.8,v[2]*.4]),e[1],1.05);S(rk>1?3:.7,pt(e,v,w*.5),pt(e,v,-w*.3),pt(e,v,-l*.3),w*1.06,t,light(t),0,.5,.2,.1)}
  if(o.end)o.end(e,v,l,w);return}
 const n=Math.max(1,Math.round(o.n+q(-.4,.4))),a0=R()*TAU,r2=rk<1?1:rk<2?2:3;
 for(let i=0;i<n;i++){const s=o.f?(n===1?0:(i/(n-1)*2-1)):1,g=o.f?off(v,o.f,0):off(v,null,a0+i*TAU/n),an=o.an*(o.f?s*q(.8,1.15)+q(-.1,.1):q(.75,1.2)),u=norm([v[0]*Math.cos(an)+g[0]*Math.sin(an),v[1]*Math.cos(an)+g[1]*Math.sin(an)+o.up,v[2]*Math.cos(an)+g[2]*Math.sin(an)]);
  branch(i?at(p,e,q(.72,.97)):e,u,l*o.sk*q(.8,1.2),w*o.th,k-1,o,alb,r2)}}

/* THE FRAMES, by growth form. how: the painter; sw: how far its top goes with the swell (of its height); the rest is said with each painter */
const FORM={
 thicket:{how:thicket,stems:12,k:1,n:3,an:.62,sk:.62,th:.82,w:.05,spread:.75},
 twiglets:{how:thicket,stems:9,k:2,n:2,an:.5,sk:.68,th:.75,w:.055,spread:.85,tip:1},
 plates:{how:plates},
 brain:{how:brain},lobes:{how:lobes},stubs:{how:stubs},blades:{how:blades},pipes:{how:pipes},toadstool:{how:toadstool},
 posy:{how:posy,sw:.03},
 net:{how:fan,ribs:7,k:3,n:2,an:.36,sk:.74,th:.68,w:.026,veil:1,up:.1,sw:.035},
 knots:{how:fan,ribs:5,k:3,n:2,an:.45,sk:.72,th:.76,w:.036,veil:.6,knot:1,up:.1,sw:.015},
 rods:{how:fan,ribs:4,k:2,n:2,an:.34,sk:.85,th:.8,w:.02,veil:0,thin:1,polyps:1,up:.1,sw:.06},
 candle:{how:fan,ribs:5,k:2,n:2,an:.5,sk:.62,th:.85,w:.034,veil:0,up:.45,polyps:2,sw:.03},
 meteor:{how:fan,ribs:5,k:3,n:2,an:.34,sk:.74,th:.75,w:.028,veil:.7,polyps:2,up:.14,sw:.03},
 lace:{how:fan,ribs:5,k:2,n:3,an:.55,sk:.62,th:.72,w:.055,veil:.5,up:.1,sw:0},
 feather:{how:feather,sw:.05},
 whips:{how:whips,n:8,w:.018,bow:.22,curl:0,sw:.06},
 whip:{how:whips,n:3,w:.022,bow:.35,curl:1,sw:.07},
 plume:{how:plume,sw:.05},
 barrel:{how:barrel},nest:{how:barrel,cup:1},
 puff:{how:puff},
 carpet:{how:tentacles,n:26,len:.5,column:.55,sw:.06},
 rosette:{how:tentacles,n:20,len:.42,column:.35,disc:1,plain:.8,sw:.04},
 ropes:{how:giant,plain:.84,sw:.055},float:{how:bull,plain:.9,sw:.07},boa:{how:boa,plain:1,sw:.09},hand:{how:handKelp,plain:.95,sw:.05},palm:{how:seaPalm,plain:1,sw:.04}};
const KIND={Acropora:'thicket','Acropora hyacinthus':'plates',Platygyra:'brain',Porites:'lobes',Pocillopora:'stubs',Heliopora:'blades',Tubipora:'pipes',Sarcophyton:'toadstool',Dendronephthya:'posy',
 Annella:'net',Melithaea:'knots',Xestospongia:'barrel',Junceella:'whips',Heteractis:'carpet',Anthopleura:'rosette',Macrocystis:'ropes',Nereocystis:'float',Egregia:'boa',Laminaria:'hand',Eisenia:'palm',
 Leptogorgia:'rods',Muricea:'candle',Stylaster:'twiglets',Tethya:'puff',Antipathella:'plume',Viminella:'whip',Dentomuricea:'meteor',Callogorgia:'feather',Errina:'lace',Pheronema:'nest'};
const frames=new Map();
/* the frame of a kind that stands on the sea floor, or null where this file does not paint it */
export function frame(d){let B=frames.get(d);if(B!==undefined)return B;const k=KIND[d.latin]||KIND[d.latin.split(' ')[0]];B=k?{f:0,up:0,...FORM[k],name:k}:null;frames.set(d,B);return B}
/* for the eye (main.js): how a kelp stands in the way of what it looks at, h high: from what height up it has its blades (of its height), how wide they reach, and how wide
   it is below them; null for what is no kelp */
export function stand(d){const B=frame(d);if(!B)return null;const h=d.h[1];return B.name==='ropes'?[0,Math.max(1.2,h*.06),.5]:B.name==='float'?[.72,h*.22,.35]:B.name==='boa'?[0,h*.2,.4]:B.name==='hand'?[.4,h*.3,.2]:null}
/* paint one at (x, y, z), h high. f: the kind as this world has it, sv: the light it gets. Gives false where this file does not paint it */
export function rooted(brush,dice,x,y,z,h,f,sv){const B=frame(f.def);if(!B)return false;swell();PS=brush;R=dice;SV=sv;Y0=y;HT=h;SW=h*(B.sw||0);const bl=one(f.bloom),lf=one(f.leaf);B.how(x,y,z,h,f.def,B.plain?mul(lf,B.plain):rich(lf),B,bl&&rich(bl));return true}
/* the water takes the colour out of a thing before it comes to the eye: the pigments of a reef go on a little purer than they are (plain: not the kelps, nor what
   is bright enough) */
const rich=(c,k=1.22)=>{const l=c[0]*.3+c[1]*.5+c[2]*.2;return c.map(v=>Math.max(.004,l+(v-l)*k))};
const swell=()=>{if(CW!==W){CW=W;CUR=mkRng(W.seed*5+2)()*TAU}};   /* which way the swell carries what floats and hangs, the same all over a world */

/* STAGHORN, and the hydrocorals: stems that lean out from one foot and part into antlers, each with a pale growing tip; a dark heart in the thicket */
function thicket(x,y,z,h,d,alb,B,bloom){const a0=R()*TAU,r=h*d.w*.5*B.spread,tip=bloom||pale(alb,.6);
 /* the dark of its inside: old stems, low and close */
 for(let i=0;i<9;i++){const a=a0+i*2.4+.8,u=Math.sqrt((i+.5)/9),e=[x+Math.cos(a)*r*u*.85,y+h*lerp(.5,.26,u),z+Math.sin(a)*r*u*.85],c=L(dark(alb,.55),[0,.5,0],y+h*.2,q(.7,.95));S(i<4?0:.5,e,[x+Math.cos(a)*r*u*.55,y+h*.16,z+Math.sin(a)*r*u*.55],[x+Math.cos(a)*r*u*.2,y-.06,z+Math.sin(a)*r*u*.2],h*.13,c,light(c),0,.25)}
 const o={...B,tip,deep:1,up:.18,bend:.1};
 for(let i=0;i<B.stems;i++){const a=a0+i*2.4,u=Math.sqrt((i+.5)/B.stems),v=norm([Math.cos(a)*u*r*1.25/h,.62*(1-.35*u*u),Math.sin(a)*u*r*1.25/h]),p=[x+Math.cos(a)*r*u*.35,y-.04,z+Math.sin(a)*r*u*.35];
  branch(p,v,h*(B.k>1?.44:.6)*q(.85,1.12),h*B.w*q(.85,1.15),B.k,o,alb,i<3?0:.5)}}

/* A TABLE CORAL: a short foot, and plates on it, one over the other, each a shallow dish with a ragged growing edge and short upright branchlets all over */
function plates(x,y,z,h,d,alb){const n=R()<.35?3:R()<.6?2:1,R0=h*d.w*.5;
 {const c=L(d.trunk,[0,.4,0],y+h*.3,.85);S(0,[x,y+h*.84,z],[x,y+h*.45,z],[x,y-.1,z],h*.34,c,light(c),0,.1);
  /* it flares into struts under the plate */
  for(let i=0;i<7;i++){const a=i/7*TAU+q(-.2,.2),ca=Math.cos(a),sa=Math.sin(a),cc=L(d.trunk,[ca*.6,.15,sa*.6],y+h*.6,q(.75,.95));S(i%2?1:.5,[x+ca*R0*.62,y+h*.88,z+sa*R0*.62],[x+ca*R0*.27,y+h*.6,z+sa*R0*.27],[x+ca*h*.1,y+h*.02,z+sa*h*.1],h*.15,cc,light(cc),0,.1)}}
 for(let k=0;k<n;k++){const a=R()*TAU,r=R0*(k?q(.5,.72):1),o=k?R0*q(.25,.5):0,c=[x+Math.cos(a)*o,y+h*(k===0?.93:k===1?.66:.45),z+Math.sin(a)*o],al=vary(alb,.12),un=L(al,[0,-.4,0],c[1],.6);
  disc(0,[c[0],c[1]-r*.035,c[2]],r*.97,un,light(un));
  const m=k?9:13,a1=R()*TAU,md=L(dark(al,.86),UPN,c[1]);disc(.5,[c[0],c[1]+.004,c[2]],r*.96,md,light(md));
  /* the plate's face: a mat of short branchlets, loose at its rim, and on it two rings of small scales that lie flat and overlap as tiles do, paler toward the growing edge: the grain of a plate from above, with no
     petals and no hole in its middle */
  {const cc=L(vary(al,.1),UPN,c[1],.94),cy=c[1]+.012;S(.5,[c[0]-r*.97,cy,c[2]],[c[0],cy,c[2]],[c[0]+r*.97,cy,c[2]],r*1.94,cc,light(cc),leafage(3,r*2,r*.07),.25,0,0,UPN)}
  for(let i=0;i<(k?15:23);i++){const out=i%5<3,b=a1+i*2.4+q(-.2,.2),ca=Math.cos(b),sa=Math.sin(b),s0=out?q(.52,.64):q(.26,.4),s1=s0+q(.28,.36),cy=c[1]+.02+i*.002,cc=L(vary(pale(al,out?.1:0),.12),norm([ca*.25,1,sa*.25]),c[1],out?q(1,1.12):q(.9,1.02));
   S(i%2?1:.5,[c[0]+ca*r*s1,cy+r*.03,c[2]+sa*r*s1],[c[0]+ca*r*(s0+s1)*.5,cy+r*.01,c[2]+sa*r*(s0+s1)*.5],[c[0]+ca*r*s0,cy,c[2]+sa*r*s0],r*q(.26,.36),cc,light(cc),0,.55,0,0,UPN)}
  /* its growing edge is pale */
  const ec=L(pale(al,.25),[0,1,0],c[1],1.02),ne=k?8:13;
  for(let i=0;i<ne;i++){const b=a1+i/ne*TAU,b2=b+TAU/ne*1.15,bm=(b+b2)/2,e=(g,s)=>[c[0]+Math.cos(g)*r*s,c[1]+r*.085,c[2]+Math.sin(g)*r*s],s0=q(.95,1.03);S(i%2?1:.7,e(b,s0),e(bm,s0*1.02),e(b2,q(.95,1.03)),r*.05,ec,light(ec),0,.75)}
  /* the branchlets */
  const nb=k?18:44;for(let i=0;i<nb;i++){const b=R()*TAU,s=i%2?q(.86,1.02):Math.sqrt(R())*.9,p=[c[0]+Math.cos(b)*r*s,c[1]+r*.02+r*.06*s,c[2]+Math.sin(b)*r*s],l=h*q(.045,.085),cc=L(pale(al,q(.1,.5)),[Math.cos(b)*.3,.8,Math.sin(b)*.3],p[1],q(.9,1.15));
   S(i%3===0?1:i%3===1?2:3,pt(p,[Math.cos(b)*.25,1,Math.sin(b)*.25],l),pt(p,[0,1,0],l*.5),p,h*.028,cc,light(cc),0,.1)}}}

/* A BRAIN CORAL: one mound, its ridges and the dark valleys that wind between them */
function brain(x,y,z,h,d,alb){const rx=h*d.w*.5*q(.9,1.1),c=[x,y+h*.1,z],ry=h*.9;heart(x,y-h*.2,y+h*.85,z,rx*1.7,alb,.6);hide(c,rx,ry,22,alb,{ao:.45,low:.22});
 const dk=mul(alb,.5),lt=pale(alb,.25),N0=40;
 for(let i=0;i<N0;i++){const u=1-(i+.5)/N0*.97,s=Math.sqrt(1-u*u),a=i*2.4+1,dd=[Math.cos(a)*s,u,Math.sin(a)*s],N=norm([dd[0]/rx,u/ry,dd[2]/rx]),k=1.02,p=[c[0]+dd[0]*rx*k,c[1]+u*ry*k,c[2]+dd[2]*rx*k];
  const t=off(N,null,R()*TAU),b=cross(N,t),l=rx*q(.13,.21),bw=l*q(-.6,.6),cc=L(i%3?dk:lt,N,p[1],.95);
  S(i<24?2:3,[p[0]-t[0]*l,p[1]-t[1]*l,p[2]-t[2]*l],pt(p,b,bw),pt(p,t,l),rx*.045,cc,light(cc),0,.15,0,0,N)}}
/* A LOBE CORAL: a hill of round lobes, the old ones in the middle highest, and ledges at its foot */
function lobes(x,y,z,h,d,alb){const rx=h*d.w*.5,n=8+Math.floor(R()*4),a0=R()*TAU;heart(x,y-h*.2,y+h*.72,z,rx*1.35,alb,.72);
 for(let i=0;i<n;i++){const u=i?Math.sqrt(i/n)*q(.85,1.05):0,a=a0+i*2.4,r=rx*(i?q(.26,.4):.42),hh=h*(1-.62*u*u)*q(.85,1.02),c=[x+Math.cos(a)*rx*u*.74,y+hh-r*1.05,z+Math.sin(a)*rx*u*.74];
  {const hc=L(dark(alb,.8),[0,.5,0],c[1],.9);S(i%2?.5:0,[c[0],c[1]-r*.95,c[2]],c,[c[0],c[1]+r*.9,c[2]],r*1.85,hc,light(hc),3,0)}   /* what closes the lobe behind its skin */
  hide(c,r*1.04,r*1.05,i?13:15,vary(alb,.1),{low:i?.45:.2,ao:.34,dry:.08,big:1.18});
  for(let k=0;k<3;k++){const b=a+q(-1.2,1.2),e=q(.2,.9),N=norm([Math.cos(b)*Math.cos(e),Math.sin(e),Math.sin(b)*Math.cos(e)]),p=[c[0]+N[0]*r*1.07,c[1]+N[1]*r*1.08,c[2]+N[2]*r*1.07],cc=L(pale(alb,.16),N,p[1],1.04);disc(3,p,r*q(.1,.2),cc,light(cc),N)}}}
/* A CAULIFLOWER CORAL: a round bush of short stout branches, each ending in a knobbed, paler head */
function stubs(x,y,z,h,d,alb){const rx=h*d.w*.5,c=[x,y+h*.28,z],n=44;heart(x,y-h*.1,y+h*.82,z,rx*1.6,alb,.62);const al=vary(alb,.14);
 for(let i=0;i<n;i++){const u=1-(i+.5)/n*1.15,s=Math.sqrt(Math.max(0,1-u*u)),a=i*2.4+q(-.15,.15),v=[Math.cos(a)*s,u,Math.sin(a)*s],k=q(.88,1.08),e=[c[0]+v[0]*rx*k,c[1]+v[1]*h*.68*k,c[2]+v[2]*rx*k],p=at(c,e,.5),w=rx*q(.27,.35),cc=L(vary(al,.14),norm([v[0]*.8,v[1]*.7+.35,v[2]*.8]),e[1],q(.9,1.08)*(u<.1?.78:1));
  finger(i<14?.5:1,e,at(p,e,.5),p,w,cc);const tc=L(pale(al,.42),norm([v[0]*.6,v[1]*.6+.5,v[2]*.6]),e[1],1.04);
  for(let j=0;j<3;j++){const g=off(v,null,j*2.1+i),pp=pt(pt(e,v,w*q(-.05,.15)),g,w*.36);dab(j?3:2,pp,w*(j?.19:.28),tc,light(tc),.1,.05)}}}
/* A BLUE CORAL: flat upright blades that stand side by side, each turned its own way, round and paler along the top */
function blades(x,y,z,h,d,alb){const rx=h*d.w*.5,n=13,a0=R()*TAU;heart(x,y-h*.1,y+h*.55,z,rx*1.4,alb,.5);
 for(let i=0;i<n;i++){const u=Math.sqrt((i+.3)/n),a=a0+i*2.4,hh=h*(1-.42*u*u)*q(.82,1.05),w=h*q(.2,.32),t=a+q(-.9,.9)+1.57,N=norm([Math.cos(t),.12,Math.sin(t)]),b=[x+Math.cos(a)*rx*u*.85,y-.05,z+Math.sin(a)*rx*u*.85],e=[b[0]+Math.cos(a)*h*.08*u,y+hh,b[2]+Math.sin(a)*h*.08*u];
  const g=[-N[2],0,N[0]],al=vary(alb,.18);
  for(let j=0;j<2;j++){const o=(j-.5)*w*.75,f=j?q(.8,1):1,nn=[N[0]*(j?1:-1),N[1],N[2]*(j?1:-1)],cc=L(al,norm([N[0]*.5*(j?1:-1)+SUNH[0]*.3,.5,N[2]*.5*(j?1:-1)+SUNH[2]*.3]),y+hh*.6,q(.85,1.1));
   const of=j*.05*h,ee=pt(pt(e,g,o),N,of);ee[1]=y+hh*f;S(i<5&&!j?0:j?1:.5,ee,pt(pt(at(b,e,.5*f),g,o*.9),N,of),pt(pt(b,g,o*.7),N,of),w*.72   /* one half a little before the other: in one plane they would fight for the same pixels */,cc,light(cc),0,.12,0,0,nn);
   const tc=L(pale(al,.5),[0,.9,0],ee[1],1.05);S(j?2:1,pt(ee,g,-w*.28),[ee[0],ee[1]+w*.07,ee[2]],pt(ee,g,w*.28),w*.15,tc,light(tc),3,.1)}}}
/* AN ORGAN PIPE CORAL: a heap of fine red pipes, upright side by side, with floors through it; its green-grey polyps open on the top */
function pipes(x,y,z,h,d,alb){const rx=h*d.w*.5;heart(x,y-h*.1,y+h*.8,z,rx*1.6,alb,.4);const pol=[.5,.6,.46];
 hide([x,y+h*.1,z],rx*.88,h*.8,9,dark(alb,.6),{ao:.4,low:.15});
 for(let i=0;i<62;i++){const u=Math.sqrt((i+.5)/62),a=i*2.4,r=rx*u,top=y+h*(.3+.7*Math.sqrt(1-u*u*.86))*q(.93,1.04),l=h*q(.22,.42),p=[x+Math.cos(a)*r,top,z+Math.sin(a)*r],c=L(vary(alb,.22),norm([Math.cos(a)*u,.5,Math.sin(a)*u]),top-l*.5,q(.85,1.12));
  S(i%3?i%2?1:2:.5,p,[p[0],top-l*.5,p[2]],[p[0],top-l,p[2]],h*.085,c,light(c),0,.1);
  if(i%2){const pc=L(vary(pol,.2),[0,1,0],top,1.05);dab(i%4===1?1:2,[p[0],top+h*.02,p[2]],h*.045,pc,light(pc),.3,.05)}}}
/* A TOADSTOOL LEATHER CORAL: a smooth stout stalk, and a broad cap whose edge folds up and down, furred with fine polyps */
function toadstool(x,y,z,h,d,alb){const Rr=h*d.w*.5,cy=y+h*.84,n=13,a0=R()*TAU,ph=R()*TAU,fold=3+Math.floor(R()*3),al=vary(alb,.12);
 {const c=L(dark(al,.85),[0,.4,0],y+h*.35,.9),c2=L(al,[SUNH[0]*.7,.4,SUNH[2]*.7],y+h*.35,.95);S(0,[x,cy,z],[x,y+h*.4,z],[x,y-.1,z],h*.46,c,light(c),0,0);S(1,[x+SUNH[0]*h*.1,cy,z+SUNH[2]*h*.1],[x+SUNH[0]*h*.1,y+h*.4,z+SUNH[2]*h*.1],[x+SUNH[0]*h*.1,y,z+SUNH[2]*h*.1],h*.16,c2,light(c2),0,.4)}
 const un=L(dark(al,.75),[0,-.4,0],cy,.62);disc(0,[x,cy-h*.05,z],Rr*.86,un,light(un));
 const dy=a=>Math.sin(a*fold+ph)*h*.1;
 for(let i=0;i<n;i++){const a=a0+i/n*TAU,ca=Math.cos(a),sa=Math.sin(a),e=dy(a),sl=dy(a+.1)-dy(a-.1),r=Rr*q(.94,1.06),lift=(i%3)*.011,N=norm([-ca*(e>0?.4:-.25)+sa*sl*2,1,-sa*(e>0?.4:-.25)-ca*sl*2]),c=L(vary(al,.1),norm([ca*.35+N[0]*.6,.85,sa*.35+N[2]*.6]),cy,q(.94,1.08)*(e<0?.88:1.04));
  S(i%2?.5:1,[x+ca*r,cy+e,z+sa*r],[x+ca*r*.6,cy+h*.1+e*.35+lift,z+sa*r*.6],[x+ca*r*.02,cy+h*.1+lift,z+sa*r*.02],Rr*.62,c,light(c),0,.1,.1,0,N);
  /* the rim, thick and pale where it turns over */
  const b=a+TAU/n,rc=L(pale(al,.35),[ca*.4,.75,sa*.4],cy+e,1.02);S(i%2?.7:1,[x+ca*r,cy+e,z+sa*r],[x+Math.cos(a+TAU/n/2)*r*1.03,cy+dy(a+TAU/n/2),z+Math.sin(a+TAU/n/2)*r*1.03],[x+Math.cos(b)*r,cy+dy(b),z+Math.sin(b)*r],h*.075,rc,light(rc),0,.15)}
 SW=h*.03;for(let i=0;i<46;i++){const a=i*2.4,s=Math.sqrt((i+.5)/46)*.98,p=[x+Math.cos(a)*Rr*s,cy+h*.1*(1-s*s)+dy(a)*s*s+.01,z+Math.sin(a)*Rr*s],l=h*q(.045,.075),c=L(pale(al,.5),[0,.9,0],p[1],q(.95,1.12));S(i%4?3:2,pt(p,[q(-.2,.2),1,q(-.2,.2)],l),pt(p,UPN,l*.5),p,h*.018,c,light(c),0,.1,.3)}}
/* A CARNATION CORAL: a pale, glassy trunk that parts into boughs, each with a round head of bright polyps */
function posy(x,y,z,h,d,alb,B,bloom){const n=8,a0=R()*TAU,al=bloom||alb,tk=mix3(d.trunk,al,.15),rx=h*d.w*.66,tc=L(tk,[SUNH[0]*.5,.4,SUNH[2]*.5],y+h*.3,.9);
 /* a thick glassy trunk that parts into limbs, and on each a bunch of polyps: a tuft of flecks that stands and one that lies, so that a bunch has a breadth from above too, and the bunches close into one lobed crown
    over the limbs. Near by a few open polyps on each */
 S(0,[x,y+h*.6,z],[x+q(-.05,.05)*h,y+h*.3,z],[x,y-.05,z],h*.21,tc,light(tc),0,.1,.4);
 for(let i=0;i<n;i++){const u=i?Math.sqrt(q(.15,1)):0,a=a0+i*2.4,hh=h*(i?lerp(.42,.88,(i*.618)%1)*(1.1-.2*u):.92),e=[x+Math.cos(a)*rx*.8*u,y+hh,z+Math.sin(a)*rx*.8*u],f=[x,y+hh*q(.3,.45),z];
  if(i)S(1,e,at(e,f,.5),f,h*.1,tc,light(tc),0,.1,.4);
  const r=h*q(.2,.27),col=vary(al,.16),dk=L(dark(col,.85),[0,.5,0],e[1],.94),lf=leafage(3,r*2.2,r*.26),g=R()*TAU,cg=Math.cos(g)*r,sg=Math.sin(g)*r,ty=e[1]+r*.3,tp=L(col,UPN,ty,1.06);
  S(.5,[e[0],e[1]-r,e[2]],e,[e[0],e[1]+r,e[2]],r*2.1,dk,light(dk),lf,.1,.4,.05);
  S(.7,[e[0]-cg,ty,e[2]-sg],[e[0],ty,e[2]],[e[0]+cg,ty,e[2]+sg],r*2,tp,light(tp),lf,.1,.4,.05,UPN);
  for(let k=0;k<4;k++){const g2=k*2.4+i,s=q(.5,.95),v=norm([Math.cos(g2)*s,q(-.2,1),Math.sin(g2)*s]),p=pt(e,v,r*q(.75,1.05)),c=L(pale(col,q(.1,.3)),norm([v[0]*.6,v[1]*.5+.5,v[2]*.6]),p[1],q(1,1.15));dab(k<2?1:k,p,r*q(.15,.23),c,vary(light(c),.2),.45,.1)}}}

/* A SEA FAN, and the gorgonians: branches in one plane, across the swell so that the water runs through it. ribs: how many leave its foot; veil: the fine net between them, as dry
   strokes of the brush that lie in the plane (how much of it); polyps: 1 fine white points on the rods, 2 their open polyps as a paler end */
function fan(x,y,z,h,d,alb,B){const a=CUR+q(-.3,.3)+(B.thin?q(-.5,.5):0),f=[Math.cos(a),0,Math.sin(a)],u=norm(cross(f,UPN)),Rw=h*d.w*.5,al=vary(alb,.12),foot=[x,y-.05,z],w=h*B.w;
 if(B.veil){/* the net: a breath of its colour between the branches, through which the water shows: thin round touches that lie in its plane, one before the other */
  for(let i=0;i<3;i++){const s=i?(i-1.5)*.9:0,k=i?.62:1,c=L(vary(dark(al,.8),.12),[SUNH[0]*.3,.5,SUNH[2]*.3],y+h*.6,.95),o=(i-1)*.012,g=v=>[x+u[0]*Rw*s+f[0]*o,y+h*v,z+u[2]*Rw*s+f[2]*o];
   S(i?.5:0,g(i?.22:.1),g(i?.5:.55),g(i?.78:1),Rw*2*k,c,light(c),3,0,.5,0,f,0,.3+.16*B.veil)}}
 const o={...B,f,knot:B.knot?al:0,tip:B.polyps===2?pale(al,.4):B.thin?pale(al,.1):pale(al,.22),tr:.25,bend:.1,up:B.up||.06,dots:B.polyps&&L(B.polyps===1?[.9,.86,.82]:pale(al,.4),[0,.8,0],y+h*.7,1.05)};
 const wood=mix3(al,d.trunk,.35);
 /* the stem, then its ribs, spread like the fingers of a hand */
 const st=pt(foot,[0,1,0],h*.16);{const c=L(wood,side(f),y+h*.1,.8);finger(0,st,at(st,foot,.5),foot,w*1.5,c)}
 for(let i=0;i<B.ribs;i++){const s=B.ribs>1?i/(B.ribs-1)*2-1:0,th=s*(B.thin?.75:.95)*clamp(d.w,.6,1.2)*q(.9,1.1),v=norm([u[0]*Math.sin(th),Math.cos(th),u[2]*Math.sin(th)]),l=h*(B.thin?.36:B.k>2?.31:.42)*(1-.12*s*s)*q(.9,1.1)*(B.up>.3?.8:1);
  branch(at(foot,st,q(.75,1)),v,l,w,B.k,o,al,i%2?.5:0)}
 if(B.veil>.6)for(let i=0;i<16;i++){/* near by, the meshes of the net */const s=q(-.9,.9),t=q(.3,.9)*(1-.35*s*s),p=[x+u[0]*Rw*s*t,y+h*t,z+u[2]*Rw*s*t],g=q(-1,1),v=[u[0]*Math.cos(g),Math.sin(g),u[2]*Math.cos(g)],c=L(al,[0,.7,0],p[1],q(.9,1.15));S(3,pt(p,v,h*.06),pt(p,UPN,h*.008),pt(p,v,-h*.06),h*.008,c,c,1,.2,.4)}
}
/* A BOTTLEBRUSH CORAL: long stems that bow over with the water, with side branches on both sides like the barbs of a feather */
function feather(x,y,z,h,d,alb,B){const n=3+Math.floor(R()*2),a=CUR+q(-.3,.3),cx=Math.cos(a),cz=Math.sin(a),u=[-cz,0,cx];
 for(let i=0;i<n;i++){const s=n>1?i/(n-1)*2-1:0,hh=h*(1-.3*Math.abs(s))*q(.85,1.02),b=[x,y-.05,z],so=s*h*d.w*.36,t=[x+u[0]*so+cx*hh*.2,y+hh,z+u[2]*so+cz*hh*.2],m=[x+u[0]*so*.45+cx*hh*.01,y+hh*.58,z+u[2]*so*.45+cz*hh*.01],al=vary(alb,.1),c=L(d.trunk,[cx*.4,.6,cz*.4],y+hh*.5,.95);
  S(0,b,m,t,.02+h*.016,c,light(c),1,.1,.2);
  {/* the barbs seen together from afar */const v=L(dark(al,.9),[cx*.3,.6,cz*.3],y+hh*.6,.92);S(.5,along(b,m,t,.2),along(b,m,t,.62),along(b,m,t,1.02),hh*.3,v,light(v),2,.75,.45)}
  const nb=13;for(let k=0;k<nb*2;k++){const f=.16+.82*((k>>1)+.5)/nb,sd=k%2?1:-1,p=along(b,m,t,f),l=hh*.21*Math.sin(Math.PI*(.18+.75*f))*q(.85,1.15),e=[p[0]+u[0]*sd*l*.8+cx*l*.3,p[1]+l*.62,p[2]+u[2]*sd*l*.8+cz*l*.3],cc=L(vary(al,.14),[u[0]*sd*.4+cx*.2,.7,u[2]*sd*.4+cz*.2],p[1],q(.92,1.1));
   S(k%4<2?1:2,p,[p[0]+u[0]*sd*l*.52+cx*l*.1,p[1]+l*.2,p[2]+u[2]*sd*l*.52+cz*l*.1],e,.014+h*.014,cc,light(cc),2,.2,.45,.05)}}}
/* SEA WHIPS: unbranched stems from one foot, that bow with the water; curl: their ends coil */
function whips(x,y,z,h,d,alb,B){const n=B.n+Math.floor(q(-1,2)),a0=R()*TAU;
 for(let i=0;i<n;i++){const a=a0+i*2.4,s=h*d.w*q(.15,.5),hh=h*q(.6,1.02),bw=hh*B.bow*q(.3,1),b=[x+Math.cos(a)*h*.04,y-.05,z+Math.sin(a)*h*.04],t=[b[0]+Math.cos(a)*s+Math.cos(CUR)*bw,y+hh,b[2]+Math.sin(a)*s+Math.sin(CUR)*bw],m=[b[0]+Math.cos(a)*s*.75+Math.cos(CUR)*bw*.2,y+hh*.55,b[2]+Math.sin(a)*s*.75+Math.sin(CUR)*bw*.2],al=vary(alb,.12),c=L(al,side([Math.cos(a),0,Math.sin(a)]),m[1],q(.85,1.05)),w=.02+h*B.w;
  finger(i<2?0:.5,t,m,b,w,c,{tr:.2});const lc=L(pale(al,.3),[SUNH[0]*.6,.6,SUNH[2]*.6],m[1],1.05),o=[SUNH[0]*w*.2,0,SUNH[2]*w*.2];S(1,pt(t,o,1),pt(m,o,1),pt(b,o,1),w*.4,lc,light(lc),0,.5,.2);
  if(B.curl){const k=h*.09,cc=Math.cos(CUR),sc=Math.sin(CUR);S(1,[t[0]+cc*k*1.25,t[1]-k*.55,t[2]+sc*k*1.25],[t[0]+cc*k*.95,t[1]+k*.45,t[2]+sc*k*.95],t,w*.85,c,light(c),0,.1,.2);S(2,[t[0]+cc*k*.75,t[1]-k*.4,t[2]+sc*k*.75],[t[0]+cc*k*1.1,t[1]-k*.75,t[2]+sc*k*1.1],[t[0]+cc*k*1.25,t[1]-k*.5,t[2]+sc*k*1.25],w*.65,c,light(c),0,.1,.2)}
  /* near by, its polyps: a fine fur along it */
  for(let k=0;k<9;k++){const f=q(.15,1),p=along(t,m,b,1-f),g=R()*TAU,e=pt(p,[Math.cos(g),.4,Math.sin(g)],w*1.1);S(3,p,at(p,e,.5),e,.012+h*.003,lc,light(lc),1,.2,.4)}}}
/* BLACK CORAL: a bush of fine plumes, white where it lives: branches that part, and on each end a soft feather */
function plume(x,y,z,h,d,alb){const a0=R()*TAU,n=6,al=vary(alb,.08);{const c=L(al,[0,.6,0],y+h*.4,.85);S(0,[x,y+h*.2,z],[x,y+h*.55,z],[x,y+h*.95,z],h*d.w*.8,c,light(c),3,.3,.4,0,null,0,.35)}
 const end=(e,v,l,w)=>{const g=off(v,null,R()*TAU),c=L(vary(al,.1),norm([v[0]*.5,.7,v[2]*.5]),e[1],q(.92,1.1)),b=pt(e,v,-l*.6),t=pt(pt(e,v,l*.55),[0,-1,0],l*.12);S(1,b,pt(at(b,t,.5),g,l*.06),t,l*.42,c,light(c),2,.62,.45);
  for(let k=0;k<6;k++){const p=at(b,t,.15+.14*k),s=k%2?1:-1,q2=pt(pt(p,g,s*l*.26),v,l*.2),c2=L(pale(al,.3),[0,.8,0],p[1],1.05);S(3,p,at(p,q2,.5),q2,h*.008,c2,c2,1,.2,.4)}};
 for(let i=0;i<n;i++){const a=a0+i*2.4,u=Math.sqrt((i+.4)/n),v=norm([Math.cos(a)*u*d.w*.75,.75,Math.sin(a)*u*d.w*.75]);branch([x,y-.04,z],v,h*q(.4,.52),h*.032,1,{n:3,an:.55,sk:.8,th:.7,up:.12,bend:.1,end},mix3(al,[.3,.26,.22],.4),i<3?0:.5)}}

/* A BARREL SPONGE: a tub with ribs down its sides, widest above the middle, and the dark of its mouth; cup: a bird's nest sponge, a pale cup of glass threads that stands on a beard of them in the mud */
function barrel(x,y,z,h,d,alb,B){const rx=h*d.w*.5*q(.9,1.08),n=B.cup?13:15,a0=R()*TAU,al=vary(alb,.12),mr=B.cup?.78:.6,bulge=B.cup?1.04:1.06;
 heart(x,y-h*.1,y+h*.95,z,rx*1.45,al,.5);
 /* its wall, rib by rib: each lies on the side it faces */
 for(let i=0;i<n;i++){const a=a0+i/n*TAU,ca=Math.cos(a),sa=Math.sin(a),hh=h*q(.96,1.04),N=norm([ca,.08,sa]),c=L(vary(al,.14),norm([ca*.9,.3,sa*.9]),y+h*.5,q(.9,1.08));
  S(i%2?.5:0,[x+ca*rx*(mr+.1),y+hh,z+sa*rx*(mr+.1)],[x+ca*rx*bulge,y+h*.52,z+sa*rx*bulge],[x+ca*rx*.62,y-.1,z+sa*rx*.62],rx*.56,c,light(c),0,.1,B.cup?.25:0,0,N);
  /* the ridge of the rib, and the furrow beside it */
  const a2=a+TAU/n*.5,rg=L(pale(al,.28),norm([ca*.8,.5,sa*.8]),y+h*.6,1.04),fu=L(dark(al,.5),norm([Math.cos(a2),.2,Math.sin(a2)]),y+h*.5,.85),rib=(g,k,c,w,rk)=>S(rk,[x+Math.cos(g)*rx*(mr+.12)*k,y+h*q(.95,1.02),z+Math.sin(g)*rx*(mr+.12)*k],[x+Math.cos(g)*rx*bulge*k,y+h*.53,z+Math.sin(g)*rx*bulge*k],[x+Math.cos(g)*rx*.68*k,y+h*.06,z+Math.sin(g)*rx*.68*k],w,c,light(c),0,.4,0,0,[Math.cos(g),.05,Math.sin(g)]);
  if(!B.cup){rib(a,1.06,rg,rx*.13,1);rib(a2,1.045,fu,rx*.07,2)}
  else{const e=[x+ca*rx*(mr+.22),y+hh*1.13,z+sa*rx*(mr+.22)];S(i%2?2:3,[x+ca*rx*bulge,y+h*.6,z+sa*rx*bulge],[x+ca*rx*(mr+.2),y+h*.95,z+sa*rx*(mr+.2)],e,h*.014,rg,light(rg),1,.3,.4)}}
 /* the mouth: its rim, and the dark inside */
 const ry=y+h*(B.cup?.95:.96),ic=L(dark(al,.5),[0,.6,0],y+h*.6,.5);disc(0,[x,ry,z],rx*(mr+.08),ic,light(ic));const dc=mul(ic,.55);disc(1,[x-SUNH[0]*rx*.05,ry+.012,z-SUNH[2]*rx*.05],rx*mr*.72,dc,light(dc));
 for(let i=0;i<9;i++){const a=i/9*TAU,b=a+TAU/9*1.1,r=rx*(mr+.1),rc=L(pale(al,.3),[0,1,0],ry,1.04),g=(v,k)=>[x+Math.cos(v)*r*k,y+h*q(.97,1.03),z+Math.sin(v)*r*k];S(i%2?1:.7,g(a,1),g((a+b)/2,1.03),g(b,1),rx*.13,rc,light(rc),0,.25)}
 if(B.cup)for(let i=0;i<16;i++){const a=i*2.4,r=rx*q(.4,.75),c=L(pale(al,.4),[Math.cos(a)*.4,.7,Math.sin(a)*.4],y+h*.1,q(.85,1.05));S(i%2?2:3,[x+Math.cos(a)*r,y+h*.3,z+Math.sin(a)*r],[x+Math.cos(a)*r*1.35,y+h*.14,z+Math.sin(a)*r*1.35],[x+Math.cos(a)*r*1.7,y-.04,z+Math.sin(a)*r*1.7],h*.016,c,light(c),1,.4,.3)}}
/* A PUFFBALL SPONGE: an orange ball with a knobbed skin, that sits on the rock */
function puff(x,y,z,h,d,alb){const r=h*.5,c=[x,y+h*.46,z];heart(x,y,y+h*.9,z,r*1.6,alb,.6);hide(c,r*1.05,r,24,alb,{low:.8,ao:.45,dry:.04,big:1.15});
 for(let i=0;i<26;i++){const u=1-(i+.5)/26*1.6,s=Math.sqrt(1-u*u),a=i*2.4,N=[Math.cos(a)*s,u,Math.sin(a)*s],p=pt(c,N,r*1.06),cc=L(pale(alb,i%2?.28:.05),N,p[1],i%2?1.06:.86);disc(i<12?2:3,p,r*q(.09,.13),cc,light(cc),N)}}
/* A SEA ANEMONE: a soft column, a broad disc on it, and its fingers: the long crowded ones of a magnificent anemone with their bright ends, or the short rings round the
   open disc of a green one */
function tentacles(x,y,z,h,d,alb,B){const rx=h*d.w*.5*q(.9,1.1),n=B.n,dy=y+h*B.column,al=vary(alb,.1);
 {const c=L(d.trunk,[0,.35,0],y+h*.25,.8),c2=L(d.trunk,[SUNH[0]*.6,.6,SUNH[2]*.6],y+h*.3,1);S(0,[x,dy+h*.04,z],[x,y+h*.2,z],[x,y-h*.2,z],rx*1.55,c,light(c),0,.05,.15);for(let i=0;i<7;i++){const a=i*TAU/7+1,N=norm([Math.cos(a),.2,Math.sin(a)]);S(i%2?1:.5,[x+N[0]*rx*.8,dy,z+N[2]*rx*.8],[x+N[0]*rx*.72,y+h*.25,z+N[2]*rx*.72],[x+N[0]*rx*.6,y-.05,z+N[2]*rx*.6],rx*.95,vary(c2,.16),light(c2),0,.05,.15,0,N)}}
 const oc=L(dark(al,B.disc?.95:.55),[0,1,0],dy,B.disc?1:.75);disc(.5,[x,dy+h*.05,z],rx*(B.disc?.8:1),oc,light(oc));
 if(B.disc){const mc=L(pale(al,.35),UPN,dy,1.05);disc(2,[x,dy+h*.075,z],rx*.16,mc,light(mc));for(let i=0;i<6;i++){const a=i/6*TAU,lc=L(pale(al,.25),UPN,dy,1.02);S(3,[x+Math.cos(a)*rx*.18,dy+h*.07,z+Math.sin(a)*rx*.18],[x+Math.cos(a)*rx*.38,dy+h*.075,z+Math.sin(a)*rx*.38],[x+Math.cos(a)*rx*.58,dy+h*.07,z+Math.sin(a)*rx*.58],rx*.025,lc,lc,0,.3,0,0,UPN)}}
 const S0=SW;SW=h*(B.disc?.05:.11);
 for(let i=0;i<n;i++){const u=B.disc?lerp(.68,1,(i%3)/2):Math.sqrt((i+.5)/n),a=i*2.4,ca=Math.cos(a),sa=Math.sin(a),p=[x+ca*rx*u,dy+h*.05*(1-u*u),z+sa*rx*u],l=h*B.len*q(.8,1.2),o=B.disc?lerp(.45,.95,(i%3)/2):.15+u*.85,e=[p[0]+ca*l*o+q(-.15,.15)*l,p[1]+l*(1.05-o*.65),p[2]+sa*l*o+q(-.15,.15)*l],m=[p[0]+ca*l*o*.35,p[1]+l*(.62-o*.1),p[2]+sa*l*o*.35],c=L(vary(al,.14),norm([ca*o*.6,.75,sa*o*.6]),m[1],q(.85,1.1)*(u<.5?.95:1)),w=h*(B.disc?.085:.1);
  if(B.disc)S(i%2?1:.5,p,m,e,w,c,light(c),1,.05,.5);else finger(i%2?1:.5,e,m,p,w,c,{tr:.4});
  if(!B.disc||i%2){const tc=L(B.disc?pale(al,.35):mix3(pale(al,.55),[.9,.8,.5],.2),[0,.9,0],e[1],1.1);dab(i%2?2:.7,at(e,m,B.disc?.06:.03),w*(B.disc?.3:.56),tc,light(tc),.4,.1)}}
 SW=S0}

/* THE KELPS. The brown leaf lets the day through (tr). A blade leaves its stem at p, goes out the way a, l long, and droops by dn */
function blade(rk,p,a,l,wd,dn,alb,k=1,loose=0,up=.1){const ca=Math.cos(a),sa=Math.sin(a),m=[p[0]+ca*l*.5,p[1]+l*up,p[2]+sa*l*.5],e=[p[0]+ca*l*.93,p[1]-l*dn,p[2]+sa*l*.93],c=L(vary(alb,.2),norm([ca*.4,.75,sa*.4]),p[1],k*q(.86,1.16));S(rk,p,m,e,wd,c,light(c),2,.22,.75,0,null,loose)}
/* the foot of a kelp: a knot of roots that grips the rock */
function holdfast(x,y,z,r,alb){const c=L(alb,[0,.3,0],y+r*.4,.6);S(0,[x,y+r*.95,z],[x,y+r*.35,z],[x,y-r*.3,z],r*1.3,c,light(c),0,.15);
 for(let i=0;i<7;i++){const a=i*.9+q(-.2,.2),l=r*q(.9,1.4),cc=L(alb,[Math.cos(a)*.6,.5,Math.sin(a)*.6],y,q(.75,1.05));S(i%2?2:1,[x,y+r*q(.5,.9),z],[x+Math.cos(a)*l*.7,y+r*.35,z+Math.sin(a)*l*.7],[x+Math.cos(a)*l,y-.06,z+Math.sin(a)*l],r*.2,cc,light(cc),1,.2)}}
/* GIANT KELP: ropes that wind up from one foot toward the day, blades all along them, each on its small float, streaming with the water; at the surface the ropes
   lie over and go on under it */
function giant(x,y,z,h,d,alb){const room=Math.max(SURF-.7-y,2),hh=Math.min(h,room),up=hh>=room-.01,nf=2+Math.floor(R()*2),cx=Math.cos(CUR),cz=Math.sin(CUR),a0=R()*TAU,tw=q(1.5,3)*(R()<.5?1:-1);HT=hh;SW=hh*.055;
 holdfast(x,y,z,.45,d.trunk);
 for(let f=0;f<nf;f++){const th=hh*(f?q(.55,.96):1),ph=a0+f*TAU/nf,ln=hh*q(.06,.13);
  /* where the rope is at a share t of its way: it winds round the others and leans with the water */
  const P=t=>{const r=.12+.42*Math.sin(Math.min(1,t*1.2)*1.57),a=ph+tw*t;return[x+Math.cos(a)*r+cx*ln*t*t,y+th*t,z+Math.sin(a)*r+cz*ln*t*t]};
  const st=L(d.trunk,[0,.5,0],y+th*.5,q(.85,1.05)),sg=3;for(let i=0;i<sg;i++)S(f?.5:0,P(i/sg),P((i+.5)/sg),P((i+1.04)/sg),.07,st,light(st),0,.05,.3);
  const nb=Math.round(5+th*.78),bl=.92+h*.022;let sd=f%2?1:-1;
  for(let i=0;i<nb;i++){const t=.07+.92*Math.pow((i+q(.2,.8))/nb,.9),p=P(t);sd=-sd;const a=CUR+sd*q(.35,1.35),l=bl*q(.75,1.2)*(t<.15?.7:1);
   blade(i%3===0?.5:i%3===1?1:2,p,a,l,l*.23,q(.05,.4),alb,lerp(.85,1.06,t),.12,q(.04,.16));
   if(i%2){const fc=L(light(alb),[0,.8,0],p[1],1.1),o=.11;S(3,p,pt(p,[Math.cos(a),.1,Math.sin(a)],o),pt(p,[Math.cos(a),.15,Math.sin(a)],o*2.2),.085,fc,light(fc),2,0,.5)}}
  if(up&&f<2){/* the canopy */const tp=P(1),s=q(-.5,.5),L0=hh*q(.16,.28),e=[tp[0]+Math.cos(CUR+s)*L0,SURF-.75+q(-.2,.1),tp[2]+Math.sin(CUR+s)*L0],m=[lerp(tp[0],e[0],.45),tp[1]+.12,lerp(tp[2],e[2],.45)];S(.5,tp,m,e,.07,st,light(st),0,.1,.4,0,null,.3);
   for(let i=0;i<7;i++){const p=along(tp,m,e,(i+.6)/7),l=bl*q(.7,1.1);blade(i%2?1:.5,p,CUR+s+(i%2?1:-1)*q(.3,1.1),l,l*.24,q(.1,.4),alb,1.1,.3,0)}}}}
/* BULL KELP: one long bare stem that grows thicker upward to a single round float, and from that a sheaf of long ribbons that stream with the water */
function bull(x,y,z,h,d,alb){const room=Math.max(SURF-.9-y,2),hh=Math.min(h,room),cx=Math.cos(CUR),cz=Math.sin(CUR),ln=hh*q(.08,.18),wa=R()*TAU,wb=hh*q(.01,.03);HT=hh;SW=hh*.07;holdfast(x,y,z,.3,d.trunk);
 const P=t=>[x+cx*ln*t*t+Math.cos(wa)*wb*Math.sin(t*3.1),y+hh*t,z+cz*ln*t*t+Math.sin(wa)*wb*Math.sin(t*3.1)],st=L(d.trunk,[SUNH[0]*.4,.5,SUNH[2]*.4],y+hh*.5,1);
 for(let i=0;i<3;i++)S(0,P(i/3),P((i+.5)/3),P(Math.min(1,(i+1.03)/3)),.07+.028*i,st,light(st),0,.05,.3);
 const t=P(1),b=L(light(alb),[0,.6,0],t[1],1.05),b2=L(pale(alb,.35),[SUNH[0]*.5,.9,SUNH[2]*.5],t[1]+.2,1.12);S(0,[t[0],t[1]+.3,t[2]],[t[0],t[1]+.02,t[2]],[t[0],t[1]-.5,t[2]],.36,b,light(b),0,.05,.35);S(1,[t[0]+SUNH[0]*.06,t[1]+.24,t[2]+SUNH[2]*.06],[t[0]+SUNH[0]*.06,t[1]+.1,t[2]+SUNH[2]*.06],[t[0]+SUNH[0]*.06,t[1]-.05,t[2]+SUNH[2]*.06],.13,b2,light(b2),3,.1,.3);
 const n=13,tp=[t[0],t[1]+.22,t[2]];for(let i=0;i<n;i++){const a=CUR+(i/(n-1)-.5)*2.3+q(-.15,.15),l=h*q(.2,.31),ca=Math.cos(a),sa=Math.sin(a),dp=q(.06,.5),k=l*.5,m=[tp[0]+ca*k*.55,Math.min(tp[1]+l*.05,SURF-.3),tp[2]+sa*k*.55],e=[tp[0]+ca*k,tp[1]-dp*l*.22,tp[2]+sa*k],e2=[e[0]+ca*k*.75+cx*k*.2,e[1]-l*dp*.55,e[2]+sa*k*.75+cz*k*.2],m2=[lerp(e[0],e2[0],.5),lerp(e[1],e2[1],.5)+l*.06*(i%2?1:-1),lerp(e[2],e2[2],.5)];
  const c=L(vary(alb,.22),norm([ca*.4,.75,sa*.4]),tp[1],q(.85,1.18)),w=.16+h*.006;
  S(i%2?1:.5,tp,m,e,w,c,light(c),2,.08,.75,0,null,.15);const u=along(tp,m,e,.72);S(i%2?1:.5,u,at(u,m2,.75),e2,w*.95,c,light(c),2,.2,.75,0,null,.5)}}
/* FEATHER BOA: long straps from one foot, rising and bowing over with the water, fringed on both sides with small blades and floats */
function boa(x,y,z,h,d,alb){const n=5+Math.floor(R()*2),cx=Math.cos(CUR),cz=Math.sin(CUR),u=[-cz,0,cx];holdfast(x,y,z,.22,d.trunk);
 for(let i=0;i<n;i++){const s=(i+.5)/n*2-1,hh=h*q(.6,1.02),lean=hh*q(.12,.34),so=s*hh*.24,b=[x,y,z],t=[x+cx*lean+u[0]*so,y+hh*q(.82,1),z+cz*lean+u[2]*so],m=[x+cx*lean*.12+u[0]*so*.5,y+hh*.6,z+cz*lean*.12+u[2]*so*.5],st=L(d.trunk,[cx*.3,.6,cz*.3],y+hh*.5,.95);
  {const v=L(dark(alb,.9),[cx*.3,.6,cz*.3],y+hh*.55,.9);S(i%2?.5:0,along(b,m,t,.08),along(b,m,t,.55),t,h*.085,v,light(v),2,.7,.5)}
  S(i%2?.5:0,b,m,t,.035+h*.005,st,light(st),0,.1,.3);
  const nb=11;for(let k=0;k<nb*2;k++){const f=.08+.92*((k>>1)+.5)/nb,sd=k%2?1:-1,p=along(b,m,t,f),l=h*q(.05,.085)*(1.15-.4*f),e=[p[0]+u[0]*sd*l*.85+cx*l*.35,p[1]+l*q(-.25,.4),p[2]+u[2]*sd*l*.85+cz*l*.35],c=L(vary(alb,.26),[u[0]*sd*.4,.7,u[2]*sd*.4],p[1],q(.85,1.2));
   S(k%4<2?1:2,p,[p[0]+u[0]*sd*l*.45+cx*l*.1,p[1]+l*.16,p[2]+u[2]*sd*l*.45+cz*l*.1],e,l*.34,c,light(c),2,.1,.7,0,null,.06);
   if(k%7===3){const fc=L(light(alb),[0,.8,0],p[1],1.1);dab(3,pt(p,u,sd*.06),.045,fc,light(fc),.5,0)}}}}
/* GOLDEN KELP: a stiff stem that stands by itself, and on it one broad leaf split into straps like the fingers of a hand, golden where it begins */
function handKelp(x,y,z,h,d,alb){const st=h*.5,cx=Math.cos(CUR),cz=Math.sin(CUR),b=[x,y-.05,z],t=[x+cx*h*.04,y+st,z+cz*h*.04],c=L(d.trunk,[SUNH[0]*.5,.5,SUNH[2]*.5],y+st*.5,.95);holdfast(x,y,z,h*.07,d.trunk);S(0,b,at(b,t,.5),t,.035+h*.013,c,light(c),0,.05,.2);
 const gold=mix3(alb,[.92,.68,.2],.55),n=9;
 for(let i=0;i<n;i++){const s=i/(n-1)*2-1,a=CUR+s*1.35,ca=Math.cos(a),sa=Math.sin(a),l=h*q(.42,.6)*(1-.2*s*s),e=[t[0]+ca*l*.75,t[1]+l*q(-.12,.28),t[2]+sa*l*.75],m=[t[0]+ca*l*.36,t[1]+l*(.4-.1*Math.abs(s)),t[2]+sa*l*.36],cc=L(vary(alb,.18),norm([ca*.4,.7,sa*.4]),m[1],q(.88,1.14));
  S(i%2?.5:0,t,m,e,h*.072,cc,light(cc),2,.15,.75,0,null,h*.03)}
 const g=L(gold,[0,.8,0],t[1]+h*.08,1.08);for(let i=0;i<3;i++){const a=CUR+(i-1)*.8;S(i===1?.5:1,[t[0],t[1]-h*.02,t[2]],[t[0]+Math.cos(a)*h*.07,t[1]+h*.08,t[2]+Math.sin(a)*h*.07],[t[0]+Math.cos(a)*h*.16,t[1]+h*.16,t[2]+Math.sin(a)*h*.16],h*.07,g,light(g),2,.1,.6)}}
/* A SOUTHERN SEA PALM: a stem that forks at its top into two short arms, each with a tuft of toothed straps that arch over */
function seaPalm(x,y,z,h,d,alb){const a=R()*TAU,fk=[x+Math.cos(CUR)*h*.05,y+h*.58,z+Math.sin(CUR)*h*.05],c=L(d.trunk,[SUNH[0]*.5,.45,SUNH[2]*.5],y+h*.3,.95);holdfast(x,y,z,h*.1,d.trunk);S(0,fk,[lerp(x,fk[0],.35),y+h*.3,lerp(z,fk[2],.35)],[x,y-.05,z],h*.05,c,light(c),0,.05,.1);
 for(let s=0;s<2;s++){const g=a+s*Math.PI,t=[fk[0]+Math.cos(g)*h*.16,fk[1]+h*.16,fk[2]+Math.sin(g)*h*.16];S(.5,t,[fk[0]+Math.cos(g)*h*.1,fk[1]+h*.06,fk[2]+Math.sin(g)*h*.1],fk,h*.042,c,light(c),0,.05,.1);
  const n=11;for(let i=0;i<n;i++){const b=g+(i/n-.5)*5+q(-.2,.2),l=h*d.w*q(.75,1.1),hi=i%3===0,ca=Math.cos(b),sa=Math.sin(b),m=[t[0]+ca*l*.42,t[1]+l*(hi?.42:.24),t[2]+sa*l*.42],e=[t[0]+ca*l*(hi?.72:.86),t[1]+l*(hi?.2:-.32),t[2]+sa*l*(hi?.72:.86)],cc=L(vary(alb,.2),norm([ca*.45,.75,sa*.45]),m[1],q(.85,1.18));
   S(i%2?1:.5,t,m,e,l*.15,cc,light(cc),2,.15,.7,0,null,h*.025);
   const gl=L(pale(alb,.2),[ca*.3,.9,sa*.3],m[1],1.05);S(3,at(t,m,.3),pt(m,UPN,l*.012),at(m,e,.8),l*.03,gl,light(gl),1,.2,.5)}}}

/* ====== WHAT IS LOW ON THE FLOOR, at two levels (herbs.js has how that works): PL(rank, a, middle, b, width, colour, colour 2, shape, dry, sway of a, of b, light
   through, glow, grow, from, reach, n) */
const FINE=.935,LEAF=.62;
let PL=null,LV=0,T=Math.random,D=Math.random;
const Z=(rk,a,m,b,w,c1,c2,sh,dry,s0=0,s2=0,tr=0,gl=0,n=null,grow=.35,reach=1.1)=>PL(rk,a,m,b,w,c1,c2,sh,dry,s0,s2,tr,gl,grow,0,reach,n);
const zdab=(rk,c,r,c1,c2,o={})=>Z(rk,[c[0],c[1]-r*(o.flat||.9),c[2]],c,[c[0],c[1]+r*(o.flat||.9),c[2]],r*1.9,c1,c2||light(c1),3,.1,o.sw||0,o.sw||0,.2,o.gl||.1,null,o.grow===undefined?.7:o.grow);
const zdisc=(rk,c,r,c1,c2,n)=>{const u=norm([1,-n[0]/Math.max(n[1],.2),0]);Z(rk,pt(c,u,-r),c,pt(c,u,r),r*2,c1,c2||light(c1),3,.15,0,0,0,0,n,.4)};
/* how many there are against what the meadow of a kind has: a giant clam or a sea star lies by itself */
export const scarce=d=>(LOWF[d.latin.split(' ')[0]]||{}).few||1;
/* how each is built, by its genus; few: see scarce */
const LOWF={Thalassia:{how:seagrass,shoots:9,leaf:3,w:.034,lean:.55,fan:.5,tip:[.5,.42,.2]},Enhalus:{how:seagrass,shoots:8,leaf:3,w:.04,lean:.5,fan:.25,tall:1},Phyllospadix:{how:seagrass,shoots:9,leaf:4,w:.022,lean:.85,fan:.3},
 Fungia:{how:mushroom,few:.6},Porolithon:{how:crust},Tridacna:{how:clam,few:.07},Comaster:{how:feathers,few:.3},
 Linckia:{how:star,r:1.9,w:.36,skin:0,few:.35},Ophidiaster:{how:star,r:1.8,w:.3,skin:1,few:.4},Pisaster:{how:star,r:1.5,w:.62,skin:2,few:.5},Patiria:{how:star,r:1.5,w:1.1,web:1,skin:1,few:.5},
 Corynactis:{how:polyps,n:18,r:.036,tent:6,tip:[.96,.9,.92]},Parazoanthus:{how:polyps,n:17,r:.036,tent:7,stalk:1},Calliarthron:{how:joints},
 'Strongylocentrotus purpuratus':{how:urchin,sp:.5,n:26},Mesocentrotus:{how:urchin,sp:1,n:26},Centrostephanus:{how:urchin,sp:1.9,n:24,thin:1}};
const lows=new Map();
/* one at (x, z), hh high, on ground that faces n; at: the height of the ground; col its colour. lv, seed: the level, and its dice (the same at both for where its parts are) */
export function floor(brush,lv,seed,d,x,z,hh,col,n,sv,hAt){let B=lows.get(d);if(!B)lows.set(d,B=LOWF[d.latin]||LOWF[d.latin.split(' ')[0]]||{how:crust});
 swell();PL=brush;LV=lv;SV=sv;D=mkRng(seed);R=T=mkRng(seed+lv*7919+1);B.how(x,hAt(x,z),z,hh,col,n,B,hAt)}
const qd=(a,b)=>a+(b-a)*D();

/* SEA GRASS: shoots of a few straps each, that all lean the way the swell goes: the sickles of turtle grass with their old, pale ends, the long tapes of Enhalus that hang over
   at the top, the fine combed tufts of surfgrass */
function seagrass(x,y,z,hh,col,n,B,hAt){const cx=Math.cos(CUR),cz=Math.sin(CUR),up=norm([SUNH[0]*.3,.9,SUNH[2]*.3]);
 if(!LV){/* the turf the shoots stand in, as on land (herbs.js): two low upright marks of leafage, one at the foot and one toward the next tuft, flecks near by and whole from some way off, so that
   mark behind mark the meadow closes and no sand shows between the shoots. Upright, so that none is seen end-on; they stay the longest */
  const tf=(rk,mx,mz,th,wd,k)=>{const yy=hAt(mx,mz)+th*.3,c=L(vary(mix3(col,W.ground.sand,.28),.12),up,yy,k);Z(rk,[mx,yy-th*.5,mz],[mx+q(-.1,.1),yy,mz+q(-.1,.1)],[mx,yy+th*.5,mz],wd,mul(c,.93),c,leafage(2,wd,.03+hh*.04),.3,0,th*.2,.2,0,null,.25,1)};
  const th=clamp(hh*1.1,.4,.9),g=T()*TAU,o=q(.6,1);tf(.1*T(),x,z,th,(1.3+th*.6)*q(.8,1.2),q(.98,1.08));tf(.1+.1*T(),x+Math.cos(g)*o,z+Math.sin(g)*o,th*.9,(1.1+th*.6)*q(.8,1.2),q(1,1.12))}
 for(let i=0;i<B.shoots;i++){const sx=x+qd(-1,1),sz=z+qd(-1,1),sy=hAt(sx,sz)-.03,sh=hh*qd(.65,1.1),sa=D()*TAU,nl=LV?2:B.leaf;
  for(let k=0;k<nl;k++){const a=sa+k*2.4+q(-.3,.3),l=sh*q(.75,1.08),ln=l*B.lean*q(.35,1),fx=cx*ln+Math.cos(a)*l*B.fan*.5,fz=cz*ln+Math.sin(a)*l*B.fan*.5,hy=Math.sqrt(Math.max(.1,1-Math.min(.85,(fx*fx+fz*fz)/(l*l))));
   const t=[sx+fx,sy+l*hy*(B.tall?.9:1),sz+fz],m=[sx+fx*(B.tall?.2:.3),sy+l*hy*(B.tall?.66:.6),sz+fz*(B.tall?.2:.3)],c=L(vary(col,.3),up,y+l*.6,q(.82,1.2));
   Z(LV?FINE:.02+.6*((i*.618+k*.37)%1),[sx,sy,sz],m,t,(B.w+hh*.014)*(LV?.7:1.2),c,light(light(c)),LV?0:1,.15,0,l*.42,.45,0,null,.9,1.5);
   if(LV&&B.tip&&k===0){const tc=L(B.tip,up,t[1],1),p=along([sx,sy,sz],m,t,.82);Z(FINE,t,at(t,p,.5),p,B.w*.9,tc,light(tc),0,.4,l*.42,l*.36,.3)}
   if(LV&&B.tall&&k===0){const e=[t[0]+cx*l*.2,t[1]-l*.02,t[2]+cz*l*.2];Z(FINE,along([sx,sy,sz],m,t,.9),t,e,B.w*.9,c,light(c),0,.2,l*.38,l*.5,.45)}}}}
/* A MUSHROOM CORAL: an oval lying loose on the sand, domed, with a slit for a mouth and fine plates that run out from it */
function mushroom(x,y,z,hh,col,n,B){const a=D()*TAU,r=hh*qd(.8,1.1),ca=Math.cos(a),sa=Math.sin(a),e=1.3,at0=(g,s)=>{const u=Math.cos(g)*s*e,v=Math.sin(g)*s;return[x+(ca*u-sa*v)*r,y+hh*(.12+.5*(1-s*s)),z+(sa*u+ca*v)*r]};
 if(!LV){const dk=L(dark(col,.75),[0,.6,0],y,.85);zdisc(.08,[x,y+hh*.1,z],r*1.22,dk,null,[0,1,0]);const m=7;for(let i=0;i<m;i++){const g=i/m*TAU,c=L(vary(col,.16),norm([Math.cos(g+a)*.5,.8,Math.sin(g+a)*.5]),y,q(.92,1.1));Z(.12+.07*i,at0(g,1),at0(g,.6),at0(g,.05),r*1.05,c,light(c),0,.2,0,0,0,0,norm([Math.cos(g+a)*.4,1,Math.sin(g+a)*.4]),.3)}return}
 for(let i=0;i<20;i++){const g=i/20*TAU,c=L(i%2?dark(col,.55):pale(col,.4),[0,.9,0],y+hh,1),o=(p)=>[p[0],p[1]+.012,p[2]];Z(FINE,o(at0(g,1)),o(at0(g,.6)),o(at0(g,.2)),r*.06,c,light(c),0,.2)}
 const mc=L(dark(col,.35),UPN,y+hh,.9);Z(FINE,[x-ca*r*.35,y+hh*.65,z-sa*r*.35],[x,y+hh*.66,z],[x+ca*r*.35,y+hh*.65,z+sa*r*.35],r*.1,mc,mc,2,.1)}
/* A CORALLINE CRUST: a knobbed pink skin over the rock, in plates with pale edges */
function crust(x,y,z,hh,col,n,B,hAt){const a0=D()*TAU;for(let k=0;k<4;k++){const a=a0+k*2.4,o=k?qd(.22,.55):0,px=x+Math.cos(a)*o,pz=z+Math.sin(a)*o,p=[px,hAt(px,pz)+hh*.4+k*.012,pz],r=qd(.17,.34);
  if(!LV){const e=L(dark(col,.82),n,y,.9);zdisc(.1+.1*k,[p[0],p[1]-.02,p[2]],r*1.05,e,null,n);
   for(let j=0;j<3;j++){const g=a+j*1.1,ca=Math.cos(g),sa=Math.sin(g),c=L(vary(col,.22),n,y,q(.88,1.1)),s=r*q(.9,1.1),o=(j-1)*r*.3;Z(.12+.1*k+.02*j,[p[0]-ca*s-sa*o,p[1]+j*.006,p[2]-sa*s+ca*o],[p[0]-sa*o*1.4,p[1]+.02+j*.006,p[2]+ca*o*1.4],[p[0]+ca*s-sa*o,p[1]+j*.006,p[2]+sa*s+ca*o],r*.85,c,light(c),0,.3,0,0,0,0,n)}}
  else for(let i=0;i<7;i++){const g=i*2.4,s=Math.sqrt((i+.5)/7)*r*.9,c=L(pale(col,i%2?.35:.1),[Math.cos(g)*.3,.9,Math.sin(g)*.3],y,q(.95,1.1));zdab(FINE,[p[0]+Math.cos(g)*s,p[1]+.02,p[2]+Math.sin(g)*s],q(.025,.045),c,light(c),{flat:.7})}}}
/* A GIANT CLAM: two fluted shells that gape upward, and between them the bright lips, which wave along the edge of the shell */
function clam(x,y,z,hh,col,n,B){const a=D()*TAU,ca=Math.cos(a),sa=Math.sin(a),l=hh*1.25,sh=[.62,.58,.48],P=(u,v,k)=>[x+ca*u*l-sa*v*l,y+hh*k,z+sa*u*l+ca*v*l],wav=u=>Math.sin(u*7.5+1)*.13;
 const m=5;for(let s=-1;s<2;s+=2)for(let i=0;i<m;i++){const u=((i+.5)/m*2-1)*.86,top=(1-.42*u*u),N=norm([-sa*s,.35,ca*s]);
  if(!LV){const c=L(vary(sh,.14),N,y+hh*.4,q(.85,1.05));Z(.1+.05*i,P(u*1.08,s*.46,top),P(u,s*.5,top*.5),P(u*.6,s*.16,-.1),l*.5,c,light(c),0,.1,0,0,0,0,null,.3)}
  else{const c=L(dark(sh,.6),N,y+hh*.4,.8);Z(FINE,P(u*1.08+.18,s*.5,top*.96),P(u+.16,s*.53,top*.5),P(u*.6+.1,s*.2,0),l*.05,c,c,0,.3)}}
 for(let s=-1;s<2;s+=2)for(let i=0;i<(LV?9:4);i++){const k=LV?9:4,u0=(i/k*2-1)*.88,u1=((i+1.1)/k*2-1)*.88,um=(u0+u1)/2,tp=u=>1.04-.4*u*u,v=u=>s*(.27+wav(u)*s);
  if(!LV){const c=L(vary(col,.2),[0,.95,0],y+hh,q(.95,1.12));Z(.3+.06*i,P(u0,v(u0),tp(u0)),P(um,v(um),tp(um)+.06),P(u1,v(u1),tp(u1)),l*.4,c,light(c),0,.1,0,0,.2,.1)}
  else{const c=L(i%2?pale(col,.45):mix3(col,[.2,.75,.5],.5),[0,.95,0],y+hh,1.1);Z(FINE,P(u0,v(u0)+s*.17,tp(u0)+.05),P(um,v(um)+s*.2,tp(um)+.12),P(u1,v(u1)+s*.17,tp(u1)+.05),l*.07,c,light(c),0,.1,0,0,.2,.1);const e=L([.04,.1,.2],UPN,y+hh,1);zdab(FINE,P(um,v(um)+s*.06,tp(um)+.13),l*.028,e,e)}}
 if(LV){const c=L(dark(col,.3),UPN,y+hh,.8);Z(FINE,P(-.6,0,.98),P(0,0,1.1),P(.6,0,.98),l*.09,c,c,2,.1)}}
/* A FEATHER STAR: many arms, up and out from one small middle and curled in at their ends, each fringed like a feather */
function feathers(x,y,z,hh,col,n,B){const na=13,a0=D()*TAU,c0=[x,y+hh*.2,z];
 for(let i=0;i<na;i++){const a=a0+i*2.4,u=Math.sqrt((i+.8)/na),l=hh*qd(.85,1.1),ca=Math.cos(a),sa=Math.sin(a),e=[x+ca*l*u*.62,c0[1]+l*(1-.35*u),z+sa*l*u*.62],m=[x+ca*l*u*.72,c0[1]+l*(.55-.2*u),z+sa*l*u*.72],al=i%3?col:mix3(col,[.2,.3,.06],.45);
  if(!LV){const c=L(vary(al,.14),norm([ca*u*.6,.7,sa*u*.6]),m[1],q(.88,1.12));Z(.05+.045*i,c0,m,e,hh*.12,c,light(c),2,.5,0,hh*.07,.4,.1,null,.6)}
  else{const c=L(pale(al,.15),norm([ca*u*.5,.8,sa*u*.5]),m[1],1.05),g=[-sa,0,ca];for(let k=0;k<8;k++){const t=.2+.1*k,p=along(c0,m,e,t),s=k%2?1:-1,q2=[p[0]+g[0]*s*hh*.075,p[1]+hh*.05,p[2]+g[2]*s*hh*.075],sw=hh*.07*t;Z(FINE,p,at(p,q2,.5),q2,hh*.02,c,light(c),1,.2,sw,sw,.4,.1)}
   const cu=L(al,[0,.8,0],e[1],1.05);Z(FINE,e,[e[0]-ca*hh*.07,e[1]+hh*.03,e[2]-sa*hh*.07],[e[0]-ca*hh*.1,e[1]-hh*.05,e[2]-sa*hh*.1],hh*.035,cu,light(cu),1,.2,hh*.07,hh*.07,.4,.1)}}}
/* A SEA STAR: five arms that lie on the ground as it goes, one or two of them bent; w: how broad an arm (of its length), web: short arms joined by a web; skin: 1 fine points, 2 a net of
   pale spines */
function star(x,y,z,hh,col,n,B,hAt){const r=hh*B.r,a0=D()*TAU,t=hh*.22,c=[x,hAt(x,z)+t,z],w=r*B.w*.62;
 if(!LV&&B.web){const cc=L(col,n,y,1);zdisc(.08,[c[0],c[1]+.008,c[2]],r*.52,cc,null,n)}
 for(let i=0;i<5;i++){const a=a0+i*TAU/5+qd(-.1,.1),bd=qd(-.35,.35),f=(k,g)=>{const px=x+Math.cos(a+g)*r*k,pz=z+Math.sin(a+g)*r*k;return[px,hAt(px,pz)+t*(1-.45*k),pz]},e=f(1,bd),m=f(.52,bd*.3);
  if(!LV){const cc=L(vary(col,.12),norm([n[0]+Math.cos(a)*.25,1,n[2]+Math.sin(a)*.25]),y,q(.92,1.08));if(B.web)Z(.1+.04*i,c,m,e,w*1.1,cc,light(cc),1,.05,0,0,0,0,n,.5);else Z(.1+.04*i,e,m,c,w,cc,light(cc),0,.05,0,0,0,0,null,.8)}
  else{const lc=L(pale(col,.25),[SUNH[0]*.5,.8,SUNH[2]*.5],y,1.05);if(!B.web)Z(FINE,[e[0],e[1]+w*.25,e[2]],[m[0],m[1]+w*.4,m[2]],[c[0],c[1]+w*.4,c[2]],w*.25,lc,light(lc),0,.5);
   if(B.skin)for(let k=0;k<(B.skin>1?8:5);k++){const g=.15+.85*(k/(B.skin>1?8:5)),p=f(g,bd*g*.9+(k%2?.16:-.16)*(1.2-g)),pc=L(B.skin>1?[.92,.88,.8]:pale(col,.4),UPN,y,1.04);zdab(FINE,[p[0],p[1]+w*.28,p[2]],w*.11,pc,light(pc),{grow:0})}}}}
/* A COLONY OF POLYPS: a patch of small open flowers side by side (strawberry anemones with white-knobbed arms, yellow cluster anemones on short stalks) */
function polyps(x,y,z,hh,col,n,B,hAt){const N=B.n;for(let i=0;i<N;i++){const a=i*2.4+qd(-.4,.4),s=Math.sqrt((i+.5)/N)*.95*qd(.75,1.1),px=x+Math.cos(a)*s,pz=z+Math.sin(a)*s,p=[px,hAt(px,pz)+hh*(B.stalk?qd(.7,1.1):.5),pz],r=B.r*qd(1,1.7);
  if(!LV){const c=L(vary(col,.24),n,y,q(.88,1.12));zdab(.08+.045*i,p,r*1.5,c,light(c),{flat:.62,gl:.15,grow:1.2});if(i<5){const u=L(dark(col,.72),n,y,.85);Z(.05+.1*i,[p[0]-.3,p[1]-hh*.4,p[2]-.15],[p[0],p[1]-hh*.35,p[2]],[p[0]+.3,p[1]-hh*.4,p[2]+.15],.42,u,light(u),0,.5,0,0,0,0,n)}}
  else{const c=L(pale(col,.1),[0,.9,0],y,1.02),tc=L(B.tip||light(col),[0,.9,0],y,1.08),a1=T()*TAU;if(B.stalk){const sc=L(dark(col,.8),[0,.4,0],y,.9);Z(FINE,[px,p[1],pz],[px,p[1]-hh*.35,pz],[px,p[1]-hh*.8,pz],r*.7,sc,sc,0,.1)}
   for(let k=0;k<B.tent;k++){const g=a1+k/B.tent*TAU,e=[p[0]+Math.cos(g)*r*1.5,p[1]+r*.75,p[2]+Math.sin(g)*r*1.5];Z(FINE,[p[0]+Math.cos(g)*r*.5,p[1]+r*.2,p[2]+Math.sin(g)*r*.5],at(p,e,.7),e,r*.34,c,light(c),B.stalk?1:0,.1,0,.004,.4,.1);if(B.tip&&k%2)zdab(FINE,e,r*.24,tc,tc,{grow:0})}}}}
/* CORALLINE ALGA: a tuft of small stiff fans, made of joints with white between them */
function joints(x,y,z,hh,col,n,B,hAt){const N=15;for(let i=0;i<N;i++){const a=i*2.4+qd(-.3,.3),s=Math.sqrt((i+.3)/N)*.46,px=x+Math.cos(a)*s,pz=z+Math.sin(a)*s,b=[px,hAt(px,pz)-.02,pz],h=hh*qd(.8,1.25),t=[px+Math.cos(a)*h*.5,b[1]+h,pz+Math.sin(a)*h*.5],m=[px+Math.cos(a)*h*.15,b[1]+h*.55,pz+Math.sin(a)*h*.15];
  if(!LV){const c=L(vary(col,.2),norm([Math.cos(a)*.4,.8,Math.sin(a)*.4]),y,q(.82,1.12));Z(.06+.04*i,t,m,b,h*.75,c,light(c),0,.45,0,hh*.06,.2,0,null,.6)}
  else for(let k=0;k<3;k++){const g=a+(k-1)*.9,e=[m[0]+Math.cos(g)*h*.4,m[1]+h*.55,m[2]+Math.sin(g)*h*.4],c=L(vary(light(col),.2),[0,.8,0],y,q(.95,1.1)),wc=L([.94,.9,.9],[0,.9,0],y,1.05);Z(FINE,e,at(m,e,.5),m,hh*.09,c,light(c),0,.05,0,hh*.06,.2);zdab(FINE,e,hh*.05,wc,wc,{sw:hh*.06,grow:0});zdab(FINE,at(m,e,.5),hh*.03,wc,wc,{sw:hh*.03,grow:0})}}}
/* AN URCHIN: a dark ball and its spines, sp long (of the ball) */
function urchin(x,y,z,hh,col,n,B){const r=hh/(1+B.sp*.75)*.62,c=[x,y+r*.9,z],N=LV?B.n:B.thin?13:12;
 if(!LV){const dk=L(dark(col,.5),[0,.5,0],c[1],.85);zdab(.05,c,r*1.05,dk,light(dk),{gl:0})}
 for(let i=0;i<N;i++){const u=1-(i+.5)/N*1.3,s=Math.sqrt(Math.max(0,1-u*u)),a=i*2.4+(LV?1.2:0)+q(-.15,.15),v=norm([Math.cos(a)*s,u+.08,Math.sin(a)*s]),l=r*(1+B.sp*1.5*q(.85,1.12)),e=pt(c,v,l),p=pt(c,v,r*.7),cc=L(vary(i%4?col:pale(col,.2),.2),norm([v[0]*.7,v[1]*.7+.3,v[2]*.7]),e[1],q(.85,1.2));
  Z(LV?FINE:LEAF-.04*i,p,at(p,e,.5),e,r*(B.thin?.12:.2)*(LV?.6:1.15),cc,light(cc),1,.02,0,0,0,0,null,.5)}}
