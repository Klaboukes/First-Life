/* Paints the logo and the favicon: node tools/logo.js   (writes logo.svg and favicon.svg into the repo root)

   The mark is a young plant, written rather than drawn: three gestures of a bristle brush in thick paint, a golden stem and
   two leaves, each leaf one broad pull of the brush. It is the plant of the Begin button (SIGN.sprout in hand/brushed.js),
   with its leaves painted full. The favicon is the same plant in bolder strokes on a disc of deep water, so that it also
   reads on a light tab bar and at 16 pixels.

   Everything comes from seeded generators, so the same numbers give the same picture. To change the mark, change the
   numbers in PLANT, LOGO and FAVICON and run this again; the two .svg files are never edited by hand. */
'use strict';
const fs=require('fs'),path=require('path');
const PI=Math.PI;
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
const GREEN=pal('#58c2a4'),LEAF=pal('#86bd5a');
const bez=(a,b,c,d)=>t=>{const u=1-t;return[0,1].map(i=>u*u*u*a[i]+3*u*u*t*b[i]+3*u*t*t*c[i]+t*t*t*d[i])};

/* One gesture of the brush along o.path(t), from landing to lifting. w(t): its width, which may go from broad to a
   hair; z(t): depth, below 0 it passes behind and is returned as the back layer (the plant has none); n bristles; pal: five tones; dry: the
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
/* paint, not vector: the edges of every mark pushed about a little */
const PAINT='<filter id="p" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".11" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="2.6" xChannelSelector="R" yChannelSelector="G"/></filter>';
const glow=(id,stops)=>'<radialGradient id="'+id+'">'+stops.map(s=>'<stop offset="'+s[0]+'" stop-color="'+s[1]+'" stop-opacity="'+s[2]+'"/>').join('')+'</radialGradient>';
const head=(vb,defs)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+vb+' '+vb+'" role="img" aria-label="First Life"><title>First Life</title><defs>'+defs+'</defs>';

/* the plant, in a square of 48: each gesture a path, its breadth, its colours, and whether it is a leaf */
const PLANT=[[bez([24,45],[23,37],[25,30],[24,22]),4.6,GOLD],[bez([24,34],[21,26],[13,20],[5,14]),14,GREEN,true],[bez([24,27],[27,19],[34,11],[44,6]),14.5,LEAF,true]];
const press=t=>(1+.2*Math.exp(-t*t/.006))*(1-.25*smooth(.6,1,t)),leaf=t=>Math.pow(Math.sin(PI*Math.min(1,.04+.96*Math.pow(t,.82))),.75);   /* how broad a stroke is along its way: a line, and a leaf */
/* it k times as large, its middle at (x,y); small: for the size of a favicon, with fewer and fatter bristles */
function plant(k,x,y,seed,small){let s='';
  PLANT.forEach(([p,w,c,lf],i)=>{const W=w*k*(small?lf?1.02:1.3:1),o={path:t=>{const q=p(t);return[x+(q[0]-24.5)*k,y+(q[1]-25.5)*k]},w:t=>W*(lf?leaf:press)(t),n:small?lf?9:7:lf?20:15,pal:c,dry:lf?.16:.2,splay:lf?0:.25,
    steps:small?50:90,rough:small?.45:lf?.7:1,tail:small?.05:.1,body:lf?.9:.85,cap:.015};
    s+=sweep(rng(seed+i*7),o).front});
  return s}
/* the logo, for a dark ground: on a faint glow of deep water */
const LOGO=()=>head(256,PAINT+glow('g',[[0,'#1f6c80',.3],[1,'#1f6c80',0]]))+'<circle cx="128" cy="128" r="124" fill="url(#g)"/><g filter="url(#p)">'+plant(4.95,128,128,580)+'</g></svg>\n';
/* the favicon: no roughened edges, nothing of them is left at that size */
const FAVICON=()=>head(64,'<radialGradient id="w" cx=".42" cy=".36" r=".7"><stop offset="0" stop-color="#17566a"/><stop offset="1" stop-color="#04161d"/></radialGradient>')
  +'<circle cx="32" cy="32" r="31" fill="url(#w)"/>'+plant(1.03,32,32,780,true)+'</svg>\n';

const root=path.join(__dirname,'..');
for(const[name,svg]of[['logo.svg',LOGO()],['favicon.svg',FAVICON()]]){fs.writeFileSync(path.join(root,name),svg);console.log(name,svg.length,'bytes')}
