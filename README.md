<img src="pictures/logo.png" width="180" alt="The logo: sky, evening glow, a low sun and land, one brush stroke each">

# Landskip

**[Look at it in your browser](https://klaboukes.github.io/Landskip/)**: nothing to install. It needs WebGL 2, and is happiest on a computer with a graphics card.

[![A maple wood in autumn colours by a lake with swans, painted in rough strokes](pictures/maple-season.jpg)](https://klaboukes.github.io/Landskip/#21)

A painted world: a picture to leave open and look at now and then. It paints a small world in rough brush strokes: a sky, a sea, gentle land,
the trees and flowers of one region of the Earth, and the animals that live there. A slow eye drifts round it, and now and
then leaves its way a little for a herd, or for waders in the shallows: it goes to a place from which they stand clear of the
grass and the trees, looks closer, and drifts back. Some worlds lie under water: a reef, a kelp forest, the deep. There it
swims over to a fish that hovers at its coral, a turtle or a cloud of small fish over the reef.

<table>
<tr>
<td width="50%"><a href="https://klaboukes.github.io/Landskip/#26"><img src="pictures/prairie-winter.jpg" alt="Bison in the snow beside a winding water under a pink sky"></a><br>Prairie potholes, winter, last light: <a href="https://klaboukes.github.io/Landskip/#26">world 26</a></td>
<td width="50%"><a href="https://klaboukes.github.io/Landskip/#102"><img src="pictures/tundra-summer.jpg" alt="Caribou grazing among flowers on the tundra"></a><br>Open tundra, brief summer: <a href="https://klaboukes.github.io/Landskip/#102">world 102</a></td>
</tr>
<tr>
<td width="50%"><a href="https://klaboukes.github.io/Landskip/#30"><img src="pictures/savanna-night.jpg" alt="Umbrella thorns and elephants by a river under a half moon"></a><br>Delta in the grasslands, a half moon: <a href="https://klaboukes.github.io/Landskip/#30">world 30</a></td>
<td width="50%"><a href="https://klaboukes.github.io/Landskip/#38"><img src="pictures/coral-reef.jpg" alt="A school of batfish over corals and barrel sponges"></a><br>Coral reef, bright shallows: <a href="https://klaboukes.github.io/Landskip/#38">world 38</a></td>
</tr>
<tr>
<td width="50%"><a href="https://klaboukes.github.io/Landskip/#20"><img src="pictures/desert-spring.jpg" alt="A desert shore in flower under a violet sky"></a><br>Desert shore, desert spring, last light: <a href="https://klaboukes.github.io/Landskip/#20">world 20</a></td>
<td width="50%"><a href="https://klaboukes.github.io/Landskip/#12"><img src="pictures/alpine-autumn.jpg" alt="Dark spruces and red maples in a golden evening mist"></a><br>River in the foothills, autumn: <a href="https://klaboukes.github.io/Landskip/#12">world 12</a></td>
</tr>
</table>

Each picture is a link to its world.

*Landskip* is the old English spelling of landscape, from the Dutch *landschap*: a painters' word, for the picture and not the land.

Every world comes from one number, its seed. The same seed always gives the same world: the same land, light, season, plants
and animals in the same places. A new seed gives another world. The eye goes round each world on a loop of its own, and begins at the place
on it where the first half minute shows the most: land, sky and water, plants near and far, flowers, and a herd, a flock or a
school. Where the loop shows no animal on the ground at all (a coral island, whose waders stand on the shore), the world begins
beside a herd instead, and the eye makes for its loop from there. Some worlds open on a high, wide view and others low over the
grass, as the seed has it; and now and then, where the land is open, the eye comes down from the one to the other and rises again before
the trees. `?view=low` or `?view=high` in the address (before the `#`) gives every world of that visit the one opening, where it has room for it.

## Running it yourself

It needs a web server, because browsers do not load modules from a file.

```powershell
python tools/serve.py
```

Then open http://localhost:8765/ in a browser.

## Using it

Move the mouse to see the name of the world and the buttons; they go away again when the mouse rests.

| Key or action | What it does |
| --- | --- |
| N | A new world. It is unlike the last ones: none of the last six regions, and not the shape of the last two |
| O | Go on to another world by itself after the eye has gone its loop round once (the standard, remembered), or stay in each world. It waits until the eye is back on its loop, nothing is steered or held, and the mouse rests |
| W, A, S, D | Fly ahead, left, back and right from where the eye looks: look down and W goes down, look up and it climbs. The eye is taken over right where it is, with its height and its lens, also in the middle of a closer look. It can go down to half a metre over the ground or the water and right up to an animal; it is kept out of the ground and the trunks, and goes slower near the ground. Eight seconds after the last key it goes back to its loop |
| E, Q | Straight up, straight down |
| Scroll wheel | Draw the lens in, up to ten times, or open it. While the eye looks at a kind whose name was clicked, or at one of its own choice, it goes on looking; else it stays where it is, as after the other keys |
| Arrow keys | Turn the head: left, right, up and down |
| L | Who lives here: the animals of this world |
| G | What grows here: its plants (under water its corals, sponges and sea grass too, and what sits on the floor among them) |
| A click on a name in either list | The eye goes to one of them for a closer look, and then back to its loop. A click on the same name while it looks takes it on to another of that kind |
| The mouse on a name | A card beside the list: its scientific name, something worth knowing of the kind, and whether the eye can go to it |
| H | The keys, in a panel; a line in it can be clicked instead. A click anywhere, or Esc, puts an open panel away |
| Space | Hold the eye still, or let it drift again. An eye that is held can still be steered, and stays where it is left |
| F | Full screen |
| R | 30 or 60 frames a second; 30 is the standard, 60 is for a machine with power to spare, and it is remembered; the rate stands in the panel of the keys, and under the world's name when it is not 30. `?fps=60` in the address sets it for one visit |
| Drag | Look round; the eye finds its own way back after a few seconds. While it looks closer at something by itself, dragging takes it over where it is |

On a phone or a tablet a tap shows the buttons and dragging looks round. A click or a tap on a name sends the eye, puts the list away and shows the card of that kind over the buttons. "More" holds
what the keys do elsewhere: hold the eye, full screen, 30 or 60 frames a second.

The keys that steer are meant by their place on the keyboard: on a French one W, A, S, D and Q are Z, Q, S, D and A.

**Where a click on a name takes the eye.** It picks one of the kind that is near and stands clear, travels there at the speed of a steered eye, comes down to about its
height at a place with nothing in the way, and the lens draws in. It looks for a quarter of a minute and goes back. Beside a school of fish, a turtle or a ray it swims along; a
whale it waits for, as long as that stays under; birds in the air it meets where they will pass. W, A, S, D, E or Q on the way, or while it looks, takes the eye over as it is, and another name sends
it there instead. Space stops it on the way, and goes on; pressed while it looks, it stays and watches for as long as you like. An eye that was held
when the name was clicked goes there and is held there. The mouse and the arrow keys look round meanwhile; after a moment the eye turns back to what it was sent to. A pale name cannot
be clicked: no place was found from which one of that kind shows well (it is tried in the first seconds of a world). The kind the eye is at, or on its way to, is marked in its list.

The seed is in the address after `#`, so a world can be kept or passed on as a link. The last world opens again next time.

A world's sky comes from its seed. To look at one sky on any world, `?sky=night` in the address (before the `#`) gives every world of that
visit that sky: `fair`, `before`, `behind`, `noon`, `grey`, `mist`, `rain`, `storm`, `snow` or `night`; `night:half` also names the moon
(`crescent`, `half`, `gibbous`, `full`).

## What there is

Fourteen regions: boreal lake country, temperate woodland, savanna, coral island, Mediterranean shore, desert shore, Arctic
tundra, the hills of Japan, prairie, the Alps, the mangroves of the Sundarbans, and three under water: a coral reef of the
Coral Triangle, a kelp forest off California, and the blue deep over a seamount of the Azores. Each has its seasons, its own
trees, shrubs, grasses and flowers, and its own animals: herds that graze, birds in flight, waders in the shallows, swans and
ducks on the water, whales and dolphins out at sea; under water corals, sea fans and kelp, schools of fish, rays, turtles and
jellyfish. All of them are real species; `src/world/nature.js` is the list. A tree grows as its kind does: an oak's broad crown on crooked limbs, a beech's tall
egg, a birch's white trunk under leaf that hangs, a Scots pine's clouds of needles high on a bare trunk, a stone pine's dome, a spruce's
cone, an umbrella thorn's flat layers, a baobab's bottle; each crown a few masses of leaf, lit on the side the sun is on, and in winter its
limbs and twigs. A coconut palm leans and bows up to a head of feathers that hang, a fan palm wears a skirt of its dead
leaves, a doum palm forks; bamboo stands in clumps with its leaf in sprays; a saguaro lifts its arms, an organ pipe rises in many stems, a
prickly pear sprawls in pads; and a shrub has the habit of its kind: a dense dome, a cushion on the ground, arching canes, a thorn's open
layers, a broom's green rods, a mangrove on its roots. Near the eye, and through its lens, the meadow comes apart into its plants: tussocks with their seed
heads, poppies and daisies on their stems, spikes of lupine and foxglove, beds of reeds and papyrus. Herds stand where their food grows: grazers on the grass, not on
the sand or the rock, browsers among the trees and shrubs, boars in the wood, and waders in still shallows where no surf runs. No herd stands on top of another of its kind.
A moose or a deer stands at a shrub with its mouth in the leaves, a giraffe reaches up into a tree. A fox stands still, listening, then leaps and comes down
nose first on a mouse. When a lion or a wolf comes near, the heads of a herd come up, and if it comes nearer the herd walks off. Swans and Egyptian geese graze
on the grass by the water, and a V of geese or cranes now and then comes down, grazes for a few minutes, and goes up again. A flamingo sleeps on one leg, its head on its back.
In a hard winter the lakes are ice, with snow on it; on the prairie and in the Alps the middle of a deep lake or a river stays open. A coral island has the birds of one ocean:
the Caribbean, or the South Seas.
A world takes some of its region's kinds: about eight trees
and shrubs, six grasses and flowers, a few kinds that cover the ground (mosses, clover, daisies, crowberry) and ten animals, each only in the seasons it is really there: in winter the bears and marmots
sleep, the cranes, most geese and ducks have flown, and the whales of the polar sea have gone out to the ice edge.
The herds that stay graze where they have scraped the snow away with a
hoof, and the lichen and the sedge under it show; muskoxen graze where the wind has blown the ground bare. A hare crouches over its long hind legs, hops, and sits up to look about, the mountain hare white in winter; a marmot sits bolt upright on
its haunches; macaques and baboons sit down where they rest, hands on their knees. Waders stalk through the
shallows on feet that stay where they are put, and reach down to feed: a heron watches the water and strikes, a
flamingo sweeps its bill upside down, an ibis probes; cranes in snow feed where the ground is blown bare. Birds on the water ride as low as
their kind does and steer like boats: swans and dabbling ducks tip up, their tails in the air, divers, loons, grebes and coots go
under and come up a little way on, pelicans scoop; a soft wake opens behind them and rings go out where they dive. A duck beside her drake is
brown and mottled, each kind's in her own way: the eider barred, the goldeneye with a brown head, the long-tailed duck with a dark cheek. Birds in the air fly
as their kind does: geese row on in a V, pelicans sail low in a line and each beats its wings when the one before it did, gulls
glide between a few beats on wings bent at the wrist, crows row on broad wings with spread fingers, swifts, swallows and starlings wheel in a loose cloud, storks and flamingos fly
with neck and legs stretched out, and so do cranes, high up in a V, in the spring and the autumn of the north, when they travel; vultures, eagles and buzzards circle on the warm air, banking into the turn, the long feathers at
their wing tips spread like fingers, a vulture's wings held up in a shallow V, a turkey vulture rocking. A wing goes down slower than
it comes up. Each animal goes at the pace of the real one: a bison walks at 1.5 m/s and an elephant at 1.3, a crane takes two steps a second with its head held still in the air
for the first part of each, a mallard paddles at half a metre a second, a greylag flies at 17 m/s and beats its wings four times a second, a sardine cruises at 0.8. Only the small
birds are held back: a starling's wings beat three times a second, not eleven (`tools/paces.mjs` prints every kind's pace and beat beside the true one). Under water a
turtle rows with its front flippers and steers with its hind ones, and where the floor is near one now and then settles on it to
rest, a green turtle grazing in the sea grass; rays fly on wings that rise and fall in a wave, sail between beats and lean into
their turns; a jellyfish's bell closes quickly and opens slowly, lifting it a little each time, and its arms and threads trail after.
Out at sea a whale comes up to breathe a few times and dives: its back rolls through the surface from the head to the tail, each kind
by its own back, fin and blow: a humpback's knobbly head, small fin on a hump and bushy blow; a fin whale's long back, its fin far back
and a tall straight blow; a minke's small faint one; a gray whale's mottled back with knuckles instead of a fin and a blow shaped like a
heart; a bowhead's broad smooth back and a V; a beluga's white back and a narwhal's mottled one, with no fin, and a small puff. A blow
rises in a moment, hangs and drifts off on the wind. Before a deep dive the back arches, and a humpback, a gray whale and a bowhead lift
their flukes out of the water as they go down, a humpback's ragged along their edge. Dolphins roll through the surface with their fins, and some leap clear, a spinner turning
over in the air, and fall back with a splash that is gone in two seconds. One that swims just under the surface shows through the water as a dark shape before it comes up; a porpoise rolls quickly with its small fin, an Irrawaddy dolphin slowly with its round head. Each fish is built on the frame of its family, with its own fins, tail and marks, and bends where its family bends: a tuna at the
tail alone, a jack in its rear half, a shark along most of its body; wrasses, damselfish and tangs row with their breast fins, a sea
lion flies with its fore flippers, a whale and a dolphin beat their flukes up and down. A school weaves as one, each fish turning where
the one ahead of it turned; fish that hover over a coral swim to a place, hang there a while with their fins working, and go on.
Barracuda, jacks, batfish, bannerfish, blacksmith, halfmoon and opaleye slow to a drift when the eye comes near, as they do round a
diver, and go on again once it has gone.

A world also has a sky, from its seed, its region and its season. The sun may stand low before the eye, so that the land is dark against it and the grass glows where the light comes through,
or low behind it, or high at noon over short shadows and heaped clouds. The sky may be closed and grey, with a soft light and hardly a shadow;
mist may lie in the low ground, the crowns of the trees standing out of it; rain may fall far off, in veils under a bank of cloud; a dark bank
may stand over land that is still in the sun, before a storm; and where snow lies, snow may fall. Or it is night: a moon in one of four shapes,
stars that do not twinkle, a path of light on the water, the land in the moon's silver-blue. No snow falls in the tropics; the sun stays low
over the tundra, which has no night in its summer and a long one in its winter. Under water the sky shows as the light that comes through the
surface: the slanting gold of a low sun, the even light of a grey day, a moon's.

A world also has a shape, and a region has the shapes that suit it:

| Shape | What it is |
| --- | --- |
| island, bay, lakes, archipelago, atoll | Land with the sea all round |
| coast, delta | A shore with the land behind it; in a delta a river parts into arms |
| plain, hills, river, wetland | Meadows with ponds, rolling hills, a river through its meadows, as much water as land |
| valley | A valley floor with mountains standing round it, snow on the tops |
| reef, bank | Under water: coral heads on a sandy floor, or a rise of the sea floor |

In all but the first row the land goes on past what the eye visits, to the horizon. In the Alps a chain of mountains stands there,
far behind the pastures and the rivers of the foothills.

## The files

| File | What it holds |
| --- | --- |
| `index.html`, `src/main.js` | The page and its style, the keys, and when the eye looks closer by itself |
| `src/ui.js` | What lies over the picture: the light glass of the buttons and panels (dimmer in a night world), the two lists as a strip at the side, each with the label of one kind on top, and the card of a name that was clicked |
| `src/sketch.js` | A kind's portrait for its label: a few strokes on the page, from the kind's own build and pigments |
| `src/eye/eye.js` | The eye: the loop it goes, how it is steered off it, keeps its height and clear of what stands in its way, and finds its way back; and how it goes to a place it is sent to |
| `src/eye/visit.js` | What a click on a name does: which one of the kind the eye goes to, the place it looks from, how far the lens draws in, and how it keeps with what moves. The eye's own closer look goes by the same finding, calmly: `OWN` says how far and how often |
| `src/eye/sight.js` | What stands between the eye and a thing: the land, a tree, a kelp, a coral, the grass |
| `src/world/world.js` | A world from a seed: its shape, land, light, season, where each plant and animal is, the loop the eye goes and where on it the eye begins, and its sky (the weather, where the sun stands, or a night) |
| `src/world/nature.js` | The regions, the shapes their worlds can have, their weather, and their plants and animals |
| `src/world/lore.js` | Something worth knowing of every kind, a line each, for its card |
| `src/paint/brush.js` | The brush: every mark is one stroke, drawn by one shader |
| `src/paint/paint.js` | Sky, land, water, light, the weather (the moon and the stars, rain far off, falling snow), and the picture as a whole |
| `src/paint/peaks.js` | The mountains far off round the gentle land of the Alps |
| `src/plants/flora.js`, `src/animals/fauna.js` | Where the plants are painted and how far off they let their strokes go; how the animals are moved and painted |
| `src/plants/trees.js` | The trees with a crown (broadleaf trees and birches, pines, spruces and firs, umbrella thorns, the baobab): the frame of each genus, how its trunk divides, where its crown carries its mass and how its leaf hangs, and how it is painted as masses of leaf on limbs |
| `src/plants/shrubs.js` | The plants that carry no crown on a trunk (palms, bamboo, cacti, cypresses and the boojum, the ocotillo, shrubs): the frame of each genus, a palm's stems and fronds, a cactus's arms, branches or pads, a shrub by its habit, and how each is painted with the hand of `trees.js` |
| `src/plants/herbs.js` | The low growth of the land (grasses, reeds, flowers, cushions): the frame of each habit, a tussock, the turf it stands in (two marks of leafage, so that a meadow closes) and the head its grass carries, a reed with its plume, a daisy, a poppy, a bell, a spike, an umbel on its stem, a pad on a stone, and how each is painted in single touches from far and petal by petal through the lens |
| `src/plants/sward.js` | The ground close to the eye, within some 30 metres, down to the water: sprays of short grass that lean in patches and single blades from near by, wet sand and what the water leaves (on the sea a ribbon of weed and shells, on a lake old reed), driftwood, cobbles, a fallen branch, cones, grit, old leaves and twigs under the trees, pebbles that lie gathered in stretches and along the water, dry stalks where little grows, all of it dark in the shadow of a tree, single heads of the flowers that have their field there |
| `src/plants/seabed.js` | What grows under water, and what sits on the floor there (corals, sea fans, whips, sponges, anemones, kelps; sea grass, coralline crusts, clams, sea stars, urchins): the frame of each growth form, and how each is painted, a mound by touches that lie on its skin, a kelp by how it carries its blades |
| `src/animals/beasts.js` | The four-legged animals: the frame of each kind, how it walks with its feet on the ground, trots, gallops and swims with its head up, how it is painted |
| `src/animals/waders.js` | The waders (cranes, herons, storks, flamingos, ibises, the small waders of the shore) and the big birds that walk the plains: the frame of each kind, how it stalks and feeds, how it is painted |
| `src/animals/swimmers.js` | The birds on the water (swans, geese, ducks, loons, grebes, coots, pelicans): the frame of each kind, how it paddles, feeds and dives, how it is painted where it meets the water, and the wake it leaves |
| `src/animals/fliers.js` | Birds in the air (geese, gulls, terns, swifts and starlings in flocks; vultures, eagles, storks and the others that soar): the frame of each kind, its wing and how it beats or is held, the shape a flock keeps, how each is painted |
| `src/animals/gliders.js` | Turtles, rays and jellyfish: the frame of each kind, how a turtle rows, a ray flies and a jellyfish pulses, how each is painted |
| `src/animals/whales.js` | Whales and dolphins: the frame of each kind (its back, its fin, its head, its flukes), how it comes up to breathe, rolls, blows, leaps and dives along a way in the water that its whole body follows, and how it is painted above the water and under it |
| `src/animals/fishes.js` | Fish, and the seals, sea lions, whales and dolphins that swim under water: the frame of each family, where it bends as it swims, how a school weaves and a hovering fish keeps its place, how each is painted with its marks (whales and dolphins in `whales.js`) |
| `pictures/logo.png`, `pictures/favicon.png` | The logo, and the same cut closer for the browser tab; `tools/logo.html` paints it with the project's own brush |
| `pictures/` | The pictures in this file, and `preview.jpg`, which a shared link shows (`index.html` names it) |
| `vendor/` | three.js and two fonts |

## Thanks

The look grew from ["Oil paint"](https://patch.gg/blendi/oil-paint) by Blendi Byl: a three.js scene painted as brush strokes pinned in the world, not a filter laid
over a rendered picture. An early study for this project ran on that painter (MIT); the brush here was then written from scratch.

## Licence

Copyright (C) 2026 Klaboukes. Landskip is free software under the GNU General Public License, version 3 ([LICENSE](LICENSE)): you may use it, study it, change it
and pass it on, and who passes on a changed version gives its source along under the same licence. It comes without any warranty.

The name Landskip and its logo say which version is this one. Under section 7(e) of the licence no right is given to use them as the name or the mark of another version.

What is in `vendor/` keeps its own licence: three.js is under the MIT licence, the two fonts under the SIL Open Font License. Their texts lie beside them.
