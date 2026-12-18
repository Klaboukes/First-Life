---
name: roadmap
description: Keep and work through a roadmap for the painted world, one step at a time - pick the next one, build it, measure it, show it and tick it off. Use when the owner says "/roadmap", "make a roadmap", "next roadmap item", "do the next one", "go on with the roadmap", "do number 4", "where are we on the roadmap", "volgende stap", or wants to add, change, reorder or drop something on the roadmap.
argument-hint: "[nothing for the next one | a number | status | add <idea> | drop <number>]"
---

# Roadmap

There is no roadmap until the owner asks for one. If there is no `docs/ROADMAP.md`, do not make one unasked and do not fill one with ideas of your own: ask what they want on it, or offer a few steps for them to choose from, and write down only what they chose.

The roadmap of the old game is not a source. It is in git history and stays there.

## The files

`docs/ROADMAP.md`, when there is one:

- One table at the top, in the order the steps are best done: number, name, status (`to do`, `busy`, `done`), what it comes after, and the file its section is in. The status column is the only record of where things stand. A new step goes in at the place it is best done, not at the end.
- One short section per step: what the owner will notice, and "Done when" with a measure where one exists. A group of steps may have its sections in a file of its own; the table says which.

**Read `ROADMAP.md`, and of the others only what the step needs.** They are long: search them, or read one section.

| File in `docs/` | What goes in it | How to read it |
| --- | --- | --- |
| `ROADMAP-LAND.md`, `ROADMAP-TIME.md`, `ROADMAP-SPECTACLES.md`, `ROADMAP-PUBLIC.md` | the sections of those groups of steps | its beginning and the step's section |
| `ROADMAP-SWEEP.md` | what the sweep left to do or to look at | when a loose end is taken up |
| `ROADMAP-WEAKEST.md` | kinds and pictures that are weak, a row each | search for the kind or the source file |
| `ROADMAP-LATER.md` | what turns up on the way, by subject, with `(→ number)` if a step takes it up; an entry that is built goes out | search for the step's number |

**Keep `ROADMAP.md` short** (under some 12 KB): a step's record goes to the archive, what is weak to `ROADMAP-WEAKEST.md`, an idea to `ROADMAP-LATER.md`. If it grows past that, move a group of steps to a file of its own.

`docs/ROADMAP-ARCHIVE.md` has the steps that are built (`done`) or dropped, in the same form: a table and a section each. A step moves there, its row and its section, once it is built and on record; it keeps its number. A `busy` step stays in `ROADMAP.md`. A complaint about a step brings it back. It is very long: never read it whole, only its table (the first 60 lines) or one section.

## What the owner typed

| Typed | Do |
| --- | --- |
| nothing, "next", "go on" | the next step: the first that is `busy`, else the first `to do` whose earlier steps are `done` |
| a number | that one. If a step it comes after is missing, say so in a line; do the missing one first when it is small, otherwise ask |
| `status` | a short answer from both tables: what is done, what is next. Change nothing |
| `add …` | a new step in the form of the others, with the next free number. Build nothing |
| `drop …`, a change of order | change the table, and say in the step's section why; a dropped step moves to the archive |
| a complaint about one that is `done` | move it back to `ROADMAP.md` and take it up again where it fell short |

**One step to a run.** Do not begin the next one unasked, and do not slip in what belongs to another. What turns up on the way goes into `ROADMAP-LATER.md`, or is mentioned at the end.

## A step

1. **Look.** Read the step's section, what `ROADMAP-LATER.md` has under its number, and the code it touches. The goal counts, not the recipe: if the section turns out to be wrong, correct it. Uncommitted work of an earlier step is committed first, so that steps stay apart. Set the step to `busy`.
2. **Measure before**, where "Done when" has a measure. How to measure is in the `check` skill.
3. **Build**, by what `CLAUDE.md` says the owner wants and by its rules.
4. **Measure after**: the same measure, plus `/check` for what the change could have broken. If "Done when" is not met after a real try, say so plainly with the number reached and leave the step `busy`. Never lower the goal quietly.
5. **Put it on record**: status `done`, without waiting for the owner to look at it, and a line with the date and the measure before and after; then move it to `ROADMAP-ARCHIVE.md`. What is still weak goes into `ROADMAP-WEAKEST.md`. `README.md` where someone watching would notice the change. Commit it on a branch of its own. Pushing and merging wait for the owner's "land".
6. **Show it** as `CLAUDE.md` says under "Showing a change". Then the report, short: what you will notice now, the measure before and after, what was not checked, what to look for, and the next step by its name.
