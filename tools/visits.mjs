// Clicks every name in the lists of many worlds, one after the other, and measures the way there, the look and the way back (the check skill, "Sent to a name"):
//   node --import ./tools/headless.mjs tools/visits.mjs 8 30 14:biome=reef/season=summer/layout=bank fps=10 only=moose list=who bad=1
// A world is a seed, with what PW.another takes after the colon. A line for each name: the mode (visit.js), how large the thing is (S), from how far (d), how many px it stands high on a screen
// 768 high as it is reckoned, and as its strokes are really painted (an animal: middle, most, seconds at 60 or more), when it first stood at 60, when the look ended, how long until the eye is
// back; how much of it is hidden, at most; then on the way there / on the way back: speed, acceleration, its change in a frame, the turn, the turn times the lens. Last the worst of each. bad=1: only those that fail
const PW=globalThis.PW,E=PW.eye,c=PW.cam,V=PW.visit,D=180/Math.PI,arg={},seeds=[];
for(const a of process.argv.slice(2)){const [k,v]=a.split('=');if(v!==undefined&&!a.includes(':'))arg[k]=v;else seeds.push(a)}
const fps=+(arg.fps||10),worst={},count={names:0,links:0,small:0},no=[],turnTo=a=>Math.atan2(Math.sin(a),Math.cos(a));
let dice=+(arg.dice||3);Math.random=()=>{dice=dice*16807%2147483647;return dice/2147483647};   /* what the painting and the animals throw: the same each time */
/* the px that the strokes of the animal at A really take, what is under the water left out */
const layers=()=>PW.paint.scene.children.filter(m=>m.userData.arr&&[7.2,7.25].includes(m.renderOrder));
function painted(A,S,Z){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;const cy=Math.cos(c.yaw),sy=Math.sin(c.yaw),cp=Math.cos(c.pitch),sp=Math.sin(c.pitch),k=823.5*Z,R=S*.75;
 for(const m of layers()){const u=m.userData.arr,n=m.geometry.instanceCount;for(let i=0;i<n;i++){const o=i*32;if(Math.hypot((u[o]+u[o+8])/2-A[0],(u[o+1]+u[o+9])/2-A[1],(u[o+2]+u[o+10])/2-A[2])>R)continue;
  if(!PW.W.under&&Math.max(u[o+1],u[o+9],u[o+5]/2+(u[o+1]+u[o+9])/4)<-.05)continue;for(const q of [0,8]){const dx=u[o+q]-c.x,dy=u[o+q+1]-c.y,dz=u[o+q+2]-c.z,f=dx*sy-dz*cy,r=dx*cy+dz*sy,far=f*cp+dy*sp,up=dy*cp-f*sp;if(far<.5)continue;
   x0=Math.min(x0,r/far*k);x1=Math.max(x1,r/far*k);y0=Math.min(y0,up/far*k);y1=Math.max(y1,up/far*k)}}}return x1>x0&&Math.abs(x0+x1)<1300&&Math.abs(y0+y1)<720?Math.max(x1-x0,y1-y0):0}   /* its middle is in the picture */
PW.run(1.3,10);
for(const s of seeds){const [sd,o]=s.split(':');PW.another(+sd,o?Object.fromEntries(o.split('/').map(k=>k.split('='))):null);PW.run(1.2,10);PW.near.off=true;PW.live(12,10);
 const all=()=>[...PW.names().who.map(e=>[e,'who']),...PW.names().grows.map(e=>[e,'grows'])];for(let i=0;i<4000&&all().some(([e])=>e.go===null);i++)PW.live(.1,10);
 console.log('world',s,PW.W.biome,PW.W.season,PW.W.layout);
 for(const [e,list] of all()){if(arg.only&&!e.name.toLowerCase().includes(arg.only.toLowerCase())||arg.list&&list!==arg.list)continue;count.names++;if(!e.go){no.push(e.name+' ('+s.split(':')[0]+')');continue}count.links++;
  const there={v:0,a:0,j:0,w:0,wz:0},back={...there},px=[];let t=0,end=0,first=0,nominal=0,hid=0,plan=null,p,v,a,yw,q;PW.send(e.name);
  for(;t<400;){PW.live(1/fps,fps);t+=1/fps;const m=end?back:there,Z=E.zoom,n=[c.x,c.y,c.z];
   if(p){const v1=n.map((k,i)=>(k-p[i])*fps),w=Math.hypot(turnTo(c.yaw-yw[0])*Math.cos(c.pitch),c.pitch-yw[1])*fps*D;m.v=Math.max(m.v,Math.hypot(...v1));m.w=Math.max(m.w,w);m.wz=Math.max(m.wz,w*Z);
    if(v){const a1=v1.map((k,i)=>(k-v[i])*fps);m.a=Math.max(m.a,Math.hypot(...a1));if(a)m.j=Math.max(m.j,Math.hypot(...a1.map((k,i)=>k-a[i])));a=a1}v=v1}p=n;yw=[c.yaw,c.pitch];
   if(V.ph&&V.p)plan=V.p;if(V.ph==='look'&&V.f){nominal=Math.max(nominal,V.f*768);if(!first&&V.f*768>=60)first=t;hid=Math.max(hid,1-V.seen);
    if(plan.G&&Math.round(t*fps)%5===0){const b=plan.a,d=plan.def,A=plan.mode==='whale'?[b.P[24],b.P[25],b.P[26]]:d.form==='flock'||d.form==='soar'?[b.x,b.y,b.z]:d.form==='school'||d.form==='glide'||d.form==='jelly'?[b.px,b.py,b.pz]:[b.x,d.form==='swim'?.2*d.size:(b.by!==undefined?b.by:b.y)+.55*d.size*b.s,b.z];px.push(painted(A,(d.size||d.span)*(b.s||1)*(d.len||1)*1.15,Z))}}
   if(plan&&!V.ph&&!V.want&&!end)end=t;if(end&&!E.free&&!E.over&&Math.abs(E.gy.d)<.02||!plan&&t>40)break}
  px.sort((x,y)=>x-y);const secs=px.filter(x=>x>=60).length*5/fps,ok=list==='grows'?nominal>=60:secs>=3;if(!ok)count.small++;const f=o=>[o.v,o.a,o.j,o.w,o.wz].map(x=>x.toFixed(1)).join(' ');
  for(const [k,o] of [['there',there],['back',back]])for(const n in o)if(!worst[k+' '+n]||o[n]>worst[k+' '+n][0])worst[k+' '+n]=[+o[n].toFixed(2),e.name,s.split(':')[0]];if(!worst.first||first>worst.first[0])worst.first=[+first.toFixed(0),e.name,s.split(':')[0]];
  if(!arg.bad||!ok)console.log(ok?' ':'!',e.name.padEnd(28),plan?plan.mode+' S'+plan.S.toFixed(2)+' d'+plan.d.toFixed(0)+' Z'+plan.Z.toFixed(1):'no plan','px',nominal.toFixed(0),px.length?'painted '+px[px.length>>1].toFixed(0)+'/'+px[px.length-1].toFixed(0)+'/'+secs.toFixed(0)+'s':'','at',first.toFixed(0),'end',end.toFixed(0),'back',t.toFixed(0),'hidden',hid.toFixed(2),'|',f(there),'|',f(back))}}
console.log(count,'no link:',no.join(', ')||'none');console.log(worst);
