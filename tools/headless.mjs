// The whole page in node, with nothing that draws: three.js with a renderer that does nothing, and just enough of a browser for main.js. The world, the eye, the animals and the strokes
// are the page's own, and globalThis.PW is there as in the page's console; what needs the GPU (the pictures, the frame time) is not. For measuring many worlds side by side, as fast as the
// machine can: node --import ./tools/headless.mjs tools/visits.mjs 8 30 14
import {registerHooks} from 'node:module';import {existsSync} from 'node:fs';import {fileURLToPath} from 'node:url';
const ROOT=process.env.PWROOT||new URL('../',import.meta.url).href,THREE=ROOT+'vendor/three/three.module.js';   /* PWROOT: another checkout, as a file URL that ends in a slash, to compare two versions */
/* a checkout from before 2026-12-17 has every module in its root, not under src/: there a path into src/ means the file of that name in the root */
const flat=s=>s.startsWith(ROOT+'src/')&&!existsSync(fileURLToPath(s))?ROOT+s.split('/').pop():s;
registerHooks({resolve:(s,c,next)=>s==='three'?{url:'stub:three',shortCircuit:true,format:'module'}:next(flat(s),c),
 load(u,c,next){if(u==='stub:three')return{format:'module',shortCircuit:true,source:`export * from ${JSON.stringify(THREE)};
  export class WebGLRenderer{constructor(){this.w=1366;this.h=768;this.domElement={}}setPixelRatio(){}setSize(w,h){this.w=w;this.h=h}getDrawingBufferSize(v){v.x=this.w;v.y=this.h;return v}setRenderTarget(){}clear(){}render(){}getContext(){return{}}}`};
  return u.startsWith(ROOT)&&u.endsWith('.js')?{...next(u,{...c,format:'module'}),format:'module',shortCircuit:true}:next(u,c)}});
const G=globalThis,els={},on={},names=()=>{const s=new Set();return{add:x=>s.add(x),remove:x=>s.delete(x),contains:x=>s.has(x),toggle:(x,f)=>{const v=f===undefined?!s.has(x):f;v?s.add(x):s.delete(x);return v}}};
const el=id=>els[id]||(els[id]={id,style:{},classList:names(),heard:{},addEventListener(t,f){(this.heard[t]=this.heard[t]||[]).push(f)},setPointerCapture(){},querySelectorAll:()=>[],textContent:'',innerHTML:''});
Object.assign(G,{window:G,self:G,document:{getElementById:el,body:el('body'),documentElement:el('html'),addEventListener(){},title:'',hidden:false},localStorage:{getItem:()=>null,setItem(){}},
 location:{hash:'#1',search:''},history:{replaceState(){}},innerWidth:1366,innerHeight:768,devicePixelRatio:1,requestAnimationFrame(){},
 addEventListener:(t,f)=>{(on[t]=on[t]||[]).push(f)},fire:(t,e)=>{for(const f of on[t]||[])f({preventDefault(){},...e})}});   /* fire('keydown',{code:'KeyW',key:'w'}): a key, as the page hears it */
await import(ROOT+'src/main.js');
