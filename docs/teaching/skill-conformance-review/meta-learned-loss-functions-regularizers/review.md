# Meta-Learned Loss Functions & Regularizers: record

## Author record (26 December 2026)

**Page:** `src/learn/data/topics/learned-loss.jsx`. Eight sections, one of them "Deeper" (searching for formulas), nine drawings, three labs, seven practice tasks. Programs, raw scores and provenance: `public/learn-code/learned-loss/`. Design, review, frozen plan, repair and outcomes: `research.md`.

**The answer the page gives.** Yes, past tasks can teach what to train on, and here the lesson fits in one sentence: aim about two minutes later and let no trip pull too hard. With 300 past commuters that sentence, with four dials, is level with 14 free numbers; with 30 it is better. A belief counted from the past, told how trips arise, is better than both. With 100 trips of one's own, the judged score beats every learned loss.

### The review's changes

- Centre moved to the way of working (learn freely, draw, say, tune). The page says that the sentence was written after looking, and that forms were then fixed.
- Rounded corner and counted belief are rows of the main table and stand in the answer.
- The stair is called "distance walked"; both orders are given in numbers; every arm of the main table is scored at its place of rest.
- 16 past sets with 30 commuters; the result with and without the one far set.
- Penalties with 28 and with 12 trips. The hoped-for case for learning failed; the page says so.
- Formula search: one paragraph and a drawing in section 4, the rest in section 7, marked as skippable. 11,120 trainings are given as on handwritten digits; the 171 days are gone; Raymond and colleagues appear with both halves.

### A fault found and repaired

The search for dials got stuck in some sets. How it was seen, defined and repaired stands in `research.md` and `data-provenance.md`. All sets were repeated; first results are kept.

### For the reviewer to look at

- The formula search was handed minimum and maximum. The page calls it support, not proof.
- Every loss gets the exact average trip (31.4). With 30 past commuters a counted average would be off by about a minute. The pull to it is weak (about .05), and it is the same for all losses, but it was not tested.
- Practice tasks 6 and 7 rest on 3 past sets.
- One adapted number (two in the rain model). No network was trained; what the page says about networks comes from papers.
- Intervals are over past sets on one exam list. Intervals over commuters are in `results.json` and similar.

### Not done

ML3, MetaReg, GLO, TaylorGLO and AdaLFL were not run. The full site build was not run. Ledger, registry, blueprint and `sm-terms.md` were not edited; the lesson was added to the manifest with the given script.

### Checks, last run on the final text

- `check_claims.py` with the text and links of the built page: 0 faults (labs against Python, page data against raw scores, intervals, numbers in sentences, saved output, practice answers in the body, link targets).
- `test_learned_loss.py`: all passed.
- `check_page.mjs` at 390 px (root 16 and 32), 768 and 1280 px: no overflow, no label outside or on another, no scrolling equation, no console error, in all 124 lab states tried at each size.
- `npm run check:content` and `npm run check:repository`: passed.
- Looked at: all drawings and opening labs at 390 px with both roots, tables at 768 and two at 1280 px. The page text of sections 6 to 8 was not looked at as a picture (the browser stops at about 16,000 px), only its drawings, lab and tables.

### Found and fixed while checking

First drawing: a label left the picture, and the number called "average" already held the pull to the average (35.2 for 35.6). Second lab: an advice beyond 72 minutes left the picture. The sentence that the free loss leads on the 600 commuters of the lab was wrong and is gone. Provenance: sizes of the exam lists, and that the average trip is given exactly.

### Computing

About 23.4 of 24 approved processor minutes, checks included.

LESSON READY

## Closure (round 1, 26 December 2026, independent reviewer)

**NOT ACCEPTED.** One blocking defect, in a lab drawing. Everything else I checked holds: the centre, the mid-run repair, the few-past claim, the failed penalty expectation, the published sources and the whole layout.

Built copy `dist-review-learnedloss`, served at port 7670, build started 2026-12-26 10:05:04. Every topic source is older: `learned-loss.jsx` 08:54:31, `MlossFigures.jsx` 08:37:33, `MlossLabs.jsx` 08:27:50, `MlossShared.jsx` and `mloss-reader.css` 08:16:40, `learned-loss-results.js` 08:16:36, `learned-loss-model.js` 08:14:54, the whole of `public/learn-code/learned-loss/` by 08:35, `navigation.js` 08:50:33. My scripts: `scratchpad/closure/mloss/` (`recompute.py`, `repair2.py`, `rest.py`, `labs.py`, `look.mjs`, `zoom.mjs`, `shots.mjs`); pictures and logs in `scratchpad/closure/mloss/o/` and `.../s/`.

### Blocking

**1. A line through a drawing label in the first lab, in every state where the advice does not move.** `MlossLabs.jsx`, `StepLab`, the branch `Math.abs(r.advice - 20) > 0.3 ? … : [[x(20), 18], [x(20), 30]]` with the label `<T x={x(r.advice)} y={22}>`. When the advice stays at 20 the vertical mark is drawn from y = 18 to y = 30 at the same x as the label, so the arrow runs straight through the digits. Zoomed picture: `scratchpad/closure/mloss/o/zoom-p0q0.png`; full state `scratchpad/closure/mloss/o/390-32-steplab-p0q0.png`. It reads as **20:00**, a clock time, in a lesson about minutes before a train. Reachable at both ends of the sliders and wherever 3p ≈ q (my sweep hit it at p = q = 0, at p = 1 q = 3 and after an outer step from p = q = 0), at every width and root I tried. **Fix:** draw the stationary mark clear of the label (for example from y = 26 to y = 36), or lift the label to y = 16.

### Minors (none of these blocks)

1. Section 7, the bill: "5.56 hours, against 1.50 for the plain loss and 1.85 for a loss learned beforehand (AdaLFL)". Read on the paper (arXiv 2301.13247v3, table 2): 1.50 is the baseline, **1.85 is ML3**, **5.56 is AdaLFL**. As written, "(AdaLFL)" sits next to the offline loss and can be read as naming it. Put the name beside 5.56.
2. The penalty lab's numbers come from **one** past set (201) in the **12-trips** condition (`make_results.py`: `pen["runs"]["12 trips, %d past, set 201"]`), while the table beside it gives means over 8 sets for four conditions: the lab's 2.35 against the table's 2.33. The shape lab gets a sentence saying why it differs; this one gets none. Add one.
3. The penalty lab's third button, "seven counted", is the table's "counted from all together". With two counting rows in the table the short label is ambiguous.
4. No link to **PAC-Bayes Bounds for Meta-Learning** anywhere, though the design review asked for "one link each" (M37, M38) at the penalty border and the id exists in `navigation.js`. The M37 link is on the page, but in section 4, not at the penalty.
5. `learned-loss-model.js`, `average`: the comment says "Average over the page's 200 commuters"; it is 600, as the page's own caption says. Source comment only.
6. `data-provenance.md`: "the caps now earn .12 in place of about .06". From `runs/first/stairs.json` the first figure is **.051**.
7. Section 1: "a pull to the average of all past trips, which is 31.4 minutes". 31.4 is the world's exact expected trip (`AVERAGE = CHANCES.mean() * HOLD`, 30 + 1.4), not an average of drawn past trips. The parenthesis and the provenance line cover the point; the phrase itself could say "the exact average trip".
8. Practice 6 answers "no", but of the three printed pairs the fading dial is marginally ahead in two (6.186 against 6.189; 6.195 against 6.199). The numbers are printed and the real finding (f stayed between 46 and 93 minutes) is given, so nothing is hidden; "no clear gain" would be exact.
9. The opening says "a loss with 13 free numbers"; the table's row says 14. Section 4 explains the difference (13 pulls plus the pull to the average), but the two figures stand far apart.
10. In the "trips of one's own" drawing the free-loss circle sits under the sentence's triangle at 5 and 20 trips and is hard to make out.
11. At extreme dials the shape lab's curve leaves the top of its frame (the code keeps only |pull| ≤ 8) with no cue that it carries on.
12. Not this lesson's: the site's floating "Sections n/13" pill covers running text at 390 px.

### What I checked, and what holds

**The centre, recomputed from the saved per-set exam scores** (`runs/main_300.json`, `runs/main_30.json`, `main_*_2xx.npz`), not from `results.json`. Every mean agrees to 1e-15. Five trips, 300 past, mean over the 8 sets: squared 6.787, judged 6.400, own lopsidedness 6.415, extra 6.318, rounded corner 6.267, extra + one cap 6.216, **the sentence 6.196**, **free loss 6.199**, **counted belief 6.123**, best possible 6.121, own 75% point 6.561. Sentence minus free loss **−0.003 ± 0.011**, so a draw inside the frozen ±.04. Counted belief minus free loss −0.076 ± 0.014; judged minus free at 100 trips −0.092 ± 0.024, at 20 trips −0.012 ± 0.020. Every stored interval in `results.json` reproduces my own t interval.

A first reader does get the plain answer, and the draw is stated as a draw, not as a win: the opening says the sentence "does as well", section 4 prints 6.196 against 6.199 with the interval, the closing table says "with 300 past commuters both alike", and the Readiness line says "did as well as the free loss". The share of the gap that the free loss closes is .883, which the opening calls "almost nine tenths".

**The mid-run repair.** `search_again.py` with `tune_well` in `losses.py`. The three candidates are scored by `judged(advice(name, d, y), later)` on the **past** commuters only; the exams are scored afterwards, in a second pass over the sets. I confirmed independently that the kept past score is never worse than the first run's in any set or arm. The repair went to every form with more than one dial and only to those: own lopsidedness, rounded corner, extra, extra + one cap, extra + two caps all changed in some sets (300 past: 5, 3, 4, 5, 4 of 8; 30 past: 12, 11, 6, 10, 11 of 16), while squared and judged were not touched — and for those two I checked that the kept dial is the lowest of the five saved neighbours (factor e and e² each way) in all 24 sets, so leaving them out is sound. The free loss and the counted belief are untouched, as stated. "Stuck" by the written rule (first score more than .003 above the repaired best) comes out as 1 of 8 at 300 past and 7 of 16 at 30 for the sentence, exactly as `data-provenance.md` says, and `search_again.stdout.txt` lists them set by set.

Exam means, first against final, five trips: the sentence **6.1982 → 6.1962** (300) and **6.2756 → 6.2935** (30) — the two figures reported. The rounded corner moved **6.2629 → 6.2674** and **6.3437 → 6.3627**; both are in the provenance table too. Nothing else moved by more than .0012. That the repair made two rivals slightly *worse* on the exam is itself evidence it was driven by the past scores alone. One note, not a fault: the repeated staircase run kept 7 of the first run's 10 settings (the three combinations with caps but no own step, and the unstepped shifted start, were dropped). None of the dropped ones is printed.

**The 30-commuter claim.** 16 sets, recomputed: −0.1297 ± 0.0972, better in **15 of 16** sets; dropping set 203 gives −0.0928 ± 0.0614; against the free loss stopped early, +0.0763 ± 0.0533 in the sentence's favour. The far-off set is told three ways: the table's "best and worst set" column shows the free loss at 6.24 to **7.29**, the text says "A part of this comes from one set in which the free loss went far astray", and it prints the lead without that set. The page claims no more than this, and the closing table scales it right ("with 30 the sentence ahead", "free loss no better than the judged score"). Given that the interval excludes zero with the outlier, without it, and against the stopped-early control, the claim as written is carried.

**The exact average trip.** `AVERAGE` is the world's exact expected trip and every loss arm is handed it. The page says so in section 1 ("we give every loss this exact value") and `data-provenance.md` gives the size of the error that counting would bring: "300 commuters with 25 trips would know it to about a third of a minute, 30 commuters only to about one minute". No conclusion rests on it. Every loss arm gets the same value, so the comparisons among them are internally fair, and a mis-centred pull would in any case be absorbed by the learned extra, which both the sentence and the free loss have. The counted belief, which wins, is the one arm that does **not** get it: `count_belief` fits the average, the spread and the 20 shares from the past trips, so the handout favours the arms it beats. It is marked as told in four places: the table row "belief counted from the past, told how trips arise", the section-4 bullet, the closing table's "it was told the true form", and the answer.

**The failed expectation on penalties.** It is told. Section 6 ends with "Seven strengths help a lot. That they were learned does not", the table prints all five rules with their worst set, and `data-provenance.md` has a "Not as expected" line naming the miss. The section survives it because the conclusion moved rather than being defended: the closing table now reads "count spreads from all past tasks together", and the honest residue — "when the best strengths can not be counted: with networks, with other scores, with weights that depend on each other" — is a statement about where learning is left, not a rescue. The numbers check out: 12 trips, 10 past, learned 2.25 against 2.03 counted from all together, and 2.61 (worst 4.43) for the naive count that the page calls shaky.

**The formula search.** Nothing is claimed beyond support. Section 4 names the parts, including minimum and maximum, and says "This supports the sentence, but it does not prove it independently: we had put the minimum into the box of parts". The counts hold: 7 of 8 searches with both an extra over .5 and a cap, the eighth (set 204) `u + 2`, 585 to 642 candidates each, and set 207's raw tree really is `min(u, 4) + 2`, the "typical result" quoted. No stronger wording anywhere on the page, in the closing table or in the Readiness line.

**Sources, read at the papers themselves.** GLO (arXiv 1905.11528v3): Baikal `−(1/n) Σ [log y_i − x_i/y_i]`, 0.9899 / 0.9933 / 0.9947 over 10 trained models each, learning rate .01, minimum "near 0.71", parts log/square/root/+−×÷ with leaves x, y, 1, −1, 2,000-step candidate trainings — all as printed, and the page marks the square brackets as its own. 11,120 does **not** appear there, and the page does not say it does: it takes the figure from TaylorGLO (arXiv 2002.00059v4, §6.2), which reads "GLO required 11,120 partial evaluations" on MNIST, "the top TaylorGLO loss function only required 448", "mean testing accuracy of 0.9951" — the page's "11,120 partial trainings on the digits … 448 for a better result (99.51%)". No GPU-day figure is in that paper, and the 171 days are correctly gone. Raymond et al. (2209.08907v3): both halves are there and both are printed — "artificially large" at a small rate, and "when a near-optimal α value is used, performance improvement is consistently better than the baseline", which they read as not primarily a rate effect; table IV confirms that every learned loss is worse than the baseline on AlexNet and VGG-16 when carried from CIFAR-10 to CIFAR-100. AdaLFL (2301.13247v3, table 2): 1.50 baseline, 1.85 ML3, 5.56 AdaLFL — the numbers are right, the name is placed loosely (minor 1). ML3 (1906.05374v4): two hidden layers of 40 units on target and prediction, "a fixed learning rate α=η=0.001", the baseline on the same rate, no rate search reported, and §IV-A3 reuses one learned loss across depths. MetaReg (the NeurIPS PDF, read from the publisher's own bytes): table 4 is Baseline 79.9, DropConnect 80.1, Default L1 79.7, Weighted L1 83.7, Weighted L2 83.2, with "Default L1 … where the weights φi = 1" — the page's three figures and its "a plain L1 penalty with strength 1" are exact, and no search over one common strength appears. TaylorGLO theory (2010.00788v5): theorem 3 covers any α in (0,1) for a third-order TaylorGLO loss, which the page states plainly. MeTAL carries exactly one clause and no number ("Baik and colleagues (2021) let the loss adapt to each few-shot task as well"), and the reference list says "abstract only". No site refused me and no mirror was used.

**Borders.** M32: the only sentence about learned optimisers is "A learned optimiser changes how we walk. A learned loss changes where the walk comes to rest", plus the honest caveat that at very few steps the two cannot be told apart. No claim about what M32 found, so nothing can contradict its corrected "needed but not sufficient" finding. M34: one sentence, "a cap is a weight on a far trip", and a link; the page teaches nothing about how much a small judge can decide, so the two cores stay apart. M13 is the slope through a step ("There it changes the start; here it changes the loss"), M16 the slope at a place of rest, M35 settings from past tuning, M37 the counted belief. The published loss lesson is cited for the balance of pulls at rest and the published regularisation lesson for one common strength. Only the M38 link is missing (minor 4).

**Labs.** I drove 165 states myself — the author's 124, plus both ends of every step-lab slider with an outer step from each, seven extreme corners of the shape lab for all four commuters, and the penalty lab's full 3 × 2 × 5 — and recomputed every readout from the raw data with my own Python (`labs.py`): new advice, cost and both slopes; the shape lab's 600-commuter cost, the chosen commuter's own cost and the place of rest named in the picture's description; the penalty lab's own miss from a ridge I solved myself. All agree, bar three last-digit rounding ties at exactly .005. The clamps work: from p = q = 0 an outer step gives .45 and 0, from p = q = 3 it gives 3 and 2.85. No label leaves its picture in any state, including the advice past 72 minutes, which is drawn as "83.9 →" at the frame edge. The three labs share no state. Opening states match their controls, and the shape lab's opening (squared error, no caps) gives 6.82 against the sentence's dials at 6.23, below the free-loss mark of 6.25 shown beside it.

**Practice.** I solved all seven by hand or by program. 1: above 7/3, below 1, advice 30.4, cost 7.8, slopes −2.1 and +.9. 2: step .2, and the Adam caveat is right. 3: φ = 34 with 45 capped, check 11 > 4, average 35.33, and 32.5 without the extra. 4: 16/4 = 4 and 16/.25 = 64, the first effect. 5: the four asks are the right ones. 6 and 7 rest on three past sets (201 to 203), which both the solution and `data-provenance.md` say. Their numbers match `runs/practice.json`: 6.222/6.226, 6.189/6.186, 6.199/6.195, f between 46 and 93 minutes; 3.41 → 3.37, cap above 3.13, absolute error 3.20, extra −.4. No answer appears in the body, in any of the 165 lab readouts or picture descriptions, in any shown output, or in `learned-loss-results.js` outside the fields the solutions themselves print. The shape lab does not use practice 3's trips. (The answers to 6 and 7 do sit in `practice_dials.py` and `runs/practice.json`, which cannot be avoided: the page prints those numbers in its solutions and the raw scores of printed numbers have to be in the repository.)

**Layout.** Direct loads of the topic URL at 390, 768 and 1280 px with a real 32 px default font, and again at 16 px, with a persistent Edge profile. No page overflow, no table and no drawing scrolling sideways, no equation scrolling, no clipped element, no label under 12 px, no label outside its drawing or over another, no KaTeX error, no raw TeX, no `NaN`/`undefined`/`Infinity`, no green, no console error, in the opening state and after the whole lab sweep. Line boxes of all 183 to 363 paragraphs, list items and cells measured at each size: none out of its box once the visually hidden MathML is discounted. Every control is at most 235 px from the nearest edge of everything it changes, against a viewport of 844. All tables turn into cards at 390 and every card repeats its column name; the longest table has 11 rows against the limit of 12, so nothing is hidden behind "Show all". The table component re-measures on `fonts.ready` and on `loadingdone`, and my re-check after the fonts settled found nothing new. I looked at all nine drawings and all three labs as pictures at 390 with the 32 px font, and read the running text of sections 6 to 8 from the built page rather than as pictures: the way to the station (average 35.6, 75% point 32.0, best 30.9 — the earlier label fault is gone), the two loops, the hand step, the pulls (flat near 3.1 above and −2.0 below, as the dials say), the staircase (8.13, 6.79, 6.32, 6.20, floor 6.12), the seven strengths, the tree, the eight formulas and the trips curve. Picture files: `scratchpad/closure/mloss/s/390-32-F-*.png`.

**Checks I ran.** `npm run check:content` and `npm run check:repository` again, after the sentence was removed: both pass (3885 dependencies, 25676 files). `check_claims.py` on a plain Windows console (`powershell`, no UTF-8 coaxing): 0 faults, 93 lines, including the 12 link targets and the 5 bundle files against the built page's own text and links; it writes nothing. `test_learned_loss.py` run from outside the bundle folder: all passed, output identical to `test_learned_loss.stdout.txt`. `node scripts/find-jsx-comma-text.mjs`: clean. JSX line-break run-ons, both patterns, over all four source files: none. `mloss-reader.css` braces balanced, 46 and 46. No user name, no local path, no `scratchpad`, no process or revision word in any shipped file. All **70** raw-byte SHA-256 hashes in `ledger-row-proposal.json` recomputed and matching, and no topic file is missing from that list.

### What I did not check

I did not re-run `main_run.py`, `search_again.py`, `stairs.py`, `penalties.py`, `formulas.py`, `elsewhere.py` or `practice_dials.py` — that is far past the review budget — and I did not run `summarise.py`, which would rewrite `results.json`. Instead I recomputed every printed mean, interval, count and difference from the raw run files and the per-commuter `.npz` scores myself, which is what those programs feed. I did not open Barron (1701.03077); nothing numeric rests on it. I did not run the full site build. I did not enumerate the shape lab's whole 21 × 24 × 24 × 4 grid; I drove 83 of its states, including every corner and both ends of each slider.

## Author's corrections after round 1 (26 December 2026)

No program was run again; no result changed.

- **Blocker.** `StepLab`: the mark for an advice that does not move now runs from y = 27 to y = 38, below the label. Looked at with p = q = 0, p = 1 and q = 3, after an outer step from p = q = 0, and p = q = 3, at 390 px with root 16 and 32. `check_page.mjs` drives these states and now also looks for lines through labels in every state.
- 1: AdaLFL stands beside 5.56, ML3 beside 1.85. 2: the page says that the penalty lab uses one of the eight past sets, with 12 trips; `check_claims.py` compares lab, raw file and table. 3: the button reads "seven counted from all", and the text names its row. 4: PAC-Bayes Bounds and Bayesian Meta-Learning are linked at the penalty. 5: comment corrected. 6: provenance says .118 in place of .051. 7: section 1 says "the average trip" and that one would count it in practice. 8: "no clear gain", better by a hair in two sets, worse in one. 9: the opening says 14 numbers; section 4 is called "What a free loss finds". 10: the free-loss circle is larger and surrounds the triangle. 11: an arrowhead shows where the curve goes on outside the frame. 12: not this lesson's.
- Checks: `check_page.mjs` at 390 (root 16 and 32), 768 and 1280 px, 128 lab states each: no fault (the tree drawing is left out of the new line test, its lines end behind filled boxes). `check_claims.py`: 0 faults. `check:content` and `check:repository`: passed.

CORRECTIONS DONE

## Closure recheck (round 2, 26 December 2026, independent reviewer)

**ACCEPT.** The blocker is closed, all ten minors are closed, and I found no regression. Scripts: `scratchpad/closure/mloss/r2.mjs`, `r2b.mjs`; evidence in `scratchpad/closure/mloss/r2/`, `r2s/`, `r2t/`, `r2u/`.

Fresh build: start 2026-12-26 **10:53:14**, later than round 1's 10:05:04; `dist-review-learnedloss` written 10:53:25. No topic source is newer than the build start — the latest are `learned-loss.jsx`, `MlossFigures.jsx`, `MlossLabs.jsx`, `learned-loss-model.js` and `check_claims.py` at 10:47:16 and `data-provenance.md` at 10:47:15. `learned-loss-results.js` is untouched since 08:16:36 and no file under `runs/` changed, so no result moved, as claimed.

### 1. The blocker

Closed. `StepLab` now draws the stationary mark from y = 27 to y = 38, below the label at y = 22. I measured the nearest ink under the advice label in 17 step-lab states at 390 px with root 32 and 12 states at root 16 — the three you named (p = q = 0; p = 1 with q = 3; after an outer step from p = q = 0), p = q = 3, both ends of both dial sliders with the later trip at 16 and at 30, outer steps from the ends, and two near-misses of the standing condition (p = .1 q = .3, p = .2 q = .6). In every one the gap below the label is 3 to 4 px and the label is clear; nothing collides with it from below either, and the arrow stops short of the trips axis. Pictures: `r2/r2-390-32-steplab-p0q0.png`, `r2/zoom-fixed.png`, `r2b-390-16-steplab-p0q0.png` — "20.00" now reads as a number, not as a clock time.

I then swept 167 lab states at 390/32 (all three labs: the author's grid, seven extreme corners of the shape lab for all four commuters, the penalty lab's full 3 × 2 × 5, and the standing step-lab states) with my own detector, which samples 81 points along every `line`, `path`, `polyline`, `polygon` and `circle` against every label box, also checks filled rects over labels, and grants **no** exemption to any drawing. Nothing was found in any state beyond the tree lines discussed below. Static checks again at 768/32, 1280/32 and 1280/16: no page overflow, no table or drawing scrolling, no clipped text, no label outside or over another, no sub-12 px label, no KaTeX error, no console error.

### 2. The exemption in their checker

**Sound, and it hides nothing today — but it is wider than it needs to be.**

Why it is right: `TreeFigure` paints the six connectors first and then each node as `<R … fill={ink.fill} o={1} />` with its text on top, so a connector that reaches a node's centre is covered by an opaque box. I did not take that on trust. My detector reports each sampled hit together with `document.elementFromPoint` at that point: all five hits in that drawing come back **covered** — the stroke is never the topmost element there. Looking at the picture at 390/16 and 390/32 confirms it: no line is visible over "+", "min", "2", "u" or "4". The one tree line that is *not* behind a box, the dashed "swap" arrow at y = 62, runs from x = b − 36 to x = a + 44 and so stops outside both the "2" box (ends a + 39) and the "u" box (starts b − 33); the word "swap" sits above it at y = 52. The drawing is also static — no lab state reaches it.

Where it is weak, for the record and not as a condition: the exemption is a prefix match on the drawing's own description (`!name.startsWith('The formula')`) and switches the line test off for that whole picture, so a line that really did cross a label there would pass in silence, and any future drawing whose description starts the same way would be exempted too. One line removes the need for it: keep a hit only when the stroke is the topmost element at the sampled point, `document.elementFromPoint(z.x, z.y) === e`. That is what my own run used, and with it the tree needs no special case while the rest of the page stays covered.

**Would the new test have caught the blocker?** Yes, demonstrated rather than argued. I ran their detector verbatim against the live page, then moved the stationary mark back up into the label box where round 1 had it, and ran it again. Fixed geometry: `[]`. Round-1 geometry: `["Trips of 18 and 26 minutes, ad: line through “20.00”"]`.

### 3. The nine minors

All closed, each read on the built page.

1. "…report 5.56 hours for their method **AdaLFL**, against 1.50 for the plain loss and 1.85 for a loss learned beforehand with **ML3**." That is table 2 of arXiv 2301.13247v3 exactly, and the ambiguity is gone.
2. "The lab uses the strengths from one of the eight past sets, with 12 trips from each past commuter, so its averages differ a little from the table." `check_claims.py` now carries a test of its own, "penalty lab: set 201 of the table's 12-trip columns", which passes.
3. The button reads "seven counted from all", and the text adds "'Seven counted from all' is the last row of the table."
4. "…is the question of **PAC-Bayes Bounds for Meta-Learning**", with **Bayesian Meta-Learning** named in the sentence before it, both in the penalty section. The link resolves in `navigation.js`; all 13 topic links and 4 bundle files still check out.
5. `learned-loss-model.js`: "Average over the page's 600 commuters."
6. `data-provenance.md`: "the caps now earn .118 in place of .051" — both figures match what I recomputed from `runs/stairs.json` and `runs/first/stairs.json` in round 1.
7. (my minor 8) "In our three past sets there is no clear gain: 6.222 against 6.226, 6.189 against 6.186, 6.199 against 6.195 with the new dial. That is a hair better in two sets and worse in one." Now exact about what the printed numbers show.
8. (my minor 9) The opening says "A free loss, with 14 numbers learned from 300 past commuters", which agrees with the table's column, and section 4 is now "What a free loss finds".
9. The free-loss circle is enlarged and rings the triangle, so both marks are readable at 5, 20 and 100 trips; and an arrowhead now shows where the shape lab's curve carries on outside its frame (`r2s/390-32-L-shape-high.png`). I checked the arrowhead's guard cannot misfire: `pull(0)` is the extra, between 0 and 4, so the visible stretch is never empty and the two end segments always have points to draw from.

### 4. My minor 7

Taken, and well put: "The simplest help from the past is a pull to the average trip, which is 31.4 minutes. (In practice you would count it from past trips; we give every loss the exact value.)" The page no longer calls the exact figure an average of drawn trips, and the reader is told both what is given and what one would really do.

### 5. Regressions

None. The 167-state sweep above covers the states their own 128-state run made before the exemption was added, and it was run with no exemption at all, so nothing the exemption could mask was skipped. (The exemption is in the checker, not the page, and the page files were last written at 10:47:16, before `check_page.mjs` at 10:51:39, so their four-size run did see the final page.) `check_claims.py` on a plain Windows console against the newly built page's text and links: **0 faults**, including the new lab-against-raw-file-against-table test and the word and leak tests. All **70** raw-byte SHA-256 hashes in the regenerated `ledger-row-proposal.json` recomputed and matching, with no topic file left out. `npm run check:content` and `npm run check:repository`: both pass (3893 dependencies, 25705 files). Every number on the page still comes from the `results.js` I recomputed from the raw runs in round 1, which has not been touched.

Nothing is left open. The lesson is accepted.


## After round 2 (editor)

I took the reviewer improvement rather than leave the weakness recorded: the line-through-label test now keeps a hit only when document.elementFromPoint at that point is the line itself, so a stroke painted behind a filled box is not a hit and the formula-tree drawing needs no exemption. The prefix match on the drawing description is gone, which also means a future drawing cannot inherit the exemption by being described the same way. Verified by the reviewer in their own run: with this rule the fixed page reports nothing and the round 1 geometry still reports the line through the advice label.


## Re-review on Opus 5.5 (round 1)

26 December 2026, independent closure re-review, done as a fresh round 1. **NOT ACCEPTED: seven blocking defects.** Six are wording (a tie written as an equality, or a simple rival's settled lead softened) together with the checker that let them through. One is a drawing fault in the first lab that earlier rounds missed because they never set the later trip to 18 or 26.

Built copy `dist-rr-lossfn`, port 7748, build started 2026-12-26 20:03:23. Every topic source is older (latest 10:47:16). My scripts and evidence are in `scratchpad/closure/rr-lossfn/`: `recompute.py` and `recompute.out` (every comparison from `runs/*.json` with paired t intervals over sets), `cc_mut.py` and the mutation runs, `rr.mjs` and logs `o390-32.log`, `o768-32.log` and `o1280-16.log`, and pictures in `o/`, `o768/` and `o1280/`.

### Blocking

**B1. The step lab draws a line through a trip label.** File: `MlossLabs.jsx`, `StepLab`. The later-trip arrow `<L c={ink.judged} p={[[x(later), 74], [x(later), 49]]} />` runs through the label "18" when the later trip is 18, and through "26" when it is 26. It does this for every p and q, at 390/32, 768/32 and 1280/16. The detector puts the stroke topmost at the crossing, and the pictures `o/390-32-mloss-step-lab-p1q1t18.png` and `...t26.png` show it plainly. These are the two values a learner is most likely to try. Fix: stop the arrow below the number whenever it would cross it, for example `p={[[x(later), 74], [x(later), Math.abs(later - 18) < 1.5 || Math.abs(later - 26) < 1.5 ? 66 : 49]]}`. Then sweep every later trip from 16 to 30.

**B2. A tie is written as an equality: the sentence against the free loss, with 300 past commuters.** The difference is −.003 ± .011, so the interval holds 0 and the result is not settled. The page writes it as an equality in four places. Replace:
- Opening: "That sentence, written as a formula with four dials, does as well." becomes "That sentence, written as a formula with four dials, cannot be told apart from the free loss here: the difference is not settled."
- Section 4, after the interval: add "The interval holds 0, so the difference is not settled."
- Closing table: "with 300 past commuters both alike, with 30 the sentence ahead" becomes "with 300 past commuters not settled (−.003 ± .011), with 30 the sentence ahead".
- Readiness: "a sentence with four dials did as well as the free loss" becomes "a sentence with four dials could not be told apart from the free loss (not settled)".
`check_claims.py` line 43 currently encodes "does as well" as |mean| + half-width < .04. Change it to test "not settled" (|mean| < half-width) and tie it to the new sentence.

**B3. "Wins against every learned loss" at 100 trips overclaims.** The judged score against the judged score with its own lopsidedness, which is a learned 2-dial row of the table, gives −.029 ± .050: not settled (7 of 8 sets). Every other learned row is settled behind. Replace:
- Opening: "With a hundred trips of one’s own, training on the judged score wins against every learned loss." becomes "With a hundred trips of one’s own, training on the judged score beats every learned loss except its own lopsided form, against which it is not settled."
- Section 8: "At 100 it is ahead of all of them, by … against the free loss." becomes "At 100 it is ahead of all of them except the judged score with its own lopsidedness (not settled, .03 ± .05), by … against the free loss."
- Closing table: "ahead of every learned loss at 100 trips" becomes "ahead of every learned loss at 100 trips but its own lopsided form (not settled)".
- Readiness: "with a hundred examples the judged score itself did better, too" becomes "with a hundred examples the judged score itself did better than every learned loss but its own lopsided form".
`check_claims.py` line 46 compares means only and leaves "own level" out. It must use intervals over all learned rows.

**B4. At 20 trips the judged score's settled lead is softened.** Section 8 says "At 20 trips, the learned losses have lost their lead over the judged score." Against the sentence the judged score is settled ahead, −.017 ± .013 (7 of 8). It is also ahead of the extra alone and of extra + cap above. It is not settled against the free loss (−.012 ± .020), the rounded corner (−.014 ± .020) and its own lopsided form. The 75% point of one's own trips, with no past at all, is also settled ahead of the sentence (−.015 ± .013) and not settled against the free loss (−.010 ± .020). Replace with: "At 20 trips the judged score is ahead of the sentence (by .017 ± .014) and of the forms with an extra or one cap; against the free loss and the rounded corner it is not settled. Even the 75% point of one’s own trips, with no past at all, is ahead of the sentence." `check_claims.py` line 47 tests means only.

**B5. "No better than" is used for a tie, with 30 past commuters.** The judged score against the free loss is +.027 ± .144, not settled. Meanwhile the free loss stopped early is settled ahead of the judged score, −.080 ± .049 (12 of 16 sets). The page never says so, and this is a rival comparison it omits. Replace:
- Section 8: "The free loss is now no better than the judged score with one dial." becomes "Against the judged score with one dial, the free loss is not settled (.03 ± .14 in its favour); stopped early, it is ahead of it (.08 ± .05)."
- Closing table, third row: "free loss no better than the judged score" becomes "free loss against the judged score not settled; stopped early, ahead of it".

**B6. "Counting does as well" with long records.** Counted from all together minus learned, at 28 trips: −.045 ± .057 with 10 past and −.014 ± .025 with 30 past. Both are not settled. Replace:
- Section 6: "Counting does as well with long records, and better with short ones, but only if done with care." becomes "With long records, counting and learning are not settled apart; with short ones counting is better, but only if done with care."
- Closing table: "as good as learned with long records, better with short ones" becomes "against learned not settled with long records, better with short ones".
Add a `check_claims.py` test that both 28-trip intervals hold 0 and both 12-trip intervals exclude it.

**B7. "As good as an extra" in section 5 is a tie written as an equality.** The shifted start against the extra with its own step after five steps is −.0026 ± .0065, not settled. Replace "After five steps that is as good as an extra; later the walk forgets its start." with "After five steps it cannot be told apart from an extra with its own step (6.315 against 6.318, not settled); later the walk forgets its start." Add a test.

**Checker (part of B2 to B7).** `check_claims.py` can fail, and it ties several hand-typed figures to their phrases. On a copy pointed at a mutated page copy, changing ".09 ± .06" to ".08 ± .06" or "15 of 16" to "14 of 16" failed. These mutations all passed with 0 faults:
- "the sentence stays ahead (" changed to "the sentence falls behind (";
- "Counting does as well with long records" changed to "Counting is far better with long records";
- the closing-table penalty cell changed to "far better than learned";
- "as good as an extra" changed to "far worse than an extra";
- an added "It also loses to the extra alone.";
- "1.5 for each unit" changed to "2.5".
Each sentence that B2 to B7 changes needs a `need()` whose condition is the interval for that sentence.

Process word (rulings: "No … process words (… version …) in any shipped file or on the page"). Technical references: "version 4", "version 5", "version 3" and "version 3". The links already pin the arXiv revision. Replace ", version 4, sections" with ", sections", and likewise for the other three.

### Minors

1. Section 8, "this was best in every test above in which we ran it": at 100 trips the counted belief against the judged score with its own lopsidedness is −.047 ± .050, not settled. Write: "this was best in every test above in which we ran it, settled everywhere but against the lopsided judged score at 100 trips". `check_claims.py` line 62 compares means only.
2. Bundle: `README.md` "the repaired search for dials" and the `search_again.py` docstring "the repaired search for the dials" are revision words. Write "the search for dials with three starts". The docstring change alters a hashed file, and the ledger must be regenerated.
3. Section 3's hand numbers (1.5, .5, 1.45, .85, 21.75, 6.75) are right (I recomputed them), but no check reads them from the sentence (skill item 13).
4. First drawing at 390: four of the five trips overlap as hollow circles and read as three. A small vertical jitter, or "four trips near 30" in the caption, would help.

### What holds

- **Every printed comparison, recomputed with paired t intervals.**
  - 300 past, five trips: free minus squared +.588 ± .015, minus judged +.201 ± .018, minus extra +.119 ± .013, minus rounded corner +.068 ± .019. All are settled, as written.
  - Counted belief against free −.076 ± .014, against the sentence −.073 ± .010, against the best possible +.002.
  - Gap closed .883 ("almost nine tenths").
  - 30 past: sentence minus free −.130 ± .097 in 15 of 16 sets; without set 203 −.093 ± .061; stopped early minus sentence +.076 ± .053. These match ".13 ± .10", ".09 ± .06" and "± .05".
  - Other routes: the lead over squared error is settled in every world.
  - Stairs: 8.13, 6.79, 6.32, 6.20 and floor 6.12. Distance first 1.34, .47, .12; extra first .85, .97, .12. Distance is largest in 8 of 8 sets. Gain 1.90. Extra at the common step 5.76 to 7.11. Steps .352 to .409.
  - Dials: extra 1.78, caps 1.32 above and 3.79 below.
  - Formulas: 7 of 8 with extra and cap, 585 to 642 candidates, set 207 `+(2, min(u, 4))`, set 204 `u + 2`.
  - Penalties: all 20 cells and the worst sets. 1.74, 5.72, 6.09, 4.43. Seven against one strength settled everywhere; counting better with 12 trips (−.216 ± .170 and −.070 ± .045).
  - Practice 1 to 7 all recompute, including 6.222/6.226, 6.189/6.186, 6.199/6.195, f from 46 to 93, and 3.41, 3.37, 3.13, 3.20, −.4. No answer appears in the body, in any lab state or picture label, or in shown output.
- **Sources, opened at the venue.** The table figures were seen on page images.
  - AdaLFL table 2 (arXiv HTML v3): CIFAR-10 + VGG-16 1.50 / 1.85 ML3 / 5.56 AdaLFL.
  - EvoMAL table IV (HTML v3): on AlexNet and VGG-16 the baseline is best and every learned loss is worse.
  - MetaReg table 4 (NeurIPS PDF page 8): Baseline 79.9, Default L1 79.7, Weighted L1 83.7.
  - From running text: GLO 0.9899 / 0.9933 / 0.9947, 2,000-step candidate training and minimum near 0.71; TaylorGLO §6.2 11,120 / 448 / 0.9951.
- **Layout.** These checks were direct loads at 390/32, 768/32 and 1280/16, run as separate calls.
  - No page overflow, no table, drawing or equation scrolling, no clipped text, no mid-word splits, no sub-12 px label, no raw TeX or NaN, no console error.
  - No green or olive: the computed colours in the whole lesson were hue-checked, and the palette is blue, salmon, violet, amber and warm greys.
  - Tables are cards at 390, with at most 11 rows.
  - Control gaps are at most 235, 303 and 146 px against viewports of 844, 1024 and 900.
  - I looked at all nine drawings and the three labs at each size.
- **Labs.** I drove 1,227 lab states per size with a detector that counts a crossing only where the stroke is topmost (`elementFromPoint`).
  - Step lab: every later trip from 16 to 30 with six p and q corners.
  - Shape lab: every extra value at four cap corners, and every cap value at both extra and opposite-cap ends, for all four commuters.
  - Penalty lab: all 30 states.
  - B1 is the only fault found.
- **Ledger.** All 70 hashes in `ledger-row-proposal.json` and all 71 in the ledger row match the raw bytes, and no topic file is missing. Appending this section changes the hash of `review.md`.
- **Other checks.** CSS braces balance at 46/46, the JSX comma-text scan is clean, and there are no JSX line-break run-ons. No local path or user name appears in any shipped file. `check_claims.py`: 0 faults on the current page.

### Not checked

- I did not rerun the experiment programs, and `summarise.py` would rewrite results. Instead I recomputed from `runs/`.
- I did not sweep the full p × q grid of the step lab: its labels depend only on the advice, which stays inside 18.5 to 24.5. I also did not sweep the full cap × cap grid of the shape lab at every extra.
- I did not see MetaReg's sentence naming art painting and ResNet-18 on an image: the PDF viewer would not leave page 8. The table values themselves were seen.
- I did not open Barron, ML3 or the TaylorGLO theory paper.

## Corrections (re-review round 1)

26 December 2026. No experiment program was run again and no saved result changed. Every interval below was recomputed from `runs/*.json` (paired t intervals over past sets) before any sentence was written; all of the reviewer's numbers held except one half-width, noted under B4. Evidence in `scratchpad/closure/lossfn-fix/`: `rc.py` and `rc.out`, `mut.py` and `mut.out`, `cc1.out` and `cc_page.out` (checker without and with the built page), `look.mjs` with `o390.log` and `o1280.log`, and pictures in `o390/` and `o1280/`.

### Blocking

- **B1.** `MlossLabs.jsx`, `StepLab`: the later-trip arrow now stops at y = 66, below the trip number, whenever the later trip lies within 9 drawing units of 18 or 26 (`[18, 26].some(v => Math.abs(x(later) - x(v)) < 9)`). The test is in drawing units, not minutes, so it holds at every width. One minute is at least 11.6 units and a two-digit label is about 12 units wide, so only 18 and 26 trigger it. Every later trip from 16 to 30 was swept with six p and q corners, at 390/32 and 1280/16: no line through any label. I looked at the pictures at 18, 24 and 26. At 18 and 26 the arrow points up to the number.
- **B2.** I used the reviewer's wording in the opening, section 4 (new sentence "The interval holds 0, so the difference is not settled."), the closing table and Readiness. The closing-table cell prints the interval from the data, "not settled (−0.003 ± 0.011)", in the same format as section 4. I also checked the sentence "So the free loss did not win": it agrees with the tie and is now tested.
- **B3.** I used the reviewer's wording in the opening, the closing table and Readiness. Section 8 now reads "At 100 trips it is ahead of every learned loss except the judged score with its own lopsidedness (not settled, .03 ± .05), by 0.09 against the free loss". Judged minus own lopsidedness is −.0286 ± .0502. Every other learned row is settled behind.
- **B4.** Section 8 now reads: "At 20 trips the judged score is ahead of the sentence (by .017 ± .013) and of the forms with an extra or one cap; against the free loss, the rounded corner and its own lopsided form it is not settled. Even the 75% point of one’s own trips, with no past at all, is ahead of the sentence." **One reviewer number was wrong.** The proposed text said ".017 ± .014", but the unrounded half-width is .01346, so the page prints .013, as the reviewer's own finding did. I added its own lopsided form to the not-settled list (−.026 ± .052). The other figures: ahead of extra alone −.118 ± .018 and of extra + cap above −.083 ± .011; not settled against the free loss (−.012 ± .020) and the rounded corner (−.014 ± .020). The 75% point against the sentence is −.0148 ± .0130.
- **B5.** I used the reviewer's wording in section 8 and the closing table, with the numbers from the runs: free minus judged −.0267 ± .1443; stopped early minus judged −.0802 ± .0488, in 12 of 16 sets.
- **B6.** I used the reviewer's wording in section 6 and the closing table. All four intervals were recomputed from `runs/penalties.json`: at 28 trips −.045 ± .057 (10 past) and −.014 ± .025 (30 past), both not settled; at 12 trips −.216 ± .169 and −.070 ± .045, both settled.
- **B7.** Section 5 now reads "After five steps it cannot be told apart from an extra with its own step (6.315 against 6.318, not settled); later the walk forgets its start." Both means are rendered from the stairs data, not typed. The difference is −.0026 ± .0065.
- **Checker.** Every changed sentence has its own `need()`. Its condition is that sentence's interval: "not settled" when the interval holds 0, "ahead" only when the whole interval lies on one side. Where a sentence prints numbers, the checker formats them from the raw runs into the needed text, so a changed digit fails. Added beyond the list:
  - "the sentence stays ahead (…)", with its condition;
  - "Here the sentence beats the free loss";
  - "It also beats training on the judged score itself";
  - "which is better still";
  - "Only the counted belief … remains slightly better";
  - "The lead over the judged score shrinks where there are no hold-ups";
  - "Seven strengths help a lot";
  - two checks on the built page: section 5's two means against `runs/stairs.json`, and the closing table's printed interval.

  A new check also catches comparisons added later. Every comparison word in the body and Readiness (ahead, behind, beats, better, worse, loses, wins, alike, as well as, as good as, no better, settled, lead, equal, tie and similar) must lie inside a checked sentence or in a short verbatim list of sentences that compare nothing measured here. That list holds published results, hypotheticals and the FlowCheck question. A comparison sentence added anywhere therefore fails. The old line 43 ("does as well") and the mean-only lines 46, 47 and 62 are gone.
- **Mutation test.** A copy of the checker read a mutated copy of the page (`mut.py`). Unmutated, it gives 0 faults. All 24 mutations were caught:
  - The reviewer's six: "stays ahead" turned to "falls behind"; "far better" in section 6 (on the new sentence, since the old one is gone); the penalty cell turned to "far better than learned"; "far worse than an extra" (also on the new sentence); "It also loses to the extra alone." added; 1.5 changed to 2.5.
  - 18 new ones: the opening says "settled"; section 4's sentence deleted; .013 changed to .014; .05 to .04 at 100 trips; .03 to .13 at 30 past; "ahead of it" turned to "level with it"; the Readiness equality restored; the closing-table exception dropped; minor 1's exception dropped; 21.75, 6.75, 1.45 and the q slope .5 changed; the 75% point reversed; the 20-trip ties turned to leads; a "wins at 5 trips" sentence added; the old 30-past table cell restored; the old 100-trip opening restored.
- **Process word.** ", version N" is removed from all four technical references. The links still pin v4, v5, v3 and v3.

### Minors

1. I used the reviewer's wording. The check finds the comparisons that are not settled, across both past sizes, every list and every arm, and requires that set to be exactly {300 past, 100 trips, own lopsidedness} (−.0470 ± .0502), with every mean below its rival.
2. `README.md` and the `search_again.py` docstring now say "the search for dials with three starts". The same phrase replaces "the repaired search" in `data-provenance.md`. The docstring is a string constant only: no logic changed, and no test or verifier pins this file. The ledger proposal was regenerated after these edits.
3. A new check reads section 3's hand numbers from their sentences: the start, the trips, the pulls −2 and +6, the mean pull 2, step .5, the new advice 21, the later trip 24, 3 minutes late, cost 9, 3 points a minute, .5 · 6 / 2 = 1.5, .5 · 2 / 2 = .5, the outer step .1, p = 1.45, q = 0.85, the repeat from 20, 21.75, and 9 to 6.75. It recomputes them with `by_hand.step`. Mutating 1.5, .5, 1.45, 21.75 or 6.75 fails.
4. Jitter. Trips that would overlap are stacked 9 units above or below the line, with the smallest shift that clears every circle already placed. At 390/32 four circles near 30 are now separately visible. At 1280 the shift applies only where circles touch. The text alternative still lists all five values.

### Checks after the corrections

- Build: `node scripts/build-one-lesson.mjs dist-lossfn-fix 7754 meta-learned-loss-functions-regularizers`. Its server was stopped by its pid afterwards, the port is free, and `dist-lossfn-fix` is deleted.
- Browser: direct loads at 390/32 and at 1280/16, one size per call through the queue, with the re-review's detector (`look.mjs` is a copy of `rr.mjs` that also saves page text and links). Both sizes gave the same results:
  - 1,227 lab states, with no issue in any of them;
  - no page overflow, mid-word split, scrolling table or equation, sub-12 px label, raw TeX, NaN or green;
  - no console error;
  - control gaps of at most 235 px of 844 at 390, and 146 px of 900 at 1280.

  The only process-word hit is "users", a subject word ("past users").
- `check_claims.py`: 0 faults, 96 lines, without a folder. With the built page's text and links, 0 faults and 120 lines.
- `find-jsx-comma-text.mjs` is clean on the three changed JSX files, and they contain no control bytes. `npm run check:content` passed.
- 768 px was not checked in this round.
- Processor use is about 1.3 of the 2 approved minutes, through `small.sh`.

CORRECTIONS DONE

## Re-review recheck (round 2)

26 December 2026. **ACCEPT.** All seven blocking items, the process word and the four minors are closed, and I found no regression. Fresh copy on port 7759, build started 2026-12-26 20:49:40. Every topic source and the ledger proposal (20:48:09) are older. Evidence: `scratchpad/closure/rr-lossfn/` (`cc_mut2.py`, `r2-390-32.log`, `r2-1280-16.log`, `r2o390/`, `r2o1280/`).

- **B1.** The later-trip arrow now stops at y = 66 near 18 and 26. I looked at 18, 24 and 26 at 390/32 and at 1280/16. At 18 and 26 the arrow ends below the number and points up at it; at 24 it runs to the axis as before. My detector swept 1,227 lab states at each size, including every later trip from 16 to 30, and found no line through any label.
- **B2 and B3.** I read every replaced sentence in the opening, section 4, section 8, the closing table and Readiness. Each says "not settled" where the interval holds 0. The new section 8 figure ".03 ± .05" matches −.0286 ± .0502.
- **B4.** I accept ".017 ± .013". My round-1 finding was −.0166 ± .0135, and .01346 rounds to .013. My proposed ".014" rounded the wrong way. The added "its own lopsided form not settled" matches −.0259 ± .0516 in my run; the record writes it as −.026 ± .052.
- **B5, B6 and B7.** The figures are as I recomputed them: .03 ± .14 and .08 ± .05; at 28 trips −.045 ± .057 and −.014 ± .025; 6.315 against 6.318, rendered from the data.
- **Process word.** No "version" remains in the references. No bundle file says "repaired" any more.
- **First drawing.** The trips are now stacked, and all five circles are separately visible at 390/32 and at 1280/16.
- **Checker.** `check_claims.py` gives 0 faults on the current page. I tried ten mutations of my own on a copy:
  - Nine were caught. The new coverage rule (every comparison word in a checked sentence) caught two of them on its own: an added "the free loss stopped early is far ahead of the sentence", and "Seven strengths … which wins at 30 past".
  - The one it missed is minor 1 below.
- **Ledger proposal revision 2.** All 70 raw-byte hashes match, and no topic file is missing.
- **Layout at 390/32 and 1280/16.** No overflow or sideways scrolling, no mid-word split, no clipped text, no label under 12 px, no green, no console error. Tables become cards at 390. Control gaps are at most 235 of 844 px and 146 of 900 px.

### Minors (not blocking)

1. The opening's "aim about two minutes later" is not read by any check. Changing it to "four" passes with 0 faults. The extra (1.78) is checked only through section 4's "about 1.8 minutes". Add `need("aim about two minutes later", round(m[0]) == 2)` next to the existing extra check.
2. Section 8: after "Even the 75% point of one’s own trips … is ahead of the sentence.", the next sentence, "At 100 trips it is ahead of every learned loss…", now reads as if "it" were the 75% point. The claim happens to hold for both: −.0914 and −.0918 both print as .09. For clarity, replace "At 100 trips it is ahead" with "At 100 trips the judged score is ahead".

Not checked in this round: 768 px, Python budget about 20 s.

## After re-review round 2 (editor)
Both round-2 minors applied: section 8 "At 100 trips the judged score is ahead"; check_claims.py now needs "aim about two minutes later" with round(m[0]) == 2. 0 faults. Accepted (revision 2).
