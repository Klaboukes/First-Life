# Roadmap: later, perhaps

What turned up on the way and is no step. In this list an arrow says which step takes an entry up.

- (→ 36) A stride of their own for the builds that still step too often (step 27 did it for the kinds it reworked: `str`). The heads of the dog, the pig and the bear builds were done on 2026-12-17 (`ROADMAP-WEAKEST.md`).
- (→ 36) A cheetah's spots and a lynx's flecks by their size on the picture: they are painted at 20 px, where none can be seen (step 27).
- (left by 35) A marmot at its burrow, a hare in its form, monkeys that groom and climb: step 27 gave them the sitting only.
- (→ 36) `tools/bench.html` with several worlds, each in a page of its own in one window: the later ones come out 2 to 4 ms dearer in some runs (step 28; step 23 saw it too). `same=1` and one world to a window
  do not have it. Find what the pages before leave behind, or make `same=1` the only way. *2026-12-17: the bench only sent its frame to the next address, so the page before stayed in the frame's history, where Firefox may keep it whole, with its WebGL context and its buffers at the
  measured size; two such behind the third fits what step 28 saw (not with two pages, not with `same=1`). Now a page is taken down first (`gone` in `tools/bench.html`: the context given up, the canvas emptied, the frame itself replaced). That this was
  the cause is read from the code, not shown. One run in Firefox (`seeds=30,29,168,30&still=1&mp=2.07`, shared profile, on mains, the owner's Firefox open beside it): the savanna delta 6.8 ms as the first page and 6.8 as the fourth
  (29: 9.8, 168: 8.2). The fault came in some runs only, so one clean run does not prove it gone: take three more when the machine is free.*
- (→ 36) A frame makes some 2.5 to 3.3 MB of garbage (step 28, in node, by the heap's growth; not checked in a browser): if that holds there, it is what the collector's pauses come from.
- (left by 35) Starlings as one cloud that changes its shape as it wheels: built in step 25 (commit ff93108, `place` in `fliers.js`) for the 11 m/s they fly, and taken out with that speed
  (1bc9ae7). At the 6 m/s they wheel at it would be a form of its own, to be looked at and measured as one. Step 28 gave the starling its shape and left the cloud.
- (left by 35) Cranes that pass: a V that crosses the sky once in a while and is gone, by day, in place of a flock that flies its rounds over the world all season (step 28).
- (→ 36) A feather edge for the wing: the long feathers of a soaring bird end square, and a small bird's arm is two or three blocks; a stroke with one slanted end would give both a clean back edge (step 28).
- (→ 36) What a wader shows from before: a breast and a face across, as the birds on the water have since step 28 (`fr` in `swimmers.js`).
- (step 26 tried: see its record) A small bird at the pace it really flies, and a link for every fast bird: the eye would have to wait where the bird comes straight at it, or be allowed a shorter look than four
  seconds (`SPAN` in `visit.js`). Step 25 left starlings, swallows and queleas at 6 m/s for this, and twelve names of 491 without a link.
- (left by 35) How long a whale, a loon or a diving duck stays under, as it really does (step 25 left the times: they are far shorter than true).
- (→ 36) The true paces and beats in `tools/paces.mjs` are mostly from memory or reckoned from size: look them up kind by kind, and correct the code where one is off.
- (→ 36) The flicker count of the `check` skill takes paint that moves for flicker (step 25): a count that leaves out what moves with an animal would say more.
- (→ 36) The reef of world 14 costs 0.6 ms more a frame since the fish cruise (step 25: 5.5 → 6.1 ms), with as many strokes: find where it goes. Step 29, one world to a window and the eye held still, had 5.3 to 5.7 ms
  on code with the cruise in it and no 6.1; step 25's figure was the fourth page of a window. Take the code before step 25 the new way, or drop this.
- (→ 36) One smooth patch for a pod, or fainter ones (`water` in `whales.js`): eight dolphins that dive in one place leave a grey blot (step 29). *Done 2026-12-17 (`share` in `whales.js`: fainter ones that do not add up, the foam of the splashes too, which was the blot); the row in `ROADMAP-WEAKEST.md` says what was seen.*
- (→ 36) A band that runs on into the fins of a moorish idol and a bannerfish: since step 29 a band of a flat fish ends inside the body's outline (`marks` in `fishes.js`).
- (→ 36) What a flat fish and a dolphin show from before: a face across, as the birds on the water have (step 29 left them a sliver and a dot).
- (left by 35) A whale that breaches, a tail slap, a dolphin's bow wave: step 29 built the splash they would use (`splash` in `whales.js`).
- (→ 36) `tools/sheet.js`: a view from above for a fish (the wrasse's hump from above was not looked at in step 29), and a pod near by in `tools/bench.html` (the frame with a splash and shapes in it was not measured).
- A word on the page for what the eye is looking at (step 21; the second click that goes on to another of the kind is built, step 36).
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

- The eye's own loop still goes through a kelp now and then, and close past the crown of a tree alone (`eyeAt` reckons with woods, not with single plants); a steered eye does not. Struck from step 36: it moves the loop, so what every seed gives, and needs the whole Eye measure.
  `between` and `high` in `eye.js` could serve the loop too (found 2026-12-15, in step 19).
- Flowers that close or turn: crocus and gentian shut in shade, sunflowers stand toward the morning. Seed heads after the flower (the plumes of prairie smoke,
  the down of a fireweed) in the next season (found 2026-12-15, in step 17).
- `tools/bench.html` waits on the frames of the page: a window that another one covers gets none, and it never ends, unless Firefox runs in a profile with occlusion tracking off (the `check` skill; step 36 left the bench as it is). A minimised window still stops.
- (→ 32) The kelp forest has some 7000 green anemones and the reef some 6000 carnation corals, of 12000 to 15000 plants (`solo: 0` and `small` in `nature.js`, so they stand all over):
  fewer of them would leave more to the large corals and the kelp (step 23; `nature.js` and `world.js` were left alone).
- (→ 30) In the mangrove (29) the crowns of the mangrove apple read as smooth pale discs on a stalk at 60 to 120 units: their masses keep only the
  blocked-in stroke there. One lit patch to a mass at the same rank, as the shrubs have, would cure it (step 16's trees; found 2026-12-15, in step 22).
- ~~Strokes ranked above .85 are partly dry even close by~~: built on 2026-12-17, after the owner found step 30's crowns good. The fade in `RANK` (`brush.js`) ends at 1 at the latest (`max(min(a7.x+.15,1.),a7.x+.001)`: the `max` keeps the two edges apart at rank 1), so near by every touch stands in full. In the mangrove 29 it is 6 265 of 201 660 strokes of trees (3%, not a sixth: few are ranked that high); in a near crown seen from 13 m, 6% of the picture's pixels changed by 4 levels or more. Cost: in the pane, old and new in turn in one page at the world's beginning, 6.2 to 6.8 ms both (no difference); in Firefox no figure that counts (the owner's own Firefox held a fifth to a quarter of the GPU: 14.3 and 16.4 ms before, 13.1 and 10.6 after); step 36 had 10.7 → 10.8 for the same line. Scan, 80 views each: mangrove 29 max 3.70 (the sun), reef 14 max 0.94, nothing below 0. Weak: far off, a touch ranked over .85 now comes and goes over a shorter way (rank .95: a third of it). To look for: near crowns fuller, in the mangrove and on the savanna; the sea floor's growth has the same rule.
- (→ 30) The snow on a spruce or fir is a scatter of white dots; snow lying along the boughs would read better (found 2026-12-15, in step 16).

- (built in 35) The Arctic fox has no `nograze` and so lowers its head to graze like a caribou; it hunts lemmings (step 9 counts it with the grazers).
- (built in 35) The dice can put two or three herds of one kind on one spot (three reindeer herds in boreal wetland 43); step 9 keeps a moved group off its
  own kind, the first placing does not.
- (built in 35) Browsers lower their heads as grazers do, where a moose or a giraffe would reach into a shrub or a tree. Waders keep to their depth when
  they wade, but not to still water (step 9 places them there).

- (built in 35) Blacksmith (Chromis punctipinnis) hang in great clouds in the kelp, picking plankton, as the chromis on the reef do; here they swim as a
  travelling school (`hover` in `nature.js`, a kind's change for `/kind`). And the chromis' patch is 6 to 14 m wide, so its cloud is thin
  where on a reef it stands over one coral head (found 2026-12-15, in step 7).

- A moray eel (Gymnothorax javanicus) would show a reef's eel; the fish frames can bend all along, but it lives in holes in the reef
  (step 10 or a new kind). Found 2026-12-15, in step 13.
- (→ 28) A crane in the air: the cranes (Grus, Antigone, Balearica) are waders on the ground only; they fly in a V, neck and legs stretched out,
  and `fliers.js` has the frame. They would be a flock kind of their own in the regions and seasons where they migrate (found in step 12).
- (35 built it for geese and cranes; gulls, a vulture's drop and the eye on a bird in the air are left) The birds in the air never come down: geese and gulls land on the water or the shore, a vulture drops to a carcass. And the eye never
  looks closer at a bird in the air (found in step 12).

- (built in 35) Herds that lift their heads, or move off, when a hunter comes near.
- A dark blob with white marks in the owner's picture of the tundra (world 926299) was never explained. Likely a boulder
  with snow on its top, seen from above: in tundra 129 in winter they look just so (found 2026-12-15, in step 4).
- A key to keep the eye from looking closer, for those who want the wide view only.
- (built in 35) A flamingo resting on one leg, its head laid on its back (step 6 has the pose for a heron's hunched rest only).
- A look of the eye's own that lets go early (step 26: a third of them, most for one of the herd that goes behind something): a place could be judged by where the herd is walking to, not only by where it stands.
- An animal that lies down is reckoned as standing by the sight test (`thing` in `visit.js`, `shown` in `sight.js`): a lion lying in the grass counts as seen. The posture would have to come from the animal's own file. *2026-12-17: the sight test takes each animal as high as its back is in the posture it has (`tallNow` in `beasts.js`, asked by `thing` in `visit.js` and `hidden` in `sight.js`): a hare crouched is .8 of its height, one that sits up
  has its shoulders where the painting turns them (a marmot upright taller than it stands, a baboon on its haunches lower). But no animal lies down in this code: at rest they stand, graze or sit up, so step 26's lion stood, and for a kind that
  neither crouches nor sits (a lion, a giraffe, a bison) the test is what it was, within 2 in 100. `tools/closer.mjs 30 8 secs=600`, before and after: 5 and 6 looks, then 5 and 5; the eye at most 3.56 fast, 1.27 acc, turn times lens 6.78 (8, 6, 8).
  `tools/visits.mjs 30`: 22 of 22 names with a link, worst 7.48, 2.6, 7.07. What hides a herd mate in tall grass was not found here: lying down, when a kind is given it, must tell `tallNow`.*
- The eye's own look on a coral island and in other worlds whose animals stand far from the loop: a loop that passes the shore (`track` in `world.js`), or a look from the loop through the long lens where the sight is clear (step 26).
- The eye is away from its loop for more than half the time in a rich world (step 26). If that is too much: `OWN.every` longer, or a look only at what lies within 30 units.
- (built in 35) Swans and geese that graze on land, on the bank or, in snow, where the wind has blown the ground bare (step 4); the birds on the
  water only swim. Birds on the water stay on open water in winter, where much of it would be frozen. Found 2026-12-15, in step 11 (the
  American white pelican no longer winters on the prairie: step 10). The water itself does not freeze in winter: in the taiga, the tundra
  and a high Alpine valley the lakes would be ice, with mallards and swans only where a river keeps them open (found in step 10).
- (built in 35) The coral island mixes the Caribbean (American flamingo, brown pelican, magnificent frigatebird) with the Pacific (Pacific reef heron,
  golden plover, white tern, red-footed booby): each lives in the trade-wind seas, but not all on one island. Found 2026-12-15, in step 10.
- An orca (Orcinus orca), with the tallest fin of all, and a pod that surfaces together: no region has one; it lives off Hokkaido, in the
  Arctic in summer, off California and in the Strait of Gibraltar (`/kind add`). The eye never looks closer at a whale or a pod: they show
  for some seconds a minute, and a look would have to wait for the next breath. A whale under clear water shows nothing until it breaks the
  surface; a dark shape under the water before it does would be true. A humpback that breaches or slaps its flippers. Found 2026-12-15,
  in step 15.
