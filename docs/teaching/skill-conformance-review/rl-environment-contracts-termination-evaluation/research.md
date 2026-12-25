# RL Environment Contracts, Termination & Evaluation: stage 1 design

Topic id `rl-environment-contracts-termination-evaluation`, row 7 of the Reinforcement Learning module, level foundation, depth core. Design only, 24 December 2026: no lesson file, lab or published program exists. Port 7507, build folder `dist-envc`, file `rl-contracts.jsx`, programs `public/learn-code/rl-contracts/`, CSS prefix `rlc-`. Author record, not an independent review.
Pilot code: `<scratchpad>/rlc/` (`dock30.py`, `nextstep.py`, `suite.py`, `p3.py`, `p4.py`, `p5.py`, `stats3.py`, `hand.py`). Python 3.12, NumPy, SciPy, one processor thread.

## 1. Question, main idea, opening

**Title:** keep. It names all three parts and later lessons already link to it.
**Question:** an episode stopped. What does that say about the future, and does the score at the end say which learner is better?

**Opening (plain visible paragraph before section 1).** A cart works on a dock. At the far end stands a pile that pays 3 for every step spent loading. A ferry also leaves from there: boarding pays 30 once, and the work is over. Loading for good is worth far more. Two copies of one learning program practise in shifts of 6 steps, and they differ in half a line of code. One learns to load. The other learns to board the ferry. Then we test both over 6 steps, as they were trained, and the one that boards scores 30 against 12. Which copy has the bug, and what is wrong with the test?

Answered in two places: the bug in sections 3 and 4, the test in section 7. This question joins the two halves of the lesson.

**Main idea.** *Stopping* is a fact about our experiment. *Ending* is a fact about the task. The environment must report them separately, the learner must treat them differently, and a score must say which of the two it measured. The same care applies one level up: a score from one training run is one sample, not the learner's quality.

**Outcomes**
1. Read and write one reset/step exchange, and say which reward and observation belong to which action.
2. Classify the end of an episode as terminated or truncated from the task, and defend borderline cases.
3. Write the correct one-step and n-step target for terminated, truncated, both and neither.
4. Predict what the wrong mask does to the values and to the policy.
5. Decide when time left belongs in the observation.
6. Collect correct transitions from a batch under each automatic-reset rule.
7. Seed so that a run can be repeated, and so that different runs are independent.
8. Fix an evaluation protocol before running it.
9. Compare two learners with runs as the unit: interquartile mean, bootstrap interval over runs, performance profile, probability of improvement; say what the evidence does not settle.

## 2. Scope and overlap

Blueprint in cross-domain-expansion.js is the minimum scope and is covered: trace (section 1), terminals against cutoffs (2), mask (3), exploration against evaluation (7), several runs with uncertainty (8 to 10), timeline drawing with switchable boundary (lab A), mask repair and two-policy comparison (practice), both misconceptions, and the review focus on remaining time (5). **Added:** automatic resets, seeding, evaluation horizon, IQM, profiles, probability of improvement.

| Neighbour | Owns | Here |
|---|---|---|
| MDPs, Bellman Equations & DP (planned, 1) | returns, Bellman equations, finite-horizon recursion, v_h | Recalled in one line. Section 5 uses its recursion on our dock and links |
| Monte Carlo & TD (planned, 3) | bootstrapping, n-step return; mask rule with one example on cut jobs (values) | Recalled. New here: what the wrong mask does to a *policy*, why it acts like a smaller discount, batches |
| Q-Learning & SARSA (planned, 6) | the update; training return against evaluation return for one learner | Its update is our learner, one line and a link. Its two words are used as fixed in rl-terms.md |
| Exploration vs Exploitation (planned, 4) | epsilon-greedy | Recall |
| Simulation Environments (planned, 8; design read) | integrators, contacts, throughput, custom environments, control interval | Links here for resets, time limits, seeds, wrappers. We say nothing about speed beyond "batches exist to collect faster" |
| Partial Observability (planned, 9) | beliefs, memory | Section 5 shows one hidden quantity, the clock. Link |
| Baselines, Advantage Estimation & GAE (planned, 13) | GAE at a cut | We give the one-step and n-step rule only and link |
| Atari-Scale RL (planned, 20) | human-normalised scores | We define a normalised score with two reference points |
| Gymnasium API & Reinforcement Learning Environments (robotics, planned, unwritten) | registration, spaces, wrappers in full | We teach reset, step, TimeLimit and the idea of a wrapper. This listed prerequisite is **not needed**; propose removing it or listing it as helpful |
| Bootstrap Confidence Intervals (BCa); Hypothesis Testing & Confidence Intervals section on the bootstrap (published) | resampling, percentile, BCa | Two-sentence recall and links. New: what to resample (runs, inside each task), and measured coverage at 3 to 50 runs |
| Neural Training Diagnostics & Reproducible Experiments; Cross-Validation & Hyperparameter Tuning (published) | run records; tuning on separate data | Linked in sections 6 and 7 |
| Effect Sizes (Cohen's d, Hedges' g) (published) | effect size | One link beside probability of improvement |

Search of published topic files: none teaches terminated/truncated, IQM as an RL score or performance profiles (one GQA file mentions the phrase only in passing). No topic note exists.

**Left out on purpose:** average-reward tasks (named once); state-dependent discounts (one sentence in 3, deeper); tolerance intervals (one paragraph and link); the new IQM intervals with guaranteed coverage (dated pointer, not taught, because only the abstract was read); choosing benchmark tasks.

**Prerequisites (exact titles):** "MDPs, Bellman Equations & Dynamic Programming" (planned); "Monte Carlo & Temporal Difference (TD) Methods" (planned); "Q-Learning & SARSA" (planned); "Hypothesis Testing & Confidence Intervals" (published). Helpful: "Bootstrap Confidence Intervals (BCa)"; "Exploration vs Exploitation (ε-greedy, UCB, Thompson Sampling)" (planned).

## 3. The two worked worlds

### A. The dock (new; opening and sections 1 to 7)

Five planks, 0 to 4. Actions left, stay, right. Moves are certain and pay 0. Staying on plank 4 pays 3. Right from plank 4 boards the ferry: pays 30, **terminated**. Left from plank 0 stays put. An episode starts on a random plank. gamma = 0.95. Our own world, said on the page. No row in rl-terms.md uses it.

Exact, from `dock30.py` (behaviour while learning: uniformly random actions, so the data are the same for both copies):

| | plank 4: left, stay, right | Policy |
|---|---|---|
| Correct target | 54.15, **60**, 30 | walk right, then load for good |
| Time limit treated as an ending, limit 6 | 20.8, 28.3, **30** | walk right, then board |

- 60 = 3/(1 - 0.95). From plank 0 the correct value is 0.95^4 x 60 = 48.87.
- **Why.** Let c(s, a) be the share of visits to (s, a) that fall on the last step before a cut. The wrong target averages to r + gamma (1 - c(s, a)) max Q(s', .). So it behaves like the smaller discount gamma(1 - c). At plank 4, stay, limit 6: c = 0.112, discount 0.843 in place of 0.95. Loading beats 30 only while 3/(1 - gamma') > 30, so gamma' > 0.9, so c < 1/19 = 0.053.
- Limit and learned choice: 4 to 11 board (at 11: 29.9 against 30); 12, 15, 20, 50 load (values 30.3, 34.0, 38.7, 52.1 against the true 60). So a longer limit hides the bug and does not remove it.
- Condition: a table; a fixed behaviour policy; whether the step is the last one depends on the past only through (s, a), so it is independent of S'. If the behaviour changes, c changes, and the wrong target has no fixed meaning (Pardo and others make this point about replay).
- Sampled Q-learning, 20,000 steps, step size 0.1, 12 runs: correct copy finds the best policy 12 of 12. Wrong copy boards in 10 of 12 and is noisy elsewhere, since 28.3 and 30 are close. The build uses 100 fresh runs and reports counts.

**Test horizon (section 7).** Undiscounted evaluation return, mean over the five starts:

| Evaluation length | loads for good | boards |
|---|---|---|
| 6 | 12 | **30** |
| 20 | **54** | 30 |
| 100 | **294** | 30 |

Six steps favour the buggy copy. Neither number is false; they answer different questions.

**If the shift really is 6 steps (section 5).** Nothing after step 6 counts, so step 6 is an *ending*. gamma = 1, h steps left:

| h | value on planks 0 to 4 | best act on planks 0 to 4 |
|---|---|---|
| 1 | 0 0 0 0 30 | any, any, any, any, right |
| 2 | 0 0 0 30 33 | any, any, any, right, stay |
| 6 | 33 36 39 42 45 | right x 4, stay |

Best plan: load, then board on the very last step. Mean over starts 39. Without the clock, the best policy we can write that boards with a fixed chance reaches 30.49 (chance 0.73, searched in steps of 0.01); always board 30; never board 12. A numerical search over all policies that ignore the clock (15 random starts) found nothing better: 30.49. The page says "the best we found".

This one world shows all three cases: true ending, outside limit, and limit that belongs to the task. It is close in spirit to the Two-Goal gridworld and the Last Moment problem of Pardo and others; credited, with our own rules and numbers.

### B. Four small tasks (sections 8 to 10)

The switch is announced: "the dock is solved exactly, so runs hardly differ. To see how runs differ we need tasks where learning can fail." The question carries over: **does the half line of code matter on other tasks?** Learners: Q-learning on a table with the *correct* target ("keeps") and with the wrong one ("stops").

| Task | Table | Practice limit, evaluation limit | Reference points: random policy, simple hand rule |
|---|---|---|---|
| Our CartPole, from Gymnasium's documented equations | 162 cells (Barto, Sutton and Anderson style) | 50, 500 | 22, 500 |
| Our Mountain Car | 20 x 20 | 200, 1000 (documented limit is 200) | -1000, -120 (push the way it moves) |
| Our Pendulum, three torques | 21 x 21 | 50, 200 | -1222, -159 (pump energy, then balance) |
| Courier grid (row 1's file, copied, arrays compared) | 12 | 20, 100 | -34, 3.0 (best policy for gamma 0.9) |

Final scores (sections 13, "Result for the design reviewer" and 16; 200 runs per arm). They replace the pilot table that stood here:

| Task, training limit | IQM keeps / stops | Difference [95%] | P(keeps ahead) | Failed runs |
|---|---|---|---|---|
| CartPole, 50 | 142.8 / 72.2 | 70.6 [57, 84] | 0.76 | 6 / 11 |
| CartPole, 500 | 114.7 / 108.1 | 6.6 [-13, 26] | 0.53 | 13 / 16 |
| Pendulum, 50, constant 0 | -826 / -763 | -62.5 [-136, 15] | 0.45 | see `report.py.stdout.txt` |
| Mountain Car, 200 | -702 / -836 | 134 [9, 258] | 0.56 | 91 / 110 |
| Courier grid, 20 | 3.02 / 2.89 | 0.13 [-0.21, 0.44] | 0.52 | 18 / 22 |

**What this teaches, honestly.** The clear loss is CartPole with a training limit of 50 and no constant: mean 149 against 87. At the usual limit of 500 no difference is settled. The page always names limit and constant with the loss. On Pendulum the result depends on an arbitrary constant (section 13). The pilot findings of a settled Pendulum lead at 60,000 steps and of a lead that vanishes with longer training were not confirmed and appear nowhere on the page. Correctness is checked against exact answers, not by the score.

## 4. Concept ladder

C = first-pass route, D = deeper, always visible.

| # | Section | Needs | Adds | Question that leads on |
|---|---|---|---|---|
| Opening | | a value | two copies, one half line, a misleading test | What does the program hear from the world? |
| 1 C | **One exchange: reset and step** | S_t, A_t, R_{t+1} | Four lines of the loop; five things returned; which reward belongs to which action; the last observation is still seen but no action is taken from it; the contract: after an end, call reset; info is for people, not for the policy | Two of the five say "over". Why two? |
| 2 C | **Ended, or only stopped** | 1 | terminated: the task has no future. truncated: the task goes on, we stopped watching. The test question: *if the clock were removed, would anything more happen that counts?* Both can be true on one step; terminated then decides. Table of eight cases, three of them borderline | What should the learner do at each? |
| 3 C, D | **The value after the last step** | TD target, bootstrapping | target = R + gamma (not terminated) V(S'). Four-row truth table. The same as an absorbing state that pays 0. D: n rewards up to a cut, then gamma^n V(last observation); Monte Carlo has no such repair and must not average cut returns as if complete (row 3's example linked) | Half a line. How much harm can it do? |
| 4 C | **A wrong mask is a shorter sight** | 3 | exact table for the dock; c(s, a); gamma(1 - c); the choice flips; opening half answered. Opposite error: value kept after a true ending | Sometimes the limit *is* the task |
| 5 C | **When the clock belongs to the task** | 2, finite-horizon recursion | same plank, different best act; time left as part of the observation; load, then board. Elapsed time is enough if the limit never varies. A table: outside limit, keep the value and leave the clock out; task limit, stop the value and show the clock | One world at a time was simple. Programs run many |
| 6 C, D | **A batch that restarts itself** | 3 | three reset rules; where the last observation goes; which row to skip; the mistakes and their size. D: seeds, and why neighbouring run seeds can share environments | The learner is now correct. How do we score it? |
| 7 C | **Fix the test before you run it** | 4 | training against evaluation return; evaluation environment apart; sampled or greedy actions; evaluation length chosen by the question; score at a fixed step, never the best checkpoint; same steps, same tuning. Opening fully answered | Same protocol, new seed, new number |
| 8 C | **One run is one sample** | 7 | 200 runs as dots; two groups of the same learner; episodes against runs; more episodes cannot replace runs | How do we sum up runs that are so unlike? |
| 9 C, D | **Middle half, interval, and what it covers** | bootstrap recall | IQM by hand; resample runs; interval of the difference; coverage measured. D: stratified resampling over tasks | One number per learner hides much |
| 10 C | **Several tasks: look before you add up** | 9 | normalised score; performance profile; probability of improvement; per-task table | |
| 11 C | **A report you can defend** | all | one-page protocol with the dock and four tasks filled in; library routes; where next | |
| 12 | Practice, further learning, references, readiness, recap | | | |

First-pass route: all sections without the parts marked deeper. Two sittings: 1 to 6 and 7 to 11.

### Points settled

**A. The rule (3), the one later lessons lean on.**

| terminated | truncated | target |
|---|---|---|
| no | no | R + gamma V(S') |
| no | yes | R + gamma V(S'), with S' the *last observation of the old episode* |
| yes | no | R |
| yes | yes | R |

Code: `target = reward + gamma * (1 - terminated) * V(next_obs)`. `done = terminated or truncated` is used only to decide when to reset and where a return or trace must be cut. For an n-step target the sum stops at either flag. Conditions: this is right when the goal is the task *without* the limit. If the limit belongs to the task, the environment should report it as terminated and show time left. Gymnasium's own time-limit wrapper always reports truncated, so for such a task the environment must raise terminated itself.
It repairs the bias from the cut only as far as V(last observation) is good; with a poor V the target is still biased.

**B. The opposite error (4).** Bootstrapping after a true ending. In a table the end cell is never updated and stays 0, so the bug does nothing: the null case. It bites when the array holds the *next* episode's first observation. On the dock, limit 6, no mask and restarted observations: plank 4 gives 175, 189, 198, and boards. No value here can exceed 60, so a bound of (largest reward rate)/(1 - gamma) exposes it at once. This becomes the lesson's cheapest check.

**C. Reset rules (6).** Gymnasium, source and documentation read 24 December 2026, newest release 1.4.0 (5 October, year not printed on the page).

| Rule | On the ending step | On the next call | What the learner must do |
|---|---|---|---|
| next step (default since 1.0) | true last observation, reward, flags | action **ignored**, first observation of the new episode, reward 0, both flags false | do not store that second row |
| same step (Gym and Gymnasium before 1.0; chosen by option since 1.1) | returned observation is already the new episode's; the true last one is in `info["final_obs"]` (before 1.0: `"final_observation"`) | normal | read the last observation from info when truncated |
| disabled (since 1.1) | true last observation | an error unless reset with a mask | reset the finished ones |

Exact dock, limit 6:
- same step, masked on terminated but fed the restarted observation: plank 4, stay = 48.9 against 60 (policy unchanged);
- next step with the ignored row stored: learned values about a fifth lower (41.5 against 52.9 in a pilot that had *not yet converged*), policy unchanged. The build solves this exactly.
The page therefore says: these two errors bend the values here and did not change the choice; the unmasked one did.
Stable-Baselines3 uses its own form: one `dones`, `terminal_observation` and `TimeLimit.truncated` in info. CleanRL's `dqn.py` reads `final_observation`, so it is written for the same-step rule of versions before 1.0.

**D. Time left (5).** Without it the same observation has different futures, so the Markov property fails. Gymnasium's `TimeAwareObservation` appends *elapsed* steps in code and examples, although one parameter description says remaining; with a fixed limit either carries the same information. Do not add the clock for an outside limit: the policy could learn a last-moment habit. Pardo and others report such a "photo finish" for Hopper.

**E. Seeds (6, D).**
- `reset(seed=k)` once at the start, then `reset()`. Seeding every reset with one number replays one start: count distinct starts in the program, 1 against 5.
- Agent and environment get separate generators.
- In Gymnasium's batch, seed k gives the sub-environments k, k+1, ... So runs with seeds 0, 1, 2 and eight environments each share most of their environment seeds, and are not independent. Remedy: `SeedSequence(...).spawn` or seeds far apart. Reported as a consequence of the source we read; our program counts the shared seeds.
- Same seeds for both learners is allowed and can cancel noise (paired design); then resample *pairs*. It helps only if the shared randomness really makes the scores move together; the build measures the correlation on CartPole.
- A seed is not a setting to tune.

**F. Runs and episodes (8).** Score of run i from K evaluation episodes: true quality + episode noise. Variance of the mean over N runs = sigma_run^2/N + sigma_episode^2/(N K). As K grows the first term stays. Derived in three lines. Hence an error bar over 100 episodes of one policy says nothing about the learner.
Pilot, CartPole, same learner: two groups of 5 runs differ by about 20% of the mean in half of the draws, and by about 50% or more in one draw in ten. Mean 147; best of 5 runs averages 229. Henderson and others is the published ancestor (two groups of 5 of the same TRPO on HalfCheetah).

**G. IQM (9).** Sort, drop the lowest and highest quarter, average the rest. Worked on eight real pilot runs (final runs replace them): 37, 112, 122, 123, 125, 131, 131, 184 gives 125.2; mean 120.7; median 124.1. When N is not a multiple of 4, say what the program does: SciPy's `trim_mean` rounds the cut down (6 runs: one dropped at each end), as rliable does.
What it hides: up to a quarter of failed runs. So show all runs, or state how many failed.

**H. Interval (9).** Resample N runs with replacement, for several tasks inside each task; take the IQM; repeat; read the 2.5th and 97.5th percentiles. For a comparison, take the interval of the *difference*; two overlapping intervals do not prove "no difference".
Measured, by drawing small studies from our own 200 runs (4 tasks, 300 studies each, 600 resamples; the build raises both):

| Runs per arm | 95% interval holds the true pooled IQM | same learner against itself called different (CartPole) | real CartPole gap found |
|---|---|---|---|
| 3 | 78% | 21% | 34% |
| 5 | 91% | 8% | 26% |
| 10 | 93% | 3% | 38% |
| 20 | 92% | 5% | 69% |
| 50 | 93% | 4% | 98% |

(300 studies give up to about 3 points of standard error; the build uses at least 2,000. Another draw of the same pilot over three tasks gave 73% and 87% in the first two rows.) So with 3 runs a "95%" interval is not one. The 34% at 3 runs is not power: 21% false alarms stand beside it. Agarwal and others find percentile intervals good from about 10 runs. Burushkina and Thomas (2026) state that they have no guaranteed coverage and derive ones that do. "Interval includes 0" means *not settled*, not *equal*.

**I. Several tasks (10).** Normalised score = (score - random)/(reference - random). The choice matters: on the grid the random policy scores -34, so every sensible learner lands near 1 and real differences vanish. Profile: share of runs, over all tasks, with a score above x. Its crossing at 0.5 is the median; for scores that are never negative, the area under it is the mean. Curves that cross mean "it depends on the level you need". Probability of improvement: mean over tasks of P(X > Y) with ties as one half; 0.5 is no difference; it says how often, not how much. Optimality gap: one sentence.
Two different wideness measures: an interval shrinks with more runs, the *spread* of runs does not. Someone who will train once needs the spread. Tanaka and Mahmood (June 2026) propose reporting the range from the 5th to the 95th percentile; dated pointer.

**J. Protocol (7).** Choose before running: steps, evaluation length, number of episodes, greedy or as trained, tuning seeds, final seeds, the comparison. Greedy or sampled: score the policy you would use. Final or during training: a cost of failure while learning calls for training return. Best-over-checkpoints is biased upwards: the largest of noisy numbers (Agarwal and others show the effect on Atari 100k).

**Misconceptions met:** every end means no future (2, 3); a longer limit cures the bug (4); more evaluation episodes replace runs (8); a 95% interval is right at any N (9); overlap means equal (9); a high score proves the code right (B); one total settles it (10); a fixed seed makes a result reliable (6).

## 5. Drawings

Black, charcoal, amber; no green. Terminated: solid square, rose, "ended". Truncated: open square cut by a dashed line, blue, "stopped". Always labelled. Labels at least 12 px at 390 px with a 32 px font; wide strips wrap into rows.

| Id | § | Drawing | Job |
|---|---|---|---|
| F1 | opening, 1 | The dock: five planks, pile with +3, ferry with +30 | the world |
| F2 | 1 | **One exchange on a time line**, S_0 A_0 R_1 S_1 ..., with the calls beneath it and the five returned values at the last tick | anatomy |
| F3 | 2, 3 | Two episodes, same rewards, one ending at the ferry and one at the clock; behind the first an absorbing 0, 0, 0; behind the second the faded unseen future | the canonical contrast |
| F4 | 4 | Plank 4: two bars, load and board, under both targets, and the point where 3/(1 - gamma') crosses 30 | why the choice flips |
| F5 | 5 | Grid of planks by steps left, 5 x 6, the best act in each cell | the clock is part of the state |
| F6 | 6 | Three small batches of three lanes over eight ticks, one per reset rule; the row to skip hatched; the last observation's place marked | the batch |
| F7 | 7 | The two policies' summed reward against evaluation length, crossing | the test's length decides |
| F8 | 8 | 200 runs as dots per learner on CartPole; below, two groups of five from one learner | spread |
| F9 | 9 | Eight runs in order, outer quarters greyed, middle averaged | IQM |
| F10 | 10 | Dots per task and learner, then the profile of the same runs | look, then add up |

## 6. Labs (each computes in the page)

| Lab | § and question | Model | Controls | Contrast and null case |
|---|---|---|---|---|
| A **Which target?** | 3: should the target keep the value after this boundary? | the four-row rule on a dock episode | the kind of end (goes on, ended, stopped, both); value of the last observation 0 to 60 | shows the correct target, and beside it what `done` gives. Null: "goes on", or last value 0: both agree |
| B **How long must a limit be?** | 4: when does the wrong mask change what is learned? | exact solve of the dock, live | time limit 3 to 60; ferry pay 5 to 50; gamma 0.8 to 0.99 | choice, values, c, effective discount. Flips between limits 11 and 12 at the defaults. Null: pay 5, both load |
| C **How many runs?** | 9: how often does a small study tell the truth? | draws small studies from our saved runs | runs per arm 3 to 50; comparison: two learners / same learner twice; new draw | 100 intervals as stripes, those that miss marked; counts. Null: same learner twice should show about 5% |

Lab B's Python and JavaScript are compared on every setting. Lab C ships the saved scores as JSON and uses fixed seeds; new draw is a separate button. No fourth lab: profiles are read from F10.

## 7. Programs

Folder `public/learn-code/rl-contracts/`, NumPy (SciPy for checks), threads fixed at 1, each file runnable alone. README.md, data-provenance.md.

| File | Does | Time |
|---|---|---|
| `dock.py` | dock with reset/step; `TimeLimit` and `TimeLeft` as small wrappers; exact values for each target rule | 1 s |
| `one_exchange.py` | prints one episode that ends and one that is stopped, with targets | 1 s |
| `mask.py` | Q-learning, both masks, 100 runs each; counts of learned policies; limits 4 to 50 | about 1 min |
| `batch.py` | a batch with the three reset rules; correct collection for each; the three faulty ones, solved exactly | seconds |
| `seeds.py` | repeatability; one start repeated; shared environment seeds | 1 s |
| `tasks.py` | four tasks, many runs at once, both limits; self-tests | library |
| `compare.py` | tuning, final runs, saves every score | about 12 min, in pieces |
| `report.py` | IQM, intervals, profile, probability of improvement from the saved scores; coverage study | about 1 min |
| `test_contract.py` | below | seconds |

**Library route.** Gymnasium loop with `TimeLimit`, `make_vec` and `AutoresetMode`, and the collection code for each rule: labelled "not run here", since it is not installed. rliable's `get_interval_estimates`: shown as three lines, "not run here", with the note that its repository was archived on 15 October 2025. Our IQM is checked against `scipy.stats.trim_mean`, and P(X > Y) against `scipy.stats.mannwhitneyu`; both do run here.

**Tests.** Hand-traced dock step; step after an end refuses; limit 6 cuts at exactly step 6; boarding on step 6 gives both flags and target 30; the four-row table; learned values never above 60; the three reset rules give the same set of valid transitions; time-left recursion equals trying every plan for h up to 4; courier arrays equal row 1's; Pendulum energy without torque drifts little; one CartPole step against a value worked by hand; wrong tables must fail.

**Experiment, fixed now.** Question: does keeping the value at a cut help on these four tasks?
- Arms "keeps" and "stops". Step size from {0.1, 0.3, 0.5, 0.7} for each arm and task on 30 tuning runs, seeds 1000 to 1999; an edge choice extends the grid for both. epsilon 0.1. Table starts at 0.
- Steps: CartPole 30,000; Pendulum and Mountain Car 60,000; grid 1,000. Limits as in 3B.
- Final: 200 fresh runs per arm and task (100 for Mountain Car if time demands), from separate seed sequences. Score: evaluation return of the final greedy policy, 10 episodes, undiscounted. Every score saved.
- Floors and ceilings: random policy and hand rule on the page.
- Report: per-task counts, IQM, interval of the difference, P(X > Y), profile, then the total.
- **Disclosed on the page:** pilots had been run and seen before these settings were fixed. The CartPole limit of 50 was chosen *because* the pilot showed a gap there; at the usual limit of 500 the pilot gap was small (158 against 151, 60 runs). The scores then come from fresh runs, but the choice of limit was not blind.
- Time: pilot speed gives roughly 15 minutes in all, split into calls under 10 minutes through heavy.sh.

## 8. Practice (answers only in their own solutions; numbers computed in the build's `practice.py`)

| # | Task | Skill |
|---|---|---|
| 1 | Sort seven endings from other settings (simulator crash, 30-day campaign, battery flat, chess draw by rule, operator's stop, leaving the mapped area, server restart) and give the test question's answer | classify, defend borderline cases |
| 2 | Five rows from a same-step batch with rewards, flags, returned and final observations; write the five targets, then repair the code | mask and last observation |
| 3 | A sensor can be aimed: 4 once, then it earns 1 per step. The mission has a fixed length. From how many steps left is aiming worth it? Say what the policy must see | clock in the state |
| 4 | A logger reports a return that is wrong only when an episode is cut in the middle of a 3-step target. Find and repair | n-step at a cut |
| 5 | Two learners, six runs each: 62, 71, 66, 59, 64, 190 and 70, 74, 69, 77, 72, 20. Mean, median, IQM and P(X > Y); an interval; write the sentence you may publish | analysis without overclaiming |
| 6 | Criticise a report: 3 seeds, best checkpoint, 100 episodes per policy as error bar, training limit used in the test, only its own method tuned | protocol |
| 7 | Extend `report.py` with paired resampling and find when pairing helps | transfer, code |

Solved so far: (3) aiming ties at 5 steps left and pays from 6. (5) means 85.3 and 63.7, medians 65 and 71, IQMs 65.75 and 71.25, P = 23/36 = 0.64; interval of the IQM difference about -60 to 11, so not settled.
**Leak rules:** lab A must not reach practice 2's rows; section 9 must not show six-run data; section 5 must not mention an investment that pays back later; the seven endings differ from section 2's eight.

## 9. Conventions and terms for rl-terms.md

- **c(s, a)**: share of visits to (s, a) that fall on the last step before a cut. Row 7 only.
- **h, v_h**: steps left, as row 1. The table limits h to rows 1 and 2; **request:** allow row 7, since section 5 uses the same recursion.
- **time limit** in words; code `limit`. No symbol, because T is the final step of an episode.
- **run**: one full training with its own seed. **N** runs per learner, **M** tasks, **K** evaluation episodes per run (K is said each time, since it also counts actions).
- **X_{m,i}**: normalised score of run i on task m. Profile threshold **x**, not tau.
- **IQM**; **performance profile**; **probability of improvement** P(X > Y); **normalised score**.
- **keeps / stops**: our names for the correct and wrong target at a cut.
- *evaluation return*, *training return* as fixed by the reviewer.

Proposed module sentence for later rows: "Report N runs per arm, the interquartile mean with a 95% bootstrap interval over runs, the interval of the difference, and every run as a dot (method: RL Environment Contracts, Termination & Evaluation)."

## 10. Claim ledger (opened 24 December 2026; pages were read through a page reader unless marked)

| Claim | Source | Note |
|---|---|---|
| Five values; meaning of each flag; reset after either; seed once; stepping on is undefined; `done` removed in 0.26 | gymnasium.farama.org/api/env | read |
| Reasons for the split; task limit is termination and needs time left; three of four top DQN tutorials mishandled it (checked by them on 21 July 2022) | farama.org/Gymnasium-Terminated-Truncated-Step-API, 27 October 2023 | read |
| Target formula with terminated | Gymnasium tutorial "Handling Time Limits" | read |
| Three reset modes, history, storing rules, wrapper support | farama.org/Vector-Autoreset-Mode, 20 February 2025 | read |
| Exact return values in each mode; seed + i; reset mask | Gymnasium `sync_vector_env.py`, main branch | summary of the source; reread the lines before quoting |
| Releases 1.0 (8 October), 1.1 (26 February), 1.4.0 (5 October); fixes for same-step wrappers in 1.4.0 | GitHub releases page | the page prints no years; confirm them |
| `TimeLimit` sets truncated; `Autoreset` timing changed in 1.0 | Gymnasium wrapper pages | read |
| `TimeAwareObservation` gives elapsed steps; docstring disagrees | wrapper page and `stateful_observation.py` | read |
| CartPole constants, limits, reward, start | Gymnasium CartPole page | read. Mountain Car page read: the pilot matches its formula, bounds, start and goal. Pendulum page read: reward, limits, start and no termination match; it does not print mass, length or time step, so check those in the source file (pilot: 1, 1, 0.05 s, g = 10) |
| Time-awareness; keeping the value at a cut; state aliasing; replay; photo finish | Pardo and others, arXiv 1712.00378 v4 | full text read |
| Absorbing state | Sutton and Barto, draft copy (Stanford course page), chapter 3 | passage read; cite as a draft, or by chapter |
| IQM, profile, probability of improvement, stratified bootstrap, coverage, best-checkpoint bias | Agarwal and others 2021, arXiv 2108.13264 (ar5iv) | read except the last part of the appendix |
| `trim_mean` 0.25 over all; ties; default 50,000 resamples; archive date | rliable repository, `metrics.py`, `library.py` | read |
| Two groups of five of one learner | Henderson and others, arXiv 1709.06560 (ar5iv) | read; t = -9.09, p = 0.0016 |
| 5 runs rarely enough; cutoffs are not endings; paired seeds; tolerance intervals; IQM can hide failures; evaluation cutoffs distort | Patterson and others, arXiv 2304.01315 (ar5iv) | main text read, last appendix not |
| Report over training, not the best; sticky actions; fixed frames | Machado and others, arXiv 1709.06009 (ar5iv) | main text read |
| How many seeds: power | Colas and others, arXiv 1806.08295 | abstract only; cite for the existence of the guide |
| Percentile intervals for the IQM lack guaranteed coverage | Burushkina and Thomas, Reinforcement Learning Journal 7, 2026 | abstract page only |
| Spread against uncertainty; 5th to 95th percentile | Tanaka and Mahmood, arXiv 2606.06746, 4 June 2026 | most of the text read |
| SB3 `terminal_observation`, `TimeLimit.truncated`; separate evaluation environment | Stable-Baselines3 guide pages | read |
| CleanRL `dqn.py` uses `final_observation` and stores terminations | repository file | read |

Canonical comparison: Agarwal and others (sections on metrics, intervals, profiles) and Patterson and others (list of common errors) are covered, except those named under "left out".

## 11. Ending links

Simulation Environments (planned): what happens inside a step. Partial Observability (planned): when more than the clock is hidden. DQN & Rainbow (planned): the mask inside a replay buffer. Baselines, Advantage Estimation & GAE (planned): the same rule for a sum of TD errors. No wording about position in a module.
Links others should gain: rows 3, 6, 8, 10, 12, 13, 15, 16, 17, 19 (mask); every row with an experiment (section 9).

## 12. Open points for the design reviewer

1. Two halves in one lesson. They are joined by the dock test and by using the mask as the thing compared. If it reads too long, the cut should be the deeper part of 6, not 9 or 10.
2. The main comparison is of a correct against a faulty program, and it is mixed: one clear loss, no visible effect, one slight gain. I think this teaches more than a clean win. Agree?
3. Remove "Gymnasium API & Reinforcement Learning Environments" from the prerequisites.
4. Allow h in row 7.
5. Row 3 also shows a mask example on cut jobs. I treat it as prediction and mine as its effect on choices.

## 13. Reward-constant experiment: plan, fixed 24 December 2026 before any run on these seeds

**Seen before fixing it:** my own pilots (section 3B) and the reviewer's (seed 4242, step 0.3, 200 runs per arm; training length 200,000 with 100 runs). The constants, the limit of 50 and the long training length are copied from those pilots, so this run checks them on fresh seeds; it is not a blind choice.

- Tasks: our Pendulum (gamma 0.95, 60,000 steps) and our CartPole (gamma 0.99, 30,000 steps). Practice limit 50. Constants 0, 5, 17 and 0, -1, -2.
- Constant c is added to every reward; both tables start at c/(1 - gamma) plus a random 0 to 0.000001 for ties; a true ending is credited with c/(1 - gamma), which leaves the ranking of policies unchanged. Epsilon 0.1.
- Step size from {0.05, 0.1, 0.3, 0.5, 0.7, 0.9} by the IQM of 30 tuning runs. "keeps" is tuned once, since the constant cannot change it. "stops" is tuned again for each constant, which favours it.
- Final: 200 fresh runs per cell. The two arms use separate seeds. One arm uses the same seeds at every constant.
- Also Pendulum, constant 0, 200,000 steps, 200 runs per arm, step size as tuned at 60,000 (not tuned again: stated on the page).
- Score: final greedy policy, original rewards, 10 episodes, documented limits (200 and 500).
- Report: IQM and mean per cell, and 95% percentile intervals of keeps minus stops over runs, 10,000 resamples. An interval holding 0 is "not settled".
- Program: `<scratchpad>/rlc/constant.py`. Test `ctest.py` passed before the run: "keeps" gives identical scores at all constants, "stops" does not.

## 14. The seven required changes: where each one goes

1. Reward constant: section 13 and "Result for the design reviewer"; one figure in lesson section 10. On the page: on a task that ends, a constant without the credit at the ending changes the task itself.
2. Lesson section 10, before any result: runs stop early; a coarse table merges states; a cut worth 0 is a bonus when rewards are negative and a penalty when they are positive. Then why the correct target is still used: it aims at the task's own values, and does not depend on an arbitrary constant.
3. CartPole is run at limits 50 and 500 in the final runs of section 7 and both are shown. The limit is named wherever the loss is quoted.
4. Done in lesson section 2: "if nobody had stopped the run, would anything more happen that counts?" The eight cases use none of practice 1's endings.
5. Done in lesson section 3: rule with k and n, two flags side by side, stored rows. Example n = 5, k = 2; practice 4 uses 3.
6. Lesson section 9, main text: the IQM drops up to a quarter of failed runs; the mean answers questions of average cost or regret; a failure count stands beside every IQM.
7. Lab C: "about 5% from 10 runs on; far more at 3".

Also done: section 1 says what `env` is and that it states legal actions and observations; two sentences on wrappers at `TimeLimit`; the exact values for stored ignored rows (45.8 against 60, replacing the unconverged pilot).

## Result for the design reviewer

Run 24 December 2026 with the settings of section 13, unchanged. Two things about how it ran: it went through the small-job queue, not heavy.sh, and the last jobs were bundled to save waiting. Scores: `<scratchpad>/rlc/const/*.json`; analysis: `canalyse.py`. 200 runs per arm in every row, practice limit 50, original rewards. The table gives means, as yours did; the IQM differences are in the last column. Brackets: 95% bootstrap interval over runs.

| Task, steps | Added constant | Step size, keeps / stops | keeps | stops | keeps minus stops, means | keeps minus stops, IQM |
|---|---|---|---|---|---|---|
| Pendulum, 60,000 | 0 | 0.7 / 0.5 | -813 | -764 | -49 [-108, 11] | -63 [-136, 15] |
| Pendulum, 60,000 | 5 | 0.7 / 0.9 | -813 | -992 | 179 [131, 229] | 167 [106, 229] |
| Pendulum, 60,000 | 17 | 0.7 / 0.9 | -813 | -1132 | 319 [270, 369] | 306 [244, 367] |
| Pendulum, 200,000 | 0 | 0.7 / 0.5 | -569 | -522 | -47 [-91, -3] | -72 [-127, -14] |
| CartPole, 30,000 | 0 | 0.5 / 0.1 | 149 | 87 | 62 [48, 77] | 71 [57, 85] |
| CartPole, 30,000 | -1 | 0.5 / 0.3 | 149 | 148 | 2 [-13, 16] | 4 [-9, 17] |
| CartPole, 30,000 | -2 | 0.5 / 0.3 | 149 | 151 | -1 [-17, 14] | 3 [-13, 17] |

**Confirmed.**
- "keeps" gives the same score in all 200 runs at every constant, on both tasks.
- "stops" depends on the constant. On Pendulum it falls from -764 to -992 to -1132, and the comparison turns clearly in favour of "keeps". On CartPole the gap of 62 at constant 0 is not visible at -1 or -2. So the CartPole gap is not the size of the bug in general.

**Not confirmed.**
- **The wrong target's lead on Pendulum at constant 0 and 60,000 steps is not settled here.** The pilots at step 0.3 had intervals below 0.
- **"The lead is gone after longer training" did not repeat.** At 200,000 steps the wrong target is still slightly ahead, and the interval leaves out 0. Your pilot used step 0.3 for both arms and reached -342 and -379. Mine used the step sizes tuned at 60,000 and reached only -569 and -522, so step size and training length are mixed up in this comparison. Neither run settles what training length does.

**Limits.**
- Tuning was noisy (30 runs per setting). For Pendulum "keeps", 0.7 scored -701 and 0.3 scored -720. For CartPole "stops" at 0, 0.1 scored 83.4 and 0.5 scored 83.3. The intervals do not include this uncertainty.
- "stops" chose 0.9, the top of the grid, at constants 5 and 17. I did not extend the grid. A step of 1.0 does not overshoot (only steps above 1 do); the reviewer tried it at constant 5 on 30 fresh runs: -1,031, no better than -936 at 0.9. At constant 17 the tuning scores are flat from 0.3 to 0.9.
- Seven comparisons were made and the intervals are not adjusted for that.

**What I propose for the page.** One figure in section 10 with the constant on the horizontal axis and both learners, for both tasks. The claim: the correct learner does not react to an arbitrary constant, and the wrong one does, so its score can be better or worse than the correct one's for a reason that has nothing to do with the task. Pendulum at constant 0 is reported as "not settled at 60,000 steps, slightly ahead at 200,000". No claim about training length. The change with the constant supports the bonus and penalty explanation; how it acts inside the learning (for example through exploration) is not tested and the page says so.

## 15. Final runs: plan, fixed 24 December 2026 before they start

**Change of plan, made before these runs** (design review, points 6 and 7): the scores of section 13 are the final ones for CartPole at limit 50 and Pendulum. Only three comparisons are new: CartPole at limit 500, Mountain Car at limit 200, courier grid at limit 20. All use the six step sizes of section 13; the grid of four and the edge rule in section 7 are dropped.

- Seen before: pilots of all three (section 3B; step 0.3).
- Steps: CartPole 30,000; Mountain Car 60,000; grid 1,000. Tables start at 0 plus up to 0.000001. Exploration 0.1. 30 tuning runs per step size, best IQM; 200 final runs per arm on other seeds. No constant.
- Test: greedy, 10 episodes, original rewards, limits 500, 1,000 and 100.
- Program: `compare.py` with `tasks.py`; its `train` gives exactly the scores of `constant.py` (checked on short runs at several constants).
- Failed run, defined now: Mountain Car, no test episode reaches the goal (score -1,000); CartPole and Pendulum, score no better than the mean of random moves; grid, score of 0 or less.
- Coverage study: 2,000 small studies per size, 1,000 resamples each, drawn with replacement from the 200 runs.

## 16. Final runs: what happened

- Run on 24 December 2026 with section 15 unchanged, through small.sh. Chosen step sizes, keeps / stops: CartPole 500 0.5 / 0.5; Mountain Car 0.3 / 0.5; grid 0.1 / 0.1. None is at an end of the grid of six.
- The four tasks of the profile and of the total use CartPole at limit 50; limit 500 is shown as its own row.
- Section 7's plan of four step sizes and an edge rule was not used (change recorded in section 15).
- Raw per-run final scores: `public/learn-code/rl-contracts/scores.json`; tuning is kept as one IQM per step size.
- Practice 7: with shared seeds the paired scores have correlation 0.02 and the interval does not shrink.
