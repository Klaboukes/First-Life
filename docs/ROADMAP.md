# Roadmap

What is still to be done, in the order it is best done. Begun on 2026-12-14. A step keeps its number wherever it stands; its section is in the file the table names.

| # | Step | Status | After | Section in |
| --- | --- | --- | --- | --- |
| 67 | GitHub runs the checks | to do | | below |
| 58 | One hand in the whole picture | to do | | `LAND` |
| 63 | One wind through the whole picture | to do | | `TIME` |
| 46 | A murmuration of starlings at dusk | to do | | `SPECTACLES` |
| 66 | Source that reads | to do | 67 | below |
| 33 | The weakest skies | to do | | `LAND` |
| 34 | Who is about at night, and in bad weather | to do | | `LAND` |
| 59 | A day that passes | to do | 33, 34 | `TIME` |
| 62 | The world is heard | to do | | `TIME` |
| 55 | Fuller woods in the middle distance | to do | | `LAND` |
| 56 | Animals that stand large | to do | | `LAND` |
| 57 | Who lives on the shore | to do | | `LAND` |
| 48 | Flamingos on a soda lake | to do | | `SPECTACLES` |
| 49 | Snow geese lifting off a marsh | to do | | `SPECTACLES` |
| 60 | A bait ball of sardines | to do | | `SPECTACLES` |
| 61 | A herd far off, under its dust | to do | | `SPECTACLES` |
| 47 | Monarchs on their wintering firs | to do | | `SPECTACLES` |
| 50 | Bats leaving a cave at dusk | to do | | `SPECTACLES` |
| 51 | Fireflies in a forest at night | to do | | `SPECTACLES` |
| 65 | The picture a machine can carry, and a photograph | to do | | `PUBLIC` |
| 37 | It runs on a real phone | to do | 65 | `PUBLIC` |
| 38 | Clips | to do | | `PUBLIC` |
| 64 | The Earth to choose a world from: a globe as the opening screen | to do | | `PUBLIC` |
| 39 | A newcomer begins in a chosen world (falls away with 64) | to do | | `PUBLIC` |
| 40 | The picture on GitHub | to do (the owner) | | `PUBLIC` |
| 41 | The first posts | to do (the owner) | 37 to 40 | `PUBLIC` |
| 42 | Nature lovers | to do (the owner) | 34, 41 | `PUBLIC` |
| 43 | Something to come back for | to do (the owner) | 41 | `PUBLIC` |

**Why this order** (set on 2026-12-18; the owner picks otherwise at will). First what guards the rest (67) and what is weakest in the picture there is (58): everything new stands on that picture. Then the wind (63), which is small, betters every
world, and is what the day and the sound lean on; and the first spectacle (46), which finds the way to move a crowd for all the others. Then the source is made readable (66), before the large new things are written into it. The owner's own
steps (40 to 43) wait for the owner's word, not for their place in the table.

| File in `docs/` | What is in it |
| --- | --- |
| `ROADMAP-LAND.md` | steps 33, 34, 55 to 58: the picture itself |
| `ROADMAP-TIME.md` | steps 59, 62, 63: the day, the sound, the wind |
| `ROADMAP-SPECTACLES.md` | steps 46 to 51, 60, 61, and what holds for all of them |
| `ROADMAP-PUBLIC.md` | steps 37 to 43, 64, 65: out into the world |
| `ROADMAP-SWEEP.md` | what the sweep of 2026-12-15 to 17 left to do or to look at |
| `ROADMAP-WEAKEST.md` | kinds and pictures that are weak, a row each: search it for the kind or the source file |
| `ROADMAP-LATER.md` | ideas and faults found on the way; `(→ 34)` says which step takes one up |
| `ROADMAP-ARCHIVE.md` | the steps that are built or dropped, with their records; never read as a whole |

**A step that paints a family** begins with "By `/kind`": that skill is the one standard for it (a line-up, a frame for each build, the measures), and all of it belongs to the step's "Done when" without being written out again.

## The budget

The rule is in `CLAUDE.md`: 30 frames a second, and the heaviest world under 25 ms a frame in Firefox on the owner's laptop. It is a measure for building, not what every viewer gets (set on 2026-12-19): it holds on that one
machine, so that a step's share means the same from one day to the next, and the picture that fits it is the standard. What another machine is given of that picture, less or more, is the scale of step 65, found there by measuring its
frames; the bench measures at the standard. Until step 65 is built nothing gives way on a weaker machine but the pixels (`resize` in `paint.js`): it drops frames.

The shares given out on 2026-12-14 are spent: those steps are built. What is left was shared out anew on 2026-12-17, with the river crossing dropped and the spectacles (46 to 51) not counted. Frames at the pixels of a 1920x1080 screen (`tools/bench.html`, `mp=2.07`), as measured up to that day:

| Worlds | A frame now | Free under 25 ms | May be spent |
| --- | --- | --- | --- |
| Open land (prairies 8 and 106, savanna 23) | 5 to 8 ms | 17 to 20 | up to 10 |
| Closed forest (the mangrove 29) | about 10 ms | 15 | up to 5 |
| Palm shores (104, 168) | 10 to 13 ms, up to 14 at a closer look | 11 at the worst | up to 5 |

About 4 ms always stay spare, so that no single frame jolts. It is not one sum for all worlds: the eye comes down over open land (52), which is also the cheapest, and stays high over a closed wood, where fine ground would not be seen.

| What | Step | Open land | Closed forest, palm shores |
| --- | --- | --- | --- |
| The ground close to the eye | 53 | 6 to 7 ms, of which the first version takes 0 to 3.7 | none (0.3 ms measured) |
| Light and shade on what grows | 54 | built: nothing that could be measured | the same |
| Fuller woods in the middle distance | 55 | what is left | 3 ms |
| Animals that stand large | 56 | 1 ms | within the rest |

The shares are estimates: each step measures before and after, and says so before it takes more. A palm shore is trimmed only if step 55 takes it too far; the mangrove has room. Not worth spending on: more pixels (the picture has all
those of the owner's screen; a larger screen is step 65's), more glow or blur (it softens the strokes), more large animals (the land could not feed them). Reefs have 19 ms free and no share yet. A spectacle has a world of its own and may spend up to the limit on its crowd.

## 67. GitHub runs the checks

Found on 2026-12-18: a pull request has no checks at all. What guards the rules is run by hand (`/check`), and only when someone thinks of it. What needs no browser runs on GitHub on every pull request (a workflow in
`.github/workflows/`, node alone, nothing installed):

- every module under `src/` and `tools/` parses (`node --check`);
- **a seed fixes the world**: some 50 seeds are made twice and must come out alike, and once with `Math.random` taken away, so that a world that uses it fails;
- every kind in `nature.js` has its name, its scientific name and its line in `lore.js`, and every kind a region names exists.

The picture, the eye and the speed need a graphics card and stay with `/check`. "Land" waits for the checks, as its skill says.

Done when: a pull request that breaks a module, lets `Math.random` into a world, or adds a kind without its names or its lore turns red, each tried once; a clean one is green within two minutes.

## 66. Source that reads

Found on 2026-12-18: the project is a public showcase, and its source reads as if it were minified. Measured that day over the 26 files of `src/`: 722 lines longer than 200 characters (110 in `nature.js`, 77 in `seabed.js`, 67 in `beasts.js`,
56 in `herbs.js`, 54 in `visit.js`), the longest 712; names of one letter; whole functions on a line. Nothing about what it does changes: this step moves no pixel and no animal.

- A line of 140 characters at the most; a statement to a line; a name that says what it holds, save for the letters a formula has always had (`x`, `t`, `R` for the dice).
- The comments stay: they say why, and they are good. A table of kinds in `nature.js` may keep long rows where a row is a kind: a table reads across.
- A formatter may break the lines; the names are given by hand. The shaders in `brush.js` are source too.
- File by file, each in a commit of its own, `world/` first (step 67 guards it), then `eye/`, `paint/`, `plants/`, `animals/`.

After 67. Done when: no line under `src/` is over 140 characters but a row of a table of kinds; 300 seeds give the same worlds as before; the scan, the black light and the eye's measures of `/check` give what they gave; the heaviest world's
frame is within the measure's spread; `CLAUDE.md` says in a line how source is written here.
