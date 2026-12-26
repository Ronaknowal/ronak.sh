# Reptile: review record

## Author record (25 December 2026)

**Scope.** Row M14: the rule θ + ε(φ − θ), one step as joint training, what later steps add, cost against MAML and first-order MAML at equal gradient calls, the shared sine tasks. Design, claim ledger, design review, answers to its 11 points, frozen plan, settings and results: `research.md`.

**Story as built.** Two riders share a bicycle, and a caretaker sees only where the seat was left (1). The seat comes to rest between joint training and an equal voice for both riders (2). The same rule for a network, and its price (3). Exactly: a walk is joint training's slope plus first-order MAML slopes, at any step size (4). Deeper: two test rides, the product of two slopes, the paper's series (5). One change at a time, with a control that steps on another task; then the relatives at equal calls, and the rivals without steps (6). Deeper: how far the series reaches (7). When to walk, published scores, the caretaker's answer (8). Practice (9).

**Files.** `src/learn/data/topics/reptile.jsx`; `src/learn/components/lesson-labs/reptile-reading-flow/`; `src/learn/data/reptile-model.js`, `reptile-results.js`; `public/learn-code/reptile/`.

**Checks and how to repeat them** (from the repository root; PLAYWRIGHT = folder of that package)
| Check | Command |
|---|---|
| frozen sine program, page numbers against saved results | `python -B docs/teaching/skill-conformance-review/reptile/check_claims.py` |
| both labs against Python, all 725 states, and the sentences about them | `node .../check_model.mjs <file>`, `python -B .../check_model.py <file>` |
| practice 4 (faulty, repaired, each fault alone) and answers 1 to 3 | `python -B .../check_practice.py` |
| data module of the page from the saved results | `python -B .../make_data.py` |
| programs and outputs as rendered, links, section ids | `node .../check_rendered.mjs <url>` |
| text, formula leftovers | `node .../check_page.mjs <url> <file>` |
| layout, labels, word breaks, lab states | `node .../browser_check.cjs <url> <width> <root font> <folder>` |
| programs | `python -m pytest test_walk.py`, `python test_sine_tasks.py` in `public/learn-code/reptile` |

**Results of the checks.** 45 statements about numbers agree with the saved results. Labs and Python: largest relative difference 1.1e-14. 17 tests of the training program and the shared tests pass. Practice 4: the faulty code fails both tests, the repaired code passes both, each fault alone fails only its own test. Layout at 390, 768 and 1280 px with a root of 16 and 32 px: 7 drawings, 80 lab states, no page errors, only code blocks scroll. All drawings were looked at on a phone width in both sizes, those with results also at 1280 px.

**Results.** Test list opened once, after the plan. Ten runs, 600 tasks, ten steps, 5 points / 10 points: joint training 2.136 / 1.295; second slope after a step on another task 1.939 / 1.106; Reptile with 2 steps 0.362 / 0.129, 5 steps 0.309 / 0.087, 10 steps 0.344 / 0.087; first-order MAML 0.406 / 0.137; MAML 0.352 / 0.124; learned curves from 1,000 tasks 0.025 / 0.020; smooth curve 0.692 / 0.033. Intervals: `public/learn-code/reptile/results.stdout.txt`.

**Changed after the plan or after seeing results.** (1) Before any scoring, for computing time: Reptile with ten steps has no settings search of its own. (2) After the opening: the example curve is the task with the middle height, not the first of the list, which is almost flat. Both are said on the page. The scores are those of the one opening.

**Limits.** The inner step 0.01 was the smaller of the two tried and won everywhere. MAML was trained with one inner step only. The series was tested on networks with tanh units, not on the ones with kinks used in section 6.

**Not checked.** No published benchmark was rerun; image scores are quoted. Charles and Konečný were read in part, Zhang and others only as a summary. No screen reader or real phone was used, and no real learner has tried the lesson.

## Closure (round 1, 26 December 2026, independent reviewer)

**Verdict: not yet. Two sentences are wrong and block; both need text changes only.** All topic sources are older than the build start (25 December, 23:33:19). All 28 hashes in `ledger-row-proposal.json` agree.

### Blocking
1. **Section 6, "the same outer rule".** The page says that the three ways of training share "the same tasks, the same batches, the same starting weights, the same outer rule", and that a better start is therefore due to the place of the second slope. The final runs differ in one more thing: the outer step is 0.003 for joint training and for the step on another task, but 0.01 for Reptile (`settings.json`). The conclusion stands: at a common outer step of 0.003 (inner step 0.01) the validation errors, 5 and 10 points added, are 3.393, 2.971 and 0.486; at 0.01 they are 3.934, 3.900 and 0.456. *Fix:* say that each way got its own outer step by the same search, name the steps, and give the figures at the common step.
2. **Section 5, sign of the correction.** "In our example the correction (0.3, 0.2) points away from the good setting." (0.3, 0.2) is what the walk falls short by; its product with the way to (4, −2) is +0.8, so it points towards the good setting. What the agreement term adds to the walk is (−0.3, −0.2), product −0.8. *Fix:* write that the term moves the walk by (−0.3, −0.2), away from the good setting.

### Minor
- The inner step 0.01 is the edge of the grid, and it matters. Reviewer's runs at 0.005 (validation, seeds 100 to 102, 600,000 calls, 5 / 10 points after ten steps): Reptile 5 steps 0.249 / 0.076 (outer 0.01), MAML 0.288 / 0.117 (outer 0.003); at 0.01 the saved values are 0.315 / 0.092 and 0.325 / 0.120. After one step 0.770 against 0.646 with 5 points. Both improve and both printed orders stay. The page says that no smaller step was tried; add beside the comparison that the errors are therefore not the best these methods can do. First-order MAML was not tried at 0.005.
- The rivals are plain in section 6, but the introduction does not say that simple rivals win on these curves, and section 8 names only the learned curves, without the figures and without the smooth curve at 10 points.
- Published scores: first-order MAML on Omniglot (89.4) was produced by Nichol and others with Finn's code, not taken from Finn's paper. On miniImageNet with 1 example Reptile's lead of 1.27 is smaller than MAML's stated ±1.84; say so beside "a little ahead".
- Section 7: the tanh networks were trained with 100,000 calls and outer step 0.003, and the runs on the formula used outer step 0.003, not section 6's 0.01. "Worse than the zero line" is measured before any step on a new task. Say all three.
- Not on the page: errors are capped at 25 for each task; the learned curves saw 20 points of each past task (design point 10); what an interval "over runs" and one "over tasks" covers; that step sizes on new tasks were chosen on validation tasks for the tables too (said only under the curve drawing).
- The line "three lines: rests at ..." in the output of `series.py` is explained nowhere.
- Resting-place drawing: the label "20 tries" touches its line at 1280 px / 16 px and 390 px / 32 px.
- Practice 6 (a) to (c) repeat the list of section 8 almost word for word; practice 4's two faults are both named in section 3 (the warning about the sign, the comment in `reptile.py`). No number asked for in a practice is given away.

### Checked with separate code
- Bicycle: every resting place and discomfort by simulation and by minimising. Identity on own networks (tanh and ReLU, five steps, step sizes 0.01, 0.3, 1.5): relative difference at most 5e-15. Shares of the agreement term by automatic slopes: 0.5, 1 and 2 α for two batches; 1.5, 2.5 and 3 α for practice 3.
- Scores: the seven trained arms, 5 and 10 points, 1 and 10 steps, scored again from the author's saved weights with an own NumPy network: equal to three decimals, and so are the intervals over runs and tasks. Reptile 5 minus MAML: −0.043 (9 of 10 runs), after one step +0.115 (0 of 10). Reptile 2 against MAML is not settled (0.010, −0.012 to 0.031).
- Trained again: seed 3 of Reptile with 5 steps and of MAML; all 12 scores equal the saved ones to four decimals. Calls: the 17 tests pass and count calls by a wrapper; 600,000 for every arm.
- Formula of section 7: own implementation, seeds 100 to 102, lost in 3 of 3 at 0.01 and 3 of 3 at 0.002; the real walk at 0.002 (seed 102) was not lost.
- MAML here 0.352 / 0.124 from 200,000 tasks, in the MAML lesson 0.344 / 0.111 from 375,000: explained on the page.
- Example curve: Reptile 0.141, joint training 1.274 after ten steps; medians of the 600 are 0.170 and 1.274. The drawing does not promise more than the table, and the page's statement about the choice is enough.
- Published table: read as a picture from page 9 of the PDF; all 12 printed scores and the stars are right.
- Design review: points 1 to 9 and 11 are on the page; point 10 lacks the number of points for each past task.
- Practices 1 to 6 solved; code of practice 4 run in four versions.
- Browser at 390, 768 and 1280 px with 16 and 32 px, fonts delayed by 5 s: no overflow, tables turn into cards when needed, no page errors. 82 lab states at two sizes against own formulas: none wrong; largest gap from a control 118 px of 844. All drawings looked at on 390 / 32 and 1280 / 16. Printed programs and outputs equal the files; `seat`, `reptile`, `series`, `count_cost` and `results.py show` rerun with the same output.
- Reading: one story to the caretaker's answer, which stands unmarked in section 8. Sections 5 and 7 can be skipped; section 6 answers the question left open at the end of section 4.

### Not checked
The 10 of 10 count over all ten seeds and the tanh table were not run again. Scores after 100 steps were checked only for the two retrained runs. The rivals were not programmed again; their values were compared with the saved results and the MAML lesson. Charles and Konečný and Zhang and others were not read. Drawings at 768 px were checked by script, not by eye. No screen reader, no real phone.

**Addition to round 1 (runs that ended after the report).** The real walk at 0.01 (seeds 100, 101) was not lost. Training on the formula with step size 0.002 and a ten times smaller outer step, 0.0003, was *not* lost after 1,500 outer steps in the one run made (seed 100: error before any step 2.96, zero line 4.14). Minor: section 7's failure holds for outer step 0.003 and should be stated with it; whether the smaller step only delays the failure was not tested.

## Corrections (author, 26 December 2026)

No disagreement with any point. No final run was repeated and no score changed.

**Blocking**
1. Section 6 no longer says "the same outer rule". It names the outer steps (0.003 for joint training and for the step on another task, 0.01 for Reptile), says that each came from the same search, and gives the validation errors at the common steps 0.003 (3.393, 2.971, 0.486) and 0.01 (3.934, 3.900, 0.456), checked in `settings.json`. The section is now called "A fair test of the second step"; "the same change" on one curve became "the difference".
2. Section 5: the agreement term moves the walk by (−0.3, −0.2), away from (4, −2). `check_claims.py` computes it.

**Minor**
- Introduction, a new closing table in section 8, the list "what speaks against it" and the caretaker's answer state the rivals, the last three with figures: learned curves ahead at both sizes, smooth curve at 10 points.
- Own runs with the inner step 0.005 (`smaller_step.py`; validation, three runs, after the result): both errors fall, the order stays. They agree with the reviewer's to three decimals. The page says that the errors are not the best the methods can reach.
- Published scores: first-order MAML on Omniglot made by Nichol and others with Finn's code (caption of table 2, looked up again); 1.27 against ±1.84.
- Section 7: training of the tanh networks (100,000 calls, outer 0.003, inner 0.01); formula and walk both with outer 0.003; judged before any step on a new task.
- Section 6: cap of 25 for each task and how often it was met; step sizes on new curves chosen on validation tasks; 20 points for each past task; what an interval over runs and one over tasks covers; Reptile (2) against MAML not settled (0.010, −0.012 to 0.031).
- The line "three lines" in the output of `series.py` is explained below it.
- Resting-place drawing: more room between "20 tries" and its line.
- Practice 4 has two other faults (all slopes taken at the start; the gradient never emptied) and new tests. Practice 6 (a) to (c) are new cases that need the table of work and the freshness condition.

**Checks after the corrections.** `check_claims.py` (writes nothing): 57 statements agree. Practice 4: faulty code fails both tests, repaired passes both, each fault alone fails only its own. Tests of the programs, rendered programs and outputs, links and section ids repeated. Layout at 390, 768 and 1280 px, root 16 and 32 px: 7 drawings, 80 lab states, no page errors, only code blocks scroll. Hashes refreshed.

## Closure recheck (round 2, 26 December 2026, same reviewer)

**Verdict: ACCEPT.** Copy built from 01:15:56; the newest source is `reptile.jsx`, 00:51:46. All 30 hashes agree.

- **Blocker 1 closed.** Section 6 names the outer steps and gives the errors at the common steps 0.003 (3.393, 2.971, 0.486) and 0.01 (3.934, 3.900, 0.456), as in `settings.json`. No other place promises one change at a time. No dead anchor; section ids agree.
- **Blocker 2 closed.** The term moves the walk by (−0.3, −0.2), away from (4, −2).
- **Minors closed.** Closing table, list and final answer agree with the saved results and show the rivals' wins. The runs at 0.005 agree with the reviewer's to three decimals and are marked as made afterwards. Published scores: maker of the Omniglot number, 1.27 against ±1.84, 2.88 with five examples. Settings of section 7, cap of 25 (at most 2 of 6,000 for trained starts), 20 points for each past task, both kinds of interval in plain words, the "three lines" row.
- **Drawing.** Gap from "20 tries" to its line: 17 px at 390 px (root 16 and 32) and at 1280 / 16, 35 px at 768 / 32.
- **Practice 4.** Faulty code fails both tests, the repaired code passes both, each fault alone fails only its own; the repaired function equals an own Reptile step over three calls, the first call of the faulty one equals joint training. **Practice 6** solved: 6 computations, 11 against 5 calls, 2.2 times; two fresh batches of three. No answer stands in the text, outputs or lab settings.
- **Regressions.** Fonts delayed by 5 s at six sizes: no overflow, no page errors. 82 lab states at two sizes: none wrong. Programs and outputs on the page equal the files; 57 statements and 17 tests pass.

Minor, not blocking: the count of 11 calls in practice 6 (a) is also printed in sections 3 and 6; the memory, the ratio and the choice are not.

Not checked: the author's first-order runs at 0.005 were not repeated (the page does not quote them).
