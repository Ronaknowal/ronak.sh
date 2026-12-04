# Linear & Logistic Regression — skill-conformance review

Reviewed: 2026-11-28, source as of commit 3f426dcd plus working tree. The topic's lesson files are unmodified in the working tree (last topic commit f5f36926):
- `src/learn/data/topics/linear-logistic-regression.jsx`;
- `LinearLogisticDrawings.jsx`, `LinearLogisticFlowLabs.jsx`, `RegressionGeometryDrawings.jsx`, `RegressionInferenceDrawings.jsx` and `linear-logistic-flow.css`;
- `linear-logistic-examples.js`.

The shared `lesson-code.css` is modified in the tree. Its code blocks are out of scope.

Rendered on the shared production build at http://localhost:4796. The Edge persistent profile was set to a real 32 px default font, and the computed `html` font size was confirmed at 32px. Layouts: 1280×900, 390×844 and 768×1024.

Reviewer: independent.
Verdict: material improvements

## Summary

The teaching and the correctness are excellent, and the lesson is drawn throughout: 54 figures and 10 labs. It draws:
- the information map;
- the split jobs;
- the score wiring;
- the residual squares;
- the mean balance;
- the centered sums;
- the design-matrix product and one selected row;
- the normal-equation balances;
- the R³ projection;
- the duplicate-column null direction;
- the conditioning stretch;
- the WLS row scaling;
- the gradient cutaways with saved old state;
- the contour path;
- the eigen-direction multipliers;
- the sigmoid and Bernoulli pick;
- the logistic gradient and curvature;
- the IRLS working row;
- C mapping;
- the threshold gate and the expected-cost tree;
- separation and quasi-separation;
- ridge and lasso maps;
- the feature map;
- the held-out pipeline;
- leverage arrows;
- Huber;
- the two intervals;
- the proportional-growth grids;
- CSR;
- Hessian-vector products;
- streaming;
- the GLM fork.

The drawings are real drawings, not boxed sentences, and the colour roles are declared in place:
- cyan for supplied values;
- amber for coefficients;
- violet for computed values;
- orange for residuals and gates.

The problems are presentation and practice:
- The drawings are fixed at a 16 px SVG font and scroll sideways instead of recomposing. At 390 px, 54 drawings scroll, and 4 still scroll at 768 and 1280.
- Plot labels collide with residual segments, lines and marks at lab states.
- Five practice answers are already reachable in the body, the programme output or the labs.

## Material findings

1. **[E/C] Drawings scroll sideways at every width.** Location: `linear-logistic-flow.css:20–36`, where `.regression-flow-surface` and `.regression-flow-plot-surface` have `overflow-x:auto`, the SVG has `max-width:none`, and the SVG text is fixed at `font-size:16px`. Each SVG is sized from its viewBox at a fixed text scale, so it is wider than the column and must be scrolled.
   - At 390 px, 54 drawings scroll sideways. The flow surfaces are 656 or 816 px wide in a 350 px box, and the plot surfaces are 576 px wide in 350 px. This covers every computation-graph and plot figure from the information map to the GLM fork.
   - Each drawing is announced by "Scroll sideways to follow the complete drawing →".
   - At 768 and 1280, four drawings still scroll (816 px in a 691 or 760 px box):
     - the two least-squares gradient cutaways ("Fresh original four-row fixture…" and "The intercept sums −1−2−2−4=−9…");
     - the two logistic gradient cutaways ("Fresh fixed binary row…" and "For this one binary row…").

   The labels measure 28–32 px at 390 (`minfont3`: no label under 12 px), so legibility is kept, but only by scrolling. At 390, the information map hides its "After arrival / actual hours" branch and half of every node until the reader scrolls.

   Evidence: `w390-information-map-cut-off.png`. The scan output is in the reviewer scratch (`scan.cjs`).

   Fix:
   - Recompose these figures for narrow columns rather than scrolling them. The four-row gradient cutaways can stack rows A–D vertically, or show two rows plus "C, D same operation".
   - Let the plots take `width:100%` with labels sized to stay ≥12 px.
   - At ≥768, give the four 400-unit cutaways a narrower layout so they fit the reading column.
2. **[E] Labels collide with data lines and marks at lab states.** Seen in the screenshots and in the automated line-through scan:
   - In the residual lab ("Delivery-time line and its residuals"), the letter labels A–D sit at a fixed offset above each observation. At b=4, w=3 (both slider maxima), every orange residual segment runs through its letter label. At default, the D label is crossed by the line/guide. See `w1280-residual-lab-b4-w3-labels-crossed.png`.
   - In the leverage lab ("One changed target…"), with row A selected and change −2, the "A" label sits on the changed fit line. The "original fit" label overlaps the label A and the orange estimate arrow, and the edited A observation sits on the x-axis frame. See `w1280-leverage-lab-A-minus2-labels.png`.
   - In the quasi-separation figure, "same x: y=0 and y=1" is written over the lower-left score mark. The "y=0" leader runs through it, and the "y=1" label sits on the top frame line. See `w1280-quasi-separation-label-on-mark.png`.
   - In the separation score panel at λ=0.2, w=12, the violet score line crosses "y=0".

   Fix: place the point labels on the side away from the residual or line (choosing the side by the sign of the residual), and move the multi-word annotation into the caption.
3. **[D] Practice answers are on the page or reachable in labs.**
   - Task 1 (D takes 8 hours; new slope and intercept): the "Changed shipment D" lab's slider reaches 8 and prints "Recomputing gives b=0.1, w=2.1, MSE 2.175" — exactly the solution.
   - Task 4 (rate 0.2 from zero; next (b,w); multiplier):
     - The gradient programme's recorded output prints "rate=0.20; step= 1; b=0.900000; w=1.800000; MSE=3.010000".
     - The eigen-direction figure prints "η = 0.2; multiplier −0.681".
     - The contour lab reaches the same state.
   - Task 7 (costs at τ=0.5 and 0.2): the threshold-lab default sentence states "At τ=0.5 … total cost 9. Precision is 0.5; recall is 0.333333", and the slider reaches τ=0.2.
   - Task 2 (zero versus mean MSE): both numbers, 6.25 and 1.1875, are stated in section 2's body.
   - Task 8 (all labels 1, free intercept): section 8 already says "penalizing only slopes does not cure an all-one-label dataset whose free intercept can diverge".
   - The in-body "duplicate the data" implementation practice: its answer (halve C) is in the preceding figure caption, "Duplicating every row doubles n … C must halve".

   Fix:
   - Change the practice inputs: D = 6.5, rate 0.15 with a third step, thresholds outside the lab's states or a changed cost of 3, a fixture different from [1,2,2,4], and a zero-label dataset with an unpenalized intercept.
   - Or limit the lab range and drop the body statements that pre-answer the tasks.
4. **[C] Canonical picture missing: the logistic decision boundary in a two-feature plane.** Logistic regression is only ever drawn in one dimension: the score line, the sigmoid curve, a 1-D threshold gate, and the feature map as x→(x,x²). The prose states "With two input features it is a line; with more, a hyperplane" and "x₁²+x₂²−1=0 is a circle", but the field's standard figure is never drawn: two features with classes, the linear boundary, and probability bands. This is the picture that connects a score to a classifier in feature space. See the diagram gap below.

## Diagram and illustration gaps

1. **Logistic regression in feature space.** Currently prose only, in section 5 ("With two input features it is a line…").
   - Proposed drawing: an equal-aspect plane (x₁ distance, x₂ e.g. a service indicator or second numeric feature) with about 8 labelled shipments in two class shapes (circle "met", diamond "missed").
   - Draw the boundary line b+w₁x₁+w₂x₂=0, labelled "p=0.5", and two parallel dashed contours, "p=0.27 (z=−1)" and "p=0.73 (z=+1)", to show that probability bands are parallel lines.
   - Show the weight vector w as an arrow normal to the boundary, labelled "direction of increasing score".
   - Place it after the sigmoid curve in section 5. A follow-on panel could reuse the same plane for the x₁²+x₂²=1 circle in section 9.

## Minor findings

1. **[E] Page overflow at 390 px: 41 px.** The responsible element is `label.regression-flow-select` in the "Observed binary label selects probability mass and loss" lab. Its select, with the option "1: missed the deadline", is wider than the column, so the document scrolls to 431 px. Fix: give the select `max-width:100%`.
2. **[E] Wide display equations scroll at 390.** 17 KaTeX displays scroll sideways at 390, versus 7 at 1280. These are not drawings, but the longer ones could break across lines.
3. **[E] Residual squares are hard to perceive at the default state.** The residual lab's fixed axis of −4.5 to 14.5 hours makes the default 1-hour residuals and their "area 1 hours²" squares about 10 px tall in a 126 px box. The fixed scale is correct (it must not rescale), but a range nearer −2…14 or a magnified inset would make the default teaching state readable. The x-axis ticks (−0.2, 1.5, 3.2) are not round distances, and the shipments sit at 0–3.
4. **[B] Readout grammar.**
   - "residual 1 hours", "area 1 hours²", "Its target moves by 1 hours" (singular unit).
   - "1 false positives", "1 true positives" in the threshold table.
5. **[E] Literal words that are intended.** The threshold lab at τ=1 prints "Precision is undefined". That is a correct mathematical statement (zero warnings). It is listed here only because the rubric's literal scan flags it; consider "Precision has no value (no warnings)".

## Verified clean

- **Numbers recomputed with Python -B:**
  - OLS 0.9/0.9 and MSE 0.175;
  - WLS at αD=0.25 (1.026316, 0.710526, 0.137652);
  - λmax(H)=8.405125, the bound 0.237950, and the multipliers 0.580/−0.681/−1.522;
  - the R³ projection (7/6, 5/3, 13/6);
  - the Newton first step 0.526316, with curvature 0.475 and gradient −0.25;
  - C=1/(nλ)=1.25;
  - the separation optima 2.817989/0.137421 and 1.177505/0.407186;
  - ridge 0.2 and lasso 0;
  - the practice-1 answer (b=0.1, w=2.1).
- **Correctness of the conditions:** full column rank versus existence, pseudoinverse minimum norm, κ(XᵀX)=κ(X)², convexity versus existence, quasi-complete separation, the intercept-penalty caveat, class weighting versus thresholding (q=ap/[ap+b(1−p)]), the pointwise versus simultaneous interval wording, and the Sur–Candès scope statement.
- **Reading flow:** each section opens with a question and a lead, then shows the picture before its walkthrough. No figure has card chrome (`.regression-flow-drawing` has no border or background). Colour roles are declared at first use and kept throughout.
- **Labs:** every lab was swept at slider min/mid/max and all select options at 1280 and 390. There were no console errors, no NaN or Infinity, and no SVG text outside its drawing.
- **Raw notation:** no raw `_`, `^` or TeX in the rendered text. The "null" hits are the statistical word.
- **JSX:** `node scripts/find-jsx-comma-text.mjs` on the topic's five `.jsx` files reported nothing.
- **Code:** scratch and library routes are present and explained (lstsq versus Gram, BFGS cross-check, Newton/IRLS, LogisticRegression C mapping, pipeline, SGD/CSR). Recorded outputs are labelled by environment.

## Corrections

Fixed 2026-11-28 by the topic author (not independent).

Files changed:
- the topic entry;
- `LinearLogisticDrawings.jsx`;
- `LinearLogisticFlowLabs.jsx`;
- `RegressionGeometryDrawings.jsx`;
- `RegressionInferenceDrawings.jsx`;
- `linear-logistic-flow.css`.

Models, recorded examples and public programmes are unchanged. Everything was checked on a local production build, using an Edge profile with a real 32 px default font, at 1280×900, 390×844 and 768×1024.

Evidence in this folder:
- `practice-leak-check.py` and its output `practice-leak-check.json`;
- `fix-sweep.json`: the rendered sweep of every figure and lab state described below. It was taken on the build before the final prose-spacing edits, which touched only topic-entry text;
- `w390-logistic-plane.png`, `w390-residual-lab-b3-w2.png` and `w1280-leverage-lab-A-minus2.png`.

### Material findings

1. **Drawings scroll sideways: fixed.**
   - Drawing SVGs now take `width:100%`, with their natural width as `max-width`. The surfaces no longer scroll. The "Scroll sideways…" cue and the pannable region are removed.
   - Plots fill the column. Their viewBox follows the rendered width at the root text size, with a minimum of 280 units, and the old `min-width:17.5rem` is gone.
   - Close-view plots clip at the SVG, so excursions cannot widen the page.

   Measured: no drawing or plot scrolls at any of the three widths. The smallest SVG label per width is:
   - 390: 14.0 px for the four 400-unit cutaways, 17.5 px for 320-unit drawings and 20 px for plots;
   - 768: 27.6 px;
   - 1280: 30.4 px.

   The four-row cutaways were not recomposed, because they stay above the 12 px bar. Their labels were shortened so neighbouring columns no longer crowd: ŷ, y and ŷ−y per column, and one "x × error" label for the product row. The captions name the symbols.
2. **Labels collide with lines and marks: fixed.**
   - Plot labels are now placed by `labelLayout` in `LinearLogisticDrawings.jsx`. It tests each candidate position against every drawn segment, mark and earlier label in the current lab state, and falls back to the nearest clear position.
   - Point letters prefer the side away from their residual or fitted line.
   - Every leader-line series label was replaced by a direct label beside its curve.

   The reported cases:
   - **Residual lab:** checked at the new maxima b=3, w=2 and at the default.
   - **Leverage lab, A at −2:** the y range is now −2…7, so the edited A no longer sits on the frame.
   - **Quasi-separation:** the multi-word note moved to the caption, the centre mark reads "y=0, y=1", and the y range is −3…3.5.
   - **Separation score panel:** checked at w=12.

   The same pass fixed wires running through box names in the computation drawings:
   - names moved beside an incoming wire (`labelPosition` on `RegressionValue`);
   - wires re-routed above result names, and rails moved off labels;
   - this covers normal balance, shared errors, gradient sums, same-state updates, joint mass, curvature, IRLS, C mapping, action costs, held-out circuit, streaming and GLM.

   The sweep tests every SVG stroke against every SVG text, and every text against the others. It ran on all 43 figures and on 548 lab states per width (select options × slider min, mid and max, plus about 20 steps of each slider alone). It found no hits in any figure or lab state at 390, 768 or 1280, and no console errors.
3. **Practice answers reachable: fixed with new numbers and objects.** `practice-leak-check.py` recomputes every changed answer. It searches the body, all drawing and lab sources, the recorded programme output and the three public programmes for each answer and setup phrase, and checks every lab range. All 45 checks pass.
   - **Task 1:** a fifth shipment E (x=4, 6 hours) is added; w=1.2 and b=0.6. None of the 177 reachable D-edit or leverage states gives these coefficients.
   - **Task 2:** a second depot with 3, 5, 6 and 10 hours; the MSEs are 42.5 and 6.5.
   - **Task 4:** rate 0.15 with two updates: (0.675, 1.35), then (0.54, 0.97875). The MSE is 0.241255 and the multipliers are −0.261 and 0.911. Rate 0.15 is not a lab option, and the programme output does not print it.
   - **Task 6:** the score is now −800.
   - **Task 7:** five new rows W1–W5, with a missed-warning cost of 3, which is not a lab option. The cost is 4 at τ=0.5 and 1 at 0.25.
   - **Task 8:** all labels are now 0. The section 8 body no longer gives the all-one-label example. It keeps the necessary condition: "this guarantee assumes the intercept is penalized too, so a fit with a free intercept needs its own existence check".
   - **In-body implementation practice:** it now triples the data, so C=1/(24×0.1)≈0.416667. With that C the slope stays 0.55696; keeping C=1.25 makes it 0.672 (run with scikit-learn). The figure's "Duplicate rows: C = 0.625" mark and the caption's halving sentence were removed.

   The rendered practice solutions were opened and read.
4. **Two-feature logistic plane missing: fixed.** `LogisticPlaneDrawing` sits after the sigmoid curve in section 5, with a lead question before it and a walkthrough after it. It draws:
   - an equal-scale plane of x₁ (centered distance) and x₂ (standardized depot backlog);
   - nine shipments: white circles for met deadlines and rose diamonds for missed ones;
   - the solid violet p=0.5 boundary, and dashed p=0.27 and p=0.73 contours, with the band between them shaded;
   - the amber w arrow from the boundary to the score +1 line, of length 1/‖w‖≈1.33.

   The coefficients are illustrative, b=−0.3 and w=(0.6, 0.45), and the caption says so. The prose notes the two shipments on their unfavoured side (p 0.62 and 0.33). The suggested follow-on panel is also drawn in section 9: the same plane with squared features, showing the p=0.5 unit circle and the p=0.73 circle of radius √2.

### Minor findings

1. **Page overflow at 390: fixed.** The select can now shrink, and its options were shortened to "0: met deadline" and "1: missed deadline". Unbreakable prose runs that also widened the page were spaced, for example "(XᵀWX/n + λP)θ = XᵀWzᵂᵒʳᵏ/n" and the practice arithmetic. The document is now exactly 390 px wide at 390. A walk through the whole page at 390 and 768, with every disclosure opened (including practice solutions), found no text run past the column and no document wider than the viewport.
2. **Wide display equations: partly fixed.** Eight displays that chained equations with `\qquad` are now stacked lines, and the IRLS objective breaks after its data term. Scrolling displays dropped from 7 to 0 of 17 at 1280 and from 9 to 2 at 768. At 390 all 17 still scroll inside their own KaTeX container, because an 11 em column cannot hold them. That is the shared display-math behaviour.
3. **Residual squares hard to see: fixed.**
   - The slider ranges are now b −1…3 and w −0.5…2, so the fixed y range shrinks from −4.5…14.5 to −3…10.
   - The square scale is set by the largest reachable residual (6.5 hours), so a 1-hour square is 18 units instead of 12.
   - The ticks are round: 0–3 on x, and 0, 5 and 10 on y.
   - At 390 the squares sit two per row.
4. **Readout grammar: fixed.** Readouts now print "1 hour", "area 1 hour²", "moves by 1 hour", "1 false positive" and "1 true positive".
5. **"Precision is undefined": reworded.** It now reads "Precision has no value here because there are no warnings". The rendered-text scan finds no undefined, NaN or Infinity in any lab state. The word "null" appears only in its statistical sense.

Also changed:
- Every lab now has its question as a lead sentence just before it. The gradient-path, logistic-loss, threshold and separation leads were added.
- `C_FP` and `C_FN` in section 7 prose render as real subscripts.
- The parameter-plane optimum × is now two strokes centred on (0.9, 0.9).
- `node scripts/find-jsx-comma-text.mjs` on the five changed `.jsx` files reports nothing.

### Still open

- Display equations at 390 still scroll (minor finding 2).
- The shared NeuralTable 14 px inline-code issue is a known shared follow-up and was not touched.

## Closure

Independent closure review, 2026-11-28. Not the author.

**Build checked.** Production build dist-review7 on http://localhost:4798, built 09:20. The last source edits were at 09:15 (topic entry) and 09:08 (`LinearLogisticDrawings.jsx`), so the build is current.

**Method.** Edge persistent profile with a real 32 px default font (computed `html` 32px), at 1280×900, 390×844 and 768×1024. Scratch scripts are in `scratchpad/closure/cl4/p4798/`; outputs are in `scratchpad/closure/llrc/`.

**Verdict: ACCEPT.** All material findings and the diagram gap are closed. Two minor items remain.

### Checked and closed

1. **No drawing scrolls.**
   - `scan.cjs` finds no `regression-flow-surface` or `-plot-surface` scroller at any width.
   - The only scrollers are KaTeX displays: 17 at 390, 2 at 768 and 0 at 1280. They are the shared MathBlock and scroll inside their own box.
   - `minfont3` at 390 reports a minimum label of 14.0 px in every figure; none is below 12 px.
2. **Label collisions.**
   - I swept the labs with `labs2.cjs`: every slider at min, mid and max, and every select option, at 1280 and 390. There were no console errors, no SVG text outside its drawing, and no text overlapping other text.
   - The script flags 71 "line-through" hits. I opened the extreme states:
     - residual lab at b=3, w=2 (`labs/L1-w1280-3_2`);
     - leverage lab at A change +2 and D at its maximum (`L9`);
     - threshold lab at τ=1 (`L7`);
     - default residual, leverage and interval plots.
   - In every case the residual segments, fit lines and score lines clear the letters and series labels. The hits are faint horizontal gridlines grazing a label's bounding box ("D" near the 5-hour grid, "y=1" near the 0.5 grid, "new outcome" on the 10 grid), not data strokes. The `labelLayout` placement holds across the extremes.
3. **Practice leaks.** `practice-leak-check.py` reports ALL PASSED. I recomputed with Python -B:
   - Task 1 (with E at x=4, 6 h): w=1.2, b=0.6.
   - Task 2: MSEs 42.5 and 6.5.
   - Task 4 at rate 0.15: (0.675, 1.35), then (0.54, 0.97875), MSE 0.241255, multipliers −0.261 and 0.911.
   - The tripled-data implementation practice: C = 1/(24×0.1) = 0.416667 keeps the slope at 0.55696 (scikit-learn on the tripled rows; the same as the single copy with C=1.25), while keeping C=1.25 gives 0.67217. This matches the solution.
   - The figure's "C = 0.625" mark and the halving caption are gone.
4. **The new `LogisticPlaneDrawing` (section 5).**
   - It has equal axis scales, nine shipments (circles for y=0, rose diamonds for y=1), the solid p=0.5 line, dashed p=0.27 and p=0.73 lines with a shaded band, and the amber w arrow at a right angle to the lines (`closure-w390-logistic-plane.png`).
   - Recomputed: ‖w‖=0.75, so 1/‖w‖=1.33. σ(±1)=0.27/0.73. The two shipments on their unfavoured side have p=0.621 (met at (1.7,−0.5)) and p=0.334 (missed at (0.1,−1)), matching the prose's 0.62 and 0.33.
   - The section 9 circle version shows four normal readings inside the unit circle (r² ≤ 0.37) and four fault readings outside r=√2 (r² ≥ 2.7), with the p=0.73 circle at radius √2 (`closure-w390-logistic-circle.png`).
   - The lead question comes before the drawing and the walkthrough after it.
5. **No page overflow.** `pagescroll.cjs` at 390 and 768 with every disclosure open: document width equals the viewport, scrollX stays 0, and no element runs past the column. The overflow at 390 caused by the observed-label select is gone.
6. **Readout grammar and wording.** Rendered text now reads "1 hour" and "1 false positive", and the τ=1 readout says "Precision has no value here…". The only "undefined" and "null" hits are statistical prose.
7. **JSX.** `find-jsx-comma-text.mjs` on the five `.jsx` files reports nothing.

### Remaining — minor

1. **Contour labels in the logistic plane are not clearly attached to their lines.** "p=0.27", "p=0.5" and "p=0.73" sit inside the regions between lines (`closure-w390-logistic-plane.png`), so the reader has to infer which line each names. Place each label at its own line's end, on the line's side, or add a short leader.
2. **Shared or out-of-topic items.**
   - At 390, one prose compound breaks mid-token: "missing/leakag|e" in a list. Add `<wbr>` after the slash.
   - The 17 KaTeX displays at 390 scroll inside their own math box (shared MathBlock). The page itself does not scroll.
   - The shared NeuralTable 14 px inline-code follow-up is unchanged.

### Corrections (closure minors)

Author, 2026-11-28. Rebuilt and served locally, then checked with a real 32 px default font at 390×844, 768×1024 and 1280×900.

1. **Contour labels in the logistic plane: fixed.** In `LogisticPlaneDrawing`, the p=0.27, p=0.5 and p=0.73 names can now only sit at positions 5–12 units beside their own line, sampled along its whole length. The placement still rejects any position that touches a stroke, mark or other label, and there is no distant fallback.

   Measured at every width (in drawing units, gap between each label box and each line):

   | Label | Own line | Neighbouring line |
   | --- | --- | --- |
   | p=0.27 | 4–5 | 20 |
   | p=0.5 | 5 | 30 |
   | p=0.73 | 5 | 20 |

   The full stroke-against-label check and the label-overlap check report no hits in the plane or the section 9 circle figure at any width. The smallest label is 17.5 px at 390. Screenshot: `w390-logistic-plane-closure-minors.png`.
2. **Mid-word break in a list item: fixed.** The further-learning item now reads `preprocessing/<wbr />leakage`. At 390, 768 and 1280, "leakage" renders on one line.

Displays scrolling at 390 and the shared NeuralTable follow-up remain as recorded in the closure.


## Closure recheck (2026-11-28)

Recheck of "Corrections (closure minors)" against http://localhost:4799 (dist-review10, built 12:42), with a real 32 px default font at 390, 768 and 1280. I am an independent reviewer and did not write the fix.

**Verdict: ACCEPT.**

- **Contour labels.** In `LogisticPlaneDrawing`, each probability label sits beside its own line and clear of every stroke (`llr.cjs`, distances in drawing units).

  | Label | Gap to its own line | Gap to the next line |
  | --- | --- | --- |
  | p=0.27 | 4.5 (dashed) | 19.9 |
  | p=0.5 | 4.9 (solid) | about 16 or more |
  | p=0.73 | 4.9 (dashed) | 20 |

  - No label is crossed by a stroke at any width.
  - The nearest non-line stroke is a data-point circle: 3.1 units from p=0.27 and 6 from p=0.73, not touching.
  - Screenshot: `recheck-logistic-plane-labels-390-32px.png`.
- **Line breaks.** All three occurrences of "leakage", including "preprocessing/leakage", stay on one line at 390, 768 and 1280.
- **Evidence:** `scratchpad/closure/mlm/llr.out` and `llr/`.
