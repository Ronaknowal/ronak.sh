# Hierarchical & Conditional VAEs: research record

Topic id `hierarchical-conditional-vaes`, Generative Models module, section "Variational
Autoencoders", level advanced, fourth topic of its section (before: `vq-vae-discrete-latent-spaces`,
which is being written at the same time; after it comes the Diffusion Models section). New lesson,
revision 1, full mode. Author record; not an independent review. Sources read 18 December 2026.

## Drafted blueprint (no catalogue blueprint existed)

The catalogue has no blueprint for this topic: `track-definitions.js` lists only its title
"Hierarchical & Conditional VAEs" and its level, and `cross-domain-expansion.js` has no
prerequisite entry for it. **This blueprint was drafted by the lesson author** from the
lesson-authoring skill, the primary sources below and the coordinator's scope, in the field layout
of the `plan(...)` entries of `src/learn/data/curriculum/cross-domain-expansion.js`. It lives only
in this record; no shared curriculum file was edited.

- **Title / level / depth:** Hierarchical & Conditional VAEs; advanced; core.
- **Summary (purpose):** Extend the VAE in the two directions the VAE lesson left open: give the
  networks information we already have (a label) so that we can ask for what we want, and stack
  codes so that the prior is learned rather than fixed, and measure on small models what each
  change buys and where it fails.
- **Prerequisites (exact catalogue titles):** VAE & ELBO; Autoencoders & Denoising Autoencoders;
  Entropy, Cross-Entropy & KL Divergence; Generative Modelling: Density, Likelihood & Sampling.
  Linked, not re-taught. (VQ-VAE & Discrete Latent Spaces precedes it in the catalogue but is not
  needed; it is linked as a planned sibling.)
- **Outcomes:**
  1. Derive the conditional ELBO with the label entering the encoder, the decoder and the prior,
     and turn it into a bound on log p(x) that can be compared with an unconditional VAE.
  2. Compute the KL between two normal distributions and use it when the prior is learned.
  3. Train conditional VAEs, measure what the code holds once the label is given, and audit
     samples asked for by label (fidelity, agreement, holes per label).
  4. Write the two-layer bound for both inference orders — top-down q(z1 | x) q(z2 | z1, x), with a
     closed-form KL per layer, and bottom-up q(z2 | x) q(z1 | z2), whose bottom term
     E[log q(z2 | x) − log p(z2 | z1)] is not a KL between two normals for a given z1 — and explain the
     marginal prior of the bottom code as a learned, non-Gaussian prior.
  5. Compare bottom-up with top-down (ladder) inference: the precision-weighted merge, and NVAE's
     residual posterior and its KL.
  6. Measure per-layer KL and active units, diagnose an unused upper layer, and judge differences
     against a stated noise floor (seeds and paired standard errors).
  7. Explain at the level of ideas how NVAE and VDVAE scale hierarchies (depth, top-down path,
     KL balancing, residual normals, spectral regularisation, gradient skipping), and the limits
     argued by Zhao, Song and Ermon (2017).
- **Sequence:** (1) what the VAE lesson left open: no control over the digit, holes in the
  aggregate posterior; (2) the conditional model, its bound, the bound on log p(x), the two-Gaussian
  KL; (3) train VAE and two CVAEs on the digits from three seeds; (4) what the code holds now:
  code planes, the same code decoded as every digit, a lab; (5) asking for a digit: conditional
  audit, the train/test mismatch of Sohn et al., importance-sampled log p(x) and Bayes' rule;
  (6) stacking codes: the two-layer generative model and bound, numbering stated; (7) inference in
  two directions: bottom-up versus top-down, precision weighting (lab), residual normals;
  (8) train both on the digits, with and without warm-up, three seeds; a lab on what the top code
  chooses; (9) scaling up: LVAE, IAF bidirectional inference, NVAE, VDVAE, and the Zhao et al.
  caveat; (10) deeper: semi-supervised M2, conditioning on more than labels, where the module goes.
- **Visual question and lab:** "What does one code mean once the label is given?" Lab: choose a
  digit and a CVAE, move a probe over the code plane; see the label's prior, the encoded training
  codes of that digit, the decoded image and the same code decoded as all ten digits. Further labs:
  the precision-weighted merge of a bottom-up estimate with a top-down prior (KL with and without
  the merge); the two-layer digits model, where a top-code probe sets p(z2 | z1) over the bottom
  code plane and decoded samples follow.
- **Practice:** hand computations with changed numbers (two-Gaussian KL; a precision merge;
  NVAE's residual KL), bound bookkeeping for a conditional model, diagnosis of a hierarchical
  training log, a design for a conditional model of other data, and a programming extension
  (conditioning on half an image, as in Sohn et al.'s quadrant experiment). Success: every number
  reproduced; diagnoses name the measurement that separates the explanations.
- **Misconceptions:** a CVAE's conditional bound can be compared directly with a VAE's ELBO; the
  label "goes in the decoder" only; a learned prior removes holes; adding layers always helps;
  the top layer of a hierarchy holds the high-level content by construction; a warm-up or a
  method "wins" when the difference is smaller than the spread between seeds; the numbering of
  z1 and z2 is the same in every paper.
- **Sources:** Sohn, Lee and Yan (2015); Kingma, Rezende, Mohamed and Welling (2014, M2);
  Sønderby et al. (2016, LVAE); Kingma et al. (2016, IAF, bidirectional inference, free bits);
  Vahdat and Kautz (2020, NVAE); Child (2021, VDVAE); Zhao, Song and Ermon (2017); Burda, Grosse
  and Salakhutdinov (2015); Tomczak and Welling (2018, VampPrior); a current treatment:
  Kingma and Welling (2019) monograph.
- **Review focus:** state the numbering of z1/z2 and of x/y once and keep it; report the bound on
  log p(x) separately from the conditional bound; never claim a difference smaller than the
  seed spread or the paired standard error; keep the small-model results separate from the
  published large-scale claims.

## Hurdle map with visual decisions (added after closure round 1)

| Hurdle for the learner | Why it is hard | Representation chosen |
| --- | --- | --- |
| Where a label can enter a VAE | three entry points look alike in equations | GraphsFigure: VAE and CVAE graphical models side by side, generative solid, inference dashed |
| Comparing a conditional bound with an ELBO | the two bound different quantities | equation chain log p(x) ≥ log p(y) + conditional ELBO; FlowCheck with numbers; practice 3 |
| KL when the prior is learned | the VAE lesson only had KL to N(0, 1) | KlTwoFigure: one q against a fixed and a learned prior, KL in the key |
| Whether a difference is real | single runs look decisive | SeedsFigure: three seeds per model as separate marks; printed paired standard errors |
| What the code holds once the label is given | abstract | CodePlanesFigure (VAE clouds vs one shared cloud), StyleGridFigure (one code, ten labels), CvaeLab |
| Asking for a digit and auditing it | fidelity, agreement and holes get mixed | ConditionalSamplesFigure (samples per label with off-data frames) and the audit output |
| The marginal prior of a two-layer model | an integral over the top code | HierarchyFigure: chosen top code → ellipses of p(z2 \| z1) over a sample of p(z2) → decoded images |
| Bottom-up vs top-down inference | two factorisations of one model | InferenceGraphsFigure (two computation graphs, shared prior network dotted) and both bound splits |
| The precision-weighted merge | formula hides the trade-off | MergeLab: estimate, prior and merge as densities with live weight and KL |
| Which layer carries information | per-layer KL is a table of numbers | LayerKlFigure (stacked per-layer KL per run) and HierarchyLab (top code moves p(z2 \| z1)) |

## What the canonical treatments cover that this plan leaves out

Kingma & Welling (2019, ch. 4) and the papers above also treat: inverse autoregressive flows inside
each layer of the posterior (IAF; NVAE's optional flows); auxiliary latent variables and BIVA's
bidirectional hierarchy; VampPrior and other learned mixture priors in detail; conditioning by
FiLM-style modulation and on sequences (conditional VAEs for text and speech); KL balancing schedules
and free-bits variants in detail; multi-scale convolutional hierarchies with spatial latents (NVAE,
VDVAE architectures in detail); temperature-scaled sampling of hierarchical priors; the GSNN/hybrid
objective trained and measured. They are named or linked where relevant and left to the cited
sources, because the CPU-sized digits models cannot show them and the lesson is already long.

## Departures and decisions

- **Continuity.** Section 1 opens on the VAE lesson's numbers (β = 1 test ELBO 9.09, prior-sample
  digit counts 58–143, holes 13.6%, aggregate-posterior KL 0.504) and every model here uses that
  lesson's split, network sizes and loop. `cvae_digits.py` seed 0 of the plain VAE reproduces that
  lesson's model exactly (9.09, 14.50, 5.41, pixel error 0.0358) — checked once with one CPU thread,
  which all runs then used (four threads were several times slower on the shared machine).
- **Noise floor made explicit.** Every model kind is trained from three seeds; the programs print
  the seed range and the standard error of the per-image difference between kinds. The prose claims
  a difference only when it holds in sign across seeds and exceeds both. This turned two candidate
  "wins" into null results stated as such: learned versus fixed conditional prior (+1.12, −0.82,
  −0.28) and warm-up / top-down variants (section 8).
- **Hierarchy at CPU scale.** Two codes of two numbers each, Markov decoder p(x | z2). This makes
  both layers drawable and the marginal prior p(z2) visible. It cannot show the published depth
  gains; section 9 reports those separately from the paper text, and the lesson says so.
- **Numbering.** z1 = top (NVAE/VDVAE order); the lesson states that LVAE, Burda et al. and Zhao
  et al. number the other way. x = image, y = label (Kingma et al. 2014), and the lesson states
  that Sohn et al. use x for the condition and y for the output.
- **No catalogue prerequisite entry** was added (shared file); the drafted prerequisites live here.
- **VQ-VAE** is linked as planned without an anchor, as briefed (it was being written in parallel).
- **Practice 7 reference numbers** come from an author run kept out of `public/` (it computes the
  answer): `practice-runs/practice_half_digit.py` and its `.stdout.txt`.

## Coverage map (outcome → section)

1 → §2 (equations, bound on log p(x)); 2 → §2 (KlTwoFigure, `two_gaussians.py` part 1), §7;
3 → §3–5 (`cvae_digits.py`, `cvae_audit.py`, CodePlanesFigure, StyleGridFigure, CvaeLab,
ConditionalSamplesFigure); 4 → §6 (HierarchyFigure, two-layer bound); 5 → §7 (InferenceGraphsFigure,
MergeLab, residual KL, `hvae_numpy.py`); 6 → §8 (`hvae_digits.py`, results table, LayerKlFigure,
HierarchyLab, FlowCheck on wins); 7 → §9. Misconceptions: bound comparison (§2 FlowCheck, practice 3),
label entry points (§2 figure), learned prior removes holes (§5), more layers always help (§8–9),
top layer holds content by construction (§8, Zhao §9), wins under the noise floor (§3 and §8
FlowChecks), numbering (§6).

## Sources read (18 December 2026; PDFs read as text with pdftotext)

| Source | URL | What it is used for |
| --- | --- | --- |
| Sohn, Lee, Yan (2015), NeurIPS | https://papers.nips.cc/paper_files/paper/2015/hash/8d55a249e6baa5c06772297520da2051-Abstract.html | eq. 4 conditional bound with prior network p(z\|x); §4.1 eq. 7 importance-sampled CLL; §4.2 recognition vs prior mismatch, "more weights on the negative KL … ineffective", GSNN eq. 8, hybrid eq. 9 with α; §4.3.2 block omission noise; §5.1 / Table 1 quadrants, 100 IS samples, per-pixel gap 0.061 / 0.045 / 0.027 |
| Kingma, Rezende, Mohamed, Welling (2014) | https://arxiv.org/abs/1406.5298 | M2 eq. 2 (p(y) categorical, z ~ N(0, I), "marginally independent"); eq. 6 bound on log p(x, y); eq. 7 unlabelled bound with q(y\|x) and entropy; eq. 9 classification term; Table 1: 100 labels, M1+M2 3.33% vs AtlasRBF 8.10%; §4.2 style/class analogies |
| Sønderby et al. (2016), LVAE | https://arxiv.org/abs/1602.02282 | eqs. 1–3 (z_L top), 7–9 bottom-up, 13–19 ladder with precision weighting, eq. 20 warm-up; abstract: BN and warm-up crucial; §3.2 "VAEs use the lower layers the most…", "above the second layer are completely collapsed"; Table 1 values −85.10, −85.33, −82.90, −81.90, −82.12, −81.84, −81.74 |
| Kingma et al. (2016), IAF | https://arxiv.org/abs/1606.04934 | ResNet VAE with bidirectional inference (Fig. 3, App. C.1), free bits (App. C.8) |
| Vahdat & Kautz (2020), NVAE | https://arxiv.org/abs/2007.03898 | eq. 1 hierarchical bound, z1 top; eq. 2 residual normal KL; §3.2 spectral regularisation; Table 1 2.91 bpd CIFAR-10; §4.1 36 groups for CelebA HQ / FFHQ; App. A KL balancing during warm-up, "only one group is turned off" of 30 on CIFAR-10; related work on VQ-VAE-2 (PixelCNN prior, not a bound) |
| Child (2021), VDVAE | https://arxiv.org/abs/2011.10650 | z0 top, top-down eqs. 2–3; propositions 1–2; Table 1 depth 3→48 at 41M: 4.30→3.95; §5.1 45 layers 2.87 bpd (4 seeds), 78/75 layers 3.80/3.52; §4.1 nearest-neighbour upsampling, no free bits / warm-up, no posterior collapse; §4.2 gradient skipping < 0.01% of updates; abstract "thousands of times faster" |
| Zhao, Song, Ermon (2017) | https://arxiv.org/abs/1702.08396 | proposition 1 (bottom-layer Gibbs chain); Fig. 3 (three-layer VAE on MNIST/SVHN does not learn a meaningful hierarchy); z1 bottom |
| Tomczak & Welling (2018), VampPrior | https://arxiv.org/abs/1705.07120 | aggregated posterior is the optimal prior; inactive units worse in deeper VAEs (§4) |
| Kingma & Welling (2019) monograph | https://arxiv.org/abs/1906.02691 | §4.1 top-down inference, eqs. 4.6–4.7 (posterior ∝ prior × likelihood, parameter sharing) |
| Luo (2022) | https://arxiv.org/abs/2208.11970 | abstract: variational diffusion models as a Markovian hierarchical VAE |
| Burda, Grosse, Salakhutdinov (2015) | https://arxiv.org/abs/1509.00519 | two-layer models, activity statistic 0.01 (read for the VAE lesson) |
| PyTorch distributions | https://docs.pytorch.org/docs/stable/distributions.html | Normal, rsample, kl_divergence (run, not quoted) |

## Claim ledger (lesson claim → evidence)

| Claim in the lesson | Evidence |
| --- | --- |
| VAE seed 0 = VAE lesson model, 9.09 / 14.50 / 5.41 | `cvae_digits.py.stdout.txt`; `public/learn-code/vae/vae_digits.py.stdout.txt` |
| VAE seeds 9.09 / 10.20 / 11.92, range 2.83; CVAE means 21.98 / 21.98; diffs +12.32 / +12.44 / +9.96 (se 0.97–1.15); learned − fixed +1.12 / −0.82 / −0.28 (se 0.49 / 0.30 / 0.34) | `cvae_digits.py.stdout.txt` |
| digit read off code 0.708–0.786 (VAE), 0.074–0.232 (CVAE); KL 5.41 → 3.71; pixel error 0.0358 → 0.0239 | same |
| classifier 0.978; VAE samples 63 twos … 155 fives; agree 0.997 / 0.991; off 0.106 / 0.141 (VAE 0.100); yardsticks 0.1447 / 0.1375 / 0.1657; holes 0.191 / 0.192, per-digit values; IWAE 13.57 / 23.56 / 25.05; Bayes 0.974 / 0.978 | `cvae_audit.py.stdout.txt` |
| KL 1.469 / 0.271; merge 2.778 + 11.111, weight 0.8, N(−0.16, 0.268²), KL 1.685 vs 2.318; residual 0.168 / 2.043 | `two_gaussians.py.stdout.txt` |
| NumPy = PyTorch to 4.8e-14; gradient −6.268763; merge numbers of the first image | `hvae_numpy.py.stdout.txt` |
| 8 of 12 runs one top number active; BU seed 2 2.68 / 0.70, seed 0 0.58 / 4.66; TD top KL 2.15–3.02; ELBO ranges 6.39 / 1.35; L1000 ranges 7.25 / 0.48; digit from top 0.41–0.72; per-seed ELBO and L1000 diffs; off 8–15% (hole counts for the two-layer models removed after closure round 1: the Monte Carlo density estimate was unreliable) | `hvae_digits.py.stdout.txt` |
| TD seed-0 prior spreads within radius 2: 0.034–0.27 and 1.03–3.75 | `checks/prior_spread_grid.py` and its `.stdout.txt` (reads the saved weights) |
| Practice 7: 7.05 / 13.45 / 15.38, s 0.174 / 0.124 | `practice-runs/practice_half_digit.stdout.txt` |
| Practice 1–4 numbers | recomputed by hand-script; see review.md checks |
