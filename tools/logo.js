/* Paints the logo and the favicon: node tools/logo.js   (writes logo.svg and favicon.svg into the repo root)

   The mark is the double helix, written rather than drawn: two gestures of a bristle brush in thick paint, gold and
   green, that wind round each other. Each is broad where its strand comes forward and goes down to a hair where it
   passes behind, lands with a press and runs dry at its end, where a few drops fly off. There are no rungs.
   The favicon is the same helix in bolder strokes on a disc of deep water, so that it also reads on a light tab bar
   and at 16 pixels.

   Everything comes from seeded generators, so the same numbers give the same picture. To change the mark, change the
   numbers in LOGO and FAVICON and run this again; the two .svg files are never edited by hand. */
'use strict';
const fs=require('fs'),path=require('path');
const TAU=Math.PI*2,PI=Math.PI;
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const hexRgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>{const A=hexRgb(a),B=hexRgb(b);t=clamp(t,0,1);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const n1=v=>String(+v.toFixed(1));
/* smooth noise along a stroke: x from 0 to 1, n waves */
function noise(R,n){const v=Array.from({length:n+2},()=>R());return x=>{x=clamp(x,0,.9999)*n;const i=Math.floor(x),t=x-i;return v[i]+(v[i+1]-v[i])*t*t*(3-2*t)}}
/* a curve through points: the corners are rounded off between the middles of the legs */
function curve(p){
  let d='M'+n1(p[0][0])+' '+n1(p[0][1]);if(p.length<3)return d+'L'+n1(p[1][0])+' '+n1(p[1][1]);
  for(let i=1;i<p.length-1;i++)d+=(i>1?'T':'Q'+n1(p[1][0])+' '+n1(p[1][1])+' ')+n1((p[i][0]+p[i+1][0])/2)+' '+n1((p[i][1]+p[i+1][1])/2);
  return d+'T'+n1(p[p.length-1][0])+' '+n1(p[p.length-1][1])}
const INK='#02070b',WHITE='#ffffff';
const pal=c=>[mix(c,WHITE,.5),mix(c,WHITE,.25),c,mix(c,INK,.17),mix(c,INK,.34)];   /* five tones of a colour, light to deep */
const GOLD=['#fff3d0','#ffe29e','#ffd27a','#f6b656','#e0913f'];                    /* the middle one is the interface's accent */
const GREEN=pal('#58c2a4');
const quad=(a,c,b)=>t=>[(1-t)*(1-t)*a[0]+2*t*(1-t)*c[0]+t*t*b[0],(1-t)*(1-t)*a[1]+2*t*(1-t)*c[1]+t*t*b[1]];

/* One gesture of the brush along o.path(t), from landing to lifting. w(t): its width, which may go from broad to a
   hair; z(t): depth, below 0 it passes behind and is returned as the back layer; n bristles; pal: five tones; dry: the
   last part in which the paint gives out; splay: how far the bristles fan out there; lift: how much the paint breaks
   where it passes behind; cap: how late the outer bristles land; tail: how unevenly it ends; body: opacity of the paint
   under the bristles. Returns {back, front}. */
function sweep(R,o){
  const st=o.steps||90,W=o.w,Z=o.z||(()=>1),dry=o.dry==null?.25:o.dry,rough=o.rough==null?1:o.rough,lift=o.lift==null?.7:o.lift,splay=o.splay||0,cap=o.cap==null?.02:o.cap,tail=o.tail==null?.18:o.tail,bo=o.body==null?.82:o.body;
  let wmax=0;for(let i=0;i<=60;i++)wmax=Math.max(wmax,W(i/60));
  const P=t=>{const p=o.path(t),a=o.path(Math.max(0,t-.003)),b=o.path(Math.min(1,t+.003));let nx=-(b[1]-a[1]),ny=b[0]-a[0];const l=Math.hypot(nx,ny)||1;return[p[0],p[1],nx/l,ny/l]};
  const at=(t,off)=>{const q=P(t);return[q[0]+q[2]*off,q[1]+q[3]*off]},B=['',''],H=['',''];
  {const tb=1-dry*.85;let seg=[],lay=0;
    const fl=()=>{if(seg.length>1)B[lay]+='<path fill="'+o.pal[3]+'" opacity="'+bo+'" d="'+curve(seg.map(q=>q[0]).concat(seg.map(q=>q[1]).reverse()))+'Z"/>';seg=[]};
    for(let i=0;i<=st;i++){const t=.012+i/st*(tb-.012),zz=Z(t),h=W(t)*.38*(1-smooth(tb-.14,tb,t))*smooth(.012,.05,t)*(1-.6*lift*smooth(.35,1,-zz)),l=zz<0?0:1,pr=[at(t,h),at(t,-h)];
      if(seg.length&&l!==lay){seg.push(pr);fl()}
      if(!seg.length)lay=l;seg.push(pr)}
    fl()}
  for(let i=0;i<o.n;i++){
    const u=(i+.2+.6*R())/o.n-.5,edge=Math.abs(u)*2,ink=noise(R,o.gaps||Math.round(st/5)),wander=noise(R,6);
    const t0=R()*.01+edge*edge*cap,t1=1-R()*R()*tail-edge*.02;
    const col=mix(o.pal[Math.min(4,Math.floor((.5-u)*2.4+R()*2.8))],o.pal[2],R()*.2),bw=wmax/o.n*(1.2+R()*1.4);
    let run=[],lay=0;const fl=()=>{if(run.length>1)H[lay]+='<path stroke="'+col+'" stroke-width="'+n1(bw)+'" d="'+curve(run)+'"/>';run=[]};
    for(let k=0;k<=st;k++){const t=k/st;if(t<t0||t>t1){fl();continue}
      const zz=Z(t),thr=(.07+.1*edge)*rough+smooth(1-dry,1,t)*(.45+.45*edge)+lift*smooth(.25,1,-zz)*(.1+.5*edge);
      if(ink(t)<thr){fl();continue}
      const l=zz<0?0:1,p=at(t,u*W(t)*(1+splay*smooth(1-dry*1.5,1,t))+(wander(t)-.5)*wmax*.12);
      if(run.length&&l!==lay){run.push(p);fl()}
      if(!run.length)lay=l;run.push(p)}
    fl()}
  const g=i=>B[i]+'<g fill="none" stroke-linecap="round" stroke-linejoin="round">'+H[i]+'</g>';
  return{back:g(0),front:g(1)}}
/* what flies off the brush as it lifts */
function drops(R,x,y,dx,dy,n,len,cols){let s='';const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
  for(let i=0;i<n;i++){const d=len*(.1+R()),j=(R()-.5)*len*.7*(.3+d/len);s+='<circle cx="'+n1(x+dx*d-dy*j)+'" cy="'+n1(y+dy*d+dx*j)+'" r="'+n1(.8+R()*R()*2.8)+'" fill="'+cols[Math.floor(R()*cols.length)]+'"/>'}return s}
/* paint, not vector: the edges of every mark pushed about a little */
const PAINT='<filter id="p" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".11" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="2.6" xChannelSelector="R" yChannelSelector="G"/></filter>';
/* A double helix along axis(t): amp(t) is how far the strands swing out, ph0 where in the turn it begins (-90 degrees:
   the strands furthest apart). pt(s,t) is a point of strand s (0 or 1), z(s,t) its depth, 1 in front and -1 behind. */
function hx(axis,amp,turns,ph0){
  const ax=t=>{const p=axis(t),a=axis(t-.003),b=axis(t+.003);let nx=-(b[1]-a[1]),ny=b[0]-a[0];const l=Math.hypot(nx,ny)||1;return[p[0],p[1],nx/l,ny/l]};
  const phi=t=>ph0+turns*TAU*t;
  return{pt:(s,t)=>{const q=ax(t),d=amp(t)*Math.sin(phi(t)+s*PI);return[q[0]+q[2]*d,q[1]+q[3]*d]},z:(s,t)=>Math.cos(phi(t)+s*PI)}}
/* how broad a strand is at depth z: all of its width in front, `min` of it behind */
const thick=(z,min,pw)=>min+(1-min)*Math.pow((1+z)/2,pw||1.4);
const glow=(id,stops)=>'<radialGradient id="'+id+'">'+stops.map(s=>'<stop offset="'+s[0]+'" stop-color="'+s[1]+'" stop-opacity="'+s[2]+'"/>').join('')+'</radialGradient>';
const head=(vb,defs)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+vb+' '+vb+'" role="img" aria-label="First Life"><title>First Life</title><defs>'+defs+'</defs>';

/* the logo, for a dark ground: one and a half turns from the lower left to the upper right, widest in the middle, on a
   faint glow of deep water. The gold strand is in front at both ends, the green one in the middle. */
function LOGO(){
  const R=rng(41),H=hx(quad([62,216],[122,126],[194,42]),t=>50*Math.pow(.4+.6*Math.sin(PI*clamp(t,0,1)),.9),1.5,-PI/2);
  const env=t=>(1+.3*Math.exp(-t*t/.004))*(1-.3*smooth(.6,1,t));   /* the press at landing, and less paint toward the end */
  const S=(s,p,seed)=>sweep(rng(seed),{path:t=>H.pt(s,t),z:t=>H.z(s,t),w:t=>28*env(t)*thick(H.z(s,t),.12),n:18,pal:p,dry:.24,splay:.6,steps:100,lift:.8});
  const A=S(0,GOLD,411),B=S(1,GREEN,412),e=H.pt(0,1),e0=H.pt(0,.96);
  return head(256,PAINT+glow('g',[[0,'#1f6c80',.3],[1,'#1f6c80',0]]))+'<circle cx="128" cy="128" r="124" fill="url(#g)"/><g filter="url(#p)">'
    +A.back+B.back+B.front+A.front+drops(R,e[0],e[1],e[0]-e0[0],e[1]-e0[1],7,26,[GOLD[1],GOLD[2]])+'</g></svg>\n'}

/* the favicon: the same helix at a quarter of the size on a disc of deep water, in bolder strokes that stay broad
   enough behind to show at 16 pixels. No drops and no roughened edges: nothing of them is left at that size. */
function FAVICON(){
  const k=.25,q=p=>[32+(p[0]-128)*k,32.5+(p[1]-128)*k];
  const H=hx(quad(q([62,216]),q([122,126]),q([194,42])),t=>k*52*Math.pow(.4+.6*Math.sin(PI*clamp(t,0,1)),.9),1.5,-PI/2);
  const S=(s,p,seed)=>sweep(rng(seed),{path:t=>H.pt(s,t),z:t=>H.z(s,t),w:t=>10.6*(1-.2*smooth(.6,1,t))*thick(H.z(s,t),.24,1.3),n:8,pal:p,dry:.14,splay:.3,steps:60,lift:.3,rough:.5,tail:.08,body:.9});
  const A=S(0,GOLD,421),B=S(1,GREEN,422);
  return head(64,'<radialGradient id="w" cx=".42" cy=".36" r=".7"><stop offset="0" stop-color="#17566a"/><stop offset="1" stop-color="#04161d"/></radialGradient>')
    +'<circle cx="32" cy="32" r="31" fill="url(#w)"/>'+A.back+B.back+B.front+A.front+'</svg>\n'}

const root=path.join(__dirname,'..');
for(const[name,svg]of[['logo.svg',LOGO()],['favicon.svg',FAVICON()]]){fs.writeFileSync(path.join(root,name),svg);console.log(name,svg.length,'bytes')}
