# A3C, IMPALA & Scalable Distributed RL

## Author record

25 December 2026. Design, sources and the resolution of each of the ten required changes: `research.md` (plan of the runs in section 16, results and resolutions in section 17).

### What was built

- Page: `src/learn/data/topics/impala.jsx`
- Drawings and labs: `src/learn/components/lesson-labs/impala-reading-flow/`
- Lab model: `src/learn/data/impala-model.js`
- Programs, output, runs: `public/learn-code/impala/`

### Experiments on the page

| Experiment | Runs | What was known before |
|---|---|---|
| CartPole with a fixed policy lag, seven arms | 40 fresh seeds (4000 to 4039) an arm; five step sizes on 20 other seeds | A 16-run pilot had V-trace 90 below no correction at lag 32. Plan written before the first run; no second rerun |
| 8, 64, 512 poles at once | 20 fresh seeds (6000 to 6019) a size; five step sizes on 10 other seeds | A 12-run pilot |
| Van learning | 200 runs an arm; step size on 100 others | A pilot of the same form |
| Workers | simulated, made-up milliseconds; no machine timed | not a measurement |

Results: V-trace minus no correction at lag 32 on CartPole is −83 [−109, −55]: worse, cause not found. For the vans it is ahead at lags 16 and 64, not settled at 4. 512 poles against 8: 8.6 times the simulated speed, 3.2 [2.1, 4.3] times sooner; against 64 not settled.

### Limits

- Nothing on the page is a measurement of a distributed system. The lag is made by keeping old copies of the weights.
- The CartPole result holds for one small task, one network, one piece length and both limits at 1. IMPALA's own test, described beside it, came out the other way.
- The step size of an arm was chosen from five values. At lag 32 the arms use different ones (0.001, 0.001, 0.003).
- The numbers of the papers were copied, not checked by experiment. DD-PPO and Retrace: abstracts only.
- The browser lab about workers uses its own random draws, so it differs a little from `workers.py`.

### Checks, 25 December 2026

- `test_impala.py`: 12 checks passed; output saved beside it.
- Lab models against Python: 231 states of the two-limits lab agree to 1e-13, all sweep counts equal. 144 states of the workers lab agree within 0.5% in speed, 0.003 in the busy share and 0.3 updates in lag; the average queue differs by up to 2 pieces near the balance point, where chance decides.
- Every number in our own tables was looked up by a script in the programs' output. Practice 1 to 5 and 7 were recomputed.
- Browser at 390 px (16 px and a real 32 px default font), 768 px (32 px) and 1280 px (16 px): no sideways scrolling, no label below 14 px, no cut or overlapping labels, display formulas fit, no broken words, no console errors. 512 lab states opened at 390 px. The first slider was changed by keyboard. Every drawing was looked at at 390 px in both fonts and at 1280 px.
- From a lab's upper edge to the lower edge of its last control at 390 px and 16 px: 316, 360 and 388 px.
- All program and data links load; all lesson addresses exist in the navigation; the anchor "9-steps-per-second" exists.
- After the last full sweep two axis words, one key entry and one axis range changed; the page was built and checked again at 390 (both fonts) and 1280 px, without the lab sweep and without 768 px.
- `npm run check:content` passes; it covers articles only. The full site build was not run.

## Closure (round 1)

25 December 2026, independent reviewer. **Verdict: NOT ACCEPTED**, five blocking defects, all small. Build start 2026-12-25 00:57:24; no lesson source is newer. All 47 proposed hashes match. Evidence: scratchpad `closure/rl-impala/`.

### Blocking

1. **Section 8, after the step-size drawing.** "At the largest it is level at lag 32 and ahead at lag 128 (157 against 109)". My 95% intervals over the 20 tuning runs: lag 32, −1 [−39, +36]; lag 128, +47 [−8, +104]. Neither is settled, so neither "level" nor "ahead" is allowed. "Below at the three smaller step sizes" is also unsettled at 0.003, lag 32: −25 [−72, +25]; the step 0.01 is not mentioned. Fix: give the differences with intervals and say "not settled" where they hold 0.
2. **Section 8, harm done by the lag.** "Here we could not see that the lag did any harm in the score, so there was no visible damage for a correction to repair" is followed by 31 of 40 against 18 of 40 without intervals. That difference is −33 points of 100, 95% [−50, −11], 99% [−54, −5]: settled harm at the end of training. Lag 128: 19 of 40, −30 [−48, −9]. Fix: say that the average over training showed no settled difference and that the last check did show harm; delete the "so" clause; add intervals to the counts in the CartPole table and to "never got there" in section 9 (0, 2, 4 of 20: 0 to 16%, 3 to 30%, 8 to 42%).
3. **Section 8, vans, "policy step only".** The page says that each version has its own best step size and that this version was worse "at every lag". With the shipped program and its tuning runs (seed 5000, 100 runs), its best step at lag 4 is 3.2 (36.275 against 36.225 at 1.6; paired +0.05 [0.01, 0.09]), and lag 16 is a tie (36.042, 36.040). The program fixes 1.6, chosen with the pilot program. With 3.2 on the 200 final runs: lag 4, −0.03 [−0.09, +0.02], not settled; lag 16, −0.07 [−0.13, −0.02]. Fix: choose the step with the shipped program and rerun, or say where 1.6 came from; claim "worse" for lags 16 and 64 only.
4. **Practice 6 is answered by the page.** Section 6 says: "If it uses its current policy for both, every ratio is 1, no correction happens, and nothing looks wrong", with the repair one sentence earlier. The practice prints exactly that symptom. Fix: keep section 6 (required by design change 7), name this fault in the task as already known, and ask for the others, or replace it with a fault the page does not describe.
5. **Lab "Does a step with an old slope settle?"** At step size 0.25 and age 8 the curve and its marks run through "leaves the drawing", at all six width and font settings. Fix: move the label for that state, for example below the top line on the side away from the curve.

### Minor

- The main CartPole result (−83) compares step 0.003 for V-trace with 0.001 for no correction. The table shows it, no sentence says it, although the vans have such a sentence. At equal steps the tuning runs give −65 [−91, −40] at 0.001 and −25 [−72, +25] at 0.003. Worth one sentence.
- Section 12, step 4 says "correct the targets" without recalling that this was worse on our CartPole. The opening names neither result; "In brief" names both.
- Section 9: 435, 303 and 206 are means over runs beside a table of middles, unlabelled and without intervals (mine: [425, 444], [260, 345], [184, 229]). The chosen step sizes (0.003, 0.01, 0.01) are not printed. "63,000 additional steps" has no interval ([42,000, 101,000]). "At least" is not needed for the middle values: at most 4 of 20 runs missed, and the middle half leaves out 5 at each end.
- Vans, lag 64 against no lag, "as high as": +0.04 [0.02, 0.05]; print it. V-trace at lag 4 had one run at 29.05; the lowest without correction was 35.74.
- Section 3, table of rounds: the learner's 32 ms for 32 pieces is explained only in the data note.
- The map does not say that selling at the depot leaves the van there. "99% intervals because there are many" could say what the wider interval protects from. DMLab, TPU, JAX and replay memory are used without a word of explanation.
- "Only when it is at least as large as every ratio" is not general: in the lab, a new plan of 1.0 gives the new plan's values at rho_max 0.5.
- One run trained alone (8 poles, seed 6000) differs from the saved one from the fifth check on, through rounding; in its original group all ten runs are identical. The README should say that the group matters.
- Faint grid lines pass behind the row labels of the CartPole drawing.
- Known, repaired at integration: tables that measure before the web font arrives (355/350 at 390 px, 437/411 at 768 px, both 16 px; 783/760 and 763/760 at 1280 px, 32 px).

### Checked

- Ten design changes: 1, 2, 3 and 5 to 10 are on the page or in the programs; 4 is there except for defect 3. The runs follow section 16 in arms, steps, seeds, step sizes, choice rule and intervals. That it was written first cannot be proved from the files.
- Own code: V-trace targets, all eight rows of limits and sweeps, 1.86, the far example, practices 1 to 5 and 7, step limits, the queue and the rounds. All agree.
- Own bootstrap over the saved runs: every quoted CartPole and poles result agrees within resampling error (−83 [−109, −54]; 3.2 [2.1, 4.3]; 8.6). All seven programs reproduce their saved output exactly. Repeated from the shipped program: 14 lag runs, 2 runs with 512 poles and the group of ten with 8 poles, all identical.
- Simulated timing is stated before the first number and in every caption; no sentence sounds like a measured machine. End, cut and running out agree between page, programs, tests and rl-terms.md.
- Sources, from the saved texts and pages: A3C table 2; IMPALA tables 1 to 3 and the caption of E.1; SEED costs and speed; OpenAI Five; Podracer; the OpenAI post; RLlib; NeMo RL; Isaac Lab; Playground; both archive dates. DD-PPO and Retrace are not used beyond their abstracts. Ape-X is named once.
- 512 lab states against my own model: no wrong number or sentence. Links: every lesson id exists, every file answers 200.
- Own fresh browser profiles, root font printed each time (16 and 32 px) at 390, 768 and 1280 px, all 512 lab states each: no page overflow, smallest label 14.4 px, controls at most 501 px from what they change, no console errors.

### Not checked

- The curves of IMPALA's figure E.1; outside links were not opened live; Stooke and Abbeel only by search in the text; the row-by-row wording of the neighbouring lessons, only their shared rules.
- Drawings were looked at in 1280/16, 390/32 and 768/32; the other three settings by measurement, apart from single pictures. One later picture of the slope lab at 390/16 came out black; the measurement in that setting found its labels in place, and I did not find the reason.

## Corrections, 25 December 2026 (closure round 1)

### Blocking

1. **Step sizes.** The sentence is replaced by a table of V-trace minus no correction at each of the five step sizes and both lags, 99% intervals, from the tuning runs (`report.py` prints it, and the same for the policy step only). Settled: lower at 0.0003 and 0.001, both lags. Not settled: everything from 0.003 upwards. The text says no more than that.
2. **Harm of the lag.** The page now says both: no settled difference averaged over training, settled harm in the last check (−32 points [−52, −12] at lag 32, −30 [−50, −10] at lag 128; my own draws). The "so" clause is deleted. It also says that V-trace did not repair this (−22 [−42, −2] at lag 32; −18 [−38, +2], not settled, at lag 128). Counts carry intervals, also in section 9.
3. **Vans.** `van_learning.py` now chooses the step size itself, for every version and lag. Only "policy step only" changed: 3.2 at lags 4 and 16. Rerun on the same 200 final seeds: lag 4 not settled, worse at lags 16 and 64 only. The page, the data note and research.md (after section 17) say what happened and that the first result was known.
4. **Practice 6.** The fault of section 6 is named as known. The task asks for three others; the third (the policy step uses this step's target, so the ratio counts twice) is new and not described on the page.
5. **Slope lab.** The label stands above the plot, outside the range of the curve, and names the update.

### Minor

All done: different step sizes beside −83, with the values at equal steps; the unfavourable result in the advice of section 12 and in "In brief"; means labelled, with intervals, and step sizes in section 9; interval for the 63,000 steps; "at least" removed with the reason; +0.04 [0.02, 0.05] instead of "as high as"; the run at 29.05; the learner's 32 ms; selling at the depot; what the 99% intervals are for; DMLab, TPU, JAX, replay memory; the rule about rho_max; the README on groups; grid lines no longer pass behind row labels. The table measures again when a web font arrives. The label "(planned)" beside row 20 is replaced by a link.

### Checks

- The numbers in our own tables were looked up in the program output by script again; all summary sentences were reread against the shipped runs. `test_impala.py`: 12 checks passed.
- Fonts delayed by 3.5 s at 390, 768 and 1280 px, root font 16 and 32 px (printed in each run): no table overflows before or after the font arrives; one or two tables switch their layout when it does.
- 390 px (16 and 32), 768 and 1280 px (16): no page overflow, no cut or overlapping labels, no broken words, no console errors. All 512 lab states at 390 px without a fault. Changed tables, the slope lab and the CartPole drawing were looked at at 390 and 1280 px.
- The black picture of the slope lab at 390/16 appeared here too. It is a picture taken before the browser had painted: straight after a long jump the first picture is black and a second one 1.5 s later is complete; after scrolling through the page the first is complete too. The page itself has no hidden or transparent element there.
- After the last browser run one phrase in section 8 changed ("its score is even 0.04 above").

## Closure (round 1), Round 2

**ACCEPT.** 25 December 2026, same reviewer. All five blocking defects are repaired; no regression found.

1. **Tuning table.** Recomputed from the saved runs with own code (40,000 resamples, 99%). All ten means agree; interval ends differ by at most 6 points, from resampling. V-trace is lower at 0.0003 and 0.001 at both lags; from 0.003 up every interval holds 0. The caption says 99%; the reason (many comparisons) is given beside the previous table.
2. **Harm from the lag.** Own differences: -32.5 [-52.5, -12.5], -30 [-50, -10], V-trace minus none -22.5 [-42.5, -2.5] and -17.5 [-37.5, +5]. They agree with the page, the counts and "In brief".
3. **Vans.** The shipped program picks the step by one rule for all versions and lags. A full rerun gave the saved output exactly. Own runs at step 3.2 agree: lag 4 -0.03 [-0.09, +0.02], lag 16 -0.07 [-0.13, -0.02]. The page says that the first result came first and that it had looked settled at lag 4.
4. **Practice 6.** True of the code: target minus V already holds the capped ratio, so 1/3 becomes 1/9. Section 6 gives the correct rule, not the fault. The answer is unambiguous.
5. **Slope lab.** No label crossed in any of its 32 states at six width and font settings. On a fresh load, a picture straight after the jump and one 1.5 s later were both complete at 390/16 and 768/32; no hidden parent element. The black picture did not come back.
6. **Minors of round 1.** Equal-step values beside -83, section 12, "In brief" and the table repair are in place. With fonts held back 3 s, no table overflows at 390, 768 or 1280 px, root font 16 and 32 px.
7. **The two gaps.** "its score is even 0.04 above" reads correctly as rendered. 768 px with 32 px: all drawings and labs looked at, no fault.
8. **Regressions.** 47 of 47 hashes match; no source is newer than the build; 12 tests pass; `report.py`, `test_impala.py` and `van_learning.py` reproduce their saved output. Links resolve, with `#9-steps-per-second`. Measured root font 16 and 32 px at all three widths: no page overflow, no console errors, 512 lab states without a layout fault; all lab readouts are the same as in round 1, where they were checked against an own model.

Minor, not blocking: "another 22 points lower (2 to 42)" holds at 95% but not at 99% (-50 to +5), and the text there does not say that these four count differences are 95% intervals beside a table at 99% (only the first one says so).

Not checked in this round: external links were not opened again; no CartPole run was repeated (14 lag runs were in round 1); on the changed page, unchanged sections were not reread.

After round 2 the coordinator fixed the open minor: section 8 now says that the four count differences are 95% intervals and that the two tables show 99%.

## Edit after acceptance (25 December 2026)

By the module editor: tables with an empty first heading got one (the narrow view showed a bare ":"), and the table component got the late-font fix. PPO only: "in this module" became "in these lessons". Not looked at as rendered.
