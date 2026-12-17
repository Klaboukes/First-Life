// How a world begins (step 18's measure; the check skill, "World"): the picture twelve seconds after it opens, reckoned by geometry in node, nothing painted.
//   node --import ./tools/headless.mjs tools/begins.mjs                 the first 35 worlds on land and 15 under water
//   node --import ./tools/headless.mjs tools/begins.mjs 3 6 84 at=20     those seeds, 20 seconds after the opening
//   node --import ./tools/headless.mjs tools/begins.mjs loop=1          every world from its loop, also one that begins off it (first in world.js): what it was before step 26
// In a picture of 16 by 9 through the lens the eye has by then: three or more trees, shrubs or corals within 70 units (30 under water); a group whose middle is in the picture
// with nothing before it (the middle shows, or half of its animals do: a shrub among a herd may stand on its very middle) and whose animals stand 8 px or more on a screen 768 high
// (under water a cloud of forty or more small fish: 2 px; whales do not count); at most 40% water and 50% sky, under water at most two thirds open water. A line for each world, the clause it fails marked with !, and how many meet all of it.
import {makeWorld,groundAt,SEA,TAU} from '../src/world/world.js';
import {groups} from '../src/animals/fauna.js';
import {shown,around} from '../src/eye/sight.js';
const PW=globalThis.PW,c=PW.cam,arg={},seeds=[];for(const a of process.argv.slice(2)){const [k,v]=a.split('=');if(v!==undefined)arg[k]=v;else seeds.push(+a)}
if(!seeds.length){let land=0,sea=0;for(let s=1;land<35||sea<15;s++){const u=makeWorld(s).under;if(u?sea<15:land<35){seeds.push(s);u?sea++:land++}}}
const at=+(arg.at||12);let dice=3;Math.random=()=>{dice=dice*16807%2147483647;return dice/2147483647};
PW.run(1.3,10);if(arg.loop)PW.near.off=true;let met=0;const fails=[];
for(const s of seeds){PW.another(s);PW.run(1.2,10);PW.live(at,10);const W=PW.W,U=W.under,th=Math.tan(c.fov*TAU/720),tw=th*16/9;
 const sy=Math.sin(c.yaw),cy=Math.cos(c.yaw),cp=Math.cos(c.pitch),sp=Math.sin(c.pitch),F=[sy*cp,sp,-cy*cp],R=[cy,0,sy],Up=[-sy*sp,cp,cy*sp];
 /* a place on the picture: across and up from -1 to 1, and how far before the eye */
 const on=(x,y,z)=>{const d=[x-c.x,y-c.y,z-c.z],f=d[0]*F[0]+d[1]*F[1]+d[2]*F[2];return[(d[0]*R[0]+d[2]*R[2])/(f*tw),(d[0]*Up[0]+d[1]*Up[1]+d[2]*Up[2])/(f*th),f]};
 /* land, water and sky: 48 by 27 lines of sight */
 let water=0,sky=0,n=0;for(let j=0;j<27;j++)for(let i=0;i<48;i++){const u=((i+.5)/48*2-1)*tw,v=((j+.5)/27*2-1)*th,d=[F[0]+R[0]*u+Up[0]*v,F[1]+Up[1]*v,F[2]+R[2]*u+Up[2]*v],l=Math.hypot(...d);n++;let hit=0;
  for(let t=1.5;t<(U?90:2500)&&!hit;t*=1.05){const x=c.x+d[0]/l*t,y=c.y+d[1]/l*t,z=c.z+d[2]/l*t,g=groundAt(W,x,z);if(y<=g)hit=1;else if(!U&&y<=SEA)hit=2}
  if(!hit)sky++;else if(hit===2)water++}
 water/=n;sky/=n;
 /* the plants near by, in the picture */
 let plants=0;for(const p of W.plants){const dx=p.x-c.x,dz=p.z-c.z;if(dx*dx+dz*dz>(U?900:4900))continue;const q=on(p.x,p.y+1,p.z);if(q[2]>.5&&Math.abs(q[0])<1&&Math.abs(q[1])<1.2)plants++}
 /* the groups: the middle of each in the picture, large enough, nothing before it */
 let best=0,who='';for(const G of groups()){const d=G.d,f=d.form;if(f==='whale'||!G.list.length)continue;const sea=f==='school'||f==='glide'||f==='jelly',S=d.size||d.span;let x=0,y=0,z=0,k=0;
  for(const a of G.list){const ax=sea?a.px:a.x,ay=sea?a.py:f==='swim'||f==='croc'||f==='dolphin'?SEA:a.y,az=sea?a.pz:a.z;if(ax===undefined||!Number.isFinite(ax+ay+az))continue;x+=ax;y+=ay;z+=az;k++}if(!k)continue;x/=k;y/=k;z/=k;
  const q=on(x,y+(sea||f==='flock'||f==='soar'?0:S*.5),z);if(q[2]<1||Math.abs(q[0])>.95||Math.abs(q[1])>.95)continue;const dist=Math.hypot(x-c.x,y-c.y,z-c.z),px=S/dist/(2*th)*768;
  if(px<(U&&G.list.length>=40?2:8))continue;const posts=around(x,z,Math.min(dist+3,400));
  if(shown({x,y:y-(sea?S*.5:0),z,h:S,w:S},c.x,c.y,c.z,posts,true)<.6){let v=0,m=0;for(const a of G.list.slice(0,24)){const ax=sea?a.px:a.x,ay=sea?a.py-S*.5:f==='swim'||f==='croc'||f==='dolphin'?SEA:a.y,az=sea?a.pz:a.z;if(ax===undefined||!Number.isFinite(ax+ay+az))continue;m++;
    if(shown({x:ax,y:ay,z:az,h:S,w:S},c.x,c.y,c.z,posts,true)>=.6)v++}if(v*2<m)continue}
  if(px>best){best=px;who=d.name}}
 const ok=[plants>=3,best>0,U?sky+water<=2/3:water<=.4,U||sky<=.5],all=ok.every(v=>v);if(all)met++;else fails.push(s);
 console.log((all?' ':'!')+' world',String(s).padStart(4),(W.biome+' '+W.layout).padEnd(22),(ok[0]?' ':'!')+'plants',String(plants).padStart(3),(ok[1]?' ':'!')+'group',best?who+' at '+best.toFixed(0)+' px':'none',(ok[2]?' ':'!')+(U?'open water '+((sky+water)*100).toFixed(0)+'%':'water '+(water*100).toFixed(0)+'%'),U?'':(ok[3]?' ':'!')+'sky '+(sky*100).toFixed(0)+'%',W.eye.first?'| begins off its loop, at '+W.groups[W.eye.first.g].sp.def.name:'')}
console.log(met,'of',seeds.length,'meet all of it; not:',fails.join(', ')||'none');process.exit(0);
