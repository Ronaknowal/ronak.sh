# Numerical Methods (Finite Differences, Quadrature, Root Finding) — skill-conformance review

Reviewed: 2026-10-19, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements

Evidence: rendered page at http://localhost:4795/learn/topic/numerical-methods-finite-differences-quadrature-root-finding (`NumericalReadingLesson.jsx` with `Numerical{Root,Difference,Quadrature,Transfer,Reading}Drawings.jsx` and `NumericalLiveInvestigations.jsx`).
- All 53 top-level figures/labs were captured at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}` and inspected as contact sheets. The nested-calibration lab was re-captured with the sticky site header made static.
- Further checks: reading-order text extraction, an SVG overlap/out-of-box scan, a raw-notation scan, an internal-scroll count and a console-error check at three layouts. A Playwright drive of the calibration lab was used for the leak test.
- Python `-B` recomputed:
  - V(3), both crossings (2.994308347 and 2.439216), the trapezoid estimates and bounds at n = 8, 128 and 32;
  - the conditional time bounds 1.1228718 and 0.014688;
  - the Simpson/Richardson values for the peak and its arctan reference;
  - the blind-polynomial integral 5/1419264, the USGS totals 69,408,000 and 69,570,000 ft³;
  - the Euler endpoints, and the central sine difference.

  All agree with the page.

Scratch: `conformance/batch10/num/`.

## Material findings
1. [D] Five of the twelve practice tasks are answered on the page (failure mode 15). The practice intro says so itself: "The twelve mathematical questions retain their answers" (`NumericalReadingLesson.jsx:459`).
   - **Task 3** (one-sided weights at x, x+h, x+2h, checked on x³ at x=1, h=1/2, 1/4) is the section 5 worked derivation. The body gives c=−1/2, b=2, a=−3/2, then "5/2 … 23/8 … errors −1/2 and −1/8".
   - **Task 4** (|f‴|≤6, sample error 10⁻⁶, h = 0.1, 0.01, 0.001) is the "Actual envelope arithmetic" table under the section 6 envelope figure, with the same three rows. The body also answers the "huge constant" part (the 10¹² example).
   - **Task 7** (two-node Gauss on x⁴, signed error, map factor) is printed in section 9: "Estimate−exact = 2/9−2/5 = −8/45", plus the affine-map figure "multiply the sum by d".
   - **Task 9** (target 0.7, candidate 2.44, 32 panels) is announced at `:393` ("The changed task .7 litres at 2.44 minutes with 32 panels appears again in practice"). Entering those values in the section 10 calibration lab prints V̂ = 0.69962149 ± 0.0023643854, time bound 0.03743921 min, and the analytic value 0.70016667.
   - **Task 10** (cooling k=2, T=3, h=1 and 1/2) is the section 11 Euler figure, which prints −1 and 0 with the same explanation.

   Fix: change the numbers and the function in each. For example:
   - Task 3: weights at x, x−h, x−2h, checked on x⁴.
   - Task 4: |f‴|≤2, η=10⁻⁹, with the optimum h asked for.
   - Task 7: x⁶, or the three-node rule's degree-5 boundary.
   - Task 9: a target the lab cannot hold, such as 0.95 outside the [2,4] bracket so a new bracket must be argued; or keep the lab and remove the sentence at `:393` and the lab's target range for that value.
   - Task 10: k=3, T=2 with h=0.5 (multiplier −0.5) and h=0.75.

   The implementation-repair extensions are already new and can stay.
2. [B] Author and process language reaches learners throughout:
   - "preserved program/run/example" (`:372`, the section 6 differences paragraph, `:928`, `:1214`, `:1351`);
   - "frozen USGS record/observations", "blind fixture" (adaptive lab caption), "Plot sample IDs match the role-labelled ledger" (NM17 caption, `NumericalLiveInvestigations.jsx:189`), "The maintained LU lesson / Dynamics … / Multivariate …";
   - "Controls inspect a precomputed bounded trace … Future results are not presented as already performed";
   - "The page and notes were reviewed; full video viewing is not claimed";
   - "The thirteen preserved programs retain their prior outputs … they were not rerun for this writing revision" (`:758`);
   - API retrieval timestamps and a series hash in "Technical references and data".

   These describe the authoring process rather than the mathematics. They add to a caption style in which nearly every figure ends with a disclaimer. Examples: "not a physical confidence band", "not measured sine errors", "not an arbitrary-function enclosure", "this graph is not a full AD engine" and "line identity retained on the log scale" (repeated three times as legend text in the step-size envelope).

   Fix: replace process words with learner terms ("the original program", "the recorded USGS data", "the five-zero polynomial", "the Matrix Decompositions lesson" as a link). Move execution and provenance notes to the downloads index, and keep one caution per idea in its home section, as teaching.md "Say each caution once" asks.

## Diagram and illustration gaps
1. **Richardson extrapolation and order of accuracy (section 8 opening, also underpins sections 7–8)**. The current figure is three lines of algebra text with a struck-through term ("A(h) = I + chᵖ + R(h) …"), followed by a coarse/refined table. The composite orders h² and h⁴ are stated in prose but never seen. Proposed drawing, placed where the formula is now:
   - Left panel: estimate A against hᵖ (p=4) for the resolved peak. Plot two points, coarse (h⁴, 0.070980) and refined ((h/2)⁴, 0.090618), with a dashed straight line through them extended to the axis hᵖ=0. Mark the landing point 0.091928 as "corrected" in amber and the analytic 0.146146 as a pale reference tick. The large gap shows that the model is asymptotic, and a second, finer pair shows the line becoming trustworthy.
   - Right panel: log₁₀|error| against log₁₀ n for trapezoid and Simpson on sin over [0,π], with slopes −2 and −4 labelled on the lines. This is where p comes from.
2. **Newton's quadratic convergence against bisection's halving (section 4, "Why can it become so fast?")** is answered only by the inequality and the sentence "Squaring a small error can rapidly increase accurate digits". Proposed drawing, placed after the inequality:
   - Plot log₁₀|xₖ − √2| against iteration k for x²−2. Newton runs from 1.5 (0.0858, 2.45×10⁻³, 2.1×10⁻⁶, 1.6×10⁻¹²) as amber squares; bisection on [0,2] (radius 1, 0.5, 0.25, …) as cyan circles on a straight line of slope log₁₀½.
   - Add the repeated-root Newton sequence on (x−1)² (2, 1, 0.5, …) as a third, dashed line that overlays the bisection slope.

   This makes "local quadratic versus linear" and the repeated-root failure visible in one picture.

## Minor findings
1. [E] At 768 px with 200% text, SVG axis titles grow with root size and are clipped at the right edge of 21 drawings. Examples: "retained bracket rows", "proposal and retained…", "nearby stored coordir…", "excess above 9640 (f…", "computed cooling sta…", "scalar computation gr…", "x⁻¹/² (unbounded at 0…". In the binary64-spacing figure, "previous" collides with the "1" marker label. Wrap the axis titles into HTML above the drawing, or shorten them.
2. [C] Several "lane" drawings carry a numeric y axis with ticks such as −0.5…3.5 or 0…1 that encode nothing: accuracy objects, retained bracket rows, completed halves, decision examples, current outer state and the Euler endpoint inset. The visual vocabulary treats drawn scales as mathematical claims. Remove these ticks, or label the lanes instead. The completed-halves rows in particular lack k labels on the bars.
3. [C] The cyan circle/amber square/purple diamond identity system is declared locally and used consistently for samples. However, the conditional-volume interval in the calibration labs reuses cyan circle and purple diamond for the interval's lower and upper volume bounds directly under the "Left · S0 / Right · S1" bracket key, which suggests a correspondence that does not exist. Purple/violet is also not recorded for this topic in `visual-vocabulary.md`, so add it there.
4. [B] Duplicate headings: the H2 "13. Report an answer and continue" is repeated verbatim as the table caption beneath it (`:740`/`:744`), and "Complete files and execution context" appears as an H3 and again as a table caption (`:756`/`:760`).
5. [D] Task 2, (x−2)² from 6, is the body's (x−1)² example shifted by one, with the same halving pattern and the same "touching root" answer for the bracket. Task 1's halving count can be stepped out in the bisection lab by setting endpoints −1 and 3. Both are acceptable as warm-ups but give no transfer.
6. [C] The "one contribution" flow figure (accuracy section) and the Taylor-cancellation columns are formatted text more than drawings. The Taylor columns work as aligned algebra, so they are acceptable. The flow figure would read better with the four uncertainty sources labelled on the drawing itself rather than in a key below.

## Verified clean
- Coverage: all ten blueprint outcomes are taught with traced cases:
  - true error / bound / estimate / tolerance; bisection radius and failed premises; Newton step, cycling, repeated root and safeguard;
  - stencils by moment matching with truncation against rounding; trapezoid and Simpson weights and the sampled-versus-callable distinction;
  - adaptive budgets with the zero-estimator blind spot and the singularity substitution; the two-node Gauss rule from moments;
  - the inner-error/outer-decision calibration; transfer to residual versus error, Euler at a common horizon and AD.
- Real data are used: the nine USGS discharge observations, with a full-baseline plot and a separately labelled excess inset.
- Labs are live, have no prediction gates and keep controls under their drawings. Step/Back labs advance the actual algorithm.
- Each method has a scratch and a library route: `brentq`/`newton`, `scipy.differentiate`, `trapezoid`/`simpson`, `quad`, `roots_legendre` and `solve_ivp`.
- All 12 tasks have hints and solutions, with new-input implementation repairs.
- No page-level overflow at any layout and no console errors. Tables scroll inside labelled scrollers at 390 px.

## Corrections (2026-10-20, topic author; awaiting reviewer confirmation)

Checks (topic folder `docs/teaching/math-foundations-reading-flow/numerical-methods-finite-differences-quadrature-root-finding/`, local):
- `practice-leak-check-r4.mjs` → `practice-leak-check-r4.json`: answer and setup phrases of the rewritten tasks searched in the body, endings, all drawing/lab sources and every programme file except the task's own; lab reach tested by calling the lab models (calibration and nested-search labs reject target 0.95 and candidates outside [2,4]; the difference lab rejects h≤0 and any backward stencil; the Newton lab offers only the cubic, x²−2 and (x−1)²). Pass, no leaks, no reachable state.
- `practice-recompute-r4.py` → `practice-recompute-r4.json`: 27 checks recompute every new or changed number (tasks 1–4, 7, 9, 10, NM04, NM23, NM36, NM54) and confirm each displayed string is on the page. Pass.
- `runtime-conformance-r4.cjs` → `runtime-conformance-r4.json` and 75 screenshots in `runtime-conformance-r4/`: a private production build, 1280/16, 390/16 and 768/32 px. Results: no page overflow; 0 SVG labels outside their plot and 0 label overlaps in static figures at all three layouts (was 21 clipped at 768/32); no duplicate heading/caption; no process words; no `undefined/null/NaN/Infinity` in figures, readouts or tables; no console errors. Lab sweeps (calibration candidate 2–4, n 8–256, targets 0.6–0.95; nested search targets and maximum 8–1024 stepped to the end; Newton safeguarded to the end and zero-derivative start; adaptive blind fixture depth 1–8) produced no clipping and no bad readouts. The raw-notation hits that remain are code identifiers (file names, `roots_legendre`, `solve_ivp`).

| Finding | Resolution |
| --- | --- |
| M1 answered practice | Tasks rewritten with new objects and numbers: 1 cos t − t by hand, halvings to 10⁻⁴, a trisection comparison, and tan t across its pole; 2 the triple root (x−1)³, a valid odd-multiplicity bracket and the multiplicity-corrected step; 3 backward weights at x, x−h, x−2h checked on x⁴ (repair on x⁵); 4 \|f‴\|≤2, η=10⁻⁹, the optimum step, and its scaling when η falls to 10⁻¹²; 7 the three-node rule, error on u⁶ (−8/175) and its map to [0,4]; 9 target 0.95 outside [2,4], with the new bracket [4,6], m=6e⁻⁶ and candidate 4.75 at 64/128 panels (`changedCalibration.py` rewritten for the standard library and rerun; repair with maximum 20); 10 y′=−4y to T=2 with h=1…1/8. The sentence at `:393` and the intro line "retain their answers" are removed. The weak tasks 1–2 (minor 5) are covered by the same rewrite. Missing spaces throughout practice fixed. |
| M2 author/process language | "preserved/frozen/maintained/fixture/ledger/precomputed/future results" and the review/viewing, rerun and API-timestamp/series-hash notes are removed. Cross-lesson links are named ("LU section of the Matrix Decompositions lesson", etc.). Provenance now sits in one line in the downloads index, and execution versions in one sentence. Repeated figure disclaimers have been removed (NM03, NM23 legend ×3, NM36, NM45, NM53); each caution remains once in its prose. |
| D1 Richardson | NM36 is now a drawing: Simpson estimates of the peak against (h/h₀)⁴, with the dashed line extended to 0 for n=2→4 (lands 0.0919) and for n=32→64 (lands 0.146107), the reference tick at 0.146146, and a third panel of log error against log n for the trapezoid (slope −2) and Simpson (slope −4) on sin. The peak and the picture now come before the formula. |
| D2 Newton vs bisection | New NM54 after the inequality: log₁₀ distance against k for Newton on x²−2 from 1.5 (amber squares), the bisection radius (cyan circles) and repeated-root Newton on (x−1)² (violet dashed). Placed with a lead and walkthrough in section 4. |
| m1 clipped axis titles | `Plot` now renders axis titles as reflowing HTML above/below the SVG, which fixes all 21 drawings; the binary64 figure puts "previous"/"next" below the line. |
| m2 lane y axes | `Plot` gained `lanes` (named lanes, no numeric y ticks, compact height) and `axes={false}`. Applied to NM03, NM07 and NM08 (k labels on every bar), NM15, NM25, NM29, NM31, NM38, NM41, NM43, NM44, NM46, NM47, the NM52 inset, NM49, the volume interval and the adaptive leaf strip; NM53 has no axes. |
| m3 cyan/violet reuse | The conditional volume interval is now a neutral grey bar with neutral end ticks and a white V̂ tick (no identity hues). The nested-search bracket bar and the Newton lab's 80% rail no longer use violet (grey bar; dashed pale rail as in NM15). "purple" is renamed "violet" in all captions. Recording violet for this topic in `visual-vocabulary.md` is a shared-file change left to the coordinator: violet `#b8a6da` diamond = third sample identity. |
| m4 duplicate headings | Table captions are now "Starting method and what to report, by kind of input" and "Programme files by section". |
| m5 weak tasks 1–2 | See M1. |
| m6 formatted-text flow | NM04 is now drawn on the rate curve with one sampled strip; the labels model, data, interpolation and rounding sit on the drawing, with leaders to the curve, the sample, the hatched gap and the strip. The key is removed. The Taylor columns are kept, as the review accepted. |
| Also | "undefined" in Newton readouts is now "none (zero slope)"; the NM23 table uses ×10ⁿ notation instead of e-notation; the raw `e_new` is reworded; "1/x (undefined at 0)" is now "no value at x=0". |


Follow-up (same day, after coordinator request): the two remaining overlaps are fixed. When two long end-tick labels would touch, `Plot` now drops the right one a line lower; in the narrow nested-search volume interval at 200% text the ticks are 0.899248 and 0.900733. In the Newton lab the P label moves below its mark when it is near the current visit, and the label of the next visit is omitted when that visit coincides with the current one or with P (the table still names it). After a rebuild, `runtime-conformance-r4.cjs` reports 0 clipped labels and 0 overlaps in static figures and in all lab sweeps, including both end states (`runtime-conformance-r4/768-32-NM49-end.png`, `768-32-NM17-safe-end.png`). The violet identity line was added to `visual-vocabulary.md` by the coordinator. No items remain open.

Follow-up (2026-10-21, after the closure recheck's two remaining minors). Files: `NumericalDrawingPrimitives.jsx` and `NumericalQuadratureDrawings.jsx`.
- Derivative lab at e = 16: when two axis ends are different binary64 numbers but round to the same label, `Plot` prints them in shortest round-trip form. The title now reads "plotted from 0.8414709848078964 to 0.8414709848078965" and the x ends "0.9999999999999999" and "1". When an end label is wider than the drawing (768/200% at e ≥ 12), the x range moves into the HTML axis title ("sample coordinate x; plotted from 0.9999999999999999 to 1") as the y range already did. Ordinary ticks are unchanged (e = 3: 0.99876, 1.00124).
- NM36 third panel: "slope −4" moved to log₁₀ n = .5, log₁₀ |error| = −7.4, below and left of the Simpson line, clear of the squares at every layout.

Checks: build `dist-fix-polish` on port 5908; `practice-leak-check-r4.mjs` passes; `practice-recompute-r4.py` 28 checks pass; `runtime-conformance-r4.cjs` reports 0 clipped labels, 0 overlaps, 0 bad words and 0 console errors at all three layouts and in all sweeps (77 screenshots). The NM36 figure and the derivative lab at e = 16, 15, 12 and 3 were screenshotted at 1280, 390 and 768/200% and looked at. The server was stopped, the port confirmed free and the build deleted.

## Closure

Checked: 2026-10-20 against the fresh production build at http://localhost:4795, closing the fixer round for this topic.

How it was checked:
- All 54 figures/labs were re-captured at 1280×900, 390×844 and 768×1024 with 200% root text and looked at. The new figures were re-captured with the sticky header made static.
- A fresh SVG overlap/out-of-box scan, internal-scroll count and console/page-error check were run. The rendered text, with every disclosure opened, was scanned for process words, raw notation and literal `undefined`/`null`/`NaN`/`Infinity`.
- Every numeric field of the labs was driven to extreme and invalid values (29 states).
- The calibration and nested labs were driven with practice 9's inputs.
- All new practice solutions and the new figures' numbers were recomputed with Python `-B`.

Scratch: `conformance/batch10/closure/`.

Material findings:
1. **Practice leaks: closed.** Tasks 1, 2, 3, 4, 7, 9 and 10 now use new functions and values: cos t − t with trisection, (x−1)³, right-edge weights on x⁴/x⁵, |f‴|≤2 with η=10⁻⁹, the three-node Gauss rule, a 0.95 L target on [4,6], and y′=−4y. The line "retain their answers" is gone.
   - No lab reaches these tasks. The function lists do not contain them; the one-sided stencil is forward-only; and the calibration labs refuse target 0.95 and candidate 4.75 ("Use a target strictly between V(2) and V(4)…").
   - Every solution recomputes, for example:
     - task 1: thirteen halvings and 16 trisection evaluations;
     - task 3: 11/4 and 115/32, then 75.8828125 and 78.86376953125;
     - task 4: h* = 1.145×10⁻³ with bound 1.310×10⁻⁶;
     - task 7: −8/175;
     - task 9: m = 6e⁻⁶, residuals −0.000221/+0.000134, time bounds 0.308/0.0823, crossing 4.743865;
     - task 10: 9, 1, 0, 1.53×10⁻⁵ against e⁻⁸.
2. **Process language: closed.** Zero occurrences of preserved, frozen, fixture, ledger, maintained, not rerun, "not claimed", retrieval timestamps or the series hash. The repeated "line identity retained" legend is gone.

Diagram gaps:
1. **Newton against bisection: closed.** The new figure (after the convergence inequality) plots the Newton errors 0.0858 → 1.6×10⁻¹² against the bisection radius on a log axis, with the repeated-root halving on the bisection line. The values and positions agree.
2. **Richardson and order of accuracy: drawn, but one claim is false.** NM36 now has three panels:
   - a Simpson estimate against (h/coarse h)⁴ for n = 2 → 4;
   - the same for n = 32 → 64;
   - a log–log error plot for sin on [0,π] with slopes −2 and −4.

   The values are correct (0.0709804/0.0906184 → 0.0919276; 0.146706/0.146145 → 0.146107; reference 0.146146). But the caption and the following paragraph say the 32 → 64 line "lands almost on the reference". In fact the corrected 0.146107 is off by 3.9×10⁻⁵, while the uncorrected halved estimate 0.146145 is off by only 1.4×10⁻⁶. The correction makes this pair 28 times worse, which is visible in the drawing: the diamond sits on the reference line and the amber point lies below it.

   The cause is that this peak is not yet in the h⁴ regime at these n: the Simpson error changes sign between 32 and 64. At 64 → 128 the correction is still worse (9.3×10⁻⁸ against 6.7×10⁻¹¹).

   **Remaining defect:** state this honestly, or demonstrate the line with a pair in the asymptotic regime. For sin on [0,π], 4 → 8 has fine error 2.7×10⁻⁴ and corrected −1.7×10⁻⁵, sixteen times better, and that function is already the one in panel three.

Minor findings:
- **Axis-title clipping at 768 px with 200% text: closed.** Titles are now HTML, and the out-of-box scan reports 0 at every layout.
- **Lane drawings: closed.** The drawings now use named lanes (numbers/tolerance/error/radius E, k = 0…10, bracket/80% span/visit/kept, below/straddles/above) instead of numeric ticks.
- **Volume interval: closed.** It is neutral grey with a "V̂ ± E" lane and a labelled target.
- **Duplicate headings: closed.** Each heading text now appears once.
- **NM04: closed.** It now labels model, data, interpolation and rounding on the rate curve itself.
- **Not checked:** the purple/violet vocabulary entry is in `visual-vocabulary.md`, outside lesson source.

Regression check:
- No SVG overlaps or out-of-box text at any layout, no page-level overflow, and no console or page errors. Tables and display equations still scroll inside labelled wrappers at 390 px and at 768 px with 200% text, as before.
- **Lab extremes, remaining minor defects:**
  - **Derivative lab at small steps (verified at e = 12, 15 and 16; the field allows 1–20).** The readout prints both samples as "x=1" with values to 8 digits, then "(−0.42073549 + 0.42073549) / 1.00000e−12 = 0.54029003". At e = 15–16 it prints the same pattern with 0.55511151. On screen the arithmetic is 0/h = 0.54, so the readout hides the very cancellation the section teaches. The local curve also prints the identical tick labels 0.8414709848079 at both ends, cut at the left edge. At e ≥ 17 the lab correctly refuses ("sample coordinates coincide").

    Fix: show the sample coordinates and stored values at full precision (17 significant digits), or print the stored numerator f(x+h) − f(x−h) in exponent form, whenever 8 digits make them look equal.
  - **Newton lab, starting input 1e8.** The tangent runs past the plot's lower edge, and the S1 label overlaps the P marker. This is cosmetic.
  - At 768 px with 200% text, the "Newton" and "rounding" labels touch their curves in the new Newton-against-bisection figure and in NM04.

Closure verdict: remaining defects. One is material: the NM36 32 → 64 claim that the Richardson correction lands almost on the reference, when it is 28 times worse than the uncorrected estimate. One is minor: the derivative-lab readout's 8-digit cancellation display at small steps. Everything else is closed.

Closure follow-up (same day, after the coordinator's closure review):
- **Material, NM36:** the claim that the corrected n=32→64 peak line "lands almost on the reference" was false. The corrected value 0.146107 is off by 3.9×10⁻⁵, while the plain 64-subinterval estimate 0.146145 is off by only 1.4×10⁻⁶. The second panel is now sin on [0,π] with Simpson at 4→8: errors 4.6×10⁻³ and 2.7×10⁻⁴, a ratio of about 17, and the line lands at 1.999983, error 1.7×10⁻⁵. The prose now states plainly that at 32→64 the peak is not in the h⁴ regime: its errors shrink by about 400 and change sign, so the correction makes the estimate worse. The lead, walkthrough and caption were rewritten to match. `practice-recompute-r4.py` now has 28 checks and recomputes both statements. The leak check still passes, and no practice task uses these cases.
- **Minor, derivative lab:** when the exponent is above 6, the samples, products and x labels print with 17 significant digits, and the readout shows the stored numerator. At exponent 14 it reads (−0.42073549240394553 + 0.420735492403951) = stored numerator 5.44009e-15.
- **Cosmetic, Newton lab:** the tangent is drawn only inside the plotted rectangle (checked from a start at 1e8). Very long y-tick labels move into the HTML axis title, and e-notation ticks are now shown as ×10ⁿ.
- After a rebuild, `runtime-conformance-r4.cjs` (77 screenshots) reports 0 clipped labels and 0 overlaps in all layouts and sweeps.

## Closure recheck (2026-10-21)

Reviewer: independent closure reviewer (replacing the interrupted one), against the production build at http://localhost:4795. Scratch: `conformance/closure/num/` (`scan.txt`, `text.txt`, `rich.py`, `nm36-*.png`, `ext.cjs`, `ext-desk.txt`, `ext-z768.txt`, `ext-*-N.png`).

Verdict: **ACCEPT.** The material NM36 defect is closed; two cosmetic items remain (below), neither blocking.

- **NM36 (material): closed.** The second panel is now sin on [0,π] with Simpson at 4 → 8: 2.00456 / 2.00027 → 1.99998, reference 2, y range 1.999–2.0055 with the corrected square just below the dotted reference. Python `-B` (`rich.py`) recomputes errors 4.56×10⁻³ and 2.69×10⁻⁴ (ratio 16.9), corrected 1.999983131 (error −1.69×10⁻⁵); the peak 2 → 4 values 0.0709804/0.0906184 → 0.0919276; and the peak 32 → 64 statement in the prose (error ratio −400.8, a sign change; corrected 0.146107 further from 0.146146 than the plain 0.146145). The caption, lead and walkthrough now match the drawing, and the false "lands almost on the reference" claim for the peak is gone. Log–log panel values (trapezoid/Simpson at n = 128, 256; axis 0.301–2.41) agree. No practice task uses either Richardson case.
- **Derivative lab readout (minor): closed.** At exponents 12, 14 and 16 the samples print at 17 digits and the readout shows the stored numerator, e.g. e = 16: (−0.4207354924039482 + 0.42073549240394825) = stored numerator 5.55112e−17 / 1.00000e−16 = 0.55511151; e = 14 matches the fixer's quoted values. Both recomputed in binary64. e ≥ 17 still refuses.
- **Newton tangent (cosmetic): closed.** From start 1e8 the tangent is clipped to the plot at 1280 and at 768/200%; S1, P and the tick labels no longer collide.
- **Regression scan:** 0 overlaps, 0 out-of-box SVG text, no page overflow, no console errors, no `undefined/null/NaN/Infinity` at 1280, 390 and 768/200%; only code identifiers in the raw-notation scan. A 36-state lab sweep (every numeric field to extremes and invalid values) at 1280 and at 768/200% shows no out-of-box marks and no bad readouts.

Remaining (minor, non-blocking):
1. Derivative lab at e = 16: the local-curve title reads "plotted from 0.8414709848079 to 0.8414709848079" and both x ticks read "1" although the left sample is 0.9999999999999999. The readout below is correct, so the cancellation is no longer hidden, but the title/ticks could use the same 17-digit formatting.
2. NM36 third panel at 768 px with 200% text: the "slope −4" label is partly covered by the Simpson squares at n = 128/256 (`nm36-z768.png`, crop `nm36-z768-loglog.png`). Move the label left/below the line.

Closure minor-items recheck (2026-10-21, independent reviewer, production build; 1280, 390 and 768 with 200% text). Verdict: **both listed items closed, but one minor regression was introduced by the derivative-lab fix.**
- **Derivative lab at e = 16: closed.** With central first-derivative samples, the x ends print "0.9999999999999999" and "1", and the y title reads "plotted from 0.8414709848078964 to 0.8414709848078965". At 768/200 % the x range moves into the axis title ("sample coordinate x; plotted from 0.9999999999999999 to 1"). Boundary ends are 1 and 1.0000000000000002, and x = 0 gives ±1.24×10⁻¹⁶. The readout is (−0.4207354924039482 + 0.42073549240394825) = 5.55112e−17 / 1e−16 = 0.55511151. Forward, second-difference and x = −3 cases at e = 16 correctly refuse. There are no NaN/undefined values and no console errors over 36 lab states per layout.
- **NM36 "slope −4": closed.** The label sits left of the Simpson line and clear of every square at all three layouts (`r3/num/nm36-loglog-*.png`, `zoom-slope4.png`).
- **Regression (minor), derivative lab at 390 px.** At e = 14–15 (forward 14 and 15, central 15, second 15, boundary 14 and 15), the two x end ticks print in full precision and overprint each other, for example "0.9999999999999988" over "1.0000000000000013" (`r3/num/phone-e15-e16.png`, `nmlab.txt`). Before the fix both ticks read "1", so this overlap is new. It does not occur at 1280 or 768/200 %. The cause is in `NumericalDrawingPrimitives.jsx` ticks: `tickWidth` (0.5 × 0.875 em per character) underestimates these digit strings, so neither the stagger test nor the into-title test fires. Fix: estimate the stagger with the same 0.62 em per character used by `xTicksInTitle` (or measure the text), so that wide ends either stagger or move into the axis title.
- The regression scan of the static page reports 0 overlaps, 0 labels out of bounds, no page overflow and 0 console errors at all layouts. Evidence: `conformance/closure/r3/num/`, `r3/nmlab.cjs`, `r3/slope.cjs`.


Closure follow-up (2026-10-21, independent reviewer, production build at http://localhost:4795). Verdict: **x-tick regression closed; the widened estimate introduced a new minor y-tick regression.**
- **Derivative lab at 390 px: closed.** The 114-state sweep (`r3/nmlab.cjs` → `conformance/closure/r4/num/nmlab.txt`, screenshots `r4/num/nm26-*.png`, `phone-ticks.png`) covers forward, central, second and boundary modes at e = 1, 7, 12, 14, 15, 16, 17 and 20, plus x = 1e8, 0 and −3, at all three layouts. It finds 0 overlaps, 0 out-of-box labels, no bad words and no console errors. At 390 px with e = 14–15 (forward, central, second, boundary), the right end tick now drops a line below the left one, e.g. "0.9999999999999988" above "1.0000000000000013".
- **New regression (minor), y ticks moved into titles.** `tickWidth` (now 0.62 em per character) is also used for `yTicksInTitle`. Two static plots lose their numeric y-axis ends at every layout; their range now appears only in the HTML title:
  - `.nm-plot` #29, "exact conceptual f−10¹²; plotted from 0.99997 to 1.00003";
  - #45, "discharge (ft³/s); plotted from 0 to 1.00×10⁴".
  Before this change both drew SVG ticks (`num/text.txt`, lines 703 and 989). The measured widths (`r4/num/ymeasure.cjs`, `getComputedTextLength`) show the ticks fit: 54–55 px against 58 px of tick room at 1280 and 390 px, and 107–111 px against 115 px at 768/200%. Screenshot: `r4/num/yplots.png`. Fix: keep the wider estimate for the x stagger and into-title tests only. For the y test, measure the tick text, or use the old 0.5 em per character, so these two plots keep their y ticks.
- The static-page scan otherwise reports 0 overlaps, 0 out-of-box labels, no page overflow and 0 console errors. The phone and 768/200% scrollers are the existing table and equation scroll wrappers.

Closure recheck of the y-tick fix (2026-10-21, independent reviewer, production build at http://localhost:4795; 1280, 390 and 768 px with 200% text). Verdict: **CONFIRMED.**
- **Y ticks on plots #29 and #45: drawn again at all three layouts.**
  - Neither y title contains "plotted from" any more: they read "exact conceptual f−10¹²" and "discharge (ft³/s)".
  - Both SVGs carry their y-end ticks: 0.99997/1.00003 and 0/1.00×10⁴.
  - The tick labels sit inside the drawing and left of the axis. At 390 the "1.00×10⁴" tick starts 1 px inside the left edge.
  - Screenshots: `conformance/closure/r6/num/yplot-{desk,phone,z768}-{29,45}.png` (`y.cjs`).
  - No static plot's y title says "plotted from" at any layout. The lab plot still moves its long 16-digit range into the title, as intended.
- **X-tick fix at 390: holds.** The 36-state derivative-lab sweep per layout (`r3/nmlab.cjs` → `r6/num/nmlab.txt`) gave 0 overlaps, 0 out-of-box labels, no bad literals and 0 console errors. At 390 with e = 14–15 the right tick still drops below the left one (`r6/num/nm26-phone-11.png`).
- **No other regression.** The static scan (`r6/num/scan.txt`) found 0 overlaps, 0 out-of-box labels, 0 page overflow and 0 errors. The raw-notation hits are the same 32 programme names as before. The scroller counts and classes (14 at 390, 26 at 768@200%, all `neural-equation`, `neural-table-scroll` and `nm-table-scroll`) match the earlier scans.
