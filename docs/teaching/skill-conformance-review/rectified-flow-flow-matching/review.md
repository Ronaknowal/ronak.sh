# Rectified Flow & Flow Matching: review record

## Author record

New lesson, revision 1, full mode, written 18 December 2026 under the lesson-authoring skill.
This is the author's own record; it is not an independent review.

**Scope.** No catalogue blueprint existed. I drafted one at the top of [research.md](research.md)
with the plan fields of `cross-domain-expansion.js` (prerequisites by exact catalogue title,
outcomes, sequence, visual with an explicit type, practice, misconceptions, sources as URLs,
depth, review focus); the shared curriculum files were not edited. Taught here: the straight
pair path and three time conventions (§1), crossing paths, the conditional-mean field and why it
transports the noise to the data, with its conditions (§2), conditional flow matching and
L_CFM = L_FM + const, the pipeline and training (§3), Euler and adaptive sampling, the one-step
spike at the mean, the quantile map and network error (§4), the diffusion view: velocity–score
conversion, the VP path as the probability-flow ODE, Euler = DDIM (§5), reflow, transport cost
and straightness (§6), minibatch OT pairing and a three-way 2-D comparison (§7), digits with one
round of reflow (§8), the diffusers bridge (§9) and a deeper section (§10). Linked, not re-taught:
score-SDE §2, §4, §7, §8, §9, §11; DDIM §5, §7; DDPM §10; Neural ODE §1, §8, §9; CFG §3.
Consistency models (being written in parallel) are linked as planned, without an anchor.

**Time convention.** t = 0 noise, t = 1 data, stated in §1 with a three-row figure (this lesson,
DDPM/score-SDE, diffusers/SD3) and the translation σ = 1 − t, model output = −velocity. Endpoints
are named z (noise) and x (data); x₀ and x₁ are never used, since x₀ is the data in the DDPM
lesson. u_t is the exact marginal field, v_θ the network.

**Route.** Shared opening (summary, prerequisites, exploration, first-pass route), ten numbered
sections, practice and the shared ending. Section anchors and their drawings:

1. `1-a-straight-line-from-noise-to-data` — PairPathsFigure (one traced pair; 26 crossing pairs
   with both densities), ConventionFigure, `pair_lines_1d.py`.
2. `2-crossing-paths-and-the-average-velocity` — CrossingFigure (six paths through one point,
   velocity stems, average), CrossLab (time × position), transport argument, a check.
3. `3-training-is-regression-on-pair-velocities` — CFM loss, decomposition, PipelineFigure,
   `fm_core.py`, `fm_1d.py`, `train_1d.py`.
4. `4-sampling-with-euler-steps` — StepsLab (steps), `euler_steps_1d.py`.
5. `5-the-same-flow-seen-as-a-diffusion` — `velocity_score_1d.py`.
6. `6-rectified-pairs-and-reflow` — RectifyFigure (Liu et al.'s picture), StepsLab with rectified
   pairs, transport cost and straightness.
7. `7-choosing-the-pairs-minibatch-optimal-transport` — PairingLab, `fm_2d.py`, PlaneRunsLab.
8. `8-real-data-handwritten-digits` — `fm_digits.py`, DigitsLab.
9. `9-the-same-sampler-in-a-library` — `diffusers_bridge.py`.
10. `10-deeper-other-paths-time-weighting-and-what-came-next`.
11. `11-practice` — eight tasks with hints and solutions (six core, two deeper).

**Programmes.** `public/learn-code/flow-matching/`: README.md, data-provenance.md, `fm_1d.py`,
`fm_core.py`, `pair_lines_1d.py`, `train_1d.py`, `euler_steps_1d.py`, `velocity_score_1d.py`,
`fm_2d.py`, `fm_digits.py`, `diffusers_bridge.py`, and the saved `fm-2d-runs.json` and
`digits-fm-samples.json` read by the plane and digit labs. Every output on the page is verbatim
stdout of a run here (Python 3.12.8, NumPy 2.4.4, PyTorch 2.6.0+cu124 on the CPU, SciPy 1.16.2,
scikit-learn 1.7.2, diffusers 0.35.2), run with `python -B -E -s` from the folder with HF offline
flags; nothing was installed or downloaded. `fm_digits.py` was run twice: the second run only
changed two printed labels ("Euler, N = 1" instead of "1 Euler steps"); its JSON is byte-identical
to the first run's and its numbers are the same. Longest run about 35 minutes (`fm_digits.py`).

**Wiring.** Manifest entry `rectified-flow-flow-matching` → `./topics/flow-matching.jsx`, placed
after the CFG entry. No blueprint file. Lab components in
`src/learn/components/lesson-labs/flow-matching-reading-flow/` (FmShared.jsx and
flow-matching-reader.css are a copy of the score-based lesson's primitives under `fm-` names,
with four added colour roles); browser model module `src/learn/data/flow-matching-models.js`.
No shared component or CSS edited. The builds regenerated `src/learn/data/generated/*`.

### Checks run

On the final build (`dist-new-flow`, port 7255, built 22 December 2026 after every source edit
below), Edge with persistent profiles whose default font is 32 px or 16 px. Scripts are in the
session scratch folder `flow-matching/chk/` (`page.cjs`, `sweep.cjs` — extended to take the
product of every slider in a lab —, `check.js`, `anchors.cjs`, copied from the score-SDE author
checks); kept here: `verify-models.mjs` and `leak-check.py`.

- **Programmes.** Each of the seven page output blocks equals the run's stdout byte for byte
  (`cmp_outputs.py`); no programme wrote to stderr; no `__pycache__` under `public/`.
  `fm_digits.py` second run: `digits-fm-samples.json` byte-identical to the first.
- **Browser models.** `verify-models.mjs`: the field against a Monte Carlo average of x − z near
  (−0.2, t = 0.5) (0.239 vs 0.242, 29,105 pairs); u₀(z) = 0.17 − z; the pair groups at the figure
  point; the rectified end point equals the quantile map (as shares, 4 × 10⁻⁵) and its field gives
  the same end in 1 and 100 Euler steps; the RK4 flow ends on the quantile map; the Hungarian
  assignment equals brute force on 30 random 6 × 6 problems. It prints every lab value the prose
  quotes (steps lab, pairing lab, cross lab states) and practices 1, 2, 4, 5, 8; all checks pass.
- **Page** (`page.cjs`, direct load, every `<details>` open) at 390/32, 768/32, 1280/16, 1280/32
  and 390/16: page overflow 0, no scrolling equation or drawing, no mid-word split, no raw TeX
  outside file names, no literal undefined/NaN/null/Infinity, no drawing-label issue (labels ≥ 12
  px, inside, no overlaps, no stroke or fill under a label), no console error. Fixed on the way:
  the hand-traced pair's labels sat on the 26 crossing lines (figure split into two panels); the
  crossing figure's point label on its paths; long panel titles outside the drawing at 390/32 and
  768/32 (shortened); the conditional-variance equation scrolled at 390/32 and 768/32 (three
  lines); plane tick labels at ±3.6 overlapping (ticks at ±3); the 31-character diffusers class
  name split mid-word at 390/32 (prose now says "flow-matching Euler scheduler"; the class name
  appears only in the programme); the cross lab drew pair lines into its "t = 0" label (lines are
  now cut to the plane analytically, since the checker samples path geometry and ignores an SVG
  clip; FmShared.jsx's clip id filter was also tightened to word characters, which changes nothing
  with React 19.2's ids).
- **Labs, grid sweeps** (`sweep.cjs`, every choice combination × every slider value; the cross lab
  is 19 times × 41 positions) at 390/32, 768/32 and 1280/16: cross 779 states, steps 6,
  steps-rectified 12, pairing 4, plane runs 12, digits 8; 0 issues at every width; no console
  errors. Largest control-to-target gap 495 px at 390/32 (steps lab with rectified pairs; viewport
  844), 274 at 1280/16.
- **Anchors** (`anchors.cjs`): all 15 cross-lesson links load their lesson and every `#id`
  exists. The consistency-models page now loads too (published in parallel); it is linked as
  "planned" without an anchor, as the brief asked.
- **Practice leaks** (`leak-check.py` on the rendered body outside §11 with drawing labels and
  descriptions, the swept lab readouts at three widths, and every text file of the bundle): 264
  matches, all inside cross-lab readouts, where the per-bump velocity means happen to print values
  such as 0.72, 1.26, 1.28, 1.31 or a position of −1.5; none is the quantity a practice asks for.
  No practice setup is reachable: the labs use the fixed two-bump data and the eight-cluster
  plane, the practices use three-point data, single normals, other pairs and a log. Nothing in the
  body, captions or programmes.
- **Process words**: none in learner text ("preserved" appears only in a citation of Liu et al.'s
  theorem about marginals).
- `node scripts/find-jsx-comma-text.mjs` on the four JSX files: clean. `npm run check:content`:
  passed.
- Every number in the prose was recomputed from programme output or `verify-models.mjs`;
  corrections made while doing so: rectified one-step share 34.9% (not 35.0%); the trained
  network's 20-step distance is described as "somewhat further away (0.040 against 0.028)"; the
  one-step 1-rectified digits are excluded from the "not copies" distance range; comparisons under
  a noise floor are worded as equal within the noise (2-D one-step OT 0.325 vs reflow 0.262, both
  inside 0.204–0.348; digits 42.8% vs 43.2%).

Looked at: every figure and lab at 1280/16 and 390/32 (screenshots `chk/out-1280-16/`,
`chk/out-390-32/`): pair paths, conventions, crossing, cross lab, steps lab (3 steps), pipeline,
rectify figure, pairing lab (independent), plane runs (1-rectified, 1 step).

**Open.** Independent review not yet done; no real learner walkthrough. For the coordinator:
(1) the consistency-models lesson now renders, so "(planned)" after its two links (§10 and the
ending) can go once it is published; (2) the blueprint in research.md can be copied into the
catalogue. No shared file edited and no shared change needed.

## Closure (round 1, 22 December 2026)

Independent closure reviewer; I did not write this lesson. No earlier independent review existed, so
round 1 covered the whole lesson and the drafted blueprint. Server http://localhost:4795
(dist-review300, build start 13:36:43 on 22 December); every topic source is older (newest:
`FmLabs.jsx`, 13:15). Evidence and scripts: session scratch folder `closure/flowm/` (`chk.py`,
`m.mjs`, `near.py`, `p7.py`, `shots.cjs`, `page.cjs`, `sweep.cjs`, `sheet-*.png`, `code/`).

**Verdict: not accepted. Seven blocking defects, all text fixes; then minors.**

### Blocking

1. **§4, paragraph after the steps lab: the prose contradicts the lab's opening state.** It says the
   3-step histogram "shows bumps that are too wide". The bumps are too narrow and there is a smear
   between them: the right bump's sd is 0.14 against the data's 0.20, 0.1% of samples lie above 1
   against 10.3%, and 16% lie between −0.6 and 0.3 against 0.5% (`near.py`; visible at every width).
   Fix: say the histogram leaves too many samples between the bumps and makes the right bump too
   narrow and too tall.
2. **Practice 4 solution: wrong conclusion for its own start.** It says the field at t = 0.5 "decides
   the bump. Two steps can separate the bumps". From z = −1 the point is at 0 after the first step;
   there the two bumps need z = 2 and z = −2, equally likely, so the shares are 0.25 and 0.75, the
   velocities −4 and 4, and the field is 2. The second step ends at 0 + 0.5 × 2 = 1, the data mean
   again, between the bumps. (The exact flow sends z = −1, the 16% point, to the left bump.) Over all
   starts 18% of two-step samples end between −1.5 and 1.5. Fix: compute the second step, say it
   lands at 1, and say that two steps separate only starts further from this one (z = −2 ends near
   −1.8, z = 0 near 1.98).
3. **§8, digits paragraph: the stated cause contradicts the numbers.** The 2-rectified flow's 53% "clearly
   below the first flow's 62%, because it learned the first flow's 100-step end points, whatever they
   got wrong included". Those end points are the samples that score 61.8%; a perfect student of them
   would also score about 62%. Inherited error explains the gap between 62% and the real digits'
   81%, not the drop from 62% to 53%, which is the second network's own error. Fix: separate the two.
4. **Practice 7 solution: "At 100 steps the second network cannot beat the first".** Not true as a
   prediction of the measured distance. Three seeded runs of the task give (first, second) 0.0187 and
   0.0199, 0.0262 and 0.0242, 0.0216 and 0.0223. Fix: expect the two to be level within the noise
   floor; reflow gives the second network no new information about the data, so any lead is chance.
5. **§6: missing condition on the reflow theorems.** "Reflow never increases the expected transport cost
   … for any convex cost" and the 1/k straightness result are stated without conditions, and are applied
   to trained flows two paragraphs later. They hold for the exact average field of the current pairs,
   with an ODE that has a unique solution and is solved exactly (the same condition that preserves the
   marginals). Fix: one clause, plus "a trained network followed with finite steps satisfies them only
   approximately".
6. **One symbol, two meanings: x.** §1 states that "x [is] always the data end, and x_t a point on a path".
   Then x is the moving point in dx/dt = v(x, t) (§2), v_θ(x, t) (§3), x ← x + h v_θ(x, t) (§4), the
   displayed u_t(x) = (x + (1 − t)∇ₓ log p_t(x))/t (§5, directly after x̂ = E[x | x_t], the data
   guess) and x ← x + (σ_next − σ) output (§9, one sentence after (1 − σ)x + σz with x the data);
   also the guidance formula in §10. Fix: write x_t for the moving point in all of these, or use
   another letter for it, and keep §1's statement true.
7. **Practice 1 leak.** The task asks for diffusers' noise level at t = 0.3. §9 states "at σ = 0.7
   gives exactly our x_t at t = 0.3", and the bridge output prints "sigma 0.700 … t = 0.300". Fix:
   change the practice time, for example t = 0.35 (point 0.64, σ = 0.65; the slip then gives
   0.35 × 1.2 + 0.65 × (−0.4) = 0.16).

### Minor

1. §6, end: "Section 7 measures both effects in two dimensions". It measures neither the generation cost
   nor inherited error (2-rectified 0.261, 1-rectified 0.258, both inside the floor). Point to §8 for
   the error.
2. §8: "a sampling error of about 0.02, so differences under about 0.04 are noise". The standard error
   of a difference of two such shares is about 0.03, so about 0.06 is the usual threshold (the shared
   starts reduce it somewhat). The 56.0% to 61.8% step then is not clearly resolved.
3. §7, after the plane lab: at one step "the samples sit on the eight clusters". For minibatch OT 17% of
   the drawn samples are more than 3 sd from every centre (2-rectified 9%, data 1%). Say "most".
4. Practice 6 solution: "every step moves away from the data" is not what the two mistakes do together.
   Together they run the flow backwards from t = 1 to 0: the first step shrinks every point, and the
   end is a wide spread (on the exact field about a quarter of samples beyond ±1.6, some beyond ±10).
5. π is the batch assignment in §7 and the timestep density in §10. Rename one.
6. `fm_core.py`, `straightness` docstring: "(x_1 - x_0)", although §1 says there is no x₀ here.
7. Cross lab, t = 0.85–0.9 near x = −2 and at −0.3: the velocity curve is cut by the ±5 axis while still
   visibly above zero (up to 3.7% of the pairs lie outside). Widen the axis or say it is cut. Its upper
   panel, like the steps lab's, has no value ticks, so −0.2 cannot be read off the drawing.
8. §9: "matches nine equal steps better than ten" rests on W₁ values 0.005 apart, less than the spread
   of the noise floor. The claim is right; the largest sample-by-sample difference would show it
   directly (see below).
9. §10, InstaFlow: the one-step result comes from reflow followed by distillation; the sentence credits
   reflow alone.
10. "(planned)" beside the consistency lesson can go when that lesson is published.

### Checked and correct

- **Time direction.** t = 0 noise, t = 1 data in every section, drawing, lab, practice and programme;
  diffusers' σ = 1 − t, output = −velocity and timestep = 1000σ are consistent throughout.
- **Default 10 steps behave like 9.** The scheduler's grid run on the exact field differs from nine equal
  steps by at most 0.006 per sample (mean 0.0003), from ten by up to 0.41 (mean 0.005).
- **Independent pairs.** The lesson says clearly, in §4 and §6, that straight pair paths do not give a
  straight flow. The marginal theorem in §2 carries its start and uniqueness conditions.
- **Equations.** Conditional-mean split, velocity–score formula, Euler = DDIM, logit-normal density,
  σ_min target, guidance weights.
- **Practices 1, 2, 3, 5 and 8** recomputed. Practice 6's fix is the mapping §9 teaches, applied to a new
  bug; I do not count it as a leak. No other practice answer appears in the body, labs or programmes.
- **Programmes.** `pair_lines_1d`, `train_1d`, `euler_steps_1d`, `velocity_score_1d` and
  `diffusers_bridge` rerun in a scratch copy: stdout byte-identical to the page, no stderr. `fm_2d`
  and `fm_digits` likewise, and both saved JSON files are byte-identical.
- **Digit counts.** 23 of 24, 19 of 24 and the per-state "sure" counts match the saved JSON.
- **Ledger.** All 19 raw-byte SHA-256 values match.
- **Labs.** Every state at 390/32, 768/32 and 1280/16 (821 states each): no label, clipping or overlap
  issue, no console error; largest control gap 495 px at 390/32.
- **Page.** 390/32, 768/32, 1280/32 and 1280/16: no overflow, sideways scrolling, mid-word split or
  literal undefined/NaN. Figures and labs looked at at 390/32, 768/32 and 1280/16. CSS braces balance.
- **Links.** All 15 cross-lesson anchors exist.
- **Blueprint (research.md).** It has every catalogue plan field with exact prerequisite titles,
  observable outcomes the lesson teaches in order, a typed visual with a question, practice with success
  criteria and specific misconceptions. It conforms. Add the exact-field condition of blocking item 5
  to outcome 6 or the review focus.

## Corrections (after closure round 1, 22 December 2026)

Author's fixes, in the order of the closure above. All are in `flow-matching.jsx` unless named.

**Blocking**

1. §4, after the steps lab: the 3-step histogram now "leaves 15% of the 4,000 samples between the
   bumps, from −0.6 to 0.3, where the data have 0.4%, and the right bump is too narrow and too tall,
   with a standard deviation of 0.14 against the data's 0.20". These are the lab's own opening
   state (4,000 samples, seed 11) and the exact data share (0.0042), printed by `verify-models.mjs`;
   the closure's 16% / 0.5% came from 20,000 other samples.
2. Practice 4: the prompt asks where the second step takes the point. The solution computes it:
   from position 0 at t = 0.5 the pairs come from z = 2 or z = −2, equally likely, so the shares are
   0.25 and 0.75, the velocities −4 and 4, the field 2, and the second step ends at 1, the data mean,
   although the exact flow sends this start (the 16% point) to the left bump. It adds that z = −2 ends
   near −1.8 and z = 0 near 1.97, and that about 18% of two-step samples end between −1.5 and 1.5
   (`verify-models.mjs`: 0.998, −1.788, 1.973, 0.176 with narrow bumps of sd 0.05).
3. §8 digits: the inherited and the new error are separated. The first flow's 100-step end points
   score 61.8%; the gap from there to the real digits' 81.1% is inherited; a perfect student would
   also score about 62%, so the drop to about 53% is the second network's own fitting error.
4. Practice 7 solution: at 100 steps "expect the two to be level within the noise floor: reflow gives
   the second network no new information about the data … whichever comes out ahead does so by
   chance", with the closure's three seeded results quoted.
5. §6: the transport-cost and straightness theorems now carry their condition (the exact average
   field of the current pairs, a unique ODE solution solved exactly, the same conditions as section
   2's theorem), followed by "a trained network followed with a finite number of steps satisfies
   these conditions only approximately". The blueprint's outcome 6 and review focus in research.md
   state the same condition.
6. One letter, one meaning: the moving point is x_t everywhere. §2 dx_t/dt = v(x_t, t) and
   dx_t/dt = u_t(x_t); §3 v_θ(x_t, t); §4 x_{t+h} = x_t + h v_θ(x_t, t); §5
   u_t(x_t) = (x_t + (1 − t)∇log p_t(x_t))/t; §9 x_t ← x_t + (σ_next − σ) output; §10 guidance
   v(x_t, t | ·). A scan of every inline and display formula finds x only as the data end. Programme
   comments: `fm_core.py` (module docstring, `VelocityNet`, `straightness`) and `fm_1d.py`
   (`responsibilities`, `velocity`, `euler`) docstrings now say x_t for the position; an AST
   comparison confirms only docstrings changed. Labs and drawings had no such formula.
7. Practice 1 now uses t = 0.35: x = 0.64, σ = 0.65, the slip gives 0.16 (t = 0.8 is unchanged).
   Neither 0.35, 0.64 nor 0.65 appears in §9 or the bridge output.

**Minor**

1. §6 end: "Section 8 measures what the second flow inherits on real digits; section 7 first compares
   reflow with a way of getting shorter pairs without running any flow."
2. §8: the error of a difference of two shares is about 0.03, so differences under about 0.06 are not
   clearly resolved (shared starts reduce it somewhat). The remaining comparisons (42.8% against
   43.2% "the same"; 53% against 62%, 0.09) still hold.
3. §7: "most samples sit on the eight clusters".
4. Practice 6 solution: together the two mistakes run the flow backwards; the first step shrinks every
   point towards the data mean and the samples end as a wide spread, about a quarter beyond ±1.6 on
   the exact two-bump field (`verify-models.mjs`: 0.256 with 28 steps).
5. The timestep density in §10 is now ω(t); π stays the batch assignment of §7.
6. `fm_core.py` `straightness` docstring: "||(end - start) - v(x_t, t)||^2".
7. Cross lab: the velocity axis now runs from −7 to 7 (ticks −6, −3, 0, 3, 6); over all 779 states at
   most 0.0008% of the pairs lie outside it. Both the cross lab's and the steps lab's upper panels now
   carry value ticks at −2, 0 and 2, and their descriptions say so. The cross lab's amber average
   segment is now limited to 0 ≤ t ≤ 1 (at t = 0.05 it had run into the new tick labels; caught by
   the sweep).
8. `diffusers_bridge.py` now prints the largest per-sample difference between the default 10-step
   scheduler loop and the lesson's loop: 0.006 from nine equal steps, 0.40 from ten. §9 states this
   instead of comparing W₁ values. The programme was rerun; the page output is its new stdout.
9. §10 and the references: InstaFlow applied reflow followed by distillation.
10. Left to the coordinator, as agreed.

**Checks rerun** on a fresh build (`dist-new-flow`, port 7255, built after every edit above):

- Programmes: `pair_lines_1d`, `train_1d`, `euler_steps_1d` and `velocity_score_1d` rerun after the
  `fm_1d.py`/`fm_core.py` docstring edits: stdout byte-identical to before. `diffusers_bridge` rerun:
  only the new line added. All seven page output blocks equal stdout byte for byte; no stderr; no
  `__pycache__`. `fm_2d.py` and `fm_digits.py` were not rerun: the only change in what they import is
  docstrings of `fm_core.py`, confirmed by AST comparison.
- `verify-models.mjs`: all checks pass; its practice block now prints practices 1, 4 and 6 as above
  and the steps lab's opening-state shares.
- Lab sweeps (every choice × every slider value) at 390/32 and 1280/16: cross 779 states, steps 6, steps-rectified 12, pairing 4, plane runs 12, digits 8; 0 issues at both widths, no console errors; largest control gap 495 px at 390/32 (unchanged). An intermediate build had 15 issues at t = 0.05 (the amber segment against the new tick labels), fixed as in minor 7.
- Page checks at 390/32, 768/32, 1280/16 and 1280/32: overflow 0, no scrolling equation or drawing, no mid-word split, no raw TeX outside file names, no literal null words, no drawing-label issue, no console error.
- Leak check: body outside §11 with drawing labels, the swept readouts at 390/32 and 1280/16 and every text file of the bundle. No match in the body or captions. Matches are numeric coincidences in cross-lab readouts (bump velocity means such as 0.64, 1.26, −1.8 and the slider time t = 0.35, which there shows the two-bump data, not practice 1's single pair) and the data weight 0.65 in fm_1d.py, which is not practice 1's noise level. No lab reaches a practice setup.
- `find-jsx-comma-text.mjs` clean on the four JSX files; `npm run check:content` passed.
- `ledger-row-proposal.json` hashes refreshed (19 files).

## Closure recheck (round 2, 22 December 2026)

Same independent reviewer. Server http://localhost:4795 (dist-review304, build start 14:39:11); all
topic sources are older (newest `FmLabs.jsx`, 14:27). All 19 raw-byte SHA-256 values match.

**Verdict: not accepted. All seven round 1 blockers are closed, but the fixes brought in two text
regressions, each a few words.**

### Blocking (regressions)

1. **Practice 6 solution, wrong fact.** "The first step shrinks every point towards the data mean." With
   both mistakes the first call is the field at t = 1, where the noise is independent of the point, so
   u₁(x_t) = x_t − E[z] = x_t (`r2.py`: the velocity equals the position). The wrong step is
   x_t − h x_t, which shrinks every point towards **0, the noise mean**, not towards the data mean 0.17
   (0.1 moves to 0.09). Fix: "towards 0, the mean of the noise".
2. **§4, after the steps lab, broken sentence.** "The distance is to the data W₁ = 0.18". Fix: "The
   distance to the data is W₁ = 0.18".

### Round 1 blockers, all closed

1. §4 histogram: the lab's opening state gives 15.35% between −0.6 and 0.3 (data 0.42%) and a right-bump
   sd of 0.143, as quoted.
2. Practice 4: second step 0 + 0.5 × 2 = 1; z = −2 ends at −1.79, z = 0 at 1.97, 17.6% between −1.5 and 1.5.
3. §8: inherited error (61.8% to 81.1%) and the second network's own error (62% to 53%) are separated.
4. Practice 7: level within the noise, with my three runs quoted correctly.
5. §6: conditions on both theorems, and the approximate case for trained networks; research.md agrees.
6. x_t is the moving point in every formula, label, aria-label and docstring; x is only the data end.
   Code variables named x remain, and `fm_core.py` says what they hold. No clash found.
7. Practice 1 at t = 0.35: 0.64, σ = 0.65, slip 0.16, all correct. Not in the body or programmes; the
   cross lab's t = 0.35 states show the two-bump data, not this pair.

### Minors 1–9

All fixed, except that minor 4's new wording has the error in blocking item 1. Minor 7: at most 0.0008% of
pairs lie outside ±7. Minor 8: the rerun prints 0.006 and 0.40.

### Regression checks

- `diffusers_bridge`, `pair_lines_1d`, `train_1d`, `euler_steps_1d`, `velocity_score_1d` rerun: stdout
  byte-identical to the page, no stderr. `fm_core.py` and `fm_1d.py` differ from round 1 only in
  docstrings (AST comparison), so `fm_2d` and `fm_digits` were not rerun; their round 1 reruns still
  match the page.
- All 821 lab states at 390/32, 768/32 and 1280/16: no label issue, no console error, largest gap 495 px.
- Page checks at 390/32, 768/32, 1280/32 and 1280/16: clean. I looked at the changed cross and steps labs at
  390/32 and 1280/16, and the steps lab at 768/32: ticks clear, curves whole, amber segment inside.

A round 3 needs only the two sentences and the refreshed hash of `flow-matching.jsx`.

## Corrections (after closure recheck round 2, 22 December 2026)

- Practice 6 solution: the first wrong step shrinks points towards 0, the mean of the noise, not the data mean. At t = 1 the exact field is x_t - E[z] = x_t, so the wrong step is x_t - h x_t.
- Section 4, after the steps lab: "The distance to the data is W1 = 0.18" (word order).
- Coordinator edits; the hash of flow-matching.jsx was refreshed.

## Closure recheck (round 3, 22 December 2026)

Same independent reviewer. Server http://localhost:4795 (dist-review306, build start 14:55:03); every topic
source is older (`flow-matching.jsx` 14:54:52).

**Verdict: ACCEPT.** No blocking defects and no new minors.

- Practice 6 solution now says the first step shrinks every point "towards 0, the mean of the noise":
  correct, since the exact field at t = 1 equals x_t.
- §4 now reads "The distance to the data is W₁ = 0.18".
- The rendered text at 390/32, with every solution open, differs from round 2 in these two sentences only.
- Page checks at 390/32 and 1280/16: no overflow, scrolling, split words, label issues or console errors.
  One 1280/16 snapshot caught the first programme still loading; three fresh loads all showed it.
- All 19 raw-byte SHA-256 values match, and all seven page outputs equal the saved reruns.
- 768/32, 1280/32 and the lab sweeps were not repeated: no lab, drawing, style or programme file changed.

Left to the coordinator: the "(planned)" tag on the consistency lesson.
