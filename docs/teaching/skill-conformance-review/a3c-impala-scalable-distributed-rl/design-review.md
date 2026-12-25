# Design review: row 19, A3C, IMPALA and scalable distributed RL

## Design review (24 December 2026)

**Verdict: APPROVED for stage 2 with the 10 required changes below.** The order is right and the exact core is correct. The CartPole test is implemented correctly, but it is too small to stand as the page's result, so it is rerun once under the plan in change 1.

### What I recomputed with my own code (`rlreview/r19.py`)
| Claim | Mine |
|---|---|
| beach, sell minus drive: old, new, clipped at 1 | +1.38, -2.04, -0.78; all three value rows agree |
| market from 1/4 to 3/4 | +0.63 clipped, -1.53 true (depot 1/5) |
| best plan | drive, sell, drive; 39.02, 44.46, 36.57 |
| nine rows of the fixed-point table | every fixed point, factor and sweep count agrees. c_max never moves the fixed point |
| hand trace; practice 4 | all four rows; 4.5 and 6, 5.5 and 10 |
| largest stable step | 2, 1, 0.618, 0.347, 0.185, 0.048 for lag 0, 1, 2, 4, 8, 32; best shrink d/(d+1) |
| practice 3; practice 5 (by hand) | agree |
| queue: lag at N = 32, 64, 128, 256 (my own event list) | 5.0, 9.0, 17.0, 33.0 at 19.98 steps per ms |

Read, not rerun: the learning pilots. I recomputed their summaries from the saved runs. The sampled "sd of a target" column was not recomputed. From IMPALA I read the definitions, Table 2, Appendix E.1 and the 10 hours against 7.5 days in the paper's text.

### Decisions
**1. CartPole: a correct test, not yet a fair verdict.**

*The code is right.* I checked `lagpole.py` line by line. The weighted TD error, the trace weight, the backward sum and the policy step with the next target match the paper. A terminated step has no next value. A cut keeps the value of the last observation of the old episode. The trace stops at both. The old weights are the right ones. The arm "policy step only" is the paper's "1-step importance sampling".

*Tuning.* Each arm was tuned at each lag, over five rates, on 6 seeds. That is thin: when I resample those 6 seeds, the chosen rate stays first in 60% of cases for "none" at lag 32 and 71% for V-trace. But the choice does not explain the result. On the tuning seeds V-trace is below "none" at each of the three smaller rates (246 against 281, 267 against 306, 233 against 316). At the two largest rates it is above (189 against 126, 70 against 37). That second part points the same way as the paper's "more robust".

*How settled.* My interval is -90 [-127, -27]. Six differences against V-trace were looked at. At the matching 99.2% level it is [-141, -3], so it only just holds. The design leaves out a second one: at lag 128, "policy step only" is **above** "none" by 47 [14, 73].

*Rerun: yes, once,* by change 1. What the page may say is fixed there.

**2. Invented milliseconds.** See change 2.

**3. Names.** Accepted: rho_max, c_max, G_t^{V-trace}, pi_clip, *policy lag*. Entered in rl-terms.md, Round 11. rho_t stays the bare ratio; the cut one is always written min(rho_max, rho_t), with no symbol of its own.

**4. Ape-X belongs to row 20: confirmed.** **Correction to the row table of rl-brief.md:** delete "Ape-X" from row 19 and add "Ape-X (many actors with one prioritised replay)" to row 20, before R2D2, which is built on it. Row 19 gives row 20 the words actor, learner, queue and policy lag. Row 19 may name Ape-X once, "(planned)".

**5. Sources still to read properly.** See change 9.

**Open points 5 and 6.** Contraction: show the measured factor only; no formula. Length: join sections 10 and 11 if the page is too long; nothing else goes.

### Required changes
1. **CartPole rerun, plan fixed before the first run.**
   - Lags 0, 32 and 128. Lag 8 is dropped; say so and keep its pilot numbers in the record.
   - Seven arms: none at lag 0; none, policy step only and V-trace at the other two.
   - Tuning: the same five rates, **20 new seeds** per setting, every arm at every lag, by mean score. Extend once if an edge wins.
   - Finals: **40 new seeds** per arm. No seed from the pilots.
   - One main question: V-trace minus none at lag 32, 95% interval. All other differences are secondary, at 99%, and all are printed, also those that favour "policy step only".
   - Also print score against step size for each arm from the tuning runs. The paper's claim is about robustness, and this is the nearest thing we can show.
   - About 980 runs, about 20 minutes by the author's own timing, through the queue. No second rerun, whatever comes out.
   
   Sentences allowed. *V-trace worse:* "In our small task, with this lag, V-trace learned less. We did not find out why." *Interval holds 0:* "Not settled in our small task." *V-trace better:* "V-trace learned more here. A smaller pilot had come out the other way, so do not lean on it." In every case the pilot is mentioned, and beside it: "IMPALA's test used five DMLab tasks, a billion frames, lags of 0, 1, 10, 100 and 500, and larger networks. There V-trace held up better. Our test is different and does not contradict it." Do not place our "policy step only" arm beside Figure E.1: that figure has no such arm. Table 2 has.
2. **Simulated timing.** Put one sentence before the first number: "No machine was timed. We chose these milliseconds so that the sums are easy; a program then plays out who waits for whom." Write "simulated" in each table title and on each axis.
   - *May rest on them:* what follows from any numbers of this shape. The slowest part sets the pace; speeding up another part changes nothing; waiting costs the slowest time; with the learner always busy, more actors add only lag; how to diagnose.
   - *May not:* any speed of A3C, IMPALA or a real machine; "asynchronous is x times faster"; where the crossing lies in practice; any seconds in pilot C as a fact.
   - "Extra actors add only lag" needs its condition: a full learner, with the same batch and the same network.
3. **Pilot C.**
   - "Well under 2" is too strong. The ratio of modelled times, 8 poles to 512, is 1.7 with an interval of [1.1, 3.4]. Say "8.6 times the speed, about 1.7 times sooner, between 1.1 and 3.4".
   - 64 poles beat 8 in modelled time (difference in seconds [-8.5, -0.4]). Say it: the middle size was the fastest here.
   - With misses counted as 204,800, write "at least". A check happens every 10,240 steps, so times are known only to that step.
   - Finals: 10 tuning seeds, 20 fresh final seeds. About 15 minutes. If the queue is long, keep the 12 runs and print the limits instead.
4. **Pilot A.**
   - V-trace at lag 64 (36.37) scores as high as no lag at all (36.28), and "policy step only" is **worse** than no correction at every lag. Both must be on the page.
   - The larger step is not the whole gain: at the same rate 1.6 and lag 64, V-trace has 36.20 against 35.42 on the tuning seeds. Print that pair.
   - Say that the vans drive by the even starting plan for the first *lag* updates (64 of 400), so a long lag also gives more even exploration at the start.
   - All arms succeed in every run. So "the correction pays" is not the section's message. Section 8's title stays a question.
5. **"rho_max sets the answer, c_max only the speed"** holds for exact averages in a table. Say at the same place, not later, that with a network both limits can change what is learned. Say why c_max may not exceed rho_max: with 1 and 2, one sweep can make the worst error 1.87 times larger here, although this example still settles.
6. **Stale gradient.** "The largest safe step halves" is exact for x*x/2 with a fixed lag of one. A3C's lags vary, it has many weights, and it uses RMSProp. Say that the case shows the mechanism, not A3C's limit. In the table of two kinds of old, add that an IMPALA learner's gradient is fresh but its data are old, so its limit is a different matter.
7. **Policy lag and the ratio.** Beta must be the chance stored when the action was taken. State it in section 6 as well as in practice 6, because the ratio is otherwise always 1 and nothing looks wrong.
8. **Table 2 in the results table.** Print the direction in both settings: without replay, policy step only was ahead on two of five tasks and V-trace on three. With replay, V-trace was ahead on four of five. The paper calls the lag without replay negligible. The numbers average the best 3 settings, so they are not a typical run.
9. **Sources to open before anything is printed.**
   - *Must be read on the page itself:* OpenAI's A2C post (the "no evidence" sentence; rows 12 and 19 both lean on it, and both had it through a reader); RLlib's algorithm list; the NeMo RL guide; the archive dates of SEED RL and TorchBeast; the Isaac Lab and MuJoCo Playground pages, if named.
   - *Read the relevant section, not only the first part:* Stooke and Abbeel, for several games per worker.
   - *Abstract only is enough for one attributed sentence:* DD-PPO, Sample Factory, Learning to Walk in Minutes. Retrace may be named as the forerunner, no more.
   - *Leave out unless read:* Cleanba, AReaL, and "Scaling laws for collapse". "Not listed by RLlib" may be said; "removed" or "no longer used" may not.
   - SEED's costs and OpenAI Five's 2.5 times are allowed from the text already read; I did not check them. Date both prices.
10. **Two small faults.** (a) The base tables use a queue of 16, the lag line a queue of 8: use one, or print it in each title. (b) The tests need a case where termination and a cut fall inside one piece for different poles, and one for a cut on the last step of a piece.

### Overlap and order
Rows 5, 8 and 12 are recalled, not retaught. Row 5's backward recursion is linked. "Actor" as a machine is separated from row 12's actor; keep "the actor's copy of the policy". Row 20 is clean after the Ape-X correction. The order is good: the exact beach question before the learning runs is the right lead. The van world is free.

### Optional
1. The stale gradient (section 4) could show lag 0 and lag 1 on one line of x, before any formula.
2. Lab 3: let c_max stop at rho_max by itself and say why in its text.
3. Practice 7: ask also which clock was used.
