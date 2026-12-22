# Diffusion Forward/Reverse Processes & DDIM Sampling: review record

## Author record

New lesson, revision 1, full mode, written 18 December 2026 under the lesson-authoring skill.
This is the author's own record; it is not an independent review.

**Scope.** No catalogue blueprint existed. I drafted one at the top of [research.md](research.md)
using the plan fields of `cross-domain-expansion.js` (visual with an explicit type, sources as
URLs); the shared curriculum files were not edited. The lesson starts where the DDPM lesson stops
and links its anchors (#2, #3, #4, #5, #6, #7, #8, #9, #10) instead of re-teaching the forward
closed form, schedules, ancestral sampling or ε-prediction. It teaches: the loss uses only the
marginals; the non-Markovian forward family; the family's reverse step, variance budget, σ(η) and
η = 1 = DDPM; Theorem 1 with its condition; the sampling step and skipping steps; the deterministic
sampler as a map (1-D quantile map), consistency, encoding and slerp; the Euler/ODE reading in
scaled coordinates (probability-flow ODE named only; `score-based-models-sdes` linked as planned,
no anchor); the diffusers DDIMScheduler bridge. Also linked: foundation lesson (#4), VAE & ELBO
(#2), ODE lesson (#10), neural ODE lesson (#8), and planned lessons (sampler numerics,
consistency models, flow matching, editing) without anchors. Coverage map, sources and claim
ledger: [research.md](research.md).

**Route.** Shared opening (summary, prerequisites, exploration, first-pass route), nine numbered
sections, practice and the shared ending. Section anchors:

1. `1-the-loss-never-sees-the-chain` — GraphFigure (family), `forward_family.py`, FamilyLab.
2. `2-a-family-of-reverse-steps` — the step, marginal argument, HandStepFigure, σ(η), η = 1 = DDPM,
   `hand_step.py`.
3. `3-one-network-serves-the-whole-family` — gap = c_t(ε − ε̂), γ_t, Theorem 1 and its condition,
   a check question.
4. `4-sampling-with-fewer-steps` — equation 12, implicit model, sub-sequences, GraphFigure (skip),
   `ddim_core.py`, `ddim_1d.py`, SamplerLab, `ddim_2d.py`, SpiralLab.
5. `5-a-deterministic-map-from-noise-to-data` — quantile map, MapLab, consistency on the spiral.
6. `6-real-data-digits-in-fewer-steps` — `ddim_digits.py`, DigitsLab, ConsistencyFigure,
   encoding, slerp and WalkFigure.
7. `7-the-differential-equation-behind-the-step` — scaled coordinates, Euler step, ODE,
   `ode_view.py`, OdeLab, Karras et al., probability-flow ODE named.
8. `8-the-same-sampler-in-a-library` — `ddim_bridge.py`: numbering, `timestep_spacing`
   (leading vs trailing), `eta`, `clip_sample`.
9. `9-deeper-what-the-paper-measured-and-where-it-leads` — table 1 including σ̂, limits, other
   members of the family.
10. `10-practice` — eight tasks with hints and solutions (six core, two deeper).

**Programmes.** `public/learn-code/ddim/`: README.md, data-provenance.md, `ddim_core.py`,
`forward_family.py`, `hand_step.py`, `ddim_1d.py`, `ddim_2d.py`, `ode_view.py`, `ddim_digits.py`,
`ddim_bridge.py`, byte-identical copies of DDPM's `ddpm_core.py` and `mixture_1d.py`, and the saved
results the drawings read (`ddim-2d-runs.json`, `ddim-digits.json`). The 1-D and spiral programmes
read the DDPM lesson's saved networks from `../ddpm/` (README explains the side-by-side layout).
The digit network is retrained with DDPM's code and seeds; its printed losses equal the DDPM
lesson's output, which the page states as the evidence. Every output on the page is verbatim
stdout of a run here (Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0+cu124 with CUDA hidden,
scikit-learn 1.7.2, diffusers 0.35.2). Nothing was installed; nothing was downloaded except the
papers read for research (text extracted, PDFs deleted).

**Wiring.** Manifest entry `diffusion-forward-reverse-processes-ddim-sampling` →
`./topics/ddim.jsx`, after the DDPM entry. No blueprint file (that would edit the shared
`blueprints/index.js`). Lab components in `src/learn/components/lesson-labs/ddim-reading-flow/`
(`DiShared.jsx` and `ddim-reader.css` are a copy of the DDPM primitives under `di-` names;
`DiFigures.jsx`, `DiLabs.jsx`); browser model module `src/learn/data/ddim-models.js`, which imports
DDPM's `ddpm-models.js` without changing it. No shared component or CSS was edited. Builds
regenerated `src/learn/data/generated/*`.

### Checks run

On the final build (`dist-new-ddim`, port 7254), Edge with a persistent profile whose default font
is 32 px, and with the 16 px default. Check scripts in the session scratch folder (`ddim/`:
`sweep.cjs`, `textcheck.cjs`, `states.cjs`, `shots.cjs`, `bodytext.cjs`, `rerun.sh`,
`compare_outputs.py`, `lc/labelcheck.cjs`); kept here: `lab-values.mjs` and `leak-check.py`.

- **Programmes.** All seven rerun from a scratch copy laid out like the site (`rerun.sh`): every
  output shown equals the rerun's stdout byte for byte; both JSON files byte-identical; no stderr;
  no `__pycache__` in `public/`.
- **Browser models against Python.** `lab-values.mjs` prints every lab value over all reachable
  states, and checks the JS deterministic map and quantile map against `ddim_1d.py`'s rows (equal
  to the printed digits, one value differs by 0.001 from grid integration), σ² of the hand step
  (0.0179, 0.0714), ρ₁₀₀ and the visited steps. Every lab number in the prose is taken from it.
- **Label sweep** (`sweep.cjs`, every combination of each lab's choice groups × every slider value):
  family 306, sampler 24, spiral 8, map 12, digits 4, ODE 4 states; checks labels ≥ 12 px, inside
  the drawing, no overlaps, no stroke or fill through a label, no literal undefined/NaN/Infinity/null,
  no page overflow, no console error. 0 issues at 390/32, 768/32 and 1280/16. Fixed on
  the way: graph-node circles filled under their labels (now unfilled), ODE paths measured outside
  the clip (now cut to the window geometrically). Independent `labelcheck.cjs` (closure tool) at
  390/32: 0 issues on 82 SVGs and all lab states it drives.
- **Text and layout** (`textcheck.cjs`, all `<details>` open) at 390/32, 768/32, 1280/16, 1280/32,
  390/16: page overflow 0, no scrolling equation, no mid-word break, no bare monospace; raw-notation
  hits only programme file names. Largest control-to-target gap 459 px (390/32, sampler), 262 px
  (768/32 and 1280/32), 85 px (1280/16), all under one viewport.
- **Looked at** every figure and lab at 1280/16 and 390/32, and states: family η = 0.5/1 and steps
  0/1000; sampler S = 1, 2, 10, 1000 and η = 0.5/1; spiral S = 5/50, η = 1; map S = 2/10/1000 and
  η = 1; digits all runs; ODE S = 5/50. Prose corrected to match (W1 printed to four decimals; "ten
  straight jumps"; the walk's middle images described as the classifier's 0s; map readout wording).
- **Practice leaks** (`leak-check.py` on the rendered body with drawing labels, descriptions and
  programme listings and outputs, on `lab-values.mjs` output over all states, and on every file in
  `public/learn-code/ddim/` including JSON): 30 hits, all numeric coincidences of unrelated
  quantities (JSON pixel values, the x_T grid "1.5", a spiral distance "0.0243", the family lab's step
  numbers 390 and 140, "four steps" in a sentence about distillation). No
  practice setup is reachable by a lab: labs use the two-bump data, linear schedule and fixed
  hand example; practices use other numbers, data and contexts. No programme computes a practice
  answer.
- **Process words**: none in learner text (subject uses only: "new training", "new variable",
  "earlier step").
- `node scripts/find-jsx-comma-text.mjs` on the JSX files: clean. `npm run check:content`: passed.

**Open.** Independent review not yet done; no real learner walkthrough. For the coordinator:
copy the drafted blueprint into the catalogue if wanted (the generated navigation shows no
prerequisites for this topic); the DDPM lesson's links to this id now resolve. Shared change
needed: none.

## Closure (round 1, 18 December 2026)

Independent closure reviewer. Server http://localhost:4795 (`dist-review292`, build started 07:06:34);
every topic source (`ddim.jsx` 06:56, `DiLabs.jsx` 06:54, `DiFigures.jsx` 06:46, `DiShared.jsx` 07:05,
`ddim-reader.css`, `ddim-models.js`, `ddpm-models.js`, `public/learn-code/ddim/*`) is older than the build.

**Verdict: not accepted.** Five blocking items; the rest of the lesson checks out (programmes, labs,
drawings, leaks, layout).

### Blocking

1. **Practice 3 solution, wrong count.** "leading has three, including step 1": the leading list is
   876, 751, 626, 501, 376, 251, 126, 1, and only 126 and 1 are at or below 250 (251 is above).
   Fix: "two (126 and 1)" (quadratic four, even two, leading two), and adjust the comparison.
2. **Practice 8 solution, two wrong numbers.** (a) "against four with even spacing": 1000, 900, …, 100
   has three steps below 400 (300, 200, 100); step 400 itself has ρ = 2.03, so it is not where ρ < 2.
   (b) "step 10 (ρ = 0.10)": ρ₁₀ = 0.044 for this schedule (√((1−ᾱ₁₀)/ᾱ₁₀), ᾱ₁₀ = 0.99811), and
   the `ode_view.py` output on the same page prints 0.044 for step 10. Fix both; keep the hint's "below
   step 400" consistent with the count (the ρ = 2 boundary is step 396).
3. **§7 symbol reuse.** `c` is the single data point ("If the data were a single point c … lands exactly
   on c") and, two paragraphs later in the same section, the quadratic spacing constant in
   τᵢ = ⌊c i²⌋ (also practices 3 and 8), besides §3's gap coefficient c_t. Fix: rename one (e.g. the
   data point a, or the spacing constant k) everywhere it appears.
4. **§7 ODE, undefined symbol and missing condition.** The displayed equation uses t(ρ), which is never
   defined, and the reading needs the network at noise levels between the trained integer steps. Fix:
   define t(ρ) as the step whose noise ratio is ρ (it exists because ρₜ increases with t), say that the
   ODE treats t as continuous and the DDIM step evaluates the slope only at the visited steps, and in the
   next paragraph qualify "an ODE whose flow carries the noise distribution to the data distribution"
   with "with the best possible noise prediction" (as the following sentence already does for
   Proposition 1).
5. **§9 η comparison misstated.** "On the toy data of this lesson the same ordering appears, more weakly;
   in particular the deterministic sampler is slightly behind DDPM on the spiral at 1,000 steps, as it
   is on CIFAR10 against σ̂." At 1,000 steps CIFAR10's η rows go the other way (η = 0 4.04 beats η = 1
   4.73), while on the spiral η = 1 is ahead (0.0160 vs 0.0182); and the spiral's η = 1 is σ² = β̃, not
   σ̂, which was not run here. Fix: say the paper's ordering appears clearly on the two-bump data with
   the exact prediction (η = 0 ahead at every S ≥ 5), weakly with the trained 1-D network, and not on
   the spiral, where the two η values are within noise and η = 1 is slightly ahead at 1,000 steps;
   drop the σ̂ analogy or say σ̂ was not run.

### Minor

1. §4, right half of the 1-D table: "the advantage of η = 0 is smaller and shrinks as the steps
   increase" — at S = 5 the trained gap (0.2262 vs 0.2847) is larger than the exact-prediction gap
   (0.2435 vs 0.2753). Say "from 10 steps on".
2. §6: "about as often as for DDPM's samples with 1,000 steps (45.6%)". This page's η = 1 row uses
   σ² = β̃ and its own starts; the DDPM lesson's digit run (σ² = β) printed 46.6% and 29 to 69 per digit.
   One clause would stop a learner comparing the two lessons from seeing a contradiction.
3. Practice 5 hint uses θ for the angle while ε_θ is the network throughout; use φ.
4. `ConsistencyFigure` aria-label contains raw "x_T".
5. `SamplerLab` aria-label says "with a dot at every step the sampler visits" also for S = 50, 100, 1000,
   where no dots are drawn.
6. `WalkFigure` draws 7 of the 9 walk images (indices 0, 2–6, 8) while the output prints 9 labels; say
   that two are left out, or show all nine where they fit.
7. Suggested (not required): one sentence contrasting η = 0 with the DDPM lesson's "no fresh noise" row
   (data → sample 0.9211), a likely confusion ("DDIM is DDPM with the noise dropped"); it could also join
   the blueprint's misconception list.
8. Coordinator: the score-based lesson is linked as "(planned)" and is being written in parallel; update
   the label when it lands. The prerequisite map in `cross-domain-expansion.js` has no entry for this
   title (author record says so).

### Blueprint (drafted in research.md, judged against the skill)

Has every field of the stored catalogue schema (topic-design.md): summary, outcomes (observable),
prerequisites with exact catalogue titles ("Denoising Diffusion Probabilistic Models (DDPM)",
"Entropy, Cross-Entropy & KL Divergence"), sequence, typed visual with question and interaction (matches
the sampler lab), practice task and success, misconceptions mapped to sections and practices, source URLs,
depth and review focus. Coverage map, claim ledger and departures are in the linked record as the skill
asks. Its review focus names notation as the risk; blocking items 3 and 4 are exactly that. Acceptable.

### What I checked

- **Programmes.** All seven rerun in a scratch copy laid out like the site with offline flags (nothing
  loads weights): every shown output equals stdout byte for byte, both JSON files byte-identical, no
  stderr; no `__pycache__` in `public/`. `ddim_digits.py`'s training path is line-for-line the same as
  `ddpm_digits.py` (global seed 0, same split, model built before any torch RNG use, `train(…, seed=1)`),
  and its four losses equal the DDPM page's output (0.1386 / 0.1161 / 0.1075 / 0.1029), so the "same
  network" claim holds. `ddpm_core.py` and `mixture_1d.py` are byte-identical to the DDPM copies.
  Practice 7 and 8 reference runs (author's `p7.py`, `p8.py`) reproduce 0.2553 / 0.0514 / 0.0122 /
  0.0022, sd 0.712 / 0.893 / 0.955 / 0.975, and 0.0615 vs 0.0808.
- **Numbers.** Recomputed with Python -B: hand step (0.373, −0.5779, σ² 0.0179 / 0.0714, centres 0.576 /
  0.593 / 0.661, c₂ −0.4226, γ 1.25 / 2.60 / 8.94, 0.627 → 0.4997 / 0.5438), exact correlation 0.5931,
  exact share 48.0% at step 500, √ᾱ₁₀₀₀ 0.0064, ρ values, ᾱ at 501 / 751 / 801 / 876 / 901 / 981,
  practices 1, 2, 4, 5, 6 (all correct; fresh-noise share of the budget 0.92–1.00 for P6's jumps),
  practices 3 and 8 (errors above), ODE-lab window counts 4 / 8 / 22. Paper table 1 values, Theorem 1
  wording and its unshared-parameter condition, footnote on σ = 0, eq. 12–16 match the paper as recorded.
  Lab values (`lab-values.mjs`) match every lab number in the prose (0.0820 / 0.0897 / 0.1213, 21.2%,
  0.0098, 0.0012, 0.0178 / 0.0020, 119–145 flipped, 0.146 / 0.085 / 0.036).
- **Labs**, every state (`labs.cjs`: family 3 × 101 slider steps, sampler 24, spiral 8, map 12, digits 4,
  ODE 4) at 390/32, 768/32 and 1280/16: labels ≥ 12 px, inside, no overlaps, no stroke or fill over a
  label, no literal undefined/NaN/null, no page overflow, no console error — 0 issues. Largest
  control-to-changed-element gap 459 px (390/32 sampler η), 262 (768/32), 66 (1280/16), all under one
  viewport. Defaults match the prose's starting states.
- **Page** (`page.cjs`, direct load, all details open) at 390/32, 768/32, 1280/32, 1280/16: overflow 0,
  no scrolling element, no mid-word split, raw-notation hits only programme file names, no literal
  words, no errors. `find-jsx-comma-text.mjs` clean; no JSX line-break run-ons; `ddim-reader.css`
  braces 36/36. No process words in learner text. Every cross-lesson anchor resolves (13 checked).
- **Looked at** every figure and the lab states family η 0/0.5/1 at 0/10/500/1000; sampler S 1/2/10/20/
  1000 × η; spiral 5/10/50 × η; map 2/10/1000 × η; digits all four; ODE all four, at 390/32 and 1280/16.
  Drawings agree with the prose (ten straight jumps, flattened map, jump near −0.4, four segments in the
  ODE window, consistency rows, slerp vs linear).
- **Practice leaks** (`leak.py` over the body outside §10 with drawing and aria labels, every lab readout
  of the swept states, `lab-values` output and every file in `public/learn-code/ddim/`): only numeric
  coincidences (family-lab step numbers such as 140 and 810, a correlation 0.593, a table value 0.0243);
  no setup or answer reachable.
- **Ledger proposal**: all 21 raw-byte SHA-256 hashes match the working copy.

Evidence: `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/closure/ddim/`
(`run/ddim/*.stdout`, `cmp.py`, `nums.py`, `prac/`, `labvalues.txt`, `labs-*/report.json`, `p*-*.json`,
`shots-390-32/`, `shots-1280-16/`, `leak.txt`, `anchors.cjs`).

Round 2 scope: the five blocking items, the minors the fixer takes, and regressions.

## Corrections (after closure round 1, 18 December 2026)

Author's fixes, in the order of the closure above.

**Blocking**

1. Practice 3 solution: "even spacing and leading have two each (250 and 125; 126 and 1), and
   leading's last step is step 1, right at the data"; quadratic still four.
2. Practice 8: hint now "at or below step 396" (ρ₃₉₆ = 1.990, ρ₃₉₇ = 2.0005, NumPy); solution
   lists the six quadratic steps with ρ < 2 (360, 250, 160, 90, 40, 10) against three for even
   spacing (300, 200, 100), and gives ρ₁₀ = 0.044, matching `ode_view.py`.
3. Symbols: the single data point of §7 is now m; the quadratic spacing constant is q everywhere
   (§7, practices 3 and 8). c_t in §3 is the only c left; k stays as leading's index.
4. §7: after the ODE, t(ρ) is defined as the step whose noise ratio is ρ (unique because ρ_t
   increases with t); the equation treats t as continuous and needs the network between trained
   steps, while the DDIM step evaluates the slope only at visited steps. The next paragraph now
   says the flow carries noise to data "with the best possible noise prediction".
5. §9: the toy comparison now says the paper's η ordering shows clearly on the two-bump data with
   the exact prediction (S ≥ 5), weakly with the trained 1-D network, and not on the spiral, where
   the η values are within noise and η = 1 is slightly ahead at 1,000 steps (0.0160 vs 0.0182);
   "σ̂ was not run here" replaces the σ̂ analogy.

**Minor**

1. §4: "from 10 steps on the advantage of η = 0 is smaller".
2. §6: clause added: the DDPM lesson's run printed 46.6% with σ² = β and other starting noise; this
   row is η = 1, σ² = β̃.
3. Practice 5 hint: angle φ.
4. ConsistencyFigure aria-label: "one per starting noise at step 1000" (no raw x_T).
5. SamplerLab aria-label mentions the dots only when S ≤ 20, as drawn.
6. WalkFigure: aria-label and prose say seven of nine images per walk are drawn, the second and
   eighth left out to fit narrow screens.
7. §5: sentence added contrasting η = 0 with the DDPM lesson's "no fresh noise" run (data → sample
   0.9211 there; 0.0159 for η = 0 at 1,000 steps here); added as misconception (h) in research.md.
8. Score-based link left as "(planned)" for the coordinator.

**Checks rerun** on a fresh build (`dist-new-ddim`, port 7254): page check at 390/32 and 1280/16
(overflow 0, no scrolling equation, no mid-word split, raw notation only in file names, largest
control gap 459 px at 390/32); grid label sweep at 390/32 and 1280/16 (every lab state: 0 issues, no console errors);
`lab-values.mjs` unchanged values; leak check: the same unrelated numeric coincidences as before;
`find-jsx-comma-text.mjs` clean; `npm run check:content` passed. No programme or JSON changed.
Ledger proposal hashes refreshed.

## Closure recheck (round 2, 18 December 2026)

Server http://localhost:4797 (`dist-review295`, build started 07:42:02). Changed sources (`ddim.jsx`,
`DiLabs.jsx`, `DiFigures.jsx`, 07:31:35) and all other topic files are older than the build.

**Verdict: ACCEPT.**

### Blocking items, all closed

1. Practice 3: even 250 and 125, leading 126 and 1 (two each), quadratic four; correct.
2. Practice 8: hint "at or below step 396" (ρ₃₉₆ = 1.9905, ρ₃₉₇ = 2.0005, recomputed); six quadratic
   steps 360, 250, 160, 90, 40, 10 against three even (300, 200, 100); ρ₁₀ = 0.044 matches `ode_view.py`.
3. Symbols: §7's data point is m and the spacing constant q in §7, practice 3 and practice 8; the only c
   left is §3's c_t and its use in the practice 2 solution (same quantity). Rendered text checked.
4. §7: t(ρ) defined after the ODE, existence and uniqueness from ρ_t increasing, the continuous-t
   condition and the visited-steps-only evaluation stated; the next paragraph carries "with the best
   possible noise prediction".
5. §9: ordering now stated per dataset (clear on two-bump exact, weak trained, not on the spiral with η = 1
   ahead 0.0160 vs 0.0182 at 1,000 steps); σ̂ marked as not run. All numbers match the outputs.

### Minors, all closed

§4 "from 10 steps on" (true: trained gaps at S ≥ 10 are below the exact-prediction gaps); §6 clause
(DDPM lesson 46.6%, σ² = β, other starts; this row σ² = β̃) correct against the DDPM page; practice 5 φ;
consistency aria label has no raw x_T; sampler aria label mentions dots only for S ≤ 20; walk figure
prose and aria say seven of nine (second and eighth omitted), matching `pick = [0, 2, 3, 4, 5, 6, 8]`;
§5 contrast sentence: 0.9211 is the DDPM page's "no fresh noise" data → sample, 0.0159 is this page's
η = 0, S = 1000 data → sample; the explanation is right. Minor 8 left to the coordinator as recorded.

### Regression checks

- Page check (direct load, all details open) at 390/32, 768/32, 1280/16: overflow 0, no scrolling
  element, no mid-word split, raw notation only programme file names, no literal words, no svg label
  issue, no console error.
- Every lab state (family 303, sampler 24, spiral 8, map 12, digits 4, ODE 4) at 390/32 and 1280/16:
  0 issues; largest control gap 459 px (390/32) and 112 px (1280/16), unchanged pattern.
- Leak check rerun on the new body: only the same numeric coincidences; the new numbers (396, the
  step lists, 0.9211 / 0.0159) do not appear outside the practice except programme output already
  shown in round 1 (the trailing list and ρ at step 10 in the `ode_view.py` table), which are given data,
  not answers.
- Ledger proposal: all 21 raw-byte SHA-256 hashes match the working copy. No programme or JSON changed
  (hashes of `public/learn-code/ddim/*` unchanged from round 1).

Evidence: `C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad/closure/ddim/r2/`
(`p*-*.json`, `out-*/body.txt`, `labs-*/report.json`, `leak.txt`).
