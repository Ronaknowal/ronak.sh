# Variational Inference — skill-conformance review

Reviewed: 2026-10-18, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

**Evidence.**
- Production build at http://localhost:4795/learn/topic/variational-inference.
- All 60 figures captured at 1280×900, at 390×844, and at 768×1024 with `html{font-size:200%}`. Rendered text is in `text.txt`, geometry in `capture.json`.
- Strikethrough probe: `del.cjs` and `vi/del.png`.
- Numbers recomputed with `python -B vi/chk.py`.
- All files are in the scratch folder `conformance/batch06/`. Paths below are relative to `src/learn/`. The whole manuscript is the single string at `data/variational-inference-reading-flow-text.js:4`.

## Material findings
1. **[E/A] Six model definitions render as struck-through text with their `~` signs removed.**
   - remark-gfm reads `θ~N(0,1), x_i|θ~N(θ,1)` as `~strikethrough~`. The page shows "θ~~N(0,1), x_i|θ~~N(θ,1)" as crossed-out text, and the plain text reads "θN(0,1), x_i|θN(θ,1)" (`vi/del.png`, just before F39).
   - The six `<del>` runs are:
     - the §7 minibatch model;
     - the §7 hierarchy "μ~N(0,1) … z_i|μ~N(μ,1)";
     - the §8 amortized model "θ~N(0,1) … x|θ~N(θ,1)";
     - the §10 prior "v~Inverse-Gamma(2,2), μ|v~N(0,v)";
     - the §10 posterior "v~IG(α,β), μ|v~N(m,v/κ)";
     - the importance example in §11.
   - So the generative model of four sections is visibly crossed out. A learner reads it as deleted or wrong.
   - Fix: escape the tildes (`\~`) in the manuscript, or remove `remarkGfm`'s strikethrough (`remarkGfm` with `singleTilde:false`). Then rescan rendered `main del`.
2. **[D] Practice answers are printed in the body or reachable in a lab.**
   - **Practice 2 is the F05 fixture verbatim.** The figure uses target (.4,.6,0) and candidates (.5,.5,0), (.4,.5,.1) and (1,0,0), and prints "reverse KL 0.020411 / ∞ / 0.916291". The prose after F05 also states which candidate is infinite.
   - **Practice 4 is answered in the prose and drawing at F24.** The practice uses ρ=.5 and start (0,0). The prose at F24 says "an ordered sweep gives first m₁=1.5 and then m₂=−.75".
   - **Practice 8 is answered after F46.** The prose there says "If observation variance changes to four, prior precision 1 and likelihood precision 1/4 give posterior mean x/5…".
   - **Practice 3 (ρ=−.6) is reachable in CovarianceLab.** Its slider runs from −.95 to .95 in steps of .05 (`components/lesson-labs/VariationalReadingLabs.jsx:24`), and its readout prints the sum and difference variances for p and q.
   - **Practice 7 is partly answered.** The "Batch scaling applies to data only" table gives multiplier 4 for batch size 1.
   - Fix:
     - Change the practice values: target (.3,.7,0) in P2; ρ=.6 with start (1,1) in P4; observation variance 9 in P8; ρ=−.35 in P3, or limit the lab to ρ≥0. Batch size 1 of N=5 in P7.
     - Or remove the worked changed cases from the body. The F24 contrast can use ρ=.7 instead.
3. **[C] The central identity log p(D)=ELBO+KL has no readable picture.**
   - F08 plots three unlabelled "candidate rows" (vertical axis 0–4, no row names) with amber-to-cyan segments. The KL gap carries no label, and the "exact" row collapses to one dot.
   - The reader cannot tell which row is uniform, restricted or exact without the table below.
   - This is the topic's canonical figure (Blei et al. 2017; Bishop Fig. 10.x). See gap 1.
4. **[B] Numbers are glued to the preceding word throughout the learner text (40+ instances).**
   - Examples: "sections1–5", "section11", "Python3.12.14", "Probability of exact point0", "Candidate1", "Radius1 encloses39.35%", "with1440 Simpson", "q mean1 and sd.5", "variance1/3", "indices0,1", "drug1"/"drug2" (12×), "to(.1,.3,.1)" and "correlation to−.6".
   - The missing spaces are in the source (for example `components/lesson-labs/VariationalFoundationDrawings.jsx:55`, `'Probability of exact point0'`, and the route note in `VariationalReadingLesson.jsx:66`).
   - Several read as different quantities: "variance1" looks like a variable name, "mean1" like m₁, and "indices0" like a label.
   - Fix: restore the spaces. This looks like a systematic thin-space loss; grep `[a-z][0-9]` in learner strings.
5. **[B/E] Raw index notation in learner text and control labels.**
   - "q_A" is the F06 slider label, and q_A also appears in prose and F12 labels. Others: "q_i log(q_i/p_i)", "E_{q_−j} log p(D,θ)", "q_j^new∝exp f_j", "x_i|θ", "z_i", "h_hat", "Σ_{i in batch}" and "Prq(θ>0)" in the F25 table header.
   - These are the raw `_`/`^`/`{}` forms the rubric forbids.
   - Fix: render them as subscripts and superscripts (qₐ, q_j → q<sub>j</sub>, ĥ, Pr_q).
6. **[B] One symbol carries two meanings.**
   - ρ is the target correlation in §§3–4. In §7 HierarchyLab it becomes the natural-step weight ("Natural step weight ρ", `VariationalReadingLabs.jsx:74`, and "η_new=(1−ρ)η+ρη̂").
   - In the F25 caption, ε names the θ integration window ("ε∈[−9,9]"), while §6 uses ε as the reparameterization noise.
   - Fix: rename the step weight to γ (or "step size κ_t") and the window to "θ∈[−9,9]".

## Diagram and illustration gaps
1. **Material: evidence decomposition, replacing F08.** Currently: an unlabelled dumbbell plot plus a table.
   - Proposed drawing: three vertical stacked bars of equal total height |log p(D)|=.916 nats on one signed axis, one bar per q (uniform, restricted optimum, exact). Name each bar beneath it.
   - Fill each bar from the axis to the ELBO in amber, labelled "ELBO −.987", "−.942" and "−.916". Draw a cyan hatched cap labelled "KL .070", ".026" and "0".
   - Draw a dashed reference line across all bars, labelled "log p(D)=−.916, fixed".
   - A one-line caption explains that raising the amber part shrinks the cap because the total is fixed.
   - The same bar can sit beside the F06 lab as its live readout.
2. **Material: the family as a set and the KL projection.** F11 (the simplex with the B=C line) is the right object but stops short of the projection.
   - Add a dashed cyan segment from p to q*, labelled "irreducible family KL .026". Put a hollow amber marker at the current q_A=.2 on the line, with a short arrow along the line to q*, labelled "optimization gap 8.4×10⁻⁵". Label p and q* on the drawing, not in the header legend.
   - This is the picture F12's prose ("two gaps") describes. Drawing it here makes the family-versus-optimization error split (outcome 2) visible.
3. **Material: amortized inference (§8, outcome 8).** Currently: F45 draws three posteriors on one axis and text chips "x=−2 → m=x/2". The encoder is never drawn.
   - Proposed drawing, two panels side by side:
     - Left, "per-case VI": three cases, each with its own separate λᵢ box being optimized (three circular arrows).
     - Right, "amortized": one shared box f_φ with weight φ, with arrows from x=−2, 0, 2 into it and out to (m=−1, v=.5), (0, .5), (1, .5).
   - Under each panel, show the per-case density curve, with the same colours as F45.
   - Then add a third state where f_φ is restricted to mean 0. The x=2 output curve shifts to N(0,.5), and a bracket labels the gap "amortization gap KL=1" (F47's number).
4. **Material: the reparameterization (pathwise) mechanism (§6).** Currently: F29/F30/F31 are bar charts of scalars ("ε/s", "ε²−1", "Score m") plus tables. The transform θ=m+sε is never drawn.
   - Proposed drawing: a standard-normal base axis with the draw ε=1.2 marked. A mapping arrow labelled "θ=m+sε" leads to a second axis showing q=N(0,1.2²) with θ marked.
   - Then two small arrows show the effect of nudging m (θ shifts by 1) and nudging log s (θ shifts by sε). Beside them, draw the target log density's slope g(θ) at θ.
   - The score estimator panel holds θ fixed and draws ∇log q at θ instead. Same draw, same colours, so the "θ moves" versus "θ fixed, density reweights" contrast is visible.
5. **Minor: CAVI staircase without the target.** F22 draws the update path on the (m₁,m₂) plane but not the target's tilted contour.
   - Overlay the ρ=.8 target ellipse centred at (1,−1) and draw each step as horizontal or vertical to the conditional-mean line. The reader then sees why the steps shrink by ρ² per sweep and that the path cannot leave the axis-parallel moves.
6. **Minor: the §7 plate (F40).** Observations are unlabelled grey boxes reading "1, 2, 4, 5". Label them y₁=1 … y₄=5, draw the plate rectangle "i=1…4" around the z→y pairs, and show the factorization q(μ)∏qᵢ(zᵢ) beneath it.

## Minor findings
1. **[C] Every figure repeats its data in "complete numerical values" tables.**
   - Most figures carry one to three tables, for example F05 at 3,330 px tall and F27 at 3,460 px. On the phone, 58 of 60 figures contain horizontally scrolling tables (`capture.json`, `phone` inner-scroll list). At 200% text, tables reach 1,848/396 px (F31) and 1,824/396 px (F33).
   - Several tables also clip their last column at desktop (F22 "Optimization gap", F31, F33, F59).
   - Fix: keep one exact-values table per lab and move the rest to a disclosure.
2. **[C] Generic plotting artefacts.**
   - Legends sit in a header row rather than on the marks: F02 "m0, log s0" (meant to read "m=0, log s=0"), F09 points unlabelled, and F26 "row1/row2/row3".
   - F10's second panel plots three zero bars on a "0 to 0.001" axis.
   - Floating-point noise prints in tables: "6.66134e−17" and "3.33067e−17" in F06/F07/F08/F14 for quantities the prose calls zero. Round them to 0.
3. **[C] Colour conventions.**
   - F09 uses rose for "expectation comparison", and F45 uses amber, cyan and rose as identities for three observations. The math vocabulary reserves amber for the selected result and does not list rose for this module.
   - Use pale neutral, cyan dashed and one declared extra hue, and name the mapping in the lead sentence.
4. **[B] Author or process wording.**
   - Near F24: "Draw the operands and both arrows before comparing endpoints." This reads as an instruction to a figure author.
   - F25 readout: "KL uses the separate ε∈[−9,9] integration window with 1440 Simpson subintervals". This is implementation detail in the live sentence; move it to the programme notes.

## Verified clean
- Spot checks recomputed (`vi/chk.py`):
  - restricted optimum a*=.205213;
  - uniform KL .070240;
  - mean-field gap −½log .36=.510826;
  - radius-one mass .393469;
  - Pr(θ>1)=.158655;
  - matched-interval mass .341345;
  - two-mode quadrature KL at m=0, s=3, d=3 is .877245;
  - CAVI first steps 3.4 and .92.
- Mathematics is careful: support conditions for reverse KL, the forward-versus-reverse optimum contrast (.36 versus 1), the sum-versus-difference decision trap, the monotone CAVI proof, the score-versus-pathwise counterexample, minibatch scaling (average 7 versus 6) and the NIG global-optimum argument.
- The four first-pass labs inspected (F06, F15, F22, F25) open with a live result, have no prediction UI, and put their controls under the main drawing. The other four labs (F31, F42, F52, F55) were captured at their default state only.
- No page-level overflow at any of the three layouts, and no console errors.
- Programmes show the mechanism, have recorded outputs and pinned versions. All 12 practices have hints and explained solutions.

## Corrections

Author: 2026-10-20. Lesson files changed: `VariationalReadingLesson.jsx`, `VariationalReadingPrimitives.jsx`, `VariationalFoundationDrawings.jsx`, `VariationalGradientDrawings.jsx`, `VariationalStructuredDrawings.jsx`, `VariationalReadingLabs.jsx`, `variational-reading-flow.css` and `data/variational-inference-reading-flow-text.js` (manuscript, practices, resources). No programme, model file, shared reader component, ledger, registry or vocabulary was edited. Checks (topic folder, local): `check-conformance-numbers.py` recomputes every new or changed number, checks each lab's fixed values and control grids against the practice setups, and scans the manuscript and programme outputs for practice answers (output `check-conformance-numbers.json`, no failures). `check-conformance-corrections.cjs` runs against a fresh production build: geometry at 1280 px, 390 px and 768 px with 200% text, every lab control at both ends and every choice (49 states), a rendered-text scan for `<del>`, raw notation and glued digits, and a leak scan of body, figures and readouts. Final run: page overflow 0 at all three layouts, 0 `<del>` elements, 168 rendered subscripts, no raw notation, no sweep issues, no leaks, no figure issues, smallest SVG label 0.94 of prose (desktop, phone) and 0.74 (768 px at 200%). I looked at the changed figures and labs at all three layouts.

| Finding | Resolution | Check |
| --- | --- | --- |
| M1 strikethrough model definitions | The lesson's Markdown uses `remarkGfm` with `singleTilde: false`, so θ~N(0,1) and every model definition render as written. | `del` = 0 in rendered page |
| M2 practice leaks | P2: fault model (.3,.7,0) with new candidates. P3: correlation −.72 (off the lab's .05 grid). P4: target mean (0,2), ρ=.6, start (1,1). P7: five new readings, batch size 1 of 5. P8: new instrument, prior variance 2 and noise variance 3, plus a KL at x=5. P11 (programme output reproduced its numbers through scale invariance): p=N(1,9). P12 (answered in §11 prose, the lab's skewed preset and the programme output): new target (.5,.3,.2), proposal (.25,.25,.5), replace/repair indicators. Hints and solutions recomputed. The body changed cases (F24, F46) stay. | numbers script; leak scans |
| M3 evidence identity picture | F08 is redrawn as three loss bars −ELBO = −log p(D) + KL: a fixed plain part ending at the dashed −log p(D)=.916 line, a hatched cyan KL cap (.070, .026, 0) and an amber −ELBO tick, each bar named. The same bar is the live readout under the F06 lab. | screenshots |
| M4 glued numbers | Spaces restored in the manuscript, practices, resources, route note, file note, labels and readouts. | rendered glued scan (only SHA256, CS330 remain) |
| M5 raw index notation | Manuscript and practices use `x_{i}` / `^{…}` source rendered as real `<sub>`/`<sup>` by a small remark plugin; ĥ, η̂, E<sub>−j</sub>, q<sub>A</sub> slider label, Pr<sub>q</sub> header, readable estimator row names. | rendered raw-notation scan |
| M6 symbol reuse | Natural-step weight is now γ (lab, prose, schedules Σγ<sub>t</sub>). §6 Price section uses a=log s and target N(c,b²). The ε window is the standardized noise θ=m+sε in both §5 and §6, so its meaning was already consistent; the lab readout no longer mentions it. | prose read |
| Gap 1 evidence decomposition | As M3. | screenshot |
| Gap 2 projection on the simplex | F11 adds the dashed cyan p→q* segment (KL .026), a ring at a=.2 and on-drawing labels p, q*, B=C; the caption gives the optimization gap 8.4×10⁻⁵ (the ring and q* overlap at this scale, so no arrow is drawn). | numbers script; screenshot |
| Gap 3 amortized inference | F45 draws per-case boxes λ<sub>1..3</sub> with their own loops beside one shared box f<sub>φ</sub>, colours carried into the density curves (named in prose). F47 adds the restricted f<sub>φ</sub> (m=0) with per-case gaps 1, 0, 1. | screenshots |
| Gap 4 reparameterization | F29 traces a declared draw ε=1.5 through θ=m+sε onto q=N(0,1.2²) with the target, derivative arrows ∂θ/∂m=1 and ∂θ/∂log s=1.8 and slope g. F31 holds θ fixed and shows q moving (dotted nudged curve) with both score rates 1.25. Prose walks through both. | numbers script; screenshots |
| Gap 5 CAVI target | F22 overlays the dashed target contour and both conditional-mean landing lines. | screenshot |
| Gap 6 plate | F40 labels y₁=1…y₄=5, draws the plate "i = 1…4" and states q(μ)∏q<sub>i</sub>(z<sub>i</sub>). | screenshot |
| m1 tables | Every exact-values table is behind an "Exact values" disclosure, except the selected-draw table in the gradient lab and the precision table in the importance lab. | screenshots |
| m2 artefacts | F02, F09, F26 labels moved onto the marks; F10 panels share one axis; values below 1e−12 print as 0. | screenshots |
| m3 colour | Rose removed: the third palette entry is pale neutral; cyan series are dashed throughout; F45 maps pale/cyan dashed/amber to x=−2, 0, 2 in the prose. | screenshots |
| m4 process wording | F24 instruction replaced by a walk-through of the drawing; F25 readout no longer carries integration details (now in the §5 programme prose). | prose read |

Left open: SVG labels at 768 px with 200% text are 0.74 of prose because the new drawings keep a 260-unit minimum layout width. The older generic plots still repeat legends in a header row; only F02, F09 and F26 were changed. `VariationalInferenceLabs.jsx` and `variational-inference-labs.css` are unused legacy files and were not touched.

## Closure

Reviewer: independent, 2026-10-20.

**Verdict: accepted.** Every material finding and every material diagram gap is closed. Three minor residuals remain (listed under "Open").

**Evidence.**
- Fresh production build at http://localhost:4795.
- All 60 figures re-captured at 1280 px, at 390 px, and at 768 px with 200% text (`conformance/batch06/closure/variational-inference/`).
- Every lab slider driven to both ends (`closure/ext.cjs`, `closure/vx/*`).
- Practice answers recomputed by hand and with Python.

**Material findings.**
- **M1 (strikethrough): closed.** The page has 0 `<del>` elements. θ~N(0,1) and the other model definitions render with their tildes (24 occurrences).
- **M2 (practice leaks): closed.**
  - The new P2, P3, P4, P7, P8, P11 and P12 solutions recompute exactly:
    - P2: .087177, ∞ and .356675.
    - P3: .4816, .56/3.44 and .9632.
    - P4: (−.6, 1.64), gap .18 and total KL .403144.
    - P7: −12, −2, 3, 13, 18, mean 4; the wrong scaling averages −4.
    - P8: N(2x/5, 1.2), predictive variance 4.2, KL .250234.
    - P11: mean −8/9, variance 1/27, and Price −8/9.
    - P12: .04/.1056 and .27/.2736.
  - None of these answers or setups appears in the body text, the figures, the readouts or the programme sources. The only hit, "2736", is inside a SHA-256 hash.
  - Lab reach: ρ=−.72 is off CovarianceLab's .05 grid. P4's target (0,2) with start (1,1) is not a CAVI-lab state. The hierarchy and minibatch labs use different data.
- **M3 (evidence identity) and gap 1: closed.** F08 now draws three loss bars with a fixed −log p(D)=.916 line, hatched KL caps .070/.026/0 and named rows. The same bar is the live readout under F06, and it is correct at q_A=0 and q_A=1.
- **M4 (glued numbers): closed, with one residual.** "Seed51 supplies10,000" remains in the §6 prose. The other hits are in programme output.
- **M5 (raw notation): closed.** Rendered subscripts are used throughout, including q<sub>A</sub>, E<sub>−j</sub> and ĥ.
- **M6 (symbol reuse): closed.** The natural-step weight is now γ.

**Diagram gaps.** Each was checked in a screenshot, with its numbers recomputed.
- **Gap 2: closed.** The simplex now draws the p→q* segment labelled KL .026 and a ring at a=.2.
- **Gap 3: closed.** F45 draws per-case λ boxes beside one shared f<sub>φ</sub>. F47 shows the restricted rule with gaps 1, 0, 1, matching KL=(1)²/(2·.5)=1.
- **Gap 4: closed.** F29 traces ε=1.5 to θ=1.8, with ∂θ/∂log s=1.8, g=−.612 and log s contribution −.102. The score figure holds θ fixed and gives both rates as 1.25.
- **Gap 5: closed.** The CAVI target contour and both landing lines are drawn.
- **Gap 6: closed.** The plate is drawn with y₁…y₄ labelled.
- **Minors m1–m4: closed.** Tables now sit in disclosures, rose is gone, the process wording is gone, and the 1e−17 noise prints as 0.

**Open (minor).**
- **New console error.** It appears at every layout: `<rect> attribute width: A negative value is not valid ("-2.84e-14")`. It comes from the loss-bar KL rect, `VariationalFoundationDrawings.jsx:66`: the rect is drawn when `r.kl>0` but `x(loss)−x(fixed)` rounds to a tiny negative number. Nothing is visible, but guard it with `Math.max(0,…)` or `r.kl>1e-12`.
- **The live loss bar's axis rescales with the state.** It runs 0–1.2 at q_A=0 and 0–2.6 at q_A=1, so the KL cap length is not comparable across a drag. Fix the axis to the slider's full range.
- **The known shared item.** SVG labels are 0.74 of prose at 768 px with 200% text. Older generic plots keep their header-row legends.

### Follow-up corrections (reviewer items, 2026-10-20)

| Item | Resolution | Check |
| --- | --- | --- |
| Negative rect width console error in the F08/F06 loss bar | Bar widths are clamped at 0, and differences below 1e−9 px are drawn as 0. The KL cap is drawn only when KL > 1e−12. | `consoleErrors` = [] at 1280 px, 390 px and 768 px with 200% text, with every lab control swept at every layout (147 states) |
| Live loss-bar axis rescaled with the slider | The F06 bar now keeps one fixed axis, 0–2.6 nats. That covers the largest reachable loss, .916+log 5≈2.526 at q<sub>A</sub>=1, so changes in magnitude stay visible. The −log p(D) label switches side so it stays inside the drawing. | sweep screenshots at both slider ends |
| "Seed51 supplies10,000" glued | Fixed in `gaussian_scale_estimators.py`; "Python3 and" in `finite_vi_importance.py` was fixed too. Both the public programme files and the in-lesson code were changed, and they still match. The frozen `sourceSha256` receipts in the text file still name the earlier docs-folder sources and were left untouched. The check script now also scans comments and docstrings in the rendered code. | `codeGlued` = []; prose glued scan lists only SHA256 and CS330 |

Final run (`check-conformance-corrections.out.txt`, `check-conformance-corrections-report.json`): overflow 0, no figure or sweep issues, no raw notation, no leaks, no console errors. `ledger-row-proposal.json` hashes were refreshed.

### Closure of follow-up (independent, 2026-10-20)

**Accepted.**
- **Console errors: 0.** Every lab slider was driven to both ends at 1280 px, at 390 px, and at 768 px with 200% text (`closure/ext2.cjs`, `closure/v2/`).
- **F06 axis: fixed.** The loss bar keeps its 0–2.6 axis at q_A=0 and at q_A=1. At q_A=1 the KL cap 1.609=log 5 and −ELBO 2.526 fit inside the drawing.
- **Spacing: fixed.** The rendered text now reads "Seed 51 supplies 10,000".
- **Strikethrough: still 0** `<del>` elements.
