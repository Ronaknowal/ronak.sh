## Author record

**Lesson:** RL Environment Contracts, Termination & Evaluation, row 7 of the Reinforcement Learning module. New lesson, built 24 December 2026 from `research.md` (design and plans) and `design-review.md` (required changes; the reviewer's wording for the reward-constant result is used on the page).

**Scope.** `reset` and `step`; terminated and truncated; targets for one and several steps; the wrong mask as a smaller discount; the clock as part of the task; three reset rules of a batch; what to fix before a test; runs as the unit; IQM, bootstrap interval over runs, performance profile, probability of improvement; a complete small study.

**Files.** `src/learn/data/topics/rl-contracts.jsx`; `src/learn/components/lesson-labs/rl-contracts-reading-flow/`; `src/learn/data/rl-contracts-models.js`; `public/learn-code/rl-contracts/`.

### Checks

| Check | How | Result |
|---|---|---|
| Dock, wrappers, exact values, seeds | `test_dock.py` | 8 pass |
| Physics | `test_cartpole.py`, `test_pendulum.py` | 7 and 8 pass |
| Tasks, learners, statistics | `test_report.py`: table tasks against the single programs and row 1's grid arrays; IQM against SciPy `trim_mean`; P against Mann-Whitney; known width of a normal interval; "keeps" identical with and without a constant, "stops" not; both equal when nothing is cut | 9 pass |
| Labs | `lab_values.mjs`, `check_labs.py`: 1,680 settings of the limit lab, all of the target lab, test lengths 1 to 100 through the real `TimeLimit`, the IQM | largest difference 2e-15 |
| Study lab | page and `report.py`, 2,000 studies per size, separate random numbers | rates agree within about 3 points |
| Practice 2 to 5 | `check_practice.py`, including the code printed in task 2 | agrees |
| The study's numbers in the text | `check_numbers.py` against `scores.json` | point values and failure counts agree; intervals agree to a point or two with fresh resampling |
| Outputs on the page, anchors | `check_outputs.mjs` | six outputs equal their saved files; the one in-page anchor (hypothesis testing, section 9) resolves |
| Layout | `check_layout.mjs` | all six width and text-size pairs without a fault on the final build, solutions open; 1,722 lab states at 390-32, 1280-16 and 390-16 without a fault; largest distance from a control to what it changes 779 px at 390-32 (screen 844) |
| Text | `check_page.mjs` | no KaTeX error, no leftover command, no missing file name |

### Decisions a reviewer should know
- **Change of plan before the last runs.** CartPole at limit 50 and Pendulum keep the scores of the reward-constant experiment; only three comparisons were new. The page says that pilots were seen and that limit 50 was chosen because a gap appeared there.
- **Step size at the top of the grid.** "Stops" chose 0.9 on Pendulum at constants 5 and 17. The page says so and gives the reviewer's check of 1.0 (30 runs at 5).
- **`cartpole.py` and `pendulum.py`** are copied by other lessons and were not changed after they were announced. `tasks.py` has a Pendulum with three torques; its header says how it differs.
- **`courier_grid.py`** is byte-identical to `public/learn-code/mdp/courier_grid.py`.
- **Library routes** (Gymnasium batch, rliable) are shown and labelled as not run here.

### Honest limits
- Gymnasium was not installed. Its behaviour was checked in its documentation and source.
- Four small tasks and a table learner. Nothing is claimed about neural networks.
- The cause of the reward-constant effect was not separated: the credit at a cut, the start value and exploration change together.
- The total over four tasks is settled with CartPole at limit 50 and not settled with limit 500. The page shows both.
- Several differences are reported without a correction for their number; the page says which ones lie close to 0.
- Burushkina and Thomas (2026) was read as an abstract only, Tanaka and Mahmood (2026) in large part. Barto, Sutton and Anderson (1983) was not opened. The page says so.
- Not swept: lab states at 768 px (both text sizes) and at 1280 px with 32 px text. Their starting states are covered.
- Links to other lessons of this module still say "planned", with no anchors into them. Change them when those lessons close.

## Closure (round 1, 25 December 2026, independent reviewer)

**Verdict: NOT ACCEPTED. Five blocking defects, all in the wording of the page; no new training runs are needed.** Definitions, targets, exact values, saved scores, programs, drawings and labs are correct.

### Blocking
1. **Section 2, table "Eight ways for an episode to be over", row 5** ("A learner has collected 2,048 rows and pauses to update its policy": *truncated*). The episode is not over and the environment reports neither flag. Section 3 says that `terminated or truncated` decides when to reset, so a reader who sets the flag here resets a running episode. It also contradicts rows 12, 13 and 15 and Round 5 of `rl-terms.md` (*ran out* is a third case), and this lesson's own practice 1, case 7 ("the task goes on and neither flag is due"). Fix: take the row out of the table (then "Seven ways") or give it the flag "neither", and add one sentence in the deeper part of section 3: when the collected piece runs out, no flag is set, the value of the last observation is kept and the sum is cut there, without a reset.
2. **Section 10, "The correct learner does not react to an arbitrary constant. The wrong one does."**, and earlier "it does not depend on where the scale of rewards happens to have its zero". True only because both tables start at c/(1 − gamma) and a true ending is credited. I trained "keeps" with the page's code and settings but with tables starting at 0 (Pendulum, step 0.7, 60 runs, same seeds): mean −841 at constant 0, −611 at 5 (change +230 ± 75), −999 at 17 (−158 ± 78), no run identical. A reader who adds a constant in an ordinary program will see the correct learner react. Fix: put the condition into the bold sentence ("When its table starts at the shifted value and endings are credited, the correct learner ..."), and say that with a table started at 0 it reacts too, through its start values. In the next sentence "came out level with the correct one" (1.5 [−13, 16]) reads as *equal*, which section 9 forbids: write "with no settled difference". The same for "where it reached the level of 'keeps'".
3. **Section 10, 200,000 steps: the summary changes without a word.** Section 11 declares the IQM; "−522 against −569 ... 47 [2, 91]" are means, not labelled as such. The IQMs are −512 against −584, difference 72 [13, 127] (the design record has it too). The page then plays the result down because its interval "ends so close to 0", which holds for the mean only. The unreported number is the one less kind to the correct target. Fix: say "means", give the IQM difference beside it, say why this experiment uses means, add this to the "Summary" row of section 11, and limit "so close to 0" to the mean.
4. **Section 10, failure counts are used on one side only.** Mountain Car: "the counts, 91 and 110 failures of 200, say more than any average", with no interval; the difference is −9.5 points [−19, +0.5], not settled. Pendulum: 27 against 13, difference 7 points [1, 13], leaves out 0 and favours the *wrong* target, yet the page says that "on the grid and the pendulum nothing is settled". Fix: give both intervals; call the Mountain Car counts not settled; say that on the pendulum the IQM is not settled while "stops" failed less often.
5. **Section 11, what the reader is not told about the study.** (a) The CartPole-50 and Pendulum scores were already known, from the reward-constant experiment, when it was decided to use them as final and to run only three more comparisons. Design review, second round, point 6 asked for this to be disclosed; the page does not do it, although `review.md` lists it as a decision. (b) The intervals cover the seeds of the final runs only. They leave out the choice of step size from 30 noisy runs (CartPole-50 "stops": 0.1 scored 83.44, 0.5 scored 83.34) and the choice of tasks. `research.md` says so; the page does not. Fix: extend the "Seen beforehand" row, for example "The scores of CartPole 50 and Pendulum were known before the other three comparisons were run", add the number of intervals reported, and put (b) in one sentence in section 9 or 11.

### Minor
- Section 4, "the direction of the error is the same in general": with negative rewards the faulty value is too *high* (−1 a step for ever, gamma 0.9, share 0.1: −5.3 instead of −10), as section 10 itself explains. Say "the sight is still shorter; whether values come out too low or too high depends on the sign of the rewards".
- Section 4, "Why 28.3?": say that the next value is the 30 of boarding, 3 + 0.844 · 30.
- Batch drawing: nothing visible says that each line is one copy and each column one call. Constant drawing: 0, 5 and 17 stand at equal distances; say so. Study lab: intervals are cut at ±170 without a note.
- Study lab and table: with 3 runs nothing is dropped, so the "IQM" is the mean. This belongs beside the 43% against 35%.
- Total over four tasks: only 15 of the 200 grid runs fall in the pooled middle half, so the grid hardly counts. One sentence would strengthen the paragraph.
- Section 3, "still useful for one thing, deciding when to call reset()": the table below gives two (also where a sum is cut).
- Target lab prints "3 = 3" and "30 = 30".
- The 30 extra runs with step 1.0 are in no shipped file; say so in data-provenance.md.
- Burushkina and Thomas has no link.
- Coordinator: the catalogue still lists the unwritten Gymnasium API lesson as a prerequisite.

### Checked
- Design review: first round 1 to 7 on the page; second round 1 to 5 and 7 on the page (3 without the word "mean"), 6 not disclosed (blocking 5).
- Own code (`scratchpad/closure/rl-envc/`): targets for all flags, several-step example 57, dock values and c at limits 4, 6, 11, 12, 50, pay 5 at every limit and discount, the three batch mistakes (48.9; 45.8; 175, 189, 198), clock table, 39 / 30 / 12 and the best clock-blind policy by free search over all planks (30.49), crossing at 12, 294, practices 2 to 5. From the saved scores: 71 [57, 84]; 7 [−13, 26]; −62 [−138, 12]; 134 [5, 257]; 0.1 [−0.2, 0.5]; totals [0.032, 0.120] and [−0.012, 0.081]; 47 [2, 91]; changes −228, −140, 61, 3; failure counts; 33, 80 and 245 for groups of five. All agree with the page within resampling.
- Own coverage study (1,500 studies per size): 74.8, 89.5, 93.7, 94.7, 95.6%; false alarms 20.9, 6.7, 4.3, 4.9, 4.5%; gap found 43, 33, 57, 87, 100%. Agrees.
- Reruns, 200 runs each: grid keeps, grid stops, CartPole-50 stops: every score identical. Eight programs print their saved outputs; test_dock, test_cartpole and test_pendulum pass.
- cartpole.py (5 copies), pendulum.py (4), courier_grid.py (6) byte-equal. 36 hashes match; no source is newer than the build.
- Sources opened: Gymnasium Env page, Farama reset-mode post, Pardo (abstract), rliable repository, Henderson (figure 5), Tanaka and Mahmood (abstract). Library code is marked as not run.
- Links printed from the built page: every lesson id exists; the bootstrap link reaches section 9 of the published lesson, and nothing is retaught.
- Browser: 1280-16, 1280-32, 768-32 and 390-32 looked at; no overflow, clipped or crossed label, error or raw TeX. Lab states: 1,702 at each of 768-16, 768-32 and 1280-32 (all of the target and limit labs, 40 of the study lab) without a fault; largest gap from a control to what it changes 366 px. Own fresh browser profile for every run, not the shared one; root font size measured in that profile setup: 32px at 390, 768 and 1280 (printed inside the last 1280 sweep, and in separate runs for the three widths; the earlier runs did not print it).
- Not checked: report.py, mask.py and test_report.py were not rerun; Agarwal and Patterson were not opened; the full text of Pardo was not read; 390-16 not repeated.

## Corrections (round 1, 25 December 2026, author)

No training was repeated. `report.py` now also prints the intervals of the failure counts, the IQM differences of the constant experiment and of the 200,000-step runs, and which tasks fill the pooled middle half. All its earlier lines are unchanged except the word "means" in the 200,000-step line.

**Blocking**
1. The row about 2,048 collected rows is out of the table ("Seven ways ..."). Section 3, deeper part: when a collected piece runs out, no flag is set, the value is kept, the sum is cut there, nothing is reset. The readiness list names it too.
2. The bold sentence in section 10 starts with its condition (shifted start, endings credited). A new paragraph says that with a table started at 0 the correct learner reacts too, through its start and its exploration; no numbers, since the runs for it (closure, point 2) are the reviewer's and not shipped. The earlier sentence now speaks of what the target aims at in a task that never ends. "Level with" is "no settled difference"; "reached the level of" is gone.
3. 200,000 steps: both summaries stand side by side, means 47 [2, 91] and IQMs 72 [13, 126]. Why the experiment uses means is said (the mean of the changes is the change of the means), also in section 11. "Close to 0" is limited to the mean here and the IQM on Mountain Car; the page says that the IQM interval is clearer and speaks for the wrong target.
4. Failure counts: Mountain Car -9.5 points [-19, 0], not settled by the counts; Pendulum 7 [1, 13], which favours the wrong target; the other three not settled. The upper end on Mountain Car moves between 0 and 0.5 with the resampling.
5. Section 11: CartPole 50 and Pendulum scores were known when the other three comparisons were chosen; 28 intervals, none corrected; the intervals cover the seeds of the final runs only, not the choice of step size (83.4 against 83.3 for "stops" on CartPole 50) or of tasks. Section 9 states the same rule in general.

**Minor**
- Section 4: too low or too high depends on the sign of the rewards; 28.3 = 3 + 0.844 x 30 is shown.
- Section 9: with 3 runs the "IQM" is the mean. Section 10: 15 of 200 grid runs of each learner are in the pooled middle half.
- Section 3: the combined flag has two uses. Section 8: each copy has its own step size.
- Batch, constant and study drawings: visible names, unequal distances and cut-off lines are stated. Target lab: no more "3 = 3".
- `data-provenance.md`: the 30 extra runs are the reviewer's and not shipped; the order of the study is disclosed. Burushkina and Thomas is linked.
- Open for the coordinator, not changed here: the Gymnasium API lesson as a listed prerequisite.

**Found while checking**
- One of the runs at 390 px overflowed by 9 px: the table of practice 2 had measured itself before the fonts were loaded. The table now measures again when fonts finish loading. Three fresh browser profiles at 390-16 were clean afterwards.

**Checks after the changes**
- Layout at 390, 768 and 1280 px, solutions open, no fault; root font size printed in every run: 16px and 32px as intended, own browser profiles.
- 112 states of the two labs whose text changed (target, study) at 390-32: no fault; largest distance from a control 779 px (screen 844). The limit lab was not changed.
- Every changed place looked at in 390 and 1280 px. Six outputs equal their files; no KaTeX error; the link into the hypothesis-testing lesson resolves.
- `check_numbers.py` now also covers the failure counts, the IQMs at 200,000 steps, the count of 28 intervals and the two tuning scores. `check_practice.py` and the four test programs pass.
- After the last browser run one sentence changed (end of section 9: "On CartPole with a training limit of 50, the bug costs a lot. Does it elsewhere?"). The final source was built again, not photographed again.

## Closure recheck (Round 2, 25 December 2026, independent reviewer)

**Verdict: ACCEPT.** The five blocking defects and all minors of round 1 are closed. No regression found.

1. **Ran out.** The 2,048-row line is gone; seven rows under "Seven ways". Section 3 says no flag, value kept, sum cut, nothing reset. This agrees with Round 5 of `rl-terms.md`, practice 1 case 7 and rows 12, 13 and 15.
2. **Constant.** Both sentences carry their condition. The paragraph on a table started at 0 is right as worded for a task that never ends: there a constant with a zero start is the same as no constant with a start of -c/(1 - gamma), and my round 1 runs showed the reaction (+230 +/- 75, -158 +/- 78).
3. **200,000 steps.** Means 47 [2, 91] and IQMs 72 [13, 126] are what `report.py` prints; my own resampling gave [13, 127]. The reason for means, the Summary row and "it speaks for the wrong target" are there.
4. **Failure counts.** All five agree with my own counts. "The counts alone do not settle it" holds whether the upper end is 0 or 0.5. Pendulum 7 [1, 13] is stated as favouring the wrong target.
5. **Disclosures.** Order of the study, 28 intervals (I counted them in the output: 5 + 5 + 2 + 6 + 4 + 4 + 2) and what the intervals leave out are on the page; section 9 has the general rule.
6. **Minors** all done. Fonts held back 4 s in a fresh profile: no page overflow at 390-16, 390-32, 768-16, 768-32 and 1280-32. The practice 2 table turned into cards once the fonts arrived (390-16, 768-32), so the new measurement works.
7. **Not seen by the author, now seen as rendered** at 1280 and 390: readiness list, Burushkina and Thomas link (the address opens the right paper), end of section 9. Limit lab swept again at 390-32: 1,610 states, no fault; target lab 52 and study lab 40 likewise. Largest gap 448 px.
8. **Regressions.** Four test programs, `check_numbers.py` and `check_practice.py` pass; `report.py` reproduces its saved output; 36 hashes match; no source newer than the build; shared files byte-equal (cartpole 5, pendulum 5, courier_grid 6 copies). Section numbers and anchors 1 to 11 unchanged. Layout at 390, 768 and 1280, each at a measured root font of 16px and 32px: no overflow, clipped label, crossed label or console error.

Sections 9 to 11 read again as a whole: no contradiction.

**Correction to round 1.** I wrote that the bootstrap link reaches section 9 of the published lesson. That was checked in the source only: heading and address match. The review copy holds this lesson alone, so the target page does not open there. Click it once after integration.

**Optional, not blocking**
- "Do not expect this from a program in which you only add a constant": on a task that ends, such as CartPole, the constant alone also changes the task (said three paragraphs earlier). Half a sentence would join the two.
- The table "Seven ways for an episode to be over" and practice 1 "Seven ways to be over" now have nearly the same title.

## Edits after the read-through of the whole module (25 December 2026)

Four readers read the 32 lessons in order. Following their reports, the editor changed sentences and links in the lesson text only (terms, pointers to the owning lesson, claims that disagreed with another lesson). No result, program or lab changed. The changed passages were looked at in a browser at 390 and 1280 px; there was no page overflow and no page error.
