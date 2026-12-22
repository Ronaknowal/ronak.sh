# VAE & ELBO: research record

Topic id `vae-elbo`, Generative Models module, section "Variational Autoencoders", level
intermediate, second topic of its section (before: `autoencoders-denoising-autoencoders`; after:
`vq-vae-discrete-latent-spaces`, then `hierarchical-conditional-vaes`). New lesson, revision 1,
full mode. Author record; not an independent review. Sources read 18 December 2026 unless stated.

## Drafted blueprint (no catalogue blueprint existed)

The catalogue has no blueprint for this topic: `track-definitions.js` lists only its title and
level, and `cross-domain-expansion.js` (`crossDomainPrerequisites["VAE & ELBO"]`) only its three
prerequisites. **This blueprint was drafted by the lesson author** from the lesson-authoring skill,
the primary sources below and the coordinator's scope, in the field layout of the `plan(...)` entries
of `src/learn/data/curriculum/cross-domain-expansion.js`. It lives only in this record; no shared
curriculum file was edited.

- **Title / level / depth:** VAE & ELBO; intermediate; core.
- **Summary (purpose):** Give a latent-variable model an encoder that proposes likely codes, turn
  the intractable log-likelihood into a lower bound that can be trained by gradient descent, and
  find out what that bound rewards, what it costs, and when samples from the prior fall into holes.
- **Prerequisites (exact catalogue titles):** Generative Modelling: Density, Likelihood & Sampling;
  Backpropagation & Automatic Differentiation; Entropy, Cross-Entropy & KL Divergence;
  Autoencoders & Denoising Autoencoders (the module's preceding topic). Linked, not re-taught.
- **Outcomes:**
  1. Derive the ELBO by Jensen's inequality and by the KL gap, and state what the gap measures.
  2. Compute the closed-form KL between a diagonal Gaussian and the standard normal and use it in
     the reconstruction-minus-KL form of the ELBO.
  3. Explain why gradients cannot pass through a draw, and compare reparameterisation (pathwise)
     with score-function gradients by their variance.
  4. Train a VAE with an amortised encoder from scratch and with PyTorch, matching both on one state.
  5. Read the reconstruction/KL trade-off and the effect of β; diagnose posterior collapse.
  6. Estimate log p(x) by importance sampling with the encoder as proposal (IWAE bound) and compare
     it with the ELBO and an exact or library reference.
  7. Sample from the prior, measure fidelity and coverage, and locate holes where the prior has
     mass but the encoded data do not.
- **Sequence:** (1) continue the generative-modelling lesson's 60-minute commute: replace prior
  draws by a proposal q(z) and importance weights; (2) ELBO two ways and the gap; (3) reconstruction
  minus KL to the prior, Gaussian KL in closed form; (4) score-function versus pathwise gradients;
  (5) one encoder for every observation (amortisation gap); (6) a ring VAE from scratch and in
  PyTorch, with exact log p(x) by a grid; (7) the digits VAE of the autoencoder lesson's data;
  (8) β and the trade-off; (9) posterior collapse; (10) IWAE estimates of log p(x); (11) prior
  samples and holes; (12) deeper: real implementations and the module's next lessons.
- **Visual question and lab:** "How far is the bound from log p(x), and which part of the
  bound moves when the proposal changes?" Lab: move the mean and spread of q(z) for the 60-minute
  commute; the prior, the exact posterior, q, log p(x), the ELBO, the gap (KL to the posterior),
  the reconstruction term and the KL to the prior update together. Further labs: single-draw
  gradient estimates of both kinds; the digits code plane at four values of β with the prior, the
  encoded data and a decodable probe; the ring model's data-space density under four settings.
- **Practice:** Hand computations with changed numbers (Gaussian KL; Jensen gap from three
  weights; one pathwise and one score estimate), a diagnosis of a collapsed training log, the
  β/decoder-noise equivalence, an audit design for prior samples, and two programming extensions
  (an IWAE-trained ring model; a changed code width). Success: every number reproduced; diagnoses
  name the evidence that distinguishes the explanations.
- **Misconceptions:** the ELBO is the log-likelihood; a higher ELBO always means a better
  generator; the KL term is the "regulariser you can tune freely" without changing what is being
  bounded; reparameterisation changes the expectation; posterior collapse is only a decoder-capacity
  problem; a standard-Gaussian prior guarantees the code space has no holes; IWAE with large K is a
  free better training objective.
- **Sources:** Kingma & Welling 2013 (arXiv 1312.6114 v11); Rezende, Mohamed & Wierstra 2014
  (arXiv 1401.4082); Kingma & Welling 2019 (arXiv 1906.02691); Burda, Grosse & Salakhutdinov
  2015 (arXiv 1509.00519); a current reference, Torralba, Isola & Freeman, *Foundations of Computer
  Vision*, ch. 33 (visionbook.mit.edu); Bowman et al. 2015; Burgess et al. 2018 for β-VAE;
  Lucas et al. 2019; Hoffman & Johnson 2016; Cremer, Li & Duvenaud 2018; PyTorch distributions docs.
- **Review focus:** keep the β = 1 bound separate from β-weighted objectives when reporting nats;
  label which numbers are bounds and which are estimates; densities of 17-level pixel data are
  comparable between models, not probabilities.

Departures and decisions are listed below with the coverage map.

## Departures from the blueprint and decisions

- **Continuity with the prerequisites.** Section 1 opens on the exact model and number where the
  generative-modelling lesson's §5 stops (z ~ N(0,1), x | z ~ N(30e^{0.3z}, 2²), x = 60,
  log p(60) = −6.438, prior Monte Carlo mean log −7.632 at K = 100). `importance_traffic.py`
  replays that lesson's random stream (seed 11, x = 30 draws consumed first) and reproduces its four
  prior rows exactly before adding proposal rows. The digits use the autoencoder lesson's split
  (seed 0, 1,257/269/271), its 64 → 32 → 2 → 32 → 64 sizes and its off-the-data yardstick, so §11
  compares directly with that lesson's §8 sampling audit.
- **Three examples, bridged.** Commute (exact posterior; §1–5), ring (2-D data, 1-D code, exact
  log p(x) by grid; §6, §9, §10 check), digits (real data; §7–11). Each switch is announced in prose.
- **Vocabulary.** density, likelihood, sampling, latent variable/code, fidelity and coverage as in
  the prerequisites; "code" for z from §5 onward, with "latent" noted once.
- **Gaussian decoder with one learned noise scale** (not Bernoulli on [0,1] pixels): keeps the
  reconstruction term a real log density, so β = 1 numbers are bounds in nats and can be compared
  with scikit-learn's probabilistic PCA. The Bernoulli choice is described in §12 from the paper.
- **Collapse demonstrated two ways:** large β (digits β = 16, ring β = 4) and a large starting
  observation noise at β = 1 (ring), the latter tying to Lucas et al. 2019.
- **Honest negatives kept:** the β = 1 digits model overfits (train 16.70, validation 11.56, test
  9.09) and β = 4 has the better test ELBO; the ring β = 0.2 model has the best exact likelihood and
  the worst ELBO; IWAE on the digits has not converged at K = 5000 (ESS median 56, min 1).
- **Not covered, routed:** discrete codes and straight-through/score estimators beyond a mention
  (VQ-VAE, planned); hierarchical and conditional VAEs, learned priors (planned lesson);
  normalizing-flow posteriors (planned lesson); disentanglement metrics for β-VAE (not needed for
  the outcomes; only the objective and its capacity reading are taught); continuous Bernoulli
  (not verified from a source this session, so not stated).

## Canonical treatments read

1. Kingma & Welling (2013), *Auto-Encoding Variational Bayes*, arXiv 1312.6114 v11 (PDF text read
   18 Dec 2026): §2.1 problem scenario (intractable marginal/posterior); §2.2 eqs 1–3 (log p =
   KL(q‖p(z|x)) + L; L = E_q[−log q + log p(x,z)]; L = −KL(q‖p(z)) + E_q log p(x|z)); naive
   score-function estimator "exhibits very high variance ... impractical"; §2.3 SGVB eq. 6–8, "L
   can be set to 1 as long as the minibatch size M was large enough, e.g. M = 100"; recognition
   model / probabilistic encoder / decoder (§2.1, p. 3); §2.4 reparameterisation, location-scale,
   inverse CDF, composition; §3 VAE: prior N(0, I), Gaussian or Bernoulli decoder, eq. 10; §4
   wake-sleep does not optimise a bound; App. B Gaussian KL: −KL = ½Σ(1 + log σ² − μ² − σ²); App. D
   marginal-likelihood estimator reliable for < 5 latent dimensions; §5 Frey Face decoder means
   constrained to (0,1) by a sigmoid.
2. Kingma & Welling (2019), *An Introduction to Variational Autoencoders*, arXiv 1906.02691 (PDF
   text read): eq. 2.3 encoder outputs (μ, log σ); amortized inference (Gershman & Goodman 2014);
   §2.2 derivation "that avoids Jensen's inequality, providing greater insight about its
   tightness", eqs 2.5–2.12; §2.2.1 "Two for One"; §2.6 importance-sampled log p(x), L = 1 equals
   the ELBO, IWAE tighter with L, "notoriously bad scaling properties to high-dimensional latent
   spaces"; §2.8.1 stable equilibrium q ≈ p early in training, KL annealing (Bowman; Sønderby), free
   bits (Kingma et al. 2016), λ range; §2.8.2 blurriness from KL direction; §2.9.1 score function =
   likelihood ratio = REINFORCE; "bottlenecked by the scalar value log p(x,z)" vs "the much wider
   vector ∇z log p(x,z)"; Kucukelbir et al. two orders of magnitude; ch. 3 normalizing flows
   (Rezende & Mohamed 2015) as flexible posteriors.
3. Rezende, Mohamed & Wierstra (2014), arXiv 1401.4082 (PDF text read): §3.1 Gaussian
   backpropagation (Bonnet, Price); §4.1 free energy by Jensen, KL term analytic with full
   covariance (eq. 13), recognition model, "amortised inference"; App. E importance-sampled
   marginal likelihood (eq. 40).
4. Current reference: Torralba, Isola & Freeman, *Foundations of Computer Vision*, ch. 33
   (visionbook.mit.edu, HTML read 18 Dec 2026; page does not state a year): ELBO reached via Monte
   Carlo → importance sampling → variational inference and Jensen (eqs 33.3–33.11); probabilistic
   encoder; reparameterisation; KL "squashes" latents; autoencoder latents with "gaps and tendrils
   of density" vs VAE "tightly packed latent space". Used as the alternate explanation in Further
   learning and as the model for §1→§2 ordering.

Supporting papers read: Burda, Grosse & Salakhutdinov (2015) arXiv 1509.00519 (eq. 8–9 bound by
Jensen; theorem 1 log p ≥ L_{k+1} ≥ L_k, convergence if weights bounded; activity statistic
A_u = Cov_x(E_q[u]) > 10⁻²; IWAE learns more active units; tables 1–2). Bowman et al. (2015) arXiv
1511.06349 §3.1 (q set equal to prior, "little to no gradient signal passes between the two",
KL cost annealing, word dropout). Burgess et al. (2018) arXiv 1804.03599 §3 (β-VAE objective eq. 5,
"usually β > 1", capacity reading, citing Higgins et al. 2017; the Higgins OpenReview PDF could not
be fetched behind a browser check, so the objective is cited through Burgess). Lucas et al. (2019)
arXiv 1911.02469 (observation noise controls stability of collapsed stationary points; collapse
can occur for log marginal likelihood itself; linear VAE). Hoffman & Johnson (2016) "ELBO surgery"
(eqs 8, 11–12: average KL = KL(q_avg‖p) + I(n; z); I ≤ log N; suggestion of priors that meet q
halfway). Cremer, Li & Duvenaud (2018) arXiv 1801.03558 (abstract: recognition network vs family as
the source of divergence). PyTorch distributions docs 2.16 (score function with sample()/log_prob,
pathwise via rsample()). scikit-learn PCA docs 1.10.0 (score: average log-likelihood under
Tipping & Bishop probabilistic PCA); programs run with 1.7.2.

## Seven questions per concept (summary)

| Concept | Problem it answers | Mechanism / worked example | Why it works | Failure | Alternatives | Real implementations |
| --- | --- | --- | --- | --- | --- | --- |
| Importance sampling | prior draws miss the posterior (§1) | w = p(x,z)/q(z), 60-min commute table | unbiased for q > 0 where p(x,z) > 0 | q narrower than posterior → heavy weights (FlowCheck §1) | MCMC (KW13 App. D) | encoder as proposal (Rezende App. E) |
| ELBO by Jensen / KL gap | need a trainable log objective | five log-weights, −10.19 vs −6.83; table of six q | concavity; Bayes + KL ≥ 0 | loose bound (ring β = 0.2, IWAE digits) | IWAE L_K | one draw per example, M = 100 |
| Gaussian KL | estimate KL without draws | 2.2/0.25 → 3.3375 | Gaussian moments | — | MC KL (generic estimator A) | encoders output log σ² |
| Reparameterisation vs score | gradient through a draw | traffic: sd 19.1 vs 56.6; D = 100 → 26,730× | z = m + sε moves randomness out of params | no derivative for discrete z | score + baselines/control variates | rsample() |
| Amortisation | one optimisation per x is too slow | 8-tanh vs straight-line encoder; gap at 110 min | shared rule learned by SGD | amortisation gap, extrapolation | per-x optimisation, semi-amortised (not taught) | single encoder network |
| β / decoder noise | control rate vs distortion | β sweep table; λ = 2s² | weights two terms | β ≠ 1 is not a bound | free bits, annealing | MSE + λKL losses |
| Posterior collapse | code unused | β = 16 digits, ring s_x start 1 | local optimum (Lucas) | — | annealing, free bits, weaker decoder | KL per dim / active units |
| IWAE estimate | ELBO is only a bound | 8.94 → 13.97, ESS 56 | Burda thm 1 | high-dim scaling | AIS (not taught) | evaluation with K = 5000 |
| Holes | prior vs encoded data | 13.6% draws in holes, 31.6% vs 6.6% off | aggregate posterior ≠ prior | — | learned/hierarchical priors, latent diffusion | marginal KL diagnostic |

## Misconceptions and where they are met

- ELBO = log-likelihood: §2 (gap = KL), §9 (ring β = 0.2), §10.
- Higher ELBO ⇒ better model: §9 β = 0.2 paragraph, FlowCheck §10.
- Reparameterisation changes the expectation: §4 ("the expectation is unchanged").
- KL term only a tunable regulariser: §8 (β ≠ 1 is not a bound; β ↔ decoder noise), FlowCheck §8.
- Collapse is only a decoder-capacity problem: §9 (starting noise collapses a small decoder).
- N(0, I) prior means no holes: §11 FlowCheck and audit.
- Large-K IWAE is a free better objective: §10 last paragraph, practice 7.
- A single importance-weighted estimate is itself a bound: practice 2.

## Claim ledger (lesson numbers come from the programmes' saved stdout in public/learn-code/vae/)

| Claim | Source / check | Status |
| --- | --- | --- |
| Prior-draw rows reproduce the prerequisite (−114.122, −32.485, −7.632, −6.489) | importance_traffic.py vs generative-foundations latent_marginal.py.stdout.txt | identical |
| log p(60) = −6.438; posterior mean 2.276, sd 0.112 | vae_common grid; elbo_two_ways output | run |
| ELBO = log p − KL(q‖post) for six q | elbo_two_ways.py | run; draws vs grid within 0.03 |
| Gaussian KL formula | KW13 App. B; gaussian_kl.py vs torch kl_divergence | run, agree to 4 dp |
| Score sd 56.6 vs pathwise 19.1; D = 100 ratio 26,730 | gradient_estimators.py | run |
| exact dELBO/dm = 4.193 at (2.2, 0.25); optimum m ≈ 2.25 at s = 0.25 | grid finite difference and quadrature (author probe) | run |
| amortisation gaps (60: 0.0009 vs 0.0008; 110: 10.16) | amortised_encoder.py | run |
| NumPy/PyTorch ring agree (loss 10 dp, grads 2.8e-14) | vae_torch.py | run |
| ring ELBO −1.985 ≤ L10 −1.874 ≤ L1000 −1.842 ≤ exact −1.834 | vae_numpy.py | run |
| four ring runs (β = 1, 0.2, 4, s_x start 1) | vae_torch.py | run |
| digits β table, train/val/test ELBO | vae_digits.py | run |
| IWAE 8.94 → 13.97, ESS median 56; pPCA −0.46 / 16.72 | iwae_estimate.py | run |
| holes 13.6%; off 31.6% in holes vs 6.6%; marginal KL 0.504 | prior_audit.py | run |
| AE comparison numbers (5.6% off; 488 of 944 nearest 2; 0.0740 mean-image error) | autoencoders.jsx §5, §8 | quoted from published lesson |
| practice 7 reference (IWAE-trained ring exact −1.655, ELBO −5.49) | author run, scratch script not shipped (programs must not store practice answers) | run |
| β-VAE objective | Burgess et al. 2018 eq. 5 (Higgins 2017 not fetched) | read |
| free bits, KL annealing, stable equilibrium | KW2019 §2.8.1; Bowman §3.1 | read |
| collapse and observation noise | Lucas et al. 2019 §1–2 | read |
| ELBO surgery decomposition | Hoffman & Johnson 2016 eqs 11–12 | read |
| PCA.score = probabilistic PCA log-likelihood | sklearn 1.10.0 docs | read; run on 1.7.2 |
