# Score-Based Models & SDEs: research record

Topic id `score-based-models-sdes`, Generative Models module, section "Diffusion Models", level
intermediate, third topic of its section (after `denoising-diffusion-probabilistic-models-ddpm`
and `diffusion-forward-reverse-processes-ddim-sampling`; next `latent-diffusion-stable-diffusion`).
New lesson, revision 1, full mode. Author record; not an independent review. Sources read
18 December 2026 unless stated.

## Blueprint (drafted here; no catalogue blueprint exists)

I drafted this blueprint: the catalogue (`track-definitions.js`) lists only the title and level,
and the shared curriculum files were not edited. It uses the plan fields of
`src/learn/data/curriculum/cross-domain-expansion.js`
(`plan(title, level, summary, prerequisites, outcomes, sequence, visual, practice, misconceptions,
sources, depth, reviewFocus)`). A coordinator may copy it into the catalogue.

- **Summary.** Learn the score of the data at every noise level with denoising score matching,
  sample with annealed Langevin dynamics, then treat noising as a forward SDE (VE or VP) and
  generate with the reverse-time SDE, a predictor-corrector sampler or the probability-flow ODE,
  which also gives exact likelihoods; separate prior mismatch, score error and discretisation
  error.
- **Prerequisites** (exact catalogue titles):
  - "Denoising Diffusion Probabilistic Models (DDPM)" (its §8: ε as a scaled score, DSM weight
    λ = σ²; §2 forward step; §7 ancestral sampling);
  - "Itô Calculus & Stochastic Differential Equations" (SDEs, Euler–Maruyama §7, Langevin
    dynamics §9, reverse-time SDE and probability-flow ODE for Gaussian data §10);
  - "Autoencoders & Denoising Autoencoders" (§6: where a denoiser points).
  Linked as helpful, not required: "Neural ODE & Continuous-Depth Models" (§3 adaptive steps,
  §5 order preservation, §8 instantaneous change of variables). "Diffusion Forward/Reverse
  Processes & DDIM Sampling" precedes this lesson in reader order but was being written in
  parallel; it is linked as planned, without an anchor, and DDIM is not taught here.
- **Outcomes.**
  1. Explain the score, why it needs no normalising constant, and why Langevin dynamics with the
     data's own score gets mode weights wrong.
  2. Derive score matching by integration by parts; compute a denoising score matching target
     and its optimum by hand; say where learned scores are unreliable.
  3. Train a noise-conditional score network and sample with annealed Langevin dynamics.
  4. Write the VE and VP SDEs and their kernels, and show DDPM is a discretisation of VP.
  5. State the reverse-time SDE, train a time-conditional score with the continuous DSM loss,
     and run Euler–Maruyama and predictor–corrector samplers; compare them at equal cost.
  6. Use the probability-flow ODE: determinism, adaptive solvers, exact likelihoods.
  7. Separate prior mismatch, score error and discretisation error, and explain why the SDE
     forgives a wrong start and the ODE does not.
  8. Bridge to diffusers' `ScoreSdeVeScheduler` and to scipy's `solve_ivp`.
- **Sequence.** Score and Langevin with the exact data score (wrong weights) → score matching
  (Hyvärinen) and denoising score matching (Vincent), learned scores fail in the gap → many
  noise levels, NCSN, annealed Langevin, learned NCSN variability → forward SDE: VE and VP, DDPM
  as VP discretisation, kernels → reverse SDE (link Itô §10), continuous DSM loss, pipeline,
  Euler–Maruyama step by hand, ancestral as another discretisation → predictor–corrector →
  probability-flow ODE, quantile transport, likelihood, adaptive NFE → three error sources →
  real digits (three samplers, bits per pixel) → diffusers bridge → deeper: the γ family,
  sub-VP, likelihood weighting, conditional scores.
- **Visual.** Type: "reverse-time sampler and prior-mismatch explorer". Question: "Which way of
  running the noising equation backwards reproduces the data, at what cost, and which one
  forgives a wrong start?" Interaction: choose the sampler, the number of steps, the largest
  noise level and the starting distribution, and compare the histogram of 4,000 samples, their
  share below zero and their distance to the exact data distribution. Further labs: annealed
  vs single-level vs data-score Langevin over blocks; forward VE/VP SDEs over time; saved digit
  samples from three samplers. Figures: density and score of the data and of blurred data;
  denoising targets for one noisy point; the VP SDE over time with forward and reverse paths
  (Song et al.'s canonical picture); the training/sampling pipeline with one traced example;
  flow-ODE trajectories from quantiles.
- **Practice.** Task: a Langevin step, a denoising target with Tweedie's check, a VP SDE against
  its discrete chain, a reverse-SDE step against an ODE step, the corrector's step size, a
  misconfigured diffusers run, adding the sub-VP SDE, and an ODE likelihood by hand. Success:
  every number reproduced; each diagnosis names the cause and the fix; the deeper tasks report
  checks and explain differences through d_t or the divergence.
- **Misconceptions.** (a) Langevin dynamics with the true score samples the data — not across a
  low-density gap (§1). (b) A learned score is good everywhere — only where the data are (§2).
  (c) The reverse SDE and the ODE give the same samples — same marginals, different paths, and
  different response to a wrong start (§7–8). (d) DDPM and score models are different methods
  — DDPM is the VP SDE with a particular discretisation and loss weight (§4–5). (e) More steps
  fix any sampler — not prior mismatch or score error (§8). (f) `model_output` of the VE
  scheduler is a noise guess — it is the score (§10, practice 6). (g) A corrector is always worth
  its cost — not at equal evaluations for VP here (§6).
- **Sources.**
  - Song & Ermon 2019: https://arxiv.org/abs/1907.05600
  - Song & Ermon 2020: https://arxiv.org/abs/2006.09011
  - Song, Sohl-Dickstein, Kingma, Kumar, Ermon & Poole 2021: https://arxiv.org/abs/2011.13456
  - Hyvärinen 2005: https://jmlr.org/papers/v6/hyvarinen05a.html
  - Vincent 2011: https://doi.org/10.1162/NECO_a_00142
  - Anderson 1982: https://doi.org/10.1016/0304-4149(82)90051-5
  - Karras, Aittala, Aila & Laine 2022: https://arxiv.org/abs/2206.00364
  - Holderrieth & Erives 2025/2026: https://arxiv.org/abs/2506.02070
  - Song, blog post: https://yang-song.net/blog/2021/score/
  - diffusers ScoreSdeVeScheduler: https://huggingface.co/docs/diffusers/api/schedulers/score_sde_ve
  - SciPy solve_ivp: https://docs.scipy.org/doc/scipy/reference/generated/scipy.integrate.solve_ivp.html
- **Depth.** core.
- **Review focus.** Time direction (data at t = 0, Song's convention; DDPM step i ↔ t = i/N;
  Holderrieth's notes reverse it); σ ordering (Song & Ermon σ₁ largest, Song's blog the
  opposite); one symbol per meaning (c_t, d_t for the kernel; η for Langevin step sizes; ε only
  for the noise guess; r for the corrector ratio); the reverse SDE is linked, not re-derived;
  DDIM not taught; prior-mismatch results must not be read as discretisation error.

## Scope source and departures

Coordinator scope: score-based models and SDEs in full, starting from DDPM §8 (linked, not
re-taught), Itô lesson for SDE basics (linked), probability-flow ODE in scope, DDIM linked as
planned without an anchor and not taught.

Departures and decisions:

- **Running example.** The DDPM lesson's two-bump data (35% N(−1, 0.12²), 65% N(0.8, 0.2²)),
  because every blurred version is a mixture of normals, so scores, kernels, quantiles and
  log-densities are exact for VE and VP at every t. The labs therefore show samplers with the
  exact score, and the programmes add learned scores separately (§2, §3, §8, §9).
- **σ_max = 4** for the VE SDE: Song & Ermon 2020 Technique 1 (largest pairwise distance);
  `sde_marginals.py` prints 3.16 for 100,000 draws. A first draft used 3, which was below 3.16;
  changed before any output was kept.
- **Langevin lab start.** Points start uniform on [−3, 3] (Song & Ermon start NCSN from uniform
  noise); from N(0, 1) the wrong share (about 0.42) would be closer to 0.35 and the contrast
  less visible.
- **Prior lab uses stratified starts.** With 4,000 random starts the ODE transports the start
  sample's own scatter (a sample mean of 0.295 instead of 0.17 at σ_max = 4 in a test), which
  confounded prior mismatch with sampling noise. Evenly spaced quantiles of the start remove
  that; the page says so. The programme (`error_sources_1d.py`) uses random starts with 20,000
  samples and states its noise level.
- **No α_i factor in the VP corrector.** Song et al.'s Algorithm 5 multiplies the VP corrector
  step by α_i = 1 − β_i, which is negative for N = 10 with β up to 20 (it produced NaNs in a
  test). The factor is close to 1 for large N and was left out of both cores; the VE corrector
  (Algorithm 4) has no such factor.
- **VE sampler in the lab is Euler–Maruyama**, which overshoots at N = 5 (W1 > 1); the page
  explains why and contrasts it with the reverse-diffusion predictor of the library (§10).
- **Learned NCSN variability shown, not hidden.** Three seeds give 0.364, 0.314, 0.430 below
  zero; the page ties this to the score error at σ ≈ 0.54.
- **Digits likelihood.** Trained on uniformly dequantised levels so that a density exists;
  bits per pixel reported with mean, median, maximum and the share above the 4.087-bit
  no-model cost, beside an independent-pixel baseline, on held-out and training images.

Destination note `docs/teaching/topic-notes/score-based-models-sdes.md` (2026-10-17, prior
mismatch: reverse SDE contracts a wrong start, ODE transports it): **implemented and adapted**.
§8 measures prior mismatch, score error and discretisation separately on the two-bump data
(PriorLab and `error_sources_1d.py`), links the Itô lesson's Gaussian fixture rather than
repeating its numbers, and §11 explains the contraction through the γ family. Step-count and
schedule error beyond what §6 needs is left to "Diffusion Sampler Error, Schedules & Numerical
Solvers" as the note says.

## Canonical treatments and coverage check

1. **Song, Sohl-Dickstein, Kingma, Kumar, Ermon & Poole (2021), arXiv 2011.13456v2** (HTML read in
   two parts). Eq. 5 forward SDE; eq. 6 reverse-time SDE; eq. 7 continuous DSM objective with
   λ ∝ 1/E‖∇log p_0t‖²; eq. 9 VE (SMLD perturbations are its discretisation); eq. 11 VP (DDPM's);
   eq. 12 sub-VP, variance bounded by VP's; eq. 13 probability-flow ODE; eq. 29 kernels; §4.2 PC
   with predictor first (Algorithm 1); appendix E reverse-diffusion predictor (eq. 46) and
   "ancestral sampling ... is essentially a different discretization to the same reverse-time
   SDE"; appendix G Algorithms 2–5, ε = 2α(r‖z‖/‖g‖)², "we call r the signal-to-noise ratio";
   appendix H.1 "one corrector step per update of the predictor for VE SDEs with a signal-to-noise
   ratio of 0.16" and "save the corrector step for VP SDEs since correctors there only give
   slightly better results"; β̄min = 0.1, β̄max = 20; appendix D.2 Skilling–Hutchinson
   estimator; RK45 with atol = rtol = 1e-5; "a single denoising step at the end of sampling, using
   Tweedie's formula"; NFE cut by over 90% with larger tolerance (fig. 3); FID 2.20, IS 9.89;
   2.99 bits/dim (sub-VP).
2. **Song & Ermon (2019), arXiv 1907.05600v3** (PDF text extracted locally and read, §§2–5,
   appendix B). Eq. 1 score matching with tr(∇s); eq. 2 DSM; minimiser ∇log q_σ ≈ ∇log p only
   for small σ; eq. 3 sliced score matching; eq. 4 Langevin, exact as ε → 0, T → ∞; §3.1 manifold
   hypothesis; §3.2.1 inaccurate scores in low-density regions (fig. 2); §3.2.2 the π argument,
   "will not be able to correctly recover the relative weights of these two modes in reasonable
   time"; §4.1 NCSN; §4.2 λ(σ) = σ² and why; Algorithm 1 α_i = ε σ_i²/σ_L²; §5 L = 10, σ from 1
   to 0.01 geometric, T = 100, ε = 2 × 10⁻⁵, uniform initial noise.
3. **Song & Ermon (2020), arXiv 2006.09011v2** (PDF text extracted and read for the techniques;
   the PDF was deleted after reading): Technique 1 "Choose σ1 to be as large as the maximum
   Euclidean distance between all pairs of training data points"; Technique 3
   s_θ(x, σ) = s_θ(x)/σ; Techniques 2, 4, 5 noted.
4. **Hyvärinen (2005), JMLR 6:695–709** (abstract page read): score matching objective needs no
   data density, only derivatives of the model's log-density. The integration-by-parts step on
   the page is the standard one-dimensional derivation, checked by the Gaussian fit in
   `score_matching_1d.py` (μ and v equal the sample mean and variance).
5. **Vincent (2011)**: as recorded in the DDPM research record (eqs. 4.3–4.5).
6. **Holderrieth & Erives, An Introduction to Flow Matching and Diffusion Models, arXiv
   2506.02070v3** (HTML read in two parts: headings, §4.1–4.3): Theorem 17 "SDE extension trick",
   any σ_t ≥ 0 preserves the marginals; Remark 20 Langevin dynamics as the special case;
   Theorem 22 DSM equals score matching up to a constant; data at t = 1 in their convention.
   Used as the second canonical teaching treatment.
7. **Yang Song, blog post "Generative Modeling by Estimating Gradients of the Data Distribution"**
   (page read; no publication date shown): structure score → score matching → Langevin →
   pitfalls → multiple noise levels → SDEs → reverse SDE → PF ODE → inverse problems; noise
   levels numbered smallest first; σ_L comparable to the maximum pairwise distance; likelihood
   weighting λ = g²; canonical figures (score field, pitfalls, multi-scale, SDE teaser).
8. **Karras et al. (2022), arXiv 2206.00364** (abstract page read): separate design choices,
   FID 1.79 conditional / 1.97 unconditional CIFAR-10, 35 network evaluations per image.
9. **Anderson (1982)**: bibliographic record only, as in the Itô lesson; the page attributes only
   "the reversal of a diffusion is a diffusion of this form" to it.
10. **diffusers ScoreSdeVeScheduler** docs page (v0.43.0, read) and local diffusers 0.35.2 source
    (`ScoreSdeVeScheduler`, `ScoreSdeVePipeline.__call__`, `ScoreSdeVpScheduler` from
    `diffusers.schedulers.deprecated`, read with `inspect`): defaults num_train_timesteps 2000,
    snr 0.15, sigma_min 0.01, sigma_max 1348, sampling_eps 1e-5, correct_steps 1; step_pred uses
    σ_i² − σ_{i−1}² and treats model_output as the score; step_correct uses batch-mean norms;
    the pipeline runs correction before prediction and returns prev_sample_mean; the VP
    scheduler divides a noise guess by the kernel standard deviation and takes an
    Euler–Maruyama step.
11. **SciPy solve_ivp** docs (v1.18.0 page read; local SciPy 1.16.2): RK45 "Explicit Runge-Kutta
    method of order 5(4)", defaults rtol 1e-3, atol 1e-6; nfev counts right-hand-side calls.
12. **Itô lesson** (`ItoReadingLater.jsx` §§9–10 read): Langevin, ULA bias, generator,
    Fokker–Planck, VP corruption, reverse SDE and PF ODE for N(2, 0.25), prior mismatch
    factors. **Neural ODE lesson** (§§5, 8 read): order preservation in 1-D, trace formula.

Coverage map:

- Core: score; weight independence; Langevin (link Itô §9); data-score failure; Fisher divergence,
  score matching by parts, Jacobian-trace cost; DSM and its optimum (figure, Tweedie); learned
  scores fail in the gap; NCSN, λ = σ², annealed Langevin, step rule and its stability; learned
  NCSN variability; VE and VP SDEs, DDPM as VP, kernels, σ_max rule; reverse SDE (link Itô §10);
  continuous DSM loss = L_simple; pipeline; EM step by hand; ancestral vs EM; predictor–corrector,
  step-size rule, equal-cost comparison; PF ODE, order/quantiles, encoding, adaptive solvers,
  likelihood via divergence; three error sources; digits with three samplers and likelihood;
  diffusers bridge.
- Deeper (§11): γ family (SDE extension trick), Karras design space, sub-VP, likelihood
  weighting, conditional scores and inverse problems.
- Elsewhere: DDIM (planned lesson, linked); step schedules and higher-order solvers
  (sampler-error lesson, named); guidance (planned lessons, named); flow matching (planned,
  named); latent diffusion (next lesson, named); MALA (Monte Carlo lesson, not linked on the page
  because the Itô lesson already routes there).
- Omitted with reason: sliced score matching (one mention would need forward-mode autodiff; the
  Jacobian-trace cost and DSM carry the outcome); Hutchinson estimator implementation (named;
  exact traces are cheap at 64 dimensions); controllable-generation algorithms (routed to the
  guidance lessons); the manifold-hypothesis argument (the 1-D data have full support; the gap
  argument teaches the same failure).

Misconceptions collected (Song & Ermon §3, Song's blog "pitfalls", the topic note, diffusers
docstrings): listed in the blueprint; each is met on the page where named.

Seven questions per concept: problem (§1 opening, §2 opening, §3 opening, §4 opening, §6 opening,
§8 opening), mechanism on a worked example (hand Langevin step, DSM figure, step-size arithmetic,
VP correspondence numbers, EM step by hand, corrector size, quantile table), why (integration by
parts, Tweedie/DSM optimum, kernel algebra, quantile argument, divergence), failure (data-score
Langevin, gap errors, step-size divergence, learned NCSN seeds, EM overshoot, prior mismatch,
score error), alternatives (ISM vs DSM, VE vs VP vs sub-VP, SDE vs PC vs ODE), implementation
differences (diffusers order, snr, sigma_max, model_output, Tweedie last step; scipy RK45), where
practice is heading (§11: Karras, flow matching, guidance).

## Claim ledger (numbers on the page)

Every number in prose, captions and labels comes from verbatim programme output (Python 3.12.8,
NumPy 2.4.4, PyTorch 2.6.0+cu124 on the CPU, SciPy 1.16.2, scikit-learn 1.7.2, diffusers 0.35.2),
from the hand computations below, from `verify-models.mjs` running the browser model module, or
from the sources above.

| Claim | Source |
| --- | --- |
| data score 7.5 at 0.5; step to 0.5675 | (0.8 − 0.5)/0.04 = 7.5; 0.5 + 0.005 × 7.5 + 0.1 × 0.3 (Python check) |
| score zero at −0.32; −8.33 and −5 one sd right; 0.443 share; W1 table | `langevin_1d.py` output |
| ISM Gaussian fit; RMS table; 18 of 4000 in the gap | `score_matching_1d.py` output |
| DSM figure: weights 0.22/0.36/0.22/0.13/0.07, targets, average −0.174 | Python: w ∝ exp(−(x̃−x)²/2σ²), x̃ = −0.2, σ = 0.5 |
| first-level step 3.2; divergence factor −3.8 at η = 160 | 2e-5 × 16/1e-4; 1 − 160/(2 × 16.8) |
| annealed table, learned seeds 0.364/0.314/0.430, errors | `annealed_1d.py` output |
| Langevin lab 36.4%, 47.6%, 44.9%, ≈1.9; floor 0.014 | `verify-models.mjs` |
| VP: ∫β(0.5) = 2.5375, c = 0.2812, DDPM √ᾱ₅₀₀ = 0.2803; VE σ(0.5) = 0.2, d = 0.19975 | Python check |
| DDPM/VP table; max distance 3.16; kernel checks | `sde_marginals.py` output |
| pipeline trace −0.735, 1.042, 0.281, 0.96 | c and d at t = 0.5 above; 0.2812 × 0.8 − 0.9597 |
| EM step: g² = 0.479, score 3.755, mean 0.518, noise sd 0.069 | Python check |
| corrector η = 0.002048 (‖z‖ 0.8, ‖s‖ 4) | arithmetic |
| sampler lab: 37.4%/0.05 at 20; >1 at 5; PC 0.024 at 20; g(1)²×0.2 = 38 | `verify-models.mjs`; 16 × 2 ln 400 × 0.2 |
| reverse samplers table, floor 0.0016–0.0085, ancestral differences, 0.0058 | `reverse_samplers_1d.py` output |
| quantile table, log-density table, NFE table | `flow_ode_1d.py` output |
| prior lab values (0.094/0.099; 0.0007; 0.120/0.050; 0.054/0.029/0.014) | `verify-models.mjs` |
| error-source tables | `error_sources_1d.py` output |
| digits tables | `score_sde_digits.py` output |
| bridge lines | `diffusers_bridge.py` output |
| practice 1–5, 8 answers | Python checks in the session (not shipped); recomputed by `verify-models.mjs`'s practice block |
| Song et al. eqs., r = 0.16, β 0.1–20, 2.99, 2.20, 90%; Song & Ermon algorithm and settings; Technique 1; Karras 1.97/35 | sources 1–3, 8 |

## Further-learning resources reviewed

Song's blog post (page read, structure and claims as above); Holderrieth & Erives notes (HTML,
headings and §4 read; notebooks and videos not reviewed); Weng's post (as in the DDPM record);
Song et al. 2021 paper. No video was watched or endorsed.
