# Decision Theory, Risk & Cost-Sensitive Decisions — skill-conformance review

Reviewed: 2026-10-19, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: minor improvements

Evidence: rendered page at http://localhost:4795/learn/topic/decision-theory-risk-cost-sensitive-decisions.
- All 17 `figure` elements (F01–F17) and all 9 labs (`section.flow-lab`, L01–L09) were captured at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}`, and the contact sheets were inspected.
- Every lab range was driven to its minimum and maximum, and every button and selector was clicked, at desktop and phone width. No NaN/∞/undefined readouts, no marks outside the drawing, no page errors. The only geometry flag is the rotated axis title of L03 touching the SVG edge at phone width; the screenshots show it fully legible.
- No document-level horizontal overflow at any layout. No console errors.
- The full rendered text was read in page order.
- Python `-B` recomputed the following, and all agree with the page:
  - test value 3.56 at prior .08, zero at 1/57 and 9/23, peak 49/8 at 1/8, EVPI 35/4 at 1/8;
  - Brier .0925/.09/.10/.13 and log loss .3457/.3251/.3618/.4414;
  - KL-ball worst probabilities .1394 and .1782 (losses 11.16 and 14.26);
  - capstone no-test 50.4, tested-item losses 49.36/47.28/45.2/40/40/44 (items 4 and 5 tie at 40);
  - certainty equivalent 93.301; posteriors 16/39 and 4/211.
- Scratch is in `conformance/batch14/`: `dt-text.txt`, `dt.py`, `decision-theory-risk-cost-sensitive-decisions/`, `…-labs/`, `…-labs/sweep/` and `sheets/dt*`.

## Material findings
None. Every blueprint outcome is taught with a traced example, a drawing or lab, a program and a practice task. No false statement was found, and the core objects are drawn where they are introduced.

## Diagram and illustration gaps
None are material: every core idea has a drawing at its point of use. The canonical pictures are all present:
- decision tree (F01) and loss grid (F02);
- risk lines with lower envelope (L01) and joint-mass mosaic for the two summation orders (L02);
- risk plane and hull (F05, F16) and minimax mixing (L06);
- newsvendor staircase (L03) and Chow reject (F06);
- value-of-information curve (F12);
- utility chord (L07) and atom-splitting tail (L08).

Nice-to-have additions (minor):
1. **Label shift / class weights as an odds shift** (`decision-theory-…jsx:150` and the label-shift paragraph before it). These are currently prose only. Proposed drawing: one horizontal log-odds axis.
   - Mark the posterior for likelihood ratio 4 at prior .1 (4/13) and at prior .02 (4/53), with the decision threshold 1/8 marked. One point crosses the threshold and the other does not.
   - Underneath, show the γ = 7 weighted scale with the shifted ".5" tick landing on the true 1/8.
2. **Squared error asks for the mean** (section 4, first subsection). This is currently algebra only. Proposed drawing: a small parabola E[(S−q)²] = Var(S) + (μ−q)² over q for the demand (0, 2, 10).
   - Floor at Var = 16, minimum at μ = 4.
   - Place it beside L03's piecewise-linear cost so the reader sees why the asymmetric minimum is at a kink rather than the mean.
3. **Risk–coverage trade-off** (after F06). This is prose only. A short curve of error-on-accepted against coverage as c_r sweeps, for the three-class example, would show the "selective prediction" evaluation the text names.

## Minor findings
1. [E] At 390 px, and relative to prose at 768 px/200%, the in-cell labels of the mosaic lab L02 ("X=0 · 0.56", "0.14", "π(θ)R(θ, δ)") and the branch annotations of the test tree L05 render at roughly a third of body size. The numbers are repeated in the live readout below each lab, so nothing is lost, but the drawing itself cannot be read at those layouts. Fix:
   - enlarge the in-cell value text;
   - move the "width = P(X | θ), height = π(θ)" key into the HTML lead;
   - at narrow widths, stack the test tree's two branches vertically with the joint masses under each leaf.
2. [C] L07 (UtilityLab, `DecisionTheoryLabs.jsx` around line 245) draws the chord, an amber dot at the certainty equivalent and a cyan dot at (100, E[u]) with no labels on the drawing. The prose names "utility of the mean (on the curve)" and "average utility (on the chord)", but the reader must work out which dot is which. Fix:
   - label the cyan dot "E[u(W)] on the chord", the amber dot "certainty equivalent 93.3" and the curve point above 100 "u(100)";
   - mark the risk premium 100 − 93.3 as a short bracket on the w axis.
3. [C] F17 (Allais strips): the slice widths 10%/89% are not labelled on the strips, and the 1% slice is shown as detached text ("1%: 1"). Put "10%", "89%" and "1%" above the first strip, and draw the 1% slice as a visible minimum-width cell with its prize inside.
4. [E] F06: the bar value labels ".5", ".3" and ".2" sit on the bars' top border, which strikes through the digits at desktop width. Move them inside the bar below the edge, or above it.
5. [C] F08 labels "size 3 · 5" and "size 2 · 3.5" pack two quantities into one token. Use "size 3, saves 5" (or put the size on the cell and the saving beside it).
6. [C] F14: the dashed cyan KL-ball tick at .178 sits on the .18 interval end, and only ".18" is labelled. Label the dashed tick "KL .05 → .178" or offset it vertically.

## Verified clean
- Coverage: all 13 blueprint outcomes, including the following:
  - complete-table threshold with dominance, endpoint and tie cases (F04);
  - three meanings of risk with the two summation orders;
  - conditional minimization and its coupling failure;
  - mean/median/quantile with flat optimal intervals;
  - fallback as a priced action;
  - slot allocation by savings and its knapsack failure;
  - proper scores versus decision loss, and calibration versus information;
  - frozen-threshold evaluation, label shift, VOI with information order, and intervention versus prediction;
  - interval/KL ambiguity, regret, randomized minimax with certificate and information-order caveat;
  - complete-class picture, vNM/Allais, atom-aware VaR/CVaR with hinge ties, and the capstone.
- Conditions are stated where needed: p* non-dominance, the 0 < π < 1 boundary, measurability for infinite cases, the independence assumption in the capstone, and α < 1. No false claim was found.
- Reading flow:
  - each figure follows a one-line lead and precedes its walk-through;
  - no card chrome;
  - one running example (release damage 80, quarantine 10) is carried through sections 1, 2, 5, 7 and 12, and switches are announced (new fallback table, signal experiment);
  - cautions have single homes and are not repeated.
- Colour follows the module vocabulary: release lavender circle, quarantine rose square, fallback coral triangle; amber outline for selection; cyan dashed for comparison. No green or olive.
- Labs open with a live result, have one to three controls under the visual, every control changes the drawing, and they contain no prediction UI.
- Practice:
  - Tasks A–N all change numbers and context and have hints and explained solutions.
  - A leak search on each setup was negative. For example, the RiskLinesLab holds damage at 80 (task A uses 50), the TestTreeLab fixes the test at .8/.1 (tasks F and G use .9/.2 and .9/.3), and the capstone lab uses the original six items (task L uses new ones).
- Code: standard-library `Fraction` scratch programs with outputs for every mechanism, plus an explained optional scikit-learn route. No disclaimers are printed.
- No raw `_`, `^` or TeX in learner text. The only scan hits are KaTeX annotations and a file name.

## Corrections

Author: 2026-10-21. Lesson files changed: the topic entry, `DecisionTheoryDrawings.jsx`, `DecisionTheoryLabs.jsx` and `decision-theory-reading.css`. No shared reader component, ledger, registry, vocabulary or manifest was edited. Checks (local, in the topic folder):
- `numbers-r4.py` (output `numbers-r4.stdout.txt`: 227 checks, 0 failures). It recomputes every added or changed number and scans the new labels, captions and leads, plus every reachable state of the changed labs, against the practice answers. Two same-digit hits in unrelated contexts are exempted, with the reason named in the script.
- `numbers-r3.py` still passes: 313 checks, 0 leaks.
- `browser-check-r4.cjs` (result `browser-check-r4-results.json`). It runs at 1280 px, 390 px and 768 px with 200% text. It sweeps every slider across its range for every choice button (414 states per layout). It reports marks outside the drawing and label overlaps. It also checks every stroked line, path and rect border against every SVG label box, reports label size against body text, scans for the words undefined/null/NaN/Infinity, and scans the rendered text for raw notation.

The final run against a fresh production build was clean at all three layouts: overflow 0, no console errors, no outside marks, no overlaps, no stroke through any label. The only rendered-notation hit is the set notation {1, 4} in the practice K solution, which is intended. I looked at screenshots of every changed drawing and lab at all three layouts, and at the minimum and maximum of each sweep.

| Finding | Resolution | Check |
| --- | --- | --- |
| m1 L02 mosaic labels small | Recomposed on a 320-unit view box, so the drawing scales up and labels are near body size. In-cell values use the main label size (".56", ".14"). The signal names "X = 0" and "X = 1" sit above the top row and below the bottom row, so they stay readable at every prior. The right column is headed "error area" and ends with the sum. The key "width = P(X \| θ), height = π(θ)" and the meaning of the right column moved into the HTML lead. | label ratio .99 phone, .58 at 768/200% (was about a third); sweep of 4 rules × 19 priors |
| m1 L05 test-tree annotations | The two branches are stacked one above the other on a 320-unit view box. Each leaf lists, under the leaf, its probability, chosen action, posterior, joint masses and contribution. | label ratio .99 phone, .58 at 768/200%; sweep of both timings × 60 priors |
| m2 L07 unlabelled chord dots | Labels "u(100)" (with a pale point on the curve), "E[u(W)] = 9.66 / on the chord" (cyan) and "certainty / equivalent / 93.3" (amber). An amber bracket on the w axis, with dotted drop lines, is labelled "risk premium 6.7". The labels move with the dots and clamp at the left when the certainty equivalent is small. The lead names the parts. The walk-through defines the risk premium 100 − 93.301 ≈ 6.699, which is also in the readout. | sweep spread 0–100 (no overlaps or strokes through labels); `numbers-r4.py` |
| m3 F17 Allais widths | "1%", "10%" and "89%" are written above the first strip. The 1% slice is a minimum-width cell with its prize inside. The 10% and 89% slices stay to scale, and the caption says the 1% slice is widened. | screenshot |
| m4 F06 bar labels on border | The drawing is taller, and each value sits at the vertical centre of its bar, clear of the top edge. | stroke-through check |
| m5 F08 packed tokens | Each block reads "size 3" over "saves 5"; the right column reads "total 5 / total 7"; "bin capacity 4" sits under the bin. The row names are split onto two lines, so "largest first" no longer touches the bin at 390 px. | screenshot; overlap check |
| m6 F14 KL tick | The dashed KL tick rises above the band, with its own label "KL-ball end .178", clear of the ".18" interval label. | stroke-through check; KL root recomputed (.17825) |
| Nice-to-have 1 (odds shift) | New `OddsShiftDrawing` (DT12b) at the start of "Class weights move the threshold through the odds". It is a log-odds line on which LR 4 moves prior .1 to 4/13 (past 1/8, rose square) and prior .02 to 4/53 (lavender circle) by equal steps. A γ = 7 weighted scale puts its .5 over the true 1/8. | `numbers-r4.py` |
| Nice-to-have 2 (squared error) | New `SquaredErrorDrawing` (DT03b) in "Squared error asks for the mean", before the algebra. It is the parabola Var(S) + (μ − q)² with the floor 16, the minimum at μ = 4, and the 36 gap at q = 10. The caption contrasts it with the kinked asymmetric cost of the next lab. The prose adds E[S²] = 32 and Var(S) = 16. | `numbers-r4.py` |
| Nice-to-have 3 (risk–coverage curve) | Not drawn. The three-class Chow example is a single case. A risk–coverage curve needs a population of cases that the lesson does not define, and inventing one would add an unverified dataset for a trade-off the prose only names. | — |
| Strokes near labels (whole page) | The stroke-through scan found earlier crossings, all now fixed. L01: the full-height guide at p crossed the line labels, so p is now an amber tick on the axis. L03: the τ label moves below its line when the .7 step would cross it. L04: the line labels step aside when the fallback line reaches their height. L06: the C label sits above the point, off the diagonal. L08: leader rows are reordered so no leader crosses another atom's label. F12: "1/57" starts right of its guide, off the y axis. F04/L03: top margins were raised so axis names stay inside the drawing at 768/200%. L09: line spacing was widened. | `browser-check-r4.cjs` |
| Label size at 768 px with 200% text | `decision-theory-reading.css` switches from a viewport media query to a container query on `.dt-panels`, so the enlarged narrow-column label sizes also apply when the text is enlarged. Minimum SVG-label/prose ratio at 768/200% across the changed drawings is now .49–.58, which is 16–21 CSS px. | `sizes` in results |

Left open: at 768 px with 200% text, SVG labels are still about half of prose size, though legible in absolute terms. Matching prose size would mean recomposing every drawing.

## Closure

Closed: 2026-10-21, by an independent closure reviewer (not the fixer). Verdict: **accept**. Every material item and every minor finding is closed. Nice-to-have 3 is left undrawn, and the recorded reason is acceptable. One new minor item is listed below; it does not block closure.

Evidence: scratch `conformance/closure/` in the session scratchpad.
- `check.cjs` (own checker, independent of `browser-check-r4.cjs`) was run on the shared production build at http://localhost:4795. It covers 28 figures and labs at 1280 px, 390 px and 768 px with 200% text. Each run checked label–label overlap, marks outside the drawing (clip-aware), and strokes through label glyphs (lines, paths, rects, circles and polygons, so moving markers are included). It also checked figure-internal horizontal scrolling, page overflow, console errors, raw notation and literal undefined/null/NaN/Infinity. Sweeps covered every slider (up to 30 steps per slider) for every rule or timing button, plus all-min and all-max corners: 386 states per layout. Results are in `dt/report.json`, with captures in `dt/{desk,phone,tab200}/`.
- `state.cjs` captured extreme states (`dt/states/`) for:
  - L01 at p = 0, .125, .7, .85, and the corners (1, 40) and (0, 0);
  - L02 with invert at .05 and always-high at .95;
  - L03, L04, L06 and L08 at both ends;
  - L05 before/after at .01 and .6;
  - L07 at spreads 0, 5, 50 and 100.
- Contact sheets are in `dt/sheets/`. Every figure and lab was looked at in all three layouts.

Checked:
- **m1 L02 and L05 labels.** The L02 mosaic now carries its in-cell values, the error-area column and the X = 0 / X = 1 names readably at 390 px and 768/200%. At extreme priors, for example .05 with invert and .95 with always-high, the thin row's values are dropped while the readout keeps them. The L05 tree is stacked, and every leaf lists its probability, action, posterior, masses and contribution. Closed.
- **m2 L07.** The drawing now labels "u(100)", "E[u(W)] = 9.66 on the chord", "certainty equivalent 93.3" and the bracket "risk premium 6.7", and the labels track the slider without collision. Recomputed with Python -B:
  - E[√W] = (√50 + √150)/2 = 9.65926;
  - CE = 9.65926² = 93.3013, so the risk premium is 6.6987;
  - at spread 100: E = 7.0711, CE = 50, premium 50;
  - at spread 5: CE = 99.94.

  The page agrees in every case. Closed.
- **m3 F17.** The 1%/10%/89% headers and the widened 1% cell are present, and the caption states the widening. Closed.
- **m4 F06.** The values sit inside the bars, clear of the top edge. Closed.
- **m5 F08.** "size 3 / saves 5" and the other packed tokens are split; capacity 4 sits under the bin. Closed.
- **m6 F14.** The "KL-ball end .178" tick is raised and labelled clear of ".18". Closed.
- **Nice-to-have 1 (DT12b).** Pixel positions are linear in log-odds (about 79.5 px per nat). The positions match ln(.02/.98), ln(1/9), ln(1/7), ln(4/49), ln(4/9) and 0, and the LR-4 step is ln 4 on both arrows. A γ = 7 weighted .5 corresponds to odds 1/7, that is p = 1/8. Correct.
- **Nice-to-have 2 (DT03b).** μ = 4, E[S²] = 32, Var = 16, and the value at q = 10 is 52, which matches the drawn parabola. Correct.
- **Nice-to-have 3 (risk–coverage curve).** The reason recorded for not drawing it is accepted.
- **Recomputed lab readouts.** L05 at .01 (posterior .0748) and .6; L08 CVaR 13 at α = .5 and 100 at .98; L04 boundaries at fallback 0 and 2; L03 τ = .333 with costs 2, 1.6, 6. All agree with the page.
- **Practice.** All 14 solutions were opened and read in the rendered page. The new labels and drawings were searched for Tasks A–N answers and setup phrases, and lab texts were compared at every swept state. Tasks D (2, 6, 7), N (γ = 4, .2), I (0/20/50) and B (6/3/.6) are not reachable. Same-digit hits (8.75, 2.75, 26, 35, .176) occur in unrelated lab states.
- **Rendered text and layout.** No raw notation apart from the intended {1, 4} in Task K and program file names. `find-jsx-comma-text.mjs` is clean on the topic and the two lesson-lab files. Overflow is 0 and no figure scrolls internally. No console errors and no literal null/NaN/Infinity.

Remaining (minor, not blocking):
1. **L01 label collision.** In `RiskLinesLab` (`DecisionTheoryLabs.jsx`), the amber selection ring with its rose square runs through the "quarantine 10" line label for p ≈ .63–.91 at all three layouts. For example, at p = .85 on desktop the ring covers "10" (`dt/states/desk-L01-p085.png`, `phone-L01-p070.png`). At p = 0, and at the (0, 0) corner, the ring also sits on the "0" tick labels. Fix: keep the line label out of the ring's path. Either place it beyond p = 1 in the right margin, or lift it by more than the ring radius, or move it to the left half when p > .5.
2. **Optional: L07 u(100) point.** At the default spread the pale u(100) point is mostly hidden behind the cyan E[u(W)] dot, 4 px below it. The curve also grazes the right end of "u(100)" at 390 px. A short leader, or drawing the pale point above the cyan dot, would help.

### Corrections, follow-up (coordinator items)

Author: 2026-10-21.
- **L01, ring through "quarantine 10":** when p > .5, the quarantine label moves below its line (or higher above it when the cost is under 12, where below would reach the axis), clear of the selection ring at every p. The p = 0 ring also touched the origin tick labels. The origin now carries one "0" set below and to the left of the corner, and the y axis starts its labels at 20.
- **L07, u(100) hidden behind the cyan dot:** u(100) is now a pale ring of radius 7.5 drawn over the cyan E[u(W)] dot, so both read when they nearly coincide.
- **Check:** `browser-check-r4.cjs` now also samples circle outlines (selection rings, nodes) against every label. It was re-run on a fresh build at 1280 px, 390 px and 768 px with 200% text, with 414 states per layout. Overflow, errors, overlaps and strokes through labels were all 0; the only notation hit is the intended set notation in practice K. The results are in `browser-check-r4-results.json`, and I looked at the L01 extremes and at L07. `numbers-r4.py` is unchanged and still passes.

### Closure recheck, 2026-10-22

Independent recheck of the follow-up corrections on the shared production build (http://localhost:4795) at 1280 px, 390 px and 768 px with 200% text. Verdict: **confirmed**. Both follow-up items are closed. One new minor item remains; it does not block closure.

Checked (evidence: scratchpad `conformance/closure/dt2/`, `sweep.cjs`, `report.json`, screenshots `{desk,phone,tab200}-L01-*.png` and `-L07-*.png`):
- **L01 "quarantine" label.** p was swept over all 201 slider steps (0 to 1 by .005) at quarantine costs 0, 1, 5, 9, 10, 11, 12, 13, 15, 20, 30 and 40. That is 2412 states per layout. The selection ring and rose square never intersect the quarantine line label, and no label leaves the drawing or overlaps another label. The origin carries a single "0" below and left of the corner, and the ring never touches it, including at p = 0 and at (p, cost) = (0, 0). Closed.
- **L07 u(100).** At every spread from 0 to 100 by 5, the u(100) ring (radius 7.5, stroke 1.8, unfilled) is drawn after the cyan E[u(W)] dot and reads clearly over it, including at spread 0, where the two coincide. The curve no longer grazes the "u(100)" label at 390 px. Closed.
- 0 console errors, 0 page overflow, and no undefined/NaN/Infinity/null in either lab at any swept state. `find-jsx-comma-text.mjs` is clean on the topic and the DecisionTheory*.jsx files.

Remaining (minor, new):
1. **L01 with quarantine cost 0 or 1.** The minimum then sits on the p axis. For those costs the selection ring covers the p tick labels "0.125" (p ≈ .045–.205), "0.5" (p ≈ .44–.56) and "1" (p ≥ .965) at all three layouts. At 390 px and 768/200% the rose square also covers them when the cost is 0 (`dt2/desk-L01-p0.125-q0.png`, `phone-L01-p0.5-q0.png`). Fix: when the selected point is within the ring radius of the axis, either drop the tick label it covers or set the tick labels lower than the ring.

### Closure recheck 2, 2026-10-22

This recheck covers the coordinator change in L01: when the quarantine cost is 0 or 1, x tick labels within 32 units of the selected p are dropped. It ran against the production build at http://localhost:4795 at 1280, 390 and 768 px with 200% text. Scratch files are in `conformance/closure/dt3/`: `sweep.cjs`, `report.json`, `q2.cjs` and the captures `{desk,phone,tab200}-L01-p*-q*.png`.

Verdict: **confirmed for costs 0 and 1. The same contact remains at cost 2 at the narrow layouts (minor).**

- **Sweep:** p was swept over all 201 steps at costs 0, 1, 2, 3, 5, 10 and 40, for 1,407 states per layout.
- **Costs 0 and 1: closed.** "0.125" is dropped for p 0.025–0.225, "0.5" for p 0.40–0.60, and "1" for p ≥ 0.90. The remaining ticks never meet the ring, the square or any other mark. Their nearest clearances, in SVG units, are 6.8 for 0.125, 13.9 for 0.5 and 20.5 for 1. At least two ticks always remain.
- **Other checks: clean.** No label overlaps, no marks outside, no undefined or NaN values, no console errors and no overflow at any layout. Costs 3 and above are clean.
- **Remaining (minor): quarantine cost 2 at 390 and 768@200%.** The selection ring still covers the top of a p tick label:
  - "0.125" for p 0.045–0.205;
  - "0.5" for p ≈ 0.44–0.56;
  - "1" for p ≥ 0.965.

  This is 64 states at 390 and 66 at 768@200% (`dt3/phone-L01-p0.125-q2.png`); 1280 is clean. Fix: in `DecisionTheoryLabs.jsx` line 24, change `handling > 1` to `handling > 2`. A geometric test would also work: drop a tick when the ring's bottom, `s.sy(handling) + 9`, reaches the tick-label top.
- `find-jsx-comma-text.mjs` on DecisionTheory*.jsx: clean.

### Closure recheck 3, 2026-10-22

This recheck covers the coordinator change in L01: the tick-drop condition is now `handling > 2`, so at costs 0, 1 and 2 any p tick within 32 units of the selected p is dropped. It ran against the fresh production build at http://localhost:4795 at 1280, 390 and 768 px with 200% text; the bundle contains `s>2||`. Scratch files are in `conformance/closure/dt4/`:
- `sweep.cjs`: the dt3 sweep, at costs 0, 1, 2, 3, 5 and 40;
- `report.json`;
- `lines.cjs` and `lines.log`;
- `q3.cjs`;
- the captures `{desk,phone,tab200}-L01-*.png`, `z4-*.png` and `crop-z4-*.png`.

Verdict: **confirmed.** The cost-2 contact is closed.

- **Sweep:** all 201 p steps were swept at each cost, 1,206 states per layout. There were no label overlaps, marks through labels or labels outside the drawing, no undefined, NaN, null or Infinity values, no console errors and no overflow.
- **Cost 2:** the ticks now drop exactly as at costs 0 and 1, at every layout:
  - "0.125" for p 0.025–0.225;
  - "0.5" for p 0.40–0.60;
  - "1" for p ≥ 0.90.

  At 390 px the nearest remaining clearances from the ring are 6.8 units for 0.125, 13.9 for 0.5 and 20.5 for 1. They are larger at the other layouts (`dt4/tab200-L01-p0.125-q2.png`).
- **Cost 3, where all ticks are kept:** the ring box clears the tick labels by 3.6 units at 1280, 0.5 at 390 and 0.7 at 768@200%. The 4× captures show a visible gap at every layout (`dt4/crop-z4-phone-L01-p0.125-q3.png`).
- **Observation (minor, pre-existing, not from this change):** the current-p stub `dt-line dt-result` runs from `s.sy(0) - 6` to `s.sy(0) + 6`. When p sits on a tick, the stub ends at the top of that tick's label.
  - At 390 and 768@200% its box overlaps the label box by about 3 units, against about 1 unit for an ordinary tick mark (`dt4/crop-z4-phone-L01-p1-q3.png`).
  - It reads as a heavier tick and does not block closure.
  - Optional fix: end the stub at `s.sy(0) + 4`.
- `find-jsx-comma-text.mjs` on DecisionTheoryLabs.jsx: clean.

### Closure recheck 4, 2026-10-22

This recheck covers the L01 change: the current-p stub now ends at `s.sy(0) + 4`. The build at http://localhost:4795 is fresh: `dist/` was written at 03:51, `DecisionTheoryLabs.jsx` was saved at 03:34, and the chunk contains `y1:n.sy(0)-6,y2:n.sy(0)+4`. Checked at 1280, 390 and 768 px with 200% text. Scratch files are in `conformance/closure/dt5/`: `sweep.cjs` with `sweep.log` and `report.json`, `lines.cjs` with `lines.log`, `q3.cjs`, and the captures `z4-*.png` and `crop-z4-*.png`.

Verdict: **confirmed.**

- **Stub against tick labels:** when p sits on a tick, at costs 3–5, the gap between the stub and the tick label now equals the gap for an ordinary tick mark at every layout:
  - 2.04 units at 1280;
  - −1.11 at 390;
  - −0.86 at 768@200%.

  Before, the gaps were 0.04, −3.1 and −2.9. The negative values are box overlaps from the text box's line height, and ordinary tick marks have the same ones. At 4× there is visible black space between the stub and "0.125", "0.5" and "1" (`dt5/crop-z4-tab200-L01-p0.125-q3.png`, `dt5/crop-z4-phone-L01-p0.5-q3.png`, `dt5/z4-phone-L01-p1-q3.png`).
- **Sweep, costs 0, 1, 2, 3, 5 and 40, all 201 p steps (1,206 states per layout):**
  - 0 issues: no label overlaps, marks through labels, labels outside the drawing, bad values, console errors or overflow.
  - Tick drops at costs 0–2 are unchanged: 0.125 for p 0.025–0.225, 0.5 for p 0.40–0.60, 1 for p ≥ 0.90.
  - The cost-3 ring clearances are unchanged: 3.64 units at 1280, 0.49 at 390 and 0.74 at 768@200%.
- `find-jsx-comma-text.mjs` on DecisionTheoryLabs.jsx: clean.
