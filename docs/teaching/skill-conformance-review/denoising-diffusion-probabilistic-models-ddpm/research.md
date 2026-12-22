# Denoising Diffusion Probabilistic Models (DDPM): research record

Topic id `denoising-diffusion-probabilistic-models-ddpm`, Generative Models module, section
"Diffusion Models", level intermediate, first topic of its section (next:
`diffusion-forward-reverse-processes-ddim-sampling`, then `score-based-models-sdes`). New lesson,
revision 1, full mode. Author record; not an independent review. Sources read 18 December 2026
unless stated.

## Blueprint (drafted here; no catalogue blueprint exists)

The catalogue (`track-definitions.js`) lists the title with level intermediate and no blueprint,
and the shared curriculum files were not edited. This blueprint uses the plan fields of
`src/learn/data/curriculum/cross-domain-expansion.js` (`plan(summary, prerequisites, outcomes,
sequence, visual, practice, misconceptions, sources, depth, reviewFocus)`). A coordinator may copy
it into the catalogue.

- **Purpose (summary).** Turn data into noise with a fixed chain of small Gaussian steps, train one
  network to predict the noise in a noisy sample, and generate by running learned Gaussian reverse
  steps from pure noise; see why the simple noise-regression loss is a reweighted likelihood bound,
  why the noise predictor is a score, and why the chain needs many steps.
- **Prerequisites (chosen and recorded).** Exact catalogue titles:
  - "Generative Modelling: Density, Likelihood & Sampling" (vocabulary: density, likelihood,
    sampling, latent variables, fidelity versus coverage);
  - "Autoencoders & Denoising Autoencoders" (§6: a denoiser points along the score of the
    noise-smoothed density; conditional-mean reading of squared error; repeated denoising without
    noise is not sampling);
  - "Entropy, Cross-Entropy & KL Divergence" (KL between two normals for the bound's terms);
  - "Probability Distributions & Bayes' Theorem" (normal distributions, Bayes' rule for the reverse
    step).
  "VAE & ELBO" is linked for the evidence lower bound (its §2, "The evidence lower bound, two
  ways") but is not a hard prerequisite: §6 states the one inequality it needs and derives the
  decomposition locally, so the lesson reads on its own. Whether to list it as a soft
  prerequisite (it precedes this lesson in reader order) is the coordinator's call. Backpropagation and MSE training come through the autoencoder lesson.
- **Outcomes.**
  1. Write the forward step and derive the closed form q(x_t | x_0); compute any x_t by hand.
  2. Compare linear and cosine schedules by signal left, signal-to-noise ratio and steps spent in
     near-pure noise.
  3. Derive the posterior q(x_{t−1} | x_t, x_0) and turn it into the ε-parameterised reverse mean.
  4. Explain L_simple as the bound's KL terms with their weights dropped, and say what that changes.
  5. Implement training and ancestral sampling from scratch and bridge to diffusers' DDPMScheduler,
     matching its step numbering, variance type and clipping default.
  6. Show that the ε-predictor is a scaled score of the noisy marginal, and connect L_simple to
     denoising score matching and the sampler to Langevin-like updates.
  7. Explain, with measurements, why Gaussian reverse steps need many small steps.
- **Sequence.** Chain picture (q down, p_θ up) → one step and the variance-preserving shrink →
  two steps by hand and the shortcut → linear vs cosine schedules → reverse step needs the
  unknown marginal; conditioning on x_0 gives a normal posterior → the model's Gaussian step and
  its fixed variance → predict ε instead of μ → ELBO decomposition → KL as weighted ε-error →
  L_simple and its reweighting → scratch training on 1-D data against the best possible predictor
  → ancestral sampling and the role of fresh noise → 2-D spiral and diffusers bridge → ε as score
  (Tweedie), denoising score matching, Langevin view → why many steps (exact reverse kernel vs
  Gaussian) → real data (8 × 8 digits) → implementation choices (results, clipping, learned
  variances, v-prediction).
- **Visual question and lab.** Type: "reverse-kernel and sample-histogram explorer".
  Question: "What does one reverse step have to be, and how many steps make a
  Gaussian good enough?" Main lab (StepsLab): choose T; see 8,000 samples of a T-step chain of
  Gaussian reverse steps with the exact mean against the data density, and the true two-part
  reverse kernel of the chain's most two-peaked step against DDPM's step. Further labs: forward
  marginals over t; schedules on a digit; ancestral sampling with a choice of reverse variance;
  network vs exact score over t; saved spiral chains; saved digit samples.
- **Practice.** Task: compute two forward steps, the shortcut, the posterior, the ε-form mean and
  one KL term by hand on new numbers; diagnose a bad schedule and a misconfigured library run;
  compute a score; modify the scratch code (x_0 prediction) and compare Langevin with the DDPM
  chain on a lopsided mixture. Success: every number reproduced, and each diagnosis names the
  cause and the fix.
- **Misconceptions.** (a) Diffusion needs many steps because the forward process does — no, the
  Gaussian reverse step does (§9, exact chain works with T = 1). (b) L_simple is the likelihood
  bound — it is a reweighted version (§6). (c) Denoising repeatedly without fresh noise samples
  the data — it collapses (§7 labs and `ddpm_2d.py`). (d) The noise predictor and the score are
  different objects — they differ by a factor −1/√(1−ᾱ_t) (§8). (e) Library defaults are
  neutral — `clip_sample=True` and 0-based timesteps change results (§7, practice 6). (f) Adding
  the two noise draws gives the merged noise (practice 1 solution).
- **Sources.**
  - Sohl-Dickstein et al. 2015: https://arxiv.org/abs/1503.03585
  - Ho, Jain & Abbeel 2020: https://arxiv.org/abs/2006.11239 ; released code:
    https://github.com/hojonathanho/diffusion
  - Nichol & Dhariwal 2021: https://arxiv.org/abs/2102.09672
  - Vincent 2011, Neural Computation 23(7): https://doi.org/10.1162/NECO_a_00142
  - Song & Ermon 2019: https://arxiv.org/abs/1907.05600
  - Salimans & Ho 2022 (v-prediction): https://arxiv.org/abs/2202.00512
  - diffusers DDPMScheduler: https://huggingface.co/docs/diffusers/api/schedulers/ddpm
- **Depth.** core.
- **Review focus.** Step numbering (paper 1..T vs library 0..T−1); which variance `fixed_small`
  means; L_simple is a weighted bound, not the bound; the score identity's sign and scale; keep
  DDIM and the SDE view out of scope; anchors must stay stable for the next two lessons.

## Scope source and departures

Coordinator scope: forward process and closed form (§2); linear and cosine schedules (§3);
reverse model and ε-parameterisation (§§4–5); simplified loss and relation to the ELBO (§6);
ancestral sampling (§7); ε-prediction to score (§8); why so many steps (§9). DDIM and the SDE view
are left to the next lessons and only named (§9 last paragraph, §8 last paragraph, ending). Data:
1-D two-bump mixture and 2-D spiral made by the programmes; sklearn 8 × 8 digits (local, CC BY 4.0).
CPU only, nothing downloaded or installed.

Departures and decisions:

- **Best possible noise prediction as a yardstick.** Because the 1-D data are a known mixture,
  E[ε | x_t] (= −√(1−ᾱ_t) ∇log q_t) and the true reverse step q(x_{t−1} | x_t) are exact. The
  sampler and steps labs use them so that what the learner sees comes from the sampling rule, not
  from network error; `ddpm_1d.py` shows the trained network is close (RMS gaps 0.008–0.07, sample
  W1 0.0202 vs 0.0044). Stated on the page where the labs are introduced (§5 last paragraph, §7).
- **Digits use the linear schedule.** A first run of `ddpm_digits.py` with the cosine schedule and
  no clipping (same code, only the schedule line differed) printed "pixel range of the samples:
  -322.51 to 483.51" (this session, 18 December 2026, before the clipping comparison was added; the
  output was not kept as a file). Cause: cosine β_T = 0.999, so 1/√α_T ≈ 31.6 amplifies the first
  reverse step's error. Reported in §11 as an observation of that run.
- **Clipping comparison.** `ddpm_digits.py` samples twice from the same model and seed: Algorithm 2
  as written and with x̂_0 clipped to [−1, 1] (Ho et al.'s released code default). Clipping did not
  raise classifier confidence (0.426 vs 0.466); the page says so.
- **Lab sample sizes.** StepsLab uses 8,000 samples: with 4,000 the W1 at T = 1000 (0.0159) was
  above T = 25's by sampling noise, which would have misled. With 8,000 the sequence is monotone
  and the reference (8,000 true draws, W1 0.0115) is printed by the verifier.
- **Graph-generation follow-up (not done here).** The graph lesson's record asks that its section 4
  link to this lesson once it exists. That edit belongs to the graph lesson; this lesson links to
  that section from §11. Follow-up for the coordinator: add a link from
  `graph-generative-models.jsx` §4 to `/learn/path/full-curriculum/denoising-diffusion-probabilistic-models-ddpm?module=generative-models#2-one-noising-step-and-a-shortcut-to-any-step`
  (or §1), and clear the generated-navigation "prerequisite unpublished" note (its m13).

## Canonical treatments and coverage check

1. **Ho, Jain & Abbeel (2020), arXiv 2006.11239v2** (PDF text extracted locally and read, §§1–4,
   tables 1–2). Eq. 1 reverse process with p(x_T) = N(0, I); eq. 2 forward process N(√(1−β_t) x_{t−1},
   β_t I); eq. 3 bound; eq. 4 q(x_t|x_0) = N(√ᾱ_t x_0, (1−ᾱ_t) I); eq. 5 L_T + Σ L_{t−1} + L_0; eqs. 6–7
   posterior mean/variance; §3.2 σ_t² = β_t or β̃_t "had similar results", β_t optimal for x_0 ~ N(0,I),
   β̃_t for a single point; eqs. 8–12 (μ_θ form, eq. 12 weight β_t²/(2σ_t²α_t(1−ᾱ_t))); "resembles
   denoising score matching over multiple noise scales"; Algorithm 2 "resembles Langevin dynamics with
   ε_θ as a learned gradient of the data density"; x_0 prediction "lead to worse sample quality early
   in our experiments"; §3.3 data scaled to [−1, 1], discrete decoder, "At the end of sampling, we
   display µθ(x1, 1) noiselessly"; eq. 14 L_simple, t uniform in 1..T; "down-weight loss terms
   corresponding to small t ... beneficial to sample quality"; §4 T = 1000, β from 1e-4 to 0.02 linear,
   "L_T ≈ 10−5 bits per dimension"; U-Net, group norm, sinusoidal time embedding, self-attention at
   16 × 16; FID 3.17 (train set), 5.24 test; IS 9.46; NLL ≤ 3.75 (L_simple) vs ≤ 3.70 (L, fixed Σ);
   table 2 values (μ̃ with L learned Σ 23.69, fixed Σ 13.22, ‖μ̃ − μ̃θ‖² unstable; ε with L learned Σ
   unstable, fixed Σ 13.51, L_simple 3.17); §4.3 "More than half of the lossless codelength describes
   imperceptible distortions"; progressive generation "Large scale image features appear first and
   details appear last" (figure 6).
2. **Ho et al. released code**, `diffusion_tf/diffusion_utils_2.py` (raw file read): `p_sample(...,
   clip_denoised=True)`, `_maybe_clip = tf.clip_by_value(x_, -1., 1.)` applied to the predicted x_0;
   `p_sample_loop` does not pass the argument, so clipping is on when sampling; fixedlarge/fixedsmall
   variances.
3. **Sohl-Dickstein et al. (2015), arXiv 1503.03585** (PDF text extracted and read, abstract, §2.2,
   §2.4.1, appendix experiment table): "for continuous diffusion (limit of small step size β) the
   reversal of the diffusion process has the identical functional form as the forward process
   (Feller, 1949)"; "The longer the trajectory the smaller the diffusion rate β can be made"; image
   experiments T = 1000; swiss roll 40 steps.
4. **Nichol & Dhariwal (2021), arXiv 2102.09672v1** (PDF text extracted and read, §§3.1–3.3):
   linear schedule sub-optimal at 64 × 64 and 32 × 32; "The latents in the last quarter of the linear
   schedule are almost purely noise"; skipping up to 20% of the reverse process barely hurts FID
   (figure 4, ImageNet 64 × 64); eq. 17 cosine schedule, s = 0.008 (√β_0 slightly below pixel bin
   1/127.5), β clipped at 0.999, cos² "arbitrary"; figure 1, β̃_t/β_t near 1 except near t = 0;
   learned Σ = exp(v log β_t + (1−v) log β̃_t); L_hybrid = L_simple + λ L_vlb.
5. **Prince, Understanding Deep Learning, ch. 18** (2026-02-09 PDF from the book's site, chapter
   text extracted and read): §18.2.2 marginals cannot be written in closed form; §18.2.3 q(z_{t−1}|z_t)
   intractable, "In general, their form is complex, but in many cases, they are well-approximated by a
   normal distribution"; §18.2.4 conditional diffusion distribution closed form; §18.3 "If the
   hyperparameters βt ... are close to zero (and the number of time steps T is large), then this
   normal approximation will be reasonable"; ancestral sampling; §18.4 ELBO; §18.5 reparameterisation;
   §18.6 implementation, generation speed, conditional generation. Canonical figure: diffused
   marginals of a 1-D density and the multimodal reverse conditionals — the lesson's ChainFigure and
   StepsLab are original versions of these jobs.
6. **Weng, "What are Diffusion Models?"** (2021-07-11, updated 2024-04-13; page read): structure
   forward → reverse → L_t parameterisation → simplification → NCSN connection (score = −ε/√(1−ᾱ))
   → β_t → Σ_θ; used to check coverage, not cited for claims.
7. **Vincent (2011), Neural Computation 23:1661–1674** (PDF text read): eq. 4.3 DSM objective
   E½‖ψ(x̃;θ) − ∂log q_σ(x̃|x)/∂x̃‖²; eq. 4.4 for the Gaussian kernel ∂log q_σ(x̃|x)/∂x̃ = (x − x̃)/σ²;
   eq. 4.5 J_ESMqσ ⌣ J_DSMqσ (equivalent to explicit score matching of the Parzen-smoothed density).
8. **Song & Ermon (2019), arXiv 1907.05600v3** (PDF text read, §§2, 3.2.2, 4.2): DSM minimiser is
   ∇log q_σ(x), ≈ ∇log p_data only for small noise; §3.2.2 with disjoint supports the score does not
   depend on the mixing weight π, Langevin "will not be able to correctly recover the relative weights
   of these two modes in reasonable time"; λ(σ) = σ², ‖σ s_θ‖ ∝ 1.
9. **Luo (2022), arXiv 2208.11970** (abstract page read): three equivalent targets (input, noise,
   score) linked by Tweedie's formula. Listed as further learning only.
10. **diffusers DDPMScheduler** docs page (v0.43.0, read) and local diffusers 0.35.2 source
    (`DDPMScheduler.step` read with `inspect`): defaults num_train_timesteps 1000, beta 1e-4..0.02,
    linear, variance_type `fixed_small`, clip_sample True, clip_sample_range 1.0, prediction_type
    `epsilon` (also `sample`, `v_prediction`), step computes pred_original_sample by formula (15),
    clips, then the posterior mean by formula (7), and adds √variance × noise for t > 0 with
    `randn_tensor(..., generator)`. The bridge program confirmed the behaviour by running it.

Coverage map:

- Core: chain picture; forward step and variance preservation; two-step trace; closed form;
  schedules (linear, cosine, SNR, L_T, cap); intractable reverse marginal; posterior derivation;
  fixed reverse variance (β vs β̃); ε-parameterisation derivation; why ε (scale, Ho's ablation);
  conditional-mean optimum; ELBO decomposition with the telescoping step; Gaussian KL as weighted ε
  error (hand check); L_simple and its reweighting; scratch code; 1-D training vs optimum; ancestral
  sampling; fresh noise vs collapse; 2-D spiral with fidelity/coverage/memorisation; diffusers bridge
  (numbering, variance type, clip_sample); score identity derivation, Tweedie, DSM equivalence,
  Langevin-like update; why many steps (Feller/Sohl-Dickstein, exact reverse kernel, mode weights);
  real digits with classifier/NN checks and progressive x̂_0.
- Deeper (§11): Ho's results and ablation, clipping and the cosine-β_T amplification, learned
  variances and L_hybrid, v-prediction, where DDPM sits in the module.
- Elsewhere: DDIM and few-step sampling (next lesson, named); SDE/continuous time (score-based
  lesson, named); ELBO derivation in general (VAE lesson, linked); categorical diffusion (graph
  lesson §4, linked); FID/IS definitions (evaluation-metrics lesson, named); guidance, latent
  diffusion (later lessons, named).
- Omitted with reason: the discrete decoder's exact integral (one sentence suffices for the
  outcomes); progressive lossy compression and rate–distortion (one sentence in §11; not an
  outcome); learned-variance training details (named only); U-Net architecture details (not needed
  for the mechanism; the lesson's network is an MLP and says so).

Misconceptions collected (forums, Q&A and the sources' own warnings): "you need 1,000 steps
because noise must be added slowly" (Sohl-Dickstein/Prince: it is the reverse approximation); "the
loss is the likelihood" (Ho §3.4: weighted bound); "the model predicts the image" (it predicts the
noise; x̂_0 is derived); "repeated denoising is sampling" (autoencoder lesson, §7 here); off-by-one
timestep and default clipping in libraries (diffusers docs and the bridge run). Each is met on the
page as listed in the blueprint.

Seven questions per concept are answered in the lesson body: problem (§1, §4, §6, §9 openings),
mechanism on a worked example (hand traces §§2, 4, 5, 6; 1-D labs), why (derivations in §§2, 4, 5,
6, 8), failure (no fresh noise, few steps, clipping, cosine amplification, x_0 weighting in
practice 7), alternatives (μ̃/x_0/ε/v targets; β vs β̃; linear vs cosine), implementation
differences (diffusers numbering/variance/clip; Ho's code clipping; mean over dimensions), and
where practice is heading (§11, ending).

## Claim ledger (numbers on the page)

Every number in prose, captions and labels comes from verbatim programme output (Python 3.12.8,
NumPy 2.4.4, PyTorch 2.6.0+cu124 run on CPU with CUDA hidden, scikit-learn 1.7.2, diffusers 0.35.2),
from the hand computations below, from `verify-models.mjs` running the browser model module, or from
the sources above.

| Claim | Source |
| --- | --- |
| hand trace x_1 = 0.917, x_2 = 0.373, ᾱ_2 = 0.72, merged noise −0.3058/−0.578, variance 0.28 | `forward_process.py` output |
| shrink values 0.759, 0.820, 0.679 in HandStepsFigure | √0.9·0.8 = 0.7589; √0.8·0.9171 = 0.8203; √0.72·0.8 = 0.6788 |
| simulated vs shortcut table; share below 0 at t = 1000 | `forward_process.py` output |
| √ᾱ_100 = 0.947; lab shares 35.1/36.5/43.5/47.1/51.8% | `verify-models.mjs` |
| schedule table, 675/32.6%, 937/6.4%, KL values, β cap | `schedules.py` output |
| schedule lab t = 500 (0.0786, 0.4938), t = 750 (0.0034) | `verify-models.mjs` |
| posterior 0.6776/0.3194, 0.6613, 0.0714, sd 0.267, 0.96 sds; ε-guess 0.6267/0.5438; KL 0.0965; λ_2 = 1.25; weight table | `hand_trace.py` output |
| "sixty times" (0.5997/0.0102 = 58.8) | `hand_trace.py` output |
| ε-form coefficients and identity α_t(1−ᾱ_{t−1}) + β_t = 1 − ᾱ_t | algebra: α_t − ᾱ_t + 1 − α_t |
| 1-D training table, sample shares and W1 | `ddpm_1d.py` output |
| sampler lab final shares 33.9/34.0/0.0%, W1 0.0214/0.0228/0.7226, collapse range 0.762–0.769 | `verify-models.mjs` |
| spiral table (all rows) | `ddpm_2d.py` output |
| bridge differences 1.6e-09, 4.8e-07, 3.4e-04; 0.285/0.296/0.000 outside; 0.0158 → 0.0598 | `diffusers_bridge.py` output |
| score lab gaps 0.071 (t = 100), 0.21 (t = 1), 0.03 (t = 1000); exact at t = 1000 within 0.0011 of −x | `verify-models.mjs` |
| steps table and worst-step table | `steps_experiment.py` output |
| steps lab: T = 2 parts −0.99/0.75, mean −0.12, W1 0.31; T = 1 mean 0.17; T = 1000 0.93 sds, W1 0.0039; reference 0.0115 | `verify-models.mjs` |
| digits table; 98.0%, 81.1%, 46.6%, 29–69, 0.341/0.255/0.199; clipped 42.6%, −2.51/2.79 | `ddpm_digits.py` output |
| √ᾱ_1000 ≈ 0.006 (linear) | √4.04e-5 = 0.00636 |
| §5 check: linear ᾱ_900 ≈ 0.0003 (2.75e-4), x_t = 0.017 x_0 + 0.9999 ε, "under two per cent" | NumPy: cumprod(1 − linspace(1e-4, 0.02, 1000))[899] = 2.752e-4; √ = 0.01659; √(1 − ᾱ) = 0.99986 (closure round 1, corrected) |
| §11: cosine-schedule digits without clipping, pixels −322.51 to 483.51 | `ddpm_digits.py` with its schedule line changed to `cosine_betas(1000)`; output kept as `ddpm-digits-cosine-output.txt` |
| practice 3: cosine β_1 about 160 times the linear one | 0.0033 / 2.02e-5 = 163 |
| steps lab readout 9.67 sds (T = 10), 2.96 (T = 100), step 48 (T = 1000) | `verify-models.mjs`; same −4…4 grid in steps of 0.001 as `steps_experiment.py` |
| cosine first reverse step divides by √0.001 ≈ 0.032, error × ≈ 32 | arithmetic |
| practice 1–6 answers | `scratchpad` computation (practice_numbers.py, not shipped); rechecked by hand |
| practice 8 reference (Langevin 0.492, DDPM 0.103) | author run in scratch (p8.py, not shipped); stated as "one run here" |
| Ho FID/IS/NLL/table 2; Nichol 20%, last quarter; Sohl-Dickstein Feller; Song–Ermon mode weights and λ = σ² | sources 1, 3, 4, 8 above |

Determinism: every programme is seeded; `forward_process.py`, `schedules.py`, `hand_trace.py`,
`steps_experiment.py` and `ddpm_2d.py` were rerun and printed identical output; the JSON hashes are
in the ledger proposal.

## Further-learning resources reviewed

Prince ch. 18 (PDF text and notebook list from the site bundle: notebooks 18.1 Diffusion encoder,
18.2 1D diffusion model, 18.4 families of diffusion models — titles seen, notebooks not run);
Weng's post (page read); Luo 2022 (abstract only — annotated accordingly); Ho et al. paper. No video
was watched or endorsed.
