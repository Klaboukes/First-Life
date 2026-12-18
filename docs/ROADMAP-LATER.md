# Roadmap: later, perhaps

What turned up on the way and is no step, by subject. `(→ 34)` says which step takes an entry up; what is built goes out, to the end of `ROADMAP-ARCHIVE.md`.

## Four-legged animals

- A stride of their own for the builds that still step too often (step 27 did it for the kinds it reworked: `str`). The heads of the dog, the pig and the bear builds were done on 2026-12-17 (`ROADMAP-WEAKEST.md`).
- A cheetah's spots and a lynx's flecks by their size on the picture: they are painted at 20 px, where none can be seen (step 27).
- A marmot at its burrow, a hare in its form, monkeys that groom and climb: step 27 gave them the sitting only.

## Birds

- (→ 46) Starlings as one cloud that changes its shape as it wheels: built in step 25 (commit ff93108, `place` in `fliers.js`) for the 11 m/s they fly, and taken out with that speed
  (1bc9ae7). At the 6 m/s they wheel at it would be a form of its own, to be looked at and measured as one. Step 28 gave the starling its shape and left the cloud.
- Cranes that pass: a V that crosses the sky once in a while and is gone, by day, in place of a flock that flies its rounds over the world all season (step 28).
- A feather edge for the wing: the long feathers of a soaring bird end square, and a small bird's arm is two or three blocks; a stroke with one slanted end would give both a clean back edge (step 28).
- What a wader shows from before: a breast and a face across, as the birds on the water have since step 28 (`fr` in `swimmers.js`).
- (step 26 tried: see its record) A small bird at the pace it really flies, and a link for every fast bird: the eye would have to wait where the bird comes straight at it, or be allowed a shorter look than four
  seconds (`SPAN` in `visit.js`). Step 25 left starlings, swallows and queleas at 6 m/s for this, and twelve names of 491 without a link.
- (step 35 built it for geese and cranes) The birds in the air never come down: geese and gulls land on the water or the shore, a vulture drops to a carcass. And the eye never
  looks closer at a bird in the air (found in step 12).

## The sea

- How long a whale, a loon or a diving duck stays under, as it really does (step 25 left the times: they are far shorter than true).
- The reef of world 14 costs 0.6 ms more a frame since the fish cruise (step 25: 5.5 → 6.1 ms), with as many strokes: find where it goes. Step 29, one world to a window and the eye held still, had 5.3 to 5.7 ms
  on code with the cruise in it and no 6.1; step 25's figure was the fourth page of a window. Take the code before step 25 the new way, or drop this.
- A band that runs on into the fins of a moorish idol and a bannerfish: since step 29 a band of a flat fish ends inside the body's outline (`marks` in `fishes.js`).
- What a flat fish and a dolphin show from before: a face across, as the birds on the water have (step 29 left them a sliver and a dot).
- A whale that breaches, a tail slap, a dolphin's bow wave: step 29 built the splash they would use (`splash` in `whales.js`).
- A moray eel (Gymnothorax javanicus) would show a reef's eel; the fish frames can bend all along, but it lives in holes in the reef
  (step 10 or a new kind). Found 2026-12-15, in step 13.
- An orca (Orcinus orca), with the tallest fin of all, and a pod that surfaces together: no region has one; it lives off Hokkaido, in the
  Arctic in summer, off California and in the Strait of Gibraltar (`/kind add`). The eye never looks closer at a whale or a pod: they show
  for some seconds a minute, and a look would have to wait for the next breath. A whale under clear water shows nothing until it breaks the
  surface; a dark shape under the water before it does would be true. A humpback that breaches or slaps its flippers. Found 2026-12-15,
  in step 15.

## Sky and weather

- (→ 34) **Who is about at night** (step 10's matter; found 2026-12-15, in step 20). A night has the day's animals now: vultures and storks circle on warm air that is not there, swifts hunt, herds graze.
  What it would take: the sky is drawn before the animals (its dice are its own, so it can be; only `before` and `behind` need the eye's start, which comes after them), a kind says in
  `nature.js` whether it is about by night, by day or both (`when` does it for seasons), `animals()` leaves out or lays down the day's kinds (the four-legged ones can rest: `beasts.js`),
  waders roost, and the kinds of the night are added by `/kind` (an owl, a nightjar, bats; under water the parrotfish sleep and squirrelfish come out). `begin` then reckons with who shows.
  The same for weather: no bird soars under a closed sky or before a storm.
- (→ 33) The sun has no path on the water as the moon has (`uMist.w` in `brush.js` draws the moon's light out downward in the mirror); it would suit a low sun before the eye (step 20).
- A rainbow, opposite a low sun where rain falls far off. Lightning stays out: nothing may flash (step 20).
- (→ 33) Snow falls but does not settle on what it falls on, far rain never comes nearer, and the ground is not wet after it. Under water, rain would show as rings on the surface from below (step 20).
- (→ 33) The shadows of clouds on the land know nothing of a bank: under a storm's wall the far land is as sunlit as the near (step 20).
- The stars are placed by dice, not as they stand in the sky, and the moon's shape is not tied to where the sun went down: a waxing moon may stand anywhere (step 20).
- A valley never has the sun set before or behind the eye: it opens toward its sun, which the land needs before the eye's loop is known (step 20).

## Plants

- Flowers that close or turn: crocus and gentian shut in shade, sunflowers stand toward the morning. Seed heads after the flower (the plumes of prairie smoke,
  the down of a fireweed) in the next season (found 2026-12-15, in step 17).
- The snow on a spruce or fir is a scatter of white dots; snow lying along the boughs would read better (found 2026-12-15, in step 16).

## The eye and the page

- A word on the page for what the eye is looking at (step 21; the second click that goes on to another of the kind is built, step 36).
- The eye's own loop still goes through a kelp now and then, and close past the crown of a tree alone (`eyeAt` reckons with woods, not with single plants); a steered eye does not. Struck from step 36: it moves the loop, so what every seed gives, and needs the whole Eye measure.
  `between` and `high` in `eye.js` could serve the loop too (found 2026-12-15, in step 19).
- A key to keep the eye from looking closer, for those who want the wide view only.
- A look of the eye's own that lets go early (step 26: a third of them, most for one of the herd that goes behind something): a place could be judged by where the herd is walking to, not only by where it stands.
- The eye's own look on a coral island and in other worlds whose animals stand far from the loop: a loop that passes the shore (`track` in `world.js`), or a look from the loop through the long lens where the sight is clear (step 26).
- The eye is away from its loop for more than half the time in a rich world (step 26). If that is too much: `OWN.every` longer, or a look only at what lies within 30 units.
- A dark blob with white marks in the owner's picture of the tundra (world 926299) was never explained. Likely a boulder
  with snow on its top, seen from above: in tundra 129 in winter they look just so (found 2026-12-15, in step 4).

## Tools and measures

- `tools/bench.html` with several worlds, each in a page of its own in one window: the later ones come out 2 to 4 ms dearer in some runs (step 28; step 23 saw it too). `same=1` and one world to a window
  do not have it. Find what the pages before leave behind, or make `same=1` the only way. Since 2026-12-17 the page before is taken down first (`gone` in `tools/bench.html`); one clean run since, three more are owed (`ROADMAP-SWEEP.md`).
- A frame makes some 2.5 to 3.3 MB of garbage (step 28, in node, by the heap's growth; not checked in a browser): if that holds there, it is what the collector's pauses come from.
- The true paces and beats in `tools/paces.mjs` are mostly from memory or reckoned from size: look them up kind by kind, and correct the code where one is off.
- The flicker count of the `check` skill takes paint that moves for flicker (step 25): a count that leaves out what moves with an animal would say more.
- `tools/sheet.js`: a view from above for a fish (the wrasse's hump from above was not looked at in step 29), and a pod near by in `tools/bench.html` (the frame with a splash and shapes in it was not measured).
- `tools/bench.html` waits on the frames of the page: a window that another one covers gets none, and it never ends, unless Firefox runs in a profile with occlusion tracking off (the `check` skill; step 36 left the bench as it is). A minimised window still stops.
