# Complex Numbers, Fourier & Laplace Transforms — skill-conformance review

Reviewed: 2026-10-19, source as of commit 189457cd plus working tree (lesson and figure files unmodified). Reviewer: independent.
Verdict: material improvements

Evidence: rendered page at http://localhost:4795/learn/topic/complex-numbers-fourier-laplace-transforms. Per-figure captures of all 58 figures and labs at 1280×900, 390×844 and 768×1024 with `html{font-size:200%}`, plus a geometry and text scan (scratch `conformance/batch13/complex-numbers-fourier-laplace-transforms/`, contact sheets `conformance/batch13/sheets/cx-desk-*.png`). Python `-B` checks in `conformance/batch13/cx.py` and by hand.

## Material findings
1. [C] Curves and arrows are identified only by colour names in captions, not labelled where they appear. In most multi-series drawings the learner has to decode “gold”, “cyan”, “rose” and “violet” from a paragraph below the figure. Examples:
   - F02 `ComplexArithmeticLab`: z, w and the result are three unlabelled arrows; the caption reads “Gold is z=1+2i; cyan is w; rose is the current result”.
   - F07 `RealFrequencyPairFigure`: c₁, c₋₁, c₃ and c₋₃ are unlabelled.
   - F08 `PhasorSynthesisLab`: the 2 V and 1 V circles and the three waveforms are unlabelled.
   - F09 `DelayVersusPhaseFigure`; F13 `FiniteProjectionFigure` (original, retained, residual and q are distinguished only by colour); F19 `TransformObjectsFigure` (nine unlabelled panels); F25/F27 (DFT contribution arrows); F41 `FrequencyResponseLab` (input versus filtered arrows); F53 (three pole modes).

   Fix: put short labels at arrow tips and curve ends (z, w, zw; c₁, c₋₁, c₃, c₋₃; “x”, “P_K x”, “residual”; “1 Hz in/out”, “3 Hz in/out”), and give each stacked panel a one-line title naming its object. Keep colour as the secondary cue.
2. [D] Practice 5 answer leak. The F14 caption (`SquareWaveCoefficientFigure`) says “Assigning 7 at the jump changes one point and leaves every integral unchanged”, and the top panel plots the value 7 at t=0. Practice 5 (`…jsx:383`) asks exactly this: “Assign the square wave value 7 at t=0 … What do the coefficient integrals … do?” Fix: change the practice's assigned value and question (for example, assign −3 and ask about the partial sums at t=1/2), or remove the assignment from the caption and drawing.
3. [C] The recorded ECG spectrum (F38 `RecordedSpectrumFigure`). The data have no mean removal or detrending, so the 0 Hz bin, 1.387 mV²/Hz, makes both the full 0–180 Hz and the 0–30 Hz panels read as a single spike with a flat line. The prose promises a comparison of the full range with the marked 0–30 Hz detail, and nothing in the spectrum is perceptible beyond DC. This is the skill's named failure case of a dwarfing value on a linear axis. Fix: use a log-density axis (10⁻⁶–10¹ mV²/Hz) for both panels, or mark the DC bin and draw the panels on a scale that excludes it.

## Diagram and illustration gaps
1. Phasor synthesis as chained arrows (core idea of section 2). Currently F08 draws the 2 V and 1 V arrows on two separate circles and the waveform on a separate plot; the sum is only in the readout. Proposed drawing, inline before `PhasorSynthesisLab`: the 2 V arrow from the origin with the 1 V arrow attached at its tip, both labelled with their current angles (2πt and 6πt+π/2). The tip's horizontal projection is drawn as a dotted line down to the time axis, where the waveform x(t) is traced as the cursor advances, with the tip point and waveform point sharing an outline. This is the field's canonical picture of “sum of rotations, then take the real part”.
2. The DFT matrix as rotating clock hands (section 6). Currently F24 `RootOfUnityMatrixFigure` is a 4×4 table of text entries (“1+0i”, “0−1i”, …) plus two arrow panels. Proposed drawing: a 4×4 cell grid with rows k=0…3 and columns n=0…3, each cell holding a unit dial with its hand at angle −2πkn/4. Row 1 is outlined and its hands are multiplied by x=[1,2,0,−1], tying it to the contribution arrows in `FiniteFourierLab`.
3. (minor) Convolution flip-and-slide (section 9). `ConvolutionBoundaryLab` shows stems with a reversed kernel. A static three-row strip before it would help: x[j] on top, h[n−j] reversed and shifted beneath it for n=0…4, and the products summed into y[n], with the linear and circular wrap shown side by side.

## Minor findings
1. [E] `ComplexTransformsDrawings.jsx:48` draws the plot frame as `<path d="M left,top V bottom H right" className="cx-axis">` with no `fill:none`. Every Cartesian plot on the page therefore shows a spurious dark triangle from the top-left to the bottom-right corner (for example, the F06 crop at `conformance/batch13/cxF06crop.png`). In a lesson where shaded regions mean signed areas and densities, remove it with `fill:none`. The right-end tick label “1” is also clipped in several plots (F06, F10).
2. [B] Reading-flow seams where a lead sentence ends in a colon but the formula comes several blocks later. At `:145`, “defines the continuous Fourier transform and inverse by:” is followed by an unrelated paragraph and F19 before the MathBlock. At `:176`, “We use an unscaled forward transform and a 1/N-scaled inverse:” is followed by prose, F24 and the lab before the formula. Move each MathBlock directly after its colon sentence, or rewrite the lead.
3. [E] Raw notation in learner text: `:108` and `:110` “P_K x”; example interpretation text “y=1+2e^(−2t)”, “e^(−s)/s²”, “t e^(−t)”, “e^t” (rendered example prose). Use subscripts and superscripts.
4. [E] Label overlaps flagged at all layouts and confirmed in screenshots: in F54 “zero +1” overlaps “Re”; in F57 “ROC outside dashed circle” overlaps “Im” and the “1.8” tick.
5. [C] F02 uses a fixed ±12 plane so that division results fit, which makes z=1+2i, w=2−i and zw=4+3i short arrows near the origin. Use ±6, which still contains every result at the default and slider extremes, or scale to the active operation with a labelled extent.
6. [D] Practice 9's numeric part, “0.5 V²” for the 5.5 Hz periodic-Hann fixture, is shown directly by `SpectralNormalizationLab`'s readout (F36, “density sum × spacing 0.5”). The main ask, the formula, is not leaked; change the fixture tone or drop the number.
7. [C] F53 (`PoleModeFigure`): the ±i oscillation, amplitude 1, is drawn on the same −1.2…21 scale as the growing eᵗ mode and appears flat. Use separate panels or a symmetric log scale.
8. [E] At 768/200%, eleven drawings scroll internally (F17, F22, F24–F27, F29, F37–F39, F46; F29's bit-reversal network is 1072 px in a 411 px column). The phone layout scrolls only F17, F29 and F38. Stack F29's network above its ledger tables at narrow widths.

## Verified clean
- Coverage: the blueprint sequence is taught end to end. It runs from complex arithmetic, polar form, all roots and log branches, through phasors and delay versus phase, projection and least-squares orthogonality, Dirichlet midpoint convergence and Gibbs (8.949% of the jump), the continuous transform with L¹/L² conditions and Gaussian-kernel inversion, and the DFT/FFT (butterfly and bit-reversal), to sampling, aliasing and sinc reconstruction, leakage, padding, windows and density accounting on real MIT-BIH data, convolution and the frequency response with the start-up transient, and Laplace with ROC, unilateral 0+/0− conventions, repeated poles, impulses, RHP zeros, hidden states, the final-value conditions and the Z-transform bridge.
- Numbers recompute: (1+2i)(2−i)=4+3i; cube roots of −8i; Gibbs 1.178980; DFT [2, 1−3i, 0, 1+3i] with energy 6; yss(0)=1.3 and y(0.25)=0.829757; paired-cancellation L¹ error 0.125403; Hann accounting 0.5 V²; capstone coefficients 0.530330(1+i) and 0.1875−0.324760i, with output −0.901760 V; Practices 11 and 13 by substitution.
- Necessary conditions are kept: the ROC with sidedness; the imaginary axis must be in the ROC for a Fourier reading; the final-value theorem requires sY poles in the open LHP; fₛ>2B strictly, with the fₛ=2f sine counterexample; the inversion hypotheses; and no detrending for the Parseval accounting.
- The basic objects are drawn: the complex plane with projections, the unit circle and spiral, the root stars, the log seam, the frequency ring, the butterfly and bit-reversal network, spectral replicas, the s-plane with poles, zeros and shaded ROC, the z-plane ROC, and the hidden-state block diagram. Labs are live with no prediction gate, and their controls sit below the visuals.
- No page-level overflow and no console errors. Scratch and library routes (stdlib, NumPy, SciPy, SymPy) are explained, and every practice task has a hint and a reasoned solution.

## Corrections

Corrected: 2026-10-21 by the topic author (not independent). Figure numbers below follow this record; the corrected page inserts one new drawing before `ConvolutionBoundaryLab`, so screenshot files from F39 onward are numbered one higher (F39 is the new convolution strip). Evidence lives in the local topic folder `docs/teaching/math-foundations-reading-flow/complex-numbers-fourier-laplace-transforms/`: `check-render-r4.mjs` (+ `.json`), `check-numbers-r4.py` (+ `.json`), `check-browser-r4.cjs` (+ `.json`), `prepare-recorded-centered-r4.py`, `write-ledger-proposal-r4.py`, and per-figure screenshots `paint-r4/{desk,phone,tab200}/` at 1280 px, 390 px and 768 px with `html{font-size:200%}`.

### Material findings
1. Colour-only identification. `Plane` vectors and points and `Plot` lines, stems and dots now take labels drawn at the arrow tip or beside the curve, placed by a collision-avoiding helper (`placeLabels` in `ComplexTransformsDrawings.jsx`); colour stays secondary. Labelled: F02 z, w, zw/z+w/z/w; F03 z, i·z, t=0/1/2 s; F05 unwrapped/principal; F06 first/second/sum; F07 c₁, c₋₁, c₃, c₋₃, sum 2 V (stems labelled too); F09 c₁, delayed c₁, c₃, delayed c₃ and the three waveforms; F10–F12 Re/Im, rotations, coefficient stems; F13 x, P<sub>K</sub>x, residual, q, P<sub>K</sub>x−q, x−q; F14–F18; F19 gets a one-line HTML title per panel; F20–F23; F25 contribution arrows n=0…3 and X[k]; F27 X[k] and partner, filled Re / hollow Im stems (its caption also wrongly described gold/cyan as original/edited; corrected); F29 gold route named under the network; F30–F33, F35, F39 (x[j], h[n−j], product, y[n]); F41 a, iω, a+iω, "c, 1 Hz in", "Hc out", 1 Hz/3 Hz gain dots, input/steady output, plus panel titles; F42, F44, F47–F52, F54, F55, F57, F58. Captions rewritten to name the labels. Check: `check-render-r4.mjs` counts tag labels per view; browser sweep found no label overlaps.
2. Practice 5 leak. Practice 5 now uses a different object, point and value: a raised wave (3 on 0<t<1/2, 1 on −1/2<t<0) with −4 recorded at the half-period jump t=1/2; answers c₀=2, partial sums 2, error 6, Gibbs peak 3.178980. Hint and solution recomputed. F14 keeps its value 7. Check: leak tokens in `check-render-r4.mjs` (none outside practice); numbers in `check-numbers-r4.py`.
3. Recorded ECG spectrum. The spectra are now drawn for the mean-removed record (μ=−0.209049 mV) on a logarithmic density axis 10⁻¹¹…1 mV²/Hz, with labelled rectangular/periodic-Hann curves (M=11,520 lines, M=2,880 dots in the 0–30 Hz detail). Mean removal alone was not enough: the 0.25–0.28 Hz baseline wander still reaches 0.68 mV²/Hz against ≤0.064 mV²/Hz in 1–30 Hz, so the log axis is also needed. Data come from `prepare-recorded-centered-r4.py` → `src/learn/data/complex-transforms-recorded-centered.json` (checked against the CSV hash and a direct periodogram). The time plot shows the labelled mean; the table adds the mean-removed integrals (rectangular 0.242522150 = unaltered − μ² exactly; Hann 0.169579920) and the ledger the unaltered 0 Hz densities. The no-detrend accounting, the programme and Practice 17 are unchanged; prose says the drawn spectra alone are mean-removed.

### Diagram and illustration gaps
1. Phasor synthesis. `PhasorSynthesisLab` now draws the 1 V arrow attached to the tip of the 2 V arrow, labelled "2 V ∠ 2πt" and "1 V ∠ 6πt+φ", with a dotted drop from the tip to a time strip below (time running down) where x(t) is traced to the cursor. Tip and waveform point share a white outline. The ledger gives both angles. The separate circles were removed.
2. DFT matrix. F24 now opens with a 4×4 grid of unit dials (rows k, columns n, hand at −2πkn/4). Row 1 is outlined, and its hands multiplied by x=[1,2,0,−1] give the 1, −2i, 0, −i contributions summing to X[1]=1−3i. The text table remains as the exact-value equivalent.
3. Convolution flip-and-slide. The new `ConvolutionStripFigure` sits before `ConvolutionBoundaryLab`: linear and modulo-4 grids of x[j]h[n−j] products with the row sums y=[1,3,2,−1,−1] and [0,3,2,−1], and the wrapped cell dashed rose.

### Minor findings
1. Plot frame fill: the frame path has `fill="none"` and `.cx-axis{fill:none}`, so the triangle is gone. No tick label clips in the screenshots (browser check: no text outside its SVG).
2. Reading seams: the transform definition, the DFT definition and the butterfly formula each now follow their colon sentence directly (the colon leads were moved after F19, after `FiniteFourierLab` and after F28). Browser check: no colon-ended paragraph lacks a following formula.
3. Raw notation: P<sub>K</sub>x in prose (and the SVG uses a real subscript); the example texts now read 1+2e⁻²ᵗ, te⁻ᵗ, e⁻ˢ/s² and eᵗ; captions use e⁻ᵗ forms. The rendered-text scan (code, KaTeX and SVG excluded) found only legitimate set and operator braces (K={−1,1}, L{…}) and programme file names. `find-jsx-comma-text.mjs` is clean.
4. Label overlaps: F54 "zero +1" now sits above the zero, and F57's "ROC: outside dashed circle" sits below the plane, clear of Im and the 1.8 tick. The browser check measures every SVG text pair at all three layouts and in 760 lab states per layout. It finds no overlap.
5. F02 uses a fixed ±6 plane, and the w sliders now run over [−2,2] in steps of 0.25. All sums and products then fit (largest coordinate exactly 6). Only quotients with |w|<0.38 leave the plane. They are drawn to the edge along their true direction, labelled "z/w off scale", and their exact value stays in the readout. The reviewer's claim that ±6 holds every result at the old ±3 slider extremes was not true for multiplication or division, so the slider range was narrowed.
6. Practice 9 leak: the new fixture is N=96 at 32 samples/s, M=768, x=3cos(2π·4.3n/32) V. The answers are a 3 s period, last sample 2.96875 s, spacing 1/24 Hz, Hann integral ≈4.4999998 V² against a plain mean square of 4.496387 V². A full sweep of `windowSpectrum` states (every N, padding, window and tone a lab can reach) shows none of these values.
7. F53 now draws three panels on 0–6 s, each with its own scale and title: e⁻ᵗ, eᵗ (to e⁶≈403) and sin t.
8. Scrolling at 768/200%: tables (`Table`) now stack into labelled rows below a 34rem container width, and their headers wrap at desktop width. The browser check finds no horizontally scrolling element inside any figure at any of the three layouts (it ignores the visually hidden table head), and no page overflow. F29's network is a 360-unit SVG that scales to the column; the wide part was its ledger tables, which now stack.

### Also corrected
- F51 now draws t²e⁻ᵗ/2, which the prose already compared, with its maximum 2/e²≈0.270671 at t=2.

### Checks run
- `node …/check-render-r4.mjs`: server-renders 59 views and the page. It checks for nonfinite geometry, literal undefined/NaN/Infinity/null, raw notation in view text and practice leaks. Result: no problems.
- `python -B …/check-numbers-r4.py`: 44 checks pass.
- `node …/check-browser-r4.cjs 5914` against a private production build at 1280 px, 390 px and 768 px with 200% text: 760 swept lab states per layout, no page errors, no label overlaps, no text outside its drawing, no figure scrolling, no page overflow and no reading seams. The one remaining sweep flag is F46 (`LaplaceHorizonLab`) at σ≤−1.75. That is the geometric bounding box of curves that are clipped by the plot's clipPath, and the screenshot `paint-r4/tab200/F47-horizon-sigma-minus3.png` confirms they are clipped. The page also contains the English word "undefined" ("division by zero remains undefined"), which is not a rendered null.
- Looked at: F02, F08, F13, F24, F38, the new convolution strip, F41, F53 and F57 screenshots at the layouts named above.

### Open
- Independent confirmation of these corrections is pending.

## Closure

Closed: 2026-10-21, by an independent closure reviewer (not the fixer). Verdict: **not accepted**. Two material items remain:
- the new curve and arrow labels are run through by strokes across most drawings;
- the answers to Practices 2 and 4 are printed in the body. This leak predates the corrections; the original review missed it.

Most of the corrections themselves are confirmed.

Evidence: scratch `conformance/closure/` in the session scratchpad.
- `check.cjs` is my own checker, not `check-browser-r4.cjs`. Unlike r4 it tests stroke-through-label as well as label–label overlap. It was run on the shared production build at http://localhost:4795 at 1280 px, 390 px and 768 px with 200% text, covering 59 figures with their screenshots. It recorded 630 swept states per layout: every slider in 12 steps for every select option, plus all-min and all-max corners.
  - Desktop results are in `cx/report-desk.json`; the other two layouts are in `cx/report-narrow.json`. Screenshots are in `cx/{desk,phone,tab200}/`.
- `state.cjs` captured extremes in `cx/states/`:
  - F02: divide at w = 0.25, w = 0 and w = −0.25+0.25i; multiply at w = 2−2i; add at w = −2−2i;
  - F08: t = 0.5 and t = 1 at φ = −π;
  - F46 (screenshot F47-horizon): σ = −1.75 and −3, at T = 8 and ω = 0, 1 and 4.
- Glyph crops of the flagged labels are in `cx/crops/` and `cx/sheets/crops1.png`.
- Python -B checks are in `cxnum.py` and inline.

Confirmed closed:
- **Material 2 (Practice 5).** The new raised-wave task gives c₀ = 2, partial sums 2 at t = 1/2, error 6, and a peak of 2 + 1.178980 = 3.178980, all recomputed. F14 keeps the 7, and no body text answers the new task.
- **Material 3 (F38).** The spectra now use the mean-removed record (μ = −0.2090486 mV) on a log axis. Recomputed from `complex-transforms-recorded-data.json`:
  - rectangular integral 0.2425221504 = 0.2862234722 − μ², and Hann 0.1695799203;
  - baseline-wander peak 0.683 mV²/Hz at 0.28125 Hz (rectangular, M = 11520);
  - 1–30 Hz maximum 0.0636 (Hann, M = 11520);
  - log range down to 10⁻¹⁰·⁶⁹.

  Structure beyond DC is now visible.
- **Gap 1 (phasor chain).** Recomputed: x(0) = 2 + cos(π/2) = 2. The chained arrows, drop line and trace are present. See the label item below.
- **Gap 2 (F24 dial grid).** The hands match exp(−i2πkn/4) in every row, and row 1 times [1, 2, 0, −1] gives 1, −2i, 0, −i, summing to 1−3i.
- **Gap 3 (strip).** The strip matches x = [1, 2, 0, −1] and h = [1, 1], which the prose states: y = [1, 3, 2, −1, −1] and circular [0, 3, 2, −1].
- **Minor 1, 2, 3, 4, 7 and 8.** All closed:
  - no frame triangle;
  - the colon seams are moved;
  - P<sub>K</sub>x and the superscript forms are fixed;
  - F54 and F57 no longer collide;
  - F53 is three panels, with e⁶ = 403.43 and sin t at ±1.2;
  - tables stack at 768/200% and F29 fits the column, with no figure scrolling at any layout;
  - F51's maximum is 2/e² = 0.270671.
- **Minor 6 (Practice 9).** Recomputed with Python: period 3 s, last sample 2.96875 s, spacing 1/24 Hz, periodic-Hann density integral 4.4999998 V², plain mean square 4.4963872 V². N = 96 is not a lab option (N is 32, 64 or 128).
- **F02 deviation: accepted.** With the old ±3 sliders, zw = (a−2b) + (2a+b)i reaches coordinate 9, so the reviewer's ±6 claim was wrong. With ±2 the largest sum or product coordinate is exactly 6. Small-|w| quotients are drawn along their true direction to the edge, labelled "z/w off scale" with an open end marker, and their exact value stays in the readout. For example, w = 0.25 gives 4+8i. At w = 0 the readout says division is undefined, with no NaN. The narrowed range still contains the default 2−i and all the teaching cases.
- **F46 clipping: correct.** At σ ≤ −1.75 the flagged geometry is only paths inside the plot's clip-path. The screenshots at σ = −1.75 and −3 (T = 8, ω = 0, 1, 4) show the linear inset clipped at ±4 with boundary markers. The signed-log panel stays inside ±7: log₁₀(1 + 4.44×10⁶) = 6.65 at ω = 0. The readouts agree with an independent evaluation of (1 − e^{−(s+1)T})/(s+1), for example 226.79131 − 229.79239i at σ = −1.75, ω = 1, T = 8, with reference −0.48 − 0.64i.
- **No regressions** in page overflow, console errors, unclipped marks outside drawings, label–label overlaps or literal null/NaN/Infinity. The two "undefined" hits are prose ("division by zero remains undefined"). `find-jsx-comma-text.mjs` is clean on all four topic files. All 17 practice solutions were opened and read; the spot-checked arithmetic (3, 4, 10, 11) is correct.

Remaining, material:
1. **Labels run through by strokes (closure of Material 1 and Gap 1).** `placeLabels` in `ComplexTransformsDrawings.jsx` avoids other labels, but not the drawing's own curves, arrows, circles, axes or grid lines. The stroke test flags label crossings in about 45 of 59 figures at every layout. In the swept lab states it flags F08 at 251, F30 at 412, F43 at 173, F35 at 169, F42 at 135 and F11 at 97 (desktop). The dark halo keeps most labels legible, but lines visibly cut through them. Confirmed in the crops:
   - F07: c₁ and c₋₁ sit on the Re axis and the arrow shaft;
   - F08, default state: "1 V ∠ 6πt+φ" is crossed by the 2 V circle, the 1 V arrow and the tip ring; "2 V ∠ 2πt", "Re (V)" and "3" are crossed by the 1 V circle; at t = 0.5 the dashed cursor runs through "x(t)"; at φ = −π the two angle labels sit on the overlapping arrows;
   - F09: "3 Hz phase only" and "delayed 0.25 s";
   - F13: P<sub>K</sub>x, residual, P<sub>K</sub>x−q and x−q;
   - F22: ε=1/4 and ε=1/16;
   - F30: "13 Hz" and "3 Hz";
   - F32: "finite sum";
   - F35 and F38: "periodic Hann";
   - F42: "steady output";
   - F43: "total" and "correction";
   - F50: "u(t−1)·t";
   - F56: "x₁=eᵗ, hidden";
   - F59: "steady" and "total";
   - F54: "eᵗ" on the 210 grid line;
   - F24: "sum 0".

   Required fix: give `placeLabels` the sampled geometry of every stroked element in the scene as obstacles, including grid and axis lines and moving cursors. Prefer the clear curve end or the plot margin, with a short leader where no clear spot exists. For F08, put the two angle labels outside both circles, for example offset along the arrow normal beyond the 2 V circle or in a keyed row beside the plane, and keep "x(t)" off the cursor line. Then rerun a stroke-through test over the lab sweeps.
2. **Practice answer leaks (pre-existing, not introduced by the fixes).**
   - Practice 2 asks for all cube roots of −8i. The roots figure in section 1 (the F04 roots view and its table) prints exactly those roots: 1.73205−1i, 0+2i and −1.73205−1i, with radius 2.
   - Practice 4 asks for c₁ and c₃ after a 1/4 s delay. The paragraph after F09 (topic `.jsx`, around line 86) states "The delayed c₁ is −i and the delayed c₃ is −1/2", with increments −π/2 and −3π/2, and F09 draws that 0.25 s delay.

   Required fix: change both tasks. For Practice 2, use for example the cube roots of 27i: 3e^{i(π/6 + 2πk/3)}. For Practice 4, use for example τ = 1/6 s: c₁ = e^{−iπ/3} = 1/2 − (√3/2)i and c₃ = (i/2)e^{−iπ} = −i/2. Recompute the hints and solutions.

Remaining, minor:
3. **F46 marker logic.** The boundary markers mark both components whenever either one leaves ±4. At ω = 0, the in-range Im = 0 gets a row of open circles on the zero line. Mark only the component that is out of range.
4. **F46 number format.** The readout and table print computer notation, "1.721e+6+9.926e+5i s". Use 1.721×10⁶ + 9.926×10⁵ i.
5. **Label size at 768 px with 200% text.** SVG labels in F02, F08 and F24 are roughly a third of prose size. They are legible in absolute terms but small.

### Corrections follow-up (closure items)

Corrected 2026-10-22 by the topic author; still awaiting independent confirmation.

1. **Strokes through labels (material).**
   - `placeLabels` in `ComplexTransformsDrawings.jsx` now receives the drawing's stroked geometry as segments, clipped to the plot area. That covers frame, grid, zero and cursor lines, every curve, area outline, stem and dot in `Plot`; and axes, rings, curves, arrow shafts and heads, and points in `Plane`. Custom children add theirs through `obstacles`.
   - Each candidate is costed by the strokes crossing its box. A clear spot beside the mark wins. Otherwise the label moves to the plot margin or a plane corner with a short dotted leader to its mark.
   - The plane's origin "0" is placed the same way.
   - F08:
     - the two angle labels now sit in an HTML key above the drawing (swatch, "2 V arrow, angle 2πt", "1 V arrow, angle 6πt+φ"), so they are outside both circles at every state;
     - "Re" sits beyond the arrows' reach;
     - the ±3 tick text and the strip note moved into the key;
     - "x(t)" avoids the cursor and drop lines.
   - Fixed-position labels moved off strokes:
     - F03's unit-circle labels;
     - F40's "modulo 4";
     - F50's cursor lines are now obstacles;
     - F24's row labels;
     - the ROC drawing's "ROC" tag.
   - Check: `check-browser-r4.cjs` adds a stroke-through test. For every SVG text (only the pole mark × is exempt), it takes the ink band of the text box and tests it against the exact segments of every stroked line, path (M/L/H/V/Z read from `d`; other path types are sampled) and circle, honouring clip paths and excluding leaders. The test runs on all 59 figures and in the lab sweeps. The sweeps now cross every select option with each slider (12 steps with a select, 24 without), plus all-min and all-max corners: 677 states per layout.
   - Result at 1280 px, 390 px and 768 px with 200% text: 0 stroke crossings, 0 label overlaps, 0 text outside its drawing, no figure scrolling, no page overflow, no console errors (`check-browser-r4-{desk,phone,tab200}.json`, screenshots in `paint-r4/`).
2. **Practices 2 and 4 answered in the body (material).**
   - Practice 2 now asks for the cube roots of 27i: radius 3, angles π/6, 5π/6 and 3π/2, i.e. 3√3/2+(3/2)i, −3√3/2+(3/2)i and −3i, with principal root 3e^{iπ/6}.
   - Practice 4 now uses a 1/5 s delay: c₁=e^{−i2π/5}≈0.309017−0.951057i and c₃=(1/2)e^{−i7π/10}≈−0.293893−0.404508i, with phase changes −2π/5 and −6π/5. The new c₃ phase is off the π/12 grid of the coefficient lab's phase slider.
   - Hints and solutions were rewritten.
   - Checks: `check-render-r4.mjs` finds no answer or setup tokens outside the practice section. Its lab-state scan (every projection accumulation, every coefficient-lab phase, every arithmetic-lab result) reaches none of the new values. `check-numbers-r4.py` recomputes them (54/54 pass).
3. **F46 markers (minor):** only the component that leaves ±4 gets a boundary marker.
4. **F46 number format (minor):** `fmt` writes scientific values as 1.721×10⁶ and uses a true minus sign; `ctext` spaces a wide complex value as "a + b i".
5. **Label size at 768/200% (minor):** F02's plane, F08's chained-phasor scene and F24's dial grid enlarge their SVG text with the root font size, up to 1.5× (about 1.24× at 768 px with 200% text). Label boxes and placement scale with it. F08's descriptive text moved into reflowing HTML.

The only remaining "undefined" in the page is the prose sentence "division by zero remains undefined".

## Closure recheck (2026-10-22)

Checked by an independent closure reviewer (not the fixer) against the production build at http://localhost:4795. Verdict: **not accepted**. The practice leaks and all three minor items are closed. Stroke-through-label defects are down from about 45 figures to 4 states, but those 4 remain, and a pole-mark placement error was newly found.

Evidence is in the session scratchpad under `conformance/closure/cx2/`:
- `desk-run/report.json` and `narrow-run/report.json` come from my own `check.cjs`. It tests strokes against the glyph band of every SVG text and does not exclude leaders. It covered 59 figures and 630 swept states per layout at 1280 px, 390 px and 768 px with 200% text. Results: no console errors, no page overflow, no scrolling figures and no label–label overlaps. The only "undefined" hits are the two known prose sentences.
- Screenshots are in `*/desk`, `*/phone` and `*/tab200`, with lab states in `states/` and 3× crops in `crops/`.
- `poles.cjs` is the pole-mark probe.

Confirmed closed:
- **Practice 2.** The task is now the cube roots of 27i, recomputed as 3e^{i(π/6+2πk/3)} = 3√3/2+(3/2)i, −3√3/2+(3/2)i and −3i. The principal root is 3e^{iπ/6}.
- **Practice 4.** The delay is now 1/5 s. Recomputed:
  - c₁ = e^{−i2π/5} = 0.309017−0.951057i;
  - c₃ = (i/2)e^{−i6π/5} = (1/2)e^{−i7π/10} = −0.293893−0.404508i.

  The fixer's argument is correct. With τ = 1/6 s, c₃ turns by −π, which the π/12 phase sliders in F08, F12 and F42 can reach. The phase −7π/10 is not on that grid, and c₁ never changes in any lab.

  Neither answer appears in the body before the practice section, in the programme output or in any swept lab text. The only "0.309" hit is F47's 0.30906 table cell, and the "−3i" hits are DFT bins 1−3i. Both solutions were opened and read in the rendered page.
- **F46 markers.** At σ = −3, ω = 0 and T = 8, only Re gets boundary markers; the in-range Im = 0 gets none.
- **×10⁶ format.** The readout and table show 4.443×10⁶. (e¹⁶−1)/2 = 4443055.3 and (e⁸−1)/2 = 1489.979, both checked. At σ = −1.75, ω = 1, T = 8 the readout is 226.79131−229.79239i, as before.
- **Label size at 768 px with 200% text.** F02, F08 and F24 labels are larger and legible. F08's angle labels and notes are now in the HTML key. Accepted as recorded.
- **F08.** The key sits above the drawing. At t = 0.5, at t = 1 with φ = −π, and at t = 0.25 with φ = π, no label sits on an arrow, circle or cursor.
- The fixed-position labels in F03, F24, F40, F50 and F46 ("ROC") are clean in the scan and on screen.

Remaining, material:
1. **Strokes through labels, in 4 places.** The fixer's checker excludes leaders, and a leader running through another label is still a line through a label.
   - **F09, default view, all layouts:** the dotted leader from "3 Hz phase only" runs down through "delayed 0.25 s", between "5" and "s" (`crops/desk-F09-delayed.png`).
   - **F30 at fs = 32:** the leader under the cyan "13 Hz" runs through the gold "13 Hz", and the same happens with 14 Hz at f = 14 (`states/desk-F30-fs32.png`, `crops/desk-F30-32-13.png`, `crops/desk-F30-32-14.png`).
   - **F11 at integration endpoint 176:** a dotted leader crosses "1.4" (`crops/desk-F11-176.png`).
   - **F02, multiply, w = −2+2i (zw = −6−2i):** the zw arrowhead sits on the "−6" Re tick label, so the plane reads "zw −6" (`states/desk-F02-mul-m2p2.png`).

   Required fix:
   - treat leaders as obstacles for every label other than their own, and stop each leader at its own label's box;
   - make tick labels obstacles too, or let F02's tick labels yield to the result arrow;
   - rerun the test without the leader exemption.
2. **Pole marks drawn off the real axis (pre-existing; neither earlier round caught it).** In F19, F46, F48 and F52 the pole "×" is a text glyph at `y={Y(0) - 12}` or `Y(0) - 15`, with the default baseline. Its centre sits 24–29 px above the ω = 0 axis. In F46 that puts the pole at about ω ≈ 0.7, while the caption and the readout put it at −1+0i; the evaluation dot at ω = 1 is only 33 px up.
   - Places: `ComplexTransformsDrawings.jsx` line 301 (ROC scene) and `ComplexTransformsFigures.jsx` line 45 (repeated pole).
   - F54, F55 and F57 use `Y(y) + 5` and are centred, so they are correct.
   - Required fix: centre the glyph on Y(0) the way F54 does, or draw the × as two short strokes. Then confirm visually.

Remaining, minor (cosmetic, not blocking): a wide complex value prints as "4.443×10⁶ + 0 i s" while a narrow one prints as "−0.5+0i s". The F08 slider label reads "Time cursor index: 0.5 s"; "Time cursor" would match the unit.

### Corrections follow-up 2 (closure recheck 2026-10-22)

1. **Leaders and tick labels (material).** `placeLabels` now treats leaders as obstacles. A candidate's leader pays for every other label box it crosses, later labels avoid earlier leaders, and each leader stops at its own box. This fixes F09 "3 Hz phase only" against "delayed 0.25 s", F30 "13 Hz" and "14 Hz", and F11 against "1.4". The labels themselves:
   - Plot tick labels are fixed obstacles for placement.
   - Plane extent ticks (±extent) and the origin "0" are placed around strokes, with alternatives further out. "Re" moved beyond the plane's reach. This fixes F02's zw arrowhead on "−6" and its result ring near "Re" and "6".
   - My `check-browser-r4.cjs` no longer exempts leaders or ×, tests a near-full text box (8% top and 5% bottom trimmed) and samples circles as 96-gons.
2. **Pole marks (material).** The pole × is now `PoleMark`, two short strokes centred exactly on the pole coordinate, in `RocDrawing` (F19, F46, F48), `RepeatedPoleFigure` (F52) and `PolePlane` (F54–F57). Pole and zero marks are also obstacles for that plane's labels. Screenshot `paint-r4/desk/F46-roc.png` shows the × at σ=−1, ω=0.
3. **Minor.** `ctext` uses one compact form everywhere, for example 4.443×10⁶+0i and −0.5+0i. The F08 slider is named "Time cursor".

Checks on the private production build at 1280 px, 390 px and 768 px with 200% text:
- `check-browser-r4.cjs`: 677 swept states per layout. 0 stroke crossings, 0 label overlaps, 0 text outside its drawing, no figure scrolling, no overflow, no console errors.
- The reviewer's closure checker, run unchanged except for the port (`reviewer-check-r4/report.json`): 1037 states per layout. 0 static and 0 sweep problems apart from its own CLIPPED-outside notes for F46's clipped paths.
- `check-render-r4.mjs`: no problems. `check-numbers-r4.py`: 54/54 pass. `find-jsx-comma-text.mjs`: clean.

## Closure recheck 2 (2026-10-22)

Independent closure reviewer (not the fixer). Verdict: **ACCEPT**. Every item left open by the first closure recheck is now closed.

Build freshness: the review server on 4795 serves `dist-math-review`. Its `index.html` was written at 04:52. The newest lesson source, `ComplexTransformsDrawings.jsx`, was modified at 04:41, and the other edited sources at 04:25. The bundle contains the "Time cursor" label.

Evidence is in the session scratchpad under `conformance/closure/cx3/`:
- `desk-run/report.json` and `narrow-run/report.json` come from the previous reviewer's unchanged `closure/check.cjs`. It tests strokes against the glyph band of every SVG text, with no exemption for leaders or ×.
- `states/` holds 3× drawings of the reported states at each layout, plus `texts.json`.
- `poles/` holds the pole-mark measurements (`*-poles.json`) and screenshots, from `poles.cjs`.

Checked:
1. **Strokes through labels.**
   - Full rescan: 59 figures and 1037 swept states per layout at 1280 px, 390 px and 768 px with 200% text. Results: 0 static problems; no stroke crossings and no label overlaps in any sweep; no text outside a drawing; no scrolling figures; no page overflow; no console errors.
   - The only sweep notes are the expected CLIPPED-outside notes for F47's clipped paths, which do not paint.
   - The "undefined" hits are the two known prose sentences. The raw-character hits are programme file names, the same 77 as before.
   - The four reported places, viewed at each layout:
     - F09: the "3 Hz phase only" leader stops above the curves, clear of "delayed 0.25 s".
     - F30 at fs = 32: the cyan leaders for 13 Hz and 14 Hz drop from a label at the right edge; the gold label has no leader; nothing crosses.
     - F11 at endpoint 176: the "opposite rotation" leader clears both "1.4" and "−1.4".
     - F02, multiply, w = −2+2i: the zw arrowhead ends at (−6, −2) with "zw" beside it, and the "−6" tick moved above the axis. This holds at 768 px with 200% text too.
2. **Pole and zero marks**, measured from the `PoleMark` line endpoints in user coordinates against the drawn axis lines and each drawing's mapping:
   - ROC scenes F19, F46 and F48: the −1 mark is centred at (153.33, 135.00), and the +1 mark in F48 at (240.67, 135.00). These match X(−1)=153.33, X(1)=240.67 and the ω=0 axis at y=135. The "−1" tick label is centred at x=153.5.
   - Extent-2 planes in F52, F54, F55 and F57: the marks are centred at (121, 158) for −1, (239, 158) for +1, and (180, 99) and (180, 217) for ±i. These match X(±1) and Y(±1), and the real axis at y=158 and the imaginary axis at x=180.
   - F55's zero ring is centred at (239, 158), which is +1.
   - No text × glyphs remain. On screen, every × sits on its axis point.
   - F56 has no pole marks.
3. **Minors.**
   - Complex readouts are compact everywhere: F47 shows 4.443×10⁶+0i s and −0.5+0i s, and no "a + b i" form remains in any swept text.
   - The F08 slider reads "Time cursor: 0.5 s".

Remaining: none.
