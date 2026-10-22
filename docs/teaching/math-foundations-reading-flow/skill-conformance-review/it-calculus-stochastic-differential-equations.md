# Itô Calculus & Stochastic Differential Equations — skill-conformance review

Reviewed: 2026-10-19, source as of commit 189457cd plus working tree (lesson files unmodified). Reviewer: independent.
Verdict: material improvements (two narrow practice-leak fixes; the teaching and drawings are of reference quality)

Evidence: rendered page at http://localhost:4795/learn/topic/it-calculus-stochastic-differential-equations (route file `src/learn/data/topics/ito-calculus-stochastic-differential-equations.jsx` → `ItoReadingLesson.jsx`, `ItoReadingLater.jsx`, `Ito*Drawings.jsx`).
- All 61 top-level figures/labs were captured at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}` and inspected as contact sheets.
- Further checks: reading-order text extraction, an SVG text overlap/out-of-box scan, a raw-notation scan, a per-figure internal-scroll count and a console-error check at all three layouts. A Playwright drive of the D05/D08 increment editor was used for the leak test.
- Python `-B` recomputed the fan band, GBM quantiles, OU law, the J/ΔW coupling, Wong–Zakai factor, exact EM/Milstein RMS and bias at n=16, the OU kernel/backward answer, the double-well density, Girsanov weights, the VP corruption, p_T, the voltage SD and the bridge-crossing probability.

Scratch: `conformance/batch10/ito/`.

## Material findings
1. [D] Practice 2 ("Three sums without a loop": increments 1/4, −1/2, 1) is answered on the page (review checklist item 15).
   - The D05 editor (`ItoFoundationDrawings.jsx:188`) is a free `NumberField` with range [−2, 2]. It shares state L2 with the tagged-sum figure D08.
   - Entering 0.25, −0.5, 1, 0 makes D08 print "left −0.375, right 0.9375, symmetric 0.2813. Right minus left is always Q = 1.3125". A zero fourth increment changes none of the sums, so this is the complete answer.

   Fix: use values the editor cannot represent. For example, use five increments, or include a value outside [−2, 2] such as 3. Alternatively, ask for a quantity no lab prints, such as the sums for T = 2 with the corresponding ½(W² − T) comparison.
2. [D] Practice 11 ("Two separate repairs") is answered in the body and in a figure label. Its own context is the voltage example in section 10.
   - The paragraph under "A noisy subthreshold voltage" (`ItoReadingLater.jsx:145`) says that η is in mV per √s and that "changing the time unit rescales it by a square root". It also says that "a threshold-and-reset rule … makes a different process".
   - The D52 label reads "threshold → reset: a different process" (`ItoProbabilityDrawings.jsx:180`).
   - The worked solution (`:188`) repeats exactly these two points.

   Fix: transfer the diagnosis to a different system the body does not discuss. One option is a GBM price simulator switched from years to trading days that also floors the price at a barrier: rescale σ by √(1/252), and the floor is a reflecting boundary that changes the law. Alternatively, remove the two sentences and the label from the application, which is the weaker option.

## Diagram and illustration gaps
None material. Each core idea is drawn before it is used:
- one noisy step on a ruler and the √h variance tiles (D01–D02), the four-step trace and the 24-path fan (D03, D59);
- the before/after-shock filtration trees (D04);
- increments with their squares, the Brownian path with left and right tags, and Q on nested grids (D05–D07);
- the w² telescoping split and the tagged-sum rectangles (D08–D09), and the conditional midpoint law (D10);
- the adapted coefficient, isometry areas and stopping (D11–D12);
- the parabola curvature gap and the Taylor-order slopes (D13–D14), log/|x| curvature and the kink (D15);
- the clock/curvature bar budget (D16), coefficient rows, C⊙Hessian cells and the covariance ellipse (D17–D19);
- the GBM log ruler, lognormal law, exact path and mean-vs-typical rates (D20–D23);
- OU forces, law, stationary balance and the J/ΔW coupling (D24–D28);
- the three convention paths, Wong–Zakai interpolants, the multi-driver correction vector, strong vs weak, Picard iterates and blow-up;
- EM and Milstein rulers, fine-to-coarse increment grouping, coupled solver paths and the positivity failure;
- the B[state, driver] product, the paired-error picture and the multiplier moments;
- the exact error curves, the Monte Carlo interval rows, the stability plane and the ms/as rates;
- the generator bars and the Fokker–Planck products, the OU kernel plane and the backward answer;
- Langevin potentials, ULA bias, Girsanov tilt and its per-increment split;
- the voltage ruler, the VP corruption, the probability-flow field, the generation lab and the bridge crossing.

Minor, optional additions:
1. Section 6, Lévy area (prose only: "the signed area ½∫(W₁dW₂ − W₂dW₁)"). Draw one short planar (W₁, W₂) path with its chord from start to end. Shade the signed area between path and chord, using two hatch patterns for + and −. Beside it, show a second path with the same endpoints and a different area. This would make "the increments alone do not determine it" visible.
2. Section 8, commutative noise (one parenthetical sentence). Draw two diffusion columns as arrows at a point, then apply kick-1-then-kick-2 against kick-2-then-kick-1 and show the endpoints coinciding or not. This is optional because the multi-driver Milstein route is explicitly out of scope.

## Minor findings
1. [E] Raw `_`/`^` notation reaches learners in SVG labels and HTML text. Use subscript glyphs or `InlineMath`, and superscripts as elsewhere on the page:
   - D16 bars: "f_t = −3x", "curvature ½f_xx", "f_x = 3x²−3t";
   - D20: "σW_T = 0";
   - prose "W_T = 0", "log X_T", "E[g(X_T) | Xₜ = x]";
   - D28 and the D27/D28 legends: "v_J";
   - D23 axis labels: "mean e^(μt)", "median e^((μ−σ²/2)t)";
   - the D24 label "weight e^(−θ(1−s))";
   - the section-10 choice "exact p_T" and the label "flow from x_T = 0";
   - the Girsanov axis "endpoint w = W_T".
2. [E] At 768 px with 200% text, 46 of the 61 figures scroll sideways inside their frame, each with a "This drawing scrolls sideways…" note. The labels stay legible and no page-level overflow occurs (document width = viewport at all three layouts). However, multi-panel drawings such as the D59 generation lab (legend and axis title cut at first view), D07/D09 and the two-panel D15/D22/D53 are not recomposed into stacked panels, as visuals-and-labs.md "Plan label size for text zoom" asks. Stack the two-panel figures at narrow widths first.
3. [C] The voltage paragraph says "A threshold-and-reset rule (coral)", but D52 paints that arrow and label in muted grey (`ItoProbabilityDrawings.jsx:180`, `c={C.muted}`). Grey is what the visual vocabulary requires for boundary marks ("coral only for curvature"), so correct the prose rather than the drawing.
4. [D] Practice 7, first half: setting θ = 1, η = 1 in the D26 stationary lab prints the stationary variance 0.5, and its second half (why J ∝ ΔW fails) restates the D28 caption. Ask for the variance at a specific time from a non-zero start, and for the correlation at a changed θh.
5. [B] Practice 14 (W² − t martingale) repeats the method of the worked cubic example (zero drift plus finite coefficient energy) on a simpler function. Consider W⁴ − 6tW² + 3t², or ask for a function where formal zero drift fails the energy condition.
6. [C] In D28 (J against ΔW) the claimed feature is that J sits off the conditional-mean line. At the default, the residual (SD 0.037) is barely perceptible beside the shortcut line. The readout carries the point, but a magnified inset of the residual segment would let the figure show it.

## Verified clean
- Coverage: all ten blueprint outcomes are taught with traced cases. These include predictable/progressive and square-integrable hypotheses, the local martingale vs true martingale distinction, Wong–Zakai conditions and the Kupferman–Pavliotis–Stuart caveat, strong/weak solution vs strong/weak error, and generator/forward/backward with boundary flux.
- Numbers recompute:
  - fan band [−0.268, 2.868]; GBM median 0.5488, mean 1.4918, 5%/95% 0.0536/5.6191; OU 0.5518/0.2767;
  - c = 0.216, v_J = 0.188, J = 0.146621, shortcut 0.173434, correlation 0.996277; e^0.64 = 1.896;
  - exact EM RMS 0.117938, Milstein RMS 0.036345, bias −0.00731908 at n=16; OU kernel u = 0.5677; double-well 0.186/0.507;
  - tilt weights 0.634/0.946/1.411; VP 1.2131/0.6321; p_T ≈ N(0.27, 0.99); voltage SD 0.2 mV; bridge e^(−2) = 0.1353.
- Colour vocabulary holds:
  - amber marks the tracked state or result, pale the drift/reference and dashed blue the noise;
  - the switch to "blue = EM" in solver figures is announced locally;
  - coral is used only for second-order terms (squares, curvature gap, Milstein correction, ½b²p, the Stratonovich correction vector), and nothing is green or olive.
- No SVG text overlaps at desktop or 390 px beyond intended axis/tick contacts. The flagged contacts at 768/200% are tick numerals against axis titles inside scrolling drawings, and remain readable on inspection. There are no console errors and no page-level overflow.
- Labs start with live results, have no prediction gates and keep controls directly under their drawings. Stochastic labs keep a fixed seed with a separate explicit "Next path"/"Run" action. The in-body check is a plain question plus a disclosure.
- Scratch and library routes are taught: hand vector EM against `sdeint.itoEuler(dW=…)` on supplied increments, with the [state, driver] shape drawn. All 18 practice tasks have hints and explained solutions, and a practice programme covers 12–18.

## Corrections (author, 2026-10-20)

Lesson files changed: `ItoReadingLesson.jsx`, `ItoReadingLater.jsx`, `ItoReadingShared.jsx`, `ItoReadingPrimitives.jsx`, `ItoFoundationDrawings.jsx`, `ItoLawDrawings.jsx`, `ItoNumericDrawings.jsx`, `ItoProbabilityDrawings.jsx`, `ito-reading.css`, and `public/learn-assets/ito-calculus/ito_transfer_practice.py` (+ its regenerated `.stdout.txt`, run with `python -B`). Models and data files are unchanged.

Material findings
1. Practice 2: new object and numbers — a data logger's five increments 1/2, −1, 3/2, 1/4, 3/4 on steps of 0.4 (T = 2). Recomputed with exact fractions: W = 2, Q = 33/8, left −1/16, right 65/16, symmetric 2, ½(W² − T) = 1. The D05 editor holds four increments, so the task's inputs cannot be entered; D10's −½T uses T = 1 only.
2. Practice 11: moved to a GBM price simulator (μ = 0.08, σ = 0.3, X₀ = 60) switched to 252 trading days that floors prices at 50. Answers: 0.08/252 ≈ 0.000317 per day, 0.3/√252 ≈ 0.018898 per √day (dividing by 252 gives a one-year log variance ≈ 0.000357 instead of 0.09); the unfloored one-year 5th percentile 60·exp(0.035 − 0.3·1.6449) ≈ 37.94 lies below the floor, so the lognormal law no longer applies. The voltage paragraph and D52 label stay; they no longer state this task's answer. μ = 0.08 is not on the D22 slider grid.

Minor findings
1. Notation: a shared converter (`scripts`/`rich` in `ItoReadingPrimitives.jsx`) renders `^(…)`, `^x`, `_x`, `_{…}` as real superscripts/subscripts in prose, hints, solutions, table cells, keys, readouts, option buttons (`<sup>/<sub>`) and SVG labels (raised/lowered `tspan`s). Accessible names were rewritten with exp(·) and words. Also fixed: eleven literal `&lt;`/`&gt;` entities that rendered as text inside JS strings.
2. 768 px with 200% text: `Svg` now chooses, by measured column width, between the wide composition, a narrow 290-unit recomposition (`narrow` render function; plots narrowed, ruler/legend labels shortened or moved to stacked rows, two-panel figures D04/D07/D12/D15/D18 and the D16 bars restacked vertically, D08 copies stacked as rows) and stacked panels (D21, D30, D31, D46, D51, D55, D56, D58). D19 and D28 were redrawn at 290 units. The "scrolls sideways" note and its CSS were removed. Result: 0 of 61 figures scroll at 768/200%, 1280 and 390.
3. Voltage paragraph now says "(the grey dashed arrow)"; D52 stays grey per the visual vocabulary.
4. Practice 7: a room temperature error dX = −1.5X dt + 1.8 dW from X₀ = 3: mean 3e^(−0.75) ≈ 1.4171, variance 1.08(1 − e^(−1.5)) ≈ 0.83902, stationary 1.08; exact steps h = 2.5 (θh = 3.75): c ≈ 0.65099, v_J ≈ 0.33315, correlation ≈ 0.7133, residual variance ≈ 0.16363. Unreachable: m₀ ≤ 2, η ≤ 1.2, θh ≤ 3 in D27/D28 (the correlation depends on θh only).
5. Practice 14: now asks for a, b making W⁴ + a·tW² + b·t² drift-free (a = −6, b = 3) and the energy E∫(4W³ − 12sW)²ds = 24T⁴; added as T14 in the practice programme.
6. D28: a magnified, equal-scale inset (about ×15 at the default) shows the conditional-mean point, the residual to J and the shortcut point; key and caption name it.

Extra defects found while sweeping: D01 (a, b from D02), D07, D08 and the D34/D35 ruler drew marks outside their drawing at control extremes; their domains now adapt. D13 at b = 0, D22 at σ = 0/large top, D23, D25, D49 at τ = 0, D50 at c = ±1 (P/Q labels moved to the key), D10, D17 and D19 at ρ = ±1 had stacked labels; fixed. Axis titles moved 6 units lower to clear tick numerals.

Checks (scripts in the topic folder unless noted)
- `check-practice-leaks-r5.cjs`: searches tasks 2, 7, 11, 14 answers/setup phrases in the rendered body and every programme output (except the practice solutions file) and checks lab ranges from source — passes.
- `check-models-r3.mjs` — passes (models unchanged).
- Scratch (session, not retained): rendered scan at 1280, 390 and 768/200% — 0 scrolling figures, 0 scroll notes, 0 raw `_`/`^`/TeX/entities, 0 undefined/NaN words, 0 label overlaps or out-of-box labels, 0 console errors; full slider sweep (min/max of every slider, D05 editor ±2 per interval, all choice buttons) at 1280 and 768/200% — 0 findings. All 61 figures were captured at the three layouts and inspected on contact sheets.

Open: none in this scope. The 290-unit narrow labels are slightly smaller than the reader's 200% prose but at the reader's label size (0.8125 rem); `check-programmes-r3.py` was not rerun because it rewrites the frozen r3 receipt — the practice programme was executed directly instead.

## Closure

Checked: 2026-10-20 against the fresh production build at http://localhost:4795, closing the fixer round for this topic.

How it was checked:
- All 61 figures/labs were re-captured at 1280×900, 390×844 and 768×1024 with 200% root text and looked at.
- A fresh SVG overlap/out-of-box scan, internal-scroll count and console/page-error check were run. The rendered learner text was scanned for raw `_`/`^` and literal `undefined`/`null`/`NaN`/`Infinity`.
- All 40 range controls were swept to both endpoints at 1280 px and at 768 px with 200% text, and the extreme states were looked at.
- The new practice tasks were checked against every reachable lab state and against the body text. Their solutions were recomputed with Python `-B`.

Scratch: `conformance/batch10/closure/`.

Material findings:
1. **Practice 2: closed.** It now uses five increments (1/2, −1, 3/2, 1/4, 3/4 over T = 2). The D05/D08 editor holds only four intervals, so no lab state reproduces it. The solution recomputes: W = 2, Q = 33/8, left −1/16, right 65/16, symmetric 2.
2. **Practice 11: closed.** It is now a GBM price simulator converted to trading days with a floor at 50. The voltage paragraph no longer pre-answers it, and no lab has μ = 0.08. The solution recomputes: σ_day = 0.3/√252 = 0.018898, the wrong version's log variance ≈ 0.000357, and an unfloored 5th percentile of 37.94 < 50.

Minor findings:
- **Raw notation: closed.** The text scan finds no raw `_`/`^` outside TeX, code and filenames. Learner text and SVG labels now show f_t, W_T, v_J, p_T and the exponentials as real sub- and superscripts, and no `undefined`/`NaN`/`Infinity` appears.
- **Internal scrolling at 768 px with 200% text: closed.** No figure now scrolls internally (it was 46 of 61) and the figures are recomposed into stacked panels. Only display equations still scroll inside `ito-equation` wrappers, as before.
- **Voltage colour: closed.** The text now reads "(the grey dashed arrow)", matching the drawing.
- **Practice 7: closed.** The new room-temperature case (θ = 1.5, η = 1.8, X₀ = 3, h = 2.5) is outside every lab range (η ≤ 1.2, m₀ ≤ 2, h ≤ 1). Its solution recomputes: mean 1.4171, variance 0.83902, correlation 0.7133, residual 0.16363.
- **Practice 14: closed.** It is now W⁴ + a·tW² + b·t². The solution recomputes a = −6, b = 3 and energy 24T⁴.
- **D28: closed.** The ×15 inset makes the residual visible beside the shortcut.

Regression check:
- No page-level overflow at any layout, no console or page errors, and no SVG overlaps at 1280 or 390 px.
- At 768 px with 200% text, the overlap scan flags many label/tick contacts inside the recomposed figures. On inspection almost all are axis titles and ticks touching, and are readable. Two remaining blemishes:
  - In D14 (Taylor orders) and D23 (mean/median rates), end-of-line labels sit on their curves at that zoom.
  - In D20, the dashed arrow crosses "exp(−0.6) = 0.5488116".
- Lab extremes: in the D22 lognormal-law lab at 768 px with 200% text, setting volatility σ = 0 or time T = 0 clips the right panel's "point mass …" label at the drawing edge. At 1280 px, T = 4 leaves the density's tall spike near 0 cut at the top of the plot. That cut is acceptable for a density, but a "density continues ↑" mark would be honest.

These are minor and non-blocking.

Closure verdict: ACCEPT. All material findings are closed. The D22 point-mass label clipping at 768 px with 200% text is the one new defect, and it is minor.

Follow-up (2026-10-20, after acceptance): D21 at σ = 0 or T = 0 now prints the point-mass label as two short lines on whichever side of the mass has room, inside its panel; D14 curve labels run parallel to their own line just above it; D23's mean and median labels sit above the rising curve and below the falling one at t = 2. Rebuilt and rechecked: rendered scan and full sweep clean except D14's rotated labels, whose axis-aligned boxes intersect while the glyphs are separate (inspected at 390, 1280 and 768/200%); `check-practice-leaks-r5.cjs` passes.

## Closure recheck of the follow-up minors (2026-10-21)

Reviewer: independent closure reviewer (replacing the interrupted one), against the production build at http://localhost:4795. Scope: only the post-acceptance follow-up. Scratch: `conformance/closure/ito/` (`z-sig-0.png`, `z-T-0.png`, `z-pair.png`, `p-sig-0.png`, `d-T-*.png`, `shots/`, `d14-d23-z768.png`, `d14-zoom.png`, `phone-trio.png`, `law-z768.png`, `scan.txt`).

Verdict: **ACCEPT** (stands).

- **Lognormal-law lab point mass (D21 in the follow-up, "D22" in the closure): closed.** At 768 px with 200% text, σ = 0 prints "point mass / at 1.4918" and T = 0 prints "point mass / at 1" as two lines left of the mass, inside the panel; also clean at 390 px. At 1280 px, T = 0 and T = 4 render without clipped labels.
- **D14 (Taylor-order log–log) at 768/200%: closed.** The labels |ΔW| ∝ h½, (ΔW)² ∝ h, h·ΔW ∝ h¹·⁵ and h² run parallel just above their own lines and do not sit on any curve. The scan's two overlap hits there are the rotated labels' axis-aligned boxes; the glyphs are separate (`d14-zoom.png`).
- **D23 (mean/median rates) at 768/200%: closed.** "mean e^{μt}" sits above the rising dashed curve and "median e^{(μ−σ²/2)t}" below the falling one, both clear.
- **Regression scan:** no page overflow, console errors, raw notation or `undefined/null/NaN/Infinity` at 1280, 390 and 768/200%. Only display equations scroll. At 768/200% the scan flags a few labels a few pixels past their SVG box (the default lognormal panel's quantile labels, the barrier figure's ticks). The screenshots show them fully drawn and unclipped, so this is not a defect.

Remaining: none.
