# Authoring notes: Score-Based Models & SDEs

Canonical topic ID: score-based-models-sdes

## 2026-10-17 — Prior mismatch: reverse SDE contracts a wrong start, probability-flow ODE transports it

- Status: open
- Origin: it-calculus-stochastic-differential-equations, [design r4](../math-foundations-reading-flow/it-calculus-stochastic-differential-equations/design-r4.md) findings M1, M2 and M4; fixtures in [design-fixtures-r4.py](../math-foundations-reading-flow/it-calculus-stochastic-differential-equations/design-fixtures-r4.py); accepted in the Closure r4 section of [the independent design review](../math-foundations-reading-flow/it-calculus-stochastic-differential-equations/independent-design-review-r3.md).
- Destination and ownership rationale: this topic owns reverse-time generation, score estimation and samplers. The Itô lesson teaches only the foundation: the score ∇log p as an object (at Langevin dynamics), the continuity form of the Fokker–Planck equation, why the probability-flow ODE shares the SDE's marginals, a motivated reverse drift with Anderson's (1982) qualification, and one exact Gaussian example. Step-count and schedule error belong to [Diffusion Sampler Error, Schedules & Numerical Solvers](diffusion-sampler-error-schedules-numerical-solvers.md).
- Idea and learning benefit: with the exact score, the reverse SDE and the probability-flow ODE both return the data law from the exact terminal law, but respond differently to a wrong start. Learners can separate prior-mismatch error from score error and discretization error, and explain why stochastic samplers tolerate an imperfect terminal law.
- Existing coverage: planned topic; the Itô lesson (once implemented) teaches the Gaussian fixture and continuity-form derivation.
- Proposed treatment: start from the Itô lesson's continuity-form derivation and Gaussian fixture by link; add learned scores (denoising score matching), the three error sources (prior mismatch, score error, discretization) measured separately, and the deterministic-versus-stochastic sampler trade-off.
- Explanation/example: data N(2, .25), VP β = 2, T = 2, start N(0, 1). The ODE outputs N(1.863725, .253482), transporting the start error with factor .503470. The SDE outputs N(1.990715, .250016), with mean-error factor e^{−βT/2}s₀²/v_T = .034305 and variance factor its square.
- Prerequisites and boundaries: the closed forms hold for Gaussian data with an exact score; they illustrate a mechanism, not a guarantee for learned scores. Keep forward-time and reverse-time sign conventions explicit.
- Evidence: Song et al., ICLR 2021, [arXiv 2011.13456v2](https://arxiv.org/abs/2011.13456) eqs. 6, 11, 13 (HTML read 17 October 2026); Anderson 1982, Stochastic Processes and their Applications 12(3):313–326 (bibliographic record only); closed forms confirmed by RK4 in the design fixtures and independently by the design reviewer's script.
- Resolution: not yet reviewed
- Implementation/verification links: none yet
