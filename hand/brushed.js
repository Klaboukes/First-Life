/* The brush of the interface (its look is hand/brushed.css, beside this file). Every sign, line, dab and patch that the interface shows
   is painted here, by script, and handed to the CSS as a custom property of the root: --i-meteor and so on the signs of the buttons,
   --rule and --rule2 a long line in cream and in gold, --line and --under a short one, --knob and --ring a dab and an empty one, --go the gold that Begin stands on, --card and --notes the dark patch that text is
   read on, --tip a small one for hints. --gold and --sh (the darkest colour, as three numbers) are plain colours.

   The gold and the dark come from the light of the world that is open. game.js sends a "look" event with the eighteen colours of its sky
   (uSky in brush.js) when a world comes; this listens and paints them again. The cream is always the same and is painted once.

   Nothing here runs per frame, and nothing touches the world. Each picture is painted in a task of its own, some milliseconds long, and is
   only put up when it has been decoded, so that nothing blinks. Take the two lines for this hand out of index.html and the page still
   works, with words for buttons. */
(()=>{
let R=Math.random;
const mk=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rgb=h=>typeof h==='string'?[1,3,5].map(i=>parseInt(h.substr(i,2),16)):h,mix=(a,b,t)=>{a=rgb(a);b=rgb(b);return a.map((v,i)=>v+(b[i]-v)*t)},
 css=(c,a=1)=>`rgba(${c.map(v=>Math.max(0,Math.min(255,Math.round(v)))).join()},${a})`,lum=(c,k)=>c.map(v=>v*k);

/* ---- strokes ---- */
/* one stroke of a flat brush: hairs side by side, each with a little more or less paint; dry: how soon they run out */
function flat(g,x0,y0,x1,y1,w,a,b,o={}){
 const dry=o.dry??.25,al=o.a??.85,n=Math.max(5,w*(o.hair??.55)|0),L=Math.hypot(x1-x0,y1-y0),ux=(x1-x0)/L,uy=(y1-y0)/L,ph=R()*9;let t=R();
 for(let i=0;i<n;i++){
  const q=i/(n-1)*2-1,off=q*w*.5+(R()-.5)*w/n;t=Math.max(0,Math.min(1,t+(R()-.5)*.5));
  const col=lum(mix(a,b,t),.9+R()*.2),s=L*(R()*.035+q*q*q*q*.03),e=L*(1-R()*R()*(.06+dry*.5)-q*q*q*q*.03);
  g.strokeStyle=css(col,al*(.75+R()*.25));g.lineWidth=w/n*(1.2+R()*1.1);let down=false;g.beginPath();
  for(let d=s;d<e;d+=7){const p=d/L,y=off*(1-.12*Math.abs(p*2-1))+Math.sin(p*5+ph)*w*.02,X=x0+ux*d-uy*y,Y=y0+uy*d+ux*y;
   if(p>.5&&R()<dry*(p-.45)*.9){down=false;continue}
   if(down)g.lineTo(X,Y);else{g.moveTo(X,Y);down=true}}
  g.stroke()}}
/* a closed line round points, its corners rounded off */
const trace=(g,P)=>{g.beginPath();P.forEach((p,i)=>{const n=P[(i+1)%P.length],mx=(p[0]+n[0])/2,my=(p[1]+n[1])/2;if(i)g.quadraticCurveTo(p[0],p[1],mx,my);else g.moveTo(mx,my)});const p=P[0],n=P[1];g.quadraticCurveTo(p[0],p[1],(p[0]+n[0])/2,(p[1]+n[1])/2);g.closePath()};
/* a dab of thick paint, turned once with the brush */
function dab(g,s,a,b){const c=s/2,P=[];for(let i=0;i<18;i++){const t=i/18*6.283,r=c*(.78+R()*.13);P.push([c+Math.cos(t)*r,c+Math.sin(t)*r])}
 g.save();g.shadowColor='rgba(10,6,2,.55)';g.shadowBlur=s*.06;g.shadowOffsetY=s*.03;trace(g,P);g.fillStyle=css(mix(a,b,.3));g.fill();g.restore();g.save();trace(g,P);g.clip();
 const t0=R()*6;for(let i=0;i<46;i++){const r=c*(.12+R()*.78),t=t0+R()*2.4+r/c*1.4;g.strokeStyle=css(lum(mix(a,b,R()),.85+R()*.3),.55);g.lineWidth=s*(.01+R()*.03);g.beginPath();g.arc(c+(R()-.5)*4,c+(R()-.5)*4,r,t,t+.8+R()*2);g.stroke()}
 g.strokeStyle='rgba(255,250,232,.5)';g.lineWidth=s*.03;g.beginPath();g.arc(c,c,c*.7,3.6,4.9);g.stroke();g.restore()}
/* one stroke along a path: the brush comes down thin, presses, and lifts with a dry end */
function along(g,d,w,a,b,k,dry=.3){const el=document.createElementNS('http://www.w3.org/2000/svg','path');el.setAttribute('d',d);const L=el.getTotalLength();if(L<3)return;
 const N=Math.max(8,L*1.3|0),P=[];for(let i=0;i<=N;i++){const q=el.getPointAtLength(L*i/N);P.push([q.x,q.y])}
 const n=Math.max(5,w*k*.75|0);let t=R();
 for(let h=0;h<n;h++){const q=h/(n-1)*2-1;t=Math.max(0,Math.min(1,t+(R()-.5)*.6));g.strokeStyle=css(lum(mix(a,b,t),.92+R()*.14),.9);g.lineWidth=w*k/n*(1.3+R()*.9);const e=N*(1-R()*R()*.16*dry*3);let on=false;g.beginPath();
  for(let i=R()*N*.04|0;i<=e;i++){const p=i/N,u=P[Math.max(0,i-1)],v=P[Math.min(N,i+1)],l=Math.hypot(v[0]-u[0],v[1]-u[1])||1,pr=.5+.5*Math.sin(Math.PI*Math.min(1,p*.82+.16)),o=q*w*.5*pr,X=(P[i][0]-(v[1]-u[1])/l*o)*k,Y=(P[i][1]+(v[0]-u[0])/l*o)*k;
   if(p>.55&&R()<dry*(p-.5)*.5){on=false;continue}if(on)g.lineTo(X,Y);else{g.moveTo(X,Y);on=true}}
  g.stroke()}}
/* the patch that text is read on: flat strokes side by side, laid twice, their ends where each stroke came down and lifted */
function patch(g,W,H,a,b,n){const w=H/n*1.45;for(let k=0;k<2;k++)for(let i=0;i<n;i++){const y=w*.5+8+(H-w-16)*i/(n-1),f=R()<.4,l=6+R()*9,r=W-6-R()*13;flat(g,f?r:l,y,f?l:r,y+(R()-.5)*8,w,a,b,{dry:.04,a:.95,hair:.6})}}
/* the small patch of a hint: four strokes that lie a little askew, each longer or shorter, so that its edge is the brush's and not a box */
function blot(g,W,H,a,b){const n=4,w=H/n*1.75;for(let k=0;k<2;k++)for(let i=0;i<n;i++){const y=w*.5+5+(H-w-10)*i/(n-1),f=R()<.5,o=i===0||i===n-1?.025:0,l=5+W*(o+R()*.05),r=W-5-W*(o+R()*.05);
 flat(g,f?r:l,y+(R()-.5)*10,f?l:r,y+(R()-.5)*16,w*(.75+R()*.35),a,b,{dry:.14,a:.95,hair:.6})}}

/* ---- the signs: strokes in a square of 48, each a path and the breadth of the brush ---- */
const SIGN={
 meteor:[['M43 5C36 14 31 20 25 27',4.5],['M33 5C28 12 24 17 20 22',3],['M44 16C39 23 35 28 30 32',3],['M24 30C20 24 10 27 10 34C10 42 21 44 24 37C25 33 22 30 18 30',6]],
 volcano:[['M4 41C12 37 16 29 19 21',5],['M44 41C36 37 32 29 29 21',5],['M18 22C22 24.500 26 24.500 30 22',3.5],['M24 17C19 13 29 10 24 3',4],['M32 14C31 11 35 10 34 6',3]],
 sun:[['M32 24C32 14 16 14 16 24C16 34 32 34 32 24C32 21 30 18 27 17',5],['M24 3C24 6 24 8 24 10',3.5],['M24 38C24 41 24 43 24 46',3.5],['M3 24C6 24 8 24 10 24',3.5],['M38 24C41 24 43 24 46 24',3.5],['M9 9C11 11 12.500 12.500 14 14',3],['M34 34C36 36 37.500 37.500 39 39',3],['M39 9C37 11 35.500 12.500 34 14',3],['M14 34C12 36 10.500 37.500 9 39',3]],
 book:[['M24 13C18 8 11 8 4 10C4 19 4 28 5 37',4],['M5 37C12 35 19 35 24 40',4],['M24 13C30 8 37 8 44 10C44 19 44 28 43 37',4],['M43 37C36 35 29 35 24 40',4],['M24 14C24 22 24 30 24 38',3.5]],
 pause:[['M16 8C15 20 17 30 15 41',7],['M32 8C33 20 31 30 33 41',7]],
 more:[['M7 13C18 11 30 14 41 12',5],['M7 25C18 23 30 26 41 24',5],['M7 37C16 35 24 38 32 36',5]],
 tree:[['M24 45C23 37 25 30 24 23',5.5],['M24 33C17 29 12 23 10 14',4],['M24 27C30 23 35 18 38 9',4],['M24 24C23 17 25 11 24 4',3.5]],
 eye:[['M4 25C13 11 35 11 44 24',4.5],['M5 26C14 38 34 38 43 25',3.5],['M28 24C28 18 20 18 20 24C20 30 28 30 28 24',6]],
 shuffle:[['M8 20C14 6 34 6 40 18',5],['M42 8C41 12 41 15 40 19C36 18 33 18 29 18',4],['M40 29C34 43 14 42 8 30',5],['M6 41C7 37 7 34 8 30C12 31 15 31 19 31',4]],
 sprout:[['M24 45C23 37 25 30 24 22',5.5],['M24 33C13 32 7 25 6 15',5],['M6 15C16 15 23 22 24 32',4.5],['M24 25C25 14 32 8 43 6',5],['M43 6C43 17 36 24 25 25',4.5]],
 play:[['M14 6C15 18 13 30 14 42',6],['M13 7C22 12 31 18 39 24',5.5],['M39 24C31 30 22 36 14 41',5]],
 cross:[['M9 9C18 18 29 29 39 39',6],['M39 9C30 18 19 30 9 39',6]],
 fast:[['M7 9C13 14 18 19 22 24C18 29 13 34 7 39',5.5],['M24 9C30 14 35 19 40 24C35 29 30 34 24 39',5.5]],
 back:[['M42 39C42 24 32 16 9 18',5.5],['M21 7C18 11 14 15 9 18C13 21 17 25 20 30',4.5]],
 down:[['M7 16C13 22 19 28 24 34',6],['M41 15C35 21 29 28 24 34',6]],
 on:[['M6 25C16 23 28 26 41 24',5.5],['M28 11C32 16 36 20 42 24C36 28 32 32 28 37',4.5]]};
SIGN.open=SIGN.book;SIGN.shut=SIGN.cross;   /* the field notes and the menu while they are there: gold */
SIGN.begin=SIGN.sprout;   /* the sprout on the gold of Begin: dark */
const GOLDEN=['meteor','volcano','sun','open','shut','fast','back'],seeds={};Object.keys(SIGN).forEach((n,i)=>seeds[n]=12+i);

/* ---- what is painted ---- */
const ROOT=document.documentElement.style,up={};let job=0,creamed=false;
const CREAM=['#fffaea','#efe4c8'];
/* one picture: painted, made into an image, decoded, and only then put up under its name */
async function show(name,w,h,seed,f,me){const c=document.createElement('canvas');c.width=w;c.height=h;R=mk(seed*977+w*13+h);const g=c.getContext('2d');g.lineCap='round';g.lineJoin='round';f(g,w,h);
 const blob=await new Promise(r=>c.toBlob(r));if(!blob)return;const u=URL.createObjectURL(blob),im=new Image();im.src=u;try{await im.decode()}catch(e){}
 if(me!==job){URL.revokeObjectURL(u);return}
 ROOT.setProperty(name,`url(${u})`);const old=up[name];up[name]=u;if(old)setTimeout(()=>URL.revokeObjectURL(old),4000)}
const sign=(n,a,b)=>[`--i-${n}`,144,144,seeds[n],g=>{for(const[d,w]of SIGN[n])along(g,d,w,a,b,3)}],
 line=(name,a,b,dry,w=1200)=>[name,w,22,3,(g,W,H)=>flat(g,8,H/2,W-8,H/2,H*.5,a,b,{dry,hair:.8})];

/* a colour of light as one of the page: its brightest part full */
const bright=c=>{const m=Math.max(...c);return c.map(v=>255*Math.pow(Math.max(0,v)/m,1/2.2))};
/* the same hue, dark: its brightest part is top, and it keeps k of its colour */
const dark=(c,top,k)=>{const m=Math.max(...c),l=(c[0]+c[1]+c[2])/3;return c.map(v=>Math.pow((l+(v-l)*k)/m,1/1.5)*top)};
function colours(sky){const at=i=>[sky[i*3],sky[i*3+1],sky[i*3+2]],add=(a,b,k)=>a.map((v,i)=>v+b[i]*k),
 side=at(3),top=at(9),core=at(11);   /* the horizon toward the sun (and at(1) away from it), overhead, and the light round the sun */
 return{gold:bright(core).map((v,i)=>i===2?v*.86:v),sh:dark(add(at(1),side,.16),24,.9),deep:dark(add(top,at(1),.5),74,1)}}
async function dress(sky){const me=++job,c=colours(sky),n3=c=>c.map(v=>Math.round(v)).join();
 ROOT.setProperty('--gold',css(c.gold));ROOT.setProperty('--sh',n3(c.sh));
 const jobs=[['--card',680,640,41,(g,W,H)=>patch(g,W,H,c.sh,mix(c.sh,c.deep,.5),7)],['--notes',900,640,43,(g,W,H)=>patch(g,W,H,lum(c.sh,.45),lum(c.sh,.9),7)],['--tip',520,170,53,(g,W,H)=>blot(g,W,H,c.sh,mix(c.sh,c.deep,.4))],
  line('--rule2',c.gold,'#fff0c4',.1),line('--under',c.gold,'#fff0c4',.3,220),['--knob',60,60,5,g=>dab(g,60,c.gold,'#fff2cf')],['--go',460,140,47,(g,W,H)=>patch(g,W,H,c.gold,mix(c.gold,'#fff2cf',.35),4)],sign('begin',c.sh,c.sh),...GOLDEN.map(n=>sign(n,c.gold,'#fff0cf'))];
 if(!creamed)jobs.unshift(...Object.keys(SIGN).filter(n=>!GOLDEN.includes(n)&&n!=='begin').map(n=>sign(n,...CREAM)),line('--rule','#f7efdc','#e8dcc0',.35),line('--line','#f7efdc','#e8dcc0',.35,160),
  ['--ring',72,72,9,g=>{let d='';for(let i=0;i<=30;i++){const u=-1.9+i/30*5.75,q=26*(1+.03*Math.sin(u*2));d+=(i?'L':'M')+(36+Math.cos(u)*q).toFixed(2)+' '+(36+Math.sin(u)*q).toFixed(2)}along(g,d,6,...CREAM,1,.75)}]);
 for(const j of jobs){await new Promise(r=>setTimeout(r,creamed?50:0));if(me!==job)return;await show(...j,me)}
 creamed=true}

let wait=0,first=true;
document.addEventListener('look',e=>{const sky=Array.from(e.detail);clearTimeout(wait);wait=setTimeout(dress,first?0:240,sky);first=false});
/* until a world is there: the golden hour */
{const s=new Array(54).fill(.1);s.splice(3,3,.26,.22,.42);s.splice(9,3,.95,.44,.13);s.splice(27,3,.022,.065,.21);s.splice(33,3,1.5,.9,.35);dress(s)}
})();
