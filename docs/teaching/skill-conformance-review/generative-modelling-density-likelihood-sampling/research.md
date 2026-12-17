# Generative Modelling: Density, Likelihood & Sampling — research record and claim ledger

Revision 1, 17 December 2026. Full mode, new lesson from the planned blueprint in
`src/learn/data/curriculum/cross-domain-expansion.js` ("generative-models", section
"Generative Objectives & Sampling Foundations"). Topic id
`generative-modelling-density-likelihood-sampling`.

## Scope and design decisions

- **Learner and prerequisites.** Probability Distributions & Bayes' Theorem and Maximum Likelihood
  & MAP Estimation (both published, math-foundations). The MLE lesson's notation is kept: θ for
  parameters, likelihood as a function of parameters with data fixed, the n-denominator normal
  fit. Entropy, Cross-Entropy & KL Divergence is linked as helpful, with the needed parts
  restated in sections 3 and 7.
- **Anchor.** A town's commute survey (minutes only) serving two teams: planning (evaluate a
  density) and simulation (sample). One running example through every section; the hidden route
  is the latent variable; a continuous "traffic level" variant shows an intractable marginal.
- **Data.** The caller asked for a tiny 1-D distribution made for the lesson and nothing
  downloaded. The skill's real-data rule is therefore departed from deliberately: a known
  generating process (three-route mixture, weights 0.5/0.3/0.2, means 18/34/52, sds 3/4/5 min)
  lets every model be compared with the truth, which real data cannot offer. Recorded in
  `public/learn-code/generative-foundations/data-provenance.md` and in the lesson (section 1).
- **Vocabulary fixed for later GAN/AE/VAE lessons.** density (probability per unit of x),
  likelihood / held-out log-likelihood (average log density on held-out data, nats), sampling
  (fixed function from random numbers to data; ancestral and inverse-CDF), latent variable
  (part of the model, never observed), marginal (sum/integral over the latent), latent inference
  (posterior p(z | x)), fidelity (improved precision) and coverage (improved recall), forward
  and reverse KL.
- **Ordering note.** The catalogue places this section last in the Generative Models module,
  after GAN/VAE/diffusion. The lesson is written as the foundation those lessons build on; the
  catalogue order was not changed (out of scope). Suggest the coordinator consider moving the
  section first.
- **Title.** Kept: the lesson delivers density, likelihood and sampling, plus latent variables
  and fidelity/coverage which the blueprint sequence and practice already require.

## Canonical treatments read

1. Stanford CS236 course notes (Ermon et al.), deepgenerativemodels.github.io/notes: introduction
   (three queries: density estimation, sampling, representation learning), autoregressive
   (MLE = minimising KL(p_data || p_θ); density evaluation parallel, sampling sequential), VAE
   (marginal intractable; Monte Carlo gradient estimates high variance; ELBO), flows
   (tractable marginal likelihood; MAF sampling sequential, IAF likelihood slow; same-dimension
   continuous variables and absolute Jacobian determinant).
2. Goodfellow, NIPS 2016 GAN tutorial (ar5iv HTML): section 2.1 (MLE as minimising KL from data
   to model), figure 9 taxonomy (explicit tractable, explicit approximate via variational or
   Markov chain, implicit), section 3.2.5 and figure 14 (forward KL averages modes, reverse KL
   picks one; JS "somewhat more similar" to reverse; few-mode GAN behaviour likely a training
   defect).
3. Theis, van den Oord & Bethge, ICLR 2016 (PDF text extracted locally): section 3.2.
4. Murphy, Probabilistic Machine Learning: Advanced Topics, ch. 20 — the free draft exists
   (probml.github.io/pml-book/book2) but its chapter text was not read here; it is not cited.

Coverage map from these: three operations (core, sections 1/4/5); density units (core, 2);
held-out likelihood, units, bits per dimension (core, 3); memorisation (core, 3); ancestral and
inverse-CDF sampling (core, 4); latent marginal, posterior, intractability, Monte Carlo variance
and Jensen bias (core/deeper, 5); tractability by family (core table, 5); change of variables
(deeper branch, 5); fidelity/coverage, Theis constructions, metric limits (core, 6); forward vs
reverse KL, MLE equivalence (core, 7); library bridge (core, 8). Routed elsewhere: ELBO and
importance-weighted bounds (VAE lesson), Jacobian determinants in many dimensions (flows lesson),
FID/IS and feature spaces (evaluation-metrics lesson), GAN objectives (GAN and f-divergence
lessons), diffusion likelihoods (diffusion lessons; no claim made). Omitted: typicality/annulus
geometry of high-dimensional Gaussians beyond one warning sentence with the Nalisnick et al.
citation.

## Misconceptions met in the lesson

| Misconception | Where corrected |
| --- | --- |
| A density value is a probability; a density above 1 is an error | section 2 (hours conversion), practice 1 |
| High density at a point means high probability mass | section 2 spike/bump figure |
| Training log-likelihood measures model quality | section 3 kernel-width figure |
| Log-likelihoods compare across units/datasets | section 3 limits paragraph, practice 7 |
| Good samples imply good likelihood, and vice versa | section 6 copy machine and 1% model |
| Being able to sample means being able to evaluate the density | sections 1, 4, family table |
| The latent class that produced a point is the most probable one | section 5 posterior figure caption (41.17-minute train sample) |
| Fidelity/coverage counts are exact | section 6 limits paragraph; practice 5 outlier |
| MLE and "mode seeking" are the same thing | section 7 lab |

## Claim ledger (pages read 17 December 2026)

| Claim in lesson | Source and locator | Verified |
| --- | --- | --- |
| Lookup table of training images: convincing samples, poor held-out log-likelihood | Theis et al. 2016, §3.2 "Poor log-likelihood and great samples" | Read in extracted PDF text |
| log[0.01p + 0.99q] ≥ log p − log 100 ≈ 4.61 nats; CIFAR-10 differences "in the thousands" | Theis et al. 2016, §3.2, eq. 12 | Read; also recomputed numerically (0.990 nats lost on our data) |
| Likelihood and sample appearance "largely independent" in high dimensions | Theis et al. 2016 abstract and §3.2 | Read |
| Improved precision/recall: hypersphere radius = distance to k-th neighbour; precision = generated inside real manifold; recall = real inside generated; k = 3 | Kynkäänniemi et al., NeurIPS 2019, §2 (arxiv.org/html/1904.06991) | Read |
| Precision/recall for distributions separate quality and coverage | Sajjadi et al., NeurIPS 2018, abstract | Read abstract |
| P/R not robust to outliers; density and coverage proposed | Naeem et al., ICML 2020, abstract | Read abstract |
| MLE = minimising KL(p_data ‖ p_model); taxonomy; KL direction; JS more like reverse; few modes from training | Goodfellow 2016 tutorial §2.1, §2.2–2.4, §3.2.5, fig. 14 | Read (ar5iv) |
| GAN: no Markov chains for training or generation | Goodfellow et al. 2014 abstract | Read |
| VAE targets continuous latents with intractable posteriors | Kingma & Welling 2013 abstract | Read |
| Normalizing flow: simple density transformed by invertible maps | Rezende & Mohamed, ICML 2015 abstract | Read |
| Flows/VAEs/PixelCNNs trained on CIFAR-10 give SVHN higher likelihood | Nalisnick et al., ICLR 2019 abstract | Read |
| Autoregressive: density evaluation parallel, sampling sequential | CS236 autoregressive notes | Read |
| VAE marginal intractable; MC gradient high variance; ELBO | CS236 VAE notes | Read |
| Flows tractable marginal; MAF sampling sequential, IAF likelihood slow | CS236 flow notes | Read (used for the family-table caveat) |
| Density is probability per unit length; can exceed 1; P(x<X≤x+δ) ≈ f(x)δ | probabilitycourse.com ch. 4.1.1 (Pishro-Nik) | Read |
| GaussianMixture.score is the per-sample average; sample returns (X, labels); covariances_ shape (n_components, n_features, n_features) for full | scikit-learn docs (1.10) | Read; behaviour run locally with 1.7.2 (labels grouped by component observed in output) |
| KernelDensity.score_samples normalised log density; score is the total | scikit-learn docs (1.10) | Read; run locally (−308.03 total, −3.850 mean) |
| Energy-based models: density known up to a constant, Markov-chain sampling | Goodfellow tutorial taxonomy (Markov-chain approximate branch; Boltzmann machines) | Read; the lesson's EBM row is phrased at that level only |

Every number in prose, captions, tables and readouts comes from a programme output in
`public/learn-code/generative-foundations/*.stdout.txt` or from the browser model
(`src/learn/data/genfound-model.js`), which was compared with the Python programmes
(held-out log-likelihood, fidelity, coverage at four settings; KL values at three fits;
posterior at 41.2 min) and agrees to the printed precision.

## Further-learning resources reviewed

CS236 notes (pages read), Theis et al. (PDF text read), Kynkäänniemi et al. (HTML section 2
read), Goodfellow tutorial (sections 2 and 3.2.5 read), probabilitycourse.com PDF page (read).
No video was watched; none is recommended.
