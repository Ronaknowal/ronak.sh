## Author record

Lesson: DDPG, TD3 & Continuous Action Spaces (`ddpg-td3-continuous-action-spaces`, row 16). New lesson, 24 December 2026. Design: `research.md`. Design review with 12 required changes and the decision on the blur: `design-review.md`. How each point was resolved: `research.md`, "The reviewer's 12 points".

**Files.** `src/learn/data/topics/ddpg-td3.jsx`; `src/learn/components/lesson-labs/ddpg-td3-reading-flow/` (DtdShared, DtdFigures, DtdLabs, DtdRuns, dtd-reader.css); `src/learn/data/ddpg-td3-model.js`, `ddpg-td3-results.js`; `public/learn-code/ddpg-td3/`. DtdShared and the CSS began as copies of the policy gradient lesson's; `pendulum.py` is byte for byte the file of the contracts lesson.

**Runs.** Plan written before each stage, no run left out. Tuning on seeds 100 to 105 (13 arms), test at blur 1 passed (DDPG 5 of 6, narrowly; TD3 6 of 6), then twelve fresh arms on seeds 1000 to 1009. About 35 minutes of processor time.

**What the runs say.**
- Clear: DDPG's added error grows with the blur, +0.45 [0.35, 0.58] from blur 0 to blur 2.
- Weak: the smaller of two has a slightly larger added error than DDPG, +0.09 [0.01, 0.21].
- Not settled: TD3 against DDPG in return, the level with the smaller of two, waiting against half the actor's step, the slower copies.

**Limits.**
- TD3 does not beat DDPG on the page. The paper's table stands beside our result.
- The four rooms were built after Pendulum did not show the fault. Section 10 says so in its first lines.
- Blur 0 and Pendulum use a step size that was not tuned there.
- Why Pendulum does not show the fault is an explanation that fits, not a tested one.
- The library snippet was not run. The abstracts only were read for NAF, QT-Opt and Seyde and others. The pink-noise paper could not be opened and is not mentioned.

**Checks that can be repeated.**
- `node check_labs.mjs out.json`: the lab models against the Python programs (greenhouse, both critics, way back).
- `PLAYWRIGHT=... node check_page.mjs http://localhost:7516 text.txt`: maths, printed outputs against the saved files, links, lab readings against the model.
- `python -B test_td3.py`, `test_rooms.py`, `test_pendulum.py` in the program folder.
- `python -B make_results.py` and `make_ledger_row.py` write the page's data and the proposed ledger row again.

**Layout, on the final page (24 December).** Widths 390, 768 and 1280, each with the normal and a real 32 px default font: no sideways scrolling, no label under 12 px, no clipped or touching labels, no equation or table that scrolls, no code word broken over two lines, no console error. `npm run check:content` passes. The full `npm run build` was not run by the author.

## Closure (round 1, 25 December 2026)

Independent closure reviewer. **Verdict: NOT ACCEPTED.** The mathematics, the programs, the labs and all printed numbers hold. Six things block; all are small edits, no new run is needed.

### Blocking
1. **Practice 3, log 2 (+300 and +298) is the log that required point 10 told the author to replace.** Section 10 shows the same reading (Pendulum: "too high by the same amount at random torques"), and the table in section 11 names the same causes. The new case (−12, −40) replaced the other log instead. Fix: keep log 1; give log 2 a reading the page does not show, for example a run in which the added error is clearly negative.
2. **Practice 6 (a) and (c) are answered by the body.** (c): section 5 says "Many actions at the limit are not always a fault ... full force ... is close to the best plan ... Look at the critic's slope there"; the solution repeats it, and section 10 and the table of section 11 say it again. (a): sections 1 and 11 ("one or two amounts ... a list of levels and DQN are worth a first try"). Fix: two new claims.
3. **Section 10 says more, and less, than the runs.** (i) "With TD3 the level is −2.71" closes the bullet on how a second critic lowers the target, so it reads as the second critic's doing. The page's own table speaks against that: the slower copies alone, with one critic, give −1.99 (difference to DDPG −2.03 [−4.40, −0.38], my bootstrap), more than the smaller of two (−0.83, not settled). TD3 also has another step size. (ii) TD3's added error at blur 1 is twice DDPG's (0.45 against 0.22; difference 0.23 [0.08, 0.41]) and the text never mentions it. At blur 0, with equal steps, 0.14 [0.05, 0.25]. (iii) "We learn here what each change does to a critic" is too much: no effect of a single change is clearly settled. Fix: name the slower copies and the step size beside −2.71; one sentence on 0.45, as an unplanned comparison with several things changed; soften (iii).
4. **Pendulum's step size was not tuned, and the page does not say so.** It says how the steps of all three rooms were chosen, so silence reads as "tuned". The Pendulum result is the null that carries "noise alone is not enough". Fix: one sentence with the step size (0.001, from early trials), 8,000 steps, one method only.
5. **Seven links to five unpublished lessons lack "(planned)"** (DQN twice, Q-Learning twice, Policy Gradient, On-Policy/Off-Policy, RL Environment Contracts). Rows 6 and 10 mark theirs.
6. **Drawings.** Lines run through labels: the white zero line through "no blur", "blur 1", "blur 2" (`added`, every width); the white line through "where the actor stops" (`gaps`, 32 px font at 390, 768 and 1280); the dashed slope in lab A leaves the plot and crosses "action a at s = 4" at k = 0 and "−30" at k = 0.01. Vertical axes without a name: `rooms` and `pendulum` (return), way-back lab (action as a share of the limit), `delay` (k).

### Minor
- Section 6: "Sometimes the curve is too high at the stop" is too weak; it was so in 89 of 100 redraws. Write "mostly".
- Three unrelated guesses: exact value 0.846, so 0.85, not 0.84. Practice 4: −1.03 times 0.32 is −0.33; the shown program prints −0.32 (exact −0.3255).
- Eight intervals are printed under the six questions; "among six questions" could say so.
- The chosen step sizes (0.001; 0.003 for TD3 at blur 1) and the size of the networks are not on the page.
- `loop`: "solid boxes learn" also covers batch and target; the arrow touches S′ with the 32 px font. `returns`: the key shows only the blue dot, TD3's are violet. `post`: a start circle touches "post" at 768. `pendulum`: "−1000" beside "−1,225".
- `gaps`: 2 of 800 errors lie outside and are drawn in the edge bars.
- `test_td3.py`, linked from the page, uses the two joints of practice 2 (0.5 and 40).
- Section 3 could say that the stored next state of a cut episode is its own last observation. The programs do it right.
- The constants `sac` and `offline` are unused; the closing paragraph names four planned lessons without links.

### Checked
- Required points: 1 to 9, 11 and 12 are on the page, 10 is not (blocking 1). The disclosure stands word for word. TD3 against DDPG follows the table of allowed sentences: counts first, no verdict, blur 2 and blur 0 without conclusion. "Added error slightly larger" has the right weight. The reason for Pendulum is clearly marked as not tested.
- Own code: greenhouse table and trace by simulation and finite differences; target by hand; tanh slopes; way back; order statistics by integration; visitors' curves and both kinds of critics with other seeds (shared: 0.38, 0.29, 0.27, correlation 0.93; the "exactly as much" sentence holds in every draw); every number of the result tables and all intervals from the saved runs; results.js against the runs.
- Labs: slope lab at 1,001 settings of k for three starts and way-back lab at all 31 starts, in the model; on the page 518 states at 1280 px and 338 at 390 px with a 32 px font, no wrong reading. Controls at most 322 px from what they change.
- Rerun: greenhouse, limits and grid_reference give the shown output; all tests pass; DDPG on fresh seeds 2000 to 2002, added error 0.30, 0.30, 0.32 at blur 1 and 0.54, 0.69, 0.10 at blur 2. Practice 5: all four tests fail before and pass after.
- Cuts and ends: right in td3.py and many_td3.py, last observation included.
- Sources, in the saved texts: Silver (conditions), Lillicrap, Fujimoto (settings, table 2), Hausknecht and Stone, OAC, Matheron. Abstract-only readings are marked. Van Hasselt is not cited here; row 6 has it.
- 53 file hashes agree, no topic file is newer than the build, pendulum.py equals row 7's file, no page overflow, no console errors, addresses exist in the catalogue.

### Not checked
promise.py in full (own version instead), Pendulum training, the web pages of the sources, Bjorck, Seyde, NAF, QT-Opt and the library's present code.

Evidence: scratchpad/closure/rl-ddpg/.

## Corrections (25 December 2026, by the author, answering closure round 1)

No training run was repeated and no result number changed. `rooms.py` is byte-equal (sha256 4301bf4e…51d324) and so are all 25 files in `runs/`.

1. **Practice 3.** Log 1 stays. Log 2 is now +35 at the actor's action and +90 at random actions: added error −55, a reading the page does not show. It also asks what to measure next.
2. **Practice 6.** New (a): a gripper that is only open or closed, with an actor's number from −1 to 1 (the true slope is 0 on both sides). New (c): "the loss on the buffer is 0, so the values are right", with a counterexample (100, 90, γ = 0.9). (b) stays.
3. **Section 10.** Beside −2.71 stand the slower copies (−1.99 with one critic) and the step size three times as long; the smaller of two alone is called not settled. New bullet on 0.45 against 0.22 as an unplanned comparison with several things changed. "We learn here what each change does" is gone: the runs "settle little about any single change".
4. **Pendulum.** The page says: DDPG only, 8,000 steps, step size 0.001 from early trials, not tuned; no sign of the fault with these settings, others may show it.
5. Not done, as the coordinator decided. The four lessons named at the end are now links.
6. **Drawings.** `added` and `returns`: reference lines stop below the row names. `gaps`: the white line is broken at the second title. Slope lab: the dashed slope ends at the edge of the plot. Vertical axes named in `rooms`, `pendulum`, the way-back lab and `delay`.

Minors: "mostly" in section 6; −0.85 for three guesses (promise.py now integrates instead of drawing; a full rerun changed only that number); −0.33 in practice 4 (the program centres the shared part); eight intervals named; step sizes, network size and batch on the page; the last observation of a cut episode in section 3; `loop` key and S′; TD3's dot in the `returns` key; "post" moved; "−1,000" on the axis; `gaps` says that 2 of 800 errors stand in the outermost bars; test_td3.py uses the limits 1.5 and 20; `sac` and `offline` are used.

**Checked after the corrections.** Fast build on port 7516. 390, 768 and 1280 px at 16 and 32 px font: no overflow, no clipped, overlapping or small label, no formula error, no console error. The shared 32 px browser profile had lost its font setting, so the first large-font pass was void; it was repeated with an own profile (root font measured: 32 px). Every changed drawing seen at 390 and 1280 px in both fonts, the slope lab in 30 states at 16 px. Both printed outputs equal their files. The 11 links to 9 lessons all exist in the catalogue. test_td3.py: 8 tests pass; the four-critics program prints −1.03 and −0.33. The outside links are unchanged and were not requested again; the full site build was not run.

## Closure, Round 2 (25 December 2026, same reviewer, build of 00:35:45)

**ACCEPT.** Blocking defects 1, 2, 3, 4 and 6 are fixed. Defect 5 was waived by the coordinator (integration). No regression found.

1. Practice 3: 28 and -55 are right, and the page does not show a negative added error as an answer. The explanation is marked as one fitting story, with a test for it.
2. Practice 6: (a) both pieces are flat, so the reason given is wrong; (c) the counterexample holds (all rewards 0, 0.9 x 100 = 90, loss 0, truth 0). The hints do not give the answers.
3. Section 10: the slower copies (-1.99) and the longer step stand beside -2.71; 0.45 against 0.22 is unplanned and without a cause; the close is softened. The smaller of two keeps its weak weight among eight intervals.
4. Pendulum: DDPG only, 8,000 steps, step size not tuned, "no sign of the fault with these settings", explanation not tested. Right weight.
6. Drawings: 390, 768 and 1280 px, each at 16 and 32 px root font (measured). The label check found nothing on any figure or lab; the changed drawings were also looked at in all six. Slope lab: k from 0 to 1 in steps of 0.01 at three starts, 303 states in each of the six settings (1,818), none with a line through a label. The four missing axis names are there.
7. promise.py rerun in full: equal to the shown output; three guesses -0.8463 by own integration. The program of practice 4, run as printed: -1.03 and -0.33. test_td3.py and test_rooms.py pass.
8. The result tables recomputed from runs/ agree with the page. All 53 hashes agree. rooms.py is the same in ddpg-td3 and sac (4301bf4e...51d324). No page source, lab or program is newer than the build. The files in runs/ carry times from before round 1; their old hashes were not kept, so "unchanged" rests on the times and the equal numbers.

**Minor, open:** the slope lab and `post` have numbers on the vertical axis but no name at the axis (the slope lab's key names q).

**Not checked:** the full four-lab sweep was not repeated (only the slope lab); no training was rerun; outside links not requested; the review build does not contain the program files, so their links were not opened.

Evidence: scratchpad/closure/rl-ddpg/ (r2.cjs, r2br.txt, r2py.txt, a2.txt, r2-*).

## Corrections after the settings audit

25 December 2026, by the author. Plan and result: research.md, "Reopened: TD3's step size at blur 1". The audit's results were known before the plan was written.

**The audit holds.** Its programs were byte-equal to ours, its tuning seeds were 100 to 105 and its numbers follow our rule. Its four arms were run again: every number is equal. DDPG at 0.00003, which it had not run, was added (-5.77).
**The step.** With 0.0001 and 0.00003 in the list the rule picks 0.0001 for TD3 (-3.69; 0.003 had -3.89, within noise) and still 0.001 for DDPG (-3.93).

| Blur 1, seeds 1000 to 1009 | Return, minus DDPG | Beat doing nothing | Level, minus DDPG | Added error, minus DDPG |
|---|---|---|---|---|
| TD3 at 0.0001 | -3.80, +0.11 [-0.89, 1.15] | 10 of 10 | -0.01, -0.05 [-1.26, 0.82] | 1.19, +0.97 [0.57, 1.54] |
| TD3 at 0.003 | -4.47, -0.57 [-1.98, 0.92] | 7 of 10 | -2.71, -2.76 [-5.12, -1.19] | 0.45, +0.23 [0.08, 0.41] |

**Changed.**
- Section 10: how the step was chosen, and that 0.0001 came after the results; the table and the `returns` drawing show TD3 at both steps; the one-change arms are named as run at 0.001 only, so no row shows what TD3 loses without a part.
- "Small steps add up" is now a question: the low level appears at 0.001 and 0.003, not at 0.0001, 0.0003 or 0.01. "All changes together" became "A level near 0 can hide the fault": at 0.0001 the added error is 1.19, and DDPG at 0.0001 had 1.20 in the practice runs, so it came with the small step for both methods; the cause is not tested.
- Thirteen intervals are printed now. TD3 "10 of 10 at 0.0001 and 7 of 10 at 0.003". Blur 2: the page says that the smaller values were not tried and that TD3 may have a better step there.
- Section 11: a warning about a list that is too short, and "another step size" in the table of measures. Labs, practice, summary and closing use none of these numbers.
- compare.py prints TD3 at both steps and a part marked "not planned"; report, questions, results file and data note follow. Three tables got a first heading (an empty one showed a bare ":" in the narrow view).

**Checked.** All eight table rows, the Pendulum numbers, the practice-run levels and the counts recomputed from the shipped runs; saved output equals the page; 24 tests; check:content; fast build at 390, 768 and 1280 px with root 16 and 32 px (root measured), changed passages seen. The coordinator's change in DtdShared.jsx is untouched. rooms.py and all earlier runs are unchanged.
**Not checked.** No run at blur 2 or blur 0 with smaller steps; the one-change arms at other steps; why a small step goes with a large added error; the full site build.

## Closure, after the settings audit (25 December 2026, same reviewer, build of 10:41:53)

**ACCEPT.** Only the changes were checked.

1. Numbers: recomputed with own code from runs/. Both TD3 rows, the counts and the whole tuning table agree; own bootstrap intervals differ from the page by at most 0.04. The rule picks 0.0001 for TD3 (-3.69 against -3.89) and 0.001 for DDPG. Trained again: TD3 at 0.0001 and DDPG at 0.00003, seeds 100 to 105; both files equal the saved ones apart from the time taken. The questions part of compare.py equals the page.
2. "Do small steps add up?": clear; it keeps the mechanism (0.9 / 0.1 = 9) and says it need not happen. Section 7, labs, practice, summary and closing claim no more.
3. The 1.20 of DDPG is named as practice runs, and "We have not tested why" stands there.
4. The five arms are named as run at 0.001 only; no sentence, drawing or caption says what TD3 loses without a part.
5. Blur 2: no conclusion, "TD3 might have a better step size below our list there, too"; the drawing makes no claim.
6. "After the results were known, we tried two smaller values for both methods": plain.
7. All 7 tables seen at 390 and 1280 px, root 16 and 32 px: no overflow, no empty heading. Same form after hiding and showing, after a change of width and back, and with fonts held back 5 seconds. At 1280/32 the paper's table did turn into cards when the late font came, as it should.
8. 24 tests pass, 58 hashes agree, nothing newer than the build. 390, 768 and 1280 px at measured root 16 and 32: no overflow, no crossed or overlapping label, no console or formula error. Lesson links are the same as in round 2. The four labs open with their default readings.

**Minor, open:**
- "A level near 0": the page compares DDPG at 0.0001 but does not say that DDPG failed there in the practice runs (return -7.23, 1 of 6 beat doing nothing, level 7.65; TD3 -3.69, 6 of 6, level 0.39). One sentence, marked as 6 practice runs, would be fairer.
- Section 11: "one between them did a little worse": two values lie between, 0.0003 (-4.34) and 0.001 (-4.02), and both did worse.
- "Do small steps add up?" stands beside "step size", another meaning of step. "Do small reductions add up?" would avoid it.

**Not checked:** the other three new runs (TD3 at 0.0001 on seeds 1000 to 1009, TD3 at 0.00003, DDPG at 0.0001) were not trained again; outside links; full site build. One command of mine, which only wrote a test script, was stopped by the safety check; I wrote the script with the file tool, without its step that cleared a test browser's cache.

Evidence: scratchpad/closure/rl-ddpg/ (r3.py, r3.sh, r3py.txt, r3.cjs, r3br.txt, r3-*).

## Edits after the recheck (25 December 2026)

By the module editor, for the three minor points: the heading speaks of small reductions; section 11 says that the two values between did a little worse; the added-error passage says how both methods fared at 0.0001 in the practice runs. Not looked at as rendered.
