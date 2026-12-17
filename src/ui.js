// What lies over the picture: the buttons, the panels that open above them, and the card that tells what the mouse rests on: light frosted glass with dark letters (the style is in index.html).
// main.js says when all of it shows (while the mouse moves) and what a click does. Nothing here touches the world or the picture.
import {diet} from './world/world.js';
import {genusOf} from './animals/waders.js';

/* tools/headless.mjs runs the page without a page: then there is nothing to paint or to point at */
const real=typeof document.createElement==='function',$=id=>document.getElementById(id);

/* THE GLASS is nearly white by day and a pale blue grey at night, so that it does not glare in a dark world. sky: the colours of the world's sky (uSky in brush.js) */
export function tone(sky){if(!real)return;const l=sky.reduce((s,v)=>s+v,0)/sky.length,t=Math.max(0,Math.min(1,(l-.1)/.1));document.documentElement.style.setProperty('--paper',[[176,247],[191,249],[208,251]].map(([a,b])=>Math.round(a+(b-a)*t)).join())}

/* WHAT IS KNOWN OF A KIND, in plain words, from nature.js and the world itself */
const metres=m=>m<1?Math.round(m*100)+' cm':+m.toFixed(1)+' m',range=([a,b])=>a<1&&b<1?`${Math.round(a*100)} to ${Math.round(b*100)} cm`:a<1?`${metres(a)} to ${metres(b)}`:`${+a.toFixed(1)} to ${+b.toFixed(1)} m`;
const mammal=d=>/(seal|sea lion|whale|dolphin)$/i.test(d.name);
function sizeOf(d){const s=metres(d.size||d.span||1);switch(d.form){
 case'quad':return s+' high at the shoulder';case'wader':return genusOf(d)==='small'?s+' from bill to tail':s+' tall';case'swim':return s+' from bill to tail';
 case'flock':case'soar':return s+' across the wings';case'glide':return /turtle/i.test(d.name)?s+' across the flippers':s+' from tip to tip';case'jelly':return'a bell '+s+' wide';default:return s+' long'}}
const EATS={grass:'It grazes',browse:'It eats leaves and twigs',wood:'It forages under the trees'},WHERE={meadow:'in the meadows',field:'in whole fields',shore:'by the water',wood:'under the trees'};
function facts(W,e){const d=e.defs[0],out=[];
 if(e.kind==='beast'){out.push(sizeOf(d));const gs=W.groups.filter(g=>e.defs.includes(g.sp.def)),n=gs.reduce((s,g)=>s+g.n,0);out.push(n===1?'Only one here':`${n} here`+(gs.length>1?`, in ${gs.length} groups`:n>2?', all together':''));
  const eats=d.hunt?'It hunts':EATS[diet(d)];if(eats)out.push(eats)}
 else{out.push(range(d.h)+' high');if(e.kind==='plant'){const f=W.flora.find(f=>f.def===d),n=W.plants.reduce((s,p)=>s+(e.defs.includes(W.flora[p.sp].def)?1:0),0);out.push(n===1?'Only one here':n+' here');if(f&&f.bloom)out.push('In flower now')}
  else if(!W.under&&WHERE[d.where])out.push('Grows '+WHERE[d.where])}
 return out}

/* THE LISTS, under the headings a walker would give them. A kind has a dot of its own two colours before its name */
const BEASTS=[['On the land',d=>d.form==='quad'||d.form==='wader'&&d.hab==='meadow'],['At the water’s edge',d=>d.form==='wader'],['On the water',d=>d.form==='swim'],['In the water',d=>d.form==='croc'],['In the air',d=>d.form==='flock'||d.form==='soar'],
 ['At sea',d=>d.form==='whale'||d.form==='dolphin'],['Whales and seals',mammal],['Turtles and rays',d=>d.form==='glide'],['Jellyfish',d=>d.form==='jelly'],['Fish',()=>true]];
const low=d=>!!d.kind,PLANTS=[['Trees',d=>!low(d)&&!d.small&&d.form!=='cactus'],['Cacti',d=>d.form==='cactus'],['Shrubs',d=>!low(d)],['Grasses and reeds',d=>d.kind!=='flower'&&d.kind!=='cushion'],['Flowers and low plants',()=>true]];
const SEABED=[['Kelp',d=>d.form==='kelp'],['Corals and sponges',d=>!low(d)],['Sea grass',d=>d.kind==='grass'],['Small life on the floor',()=>true]];
const first=c=>Array.isArray(c)&&Array.isArray(c[0])?c[0]:c,css=c=>`rgb(${c.map(v=>Math.round(255*Math.pow(Math.min(1,Math.max(0,v)),1/2.2))).join()})`;
function dot(W,e){const d=e.defs[0],now=o=>!o||Array.isArray(o)?o:o[W.season]||o.all||o.summer;let a,b;
 if(e.kind==='beast'){a=d.coat||d.col;b=d.coat2||d.col2||d.under||d.belly}
 else if(e.kind==='plant'){const f=W.flora.find(f=>f.def===d);a=first(f&&f.leaf)||d.trunk;b=first(f&&f.bloom)||a}
 else{a=first(now(d.col))||W.ground.grassA;b=d.kind==='flower'||d.kind==='cushion'?W.ground.grassA:a}
 a=a||[.4,.35,.3];b=b||a;
 return`<span class="dot" style="background:linear-gradient(135deg,${css(a)} 38%,${css(b)} 78%)"></span>`}
const rows=new Map();let W=null,lit=null,doing='';
/* a list is written once for a world; after that only what can be clicked changes, as visit.js finds it out. pick(e): a name was clicked */
export function fill(id,L,w,pick){W=w;const box=$(id);let R=rows.get(id);
 if(R?.L!==L){const heads=id==='fauna'?BEASTS:w.under?SEABED:PLANTS,by=heads.map(()=>[]);for(const e of L)by[heads.findIndex(h=>h[1](e.defs[0]))].push(e);const es=by.flat();R={L,es,li:[]};rows.set(id,R);point(null);
  box.innerHTML=by.map((g,i)=>g.length?`<section${g.length<6?' class="few"':''}><h3>${heads[i][0]}</h3><ul>${g.map(e=>`<li><button type="button">${dot(w,e)}<span><b>${e.name}</b> <i>${e.latin}</i></span></button></li>`).join('')}</ul></section>`:'').join('');
  box.querySelectorAll('li').forEach((li,i)=>{R.li[i]=li;const b=li.querySelector('button');b.onclick=ev=>{if(ev.detail)b.blur();pick(es[i])};hint(li,()=>card(es[i]),true)})}
 R.li.forEach((li,i)=>{const e=R.es[i];li.querySelector('button').disabled=!e.go;li.classList.toggle('no',e.go===false);li.classList.toggle('at',e===lit)});again()}
/* the kind the eye is sent to, or is looking at (what: its state in visit.js), marked in its list */
export function mark(e,what){if(e===lit&&what===doing)return;lit=e;doing=what;for(const R of rows.values())R.li.forEach((li,i)=>li.classList.toggle('at',!!e&&R.es[i]===e));again()}
function card(e){const say=e===lit?(doing==='go'?'The eye is on its way there':'The eye is there now'):e.go?(touch()?'Tap':'Click')+', and the eye goes there':e.go===null?'Looking for a place to see it from…':'No place here shows it well';
 return`<h4>${e.name}</h4><i>${e.latin}</i><ul>${facts(W,e).map(f=>`<li>${f}</li>`).join('')}</ul><p>${say}</p>`}

/* THE CARD. It comes when the mouse has rested on a thing for a moment, or the keyboard is on it, and at once on the next thing while one is showing. Above a button; beside a panel, so that
   it hides none of the names */
const tip=$('tip'),body=$('tipbody');let on=null,timer=0,left=0,stays=false;   /* stays: the card of a name that was clicked; it does not go when the mouse leaves the name */
const touch=()=>document.body.classList.contains('touch'),isOpen=()=>document.querySelector('.panel.open');const hints=new Map();
function again(){if(!on)return;const h=hints.get(on);body.innerHTML=h.text();place(h.side)}
function place(side){const r=on.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight,M=12;let x=r.left+r.width/2-w/2,y=r.top-h-14;
 if(side&&!isOpen()){const b=$('bar').getBoundingClientRect();x=innerWidth>680?b.right-w:(innerWidth-w)/2;y=b.top-h-12}   /* a name was clicked: the panel is gone, and the card stands over the buttons */
 else if(side){const p=on.closest('.panel').getBoundingClientRect();if(p.left-w-12>=M){x=p.left-w-12;y=r.top+r.height/2-h/2}}
 tip.style.left=Math.round(Math.max(M,Math.min(innerWidth-w-M,x)))+'px';tip.style.top=Math.round(Math.max(M,Math.min(innerHeight-h-M,y)))+'px'}
function point(el){clearTimeout(timer);stays=false;if(!real||el===on)return;if(el&&!hints.get(el).side&&isOpen())el=null;   /* a card over a button would lie on the open panel */
 if(!el){if(on){left=performance.now();(on.querySelector?.('button')||on).removeAttribute('aria-describedby')}on=null;tip.classList.remove('open');return}
 const show=()=>{if(on)point(null);on=el;tip.classList.toggle('kind',hints.get(el).side);again();(el.querySelector('button')||el).setAttribute('aria-describedby','tip');tip.classList.add('open')};
 if(on||performance.now()-left<250)show();else timer=setTimeout(show,600)}
export const rest=()=>point(null);
function hint(el,text,side=false){hints.set(el,{text,side});
 el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')point(el)});el.addEventListener('pointerleave',()=>{if(!stays)point(null)});
 el.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))point(el)});el.addEventListener('focusout',()=>{if(!stays)point(null)});
 el.addEventListener('click',()=>{point(null);if(side){left=performance.now();point(el);stays=true}})}

/* a finger or a mouse: what was used last. The words and the sizes on the page go by it */
if(real){const by=t=>document.body.classList.toggle('touch',t);by(matchMedia('(hover:none) and (pointer:coarse)').matches);
 for(const t of ['pointerdown','pointermove'])addEventListener(t,e=>{if(e.pointerType)by(e.pointerType==='touch');if(t==='pointerdown'&&on&&!e.target.closest?.('.cols li'))point(null)},{capture:true,passive:true});
 if(!document.documentElement.requestFullscreen)document.querySelector('[data-press=f]').style.display='none';   /* an iPhone has none */
 document.querySelectorAll('[data-tip]').forEach(b=>hint(b,()=>`<span>${b.dataset.tip}</span>${b.dataset.key?`<kbd>${b.dataset.key}</kbd>`:''}`))}
