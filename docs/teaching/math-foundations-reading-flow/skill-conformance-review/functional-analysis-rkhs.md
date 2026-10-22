# Functional Analysis & RKHS — skill-conformance review

Reviewed: 2026-10-19, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements (one narrow practice-leak fix; the teaching and drawings are of reference quality)

Evidence: rendered page at http://localhost:4795/learn/topic/functional-analysis-rkhs (`src/learn/data/topics/functional-analysis-rkhs.jsx`, `FunctionalAnalysisDrawings.jsx`, `FunctionalAnalysisLabs.jsx`).
- All 19 top-level figures/labs, which hold 27 drawing panels, were captured at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}` and inspected.
- Further checks: reading-order text extraction, an SVG overlap/out-of-box scan, a raw-notation scan, an internal-scroll count and a console-error check. The integration lab was driven to x = 0.25 for the leak test.
- Python `-B` recomputed:
  - sup|d| = 1, ∫d² = 0.140023, ∫(d′)² = 2.233701;
  - the two-point ridge (−0.3423, 1.0236, prediction 0.5306);
  - the Gaussian MMD² 0.465956 and witness 0.68261;
  - the witness signs at ±2 for γ = 1 (+0.045) and the sign changes near γ ≈ 1.36 and γ ≈ 0.34;
  - the quadrature bounds 5/96 and 1/27, and τ₁ = 4/π² = 0.405285.

  All agree with the page.

Scratch: `conformance/batch10/fa/`.

## Material findings
1. [D] Practice G ("Change the integration node", one reading at x = 1/4) is answered by the section 9 lab. Its "Reading location x" slider has step 0.01 (`FunctionalAnalysisLabs.jsx:238`). At 0.25 it prints "Best weight w = 0.875; worst-case error over ‖f‖ ≤ 1 is 0.376732. For f(t) = t the estimate is 0.21875 against the integral 0.5". The task's last question, "Why need the weight not equal 1?", is the body paragraph "Why does the weight not equal 1?" directly below.

   Fix: ask for two nodes, for example {1/4, 3/4}: solve Kw = μ_U(X) with K = [[.25,.25],[.25,.75]] and give the bound. Alternatively, ask for a node with a different kernel, such as the unanchored Matérn-½ on [0,1]. Replace the last question with one the body does not answer, for example "which constant-free function attains the bound?".

## Diagram and illustration gaps
None material. Every core object is drawn before it is used:
- adding curves (F00), three norms of one curve (F01), truncations completing to ℓ² (F02), the L² spike (F03);
- the exact projection slice (F04), Riesz level lines with z and r (F05), the sine modes and Parseval partial sums (F06);
- slope bars accumulating to f (F07), the evaluation representer kₓ with the attained bound (F08);
- the feature lift to a parabola with its Gram grid (F09), the signed cᵢKᵢⱼcⱼ products with the three-object failure (F10);
- the invisible wiggle and its exact orthogonal slice for the representer theorem (F11), signed kernel sections summing to the ridge fit (F12–F13), duplicate inputs (F14), bandwidth on real train/validation splits (F15);
- the MMD witness against a zero polynomial difference (F16), the quadrature projection (F17), and spectral convergence with exact sampled eigenvectors (F18).

Minor, optional additions:
1. Section 1, "Not every norm comes from an inner product" (prose plus numbers). Draw the three unit balls (ℓ¹ diamond, ℓ² circle, sup square) with u = (1,0), v = (0,1), and the parallelogram u±v. Mark the diagonals' lengths 2 and 2 (ℓ¹) against √2 and √2 (ℓ²) so that 8 ≠ 4 is visible.
2. Section 7, "Deeper: construct and execute two approximations" (prose and code). A small panel would show the 12 training inputs on a line, the 4 Nyström landmarks marked on it, and the n×D feature matrix F as a cell grid beside the full n×n K. A second row would show a few frozen random cosines √2cos(ωx+b) over the same inputs.
3. Section 10, "Brownian motion … is not a member of that RKHS" (prose). Overlay a Brownian path with a min-kernel RKHS function of the same covariance scale (for example the Karhunen–Loève partial sum with 10 modes). Show the running sum of squared increments on dyadic grids: it tends to 1 for the path and to 0 for the smooth function.

## Minor findings
1. [E] At 768 px with 200% text the drawings shrink to the 412 px column, but their SVG labels do not grow. Tick numbers and labels such as "area ∫d²", "entries continue …", "dashed: kₓ′ = 1 before x, 0 after", "kₓ = min(x,·)" and the F18 "j = 1/2/3" key render at about a third of the prose size (visuals-and-labs.md, "Plan label size for text zoom"). Raise the label size at narrow widths or stack the two-panel drawings, which are F01, F06, F08 and F18.
2. [E] Eleven display equations scroll horizontally at 768 px with 200% text, and one at 390 px. The widest is the MMD block, at 1210 px in a 411 px column. Break it as the earlier blocks are broken, putting the sup form and the pair form on separate lines.
3. [D] Practice I and L are recall rather than transfer:
   - I's two answers are stated in section 2 ("Closedness is essential … There is no closest point") and in the deeper subsection of section 10 ("Invertible finite truncations do not remove the limiting question").
   - L's (a)–(c) are answered almost verbatim in the deeper NTK subsection ("ridgeless, λ=0, not the λ>0 fit"; "f₀ plus"; "caused by the model's scaling … rather than by width alone").

   Change I to a different non-closed subspace, such as polynomials in C[0,1] under the sup norm with an |x − ½| target. Change L to new claims, such as early stopping against ridge, or a finite-width claim.
4. [D] Practice J reuses the body's f(x) = 2 + 3x. Its L² squared norm (7) is printed in the body for the same measure, so only the RKHS part changes. Use f(x) = 1 − 2x.
5. [C] The section 9 drawing (F17) labels its three curves only in a key below ("Pale: μ_U … cyan dashed: w·kₓ · dotted: residual"). Put short labels at the right-hand ends of the curves, as F12 does.
6. [C] In F16 the "Gaussian μ_P − μ_Q" label sits on the curve's left lobe at desktop width. Move it above the axis.

## Verified clean
- Coverage: all eight blueprint outcomes are taught with traced finite cases. These include:
  - bounded vs unbounded evaluation with both failure modes on L²; global PSD vs pairwise checks (−0.6 with all 2×2 minors nonnegative);
  - the representer theorem with strict vs nondecreasing Ω and the existence caveat; average-loss ridge with the `alpha = nλ` translation and the singular-Gram duplicate case;
  - kernel-mean existence conditions, characteristic vs universal, and the quadrature bound from the residual representer;
  - Mercer with its full-support condition, Tikhonov, and the GP/ridge equivalence at σ² = nλ.
- Colour: lavender and rose are identity hues for two sections or modes (F12, F06, F18) and are named in each caption, as `visual-vocabulary.md` records. Amber marks the selected result or sum, cyan dashed the comparison, and sign is carried by hatching in F10. Nothing is green or olive.
- Drawings are real geometry with equal-scale exact slices (F04, F11) and are placed before their walk-throughs. There is no card chrome. Labs show live results, have no prediction gates, and keep one or two controls under the drawing.
- Scratch and library routes are taught: explicit features against the kernel route, Cholesky against `KernelRidge` (including `kernel="precomputed"`), hand Nyström/RFF, and Gram eigenvectors against operator modes.
- All 12 practice tasks have hints and explained solutions.
- No raw `_`/`^` in learner text (subscripts render as glyphs or KaTeX), no SVG overlaps, no page-level overflow and no console errors.

## Corrections

Author: 2026-10-20. Lesson files changed: the topic entry `src/learn/data/topics/functional-analysis-rkhs.jsx`, `FunctionalAnalysisDrawings.jsx`, `FunctionalAnalysisLabs.jsx` and `functional-analysis-labs.css`. No model, programme, shared reader component, ledger, registry or vocabulary was edited. Checks (topic folder `docs/teaching/math-foundations-reading-flow/functional-analysis-rkhs/`):
- `check-conformance-practice-r1.py` (run with `python -B`) recomputes every changed practice number with exact fractions, NumPy and a SciPy linear programme. It checks the one-node lab's full 0.01 grid against the new task G, and scans the body source, drawings, labs, the example programmes and their expected output, the library programme and output, and the rendered body text for each new answer and setup phrase. Output: `check-conformance-practice-r1.json`, no leaks.
- `conformance-browser-r1.cjs` runs at 1280×900, at 390×844, and at 768×1024 with 200% root text. It checks scrolling display equations, SVG label size against prose, text overlaps, text and marks outside each SVG, page and figure overflow, raw notation, `undefined`/`null`/`NaN`/`Infinity`, console errors, and a sweep of every lab control across its full range under every choice. Receipt, rendered text and screenshots of the changed figures are in `conformance-evidence-r1/`.

The page was built to `dist-fix-rkhs` and served on port 5899. The server was then stopped, the port confirmed free and the build deleted.

| Finding | Resolution | Check |
| --- | --- | --- |
| Material 1: practice G answered by the section 9 lab | G now uses two readings, at 1/3 and 2/3. The learner solves Kw = μ(X), giving w = (1/3, 1/2) and a squared bound of 1/54 ≈ .018519, then applies the rule to f(t) = t² (norm 2/√3: estimate 7/27, error 2/27 ≤ .157135). They then explain the residual's slope on each interval: the last interval is uncentred and costs 4/324, against 1/324 for each centred one. The weight-not-1 question is gone. The reviewer's {1/4, 3/4} suggestion was not used because the quadrature programme prints those nodes. The lab has one node only, its smallest bound on the 0.01 grid is .192464, and weight 1/3 would need x = 4/3, so no lab state reaches the task. | practice script: G values, lab-grid reach, leak scan |
| Minor 1: SVG labels do not grow at 768/200% | SVG labels are now `clamp(12.5px, 0.78rem, 18px)` and ticks `clamp(11.5px, 0.72rem, 16px)`, so they follow root text size. The drawings were recomposed to fit the largest size: a larger bottom margin and a raised x-axis name; headroom for the F07/L2 slope panels and the F18 modes; grid titles moved above their column labels; F05's ℓ = −1/2 label at the lower end of its line; L1's point label moved above-left of the peak; L5's coefficient labels in two staggered rows; L3's two Gram grids split into separate grid panels that stack at narrow widths, with a shorter sign key ("hatched: negative", "solid: positive", and "paler cells are nearer 0" in prose); L2's key shortened to "dashed: kₓ′". Multi-panel figures (F01, F06, F08, F18) stack at 768/200% and 390. Minimum label/prose ratio at 768/200% went from 0.41 to 0.57 (painted 18.3 px). | browser receipt `labelMinRatio`; 0 overlaps, 0 text or marks outside, 0 sweep issues at all layouts |
| Minor 2: eleven display equations scroll at 768/200%, one at 390 | All twelve are broken into short `gathered`/`aligned` rows: H, the reproducing block, cᵀKc, the RBF series, J(f) with rᵢ = f(xᵢ) − yᵢ named so the stationarity equation is short, the ridge solution, the kernel-mean bound, MMD (sup form, then pair form one term per row), μ_U and T_k. γ > 0 moved to prose. Widths were measured at 32 px text in a 411 px column (widest 400 px). | `eqScroll` 0 at all three layouts |
| Minor 3: practices I and L are recall | I now asks for the closest constant and quadratic to \|x − ½\| in C[0,1] under the sup norm (errors ¼ and 1/16, proved by alternation), and then for the distance to all polynomials: it is 0 by Weierstrass but not attained, so that subspace is not closed. L now compares early stopping with ridge in the eigenbasis of K/n, using τ = .5 and .005. At T = 100 the fitted fractions are 1 and .393469; under λ = .01 they are .980392 and 1/3. The task then judges the claim that stopping at T equals λ = 1/T: the half-fit points are ln2/T ≈ .006931 against λ = .01. | practice script: LP for degrees 0–3, flow simulation and ridge solve |
| Minor 4: practice J reuses f = 2 + 3x | J uses f(x) = 1 − 2x: L² squared norm 7/3, RKHS squared norm 3, against 5 under 1 + xz. Checked by the feature route. | practice script: J |
| Minor 5: F17 labels only in a key | μ_U, w·kₓ and "residual" are labelled at the right-hand ends of their curves and pushed apart when they meet (at x = 1 and near x = 0). The key paragraph was removed. | sweep of all 101 slider values, 0 overlaps |
| Minor 6: F16 witness label on the left lobe | The y range was raised and "Gaussian μ_P − μ_Q" moved into the band above the axis and the atoms. | sweep γ 0.05–8, 0 overlaps |
| Optional addition 1: unit balls | Added at the "Not every norm comes from an inner product" paragraph, before its walk-through: the ℓ¹ diamond and ℓ² circle at equal scale, with u, v and the amber diagonals u ± v marked 2 and √2, plus the 8 ≠ 4 and 4 = 4 arithmetic. The paragraph was split around it. | screenshots F02a at three layouts |
| Not in the record: L4 labels "W" and "wiggle" overlapped for A < 0 | "W" moved to the left end of the line; "p + wiggle" sits at the arrow tip; the left panel's wiggle label sits on its zero segment; the y range now holds A = −1.5. | sweep, 0 overlaps (was 14–16 states) |

Not done:
- Optional additions 2 (Nyström/RFF cell grids) and 3 (Brownian path against an RKHS function). They were recorded as minor and optional. The prose and executed programmes carry both points, and each would be a new figure needing its own fixtures.
- SVG labels paint at 18 px against 32 px prose at 768/200% (ratio 0.57). Going further would need a separate narrow composition of every 360-unit drawing.
- The L2 lower-panel label "kₓ = min(x, ·)" still sits on the faint attaining curve at some x. It does not overlap any text.

Screenshots looked at: F02a (1280, 390, 768/200%), F07, L1, L3 (390, three-object score), L4 at A = ±1.5, L5 at λ = .0005, L7 at γ = 8, L8 at x = .5 and 1, F05, F08, F01 and F11 (768/200%).

Follow-up (2026-10-21, after the closure's remaining minors). Files: `FunctionalAnalysisDrawings.jsx` and the topic entry.
- F06 level lines: "ℓ = −1/2" is end-anchored left of the foot of its own (leftmost) line, clear of the ℓ = 0 line.
- F07 second panel: "1 mode" sits just above the 1-mode curve at t = .42, where the 3- and 10-mode curves are lower (.409, .419 against .497).
- F15 duplicate inputs: "target 0.5" is centred below its point; the curve is at .735 or higher across the label's width.
- F05: the line label is now "W" at the right end of the line (the caption names W as the constants), clear of the p arrowhead. F10: input tick labels moved 6 units further below their dots.
- Practice G: the solution compares like with like: squared bound 1/54, half the single reading's 1/27 at x = 2/3; as bounds, .136083 against .19245. .19245 appears only in the practice text.

Checks: build `dist-fix-polish` on port 5908; `check-conformance-practice-r1.py` passes, no leaks; `conformance-browser-r1.cjs` (evidence refreshed in `conformance-evidence-r1/`) reports 0 equation scroll, 0 overflow, 0 raw notation or bad words, 0 console errors and 0 sweep issues at 1280, 390 and 768/200%. F04, F05, F06, F08 and F10 were screenshotted at all three layouts and looked at; no label touches a mark. The server was stopped, the port confirmed free and the build deleted.

## Closure

Checked: 2026-10-21 by an independent closure reviewer, against the production build at http://localhost:4795.

How it was checked:
- All 20 top-level figures/labs were captured at 1280×900, 390×844 and 768×1024 with 200% root text and inspected on contact sheets.
- SVG overlap/out-of-box scan, internal-scroll count, raw-notation scan, `undefined/null/NaN/Infinity` scan and console/page-error check at all three layouts. Text extraction was run with every disclosure opened.
- Lab sweep at the three layouts: every range control at min, ¼, ½ and max under every choice button (32 states per layout), with end-state screenshots. The validity lab was checked in all three similarity modes.
- Python `-B` (`recompute.py`) recomputed every changed practice number. A leak search ran over the body text (everything before Practice).

Scratch: `conformance/closure/fa/` (`scan.txt`, `open.txt`, `body.txt`, `recompute.py`, `shots/`, `sheet-*.png`, `sw/`, `sweep-*.txt`, `sheet-ends-z.png`, `z-zoom1.png`, `zoom2.png`, `zoom3.png`, `f06geom.cjs`, `valid-*.png`).

Verdict: **ACCEPT.** The material finding is closed and every minor is closed or has a recorded reason. The items left are minor and cosmetic.

Material:
1. **Practice G: closed.** It now uses two readings, at 1/3 and 2/3. Recomputed:
   - w = (1/3, 1/2) and squared bound 1/54 (bound .136083);
   - t² estimate 7/27, error 2/27, bound for norm 2/√3 = .157135;
   - interval costs 1/324, 1/324, 4/324.

   The one-node lab cannot hold two nodes, and its smallest bound on the 0.01 grid is .192464 (x = .67). The weight-not-1 question is gone. None of 1/54, 7/27, 2/27, .136083, .157135 or the 1/324 pieces appears in the body.

Minor findings:
- **Label size at 768/200%: closed with a recorded reason.** Labels now scale; the remaining 0.57 ratio is recorded.
- **Display-equation scrolling: closed.** 0 scrolling equations at all three layouts (was 11 at 768/200%).
- **Practice I and L: closed.** I recomputes errors ¼ and 1/16 by alternation (grid max 0.25, 0.0625). L recomputes 1 − e⁻⁵⁰ ≈ 1, .393469, .980392, 1/3 and ln2/100 = .006931. None of these appears in the body.
- **Practice J: closed.** f = 1 − 2x gives 7/3, 3, and 5 under 1 + xz. The body prints only (1+xz)² and 1+2xz+x²z² as a feature identity.
- **Practice K** (unchanged) recomputes .416549/−.154397/.040015 and the partial sums 1.331307/0.200000.
- **F17 (quadrature) curve labels: closed.** μ_U, w·kₓ and "residual" sit at the right-hand ends at every layout and at x = 0 and 1.
- **F16 (MMD) label: closed.** "Gaussian μ_P − μ_Q" sits above the atoms at every γ.
- **Optional unit-ball drawing: added.** Equal-scale diamond and circle with diagonals marked 2 and √2; correct at all layouts.
- Optional additions 2–3 were not done. They were optional, and the reason is recorded.

Regression check:
- No page overflow, no internal scroll, no raw notation, no `undefined/null/NaN/Infinity` and no console errors at 1280, 390 and 768/200%. The text overlap and out-of-box scans report 0 for static figures and for all 96 lab states.
- Lab values at extremes are correct: energy 4 + 8A² = 22 at A = −1.5; cᵀKc 5/5/−0.6 for the three similarity modes, with the bigram Gram recomputed.

Remaining (minor; label-on-mark contacts the text scan cannot see, all at 768 px with 200% text unless noted):
1. **F06 (level lines of ℓ).** The ℓ = 0 line runs through the "−1/2" of the "ℓ = −1/2" label (`z-zoom1.png`). At every width that label sits at the foot of the ℓ = 0 line rather than on the leftmost (ℓ = −½) line; the DOM geometry is in `f06geom.cjs`. Fix: end-anchor the label left of the leftmost line's foot, or put it at that line's top like "ℓ = 0" and "ℓ = 1".
2. **F07 second panel.** The "1 mode" label is crossed by the 3- and 10-mode curves. Fix: drop it below the 1-mode end as at 1280, or move it left.
3. **F15 (duplicate inputs).** The fitted curve passes through "target 0.5"; at 390 px it touches the label (`zoom3.png`). Fix: put the label left of the point.
4. **F05.** The p arrowhead touches the "W" of "W: constants". F10's bottom input dots touch the "−1"/"−0.5" tick labels. Both are cosmetic.
5. **Practice G solution wording.** "a bound of about .136083, lower than the best single reading's 1/27" compares a bound with a squared bound (1/27 ≈ .037 < .136). Fix: "squared bound 1/54, half the best single reading's 1/27" or "bound .136083 against the single reading's .19245".

Closure minor-items recheck (2026-10-21, independent reviewer, production build; 1280, 390 and 768 with 200% text). Verdict: **CONFIRMED.** All five remaining minor items are closed, and no regression was found.
- **F06.** "ℓ = −1/2" is end-anchored left of the foot of the leftmost (ℓ = −½) line and clear of it at all layouts.
- **F07.** "1 mode" sits above its curve, clear of the 3- and 10-mode curves.
- **F15.** "target 0.5" sits below its point, clear of the fitted curve.
- **F05.** The axis label is now "W" at the right end, clear of the p arrowhead.
- **F10.** The tick labels sit below the input dots.
- **Practice G.** The solution now reads "squared bound … 1/54 ≈ .018519, half the best single reading's squared bound of 1/27 (at x = 2/3). As a bound that is about .136083, against about .19245 for that single reading." I recomputed this exactly with Python `-B` (`r3/fa/g.py`): K = [[1/3, 1/3], [1/3, 2/3]], μ = (5/18, 4/9), w = (1/3, 1/2), squared bound 1/54, single-reading squared bound 1/27 at x = 2/3 (ratio 1/2), √ values .136083 and .192450, t² estimate 7/27 with error 2/27, and norm-2/√3 bound .157135. 1/54 and .136083 appear only in Practice; 1/27 also appears in the body's single-reading lab paragraph, which the solution cites.
- **Regression scan.** 0 SVG overlaps, 0 labels out of bounds, 0 scrolling equations, no page overflow and 0 console errors at all layouts.
- **New observation (minor, pre-existing; the same in the 2026-10-21 closure captures).** In F06 the ℓ = 0 and ℓ = 1 lines touch the lower-left of the "ℓ" glyph in their top labels at every layout (`r3/fa/d-f06-top.png`, `z-f06-top.png`). Fix: start those labels about 0.3 em further right, or end the lines just below the label baseline.
- Evidence: `conformance/closure/r3/fa/` (`tri-F05/06/07/10/15.png`, `z-f06-*.png`, `text.txt`, `g.py`), `r3/scan-functional-…txt`.


Closure follow-up (2026-10-21, independent reviewer, production build at http://localhost:4795). Verdict: **CONFIRMED.**
- F06: the top labels "ℓ = 0" and "ℓ = 1" now start right of their lines' top ends, and neither line touches the "ℓ" glyph at 1280, 390 or 768/200%. Captures were taken at 3× device scale (`conformance/closure/fa/r4/desk-f06.png`, `phone-f06.png`, `z768-f06.png`, `dp.png`; script `fa/f06r4.cjs`). "ℓ = −1/2" stays clear left of the leftmost line's foot.
- Regression scan at all three layouts: 0 overlaps, 0 out-of-box labels, no scrollers, no bad words and no console errors.
