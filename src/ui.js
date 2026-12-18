// What lies over the picture: the buttons, the panels that open above them (the animals and the plants each as a strip at the side, with the label of one kind on top), and the card that tells what the
// name that was clicked: light frosted glass with dark letters (the style is in index.html).
// main.js says when all of it shows (while the mouse moves) and what a click does. Nothing here touches the world or the picture.
import {LORE} from './world/lore.js';
import {sketch,pair,css} from './sketch.js';

/* tools/headless.mjs runs the page without a page: then there is nothing to paint or to point at */
const real=typeof document.createElement==='function',$=id=>document.getElementById(id);

/* THE GLASS is nearly white by day and a pale blue grey at night, so that it does not glare in a dark world. sky: the colours of the world's sky (uSky in brush.js) */
export function tone(sky){if(!real)return;const l=sky.reduce((s,v)=>s+v,0)/sky.length,t=Math.max(0,Math.min(1,(l-.1)/.1));document.documentElement.style.setProperty('--paper',[[176,247],[191,249],[208,251]].map(([a,b])=>Math.round(a+(b-a)*t)).join())}

/* THE LISTS, under the headings a walker would give them. A kind has a dab of its own colours before its name */
const mammal=d=>/(seal|sea lion|whale|dolphin)$/i.test(d.name);
const BEASTS=[['On the land',d=>d.form==='quad'||d.form==='wader'&&d.hab==='meadow'],['At the water’s edge',d=>d.form==='wader'],['On the water',d=>d.form==='swim'],['In the air',d=>d.form==='flock'||d.form==='soar'],
 ['At sea',d=>d.form==='whale'||d.form==='dolphin'],['Whales and seals',mammal],['Turtles and rays',d=>d.form==='glide'],['Jellyfish',d=>d.form==='jelly'],['Fish',()=>true]];
const low=d=>!!d.kind,PLANTS=[['Trees',d=>!low(d)&&!d.small&&d.form!=='cactus'],['Cacti',d=>d.form==='cactus'],['Shrubs',d=>!low(d)],['Grasses and reeds',d=>d.kind!=='flower'&&d.kind!=='cushion'],['Flowers and low plants',()=>true]];
const SEABED=[['Kelp',d=>d.form==='kelp'],['Corals and sponges',d=>!low(d)],['Sea grass',d=>d.kind==='grass'],['Small life on the floor',()=>true]];
const dab=(W,e)=>{const [a,b]=pair(W,e);return`<span class="dab"><i style="background:${css(a)}"></i><i style="background:${css(a.map(v=>v*.6))}"></i><i style="background:${css(b)}"></i></span>`};
const rows=new Map();let lit=null,doing='';
/* a list is written once for a world; after that only what can be clicked changes, as visit.js finds it out. pick(e): a name was clicked. Of a long list one group is open at a time (its
   heading opens it); a list of ALL names or fewer shows them all. The mouse on a name, or the keyboard, puts that kind on the label, and a click sends the eye; a finger's first tap puts it on
   the label and its second sends the eye. Such a click, and one on a heading, is kept from the page, which would put the panel away (main.js) */
const ALL=9;
export function fill(id,L,w,pick){const box=$(id);let R=rows.get(id);
 if(R?.L!==L){const heads=id==='fauna'?BEASTS:w.under?SEABED:PLANTS,by=heads.map(()=>[]);for(const e of L)by[heads.findIndex(h=>h[1](e.defs[0]))].push(e);const es=by.flat();
  clearTimeout(R?.tm);R={L,w,es,gi:by.flatMap((g,i)=>g.map(()=>i)),li:[],secs:[],lab:real?box.parentNode.querySelector('.label'):box,cur:null,want:null,shown:null,html:'',pics:new Map(),all:es.length<=ALL,line:undefined,tm:0,cx:-99,cy:-99};rows.set(id,R);point(null);
  box.classList.toggle('all',R.all);R.lab.innerHTML='';
  box.innerHTML=by.map((g,i)=>g.length?`<section data-g="${i}"><h3><button type="button" class="fold"><span>${heads[i][0]}</span><span>${g.length}</span></button></h3><ul>${g.map(e=>`<li><button type="button">${dab(w,e)}<span>${e.name}</span></button></li>`).join('')}</ul></section>`:'').join('');
  box.querySelectorAll('section').forEach(s=>{const g=+s.dataset.g;R.secs[g]=s;s.querySelector('.fold').onclick=ev=>{ev.stopPropagation();R.cx=ev.clientX;R.cy=ev.clientY;unfold(R,g)}});
  box.querySelectorAll('li').forEach((li,i)=>{R.li[i]=li;const e=es[i],b=li.querySelector('button');
   li.addEventListener('click',ev=>{if(!e.go||touch()&&R.cur!==e){ev.stopImmediatePropagation();show(R,e,true);return}if(ev.detail)b.blur();pick(e)});
   li.addEventListener('pointermove',ev=>{if(ev.pointerType==='mouse'&&Math.abs(ev.clientX-R.cx)+Math.abs(ev.clientY-R.cy)>3){R.cx=-99;show(R,e)}});li.addEventListener('focusin',ev=>{if(ev.target.matches(':focus-visible'))show(R,e,true)});
   hint(li,()=>card(e),true)});
  if(real){show(R,es.includes(lit)?lit:es[0],true);watch(R)}}
 R.li.forEach((li,i)=>{const e=R.es[i];li.querySelector('button').disabled=!e.go;li.classList.toggle('no',e.go===false);li.classList.toggle('at',e===lit)});again();
 /* room for the label's last line as long as some kind has one; taken away again only while the strip is not looked at */
 if(real){const line=touch()||R.es.some(e=>!e.go);if(R.line===undefined||line!==R.line&&!box.parentNode.classList.contains('open')){R.line=line;fit(R)}}}
/* THE LABEL of a list: the kind it tells of (R.cur). When the mouse has rested on another name for a moment the new label fades in over the old one, which fades out under it: the label
   is never empty. now: at once. A heading that was clicked moves the names under a mouse that lies still: that is no pointing at one, and nothing changes until the mouse moves (cx, cy) */
function show(R,e,now){if(!e||!real)return;if(now||e===R.cur){clearTimeout(R.tm);R.want=null;if(now)put(R,e);return}if(e===R.want)return;
 clearTimeout(R.tm);R.want=e;R.tm=setTimeout(()=>{R.want=null;put(R,e)},140)}
function put(R,e){R.cur=e;unfold(R,R.gi[R.es.indexOf(e)]);R.li.forEach((li,i)=>li.classList.toggle('on',R.es[i]===e));label(R)}
function label(R){const e=R.cur;if(!e||!real)return;let pic=R.pics.get(e);if(!pic)R.pics.set(e,pic=sketch(R.w,e));const h=`<div class="pic">${pic}</div>`+card(e);if(h===R.html)return;
 const old=R.lab.querySelector('.face:not(.out)'),same=R.shown===e;R.html=h;R.shown=e;if(same&&old){old.innerHTML=h;return}
 const n=document.createElement('div');n.className='face';n.innerHTML=h;if(!old){R.lab.appendChild(n);return}
 old.classList.add('out');setTimeout(()=>old.remove(),450);n.classList.add('in');R.lab.appendChild(n);n.offsetWidth;n.classList.remove('in')}
function unfold(R,g){if(R.all)return;R.secs.forEach((s,i)=>{s.classList.toggle('folded',i!==g);s.querySelector('.fold').ariaExpanded=String(i===g)})}
/* A STRIP KEEPS ITS SIZE in a world, whichever kind is on its label and whichever group is open, so that no name moves under the mouse: the label is as high as its longest text needs,
   the list as high as with its longest group open */
function size(R){const lab=R.lab,box=lab.parentNode.querySelector('.cols'),kids=[...lab.childNodes],t=document.createElement('div');t.className='face';lab.style.minHeight=box.style.minHeight='';
 lab.replaceChildren(t);let m=0;for(const e of R.es){t.innerHTML='<div class="pic"></div>'+card(e).replace(/<small>.*<\/small>/,'')+(R.line?'<small>&nbsp;</small>':'');m=Math.max(m,lab.offsetHeight)}lab.replaceChildren(...kids);lab.style.minHeight=m+1+'px';
 if(R.all)return;const was=R.secs.map(s=>s.classList.contains('folded'));let b=0;
 R.secs.forEach((s,g)=>{R.secs.forEach((q,i)=>q.classList.toggle('folded',i!==g));b=Math.max(b,box.offsetHeight)});R.secs.forEach((s,i)=>s.classList.toggle('folded',was[i]));box.style.minHeight=b+1+'px'}
/* no screen may need scrolling: a strip that does not fit over the buttons loses the portrait, and then what is told of the kind */
function fit(R){const p=R.lab.parentNode,over=()=>p.getBoundingClientRect().top<8;p.classList.remove('nopic','nolore');size(R);if(over()){p.classList.add('nopic');size(R);if(over()){p.classList.add('nolore');size(R)}}}
const watched=new Map();
function watch(R){const p=R.lab.parentNode;if(!watched.has(p)){let tm=0;const soon=()=>{clearTimeout(tm);tm=setTimeout(()=>fit(watched.get(p)),150)};
  if(typeof ResizeObserver==='function')new ResizeObserver(soon).observe(p);addEventListener('resize',soon);document.fonts?.ready.then(soon)}watched.set(p,R)}
/* the kind the eye is sent to, or is looking at (what: its state in visit.js), marked in its list */
export function mark(e,what){if(e===lit&&what===doing)return;const other=e!==lit;lit=e;doing=what;for(const R of rows.values()){R.li.forEach((li,i)=>li.classList.toggle('at',!!e&&R.es[i]===e));if(other&&R.es.includes(e))show(R,e,true)}again()}
/* THE CAPTION: what the eye is on its way to, by a click or by itself. It fades in as the eye sets off, loses its "Going to see" when it is there, and fades out some seconds after, without the mouse:
   it tells what the picture is about to show. Another kind on the way: the one fades out before the other comes */
const cap=real?$('cap'):null;let shown=null,lastGo=0,gone=0;
/* t: the page's time, in seconds */
export function caption(e,ph,t){if(!cap)return;const on=cap.classList.contains('on');if(e&&ph==='go')lastGo=t;
 const aim=e&&(ph==='go'||e===shown&&t-lastGo<6)?e:null;
 if(aim===shown){if(aim&&!on&&t>gone)cap.classList.add('on');if(aim)cap.classList.toggle('there',ph!=='go');return}
 if(on){cap.classList.remove('on');gone=t+1.5;return}
 if(t<gone)return;shown=aim;if(aim){cap.classList.remove('there');cap.innerHTML=`<small>Going to see</small><b>${aim.name}</b>`;cap.classList.add('on')}}
/* what is worth knowing of it (lore.js). A last line only where a click would not do what is expected: no place to see it from is known yet, or there is none; and for a finger,
   whose first tap only put the kind on the label. That a click on a name sends the eye needs no telling (the owner, 2026-12-18), and the caption says when it is on its way */
function card(e){const say=e.go===null?'Looking for a place to see it from…':!e.go?'No place here shows it well':touch()&&e!==lit?'Tap, and the eye goes there':'';
 return`<h4>${e.name}</h4><i>${e.latin}</i><p>${LORE.get(e.name)||''}</p>${say&&`<small>${say}</small>`}`}

/* THE CARD of a name that was clicked: the strip is gone then, and the card stands over the buttons (side) while the eye goes there. The buttons have none: they say what they do,
   and their keys are in the panel of the keys (the owner, 2026-12-18) */
const tip=$('tip'),body=$('tipbody');let on=null,timer=0,left=0,stays=false;   /* stays: the card of a name that was clicked; it does not go when the mouse leaves the name */
const touch=()=>document.body.classList.contains('touch'),isOpen=()=>document.querySelector('.panel.open');const hints=new Map();
function again(){for(const R of rows.values())label(R);if(!on)return;const h=hints.get(on);body.innerHTML=h.text();place(h.side)}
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
 if(!side)el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')point(el)});el.addEventListener('pointerleave',()=>{if(!stays)point(null)});
 if(!side)el.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))point(el)});el.addEventListener('focusout',()=>{if(!stays)point(null)});
 el.addEventListener('click',()=>{point(null);if(side){left=performance.now();point(el);stays=true}})}

/* a finger or a mouse: what was used last. The words and the sizes on the page go by it */
if(real){const by=t=>document.body.classList.toggle('touch',t);by(matchMedia('(hover:none) and (pointer:coarse)').matches);
 for(const t of ['pointerdown','pointermove'])addEventListener(t,e=>{if(e.pointerType)by(e.pointerType==='touch');if(t==='pointerdown'&&on&&!e.target.closest?.('.cols li'))point(null)},{capture:true,passive:true});
 if(!document.documentElement.requestFullscreen)document.querySelector('[data-press=f]').style.display='none';   /* an iPhone has none */}
