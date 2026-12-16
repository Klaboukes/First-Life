// The eye over a stretch of its loop with the animals moving, and what it does when it looks closer at them (the check skill, "Eye"): in node, nothing painted.
//   node --import ./tools/headless.mjs tools/closer.mjs 8 30 113 14 secs=900
// A line for each world: how many closer looks and for how long, the largest lens; then the worst of the whole stretch: speed, acceleration, pan and tilt (degrees a second), the turn times
// the lens, the change of the pan (degrees a second, each second), how fast the lens grows (a second); in brackets the second at which it was. What they may be at most: the tables of the check skill.
const PW=globalThis.PW,c=PW.cam,D=180/Math.PI,arg={},seeds=[];for(const a of process.argv.slice(2)){const [k,v]=a.split('=');if(v!==undefined&&!a.includes(':'))arg[k]=v;else seeds.push(a)}
const secs=+(arg.secs||900),fps=10,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));let dice=3;Math.random=()=>{dice=dice*16807%2147483647;return dice/2147483647};
PW.run(1.3,10);
for(const s of seeds){const [sd,o]=s.split(':');PW.another(+sd,o?Object.fromEntries(o.split('/').map(k=>k.split('='))):null);PW.run(1.2,10);PW.free();PW.near.off=false;
 let p=null,v=null,pan0=null,z0=null,on=false,looks=0,time=0;const m={v:0,a:0,pan:0,tilt:0,wz:0,dpan:0,lens:0,zoom:1},at={};
 for(let i=0;i<secs*fps;i++){PW.live(1/fps,fps);const n=[c.x,c.y,c.z],Z=PW.near.zoom||1;
  if(PW.near.on&&!on)looks++;on=!!PW.near.on;if(on)time+=1/fps;
  if(p){const v1=n.map((k,j)=>(k-p[j])*fps),pan=wrap(c.yaw-p[3])*Math.cos(c.pitch)*fps*D,tilt=(c.pitch-p[4])*fps*D,w=Math.hypot(pan,tilt);
   const put=(k,x)=>{if(x>m[k]){m[k]=x;at[k]=(i/fps).toFixed(0)+(on?' in a look':'')}};put('v',Math.hypot(...v1));put('pan',Math.abs(pan));put('tilt',Math.abs(tilt));put('wz',w*Z);
   if(v)put('a',Math.hypot(...v1.map((k,j)=>(k-v[j])*fps)));if(pan0!==null)put('dpan',Math.abs(pan-pan0)*fps);if(z0)put('lens',Math.abs(Math.log(Z/z0))*fps);v=v1;pan0=pan}
  m.zoom=Math.max(m.zoom,Z);z0=Z;p=[...n,c.yaw,c.pitch]}
 const f=x=>x.toFixed(2);
 console.log('world',s,PW.W.biome,PW.W.layout,'looks',looks,'for',time.toFixed(0),'s of',secs,'lens up to',f(m.zoom),'| speed',f(m.v),'acc',f(m.a),'pan',f(m.pan),'('+at.pan+')','tilt',f(m.tilt),'('+at.tilt+')','turn x lens',f(m.wz),'('+at.wz+')','pan change',f(m.dpan),'('+at.dpan+')','lens',f(m.lens))}
process.exit(0);
