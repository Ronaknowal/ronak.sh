## Design review (24 December 2026)

**Verdict: changes REQUIRED (seven). The rule, the dock and the evaluation half are correct. Point 1 needs one short new experiment; show me its result, not the whole design again. Building sections 1 to 6 may start now.**

Read: the whole design, the pilot code, the blueprint (fully covered), and, through a page reader, the Farama post on reset modes, Gymnasium's Env page and most of Agarwal and others. Recomputed with my own code and agreeing: plank 4's values under both targets at limits 6, 11, 12 and 50, c = 0.112, the four per-task means and chances from your saved runs, the pooled 0.470 and 0.422, and practice 5's means, IQMs and 23/36. My repeat of the coverage study (1,000 studies per row) gave 80, 89, 92, 95, 94% for 3 to 50 runs, and 21% false alarms at 3 runs, in line with yours. Not rerun: the time-left table, the reset-rule faults, the tuning.

### Required
1. **Run the Pendulum cause. It turns the mixed result into the strongest argument of the lesson.** Pendulum never ends, so adding a constant to every reward changes no ranking of policies. Add it, and start both tables at constant/(1 - gamma). The correct learner then does exactly the same thing step for step. The wrong one does not. My pilot with your code (200 runs per arm, limit 50, step 0.3, seed 4242, score always on the original rewards, 95% interval of the difference in means):

   | Added to every reward | keeps | stops | keeps minus stops |
   |---|---|---|---|
   | 0 | -866 | -769 | -154 to -41 |
   | 5 | -866 | -1036 | 126 to 213 |
   | 17 (no reward negative) | -866 | -1146 | 238 to 324 |

   So the wrong target's lead comes from the sign of the rewards: a cut counted as 0 is a prize when rewards are negative and a penalty when they are positive. Two more pilot results belong beside it.
   - **Training length:** at 200,000 steps instead of 60,000 (100 runs per arm, original rewards) the wrong target's lead was gone: -342 (keeps) against -379 (stops), interval of the difference -22 to 95, not settled.
   - **The CartPole gain depends on the constant too.** With a constant c added, and a true ending also credited with c/(1 - gamma) so that the task keeps its ranking, keeps stays at 148. Stops gives 96 at c = 0, 157 at c = -1 (difference -24 to 6) and 141 at c = -2 (-6 to 22). So the large CartPole gap must not be presented as the size of the bug in general.

   Repeat the Pendulum and CartPole tables on fresh seeds, with final settings and constants fixed first. Disclose these pilots, and give them one figure or table in section 10. On a task that ends, a constant without the credit at the ending changes the task itself.
2. **Say why the correct target can lose, before the results appear.** Three facts: the runs stop early; a coarse table merges different states, so even the correct target is not promised the best policy; and a cut worth 0 acts as a bonus or a penalty. The reason to use the correct target is then: it aims at the task's own values (dock, exact), and its behaviour does not depend on an arbitrary constant (point 1). A score cannot show either.
3. **CartPole: show the usual limit beside the chosen one.** The limit of 50 was picked because a gap appeared there. Disclosure alone is not enough for the main positive case. Run limits 50 and 500 in the final fresh runs and show both.
4. **The test question in section 2 names only the clock.** Not every cut comes from a clock. Use: "if nobody had stopped the run, would anything more happen that counts?" The clock is then one case. Keep the endings of practice 1 out of the body when you illustrate this.
5. **Write the n-step rule in full,** since rows 10, 12, 13, 19 copy it. With k rewards collected before the first flag or n, whichever comes first: target = the k discounted rewards + gamma^k (1 - terminated) V(last observation), where terminated belongs to the k-th step. State the two masks side by side: `terminated` decides whether the value is kept; `terminated or truncated` decides where a sum or trace is cut. A replay buffer must store `terminated`, not the combination. Use another n than practice 4 in the example.
6. **When the interquartile mean is the wrong summary.** It drops up to a quarter of failed runs. Say in the main text, not only as a caution, that the mean belongs to questions about average cost or regret, and that a count of failures always stands beside the IQM.
7. **Lab C's null case is wrong at small N.** The same learner twice gives about 21% at 3 runs, by your own table. Say "about 5% from 10 runs on; far more at 3".

### Decisions on the open points
- **Mixed main result: yes, with points 1 and 2.** Without them a reader could fairly conclude that the mask is a matter of taste.
- **Complete without the Gymnasium API lesson: yes, with two additions to section 1:** what the object `env` is and that it states which observations and actions are legal; and, where TimeLimit first appears, two sentences on what a wrapper is. Drop that lesson from the prerequisites and list it as helpful. The coordinator makes the catalogue edit.
- **h, v_h: allowed in row 7.** c(s, a), N, M, X_{m,i} approved. For evaluation episodes write `episodes` or say K each time, as you plan.
- **Length: keep both halves and all eleven sections.** The dock test joins them. If it must shrink, cut the deeper part of section 6 first, as you say, but keep the seed + i warning.
- Row 3 shows the mask for prediction, you for choices. Row 8 leaves batches, seeds and time left to you.
- Your module sentence is adopted, with changes, in rl-terms.md.

### Optional
- Confirm the year of the release dates, and that next-step reset was already the default in 1.0. The Farama post I read states it for 1.1 only.
- "The bug costs a third of the score on CartPole": name the limit in the same sentence.

## Reward-constant result (24 December 2026)

**Verdict: result accepted, point 1 is closed. The figure and claim are approved with the changes below. Final runs and sections 7 to 11 may go ahead.**

Read: sections 13 and 14, the result, `constant.py`, `canalyse.py`, `ctest.py`. The run follows the plan. I ran the author's analysis again on the 22 saved score files: every number in the table is reproduced, and "keeps" is identical in 200 of 200 runs at each constant.

My two pilot findings are withdrawn: a settled lead at 60,000 steps, and "the lead is gone after longer training". They must not appear on the page as findings.

### Required
1. **Show the change of the wrong learner itself.** It is the direct evidence, and the runs share seeds, so it can be paired. From the saved scores, means with 95% intervals over run pairs: Pendulum 0 to 5, -228 [-276, -181]; 5 to 17, -140 [-171, -110]; CartPole 0 to -1, +61 [47, 75]; -1 to -2, 3 [-11, 18]. So on CartPole the change is between 0 and -1 only: write "can change", not "changes with every constant".
2. **Claim, wording.** "The correct learner does not react to an arbitrary constant. The wrong one does. Depending on that constant it came out level with the correct one, slightly above it or far below it." "Better or worse" alone suggests a clear win that was seen only once and is small. Add that on CartPole the credit at the ending keeps the ranking of policies.
3. **The 200,000-step result goes on the page**, in the text beside the figure and not only in a note: "With 200,000 steps and no constant, the wrong target scored slightly higher: -522 against -569, difference 47 [3, 91]. Step sizes were tuned at 60,000 steps." Then: a wrong target can lead, so a score cannot prove the target right; the dock's exact values can. No claim on training length.
4. **Mechanism.** The constant also sets the starting value of both tables, c/(1 - gamma). For the wrong learner that start is too high once cuts are worth 0. So bonus at the cut, start value and exploration act together. Say "fits the bonus and penalty explanation; the parts were not separated", not "supports" alone.
5. **Step size at the top of the grid: say so, do not extend.** At 17 the tuning scores are flat (-1,134, -1,135, -1,176, -1,121 for 0.3 to 0.9), so the edge does not matter. At 5 I tried step 1.0, the largest sensible one, on 30 fresh runs: -1,031, no better than -936 at 0.9. One sentence on the page. Correct the author's reason: a step of 1.0 does not overshoot; only steps above 1 do.

### For the final four-task runs
6. **One number for one comparison.** CartPole at limit 50 and Pendulum at constant 0 have now been run, with fresh seeds and a finer grid. Use those scores as the final ones; a second run would put two sets of numbers on the page. New runs: CartPole at limit 500, Mountain Car, courier grid, all with the same six step sizes. This replaces the grid and the edge rule in section 7; disclose the change, made before those runs.
7. The pilot sentences in 3B ("does nothing visible", "a third of the score", the pooled 0.470 against 0.422, the coverage table) are replaced by the final numbers. On CartPole the loss is now 149 against 87, at limit 50 and constant 0: name both.

### Optional
- Put the seven comparisons in one sentence: only the 200,000-step interval is close enough to 0 for that to matter.
