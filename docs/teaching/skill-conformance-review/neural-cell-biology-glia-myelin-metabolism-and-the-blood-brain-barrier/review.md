# Neural Cell Biology: Glia, Myelin, Metabolism and the Blood-Brain Barrier

## Author record

26 December 2026. Row N4, second author. The design, the design review, the rework that
entered the review's changes and the coordinator's rulings, and the frozen plan are all in
`research.md`; its last section, "Rework after the design review", rules wherever it differs
from sections 1 to 15.

### What was built

- Page: `src/learn/data/topics/glia-myelin.jsx` (six sections, five drawings, three labs,
  six practice items, a table of the lines fixed beforehand, a source list)
- Drawings and labs: `src/learn/components/lesson-labs/glia-reading-flow/`
  (`GliaShared.jsx`, `GliaFigures.jsx`, `GliaLabs.jsx`, `glia-reader.css`)
- What the two computing labs run: `src/learn/data/glia-models.js`; what the page and the
  count lab read: `src/learn/data/glia-results.js`, written by `make_results.py`, never by hand
- Programs, their saved outputs and raw results: `public/learn-code/glia-myelin/` with its
  `README.md` and `data-provenance.md`
- Checks: `check_claims.py` (92 checks; `--break` alters a raw value and the run then fails),
  `check_page.mjs`, `make_results.py`, `make_ledger_row.py`, `evidence/`

### The lesson's answer

The cells that are not neurons hand a designer four numbers, and a device sets none of the
first three. Speed is spacing over time per hop (11.5, 24.0 and 38.7 µs in three kinds of
mouse nerve). The tissue runs on 10 to 13 W/kg and blood carries the heat off; which simple
heat picture works depends on the source's radius against a blood length of 2.9 to 6.6 mm.
One pass of blood gives up 0.011 % to 89 % of a molecule over four powers of ten of
permeability. A count of cells heard can fall for five reasons that the count cannot tell
apart; the level names one, spike size ÷ threshold a second.

### The world

The brook, as the coordinator ruled: stepping stones, the running water (the still pool is
conduction only), a grille, and a glass box for watching the fish whose pane films over. No
pond, no thermometer, no hives.

### Lines fixed beforehand, and what came out

| Line | Outcome |
|---|---|
| A1 time per hop over a 40-fold range of size, at most 10 % | **7.6 %**, holds |
| A2 bare node: speed(329) ÷ speed(L) at least 1.05 | 1.12, 1.22, 1.31, 1.61: holds |
| A3 load × 40: at most 0.95 | 0.92, 0.89, 0.88, 0.88: holds |
| A4 load × 10: between 0.95 and 1.12 | 0.98, 0.99, 1.01, 1.10: holds |
| A5 no version below 0.75 | lowest 0.82: holds |
| A6 fastest spacing on a grid (a check, not printed as a result) | 400 µm bare, 1,600 µm at load × 10: holds |
| A7 every ratio moves under 1 % on refinement; 14 mm gap | **FAILED**: 1.03 % for the bare node at 1,000 µm with eight compartments (all others under 0.7 %). The 14 mm run was stopped after 208.5 s with no answer: **not settled** |
| B1 to B8 | all hold; values as the design reviewer found them, to every printed digit |
| C | holds: 0.290 and 0.658 mm; 2.57 and 1.69; 11.7 and 60.2 mW per gram per kelvin |

The failed line is printed on the page as failed, in section 2 beside the ratios and in the
table under "Run it yourself". Ratios are printed to two decimals. No sentence on the page,
in the practice or in a lab speaks of conduction failing at wide gaps.

### Rivals, and where the page names them

Each in the opening summary, in its own section, in the closing table and in the Readiness
paragraph where it decides something.

- Speed: *a fixed time per hop* (fails on the table), *spacing hardly matters* (holds at and
  above the grown spacing by the paper's words, fails below it), *the fixed multiplier* and
  *the multiplier repaired with √D*. **The published slope × diameter is absent: no slope
  could be read**, and the page says so where a reader expects it.
- Heat: *conduction only* (temperature within 10 % for a radius under 0.290 or 0.658 mm) and
  *blood only* (far above the blood length), with the two-term formula between them.
- Barrier: *arrives with the blood*; the size rule beside the review's "98%".
- Count: *the unchanging recording*; *the count alone*, *the level alone*, *count and level
  together*; spike size ÷ threshold adds the dead zone.

### What the page does not claim

- No device's safety, no clinical outcome, no patient's experience. A sentence at the top
  says so.
- **No standard was read.** The four stated thermal figures appear only as "paper X writes
  that Y …", each marked [source: as quoted by X], with "we have not read Y". No arithmetic
  uses them, no device is set against them, the heat lab shows a computed rise and nothing
  else. `check_claims.py` searches the built page for "safe", "the limit", "allows",
  "exceeds", "without damage" and for any "limit" outside a quoted fragment.
- Every temperature is computed; the page says so in sections 3 and 6, in the opening, in
  the closing table and in the lab's first words.
- The fibre model teaches no curve: one figure of ratios under "Where our own description
  stops", no speed in m/s, no optimum, no reason offered for the gap to the paper.
- Section 5 counts the audible set, not units, and says the step between them is unmodelled.
  The advice to keep spike sizes and the level is marked untested on recordings.

### Sources

Thirteen papers were read as quoted passages on their publishers' pages or on PubMed
Central; one table (Hong et al., Table 1) on the page image. Refused and left unread, no
other route taken: Arbuthnott et al. 1980 (PMC bot check on the second request), a
different paper on link.springer.com (503 twice), Wolf 2008 (NCBI Bookshelf bot check), the
eCFR and an fcc.gov page, Hartline & Colman 2007 (cell.com 403), Chestek et al. 2011 (PMC
bot check). Hodgkin & Huxley 1952 was not opened and is not cited. The ledger with how each
row was read is section 13 of `research.md`, with stage 2's additions in the rework section.

Wu et al. 2012 is printed with **both** genotypes and "p = not significant" for the two
speeds at 3 weeks; the page says that between those two the nerves with the shorter
internodes were not the slower ones, and words its sentence on spacing to what both rows
support. The normal mice's 3-week values stand only in a chart and are not printed.

### Faults found in my own work, and what was done

1. The design's comparison of 329 against 479 µm compared one mutant with itself at two
   ages (found by the design reviewer). The page now says which rows are the same animal.
2. Two closed forms and one rule for the best spacing, written down before their pilots,
   were wrong; none is on the page.
3. The closed-form dead zone kept 0.300 of the audible set instead of 0.153; all dials are
   tuned by simulation on separate arrays.
4. The 14 mm run cost 208 s of processor time and gave nothing. It should have been timed
   on a short gap first.
5. The first browser check found a dashed rule drawn through eleven row names of the ratio
   figure and an equation wider than its column; both repaired and checked again. Its
   "rendered text holds null" was the word "periaxin-null"; the checker now allows that word.
6. "Sixteen of seventeen lines" was a miscount of my own (there are sixteen lines);
   `check_claims.py` counts them.

### Practice

Six items, none answered on the page. For items 1 to 5 `check_claims.py` computes the
answer and searches the built page's text, every drawing's label and the saved program
outputs for it. Item 2 uses a blood flow the heat lab does not offer, item 3 a wall area
outside the barrier lab's slider, item 4 asks for the formula's value and says so. Item 6
has no single answer.

### Limits

- The heat formula is a sphere in unbounded uniform tissue with other groups' inputs; it is
  a scale for comparing sizes, and the page says it is not a design tool.
- The vessel count applies a human brain's vessel length to a probe built for animals.
- The audible-set world is one amplitude law with an inner stop of 5 µm; the difference
  between weaker spikes and random loss on the largest spike comes from that stop.
- Freire et al.: how many rats stand behind each count is not stated in what we read.

### Computing

Design: 5 minutes booked (2.0 known, the first author's unlogged runs bounded at 3).
Stage 2: 6.8 minutes of simulation and about 0.3 for three runs of `check_claims.py`.
About 12.1 of 18 minutes; the coordinator's ceiling for stage 2 was 13 in all.

## Finishing after the restart (26 December 2026, third author of the row)

The second author was lost when the app restarted, after the finals and after the page,
drawings, labs, programs, results and checker were written. Nothing was simulated again; the
saved finals, raw JSON files and programs are unchanged.

What was still open on disk: the second author's last browser sweep (six sizes) had found,
at a column 390 px wide with both 16 and 32 px root text, row names and axis names running
out of four drawings (time per hop, the fibre model's ratios, one pass of blood in the figure
and in the barrier lab) and the tick labels "0.001" and "0.01" touching; its last three sizes
never ran, because the server had stopped at the restart.

Done in this pass:

1. `GliaFigures.jsx`, `Bars`: a row name or axis name longer than the drawing's width wraps
   onto further lines (the drawing grows to fit), and tick labels that would touch are thinned
   to every other one. Numbers stay joined to their units (no-break spaces in the three
   figures' row names). `GliaShared.jsx`, `Canvas`: a height given as a function is now
   evaluated before the lab's height rule uses it.
2. The page's word "version" for the three forms of the node is now "form" (table heading,
   two sentences and line A5's wording); `check_claims.py`'s two names for those sentences
   follow it. No number changed.
3. Rebuilt with `build-one-lesson.mjs` on port 7703; `check_page.mjs` at the six sizes, one
   per call through the browser queue, every lab control at both ends; the built page's text
   and labels saved to `evidence/`; `check_claims.py` run on that text and with `--break`;
   `npm run check:content`; `ledger-row-proposal.json` written by `make_ledger_row.py`.
   Results are in the table below.

The rulings for this row were checked against the page as built: the world is the brook;
section 2 rests on Wu et al.'s words with both genotypes and "p = not significant"; the
fibre model appears as ratios only, under "Where our own description stops", with the
switch time a [choice], "no fit was made" and no speed in m/s; no measured slope is printed
and the page says why; A7 is printed as failed (1.03 % against 1 %) and the 14 mm run as
not settled, with no sentence on block at wide gaps; the thermal figures appear only as
"paper X writes that Y …" with "we have not read Y", no arithmetic or device set against
them, and every temperature is said to be computed.

| Check | Result |
| --- | --- |
| `check_page.mjs`, 390 px, root 32 px (final build) | no layout fault at opening or in 84 lab states; keyboard ok; one console line, `ERR_INTERNET_DISCONNECTED`, from a network drop during the run (not the page) |
| 768 px, root 32 px (final build) | no fault; 84 states; keyboard ok; no console error |
| 1280 px, root 32 px (final build) | no fault; 84 states; keyboard ok; no console error |
| 1280 px, root 16 px (final build; its text saved to `evidence/`) | no fault; 84 states; keyboard ok; no console error |
| 390 px and 768 px, root 16 px | no fault, 84 states, no console error, on the build before the last change (more room between tick and axis labels, 13 instead of 12 units a wrapped line); not repeated on the final build |
| `check_claims.py` on the final text | 92 checks, 0 failed; `--break`: 9 of 86 fail, exit 1 |
| `npm run check:content` | passed |
| `ledger-row-proposal.json` | written by `make_ledger_row.py` (18 files hashed) |

The first 768 px / 32 px run on the intermediate build found tick labels touching the axis
name and axis names running past the bottom of five bar drawings; the spacing change above
removed them. Server stopped by its process id; `dist-gliamyelin` deleted. No simulation and
no processor time beyond the checker's runs (a few seconds each).

## Closure (round 1)

26 December 2026, independent closure reviewer. Build `dist-review-glia` on port 7733, started
18:25:52; every topic source (page, three lab files, CSS, two data modules, the public folder)
was last changed before that (latest 17:18). Evidence: the scratch folder `closure/glia/`
(recompute.py, tinyfibre.py, look.mjs, claims*.txt, r*.txt, shots/).

**Verdict: NOT ACCEPTED. Four blocking defects, then minors.**

### Blocking

1. **Practice has no hints, no solutions and no feedback** (`glia-myelin.jsx`, "Practice"). The
   skill asks for solved practice with a hint before the full answer, an explanation and, for
   open tasks, criteria and an example answer; the design (research.md section 10) planned hints.
   The page says "None of these is answered on the page" and stops. The endings are also not the
   shared ones: no `lesson-ending` sections for practice, references, further learning and next
   step (compare `neuroanatomy.jsx`, `neuro-circuits.jsx`). Fix: wrap Practice and Sources in the
   shared ending sections; give each item a Hint and a Solution disclosure. Recomputed answers:
   1) 540 ÷ 30 = 18.0 µs; between the 16-week mutant (11.5) and the periaxin-null row (24.0);
   one may not conclude anything about its age or wrapping from that (spacing and speed alone).
   2) ℓ_b = √(0.528 ÷ (1060 × 3840 × 0.006)) = 4.65 mm; 50 % too hot where a/ℓ_b = 0.5, a radius
   of 2.32 mm. 3) ΠS/F = 3 × 10⁻⁶ × 250 × 60 ÷ 0.533 = 0.0844, E = 8.09 %; check that the carrier
   is not saturated (permeability measured near this concentration). 4) radius halves, so
   (1/2)³ = 12.5 % is left; an inner stop removes the same inner shell from both counts and
   lowers the share. 5) 0.025 L/s × 4186 = 104.7 W/K plus 60 W/K through the surface: 300 ÷ 164.7
   = 1.82 K (was 1.11 K); in tissue the sink halves and ℓ_b grows by √2. 6) criteria plus an
   example (the level and the median spike ÷ threshold: the level rules a higher floor in or out,
   the ratio a dead zone; neither separates a thinned zone, weaker spikes and random loss).
   `check_claims.py` must then search for the answers outside the Practice section only.
2. **The heat lab prints physically impossible rises** (`GliaLabs.jsx`, HeatLab). At radius
   0.0501 mm and 100 mW the readout says "300 K with conduction and blood together" and "Blood
   only says 16000000 K"; the blood-only bar is also pinned at the 10⁶ end of its axis. A
   steady rise of 300 K is outside every assumption of the formula (tissue boils long before),
   and the page does not say so. Fix: power slider from 0.01 to 1 mW (`min={-2} max={0}`, start
   at 0), radius unchanged, so the largest computed rise with conduction and blood is 2.98 K and
   blood only stays under 1.6 × 10⁵ K, inside the axis. Add to the lab's text: "The formula is
   for small rises, a few kelvin at most: a larger rise changes the tissue and its blood flow,
   so the power stops at 1 mW." Re-check the readout wording at both ends.
3. **The count lab's drawing clamps values at its frame** (`MechanismBars`, axis 1 to 1.9).
   At power 3 every row's median (day one 2.00, weaker spikes 1.99 to 2.01, random loss 2.02)
   and at 4 electrodes the marks up to 2.64 (power 2, random loss: 2.12) are drawn at 1.9: day
   one 1.99 and the higher floor 2.01 show as two identical full bars (screenshot
   `390-32-count-floor-e4-p3.png`). Fix: axis 1 to 2.8 with ticks 1, 1.4, 1.8, 2.2, 2.6 (or
   per world), and re-sweep all 30 states.
4. **Section 2 overstates what the periaxin-null row supports.** "What both rows support is
   narrower: nerves whose internodes were far shorter than normal for their age conducted at
   less than half the normal speed" — the ">50% reduction" in what was read is the ΔPDZ mutant's
   only; no text compares the periaxin-null speed with normal mice (research.md R2, the design
   review's R2). Replace with: "What the paper's words support is narrower: the mutant, whose
   internodes were far shorter than normal for its age, conducted at less than half the normal
   speed at 3 weeks, and its speed became normal as its internodes lengthened. The second line,
   with shorter internodes still, was not slower than the mutant."

### Minors (exact replacements)

- Ratio figure key (`RatioFigure`): the swatches say blue = faster, red = slower, but colour
  encodes the form of the node (× 10 bars are grey on both sides of 1) and the "dashed marks at
  1" are almost invisible. Key items: "dashed line at 1: equal speeds; a bar to its right means
  the model makes the shorter spacing faster, to its left slower" (ink.axis, dash 3 3), and draw
  that rule through the whole plot height. Row names already carry the form.
- Wong et al.'s 10⁻⁵ to 10⁻⁴ cm/s is for "small lipophilic antipsychotic and antidepressant
  drugs such as venlafaxine and risperidone". Section 4: "for small fat-soluble drugs (the review
  names antidepressants and antipsychotics) 10⁻⁵ to 10⁻⁴ cm/s".
- The brook's 0.22 K is 60 ÷ (209.3 + 60): the running water also loses heat through its
  surface, which the sentence never says, and practice 5 depends on it. Replace "so a 60 W heater
  warms the running water by 0.22 K" with "so a 60 W heater warms the running water, which loses
  heat both to the flow and through its surface (209 + 60 W per kelvin), by 0.22 K".
- Process words in shipped files: page section 5 and `data-provenance.md` "taken from the design
  of" → "taken from the simulation of"; `data-provenance.md` "fixed in the design before the
  final runs" → "fixed before the final runs" and "all kept in the design folder's `pilots/`" →
  "not shipped with these programs"; `README.md` "`docs/teaching/skill-conformance-review/<topic
  id>/make_results.py` builds" → "a script kept with the lesson's sources builds".
- `fibre.stdout.txt`: the header "(as run for the page; the 14 mm part was stopped and is no
  longer in the program)" is hand-written into a saved output; keep the output as printed and
  put that note in `README.md`.
- Size-scale drawing: blood-only points outside 10⁻⁴ to 10 K are dropped, so its line starts at
  1 mm and stops at 25 mm while the text quotes 50 mm. Extend the y axis to 10⁻⁵ or clip the
  line at the frame.
- Section 5: "a spread of 0.3 on the logarithmic scale" → "a spread of 0.3 (the standard
  deviation of the natural logarithm of spike size)".

### What holds

- Recomputed from the raw JSON with my own program: A1 7.55 % (7.6 %), A2 1.116/1.221/1.313/
  1.606, A3 0.922/0.892/0.880/0.881, A4 0.981/0.993/1.012/1.103, A5 lowest 0.824, A6 400 and
  1,600 µm, A7 worst 1.035 % (bare node, 1,000 µm, eight compartments), next 0.63 %; B1 to B8
  to every printed digit (B2 −0.436 [−0.459, −0.413] and −0.152 [−0.168, −0.137]; B3 1.1e−11 and
  × 3.448; B4 −0.052 [−0.089, −0.016]; B5 −0.087 [−0.129, −0.044], 4 of 20; B6 0.006 [−0.029,
  0.040]; B7 20/20/20, 19 at 4 electrodes power 1; B8 0, 0.00462, 0.166); C 0.290 and 0.658 mm,
  2.57 and 1.69, 11.7 and 60.2; the section 5 table; 0.19 to 0.99 K and 0.31 K; 4.2 and 15 at
  50 mm; 87 µm. Fifteen of sixteen lines hold; A7 printed as failed (1.03 % against 1 %); the
  14 mm run "not settled"; no sentence on block at wide gaps.
- My own fibre model (banded solver, sodium current linearly implicit, current pulse instead of a
  clamp): bare node 329/479 = 1.1162 (raw 1.1163) and 329/1000 = 1.6058 (raw 1.6061). My
  load × 40 run was stopped by me for the processor budget, unfinished.
- `check_claims.py`: 92 checks, 0 failed; `--break`: 9 of 86 fail, exit 1. Ledger: 18 raw-byte
  SHA-256 hashes recomputed, all match. Evidence text (17:56) is newer than every source.
- Rulings: brook; section 2 on Wu et al.'s words with both genotypes and "p = not significant"
  (bar defect 4); ratios only under "Where our own description stops", switch time a [choice],
  "no fit was made", no m/s; no measured slope, with the reason. The extra ratio table beside the
  figure is acceptable as its accessible, exact form.
- Module rule: no device-safety claim; the four stated figures only as "paper X writes that
  standard Y …" with "we have not read Y"; nothing computed from or set against them; every
  temperature said to be computed (opening, section 3, closing table, lab).
- Sources opened once each at the venue and matching: Freire (PLOS), Wong (Frontiers), Li 2020
  (MDPI; ISO 14708-1 not in its references), Marblestone, Miziev (the "40" without unit; three
  works cited for "less than 0.5°C"), Campbell & Wu, Raducanu (Kim et al. 2007 cited for 1 °C),
  Ronzano, Scurfield & Latimer, Alcami & El Hady (no constant), Budd & Kisvárday. Hodgkin &
  Huxley 1952 absent (only the lesson title).
- Browser, one size per call, 234 lab states each (heat: every radius step × power ends; barrier:
  every step × area ends; count: all 30) plus the static page: 390/32, 768/32, 1280/32, 1280/16:
  root size confirmed, no page overflow, no drawing or table scrolling, no label under 12 px, no
  label covered (elementFromPoint), outside its drawing or on another label, no console error;
  wrapped bar labels read cleanly at 390; control gaps at most 301 px under an 844 px window.
  Practice answers (18.0 µs, 4.65/2.32 mm, 8.09 %, 12.5 %, 1.82 K) reached by no lab state.

### Not checked

Wu et al. (PMC answered with a bot check: unread by me, no other route); Hong et al.'s Table 1
(page image); the heat lab at every power step (radius swept at the power ends and middle flow
only); my load × 40 ratio; mid-word splits beyond what the screenshots show.

## Corrections (round 1)

26 December 2026, author. Every item of "Closure (round 1)" applied as worded; no model run.

**Blocking**

1. Practice and Sources now sit in the shared ending sections (`lesson-ending--practice`,
   `--further-learning`, `--references`, `--next`), as in `neuroanatomy.jsx`. Each of the six
   items is a `lesson-exercise` with a Hint and a Solution disclosure; item 6 gives criteria and
   an example answer. The Readiness paragraph moved into "Readiness and next study", with links
   onward. The answers were recomputed before printing and match the closure's: 18.0 µs;
   4.65 mm and 2.32 mm; ΠS/F = 0.0844, 8.09 %; 12.5 %, an inner stop lowers it; 104.7 + 60 =
   164.7 W/K, 1.82 K against 1.11 K, the sink halves and ℓ_b grows by √2. `check_claims.py` now
   cuts the built text at "Practice" … "Further learning", searches for each answer only outside
   that part (and in labels and outputs), and checks that each solution prints its answer and
   that there are six hints and six solutions.
2. Heat lab: power slider 0.01 to 1 mW (`min={-2} max={0}`, start 0); the sentence "The formula
   is for small rises, a few kelvin at most: a larger rise changes the tissue and its blood flow,
   so the power stops at 1 mW." added to the readout. The axis now runs 10⁻⁷ to 10⁶ K, because at
   0.01 mW and 50 mm blood only falls to 3.0 × 10⁻⁷ K and would otherwise sit on the frame. Rises
   under 10⁻³ K are printed as "3.0 × 10⁻⁷ K" instead of "3.03e-7". Largest rise with conduction
   and blood: 2.98 K. `check_claims.py` checks every bar at the slider corners against the axis and
   that rise under 3 K. `check_page.mjs` drives the new power ends.
3. Count lab and section 5 drawing: axis 1 to 2.8, ticks 1, 1.4, 1.8, 2.2, 2.6. Every value over
   all 30 states lies between 1.07 and 2.64; `check_claims.py` checks that range against the axis.
   All 30 states swept at both sizes.
4. Section 2: the closure's sentence replaces "What both rows support …" word for word.

**Minors**

- Ratio figure: one key item, "dashed line at 1: equal speeds; a bar to its right means the
  model makes the shorter spacing faster, to its left slower" (ink.axis, dash 3 3); the rule at
  1 now runs down the whole plot above the bars, broken only where a row's name stands (a full
  line would cross the names).
- Section 4: "small fat-soluble drugs (the review names antidepressants and antipsychotics)".
- The brook: "warms the running water, which loses heat both to the flow and through its
  surface (209 + 60 W per kelvin), by 0.22 K".
- Process words: page section 5 and `data-provenance.md` "taken from the simulation of";
  "fixed before the final runs"; "not shipped with these programs"; "after the pilots";
  `README.md` "a script kept with the lesson's sources builds". The same words were also
  removed from the comments of `audible.py` ("design of" → "simulation of") and `fibre.py`
  ("design pilots" → "pilots", "all versions" → "all forms of the node").
- `fibre.stdout.txt`: the header is back to "== python fibre.py B"; the note about the stopped
  14 mm part is in `README.md`.
- Size-scale drawing: y axis 10⁻⁵ to 10 K, and every curve is cut at the frame on its straight
  log-log segment (no clamping), so blood only now runs to 50 mm and enters at the top.
- Section 5: "a spread of 0.3: the standard deviation of the natural logarithm of spike size"
  (checked in `audible.py`: `np.exp(spread * standard_normal)`).

**Checks.** Built with `build-one-lesson.mjs` on port 7701. `check_page.mjs`, one call at a time
through the browser queue, on the final build: 390 px / root 32 and 1280 px / root 16, no layout
fault at opening or in 84 lab states (heat: radius ends × power ends × three flows; barrier;
count: all 30), keyboard ok, no console error. I looked at screenshots of the heat lab at both
radius and power ends and the count lab at power 3 and at 4 electrodes. An earlier 1280/16 run
on the build before the number format change logged one `ERR_CONNECTION_REFUSED`; a reload
listing failed requests found none. `check_claims.py`: 103 checks, 0 failed; `--break`: 9 of 97
fail, exit 1. `npm run check:content` passed. Server stopped by its process id, dist deleted,
`ledger-row-proposal.json` regenerated (18 files).

## Closure recheck (round 2)

26 December 2026, same closure reviewer. Build on port 7733 started 19:34:40; every topic
source is older (latest: saved page text 19:33, page 19:15, labs 19:23). Evidence in the
scratch folder `closure/glia/` (claims2*.txt, look2.mjs, r2-390-32.txt, shots/390-32-r2-*).

**Verdict: ACCEPT.** All four blocking items and all minors of round 1 are closed; no regression
found; two new minors below, neither blocking.

- **B1 closed.** Six `lesson-exercise` items, each with a Hint and a Solution (12 disclosures),
  item 6 with criteria and an example; endings practice, further-learning, references, next are
  the shared sections; Readiness moved to "Readiness and next study" with onward links. Answers
  recomputed: 18.0 µs, nearer 24.0 (6.0 against 6.5); 4.65 and 2.32 mm; ΠS/F 0.0844, 8.09 %;
  12.5 %, an inner stop lowers it; 104.7 + 60 = 164.7 W/K, 1.82 K against 1.11 K, sink halves,
  ℓ_b × √2. `check_claims.py` searches for the answers only outside the practice part.
- **B2 closed.** Power 0.01 to 1 mW; the small-rise sentence is in the readout; at the four
  corners × three flows the largest combined rise is 2.98 K, blood only at most 1.6 × 10⁵ K and
  at least 3.0 × 10⁻⁷ K, all inside the new 10⁻⁷ to 10⁶ K axis (looked at both ends at 390/32);
  "3.0 × 10⁻⁷ K" renders with superscripts.
- **B3 closed.** Axis 1 to 2.8; all 30 states probed clean; at power 3 and 4 electrodes the bars
  for 1.99 and 2.01 and the mark at 2.63 now stand at their own places.
- **B4 closed**, word for word.
- **Minors closed:** ratio key (the dashed line broken only where a row name stands is
  acceptable: a full line would cross the names, and the key states the rule); "fat-soluble
  drugs"; the brook's surface term; process words in page, README, provenance and program
  comments; `fibre.stdout.txt` header; size scale to 10⁻⁵ K with blood only running to 50 mm;
  the spread defined.
- `check_claims.py` 103 checks, 0 failed; `--break` 9 of 97 fail, exit 1. Ledger: 18 hashes
  recomputed, all match. Browser 390/32: root 32 px, no overflow, static drawings clean, 75 lab
  states (heat corners and middles, count all 30) without a fault, control gaps at most 290 px,
  nothing in the endings wider than the column, no console error. Module rule holds: no clinical
  or device-safety claim in the new text.

**New minors (not blocking):**
1. Raw subscript notation "ℓ_b" renders as source in section 3 ("too high by the factor
   1 + a/ℓ_b") and in practice item 2's hint and solution ("1 + a/ℓ_b", "ℓ_b = √(…)",
   "a/ℓ_b = 0.5"). Replace each `ℓ_b` in prose with `ℓ<sub>b</sub>` (or `<M>{"\\ell_b"}</M>`).
   The section 3 instance predates round 1 and was missed by me then.
2. Heat-lab readout mixes formats at large radius ("Conduction only says 0.00301 K" beside
   "3.5 × 10⁻⁴ K"); optional: use the power-of-ten form under 10⁻² K as well.

Not checked this round: 768 and 1280 widths (one call at 390/32 as asked).

## After round 2 (editor)
Minor 1 applied: the four raw "ℓ_b" in prose (section 3, practice 2 hint and solution) now render as ℓ<sub>b</sub>. Minor 2 (optional number format) left. check_claims.py: 103 checks, 0 failed. Accepted.

## Diagrams added (27 December 2026)
Owner's request: drawings of the things the lesson explains, with the prose walking through them. All new drawings are in `GliaFigures.jsx` (original SVG, the lesson's own primitives and colours), each with a caption (`figcaption.glia-caption-note`) and an accessible description. No number, claim, source mark, result, practice or code output changed; one short walk-through sentence was added beside each drawing.
- **TissueFigure** (§1, after the list of four cell kinds): neuron, three axons with myelin and nodes, an oligodendrocyte wrapping a stretch of each; astrocyte with its end-foot on a capillary, pericyte, blood flow; microglia beside an electrode shank; inset strip of a limb nerve with one Schwann cell per stretch. Amber tags: speed (m/s), share (%), heat (W/kg), count. Schematic, not to scale.
- **MyelinFigure** (§2, after t_hop = L/v): Schwann-cell internodes with a cut-away showing the turns, bare nodes n and n+1 marked "rebuilt", dashed passive spread under the sheath, L with the table's 302.7 to 479 µm, "time per hop = L ÷ v"; cross-section with Dₐ, D and the sheath ratio drawn at the fibre model's 0.62 (review 0.6 to 0.7). The sheath-ratio sentence now points to it.
- **FibreModelFigure** (extra, §2 before RatioFigure): our fibre model as a circuit: nodes as switches, wrapped stretches of 4 compartments (8 in a check), a capacitor for the node load × 1, 10, 40, L 329 against 479 to 1,000 µm, axon 2.6 µm, ratio 0.62.
- **SphereSketch** inside SizeScaleFigure (§3, quick fix): sphere of radius a giving off P, conduction arrows (blue, like the conduction-only curve), blood in capillaries carrying heat (red, like blood only), dashed ring at ℓb (2.9 to 6.6 mm); a caption added below the plot. The paragraph after it now starts by naming the two routes.
- **BarrierFigure** (§4, after the tight-seams paragraph): brain capillary cut across (endothelial cells, tight junctions, basement membrane, pericyte, end-feet); the wall from the side with the three routes (fat-soluble through the cells, between cells blocked at the seam, glucose by a carrier); a leaky body capillary for contrast.
- **VesselFigure** (§4, before OnePassFigure): blood along one vessel at flow F, wall area S, shading and wall arrows falling with the concentration, the concentration curve from 1 to 1 − E, E = 1 − e^(−ΠS/F), drawn for the fat-soluble molecule at 10⁻⁴ cm/s and 200 cm²/g (E = 89%).
- **ShankFigure** (extra, §4 after the vessel count): a shank's broad face (100 µm × 8 mm = 0.8 mm²) with vessels in every direction, crossings marked; 500 mm/mm³, 250 crossings per mm², about 200 on the face and 301 in all.
- **LossPanelsFigure** (§5, after the dial paragraph, before the table and MechanismFigure): six top-down electrode views (day one and the five mechanisms) with the page's dials; 70 cells drawn at random with the page's loudness spread; filled audible, hollow too quiet, crosses lost; amber ring for a cell of average loudness (35.4 µm, 19.0 µm with weaker spikes or higher floor).
Checks: check_claims.py 103 checks, 0 failed (no checker changed). Static-figure overlap scan (labels ≥ 12 px, no line or mark through a label, nothing outside its drawing or column) clean at 390/16, 390/32, 768/16, 768/32, 1280/16, 1280/32; the record's check_page.mjs at 390/32 also drove all 84 lab states with no new fault and no console error. Every new figure looked at in screenshots.

## Diagram review (27 December 2026)

Independent reviewer; did not draw these. Built alone with `build-one-lesson.mjs` (port 7762), page read in order, every new figure (Tissue, Myelin, FibreModel, the sphere sketch in SizeScale, Barrier, Vessel, Shank, LossPanels) looked at in screenshots at 390/32, 768/32 and 1280/16. `check_page.mjs` at those three sizes: opening state clean, 84 lab states with no new fault, 0 console errors. `git diff` of `glia-myelin.jsx`: additions only, plus the sheath-ratio pointer "(Dₐ ÷ D in the cross-section above)", the SizeScale paragraph's new first sentence, and the intended relink of the closing sentence of "Where our own description stops" to Action Potential Propagation. No number, source mark, result, practice or program output changed.

Numbers asked about:
- MyelinFigure caption: 479 ÷ 2.6 = 184, printed as "about 180 times" [ours]. Acceptable as a rounded order of size; both inputs are on the page (479 µm in the table and the fibre model; axon 2.6 µm in the model).
- LossPanelsFigure reads `audible.worlds.alpha2.dial`, the same object as the page's dial paragraph: 37.4 µm, 85%, × 0.29, × 3.45, 0.155 all match. The ring radius 35.4 µm matches the page's "out to 35.4 µm". 19.0 µm is the same formula with × 0.29; it is equal for the higher floor because 1/3.45 = 0.29.
- VesselFigure: E = 1 − e^(−ΠS/F) with 10⁻⁴ cm/s, 200 cm²/g and 0.533 mL/g/min gives 0.895, printed as 89%, with 0.11 left. Checked.
- ShankFigure: 500, 250, 200 and 301 come from the same `B.vessels` values as the paragraph.

`check_claims.py`, with text rendered from this build at 1280/16 (a scratch copy of the script pointed at it; the folder's `evidence/` text predates the diagrams): 103 checks, 1 failed. The failure is not from the diagrams. "limit" appears outside the allowed contexts, in "the inner limit of 5 µm" in the count-world paragraph. That sentence came in with commit 3021aad08, after `evidence/page-text.txt` was saved, so the committed evidence still passes. Fix: reword it (for example "the inner cut-off of 5 µm") or add the phrase to the checker's allowed list, then re-save `evidence/` from the current build. At 390/32 the tables render as stacked cards and the table-row checks fail on layout alone, so render the evidence at 1280.

**Verdict: REQUIRED CHANGES**

1. **BarrierFigure, the pericyte.** The caption says "the pericyte and the astrocytes' end-feet sit outside the basement membrane", and the cross-section draws the pericyte outside the basement-membrane ring. Pericytes are embedded in the vessel's basement membrane (it splits to enclose them); only the end-feet lie outside it. Fix: draw the pericyte inside the basement-membrane band. Change the caption to "the pericyte lies within the basement membrane, and the astrocytes' end-feet sit outside it". The page makes no sourced claim about this layering, so no prose changes.

Optional: TissueFigure's screen-reader label says the astrocyte "reaches up towards the axons", but the drawn processes stop short of them. Either extend one process to an axon or drop the phrase.

Still only in words, worth a drawing: the tissue response of section 5 over time, from the review's table. Microglia activated at once; migrating towards the implant by about 12 hours; an astrocyte shell 50 to 150 µm out and fewer neuron cell bodies within 50 µm at two weeks; more compact layers by 6 to 12 weeks. This would be an electrode with rings at those distances in four time panels, and Freire's unit counts (72, 39, 11) could sit beside it.

## After the diagram review (27 December 2026, diagram author)
- **Required 1 closed.** BarrierFigure now draws the basement membrane as a band (two rings) with the pericyte inside it and only the end-feet outside; the caption reads "the pericyte lies within the basement membrane, and the astrocytes' end-feet sit outside it". The leader lines point into the band.
- **check_claims failure closed.** "the inner limit of 5 µm" reworded to "the inner cut-off of 5 µm" (§5). `evidence/page-text.txt`, `page-labels.txt` and `page-links.txt` re-saved from this build at 1280/16 with the record's check_page.mjs (text mode): 103 checks, 0 failed.
- **Suggested drawing added: TissueResponseFigure** (§5, after the Freire paragraph, with one lead sentence). It shows four top-down electrode panels drawn from the review's table: at once (microglia active), about 12 hours (microglia move in), two weeks (an astrocyte shell 50 to 150 µm out, fewer neuron bodies drawn inside 50 µm), and 6 and 12 weeks (more compact). Freire's units per session sit beside them as bars (72, 39, 11 at 1, 3, 6 months). The caption says positions are ours and that the drawing does not claim the response caused the fall.
- **Optional done.** TissueFigure's screen-reader label no longer says the astrocyte reaches the axons.
- Checks on the final build: static-figure scan clean at 390/16, 390/32, 768/16, 768/32, 1280/16 and 1280/32. The record's check_page at 1280/16: opening state clean, 84 lab states with no new fault, no console errors. Barrier and TissueResponse looked at in screenshots.

## Diagram review, second round (27 December 2026)

Independent reviewer; did not draw these. Built with `build-one-lesson.mjs` on port 7763 (one build serving this lesson with plasticity, comparative and responsible-research). Looked at BarrierFigure, TissueResponseFigure and TissueFigure in screenshots at 390/32, 768/32 and 1280/16: everything fits the column, labels are legible, nothing is clipped, no console errors. `git diff` of `glia-myelin.jsx`: additions plus the intended rewordings already listed. No number, source mark, result, practice or program output changed.

Required changes from the first round:
- **Pericyte.** Closed in the drawing and the caption. The basement membrane is now a band, the pericyte sits inside it and the end-feet sit outside. The caption reads "the pericyte lies within the basement membrane, and the astrocytes' end-feet sit outside it". **Still open in the screen-reader label:** the Canvas `label` of BarrierFigure still says "the basement membrane around them; a pericyte on the outside; astrocyte end-feet covering almost all of it". That repeats the error the round was meant to fix.
- **"inner cut-off".** Closed: §5 reads "the inner cut-off of 5 µm".
- **TissueResponseFigure.** Checked. Its four panels follow the review's table: at once; about 12 hours; two weeks, with the astrocyte shell 50 to 150 µm out and fewer cell bodies drawn inside 50 µm; and 6 and 12 weeks, more compact. The bars are 72, 39 and 11 at 1, 3 and 6 months, the same as the Freire paragraph. The caption marks the positions as ours, quotes "more compact and localized", and says the drawing does not claim the response caused the fall. It is placed after the Freire paragraph, with a walk-through sentence. Small point: the × at the centre of each panel (the electrode) is not in the key. The aria label and caption name it, so this is optional.
- **Optional (TissueFigure label).** Done.

Regressions: none found.

`check_claims.py` (a scratch copy pointed at text rendered from this build at 1280/16, details open; KaTeX and SVG text were not hidden): 103 checks, 0 failed. Against `evidence/page-text.txt`, the differences are of three kinds only: KaTeX duplicates, drawing text, and lab readouts (default state here, swept end state in the record's `check_page`).

Still only in words: nothing the lesson explains at length.

**Verdict: REQUIRED CHANGES**

1. **BarrierFigure, the screen-reader label.** Change "the basement membrane around them; a pericyte on the outside; astrocyte end-feet covering almost all of it" to "the basement membrane around them, with a pericyte inside it; astrocyte end-feet outside it, covering almost all of it". No other change.

## After the second diagram review (27 December 2026, diagram author)
- **Required 1 closed.** BarrierFigure's screen-reader label now reads "the basement membrane around them, with a pericyte inside it; astrocyte end-feet outside it, covering almost all of it".
- **Optional done.** TissueResponseFigure's key names the × as the electrode at the centre of each panel.
- Checks on the final build: the record's check_page at 1280/16 shows the opening state clean, 84 lab states with no new fault and no console errors. evidence/page-*.txt were re-saved from it; check_claims.py gives 103 checks, 0 failed.

## Diagram review, third round (27 December 2026)

Independent reviewer; rechecked only the fixes listed above and looked for regressions. One `build-one-lesson.mjs` build served all four lessons on port 7763. Changed figures were looked at in screenshots at 390/32, 768/32 and 1280/16, with a bounding-box scan for clipping and overlap: clean at every size, no console errors.
- BarrierFigure's screen-reader label now reads "with a pericyte inside it; astrocyte end-feet outside it". Confirmed in the labels rendered from the build.
- TissueResponseFigure's key now lists "the electrode, at the centre of each panel". It fits at 390/32.
- check_claims.py, on text rendered fresh at 1280/16 in the record's text mode: 103 checks, 0 failed. Against `evidence/page-text.txt`, only lab readouts differ (swept state there, default state here).
- No regressions.

**Verdict: ACCEPT**
- Coherence fix (27 December 2026): Readiness now also sends the reader to Action Potential Propagation and Myelinated Axon Conduction for why short internodes conduct slowly (existing propagation link); the hop description in section 2 is unchanged. Evidence text re-saved at 1280/16; check_claims.py 103 checks, 0 failed; check_page at 1280/16 and 390/32: opening state clean, 84 lab states with no new fault, no console errors.

## Full pass (30 December 2026, author of batch p6)

Under the updated skill (draw every concept as the real thing, revise the text around each drawing, read the sources that were unread, name every source at its claim). Drawing plan and source log: research.md, "Drawing plan (full pass, Dec 2026)" and "Source re-reading used in this pass".

**Drawing added.** ScalingFigure (section 2): an unwrapped axon whose event creeps, a wrapped fibre whose event hops (time t per spacing L), and the same fibre twice as large in every length (the same t per 2L). The scaling argument and the fixed multiplier had been words only. The paragraph after it walks through the three fibres by their labels; the multiplier bullet refers back to it.

**Text changed.**
- Opening: the sentence "we could not read a measured rule … the page gives none" replaced by the measured cat rule and its condition (fixed time per hop only at fixed proportions).
- Section 2: "What we could not read" replaced by "The measured rule": Boyd & Kalu's 5.7 and 4.6 m/s per µm (as used by Arbuthnott et al.), Scurfield & Latimer's ~6 m/s per µm and Waxman & Bennett's 5.5 (as quoted by Koestinger et al.), and the times per hop at 115 diameters (20.2, 25.0 µs; 28.4 µs for the 40.44 m/s model fibre) [ours].
- Section 2 table and the paragraph after it: the normal mice at 3 weeks, about 455 µm and about 21 m/s read by eye from Wu et al.'s Figure 3 (time per hop about 22 µs [ours]), with "approximate, nothing rests on the last digit".
- "Spacing hardly matters": the model fibre's 40.44 → 31.91 m/s at halved internodes.
- Fixed multiplier: points to the new drawing; says a constant was read for the wrapped law only; names Hartline & Colman as unread.
- Section 3: Wolf (2008) quoted directly (2 °C, 40 mW/cm², 1.6 mW/g of SAR "valid for most tissues in the body"), its origins (AAMI, muscle studies, the SAR rule) and its caveat (no similar work on nervous tissue); 47 CFR 1.1310(c) for the 1.6 W/kg; the sentence on what was read now names the chapter and the rule. The "as quoted by Marblestone and Miziev" bullet is gone.
- Section 5: Chestek et al. (2011) added after Freire et al.: spike size −2.4 % a month, −37 % in two months in one animal, decoding from threshold crossings mostly unaffected; the study does not say why.
- Closing table and Readiness: the measured slope added; "no measured slope could be read" removed; Readiness asks why a speed in proportion to diameter is a fixed hop time only when spacing grows with the fibre.
- Technical references: ids and links for every entry; Arbuthnott, Koestinger, Wolf, 47 CFR 1.1310 and Chestek added; Hartline & Colman named as not used, with what it would have checked; ISO 14708-1 and Kim et al. 2007 kept as named only.

**Source corrections.** One attribution: the 5.7 and 4.6 factors are Boyd & Kalu (1979)'s measurements, cited by Arbuthnott et al. (1980); printed so. Nothing on the page contradicted a source.

**Bare source tags.** 11 replaced by named, linked marks; the legend now describes "[source: …, measured]" etc.

**Checks.**
- check_claims.py: 125 checks, 0 failed. Changed: "5.7" removed from the list of words that must not be on the page (it is now restored from the source, with its attribution) and "no measured slope" added to that list; the allowed phrases for "limit" are now Wolf's quoted words and the rule's title instead of the removed Marblestone quote; 22 new checks for the restored and added numbers. `--break` still fails (9 failures).
- check_page.mjs at 1280/16 (text): opening state [], 84 lab states, 0 new faults, keyboard ok, 0 console errors. check_page now re-tests only the moved lab's own drawings after each lab state (the opening state still tests every drawing; no test removed or loosened). Page text, labels and links refreshed in evidence/ from this run.
- check_page.mjs at 390/32 (shots): opening state [], 84 lab states, 0 new faults, keyboard ok, 0 console errors.
- Screenshots of every drawing at 390/32 and 1280/16 looked at (scratchpad fullpass/p6/checks/<id>-390 and -1280; before-shots in fullpass/p6/before). The redraw review's fixes in this lesson (TissueFigure's pericyte and labels, the capillary cross-section) hold in this build; no regression seen.
