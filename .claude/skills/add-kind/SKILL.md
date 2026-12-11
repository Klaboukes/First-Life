---
name: add-kind
description: Add a new kind of life to First Life (an animal or plant Earth knows, such as "add owls", "can we have crabs that walk sideways", "voeg een soort toe") - its rule in kindOf, its road in the cast, its painted form, and the checks that worlds still differ. Use when the owner asks for a new creature, plant or body shape, or for more of them.
argument-hint: "[the kind or kinds, in plain words]"
---

# Add a kind

A kind is a name for a set of genes: nothing new lives in the simulation, a lineage *is* a spider because of its plan, legs and size. So a new kind is mostly a rule, a road to it, and a drawing. Read the `sim.js` and `paint.js` chapters of `ARCHITECTURE.md` first, and the owner's wishes in `CLAUDE.md`: body shapes Earth knows, no fantasy forms, crowds only of small animals, large ones few, plants before the animals that live on them.

## 1. Can it be made of the genes there are?

Write down which genes make it, in the terms of the gene comment above `KIND` in `sim.js`: `s.inn` steps (SKEL, WARM, SHELL, LAND, LIMBS, FLIGHT, ...), `s.b[0..7]` (plan, rings, legs, cover, tail, eyes, crest, wings or build), `s.size`, `s.guild` (what it eats), `s.nic`. Most animals Earth knows can be. If one needs a gene value that does not exist, that is a bigger change (a gene value needs its part in `paint.js` and its words in `INNTXT`, see the rules in `CLAUDE.md`); say so to the owner before starting.

Prefer genes the game *steers* (the `fits` and `rarer` choices in `apply`, `legCount`, the builds in `radiate`) over ones it does not (size, guild). When a kind parts from a wider one only by an unsteered gene, add it to `WIDER` in `sim.js`, so a world whose cast lacks it keeps the lineage as the wider kind instead of throwing it away.

## 2. In sim.js

- `KIND`: `name:['plural words',family,camera weight,group]` (family 0-8 is the colour in the tree, `FAM` in `game.js`; copy a near kind).
- `kindAs`: one line in the right branch (sea / land / air), *before* any wider rule that would catch it first. Keep the order: more particular before more general.
- `TASTE`: its leaning `[wet, hot]` (gas third, if it cares).
- `castOf`: a road to it in the right place of the story (it comes after what it lives on or comes from: insects before what eats them, a walker before what goes back to the sea). Use `some(n,{kind:w})` with `will(p)`, and keep the weights so no road becomes the likeliest.
- `dice`: if it needs a form that is drawn by `maybe` (a build, a cover, a crest), add it to the `give` list so the form is there when the cast wants the kind; new `maybe` draws go *after* the old ones. Add it to an `ease` when the step to it should come easier in worlds that have it.

## 3. In paint.js

- `MOVE`: `[way, speed, base length, length per size]` (way 2 swims, 3 lies on the bed, 4 walks, 5 flies). Length decides crowds: under 1.6 (1.45 for flyers) it goes about in a crowd.
- `ZONE` (a place of its own: 1 the crowns, 2 along the water, 3 the beach, 4 the shallows) or `FLY` (1 low, 2 high), if it keeps to one.
- A draw function beside the others before `drawActor`, and its name in `DRAW`. Use the frame: `f` forward, `r` right, `u` up, in body lengths. `ls` for a straight stroke, `lc` for one that bends (bodies that wind), `dab` for a spot. Colours `K1` body, `K2` accent, `K3` dark, `KL` light; skip small marks when `afar`. Pale spots on a body read as eyes: use dark ones for plates and seams.
- Nothing may pop and nothing jerks: let motion come from `aph` (the phase) and the speed, never from `Math.random` per frame.

## 4. Look at it

Add a line to `GENES` in `tools/zoo.js` (where it lives and the genes that make it). Then in the pane, in any world:

```js
window.Z = await import('/tools/zoo.js?' + Date.now()); Z.open(['owl']); Z.show('owl', 1, .3)
```

`open` runs the world to its end and gives the kind a lineage of its own; `show(k, dist, elevation, i, side)` puts the eye beside one (or beside the middle of its crowd). Look near and far, by day and at dusk, and from under the water for swimmers. Fix what reads as something else.

## 5. Measure

Run the harness on a copy in the scratchpad (it reads the files when it starts, so editing during a run spoils it), against a copy from before the change:

- `node tools/harness.js div 48`: the new kind is met in some worlds (`kinds ever seen`), nothing new under `never:`, and the old kinds are not crowded out.
- `node tools/harness.js alike 24`: the middle share of kinds two worlds have in common stays about where it was (25% to 26% in December 2026).
- `node tools/harness.js order 24`: nothing out of the natural order.
- `node tools/harness.js web 12`: who hunts whom still makes sense.
- `node tools/harness.js sum`, and `rolled` when `dice` changed.
- `FL.bench` in a late world, same seed before and after: the number of kinds costs no frame time (actors are capped by `MAXA` and `MAXM`), but a heavy drawing can.

Then `/check`, a line on the kind in the `sim.js` chapter of `ARCHITECTURE.md` (the kind count there too), a short entry in `docs/checks.md`, and show it in Firefox.
