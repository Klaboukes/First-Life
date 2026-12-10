// First Life, the story: what a line of the chronicle is worth, to the camera and on the picture. No DOM, no camera, no clock of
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

export{kindW,kindAt,weigh,capWorth,capGate,CAP_GAP,CAP_WAIT,CAP_BIG};
