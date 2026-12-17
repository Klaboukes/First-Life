---
name: kind
description: The one standard for every kind of plant and animal in the painted world - for adding a new kind or a new family, and for reworking how one is painted and moves (as the four-legged animals were rebuilt in beasts.js). A frame for each build, masses instead of blobs, contact with the ground or the water, looked at side by side and measured. Use for the roadmap steps "worth a closer look" (waders, birds, fish, turtles, whales, trees, grasses), whenever a species, a build or a form is added to nature.js, and when the owner says a kind "looks bad", "is a blob", "is sticks", "walks wrong", "swims wrong", "make the animals / plants better", "add a wolverine", "add more trees", "more species", "more flora and fauna", "F&F", "/kind add okapi", "/kind cranes", "repaint the birds", "herwerk de vogels", "voeg een dier toe".
argument-hint: "[add <kind>] or [a family to rework: waders | swim | flock | soar | school | glide | jelly | whale | dolphin | a tree form | grass ...]"
---

# A kind: added, or painted anew

On 2026-12-14 the owner said of the four-legged animals that the bison looked very bad, and the walking too. They were rebuilt in
`beasts.js`, and the owner called the result an awesome job. This is how that was done. Read `beasts.js` first: it is the example.

**This is the one way.** The owner asked on 2026-12-14 for a uniform standard, so that no session invents its own way to paint or
add a plant or an animal. If the method itself has to change, change this file, and say so to the owner: do not work round it.

**Keep it light.** The owner, 2026-12-17: a rework may not cost what the sweep's first steps did (two hours and 350 tool calls
each). Cure the fault that was named, look at it on one sheet, take the measures that fit what was changed, and stop.

**The standard a kind must meet**, old or new, before it is shown:

- It is a real species with its scientific name, at its true size, in the regions and seasons where it really lives.
- It stands on a frame of its own build: in outline alone it can be told from its nearest relatives on the sheet.
- It is painted as masses with edges, lit by `lit`, with detail in soft steps by its size on the picture. Nothing pops.
- Where it touches the world it holds: a planted foot does not slide; nothing turns faster than it travels.
- It moves as fast as the real one (section 5).
- It was looked at on a sheet beside its relatives and an untouched kind, and the weakest kinds were named to the owner.

## 1. Say what is wrong, in the animal's own terms

Look at it the way the owner does: through the long lens, from the side (`/recording` when they sent one). Write down the
faults as anatomy and movement, not as numbers: "the hump is a separate blob in the middle of the back", "the feet slide".
Then say what tells this kind from its neighbours in outline alone (a bison: hump over the shoulders, head carried below the
back, heavy front and light quarters). Those few traits are the work; the rest is detail.

## 2. One sheet, before and after

Nothing can be judged one animal at a time in tall grass. `tools/sheet.js` stands named kinds in a world where nothing hides
them and makes one labelled picture: each kind from the side and from before at 250 px, both at 60 px, and three-quarters at
120. It takes four-legged animals, waders, birds on the water and in the air, what swims, and plants; `tools/sheet.md` has its
options, the worlds to use and its traps. Underneath it are `PW.census.parade` (`fauna.js`) and `PW.lineup` (`flora.js`).

- Take the sheet before the first change and after the last: that pair is what the owner gets.
- **Put a kind that was not touched on every sheet** (a lion beside the lynx): a fault in what all builds share shows there
  first (step 27 lost every head that way for one commit).
- Other views only for what the rework touched: the frames of a stride (`S.strip`) when the gait changed, from above for what
  is seen from above, far off (`S.far`) for a bird in the air: what is painted goes by its share of the picture, so a far bird
  cannot be judged from a near one made small.

## 3. A file for the family, a frame for each build

- A file of its own (`beasts.js`), with two things out: what it does (`amble`) and how it is painted (`beast`). In `fauna.js`
  only the call.
- **Frames**: one table of defaults, one of builds that differ from it, one that says which genus has which build. All sizes
  in shares of the animal's own height, so one frame serves a fox and a wolf. The species' own numbers in `nature.js` (length,
  depth, coat) stay what they are; do not change the world.
- Every frame and every plumage of a family has the same keys, used or not (`BASE`): in Firefox, objects of differing shape
  made the crossing 0.9 ms a frame dearer (step 27).
- Parts that carry the outline are functions, not constants: the line of the back and of the belly, a chain of bones for a leg.

## 4. Paint masses, with strokes that have edges

- Shapes 2 (leaf), 1 (flick) and 0 (flat) for a body. The soft dab (3) is what made the bison a blur, and it draws as a ball
  whatever its length: keep it for what is soft or round (a muzzle, a ruff).
- A stroke faces the eye: seen end-on it is a sliver or a blob. A mass needs strokes that run more than one way, and a part
  that sticks out to the side (a palm antler, an ear) is drawn along the animal, not out from it.
- What lies across (a face, a breast, a bird on the water seen from before) is faded in by how far the eye is before it, and
  what lies along is faded out (`HEAD` and `FRN` in `beasts.js`). A head is a skull and a muzzle along it, not a tube.
- A row of pointed strokes side by side reads as a row of lumps (the long feathers of a wing): flat strokes that overlap, each
  a little darker or lighter than the next, give one edge.
- A pointed stroke is thin at its ends: root it inside what it grows from, or it floats (ears, antlers, a tail did).
- A stroke wider than it is long turns into two blobs (an elephant's foot did).
- Light from `lit` alone: the flank that faces the eye by where the sun is, the far side darker, a lighter line along the back,
  a shade under the belly that is not black.
- What lies on the body is lifted toward the eye (`lift` in `K`), so the order holds from every side.
- Every stroke of an animal gets its own fixed seed (`ID` in `beasts.js`), or the brush marks crawl from frame to frame.
- Detail goes by how large it stands on the picture, lens included, in three soft steps (`nb`, `n1`, `n2`): never a hard
  threshold, or it pops. Far off, a leg is one line.
- A female is not her male in brown: give her the marks she has (`femp` in `nature.js`).

## 5. Movement that touches the world

The walk is believed when the feet stay where they are put. For the others, find what the same thing is: a wader's two feet;
a wing that pushes down slower than it comes up; a fish that bends where its family bends; a duck's wake.

- The clock of the gait runs with the ground covered, not with time, so a slow animal steps slowly.
- Speed and turn are eased in two stages, so that not even the acceleration jumps; an animal turns no faster than it walks.
- It looks ahead, and stops in good time where it may not go; members of a herd do not choose the same spot.
- As fast as the real one (the owner, 2026-12-15: reality goes before calm): its pace, how often it steps or beats, how fast
  its head goes down and up. Sudden is still not fine: every change of speed and of turn is eased. `tools/paces.mjs`
  (`node --import ./tools/headless.mjs tools/paces.mjs`) prints every kind's pace and beat beside the true one: a new kind
  gets its true figures there.
- The small birds are the exception (the owner, 2026-12-16: the true pace is meant for the larger animals): their wings beat
  three times a second at the most, no blurred wing is built, and those that wheel go at 6 m/s. The small waders keep their
  slow pace for the same reason.

## 6. Look, name the fault, mend it, look again

Three or four rounds as a rule; more only for a kind the owner called bad. Each round: the sheet, one sentence for what is
wrong ("the neck is carried too low", "a notch between rump and hock"), one mend. Stop when the fault that was named is cured,
not when the kind is perfect: what is still weak is named to the owner. Reload with `location.reload()`: going to another seed
does not load changed modules.

## 7. Measure what was changed

Always: `node --check`, and that the same seed gives the same world (`/check`, World). Then by what the rework touched:

| Changed | Measure |
| --- | --- |
| How it is painted | The picture scan and the black light of `/check`, once, on the final code, with the kinds large in the picture |
| More strokes, or a new layer | The frame in Firefox before and after (`/check`, Speed: `still=1`, one world to a window), in the heaviest world that has the kind |
| A gait | Contact: over 100 seconds a planted foot moves 0 (log `a.ft` each frame, stepping with `PW.run(1/30,30)` in one call). Calm: acceleration 1.0 m/s² and turn 0.8 rad/s at the most for the four-legged ones, the change of acceleration under 0.2 m/s² a frame |
| A pace or a beat | `tools/paces.mjs`: no line marked. If the animal got faster, the eye too: `tools/closer.mjs` and `tools/visits.mjs` on a world with the kind |
| Something that moves on the water or in the air and is new (a splash, a wake) | The flicker of `/check`, the same view before and after |

Say what was measured and what was only looked at.

## 8. Tell the owner

Open it in Firefox on a world where the family lives, and send the sheet before and after. Say what changed, what was
measured, and **name the weakest kinds that remain**: the owner will see them anyway. Put them in `docs/ROADMAP-WEAKEST.md`, a row each. If it was a
step of the roadmap, put it on record as the `roadmap` skill says, with status `done`. A row leaves
`ROADMAP-WEAKEST.md` when the owner finds the kind good.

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
4. **A family that has not been reworked yet** (see `docs/ROADMAP-ARCHIVE.md` for which are done): add the kind with what the old painter
   offers, look at it on a sheet all the same, and say to the owner that it will only meet the standard when its family's
   step is done. Do not start that step unasked.
5. **A new family** (an animal or plant that fits no painter: a snake, a seal on a beach, a fern, a climbing plant): all of
   sections 1 to 8, with its own file and its own entry in the line-up.
6. **The line-up, beside its relatives**: the new kind between the two it is most like. If they cannot be told apart in
   outline, the frame is not done. Then sections 6 and 7, as far as they fit what was added.
7. **Check** as `/check` says for `nature.js`: World (the same seed gives the same world; say that seeds now give other worlds
   where they do), Picture, and Speed if a painter changed. Find a seed where it lives (the World check prints them) and show
   that world in Firefox.
8. **On record**: its line in `lore.js`, under the same name (something worth knowing, two short sentences); `README.md` where it counts the kinds or names the families; `docs/ROADMAP.md` if it was a step. Tell the owner
   the seed, and what is weak.

## No picture of every kind

Until 2026-12-17 this skill asked for a picture of every kind, in a world where it lives, sent to the owner. The owner scrapped
that rule that day: it cost more than it gave. One line-up sheet before and after is enough to show a rework (`tools/sheet.js`);
the owner looks at the kinds in Firefox. `PW.portrait('Red fox')` (`main.js`) still sets the eye before a herd of that name and
`await PW.shot('name')` still saves the picture outside the repo, for when one picture is asked for.
