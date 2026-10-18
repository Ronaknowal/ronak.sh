# Functional Analysis & RKHS — independent content and runtime review (revision 4)

17 October 2026. Stage 4 independent reviewer; I did not author this revision. Read-only on lesson source. Scope: the finished content and runtime of `functional-analysis-rkhs` against design-r1/r2, independent-design-review-r1 (with closure) and the author record `reading-flow-revision.md`.

Source reviewed (working tree, uncommitted): `src/learn/data/topics/functional-analysis-rkhs.jsx`, `src/learn/components/lesson-labs/FunctionalAnalysisDrawings.jsx`, `FunctionalAnalysisLabs.jsx`, `functional-analysis-labs.css`, `src/learn/data/functional-analysis-models.js`, `functional-analysis-examples.js`, `functional-analysis-library-output.js`, `functional-analysis-capstone-data.js`, `public/learn-assets/functional-analysis/kernel_ridge_library.py`.

## Checks actually run

- `python -B check-numbers-r2.py` (Python 3.12.8): **87/87**.
- `check-programmes-r2.py`, run from a scratch copy whose only change is the output path, so the author's `runtime-author-r2/programmes.json` was not overwritten: **15/15**.
- My own independent script (NumPy/SciPy, scratch only) recomputed the L7 witness sign over the whole γ slider, F09's coefficients and contributions, the Gram→operator eigenvalues and the exact-eigenvector claim (max error 2.7×10⁻¹⁴ at n = 200), the Parseval partial sums, practice K's sums (closed-form sine-weighted quadrature), L5's coefficients against λ and L6's errors against γ on the capstone data. I also recomputed every practice A–L solution and the §1–§10 prose numbers by hand (listed under verified clean).
- Private build `vite build --outDir dist-rkhs-review`. Port 5848 was free on every address before serving and was served on 127.0.0.1 only. Five strings new in revision 4 were present in the rendered text, so the build was not stale. After the run netstat showed no listener on 5848 (only TIME_WAIT). The dist folder is deleted.
- Edge/Playwright at 1280×900, 390×844 and 768×1024 with 200% root text. I captured all 11 figures and 8 labs in their default states, plus 20 slider states and 4 choice states per layout (131 captures, scratch only), and opened about 45 of them, including every lab's non-default states.
  - Results: 0 page or console errors; page overflow 0 at all three layouts; no SVG text overlaps or clipping by bounding box; every prerequisite anchor link resolves to an existing id.
  - The sticky site header covers tall element screenshots. I re-captured with the header unpinned and inspected those versions.

## Findings

### Correctness

**1. Material: the L7 witness sign description is false at the lab's default γ.**
- Location: `functional-analysis-rkhs.jsx:203`, which says "The Gaussian difference is positive near ±1 … and negative near 0 and ±2, where Q does."
- Evidence: μ_P−μ_Q(±2) is **+0.045 at γ = 1**, the lab's default (`FunctionalAnalysisLabs.jsx:192`). It turns negative only for γ > 1.361. At ±1 it is negative for γ < 0.342 (−0.0107 at γ = 0.25, −0.0074 at γ = 0.1).
- The default render shows positive lobes peaking near ±1.2 and crossing zero near ±2.3. At γ = 0.25 the pattern is reversed. At γ = 8 the prose holds.
- The next sentence, "Changing γ changes how wide each bump is," hides the sign change.
- Fix: say the pattern depends on γ. For example: "At γ = 1 the difference is positive around ±1 and negative at 0; it turns negative at Q's outer atoms ±2 only once γ exceeds about 1.4, when the bumps are narrow enough to separate the atoms." Alternatively make the default γ about 3 and keep the sentence, scoped "for γ above about 1.4". Add the claim to check-numbers.

**2. Minor: L6 prose overstates the small-γ fit.**
- Location: `:181`, "At small γ … the fit is nearly flat".
- At the slider minimum γ = 0.1 the fit is a damped wave with range −0.60 to 0.59 (train MSE 0.1175, validation MSE 0.2124). It is not nearly flat.
- Fix: "at the smallest γ the fit is a broad, damped wave and both errors are several times larger; only in the limit does it approach a constant."

**3. Minor: L5 prose overstates the coefficients.**
- Location: `:158`, "With a small λ the sections take large coefficients of both signs".
- At λ = 0.0005 the coefficients are −0.26, +0.57, +0.61, +0.43, −0.38. At λ = 0.01 they are nearly the same.
- The function-norm change (1.40 → 0.21) is the real contrast. Reword to "coefficients of both signs that shrink as λ grows".

**4. Minor: the spline kernel is not named.**
- Location: `:141`, f = a+bt+Σαᵢk(xᵢ,·).
- k here is the reproducing kernel of the curvature-penalty space, not §3's min kernel. A reader will assume min. Add "with the kernel of the ∫(f″)² space (not min)".

### Learning experience

**5. Material: F11's left panel does not show the convergence it claims.**
- Location: `OperatorModesDrawing`; prose `:224` says "The bars settle … approach the amber ticks".
- The n = 10/50/200 bars differ by less than 0.001 on a 0–0.45 axis and look identical at every layout. The amber n = 200 bar also merges with the amber τ tick.
- This fails review checklist item 5 (the claimed feature is not visible at rendered size).
- Fix: plot the gap λⱼ(K/n) − τⱼ on a log axis against n, or annotate each bar group with its gap. Use a non-amber colour for either the bars or the ticks.

**6. Minor: the learner-visible text still has two missing spaces.**
- The author record says these were fixed, but two remain:
  - `functional-analysis-examples.js` quadrature question: "not necessarily1?". It renders after "Before running:".
  - The ridge programme's error string: "Use 1 to128 scalar inputs". This is displayed code.
- Also "Why do every pair" should be "Why does every pair" (features question).
- Code comments in the models file contain "up to192" and "on[0,node]" (not learner-facing).

**7. Minor: raw underscore subscripts in prose and SVG labels.**
- Examples: μ_P, E_P, μ_U, K_XZ, K_ZZ, U_r Λ_r^(−1/2), k_NTK, ∇_θ, k_z. These sit beside Unicode kₓ/αᵢ.
- They render literally, for example "Gaussian μ_P − μ_Q" in L7 and "μ_U(t)" in L8.
- Consider subscript markup (`<sub>`) in prose and `<tspan baseline-shift>` in SVG, or keep them and accept the ASCII convention.

**8. Minor: colour correspondence breaks in L4 and is unstated for the mode hues.**
- L4: the wiggle is cyan-dashed in the left panel but a neutral dotted segment in the right slice. The slice's wiggle and total vectors are unlabelled. Label them "wiggle" and "p + wiggle" and keep the wiggle cyan-dashed.
- F06/F11: the modes reuse lavender/rose (F09's x₁/x₂ identity hues) and cyan-dashed (the module's comparison encoding). The e₁–e₃ labels carry the identity, but neither caption states the mapping. Add one clause.
- Neither lavender `#b8a6da` nor rose `#e6a1b0` is registered in `visual-vocabulary.md` (the coordinator owns that file).

**9. Minor: the L2 readout at x = 0 says "The faint curve … attains the bound at this x".** No faint curve is drawn at x = 0. Use a conditional sentence.

### Rendering

**10. Minor: F07's axis name and first bar label read as "g = f′2".**
- The first slope label "2" sits immediately after the y-axis name "g = f′", so it reads as f′² at all layouts.
- The overlap scan misses it because the boxes only abut.
- Fix: move yLabel left or above, or drop the first bar label's y-offset.

**11. Minor: residual label collisions.**
- L8's μ_U label is crossed by the query line for x ≈ 0.6–0.97 (author-known). At x = 1 the "w·kₓ" label sits on the dashed curve.
- L7 at γ = 8: the witness curve passes through "pale line at 0: polynomial (1+xz)²".
- F09's "α₂k(1,·)" touches the rose curve.
- F01's "g" label touches the pale f line.

**12. Minor: SVG labels at 768 px with 200% text stay about 17 px against about 32 px prose.** This is an author-known limitation. They remain legible. It matches the reference approach, and I am not raising it as blocking.

## Accepted-design corrections — verified honoured

- M1 splines (`:141`): anchored, unanchored and ∫f″² null spaces; the unpenalized line; natural cubic spline, interpolating vs smoothing. Only the naming of the kernel is missing (finding 4).
- M2 NTK (`:238–240`, practice L): the φ = ∇_θf bridge; linearisation; f₀ plus the ridgeless minimum-norm interpolant; early stopping as a spectral filter; Chizat's scaling account rather than width.
- M3 continuity: all anchors resolve; Fourier is marked optional; the λ→τⱼ rename is stated (`:226`).
- M4: the Gram K/n → τⱼ bridge is numerically exact as stated; only the figure's visibility is a problem (finding 5).
- Poincaré is cited at both appearances (`:105`, `:229`).
- The Gaussian RKHS contains no constants on domains with nonempty interior (S&C Cor. 4.44, Minh 2010), with the finite-set exception (`:166`).
- FALKON and Meanti are framed as Nyström approximations (`:188`).
- M5: F09 lavender/rose; L5 labelled neutral sections; F08/L3 show sign by hatching plus printed value, with a two-sided key.
- M6: L7 has the γ control only, the zero polynomial line and the moments line.
- Notation: q in practice E; μ_P−μ_Q with no Δ; η, ρ, S, Λ, D as designed.

## Verified clean

- **Theorems and conditions:**
  - Cauchy–Schwarz proof
  - Parallelogram counterexample
  - Completeness and the L² sketch
  - Bounded ⇔ continuous
  - Projection existence: closedness used, counterexample given
  - Riesz, including uniqueness and the norm statement
  - Bessel and Parseval
  - Absolute continuity in H; the Sobolev set and Poincaré constant 4/π²; Matérn ≅ W₂^{ν+d/2} with Lipschitz boundary and equivalent norms
  - PSD definition; the Schur product and closure rules
  - Moore–Aronszajn on any set
  - Representer theorem: strict vs non-strict; existence not implied
  - KRR first-order condition, uniqueness and invertibility
  - Intercept uniqueness
  - KernelRidge alpha = nλ, the precomputed query shape, and no intercept
  - RFF identity, ω ~ N(0, 2γ)
  - Nyström truncated pseudoinverse
  - Kernel-mean existence condition; MMD sup and pair formula
  - Characteristic vs universal
  - Integration representer t − t²/2, optimal w = 1 − x/2, x* = 2/3
  - Mercer hypotheses (compact metric, continuous PSD, full-support finite measure); RKHS basis √τⱼeⱼ
  - Finite-rank example; compact S with an unbounded inverse; Tikhonov
  - GP mean = KRR when σ² = nλ
  - Brownian non-membership by quadratic variation and Karhunen–Loève
  - No random-features rate is stated, so there is nothing to check there.
- **Numbers:**
  - §1–§10 prose values
  - F02, F03, F06 and F09 captions (−0.342, 1.024, −0.267, 0.797, 0.531)
  - F10 values (0.886083, −1.93, 3.07)
  - F11 eigenvalues
  - Practice A–L, every value
  - L1–L8 readouts at every captured state (e.g. L8 x = 0.67 → w = 0.665, error 0.192464; L4 extra misses by |A|)
- **Code:** displayed outputs match re-execution, and downloads are served from the same strings. KernelRidge reproduces under 1.7.2. The stated 1.9.1 run is the September recording, as the record says.
- **Reading flow and practice:**
  - Every figure has a lead sentence and comes before its walkthrough. No cards or lab headings. Deeper subsections are marked.
  - Labs need no prediction and their controls are minimal (L7 has γ only).
  - The route paragraph is accurate.
  - No author or process language in learner text.
  - No duplicated bridge sentences.
  - No empty headings.
  - Practice changes both numbers and contexts.
  - f-Divergences precedes this lesson in navigation.

## Readiness

Not ready until findings **1** and **5** are closed; the minors are cheap. To close them:
- Rerun check-numbers with the witness claim added.
- Re-capture L7 at γ = 0.25, 1 and 3.
- Re-capture F11 at all three layouts.

## Closure (independent reviewer, 17 October 2026)

I checked the author's correction table in `reading-flow-revision.md` against the source and the rendered page.

Checks run:
- `check-numbers-r2.py` and `check-programmes-r2.py`, each run from a scratch copy (the programme copy writes its output to scratch, not `runtime-author-r2/`): **108/108** and **15/15**.
- My independent script reproduces:
  - the witness values (+0.045 at ±2 for γ=1) and the sign-change thresholds γ≈1.361 and γ≈0.342;
  - the eigenvalue gaps 8.34×10⁻⁴, 3.33×10⁻⁵ and 2.08×10⁻⁶ (all within 4% of 1/(12n²));
  - L6 validation MSE 0.212 at γ=0.1, about 7.1 times the γ=10 value;
  - the L5 values at λ=0.0005 and λ=0.5.

Rendering:
- The shared tree did not build, because another topic's in-progress Category Theory files fail to compile. That failure is unrelated to this lesson.
- So I built the nine RKHS files on HEAD in a scratch git worktree (`dist-rkhs-review`). I confirmed port 5848 was free on both 127.0.0.1 and ::1, served the build on 127.0.0.1:5848, and checked that new text such as "twenty-five-fold" and "Once γ exceeds about 1.36" renders.
- I captured 1280, 390 and 768@200%, including L7 at γ=0.05, 0.25, 1, 1.5, 3 and 8, L8 at 0, 0.6, 0.67, 0.85 and 1, L2 at x=0, and L4's slice. Results: 0 errors, page overflow 0, no SVG text overlap or clipping, every anchor resolves.
- Afterwards: no listener on 5848, the server process stopped, the junction and worktree removed, the dist deleted, and the main node_modules intact.

| Finding | Status |
| --- | --- |
| 1 witness sign (material) | Closed. The §8 prose (jsx:203) matches the numbers and every captured γ state. |
| 5 F11 convergence (material) | Closed. The log–log gap panel shows the 1/(12n²) trend at all three layouts. Its markers use the mode hues and no amber. |
| 2, 3 lab prose | Closed. |
| 4 spline kernel | Closed. |
| 6 missing spaces | Closed: "necessarily 1?", "1 to 128", "Why does every pair". |
| 7 subscripts | Closed. Underscores remain only inside KaTeX. |
| 8 L4 / mode colours | Closed: the slice labels "wiggle" (cyan dashed) and "p + wiggle"; the captions name the mode hues. |
| 9 L2 x=0 readout | Closed. |
| 10 F07 axis name | Closed. |
| 11 collisions | Closed: L8 has a key line, L7's polynomial label moved into the moments line, F09 and F01 labels moved. |
| 12 SVG size at 200% | Accepted as recorded. |

New, minor and non-blocking:
- (a) F11's y-axis name "gap λⱼ(K/n) − τⱼ" uses λ for a matrix eigenvalue. The lesson reserves λ for the ridge penalty, and this label appears before the τⱼ rename sentence. Suggested fix: "gap: eigenvalue of K/n − τⱼ".
- (b) At 1280 px the "1/(12n²)" label touches the n=50 markers.

**Accepted.**
