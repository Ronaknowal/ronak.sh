# Consistency Models & Distillation: research record

Topic id `consistency-models-distillation`, Generative Models module, section "Diffusion Models",
level advanced, seventh topic of its section (after `rectified-flow-flow-matching`; next
`controllable-generation-controlnet-ip-adapter-t2i-adapter`). New lesson, revision 1, full mode.
Author record; not an independent review. Sources read 18 December 2026 unless stated.

## Blueprint (drafted here; no catalogue blueprint exists)

I drafted this blueprint: the catalogue (`track-definitions.js`) lists only the title and level,
and the shared curriculum files were not edited. It uses the plan fields of
`src/learn/data/curriculum/cross-domain-expansion.js`
(`plan(title, level, summary, prerequisites, outcomes, sequence, visual, practice, misconceptions,
sources, depth, reviewFocus)`). A coordinator may copy it into the catalogue.

- **Summary.** A deterministic diffusion sampler computes a fixed map from noise to data, at the
  price of many network calls. Distil that map: directly from teacher runs, progressively by
  halving the steps, or with a consistency model, a network trained so that every point of one
  probability-flow ODE trajectory maps to the same end point. Teach the boundary condition and
  its parameterisation, consistency distillation with a teacher's ODE step and a target network,
  its error bound and when it holds, multistep consistency sampling, and consistency training
  without a teacher; measure them against the exact map, on a 2-D teacher and on real digits.
- **Prerequisites** (exact catalogue titles):
  - "Diffusion Forward/Reverse Processes & DDIM Sampling" (its §5: the deterministic sampler as
    a map from noise to data, the quantile map; §7: the DDIM step as an Euler step of an ODE in
    the coordinates x̄ = x/√ᾱ and ρ; §6 the digit network retrained exactly);
  - "Score-Based Models & SDEs" (its §7: the probability-flow ODE; §8: errors of a sampler);
  - "Denoising Diffusion Probabilistic Models (DDPM)" (§7 the spiral network; §8 denoiser and
    score; §10 the digits).
  Helpful, not required: "Neural ODE & Continuous-Depth Models".
- **Links note** (not prerequisites): "Rectified Flow & Flow Matching" precedes this lesson in the
  catalogue and was written in parallel; reflow and flow-matching objectives are left to it and it is
  named, not taught.
- **Outcomes.**
  1. Explain why a deterministic sampler is a function of its starting noise, and what it costs
     to evaluate it with Euler (DDIM) and Heun steps.
  2. Describe direct distillation and progressive distillation, and what each costs.
  3. Define the consistency function, self-consistency and the boundary condition f(x, σ_min) = x,
     and show how c_skip and c_out enforce it for any network.
  4. Write the consistency distillation loss, compute one teacher step and its target by hand,
     and state the error bound of Theorem 1 with its conditions (Lipschitz student; one-step
     solver error at most a constant times the interval to the power q + 1, with one constant for
     every point and interval; loss exactly zero with the target equal to the student) and what it
     is relative to (the teacher's own ODE, not the data).
  5. Sample with one or several consistency steps (Algorithm 1) and choose re-noising levels on
     validation data.
  6. Write the consistency training loss and explain why one data point stands in for the
     denoiser (Theorem 2's conditions).
  7. Distil a real 2-D teacher and a digit teacher, and judge the students at equal network calls.
  8. Bridge to diffusers' `CMStochasticIterativeScheduler`.
- **Sequence.** Sampler as a map (exact quantile map, trajectories; Euler/Heun cost) → direct and
  progressive distillation (1-D runs) → consistency function, boundary, parameterisation →
  consistency distillation: loss, target network, one traced step, Theorem 1 → multistep sampling
  → consistency training, Theorem 2 → students on the two bumps (lab: training × grid × steps)
  → spiral with the DDPM network as teacher → digits → diffusers bridge → deeper: iCT, sCM, LCM,
  ADD, DMD; reflow left to the flow-matching lesson.
- **Visual.** Type: "consistency-student explorer against the exact ODE map". Question: "How
  close does each student get to the exact map, and how many steps does it need?" Interaction:
  choose the training (CD with Euler, Heun or exact teacher; CT), the grid size N and the number
  of sampling steps; compare the student's one-step map with the exact consistency function and
  the histogram of 4,000 samples with the data. Further labs: spiral samples of teacher and
  students at 1, 2, 4 calls; digits likewise. Figures: probability-flow trajectories with the
  consistency function's arrows (the paper's figure 2 for the toy data); progressive halving of
  steps; c_skip and c_out against σ; one traced distillation step whose teacher step crosses to
  another trajectory.
- **Practice.** c_skip and c_out by hand; a distillation target for a single-normal teacher
  (Euler against exact); a consistency-training pair and why it is an Euler step with one data
  point as the denoiser; two-step sampling by hand; what Theorem 1 predicts when N doubles; a
  misconfigured diffusers run; deeper: pseudo-Huber metric; the CT curriculum N(k), μ(k).
  Success: numbers reproduced; diagnoses name cause and fix; deeper tasks report checks against
  the exact map.
- **Misconceptions.** (a) A consistency model learns the data distribution directly — it learns
  the teacher ODE's map, errors included (§4, §7). (b) Distillation needs pairs from full teacher
  runs — only direct distillation does (§2, §4). (c) More sampling steps always help — multistep
  sampling re-noises; past a few steps the student's own error dominates (§5, §7). (d) The
  boundary condition is learned — it is built in by c_skip and c_out (§3). (e) Heun is always a
  better teacher than Euler — not on a coarse grid (§1, §7). (f) CT is CD without the cost — it
  replaces the denoiser by one data point; the input stays unbiased, but on a finite grid the
  target is biased (it averages end points from both modes), and on a fine grid noisy (§6–§7,
  practice 3). (g) The scheduler's
  model output is f — it is F (§10, practice 6).
- **Sources.**
  - Song, Dhariwal, Chen & Sutskever 2023: https://arxiv.org/abs/2303.01469
  - Song & Dhariwal 2023 (iCT): https://arxiv.org/abs/2310.14189
  - Salimans & Ho 2022: https://arxiv.org/abs/2202.00512
  - Luhman & Luhman 2021: https://arxiv.org/abs/2101.02388
  - Luo et al. 2023 (LCM): https://arxiv.org/abs/2310.04378
  - Lu & Song 2024 (sCM): https://arxiv.org/abs/2410.11081
  - Sauer et al. 2023 (ADD): https://arxiv.org/abs/2311.17042
  - Yin et al. 2023 (DMD): https://arxiv.org/abs/2311.18828
  - Karras, Aittala, Aila & Laine 2022: https://arxiv.org/abs/2206.00364
  - diffusers CMStochasticIterativeScheduler: https://huggingface.co/docs/diffusers/api/schedulers/cm_stochastic_iterative
- **Depth.** core with a deeper section.
- **Review focus.** One symbol per meaning (σ the noise level, which the paper writes t and the
  DDIM lesson ρ; σ_min for the paper's ε, because ε is the noise guess; N the number of grid
  levels, not intervals; μ the target network's decay; τ the re-noising levels); the boundary
  condition stated with its parameterisation; Theorem 1 and 2 with all conditions and what the
  bound is relative to; no "better" claims inside the noise floor; diffusers' index order
  (index 0 is σ_max).

## Scope source and departures

Coordinator scope: consistency models and distillation, building on DDPM, DDIM and score-based
lessons (linked, not re-taught), reusing their saved models where honest; flow matching / reflow
left to the parallel lesson; CPU-sized toys.

Decisions:

- **Noise convention.** The paper's VE form x_σ = x_0 + σz with σ_min = 0.002, σ_max = 80,
  σ_data = 0.5 and the Karras grid with exponent 7 (its §4 and appendix C) for the 1-D runs and
  the library bridge. For the spiral and digits the teacher is a DDPM network that only knows its
  1,000 steps, so the grid is its own: σ = √((1 − ᾱ)/ᾱ) at steps 1, 20, …, 1000 (51 levels; LCM's
  skipping step k = 20), and the DDIM step is the teacher's Euler step. Both are said on the page.
- **Exact teacher in 1-D.** The two bumps have an exact denoiser and exact ODE map (quantile
  map), so students are compared with the true consistency function; this oracle teacher is named
  as such. A third teacher, the exact ODE step, removes solver error and isolates Theorem 1.
- **Teachers reused.** The spiral teacher is the DDPM lesson's saved `ddpm-2d-model.json`
  (no retraining). The digit teacher is retrained exactly as in the DDPM and DDIM lessons (their
  programmes did not save it); the four printed losses reproduce theirs, which confirms it is the
  same network, and the DDIM S = 1000 row reproduces the DDIM lesson's row.
- **Target network.** EMA decay μ = 0.95 for all runs (the paper uses 0.9999 for 800k CIFAR
  iterations; the toy runs have 12k–30k steps). Squared ℓ2 metric, λ ≡ 1.
- **Re-noising levels** for multistep sampling are chosen greedily on validation noise and
  validation data (separate seeds and a separate spiral), never on the reported starts.
- **Progressive distillation** uses a plain squared error on the denoised value with the EDM
  parameterisation, not Salimans and Ho's v-parameterisation and SNR weighting; the first student
  starts from scratch because the first teacher is the exact denoiser. Recorded on the page as a
  simplified version.
- **Direct distillation** uses the exact map for the training pairs: in 1-D a converged teacher
  run is free, which favours this method; the page says so.

## Canonical treatments and coverage check

1. **Song, Dhariwal, Chen & Sutskever (2023), arXiv 2303.01469v2** (HTML read in three parts):
   §2 PF ODE dx/dt = −t s(x, t), μ = 0, σ(t) = √(2t), ε = 0.002, T = 80; §3 consistency function
   f: (x_t, t) ↦ x_ε, self-consistency, boundary condition f(x_ε, ε) = x_ε, eq. 5 skip
   parameterisation; §4 eq. 6 one-step solver update, eq. 7 CD loss (n ~ U[1, N−1]), eq. 8 EMA
   target θ⁻ ← μθ⁻ + (1 − μ)θ, metrics ℓ2, ℓ1, LPIPS, λ ≡ 1; Theorem 1 (Lipschitz L, solver local
   error O((t_{n+1} − t_n)^{p+1}), L_CD(θ, θ; φ) = 0 ⇒ sup ‖f_θ − f(·; φ)‖ = O((Δt)^p), relative to
   the consistency function of the empirical PF ODE); Algorithm 1 multistep sampling with
   √(τ_n² − ε²); Karras discretisation with ρ = 7; N = 18 best for CIFAR CD with Heun and LPIPS
   (figure 3); §5 CT loss eq. 10 with shared z; Theorem 2 (d and f_θ⁻ twice continuously
   differentiable with bounded second derivatives, λ bounded, E‖∇log p‖² < ∞, Euler solver,
   s_φ = true score ⇒ L_CD = L_CT + o(Δt)); appendix C c_skip = σ_data²/((t−ε)² + σ_data²),
   c_out = σ_data(t − ε)/√(σ_data² + t²), σ_data = 0.5; N(k), μ(k) schedules; table 3 EMA 0.9999
   for CIFAR CD, N = 18, Heun. Abstract: FID 3.55 (CIFAR-10) and 6.20 (ImageNet 64) in one step.
2. **Song & Dhariwal (2023), iCT, arXiv 2310.14189** (abstract page): EMA teacher removed,
   pseudo-Huber loss instead of LPIPS, lognormal noise schedule, doubling curriculum; FID 2.51 /
   3.25 in one step and 2.24 / 2.77 in two steps (CIFAR-10 / ImageNet 64).
3. **Salimans & Ho (2022), arXiv 2202.00512** (abstract page): distil a deterministic sampler into
   one with half the steps, repeatedly; from up to 8192 steps to as few as 4; FID 3.0 on CIFAR-10
   in 4 steps; full procedure takes no longer than training the original model.
4. **Luhman & Luhman (2021), arXiv 2101.02388** (abstract page; the PDF exceeded the fetch limit):
   distils a multi-step denoising process into one step, the "Denoising Student". The page does
   not attribute a teacher sampler or numbers to it beyond the abstract.
5. **Luo et al. (2023), LCM, arXiv 2310.04378** (HTML): 768×768, 2–4 steps, 32 A100 GPU hours
   (abstract); skipping step k = 20 (§4.3), DDIM solver (§5.1), guidance scale range [2, 14].
6. **Lu & Song (2024), sCM, arXiv 2410.11081** (abstract page): continuous-time CMs, 1.5B
   parameters on ImageNet 512×512, two sampling steps, FID 2.06 / 1.48 / 1.88 (CIFAR-10 /
   ImageNet 64 / ImageNet 512).
7. **Sauer et al. (2023), ADD, arXiv 2311.17042** (abstract page): score distillation plus an
   adversarial loss, 1–4 steps, SDXL quality in four steps.
8. **Yin et al. (2023/2024), DMD, arXiv 2311.18828** (abstract page): one-step generator trained
   with an approximate KL whose gradient is the difference of two scores, plus a regression loss;
   FID 2.62 ImageNet 64, 11.49 zero-shot COCO-30k.
9. **diffusers CMStochasticIterativeScheduler** docs (v0.43.0, read) and local diffusers 0.35.2
   source (read with `inspect`): defaults num_train_timesteps 40, sigma_min 0.002, sigma_max 80,
   sigma_data 0.5, rho 7, clip_denoised True; `scale_model_input` divides by √(σ² + σ_data²);
   `sigma_to_t` = 250 ln σ; `step` computes c_out·model_output + c_skip·sample, clamps to [−1, 1]
   when clip_denoised, re-noises with √(σ_next² − σ_min²); custom timesteps must be descending
   indices of the Karras grid in which index 0 is σ_max; the pipeline loop implements Algorithm 1.
10. **Sibling lessons read**: DDIM §§5–7 (quantile map, x̄ and ρ, Euler form, Karras remark),
    score-based §§7–8, DDPM §§7, 10; their closure records (lessons applied: conditions on
    equations, numbers recomputed from outputs, noise-floor wording, one symbol per meaning).

Second canonical teaching treatment: the Karras et al. (2022) design-space view as used by the
DDIM lesson's §7 and the paper's own §2–§4; no separate blog post was relied on.

Coverage map:

- Core: sampler as map and its cost; direct and progressive distillation; consistency function,
  self-consistency, boundary condition, parameterisation; CD loss, teacher step, target network,
  Theorem 1 with conditions; multistep sampling; CT and Theorem 2; 1-D students against the exact
  map; spiral and digits; diffusers bridge.
- Deeper (§11): iCT, sCM, LCM, ADD, DMD; reflow named for the flow-matching lesson.
- Omitted with reason: LPIPS metric (needs pretrained weights); zero-shot editing with consistency
  models (needs larger models; named); guided distillation in LCM beyond one sentence (CFG lesson).

## Claim ledger (numbers on the page)

Every number in prose, captions and labels comes from verbatim programme output (Python 3.12.8,
NumPy 2.4.4, PyTorch 2.6.0+cu124 on the CPU, SciPy 1.16.2, scikit-learn 1.7.2, diffusers 0.35.2),
from `verify-models.mjs` running the browser model module, or from the sources above.

| Claim | Source |
| --- | --- |
| quantile map = RK45; four paths; Euler/Heun cost table; exact map 0.0016; noise floor 0.009–0.015 | `exact_map_1d.py` output |
| direct and progressive distillation tables | `distill_1d.py` output |
| c_skip(0.5) = 0.502; c_skip(80) = 3.9e-5, c_out(80) = 0.49998 | `verify-models.mjs` |
| traced step: x₈ = −0.356, D = −0.012, slope −0.316, move +0.159, Euler −0.197, exact −0.219, ends −0.672 / 0.289, dividing path −0.214 | `verify-models.mjs` |
| 1-D student table; lab one-step errors 0.064, 0.025, 0.29, 0.47, 0.007 | `cd_1d.py` output; JS matches to 4 decimals (`verify-models.mjs`) |
| spiral table; 326 of 600 one-step DDIM samples outside the drawn square; √ᾱ₁₀₀₀ ≈ 0.006 | `cd_2d.py` output; saved JSON; ddpm_core schedule |
| digits table; 13 sure of 24; 18 of 24 labels shared by the two one-step students; standard error 0.022 | `cd_digits.py` output; saved JSON; √(0.47·0.53/500) |
| bridge table | `diffusers_bridge.py` output |
| practice 1–4, 6, 8 answers | `verify-models.mjs` practice block |
| paper equations, settings and reported FIDs | sources 1–9 |
