# Convex Duality & Lagrangian Methods (KKT Conditions) — skill-conformance review

Reviewed: 2026-10-18, source as of commit 189457cd plus working tree (lesson files unmodified in the working tree). Reviewer: independent.
Verdict: material improvements

Scope read: `src/learn/data/topics/convex-duality-lagrangian-methods-kkt-conditions.jsx`, `src/learn/components/lesson-labs/DualityReadingLesson.jsx` (all 854 lines), `DualityReadingDrawings.jsx` and the drawing/lab owners it maps (`DualityFoundationsDrawings.jsx`, `DualityGeometryDrawings.jsx`, `DualityApplicationsDrawings.jsx`, `DualityLiveInvestigations.jsx`, read selectively for the findings below), the inventory blueprint (`node scripts/build-curriculum-inventory.mjs --topic …`), and the topic record's latest review (`runtime-independent-normal-review-r6.md`, `reading-flow-revision.md`). Rendered at http://localhost:4795 at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}`. All 95 desktop tiles were viewed as contact sheets, plus element captures of D07, D34, D38 (768/200%) and D23, D35, D43, D52 (390). Evidence: scratchpad `conformance/batch03/cd/` (tiles, `report.json`, `sheets/`, `el-*.png`, scripts `cd-capture.cjs`, `cd-clip.cjs`, `cd-el.cjs`).

## Material findings

1. [D] Practice, `DualityReadingLesson.jsx:658-760`: several exercises repeat worked examples whose answers are already printed in the body, so they test recall rather than transfer.
   - "A new normal vector" (l.660) asks for exactly the problem solved in section 1 (l.48): target (2,1), a=(1,2), b=2 gives (8/5,1/5) and cost 4/5. The worked solution repeats those numbers.
   - "Repair an invalid certificate" (l.682) uses the candidate (4,4), λ=2 and q=2 → −1 case that section 2 already diagnoses (l.136, l.148) and that the D12 "Infeasible point" preset shows.
   - "Price a change" (l.744): section 6 already prints δ=+.5 → 1.125 versus 1 (l.440) and the ×10 scaling to .2 (l.458).
   - "Audit one distributed price step" (l.764): section 7 already prints price 2 → (2,3.5), excess .5, next price 2.5 (l.496) and the α=3 cycle 0→6→0 (l.500). The D43 lab shows the repair and bounds at that step.
   - "Activity, qualification and finite change" (l.724) reuses both body examples (l.272, l.364). Only δ=.2 is new.

   Fix: change the numbers and the context. For example: target (1,3) with normal (2,1) and budget 1; candidate (1,5) with λ=−1 at budget 4; sensitivity at base budget 3 with δ=±.4 and the constraint scaled by 4; weights (1,3) with targets (2,5) at b=4 and price 3; and min (x−1)² s.t. x≥1 versus min x s.t. x⁴≤0. Recompute each worked solution.
2. [C] D52 GramConstruction (`DualityApplicationsDrawings.jsx:104-111`): cyan (#97bfca, `C.objective`) shades positive Gram entries, while cyan circles mark the negative class on the row and column labels of the same table. The table caption says "cyan positive, rose negative". The figure description claims "Magnitude shading is distinct from the class colours", but it uses the same hue. A reader tracing class identity through K and YKY reads every cyan cell as "negative-class". Fix: use a declared neutral-to-lavender sequential scale, or a grey/rose diverging scale, for sign and magnitude, and keep cyan and amber only on the class labels.
3. [C] D38 RescaledUnits (`DualityGeometryDrawings.jsx:98-99`; desktop tile desk-063): each panel is a track with an amber filled segment and an amber square thumb at the midpoint. It looks exactly like a slider but is static, which breaks the rule against static marks that masquerade as sliders. It also does not draw the idea it introduces: the multiplier shrinks by ten while the constraint expression grows by ten, so the product is unchanged. Fix: redraw as two aligned bar pairs on one cost axis. Original: residual bar 0.5 resource units × price 2 = contribution bar 1 cost unit. Scaled: residual bar 5 scaled units × price 0.2 = the same contribution bar 1. Optionally add the gradient pair 2·(1,1) and 0.2·(10,10) as equal arrows. Use no track or thumb.
4. [B] Every drawing's figcaption (`Figure` in `DualityDrawingPrimitives.jsx:19-24`) is a full explanatory sentence, and the next paragraph then restates it. One instance is near-verbatim. The D53 caption reads "Hold the old separator fixed and move the zero-coefficient negative point from (−2,0) to (−.5,0). Its required margin drops from 2 to .5…" and the prose (l.652) then reads "Hold the old separator fixed and move the outer negative point from (−2,0) to (−.5,0). Its signed margin becomes .5…" Further pairs:
   - D46 corner costs 20, 14 and 18 (caption, then l.564)
   - D21 three cases (caption, then l.270)
   - D33 (2,3)→(2.05,3.05) (caption, then l.422)
   - D41 "projection sends price 0 to 2" (caption, then l.496)

   This doubles reading load and is skill failure mode 11 (the same thing said twice). Fix: keep the figcaption as a terse label of state (values only) and leave the interpretation to the walk-through. Delete the D53 caption sentence outright.

## Diagram and illustration gaps

1. Price coordination as a system (section 7, l.476-510): the decomposition is the section's core idea: one coordinator broadcasts λ, each task solves locally and replies with its request, and the coordinator updates λ from the excess. Currently it appears only as allocation bars (D39, D41), response curves (D40) and readouts ("Messages 3 + 4 = 7"). The composition is never drawn, so failure mode 3 applies at this structural transition.

   Proposed drawing, placed before D41:
   - A coordinator node "price λ_k" (lavender diamond) at the top, with two task nodes below: Task 1 (cyan circle, (a₁−3)², a₁≥0) and Task 2 (amber square, 2(a₂−4)², a₂≥0).
   - Solid downward arrows labelled "λ₀=0" to each task, and dashed upward arrows labelled "a₁=3" and "a₂=4".
   - A summing junction "3+4−5 = +2" feeding the update box "max(0, 0+1·2) = 2".
   - A second frame with the same layout showing λ₁=2 → replies 2 and 3.5 → excess +.5 → λ₂=2.5.
   - Keep the bars as the quantitative companion.
2. Saddle relation (D32, l.398-402), minor: it is drawn as two separate 1-D slices. The field's canonical picture is the saddle surface L(z,λ) over (decision displacement r, price λ). Proposed drawing: a small contour or heat-map panel with r on the horizontal axis and λ≥0 on the vertical. Mark the saddle at (0,2) with a pale ring, and overlay the two existing slices as a horizontal and a vertical line through it so the slices are visibly cuts of one function.

## Minor findings

1. [C] Colour vocabulary.
   - The lesson uses amber as an identity hue for many different things: the candidate, task 2, demand row 2 (D46/D48) and the positive SVM class.
   - Lavender is used for price/dual.
   - `visual-vocabulary.md` reserves amber for the selected object/result and does not list a lavender role for this topic. The mappings are stated locally (l.20, l.78, l.504, l.614), but the module vocabulary should record them.
   - Fix: add a Duality line to `visual-vocabulary.md`, or move the second identity to a non-reserved hue.
2. [C] D35 SensitivityLab (`DualityLiveInvestigations.jsx:144`; el-D35-390-1.png):
   - The remainder panel auto-rescales ("0 to 0.1625; auto-scaled"), which hides magnitude change under edits.
   - The embedded "small change δ" panel stays at ±0.1 marks with a ±0.25 domain while the control is at δ=0.5, so it does not reflect the current control.
   - Two inputs plus five buttons sit between the plane figure and the value plots, rather than under the plot they change.
   - Fix: fix the remainder range (for example 0–1.2 for |δ|≤1.5); drop or link the static small-change panel; move the controls under the value plot and keep at most two presets.
3. [C] D43 ResourcePriceLab (el-D43-390-1.png): it has 2 inputs and 6 buttons (Back, Step, After 12 updates, Rate 3 cycle, Spare capacity, Reset). On a phone the trajectory plot sits below a block of readouts, and Capacity, task requests and repaired requests are listed twice. Fix: put Step/Back/Reset directly under the price-trajectory plot, keep budget and rate as the only inputs, and remove the duplicated readouts.
4. [E] Overlapping tick labels at the axis corners, at all three layouts (`cd-clip.cjs` output): D33 "1.96" and "2.96"; D34 "−0.15" and "−1.0e-3"; D29 "−0.1" and "−1.2"; D51 "−0.25" and "−0.75"; duplicated "−0.5" or "−0.25" stacked in D15, D22, D46–D49. At 768/200% the D07 labels "f" and "L" collide into one glyph (el-D07-768-2.png). Fix: offset the x-ticks below the origin, suppress a duplicate corner tick, and separate the f/L labels vertically.
5. [E] At 768/200%, 22 of 24 display equations need horizontal scrolling inside their scroll regions; at 390, 4 do. This is acceptable because the regions are keyboard-scrollable, but splitting the long `aligned` lines (for example l.92, l.128, l.366) would remove most of the scrolling. At 390 the dashed relaxed boundary in D35's plane extends a few pixels past the viewport.
6. [B] Author or process language in learner text:
   - Sources and further learning say "The reading used these selected chapter sections, not the complete book", "The targeted duality and sensitivity slides were reviewed, not the complete deck" and "Selected companion transcript passages were reviewed; this is not a claim of watching the full recording" (l.838-852).
   - "These plotted prices differ deliberately from the program's 1, 10, 100 illustration" (l.370) is author-facing.
   - Fix: rewrite as learner guidance, such as which sections to read, or delete.
7. [B] The KKT table caption repeats the section heading "4. Close the gap with KKT" (l.260), and the line before it, "Four checks on the same point and multipliers" (l.258), is a stray caption rendered as a body paragraph. Fix: make that line the table caption.
8. [C] D01 and D02 at desktop width are about 600 px tall but have small marks and 10 px axis labels; the coordinate-error legs carry no on-figure "−1" or "−2" labels, which appear only in the readout. Fix: cap the width at about 480 px and label the legs and squared costs on the drawing.

## Verified clean

- **A, coverage and correctness.** All eight blueprint outcomes are taught:
  - domains and signs: §3
  - dual as global infimum and finite domain: §2–3, D14
  - weak duality and the candidate gap: §2, D09–D12
  - KKT, with sufficiency versus necessity: §4–5
  - active zero and nonunique multipliers, unattained dual: D21, D22, D29
  - sensitivity signs, units, scaling and kinks: §6
  - separable dual ascent with feasibility repair: §7
  - solver/LP/SVM certificates in original coordinates: §8

  The blueprint misconceptions each have a home. No false statement was found. The Slater statement is properly qualified ("finite optimal value … strong duality and attained dual; primal attainment separate"). Convex KKT sufficiency is stated for affine equalities with a retained-domain caveat.
- **A, numbers.** Recomputed with `python -B`: p(b) values 2, 1.805, 2.205, 1.445, 1.125, 3.125 and 0.125; the projection (8/5,1/5) with cost 4/5 and λ=4/5; dual ascent 0, 2, 2.5, 2.625; the α=3 and α=4 cycles; optimum (5/3,10/3) with cost 8/3; the Gram matrix K; the LP corners 20/14/18, the dual vertex (2,1) with bound 14, and b₁=4.2 → (3.3,0.9), 14.4. Checked by hand: the gap split 2.5+1, the conjugate value −6.5 → q=1.5, contacts (1,.5) and (−2,8) with intercept 0, the D29 contacts and intercepts, and the SVM dual value .5 with slacks 1,0,0,1.
- **B, reading order.** Explanation follows picture → walk-through → equation → code throughout. Bridges open every section, symbols are introduced before use, and deeper branches are marked as "Deeper:".
- **C, drawings.** The basic object is drawn first and as real geometry: half-plane, contours, projection foot, normal versus tangent (D01–D05). Canonical pictures are present:
  - dual parabola (D10)
  - concave lower envelope of affine lines (D16)
  - normal cone (D17)
  - G versus epigraph A with a supporting line (D26–D28)
  - nonattainment (D29)
  - positive gap (D31)
  - LP primal and dual polygons (D46, D47)
  - SVM margin band and support-vector sum (D50, D51)

  There is no card chrome, there are no prediction features, labs open with a live result, and there is no green or olive.
- **D, code.** Programs use RemoteCodeBlock with Copy/Download from `/learn-assets/duality-kkt/`, and both scratch and library routes (NumPy/Fraction alongside CVXPY/SciPy HiGHS) are explained line by line. The later exercises (budget-6 residual picture, LP cost 4x+4y, the x−y=2 equality) are genuine transfer, with hints and solutions in disclosures.
- **E, rendering.**
  - No page-level horizontal overflow at 1280, 390 or 768/200% (scrollWidth equals clientWidth).
  - No page errors or KaTeX errors.
  - SVG text that falls outside its SVG box consists of axis-title labels deliberately drawn below the plot and visible on screen; nothing is clipped.

## Corrections

Applied: 2026-10-19 by the topic author (not an independent review). Files changed: `src/learn/components/lesson-labs/DualityReadingLesson.jsx`, `DualityReadingDrawings.jsx`, `DualityDrawingPrimitives.jsx`, `DualityFoundationsDrawings.jsx`, `DualityGeometryDrawings.jsx`, `DualityApplicationsDrawings.jsx`, `DualityLiveInvestigations.jsx` and `duality-reading.css`. Models, programmes and their outputs are unchanged. No shared reader component, ledger, registry, manifest or visual vocabulary was edited. Stable IDs, URLs and section anchors are unchanged; one new drawing ID, D54, was added.

Check scripts are in the local topic folder `docs/teaching/math-foundations-reading-flow/convex-duality-lagrangian-methods-kkt-conditions/`:
- `check-conformance-corrections.py` (run with `python -B` from the repository root). It recomputes every new practice number, the D54 messages, the D32 map formula and level set, the D38 products and the D35 remainder bound. It scans the lesson body before the practice, the learner-visible strings of every drawing and lab file, and all 12 programme outputs for each practice's answers and setup phrases. It asserts the fixed objects of the labs (target (3,4) and normal (1,1) in D06, D12 and D35; D12 at budget 5; weights (1,2) and targets (3,4) in D43; D23 limited to x≥0) so no control setting reaches a practice setup. It also scans prose for process language, raw `_`/`^` and missing spaces. Result: all checks passed.
- `check-conformance-corrections-browser.cjs` (Playwright, Edge). It runs at 1280 px, 390 px and 768 px with 200% root text. It checks page overflow, console errors, raw notation in rendered prose, captions, readouts, tables and SVG text, SVG text outside its drawing, overlapping SVG text and marks outside the drawing. It measures the gap from each lab's last drawing to its controls and sweeps every lab number input to both ends at all three layouts. It also steps D43 through all 12 updates at budget 0 and step size 4. It confirms that the new text and D54 render, which guards against a stale build.
  - Final run, saved as `conformance-corrections-browser-report.json`: overflow 0, errors 0, figure problems 0 at every layout, and sweep problems 0 of 93.
  - Lab drawing-to-controls gap: 19 px at desktop and phone, 38 px at 768/200%. D35 was 86/211/422 px before.
  - Remaining raw-notation hits are only the API identifiers `limit.dual_value`, `A_ub`, `b_ub` in D45/D48 readouts and the set braces in yᵢ∈{−1,+1}.
- `write-ledger-row-proposal-conformance.mjs` writes `ledger-row-proposal.json`.

The build went to a private `dist-fix-duality` and was served on port 5871. The server was then stopped, the port confirmed free and the directory deleted. I looked at element screenshots of D01, D07, D22, D32, D35, D38, D43 (including the 12-step extreme), D52 and D54 at the layouts noted below.

### Material findings
1. **Practice leaks. Resolved: new numbers and new contexts, with recomputed hints and solutions.**
   - "A new normal vector" is now a calibration offset near (1,3) under 2u+w≤1. The answer is (−3/5,11/5), cost 16/5 and λ=8/5. Loosening the limit to 6 gives a zero multiplier.
   - "Repair an invalid certificate" now uses target (5,2) with budget 4, and the report claims candidate (2,3), λ=−1 and "within 13.5". The positive-gap fix is (4,0) with λ=3 (gap .5 = .5 + 0), and the zero-gap fix is (3.5,.5) with p*=4.5.
     - The reviewer's suggested budget-4 variant with target (3,4) was rejected: its optimum (1.5,2.5) and cost 4.5 can be reached in the D06 budget lab.
   - "Activity, qualification and finite change" is now min (x−1)² with the upper limit x≤1, tightened to x≤.7 (cost .09), versus min x s.t. x⁴≤0, where q(λ)=−3/(4∛(4λ)).
   - "Price a change" is now a blend near (4,1) under x+2y≤3: p=1.8, λ=1.2. A change of ±.5 gives estimates 1.2/2.4 and exact costs 1.25/2.45. Scaling the rule by 4 gives a price of .3 and a supporting change of ∓.6.
     - The suggested base-3 variant was rejected because base 3 with δ=.4 is reachable in the D35 lab.
   - "Audit one distributed price step" is now two delivery zones sharing 4 vans, with penalties (v₁−2)² and 3(v₂−5)² at price 3. Requests are (.5,4.5), q=6, the repair costs 9 and the next price is 4. The optimum at price 6 is (0,4) with cost 7, and the sufficient step range is 0<α<3.
   - Check: the `.py` leak scan and reachability assertions.
2. **D52 class hue reused for sign. Resolved.** Gram cells now use a neutral shading that grows with |entry|, a dashed inner outline marks negative entries, and the values are printed with a true minus sign. Cyan circles and amber squares remain only on the row and column labels. The table caption reads "shade = size, dashed = negative", and the figure description was corrected. Screenshots looked at: D52 desktop and 768/200%.
3. **D38 static slider look. Resolved: redrawn.**
   - Two panels. The left panel shows residual bars in each constraint's own units: g 0.5 resource units and 10g 5 scaled units, dashed as residuals.
   - The right panel shows equal lavender contribution bars on one cost axis, labelled 2 × 0.5 = 1 and 0.2 × 5 = 1, with a dashed reference at 1.
   - The gradient pair 2·(1,1)=0.2·(10,10) is in the readout. There is no track or thumb.
   - Screenshots looked at: desktop and 768/200%. Axis titles were shortened after the first 768/200% run showed them extending past the drawing.
4. **Captions restating the walk-through. Resolved.** `Figure` now takes a separate `caption`. The long `description` remains the figure's accessible name and text equivalent, and the visible figcaption is a terse state label (for example "Demands x+y≥4 and x+3y≥6" for D46, or "b = 5, δ = 0.5" for D35). The D53 caption was removed outright, and the D21, D33, D41 and D46 captions no longer repeat the following prose.

### Diagram gaps
1. **Price coordination as a system. Drawn as D54** (`CoordinationLoop`), placed before D41 after a one-sentence lead.
   - Two frames, side by side at desktop and stacked when narrow. Each shows a lavender coordinator diamond, solid λ arrows down to task 1 (cyan circle, (a₁−3)²) and task 2 (amber square, 2(a₂−4)²), and dashed reply arrows a₁, a₂ into a Σ junction with −5.
   - A dotted excess arrow leads into an update box ("excess 3 + 4 − 5 = +2, max(0, 0 + 1·2) = λ₁ = 2"), and an arrow returns the price to the coordinator. The second frame shows 2 → replies 2 and 3.5 → +0.5 → 2.5.
   - D41's bars stay as the quantitative companion. The walk-through now precedes the update equation, and α is introduced in the sentence before the figure.
   - Screenshots looked at: desktop and 768/200%.
2. **Saddle surface (minor). Added to D32.**
   - A level-curve map of L(r,λ)=2+r²+√2·r(λ−2) over r ∈ [−2,2] along the normal and λ ∈ [0,5]. Levels below 2 are dashed and levels above are solid. The L=2 level is the crossing line pair.
   - The cyan λ=2 decision slice and the dashed lavender r=0 price slice cross at the pale saddle ring (0,2). The existing two slice graphs follow.
   - The walk-through gives the formula and names the cuts. Screenshots looked at: desktop and 768/200%.

### Minor findings
1. **Colour vocabulary. Not editable here (shared file).** Proposed line for `visual-vocabulary.md`: "Convex Duality uses lavender (`#b8a6da`, diamond) for prices, multipliers and dual-bound quantities. In the decomposition and SVM sections, cyan circles and amber squares are identity hues for task 1/task 2 and the negative/positive class; selection is a white outline and the proved optimum a pale ring." The lesson already states these mappings locally.
2. **D35 SensitivityLab. Resolved.**
   - The remainder plot has a fixed 0 to 2.1 range. The check proves the remainder is at most 2 for every base in [0,10] and every |δ|≤2.
   - The static small-change panel is dropped from this lab (D34 keeps it).
   - The controls now sit directly under the value plot, with two presets kept. The duplicate remainder readout was removed.
   - The dashed relaxed boundary is now drawn across the plot's own domain. No mark falls outside the drawing in the sweep.
3. **D43 ResourcePriceLab. Resolved.**
   - Order: bars, trajectory, then a controls row with budget, step size, Back, Step and Reset. The "After 12 updates", "Rate 3 cycle" and "Spare capacity" buttons are removed.
   - Capacity, requests and repairs are listed once, because the bars' own readout is suppressed in the lab.
4. **Corner ticks and D07 labels. Resolved in `Plot`.**
   - The first x-tick now starts at the axis and the last ends at the plot edge, so neither collides with a y-tick. The tick and axis-title rows were moved so both sit inside the SVG.
   - The "0" x-tick needs 2.5 rem of clearance.
   - D07 labels "f = 5" above its mark and "L = 4" below.
   - The browser check reports no overlapping SVG text at any layout. Screenshots looked at: D07 and D22 at phone and 768/200%.
5. **Equation scrolling at 768/200%. Not changed.** The long displays are already split one relation per line. The remaining scroll at 768/200% comes from the shared 280 px sidebar, which leaves a column of about 411 px. That shared presentation finding is already recorded for the coordinator. No equation causes page overflow.
6. **Process language. Resolved.** The source annotations now give reading guidance: which sections or stretches to read and when. The scikit-learn note states that the example uses CVXPY instead. The l.370 sentence about plotted prices differing "deliberately" from the programme was deleted.
7. **KKT table caption. Resolved.** "Four checks on the same point and multipliers" is now the table caption, and the stray paragraph is gone.
8. **D01/D02 size and leg labels. Resolved.** Both drawings are capped at 30 rem (480 px at desktop). The D01 legs carry "(−1)²=1" and "(−2)²=4" on the drawing.

### Also fixed
- Raw `N_X` and `sup_z` in prose now render as real subscripts. `A_ub=-A` and `b_ub=-b` in the SciPy paragraph are now code.

### Left open
- D54 is drawn in fixed drawing units. At 768/200% its text is about 17 px in the 411 px shared column, legible but smaller than the 28 px body text.
- `DualityKktLabs.jsx` is not imported by the lesson. It was left untouched and excluded from the leak scan.

## Closure

Reviewer: independent (batch03 reviewer), 2026-10-19. Checked against the working-tree source and the fresh production build at http://localhost:4795. Evidence is in scratchpad `conformance/batch03/closure/`:
- `cd/{desk,phone,tab200}-D*.png`: element shots of D01, D07, D22, D32, D33, D34, D35, D38, D41, D43, D46, D52, D53 and D54 at 1280, 390 and 768 with 200% text.
- `cd/text-open.txt`: rendered text with every disclosure open.
- `cd/report.json`, `d54.cjs` and `fs.cjs`.

Verdict: **not accepted.** One practice answer can still be reached in a lab. Every other finding is closed.

### Still open (material, D)

"Move the budget and rebuild the residual picture" (practice task 7, budget 6, target (3,4)) is answerable from the labs and body:
- The D06 budget slider covers [−2,10] with the same target (3,4). At b=6 its caption and facts give z*=(2.5,3.5) and cost 0.5. That is the task's certified optimum and value.
- The D35 base-budget control at b=6 shows the price 1, which is the certifying multiplier the task asks for.
- The body also prints the λ=1 Lagrangian centre (2.5,3.5) (rendered lines 519–524). That is for budget 5, but it is the same minimizer the task's solution names.

The author's reachability assertions fixed D06 and D12 at budget 5 but did not account for D06's continuous budget range. Fix: give this task a different target or weighting that no lab uses, for example target (1,5), or cost (x−3)²+2(y−4)². Then recompute the frontier, the allowance value, the price and the program edits, and rerun the leak scan with a reachability test for D06 and D35 over their full ranges.

### Verified closed

1. **Practice leaks (the five tasks originally listed).** I recomputed each independently:
   - New normal vector: (−3/5,11/5), cost 16/5, λ=8/5, q=16/5.
   - Invalid certificate: candidate (2,3) infeasible (cost 10), q(−1)=−3.5, (4,0) with λ=3 gives gap .5, zero gap at (3.5,.5) with p*=4.5.
   - Activity: λ*=0, tightened cost .09, q(λ)=−3/(4∛(4λ)).
   - Price a change: p=1.8, λ=1.2; ±.5 gives estimates 1.2/2.4 against exact 1.25/2.45; scaled price .3.
   - Fleet: requests (.5,4.5), q(3)=6, repair 9, next price 4, optimum price 6 at (0,4) with cost 7; slopes −2/3 and −1/6, so 0<α<3.

   None of their answers or setups appears in the body before practice (needle search over `cd/body.txt`). The labs cannot reach them:
   - D06, D12 and D35 use target (3,4) with normal (1,1).
   - D43 uses weights (1,2), targets (3,4) and budget 0–8.
   - The LP lab varies demand only.
   - The scalar KKT lab is fixed at x≥0.
2. **D52.** The magnitude shading is neutral, a dashed outline marks negative entries, and the class hues appear only on the labels. The caption reads "shade = size, dashed = negative".
3. **D38.** It is redrawn as residual bars in their own units plus equal price×residual bars on one cost axis, 2×0.5 = 0.2×5 = 1, with the gradient pair in the readout. There is no track or thumb.
4. **Captions.** They are terse state labels. The duplicate D53 sentence is gone: "Hold the old separator fixed" now appears once, in the prose.

Diagram gaps:
1. D54 draws the coordinator/task/Σ/update loop for two rounds. The values recompute: a₁=3−λ/2 and a₂=4−λ/4 give 3,4 → λ₁=2 and 2,3.5 → λ₂=2.5. It is legible at all three layouts. Minor: the "λ₀ = 0" label sits beside the update box's upward arrow, which actually carries λ₁. Moving it beside the diamond would read better.
2. The D32 saddle map has its level curves, the λ=2 and r=0 slices and the saddle ring.

Minor findings:
- **Colour vocabulary:** the proposed line is in `visual-vocabulary.md`, which shows as modified in the working tree.
- **D35:** the remainder range is fixed at 0–2.1, the controls sit under the value plot, and no mark falls outside its drawing.
- **D43:** budget, step size, Back, Step and Reset now sit under the trajectory.
- **Corner ticks and D07:** "f = 5" and "L = 4" no longer collide at 768/200%.
- **Equations at 768/200%:** still scroll; this is the shared site-shell item.
- **Process language:** the sources text and the l.370 sentence are gone.
- **KKT table:** it now carries the caption "Four checks on the same point and multipliers".
- **D01:** the drawing is capped and the leg labels are present.

Regressions: none. The page has no overflow and no errors at any layout. The only SVG text outside its box is the D54 "coordinator" label, 1 px over at 768/200%, which is invisible.

### Closure follow-up (2026-10-19): practice task 7
- **Finding (reviewer closure):** "Move the budget and rebuild the residual picture" used target (3,4) at budget 6, so lab D06 at b=6 showed its answer (z*=(2.5,3.5), cost .5) and D35 at base 6 showed its price 1. **Resolved.**
  - **New setup:** a drone waypoint (5,4) with fuel rule x+y≤8 and a weighted cost v=(x−5)²+2(y−4)², so no lab can reach the setup. Every lab that draws the budget problem (D06, D12, D28, D35) uses equal weights, target (3,4) and that fixed residual plane.
  - **Recomputed hint and solution:**
    - The contrast split is v=2(u−1)²/3+3d², with d=(e₁−2e₂)/3.
    - The exact-residual frontier is 2(u−1)²/3, attained at e₁=2e₂, and the relaxed value is 2max(0,1−u)²/3.
    - The dual is q(λ)=λ−3λ²/8, maximized at λ=4/3 with bound 2/3. The certificate point is (13/3,11/3), with cost 2/3 and contact pair (0,2/3). At u=2 the frontier is 2/3 and the relaxed value is 0.
    - The programme-change instructions were updated to match.
  - **Leak scan:** a first choice of target (4,4) collided with the rejected point v=(4,4) in section 1 and with 10/3 in D40. The scan caught both, and the target was moved to (5,4).
  - **Remaining coincidences:** the bare scalars 2/3 and 4/3 can still show in D06 and D35 at non-round budgets, on a different, unweighted problem. Those readouts never show the weighted point, the frontier or the dual.
- **Check:** `check-conformance-corrections.py` gains an exercise-7 block and still reports all checks passed. The block recomputes the frontier by exact search at five residuals, the contrast identity, the dual formula and maximum, and the certificate. It also adds the task-7 answer tokens to the leak scan and asserts that the old budget-6 setup is gone.
- **Browser re-run** (`dist-fix-duality`, port 5871): overflow 0, errors 0, figure problems 0 at all three layouts, and sweep problems 0 of 93. `conformance-corrections-browser-report.json` was refreshed. I looked at a screenshot of the task with its hint and solution open: the new text renders and the KaTeX display has no error. The server was then stopped, the port confirmed free and the directory deleted.
- `ledger-row-proposal.json` was regenerated with fresh hashes.

### Closure, round 2 (2026-10-19)

Checked against the current build. Evidence: scratchpad `closure/cd2/` (rendered text) and `closure/d43.cjs` with its shot `d43-b6.png`. Verdict: **still not accepted.**

The rewritten task 7 is correct:
- The drone waypoint is (5,4) with the rule x+y≤8 and cost (x−5)²+2(y−4)².
- The excess is 1. The cheapest split is e₁ = −2/3, e₂ = −1/3, which gives the point (13/3,11/3), the bound 2/3 and λ = 4/3.

D06 and D35 cannot reach it, because both use the unweighted target (3,4).

However, the D43 resource lab now gives two of the three answers. Its tasks are (a₁−3)² and 2(a₂−4)², which carry the same 1:2 weights. Its budget input accepts any value in [0,8] (`step=any`). At budget 6 the excess is 1, the same as in task 7. I drove it there: after 12 steps it shows current price 1.333333 and dual lower / repaired upper 0.666667 / 0.666667. Those are the task's λ = 4/3 and bound 2/3; only the point is shifted, to (7/3,11/3).

Fix: change the task's weight to anything other than 1:2. For example, with v=(x−5)²+3(y−4)²:
- The split is e₁ = 3s/4, e₂ = s/4, and the solution is (17/4,15/4), λ = 3/2, cost 3/4.
- The D06/D35 relation cost = λ²/2 cannot produce (λ, cost) = (3/2, 3/4).
- D43's 1:2 weights give cost = 3λ²/8, which is about 0.84 at λ = 3/2, so it cannot produce the pair either.

Then rerun the reachability check across D06, D35 and D43 over their full ranges.

### Closure follow-up, round 2 (2026-10-19): practice task 7 weights
- **Finding (reviewer round 2):** the 1:2 weighting matched D43's task weights. At budget 6, D43 showed price 1.333333 and bound 0.666667, which are two of the three answers. **Resolved:** the weights are now 1:3, so the cost is v=(x−5)²+3(y−4)², still with x+y≤8.
  - **Recomputed hint and solution:**
    - The split is v=3(u−1)²/4+4d², with d=(e₁−3e₂)/4.
    - The frontier is 3(u−1)²/4, attained at e₁=3e₂, and the relaxed value is 3max(0,1−u)²/4.
    - The dual is q(λ)=λ−λ²/3, maximized at λ=3/2 with bound 3/4.
    - The certificate point is (17/4,15/4), which sums to 8 and costs 9/16+3/16=3/4. The contact pair is (0,3/4); at u=2 the frontier is 3/4 and the relaxed value is 0.
- **Check:** `check-conformance-corrections.py` now tests task 7 against every lab: D06, D12, D28, D35 and D43. Result: all checks passed.
  - **Certificate point:** it cannot appear in any lab at any setting. D06/D12/D35 points (3−s,4−s) always differ by 1 between coordinates, and D43's task-1 request and repair never exceed 3.
  - **Price and bound in matching roles:** no state shows the price 3/2 beside the bound or optimal cost 3/4 at that price. The search covers every budget and price input on a 0.01 grid, D43's step size on a 0.05 grid, and all 13 D43 frames: 0 hits.
  - **Contrived D43 setting:** with two continuous inputs, D43 can still show price 1.5 beside bound .75 at budget 95/16 = 5.9375 and step size 24/17 ≈ 1.411765 after one update. That setting is off every natural grid. The script reproduces it and records it as a limitation.
  - **Cross-role coincidences** are counted but not failed. For example, D35 at base 5.5 and change .25 shows price 1.5 beside a supporting estimate .75 for a different problem.
  - **Leak scan:** it uses the task-7 answer phrases (λ=3/2, bound 3/4, (0,3/4), 17/4, 15/4). The bare scalars 3/2 and 3/4 also appear in the body with unrelated meanings: the price-1 intercept 3/2 and the Lipschitz constant 3/4.
- **Browser re-run** (one build, `dist-fix-duality`, port 5871): overflow 0, errors 0, figure problems 0 at all three layouts, and sweep problems 0 of 93. I looked at a screenshot of the task with its hint and solution open, and the KaTeX display has no error. The server was then stopped, the port confirmed free and the directory deleted. `conformance-corrections-browser-report.json` and `ledger-row-proposal.json` were refreshed.

### Closure, round 3 (2026-10-20)

Verdict: **accepted.** Evidence: `closure/r3.cjs`, which reads the rendered task 7 text, and an independent dual-ascent recomputation.

The rendered task 7 uses v=(x−5)²+3(y−4)² under the rule x+y≤8. I checked the solution's algebra:
- The decomposition v = 3(u−1)²/4 + 4d² holds, with d = (e₁−3e₂)/4.
- The dual function is q(λ) = λ−λ²/3, maximised at λ = 3/2 with q = 3/4.
- The point (17/4,15/4) costs 9/16 + 3/16 = 3/4.

D06 and D35 use the unweighted target, so they cannot produce the pair (3/2, 3/4).

D43 uses weights 1:2. When it converges at any budget, the pair it shows satisfies cost = 3λ²/8, which is about 0.84 at λ = 3/2, so no converged state gives the answer.

The recorded exception is real. At budget 5.9375 and step 24/17, update 1 shows price 1.5 and dual lower bound 0.75. By update 2 the run moves away (1.411765, 0.752595), and it converges to 1.416667 / 0.752604. I do not count this as reachable. It needs two exact non-default values chosen backwards from the answer, it lasts one transient update, and nothing in the lab points a learner to it. The rubric's concern is an answer a learner can read by exploring.
