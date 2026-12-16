# Roadmap

What is still to be done. Steps that are built are in `ROADMAP-ARCHIVE.md`, each with its record and what it measured; a step keeps its number there. Begun on 2026-12-14;
the sweep was added on 2026-12-15. Steps 8, 18 and 21 are built but just miss their goal: step 26 is what ends them.

**A step that paints a family** begins with "By `/kind`". The `kind` skill (first named `repaint`) is the one standard for that
work: a line-up, a frame for each build, the measures, and a picture of every kind for the owner. All of it belongs to the
step's "Done when" and is not written out again here; a step says only what is its own.

| # | Step | Status | After |
| --- | --- | --- | --- |
| 8 | A closer look that shows the herd | busy | 2, 6 |
| 18 | The eye begins at the world's best place | busy | |
| 21 | Two lists, and a click takes the eye there | busy | 19 |
| | **The sweep** | | |
| 25 | Every animal at its true pace | busy | |
| 26 | The eye finds its own look the way a click does | to do | 21 |
| 27 | The weakest four-legged animals | to do | |
| 28 | The weakest birds | to do | 25 |
| 29 | The weakest of the sea: dolphins, whales, fish, turtles | to do | 25 |
| 30 | The weakest trees and shrubs | to do | |
| 31 | Meadows that close, and flowers that stand out | to do | |
| 32 | The weakest corals, and who covers the sea floor | to do | |
| 33 | The weakest skies | to do | |
| 34 | Who is about at night, and in bad weather | to do | |
| 35 | Animals that do what they really do | to do | 25 |
| 36 | Loose ends | to do | |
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
| 45 | Salmon up a waterfall, and the bears that fish | to do | 44 |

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

## 18. The eye begins at the world's best place

The owner asked for a better place to begin in each world, one that shows the beauty of the world and of what grows and
lives in it. Now the loop begins at a chance point (`start` in `track`, `world.js`), and the first picture may be open water or
bare ground. The world picks its own beginning: of the places along its loop, the one where the first picture holds the most
of it: land and sky both, plants near and far, and the ground of a herd, a flock or a school in view. It is chosen from the
seed, in `world.js`, so the same seed still begins at the same place.

Done when: over 50 worlds, land and under water, the first picture has plants in the near ground and the ground of at least
one group of animals in view, and is neither mostly water nor mostly sky; the owner finds the beginning of ten worlds in a
row good.

2026-12-15, built while the owner was away. `begin` in `world.js` reckons with the picture from 78 places along the world's loop, ten
seconds apart: where the eye is and looks there (`eyeAt`, moved from `main.js` so that there is one sum for it), how much is land, water
and sky, the plants near and far, flowers on the ground, and each group: whether its ground lies in the picture, how large one of
its animals would stand there, and whether a rise or a crown hides it. A place counts by what the eye sees there as the land is laid on (a
fifth), ten seconds later when the animals have come (half), and at half a minute (the rest); a crown or a kelp close before the lens in the first
forty seconds counts heavily against it, birds in the sky count for little. No dice are thrown: over 300 seeds the world is the
same as before in all but the start, and twice the same. A flock and a school go by their own time from the moment the world opens
(`fauna.js`), not by the page's clock: before, where they were in the first picture depended on how long the page had been open. The way of
a school (`way`, `weave`) moved from `fishes.js` to `world.js`, so that the start can count on it.

The goal in numbers, in a picture of 16 by 9 twelve seconds after the world opens: three or more trees, shrubs or corals within 70 units
(30 under water); a group whose middle is in the picture with nothing before it and whose animals stand 8 px or more on a screen 768 high (a cloud of forty small
fish under water: 2 px; whales do not count); at most 40% water and 50% sky. Under water the eye looks level, so that over half of every
picture is open water: there at most two thirds. Measured by the geometry in node, with finer lines than `begin` uses:

| | Before | After |
| --- | --- | --- |
| The first 35 worlds on land and 15 under water, all of it met | 34 of 50 | 48 of 50 |
| 100 worlds on land | 82 | 96 |
| of these, plants near by; a group in view; a group on the ground or the water, not only birds in the air | 90; 92; 64 | 99; 97; 93 |
| 50 worlds under water | 19 | 48 |
| of these, plants near by; a school, ray or jellyfish in view | 27; 38 | 48; 50 |
| The same 20 and 30 seconds after the opening: land of 100, under water of 50 | 81, 81; 24, 22 | 93, 94; 46, 42 |

In the pane, 14 seconds after opening, the animals counted in the picture in the same 50 worlds: one at 24 px or more in 37 worlds (18 before),
5.1 of them on the average (0.8), at 8 px or more 30 in the middle world (13).

The step stays `busy`: 48 of the 50 the goal asks for. It can be looked at as it is. **Not met: the coral islands 3 and 6** (and 84, beyond the first 50). Their only animals on the ground or the water are waders and plovers on the shore and
dolphins at sea, and from the loop the eye looks across the middle of the island: nowhere on the loop does one of them stand 8 px high in the picture
(7 and 27 have only birds in the air). World 3 is a closed wood with a few tropicbirds over it in the pane, 6 a meadow and a wood without an animal. In the pane world 9, a coral
bay, had none either: its flock was not where it was reckoned. 110, 153 and 263 have one or two plants near by instead of three (110 in the picture: a lake among autumn woods).

`makeWorld` takes 96 ms on the average where it took 85 (node, 270 worlds, in turn). The eye over a whole loop (3, 29, 15, 14): 2.2 units/s, 0.36 units/s², pan 1.4 °/s, tilt 1.1,
turn times the lens 5.3. It looks closer at least once a loop in all 20 worlds of step 8. The page at 1366x768: nothing scrolls, the keys work. Looked at as the page
begins: some 60 worlds of all regions, 17 of them at 5, 13, 22 and 30 seconds. `PW.census.seen` had left out the four-legged animals since they got a file of their own (step 5): put
right, which makes the counts of the ground in steps 4 to 9 too low.

The weakest beginnings: savanna 25 (round crowns fill the lower half for twenty seconds), 3 (wood from edge to edge), 45 (a reef with much bare sand in front), 284 (a bare
slope of the seamount). Pictures: `sheet-step18-begin-land.jpg`, `sheet-step18-begin-under.jpg` and `sheet-step18-before-after.jpg` in
`%TEMP%\painted-world-shots`.

To look for: ten worlds in a row with N; whether the first half minute is as good as the first picture; whether you would rather begin toward the sun or with it behind you (it
does not count now), and on a coral island at the shore with its flamingos, which takes a turn of the head the loop does not make.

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

## The sweep

Asked for by the owner on 2026-12-15, after all steps were built: everything I would change, in one phase. It is the table "Weakest, to rework" and what is worth doing of "Later,
perhaps", put in steps. What the owner finds bad when they look goes first, whatever its step. The steps are in the order I would take them: first what is untrue or misses its goal, then
what is plain near by, then what is new. They need no share of the budget of their own: each leaves the frame within half a millisecond of where it found it, in Firefox, in the heaviest world it touches.

A row of "Weakest, to rework" belongs to the step that its file does: `beasts.js` 27; `waders.js`, `swimmers.js`, `fliers.js` 28; `whales.js`, `fishes.js`, `gliders.js` 29; `trees.js`,
`shrubs.js`, `flora.js` 30; `herbs.js` and the fields of flowers 31; `seabed.js` and the fields of the deep 32; the skies 33; `visit.js` 26. The step takes the row out when the owner finds the kind good.
In "Later, perhaps" an arrow says which step takes an entry up.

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

## 26. The eye finds its own look the way a click does

This ends steps 8, 18 and 21. When the eye looks closer by itself it only turns its head to what can be seen from the loop, and finds a heron behind reeds or a gazelle in tall grass. A click (`visit.js`) finds a place
from which the animal stands clear, and goes there. Let the eye's own look go by the same finding: leave the loop a little, look, and come back. On a coral island that brings the waders of the shore
into the picture, which the loop never does; the beginning of a world (`begin`) can then count on it. Also: more than the same pair of geese on the savanna, fish, turtles and rays more often, less waiting between two looks (100 to
150 seconds now), and no look that lets go half-way. Small birds that wheel get a way of being followed, or are shown as a flock from further off.

Done when: in ten looks in a row on the savanna (30), the prairie (8) and a reef (14) no animal is hidden for more than a quarter while the eye looks; two looks at least in 400 seconds, also under water, at different kinds;
the beginning meets step 18's numbers in 50 of 50 worlds, 3 and 6 with them; and every name with a line brings its kind to 60 px for three seconds. Then 8, 18 and 21 go to `look`.

## 27. The weakest four-legged animals

By `/kind`. Their plain painting shows more now that a click brings the eye close. In this order: lynx and bobcat (a pig's head), hares, macaques and the baboon, the marmot, the raccoon dog, the muskox; then the snouts of the cheetah and the tiger.

Done when: each is known for what it is without its name, from the side and from before, at 60 and at 250 px; the owner finds them good.

## 28. The weakest birds

By `/kind`. The secretarybird's head, the roadrunner, plover and dunlin, curlew, crane and ostrich; the female ducks and the whistling duck; ducks that tip up, and birds on the water from the front; soaring birds near by, whose feathers are a
row of lumps; gulls and crows told apart by shape and not by colour alone; the small birds of a cloud by their kind. And a crane in the air, neck and legs stretched, in the seasons they pass.

Done when: as step 27, and from a distance of 60 m the silhouettes of a gull, a crow, a starling and a swallow are told apart.

## 29. The weakest of the sea: dolphins, whales, fish, turtles

By `/kind`. A splash, soft and gone in two seconds, where a leaping dolphin falls back: at its true pace it goes in without one. Dolphins with a melon and a beak near by; the shape of a whale or a dolphin to be seen under clear water before
it comes up, so that a look at one is not at empty water between its breaths; a humpback's ragged flukes and a blow that does not read as a lamp; the corners of the sperm whale. Then the
fins of the round reef fish as a membrane, the wrasse, the sea bass and grouper, the seals, the sunfish; the turtle's flipper, head and shell; the manta from the side; the threads of the jellyfish.

Done when: as step 27; the splash and the shapes under water pass the flicker measure.

## 30. The weakest trees and shrubs

By `/kind`. Broadleaf crowns near by that read as broccoli are the most seen fault of all, so they come first; then spruce, fir and the Japanese conifers by their own outline, with snow that lies along the boughs; birch, gewa, the mangrove apple; bamboo as a
grove; the leaf of a fan palm; cypress, juniper, mountain pine and sagebrush, all too dark or too smooth. And the shadow of a tree that lies over the legs of what stands in it.

Done when: at 15 m a crown shows leaves and gaps and no balls; four conifers are told apart at 60 m; the frame as the sweep says, in the mangrove (29) and on the palm shore (168).

## 31. Meadows that close, and flowers that stand out

Grass far off is flecks on paint, and from a few metres the ground between the tufts is bare: a meadow should close, near and far. The colour of the ground under a field of flowers is so strong that the flowers drown in it. The dark patch
cut straight at the foot of a tuft. Then, by `/kind`, moss campion and saxifrage as tight domes, lavender, skunk cabbage, the florets of lupine and fireweed, and the heads of grass that glow in red light.

Done when: in prairie 8 and alpine 17 no bare ground shows between tufts at 10 m where the grass is dense; poppies stand out from their field; no more flicker than before, also through the lens, where step 17 nearly doubled it on the prairie.

## 32. The weakest corals, and who covers the sea floor

By `/kind`. Table coral (a lily pad from above), carnation coral (balls on sticks), lobe coral, the puffball sponge, the net of the sea fans, the crusts. Sea grass as a meadow that closes. Fewer of the anemones and carnation corals that take up half of all plants, so that the large
corals and the kelp get their place; this changes what a seed gives. The yellow ground of the deep. Bring the dearest place on the reef (14) back under its share: step 23 went over it by half a millisecond there.

Done when: each kind is told from the others without its name, from the side and from above; the reef's dearest place costs no more than 7.4 ms (7.9 now).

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

## 36. Loose ends

A second click on a name goes to another of that kind. The eye's loop and the kelp it goes through now and then. `tools/bench.html` that never ends when its window is covered or when a world is asked for twice. The pine numbers in `nature.js` that nothing
reads. The last sixth of a tree's touches that never shows in full. Drawing only what the nearest plant keeps (`CELLS`) for woods on land too, if it saves time.

Done when: each is done, or struck out here with the reason.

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

Done when: the owner has watched a whole crossing, in Firefox, and finds it good.

## 45. Salmon up a waterfall, and the bears that fish

The owner's second scene (2026-12-16). Not begun. It needs what the crossing did not: water at two heights with a fall between them (one water level holds everywhere now: `uSea`, the mirror), a region
where it happens (the coast of Alaska or Kamchatka: brown bear, sockeye salmon, gulls, bald eagle), fish that leap clear of the water, and bears that stand in the fall, wait and catch.

Done when: it is seen in a named world, at 30 frames a second within the budget, and the owner finds it good.

## Weakest, to rework

What each step named as its weakest, in one place, so that a rework can be picked from it: "rework the dolphins" is a `/kind` job.
The owner's own word counts for more: what they call bad goes in as a row, and a row goes out once they find its kind good.
Begun on 2026-12-15; the sections of the steps say more on each.

| What | What is wrong | Step | File |
| --- | --- | --- | --- |
| Hares (mountain, European, jackrabbit, Arctic) | A level barrel on four equal legs; no long hind legs, no crouch; ears like horns | 5 | `beasts.js` |
| Macaques, olive baboon | Walk like a dog or a piglet; arms no longer than legs, a tube for a muzzle, no arched tail, never sit | 5 | `beasts.js` |
| Lynx, bobcat | A pig's head (tube snout, small ears, no tufts), a piglet's body, no spots | 5 | `beasts.js` |
| Cheetah, tiger | The same tube snout, less so | 5 | `beasts.js` |
| Raccoon dog | A slim pinkish fox; no dark mask or legs, snout too long | 5 | `beasts.js` |
| Marmot | A pale piglet on legs | 5 | `beasts.js` |
| Muskox | A dark barrel; head and horns lost in it | 5 | `beasts.js` |
| Secretarybird | A grey heron with an orange face; no eagle's head or hooked bill | 6 | `waders.js` |
| Roadrunner | A small brown bird with a tail | 6 | `waders.js` |
| Golden plover, dunlin | Generic small waders near by | 6 | `waders.js` |
| Curlew, common crane, ostrich | Neck carried too upright; no white stripe on the black neck; neck too thin | 6 | `waders.js` |
| Female ducks | Plain brown and much alike | 11 | `swimmers.js` |
| Whistling duck, Egyptian goose | Generic | 11 | `swimmers.js` |
| Ducks tipping up | A column more than a wedge | 11 | `swimmers.js` |
| Birds on the water, from the front | Folded wings are two small flaps; the wake's arms are thin lines from low over the water | 11 | `swimmers.js` |
| Manta | From the side, wings up, a dark triangle like a shark's fin | 14 | `gliders.js` |
| Turtles | Front flipper a blade more than a paddle; plain head; soft edge to the shell | 14 | `gliders.js` |
| Jellyfish | Threads are straight thin lines; the moon jelly's arms are faint | 14 | `gliders.js` |
| Humphead wrasse | A heavy lump; from above the brow reads as a second one | 13 | `fishes.js` |
| Giant sea bass, grouper | Plain | 13 | `fishes.js` |
| Seals, sea lion | Long plain bodies with a round head | 13 | `fishes.js` |
| Sunfish | Its disc is made of strokes that cross | 13 | `fishes.js` |
| Round reef fish, moorish idol, batfish | Fins are blades with gaps, not a membrane; corners of the bands stand off the body | 13 | `fishes.js` |
| Soaring birds, near by | Long feathers and fingers read as a row of lumps | 12 | `fliers.js` |
| Small birds in a cloud (starling, quelea, blackbird, bunting) | All one generic shape | 12 | `fliers.js` |
| Gulls; crows, rook, chough | Differ by colour alone | 12 | `fliers.js` |
| Dolphins, near by | Long flat bodies, small beak and melon; a leap goes in without a splash | 15 | `whales.js` |
| Humpback | From far off the blow reads like a lamp; fluke edge smooth where it is ragged | 15 | `whales.js` |
| Sperm whale, head-on | Soft at its corners | 15 | `whales.js` |
| Broadleaf crowns, near by (ash, cottonwood most) | Round lumps, like broccoli | 16 | `trees.js` |
| Spruce, fir, Japanese conifers | Hard to tell apart; snow on a fir is a scatter of white dots | 16 | `trees.js` |
| Birch, near by | A light, shapeless cloud | 16 | `trees.js` |
| Gewa in the dry season | Flat orange lumps | 16 | `trees.js` |
| Mangrove apple | Its crown is a smooth pale disc at 60 to 120 units | 16 | `trees.js` |
| Bamboo | A thin clump more than a grove; culms too yellow-green | 22 | `shrubs.js` |
| Fan palm, doum palm | A leaf is five fingers near by | 22 | `shrubs.js` |
| Cypress | Smooth | 22 | `shrubs.js` |
| Juniper, mountain pine | Dark lumps | 22 | `shrubs.js` |
| Sagebrush, dome shrubs | Too dark on the shaded side; the foot sometimes cut square | 22 | `shrubs.js` |
| Moss campion, purple saxifrage | A loose patch of pink, no tight dome; the stone under it is a grey disc | 17 | `herbs.js` |
| Lavender | Its foot is a row of grey lumps, like stones | 17 | `herbs.js` |
| Skunk cabbage (mizubasho) | The white hood is cut in corners | 17 | `herbs.js` |
| Grass far off | Flecks on the paint of the ground, no meadow that closes | 17 | `herbs.js` |
| Lupine, fireweed | Florets are round dots | 17 | `herbs.js` |
| Heads of grass in a red light | Glow orange or pink | 17 | `herbs.js` |
| Fields of flowers | The ground has the colour of the flowers so strongly that they hardly stand out (poppy, saxifrage) | 17 | `paint.js` (`FIELDS`) |
| Lobe coral, near by | Flat facets with hard edges more than round lobes | 23 | `seabed.js` |
| Carnation coral | Its heads are round dabs, a bunch of balls on sticks | 23 | `seabed.js` |
| Table coral | The stalk is heavy, and the plate with its pale rim reads as a lily pad from above | 23 | `seabed.js` |
| Orange puffball sponge | A ball of crossed strokes with a few pale dots | 23 | `seabed.js` |
| Sea fans, near by | The net between the branches is a few smooth see-through discs, no mesh | 23 | `seabed.js` |
| Sea grass | Separate shoots with sand between them, no meadow that closes; bright green in green water | 23 | `seabed.js` |
| Coralline crust, strawberry anemones | Scattered pink patches and dots, not a skin over the rock | 23 | `seabed.js` |
| Yellow fields in the deep | The ground under the cluster anemones is painted bright yellow far past them | 23 | `paint.js` (`FIELDS`) |
| A grey sky and a low sun, under water | Differ little from a fair day there: a little duller, a little warmer | 20 | `paint.js` (`seaSky`) |
| A night under water | A dim blue reef more than a picture of its own; the moon's window overhead hardly shows | 20 | `paint.js` (`seaSky`) |
| Falling snow | Shows against the sky and the trees only: on snow that lies a flake is white on white | 20 | `paint.js` (`FLAKES`) |
| The snow sky | Bands of cream and slate, where it would be one even grey | 20 | `brush.js` (`skyCol`, `uBank`) |
| The band of light under the stars | Reads as grey smudges more than as the Milky Way | 20 | `paint.js` (`paintStars`) |
| Grass tufts, from a few metres | The soft shade at a tuft's foot is a dark patch cut off straight below; the ground between plants is bare strokes | 21 (17) | `herbs.js` |
| The shadow of a tree, through a long lens | Lies .28 over the ground: a small animal in it has it before its legs and looks veiled (the eye avoids those now) | 21 | `flora.js` (`castShade`) |
| Looking at a dolphin or a whale | Shown for seconds, then empty water; nothing of it shows under the surface | 21 (15) | `whales.js`, `visit.js` |
| Small birds that wheel (swallow, quelea, dove, parakeet, snow bunting) | Cannot be followed calmly: their names are mostly no link, or they show for four seconds | 21 | `visit.js` (`birds`) |
| A storm over a wood | Seen from above the wood is dark and the sky a strip: the lit land that makes the picture is missing (11) | 20 | `world.js` (`skyOf`) |

## Later, perhaps

- (→ 36) A second click on a name takes the eye to another one of that kind (now it only stays longer), and a word on the page for what it is looking at (step 21).
- (→ 26) A closer look by itself (`closer` in `main.js`) could go by the same finding as a click: leave the loop a little for a herd, instead of only turning to what can be seen from it (step 21).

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

- (→ 36) The eye's own loop still goes through a kelp now and then, and close past the crown of a tree alone (`eyeAt` reckons with woods, not with single plants); a steered eye does not.
  `between` and `high` in `eye.js` could serve the loop too (found 2026-12-15, in step 19).
- (→ 26) On a coral island the eye's loop never has the waders of the shore in its picture: it looks across the middle. An eye that looks along the shore
  on small islands would show them (found 2026-12-15, in step 18).
- Flowers that close or turn: crocus and gentian shut in shade, sunflowers stand toward the morning. Seed heads after the flower (the plumes of prairie smoke,
  the down of a fireweed) in the next season (found 2026-12-15, in step 17).
- (→ 36) The cut of a region in pieces (`CELLS` in `flora.js`), each drawing only what its own nearest plant keeps, is used under water only; the trees and shrubs of a wood near
  the eye would draw fewer strokes with it too (found 2026-12-15, in step 23).
- (→ 36) `tools/bench.html` waits on the frames of the page: a window that another one covers gets none, and it never ends (step 23 measured back to back, with a
  fresh Firefox for each version: the second world in one window came out up to twice as dear).
- (→ 32) The kelp forest has some 7000 green anemones and the reef some 6000 carnation corals, of 12000 to 15000 plants (`solo: 0` and `small` in `nature.js`, so they stand all over):
  fewer of them would leave more to the large corals and the kelp (step 23; `nature.js` and `world.js` were left alone).
- (→ 30) In the mangrove (29) the crowns of the mangrove apple read as smooth pale discs on a stalk at 60 to 120 units: their masses keep only the
  blocked-in stroke there. One lit patch to a mass at the same rank, as the shrubs have, would cure it (step 16's trees; found 2026-12-15, in step 22).
- (→ 36) Strokes ranked above .85 are partly dry even close by (the fade in `RANK` runs .15 past the rank): the last sixth of a tree's touches never shows
  in full (found 2026-12-15, in step 22).
- (→ 36) A bench of one world twice (`seeds=168,168`) never ends: the frame's address does not change, so it does not load again (step 22).
- (→ 30) The snow on a spruce or fir is a scatter of white dots; snow lying along the boughs would read better (found 2026-12-15, in step 16).
- (→ 36) `nature.js` still has the pine numbers the old painter used (`lobes`, `deep`, `flat`, `lean`); `trees.js` does not read them (step 16).

- (→ 35) The Arctic fox has no `nograze` and so lowers its head to graze like a caribou; it hunts lemmings (step 9 counts it with the grazers).
- (→ 35) The dice can put two or three herds of one kind on one spot (three reindeer herds in boreal wetland 43); step 9 keeps a moved group off its
  own kind, the first placing does not.
- (→ 35) Browsers lower their heads as grazers do, where a moose or a giraffe would reach into a shrub or a tree. Waders keep to their depth when
  they wade, but not to still water (step 9 places them there).

- (→ 26) After a closer look the eye waits until the head is back within a few thousandths of a degree (`near.c` in `main.js`) before it may look
  again; with a slow turn that takes some 100 to 150 s, so under water a 400 s stretch holds one or two looks (step 7 found it).
- (→ 35) Blacksmith (Chromis punctipinnis) hang in great clouds in the kelp, picking plankton, as the chromis on the reef do; here they swim as a
  travelling school (`hover` in `nature.js`, a kind's change for `/kind`). And the chromis' patch is 6 to 14 m wide, so its cloud is thin
  where on a reef it stands over one coral head (found 2026-12-15, in step 7).

- (→ 26) Under water the eye did not look closer at a fish in 400 seconds of reef 14 after step 13 (once at an eagle ray). Hovering fish now
  swim at 0.1 to 0.3 m/s (the eye's rule `spd/d` lets it follow them from some 7 m), schools at 1.2 to 3 m/s; a cloud of chromis over a
  coral is the slowest and most numerous thing to look at (step 7). Found 2026-12-15, in step 13.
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
- (→ 26) Under water the eye seldom looks closer at a turtle or a ray: in 350 seconds of reef 14 it did not once. Its reach there is a fifth
  of how far one sees (65 m), and what it looks at must be off its gaze by less than 0.5 and far enough off to follow calmly (31 m for
  a turtle, 50 for a manta); few are both (step 7). Found 2026-12-15, in step 14.
- (→ 26) On the savanna (30) most closer looks are at a pair of Egyptian geese on the water (6 of 10 in one run): small on the picture
  (20 to 70 px), as the grass hides the herds. Thomson's gazelles and impalas in red oat grass are hidden from all but high up. Herons at 90
  to 100 m through the lens are 30 to 60 px high. Found 2026-12-15, in step 8.
- (→ 26) A look that lets go half-way when a tree comes between the eye and the herd (on savanna 30 up to 6 of 16 tries; the old eye 10 of 20): the
  head turns most of the way and back. Found 2026-12-15, in step 8.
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
