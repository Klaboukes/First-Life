# tools/sheet.js: line-up sheets

Moved here from the `kind` skill on 2026-12-17, word for word. In the pane: `const S=await import('/tools/sheet.js')`.

`tools/sheet.js` makes that into labelled sheets, in the pane (since step 27, 2026-12-17): `const S=await import('/tools/sheet.js')`, then
`S.sheet(name, keys, x, z, {h})` gives for each kind a row: from the side and from before at 250 px, both at 60 px, and three-quarters at 120,
each kind standing alone; `{sit:1, sec:5}` for the kinds that sit up; `S.strip(name, key, x, z, {n})` the frames of one stride; `S.poses(name, key, x, z)`
one kind from six sides. Take the same sheets before the first change and after the last: that pair is what the owner gets. **Put a kind that
was not touched on every sheet** (a lion beside the lynx): a fault in what all builds share shows there first (step 27 lost every head that way for
one commit, and saw it only when a muskox had none).
It takes birds since step 28: a wader is px high (a small one long), a bird on the water px long, one in the air px from tip to tip. `{wet:false}` keeps a wader on dry ground, `{male:false}` shows the hens,
`kinds:{mallard:{feed:'upend', sec:2.5, note:'tipped up'}}` gives one kind of the sheet its own options (`feed`: upend, dabble, dive, scoop), `walk` sets a bird on the water paddling straight on. A bird in the air is
taken with its wings level (`beat`: where in the beat, .3) and held high enough for the eye to get under it (`alt`); its large picture is **from below**, its outline, then from the side, and small: from
below and the side at 60 px, from before at 120. `S.far(name, keys, x, z, {dist, z})` shows birds in the air as the eye has them from `dist` (60) metres on a screen 1080 high: through its own lens, that picture
enlarged, and with the lens drawn in `z` (8) times, from below and from the side. What is painted of a bird goes by its share of the picture, so a bird far off cannot be judged from a near one made small.
It takes what swims since step 29: in a world under water (`PW.another(7,{biome:'reef',layout:'bank',sky:'noon'})`) a fish, a seal, a turtle, a ray or a jellyfish hangs 12 m over the floor (`alt`), the water is made clear for
the sheet (`haze`), and a kind longer than 2 m is made 2 m long so that it fits (`big:1` keeps its size); a turtle, a ray and a jellyfish get a picture from above in place of the three-quarters one. A whale or a
dolphin of the surface is shown there whole, swimming as a fish does (`census.parade` in `fauna.js` does that under water): its head, flukes and marks can be judged, its breathing cannot. For that there is
`S.watch(name, key, x, z, {on, at})`, on land over deep water: frames about a moment, from an eye that stays where it stood at that moment. `on:'entry'` with `leap:1`: a leaping dolphin's snout goes back in (the
splash); `on:'rise'`: a whale's back comes out after `down` (6) seconds under (the shape under the water before, the blow after); `on:'dive'`: the tips of the flukes are out and the snout is under; `at`: the
seconds before and after to show. `S.flicker(n)` is the flicker measure of `/check` with the eye where it is and the animals moving: take it before and after on the same view (a seeded `Math.random` gives the same
leaps twice). After a reload of the pane the page opens its own world some seconds later, over the one just asked for: a sheet taken at once is painted in the wrong world. Check `PW.W.seed` after the first sheet, and
take that one again. A name's link (`PW.send`) is known only after the world has run some 30 s.

It takes plants since step 30 (2026-12-17). `await S.world(12,{biome:'temperate',layout:'plain',season:'summer',sky:'fair'})` opens a world of level ground and waits until it stands (after a reload the
page's own world comes over one asked for at once); `S.plants(name, keys, x, z, {season, kinds})` gives for each kind a row: its crown from 15 m with the sun behind the eye and against the light, the
tree at 60 m both ways, and at 120 m twice enlarged (a small kind from 5, 20 and 45 m); `kinds:{gewa:{season:'dry'}}` gives one kind its own season. `S.stand(name, keys, x, z, {gap})` stands kinds side
by side at 60 m, sunny side and against the light (the four conifers). A winter world of the taiga (`biome:'boreal', season:'winter'`) has snow. `S.still(view)` is the flicker measure of `/check` for a
view that holds still, moved / turned / still: a crown against the sky, before and after.
