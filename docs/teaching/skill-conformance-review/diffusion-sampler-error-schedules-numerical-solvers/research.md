# Diffusion Sampler Error, Schedules & Numerical Solvers: research record

Topic id `diffusion-sampler-error-schedules-numerical-solvers`, Generative Models module, section
"Diffusion Sampling Numerics". New lesson, revision 1, full mode. Author record; not an independent
review. Web sources read 23 December 2026.

## Blueprint

The catalogue blueprint in `src/learn/data/curriculum/cross-domain-expansion.js` is the minimum scope
and is met as follows.

| Blueprint item | Where |
| --- | --- |
| Compare solver and schedule effects under a fixed model | §§3, 5, 6 (lab), 10 |
| Measure quality versus function evaluations | §3 figure, §6 lab, §8, §10; closeness to the reference and quality against data kept apart (§10 item 6) |
| Freeze a toy model | §3, `train_net.py` |
| Trace one integration step | §6 "One step by hand", practice 3 |
| Change grid and solver | §5, §6 lab |
| Separate stochastic and deterministic trajectories | §2 (updates and signs), §7, second lab |
| Fine-step reference | §3 (checked by doubling), §10 (checked with a second solver) |
| Visual: trajectory and error plot, weights and starting noise fixed | `SamplerLab` |
| Practice: benchmark two samplers | practice 9, report items separated |
| Misconceptions: more steps, solver order | §3 (floor at the model error), §4 |
| Review focus: conventions and endpoint singularities | §2 table and signs; §5 "The low end", "The high end" |

Prerequisites (exact catalogue titles): "Diffusion Forward/Reverse Processes & DDIM Sampling",
"Ordinary Differential Equations & Linear Systems". Helpful: "Score-Based Models & SDEs".

## Overlap: what the published lessons teach, and what is left to them

All read in full in the source files on 23 December 2026.

| Lesson | Teaches | Decision here |
| --- | --- | --- |
| DDIM (`ddim.jsx`) | DDIM family, step sweep, quantile map (§5), DDIM as Euler in ρ (§7), library spacing | Linked for the quantile map and Euler = DDIM. New: other solvers, order, grids, split of errors |
| Score-based models & SDEs (`score-sde.jsx`) | Reverse SDE, Euler–Maruyama, flow ODE, three error sources switched off in turn with W1 (§8), family of noise sizes (§11) | Linked. New: the same sources as signed per-sample differences with a coupled start, measured for a trained model |
| Flow matching (`flow-matching.jsx`) | Straight paths, Euler halving, shift | Conversion row and link only |
| Consistency (`consistency.jsx`) | σ convention, Heun's step, Karras grid as given, Euler/Heun by steps | Same convention; Heun not re-derived. New: why the grid, Heun's weight on its second guess, equal calls |
| CFG (`cfg.jsx`) | Guidance, tilt mismatch, thresholding (§6) | Linked. New: solver error as a function of scale with exact predictions |
| ODEs (`ordinary-differential-equations-linear-systems.jsx`) | Local/global error proof (§10), stiffness (§11), exact update with held input (§8) | Linked for the proof. New: measuring an order and four ways it breaks; the exponential step for a denoiser |
| Itô/SDE (`ito-…jsx`) | Euler–Maruyama, grouped increments (§7), strong/weak error (§8) | Linked. New: grouping rule for the ancestral step; reverse-time sampler |
| Neural ODE | Adaptive steps | Not used |

## Concept map

| Idea | Figure or lab | Programme | Practice |
| --- | --- | --- | --- |
| Three errors | `PathFigure`, `SplitFigure`, `FloorFigure` | `three_errors.py` | 1 |
| Conventions | conversion table | – | 5 |
| Order and its limits | `OrderFigure` | `measure_order.py` | 2 |
| Grids and ends | `GridFigure`, `SamplerLab` | `grids_and_ends.py` | 8 |
| Exponential step, 2S, 2M | `HoldFigure`, `SamplerLab` | `samplers.py` | 3, 7 |
| Equal calls | `SamplerLab` | `three_errors.py`, `choose_sampler.py` | 4, 9 |
| Churn | `ChurnFigure` | `churn.py` | 6 |
| Coupled noise | `CouplingLab` | `coupled_noise.py` | 6 |
| Guidance | `GuidanceFigure`, `SamplerLab` | `guidance_stiffness.py` | 4 |
| Procedure | – | `choose_sampler.py` | 9 |

## Claim ledger

arXiv papers were read as ar5iv HTML through a fetch tool that returns extracts, not in full.

| Claim | Source |
| --- | --- |
| Grid formula; ρ = 3 nearly equalises step error, 5–10 better for images; churn, cap √2 − 1; churn hurt CIFAR-10 and helped ImageNet-64 with the improved training | Karras et al. 2206.00364, eq. 5, Algorithms 1–2, §4, §5 |
| Exact solution with the data prediction; 2S, 2M; order 2 under smoothness, Lipschitz, h_max = O(1/M), bounded step ratios; first order = DDIM; uniform t preferred; guidance destabilises high order | Lu et al. 2211.01095, Prop. 4.1, Algorithms 1–2, Prop. A.1, §§3, 7 |
| Exact solution in log-SNR, order theorem | Lu et al. 2206.00927, Prop. 3.1, Thm 3.2 |
| Fitting versus discretisation error; exponential integrator; extrapolation | Zhang & Chen 2204.13902 |
| Reverse SDE and flow ODE | Song et al. 2011.13456, eqs 6, 9, 13. The update signs in §2 are derived from these with f = 0, dt < 0 and g²|dt| = δ. Appendices D and E were outside the extract |
| ODE wins at few calls, SDE at many; contraction against step error | Xu et al. 2306.14878, Theorems 1–2 |
| √ᾱ_T = 0.068265 (Stable Diffusion), 0.006353 (linear), so σ_max = 14.6 and 157.4; zero terminal SNR; ε fails, v works; spacing table | Lin et al. 2305.08891 |
| Grouped increments; EM strong ½, weak 1 for smooth functions; sampling error | Higham 2001, §§4–6 (PDF text read) |
| Strong order 1 when the noise coefficient does not depend on x (Milstein's correction vanishes) | Follows from the Itô lesson's Milstein step; measured in `coupled_noise.py` |
| Grid optimisation helps most at few steps | Sabour et al. 2404.14507 |
| UniPC | Zhao et al. 2302.04867; named only, known from its abstract |
| Scheduler defaults, rounding of Karras timesteps, `lower_order_final` below 15 steps, second order for guidance | diffusers docs v0.43 and installed source v0.35.2 |

## Topic-note dispositions

The note has one open entry with two parts.

1. **Explicit coupling: applied.** §7 "Comparing random runs", `CouplingLab` and `coupled_noise.py`
   fix the random path as well as the start. Fine increments are grouped into coarse ones with the rule that
   belongs to each solver: a plain sum for Euler–Maruyama, weights σ′²/σ_j² for the ancestral step.
2. **Error targets: applied.** Path error and distribution error are separate; the statistic
   (mean of x², exact 0.7970), its bias and its Monte Carlo standard error are printed. The text says
   that smooth-function guarantees do not cover the share in one bump or FID, that equal marginals do
   not mean equal paths (§2), and that a fine run is not exact (§3).

## Departures and refinements

- **Kinks.** The topic points suggest that non-smooth networks break the order. Measured: ReLU corners
  leave orders 1 and 2 intact and cap order 4 at 2 (both measured). The lesson says that, and adds a network with
  jumps in the noise level.
- **Root-mean-square error.** It hides the order because single samples change bump. Added as a
  first break, since a learner's own order test would meet it.
- **Guidance and stiffness.** The slope of D − x stops steepening at about −2.5 while the solver error
  keeps growing. The lesson therefore does not blame stiffness alone; it reports the growth in the
  reach and speed of the guess, which fits the failure of extrapolation but was not isolated as its cause.
- **Zero terminal SNR** is explained by calculation; no model was retrained.
- **Churn cases.** Fault sizes were chosen after trying a smaller one (+0.1 at levels 1 to 4) that did
  not stand out; that case is kept in the table and discussed.
- Third-order solvers, adaptive steps and image experiments are left out: the first two add no new
  idea here, and the third would need downloads.
