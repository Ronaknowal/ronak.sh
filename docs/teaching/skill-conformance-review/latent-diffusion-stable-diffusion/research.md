# Latent Diffusion & Stable Diffusion: research record

Topic id `latent-diffusion-stable-diffusion`, Generative Models module, section "Diffusion Models",
level advanced, fourth topic of its section (after `denoising-diffusion-probabilistic-models-ddpm`,
`diffusion-forward-reverse-processes-ddim-sampling` and `score-based-models-sdes`; next
`classifier-free-guidance-cfg`). New lesson, revision 1, full mode. Author record; not an
independent review. Sources read 18 and 22 December 2026.

## Blueprint (drafted here; no catalogue blueprint exists)

I drafted this blueprint: the catalogue (`track-definitions.js`) lists only the title and level,
and no shared curriculum file was edited. It uses the plan fields of
`src/learn/data/curriculum/cross-domain-expansion.js`
(`plan(title, level, summary, prerequisites, outcomes, sequence, visual, practice, misconceptions,
sources, depth, reviewFocus)`). A coordinator may copy it into the catalogue.

- **Summary.** Run diffusion in the latent space of a pretrained, lightly KL-regularised
  autoencoder instead of on pixels: separate perceptual compression (stage one) from generative
  modelling (stage two), rescale the latents to unit size, condition the noise predictor on text
  through cross-attention, and read Stable Diffusion as this recipe at scale, including its
  reconstruction ceiling and what changed in later versions.
- **Prerequisites** (exact catalogue titles):
  - "VAE & ELBO" (the KL-regularised Gaussian encoder, the reconstruction/KL trade-off and β, §8);
  - "Denoising Diffusion Probabilistic Models (DDPM)" (forward shortcut §2, L_simple §6, digits §10);
  - "Diffusion Forward/Reverse Processes & DDIM Sampling" (the deterministic sampler used for all
    sampling here, §4);
  - "Self-Attention & Multi-Head Attention" (queries, keys, values, one head by hand, §2).
  Linked as helpful: "Score-Based Models & SDEs" (§4 SNR view of schedules), "Autoencoders &
  Denoising Autoencoders" (§1, §8), "Interleaved / Cross-Attention Architectures" (§1). Linked
  without an anchor: "Classifier-Free Guidance (CFG)", "VQ-VAE & Discrete Latent Spaces"
  (published during this work) and "Hierarchical & Conditional VAEs" (its tag is left to the
  coordinator). Linked as planned, no anchors: "DiT (Diffusion Transformers)", "Representation Autoencoders (RAE) for Diffusion Latents", "Evaluation Metrics
  for Generative Models (FID, IS, CLIP Score)".
- **Outcomes.**
  1. Explain why the cost of a diffusion model is set by the grid its network runs on, and count
     the multiply-adds of one call for pixel and latent grids.
  2. Describe the two stages, the downsampling factor f and the channel count c, and train a
     KL-regularised autoencoder whose posterior is nearly deterministic; state what its slight KL
     weight does and does not do.
  3. Measure the reconstruction ceiling: a latent model can be no better than its decoder.
  4. Compute the scale factor from one batch, explain through the SNR why unscaled latents shift
     the schedule, and match it to diffusers' `scaling_factor`.
  5. Train the DDPM loss on latents and compare pixel and latent models at equal compute, with
     a stated noise floor.
  6. Write cross-attention with queries from latent positions and keys/values from prompt tokens;
     compute it by hand and read its weights in a trained model.
  7. Name Stable Diffusion v1's components and shapes, and map the scratch code to diffusers'
     `AutoencoderKL`, `UNet2DConditionModel` and `DDIMScheduler`.
- **Sequence.** Cost of pixel diffusion (grid positions) → two stages (canonical LDM picture,
  L_LDM) → stage one: KL-reg autoencoder, f and c, ceiling → scale factor and SNR → diffusion in
  latent space; what latent noise decodes to → equal-compute experiment (pixels, f = 4, f = 8)
  → cross-attention conditioning (equation, numbers, trained weights; prompt dropout as the hook
  for CFG) → Stable Diffusion at scale (shapes, sizes, training data, sampling defaults) and the
  diffusers bridge → deeper: autoencoder losses (perceptual, adversarial), SDXL, SD3, where
  practice is heading.
- **Visual.** Type: "pixel-versus-latent compute explorer". Question: "At equal training compute,
  does diffusion in a compressed latent space produce better samples than diffusion on pixels, and
  what limits it?" Interaction: choose a training checkpoint and compare Fréchet distance against
  compute for pixel, f = 4 and f = 8 models, with the real-data floor and each autoencoder's
  ceiling, and look at their samples. Further labs: autoencoder per f (original, latent maps,
  decoded); scale slider moving the SNR curve; forward noise in pixels against noise in the
  latent decoded live; cross-attention weights per prompt, digit and step. Figures: cost per call
  on four grids; the two-stage pipeline with training and sampling paths (the paper's figure 3
  redrawn with a real digit); cross-attention matrix with trained numbers; Stable Diffusion's
  image and latent drawn to scale with its token input.
- **Practice.** Task: scale factor and SNR on a different schedule; multiply-add ratio for a
  larger image; cross-attention by hand; Stable Diffusion-style shapes for another resolution and
  channel count; diagnose a missing or doubled scaling; rerun stage one with a larger KL weight
  and report the ceiling and scale. Success: the learner predicts and then reproduces the numbers,
  and explains each in terms of the two stages.
- **Misconceptions.** "The autoencoder is a VAE sampled from its prior" (it is used only as an
  encoder/decoder; its posterior is nearly a point); "scaling_factor is the latents' standard
  deviation" (it is its reciprocal); "a latent model can beat its decoder"; "cross-attention
  mixes positions with each other" (each position reads the prompt independently); "Stable
  Diffusion's text encoder is trained with it" (v1 keeps CLIP frozen; the LDM paper trained its
  own jointly); "a lower number from one run proves a win" (compare against the noise floor).
- **Sources.** https://arxiv.org/abs/2112.10752 ; https://github.com/CompVis/stable-diffusion ;
  https://huggingface.co/CompVis/stable-diffusion-v1-4 ;
  https://huggingface.co/docs/diffusers/api/models/autoencoderkl ;
  https://huggingface.co/stable-diffusion-v1-5/stable-diffusion-v1-5 (unet, vae, text_encoder
  config.json) ; https://arxiv.org/abs/2307.01952 ; https://arxiv.org/abs/2403.03206 ;
  https://arxiv.org/abs/2012.09841 ; https://arxiv.org/abs/1706.08500.
- **Depth.** Advanced: full mechanism and equal-compute experiment on CPU-sized data; Stable
  Diffusion described from its paper, model card and configurations, not run.
- **Review focus.** Equal-compute accounting (what is counted, what is not), claims that stay
  inside the measured noise floor, the scale-factor direction, cross-attention shapes, and that
  every Stable Diffusion number is traceable to a page read.

## Scope source and departures

No catalogue blueprint existed; the one above is mine. Departures from a fuller treatment, and why:

- VQ-regularised first stages are named and routed to the planned VQ-VAE lesson, not built.
- Classifier-free guidance is set up (10% prompt dropout in `cross_attention.py`) and routed to
  `classifier-free-guidance-cfg` (in review; linked without an anchor), not taught here.
- The autoencoders use squared error only; the paper's perceptual and patch-adversarial losses are
  described (section 3.1 of the paper) and linked to the GAN lesson, not implemented, to keep the
  programmes CPU-sized and the comparison interpretable.
- Stable Diffusion is described from the paper, the model card, the CompVis repository and the
  published v1-5 configuration files. No weights exist on this machine and none were downloaded;
  the pipeline code block is labelled "not run". The diffusers bridge builds small models from
  configurations with random weights (no download) and checks the scheduler against the scratch
  sampler on the lesson's own trained network.
- Sampling everywhere uses 100 deterministic DDIM steps (the DDIM lesson's sampler) to keep the
  equal-compute experiment affordable on a shared CPU; the DDPM ancestral sampler is not rerun.
- Reused from earlier lessons: the digits split (VAE lesson, `load_digit_splits`, reproduced in
  `ldm_core.py`), `ddpm_core.py` (DDPM lesson, byte-identical copy). No saved model from the
  earlier lessons fits a convolutional latent experiment, so none is reused; this is said in the
  README rather than in the lesson.

## Canonical treatments and coverage check

Read for this lesson (18 and 22 December 2026):

1. Rombach et al. 2022 (arXiv 2112.10752 v2, read through ar5iv): introduction ("Departure to
   latent space", figure 2 caption), 3.1, 3.2 (eq. 2), 3.3 (eq. 3), 4.1 (f in 1..32, FID gap 38
   after 2M steps, LDM-4/8 best, throughput), 4.3.1 (1.45B, LAION-400M, BERT tokenizer,
   transformer τ), 4.3.2 and D.1 (SNR from the latent scale; VQ latents have variance close to 1),
   5 (limitations: sequential sampling slower than GANs; reconstruction bottleneck), G (1/σ̂ from
   the first batch; KL weight about 1e-6), table 8 (KL f8 c4: R-FID 0.90, PSNR 24.19 ± 4.19).
2. Stable Diffusion v1-4 model card (HF CompVis): CLIP ViT-L/14 frozen; f = 8, 4 channels; 225k
   steps at 512 from v1-2; 10% text dropout; 32 × 8 A100, AdamW, batch 2048; limitations
   (legible text, compositionality, faces, English); OpenRAIL-M licence.
3. CompVis/stable-diffusion README: 860M U-Net, 123M text encoder; 256 then 512 pretraining;
   v1-1 237k steps at 256 on laion2B-en + 194k at 512 on laion-high-resolution; v1-2 515k at 512
   on laion-aesthetics v2 5+; v1-3 and v1-4 with 10% dropout; txt2img PLMS 50 steps, scale 7.5;
   at least 10 GB VRAM.
4. stable-diffusion-v1-5 `vae/config.json` (blocks 128/256/512/512, latent_channels 4, no
   scaling_factor key), `unet/config.json` (320/640/1280/1280, 3 CrossAttnDown + 1 Down,
   cross_attention_dim 768, sample_size 64), `text_encoder/config.json` (CLIP text, 12 layers,
   hidden 768, 77 positions, vocabulary 49,408).
5. diffusers AutoencoderKL documentation (v0.43 page) and installed diffusers 0.35.2 source:
   `scaling_factor=0.18215` default, documented as "the component-wise standard deviation" yet
   applied as `z * scaling_factor`; `shift_factor`, `latents_mean`, `latents_std` exist;
   `StableDiffusionPipeline` decodes `latents / scaling_factor`; `num_inference_steps=50`,
   `guidance_scale=7.5` defaults; `vae_scale_factor = 2 ** (len(block_out_channels) - 1)`.
6. Podell et al. 2023 (SDXL, abstract): U-Net about three times larger, more attention blocks and
   larger cross-attention context from a second text encoder, a refinement model.
7. Esser et al. 2024 (SD3, abstract): rectified flow; transformer with separate weights for image
   and text, bidirectional flow of information. (The abstract does not say "MM-DiT" or give the
   latent channel count; the lesson does not state either.)
8. Esser, Rombach, Ommer 2021 (VQGAN, abstract): two-stage, learned vocabulary of image parts.
9. Heusel et al. 2017 (abstract): introduces the Fréchet Inception Distance.

Coverage against the canonical treatment: cost/perceptual-vs-semantic motivation (§1), two
stages and L_LDM (§2), KL-reg vs VQ-reg, slight KL weight, adversarial/perceptual losses, f and c
(§3), rescaling and SNR (§4), latent DDPM and what latent noise decodes to (§5), f sweep at equal
compute with ceiling and floor (§6), cross-attention and joint vs frozen text encoders, prompt
dropout (§7), SD v1 at scale and diffusers mapping (§8), reconstruction bottleneck, SDXL, SD3,
other conditionings (concatenation), routed topics (§9). Not covered: inpainting, super-resolution
and layout-to-image experiments of the paper (named in §9 only through "other conditions");
convolutional sampling beyond 256² (paper 4.3.2), mentioned only via the SNR finding.

## Claim ledger (numbers on the page)

Every number below was copied from a program's printed output (`public/learn-code/latent-diffusion/*.py.stdout.txt`,
the same text as the Output blocks), from a saved JSON file the labs read, or from a source listed
above, and was rechecked against that origin on 22 December 2026.

| Claim on the page | Origin |
| --- | --- |
| 3.58 M, 0.91 M, 0.24 M, 0.06 M multiply-adds per call; 15.2× (f = 4) and 55.5× (f = 8) per step; 9(64c + 6144) per position | `ldm_core.multiply_adds` (3,580,416; 907,776; 235,008; 64,512), `latent_vs_pixel.py` output; JS `multiplyAdds` checked equal by `check-decode.mjs` |
| 512 × 512 × 3 = 786,432; 64 × 64 × 4 = 16,384; 48× numbers, 64× positions (262,144 vs 4,096) | arithmetic on the model card's f = 8, 4 channels |
| Floor 0.44 (0.38, 0.40, 0.54); ceilings 0.45 / 0.49 / 0.52; RMSE 0.0434 / 0.0678 / 0.1077; classifier 0.967 / 0.967 / 0.959 vs 0.978; latent sd 2.671 / 4.684 / 6.034; posterior sd 0.0135 / 0.0115 / 0.0084; KL 242.3 / 250.9 / 186.8; κ 0.3781 / 0.2159 / 0.1672 (whole set 0.3744 / 0.2135 / 0.1657); f = 4 channel sds 7.05, 3.04, 3.76, 2.96 | `autoencoders.py` output (run twice with identical output) |
| VAE lesson's β = 1 KL 5.41 nats; ratio 35–46× | `public/learn-code/vae/vae_digits.py.stdout.txt` (test KL 5.41); 186.8/5.41 = 34.5, 250.9/5.41 = 46.4 |
| SNR crossing 556 / 262 / 60 steps, band 393 / 393 / 164, signal left 0.0298 / 0.0064 / 0.0013 | `scale_factor.py` part 1; lab values for s = 4.684 (556, 393, band 337–729, SNR > 10 for steps 1–336), s = 1 (260, 392), s ≈ 0.2 (59, 163, band 16–178 at the slider's 0.1995; 17–179 at exactly 0.2) from `latent-diffusion-models.js`, run with node |
| Scale experiment: raw 0.86 (0.81, 0.87, 0.89), unit 0.87 (0.90, 0.88, 0.82), fifth 1.29 (1.37, 1.25, 1.25); sure 0.467 / 0.465 / 0.262 | `scale_factor.py` part 2 |
| SUPERSEDED on 22 December 2026 by the update at the end of this file. Equal compute: pixels 51.25 / 30.02 / 4.02 / 2.12 at 0.687 / 1.375 / 2.750 / 5.500 T; f = 4 … 1.28 (0.361 T), 0.75 (0.722 T, 0.72–0.82), 0.78 (1.444 T, 0.70–0.90); f = 8 … 11.15 (4,000 steps), 1.04 (0.396 T, 0.94–1.16); seeds: pixels 1,000 steps 30.02 / 24.67, f = 4 16,000 steps 0.78 / 0.76; wall clock 106.6 / 45.3 / 29.9 ms | `latent_vs_pixel.py` output; the wall-clock figures are labelled as varying |
| Cross-attention hand example: scores 0.141, 1.061; weights 0.285 / 0.715; output (1.430, 0.285); position 2: 0.071, 0.283, weights 0.447 / 0.553, output (1.106, 0.447) | computed with NumPy (scratch), recorded here |
| SUPERSEDED on 22 December 2026 by the update at the end of this file. Conditional model: agreement 0.957 / 0.965 / 0.940 / 0.940 / 0.958 by prompt form, lowest 0.85; empty prompt FD 1.62, counts 32–79; attention 0.73–0.86 "seven", 0.11–0.22 "the", 0.03–0.06 "digit"; cosine −0.39 to 0.32 | `cross_attention.py` output |
| Lab prose: name weight 0.71 (lab default), 0.88–0.99 at steps 100 and 10, 0.05–0.11 at step 1000 | computed from `conditional.json` (per-block averages over the ten digits, templates with more than one word) |
| Noise lab prose: test digit 1 read as a 1 up to step 400; test digit 3 (a 9) read as another digit at step 100 | `noise-states.mjs` (the lab's own decode in node) + the section-3 logistic classifier, run in scratch |
| Bridge: 4 attn2 layers, 792,964 parameters, scheduler steps 999 … 9, largest difference 5.6e-06 | `diffusers_bridge.py` output |
| SD v1: f = 8, 4 channels, 860M U-Net, 123M CLIP ViT-L/14 text encoder (frozen), 77 tokens × 768, VAE blocks 128/256/512/512, U-Net 320/640/1280/1280 with three cross-attention down blocks, cross_attention_dim 768; 237k at 256 on laion2B-en, 194k at 512 on laion-high-resolution, 515k on laion-aesthetics v2 5+, 10% dropout from v1-3; v1-4 32 × 8 A100, batch 2,048; PLMS 50 steps, scale 7.5; diffusers defaults 50 / 7.5; scaling_factor 0.18215, 1/0.18215 = 5.49 | sources 2–5 |
| Paper: KL weight about 1e-6; 1/σ̂ from the first batch; KL f8 c4 PSNR 24.19; f from 1 to 32; FID gap 38 after 2M steps; LDM-4/8 best | source 1 |

## Practice answers (recomputed)

1. Cosine schedule values from `ddpm_core.cosine_betas`' formula (s = 0.008), computed with NumPy:
   ᾱ = 0.8470, 0.4938, 0.1443; SNR 0.976 and 6.10 at 500; raw SNR 34.6, 6.10, 1.05; crossing 756
   (raw) and 497 (unit).
2. 1024 × 9 × 6208 + 4608 = 57,217,536; 64 × 9 × 6400 + 4608 = 3,691,008; ratio 15.50.
3. Scores 2.121, 0.707, 0; masked weights 0.8044 / 0.1956, output (2.4133, 0.3911); unmasked
   0.7337 / 0.1784 / 0.0879, output (2.289, 0.4447). NumPy.
4. 128 × 96 × 16 = 196,608; 2,359,296 / 196,608 = 12; positions 12,288 vs 786,432.
5. 0.18215² = 0.0332 (1/30.1).
6. Rerun of `autoencoders.py` with `kl_weight=1e-2` and only `(4, 4)` in a scratch copy:
   RMSE 0.0686, ceiling 0.49, latent sd 1.101, posterior sd 0.0535, KL 49.1, κ 0.9074 (whole set
   0.9081), channel sds 1.22, 1.05, 1.06, 1.06. The full-list f = 4 row of the lesson's run was
   reproduced byte for byte by a second run, so per-row seeding holds.
7. Encoder 207,872 + decoder 760,320 = 968,192; × 3 × 128 × 4000 = 1.487 × 10¹²; 1.444 + 1.487 =
   2.93 T; 100 × 235,008 + 760,320 = 24,261,120; 100 × 3,580,416 = 358,041,600; ratio 14.76.

Leak check (`scratchpad/ldm/leak.py`): every answer above was searched in the rendered body
(outside practice, with drawing labels and aria text), the topic source before practice, every
programme, output and README, and every value the labs can print (all saved JSON values at 2–4
decimals and every ScaleLab slider state). No answer appears in the body, source, programmes or
outputs. Matches in "labs" are two-to-three-decimal coincidences among the hidden pixel values and
attention cells of the saved JSON; no lab state reproduces a practice setup (the scale lab uses
the linear schedule only; no lab takes a query, keys, an image size or a KL weight as input).

## Further-learning resources reviewed

- The LDM paper itself (sections named on the page), read through ar5iv on 18 December 2026.
- The Stable Diffusion v1-4 model card, read 18 December 2026.
- The diffusers AutoencoderKL page, read 18 December 2026.

## Claim ledger update after closure round 1 (22 December 2026)

`scale_factor.py`, `latent_vs_pixel.py` and `cross_attention.py` now seed their networks' initial
weights, and `ldm_core.train_denoiser` corrects its weight average for its start (zero start,
division by 1 − 0.999^k). All three were rerun; short versions were run twice with identical output
(only `latent_vs_pixel.py`'s wall-clock lines differ). Every number of sections 4, 6 and 7, practice
7(c), the bridge sentence and the labs now comes from these outputs (`*.py.stdout.txt`):

- Scale: raw 0.95 (0.91, 0.98 range), unit 0.88 (0.82–0.92), fifth 1.33 (≥ 1.31); sure 0.475 /
  0.466 / 0.254.
- Equal compute: pixels 6.16 / 3.76 / 2.56 / 2.00 at 0.687 / 1.375 / 2.750 / 5.500 T; f = 4 18.56,
  7.17, 2.55, 1.08, 0.82, 0.80 at 0.045 … 1.444 T; f = 8 69.47, 52.91, 29.03, 7.92, 2.15, 1.12;
  second seed pixels 3.65 (1,000), 2.84 (2,000); f = 4 1.05, 0.80, 0.79; f = 8 8.00, 2.35, 1.21;
  held-out sure 0.722; real-vs-real Fréchet at 100/200/400/540/800 images: 2.10–3.02, 1.02–1.66,
  0.49–0.85, 0.48–0.50, 0.26–0.32; wall clock 64.0 / 30.1 / 18.7 ms. 3.76 / 0.80 = 4.7.
- Conditional: 93.0–95.3% by form, lowest 0.85 ("a nine", "a handwritten eight", "a handwritten
  nine"); empty prompt 1.46, counts 33–71; "the digit seven" block 1 step 500: seven 0.47–0.81, the
  0.11–0.29, digit 0.08–0.25; cosine −0.51 to 0.39. Lab readout ranges over the 40 multi-word
  prompts: step 1000 0.04–0.14, 500 0.43–0.70, 100 0.86–0.98, 10 0.78–0.94; default 0.66; the
  block-3 row with "a" 0.45 / "four" 0.38 (computed from `conditional.json`).
- Bridge: largest difference 4.5e-06 (page: within 5 × 10⁻⁶).
- 0.999^500 = 0.606 (page: 61%). SDXL refiner: ar5iv section 2.5, read 22 December 2026.
