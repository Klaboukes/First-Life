# Roadmap

Begun on 2026-12-14, when the owner asked for the winter-food plan and the open suggestions of that day's work to be written
down. Steps 1 to 3 and 5 are that day's work: built, measured and landed that night, and not yet looked at in motion. Steps 11 to 17
were added that evening, when the owner asked for all other animals and the plants to be reworked the way the four-legged ones
were; how that is done is in the `kind` skill (first named `repaint`). Steps 18 to 21 were asked for later that evening: where the eye begins, an
eye that can be steered, more skies, and lists that take the eye to what they name.

| # | Step | Status | After |
| --- | --- | --- | --- |
| 1 | Animals at their true size | look | |
| 2 | The eye looks closer at a herd | look | 1 |
| 3 | A world that could be | look | |
| 4 | What the herds eat in winter | to do | 3 |
| 5 | Four-legged animals worth a closer look | look | 2 |
| 6 | Waders worth a closer look | to do | 5 |
| 7 | A sea that is not empty at true size | to do | 1, 2 |
| 8 | A closer look in every world on land | to do | 2 |
| 9 | Herds stand where their food grows | to do | 4 |
| 10 | Every region's kinds in their season | to do | 3 |
| 11 | Birds on the water worth a closer look | to do | 6 |
| 12 | Birds in the air worth a closer look | to do | 6 |
| 13 | Fish, family by family | to do | 7 |
| 14 | Turtles, rays and jellyfish | to do | 13 |
| 15 | Whales and dolphins | to do | 13 |
| 16 | Trees and shrubs, form by form | to do | |
| 17 | Grass, reeds, flowers, and what grows under water | to do | 16 |
| 18 | The eye begins at the world's best place | to do | |
| 19 | An eye that goes where it is steered | to do | |
| 20 | More skies: weather, the height of the sun, night | to do | |
| 21 | Two lists, and a click takes the eye there | to do | 19 |

## 1. Animals at their true size

No animal is painted larger than it is; far off it is small, or hidden. Fish have their real lengths, schools of small fish
are larger and live where the eye comes.

2026-12-14: land animals were 1.35 times life, birds 1.9, fish two to five times. Readable fish on the reef (seed 14, 8 px or
more): 77 enlarged, 18 at true size, 31 with larger schools on the eye's loop. A reef frame 8.1 ms before, 8.8 after.

To look for: whether the land and the sea now feel empty, or right.

## 2. The eye looks closer at a herd

Now and then the head turns to a herd and the lens draws in, up to eight times; after half a minute it lets go. Under water it
looks at jellyfish, turtles and large slow fish.

2026-12-14: over whole loops, pan 1.7 °/s, turn times the lens 5.6 °/s, the lens 16% a second; the eye's speed and
acceleration unchanged. It looked closer for 50 to 190 of 900 seconds on land.

To look for: whether the turn and the lens stay calm in motion, and whether tall grass or a tree gets in the way.

## 3. A world that could be

Where little grows, and under snow, there are few grazers. Hunters and herds stand apart. Summer birds are away from the
tundra in winter. No kind of large animal fills the picture.

2026-12-14: the tundra of world 926299 went from 104 caribou, 40 muskoxen, 39 cranes and a bear among them to 12 caribou,
12 muskoxen and one bear at the shore. Over 250 land worlds no hunter stands within 63 units of a herd.

To look for: whether the worlds that were full now look thin.

## 4. What the herds eat in winter

The owner asked of a frozen tundra what the animals on it eat. Where a herd grazes in snow, the snow is scraped away in
patches and the lichen and sedge under it show; muskoxen stand on ground the wind has blown bare. An animal lowers its head to
a patch, not to plain snow.

Done when: in three worlds under snow, every animal with its head down stands at a patch; a patch is drawn on and wears off
slowly, so that none appears or goes in less than five seconds; the picture scan stays under 4 and a frame costs no more than
0.5 ms more.

## 5. Four-legged animals worth a closer look

The owner found the animals not nice enough to show off, and of a recording that evening said the bison looked very bad, and
the walking too. Each build reads as its kind through the lens from the side, from the front and from above: its own outline,
legs with joints and weight, a head that is more than an oval.

2026-12-14: rebuilt in `beasts.js`. Twenty frames by genus in place of one stick figure; the body painted as masses with
edges, not soft dabs; feet that stay where they are put while the body travels over them. Planted feet slide 0 over 115
seconds for seven animals; acceleration under 0.5 m/s², turn at most 0.45 rad/s (it was 1.3). Seed 30 at 1280x960: a frame
9.5 to 10.4 ms with every animal of the world, 8.0 with none. The frame before the change was not measured, so "no more than
1 ms more" is not shown. Picture scan 1.9. About 30 kinds were looked at side by side, standing, walking and grazing.
The owner's first word on it: an awesome job. The weakest were mended the same evening: the elephant (legs as columns on
flat feet with nails, a trunk that grows from the face, an ear set on with a crease) and the tiger (no two stripes alike,
rings on the tail). The elephant's ear is still hard to tell from its head.

To look for: each kind in motion through the lens. Through the eye's own lens a bison stands about 70 px high and is seen
from above: whether that is close enough to be worth the detail.

Done when: the owner says so, kind by kind. A frame on seed 30 costs no more than 1 ms more.

## 6. Waders worth a closer look

Cranes, herons, storks, flamingos and the small waders of the shore are thin strokes through the lens, and their legs swing
over feet that slide. This step was "Birds and waders"; it is the waders alone now, because each way of moving (wading,
floating, flying) is a piece of work of its own, as the four-legged ones were: the birds are steps 11 and 12, the turtle
step 14.

A frame for each build (crane, heron, stork, flamingo, ibis, small wader): the line of the back, how the neck is carried
and how it folds, the leg with its joint that bends backward. Two feet that stay where they are put, a slow stalk, a neck
that reaches down to feed.

Done when: planted feet slide 0; the owner finds each build good through the lens, standing, stalking and feeding. A frame
in a wetland (seed 29) costs no more than 0.5 ms more.

## 7. A sea that is not empty at true size

At true size a fish reads only within 10 to 25 units. Fish of 24 px or more on the reef stayed at about 4 (12 when enlarged);
the lens never looked closer on reef 14 in 400 seconds, because small fish that travel are too fast to follow calmly. The deep
came out lower after the schools were moved, and it was not found out why.

Ways to try: the eye passes lower and nearer to the reef; a school that swims along with the eye for a stretch; the lens on a
cloud of hovering fish.

Done when: on seeds 14, 5 and 48, averaged over 400 seconds, 8 fish or more stand at 24 px in the wide view, or the lens shows
a school at least once; the turn times the lens stays under 8 °/s.

## 8. A closer look in every world on land

In a mangrove wetland (seed 29) and on a small coral island (seed 3) the eye never looked closer: no herd stood within reach
and clear of trees.

Done when: over 20 land seeds, the eye looks closer at least once in every loop.

## 9. Herds stand where their food grows

"Lean" is one number for a region. A herd should stand on what it eats: grazers on grass and not on rock or sand, browsers at
the shrubs, waders where the water is shallow and still.

Done when: over 100 land worlds, nine herds in ten of grazers stand where the ground is grown.

## 10. Every region's kinds in their season

Only the tundra's winter was checked. Each region's list is read against its seasons: which birds are away, which animals
sleep the winter (bears, marmots).

Done when: every region has been gone through, and no kind is listed in a season it is not there.

## 11. Birds on the water worth a closer look

Ducks, geese, swans, grebes, pelicans, gulls at rest. A frame for each build: how low it floats, the line of the neck, the
bill. They turn slowly, paddle on, dip the head or up-end to feed; the water takes a mark where they pass.

Done when: the owner finds each build good through the lens. No bird turns faster than it travels.

## 12. Birds in the air worth a closer look

Flocks and the large birds that soar. A wing with its bend, that beats or is held as the kind does: a goose rows, a gull
glides between beats, a vulture holds its wings up in a shallow V, a crane flies with neck and legs stretched out. A flock
keeps its own shape (a line, a V, a loose cloud).

Done when: seen from below and from the side through the lens, a goose, a gull, a crane and a vulture can be told apart by
outline and by how they fly, and the owner finds them good.

## 13. Fish, family by family

A frame for each family: the outline of body and fins, where it bends when it swims (an eel all along, a tuna at the tail
alone, a wrasse rows with its breast fins), its marks. Schools that turn together.

Done when: from the side and head-on, on a reef, in kelp and in the deep, the owner finds each family good. A frame on reef
14 costs no more than 1 ms more.

## 14. Turtles, rays and jellyfish

The detail they were given on 2026-12-14 was never looked at. A turtle rows with its front flippers, a ray's wings travel
as a wave, a bell pulses and its arms trail after.

Done when: each has been looked at through the lens and the owner finds it good.

## 15. Whales and dolphins

What shows above the water: a back that rolls, a fin, a blow, flukes that lift before a dive; under water the whole animal.
Each kind by its own back, fin and blow.

Done when: the owner finds them good, at the surface and under it.

## 16. Trees and shrubs, form by form

The plants reworked the way the animals were: a frame for each form and genus (how the trunk divides, where the crown
carries its mass, how the boughs hang), painted as masses with light and shade, looked at side by side in a row, near, in
the middle distance and far off. A tree does not walk; what is measured is that it is drawn on without a pop and sways
without flicker.

Done when: for each form (round, pine, spire, birch, palm, umbrella, baobab, bamboo, cactus, column, wands, shrub) the owner
finds it good near and far. A frame in a mangrove wetland (seed 29) costs no more than 1 ms more, and no world has more
plants than now.

## 17. Grass, reeds, flowers, and what grows under water

The ground cover in the same way: grasses and reeds by their habit, flowers and cushions by their shape and how they stand
together, corals, kelp and sea grass under water.

Done when: near the eye and through the lens the owner finds each kind good; the frame costs no more than 1 ms more.

## 18. The eye begins at the world's best place

The owner asked for a better place to begin in each world, one that shows the beauty of the world and of what grows and
lives in it. Now the loop begins at a chance point (`start` in `track`, `world.js`), and the first picture may be open water or
bare ground. The world picks its own beginning: of the places along its loop, the one where the first picture holds the most
of it: land and sky both, plants near and far, and the ground of a herd, a flock or a school in view. It is chosen from the
seed, in `world.js`, so the same seed still begins at the same place.

Done when: over 50 worlds, land and under water, the first picture has plants in the near ground and the ground of at least
one group of animals in view, and is neither mostly water nor mostly sky; the owner finds the beginning of ten worlds in a
row good.

## 19. An eye that goes where it is steered

The owner asked that those who watch can move through the world themselves. Now a drag turns the head and no more.

The owner's choices, 2026-12-14:

- **A, W, S, D** move the eye left, forward, back and right, anywhere within reach of the land (`W.reach`).
- **The arrow keys** turn the head left, up, down and right, as a drag does now.
- **The list gets another key**, since W is taken: L for "Who lives here", and in step 21 G for "What grows here".
- **A steered eye goes a bit faster than the loop**, or steering takes too long.
- **When the steering stops, the loop goes on.** The eye joins its loop again and carries on round it.

A steered eye is still a calm one: it gathers speed and loses it slowly, also when a key is hammered, keeps its height over
ground and trees by itself as on the loop (there are no keys for up and down), stays under the surface under water, and
never jumps.

To settle when building: how much faster. The loop goes 2.8 units a second and a world is up to 330 across, so a crossing
takes two minutes; at 8 units a second it takes 40 seconds. And how long after the last key the eye waits before it goes
back: the head waits five seconds now.

Done when: every place within reach can be come to; a steered eye goes no faster than 8 units a second, and its
acceleration stays under the 6 units/s² `/check` allows the loop, with no single step that stands out; the way back to the
loop has no jump in place, height or gaze. `README.md` and the `check` skill name the new keys.

## 20. More skies: weather, the height of the sun, night

The owner asked for more skies of their own: for kinds of weather, for where the sun stands, different by chance for each
world, and perhaps nights with a moon and stars. **To be run in a session of its own, with model Fable on high effort.**

Now there are six looks on land (`LOOKS` in `paint.js`: golden, rose, silver, ember, jade, azure), all with a low or middling
sun and fair weather; a world mixes two of them and has more or less cloud (`W.light` in `world.js`). To add: a high noon, a
sun low behind the eye and one before it; a grey sky, mist that lies in the low ground, rain that falls far off, a sky
before a storm, snow that falls; night with a moon in one of its shapes, stars, and the land lit by them. Which sky a world
has comes from its seed, and from its region and season: no snowfall in the tropics, a sun that stays low over the tundra.
Under water the sky shows as the light that comes through the surface.

Every colour of a new sky comes from the world's light, as the rules say, and nothing in it may flicker: stars that do not
sparkle, rain as soft strokes and not as dots that jump. A night has to be one that could be: which animals are about in
the dark belongs to step 10.

Done when: each new sky has been looked at by the owner, in two regions; over 100 land worlds no one look takes more than
a quarter of them; the picture scan stays under 4 in every sky; a frame costs no more than 0.5 ms more.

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

To settle when building: how long the pause is (the eye looks closer at a herd for half a minute now); which of a kind's
groups or plants is chosen (the nearest, or the one that stands clearest).

Done when: at 1366x768 each list fits without scrolling; every name that can be clicked brings one of its kind to at least
60 px on the picture; on the way there and back the eye keeps to the numbers of a steered eye in step 19, and the turn
times the lens stays under 8 °/s; the list goes away when the mouse rests, as now.

## Later, perhaps

- Herds that lift their heads, or move off, when a hunter comes near.
- A dark blob with white marks in the owner's picture of the tundra (world 926299) was never explained.
- A key to keep the eye from looking closer, for those who want the wide view only.
- Tall grass close to the eye, in front of the long lens.
- The owner, 2026-12-14: the rule for speed could be changed, for much more detail and abundance of plants and animals if the
  machine allows it. A frame takes 8 to 10 ms of 33; the picture is held to 1.5 megapixels (`resize()` in `paint.js`), plants
  to 10000 and animals to 900 a world. Measure on the owner's laptop first.
