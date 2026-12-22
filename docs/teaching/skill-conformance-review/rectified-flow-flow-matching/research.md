# Rectified Flow & Flow Matching: research record

Topic id `rectified-flow-flow-matching`, Generative Models module, section "Diffusion Models", level
advanced, sixth topic of its section (after `classifier-free-guidance-cfg`; next
`consistency-models-distillation`, planned and written in parallel). New lesson, revision 1, full
mode. Author record; not an independent review. Sources read 18 December 2026 unless stated.

## Blueprint (drafted here; no catalogue blueprint exists)

I drafted this blueprint: the catalogue (`track-definitions.js`) lists only the title and level,
and the shared curriculum files were not edited. It uses the plan fields of
`src/learn/data/curriculum/cross-domain-expansion.js`
(`plan(title, level, summary, prerequisites, outcomes, sequence, visual, practice, misconceptions,
sources, depth, reviewFocus)`). A coordinator may copy it into the catalogue.

- **Summary.** Train a velocity network by regression on straight lines between noise and data
  (conditional flow matching), generate by solving the ODE, explain why crossing pair paths make
  the learned flow curved, relate the flow to diffusion's probability-flow ODE and DDIM, and
  straighten it for one- or few-step sampling by changing the pairs: reflow (rectified flow) and
  minibatch optimal-transport pairing.
- **Prerequisites** (exact catalogue titles):
  - "Score-Based Models & SDEs" (§7 probability-flow ODE, §8 error sources, §2 DSM optimum,
    Tweedie);
  - "Diffusion Forward/Reverse Processes & DDIM Sampling" (§5 deterministic map, §7 Euler step in
    ρ coordinates);
  - "Neural ODE & Continuous-Depth Models" (§1 Euler, §8 instantaneous change of variables, §9
    the straight-path target and conditional mean).
  Linked as helpful: "Denoising Diffusion Probabilistic Models (DDPM)" (data and digits),
  "Classifier-Free Guidance (CFG)" (guidance on a velocity).
- **Outcomes.**
  1. Write the straight path x_t = (1 − t) z + t x and its velocity, and translate between this
     lesson's time convention and the DDPM/score-SDE and diffusers/SD3 conventions.
  2. Explain why crossing pair paths force the field to output the conditional mean velocity, and
     state the marginal-preservation result with its conditions.
  3. Derive why L_CFM = L_FM + const and read a training log accordingly; implement training.
  4. Sample with Euler steps and an adaptive solver; explain why one Euler step lands on the data
     mean.
  5. Convert between velocity, noise guess and score on the straight path; show the Euler step is
     a DDIM step.
  6. Explain reflow and minibatch OT pairing, their costs, transport cost and straightness, and
     state the condition of the reflow theorems: the exact average field of the current pairs and a
     unique ODE solution solved exactly; a trained network with finite steps meets it only
     approximately.
  7. Run diffusers' FlowMatchEulerDiscreteScheduler with a model trained in another convention.
- **Sequence.** Straight pair path and convention → crossing paths, conditional mean, marginal
  field, why it transports → CFM loss = FM loss + const, pipeline, training → Euler sampling, the
  one-step spike, adaptive solver, quantile map, network error → diffusion view: Tweedie,
  velocity–score conversion, VP path = PF-ODE, Euler = DDIM → reflow, rectify figure,
  transport-cost and straightness theorems → minibatch OT in 2-D, three-way comparison → digits
  with reflow → diffusers bridge → deeper: other paths, logit-normal weighting, InstaFlow,
  consistency, guidance.
- **Visual.** Type: "straight-path field and step-count explorer". Question: "Which velocity
  must the field give where pair paths cross, and how many Euler steps does the resulting flow,
  or the flow of rectified pairs, need?" Interaction: choose a time and a position and see the
  pairs crossing there, their velocity distribution and the average; choose the pairs (independent
  or rectified) and the number of Euler steps and compare Euler polylines with the exact paths and
  the histogram of 4,000 samples with the data. Further labs: minibatch-OT pairing in the plane
  (batch size); saved 2-D runs (1-rectified, minibatch OT, 2-rectified × steps); saved digits
  (1- and 2-rectified × steps). Figures: one pair and many pairs in the (t, x) plane; three time
  conventions; six paths crossing at a point with their velocities and the average; training and
  sampling pipeline with a traced example; independent pairs / flow / rectified pairs (Liu et
  al.'s canonical rewiring picture).
- **Practice.** Task: a pair in two conventions; the best velocity at a crossing; reading a
  training log; two Euler steps; score to velocity; a misconfigured diffusers run; reflow with a
  trained network; a curved flow between two normals. Success: every number reproduced; each
  diagnosis names the cause and the fix; the deeper tasks report checks and a noise floor.
- **Misconceptions.** (a) Straight training paths give straight generated paths (§4, §6).
  (b) The pair loss should go to zero (§3, practice 3). (c) One Euler step of a flow-matching
  model gives samples (§4: it gives the mean). (d) Flow matching is unrelated to diffusion (§5).
  (e) Reflow is free (§6–8: generation cost, inherited error). (f) Minibatch OT gives the exact OT
  map (§7). (g) diffusers' model output is our velocity and its timestep our t (§9, practice 6).
  (h) A step schedule is a property of the method (§9 shift result).
- **Sources.**
  - Lipman et al. 2023: https://arxiv.org/abs/2210.02747
  - Liu, Gong & Liu 2023: https://arxiv.org/abs/2209.03003
  - Albergo & Vanden-Eijnden 2023: https://arxiv.org/abs/2209.15571
  - Tong et al. 2024: https://arxiv.org/abs/2302.00482
  - Esser et al. 2024: https://arxiv.org/abs/2403.03206
  - Liu et al. 2024 (InstaFlow): https://arxiv.org/abs/2309.06380
  - Lipman et al. 2024 (guide): https://arxiv.org/abs/2412.06264
  - Holderrieth & Erives: https://arxiv.org/abs/2506.02070
  - Diffusion Meets Flow Matching (blog): https://diffusionflow.github.io/
  - diffusers FlowMatchEulerDiscreteScheduler: https://huggingface.co/docs/diffusers/api/schedulers/flow_match_euler_discrete
  - SciPy linear_sum_assignment / solve_ivp
- **Depth.** core with a deeper section.
- **Review focus.** Time direction (t = 0 noise, t = 1 data here; DDPM/score-SDE opposite;
  diffusers σ = 1 − t, output = −velocity); one symbol per meaning (z noise end, x data end, x_t
  point on a path, u_t marginal field, v_θ network, no x_0/x_1); conditions on the transport
  theorem and on the reflow theorems (exact field of the current pairs, exact unique ODE solution); noise-floor wording for every comparison; consistency models linked as planned.

## Scope source and departures

Coordinator scope: next Generative Models topic in reader order; build on DDPM, DDIM (§5, §7),
score-SDE (PF-ODE, error sources) and Neural ODE §9 by link; consistency models planned, linked
without anchor; CPU toys only.

Decisions:

- **Convention.** Lipman/Liu time (t = 0 noise), stated with a figure and a translation sentence;
  endpoints named z (noise) and x (data) rather than x₀/x₁ because x₀ is the data in the DDPM
  lesson. diffusers mapping σ = 1 − t, output = −v.
- **Running example.** The two-bump data: within each bump (x − z, x_t) is jointly normal, so the
  marginal velocity, the pair-velocity distribution at a point, the score of p_t and the
  quantile map are exact. The 1-D rectified flow is the quantile map, and the 2-rectified field on
  exact pairs is exactly straight; the lesson states that this is a one-dimensional fact.
- **Second fixture.** Eight Gaussian clusters on a circle (radius 2.5, sd 0.25) for pairing and
  reflow, because in 1-D rectified and OT pairings coincide and nothing crosses after reflow.
- **Neural ODE §9** already teaches the straight-path target and the conditional-mean split; this
  lesson links it and does not re-derive the two-pair example.
- **No library flow-matching package run.** torchdiffeq, torchcfm and Meta's flow_matching are not
  installed; nothing was installed. The library route is diffusers' FlowMatchEulerDiscreteScheduler
  (installed, 0.35.2, no weights needed) plus SciPy's solve_ivp; the guide's package is mentioned
  as not run.
- **Digits output labels changed once.** The first run printed "1 Euler steps"; the label format
  was changed and the programme rerun; the shown output is from the second run, and the JSON is
  byte-identical between the runs (checked).

Topic notes: no destination note exists for this topic. The Neural ODE lesson's §9 routes "full
from-scratch and library implementations, couplings, schedules, generative fits and evaluation" here;
all are taught (§3, §6–9). No new note was needed; nothing found here belongs to another owner
beyond links (consistency models, DiT named).

## Canonical treatments and coverage check

1. **Lipman, Chen, Ben-Hamu, Nickel & Le, arXiv 2210.02747v2** (abstract page and HTML read):
   eq. 5 FM loss; eq. 8 marginal field as integral of conditional fields; Theorem 1 (marginal field
   generates p_t); eq. 9 CFM, Theorem 2 identical gradients; Theorem 3 Gaussian paths u_t(x|x₁) =
   σ′/σ (x − μ) + μ′; eqs. 18–19 VP path, field coincides with the probability-flow field
   (appendix D); eqs. 20–23 OT path μ_t = t x₁, σ_t = 1 − (1 − σ_min)t, target x₁ − (1 − σ_min)x₀;
   t = 0 noise; dopri5 at 1e-5; Table 1 (CIFAR-10 FID 6.35, NFE 142 for FM w/ OT; not quoted).
2. **Liu, Gong & Liu, arXiv 2209.03003** (abstract and HTML first 100k characters read): eq. 1
   regression on X₁ − X₀ along tX₁ + (1 − t)X₀; §2.1 ODE paths cannot cross, rewiring (Fig. 2);
   Algorithm 1 reflow; Theorem 3.3 marginals preserved; Theorem 3.5 convex transport costs do not
   increase; eq. 3 straightness S, Theorem 3.7 O(1/K) bound; §2.2 distillation T̂(z₀) = z₀ + v(z₀,0),
   last stage only; X₀ ∼ π₀ noise. The experiments section was not read; no experimental number
   from it is quoted.
3. **Albergo & Vanden-Eijnden, arXiv 2209.15571** (abstract page): quadratic velocity loss for an
   interpolating density, no backpropagation through solvers, link to OT and diffusion.
4. **Tong et al., arXiv 2302.00482v4** (abstract and HTML first 100k): eqs. 14–15 I-CFM target
   x₁ − x₀; eq. 17 OT-CFM coupling; minibatch approximation "incurs an error"; Proposition 3.4;
   "requires surprisingly small batches"; conclusion: minibatch OT "can incur error in high
   dimensions"; no Gaussian source required (abstract); Table 2 NPE on 2-D (not quoted).
5. **Esser et al., arXiv 2403.03206** (abstract and HTML first 100k): eq. 13 convention t = 0 data;
   eq. 19 logit-normal; Table 1 rf/lognorm(0.00, 1.00) best average rank 1.54 (rf/lognorm(0.50,
   0.60) first in the 50-step subset — the lesson says "ranked best on average"); eq. 23 shift,
   α = 3.0 at 1024²; weighting w_t^π = t/(1 − t) π(t). Their direction of the shift (more steps
   near noise at high resolution) is stated in the lesson as their finding for images.
6. **InstaFlow, arXiv 2309.06380** (abstract): reflow + distillation on SD; FID 23.3 MS COCO
   2017-5k; 199 A100 GPU days.
7. **Flow Matching Guide and Code, arXiv 2412.06264** (abstract): review with a PyTorch package
   and examples including image and text generation; the abstract page does not name the package,
   so the lesson does not name it either; not installed, not run.
8. **Holderrieth & Erives, arXiv 2506.02070v3**: as recorded in the score-SDE research record;
   data at t = 1, same as this lesson.
9. **Diffusion Meets Flow Matching blog** (page read; authors and date not shown on the extracted
   text, so the lesson cites the title only): DDIM sampler == flow-matching Euler sampler; FM
   weighting relation; "only straight for a model predicting a single point".
10. **diffusers FlowMatchEulerDiscreteScheduler** docs page (v0.43.0) and local 0.35.2 source read
    with `inspect`: defaults num_train_timesteps 1000, shift 1.0; set_timesteps linspace from
    σ_max = 1 to σ_min = 1/1000 then appends 0; shift σ ↦ shift σ / (1 + (shift − 1) σ);
    scale_noise σ·noise + (1 − σ)·sample; step prev = sample + (σ_next − σ)·output; integer
    timesteps rejected.

Coverage map:

- Core: straight path and velocity; three conventions; crossing paths and conditional mean;
  marginal field; transport argument with conditions (Thm 1 / Thm 3.3); CFM = FM + const (Thm 2);
  simulation-free training; pipeline; exact 1-D field; training and its error in sparse regions;
  Euler sampling; one-step spike at the mean; adaptive RK45; quantile map; network error vs steps;
  Tweedie and velocity–score conversion; VP path gives the PF-ODE; Euler = DDIM; reflow,
  rectified pairs, transport-cost theorem, straightness and its decay; reflow costs; minibatch OT
  and its limits; 2-D comparison; digits with reflow; diffusers bridge (convention, timestep, grid
  quirk, shift).
- Deeper (§10): Gaussian paths and σ_min target, stochastic interpolants, non-Gaussian source and
  translation, stochastic sampling via the score, logit-normal weighting, InstaFlow and
  distillation, consistency models (planned), SD3 and guidance on velocities.
- Elsewhere: consistency distillation (planned lesson), DiT architecture (later lesson), sampler
  schedules and higher-order solvers (sampler-error lesson), likelihood through the flow (score-SDE
  §7 and Neural ODE §8 — the same divergence integral applies; not repeated).
- Omitted with reason: k > 2 reflow rounds (theory stated; one round shows the effect and costs);
  Schrödinger bridges and stochastic OT-CFM variants (named via Tong; would need entropic OT);
  likelihood evaluation of FM models (same as score-SDE §7); mean-flow and shortcut models (recent,
  outside the core outcomes; the consistency lesson owns one-step training).

Seven questions per concept: problem (opening: curved PF-ODE paths; §2 crossing; §6 bent flow; §7
reflow cost), mechanism on a worked example (hand pair, six-point crossing, pipeline trace, Euler
table, DDIM equality, rectify figure, pairing lab), why (conditional-mean split, flux argument,
Tweedie algebra, non-crossing of monotone lines, transport-cost theorem), failure (one-step spike,
network error in sparse regions, inherited reflow error, wrong schedule shift, convention mix-up),
alternatives (independent / OT / reflow pairs; paths; weightings), implementation differences
(diffusers convention, σ grid, shift, timestep scale), where practice is heading (§10).

## Claim ledger (numbers on the page)

Every number in prose, captions and labels comes from verbatim programme output (Python 3.12.8,
NumPy 2.4.4, PyTorch 2.6.0+cu124 on the CPU, SciPy 1.16.2, scikit-learn 1.7.2, diffusers 0.35.2),
from hand computations checked in Python, from `verify-models.mjs` running the browser model
module, or from the sources above.

| Claim | Source |
| --- | --- |
| hand pair −0.225, 1.5 | `pair_lines_1d.py` output |
| six-point crossing: z, velocities, shares 0.191…0.095, average −0.278 | `pair_lines_1d.py` output |
| full-data crossing 0.477/−1.58, 0.523/1.91, average 0.242 | `pair_lines_1d.py` output; `verify-models.mjs` |
| cross lab: x = 1.0 left share 1.3%; t = 0.05 both humps; t = 0.95 one group | `verify-models.mjs` |
| u₀(z) = 0.17 − z; one step lands at 0.17 | algebra; `euler_steps_1d.py`; `verify-models.mjs` |
| L_CFM − L_FM 1.105–1.110; field loss 0.685 → 0.008; gaps 0.04–0.09 and 2–3× in sparse points; Part 3 | `train_1d.py` output |
| Euler table, floor 0.0027–0.0132, RK45 14/50/86, quantile table, −0.046, 1.798 vs 0.248, 0.0028 | `euler_steps_1d.py` output |
| steps lab 3 steps 0.18, 10 steps 0.05, 100 steps 0.007; rectified 34.9% | `verify-models.mjs` |
| velocity–score and Euler = DDIM agreement | `velocity_score_1d.py` output |
| pairing lab 7.97, 3.54, 2.25, 1.95 | `verify-models.mjs` |
| 2-D: floor 0.204–0.348, 8.316/1.827, W2 table, S 1.836/0.008/0.001 | `fm_2d.py` output |
| digits table, shares, S 7.78/0.51, pair length 1.63/1.07 | `fm_digits.py` output |
| digits lab: 23 of 24 agree (1-RF 4 vs 100 steps), 19 of 24 (2-RF 1 step vs 1-RF 100 steps) | `digits-fm-samples.json`, counted in `leak-check.py` session check |
| score-SDE digits ODE 55.0%, 590 calls | score-SDE lesson §9 output |
| bridge lines | `diffusers_bridge.py` output |
| practices 1, 2, 4, 5, 8 | `verify-models.mjs` practice block; practice 3 and 8 arithmetic; practice 4 second step and two-step shares checked in Python (closure round 1) |
| Lipman eqs./theorems; Liu eqs./theorems; Tong eqs.; Esser eqs. 13, 19, 23, α = 3.0, Table 1; InstaFlow 23.3, 199 GPU days | sources 1–6 |
