# Constrained & Multi-Objective Optimization — skill-conformance review

Reviewed: 2026-10-18, source as of commit 189457cd plus working tree (clean). Reviewer: independent.
Verdict: material improvements

Evidence: rendered page `http://localhost:4795/learn/topic/constrained-multi-objective-optimization` captured per figure (66 drawings C01–C64, with C01 and C20 each placed twice: 57 SVG figures plus 9 HTML-drawn figures captured separately) at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}`; screenshots and geometry reports in the reviewer scratch folder `conformance/batch04/co/{desk,phone,zoom}`; every desktop figure inspected on contact sheets, labs and flagged figures inspected at phone and zoom. Source read: `ConstrainedReadingLesson.jsx` opening through §3 and the practice section in full, other sections sampled. Numbers recomputed by hand/Python: joint projection t=1.8→(1,0), squared distances 1.36 and .26; projected-gradient steps (.65,.35) then (.725,.275), f=.95625; penalty at μ=2: x*=5/3, 8/9+4/9=4/3, violation 2/(1+μ); barrier τ=1: d=√2−1=.414214; simplex projection τ=.75→(1.25,0,.25,0) and weighted projection λ=8/7→(6/7,0,3/7,3/14); ADMM first iteration x¹=(1.25,0), z¹=(1.125,−.125), u¹=(.125,.125), ‖s‖=.883883, tolerances .00139142/.000318198, exact cost .68; weighted scores E+.2L (13.6, 14, 11.6, 21, 17.4); C-vs-S/M price thresholds 1/7 and 1; seconds rescale (12.0016, 8.0036, 7.014 → L); smooth-max gaps log 2 and .2 log 2; practice 1–3 solutions (1.25, 4.5; μ≥29, ρ≥3, d=1 cost 8; x¹=(1,0), ‖s‖=√.5, second step (1.25,0)/(1.125,−.125)). All agree with the page.

## Material findings
1. [D] C12 projection lab vs practice task 1; C35 ADMM lab vs practice task 3 — both labs take free numeric target coordinates, budget B (and ρ for ADMM) with Step/Back. Typing v=(0.5,3), B=2 into C12 displays both one-pass orders, their violations, the joint projection (0,2) and its squared distance; typing c=(1.5,−0.5), B=1, ρ=1 into C35 and stepping once displays x¹, z¹, u¹ and both residual norms. The rubric forbids reachable practice answers. Fix: either restrict the labs to the controls their question needs (finding 2) so the practice inputs are not enterable, or change the practice fixtures to cases outside the lab model (e.g. three coordinates / a box constraint for task 1; a weighted objective ½‖W(x−c)‖² for task 3).
2. [C] C35 ADMM lab (5,034 px tall at desktop; 8 controls) — five numeric inputs (target x, target y, B, ρ, iteration k) plus Back/Step/Reset, then a residual-test table, a feasibility/repair table and a 41-row, horizontally scrolling iteration history inside the figure. The lab's stated question is "trace one split and inspect both residuals"; the skill asks for 1–3 controls directly under the visual and no tables that repeat the drawing. Fix: keep Step/Back/Reset plus one ρ control; keep the two residual readouts as a live sentence; show the current iteration row only (or the last three) and move the full history into the `admm` programme output. Same pattern, smaller, in C12 (3 numeric inputs + order select + Back/Step/Reset, 7 controls) — the target could be a draggable point instead of two text boxes.
3. [C] C22, C23, C24 and the C27 penalty lab — the caption keys "Slate: original f … Cyan: their sum", but the painted slate and cyan curves are near-identical pale blue-grey (inspected at 760 px width: indistinguishable where they coincide left of x=1 and only separable by position to the right). These figures carry the section's central contrast (original objective vs modified objective; where the modified minimiser moves). Failure mode 6 ("uniform role palette makes the entities being contrasted look identical"). Fix: label each curve at its right endpoint ("f", "penalty", "f + penalty"), draw f in pale neutral (#ded5bf) and the sum in cyan solid with a heavier stroke, keep the added term violet dashed.

## Diagram and illustration gaps
None material — the foundational objects are drawn before labs: the decision catalogue and latency filter (C01–C02), infeasible and unattained cases (C04–C05), quadrant C, line D and their segment (C06), each sequential projection order and the true joint projection with its distance circle (C07–C10), the projection inequality (C16), the normal-cone/tangent picture at the constrained optimum (C14–C15), simplex/weighted projections with sorted thresholds (C19–C20), penalty/hinge/barrier curves and penalty conditioning (C21–C26), the two ADMM copies and each subproblem as geometry (C28–C31, C33), objective-space scatter with dominance rectangle and frontier (C37–C39), weighted contours and required-price intervals (C42–C43), unit conversion (C44), the decision-to-objective map with an unsupported chord midpoint (C47–C49), the common-descent min-norm construction (C51–C54), the real Auto MPG frontier (C59–C62), tail and subgroup metrics (C63–C64). Minor additions:
1. ADMM first step (C32) is a column of sentences joined by ↓ arrows (failure mode 15). The geometric panels C29–C31/C33 already show the operations, so this is not a missing picture, but C32 would be clearer as one plane with x-copy (cyan) and z-copy (violet) points, the averaging arrow, clamp arrow, line-projection arrow and the u arrow drawn in sequence and numbered 1–4.
2. C06 — the quadrant C and line D are identified only through the caption ("The cyan quadrant is C; the violet dashed line is D"); the quadrant renders as a barely tinted dark grey, not visibly cyan. Put the letters C and D (and "C∩D") on the drawing.

## Minor findings
1. [E] Float artefact `7.000000000000001` shown as Large's error % in the C40 catalogue lab table, the C44 unit-conversion table and the C45 lexicographic table, at all layouts. Format to the same precision as the other rows (7).
2. [B] An empty H2 "Start with an allowed decision" renders directly above "1. Name the decision and its requirements" with no body (`ConstrainedReadingLesson.jsx:8`); its text already appears in the shared opening. Remove the heading or move the opening paragraph back under it.
3. [B] `NeuralTable` caption for the five-model catalogue is the section title "1. Name the decision and its requirements" (`ConstrainedReadingLesson.jsx` §1); give it a descriptive caption ("Five hypothetical deployment choices").
4. [E] Label collisions at 768 px / 200%: "a"/"b" markers in C08, axis tick "4.5" over "x=2" in C47–C49, "−1.54" over "d=−v" in C52–C54; at 390 px the Auto MPG labels "381"/"391" crowd and clip in C61 (and C60). Records 384/386 share coordinates (acknowledged in the caption) — fan their leaders apart.
5. [E] Raw `model_year=82` in learner prose (§9 data filtering sentence); write "model year 82".
6. [C] C47–C49 call f₂ "violet" and f₁ "cyan" in axis titles, but the plotted decision-to-objective curve is a single pale line (correct, since it is one curve in objective space); remove the colour words from the axis titles to avoid implying coloured marks.
7. [C] C36 (ADMM convergence hypotheses) is sentences joined by arrows; acceptable as a statement of theorem hypotheses but should not be presented as a figure — make it ordinary prose or a short list.
8. [C] C13 lower panel "Second vector component" is mostly empty axis with the vectors flattened onto the baseline at desktop; tighten its vertical range.

## Verified clean
- Coverage: all eight blueprint outcomes are taught with worked values, and each listed misconception is addressed (separate projections ≠ intersection projection C07–C10; finite squared penalty inexact C22/C26; barrier optimum interior C24; ADMM copies not yet a feasible decision and both residuals required C34–C35/practice 3; Pareto needs a preference C40; unsupported Pareto points C49; units change weights C44; mean vs tail C63).
- Correctness: every recomputed value listed above matches; projection existence/uniqueness stated with nonempty-closed-convex conditions and counterexamples for each missing condition; compactness stated for attainment.
- Explanation: opening is the shared Learning Compass with full section index and first-pass route; question → drawing → walkthrough → equation → code order holds in §1–3; bridges at each section ("Next we can use the joint projection to make an optimization update…").
- Colour/shape identity for the catalogue is stated once and kept across C01–C45 (S cyan circle, C amber triangle, M violet square, L rose diamond, G slate cross; selection is an outline).
- Figures: no card chrome (border 0, transparent background) at all layouts; document horizontal overflow 0 at all three layouts.
- Code: complete programmes with recorded outputs beside each mechanism; SciPy SLSQP route stated with versions; practice includes implementation and debugging extensions with worked repairs.

## Corrections

Author corrections, 2026-10-19 (topic author, not independent). Checks: `docs/teaching/math-foundations-reading-flow/constrained-multi-objective-optimization/check-conformance-corrections.py` (numbers, leak scan, reachable lab states, source fixes) and `check-conformance-corrections-browser.cjs` (rendered page at 1280 px, 390 px and 768 px with 200% text) in the same local topic folder; ledger proposal written by `write-ledger-row-proposal-conformance.mjs` there.

Material findings
1. Practice leaks — both tasks replaced with new objects and numbers, and both labs narrowed. Task 1 is now "Project onto a capped shared budget": two servers, caps 0≤xᵢ≤1, sum 1.5, v=(2.4, 0.1); box-first gives (1.2, 0.3) (breaks the cap), sum-first gives (1, 0) (sum 1), joint (1, 0.5) with squared distance 2.12; the extension is a capped-budget function checked on v=(−1, 0.4) → (0.5, 1), 2.61. Task 3 is now "Split a weighted allocation": ½[3(x₁−0.6)²+(x₂+0.8)²], weighted x update derived by the learner; x¹=(0.575, 0), z¹=(0.7875, 0.2125) (feasible but not optimal), u¹=r¹=(−0.2125, −0.2125), ‖r‖≈0.300520, s¹=(−0.2875, 0.2875), ‖s‖≈0.406586, optimum (0.9, 0.1) cost 0.54; the debugging extension keeps the old-x dependency bug with its new disagreement (0.075, −0.5). C12 now has a fixed budget B=1 and no cap; C35 has fixed c=(2, −.6), B=1 and an unweighted objective. Check: the Python script recomputes every stated value, scans the body, all drawing/lab sources and every programme output for 47 answer/setup phrases, enumerates all 6,561 C12 targets on its 0.05 grid in both orders and all 8,000 C35 states (ρ 0.1–10 by 0.1 × 80 iterations) at display precision: no hit.
2. Lab controls — C35 now has one ρ input plus Back/Step/Reset, starts at iteration 1, puts the three planes in one responsive panel row, and replaces the tables with live sentences (current x, z, u; each residual against its tolerance; first passing iteration; diagnostic repair). The iteration history moved into `admm.py`, whose recorded output now lists iterations 1–14 (regenerated with Python 3.12.8; NumPy 2.4.4 locally, deterministic arithmetic). C12's two target boxes and budget box became a draggable target (pointer or arrow keys, snapped to 0.05 within [−1, 3]², fixed axes); order select and Back/Step/Reset remain, controls directly under the drawing. Lesson text for both labs rewritten (numbers 14 / >80 / 20 iterations recomputed).
3. Penalty curves (C22–C24, C27) — f is now pale neutral `#ded5bf`, the added term violet dashed, the sum heavy cyan; each curve is named on the drawing ("f", "penalty"/"barrier", "f + penalty"/"f + barrier") by a placement routine that avoids the x* label and the other names; the key sentence was rewritten. Browser sweep of every mode at both strength ends: no overlaps at any layout.

Diagram gaps
1. C32 redrawn as a drawing: an overview plane (c, z⁰−u⁰, averaging arrows, C and D, dashed zoom box) and an enlarged plane with the clamp, projection and u¹ arrows labelled 2–4; numbered step list below. Panels stack at narrow widths.
2. C06 now carries C, D and C∩D on the drawing; the quadrant fill is stronger (opacity .2) in every allocation plane.

Minor findings
1. Error percentages formatted with `number()` in C40, C44, C45 (no 7.000000000000001; browser float scan empty).
2. Empty H2 removed (its slug was not linked anywhere).
3. Catalogue table caption "Five hypothetical deployment choices"; the §9 table, which had the same defect, is "The six nondominated records at 4 cylinders and 30 mpg".
4. Labels: C08 a/b moved left in the reverse order; C47–C49 "x=2" moved above-left and "chosen" placed by a routine that tries eight sides and keeps the first clear of the fixed labels and inside the plot (C48 swept over α=0…1 in steps of .05); C52–C54 "d=−v" placed by side; zero tick suppressed when it would collide with an end tick; Auto MPG leaders re-fanned, 384/386 split up and down. Browser text-overlap check clean at all layouts after the sweep.
5. "model year 82".
6. Colour words removed from C47–C49 axis titles and the C47 table.
7. C36 removed from the figure flow; the following paragraph already states the hypotheses in prose.
8. C13 lower panel range tightened to [−.45, .3].
Also fixed: missing spaces ("is(", "minimum−.5", "nondominated:377", "§4.7 and§11.2", "44 mpg,52 hp"), "r0/s0" → r⁰/s⁰, ε<sub>pri</sub>/ε<sub>dual</sub> subscripts in C34.

Browser results (final build, port 5874): fresh text present, overflow 0, no console errors, no raw `_ ^ { }`/TeX in learner text, captions, readouts or SVG labels (filenames only inside code), no missing spaces, no figure problems, 0 sweep problems of 140 at each layout. Server stopped, port 5874 confirmed free, build directory deleted. Changed figures and lab extremes were looked at as screenshots at all three layouts.

Open: C27's colour key paragraph sits between the drawing and its controls (pre-existing layout, shared with C22–C24 through one component); not changed.

## Closure (2026-10-19, independent reviewer)

Checked against the fresh production build on port 4795. All 57 SVG figures captured at 1280 px, 390 px and 768 px with 200% text (scratch `conformance/batch04/co2/`). Lab extremes were exercised with a script (`coext.cjs`): the C12 target driven by arrow keys to both corners, and C35 run at ρ=0.1 and ρ=10. Verdict: **accepted**, with minor notes.

- **Material 1 (practice leaks): closed.**
  - Task 1, recomputed: box-first gives (1.2, .3), sum-first gives (1, 0), the joint projection is (1, .5) with squared distance 2.12, and the extension case (−1, .4) gives (.5, 1) with 2.61.
  - Task 3, recomputed: x¹=(.575, 0), z¹=(.7875, .2125), u¹=(−.2125, −.2125), ‖r‖=.300520, s¹=(−.2875, .2875), ‖s‖=.406586, optimum (.9, .1) with cost .54, and the old-x bug disagreement (.075, −.5).
  - C12 now has a fixed budget B=1 and no cap; its target is clamped to [−1, 3]², as the corner screenshots show. C35 has a fixed c and an unweighted objective. Neither lab can represent the new tasks.
- **Material 2 (lab controls): closed.**
  - C35 now has one ρ input plus Back/Step/Reset and live sentences in place of tables; it is 1,115 px tall at desktop instead of 5,034. I recomputed iteration 1 at ρ=0.1, (1.86364, 0)/(1.43182, −.431818), and at ρ=10, (.636364, .4)/(.618182, .381818), plus the repair cost 1.43669. The ρ=1 readout "both tests pass at 14" matches the earlier history.
  - C12 has a draggable or keyboard-driven target and the order select, with its controls under the drawing.
- **Material 3 (penalty curves): closed.** f is pale neutral, the added term violet dashed and the sum heavy cyan. Each is named on the drawing in C22–C24 and C27, readable at all layouts.
- **Gaps 1–2: closed.** C32 is now a two-plane drawing with numbered steps 1–4. C06 carries the C, D and C∩D labels.
- **Minors 1–8: closed.**
  - No float artefacts remain (the C40 table shows 7).
  - The empty H2 is gone and the catalogue table caption is fixed.
  - Labels have moved in C08 and C47–C49; "d=−v" is placed per side; Auto MPG leaders are re-fanned.
  - "model year 82" is fixed, colour words are removed from the C47–C49 axis titles, C36 is out of the figure flow and C13's range is tightened.
- **Regressions:** none. Document overflow 0, and no SVG text outside or overlapping its drawing at any layout. The only raw-notation hits are programme filenames.

Minor notes:
1. [C] In C35, the r/s/u panel's axis is sized for the whole run, so at ρ=0.1 the iteration-1 vectors (length about 0.6) sit near the origin on a ±11.6 axis and are hard to see. Size the axis to the current iteration, or add a magnified inset.
2. [E] At 768 px with 200% text, C61's "381" label sits on a marker in the crowded cluster (shared narrow-column effect).
3. Open item already noted in the Corrections: C27's colour-key paragraph sits between the drawing and its controls.
