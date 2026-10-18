# Functional Analysis & RKHS — design correction r2

17 October 2026. This file resolves `independent-design-review-r1.md` (M1–M6, minors 1–13, R1–R4). `design-r1.md` remains the base; every section of r1 not changed here stands. Where this file and r1 differ, this file governs. Fixture evidence: `design-fixtures-r1.py` now also prints the Gram-to-operator bridge (4b) and the Poincaré constant (4c); its stdout was regenerated and the earlier lines are unchanged.

## Drawing ID reconciliation (minor 4)

IDs are renumbered so none is skipped. Nine new drawings, two conversions of text-only figures, eight labs.

| r2 ID | r1 ID | Kind | Section | New / converted |
| --- | --- | --- | --- | --- |
| F01 | F01 | curves and their pointwise sum | §1 | new |
| F02 | F02 | one difference measured three ways | §1 | new |
| F03 | F03 | truncation bars and the missing tail | §1 | converts `CompletionFigure` |
| F04 | F04 | projection onto a closed subspace | §2 | new |
| F05 | F05 | functional level lines and its representer | §2 | new |
| F06 | F06 | sine modes rebuilding a curve | §2 deeper | new |
| F07 | F07 | slopes over the accumulated curve | §3 | new |
| F08 | F08 | feature lift and its Gram grid | §4 | new |
| F09 | F11 | fit as a sum of signed sections | §6 | new |
| F10 | F12 | duplicate inputs, same function | §6 | new |
| F11 | F13 | Gram eigenvalues → operator modes, mode prices | §10 | converts `OperatorModesFigure` |
| L1–L8 | L1–L8 | labs | §2–§9 | restyled |

Text references fixed: r1 concept-map row 6 "F06 lab next" means **L1**; the misconception "F09 three-point lab" means **L3**. r1 §1's list of new drawings is superseded by this table.

## Material findings

**M1 — splines.** Accepted. The §5 paragraph becomes: "In the anchored space every nonzero function costs energy, because f(0)=0 removes the constants. Its minimal-energy interpolant is piecewise linear through (0,0) and constant after the last reading. Drop the anchor and use the seminorm ∫(f′)², whose null space is the constants: the minimiser is piecewise linear and constant beyond both end readings. Penalise curvature ∫(f″)² instead and the null space is every line a+bt. The representer theorem of this section assumes a norm penalty, so it does not apply directly; Kimeldorf and Wahba's semiparametric version adds an unpenalised line to the kernel sum, f = a+bt+Σαᵢk(xᵢ,·), and the minimiser is a **natural cubic spline** with knots at the readings — interpolating for the minimal-energy problem, smoothing when squared error is added with weight λ." Sources: Kimeldorf & Wahba (1971); Wahba, *Spline Models for Observational Data* (1990), ch. 1 — locator confirmed at content phase. No programme added.

**M2 — NTK.** Accepted. The deeper subsection "Deeper: a kernel inside a wide network" is rebuilt in this order:
1. Bridge from §4: a model f(x;θ) with parameters θ; its parameter gradient φ(x)=∇_θ f(x;θ₀) at the starting weights θ₀ is a feature vector, so k_NTK(x,z)=⟨φ(x),φ(z)⟩ is a kernel by §4's construction. A network is defined in one sentence (a parameterised function built from layers; the lesson needs only that it has parameters and gradients); no network prerequisite is assumed.
2. Linearisation: f(x;θ) ≈ f(x;θ₀)+⟨φ(x),θ−θ₀⟩ — a linear model in the features φ, so §6's primal/dual identity applies.
3. The dated result, assumptions in one place (Jacot, Gabriel & Hongler 2018; Lee et al. 2019): under the NTK parameterisation, in the infinite-width limit, gradient flow on squared loss keeps k_NTK fixed; the trained function is f₀ plus kernel gradient flow on the residual y−f₀(X); as training time grows it converges to f₀ plus the **minimum-norm interpolant** of that residual in the NTK's RKHS (ridgeless, λ=0, not §6's λ>0). Finite training time acts like spectral early stopping, fitting large-eigenvalue directions first. f₀ is a random function at initialisation.
4. Limits (Chizat, Oyallon & Bach 2019): this "lazy" regime is caused by the model's scaling (for example a large output multiplier), not by width alone, and can occur in finite models; the authors report lazy-trained models often generalise worse than ones that learn features. So a kernel describes one regime of training, not deep learning generally.
Practice L tests: (a) ridgeless vs ridge, (b) the role of f₀, (c) scaling vs width. Locators for Lee et al. and Chizat et al. are confirmed by title before use; Bach (2024) is cited by title only unless its chapter number is checked (R2).

**M3 — continuity with earlier lessons.** Accepted. Concept-map "reader already has" cells change:

| r1 row | Corrected starting point |
| --- | --- |
| 2 (norms) | Real Analysis §6 "Choose one bound for an entire domain" — sup norm and uniform Cauchy (its `TriangleNormsFigure`); F02's max-height panel is introduced as that sup norm. |
| 5 (Cauchy, completeness) | Real Analysis §3 "Test convergence without knowing the limit" — Cauchy sequences, √2 among the rationals (its `CauchyCompletenessFigure`); reuse its ε/N notation. §1 says this lesson moves the same idea from numbers to curves. |
| 8 (projection) | Measure Theory §10 — conditional expectation as L² orthogonal projection; F04's lead says this is the second time the reader meets projection. |
| 10 (ONB) | Taught from the sine modes alone. Complex Numbers, Fourier & Laplace §§3–4 is linked as optional further reading, not called familiar (not in the prerequisite chain). |
| 29 (Mercer) | Eigenvalues & Eigenvectors §3 "Use an eigenbasis when one exists" (spectral theorem A=QΛQᵀ). The rename is stated: "the Eigenvalues lesson writes λ; here λ is already the ridge penalty, so operator eigenvalues are τⱼ (and Λ keeps its matrix meaning for K_ZZ in §7)." |
| 31 (Brownian paths, KL basis) | Stochastic Processes §8 (Brownian motion from increments), already linked; keep. |

The opening's "from earlier lessons" line names Real Analysis and Eigenvalues by link. Adding them to `prerequisiteIds` is a catalogue decision recorded for the coordinator, not made here (Real Analysis is already transitive through Measure Theory).

**M4 — matrix to operator.** Accepted. §10 opens with a new rung before Mercer: "Put n evenly spaced readings at the midpoints (i−½)/n and divide the Gram matrix by n. Its largest eigenvalues settle as n grows: n=10: .406119, .045874, .017071; n=50: .405318, .045065, .016245; n=200: .405287, .045034, .016213. The limits .405285, .045032, .016211 are the eigenvalues τⱼ of the integral operator, and each eigenvector, plotted against its reading locations, traces a sine mode." Verified in fixture block 4b. F11 gains a left panel: three grouped bars per j (n=10, 50, 200) beside a τⱼ tick, with the n=50 eigenvectors plotted as dots on the mode curves of the right panel. A closing sentence links back to §7: Nyström uses K_ZZ's eigenvectors for the same reason.

**M5 — colour specification.** Accepted.
- F09 (two readings): x₁ lavender `#b8a6da`, x₂ rose `#e6a1b0` (the module's established secondary identity hues from the causal lesson; neither amber, cyan nor green). Each point, its section αᵢk(xᵢ,·) and its αᵢ label share the hue; the sum is amber `#edc267`. The lead sentence announces the local encoding. Contrast against charcoal checked on painted marks in the browser phase.
- L5 (five readings): sections are thin pale-neutral `#ded5bf` curves labelled x₁…x₅ at their peaks with signed coefficient labels (+0.42, −1.10 …); the sum stays amber; training points are circles. No per-point hues.
- Signed cells in F08 and L3: sign is shown by pattern and text, not hue. Positive products: pale-neutral fill whose opacity scales with |value|; negative products: the same opacity with diagonal hatching; every cell prints its signed value. A two-sided key (−max … 0 … +max) sits under the grid. Dashing is not used (dashed means comparison).

**M6 — L7 controls.** Accepted. Controls: γ slider only. On one x-axis: P's atoms (stems, pale neutral) and Q's atoms (stems, cyan dashed), the Gaussian witness μ_P−μ_Q (amber curve), and the polynomial-kernel difference for (1+xz)² drawn as a labelled flat line at zero ("polynomial kernel: no difference"). A compact moments line beside the stems: "means 0 / 0 · second moments 1 / 1 · fourth moments 1 / 4". Readout: Gaussian MMD² and the witness gap at the current γ. The Q=P case is one prose sentence (identical laws give a zero witness for every kernel).

## Minor findings

1. **Sobolev wording.** §3 edge rung: "As a set, this space is {f ∈ W₂¹(0,1): f(0)=0}. On it, ∫(f′)² is a norm equivalent to the full Sobolev norm because of the Poincaré inequality ∫f² ≤ (4/π²)∫(f′)² — and 4/π² is exactly τ₁, the largest eigenvalue we meet in §10." Matérn: norm-equivalent (constants depending on ν, length-scale and domain) to W₂ˢ, s=ν+d/2, on domains with Lipschitz boundary (Kanagawa et al. 2018, Ex. 2.6). Bridge: min(x,t) is not stationary, so it is not a Matérn kernel; the Matérn-½ (exponential) kernel on an interval has RKHS W₂¹ with an equivalent norm — this space without the anchor. Fixture 4c records 4/π² = .405285 = τ₁.
2. **R1.** Use in §6's intercept branch: "On a domain X ⊂ ℝᵈ with nonempty interior, the Gaussian kernel's RKHS contains no nonzero constant function (Steinwart & Christmann 2008, Cor. 4.44; extended to all nonzero polynomials by Minh 2010). On a finite set of inputs it does. Constants can still be approximated on a bounded region, at a growing norm cost, so a penalised RBF fit shrinks toward zero away from the data — one reason to fit an unpenalised intercept." The book's own wording is checked at content phase; if unavailable, cite Minh (2010) as the verified statement.
3. **R3.** §7 sentence: "Approximate methods push kernel ridge regression far beyond dense solves: FALKON (Rudi, Carratino & Rosasco, NeurIPS 2017) combines Nyström features with preconditioned conjugate gradients, and Meanti et al. (NeurIPS 2020) ran it on GPUs with about a billion points. These fit a Nyström approximation, not the exact n×n system."
4. **IDs.** Reconciled above.
5. **L1 readout.** Shows only f(.5)=1 and ‖f‖²_{L²}=2η/3. §3's derivative-energy paragraph refers back to the spike for 2/η.
6. **F02.** f and g chosen with f(0)=g(0)=0 (difference anchored); the third panel is labelled "squared slope area — a norm here because the difference is 0 at t=0".
7. **F08.** Regression framing, which the lesson uses: draw points x on a line mapped to (√2x, x²) in the plane, a straight line ⟨w,φ(x)⟩ = const in feature space, and its image as a quadratic curve over the input line; state that the constant coordinate 1 of φ(x)=(1,√2x,x²) is omitted from the drawing and only shifts the plane. No classes.
8. **Notation.** Projection-proof infimum distance: ρ. Kernel-mean difference: Δ = μ_P − μ_Q (d stays input dimension only). Diagonal ℓ² operator in the adjoint paragraph: S (T stays the integral operator T_k). Practice E's fitted constant: a. Λ: K_ZZ eigenvalues (matrix convention), stated beside the τⱼ note.
9. **L2 readout.** Keeps f(x), ‖f‖²=1.5 and the bound √x‖f‖ (with the overlap ∫₀ˣg shaded). A faint static ghost of the attaining case f∝kₓ is drawn at the current x.
10. **F04 lead.** "span{kₓ₁, kₓ₂, f} is a three-dimensional slice of the space with the inner product restricted to it, so this right angle and these lengths are exact, not a metaphor." The plotted coordinates come from the Gram matrix of those three vectors (computed, equal x/y scales).
11. **L6 fixture.** Uses the capstone programme's seeded data and fixed λ=.001; the readout's validation MSE at γ=10 matches that programme's recorded output, checked by the numerical verifier.
12. **Practice K.** "The 400-term L² sum is .200000 to six decimals (not yet exactly 1/5)." Added explanation: the energy sums converge slowly because every mode has eⱼ′(1)=0 while f′(1)≠0.
13. **GP note.** A destination note will be added to `docs/teaching/topic-notes/gaussian-processes-gp.md` at the content phase: link its min-kernel/Brownian paragraph back to this lesson §10. Kernel-PCA routing to the PCA blueprint is re-checked against that blueprint's text at content phase.

## Open questions after r2

- R1: book wording of S&C Cor. 4.44 (fallback Minh 2010 stated above).
- R2: Lee et al. 2019 and Chizat et al. 2019 confirmed by title before quoting; Bach (2024) by title only unless checked.
- R4: closed by M3's table; exact anchor slugs are read from the source when links are written.
