# Design review: row 22, model-based RL (Dreamer, MuZero, world models)

## Design review (25 December 2026)

**Verdict: APPROVED for stage 2 with the 13 required changes below.** The maze carries the whole lesson well and the order is right. The exact numbers are correct. Three statements about them are not: the bound as written does not cover its own check, the forgotten ending needs its rule printed, and the corrected false line does not cost an evening.

### What I recomputed with my own code (`rlreview/r22.py`, `r22b.py`)
| Claim | Mine |
|---|---|
| 39 cells, 156 lines, 16 moves, 0.4633, gap 0.5688 | agree |
| gate at 0.7; worth it above | 0.5569, 12.43 moves; 0.180 |
| error growth | all 15 numbers, with 0.499, 3.0, 16.449 |
| four plans; more plans | by hand 11 and 7; table within 0.03 with other draws |
| false line: promised, received; training on paper | 0.569 and 0; all five rounds agree (0.349 and 0.010 after 10), and 0.463 for the right notebook |
| three pushes; four tries | 0.343; 0.4096 |
| swapped notebook | 136 of 156, value difference 0, 16 real moves; other goal 0.6634 against 0.9025 for each of 3 random replacements |
| forgotten ending; false endings | 9.266 against 0.463 (see change 2); 0.398, 14% lost |
| reach of short pieces; cells near F | 1, 3, 5, 9, 19, 38; 1, 2, 4, 6, 10 |
| failing moves | 0.004, 0.019, 0.039 |
| practice 1, 3, 4 (own arithmetic) | agree |

Read, not rerun: the maze runs, the pendulum planner, the learned model, the ensemble and SAC (code and logs). The pendulum's two starts (0.05 rad from top and bottom) are only in the code; print them. From another start near the top I get other late numbers (0.96 after 20 steps).

### The author's derivations
**The value bound (3.5): right idea, wrong range.** The steps are sound for any fixed policy, and also for the best values. But "the reward is known" holds only if the reward does not depend on where the move leads. In the maze it does: the 1 is paid on *entering* F. The quantity whose average can shift is then the reward **plus** gamma times the next value. So the bound is eps x range(reward + gamma V) / (1 - gamma), here 0.20, 1.0 and 2.0. The printed 0.19, 0.95 and 1.9 leave out the reward's part. See change 1.

**Endings in imagination (3.8): right, and in agreement with row 7.** Ran out: keep the value of the last imagined state. Predicted ending: reward counted, nothing after it. A real cut is not learned as an ending. With a predicted chance of continuing, each later term is multiplied by the product of the chances so far; say that. The forgotten ending is right only under one reading (change 2).

### Decisions
**1. Symbols.** Accepted: hats on the model (p-hat, r-hat), N_plan, h_plan, k_im, M_ens, V_range, code_t, *promised / received*, *chance / doubt*, *imagined piece*. **Changed:**
- a in s' = a s is an action everywhere else: write **pull**.
- J is the expected return: the number of plans is **N_try**.
- e is row 8's bounce factor: write **err**.
- eps in the bound: **eps_model**, so that it is never read as exploration.
- c-hat_t: **cont_t**, a predicted chance to continue.

Entered in rl-terms.md, Round 13.

**2. Boundary with the two planned titles, for this lesson only.** Row 22 teaches models that are *learned and then used to choose actions for a reward*. It explains random shooting, CEM and MPC once, for the pendulum. It leaves out, with one "(planned)" sentence each: models as such, trained to predict video or features with no reward or action choice; and constraints, stability, solvers and timing on a robot. It does not say what those lessons will contain beyond their titles.

**3. Budget: 60 processor minutes approved as a hard limit, split below.** The asked plan would not fit. By the author's own log SAC takes 58 s for three runs of 3,000 steps with one update a step. Six settings with up to 4 updates to 8,000 steps come to about 36 minutes for tuning alone. The maze tuning at 20,000 steps comes to about 55 minutes.

| Part | Minutes | Plan |
|---|---|---|
| Maze | 15 | change 6 |
| Pendulum, learned model and true dynamics | 17 | change 7 |
| Pendulum, SAC | 28 | change 7 |

Never cut final runs. If a part overruns, stop it and print what stands with its count.

**4. Replay control.** See change 5.
**5. Pendulum race.** See changes 7 and 8. New SAC runs: yes. Updates per step in our copy of `many_sac.py`: yes, disclosed, original unchanged. With the setting at 1 the copy must reproduce a saved row 17 run exactly; test that first.
**6. Sources.** See change 12.

**Open points.** Print CEM's result as it comes. Section 3 stays, but short: its best sentence is "paper cannot repair a page that was never written".

### Required changes
1. **The bound.** Use the range of reward plus gamma times next value, and print 0.20, 1.0, 2.0. Or state it for rewards that do not depend on the next place and do not check it on this maze. I prefer the first. Say that it covers best values as well as a fixed policy.
2. **The forgotten ending.** 9.27 assumes that the gardener stays at F, pushes the hedge, and is paid **every** move. If the notebook pays only when F is entered again, stepping out and in pays every second move: **4.75**. Print the rule used, and "about twenty times too much under this rule".
3. **A corrected false line does not cost an evening.** From the cell before the hedge the true way to F is 18 moves. So 10 moves, one push and 18 moves: 29 in place of 16, on the same evening. Print that. The 0 is for a notebook that is never corrected.
4. **Averages and the plan.** "Half of the promise is error" is a result of making true worth and error equally spread. Say so beside the table.
5. **Dyna's headline.** Open section 1 with the claim that holds: *repeating updates* saves real steps. Print replay in the same table and the same drawing as Dyna, not in a later section. Then say: "In this maze a pile of old moves did nearly the same. The notebook is worth more only when we ask it something the pile cannot answer." The three things of 3.2 follow at once, each with where the page shows it. Do not write "Dyna beats Q-learning because it has a model". 850 against 900 is not a difference until the interval says so. Outcome 2 and lab 1 already fit.
6. **Maze runs.**
   - Tuning: nine settings in one batch, 20 runs, **5,000** steps. Final: 100 fresh runs, **10,000** steps.
   - Eight arms as planned. The same walk until the first arrival in all arms.
   - Main question: Dyna 50 against replay 50, ratio of the wait after the first arrival. Second: last seen against counts at the gate with p = 0.1, share of the best value.
   - *Sentences.* Interval of the ratio holds 1: "not settled which is better here". Dyna better: "drawing evenly over lines helped here; the notebook knew nothing more". Replay better: "drawing by how often a move was made helped here". Counts better: "a notebook that keeps the chances did better". Not settled at the gate: say so, and keep the exact argument.
   - The row at p = 0.7 stays as an exploration limit, marked as a pilot or rerun with 20 runs.
7. **Pendulum race: plan.**
   - *Learned model:* fitting steps {200, 800} x steps ahead {15, 20}. *SAC:* random start {200, 1,000} x updates per step {1, 4}, to **5,000** steps. Four settings each, 3 runs, new seeds. The step size of SAC comes from row 17, where it was tuned; the model's step size (0.001) was never tuned: say so.
   - Checks every 200 steps for both, from 400. "Works" needs two checks in a row, so different spacing would favour one arm.
   - Choose settings on 20 starts. Score the final runs on **50 other starts**. The generator 999 starts have now been used for choosing.
   - Final: 10 fresh runs each. Show every run. Runs that never work are counted, not dropped.
   - If four updates win for SAC and the edge is reached, do not extend; print "the largest number we tried".
   - *Sentences:* the author's (a) to (e) are approved, with two additions. (f) Differences whose interval holds 0: "not settled in our ten runs". (g) SAC does not work by 5,000 steps in more than half of its runs: "not by 5,000 steps", never "SAC fails"; row 17's saved runs reached -180 at 4,000.
   - "-200" stays the success number. It was set after the pilots; say that.
8. **What may rest on computing time.** Lead with counted work. Seconds may support only a rough size ("several times more"), and only if every run of one arm lies above every run of the other, with the arms run in turn. No "about the same seconds", no ratio with a decimal, nothing about other machines. SAC's runs share matrix work side by side, so measure **one SAC run alone** for its seconds, and one planner run alone. Time per decision after learning is a fair and useful row.
9. **The race is favourable to the model.** Put it in the caption, not only in the text: three numbers, smooth, no contact, fixed length, a reward the network can learn. "Five times fewer" must not appear anywhere until the final runs give it.
10. **Ensemble pilot.** Two seeds are too few for "about 7 times". It is cheap: run 10 seeds and print each. "More members or more data do not repair this" was not run; say why it must be so (no member can see the input) instead of as a finding. In case (a), 0.343 is the chance of three openings; add that three shut pushes (0.027) give the opposite silent mistake.
11. **SAC's pilot sentence** ("perhaps five times fewer, about the same seconds") stays out of the page and the ledger.
12. **Sources.**
    - *Read or drop:* "Fixing That Free Lunch", 2510.01457. The present version is **v4 of 7 May 2026, under a new title** ("A Forensic Analysis of Synthetic Data in RL ..."). Its abstract supports: better than SAC on five of seven tasks where MBPO had failed, by scaling targets and predicting the next state itself. "6 runs" is not in the abstract.
    - *One attributed sentence from the abstract is enough:* He et al. on MuZero; Lambert et al.
    - *PETS:* 8 and 125 times are allowed as the abstract's words, always with "largest reward so far" beside them.
    - *Drop:* proper value equivalence. *Further reading only:* Asadi et al.
    - *DreamerV3:* cite the arXiv version read. Say "also published in Nature, 2025", not that the numbers come from there.
    - *Dreamer-CDP and Dreamer 4:* the parts read are enough for one sentence each. I did not check them, nor the numbers of PlaNet, DreamerV2, TD-MPC2 and the 2019 benchmark. Check each printed number once more against the page.
    - *MBPO:* I read it through a page reader. It supports the general bound being best with no model steps, short pieces with measured error, keeping much of the gain with one-step pieces, five runs, 20 to 40 updates, Ant, and SAC with equal updates gaining little. It says nothing about endings; so 3.8 is ours.
13. **Small faults.** (a) The gardener carries a lamp; row 9 has the signal lamp. Give the gardener a watering can. (b) "Several first arrivals differ" disappears with the shared walks; delete that sentence then. (c) Print "in 4,000 steps" with every "never good". (d) The plan table for the true pendulum used the same total of imagined moves for CEM and shooting only at 20 ahead; print the counts.

### Overlap
- **Row 2** solves the notebook; one line. **Row 6** owns the update. Fine.
- **Row 8** keeps "tuning found the simulator's fault"; section 6 recalls it. Fine.
- **Row 9** owns memory and belief; code_t beside h_t is clear.
- **Row 16** owns the actor that climbs its critic's mistakes. *Promised* and *received* mean the same kind of thing there, so the link is good.
- **Row 17** supplies SAC by tested copy.
- **Row 18** keeps Dyna-Q+ as curiosity; **row 20** keeps Atari 100k; **row 30** keeps MuZero's search. MuZero's name is in the title, so section 10 must say in its first lines that the search is taught elsewhere.

### Order
Good. Growth before exploitation, exploitation before Dreamer, and the race last. Twelve sections may stay, with 3 and 12 short.

### Optional
1. Lab 3 could show the corrected line too: 29 moves instead of 16.
2. Practice 5 asks for a constructed answer; give a check the reader can do alone (equal values, other goal).
