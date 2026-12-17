// Steers the eye by hand in many worlds and measures it (the check skill, "Steered"):  node --import ./tools/headless.mjs tools/steered.mjs 8 30 14 15 40 113
// take: taken over with W in the middle of a look of its own: how much the height and the lens change in the first second and a half, beside what they were doing already.
// level: ahead with the lens open. down: straight down from there: how near the ground it comes. wild: two and a half minutes of keys thrown at random, also down and along the ground: speed, acceleration, the least height, and how often the last stop was
// needed (hard). back: the way back to the loop: seconds, speed, acceleration.
const PW=globalThis.PW,E=PW.eye,c=PW.cam,V=PW.visit;let dice=3;Math.random=()=>{dice=dice*16807%2147483647;return dice/2147483647};
const KEYS=['KeyW','KeyA','KeyS','KeyD','KeyE','KeyQ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'],key=(on,k)=>fire(on?'keydown':'keyup',{code:k,key:'x'}),up=()=>KEYS.forEach(k=>key(0,k)),R=Math.random;
const clearOf=()=>c.y-(PW.W.under?PW.paint.H(c.x,c.z):Math.max(PW.paint.H(c.x,c.z),0));
function go(sec,fps,each){const m={v:0,a:0,min:1e9};let p,v,t=0;for(;t<sec;t+=1/fps){if(each&&each(t))break;PW.drift(1/fps,fps);const n=[c.x,c.y,c.z];
  if(p){const w=n.map((q,i)=>(q-p[i])*fps);m.v=Math.max(m.v,Math.hypot(...w));if(v){const a=Math.hypot(...w.map((q,i)=>(q-v[i])*fps));if(a>m.a){m.a=a;m.at=+t.toFixed(1)}}v=w}p=n;m.min=Math.min(m.min,clearOf())}m.t=t;return m}
const f=m=>`v ${m.v.toFixed(1)} a ${m.a.toFixed(1)} least ${m.min.toFixed(2)}`;
PW.run(1.3,10);
for(const s of process.argv.slice(2)){PW.another(+s);PW.run(1.2,10);up();let got=false;for(let i=0;i<6000&&!got;i++){PW.live(.1,10);got=PW.W.scene?PW.near.c>.95:V.own&&V.ph==='look'&&V.zoom>1.5&&V.t>5}
 const Z=()=>E.zoom,z0=Z(),h0=clearOf(),y0=c.y;key(1,'KeyW');PW.live(1.5,30);const z1=Z(),y1=c.y;PW.live(3,30);const z2=Z();up();
 console.log(s,PW.W.biome,PW.W.layout,got?'look':'no look','| take: height over ground',h0.toFixed(1),'y',y0.toFixed(2),'>',y1.toFixed(2),'>',c.y.toFixed(2),'pitch',c.pitch.toFixed(2),'lens',z0.toFixed(2),'>',z1.toFixed(2),'>',z2.toFixed(2));
 for(let i=0;i<12;i++)paint_wheel(1);E.gp.c=0;go(4,30);key(1,'KeyW');const l=go(15,30);up();   /* level, lens open */
 key(1,'KeyQ');const d=go(25,30);up();E.hard=0;let n=0;
 const w=go(150,30,t=>{if(t>=n){n=t+.3+R()*3;up();for(let i=0;i<3;i++)key(1,KEYS[R()*KEYS.length|0]);if(R()<.3)E.gp.c=-.3;if(R()<.2)paint_wheel(R()<.5?1:-1)}});up();const hard=E.hard,o=Math.hypot(c.x-PW.W.mid[0],c.z-PW.W.mid[1]);
 const b=go(200,30,()=>!E.free&&!E.over&&Math.abs(E.gy.d)<.02);
 console.log('   level',f(l),'| down',f(d),'| wild',f(w),'at',w.at,'hard',hard,'| back',f(b),'in',b.t.toFixed(0)+' s','lens',Z().toFixed(2))}
function paint_wheel(k){for(const h of document.getElementById('gl').heard.wheel)h({preventDefault(){},deltaY:k*100,deltaMode:0})}
