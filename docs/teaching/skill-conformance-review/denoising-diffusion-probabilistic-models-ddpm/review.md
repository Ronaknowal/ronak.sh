# Denoising Diffusion Probabilistic Models (DDPM): review record

## Author record

New lesson, revision 1, full mode, written 18 December 2026 under the lesson-authoring skill.
This is the author's own record; it is not an independent review.

**Scope.** No catalogue blueprint existed. The blueprint drafted at the top of
[research.md](research.md) (plan fields of `cross-domain-expansion.js`) sets the prerequisites,
outcomes, sequence, visual question and lab, practice, misconceptions and review focus; the shared
curriculum files were not edited. Every item of the coordinator's scope is taught: forward process
and closed form (§2), linear and cosine schedules (§3), reverse model and ε-parameterisation
(§§4–5), the simplified loss and its relation to the ELBO (§6), ancestral sampling (§7), the link
from ε-prediction to the score (§8), and why so many steps are needed (§9). DDIM and the SDE view
are only named, with links to `diffusion-forward-reverse-processes-ddim-sampling` and
`score-based-models-sdes` (both planned). Earlier lessons are linked, not re-taught: the
foundation lesson (anchors #4, #5, #6), the autoencoder lesson (#6 for the denoiser and score,
and the digits), the VAE lesson for the ELBO (its §2 anchor), KL and Bayes lessons,
and the graph-generation lesson's §4 for categorical diffusion. Coverage map, canonical sources and
claim ledger: [research.md](research.md).

**Route.** Shared opening (summary, prerequisites, exploration, first-pass route), twelve numbered
sections and the shared ending. Section anchors (stable; later lessons may link them):

1. `1-destroy-the-data-slowly-then-learn-to-undo-it` — ChainFigure (q down, p_θ up, exact densities).
2. `2-one-noising-step-and-a-shortcut-to-any-step` — step equation, variance preservation,
   HandStepsFigure, shortcut derivation, `forward_process.py`, ForwardLab.
3. `3-noise-schedules-linear-and-cosine` — linear and cosine (eq. 17), ScheduleLab,
   `schedules.py`, SNR, L_T, a check question.
4. `4-the-way-back-is-easy-when-the-start-is-known` — intractable marginal, PosteriorFigure,
   posterior derivation (eqs. 6–7), `hand_trace.py`, the model's Gaussian step and fixed variance.
5. `5-predict-the-noise-instead` — ε-parameterisation derivation (eq. 11), GuessFigure, why ε,
   conditional-mean optimum, a check question.
6. `6-the-training-loss-and-the-bound-behind-it` — ELBO decomposition with the telescoping step,
   KL as weighted ε-error (hand check 0.0965 both ways), L_simple, WeightsFigure, `ddpm_core.py`
   (whole method), `ddpm_1d.py` against the best possible prediction.
7. `7-ancestral-sampling` — Algorithm 2, SamplerLab (variance choice, no-noise collapse),
   `ddpm_2d.py` with fidelity/coverage/memorisation columns, SpiralLab, diffusers bridge
   (`diffusers_bridge.py`: numbering, `fixed_small`, `clip_sample`).
8. `8-the-noise-predictor-is-a-score` — derivation of ∇log q_t = −E[ε|x_t]/√(1−ᾱ_t), Tweedie,
   `mixture_1d.py`, ScoreLab, denoising score matching (Vincent), λ = σ² (Song & Ermon),
   Langevin-like step.
9. `9-why-so-many-steps` — Feller/Sohl-Dickstein, StepsLab (exact two-part reverse kernel vs DDPM
   step), `steps_experiment.py` (Gaussian vs exact chains, worst-step separation), mode weights.
10. `10-real-data-handwritten-digits` — `ddpm_digits.py` (classifier, coverage, nearest-image
    distances, clipped run), DigitsChainFigure (x_t and x̂_0), DigitsLab.
11. `11-deeper-design-choices-in-practice` — Ho's results and ablation, clipping and the
    cosine β_T amplification, learned variances, v-prediction, where DDPM sits.
12. `12-practice` — eight tasks with hints and solutions (six core, two deeper).

**Programmes.** `public/learn-code/ddpm/`: README.md, data-provenance.md, `ddpm_core.py`,
`mixture_1d.py`, `forward_process.py`, `schedules.py`, `hand_trace.py`, `ddpm_1d.py`, `ddpm_2d.py`,
`diffusers_bridge.py`, `steps_experiment.py`, `ddpm_digits.py`, and the saved results the drawings
read (`schedules.json`, `ddpm-1d-model.json`, `ddpm-2d-model.json`, `ddpm-2d-chain.json`,
`digits-samples.json`). Every output on the page is verbatim stdout of a run here (Python 3.12.8,
NumPy 2.4.4, PyTorch 2.6.0+cu124 with CUDA hidden, scikit-learn 1.7.2, diffusers 0.35.2).
Nothing was installed or downloaded: diffusers was already installed and needs no weights; the
digits ship with scikit-learn; the other data are made by the programmes. Longest run about four
minutes (`ddpm_digits.py`).

**Wiring.** Manifest entry `denoising-diffusion-probabilistic-models-ddpm` →
`./topics/ddpm.jsx`, after the autoencoder entry. No blueprint file (adding one would mean editing
the shared `blueprints/index.js`). Lab components in
`src/learn/components/lesson-labs/ddpm-reading-flow/` (DdShared.jsx and ddpm-reader.css are a copy
of the autoencoder lesson's primitives under `dd-` names, plus a clamped label `Tc` and diffusion
colours); browser model module `src/learn/data/ddpm-models.js`. No shared component or CSS was
edited. The build regenerated `src/learn/data/generated/*`.

**Browser models agree with Python.** `verify-models.mjs` (this folder) checks the JS schedules
against `schedules.json` (5e-8), the best-ε reverse mean against the exact reverse kernel (2e-15),
and the JS networks against PyTorch on probe inputs (1e-6), and prints every lab value the prose
quotes. `lab-states.mjs` prints every number every lab can show over all reachable states.

### Checks run

On the final build (`dist-new-ddpm`, port 7254), Edge with a persistent profile whose default font
is 32 px, and Edge defaults (16 px). The check scripts live in the session scratch folder
(`ddpm/sweep.cjs`, `textcheck.cjs`, `states.cjs`, `shots.cjs`, `bodytext.cjs`, `rerun.sh`); the
scripts kept here are `verify-models.mjs`, `lab-states.mjs` and `leak-check.py`.

- **Programmes.** All eight were rerun from a scratch copy: every output shown on the page equals
  the rerun's stdout byte for byte, all five JSON files came out byte-identical, and no programme
  wrote to stderr. No `__pycache__` in `public/`.
- **Browser models.** `verify-models.mjs`: all checks pass (schedules 5e-8, best-ε mean vs exact
  reverse kernel 2e-15, networks vs PyTorch 1e-6); every lab value quoted in the prose was taken
  from its output.
- **Label sweep** (`sweep.cjs`): every drawing, then every lab as a grid — every button × every
  slider value (sliders with more than 120 values every 9th step plus both ends): 102 forward, 102
  schedule, 306 sampler, 113 score, 7 steps, 3 spiral and 2 digit states. Checks: drawing labels
  ≥ 12 px, inside their drawing, no label overlaps, no stroke or filled bar/dot through a label, no
  literal undefined/NaN/Infinity/null, no page overflow, no console error. Result: 0 issues at
  390/32, 768/32 and 1280/16. Fixed on the way: chain-figure tick labels outside the drawing, the
  "t = N" marker label crossed by sample paths (moved to the time axis), the schedule marker line
  through the curve labels (now a tick), the weight-plot label on its curve, hand-step and bell
  labels cut at 390 px (now clamped inside the drawing), digit-chain headings overlapping at 390 px.
- **Text and layout** (`textcheck.cjs`, all `<details>` open) at 390/32, 768/32, 1280/16, 390/16
  and 1280/32: page overflow 0; no display equation scrolls (five wide equations were split into
  aligned lines after they scrolled at 390 and the ELBO one even at 1280); no mid-word breaks
  (headings "implementations" and "parameterisations" broke at 390/32 and were reworded, so §11's
  anchor became `11-deeper-design-choices-in-practice` before any page linked it); no raw `_`, `^`,
  `\`, braces or TeX in rendered prose, captions, readouts or solutions (one `x_t` in a check
  question was fixed; underscores remain only in file names); no bare `monospace`; largest gap
  from any control to the drawing and readout it changes: 347 px at 390/32 (SamplerLab), 262 px at
  768/32, 85 px at 1280/16 — all under one viewport.
- **States looked at** (`states.cjs` screenshots at 1280/16, and `shots.cjs` at 1280/16, 390/32,
  768/32): every figure and lab at defaults; StepsLab at T = 1, 2, 5, 100, 1000; SamplerLab with no
  fresh noise and at 0 and 600 steps; SpiralLab with no fresh noise; ScoreLab at t = 1 and 1000;
  ForwardLab at 0 and 1000; ScheduleLab at 0, 750 and 1000; DigitsLab clipped run. Prose was
  corrected to what these show (the no-noise sampler ends in one spike at 0.77, not two; at
  T = 10 the samples are already close, so the walkthrough starts at T = 2; the x̂₀ guess at step
  1,000 saturates rather than averaging; the score lab's gap at t = 1).
- **Practice leaks** (`leak-check.py` on the rendered body text with drawing labels, descriptions
  and programme listings and outputs, on `lab-states.mjs` output over all 1,517 lab states at
  their own rounding, and on the programme sources and docs): four numeric coincidences, judged not
  leaks — 0.335 (practice 1's 1 − ᾱ₂) also appears as a share in the steps-experiment table and
  in a lab state; 0.201 (practice 4's sum of betas) and 0.103 (practice 8's DDPM share) appear as
  lab numbers of unrelated quantities. No setup is reproducible by any lab: the labs use fixed data
  (the two bumps, the spiral, the digits) and the practices use other values, distributions and
  contexts. Practice 6 applies §7's library conventions to a new case (audio features, a
  different failure); no programme computes or stores a practice answer.
- **Process words**: no revision or authoring words in learner text (remaining hits are subject
  uses: "new data", "original signal").
- `node scripts/find-jsx-comma-text.mjs` on all four JSX files: clean. `npm run check:content`:
  passed.

Looked at: every figure and lab at 1280/16 and 390/32, and the states listed above.

**Open.** Independent review not yet done. No real learner walkthrough. Follow-up for the coordinator (not done
here): the graph-generation lesson's §4 should link to this lesson now that it exists, as its own
record asks. Shared change needed: none.

## Closure (round 1, 18 December 2026)

Independent closure reviewer; I did not write this lesson. There was no earlier independent review,
so round 1 reviewed the whole lesson against `skills/lesson-authoring/SKILL.md`, its references and
the RUBRIC, plus the closure bar. Server http://localhost:4795 (dist-review288, build started
04:38:52); every topic source (topic entry, four `ddpm-reading-flow` files, `ddpm-models.js`, all of
`public/learn-code/ddpm/`) was last modified between 03:14 and 04:23, older than the build.

**Verdict: not accepted — three material findings, all small text fixes; then minors.**

### Material findings (block closure)

1. **[A] §5 check question, `ddpm.jsx` line 134 — wrong number.** It says ᾱ at step 900 of the
   linear schedule is "about 0.0001", writes x_t = 0.01 x_0 + 0.99995 ε and "up to one per cent".
   Recomputed (`practice.py`): ᾱ₉₀₀ = 2.75 × 10⁻⁴, so √ᾱ = 0.0166 and √(1 − ᾱ) = 0.99986.
   Fix: "about 0.0003", x_t = 0.017 x_0 + 0.9999 ε, "under two per cent" (the conclusion stands).
2. **[B] §8, lines 220–221 — one symbol, two meanings.** The denoising-score-matching paragraph
   defines σ_t = √(1 − ᾱ_t) as the noise size, and the equation right after it, x_{t−1} = … + σ_t z,
   uses σ_t as the reverse step's standard deviation (√β_t or √β̃_t, as defined in §4 and §7).
   Read literally the sampling step is wrong. Fix: write √(1 − ᾱ_t) explicitly in the DSM sentence
   (‖ε − ε̂‖² = (1 − ᾱ_t)‖s_θ + ε/√(1 − ᾱ_t)‖², weight 1 − ᾱ_t, the noise variance, which is
   Song and Ermon's λ(σ) = σ²) or use a different symbol, and keep σ_t for the reverse step only.
3. **[A] §6, line 142 and the equation at line 143 — missing condition.** "Both are normal
   distributions with the same variance σ_t²" is true only for σ_t² = β̃_t. With σ_t² = β_t (the
   other choice §4 offers, and the one the labs and Algorithm 2 runs default to) the true reverse
   step still has variance β̃_t, and the KL is ‖μ̃_t − μ_θ‖²/(2σ_t²) plus a constant that does not
   depend on θ (Ho et al. eq. 8, "+ C"). Fix: state the condition and the constant in one sentence;
   the λ_t weights and the hand check (which uses β̃) are unchanged.

### Minor findings

1. Practice 3 solution: "about a hundred times larger than the linear schedule's" — 0.0033 /
   2.02 × 10⁻⁵ = 163. Say "about 160 times".
2. §11 "Other targets": v-prediction is attributed to "the Imagen Video paper". It was introduced by
   Salimans and Ho (2022, progressive distillation); Imagen Video used it, and the diffusers
   docstring cites Imagen Video. Credit Salimans and Ho (or say "used in Imagen Video").
3. §11 clipping paragraph: "An early run of `ddpm_digits.py` with the cosine schedule and no
   clipping produced samples with pixel values from −323 to 484" is process wording about an
   unkept run. I reproduced it: `ddpm_digits.py` with `cosine_betas(1000)` in place of
   `linear_betas(1000)` (two-line change) prints "pixel range -322.51 to 483.51" here. Reword as
   that reproducible change ("Change the schedule line of `ddpm_digits.py` to the cosine schedule
   and the plain run's pixels range from −322.51 to 483.51"). (The same run with clipping is
   classifier-sure for 0.518 of samples, above the linear run's 0.466; not needed on the page.)
4. StepsLab readout against the programme table quoted right after it: the lab prints 9.66 sds
   (T = 10), 2.97 (T = 100) and "step 50" (T = 1000), the table 9.67, 2.96 and step 48 (different
   x-grids). Align the JS search grid with `steps_experiment.py`, or say the lab searches a coarser
   grid.
5. SpiralLab, no fresh noise: at step 0 the collapsed clump (600 samples within 0.01) is drawn as one
   r = 1.1 dot that sits on the cyan spiral and is barely visible at 390/32 (needs zoom, `z3.png`);
   the prose's point ("lands on one spot of the spiral") should be visible — ring or enlarge it.
6. Spiral prose "By step 300 it has contracted and taken a rough curl": at 390/32 and 1280/16 the
   t = 300 and t = 150 frames are round clouds; structure first shows at t = 50. Reword to match.
7. ScheduleLab prose "At step 500 … the cosine image still shows the digit": at 8 × 8 the digit is
   only faint at 500 (correlation with the clean image 0.67) and clear at 250–300. Say "a faint
   digit", or point the learner to 250–300 where linear has lost it and cosine has not.
8. ScheduleLab at t = 0: the amber marker dot sits about 1 px from the "1" tick label at 390/32
   (`z1.png`); not an overlap, but nudge the tick label or the dot.
9. §11 heading "What the original experiments measured": "original" is on the process-word list
   even though it means the paper's experiments; "What Ho and colleagues measured" avoids it.
10. StepsLab lower panel at T = 100 and 1000: on the fixed −3…3 axis the worst step is a needle, so
    the two-part kernel and the normal cannot be told apart by eye; a zoomed x-range around the
    step would show the fit. Nice to have.
11. Blueprint and record (for the coordinator): the drafted blueprint in `research.md` has every
    field of the stored schema (summary, prerequisites by exact catalogue title, observable
    outcomes, sequence, visual question and interaction, practice task and success, specific
    misconceptions, sources, depth, review focus) and every outcome is taught; `visual` lacks an
    explicit `type` and the sources are arXiv ids rather than URLs. It is not in the catalogue,
    so the generated navigation shows `prerequisiteIds: []` and `individual-design-required` for
    this topic: copy it into the catalogue. VAE & ELBO is now published and directly precedes this
    lesson in reader order (order 241 vs 244), so the record's "written in parallel / no anchor"
    notes are stale; listing it as a soft prerequisite is the coordinator's call (the lesson's own
    treatment of §6 is self-contained).

### What I checked

- **Numbers.** Every practice answer recomputed with Python -B (`practice.py`): practices 1–5 match
  to the printed digits; practice 8 rerun independently (`p8check.py`, seed 5): Langevin 0.487,
  DDPM chain 0.097 (β) / 0.098 (β̃), consistent with the page's "one run here" 0.492 / 0.103.
  Hand trace, posterior, ε-guess, KL 0.0965 both ways, λ table, √ᾱ₁₀₀ = 0.947, √ᾱ₁₀₀₀ = 0.0064
  recomputed. Ho et al. table 1–2 values, Nichol and Dhariwal, Song and Ermon and Vincent claims
  checked against the record and my own knowledge of the papers.
- **Programmes.** All eight rerun in a scratch copy with offline flags (nothing loads weights;
  diffusers needs none; digits ship with scikit-learn): every shown output equals stdout byte for
  byte, all five JSON files byte-identical, no stderr (`cmp.py`). No `__pycache__` in `public/`.
- **Browser models.** `verify-models.mjs` rerun: all checks pass; lab values quoted in prose match.
- **Labs, grid sweeps** (`sweep.cjs`) at 390/32, 768/32, 1280/32 and 1280/16: forward 101 states,
  schedule 101, sampler 3 choices × 101 slider steps, spiral 3, score every 3rd step plus ends
  (339), steps 7, digits 2. Per state: labels ≥ 12 px, inside the drawing, no overlaps, no stroke
  or fill under a label, no literal undefined/NaN/null/Infinity. 0 issues at every width; no
  console errors. Largest control-to-target gap (each control to the nearest edge of the drawing
  and the readout): 347 px at 390/32 (sampler "no fresh noise"), 262 at 768/32 and 1280/32, 85 at
  1280/16 — all under one viewport.
- **Page** (`page.cjs`, direct load, every `<details>` open) at 390×844/32, 768×1024/32, 1280×900/32
  and 1280×900/16: page overflow 0, no scrolling equation, table or drawing, no mid-word split, no
  raw TeX outside file names, no literal null words. `find-jsx-comma-text.mjs` clean on all four
  JSX files; `ddpm-reader.css` braces balanced (36/36); no JSX line-break run-ons.
- **Looked at** every figure and lab at 390/32 and 1280/16, and lab states: forward 0/100/500/1000,
  schedule 0/250/300/400/500/750/1000 (also 1280/32), sampler β/β̃/no noise at 0, 600 and 1000
  steps, spiral all three, score 1/100/1000, steps all seven, digits both runs.
- **Practice leaks** (`leak.py`: answers and setup phrases of all eight practices against the body
  outside §12 with drawing labels and aria descriptions, every readout and label of the 856
  browser-swept lab states, the 1,517 `lab-states.mjs` lines, and every file in
  `public/learn-code/ddpm/` including JSON): only numeric coincidences of unrelated quantities
  (e.g. 0.335 as a share in the steps table, 0.267 the hand example's sd, 0.201 a forward-lab sd);
  no setup or answer reachable. Not a leak.
- **Process words**: only subject uses ("new data", "scratch loop", "original signal") plus minor 9.
- **Ledger proposal**: all 23 raw-byte SHA-256 hashes in `ledger-row-proposal.json` match the
  working copy.

Evidence: `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/closure/ddpm/`
(`sweep-*.json`, `p*.json`, `readouts-*.txt`, `st-390-32/`, `st2-1280-32/`, `out-*/`, `rerun/`,
`cosvar/out.txt`, `z1.png`, `z3.png`).

Round 2 scope: the three material items, the minors the fixer takes, and regressions.

## Corrections (after closure round 1, 18 December 2026)

Author's fixes; each item of the closure above, in order.

**Material**

1. §5 check question: now "ᾱ is about 0.0003", ᾱ₉₀₀ ≈ 2.75 × 10⁻⁴, x_t = 0.017 x₀ + 0.9999 ε, "apart
   from under two per cent of the data" (NumPy recomputation: 2.752e-4, √ = 0.01659, √(1 − ᾱ) =
   0.99986). Ledger row added.
2. §8: the denoising-score-matching sentence no longer names σ_t. It writes the noise standard
   deviation √(1 − ᾱ_t) explicitly: ‖ε − ε̂‖² = (1 − ᾱ_t)‖s_θ + ε/√(1 − ᾱ_t)‖², weight 1 − ᾱ_t,
   "the noise variance: the weight λ(σ) = σ² that Song and Ermon (2019) chose". The sentence after
   the sampling equation now says σ_t is the reverse step's standard deviation of section 4, √β_t
   or √β̃_t, not the noise size above.
3. §6: "Both are normal distributions. With σ_t² = β̃_t they have the same variance, and the KL …
   With σ_t² = β_t the true step keeps its variance β̃_t, and the KL is the same squared-distance
   term plus a constant that does not depend on the network (the "+ C" of Ho and colleagues'
   equation 8), so training is unchanged." The λ_t weights and hand check are unchanged.

**Minor**

1. Practice 3 solution: "about 160 times larger" (0.0033 / 2.02e-5 = 163).
2. §11: v-prediction "introduced by Salimans and Ho (2022) and used in Imagen Video"; Salimans and
   Ho (arXiv 2202.00512, section 4) added to Technical references and to the blueprint's sources.
3. §11 clipping paragraph: "Change the schedule line of `ddpm_digits.py` to the cosine schedule and
   the plain run's samples have pixel values from −322.51 to 483.51." Reproduced (author's scratch
   copy, byte-identical to the reviewer's `cosvar/out.txt`) and kept as
   `public/learn-code/ddpm/ddpm-digits-cosine-output.txt`; the README names the two-line change and
   warns that the changed file overwrites `digits-samples.json`.
4. StepsLab grid aligned with `steps_experiment.py`: `mostTwoPeaked` in `ddpm-models.js` searches
   every 0.005 on −4…4 and then refines on the programme's 0.001 grid (8,001 points). The lab now
   prints 9.67 sds (T = 10), 2.96 (T = 100) and step 48 (T = 1000), as the table does; all other
   lab values quoted in prose (T = 2 parts −0.993/0.753, mean −0.120; T = 1000 0.93 sds) unchanged
   (`verify-models.mjs`). T = 1000 takes about 1.1 s once, memoised.
5. SpiralLab: when every step-0 sample lies within 0.05 of their mean (only the "no fresh noise"
   run), a ring of radius 6 in the sample colour marks the spot; the drawing's description says so
   and the prose says "ringed at step 0". Checked in the 390/32 screenshot.
6. Spiral prose: "Down to step 150 it stays a round cloud that slowly contracts; the spiral first
   shows at step 50, as a thick arm".
7. ScheduleLab prose: at 500 "the cosine image keeps only a faint digit (0.4938); move to 250–300,
   where the linear image has lost the digit and the cosine image still shows it clearly."
8. ScheduleLab: ᾱ tick labels moved 4 px further left (x = left − 8), clear of the t = 0 dots.
9. §11 H3 renamed "What Ho and colleagues measured" (an H3, so no section anchor changes).
10. Zoomed StepsLab lower panel: not taken (optional).
11. Records: stale "written in parallel / no anchor" notes removed from research.md and review.md;
    §6 now links the VAE lesson's §2 (`#2-the-evidence-lower-bound-two-ways`, verified to resolve
    in the build). Blueprint `visual` has an explicit type ("reverse-kernel and sample-histogram
    explorer"); sources are URLs. Copying the blueprint into the catalogue and listing VAE & ELBO
    as a soft prerequisite remain coordinator calls (shared files not edited).

**Checks rerun** on a fresh build (`dist-new-ddpm`, port 7254, built after every edit above):
`verify-models.mjs` all checks pass; lab-state sweep at 390/32, 768/32, 1280/16 and 1280/32: every
lab 0 issues, no console errors; page text check at 390/32, 768/32, 1280/16, 1280/32 and 390/16:
overflow 0, no scrolling equation, no mid-word split, no bare monospace, raw-TeX list only file
names; largest control gap 347 px (390/32, sampler, unchanged); `find-jsx-comma-text.mjs` clean on
the four JSX files; leak check: the same four numeric coincidences as before (0.335 ×2, 0.201,
0.103), not leaks; `npm run check:content` passed. Section anchors unchanged. Only
`ddpm_digits.py`'s variant was rerun; no shipped programme or JSON changed. Ledger proposal hashes
refreshed (24 files, adding the new output file).

## Closure recheck (round 2, 18 December 2026)

Scope per the recheck rule: the three round-1 material items, the minors the author took, and
regressions. Server http://localhost:4795, dist-review290, build start 05:30:19; every topic source
(latest `ddpm.jsx` 05:10:31, `DdLabs.jsx` 05:09:42, `ddpm-models.js` 05:09:13, new
`ddpm-digits-cosine-output.txt` 05:12:38) is older than the build.

**Verdict: not accepted — one regression introduced by the minor-7 rewording; everything else closed.**

### Blocking (regression)

1. **§3 ScheduleLab walkthrough, `ddpm.jsx` (the paragraph after `<ScheduleLab />`).** The new
   sentence says to "move to 250–300, where the linear image has lost the digit and the cosine image
   still shows it clearly". At 250 the linear schedule keeps ᾱ = 0.5241 (signal-to-noise 1.10) and at
   300 ᾱ = 0.3964, more signal than the cosine image at 500 (ᾱ = 0.4938), which the same paragraph
   calls "a faint digit". Correlation of the drawn noisy image with the clean digit (schedules.json,
   same noise draw): linear 0.69 at 250 and 0.60 at 300, against cosine 0.67 at 500. So the sentence
   contradicts itself and the numbers. Fix, for example: "move to 400, where the linear image is
   nearly gone (ᾱ = 0.195) and the cosine image still shows the digit clearly (0.648)" (correlations
   0.42 against 0.78), or keep 250–300 and say only that the cosine image is clearer there.

### Closed

- M1 §5 check question: ᾱ₉₀₀ ≈ 2.75 × 10⁻⁴, x_t = 0.017 x₀ + 0.9999 ε, "under two per cent" —
  correct (2.752e-4, √ = 0.0166, √(1 − ᾱ) = 0.99986).
- M2 §8: the DSM sentence writes √(1 − ᾱ_t) and weight 1 − ᾱ_t; σ_t is now stated to be the reverse
  step's √β_t or √β̃_t. Identity checked. Closed.
- M3 §6: condition σ_t² = β̃_t stated; with β_t the KL gains a θ-free constant (Ho eq. 8). Closed.
- Minors 1–9 and 11 verified in source and render: "about 160 times"; v-prediction credited to
  Salimans and Ho (2022) with reference; §11 cosine sentence now reproducible, and
  `ddpm-digits-cosine-output.txt` equals my independent run (`cosvar/out.txt`) line for line, the
  README describes the two-line change and the overwrite warning; StepsLab now prints 9.67 sds
  (T = 10), 2.96 (T = 100) and step 48 (T = 1000) like the table (`verify-models.mjs` all checks
  pass; x_t values −0.324/−0.173/−0.213/−0.234/−0.272/−0.275 match `steps_experiment.py`); SpiralLab
  "no fresh noise" step-0 clump is ringed and visible at 390/32; spiral prose matches the frames;
  ScheduleLab tick "1" clear of the t = 0 dot (`r2b.png`); §11 H3 renamed; VAE link
  `#2-the-evidence-lower-bound-two-ways` resolves to the VAE lesson's H2 "2. The evidence lower
  bound, two ways". Minor 10 not taken (optional).

### Regression checks

- Grid sweeps (`sweep.cjs`, all seven labs, 856 states) at 390/32 and 1280/16: 0 label issues, no
  literal null words, no console errors; largest control gap 347 px (390/32), 85 px (1280/16).
- Page (`page.cjs`, direct load, details open) at 390/32 and 1280/16: overflow 0, nothing scrolls
  sideways, no mid-word splits, raw-TeX list only file names, no svg issues.
- `find-jsx-comma-text.mjs` clean. Leak scan (`leak.py`, new body, readouts and the new output file):
  only the same unrelated numeric coincidences as round 1.
- `ledger-row-proposal.json`: all 24 raw-byte SHA-256 hashes match the working copy.

Evidence: `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/closure/ddpm/`
(`sweep-390-32.json`, `sweep-1280-16.json`, `p390.json`, `p1280-16.json`, `st3-390-32/`, `r2a.png`,
`r2b.png`; round-1 files moved to `r1/`).

Round 3 scope: the one sentence above and regressions from its change.

## Corrections (after closure recheck round 2, 18 December 2026)

- §3 paragraph after ScheduleLab: replaced "move to 250–300, where the linear image has lost the digit and the cosine image still shows it clearly" with "move back to 400, where the linear image is nearly gone (0.195) and the cosine image still shows the digit clearly (0.648)". Checked: linear ᾱ at the slider's step 400 is 0.1951 and cosine is 0.6475, by the same indexing as the 0.0786 / 0.4938 quoted for step 500; the slider moves in steps of 10, so 400 is reachable. The numbers do not appear in any practice. Coordinator edit.

## Closure recheck (round 3, 18 December 2026)

Scope: the round-2 regression (§3 ScheduleLab sentence) and regressions from its change. Server
http://localhost:4795, dist-review291, build start 05:41:33; `ddpm.jsx` (the only changed file) was
modified at 05:41:04, before the build.

**Verdict: ACCEPT.**

- The sentence now reads "move back to 400, where the linear image is nearly gone (0.195) and the
  cosine image still shows the digit clearly (0.648)". At step 400 (390/32) the lab readout prints
  ᾱ = 0.1951 (linear) and 0.6475 (cosine), matching the prose; in the drawing the cosine image shows
  the 3 and the linear image is mostly noise (correlation with the clean digit 0.42 against 0.78).
  It no longer contradicts the "faint digit" at 500. Closed.
- No regression: direct-load page check at 390/32 shows overflow 0, nothing scrolling sideways, no
  mid-word split, no literal null words, no drawing-label issue, no console error;
  `find-jsx-comma-text.mjs` clean. Leak scan of the new body: only the round-1 coincidences
  (0.335 in the steps table, 0.267 the hand example's sd); 0.195 and 0.648 are not practice answers.
- `ledger-row-proposal.json`: all 24 raw-byte SHA-256 hashes match the working copy.

Evidence: `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/closure/ddpm/`
(`st4-390-32/`, `r3.png`, `p390-r3.json`).
