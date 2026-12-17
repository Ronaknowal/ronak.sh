# Autoencoders & Denoising Autoencoders: research record

Topic id `autoencoders-denoising-autoencoders`, Generative Models module, section "Variational
Autoencoders", level intermediate, first topic of its section (next: `vae-elbo`). New lesson,
revision 1, full mode. Author record; not an independent review. Sources read 17 December 2026
unless stated.

## Scope source and departures

Blueprint: `generativeGraphBlueprints[generativeTopics.autoencoders.title]` in
`src/learn/data/curriculum/generative-graph-expansion.js`. Prerequisites in the blueprint:
Backpropagation & Automatic Differentiation; Loss Functions. Coordinator instructions added: link
the published PCA lesson for the linear-autoencoder comparison without repeating it; link
`generative-modelling-density-likelihood-sampling` (written in parallel; registered in the manifest
as `./topics/generative-foundations.jsx` by its author during this work) for density, likelihood and
sampling vocabulary; use "code" consistently; keep the focus on why good reconstruction does not
give a sampleable space; tiny local data only, CPU only, no downloads.

Blueprint coverage:

| Blueprint item | Where |
| --- | --- |
| Outcome: train encoder/decoder, read reconstruction loss per example | §1 (definition of ℓ(x)), §2 (hand trace), §3 (NumPy and PyTorch training, per-digit and per-image errors, PerExampleFigure) |
| Outcome: what undercomplete, sparse and denoising objectives force the code to keep | §5 (table, ObjectiveLab, `bottleneck_objectives.py`), §6 (denoiser's conditional mean / arrows) |
| Outcome: sampling a plain AE's code space can decode to nonsense | §7 (CodePlaneLab, BetweenFigure), §8 (`sampling_audit.py`, SamplingFigure, PriorFigure) |
| Sequence 1: reconstruct a tiny dataset through a two-unit code | §3 (sklearn digits, 64 → 2) |
| Sequence 2: linear AE vs PCA on the same data | §4 (`linear_vs_pca.py`, PcaLineFigure) |
| Sequence 3: add sparsity and corruption, compare codes | §5 |
| Sequence 4: decode points between and away from training codes | §7 |
| Sequence 5: motivate a prior on the code as the bridge to VAEs | §8 (last two paragraphs), practice 8 |
| Visual: code-space scatter with linked reconstructions; probe; corruption level and bottleneck width | CodePlaneLab (probe, decoded image, nearest training image); ObjectiveLab (width, objective, masking fraction) — split into two labs because the width/corruption question needs one-layer models at four widths and the code plane needs a two-number deep model |
| Practice: fit linear and nonlinear AEs to a supplied dataset, report reconstruction, PCA comparison, held-out error and off-manifold probes separately | practice 7 (`practice_bars.py` writes the data; solution gives criteria and reference numbers from an author run) |
| Misconception: low reconstruction error ≠ generative model | §8 (bold sentence and sampling audit), practice 6 |
| Misconception: wider bottleneck ≠ better representation | §5 (plain width sweep: clean error falls 37-fold while masked-input error rises toward the copy baseline), practice 5 |
| Review focus: same span, not same basis | §4 (stated in bold; principal angles 0, decoder rows 66.5° apart and of length 1.196/1.8, affine map of codes exact; invertible-M reparametrization) |
| Review focus: keep corruption out of evaluation inputs | §5 (clean and masked columns separate; fixed masks drawn apart from training; bold rule), practice 4 |

Departures and decisions:

- **Real data.** sklearn's bundled `load_digits` (UCI handwritten digits, test part, 1,797 images,
  CC BY 4.0) is used; it is on this machine with scikit-learn 1.7.2, so nothing is downloaded. No
  duplicate rows (checked with `np.unique(axis=0)`). The 13 writers appear in all splits; stated
  in `data-provenance.md`.
- **Constructed fixtures** for hand work: the 3 → 1 → 3 linear trace (§2), six points in the plane
  (§4), points near a three-quarter circle (§6), the bars dataset for practice 7.
- **Two lab models instead of one.** See the visual row above.
- **"Off the data" yardstick** (§7–8): nearest-training-image RMS distance above the 95th percentile
  of the same distance for decoded test codes. It is a proxy, stated as such on the page, and
  lenient for blurry images; the digit-coverage counts (nearest training label) are reported beside
  it so plausibility and coverage are not conflated.
- **Score/diffusion** (§6) is introduced only as far as the denoiser's arrows; diffusion and score
  models are owned by later planned lessons in this module and are named, not linked as published.
- **Contractive AE, tied weights, BCE, deep AE history, current uses** are a deeper section (§9),
  one paragraph each.
- **Anomaly detection by reconstruction error** appears only as practice 5's context; no claim about
  its reliability is made in the body.

## Canonical treatments and coverage check

1. Goodfellow, Bengio, Courville, *Deep Learning*, ch. 14 (deeplearningbook.org/contents/autoencoders.html,
   HTML text read): Fig. 14.1 structure x → h → r; §14.1 undercomplete, eq. 14.1, "When the decoder is
   linear and L is the mean squared error, an undercomplete autoencoder learns to span the same subspace
   as PCA"; nonlinear generalization of PCA; the index-memorization thought experiment; §14.2
   regularized AEs, overcomplete identity problem; §14.2.1 sparse, eqs. 14.2, 14.5–14.7 (Laplace prior ↔
   λΣ|hᵢ|; eq. 14.6 is Ω(h) = λΣᵢ|hᵢ|, read in the page's HTML text on 17 December 2026), Ranzato/Glorot relu sparsity; §14.2.2 and §14.5 denoising, eq. 14.9, 14.14, corruption C(x̃|x);
   §14.5.1 score, DAE vector field g(f(x)) − x estimates the score; with fixed noise level, a blurred
   distribution, consistent as noise → 0; Fig. 14.4 caption: reconstruction estimates E[x | x̃];
   §14.2.3 contractive penalty eq. 14.11.
2. Vincent, Larochelle, Lajoie, Bengio, Manzagol (2010), JMLR 11:3371–3408 (PDF text read): §2.3
   "Merely Retaining Information is Not Enough" (identity mapping with d' ≥ d), footnote 4 (linear AE
   finds the PCA subspace but not the principal directions); §3.1 DAE algorithm, fresh corruption each
   presentation; §3.2 geometric/manifold interpretation; corruption types GS, MN (fraction ν forced to
   0), SP; §3.5 "input corruption is only used for the initial denoising-training ... Once the mapping
   fθ has thus been learnt, it will henceforth be used on uncorrupted inputs"; cross-entropy loss for
   [0,1] inputs; tied weights W' = Wᵀ optional; cross-entropy changes the objective away from PCA.
3. Baldi & Hornik (1989), Neural Networks 2(1):53–58, doi 10.1016/0893-6080(89)90014-2 (abstract read
   from the author-hosted PDF; citation via Crossref): unique minimum = projection onto the subspace of
   the first principal vectors; all other critical points are saddles.
4. Plaut (2018), arXiv 1804.10253 (abstract): weights span the PCA subspace but are not the loading
   vectors; method to recover them.
5. Ng, CS294A sparse autoencoder notes (Stanford PDF, text read): ρ̂ⱼ average activation, ρ ≈ 0.05,
   KL(ρ‖ρ̂ⱼ) penalty; "this simple autoencoder often ends up learning a low-dimensional representation
   very similar to PCA's".
6. Alain & Bengio, arXiv 1211.4246 v5 (PDF text read, §2): Theorem 1 — for a DAE trained with the
   expected quadratic loss and corruption x + ε, ε ~ N(0, σ²I), the *optimal* reconstruction function
   (the minimizer over all functions, i.e. assuming unlimited capacity and exact minimization) is
   r*(x) = E_ε[p(x − ε)(x − ε)] / E_ε[p(x − ε)] (their eq. 3) wherever p(x) ≠ 0, and as σ → 0,
   r*_σ(x) = x + σ² ∂log p(x)/∂x + o(σ²) (eq. 4), with everything except σ held fixed. Theorem 2 gives
   the same expansion for the contractive form, for a once continuously differentiable p with full
   support. §3 states these are non-parametric results (no parametric constraint on r). The fixed-σ
   statement follows from eq. 3: r*(x) is the posterior mean E[x | x̃ = x] under p, and Tweedie's
   formula writes it as x + σ²∇log p_σ(x), where p_σ is p convolved with N(0, σ²I); so at a fixed noise
   level the optimum follows the score of the smoothed density, which is what DLB §14.5.1 says
   ("recovers a blurred version of the distribution"). A trained network of finite capacity
   approximates this optimum only to the extent that it fits; the lesson says "a denoiser trained to
   the minimum, with enough capacity to reach it". The abstract also mentions approximate MCMC.
7. Kingma & Welling, arXiv 1312.6114 v11 (PDF text read): §3 "Let the prior over the latent variables be
   the centered isotropic multivariate Gaussian pθ(z) = N(z; 0, I)"; recognition model.
8. Hinton & Salakhutdinov (2006), Science 313:504–507 (PubMed abstract): gradient fine-tuning works
   well only from a good initialization; deep AE codes outperform PCA. The 784-1000-500-250-30
   architecture was not verified and is not stated.
9. Gao et al. (2024), arXiv 2406.04093 (abstract): k-sparse autoencoders, 16 million latents on GPT-4
   activations, extracting interpretable features.
10. He et al. (2021), arXiv 2111.06377 (abstract): mask random patches, reconstruct missing pixels, 75%.
11. Rombach et al. (2022), arXiv 2112.10752 (abstract): diffusion "in the latent space of powerful
    pretrained autoencoders". KL/VQ regularization of that autoencoder was not verified and is not
    stated.
12. UCI dataset page (license CC BY 4.0, doi 10.24432/C50P49, creators, 1998) and sklearn
    `load_digits().DESCR` (copy of the test set; 13 writers; 4 × 4 block counts, 0–16).
13. PyTorch behaviour checked locally (2.6.0): `nn.Linear(3, 2).weight.shape == (2, 3)`;
    `MSELoss().reduction == 'mean'`.

Coverage map (core / deeper / elsewhere / omitted):

- Core: anatomy, per-example loss, backprop through the code, scratch and library implementations
  with a same-state bridge, linear AE ↔ PCA (span not basis), undercomplete/sparse/denoising, dead
  relu units, L1 scale loophole and its standard fixes, evaluation separation, conditional-mean
  interpretation of DAE, code plane, interpolation in code vs pixel space, sampling audit
  (fidelity vs coverage), why reconstruction is indifferent to code placement, prior as the bridge.
- Deeper (§9): capacity/memorization, contractive AE, BCE vs MSE, tied weights, deep-AE history,
  latent diffusion, MAE, sparse AEs for interpretability.
- Elsewhere: density/likelihood/sampling definitions (foundation lesson, linked to §§2, 4, 5, 6);
  PCA derivation (PCA lesson §§2–3, linked); VAE/ELBO (next lesson); diffusion and score models
  (later planned lessons); MAE (self-supervised module).
- Omitted: stacked/greedy layer-wise pretraining details, recirculation, generative stochastic
  networks — historical, not needed for the outcomes.

Seven questions per concept were answered in the lesson itself (problem → mechanism on a worked
example → why → failure → alternatives → implementation differences → current practice); the
failure cases are measured in programmes rather than asserted (copying at width 96, sparse collapse
at narrow widths, decoder growth under L1, blurring at σ = 0.4, coverage failure under N(0, I)).

Learner misconceptions met on the page: "low error = generator" (§8); "wider = better" (§5);
"linear AE code coordinates are principal components" (§4, practice 2); "denoising evaluation can
use corrupted test inputs against a plain model's clean score" (§5, practice 4); "L1 makes codes
sparse whatever the decoder does" (§5, practice 3); "sampling N(0, I) works for any AE" (§8,
practice 6).

## Claim ledger (numbers on the page)

Every number in prose, captions and labels comes from verbatim programme output (Python 3.12.8,
NumPy 2.4.4, PyTorch 2.6.0+cu124 run on CPU with CUDA hidden, scikit-learn 1.7.2), from the hand
trace, or from `verify-models.mjs` running the browser model module on the saved weights.

| Claim | Source |
| --- | --- |
| hand trace h = 2, r = (1.6, 0.8, 2), loss 0.0667, gradients, step → 2.24 / 0.0225 | `hand_trace.py` output |
| splits 1257/269/271; gradient check; mean baseline 0.0739; NumPy test 0.0356; per-digit errors; extremes | `autoencoder_numpy.py` output |
| PyTorch loss = NumPy to 10 decimals; grad gap 5.2e-18; test 0.0381; code ranges | `autoencoder_torch.py` output |
| PerExampleFigure values (0: 0.0072, 6: 0.0077 …; 2: 0.1308, 1: 0.1322, 4: 0.1869) | computed in the browser from saved weights; browser errors match PyTorch's saved errors to 5e-6 (`verify-models.mjs`) |
| u, v, |v| = 1.111, w·v = 1, codes = 0.9001 × scores; digits 0.05322 both; principal angles 0; rows 1.196/1.8, 66.5°, 32.9°; affine misfit 3.6e-15; M check | `linear_vs_pca.py` output |
| objective table (all 12 rows), copy baseline 0.0719, "37-fold", "nine times", "quarter of the damage" | `bottleneck_objectives.py` output (0.0524/0.0014 = 37.4; 0.0121/0.0014 = 8.6; 0.0184/0.0719 = 0.26) |
| field distances and centre images | `denoising_field_2d.py` output |
| threshold 0.168; six audit rows; 90.7%; 2.3%; "488 of 944" (944 = 1000 × (1 − 0.056)) | `sampling_audit.py` output |
| lab presets: training 3 at 0.102 (on); halfway 0→6 nearest a 1 at 0.159 (on); gap (−8, −3) 5.5 code units away at 0.268 (off); far (20, −12) at 0.195 (off); 692/1845 ≈ 38% of grid off | `verify-models.mjs` |
| bars reference numbers in practice 7 (PCA ≈ 0.068, linear AE without decay ≈ 0.070, nonlinear ≈ 0.003, far probe not a single bar) | author run in scratch (not shipped); stated as one run |
| practice 1–3 arithmetic | computed by hand, rechecked: h = 1.5, r = (3, 1.5, 0.75), loss 0.6042, ∂L/∂h = −1.4167; score 2.0, code 0.8, recon (1.2, 1.6); penalties 0.2 vs 0.05 |

Timing-independent: all programmes are seeded and were rerun; JSON outputs were byte-identical on
rerun (SHA-256 recorded in the ledger proposal).

## Further-learning resources reviewed

DLB ch. 14 (HTML text, sections listed above); Ng's CS294A notes (PDF text, sparse section); Vincent
et al. 2010 (PDF text, §§2–3). No videos were endorsed: none was watched.
