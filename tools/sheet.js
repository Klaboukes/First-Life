// Sheets of the line-up, for looking at how kinds are painted (the kind skill, sections 2 and 6). For the pane's console, in a world where nothing hides them
// (PW.another(7,{biome:'tundra',layout:'plain',season:'summer'}), level ground found with PW.paint.H):
//   const S=await import('/tools/sheet.js');
//   await S.sheet('cats-before',['lynx','bobcat','cheetah'],x,z)       one row for each kind: from the side and from before at 250 px, and both at 60 px with a three-quarter view at 120
//   await S.strip('hare-walk','brownhare',x,z,{n:8,v:.6})              one kind walking on, n frames across one stride, from the side
//   await S.poses('lynx-poses','lynx',x,z)                             one kind: head up, grazing, from above, from behind, at a walk
// Each kind stands alone when it is taken, so that no neighbour is in its picture; px is the height at its shoulder on a screen 768 high, through the long lens (8 degrees). The sheet is
// written by the server (tools/serve.py) as <name>.jpg outside the repo; the call gives the path back. o: h (which way they face), up (how steeply the eye looks down, radians: .17),
// graze, sit (it sits up, if its kind does: give sec 5, it takes that long), px (250: the large pictures), hi (the eye aims that much of its height higher), male, lens, sec (how long each stands
// before it is taken: 1.5), kinds (o.kinds[key] = options for that kind alone). poses with sit: the last picture is of it sitting up, not with its head down.
import {SEA} from '/world.js';
const PW=window.PW,cv=()=>PW.paint.debug.renderer.domElement,TAN=d=>Math.tan(d*Math.PI/360);
/* what of a kind stands px high: a four-legged animal's height at the shoulder, a wader's height (a small one's length), the length of a bird on the water, the span of one in the air;
   and where its middle is: [size, x, y, z] */
function mid(a,d,hi){const f=d.form,S=(d.size||d.span)*(a.s||1),c=Math.cos(a.h),s=Math.sin(a.h);
 if(f==='flock'||f==='soar')return[S,a.x,a.y+S*(hi||0),a.z];
 if(f==='swim')return[S,a.x,SEA+S*(.1+(hi||0)),a.z];
 if(f==='wader')return[S,a.x+c*S*.05,a.by+S*(.45+(hi||0)),a.z+s*S*.05];
 const L=(d.len||1)*S;return[S,a.x+c*(L*.1+S*.1),(a.by!==undefined?a.by:a.y)+S*(.52+(hi||0)),a.z+s*(L*.1+S*.1)]}
/* the eye before one animal: az from its heading (0 from before, PI/2 from its side, on the sunny one), up above level (less than 0: from below), so far off that it stands px high */
function aim(a,d,az,up,px,lens,hi){const [S,tx,ty,tz]=mid(a,d,hi),sun=PW.paint.SUNH,c=Math.cos(a.h),s=Math.sin(a.h),sg=(-s*sun[0]+c*sun[2])>=0?1:-1,an=a.h+sg*az,
  dist=S*768/(px*2*TAN(lens)),x=tx+Math.cos(an)*Math.cos(up)*dist,z=tz+Math.sin(an)*Math.cos(up)*dist,y=ty+Math.sin(up)*dist;
 PW.look(x,y,z,Math.atan2(tx-x,-(tz-z)),Math.atan2(ty-y,Math.hypot(tx-x,tz-z)),lens)}
function take(g,X,Y,w,h){PW.paint.render(PW.now,0);const c=cv();g.drawImage(c,(c.width-w)/2,(c.height-h)/2,w,h,X,Y,w,h)}
function label(g,t,X,Y,big){g.font=(big?'bold 15px':'12px')+' sans-serif';const w=g.measureText(t).width;g.fillStyle='rgba(0,0,0,.55)';g.fillRect(X,Y,w+8,big?20:16);g.fillStyle='#fff';g.fillText(t,X+4,Y+(big?15:12))}
async function send(c,name){const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));return(await fetch('/shot?name='+encodeURIComponent(name),{method:'POST',body:blob})).text()}
/* one kind alone in the line-up. A bird on the water with feed (upend, dabble, dive, scoop) feeds so; alt: how high over the ground a bird in the air holds (parade's up) */
const one=(k,x,z,o)=>{const q={...o,...((o.kinds||{})[k]||{})},a=PW.census.parade([k],x,z,{h:q.h||0,graze:q.graze,sit:q.sit,male:q.male,walk:q.walk,v:q.v,wet:q.wet,up:q.alt,s:q.s})[0];
 /* a bird on the water takes its first stroke before it can be told what to do: to feed, or (walk) to paddle straight on */
 if(a.g!==undefined&&(q.feed||q.walk)){PW.run(.1,15);if(a.tr!==undefined){if(q.feed){a.fm=q.feed;a.kk=0;a.gt=0}else{a.st=1;a.t=0;a.tx=a.x+Math.cos(a.h)*1e4;a.tz=a.z+Math.sin(a.h)*1e4}}}
 PW.run(q.walk?4:(q.sec||1.5),15);return a};
export async function sheet(name,keys,x,z,o={}){const lens=o.lens||8,W1=660,W2=320,W3=250,RH=400,c=document.createElement('canvas'),F=await import('/nature.js');
 c.width=W1+W2+W3;c.height=RH*keys.length;const g=c.getContext('2d');g.fillStyle='#222';g.fillRect(0,0,c.width,c.height);
 keys.forEach((k,i)=>{const d=F.FAUNA[k];if(!d)return;const a=one(k,x,z,o),Y=i*RH,q={...o,...((o.kinds||{})[k]||{})},air=d.form==='flock'||d.form==='soar';
  /* a bird in the air is seen from a little below, and its fifth picture is from under it: its outline */
  const up=q.up===undefined?(air?-.3:.17):q.up,hi=q.hi!==undefined?q.hi:q.sit?.3:0,px=q.px||250;aim(a,d,Math.PI/2,up,px,lens,hi);take(g,0,Y,W1,RH);aim(a,d,0,up,px,lens,hi);take(g,W1,Y,W2,RH);
  aim(a,d,Math.PI/2,up,60,lens,hi);take(g,W1+W2,Y,W3,110);aim(a,d,0,up,60,lens,hi);take(g,W1+W2,Y+110,W3,110);aim(a,d,air?Math.PI/2:Math.PI/4,air?-1.25:up,120,lens,hi);take(g,W1+W2,Y+220,W3,180);
  label(g,d.name+' ('+d.latin+'), '+(d.size||d.span)+' m'+(q.male===false?' · female':'')+(q.note?' · '+q.note:''),6,Y+6,1);label(g,'side '+px+' px',6,Y+RH-22);label(g,'front '+px,W1+6,Y+RH-22);label(g,'side 60',W1+W2+6,Y+4);label(g,'front 60',W1+W2+6,Y+114);label(g,air?'from below at 120':'3/4 at 120',W1+W2+6,Y+224);
  g.strokeStyle='#000';g.strokeRect(0,Y,c.width,RH)});
 return send(c,name)}
/* one kind walking on (o.v m/s, else its own pace by amble), n frames spread over o.span seconds (else one stride at its pace), from the side at px (200) */
export async function strip(name,k,x,z,o={}){const F=await import('/nature.js'),d=F.FAUNA[k],n=o.n||8,px=o.px||200,lens=o.lens||8,cw=Math.round(px*2.5),ch=Math.round(px*1.7),cols=o.cols||4,rows=Math.ceil(n/cols),c=document.createElement('canvas');
 c.width=cw*cols;c.height=ch*rows;const g=c.getContext('2d'),a=one(k,x,z,{...o,walk:1}),span=o.span||((d._b&&d._b.str||.9)*d.size/Math.max(a.v,.05)),fps=120,st=Math.max(1,Math.round(span/n*fps));
 for(let i=0;i<n;i++){aim(a,d,o.az===undefined?Math.PI/2:o.az,o.up===undefined?.12:o.up,px,lens);take(g,(i%cols)*cw,(i/cols|0)*ch,cw,ch);label(g,(i*st/fps).toFixed(2)+' s',(i%cols)*cw+4,(i/cols|0)*ch+ch-20);for(let j=0;j<st;j++)PW.run(1/fps,fps)}
 label(g,d.name+' walking at '+a.v.toFixed(2)+' m/s, '+n+' frames over '+span.toFixed(2)+' s'+(o.note?' · '+o.note:''),6,6,1);return send(c,name)}
/* one kind in what it does: head up from the side and three quarters, grazing, from above, from behind, from before */
export async function poses(name,k,x,z,o={}){const F=await import('/nature.js'),d=F.FAUNA[k],px=o.px||200,lens=o.lens||8,cw=Math.round(px*2.5),ch=Math.round(px*1.8),c=document.createElement('canvas');c.width=cw*3;c.height=ch*2;const g=c.getContext('2d');
 const V=[['side',Math.PI/2,.12,0],['three quarters',Math.PI/4,.17,0],['from before',0,.12,0],['from above',Math.PI/2,.8,0],['from behind',Math.PI*.8,.17,0],o.sit?['sits up',Math.PI/2,.12,0,1]:['head down',Math.PI/2,.12,1]];
 V.forEach((v,i)=>{const a=one(k,x,z,{...o,graze:v[3],sit:v[4],sec:v[4]?5:o.sec});aim(a,d,v[1],v[2],px,lens,v[4]?.3:0);take(g,(i%3)*cw,(i/3|0)*ch,cw,ch);label(g,v[0],(i%3)*cw+4,(i/3|0)*ch+ch-20)});
 label(g,d.name+(o.note?' · '+o.note:''),6,6,1);return send(c,name)}
