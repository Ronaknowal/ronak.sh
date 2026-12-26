# Meta-Learned Data Augmentation & Curriculum: record

## Author record (26 December 2026)

**Page:** `src/learn/data/topics/learned-data.jsx`. Seven sections, two parts marked "Deeper" (slope through the finished fit; a teacher), eight drawings, three labs that compute live, seven practice tasks. Programs and all scores: `public/learn-code/learned-data/`. Design, review, frozen plan and outcomes: `research.md`.

**The answer the page gives.** A small judge can decide only little. Sixty learned weights save 39 g, one dial comes within 2 g of them, and the same twelve hens asked again and again make the weights worse than none. Two named changes do as well as twelve searched dials. Freedom paid only with 200 checked hens or many past flocks.

### The changes of the design review

1. Both lists of the one weight are in the second table; opening and section 3 rewritten.
2. New-judge control, 48 and 400 hens: in the main drawing, and as a switch in lab 2.
3. Shift by the average miss: row in all columns; the page says that the second cause was added after a look, and that the first two columns suit weighing.
4. Weighted walk with mean weight 1 and a single step capped at 1.9; one section on order, teacher in a Deeper part. Nothing about networks from the henhouse.
5. Ren's rule with heaps of ten, wider list, random weights as rival. It helps a little here (243 against 252 and 255). Their own numbers stand beside it.
6. Random policies as rows; 86.8, 87.4 and 87.7 together, with the full-data figures; SVHN named as TrivialAugment's exception.
7. Practice and final flocks apart. 8. Counts 1, 3, 6, 12. 9. Tasks 5, 6 and 7 were run (`practice_checks.py`).
Length: about 4,000 words before the practice.

### Expectations that failed

"Calm first gains nothing": it gains 5 to 8 g here, and the page says so.

### For the reviewer to look at

- Section 3 is the longest and has two tables. Is the step from "set before" to "chosen by the twelve" clear?
- "Set before" rows were set by the exact score on practice flocks. The page says it, and `past_flocks.py` shows what the hens of past flocks can do; is that enough?
- "Whoever has 1,800 checked hens can do without the slips" was not measured at 1,800; at 48 checked hens alone the miss is 194.
- Wu and others were read through a page reader only.

### Checks

- `check_claims.py`: 0 faults. Means and intervals from the per-flock scores, page data, the three labs against the Python programs, the slope through the finished fit by small changes, numbers written into sentences, saved output, forbidden words, answers of the practice tasks (not in body, programs or labs), links.
- `check_page.mjs`: 390 pixels wide with 16 and 32 px root, 768 with 32, 1280 with 16; 577 lab states in each; no console errors. At 32 px the labs are taller than the window (907 to 1,115 of 844), as larger text brings with it; at 16 px every lab fits.
- All drawings and labs were looked at. Changed after that: two labels that said the same, dots that looked like a grey line, the "1/8" sign, spacing of two labels at 768 with 32 px, and a line in lab 1 for steps that leave the frame.
- `check:content` and `check:repository` pass.

## Closure (round 1, 26 December 2026, independent reviewer)

**NOT ACCEPTED.** One blocking point, in lab 1 only; everything else I checked holds. The
centre of the lesson is sound and replicates on flocks it never used.

Checked against `dist-review-learneddata` on port 7667 (built 10:03; the newest topic source,
`LdatLabs.jsx`, is 08:52, so no source is newer than the build). Scripts and pictures:
`<scratchpad>/closure/ldat/`
(`ldcheck.cjs`, `ldgeom.cjs`, `ldshot2.cjs`, `own.py`, `shots2/`, `w2.log`).

### Blocking

1. **Lab 1 ("One step with learned weights"), drawing: a line runs through a label.** Drive
   *Weight on slip 3* to 0: the dashed "rule before" line and the x axis both lie at the height
   of the "slip 3" label and strike through the text (picture `shots2/390-32-S-0-0.png`;
   measured with `isPointInStroke`, 11 of 55 sampled points inside the label box, and a second
   path at 4 to 8 points). It recurs with the solid "after" line at other reachable settings:
   (slip 3 = 0.5, φ = 0), (1, 1), (1, 3), (1.5, 1), (2.5, 3), (3, 3), (4, 3) — at every one of
   390/16, 390/32, 768/32, 1280/16 and 1280/32. The opening state is clean at all five.
   *Fix:* put the "slip i" labels clear of both lines — e.g. draw the slip-3 label above its
   mark instead of below it, and keep a fixed gap from the axis — then re-check the slider ends.

### Minors (no block)

a. Section 3, second table: "one list also offers wild values such as 300" names only the high
   end. In `results-weights.json` ("chosen", wide, 40% wrong) the most-chosen value is the
   *lowest*, 0.3, in 207 of 1,000 flocks, against 55 for 300. Name both ends ("0.3, where the
   hens hardly count, or 300, where the slips hardly count").
b. Section 3, past flocks: only the dial's honest figure is printed (216 g). With the same ten
   past flocks the sixty learned weights end at 215 g (`past_flocks.stdout.txt`), so the small
   lead survives. Printing one arm alone invites the reader to compare 216 against the 212 of
   the first table.
c. Section 6: "Easy first ... gains 5 to 8 g over random order here." At 300 steps, end of the
   walk, the paired interval is −5.8 ± 5.9 and crosses zero (the other three are clear of it).
   Say where the gain is inside the noise.
d. Section 3: "it needs 1,800 checked hens, and whoever has those can do without the slips" was
   not measured at 1,800. It is nevertheless within the evidence: with 48 checked hens alone the
   rule already reaches 194 g (`results-weights.json`, "judge size"), below the 212 g the sixty
   slips reach with twelve hens. One clause with that number would anchor the sentence.
e. Section 2: "61.34% against 58.54%" is right (Ren et al., table 1, the 1,000-clean block), but
   the paper gives 61.34 ± 2.06 and 58.54 ± 0.52, and the page prints ± only for the CIFAR-10
   pair, not for the pair that carries "a clearer lead".
f. Drawing 8 (orders): the filled areas are amber at 35% opacity on black, about #564723, which
   reads as dark khaki at 390 px. The hue is still amber (42°), but the repository bans olive
   decoration; a higher opacity or a hatch would be safer.
g. Main picture (drawing 4) has two broken lines, the judge's (dash 6 4) and "12 new hens at
   every step" (dash 3 5). The note "All lines but the dashed one show the true miss" should
   name the judge's line.
h. The list for "how often a checked hen counts" is 1, 3, 6, 12 and the best is the last value,
   12, in two of the three columns. `research.md` argues it is not cut off (the dial's finer
   list peaks at 11.4); `data-provenance.md` lists the values but not that the best sits at the
   end. One sentence there would close it.
i. The three "small heaps" arms each use their own tuned rate and length (0.4/2,000, 0.2/2,000,
   0.4/1,000). At a common setting (0.4, 1,000) the order is the same — learned 239, equal 249,
   random 254 — but that comparison is only in `weights-practice.stdout.txt`.
j. Section 5: 186.56 prints as 187 and 186.43 as 186, so two numbers 0.14 g apart round apart.
   The bullet's "does as well" carries it; the pair of numbers alone does not.
k. Code blocks (`<pre>`) scroll sideways at all five width/font settings (1,681 > 348 at 390 px).
   Known shared follow-up; noted, not blocked.

### What holds

- **Hashes.** All 33 raw-byte SHA-256 in `ledger-row-proposal.json` recomputed and equal; no
  shipped file of the two folders is missing from the list.
- **The centre.** Recomputed from the per-flock scores and re-measured on flocks the lesson
  never used (seeds 9101 to 9106, 400 and 200 flocks, `own.py`): equal 251, one dial 215, sixty
  learned 212, learned minus dial −2.5 ± 0.8 at 40% wrong; −0.4 ± 0.5 at 60%; −3.2 ± 1.2 in the
  basket-only flock; learned minus equal −38.9. The page's 213/213/212 and 1.5 ± 0.5, 0.5 ± 0.3,
  3.5 ± 0.7 stand, and the lead's smallness is as plain as its direction in the opening, the
  bullet, the closing table and the Readiness line. Chosen by the twelve hens alone, the best
  row is "drop, a hen counted six times" at 218 against the learned weights' 224 — the page says
  so and names it.
- **The judge used up.** 252 → 216 → 304 with the same twelve, 158 with twelve new ones at each
  step, right slips 1.34 and wrong 0.50: all four reproduced on fresh seeds (251/215/293 and
  251/185/158, 1.34 and 0.49). The page draws the general lesson ("it is the reuse that ruins
  it", and again in section 5 where nothing flows from the judge into the fit).
- **"Set before" against the honest version.** Every arm's dials come from the same 900 practice
  flocks and the exact score; no arm sees anything the others do not. With only the checked hens
  of ten past flocks the dial ends at 216 and the learned weights at 215, so the recommendation
  survives. The page says the exact score was used and marks `past_flocks.py` as added later.
- **The second cause.** Disclosed on the page, with the basket-only flock kept as a column in
  both tables and as the first row of the closing table; its own best answer (the shift, 211 g)
  is printed and given the general advice.
- **Order.** 194 g for the exact fit weighted by the mark, against 264 for the best order at 300
  steps; the section is framed as "weighing for those who cannot solve" and ends with "If you can
  solve, weigh, and forget the order". The rival that needs no order is given its due.
- **Copies.** 187 set before for the two named kinds, 194 for twelve dials by twelve hens, 178
  with 200 hens and 1,000 tries; 239 without copies, 213 for a random policy of six kinds, 244
  with the two lying kinds. The two-dial arm searches 30 settings against the twelve-dial arm's
  25 tries, and the page says so. Nothing is claimed about RandAugment beyond this henhouse; its
  own three numbers (86.8, 87.4, 87.7 and 97.3, 97.4, 97.4) are printed together.
- **Searches.** Equal lists for rivals and method everywhere I looked; the chosen values lie
  inside their lists (dial 7.91 and 11.38 inside 0.3 to 300; learned 2, 4, 8 steps inside 0 to
  30; copies strength 0.5 inside, totals on a flat plateau), except the checked-hen count noted
  above. Rate 0.8 ran away for all three small-heap arms alike, and the walk's rate list ends at
  1.9 because 2 is where a step stops shrinking the miss — said in `data-provenance.md`.
- **Sources.** Checked word by word against the saved text of the papers: Ren table 1 (67.97,
  86.92 ± 0.19, 86.55 ± 0.24, 61.34, 58.54), AutoAugment ((16·10·11)^10 ≈ 2.9·10^32, about
  15,000 policies, 2.6/3.0/3.1%), RandAugment table 6 both rows, TrivialAugment's SVHN exception
  and its object-detection sentence, Graves's "surprisingly strong benchmark", Bengio's entropy.
  Wu and colleagues rest on the page reader only; the page takes from them 180 pacing schemes,
  three orders, CIFAR, the three ways of averaging and "5% of the steps or less", all inside what
  `research.md` records as read, and quotes no figure or table of theirs.
- **Practice.** All seven solved by hand or rerun by me: task 1 (weights 0, 1/3, 2/3; φ 2.67;
  loss 0.056; equal 2.33 and 0.222), task 2 (slope 0.1 against judge −1), task 3 (12⁵ = 248,832),
  task 5 (293/288 at twenty slips, 238/199 healthy, 239/254 at sixty), task 6 (1, 0.4, 0.1; 218,
  205, 196, 194), task 7 (leans +112 against +36, 212 → 238, dial 240, second judge's mean
  uncertain by 81 g) — `practice_checks.py` rerun here, every number matches. The dead-feeler
  answer is geometrically right (feeler 2 maps to place 7 under a turn).
- **Leaks.** `check_claims.py` with my own `page.txt`, `links.json` and `states.txt`: 0 faults,
  on a plain Windows console, UTF-8 correct, and it writes nothing. No practice answer in the
  body, the drawing labels, the programmes, the saved outputs or any of 476 lab states. Lab 1
  cannot be driven to task 1's slips or judge at all.
- **Programmes.** `one_step.py` rerun and byte-equal to the output shown on the page; every mean
  in `results-weights/copies/order.json` appears to the printed digit in the matching
  `*-final.stdout.txt`; the labs agree with `weights.py`, `copies.py` and `one_step.py` for every
  state `check_labs.mjs` visits, and the slope through the finished fit agrees with small
  changes. `node scripts/find-jsx-comma-text.mjs`: clean. CSS braces balanced (46/46).
- **Layout.** 390/16, 390/32, 768/32, 1280/16, 1280/32, real default font sizes, 476 lab states
  at 390/32 and the full "Weight on slip 3" range at every width: no page overflow, no drawing
  or table scrolling sideways, no label under 12 px, none outside its drawing, no label on
  label, no clipped text, no NaN or undefined in any readout, no console errors. Control gaps
  (control to the nearest edge of each thing it changes) at most 325 px of 844 at 390/32, 397 of
  1024 at 768/32, 159 of 900 at 1280/16 — far inside the rule; the labs being 907 to 1,115 px
  tall at root 32 is not a fault under the 2026-12-04 rule.
- **Section 3** is the longest, but its two sub-headings split it where the argument turns
  ("One dial beside sixty weights", "When only the twelve hens may choose") and the two tables
  answer two different questions. I would not split it further.
- **Links.** Every `/learn/topic/...` on the page resolves in `navigation.js`, every
  `/learn-code/...` file exists. The link to Meta-Learned Loss Functions & Regularizers is
  unmarked, which is what the batch brief requires for lessons published together; "(planned)"
  is absent and `check_claims.py` enforces that.
- No user name, local path, process word or revision word in any shipped file.

### Not checked

- `weights.py final`, `copies.py final` and `order.py final` were not rerun: they overwrite
  files of the lesson. I verified their saved outputs against the shipped result files instead,
  and re-measured the centre with my own seeds.
- `check:content`, `check:repository` and the site build (the author reports them green).
- Wu, Dyer and Neyshabur was not opened again; I judged only that the page stays inside what
  `research.md` records as read.
- Processor time used: about 4 minutes.

## Author's answer to round 1 (26 December 2026)

Blocker. No fixed place is free at every setting, because both lines start at the origin and sweep over the plane. `place.js` therefore looks for one: slip 3 above its mark first, slip 1 to the left, slip 2 to the right, otherwise the nearest place that keeps 3 units (at least 3.6 pixels) from both lines and both axes and stays off all marks, labels and axis numbers. A label that stands further off, or could be taken for the checked hen's, gets a thin pointer. The frame is 25 units taller, so that a label above 5 kg and a large mark at 0 kg both fit; that also cured a mark that covered the axis number "1", which the new check found.
`check_places.mjs`: 14,586 combinations of settings and drawing widths, none with less than 3 units. `check_strokes.mjs` measures in the browser with `isPointInStroke` (225 points per label, all 858 settings of lab 1, the ends of labs 2 and 3, all drawings in the opening state): no finding and no console error at 390 (16 and 32 px root), 768 (32) and 1280 (16 and 32), 943 states each.

Minors.
a. Both ends named, 0.3 in 207 flocks and 300 in 55. b. 216 and 215 printed beside 213 and 212. c. The page says that the gain at the end of the short walk is no larger than the noise, 5.8 ± 5.9. d. 48 checked hens without slips, 194 g. e. Intervals printed after opening the paper again; the sentence now says "led by almost three points, but with a larger spread"; ledger row corrected. f. Areas are full amber. g. The note names the judge's blue line. h, i. In `data-provenance.md`. j. 186.6 and 186.4, "the same within the noise". k. Shared matter, left.

## Closure recheck (round 2, 26 December 2026, independent reviewer)

**ACCEPT.** The blocker is closed, the seven minors are closed, and I found no regression.

Checked against the build of 11:39:27 (`dist-review-learneddata`, bundle `learned-data-Vt2ggVLh.js`
of 11:39; the newest topic source, `place.js`, is 11:18). Scripts and pictures:
`<scratchpad>/closure/ldat/`
(`r2.cjs`, `places2.mjs`, `r2out/`, `r2b/`).

### The blocker, and the approach

I measured it again my own way: for every label actually rendered, the real bounding box from
`getBoundingClientRect` against the real geometry of every stroke (path, circle, rect, line read
back from the DOM and mapped through the screen matrix), as an exact distance in CSS pixels minus
half the stroke width — no sampling. Over all 858 settings of lab 1:

| | smallest clearance, lab 1 | labs 2 and 3 at their ends |
|---|---|---|
| 390 px, root 32 | 1.89 px | 1.28 px |
| 1280 px, root 16 | 1.61 px | 1.00 px |
| 768 px, root 32 | 3.95 px | 3.21 px |

No overlap anywhere, no label outside its drawing, no label on a label, no fill under a label, no
console error. The clearances are smaller than the 3 drawing units `place.js` asks for because I
measure the whole box, ascenders and descenders included, where the author measures the band of
the letters; either way nothing is near.

**The approach is sound and I prefer it to what round 1 asked for.** The author is right that no
fixed place is free: both lines leave the origin and sweep the quadrant. Measured over the same
14,586 combinations, a label sits a median of 4.0 drawing units from its own mark, 9.0 at the
ninetieth percentile, and the preference order keeps slip 3 above, slip 1 left and slip 2 right in
the ordinary cases, so the labels do not dance for small moves of a slider. A pointer is drawn in
13.0% of placements; the largest distance ever, 41.4 units, has one. I looked at eight states at
390/32 and at the worst case at 1280/16 (`r2out/1280-16-P-0-0.5-0.5.png`): the thin pointer is easy
to follow, and in every picture the label nearest a mark is that mark's own. I found no state that
puts a label where a reader would not look for it. The movement costs something, but less than a
struck-through label, and the key and the mark shapes carry the identification as well.

### The two new scripts

`check_places.mjs` reran here: 14,586 settings, 0 under 3 units, and in my own harness the search
never falls back to a smaller gap and never runs out of places. Its geometry (`x`, `y`, both lines,
both axes, the mark radii with their +1, the 11 × 13 × 6 settings) I compared line by line with
`LdatLabs.jsx`: identical today.

Three ways they could pass something, none of which hides a live fault:

- `check_strokes.mjs` returns early for every shape with `stroke: none`, so a **filled** shape
  lying over a label would pass unseen. I added a fill test (point-in-polygon over the label's
  band against every filled shape) to the opening state of all eight drawings and to every state I
  drove: nothing. Worth adding to the script, since drawing 8 is now solid amber.
- It samples a 25 × 9 grid of the band of the letters, about 1.6 px apart at 390/32. A hairline
  (the 0.7 px grid lines of lab 2) could in principle pass between two samples, and a stroke in the
  top or bottom of the box, outside that band, is not looked at. My exact measurement says the
  nearest approach anywhere is 1.00 px, so nothing is close to either hole.
- `check_places.mjs` rebuilds the drawing's geometry instead of importing it, and uses an estimated
  label box (38 by 12.5 units) rather than the rendered one. Both are fine today; a change to the
  drawing or to the font could make the test quietly check something else, with
  `check_strokes.mjs` as the only backstop.

### The fault their check found

The large mark covering the axis number "1" at 0 kg is gone. My test treats the axis numbers like
any other label: over 858 settings at three widths, no line, mark or fill touches "1", "2", "x" or
the numbers 1 to 4 of the upright axis. There is no second case of the kind in lab 1, and none at
the ends of labs 2 and 3.

### The seven minors

All closed, and each recomputed from the saved scores:
0.3 chosen in 207 of 1,000 flocks and 300 in 55 (`results-weights.json`, "chosen", wide list);
216 and 215 against 213 and 212 (`results-past.json`, ten flocks: 215.96 and 215.01);
"no larger than the noise, 5.8 ± 5.9 g" with the other three columns clear (−4.9 ± 2.9,
−6.4 ± 2.2, −8.2 ± 1.2); 48 checked hens without slips, 194 g ("judge size", 194.20);
61.34 ± 2.06% against 58.54 ± 0.52%, exactly the paper's table 1 in the 1,000-clean block, with
the ledger row now naming both blocks; drawing 8 full amber (`r2out/390-32-fig-order.png`);
"The blue broken line is what the judge says"; 186.6 and 186.4 "the same within the noise"
(+0.1 ± 0.1). `data-provenance.md` now has a section on best values at the end of a list, with the
count list stopping at 12, the one dial's 11.4, the admission that a larger count was not tried,
and the small heaps at one common setting (249, 254, 239 at rate 0.4 and 1,000 steps, which I
checked against `weights-practice.stdout.txt`).

### Regressions

- `check_claims.py` with its new sentences: 0 faults on a plain Windows console, and 0 again with
  my own `page.txt`, `links.json` and `states.txt` — links all resolve, no NaN or undefined, no
  practice answer in 476 lab states.
- All 34 raw-byte SHA-256 in `ledger-row-proposal.json` recomputed and equal; `place.js` is listed;
  no file of the two shipped folders is missing from the list; no source is newer than the build.
- The drawing is 25 units taller and the control distances did not grow: at 390/32 the largest gap
  from a control to the nearest edge of what it changes is 325 px of 844, at 1280/16 it is 159 of
  900, both unchanged from round 1.
- No page overflow, no drawing or table scrolling sideways, no label under 12 px, no clipped text,
  no console error at 390/32 or 1280/16. The code blocks still scroll sideways (shared follow-up).
- Body length: the author counts 4,581 words. Counting the rendered text from the opening
  paragraph to "Run it yourself", table cells, keys and lab readouts included, I get 4,759. Under
  4,800 on either count, with little room on the wider one.

### Minors noticed now (none blocking)

- Drawing 3: the checked hen's diamond reaches 0.1 px into the bounding box of "2: the judge" at
  390/32 and 0.5 px at 1280/16 (it clears by 0.5 px at 768/32). The band of the letters is clear
  at every width, so a reader sees nothing; recorded only because my test is stricter than theirs.
- Lab 1: when slip 1 carries nearly all the weight, its amber circle covers the left tip of the
  blue diamond beside it (for example slip 3 = 0, φ = 0.5). Both stay identifiable, and the
  geometry is unchanged from round 1.
- Section 3 now says "a rule fitted on just 48 checked hens, with no slip at all, already misses by
  only 194 g" and, in the next sentence, "With 48 fixed hens the miss falls to 186 g". Two
  different numbers for 48 hens stand side by side; a reader may need a second pass.

### Not checked this round

`check_strokes.mjs` was not rerun in full (five window sizes, 943 states each); I ran my own
measurement at three of the five instead, over the same 858 settings of lab 1 and with fills
added. The study programs were not rerun, and no number outside the seven minors was recomputed:
round 1 did that. About 3 processor minutes used.


## After round 2 (editor)

Accepted with no further edits. The reviewer judged the placement routine better than the fixed position I had asked for, and measured it their own way: exact distance from the rendered label box to the stroke geometry, smallest clearance 1.00 px across 858 settings at three widths. Three things they noticed now are recorded and not acted on: a diamond reaching 0.1 px into a label bounding box while the letter band stays clear, an amber circle covering the left tip of a blue diamond at one extreme of lab 1, and two different 48-hen numbers in consecutive sentences of section 3. Their suggestion that check_strokes.mjs should also test fills is passed to the next lesson that copies it.

## Re-review on Opus 5.5 (round 1)

26 December 2026, independent reviewer, fresh closure review of the accepted lesson. **NOT ACCEPTED.**
The centre of the lesson is right and every success line I recomputed holds. What blocks is wording:
several results whose paired interval holds 0 (or is not saved) are written as equalities, one settled
difference is called "the same", the Readiness line says something the first table contradicts, two
runs are merged in one pair of sentences, a forbidden process word ships, and the paper table figures
were never checked on a page image.

Built copy: `dist-rr-augcur` on port 7746, bundle `learned-data-BiYP18Sp.js` of 20:01:52; build start
20:01:43; the newest topic source (`place.js`) is 11:18, so nothing is newer than the build. Evidence:
`<scratchpad>/rr/` (`pairs.py`, `pw.cjs`,
`out390.log`, `out768.log`, `out1280.log`, screenshots in `out/390-32`, `out/768-32`, `out/1280-16`,
`out/page.txt`, `out/states.txt`, mutation test in `mut/`).

### Blocking

B1. **Ties written as equalities, and one settled gap called "the same".** Recomputed with my own paired
95% t intervals from `scores-weights.json`, `scores-copies.json`, `scores-order.json` (1,000 flocks each):

| Place | Page says | Paired difference | Replace with |
|---|---|---|---|
| Opening | "a sentence about hens on a perch does as well as twelve searched dials" | sentence − one policy from 40 past flocks +0.14 ± 0.14 (not settled); sentence − twelve dials by 12 hens −8.0 ± 1.1 (settled) | "a sentence about hens on a perch beats twelve dials chosen by the twelve hens, and is not settled apart from twelve dials searched on 40 past flocks" |
| Section 3, second bullet heading | "One dial does the same." | learned − one dial −1.5 ± 0.5, −0.5 ± 0.3, −3.5 ± 0.7: settled in all three columns | "One dial comes close." |
| Section 3, third bullet | "Dropping the slips with the largest miss is level as well" | learned − drop −0.7 ± 1.0 (not settled), −0.4 ± 0.3, −3.6 ± 0.8 (settled) | "Dropping the slips with the largest miss comes as close as the one dial (at 40% not settled apart from the learned weights, 0.4 and 3.6 g behind them in the other two columns)" |
| Section 3, after second table | "With a sensible list, one dial does as well as sixty learned weights: at 40% the two differ by 1.0 ± 1.3 g" | +1.0 ± 1.3, not settled | "With a sensible list, the one dial and the sixty learned weights are not settled apart at 40%: they differ by 1.0 ± 1.3 g" |
| Section 3, 20% wrong | "each of the six choices by the twelve hens was worse, from 201 to 214 g" | drop − choose nothing +0.9 ± 1.3, not settled; the other five +4.9 to +13.2, settled | "five of the six choices by the twelve hens were worse, from 205 to 214 g; dropping, at 201 g, is not settled apart from it" |
| Section 3, larger judge | "the one dial and the learned weights again end level, at 204 and 187 g" | means 204.0/204.0 and 187.4/186.9; the 500-flock "judge size" run saved means only, so no interval can be formed | "the one dial and the learned weights end within half a gram of each other, at 204 and 187 g (this side run kept means only, so no interval is given)" |
| Section 5, after the drawing | "The true miss moves by 1 g." | 25 → 1,000 tries, true miss −0.8 ± 0.9, not settled | "The true miss moves by 0.8 ± 0.9 g, which is not settled." |
| Section 5, third bullet | heading "A sentence does as well as the twelve dials." and "186.4 g, which is the same within the noise" | +0.14 ± 0.14, not settled | heading "A sentence is not settled apart from twelve dials learned from past flocks."; "gives 186.4 g; the difference, 0.1 ± 0.1 g, is not settled" |
| Section 6, Deeper part | "Averaged, it gains nothing over random order there." | teacher − random, 300 steps averaged +2.6 ± 3.8, not settled | "Averaged, its difference from random order there, 2.6 ± 3.8 g, is not settled." |
| Readiness, "In one line" | "One sensible dial, or one true sentence about the data, did as well here as sixty learned weights or twelve searched dials." | set before, the dial is 0.5 to 3.5 g behind the learned weights, settled in every column | "One sensible dial came within 4 g of sixty learned weights, and one true sentence about the data was not settled apart from twelve dials learned from 40 past flocks." |

B2. **Two runs merged in section 3.** "a rule fitted on just 48 checked hens, with no slip at all, already
misses by only 194 g. With 48 fixed hens the miss falls to 186 g, and creeps up only a little afterwards."
The 194 is "checked hens only" in the "judge size" run; the 186 is the sixty learned weights with a fixed
judge of 48 in the "new judge" run. The second sentence names no method, so it reads as the same rule.
Replace the second sentence with: "The sixty learned weights with a fixed judge of 48 hens fall to 186 g
and creep up only a little afterwards."

B3. **A forbidden process word in a shipped file.** `public/learn-code/learned-data/data-provenance.md`:
"The first version of the study had one fault only, the basket." Replace with: "The study began with one
fault only, the basket." On the page, Technical references: "When Do Curricula Work?, version 3, sections
3 to 5." Replace ", version 3," with " (arXiv v3),". (The bundle carries the same string.)

B4. **Paper table figures never checked on a page image.** `research.md` marks Ren table 1 and
RandAugment table 6 as read "in the papers' text [T]" (text taken from the PDF); round 1 of the closure
checked them "against the saved text". No page image is recorded. I opened arXiv once: the embedded PDF
viewer stayed on page 7 of Ren et al. (table 2, which the page does not use) and would not move by
scrolling, page links or keys, so I could not see table 1 either. Under the batch gate the table-only
figures go, or someone checks them on a page image. Affected: section 2 (67.97%, 86.92 ± 0.19%,
86.55 ± 0.24%, 61.34 ± 2.06%, 58.54 ± 0.52%), section 4 (86.8%, 87.4%, 87.7%, 97.3, 97.4, 97.4%), and
AutoAugment's 2.6% unless it is in running text. If they go, section 2's second paragraph becomes:
"The authors ran such rivals too: plain training, and random weights followed by some training on the
1,000 clean pictures, beside their learned weights on CIFAR-10 and CIFAR-100 with 40% of the labels
changed at random. Their figures are in table 1 of their paper; we could not check them on the printed
page, so we do not repeat them. Their networks have millions of numbers and ours has nine: read our
results as a test of the idea, not of their system." Remove the four strings from `check_claims.py`'s
presence checks.

### Minors

m1. Section 1: "Every slip has a slope g_i: the direction in which it would like to change φ" has the
sign backwards: a step moves φ against the slope (section 2 and drawing 3 move it the other way, correctly).
Replace with: "Every slip has a slope g_i, the slope of its own loss in φ; one step moves φ against it."

m2. Drawing 5 (tries): the judge's line is the root of the mean squared score pooled over flocks
(`copies.py`, `grams(best[c].mean())`); the true line is the mean of each flock's typical miss, as in the
tables. Per-flock means of the saved judge scores are 150 and 132 g, not 167 and 151. The conclusion stands
either way. Add to the note: "The judge's line is the root of its mean squared miss over all flocks."

m3. Drawing 4 (judge): the step axis is a square-root scale (ticks 0, 10, 40, 150 unevenly spaced) and
nothing says so. Add to the note: "Learning steps on a square-root scale."

m4. Opening: "Sixty learned weights beat 'all slips count the same' by 39 grams" leaves out that simply
adding the twelve hens to the fit takes 20 of those 39 g. Add after it: "Simply adding the twelve hens to
the slips already saves 20 of those grams."

m5. `check_claims.py` ties numbers to their sentences and can fail: on a copy, three edited sentences
("1.6 ± 0.5", "from 202 to 214", "After 30 steps") gave three faults and exit 1; the clean copy gave 0.
But it never tests the tie or "worse" claims of B1 against an interval, "187" in the closing table is
not tested (`row(...)[:2]` checks only 213 and 194), and the section 2 worked numbers (1.5, 0.125, 1.1,
0.405) are covered only through `one_step.stdout.txt`, not tied to the prose. After B1, add a need(...)
for each "not settled" sentence that checks that the interval holds 0, and for "were worse" that it does not.

m6. Drawing 8 (orders): the row label is broken into "rest-" and "less". Replace with one word,
"restless", or "wild" if it does not fit.

### What holds

- **Success lines and comparisons**, recomputed by `pairs.py` from the per-flock scores: equal 251,
  one dial 213, learned 212, both-once 231; learned − equal −39.2 ± 1.9; learned − both −19.3 ± 1.3;
  shift 211 in the basket column (−6.9 ± 2.0 against the dial), and worse than everything with two causes;
  wide − sensible list +10.8, +11.9, +13.2; drop-and-count-six best at 40% (−5.0 ± 1.5 and −3.7 ± 1.8);
  at 60% the dial 6.0 ± 1.6 ahead; walk learned 243 against equal 252 and random 255 (both settled),
  both-once 231 ahead of the walk; copies: random six kinds −25.7 ± 2.5 against none, eight kinds
  +5.3 ± 3.3, twelve dials by twelve hens −8.7 ± 1.1 against two dials, 200 hens and 1,000 tries 178
  (settled ahead of everything), ten past flocks 188.3 (+1.8 ± 0.3 behind the sentence); orders: calm first
  −5.8 ± 5.9 at 300 end (not settled, said), −4.9, −6.4, −8.2 elsewhere (settled), end calm −26 to −53,
  weight-by-mark 4.2 and 3.7 g better than end calm on the long walk, teacher 301 against 317 and 264.
  Every printed mean matches.
- **Rivals.** Every arm sees the same practice flocks or the same twelve hens; the strongest simple rival
  (one dial) is in the opening, section 3, the answer, the closing table and Readiness; "add the checked
  hens and choose nothing" wins at 20% and 0% and is said in section 3 and the closing table.
- **check_claims.py** runs on a plain console, writes nothing, 0 faults, and fails on mutation (m5 aside).
- **Ledger.** All 34 raw-byte SHA-256 in `ledger-row-proposal.json` recomputed and equal; the ledger row
  in `lesson-delivery-progress.json` has the same files and hashes; no file of the two shipped folders is
  missing from the list.
- **Practice.** All seven re-solved or checked against `practice_checks.py` (task 1: 0, 1/3, 2/3, 2.67,
  0.056, 2.33, 0.222; task 3: 248,832; the others as round 1 records). Leaks: none of the answers is in the
  visible page text or labels; across 627 lab states per size, 0.056 and 0.222 appear only as lab losses of
  other settings (the lab cannot be set to task 1's slips or judge), and 112, 196, 288 only as unrelated
  grams. No graded gate.
- **Drawings and labs**, looked at at 390/32, 768/32 and 1280/16 (one size per call): all eight drawings
  and the three labs open, lab 1 at its four corners, lab 2 at 100 steps with each judge, lab 3 at both
  ends. Probe at each size: `elementsFromPoint` on a 11 × 13 grid over every label's letter band plus an
  exact segment-against-box crossing test, over the opening state and 627 lab states (all 429 settings of
  lab 1 at three step sizes, lab 2 at 0, 1, 30, 99, 100 steps for each judge and flock, lab 3 at every flock
  and the ends of its sliders). A line injected through "slip 3" is caught by both tests; no real fault at
  any size. No label under 12 px, no direct-load overflow, no drawing or table scrolling sideways (code
  blocks aside, shared), no console error. Lab maths spot-checked by hand (slip 3 = 0, φ = 3, α = 0.6:
  products 1, 10, 3, φ → −1.71, loss 6.898, equal 1.620).
- **Colour.** Amber, coral, blue, violet, pink, white and warm greys only; no green or olive; fills are
  full amber. CSS braces 46/46; `find-jsx-comma-text.mjs` clean; no JSX run-ons.
- **Paths and process words.** No user name or local path in any shipped file or in the bundle; B3's
  word is the only one I found.

### Not checked

- The paper tables on a page image (B4): the arXiv viewer would not leave page 7.
- `weights.py`, `copies.py`, `order.py final` were not rerun (they overwrite lesson files); results were
  recomputed from the saved per-flock scores instead.
- Wu, Dyer and Neyshabur, TrivialAugment, Graves, Bengio and Meta-Weight-Net were not reopened.
- `check:content`, `check:repository` and the site build. Processor time: under one minute through
  `small.sh`; the browser passes ran through `browser.sh`.

## Corrections (re-review round 1)

26 December 2026, repair author. Every number below was first recomputed from the saved per-flock scores
(`scores-weights.json`, `scores-copies.json`, `scores-order.json`) with a copy of the reviewer's `pairs.py`
and with `henhouse.gap` (the checker's own interval, 1.96). All of the reviewer's numbers held; none had to
be corrected. `weights.py`, `copies.py` and `order.py` were not rerun.

**B1, ties and the settled gap.** All ten rows applied with the reviewer's wording, with one change: in
section 5 the reviewer's "0.1 ± 0.1 g" rounds the mean and the half-width to the same digit (0.1369 and
0.1374), so the page gives "0.14 g with an interval from −0.001 to 0.27 g, is not settled". The closing
table's 20% cell said the same thing as the section 3 sentence and now reads "200 against 205 to 214, and
dropping 201, not settled apart". Checked: learned − one dial −1.49 ± 0.51, −0.46 ± 0.30, −3.51 ± 0.74
(all settled); learned − drop −0.71 ± 0.96 (not), −0.38 ± 0.26, −3.57 ± 0.76; judge learned − dial +1.00
± 1.32 (not); 20%: drop − nothing +0.92 ± 1.33 (not), the other five +4.89 to +13.18 (settled, means 205.3
to 213.6); none wrong: all six settled worse; judge-size run (500 flocks, means only) differences 0.04 g
at 24 hens and 0.49 g at 48; 1,000 − 25 tries true −0.80 ± 0.87; sentence − policy from 40 flocks +0.137
± 0.137; sentence − twelve dials by twelve hens −7.98 ± 1.13 (25 tries) and settled at 1,000 tries too;
teacher − random, 300 averaged +2.62 ± 3.80; largest one dial − learned gap 3.51 g (< 4).

**B2.** The second sentence now names the method: "The sixty learned weights with a fixed judge of 48 hens
fall to 186 g and creep up only a little afterwards."

**B3.** `data-provenance.md`: "The study began with one fault only, the basket." Technical references:
"When Do Curricula Work? (arXiv v3)". No other "version" in the topic files; "version" added to the
checker's forbidden words.

**B4, paper table figures: all seen on a page image, none dropped.** Each PDF was fetched once from
arxiv.org (1803.09050, 1909.13719, 1805.09501; no bot check, no refusal) and its pages rendered with
PyMuPDF. Page crops kept beside this record:
- Ren et al. table 1 (PDF page 6), `paper-ren-2018-p6-table1.png`: CIFAR-10 baseline 67.97 ± 0.62,
  Random +FT 86.55 ± 0.24, ours 86.92 ± 0.19; CIFAR-100 Random +FT 58.54 ± 0.52, ours 61.34 ± 2.06.
  Seen; all five page figures match (the page gives 67.97% without its ± 0.62).
- RandAugment table 6 (PDF page 8), `paper-randaugment-2020-p8-table6.png`: Wide-ResNet-28-10, reduced
  CIFAR-10 (4K) RA 86.8, 1st-order 87.4, AA 87.7; CIFAR-10 RA 97.3, 1st-order 97.4, AA 97.4. Seen; match.
- AutoAugment 2.6%: table 2 (PDF page 6, Wide-ResNet-28-10, 2.6 ± 0.1),
  `paper-autoaugment-2019-p6-table2.png`, and in running text of section 5.1 (PDF page 8, "2.6% ± 0.1%
  vs. 3.0% ± 0.1%"; 3.0% for randomised frequencies and strengths, 3.1% for wholly random policies),
  `paper-autoaugment-2019-p8-sec5-1.png`. Seen; match.
The figures stay on the page; their presence checks stay in `check_claims.py`, with the two RandAugment
full-data figures and the AutoAugment sentence added.

**m1.** "Every slip has a slope g_i, the slope of its own loss in φ; one step moves φ against it."

**m2.** Tries drawing note: "The true line is the mean of each flock's typical miss. The judge's line is
the root of its mean squared miss over all flocks." Recomputed: per-flock means of the judge's scores
150.3 and 132.5 g; root of the mean square 167.1 and 151.4 g (curve 166.8 and 150.6). The checker now tests
that the curve is the root of the mean square.

**m3.** Judge drawing note: "Learning steps on a square-root scale."

**m4.** Added after the 39 grams, reworded because the reviewer's "Simply adding the twelve …" is a phrase
the checker forbids: "Adding the twelve hens to the slips, with nothing learned, already saves 20 of those
grams." (251.1 − 231.2 = 20.0.) The next sentence now says "within 2 grams of the learned weights" so that
"them" is not ambiguous.

**m5.** `check_claims.py`: every "not settled" sentence checks that its interval holds 0 (40% drop, 40%
judge dial, 20% drop, 1,000 tries, sentence against policy, opening, Readiness, teacher averaged, and the
5.8 ± 5.9 curriculum gap); every "worse", "ahead", "behind", "beats" checks that its interval excludes 0
with the right sign; "within half a gram" is checked unrounded; the closing table's 187 is tested; the
section 2 worked numbers (slopes, judge, products, 1/3, 0, 2/3, −5/3, 1.5, 0.5 → 0.125, 1.1, 0.405) are
tied to their sentences from `one_step.one_step`. It takes `--page copy.jsx` to check a copy. Clean run:
0 faults, 134 checks (with the rendered text, links and 627 lab states from the 390/32 pass). Mutation
test (`tools/mutate.py` in the scratch folder): ten edited page copies (for example "0.8 ± 0.7", "from 201
to 214", "each of the six", "a tenth of a gram", "186; a random", "came within 3 g", "One dial does the
same") each gave exit 1 with the matching fault; four score shifts in copies of the checker (dropping at 20%
+3 g, teacher −5 g, policy +0.5 g, a fifth of the 1,000-try scores −4 g) each failed the interval check of
its sentence. The clean copy gave 0.

**m6.** Orders drawing: one word, "restless"; the label column widened from 40 to 54 units so that it fits
at the narrowest column.

**Checks.** Built with `build-one-lesson.mjs` (dist-augcur-fix, port 7757, peak 467 MB), stopped by its
pid and deleted. Browser, one size per call through `browser.sh`, with the reviewer's probe (pw.cjs on my
port): 390/32 and 1280/16, 11 drawings and 627 lab states each, 0 label faults (positive control caught),
smallest label 15.2 px, no overflow, no sideways scrolling, no console error. Looked at the orders, tries
and judge drawings at both sizes: "restless" whole and clear of the first panel, notes readable.
`find-jsx-comma-text.mjs` clean; no control bytes; `npm run check:content` passed. Processor time well
under the 2 minutes allowed (all small.sh calls under 1 s user time). `ledger-row-proposal.json` is
revision 2 with the current row unchanged in `previousRevisions`.

## Re-review recheck (round 2)

26 December 2026, independent reviewer. **ACCEPT.** All four blocking items and all six minors of my
round 1 are closed; no regression; two small minors below, neither blocking.

Built copy: `dist-rr2-augcur` on port 7760, bundle `learned-data-Domt5nfN.js` of 21:03:19, build start
21:03:12; newest topic sources (`learned-data.jsx`, `data-provenance.md` 20:48:09, `LdatFigures.jsx`
20:48:24) are older. Evidence: `<scratchpad>/rr/`
(`r2-390.log`, `r2-1280.log`, `out2/`, `mut2/`).

- **B1.** All ten sentences read on the source diff and the rendered page. The departures are fine:
  "0.14 g with an interval from −0.001 to 0.27 g, is not settled" is exact for +0.1369 ± 0.1374 (lower end
  −0.0005) and better than my "0.1 ± 0.1"; the closing table's 20% cell ("200 against 205 to 214, and
  dropping 201, not settled apart") now agrees with section 3. The opening, section 3, section 5, section
  6 and Readiness no longer call a tie an equality, and "comes close" replaces "does the same".
- **B2.** The 186 g sentence names the learned weights with a fixed judge of 48.
- **B3.** "version" is gone from `data-provenance.md`, the page and the bundle (0 hits); "(arXiv v3)".
- **B4.** I looked at the four crops myself. Ren table 1: 67.97 ± 0.62, Random +FT 86.55 ± 0.24 and
  58.54 ± 0.52, Ours 86.92 ± 0.19 and 61.34 ± 2.06, all as printed. RandAugment table 6, Wide-ResNet-28-10:
  reduced 87.7 / 86.8 / 87.4, full 97.4 / 97.3 / 97.4, as printed. AutoAugment table 2: 2.6 ± 0.1; section
  5.1 running text: wholly random policies 3.1%, "2.6% ± 0.1% vs. 3.0% ± 0.1%". All match.
- **m1–m6.** Slope sentence corrected; tries note explains both averages (my 150/132 against the curve's
  167/151 is now stated, not hidden); judge note names the square-root scale; m4's rewording ("Adding the
  twelve hens to the slips, with nothing learned, already saves 20 of those grams", 251.1 − 231.2 = 20.0)
  is accepted, and "19 g against simply adding the hens" in section 3 is consistent with it (39.2 =
  20.0 + 19.3); "restless" is one word, clear of the first panel at 390/32 and 1280/16 (looked at).
- **check_claims.py.** Clean: 0 faults. Eight mutations of my own, different from the author's ("within a
  tenth of a gram", "which is settled", "saves 25", "2.6 ± 1.8", "2.6 g behind", "from 0.001", "within
  1 g", "dropping 203"): each exit 1 with the fault on its own sentence.
- **Ledger.** Proposal revision 2; all 34 raw-byte SHA-256 recomputed and equal; no shipped file unlisted.
- **Browser**, one size per call: 390/32 and 1280/16, 11 drawings and 627 lab states each, elementsFromPoint
  grid plus exact line crossing, injected-line control caught at both sizes, 0 faults, smallest label
  15.2 px, no overflow, no sideways scrolling, no console error. Looked at the orders, tries and judge
  drawings at both sizes.
- **Leaks.** The new numbers (205, 0.14, 0.27, 2.6, 0.8) are not practice answers; 205 also ends task 6's
  solution ("restless third dropped 205 g"), but in an unrelated quantity that gives nothing of the task away.

### Minors (no block)

- Section 5, bullet heading "A sentence is not settled apart from twelve dials learned from past flocks."
  The ten-flock policy in the same bullet (188 g) is settled behind the sentence (+1.75 ± 0.26). Replace
  with "A sentence is not settled apart from twelve dials learned from 40 past flocks."
- `paper-autoaugment-2019-p8-sec5-1.png` shows the 3.1% for wholly random policies and the "3.0%" of the
  comparison, but not the earlier sentence that gives 3.0% for randomised probabilities and magnitudes,
  which the page states. A crop that includes the paragraph above would complete the record.

Not checked this round: 768/32 (not asked), the study programs (not rerun), Wu et al. and the other
text-only sources. Processor time through `small.sh`: under 1 s user time.

## After re-review round 2 (editor)
Minor 1 applied (section 5 heading names 40 past flocks). Minor 2 (fuller AutoAugment crop) left: the 3.0% figure was read in the running text on the page image by the author; record only. Accepted (revision 2).
