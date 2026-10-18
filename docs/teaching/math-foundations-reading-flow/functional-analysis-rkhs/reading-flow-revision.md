# Functional Analysis & RKHS — reading-flow revision 4

17 October 2026. Mode: improve, full, under the lesson-authoring skill as updated 10 October 2026. Stable ID `functional-analysis-rkhs`, title, URL, module position and next entry (Topology & TDA) unchanged. Stages 1–3 are complete; independent runtime review (stage 4) has not happened yet.

## Records in this folder

| File | Role |
| --- | --- |
| [design-r1.md](design-r1.md) | Full deep-dive research, sources, **coverage map** (§2), misconception placements, concept map (§3), foundational-visual decisions and lab contracts (§4), ladder and bridges (§5). |
| [design-r2.md](design-r2.md) | Correction of r1 for the independent design review (M1–M6, minors 1–13, R1–R4); renumbered drawing IDs F01–F11 and L1–L8. Governs where it differs from r1. |
| [independent-design-review-r1.md](independent-design-review-r1.md) | Independent design review and its closure (accepted, four non-blocking notes). |
| design-fixtures-r1.py (+ stdout) | Fixture values for the design. |
| check-numbers-r2.py | Recomputes every stated number from independent NumPy/SciPy code and requires the exact text to appear in the lesson source. |
| check-programmes-r2.py | Re-executes all displayed programmes, the KernelRidge bridge and both changed practice-H experiments; writes `runtime-author-r2/programmes.json`. |
| browser-check-r2.cjs | Edge/Playwright check of every figure and lab at 1280, 390 and 768 px with 200% text; label-overlap scan; keyboard; page overflow. |
| runtime-author-r2/ | Retained evidence: `programmes.json`, `browser-results.json`, selected screenshots. |
| original/ | Rollback copy of the September revision-3 sources with `hashes.txt` (git-ignored, local only). |

## What was weak, what changed, what was kept

The September lesson (revision 3) was mathematically careful but did not meet the current skill. The full deep-dive pass and design are in design-r1/r2; this revision implements them.

- **Presentation.** Root `lesson-pilot lesson-flow functional-analysis-lesson` with `lesson-flow.css`; labs built from `FlowLab`, `FlowControls`, `FlowSlider`, `FlowChoice`, `FlowReadout`, `FlowCheck`. No lab or figure headings, no Callout card, no titled deeper blocks: deeper material is a plain H3 whose first word is “Deeper”. Every drawing follows a lead sentence and precedes its walk-through.
- **Real drawings.** The two text-only figures (`OperatorModesFigure`, `CompletionFigure`) became drawings F11 and F03. Nine new foundational drawings: F01 curves as vectors, F02 one difference under three norms, F04 projection (exact 2-D slice), F05 a functional's level lines and its representer, F06 sine modes rebuilding a curve, F07 slopes accumulating into a curve, F08 feature lift and Gram grid, F09 a fit as two signed sections, F10 duplicate inputs.
- **Labs** cut to the controls their questions need: L1 η; L2 x; L3 kernel choice; L4 wiggle height A plus one reading toggle; L5 λ; L6 γ (on the capstone's own seeded data); L7 γ only, with the zero polynomial difference drawn; L8 node. Each has reset and one live readout; no prediction gates.
- **Coverage added from the deep-dive pass:** orthonormal bases, Bessel and Parseval; the anchored space as {f ∈ W₂¹ : f(0)=0} with the Poincaré inequality and its constant 4/π² = τ₁; the Matérn/Sobolev statement with its conditions; kernel construction rules (sums, products via the Schur product theorem, limits); Kimeldorf–Wahba and natural cubic splines with the semiparametric null space; Gaussian RKHS contains no nonzero constant on domains with nonempty interior (Steinwart–Christmann Cor. 4.44; Minh 2010); FALKON and billion-point GPU Nyström; the Gram-to-operator bridge opening §10; the min kernel as the main Mercer example (closing the loop with §3's energy and with Brownian motion's Karhunen–Loève expansion); Tikhonov regularisation; a deeper NTK subsection stated within Jacot et al. (2018), Lee et al. (2019) and Chizat et al. (2019) (ridgeless limit, role of f₀, laziness from scaling, not width alone).
- **Notation collisions removed:** spike half-width η; operator eigenvalues τⱼ (the rename against the Eigenvalues lesson is stated); Nyström blocks K_XZ, K_ZZ with eigenvalues Λ; landmark and random-feature counts D; projection infimum ρ; diagonal ℓ² operator S; practice E's constant q; kernel-mean difference written μ_P − μ_Q (Δ is reserved for §5's Δy/Δt); §9's integration representer μ_U, identified with §8's kernel mean of the uniform law.
- **Continuity:** prerequisite recalls link exact anchors in Vectors, Matrix Decompositions, Measure Theory §10, Real Analysis §§3 and 6, Eigenvalues §3, Stochastic Processes §8; Complex Numbers & Fourier is linked as optional, not called familiar.
- **Kept:** all eleven H2 anchors, every proof and condition of revision 3, the eleven original programmes and their outputs (the two-point original byte-for-byte), the KernelRidge bridge with `alpha = nλ`, and practice A–I. New: programme `modes`, practice J (moved from the §10 body), K and L.

## This session's corrections (after taking over the stopped author)

- The earlier `FunctionalAnalysisDrawings.jsx` syntax error was already fixed on disk; every topic source parses.
- Design note 3: added a computed check that √n times each Gram eigenvector equals the sine mode on the midpoint grid. It holds to rounding error (max difference below 2×10⁻¹⁴ for n = 10 and 50, in both NumPy and the browser Jacobi model), so the F11 caption's “agree to six decimals” understated it; caption and §10 prose now say the sampled sines are exact eigenvectors on this grid.
- Design notes 1, 2, 4 confirmed in source: no Δ for the kernel-mean difference; practice E uses q; Poincaré is cited at both appearances of 4/π².
- Page overflow of 3 px at 768/200%: one unbreakable inline inequality in the §2 projection proof; spaced, with two other long inline formulas.
- Visual fixes found by opening screenshots: F06 “1 mode” label sat on the converged curves and “t” was buried (relabelled at their own curve ends); F11 mode panel lacked e₁–e₃ labels; hatching crossed the signed cell values in F08/L3 (text now has a dark halo); F09's “sum” and “α₁k(0,·)” labels overlapped a curve and a tick; L2's kₓ′ label sat over the slope bars at small x (now a legend line); L5's coefficient labels sat on the fitted curve (now a row under the readings, prose updated); L7's P/Q labels sat on their stems.
- Learner text: “four-point fixture” → “four-point example”; joined words in two programme comments (“on[-1,1]”, “to1/n”) fixed — comments only, outputs unchanged and re-executed.

## Failure-mode check (SKILL.md 1–15)

1 figure-before-walkthrough: every figure has a one-sentence lead and is explained after. 2 terms before use: PSD, kernel section, closed subspace, nullspace, Gram matrix introduced or recalled before use; NTK needs only parameters and gradients, stated. 3 basic objects drawn: F01, F04, F05, F07, F08, F09. 4 lab controls: one or two each (above). 5 conditions kept: Mercer (compact metric domain, continuous kernel, full-support finite measure), representer (strictly increasing penalty; non-strict case), Gaussian no-constants (nonempty interior), Matérn (Lipschitz boundary, equivalent norms), NTK (parameterisation, infinite width, squared loss, gradient flow). 6 colour: amber = result/selection, pale = reference, cyan dashed = comparison, dotted = residual; lavender/rose identify x₁/x₂ only in F09 and the three modes in F06/F11, each stated. 7 cautions stated once. 8 every claimed check has an artifact in runtime-author-r2/. 9 labels: overlap scan clean at three layouts; screenshots opened (below). 10 no frozen receipt overwritten; no caches under public/. 11 changed sections reread. 12 process-language scan clean. 13 every stated number recomputed (87/87). 14 private build on its own port, new text confirmed rendering. 15 figures are drawings, including tensors-as-grids and multi-panel compositions.

## Checks actually run (17 October 2026)

- `check-numbers-r2.py`: **87/87** stated values present and recomputed (Python 3.12.8, NumPy, SciPy).
- `check-programmes-r2.py`: **15/15** — all 12 displayed programmes, the KernelRidge bridge (re-executed here under Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, scikit-learn 1.7.2; the lesson's stated 1.9.1 run is the September recording, and the six-decimal output is identical) and both changed practice-H experiments reproduce the recorded and stated output.
- Private production build `dist-functional-analysis` succeeded; served on 127.0.0.1:5836 after confirming the port free.
- `browser-check-r2.cjs` at 1280×900, 390×844, 768×1024 with 200% root text: all 11 figures and 8 labs visible; 11 slider states and 3 choice states captured per layout; no SVG label overlaps; no page or console errors; keyboard slider and reset work; **page overflow 0** at all three layouts after the fix; required text (natural cubic spline, neural tangent kernel, Poincaré inequality, From a Gram matrix to an operator, Parseval) renders.
- Rendered-text scan for joined words and authoring language: clean.
- Screenshots opened by the author: F01, F02, F04, F05, F06, F08, F11 desktop; F03, F06, F10, F11 phone; F05, F09, L3 (three-object) at 768/200%; L2 x=.3 phone; L4 A=−1.2, L5 λ=.0005, L6 γ=.1, L7 γ=1 desktop; L5 λ=.0005 and L8 x=.67 at 768/200%; L1 η=.02, L7 γ=6, L8 x=0 phone; and the post-fix re-captures of F06, F09, F11, L2, L3, L5, L7. Not every one of the ~100 captures was opened.

## Open items and limits

- SVG text uses fixed viewBox sizes, so at 768 px with 200% text the drawing labels (about 17 px painted) do not grow as much as the prose. Legible; same approach as the accepted reference lessons.
- (Resolved in the correction round below: L8's in-plot labels moved to a key line.)
- Not run: screen reader, lazy-load failure/retry, repository-wide `npm run check:*` (coordinator's integration).
- Destination note for the coordinator to route: add to `docs/teaching/topic-notes/gaussian-processes-gp.md` a link from its min-kernel/Brownian paragraph to this lesson §10 (“Connect operators, spectra and random functions”), where the same modes are Brownian motion's Karhunen–Loève basis and Σ(coefficient²/τⱼ) diverges almost surely (design-r2 minor 13).
- Catalogue suggestion for the coordinator (not made here): consider Real Analysis and Eigenvalues as explicit prerequisites; both are linked in the opening.
- R1: the Steinwart–Christmann book text itself was not inspected; the lesson cites Corollary 4.44 alongside Minh (2010), whose statement covers it.

## Reviewer reading list

`src/learn/data/topics/functional-analysis-rkhs.jsx` (whole lesson; especially §§2–3 deeper rungs, §5 splines, §6 intercept branch, §10 Gram bridge and NTK, practice J–L), `src/learn/components/lesson-labs/FunctionalAnalysisDrawings.jsx`, `FunctionalAnalysisLabs.jsx`, `functional-analysis-labs.css`, `src/learn/data/functional-analysis-models.js`, `functional-analysis-examples.js`, `functional-analysis-capstone-data.js`; design-r1 §§2–4 and design-r2; `check-numbers-r2.py`, `check-programmes-r2.py`; `runtime-author-r2/`.

## Correction round for independent-review-r4.md (17 October 2026)

| # | Finding | Resolution | Check |
| --- | --- | --- | --- |
| 1 | L7 witness-sign sentence false at the default γ=1 (material) | §8 prose now states the γ-dependence: at γ=1 the witness is positive around ±1, strongly negative at 0 and still slightly positive (+.045) at ±2; it turns negative at ±2 only above γ≈1.36, and below γ≈.34 even ±1 turns negative. Default γ kept at 1. | Five new claims in check-numbers-r2.py (value at 2, 0 and 1 at γ=1; both sign-change γ by root-finding). L7 captured at γ=.25, 1, 3, 6, 8 and opened. |
| 5 | F11 bars did not show the convergence; amber bar merged with amber tick (material) | Left panel replaced by a log–log plot of the gap λⱼ(K/n)−τⱼ against n, markers in the mode hues (lavender, rose, cyan) matching the right panel, a pale 1/(12n²) reference line, no amber. Prose and caption give the gaps 8.34×10⁻⁴, 3.33×10⁻⁵, 2.08×10⁻⁶ and the twenty-five-fold drop per fivefold n. n=200 eigenvalues now carry ten digits. | New claims: each gap at n=10/50/200, all three gaps within 4% of 1/(12n²), the hard-coded n=200 values to 10⁻⁹. F11 opened at all three layouts. |
| 2 | L6 “nearly flat” overstated | Prose describes the drawn γ=.1 state: a broad, damped wave, validation MSE .212, about seven times the γ=10 value; constant fit only in the limit. | Claims for .212 and the ratio. |
| 3 | L5 “large coefficients” overstated | Prose now cites the drawn states: λ=.0005 training error ≈10⁻⁶, squared norm 1.40; λ=.5 training error .159, squared norm .21. | Four claims from an independent NumPy fit. |
| 4 | Spline kernel not named | k is named as the curvature-penalty space's cubic spline kernel, not min(x,t). | Reread §5. |
| 6 | Joined words remained | Fixed “necessarily 1?”, “1 to 128 scalar inputs”, “Why does every pair”, and model comments “up to 192”, “on [0,node]”. My earlier claim of a clean scan was wrong: the scan did not cover example questions or programme strings. The rendered-text scan now includes letter-digit-punctuation patterns, and programme titles, questions and code were scanned separately. | Programmes re-executed 15/15; rendered scan clean. |
| 7 | Raw underscore subscripts | 39 prose occurrences (μ, E, K, U, T, k, ∇, ℓ with P, Q, U, XZ, ZZ, r, k, θ, z, NTK) became `<sub>`; Λ_r^(−1/2) became Λ<sub>r</sub><sup>−1/2</sup>; the practice-G hint became a JSX fragment so it can carry markup; SVG labels in L7/L8 use a baseline-shifted tspan; L2's aria label uses kₓ. KaTeX blocks unchanged. | Parse check; no `<sub>` inside string props; rendered L7/L8 opened. |
| 8 | L4 wiggle encoding; mode colours unstated | L4's slice draws the wiggle as a cyan-dashed vector labelled “wiggle” and the total labelled “p + wiggle”. F06 and F11 captions name the mode colours. Registering lavender/rose in visual-vocabulary.md is for the coordinator. | L4 at A=−1.2 opened. |
| 9 | L2 readout at x=0 described an undrawn curve | Conditional sentence: at x=0 “every function in the space reads 0, so both the reading and the bound are 0.” | L2 at x=0 captured and opened. |
| 10 | F07 read as “g = f′2” | Axis names now sit above the plot area (Axes yLabel at top − 8, with 26 px top padding in F02, F07 and L2). | F07 phone opened. |
| 11 | Label collisions L8, L7 γ=8, F09, F01 | L8's three in-plot labels replaced by a key line under the plot; L7's polynomial-line label moved into the moments line; F09's α₂ label raised above the rose peak; F01's g label moved below its own curve near t=.9. | L8 x=1 and .67, L7 γ=8, F09, F01 opened; overlap scan clean. |
| 12 | SVG label size at 768/200% | Kept, as accepted by the reviewer; recorded above. | — |

Checks after this round: check-numbers-r2.py **108/108**; check-programmes-r2.py **15/15**; private build passed; browser check at 1280 / 390 / 768@200% with 15 slider states (L7 at γ=.25, 3, 6, 8; L8 at x=0, .67, 1; L2 at x=0, .3, 1, …) and 3 choice states per layout: 0 missing figures, 0 SVG text overlaps, 0 page or console errors, page overflow 0, keyboard slider/reset pass. The new readout text was confirmed in the built bundle (not a stale build). Retained images: `runtime-author-r2/*.png` (representative unchanged views) and `runtime-author-r2/correction/` (every corrected view, all opened). Port 5836 freed and `dist-functional-analysis` deleted.

## Closure follow-up (after reviewer acceptance)

- F11's axis name no longer uses λ (the ridge penalty) for a Gram eigenvalue: it reads “gap: eigenvalue of K/n − τⱼ”, matching §10, which names these eigenvalues in words; Λ stays reserved for K_ZZ in §7.
- The “1/(12n²)” label moved from n≈56 to n≈112 above the reference line. Computed label box x 277–333, y 107–120 (viewBox units) against n=50 markers at x 203–213, y 96 and n=200 markers at y 155; the line passes 10 px or more below the text.
- Verification limit: the shared `node_modules` was mid-reinstall (`.bin` missing, `@babel/parser` absent), so neither a private build nor the Vite dev server could start. The change was verified by an esbuild parse of the drawing file and the computed geometry above, not by a rendered screenshot. The coordinator's integration build should re-capture F11 at 1280 px.
- check-numbers-r2.py is unaffected (no stated number changed); ledger-row-proposal.json hashes refreshed.
