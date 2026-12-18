# Roadmap: out into the world

Steps 37 to 43, 64 and 65. Their status is in the table of `ROADMAP.md`.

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

If step 64 is built first, with the globe as the opening screen, this step falls away or becomes the worlds the globe offers first (see there).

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

## 64. The Earth to choose a world from

Offered on 2026-12-18, when the owner asked what would show the work best, and taken for later: "that sounds good". A world is reached by a number now, by N, or by itself after a loop; nothing says that the fourteen regions are places on the
Earth. A small painted globe, a sphere with a few strokes of the project's own brush for land and sea, on which the regions are marked where they lie. It can be turned; a click on a region gives a world of it, and where the region has more
seasons than one, the season can be chosen too. Then the world begins as every world does: the globe goes away softly and the picture is painted on. No flight down from the globe to the land.

**It is the opening screen** (the owner, 2026-12-18: "the globe would be a good opening screen, instead of opening in a random world"). Now the page opens in a world at once: the number in the address, else the last world, else a new one
(`main.js`). With this step, an address without a number opens on the globe, and the visitor chooses where to go: the first choice anyone makes is a place on the Earth. It is the one thing that stands before the picture, by the owner's word;
"nothing in the way of the picture" in `CLAUDE.md` gets a line for it. So it must be a picture itself: painted on stroke by stroke as a world is, turning slowly, in a light of its own, calm, nothing that flickers or pops. Still to settle
when it is built, each with the owner:

- **A link with a number** goes straight to its world, as now: the pictures in `README.md` and every link passed on depend on it.
- **A later visit** opens on the globe too, with the last world marked on it and one click away (or it opens in the last world, as now, and only a first visit sees the globe).
- **Someone who does not choose**: after a while the globe picks a region by itself and goes on, so that a page left open still becomes a picture.
- **Step 39** (a newcomer begins in a chosen world) falls away if a first visit opens on the globe; its list of some ten worlds could be what the globe offers first in each region. It is not dropped until this is built.

**What else stands on it** (the owner, 2026-12-18: "some UI clutter, like the keys explanation and anything else you think fits there"). The opening screen is the one place where things may stand in view without the mouse moving, since no
picture is behind them yet. Beside the globe, in the light glass of the panels, and all of it on one screen of 1366x768 and of a phone:

- **The name and the logo**, and one line of what this is: a painted world to leave open and look at.
- **The keys**: the list that H gives, as it is, so that it is read once before the picture and need not be looked for after.
- **What is remembered**, to set before the first world: 30 or 60 frames (R), go on by itself or stay (O), and when they are built the sound on or off (62) and the richer picture (65).
- **The region under the mouse**: its name, where it lies, its seasons, and a kind or two that live there, as the strip at the side names them.
- **Small, at the foot**: the link to the source on GitHub and the licence.

Not on it: anything that moves besides the globe, and anything that asks to be read before one may go on. A click on a region goes on at once.

Inside a world the globe is also a panel like the lists and the keys: hidden until the mouse moves, opened by a button and a key, put away by Esc or a click beside it, with the region one is in marked. It needs: where each region lies (a
place or more on the Earth for each of the fourteen, in `nature.js`; an underwater world lies in its sea), and a seed for a region and a season, found by trying numbers (`dice` in `world.js` says both without making the world), with the rule
of N for the shape (none of the last two). The address keeps a plain number, so a link stays a link and the seed still fixes the world. If the globe does not read well, a flat painted map does the same.

Done when: a browser that opens the page without a number sees the globe, ten times out of ten, and a link with a number its world; every region can be reached from the globe in two clicks, and the world that comes is of that region and season, 50 times out of 50; the globe fits 1366x768 without scrolling and works by touch on a phone; opening and closing it
costs no frame over 33 ms and nothing pops; the owner finds the globe by the same hand as the picture.

## 65. A richer picture for a stronger machine, and a photograph

Offered on 2026-12-18 as a still to hang on a wall, and shaped by the owner into this: a photograph taken from where the eye stands, which may be richer than the live picture, "as long as we ourselves never advertise it as something you
can see in the live version (or maybe a really high end machine could?)". It can, and that makes it honest: one scale of richness, of which the live picture takes what the machine can pay and the photograph takes all.

- **The scale.** The live picture drops strokes with distance to stay within its frame (`RANKD` in `paint.js`, `uLod` in `brush.js`): a budget, not a law. One number sets how many are kept and how fine they are; the standard is what it is
  now, on the owner's laptop. A key like R (30 or 60 frames) lets a stronger machine keep more, remembered, and it falls back by itself if the frames do not hold. Nothing pops when it is changed: strokes are drawn on, as always.
- **The photograph.** A key, and a button that is hidden like the rest: the world of this moment, from where the eye stands and through its lens, painted at the top of the scale and at 7680x4320, and saved as a file with the world's name,
  its number and its place in a corner (or in the file's name only: the owner chooses). The live picture stands still while it is made, a second or some; it says so softly, and goes on without a jolt in the eye's path.
- **Its own.** A picture of that size may not fit the card's memory at once (4 GB on the owner's): it is painted in tiles and joined, and no seam may show. The glow, the mirror and the width of a stroke are reckoned in pixels of the screen and
  must be scaled, so that the photograph is the live frame made finer and not a thinner one. Animals are caught as they stand at that moment.
- **What is said of it.** A photograph is never shown as what the page looks like: the pictures in `README.md` and in posts stay frames of the live picture at the standard, or say that they are photographs.

Done when: a photograph of five worlds (a wood, open land, a shore, under water, a night) shows no seam, no blob and no box, and laid over the live frame of the same moment agrees with it in every mass and colour; looked at on the screen at its full size the
owner finds it good; on the owner's laptop the standard is unchanged (the same frames as before, within the measure's spread); at the top of the scale live, on a machine that holds it, the picture agrees with the photograph.
