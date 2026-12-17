# GAN Variants (DCGAN, WGAN, StyleGAN, CycleGAN, Pix2Pix) — research record and claim ledger

Topic id `gan-variants-dcgan-wgan-stylegan-cyclegan-pix2pix`, module Generative Models, section
"GANs", level intermediate (from `src/learn/data/generated/navigation.js`, order 237, between
GAN Fundamentals and Mode Collapse & Training Stability). Revision 1, full mode, written and
implemented 17 December 2026.

## Drafted blueprint (no catalogue blueprint existed)

The catalogue lists this topic by title only; the generated inventory marks it
`individual-design-required`, and `src/learn/data/curriculum/cross-domain-expansion.js` has no
prerequisite entry for it. **The author drafted the blueprint below** for this revision, from the
lesson-authoring skill and the six primary papers read for it (Radford et al. 2015; Arjovsky et
al. 2017; Gulrajani et al. 2017; Karras et al. 2019; Isola et al. 2017; Zhu et al. 2017), with the
fields of the plans in `cross-domain-expansion.js`. It is recorded here only; the shared
curriculum files and the blueprint index were not edited.

- **Purpose (summary).** The basic GAN of the fundamentals lesson leaves five problems open. Each
  famous variant is a repair of one of them: DCGAN makes the game work for images through
  architecture rules; WGAN and WGAN-GP replace the Jensen–Shannon game with an earth mover's
  critic whose gradient does not vanish when real and generated data do not overlap; StyleGAN
  gives a generator layer-by-layer control through a mapping network and style inputs; pix2pix
  conditions on an input image when paired examples exist; CycleGAN translates between two
  collections with no pairs, through cycle consistency. The learner should be able to say which
  problem each variant fixes, how its mechanism fixes it, and what it still does not fix.
- **Prerequisites.** Generative Adversarial Networks (GAN Fundamentals) (value function, optimal
  discriminator, JS and its flat region, non-saturating loss, alternating training, sample-based
  evaluation); Generative Modelling: Density, Likelihood & Sampling (vocabulary: density,
  sampling, fidelity, coverage). Supporting, linked where used: Convolution, Pooling & Receptive
  Fields (strided convolution, transposed convolution as a scatter); Batch, Layer, Group & RMS
  Normalization; Spectral Normalization & Gradient Penalty (Lipschitz critics and the penalty's
  mechanics, owned there); Optimal Transport (Kantorovich–Rubinstein duality, owned there);
  f-Divergences & Integral Probability Metrics.
- **Outcomes.**
  1. Name, for each of the five variants, the problem of the basic GAN it addresses.
  2. Compute W1 between two distributions on a line as the area between their CDFs, and explain
     with numbers why W1 keeps a slope of 1 where JS is flat at log 2.
  3. State the critic form of W1 (Kantorovich–Rubinstein) and draw the best 1-Lipschitz critic
     for a one-dimensional case; say which way it pushes each generated sample.
  4. Contrast weight clipping and the gradient penalty: what each constrains, the vanishing or
     wandering gradients of clipping, the weights piling at ±c, and the penalty's interpolates.
  5. List the DCGAN architecture rules, trace a transposed convolution, and explain from an
     experiment what removing batch normalization did.
  6. Trace AdaIN on a small feature map; explain the mapping network, the constant input, noise
     inputs and style mixing; read a style-mixing result.
  7. Explain why an L1 loss alone gives grey, averaged completions, and what a conditional,
     patch-based discriminator adds; read an ablation of objectives.
  8. Explain why unpaired translation is under-determined, what cycle consistency adds, and show
     with an example what it still allows (permuted content, hidden information).
- **Sequence.** (1) Where the fundamentals lesson stopped: five open problems, one per variant.
  (2) WGAN: moving mass instead of telling apart; W1 versus JS on museum visits; the critic and
  its best shape. (3) Making the critic Lipschitz: clipping versus gradient penalty, measured on a
  ring of eight spots. (4) DCGAN: from durations to 8×8 digits; the rules; transposed
  convolution; the batch-normalization experiment; walking the noise space. (5) StyleGAN:
  mapping network, AdaIN, constant input, noise, style mixing. (6) pix2pix: conditional GANs,
  L1 blur, U-Net and PatchGAN, the objective ablation. (7) CycleGAN: two generators, cycle loss,
  what it guarantees and what it does not. (8) Choosing among them, and where they went next.
  (9) Practice.
- **Visual question and lab.** Primary: "When the generator's samples sit where no visit lies,
  does the distance still say which way to move?" — move a narrow generator along the duration
  axis; the visit density, the generator, the best critic f*, and the W1 and JS curves update
  together. Further labs: the four saved ring critics (value surface, gradient norms, weights);
  a noise walk through the trained DCGAN generator, run in the page; style mixing in the trained
  style-based generator, run in the page; the pix2pix objective comparison on saved held-out
  completions.
- **Practice.** Compute W1 and JS for two separated uniform distributions and explain the
  difference; read a critic's slopes and say where samples move; diagnose a WGAN-GP critic with
  batch normalization; compute transposed-convolution output sizes and one scatter; trace AdaIN
  on new numbers; choose an objective for a paired task from an ablation table; diagnose a
  CycleGAN that permutes content. Success: numbers reproduced, and each answer names the
  mechanism.
- **Misconceptions.** (a) "WGAN's loss is the Wasserstein distance": only with an optimal
  critic in the 1-Lipschitz class; clipping gives K·W for an unknown K, and the ring experiment
  shows estimates of 3.5e-9 and 1.38 for the same data. (b) "Weight clipping makes the critic
  1-Lipschitz." (c) "The gradient penalty forces |∇f| = 1 everywhere": only on sampled
  interpolates, softly. (d) "DCGAN is just a CNN": its rules (batch normalization placement,
  no pooling, tanh output) were found necessary for stable training. (e) "A transposed
  convolution inverts a convolution." (f) "StyleGAN's noise input is the latent code." (g) "L1
  is enough for image-to-image": it averages plausible answers. (h) "Cycle consistency
  guarantees the right correspondence": a permutation of digits is cycle consistent.
- **Sources.** arXiv 1511.06434; 1701.07875; 1704.00028; 1812.04948; 1611.07004; 1703.10593;
  1411.1784; 1712.02950.
- **Depth.** core, with deeper branches (the duality and f* derivation; hidden information in
  CycleGAN).
- **Review focus.** Signs and conventions of the critic losses; that W1 = E_p f* − E_q f* only for
  the optimal 1-Lipschitz f*; that every number in the prose is printed by a programme; that
  stability material stays with the parallel Mode Collapse & Training Stability lesson.

## Scope and design decisions

- **Organised by problem, not by date.** Section 1 maps five weaknesses of the fundamentals
  lesson's GAN to the five variants. WGAN comes first because it continues the fundamentals
  lesson's last theoretical point (the flat JS region) on the same museum visits; the image
  variants follow in the order DCGAN (architecture), StyleGAN (generator control), pix2pix
  (conditioning with pairs), CycleGAN (no pairs).
- **Ownership.** The fundamentals lesson owns the value function, D*, JS, the non-saturating
  loss and alternating training: linked by section anchor, not repeated. Spectral
  Normalization & Gradient Penalty (published) owns the mechanics of the penalty (input
  gradients, double backward, R1/R2, missed steep regions) and spectral normalization: section 3
  states the WGAN-GP loss and settings and runs its own comparison (clipping versus penalty on
  the ring), and links section 5 of that lesson for mechanics. Optimal Transport owns exact
  transport and the duality in general; f-Divergences owns overlap versus geometry. Mode Collapse
  & Training Stability (being written in parallel) owns collapse and oscillation: this lesson
  mentions stability only where a variant's motivation needs it (WGAN's claims, DCGAN's batch
  normalization result, pix2pix's unconditional collapse, CycleGAN's hidden information) and
  links forward. The planned evaluation-metrics lesson owns FID and image-scale evaluation.
- **Data.** Museum visits (the fundamentals lesson's file, copied) for W1 and the best critic;
  a generated ring of eight spots for the critic comparison (the set-up of Gulrajani et al.
  figure 1, small); scikit-learn's 8×8 digits (real data, shipped with the library, no download)
  for every image variant. A logistic-regression "digit reader" on 64 pixels (98.0% held-out
  accuracy) reads which digit a generated image shows. No pretrained weights.
- **Implementation routes.** The fundamentals lesson owns the scratch GAN loop (NumPy) and its
  PyTorch bridge. Here the new operations are written from scratch in NumPy and checked against
  the library: W1 by sorting and by the CDF area against `scipy.stats.wasserstein_distance`
  (`earth_mover.py`); the transposed convolution as a scatter against `ConvTranspose2d`, AdaIN
  against `instance_norm`, the PatchGAN receptive field by a gradient probe
  (`building_blocks.py`). Full trainings use PyTorch modules (library route). The labs run the
  trained DCGAN and style-based generators in JavaScript from exported weights; their outputs
  match PyTorch to 0.001 and 0.022 on the 0..16 pixel scale (checked with a node script against
  the `check` arrays the programmes save).
- **Experiment design choices, and runs that did not work.**
  - Ring critics: three hidden layers of 64 ReLU units, 3,000 steps, RMSProp 0.001 for clipping
    (faster than the paper's 0.00005 so that clipped critics reach their limit), Adam 0.001 with
    betas (0, 0.9) for the penalty. A first probe with two hidden layers of 32 units on the 1-D
    visits gave linear critics with the two-sided penalty (estimate 0.10 against W1 0.534) while
    a one-sided penalty found the valley; with the final programme's network (three layers of
    64, batch 256) the two-sided penalty found the valley (estimate 0.522). Because the probe
    result did not survive the change of network, the lesson makes no claim about it.
  - A 1-D WGAN-GP generator on the visits was probed (scratch, not shown): with Adam 0.001 the
    two-sided version diverged, with 0.0001 it overshot the data; with a one-sided penalty it
    trained well. Not used in the lesson, for the same reason, and because the published
    Spectral Normalization & Gradient Penalty lesson already runs a full Wasserstein experiment.
  - Style-based generator: with the non-saturating loss (several variants: widths 32 and 64,
    A initialisation 0.1 to 1.0, batch-normalized or minibatch-std discriminator, with and
    without noise and mixing), samples covered the digits poorly (coverage 0.00 to 0.03, some
    digits missing). With a WGAN-GP critic plus a minibatch-std feature (as in Karras et al.'s
    earlier work and some StyleGAN configurations) all ten digits appear (coverage 0.14). The
    lesson states this trial plainly and calls the model a working model of the mechanism.
    Layout: three AdaIN layers at 4×4 and one at 8×8 (an earlier two-plus-two layout made the
    digit depend on the 8×8 layers).
  - pix2pix task: completing a digit from its top three rows; a first probe from the top four
    rows gave a weaker L1 blur (grey share 0.221 against 0.172 real).
  - CycleGAN: conv generators on the quarter turn hid information (run C) and fully connected
    generators permuted digits (run A); both are kept as teaching results, with the thickening
    (run B) as the case where the method works.
- **Title.** Retained: the lesson covers exactly the five named variants.

## Canonical treatments read (17 December 2026)

1. Radford, Metz, Chintala, arXiv 1511.06434 v2 (PDF text extracted locally): sections 1–4,
   6.1, figure 1 caption, guidelines box.
2. Arjovsky, Chintala, Bottou, arXiv 1701.07875 (PDF text): sections 2 (distances, example 1,
   theorems 1–2), 3 (duality, theorem 3, clipping, Algorithm 1), 4 (meaningful loss, stability,
   momentum, no mode collapse).
3. Gulrajani et al., arXiv 1704.00028 (PDF text): sections 2.3 (proposition 1, corollary), 3
   (capacity underuse, exploding/vanishing gradients, figure 1), 4 (penalty, sampling, λ = 10,
   no critic batch normalization, two-sided penalty), Algorithm 1.
4. Karras, Laine, Aila, arXiv 1812.04948 (ar5iv HTML): figure 1, section 2 and 2.1, equation
   1, section 3.1 (mixing, figure 3, 90% in table 2), 3.2, section 4 (figure 6), appendices.
5. Isola et al., arXiv 1611.07004 v3 (PDF text): sections 3.1–3.3, 4.2–4.4, tables 1–3.
6. Zhu et al., arXiv 1703.10593 (ar5iv HTML): sections 1, 3.2, 3.3, 4, 5.1.4, 5.2, 6.
7. Mirza and Osindero, arXiv 1411.1784 (abstract page); Chu, Zhmoginov, Sandler, arXiv
   1712.02950 (abstract page).
8. Teaching treatments: Dive into Deep Learning DCGAN chapter (d2l.ai, read: dataset,
   transposed-convolution output formula s(n − 1) + k − 2p, LeakyReLU 0.2 to avoid dead zones,
   Adam 0.0002, β1 = 0.5); PyTorch DCGAN tutorial (docs.pytorch.org, last updated 19 January
   2024 per page: weights_init N(0, 0.02), BCELoss, real labels for the generator, D step before
   G step).
9. On this site: GAN Fundamentals (anchors checked), Spectral Normalization & Gradient Penalty
   (sections 1–7 read for overlap), Optimal Transport and f-Divergences (section lists and the
   Kantorovich–Rubinstein passage), Convolution, Pooling & Receptive Fields (section 9),
   scikit-learn `load_digits().DESCR` (data provenance).

### Seven questions, compressed

| Concept | Why it exists | Mechanism / worked case | Why it works | Fails when | Alternatives | Practice / frontier |
| --- | --- | --- | --- | --- | --- | --- |
| W1 | JS flat for non-overlapping supports (WGAN §2) | CDF area, 0.534 h; slope 1 beyond the data | transport cost grows with distance | estimated by a constrained, finite critic | MMD, other IPMs (f-div lesson) | Sinkhorn (OT lesson) |
| Critic / duality | the infimum over plans is intractable in high dimension | f* valley, 60.6% pushed left | Kantorovich–Rubinstein | critic not 1-Lipschitz or not optimal | — | — |
| Clipping | cheapest way to bound slopes | weights at ±c (91–92%), slopes 1e-8 to 2.8 | compact weight set → K-Lipschitz | vanishing/exploding gradients, simple critics | penalty, spectral norm | — |
| Gradient penalty | clipping's pathologies | median slope 0.99 on the ring | optimal critic has unit slope on coupling lines | soft, only where sampled; batch norm breaks it | R1/R2, spectral norm (SN-GP lesson) | StyleGAN used WGAN-GP and R1 |
| DCGAN | CNN GANs unstable | BN vs no BN: coverage 0.84 vs 0.00 (3 seeds each) | normalisation, learned up/downsampling | collapse still possible | progressive/ResNet GANs | — |
| Transposed conv | learned upsampling | scatter trace, 1.5 = 1×1 + 2×0.25 | adjoint of strided conv | checkerboard artefacts (not covered) | resize + conv | — |
| StyleGAN | control by scale; entanglement | AdaIN trace; 4×4 styles decide digit 90% | per-layer normalisation replaces strength | needs a good loss; our tiny model covers 0.14 | — | StyleGAN2/3 (not covered) |
| pix2pix | conditional output; L1 blur | grey share 0.230 (L1) vs 0.206 (L1+cGAN) | D judges (x, y) patches | little output variety | — | — |
| CycleGAN | no pairs | permutation (A), hidden info (C), works (B) | cycle forces invertibility | correspondence not determined; geometry | paired loss, identity loss | — |

## Coverage map (what is present, what is routed, what is left out)

- Core here: the five problems; W1 (definition, 1-D formula, slope); duality and f*;
  clipping and WGAN-GP with settings; DCGAN rules, transposed convolution, the batch-norm
  experiment, latent walk; StyleGAN mapping network, constant input, AdaIN, noise, style
  mixing, the disentanglement argument; conditional GANs, L1 blur, U-Net, PatchGAN, objective
  ablation; CycleGAN objective, what the cycle loss guarantees, permutation and hidden
  information, limitations.
- Linked, not repeated: GP mechanics and spectral normalization (SN-GP lesson); exact OT;
  f-divergence family; scratch GAN loop (fundamentals).
- Routed forward: collapse/oscillation remedies (Mode Collapse & Training Stability); FID/IS
  at image scale (planned evaluation-metrics lesson).
- Deliberately left out, with reasons: StyleGAN2/3, BigGAN, progressive growing, spectral-norm
  GANs at scale, GAN distillation of diffusion models (no primary source read for this
  revision; none is needed for the five named variants); the truncation trick and perceptual
  path length (named only); LSGAN as a method (used inside CycleGAN, not taught);
  checkerboard artefacts of transposed convolutions (no measurement made).

## Misconceptions met in the lesson

| Misconception | Where met |
| --- | --- |
| "WGAN's loss is the Wasserstein distance" | §2 trained critic 0.522 vs 0.534; §3 ring estimates 3.5e-9 vs 1.38 vs 0.95 |
| "Weight clipping makes the critic 1-Lipschitz" | §3: 1.38 > the 1.25 bound |
| "The penalty forces slope 1 everywhere" | §3 (soft, sampled) |
| "DCGAN is just a CNN" | §4 rules and batch-norm experiment |
| "A transposed convolution inverts a convolution" | §4 scatter paragraph |
| "The noise inputs are StyleGAN's latent code" | §5 architecture walk-through |
| "L1 is enough for image-to-image" | §6 averages figure and ablation |
| "Cycle consistency guarantees the right correspondence" | §7 run A, run C, practice 7 |

## Claim ledger (pages read 17 December 2026)

| Claim in the lesson | Source and locator | Verified |
| --- | --- | --- |
| Earlier attempts to scale up GANs with CNNs unsuccessful; LAPGAN; a family found after extensive exploration | 1511.06434 §3 ¶1 | text read |
| The four guidelines (strided/fractional-strided conv, batchnorm both, remove FC hidden, ReLU/tanh G, LeakyReLU D) | 1511.06434 guidelines box, §3 | text read |
| Batchnorm critical for deep generators to begin learning; prevents collapse to a single point; not on G output or D input | 1511.06434 §3 | text read |
| Scaling to [−1, 1]; N(0, 0.02); LeakyReLU 0.2; Adam 0.0002, β1 0.5 (0.9 oscillated) | 1511.06434 §4 | text read |
| Project-and-reshape first layer; figure 1 | 1511.06434 §3, fig. 1 caption | text read |
| Walking in latent space; sharp transitions as signs of memorisation | 1511.06434 §6.1 | text read |
| W1 definition (eq. 1); parallel lines example (W = |θ|, JS = log 2 or 0) | 1701.07875 §2, example 1 | text read |
| Kantorovich–Rubinstein (eq. 2); K-Lipschitz gives K·W | 1701.07875 §3 | text read |
| Clip to [−0.01, 0.01]; "clearly terrible way"; large c slow, small c vanishing gradients | 1701.07875 §3 | text read |
| Algorithm 1 defaults α = 0.00005, c = 0.01, m = 64, n_critic = 5, RMSProp | 1701.07875 Algorithm 1 | text read |
| Critic can be trained to optimality; JS saturates | 1701.07875 §3 after Algorithm 1 | text read |
| Momentum (Adam) unstable on the critic; switched to RMSProp | 1701.07875 §4.2 end | text read |
| Meaningful loss metric; no evidence of mode collapse | 1701.07875 §4, §4.3 | text read |
| Optimal critic has unit gradient on lines between coupled points | 1704.00028 Prop. 1, Cor. 1 | text read |
| Clipping: capacity underuse; weights pushed to the extremes; exploding/vanishing gradients | 1704.00028 §3, fig. 1 | text read; reproduced in `wgan_critics.py` |
| Penalty eq. 3, x̂ on lines, λ = 10, soft constraint | 1704.00028 §4 | text read |
| No critic batch normalization; layer normalization suggested; two-sided penalty | 1704.00028 §4 | text read |
| Adam 0.0001, β1 = 0, β2 = 0.9 | 1704.00028 Algorithm 1 | text read |
| Mapping network 8 layers, 512-d z and w; A affine; B noise scaling; 18 synthesis layers; constant 4×4×512; 1×1 to RGB | 1812.04948 fig. 1, §2, §2.1 | page read |
| AdaIN eq. 1; each map normalised separately then scaled/biased | 1812.04948 §2 | page read |
| Network no longer benefits from feeding z to the first layer; constant input | 1812.04948 §2.1 | page read |
| Style mixing; prevents assuming adjacent styles correlated; 90% (table 2, config f) | 1812.04948 §3.1, table 2 | page read |
| Coarse/middle/fine effects on faces | 1812.04948 fig. 3 text | page read |
| Effects of each style localized | 1812.04948 §3 | page read |
| Missing combination warps Z; W needs no fixed distribution | 1812.04948 §4, fig. 6 | page read |
| Losses: WGAN-GP for CelebA-HQ and config a; non-saturating with R1 (γ = 10) otherwise | 1812.04948 §2.1, appendix C | page read |
| Conditional GAN: condition both players | 1411.1784 abstract | page read |
| cGAN eq. 1, unconditional eq. 2, L1 eq. 3, objective eq. 4; L1 less blurring | 1611.07004 §3.1 | text read |
| Noise ignored; dropout at train and test; minor stochasticity | 1611.07004 §3.1 | text read |
| U-Net skips i ↔ n − i; PatchGAN N×N, averaged, Markov random field | 1611.07004 §3.2 | text read |
| Non-saturating G loss; D objective halved; Adam 0.0002, β1 0.5 | 1611.07004 §3.3 | text read |
| λ = 100; L1 blurry, cGAN sharp with artefacts; unconditional collapsed to nearly same output | 1611.07004 §4.2, table 1 | text read |
| L1 minimised by the median | 1611.07004 §4.2 (colorfulness) | text read |
| 70 × 70 patches on 256 × 256 | 1611.07004 table 3, §4.4 | text read |
| Adversarial losses alone cannot map individual inputs; infinitely many mappings; mode collapse | 1703.10593 §1, §3.2 | page read |
| Back-translation analogy | 1703.10593 §1 | page read |
| Cycle loss eq. 2; λ = 10; least-squares loss; Johnson et al. generators; 70×70 PatchGANs | 1703.10593 §3.2, §3.3, §4 | page read |
| Identity loss favours maps near identity | 1703.10593 §5.2 | page read |
| Permuted tree/building labels; geometric changes little success; gap to paired | 1703.10593 §6 | page read |
| CycleGAN hides source information in a nearly imperceptible signal | 1712.02950 abstract | page read |
| Digits: copy of the UCI test set, 13 writers of 43, 32×32 bitmaps in 4×4 blocks, 0..16 | `load_digits().DESCR` (scikit-learn 1.7.2) | read locally |
| `scipy.stats.wasserstein_distance`, `ConvTranspose2d`, `instance_norm` behave as used | run locally (SciPy 1.16.2, PyTorch 2.6.0) | executed in `earth_mover.py`, `building_blocks.py` |

Every number in the lesson comes from a programme in `public/learn-code/gan-variants/`, run
locally with Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, scikit-learn 1.7.2, PyTorch 2.6.0
(CPU, one thread), offline; or from an exact calculation stated in a practice solution. The
√(π/2) = 1.25 bound in section 3 is the mean length of a 2-D standard normal step (analytic).

## Further-learning resources reviewed

- d2l.ai DCGAN chapter (page read; notebook not run). PyTorch DCGAN tutorial (page read).
- The six papers above. pix2pix and CycleGAN project pages (page contents read: galleries,
  ablations, failure cases, code links, the hallucination warning on the CycleGAN page).
