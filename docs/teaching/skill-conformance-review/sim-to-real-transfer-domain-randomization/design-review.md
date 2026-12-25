# Design review: row 32, Sim-to-Real Transfer & Domain Randomization

## Design review (25 December 2026, second reviewer)

**Verdict: APPROVED with 17 required changes.** The spine is right: a gap matters as far as the policy leans on it; measure, vary, let it find out, verify. The exact numbers hold. Three things must change before building: the delay formula on the page seems to contradict the opening, the memory comparison cannot name its cause without the arm that was marked optional, and the 90% verdict would be decided by the length of training. No second design round is needed.

### What I recomputed with my own code
Scripts: `<scratchpad>/design2/s2r/` (own scalar simulation, closed-loop matrix, own filter, own intervals).

| Claim | Mine |
|---|---|
| Largest stable share 2, 1, 0.618, 0.445, 0.347 | same, **for a machine without lag** |
| The same with the simulator's lag time 0.05 s | 2.911, **0.880, 0.550, 0.403**, 0.320. With 0.2 s: 2.181, 0.746, 0.467, 0.345, 0.276 |
| Table 3.1: all rows without noise or sticking, three rules | same |
| Fast rule, one step late: 100% to 0 | same, 100 starts. **Without lag it stays at 100%** |
| Twins: load 0, 4, 8 kg | 100/100, 100/100, 6/100% |
| Table 3.5: 1.00, 1.13, 1.47, 2.00, 3.06 and all averages and worst cases; best for each 2.29, 4.54 | same |
| One push: g for average and worst, worst share left | same |
| Filter 100% inside | 100% (150 fresh machines), mean distance 2.38 |
| Best constant rule 77% | **72%** on 1,000 fresh machines (shares 0.2 and 0.25 equal) |
| Filter at strength 2.5 to 4; at delay 5 | 95 to 98%; 61 to 69% |
| Exact intervals 5/5, 10/10, 9/10, 6/10, 0/10, 38/40; 29, 59, 299; p = 0.30 | same |
| Stopping 20, 5, 12.5 cm; practices 1 to 4 and 8 | same |

Read, not rerun: identification of delay against lag, noise and sticking rows of 3.1, own-machine and fitted pilots, the spread 0.035/u.

**New runs with the author's learner** (pilot settings, pilot machines, tuning seeds; 2 or 3 runs, so signs only):

| Policy | Works on inside machines |
|---|---|
| last look, no memory (author, 100 updates) | 66, 68, 68% |
| **last look and its own five pushes** (120) | **76, 84, 80%** |
| six looks and five pushes (author, 120) | 81, 84, 87% |
| six looks and five pushes, **300 updates** | **90, 89%** (0.895, 0.890) |
| one setting only, with history (80) | 44, 48, 44%. On the drawing's machine one step late: 100, 77, 58% good trays; two steps: 0, 100, 0% |

### Decisions

1. **Symbols.** g_m for strength: yes, in formulas; the word *strength* in text. *Share* alone: no. The page already speaks of the share of good trays and the share of machines. Use ***step share***, code `step_share`, the words the author already uses for the filter. See Round 20 below.
2. **Budget: up to 38 processor minutes, approved, split by question** (change 6). The arm with past pushes and only the last look is **not optional**.
3. **The filter beats the policies: say it plainly**, with its reasons and with where it loses. Fixed sentence for summary and closing: "In our world a hand-made filter did better than every policy we trained on a range, with the training we could afford. It was given the right equations and the size of the noise. A real machine offers neither, and when we changed the equation the filter failed too (numbers)." Never "filters beat learning", never "learning is not needed".
4. **Critic with the true settings: acceptable.** It is used in training only and in every arm. Disclose it in the arms table, in one sentence before the results, and in the code comment: "While training, the part that judges (the critic) is told the machine's settings. The part that acts never is. On the machine only the acting part runs." Add that all arms had this help, so the runs do not say what it is worth.
5. **Thresholds after pilots.** Tolerance 1 cm and 18 of 20 may stand with a frozen plan and the planned disclosure. The 90% rule as a yes or no may not: change 5.
6. **Section 10 joins 9.** It leans on an interval that is only explained in 11. Teach the exact interval in section 8, where "6 of 6" and "20 of 20" first need it. So: ten sections, four labs, eleven drawings. Accepted at that length; nothing more may be added.
7. **Terminated with the time left shown: right.** Row 7's own table has the quiz whose bell belongs to the task. The policy, the critic and every hand rule compared with them must be allowed to see the time left; say that the constant rule ignores it.
8. **Interval over runs and machines: right method.** I simulated its coverage (400 repetitions, 10 runs, 200 or 20 shared machines): both together 93 to 96%; runs alone 68 to 91%; machines alone 35 to 91%. Two cases need another method: change 7.
9. **Fitted arm.** Rescoring under a load or with sticking is honest but only half the repair: change 8.
10. **Opening with the hand rule: yes, and fixed now**, whatever arm A does. My three one-setting policies partly survive one step of delay, so "trained" would be false. Change 1.
11. **Sources:** changes 12 to 15.

### Required changes

1. **Opening.** (a) Say "a simple rule we wrote by hand", not "our policy", and drop the plan to swap in arm A. Report arm A's own result in section 8, including that it did not break in the same way. (b) "No tray was in place when the icing came" is not what was measured: a swinging tray can be under the nozzle at 4.0 s by chance. Write "no tray stood still under the nozzle in the last second". (c) The 200 starts are without sensor noise: say so or rerun with 0.1 cm.
2. **The formula seems to refute the opening.** The page would teach that one step of delay allows a share up to 1, and the fast rule has 0.8. The reader will ask why it failed. Three facts, all to be printed: with lag 0.05 s the limit is 0.880; at 0.8 the swing then shrinks by only 3% a step (radius 0.970; 0.894 without lag); so the tray does settle, after 5.7 s from 20 cm, but the icing comes at 4 s. Without lag the same rule has 100% good trays at one step of delay. Two consequences: "stable" and "in place in time" are kept apart in words, and the sentence "K must stay below 0.178" gets the lag (0.138 at lag 0.2 s).
3. **The trace in 3.2.** At d = 0 the push under way is **0.8 of a full push** (it was chosen at 4 cm), not a full one. Say also that this trace has no lag, unlike the opening's machine.
4. **What does memory do? The extra arm G is needed.** In my three runs most of the gain over the last look came from remembering its own pushes. Name the arms by what they see, and replace the primary comparison by two: *G minus E* (own pushes) and *C minus G* (past looks as well). Wording (a) becomes: "Remembering its own pushes helped" and "Seeing past looks too helped", each only if its interval lies above 0. "It worked out the machine" needs the memory test as well. Section 7's promise and drawing 10 must allow the answer "it mostly kept count of its pushes". Hold G's network width and tuning equal to C's.
5. **The 90% rule.** At 120 updates the history policy gave 81 to 87%, at 300 updates 89 and 90%. A yes or no at 90% would measure our patience. So: (a) the result is the share with its interval; 90% is a line in the drawing; (b) an arm "reaches our mark" only if the lower end is above 90%, "misses it" only if the upper end is below, otherwise "not settled"; add "k of 10 runs"; (c) run C also with 300 updates, ten seeds, as a named check; (d) wording (d) becomes "with 120 updates ... ; with 300 updates ...". The question stays fair, because the filter shows that the mark can be reached.
6. **Plan by question.** Ask first whether a run could come out differently.

   | Question | Runs |
   |---|---|
   | Range and memory: A, B, C, E, G | 50 finals |
   | Is training length the limit? C at 300 updates | 10 (about 25 units of 120) |
   | Measuring: D on 20 machines, F on the first 6 of them | 26 |
   | Tuning: 3 step sizes x 3 seeds for B, C, E, G and **one** shared choice for the learners of a single machine (A, D, F) | 45 |

   About 34 minutes and 3 for tests. F is cut because D equals F by construction (six pairs within 0.02 cm). If time runs over, drop B first, then D to 12 machines; never C, E or G. **Tuning score:** each arm picks its step size on fresh machines from *its own* training range (ties: mean distance, then the smaller step). An engineer has no hidden machines to tune on. The step share of the constant rule is chosen on the tuning machines and scored on the final ones (77% is too kind: it was picked on the machines it was scored on).
7. **Interval, details.** Resample the runs of each arm on their own, the machines once for both arms. Use the same trays for all arms. Print beside it, as planned, the two one-sided versions; the page may say why they are too narrow. **If all runs succeed on all machines the bootstrap has width 0:** use the exact interval on machines (20 of 20: 83 to 100%; 6 of 6: 54 to 100%). For D against C pair by machine. Say that 10 runs make it slightly too narrow and that it does not cover the choice of world and settings.
8. **The fitted arm.** Keep D, say before the results that it must do well because the simulator has the right equation, and give it two real tests, fixed now: (a) after a change at work (load); (b) **fitted to a recording from a machine that sticks**, with the wrong equation, then run on that machine. Only (b) shows what measuring costs when an effect is missing. Use a load that keeps some machines inside C's lag range (lag times 2 as well as 4), otherwise both arms are simply outside. F after the same change is printed for its 6 machines. Sentences for D above, below and not settled, now.
9. **The alarm does not work as planned.** Against "what noise can explain" it goes off on **87% of the machines inside the range**, because the grid is coarse (15 strengths, 5 lag times). Set its limit on the tuning machines, at 1% false alarms. Then, in my runs, it catches strength 2.5 to 4 in 81%, delay 5 in 89%, lag times 4 in 47%, but sticking of 2, 5 and 10% of full force in only **7, 14 and 24%** of trials, although at 10% the filter works on just 58 to 66% of machines. This belongs on the page: an alarm mostly misses a small missing effect. Lab L4 must use the same limit.
10. **Overlap.** *Control Theory for Robotics (PID, MPC, Adaptive Control)* (planned; Frontier Research and Robotics readers) owns adaptive control: name the filter once as a simple case of it and link. *Robot Integration, Safety Cases & Hardware-in-the-Loop Validation* (planned) owns formal test plans: section 11 links and does not promise a safety case. *Row 31* has a design now: it owns limits in learning and zero accidents in n shifts; its practice asks for 299, so do not print 299 as our main example; use 29. *Row 22:* fine. *Row 8:* practice 5 has the form of its "Read three logs"; ask instead for each log "measure it, vary it, or model it?". *Synthetic data:* the one paragraph on images is right; Tobin's 1.5 cm stays there.
11. **Three doors.** Titles from the Robotics module that a robot reader has met (localisation filters, PID) and an RL reader has not, and the reverse, get their one sentence at first use in the *body*, not in a box: filter (7), PPO and critic (8), proportional rule (1). Do not write "the belief lesson" without its title and link. The route note names section 8 as the only one that needs PPO.
12. **OpenAI's cube: the planned comparison is unfair.** ADR (XXL) trained for months, manual randomising for 14 days. At equal computing Table 6 gives ADR 3.8 ± 1.0 against 1.8 ± 0.4 successes, and **both 0 of 10** at half a scramble. The fair pair with a clear gap is in Table 3, the block, about 13.8 days each: ADR 13.3 ± 3.6, manual 2.7 ± 1.1, ten trials each. Use that. The 60 and 20% stand alone, with "months of training" beside them.
13. **Peng.** Strike "delay and noise mattered most there too". Noise hardly mattered in our table, and what they held fixed is the time between actions, which they call a simple model of latency. The ± is not defined in the parts read; it fits a binomial standard error. 0.70 ± 0.10 against 0.67 ± 0.14 is no difference.
14. **Tan, OpenAI 2018.** Tan's failed group had *random pushes* on a poor simulator, not varied settings; "lower average, less spread" was measured in simulation. OpenAI's memory rows (medians 13 and 3.5) were collected at different times on a robot whose state changed: say so, it is the lesson's own warning.
15. **Read through a page reader.** I asked two such readers again; the numbers for RMA agree with the design's (62.4, 56.5, 73.5, 76.2; 3 policies, 1,000 episodes; 0.5 s; 10 and 100 a second; 8 numbers). Still open the table itself before the page is written.
    - *RMA:* indoors 5 trials per method, **2 where a method failed drastically**. Outdoor rates are given without counts: leave them out.
    - *SPI-Active:* the four numbers are the robot dog's; the humanoid has none for the active version. "Doubling the ranges" is wrong as a fact: the text says "almost double", and the printed ranges for inertia and motor do not fit that. Write "wider ranges": 1.75, 1.40, 1.06, 0.85, so better in one of four. The inertia trouble is offered by the authors as a *possible* cause. ± and trials are not explained.
    - *Leave out unless read:* Isaac Lab and MuJoCo Playground statements, Fickinger, OpenAI's appendices, anything from Lee's supplement found by search. Josifovski: leave out; it adds a condition that needs a paragraph.
    - Trials on hardware confirmed in the texts: Tobin 38 of 40; Peng 28, 20, 12, 10 and 17, 12, 22, 27; Tan 3 controllers x 3 runs, best of 100 by simulated return; OpenAI 10 each; Lee 10 per step height; Smith 10 before and after (± is a standard deviation); Johannink 3 seeds.
16. **Practice.** Exercise 2 is section 4's twins with other numbers. Turn it round: give two recordings and two later loads, and ask which claims about the machine the recording supports. Exercise 1: say "no lag time", else 0.75 is judged by the wrong limit.
17. **A textbook source for the delay limit** is still missing. If none is found, print it as our own result, checked by the roots, and claim nothing about who found it.

### Order
Good for all three doors after section 10 is merged. Section 3 must bring "stable" and "in time" before section 4 fits anything. In section 6 say that this world has no lag, so its numbers are not those of section 2.

### Optional
- Drawing 10 could lose one of its three plans on phones.
- One sentence in section 11: the exact interval treats trials as alike and independent, and a robot that warms up breaks that.

## For rl-terms.md (Round 20)
### Round 20 (row 32, 25 December 2026)
| Symbol or word | Meaning and limits |
|---|---|
| d; `distance` | row 32: distance to the nozzle in cm. With an index it stays a share of visits (d_pi, d_old, d_h) |
| *strength*; g_m | motor strength relative to the drawing's machine. Bare g stays a slope or a goal |
| *step share*; `step_share` | share of the distance one step removes on the drawing's machine. Not K (number of actions), not "share" alone. In the derivation it may be shortened to k_st |
| n | row 32: delay in steps; say so once (n steps collected in a target: row 3) |
| t_lag; *lag time* | time to get up to speed. *Delay* = nothing happens yet. Papers: latency for delay. Not tau |
| k_mot, c_fric | force of a full push; resistance of the grease |
| *the drawing's machine* / *hidden machine* | the setting the engineer believes / a second simulator whose settings the learner is not told. Never "real" |
| *inside* / *outside* | of the training range |
| *lean on* | the policy's result changes when this setting changes |
| *sorting rule* | filter over a grid of machines (row 9's belief about a state that never changes) |
| *pushes under way* | sent and not yet felt |
| *good tray*; *works on*; *our mark* | within 1 cm in each of the last 10 steps; 18 of 20 trays good; 90% of inside machines. "Transfers" is not used as a verdict |
| *stable* / *in place in time* | swings die out / good tray |

| Matter (row 32) | Decision |
|---|---|
| Interval over runs and machines | runs of each arm and the shared machines are drawn again together; exact interval if every case succeeds. Other rows with several fixed tasks keep row 7's table per task |
| "Memory" as a cause | own past acts and past observations are separate arms |
| First real trials, stopping distance, trials without a failure | Row 32. Limits in learning, shields: row 31 |
| Adaptive control; safety cases | planned robotics and frontier lessons; one sentence and a link |

World: icing slide with dough (row 32). For practice: roller blind, telescope mount, two motors, toy train, drawbridge.
