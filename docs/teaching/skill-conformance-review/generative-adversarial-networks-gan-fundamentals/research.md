# Generative Adversarial Networks (GAN Fundamentals) — research record and claim ledger

Topic id `generative-adversarial-networks-gan-fundamentals`, module Generative Models, section
"GANs", level intermediate (from `src/learn/data/generated/navigation.js`). Revision 1, full mode,
written and implemented 17 December 2026.

## Drafted blueprint (no catalogue blueprint existed)

The catalogue lists this topic only by title, with prerequisites at
`src/learn/data/curriculum/cross-domain-expansion.js` line 826, and the generated inventory marks it
`individual-design-required`. **The author drafted the blueprint below** for this revision, from the
lesson-authoring skill, Goodfellow et al. (2014), Goodfellow's 2016 tutorial, the Dive into Deep
Learning GAN chapter (current web edition) and the papers in the claim ledger. It uses the fields of
the plans in `cross-domain-expansion.js`. It is recorded here only; the shared curriculum files and
the blueprint index were not edited.

- **Purpose (summary).** Learn a sampler without ever writing a density: train a generator against
  a discriminator, and understand what that game optimises, why its practical form differs from the
  theory, and how a model with no likelihood is evaluated.
- **Prerequisites.** Generative Modelling: Density, Likelihood & Sampling (density, likelihood,
  sampling, latent variable, fidelity versus coverage; forward and reverse KL); Mini-Batches,
  Training Loops & Gradient Accumulation (one optimizer step per mini-batch, zero_grad, the loop).
  Supporting: Linear & Logistic Regression (binary cross-entropy), Backpropagation, Gradient
  Descent Variants (Adam), f-Divergences & IPMs (discrete D* and JS identity, linked not repeated).
- **Outcomes.**
  1. Write the minimax value function and say what each player controls and what each term rewards.
  2. Derive the optimal discriminator D* = p/(p + q) pointwise and compute it on given densities.
  3. Show max_D V = −log 4 + 2 JS(p, q), and explain why JS stops giving a direction when p and q
     barely overlap.
  4. Explain the saturating and non-saturating generator losses through their slopes in the
     discriminator's logit, and state what the non-saturating step descends when D is optimal.
  5. Implement Algorithm 1 (k discriminator steps, one generator step, on mini-batches) from scratch
     and in PyTorch, matching the two step for step.
  6. Explain why alternating gradient play need not converge, with the two-parameter Dirac game.
  7. Evaluate a generator with no likelihood: Parzen estimates and their width dependence,
     fidelity and coverage, a Fréchet distance and its blind spot; recognise mode collapse and
     name where it is studied next.
- **Sequence.** (1) The anchor: a sampler for museum visit durations, no density written down.
  (2) The two players and the value function, one sample traced. (3) The discriminator's
  best response, pointwise. (4) Substituting it: the JS divergence and its flat region. (5) The
  generator's two losses and the gradient each one sends. (6) Algorithm 1 on mini-batches, from
  scratch, then PyTorch, then a step-for-step bridge. (7) Watching training: two recorded runs,
  one healthy, one hopping between modes. (8) Why alternating play circles: the Dirac game.
  (9) No likelihood: how GANs are evaluated. (10) Practice.
- **Visual question and lab.** Primary: "What would the best discriminator say about this
  generator, and how much is left for the generator to gain?" — move a normal generator's mean and
  spread; see p, q, D*, JS and max_D V update. Further labs: a scrubber over two recorded training
  runs (samples, D curve, losses, fidelity and coverage per step); the Dirac game with update rule,
  learning rate and number of steps.
- **Practice.** Hand-compute D* and the value at given points for new densities; compute both
  generator losses and their slopes at given D outputs; trace two alternating Dirac steps by hand
  from a new start; diagnose a broken PyTorch loop (missing detach / missing zero_grad); modify the
  scratch programme (k = 3) and reproduce the stated numbers; write an evaluation report from given
  metrics that include the Fréchet trap. Success: every number reproduced, and each answer names
  the mechanism (posterior ratio, logit slope, rotation of the update field, moment matching).
- **Misconceptions.** (a) The GAN "minimises JS" during training — only with an optimal
  discriminator in function space; the non-saturating step descends KL(q‖p) − 2 JS, and real
  discriminators are not optimal. (b) D ≈ 0.5 everywhere, or D loss ≈ log 4, means the generator
  is right — our trained run has both and covers 57% of held-out visits. (c) Falling or flat losses
  measure progress. (d) The non-saturating loss is always stronger — only when D rejects the
  samples; near the data the minimax slope can be larger. (e) GANs give a likelihood. (f) Mode
  collapse is caused by the JS divergence — Goodfellow (2016) attributes it to training dynamics.
  (g) Alternating updates are just gradient descent on one loss — it is a game with no single
  objective, and its updates rotate.
- **Sources.** arXiv 1406.2661; 1701.00160; 1701.04862; 1801.04406; 1706.08500; d2l.ai GAN chapter.
- **Depth.** core (with deeper branches on the non-saturating divergence and the Dirac game).
- **Review focus.** Sign conventions of V and of the Dirac game; that the JS identity needs an
  optimal discriminator; PyTorch BCEWithLogitsLoss defaults; that every quoted number comes from a
  programme run.

## Scope and design decisions

- **Fundamentals only.** Variants (DCGAN, WGAN, StyleGAN, CycleGAN, pix2pix) belong to the planned
  GAN Variants lesson; mode collapse and training stability to the planned Mode Collapse lesson.
  Mode collapse is introduced through one recorded run (momentum SGD hops between the two kinds of
  visit) and pointed forward. The published Spectral Normalization & Gradient Penalty lesson is
  linked for discriminator constraints.
- **Dataset.** The caller asked for a tiny 1-D or 2-D dataset created for the lesson and no
  downloads. Chosen: 256 museum visit durations in hours (128 training, 128 held-out) from a known
  two-group process, 60% quick visits 0.75 ± 0.15 h and 40% full tours 2.0 ± 0.3 h
  (`make_visits.py`, seed 2016; chosen among eight seeds because its training split has 52 of 128
  tours, close to 40%). This departs from the skill's real-data rule by request; the known process
  lets every model be compared with the truth, stated in the lesson and in data-provenance.md.
  One dimension also allows the canonical Goodfellow figure 1 (noise line mapped to data line).
- **Foundation vocabulary.** Density, likelihood, sampling, latent variable, fidelity and
  coverage are used exactly as the foundation lesson defines them, with links to its sections 1, 3,
  4, 5, 6 and 7 instead of re-teaching. The f-divergences lesson already derives D* and the JS
  identity for discrete laws (its section 8); this lesson does the continuous case on the running
  example and links there for the general family.
- **Optimizer.** The main run uses Adam with β1 = 0.5, as the d2l chapter does. An experiment
  (scratch probe, not shown) found Adam trains with either generator loss from these starts,
  because Adam divides each gradient by its recent size; the saturation contrast is therefore
  shown with gradient sizes and ten plain-SGD steps in `generator_losses.py`, and this is said in
  the lesson. Momentum SGD (lr 0.02, μ = 0.9, as the 2014 paper used momentum) produced the
  mode-hopping run.
- **Title.** Retained: the lesson teaches exactly the GAN fundamentals the title promises.

## Canonical treatments read

1. Goodfellow et al., "Generative Adversarial Nets", NeurIPS 2014 (arXiv 1406.2661 v1), full text
   extracted from the arXiv PDF: section 3 (value function, eq. 1; k steps; saturation remark),
   figure 1, Algorithm 1, Proposition 1, Theorem 1, Proposition 2 and its caveat, section 5 (Parzen
   evaluation, Table 1), section 6 (disadvantages, the Helvetica scenario), Table 2.
2. Goodfellow, "NIPS 2016 Tutorial: Generative Adversarial Networks" (arXiv 1701.00160 v4, HTML):
   sections 3.2.2–3.2.6 (minimax, non-saturating, figure 16), 5.1 (non-convergence, mode collapse,
   min-max versus max-min), 5.1.1 (minibatch features, unrolled GANs), 5.2 (evaluation), 7–8
   (exercises: optimal discriminator; the xy game orbits).
3. Zhang, Lipton, Li and Smola, Dive into Deep Learning, chapter "Generative Adversarial Networks"
   (d2l.ai, current web edition, read 17 Dec 2026): toy 2-D Gaussian with a linear generator,
   non-saturating loss via BCE with target 1, discriminator step on detached fakes, Adam β1 = 0.5,
   optimal discriminator logit = log density ratio, max_D V = 2 JS − 2 log 2, and the statement that
   against an optimal critic the non-saturating generator descends 2 KL(m‖p).
4. Arjovsky and Bottou, "Towards Principled Methods for Training GANs" (arXiv 1701.04862, HTML):
   Theorems 2.1–2.2 (perfect discriminators), 2.4 (vanishing minimax gradient), 2.5 (the −log D
   step is the gradient of KL(Pg‖Pr) − 2 JSD), 2.6 (instability).
5. Mescheder, Geiger and Nowozin, "Which Training Methods for GANs do actually Converge?",
   ICML 2018 (arXiv 1801.04406 v4, HTML): Dirac-GAN definition, Lemmas 2.2–2.5 (simultaneous
   iterates grow; alternating iterates cycle for α ≤ 2), figure 1 intuition.
6. Heusel et al., "GANs Trained by a Two Time-Scale Update Rule...", NeurIPS 2017 (arXiv 1706.08500
   v6, PDF text extracted): FID equation 6, last pooling layer of Inception-v3, 50,000 samples; the
   Inception Score's drawback of not using real-sample statistics; TTUR.
7. Google Machine Learning, GAN course, "Loss Functions" page: minimax, modified minimax
   (`modified_generator_loss`), Wasserstein; read as a learner resource.

Identity checked independently by the author: 2 KL(m‖p) = KL(q‖p) − 2 JS(p, q) with m = (p+q)/2
(expand both sides; both equal E_p log(m/p) + E_q log(m/p)), so the d2l statement and Arjovsky and
Bottou's Theorem 2.5 agree. `generator_losses.py` checks the slopes numerically.

### Seven questions, compressed

| Concept | Why it exists | Mechanism / worked case | Why it works | Fails when | Alternatives | Practice / frontier |
| --- | --- | --- | --- | --- | --- | --- |
| Minimax game | Likelihood intractable for deep latent models (2014 §1) | value function, one sample traced (lesson §2) | D is a classifier; G is scored through D | no single loss; non-convergence | VAE, flows, diffusion | conditional, variants (later lessons) |
| Optimal D | to see what V measures | p/(p+q) at 1.0 h = 0.4525 | pointwise maximisation of a log b + b log(1−y) | finite samples, limited capacity (D network table) | density-ratio estimation | logit = log ratio (d2l) |
| JS link | names the divergence of the ideal game | −1.044349 both ways | algebra of eq. 4–6 | disjoint supports: JS = log 2, slope 0 | Wasserstein (variants lesson) | f-GAN family (f-div lesson) |
| Non-saturating loss | minimax slope −D vanishes when D ≈ 0 | slopes table; 14.4 vs 0.093 gradient size | changes the slope, keeps the fixed point | is a different divergence, KL(q‖p) − 2JS | WGAN critic losses | default in practice (d2l, TF-GAN) |
| Alternating updates | inner max is too costly (2014 §3) | Algorithm 1 in NumPy and PyTorch | D stays near its optimum if G moves slowly | rotation: Dirac game cycles | TTUR, penalties, unrolling | stability lesson |
| Evaluation | no p_g(x) | Parzen, fidelity/coverage, Fréchet | each measures one property | Parzen width; Fréchet sees two moments | FID in features, precision/recall | metrics lesson |

## Misconceptions met in the lesson

| Misconception | Where met |
| --- | --- |
| "A GAN minimises JS while it trains" | §4 end and §5 deeper branch |
| "D ≈ 0.5, D loss ≈ log 4: the generator is done" | §7 (run at step 3000) |
| "Loss curves measure progress" | §7 readout discussion |
| "The non-saturating loss is always the stronger signal" | §5 (slopes at 1.3 h versus 2.6 h) |
| "A GAN reports likelihoods" | §9 |
| "Mode collapse is the divergence's fault" | §7 brief note, pointing forward |
| "Alternating updates are gradient descent on one loss" | §8 |

## Claim ledger (pages read 17 December 2026)

| Claim in the lesson | Source and locator | Verified |
| --- | --- | --- |
| Value function V(D, G) = E log D(x) + E log(1 − D(G(z))); G minimises, D maximises | 1406.2661 §3 eq. 1 | text read |
| Inner loop to completion is prohibitive and overfits; alternate k steps of D and one of G; k = 1 used; momentum used | 1406.2661 §3 and Algorithm 1 caption | text read |
| log(1 − D(G(z))) saturates early; maximise log D(G(z)) instead; same fixed point, stronger early gradients | 1406.2661 §3 last paragraph | text read |
| D*(x) = p_data/(p_data + p_g); the D objective is a log-likelihood for P(Y = y | x) | 1406.2661 Prop. 1 and following remark | text read |
| C(G) = −log 4 + 2 JSD; minimum only at p_g = p_data | 1406.2661 Thm 1 eqs. 5–6 | text read; numerically −1.044349 both ways |
| Convergence proof assumes updates of p_g in function space with optimal D; does not cover parameterised networks | 1406.2661 Prop. 2 and paragraph after it; 1701.00160 §5.1 | text read |
| Evaluated by Gaussian Parzen windows; method has high variance and fails in high dimension | 1406.2661 §5, Table 1 | text read |
| No explicit representation of p_g; D must be synchronised with G; "Helvetica scenario" | 1406.2661 §6 | text read |
| Figure 1: noise line, mapping arrows, D blue dashed, data black dotted, p_g green | 1406.2661 fig. 1 caption | text read; lesson draws its own version |
| Non-saturating game is no longer zero-sum; each player gets a strong gradient when losing | 1701.00160 §3.2.3 | page read |
| Mode collapse attributed to training, not the divergence; min-max versus max-min | 1701.00160 §5.1.1, §3.2.5 | page read |
| xy game orbits under simultaneous descent | 1701.00160 §§7.2, 8.2 | page read |
| No clearly justified quantitative score; high likelihood with poor samples and the reverse | 1701.00160 §5.2 | page read |
| The −log D step equals the gradient of KL(Pg‖Pr) − 2 JSD at the current θ when D = D* | 1701.04862 Thm 2.5 | page read; checked numerically (0.1985 / 5.7581) |
| Perfect discriminators exist for disjoint supports / misaligned manifolds; minimax gradient vanishes as D → D* | 1701.04862 Thms 2.1, 2.2, 2.4 | page read |
| Dirac-GAN: simultaneous iterates grow; alternating cycle (α ≤ 2) | 1801.04406 Lemmas 2.4–2.5 | page read; reproduced by `dirac_game.py` |
| Zero-centred gradient penalties and instance noise converge | 1801.04406 abstract | page read |
| FID: ‖m − m_w‖² + Tr(C + C_w − 2(C C_w)^{1/2}) on Inception-v3 last pooling features; 50,000 samples | 1706.08500 §(FID) eq. 6 | PDF text read |
| Inception Score does not use real-sample statistics | 1706.08500, paragraph before eq. 6 | PDF text read |
| TTUR: separate learning rates for D and G | 1706.08500 abstract | page read |
| d2l: D step on detached fakes, G loss as BCE with target 1, Adam β1 = 0.5 | d2l.ai GAN chapter | page read |
| BCEWithLogitsLoss: −w[y log σ(x) + (1 − y) log(1 − σ(x))], log-sum-exp for stability, default reduction 'mean' | docs.pytorch.org 2.15 page | page read; behaviour run with torch 2.6.0 |
| Modified minimax loss is `modified_generator_loss` in TF-GAN | developers.google.com/machine-learning/gan/loss | page read |
| Loss curves look alike in healthy, collapsed and diverging runs | arXiv 2012.06723 (search snippet only) | not cited in the lesson; our own runs show it |

Every number in the lesson comes from a programme in `public/learn-code/gan-fundamentals/`, run
locally with Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0 (CPU), offline.

## Further-learning resources reviewed

- Goodfellow 2016 tutorial (HTML read: §§3.2, 5, 7–8).
- d2l.ai GAN chapter (page read; runnable notebook not run).
- Google ML GAN course, loss-functions page (page read).
- The foundation lesson and the f-divergences lesson on this site (sources read).
