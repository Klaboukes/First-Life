# Roadmap

What is still to be done. Steps that are built are in `ROADMAP-ARCHIVE.md`, each with its record and what it measured; a step keeps its number there. Begun on 2026-12-14;
the sweep was added on 2026-12-15. The sweep (steps 25 to 32 and 36) landed on 2026-12-17. Its built steps, and 8 and 21 with them, were moved to the archive that day at the owner's word, to keep this file readable, though each misses part of its goal: what they left is in one list here, "Left over from the sweep", and their records are in the archive.

**A step that paints a family** begins with "By `/kind`". The `kind` skill (first named `repaint`) is the one standard for that
work: a line-up, a frame for each build and the measures (a picture of every kind was part of it until the owner
scrapped that on 2026-12-17). All of it belongs to the
step's "Done when" and is not written out again here; a step says only what is its own.

| # | Step | Status | After |
| --- | --- | --- | --- |
| | **The sweep** | | |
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

## The sweep

Asked for by the owner on 2026-12-15, after all steps were built: everything I would change, in one phase. It is the table "Weakest, to rework" and what is worth doing of "Later,
perhaps", put in steps. What the owner finds bad when they look goes first, whatever its step. The steps are in the order I would take them: first what is untrue or misses its goal, then
what is plain near by, then what is new. They need no share of the budget of their own: each leaves the frame within half a millisecond of where it found it, in Firefox, in the heaviest world it touches.

A row of "Weakest, to rework" belongs to the step that its file does: `beasts.js` 27; `waders.js`, `swimmers.js`, `fliers.js` 28; `whales.js`, `fishes.js`, `gliders.js` 29; `trees.js`,
`shrubs.js`, `flora.js` 30; `herbs.js` and the fields of flowers 31; `seabed.js` and the fields of the deep 32; the skies 33; `visit.js` 26. The step takes the row out when the owner finds the kind good.
In "Later, perhaps" an arrow says which step takes an entry up.

## Left over from the sweep

Gathered on 2026-12-17, when the sweep landed (steps 25 to 32 and 36, pull request 45). One list of what is owed, so that it need not be
found again in the records; each step's own record, in `ROADMAP-ARCHIVE.md`, says more. The owner went through the sweep's choices that day and found them fine. A line goes out when it is done.

**Yours, the owner's**

- [ ] Look at it in motion: nothing of the sweep was judged by a person. Most of all the eye that leaves its loop (26; `OWN` in `visit.js`, `roam: 0` keeps it on the loop), a large bird's wing near by (25), a crown against the sky as the eye drifts (30), a wood at some 80 and 180 units, where its pieces change fineness (36), a reef with fewer small kinds (32), a field of flowers on greener ground (31).
- [ ] Say which kinds are good, so that their rows leave "Weakest, to rework" and steps 27 to 32 can go to `look`.
- [ ] Step 25's goal "the flicker is no more than before" cannot be met as worded: the count rises with an animal's speed. Reword it ("per metre a second, no more than before"), or say what is to be slowed again.

**To measure**

- [ ] The frame in Firefox, before and after, for the last mends (the heads of dog, pig and bear, a tree's last touches, a pod's foam): `still=1`, one world to a window, with the owner's own Firefox closed. In the pane old and new cost the same.
- [ ] Three more runs of the bench with four pages (`seeds=30,29,168,30&still=1`): one run showed the last page as dear as the first, which does not prove the fault of step 28 gone.
- [ ] The dearest place of reef 14 where step 23 measured it, if that place can be found again; 5.9 ms at 330 s along the loop now.
- [ ] The paces in `tools/paces.mjs` looked up kind by kind: most true figures are from memory or reckoned from size.

**Left in a step** (the step is in the archive as `look`; this is what it still owes)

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
