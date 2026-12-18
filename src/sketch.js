// A kind's portrait for its label (ui.js): a handful of strokes on the page, drawn from the kind's own build and pigments (nature.js, and the frame its painter has
// where the build is there: a wader's legs and neck, a duck's body, a whale's depth). It is a sketch beside the picture and not the picture: no light falls on it, it
// stands still, and every kind fills its frame whatever its size. A stroke is what the brush has, from a through m to b, of one width and one colour; a body may be one filled shape. Nothing here
// touches the world; the same kind gives the same strokes every time (its name is the seed).
import {beastFrame} from './animals/beasts.js';
import {wadeFrame} from './animals/waders.js';
import {swimFrame} from './animals/swimmers.js';
import {glideFrame} from './animals/gliders.js';
import {whaleFrame,isWhale} from './animals/whales.js';

export const css=c=>`rgb(${c.map(v=>Math.round(255*Math.pow(Math.min(1,Math.max(0,v)),1/2.2))).join()})`;
const first=c=>Array.isArray(c)&&Array.isArray(c[0])?c[0]:c,mul=(c,k)=>c.map(v=>v*k),col=(v,alt)=>Array.isArray(v)&&v.length===3&&typeof v[0]==='number'?v:alt,f=v=>Math.round(v*10)/10;
const clamp=(x,a,b)=>x<a?a:x>b?b:x;
/* THE TWO COLOURS OF A KIND, as its dabs in the list have them: an animal's coat and its other colour, a plant's leaf and bloom this season */
export function pair(W,e){const d=e.defs[0],now=o=>!o||Array.isArray(o)?o:o[W.season]||o.all||o.summer;let a,b;
 if(e.kind==='beast'){a=d.coat||d.col;b=d.coat2||d.col2||d.under||d.belly}
 else if(e.kind==='plant'){const fl=W.flora.find(fl=>fl.def===d);a=first(fl&&fl.leaf)||d.trunk;b=first(fl&&fl.bloom)||a}
 else{a=first(now(d.col))||W.ground.grassA;b=d.kind==='flower'||d.kind==='cushion'?W.ground.grassA:a}
 a=col(a,[.4,.35,.3]);b=col(b,a);return[a,b]}

let O='',R=Math.random;
const rng=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);h^=h>>>16;return(h>>>0)/4294967296}};
const S=(a,m,b,w,c,o=1)=>{O+=`<path d="M${f(a[0])} ${f(a[1])}Q${f(m[0])} ${f(m[1])} ${f(b[0])} ${f(b[1])}" stroke="${css(c)}" stroke-width="${f(Math.max(1.2,w))}"${o<1?` opacity="${o}"`:''}/>`};
const F=(ps,c,w)=>{O+=`<path d="M${ps.map(p=>f(p[0])+' '+f(p[1])).join('L')}Z" fill="${css(c)}" stroke="${css(c)}" stroke-width="${f(w)}"/>`};
const Ln=(a,b,w,c,o)=>S(a,[(a[0]+b[0])/2,(a[1]+b[1])/2],b,w,c,o),Dot=(p,w,c,o)=>Ln(p,[p[0]+.2,p[1]],w,c,o);
/* the frame is 160 by 84; what stands, stands on GY */
const GY=74,DARK=[.05,.045,.04],BONE=[.5,.44,.34],WATER=[.3,.42,.5],SOIL=[.2,.25,.28],GOLD=[.9,.62,.08];
const ground=()=>S([22,GY+3],[80,GY+5],[138,GY+2],2.2,SOIL,.45);

/* ON FOUR LEGS, from the side, by the frame beasts.js has for its genus: the line of its back and of its belly, where the neck leaves the body and how it is carried, the head,
   where the feet stand, the tail. Along the body (forward) and up, in shoulder heights */
function quad(d,a,b){const B=beastFrame(d),Lq=d.len,nk=d.neck*B.nl,hl=d.head*(B.hs||1),hx=B.nbf*Lq+nk*Math.cos(B.up),hy=B.nbu+nk*Math.sin(B.up),mx=hx+hl*Math.cos(B.face),my=hy+hl*Math.sin(B.face),
  crown=d.antler||typeof d.horn==='number',front=Math.max(mx,hx,.47*Lq)+.06,back=.5*Lq+.16,high=Math.max(B.top(.2),B.top(-.4),hy+(crown?.48:.16)),
  u=Math.min(56,68/high,124/(front+back)),X=80+(front-back)/2*u,P=(x,y)=>[X-x*u,GY-y*u],dk=mul(a,.6),lc=col(d.legc,mul(a,.8)),lw=Math.max(2.2,(B.arm+B.can)*.5*u),
  deep=B.top(0)-B.bot(0),cr=B.top(-.4),fx=B.hf[1],bx=B.hf[0],hd=B.hdd*hl,tx=-.49*Lq,ty=B.top(-.47)-.06;
 const fore=(o,c)=>S(P(.27*Lq+o,B.bot(.27)+.12),P(.31*Lq+o,B.bot(.27)*.5),P(fx+o,0),lw,c);
 const hind=(o,c)=>{if(B.th){S(P(B.hipf*Lq+o,cr-B.hipd),P(B.hipf*Lq+B.th*.9+o,.14),P(bx-B.hft*.7+o,.05),lw*1.6,c);Ln(P(bx-B.hft*.7+o,.04),P(bx+o,.03),lw,c)}
  else S(P(-.33*Lq+o,B.bot(-.33)+.12),P(-.47*Lq+o,B.bot(-.33)*.55),P(bx+o,0),lw,c)};
 ground();fore(-.07,dk);hind(-.07,dk);
 const t=B.tail,tc=col(d.mane,dk);
 if(t==='long'||t==='ape')S(P(tx,ty),P(tx-.3,ty-.3),P(tx-.5,ty-.08),2.8,a);
 else if(t==='brush'||t==='bush')S(P(tx,ty),P(tx-.22,ty-.12),P(tx-(t==='bush'?.2:.34),ty-(t==='bush'?.28:.4)),lw*1.7,a);
 else if(t==='hair')S(P(tx,ty),P(tx-.14,ty-.1),P(tx-.1,ty-.62),3.4,tc);
 else if(t==='tuft'||t==='switch'||t==='thin'){S(P(tx,ty),P(tx-.09,ty-.2),P(tx-.05,ty-.5),1.6,dk);if(t!=='thin')Dot(P(tx-.05,ty-.52),3.6,dk)}
 else if(t!=='none')Ln(P(tx+.02,ty),P(tx-.06,ty+(t==='flag'?-.08:.03)),3,t==='scut'?b:dk);
 const qs=[-.47,-.4,-.3,-.2,-.1,0,.1,.2,.3,.38,.44],e=q=>q<-.45||q>.42?.22*(B.top(q)-B.bot(q)):0;
 F([...qs.map(q=>P(q*Lq,B.top(q)-e(q))),...qs.slice().reverse().map(q=>P(q*Lq,B.bot(q)+e(q)))],a,u*.07);
 S(P(-.3*Lq,B.bot(-.3)+.07),P(0,B.bot(0)+.05),P(.3*Lq,B.bot(.3)+.07),deep*u*.2,b);
 if(d.mark)for(let i=0;i<8;i++){const q=-.36+R()*.68;Dot(P(q*Lq,B.bot(q)+(B.top(q)-B.bot(q))*(.45+R()*.4)),deep*u*.13,b)}
 fore(0,lc);hind(0,lc);
 const nw=Math.max(3,B.nk*deep*u*.62);Ln(P(B.nbf*Lq-.08,B.nbu-.1),P(hx,hy),nw,a);if(col(d.mane,0))Ln(P(B.nbf*Lq-.06,B.nbu+.06),P(hx-.06,hy+.02),2.4,d.mane);
 const eb=[hx-.03,hy+hd*.4],hare=B.head==='hare',el=hare?hl*1.05:.13*B.ear;
 if(d.ears)Ln(P(hx-.08,hy+.04),P(hx-.13,hy-.28),hl*u*.55,mul(a,.82));
 else if(B.earup||hare)Ln(P(eb[0],eb[1]),P(eb[0]-el*.35,eb[1]+el),Math.max(1.8,el*u*.28),dk);else Ln(P(eb[0],eb[1]),P(eb[0]-el,eb[1]-el*.2),Math.max(1.8,el*u*.3),dk);
 Ln(P(hx,hy),P(mx,my),Math.max(3,hd*u*.8),a);
 if(d.trunk)S(P(mx,my),P(mx+.07,my-.3),P(mx-.03,.12),hl*u*.24,a);
 if(d.antler==='palm')S(P(eb[0],eb[1]),P(hx-.1,hy+.34),P(hx-.34,hy+.3),4.5,BONE);
 else if(d.antler){S(P(eb[0],eb[1]),P(hx-.22,hy+.3),P(hx+.02,hy+.46),1.7,BONE);Ln(P(hx-.1,hy+.26),P(hx+.1,hy+.3),1.4,BONE)}
 else if(typeof d.horn==='number'){if(d.horn>1)S(P(eb[0],eb[1]),P(hx-.24,hy+.26),P(hx-.2,hy+.02),2.8,mul(BONE,.6));else S(P(eb[0],eb[1]),P(hx-.1,hy+.2),P(hx-.03,hy+.36),1.9,mul(BONE,.5))}}

/* A BIRD ON LONG LEGS, by the frame waders.js has for its genus */
function wader(d,a){const B=wadeFrame(d),leg=B.tib+B.tar,u=Math.min(62/(leg+B.bd+Math.max(B.up[1],.1)+B.hd),104/(B.bl+B.up[0]+B.hl+B.bk)),
  cx=88,ly=GY-leg*u*.96,cy=ly-B.bd*u*.35,L=B.bl*u,bd=B.bd*u,lc=col(d.legc,DARK),lw=Math.max(1.5,B.tw*u*1.4);
 ground();
 Ln([cx+2,ly],[cx+4,GY],lw,mul(lc,.7));S([cx-3,ly],[cx-3+B.tib*u*.3,GY-B.tar*u],[cx-5,GY],lw,lc);Ln([cx-5,GY],[cx-5-B.toe*u,GY],lw*.8,lc);
 S([cx+L*.5,cy+L*.14],[cx,cy+bd*.1],[cx-L*.42,cy-L*.1],bd*1.05,a);
 S([cx+L*.5,cy+L*.1],[cx+L*.1,cy-bd*.3],[cx-L*.2,cy-L*.06],bd*.5,col(d.col2,mul(a,.78)));
 if(col(d.prim,0))Ln([cx+L*.55,cy+L*.16],[cx+L*.3,cy+L*.08],bd*.35,d.prim);
 const n0=[cx-L*.38,cy-bd*.3],hd=[n0[0]-B.up[0]*u-2,n0[1]-B.up[1]*u],slack=Math.max(0,B.nl-Math.hypot(B.up[0],B.up[1]))*u*B.bow;
 S(n0,[(n0[0]+hd[0])/2+slack*.9+2,(n0[1]+hd[1])/2],hd,Math.max(2.4,(B.nw+B.nt)*u*.6),col(d.neckc,a));
 const he=[hd[0]-B.hl*u*.8,hd[1]+B.hl*u*.1];Ln(hd,he,Math.max(3.4,B.hd*u*1.3),col(d.head,a));if(col(d.crown,0))Dot([hd[0]-B.hl*u*.3,hd[1]-B.hd*u*.55],Math.max(2.6,B.hd*u*.7),d.crown);
 S(he,[he[0]-B.bk*u*.5,he[1]+1],[he[0]-B.bk*u,he[1]+2+B.bc*u],Math.max(1.4,B.bkw*u),col(d.bill,DARK))}

/* A BIRD ON THE WATER, by the frame swimmers.js has */
function swim(d,a){const B=swimFrame(d),u=Math.min(150,58/(B.bh+B.up[1]+B.hd),100/B.bl),L=B.bl*u,bh=B.bh*u,wy=64,x0=86-L/2,x1=x0+L,mx=(x0+x1)/2,hc=col(d.col2,a);
 S([x1-bh*.4,wy-bh*.45],[mx,wy-bh*.6],[x0+bh*.4,wy-bh*.42],bh,a);
 Ln([x1-bh*.3,wy-bh*.6],[x1+B.tl*u*.8,wy-bh*.6-B.tup*B.tl*u],bh*.35,col(d.tailc,mul(a,.8)));
 S([x1-bh*.6,wy-bh*.75],[mx,wy-bh],[x0+bh*.9,wy-bh*.7],bh*.4,col(d.back,mul(a,.8)));
 const n0=[x0+B.nbf*L*.5,wy-bh*.75],hd=[n0[0]-B.up[0]*u,n0[1]-B.up[1]*u],slack=Math.max(0,B.nl-Math.hypot(B.up[0],B.up[1]))*u*B.bow;
 S(n0,[(n0[0]+hd[0])/2+slack*.8,(n0[1]+hd[1])/2],hd,Math.max(3,(B.nw+B.nt)*u*.45),hc);
 const he=[hd[0]-B.hl*u*.7,hd[1]+1];Ln(hd,he,Math.max(4,B.hd*u*.95),hc);Ln(he,[he[0]-B.bk*u,he[1]+1.5],Math.max(1.6,B.bkw*u*1.2),col(d.bill,[.5,.4,.12]));
 S([x0-14,wy+1],[mx,wy+3],[x1+16,wy],3,WATER,.8);S([x0-2,wy+7],[mx,wy+8],[x1+6,wy+6],2,WATER,.5)}

/* A BIRD IN THE AIR, as it comes towards the eye: long level wings with fingers on one that soars, a gull's bent wing on the others */
function bird(d,a){const so=d.form==='soar',w=so?12:8,tip=col(d.tip,col(d.flight,mul(a,.5))),un=col(d.under,a),cy=44;
 for(const s of[-1,1]){
  if(so){S([80+s*8,cy+2],[80+s*36,cy-6],[80+s*66,cy-10],w,a);for(let k=0;k<3;k++)Ln([80+s*64,cy-10+k],[80+s*(72+k*1.5),cy-16+k*5],1.8,tip)}
  else{S([80+s*6,cy+2],[80+s*26,cy-22],[80+s*56,cy-2],w,a);Ln([80+s*50,cy-6],[80+s*58,cy],w*.6,tip)}}
 Ln([84,cy+8],[90,cy+15],so?9:6,col(d.tailc,mul(a,.85)));Ln([76,cy],[84,cy+7],so?13:10,un);Dot([71,cy-3],so?8:7,col(d.head,un));Ln([67,cy-4],[63,cy-3],2,col(d.bill,DARK))}

/* A WHALE, A DOLPHIN OR A SEAL, whole, as under water */
function whale(d,a,b){const B=whaleFrame(d),D=clamp(B.deep*130,14,34),cy=40;
 S([128,cy+2],[140,cy-4],[146,cy-12],4,a);S([128,cy+2],[141,cy+5],[147,cy+12],4,a);Ln([84,cy],[128,cy+2],D*.42,a);
 S([24+D/2,cy+1],[60,cy-3],[96,cy],D,a);S([28+D/2,cy+D*.3],[60,cy+D*.36],[98,cy+D*.2],D*.3,col(d.col2,b));
 if(B.dor||d.form==='dolphin')S([86,cy-D*.4],[92,cy-D*.95],[97,cy-D*.4],3.5,mul(a,.8));
 S([50,cy+D*.3],[56,cy+D*.8],[66,cy+D*.85],4,col(d.flip,mul(a,.8)));if(B.beak)Ln([24,cy+3],[15,cy+4],4,a);Dot([32+D*.2,cy],1.6,DARK)}

function fish(d,a,b){const D=clamp((d.deep||.3)*110,12,56),cy=42,tc=col(d.tail,mul(a,.8));
 S([122,cy],[132,cy-D*.2],[140,cy-D*.42-3],3.5,tc);S([122,cy],[132,cy+D*.2],[140,cy+D*.42+3],3.5,tc);Ln([84,cy],[122,cy],D*.4,a);
 S([30+D/2,cy],[60,cy-2],[92,cy],D,a);S([52,cy-D*.5],[70,cy-D*.72],[92,cy-D*.4],3,mul(a,.75));
 S([34+D/2,cy+D*.3],[60,cy+D*.38],[92,cy+D*.22],D*.26,col(d.belly,b));if(col(d.col2,0))S([40+D/2,cy-D*.05],[66,cy-D*.1],[100,cy],D*.16,d.col2);
 Dot([33+D*.25,cy-D*.08],2.2,DARK)}

/* A TURTLE OR A RAY, from above */
function glide(d,a){const B=glideFrame(d);
 if(B.type==='turtle'){const sh=col(d.shell,a),mk=col(d.mark,mul(sh,.6));
  S([64,30],[48,22],[38,10],7,a);S([64,54],[50,62],[42,76],7,a);Ln([104,32],[114,26],5,a);Ln([104,52],[114,58],5,a);Ln([52,42],[40,42],11,a);Ln([66,42],[100,42],36,sh);
  for(let i=0;i<6;i++)Dot([68+i%3*15+(i>2?-4:4),i>2?50:34],5,mk,.8);return}
 Ln([80,50],[84,82],1.8,a);
 for(const s of[-1,1]){S([80+s*6,34],[80+s*40,26],[80+s*70,50],15,a);S([80+s*8,46],[80+s*40,48],[80+s*66,52],8,a);if(B.ceph)Ln([80+s*7,16],[80+s*9,8],4,a)}
 Ln([80,24],[80,52],24,a);if(col(d.patch,0))for(const s of[-1,1])Ln([80+s*12,30],[80+s*26,30],6,d.patch)}

function jelly(d,a){const r=col(d.ring,mul(a,.8));for(let i=0;i<5;i++){const x=62+i*9;S([x,36],[x+(R()-.5)*14,52],[x+(R()-.5)*10,68+R()*8],1.8,r,.7)}
 S([54,36],[80,-2],[106,36],15,a,.9);S([58,37],[80,42],[102,37],4,r,.8)}
const BEAST={quad,wader,swim,flock:bird,soar:bird,whale,dolphin:whale,school:fish,glide,jelly};

/* a crown, or a bush: dabs of leaf about a middle, the dark ones under, the light ones high */
function dabs(cx,cy,rx,ry,leaf,n,w){const lt=leaf.map(v=>v*1.35+.02),dk=mul(leaf,.62);
 for(let i=0;i<n;i++){const an=R()*6.283,r=Math.sqrt(R())*.8,x=cx+Math.cos(an)*rx*r,y=cy+Math.sin(an)*ry*r,l=w*(.5+R()*.5),t=(R()-.5)*5;
  Ln([x-l*.5,y-t],[x+l*.5,y+t],w*(.75+R()*.5),i<n*.3?dk:y<cy-ry*.2?lt:leaf)}}
const blooms=(cx,cy,rx,ry,c,n)=>{for(let i=0;i<n;i++)Dot([cx+(R()-.5)*rx*1.7,cy+(R()-.5)*ry*1.7],3.4,c)};

/* A TREE, A SHRUB, A CORAL: by its form; lf: its leaf this season (none: bare), bl: its bloom, tr: its trunk */
function plant(d,lf,bl,tr){const H=62,top=GY-H,bare=!lf,leaf=lf||tr,fm=d.form==='shrub'||d.small&&!PLANT[d.form]?'shrub':d.form;ground();(PLANT[fm]||PLANT.round)(d,leaf,bl,tr,H,top,bare)}
const PLANT={
 spire(d,leaf,bl,tr,H,top,bare){const cw=clamp(d.w*H*2.2,34,60);Ln([80,GY],[80,bare?top:GY-12],3.5,tr);
  for(let i=0;i<6;i++){const y=top+6+i*9.5,h=cw*.5*(i+1.5)/7;S([80-h,y+7],[80,y-5],[80+h,y+7],bare?1.6:8,i%2?leaf:mul(leaf,.7))}},
 column(d,leaf,bl,tr,H,top){const cw=clamp(d.w*H*2,14,22);Ln([80,GY],[80,GY-8],3.5,tr);Ln([80,GY-8],[80,top+cw/2],cw,mul(leaf,.8));Ln([77,GY-12],[78,top+10],cw*.35,leaf.map(v=>v*1.3+.01))},
 pine(d,leaf,bl,tr,H,top){const cw=clamp(d.w*H*1.4,30,80);Ln([80,GY],[78,top+16],4,tr);Ln([79,GY-30],[78,top+16],3,col(d.trunk2,tr));
  for(let i=0;i<3;i++){const y=top+6+i*9,h=cw*.5*(.6+.4*R())*(i?1:.6);S([78-h,y+2],[78,y-5],[78+h,y+2],8,i?leaf:leaf.map(v=>v*1.3+.01))}},
 round(d,leaf,bl,tr,H,top,bare){const cw=clamp(d.w*H*1.3,34,116),t2=col(d.trunk2,0);Ln([80,GY],[80,GY-H*.5],Math.max(3.4,cw*.08),tr);
  if(t2)for(let i=0;i<4;i++)Ln([78.5,GY-6-i*7],[81,GY-6-i*7],1.5,t2);
  for(const s of[-1,1])S([80,GY-H*.36],[80+s*cw*.12,GY-H*.5],[80+s*cw*.3,GY-H*.72],2.4,tr);
  if(bare){for(let i=0;i<7;i++){const s=(i-3)/3;S([80+s*cw*.1,GY-H*.5],[80+s*cw*.25,GY-H*.7],[80+s*cw*.42,top+4+Math.abs(s)*14],1.5,tr)}return}
  dabs(80,GY-H*.62,cw*.5,H*.36,leaf,t2||d.airy?11:15,clamp(cw*.3,11,20));if(bl)blooms(80,GY-H*.62,cw*.5,H*.36,bl,8)},
 umbrella(d,leaf,bl,tr,H,top){const cw=clamp(d.w*H*1.4,60,118);Ln([80,GY],[80,GY-H*.5],4,tr);for(const s of[-1,1])S([80,GY-H*.45],[80+s*cw*.12,top+22],[80+s*cw*.36,top+12],2.6,tr);
  S([80-cw/2,top+12],[80,top+2],[80+cw/2,top+12],9,mul(leaf,.7));S([80-cw*.4,top+8],[80,top],[80+cw*.4,top+8],5,leaf.map(v=>v*1.3+.01))},
 baobab(d,leaf,bl,tr,H,top,bare){Ln([80,GY-6],[80,top+24],24,tr);for(let i=0;i<5;i++){const e=[80+(i-2)*15,top+5+Math.abs(i-2)*3];Ln([80+(i-2)*5,top+20],e,4,tr);if(!bare)Dot(e,9,leaf)}},
 palm(d,leaf,bl,tr,H,top){S([84,GY],[78,GY-30],[80,top+10],d.stout?6:3.5,tr);
  for(let i=0;i<7;i++){const an=-2.8+i*.41,c=Math.cos(an),s=Math.sin(an);S([80,top+10],[80+c*20,top+10+s*22-6],[80+c*32,top+14+(1-Math.abs(s))*14],3,i%2?leaf:mul(leaf,.7))}},
 bamboo(d,leaf,bl,tr,H,top){for(let i=0;i<4;i++){const x=66+i*9;S([x,GY],[x+2,GY-30],[x+(i-1.5)*3,top+4],2.2,tr)}dabs(80,top+18,24,16,leaf,10,9)},
 cactus(d,leaf,bl,tr,H,top){if(d.many){for(let i=0;i<6;i++){const s=i-2.5;S([80+s*3,GY],[80+s*7,GY-24],[80+s*9,top+10+Math.abs(s)*5],5,i%2?tr:mul(tr,.8))}return}
  S([80,GY-20],[64,GY-20],[64,GY-38],6,mul(tr,.85));S([80,GY-30],[95,GY-30],[95,GY-50],6,mul(tr,.85));Ln([80,GY],[80,top+6],9,tr);Ln([78,GY-4],[78,top+10],2,tr.map(v=>v*1.3+.01))},
 wands(d,leaf,bl,tr,H,top){for(let i=0;i<7;i++){const e=[80+(i-3)*13,top+4+Math.abs(i-3)*5];S([80,GY],[80+(i-3)*4,GY-30],e,2.2,i%2?tr:leaf);if(bl)Dot(e,4.5,bl)}},
 shrub(d,leaf,bl,tr,H,top,bare){const rx=clamp(d.w*20+14,22,46);for(let i=0;i<3;i++)S([80+(i-1)*3,GY],[80+(i-1)*8,GY-10],[80+(i-1)*rx*.5,GY-22],1.8,tr);
  if(bare){for(let i=0;i<6;i++)Ln([80+(i-2.5)*rx*.2,GY-12],[80+(i-2.5)*rx*.36,GY-30+Math.abs(i-2.5)*3],1.4,tr);return}
  dabs(80,GY-20,rx,13,leaf,13,11);if(bl)blooms(80,GY-20,rx,13,bl,8)},
 dome(d,leaf){Ln([62,GY-8],[98,GY-8],18,mul(leaf,.8));S([54,GY-2],[80,GY-48],[106,GY-2],26,leaf);S([64,GY-16],[78,GY-34],[92,GY-22],8,leaf.map(v=>v*1.3+.02),.8)},
 fan(d,leaf){for(let i=0;i<9;i++){const an=-2.62+i*.262;S([80,GY],[80+Math.cos(an)*24,GY+Math.sin(an)*30],[80+Math.cos(an)*44+(R()-.5)*6,GY+Math.sin(an)*56],1.8,i%2?leaf:mul(leaf,.75))}
  S([56,GY-22],[80,GY-38],[104,GY-22],1.4,leaf);S([48,GY-36],[80,GY-56],[112,GY-36],1.4,leaf)},
 kelp(d,leaf,bl,tr,H,top){for(let i=0;i<3;i++){const x=68+i*12,m=[x+(R()-.5)*26,GY-34],e=[x+(R()-.5)*14,top-4];S([x,GY],m,e,2.4,mul(leaf,.8));
   for(let k=1;k<6;k++){const t=k/6,px=(1-t)*(1-t)*x+2*t*(1-t)*m[0]+t*t*e[0],py=(1-t)*(1-t)*GY+2*t*(1-t)*m[1]+t*t*e[1],s=k%2?1:-1;Ln([px,py],[px+s*9,py-4],3.4,leaf)}}}};

/* WHAT GROWS LOW: a tuft of grass, reeds, a few flowers, a cushion. c: its colour this season, g: the green of the world's grass */
function low(d,c,g,sea){ground();const k=d.kind;
 if(sea&&k!=='grass'){if(/star/i.test(d.name)){for(let i=0;i<5;i++){const an=-1.571+i*1.2566;Ln([80,GY-22],[80+Math.cos(an)*20,GY-22+Math.sin(an)*20],6,c)}Dot([80,GY-22],9,c);return}
  Ln([60,GY-5],[100,GY-5],11,mul(c,.7));S([54,GY-3],[80,GY-28],[106,GY-3],12,c);for(let i=0;i<8;i++)Dot([60+R()*40,GY-5-R()*12],3,c.map(v=>v*1.4+.05));return}
 if(k==='cushion'){Ln([60,GY-5],[100,GY-5],11,mul(g,.75));S([54,GY-3],[80,GY-30],[106,GY-3],12,g);for(let i=0;i<10;i++)Dot([60+R()*40,GY-5-R()*12],3.4,c);return}
 if(k==='flower'){for(let i=0;i<5;i++){const x=58+i*11+(R()-.5)*6,e=[x+(R()-.5)*14,GY-26-R()*26];S([x,GY],[x+(R()-.5)*6,GY-18],e,1.6,g);Ln([x,GY-8],[x+(i%2?7:-7),GY-15],2.6,g);Dot(e,9,c);Dot(e,3,GOLD)}return}
 const tall=k==='reed',n=tall?6:12;
 for(let i=0;i<n;i++){const x=tall?56+i*9:64+i*2.8,e=tall?[x+(R()-.5)*10,GY-48-R()*14]:[x+(i-n/2)*4.5+(R()-.5)*8,GY-34-R()*24];S([x,GY],[x+(e[0]-x)*.3,GY-26],e,tall?2:1.8,i%3?c:mul(c,.7));
  if(tall&&i%2)Ln(e,[e[0],e[1]+9],4.5,[.2,.11,.06]);else if(tall)Ln([x+(e[0]-x)*.4,GY-28],[x+(e[0]-x)*.4+10,GY-40],2,c);
  if(k==='plume'&&i%3===0)Ln(e,[e[0]+3,e[1]-9],5,c.map(v=>v*1.5+.1),.9)}}

/* the portrait of a kind of this world, as an svg; the rough edge of its strokes is the page's (the filter in index.html) */
export function sketch(W,e){const d=e.defs[0],[a,b]=pair(W,e);O='';R=rng(e.name);
 if(e.kind==='beast')(isWhale(d)?whale:BEAST[d.form]||fish)(d,a,b);
 else if(e.kind==='plant'){const fl=W.flora.find(fl=>fl.def===d);plant(d,col(first(fl&&fl.leaf),null),col(first(fl&&fl.bloom),null),col(d.trunk,[.15,.11,.09]))}
 else low(d,a,col(W.ground.grassA,[.12,.22,.07]),W.under);
 return`<svg viewBox="0 0 160 84" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-linejoin="round" filter="url(#rough)">${O}</g></svg>`}
