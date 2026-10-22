# Maximum Likelihood & MAP Estimation — skill-conformance review

Reviewed: 2026-10-18, source as of commit 189457cd plus working tree (clean). Reviewer: independent.
Verdict: material improvements

Evidence: rendered page `http://localhost:4795/learn/topic/maximum-likelihood-map-estimation` captured per figure/lab (15 figures and labs) at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}`; screenshots and geometry reports in the reviewer scratch folder `conformance/batch04/ml/{desk,phone,zoom}`. Source `src/learn/data/topics/maximum-likelihood-map-estimation.jsx` read for §1–3 and all practice prompts; lab ranges read from `MaximumLikelihoodFlow.jsx`. Recomputed: (1/2)⁴=.0625, (3/4)³(1/4)=27/256=.105469, ratio 1.6875, log sum −2.772589; SSE 14 at centre 4 for [2,3,4,7]; precision-weighted centres 2 and 3.2; Beta(5,3) mode 2/3, mean .625, plotted limit 2.58107 (=1.12×max density); P(.5≤p≤.75)=8681/16384; logistic interval endpoints .437823/.562177 and .851953/.904651; sampling variance .0625 at n=4, p=.5. All agree with the page.

## Material findings
1. [D] Four practice tasks are answerable directly in the labs (rubric: no practice answer reachable). Task 1 ([1,0,1,0,1], p=.5 vs .6, MLE): BernoulliLikelihoodLab accepts any binary string and a 0–1 candidate slider (`MaximumLikelihoodFlow.jsx:35`) and prints the likelihood and MLE .6. Task 2 (Beta(3,2) prior, 1 success, 3 failures): BetaMapLab's α, β (1–12), successes and failures (0–40) sliders (`:51`) print the posterior, mode, mean and predictive. Task 3 ([1,2,6], centre 4): LocationFitLab accepts any measurement list and prints SSE, the squared-cost minimiser and the absolute-cost minimiser set. Task 5 (n=10, p=.2): SamplingEstimateLab's n (1–30) and p (0–1) sliders (`:56`) print E[estimate] and its variance. Fix: change each task to a case outside the lab's model (e.g. a Poisson count for task 1, a Beta(0.5,0.5) prior with 13 failures for task 2, a weighted-normal or Laplace-with-scale question for task 3, n=50 for task 5), or keep the tasks and narrow the labs to their teaching fixtures.
2. [C] Core idea drawn only as a table: "the same formula read two ways" — model distribution over data for fixed p versus likelihood over p for fixed data (§1 `LessonTable` "Three questions with different things held fixed"). This is the concept the whole lesson rests on and the field's canonical picture is not drawn. See gap 1.

## Diagram and illustration gaps
1. Data distribution vs likelihood (§1, after the factor drawing and before BernoulliLikelihoodLab). Proposed drawing: a cell grid with rows = candidate p (0, .25, .5, .75, 1) and columns = success count k = 0…4 for n=4, each cell shaded on a declared sequential amber scale by P(k|p) with its value printed. Highlight one row (p=.5, cyan dashed outline) labelled "fixed p: a distribution over data, sums to 1" and one column (k=3, amber outline) labelled "fixed data: likelihood over p, does not sum/integrate to 1"; beside the column, draw the k=3 values as the familiar likelihood curve so it visibly matches BernoulliLikelihoodLab's "Success count" mode. Keep the existing table as the text equivalent.
2. MLE and MAP on one axis (§4, minor) — BetaMapLab shows prior, relative likelihood, product and posterior in four separate panels with separate vertical scales. A compact overlay with the MLE (likelihood peak, .75) and MAP (posterior mode, 2/3) marked on one shared p axis, with an arrow showing the prior's pull, would make "MAP = MLE pulled by the prior" visible without comparing panels.

## Minor findings
1. [B] §1 (`maximum-likelihood-map-estimation.jsx:41`) — "the slider changes the candidate model, while these four observations stay fixed" describes LikelihoodFactorsFigure, which has no slider (two fixed candidates p=.5 and p=.75); the slider is in the following BernoulliLikelihoodLab. Rewrite as "the two rows show candidates .5 and .75; the lab below lets you move p".
2. [B] Repeated caution (failure mode 7): the caption template "Vertical limit X is stated; a changed dataset may change this limit." is rendered under about a dozen panels (BernoulliLikelihoodLab, each of the four BetaMapLab panels, PenaltyObjectiveFigure, both CoordinateModeFigure panels, both NonexistenceFigure panels, IrisFitFigure). It is also authoring language rather than teaching. State once (e.g. in §1 after the first likelihood plot) that axis tops are set from the current curve, and drop it from captions.
3. [E] At 768 px with 200% root text, SVG labels stay at roughly 10–11 px while prose doubles (factor values in LikelihoodFactorsFigure, "Square=4" labels in LocationFitLab, panel titles in BetaMapLab). They remain legible but are far smaller than the reader asked for; size SVG text with the root or provide reflowing HTML labels for the key values.
4. [C] LocationFitLab — the "Square=…" labels sit at the right edge, detached from their squares, and the squares are drawn in a separate column from the residual segments; attach each square to its residual segment (square on the residual, as in the standard least-squares picture) so the area/length correspondence is direct.
5. [C] IrisFitFigure renders 3,475 px tall at desktop because the full 50-row setosa table is part of the figure. Collapse the table (keep the ten held-out rows visible) or move it to the downloadable data.
6. [C] The posterior "dashed cyan mean" and the amber mode in BetaMapLab's last panel are 0.04 apart and overlap at phone width; label them on the plot ("mode 2/3", "mean .625").

## Verified clean
- Coverage: blueprint outcomes taught with worked values — likelihood as a function of parameters with the sequence/count distinction and empty-data case; log-likelihood and boundary MLEs (s/(s+f), f=0, s=0, no data); normal mean as least squares, absolute cost and the median set, variance MLE and its bias; MAP with Beta prior, posterior mean and predictive; Gaussian prior ↔ L2 penalty with correct scaling and Laplace ↔ soft threshold; sampling distribution of an estimate vs uncertainty; coordinate dependence of a MAP mode (log-odds Jacobian); non-existence, support boundary and non-identifiability; real Iris fit with a matched scratch and SciPy route.
- Correctness: all recomputed values above match; necessary conditions present (positive scores for log ordering, both counts positive for the interior derivative solution, known variance for the location fit, iid/conditional-independence assumptions stated, duplicated rows not new evidence).
- Explanation: shared opening with section index and first-pass route; question → drawing → walkthrough → formula → code in §1–3; deeper coordinate section marked optional; practice prompts change data and context, each with hint and explained solution.
- Figures are real drawings (factor selection trees, likelihood and posterior curves, residual segments and squares, precision bars on a measurement axis, soft-threshold mapping, interval mapping between log-odds and probability axes, support/ridge/nonexistence pictures, real setosa measurements); no card chrome; document horizontal overflow 0 and no SVG text outside its drawing at all three layouts.
- Labs show a live result on load, 2–5 controls, reset, no prediction gate.

## Corrections

Author: topic fixer, 2026-10-19 (improve mode, scoped to this record). Files changed: `src/learn/data/topics/maximum-likelihood-map-estimation.jsx`, `src/learn/components/lesson-labs/MaximumLikelihoodFlow.jsx`, `src/learn/components/lesson-labs/maximum-likelihood-flow.css`. Check scripts (topic folder, local): `docs/teaching/math-foundations-reading-flow/maximum-likelihood-map-estimation/check-conformance-practice-leaks.mjs` and `check-conformance-corrections-browser.cjs`. No shared component, ledger, registry or vocabulary file was edited.

### Material findings
1. **Practice answers reachable in labs. Resolved.** Each leaked task now has new numbers and a new context or object that no lab can represent:
   - Task 1 is a help desk's hourly call counts [2, 0, 3, 3] under a Poisson(λ) model, comparing λ = 1.5 and 2 (joint mass .000882 vs .001193, ratio 1.352; MLE 2; the total-count likelihood is 4⁸·72/8! ≈ 117.03 times the sequence likelihood). BernoulliLikelihoodLab only parses binary data.
   - Task 2 is a defect-rate inspection with a Beta(½,½) prior and 0 defects in 6 parts. The posterior Beta(½, 13/2) has no finite highest density, MLE 0, mean and predictive 1/14. With no data, Beta(½,½) has an interior minimum. BetaMapLab only accepts integer shapes from 1 to 12.
   - Task 3 is three thermometers (10, 13, 12 °C) with known variances 1, 4, 4. The weighted MLE is 65/6 versus the plain mean 35/3, and the weighted identity at 12 is 17/4 = 53/24 + 49/24. Under Laplace with scales 1, 3, 3 the minimizer is 10. LocationFitLab fits equal weights only; for these readings it gives 35/3 and median 12.
   - Task 5 is a web form with p = .03 and n = 50: variance .000582, sd ≈ .0241, P(no failures) = .97⁵⁰ ≈ .218. SamplingEstimateLab stops at n = 30.

   This pass also found two leaks the review missed:
   - Task 6's Beta(3,4) was reachable in BetaMapLab: α = 3, β = 4 with no data printed mode 2/5 and mean 3/7. It is now a click-through posterior Beta(11/2, 7/2): the p-mode is 9/14, and the log-odds mode maps to 11/18.
   - Task 8's acceptance case Beta(2,3) was reachable. It is now Beta(13,2): mode 12/13, mean 13/15, with α > 12 outside the lab.

   Check: `check-conformance-practice-leaks.mjs` scans 47 answer and setup probes against three surfaces: the lesson body outside practice, every figure and lab source (labels, captions, readouts), and every programme's expected output. It reads slider ranges and validators from source to confirm that no task input is reachable, and it recomputes every new number. Result: no leaks.
2. **Core idea drawn only as a table. Resolved by diagram gap 1.**

### Diagram and illustration gaps
1. **Data distribution vs likelihood. Drawn.** `DataLikelihoodGridFigure` sits in §1 after the count-event paragraph and before BernoulliLikelihoodLab. It has two parts:
   - A cell grid with rows p = 0, .25, .5, .75, 1 and columns k = 0…4 for n = 4. Each cell is shaded on a sequential amber scale by P(k | p) and prints its value. A Σ column shows that every row sums to 1. Row p = .5 has a dashed cyan outline (fixed p). Column k = 3 has a solid amber outline (fixed data), with Σ = .7188 under it.
   - Beside the grid, the k = 3 column is drawn as the curve 4p³(1−p), with the five cells as dots (.25 and .4219 labelled). Its area of 1/5 is stated.

   A new walk-through paragraph traces the row and then the column. The lab intro now notes that the lab's count curve for [1, 1, 1, 0] is this column. The existing table stays as the text equivalent. The two drawings sit side by side at desktop and stack at narrow widths, and the caption avoids "on the right".
2. **MLE and MAP on one axis. Drawn.** `MlePullFigure` follows BetaMapLab in §4. It shows prior Beta(2,2) (dotted neutral), the likelihood (dashed cyan) and posterior Beta(5,3) (solid amber), each divided by its own peak, on one p axis. The peaks are labelled "MLE .75" and "MAP 2/3", with an arrow for the prior's pull. A lead sentence comes before the figure, and the paragraph after it names the pull.

### Minor findings
1. **Slider sentence. Fixed.** §1 now says the two rows show candidates .5 and .75 against the same fixed observations, and that a later lab moves p.
2. **Repeated axis-limit caution. Fixed.** The caption template is removed from `Chart`. SupportFitFigure's "Vertical limit 4" text is now an axis tick, and SamplingEstimateLab's "current vertical limit" phrase is gone. One sentence after the first likelihood lab states the convention once: axis tops come from the current curve, so compare heights within a plot.
3. **SVG label size at 768 px / 200%. Left open (shared).** Labels render at 16 px in a column about 411 px wide. The cause is the shared 280 px sidebar at 768 px, already recorded at coordinator level. The labels remain legible, and every key value in the new drawings is repeated in reflowing prose or caption. Text-scaled drawings would mean recomposing every drawing in the lesson, which is out of scope here.
4. **Squares detached from residuals. Fixed.** In LocationFitLab each square now stands on its own residual segment, on one measurement axis spanning 280 drawing units:
   - Each square's side equals its residual's length at the axis scale.
   - Row height follows the largest current residual, so all rows share one scale.
   - Row titles read x₁=2 · r=−2 · r²=4, and the detached right-edge "Square=" labels are removed.
   - The explanatory paragraph moved below the readout, so the controls sit directly under the drawings.
5. **Iris figure height. Fixed.** The figure now shows the ten held-out rows. The full 50-row table is in a disclosure titled "All 50 recorded values and the fixed split" (data, not explanation).
6. **Posterior mode/mean overlap. Fixed.** `Chart` markers now take labels:
   - The posterior panel prints "mode (A−1)/(A+B−2)" and "mean A/(A+B)" as reduced fractions; the default reads "mode 2/3" and "mean 5/8".
   - The two labels sit on separate rows with a dark halo, on opposite sides of their lines, flipping inward at the plot edges.

### Other fixes found during the pass
- Missing spaces and raw notation were fixed in about 30 SVG titles, captions and readouts. Examples:
  - "observations1,1,1,0", "maps4→3", "probability8681/16384" and "Density areas are1".
  - "theta^−3" → θ⁻³, "2pi v" → 2πv and "log-odds eta" → η.
  - "divisible by5", "variance by100" and "log10".
- BernoulliLikelihoodLab's chart caption moved into the readout, so the controls sit directly under the drawing.
- New practice notation uses `<sup>` and exp(−λ), never `^`.

### Verification
The production build (`vite build --outDir dist-fix-mle`) was served on 127.0.0.1:5876, and `check-conformance-corrections-browser.cjs` ran at 1280×900, 390×844 and 768×1024 with 200% root text. Results:
- Page overflow 0 and console errors 0.
- Raw `_ ^ { }` and TeX in rendered text, SVG text and SVG titles: 0. Glued-number scan: 0.
- SVG text outside its drawing or overlapping: 0. Marks outside the drawing: 0.
- The stale-build guard strings were all present.
- Lab drawing-to-controls gap is now 14–24 px at desktop and phone and 28–48 px at 768/200%. Before, Bernoulli was 63/88/280 px and Location 100/216/662 px.
- Sweep: 40 states at desktop and phone, 0 problems, no NaN or Infinity. It covered every slider at both ends, plus the outlier preset and a wide-measurement preset ([−50, 50, 0, 12.5, −33.3]) with the center at both ends.

Screenshots looked at: the grid figure (desktop and 768/200%), MlePullFigure, BetaMapLab at its default and at α = 12, the Bernoulli lab on phone, the location lab at 768/200%, the outlier preset at maximum center, and the Iris figure. The server was stopped and the dist directory deleted afterwards.

## Closure (2026-10-19, independent reviewer)

Checked against the fresh production build on port 4795. All 17 figures/labs captured at 1280 px, 390 px and 768 px with 200% text (scratch `conformance/batch04/ml2/`); the changed figures were looked at in screenshots. Verdict: **accepted**, with two minor notes.

- **Material 1 (practice leaks): closed.** I recomputed every new value, and all match:
  - Task 1: joint masses .000882 (λ=1.5) and .001193 (λ=2), ratio 1.352, MLE 2; the count-to-sequence factor 4⁸·72/8! = 117.03.
  - Task 2: Beta(½, 13/2) posterior with mean and predictive 1/14.
  - Task 3: weighted MLE 65/6; at 12 the weighted identity 17/4 = 53/24 + 49/24; weighted Laplace minimiser 10.
  - Task 5: variance .000582, sd .0241, .97⁵⁰ = .218.
  - Task 6: Beta(11/2, 7/2) with p-mode 9/14 and log-odds-mode image 11/18.

  The new answer values appear only in the practice block (`maximum-likelihood-map-estimation.jsx:204–209`). Lab limits confirm the inputs are unreachable: Bernoulli data only; integer prior shapes 1–12; equal-weight location fit (for [10,13,12] it gives 35/3 and median 12, not the answers); n ≤ 30.
- **Material 2 / gap 1 (data-vs-likelihood grid): closed.** The p×k grid has row sums 1, the k=3 column sums to .7188, and the curve 4p³(1−p) has area 1/5. The cyan row outline and amber column outline match the walk-through, and the drawing reads clearly at all three layouts.
- **Gap 2 (MLE/MAP on one axis): closed.** The prior, likelihood and posterior are each scaled to their own peak on one p axis, with "MLE .75", "MAP 2/3" and the pull arrow.
- **Minors 1, 2, 4, 5 and 6: closed.**
  - The §1 sentence no longer mentions a slider.
  - "changed dataset may change" is gone from source (0 hits).
  - Each square now stands on its own residual segment.
  - The Iris figure shows the ten held-out rows, with the full table in a disclosure (1,719 px instead of 3,475).
  - The mode and mean are labelled "mode 2/3" and "mean 5/8".
- **Minor 3:** open as the shared narrow-column item.
- **Regressions:** none. Document overflow 0, and no SVG text outside or overlapping its drawing at any layout.

Minor notes:
1. [D] Task 8's acceptance case "empty data with Beta(13,2)" can still be displayed in BetaMapLab. Prior α=12, β=2 with one success and no failures gives a posterior of Beta(13,2), mode 12/13 and mean 13/15. So the record's statement "α > 12 outside the lab" holds for the prior only. This is an implementation acceptance value rather than a reasoning answer, so it does not block closure. Change it to Beta(15,3) or a non-integer shape if strict leak-freedom is wanted.
2. [E] The posterior panel's "mean 5/8" label touches the rising side of the curve at desktop; shift it up or left.

### Closure follow-up (2026-10-20, after reviewer acceptance)
- **Practice 8 was still a reachable lab state. Fixed.** BetaMapLab could show the empty-data Beta(13,2) acceptance case as a posterior (α = 12, β = 2, one success). The case is now empty data with Beta(40,30), whose posterior mode is 39/68 and mean 40/70 = 4/7. The task's hint does not depend on these numbers. `check-conformance-practice-leaks.mjs` now enumerates every reachable posterior: Beta(A,B) is reachable if A = α + s and B = β + f for some α, β in 1–12 and s + f ≤ 40. Beta(40,30) needs A + B = 70, but the lab tops out at 64, so it is unreachable. The script first confirms its enumeration finds the old Beta(13,2) and the lesson's Beta(5,3). Result: no leaks.
- **"mean 5/8" crossed the curve. Fixed.** Chart marker labels now come from `placeLabels`. It tries each side of the marker line in rows from just above the plot downward, keeps labels inside the drawing and off the axis titles and each other, and picks the placement with the fewest crossings of curves and other marker lines.
  - The axis-top value is now a rounded tick left of the axis (exact value kept in the drawing's text alternative), which frees the band above the plot. When the rounded value does not fit there, it stays above the axis.
  - At the default state, "mean 5/8" and "mode 2/3" sit above the plot on either side of their lines, clear of the curve.
  - New check `check-conformance-marker-labels.mjs` runs the shipped function over all 123,984 reachable BetaMapLab states. It finds no missing, outside or overlapping label, and it asserts that the default state is fully clear.
  - It also reports where labels still cross something. 194,749 of the 247,971 placed labels (79%) are clear of everything. 23,722 cross the other marker's line, and 29,496 cross the curve. These are steep or peaked posteriors where the two lines are close; there the labels keep their dark halo.
- Verification: one production build (`dist-fix-mle`, served on 127.0.0.1:5876), then `check-conformance-corrections-browser.cjs` at 1280, 390 and 768/200%.
  - Overflow 0, errors 0, raw notation 0, glued numbers 0.
  - Label, mark and overflow problems 0.
  - Sweep problems 0 of 40.
  - Screenshots looked at: BetaMapLab at its default and at α = 12, and the Bernoulli lab on phone.

  The server was stopped, the port confirmed free and the dist directory deleted. `ledger-row-proposal.json` hashes were refreshed, and the new check script was added to its file list.

### Closure follow-up (2026-10-20, independent reviewer)

Confirmed. Both minor notes above are closed.
- **Practice 8:** the acceptance case is now empty data with Beta(40,30) (`maximum-likelihood-map-estimation.jsx:211`). Recomputed: mode (40−1)/(40+30−2) = 39/68, mean 40/70 = 4/7. Both match.
- **No lab state reaches it.** BetaMapLab's posterior is Beta(a+s, b+f) with prior shapes a, b ∈ {1…12} and data s+f ≤ 40. Reaching Beta(40,30) would need s=40−a and f=30−b, so s+f = 70−(a+b) ≥ 46 > 40. A different posterior could share one of the two values (mean 4/7 at Beta(4,3)), but none shows the pair. The string "39/68" appears nowhere in the lab source.
- **Label:** "mean 5/8" and "mode 2/3" now sit above the posterior plot, clear of the curve, at 1280 px and 390 px (fresh capture `ml3/`). No overlap or out-of-drawing text at either width.
