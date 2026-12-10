// First Life, the story: what a line of the chronicle is worth, to the camera and on the picture, and the sentence that closes a story. No DOM, no camera, no clock of
// its own, and it never changes S or calls S.R: game.js uses it for what it shows, tools/harness.js for counting the same.
// The harness reads this file without its import line and without its export line, so those two stay one line each, the first and the last.
import {KIND,STEPW} from './sim.js';

/* What a first weighs comes from the simulation: STEPW for a step, KIND[k][2] for a kind. KIND[k][3] puts some kinds in a group whose
   very first weighs 3 whoever it is: plants of the sea, plants of the land, animals of the land, life of the air, forests, swimmers. */
const kindW=k=>KIND[k]?KIND[k][2]:1;
/* the kind a line of news is about: its lineage's, or when that is gone already, the kind that was new at that tick */
function kindAt(S,l){const s=S.sp.find(q=>q.id===l.id);return s?s.kind:l.c==='kind'&&Object.keys(S.kinds).find(q=>S.kinds[q]===l.t)||''}
function weigh(S,l,kd){let w=1;
 if(l.c==='mile'){w=2;for(const g in S.innBy)if(S.innBy[g]===l.id&&S.innFirst[g]===l.t)w=STEPW[g]||1}
 if(kd&&S.kinds[kd]===l.t&&KIND[kd]){w=Math.max(w,kindW(kd));const gr=KIND[kd][3];if(gr){let first=true;for(const q in S.kinds)if(q!==kd&&KIND[q]&&KIND[q][3]===gr&&S.kinds[q]<l.t)first=false;if(first)w=3}}
 return w}

/* ---------- captions ----------
   Every line goes into the chronicle (the field notes). Few go on the picture, because text on it calls the eye away from work:
   a first of weight 3, a change of the air, a meteor or an eruption of magnitude CAP_BIG and up (its line carries m), a mass dying.
   Nothing about a lineage that is gone, no hunts, no small events. A new chapter is told by the legend and is not a line of news.
   capWorth: 0 the field notes only, 1 a caption when there is room for one, 2 a caption whatever came before it. */
const CAP_GAP=300,CAP_WAIT=180,CAP_BIG=.6;
function capWorth(S,l){
 if(l.c==='after')return/^A mass extinction/.test(l.s)?2:0;
 if(l.c==='air')return 1;
 if(l.c==='event')return l.m>=CAP_BIG?1:0;
 if(l.c==='mile'||l.c==='kind')return weigh(S,l,kindAt(S,l))>=3?1:0;
 return 0}
/* Room for a caption: CAP_GAP seconds at least between two. One that would have to wait longer than CAP_WAIT is dropped, and no more
   than one is kept waiting: there is no queue. The seconds are the caller's (the game's clock, the harness's ticks as seconds).
   now: may a caption of worth w show at this moment? If so the moment is noted.
   ask: the same, and a caption x that may not is kept if its turn comes soon enough and none is waiting already.
   take: the caption that was kept, once there is room for it. */
function capGate(){let last=-1e9,kept=null;
 const open=sec=>sec-last>=CAP_GAP;
 return{
  now(w,sec){if(!w||w<2&&!open(sec))return false;last=sec;return true},
  ask(w,sec,x){if(this.now(w,sec))return true;if(w&&!kept&&last+CAP_GAP-sec<=CAP_WAIT)kept={x,by:sec+CAP_WAIT};return false},
  take(sec){if(!kept)return null;if(open(sec)){const x=kept.x;kept=null;last=sec;return x}if(sec>kept.by)kept=null;return null}}}

/* ---------- the close ----------
   When a story is over (over in sim.js) one caption closes it: how far this world came, in a sentence or two taken from what happened.
   closing reads it off the world as it stands. The world stands still from then on, so the sentence is the same whenever it is asked
   for: at the end, when a finished world is opened again, in the field notes.
   How far: the furthest of what is alive at the end (minds, the air, animals on land, plants on land, animals, plants of the sea, cells),
   named by the kind there is most of. Then how many live at the close, with up to three kinds of this world's own cast (its trees or
   other land plants, its land animals, its sea animals: of each the kind there is most of), under which sky, after what, and how many are gone. */
const NUMW=['no','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'],numw=n=>NUMW[n]||String(n);
const BORN={vent:'at a vent in the deep',ice:'in brine under the ice',pool:'in a tidal pool',sea:'in the sunlit shallows'};
const CHEMFAR=['loose atoms on the currents','atoms that bond','molecules that gather','reactions that feed themselves','chains that copy chains','membranes that close around them'];
function closing(S){
 if(S.lifeT<0)return`No life began here. The chemistry came as far as ${CHEMFAR[Math.min(5,S.chem)]}, and the sea goes on trying.`;
 const born=BORN[S.origin]||'in the sea',twice=S.chapN.again!==undefined,L=S.sp.filter(s=>s.est);
 if(!S.alive||!L.length)return`Life began ${born} and was lost again. The chemistry has started over, and the sea goes on trying.`;
 /* of the living that fit, the kind there is most of, in the plural */
 const most=f=>{const t={};let b='',bt=0;for(const s of L)if(KIND[s.kind]&&f(KIND[s.kind],s)){const v=t[s.kind]=(t[s.kind]||0)+s.tot;if(v>bt){bt=v;b=s.kind}}return b},nm=k=>KIND[k][0];
 const mind=most(k=>k[1]===8),air=most(k=>k[1]===7),walk=most(k=>k[1]===6),green=most(k=>k[1]===3||k[3]===2||k[3]===5),beast=most(k=>(k[1]===4||k[1]===5)&&k[2]>1),weed=most(k=>(k[1]===2||k[1]===0)&&k[2]>1);
 const far=mind?(mind==='thinker'?'thinkers that '+(S.o2>.08?'keep fires burning at night':'hang out lights against the dark'):mind==='seamind'?'reef minds that tend gardens of light on the sea floor':'sky minds that signal to their kind with lights')
  :air?`the sky, home now to ${nm(air)}`
  :walk?`the land, home now to ${nm(walk)}${green?' among the '+nm(green):''}`
  :green?`the land, where ${nm(green)} grow and no animal has followed yet`
  :beast?`animals: the sea is home to ${nm(beast)}`
  :weed?`the first gardens of the sea, ${nm(weed)}`
  :`${nm(most(()=>true))}, too small to see`;
 const n=L.length,dy=S.chap.filter(c=>c.k==='dying').length,ice=S.chap.filter(c=>c.k==='ice').length,
  sky=S.o2>.08?'an oxygen sky':S.ch4>.08?'a methane haze':'the thin air the planet began with',
  past=[dy&&(dy>1?numw(dy)+' great dyings':'a great dying'),ice&&(ice>1?numw(ice)+' long winters':'a long winter')].filter(Boolean).join(' and '),
  gone=S.innFirst.mind!==undefined&&!mind?', the first minds among them':'',
  cast=[most(k=>k[3]===5)||green,walk,most(k=>k[1]===5)||beast].filter((k,i,a)=>k&&a.indexOf(k)===i&&!far.includes(nm(k))).map(nm),
  among=cast.length?`, ${cast.length>1?cast.slice(0,-1).join(', ')+' and ':''}${cast[cast.length-1]} among them,`:'';
 return`Life began ${twice?'more than once here, the last time ':''}${born}${twice?',':''} and came as far as ${far}. At the close ${numw(n)} lineage${n>1?'s'+among+' live':' lives'} under ${sky}${past?', after '+past:''}; ${S.extinct?numw(S.extinct)+(S.extinct>1?' others':' other')+' came and went'+gone:'none has been lost'}.`}

export{kindW,kindAt,weigh,capWorth,capGate,closing,CAP_GAP,CAP_WAIT,CAP_BIG};
