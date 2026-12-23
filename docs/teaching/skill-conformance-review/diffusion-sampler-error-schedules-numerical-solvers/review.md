# Diffusion Sampler Error, Schedules & Numerical Solvers: review record

## Author record

New lesson, revision 1, full mode, written 23 December 2026 under the lesson-authoring skill. This is
the author's own record; it is not an independent review. Scope, overlap, claim ledger, topic-note
dispositions and departures are in [research.md](research.md).

**Route.** Shared opening, ten numbered sections, practice (§11, nine tasks) and the shared ending.
Seven figures (`SeFigures.jsx`), one conversion table and two labs (`SeLabs.jsx`): `SamplerLab` (§6)
holds the network and 200 starts fixed while calls, solver and grid vary; `CouplingLab` (§7) holds or
changes the noise path.

**Programmes.** `public/learn-code/sampler-error/`. Every output block on the page is the stdout of a
run on this machine (Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, PyTorch 2.6.0+cu124 on the CPU,
diffusers 0.35.2). After their runs, `measure_order.py` lost a file-writing line and `churn.py` had
trailing spaces trimmed in a header; neither changes the printed numbers. `two_bumps.py` is a byte
copy of the consistency lesson's file.

**Measured results.**

- Start error 0.0018, model error 0.0087 (0.0082 and 0.0101 for two other training seeds). Halving
  the step of the reference moves it by 0.000003.
- Median-error orders: Euler 1.00; Heun, 2S and 2M about 2.
- Library agreement, largest end-point difference: `EDMEulerScheduler` 4.6e-07,
  `EDMDPMSolverMultistepScheduler` 1.6e-06, `HeunDiscreteScheduler` 1.0e-08,
  `DPMSolverMultistepScheduler` 1.3e-06 to 1.3e-05 (Karras timesteps are rounded there).
- The browser solvers match the Python programmes to about 1e-3 in mean error; the lab uses 200
  starts and the programmes 1,000.

**Limits.** One-dimensional data and a small network; no image model was run. Guidance uses exact
class predictions, so errors of a guided network outside its training range are described, not
measured. The churn faults were chosen by hand and their sizes adjusted after a first try; the case
that showed no clear repair is kept. Papers were read as extracts; UniPC only as its abstract.

**Checks run on the final build** (`dist-samplererr`, port 7273, Edge through Playwright).

- Topic URL loaded directly at 390, 768 and 1280 px with a 32 px default font and at 390 and 1280 px
  with 16 px. All 256 states of `SamplerLab` and all 10 of `CouplingLab` at each size: no label
  collision, clipped label, broken word, sideways scroll, page error or raw markup.
- The largest distance from the drawing to a control is 557 px (390 px wide, 32 px font; screen 844 px).
- Figure and lab screenshots looked at for 390, 768 and 1280 px.
- All eight result-printing programmes were run again after the last edit to them: every printed line
  is on the page.
- `check:content`, `check:repository` and `find-jsx-comma-text.mjs` pass.

**Found and fixed during these checks.** A clipped axis name in the first figure; a contents link whose
address did not match the heading of section 8; a wrong statement about overshoot on the even-σ grid;
a sentence that hid the rise from 64 to 128 steps in `CouplingLab` (one sample of 60 changes bump);
an undersized select label at large fonts.

## Closure (round 1)

Reviewed 23 December 2026 by an independent closure reviewer, on `localhost:4795` (`dist-review325`,
build started 10:55:32; every topic source is older, newest 10:39:03). All 23 hashes in
`ledger-row-proposal.json` match. Verdict: **not closed, 3 blocking defects.**

**Blocking**

1. **Practice 4 is answered by a lab state.** `SamplerLab` (§6) with Heun or 2S prints "23 calls, 12 steps"
   and "47 calls, 24 steps", which are the two results the practice asks for. Fix: choose a budget and a
   colleague's step count whose Heun/2S results are not among the lab's call choices (for example 36
   evaluations: 18 calls, 9 steps using 17 calls; colleague at 18 steps, 35 calls), and update the
   hint and solution.
2. **Four sentences contradict the lesson's own output.**
   a. §4, after `OrderFigure`: a misassigned sample "is wrong by more than a unit distance however small the
      step was". At 64 steps the one such sample is off by 0.67 (2S) and 0.63 (2M); at 16 steps the worst are
      0.84 and 0.88. By 128 steps it is right. Say the error is about 0.6 to 1.1 whenever the sample falls
      on the wrong side, and that smaller steps make this rarer.
   b. §7, "Path error": the median "at least halves with every doubling". Ancestral, 16 to 32 steps:
      0.0693 to 0.0354, a factor of 1.96. Say "about halves, or better".
   c. §9: the rounded timestep "costs nothing visible until 256 steps". The table shows 0.0020 against
      0.0022 at 64 steps (and small gains at 16 and 32). Say the difference is at most 0.0007 up to 128 steps
      and has no steady sign, and that at 256 steps it is as large as the solver error.
   d. §3, after `FloorFigure`: "More steps cannot help from there", with the total at 0.0087. The table
      just above gives 0.0082 at 127 calls; the fine run's total is 0.0081, because start and model
      errors partly cancel. Say the total levels off near 0.008, and that matching the model error at 63
      calls is a coincidence of rounding and cancellation.
3. **Terms used before they are taught, in the first-pass route.** §2 uses the score only through its formula,
   then relies on "the score points towards the data" and "a small Langevin move, which leaves the blurred
   distribution unchanged". The opening says the score lesson helps "from section 7 on", so a reader with
   the stated prerequisites has neither idea. Fix: gloss the score (slope of the log density of the noisy
   values) and the Langevin step in a phrase each, link where they are taught (DDPM §8, score lesson), and
   correct the opening. In §7, also say in a phrase what W1 measures.

**Minor**

- §4 counts wrongly: root-mean-square error, then "three more ways", then "the fourth way: too few steps" is five.
- Model error is violet in `FloorFigure`, where violet is the few-step sample or solver error elsewhere; the
  lab draws it amber. Use one colour.
- The lab shows model error 0.008 and start error 0.00099, the page 0.0087 and 0.0018 (200 starts against
  1,000). Say so beside the lab.
- "far more than the solver at 127 calls contributes" (§3) is true of 2M (0.0005), not of Euler (0.0086).
- §4 says orders 1 and 2 lose nothing on the ReLU network, but the programme runs only the fourth-order method
  there. The claim is right (reviewer's run: 1.00 and 1.98 to 1.99 at the last halving); show it or label it as
  reasoning.
- §8 "fastest change of D" is a mean over starts of each path's maximum; the other two figures are
  maxima over all starts.
- Practice 6 (a) to (c) closely repeat three measured rows of §7; changing the setting would test transfer better.
- No sampling path is drawn before the §6 lab. The DDIM lesson's section 7 lab draws one, so link it in §1, or add
  a small drawing of one start with its fine and 15-step paths.
- The hint of practice 7 has no final full stop. "Latents" (§8) and FID (§7) have no gloss or link.
- `score-sde.jsx` still names this lesson as plain text by module position; it needs a link (outside this scope).

**Checked and sound**

- Rederived: flow ODE in σ and λ, score and SDE signs, every conversion row, exact exponential step, Euler,
  Heun's weight, 2S, 2M, Karras and even-t grids, last-jump cost, brightness calculation, v-prediction,
  ancestral variance and both grouping rules, error split. Practices 1 to 9 recomputed, all correct.
- Eight programmes rerun; all eight outputs match the page line for line. `train_net.py` was not rerun.
- All 256 `SamplerLab` and 10 `CouplingLab` states at 390, 768 and 1280 px (32 px font) and at 390 and 1280 px
  (16 px): no label collision, clipping, overflow, raw markup or page error. Largest control-to-drawing gap 557 px.
- Papers, read as extracts through a fetch tool: Karras, DPM-Solver++, Lin, Restart, Align Your Steps, DDIM §4.3, the
  UniPC abstract and the diffusers page support the claims made. DEIS, the first DPM-Solver paper, Song and
  Higham were not checked.

Evidence: scratchpad `closure/sampler-error/` (`out/`, `c*.txt`, `m*.png`, `lab.mjs`, `code/zz_checks.py`).
All links to other lessons were opened: each lesson loads and every section anchor exists. No wording describes the
lesson's position in a module.

## Corrections (round 1)

23 December 2026, by the author. Every finding above was reproduced before the page was changed. None was
rejected; two needed more than the proposed wording, as noted.

**Blocking**

1. *Practice 4.* Budget now 36 evaluations (18 calls, 9 steps using 17 calls) and the colleague uses 18 steps
   (35 calls). Hint kept, solution rewritten. All 266 lab states, all programme outputs and the body text were
   compared by script with the numbers in every solution: no lab state shows 9, 17, 18 or 35 as steps or calls,
   and the other matches are unrelated numbers.
2. *Sentences against the output.*
   a. §4: a sample on the wrong side is wrong by a large amount (1.10 at 8 steps, 0.63 at 64 for 2M), and finer steps
      make this rarer. The finding holds for 2S and 2M only: Euler still misplaces one start by 0.79 at 256
      steps, and the text says so. `measure_order.py` now prints these largest errors.
   b. §7: "halves, or a little better", with the range of factors, 1.96 to 2.8.
   c. §9: at most 0.0007 up to 128 steps, no steady sign; at 256 about as much as the solver.
   d. §3: the total levels off near 0.008 (fine run 0.0081, now printed by `three_errors.py`), and the match at
      63 calls is called a coincidence.
   Rereading the other comparative sentences against their tables found nine more, all corrected: §4 "hardly improves"
   (a third) and "halving divides by about 8" (only the last halvings), with the matching figure description; §5 "the grid
   matters as much as the solver" (can) and "the ranking is the other way round" (two grids swap); §6 Heun's few-step
   failure stated as proved by its weight; §7 "a mistake at the levels where churn acts is not repaired", which the row
   "churn everywhere" contradicts; §8 "2M suffers most" (Heun does) and "the growing errors", which are not
   Euler's; §9 "0.00001 or better" (0.000013).
3. *Terms.* Score, SDE, Langevin move and W1 are explained in a phrase and linked (DDPM §8 and §7, score lesson §1). The
   opening now says the score lesson helps from section 2.

**Minor**

- Five ways for an order to mislead are counted as five.
- One colour per error type in `SplitFigure`, `FloorFigure` and the lab: solver violet, model green, start cyan.
- Beside the lab: 200 starts against 1,000. The cause was measured: one start at quantile 0.3505 is off by 0.788
  and makes up 44% of the average start error; it is not among the 200.
- §3 names 2M (0.0005) and Euler (0.0086) separately.
- The ReLU claim is now measured: `measure_order.py` runs all four solvers on that network.
- §8 and the output line say that the fastest change is a mean over starts.
- Practice 6 replaced by new settings: a start at σ = 5 with two budgets (measured with the functions of `churn.py`), the
  cap at two step counts, and combining two noises by hand.
- New `PathFigure` in §1: one start, fine steps and 15 Euler steps.
- Full stop added in practice 7; latents and FID explained and linked.
- `score-sde.jsx` is left to the coordinator.

**Checks after the corrections.** `three_errors.py`, `measure_order.py` and `guidance_stiffness.py` were changed and rerun, and
the page carries their new output; numbers printed before did not move. The other five result programmes are
unchanged. On a new build (port 7273) all 266 lab states and all ten drawings were swept at 390, 768 and 1280 px, each with a
16 px and a 32 px font: no label collision, clipping, broken word, overflow, raw markup or page error. The new and recoloured
drawings were looked at. The JSX comma scan, `check:content` and `check:repository` pass.

## Closure recheck (round 2)

23 December 2026, same independent reviewer, on `localhost:4796` (`dist-review326`, build started 11:42:06; newest
topic source 11:28:44). All 23 ledger hashes match. All three round 1 blockers and every minor in the lesson's own files
are closed. Verdict: **not closed, two regressions from the corrections.**

**Blocking**

1. §7, second bullet after `ChurnFigure`: "The gap closes as churn grows". The table contradicts it. Churn everywhere
   minus churn below 2 is 0.018, 0.022, 0.028 and 0.0075 at churn 2, 5, 10 and 20: the gap widens up to 10. Fix: say that
   by churn 20 it has mostly closed (0.034 against 0.027), and drop the claim of a steady trend.
2. The model error is now green (`ink.model`, `#8fd19e`, `SeShared.jsx`) in `SplitFigure`, `FloorFigure` and the lab. The
   section closure bar rules out green, and no other lesson uses this colour. Fix: another colour distinct from
   blue, amber, violet and cyan, for example the coral `#ef7d62` of the sibling lessons; update the colour comment.

**Minor**

- `PathFigure` has no name on its value axis; the scaling is given only in the text below it.

**Checked**

- `three_errors.py`, `measure_order.py` and `guidance_stiffness.py` rerun: output matches the page line for line. The other
  five programmes are unchanged and their round 1 reruns still match the page.
- New numbers recomputed: the 44% share, the largest errors, the ReLU orders, the path end points (0.7846 and 0.8256
  against the printed 0.8255) and the point where the two paths part.
- Practice 4: 9 steps with 17 calls, 35 calls, 70 evaluations. Practice 6: 0.024 to 0.003 and 0.048 to 0.084, the cap, and
  the variance 0.9375. All correct. No lab state shows the answers to either.
- 266 lab states at 390, 768 and 1280 px, each at 32 px and 16 px: no collision, clipping, overflow or page error. New and
  recoloured drawings looked at in all six layouts. New link anchors exist.

`score-sde.jsx` line 370 stays open with the coordinator. `train_net.py` was not rerun, and no paper was reread.
Evidence: scratchpad `closure/sampler-error/r2/`, `shots2/`, `code/zz_r2.py`, `path.mjs`.

## Corrections (round 2)

23 December 2026, by the author. Both blocking findings were checked first and are right.

1. §7: the differences are 0.018, 0.022, 0.028 and 0.0075, so the sentence was false. It now says that by churn 20 most of
   the gap has closed (0.034 against 0.027), with no trend claimed.
2. Model error is coral, `#ef7d62`, in `SplitFigure`, `FloorFigure` and the lab; the comment in `SeShared.jsx` is updated. No
   prose, caption or legend named the colour.
3. Minor: the value axis is named, "value ÷ √(1 + σ²)". The labs had the same gap, so all three path drawings have it. §1
   says what the scaling is for.

The sentences written in round 1 were read against their tables again. Three more were loosened: §4, finer steps do shrink a
miss, but slowly (1.10 to 0.63); §7, some churn does follow an error at levels 0.1 to 0.4, only little; and the note beside
the lab, where only the program of section 3 uses 1,000 starts.

**Checks.** New build on port 7273: 266 lab states and ten drawings at 390, 768 and 1280 px, each with 16 px and 32 px fonts, with
no label collision, clipping, broken word, overflow, raw markup or page error. `PathFigure`, `SplitFigure`, `FloorFigure` and
`SamplerLab` were looked at in all six layouts. The JSX comma scan and `check:content` pass. No programme changed.

## Closure recheck (round 3)

23 December 2026, by the closure reviewer of rounds 1 and 2, on dist-review327 (port 4795). **Verdict: ACCEPT.** No blocking
defects and no new minors.

- **Build.** All 23 ledger hashes match. The newest source (11:56:09) is older than the build start (12:09:04), and the built
  page file contains the four reworded passages searched for and not the false "gap closes as churn grows".
- **§7.** The differences between churning everywhere and only below 2 are 0.018, 0.022, 0.028 and 0.0075, so "by churn 20 most
  of that gap has closed, 0.034 against 0.027" is right. "Followed by little noise" and 0.089 to 0.144 agree with the 0.1 to
  0.4 row.
- **Other sentences.** §4: the worst 2M error falls from 1.10 to 0.63 between 8 and 64 steps, so "only slowly" is right. The
  lab note: section 3's program uses 1,000 starts. §1: 42.1 is 0.526 after the division, as drawn.
- **Colour.** Coral in `SplitFigure`, `FloorFigure` and the lab, distinct from the violet, gold, blue and cyan beside it. No
  green is left in the lab folder.
- **Axis name.** Seen in `PathFigure`, `SamplerLab` and `CouplingLab`. `CouplingLab` was viewed at its starting state in all six
  layouts, and at 8 and 64 steps on the same path and 128 on another path. The name clears the drawing and the controls.
- **Labs.** 256 `SamplerLab` and 10 `CouplingLab` states in each of six layouts (390, 768, 1280 px; 16 and 32 px fonts): no
  collision, clipping, overflow or page error. Largest control-to-drawing gap 557 px, at 390 px with the 32 px font.
- **Text comparison.** Source lines 35 to 423 against extracts of the round 2 source: only the announced sentences changed.

**Limits.** No whole copy of the round 2 source was kept, so lines 1 to 34 (imports, introduction) and 424 to 453 (practices 8
and 9, reading, references, ending) were not compared with it. No programme was rerun: the programme and data files are
identical to those rerun in rounds 1 and 2, and `train_net.py` was never rerun. The papers not checked in round 1 (DEIS, the
first DPM-Solver, Song, Higham) are still unchecked.
