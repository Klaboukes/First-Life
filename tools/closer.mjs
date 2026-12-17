// The eye over a stretch of its loop with the animals moving, and what it does when it looks closer at them (the check skill, "Eye"): in node, nothing painted.
//   node --import ./tools/headless.mjs tools/closer.mjs 8 30 113 14 secs=900
// A line for each world: how many closer looks and for how long, the largest lens; then the worst of the whole stretch: speed, acceleration, pan and tilt (degrees a second), the turn times
// the lens, the change of the pan (degrees a second, each second), how fast the lens grows (a second); in brackets the second at which it was. What they may be at most: the tables of the check skill.
// Then each look: the second it began at, the kind, how long it lasted, the lens, how far the eye went from where it left its loop, why it ended. looks=0: without that list. dice=7: other dice for the eye.
// A look counts in "fewest in 400 s" only if the lens was in for five seconds or more. roam=90, far=1.5, every=40,80 ...: with that value in OWN (visit.js), to try one.
const PW=globalThis.PW,c=PW.cam,E=PW.eye,D=180/Math.PI,arg={},seeds=[];for(const a of process.argv.slice(2)){const [k,v]=a.split('=');if(v!==undefined&&!a.includes(':'))arg[k]=v;else seeds.push(a)}
const secs=+(arg.secs||900),fps=+(arg.fps||10),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));let dice=+(arg.dice||3);Math.random=()=>{dice=dice*16807%2147483647;return dice/2147483647};
if(Object.keys(arg).some(k=>!['secs','fps','looks','dice'].includes(k))){const {OWN}=await import('../src/eye/visit.js');for(const k in arg)if(k in OWN)OWN[k]=arg[k].includes(',')?arg[k].split(',').map(Number):+arg[k]}
PW.run(1.3,10);
for(const s of seeds){const [sd,o]=s.split(':');PW.another(+sd,o?Object.fromEntries(o.split('/').map(k=>k.split('='))):null);PW.run(1.2,10);PW.free();PW.near.off=false;
 let p=null,v=null,pan0=null,z0=null,on=false,looks=0,time=0,cur=null;const m={v:0,a:0,pan:0,tilt:0,wz:0,dpan:0,lens:0,zoom:1},at={},list=[],kinds=new Set();
 for(let i=0;i<secs*fps;i++){PW.live(1/fps,fps);const n=[c.x,c.y,c.z],Z=E.zoom||1,t=i/fps;
  if(PW.near.on&&!on){looks++;cur={t,name:PW.near.G?PW.near.G.d.name:'?',z:1,off:0,in:0,x0:c.x,z0:c.z};list.push(cur);kinds.add(cur.name)}on=!!PW.near.on;if(on)time+=1/fps;
  if(cur){cur.z=Math.max(cur.z,Z);cur.off=Math.max(cur.off,Math.hypot(c.x-cur.x0,c.z-cur.z0)*(E.free?1:0));if(Z>1.5)cur.in+=1/fps;if(!on&&cur.end===undefined){cur.end=t;cur.why=PW.near.why}if(!on&&Z<1.02&&!E.free&&!E.over)cur=null}
  if(p){const v1=n.map((k,j)=>(k-p[j])*fps),pan=wrap(c.yaw-p[3])*Math.cos(c.pitch)*fps*D,tilt=(c.pitch-p[4])*fps*D,w=Math.hypot(pan,tilt);
   const put=(k,x)=>{if(x>m[k]){m[k]=x;at[k]=t.toFixed(0)+(on?' in a look':'')}};put('v',Math.hypot(...v1));put('pan',Math.abs(pan));put('tilt',Math.abs(tilt));put('wz',w*Z);
   if(v)put('a',Math.hypot(...v1.map((k,j)=>(k-v[j])*fps)));if(pan0!==null)put('dpan',Math.abs(pan-pan0)*fps);if(z0)put('lens',Math.abs(Math.log(Z/z0))*fps);v=v1;pan0=pan}
  m.zoom=Math.max(m.zoom,Z);z0=Z;p=[...n,c.yaw,c.pitch]}
 const f=x=>x.toFixed(2);
 /* the fewest looks in any 400 seconds of the stretch, and the fewest kinds */
 let few=1e9,fewK=1e9;for(let t0=0;t0+400<=secs;t0+=20){const L=list.filter(l=>l.t>=t0&&l.t<t0+400&&l.in>=5);few=Math.min(few,L.length);fewK=Math.min(fewK,new Set(L.map(l=>l.name)).size)}
 console.log('world',s,PW.W.biome,PW.W.layout,'looks',looks,'('+list.filter(l=>l.in>=5).length+' with the lens in)','for',time.toFixed(0),'s of',secs,'kinds',kinds.size,'fewest in 400 s',few<1e9?few+' ('+fewK+' kinds)':'-','lens up to',f(m.zoom),'| speed',f(m.v),'('+at.v+')','acc',f(m.a),'('+at.a+')','pan',f(m.pan),'('+at.pan+')','tilt',f(m.tilt),'('+at.tilt+')','turn x lens',f(m.wz),'('+at.wz+')','pan change',f(m.dpan),'('+at.dpan+')','lens',f(m.lens));
 if(arg.looks!=='0')for(const l of list)console.log('  ',String(l.t.toFixed(0)).padStart(4),l.name.padEnd(26),'for',((l.end===undefined?secs:l.end)-l.t).toFixed(0).padStart(3),'s, lens in',l.in.toFixed(0).padStart(3),'s up to',f(l.z),'off its loop',l.off.toFixed(0).padStart(3),l.why||'')}
process.exit(0);
