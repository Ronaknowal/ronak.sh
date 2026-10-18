# Itô Calculus & SDEs — design revision 3 (current-skill closure)

Author: Itô topic author, 17 October 2026. Mode: improve, full delivery. This revision is the design closure required before writing and implementing the lesson under the lesson-authoring skill as updated on 10 October 2026. It is submitted for independent design review. It is not a manuscript, runtime, rendered visual or learner-mastery claim.

**How to read this design.** [design-r2.md](design-r2.md) remains the complete base: its learning contract, seven-question coverage map, 54 drawing placements (D01–D54), state families L1–L14, programme ownership C01–C16 and practice T01–T16 all stand unless this document changes them. Revision 3 adds what the current skill requires and r2 did not yet have: an explicit concept map, foundational-visual decisions, a misconception placement table, reconciliation with the module visual vocabulary, the reading-flow implementation contract, and the deep-dive additions that bring the lesson to current practice (Wong–Zakai, Langevin sampling and its discretization bias, reverse-time SDEs and the probability-flow ODE). A reviewer must read r2 and r3 together.

## 1. Closure of the earlier design review

[independent-design-review-r1.md](independent-design-review-r1.md) required two bounded corrections. Both are present in r2 and are retained unchanged:

| Finding | r2 resolution (retained) | Check in this revision |
| --- | --- | --- |
| IT1 signed weak bias on a log axis | D42/L10 plot the **absolute** first-moment bias magnitude, name the absolute-value operation before the curve, keep the signed value −.00731908 in the adjacent readout and route exact zeros to a labelled zero strip. | r2 lines for D42 and L10 reread; the default signed value is reproduced by C10's retained moments and will be recomputed by the content verifier. |
| IT2 OU invariant branch outside the `ouLaw` editor domain | D26/L6 compute the stationary law N(0, η²/(2θ)) analytically as its own branch, never through `ouLaw`; the θ=.05, η=1.2 corner gives variance 14.4 at t=0, 1, 4; one shared axis covers all shown means ±3 SD; θ=0 and θ=η=0 are classified. | r2 D26 and L6 reread. The reviewer's wording note (interpret "later history" as information at the left endpoint of the later interval, before its increment) is adopted in the manuscript wording for D11–D12. |

The earlier review's whole-design assessment (sequence, drawings, conditions, controls, code and practice ownership) is accepted as the base. The new material below is what needs fresh review.

## 2. Deep-dive research added on 17 October 2026

The research record [research-r1.md](research-r1.md) already documents two complementary canonical treatments read in substantial part (Fehrman's Oxford SDE notes: pages 33–56, 83–90, 96–102; Higham 2001: all 22 pages), the original Itô 1944 paper at its readable scope, Goodman's lecture 7 (generators and adjoints), Hutzenthaler–Jentzen–Kloeden's superlinear-Euler warning, the sdeint source, the Diffrax solver guide, Gerstner et al. section 8.1, and Song et al. sections 3.1–3.4. This revision adds, with what was actually checked:

- **Song, Sohl-Dickstein, Kingma, Kumar, Ermon, Poole (ICLR 2021), [arXiv 2011.13456v2](https://arxiv.org/abs/2011.13456), HTML rendering read on 17 October 2026.** Reverse-time SDE (their eq. 6): dx = [f(x,t) − g(t)² ∇ₓ log pₜ(x)] dt + g(t) dw̄, where time runs backward from T to 0 and w̄ is a Brownian motion in reversed time; attributed to Anderson (1982). VP SDE (eq. 11): dx = −½β(t)x dt + √β(t) dw. Probability-flow ODE (eq. 13): dx = [f(x,t) − ½ g(t)² ∇ₓ log pₜ(x)] dt, "a corresponding deterministic process whose trajectories share the same marginal probability densities". Section 4.3 uses it for exact likelihood via the instantaneous change of variables. No training, benchmark or sampler-schedule claim is taken from this source.
- **Anderson, "Reverse-time diffusion equation models", Stochastic Processes and their Applications 12(3):313–326, May 1982, doi 10.1016/0304-4149(82)90051-5.** Bibliographic record confirmed; the full text is paywalled and was not read. The lesson states the reverse-time result as Song et al. state it, with the regularity qualification that the forward law must have a sufficiently smooth positive density, and cites Anderson as the origin without claiming to reproduce his theorem's exact hypotheses.
- **Wong and Zakai, "On the convergence of ordinary integrals to stochastic integrals", Ann. Math. Statist. 36:1560–1564 (1965).** Citation confirmed through several independent reference lists; the article itself was not opened. Content used: ODEs driven by piecewise-smooth approximations of a scalar Brownian path converge to the **Stratonovich** solution. The multidimensional caveat (the limit depends on how the approximation treats Lévy area) is taken from the smooth-approximation literature ([arXiv 1403.7281](https://arxiv.org/abs/1403.7281), abstract checked). The lesson's own exact GBM calculation (below) supplies the demonstration, so no unread theorem statement carries a numerical claim.
- **Unadjusted Langevin algorithm (ULA).** Langevin dynamics dX = −∇U(X) dt + √2 dW has invariant density proportional to e^{−U} under confining/integrability conditions on U (Roberts and Tweedie 1996, *Exponential convergence of Langevin distributions and their discrete approximations*, Bernoulli; volume/pages to be confirmed against the publisher record during content writing; original not opened). Its Euler–Maruyama discretization (ULA) has a different invariant law for every fixed step h, even for a Gaussian target; for U = x²/2 the stationary variance is 1/(1 − h/2). A web-search excerpt from a current mathematical introduction to diffusion models ([arXiv 2607.01693](https://arxiv.org/pdf/2607.01693)) states the same value; the paper was not read. The lesson's actual support is the exact AR(1) derivation below.
- **Evans, An Introduction to Stochastic Differential Equations (AMS 2013; Berkeley notes).** Sought as an additional canonical text; the hosted notes returned 404 and the book is not open access. Not used, and no claim rests on it. Fehrman plus Higham remain the two canonical treatments, with Goodman as the third for generators.

Dated currency notes: diffusion generative models are the dominant contemporary ML use of SDEs (Song et al. 2021 framework; later sampler and schedule work is owned by the planned topic *Diffusion Sampler Error, Schedules & Numerical Solvers*, whose open destination note this revision respects). Langevin-type samplers remain central in Bayesian computation and score-based sampling. Library route is unchanged: sdeint 0.3.0 with supplied increments (tested bridge, retained); Diffrax is a pointer, not executed.

## 3. Concept map

Arrows mean "is needed to understand". Each node names the section and the drawings that teach it. Every edge is taught in reading order: no node is used before its predecessors.

```
state + time step ─► drift/diffusion increment (§1 D01–D02) ─► accumulation & ensemble fan (§1 D03, D59)
        │                         │
        ▼                         ▼
information/filtration (§1 D04) ─► adapted sums vs look-ahead (§2 D08, D11)
                                  │
squared increments survive (§2 D05–D07, D10) ─► quadratic variation T (§2 D06)
        │                                           │
        ▼                                           ▼
Itô integral + isometry (§2 D11–D12) ◄──────────────┘
        │
        ▼
curvature term in Itô's formula (§3 D13–D16) ─► vector/product rule (§3 D17–D19)
        │                     │
        ▼                     ▼
GBM exact law (§4 D20–D23)   OU exact law + coupling (§5 D24–D28)
        │                     │
        └──► conventions: Itô vs Stratonovich, Wong–Zakai limit (§6 D29–D30, D58)
                      │
                      ▼
       solution existence/uniqueness (§6 D31–D33)
                      │
                      ▼
       EM / Milstein / common noise (§7 D34–D39) ─► error targets + stability (§8 D40–D45)
                      │                                         │
                      ▼                                         ▼
       generator ─► forward (Fokker–Planck) / backward (§9 D46–D49) ─► stationary density, Langevin, ULA bias (§9 D55–D56)
                      │
                      ▼
       change of measure (§9 D50–D51)
                      │
                      ▼
       applications: voltage, forward corruption (§10 D52–D54) ─► reverse-time SDE & probability-flow ODE (§10 D57)
```

The core route (rungs 1–3 of each concept ladder) is: §1, §2 up to the left/right/symmetric sums and Q, §3 scalar formula, §4, §5 laws, §6 convention example and Wong–Zakai picture, §7 EM/Milstein/grouping, §8 three error questions and the stability ray, §10 applications. Deeper rungs (marked, visible, after the core idea of their section): isometry construction and localization (§2), clock/vector rules (§3), OU coupling (§5), existence (§6), exact error moments (§8), generator/adjoint/Langevin/tilt (§9), reverse-time SDE (§10).

## 4. Foundational visual coverage

The basic objects are (a) one SDE step, (b) a Brownian path and its increments, (c) an ensemble of histories, (d) a numerical scheme acting on a supplied noise array. Canonical pictures in the field: a fan of sample paths around the mean with a √t envelope; Higham's exact-versus-EM path on a shared Brownian path; the EM mean-square stability region; the Taylor/curvature picture behind Itô's formula; OU paths relaxing into a stationary band; Song et al.'s figure of forward noising and reverse generation.

| Job | Where it is answered | Decision |
| --- | --- | --- |
| Anatomy of one step | D01: state marker, drift arrow aₕ, noise arrow b√h z, h ruler, z marker on a common state ruler, each part labelled where drawn. | Kept from r2; this is the step anatomy every later drawing reuses (same arrow styles, same labels). |
| Operation traced | D03: four steps with every intermediate state 1→1.475→1.35→2.025→1.7 printed on the rail. | Kept; the C01/C08 code prints the same intermediates. |
| Composition | **New D59** (§1, after D03): 24 sample paths of the same SDE (a=.3, b=.8, x0=1, T=1, seed fixed) drawn faintly, the D03 path highlighted in amber, the mean line 1+.3t and the ±2b√t envelope; at T the mean 1.3 and band [−.3, 2.9]. This is the canonical "a model is a distribution of histories" picture, missing from r2. D39 shows the vector composition (state-by-driver matrix acting on a driver column). | Added. Static fan; the envelope is the exact marginal band, not a fitted one. |
| Contrast | D04 (choosing before vs after the shock), D08 (three tags on identical increments), D29 and **new D58** (same path, three conventions; Wong–Zakai smooth noise), D35 (Milstein correction on/off), D38 (positivity failure), D44 (stability). | Kept and extended. |

Each figure is a drawing of the objects in space: rulers, arrows, paths, densities, grids and planes. No figure is a column of sentences in boxes; equation lanes from the old lesson (`ConventionConversionFigure`, `ProbabilityDualityFigure`) are replaced by D29/D58 and D46–D49 geometry.

## 5. New drawings, state families, programmes and practice

| ID / place | Drawing and operation | Meaning, fixtures and checks |
| --- | --- | --- |
| D59 §1 after D03 | Ensemble fan as described in §4. Time axis 0–1, state axis −1 to 3.5. Faint paths in neutral, the traced D03 path amber with its four sampled states as dots, mean line pale neutral solid, ±2b√t envelope cyan dashed. | Mean at T = 1.3, SD .8, band [−.3, 2.9] (design-fixtures-r3). Paths come from a seeded generator on a 64-step grid; the four-step D03 path is drawn by its own sampled states and joined by straight interpolants, labelled as such. Static. |
| D58 §6 after D29 | Same Brownian path as L8. Panel 1: piecewise-linear interpolations of W at n = 4, 16, 64 nodes. Panel 2: the ODE x′ = σ x ξₙ(t) driven by each smooth approximation, which solves to x₀e^{σWₙ(t)}; beside it the Stratonovich solution x₀e^{σW_t} and the Itô solution x₀e^{σW_t − σ²t/2} on the same axes. | At every grid node the smooth-noise solution equals the Stratonovich path exactly; it never approaches the Itô path. σ=.8, t=2: ratio Stratonovich/Itô = e^{.64} = 1.896481; at W=.5 the values are 1.491825 vs .786628. L17 edits n ∈ {4, 16, 64, 256}. Scalar result only; the multi-driver Lévy-area caveat is one sentence. |
| D55 §9 after D47 | Potential U and its stationary density e^{−U}/Z on a shared x-axis, with drift arrows −U′(x) pointing downhill and a two-sided noise marker. Two cases side by side: U = x²/2 (density N(0,1), so Langevin is OU with θ=1, η=√2, linking D24–D26) and the double well U = (x²−1)². | Double-well Z = 1.973732 by quadrature; density .186388 at 0 and .506654 at ±1, ratio e exactly. Static. The stationary density is derived from the forward equation with zero probability flux, using D47's adjoint; conditions (U confining, e^{−U} integrable) are stated. |
| D56 §9 after D55 | ULA invariant variance against step h for the Gaussian target: the curve 1/(1 − h/2) on 0 < h < 2 with the exact target 1 as a horizontal reference and the divergence at h = 2 marked, plus a pair of densities (target vs ULA invariant) at the selected h. | L15 edits h in [.05, 1.95]. h=.1 → 1.052632, .5 → 1.333333, 1 → 2. Connects to D44: ULA is EM, and h=2 is where its multiplier |1−h| reaches 1. States that a Metropolis correction (MALA) removes the bias, linking Monte Carlo methods; no MALA implementation here. |
| D57 §10 after D53 | Time runs left (data, t=0) to right (noise, t=T). Forward marginal band mean ±2 SD for data N(2, .25) under VP with β=2, T=2. Overlaid: five probability-flow ODE trajectories, which preserve the standardized coordinate z=(x−mₜ)/√vₜ and so are smooth curves; one reverse-time SDE path from the same terminal point, visibly rough. Arrows show direction of generation (right to left). | pₜ: t=0 mean 2 var .25; t=1 mean .735759 var .898499; t=2 mean .270671 var .986263. Flow trajectory from x_T = m_T + √v_T reaches x₀ = 2.5 exactly. Starting from N(0,1) instead of p_T gives generated law N(1.863725, .253482): the prior-mismatch error, separate from score and discretization error. L16 edits number of reverse steps K ∈ {8, 32, 128} and start law {exact p_T, N(0,1)}. Score is the exact Gaussian score −(x−mₜ)/vₜ; no network. |

State families: **L15** ULA (h only). **L16** reverse Gaussian (K and start law; a bounded Run draws 2,000 seeded reverse paths and reports generated mean/variance with Monte Carlo SE beside the exact targets). **L17** Wong–Zakai (n only; shares L8's seeded path but has independent state).

Programmes (standard library; executed once at content writing, stdout retained):
- **C17 `langevin_sampling.py`**: exact ULA invariant variance for quadratic U, a seeded ULA chain for U=x²/2 at h=.5 with its sample variance and SE against 4/3, and the double-well normalising constant.
- **C18 `wong_zakai_gbm.py`**: one seeded Brownian path, piecewise-linear approximations at n=4/16/64/256, the exact ODE solution at nodes, and its distance to the Stratonovich and Itô solutions.
- **C19 `reverse_time_gaussian.py`**: forward VP marginals, exact Gaussian score, Euler–Maruyama for the reverse SDE and Euler for the probability-flow ODE from both start laws, with generated mean/variance, Monte Carlo SE and the exact targets.

Practice additions (hints before solutions, independent changes):
- **T17** ULA for U = x²/(2·4) at h = .2: the chain is X′ = (1 − h/4)X + √(2h)Z, invariant variance 32/(8 − h) = 4.102564 vs target 4; stable for 0 < h < 8. Diagnose "smaller h removes all bias" (bias shrinks with h but is nonzero for every fixed h).
- **T18** VP with β=2, data N(2, .25), t = .5, x = 1: marginal mean 1.213061, variance .724090, score .294247; probability-flow velocity dx/dt = −βx/2 − (β/2)·score = −1.294247 and the reverse-SDE drift in forward-time notation −βx/2 − β·score = −1.588494. Explain why the ODE and SDE share marginals but not trajectories.

All values above are printed by [design-fixtures-r3.py](design-fixtures-r3.py) ([stdout](design-fixtures-r3.stdout.txt)).

## 6. Misconceptions and where each is corrected

| Misconception | Placement |
| --- | --- |
| dW is a small number of size dt, so noise should be multiplied by h | §1 D02, T01 |
| (dW)² = dt holds for each realized increment | §2 D05, D06; §3 prose after formula |
| Any Riemann tag gives the same stochastic integral | §2 D08, D10 |
| The coefficient may use the shock it multiplies | §1 D04 |
| Zero drift in Itô's formula always means a true martingale | §3 cubic energy, T14 |
| The mean path is the typical path | §4 D23 |
| Exact OU transition can reuse the same normal draw as ΔW | §5 D28, T07 |
| Physical noise is always Stratonovich / always Itô | §6 D29, D58 (Wong–Zakai with its scalar condition) |
| A solver returning numbers proves the SDE has a solution | §6 D31–D33 |
| Different seeds at two resolutions measure discretization error | §7 D36–D37, T09 |
| Strong/weak solution means strong/weak numerical error | §6 then §8 explicit contrast |
| A stable SDE stays stable under any step size | §8 D44, T08 |
| Langevin with a small step samples the target exactly | §9 D56, T17 |
| The forward Fokker–Planck operator is the generator with the same form | §9 D47, T10 |
| Reverse diffusion is the forward drift with its sign flipped | §10 D57, T18 |
| The probability-flow ODE generates the same trajectories as the SDE | §10 D57, T18 |

## 7. Colour and notation reconciliation with the module vocabulary

[visual-vocabulary.md](../visual-vocabulary.md) fixes amber `#edc267` for the selected object/result, pale neutral `#ded5bf` for fixed references, muted cyan `#97bfca` dashed for a second operand/comparison, and dotted connectors for residual/auxiliary constructions. r2's palette (amber drift, blue W1, lavender W2, coral curvature) conflicts with the first rule. This topic declares the following encoding at first use, in prose beside D01 and D17:

- State and result (the quantity being tracked, the endpoint, the selected time): amber `#edc267`, solid.
- Drift contribution: pale neutral `#ded5bf`, solid arrow (the systematic first operand).
- Noise contribution from driver W₁: muted cyan `#97bfca`, dashed arrow (second operand).
- Independent driver W₂ and the OU residual Z₂: lavender `#BEA0E6`, dotted (an independent residual construction, matching the vocabulary's dotted-residual rule).
- Curvature / Itô correction: coral `#E69A8D`, with a "+½b²f″" label on the mark (topic-specific, declared).
- Method identity in solver figures: exact pale neutral solid with circles; EM cyan dashed with squares; Milstein lavender dash-dot with triangles; the selected step is outlined in amber. This replaces r2's blue/amber/lavender method colours so that amber continues to mean selection.
- Convention identity in D29/D58: Itô cyan dashed, Stratonovich lavender dash-dot, converted Itô pale neutral solid (coincides with Stratonovich, shown with offset outlines), smooth-noise ODE amber dots at nodes.
- Sign uses direction, a zero line and signed labels; no red/green.

Notation is fixed once: X for the state, W for Brownian motion, h for the step, ΔWᵢ for increments, a/b for scalar drift/diffusion, μ/σ only for GBM, θ/m/η only for OU, β only for the VP corruption, λ only for the stability test, U only for the Langevin potential. The Entropy convention (natural logs, explicit units) is kept for the score ∇log p.

## 8. Reading-flow and implementation contract

- Root class `lesson-flow` plus the topic class; import `src/learn/components/lesson-labs/lesson-flow.css`. Labs use `FlowLab`, `FlowControls`, `FlowSlider`, `FlowChoice`, `FlowReadout`, `flowNumber` from `LessonFlow.jsx`. No `Callout`, `Checkpoint` card or `LessonTable` caption-card where a drawing carries the comparison; short in-body checks are a plain sentence plus an answer disclosure.
- Order within each section: question → one-line lead → drawing → walk-through of its labelled parts → equation and conditions → explained programme → changed case. Section bridges open and close every section.
- Shared Learning compass with the ten existing section anchors (unchanged IDs) and `ito-calculus-code-route`. Shared code display/download components with exact payload equality to `public/learn-assets/ito-calculus/`; no D/C/L inventory labels visible to learners.
- Figures carry `data-mechanism="D.."` markers so the production Reader check can find them.
- Only this topic's files change. Existing pure models (`ito-sde-models.js`) and examples (`ito-sde-examples.js`) are reused where their identities hold; new models live in a new topic-owned module.

## 9. What this revision deliberately leaves out

Score estimation and training (denoising score matching), sampler schedules and higher-order samplers (owned by the planned diffusion-sampler topic), MALA implementation (Monte Carlo owner), rough paths and Lévy-area simulation, general Girsanov and stochastic control, local-time formula, jump-driven SDEs, and parameter estimation from observed data. Each is named once at its boundary with a pointer, not taught.

## 10. Review request

A different reviewer should read r2 and r3 together, the research record, the current lesson, and the fixture script, and assess: the concept map's reading order; whether D59, D58, D55–D57 are the right foundational/contrast pictures and placed correctly; the colour reconciliation; the misconception placements; whether the deep-dive additions are correct and appropriately bounded (especially the reverse-time and probability-flow statements and the ULA bias); and whether anything a specialist would expect is still missing.
