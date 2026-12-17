// Sheets of the line-up, for looking at how kinds are painted (the kind skill, sections 2 and 6). For the pane's console, in a world where nothing hides them
// (PW.another(7,{biome:'tundra',layout:'plain',season:'summer'}), level ground found with PW.paint.H):
//   const S=await import('/tools/sheet.js');
//   await S.sheet('cats-before',['lynx','bobcat','cheetah'],x,z)       one row for each kind: from the side and from before at 250 px, and both at 60 px with a three-quarter view at 120
//   await S.strip('hare-walk','brownhare',x,z,{n:8,v:.6})              one kind walking on, n frames across one stride, from the side
//   await S.poses('lynx-poses','lynx',x,z)                             one kind: head up, grazing, from above, from behind, at a walk
// Each kind stands alone when it is taken, so that no neighbour is in its picture; px is the height at its shoulder on a screen 768 high, through the long lens (8 degrees). The sheet is
// written by the server (tools/serve.py) as <name>.jpg outside the repo; the call gives the path back. A bird on the water is px long; one in the air px from tip to tip, and its large picture is
// from below (its outline), its wings level. o: h (which way they face), up (how steeply the eye looks down, radians: .17),
// graze, sit (it sits up, if its kind does: give sec 5, it takes that long), px (250: the large pictures), hi (the eye aims that much of its height higher), male, lens, sec (how long each stands
// before it is taken: 1.5), kinds (o.kinds[key] = options for that kind alone). poses with sit: the last picture is of it sitting up, not with its head down.
// What swims (since step 29), in a world under water (PW.another(7,{biome:'reef',layout:'bank',sky:'noon'})): a fish, a seal, a turtle, a ray, a jellyfish, and a whale or a dolphin whole (parade swims it as a
// fish there), each px long (a turtle or a ray from before: px from tip to tip; a jellyfish: its bell), hung o.alt over the floor (12) and made no larger than 2 m (o.big: as it is), so that the eye is never
// far off; the water between is made clear for the sheet (o.haze). The third small picture of a turtle, a ray or a jellyfish is from above. In a world on land a whale or a dolphin is at the surface:
//   await S.watch('leap','dolphin',x,z,{leap:1,on:'entry',at:[-.3,.1,.5,1.1,1.8]})   frames about a moment: 'entry' where a leaping dolphin falls back, 'rise' where a whale comes up to breathe (seconds from it)
import {SEA} from '/src/world/world.js';
const PW=window.PW,cv=()=>PW.paint.debug.renderer.domElement,TAN=d=>Math.tan(d*Math.PI/360);
/* what of a kind stands px high: a four-legged animal's height at the shoulder, a wader's height (a small one's length), the length of a bird on the water, the span of one in the air;
   and where its middle is: [size, x, y, z] */
const SEAF={school:1,glide:1,jelly:1},CET={whale:1,dolphin:1},sea=d=>SEAF[d.form]||CET[d.form];
function mid(a,d,hi,az){const f=d.form,S=(d.size||d.span)*(a.s||1),c=Math.cos(a.h),s=Math.sin(a.h);
 if(CET[f]&&!PW.W.under)return[S,a.P[15],SEA+S*(.03+(hi||0)),a.P[17]];
 if(f==='glide')return[Math.abs(Math.sin(az))>.5?S*.7:S,a.x,a.y+S*(hi||0),a.z];
 if(f==='jelly')return[S*1.6,a.x,a.y-S*(.45-(hi||0)),a.z];
 if(sea(d))return[S,a.x,a.y+S*(hi||0),a.z];
 if(f==='flock'||f==='soar')return[S,a.x,a.y+S*(hi||0),a.z];
 if(f==='swim')return[S,a.x,SEA+S*(.1+(hi||0)),a.z];
 if(f==='wader')return[S,a.x+c*S*.05,a.by+S*(.45+(hi||0)),a.z+s*S*.05];
 const L=(d.len||1)*S;return[S,a.x+c*(L*.1+S*.1),(a.by!==undefined?a.by:a.y)+S*(.52+(hi||0)),a.z+s*(L*.1+S*.1)]}
/* the eye before one animal: az from its heading (0 from before, PI/2 from its side, on the sunny one), up above level (less than 0: from below), so far off that it stands px high */
function aim(a,d,az,up,px,lens,hi){const [S,tx,ty,tz]=mid(a,d,hi,az),sun=PW.paint.SUNH,c=Math.cos(a.h),s=Math.sin(a.h),sg=(-s*sun[0]+c*sun[2])>=0?1:-1,an=a.h+sg*az,
  dist=S*768/(px*2*TAN(lens)),x=tx+Math.cos(an)*Math.cos(up)*dist,z=tz+Math.sin(an)*Math.cos(up)*dist,y=ty+Math.sin(up)*dist;
 PW.look(x,y,z,Math.atan2(tx-x,-(tz-z)),Math.atan2(ty-y,Math.hypot(tx-x,tz-z)),lens)}
function take(g,X,Y,w,h){PW.paint.render(PW.now,0);const c=cv();g.drawImage(c,(c.width-w)/2,(c.height-h)/2,w,h,X,Y,w,h)}
function label(g,t,X,Y,big){g.font=(big?'bold 15px':'12px')+' sans-serif';const w=g.measureText(t).width;g.fillStyle='rgba(0,0,0,.55)';g.fillRect(X,Y,w+8,big?20:16);g.fillStyle='#fff';g.fillText(t,X+4,Y+(big?15:12))}
async function send(c,name){const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));return(await fetch('/shot?name='+encodeURIComponent(name),{method:'POST',body:blob})).text()}
/* one kind alone in the line-up. A bird on the water with feed (upend, dabble, dive, scoop) feeds so; alt: how high over the ground a bird in the air holds (parade's up) */
const one=(k,x,z,o)=>{const q={...o,...((o.kinds||{})[k]||{})},d0=PW.census.kinds[k],wet=d0&&sea(d0)&&PW.W.under,
  a=PW.census.parade([k],x,z,{h:q.h||0,graze:q.graze,sit:q.sit,male:q.male,walk:q.walk,v:q.v,wet:q.wet,up:wet&&q.alt===undefined?12:q.alt,s:wet&&!q.big&&!q.s?Math.min(1,2/(d0.size||d0.span)):q.s,leap:q.leap})[0];
 /* a bird on the water takes its first stroke before it can be told what to do: to feed, or (walk) to paddle straight on */
 if(a.g!==undefined&&(q.feed||q.walk)){PW.run(.1,15);if(a.tr!==undefined){if(q.feed){a.fm=q.feed;a.kk=0;a.gt=0}else{a.st=1;a.t=0;a.tx=a.x+Math.cos(a.h)*1e4;a.tz=a.z+Math.sin(a.h)*1e4}}}
 PW.run(q.walk?4:(q.sec||1.5),15);
 /* a bird in the air is taken with its wings level, in the middle of the stroke down (beat: where in the beat, 0 the top), or its outline changes from picture to picture */
 if(a.cl!==undefined&&a.am!==undefined&&!q.walk){const want=q.beat===undefined?.3:q.beat;for(let i=0;i<400;i++){const p=a.cl-Math.floor(a.cl);if(Math.abs(p-want)<.03)break;PW.run(1/240,240)}}
 return a};
/* under water the water between the eye and the animal is made clear while a sheet is taken: through it a fish 60 px long would be a shade of blue */
const clear=o=>{const U=PW.paint.debug.U,h=U.uHaze.value;if(PW.W.under)U.uHaze.value=o.haze||.0005;return()=>{U.uHaze.value=h}};
export async function sheet(name,keys,x,z,o={}){const back=clear(o),lens=o.lens||8,W1=660,W2=320,W3=250,RH=400,c=document.createElement('canvas'),F=await import('/src/world/nature.js');
 c.width=W1+W2+W3;c.height=RH*keys.length;const g=c.getContext('2d');g.fillStyle='#222';g.fillRect(0,0,c.width,c.height);
 keys.forEach((k,i)=>{const d=F.FAUNA[k];if(!d)return;const q={...o,...((o.kinds||{})[k]||{})},air=d.form==='flock'||d.form==='soar',Y=i*RH;
  /* a bird in the air holds so high that the eye under it, where it is 60 px wide, is over the ground still */
  const a=one(k,x,z,air&&q.alt===undefined?{...o,alt:Math.max(20,d.span*768/(120*TAN(lens))*.96+6)}:o);
  const wet=sea(d),over=d.form==='glide'||d.form==='jelly';
  const up=q.up===undefined?(air?-.3:wet?.08:.17):q.up,hi=q.hi!==undefined?q.hi:q.sit?.3:0,px=q.px||250,name=d.name+' ('+d.latin+'), '+(d.size||d.span)+' m'+(q.male===false?' · female':'')+(q.note?' · '+q.note:'');
  /* a bird in the air is known by its outline from below: that is its large picture (px from tip to tip), then from the side, a little from below; small: both at 60 px, and from before at 120 */
  if(air){const B=-1.25;aim(a,d,Math.PI/2,B,px,lens,hi);take(g,0,Y,W1,RH);aim(a,d,Math.PI/2,up,px,lens,hi);take(g,W1,Y,W2,RH);
   aim(a,d,Math.PI/2,B,60,lens,hi);take(g,W1+W2,Y,W3,110);aim(a,d,Math.PI/2,up,60,lens,hi);take(g,W1+W2,Y+110,W3,110);aim(a,d,0,up,120,lens,hi);take(g,W1+W2,Y+220,W3,180);
   label(g,name,6,Y+6,1);label(g,'from below '+px+' px',6,Y+RH-22);label(g,'side '+px,W1+6,Y+RH-22);label(g,'below 60',W1+W2+6,Y+4);label(g,'side 60',W1+W2+6,Y+114);label(g,'from before at 120',W1+W2+6,Y+224);g.strokeStyle='#000';g.strokeRect(0,Y,c.width,RH);return}
  aim(a,d,Math.PI/2,up,px,lens,hi);take(g,0,Y,W1,RH);aim(a,d,0,up,px,lens,hi);take(g,W1,Y,W2,RH);
  aim(a,d,Math.PI/2,up,60,lens,hi);take(g,W1+W2,Y,W3,110);aim(a,d,0,up,60,lens,hi);take(g,W1+W2,Y+110,W3,110);aim(a,d,over?Math.PI/2:Math.PI/4,over?1.1:up,120,lens,hi);take(g,W1+W2,Y+220,W3,180);
  label(g,name,6,Y+6,1);label(g,'side '+px+' px',6,Y+RH-22);label(g,'front '+px,W1+6,Y+RH-22);label(g,'side 60',W1+W2+6,Y+4);label(g,'front 60',W1+W2+6,Y+114);label(g,over?'from above at 120':'3/4 at 120',W1+W2+6,Y+224);
  g.strokeStyle='#000';g.strokeRect(0,Y,c.width,RH)});
 back();return send(c,name)}
/* a whale or a dolphin at the surface (a world on land, deep water at x, z), from the side and a little above: frames about a moment, o.at seconds from it. o.on: 'entry' a leaping dolphin's snout goes
   back into the water (give leap:1), 'rise' a whale's back comes out after a dive; px: how long the animal is on the picture (160), up: how steeply the eye looks down (.2), cols */
export async function watch(name,k,x,z,o={}){const F=await import('/src/world/nature.js'),d=F.FAUNA[k],at=o.at||[-.3,.1,.5,1.1,1.8],px=o.px||160,lens=o.lens||8,cw=o.cw||420,ch=o.ch||300,cols=o.cols||at.length,c=document.createElement('canvas'),fps=30;
 c.width=cw*cols;c.height=ch*Math.ceil(at.length/cols);const g=c.getContext('2d'),a=one(k,x,z,{...o,sec:.1}),L=d.size,pre=Math.max(0,-Math.min(...at)),ring=[],keep=Math.ceil(pre*fps)+2;
 let fix=null,held=false;   /* the eye goes with the animal until the moment, and stays where it stood then (o.follow: it goes on with it) */
 const snap=()=>{if(!held||o.follow){aim(a,d,o.az===undefined?Math.PI/2:o.az,o.up===undefined?.2:o.up,px,lens,o.hi||0);fix={...PW.cam}}else PW.look(fix.x,fix.y,fix.z,fix.yaw,fix.pitch,fix.fov);PW.paint.render(PW.now,0);const s=document.createElement('canvas');s.width=cw;s.height=ch;const cn=cv();s.getContext('2d').drawImage(cn,(cn.width-cw)/2,(cn.height-ch)/2,cw,ch,0,0,cw,ch);return s};
 /* on to the moment, keeping the last frames before it */
 let air=false,down=0,t0=-1;for(let i=0;i<fps*400&&t0<0;i++){PW.run(1/fps,fps);if(pre){ring.push(snap());if(ring.length>keep)ring.shift()}
  if(o.on==='rise'){if(a.top<SEA-.3)down+=1/fps;else if(a.top>SEA+.02){if(down>(o.down||6))t0=i;down=0}}
  else if(o.on==='dive'){if(a.P[31]>SEA+L*.04&&a.P[1]<SEA-L*.05)t0=i}   /* the tips of the flukes are out and the snout is well under: a deep dive */
  else{if(a.P[16]>SEA+L*.12)air=true;if(air&&a.P[1]<SEA+.02&&a.P[4]<a.P[1]+1&&a.F[1]<0)t0=i}}
 if(!fix)snap();held=true;
 const shots=[];for(const t of at)if(t<=0)shots.push([t,ring[Math.max(0,ring.length-1+Math.round(t*fps))]||snap()]);let now=0;
 for(const t of at)if(t>0){const n=Math.round((t-now)*fps);for(let j=0;j<n;j++)PW.run(1/fps,fps);now+=n/fps;shots.push([t,snap()])}
 shots.forEach(([t,s],i)=>{const X=(i%cols)*cw,Y=(i/cols|0)*ch;g.drawImage(s,X,Y);label(g,(t>0?'+':'')+t.toFixed(1)+' s',X+4,Y+ch-20)});
 label(g,d.name+(o.note?' · '+o.note:''),6,6,1);return send(c,name)}
/* one kind walking on (o.v m/s, else its own pace by amble), n frames spread over o.span seconds (else one stride at its pace), from the side at px (200) */
export async function strip(name,k,x,z,o={}){const F=await import('/src/world/nature.js'),d=F.FAUNA[k],n=o.n||8,px=o.px||200,lens=o.lens||8,cw=Math.round(px*2.5),ch=Math.round(px*1.7),cols=o.cols||4,rows=Math.ceil(n/cols),c=document.createElement('canvas');
 c.width=cw*cols;c.height=ch*rows;const g=c.getContext('2d'),a=one(k,x,z,{...o,walk:1}),span=o.span||((d._b&&d._b.str||.9)*d.size/Math.max(a.v,.05)),fps=120,st=Math.max(1,Math.round(span/n*fps));
 for(let i=0;i<n;i++){aim(a,d,o.az===undefined?Math.PI/2:o.az,o.up===undefined?.12:o.up,px,lens);take(g,(i%cols)*cw,(i/cols|0)*ch,cw,ch);label(g,(i*st/fps).toFixed(2)+' s',(i%cols)*cw+4,(i/cols|0)*ch+ch-20);for(let j=0;j<st;j++)PW.run(1/fps,fps)}
 label(g,d.name+' walking at '+a.v.toFixed(2)+' m/s, '+n+' frames over '+span.toFixed(2)+' s'+(o.note?' · '+o.note:''),6,6,1);return send(c,name)}
/* one kind in what it does: head up from the side and three quarters, grazing, from above, from behind, from before */
export async function poses(name,k,x,z,o={}){const F=await import('/src/world/nature.js'),d=F.FAUNA[k],px=o.px||200,lens=o.lens||8,cw=Math.round(px*2.5),ch=Math.round(px*1.8),c=document.createElement('canvas');c.width=cw*3;c.height=ch*2;const g=c.getContext('2d');
 const V=[['side',Math.PI/2,.12,0],['three quarters',Math.PI/4,.17,0],['from before',0,.12,0],['from above',Math.PI/2,.8,0],['from behind',Math.PI*.8,.17,0],o.sit?['sits up',Math.PI/2,.12,0,1]:['head down',Math.PI/2,.12,1]];
 V.forEach((v,i)=>{const a=one(k,x,z,{...o,graze:v[3],sit:v[4],sec:v[4]?5:o.sec});aim(a,d,v[1],v[2],px,lens,v[4]?.3:0);take(g,(i%3)*cw,(i/3|0)*ch,cw,ch);label(g,v[0],(i%3)*cw+4,(i/3|0)*ch+ch-20)});
 label(g,d.name+(o.note?' · '+o.note:''),6,6,1);return send(c,name)}
/* birds in the air as the eye has them from o.dist metres (60): a column for each kind, each picture as large as it stands on a screen 1080 high. From below through the eye's own lens (50
   degrees) and, under that, the same picture o.zoom (5) times enlarged; then from below and from the side through the lens drawn in as far as the eye draws it in by itself (o.z: 8 times, OWN.zmax in
   visit.js). What is painted of a bird goes by how large it stands on the picture, so this is what the eye gets there */
export async function far(name,keys,x,z,o={}){const F=await import('/src/world/nature.js'),dist=o.dist||60,zoom=o.zoom||5,Z=o.z||8,T25=TAN(50),long=Math.atan(T25/Z)*360/Math.PI,CW=300,CH=250,c=document.createElement('canvas');c.width=CW*keys.length;c.height=CH*4+24;
 const g=c.getContext('2d');g.fillStyle='#222';g.fillRect(0,0,c.width,c.height);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 keys.forEach((k,i)=>{const d=F.FAUNA[k];if(!d)return;const a=one(k,x,z,{...o,alt:o.alt||dist+12}),S=d.span*(a.s||1),X=i*CW,kk=1080/cv().height,side=o.up===undefined?-.3:o.up;
  const shot=(up,lens,row,mag,t)=>{aim(a,d,Math.PI/2,up,S*768/(dist*2*TAN(lens)),lens,0);PW.paint.render(PW.now,0);const cn=cv(),Y=24+row*CH,w=CW/kk/mag,h=CH/kk/mag;
   g.drawImage(cn,(cn.width-w)/2,(cn.height-h)/2,w,h,X,Y,CW,CH);label(g,t,X+4,Y+4);g.strokeStyle='#000';g.strokeRect(X,Y,CW,CH)};
  shot(-1.25,50,0,1,'from below, '+dist+' m, the eye\'s own lens');shot(-1.25,50,1,zoom,'the same, '+zoom+' times enlarged');shot(-1.25,long,2,1,'from below, the lens drawn in '+Z+' times');shot(side,long,3,1,'from the side, the lens drawn in '+Z+' times');
  label(g,d.name+', '+d.span+' m: '+Math.round(S*1080/(dist*2*T25))+' px, '+Math.round(S*1080*Z/(dist*2*T25))+' at '+Z+'x',X+2,2,1)});
 return send(c,name)}
/* the world for a sheet, opened and waited for: after a reload the page opens its own world some seconds later, over one that was asked for at once (a sheet was painted in the wrong world that way).
   await S.world(12,{biome:'temperate',layout:'plain',season:'summer',sky:'fair'}) gives the world once it stands, asking again as long as another one does */
export async function world(seed,o){const is=()=>PW.W&&PW.W.seed===seed&&Object.keys(o).every(k=>k==='sky'?(PW.W.sky&&PW.W.sky.kind)===o.sky.split(':')[0]:PW.W[k]===o[k]),nap=ms=>new Promise(r=>setTimeout(r,ms));
 for(let i=0;i<60&&!PW.W;i++)await nap(500);
 for(let k=0;k<5&&!is();k++){PW.another(seed,o);PW.run(3);await nap(1200);PW.run(5,10)}return PW.W}
/* PLANTS (since step 30): trees and shrubs (keys of FLORA), each standing alone in the line-up (PW.lineup in flora.js), as the eye has them through its own lens (50 degrees) on a screen o.scr
   (768) high: the crown from 15 m, from the sunny side and against the light, then the whole plant from 60 m and from 120 (that one twice enlarged), both ways. What a plant keeps of its strokes
   goes by how far off it stands (RANK), so a far tree cannot be judged from a near one made small. A small kind (a shrub) is taken from 5, 20 and 45 m. o: season (the world's own), s (how tall, 0 to
   1: .8), d ([near, middle, far]), eh (how high the eye is over the ground: 7, a shrub 2.2), sec (how long it is painted on before it is taken: 9), w and rh (a near picture's size), kinds
   (o.kinds[key]: options for that kind alone). In a world with snow (PW.another(7,{biome:'boreal',layout:'plain',season:'winter'})) it lies on them */
const crownOf=(T,d)=>{const f=T.crownFoot(d);return f?(f[0]+1)/2:d.small?.5:d.form==='palm'||d.form==='bamboo'?.72:.55};
function eyeOn(P,ty,dist,sgn,eh,fov){const sun=PW.paint.SUNH,H=PW.paint.H,ey=Math.max(H(P.x,P.z)+eh,0)+0,dy=ty-ey,hd=Math.sqrt(Math.max(dist*dist-dy*dy,dist*dist*.2)),x=P.x+sun[0]*hd*sgn,z=P.z+sun[2]*hd*sgn,y=Math.max(ey,H(x,z)+1.2);
 PW.look(x,y,z,Math.atan2(P.x-x,-(P.z-z)),Math.atan2(ty-y,hd),fov||50)}
/* the middle of the picture, as large as it stands on a screen scr high, mag times enlarged, into a cell of w by h */
function crop(g,X,Y,w,h,scr,mag=1){PW.paint.render(PW.now,0);const c=cv(),kk=scr/c.height*mag,sw=w/kk,sh=h/kk;g.drawImage(c,(c.width-sw)/2,(c.height-sh)/2,sw,sh,X,Y,w,h);g.strokeStyle='#000';g.strokeRect(X,Y,w,h)}
/* the page's own modules (not another copy of them: the sheet may be taken of an older checkout served from a folder of its own) */
const own=f=>import(new URL(f,location.href).href).catch(()=>import(new URL(f.split('/').pop(),location.href).href));   /* before 2026-12-17 the modules lay in the root */
export async function plants(name,keys,x,z,o={}){const F=await own('src/world/nature.js'),T=await own('src/plants/trees.js'),scr=o.scr||768,W1=o.w||640,W3=230,W4=190,RH=o.rh||480,c=document.createElement('canvas');
 c.width=W1*2+W3+W4;c.height=RH*keys.length;const g=c.getContext('2d');g.fillStyle='#222';g.fillRect(0,0,c.width,c.height);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 keys.forEach((k,i)=>{const d=F.FLORA[k];if(!d)return;const q={...o,...((o.kinds||{})[k]||{})},Y=i*RH,se=q.season||PW.W.season,s=q.s===undefined?.8:q.s,D=q.d||(d.small?[5,20,45]:[15,60,120]),eh=q.eh||(d.small?2.2:7);
  const P=PW.lineup([k],x,z,{season:se,s})[0],h=d.h[0]+(d.h[1]-d.h[0])*s,gy=PW.paint.H(P.x,P.z),cy=gy+h*crownOf(T,d),my=gy+h*.5,h2=RH/2;
  /* painted on from where the first picture is taken, so that the ground near the eye stands too */
  eyeOn(P,cy,D[0],1,eh);PW.run(q.sec||9,12);
  eyeOn(P,cy,D[0],1,eh);PW.run(.4,10);crop(g,0,Y,W1,RH,scr);eyeOn(P,cy,D[0],-1,eh);PW.run(.4,10);crop(g,W1,Y,W1,RH,scr);
  eyeOn(P,my,D[1],1,eh);PW.run(.4,10);crop(g,W1*2,Y,W3,h2,scr);eyeOn(P,my,D[1],-1,eh);PW.run(.4,10);crop(g,W1*2,Y+h2,W3,h2,scr);
  eyeOn(P,my,D[2],1,eh);PW.run(.4,10);crop(g,W1*2+W3,Y,W4,h2,scr,2);eyeOn(P,my,D[2],-1,eh);PW.run(.4,10);crop(g,W1*2+W3,Y+h2,W4,h2,scr,2);
  label(g,d.name+' ('+d.latin+'), '+h.toFixed(1)+' m, '+se+(PW.W.snow?', snow':'')+(q.note?' · '+q.note:''),6,Y+6,1);label(g,'the crown from '+D[0]+' m, the sun behind the eye',6,Y+RH-22);label(g,'from '+D[0]+' m, against the light',W1+6,Y+RH-22);
  label(g,D[1]+' m, sunny side',W1*2+4,Y+4);label(g,D[1]+' m, against the light',W1*2+4,Y+h2+4);label(g,D[2]+' m, twice enlarged',W1*2+W3+4,Y+4);label(g,D[2]+' m, against',W1*2+W3+4,Y+h2+4)});
 return send(c,name)}
/* plants side by side in one picture (keys of FLORA: the conifers to tell apart), from o.dist (60) metres through the eye's own lens, as large as on a screen o.scr (1080) high and o.mag (1.5) times
   enlarged: from the sunny side, and under it against the light. The row runs across the light; o.gap between two (else by their crowns), o.n of each */
export async function stand(name,keys,x,z,o={}){const F=await own('src/world/nature.js'),scr=o.scr||1080,mag=o.mag||1.5,dist=o.dist||60,sun=PW.paint.SUNH,a=Math.atan2(sun[0],-sun[2]),se=o.season||PW.W.season;
 const L=PW.lineup(keys,x,z,{season:se,s:o.s,a,gap:o.gap,n:o.n}),mx=(L[0].x+L[L.length-1].x)/2,mz=(L[0].z+L[L.length-1].z)/2,P={x:mx,z:mz},gy=PW.paint.H(mx,mz),hm=Math.max(...L.map(l=>l.h[1])),eh=o.eh||7;
 const span=Math.hypot(L[L.length-1].x-L[0].x,L[L.length-1].z-L[0].z)+hm*.9,ppu=scr/(2*TAN(50)*dist)*mag,CW=Math.round(span*ppu),CH=Math.round((hm*1.25)*ppu),c=document.createElement('canvas');c.width=CW;c.height=CH*2;
 const g=c.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';eyeOn(P,gy+hm*.5,dist,1,eh);PW.run(o.sec||10,12);
 [1,-1].forEach((sg,r)=>{eyeOn(P,gy+hm*.5,dist,sg,eh);PW.run(.4,10);crop(g,0,r*CH,CW,CH,scr,mag);
  L.forEach(l=>{const d=F.FLORA[l.k],u=((l.x-mx)*Math.cos(a)+(l.z-mz)*Math.sin(a))*sg*-1;label(g,d.name,CW/2+u*ppu-g.measureText(d.name).width/2-4,r*CH+CH-20)});
  label(g,dist+' m, '+(sg>0?'the sun behind the eye':'against the light')+', '+se+(PW.W.snow?', snow':'')+(o.note?' · '+o.note:''),6,r*CH+6,1)});
 return send(c,name)}
/* the flicker measure of the check skill with the eye where it is and the animals moving: over n frames of a thirtieth of a second, how many of the picture's pixels go up and then down again (or down and
   up) by T levels of 255 or more from one frame to the next: the mean of a frame and the most. Paint that moves counts too: compare the same view before and after, or with the animals held (G.hold) */
export function flicker(n=60,T=4){const gl=PW.paint.debug.renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,b=new Uint8Array(w*h*4);let L0=null,L1=null,sum=0,most=0,k=0;
 for(let i=0;i<n;i++){PW.run(1/30,30);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,b);const L=new Int16Array(w*h);for(let p=0;p<w*h;p++)L[p]=(b[p*4]*3+b[p*4+1]*5+b[p*4+2]*2)/10;
  if(L0){let c=0;for(let p=0;p<w*h;p++){const d1=L1[p]-L0[p],d2=L[p]-L1[p];if((d1>=T&&d2<=-T)||(d1<=-T&&d2>=T))c++}sum+=c;k++;if(c>most)most=c}L0=L1;L1=L}
 return{mean:Math.round(sum/Math.max(k,1)),most,frames:k,px:w*h}}
/* the flicker measure of the check skill for a view that holds still (a crown against the sky): the eye at view ({x, y, z, yaw, pitch, fov}) and moved step metres to the side each frame of a thirtieth of
   a second, or turned by yawStep, or left still; how many pixels go up and then down again (or down and up) by T levels of 255 from one frame to the next. still(view) gives the three: moved a
   centimetre, turned by .0004 (the eye's own pan), still. Compare the same view before and after a change, never one number alone */
export function flk(view,step=.01,yawStep=0,T=4,n=8){const gl=PW.paint.debug.renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,fr=[];let t=PW.now,all=0;
 for(let i=0;i<n;i++){const yaw=view.yaw+yawStep*i;PW.look(view.x+Math.cos(yaw)*step*i,view.y,view.z+Math.sin(yaw)*step*i,yaw,view.pitch,view.fov||50);t+=1/30;PW.paint.render(t,1/30);
  const b=new Uint8Array(w*h*4),L=new Int16Array(w*h);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,b);for(let p=0;p<w*h;p++)L[p]=(b[p*4]*3+b[p*4+1]*5+b[p*4+2]*2)/10;fr.push(L)}
 for(let i=1;i<n-1;i++)for(let p=0;p<w*h;p++){const d1=fr[i][p]-fr[i-1][p],d2=fr[i+1][p]-fr[i][p];if((d1>=T&&d2<=-T)||(d1<=-T&&d2>=T))all++}
 return Math.round(all/(n-2))}
export const still=v=>[flk(v,.01,0),flk(v,0,.0004),flk(v,0,0)];
