---
name: kind
description: The one standard for every kind of plant and animal in the painted world - for adding a new kind or a new family, and for reworking how one is painted and moves (as the four-legged animals were rebuilt in beasts.js). A frame for each build, masses instead of blobs, contact with the ground or the water, looked at side by side and measured, and a picture of every kind for the owner. Use for the roadmap steps "worth a closer look" (waders, birds, fish, turtles, whales, trees, grasses), whenever a species, a build or a form is added to nature.js, and when the owner says a kind "looks bad", "is a blob", "is sticks", "walks wrong", "swims wrong", "make the animals / plants better", "add a wolverine", "add more trees", "more species", "more flora and fauna", "F&F", "/kind add okapi", "/kind cranes", "repaint the birds", "herwerk de vogels", "voeg een dier toe".
argument-hint: "[add <kind>] or [a family to rework: waders | swim | flock | soar | school | glide | jelly | whale | dolphin | a tree form | grass ...]"
---

# A kind: added, or painted anew

On 2026-12-14 the owner said of the four-legged animals that the bison looked very bad, and the walking too. They were rebuilt in
`beasts.js`, and the owner called the result an awesome job. This is how that was done, for the families that are still to do.
Read `beasts.js` first: it is the example, and short.

**This is the one way.** The owner asked on 2026-12-14 for a uniform standard, so that no session invents its own way to paint or
add a plant or an animal. Reworking a family follows sections 1 to 8. Adding a kind follows "Adding a kind" below, which leans on
the same sections. Both end with "A picture of every kind". If the method itself has to change, change this file, and say so to the owner: do not work round it.

**The standard a kind must meet**, old or new, before it is shown:

- It is a real species with its scientific name, at its true size, in the regions and seasons where it really lives.
- It stands on a frame of its own build: in outline alone it can be told from its nearest relatives in the line-up.
- It is painted as masses with edges, lit by `lit`, with detail in soft steps by its size on the picture. Nothing pops.
- Where it touches the world it holds: a planted foot does not slide; nothing turns faster than it travels.
- It was looked at in the line-up beside its relatives, from the side, the front and above, near, at 45 units and at 130,
  still and moving.
- The measures of section 7 were taken, and the weakest kinds were named to the owner.
- The owner got a picture of it, in a world where it lives ("A picture of every kind").

What had held the look back was not the machine. It was: no anatomy (one stick figure for every kind), soft dabs for bodies,
legs that swung over sliding feet, and working blind from numbers and single stills. Each point below answers one of those.

## 1. Say what is wrong, in the animal's own terms

Look at it the way the owner does: through the long lens, from the side (`/recording` when they sent one). Write down the
faults as anatomy and movement, not as numbers: "the hump is a separate blob in the middle of the back", "the feet slide".
Then look up the real thing: what tells this kind from its neighbours in outline alone (a bison: hump over the shoulders, head
carried below the back, heavy front and light quarters). Those few traits are the work; the rest is detail.

## 2. A line-up before anything else

Nothing can be judged one animal at a time in tall grass. `PW.census.parade(keys, x, z, {walk, graze, sit, live, rad, gap})` in
`fauna.js` stands named kinds in a row in place of the world's animals. It knows the four-legged ones only: **extend it to the
family you are about to rework first**, with what that family needs (waders in shallow water, fish at a depth, birds on a
circle, trees in a row). Use a world where nothing hides them: a tundra plain in summer for the ground
(`PW.another(7,{biome:'tundra',layout:'plain',season:'summer'})`), and find level ground with `PW.paint.H`.

Look at every build: from the side, three-quarters, the front and above; standing, moving (several frames across one stride or
beat) and feeding; and at three sizes, since most of the time it is small: through the lens, at 45 units, at 130.

`tools/sheet.js` makes that into labelled sheets, in the pane (since step 27, 2026-12-17): `const S=await import('/tools/sheet.js')`, then
`S.sheet(name, keys, x, z, {h})` gives for each kind a row: from the side and from before at 250 px, both at 60 px, and three-quarters at 120,
each kind standing alone; `{sit:1, sec:5}` for the kinds that sit up; `S.strip(name, key, x, z, {n})` the frames of one stride; `S.poses(name, key, x, z)`
one kind from six sides. Take the same sheets before the first change and after the last: that pair is what the owner gets. **Put a kind that
was not touched on every sheet** (a lion beside the lynx): a fault in what all builds share shows there first (step 27 lost every head that way for
one commit, and saw it only when a muskox had none).
It takes birds since step 28: a wader is px high (a small one long), a bird on the water px long, one in the air px from tip to tip. `{wet:false}` keeps a wader on dry ground, `{male:false}` shows the hens,
`kinds:{mallard:{feed:'upend', sec:2.5, note:'tipped up'}}` gives one kind of the sheet its own options (`feed`: upend, dabble, dive, scoop), `walk` sets a bird on the water paddling straight on. A bird in the air is
taken with its wings level (`beat`: where in the beat, .3) and held high enough for the eye to get under it (`alt`); its large picture is **from below**, its outline, then from the side, and small: from
below and the side at 60 px, from before at 120. `S.far(name, keys, x, z, {dist, z})` shows birds in the air as the eye has them from `dist` (60) metres on a screen 1080 high: through its own lens, that picture
enlarged, and with the lens drawn in `z` (8) times, from below and from the side. What is painted of a bird goes by its share of the picture, so a bird far off cannot be judged from a near one made small.
It takes what swims since step 29: in a world under water (`PW.another(7,{biome:'reef',layout:'bank',sky:'noon'})`) a fish, a seal, a turtle, a ray or a jellyfish hangs 12 m over the floor (`alt`), the water is made clear for
the sheet (`haze`), and a kind longer than 2 m is made 2 m long so that it fits (`big:1` keeps its size); a turtle, a ray and a jellyfish get a picture from above in place of the three-quarters one. A whale or a
dolphin of the surface is shown there whole, swimming as a fish does (`census.parade` in `fauna.js` does that under water): its head, flukes and marks can be judged, its breathing cannot. For that there is
`S.watch(name, key, x, z, {on, at})`, on land over deep water: frames about a moment, from an eye that stays where it stood at that moment. `on:'entry'` with `leap:1`: a leaping dolphin's snout goes back in (the
splash); `on:'rise'`: a whale's back comes out after `down` (6) seconds under (the shape under the water before, the blow after); `on:'dive'`: the tips of the flukes are out and the snout is under; `at`: the
seconds before and after to show. `S.flicker(n)` is the flicker measure of `/check` with the eye where it is and the animals moving: take it before and after on the same view (a seeded `Math.random` gives the same
leaps twice). After a reload of the pane the page opens its own world some seconds later, over the one just asked for: a sheet taken at once is painted in the wrong world. Check `PW.W.seed` after the first sheet, and
take that one again. A name's link (`PW.send`) is known only after the world has run some 30 s.

What the sheets of step 27 taught about a head: a stroke faces the eye, so one that lies across the head is a sliver from beside it and a disc
from before it, and a soft dab wider than long reads as a ring (the "tube snout"). A head is a skull and a muzzle along it, and what lies
across (`HEAD` in `beasts.js`) is lifted and faded in by how far the eye is before it (`FRN`).

What the sheets of step 28 taught about birds: a row of pointed strokes side by side (the long feathers of a wing) reads as a row of lumps; flat strokes that overlap, each a little darker or lighter than the
next, give one back edge. A soft round dab draws as a ball whatever its length: only what is round may be one (a lapwing's hand). A bird on the water seen from before is one back, a head and a bill
across (the strokes along it are slivers then): fade the ones out and the others in by how far the eye is before it, as the heads do. A hen is not her drake in brown: give her the marks she has
(`femp` in `nature.js`), and every plumage the same keys, used or not (step 27's lesson of speed).

## 3. A file for the family, a frame for each build

- A file of its own (`beasts.js`), with two things out: what it does (`amble`) and how it is painted (`beast`). In `fauna.js`
  only the call. Take the old painter out once the new one stands.
- **Frames**: one table of defaults, one of builds that differ from it, one that says which genus has which build. All sizes
  in shares of the animal's own height, so one frame serves a fox and a wolf. The species' own numbers in `nature.js` (length,
  depth, coat) stay what they are; do not change the world.
- Parts that carry the outline are functions, not constants: the line of the back and of the belly, a chain of bones for a leg.

## 4. Paint masses, with strokes that have edges

- Shapes 2 (leaf), 1 (flick) and 0 (flat) for a body. The soft dab (3) is what made the bison a blur: keep it for what is soft
  (a muzzle, a ruff).
- A stroke seen end-on is a sliver or a blob. A mass needs strokes that run more than one way, and a part that sticks out to
  the side (a palm antler, an ear) is drawn along the animal, not out from it.
- A pointed stroke is thin at its ends: root it inside what it grows from, or it floats (ears, antlers, a tail did).
- A stroke wider than it is long turns into two blobs (an elephant's foot did).
- Light from `lit` alone: the flank that faces the eye by where the sun is, the far side darker, a lighter line along the back,
  a shade under the belly that is not black.
- What lies on the body is lifted toward the eye (`lift` in `K`), so the order holds from every side.
- Every stroke of an animal gets its own fixed seed (`ID` in `beasts.js`), or the brush marks crawl from frame to frame.
- Detail goes by how large it stands on the picture, lens included, in three soft steps (`nb`, `n1`, `n2`): never a hard
  threshold, or it pops. Far off, a leg is one line.

## 5. Movement that touches the world

The walk is believed when the feet stay where they are put. For the others, find what the same thing is: a wader's two feet;
a wing that pushes down slower than it comes up; a fish that bends where its family bends; a duck's wake.

- The clock of the gait runs with the ground covered, not with time, so a slow animal steps slowly.
- Speed and turn are eased in two stages, so that not even the acceleration jumps; an animal turns no faster than it walks.
- It looks ahead, and stops in good time where it may not go; members of a herd do not choose the same spot.
- As fast as the real one: its walking pace, how often it steps or beats, how fast it swims and flies, how fast its head goes down and up. The
  owner, 2026-12-15: reality goes before calm, an animal is not slowed to make it restful. Sudden is still not fine: nothing may jump, every
  change of speed and of turn is eased. `tools/paces.mjs` (`node --import ./tools/headless.mjs tools/paces.mjs`) prints every kind's pace and
  beat beside the true one and marks what is under three quarters of it: a new kind gets its true figures there.
- The small birds are the exception (the owner, 2026-12-16: true wing beats for every bird would be overdone, the true pace is meant for the
  larger animals): their wings beat three times a second at the most, not the real ten, no blurred wing is built, and those that wheel go
  at 6 m/s, at which the eye can still show one. The small waders keep their slow pace for the same reason: their legs would be a blur.

## 6. Look, name the fault, mend it, look again

Expect ten rounds. Each round: the line-up, each build close, one sentence for what is wrong ("the neck is carried too low",
"a notch between rump and hock"), one mend. Reload with `location.reload()`: going to another seed does not load changed
modules. Keep the set-up for the line-up in `localStorage` so a reload costs one call.

## 7. Measure

- **Contact**: over 100 seconds for several animals, a planted foot moves 0. Log `a.ft` each frame, as `MEAS` did (step with
  `PW.run(1/30,30)` in one call: between two calls the page paints frames of its own, with a longer step, and those show as
  jumps that are not there).
- **Calm**: the largest acceleration and turn of an animal, and their change from frame to frame. The four-legged ones at
  their true pace (since 2026-12-16): 1.0 m/s² and 0.8 rad/s, the change of the acceleration under 0.2 m/s² a frame (at the
  half pace they had before: 0.5 m/s² and 0.45 rad/s).
- **Pace**: `tools/paces.mjs` (section 5): no line marked. And the eye: `tools/closer.mjs` and `tools/visits.mjs` on worlds
  with the kind (`/check`, Eye): a faster animal turns the head faster after it.
- **Speed**: a frame with every animal and with none (`PW.census.parade([],0,0)` empties the world), on seed 30.
- **Picture**: the scan of `/check`, with the kinds large in the picture, and count values below zero too.
- **The eye's own view**: let it find a herd itself (`/check`, Picture) and look at that, not only at the line-up.

## 8. Tell the owner

Open it in Firefox on a world where the family lives, and send the pictures ("A picture of every kind"). Say what changed, what
was measured, what was only looked at, and **name the weakest kinds that remain**: the owner will see them anyway. Put it on record in `ROADMAP.md` with status `look`;
it is done when the owner says so, kind by kind.

## Adding a kind

A new kind is held to the same standard as a reworked one, and is never a copy of a neighbour with another colour.

1. **Is it real, and does it belong?** The species, with its scientific name, its true size (for a four-legged animal the height
   at the shoulder; a bird's span; a fish's length), where it lives and in which seasons. A kind goes only into the regions it
   really lives in (`BIOMES` in `nature.js`), and is away in the seasons it is away. If it hunts, or eats what is scarce, read
   what `CLAUDE.md` says under "A world that could be" and set what `nature.js` has for that. No invented forms.
2. **Which family is it?** Each family has one painter and one short way to write a kind in `nature.js` (`Q` four-legged, `Wd`
   wader, `Sw` on the water, `F` flock, `S` soaring, `Fi` fish, `Gl` gliding, `Je` jellyfish, `T` tree, `Sh` shrub, `Fl` flower,
   `Cu` cushion, `Gr` grass). Use that; read the comment above it for what each number means.
3. **Which build?** In a family that has frames (`beasts.js`: `BUILD` and `KIND`), find the build of its genus.
   - Its genus is listed: write the kind in `nature.js` with its own numbers and marks. Done with the code.
   - Its genus is not listed but a build fits (a new deer): add the genus to `KIND`.
   - No build fits (an okapi, a kangaroo, a rhinoceros): a **new build**. Work out the few traits of its outline (section 1),
     give it a row in `BUILD`, and whatever it has besides in `extras`. A kangaroo does not walk on four legs: a new way of
     moving is a new family, with a file of its own (section 3).
4. **A family that has not been reworked yet** (see `ROADMAP-ARCHIVE.md` for which are done): add the kind with what the old painter
   offers, look at it in the line-up all the same, and say to the owner that it will only meet the standard when its family's
   step is done. Do not start that step unasked.
5. **A new family** (an animal or plant that fits no painter: a snake, a seal on a beach, a fern, a climbing plant): all of
   sections 1 to 8, with its own file and its own entry in the line-up.
6. **The line-up, beside its relatives**: the new kind between the two it is most like. If they cannot be told apart in
   outline, the frame is not done. Then sections 6 and 7.
7. **Check** as `/check` says for `nature.js`: World (the same seed gives the same world; say that seeds now give other worlds
   where they do), Picture, and Speed if a painter changed. Find a seed where it lives (the World check prints them) and show
   that world in Firefox.
8. **Its picture**, as "A picture of every kind" says.
9. **On record**: `README.md` where it counts the kinds or names the families; `ROADMAP.md` if it was a step. Tell the owner
   the seed, and what is weak.

## A picture of every kind

The owner asked on 2026-12-14 for a picture of every kind this skill makes: each kind added, and each kind of a family that
was reworked. Not the line-up: the kind **in a real world where it lives**, among that world's own plants, as the picture
paints it. The work is not shown until these are sent.

1. Find a seed where the kind lives: the World check of `/check` prints which kinds a seed has; take one whose season and
   land show it well. Open it (`location.hash='#8';location.reload()`), and let the land be painted: `PW.run(20);PW.run(20)`.
2. Set the eye before it: `PW.portrait('bison')` (`main.js`) picks the herd of that name that is seen best and a place on the
   sunny side, from the side of the animals, that the land, trees, shrubs and other animals do not hide it from, and says how
   many animals, how far, and through which lens. Options: `k` another herd, `pick` the next best place, `d` how far, `up` how
   high in the animal's own heights, `fov` the lens. Tall grass and flowers hide small kinds from low down: go higher (`up:2.5`
   for most, `4` to `6` for a fox or a hare, with `fov:14` to `18`) before going nearer. Small kinds walk out of a narrow
   lens in the moment before the shot: take two or three and keep the best. Use the full name (`'Red fox'`): a part of it
   matches other kinds too. It knows what `PW.herds()` lists (what stands on the land;
   under water what swims there): for a bird in the air or a plant, set the eye with `PW.look`, and add to `portrait` what
   that family needs.
3. Look at it before it goes out (a screenshot of the pane). The kind must be plain to see and be itself: not behind a trunk,
   not a speck, not cut by the edge. If it looks wrong in its own world, that is a fault to mend (section 6), not a picture
   to leave out.
4. Save it: `await PW.shot('bison-seed8')`. The server (`tools/serve.py`) writes `bison-seed8.jpg` to the folder it gives
   back, outside the repo: pictures are not committed. An older server does not know this: restart it.
5. Send them in the conversation with the tool that shows files to the owner, each with the kind's name and its seed in the
   caption, so they can go and watch it. One picture for each kind; two kinds that stand together may share one if both are
   plain to see and both are named. More than eight: put them on sheets of six with `magick montage`, each labelled with its
   name (`-label`), rather than a long row of single files.
6. Say with them that the eye was set by hand: closer and lower than it drifts by itself. Where the difference is large, send
   one picture the eye made on its own as well (`/check`, Picture, the closer look).
