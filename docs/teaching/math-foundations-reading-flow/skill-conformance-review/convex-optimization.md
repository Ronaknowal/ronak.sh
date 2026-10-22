# Convex Optimization — skill-conformance review

Reviewed: 2026-10-18, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

**Evidence.**
- Production build at http://localhost:4795/learn/topic/convex-optimization.
- 51 visible figures captured at 1280×900, at 390×844, and at 768×1024 with `html{font-size:200%}`. Two practice figures sit inside closed disclosures and were not opened.
- Lab geometry measured with `cvxlab.cjs`.
- Numbers recomputed with `python -B` (`t4.py`).
- All files are in the scratch folder `conformance/batch02/convex-optimization/`.

## Material findings
1. **[C] The certificate bracket figure (`LowerEnvelopeFigure`, F15) does not show the bracket.** This is the core idea of §4 (outcome 4: "a useful lower-bound gap").
   - The top panel is meant to be "a supporting plane brackets the unknown optimum". It renders as a thin skewed triangle with labels "(0,0): height10", "(4,0): height2" and "(0,4): height2". It does not read as an affine plane over the feasible triangle.
   - The bottom panel draws three horizontal lines (amber ≈4, cyan ≈2.25, rose dashed ≈2) with no labels or legend. Its x-axis runs 0…1 and is labelled "same optimization problem", which has no meaning (`F15bot.png`).
   - Without the caption, a reader cannot tell which line is U, f* or L.
   - Fix: replace both panels with the drawing proposed in gap 1 below. At minimum, label the three lines U=4, f*=2.25 and L=2 at their right ends, drop the meaningless x-axis, and draw the gap as a vertical bracket labelled "certified gap 2" with "actual gap 1.75" inside it.
2. **[C/E] Points are labelled by margin callouts with long crossing leader lines, and on a phone the labels fall outside the drawing.**
   - Affected figures include F01, F02, F03, F04, F14, F16, F18, F29, F34, F41 and F42. Each puts "desired (4,3)", "candidate (2,1)", "optimal (2.5,1.5)", "(0,0)", "(4,0)" and similar labels in a column at the far right. Dotted leaders run 150–250 px back to the points and cross each other and the triangle.
   - At 390 px these labels are cut off at the scroller edge (`phone-F14.png` shows "candid…" and "opti…"). The reader must scroll each figure sideways to learn which marker is which.
   - The skill says to put short labels on the object or beside its endpoint (visual vocabulary). F42 shows the problem clearly: three markers at nearly the same place, all named from the margin.
   - Fix: label each marker directly beside it, offsetting to avoid collisions. Where markers coincide, use a single combined label, for example "candidate = optimum (2.5,1.5)" in F14. Keep any margin legend only for line styles.
3. **[C] Lab controls are 800–1,290 px below the drawing they change.**
   - In all six labs (`SECTION.flow-lab`) the control row sits after several tables. Measured distance from the top of the first drawing to the controls: Chord 799 px, Certificate 911 px, Ridge 837 px, Threshold 1,188 px, Projection 887 px, Proximal steps 1,289 px.
   - Two labs open with a dead result. In ProximalStepsLab (F48), the objective-versus-iteration plot is empty at k=0: it has a 2.8–3.2 axis and no marker at F=3.
   - Fix: put the controls directly under the main drawing and the tables after them. Show the k=0 point in F48, and use an axis that spans the 30-step range so progress is visible.
4. **[B] Author or process language reaches the learner.**
   - Line 223: "Show a clearly labelled coordinate-error inset if that movement is too small to see on the allocation scale." This is an instruction to the figure author (failure mode 12).
   - The F30 caption ("The same complete QR owner can solve…") and the F45 caption ("the maintained matched solve"). "Owner" and "maintained" are process words.
   - Fix: delete the line 223 sentence; F45 already contains the inset. Reword the others, for example "the same QR implementation".

## Diagram and illustration gaps
1. **Material: the supporting-bound certificate as one geometric picture.** This replaces F15.
   - Currently: tables plus the unreadable F15.
   - Proposed drawing: the feasible triangle C with the objective's circular contour levels centred on the desired point (4,3), which lies outside C.
     - Draw the candidate x=(2,1) with its gradient arrow g=(−2,−2).
     - Draw the linear support's level lines, gᵀy = const (lines parallel to u+v=const).
     - Mark that the support is minimized at the edge u+v=4. Mark the true optimum (2.5,1.5) where a contour touches the edge.
     - Beside the drawing, add a vertical number line with L=2, f*=2.25 and U=4, and two brackets: "certified gap 2" and "actual gap 1.75".
   - The CertificateLab can reuse this drawing as its main view, so moving the candidate or budget visibly moves L and U.
2. **Material: the proximal-gradient step as geometry.**
   - Currently: F46/F48 show the 4×3 lasso as A, b, gradient and forward-vector tables (with clipped columns), and F47 shows a 1-D slice.
   - The core mechanism — a gradient step to a, then shrinking toward the origin by ηλ per coordinate — is never drawn in coefficient space.
   - Proposed drawing, a 2-D projection onto (w₁,w₃):
     - Draw the smooth objective's elliptical contours, the start w₀=0, the forward point a=η(6,3) as an arrow along −∇f, then the soft-threshold move from a toward the axes by ηλ in each coordinate, shown as a small L-shaped path to w₁.
     - Add a dashed diamond for the ℓ₁ ball, so the reader sees why coordinates land exactly on an axis.
     - Place it before the `MathBlock` at line 232.
3. **Minor: projection onto the coupled budget.** F42 compares clipping, rescaling and the true projection. Add the perpendicular from (4,3) to the edge u+v=4, with a right-angle mark at (2.5,1.5), so "nearest point" is visible as orthogonality.

## Minor findings
1. **[C] Repeated drawings.**
   - Several static figures are followed immediately by a lab whose default state draws the same thing: F15/F16 (allocation and vertex tables), F40/F41 (threshold curves), F43/F44 (sorted prefixes) and F46/F48 (proximal arrays).
   - The allocation diagram itself appears five times at the same state (F01, F14, F15, F16, F41).
   - Either start each lab at a different, informative state, or drop the duplicate static figure.
2. **[E] Raw index notation and cut-off columns.**
   - Raw notation in figure labels: "u_j" and "u_j>τ_j?" (F43/F44), "w_k" and "‖(w_k−w_{k+1})/η‖" (F46/F48). Use subscripts.
   - At desktop, F46 cuts off its "residual" column. F45 prints 22-digit floats that overflow ("−0.000018162261267273…"); round them to 4 significant digits.
3. **[B] Text defined twice after an edit (failure mode 11).**
   - Lines 162 and 164 both introduce the gradient step and the error e=w−w* twice.
   - Lines 233 and 235 describe the proximal lab's 30-step controls twice.
   - Lines 32–33 say "the segment must satisfy every constraint" twice.
   - Keep one of each.
4. **[B] Equations placed after a colon promises them.**
   - Line 78 ends "for every pair in the domain:", but the inequality appears only after a figure and another paragraph (line 81).
   - Line 89 ("exactly when every feasible displacement…:") behaves the same way (equation at line 92).
   - Move each `MathBlock` directly after its colon, or end the sentence without a colon.
5. **[E] Missing spaces.**
   - In the source: line 60 "midpoint0", line 84 "interval[0,1]", line 110 "(2,2)…gradient(−2,−1)…at(0,0)", line 120 "interval[−1,1]", line 133 "pairs(input,t)", line 144 "derivative1/t", lines 151/168 "approximately(0.92…)", "Starting at(−1,2)", line 184 "Atλ=.5…approximately(2.92…", lines 211–214 "total4", "as4,3,−2", "trials are0,1.5,1/3", line 228 "rows(1,0,1)", line 239 "and0".
   - In figure captions: F01 "half of4+4 is cost4", F05 "input−1 and3 mix to1", F23 "readings1 and6", F50 "values1/6… is41/15".
6. **[D] RidgeLab controls are presets only.** λ is chosen from {0,.1,.5,1,2} and ηL from {.5,1,1.9,2,2.1,2.2}. ChordLab and ThresholdLab supply entity-level sliders, so the lesson as a whole meets the requirement. A continuous ηL slider would let the learner locate the 2/L boundary themselves.

## Verified clean
- **Correctness, recomputed:**
  - Allocation costs 4 and 2.25; vertex values 6, −2, −2, so L=2 and U=4.
  - Two-well chord: midpoint 0 against endpoint −0.984375.
  - Ridge w=(0.926829, 0.585366) with costs 0.252826 + 0.600833 = 0.853659. Duplicate-design step reaches (−2/3, 7/3).
  - Iris ridge at λ=0.5: w=(2.92162299, 0.02155817), objective 16.45471308, eigenvalues 3.35333448 and 5371.49666552. At λ=2: (2.04446513, 0.16867233), 20.93730753.
  - Lasso gradient (−6, −1, −3) and optimum (0.966667, 0, 0) with objective 0.196667.
  - Projection results: B=4 gives (2.5, 1.5, 0) at cost 4.25; B=1 gives (1, 0, 0) at 11; B=10 gives (4, 3, 0) at 2. Practice 7: (0.5, 0, 1.5) at 2.75 against rescaled 2.84. Scaling (16/7, 12/7) costs 2.295918.
  - TV fit 1/6 | 2.9 with objective 0.913333 and the q certificate; practice-6 TV certificate x−y+0.5Dᵀq=0 with objective 1.875.
- **Necessary conditions are present:**
  - Open convex domain for the first- and second-order tests; C² for the Hessian test.
  - Monotonicity on the inner range for composition.
  - A proper closed convex r for prox existence; L-Lipschitz gradient and η≤1/L for proximal descent.
  - Existence kept separate from strict and strong convexity, with open-interval and exp counterexamples. The DCP verdict is presented as a sufficient check, not a convexity proof.
- **Practice requires transfer.** All eight exercises change numbers or structure (weighted allocation, readings 2,3,10 with a cap, y=(0,0,4,4), target (2,−1,3) with B=2, λ=2 Iris), and none of their answers appear in the body.
- **Figures and colour.** Real drawings (feasible regions, chords, supports, epigraph, max envelope, contour ellipses for ridge, a 1-D TV signal). Amber marks the selected or result object, cyan the comparison, rose the counterexample or gap. No green or olive. No card chrome on labs and no prediction gates.
- **Rendering.** No page-level overflow at any layout. Display equations sit in `.cvx-equation` scroll containers at 768 px with 200% text. No console errors.

## Corrections

Applied: 2026-10-19 by the topic author (not an independent review). Files changed: `src/learn/data/topics/convex-optimization.jsx`, `src/learn/components/lesson-labs/ConvexOptimizationFigures.jsx`, `ConvexOptimizationDrawings.jsx`, `ConvexOptimizationFlowLabs.jsx` and `convex-optimization-flow.css`. No shared reader component, ledger, registry or manifest was edited. Stable IDs, URLs and section anchors are unchanged.

Check scripts are in the local topic folder `docs/teaching/math-foundations-reading-flow/convex-optimization/`:
- `check-conformance-corrections.py` recomputes every added or changed number. It also scans the body, figures, labs and programmes for practice answers and setup phrases, checks lab reach for practices 1, 4 and 7, and scans prose for missing spaces, raw notation and process words. Result: all checks passed.
- `check-conformance-corrections-browser.cjs` runs at 1280 px, 390 px and 768 px with 200% text. It checks page overflow, console errors, raw `_`, `^`, `{…}` and TeX in rendered learner text, figure captions, lab readouts and SVG text, and SVG labels and marks outside their drawing. It checks direct labels for overlaps and measures the distance from each lab's drawing to its controls. It sweeps every lab slider to both ends and runs the ridge (24 steps) and proximal (30 steps) labs to completion.
  - The final run is saved as `conformance-corrections-browser-report.json`: overflow 0, console errors 0, label and mark problems 0, sweep problems 0 of 24.
  - Raw-notation hits: only the CVXPY method name `is_dcp` in the F24 expression-tree drawing, which is an API identifier.
- `write-ledger-row-proposal-conformance.mjs` writes `ledger-row-proposal.json`.

The build was made to a private `dist-fix-convex` and served on port 5868, then the server was stopped, the port confirmed free and the directory deleted. I looked at the screenshots of changed figures and lab states, listed below, at all three layouts.

### Material findings
1. **F15 certificate bracket. Resolved by gap 1's drawing.** `LowerEnvelopeFigure` (C15) is now one geometric picture.
   - The plane shows the triangle C, cost circles centred on (4,3), the candidate x=(2,1) with its gradient direction, and the support's level lines gᵀ(y−x)=0 (dotted) and gᵀ(y−x)=−2 (dashed).
   - The minimizing edge u+v=4 is amber. The vertex values (0,0): 6, (4,0): −2 and (0,4): −2 are labelled, and the optimum (2.5,1.5) is where a circle touches the edge.
   - Below the plane is a cost number line labelled L=2, f*=2.25 and U=4, with brackets "actual gap 1.75" and "certified gap 2".
   - The meaningless x-axis is gone. The walk-through paragraph was rewritten to follow the picture.
   - Check: certificate numbers in the `.py` script. Screenshots looked at: desktop, phone and tablet200 C15.
2. **Margin callouts with long leaders. Resolved.**
   - `Plane` and `Curve` now label each marker directly beside it. A small placement search tries several positions and keeps labels inside the drawing and off other labels and markers. Line labels can try several anchor points along the line.
   - Markers that coincide share one label: "candidate = optimum (2.5, 1.5)" in F14, and "current iterate and unique optimum" at the end of a ridge run.
   - SVGs now scale to the reading column instead of scrolling at a fixed width. Only wide cell grids (Matrix wider than 640 units) keep a scroller.
   - Check: the browser script reports no label outside its drawing and no label overlaps at any layout or slider extreme. Screenshots looked at: C01, C02, C04, C14, C29, C34, C42 and C45.
3. **Lab controls far from the drawing. Resolved.**
   - `ConvexFigure` takes a `controls` slot, so each lab renders drawing → controls → readout → tables → caption. Measured gap from the drawing's bottom to the controls is 14–79 px at desktop and phone. At 768 px with 200% text it is 28–267 px; the larger values are the chord, threshold and projection labs, where a reflowing legend sits between drawing and controls.
   - The threshold lab places its controls between the cost picture and the threshold map.
   - F48 now plots log₁₀(F(wₖ)−F*) over a fixed axis from 0 to 30, with the whole run dashed and the k=0 point marked ("k=0: gap 2.803"). The rate change at step 14, when the third weight reaches exactly zero, is visible and stated in the caption.
   - Check: lab distances in the browser report. Screenshots looked at: C09, C16, C32, C40, C44 and C48 (desktop, tablet200).
4. **Author or process language. Resolved.**
   - The line 223 instruction now reads "The magnified error axis below shows that movement…".
   - "QR owner" became "QR implementation". "maintained matched solve" became "recorded CVXPY outputs". "maintained Householder implementation" became "a complete Householder implementation". "Source-bound" became "The recorded".
   - "constructed oracle" in the lab readout became "exact optimum for this budget". "source branch" became "branch". "complete source’s" became "complete program’s".
   - Check: the process-word scan in the `.py` script.

### Diagram gaps
1. **Supporting-bound certificate picture (material). Drawn as C15.** `CertificateLab` (C16) reuses the same drawing on a wider window, with a fixed cost line from −4 to 13. Values beyond the line are drawn at its end with an arrow, and their exact value stays in the label. Moving B or the candidate moves the triangle, the level lines, L, f* and U.
2. **Proximal-gradient step as geometry (material). New `ProximalGeometryFigure` (C54).** It is placed after the update equation, with a lead sentence before it and a walk-through after.
   - Top panel, in the (w₁,w₃) plane on equal scales: smooth-part contours on the slice w₂=0 (smallest at (1,0)), w₀=0, the forward arrow to a₀=η(6,1,3), the amber shrink corner of ηλ≈0.0245 to w₁, all 31 iterates, w*≈(0.9667,0,0) and the dashed ℓ₁ diamond whose corner holds w*.
   - Bottom panel, magnified: the fixed-point step lifts w₃ only to 0.0123, less than ηλ, so shrinking stops at exactly 0.
   - Check: all of these values in the `.py` script. Screenshots looked at: C54 at desktop, phone and tablet200.
3. **Projection orthogonality (minor). Done in F42.** A right-angle mark at (2.5,1.5) shows that the segment from (4,3) is perpendicular to u+v=4. The caption names it, and the orthogonality is checked in the `.py` script.

### Minor findings
1. **Repeated drawings. Resolved.**
   - The certificate lab now starts at budget 5 (L=0, f*=1 at (3,2), U=4), and the prose was updated.
   - F41 now shows a different kink case: a=0.7, λ=1, optimum 0 at cost 0.245. The duplicated allocation plane was removed from it.
   - F43 is now just the sorted-prefix table, and the bars are drawn first in the lab.
   - F46 keeps only the A, b and contribution grids; its embedded copy of the proximal lab is removed.
2. **Raw index notation and clipped columns. Resolved.**
   - Headers now use uⱼ, τⱼ, wₖ, wₖ₊₁, w₁, w₂, x₁…x₆ and d₁, d₂. The lab readout uses `<sub>` and `<sup>`.
   - Matrix columns are sized per column, and the F46 headers were shortened ("col 1…", "to gradient 1…"), so no column is cut off at desktop.
   - The F45 and F36 floats are rounded: six decimals for coordinates, and 4-significant-digit a×10ⁿ for deviations. All small or large values in figures now use true superscript scientific notation.
3. **Double definitions. Resolved.**
   - Lines 32–33 merged.
   - The gradient step and error are now defined once (line 162), and the next paragraph only derives the error recurrence.
   - The two proximal-lab introductions became one paragraph.
4. **Equations after a promising colon. Resolved.** The `MathBlock` now follows its colon directly at the tangent inequality, strong convexity, the feasible first-order condition, the soft-threshold objective, the proximal definition, the proximal-gradient update and the total-variation objective. The difference-operator figure moved to where D is defined.
5. **Missing spaces. Resolved.**
   - All instances listed in the review were fixed, plus further instances of the same kinds in prose, captions, labels and legends. Examples: "at (0,0)", "cost 4", "slope 2", "CC BY 4.0", "λ=0.5 fit", "a=−3: optimum −2".
   - Program identifiers in prose are now `<Code>`.
   - Check: the prose regex in the `.py` script, and the rendered-text scan in the browser script, which also covers SVG text.
6. **RidgeLab presets. Resolved.** ηL is now a continuous slider from 0.1 to 2.2 in steps of 0.05, so the learner can find the 2/L boundary. The prose invites this.

### Additional leak fixes found while checking (review checklist item 15)
- **Practice 3 leaked through the body checkpoint.** The checkpoint at "eigenvalues 1 and 100, η=0.01" gives the multipliers 0.99 and 0. Practice 3 is now f=w₁²+40w₂² from (1,1), with η=0.0125 and 0.026 and μ=2. The new answers are 0.975ᵏ, 0, 0.948ᵏ, (−1.08)ᵏ, L=f−‖g‖²/4 and a start cost of 41.
- **Practice 4 was reachable in the threshold lab.** c=4, λ=2 is threshold 0.5 at a=1, which the lab can reach with its 0.25 step. It is now c=5, λ=2, so the threshold is 0.4 and the answers are 0.6, 0 and −0.6. Neither λ=0.4 nor a=0.4 is on the lab grid.
- Practice 7's τ=1.5 equals the body's τ for a different target; this was judged a numeric coincidence, not a leak.

### Left open
- **Small SVG labels at narrow widths.** Labels are 15 px in drawing units. At 390 px they render at about 10 px. At 768 px with 200% text the shared 280 px sidebar leaves a column of about 411 px, so labels render at about 12 px beside 32 px body text. They are legible but small. The fix is the shared sidebar change already recorded for the coordinator.
- **Shared FlowSlider value at the right edge.** On narrow rows the value can touch the edge; this is a shared component.
- **Lab tables still scroll sideways at narrow widths.** This is intended, inside their own regions.
- **No independent re-review yet.**

## Closure

Independent closure review, 2026-10-19. Checked read-only against the source as of commit 189457cd plus the working tree, rendered on the fresh build at http://localhost:4795.

Evidence:
- All 54 figures were captured again at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}`, into the scratch folder `conformance/batch02/closure/convex-optimization/`.
- Geometry and overflow scans, plus a rendered-text extraction (`text.cjs`) for the leak search.
- Independent recomputation with `python -B`.

**Verdict: accepted.** All four material findings and both material diagram gaps are closed.

**Material findings**
- **M1 (F15 → C15): closed.** The figure is now one geometric picture:
  - the triangle C, with cost circles around (4,3);
  - the candidate x=(2,1) with its gradient g, and the support's level lines gᵀ(y−x)=0 and gᵀ(y−x)=−2;
  - the minimizing edge drawn in amber, with vertex values 6, −2 and −2;
  - the optimum (2.5,1.5), where a circle touches that edge;
  - a number line with L=2, f*=2.25 and U=4, and the brackets "certified gap 2" and "actual gap 1.75".

  I recomputed every one of these values.
- **M2 (margin callouts): closed.** Labels now sit directly beside their markers. Checked on desktop, at 390 px (C15, C16) and at 768 px with 200% text. F14 uses a single combined label, "candidate = optimum (2.5, 1.5)". At 390 px the only scrolling regions are HTML tables, plus the wide matrix grids F30 and F36, which scroll by design.
- **M3 (lab controls): closed.**
  - In the screenshots, the controls sit directly under each drawing in C09, C16, C32, C40, C44 and C49.
  - C49 (formerly F48) now plots the log gap on a fixed 0–30 axis, with a k=0 marker reading "gap 2.803".
  - Recomputed: F*=59/300=0.196667; the third weight becomes exactly 0 at step 14; the forward point at the fixed point is (0.9912, 0.0123); ηλ=0.0245.
- **M4 (process language): closed.** "Show a clearly…", "owner", "maintained" and "Source-bound" no longer appear in learner text. "Oracle" survives only in `ConvexOptimizationLabs.jsx`, an unused legacy file.

**Diagram gaps**
- **G1: closed** by C15 and C16. At budget 5, the optimum is (3,2) with cost 1; L=0, U=4, the certified gap is 4 and the actual gap is 3. All recomputed.
- **G2: closed** by the new proximal-geometry figure:
  - a (w₁,w₃) panel with contours, the forward arrow to a₀=η(6,3), the shrink corner, the iterates, w* on the w₁ axis and the ℓ₁ diamond;
  - a magnified inset showing the shrink stopping at 0.

  Recomputed: on the slice w₂=0 the smooth part is smallest at (1,0), and η=1/(5+√10).
- **G3 (minor): closed.** F42 now has a right-angle mark.

**Minor findings: all six closed.**
- The certificate lab now starts at budget 5.
- Raw `u_j` and `w_k` are now proper subscripts.
- No duplicated sentences: a sentence-level scan of every `<Prose>` block found none. There are no empty headings.
- Each equation now follows its colon directly.
- The prose missing-space scan reports no hits.
- ηL is now a continuous slider.

**Practice**
- Recomputed:
  - P3: Hessian diag(2,80). Multipliers are 0.975 and 0 at η=0.0125, and 0.948 and −1.08 at η=0.026. L=f−‖g‖²/4. The start cost is 41.
  - P4: the threshold is 0.4, giving 0.6, 0 and −0.6.
- Rendered-body leak search for P3–P8 found nothing. Strings searched: "0.975", "0.948", "1.08", "λ/c", "(6, 4)", "(5, 5)", "1.875", "(0.5, 0, 1.5)", "2.84" and "20.937".
- The threshold lab's 0.25 grid cannot produce a−λ=0.6, so P4's answer is not reachable as a lab state.
- P7 shares τ=1.5 with a body example, as the author notes. This is a coincidence and does not reveal P7's optimum.

**Residual minor items (not blocking)**
1. In F16 (the certificate lab), the vertex label "(0, 0): 6" overlaps the axis tick "0" by about 10×3 px at all three layouts. F15 at 390 px has a 2×3 px contact between "cost" and "1.5".
2. The ridge lab still widens its axes to include every iterate ("Axes expand together…"). The caption declares this, so the learner is told. A fixed domain with an off-scale marker would match the shared-scale rule more closely.
3. Small SVG labels at 390 px and at 768 px with 200% text: this is the known shared open item.
