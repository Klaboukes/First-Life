# Roadmap

What First Life is for: a painting to have open beside your work for a whole day, and to come back to the next morning.

This is the plan that came out of the review of 10 December 2026, with the owner's own wishes of that evening (12 and 17 to 23), cut into increments. Each one can be finished, looked at and landed by itself. `/roadmap` does the next one, `/roadmap 4` a particular one, `/roadmap status` says where things stand.

## Where it stands

The numbers are names, not an order: the table is worked from top to bottom, and its Status column is the only place where status is kept. Status is `to do`, `busy`, `look` (built, waiting for the owner to look at it), `done` or `dropped`.

| # | Increment | Size | After | Status |
| --- | --- | --- | --- | --- |
| 5 | [The game on the front page](#5-the-game-on-the-front-page) | small | | done |
| 16 | [A shorter CLAUDE.md](#16-a-shorter-claudemd) | small | 5 | done |
| 1 | [Fewer captions](#1-fewer-captions) | small | | look |
| 2 | [The world waits for you](#2-the-world-waits-for-you) | small | | look |
| 3 | [The day has an end](#3-the-day-has-an-end) | medium | 2 | look |
| 4 | [A new world in the morning](#4-a-new-world-in-the-morning) | medium | 2, 3 | look |
| 6 | [Longer shots, fewer dives](#6-longer-shots-fewer-dives) | small | | look |
| 7 | [Life sooner](#7-life-sooner) | medium | | look |
| 17 | [Steering that feels good](#17-steering-that-feels-good) | medium | | look |
| 18 | [Click a creature](#18-click-a-creature) | medium | 17 | look |
| 19 | [An interface that belongs in the painting](#19-an-interface-that-belongs-in-the-painting) | large | 18 | look |
| 12 | [Under water, without an edge](#12-under-water-without-an-edge) | large | | look |
| 23 | [Reefs and shallows](#23-reefs-and-shallows) | large | 12 | look |
| 8 | [Shuffle rolls the whole planet](#8-shuffle-rolls-the-whole-planet) | small | | look |
| 21 | [Green ground](#21-green-ground) | medium | | look |
| 22 | [More kinds of life](#22-more-kinds-of-life) | large | 21 | look |
| 9 | [Every world its own cast](#9-every-world-its-own-cast) | large | 7, 22 | look |
| 10 | [Every world its own colours](#10-every-world-its-own-colours) | medium | 9 | look |
| 11 | [Nothing in front of the lens](#11-nothing-in-front-of-the-lens) | small | | look |
| 20 | [Volcanoes that make land](#20-volcanoes-that-make-land) | large | | look |
| 14 | [Planets of different shapes](#14-planets-of-different-shapes) | medium | 8 | look |
| 13 | [Light that moves through the day](#13-light-that-moves-through-the-day) | large | 3 | look |
| 15 | [An album of worlds](#15-an-album-of-worlds) | medium | 4 | look |
| 24 | [Animals Earth knows](#24-animals-earth-knows) | large | 22, 9 | look |

After increment 4 it is worth having the game open for one real working day before going on. Everything below was measured or looked at in steps in the preview pane; how the motion feels over hours is something only that can tell.

## What the review found

| Question | Answer |
| --- | --- |
| Is it beautiful? | Above water, yes: the sunsets, the shores, the strange trees. Under water, no. |
| Is it relaxing? | Mostly. The camera is nearly still about 80% of the time, but changes shot every 45 seconds. |
| Does it flash? | Only where the eye goes through the surface of the water, 24 times an hour. Meteors, eruptions and storms are gentle. |
| Does it distract? | Yes: 36 captions an hour, 40 to 60 in the second half of the day, half of them about a lineage that died out. |
| Does it satisfy? | Not yet. Nothing to see for over two hours, then almost everything in hours 3 to 5, and no ending. |
| Would you come back tomorrow? | No. Yesterday's world is over, nothing new happens in it, and no new one is offered. |

What is good and stays: the painted look, the gentle land, the order of plants before animals, the hidden controls, 30 frames a second, the rule that nothing pops.

### The numbers to beat

Worlds at default settings, an 8-hour story. `node tools/harness.js day` and `alike` print the first five; the rest comes from `tools/watch.js` in the browser (55 minutes in four watches: No. 11211 at hours 2 and 7, No. 33633 at hour 5, No. 18685 at hour 7). The camera's rows were taken again that day, after `watch.js` was found to let the world stand still while it watched: 65 shots and 17 trips were too few.

| Measure | On 10 December 2026 | Goal |
| --- | --- | --- |
| Hours until something with a body can be seen (earliest / middle / latest of 10) | 2.1 / 2.7 / 2.9; 0.57 / 0.62 / 0.65 after increment 7 | middle under 0.7 |
| Captions an hour | 35.9, of which 52% lineages that are gone; 4.7 and none after increment 1 (chapters' legends now counted; the busiest single hour still has 11) | 8 at most |
| Worlds with a mass dying in the last hour | 1 of 10; 0 of 20 after increment 3 | 0 |
| Kinds two worlds have in common at the end (middle of all pairs of 12) | 60%; 64% after increment 7; 57% after 22; 22% after 9 | under 35% |
| Kinds that nearly every world has at the end | 29; 35 after increment 7; 36 after 22; 1 after 9 | 8 at most |
| Shots an hour | 80; 28 after increment 6 (25 to 32 in a watch) | 25 to 30 |
| Times an hour through the water's surface | 24; none after increment 6 (1.7 in the hours of the first firsts, two dives in 2.4 hours); 5.4 since increment 12 lets it dive again, about twice an hour | 2 at most |
| Largest change of brightness in two seconds (of 255) | 75; 24 of the camera's doing after increment 6, but more (42, 73) when an animal flies past right before the lens, which is for increment 11 | under 25 |

## The increments

### 1. Fewer captions

**What you will notice:** text comes up a few times an hour, and it is worth reading.

**Why:** `updateHud` in `game.js` puts every line of the chronicle except the chapters' own on the picture for 15 seconds. In a late world that is one nearly every minute.

**What to do:**
- On the picture: new chapters, firsts of weight 3, changes of the air, meteors and eruptions of magnitude .6 and up, mass dyings. Everything else goes to the field notes only.
- At least five minutes between two captions, except for a chapter or a mass dying. A caption that has to wait longer than a few minutes is dropped, not queued.
- The line that comes with a visit of the camera (`sh.beat.text` in `auto`, `text` in `startVisit`) follows the same rule.
- Keep the rule in one place that `tools/harness.js day` can use too, so that it goes on counting what is really shown.

**Done when:** `day` gives 8 captions an hour at most, none of them about a lineage that is gone, and the chronicle still has every line.

### 2. The world waits for you

**What you will notice:** close the page at any time and the world is where you left it.

**Why:** a closed page catches up on return, up to one whole story. Stop at three in the afternoon and the rest of the story happens at night, unseen. This changes an earlier decision.

**What to do:**
- `resume` in `game.js` no longer adds the hours since the save.
- A hidden tab on a computer that is on still catches up: that is a tab behind your work, and the same day. A computer that was asleep does not. A timer that goes on ticking in a hidden tab tells the two apart; the jump that `frame` sees (`real`) does not.
- The line "The world moved on while you were away" stays for the hidden tab. The sentence at the foot of the setup screen, `README.md`, `CLAUDE.md` and `ARCHITECTURE.md` say what is true now.

**Done when:** a save whose `wall` is sixteen hours old opens at the tick it was saved at; a tab that was hidden for twenty minutes has caught up; a gap made to look like sleep is not caught up.

### 3. The day has an end

**What you will notice:** the story closes calmly, with a last look at the world you watched grow.

**Why:** at 100% the interface says "Beyond the story" and the simulation churns on without anything new. In one world of ten a mass dying took 64 of its 83 lineages twenty minutes before the end.

**What to do:**
- In the last hour of the story nature sends only small events, and no mass dying is possible. Draw the same numbers from `S.R` as before and only weaken what comes of them. (As built: what the viewer sets off with the buttons is not weakened, and nature sends nothing at all in the last seven minutes, so that the air is clear at the close.)
- At the end the camera goes to the world's best panorama and one caption closes the story: how far it came, in a sentence or two taken from what happened.
- After that the simulation stands still, while the painting goes on: animals move, clouds drift, the eye wanders, no news. (As built: the event buttons, Pause and Time-lapse go away with it, in a commit of their own.)
- `Beyond the story` becomes something kinder.

**Done when:** `day` shows no mass dying in the last hour and no firsts after the end; the closing has been looked at; a world that is already past its end opens in that state.

### 4. A new world in the morning

**What you will notice:** open the game after a finished story and a new planet is being painted.

**Why:** a page with a save opens straight into that world, for ever. New world is three clicks away in a menu that hides itself.

**What to do:**
- Opening the page on a finished story starts a new world by itself: a new number, everything rolled (increment 8, or just the number until then), the same length of story as last time.
- A page that is left open on a finished story overnight does the same on the first move of the mouse on a later day, not under somebody's eyes.
- An unfinished story goes on where it was, as it does now.
- The finished world is kept as a second save, and the More menu has "Yesterday's world" to look at it again.

As built: "finished" is a story whose close was told, so a page closed in the seconds between the end and its caption still shows the close first. "A later day" is a day that has turned (at four in the morning) since the close was told, and an hour without anybody touching the page. The picture goes dark between two worlds. Yesterday's world is looked at, not continued: nothing of it is saved, "Back to today" returns, and today's world gets the time that passed meanwhile.

**Done when:** all four have been tried with made-up saves, and a browser that blocks storage still gets the setup screen.

### 5. The game on the front page

**What you will notice:** the plain address of the site opens the game.

**Why:** the first prototype is still called `index.html`, so visitors to <https://klaboukes.github.io/First-Life/> see that. The three studies served their purpose too.

**What to do:**
- `game.html` becomes `index.html`. A small `game.html` stays behind that sends people on, because that address is in the README and perhaps in bookmarks. Saves belong to the address's host, so nobody loses a world.
- Delete the prototype, `studies.html`, `painter.html`, `painter.js`, `easel.html`, `easel.js` and `vendor/oilpaint`. They stay in git history; `CLAUDE.md` says in which commit.
- Update `README.md`, `CLAUDE.md`, `vendor/README.md`, `tools/serve.py`, `tools/watch.js` and the comments that name these files.

**Done when:** the game runs from the plain address with nothing failing to load, the old address leads to it, and no file mentions what is gone except as history. The prototype's published Claude artifact is a copy of its own and is left alone.

### 6. Longer shots, fewer dives

**What you will notice:** the camera settles, like somebody in no hurry.

**Why:** 80 shots and 24 trips through the water's surface an hour. Those trips are the only thing that flashes: up to 75 of 255 in two seconds, because the sea is dark and the sky is bright.

**What to do:**
- In the 4- and 8-hour stories a shot holds two to three times longer, turning slower to match (`shoot`, `pano`, `startVisit`, `cast`).
- What is owed to the story (`stale`, `owe`) gets the time to match, so that no big first is lost.
- Until increment 12 the eye dives only for a first of weight 3 that cannot be seen from above. Sea life is met from just over the water, and nothing wanders under.

(As built: in the 4- and 8-hour stories a shot holds 2.6 times as long and turns as much slower, `LONG` in `game.js`, and what waits for the eye keeps as much longer; a first that waits no longer cuts a shot short at once, `mayCut`. The limit on diving is one number, `DIVE_W = 3`, with `DIVE_DEEP = 6` for how deep is out of sight; `DIVE_W = 0` gives the free diving back, for increment 12. Three things came on top of the recipe. With the dives gone, what changed the brightness most was the eye's own moving between shots, so in a long story it also tilts, pans, climbs, travels and changes its lens more slowly (`TILT` and the lines about `sl` in `auto`). Where the eye does go under, the water's colour washes over the picture for nine seconds on either side of the surface (`WASH`), so the rare dive does not flash either. And small events of nature's no longer call the eye away from a shot it has just begun. `watch.js` reads the eye's time from the game's clock now, says what each change of brightness over 25 was, tells an event's own light from the camera's doing, and lists the firsts of weight 3 that were never shown. A volcano was the last thing that still did it: past one the eye travels more slowly, and puffs of smoke thin out as it comes near them, which increment 11 asks for too. What is left over 25: an animal that flies past right before the lens (increment 11), and a meteor's or an eruption's own light and dust, which are the painter's and were left alone.)

**Done when:** `watch.js` gives 25 to 30 shots an hour, 2 trips through the surface at most and no change of brightness over 25; every first of weight 3 is still shown (`FL.drift.trail`); the camera keeps to its limits (27 units/s, 30 units/s², 18°/s).

### 7. Life sooner

**What you will notice:** something is growing before your first coffee is finished, and something new keeps arriving until the end of the day.

**Why:** the first thing with a body shows after 2.1 to 2.9 hours, and twenty of them after 3.1 to 4.4. A third of the working day is a bare planet with specks, and then the weightiest firsts all come together.

**What to do:**
- Bring forward the times `t` in `INN`, and what paces the chemistry: first life within 15 minutes, plants of the sea within 40, animals and the first crust on land within 1.5 hours, stems and animals ashore within 2.5, trees at about 3.
- Keep the late steps late and spread them out (walkers, wings, gas, warm blood, minds), so that hours 4 to 8 bring something about every half hour.
- `behind`, `late` and `govern` read the same clock and have to move along.
- The mark `z` in `INN` (dice thrown last) only kept older worlds as they were; take it out here, where every world changes anyway.
- The early hours of a bare world get most of the meteors now (5 to 13 in the first hour). With life this early that has to be fewer and weaker.

**Done when:** `day` gives a middle world something to see within 0.7 hours and twenty lineages within 2; chapters fall in every hour but at most one; `order 24` still lists nothing the wrong way round; `sum` and `params` all reach land plants and animals.

### 8. Shuffle rolls the whole planet

**What you will notice:** one press of Shuffle, and it may be an ocean world or a hot dry one.

**Why:** Shuffle only changes the number. Whoever presses Begin gets a mild world with half its surface sea, every time.

**What to do:** Shuffle and a first visit roll sun, water, inner heat and moon too, the middle more often than the ends, and the length stays as it is. The sliders move along, so one can still put them where one wants. (As built: the planet is rolled from the number, `roll` in `sim.js`, so a number that Shuffle gave is the same planet for everybody; a number typed in leaves the sliders alone. The forecast got finer, five steps for sun and water, or ten presses would often have said the same. The preview of a new number is a panorama of that planet, shown at once; before, the eye stayed over one spot of sea whatever was rolled.)

**Done when:** ten presses give ten clearly different forecasts and previews; a hundred rolled planets run headless all reach life and land.

### 9. Every world its own cast

**What you will notice:** you would recognize a world by what lives in it: the one with the tree ferns and the long necks.

**Why:** two worlds have 60% of their kinds in common at the end, and 29 kinds turn up in nearly all of them. Every world ends as the same mixed bouquet, so only land and light tell them apart. This turns round the wish for as many kinds as possible in each world: that made one world richer, and all worlds alike.

**What to do:**
- Each world draws a cast from its number: of all the kinds there are (76 now, more after increment 22) about 15 to 20, weighed by its planet (wet, dry, hot, cold, methane). Something for each place in the food web and each layer of the picture, so that no world is empty: plants of the sea, low plants, one or two kinds of tree, swimmers, crawlers, perhaps walkers, perhaps life of the air, perhaps minds.
- Forms outside the cast are very unlikely (`rarer`, `radiate`, `apply`), not forbidden. One stranger in a world is a find.
- Within the cast the lineages go on differing in size, colour, pattern, cover and limbs, so that it is never many copies of one thing.
- The cast comes from a generator of its own, like `dice`.

**Done when:** `alike` gives under 35% in common and 8 kinds at most that nearly all worlds have; `web` still finds most lineages of a world different in form; `div 24` finds every kind in some world or other; six late worlds side by side (`WATCH.sheet(3, 2)`) can be told apart with the sky covered.

### 10. Every world its own colours

**What you will notice:** a forest that belongs together, instead of confetti.

**Why:** every lineage drifts to a hue of its own, so a wooded coast late in the day is dots of every colour.

**What to do:** a world gets a palette for what grows: two or three neighbouring hues that carry it, one that stands against them, used sparingly, all chosen to go with its light (`dayFor`). Plants are pulled toward it, flowers and animals may stand out from it. The coloured dots in the Life list come straight from a lineage's hue (`s.hue`), so they have to follow.

**Done when:** six late worlds side by side each have a colour one can name; animals still stand out from the plants; the tree's family colours are unchanged.

### 11. Nothing in front of the lens

**What you will notice:** no more blue spikes across the picture.

**Why:** something that hung from the sky, probably the arms of a sky jelly, came past right before the eye as hard-edged blue shards from the top of the picture to the middle. A panorama ended up inside a volcano's smoke, with nothing in view but pink.

**What to do:** small and hanging parts fade out close to the eye, as large animals already keep away from it (`a.psh` in `stepActor`); the same for crowds and puffs of smoke; `shoot` and `pano` do not choose a place to stand in a plume.

**Done when:** ten minutes late in a world full of sky jellies, and a panorama beside each volcano, show neither; nothing pops while it fades.

### 12. Under water, without an edge

**What you will notice:** a dive is the best moment of the hour instead of the worst, and the world nowhere stops.

**Why:** there is no feeling of water. A brown floor of planks lies under a blue sky with clouds, in a world whose own sky is rose; nothing hides the distance. And the world has an edge: 240 units from its middle the sea bed drops straight down, which shows as a dark line right across a dive, and the eye stops dead at 236.

**What to do:**
- The light of the world above comes through: water colour from its look, brighter toward the surface, shafts and a moving net of light on the floor, the surface seen from below as a bright ceiling of strokes instead of a sky.
- Distance dissolves into the water's colour within some 50 units.
- No edge anywhere, in the water or above it. The sea bed goes on past the map and sinks into the dark in a long slope, painted like the rest. The eye is slowed and turned back over the last 40 units instead of stopped, and the drifting camera does not look straight out from there.
- A sea bed in strokes of sand and weed. Much more growing on it near the eye.
- The eye goes in and out slowly, so that the light has several seconds to change.

**Done when:** it has been looked at in all five looks, in a young world, under methane, deep down, and from each of the four sides and corners of the map, above the water and below it; no change of brightness over 25 in two seconds on the way in or out; a frame costs no more than it did. After that the limit on dives from increment 6 can go.

(As built: the bed past the map asks only for the height at the edge (`bedH` in `paint.js`, `groundH` in `brush.js`), so increments 14 and 23 can put anything there. The limit on dives did not go altogether: with it gone the eye was under water a third of the time. `DIVE_GAP` in `game.js` lets 25 minutes pass between two dives, which is about two an hour; 0 is free diving.)

### 13. Light that moves through the day

**What you will notice:** the painting has a morning and an evening, as your day has.

**Why:** the sun stands still for as long as a world lasts. That was decided on purpose, and it keeps the picture free of flicker, but eight hours of one sunset is a lot of sunset, and nothing in the light says that the day is ending.

**What to do:** first a trial, to be looked at before the rest is built. The light goes from the world's first look to its second over the story, ending low and warm, perhaps with stars for the closing. Keep the sun's bearing, so that shadows need not swing. Colours change the way a region's plants do now: repainted in place, stroke by stroke, a few regions at a time, so slowly that nobody sees it happen. The sun's height and the baked shade follow in a few steps during the day.

**The trial** is `trials/light.html`: three ways a day could go, to be chosen from. What it taught: the way a region's plants change is itself to be seen (its wet paint shines), so the land has to be given its new colours in place without a brush stroke, in steps too small to see, every region once in half a minute; the sky, the water and the animals take the light anew with every frame as it is. The numbers are in `docs/checks.md`. The owner chose the second way: morning into evening, red, warm and low at the end, without stars or a night.

**Done when:** the trial has been approved; then, nothing can be seen to change within any ten seconds, the flicker score of a still camera is as before, and a frame costs less than half a millisecond more.

### 14. Planets of different shapes

**What you will notice:** a chain of islands one day, one great lake the next.

**Why:** the outline of the land is always the same kind of noise cut at sea level, so a world's map is never what you remember it by.

**What to do:** a few kinds of outline, drawn from the number: scattered islands, one continent, two lands with a strait, a ring round an inland sea, a long coast. All as gentle as now. It takes the place of the land there is (`genWorld`).

**Done when:** each shape has been seen from above; land steeper than 27° stays under 14%; every shape reaches land life; `pano` finds both land and water in each.

### 15. An album of worlds

**What you will notice:** the worlds you have watched are kept on a page: a small painting, a number, a line about what became of it.

**Why:** it makes each day's world worth something, and gives a reason to see the next.

**What to do:** when a story closes, keep its number and settings, the closing sentence, and a small picture of the closing panorama. A page in the field notes or the More menu shows them. Any of them can be begun again from its number. A modest limit on how many, and room in the browser's storage watched.

**Done when:** twenty worlds fit beside a save of a late world; a browser that is full or blocks storage only loses the album.

### 16. A shorter CLAUDE.md

**What you will notice:** nothing in the game. Sessions start lighter.

**Why:** `CLAUDE.md` is 69 KB and is read at the start of every session. A third of it is the history of what was measured when.

**What to do:** move "What has been checked" to `docs/checks.md`, keep the rules and the map of the code, and drop what increments 2, 5 and 9 have made untrue.

**Done when:** it is under 45 KB and every rule under "Things to keep in mind" is still there.

### 17. Steering that feels good

**What you will notice:** flying the world by hand is as smooth as the drifting camera.

**Why:** dragging turns the picture by exactly as much as the mouse moves and stops dead with it. One notch of the wheel is a push along the line of sight. The arrow keys turn at once at full speed. The ground lifts the eye with a jolt, and after 22 seconds the drifting camera takes over, wherever one had got to.

**What to do:**
- Everything eases in and out: turning glides on a little after a drag, and the keys and arrows speed up and slow down.
- The wheel and a pinch go toward what the pointer is on, slower the nearer it is. Speed goes with height: slow among the plants, brisk high up.
- Dragging with the right button (two fingers on a touch screen) slides over the land. A double click flies to that place in a calm arc.
- The eye glides over rising ground instead of bumping into it, and through the surface of the water at one steady pace.
- The drifting camera takes the eye back gently and begins with what it was left looking at. A first touch of mouse or key takes over from it without a jump.
- `README.md` and the More menu say how it works now.

**Done when:** logged at 60 frames a second, no drag, key or wheel gives a jump in speed or in turn from one frame to the next; taking over and handing back stay within the camera's limits; all of it has been tried with mouse, keys and touch, with the pane's drag as a stand-in for a finger; the frame still stays away while one flies.

### 18. Click a creature

**What you will notice:** click anything alive and a small card says what it is. One more click and you see where it came from.

**Why:** the picture is full of creatures whose names one can only find by guessing in a list, though the tree of life already knows everything about them.

**What to do:**
- A click that was not a drag (a tap on a touch screen) finds the living thing under it: single animals, members of a school or swarm, plants, and the specks. The nearest on the screen within some 12 pixels of its outline, never one behind a hill..
- A small card beside it, on the side with room: its name, what kind it is and its family's colour, how long it has lived, what it eats or hunts, how many there are. It goes after ten seconds, or with a click elsewhere, Escape or a flight away.
- Two buttons on it: **Lineage** opens the field notes at the tree, with its descent from the first cell lit and held until something else is chosen. **Follow** lets the camera stay with it.
- The tree always has a row for the lineage that was asked for, also one it would otherwise leave out. The same card serves for a click in the tree and in the Life list.
- Over a creature the pointer becomes a hand. Nothing else in the picture changes.
- A click on nothing does nothing. On a touch screen a tap on nothing brings the frame, as it does now.

**Done when:** in a late world 20 clicks on 20 visible things (near, far, a swarm, a tree, a swimmer, through water) name the right one at least 19 times, checked against the actors' own lineage; the tree opens with that descent lit, for a common lineage, a rare one, and one that dies while its card is open; looking for it costs nothing between clicks.

### 19. An interface that belongs in the painting

**What you will notice:** buttons and letters look as if the same brush made them.

**Why:** dark glass pills and a plain sans serif lie on top of an oil painting. They could belong to any web page.

**What to do:** first a trial: one page with the frame, the caption, a card (increment 18), the menu and the setup screen in three different hands, over a bright, a dark and a misty picture. The owner chooses. Directions to try:
- *Brush:* buttons are single strokes of paint with a ragged end, written like the logo (`tools/logo.js` can paint them), that wet and brighten under the pointer.
- *Sketchbook:* pencil and wash, small drawn signs instead of words, a label like the caption under a plate in an old book of nature.
- *Gallery:* almost nothing, beautiful letters straight on the picture, a hairline, and a wall label for the world's name.

Then, in the hand that was chosen:
- A display face with the character of a brush or pen for names and chapters, and a quiet one that reads well small. Both kept in the repo instead of fetched from Google: no waiting, no fallback letters for a moment, and nothing asked of another server.
- A chapter's name is written onto the picture from left to right, as a stroke is, and dries away.
- Field notes, tree, sliders, time line and the pop-up card in the same hand.

**Done when:** the owner has chosen; every word can be read over a pale and a dark picture (4.5 to 1 against what is behind it); the setup screen still needs no scrolling at the sizes it was measured for; keyboard, focus and "reduced motion" work as before; nothing loads from outside.

### 20. Volcanoes that make land

**What you will notice:** an island rises from the sea, steams, cools, turns green. Years later the waves have softened it.

**Why:** an eruption only thickens the cone it comes from by a few units. A world's map hardly changes in four billion years.

**What to do:**
- Lava runs: from the crater down the slope it finds, glowing strokes that creep and darken. Where it reaches the sea there is steam, and new black shore.
- New land: once or twice in a story a vent in the sea builds a low island, 20 to 50 units across, over several eruptions. Chapters and captions say so.
- Bare new ground is settled as the first land was: lichens, moss, ferns. Ash makes the ground around richer for a while.
- Wearing away: slowly and all the time, rain takes the tops off cones, craters and steep slopes, what washes off fills the hollows, and the sea gnaws at new shores and makes beaches of them. Land that is made and land that is worn away about balance.
- All of it changes over a minute or more, never at once, with the ground repainted in place and plants on drowned ground fading.
- The changes have to come out the same when a world is saved and opened again (`W.edits`). What happens comes from `S.R`.
- Mind the old wish for gentle land: lava makes land wide, not high.

**Done when:** over eight stories each world gains and loses land, the land's share of the map stays within a quarter of what it began with, at most 14% of it is steeper than 27° at the end (21% now at worst) and no cone stands higher than at the start; a save in the middle of a changing world reloads onto the same ground; an island has been followed from steam to first forest without a pop; the dearest frame while the ground changes costs at most 3 ms more.

### 21. Green ground

**What you will notice:** between the trees the ground is alive: cushions, creepers, grasses, little flowers.

**Why:** a region of 30 by 30 units has 14 places for plants, the same for a tree and a tuft of moss. So the ground between is bare paint, also in a world full of life.

**What to do:**
- A layer of its own for what stays low: many small plants to a region, a few strokes each, in patches with bare ground between them as they grow in nature, thick in good spots and thin in poor ones. They belong to the lineages that live there, so their colours and forms are the world's own.
- More ways to be small: moss cushions, creeping mats, rosettes, reeds at the water's edge, tussocks, carpets of one flower, pads and caps on the rot, and weed and sea grass on the bed of the shallows.
- Trees and large plants keep the places they have, and stand out better for it.
- Drawn only near the eye and coarser with distance, drawn on and wiped like everything else. The ground strokes further off take up the colour.

**Done when:** in six late worlds, with the eye ten units above a plain where something grows, over half the ground within 40 units has something low on it (measured before as well); a late world costs at most 1 ms more a frame; a young world with its first lichens shows the difference too.

### 22. More kinds of life

**What you will notice:** creatures and plants you have not seen before, also after weeks.

**Why:** there are 76 kinds, and after a few worlds one has met most of them. Two of them, sun sails and reef minds, did not turn up in any of 24 worlds.

**What to do:** some 25 to 30 more, half of them plants, in small lots that can each be looked at. A longer list of parts is worth more than a list of fixed drawings, because every new part goes together with all the old ones:
- *Plants:* vines that hang and climb, cactus-like columns with ribs, trees on stilt roots at the shore, weeping and flat-topped crowns, giant single leaves, plants that close and open slowly, seed heads that let go of fluff, and what increment 21 needs.
- *Animals of the sea:* feather stars, nautilus spirals, sea horses, flat bottom-dwellers, comb jellies with running lights, garden eels that rise from the sand.
- *Animals of land and air:* hoppers, long necks, rollers, burrowers that look out, moths with patterned wings, lantern flies, flocks that fly in a line.
- Sun sails and reef minds get a fair chance.
- Each is a form made from genes, as now: an entry in `KIND`, a line in `kindOf`, its part in `paint.js`, its words.

It goes together with increment 9, though it may look like the opposite: a larger stock to choose from, and fewer kinds at once in any one world, is what makes worlds different.

**Done when:** `div 48` meets every kind, old and new, in at least one world; `order 24` lists nothing the wrong way round; each new form has been looked at from near and far; a late world costs no more a frame.

### 23. Reefs and shallows

**What you will notice:** wide, bright lagoons over sand, and reefs full of colour and small fish.

**Why:** only 10 to 18% of the map is shallow water (down to 8 units), and 38 to 59% lies deeper than 20, where it is dark and little grows. Reef builders turn up in half the worlds and leave nothing behind them.

**What to do:**
- A broad shelf along most coasts, with lagoons, bars and sandbanks that barely rise: shallow water a quarter to a third of the map. Best made together with increment 14 or 20 if one of them is next.
- Shallow water looks shallow from above: pale and clear over sand, darker over weed, a line of surf on the bar.
- Reefs that grow: where reef builders live long, coral heaps up over the ages in heads, fans, shelves and branches, and stays, paler, when they die. Different builders make different reefs. It never grows out of the water.
- A reef is a good place to live in `sim.js` too, so that crowds of small fish, stars, shells and weeds gather there.
- The drifting camera knows reefs as places worth a look.

**Done when:** shallow water is 25 to 33% of the map over eight seeds, the shore as gentle and the land as large as before; reef builders reach at least three worlds in four; a reef has been followed from its first head to a full one; a late reef from above and from below is something one would hang on the wall; a frame there costs at most 1 ms more.

### 24. Animals Earth knows

**What you will notice:** animals you know from Earth, each in its place: centipedes and spiders in the first green, frogs and newts by the water, tortoises, crocodiles at the shore, runners on two legs, armoured grazers, horned herds, climbers in the crowns; sharks, octopuses, sea turtles, sea scorpions, long-necked swimmers, seals on the beach, sea cucumbers; dragonflies, bees, bats, great leather wings, herons in the shallows, birds of prey high up.

**Why:** the owner finds shapes Earth knows calmer to watch than fantasy (11 December 2026), and taking out the fourteen fantasy kinds left fewer forms per world. The number of kinds costs no frame time: what is drawn is capped by `MAXA` and `MAXM`, not by how many kinds there are.

**What to do:** some 25 kinds in three lots, land, sea and air, each a form made from genes as before: an entry in `KIND`, a line in `kindOf`, a road in `castOf`, a form in `paint.js` of about as many strokes as the old ones, and its words. New builds of a walker where the genes there are cannot say it (it has lost its legs, it climbs). Where a form needs a place of its own (in the crowns, on the beach, in the shallows), the painter gives it one; the simulation does not change for it.

**Done when:** `div 48` meets every new kind in at least one world; `alike` keeps two worlds at no more kinds in common than now (23%); `order 24` lists nothing the wrong way round; `rolled` still gets life ashore on all hundred; each form has been looked at near and far; a late world costs no more a frame (`FL.bench`).

## Later, perhaps

Not planned. Say so to have one made into an increment.

- **Sound.** The game is silent. Wind, water and distant calls, off unless switched on.
- **A day with its own event.** One world in ten with something rare: two suns, a ring in the sky, a planet that is all ice.

## Done

Each finished increment gets a line here: its number and name, the date, and its measure before and after.

- **5, The game on the front page** (10 December 2026). The plain address opens the game and `game.html` sends people on; tried in the pane, with everything loading. The prototype, the three studies and `vendor/oilpaint` are gone, 240 KB.
- **16, A shorter CLAUDE.md** (10 December 2026). From 70 KB to 8: the code is described in `ARCHITECTURE.md`, the record is in `docs/checks.md`, how to test is in `/check`. The code kept for worlds saved by older versions went out with it.
- **1, Fewer captions** (10 December 2026). `day` gives 4.7 captions an hour where there were 35.9, chapters' legends now counted, none about a lineage that is gone; the chronicle keeps every line. The rule is in `story.js`. Single hours can still pass 8: the busiest has 11, mostly the chemistry's stages in the first hour.
- **2, The world waits for you** (10 December 2026). A save sixteen hours old opens at its tick; a tab hidden twenty minutes catches up (840 of 848 ticks); eight hours made to look like sleep are not caught up. Tried in the pane with clocks moved by hand, not with a real night.
- **3, The day has an end** (11 December 2026). `day` gives no mass dying in the last hour in 20 worlds (1 of 10 before) and no news after the end (firsts in 9 of 10 before). The closing panorama and sentence were looked at in ten worlds, in the pane and stepped; a finished save opens finished.
- **7, Life sooner** (11 December 2026). A body to see after 0.6 hours in the middle world (was 2.65), twenty lineages after 1.4 (3.3); more than one hour without a chapter in 2 of 30 worlds (2 of 10), so that goal is not quite met. Worlds became more alike, 64% in common (60%) and 35 kinds nearly everywhere (29): increments 22 and 9 have that to mend. With the caption rule of increment 1, 5.0 captions an hour, but the first hour of a world has up to 14, its six chapters among them.
- **8, Shuffle rolls the whole planet** (11 December 2026). Ten presses gave one forecast before and ten after, with ten different panoramas. Of 100 rolled planets (`node tools/harness.js rolled`, on the pacing of increment 7) 100 get life, 99 plants on land and 99 animals on land; No. 92003 stays in the sea. So "all reach life and land" is not quite met.
- **4, A new world in the morning** (11 December 2026). The four cases and a browser that blocks storage were tried with made-up saves and clocks: a told story makes way for a new world, an untold one goes on, and "Yesterday's world" is in the More menu. Two worlds take about 0.4 MB of storage. Not tried over a real night.
- **21, Green ground** (11 December 2026). Low growth of the region's own lineages between the trees: 3 to 8% of the ground near the eye had something low before, 51 to 75% now in six late worlds (62 to 70% in one nobody tuned on), and 4% to 16% in a young world with its first lichens, for 0.1 to 0.5 ms a frame. The far ground strokes were left as they were.
- **22, More kinds of life** (11 December 2026). From 76 kinds to 105, sixteen plants and thirteen animals, every one met in 48 worlds; sun sails in 13 of them (2 before) and reef minds in 12 (3). Two worlds have 57% of their kinds in common; `rolled` is as it was; a frame costs no more. The motions (hopping, rolling, rising from the sand) were seen in stills only.
- **6, Longer shots, fewer dives** (11 December 2026). 28 shots an hour where there were 80 (25 to 33 in a watch), hardly a trip through the surface where there were 24 (1.7 in the hours of the first firsts), all eleven big firsts of the watches shown. The camera itself changes the brightness by 24 at most; an animal flying past the lens still does more (42), which is for increment 11.
- **17, Steering that feels good** (11 December 2026). The largest jump from one frame to the next: a notch of the wheel 5.5 units/s, now 0.4; a pinch 179, now 0.4; a drag 241°/s, now 3.6. With Shift and random other keys at once, 7 frames in 72,000 still pass 2 units/s. Not tried on a real touch screen.
- **18, Click a creature** (11 December 2026). 92 of 94 clicks in two late worlds named the right one, 34 of 34 in the one nobody tuned on; the tree opens with the descent lit, also for a lineage that died meanwhile. A look takes 1.3 ms, up to eight a second while the mouse moves. Not tried on a real touch screen.
- **9, Every world its own cast** (11 December 2026). Two worlds share 22% of their kinds (57% before), and one kind turns up nearly everywhere (36 before); all 105 were met in 24 worlds. A world's cast is 20 to 40 kinds, not the 15 to 20 that were meant. New things come slower late in the day: 1.3 firsts in the last hour, where there were 4.
- **10, Every world its own colours** (11 December 2026). 79 to 95% of a world's plants are near its one colour (a third before), and animals keep out of it. Of six late worlds side by side two were both blue, and a teal one read as green.
- **15, An album of worlds** (11 December 2026). Twenty pages take 285 KB beside two whole worlds of 530 KB; a full browser loses only the oldest pages, one that blocks storage only the album. Not tried in Firefox.
- **11, Nothing in front of the lens** (11 December 2026). What lives and smoke fade before the eye; ten minutes among sky jellies change the brightness by 11 at most (13 before), a late No. 11211 by 25 (26).
- **12, Under water, without an edge** (11 December 2026). Light, distance and a bed that goes on, no edge seen; going in or out changes the brightness by 25 at most (66 before increment 6), for about the same frame time. The eye dives about twice an hour again, 5.4 trips through the surface, which is over increment 6's goal of 2.
- **19, An interface that belongs in the painting** (11 December 2026). The hand the owner chose from three trial pages: scratched letters, brushed signs for buttons, dark patches of paint under text, a chapter's name written on and dried away. The worst word stands 5.5 to 1 against the picture behind it; the setup screen fits at 640x280; nothing loads from outside. Not tried on a touch screen.
- **14, Planets of different shapes** (11 December 2026). Five outlines drawn from the number: islands, a strait, a ring, a long coast, one continent. Steep land under 12% at worst; life ashore on all of a hundred rolled planets.
- **23, Reefs and shallows** (11 December 2026). Shallow water 27 to 32% of the map (9 to 17 before), reef builders on 79 planets of a hundred (40 before), reefs that stay pale when they die. One world in thirty (No. 9151) now takes 2.29 hours to twenty lineages, over increment 7's two.
- **Earth shapes, methane in the light** (11 December 2026, not on the roadmap; asked by the owner). The 14 kinds with no Earth counterpart are gone (105 kinds to 91); worlds share 23% of their kinds (24 before), `rolled` gets life ashore on all hundred. A methane sky no longer thickens the fog: it is in the colour of the light on every stroke.
- **13, Light that moves through the day** (11 December 2026). A world goes from a clear morning to a red, low evening while its story runs; the sun sinks at a fixed bearing. Nothing to be seen to change within ten seconds, and no more than +0.24 ms a frame. The interface paints its signs anew 12 to 25 times a day, one frame of some 30 ms each.
- **20, Volcanoes that make land** (11 December 2026). Lava runs to the sea, one or two islands rise in a story and turn green in order, rain and sea wear the land down. Land at the end 0.96 to 1.03 of the start, steep land 10.1% at worst, no cone higher than it was. Not fully shown: that nothing pops while an island grows (some jumps in the stepped picture were not traced to what made them).
