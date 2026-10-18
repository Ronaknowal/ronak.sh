# Itô Calculus & SDEs — independent design review r3

Reviewer: independent design reviewer, 17 October 2026. I did not write the design. Subject: [design-r2.md](design-r2.md) (base) read together with [design-r3.md](design-r3.md) (additions), [independent-design-review-r1.md](independent-design-review-r1.md), [design-fixtures-r3.py](design-fixtures-r3.py) and its stdout. Guidance applied: `skills/lesson-authoring/SKILL.md` (decisions, 15 failure modes, "Coordinate and close"), `references/topic-design.md`, `teaching.md`, `visuals-and-labs.md` (foundational visual coverage, colour), `domain-playbook.md` (mathematics), and the module's `visual-vocabulary.md`. Prerequisite continuity was checked against the published sources `src/learn/data/topics/stochastic-processes-markov-chains-brownian-motion-poisson.jsx` (sections 8–9), `ordinary-differential-equations-linear-systems.jsx`, `stochastic-processes-flow.css`, and the current Itô lesson.

This is a design review. It is not a manuscript, runtime, browser or learner-outcome review.

**Decision: four material findings (M1–M4) need correction before the manuscript is written.** None requires a new research campaign or a restructured lesson. The r2 base and most of r3 are sound.

## Evidence produced by this review

- Reran `python -B design-fixtures-r3.py`. The stdout is byte-identical to `design-fixtures-r3.stdout.txt`, and no `__pycache__` was left.
- Ran an independent script, `scratchpad/ito-design-review/independent_checks.py`, outside the repo. It derives the ULA stationary variance in exact rational arithmetic and integrates the mean and variance ODEs of the exact-score reverse SDE and the probability-flow ODE with RK4 (n=200,000), from both start laws. It also checks the probability-flow velocity against the z-invariance identity, recomputes the double-well Z by Simpson's rule on [−4,4], and bounds how often the D59 fan leaves its window.
- Checked Song et al. v2 through the arXiv HTML rendering. Eq. (5) is the forward SDE dx = f dt + g dw. Eq. (6) is the reverse SDE dx = [f − g²∇log pₜ]dt + g dw̄. Eq. (11) is the VP SDE dx = −½βx dt + √β dw. Eq. (13) is the probability-flow ODE dx = [f − ½g²∇log pₜ]dt. These match r3 §2.

## Material findings

### M1. The prior-mismatch target is stated for "the reverse process" but is true only for the probability-flow ODE

Location: r3 §5 D57 ("Starting from N(0,1) instead of p_T gives generated law N(1.863725, .253482)"), L16 (the Run that reports reverse-SDE mean and variance "beside the exact targets") and C19.

N(1.863725, .253482) is the exact law produced by the **probability-flow ODE** when it starts from N(0,1). In that case the flow is the affine map x₀ = m₀ + s₀(x_T − m_T)/√v_T, and my RK4 moment integration reproduces it: (1.8637255, .2534820). The **reverse-time SDE** with the same exact score and the same N(0,1) start produces a different Gaussian: mean **1.990715** and variance **.250016**, from RK4 on dμ/dτ = (β/2 − β/v)μ + βm/v and dP/dτ = 2(β/2 − β/v)P + β. From the exact start p_T, both processes return N(2, .25), which is a sanity check on the integration.

The mechanism: the reverse SDE's drift carries the full g²∇log p, not half of it. That extra pull contracts deviations from the forward marginals, so the SDE largely corrects a prior mismatch that the ODE carries through deterministically.

As written, the design breaks in two ways:
- The sentence drops the condition "for the ODE", which is failure mode 5.
- L16 would compare 2,000 reverse-SDE samples against the ODE's target. A correctly implemented sampler would then show a spurious ≈0.13 mean "error".

Fix:
- State one exact target for each (process × start law) pair and add the SDE pair to the fixtures. The SDE moment ODE is linear, so it has a closed form, or RK4 at the stated tolerance is enough.
- In D57 and T18, teach the contrast: both processes are exact from p_T. From a mismatched start, the SDE's extra score pull shrinks the error and the ODE preserves it. This is a real, citable reason that stochastic samplers tolerate prior error.
- Keep the K-step discretization bias separate from both exact targets (see M4).

### M2. The score and the probability-flow equivalence are used without being taught

Location: r3 concept map (§10 D57), D55, D57, T18. The only mention is §7's "The Entropy convention (natural logs, explicit units) is kept for the score ∇log p."

No node in the concept map introduces the **score**, ∇ₓ log pₜ, as an object. D57 and T18 depend on it: reverse drift, flow velocity and the score .294247. As written, D57 also *asserts* that the ODE "shares marginals" with the SDE instead of showing why. That is failure mode 2, and it hides the one-line argument this lesson is best placed to teach, because D47 has already built the forward Fokker–Planck operator.

Fix: add two short rungs, both in reading order before D57.
1. At D55, name −U′(x) = (log p)′(x) as the score of the stationary density. Langevin drift is "move up the log-density", which gives the learner the object before diffusion models use it.
2. Before D57, rewrite the forward equation with ½g²∂ₓₓp = ∂ₓ(½g² p ∂ₓlog p). That gives ∂ₜp = −∂ₓ[(f − ½g²∂ₓlog p)p], a pure transport (continuity) equation.
   - Its velocity field is the probability-flow ODE, and that is why the marginals match.
   - Running the same equation backward and adding back the diffusion ½g²∂ₓₓp gives the reverse drift f − g²∂ₓlog p. This motivates Anderson's result, with the regularity qualification already in r3.
   - The concept map needs the edges D47 → (score, continuity form) → D57.

Draw the velocity field of the continuity form on D57's (t, x) plane, or alongside it, so that the picture carries the argument rather than only showing the trajectories.

### M3. A published prerequisite with identical examples is not linked, and a notation change from the prerequisite is not bridged

Location: r2 "Prerequisite and onward continuity" and r3 §7 notation.

**Missing ODE prerequisite.** `ordinary-differential-equations-linear-systems` has complete content and is published. It already teaches:
- Picard/Gronwall existence and uniqueness, and the exact blow-up example x′ = x², x(0)=1, x = 1/(1−t), reaching 10 at t=0.9;
- integrating factors;
- the Euler factor 1−λh with backward Euler.

Neither design document mentions this lesson. The continuity table cites "Dynamics … accepted revised design still in content preparation" instead. D32 (Picard on x′=−x), D33 (x′=x² at x0=1 on [0,.9]), the OU integrating factor (§5), D44 (EM stability) and D56 ("multiplier |1−h|") would all re-teach material the learner can already be pointed to. The skill requires recalling and linking exact prior teaching instead of silently rebuilding it.

**Unbridged notation change.** The Stochastic Processes lesson writes ΔX = μΔt + σ√Δt Z with μ as drift and σ as diffusion scale, uses Δt for the step, and draws its path fan with a pointwise **1.96**σ√t envelope. r3 fixes a/b for scalar drift and diffusion, h for the step, μ/σ "only for GBM", and a ±**2**b√t envelope (D59). The learner meets the same object under new letters and a new band without being told why.

Fix:
- Add a continuity row for the ODE lesson. Recall its Picard/blow-up/integrating-factor/Euler-factor results by name and link at D32, D33, D24–D25 and D44, and reduce D32–D33 to recall plus the stochastic additions (the isometry's role and the growth condition).
- At D01, state in one sentence that the earlier μ, σ, Δt become a, b, h because the coefficients now depend on state and μ/σ are reserved for GBM.
- Use 1.96 in D59, or explain the change to 2 SD.
- Show D59 as the recalled fan from Stochastic Processes' Brownian-family view, now with state-dependent coefficients to come. It is not a new canonical picture. It is still worth drawing, because the lesson needs the ensemble object on the page.

### M4. Scope: reverse-time generation has a direct planned owner that the design does not name, and L16's step-count control teaches that owner's subject

Location: r3 §2 currency note, §9, D57/L16/C19/T18.

r3 assigns diffusion-sampler material only to *Diffusion Sampler Error, Schedules & Numerical Solvers*. The curriculum also contains the planned topic **Score-Based Models & SDEs** (`score-based-models-sdes`, generative-models, order 245, status planned). The reverse-time SDE and the probability-flow ODE are its core. L16's K ∈ {8, 32, 128} control measures reverse-sampler discretization error. The open destination note `docs/teaching/topic-notes/diffusion-sampler-error-schedules-numerical-solvers.md` assigns that to the sampler topic. As designed, §10 becomes a small diffusion-sampler lesson inside a foundations lesson: a lab, a programme and a practice task, plus a bounded Run with 2,000 paths.

The exact-Gaussian demonstration is still a legitimate Itô-calculus result: time reversal of a diffusion through its forward equation.

Fix:
- Keep D57 as one drawing plus the M2 derivation.
- Reduce L16 to the question this lesson owns, "same marginals, different trajectories, different response to a wrong start", with one control: the start law, plus a process toggle if needed. Drop K, or show it only as a fixed-step note.
- Remove C19's K sweep, or confine it to the exact-flow and SDE moments.
- Name `score-based-models-sdes` as the onward owner, with a link.
- Add a destination note for it that carries the M1 prior-mismatch contrast, the M2 continuity derivation and the Gaussian fixtures.

## Minor findings

**m1. L17 (Wong–Zakai, control n) does not answer a question that needs a control.** For the driftless scalar equation, the smooth-noise solution equals x₀e^{σWₙ(t)}, which coincides with the Stratonovich solution at every node for every n. Changing n only moves the between-node interpolation (failure mode 4). Either make D58 static, or give n something real to change: add a drift so that node values converge with n, or put an EM-versus-Heun pair on the same path, where EM tends to Itô and Heun to Stratonovich. Also state the theorem's conditions once: scalar driver, b ∈ C² with bb′ Lipschitz (or comparable), piecewise-linear or smooth approximations converging uniformly, and the mode of convergence. Keep r2's statement that physical noise is not universally Stratonovich. Small-mass or finite-correlation limits can give neither convention (for example Kupferman–Pavliotis–Stuart 2004), so the misconception row should not swap "always Itô" for "always Stratonovich".

**m2. D56 and D44 give different critical steps for the same λ = −1.** D44's multiplicative test equation is critical at h=1, with factor (1−h)²+h. ULA (additive noise) is critical at h=2, with v′ = (1−h)²v + 2h. D56 says it "connects to D44" without saying that additive noise feeds variance in rather than multiplying the state. Add that sentence, or the learner sees a contradiction.

**m3. Colour collisions inside single figures, and drift from the prerequisite.**
- Cyan dashed means noise from W₁ (D01), EM (solver figures) and Itô (D29/D58). Lavender means W₂/residual, Milstein and Stratonovich. D35/D37 draw noise arrows and the EM path in the same view, and D58's panel 1 leaves W's colour unspecified. Specify the per-figure winner, for example noise increments as grey arrows inside solver figures, and the colour of the W interpolants.
- In D59 the faint paths and the mean line are both neutral. Distinguish them by weight and label.
- The prerequisite draws the mean as pale-neutral **dotted** (`.sp-mean`), but r3 draws it solid. Align them or say why.
- The palette otherwise follows `visual-vocabulary.md`: amber for selection/result, pale neutral for reference, cyan dashed for comparison, no green. Lavender and coral are declared as topic-specific.

**m4. Objects are named before they are taught.**
- D03 (§1) is labelled "integral equation", but the stochastic integral is defined in §2. Write the §1 trace as a sum, and name the integral form after D11.
- GBM and OU are called *solutions* in §4–5, but the solution concept is introduced in §6 (D31). Give a one-sentence working definition at §4: adapted X satisfying the integral equation almost surely. §6 then distinguishes strong from weak solutions and adds conditions.
- The core route ("§2 up to … sums and Q") skips D11, yet §3–§4 use "the Itô integral has mean zero". Move D11's rung 1 (coefficient fixed before the increment, so mean zero) into the core route and leave isometry and L² completion deeper.
- Add the concept-map edges Itô integral → SDE meaning and EM/D44 → D56.

**m5. Convergence orders are not placed.** Neither design file states where EM strong ½, EM weak 1, and scalar Milstein strong 1 are taught, or under what conditions. The current lesson's paragraph is correct (global Lipschitz/linear growth, smooth test functions, extra derivative regularity for Milstein). Retain it at §8 next to D42, so the plotted slopes have a stated expectation. Add one clause that vector Milstein needs commutative noise or Lévy-area simulation.

**m6. D59's display window.** For 24 seeded paths of 1+.3t+.8W on [0,1], the reflection-principle bound puts the chance that some path exits [−1, 3.5] at up to ≈26% (lower edge) and ≈13% (upper edge). Derive the window from the seeded paths, or declare the clipping, rather than fixing −1 to 3.5 in advance.

**m7. Wording and reference details.**
- T18's "reverse-SDE drift in forward-time notation −1.588494" is the coefficient of a *negative* dt, so per unit of reverse time the mean motion is +1.588. Say so explicitly. The same applies to the flow velocity.
- D55's OU link (θ=1, η=√2) lies outside L6's η editor domain [.05, 1.2]. This is fine because D55 is static, but the manuscript must not tell the learner to set it in L6.
- Roberts & Tweedie 1996 is Bernoulli 2(4):341–363. Confirm this against the publisher record, as r3 already plans.

## Verified clean

- **ULA bias.** For U = x²/2, ULA is X′ = (1−h)X + √(2h)Z. Its stationary variance is 2h/(1−(1−h)²) = 1/(1−h/2), stable for 0<h<2, confirmed in exact rationals at h = .1, .2, .5, 1. T17: X′ = (1−h/4)X + √(2h)Z gives 32/(8−h), 4.102564 at h=.2, stable for h<8. The general form s²/(1−h/(2s²)) agrees. The claim that the bias is nonzero for every fixed h>0 is correct, and the claim that MALA removes it is correct.
- **Reverse-time SDE and probability-flow ODE.** The Song et al. eqs (5), (6), (11) and (13) quotations are exact. The exact Gaussian score −(x−mₜ)/vₜ is correct. The VP marginals (mean m₀e^{−βt/2}, variance s₀²e^{−βt}+1−e^{−βt}) are correct at t = 0, .5, 1, 2. The flow preserves z: both sides give −1.2942468 at t=.5, x=1. x_T = m_T+√v_T maps to 2.5. Both processes from the exact p_T return N(2, .25). The Anderson attribution and the stated regularity qualification are appropriately bounded.
- **Wong–Zakai fixtures.** e^{.64} = 1.896481; at W=.5, 1.491825 vs .786628. The smooth-driver ODE solution x₀e^{σWₙ} matches the Stratonovich solution at the nodes.
- **Double well.** Z = 1.9737322 (Simpson, independent of the author's midpoint rule); density .186388 and .506654, ratio e. The stationary density from zero flux is correct in 1D under the stated confining/integrability conditions.
- **D59.** Mean 1.3, SD .8, band [−.3, 2.9].
- **OU stationary-law domain (IT2).** It is retained: an analytic branch for θ>0, θ=.05/η=1.2 → 14.4, and the θ=0 and θ=η=0 classifications. IT1's absolute-magnitude axis with the signed readout is retained.
- **Itô isometry and quadratic variation.** The conditions in r2 are correct: progressively measurable square-integrable integrands, and the local-martingale distinction for locally finite energy. Qₙ → T in mean square on deterministic partitions with E=T and Var=2T²/n, matching the prerequisite. Almost-sure convergence is claimed only on dyadic/nested sequences, and path-dependent partitions are excluded.
- **Other base items.** The EM/Milstein step fixtures D34/D35/D38 and the stability-plane values D44 (.75, 1, 1.75) are retained from the r1-reviewed base.
- **Hurdle order.** The order works for a newcomer:
  - shared-noise state and information (§1);
  - the surviving squares and the failure of the x² chain rule through the D07 telescoping decomposition (§2), before the formal Itô formula D13 (§3);
  - tag dependence of the stochastic integral (D08, D10), then the adapted integral and the isometry;
  - GBM and OU;
  - conventions and Wong–Zakai, then existence;
  - EM/Milstein, the three error targets and stability;
  - generator and Fokker–Planck, then Langevin, then the reverse-time SDE.

  The remaining gaps are those listed in M2 and m4.
- **Foundational visual coverage.** The step anatomy (D01), a traced operation (D03 with printed intermediates), the ensemble composition (D59), the contrasts (D04, D08, D29/D58, D35, D38, D44), the partition with left-point increments (D05/D08/D11), and the common-grid grouping (D36, reusing the prerequisite's .3, −.1, .2, −.4) all come before behaviour plots and labs. D55 sits after D47 and D56 after D55, which is correct. D58 sits after D29, which is correct. D57 sits after D53, which is correct once M2's bridge is inserted before it.
- **Lab control counts.** L15 (h only), L17 (n only) and the r2 families have one to three controls, introduced after their meaning. The exceptions are L16 (M4) and L17's usefulness (m1).
- **Scope exclusions.** The r3 §9 exclusions are appropriate: score training, schedules, MALA implementation, rough paths, jumps and general Girsanov.

## Closure r4

Subject: [design-r4.md](design-r4.md) layered over r2/r3 (r4 wins on conflict), [design-fixtures-r4.py](design-fixtures-r4.py) and its stdout, and [destination-note-score-based-models-sdes-proposal.md](destination-note-score-based-models-sdes-proposal.md). Reviewed by the same independent reviewer, 17 October 2026.

**Decision: design accepted.** M1–M4 and m1–m7 are closed. Three non-blocking notes (n1–n3) go to the manuscript author. They do not need another design round.

### Evidence

- `python -B design-fixtures-r4.py` was rerun. Its stdout is byte-identical to `design-fixtures-r4.stdout.txt`, and no `__pycache__` was left.
- **M1, closed form.** I derived G independently. With v(t) = 1 − (1−s₀²)e^{−βt}, the substitution u = e^{βt} gives ∫₀ᵀ β/v dt = ln((e^{βT} − (1−s₀²))/s₀²) = βT + ln(v_T/s₀²). The SDE mean-deviation factor is therefore exp(βT/2 − ∫β/v) = e^{−βT/2}s₀²/v_T = .034305, and the variance-deviation factor is G², because v_t solves the same affine variance equation. Plugging into the closed form gives N(1.990715, .250016), which matches my own RK4 integration (1.990714630, .250016166) and the author's RK4 check. The ODE factor s₀/√v_T = .503470 and N(1.863725, .253482) also match. All four (process × start law) targets are now stated separately.
- **M2, D60.** I checked the identity ½g²∂ₓₓp = ∂ₓ(½g²p∂ₓlog p) for g = g(t). With it, ∂ₜp = −∂ₓ[(f − ½g²∂ₓlog p)p]. Rewriting the reversed-time equation as a Fokker–Planck equation with diffusion ½g² requires the reversed-time drift −f + g²∂ₓlog p, which is Song et al.'s eq. (6) in forward-time notation. The design correctly calls this a motivation and attributes the theorem to Anderson. The score is named at D55 (−U′, which for U = x²/2 is −x). Ordering holds: D47 (§9), then D55 (§9), then D60 (§10, after D53), then D57, then T18.
- **M3.**
  - The three ODE-lesson anchors exist verbatim in `ordinary-differential-equations-linear-systems.jsx`: `3-ask-whether-the-answer-exists-and-is-unique`, `4-solve-scalar-equations-with-structure` and `10-build-a-numerical-step-and-track-its-error`.
  - That lesson does contain Picard/Gronwall, x′ = x² → 1/(1−t) (10 at t = .9), integrating factors, and the factors 1−λh and 1/(1+λh).
  - Under the λ ≥ 0 convention, the D44 factors stay .75 / 1 / 1.75. D45 is re-expressed as λ = .25: mean-square rate .5, almost-sure rate −.75. These match r2's values under the old sign. No retained programme encodes the stability sign: I checked `ito-sde-examples.js` and `ito-sde-models.js`, and C10 does not involve λ.
  - The D01 bridge sentence (μ, σ, Δt → a, b, h; μ/σ kept for GBM) and the 1.96 band [−.268, 2.868] are present.
- **M4.** K has been removed. L16 now has two controls, start law and process, plus a bounded Run. C19 no longer has a K sweep. The onward owner `score-based-models-sdes` is named as plain text until it is published. The destination-note proposal is complete and bounded.
- **m1.** The new one-step fixture is correct: EM gives 1.265000, Heun 1.300113, exact Stratonovich 1.303431 and exact Itô 1.203218. The n control now has a real job: EM converging to Itô and Heun converging to Stratonovich on one path. The conditions and the "neither convention" caveat are stated.
- **m2–m7.** These are addressed as written. The D56 recursions and their values (.25 / 0 / .25 / .81; 4/3, 2, 4, 20) were recomputed by the rerun.
- **Citations, checked through the Crossref API.**
  - Kupferman, Pavliotis and Stuart, "Itô versus Stratonovich white-noise limits for systems with inertia and colored multiplicative noise", *Phys. Rev. E* 70(3):036120, 2004. Confirmed exactly.
  - Roberts and Tweedie, "Exponential convergence of Langevin distributions and their discrete approximations", *Bernoulli* 2(4), 1996, DOI 10.2307/3318418. Crossref confirms the start page 341. The end page 363 comes from the commonly cited record and was not returned by the API; cite it as 2(4):341–363 with the DOI.

### Non-blocking notes for the manuscript

- **n1. The λ ≥ 0 convention change leaves r2's old-sign geometry in place.** r4 changes the convention but does not restate r2's D44 plane (u = λh ≤ 0, exact boundary v = −2u, EM boundary v = −2u − u²), L11 ("fixed λ = −1") or T08 ("λ = −1"). Under the new convention:
  - the plane uses u = λh ≥ 0, the exact boundary v = 2u and the EM boundary v = 2u − u²;
  - L11 and T08 use λ = 1.

  The numerical values do not change.
- **n2. C19 should report the 512-step discretization bias.** C19's fixed 512-step check should print, for each pair, the exact Euler/EM bias at that step. The Gaussian linear recursions make this computable. It shows that the 2,000-sample comparison (mean SE ≈ .011) is not limited by step error, instead of assuming that it is.
- **n3. The ODE lesson is not a declared prerequisite.** It is order 49 in the catalogue, after Itô at 36, and the Itô blueprint does not list it as a prerequisite. The coordinator, who owns that file, should add it to the blueprint prerequisites so that the "recall" links are not forward references in the catalogue.

No new ordering or scope problems were introduced: D60 uses only §9 material, the colour rules for D57/D60 are declared locally, and §9 exclusions stand.
