// How much of the animals the eye looks closer at is hidden by plants, read off the picture itself (the check skill, "Eye"). For the pane's console:
//   const H=await import('/tools/hidden.js'); H.drive(30,10)      then, some minutes later:   H.state
// drive(seed, looks) opens the world and lets the eye go by itself, the animals moving, until it has looked closer that many times with its lens in. In each look it takes
// three views (2, 8 and 14 seconds after the lens is in): the picture as it is, without the plants, and without the plants and the animals. A pixel is animal where the last two
// differ (by .06 or more, the three colours summed); it shows where the picture as it is lies within half of that from the one without plants. A row of an animal is hidden when
// less than half of its pixels show. state.looks: for each look the kind and its views, each view a list of [rows, share of them hidden] for every animal of the group whose
// middle is in the picture; state.worst: the largest share; state.over: how many animal views are hidden for more than a quarter, of state.views.
// Between looks nothing is painted (PW.live); from the moment the eye turns to something every frame is (PW.run), so that the place is painted when the lens is in.
const PW=window.PW,d=PW.paint.debug,hf=v=>{const e=(v>>10)&31,f=v&1023;return e===0?2**-14*(f/1024):e===31?1e9:2**(e-15)*(1+f/1024)},val=v=>(v&0x8000?-1:1)*hf(v&0x7fff);
export const state={seed:0,looks:[],views:0,over:0,worst:0,done:false,t:0,note:''};
const SEA=0,SEAF={school:1,glide:1,jelly:1};
/* the plants' meshes (trees, shrubs, low growth), and the animals' bodies */
function plants(){const o=[];for(const r of d.reg){if(r.pl){for(const p of r.pl.parts)o.push(p.M);if(r.pl.sm)o.push(r.pl.sm)}const tile=t=>{if(t.o&&t.o.M)o.push(t.o.M);for(const s of t.sub)tile(s)};for(const t of r.tiles)tile(t)}return o}
const bodies=()=>d.scene.children.filter(m=>m.userData.arr&&[7.2,7.25,7.3].includes(m.renderOrder));
function shot(hide){const r=d.renderer,was=r.render,vis=hide.map(m=>m.visible);r.render=function(s,c){for(const m of hide)m.visible=false;return was.call(r,s,c)};PW.paint.render(PW.now,0);r.render=was;hide.forEach((m,i)=>m.visible=vis[i]);   /* the bodies' meshes are not set again each frame */
 const w=d.picture.width,h=d.picture.height,b=new Uint16Array(w*h*4);r.readRenderTargetPixels(d.picture,0,0,w,h,b);return b}
/* the box an animal takes on the picture, in its pixels, or null if its middle is outside it */
function box(a,D){const f=D.form,s=(D.size||D.span)*(a.s||1),sea=SEAF[f],V=d.camera.position.constructor,w=d.picture.width,h=d.picture.height;
 const x=sea?a.px:a.x,z=sea?a.pz:a.z;if(x===undefined)return null;let y0,y1,hw;
 if(sea){y0=a.py-s*.5;y1=a.py+s*.5;hw=s*.55}else if(f==='swim'){y0=SEA;y1=SEA+s*.5;hw=s*.5}else if(f==='croc'){y0=SEA;y1=SEA+s*.12;hw=s*.5}else if(f==='wader'){y0=a.by!==undefined?a.by:a.y;y1=y0+s;hw=s*.4}else{y0=a.y;y1=a.y+s*1.15;hw=s*(D.len||1.2)*.6}
 const m=new V(x,(y0+y1)/2,z).project(d.camera);if(m.z>1||Math.abs(m.x)>.92||Math.abs(m.y)>.92)return null;
 let X0=1e9,X1=-1e9,Y0=1e9,Y1=-1e9;for(const dx of [-hw,hw])for(const dz of [-hw,hw])for(const y of [y0,y1]){const p=new V(x+dx,y,z+dz).project(d.camera);X0=Math.min(X0,p.x);X1=Math.max(X1,p.x);Y0=Math.min(Y0,p.y);Y1=Math.max(Y1,p.y)}
 const px=v=>Math.round((v*.5+.5)*w),py=v=>Math.round((v*.5+.5)*h);return[Math.max(0,px(X0)),Math.min(w-1,px(X1)),Math.max(0,py(Y0)),Math.min(h-1,py(Y1))]}
/* one view: for each animal of the group in the picture, [rows, share hidden] */
export function view(G){const pl=plants(),F=shot([]),A=shot(pl),B=shot([...pl,...bodies()]),w=d.picture.width,out=[];
 for(const a of G.list){const b=box(a,G.d);if(!b)continue;let rows=0,hid=0;
  for(let y=b[2];y<=b[3];y++){let n=0,s=0;for(let x=b[0];x<=b[1];x++){const o=(y*w+x)*4;let df=0,ds=0;for(let k=0;k<3;k++){const av=val(A[o+k]);df+=Math.abs(av-val(B[o+k]));ds+=Math.abs(val(F[o+k])-av)}if(df>=.06){n++;if(ds<df*.5)s++}}
   if(n>=2){rows++;if(s<n*.5)hid++}}
  if(rows>=4)out.push([rows,+(hid/rows).toFixed(2)])}
 return out}
/* is the eye at a look with its lens in, and at which group */
const own=()=>PW.visit&&PW.visit.own!==undefined;
const lookAt=()=>own()?(PW.visit.own&&PW.visit.ph==='look'&&PW.visit.p&&PW.visit.p.G?PW.visit.p.G:null):(PW.near.G&&PW.near.on&&PW.near.c>.9?PW.near.G:null);
const turning=()=>own()?!!(PW.visit.own&&PW.visit.ph):!!PW.near.G;
/* a turn for the page: by a message, not a timer, which a pane that is not on screen gets once a second only */
const CH=new MessageChannel(),nap=()=>new Promise(r=>{CH.port1.onmessage=()=>r();CH.port2.postMessage(0)});
export async function drive(seed,looks=10,most=20000){Object.assign(state,{seed,looks:[],views:0,over:0,worst:0,done:false,t:0,note:''});
 PW.free();PW.another(seed);for(let i=0;i<40&&PW.W.seed!==seed;i++){PW.run(.2,10);await nap()}PW.near.off=false;PW.run(14,10);await nap();
 let cur=null,t0=0;const t00=PW.now;
 while(state.looks.length<looks&&PW.now-t00<most){
  if(!turning()){cur=null;for(let i=0;i<600&&!turning();i++)PW.live(.1,10);state.t=Math.round(PW.now-t00);await nap();continue}
  for(let i=0;i<60;i++){PW.run(.1,10);const G=lookAt();
   if(G&&!cur){cur={kind:G.d.name,at:Math.round(PW.now-t00),views:[]};t0=PW.now;state.looks.push(cur)}
   if(G&&cur&&cur.views.length<3&&PW.now-t0>=[2,8,14][cur.views.length]){const v=view(G);cur.views.push(v);for(const [,hd] of v){state.views++;if(hd>.25)state.over++;state.worst=Math.max(state.worst,hd)}}
   if(!turning()){cur=null;break}}
  state.t=Math.round(PW.now-t00);await nap()}
 state.done=true;return state}
