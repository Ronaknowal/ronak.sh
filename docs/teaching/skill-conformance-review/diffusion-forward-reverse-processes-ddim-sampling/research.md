# Diffusion Forward/Reverse Processes & DDIM Sampling: research record

Topic id `diffusion-forward-reverse-processes-ddim-sampling`, Generative Models module, section
"Diffusion Models", level intermediate, second topic of its section (previous:
`denoising-diffusion-probabilistic-models-ddpm`; next: `score-based-models-sdes`, being written in
parallel). New lesson, revision 1, full mode. Author record; not an independent review. Sources read
18 December 2026 unless stated.

## Blueprint (drafted here; no catalogue blueprint exists)

The catalogue (`track-definitions.js`) lists the title with level intermediate and no blueprint.
I drafted this blueprint using the plan fields of
`src/learn/data/curriculum/cross-domain-expansion.js` (`plan(title, level, summary,
prerequisites, outcomes, sequence, visual, practice, misconceptions, sources, depth,
reviewFocus)`, with `visual = [type, question, interaction]` and `practice = [task, success]`).
The shared curriculum files were not edited; a coordinator may copy it into the catalogue.

- **Summary.** Keep a DDPM-trained noise predictor and change only the sampler: see that the
  training loss uses only the marginals q(x_t | x_0), build the non-Markovian family of forward
  processes with those marginals and its reverse steps indexed by η, sample in S ≪ T steps on a
  sub-sequence, use the deterministic member (η = 0) as a map from noise to data that can encode
  and interpolate, and read its step as an Euler step of an ODE.
- **Prerequisites (exact catalogue titles).** "Denoising Diffusion Probabilistic Models (DDPM)"
  (all core sections; this lesson links its anchors #2, #3, #4, #5, #6, #7, #8, #9, #10 instead of
  re-teaching); "Entropy, Cross-Entropy & KL Divergence" (KL of two normals, through DDPM §6).
  Soft links: "VAE & ELBO" (#2, the bound), "Generative Modelling: Density, Likelihood & Sampling"
  (#4, samplers), "Ordinary Differential Equations & Linear Systems" (#10, the Euler step), "Neural
  ODE & Continuous-Depth Models" (#8, flows move densities). "Score-Based Models & SDEs" is linked
  as planned without an anchor.
- **Outcomes.**
  1. Explain why a network trained with L_simple fits every forward process with the same marginals.
  2. Write q_σ(x_{t−1} | x_t, x_0), check its marginal, define σ(η) and recover DDPM at η = 1.
  3. Show that each member's bound is a weighted noise regression (Theorem 1) and why the same
     network serves all weights, with the condition the paper states.
  4. Implement the generalised step (predicted x_0, direction to x_t, fresh noise) on a sub-sequence
     of S steps from scratch and with diffusers' DDIMScheduler, matching numbering, spacing, η and
     clipping.
  5. Describe the η = 0 sampler as a deterministic map, predict it in 1-D (quantile map), and use it
     to encode data and interpolate with slerp.
  6. Read the η = 0 step as an Euler step of an ODE in (ρ, x̄) and locate where its error comes from;
     relate step spacing to that error.
- **Sequence.** Loss uses only marginals → many joints share them (graph figure) → forward family
  simulated (same marginals, different path correlations) → reverse step given x_0, variance budget,
  σ(η), η = 1 is DDPM → Theorem 1 by the gap-is-a-multiple-of-noise-error argument → sampling step
  with x̂_0 → skipping steps (sub-sequence) → 1-D table with exact and trained ε → sampler lab →
  spiral → deterministic map / quantile map → consistency → digits: fewer steps, consistency,
  encoding, slerp → Euler/ODE reading, curvature and spacing → diffusers bridge → paper results,
  limits, where it leads.
- **Visual.** Type: "sub-sequence sampler explorer with path and histogram views". Question: "How do
  the number of steps and the fresh noise change the samples?" Interaction: choose S (1 … 1000) and
  η (0, 0.5, 1); see traced paths through the visited steps and the histogram of 8,000 samples
  against the data density, with W1. Further views: forward family (η × step), quantile-map lab,
  scaled-coordinate ODE lab, saved spiral and digit runs, graph figures, hand-step figure,
  consistency and slerp figures.
- **Practice.** Task: one jump by hand (x̂_0, η = 0 step, σ(1), budget, DDPM check); the bound's
  weight for a jump; list visited steps under three spacings; what one big step returns on
  two-point data; slerp lengths in 256-D; diagnose a library run (leading spacing, eta = 1);
  encode/decode the spiral; quadratic spacing. Success: numbers reproduced; diagnoses name cause
  and fix; deeper tasks report a table and connect it to the ODE picture.
- **Misconceptions.** (a) DDIM is a new model that needs retraining — no, same network (§§1, 3).
  (b) DDIM changes the forward noising used in training — no, only the joint, not the marginals
  (§1). (c) η = 1 is "implicit"/deterministic — η = 0 is (§4, practice 6). (d) Fewer steps are free
  — the final jump outputs an average; the paths bend near the data (§§4, 7, practice 4). (e) Linear
  interpolation of noise is harmless — it shrinks the norm (§6, practice 5). (f) The library visits
  the steps you expect — leading vs trailing (§8, practice 3, 6). (g) DDIM encoding is exact — only
  in the limit (§6, practice 7). (h) DDIM is DDPM with the fresh noise dropped — no: dropping the noise from DDPM's step collapses (DDPM lesson's spiral, data → sample 0.9211), while the η = 0 step keeps the old noise (§5).
- **Sources.**
  - Song, Meng & Ermon 2021, DDIM: https://arxiv.org/abs/2010.02502
  - Ho, Jain & Abbeel 2020, DDPM: https://arxiv.org/abs/2006.11239
  - Song et al. 2021, score SDEs: https://arxiv.org/abs/2011.13456
  - Karras et al. 2022, EDM: https://arxiv.org/abs/2206.00364
  - Lin et al. 2023, schedules and sample steps: https://arxiv.org/abs/2305.08891
  - Prince, Understanding Deep Learning ch. 18: https://udlbook.github.io/udlbook/
  - diffusers DDIMScheduler: https://huggingface.co/docs/diffusers/api/schedulers/ddim
- **Depth.** core.
- **Review focus.** Notation: the DDIM paper's α_t is ᾱ_t; σ_t is the reverse step's standard
  deviation only, ρ the noise-to-signal ratio (the DDIM paper's σ in eq. 14 and Karras's σ are this
  ρ). Theorem 1's condition (σ > 0; unshared parameters). Lab claims at their printed rounding.
  Keep the SDE view to naming the probability-flow ODE; solver comparisons belong to
  `diffusion-sampler-error-schedules-numerical-solvers`.

## Scope source and departures

Coordinator scope: start where DDPM stops (it already teaches the forward closed form, schedules,
ancestral sampling and ε-prediction and only names DDIM), link its anchors, reuse its saved
models where honest; link the foundation and VAE lessons; link score-based SDEs as planned and teach
the SDE view only as far as DDIM needs (the ODE reading named).

Decisions:

- **Title "Forward/Reverse Processes".** The forward and reverse processes of DDPM are not
  re-taught. This lesson's "forward" content is the non-Markovian forward family and its "reverse"
  content is the generalised reverse step, which is what the title adds beyond DDPM.
- **Reuse of DDPM's networks.** 1-D and spiral programmes read `../ddpm/ddpm-1d-model.json` and
  `../ddpm/ddpm-2d-model.json` (not copied). The digit network was not saved by DDPM, so
  `ddim_digits.py` retrains it with DDPM's exact code path and seeds; its four printed training
  losses equal `ddpm_digits.py`'s output byte for byte (0.1386, 0.1161, 0.1075, 0.1029), stated on
  the page as the evidence that it is the same network. `ddpm_core.py` and `mixture_1d.py` are
  byte-identical copies (cmp checked), declared in the README.
- **Starting values of the sampler lab.** The browser lab uses the quantiles (k + 0.5)/n of N(0, 1)
  as its 8,000 starting values, so that with η = 0 no sampling noise remains; with random starts a
  one-point error in the share below zero costs ≈ 0.016 W1 and hid the contrast (seed test, 8,000
  random starts: S = 1000 η = 0 gave W1 0.0195). Disclosed in the prose. The Python table uses
  20,000 random starts and shows the same ordering.
- **η = 1 versus η = 0 on the toys.** On the two-bump data with the exact ε the deterministic sampler
  wins at every S ≥ 5; with the trained 1-D network the gap is smaller; on the spiral the two are
  close. Reported as measured; the large image gap is quoted from the paper's table 1 instead.
- **σ̂ (σ² = β) sampler.** Not run in labs; quoted from the paper. An exploratory run here
  (not shipped) found σ̂ competitive on the 1-D W1, which does not show the visible graininess that
  hurts FID; the page does not claim σ̂ is bad on the toys.
- **Clipping in DDIM.** An exploratory run with x̂_0 clamped and ε̂ kept (diffusers default with
  `use_clipped_model_output=False`) made the digit samples much worse (classifier sure 0.340, median
  nearest-image 1.124). Not investigated further and not shown; the page discusses `clip_sample`
  only on the spiral, where its effect is understood (data outside [−1, 1]).
- **Timing.** Wall-clock times were removed from the programmes so that every shown output is
  reproducible; network calls are printed instead, and the paper's timing claims are quoted.
- **Step spacing.** Lesson default = even from the top (= diffusers `trailing`). Leading turned out
  slightly better on this toy model; reported as such, with Lin et al.'s recommendation and reason.

## Canonical treatments and coverage check

1. **Song, Meng & Ermon (2021), arXiv 2010.02502v4** (PDF downloaded to the session scratch folder,
   text extracted with PyMuPDF, read §§1–5, 7 and appendices B, C.1, D.2, D.3, D.5; PDF then
   deleted). Eq. 4 shortcut (their α_t = ᾱ_t); eq. 5 L_γ; §3 key observation "only depends on the
   marginals"; eq. 6–7 the family; Lemma 1 (appendix B, induction); eq. 9–10 generative process;
   eq. 11 J_σ; Theorem 1 "For all σ > 0, there exists γ ∈ R^T_{>0} and C ∈ R, such that J_σ = L_γ + C",
   with the unshared-parameters condition; eq. 12 three parts; DDPM case σ_t as in eq. 16 with η = 1;
   footnote 5 σ = 0 not covered, approximated by small σ; §4.2 sub-sequence τ; eq. 13 Euler form;
   eq. 14 ODE; Proposition 1 VE probability-flow equivalence; eq. 15 Euler in dt differs at few
   steps; eq. 16 σ(η), σ̂; table 1 FID (CIFAR10 S = 10/20/50/100/1000: η 0 13.36/6.84/4.67/4.16/4.04,
   0.2 14.04/…, 0.5 16.66/8.35/5.25/4.46/4.29, 1.0 41.07/18.36/8.01/5.78/4.73, σ̂ 367.43/133.37/
   32.72/9.99/3.17); "10× to 50× faster", time linear in steps (figure 4); §5.2 consistency; §5.3
   interpolation; table 2 reconstruction errors (S 10 → 0.014 … 1000 → 0.0001); D.2 linear and
   quadratic τ (quadratic for CIFAR10); D.5 slerp formula (67); appendix A categorical case.
2. **Prince, Understanding Deep Learning, ch. 18** (text extracted in the DDPM session and re-read
   here): §18.6.2 family of compatible processes, DDIM, accelerated sampling, "good samples can be
   created with 50 time steps"; figure 18.10 (trajectories of reparameterised, DDIM and accelerated
   models on a 1-D density; the canonical picture this lesson's FamilyLab, SamplerLab and ODE lab
   redraw); notes on ODE view and Karras et al. Notebook 18.4 "Families of diffusion models" (title
   seen, not run).
3. **Weng, "What are Diffusion Models?"** (page read through a fetch summary): section "Speed up
   Diffusion Models", subsection on fewer sampling steps: strided sampling, σ via η, consistency,
   interpolation; ᾱ notation; updated 2024-04-13. Coverage check and further learning only.
4. **Karras et al. (2022), arXiv 2206.00364v2** (PDF text extracted and read §3): Heun's 2nd-order
   method reaches Euler's FID with lower NFE; step spacing eq. 5 with exponent ρ = 7; σ(t) = t,
   s(t) = 1 "also the choice made in DDIM"; single Euler step to t = 0 yields the denoised image;
   trajectories nearly linear with curvature in a narrow σ range.
5. **Lin et al. (2023), arXiv 2305.08891** (PDF text extracted and read §3.3, table 2): leading
   (DDIM, PNDM), linspace (iDDPM), trailing (DPM); "sample steps should always include the last
   timestep"; trailing more efficient for small S.
6. **Song et al. (2021), arXiv 2011.13456** (abstract page): authors; an equivalent neural ODE that
   samples the same distribution and allows exact likelihood. Named only.
7. **diffusers 0.35.2 `DDIMScheduler`** (local source read with `inspect`): defaults clip_sample
   True, set_alpha_to_one True, steps_offset 0, timestep_spacing "leading", prediction_type
   "epsilon"; `set_timesteps` leading/trailing/linspace formulas; `step(eta=0.0, …)` computes
   pred_original_sample, clips, std_dev_t = eta·√variance with variance per eq. 16, direction term,
   adds noise when eta > 0; prev_timestep = t − T//S and final_alpha_cumprod = 1 when prev < 0.
   Confirmed by `ddim_bridge.py` (scratch vs library 5.2e-6 / 1.3e-5).

Coverage map:

- Core: marginals-only loss; joint vs marginal; non-Markovian family (graph + simulation); the
  family's step and variance budget; σ(η) and η = 1 = DDPM; Theorem 1 (with condition); the
  sampling step; implicit model; sub-sequence sampling; scratch code; 1-D exact and trained
  comparison; spiral; deterministic map and the 1-D quantile map; consistency; digits (quality,
  consistency, encoding, slerp); Euler/ODE reading, curvature, spacing; diffusers bridge
  (numbering, spacing, eta, clipping).
- Deeper (§9): paper's FID table including σ̂; limits (network error, encoding error, few steps);
  where it leads (consistency models, flow matching, solvers); non-Gaussian family.
- Elsewhere: SDE and probability-flow ODE derivation (score-based lesson, named); higher-order
  solvers and schedules for a fixed model (sampler-numerics lesson, named); editing with inversion
  (editing lesson, named); distillation (consistency-models lesson, named).
- Omitted with reason: the proof of Proposition 1 (needs the SDE lesson); categorical derivation of
  appendix A (one sentence); PNDM/DPM-Solver (sampler-numerics lesson); null-text inversion
  (editing lesson).

Seven questions per concept are answered on the page: problem (§1 opening, §4, §7), mechanism on a
worked example (hand step §2, P1), why (§2 marginal argument, §3 Theorem 1, §5 quantile map, §7
Euler), failure (few steps: §4 S = 1/2, P4; fresh noise with big jumps §4; encoding error §6;
network error §9), alternatives (η values, spacings, slerp vs linear), implementation differences
(diffusers numbering, leading/trailing, eta default, clip_sample), and where practice is heading
(§7 last paragraph, §9).

## Claim ledger (numbers on the page)

Programme outputs are verbatim stdout of runs here (Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0+cu124
on CPU with CUDA hidden, scikit-learn 1.7.2, diffusers 0.35.2). Lab numbers come from
`lab-values.mjs` (this folder), which runs `src/learn/data/ddim-models.js`.

| Claim | Source |
| --- | --- |
| forward-family table; correlations 0.5941 / 0.5919 / 1.0000 | `forward_family.py` output |
| exact DDPM correlation between steps 400 and 500: 0.593 | √(ᾱ500/ᾱ400)·√(1−ᾱ400)/√(1−ᾱ500) = 0.59310 (NumPy) |
| family lab: 48.6% (η 0), 49.6% (η 1), exact 48.0% at t = 500; correlation 1 for η = 0 | `lab-values.mjs` |
| hand step: 0.759, −0.183, 0.576 / 0.593 / 0.661, budgets, sd 0.134 and 0.267, million-draw checks, 0.4997, 0.5438, γ 8.94 / 2.60 / 1.25 | `hand_step.py` output; √0.0179 = 0.134, √0.0714 = 0.267 |
| σ(1)² = β̃ between neighbouring steps | algebra: 1 − ᾱ_t/ᾱ_{t−1} = β_t |
| 1-D table (exact and trained), quantile-map rows | `ddim_1d.py` output |
| √ᾱ_1000 = 0.0064 | √4.0358e-5 = 0.006353 |
| sampler lab: S = 10 η 0 / 0.5 / 1: 0.0820 / 0.0897 / 0.1213; S = 2 share 21.2%; S = 100 η 0 0.0098; S = 1000 η 0 0.0012; S = 1 mean 0.17 | `lab-values.mjs`; 0.17 = 0.35·(−1) + 0.65·0.8 |
| "a one-point error in the share costs ≈ 0.016 W1" | 1% of the mass moved between the bumps, whose centres are 1.8 apart and whose inner edges about 1.6 apart |
| spiral table and consistency block | `ddim_2d.py` output |
| map lab: average gap 0.0178 (S = 100), 0.0020 (S = 1000); jump near −0.4; over a hundred of 300 η = 1 starts in the other bump | `lab-values.mjs` (average gaps 0.1312 / 0.0178 / 0.0020 for S = 10 / 100 / 1000; flipped 119–145); Φ⁻¹(0.35) ≈ −0.385 |
| digits table, consistency, encoding, slerp | `ddim_digits.py` output |
| ODE: two forms agree 2.2e-16; single point reached; slope table | `ode_view.py` output |
| ODE lab: 4 / 8 / 22 steps in the window, gaps 0.146 / 0.085 / 0.036; ρ_100 = 0.34 | `lab-values.mjs`; ρ_100 = 0.3388 |
| bridge: 5.2e-6, 1.3e-5, visited steps, ᾱ at first leading step, spacing table, clip row 0.0185 → 0.0626 | `ddim_bridge.py` output |
| paper FID values, 10×–50×, Theorem 1, Lemma 1, table 2 measure | source 1 |
| practice 1–6 answers | `practice_numbers.py` (session scratch, not shipped), rechecked by hand |
| practice 7 reference (0.2553 / 0.0514 / 0.0122 / 0.0022; sd 0.712 / 0.893 / 0.955 / 0.975) | author run `p7.py` (scratch, not shipped), stated as "one run here" |
| practice 8: steps with ρ < 2 are t ≤ 396 (ρ₃₉₆ = 1.990, ρ₃₉₇ = 2.0005); quadratic six, even three; ρ₁₀ = 0.0436 | NumPy on the linear schedule (closure round 1 correction) |
| practice 8 reference (0.0615 vs 0.0808) | author run `p8.py` (scratch, not shipped); even-spacing value equals `ddim_1d.py`'s 0.0808 |

## Further-learning resources reviewed

Prince ch. 18 (text and notebook titles); Weng's post (fetched summary of the relevant section);
the DDIM paper; Karras et al. §3 (text read). No video was watched or endorsed.
