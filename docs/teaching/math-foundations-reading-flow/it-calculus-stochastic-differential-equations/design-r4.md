# Itô Calculus & SDEs — design revision 4 (corrections to the r3 review)

Author: Itô topic author, 17 October 2026. This revision answers [independent-design-review-r3.md](independent-design-review-r3.md). The design is now **r2 (base) + r3 (additions) + r4 (these corrections)**; where r4 contradicts r3 or r2, r4 wins. Every new or changed value is printed by [design-fixtures-r4.py](design-fixtures-r4.py) ([stdout](design-fixtures-r4.stdout.txt)); r3 values remain in design-fixtures-r3.py.

## Disposition table

| Finding | Disposition | Where |
| --- | --- | --- |
| M1 prior-mismatch target valid only for the ODE | Fixed: one exact target per (process × start law), closed form derived and RK4-confirmed | §M1 |
| M2 score and probability-flow equivalence used before taught | Fixed: score named at D55; continuity-form rung D60 before D57; concept-map edges added | §M2 |
| M3 ODE prerequisite unlinked; notation change from Stochastic Processes unbridged | Fixed: continuity row and recall-plus-addition at D24–25, D32–33, D44, D56; ODE stability convention adopted; μ/σ/Δt bridge sentence; 1.96 band | §M3 |
| M4 reverse-time generation belongs to Score-Based Models & SDEs; L16's K control is sampler error | Fixed: K removed, L16 reduced to start law + process; C19 reduced; onward owner named; destination note proposal written | §M4 |
| m1 Wong–Zakai n control changes nothing at nodes | Fixed: D58 smooth-noise panel static; n now drives an EM-versus-Heun pair on the same path; theorem conditions and the "neither convention" caveat stated | §m1 |
| m2 D44 vs D56 critical steps differ | Fixed: one sentence on multiplicative vs additive noise with both recursions | §m2 |
| m3 colour collisions; mean-line style | Fixed: per-figure rules; mean dotted as in the prerequisite | §m3 |
| m4 integral, solution and mean-zero used before taught | Fixed: §1 trace written as a sum; working solution definition at §4; D11 rung 1 moved to the core route; edges added | §m4 |
| m5 convergence orders not placed | Fixed: placed at §8 beside D42 with conditions and the vector-Milstein clause | §m5 |
| m6 D59 window fixed in advance | Fixed: window derived from the seeded paths | §m6 |
| m7 sign of reverse time; OU link outside L6 domain; Roberts–Tweedie | Fixed: explicit per-unit-reverse-time values; static-only note; citation still to confirm at content writing | §m7 |

## M1. One target per process and start law

Data N(2, .25), VP SDE with β=2, horizon T=2, so p_T = N(.270671, .986263). Exact score throughout; no discretization (continuous-time targets).

| Start law | Reverse-time SDE output | Probability-flow ODE output |
| --- | --- | --- |
| exact p_T | N(2, .25) | N(2, .25) |
| N(0, 1) | N(1.990715, .250016) | N(1.863725, .253482) |

Derivation taught in the deeper rung after D57. Write the generated mean and variance as the exact path values plus deviations e and d. In reverse time the ODE's drift −βx/2 − (β/2)∇log p contributes (β/2 − β/(2v))e, which leaves the standardized coordinate unchanged, so a starting error is transported with factor s₀/√v_T = .503470. The SDE's drift carries the full β∇log p: de/dτ = (β/2 − β/v)e and dd/dτ = (β − 2β/v)d. Using ∫₀ᵀ β/v(t) dt = βT + ln(v_T/s₀²), the mean-error factor is G = e^{−βT/2}s₀²/v_T = .034305 and the variance-error factor is G². The stochastic process contracts a wrong start that the deterministic flow carries through. This is the reason this lesson can state; sampler design built on it belongs to the onward topic.

D57 now draws, from the same terminal value x_T = 0 (an N(0,1) start), one ODE trajectory landing at 2 + .503470·(0 − .270671) = 1.863725 and the SDE's mean path landing at 1.990715, with the exact-start ODE fan for comparison. Readouts list all four targets above. C19 prints the four closed-form targets and a seeded Monte Carlo check of each with its standard error (fixed fine step, see M4), so a correct implementation cannot be compared with the wrong target.

## M2. Teach the score and the continuity form before D57

- **At D55 (§9, Langevin):** name the score of a density, ∇log p, at first use. For p ∝ e^{−U}, the score is −U′, so Langevin drift is "move up the log-density". Show the score as arrows on D55's x-axis beside the density, same length scale as the drift arrows (they are the same arrows). For U = x²/2 the score is −x.
- **New D60 (§10, after D53 and before D57):** start from the forward equation already built at D47, ∂ₜp = −∂ₓ(fp) + ½g²∂ₓₓp. Rewrite the diffusion term as ½g²∂ₓₓp = ∂ₓ(½g² p ∂ₓlog p), which is the identity p∂ₓlog p = ∂ₓp traced in one line. The equation becomes a pure continuity equation ∂ₜp = −∂ₓ[(f − ½g²∂ₓlog p)p]. Draw the (t, x) plane with the forward marginal band of D57 and the velocity field f − ½g²∂ₓlog p as short arrows on a grid: probability moves along these arrows without spreading. Integral curves of this field are the probability-flow ODE, which is why its marginals equal the SDE's. Running the continuity equation backward and adding the diffusion ½g²∂ₓₓp back (with a fresh reversed-time Brownian driver) requires a drift f − g²∂ₓlog p, which is Song et al.'s reverse SDE; Anderson (1982) proved the reverse process is a diffusion under regularity conditions (smooth, positive forward density). The lesson calls the reverse-drift step a motivation that matches the theorem, not a proof.
- **Concept-map edges added:** generator → forward equation (D47) → score at D55 → continuity form (D60) → probability-flow ODE and reverse SDE (D57). Also Itô integral (D11) → meaning of the SDE (§1–§4), and EM stability (D44) → ULA bias (D56).

T18 now comes after D60 and D57 and asks for the score, the flow velocity and the reverse drift at t=.5, x=1 (values in §m7).

## M3. Link the ODE lesson and bridge the Stochastic Processes notation

**Continuity row added to r2's prerequisite table:**

| Owner actually inspected | Reused contribution | Local bridge |
| --- | --- | --- |
| [Ordinary Differential Equations & Linear Systems](/learn/topic/ordinary-differential-equations-linear-systems), sections 3 (`#3-ask-whether-the-answer-exists-and-is-unique`), 4 (`#4-solve-scalar-equations-with-structure`) and 10 (`#10-build-a-numerical-step-and-track-its-error`) | Picard iteration and Gronwall uniqueness; the blow-up x′ = x², x(0)=1, x = 1/(1−t), 10 at t=.9; integrating factors; the Euler factor 1−λh and backward Euler 1/(1+λh) for z′ = −λz with λ ≥ 0 | Recall each by name and link, then add only the stochastic part. |

Changes in placement:
- **D24–D25 (OU):** "multiply by e^{θt}" is recalled as the ODE lesson's integrating factor; the new content is that the factor is deterministic, so the product rule adds no covariation term.
- **D32:** the deterministic Picard approximants are dropped. D32 becomes a reduced recall (link to ODE §3) plus the stochastic additions: the isometry bounds the stochastic integral's L² difference, and linear growth controls second moments.
- **D33:** the explosion curve is drawn small as a recall of the ODE lesson's example with its link; the added point is that noise does not rescue a superlinear drift and that growth control is still needed.
- **D44:** adopt the ODE lesson's convention: decay rate λ ≥ 0 written as dX = −λX dt + σX dW. The fixtures do not change: λ=1, σ=1 gives EM mean-square factor (1−λh)² + σ²h = .75, 1, 1.75 at h = .5, 1, 1.5; exact mean-square decay needs σ² < 2λ. D45 becomes λ = .25, σ = 1: mean-square rate −2λ + σ² = .5, almost-sure rate −λ − σ²/2 = −.75. The prose recalls the ODE factor 1−λh and shows what noise adds (+σ²h).
- **D56:** "the ULA multiplier is the ODE lesson's Euler factor 1−h for U = x²/2" (see m2).

**Notation bridge at D01** (one sentence): the Stochastic Processes lesson wrote ΔX = μΔt + σ√Δt Z with constant μ and σ; from here the coefficients may depend on the state, so they are written a(t,x) and b(t,x), the step Δt becomes h, and μ, σ are kept for geometric Brownian motion in §4. **D59 uses the prerequisite's 1.96σ√t envelope**: at T the band is [−.268, 2.868] around the mean 1.3, and D59 is introduced as the recalled Brownian-family fan from that lesson, now about to receive state-dependent coefficients.

## M4. Scope: name the onward owner and remove sampler error

- The planned topic **Score-Based Models & SDEs** (generative-models module, planned) owns reverse-time generation, score estimation and samplers; the planned *Diffusion Sampler Error, Schedules & Numerical Solvers* owns step-count/schedule error. §10's ending and D57's closing sentence name the first as the onward topic. Until it is published, the reference is plain text plus the catalogue entry, not a link to a missing page.
- **L16** keeps only the question this lesson owns, "same marginals, different trajectories, different response to a wrong start": controls are the start law {exact p_T, N(0,1)} and the process {probability-flow ODE, reverse SDE}. The step count K is gone. The figure uses a fixed fine step (512 steps over T) stated in a note, and its Run draws a seeded 2,000-sample check of the selected pair against that pair's exact target with Monte Carlo SE.
- **C19** prints the four closed-form targets and one fixed-step seeded check per pair; it has no K sweep.
- **Destination note:** routed by the coordinator to [docs/teaching/topic-notes/score-based-models-sdes.md](../../topic-notes/score-based-models-sdes.md) (the proposal file was removed from this folder).

## m1. Wong–Zakai: give n a real job, state the conditions

- D58's first panel is **static**: the piecewise-linear driver at a few node counts and the smooth-noise ODE solution x₀e^{σWₙ(t)}, which equals the Stratonovich solution at every node for every n. The sentence under it says so, which is the point of the picture.
- The second panel is the lab (L17, control n ∈ {4, 16, 64, 256}): on the same seeded path, the drifted equation with a = .1, σ = .8, x₀ = 1, T = 2. Euler–Maruyama (the left-point Itô reading) converges to the Itô solution e^{(a−σ²/2)t+σW}, and Heun's predictor–corrector (the symmetric Stratonovich reading) converges to e^{at+σW}. One-step fixture at x=1, h=.25, ΔW=.3: EM 1.265000, Heun 1.300113, exact Stratonovich 1.303431, exact Itô 1.203218. The readout gives both endpoint errors at the selected n.
- Conditions stated once: scalar driver; b twice continuously differentiable with bb′ Lipschitz (or a comparable condition) and a Lipschitz drift; piecewise-linear or smooth approximations converging uniformly to the path; convergence of the ODE solutions in probability (uniformly on compact time intervals). With several drivers the limit depends on how the approximation treats Lévy area.
- The misconception row becomes "Physical noise always means one convention." Correction: smooth noise with a vanishing correlation time gives Stratonovich (Wong–Zakai); other limits, such as small inertia or finite correlation time combined with other small scales, can give neither convention (Kupferman, Pavliotis and Stuart 2004, Phys. Rev. E 70, 036120; citation to be confirmed at content writing). r2's statement that physical noise is not universally Stratonovich stays.

## m2. Why D44 and D56 have different critical steps

Inserted in D56's walk-through: "D44's equation has multiplicative noise, so noise multiplies the second moment: v′ = [(1−λh)² + σ²h]v, critical at h=1 for λ=σ=1. Langevin noise is additive, so it feeds variance in without multiplying it: v′ = (1−h)²v + 2h. The second moment stays bounded as long as |1−h| < 1, which is 0 < h < 2, but its limit 2h/(1−(1−h)²) is not the target 1." Values: h = .5, 1, 1.5, 1.9 give factors .25, 0, .25, .81 and stationary variances 4/3, 2, 4, 20.

## m3. Colour rules per figure

- Inside solver figures (D34–D39, D58 second panel), noise increments are drawn as neutral grey `#96969E` arrows labelled ΔW; cyan dashed then means EM only, lavender dash-dot Milstein (or Heun in D58), pale neutral solid the exact path. Outside solver figures, cyan dashed means the W₁ noise contribution, as declared at D01. The switch is stated at D34 in one sentence.
- D58: the piecewise-linear interpolants of W are grey with node dots; Stratonovich lavender dash-dot; Itô cyan dashed; the smooth-noise ODE solution amber dots at nodes (the result tracked).
- D59: faint sample paths are thin grey at reduced opacity; the mean line is pale neutral **dotted**, matching the prerequisite's `.sp-mean`; the envelope is cyan dashed; the traced path is amber.
- D57/D60: forward marginal band pale neutral fill at low opacity; velocity arrows cyan; ODE trajectories amber; the SDE path lavender.

## m4. Nothing named before it is taught

- §1 writes D03's trace as a sum X_h·n = x₀ + Σ(a h + b ΔWᵢ); the integral form ∫b dW is named after D11 in §2.
- §4 opens with a working definition: a solution is an adapted process X that satisfies the integral equation almost surely. §6 then distinguishes strong from weak solutions and gives sufficient conditions.
- D11's first rung (the coefficient is fixed before the increment it multiplies, so its conditional mean contribution is zero) moves into the core route; isometry, L² completion and localization stay deeper.
- Edges listed in §M2 are added to the concept map.

## m5. Convergence orders placed at §8

Beside D42: Euler–Maruyama has strong order ½ and weak order 1, and scalar Milstein strong order 1, for SDEs with globally Lipschitz coefficients of linear growth, sufficient smoothness of the coefficients, smooth test functions with polynomial growth for the weak order, and enough moments. Milstein needs extra derivative regularity. For several drivers Milstein needs commutative noise or simulation of Lévy areas. D42's analytic curves then show the expected slopes on the declared GBM fixture; the text says the curves are exact for this model, not fitted.

## m6. D59 display window

The window is computed from the seeded paths at build time: the state axis spans the minimum and maximum over all 24 paths and the ±1.96 envelope, rounded outward to the next .5, so no path is clipped. The design fixes the seed and path count; the window is reported by the content verifier.

## m7. Wording and references

- T18 states both notations: in forward-time notation the reverse SDE is dx = [−βx/2 − β∇log p]dt + √β dw̄ with dt < 0. At t=.5, x=1 the score is .294247, the drift coefficient −1.588494 and the flow coefficient −1.294247 per unit of forward time; per unit of reverse time, the SDE mean moves at +1.588494 and the flow at +1.294247, both toward the data mean.
- D55 is static. The manuscript notes that its OU parameters (θ=1, η=√2) lie outside L6's editable η range and does not ask the learner to set them in L6.
- Roberts and Tweedie (1996), Bernoulli 2(4):341–363, and Kupferman–Pavliotis–Stuart (2004) are confirmed against publisher records during content writing, or cited without volume/page detail.

## Unchanged

All other r2 and r3 decisions stand, including IT1/IT2, D01–D54 except as amended above, L1–L15, C01–C18, T01–T17, the colour declarations in r3 §7 except as amended in m3, and the r3 §9 scope boundary.
