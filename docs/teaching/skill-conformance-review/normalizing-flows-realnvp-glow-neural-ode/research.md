# Normalizing Flows (RealNVP, Glow, Neural ODE): research record

Topic id `normalizing-flows-realnvp-glow-neural-ode`, Generative Models module, section "Other
Generative Approaches", level advanced. New lesson, revision 1, full mode. Author record; not an
independent review. Sources read 22 December 2026.

## Drafted blueprint (no catalogue blueprint existed)

**Drafted by the lesson author** from the lesson-authoring skill, the primary sources below and the
coordinator's topic points, in the plan fields of `cross-domain-expansion.js`. No shared curriculum
file was edited.

- **Title / level / depth:** Normalizing Flows (RealNVP, Glow, Neural ODE); advanced; core.
- **Summary:** Build a generative model with an exact density from invertible layers, check it
  numerically, and measure what an exact likelihood does and does not say.
- **Prerequisites (exact catalogue titles):** Generative Modelling: Density, Likelihood & Sampling;
  Matrix Calculus & Jacobians; VAE & ELBO (for one comparison); Neural ODE & Continuous-Depth Models
  (linked for section 12, not required on a first pass).
- **Outcomes:** (1) derive the change-of-variables formula from a stretched interval and extend it to
  a Jacobian determinant and a chain; (2) run a coupling layer in both directions, read its
  log-determinant, explain masks; (3) train RealNVP by maximum likelihood and verify it by inversion
  error, an autograd determinant and a grid integral; (4) explain why a connected base cannot make
  separate pieces and what that costs; (5) dequantise and report bits per pixel; (6) compare a flow
  fairly with simpler densities and with a VAE's bound; (7) state what likelihood says about samples
  and about unfamiliar images; (8) explain actnorm, 1 x 1 convolution, squeeze and split;
  (9) say which direction of an autoregressive flow is slow; (10) replace the determinant by a trace.
- **Sequence:** the lesson's sections 1–13 in order.
- **Visual question and lab:** "How does a stack of coupling layers turn two crescents into one round
  cloud?" (LayersLab, live trained flow). Also StretchLab (interval width against height) and GapLab
  (slope of the exact map as two peaks separate).
- **Practice and success criterion:** seven tasks with changed numbers or a changed model; success is
  every number reproduced, and the shift-only flow's density ceiling predicted before running.
- **Misconceptions:** a flow's code can be smaller than the data; the networks inside a coupling layer
  must be invertible; more layers remove the bridge between pieces; an exact likelihood makes a good
  outlier detector; a better likelihood means better samples; log-densities at different pixel scales
  can be compared; every flow samples as fast as it scores.
- **Sources (URLs):** in the claim ledger.
- **Review focus:** log-determinant signs and directions; what is exact and what is a bound; honest
  baselines (linear layer, held-out real images); paired standard errors.

## Hurdle map with visual decisions

| Hurdle | Representation |
| --- | --- |
| Why density falls when a map stretches | StretchLab: equal shaded areas, live widths and heights |
| Determinant as area | AreaFigure: unit square to parallelogram |
| How the inverse avoids inverting s and t | CouplingFigure: both directions drawn alike |
| Why the determinant is a sum | JacobianFigure: three patterns; printed 6 x 6 matrix |
| What a stack does | LayersLab: grid, points, probe and running sum |
| Is the density right? | DensityFigure beside the known truth; grid sums in the output |
| Topology | GapLab, PiecesFigure |
| Dequantisation | DequantiseFigure: spikes to flat steps with equal areas |
| Likelihood against samples and detection | SamplesFigure, StrangeFigure, tables |
| Space for channels; early exit | SqueezeFigure, MultiScaleFigure |

## What standard treatments cover, and choices made here

- Covered: change of variables, coupling, masks, multi-scale design, Glow's three layers, MAF/IAF,
  continuous flows and the trace estimator, dequantisation, topology, out-of-distribution scores.
- Left out or only named: spline and residual flows, flows on manifolds, conditional flows, VAE-flow
  hybrids beyond IAF, RealNVP's batch-normalisation determinant.
- Departures: (a) the digit flow starts with a per-pixel histogram layer in place of RealNVP's logit,
  so that the untrained flow equals the per-pixel baseline; the lesson says so. (b) A linear layer is
  added as a baseline, because the MAF paper shows a Gaussian rivals deep flows on MNIST. (c) The
  Neural ODE lesson owns the derivation of the instantaneous change of variables; here it is
  motivated from small steps, used to train a two-dimensional continuous flow, and linked.
- Notation: z is noise, x data, f: x to z (as in RealNVP). The review and MAF call the base u.

## Coverage of the coordinator's topic points

| Point | Where |
| --- | --- |
| stretched interval to determinant, by hand | 1, 2 |
| invertible and cheap determinant | 3 |
| coupling, triangular Jacobian by hand, masks, permutations | 4 |
| Glow: actnorm, 1 x 1 convolution, multi-scale split | 10 |
| autoregressive flows, slow direction | 11 |
| continuous flows, trace estimator | 12 |
| dequantisation | 7 |
| topology limits | 6 |
| likelihood against sample quality; out-of-distribution failures | 8, 9 |
| RealNVP on 2-D toys and the digits; inversion error; grid integral | 5, 6, 8 |
| VAE bound and per-pixel baseline on the same split and noise | 8 |

## Claim ledger

| Claim | Source and place read |
| --- | --- |
| Coupling layer, inverse, triangular Jacobian, masks, squeeze and split, logit start | RealNVP, https://arxiv.org/abs/1605.08803, eq. 2–16, sections 3.4–3.7, 4.1; Table 1 (3.49, 4.28, 3.98) |
| Additive coupling, unit determinant, final scaling | NICE, https://arxiv.org/abs/1410.8516 |
| Actnorm, 1 x 1 convolution, LU, zero start, 7% cost, 3.35/4.09/3.81 | Glow, https://arxiv.org/abs/1807.03039 (HTML copy), sections 3, 5, Table 2 |
| MAF one pass density, D pass sampling; coupling special case; 2.01, 1.93, 2.02 on MNIST | MAF, https://arxiv.org/abs/1705.07057, sections 3.2–3.3, Table 7 |
| IAF for posteriors | https://arxiv.org/abs/1606.04934 |
| Dequantisation bound; likelihood and sample quality largely independent | Theis et al., https://arxiv.org/abs/1511.01844, section 3 |
| Variational dequantisation is the largest ablation loss; 3.08/3.86/3.69 | Flow++, https://arxiv.org/abs/1902.00275, Tables 1–2 (ablation models not converged) |
| Supports not homeomorphic: bi-Lipschitz constant must diverge | Cornish et al., https://arxiv.org/abs/1909.13833, Theorem 2.1 |
| Exploding inverses in trained flows | Behrmann et al., https://arxiv.org/abs/2006.09347 |
| Flows trained on CIFAR-10 score SVHN higher; local pixel correlations | https://arxiv.org/abs/1810.09136; https://arxiv.org/abs/2006.08545 |
| Trace estimator, one probe per solve | FFJORD, https://arxiv.org/abs/1810.01367 |
| Base and target homeomorphic; bridges; definitions | Review, https://arxiv.org/abs/1912.02762, sections 2.1, 5.5 |
| TarFlow 2.99 bits/dim; noise, denoising, guidance | https://arxiv.org/abs/2412.06329, Table 2 |
| Boltzmann generators: invertible network, weights exp(-u)/p, reweighted averages | https://arxiv.org/abs/1812.01729, main-text section "Boltzmann Generators"; Methods eqs. 15, 16 (read as HTML at ar5iv) |
| Direction of `log_abs_det_jacobian` | https://docs.pytorch.org/docs/2.6/distributions.html, and run locally |
| Teacher and student speech example | CS236 notes, https://deepgenerativemodels.github.io/notes/flow/ |
