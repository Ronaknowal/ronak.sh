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
`C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/closure/ldat/`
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
`C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/closure/ldat/`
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
