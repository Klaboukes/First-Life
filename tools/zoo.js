/* A zoo, for looking at the forms of the animals in the browser (preview pane or Firefox), not for play.
   In the console:  const Z = await import('/tools/zoo.js');  Z.open();  Z.show('spider');
   open() runs the world to its end, so that nothing in it changes any more, and then gives every kind in GENES a lineage
   of its own: a copy of a lineage that lives in the right place (on land, in the sea, in the air) with the genes that make that kind.
   show(name) puts the eye beside one of its animals; show(name, 2) twice as far, show(name, 1, .2) lower, show(name, 1, .35, 3) the fourth of them.
   It changes the world in the page, which is then saved as it is: use a world you do not mind losing. */
import {I, derive, kindOf} from '../sim.js';

/* how to make each kind out of a lineage of the right sort: [where it lives, what to set] */
const SKEL = I.SKEL, WARM = I.WARM, SHELL = I.SHELL;
export const GENES = {
  centipede: ['land', s => { s.b[0] = 3; s.b[2] = 6; s.inn &= ~SKEL; s.b[7] = 0; }],
  spider:    ['land', s => { s.b[0] = 3; s.b[2] = 4; s.inn &= ~SKEL; s.b[7] = 0; s.b[4] = 0; s.b[6] = 0; }],
  scorpion:  ['land', s => { s.b[0] = 3; s.b[2] = 4; s.inn &= ~SKEL; s.b[7] = 0; s.b[4] = 6; s.b[6] = 2; }],
  termite:   ['land', s => { s.b[0] = 3; s.b[7] = 4; s.size = .4; }],
  frog:      ['land', s => { s.inn |= SKEL; s.inn &= ~(WARM | SHELL); s.b[0] = 2; s.b[7] = 1; s.b[2] = 2; s.size = .42; }],
  newt:      ['land', s => { s.inn |= SKEL; s.inn &= ~(WARM | SHELL); s.b[0] = 2; s.b[7] = 0; s.b[2] = 2; s.b[4] = 2; s.size = .4; }],
  snake:     ['land', s => { s.inn |= SKEL; s.inn &= ~WARM; s.b[0] = 2; s.b[7] = 5; s.size = .5; }],
  tortoise:  ['land', s => { s.inn |= SKEL | SHELL; s.inn &= ~WARM; s.b[0] = 2; s.b[7] = 0; s.b[2] = 2; s.b[3] = 1; s.size = .55; }],
  croc:      ['land', s => { s.inn |= SKEL; s.inn &= ~(WARM | SHELL); s.b[0] = 2; s.b[7] = 0; s.b[2] = 2; s.b[4] = 5; s.size = .65; }],
  runner:    ['land', s => { s.inn |= SKEL; s.inn &= ~SHELL; s.b[0] = 2; s.b[7] = 0; s.b[2] = 1; s.size = .6; }],
  armour:    ['land', s => { s.inn |= SKEL | SHELL; s.inn &= ~WARM; s.b[0] = 2; s.b[7] = 0; s.b[2] = 2; s.b[3] = 3; s.b[4] = 4; s.size = .65; }],
  spiked:    ['land', s => { s.inn |= SKEL | SHELL; s.inn &= ~WARM; s.b[0] = 2; s.b[7] = 0; s.b[2] = 2; s.b[3] = 4; s.size = .65; }],
  antelope:  ['land', s => { s.inn |= SKEL | WARM; s.inn &= ~SHELL; s.b[0] = 2; s.b[7] = 0; s.b[2] = 2; s.b[6] = 2; s.guild = 2; s.size = .5; }],
  climber:   ['land', s => { s.inn |= SKEL | WARM; s.inn &= ~SHELL; s.b[0] = 2; s.b[7] = 6; s.b[2] = 2; s.b[4] = 2; s.size = .45; }],
  shark:     ['sea', s => { s.inn |= SKEL; s.inn &= ~(WARM | SHELL); s.b[0] = 2; s.b[1] = 2; s.b[4] = 1; s.b[7] = 0; s.guild = 3; s.size = .66; }],
  octopus:   ['sea', s => { s.inn &= ~(SKEL | SHELL); s.b[0] = 1; s.b[1] = 8; s.b[4] = 0; s.b[6] = 0; s.size = .5; }],
  turtle:    ['sea', s => { s.inn |= SKEL | SHELL; s.inn &= ~WARM; s.b[0] = 2; s.b[3] = 1; s.b[4] = 0; s.b[7] = 0; s.size = .6; }],
  seascorp:  ['sea', s => { s.inn |= SHELL; s.inn &= ~SKEL; s.b[0] = 3; s.b[4] = 2; s.b[6] = 0; s.size = .65; }],
  plesio:    ['sea', s => { s.inn |= SKEL; s.inn &= ~(WARM | SHELL); s.b[0] = 2; s.b[7] = 2; s.size = .7; }],
  seal:      ['sea', s => { s.inn |= SKEL | WARM; s.inn &= ~SHELL; s.b[0] = 2; s.b[4] = 0; s.b[7] = 0; s.size = .5; }],
  cucumber:  ['sea', s => { s.inn &= ~(I.SENSE | SKEL | SHELL); s.b[0] = 2; s.size = .55; }],
  dragonfly: ['air', s => { s.inn &= ~(SKEL | I.GLOW); s.b[0] = 3; s.b[1] = 7; s.b[7] = 2; s.size = .5; }],
  bee:       ['air', s => { s.inn &= ~(SKEL | I.GLOW); s.b[0] = 3; s.b[1] = 4; s.b[7] = 1; s.size = .4; }],
  bat:       ['air', s => { s.inn |= SKEL | WARM; s.inn &= ~I.GLOW; s.b[0] = 2; s.b[7] = 3; s.size = .45; }],
  pterosaur: ['air', s => { s.inn |= SKEL; s.inn &= ~(WARM | I.GLOW); s.b[0] = 2; s.b[7] = 3; s.size = .6; }],
  wader:     ['air', s => { s.inn |= SKEL; s.inn &= ~I.GLOW; s.b[0] = 2; s.b[7] = 1; s.b[6] = 6; s.v[5] = .2; s.size = .5; }],
  raptor:    ['air', s => { s.inn |= SKEL; s.inn &= ~I.GLOW; s.b[0] = 2; s.b[7] = 1; s.b[6] = 0; s.b[4] = 3; s.v[5] = .2; s.guild = 3; s.size = .55; }],
};

export const ZOO = {};
export function open(only) {
  const FL = window.FL, S = FL.S;
  if (S.tick < 20000) FL.tick(20005 - S.tick);
  const alive = s => s.est && s.guild >= 2 && (s.inn & I.MULTI) && (s.inn & I.MOTILE) && !(s.inn & I.MIND), most = l => l.sort((a, b) => b.tot - a.tot)[0];
  const from = {
    land: most(S.sp.filter(s => alive(s) && (s.inn & I.LAND) && !(s.inn & I.FLIGHT))),
    sea: most(S.sp.filter(s => alive(s) && !(s.inn & (I.LAND | I.FLIGHT)))),
    air: most(S.sp.filter(s => alive(s) && (s.inn & I.FLIGHT))) || most(S.sp.filter(s => alive(s) && (s.inn & I.LAND))),
  };
  let n = 0;
  for (const k in GENES) {
    if (only && !only.includes(k)) continue;
    const [where, set] = GENES[k], b = from[where];
    if (!b) { console.log('no lineage to copy for', k); continue; }
    const s = Object.assign({}, b, { id: S.nextId++, pop: new Float32Array(b.pop), suit: new Float32Array(b.suit), v: b.v.slice(), b: b.b.slice(), hue: b.hue + (n++) * 47, prey: 0, herd: 0, est: true });
    s.inn |= I.SENSE | I.MOTILE;
    if (where === 'land') s.inn |= I.LIMBS | I.LAND;
    if (where === 'air') s.inn |= I.FLIGHT | I.LIMBS | I.LAND;
    if (where === 'sea') s.inn &= ~(I.LAND | I.LIMBS | I.FLIGHT);
    s.b[5] = 1; set(s); derive(s); S.sp.push(s); ZOO[k] = s;
  }
  FL.warp(3);
  return Object.entries(ZOO).map(([k, s]) => k + (k === s.kind ? '' : ' (' + s.kind + ')') + ': ' + FL.actors.filter(a => a.s === s).length).join(', ');
}
export function show(k, dist = 1, el = .35, i = 0, side = 1.2) {
  const FL = window.FL, as = FL.actors.filter(a => a.s === ZOO[k] && !a.dying && a.sc > .9);
  /* small ones live in crowds (schools and swarms): then the eye goes to the middle of one */
  for (const h of FL.paint.SHOALS) if (h.s === ZOO[k] && !h.dying) as.push({ x: h.x, y: h.y, z: h.z, hx: h.hx, hz: h.hz, L: h.ml * 2.5, g: FL.hAt(h.x, h.z) });
  const a = as[i % Math.max(1, as.length)];
  if (!a) return k + ': none in the picture';
  const D = (1.5 + a.L * 2.2) * dist, an = Math.atan2(a.hz, a.hx) + side;
  for (let j = 0; j < 3; j++) { FL.look(a.x + Math.cos(an) * D, a.y + D * el + .3, a.z + Math.sin(an) * D, a.x, a.y + a.L * .2, a.z); FL.warp(.05); }
  return `${k} (${ZOO[k].kind}) length ${a.L.toFixed(2)}, ${(a.y - a.g).toFixed(1)} over the ground, ${as.length} in the picture`;
}
export { kindOf };
