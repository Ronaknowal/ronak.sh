# Independent design review r1: Functional Analysis & RKHS (`functional-analysis-rkhs`)

Reviewer: independent agent (not the design author), 17 October 2026. Read-only review of `docs/teaching/math-foundations-reading-flow/functional-analysis-rkhs/design-r1.md`, `design-fixtures-r1.py` and its stdout, the published lesson `src/learn/data/topics/functional-analysis-rkhs.jsx`, `src/learn/components/lesson-labs/FunctionalAnalysisLabs.jsx`, the skill (SKILL.md and its 15 failure modes, topic-design, teaching, visuals-and-labs, the domain-playbook math section), `visual-vocabulary.md`, the catalogue entry (`generated/navigation.js`: prerequisites are vectors, matrix decompositions and measure theory), the prerequisite lessons' headings and relevant passages (real analysis, measure theory text, eigenvalues, Fourier, stochastic processes), and the onward lessons (GP, SVM).

Evidence produced: `python -B design-fixtures-r1.py` was rerun and its stdout is byte-identical to `design-fixtures-r1.stdout.txt`. Practice K values and a Gram-to-operator eigenvalue bridge were checked independently in `check.py` in this folder. Web checks were made for R1 and R3 (sources are listed below).

## Material findings

**M1. Spline sentence (row 20) would overstate the representer theorem.** ∫(f″)² is a seminorm whose null space is {a+bx}. The lesson's theorem is stated for a norm penalty, so it does not directly give cubic splines. Kimeldorf–Wahba (1971) and Wahba's semiparametric form give f = (unpenalised linear part) + Σαᵢk(xᵢ,·), and the minimiser is a *natural* cubic spline with knots at the data points (smoothing spline for Σ(y−f)²+λ∫f″², interpolating spline for the minimal-energy problem). The "first-order case" is also specific to this lesson's space. With the anchored min kernel, the minimiser is piecewise linear through (0,0) and constant after the last reading (already in §5). With the unanchored ∫f′² seminorm (constants as null space), it is piecewise linear with constant extrapolation at both ends. *Fix:* write the paragraph with the null space named, "natural cubic spline", and the anchored/unanchored distinction. Otherwise drop the ∫f″² claim.

**M2. The NTK subsection's core claim needs its exact form, plus a bridge the reader does not yet have.** "Gradient-descent training on squared loss is kernel regression with that fixed kernel" is too loose:
- Under Jacot et al.'s NTK parameterisation, in the infinite-width limit under gradient flow, the trained function is f₀ + (kernel gradient flow on the residual y − f₀(X)). As t→∞ this converges to f₀ plus the *ridgeless, minimum-norm interpolant* in the NTK's RKHS. Finite training time acts as spectral early stopping. It is not KRR with λ>0, and f₀ is a random GP draw at initialisation. Lee et al. (2019) give the finite-width linearised-model statement.
- Chizat, Oyallon & Bach (2019) attribute lazy training to *scaling* (for example a large output multiplier), not to width alone. It can occur in finite models, and they report that lazy models often generalise worse in practice. The design says only "finite networks that learn features leave this regime", which inverts that emphasis.
- The bridge is missing. Nothing in the prerequisites teaches a network, a parameter gradient or linearisation. The bridge the lesson already supports is §4's feature map: φ(x) = ∇_θ f(x;θ₀), so k_NTK(x,z) = ⟨φ(x),φ(z)⟩. Linearising gives a linear model in those features, so §6's primal/dual identity applies.

*Fix:* state the dated result as above, with its assumptions in one place. Build the subsection from §4's φ and §6's primal/dual paragraph. Make practice L test the ridgeless/initialisation and scaling distinctions. Mark the R2 locators as confirmed before use.

**M3. Concept-map continuity: the "reader already has" column misattributes or omits the exact earlier teaching (resolves R4).** Findings from the actual lessons:
- *Real Analysis* (a transitive prerequisite through Measure Theory) already teaches Cauchy sequences, completeness (√2 among the rationals), the sup norm and uniform Cauchy (§§3, 6). It has `CauchyCompletenessFigure` and `TriangleNormsFigure`. Rows 2 and 5 should start from these by link and reuse their ε/N notation, not start from "norm distance".
- *Measure Theory* §10 already uses the L² orthogonal decomposition (conditional expectation as projection), plus almost-everywhere and Fatou. F04 should name it as the second time the reader meets projection.
- *Fourier* ("Recover the ingredients by projection", "Ask what a Fourier series converges to"; orthonormal basis under (1/T)∫, Parseval/Plancherel) is **not** in this lesson's prerequisite chain. The ONB rung cannot call Fourier series "familiar". Link it as optional and teach the ONB from the sine modes alone.
- *Eigenvalues* (spectral theorem A=QΛQᵀ, reachable through Matrix Decompositions' prerequisite) is the natural base for §10. It uses λ for eigenvalues, so the τⱼ rename must say "λ in the Eigenvalues lesson".
- *Stochastic Processes* §8 (Brownian motion from increments) is already linked in the published §10. Keep that link for the KL paragraph.

*Fix:* correct the "reader already has" cells for rows 2, 5, 8, 10, 29 and 31. Add Real Analysis and Eigenvalues as named anchors in the opening's "from earlier lessons" line. Whether to also add them to `prerequisiteIds` is the owner's catalogue decision.

**M4. Missing bridge from the matrix to the operator at §10 (row 29).** The reader moves from Gram matrices (§4, §6) and the symmetric-matrix spectral theorem straight to a compact integral operator. Nothing shows that they are the same object in the limit. A cheap, verified bridge: the eigenvalues of K/n on the midpoint grid xᵢ=(i−½)/n for min(x,z) are
- n=10: .406119, .045874, .017071
- n=50: .405318, .045065, .016245
- n=200: .405287, .045034, .016213

These approach τ₁..₃ = .405285, .045032, .016211, and the eigenvectors sample the sine modes. *Fix:* add this as the opening rung of §10 (one sentence and one small bar comparison, or a column in F13) before Mercer is stated. It also explains Nyström's use of K_ZZ eigenvectors after the fact.

**M5. Colour for F11/L5 and the signed Gram grids is not specified, and the default it invites collides with the vocabulary.** The design asks for "a small set of distinct semantic hues" without naming them. The vocabulary defines only amber (selected/result), pale neutral (fixed reference) and muted cyan dashed (comparison operand), and forbids green/olive. Cyan already means "comparison" in F01, L4 and L7, and amber means the sum. L5 has five data points, which would need five identity hues. The sign colouring of cᵢKᵢⱼcⱼ cells in F08/L3 is also unspecified: signs are a quantity and need a diverging encoding around zero, not identity hues. *Fix:* specify the hues in the design.
- F11 (two points): two named non-amber, non-cyan, non-green hues (for example a rose and a violet, contrast-checked on charcoal). Each point, its section and its α label share a hue, and the sum is amber. The local encoding is announced in the lead sentence, as the vocabulary requires.
- L5: do not extend to five hues. Draw the sections as thin pale-neutral curves labelled x₁…x₅ at their peaks with + / − coefficient labels, and keep the sum amber. Identity then comes from labels, as the colour guidance allows for dense views.
- L3/F08 grids: a declared two-sided scale (one hue for positive, one for negative, intensity for magnitude) with the signed value printed in each cell, not dashing, because dashed means comparison.

**M6. L7's planned controls do not serve its stated question.** The question is "what do polynomial means miss that a Gaussian witness catches?", but the controls are a γ slider and a "Q = P" toggle. The current lab carries the polynomial contrast only through a moments table. The design reduces readouts to "one live sentence", which would leave no visible polynomial side. *Fix:* drop the Q = P toggle and cover that case in one prose sentence (zero difference, so no witness). On the same axis as the Gaussian witness μ_P−μ_Q, draw the polynomial-kernel difference μ_P−μ_Q for (1+xz)², which is identically zero, as a labelled reference line. Keep a compact moments line (means 0/0, second 1/1, fourth 1/4) beside the stems. The γ slider then answers how the Gaussian witness changes with bandwidth while the polynomial line stays at zero.

## Minor findings

1. **Sobolev rung wording (rows 13, 59).** The anchored space equals {f ∈ W₂¹(0,1) : f(0)=0} *as a set*, and ∫f′² is a norm *equivalent* to the full W₂¹ norm there, by the Poincaré inequality ∫f² ≤ τ₁∫f′² with τ₁ = 4/π². That is the same first Mercer eigenvalue, which gives a free forward link to §10. For Matérn, Kanagawa Ex. 2.6 is norm equivalence (constants depend on ν, the length-scale and the domain) on domains with Lipschitz boundary, with s = ν + d/2. A useful bridge: min is not stationary, so it is not Matérn, but Matérn-½ (exponential) on an interval has RKHS W₂¹ with an equivalent norm, which is this lesson's space without the anchor.
2. **R1 answer.** Secondary sources (arXiv 2505.20754 citing S&C Cor. 4.44; Dette & Zhigljavsky arXiv 2101.11968; Karvonen arXiv 2102.10628) consistently state the hypothesis as X ⊂ ℝᵈ with **nonempty interior**, any γ > 0. Minh (2010, *Constr. Approx.*) extends this to all nonzero polynomials. On a finite X, constants *are* in the RKHS. Use the sentence with that hypothesis, and add that constants can still be approximated on compacts at growing norm cost, so the RBF fit is biased toward zero away from the data. That is why the intercept branch matters. Confirm the book's own wording at the content phase, as planned.
3. **R3 answer.** FALKON (Rudi, Carratino & Rosasco, NeurIPS 2017) is the algorithm: Nyström plus preconditioned conjugate gradient. The billion-point GPU runs are Meanti, Carratino, Rosasco & Rudi, "Kernel methods through the roof", NeurIPS 2020 (arXiv 2006.10350). Cite both, date the sentence, and say the result is Nyström-approximate KRR, not exact n×n solves.
4. **Internal ID errors.** Row 6 says "F06 lab next" but means L1. The misconception table says "§4 F09 three-point lab" but means L3. IDs F09 and F10 are unused. §1's table lists five new drawings (F01, F04, F05, F08, F11), while §4 plans nine new drawings and two conversions (F03, F13). Reconcile these before content.
5. **L1 readout.** The current spike lab shows "Squared-slope integral" in §2, but derivative energy is defined in §3 (failure mode 2). Show only f(.5) and ‖·‖²_{L²} = 2η/3 in L1. Let §3's check refer back to the spike for 2/η.
6. **F02 third panel.** Slope energy is only a seminorm (published table: "a squared norm only after removing the constant null direction"). Choose f and g with equal values at 0 and carry that condition onto the panel label.
7. **F08 lift.** (x, x²) gives the kernel xz + x²z², not the lesson's φ(x) = (1, √2x, x²) for (1+xz)². The class-separation framing also brings in classification, which the lesson never uses. Either draw (√2x, x²) and state that the constant coordinate is omitted, or use a regression framing: a line in feature space is a quadratic curve in input space, which matches "RKHS functions are x ↦ ⟨w, φ(x)⟩" and the minimum-norm representation already in §4.
8. **Notation collisions the design missed.**
   - d: input dimension, the projection-proof infimum distance, and d = μ_P−μ_Q in §8.
   - T: the integral operator T_k and the diagonal ℓ² operator in the adjoint paragraph.
   - c: the coefficient vector in cᵀKc and the fitted constant c in practice E.
   - Λ: keep it for K_ZZ eigenvalues (matrix convention) but say so next to τⱼ.
9. **L2 without the slope editor is adequate**, because the fixed slopes (2,−1,1,0) include a sign cancellation. The readout must keep f(x), ‖f‖² = 1.5 and the bound √x‖f‖, or the "evaluation is controlled" point is lost. A static faint ghost of the attaining case f ∝ kₓ is optional.
10. **F04 honesty.** The published §5 says it "does not pretend an infinite-dimensional space is a plane". State in the lead that span{kₓ₁, kₓ₂, f} is an exact three-dimensional Euclidean slice, so the right angle and lengths are real (equal scales, as planned).
11. **L6 fixture.** Name the fixed λ (the capstone's .001) and the seeded data, so the validation MSE readout ties to the capstone programme's recorded output.
12. **Practice K.** The 400-term L² sum is .200000 to six decimals, not exactly 1/5; say so. Optional: the slow energy convergence for t and t² comes from eⱼ′(1) = 0 while f′(1) ≠ 0.
13. **Cross-topic note (no edit here).** The GP lesson repeats the min-kernel/Brownian RKHS paragraph but does not link back to this lesson. SVM does link. Record this for the GP owner. Kernel PCA routing to `pca-dimensionality-reduction` was not checked against that blueprint by this reviewer.

## Answers to the author's open questions

- **R1:** confirmed by multiple secondary sources, with the hypothesis "X ⊂ ℝᵈ with nonempty interior". Use it with the finite-X caveat (minor 2). The book text still needs checking.
- **R2:** Jacot 2018 supports the statements as corrected in M2. Lee et al. 2019 support the linearised-model statement, and Chizat et al. 2019 the scaling account. Bach's chapter number was not checked; confirm or cite by title.
- **R3:** cite FALKON 2017 for the method and Meanti et al. 2020 for the billion scale, framed as approximate (minor 3).
- **R4:** answered in M3. Anchor names are the H2s listed there.

## Verified clean

- Fixture script reruns byte-identically. The min-kernel eigenpairs √2 sin((j−½)πt), τⱼ = 1/((j−½)π)² are correct. L² orthonormality holds. The kernel reconstruction at (.3,.8) gives .349980/.297694/.300076/.300000. The f(t) = t coefficients and closed form agree, the energy sums → 1 and the L² sums → 1/3. μ_U(t) = t − t²/2 with ‖μ_U‖² = 1/3. Retained fixtures (1/12, 16, −.6 with eigenvalue −.272792, 5/96, 1/27, optimal node 2/3) are correct.
- Practice K values reproduced: .416549, −.154397, .040015; energy .428127, 1.056267, 1.252571, 1.331307; L² .173513, .198953, .199973, .2.
- KL statement: the coefficients ⟨W, eⱼ⟩ have variance τⱼ, and Σ coefficient²/τⱼ = ΣZⱼ² diverges almost surely. This is consistent with the quadratic-variation argument.
- Correct as planned or retained: the Mercer hypotheses (compact metric X, continuous PSD k, finite full-support measure); Moore–Aronszajn for any PSD kernel on any set; the representer conditions (strict vs non-strict); the closure rules (sum, nonnegative scaling, Schur product, pointwise limit); the kernel-mean existence and characteristic/universal distinction; the KRR/GP mean identity σ² = nλ; and the identification of §9's representer with μ_U.
- No random-features error rate is stated in either the lesson or the design, so there is nothing to correct there. The seeded "not a general ranking" wording matches the scikit-learn guide.
- The four planned collision fixes (ε→η, λ→τ, W/C→K_ZZ/K_XZ, m→j/D/μ_U) are correct as far as they go (see minor 8 for the remaining collisions). η and τ are unused elsewhere in the lesson or its examples.
- Order and drawings: in principle the basic objects are drawn before the labs. F01 → F02 → F03 come before L1, F04/F05 before the RKHS, F07 before L2, F08 before L3, F11 before L5, and F13 replaces the text-row "figure" (failure mode 15). Reducing L4 and L8 to one or two controls loses nothing their questions need. L3 keeps its kernel choice, which is correct.
- Scope exclusions (Hahn–Banach and the rest) and the destinations (SVM, GP, kernel PCA) are reasonable. No onward lesson owns the NTK; two LLM lessons mention it only by analogy.

Sources (web checks): [arXiv 2505.20754](https://arxiv.org/pdf/2505.20754), [arXiv 2101.11968](https://arxiv.org/pdf/2101.11968), [arXiv 2102.10628](https://ar5iv.arxiv.org/html/2102.10628), [arXiv 1408.0853](https://arxiv.org/pdf/1408.0853), [Meanti et al. 2020, arXiv 2006.10350](https://arxiv.org/pdf/2006.10350).

## Closure against design-r2 (independent reviewer, 17 October 2026)

Re-ran `python -B design-fixtures-r1.py`: stdout byte-identical to the regenerated `design-fixtures-r1.stdout.txt`; blocks 1–4 and 5 unchanged from r1; 4b reproduces the reviewer's Gram→operator values exactly; 4c prints 4/π² = .405285 = τ₁.

| Finding | r2 resolution | Status |
| --- | --- | --- |
| M1 splines | Anchored/unanchored/∫f″² null spaces named; semiparametric form f=a+bt+Σαᵢk; natural cubic spline, interpolating vs smoothing | Closed |
| M2 NTK | φ=∇_θf bridge from §4, linearisation → §6 primal/dual, f₀ + ridgeless min-norm limit, early stopping, Chizat scaling account, practice L (a)–(c) | Closed |
| M3 continuity | Rows 2, 5, 8, 10, 29, 31 re-anchored to actual earlier sections; Fourier optional; λ→τ rename sentence | Closed (R4 closed) |
| M4 matrix→operator | New §10 opening rung, F11 left panel, verified 4b | Closed |
| M5 colour | F09 lavender/rose identity (hues exist in other module lessons: causal, duality, information CSS), L5 labels not hues, F08/L3 sign by opacity+hatching+printed values with two-sided key | Closed |
| M6 L7 | γ only; zero polynomial line on the witness axis; moments line; Q=P as prose | Closed |
| Minors 1–13 | Each addressed as recommended (IDs renumbered F01–F11; ρ, Δ, S, a renames; L1/L2/L6 readouts; F02 anchored; F04 exact slice; F08 regression framing; R1/R3 sentences; practice K; GP destination note) | Closed |

No new ordering or scope problems: every added rung uses only material taught earlier (NTK after §4/§6; Gram bridge after §4/§7 and the Eigenvalues link; Poincaré forward-link to τ₁ is a pointer, not a dependency). Renumbering is consistent within r2.

Non-blocking notes for the content phase:
1. Δ = μ_P−μ_Q now shares the glyph with §5's increments Δy/Δt; acceptable (different sections, Δ there is a prefix), but consider δ_PQ or keep Δ and say so once.
2. `a` is now the practice-E constant, the spline line's intercept (a+bt), the mode coefficients aⱼ and the scalar in ‖af‖; the subscript keeps aⱼ distinct, but a different letter for practice E (e.g. b₀ or c₀) would avoid four roles.
3. "Each eigenvector traces a sine mode" (M4) and the n=50 dots on the F11 mode curves are not yet computed by the fixture; add an eigenvector-vs-√2 sin((j−½)πx) check (sign-aligned, √n scaling) before the drawing is built.
4. 4c prints the constant only; the inequality itself is a cited standard result, which is fine as long as the prose cites it.

**Design accepted** for content writing and implementation.
