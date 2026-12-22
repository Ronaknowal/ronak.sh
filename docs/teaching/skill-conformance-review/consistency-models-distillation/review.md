# Consistency Models & Distillation: review record

## Author record

New lesson, revision 1, full mode, written 18–22 December 2026 under the lesson-authoring skill.
This is the author's own record; it is not an independent review.

**Scope.** No catalogue blueprint existed. I drafted one at the top of [research.md](research.md)
with the plan fields of `cross-domain-expansion.js` (prerequisites by exact catalogue title,
outcomes, sequence, visual with an explicit type, practice, misconceptions, sources as URLs, depth,
review focus); the shared curriculum files were not edited. Taught here: the deterministic sampler
as a function and its cost with Euler (DDIM) and Heun steps (§1); direct and progressive
distillation (§2); the consistency function, self-consistency, the boundary condition and the
c_skip/c_out parameterisation (§3); consistency distillation with a teacher step and a target
network, one traced step, Theorem 1 with all its conditions and what it is relative to (§4);
multistep consistency sampling (§5); consistency training and Theorem 2 with its conditions (§6);
students against the exact map (§7); a real teacher, the DDPM lesson's saved spiral network (§8);
digits (§9); the diffusers bridge (§10); deeper: iCT, sCM, LCM, ADD, DMD (§11). Linked, not
re-taught: DDIM §§4–7, score-based §7, DDPM §§7, 10, the Neural ODE lesson §3. Rectified flow /
flow matching is named as planned without a link or anchor and left to that lesson. The CFG lesson
is linked without an anchor in §11.

**Route.** Shared opening, eleven numbered sections, practice (§12, eight tasks: six core, two
deeper) and the shared ending. Figures: TrajectoryFigure (§1, the paper's figure 2 for the toy
data), ProgressiveFigure (§2), ParamFigure (§3), CdStepFigure (§4, a teacher step that crosses the
dividing path). Labs: CdLab (§7: training × grid × sampling steps, students evaluated live in the
browser from saved weights), SpiralLab (§8), DigitsLab (§9).

**Programmes.** `public/learn-code/consistency/`: README.md, data-provenance.md, `two_bumps.py`,
`exact_map_1d.py`, `distill_1d.py`, `cm_core.py`, `cd_1d.py`, `cd_2d.py`, `cd_digits.py`,
`diffusers_bridge.py`, `ddpm_core.py` and `ddim_core.py` (byte copies of the DDIM lesson's), and the
saved results `cd-1d-students.json`, `cd-2d-samples.json`, `cd-digits.json`. Every output on the
page is verbatim stdout of a run here (Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, PyTorch
2.6.0+cu124 on the CPU, scikit-learn 1.7.2, diffusers 0.35.2), run with `python -B -E -s` with HF
offline flags; nothing was installed or downloaded. Teachers: the exact two-bump denoiser (named
an oracle on the page); the DDPM lesson's saved `ddpm-2d-model.json` (unchanged); the digit network
retrained with the DDPM lesson's settings, whose four printed losses equal the DDPM and DDIM
lessons' (0.1386, 0.1161, 0.1075, 0.1029).

Departures recorded during the runs: the digits students first used the toy settings (learning
rate 1e-3, target decay 0.95) and their loss grew without bound (1.38e+06 by step 30,000); the
shipped run uses 4e-4 and 0.99, and the programme says why. `cd_1d.py`'s map error was first
averaged over off-grid levels the student never trained on; it is now measured on the student's
own grid (Theorem 1's statement), and the one-step and W1 columns reproduced exactly after the
change. `cd_1d.py` and `cd_2d.py` set one PyTorch thread (speed on a busy machine).

**Wiring.** Manifest entry `consistency-models-distillation` → `./topics/consistency.jsx`, after
the flow-matching entry. No blueprint file. Lab components in
`src/learn/components/lesson-labs/consistency-reading-flow/` (CmShared.jsx and
consistency-reader.css are a copy of the score-based lesson's primitives under `cm-` names);
browser model module `src/learn/data/consistency-models.js`. No shared component or CSS edited.

### Checks run

On the final build (`dist-new-cm`, port 7253, built 22 December after every edit), Edge with
persistent profiles whose default font is 32 px or 16 px. Scripts are in the session scratch folder
(`consistency/chk/page.cjs`, `sweep.cjs`, `check.js`, `anchors.cjs`, `labelcheck.cjs`, adapted from
the score-based lesson's closure tools); kept here: `verify-models.mjs` and `leak-check.py`.

- **Programmes.** Each of the six page output blocks equals the stdout of its run byte for byte
  (timing lines of the shell excluded); no programme wrote to stderr; no `__pycache__` under
  `public/`. Each run used a scratch copy whose source is byte-identical to the shipped file.
- **Browser models.** `verify-models.mjs`: exact map equals the Python quantile map (2.4e-6, the
  erf approximation), trajectory and grid values, c_skip/c_out boundary; the twelve students
  evaluated in JavaScript give the Python one-step errors to four decimals; prints the traced-step
  numbers of §4 and the practice answers (all quoted values were taken from it or from programme
  output).
- **Page** (`page.cjs`, direct load, every `<details>` open) at 390/32, 768/32, 1280/16, 390/16
  and 1280/32: page overflow 0, no scrolling equation or drawing, no raw TeX outside file names,
  no literal undefined/NaN/null/Infinity, no drawing-label issue, no console error. Mid-word
  splits: none, except at 390/32 the two class names `CMStochasticIterativeScheduler` and
  `ConsistencyModelPipeline`, each longer than the 350 px line at 32 px; the shared `FileName`
  rule hides break hints inside a word and lets such a token break only because it cannot fit
  (an attempt with camel-case break points was overridden by that rule). Fixed on the way: six
  display equations that scrolled at 390/32 (split into aligned lines; the first moved a clause
  to prose because KaTeX's hidden MathML widened the page), CdStepFigure labels crossed by
  arrows and the data profile, ProgressiveFigure's single arc through its label, raw `c_skip`
  in SVG labels, an unclosed brace in §10.
- **Labs, grid sweeps** (`sweep.cjs`: every choice combination) at 390/32, 768/32 and 1280/16:
  CdLab 36 states, SpiralLab 9, DigitsLab 9; 0 label issues; no console errors. Largest
  control-to-target gap 705 px at 390/32 (viewport 844), 225 px at 768/32, 118 px at 1280/16.
  `labelcheck.cjs` at 390: 35 drawings, 0 issues, every lab state clean.
- **Anchors** (`anchors.cjs`): all nine cross-lesson links load their lesson and every `#id`
  exists.
- **Practice leaks** (`leak-check.py` on the rendered body outside §12 with drawing labels and
  descriptions, all swept readouts at 390/32 and 1280/16, and every file in
  `public/learn-code/consistency/`): only a coordinate in `cd-2d-samples.json` equal to 1.1463,
  "grey levels" of the digits, "pseudo-Huber" defined in §11 (which practice 7 builds on) and
  `model.net` in the shared core code. No lab reaches a practice setup: practices use a single
  normal, other noise levels and other numbers.
- **Process words**: grep clean after five fixes. `node scripts/find-jsx-comma-text.mjs` on the
  four JSX files: clean. `npm run check:content`: passed.

Looked at: every figure and lab at 1280/16 and 390/32 (screenshots in `consistency/chk/out-*`).

**Open.** Independent review not yet done; no independent design review before implementation
(SKILL.md asks for one); no real learner walkthrough. For the coordinator: (1) the blueprint in
research.md can be copied into the catalogue; (2) the flow-matching lesson is named as planned,
without a link, in §11 and the ending, as the brief asked; once it is published both mentions
can link it; (3) CFG is linked without an anchor in §11; (4) the DDIM lesson's §5 links this
lesson as "(planned)" and can drop the word now. No shared change needed.

## Closure (round 1, 22 December 2026)

Independent closure reviewer; I did not write this lesson. No earlier independent review existed, so
round 1 covered the whole lesson and the drafted blueprint. Server http://localhost:4796
(dist-review301, build started 13:41:15). Every topic source is older (newest: `consistency.jsx`,
13:31:15). Scripts and evidence: session scratch `closure/cm/` (`num.py`, `hist.mjs`, `sp.py`,
`cmp.py`, `run/`, `chk/`).

**Verdict: not accepted. Ten blocking defects.**

### Blocking

1. **§1, wrong count of paths, in the prose and in the TrajectoryFigure label.** "The three lowest end
   in the left bump" and "three end in the left bump, six in the right bump". The end points of the
   nine paths are −1.128, −1.022, −0.933, −0.659, 0.595, 0.699, 0.819, 0.947 and 1.085: four left, five
   right, as drawn. §1's own text later says the 35% path turns into the left bump.
   **Fix:** "four … five" in both places.
2. **§6, practices 3, 7 and 8: consistency training's error is explained by variance, but it is bias.** "That
   replacement is free of bias but not of noise" is false for the training target. x₀ is an unbiased
   sample of the denoiser, but the target f(x₀ + σₙz) is a nonlinear function of it, so on a finite grid
   its average is not f at the Euler point. I computed the noise-free minimiser (the exact conditional
   average, level by level, `num.py`). Its one-step error is 0.414, 0.242 and 0.119 at N = 6, 18 and 60;
   the trained students print 0.411, 0.240 and 0.123. So essentially all of the CT gap in §7 is
   discretisation bias, and more averaging would not remove it. The paper says the same (coarse grid: low
   variance, high bias), and so does practice 8's solution, which contradicts §6.
   **Fix:** in §6 say that x₀ is unbiased for the denoiser and that the loss agrees with distillation only
   as Δσ → 0; on a coarse grid the target averages end points from both bumps, which is a bias, and on a
   fine grid the noise matters. Use that to explain the CT rows and the smoothed jump in §7. In practice 3
   limit "unbiased" to the denoiser and add the bias to the cost. Recheck practice 7's reasoning.
3. **§7, "Consistency training is far behind at every grid" contradicts the table.** At N = 6 the CT
   map error 0.2950 is below the Heun student's 0.3354, and its one-step error 0.4112 is below 0.4682.
   **Fix:** say it is behind every distilled student at 18 and 60 levels, and between Euler and Heun at 6.
4. **§7, what extra sampling steps do.**
   - "For the good distilled students the extra steps change W₁ by less than that noise … they buy nothing
     measurable" is quoted for Euler-60 only. Heun-18 goes 0.0248 → 0.0128 → 0.0094 and Euler-18
     0.0637 → 0.0477, changes of 0.012 to 0.017, above the 0.01 the paragraph calls noise.
   - The lab walk-through says that for "any student" the histogram settles onto the cyan curve. The lab
     shows Euler-6 at 0.150 and Heun-6 at 0.226 after four steps, visibly off the curve, and exact-6
     going from 0.006 to 0.011.
   **Fix:** state which students gain (CT, Euler-18, coarse Euler and Heun) and which do not (60 levels,
   exact teacher), and limit the walk-through to CT with 18 or 60 levels.
5. **Practice 2 solution, wrong conclusion.** "A student trained to zero loss would inherit an error of
   only that size" (0.00007). That is the effect of one interval. A zero-loss student equals the Euler
   sampler run down the whole grid, and the paths bend near σ ≈ 0.3. From this start the error is 0.015
   with every level 3/4 of the one above (the task's ratio) and 0.037, 0.017 and 0.009 on Karras grids of
   18, 40 and 80 levels: over 100 times larger. **Fix:** say 0.00007 is this step's contribution, the
   errors of all later steps add to it, and give or ask for the whole-grid value.
6. **Practice 7 solution, wrong noise floor.** It names "the exact map's 0.0016 with even starts" as the
   floor for a report on the one-step error and the four-step W₁. The one-step error's ideal value is 0,
   and §7 says that sampling with fresh noise is judged against 0.009 to 0.015. **Fix:** give each
   quantity its own yardstick.
7. **Practice answers given in the body.**
   - **Practice 5:** its three reasons are §4's three remarks after Theorem 1 (relative to the teacher, loss
     not zero in finite training, large constant) plus §7's "more levels only mean more intervals for the
     right answers to climb in the same 12,000 training steps (practice 5 returns to this)".
   - **Practice 3:** the Euler step with x₀, "why is it fair on average" and "what does it cost" are all
     answered in §6, nearly word for word.
   **Fix:** change the questions, for example diagnose a given table of student errors for 5, and for 3 ask
   for the average target of two data points that give the same noisy input, against the denoiser's target,
   which also teaches item 2. Drop the pointer in §7.
8. **§10, clipping: false sentence and a misleading printed number.** "In two steps the second jump …
   lands almost anywhere". Of the 20,000 samples, 90% are within 0.18 of the scratch loop and 0.7% differ
   by more than 0.5. The printed "share above 1" of 0.045 for `[22, 0]` with clipping is 32-bit rounding:
   the largest sample is 1.000003 and none exceeds 1.0001. The table therefore appears to say that two steps
   can produce values above 1. **Fix:** count x > 1.001 in `diffusers_bridge.py`, rerun and paste the
   output; say that values above 1 are lost in both cases and that a few samples near the dividing path
   change bump.
9. **CdLab, marks cut by a fixed scale (Heun teacher, 6 levels).** The one-step map runs from −2.77 to
   2.80 but is clamped at ±1.6 and drawn as flat stretches that read as real outputs. The histogram drops
   291 of 4,000 samples outside −2…2 at one step (23 and 24 at two and four). In the other states the histogram fits and
   the map at most touches the edge (Heun-18, 1.73).
   **Fix:** widen both ranges to about ±3 for these states or for all, or break the line at the edge and
   print how many samples lie outside.
10. **§4, Theorem 1 is said to need "all of its conditions" but one is missing.** The one-step solver error
    must be bounded uniformly (one constant for every x and every interval). **Fix:** add it. In §6 also
    give Theorem 2's last clause: the o(Δσ) difference is informative only when the distillation loss does
    not itself vanish as the grid is refined (the paper's infimum condition).

### Minor

- **§9 noise rule.** 0.022 is the standard error of one share; a difference of two has about 0.032, so the
  rule is 0.063, not 0.045. The conclusions survive (0.562 against 0.476). The four-call levels were also
  chosen to maximise this same confidence, which is worth saying.
- **§8, sample → training against sample → held-out.** Fresh spiral points show the same gap (0.016 against
  0.013), because there are 3,000 training and 2,000 held-out points; with 2,000 of each it is almost gone.
  Say so. "By similar amounts" does not fit the teacher with 1, 2 and 4 calls (0.009 to 0.013).
- **§1 noise floor.** 300 repeats of 4,000 draws give W₁ from 0.005 to 0.028 (5th to 95th percentile, mean
  0.013). Five draws understate the spread.
- **Lab against table.** The lab's random draws differ from `cd_1d.py`'s, so its 2- and 4-step W₁ differ
  (Heun-18, four steps: 0.018 against 0.0094). Say so by the readout.
- **§7 wording.** "Falls to 0.29" and "falls to 0.47" describe errors that rise.
- **§11.** "These methods give up the one-network-any-steps property" does not fit ADD, described three
  sentences earlier as a one- to four-step student.
- **Drawings.** The "arcs" of ProgressiveFigure and the arrows of TrajectoryFigure are straight kinked
  lines whose heads cover the dots. The Unicode subscripts in x₈, c_skip and c_out are uneven, and x₈ is
  barely legible at 1280/16: use smaller shifted text. CdStepFigure's labels print "-0.672" with a hyphen,
  and its amber path is the exact path from the student's input, not something the "student follows".
- **Symbols.** p is both the density p_σ and the solver's order beside Theorem 1.
- **Practice 1's last question** is answered word for word in §3 and its check question.

### The author's exception: class names at 390/32

Does not block: the names are wider than the line and the shared rule permits that break. A fix inside this
lesson works, though. The font size of these names can shrink with the column, for example
`.cm-lesson p code:has(> .file-name) { font-size: min(.9em, 5cqi); }`, or the same size on a class used only
for the two names. Injected into the page at 390/32, both names fit on one line (17.5 px, 310 and 248 px
wide). The technical-references link needs the same treatment. Please include it with the other fixes.

### Drafted blueprint

It has every field of the stored schema: observable outcomes, exact prerequisite titles, a typed visual
with question and interaction, practice, mapped misconceptions, source URLs, depth and review focus. All
eight outcomes are taught. Correct misconception (f), "adds variance", with item 2, and outcome 4's
condition list with item 10. "Rectified Flow & Flow Matching" belongs in a links note, not under
prerequisites. No independent design review was done before implementation; recorded, not blocking.

### Checked and correct

- Boundary condition, c_skip and c_out (exactly 1 and 0 at σ_min; 0.502 at 0.5; 3.9e-5 and 0.49998 at 80).
- The bound is stated as relative to the teacher's own ODE, not the data.
- Network evaluations: Euler N, Heun 2N; progressive distillation six rounds from 64 steps to 1, eleven
  from 8,192 to 4.
- The digit teacher prints the DDPM and DDIM lessons' four losses, and its S = 1000 row equals the DDIM
  lesson's. The spiral teacher's S = 1000 and 50 rows equal the DDIM lesson's.
- The traced step, and that the full Euler chain from its violet point also ends right of the gap (0.181).
- Arithmetic of practices 1, 2 (apart from item 5), 3, 4, 6 and 8.
- `verify-models.mjs` passes. All 21 SHA-256 values in ledger-row-proposal.json match.
- Page at 390/32, 768/32 and 1280/16 on a direct load: no overflow, scrolling drawing, console error or
  literal undefined/NaN. 54 lab states at each size: no label issue; largest control gaps 705, 422 and
  118 px, all under one viewport. I looked at the figures at all three sizes, all 36 CdLab and 9 spiral
  states at 390/32, and all 9 digit states at 1280/16.
- All nine cross-lesson links and anchors resolve. No process words. JSX comma scan clean. CSS braces 36/36.

### Programme reruns

Run in a scratch copy with offline flags; nothing was installed or downloaded.

- `exact_map_1d.py`, `distill_1d.py`, `cd_2d.py`, `cd_digits.py` and `diffusers_bridge.py`: stdout identical to
  the page. `cd-2d-samples.json` and `cd-digits.json` are byte-identical, and nothing went to stderr.
- `cd_1d.py` was **not** rerun to the end (tens of minutes; I stopped my own run). Its shipped weights,
  evaluated in JavaScript, reproduce the twelve one-step errors and one-step W1 values to four decimals. Its
  map-error and 2- and 4-step columns were not reproduced.
- `cd_digits.py` took about 21 minutes here on a busy machine; "several minutes" is optimistic.
- Paper claims: Theorems 1 and 2 and the bias-variance statement were checked in the arXiv HTML. The appendix C
  formulas and the later papers' FID values were not checked against the papers.

## Corrections (after closure round 1, 22 December 2026)

Author's fixes, in the order of the closure. All in `consistency.jsx` unless named.

**Blocking**

1. §1 now says the four lowest paths end in the left bump; the TrajectoryFigure description says
   four left, five right.
2. §6 rewritten: x₀ is an unbiased sample of the denoiser, so the target network's *input* is right
   on average, but the target is a nonlinear function of it; on a finite grid the training target
   averages end points of paths in both bumps, a bias that training converges to and only a finer
   grid removes; on a fine grid what remains is noise. New programme `ideal_students_1d.py` computes
   the exact minimisers without a network (teacher's sampler down the grid for distillation; the
   exact conditional average, level by level, for training): CT 0.4140, 0.2424, 0.1194 at N = 6, 18,
   60, against the trained 0.4112, 0.2399, 0.1225 (the reviewer's 0.414, 0.242, 0.119 reproduced),
   and Euler/Heun ideals 0.2919/0.4311, 0.0676/0.0182, 0.0188/0.0012. §7 uses it: trained Euler
   students sit within 0.005 of their ideals, the Heun student at 60 levels is network-limited
   (0.019 against 0.0012), and the CT gap is the bias. Practice 3 replaced (item 7) and now teaches
   exactly this; practice 7's solution adds that the distance changes the learned average, hence the
   bias; practice 8 already described the coarse-grid bias and now agrees with §6.
3. §7: "behind every distilled student at 18 and 60 levels (0.156, 0.079), and between the Euler and
   Heun students at 6 (0.295)".
4. §7 samples paragraph names who gains (CT at 18 and 60, Heun-18 from 0.025 into the floor,
   Euler-18 0.064 → 0.046, Euler-6 and Heun-6 0.291/0.467 → 0.147/0.225 and still far off) and who does
   not (60 levels, exact teacher). The lab walk-through now limits the histogram remark to CT at 18 or
   60 levels and says the lab's re-noising draws differ from the programme's.
5. Practice 2 solution: 0.00007 is this step's share; a zero-loss student is the Euler sampler down
   the whole grid, and on a grid of levels each 3/4 of the one above (4 down to below 0.01, then
   σ_min) the chain ends at 0.791 against 0.776, an error of 0.016, over 200 times larger
   (`verify-models.mjs`).
6. Practice 7 solution: the one-step error's ideal is 0; the four-step W₁ is judged against the
   floor of §1 (0.013 on average, up to 0.028).
7. Practice 3 is now a two-origin task (data −1 and 1; x = 0.2 at σ = 0.8 → 0.5): origins 0.651 and
   0.349, target inputs 0.5 and −0.25, average target 0.303 against the distillation target 1 at the
   Euler point 0.239, which equals the average input. Practice 5 is now the diagnosis of a given table
   (0.33, 0.061, 0.058, 0.087; teacher 0.039 from data; values chosen so that no lab readout shows them). The "(practice 5 returns to this)" pointer
   is gone.
8. `diffusers_bridge.py` counts values above 1.001 and samples that moved by more than 0.5; rerun,
   output pasted verbatim: 0.000 above 1.001 with clipping in one and two steps, 0.7% moved. §10 says
   values above 1 are lost in both cases, explains the 1.001 threshold, and that most two-step samples
   land close to the scratch loop's while 0.7% near the dividing path move into the other bump.
9. CdLab: the map's value range now grows with the student's outputs (±2.9 for Heun-6, ticks ±2),
   and the readout prints how many samples lie outside the histogram's −2…2 (291 for Heun-6, one step).
10. §4: the solver's one-step error is bounded by one constant for every x and every interval. §6:
    Theorem 2's last clause (the comparison is informative only if the distillation loss does not
    itself vanish as the grid is refined).

**Minor (all taken)**

- §9: two-share noise 0.032, rule 0.063; the four-call levels were chosen to maximise the same
  confidence.
- §8: the sample → training gap is explained by 3,000 training against 2,000 held-out points;
  "by similar amounts" removed.
- §1 noise floor: `exact_map_1d.py` now uses 300 repeats: mean 0.0134, 5–95% from 0.0047 to 0.0284;
  every later mention updated.
- Lab against table: noted by the lab and in its readout.
- §7 "falls to" → "error rises to".
- §11: the ADD/DMD closing sentence now says both aim at sharp one- to four-step samples by matching
  the teacher's distribution.
- Drawings: TrajectoryFigure and ProgressiveFigure arrows are smooth curves ending before the dots;
  subscripts drawn as same-size lowered text (x₈, c skip, c out), so no label is under 12 px;
  CdStepFigure labels now read "path from student input" / "path from teacher point" (the paths are
  the exact ODE's); its numbers use U+2212 (`num()`); ParamFigure title shortened to fit 390/32.
- Symbols: the solver order is q, so p is only the density.
- Practice 1's last question replaced: the level where c_skip = c_out (σ ≈ 0.63, both 0.39).
- Class names at 390/32: `.cm-lesson p code:has(> .file-name), .cm-lesson .cm-long-name
  { font-size: min(.9em, 5cqi); }` in consistency-reader.css; the reference link's name uses
  `cm-long-name`. No mid-word split remains at any width.
- Blueprint: misconception (f) now bias on a coarse grid and noise on a fine one; outcome 4 lists
  the uniform bound; flow matching moved from prerequisites to a links note.
- README lists `ideal_students_1d.py`. The run time of `cd_digits.py` now reads "twenty minutes or
  more" in the README, §9 and the programme's docstring (a docstring-only change; its output is
  unchanged).


**Checks rerun** on the final build (`dist-new-cm`, port 7253, built after every edit above):

- Programmes: `cd_1d.py` rerun to the end from a byte-identical scratch copy: stdout equals the page
  byte for byte (map-error and 2- and 4-step columns included) and `cd-1d-students.json` is
  byte-identical; `exact_map_1d.py`, `ideal_students_1d.py` and `diffusers_bridge.py` rerun after
  their changes; all seven output blocks equal their stdout; no stderr; no `__pycache__`.
- `verify-models.mjs`: all checks pass (new: practice 1 crossing 0.628/0.39, practice 2 chain
  0.7912/0.7756, practice 3 0.651/0.303/0.239).
- Page (`page.cjs`) at 390/32, 768/32, 1280/16, 390/16 and 1280/32: overflow 0, no scrollers, no
  mid-word split (the class names now fit), no raw TeX outside file names, no literal null words, no
  drawing-label issue, no console error. `labelcheck.cjs` at 390: 0 issues.
- Lab sweeps at 390/32, 768/32 and 1280/16: CdLab 36, SpiralLab 9, DigitsLab 9 states, 0 issues;
  largest control gaps 705, 422 and 118 px. Heun-6 looked at: whole map visible (±2.9), readout
  "291 of the 4,000 samples lie outside the drawn range".
- Anchors: nine of nine resolve.
- Leak check: practice 5's setup numbers were changed once more so that no lab readout shows them;
  remaining matches are numeric coincidences (practice 2's 0.016 against unrelated map errors and
  W₁ readouts), "grey levels", "pseudo-Huber" defined in §11, and `model.net` in shared code.
- `find-jsx-comma-text.mjs` clean; process-word grep clean; `npm run check:content` passed.
  `ledger-row-proposal.json` hashes refreshed (22 files).

## Closure recheck (round 2, 22 December 2026)

Same independent reviewer. Server http://localhost:4797 (dist-review307, build started 14:59:57). All 22
hashed files are older (newest: `consistency.jsx`, 14:54:09) and all 22 raw-byte SHA-256 values match.
Evidence: session scratch `closure/cm/` (`num2.py`, `cmp2.py`, `run2/`, `chk2/`).

**Verdict: not accepted, for one word in §7. Everything else is closed.**

### Blocking (part of round 1 item 4 still open)

1. **§7, samples paragraph:** "The students on 60 levels and those with the exact teacher start at or near the
   floor and gain nothing measurable." The training student is also on 60 levels: it starts at 0.123, far from
   the floor, and falls to 0.046, as the same paragraph says three sentences earlier and the table prints.
   **Fix:** "The distilled students on 60 levels and those with the exact teacher …". A text-only fix; checking
   the source line and that the new text is in the build is enough. No further sweep is needed.

### Closed

- **1, path counts.** Four left and five right, in the prose, the label and the drawing.
- **2, bias.** `ideal_students_1d.py` reruns to the page's output. Its method is right: boundary map at σ_min,
  exact posterior of x₀, the conditional average level by level, and the teacher's sampler for distillation. My
  separate round 1 code gave the same nine errors. §6 and §7 follow from it, including the Heun student at
  60 levels (0.019 against 0.0012) and the Euler students within 0.005 of their ideals.
- **3, CT at 6 levels.** Between the Euler and Heun students, as the table says.
- **4.** The other students' gains are stated correctly, and the walk-through is limited to CT at 18 or 60.
- **5, practice 2.** The chain ends at 0.7912 against 0.7756: error 0.0155, 225 times this step's share.
- **6, practice 7.** Each quantity has its own yardstick.
- **7, practices 3 and 5.** Recomputed: 0.651 and 0.349; inputs 0.5 and −0.25; average target 0.303; Euler point
  and average input both 0.239. Practice 5's diagnosis fits its table (5.4-fold, flat, rising). The setups and
  numbers appear nowhere else. §§4, 6 and 7 teach the reasoning, and the tasks apply it to new cases.
- **8, clipping.** `diffusers_bridge.py` reruns to the page's output. 0.7% move by more than 0.5, and 98% of
  those change bump, so the sentence is right.
- **9, CdLab.** At Heun, 6 levels, the whole map is drawn, and the readout reports 291, 23 and 24 samples outside.
- **10, theorem conditions.** The uniform bound and Theorem 2's last clause are stated.
- **Minors.** All done. The solver order q clashes with no other symbol; the noise floor recomputes to 0.0134,
  0.0047 and 0.0284 over 300 repeats; practice 1's crossing is at 0.628, both weights 0.390; the arrows are
  curves; the class names fit on one line at 390/32; the blueprint is corrected.

### Regressions and coverage

- Page at 390/32, 768/32 and 1280/16: no overflow, scroller, mid-word split, literal null word, drawing-label
  issue or console error. 54 lab states at each size: 0 label issues; largest control gaps 705, 422 and 118 px.
  I looked at the four figures at all three sizes and the nine Heun states at 390/32.
- `exact_map_1d.py`, `ideal_students_1d.py` and `diffusers_bridge.py` rerun: identical to the page. `cd_digits.py`
  differs from the version I reran in round 1 only in its docstring.
- `cd_1d.py`: the author's saved run used byte-identical sources, its stdout equals the page and its JSON is
  byte-identical to the shipped file. I started my own rerun and stopped it unfinished after about 8 minutes.
- `verify-models.mjs` passes and the JSX comma scan is clean.

### Minor (new, not blocking)

- §7 walk-through: CT's map "rounds the jump off far more than any distilled student's" should say "on the same
  grid"; the 6-level Euler student's jump is also very smooth.

## Corrections (after closure recheck round 2, 22 December 2026)

- Section 7, samples paragraph: "The distilled students on 60 levels and those with the exact teacher" (the consistency-training student does gain).
- Section 7 walk-through: "far more than any distilled student's on the same grid".
- The flow-matching lesson is published, so its two mentions (section 11 and the ending) are now links without "planned".
- Coordinator edits; the hash of consistency.jsx was refreshed.

## Closure recheck (round 3, 22 December 2026)

Same independent reviewer. Server http://localhost:4797 (dist-review308, build started 15:14:55).

**Verdict: ACCEPT.** No blocking defect remains.

- §7 samples paragraph now reads "The distilled students on 60 levels and those with the exact teacher …",
  which agrees with the table. The walk-through now says "on the same grid". Both are in the rendered page.
- Both flow-matching links (§11 and the ending) were clicked and open "Rectified Flow & Flow Matching".
- Page at 390/32 and 1280/16 on a direct load: no overflow, scroller, mid-word split, literal null word,
  drawing-label issue or console error.
- All 22 SHA-256 values match. The newest file, `consistency.jsx` (15:14:46), is older than the build start.
- Lab sweeps and programmes were not rerun: only text in `consistency.jsx` changed since round 2.
- One "(planned)" tag remains in the ending, for Controllable Generation.
