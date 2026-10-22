# Concentration Inequalities (Hoeffding, Bernstein, Chernoff) — skill-conformance review

Reviewed: 2026-10-18, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

Evidence: production build at http://localhost:4795/learn/topic/concentration-inequalities-hoeffding-bernstein-chernoff. I captured all 47 `<figure>` elements (36 static figures and 11 labs) at 1280×900, at 390×844, and at 768×1024 with `html{font-size:200%}`. I swept every lab slider to both ends and pressed every option button. Captures are in scratch `conformance/batch05/concentration-inequalities-hoeffding-bernstein-chernoff/` (`capture.json`, `labs.json`, `desk-F*.png`, `desk-L*-r*-{min,max}.png`, `phone-F*.png`, `tab200-F*.png`), with contact sheets `ci-desk-01…08.png` and `ci-sweep-01.png`. I recomputed the numbers with `python -B` (inline checks; values below).

## Material findings

1. [D] The answers to six of the twelve exercises (`concentration-inequalities-hoeffding-bernstein-chernoff.jsx:306–317`) are printed in the body or reachable in a lab.
   - **Exercise 3** (`:308`): its second half ("fixed coefficients 1, −2 and 1/2" on widths 2, 1, 3) is exactly F18 WeightedRangeFigure and the sentence at `:132`: "Widths 2, 1, 3 and coefficients 1, −2, .5 produce widths 2, 2, 1.5 and squared-width sum 10.25".
   - **Exercise 6** (`:311`, ten of twenty records, five marked) is SamplingLawLab (F34) in its default state. That lab prints all three mean variances: 0.01875, 0.1875 and 0.00986842.
   - **Exercise 1** (`:306`, n=400) can be read from BudgetLab (n 10–1000): radius .0679.
   - **Exercise 4** (`:309`, n=200, σ²=.04) can be read from VarianceRadiusLab (n 20–1000, σ² 0–.25 in steps of .01): root radius.
   - **Exercise 10** (`:315`, 45 Iris records, ≥20 setosa) can be read from IrisSamplingLab (n 1–150, k 0–n+1): subset and replacement tails.
   - **Exercise 11** (`:316`, ρ=100 at 100 and 1000) can be read from MixtureMonitoringLab (ρ 1–100, horizon 10–1000). `desk-L11-r1-max.png` shows "mixture radius 0.05035355" at 1000.

   Fix:
   - Exercise 3: different widths and coefficients, for example widths 1, 3, 2 with coefficients −1, 1/3, 2.
   - Exercise 6: thirty records, eight marked, draw twelve.
   - Exercises 1, 4, 10 and 11: choose inputs outside the lab ranges or off their step grid (for example n=1500, σ²=.035 with n=240, 60 Iris draws, ρ=150). Alternatively, cap the lab ranges so the exercise inputs cannot be reached.
2. [E] Most drawings render at an unreadable size. Most of the 36 static figures are two-up "scene" panels whose SVG text is about 7–8 px at desktop in a monospace face. This affects the core mechanism figures: F03 (Markov cover), F04, F05, F07 (independent versus copied joint grid), F08/F09 (λ objective), F10, F13 (curvature kernel), F14, F16, F19–F23, F25–F27, F29, F30, F35, F37, F39, F43 and F44 (`ci-desk-01…08.png`). At 768 px with 200% text they are smaller still relative to the prose.

   Each two-up scene is also 380 px wide inside a 353 px column, so at desktop the right edge is clipped:
   - F16 shows the axis end as "100€".
   - The F19 table header reads "Covered term.0".
   - The F34 last column reads "Same bour".
   - F12's right-panel bar at count 1 touches the cut.

   Fix:
   - Lay these panels out at reading width, one per row, with 14 px+ labels.
   - Drop the inner scrollers. Keep only short labels in the SVG and move sentence-length annotation to the caption.
3. [E] Raw caret notation reaches the learner (failure mode 18):
   - "3^.25" in the F11 label and in prose at `:95`.
   - "|Y|ᵏ ≤ |Y|²·1^(k−2)" and "2·3^(k−2)" in F19 (`ConcentrationInequalityAdvancedFigures.jsx:7`) and in prose at `:139`.
   - "probability(39/40)^100>.05" in the F24 caption (`…AdvancedFigures.jsx:22`).
   - "E[e^(λ(X₁+X₂))]" as the F07 table header.
   - "≈ 10^(-305.216)" and similar in every far-tail row of the TailComparisonLab table, generated at `concentration-inequalities-models.js:41,48`.

   Fix: render these with superscripts or KaTeX (3^{.25}, 10^{−305.2}); in tables, write "≈ 6.1×10⁻³⁰⁶".
4. [C] Two labs place their controls far from the drawing. In TailComparisonLab (F31) the controls sit below an eight-row method table. In the union and mixture monitoring labs (F41, F45), a scrolling prefix table sits between the path plot and its sliders, 465 px at desktop and 490 px at phone (`labs.json`). Move each slider row directly under the plot and put the tables after the readout.

## Diagram and illustration gaps

1. **Material: guarantees against the exact tail, drawn rather than tabulated.** The lesson's comparative claim (Markov ≫ Chebyshev ≫ Hoeffding > Bernstein ≈ Chernoff/KL ≥ exact) is shown only as the "Log probability / guarantee" table in TailComparisonLab (F31). The comparison itself is never drawn; F31's histogram shows only the exact law. Proposed drawing, placed in F31 above the table:
   - **Axes:** a log-probability y-axis against threshold k (or relative excess r) for the n=1000, p=.02 fixture.
   - **Curves:** the exact binomial tail as a stepped amber line; Markov, Chebyshev, Hoeffding, Bernstein, multiplicative Chernoff and KL each as a labelled line with distinct dash patterns and direct end labels.
   - **Marker:** a vertical mark at the current k=30.

   The learner then sees where each bound becomes useful, and that Hoeffding ignores the small variance at p=.02. Moving the k slider moves the vertical mark.
2. **Minor: Markov's inequality as the canonical picture.** F03 mixes probability-width columns with a separate "0 is not ≤ −1 / Z=−1 / 2·I(event)=0" sketch that is hard to read. Draw instead the nonnegative variable Z as a staircase over equal-probability columns, with the amber step a·1{Z≥a} lying under it (shaded area a·P(Z≥a) inside area E[Z]). Move the negative-value counterexample to a separate small panel labelled "needs Z≥0".

## Minor findings

1. [E] Spaces are missing in drawing labels: "slope0" (F14, also overlapping its tick "1"), "chord1.5", "Weight.75", "Weight.25" (F11), "Width2", "Width1", "Width3", "x-2" (F18), "Unnormalized0", "Unnormalized1" (F12), "Spent at 100:5/101" (F40), and "support[0,1]" (F41/F45 captions).
2. [C] Several hues fall outside the module vocabulary: rose for "copied" grid cells (F07), Y<0 (F19), B membership (F38) and the mean reference (F27); violet for the Bernstein bar (F21), the union bar (F14), fixed-time endpoints (F41) and Iris-virginica (F36). Either declare them in `visual-vocabulary.md` for this lesson, or use cyan dashed for the second compared operand.
3. [C] Every figure carries a bold in-panel title, and many repeat their marks in a table (F04, F06, F09 with 21 rows, F10, F15, F17, F18, F27, F31, F36 with 150 rows, F37, F40, F41, F45).
4. [E] TailComparisonLab at k=n+1 prints "−∞" for every guarantee row (`ci-sweep-01.png`, panel 3). That is correct for an impossible event, but the readout says only "exact event 0". Say "impossible event: every bound is 0".

## Verified clean

- **Correctness (recomputed):**
  - Hoeffding n for ε=.1, δ=.05: log 40/.02 = 184.4 → 185. Radius at n=100: .135810.
  - Bernstein root .094705 and relaxed .106079 (σ²=.09, c=1, n=100).
  - Exact P(S≥30 | n=1000, p=.02) = .020697 (log −3.87779).
  - Chernoff h(.5) = .108198 and bound .114870. D(.03‖.02) = .002215 and exp(−1000D) = .109137.
  - P(S≥10 | n=20, p=.25) = .013864.
  - Iris subset tail .027393 against replacement .043482.
  - Naive 100-check family failure .99408, allocated radius .203642.
  - F47: exact two-tail .035324 against Hoeffding .181436.
  - Spent budget δ·(1−1/(T+1)) = 5/101 at T=100 with δ=.05.
- **Necessary conditions are present:**
  - Nonnegativity for Markov.
  - Independence entering only at the MGF product (F07 contrasts copied marginals).
  - Bounded, centered ranges for Hoeffding's lemma.
  - Bernstein's justified known variance bound, versus empirical Bernstein's split budget and log(4/δ).
  - Hoeffding's separate convex-order theorem for sampling without replacement.
  - Union bounds without assuming independent failures.
  - A fixed, precommitted ρ for the normal mixture.
- **Coverage:** all eight blueprint outcomes are taught with scratch and SciPy routes (sf(k−1) convention), and the real Iris frame is used.
- **Foundational pictures:** F01 (realized samples), F02 (all 16 sequences with event membership), F06 (exponential cover over the indicator) and F11/F13 (Hoeffding's lemma chord and curvature) draw the object and one traced operation before the bounds are used.
- **Labs:** no prediction gates. Every swept extreme keeps its marks inside its SVG with finite readouts. Page overflow is 0 at all layouts.

## Corrections

Author corrections from 2026-10-19 to 2026-10-20. These are not an independent closure; the reviewer still has to confirm them. Check script: `docs/teaching/math-foundations-reading-flow/concentration-inequalities-hoeffding-bernstein-chernoff/check-conformance-corrections.py` (local topic folder). Run it with `python -B` from the repository root and pass the rendered `text.txt` from a capture as its argument. It recomputes every changed answer with SciPy and searches each task's answers and setup phrases in the body, all four drawing and lab sources, the runnable programmes (code and expected output) and the public `.py` files. It parses every lab slider range from source to prove the exercise inputs cannot be reached, and it scans the rendered text. Result on the final build: all checks passed.

Browser evidence: production build served on port 5879. The reviewer's `capture.cjs` and `labs.cjs` (from `conformance/batch05`) were rerun against all 47 figures at 1280, 390 and 768 px with 200% text, sweeping every slider to both ends. Scratch output: `ci-fix/r1` (first pass) and `ci-fix/r2` (final pass). Contact sheets: `ci-fix/r1/sh-desk-01…06.png`, `ci-fix/sel/s-01.png` (changed figures, final), `ci-fix/sel2/m-01.png` (phone), `ci-fix/sel2/t-01.png` (768 px at 200%) and `ci-fix/sel2/l06.png` (count-tail lab extremes). Final pass results: page overflow 0 at every layout, no console errors, no SVG text overlap or out-of-box mark at any layout, every lab extreme clean, and no raw caret, underscore or TeX in prose (KaTeX annotations and file names are excluded). The smallest SVG glyph box is 18 px at 390 px, about 14.5 px type, and 25 px at desktop.

| Finding | Resolution | Check |
| --- | --- | --- |
| M1 Ex 3 leak | Widths 1, 3, 4; coefficients −1, 1/3, 1/2; D=26 → .58413565, D=6 → .00965590. F18 keeps its own 2, 1, 3 / 1, −2, .5. | script: recomputed answers and leak terms |
| M1 Ex 6 leak | Thirty records, eight marked, twelve drawn: variances .01629630, .01011494 and .19555556. SamplingLawLab is fixed at 20/5. | script |
| M1 Ex 1 leak | n=1,500 (BudgetLab max 1000): radius .03506603. Second part ε=.04, δ=.01 → 1656. Also removed the two `simultaneous_time_budgets.py` lines that printed the old Ex 1 answers (0.06790508, 1060) and the "solve the changed sample-size tasks" prompt; the programme was re-run and its output matches the new expected text. | script; programme run |
| M1 Ex 4 leak | n=240, σ²≤.035 (off the lab's .01 grid): root .03832243, which solves the tail equation to 1e-12. | script |
| M1 Ex 10 leak | IrisSamplingLab n is now 5–150 in steps of 5 (prose updated). The exercise uses 48 draws, ≥21 setosa: .04833762 against .08600356, with `hypergeom.sf(20,150,50,48)`. | script (slider parse) |
| M1 Ex 11 leak | ρ=150 (lab max 100): .32794552 and .05281020. | script |
| M2 unreadable two-up scenes, clipping | `Compare` now stacks panels one per row. `Scene` dropped its 380 px min-width and scroll wrapper; it is capped at 30rem and the label is 18 user units in the reading font. Both wide scenes were redrawn at 440: F02 groups the sequences by count, in columns aligned with the count bars, and F43 is a compact tree with haloed labels. In-panel titles were removed from Ranges/Bars, and long annotations moved to captions. | capture r2: no inner SVG scroll, no overlaps, min glyph 18/25 px |
| M3 raw carets | ∜3 (F11 and prose), 2·3ᵏ⁻² and \|Y\|²·1ᵏ⁻² (F19 and prose), (39/40)¹⁰⁰ (F24), an E[e^λ(X₁+X₂)] header written with `<sup>`, 2ᵀ in prose. Lab readouts now use `probabilityText`, which writes small values as m×10⁻ᵏ (for example 3.42×10⁻³⁸); the model's string formatter is unchanged for its historical verifier. | capture textScan; script caret scan |
| M4 controls far from drawing | Every lab table now comes after the controls and readout. Prefix, support and intermediate tables are closed "Exact values" disclosures, and PathBands no longer contains its table. | labs.json: controls 45–53 px under the last drawing in all 11 labs |
| Gap 1 (material) guarantees drawn | A new `GuaranteePlot` sits in TailComparisonLab between the count law and the controls. It plots log₁₀ probability against the threshold k over the lab window: the exact tail as amber steps, Markov/Chebyshev/KL pale and Hoeffding/Bernstein/Chernoff cyan, with distinct dashes and de-collided direct end labels. A white line marks the current k. | desk/phone/200% shots; sweep of n, p and k extremes |
| Gap 2 Markov picture | F03 is redrawn as a staircase Z over four equal-probability columns, with the amber block a·1{Z≥a} under it and area labels E[Z]=1.75 and a·P(Z≥a)=1. A separate "needs Z ≥ 0" panel shows values −3 and 3, where E[Z]/2=0 although P(Z≥2)=1/2; the prose was updated to match. | shot r2 F03 |
| m1 missing spaces | slope 0, chord 1.5, weight .75/.25, width 2/1/3, α = −2, Unnormalized at 0/1, "spent at 100: 5/101", support [0, 1], height 1 at S = 3, Independent 2×2, "Covered term .09/estimate", n = 4, p = .5, factor (150−30)/149, log −∞ (three places). | script missing-space scan |
| m2 off-vocabulary hues | Rose and violet are gone from all four sources. Copied zero-mass cells use the pale dashed reference, Y<0 is cyan dashed, B membership is cyan squares, and the mean reference, Bernstein, union, fixed-time/mixture bands, virginica and the relaxed radius are pale (#ded5bf, dotted). Amber and cyan are aligned to #edc267 and #97bfca, and cyan strokes are dashed. No vocabulary edit was needed. | grep: no `rose`/`violet` in sources |
| m3 titles and repeated tables | Ranges/Bars no longer draw titles. Table titles are no longer bold, and every repeating table is a closed "Exact values" disclosure (the text equivalent is kept). Visible tables remain only where the table is the primary readout: count-tail methods, sampling designs and the SciPy argument table. | shots |
| m4 k=n+1 readout | Readout says "Impossible event (k = n+1): its probability and every bound are 0." It also says "Certain event…" at k=0. | sweep shot `desk-L06-r2-max` |

Left open (shared, not changed here): at 768 px with 200% text the shared `learning-base.css` sidebar leaves a ~396 px column, so SVG labels render at ~15 px against 32 px prose. Wide numeric tables at phone and 200% scroll inside their keyboard-focusable regions. The legacy unreachable `ConcentrationInequalityLabs.jsx` and `concentration-inequalities-examples.js` were not touched.

## Closure

Reviewer: independent (same reviewer), 2026-10-20. This was a read-only check of the working-tree source against the current production build at http://localhost:4795. I captured all 47 figures at 1280 px, 390 px and 768 px with 200% text, and all 11 labs at 1280 px and 390 px. I swept every slider to both ends. Evidence is in scratch `conformance/batch05/closure/` (`concentration-inequalities-hoeffding-bernstein-chernoff/capture.json`, `labs.json`, `k-desk-*.png`, `k-phone-*.png`, `k-tab-*.png`).

**Verdict: accepted.** All four material findings, both diagram gaps and all four minors are closed. The small labels at 768 px with 200% text and the wide tables inside disclosures stay open; both are the known shared items.

- **M1 (exercise leaks):** closed. I recomputed the changed answers with `python -B`:
  - Exercise 1: radius .03506603 and n = 1656.
  - Exercise 3: .58413565 and .00965590.
  - Exercise 4: .03832243.
  - Exercise 6: .01629630, .01011494 and .19555556.
  - Exercise 10: `hypergeom.sf(20,150,50,48)` = .04833762 against binomial .08600356.
  - Exercise 11: ρ = 150 gives .32794552 and .05281020; ρ = 25 gives .18281974 and .04803201.

  None of these values or setup phrases appears in the rendered body before §8, and the old programme answer 0.06790508 is gone. The slider ranges in the source rule out lab reach for each exercise:
  - Exercises 1 and 11: BudgetLab n stops at 1000 and ρ stops at 100.
  - Exercise 4: σ² moves in .01 steps, so .035 cannot be set.
  - Exercise 10: Iris n moves in steps of 5, so 48 cannot be set.
  - Exercise 6: SamplingLawLab stays at 20 records with 5 marked.
- **M2 (unreadable scenes, clipping):** closed. No figure has an internal SVG scroller at any layout, and page overflow is 0. Panels stack, and F16's axis end, F19's header and F34's columns are no longer cut off.
- **M3 (raw carets):** closed. The rendered-text scan finds only KaTeX annotations and file names. Readouts print forms such as 2.57×10⁻⁸ and ∜3.
- **M4 (controls far from drawings):** closed. Controls sit 45–53 px under the last drawing in all 11 labs. The method table in TailComparisonLab now follows the readout.
- **Gap 1 (bounds against the exact tail):** closed. F31 adds a log₁₀ plot over k with the exact tail in amber steps, each guarantee labelled at its end, and a marker at the current k. I checked the sweep extremes; at k = n+1 the readout says "Impossible event".
- **Gap 2 (Markov staircase):** closed. F03 shows E[Z] = 1.75 and a·P(Z≥a) = 1, plus a separate "needs Z ≥ 0" panel. The numbers check out.
- **Minors 1–4:** closed. Spaces are restored, there are no rose or violet marks, tables sit in disclosures, and the impossible-event readout is fixed.
- **Regressions:** none found. The unchanged values recompute: exact tail .020697, Hoeffding radius .135810, Bernstein root .094705, Iris subset .027393. There are no console errors.
