# Score-Based Models & SDEs: review record

## Author record

New lesson, revision 1, full mode, written 18 December 2026 under the lesson-authoring skill.
This is the author's own record; it is not an independent review.

**Scope.** No catalogue blueprint existed. I drafted one at the top of [research.md](research.md)
with the plan fields of `cross-domain-expansion.js` (prerequisites by exact catalogue title,
outcomes, sequence, visual with an explicit type, practice, misconceptions, sources as URLs, depth,
review focus); the shared curriculum files were not edited. Taught here: the score and Langevin
dynamics with the data's own score (§1), score matching and denoising score matching (§2),
noise-conditional networks and annealed Langevin dynamics (§3), the VE and VP SDEs with DDPM as a
VP discretisation (§4), the reverse-time SDE, the continuous denoising loss and the
training/sampling pipeline (§5), predictor–corrector sampling (§6), the probability-flow ODE with
quantile transport, adaptive solvers and exact likelihoods (§7), prior mismatch, score error and
discretisation error measured separately (§8), real digits (§9), the diffusers bridge (§10) and
the family of samplers between ODE and SDE (§11). Linked, not re-taught: DDPM §8 (ε as a scaled
score, λ = σ²), §2, §10; the Itô lesson §9 (Langevin) and §10 (reverse SDE and probability-flow
ODE for Gaussian data); the autoencoder lesson §6; the Neural ODE lesson §§3, 5, 8; the foundation
lesson §6. DDIM is linked as planned, without an anchor, and not taught. The topic note
`docs/teaching/topic-notes/score-based-models-sdes.md` is implemented and adapted (§8, §11); its
disposition is recorded in research.md.

**Route.** Shared opening (summary, prerequisites, exploration, first-pass route), twelve numbered
sections and the shared ending. Section anchors:

1. `1-sampling-with-nothing-but-a-score` — ScoreFigure (data and blurred data, density and
   score), Langevin step by hand, `sde_1d.py`, `langevin_1d.py`.
2. `2-learning-a-score-without-the-density` — Fisher divergence, score matching by parts,
   DsmFigure (five-point denoising target and its average), `score_matching_1d.py`, a check.
3. `3-many-noise-levels-and-annealed-langevin-dynamics` — NCSN, λ = σ², Algorithm 1,
   LangevinLab (data score / one level / annealed, by block), `annealed_1d.py` (step-size
   divergence, three learned networks).
4. `4-from-noise-levels-to-a-stochastic-differential-equation` — VE, VP, DDPM limit, kernels
   c_t and d_t, ForwardSdeLab, `sde_marginals.py`.
5. `5-running-the-equation-backwards` — SdePictureFigure (Song et al.'s canonical picture),
   reverse SDE, continuous loss = L_simple, PipelineFigure (one traced example),
   `score_sde_core.py`, Euler–Maruyama step by hand.
6. `6-predictor-and-corrector` — PC, step-size rule, SamplerLab (sampler × steps),
   `reverse_samplers_1d.py` (equal-cost comparison, ancestral vs EM).
7. `7-the-probability-flow-ode` — FlowFigure (quantile trajectories vs an SDE path), encoding,
   adaptive solvers, likelihood, `flow_ode_1d.py`.
8. `8-three-sources-of-error` — PriorLab (σ_max × process × start), `error_sources_1d.py`.
9. `9-real-data-handwritten-digits` — `score_sde_digits.py`, DigitsLab.
10. `10-the-same-sampler-in-a-library` — `diffusers_bridge.py`.
11. `11-deeper-one-family-of-samplers` — γ family, Karras design space, sub-VP, likelihood
    weighting, conditional scores.
12. `12-practice` — eight tasks with hints and solutions (six core, two deeper).

**Programmes.** `public/learn-code/score-sde/`: README.md, data-provenance.md, `sde_1d.py`,
`score_sde_core.py`, `langevin_1d.py`, `score_matching_1d.py`, `annealed_1d.py`,
`sde_marginals.py`, `reverse_samplers_1d.py`, `flow_ode_1d.py`, `error_sources_1d.py`,
`score_sde_digits.py`, `diffusers_bridge.py`, and `digits-sde-samples.json` (read by DigitsLab).
Every output on the page is verbatim stdout of a run here (Python 3.12.8, NumPy 2.4.4, PyTorch
2.6.0+cu124 on the CPU, SciPy 1.16.2, scikit-learn 1.7.2, diffusers 0.35.2), run with
`python -B -E -s` from the folder with HF offline flags; nothing was installed or downloaded
(diffusers was already installed and needs no weights here; the digits ship with scikit-learn).
After the runs, `score_sde_digits.py` changed only in one docstring (the likelihood is an estimate
of an upper bound on the cost; the earlier wording said "at least"); its code and output are
unchanged. Longest run about eight minutes (`score_sde_digits.py`).

**Wiring.** Manifest entry `score-based-models-sdes` → `./topics/score-sde.jsx`, placed after
the DDIM entry. No blueprint file (that would edit the shared `blueprints/index.js`). Lab
components in `src/learn/components/lesson-labs/score-sde-reading-flow/` (ScShared.jsx and
score-sde-reader.css are a copy of the DDPM lesson's primitives under `sc-` names); browser model
module `src/learn/data/score-sde-models.js`. No shared component or CSS edited. The builds
regenerated `src/learn/data/generated/*`.

### Checks run

On the final build (`dist-new-sde`, port 7255), Edge with persistent profiles whose default font
is 32 px or 16 px. Scripts are in the session scratch folder (`score-sde/chk/page.cjs`,
`sweep.cjs`, `check.js` — the DDPM closure checker —, `anchors.cjs`); kept here:
`verify-models.mjs` and `leak-check.py`.

- **Programmes.** Each page output block was compared with the run's stdout file: all nine equal
  byte for byte; no programme wrote to stderr; no `__pycache__` under `public/`.
- **Browser models.** `verify-models.mjs`: score equals the derivative of the log-density for VE
  and VP (6.7e-8), kernels at t = 0.5, flow-ODE endpoints from normal quantiles equal the Python
  ODE's to 5.9e-7, erf and data CDF; prints every lab value the prose quotes (all quoted values
  were taken from it).
- **Page** (`page.cjs`, direct load, every `<details>` open) at 390/32, 768/32, 1280/16, 390/16 and
  1280/32: page overflow 0, no scrolling equation or drawing, no mid-word split, no raw TeX outside
  file names, no literal undefined/NaN/null/Infinity, no drawing-label issue (labels ≥ 12 px,
  inside, no overlaps, no stroke or fill under a label), no console error. Fixed on the way:
  ScoreFigure tick labels outside the drawing and its title/label overlap at narrow widths;
  SdePictureFigure titles overlapping at 390 and 768, a label on a path, and the shading's lattice
  lines; FlowFigure title against "start"; PipelineFigure box fills under text; DSM labels pushed
  into an arrowhead at 390.
- **Labs, grid sweeps** (`sweep.cjs`: every choice-group combination × every slider step) at
  390/32, 768/32 and 1280/16: Langevin 33 states, forward 102, sampler 12, prior 16, digits 3;
  0 issues at every width; no console errors. Largest control-to-target gap: 612 px at 390/32
  (prior lab), 318 at 768/32 — under one viewport.
- **Anchors** (`anchors.cjs`): all twelve cross-lesson links load their lesson and every `#id`
  exists.
- **Practice leaks** (`leak-check.py` on the rendered body outside §12 with drawing labels and
  descriptions, all swept lab readouts, and every file in `public/learn-code/score-sde/`): only
  numeric coincidences (0.671 a noise sd in the forward lab, 0.027 a W1 readout, digit pixel
  values in the JSON) and two code names the solutions point to (`model.eps` in the core, the
  bridge's loop over `scheduler.timesteps`, which is the convention practice 6 asks the learner
  to apply to a different scheduler). No lab reaches any practice setup: the labs use the fixed
  two-bump data; the practices use single normals, other points and other SDE settings.
- **Process words**: none in learner text after two fixes ("revised" in a citation, "original"
  in data-provenance.md).
- `node scripts/find-jsx-comma-text.mjs` on the four JSX files: clean. `npm run check:content`:
  see below.

Looked at: every figure and lab at 1280/16 and 390/32 (screenshots in `score-sde/chk/out-*`),
and lab states listed in the prose (Langevin blocks 0, 1, 6, 10 in all modes; sampler N = 5, 20,
100 both samplers; prior σ_max 1–8 both processes and starts; digits all three).

**Open.** Independent review not yet done. No real learner walkthrough. For the coordinator:
(1) DDIM is linked as "(planned)" in §7 and the ending as the brief asked; the DDIM page now
renders in this build, so the word "planned" should go once it is published. (2) The blueprint
in research.md can be copied into the catalogue. (3) The topic note's status line can be set to
implemented. No shared change needed.

## Closure (round 1, 18 December 2026)

Independent closure reviewer; I did not write this lesson. No earlier independent review existed,
so round 1 reviewed the whole lesson against `skills/lesson-authoring/SKILL.md`, its references,
the RUBRIC and the closure bar, plus the drafted blueprint and the topic note. Server
http://localhost:4796 (dist-review293, build started 07:19:50); every topic source (topic entry
07:02, the four `score-sde-reading-flow` files 06:26–07:10, `score-sde-models.js` 06:35, all of
`public/learn-code/score-sde/` 06:10–07:02) is older than the build, and the bundle contains the
current text.

**Verdict: not accepted — five material findings, all small text fixes; then minors.**

### Material findings (block closure)

1. **[A] Wrong numbers in four sentences.**
   - §4, paragraph after the `sde_marginals.py` output: ᾱ and e^(−∫β) "agree to three decimals at
     every row". Row 100 is 0.89702 against 0.89628 (difference 7.4 × 10⁻⁴; 0.897 against 0.896).
     Fix: "agree to within 0.001".
   - Same paragraph: the simulation matches the kernel "to within 0.01 in the mean". VE at t = 1 is
     0.1614 against 0.1746, a difference of 0.013 (about one standard error, 4.1/√100,000). Fix:
     "within 0.014 in the mean" (the 0.6% for the variance is right).
   - §7, after `flow_ode_1d.py`: F₁ "differs from the standard normal's only in the fifth decimal".
     Recomputed: max |F₁ − Φ| = 4.5 × 10⁻⁴ (the mean of x(1) is c₁ × 0.17 = 0.0011), so it differs
     in the fourth decimal. Fix: "by less than 0.0005".
   - §8, after `error_sources_1d.py`: the trained network's 0.024–0.039 is "about the size of the
     worst prior mismatch above". The worst above is 0.099 (σ_max = 1, ODE). Fix: compare with
     the mismatch at σ_max = 2 (SDE 0.031) or σ_max = 4 (ODE 0.030), or say "a third of the worst".
2. **[A] Mixed sampler results worded against the stated noise floor.**
   - §6, after `reverse_samplers_1d.py`: the paragraph says differences below about 0.009 are
     sampling noise, then that for VE predictor–corrector "wins slightly (0.0055 against 0.0075)".
     Both values are under that floor. Fix: "for VE the two are equal within the noise (0.0055
     and 0.0075); for VP it loses (0.0211 against 0.0083)". The conclusion then follows: at equal
     cost the corrector does not pay here.
   - §6 SamplerLab walk-through: "From 20 to 100 steps it is clearly closer to the data than the
     predictor alone". At 100 steps the lab shows 0.007 against 0.012, both under the 0.014 floor
     that its own readout prints, and at 1,000 steps predictor–corrector is 0.018 against 0.005.
     Fix: limit "clearly closer" to 20 and 50 steps (0.024 against 0.050, 0.008 against 0.025) and
     say that from 100 steps both are at the noise level.
3. **[A] §3 seed-spread claim contradicts its own table.** "The proportions are decided around
   σ = 0.543 … and there the errors are largest." The table gives errors at σ = 0.01 of 0.065
   (seed 0) and 0.087 (seed 1), larger than their 0.058 and 0.065 at σ = 0.543. "The score errors
   explain why" also overclaims from three seeds. What the table does show is that the ranking of
   the errors at σ = 0.543 (0.058 < 0.065 < 0.097) matches the ranking of the share errors
   (0.014 < 0.036 < 0.080), while at σ = 0.01 it does not (seed 2 has the smallest error there and
   the worst share). Fix: say that, and call it consistent with the proportions being decided
   near σ ≈ 0.54, not proof of it. The programme is fine: the seeds change only the network's
   initialisation and batches; the data, the start and the sampling noise are shared.
4. **[A] Missing conditions on the reverse-time equations.** §5 states the reverse SDE and says
   "Anderson, 1982, proved that the reversal of a diffusion is a diffusion of this form" with no
   start condition and no qualification. §11 says the γ family "has the same marginals p_t at
   every time", again without a start condition, even though §8 has just shown that a wrong start
   changes the result. (§7's ODE statement has its condition, "started from p₁".) Fix: one clause
   in §5, "started from p₁ at t = 1, its solutions have the marginals p_t of the forward SDE at
   every time (Anderson proved this under regularity conditions on f, g and p_t)", and "when
   started from p₁" in §11.
5. **[B] One symbol, two orderings (§10).** §3 numbers the noise levels downwards, σ₁ > σ₂ > … >
   σ_L. §10 says `step_pred` "adds noise of variance σ_i² − σ_{i−1}²", which requires σ_{i−1} < σ_i,
   diffusers' upward numbering. Read with §3's numbering the variance is negative. Fix: say "with
   the levels numbered upwards, as diffusers does (σ_{i−1} < σ_i)" or write the step in §3's
   numbering, σ_i² − σ_{i+1}².

### Minor findings

1. §6 uses η for the corrector with x ← x + η s + √(2η) z, half of §1's η (the page says "step 2η
   in section 1's form"), and practice 5 uses that η. It is disclosed, but the blueprint's review
   focus asks for one symbol per meaning: use ε (the paper's letter) for the corrector.
2. `s` means a standard deviation in §1 ((m − x)/s², −1/s) and practice 1's hint, and a score
   everywhere else (s_θ, ‖s‖, practice 4's hint "g² s h"). Use another letter for the sd.
3. PipelineFigure labels the target "-z / std" where the prose writes d_t; SVG labels use a
   hyphen for minus ("-3.4", "-0.735", "-z") where the prose uses "−".
4. ForwardSdeLab upper panel: time runs down the panel, but only "t = 0" is labelled; the dashed
   line at the current time has no label. Label it "t = …".
5. §9 DigitsLab paragraph: "against about ±1.9 for the other two". Recomputed from the saved
   JSON: reverse SDE −1.85 to 1.86, predictor–corrector −1.54 to 1.60. Say "within ±1.9".
6. §9: the per-pixel baseline adds one to every count (`+ 1.0`); "counted from the training
   images" should say so.
7. Practice 6 solution: with `i` = 0 at the first step the VP scheduler gets t = 0, where the
   kernel's sd is 0, so the first step already divides by zero; "from the second step on" misses
   this. Add one clause.
8. SdePictureFigure: the two-bump shading at t = 0 is very faint at 1280/16 and 390/32 (visible
   only when brightened, `z-sde-left.png`); the prose says "At the left the shading is the two
   bumps". Raise the contrast near t = 0.
9. The "predictor–corrector" toggle wraps at its hyphen at 390/32 (Langevin "ten levels,
   annealed" also wraps at the space). Not a mid-word split; note only.
10. Coordinator: DDIM is linked as "(planned)" in §7 and the ending, but its page renders in this
    build; drop "planned" when it is published. The topic note's Resolution line is still "not
    yet reviewed"; set it once this closes. SKILL.md asks for an independent design review before
    a substantive implementation; none is recorded for this new lesson.

### Blueprint and topic note

- **Blueprint** (research.md): every plan field is present (summary, prerequisites by exact
  catalogue title, observable outcomes, sequence, visual with an explicit type, question and
  interaction, practice task and success, specific misconceptions, sources as URLs, depth, review
  focus). Each of the eight outcomes is taught and practised (§1–§10, practices 1–8); the seven
  misconceptions are each addressed where the blueprint says. Its review focus ("one symbol per
  meaning", σ ordering) is what material 5 and minors 1–2 break. Fit for the catalogue once those
  are fixed.
- **Topic note** `score-based-models-sdes.md` (prior mismatch: SDE contracts, ODE transports):
  really taught. §8's PriorLab and `error_sources_1d.py` measure prior mismatch, score error and
  discretisation separately on the two-bump data, Part 2 shows the SDE's tolerance does not
  extend to a wrong score (the note's "not a guarantee for learned scores"), §11 explains the
  contraction through the γ family, the Itô lesson's Gaussian fixture is linked (that lesson
  holds the 0.5035 / 0.0343 factors), and time-direction signs are explicit ("dt negative").

### What I checked

- **Numbers** (`nums.py`): score zero −0.3195; Langevin hand step 0.5675; DSM weights 0.224,
  0.356, 0.224, 0.129, 0.067 and average −0.174; step sizes 3.2 and 160, factor −3.76;
  c₀.₅ = 0.2812, d₀.₅ = 0.9597, √ᾱ₅₀₀ = 0.2803; traced x(t) = −0.7347, target 1.042;
  Euler–Maruyama hand step (g² = 0.479, score 3.755, mean 0.5180, sd 0.0692); g(1)² × 0.2 = 38.3;
  corrector η = 0.002048; log₂ 17 = 4.0875. Practices 1–5 and 8 recomputed to the printed digits
  (practice 3 also as a 500-step chain: √ᾱ₂₀₀ = 0.6597); practice 6's β(999) = 19,880.
- **Bits per pixel**: `bits_per_pixel` computes −(log p(y) + 64 log(2/17)) / (64 ln 2) for one
  uniformly dequantised point per image, with the exact Jacobian trace; by Jensen its expectation
  is an upper bound on the discrete cost, as the page and data-provenance.md say. The no-model
  cost is log₂ 17. The wording of the mixed result (median beats raw storage, mean dragged by a
  3.4% tail, a per-pixel histogram beats it, the comparison slightly favours the histogram) is
  accurate.
- **Programmes**: all nine rerun from a scratch copy with `python -B -E -s` and HF offline flags
  (no weights; diffusers needs none; digits ship with scikit-learn): every page output equals
  stdout byte for byte, `digits-sde-samples.json` is byte-identical, no stderr (`cmp.py`). So the
  post-run docstring edit to `score_sde_digits.py` changed no output. No `__pycache__` in
  `public/`. Digits JSON claims rechecked: 15, 17 and 14 sure of 24; no image labelled alike by
  all three; ODE range −3.10 to 2.93; 590 evaluations.
- **Browser models**: `verify-models.mjs` rerun, all checks pass; every lab value quoted in the
  prose matches (Langevin 47.6/36.4/44.9%, one level 48.1% and 1.91; forward merge at t = 0.20;
  sampler 37.5% and 0.050 at 20, 1.293 at 5, 0.024 PC at 20; prior 0.094/37.3%/0.099,
  0.0007, 0.050/0.120, ODE 0.054/0.029/0.014).
- **Page** (`page.cjs`, direct load, every `<details>` open) at 390×844/32, 768×1024/32,
  1280×900/32 and 1280×900/16: overflow 0, no scrolling drawing, table or equation, no mid-word
  split, no raw TeX outside file names, no literal undefined/NaN/null/Infinity, no drawing-label
  issue, no console error. `find-jsx-comma-text.mjs` clean on the four JSX files; CSS braces
  36/36; no JSX line-break run-ons; process-word grep clean ("the method's author" is the subject).
- **Labs, grid sweeps** (`sweep.cjs`: every combination of choice groups × every slider step) at
  390/32, 768/32, 1280/32 and 1280/16: Langevin 33 states, forward 102, sampler 12, prior 16,
  digits 3; 0 label issues at every width; no console errors. Largest control-to-target gap
  (nearest edge of drawing, readout and key, every state): 612 px at 390/32 (prior lab; viewport
  844), 318 at 768/32, 236 at 1280/32, 118 at 1280/16.
- **Looked at** every figure and lab at 390/32 and 1280/16, and lab states (`states.cjs`): forward
  VP 0.5/1, VE 0.72/1; Langevin annealed 0/1, one level 10, data score 10; sampler EM 5, PC 100
  and 1000; prior σ_max 8 SDE, σ_max 1 ODE from true p₁; digits ODE.
- **Practice leaks** (answers and setup phrases against the body outside §12 with drawing labels
  and descriptions, all swept readouts at four widths, and every text file of the bundle): only
  numeric coincidences (0.671 a forward-lab sd, 0.027 within 0.0271, 2.8 in "−2.8, p 0.36") and
  `model.eps` inside the core's loss, which the hint sends the learner to read. No leak.
- **Anchors** (`anchors.cjs`): all twelve cross-lesson links load their lesson and every `#id`
  exists.
- **Ledger proposal**: all 20 raw-byte SHA-256 hashes in `ledger-row-proposal.json` match.

Evidence: `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/closure/sde/`
(`nums.py`, `cmp.py`, `out-*.txt`, `sweep-*.json`, `readouts-*.txt`, `out-390-32/` and other
`out-*` folders, `st-390-32/`, `z-sde-left.png`).

Round 2 scope: the five material items, the minors the author takes, and regressions.

## Corrections (after closure round 1, 18 December 2026)

Author's fixes, in the order of the closure above. All are in `score-sde.jsx` unless named.

**Material**

1. Numbers. §4: "agree to within 0.001 at every row" (row 100 differs by 7.4 × 10⁻⁴) and "within
   0.014 in the mean" (VE at t = 1). §7: F₁ differs from the standard normal's "by less than
   0.0005". §8 Part 2: the trained network's 0.024–0.039 is now compared with the prior mismatch
   at σ_max = 2 for the SDE (0.031) and σ_max = 4 for the ODE (0.030), not with the worst one.
2. Noise floor. §6 output paragraph: "For VE the two are equal within the noise (0.0055 and
   0.0075); for VP it loses (0.0211 against 0.0083)", ending "at equal cost, the corrector does
   not pay". SamplerLab walk-through: "At 20 and 50 steps it is clearly closer … 0.024 against
   0.050 and 0.008 against 0.025 …; from 100 steps on both are at the noise level of 4,000
   samples."
3. §3 seeds: "The score errors explain why" removed. The paragraph now gives the share errors
   (0.014, 0.036, 0.080), says the errors at σ = 0.543 rank the seeds in the same order while
   those at σ = 0.01 do not (seed 2 smallest error, worst share), and calls this consistent with
   the proportions being decided near σ ≈ 0.54, not proof.
4. Conditions. §5: "Started from p₁ at t = 1, its solutions have the marginals p_t of the forward
   SDE at every time; Anderson (1982) proved that the reversal of a diffusion is a diffusion of
   this form, under regularity conditions on f, g and p_t." §11: "… has the same marginals p_t at
   every time when started from p₁."
5. §10: the levels in `step_pred` are now stated as "numbered upwards as diffusers numbers them
   (σ_{i−1} < σ_i, the opposite of section 3)".

**Minor**

1. Corrector step size is ε in §6 (equation, worked number, "Langevin dynamics with step η = 2ε
   in section 1's form") and in practice 5 (prompt, hint, solution). η stays the Langevin step.
2. The standard deviation in §1 and practice 1's hint is τ: (m − x)/τ², −1/τ, N(m, τ²).
3. PipelineFigure: target label "−z / dₜ"; its description says "−z / dₜ = −z / 0.96". The SVG
   labels already use U+2212 (`num()` and the hard-coded strings); the hyphen-like look is the
   monospace font's minus glyph, so no change there.
4. ForwardSdeLab: the dashed current-time line is labelled "t = …" in a right margin, and "t = 0"
   marks the top of the panel (hidden when within 7 steps of it, so the two never collide); the
   drawing description says the trace runs from t = 0 at the top down to the dashed line. The
   first build put the label in a 46-unit margin, where "t = 0.02" stuck out; the margin is now 58
   units (rechecked in the sweeps below).
5. §9 DigitsLab paragraph: "against values within ±1.9 for the other two".
6. §9: the per-pixel baseline is "counted from the training images with one added to every count
   so that no level has probability zero".
7. Practice 6 solution: "the first step, with i = 0, asks for t = 0, where the kernel's standard
   deviation is 0 and the conversion divides by zero, and from the second step on …".
8. SdePictureFigure: shading uses 72 rows instead of 48 and a stronger cyan (alpha up to 0.5), so
   the two narrow bumps at t = 0 are visible at 390/32 and 1280/16 (looked at).
9. Toggle wrapping at 390/32 not changed (optional; a nowrap button would not fit the 350 px
   column at 32 px text).
10. Left to the coordinator as asked: "(planned)" DDIM wording and the topic note.

**Checks rerun** on a fresh build (`dist-new-sde`, port 7255, built after every edit above):
`verify-models.mjs` all 7 checks pass (lab values and practice answers unchanged); lab sweeps at
390/32 and 1280/16 (all choice combinations × every slider step); page checks at 390/32, 768/32,
1280/16 and 1280/32; leak check; `find-jsx-comma-text.mjs` clean; `npm run check:content` passed.
Results are listed below. No programme or saved output changed. `ledger-row-proposal.json`
hashes refreshed.

Results of the rerun: `verify-models.mjs` 7/7 ok. Sweeps: 0 issues at 390/32 and 1280/16 in all
five labs (Langevin 33 states, forward 102, sampler 12, prior 16, digits 3); largest control gap
612 px at 390/32 and 118 px at 1280/16. Page checks at 390/32, 768/32, 1280/16 and 1280/32:
overflow 0, no scrollers, no mid-word splits, no raw TeX outside file names, no literal null
words, no drawing-label issues, no console errors. Leak check: the same numeric coincidences as
before (0.671, 0.027, digit pixel values) and the two code names, no leak. `check:content` passed.
Evidence: `scratchpad/score-sde/chk/` (`sw390d.log`, `sw1280d.log`, `pd-*.json`, `out-390-32/`).

- Coordinator edit (18 December 2026, before round 2): DDIM is now published, so "(planned)" was removed after both DDIM links (§7 and the ending) in score-sde.jsx; the hash was refreshed.

## Closure recheck (round 2, 18 December 2026)

Scope per the recheck rule: the five round-1 material items, the minors taken, the author's two
decisions, and regressions. Server http://localhost:4796, dist-review296, build start 08:03:50.
Every topic source is older: `score-sde.jsx` 08:03:36 (coordinator's DDIM edit), `ScLabs.jsx`
07:53, `ScFigures.jsx` 07:48, the rest unchanged since round 1. The served bundle
(`score-sde-CJlj-Twb.js`) contains the new text. All 20 raw-byte SHA-256 hashes in
`ledger-row-proposal.json` match.

**Verdict: ACCEPT.**

### Closed

- **M1 numbers**: §4 "agrees to within 0.001 at every row" (largest difference 7.4 × 10⁻⁴) and
  "within 0.014 in the mean" (0.0132); §7 "by less than 0.0005" (4.5 × 10⁻⁴); §8 Part 2 now
  compared with σ_max = 2 SDE 0.031 and σ_max = 4 ODE 0.030. All correct against the outputs.
- **M2 noise floor**: §6 "For VE the two are equal within the noise (0.0055 and 0.0075); for VP
  it loses (0.0211 against 0.0083)"; lab walk-through limited to 20 and 50 steps (0.024/0.050,
  0.008/0.025, matching `verify-models.mjs`), "from 100 steps on both are at the noise level".
- **M3 seeds**: share errors 0.014/0.036/0.080 are right (|0.364 − 0.35| etc.); the ranking
  statement at σ = 0.543 and its failure at σ = 0.01 match the table; "not proof" wording fine.
- **M4 conditions**: §5 now states the start at p₁ and Anderson's regularity conditions; §11 adds
  "when started from p₁".
- **M5 ordering**: §10 states diffusers' upward numbering (σ_{i−1} < σ_i, "the opposite of
  section 3"), so the variance is positive.
- **Minors 1–8**: corrector step is ϵ (`\epsilon`, a different glyph from the noise guess ε_θ
  written `\varepsilon`) in §6 and practice 5, with "η = 2ϵ in section 1's form"; the standard
  deviation in §1 and practice 1's hint is τ; PipelineFigure reads "−z / dₜ"; ForwardSdeLab labels
  the dashed line "t = …" in a right margin, with "t = 0" at the top (looked at t = 0.2, 0.5, 1 at
  390/32: label clear of the line and the paths; the sweep of all 51 steps × both SDEs found no
  outside or overlapping label); "within ±1.9"; add-one counts stated; practice 6 mentions the
  division by zero at i = 0; SdePictureFigure's denser, stronger shading now shows both bumps at
  t = 0 at 390/32.
- **Author's decisions accepted.** Minor 9 (toggle wrapping at its hyphen) stays: it is a break at
  a hyphen, not mid-word, and a nowrap button would not fit 350 px at 32 px. Minus signs: the
  author is right and my round-1 note was wrong. `num()`/`fixed()` in `ScShared.jsx` replace '-'
  with U+2212, `ScFigures.jsx` contains 9 literal U+2212 bytes, and no hyphen-minus label strings
  are left. The rendered text reads "−3.4"; it is the monospace glyph that looks short.
- **DDIM links**: "(planned)" is gone after both DDIM links (the remaining "(planned)" belongs to
  Latent Diffusion, which is correct), and the link loads "Diffusion Forward/Reverse Processes &
  DDIM Sampling".

### Regression checks

- Page (`page.cjs`, direct load, every `<details>` open) at 390/32, 768/32, 1280/16 and 1280/32:
  overflow 0, no scrollers, no mid-word split, no raw TeX outside file names, no literal null
  words, no drawing-label issue, no console error.
- Lab sweeps (`sweep.cjs`, every choice combination × every slider step) at the same four widths:
  Langevin 33, forward 102, sampler 12, prior 16, digits 3 states, 0 issues everywhere, no console
  errors; largest control gap 612 px at 390/32 (viewport 844), 318 at 768/32, 236 at 1280/32, 118
  at 1280/16. These are unchanged from round 1.
- Leak check on the new numbers (0.014, 0.036, 0.080, 0.0005, 0.031, 0.030): the only overlap is
  §3's share error 0.080 against practice 3's c₁ = 0.080. These are unrelated quantities, and
  practice 3's setup is not reachable from §3, so it is not a leak. No other practice answer or setup appears.
- Programmes and saved outputs were unchanged (hashes identical to round 1, where all nine reran byte
  for byte).

Evidence: `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/closure/sde/`
(round-2 `out-*`, `sweep-*.json`, `readouts-*.txt`, `st-390-32/`, `z-00-*.png`, `z-01-*.png`;
round 1 moved to `r1/`).
