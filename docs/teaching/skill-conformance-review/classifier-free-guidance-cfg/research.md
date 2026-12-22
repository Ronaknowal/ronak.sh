# Classifier-Free Guidance (CFG): research record

Topic id `classifier-free-guidance-cfg`, Generative Models module, section "Diffusion Models", level
advanced, fifth topic of its section in reader order (previous: `latent-diffusion-stable-diffusion`,
planned and not yet written; next: `rectified-flow-flow-matching`, planned). New lesson, revision 1,
full mode. Author record; not an independent review. Sources read 18 December 2026 unless stated.

## Blueprint (drafted here; no catalogue blueprint exists)

The catalogue (`track-definitions.js`) lists the title with level advanced and no blueprint. I drafted
this blueprint using the plan fields of `src/learn/data/curriculum/cross-domain-expansion.js`
(`plan(title, level, summary, prerequisites, outcomes, sequence, visual, practice, misconceptions,
sources, depth, reviewFocus)`, with `visual = [type, question, interaction]` and
`practice = [task, success]`). The shared curriculum files were not edited; a coordinator may copy
it into the catalogue.

- **Summary.** Condition a diffusion model on a label, derive the conditional score as the
  unconditional score plus a noisy classifier's gradient (Bayes' rule for scores), scale that term
  (classifier guidance), replace the classifier by the difference of conditional and unconditional
  predictions (classifier-free guidance), train one network for both with label dropout, measure the
  fidelity/diversity trade, saturation and its fixes, show that guided samplers do not sample the
  tilted distribution p(x) p(c|x)^s, and map everything to diffusers.
- **Prerequisites (exact catalogue titles).** "Denoising Diffusion Probabilistic Models (DDPM)"
  (§§5, 6, 8, 10; §8, the noise predictor as a scaled score, is essential); "Diffusion Forward/Reverse
  Processes & DDIM Sampling" (§§4, 7, 8: the x̂_0 guess, the deterministic sampler, the diffusers
  scheduler); "Probability Distributions & Bayes' Theorem" (Bayes' rule). Soft links: "Generative
  Modelling: Density, Likelihood & Sampling" (§6, fidelity and coverage), "Linear & Logistic
  Regression" (softmax posterior), "Decoding Strategies (Greedy, Beam, Top-k, Top-p, Temperature)"
  (temperature analogy). "Score-Based Models & SDEs" is a soft prerequisite for §7's
  predictor-corrector remark; it is linked as planned without an anchor, as the brief instructs.
- **Links note (not prerequisites; planned or later topics, linked without anchors).** "Latent
  Diffusion & Stable Diffusion", "Evaluation Metrics for Generative Models (FID, IS, CLIP Score)",
  "Rectified Flow & Flow Matching", "Controllable Generation (ControlNet, IP-Adapter, T2I-Adapter)",
  "Classifier-Free Guidance for LLMs (CFG)".
- **Outcomes.**
  1. Derive ∇log q_t(x|c) = ∇log q_t(x) + ∇log q_t(c|x) and write it for noise predictions.
  2. Write classifier guidance with scale s, its target q_t(x) q_t(c|x)^s per noise level, and why the
     classifier must be noise-aware.
  3. Derive classifier-free guidance from the implicit classifier; convert between s (GLIDE, Imagen,
     diffusers) and w = s − 1 (Ho & Salimans); compute a guided prediction and its x̂_0 by hand.
  4. Train one network for both models with label dropout and sample with two predictions per step,
     from scratch and with diffusers (LabelEmbedding, DDIMScheduler, the pipelines' guidance line).
  5. Measure and explain the fidelity/diversity trade, saturation at large scales, and the effect of
     static/dynamic thresholding and guidance rescale.
  6. Explain why guided samplers do not sample p(x) p(c|x)^s (the guided prediction tilts each
     noisy level, not the clean data), why DDPM and DDIM differ under guidance (in the small-step
     limit DDPM's fresh noise acts as a Langevin-type correction towards each level's sharpened
     distribution, while DDIM only follows the guided flow and keeps the early push; Bradley &
     Nakkiran), and measure in which noise range guidance changes the samples.
- **Sequence.** Labelled 2-D data and the exact classifier (overlap) → conditional model reproduces
  overlap → temperature-like dial wanted; naive attempts fail → Bayes' rule for scores → classifier
  guidance → implicit classifier → CFG rule and conventions → hand example on x̂_0 (extrapolation
  figure) → classifier guidance = CFG with exact predictions; not a gradient with trained networks →
  one network, label dropout, two-pass sampling (batch figure, code) → 2-D sweep (exact and trained)
  → plane lab → papers' FID/IS → digits: trade, saturation, lab, fixes → tilted distribution test,
  DDPM vs DDIM, when the push happens (tilt lab) → diffusers bridge, defaults, negative prompts →
  deeper: paper tables, GLIDE/Imagen, limited interval, autoguidance, LLM guidance, limits.
- **Visual.** Type: "class-conditional sample explorer on exact 2-D data (scatter of samples against
  labelled data and classifier boundaries)". Question: "What does the guidance scale do to the samples
  of one class?" Interaction: guidance scale s from 0 to 6 in steps of 0.5 and the class asked for;
  see 600 samples from the deterministic sampler with exact predictions, their centre, and readouts of
  in-class share, classifier confidence, spread and centre offset. Further views: labelled data with
  classifier boundaries; the x̂_0 extrapolation figure at one point; training and sampling batches;
  tilted-distribution histogram lab (s × sampler); saved guided digits (scale/fix × digit).
- **Practice.** Task: a guided prediction and its x̂_0 by hand; converting w, Imagen's weight and
  diffusers' guidance_scale (including scale ≤ 1 in the pipeline); exact guidance in 1-D with two
  classes; counting network evaluations; a tilted distribution by hand; diagnosing a run trained
  without caption dropout; guidance in a limited interval (deeper); a negative class (deeper).
  Success: numbers reproduced; diagnoses name cause and fix; deeper tasks report a table and connect
  it to the lesson's explanations.
- **Misconceptions.** (a) Guidance needs a classifier — no (§3). (b) s = 1 is "no guidance" in the
  unconditional sense — it is the conditional model; w = 0 is that too (§3, practice 2). (c) Guidance
  samples p(x) p(c|x)^s — not with either sampler (§7, practice 5). (d) More guidance is always better
  — FID worsens, variety falls, saturation (§§5, 6, 9). (e) The unconditional prediction comes for
  free — the network must be trained with dropped labels (§4, practice 6). (f) Thresholding fixes
  strong guidance — it removes out-of-range pixels, not the loss of variety (§6). (g) A guidance_scale
  below 1 interpolates in the Stable Diffusion pipeline — guidance is off at ≤ 1 (§8).
  (h) A negative prompt is just stronger guidance — it removes one alternative (practice 8).
- **Sources.**
  - Ho & Salimans 2022, Classifier-Free Diffusion Guidance: https://arxiv.org/abs/2207.12598
  - Dhariwal & Nichol 2021, Diffusion Models Beat GANs: https://arxiv.org/abs/2105.05233
  - Nichol et al. 2022, GLIDE: https://arxiv.org/abs/2112.10741
  - Saharia et al. 2022, Imagen: https://arxiv.org/abs/2205.11487
  - Lin et al. 2023, Common Diffusion Noise Schedules and Sample Steps are Flawed: https://arxiv.org/abs/2305.08891
  - Bradley & Nakkiran 2024, Classifier-Free Guidance is a Predictor-Corrector: https://arxiv.org/abs/2408.09000
  - Kynkäänniemi et al. 2024, Applying Guidance in a Limited Interval: https://arxiv.org/abs/2404.07724
  - Karras et al. 2024, Guiding a Diffusion Model with a Bad Version of Itself: https://arxiv.org/abs/2406.02507
  - Dieleman 2022, Guidance: a cheat code for diffusion models: https://sander.ai/2022/05/26/guidance.html
  - Weng 2021/2024, What are Diffusion Models?: https://lilianweng.github.io/posts/2021-07-11-diffusion-models/
  - diffusers pipelines (DiT): https://huggingface.co/docs/diffusers/api/pipelines/dit
- **Depth.** core.
- **Review focus.** Conventions (s vs w; Imagen's w = s); the condition "with exact predictions" on
  every identity; the tilted-distribution claim stated only as far as measured and as Bradley &
  Nakkiran prove; the trained network's numbers versus the exact ones; prose numbers against lab
  states and programme outputs; leaks of practice numbers into labs.

## Scope source and departures

Coordinator scope: build on DDPM and DDIM (link their anchors, reuse their code), classifier guidance
via DDPM §8's score view, link score-based SDEs as planned without anchor, latent diffusion only as
planned, class-conditional toy plus labelled 8 × 8 digits on CPU.

Decisions:

- **Notation.** The lesson uses s throughout (s = 0 unconditional, s = 1 conditional), as GLIDE,
  Imagen and diffusers do, and gives Ho & Salimans' w = s − 1 once with the conversion. ∅ is the null
  label. σ, ρ and c_t of the DDIM lesson are not used; c is always the class.
- **Toy data.** Three round blobs (sd 0.55, equal shares, centres on a triangle) so that the noisy
  posterior, both scores, the tilted density and exact guided sampling have closed forms. sd 0.55 was
  chosen over 0.45 (exploration run: conditional in-class share 0.96 at 0.45 versus 0.90 at 0.55) so
  that the overlap the conditional model reproduces is visible. This is also the canonical picture of
  Ho & Salimans' figure 2 (three isotropic Gaussians), which §7 tests.
- **Reuse.** `ddpm_core.py` and `ddim_core.py` are byte-identical copies of the DDPM/DDIM lessons'
  files (cmp checked); `cfg_core.py` imports `time_features`, `report_gap` and `sigma` from them, and
  guided sampling in `guide_2d.py`/`tilt_2d.py`/`cfg_bridge.py` uses `ddim_sample` unchanged. The
  DDPM/DDIM networks are unconditional and cannot be reused for guidance; the digit network is the
  same design (hidden 256, depth 3) with a one-hot label input, trained with the same split, seeds,
  steps and learning rate. Its losses differ from DDPM's because the input differs; the page does not
  claim it is the same network.
- **Hand point.** t = 300 rather than 200 so that the unconditional guess is visibly separate from
  x in the figure (at t = 200 they are 0.06 apart).
- **Fixes.** Dynamic thresholding is implemented per sample with torch.quantile at 0.995 (Imagen's
  p = 99.5, appendix figure A.31 pseudocode via the HTML version). After a fix, ε is read back from
  the fixed x̂_0 so that the DDIM step is consistent; stated on the page. On this small model dynamic
  thresholding gives grey, near-identical images (one or two wild pixels set r); reported as observed.
  Guidance rescale helps little here; reported, with the note that it was designed for zero-terminal-SNR
  models, which were not tested.
- **Tilt lab.** 1,500 starts (not 2,000) so that each state computes in under a second in the browser
  with 1,000 steps; Python uses 4,000 starts. Both show the same pattern.
- **Library route.** No pretrained pipeline can run here (no downloads). The bridge uses the real
  diffusers objects that need no weights: `LabelEmbedding` (dropout), `DDIMScheduler` with the
  guidance line copied from `DiTPipeline.__call__` (local source read with `inspect`), and
  `rescale_noise_cfg`; the pipelines' default scales are read from their signatures.

## Canonical treatments and coverage check

1. **Ho & Salimans (2022), arXiv 2207.12598v1** (PDF fetched, text extracted with PyMuPDF in the
   session scratch folder, read in full; PDF not kept in the repository). §2 (ε ≈ −σ_λ ∇log p(z_λ),
   "there need not exist any scalar potential"), §3.1 (classifier guidance ε̃ = ε − wσ∇log p(c|z),
   approximate samples from p(z|c) p(c|z)^w, figure 2 three Gaussians "numerically solved guidance",
   w + 1 on an unconditional model equals w on a conditional one, D&N best results on conditional
   models), §3.2 (algorithm 1 with p_uncond and ∅; equation 6 ε̃ = (1 + w)ε(z, c) − wε(z); implicit
   classifier p_i(c|z) ∝ p(z|c)/p(z); estimate not a classifier gradient), §4 (w ∈ {0, 0.1, …, 4};
   best FID at w = 0.1 or 0.3; best IS at w ≥ 4; table 1: 64 × 64, p_uncond 0.1/0.2/0.5, e.g. w = 0
   FID 1.8 IS 53.71, w = 0.1 FID 1.55 IS 66.11, w = 4 FID 26.22 IS 260.2 (p_uncond 0.1); p_uncond 0.5
   worse throughout, 0.1 and 0.2 about equal; table 2: 128 × 128, T = 128/256/1024, w = 0.3 FID
   3.04/2.43/2.43, ADM-G 2.97; two evaluations per step, fair comparison at T = 128; figure 3 w = 3
   "saturated colors"), §5 (one-line change; decreases unconditional likelihood; unconditional score
   from Σ_c p(x|c)p(c) needs as many passes as classes; diversity warning). Note: the paper's text says
   "FID monotonically decreasing" with w where table 1 shows FID increasing beyond w = 0.1; the page
   quotes the table, not that sentence.
2. **Dhariwal & Nichol (2021), arXiv 2105.05233** (ar5iv HTML read through a fetch summary, §4):
   mean shift by sΣ∇log p_φ; algorithm 1 (ancestral) and 2 (DDIM: ε̂ = ε_θ − √(1 − ᾱ)∇log p_φ);
   p(y|x)^s sharper for s > 1; classifiers trained on the same noising; table 4 (ImageNet 256 × 256):
   unconditional 26.21 FID / 0.61 precision / 0.63 recall; unconditional scale 10: 12.00 / 0.76 / 0.44;
   conditional 10.94 / 0.69 / 0.63; conditional scale 1: 4.59 / 0.82 / 0.52; scale 10: 9.11 / 0.88 /
   0.32. Naive score scaling / less noise ineffective: stated in Ho & Salimans citing D&N.
3. **Nichol et al. (2022), GLIDE, arXiv 2112.10741** (ar5iv HTML via fetch summary): 20% of text token
   sequences replaced by the empty sequence; ε̂(x|c) = ε(x|∅) + s(ε(x|c) − ε(x|∅)); human evaluators
   prefer CFG over CLIP guidance for photorealism and caption similarity; samples at scale 3.0.
4. **Saharia et al. (2022), Imagen, arXiv 2205.11487** (ar5iv HTML via fetch summary, two passes):
   ε̃ = wε(z, c) + (1 − w)ε(z), w = 1 disables; "depends critically on classifier-free guidance";
   train–test mismatch at high weights; static thresholding; dynamic thresholding (percentile s, clip to
   [−s, s] and divide by s if s > 1; p = 99.5 in figure A.10 caption, pseudocode figure A.31);
   weights 1.35 (64 × 64) and 8.0 (super-resolution) in the table 1 caption.
5. **Lin et al. (2023), arXiv 2305.08891** (ar5iv via fetch summary, §3.4): x_cfg = x_neg + w(x_pos −
   x_neg); σ_pos, σ_cfg; x_rescaled = x_cfg σ_pos/σ_cfg; x_final = φ x_rescaled + (1 − φ) x_cfg;
   w = 7.5, φ = 0.7; over-exposure with zero terminal SNR. Formulas written generically (their model
   predicts v); diffusers applies them to noise predictions (`rescale_noise_cfg`).
6. **Bradley & Nakkiran (2024), arXiv 2408.09000** (abstract page): neither DDPM nor DDIM with CFG
   generates the gamma-powered distribution; CFG as predictor-corrector; SDE limit = DDIM predictor
   for the conditional plus Langevin corrector for the powered distribution.
7. **Kynkäänniemi et al. (2024), arXiv 2404.07724** (abstract page): guidance harmful at high noise,
   largely unnecessary at low noise, beneficial in the middle; ImageNet-512 FID 1.81 → 1.40.
8. **Karras et al. (2024), arXiv 2406.02507** (abstract page): autoguidance with a smaller,
   less-trained model; control of quality without losing variation; record FIDs at 64 × 64 and
   512 × 512.
9. **Dieleman (2022)** (fetch summary): Bayes in score form, classifier and classifier-free guidance,
   temperature analogy, and the later correction that guidance acts on the noised distributions.
10. **Weng (2021, updated 2024-04-13)** (fetch summary): section "Conditioned Generation" with
    w-notation (w + 1)ε(x, t, y) − wε(x, t). Coverage check and further learning.
11. **diffusers 0.35.2** (local source read with `inspect`): `StableDiffusionPipeline.__call__`
    (guidance_scale default 7.5, `do_classifier_free_guidance` = guidance_scale > 1 and no
    time_cond_proj_dim; `noise_pred_uncond + guidance_scale * (noise_pred_text - noise_pred_uncond)`;
    guidance_rescale default 0.0, `rescale_noise_cfg`); `DiTPipeline.__call__` (guidance_scale 4.0;
    class_null = 1000; cond first, null second; guidance when > 1); `LabelEmbedding` (table of
    num_classes + 1 rows when dropout_prob > 0; dropped labels → num_classes). Confirmed by
    `cfg_bridge.py`.

Coverage map:

- Core: conditional model and the overlap; Bayes' rule for scores; classifier guidance (noisy
  classifier, tilt per noise level); implicit classifier; CFG rule, s/w conventions; x̂_0
  extrapolation; exact equivalence and its condition; one network with label dropout; two-pass
  sampling cost; p_uncond choice; trade on toy (exact and trained) and digits; FID/IS trade;
  saturation and train–test mismatch; static/dynamic thresholding; guidance rescale; tilted
  distribution test; DDPM vs DDIM under guidance; noise levels where guidance acts; diffusers
  (LabelEmbedding, DiT guidance line, scheduler, rescale, defaults, guidance > 1, negative prompts).
- Deeper (§9): D&N table 4; H&S table 2 and the compute-fair comparison; GLIDE and Imagen; limited
  interval; autoguidance; LLM guidance; controllable generation; limits and diversity warning.
- Elsewhere (named): SDE/predictor-corrector machinery (score-based lesson); text conditioning in
  latent space (latent-diffusion lesson); FID/IS definitions (evaluation-metrics lesson); guidance
  for LLMs (its own lesson).
- Omitted with reason: CLIP guidance (one sentence via GLIDE; superseded); CFG++ and other recent
  variants of the step (beyond scope); distillation of guidance into one network pass (consistency or
  distillation lessons).

Seven questions per concept are answered: problem (§1 overlap, §2 classifier cost), mechanism on a
worked example (§3 hand point, practice 1, 3), why (§2–3 Bayes; §7 why the tilt is missed), failure
(saturation §6; trained network at large s §5; tilt §7), alternatives (classifier guidance, negative
prompts, limited interval, autoguidance, thresholds, rescale), implementation differences (s vs w,
Imagen's w, diffusers guidance > 1, DiT null index), where practice is heading (§9).

## Claim ledger (numbers on the page)

Programme outputs are verbatim stdout of runs here (Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0+cu124
on the CPU, scikit-learn 1.7.2, diffusers 0.35.2). Lab numbers come from `lab-values.mjs` (this
folder), which runs `src/learn/data/cfg-models.js`.

| Claim | Source |
| --- | --- |
| 10% of the top class's points past a boundary; data in-class 0.900, confidence 0.855, spread 0.779 | `guide_2d.py` output (200,000 data points) |
| hand point: ᾱ_300 = 0.3964, posterior 0.318/0.218/0.464, predictions and guesses, gradient, equality 0.0/1.1e-16 | `guide_point.py` output |
| guided component −2.059 | `guide_point.py` output |
| exact and trained sweeps (92.0%, 0.871, 0.725, 0.506, 0.449, 1.00 → 1.72 → 2.26; trained 0.559 at s = 6) | `guide_2d.py` output |
| plane lab: 91.8% at s = 1; 1.255 at s = 6; s = 0.5 partial | `lab-values.mjs` (top, s = 1: 91.8; s = 6: offset 1.255; s = 0.5: 60.3%, offset 0.422) |
| ImageNet 64 × 64 IS 53.71 → 260.2, FID 1.55 at w = 0.1, 26.22 at w = 4 (p_uncond 0.1) | source 1, table 1 |
| digits table and every digit number in §6 | `cfg_digits.py` output |
| dynamic thresholding images grey and alike; clipped clean and alike; s = 8 speckled | looked at lab states (digit 3) at 1280/16 |
| 99.5th percentile of 64 values lies between the two largest | torch.quantile on 1..64 gives 63.685 |
| tilt table and x̂_0 path table | `tilt_2d.py` output |
| tilt lab at s = 6: samples ≈ 2.3 (2.286), tilt 1.25 (1.248) | `lab-values.mjs` |
| bridge: dropout shares, index 3, 2.4e-6/2.6e-6, rescale 0.0, defaults 7.5/4.0 | `cfg_bridge.py` output |
| D&N table 4 values | source 2 |
| H&S table 2: 2.43 at w = 0.3, T = 256; best at T = 128 3.02 (w = 0.4); ADM-G 2.97; ADM-G used about as many steps as T = 256 | source 1 |
| GLIDE 20%, scale 3, human preference | source 3 |
| Imagen 1.35 weight, p = 99.5 | source 4 |
| φ = 0.7 | source 5 |
| ImageNet-512 1.81 → 1.40 | source 7 |
| practice 1, 3, 5 answers | scratch `practice.py` (not shipped), rechecked by hand |
| practice 4 | arithmetic stated in the solution; the 0.4 cost is a given of the task |
| practice 7 reference (1.000/0.479/1.93; 0.971/0.708/1.27; 1.000/0.466/1.77; 1.000/0.538/1.23; 0.920/0.725/1.00; 21/20/9 visited steps) | scratch `p7.py` run, stated as "one run here" |
| practice 8 reference ((−0.008, 1.002), (0.855, 2.497), (1.718, 3.992), spread 0.725) | scratch `practice.py` run, stated as "one run here"; shift (s − 1)(0.866, 1.5) is exact algebra |

## Further-learning resources reviewed

Dieleman's post (fetch summary), Weng's post (fetch summary of the relevant section), Ho & Salimans
(text read in full), Bradley & Nakkiran (abstract). No video was watched or endorsed.
