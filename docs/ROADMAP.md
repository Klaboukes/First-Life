# Roadmap

What is still to be done. Steps that are built are in `ROADMAP-ARCHIVE.md`, each with its record and what it measured; a step keeps its number there. Begun on 2026-12-14;
the sweep was added on 2026-12-15. Steps 8 and 21 are built but just miss their goal. Step 26, which was to end them, is built and misses part of its own (its record says by how much); step 18 met its numbers through it and is in the archive. The sweep landed on 2026-12-17; what it left is in one list, "Left over from the sweep".

**A step that paints a family** begins with "By `/kind`". The `kind` skill (first named `repaint`) is the one standard for that
work: a line-up, a frame for each build and the measures (a picture of every kind was part of it until the owner
scrapped that on 2026-12-17). All of it belongs to the
step's "Done when" and is not written out again here; a step says only what is its own.

| # | Step | Status | After |
| --- | --- | --- | --- |
| 8 | A closer look that shows the herd | busy | 2, 6 |
| 21 | Two lists, and a click takes the eye there | busy | 19 |
| | **The sweep** | | |
| 25 | Every animal at its true pace | busy | |
| 26 | The eye finds its own look the way a click does | busy | 21 |
| 27 | The weakest four-legged animals | busy | |
| 28 | The weakest birds | busy | 25 |
| 29 | The weakest of the sea: dolphins, whales, fish, turtles | busy | 25 |
| 30 | The weakest trees and shrubs | busy | |
| 31 | Meadows that close, and flowers that stand out | busy | |
| 32 | The weakest corals, and who covers the sea floor | busy | |
| 33 | The weakest skies | to do | |
| 34 | Who is about at night, and in bad weather | to do | |
| 35 | Animals that do what they really do | to do | 25 |
| | **Out into the world** | | |
| 37 | It runs on a real phone | to do | |
| 38 | Clips | to do | |
| 39 | A newcomer begins in a chosen world | to do | |
| 40 | The picture on GitHub | to do (the owner) | |
| 41 | The first posts | to do (the owner) | 37 to 40 |
| 42 | Nature lovers | to do (the owner) | 34, 41 |
| 43 | Something to come back for | to do (the owner) | 41 |
| | **Scenes** | | |
| 44 | The river crossing | look | |
| 45 | Salmon up a waterfall, and the bears that fish | held (the owner, 2026-12-17: first the crossing must convince) | 44 |
| | **Spectacles**: many small things moving as one, each in a world of its own | | |
| 46 | A murmuration of starlings at dusk | to do | |
| 47 | Monarchs on their wintering firs | to do | |
| 48 | Flamingos on a soda lake | to do | |
| 49 | Snow geese lifting off a marsh | to do | |
| 50 | Bats leaving a cave at dusk | to do | |
| 51 | Fireflies in a forest at night | to do | |

## The budget

The rule is in `CLAUDE.md`: 30 frames a second, and the heaviest world under 25 ms a frame in Firefox on the owner's laptop.
About 10 ms were used on 2026-12-14; after step 24 the mangrove costs 7.4 ms a frame back to back at the pixels of a
1920x1080 screen, where it cost 8.6 (`tools/bench.html`, `mp=2.07`). The rest was shared out on 2026-12-14, so that the first steps do not take what the
last ones need:

| What | Steps | Share |
| --- | --- | --- |
| Plants | 16 and 22 together; 17 and 23 together | 4 ms; 3 ms |
| Animals | 4, 6, 11 to 15, each by its own figure | 3 ms |
| Skies | 20 | 0.5 ms |
| Kept spare | | about 4 ms |

Step 24 pays for itself. A share can be moved when the owner asks; a step that needs more says so before it takes it.

## 8. A closer look that shows the herd

In a mangrove wetland (seed 29) and on a small coral island (seed 3) the eye never looked closer: no herd stood within reach
and clear of trees. And where it does look closer, tall grass can stand between: on the savanna (seed 30) lions and gazelles
could not be seen from low down on 2026-12-14, only from higher up.

Rewritten on 2026-12-14. The coral island holds waders, flocks and dolphins and nothing on four legs, so a closer look there
shows waders: this step waits for step 6. What it does itself is in the eye: it looks for a herd it can see, from a height
and a side where neither trees nor grass hide it (`PW.portrait` in `main.js` does this for a picture, by hand).

Done when: over 20 land seeds, the eye looks closer at least once in every loop; and in ten closer looks on the savanna and
the prairie, the animals looked at are not hidden by grass or trunks for more than a quarter of their height.

2026-12-15, built while the owner was away; in `main.js` (`closer`, `sees`, `hidden`), with the grass as the eye reckons it in `flora.js`
(`grassAt`, the same sums as the grass that is painted). The eye's own way stays the world's: it turns only its head and draws only the lens,
and picks the moment. Of the herds it might look at it tries the best, one a frame, and takes the first it will see well from where it will
be while it looks: when the head has turned, when the lens has drawn and when it is about to let go (`spot` gives where the eye will be). There
the animals must stand at least a twelfth of the picture high, no rise in the ground or tree may stand between, two fifths of each animal's
height up must be seen through the grass before it (how tall and thick the grass stands there), and the line to each must pass the plants by
it, each a post of its height and crown, under a tree's crown only its trunk; an animal that walks counts also where it is going. On land the
head may turn to a herd as far as a little behind the side (1.9) and follow it to 2.4 as the eye travels on; the wider the turn, the slower,
so that the head never turns faster than it did for a narrow one. The eye slows a step earlier as the head turns, and goes on again only as the
lens lets go. Once the lens has drawn, it waits out a tree that passes before the herd for six seconds, and lets go if the animals have walked
into grass that hides them. Under water it looks closer as before. `PW.near.why` says why a look ended; `PW.seeing` holds the tests.

Measured in the pane. Each world one whole loop from its start, the eye stepped at 0.1 s (`PW.drift`, the animals standing), on 20 seeds of
land (1, 2, 3, 4, 6, 7, 8, 9, 11, 12, 13, 15, 16, 17, 18, 19, 20, 29, 30, 34). Before: 14 of 20 looked closer; not at all on the coral
islands 3, 6 and 7, the archipelago 11, the valley 15 and the mangrove 29. After: all 20, 1 to 5 times a loop (3, 6, 7 at flamingos and egrets
on the shore, the head turned 1.1 to 1.3 to the side). The eye, the worst of the 20, before and after: pan 2.0 and 1.6 deg/s, tilt 1.7 and 1.3,
turn times the lens 6.5 and 6.0, change of the pan 0.64 and 0.35 (after, the worst step of every world 0.34 to 0.35 and the next as large:
none stands out), the lens 0.15 and 0.15 a second. Speed and acceleration the same with and without looking closer (at most 2.97 units/s and
0.79 units/s²). Under water, 200 s each of reef 14, kelp 5, bank 10 and the deep 48: one look (a loggerhead in 48), pan 1.3, turn times the
lens 2.5.

Hidden or not, with the animals walking (`PW.run`), ten looks that reached their lens: the picture rendered as it is, without the plants
(trees, shrubs, grass) and without the animals too; a row of an animal counts hidden when less than half its pixels show as they would with no
plants (water and ground do not count; the check skill has the method). Before: prairie 8, 9 looks in 7,170 s and then none for 1,400 s,
none of 33 animal views hidden over a quarter; savanna 30, 10 looks, none of 93 over a quarter, but 10 more tries let go half-way. After:
prairie 8, two runs of ten, none of 36 and none of 33 over a quarter, 0 and 1 let go half-way; savanna 30, two runs of ten: none of 69 over a
quarter (6 let go half-way, trees came between), and one look in ten at Thomson's gazelles in which one gazelle of four was hidden 47 to 71%
in its three views (4 of 79 views; 1 let go half-way). So the savanna is not met in every run: a gazelle (70 cm) that walks into red oat
grass taller than itself after the eye turned to it stays hidden until the eye lets go. A rule that kept the eye off herds standing in grass
taller than themselves left the savanna's loop with no look at all, so it was not kept. The step stays busy for that.

The cost: the test of one herd a frame, 0.03 to 0.15 ms on the average, under 0.5 ms in 99 of 100, at the most 2.4 ms (pane, seeds 2, 8, 13,
29, 30). Pictures: `step8-*` in `%TEMP%\painted-world-shots`.

To look for: the head turned far to the side on the coral islands (flamingos, 3, 6, 7), whether that is calm; the eye that slows sooner as it
turns; a look that lets go half-way when a tree comes between.

2026-12-17 (step 26): the eye now goes to a place from which the herd stands clear, instead of turning its head from the loop. Still `busy`: in two runs of ten looks each an animal was hidden over a quarter in 5 of 47 and 0 of 42 views
on the savanna (30), 0 of 44 and 4 of 37 on the prairie (8), 0 of 139 and 1 of 148 on the reef (14); and it looks closer twice or more in every 400 seconds in 11 of 20 worlds, not in all. Step 26's record has the rest.

## 21. Two lists, and a click takes the eye there

The owner asked for two things. The button and the list "Who lives here" become two: "Who lives here" for the animals and
"What grows here" for the plants, each with its own button and key (L and G, see step 19). And a name in a list can be
clicked: the eye goes to that plant or animal for a closer look.

It comes after step 19 because the eye leaves its loop here in the same way, and has to do it as calmly. Near by, the head
turns and the lens draws in (`closer` in `main.js`); far off the eye travels there first. A kind that has no place to go to
(birds that are away in the air) follows the eye's gaze as far as it can, or its name is not a link.

The owner's choices, 2026-12-14:

- **The eye travels there a bit faster than the loop**, at the speed of a steered eye, also to a kind on the far side of
  the world. It travels; the picture is not painted afresh there.
- **A short pause to look** at what was clicked, and then the loop goes on, as after steering.

Added on 2026-12-14: setting the eye before a kind where the land does not hide it is what `PW.portrait` in `main.js` does for
a picture; this step can build on it. A click shows every kind close, also the families that are not yet painted anew: that
is no reason to wait, but the weak ones will show.

To settle when building: how long the pause is (the eye looks closer at a herd for half a minute now); which of a kind's
groups or plants is chosen (the nearest, or the one that stands clearest).

Done when: at 1366x768 each list fits without scrolling; every name that can be clicked brings one of its kind to at least
60 px on the picture; on the way there and back the eye keeps to the numbers of a steered eye in step 19, and the turn
times the lens stays under 8 °/s; the list goes away when the mouse rests, as now.

2026-12-15, built while the owner was away. Two lists, L and G, each with its button. A name with a fine line under it can be clicked. The finding is in a file of its own, `visit.js`: which one of the kind, from
where, how close; `eye.js` got a height for the place it is sent to and a thing to turn its head to; `sight.js` holds what stands in the way (it was in `main.js`).

How it goes: the eye picks one that is near, at rest, well grown, in the light and seen past the land, the trees and the grass; travels to a place some 8 to 40 units from it (3 under water, for the
smallest), on the side the sun is, about at its height, and comes down there (as low as a metre and a half over the ground, where the loop keeps nine). The head turns to it all the way. The lens draws in once the eye is there, up to ten times for what is
smallest. Herds are followed as they walk; where the animal has walked behind something, another of the herd is taken, or another place. Beside a school, a ray, a turtle or dolphins the eye swims or flies along. A whale
is waited for: the place is chosen where it will come up, and the lens stays until it has been up for some seconds. Birds in the air, and tuna, are faster than a head may turn after them: where
they will be is reckoned two minutes ahead, and the eye waits where they come by at a slant.

Settled: the look lasts **14 seconds** with the lens in (some 20 with its drawing in; birds 4 to 12, as long as they take to pass; a whale up to a minute); the nearest is taken unless a better one is little further; the list
goes when the mouse rests, after three seconds and after nine while it is open, for reading it. Space stops the eye on the way, or keeps it at what it looks at; an eye that was held goes, and is held there. The turn of the head on the
way back is slower than in step 19 (6 °/s where it was 8), also after the keys, so that it keeps under the 8.

Measured by clicking every name in 70 worlds, two of every region and season (`tools/visits.mjs`, new, which runs the page without a picture; `/check` has how):

| | There | On the way back | At most |
| --- | --- | --- | --- |
| Speed, up and down counted with it | 7.9 units/s | 5.6 | 8 |
| Acceleration | 3.8 units/s² | 2.1 | 6 |
| Its change from one frame to the next, at 30 a second (at 10) | 0.20 (0.65) | 0.11 (0.39) | no step that stands out |
| The turn; times the lens | 7.1 °/s; 7.5 | 6.4; 6.8 | 8 |
| The lens | 0.20 a second | 0.20 | 0.25 |
| From the click until it first stands at 60 px | plants 20 s (nine of ten within 35), animals 36 (62), the longest 181 | back on the loop after some 60 to 85 s in all | |

**The measure that is not quite reached: every name that can be clicked brings one of its kind to 60 px.** Of 1677 names 1654 can be clicked. Two of those found nothing at the moment of the click (birds, whose name then
loses its line), one animal came to 55 px, seven (birds and whales) stood at 60 px for two to three and a half seconds only; all others for longer, animals at 208 px in the middle. So 99.8%, with animals that walk where
they will; the step stays `busy` for that. The 23 that are no link: 21 groups of birds in the air, nearly always small ones (white-winged dove, quelea, parakeet, red-winged blackbird, snow bunting, barn swallow, Eleonora's
falcon), a coot and a dolphin out of reach. Of an animal a tenth or less is hidden in most looks, a third in one of ten, 71% at the worst (as reckoned: grass, mostly). Read off the picture itself, 80 to 100% of the animal showed in six looks in the tall grass of the savanna (30), 69 to 100% in nine in Japan (62) and on the prairie (8).

In Firefox, with the owner's own browser open beside it: in 168, 29, 8 and 14 at the pixels of a 1920x1080 screen a frame cost 9.2, 10.2, 8.0 and 6.6 ms drifting and 3.1 to 14.1 with the lens in (the dearest: ferns
and a flock of pelicans in 168; the limit is 25), and the page kept 30.0 frames a second, the longest time between two 42 to 49 ms, the same drifting and sent.
Nothing near the thing was still unpainted when the eye came (168). Keys, another name, Space, the mouse, N and a click in a closer look were each tried on the way and in the look, on land and under water. The loop is the same
as before to the last number, the strokes of the plants too, and a world is not changed by visits. At 1366x768 and 1920x1080 the longest lists of 700 worlds fit (13 animals, 22 plants). One fault found on the way: a name that stood for
two kinds, lesser flamingos on the ground and in the air, could lose the eye for good; mended, and looked for in some 1100 visits more.

Not looked at in motion: that is yours. To look for: whether the way there is too long (half the plants take under 20 s until they stand large and half the animals under 36; the longest three minutes, after an animal that kept walking off); whether the eye comes too near or too low for your taste (`stands` in `visit.js`:
`ds` how far, `es` how high; `fr` and `f` how large); whether 14 seconds is the short pause you meant (`LOOK`); whether the birds are worth their few seconds; swimming beside a school (bannerfish in reef 14, sea lions in kelp 5).
The weakest: small birds that wheel in a cloud are seen for four seconds or not at all; a whale or a dolphin shows for five seconds in a minute, and the eye looks at empty water between; what is painted plainly (marmot, hares, lynx) shows it now; a small flower's surroundings are bare from so near.
Pictures: `sheet-step21-1.jpg` and `sheet-step21-2.jpg` in `%TEMP%\painted-world-shots`.

2026-12-17 (step 26): still `busy`. Of 491 names in 20 worlds 10 have no link (9 before: all birds in the air), and of the 481 links 3 do not bring their kind to 60 px for three seconds (5 of 482 before): a barn swallow for which no
place was found when it was clicked, a great crested grebe that dives, a raccoon dog that walked into a thicket. A second, looser search for a fast bird was tried and taken out again; birds that wheel were not given a look of their own. Step 26's record says why.

## The sweep

Asked for by the owner on 2026-12-15, after all steps were built: everything I would change, in one phase. It is the table "Weakest, to rework" and what is worth doing of "Later,
perhaps", put in steps. What the owner finds bad when they look goes first, whatever its step. The steps are in the order I would take them: first what is untrue or misses its goal, then
what is plain near by, then what is new. They need no share of the budget of their own: each leaves the frame within half a millisecond of where it found it, in Firefox, in the heaviest world it touches.

A row of "Weakest, to rework" belongs to the step that its file does: `beasts.js` 27; `waders.js`, `swimmers.js`, `fliers.js` 28; `whales.js`, `fishes.js`, `gliders.js` 29; `trees.js`,
`shrubs.js`, `flora.js` 30; `herbs.js` and the fields of flowers 31; `seabed.js` and the fields of the deep 32; the skies 33; `visit.js` 26. The step takes the row out when the owner finds the kind good.
In "Later, perhaps" an arrow says which step takes an entry up.

## Left over from the sweep

Gathered on 2026-12-17, when the sweep landed (steps 25 to 32 and 36, pull request 45). One list of what is owed, so that it need not be
found again in the records; each step's own record says more. The owner went through the sweep's choices that day and found them fine. A line goes out when it is done.

**Yours, the owner's**

- [ ] Look at it in motion: nothing of the sweep was judged by a person. Most of all the eye that leaves its loop (26; `OWN` in `visit.js`, `roam: 0` keeps it on the loop), a large bird's wing near by (25), a crown against the sky as the eye drifts (30), a wood at some 80 and 180 units, where its pieces change fineness (36), a reef with fewer small kinds (32), a field of flowers on greener ground (31).
- [ ] Say which kinds are good, so that their rows leave "Weakest, to rework" and steps 27 to 32 can go to `look`.
- [ ] Step 25's goal "the flicker is no more than before" cannot be met as worded: the count rises with an animal's speed. Reword it ("per metre a second, no more than before"), or say what is to be slowed again.

**To measure**

- [ ] The frame in Firefox, before and after, for the last mends (the heads of dog, pig and bear, a tree's last touches, a pod's foam): `still=1`, one world to a window, with the owner's own Firefox closed. In the pane old and new cost the same.
- [ ] Three more runs of the bench with four pages (`seeds=30,29,168,30&still=1`): one run showed the last page as dear as the first, which does not prove the fault of step 28 gone.
- [ ] The dearest place of reef 14 where step 23 measured it, if that place can be found again; 5.9 ms at 330 s along the loop now.
- [ ] The paces in `tools/paces.mjs` looked up kind by kind: most true figures are from memory or reckoned from size.

**Left in a step** (the step stays `busy` for it)

- [ ] 26: an animal hidden over a quarter in 0 to 5 of some 45 views; two looks in every 400 s in 11 of 20 worlds; 10 of 491 names without a link. What hides a herd mate in tall grass is not found: no animal lies down in this code, so the sight test's posture height (2026-12-17) changes little. Log the `hid` and `mates` endings of `tools/closer.mjs` with each mate's `legs` and `shown`.
- [ ] 27: a macaque walking, from before; the marmot from before at 60 px; lynx against bobcat. The hoofed kinds keep the old head; a dog's muzzle does not taper; a warthog's warts and mane, the Asian black bear's chest.
- [ ] 28: from 60 m a starling and a swallow do not read through the eye's own lens (true size); small waders and the hens from before; rook, large-billed crow and chough alike; cranes in the air that pass instead of circling all season and by night (→ 34, 35).
- [ ] 29: the manta from the side; the bodies of dolphins and of the humpback; flat fish and dolphins from before.
- [ ] 30: the leaf of the fan palm and the doum palm, cypress, the column juniper, bamboo as a grove, mountain pine and juniper, the shadow of a tree over the legs of what stands in it.
- [ ] 31: moss campion and saxifrage as domes, lavender, skunk cabbage, the florets of lupine and fireweed; the ground nearer than 4 m; heather and heads of grass that glow against a red sun (a low mark is lit alike from every side: darken it seen against the sun, which touches every low plant).
- [ ] 32: lobe coral, the puffball sponge, the net of the sea fans, the crusts; sea grass that closes near by (more tufts where a meadow is).
- [ ] 36, struck there: the eye's loop that goes through a kelp now and then.

**Not begun**

- [ ] Steps 33 (skies), 34 (who is about at night) and 35 (animals that do what they really do): left out of the sweep's run by the owner on 2026-12-17, to keep it lean.

**Small things**

- [ ] The picture of world 38 in `README.md` shows a reef that is another world now (25 and 32); look through the other pictures too.
- [ ] Line 764 or so, in step 27's record, still says fox, wolf, hyena, boar and bear keep the old head.
- [ ] Step 29's record calls the pod's blot "smooth patches": it was the foam of the splashes.
- [ ] A wait in `tools/sheet.js` after `S.world`: the first kinds of a sheet taken at once are not yet faded in.
- [ ] A lying posture for cats and resting grazers, by `/kind`; it reports its height through `tallNow` in `beasts.js`.
- [ ] A minimised bench window never ends.

## 25. Every animal at its true pace

The owner, of leaping dolphins: reality before calm. Those are mended (step 15), but other animals were slowed for calm too, and nobody has gone through them. Known: the birds in the air
beat no more than three times a second, and the far ones less deeply (`fliers.js`: a starling really beats some ten times); the cloud of starlings flies wide and slow; a heron's and a crane's head goes
less far back and forth than it does; some schools stay near the eye. Go through every family: walking pace for its size, wing beats, the speed of flight and of swimming, how fast a head goes
down or up, how quickly it turns, against what is known of the kind.

A limit that is real: at 30 frames a second a wing that beats more than some ten times a second cannot be shown beat by beat, and would flicker. Such a wing is painted as what one sees of it, a blur.

**Narrowed by the owner on 2026-12-16**, while the step was being built: "I read in the roadmap that each bird should flap their wings like in reality with the limit of 30 fps. That might be
a bit overdone, my request was mainly aimed at larger animals." So: the true pace is for the larger animals (the four-legged ones, the crocodiles, the large birds whose beat and gait one sees, whales,
dolphins, seals, large fish, rays, turtles). The small birds keep the beat they had (three times a second at the most), and no blurred wing is built; how fast they travel is still made true.

Done when (reworded on 2026-12-16 after the owner's word above): a table here gives for every kind that moves its pace and its beat beside the true one, none of the larger animals under three quarters
of it without a reason, the small birds' beat left as it was with the owner's word as the reason; the flicker by the `check` skill is no more than before; the eye keeps to its limits when it follows them.

### Built on 2026-12-16 and 17: `busy`

`busy` and not `look`, because one clause of "Done when" is not met as it is worded: the flicker count is higher where animals fill the view. It counts paint that moves, and the
animals move twice as fast. For each metre a second it is what it was. The owner has to say whether that clause may be reworded ("Not met" below).

**What was built, and where.**

- **Four-legged** (`beasts.js`): each build walks at the pace of the real one, about twice what it was (a bison 0.78 → 1.52 m/s, an elephant 1.01 → 1.28). The stride grows with
  the pace sooner (`strideOf`), the gallop begins later, a head goes down to graze and comes up two and a half times as fast, a turn is up to 0.8 rad/s (was 0.45) and speed is gained
  at up to 1 m/s² (was 0.5). A step while grazing is as slow as it was.
- **Waders and the birds that walk** (`waders.js`): crane, stork, flamingo, ibis, egret, ostrich and secretarybird at their pace. A crane's, a stork's and a heron's head is held still
  in the air for the first part of a step and then thrust forward, the whole way it really goes; a heron strikes fast after its long wait; an ibis probes about once a second.
  The small waders and the roadrunner are left as they were: at their true pace the legs, a few pixels long, would be a blur.
- **Birds on the water** (`swimmers.js`): they paddle at 0.5 to 0.8 m/s, two and a half times what it was, and heads go under and come up faster. Loons and grebes swim faster under water
  and come up some way on; ducks, eiders and coots feed on the bottom and come up near where they went under.
- **Birds in the air** (`fliers.js`; `AIR` and `flightPace` in `nature.js`): each genus flies at its own speed, 9 to 17 m/s (all flew 8 to 12.6, the small ones that wheel 6). The larger ones beat as often as they do
  (a greylag 4.0 times a second, was 1.9) and no longer more shallowly far off. A bird that soars takes no circle tighter than it can bank into at its pace.
  The small birds, by the owner's word: their beat is left (three a second at the most), and those that wheel go at 6 m/s as they did.
- **Fish, seals** (`nature.js`, `fishes.js`): the pace they keep, not the dash they can make (a sardine 3.0 → 0.8 m/s, its tail 19 → 5 beats a second). This slows them, because they
  were too fast: it is reality that asks for it, not calm. Bluefin tuna and whale shark got a truer length of stroke.
- **Jellyfish** (`gliders.js`): a pulse every 2.5 s (was 3.2), the mauve stinger every 1.2 s (was 2.1).
- **Whales, dolphins, turtles, rays, the crocodile, the crossing**: gone through and left: all were within three quarters of the true figure (the table).
- **The eye** (`main.js`, `fauna.js`, `visit.js`). A herd that walks at its true pace walked out of a closer look and pulled the head after it (pan 4.4 °/s, the limit is 2): the lens
  now goes by how fast the herd moves (`spd` in `herds`) and the place looked at stops chasing the animals once the look ends. For a click on a bird in the air the eye may wait further
  off (165 m), at a flatter slant and nearer the bird's own height: a goose at 17 m/s went by too fast for the places it had.
- **Tools**: `tools/paces.mjs` prints the table below from the code (and marks what is under three quarters with no reason); `tools/closer.mjs` measures the closer looks in node with
  the animals moving. The `kind` skill's line "slower than life is fine" now says the opposite, with the small birds as the exception; the `check` skill says what the flicker count does with motion.
- **Built and taken out again**: starlings as one cloud at the 11 m/s they fly (ff93108). No eye that keeps its limits can show a bird 40 cm wide at that speed: starlings, swallows and
  queleas lost their link in the lists. They wheel as they did (1bc9ae7).

**Where the true figures come from.** Flight speeds: Alerstam and others, "Flight speeds among bird species", PLoS Biology 2007 (radar tracks; read in summary). Wing beat of the herring
gull, 2.5 a second: The Condor, 1948. Everything else is from memory of the literature, or reckoned from size (a walk by leg length, a wing beat by span, a tail beat by length and speed):
not looked up one by one, the pages I tried were closed to a script. `tools/paces.mjs` has the figures in one place, by genus, to be corrected there.

**The table** (`node --import ./tools/headless.mjs tools/paces.mjs`; pace in m/s; "was" is the code before this step). The four-legged ones step 30 to 45% more often than the real
animal where they are small: their stride is 0.9 of their height at every size (weak, below).

**Four-legged (walk; strides a second)**

| Kind | Pace was | now | true | Beat was | now | true | |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Moose | 0.98 | 1.55 | 1.50 | 0.54 | 0.86 | 0.69 |  |
| Reindeer | 0.76 | 1.32 | 1.30 | 0.70 | 1.22 | 0.94 |  |
| Caribou | 0.77 | 1.35 | 1.30 | 0.69 | 1.20 | 0.92 |  |
| Red deer | 0.79 | 1.38 | 1.30 | 0.67 | 1.18 | 0.90 |  |
| Fallow deer | 0.67 | 1.18 | 1.10 | 0.79 | 1.38 | 1.08 |  |
| Sika deer | 0.65 | 1.15 | 1.10 | 0.81 | 1.41 | 1.12 |  |
| Exmoor pony | 0.79 | 1.44 | 1.50 | 0.67 | 1.23 | 0.90 |  |
| Camargue horse | 0.82 | 1.50 | 1.50 | 0.65 | 1.19 | 0.86 |  |
| African elephant | 1.01 | 1.28 | 1.30 | 0.36 | 0.46 | 0.53 |  |
| Masai giraffe | 1.08 | 1.29 | 1.30 | 0.41 | 0.50 | 0.55 |  |
| Plains zebra | 0.80 | 1.47 | 1.50 | 0.66 | 1.21 | 0.88 |  |
| Blue wildebeest | 0.80 | 1.50 | 1.50 | 0.66 | 1.23 | 0.88 |  |
| Thomson's gazelle | 0.58 | 1.11 | 1.10 | 0.92 | 1.76 | 1.30 |  |
| American bison | 0.78 | 1.52 | 1.50 | 0.47 | 0.91 | 0.73 |  |
| Pronghorn | 0.67 | 1.29 | 1.30 | 0.79 | 1.51 | 1.08 |  |
| Elk | 0.85 | 1.48 | 1.50 | 0.63 | 1.10 | 0.82 |  |
| Muskox | 0.59 | 1.10 | 1.10 | 0.50 | 0.94 | 0.90 |  |
| Polar bear | 0.68 | 1.39 | 1.50 | 0.54 | 1.10 | 0.86 |  |
| Brown bear | 0.64 | 1.31 | 1.30 | 0.57 | 1.17 | 0.92 |  |
| Arctic fox | 0.45 | 0.97 | 1.00 | 1.18 | 2.56 | 1.77 |  |
| Coyote | 0.54 | 1.18 | 1.20 | 0.97 | 2.11 | 1.40 |  |
| Desert bighorn sheep | 0.69 | 1.12 | 1.10 | 0.77 | 1.24 | 1.05 |  |
| Mule deer | 0.69 | 1.21 | 1.20 | 0.77 | 1.34 | 1.05 |  |
| Wild goat | 0.62 | 1.00 | 1.00 | 0.86 | 1.39 | 1.20 |  |
| Grey wolf | 0.62 | 1.34 | 1.30 | 0.86 | 1.86 | 1.20 |  |
| Red fox | 0.45 | 0.97 | 1.00 | 1.18 | 2.56 | 1.77 |  |
| Mountain hare | 0.38 | 0.69 | 0.60 | 1.40 | 2.57 | 2.16 |  |
| Eurasian lynx | 0.56 | 0.93 | 1.00 | 0.95 | 1.58 | 1.36 |  |
| Roe deer | 0.59 | 1.02 | 1.00 | 0.90 | 1.58 | 1.28 |  |
| Wild boar | 0.62 | 1.11 | 1.10 | 0.86 | 1.54 | 1.20 |  |
| European hare | 0.39 | 0.72 | 0.60 | 1.36 | 2.48 | 2.08 |  |
| Lion | 0.72 | 1.21 | 1.20 | 0.73 | 1.22 | 0.99 |  |
| Impala | 0.65 | 1.25 | 1.20 | 0.81 | 1.55 | 1.12 |  |
| African buffalo | 0.73 | 1.31 | 1.30 | 0.54 | 0.97 | 0.82 |  |
| Common warthog | 0.56 | 1.00 | 1.10 | 0.95 | 1.71 | 1.36 |  |
| Hippopotamus | 0.56 | 1.00 | 1.00 | 0.42 | 0.74 | 0.82 |  |
| Cheetah | 0.62 | 1.03 | 1.10 | 0.86 | 1.43 | 1.20 |  |
| Spotted hyena | 0.62 | 1.20 | 1.20 | 0.86 | 1.67 | 1.20 |  |
| Olive baboon | 0.53 | 0.94 | 1.00 | 0.99 | 1.73 | 1.43 |  |
| Common eland | 0.76 | 1.35 | 1.30 | 0.53 | 0.94 | 0.79 |  |
| Black-backed jackal | 0.45 | 0.97 | 1.10 | 1.18 | 2.56 | 1.77 |  |
| Mouflon | 0.59 | 0.95 | 1.10 | 0.90 | 1.46 | 1.28 |  |
| Golden jackal | 0.48 | 1.04 | 1.10 | 1.11 | 2.40 | 1.63 |  |
| Collared peccary | 0.49 | 0.88 | 0.90 | 1.08 | 1.95 | 1.59 |  |
| Kit fox | 0.38 | 0.82 | 0.90 | 1.40 | 3.0 | 2.16 |  |
| Black-tailed jackrabbit | 0.39 | 0.72 | 0.60 | 1.36 | 2.48 | 2.08 |  |
| Bobcat | 0.49 | 0.81 | 0.90 | 1.08 | 1.81 | 1.59 |  |
| Arctic hare | 0.40 | 0.74 | 0.60 | 1.31 | 2.41 | 2.01 |  |
| Arctic wolf | 0.62 | 1.34 | 1.30 | 0.86 | 1.86 | 1.20 |  |
| Japanese macaque | 0.49 | 0.85 | 0.80 | 1.08 | 1.90 | 1.59 |  |
| Japanese serow | 0.60 | 0.97 | 1.00 | 0.89 | 1.43 | 1.25 |  |
| Asian black bear | 0.57 | 1.17 | 1.30 | 0.64 | 1.30 | 1.05 |  |
| Raccoon dog | 0.40 | 0.87 | 0.70 | 1.31 | 2.85 | 2.01 |  |
| White-tailed deer | 0.69 | 1.21 | 1.20 | 0.77 | 1.34 | 1.05 |  |
| Swift fox | 0.38 | 0.82 | 0.90 | 1.40 | 3.0 | 2.16 |  |
| American black bear | 0.56 | 1.14 | 1.30 | 0.66 | 1.34 | 1.08 |  |
| Alpine ibex | 0.65 | 1.06 | 1.00 | 0.81 | 1.31 | 1.12 |  |
| Chamois | 0.61 | 0.99 | 1.00 | 0.87 | 1.40 | 1.22 |  |
| Alpine marmot | 0.37 | 0.50 | 0.50 | 1.45 | 1.98 | 2.25 |  |
| Bengal tiger | 0.69 | 1.15 | 1.20 | 0.77 | 1.28 | 1.05 |  |
| Chital | 0.65 | 1.15 | 1.10 | 0.81 | 1.41 | 1.12 |  |
| Rhesus macaque | 0.49 | 0.85 | 0.80 | 1.08 | 1.90 | 1.59 |  |

**Waders and walking birds (walk; steps a second)**

| Kind | Pace was | now | true | Beat was | now | true | |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Greater flamingo | 0.26 | 0.46 | 0.45 | 0.62 | 1.13 | 1.20 |  |
| Lesser flamingo | 0.22 | 0.40 | 0.40 | 0.72 | 1.31 | 1.40 |  |
| American flamingo | 0.25 | 0.46 | 0.45 | 0.63 | 1.15 | 1.20 |  |
| Grey heron | 0.23 | 0.31 | 0.30 | 1.14 | 1.53 | 1.20 |  |
| Great egret | 0.23 | 0.31 | 0.30 | 1.14 | 1.53 | 1.20 |  |
| Common crane | 0.32 | 0.64 | 0.70 | 1.07 | 2.13 | 1.80 |  |
| Red-crowned crane | 0.36 | 0.72 | 0.70 | 0.95 | 1.90 | 1.80 |  |
| Sandhill crane | 0.32 | 0.64 | 0.70 | 1.07 | 2.13 | 1.80 |  |
| Grey crowned crane | 0.31 | 0.61 | 0.65 | 1.12 | 2.23 | 1.90 |  |
| White stork | 0.29 | 0.56 | 0.65 | 1.16 | 2.27 | 1.90 |  |
| Eurasian oystercatcher | 0.23 | 0.23 | 0.50 | 4.4 | 4.4 | 4.0 | left as it was: at its true pace its legs are a blur (the owner, 2026-12-16) |
| Eurasian curlew | 0.27 | 0.27 | 0.50 | 2.89 | 2.89 | 3.0 | left as it was: at its true pace its legs are a blur (the owner, 2026-12-16) |
| Little egret | 0.19 | 0.39 | 0.50 | 1.44 | 3.0 | 2.00 |  |
| Eurasian spoonbill | 0.23 | 0.40 | 0.50 | 1.68 | 2.90 | 2.20 |  |
| Common ostrich | 0.42 | 0.93 | 1.10 | 0.84 | 1.85 | 1.40 |  |
| Marabou stork | 0.33 | 0.64 | 0.60 | 1.02 | 2.00 | 1.50 |  |
| Secretarybird | 0.36 | 0.69 | 0.75 | 1.05 | 2.03 | 2.00 |  |
| African sacred ibis | 0.22 | 0.38 | 0.45 | 1.79 | 3.1 | 2.30 |  |
| Pacific reef heron | 0.19 | 0.39 | 0.50 | 1.44 | 3.0 | 2.00 |  |
| Pacific golden plover | 0.18 | 0.18 | 1.00 | 5.0 | 5.0 | 8.0 | left as it was: at its true pace its legs are a blur (the owner, 2026-12-16) |
| Black-winged stilt | 0.23 | 0.23 | 0.50 | 1.92 | 1.92 | 3.0 | left as it was: at its true pace its legs are a blur (the owner, 2026-12-16) |
| Glossy ibis | 0.20 | 0.35 | 0.45 | 1.94 | 3.4 | 2.50 |  |
| Great blue heron | 0.25 | 0.34 | 0.30 | 1.06 | 1.42 | 1.20 |  |
| Reddish egret | 0.21 | 0.43 | 0.50 | 1.29 | 2.68 | 2.00 |  |
| Greater roadrunner | 0.22 | 0.22 | 0.80 | 3.3 | 3.3 | 6.0 | left as it was: at its true pace its legs are a blur (the owner, 2026-12-16) |
| Dunlin | 0.16 | 0.16 | 0.50 | 5.7 | 5.7 | 9.0 | left as it was: at its true pace its legs are a blur (the owner, 2026-12-16) |
| White-naped crane | 0.34 | 0.68 | 0.70 | 1.00 | 2.00 | 1.80 |  |
| Crested ibis | 0.23 | 0.39 | 0.45 | 1.73 | 3.0 | 2.30 |  |
| American avocet | 0.24 | 0.24 | 0.50 | 2.49 | 2.49 | 3.0 | left as it was: at its true pace its legs are a blur (the owner, 2026-12-16) |
| Whooping crane | 0.37 | 0.73 | 0.70 | 0.93 | 1.87 | 1.80 |  |
| Lesser adjutant | 0.31 | 0.60 | 0.60 | 1.08 | 2.13 | 1.50 |  |
| Black-headed ibis | 0.22 | 0.38 | 0.45 | 1.79 | 3.1 | 2.30 |  |
| Asian openbill | 0.25 | 0.49 | 0.50 | 1.33 | 2.60 | 1.80 |  |
| Purple heron | 0.22 | 0.30 | 0.30 | 1.21 | 1.61 | 1.20 |  |

**Birds on the water (paddling)**

| Kind | Pace was | now | true | Beat was | now | true | |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Mute swan | 0.37 | 0.67 | 0.70 |  |  |  |  |
| Whooper swan | 0.37 | 0.67 | 0.70 |  |  |  |  |
| Trumpeter swan | 0.38 | 0.70 | 0.70 |  |  |  |  |
| Black-throated loon | 0.30 | 0.69 | 0.75 |  |  |  |  |
| Mandarin duck | 0.19 | 0.44 | 0.45 |  |  |  |  |
| Common eider | 0.22 | 0.60 | 0.65 |  |  |  |  |
| Mallard | 0.21 | 0.48 | 0.50 |  |  |  |  |
| Common goldeneye | 0.20 | 0.48 | 0.50 |  |  |  |  |
| Great crested grebe | 0.21 | 0.57 | 0.55 |  |  |  |  |
| Tufted duck | 0.20 | 0.47 | 0.50 |  |  |  |  |
| Eurasian coot | 0.19 | 0.44 | 0.45 |  |  |  |  |
| Egyptian goose | 0.25 | 0.54 | 0.55 |  |  |  |  |
| Great white pelican | 0.37 | 0.64 | 0.65 |  |  |  |  |
| Tundra swan | 0.34 | 0.63 | 0.70 |  |  |  |  |
| King eider | 0.21 | 0.59 | 0.65 |  |  |  |  |
| Long-tailed duck | 0.20 | 0.48 | 0.50 |  |  |  |  |
| Red-throated loon | 0.28 | 0.64 | 0.75 |  |  |  |  |
| Eastern spot-billed duck | 0.21 | 0.50 | 0.50 |  |  |  |  |
| American white pelican | 0.37 | 0.64 | 0.65 |  |  |  |  |
| Blue-winged teal | 0.18 | 0.41 | 0.40 |  |  |  |  |
| Northern pintail | 0.21 | 0.50 | 0.50 |  |  |  |  |
| Lesser whistling duck | 0.19 | 0.41 | 0.45 |  |  |  |  |
| Spot-billed pelican | 0.34 | 0.59 | 0.65 |  |  |  |  |

**Birds in the air, flocks (level flight; wing beats a second)**

| Kind | Pace was | now | true | Beat was | now | true | |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Herring gull | 9.0 | 12 | 12 | 1.86 | 2.70 | 2.70 |  |
| Yellow-legged gull | 9.0 | 12 | 12 | 1.86 | 2.70 | 2.70 |  |
| Arctic tern | 8.0 | 11 | 11 | 2.68 | 4.0 | 4.0 |  |
| White tern | 8.0 | 9.0 | 9.0 | 2.77 | 4.2 | 4.5 |  |
| Common swift | 6.0 | 6.0 | 11 | 3.0 | 3.0 | 8.0 | wheels at 6 m/s: at the pace it flies the eye could not show one so small; beat left as it was (the owner, 2026-12-16) |
| Greylag goose | 11 | 17 | 17 | 1.90 | 4.0 | 4.0 |  |
| Taiga bean goose | 11 | 17 | 17 | 1.90 | 4.0 | 4.0 |  |
| Canada goose | 11 | 17 | 17 | 1.84 | 3.8 | 4.2 |  |
| Snow goose | 11 | 17 | 17 | 1.96 | 4.1 | 4.0 |  |
| Brown pelican | 9.0 | 13 | 13 | 1.10 | 2.76 | 2.50 |  |
| Lesser flamingo | 9.0 | 14 | 14 | 2.60 | 4.0 | 4.0 |  |
| Common starling | 6.0 | 6.0 | 11 | 3.0 | 3.0 | 11 | wheels at 6 m/s: at the pace it flies the eye could not show one so small; beat left as it was (the owner, 2026-12-16) |
| Rook | 9.0 | 12 | 12 | 2.74 | 4.1 | 3.8 |  |
| Northern lapwing | 8.0 | 11 | 12 | 2.82 | 3.6 | 3.8 |  |
| Barn swallow | 6.0 | 6.0 | 10 | 3.0 | 3.0 | 7.0 | wheels at 6 m/s: at the pace it flies the eye could not show one so small; beat left as it was (the owner, 2026-12-16) |
| Northern gannet | 10 | 15 | 15 | 1.64 | 3.5 | 3.5 |  |
| Red-billed quelea | 6.0 | 6.0 | 12 | 3.0 | 3.0 | 13 | wheels at 6 m/s: at the pace it flies the eye could not show one so small; beat left as it was (the owner, 2026-12-16) |
| Western cattle egret | 8.0 | 11 | 11 | 2.32 | 3.8 | 3.8 |  |
| Red-footed booby | 10 | 14 | 14 | 1.80 | 3.8 | 3.8 |  |
| Red-tailed tropicbird | 9.0 | 12 | 12 | 2.54 | 4.3 | 4.5 |  |
| Sooty tern | 8.0 | 11 | 11 | 2.60 | 3.9 | 3.8 |  |
| Brown noddy | 8.0 | 10 | 10 | 2.68 | 4.0 | 4.0 |  |
| European bee-eater | 6.0 | 6.0 | 11 | 3.0 | 3.0 | 6.5 | wheels at 6 m/s: at the pace it flies the eye could not show one so small; beat left as it was (the owner, 2026-12-16) |
| Scopoli's shearwater | 10 | 12 | 12 | 2.37 | 3.6 | 3.6 |  |
| Great cormorant | 11 | 15 | 15 | 2.20 | 4.6 | 4.7 |  |
| White-winged dove | 12 | 15 | 15 | 3.0 | 3.0 | 7.0 | beat left as it was: the owner, 2026-12-16 |
| Heermann's gull | 9.0 | 12 | 12 | 2.01 | 2.92 | 2.70 |  |
| Blue-footed booby | 10 | 14 | 14 | 1.80 | 3.8 | 3.8 |  |
| Snow bunting | 6.0 | 6.0 | 12 | 3.0 | 3.0 | 12 | wheels at 6 m/s: at the pace it flies the eye could not show one so small; beat left as it was (the owner, 2026-12-16) |
| Brant goose | 11 | 17 | 17 | 2.24 | 4.7 | 5.0 |  |
| Glaucous gull | 9.0 | 12 | 12 | 1.80 | 2.61 | 2.70 |  |
| Greater white-fronted goose | 11 | 17 | 17 | 1.99 | 4.2 | 4.0 |  |
| Black-tailed gull | 9.0 | 12 | 12 | 1.97 | 2.86 | 2.70 |  |
| Large-billed crow | 9.0 | 12 | 12 | 2.60 | 3.9 | 3.8 |  |
| Red-winged blackbird | 6.0 | 6.0 | 12 | 3.0 | 3.0 | 10 | wheels at 6 m/s: at the pace it flies the eye could not show one so small; beat left as it was (the owner, 2026-12-16) |
| Franklin's gull | 9.0 | 11 | 11 | 2.32 | 3.4 | 3.5 |  |
| Alpine chough | 6.0 | 11 | 11 | 2.91 | 4.4 | 4.5 |  |
| Alpine swift | 6.0 | 6.0 | 12 | 3.0 | 3.0 | 7.0 | wheels at 6 m/s: at the pace it flies the eye could not show one so small; beat left as it was (the owner, 2026-12-16) |
| Rose-ringed parakeet | 13 | 15 | 15 | 3.0 | 3.0 | 8.5 | beat left as it was: the owner, 2026-12-16 |
| Brown-headed gull | 9.0 | 11 | 11 | 2.20 | 3.2 | 3.4 |  |

**Birds in the air that soar (the pace they circle at; wing beats a second when they beat)**

| Kind | Pace was | now | true | Beat was | now | true | |
| --- | --- | --- | --- | --- | --- | --- | --- |
| White-backed vulture | 7.0 | 11 | 11 | 0.94 | 2.56 | 2.40 |  |
| Turkey vulture | 7.0 | 10 | 10 | 1.04 | 2.83 | 2.60 |  |
| White-tailed eagle | 7.0 | 12 | 12 | 0.99 | 2.64 | 2.60 |  |
| Bald eagle | 7.0 | 12 | 12 | 1.04 | 2.76 | 2.60 |  |
| Common buzzard | 6.0 | 11 | 11 | 1.79 | 3.5 | 3.5 |  |
| Black kite | 6.5 | 9.5 | 9.5 | 1.47 | 2.94 | 2.90 |  |
| Magnificent frigatebird | 7.0 | 10 | 10 | 1.06 | 2.31 | 2.40 |  |
| Common raven | 9.0 | 12 | 12 | 2.33 | 3.5 | 3.5 |  |
| White stork | 7.0 | 11 | 11 | 1.34 | 2.69 | 2.70 |  |
| Harris's hawk | 6.0 | 10 | 10 | 1.87 | 3.6 | 3.6 |  |
| Osprey | 7.0 | 12 | 12 | 1.50 | 3.3 | 3.3 |  |
| Red kite | 6.5 | 9.5 | 9.5 | 1.40 | 2.80 | 2.90 |  |
| Bateleur | 7.0 | 14 | 14 | 1.13 | 3.0 | 3.0 |  |
| African fish eagle | 7.0 | 12 | 12 | 1.06 | 2.83 | 2.60 |  |
| Griffon vulture | 7.0 | 11 | 11 | 0.87 | 2.36 | 2.40 |  |
| Eleonora's falcon | 10 | 12 | 12 | 2.80 | 5.0 | 4.8 |  |
| Red-tailed hawk | 6.0 | 11 | 11 | 1.79 | 3.5 | 3.5 |  |
| Snowy owl | 6.0 | 10 | 10 | 1.35 | 2.96 | 3.0 |  |
| Gyrfalcon | 10 | 12 | 12 | 2.50 | 4.5 | 4.8 |  |
| Long-tailed jaeger | 9.0 | 12 | 13 | 2.34 | 4.0 | 3.8 |  |
| Steller's sea eagle | 7.0 | 12 | 12 | 0.99 | 2.64 | 2.60 |  |
| Golden eagle | 7.0 | 13 | 13 | 1.04 | 2.76 | 2.80 |  |
| Bearded vulture | 7.0 | 12 | 12 | 0.85 | 2.31 | 2.30 |  |
| Brahminy kite | 6.5 | 10 | 10 | 1.61 | 3.2 | 3.3 |  |
| White-bellied sea eagle | 7.0 | 12 | 12 | 1.06 | 2.83 | 2.60 |  |
| Swainson's hawk | 6.0 | 11 | 11 | 1.79 | 3.5 | 3.5 |  |

**Whales (travelling at the surface)**

| Kind | Pace was | now | true | Beat was | now | true | |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Humpback whale | 1.70 | 1.70 | 1.80 |  |  |  |  |
| Gray whale | 1.90 | 1.90 | 2.00 |  |  |  |  |
| Bowhead whale | 1.20 | 1.20 | 1.30 |  |  |  |  |
| Beluga | 1.50 | 1.50 | 1.50 |  |  |  |  |
| Common minke whale | 2.20 | 2.20 | 2.20 |  |  |  |  |
| Fin whale | 2.60 | 2.60 | 3.0 |  |  |  |  |
| Narwhal | 1.50 | 1.50 | 1.40 |  |  |  |  |

**Dolphins and porpoises (travelling)**

| Kind | Pace was | now | true | Beat was | now | true | |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Bottlenose dolphin | 2.40 | 2.40 | 2.50 |  |  |  |  |
| Harbour porpoise | 1.60 | 1.60 | 1.60 |  |  |  |  |
| Spinner dolphin | 2.60 | 2.60 | 2.80 |  |  |  |  |
| Pacific white-sided dolphin | 2.60 | 2.60 | 3.0 |  |  |  |  |
| Irrawaddy dolphin | 1.30 | 1.30 | 1.30 |  |  |  |  |

**Fish, seals and the whales of the deep (cruising; tail beats a second)**

| Kind | Pace was | now | true | Beat was | now | true | |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Yellowtail fusilier | 3.0 | 1.20 | 1.20 | 11 | 4.3 | 4.9 |  |
| Blue-green chromis | 0.13 | 0.13 | 0.13 | 2.67 | 2.67 |  |  |
| Sea goldie | 0.16 | 0.16 | 0.16 | 2.67 | 2.67 |  |  |
| Blue tang | 1.60 | 0.70 | 0.70 | 11 | 4.7 | 4.0 |  |
| Yellow tang | 1.40 | 0.50 | 0.50 | 13 | 4.6 | 4.0 |  |
| Moorish idol | 1.20 | 0.50 | 0.50 | 10 | 4.2 | 3.6 |  |
| Schooling bannerfish | 1.50 | 0.45 | 0.45 | 14 | 4.2 | 3.6 |  |
| Threadfin butterflyfish | 0.32 | 0.32 | 0.32 | 2.67 | 2.67 |  |  |
| Bigeye trevally | 3.5 | 1.20 | 1.20 | 6.3 | 2.14 | 2.45 |  |
| Blackfin barracuda | 1.80 | 1.00 | 1.00 | 2.25 | 1.25 | 1.43 |  |
| Spotted parrotfish | 1.20 | 0.70 | 0.70 | 4.0 | 2.31 | 1.82 |  |
| Longfin batfish | 1.20 | 0.50 | 0.50 | 4.0 | 1.67 | 1.43 |  |
| Humphead wrasse | 1.20 | 0.80 | 0.80 | 1.68 | 1.12 | 0.88 |  |
| Blacktip reef shark | 2.60 | 0.90 | 0.90 | 2.17 | 0.75 | 0.86 |  |
| Garibaldi | 0.28 | 0.28 | 0.28 | 1.56 | 1.56 |  |  |
| Blacksmith | 1.20 | 0.50 | 0.50 | 8.0 | 3.3 | 2.86 |  |
| Señorita | 1.50 | 0.50 | 0.50 | 14 | 4.5 | 3.6 |  |
| Kelp bass | 0.32 | 0.32 | 0.32 | 0.80 | 0.80 |  |  |
| California sheephead | 1.00 | 0.60 | 0.60 | 3.0 | 1.82 | 1.43 |  |
| Leopard shark | 1.60 | 0.60 | 0.60 | 1.43 | 0.54 | 0.61 |  |
| Pacific sardine | 3.0 | 0.80 | 0.80 | 19 | 5.0 | 5.7 |  |
| Giant sea bass | 0.80 | 0.50 | 0.50 | 0.56 | 0.35 | 0.40 |  |
| Harbor seal | 3.0 | 1.40 | 1.40 | 2.08 | 0.97 |  |  |
| California sea lion | 4.0 | 2.50 | 2.50 | 1.90 | 1.19 |  |  |
| Opaleye | 1.00 | 0.50 | 0.50 | 3.6 | 1.79 | 2.04 |  |
| Halfmoon | 1.30 | 0.60 | 0.60 | 5.4 | 2.50 | 2.86 |  |
| Pacific jack mackerel | 2.50 | 1.00 | 1.00 | 6.3 | 2.50 | 2.86 |  |
| Sperm whale | 2.00 | 1.40 | 1.40 | 0.13 | 0.09 |  |  |
| Fin whale | 2.60 | 2.60 | 3.0 | 0.14 | 0.14 |  |  |
| Blue shark | 2.20 | 0.70 | 0.70 | 0.98 | 0.31 | 0.36 |  |
| Whale shark | 1.60 | 0.90 | 0.90 | 0.16 | 0.20 | 0.22 |  |
| Atlantic bluefin tuna | 6.0 | 2.20 | 2.20 | 2.73 | 1.43 | 1.43 |  |
| Blue jack mackerel | 2.50 | 0.90 | 0.90 | 10 | 3.8 | 4.3 |  |
| Common dolphin | 5.0 | 3.5 | 3.5 | 2.27 | 1.59 |  |  |
| Ocean sunfish | 0.80 | 0.50 | 0.50 | 0.89 | 0.56 |  |  |
| Yellowmouth barracuda | 1.80 | 1.00 | 1.00 | 2.81 | 1.56 | 1.79 |  |
| Greater amberjack | 3.0 | 1.20 | 1.20 | 3.4 | 1.36 | 1.56 |  |
| Dusky grouper | 0.24 | 0.24 | 0.24 | 0.33 | 0.33 |  |  |

**Turtles and rays (cruising; beats of the flippers or wings)**

| Kind | Pace was | now | true | Beat was | now | true | |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Green sea turtle | 0.55 | 0.55 | 0.60 | 0.31 | 0.31 | 0.35 |  |
| Reef manta ray | 0.90 | 0.90 | 1.00 | 0.20 | 0.20 | 0.25 |  |
| Spotted eagle ray | 0.85 | 0.85 | 0.90 | 0.47 | 0.47 | 0.50 |  |
| Bat ray | 0.70 | 0.70 | 0.70 | 0.65 | 0.65 | 0.60 |  |
| Sicklefin devil ray | 0.90 | 0.90 | 1.10 | 0.23 | 0.23 | 0.30 |  |
| Loggerhead sea turtle | 0.55 | 0.55 | 0.50 | 0.33 | 0.33 | 0.35 |  |

**Jellyfish (pulses a second)**

| Kind | Pace was | now | true | Beat was | now | true | |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Moon jellyfish |  |  |  | 0.31 | 0.40 | 0.40 |  |
| Pacific sea nettle |  |  |  | 0.38 | 0.38 | 0.35 |  |
| Mauve stinger |  |  |  | 0.48 | 0.83 | 0.90 |  |

**Crocodile (afloat)**

| Kind | Pace was | now | true | Beat was | now | true | |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Nile crocodile | 0.35 | 0.35 | 0.30 |  |  |  |  |

245 kinds; under three quarters of the true figure with no reason: 0

**Measured, before → after.** "Before" is the code before this step (commit e96c9ce), run beside the new one.

*Flicker* (the `check` skill's count: pixels of 1,228,800 that go up and then down, or down and then up, by 4/255 or more within three frames; eye still; the mean of 24 takes and its
standard error). Rows of animals on the tundra of seed 7, fair sky:

| View | Before | After |
| --- | --- | --- |
| 16 large birds beating on the spot, from the side at 30 m | 120 ±4 | 262 ±22 |
| the same from below at 10 m | 359 ±16 | 442 ±45 |
| the same at 120 m | 39 | 72 ±8 |
| 10 small birds beating on the spot, 30 m (their beat unchanged) | 43 | 45 and 57 ±3 (two sittings) |
| the same from below | 57 | 56 and 53 ±2 |
| 10 four-legged animals walking past at 30 m | 2186 ±36, at 0.45 to 1.08 m/s | 3838 ±35, at 0.97 to 1.52 m/s |
| 4 of them at 10 m | 7620 | 15692 ±138 |
| 10 four-legged animals grazing at 30 m | 165 ±14 | 132 ±12 |
| 10 waders walking at 20 m | 217 ±4 | 534 ±12 |

The world as it opens, the same place of the eye before and after, still / moved 1 cm a frame / turned:

| World | Before | After |
| --- | --- | --- |
| 8 prairie (bison, geese) | 1149 / 3172 / 11706 | 630 / 2548 / 11105 |
| 11 oak coast (swans, geese, starlings) | 176 / 2866 / 7756 | 295 / 2485 / 7164 |
| 30 savanna delta (elephants, antelopes) | 148 / 2361 / 7917 | 210 / 2666 / 8392 |
| 36 tundra coast (eiders, geese) | 136 / 180 / 818 | 289 / 364 / 991 |
| 113 the river crossing | 501 / 2153 / 8005 | 710 / 1952 / 7498 |

At a flock or a school in its world, eye still: starlings from 45 m (world 11) 408 ±82 → 510 ±74; greylag geese 1289 ±4 → 1112 ±67; on the reef of world 14 schooling bannerfish
4960 ±201 → 4648 ±171, yellow tang 3755 ±33 → 3809 ±30, blackfin barracuda 8353 ±322 → 8406 ±312.

*The animals themselves* (in the pane, 100 to 150 s each, 30 frames a second). Four-legged: a planted foot slides 0.000 m at a walk, a trot and a gallop; they gain speed at up to
1.02 m/s² (was under 0.5), its change from frame to frame under 0.18; they turn at up to 0.80 rad/s. Waders: no slide; 0.63 m/s²; 0.8 rad/s; the head moves at up to 3.9 a second in a
heron's strike. Birds on the water: up to 0.68 m/s, 0.42 m/s², 0.61 rad/s. Birds in the air of world 11: greylags 15 to 20 m/s, cormorants 13 to 17, gannets 13 to 17, a red kite 9.5,
starlings 3.5 to 8.5; no position that is not a number. The gaits were looked at in pictures (walk, trot, gallop; the waders' necks), not judged in motion.

*The eye.* Closer looks, `tools/closer.mjs`, 900 s in each of nine worlds (8, 30, 113, 11, 36, 34, 14, 5, 48), the worst of each:

| | Before | After the paces, before the eye was mended | After | At most |
| --- | --- | --- | --- | --- |
| Pan | 1.72 °/s | 4.37 | 1.89 | 2 |
| Tilt | 1.28 °/s | 2.14 | 1.05 | 2 |
| Turn times the lens | 5.51 °/s | 7.91 | 5.96 | 8 |
| Change of the pan | 0.35 °/s² | 0.88 | 1.18 | 3 |
| The lens | | | 0.16 a second | 0.25 |

2 to 7 looks in 900 s. A click on a name, `tools/visits.mjs`, 20 worlds (1, 2, 3, 5, 8, 11, 12, 13, 14, 17, 20, 22, 23, 29, 30, 34, 36, 48, 113, 118), 491 names: the eye on its way there
and back stays within its limits in every world (speed 7.8 of 8, acceleration 3.3 of 6, turn 7.1 of 8, turn times the lens 7.5 of 8; before 7.8, 3.5, 7.1, 7.4). Names that are no link:
9 before (Franklin's gull in 8, cattle egret and quelea in 113, brant in 36, barn swallow in 34 and 118, lesser flamingo and quelea in 23, parakeet in 29), 12 after: brant and
the swallow of 118 gained one; long-tailed jaeger (1), Franklin's gull and Swainson's hawk (2), brown-headed gull (29) and northern lapwing (22) lost theirs. All are birds in the air.

*The world.* The same seed gives the same world twice (300 seeds). Against before: land, light of the season, species, herds and where they stand are the same in all 300; the place
where the eye begins differs in 40 (6, 10, 34, 38, 41, 45, 51, 66, 75, 76, 84, 99, 103, 128, 141, 149, 151, 152, 153, 154, 190, 197, 203, 205, 207, 208, 209, 226, 238, 240, 250, 252,
256, 263, 276, 277, 278, 281, 284, 290), because a flock or a school it begins at is elsewhere at that moment; in nine of them the sun stands elsewhere with it. Of the README's
pictures only world 38 (the coral reef) is among them: it may need taking again.

*Speed* (Firefox, own profile, `tools/bench.html?seeds=29,113,11,14&mp=2.07`, 2021x1025, NVIDIA, on mains, nothing else painting; frames back to back):

| World | Before | After |
| --- | --- | --- |
| 29 mangrove | 10.0 ms | 10.1, 10.0 |
| 113 the river crossing | 9.8 | 9.5, 9.6 |
| 11 oak coast | 12.4 | 12.7, 12.2 |
| 14 coral reef | 5.4, 5.6, 5.6 | 6.2, 6.1 |

The land is where it was. The reef costs 0.6 ms more, and I did not find why: it paints as many strokes of animals as before (1400 to 1540 in the first 40 s, both); the schools
cruise now and stay near the eye longer, so their strokes are larger, which is my guess and not measured. The sweep's bound is half a millisecond in the heaviest world a step touches
(the oak coast here: kept); on the reef it is over by a tenth, at 6 of the 25 ms a frame may take. (Two runs at the start of the step had the pane painting beside them and do not count.)

*Not checked*: the black light and the picture scan (no paint was changed, only motion); the README's pictures were not taken again; nothing was judged in motion by a person.

**Not met.** "The flicker by the `check` skill is no more than before": it is more wherever animals walk or large birds beat in the view (the first table: 2186 → 3838 for a walking
herd, 120 → 262 for beating wings; four of the five opening views with the eye still). The count cannot tell flicker from paint that moves, and takes each in proportion to its speed:
a walking herd gave some 2900 pixels for each metre a second before and after, and where nothing was made faster the count did not rise beyond what two sittings differ by (small birds, grazing animals; the reef's
schools, which are slower now). I know no way to meet the clause as worded but to slow the animals again. What I would put in its place: "for each metre a second, and each beat a
second, the count is no more than before; views without animals are unchanged." By that wording the step is done.

**Weak.**

- The four-legged animals step 30 to 45% more often than the real ones where they are small (a fox, a hare, a gazelle): the stride is 0.9 of the height at every size. A heron, a crane
  and a stork step 15 to 30% more often than they do: their stride is bound by the reach of the leg as it is drawn. Both are forms, for steps 27 and 28.
- Twelve names of 491 are no link, three more than before. A fast bird leaves the eye few places to wait at: Franklin's gull and the flamingo get their link at the second or third
  search (half a minute to a minute later), the jaeger never did in what I ran.
- The gyrfalcon and the jaeger circle at 12 m/s and the lapwing flies at 11, a little under what they travel at (15, 13, 12), so that the eye can show them: slowed for the eye, within three quarters.
- A large bird beats four to five times a second now: at 30 frames a second that is six to seven pictures a beat. It reads as a beat in the pane; near and from below it is the
  busiest thing in the picture.
- Small birds beat three times a second where the real one beats ten, and wheel at 6 m/s where it flies 11; small waders walk at a third of their pace: left, by the owner's word.
- How long a whale, a loon or a duck stays under is far shorter than true, and was not touched: a dive of ten minutes is not something to watch.
- Most true figures are from memory or reckoned from size, not looked up one by one.

**To look for.** Geese and pelicans flying over: does the beat look like the bird, or hurried? A herd that walks (bison in world 8, elephants in 30): the legs are twice as busy. A crane's
and a heron's head as it walks, and the heron's strike. Schools on the reef (world 14): they cruise now; do they look alive or sluggish? A closer look at a herd that walks off: the
eye lets it go. Ducks and eiders that dive and come up.

## 26. The eye finds its own look the way a click does

This ends steps 8, 18 and 21. When the eye looks closer by itself it only turns its head to what can be seen from the loop, and finds a heron behind reeds or a gazelle in tall grass. A click (`visit.js`) finds a place
from which the animal stands clear, and goes there. Let the eye's own look go by the same finding: leave the loop a little, look, and come back. On a coral island that brings the waders of the shore
into the picture, which the loop never does; the beginning of a world (`begin`) can then count on it. Also: more than the same pair of geese on the savanna, fish, turtles and rays more often, less waiting between two looks (100 to
150 seconds now), and no look that lets go half-way. Small birds that wheel get a way of being followed, or are shown as a flock from further off.

Done when: in ten looks in a row on the savanna (30), the prairie (8) and a reef (14) no animal is hidden for more than a quarter while the eye looks; two looks at least in 400 seconds, also under water, at different kinds;
the beginning meets step 18's numbers in 50 of 50 worlds, 3 and 6 with them; and every name with a line brings its kind to 60 px for three seconds. Then 8, 18 and 21 go to `look`.

### Built on 2026-12-17: `busy`

Built while the owner was away. **The eye's own look** (`wander` in `main.js`): by itself the eye now goes to what it looks at. `visit.js` finds the place as it does for a click (`fancy`: the kinds near by, the one not looked at for
longest first), and asks more of it (`OWN`): within 60 units of where the eye leaves its loop (30 under water); a turn of the head of 1.2 radians at most; all of the animal in sight, down to a fifth of its height through grass and reeds (`legs`);
the others of its herd in the picture in sight too, or kept out of it by a longer lens (`tight`); no crown close before the lens (`veiled`); under water so far from a fish that it crosses the gaze at .02 radians a second at most. The eye goes
there and comes back as calmly as it goes its loop (`CALM` in `eye.js`: 3.2 units a second there, 1.6 back, the head 1.7 degrees a second), looks for 18 seconds through a lens of up to 8, and lets go when the animal or one of its herd goes
behind something (`hid`, `mates`) or walks off faster than the head follows (`fast`). Then it waits 25 to 50 seconds, and does not take the same kind again within three minutes. Whales, dolphins and birds in the air are left to a click.
Where a scene plays (the river crossing, 113) it looks from its loop as before (`closer`). **How far and how often it leaves is in `OWN` (`visit.js`) and `CALM` (`eye.js`): `OWN.roam = 0` keeps it on its loop everywhere.**

**A world that begins off its loop** (`first` in `world.js`, `park` in `eye.js`): where the largest animal on the ground or the water in the loop's own first picture stands under some 10 px (`FIRST.under`), the world begins at a place near a
group, as near the loop as may be, from which the picture holds plants near by and the group and is not mostly water or sky. The eye looks closer there after 15 seconds (`OWN.first`) and then makes for its loop. It is reckoned from the seed, no
dice: 24 of 300 seeds begin so (3, 4, 6, 7, 9, 11, 17, 27, 29, 70, 72, 84, 101, 112, 124, 131, 137, 140, 164, 181, 214, 226, 244, 250: the coral islands, and worlds whose herds stand far from the loop), and in 11 of them the sun or the moon
stands elsewhere too, since it is placed by where the eye first looks. The other 276 are what they were, and every seed gives the same world twice. None of the README's pictures is among the 24.

| | Before | After |
| --- | --- | --- |
| An animal hidden over a quarter while the eye looks, ten looks in a row (`tools/hidden.js` in the pane, from the picture itself: each animal in it, 2, 8 and 14 s after the lens is in) | savanna 30: 0 of 26 views. Prairie 8: 5 of 34, and 0 of 25 in a second run. Reef 14: 0 of 483 | two runs each. Savanna: 5 of 47, 0 of 42. Prairie: 0 of 44, 4 of 37. Reef: 0 of 139, 1 of 148 |
| How high an animal stood in those views, in rows of the pane's picture | savanna 20 to 60 | savanna 60 to 440 |
| How long ten looks took | 6314 s (30), 3473 s (8), 3649 s (14) | 1390 and 1994 s, 1445 and 1556 s, 928 and 1069 s |
| Looks with the lens in for five seconds or more, in 1200 s (`tools/closer.mjs`: 9 worlds before, 20 after) | 0 to 4 | 3 to 10, 7.5 on the average |
| The fewest in any 400 s | 0 in all nine | 2 or more in 11 of 20 (under water in all four: 14, 5, 10, 48); 1 in six (2, 11, 23, 29, the coral islands 3 and 6); 0 in three (9, 22, 27) |
| The fewest kinds in any 400 s | 0 | 2 or more in 7 of 20 |
| Kinds looked at in 1200 s | 30: three; 8: two; 14: four | 30: five; 8: three; 14: eight (a turtle and an eagle ray among them, in every run of ten looks) |
| The eye over those runs, the worst: speed, acceleration, pan, tilt, turn times the lens, change of the pan, the lens | 2.97, 0.79, 1.74, 1.09, 5.73, 1.14, 0.15 | 3.67, 1.48, 1.87, 1.70, 6.98, 2.05, 0.15 (at most: 5, 6, 2, 2, 8, 3, 0.25) |
| The beginning meets step 18's numbers (`tools/begins.mjs`: 35 worlds on land, 15 under water) | 48 of 50 (not 3 and 9) | 50 of 50 |
| Names without a link, of 491 in 20 worlds (`tools/visits.mjs`) | 9 | 10 |
| Links that do not bring their kind to 60 px for three seconds | 5 of 482 | 3 of 481 |
| The eye sent by a click, the worst: speed, acceleration, turn, turn times the lens | 7.73, 3.42, 7.09, 7.46 | 7.71, 3.19, 7.08, 7.46 (at most: 8, 6, 8, 8) |
| A frame in Firefox, back to back, at `mp=2.07` (`tools/bench.html?seeds=29,30,14`, a profile of its own, on the mains, `nv`), 40 s after the world opens: mangrove 29, savanna 30, reef 14 | 10.3, 7.0 (and 7.0), 6.1 ms | 9.8, 7.9, 5.8 ms; a second run 6.3, 6.5, 5.4 |
| The same with the lens in (`&look=1`) | 29: no look came; 30 at a goose, lens 7.1: 7.2 ms; 14 at a batfish, lens 6.4: 9.5 | 29 at a boar, lens 6.4: 5.8 ms; 30 at a giraffe, lens 6.5: 5.8; 14 at a wrasse, lens 2.5: 6.4 |

The frame: nothing that paints was touched, and with `PW.near.off` the picture is the one it was. The figures above are not like for like: 40 seconds after a world opens the eye is now at its first look or on its way there, and
world 29 begins elsewhere, so each run measures another picture (the 7.9 of the savanna was measured with a test in node running beside it; alone it gave 6.5). The heaviest picture met was the mangrove's old beginning, 10.3 ms, of the 25 a frame may cost.

**Not met, so the step stays `busy`, and 8 and 21 with it** (18 is met and in the archive):
- *No animal hidden over a quarter*: not in every run. What still hides one is mostly another of the herd: a lion lying in the grass (the sight test reckons with an animal on its legs), a giraffe or a bison half behind a crown (five lines of sight
  to each, a crown reckoned as a post). The runs differ by the eye's own dice: 0 to 5 views of some 45 (the first of the two runs was made before the last small change, which lets the eye stand nearer to a small animal).
- *Two looks in 400 seconds, at different kinds*: in 11 of 20 worlds; at two kinds in 7. A look takes two minutes and more from leaving the loop until the eye is back (the head turns at 1.7 degrees a second), and on a coral island the
  waders stand more than 60 units from most of the loop: 3 to 6 looks in 20 minutes there (none before). `roam=90` and `roam=120` were tried (`tools/closer.mjs 3 roam=90`): 7 in place of 6, with the eye away from its loop still longer.
- *Every name with a line at 60 px for three seconds*: 3 of 481 do not, and 10 names have no link. Tried and taken out: a second search for a fast bird that is content with 3.4 seconds and 65 px as reckoned gave 6 of the 9 names a link,
  but 5 of those looks kept the bird at 60 px for one to three seconds only (the strokes of a bird stand smaller than its span), and a link that held before (red-tailed hawk) then fell short. Not built: birds that wheel, shown as a flock
  from further off. At 60 px a bird of 30 cm is 40 units from the eye through its longest lens, where at 6 m/s it crosses the gaze ten times faster than the eye may turn; a look at the whole cloud would bring no bird to 60 px, which is what
  a link is measured by. Their beat stays as it is (the owner, 2026-12-16).

What else is weak: a third of the looks let go early (of 155: 106 ran their time, 26 ended for one of the herd, 11 for an animal that walked off, 9 for the animal hidden, 3 never got the lens in). To have a herd's legs clear of the grass
the eye often looks down on it from rather high. In a rich world the eye is at a look for 380 to 560 of 1200 seconds, the way back not counted: it is on its loop less than half the time. The first picture of a world that begins off its
loop is reckoned as `begin` reckons, not looked at one by one: 3 (a moonlit shore with flamingos) is good; the other 23 were not looked at.

Also done: `tools/bench.html?look=1` waits for the eye's own look. `PW.near.off` set while a world waits where it began sends the eye to its loop. The measures of two runs of `tools/visits.mjs` differ a little (a search is cut in
slices by the clock): one click in some 480 comes to nothing in one run and not in the next.

Pictures, in `%TEMP%\painted-world-shots`: `step26-island3-begins.jpg` (coral island 3 as it opens now), `step26-island3-first-look.jpg` (its first look: flamingos in the shallows), `step26-savanna30-look.jpg` (giraffes and
wildebeest, from above), `step26-reef14-look.jpg` (a humphead wrasse).

To look for: whether the eye leaves its loop too often or goes too far for a picture that is to be restful (`OWN.every`, `OWN.roam`, `OWN.again`; `OWN.roam = 0` is the old eye without its looks); the way back, which is slow on
purpose; whether animals seen from so near are nice enough to look at (what is painted plainly shows it: steps 27 to 29); the coral islands as they open; a herd seen from above; and whether 18 seconds is long enough (`OWN.look`).

## 27. The weakest four-legged animals

By `/kind`. Their plain painting shows more now that a click brings the eye close. In this order: lynx and bobcat (a pig's head), hares, macaques and the baboon, the marmot, the raccoon dog, the muskox; then the snouts of the cheetah and the tiger.

Done when: each is known for what it is without its name, from the side and from before, at 60 and at 250 px; the owner finds them good.

### Built on 2026-12-17: `busy`

Built while the owner was away, by `/kind`, in the step's order. Built and measured; `busy` because by the builder's own eye not every kind is known from before at 60 px (the table below), and the owner has not looked yet.

**What a build can have now** (`beasts.js`; the comment over `BASE` names each number): a head of its own (`HEAD`: a skull and a muzzle along it, and what lies across it lifted and faded in by how far the eye is before it, `FRN`;
the old head was a flick with a soft dab across its end, which read as a tube); a hind leg that stands on the whole of its foot, folded under the body (`plant`: thigh and shank from the hip to the heel, the heel up as far as the leg
must stretch); fore legs of its own joints (`fj`); a stride and a share of it in the air of its own (`str`, `sw`; it was 0.9 of the height for all); an order of the feet (`ord`) and a rock of the trunk (`hop`); a crouch (`wt`, `rump`);
and sitting up (`sit`: the trunk turns about the hips, `ROT`, while the legs stay in the world; the hands go to the knees or before the chest; `amble` sits one up at some of its rests, and it comes down before it walks on).

| Kind | What it has now | Would the builder know it without its name? |
| --- | --- | --- |
| Eurasian lynx, bobcat | Build `lynx`: long legs under a short body, a bobbed tail with a black tip, ear tufts, a ruff of cheek fur, a pale muzzle; flecks, and bars on the legs (the bobcat on all four, shorter tufts) | Side 250 and 60: yes, a lynx. Before 250: yes. Before 60: a pale cat with pointed ears, the tufts hardly show. The two are not told apart without their size |
| Mountain, European, Arctic hare, jackrabbit | Build `hare`: a crouch over long folded hind legs with the whole foot on the ground, a round rump, a white scut (dark on top: European, jackrabbit), long ears with black tips: up when it looks about, laid back as it feeds or goes. It hops (hind feet together, then the fore feet) and sits up. The mountain hare is white in winter (`wint`, commit 3e9374c) | Yes in all four views. Mountain and European hare in summer are told apart by the scut only |
| Japanese and rhesus macaque | Build `monkey`: arms as long as the legs, hind feet set down whole, a round furred head about a bare face (red, pink), a red seat, the Japanese one a stub of a tail; they sit where they rest, hands on their knees, 34 to 53% of the time | Sitting: yes, at both sizes. Walking, side 250 and 60: a monkey, yes. Walking, from before: no at 60, weak at 250 (the head is a brim of fur over a patch of face) |
| Olive baboon | Build `baboon`: shoulders higher than the rump, a long dark muzzle under a brow, a mane, a dark seat, the tail up from its root and then down; sits like the macaques | Side 250 and 60: yes. Before 250: yes. Before 60: fair (a dark muzzle on a pale head) |
| Alpine marmot | Build `marmot`, **at 0.2 m (it was 0.28)**: long, low and stout, a blunt head with a dark crown, a short bushy tail with a dark end; sits bolt upright on its haunches | Side 250: yes (a marmot or a groundhog). Side 60: a low stout rodent. Sitting up: yes. Before 250: fair. Before 60: no, a round lump |
| Raccoon dog | Build `tanuki` (it was a dog): short dark legs under a long coat, dark patches over the eyes down to the cheeks, a pale muzzle and brow, small round ears, dark along the back and on the chest, a short bushy tail that hangs | Side 250: yes (or a raccoon). Side 60: fair, by the dark legs. Before 250: yes, by the mask. Before 60: fair |
| Muskox | A skirt of hair to near the ground that sways as it walks, a pale saddle behind a higher hump, pale lower legs, a broad head carried low, horns down beside the cheeks from a pale base and up at the tip | Yes in all four views |
| Cheetah | Build `cheetah`: slight, deep in the chest and tucked up, long thin legs, a small round head with the tear line, small round spots spread over the coat, rings on the tail | Yes, but from before at 60 it is a slim pale cat |
| Bengal tiger, and the lion with them | The cat's head (`HEAD.cat`): a round skull, a short blunt muzzle, pale toward the mouth, a dark nose, round ears; the tiger bars on cheek and brow | Yes in all four views |

**Measured** (pane, a tundra plain at noon, the fifteen kinds; `/kind` 7):

| | Before | After |
| --- | --- | --- |
| Contact: a planted foot over 100 s, fifteen animals resting, feeding and walking about (30 frames a second, `a.ft` each frame) | not taken | moves 0 for every one (taken twice: before the last two commits and on the final code) |
| Calm, the same 100 s: largest acceleration, turn, change of the acceleration in a frame (may be 1.0 m/s², 0.8 rad/s, 0.2) | not taken | 0.92, 0.80, 0.16; on the final code 0.91, 0.80, 0.15. A hare's trunk rocks at up to 1.2 rad/s as it hops (0.11 rad each way, 1.7 hops a second); sitting up or down takes some 2.5 s |
| Pace and beat (`tools/paces.mjs`, which reads the build's stride now): strides a second, ours / the true one | lynx 1.58 / 1.36, bobcat 1.81 / 1.59, cheetah 1.43 / 1.20, lion 1.22 / 0.99, tiger 1.28 / 1.05, baboon 1.73 / 1.43, macaques 1.90 / 1.59, marmot 1.98 / 2.25 (at 0.28 m), raccoon dog 2.85 / 2.01 (it went at 0.87 m/s, the real one at 0.7), hares 2.41 to 2.57 / 2.01 to 2.16 | lynx 1.36, bobcat 1.55, cheetah 1.20, lion 1.02, tiger 1.06, baboon 1.45, macaques 1.55, marmot 2.44 / 2.76 (at 0.2 m), raccoon dog 1.88 (at 0.67 m/s), hares 1.67 to 1.78 (hops). No line marked, before or after |
| Strokes of one animal at 250 px (and at 20) | 28 for lynx, bobcat, hares, monkeys, marmot, raccoon dog; lion 29, muskox 34, cheetah 48, tiger 69 | lynx 62 (33), bobcat 73 (33), hares 32 to 33, macaques 30, baboon 34, marmot 33, raccoon dog 35, muskox 49, lion 31, tiger 76, cheetah 115 (67) |
| A frame with the row of fifteen in the picture, from 18.5 units, and with none | 2.70 and 2.59 ms (a pane of 1280x960) | 2.32 and 2.18 ms (the pane was 1024x768 by then: only the difference compares, 0.11 and 0.14) |
| The scan with the kinds large (15 kinds, standing and sitting, 5 sides, 250 and 60 px: 300 views, picture and mirror) | not taken | below zero 0, over four 0, the brightest 1.38. On the final code, the fifteen walking about and sitting as they chose, from beside and before at 250 and 60 px, 180 views: 0, 0, 1.88 |
| The black light, the same 300 views | not taken | nothing shines (0); the 180 views on the final code: 0 |
| The eye over 300 s in worlds 127, 15, 167, 223 (`tools/closer.mjs`): speed, acceleration, pan, tilt, turn times lens, change of pan, at most | 3.65, 1.30, 1.77, 1.70, 6.90, 1.88 | 3.66, 1.26, 1.80, 1.69, 6.59, 1.51 |
| A frame in Firefox at `mp=2.07` (`tools/bench.html`, a profile of its own, on the mains, `nv`), 40 s after the world opens: the crossing 113 | 8.1, 8.1, 8.0 ms; taken again beside each "after": 7.9, 7.9 and, in the last hour, 8.3, 8.2 | 8.1, 8.2 ms after commit f80c37d (without it 8.9, 9.0: see below). The final code in the last hour, two runs of two: 8.0, 8.3 and 8.5, 8.5: 0.1 ms over the old code of that hour. A run before those gave 9.4 and 9.6: not explained, and it did not come back |
| The same, savanna delta 30 | 6.6, 6.5, 6.3, 6.5 ms; in the last hour 6.1, 6.4 | The final code in the last hour: 6.4, 6.3, 6.2, 6.4 (and 7.0 in the run that was not explained). Earlier in the step once 7.8 and once 8.0: the picture the eye has after 40 s is not the same in each run (step 26's record has the same two figures for the code before: 6.5 and 7.9) |
| The world: 300 seeds, groups, their places, the eye's loop and beginning, land and sky, beside the commit before the step | | each seed the same world twice; **no seed changed** (also not by the marmot's size) |

**What the speed taught** (commit f80c37d): with the new builds the crossing cost 0.9 ms more a frame in Firefox, and nothing more in the pane, with as many strokes. The painter asked each frame for what only some builds
have (`sit`, `hop`, `head`, ...), and Firefox reads a thing that is not there slowly when the frames differ in their make-up; and the stroke (`K`) had grown by the turn of a sitting trunk. `BASE` names everything a build can have now,
the two kinds of leg chain have one make-up, and the turn is a call of its own (`spin`). **A new number for one build goes into `BASE` too.**

**A fault that was on the branch for four commits**: db57f22 (the cats and the hares) took the head and the neck off every kind that does not sit (0 times a number that was not there, in the neck's angle). It was seen when the
muskox had no head, and is mended in 133235c. The sheets of this step have a kind that was not touched on each since then (`/kind` says so now).

**Tools**: `tools/sheet.js` (new): the line-up on labelled sheets in the pane: a row for each kind from the side and from before at 250 and 60 px and three-quarters at 120 (`sheet`), the frames of a stride (`strip`), one kind
from six sides (`poses`). `PW.census.parade` takes `sit`. `tools/paces.mjs` reads the stride of the build.

**Weak, and what was not done**:
- Macaques walking, seen from before: the head is a brim of fur over a patch of face. Their legs are plain sticks; no hands or feet that grip.
- The muskox's skirt is a row of pointed strokes, even as a comb; the hump does not stand out from the dome of hair.
- The marmot sitting up is a thin column, its fore paws hardly show; from before at 60 px it is a lump. It never stands at its burrow: there is none.
- Lynx and bobcat differ by bars and tufts only; their hind legs are columns.
- A hare from before is ears over a muddle; its fore legs are thin.
- The cheetah's spots are painted at 20 px too, where they cannot be seen (67 strokes): few cheetahs, so it does not show in a frame.
- The tiger from before has a black spike on its head (the stripes of its neck seen end-on); it had that before.
- Fox, jackal, wolf, boar, bear and the hoofed kinds keep the old head (a flick and a soft dab): the fox's and the boar's snouts are the next tubes to go (see the rows below).
- One Firefox run of the four on the final code gave the crossing 9.4 and 9.6 ms (1.2 over); the two runs after it and the old code between them gave 8.0 to 8.5. What made that run slow was not found.
- The pictures of the kinds in their worlds were set by hand, closer and lower than the eye goes by itself; the eye's own look at them was measured (`tools/closer.mjs`) but not looked at.

**To look for**: world 223 or 62 (macaques that sit), 127 (baboons), 15 (marmots: small, low in the grass), 183 or 13 (raccoon dogs), 167 (muskoxen), 17 (a lynx), 231 (a bobcat), 148 (a cheetah), 71 (a tiger), 170 (mountain hares; 33 in winter, white),
59 (European hares), 50 (jackrabbits), 1 (Arctic hares). Click a name: the eye goes close. Does each read as what it is? Is the hare's hop a hop? Do the monkeys sit down and get up without a jolt?

## 28. The weakest birds

By `/kind`. The secretarybird's head, the roadrunner, plover and dunlin, curlew, crane and ostrich; the female ducks and the whistling duck; ducks that tip up, and birds on the water from the front; soaring birds near by, whose feathers are a
row of lumps; gulls and crows told apart by shape and not by colour alone; the small birds of a cloud by their kind. And a crane in the air, neck and legs stretched, in the seasons they pass.

Done when: as step 27, and from a distance of 60 m the silhouettes of a gull, a crow, a starling and a swallow are told apart.

### Built on 2026-12-17: `busy`

Built while the owner was away, by `/kind`, family by family, a commit for each kind. Built and measured; `busy` because by the builder's own eye not every kind is known from before at 60 px (the table below), because
from 60 m the four silhouettes are told apart only with the lens drawn in (through the eye's own lens a starling is a fleck 8 px wide and a swallow, 6 px, is not seen), and because the owner has not looked yet.

**What a build can have now.** Waders (`waders.js`; `BASE` names each number): a tail of its own length and lift (`tln`, `tup`), a body carried level for a runner (`run`), a stride (`str`), thighs (`thw`), a head of its
own (`head`: a raptor's, with a hooked bill), a crest of quills or a shag (`crest`), and one make-up of plumage for all (`plumage`: a stripe down the neck, streaks, flecks, spangles, a belly patch, a brow, a hen's
colours); the head is painted across from before and behind, and the knee swings with the foot. Birds on the water (`swimmers.js`): a hen's plumage of her own (`femp` in `nature.js`: mottling, scallops, an eye line),
a mask, a breast spot and a wing patch, a wedge for a bird that tips up, and what is painted from before and behind (one back, the stern, the head and the bill across). Birds in the air (`fliers.js`): long feathers
as broad strokes that overlap, an arm as broad at the wrist as at the body, a round hand as one dab, and builds of their own for the gulls (heavy and slight), the crows (`corvid`), the chough, and the four small
birds of a cloud.

| Kind | What it has now | Would the builder know it without its name? |
| --- | --- | --- |
| Secretarybird | Build `secretary`: an eagle's head with a hooked bill and a bare orange face, a crest of black quills, black thighs, two long tail feathers | Side 250 and 60: yes. Before 250: weak, a thin grey column under a crest. Before 60: no |
| Greater roadrunner | Build `roadrunner`: a level body on running legs, a shaggy crest, a long tail cocked up with a white tip, streaks down the breast | Side 250 and 60: yes, by crest and tail. Before 250: fair. Before 60: no, a small streaked bird |
| Pacific golden plover, dunlin | A plover's short bill, large head and upright stand, a back spangled with gold, a black face and breast with a white border; the dunlin's long bill that droops at the tip, a rufous back, a black patch on the belly | Side 250: yes, both. Side 60: the dunlin by its belly patch, the plover a small upright wader. Before: fair at 250, no at 60 |
| Eurasian curlew | The neck carried forward, streaked, a long bill curved down | Side 250 and 60: yes, by the bill. From before the bill points at the eye and is gone: no |
| Common crane | A white stripe from the eye down the black neck, a red crown, the bustle of long feathers over the tail | Yes in all four views; from before at 60 fair |
| Common ostrich | A thicker neck, a larger head, heavy thighs, a longer stride at a faster walk (1.1 m/s); the hen grey-brown (it was a cock in another colour) | Yes at both sizes from the side; cock and hen are told apart. Before 250: yes. Before 60: fair |
| The ducks' hens (mallard, eider, king eider, mandarin, goldeneye, tufted duck, long-tailed duck, blue-winged teal, pintail) | Each her own: the mallard mottled with a dark line through the eye and a blue wing patch, the eiders barred and warm brown with a wedge of a head, the mandarin grey with a white ring and line at the eye and pale spots, the goldeneye a brown head on a grey body, the tufted duck dark with a tuft, the long-tailed duck a white face with a dark cheek, the teal a small mallard with a pale blue forewing, the pintail long in the neck with a plain head | Side 250: mandarin, goldeneye, tufted and long-tailed duck yes; mallard and teal by the wing patch; eider and king eider are much alike (as they are); the pintail fair. Side 60: goldeneye, long-tailed and mandarin yes, the others brown ducks told by size. Before 60: no, lumps with a head |
| Lesser whistling duck | A frame of its own: a thick upright neck, a dark crown, a back of chestnut scallops, chestnut flanks | Side 250: fair to yes; its neck is still pale and looks thin. Side 60: fair |
| Egyptian goose | A frame of its own, long in the neck and high in the stern; a brown patch about the eye, a brown spot on the breast, a white wing patch edged black, pink bill | Yes in all four views |
| A duck that tips up | A wedge: broad at the water line, narrowing to the tail in the air, the wings pulled in | Yes at both sizes |
| Birds on the water from before and behind | The wings along the body fade out; one back mass across, the stern across from behind, the head and the bill across | 250: yes, a duck coming on. 60: a body with a head |
| The wake | The arms broader and a little stronger the lower the eye is over the water | Reads from low now; on pale water it is still faint |
| Soaring birds near by (vulture, eagle, buzzard, stork, crane) | The long feathers are broad flat strokes that overlap, alternately a little darker; the fingers stay | One wing with one back edge, yes. The edge is stepped where the strokes end square |
| Gulls against crows | Gull: long narrow wings bent at the wrist and pointed, a short square tail, heavier in body and bill than before; the hooded gulls slighter. Crow (`corvid`): broad wings with five spread fingers, a fanned or wedge tail, a heavy bill, a longer head | Told apart by shape at 250 and at 60, from below and from the side: yes. Among the crows (rook: pale bill, wedge tail; large-billed crow: deep bill; chough: yellow bill, six fingers; raven: long wedge tail and neck) the differences are mild; among the gulls it is mostly colour and size still |
| The small birds of a cloud | Starling: pointed triangular wings, a short tail. Quelea: pale below, a heavy red bill, rounder wings. Red-winged blackbird: a long fanned tail, red at the shoulder. Snow bunting: white with black wing tips, a notched tail. The swallow is pale below now | From below at 250: yes, each. At 60: starling against blackbird by the tail, fair; bunting and swallow yes. The arm of their wing shows as two or three square blocks behind |
| Cranes in the air | New flock kinds: common, sandhill and white-naped cranes fly in a V, 34 to 60 m up, neck stretched out before and legs behind past the tail, at 15 m/s and 2.6 to 2.8 beats a second | Yes: a crane and no goose (the legs) and no stork (grey, dark flight feathers). The three differ by colour only |

**From 60 m** (`s28-far-60m.jpg`, `far` in `tools/sheet.js`; a screen 1080 high): through the eye's own lens a herring gull is 27 px wide and reads as a gull, a rook 17 px, a dark bar with a faint body, a starling 8 px, a fleck, a
swallow 6 px, not seen. With the lens drawn in 8 times (216, 139, 62, 51 px) gull and rook are plain, the starling is a dark dart with a short tail, the swallow pale below with swept wings; its streamers hardly show. No bird
was painted wider than it is to be seen (the owner's rule of true size).

**Measured** (pane: a tundra plain and a tundra bay at noon; node; Firefox):

| | Before | After |
| --- | --- | --- |
| Pace (`tools/paces.mjs`, which reads a wader's stride now): steps a second, ours (the true one) | grey heron 1.53 (1.2), common crane 2.13 (1.8), red-crowned 1.90 (1.8), crowned crane 2.23 (1.9), white stork 2.27 (1.9), ostrich 1.85 at 0.93 m/s (1.4 at 1.1) | 1.20, 1.79, 1.59, 1.87, 1.91, ostrich 1.58 at 1.10 m/s. Dunlin 5.4 (9: a small bird, left). In the air: cranes 15 m/s, 2.56 to 2.76 beats (2.6 to 2.8); brown-headed gull 3.4 (3.4); rook 4.1 (3.8), chough 4.4 (4.5), small birds 6 m/s and 3 beats as before. 305 lines, none marked |
| Contact and calm: ten waders walking about for 100 s at 30 frames a second (secretarybird, roadrunner, plover, dunlin, curlew, crane, ostrich, heron, stork, oystercatcher) | not taken | a planted foot moves 0; largest acceleration 0.80 m/s² (ostrich), turn 0.80 rad/s, change of the acceleration in a frame 0.074 (may be 1.0, 0.8, 0.2) |
| The scan with the kinds large: waders and birds in the air, 80 views; birds on the water, 48 views | not taken | below zero 0, over four 0, the brightest 1.77; on the water 0, 0, 3.7 (the bay's water: the same with a dunlin alone) |
| The black light, the same views | not taken | nothing shines (0) |
| A click on every name (`tools/visits.mjs`), worlds 29, 168, 30 | 70 names, 67 links; no link: rose-ringed parakeet and brown-headed gull (29), white tern (168) | the same 67 of 70, the same three without. With 43, 8 and 4 (cranes in the air): 147 of 151; the fourth is the Arctic tern of 43 (not compared: the old code gives another world there). Worst on the way there: speed 7.76, acceleration 3.05, turn 7.11 °/s, times the lens 7.3 (a flock of common cranes); back 5.3, 1.6, 6.26, 6.29: all under the limits |
| The eye over 900 s (`tools/closer.mjs`): speed, acceleration, pan, tilt, turn times the lens, change of the pan, the lens; looks | 29, 168, 30: 3.67, 1.30, 1.83, 1.70, 6.49, 1.91, 0.15; 5 to 7 looks | 29, 168, 30, 43, 8, 4: 3.67, 1.30, 1.83, 1.82, 6.46, 1.77, 0.15; 5 to 8 looks |
| The world: 300 seeds beside the commit before the step | | each seed the same world twice; **58 seeds give another world**, all of them where and when the new cranes fly (below); no other seed changed |
| A frame in Firefox at `mp=2.07` (`tools/bench.html`, a profile of its own, on the mains, `nv`), **one world to a window, the eye held where the world begins** (`still=1`, new in this step): the mangrove 29, the palm shore 168, the savanna delta 30 | 10.2, 10.2 / 9.9, 9.8 / 6.8, 6.8 ms (the code before the step, taken in turn with the new) | 10.3, 10.2 / 9.8, 9.9 / 6.8, 6.8 ms: **within 0.1 ms** |
| The same three opened one after the other in one page, as the N key does (`same=1`, new), the eye held still | 10.2, 10.2 / 10.1, 10.9 / 6.7, 6.7 | 10.2, 10.2 / 10.0, 10.0 / 7.1, 6.7 |
| The three as the bench took them until now: each in a page of its own in one window, the eye drifting | at the start 6.0, 9.4 / 8.4, 8.9 / 7.8, 6.9; in turn with the new 5.7, 9.4, 6.8 / 10.9, 10.9, 8.2 / 7.1, 9.3, 6.5 | 9.8, 9.8, 5.4 / 8.4, 10.9, 7.8 / 7.3, 9.3, 6.3. One version gives the mangrove 5.4 and 9.8: since step 26 the eye goes to its own looks by its own dice and the picture after 40 s is another in each run. This figure cannot show half a millisecond |
| The three each in a page of its own in one window, the eye held still | 10.2 / 10.1, 10.8, 10.1, 12.3 / 6.8, 6.8, 6.8, 7.9 | 10.2 / 13.9, 12.8, 11.5, 12.0 / 10.9, 9.9, 9.5, 7.4: the second and third page of a window came out 2 to 4 ms dearer in all four runs of the new code and in one of four of the old. With two pages (29, then 30) neither did (6.8 and 6.8, twice each); not explained (below) |
| Garbage a frame makes (node, nothing drawn; the heap's growth summed over 900 frames) in 29, 168, 30 | 2.55, 3.17, 3.29 MB | 2.50, 3.14, 3.32 MB |

**Seeds that changed** (commit 14b1569). A flock of cranes in the air was added to five regions, each only in the seasons cranes travel there: common cranes over the boreal forest and the Mediterranean in spring and
autumn, sandhill cranes over the tundra and the prairie in spring and autumn, white-naped cranes over Japan in autumn. A world's kinds are drawn from those of its region and season, so every world of those regions and
seasons draws anew: of the first 300 seeds 58 (2, 4, 8, 21, 36, 43, 49, 53, 54, 56, 63, 64, 65, 72, 81, 82, 87, 90, 99, 100, 105, 108, 109, 115, 117, 120, 126, 128, 143, 147, 154, 158, 165, 175, 178, 179, 188, 191, 193,
196, 214, 218, 221, 230, 234, 242, 248, 257, 261, 264, 268, 270, 277, 285, 286, 289, 298, 299). Nothing else of those worlds was touched by hand: land, sky and season are as before, the kinds and their places are drawn
again. What the cranes eat is on the ground under them where they stand (the standing cranes were there already); a flock in the air needs none.

**Tools**: `tools/sheet.js` takes waders, birds on the water and birds in the air (from below), and has `far` (birds in the air as the eye has them from 60 m); `tools/paces.mjs` reads a wader's stride (`str`) and knows the
cranes' flight. The `kind` skill says how.

**Weak, and what was not done**:
- From before, a secretarybird is a thin column, a curlew has no bill, a roadrunner and the small waders are lumps at 60 px. A head across helps at 250 px only.
- The whistling duck's neck is pale and looks thin; eider and king eider hens are alike; hens at 60 px are brown ducks.
- The wake's arms are faint on pale water from any height.
- A soaring bird's back edge is stepped: the long feathers end square. The arm of a small bird's wing is two or three blocks.
- The crows differ mildly from one another, the gulls mostly by colour; the three cranes in the air by colour only.
- From 60 m through the eye's own lens a starling and a swallow do not read (8 and 6 px). The eye must draw its lens in, and it cannot follow them calmly (the row "Small birds that wheel").
- The cranes in the air are in a world for the whole of its season and fly their rounds over it, as the geese do: they do not pass through and are gone. By night they fly too.
- The starling cloud (commit ff93108) was not taken up: at 6 m/s it is a form of its own and a step of its own.
- **Three pages in one window** (the bench as it was used until now) gave the new code 2 to 4 ms more in the second and third world in four runs of four, the old code in one of four. One world to a window, and three worlds
  in one page, give the two versions the same frame to 0.1 ms, twelve and four runs; a wader's, a duck's and a flier's frame and plumage have one make-up each for all kinds (checked in node), and a frame makes as much
  garbage as before. So the step is taken to keep the frame; why pages that follow one another in a window differ was not found (the pages before are still in memory then: a watcher never has that).
- Not measured: the strokes of each bird, and a frame in the pane with the birds and without (the animals' strokes in the first picture of 30 were counted: 2617, and 2635 before). The pictures in the worlds were set by hand; the eye's own look at these birds was measured (`tools/closer.mjs`), not looked at.

**To look for**: world 127 or 219 (a secretarybird), 91 or 138 (ostriches, cock and hens), 253 (roadrunners), 163 (golden plovers), 114 (dunlins, eiders and their hens, glaucous gulls), 124 (curlews, starlings, swallows, a buzzard), 19 (a crane,
mallards), 72 (red-crowned cranes, large-billed crows, white-naped cranes in the air), 43 (goldeneyes, common cranes in the air), 143 (sandhill cranes in the air), 57 (whistling ducks, brown-headed gulls), 138 (Egyptian geese,
queleas, vultures), 159 (long-tailed ducks, snow buntings), 13 (mandarins), 44 (tufted ducks, choughs), 362 (teal, pintails), 243 (herring gulls), 109 (Franklin's gulls, red-winged blackbirds), 112 (rooks, ravens). Click a name: the eye goes
close. Is each what it is? Is a hen her own kind? Does a duck coming toward the eye stay one bird? Do the wings in the air have an edge? Is a V of cranes worth looking up for?

## 29. The weakest of the sea: dolphins, whales, fish, turtles

By `/kind`. A splash, soft and gone in two seconds, where a leaping dolphin falls back: at its true pace it goes in without one. Dolphins with a melon and a beak near by; the shape of a whale or a dolphin to be seen under clear water before
it comes up, so that a look at one is not at empty water between its breaths; a humpback's ragged flukes and a blow that does not read as a lamp; the corners of the sperm whale. Then the
fins of the round reef fish as a membrane, the wrasse, the sea bass and grouper, the seals, the sunfish; the turtle's flipper, head and shell; the manta from the side; the threads of the jellyfish.

Done when: as step 27; the splash and the shapes under water pass the flicker measure.

### Built on 2026-12-17: `busy`

Built while the owner was away, by `/kind`, kind by kind in the order above, a commit for each. Built and measured; `busy` because by the builder's own eye not every kind is known from before at 60 px (the table below: a
flat fish seen from before is a sliver, as it is), because the manta from the side with its wings up is still a triangle, and because the owner has not looked yet. The splash and the shapes under the water leave the flicker count where it was, within what two runs differ by (the table).

**What is new in the water** (`whales.js`, `fauna.js`):
- **A splash** where a leaping dolphin falls back (`splash`): seven soft jets thrown up and out from where the snout went in, each on its own arc under gravity (a bottlenose's go up at 2.7 to 4.5 m/s, rise 0.4 to 1 m and are back in under a second; a larger animal's
  are larger), thinning as they fall, with a thin drop flung further than each; under them a patch of foam on the water that spreads to 1.6 m and is gone 2.1 seconds after the entry. It is
  drawn on over 0.16 s and fades: nothing appears or goes in one frame. Its colours are the light's.
- **The shape under the water** (`shade`): a whale or a dolphin less than 6 m under the surface shows through it, out to 330 m from the eye, as soft strokes that lie on the water where the eye sees each part of it through the
  surface (the ray is bent as water bends it, 1.33): the body in three, the flukes, a humpback's pale flippers. How strong: by how much of the sky the water mirrors at that angle (from a low eye little is seen, from above
  much), by the length of water the light goes through (the red goes first: a shape is dark and blue-green, a pale flipper turquoise), and it fades out as the back comes through the surface, so the shape passes into the
  animal without a step. The colour is the animal's own under the world's light, mixed toward the world's water colour.
- `visit.js` was not touched (the eye, and how a whale or a fish moves, are as they were): a look at a whale still begins nine seconds before the breath; in those seconds the shape is there now.

| Kind | What it has now | Would the builder know it without its name? |
| --- | --- | --- |
| Bottlenose dolphin | A deeper body and tail stock, a forehead (the melon) that rises from a crease, a short beak of an upper and a paler lower jaw, the line of the mouth | Side 250 and 60: yes, a dolphin. Before 250: a round head with a fin and flippers, a dolphin or a porpoise. Before 60: no, a dot with a fin |
| Spinner dolphin | The same head with a long thin beak; slender | Side 250: yes, by the beak. Side 60: a slender dolphin. Leaping in its world it is known by the beak (sheet 1) |
| Pacific white-sided dolphin | A short thick beak, a low forehead; its tall two-coloured fin and flank stripes as before | Side 250: yes. Side 60: fair, by the fin |
| Harbour porpoise | No beak: a blunt round head, a low forehead | Side 250: fair to yes, a small blunt dolphin. Side 60: a small dolphin |
| Beluga | A round melon over a very short beak, in one with the body where a ball stood on it | Yes at both sizes from the side; from before a white oval |
| Narwhal, Irrawaddy dolphin | The round head of the same make (no beak) | Side 250: fair, both: a pale mottled whale with a blunt head, its tusk thin and pale against the water; a blunt grey dolphin with a small fin. Side 60: a pale shape and a grey one |
| Humpback whale | Flukes with teeth of unequal length along their trailing edge (they show when it lifts them to dive, pale below); the blow six thin streaks that fan up to unequal heights, the sky showing through, with no stem and no ball; its body was not touched | The flukes: yes, a whale's tail, ragged. The blow: a spout of spray and no lamp. From the side under water: fair, as before |
| Sperm whale | A flat face down the front of the box from the side; from before a crown and an underside across the face | Side 250 and 60: yes. Head-on: fair, a barrel with a flat top |
| Yellow tang, blue tang | A disc: one round mass with the fins on the back and the belly as a membrane against it, no gap; the blue tang's fins lower (0.22 and 0.2 of its depth, were 0.3 and 0.28), the yellow tang's a sail | Side 250 and 60: yes, both. Before: a sliver, no (they are that thin) |
| Moorish idol, schooling bannerfish | The same disc and membrane; a band is a mass that ends in a point inside the outline (it was a square whose corners stood off) | Side 250 and 60: yes. A band is a spindle now: the idol's hind band does not run on into the fins as it should |
| Threadfin butterflyfish | The same | Side 250: yes. Side 60: fair |
| Longfin batfish | The same; its fins lower (0.45 and 0.42 of its depth, were 0.6 and 0.55: an adult's) and broader bands (`nature.js`) | Side 250: fair to yes, a pale disc with two dark bands between tall fins. Its body is pale and soft at the edge. Side 60: fair |
| Humphead wrasse | The forehead rises steeply from the mouth to a hump over the eye; thick pale lips with the mouth between; a larger tail and pointed ends to its fins. From above the hump is the head, broad, and no lump of its own (not looked at from above on a sheet: the sheet has no such view for a fish) | Side 250: fair to yes. Side 60: fair, a blue-green fish with a bump. Before: an almond, no |
| Giant sea bass, dusky grouper | A head: a heavy lower jaw longer than the upper, a lip, the edge of the gill cover; a low spiny fin before the soft one; the giant's back higher | Side 250: yes, a grouper's kind; the two differ by colour, spots and the back. Side 60: fair. The kelp bass, on the same frame, was left as it was |
| Harbor seal, California sea lion | The head runs into the body (a round mass that ends inside it, a fuller neck); the seal's short muzzle with a nose, the sea lion's long and pointed | Side 250: seal fair (a spotted torpedo with a dog's head), sea lion fair to yes. Side 60: fair, both |
| Ocean sunfish | One round mass, its back and belly along the edge of the disc | Yes at both sizes from the side; from before a tall sliver |
| Green and loggerhead turtle | The front flipper a paddle: a narrow arm and a broad blade that is widest behind the wrist and pointed; from the side the dome has an edge; the head a darker crown over a pale throat | From above: yes, as before. Side 250: yes. Side 60: fair. The head is still small and plain at 60 |
| Reef manta ray | The pale underside of a lifted wing takes the light from the side it is turned to | From above: yes, as before. **From the side, wings up: still a triangle**, paler on the near wing. Not solved |
| Moon jellyfish, sea nettle, mauve stinger | A thread is two strokes near by with a slow wave that goes down it; the moon jelly's four arms are narrower, paler ribbons, stronger | Yes, all three, at both sizes |

**Measured** (pane 1024 x 768: a tropical bay and a coral bank at noon, seed 7; node; Firefox):

| | Before | After |
| --- | --- | --- |
| Flicker, eye still (`flicker` in `tools/sheet.js`: pixels of 786 thousand that go up and down again by 4 levels from frame to frame; the mean of a frame over 5 s, and the most in one frame), **five dolphins leaping past at 30 m**, the same leaps (seeded), two runs | while they pass 42 and 36 (most 675, 244); the 15 s after 1 to 5 | 46 and 45 (most 131, 164); after 1 to 4 |
| The same, **a humpback from 60 m** through a lens of 2.5 times, the 15 s before it comes up and the 5 s in which it does and blows, two runs | under 3 to 10 (most 1010); coming up 43 and 41 (most 161) | under 2 to 8 (most 1006); coming up 48 and 36 (most 957). A single frame of a thousand is a fleck of the water: before and after have it |
| The scan with the kinds large, three sides of each: 31 kinds under water, 372 views; eight whales and dolphins at the surface, leaping and breathing, 222 views with the mirror | not taken | below zero 0, over four 0; the brightest 1.61 and 1.96 |
| The black light, the same kinds (186 and 222 views) | not taken | nothing shines: the picture 0, every stroke's colour 0 but the shape under the water, which has the black light's own water colour (0.00001) |
| Pace (`tools/paces.mjs`) | 282 lines, none marked | the same file to the letter |
| The world: 17 seeds beside the commit before the step (region, season, shape, the first 50 plants, every group's kind, place and number) | | each the same world twice; **no seed changed** |
| A click on every name (`tools/visits.mjs`), worlds 104, 119, 60, 80: links; how long the kind stood 60 px or more | 7 of 8, 9 of 9, 11 of 11, 12 of 12. Humpback 9 s, 9 s; gray whale 10 s; bottlenose 6, 5, 6 s; spinner 4, 6 s; white-sided 6 s | the same links. Humpback 10, 10 s; gray whale 11 s; bottlenose 4, 5, 6 s; spinner 4, 5 s; white-sided 5 s: every one 3 s or more, as before (the tool throws its own dice: a second differs from run to run). Worst on the way there: speed 7.65 (was 7.65), acceleration 3.3 (3.0), turn 7.04 °/s (7.0), times the lens 7.29 (7.29); back 5.69, 1.78, 6.29: under the limits (8, 6, 8) |
| The eye under water over 900 s (`tools/closer.mjs`), worlds 14, 5, 10, 48, two runs of each version: pan, tilt, turn times the lens, change of the pan, the lens; looks | 1.87, 1.70, 6.55, 2.04, 0.15; 8 to 10 looks (8.5 on average); the fewest in any 400 s: 3 in seven of eight, 2 in one | 1.87, 1.69, 6.53, 2.03, 0.15; 7 to 9 looks (8.5 on average); the fewest in any 400 s: 2 in six of eight, 3 in two. The eye and how the swimmers move were not touched, and the tool throws its own dice: taken as spread, not proven |
| A frame in Firefox at `mp=2.07` (`tools/bench.html`, a profile of its own, on the mains, `nv`), one world to a window, the eye held where the world begins (`still=1`): the reef 14, the deep 48, the palm shore 104 at the start of the step 5.6, 5.7 / 4.5, 4.6 / 12.7, 13.1 ms; taken again an hour later, straight after the new code's runs: 5.4, 5.4 / 4.2, 4.0 / 12.1, 12.0 | 5.4, 5.3 / 4.3, 4.3 / 12.0, 12.0 ms: beside the old code's runs of the same hour **within 0.1 ms** on the reef and the palm shore, 0.1 to 0.3 over in the deep. Where world 104 begins its whales and dolphins are 270 to 350 m from the eye: this says what the step costs a picture without them near |
| The same world with the eye sent to its names (`visit=1`), two runs: a frame while it looks at the humpback through the lens; drifting; the pace kept | lens 3 times 5.4 ms, 5 times 4.1 ms; 12.0, 11.9 ms; 30.0 frames a second | lens 6 times 4.4 ms, 5 times 4.1 ms; 12.0, 12.0 ms; 30.0. The picture differs with the lens and with where the whale is; no cost shows |

**Pictures** (the shots folder; all by the pane, 1024 x 768): `s29-sheet-1-whales.jpg` to `s29-sheet-5-under-the-water.jpg`, each kind in a world where it lives, six to a sheet, the seed under each; `s29-pair-whales.jpg`, `-whales2`,
`-reeffish`, `-reeffish2`, `-bigfish`, `-seals`, `-gliders`, `-jellies`: the line-up before and after, with a kind that was not touched on each but the first whale sheet and the first reef sheet (minke, parrotfish, kelp bass, trevally, eagle
ray, bat ray); `s29-after-narwhal.jpg`; `s29-leap-3.jpg` and `s29-leap-4.jpg`: a bottlenose's and a spinner's leap and splash, from half a second before the entry to 1.2 s after; `s29-rise-1.jpg`: a humpback's shape
under the water from 6 s before it comes up; `s29-dive-1.jpg`: its flukes; `s29-blow-1.jpg`: its blow.

**The reef's 0.6 ms of step 25** (5.5 to 6.1 ms): not found as a cost. With the eye held still the reef took 5.6 and 5.7 ms on the code before this step, which has step 25's true paces in it, and 5.3 to 5.4 on both versions an hour later: no 6.1. Step
25's figures were the fourth world of four in one window, the eye drifting: step 28 found that the later pages of a window come out dearer in some runs. Whether that is all of it was not shown: the code before step 25 was
not taken again the new way.

**Tools**: `tools/sheet.js` takes what swims; `watch` gives frames about a leap, a breath or a dive from an eye that stays; `flicker` counts with the animals moving. `census.parade` shows a whale or a dolphin whole under
water. The `kind` and `check` skills say how.

**Weak, and what was not done**:
- From before, every flat fish is a sliver and a dot at 60 px; a dolphin from before at 60 px is a dot with a fin.
- The manta from the side with its wings up: a triangle still.
- A band on a reef fish is a spindle; on the moorish idol and the bannerfish it should run on into the fins. The batfish is pale and soft at its edge.
- Harbor seal: fair. It has no fore flipper worth the name from the side, and no whiskers.
- The bodies of the dolphins are still bands of flat strokes along them; only the head, the tail stock and the depth were reworked. The humpback's body from the side was not touched.
- **The smooth patches a pod leaves** where its tails went down (`water` in `whales.js`, from step 15) add up: eight dolphins that dive in one place leave a grey blot some 4 m wide, and through the long lens it is the
  largest thing in the picture (sheet 1, the bottlenose). Found here, not mended.
- Under the water a dolphin's shape is a few dark blue-green dashes: it says that something is there, not what. A humpback's is a dark shape as long as the whale with a pale flipper: that reads.
- Through the long lens in dusk light (worlds 80, 11, 117) a dolphin's back is a small dark or peach thing: the pictures of sheet 1 are what a look gives there.
- Not measured: a frame with a splash in it, and one with a pod's shapes near by (the humpback's alone, above); the strokes a pod adds (a splash is at most 15 strokes for two seconds, a shape 4 to 7 for each animal within 330 m and 6 m of the surface). The flicker
  was taken on two views, at noon. The shape and the splash were not looked at by night or in a storm (the black light says their colours are the light's).

**To look for**: world 104 or 119 (humpbacks, bottlenose and spinner dolphins: click the name, wait for the breath; the dark shape before it; a leap and its splash), 60 (a gray whale, bottlenose), 80 (white-sided dolphins),
11 (porpoises), 117 (belugas), 48 (a sperm whale, common dolphins, a sunfish, a grouper, a loggerhead, mauve stingers), 14 (humphead wrasse, moorish idols, batfish, yellow tangs, butterflyfish, a manta, green turtles), 10 (blue
tangs, bannerfish), 40 (a giant sea bass), 89 (harbor seals), 5 (sea lions, sea nettles), 38 (moon jellies), 146 (a sunfish). Is a dolphin a dolphin now? Does the splash belong to the leap, or is it a puff? Is the
shape under the water worth the seconds before a breath? Do the reef fish hold together? Is the humpback's blow still a lamp?

## 30. The weakest trees and shrubs

By `/kind`. Broadleaf crowns near by that read as broccoli are the most seen fault of all, so they come first; then spruce, fir and the Japanese conifers by their own outline, with snow that lies along the boughs; birch, gewa, the mangrove apple; bamboo as a
grove; the leaf of a fan palm; cypress, juniper, mountain pine and sagebrush, all too dark or too smooth. And the shadow of a tree that lies over the legs of what stands in it.

Done when: at 15 m a crown shows leaves and gaps and no balls; four conifers are told apart at 60 m; the frame as the sweep says, in the mangrove (29) and on the palm shore (168).

### Built on 2026-12-17: `busy`

Run lean on the owner's word of that day: one line-up sheet before and after for each group, no picture of every kind.

- **Leafage** (`brush.js`: `leafage`, `leafy`, `uLeaf`). A fraction on a stroke's shape breaks its paint into flecks the size of a spray of leaves, from the noise the stroke reads already (no stroke
  more, no fetch more), dense in its middle and thin at its rim; where a fleck is under 5 to 12 pixels the mark is whole with a soft rim, so a far crown is a mass. A fleck has no relief.
  With it, **a stroke's across coordinate is straight where the stroke narrows** (it was bent in each triangle: bristles and rims in a herringbone), for every material.
- **Broadleaf crowns** (`trees.js`: `lump`, `touch`, `broad`): the block-in, the touches and the dark hearts are leafage, the touches in two tones of leaf; boughs bend, and a twig runs on from each
  into its mass (near by only). Birch, gewa and the mangrove apple are painted by the same hand and changed with them. Shrubs in leaf too (`shrubs.js`, flecks of .2 m).
- **Spruce, fir, Japanese cedar, hinoki** (`spire`, `SPIRE`): the outline is the boughs', the dark body narrower than they reach; a spruce's boughs sweep down and level out over curtains, a fir is narrow
  with level tiers, a cedar an egg of tufts on a bare trunk with a round top, a hinoki fans that hang at the tip under a nodding leader; a slim leader. Snow lies in a band across the boughs of a tier.
- **Bamboo**: culms a greyer green. **A shrub's dark heart** lighter (.72 of the light for .55) and round at its foot.
- `tools/sheet.js`: `world`, `plants`, `stand`, `still` (`tools/sheet.md`).

Measured, final code. The frame, Firefox on mains, `still=1`, `mp=2.07`, 2021x1025, old and new by turns: mangrove 29 **10.4 before, 10.8 after**; palm shore 168 **10.0 before, 10.2 to 10.3 after** (the
first build was 11.2 in the mangrove: the block-in 2.3 wide for 2 and two twigs to a bough; taken back to 2.05 and one). Flicker in the mangrove, 786 thousand pixels, moved / turned / still: over the woods
600 / 3449 / 170 before, 468 / 1946 / 97 after; a crown against the sky from 14 units up **607 / 1293 / 109 before, 1198 / 1486 / 147 after** (flecks have more edge: twice as many pixels change as the
eye moves, still at the level of a prairie). 300 seeds give the same world as before the step. Picture scan, taiga in snow 80 views, mangrove 48, reef 14 48: nothing below zero or over 4 (most 2.35).
Black light, taiga in snow: nothing shines (200 thousand tree strokes, none with colour). Not measured: the eye's loop, a click, the long lens, the far woods' tone (looked at once: bands of the
mangrove within 3%).

**Not done:** the leaf of a fan palm and a doum palm, cypress, the column juniper, the tree's shadow over legs (`castShade`: not looked into further than that animals are drawn after it). **Weak:** a
conifer's bough that points at the eye is a leaf-shaped mark; the cedar's tufts are plates; a mountain pine is still a dark lump with shoots; the limbs in an ash's crown are pale sabres; crowns at
60 m in a small window are soft puffs (whole marks), on the owner's screen flecks.

To look for: a crown from 15 m (leaves, gaps, no balls); a crown against the sky while the eye drifts (does it crawl?); spruce, fir, cedar and hinoki side by side; conifers in snow.

## 31. Meadows that close, and flowers that stand out

Grass far off is flecks on paint, and from a few metres the ground between the tufts is bare: a meadow should close, near and far. The colour of the ground under a field of flowers is so strong that the flowers drown in it. The dark patch
cut straight at the foot of a tuft. Then, by `/kind`, moss campion and saxifrage as tight domes, lavender, skunk cabbage, the florets of lupine and fireweed, and the heads of grass that glow in red light.

Done when: in prairie 8 and alpine 17 no bare ground shows between tufts at 10 m where the grass is dense; poppies stand out from their field; no more flicker than before, also through the lens, where step 17 nearly doubled it on the prairie.

### Built on 2026-12-17: `busy`

Run lean. Built, of the three parts, the meadow and the fields; the `/kind` list is left.

- **Turf** (`herbs.js`, `grass`, `TURF`). The soft dark patch at a tuft's foot and the three short blades between tufts are gone (two strokes fewer a tuft). In their place two upright marks of leafage (step 30) that
  face the eye, one at the foot and a smaller one toward the next tuft, as broad as the step between tufts (1.4 to 2 m), as high as the grass is thick, in two tones of the meadow there. Near by they are
  flecks the size of a blade; from some ten metres whole and soft, mark behind mark. First tried as bands along the ground: one seen end-on is a sliver, and through the lens the flicker doubled.
- **Fields** (`paint.js`, `FIELDS`). On land the ground takes a tenth of its flowers' colour (three tenths before) and a fifth under cushions (six tenths). Under water nothing changed (step 32).

Measured, prairie 8, in the pane at 1024x768, before and after by the same steps (the world's own rain; moved / turned / still, `S.still`): as the world opens 1968-2269 / 4580-4683 / 504-693 before,
1481-1516 / 3542-3554 / 287-304 after; through a lens of 8 from there 5708 / 1369 / 345 before, 5627 / 1281 / 332 after; from 1.7 m over the ground 26013 / 6215 / 423 before, 36310 / 4280 / 116 after
(moved: the flecks of the near turf sliding by). Ground covered by low growth, at least (pixels that differ by more than 4 levels with the herbs hidden; turf in the ground's own colour is not counted):
prairie 8 short grass .49 at 4-6 m, .59 at 6-8, .81 at 8-12, .89 at 12-20; tall grass .93 / 1 / .90; alpine 17 (in a red light) .58 / .59 / .62 / .67. Scan of prairie 8, 48 views: nothing below 0, none over 4 (3.1 the
most); black light, 32 views: 0. 300 seeds give the same worlds. Firefox, `still=1&same=1&mp=2.07`, on mains, one run each: prairie 8 8.4 ms before and 8.5 after, palm shore 168 10.2 and 10.3.

Weak: nearer than 4 m the ground between tufts is bare paint still, and a turf mark there is a soft block (it fades before the lens); under trees the turf is lighter than the shaded ground; on a
beach the first tufts are green lumps on sand. The alpine figure is low for what the eye sees there.

Left: moss campion and saxifrage as tight domes, lavender's foot, skunk cabbage's hood, the florets of lupine and fireweed. The heads of grass in a red light: looked for in alpine 17 under the
`ember` light toward the sun and not seen to glow; what would do it is `thru` in `brush.js`, which counts the light's tint a second time on a mark that lets light through (heads: .5). There the
heather's sprays are what glows pink.

2026-12-17, looked into (approved as a mend; not built, the cause is another): in that view (heather and red fescue from 4 m toward the `ember` sun) the tint in `thru` set to 1 changes no pixel by more than 5 levels of 255
(1 853 of 1.2 million by 4 or more); `thru` taken away altogether leaves the sprays as pink (their red 12 levels lower on the average; 50 at the most anywhere in the picture). The tint is near 1 in every look by day and is there for the night
(.4, .6, 1.1: it keeps leaves against the moon from glowing warm), so it stays. The sprays are pink because the stroke's own lit colour is: heather (.52, .2, .46) in a red sun (1.5, .6, .2) gives (.57, .10, .21), and a low
mark is lit alike from every side, so against the sun it shows its lit side where a real one shows its shade.

To look for: a meadow from the eye's own height in prairie 8 and alpine 17; poppies in 124 (temperate, spring) against green; a field of flowers from far off; flicker while the eye pans over grass.

## 32. The weakest corals, and who covers the sea floor

By `/kind`. Table coral (a lily pad from above), carnation coral (balls on sticks), lobe coral, the puffball sponge, the net of the sea fans, the crusts. Sea grass as a meadow that closes. Fewer of the anemones and carnation corals that take up half of all plants, so that the large
corals and the kelp get their place; this changes what a seed gives. The yellow ground of the deep. Bring the dearest place on the reef (14) back under its share: step 23 went over it by half a millisecond there.

Done when: each kind is told from the others without its name, from the side and from above; the reef's dearest place costs no more than 7.4 ms (7.9 now).

2026-12-17, the lean form, built while the owner was away. Status `busy`: two of the six kinds are reworked, the others are left.

- **Fewer anemones and carnation corals** (`cover:.3` in `nature.js`, for the carnation coral, the giant green anemone and the magnificent sea anemone, the three small kinds that stand everywhere, `solo:0`): three tenths of what there were.
  Reef 14: 6114 carnation corals of 12531 plants before, 2011 of 8428 now; kelp 5: 7484 green anemones of 15008, now 2429 of 9953. The other kinds keep their numbers and places. **This changes every reef and kelp world**
  (36 of the first 300 seeds: 5, 10, 14, 38, 40, 41, 45, 51, 58, 75, 83, 89, 103, 139, 141, 142, 151, 152, 169, 186, 187, 190, 197, 205, 209, 212, 222, 238, 241, 245, 252, 256, 275, 278, 280, 291); the deep and all land are as they were. The pictures of 38 in `README.md` may need a look.
- **The ground of the deep**: under water a field tints its ground as on land since step 31 (`FIELDS` in `paint.js`: cushions .22, the rest .1; .6 and .3 before). Sea grass keeps .55.
- **Sea grass** stands in turf as the grass on land (`seagrass` in `seabed.js`): two soft upright marks of leafage per tuft, in the grass's colour mixed toward the sand; the dark lying patch at half the tufts is gone.
- **Table coral** (`plates`): the plate's face is one mat with a loose rim and two rings of small flat scales, paler outward; the 13 petals that met in a dark hole are gone. **Carnation coral** (`posy`): a thick trunk and limbs, on each a bunch
  that stands and one that lies (so it has breadth from above), closing into one lobed crown; 56 strokes where there were 88.
- `tools/bench.html` takes `&at=330`: the eye is moved that many seconds along its loop and held there.

Measured. Step 23 took its three places by hand; its dearest was found again in the pane as the dearest of twelve places along the loop of reef 14 (330 s along: 8.5 ms in the pane against 4.0 to 7.2 elsewhere), and measured in Firefox with
`still=1&at=330&mp=2.07`, one world to a window, on mains, before and after: **reef 14 at its dearest place 6.4 and 5.9 ms** (the goal: 7.4), where it begins 5.5 and 4.8, kelp 5 where it begins 6.6 and 5.2. One run each.
The same seed gives the same world twice (300 seeds). Picture scan, 80 views: at most 0.82 (reef 14) and 0.46 (kelp 5), nothing below zero; under the black light nothing shines in either. Flicker in a view of sea grass on reef 14 (of 0.79 million pixels,
moved 4 mm / 2 mm / still), before and after the turf: near 7026 / 1845 / 53 and 7116 / 1839 / 55, from 16 m 1609 / 319 / 13 and 1540 / 294 / 13. `node --check` on every file. Not measured: the eye and its looks (nothing of them was touched), the kelp at another place than its beginning.

Weak. Sea grass closes only from some way off: near by there are too few tufts for any mark to close it (how many are planted is `flora.js`). A carnation coral's bunches are smooth caps with pale beads. The table coral's stalk is as heavy as it was.
Seen from 4 m straight above, a coral shows what is under it (the struts through the plate, the far side of a brain coral): strokes near the eye are let go; from 9 m they are whole. Left untouched: lobe coral, the puffball sponge, the net of the sea fans, the crusts.

To look for: whether a reef and a kelp forest are the better for having fewer of the small kinds, or now too bare (`cover` in `nature.js`, a commit of its own); the sea grass from afar and near; the floor of the deep without its yellow; the two corals.

## 33. The weakest skies

Under water a grey day, a low sun and a night each as a picture of their own. Mist that reads as mist in every world that has it (12 hardly does). A snow sky in one even grey, and flakes that show on snow. The band of light under the stars. Lit land before a storm, also over a
wood. The sun's path on the water, and cloud shadows that agree with a bank of cloud.

Done when: the owner names each sky from its picture alone, on land and under water; the measures of step 20 hold.

## 34. Who is about at night, and in bad weather

A night has the day's animals: vultures circle on warm air that is not there. Who sleeps is away or lies down, waders roost, and the kinds of the night come by `/kind`: an owl, a nightjar, bats; on a reef at night soldierfish out and parrotfish asleep. No bird soars under a closed sky or
before a storm. What it takes is in "Later, perhaps".

Done when: over 300 seeds no kind is about at an hour or in a weather in which it would not be; a night still has at least one group of animals in view at the beginning.

## 35. Animals that do what they really do

Moose and giraffes reach up into shrubs and trees instead of grazing; the Arctic fox hunts and does not graze; herds lift their heads or move off when a hunter comes near; geese and swans graze on land; birds come down from the air now and then, and go up; blacksmiths hang in clouds in the
kelp; a flamingo rests on one leg. And two faults in what lives where: lakes that would be ice in winter lie open, and the coral island mixes birds of the Caribbean and the Pacific.

Done when: each of these is seen in a named world, and no herd is put on top of another of its kind; the hunters keep the distances of step 10.

## Out into the world

Asked for by the owner on 2026-12-15: to draw some public attention to the project, as open source. The link preview, the pictures in `README.md`, the licence (GPL-3.0) and the repository's description and
topics are there since that day. What follows is left. Posting is the owner's own, at their word that the project is ready; the sweep does not have to be finished for it, save where a step says so.
Drafts of the posts and a list of worlds to link to are in `POSTS.md` on the owner's computer, which git leaves out.

## 37. It runs on a real phone

Many who follow a link hold a phone. On 2026-12-15 only a window of a phone's size was tried, on the laptop's own graphics card: the page fits, and that says nothing of the speed, the heat or the touch. The owner opens the site on a real
one; what is wrong there is mended. If a phone cannot carry it, it gets fewer strokes, or the page says kindly that it is at its best on a computer.

Done when: on the owner's phone worlds 21, 38 and 29 paint themselves on and drift without a jolt for two minutes, the buttons and the lists can be used by finger, and a phone without WebGL 2 gets words it can understand
(now it is told to start a web server).

## 38. Clips

Four to six, silent, of 15 to 30 seconds: that the picture moves and does not flicker shows in no still. One each of a land in strong colour (21), snow (26), the reef (38), a herd through the long lens, and dolphins or a night. Recorded from the page
itself at the screen's size and a steady 30 frames a second, with nothing on the picture, and begun once the world is painted, or with the painting itself as the beginning. They stay out of the repository, or it grows with every one.

Done when: the owner finds each good enough to post; none drops a frame; each is small enough for the places of step 41.

## 39. A newcomer begins in a chosen world

Who opens the site for the first time gets any world there is, the plainest too. Let the first visit begin in one of some ten that the owner picked; the button, N and every later visit go as they do now, and a link with a number goes before
all. A change to `world.js` gives these numbers other worlds: the list is then looked through again, and so are the pictures in `README.md`, each of which is a link to its world.

Done when: a browser that has never seen the page begins in a world of the list, ten times out of ten; a link and a second visit do as before.

## 40. The picture on GitHub

The owner's, by hand, for GitHub has no other way: Settings, General, Social preview, `pictures/preview.jpg`. A link to the repository shows it from then on; a link to the site has its own already.

Done when: a link to the repository and one to the site both show the picture, in a message to oneself.

## 41. The first posts

The owner's. In this order, some days apart and each with another world: r/generative, r/threejs and the forum of three.js, Mastodon and Bluesky; what comes back is mended first, then Show HN on Hacker News, where the text has to be the owner's
own (generated text is not allowed there) and someone has to be there to answer that day. Later itch.io, a long quiet video, and a few letters about curious things on the web. Read the rules of each place on the day, and say that it was made with Claude.

Done when: the posts of the first round and the one on Hacker News are out, and what people reported is on this roadmap or mended.

## 42. Nature lovers

The owner's. People who know birds, plants and the sea, and teachers: the real species are what sets this apart, and they will see each fault in them. So it waits for step 34, or every night world has the day's animals about. Ask them for corrections.

Done when: it is shown in two such places, and the corrections are in `nature.js` or on this roadmap.

## 43. Something to come back for

The owner's, with help where wanted: one world a week, with its number, a clip and one of its species; an invitation to send in the number of the best world one has found; and an article on how to paint a moving world without flicker, which may go further than the
project itself.

Done when: the article is out, and the weekly world has run for a month, or is struck out here because it was no pleasure.

## Scenes

Asked for by the owner on 2026-12-16: the worlds are beautiful, but not much happens in them. A scene is a place in a world where something happens, over and over, for as long as one
watches. The owner lifted the calmness rules for them. Read as: the animals may run, crowd, splash and be caught; the eye stays within its own limits, and nothing flickers or pops (mine, not
the owner's words). True size, true pace, real kinds and "a world that could be" hold as everywhere. A scene belongs to a world by its seed (`W.scene` in `world.js`), keeps the eye's loop close
round it, and says each frame where it happens now, for the closer look (`herds` in `fauna.js`).

## 44. The river crossing

Built on 2026-12-16; status `look`: the owner has not seen it in motion yet. Blue wildebeest (280 to 340) and plains zebras (16 to 30) cross a river of the savanna in the dry season, and four to six
Nile crocodiles hunt them (`crossing.js`, `crocs.js`; `ford` and `wornAt` in `world.js`). About three savannas in ten hold it (`SCENES`): of the first 700 seeds 42, 73 (at night), 91, 113, 138, 217, 249,
309, 424, 436, 448, 549 and 644; no other seed changed. `?scene=crossing` gives it to every world of a visit.

What it does: the column comes at a walk (1.55 m/s) on a worn trail, gathers on a bank trodden bare, and goes when four in ten of the herd stand there and a while has passed: the one nearest the water
first, the others as the wave reaches them (5.5 m/s). They gallop down (9.5 m/s; `step` in `beasts.js` goes from the walk's order of feet through a trot to a gallop, and `travel` steers one to a place at a pace),
splash through the shallows, swim (1.9 m/s, carried down a little by the river, head up, the body cut by the water in the layer of the swimming birds), come out at a run and walk on; whoever has gone the whole
way comes again from where the column comes from, softly at both ends. A crocodile lies in wait at its place, closes in under water (2.5 m/s) and lunges (7.5 m/s); one time in three that its jaws reach an animal it
holds it, and drags it under. Dust behind the gallop, thrown-up water, foam, a pale line where a body lies in the water: all from the world's light.

Measured, world 113 unless said. A run about every two minutes, lasting one; over 20 minutes 5 to 9 runs, 33 to 46 lunges, 3 to 10 animals taken. A planted hoof moved 0 in 2.3 million foot-frames, the gallop and
the swim among them; the greatest pace 10.0 m/s, the greatest gain of pace 6.5 m/s2 (out of the water). The eye's loop alone: 0.42 units/s, 0.04 units/s2, pan 0.69 deg/s, tilt 0.21, never under 6.4 over the
ground. With its closer looks, the animals moving, 20 minutes: pan 1.7 deg/s, tilt 1.3, turn times the lens 4.1, change of the pan 0.34 deg/s2, the lens 0.15 a second; 9 looks, 5 at the herd where it happens, 2 at a
crocodile lying in wait, 2 at a marabou. (Before the place it follows was held to half a metre a second: pan 4.3.) The picture scan in 30 views during a run: nothing below zero, nothing over 3.70; in a black light
nothing shines, with dust, spray, foam and a strike in the picture. A click on each name: wildebeest, zebra and crocodile at 60 px or more for 11 to 14 s, the eye within the limits of a steered one (7.3 units/s,
2.2 units/s2, turn 6.8 deg/s); the zebra took 93 s to stand at 60 px. In Firefox at the pixels of a 1920x1080 screen, back to back, in one sitting: the crossing 8.7 ms a frame, the savanna delta (30) 7.1, the
mangrove (29) 10.4. `makeWorld` 96 to 101 ms.

Weak, to say so: a crocodile is only ever in the water (none lies on a bank), and lives only at a crossing; its head is small in the picture when it strikes, and the jaws read only near by. Swimmers seen
from near are rough: a back, a neck, the horns. The herd wades in files that bunch nose to tail. The eye catches a strike only when it happens near where it already looks. No calves, no animal that
turns back at the edge, none that drowns or is trampled, and the far bank is no steeper than the near one. Zebras are painted like the wildebeest in the water, save their stripes.

The wildebeest, built anew the same day: the owner saw the crossing and said they look like horses. They did: a level back, a horse's head held out, horns that showed from the front only, a horse's tail.
Now (`gnu` in `beasts.js`, `gnuCoat`): withers high over a low rump (croup .8, hump .2), a light haunch under a heavy shoulder, a long dark face carried low with a blunt muzzle, horns that go out and down from
the boss and hook up and in (they show from the side), a lank black mane along the neck and over the withers, the pale beard of the white-bearded ones of East Africa under the throat, dark stripes down neck
and shoulder (from 40 px of body), a thin tail with a long switch that streams out at a gallop. One that swims holds its head clear and its face down, the rump awash; no stripe stands out of the water (the
zebra's neither). Fewer of those that wait graze on the bare bank (2 in 10, was 5). Looked at beside zebra, buffalo and eland: side, front, behind and above, at 7, 45 and 130 units, standing, grazing, walking,
at a gallop and swimming. Measured: a planted hoof moved 0 at a walk and at a gallop; the scan with the herd large in 8 views, picture and mirror: nothing below zero, nothing over 1.70; in a black light
nothing; in Firefox the crossing 8.0 ms a frame, the savanna delta 7.7; no seed changed. Weak: the stripes and the beard show near by only; cow, bull and calf differ in the horns' span alone; the face is
one dark stroke with no brow.

The swim, mended the same day, from the owner's recording: swimmers stood still in knots in mid-river and the river carried the knots off; others stood waiting in the shallows. An animal held back
behind another came to a stop, and so did every one behind that; stopped, the current took it out of its lane (20 m and more), and the knot came loose only one animal at a time. Now none stands and
waits in the water: it swims on at seven tenths of its pace at the least, and makes for the open water beside the one in its way (on land it still holds back). In worlds 113, 309 and 549 (rivers 33, 33 and
48 m wide), 4 to 22 minutes each: no swimmer under 0.6 m/s at any moment (it was 102 of 175 at once in 309), the longest in the water 22, 22 and 32 s (some were still there after 50), none further
than 10 m from the middle of the way. The crocodiles had lived on the stalled ones: at first 1 lunge in 25 held. A lunge now aims at where the animal will be, and is decided the moment the jaws are
at it: in 20 minutes on 113, 7 runs, 28 lunges, 5 taken. The eye, the hooves and the speed were not measured again: `travel` and `step` are as they were.

Built anew on 2026-12-17, one good try: the owner watched the first many times and doubted that a scene of action works in this style (splashes and fast strikes), found the herds small, the
world too big for it, the crocodiles planks and the zebras bad; "if it doesn't work we should drop the idea of action scenes". From two films of real crossings: brown opaque water, earth bluffs
cut by gullies, a packed carpet of backs, seen from the bank. Now:
- **A world of its own** (`W.gorge`, the river of a crossing in `land`; `ford` no longer searches): a river 26 to 32 m wide in a cut 5 to 6.4 m under the plain, steep bluffs over a narrow strand,
  a gully 20 m long where the herd comes down and one of 13 m, 7 to 11 m down the river, where it climbs out; stones at the foot of the bluffs. 3.5% of world 113's land is steeper than 20 degrees: the bluffs.
- **Brown, running water** (`W.silt`, `uSilt`, `uFlow` in the shaders): the colour of the bank's earth in this light at any depth, mirroring a quarter as much; the flecks lie along the flow and go with it at 1.5 to 2.1 m/s.
- **A horde**: 1100 to 1300 wildebeest (`HORDE`) and 30 to 54 zebras. They mass on the bluff; when 27% of the herd stands there one goes, and the rest leave nearest first, twelve a second (`POUR`),
  so a pour lasts a minute or more; about one in eight stays for the next. The column marches at 2.1 m/s. One that stands under 2% of the picture high is three or four strokes (`mote` in `fauna.js`) and is
  moved without its feet (`go` in `crossing.js`); the whole animal is painted over it before it goes.
- **The eye** near and low: a loop of 27 to 36 round the ford, 4 to 10 over the ground, looking at the ford; while the herd pours it looks closer at nothing else.
- **Spray** as short narrow strokes, with the river's earth in them, in place of soft blobs. **The crocodile**: its back as wide as it is when seen from above, a tail that sweeps twice as wide with the hind body going with it; 3 to 5 of them.
- **The zebra** (`zebraCoat` in `beasts.js`): stripes that go round the body from the spine to the belly on both flanks, bands over the haunch, bars down the legs, a striped upright mane, a dark muzzle.

Measured, world 113: the same seed the same world (14 seeds, four of them crossings); `makeWorld` 100 ms. A pour: 160 to 190 swimming at once for some 170 s at nine a second (not measured again at twelve),
then the bluff fills. The eye over 600 s with its closer looks: pan 1.5 deg/s, tilt 0.6, turn times the lens 2.7, change of the pan 0.8, the lens 0.1. In a black light, during a pour with dust and spray:
nothing (six views from the loop). In Firefox at `mp=2.07`, 40 s after the opening, in one sitting: the crossing 13.4 and 16.4 ms a frame, the savanna delta (30) 10.2. In the pane the herd's paint went from 23 ms a frame to 4.9 with the far form, its moving from 4.9 to 2.7.

Weak, to say so: between two pours the river is empty for a minute or two. The crocodile is still slight in the picture and its strike short. The far form has no horns and its legs are two touches; a zebra
far off is a pale grey shape. The stones on the strand are dark and round. The far gully was not looked at from near; nothing was looked at at night, nor in a second seed; no flicker count and no picture scan
were made. The bench's longest frames (83 and 141 ms in the two runs; 58 in world 30) were not looked into. Swimming zebras were not seen with the new coat.

Long legs, mended the same day (the owner's picture): those that galloped down the gully rode up to 0.9 of their height over their lowest foot, 0.3 to 0.4 over the ground under them. The body followed the height of its
feet with a third of a second's lag (`step` in `beasts.js`), and at 9 m/s down 20 degrees the ground falls 3 m in a second. Now it follows sooner the faster it runs (from 2 m/s; at a walk as it was): of those crossing,
0.9% stand more than 0.3 over their lowest foot (was 18%), none more than 0.6 (was 4%); what is left is the fore foot reaching down the slope. Other kinds that run were not looked at again.

Done when: the owner has watched a whole crossing, in Firefox, and finds it good. If not: scenes of action are dropped (the owner, 2026-12-17).

## 45. Salmon up a waterfall, and the bears that fish

The owner's second scene (2026-12-16). Not begun. It needs what the crossing did not: water at two heights with a fall between them (one water level holds everywhere now: `uSea`, the mirror), a region
where it happens (the coast of Alaska or Kamchatka: brown bear, sockeye salmon, gulls, bald eagle), fish that leap clear of the water, and bears that stand in the fall, wait and catch.

Done when: it is seen in a named world, at 30 frames a second within the budget, and the owner finds it good.

## Spectacles

Put on the roadmap by the owner on 2026-12-17, after the crossing was rebuilt: "much better now", but they are not convinced that more scenes of that kind should follow, and asked which spectacles
of nature suit this style better. What the crossing taught: the brush is good at many small things that move as one shape, and at light, dust and water as masses; it is poor at one animal doing one
fast thing (a strike, a splash). So in each of these the shape of the crowd is the picture, and nothing hangs on a split second. The monarchs are the owner's idea, the other five were offered and taken.
The order is the one they were offered in, the surest fit first; the owner picks.

**Each gets a world of its own** (the owner, 2026-12-17: "Don't paint these in existing worlds, each spectacle gets it's own dedicated world"): land, light, hour and season made for it, as the
crossing's river is (`W.gorge` in `world.js`), and the eye's loop laid where it is seen best. None is added to the worlds there are, and a seed that gives another world keeps giving it; how a world
with a spectacle is reached (a share of the seeds, by name as `?scene=crossing`) is settled with the first that is built. True size, true pace, real kinds and "a world that could be" hold as everywhere;
nothing flickers or pops. One of a crowd that stands small is a stroke or two (`mote` in `fauna.js` is the crossing's).

Each is done when: it is seen in its own world, at 30 frames a second within the budget, with the measures of `/check` that fit it, and the owner has watched it in Firefox and finds it good.

## 46. A murmuration of starlings at dusk

Common starlings (*Sturnus vulgaris*; in `nature.js` already) come in to roost on a winter evening: tens of thousands, a stroke each, that fold, stretch and pour as one dark cloth against the sky,
and at last fall into the reed bed. Now and then a peregrine goes at it and the cloud flinches away from it: the falcon need not be seen well. The world: a wide reed marsh or a shallow lake with reeds
(Somerset, Jutland, the Camargue), a low sun gone or going, the sky the larger part of the picture. Its own: how many a frame can hold (a flock is 30 to 70 birds now), and a way of moving them as a
cloud, not bird by bird.

## 47. Monarchs on their wintering firs

Monarch butterflies (*Danaus plexippus*) in the oyamel fir woods (*Abies religiosa*) of the mountains of Michoacan, in winter: boughs and trunks hung with them, orange and closed grey-brown, and when
the sun reaches a tree thousands lift off and drift in the light between the trunks, then settle again. Slow: the calmest of the six. The world: a steep fir wood at 3,000 m, seen from inside, shafts
of sun. Its own: the first insect and the first wood the eye is in rather than over; butterflies that hang as a mass and fly as single ones; new kinds (the monarch, the fir, the milkweed is not there in winter).

## 48. Flamingos on a soda lake

Lesser flamingos (*Phoeniconaias minor*; in `nature.js` already, standing and flying) on a soda lake of the Rift Valley (Bogoria, Nakuru, Natron): a pink band of hundreds of thousands along the
shore of still, pale water, feeding in step, and a sheet of them that runs over the water and takes off. The world: a flat lake under bare hills, steam from hot springs, the birds mirrored. Its own:
the band far off as a mass of colour that becomes birds as the eye comes near; the run before the take-off.

## 49. Snow geese lifting off a marsh

Snow geese (*Anser caerulescens*; in `nature.js` already) on migration, resting on a marsh or on stubble (the Platte, the Skagit, Bosque del Apache): a white field of them on the ground and the
water, and then all of it rising at once, white against a dark sky, wheeling and coming down again. The world: flat wet land, a storm sky or a low red sun. Its own: the same as the flamingos'
take-off, louder; a share of blue geese among the white.

## 50. Bats leaving a cave at dusk

Mexican free-tailed bats (*Tadarida brasiliensis*) pour out of a cave at sunset (Bracken Cave, Carlsbad): a ribbon of millions that winds away over the land to the horizon for half an hour, with a
hawk or two waiting at the mouth. The world: dry hill country with a cave mouth in a hollow, the last light. Its own: the first bat, a cave mouth (the ground has one height: the mouth is painted, not
dug), and a ribbon that keeps its shape while every animal in it moves on.

## 51. Fireflies in a forest at night

Fireflies that flash together: *Photinus carolinus* in the Great Smoky Mountains in early summer (or *Pteroptyx* in the mangroves of Southeast Asia, a tree full of them flashing as one). Dark woods,
and waves of small lights that run through them, stop, and begin again. The world: a broadleaf wood by night, no moon or a thin one. Its own: a light that an animal makes is the one colour that is not
the world's light (the rule in `CLAUDE.md` and the black light of `/check` must make room for it, by name); a flash comes on and goes softly, or it is a flicker; the wood must read in the dark.

## Weakest, to rework

What each step named as its weakest, in one place, so that a rework can be picked from it: "rework the dolphins" is a `/kind` job.
The owner's own word counts for more: what they call bad goes in as a row, and a row goes out once they find its kind good.
Begun on 2026-12-15; the sections of the steps say more on each.

| What | What is wrong | Step | File |
| --- | --- | --- | --- |
| Hares (mountain, European, jackrabbit, Arctic) | Reworked in step 27 (a crouch, a hop, ears, they sit up): from before, ears over a muddle; fore legs thin; mountain and European hare alike in summer | 5, 27 | `beasts.js` |
| Macaques, olive baboon | Reworked in step 27 (long arms, a bare face, they sit; the baboon's muzzle, mane and tail): a macaque walking, seen from before, is a brim of fur over a patch of face; legs are plain sticks | 5, 27 | `beasts.js` |
| Lynx, bobcat | Reworked in step 27 (a cat's head, tufts, a ruff, long legs, a bobbed tail, flecks): the two differ by leg bars and tufts only; hind legs are columns | 5, 27 | `beasts.js` |
| Cheetah, tiger | Reworked in step 27 (a cat's head; the cheetah a build of its own, round spots, the tear line): the tiger from before has a black spike on its head; the cheetah's spots are painted where they are too small to see | 5, 27 | `beasts.js` |
| Raccoon dog | Reworked in step 27 (short dark legs, a long coat, a mask, a hanging bushy tail): may be taken for a raccoon; its height (0.34 m) was not looked up again | 5, 27 | `beasts.js` |
| Marmot | Reworked in step 27 (low and stout at 0.2 m, a dark crown, sits bolt upright): sitting up it is a thin column, its paws hardly show; a lump from before when small; no burrow | 5, 27 | `beasts.js` |
| Muskox | Reworked in step 27 (a skirt of hair, a saddle, horns down the cheeks and up): the skirt is as even as a comb; the hump does not stand out | 5, 27 | `beasts.js` |
| Secretarybird | Reworked in step 28 (an eagle's head, a hooked bill, a crest of quills, black thighs, long tail feathers): from before a thin grey column under a crest | 6, 28 | `waders.js` |
| Roadrunner | Reworked in step 28 (a level body on running legs, a shaggy crest, a long cocked tail, streaks): from before at 60 px a small streaked lump | 6, 28 | `waders.js` |
| Golden plover, dunlin | Reworked in step 28 (the plover's short bill, spangled back and black face; the dunlin's drooping bill and black belly): at 60 px the plover is a small upright wader; from before both are lumps | 6, 28 | `waders.js` |
| Curlew, common crane, ostrich | Reworked in step 28 (the curlew's neck forward and its long curved bill; the crane's white stripe, red crown and bustle; the ostrich heavier, the hen grey-brown): from before the curlew's bill is gone | 6, 28 | `waders.js` |
| Female ducks | Reworked in step 28 (a plumage of her own for nine hens): eider and king eider hens are alike; at 60 px most are brown ducks told by size | 11, 28 | `swimmers.js` |
| Whistling duck, Egyptian goose | Reworked in step 28 (a frame and marks of its own for each): the whistling duck's neck is pale and looks thin | 11, 28 | `swimmers.js` |
| Ducks tipping up | Reworked in step 28: a wedge, broad at the water line, at both sizes. The owner has not looked yet | 11, 28 | `swimmers.js` |
| Birds on the water, from the front | Reworked in step 28 (one back, a head and a bill across; the wake's arms broader from low): the wake is faint on pale water | 11, 28 | `swimmers.js` |
| Manta | Step 29 gave the lifted wing's pale underside its own light: from the side, wings up, still a triangle like a shark's fin | 14, 29 | `gliders.js` |
| Turtles | Reworked in step 29 (a paddle on an arm, an edge to the dome, a darker crown over a pale throat): a modest gain; at 60 px the head is small and plain | 14, 29 | `gliders.js` |
| Jellyfish | Reworked in step 29 (threads that hang with a slow wave down them, the moon jelly's arms four pale ribbons): reads to the builder; for the owner's eye | 14, 29 | `gliders.js` |
| Humphead wrasse | Reworked in step 29 (a forehead that rises from thick lips to a hump over the eye): at 60 px a blue-green fish with a bump; head-on an almond; from above not looked at | 13, 29 | `fishes.js` |
| Giant sea bass, grouper | Reworked in step 29 (a heavy lower jaw, a lip, the gill cover's edge, a spiny fin before the soft one): the two differ by colour, spots and back only; head-on an oval | 13, 29 | `fishes.js` |
| Seals, sea lion | Reworked in step 29 (the head runs into the body; a short muzzle with a nose, a long pointed one): the bodies are still plain; no fore flipper to speak of from the side, no whiskers | 13, 29 | `fishes.js` |
| Sunfish | Reworked in step 29 (one round mass, back and belly along its edge): smooth; for the owner's eye | 13, 29 | `fishes.js` |
| Round reef fish, moorish idol, batfish | Reworked in step 29 (a disc with its fins as a membrane against it): a band is a spindle that ends inside the body and does not run on into the fins (idol, bannerfish); the batfish is pale and soft at its edge; from before every flat fish is a sliver, a dot at 60 px | 13, 29 | `fishes.js` |
| Soaring birds, near by | Reworked in step 28 (long feathers as broad strokes that overlap: one back edge): the edge is stepped where the strokes end square | 12, 28 | `fliers.js` |
| Small birds in a cloud (starling, quelea, blackbird, bunting) | Reworked in step 28 (a wing, a tail and a bill of its own for each): the arm of the wing is two or three square blocks; from 60 m through the eye's own lens a starling is a fleck of 8 px and a swallow is not seen | 12, 28 | `fliers.js` |
| Gulls; crows, rook, chough | Reworked in step 28 (a gull's narrow pointed wing against a crow's broad fingered one, tails and bills of their own): crows differ mildly from one another, gulls mostly by colour and size | 12, 28 | `fliers.js` |
| Dolphins, near by | Reworked in step 29 (a forehead and a beak of its kind, a deeper body, a splash): the body is still bands of flat strokes along it; from before at 60 px a dot with a fin; in dusk light through the long lens a small dark thing | 15, 29 | `whales.js` |
| A pod's foam and smooth patches | Mended 2026-12-17, to look at: the blot some 4 m wide where a pod goes down was the foam of its splashes, one on the other (a dolphin under 4 m leaves no smooth patch). A pod's foam and its patches no longer add up (`share` in `whales.js`): where they lie in one place they are as strong as one animal's. Seen only staged (eight splashes set in one place, world 84, `mend1-staged-before.jpg` and `-after.jpg` in `%TEMP%\\painted-world-shots`): a pod that leaps together of itself was not caught. The crowns of spray still add up for the half second they stand. The Firefox figure is owed (a few hundred sums a frame) | 29 (15) | `whales.js` (`share`, `water`, `splash`) |
| Humpback | Step 29 gave it ragged flukes and a blow of thin streaks; its body from the side is a dark lump still (not touched) | 15, 29 | `whales.js` |
| Sperm whale, head-on | Step 29 gave the box a flat face, a crown and an underside: head-on a barrel with a flat top | 15, 29 | `whales.js` |
| Broadleaf crowns, near by | Reworked in step 30 (leaves and gaps, for the owner to judge). Against the sky from close by, more of the picture changes as the eye moves than before; a limb in an ash's crown is a pale sabre | 30 | `trees.js`, `brush.js` (`leafy`) |
| Spruce, fir, Japanese conifers | Told apart since step 30, but a bough that points at the eye is still a leaf-shaped mark on the dark body, and a Japanese cedar's tufts are coarse plates | 30 | `trees.js` (`spire`) |
| Birch, gewa in the dry season, mangrove apple | In flecks of leaf since step 30 (a birch hangs in sprays, the mangrove apple is no smooth disc); looked at on one sheet only, for the owner to judge | 30 | `trees.js` |
| Bamboo | A thin clump more than a grove (the culms are a greyer green since step 30) | 22 | `shrubs.js` |
| Fan palm, doum palm | A leaf is five fingers near by | 22 | `shrubs.js` |
| Cypress | Smooth | 22 | `shrubs.js` |
| Juniper, mountain pine | Dark lumps | 22 | `shrubs.js` |
| Sagebrush, dome shrubs | The heart is lighter and round at the foot since step 30; near by a sagebrush is still a few grey chips | 30 | `shrubs.js` |
| Moss campion, purple saxifrage | A loose patch of pink, no tight dome; the stone under it is a grey disc | 17 | `herbs.js` |
| Lavender | Its foot is a row of grey lumps, like stones | 17 | `herbs.js` |
| Skunk cabbage (mizubasho) | The white hood is cut in corners | 17 | `herbs.js` |
| Grass, near and far | Step 31 gave each tuft two low marks of leafage (turf): the meadow closes from some 6 m. Nearer than 4 m the ground between is still bare paint and the marks are soft blocks; in the shade of a wood the turf is as light as in the sun | 17, 31 | `herbs.js` |
| Lupine, fireweed | Florets are round dots | 17 | `herbs.js` |
| Heads of grass and heather's sprays in a red light, seen against the sun | Glow orange or pink: not the light's tint in `thru` (measured 2026-12-17: 5 levels of 255 at the most), but the stroke's lit colour, the same from every side, so the eye sees a lit side where there is shade | 17 | `herbs.js`, `brush.js` |
| Fields of flowers | Since step 31 the ground keeps its green (a tenth of the flowers' colour, a fifth under cushions): to look at is whether a field still reads as a field from far off, past where its flowers are painted | 17, 31 | `paint.js` (`FIELDS`) |
| Lobe coral, near by | Flat facets with hard edges more than round lobes | 23 | `seabed.js` |
| Carnation coral | Reworked in step 32: a lobed crown on thick limbs. Its bunches are smooth caps with pale beads, more a toadstool than a bush of spiky polyps | 23, 32 | `seabed.js` |
| Table coral | Reworked in step 32: the plate has grain and small scales. The stalk is still heavy, and the scales are few and broad near by | 23, 32 | `seabed.js` |
| Orange puffball sponge | A ball of crossed strokes with a few pale dots | 23 | `seabed.js` |
| Sea fans, near by | The net between the branches is a few smooth see-through discs, no mesh | 23 | `seabed.js` |
| Sea grass | Since step 32 it stands in soft turf and closes from some way off; near by still separate shoots with sand between them (too few tufts are planted for a mark to close it); bright green in green water | 23, 32 | `seabed.js` |
| Coralline crust, strawberry anemones | Scattered pink patches and dots, not a skin over the rock | 23 | `seabed.js` |
| Yellow fields in the deep | The ground under the cluster anemones is painted bright yellow far past them | 23 | `paint.js` (`FIELDS`) |
| A grey sky and a low sun, under water | Differ little from a fair day there: a little duller, a little warmer | 20 | `paint.js` (`seaSky`) |
| A night under water | A dim blue reef more than a picture of its own; the moon's window overhead hardly shows | 20 | `paint.js` (`seaSky`) |
| Falling snow | Shows against the sky and the trees only: on snow that lies a flake is white on white | 20 | `paint.js` (`FLAKES`) |
| The snow sky | Bands of cream and slate, where it would be one even grey | 20 | `brush.js` (`skyCol`, `uBank`) |
| The band of light under the stars | Reads as grey smudges more than as the Milky Way | 20 | `paint.js` (`paintStars`) |
| The shadow of a tree, through a long lens | Lies .28 over the ground: a small animal in it has it before its legs and looks veiled (the eye avoids those now) | 21 | `flora.js` (`castShade`) |
| Looking at a dolphin or a whale | Since step 29 its shape shows through the water before it comes up (`shade`): a humpback's reads; a dolphin's is a few blue-green dashes that say something is there, not what | 21 (15), 29 | `whales.js`, `visit.js` |
| Small birds that wheel (swallow, quelea, dove, parakeet, snow bunting) | Cannot be followed calmly: their names are mostly no link, or they show for four seconds. Step 26 did not change it | 21 | `visit.js` (`birds`) |
| The eye's own look at a herd among trees or in tall grass | One of the herd half hidden in the picture in 0 to 5 of some 45 views (a lion in the grass, which stands: nothing lies down, see "Later, perhaps", 2026-12-17; a giraffe behind a crown); a third of the looks let go early; seen from rather high | 26 | `visit.js` (`tight`, `legs`, `stands`), `sight.js` |
| The eye's own look on a coral island | 3 to 6 in twenty minutes: the waders stand further from the loop than the eye goes | 26 | `visit.js` (`OWN.roam`), `world.js` (`track`) |
| A storm over a wood | Seen from above the wood is dark and the sky a strip: the lit land that makes the picture is missing (11) | 20 | `world.js` (`skyOf`) |
| Small four-legged animals walking (fox, jackal, gazelle) | Step 30 to 45% more often than the real one: the stride is 0.9 of the height for their builds. Cats, hares, monkeys, the marmot and the raccoon dog have a stride of their own since step 27 (`str`) | 25, 27 | `beasts.js` (`BUILD`) |
| Fox, jackal, wolf, hyena, boar, bear | A head of their own since 2026-12-17 (`HEAD`: `dog`, `pig`, `bear`; the tube is gone). Still wrong: a dog's muzzle ends frayed and does not taper; the hyena's is hardly darker than its skull; from before a bear's ears are lost against its shoulders; the warthog has no warts and no mane, the Asian black bear no white on its chest; the peccary is a small boar | 27 | `beasts.js` (`HEAD`) |
| Heron, crane, stork walking | Mended in step 28 (a stride of their own, `str`: heron 1.20 steps a second, cranes 1.6 to 1.9, stork 1.9, as the real ones); the red-crowned crane now steps a little too seldom (1.59 for 1.8). Not looked at by the owner | 25, 28 | `waders.js` |
| Cranes in the air | New in step 28: the three kinds differ by colour only; they fly their rounds over a world all season and by night, where real ones pass through | 28 | `fliers.js`, `nature.js` |
| Waders seen from before | A thin column or a lump: what is painted across the head shows at 250 px only (secretarybird, curlew, the small waders) | 28 | `waders.js` |
| Fast birds in the air, clicked (jaeger, Franklin's gull, flamingo, lapwing) | No link, or one only at the second search: at 11 to 14 m/s the eye finds few places where they pass slowly enough | 25 | `visit.js` (`birds`) |
**The remaining tube heads, 2026-12-17** (approved by the owner that day; no step of its own). The dog build (wolf, Arctic wolf, coyote, the jackals, the foxes) and the hyena, the pig build (boar,
warthog, peccary) and the bear build (brown, polar, the two black bears) got a head by the means of step 27 (`HEAD.dog`, `HEAD.pig`, `HEAD.bear` in `beasts.js`: a skull and a muzzle along it, what lies
across faded in by `FRN`): a dog a stop, a long muzzle and pricked ears, larger on the small kinds (`ear` in `nature.js` for the Arctic fox's small ones); the hyena a blunt muzzle, round ears and a thicker
neck (`nk` .8 to .92); a pig one wedge to a flat disc, with tusks on the grown boar and on every warthog (`tusk` in `nature.js`); a bear a broad skull, a short muzzle (pale on the black bears: `muz`) and
round ears, the polar bear's head longer and without a stop. Every frame keeps the keys of `BASE`. Measured: `node --check`; 300 seeds give the same worlds as before; the picture scan (48 views, each kind
from four sides through a long lens: at most 2.08, none below 0) and the black light (0 in the same 48). Speed, in the pane only (1024x768, in the background, the row of these kinds in the picture, old and
new in turn): 4.95 and 4.7 to 5.3 ms wide, 6.3 and 6.1 to 6.6 through a long lens, so no difference that the pane can show; a head near by is 2 to 4 strokes more than the tube, far off as many. **The Firefox
figure is owed**: the owner's Firefox held a quarter of the GPU. One sheet before and after, with the lynx untouched on it. The hoofed kinds keep the old head: on a long face it reads less as a tube.

## Later, perhaps

- (→ 36) A stride of their own for the builds that still step too often (step 27 did it for the kinds it reworked: `str`). The heads of the dog, the pig and the bear builds were done on 2026-12-17 (above).
- (→ 36) A cheetah's spots and a lynx's flecks by their size on the picture: they are painted at 20 px, where none can be seen (step 27).
- (→ 35) A marmot at its burrow, a hare in its form, monkeys that groom and climb: step 27 gave them the sitting only.
- (→ 36) `tools/bench.html` with several worlds, each in a page of its own in one window: the later ones come out 2 to 4 ms dearer in some runs (step 28; step 23 saw it too). `same=1` and one world to a window
  do not have it. Find what the pages before leave behind, or make `same=1` the only way. *2026-12-17: the bench only sent its frame to the next address, so the page before stayed in the frame's history, where Firefox may keep it whole, with its WebGL context and its buffers at the
  measured size; two such behind the third fits what step 28 saw (not with two pages, not with `same=1`). Now a page is taken down first (`gone` in `tools/bench.html`: the context given up, the canvas emptied, the frame itself replaced). That this was
  the cause is read from the code, not shown. One run in Firefox (`seeds=30,29,168,30&still=1&mp=2.07`, shared profile, on mains, the owner's Firefox open beside it): the savanna delta 6.8 ms as the first page and 6.8 as the fourth
  (29: 9.8, 168: 8.2). The fault came in some runs only, so one clean run does not prove it gone: take three more when the machine is free.*
- (→ 36) A frame makes some 2.5 to 3.3 MB of garbage (step 28, in node, by the heap's growth; not checked in a browser): if that holds there, it is what the collector's pauses come from.
- (→ 35) Starlings as one cloud that changes its shape as it wheels: built in step 25 (commit ff93108, `place` in `fliers.js`) for the 11 m/s they fly, and taken out with that speed
  (1bc9ae7). At the 6 m/s they wheel at it would be a form of its own, to be looked at and measured as one. Step 28 gave the starling its shape and left the cloud.
- (→ 35) Cranes that pass: a V that crosses the sky once in a while and is gone, by day, in place of a flock that flies its rounds over the world all season (step 28).
- (→ 36) A feather edge for the wing: the long feathers of a soaring bird end square, and a small bird's arm is two or three blocks; a stroke with one slanted end would give both a clean back edge (step 28).
- (→ 36) What a wader shows from before: a breast and a face across, as the birds on the water have since step 28 (`fr` in `swimmers.js`).
- (step 26 tried: see its record) A small bird at the pace it really flies, and a link for every fast bird: the eye would have to wait where the bird comes straight at it, or be allowed a shorter look than four
  seconds (`SPAN` in `visit.js`). Step 25 left starlings, swallows and queleas at 6 m/s for this, and twelve names of 491 without a link.
- (→ 35) How long a whale, a loon or a diving duck stays under, as it really does (step 25 left the times: they are far shorter than true).
- (→ 36) The true paces and beats in `tools/paces.mjs` are mostly from memory or reckoned from size: look them up kind by kind, and correct the code where one is off.
- (→ 36) The flicker count of the `check` skill takes paint that moves for flicker (step 25): a count that leaves out what moves with an animal would say more.
- (→ 36) The reef of world 14 costs 0.6 ms more a frame since the fish cruise (step 25: 5.5 → 6.1 ms), with as many strokes: find where it goes. Step 29, one world to a window and the eye held still, had 5.3 to 5.7 ms
  on code with the cruise in it and no 6.1; step 25's figure was the fourth page of a window. Take the code before step 25 the new way, or drop this.
- (→ 36) One smooth patch for a pod, or fainter ones (`water` in `whales.js`): eight dolphins that dive in one place leave a grey blot (step 29). *Done 2026-12-17 (`share` in `whales.js`: fainter ones that do not add up, the foam of the splashes too, which was the blot); the row in "Weakest, to rework" says what was seen.*
- (→ 36) A band that runs on into the fins of a moorish idol and a bannerfish: since step 29 a band of a flat fish ends inside the body's outline (`marks` in `fishes.js`).
- (→ 36) What a flat fish and a dolphin show from before: a face across, as the birds on the water have (step 29 left them a sliver and a dot).
- (→ 35) A whale that breaches, a tail slap, a dolphin's bow wave: step 29 built the splash they would use (`splash` in `whales.js`).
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

- (→ 35) The Arctic fox has no `nograze` and so lowers its head to graze like a caribou; it hunts lemmings (step 9 counts it with the grazers).
- (→ 35) The dice can put two or three herds of one kind on one spot (three reindeer herds in boreal wetland 43); step 9 keeps a moved group off its
  own kind, the first placing does not.
- (→ 35) Browsers lower their heads as grazers do, where a moose or a giraffe would reach into a shrub or a tree. Waders keep to their depth when
  they wade, but not to still water (step 9 places them there).

- (→ 35) Blacksmith (Chromis punctipinnis) hang in great clouds in the kelp, picking plankton, as the chromis on the reef do; here they swim as a
  travelling school (`hover` in `nature.js`, a kind's change for `/kind`). And the chromis' patch is 6 to 14 m wide, so its cloud is thin
  where on a reef it stands over one coral head (found 2026-12-15, in step 7).

- A moray eel (Gymnothorax javanicus) would show a reef's eel; the fish frames can bend all along, but it lives in holes in the reef
  (step 10 or a new kind). Found 2026-12-15, in step 13.
- (→ 28) A crane in the air: the cranes (Grus, Antigone, Balearica) are waders on the ground only; they fly in a V, neck and legs stretched out,
  and `fliers.js` has the frame. They would be a flock kind of their own in the regions and seasons where they migrate (found in step 12).
- (→ 35) The birds in the air never come down: geese and gulls land on the water or the shore, a vulture drops to a carcass. And the eye never
  looks closer at a bird in the air (found in step 12).

- (→ 35) Herds that lift their heads, or move off, when a hunter comes near.
- A dark blob with white marks in the owner's picture of the tundra (world 926299) was never explained. Likely a boulder
  with snow on its top, seen from above: in tundra 129 in winter they look just so (found 2026-12-15, in step 4).
- A key to keep the eye from looking closer, for those who want the wide view only.
- (→ 35) A flamingo resting on one leg, its head laid on its back (step 6 has the pose for a heron's hunched rest only).
- A look of the eye's own that lets go early (step 26: a third of them, most for one of the herd that goes behind something): a place could be judged by where the herd is walking to, not only by where it stands.
- An animal that lies down is reckoned as standing by the sight test (`thing` in `visit.js`, `shown` in `sight.js`): a lion lying in the grass counts as seen. The posture would have to come from the animal's own file. *2026-12-17: the sight test takes each animal as high as its back is in the posture it has (`tallNow` in `beasts.js`, asked by `thing` in `visit.js` and `hidden` in `sight.js`): a hare crouched is .8 of its height, one that sits up
  has its shoulders where the painting turns them (a marmot upright taller than it stands, a baboon on its haunches lower). But no animal lies down in this code: at rest they stand, graze or sit up, so step 26's lion stood, and for a kind that
  neither crouches nor sits (a lion, a giraffe, a bison) the test is what it was, within 2 in 100. `tools/closer.mjs 30 8 secs=600`, before and after: 5 and 6 looks, then 5 and 5; the eye at most 3.56 fast, 1.27 acc, turn times lens 6.78 (8, 6, 8).
  `tools/visits.mjs 30`: 22 of 22 names with a link, worst 7.48, 2.6, 7.07. What hides a herd mate in tall grass was not found here: lying down, when a kind is given it, must tell `tallNow`.*
- The eye's own look on a coral island and in other worlds whose animals stand far from the loop: a loop that passes the shore (`track` in `world.js`), or a look from the loop through the long lens where the sight is clear (step 26).
- The eye is away from its loop for more than half the time in a rich world (step 26). If that is too much: `OWN.every` longer, or a look only at what lies within 30 units.
- (→ 35) Swans and geese that graze on land, on the bank or, in snow, where the wind has blown the ground bare (step 4); the birds on the
  water only swim. Birds on the water stay on open water in winter, where much of it would be frozen. Found 2026-12-15, in step 11 (the
  American white pelican no longer winters on the prairie: step 10). The water itself does not freeze in winter: in the taiga, the tundra
  and a high Alpine valley the lakes would be ice, with mallards and swans only where a river keeps them open (found in step 10).
- (→ 35) The coral island mixes the Caribbean (American flamingo, brown pelican, magnificent frigatebird) with the Pacific (Pacific reef heron,
  golden plover, white tern, red-footed booby): each lives in the trade-wind seas, but not all on one island. Found 2026-12-15, in step 10.
- An orca (Orcinus orca), with the tallest fin of all, and a pod that surfaces together: no region has one; it lives off Hokkaido, in the
  Arctic in summer, off California and in the Strait of Gibraltar (`/kind add`). The eye never looks closer at a whale or a pod: they show
  for some seconds a minute, and a look would have to wait for the next breath. A whale under clear water shows nothing until it breaks the
  surface; a dark shape under the water before it does would be true. A humpback that breaches or slaps its flippers. Found 2026-12-15,
  in step 15.
