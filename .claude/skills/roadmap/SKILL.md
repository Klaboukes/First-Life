---
name: roadmap
description: Work through ROADMAP.md of First Life, one increment at a time - pick the next one, build it, measure it, show it in Firefox and tick it off. Use when the owner says "/roadmap", "next roadmap item", "do the next one", "go on with the roadmap", "do number 4", "where are we on the roadmap", "volgende stap", or wants to add, change, reorder or drop something on the roadmap.
argument-hint: "[nothing for the next one | a number | status | add <idea> | drop <number>]"
---

# Roadmap

`ROADMAP.md` in the repo root is the plan. The Status column of its first table is the only record of where things stand.

What the owner typed:

| Typed | Do |
| --- | --- |
| nothing, "next", "go on" | the next increment: the first in the table that is `busy`, else the first `to do` whose After column is all `done` or `look` |
| a number | that one. If something in its After column is missing, say so in a line and do the missing one first when it is small; otherwise ask |
| several numbers, "all" | one after the other, each taken through every step below before the next |
| `status` | a short answer from the table: what is done, what waits for a look, what is next. Change nothing |
| `add …` | a new increment in the form of the others, at the place in the table that suits it, with the next free number. Build nothing |
| `drop …`, a change of order | change the table, keep the section, say in it why |
| something about one that is `look` | approval ("good", "done", landing it): mark it `done`. A complaint: take it up again where it fell short |

**One increment to a run.** Do not begin the next one unasked, and do not slip in what belongs to another. What turns up on the way goes on the list under "Later, perhaps", or is mentioned at the end.

## 1. Look

- Read the increment's section, the table of numbers, and the parts of `CLAUDE.md` about the code it touches. Read that code before believing the section: line by line it may be out of date, and the goal counts, not the recipe. If the section turns out to be wrong, correct it.
- `git status`. Uncommitted work of an earlier increment: name it and commit it first, so that increments stay apart. Uncommitted work that is not the roadmap's: leave it alone and mention it.
- Set the increment to `busy`.

Where the section says that it changes an earlier wish or decision of the owner, the roadmap is their approval: go ahead. Where it calls for a trial first, build the trial only and stop for their opinion.

## 2. Measure before

Run the measure under "Done when" on the code as it is, unless the table of numbers has it and nothing in between can have changed it.

- Simulation: `node tools/harness.js` with `day`, `alike`, `order 24`, `div 24`, `web`, `sum`, `params`. Ten worlds take a good minute, 24 some two to three: run the long ones in the background. Test scripts of your own go in the scratchpad.
- Picture and camera: the preview pane at 1280×800, with `await fetch('tools/watch.js').then(r => r.text()).then(eval)`, then `WATCH.go([[11211, 2, 600], [33633, 5, 900]])` and `WATCH.report()`. Ten minutes a world at least: just after a jump in time the eye is busier than usual. Reset the pane's size afterwards.
- `watch.js` stops the page from saving until it is reloaded. Without it, do not let a test overwrite the world that is kept in the pane.

## 3. Build

The rules are in `CLAUDE.md` under "Things to keep in mind". The ones broken most easily:

- All randomness in the simulation comes from `S.R`; painting and camera never touch it.
- Worlds already saved must load and go on. New behaviour that would change them is for new worlds only.
- Nothing pops, nothing flashes, nothing jerks.
- It is judged at the 8-hour pace, never at the 15-minute one, and a frame may not cost noticeably more.

## 4. Measure after

The same measure again, plus what the change could have broken. Look at it in the pane too: at least one young world and one late one, the console for errors. If a "Done when" is not met, go on. If after a real try it cannot be, say so plainly with the number reached, and leave the increment `busy`; never lower the goal quietly.

Use a fresh number for the final look, not only the ones tuned on.

## 5. Put it on record

In the same change:

- `ROADMAP.md`: status `look` (or `done` where there is nothing to look at), and a line under "Done" with the date and the measure before and after. If one of "The numbers to beat" moved, put the new value beside the old one.
- `CLAUDE.md`: what is now untrue is corrected where it stands, and only what a later session needs to know is added. Short: increment 16 is there because this file grew too long. `README.md` where a player would notice.
- Commit it on a branch of its own (`roadmap-4-new-world`), or go on with the branch if it is the previous increment's and has not landed. Committing here is part of what `/roadmap` asks for. Pushing, merging and publishing are not: those wait for `/land`.

## 6. Show it

Open it in Firefox as `CLAUDE.md` says under "Showing a change", one server only. If only new worlds show it, say so and give a good number to begin. If what changed only happens after hours, say at what moment, and how to get there sooner (time-lapse in the More menu).

Then the report, short and in plain words:

1. What you will notice now.
2. The measure, before and after.
3. What was not checked. Motion by eye nearly always belongs here.
4. What to look for in Firefox, and that `/land` puts it on GitHub.
5. The next increment, by its name, in one line.
