# Conditioning, Stability & Numerical Analysis — reading-flow design r1

Stable ID `conditioning-stability-numerical-analysis`. Mode: **improve**, full delivery (design → independent design review → content → implementation → independent runtime review → integration). This file is stage 1 (assess, research, design). It stops for independent design review; no lesson source has changed.

- Ledger revision being superseded: 2 (both phases recorded complete, effective state stale because the skill changed). This revision becomes **3**.
- Previous design and research history: [../../CONDITIONING-STABILITY-LESSON-DESIGN.md](../../CONDITIONING-STABILITY-LESSON-DESIGN.md) (11 September 2026). Its derivations, fixtures, ownership decisions and resource ledger remain valid and are reused, not repeated. This design records what changes and why.
- Rollback copy of the published lesson with SHA256 hashes: `original/revision-2-published/` (git-ignored, local only).
- Every number in this design is computed by [design-fixtures-r1.py](design-fixtures-r1.py); output saved in [design-fixtures-r1.stdout.txt](design-fixtures-r1.stdout.txt) (Python 3.12.8, NumPy 2.4.4, ml_dtypes 0.5.3, PyTorch 2.6.0).
- The topic is absent from `docs/teaching/deep-research-registry.json`, so this revision runs the full deep-dive pass (§2 below).

## 1. Assessment of the published lesson

The September lesson is mathematically careful and should be kept: the two-channel measurement problem, the four error links, the rounding lattice, the rationalized square root with an exact dyadic reference, the finite perturbation bounds, the two backward-error witnesses, the summation trees, mixed-precision refinement, the consistent-but-unstable recurrence, the accuracy report and ten practice tasks with complete solutions.

What fails the current skill:

| Problem | Evidence in the published source | Failure mode |
| --- | --- | --- |
| Card framing and titled labs | Every lab is a `<section className="conditioning-lab">` with its own `<h3>` title; `Callout`, `Checkpoint`, `LessonTable`, `RunnableExample` and `LessonIntro` from the older LessonElements kit | 1 |
| The basic objects are almost never drawn | The whole labs file contains one `<svg>` and twelve `<text>` marks; three of eight "figures" are tables. The floating-point number line, a rounding map, the evaluation graph, the perturbed intersection, the backward-error perturbation of the matrix and the summation tree are described or tabulated, not drawn | 3, 15 |
| Symbols with two meanings | δ is the rounding factor in fl(a op b)=(a op b)(1+δ) **and** the change in the second reading **and** the per-step disturbance δₖ; u is unit roundoff **and** the ODE solution u(t) in §8; ε is the channel coefficient while the text discusses "machine epsilon"; ε_A, ε_b (relative data perturbation sizes) sit next to ε | 6 |
| Figure-before-walkthrough order | Several labs follow paragraphs that already describe their result (e.g. the summation paragraph states which order loses the one before the tree appears) | 1 |
| No machine-learning practice | The lesson never mentions float16, bfloat16, FP8, mixed-precision training, loss scaling, the optimizer ε, softmax/log-sum-exp or one-pass variance — the places an ML engineer meets these ideas daily | depth |
| Process language | "The browser compares stored answers with the rational interval…", "checked runtime", "This transparent example does not claim to reproduce every driver safeguard" (author-facing hedges) | 12 |

The ten H2 section anchors are kept unchanged (no other lesson links into them today, but the Decision Theory and Numerical PDE notes refer to sections by number). New material enters as subsections inside existing sections.

## 2. Deep-dive research and coverage map

### Canonical treatments read for this pass

- **Trefethen & Bau, *Numerical Linear Algebra* (1997), Lectures 12–15** (conditioning, floating point, stability, stability of Householder) — the practitioner's first reference for the condition/stability split and backward stability. Section list compared below.
- **Higham, *Accuracy and Stability of Numerical Algorithms* (2nd ed., 2002), Ch. 1–4, 7** — rounding model, γₙ, summation, perturbation theory for linear systems, componentwise backward error.
- **Driscoll & Braun, *Fundamentals of Numerical Computation*, Ch. 1** (free online) — the accessible written alternative already in the resources.
- **Goldberg (1991)** and **IEEE 754-2019** for representation; **Higham & Mary (2019), "A new approach to probabilistic rounding error analysis"**, SIAM J. Sci. Comput. 41(5):A2815–A2835, DOI 10.1137/18M1226312 — the √n·u behaviour of accumulated rounding.
- **Blanchard, Higham & Higham (2021), "Accurately computing the log-sum-exp and softmax functions"**, IMA J. Numer. Anal. 41(4), DOI 10.1093/imanum/draa038 (arXiv 1909.03469) — shifted log-sum-exp and softmax; shift is about as accurate as unshifted when no overflow occurs, and a division-free softmax variant can lose accuracy.
- **Micikevicius et al. (2018), "Mixed precision training"**, ICLR (arXiv 1710.03740) — float32 master weights, float16 compute, loss scaling. **Micikevicius et al. (2022), "FP8 formats for deep learning"** (arXiv 2209.05433, Table 1) — E4M3 max 448, E5M2 max 57344.
- **Chan, Golub & LeVeque (1983), "Algorithms for computing the sample variance"**, Amer. Statistician 37(3) and **Welford (1962)** — one-pass variance cancellation and the stable update.
- **Carson & Higham (2018)** / **Higham & Mary (2022), "Mixed precision algorithms in numerical linear algebra"**, Acta Numerica 31 — refinement in several precisions (already used for §7's experiment).
- Current documentation, read 18 October 2026: PyTorch 2.14 `torch.amp` page (autocast default `torch.float16` on CUDA and `torch.bfloat16` on CPU; `torch.amp.GradScaler("cuda", …)` replaces the deprecated `torch.cuda.amp.GradScaler`; scaling exists because small float16 gradients "flush to zero"); Python 3.12 `sum` note ("Summation of floats switched to an algorithm that gives higher accuracy on most builds"); NumPy `finfo`/`isclose`; `math.fsum`, `math.ulp`, `math.nextafter`; `torch.finfo`, `torch.logsumexp`; Adam default `eps=1e-8` (checked in PyTorch 2.6 locally).

### Seven questions, answered per concept (condensed)

| Concept | Why it exists | How it works (worked example) | Why it works | When it fails | Alternatives | Real implementations | Where practice is heading |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Representable numbers, rounding | Finite bits must stand for reals | 4-bit lattice: 17/16→1, 19/16→5/4; binary64 1+u→1, 1+3u→1+4u | Nearest-even makes rounding unbiased at ties | Range (overflow 300²→inf in float16), subnormals, NaN | Decimal, rational, interval arithmetic | IEEE 754-2019; `math.ulp`, `finfo` | Low-precision formats (bf16, FP8 E4M3/E5M2), microscaling formats (named only, dated) |
| Error measures, norms | "How wrong" needs a scale | 2 m vs 2.01 m: 0.01 m, 0.5 % | Relative error is scale-free | Zero reference; mixed units | Weighted norms, componentwise | `np.isclose`, `math.isclose` asymmetry | Tolerances stated per quantity |
| Conditioning | Separates the problem from the method | κ∞=1089/16 at ε=1/16; bound 33/256 vs actual 1/16 | First-order perturbation of the solution map | Worst-case over directions; ε=0 singular | Componentwise/structured condition | `np.linalg.cond`, LAPACK estimators | Condition estimates in solvers' reports |
| Stability, backward error | Judge an algorithm by the nearby problem it solved | diag fixture: normwise 5e-7, componentwise 1 | Residual = data change that explains x̂ | Small backward error ≠ small forward error | Forward/mixed stability | LAPACK `berr` | Mixed precision with residuals in higher precision |
| Cancellation and reformulation | Subtraction exposes earlier error | √(1+x)−1 at 2⁻⁵⁴: direct 0, rationalized 2.7755575615628914e-17 | κ_f≈1, so the loss is the method's | Reformulation must be exact algebra | `expm1`, `log1p`, `hypot` | Python `math` | — |
| Summation | Most reductions are sums | [1e16,1,−1e16] naive 0; Neumaier/fsum 1; [2⁵³,1,1,1,1] naive and builtin `sum` 2⁵³, fsum 2⁵³+4 | Each add rounds; error γₙΣ|xᵢ| | Order dependence; κ_sum large | Pairwise, Kahan, Neumaier, fsum | NumPy pairwise `sum`; Python 3.12 `sum` | Probabilistic √n·u bounds; float32 accumulate for low-precision dot products |
| Stable ML primitives (new) | Exponentials overflow; one-pass moments cancel | z=(1000,999,998): naive inf/NaN, shifted 1000.4076059644444; variance of 10⁹+(4,7,13,16): one-pass −170.667, two-pass and Welford 30 | Shift by max leaves value unchanged exactly; centring removes the shared offset | float16 exp(12)=inf even shifted if not cast | log-softmax, Welford/Chan | `torch.logsumexp`, `scipy.special.logsumexp` | Fused kernels (named only) |
| Mixed precision training (new) | Low precision is fast but small values vanish | Adam ε=1e-8 → 0 in float16, ≈1.00117e-8 in bf16; gradient 1e-8 → 0, scaled by 2¹⁶ survives, unscaled relative error 2.83e-4; float16 counter stalls at 2048, bf16 at 256 | Scaling moves values into the normal range; float32 master copy keeps small updates | Overflow from too large a scale (dynamic scaling backs off) | bf16 (range of float32, 8 bits precision) | `torch.autocast`, `torch.amp.GradScaler` | FP8 with per-tensor scales |
| Refinement | Cheap low-precision factor, accurate residual | float32 LU + float64 residual recovers stored-input solution at ε=2⁻²⁰; factor singular at 2⁻²⁴ | e_{k+1}=(I−M⁻¹A)eₖ contraction | Singular factor; κ too large for the low precision | Higher-precision factor | SciPy `lu_factor`/`lu_solve` | Three-precision refinement on GPUs |
| Propagation, consistency, convergence | Repeated steps compound errors | e₈=255/64 for the consistent-but-unstable method; nonnormal B peaks at 10 | Root condition; (1+Lh)ᴺ≤e^{LT} | Parasitic roots; nonnormal transients | Zero-stable methods | ODE solvers | — |

### Coverage map

| Idea | Status in revision 2 | Decision |
| --- | --- | --- |
| Error layers, absolute/relative, ∞-norm | Present, correct | Keep; draw the layer chain (CS01) |
| Representable numbers, unit roundoff, subnormals | Present, correct | Keep; draw the number line (CS02, CS03) |
| Low-precision formats used in ML (float16, bfloat16, FP8) | **Missing** | Add to §2 as "Deeper: the formats a training run uses" with a format anatomy drawing (CS04) and the computed table |
| Cancellation, rationalization, expm1/log1p | Present | Keep; draw the evaluation graph (CS05) |
| Log-sum-exp and softmax shift | **Missing** (the Entropy lesson §7 uses stable logits but doesn't analyse them) | Add to §3 after rationalization; link Entropy §7 for its use in cross-entropy |
| One-pass variance cancellation, Welford | **Missing** | Add to §3 as the second reformulation (CS07) |
| Linear sensitivity, κ, finite bounds | Present, correct | Keep; draw perturbed intersection (CS08) |
| Normwise/componentwise backward error | Present, correct | Keep; draw the perturbation ledger as a matrix picture (CS10) |
| Summation, γₙ, compensated sums, fsum | Present | Keep; correct the Python `sum` statement to the measured behaviour; add the √n·u probabilistic view (Higham & Mary 2019) with the seeded 10⁶ float32 experiment |
| Repair menu, refinement, normal equations | Present | Keep |
| Mixed-precision training, loss scaling, optimizer ε | **Missing** | Add to §7 "Deeper: precision roles in a training step" (CS14) |
| Propagation, consistency, nonnormal growth | Present | Keep; draw the multiplier picture (CS15) |
| Accuracy report, tolerances | Present | Keep |
| fma, guard digits, compiler reassociation, GPU reductions | Excluded | Owned by the planned *Floating-Point Representation & Numerical Error* topic (note exists) |
| Pseudospectra, interval arithmetic packages, Krylov | Excluded | Beyond scope; named in further learning only |
| Stochastic rounding | Missing | Mention in one sentence in the mixed-precision subsection (why it helps low-precision accumulation); route detail to the GPU floating-point note |

Trefethen & Bau section list compared: Lectures 12 (conditioning, condition of matrix–vector product and of systems) — covered; 13 (floating point axioms) — covered; 14 (stability, backward stability, accuracy of backward stable algorithms) — covered, and the lesson adds the explicit "forward ≲ κ × backward" statement with its conditions; 15 (stability of an inner product/outer product and of back substitution) — the outer-product example (stable but not backward stable) is added as a one-paragraph contrast to §6's `1+x` example. Householder stability is left to Matrix Decompositions.

### Misconceptions (to be corrected at their point of need)

The eleven from the blueprint are kept. Added from the deep-dive:

1. "bfloat16 is just a less precise float16" — it trades precision (8 significant bits) for float32's exponent range; float16 has 11 bits but overflows at 65504.
2. "Loss scaling changes the gradient" — exact scaling by a power of two only moves exponents; unscaling in float32 returns the intended value up to the float16 rounding (relative error 2.83e-4 in the fixture).
3. "Subtracting the maximum in softmax is an approximation" — it is an exact identity; the shifted formula is about as accurate as the unshifted one when the unshifted one does not overflow.
4. "Variance can't be negative" — mathematically true, but the one-pass formula returns −170.667 for data whose exact sample variance is 30.
5. "Python's `sum` is now exact for floats" — it is more accurate on most builds, but on [2⁵³,1,1,1,1] it returns 2⁵³ while `fsum` returns 2⁵³+4.
6. "Rounding errors add up to n·u" — that is a worst-case bound; with independent-looking errors the typical growth is closer to √n·u (seeded 10⁶ float32 sum: naive relative error 1.268e-6, worst-case bound 0.0596, √n·u 5.96e-5).

## 3. Continuity contract

- **Arrives from:** Numerical Methods §2 "Attach a meaning to accuracy" (absolute/relative error vocabulary) and §6 "Choose a useful finite step" (truncation versus rounding trade-off — §2 of this lesson links back to it when introducing u); Vectors, Matrices & Tensor Operations §4 "A matrix is also a map" (matrix–vector action used for ∞-norm row sums). Optional reviews: Matrix Decompositions §6 "Numerical answers need more than a small residual"; ODE §10 "Build a numerical step and track its error"; Entropy §7 "Compute and interpret log loss" (stable logits).
- **Reuses:** the two-channel matrix A_ε, readings b, the diag(1,10⁻⁶) residual fixture from Numerical Methods, the 4-bit lattice and every September fixture.
- **New contribution:** separating data sensitivity from algorithm error, quantified; the ML precision formats and stable primitives.
- **Leaves for:** Decision Theory (next in module) — how numerical uncertainty bounds feed a decision; *Floating-Point Representation & Numerical Error* (GPU) — fma, reductions, hardware; Numerical PDEs — mesh norms and defect normalization (existing open notes).

Title: keep "Conditioning, Stability & Numerical Analysis" — the ML additions are applications of the same outcomes, not a new promise.

Real dataset: none. This lesson's mechanisms need exactly representable constructed inputs whose exact answers are known; a real dataset would add measurement noise that hides the arithmetic. Recorded as a deliberate decision.

## 4. Notation (one meaning per symbol)

| Symbol | Meaning in r3 | Change from r2 |
| --- | --- | --- |
| x, x̂ | exact solution of the stored problem; computed solution | — |
| A_ε, b | two-channel matrix and readings; ε is the channel difference coefficient only | the phrase "machine epsilon" is never used; the gap above 1 is written "gap(1)" and the unit roundoff u |
| u | unit roundoff (half the gap above 1) | the ODE solution in §8 becomes y(t) (r2 used u(t)) |
| δ | rounding factor in fl(a∘b)=(a∘b)(1+δ), |δ|≤u | the second-reading change becomes β (r2 used δ); per-step disturbances become dₖ with |dₖ|≤ρ (r2 used δₖ) |
| α_A, α_b | relative normwise data perturbation sizes | r2 used ε_A, ε_b (clashed with ε) |
| κ, κ∞, κ_f, κ_sum | condition numbers, subscript names the problem/norm | — |
| r, η, η_c | residual, normwise and componentwise backward error | — |
| γₙ | nu/(1−nu) | — |
| q, ρ, C, L, h, N, T, τ_h | multiplier, disturbance bound, defect constant, Lipschitz-type constant, step, steps, horizon, consistency defect | — |
| ε_Adam | Adam's stabilizing constant, written with its subscript wherever it appears | new |
| s, σ | loss scale; σ² sample variance | new |

## 5. Concept map (hurdles in reading order)

Each row lists the support available **before** first use; nothing depends on later teaching.

| # | Hurdle | Prior support | Mechanism and worked example | Representation | Core / deeper |
| --- | --- | --- | --- | --- | --- |
| 1 | Which answer are we checking? | Numerical Methods §2 | Intended data → stored data → exact answer of stored problem → computed answer; three error links | CS01 chain drawing | core |
| 2 | Size and units of an error | §1 | 2 m vs 2.01 m; ‖(−3,2)‖∞=3; ∞-norm row sum | inline | core |
| 3 | A computer stores a grid, not the reals | 2 | 4-bit lattice, gaps 1/8 then 1/4, ties 17/16→1, 19/16→5/4 | CS02 number line with cells (lab L1, 1 control) | core |
| 4 | Unit roundoff and the error model | 3 | binary64 53 bits, gap(1)=2⁻⁵², u=2⁻⁵³, 1+u→1, 1+3u→1+4u; fl(a∘b)=(a∘b)(1+δ) under stated assumptions | CS03 relative-error band drawing | core |
| 5 | Range is separate from precision | 4 | normal/subnormal/overflow; 10000000000000001 → 10¹⁶ | inline on CS03 | core |
| 6 | ML formats | 3–5 | float16/bf16/FP8 anatomy and computed table; counters stall at 2048 / 256 | CS04 bit-field anatomy | deeper |
| 7 | A good problem can have a bad evaluation path | 4 | √(1+x)−1 vs x/(√(1+x)+1) at 2⁻⁵⁴ | CS05 evaluation graph with values on each node (lab L2, 1 control) | core |
| 8 | The function's own sensitivity | 7, derivative from prerequisites | κ_f(x) → 1, so loss is the method's | inline | core |
| 9 | Shift identities in ML | 7 | log-sum-exp at (1000,999,998); softmax; link Entropy §7 | CS06 shifted-exponent drawing | core (short) |
| 10 | One-pass variance | 7 | 10⁹+(4,7,13,16): −170.667 vs 30; Welford update traced | CS07 offset-and-squares drawing | deeper |
| 11 | Data sensitivity | 1 | A_ε, reading change β; x=(1−β/ε, 1+β/ε) | CS08 two near-parallel lines, perturbed intersection (lab L3, 2 controls: ε, β) | core |
| 12 | Condition number as amplification bound | 11, 2 | κ∞=(2+ε)²/ε; at ε=1/16, β=1/256: actual 1/16 vs bound 33/256 | CS09 amplification arrow picture (input ball → output ellipse, ∞-norm squares) | core |
| 13 | Residual and backward error | 12 | diag fixture; normwise 5e-7 with witness; componentwise 1 | CS10 matrix-and-RHS perturbation ledger drawn as cells (lab L4, 1 control: model) | core |
| 14 | Forward ≲ κ × backward | 12, 13 | 2κη/(1−κη) when κη<1 | inline equation with the chain from CS01 | core |
| 15 | Scaling | 13 | row scaled by 10⁶: κ→1, η→1/2, η_c stays 1, uncertainty rescales | toggled state of CS10 | deeper |
| 16 | Summation order | 4 | [1e16,1,−1e16] trees; compensated sums | CS11 summation trees with lost low part (lab L5, 1 control: method; order as preset list) | core |
| 17 | Problem vs algorithm in a sum | 16 | κ_sum=Σ|xᵢ|/|s|; γₙ bound | inline | core |
| 18 | Typical vs worst-case growth | 17 | seeded 10⁶ float32 sum; √n·u | CS12 log-scale bar comparison (computed) | deeper |
| 19 | Choose a repair | 7–17 | repair menu vs regularization | CS13 decision drawing: which link of CS01 each repair acts on | core |
| 20 | Refinement | 13, 19 | float32 factor, float64 residual; succeeds at 2⁻²⁰, factor singular at 2⁻²⁴ | step table (deliberately a table: iterates) | deeper |
| 21 | Precision roles in a training step | 6, 19, 20 | float32 master weights; float16 forward/backward; loss scale s=2¹⁶ rescues 1e-8; ε_Adam=1e-8 → 0 in float16; bf16 needs no scaling | CS14 training-step dataflow with dtype on each edge | deeper |
| 22 | Normal equations square κ | 12 | for rows (1,1),(1,1±10⁻⁴): κ₂(A)=24494.9 → κ₂(AᵀA)≈6×10⁸; for rows (1,1),(1,1±2⁻²⁷) the Gram entry 3+2⁻⁵³ is stored as 3 and AᵀA becomes singular while lstsq returns (1,−1) | inline | deeper |
| 23 | Error propagation | 4 | eₖ₊₁=q eₖ+dₖ; plateau 1/50 | CS15 multiplier picture + lab L6 (1 control: disturbance pattern) | core |
| 24 | Consistency ≠ convergence | 23, ODE §10 link | parasitic root 2; e₈=255/64 | inline trace | core |
| 25 | Nonnormal transients | 23 | B=[[1/2,10],[0,1/2]], peak 10 | small two-coordinate trace inside CS15 | deeper |
| 26 | Defect + residual → global error | 13, 23 | A_h(x̂_h−u_h)=τ_h−r_h | CS16 (existing DefectResidualFigure redrawn as a chain) | deeper |
| 27 | Accuracy report | all | ε=2⁻¹⁶ capstone | prose + code | core |

First-pass route: §1–§6 core rows, §7 repair menu (row 19), §8 rows 23–24, §9. Deeper blocks (rows 6, 10, 15, 18, 20–22, 25–26) are marked "Deeper" in the reading flow, placed after the core idea, visible (no disclosure).

## 6. Foundational visual decisions (drawings, not boxed text)

Colour contract (math visual vocabulary): amber `#edc267` = the selected/computed result; pale neutral `#ded5bf` = exact/reference objects; muted cyan `#97bfca` dashed = comparison/perturbed object; grey hatching = lost or discarded part. No green. Error links in CS01 are distinguished by **dash pattern and label** (data: dotted, arithmetic: solid, model: long-dash), never hue alone.

| ID | Placement | Question it answers | Drawn entities (labels on the object) | Notes |
| --- | --- | --- | --- | --- |
| CS01 | §1 before "Give an error a size" | Which error does a higher-precision rerun fix? | four nodes (intended data, stored data, exact answer of stored problem, computed answer) joined by three labelled links; forward error and backward error drawn as arcs between answer nodes and data nodes | anatomy; reused in §5 and §7 |
| CS02 | §2 | Which neighbour does a value round to, and why does the gap double? | number line 1…4 with every 4-bit value as a tick, cells as shaded intervals, midpoints marked; 17/16 and 19/16 drawn as arrows to their winners | lab L1: one control (value, keyboard and slider over a fixed list of exact dyadic inputs) |
| CS03 | §2 | What does "relative error ≤ u" look like? | log-scale axis with the ±u relative band around each stored value; normal/subnormal boundary and overflow wall marked | static |
| CS04 | §2 Deeper | How do float16, bfloat16, FP8 differ? | bit-field bars (sign/exponent/significand) drawn to scale for 6 formats; beside each, its gap(1) and max from the fixtures | static; table of values in reflowing HTML beneath |
| CS05 | §3 | Where does the direct formula lose the answer? | two computation graphs (direct, rationalized) with the stored value at each node for x=2⁻⁵⁴; the cancelling subtraction node outlined | lab L2: one control (exponent k of x=±2⁻ᵏ) |
| CS06 | §3 | Why subtract the maximum? | exponent number line: zᵢ and zᵢ−max, the overflow wall at log(max float); arrows show the shift | static |
| CS07 | §3 Deeper | Why does Σx²−(Σx)²/n cancel? | four bars of height 10⁹+vᵢ with the shared offset hatched and the deviations amber; Welford's running mean traced in 4 steps | static |
| CS08 | §4 | Why do near-parallel measurements amplify reading changes? | two lines in the (x₁,x₂) plane at true scale, exact and perturbed intersections, the β shift drawn on the second line | lab L3: ε and β (2 controls); ε=0 shows coincident/parallel state without an inverse |
| CS09 | §4 | What does κ bound? | ∞-norm square of reading changes mapped to the parallelogram of answer changes; the worst-case corner marked; actual β point inside | static, computed from A_ε at ε=1/16 |
| CS10 | §5 | What may a backward error change? | the 2×2 matrix and RHS drawn as cells; normwise witness changes highlighted (including the zero A₂₁); componentwise model shows A₂₁ locked | lab L4: one control (perturbation model; scaling as a second preset of the same control) |
| CS11 | §6 | Where does the 1 disappear? | binary trees for left fold and balanced tree with the stored subtotal on each node; the compensation channel drawn as a second wire carrying the low part | lab L5: one control (method); input orders listed beside |
| CS12 | §6 Deeper | Worst case vs typical error | log-scale horizontal bars: n·u, √n·u, observed naive float32, observed pairwise | computed from the seeded experiment |
| CS13 | §7 | Which link does each repair act on? | CS01 redrawn with each repair attached to its link | static |
| CS14 | §7 Deeper | Where does each dtype live in a training step? | dataflow: float32 master weights → cast → float16 forward → loss × s → float16 backward → unscale in float32 → optimizer (ε_Adam) → update | static |
| CS15 | §8 | Damping or amplification? | stem plot of eₖ for the three disturbance patterns beside the geometric envelope; a small inset of the nonnormal trace | lab L6: one control (pattern) |
| CS16 | §8 Deeper | How do defect and residual combine? | chain u_h → τ_h → x̂_h → r_h with the bound | static |

Each lab shows its current output immediately, has a reset, keyboard operation and a text equivalent. Fixture checks (null case included) are listed in design-fixtures-r1 sections A, F, G, H, I, M; the implementer extends them to every reachable control state.

## 7. Code: scratch and library routes

| Outcome | Scratch route (explained) | Library route |
| --- | --- | --- |
| Rounding, ulp | exact `Fraction` rounding to a toy lattice | `math.ulp`, `math.nextafter`, `np.finfo`, `torch.finfo` |
| Cancellation | direct vs rationalized, exact dyadic reference | `math.expm1`, `math.log1p` |
| Log-sum-exp | shifted loop with `fsum` | `torch.logsumexp`, `scipy.special.logsumexp` |
| Variance | two-pass and Welford loops | `np.var(ddof=1)`, `statistics.variance` |
| Sensitivity, backward error | exact rational 2×2 | `np.linalg.cond`, `np.linalg.solve` |
| Summation | naive, balanced, Kahan, Neumaier | `math.fsum`, built-in `sum` (3.12 behaviour stated as measured) |
| Refinement | float32 LU reuse | `scipy.linalg.lu_factor`/`lu_solve` |
| Mixed precision | scaled float16 gradient by hand | `torch.autocast`, `torch.amp.GradScaler("cuda")` shown with its documented role, run on CPU with bf16 where CUDA is absent |
| Report | complete protocol programme | — |

All existing September programmes are preserved; new programmes: `conditioning_formats.py`, `conditioning_logsumexp.py`, `conditioning_variance.py`, `conditioning_mixed_precision.py` (executed outputs saved beside them).

## 8. Practice

Keep the ten tasks and their solutions. Leak check: none of the ten tasks' answers appears in the r3 body as planned (practice values 17/8, 19/8, ε=1/128, diag(1,10⁻³), [1e16,3,−1e16], q=1/2 plateau 1/50, N=8, volts/millivolts, ε=2⁻¹⁸ are distinct from body fixtures). Note: §6's body uses [1e16,1,−1e16] and [2⁵³,1,1,1,1]; practice 5 uses [1e16,3,−1e16] — distinct.

New tasks:

- **11. Shift a different softmax.** z=(50, 52, 48) evaluated in float16: decide whether the unshifted exponentials overflow, compute the shifted log-sum-exp and softmax, and say which dtype the sum should use. The answer is computed in the content phase and stated only in the solution.
- **12. Diagnose a variance.** Given a one-pass result and data near 10⁴ in float32, decide whether cancellation explains it and compute the two-pass value (data distinct from CS07).
- **13. Choose a loss scale.** A float16 gradient of 2⁻³⁰: pick the smallest power-of-two scale that keeps it normal without pushing a largest gradient of 50 past 65504.

Solutions for 11–13 are computed in the content phase and must not appear in the body.

## 9. Claim ledger additions (retrieved 18 October 2026)

| Claim | Source / locator | Verified |
| --- | --- | --- |
| Autocast defaults float16 (CUDA), bfloat16 (CPU); `torch.amp.GradScaler("cuda")` replaces deprecated `torch.cuda.amp.GradScaler`; scaling prevents float16 gradient underflow | PyTorch 2.14 `amp.html` | page read |
| Python 3.12 float `sum` higher accuracy on most builds | Python 3.12 functions docs, `sum` | page read; behaviour measured (fixtures I) |
| Shifted log-sum-exp/softmax accuracy | Blanchard, Higham & Higham 2021, IMA JNA 41(4), DOI 10.1093/imanum/draa038 | abstract/summary; SciPy cites it |
| FP8 E4M3 max 448, E5M2 max 57344 | Micikevicius et al. 2022, arXiv 2209.05433, Table 1 | read; matches `ml_dtypes`/`torch.finfo` |
| √n·u typical error growth | Higham & Mary 2019, SISC 41(5), DOI 10.1137/18M1226312 | bibliographic and summary; theorem statements to be checked against the paper text in the content phase |
| Mixed precision training recipe | Micikevicius et al. 2018, ICLR, arXiv 1710.03740 | to be read in full in the content phase |
| Variance algorithms | Chan, Golub & LeVeque 1983; Welford 1962 | bibliographic; behaviour computed |
| Adam default eps 1e-8 | PyTorch 2.6 `torch.optim.Adam().defaults` | executed locally |

## 10. Open questions for the design reviewer

- R1: Are ML subsections placed right (formats in §2 Deeper, log-sum-exp core in §3, variance Deeper in §3, training step Deeper in §7), or should log-sum-exp also be Deeper?
- R2: Is β the right replacement for the reading change δ, given β often means a regression coefficient in later lessons?
- R3: Is the refinement iterate table acceptable as a table (the object is a sequence of numbers), or should it be a drawing?
- R4: Should L4's scaling state be a separate control, or is a third preset of the model control enough?
- R5: Practice 11 as drafted: confirm the overflow claim numerically and that it adds transfer beyond the CS06 example.
