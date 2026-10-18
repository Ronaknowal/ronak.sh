# Functional Analysis & RKHS — reading-flow revision design (r1)

Status: proposed design for independent design review, 17 October 2026. Mode: improve, full, under the lesson-authoring skill as updated 10 October 2026. Stable ID `functional-analysis-rkhs`, Mathematics position 39, title, URL, module membership and next entry (Topology & TDA) unchanged. No lesson source has been edited yet. The rollback copy of every topic-owned source is in `original/revision-published-2026-09/` with `hashes.txt` (git-ignored, local only, like the Entropy rollback).

The September design (`docs/teaching/FUNCTIONAL-ANALYSIS-RKHS-LESSON-DESIGN.md`), its verification record and independent review remain the scientific base. That lesson is mathematically careful: its proofs, conditions, eleven programmes and nine solved practice sets were independently checked. This revision keeps all of that and changes three things: the presentation (reading flow and real drawings), the missing foundational and specialist coverage found by the deep-dive pass, and the notation collisions and continuity gaps found by reading it against the current skill.

## 1. What the current lesson does well and where it falls short

Kept, because it is correct and teaches well:

- The anchor question ("many curves fit these readings; what makes one curve a controlled prediction?") and the single running space: anchored slopes on [0,1] with kernel min(x,t).
- Every proof and its conditions: Cauchy–Schwarz, parallelogram counterexample, ℓ² completion, L² completeness (subsequence/Fatou), bounded ⇔ continuous, the two distinct evaluation failures in L², closed-subspace projection, Riesz with the zero functional, the anchored isometry, Moore–Aronszajn construction, representer theorem with existence and strict/non-strict penalties, average-loss KRR with singular K, intercept branch, kernel mean existence (E√k(X,X)<∞, strong measurability), characteristic vs universal, kernel quadrature, conditioned Mercer, adjoint and compact diagonal inverse, KRR/GP mean identity, Brownian paths outside the RKHS.
- All eleven programmes and their recorded outputs, the original two-point programme byte-for-byte, the KernelRidge library bridge with `alpha = nλ`, and practice A–I with their solutions.

Falls short of the current skill:

| Finding | Evidence in the published source | Repair |
| --- | --- | --- |
| Card chrome | Every lab is a `section.functional-lab` with its own `<h3>` title and lead paragraph; two figures are `<figure>` with `<h3>`; three `lesson-teaching-section` blocks with titled headers; one `Callout` card. | `lesson-flow` root, `LessonFlow.jsx` components, no lab/figure headings; the Callout becomes a sentence in the flow; deeper blocks become plain H3 subsections marked "Deeper" in their first line. |
| Figures that are text | `OperatorModesFigure` is three rows of spans; `CompletionFigure` is a scrolling strip of numbers. Only one SVG primitive (`CurvePlot`) exists for nine visuals. | Draw the objects: curves as vectors, bars for sequences, the projection picture, Gram cell grids, modes as plotted eigenfunctions (§3 below). |
| Missing foundational drawings | No drawing of a function as a vector (pointwise sum), no projection picture, no picture of a functional as a direction (Riesz), no feature-lift picture, no drawing of a fit as a sum of weighted kernel sections before the lab. | New static drawings F01, F04, F05, F08, F11 at first use. |
| Too many lab controls | KernelRidgeLab: fixture select + three sliders; EvaluationKernelLab: free-text slope editor + slider + three buttons; KernelQuadratureLab: slider + checkbox + conditional slider + three buttons; spike lab has a "narrow" preset duplicating its slider. | One to two controls per lab, each tied to the question the prose has just asked (§4 table). |
| Notation collisions | ε is the Cauchy tolerance (§1) and the spike half-width (§2); λ is the ridge penalty (§6) and the Mercer eigenvalues (§10); W is the projection subspace (§2, §5) and the Nyström landmark Gram (§7); C is the operator bound (§2) and the Nyström cross matrix (§7); m is the RBF series index (§4), the landmark count (§7) and the integration representer (§9). | Spike half-width η; Mercer eigenvalues τⱼ (with a note that many texts write λⱼ); Nyström blocks K_XZ and K_ZZ; landmark and random-feature counts both D; RBF series index j. W keeps one meaning: a closed subspace (§5 says explicitly that the evaluation span is such a W). |
| Same quantity, two routes, not connected | §9's integration representer m(t)=∫min(x,t)dx is exactly §8's kernel mean of the uniform law, but §9 never says so. | Rename m to μ_U in §9 and state the correspondence at its second appearance. |
| Example switch without bridge | §10's spectral example switches to k=1+xz on [−1,1] although the running min kernel has a classical exact Mercer expansion. | Make the min kernel's modes the main §10 example (verified in `design-fixtures-r1.py`); keep 1+xz as the finite-rank practice J. |
| Process language | Sources annotations such as "playback and timestamps were not reviewed", "substantive companion notes were checked". | Annotations describe what the resource offers the learner; evidence limits move to this record. |
| Opening | No first-pass route although the lesson is ~90 min + practice. | Shared opening states the first-pass route (§5 below). |

## 2. Deep-dive research and coverage map

The topic was absent from `docs/teaching/deep-research-registry.json`, so this is the full pass. Sources actually opened this session are marked ✓; the others are standard references used from prior reading whose exact locators must be confirmed before a learner-facing citation (content phase).

| Source | Use |
| --- | --- |
| Kreyszig, *Introductory Functional Analysis with Applications* (1978), ch. 2–3 | Canonical course sequence: normed → Banach → inner product → Hilbert; projection theorem, orthonormal sets, Bessel, Parseval, Riesz. Its figures: projection onto a subspace with perpendicular residual; parallelogram. Confirms the missing orthonormal-basis rung. |
| Brezis, *Functional Analysis, Sobolev Spaces and PDEs* (2011), ch. 5 | Projection onto closed convex sets (Thm 5.2), Riesz–Fréchet (Thm 5.5), Lax–Milgram, Hilbert bases (§5.4). Lax–Milgram deliberately excluded (below). |
| MIT 18.102 (Rodriguez, 2021) lecture notes, lecture 17 (✓ in September record) | Proof route for projection/Riesz; alternate resource. |
| Paulsen & Raghupathi, *An Introduction to the Theory of RKHS* (2016), ch. 1–2 | RKHS definition via bounded evaluation, Moore's theorem (PSD ⇔ unique RKHS), kernels of Sobolev-type spaces on [0,1] — the anchored min kernel is their standard first example. |
| Aronszajn, "Theory of reproducing kernels", *Trans. AMS* 68 (1950) 337–404 | Origin of the correspondence; naming. |
| Kimeldorf & Wahba (1970, *Ann. Math. Statist.* 41:495–502; 1971, *J. Math. Anal. Appl.* 33:82–95) (1970 citation ✓ via Kanagawa et al. reference list) | Original representer theorem and the spline ↔ kernel ↔ Bayesian correspondence. Missing from the lesson; adds why minimal-energy interpolation gives splines. |
| Schölkopf, Herbrich & Smola (2001) (✓ September) | Generalized representer theorem; strict vs non-strict penalty. |
| Schölkopf & Smola, *Learning with Kernels* (2002), ch. 2, 4 | Feature-lift picture (the canonical kernel-trick figure: x ↦ (x, x²) making a 1-D labelling linearly separable); kernel construction rules (sums, products, limits). |
| Steinwart & Christmann, *Support Vector Machines* (2008), ch. 4 | Feature maps vs RKHS, Gaussian RKHS structure. Corollary 4.44 is cited by several papers for "the Gaussian RKHS contains no nonzero constant"; ✓ secondary attributions found (arXiv 2101.11968, 2102.10628 search results), book text not inspected → research question R1. |
| Kanagawa, Hennig, Sejdinovic & Sriperumbudur, arXiv 1807.02582 (2018) ✓ text extracted | Example 2.6: Matérn RKHS norm-equivalent to Sobolev W₂ˢ, s=ν+d/2, on domains with Lipschitz boundary (verified wording); Remark 2.11 weak vs classical derivatives; GP/KRR equivalence; quadrature. Supports the new "RKHS norms as Sobolev norms" bridge. |
| Sriperumbudur, Fukumizu & Lanckriet (2011) JMLR 12 (✓ September); Gretton et al. (2012) JMLR 13 (✓ topic note); Muandet et al., *FnTML* 10 (2017) ✓ abstract | Characteristic vs universal; MMD witness picture (Gretton's canonical figure: two samples, witness function positive where P has more mass). |
| Rahimi & Recht (2007) (✓ September); Williams & Seeger (2001) | Random features; Nyström. |
| scikit-learn 1.9.1 `KernelRidge` ✓ and Kernel Approximation guide ✓ (fetched 17 Oct 2026) | Version 1.9.1 is current stable, matching the executed bridge. `alpha` docs do not state sum vs mean; the lesson's `alpha = nλ` translation rests on the executed comparison, which stays. The guide says RBFSampler "is often less accurate" than Nystroem at equal n_components but cheaper — consistent with the lesson's seeded single-run wording. |
| Jacot, Gabriel & Hongler, NeurIPS 2018, arXiv 1806.07572 ✓ abstract | NTK: infinite-width limit, kernel fixed during training, least-squares training follows a linear ODE, PD on the sphere for non-polynomial nonlinearity. |
| Lee et al. (2019) "Wide neural networks of any depth evolve as linear models under gradient descent"; Chizat, Oyallon & Bach (2019) "On lazy training in differentiable programming" | The kernel regime is a limit/scaling regime; finite networks with feature learning leave it. Needed to avoid overclaiming the NTK. Locators to confirm (R2). |
| Bach, *Learning Theory from First Principles* (2024), ch. 7 | Modern course treatment of kernel methods, random features and NTK; candidate alternate resource. To confirm chapter numbering (R2). |

Seven questions per concept were answered in research notes condensed into the ladder plan of §5. The coverage decisions:

| Idea | Disposition |
| --- | --- |
| Vector space of functions, norms, inner products, Cauchy–Schwarz, parallelogram, Cauchy/complete, Banach/Hilbert, ℓ², L² completeness | Present and correct; keep; add F01–F03 drawings. |
| **Orthonormal bases, Bessel, Parseval; every separable Hilbert space is a copy of ℓ²** | **Missing** although §10 uses orthonormal modes and coefficient sums. Add as a deeper subsection at the end of §2 ("Coordinates in an infinite-dimensional space") using the sine modes of [0,1] that §10 later reuses. One worked expansion; Fourier series named as the familiar instance. |
| Bounded operators, bounded ⇔ continuous, operator norm, evaluation failure, projection, Riesz | Present; add projection drawing F04 and Riesz drawing F05. |
| Anchored integral space, min kernel, Hölder-type bound | Present; add bridge **"this space is the first-order Sobolev space with f(0)=0"** and its Matérn/Sobolev generalisation (Kanagawa Ex. 2.6) as an edge rung in §3, so "RKHS norm = smoothness" is stated with its conditions. |
| PSD kernels, feature maps, string kernel, invalid three-point matrix, Moore–Aronszajn, RBF series | Present; add the canonical feature-lift drawing F08 and the closure rules (sum, positive scaling, product, limit of PSD kernels are PSD) as one short rung — the rules practitioners actually use to build kernels. Missing until now. |
| Gaussian RKHS contains no nonzero constant | Add one sentence in §6's intercept branch only if R1 confirms the hypotheses; otherwise omit. |
| Representer theorem, minimal-energy interpolation | Present; **add Kimeldorf–Wahba history and the spline connection**: piecewise-linear interpolation is the first-order case; penalising ∫(f″)² gives cubic smoothing splines. One paragraph + reference; no new programme. |
| KRR, duplicates, primal/dual, intercept, KernelRidge bridge | Present; keep; F11 (fit as a sum of weighted bumps) precedes the lab. |
| Validation protocol, scaling, costs, Nyström, RFF | Present; keep; rename collisions. Add dated current-practice sentence: preconditioned/iterative solvers (Falkon; Rudi, Carratino & Rosasco 2017) and GPU kernel libraries make n≈10⁶–10⁹ feasible in some settings — locator to confirm (R3) or drop. |
| Kernel mean, MMD, characteristic, universal | Present; add the canonical witness drawing inside the lab (already plotted) and connect μ_U in §9. |
| Kernel quadrature | Present; rename m → μ_U; connect to §8. |
| Mercer, adjoint, compact diagonal inverse, GP mean, Brownian paths | Present; **switch main spectral example to the min kernel**: eigenfunctions √2 sin((j−½)πt), eigenvalues τⱼ=1/((j−½)π)², verified; the RKHS norm Σaⱼ²/τⱼ equals ∫(f′)², closing the loop with §3, and the same modes are Brownian motion's Karhunen–Loève basis, closing the loop with the GP paragraph. Name KRR as Tikhonov regularisation of the ill-posed inverse. |
| **Neural tangent kernel and the lazy regime** | **Missing current practice.** Add a marked deeper subsection at the end of §10: a wide network's linearisation around its initial weights defines a kernel; in the stated infinite-width scaling, gradient-descent training on squared loss is kernel regression with that fixed kernel (Jacot 2018); finite networks that learn features leave this regime (Chizat 2019). No programme; one drawing would be decorative, so none. |
| Kernel PCA | Destination: `pca-dimensionality-reduction` blueprint already lists it. Link only. |
| SVM dual, GP posterior covariance | Destinations `support-vector-machines-svm`, `gaussian-processes-gp` (notes written in September stay). Link only. |
| Hahn–Banach, uniform boundedness, open mapping, closed graph, weak/weak-* topologies, Lax–Milgram, unbounded self-adjoint operators, Sobolev embedding proofs | Deliberately excluded: none is needed for the lesson's computational outcomes, and each needs machinery (Zorn's lemma, Baire category) that would turn this into a graduate course. Named once in further study with the reason. |
| Complex Hilbert spaces | One sentence (conjugate symmetry convention); real scalars throughout. |

**Misconceptions and where each is corrected**

| Misconception | Place |
| --- | --- |
| A bounded sequence in a complete space must converge | §1 check |
| Every norm comes from an inner product | §1 parallelogram |
| L² functions have point values; a continuous curve means evaluation is continuous | §2 spike + two-failures paragraph |
| Infinite-dimensional spaces have no coordinates | §2 deeper ONB |
| The RKHS norm is a universal smoothness/roughness measure | §3 edge rung (true for Sobolev-type kernels under stated conditions; not in general) |
| Any intuitive similarity is a kernel; checking every pair is enough | §4 F09 three-point lab |
| "Mercer's condition" is what makes a kernel valid on any domain | §4 Moore–Aronszajn paragraph, §10 |
| The RBF feature space contains every smooth function, including constants | §6 intercept branch (if R1 confirms) |
| The representer theorem proves existence, uniqueness or generalisation | §5 |
| ‖α‖² is the function norm; sklearn `alpha` is λ | §6 |
| A narrow kernel always overfits; RBF beats linear | §7 capstone and practice H |
| PSD = characteristic = universal | §8 |
| Quadrature weights must sum to 1 | §9 |
| GP sample paths lie in the kernel's RKHS | §10 Brownian paragraph |
| Deep networks are kernel machines (NTK explains feature learning) | §10 deeper NTK |
| Nyström always beats random features (or the reverse) | §7 seeded run wording |

## 3. Concept map: every transition and its bridge

The reading order keeps all eleven H2 anchors (`1-measure-distance-between-functions` … `11-practise-and-transfer`). Each row is a new idea the reader must reason with; "bridge" is the sentence or figure that supplies it.

| # | Transition | Reader already has | Bridge and representation |
| --- | --- | --- | --- |
| 1 | Curves as vectors | Vector sums (Vectors lesson) | F01: two curves and their pointwise sum drawn at three marked inputs; addition is "add the heights at each t". |
| 2 | Norm = choice of what difference matters | F01 curves | F02: one difference curve f−g measured three ways (max height, squared area, squared slope area) side by side; then the table. |
| 3 | Inner product, Cauchy–Schwarz | Dot product, F02 | Derivation kept; one-line link to dot-product angle. |
| 4 | Not every norm is an inner-product norm | Cauchy–Schwarz | ℓ¹ parallelogram computation kept (compact calculation; no figure). |
| 5 | Cauchy, completeness, ℓ², Banach/Hilbert | Norm distance | F03: bars of truncations of (1,½,¼,…) with the missing infinite tail drawn faint; replaces the numeric strip. |
| 6 | Bounded/continuous linear maps | Norm, linear map | Proof kept; evaluation introduced as a "measurement" with F06 lab next. |
| 7 | Evaluation is unbounded on L² | Bounded maps | Lab L1 (spike): one slider η. Then the two-failures paragraph. |
| 8 | Closed subspace and projection | Completeness | F04: canonical projection picture (f, its closest point p in a drawn plane W, residual dotted, right-angle mark), then the existence argument; closedness counterexample refers back to F03. |
| 9 | Riesz representation | Projection | F05: level lines of a functional ℓ (parallel lines ℓ=0, ℓ=1) with its representer r drawn perpendicular, and z constructed from u by subtracting its projection on ker ℓ. |
| 10 | Coordinates in infinite dimensions (deeper, new) | Projection, Riesz | F06: first three sine modes √2 sin((j−½)πt) and f(t)=t rebuilt from 1, 3, 10 terms; Bessel/Parseval stated and checked numerically (L² sums 0.3285, 0.3331, 0.3333 → 1/3). |
| 11 | Anchored slopes space | L² of slopes | F07 (new static): slope bars g on four quarters above the accumulated curve f, aligned on the same t-axis; then the definition. |
| 12 | Evaluation by an inner product: kₓ=min(x,·) | F07 | Lab L2: query slider x only; the kernel section's slope indicator 1_[0,x] drawn under the slopes so the overlap ∫₀ˣg is shaded. Fixed slopes (2,−1,1,0); the "attain the bound" case is a sentence + practice B rather than a button. |
| 13 | RKHS definition; norm as Sobolev energy (edge) | L2 | Text: this space is W₂¹ with f(0)=0; Matérn/Sobolev statement with Kanagawa conditions; where "smoothness" stops being faithful. |
| 14 | PSD kernels from features | Gram matrices (Matrix Decompositions) | F08 canonical lift: points on a line labelled by class, mapped to (x, x²) where a line separates them; then the Gram matrix of the lifted points drawn as a cell grid whose entries are the dot products. |
| 15 | Invalid similarities | F08 Gram grid | Lab L3: one choice (polynomial / bigram / invalid); the 3×3 grid with each cᵢKᵢⱼcⱼ cell signed and summed. |
| 16 | Building kernels (new rung) | PSD | Closure rules with one-line reasons (sum of squares, Schur product named for products) — compact text. |
| 17 | PSD → RKHS (Moore–Aronszajn) | Kernel sections, completion (§1) | Text kept; refer back to F03 completion explicitly. |
| 18 | RBF has infinitely many features | Feature maps | Series kept; index j. |
| 19 | Invisible components; representer theorem | Projection F04, kernel sections | Lab L4: wiggle amplitude A slider + one toggle "add a reading at .25". F04's reduced redraw beside it labels W=span{kₓᵢ}. |
| 20 | Minimal-energy interpolation and splines (new history) | L4 | Text; Kimeldorf–Wahba; ∫(f″)² → cubic spline sentence. |
| 21 | KRR objective and solution | Representer | F11 (new static): the fit drawn as the sum of its signed weighted sections α₁k(x₁,·)+α₂k(x₂,·) for the original two-point example, each section in its own hue, the sum in amber. Then the derivation; then the original programme. |
| 22 | λ trades fit for norm | F11 | Lab L5: one λ slider on the five-point fixture with γ fixed at 10; sections, sum, residual sticks; readout of training MSE, ‖f‖². Duplicate-location case becomes static F12 (two coincident rows, coefficients large/opposite, same prediction). |
| 23 | Library route | KRR | Unchanged MechanismProgram bridge (shared component, not edited). |
| 24 | Bandwidth, scaling, validation | λ | Lab L6 (moved from L5's γ slider): γ slider only, train/validation points distinguished by shape, validation MSE readout. Capstone programme follows. |
| 25 | Costs and approximations | Gram size | Text + table kept; notation K_XZ, K_ZZ, D. |
| 26 | Expectation as a functional; kernel mean | Riesz F05 | Text; then Lab L7: γ slider + "set Q equal to P" toggle; atoms drawn as stems with probabilities; witness curve drawn on the same x-axis. |
| 27 | Characteristic vs universal | L7 | Text kept. |
| 28 | Integration rule; μ_U = kernel mean of the uniform law | §8 μ_P | Lab L8: node x slider only, optimal weight computed; μ_U, its projection w·kₓ and the dotted residual drawn. |
| 29 | Integral operator, Mercer on the running kernel | ONB F06, §3 energy | F13 (replaces the text rows): first three modes of min(x,t) with τⱼ labels, and the kernel rebuilt from 1/3/10 terms at (.3,.8) → .350, .298, .300; energy identity Σaⱼ²/τⱼ=∫(f′)² for f(t)=t (0.811, 0.933, 0.980 → 1). |
| 30 | Adjoint, ill-posed inverse, Tikhonov | Bounded maps | Text kept; KRR named as Tikhonov regularisation. |
| 31 | GP mean, Brownian paths, KL basis | F13 | Text kept; add: the F13 modes are Brownian motion's Karhunen–Loève basis, with random coefficients whose variances are τⱼ, and Σ(coefficient²/τⱼ) diverges — the same membership statement from the spectral side. |
| 32 | NTK and lazy training (deeper, new) | KRR, Mercer | Text only; dated sources. |

## 4. Foundational visual decisions and lab contracts

Basic objects: a function as a vector; a norm as a measurement of a difference; a closed subspace with a projection; a functional as a direction; a kernel section; a Gram matrix; a fit as a combination of sections; a distribution's mean element. Anatomy: F07/L2 (slopes → curve → section → overlap). Operation: F11 then L5 (one complete fit traced). Composition: F04 redrawn beside L4 (evaluation span as the projection subspace). Contrast: L1 (L² vs evaluation), L3 (valid vs invalid), L4 (visible vs invisible component), L7 (polynomial vs Gaussian means).

Colour (math visual vocabulary): amber `#edc267` = the selected/result object (the fitted function, the current query, the projection p); pale neutral `#ded5bf` = fixed references (axes, the target f in F04, anchors); muted cyan `#97bfca` dashed = the comparison operand (second curve g in F01, Q in L7, the wiggle in L4); dotted = residuals. Kernel sections in F11/L5 need identity across views: each data point keeps one hue for its point, its section and its coefficient label (a small set of distinct semantic hues, labelled), while the sum is amber — a deliberate local identity encoding, stated in the lead sentence. Signs use + / − labels as well as colour.

| ID | Kind | Placement | Controls | Question it answers |
| --- | --- | --- | --- | --- |
| F01 | static SVG | §1 opening | — | What does adding two curves mean? |
| F02 | static SVG, 3 small panels sharing a t-axis | §1 before the norm table | — | Which differences does each norm see? |
| F03 | static SVG bars | §1 completeness | — | What is missing from the finite-support space? |
| L1 | lab | §2 | η slider, reset | Does L² size control a point value? |
| F04 | static SVG | §2 projection | — | What is a closest point and why is the residual perpendicular? |
| F05 | static SVG | §2 Riesz | — | How does a measurement become a direction? |
| F06 | static SVG | §2 deeper ONB | — | How do infinitely many coordinates rebuild a curve? |
| F07 | static SVG | §3 opening | — | How do slopes become a curve? |
| L2 | lab | §3 | x slider, reset | Why does min(x,·) read exactly f(x)? |
| F08 | static SVG | §4 opening | — | What does a feature map do, and where do Gram entries come from? |
| L3 | lab | §4 | kernel choice | Why must every coefficient vector be checked? |
| L4 | lab | §5 | A slider, "reading at .25" toggle, reset | What can the data not see, and what does the norm see? |
| F11 | static SVG | §6 before the derivation | — | How is a kernel fit built? |
| L5 | lab | §6 after the original programme | λ slider, reset | What does λ trade? |
| F12 | static SVG | §6 duplicates | — | Why can coefficients be non-unique while the function is unique? |
| L6 | lab | §7 | γ slider, reset | How does bandwidth change what counts as nearby? |
| L7 | lab | §8 | γ slider, "Q = P" toggle | What do polynomial means miss that a Gaussian witness catches? |
| L8 | lab | §9 | node slider, reset | Where should one reading go? |
| F13 | static SVG, two panels | §10 Mercer | — | What are the kernel's modes and how do they price a function? |

Every drawing: labels on the marks, values in reflowing HTML text where geometry cannot carry them, a text equivalent, `data-mechanism="FA-F01"…` markers for the normal-reader check, equal x/y scales where angle/length is a claim (F04, F05, F08), shared domains across comparable panels (no silent rescaling in labs: L5 and L6 keep a fixed y-range). At 390 px multi-panel figures stack; at 768 px with 200% text labels must not overlap (check painted marks). No prediction gates; reset restores defaults; readouts are one live sentence.

## 5. First-pass route and ladder per section

Opening (shared component): summary unchanged in substance; first pass = §§1–6 core (skip the marked deeper subsections: L² completeness proof, ONB, Moore–Aronszajn detail, intercept), then §7 capstone, then practice A–E; return for §§8–10 and deeper branches. Prerequisites: Vectors, Matrix Decompositions, Measure Theory, linked by anchor after checking their actual headings in the content phase.

Each section follows the ladder: intuition with a drawing → hand-traced example with every number → formal statement tied to the drawing → derivation → edges/counterexample → code/practice. Rungs 4–6 that interrupt the first pass are H3 subsections whose first line says "Deeper:". Each section opens with a bridge from the previous section's result and closes with what was gained. The bridge sentences planned:

- §1→§2: "We can now measure a whole curve. The next question is which single readings of a curve that measurement controls."
- §2→§3: "L² cannot control a point value. Build a space whose norm can."
- §3→§4: "min(x,t) came from one space. Can we start from a similarity and get a space?"
- §4→§5: "With a kernel's space in hand, fit data — and find out why only n directions matter."
- §5→§6: "Interpolation trusts every reading. Noisy readings need a trade-off."
- §6→§7: "λ and γ must be chosen without fooling ourselves, and n×n matrices get expensive."
- §7→§8: "Evaluation was one bounded functional; expectation is another."
- §8→§9: "The uniform law's mean element is the integration rule's representer."
- §9→§10: "Every kernel we used defines an operator; its spectrum explains the norms we have been computing."

## 6. Code, practice and resources

Programmes: all eleven kept with outputs; names unchanged. Variable renames in displayed prose only where they collide (code identifiers stay unless a displayed name contradicts the new notation — then the programme and its recorded output are re-executed and re-recorded, not hand-edited). New programme `min_kernel_modes.py` (NumPy/SciPy): modes, eigen-identity, kernel reconstruction and the energy sum for f(t)=t, from `design-fixtures-r1.py` reorganised as teaching code with explained output.

Practice A–I kept (A: rename ε→η). New:

- **J. Finite-rank Mercer** (moved from the §10 body): k=1+xz under uniform [−1,1]; compute modes, eigenvalues and both norms of 2+3x (7 and 13, retained values).
- **K. Expand a changed function in the sine modes**: f(t)=t² belongs to the anchored space (f(0)=0, f′=2t ∈ L²). Compute ∫(f′)²=4/3 directly, the first three coefficients aⱼ (.416549, −.154397, .040015) and explain why the partial energy sums Σaⱼ²/τⱼ approach 4/3 from below (1, 3, 10, 400 terms: .428127, 1.056267, 1.252571, 1.331307) while the L² sums reach ∫f²=1/5 almost at once (.173513, .198953, .199973, .2). Values from a quick SciPy check on 17 Oct 2026; the content phase adds them to the programme's verified output.
- **L. Diagnose an NTK claim**: decide which of three statements about wide networks follows from the kernel-regime result and which needs feature learning. Conceptual; solution cites the stated assumptions.

Resources: keep MIT 18.102, Schölkopf–Herbrich–Smola, Sriperumbudur et al., Rahimi–Recht, scikit-learn guides; add Paulsen & Raghupathi (book-length RKHS course), Kanagawa et al. (kernels ↔ GPs), Jacot et al. (NTK). Annotations describe learner value only.

## 7. Implementation contract

- Root `<div className="lesson-pilot functional-analysis-lesson lesson-flow">` importing `lesson-flow.css`; labs built from `FlowLab`, `FlowControls`, `FlowSlider`, `FlowChoice`, `FlowReadout`, `FlowCheck`.
- Topic-owned files: rewrite `FunctionalAnalysisLabs.jsx` into `FunctionalAnalysisDrawings.jsx` (static F-figures) and `FunctionalAnalysisLabs.jsx` (L1–L8), keep `functional-analysis-models.js` (extend with min-kernel modes), `functional-analysis-labs.css` (restyle; no chrome). `functional-framework-lessons.css` belongs to JAX/TensorFlow — untouched.
- No shared reader component or CSS edits. MechanismProgram, Code, LessonCodeDownloads, Sources, LessonIntro used as-is.
- Displayed outputs and recorded stdout stay bound to programmes; any changed programme is re-executed.
- Verification: native programme re-execution; recompute every prose/caption/figure number (a checker reading the values from the source); private build `dist-functional-analysis` on port 5836; Playwright Edge at 1280 / 390 / 768@200%; open screenshots of every figure and every lab's non-default state; keyboard operation; `data-mechanism` visibility for all figures.

## 8. Open research questions for the content phase

- R1: Steinwart & Christmann (2008) Cor. 4.44 exact hypotheses for "Gaussian RKHS contains no nonzero constant" (domain with nonempty interior?). Use only if confirmed.
- R2: confirm Lee et al. 2019 and Chizat et al. 2019 claims and Bach (2024) chapter for the NTK subsection.
- R3: confirm a dated source for large-scale KRR solvers (Falkon 2017) or drop the sentence.
- R4: re-check the prerequisite lessons' current anchors and inner-product notation before linking.

## 9. Fixture evidence

`design-fixtures-r1.py` (stdout in `design-fixtures-r1.stdout.txt`), Python 3.12.8, NumPy, SciPy, run 17 Oct 2026: min-kernel eigen-identity to 9 digits for j=1,2,3; L² orthonormality; kernel reconstruction at (.3,.8): .349980, .297694, .300076, .300000 for 1/3/10/200 terms; f(t)=t coefficients .573159, −.063684, .022926 (numeric = closed form √2(−1)^{j+1}/((j−½)π)²); L² partial sums → 1/3 and energy partial sums .810569, .933056, .979753, .999899 → 1; uniform kernel mean equals t−t²/2 at four points; ‖μ_U‖²=1/3; retained fixtures (spike 1/12 and 16 at η=1/8, invalid form −.6 with eigenvalue −.272792, quadrature 5/96 and 1/27) unchanged.
