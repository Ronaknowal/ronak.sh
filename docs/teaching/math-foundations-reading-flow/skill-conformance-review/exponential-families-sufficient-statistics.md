# Exponential Families & Sufficient Statistics — skill-conformance review

Reviewed: 2026-10-18, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements (narrow: one answer leak and two missing core drawings; the rest is minor)

**Evidence.**
- Production build at http://localhost:4795/learn/topic/exponential-families-sufficient-statistics.
- All 60 figures captured at 1280×900, at 390×844, and at 768×1024 with `html{font-size:200%}`. Contact sheets are `sd-01…08.png`. Phone and zoomed views are in `mix.png` and `z1.png`.
- Rendered text is in `text.txt`, geometry in `capture.json`.
- No `<del>` elements. No console errors. No page-level overflow at any layout.
- All files are in the scratch folder `conformance/batch06/exponential-families-sufficient-statistics/`. Source: `src/learn/data/exponential-reading-flow-text.js` plus `components/lesson-labs/Exponential*.jsx`.

## Material findings
1. **[D] Practice 3 can be answered in the F32 lab.**
   - Practice 3 asks the learner to fit the h=1 triangle family to counts (1,8,1) and (4,2,4).
   - The F32 lab ("Mean triangle, finite count fit", `ExponentialReadingLabs.jsx:44`) has free count inputs for x=−1, 0 and 1 and a "Fit counts" button. It prints η₁, η₂, the model mean (E[x], E[x²]) and every model probability.
   - Typing either count vector reproduces the full answer.
   - Practice 11 is also partly answered in the body. The merged ten-pair summary (n=10, m=1.58, M₂=13.616) and the μ=1.5 versus μ=0 log-likelihood advantage 6.225 are printed in §8. Only the partition is new work.
   - Fix:
     - Either change P3 to a family the lab cannot fit, for example baseline h=(1,2,1) or a four-outcome support, or keep the lab to presets plus a boundary toggle.
     - Ask P11 for a different fixed comparison (μ=1 versus μ=2 at v=1.5) so the merged result is not already printed.
2. **[C] The core sufficiency picture is the records → statistic many-to-one map, and it is drawn only as tall lists.**
   - F01 is the 16 records stacked in one column (1,794 px). F02 restacks them by S (2,051 px). F03 lists the S=2 fibre again with six identical 1/6 bars. F60 repeats the fibre once more.
   - No figure draws the map itself. Nothing shows the 16 records arranged by fibre, the arrows into the value of S, and the fact that conditioning inside a fibre removes p.
   - Outcome 1 ("conditional datasets and factorization") is taught in prose and in these lists. The reader scrolls three screens to see five groups.
   - See gap 1.

## Diagram and illustration gaps
1. **Material: the fibre map.** Replace F01/F02 with one compact drawing.
   - Draw five columns of bit-chip records, one per S=0…4, holding 1, 4, 6, 4 and 1 records. Under them, draw an S axis with arrows from each column to its value, and label each column "C(4,s) records".
   - Beside the S=2 column, add two small bar stacks for p=1/5 and p=4/5, each showing six equal 1/6 conditional masses. Label them "same conditional law, p cancels".
   - The stacks replace F03's six full-width bar pairs. At 390 px the five columns can wrap 3+2.
2. **Material: feature-aware sufficient statistics (§9, outcome 5).**
   - Currently: F49 shows per-row gradient bars and F50 shows Hessian-entry bars and tables. The design matrix and response alignment are never drawn.
   - Proposed drawing:
     - the 3×2 feature grid X (rows (1,−1), (1,0), (1,1), columns "intercept" and "feature");
     - the response column y beside it;
     - the product Xᵀy drawn as each y cell flowing into the two output cells, giving the two sufficient sums;
     - a contrast panel where y is permuted across rows. The total Σy is unchanged but Xᵀy changes, which is exactly why the grand count is insufficient once features are known.
   - Place it before F49.
3. **Minor: completeness (F10).** Five circles with arrows that end at nothing, and labels such as "1 × g(0) × t^0". Draw the arrows into a single polynomial bar (stacked terms Σ g(s)C(4,s)tˢ) at a chosen t, and render tˢ as a superscript.
4. **Minor: Bregman or KL gap (F35).** The curve A and its tangent at η=.7 are drawn, but the gap at ζ=−.4 is not marked. Add a vertical bracket at ζ between the tangent and A, labelled "D(p_η‖p_ζ)=.2897", so the caption's number is visible in the drawing.

## Minor findings
1. **[B] Author or design rationale reaches the learner.**
   - Near F26: "The current drawing, short readout and controls come before the full intermediate ledger so the concept can be operated immediately."
   - Near F41: "the plot does not independently rescale each block in a way that could conceal their distance".
   - These describe the figure's construction contract, not the mathematics. Delete them, or restate them as what to observe.
2. **[E] Raw notation and grammar in drawings.**
   - F10 labels "t^0…t^4". F02/F10 say "S=0: 1 records" and "S=4: 1 records".
   - Prose: "eta1"/"eta2" (5×) and "log2·"/"log3·" run-ons in code-adjacent text.
   - F32's η text inputs show 16-digit floats (0.2027325540540822).
3. **[C] Duplicated figures.**
   - F55 (lab) and F56 (static) render the same Beta(2,3) and log-odds pair and the same table.
   - F53 and F59 are the same exposure drawing.
   - F60 repeats the F03 fibre.
   - Keep one of each and refer back to it.
4. **[C] Labs with too many controls.**
   - F32 has three count inputs, two η inputs, Fit, Remove middle, Empty sample and Reset (8 controls).
   - F14 has two model buttons, a p slider, eight "k:l" preset buttons whose meaning is not labelled on the control, plus Move and Reset.
   - The skill asks for one to three controls. Drop the η inputs from F32 (the readout already shows η), and give F14's presets a visible label ("A:B success split").
5. **[C] Generic bar charts carry values as legend text.**
   - Many figures (F09, F11, F17, F21, F23–F25, F28–F29, F33) are the shared horizontal-bar component with a "Common quantitative axis" sentence and a full duplicate table.
   - F21 draws 13 Poisson bars as a 3,127 px column. A compact vertical-bar pmf with k on the x-axis is the standard picture and fits one screen.

## Verified clean
- The opening question (six of eight successes) returns in §3 and §6. The route note gives a first pass. The section index matches the 12 sections.
- Arithmetic spot-checked from the page:
  - fibre sizes 1,4,6,4,1 and 96/625;
  - Var(X₁)=.16=.04+.12 at p=.2;
  - the η=.7 normalizer Z=4.510338 with masses .110099/.443426/.446475;
  - mean .336376 and variance .443426;
  - Welford 1,2 → 3 gives M₂=2;
  - the block merge correction 3.5²·3·2/5=14.7, total 17.2;
  - sleep differences S=15.8, M₂=13.616;
  - the Beta(2,3) mode in η at log(2/3).
- Strong geometry is present: the moment triangle (F27/F31/F32) with interior, edge and empty cases; the curved submodel (F34); paired p and η densities with a matched interval and Jacobian rectangles (F55/F56); and the support-moving Uniform likelihood (F57).
- The fixtures exhibit their contrasts: F14's grouped model changes the likelihood ratio, and F41's shift to −3.5 drives the correction to 0.
- No green or olive decoration. Amber is the selection or current state, and cyan is the comparison. Lab controls sit under their drawings.
- All 12 transfer tasks have hints and solutions. The prompts change both the numbers and the context, apart from the P3/P11 cases above.

## Corrections

Applied: 2026-10-20 by the topic author (not an independent review). Files changed: `src/learn/data/exponential-reading-flow-text.js` and, in `src/learn/components/lesson-labs/`, `ExponentialReadingLesson.jsx`, `ExponentialReadingPrimitives.jsx`, `ExponentialReadingLabs.jsx`, `ExponentialFoundationDrawings.jsx`, `ExponentialFamilyDrawings.jsx`, `ExponentialInferenceDrawings.jsx`, `ExponentialGaussianDrawings.jsx` and `ExponentialStructuredDrawings.jsx`. No shared reader component, ledger, registry or manifest was edited. Stable figure IDs, URLs and section anchors are kept; the F01 and F03 markers were removed because the new fibre map replaces them.

Check scripts are in the local topic folder `docs/teaching/math-foundations-reading-flow/exponential-families-sufficient-statistics/`:
- `check-conformance-corrections.py` recomputes every added or changed number (fibre sizes, 16/625 and 1/6 at both p, first-bit fractions, the completeness weights, the KL gap .2897, Xᵀy, group rates, the edge mean, all of practices 3 and 11). It scans the body, every drawing and lab source and every programme's code and output for the practice 3 and 11 answers and setup phrases, checks practice 3 against the count lab's reachable states, and scans learner prose for raw `^`/`_`, TeX, glued `log`, and process words. Result: 0 failures.
- `check-conformance-corrections-browser.cjs` runs at 1280 px, 390 px and 768 px with 200% text: overflow, console errors, `<del>` elements, raw notation, SVG text and marks outside their drawing, overlapping SVG labels, drawing-to-control distance, every lab slider at both ends and every lab choice button. Final run saved as `conformance-corrections-browser-report.json`: overflow 0, console errors 0, `<del>` 0, label/mark problems 0 at all three layouts, sweep problems 0 of 44. Raw-notation hits are only the twelve programme file names (`conditional_fibres.py` and so on); brace hits are set and exp{…} grouping notation, not TeX.
- `write-ledger-row-proposal-conformance.mjs` writes `ledger-row-proposal.json`.

The build went to a private `dist-fix-expfam`, served on 127.0.0.1:5882 (::1 was not serving). The server was stopped, the port confirmed free and the directory deleted. Screenshots looked at: E02, E04, E06, E07, E10, E14 (choices), E21, E32 (choices), E35, E47 at desktop, phone and/or tablet200; a first pass at tablet200 showed E02, E06, E10, E35 and E47 overflowing their drawing and they were recomposed (two-per-row fibre columns, a stacked Xᵀy panel, numbered circles, a short bracket label) before the final run.

### Material findings
1. **[D] Practice 3 answerable in the F32 lab; practice 11 partly printed. Resolved.**
   - F32 now offers only four count presets — (2,5,3) interior, (2,0,3) edge, (0,8,0) vertex, (0,0,0) empty — plus Reset. The free count and η inputs are gone.
   - Practice 3 is a new context and support: defective parts per inspected pair, x∈{0,1,2}, h=1, T=(x,x²), lines with counts (3,14,3) and (6,8,6). Answers η₂=log(3/14)≈−1.540445, η₁=2log(14/3)≈3.080890, E[X²]=1.3, and η₂=log(3/4)≈−.287682, η₁=2log(4/3)≈.575364, E[X²]=1.6; the solution ties the nonzero η₁ to the affine recoding y=x−1 (η₁+2η₂=0).
   - Practice 11 now uses the Drug 1 column, split after subject 5, comparing μ=1 with μ=0 at v=3: blocks (5,−.48,3.388) and (5,1.98,10.288), correction 15.129, merge (10,.75,28.805), ℓ(1)≈−19.587447, advantage 5/6. The old split after subject 4 was also printed by `paired_gaussian_summaries.py` (every split's block summaries), which the new task avoids.
   - Check: leak and lab-reach sections of the `.py` script.
2. **[C] Sufficiency drawn only as tall lists. Resolved by gap 1.**

### Diagram gaps
1. **Fibre map (material). Drawn as F02.** Five columns of four-square bit chips (filled = 1) holding 1, 4, 6, 4, 1 records, arrows into an S axis, "C(4,s)=n" under each column, the S=2 column in amber, and beside it two six-segment stacks for p=1/5 and p=4/5, each segment 1/6, labelled "conditional on S=2: same law for both p, p cancels". Columns wrap to 3+2 at phone width and 2+2+1 at 768 px with 200% text; the stacks move below. F01 and F03 are removed; the §1 prose was rewritten to walk through the map. F06 reuses the same map with the first bit marked and "k/n=s/4" under each column (replacing a 16-record list). F04 is now a compact fan: recorded 1001 → S=2 → six records, 1/6 each. F60 no longer repeats the fibre and refers back to the map.
2. **Feature-aware sufficient statistic (material). Drawn as F47, before F48/F49.** Cell grids y × X = yᵢxᵢ with Σ into the two Xᵀy cells, rows with yᵢ=1 outlined, zero products dimmed, Σy shown. A second panel with the permuted responses (1,1,0) (cyan dashed) keeps Σy=2 and gives Xᵀy=(2,−1) instead of (2,1). At narrow widths Xᵀy moves under the products with a downward Σ arrow.
3. **Completeness (minor). Redrawn F10.** Five g(s) circles feed one stacked polynomial bar with t⁰…t⁴ segments at t=1 (weights 1,4,6,4,1/16) and a second bar at t=1/4 (256,256,96,16,1/625). The prose was reordered so the equation precedes the drawing.
4. **KL gap (minor). Done in F35.** An amber bracket at ζ=−.4 between the tangent and A, labelled "D=.2897"; the caption gives D(pη∥pζ)=0.289672 and the prose names the bracket.

### Minor findings
1. **[B] Author language. Resolved.** The F26 sentence about the ledger order was deleted ("The table under the controls retains…"); the F41 sentence now says both blocks share one data axis. "Fixtures" became "small declared datasets" / "count and exposure example".
2. **[E] Raw notation. Resolved.** "t^s" and "1 records" are gone with the redrawn F02/F10. `λ^(a−1)`, `p^(a−1)(1−p)^(b−1)` and `p(η)^α(1−p(η))^β` became superscripts or an exp{α log p+β log(1−p)} line with its justification. `log` is spaced from its argument (log 2, log 3, log λ). The F32 16-digit inputs no longer exist. The `eta1`/`eta2` instances are code identifiers in `triangle_mle.py`, left as code. Single-tilde strikethrough is disabled for this lesson's Markdown (`remarkGfm` with `singleTilde:false`); the browser run confirms 0 `<del>` elements and the two `~` URLs render as links.
3. **[C] Duplicated figures. Resolved.** F56 keeps only the Jacobian rectangles and the mode table (the duplicate Beta pair is gone). F59 now draws the same windows labelled by device group with group totals and rates instead of repeating F53. F60 no longer repeats the fibre.
4. **[C] Too many lab controls. Resolved.** F32: one four-way count choice plus Reset (was 8 controls). F14: the eight unlabelled bit toggles and Move button became one labelled "Current record" choice (reference, one moved A→B, two moved, one removed), with the model choice, probability slider(s) and Reset. In F07, F26, F41 and F55 the controls now sit directly under the drawing (desktop gaps 14–88 px).
5. **[C] Generic bar charts. Resolved.** `EBars` is now one compact SVG: short categories (counts, outcomes, rows) draw as vertical bars with values on each bar; long names as labelled horizontal bars with values at the right. The "Common quantitative axis" sentence and the duplicate full table are removed; the SVG title carries every value. F21 is now a 13-bar vertical pmf on one screen.

## Closure

Reviewer: independent, 2026-10-20.

**Verdict: accepted.** Both material findings and both material diagram gaps are closed, all minors are closed, and no regressions were found.

**Evidence.**
- Fresh production build at http://localhost:4795.
- All 58 figures re-captured at 1280 px, at 390 px, and at 768 px with 200% text (`conformance/batch06/closure/exponential-families-sufficient-statistics/`).
- Every slider driven to both ends (`closure/ext.cjs`, `closure/ex/*`).
- Results: 0 console errors, 0 `<del>` elements, page overflow 0.

**Material findings.**
- **M1 (P3 and P11 leaks): closed.**
  - P3 recomputes exactly.
    - For (3,14,3): η₂=log(3/14)=−1.540445, η₁=3.080890, E[X²]=1.3.
    - For (6,8,6): η₂=log(3/4)=−.287682, η₁=.575364, E[X²]=1.6.
  - P11, on Drug 1 split after subject 5, recomputes exactly.
    - Blocks (5,−.48,3.388) and (5,1.98,10.288), correction 15.129.
    - Merged (10,.75,28.805), ℓ(1)=−19.5874, advantage 5/6.
  - None of these values or setups appears in the body text or in any programme source or output.
  - The F32 lab (now F30 in page order) offers only the presets (2,5,3), (2,0,3), (0,8,0) and empty, so P3 cannot be reached there.
- **M2 and gap 1 (fibre map): closed.** F02 now draws five columns with arrows into an S axis and C(4,s) under each. The S=2 column is amber, with paired 1/6 stacks for p=1/5 and p=4/5. The columns wrap at phone width and at 768 px with 200% text. The filled-means-one legend matches the 0000 and 1111 columns. F04 and F06 reuse the map.

**Diagram gaps.**
- **Gap 2: closed.** F47 draws y × X = yᵢxᵢ → Xᵀy, giving (2,1) and (2,−1) for the permuted panel. Both recompute. It stacks correctly at 768 px with 200% text.
- **Gap 3: closed.** F10 draws completeness weights 1/4/6/4/1 out of 16 and 256/256/96/16/1 out of 625. Both check.
- **Gap 4: closed.** F35 shows the bracket D=.2897.

**Minors.** All closed: process sentences, raw t^s and "1 records", duplicate figures, control counts (F14 is now one labelled record choice and F32 has four presets), and the compact vertical-bar pmf in F21. The value labels in the F07 lab stay inside the drawing at p=.95.

**Open (known shared item only).** Small SVG labels at 768 px with 200% text. The bit-chip digits render at 8.3 px at desktop. They are single glyphs and legible.
