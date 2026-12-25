## Design review (24 December 2026)

Reviewer: the independent design reviewer of the module. Read: the whole design, the pilot programs and logs in `ddpg-td3/pilots/`, the TD3 paper's ablation and appendix passages in the saved text. Opened by me: Spinning Up, TD3 page, through a page reader.

**Verdict: APPROVED once the required changes are made.** Order, scope, exact parts and the honest reading of the pilots are strong. The final plan needs work before the fresh seeds are used.

### Checked by my own program or by running the author's again
World A's table (J, squared temperatures, slope by theorem and by finite difference); the trace at k = 0.2; speeds 4.47 and 13.2; tanh slopes; way back 13, 84, 531, 3,764 against 5 to 8; the formulas for the smaller of two (0.56, 0.25, 0.13), for 3, 5 and 10 critics the standard values; spike 0.49; 0.8 against 0.44; practice 1. World B with networks, 600 new data sets: shared answers 0.38, 0.29, smaller 0.27, correlation 0.94; own answers 0.39, 0.04, smaller -0.05. All 24 numbers of the TD3 ablation agree with the paper's text.
A short run of mine (four rooms, DDPG with blur, 4 fresh seeds, only 3,000 steps): added error against an **even random action** is positive in 3 of 4 runs at the end, and one run at -0.05. So the new measure works, but "positive in all 36 runs" belongs to the old one.
Not recomputed: the bump-curve table of 3.7, the score comparison (3.3), whose states (3.4), the delay numbers (3.8b), singular values, the grid reference, the network pilots.

### Required

1. **Disclose how the four rooms came about, on the page, in the first lines of section 10.** Suggested: "We first looked for this fault in Pendulum and did not find it, not even with noisy rewards. We then built this greenhouse so that one action matters and readings are noisy. It shows that the fault can happen and how the repairs act on it. It does not show how common the fault is." Give the size of the blur (spread 2) beside the size of a typical reward. Pendulum stays in the page as a full result, not as a footnote.
2. **Step sizes.** One untuned step of 1e-3 for every arm breaks the module's reporting rule, and it touches the main result: the pilot's best arm is the one with the smaller actor step, a sign that 1e-3 may be too long for DDPG. Tune **DDPG and TD3** in the blurred rooms over {3e-4, 1e-3, 3e-3} (actor and critic together) on 6 tuning seeds; the runs at 1e-3 exist. Take the interquartile mean of the final measure; if an edge wins, extend once. Only then may "TD3 against DDPG" be stated, each at its own step. The one-change arms use DDPG's chosen step and are called "one change at fixed settings".
3. **Separate the delay.** "+ delay" also slows both target copies, so against "half the actor's step" two things differ. The code already has the switch (`tdelay=1`). Add the arm **actor every 2nd update, copies every update**. Then: that arm against half the actor's step asks whether waiting is more than being slower; + delay against that arm asks what the slower copies do. Replace the old main comparison by these two.
4. **Reconcile section 7 with section 10.** World B: with shared answers the second critic removes little (0.37 to 0.26). Four rooms, also shared data: it takes 1.76 off the level (1.35 to -0.41). A reader will see a contradiction. The bridge is on the page already: a small difference per target grows by up to gamma/(1 - gamma) = 9. Say it in one sentence, and that the *added* error did not shrink.
5. **General wording on two critics.** Use the exact form: "Taking the smaller lowers the first critic's promise by exactly as much as it lies above the second, and by nothing where they agree." Then: "It cannot tell a mistake from a fair value: it removes disagreement, not error." "They remove only what they disagree about" may stay as the short form after that. The numbers 0.26 and -0.08 carry their setting (30 answers, noise 1, 30 random units, one decision), and the correlation 0.94 is measured at **one fixed action**, not where the actor stops: say so.
6. **Causes named without a test.** Three sentences in 3.11 state causes that no run separated: Pendulum's critic is high because it starts at 0 and because slow copies carry news slowly; Pendulum is a null because one step hardly matters; "the fault follows the noise" in the rooms. Pendulum and the rooms differ in noise, number of action numbers, gamma, episode length and size of the network's inputs. Write "fits" or "likely, not tested". Two facts are safe: noisy Pendulum showed no added error either, so noise alone is not enough; in the rooms, removing only the blur lowered it from 0.20 to 0.05.
7. **"By this budget."** The blurred rooms are still improving at the last check (DDPG -6.4 to -5.9, smaller of two -6.7 to -5.2). Say so beside the result, and show the curve.
8. **The changed measure.** Added error now uses an even random action. Do not quote "36 of 36" on the page. Report the count of runs above 0 from the fresh runs.
9. **Reading the paper's ablation.** "Alone, the parts mostly do little" needs its exception in the same sentence: the smaller of two alone adds about 1,600 on Walker2d and 3,250 on Ant. "Together they do more" is not true on HalfCheetah, where TD3 without the smaller of two scores higher.
10. **Practice 3, log 1 is the Pendulum result of section 10** (296 and 295). Replace it by a case that must be worked out: error -12 at mu(s) and -40 at random actions. The critic is too low, and the actor still adds 28.
11. **Practice 6, second claim is section 8.** Replace it: "We went from two critics to four and the return rose, so overestimation was the problem."
12. **Symbols:** `cost_factor` instead of P; the rest as in rl-terms.md, Round 8.

### Optional
- "Near the reference" at -3 may be reached by almost no blurred run. Keep it as fixed, but lead with the scores.
- Lab D may go first if length hurts; the hand trace already carries the point.
- Section 6: say that the theorem's error e/(1 - gamma) assumes the same error at every step.

### Answers to the open points
1. General form: yes, as in point 5.
2. Delay looks like a slower actor: a fair reading of world A, kept to world A. Point 3 tests it.
3. One naming sentence for the linear-quadratic problem is enough.
4. Four labs and twelve sections: accepted. Never cut 6 or 7.
5. `cost_factor`.
6. **Computing: up to 40 minutes** through small.sh. Estimate: seven arms in the blurred rooms 20, null rooms 6, Pendulum with DDPG only 4, tuning 7. **TD3 on Pendulum is dropped**: Pendulum answers one question here, whether the actor's choice adds error.
7. **TD3 may not beat DDPG: right to report, and right not to search for a world where it wins.** After point 2. Put our result and the paper's table side by side, with what differs: size of task, 6,000 steps against a million, networks, tuning. Neither cancels the other. If the interval holds 0, write "not settled".

**Greenhouse in two lessons:** row 16 keeps it. Row 9 renames its practice to a **mushroom cellar valve**; only words change.

### For SAC (row 17)
It uses the same `rooms.py` and row 7's `pendulum.py`, the same two error measures, and the same step-size grid and tuning rule. It may quote this lesson's saved DDPG and TD3 runs in the blurred rooms if its own runs use the same budget, networks and evaluation starts; it runs TD3 on Pendulum itself if it needs that. It takes the smaller of two in the actor's loss as well, so its added error is a real question, not a repeat.

## Decision on the blur (24 December 2026)

Read: "Final run plan" and "Tuning result"; I read the six saved tuning files and the counts agree. The rule was followed as written, no fresh seed was used.

**Decision: neither A, B nor C alone. Show the blur as a scale: 0, 1 and 2.** DDPG and TD3 run in all three, and all three are on the page. Then no world is picked because it gave a nice picture, and the reader sees two things move together or not: how much the actor's choice adds to the critic's error, and what is left of control. C is refused: more steps also mean more data, so it changes the fault itself, and it doubles the time.

### Steps
1. **Tune blur 1** exactly like blur 2: DDPG and TD3, steps {3e-4, 1e-3, 3e-3}, seeds 100 to 105, one extension at an edge. Not 1e-3 alone: the best step may move when the blur is halved.
2. **Test, fixed now**, at each method's best step: (a) both have at least 5 of 6 runs that beat doing nothing (-5.43 or better); (b) DDPG's added error is above 0 in at least 5 of 6 runs.
3. **Both hold:** the five one-change arms (smaller of two; two delay arms; half the actor's step; smoothing) run at **blur 1**, with DDPG's step for blur 1.
   **Either fails:** they run at **blur 2** as planned, and questions 3 and 4 get no verdict. No other blur is tried, whatever comes out.
4. **Fresh runs**, 10 per arm, seeds 1000 to 1009: DDPG and TD3 at blur 0, 1 and 2 (six arms), the five one-change arms, Pendulum with DDPG: twelve arms. Blur 0 uses the blur 2 step (1e-3), untuned, and says so.
5. Question 5 (runs with added error above 0) is answered for the three blurs and Pendulum. New question 6: DDPG's added error, blur 2 minus blur 0, with its interval. Six questions instead of five. Question 2 is answered at blur 1 when step 3 holds, otherwise at blur 2.
6. Time: about 7 minutes of tuning and 20 to 25 of fresh runs. Within the 40. If it runs short: drop smoothing first. Never runs, never a blur level.

### What the page may say about TD3 against DDPG in return
| Result on fresh runs | Sentence |
|---|---|
| Blur 1, both control (8 of 10), interval leaves out 0 | "In this small world, at this blur and budget, X ended higher." Never "is better" |
| Blur 1, both control, interval holds 0 | "Not settled here." Not "equally good" |
| Blur 1, only one controls | Give both counts first, then the interval. "X learned to control these rooms in n of 10 runs, Y in m." A verdict only if the interval leaves out 0 |
| Blur 1, neither controls, or the test in step 2 failed | Numbers without a verdict |
| Blur 2, in every case | Numbers without a verdict, even if the interval leaves out 0. "Mostly no better than leaving the heating alone" if the fresh counts say so |
| Blur 0 | Shown as the null, no verdict: the step was not tuned there |

In every case the paper's table stands beside it, with the difference in size, steps and tuning. The page draws no line from "critic less wrong" to "controls better" unless both show in the same world.

### Disclosure, in the first lines of section 10
"We first looked for this fault in Pendulum and did not find it. We then built these rooms so that it can appear. At blur 2 the critic showed it in every tuning run, but learning rarely beat leaving the heating alone. So we added a weaker blur, and we show all three. These rooms were made to show the fault. They are not a sample of real tasks." If blur 1 fails the test, add: "The weaker blur did not solve this."

### SAC (row 17)
Same `rooms.py`, same three blur levels available. **Return** may be compared only at the blur where the test in step 2 held, with SAC tuned there on the same seeds and grid. **Level and added error** may be compared at any blur, against this lesson's saved runs. If blur 1 fails, SAC makes no claim about return in the rooms and uses Pendulum for that. SAC may not choose a fourth blur.
