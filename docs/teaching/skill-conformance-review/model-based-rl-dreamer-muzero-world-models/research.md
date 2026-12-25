# Model-Based RL (Dreamer, MuZero, World Models): design (stage 1)

Status: **STAGE 2, 25 December 2026: built** (design approved with 13 required changes; section 14 resolves them, section 15 has the results). Sections 1 to 12 are the design as reviewed, with the symbols of Round 13; their pilot numbers are not on the page. Topic id `model-based-rl-dreamer-muzero-world-models`, row 22. Files `model-based-rl`, port 7522, build folder dist-mbrl, CSS prefix `mbr-`. The catalogue holds a title only and there is no topic note, so scope comes from row 22 of rl-brief.md, the task and the research here. Author record, not an independent review.
Pilot code: `<scratchpad>/mbrl/pilots/`: `exact.py`, `exact2.py`, `inside.py`, `maze.py` (exact); `dyna.py` (tables); `mpc_true.py`, `pend.py`, `ens.py`, `sacp.py` (Pendulum). Source texts: `<scratchpad>/mbrl/src/`.

## 1. Learner, question, scope

**Reader.** Knows return, discount and the Bellman equations (1), planning with a known model (2), Q-learning and its table (6), ended against cut (7), belief and a memory that is learned (9), replay (10), actor and critic (12, 13, 17). Networks trained by squared error are assumed.

**Opening (plain visible paragraph, before section 1).** Every evening a gardener carries a watering can through a hedge maze to the fountain in the middle. Walking is slow and there is only one walk a day. So the gardener keeps a notebook: from this corner, turning left, I came to that corner. At night, at the table, the walk can be repeated on paper as often as one likes. After a few evenings the paper walks are better than the real ones. Then one page says there is a gap in the hedge, right beside the fountain. There is none. What will the paper walks teach now?

Answered: section 1 (paper walks spread one arrival over the whole maze), section 6 (the plan goes straight to the false gap, because that is where the paper looks best), section 9 (practising only on paper makes it worse), and in one plain sentence near the end: *Practise on paper where the paper has been checked, and go and look where it promises most.*

**Main idea.** A learned model turns computing into experience. It cannot add a fact about the world. It helps when facts are dear, computing is cheap, and the model is right in the places the plan will use. The planner chooses those places, and it is drawn to the model's hopeful mistakes. So the question is never "how accurate is the model on average?" but "how accurate is it where this plan goes, and for what we ask of it?"

**Outcomes.** The reader can
1. write Dyna-Q, say what each real and each imagined update does, and say which part of the waiting a model cannot shorten;
2. say when a notebook is no more than a replay store, and name three things only a model can do;
3. choose between a last-seen, a counted and an average model for a world with chance;
4. plan from the present state by shooting or CEM, act by MPC, and place a value at the end of the plan;
5. compute how a one-step error grows, and say when it does not;
6. explain with a table of four plans why the chosen plan is promised too much;
7. say what an ensemble's disagreement shows, and give two cases where all members agree and are wrong;
8. treat an imagined piece that runs out, an ending the model predicts, and an ending it forgets;
9. describe a latent world model and Dreamer's loop, and what each version reports, with budgets;
10. show a model with nearly all predictions wrong and all values right, and the reverse, and say what the first cannot do;
11. compare a model-based and a model-free learner by real steps **and** by computing time.

**Title** kept; it names three systems, and section 10 says in one sentence that MuZero's search is in the Landmark lesson.
**Prerequisites** (exact titles, from the lesson files; the MDP title and all statuses are copied from `src/learn/data/curriculum/reader-order.js` and the manifest when wiring): the MDP lesson of row 1; Value Iteration & Policy Iteration; Q-Learning & SARSA; RL Environment Contracts, Termination & Evaluation. Recalled and linked: Partial Observability, Belief States & Recurrent Policies; SAC (Soft Actor-Critic) & Maximum Entropy RL; Simulation Environments; the VAE lesson (`vae-elbo`).
**First-pass route:** sections 1, 4, 5, 6, 9, 10, 11. Deeper and visible: 2, 3, 7, 8, 12.

### Overlap decisions
| Neighbour | Read | Decision |
|---|---|---|
| Value Iteration (2) | whole lesson; its section 10 sends the reader here | Owns planning with a known model. We solve the notebook with it, in one line |
| Q-Learning (6) | whole lesson | Owns the update and slow learning under chance. Dyna uses it unchanged |
| RL Contracts (7) | lesson, rules | Owns ended against cut. New here: the same rule inside an *imagined* piece (section 8) |
| POMDP (9) | lesson; its ending sends the reader here | Owns belief and learned memory. A latent state is introduced as "a memory like that one, trained to predict" |
| DQN (10) | terms | Owns replay. Section 2 compares with it |
| DDPG & TD3 (16) | lesson | Owns the actor that climbs its critic's mistakes. Section 6 says it is the same pull, one sentence |
| SAC (17) | lesson, saved runs | Supplies the model-free learner on Pendulum, with its tested files copied unchanged |
| Reward shaping (18) | design, lesson | Owns prediction error as curiosity. We name Dyna-Q+ in two sentences and link |
| Atari scale (20) | section 11 "Fewer frames" | Owns Atari 100k, SimPLe, EfficientZero, BBF. We link, no table |
| Pixels (21) | not designed | Representation without a model is theirs |
| Options (27), offline RL | not designed | Named once each |
| Landmark systems (30) | not designed | Owns MuZero's search, AlphaZero, results. Here only: a model asked for rewards, values and policies, not pictures |
| Sim-to-real (32); Simulation Environments, section 7 | read | "Tuning used the simulator's fault" is recalled in one sentence and linked; the example is not repeated |
| World Models & Predictive Learning (planned, no design) | title only | Theirs: models as such (video, JEPA, general prediction). Ours: models used to choose actions. See decision 2 |
| Model Predictive Control, CEM & Latent Planning (planned, robotics, no design) | title only | Theirs: constraints, stability, solvers, real-time. Ours: random shooting, CEM in one paragraph and one program, end value |
| VAE; Video Generation; Dynamical Systems & Chaos; Ensemble Methods (published) | titles and openings | Links only. Dynamical Systems owns growth of small differences in general |

## 2. Worlds (all invented; the page says so)

**A. The hedge maze (main world).** 39 cells where a decision is made, plus the fountain F; four moves; a move into a hedge stays. Reward 1 on entering F, which ends the evening (terminated); 0 otherwise. No limit on the evening. gamma = 0.95.
```
....S....
.#######.
.#.....#.
.#.###.#.
...#F#...
####.###.
.........
```
Shortest way 16 moves, to the right and round from below: best value at S 0.95^15 = **0.4633**. The way to the left ends in front of the hedge beside F after 10 moves. If there were a gap there, F would be 12 moves away: 0.95^11 = **0.5688**. The notebook has 39 x 4 = **156 lines** (place, move, next place).
Three versions of the hedge beside F: solid (main); a **gate that sticks**, opening with probability p at each push (section 3); a gap that the notebook claims and the world lacks (sections 6, 9).

**B. One number that drifts (section 5).** s' = a s, and a model that is wrong by the same e each step.
**C. Four plans on a card (section 6).** **D. A push with three tries (section 7).**
**E. Pendulum (sections 5, 7, 11).** Row 7's `pendulum.py`, unchanged copy.

## 3. Points settled, with numbers
"Exact" is arithmetic or value iteration. "Pilot" numbers will be replaced by stage 2 runs.

**3.1 What planning steps buy.** After the first arrival, plain Q-learning has a value for one line. Its value moves back about one cell per visit. If every line of the way is in the notebook, enough paper updates fill all of them the same night. But the *first* arrival is a random walk for every learner (all values are zero; ties at random), and no notebook shortens it.
Pilot (20 runs, seeds 100 to 119, 4,000 real steps, epsilon 0.1, a check of the greedy walk every 100 steps, "good" = value at S at least 95% of the best at 5 checks in a row):

| Learner | Paper updates per real step | First arrival, median | Good, median | Runs never good |
|---|---|---|---|---|
| Q-learning, step size 0.1, 0.3 or 1 | 0 | 1,110 | not in 4,000 | 20 of 20 |
| Dyna, last-seen notebook | 5 | 928 | 1,350 | 1 |
| Dyna, last-seen notebook | 50 | 778 | 850 | 1 |
| Replay of real moves | 5 | 928 | 1,700 | 3 |
| Replay of real moves | 50 | 778 | 900 | 1 |

*Shows:* repeated updates save a great many real steps here. *Does not show:* that the **model** did it: replay with the same number of updates is close. The three first-arrival medians differ only because random numbers are drawn in another order; the learners are the same until then, and the page must say so. (Same-seed walks are used in stage 2, so that this column is identical.) In this pilot step size 0.1 and 1 gave the same or nearly the same runs for Dyna.
Work: 50 updates cost about 5 times the computing of 0 in our program (15 s against 3 s for 20 runs).

**3.2 The notebook as a memory.** In a world without chance, a last-seen notebook read only at lines already seen returns exactly the moves that replay returns. The one difference is how often each is drawn: evenly over *lines*, or evenly over *visits*. This is also the argument of van Hasselt et al. (2019). What a model can do and a store cannot: be asked from the state where the agent stands now; be asked about a move not made there (only if it generalises, which a table does not); be carried to a new goal without new walks (value iteration on the same notebook).

**3.3 A gate that sticks.** (exact) With p = 0.7 the left way is worth 0.5569 against 0.4633 (expected 12.43 moves). It is the better way for every p above **0.18**. Three notebooks for the same gate: *last seen* says "open" or "shut", whichever came last, so it is always wrong about the chance; *counts* say 7 of 10 and are right in the limit; an *average place* ("0.7 of the way through the hedge") is no place at all, and nothing can be planned from it.
A world that changes: a gap that closes is found out at once, because the plan goes there; a gap that opens is not, because no plan goes there. Hopeful mistakes are tested, fearful ones are not (Sutton and Barto 8.3; Dyna-Q+ named, linked to row 18).
Pilot (20 runs, 6,000 real steps, 50 paper updates, step size 0.1; mean share of the best value over the last 20 checks):

| Chance that it opens | Best way | Last seen | Counts | Runs never good, each |
|---|---|---|---|---|
| 0.1 | right | 0.755 | **0.912** | 6 of 20 |
| 0.7 | left | 0.857 | 0.857 | 13 of 20 |

Looked at run by run for the last-seen notebook (`why.py`): at 0.1, the 14 good runs pushed the gate at most 19 times and the 6 others 86 to 673 times; those 6 go left although the right way is better. At 0.7 the two notebooks do equally badly and the notebook is not the reason: of the 13 runs that miss the best way, 9 pushed the gate four times or fewer in 6,000 steps, having settled on the way to the right, and 4 reach the same gate by a detour of 18 moves through the inner path. **Paper cannot repair a page that was never written**; that is exploration (row 4). This was not expected and changed the plan: the comparison of notebooks is made at 0.1. The replay arm of this pilot was cut off by its time limit and has no result.

**3.4 Planning from here.** *Look ahead h_plan moves, then add the learned value.* Without a value at the end, every plan shorter than the way to F scores 0 and the planner knows nothing: from S that is every plan of up to 15 moves. With F's reward visible, 1, 2, 4 and 6 cells lie within 1, 2, 3 and 4 moves of F, and 10 within 6 (exact). A value learned only near F therefore becomes useful h_plan moves earlier.
*Shooting:* draw N_try plans, imagine each, keep the best. *CEM:* draw, keep the best few, draw again around them. *MPC:* play the first action only, look, plan again.
*Why plan again* (exact, p = 0.7): a fixed list of 12 moves reaches F with probability **0.7**; planning again after each move always reaches it, in 12.43 moves on average.
*Control with the true pendulum* (pilot, 50 starts of generator seed 999, 200 steps, no end value; CEM of 3 rounds of 50 plans, best 8):

| Steps ahead | 10 | 15 | 20 | 30 |
|---|---|---|---|---|
| mean return | -318.3 | -151.9 | **-147.6** | -159.0 |
| worst start | -1,508 | -371 | -393 | -395 |

One round of 150 plans, 20 ahead, best one kept: **-145.6**. So CEM was *not* better than plain shooting here, with the same number of imagined steps. Hand rule about -146, SAC -141.9, grid reference -140.0 on its own 1,000 starts (rows 7, 16, 17). Longer is not better with a fixed number of plans even when the model is perfect.

**3.5 A small error over many steps.** (exact) If s' = pull s and the model adds err each step, the error after k steps is err(1 + pull + ... + pull^(k-1)). With err = 0.1:

| Steps | 1 | 5 | 10 | 20 | 30 |
|---|---|---|---|---|---|
| pull = 0.8 | 0.100 | 0.336 | 0.446 | 0.494 | 0.499 (never above 0.5) |
| pull = 1 | 0.100 | 0.500 | 1.000 | 2.000 | 3.000 |
| pull = 1.1 | 0.100 | 0.611 | 1.594 | 5.727 | 16.449 |

Same one-step error, three fates: the **world's own** pull decides. True pendulum, no torque, two starts 0.01 rad apart, distance in (angle, speed): near the top 0.046, 0.135, 0.347, 0.711 after 5, 10, 15, 20 steps; near the bottom it stays between 0.012 and 0.04 for 100 steps. (The top's difference falls again later, as the rod swings down: 0.19 after 40. The page says "at first".) In the first case the plan must look again often; in the second it need not.
*Why "errors multiply" is too simple:* the reader sees a case where they shrink. With chance instead of numbers: if each line is wrong with probability at most eps, k steps are all right with probability at least (1 - eps)^k, so about 0.82 or more for eps = 0.01 and k = 20.
*Deeper, proved in four lines:* if the reward is known, every next-state distribution is off by at most eps in total variation, and values lie in a range of width V_range, then the values, of a fixed policy and the best ones, differ by at most eps_model V_range / (1 - gamma), where V_range is the range of reward + gamma V(next). Check: moves that fail with probability 0.01, 0.05, 0.1 lower the value at S by 0.004, 0.019, 0.039; the bound says 0.20, 1.0, 2.0. True and far too careful: it assumes that every error points the worst way. (For the check V_range = 1.)

**3.6 The planner looks for the mistake.** *By hand.* Four plans are truly worth 10, 9, 8, 7. The model's errors are -1, 0, +1, +4; their mean is 1. The model shows 9, 9, 9, **11**. The planner takes the last: promised 11, received 7, the worst of the four. The error at the chosen plan is 4, not 1.
*More plans make it worse or better?* (simulation, 20,000 draws, 4,000 for the last row; true worth and error both standard normal)

| Plans compared | 1 | 4 | 10 | 100 | 1,000 |
|---|---|---|---|---|---|
| promised | 0.0 | 1.45 | 2.19 | 3.54 | 4.58 |
| received | 0.0 | 0.72 | 1.09 | 1.77 | 2.31 |
| best there was | 0.0 | 1.03 | 1.54 | 2.51 | 3.24 |

With honest, centred errors the choice still improves with more plans, but half of the promise is error, and the gap grows. So "searching harder always hurts" is false; "searching harder raises the broken promise" is true here. When a mistake is large and fixed, harder search finds it for certain.
*In the maze* (exact): **one** false line of 156 (0.6%). The best plan on paper goes left: promised 0.5688. With the notebook held fixed the gardener stands before the hedge for ever: received **0**. A gardener who corrects the line after one push needs 29 moves in place of 16 on that evening.

**3.7 Five notebooks.** *What disagreement shows:* places where the data do not decide. *What it does not show:*
(a) a chance all members missed. (exact) The gate opens with p = 0.7 and has been pushed three times. With probability 0.7^3 = **0.343** it opened each time. Then every resampled notebook says "always open": disagreement 0, error 0.3.
(b) a mistake that all share. (pilot) Five networks, each on its own resample of 400 pendulum steps, predict the change of speed:

| Seeds 100 and 101 | Error of the mean | Disagreement |
|---|---|---|
| all inputs, where the data are | 0.001, 0.000 | 0.001, 0.001 |
| all inputs, speeds never seen | 0.007, 0.001 | 0.006, 0.008 |
| torque hidden from all, where the data are | **0.177, 0.175** | **0.027, 0.022** |
| torque hidden, speeds never seen | 0.273, 0.180 | 0.133, 0.059 |

With torque hidden, the error is about 7 times the disagreement. More members or more data do not repair this.
(c) chance itself. The spread of outcomes, sqrt(0.7 x 0.3) = 0.458, stays; the doubt about p, about 0.458/sqrt(n), goes away with n pushes. PETS keeps the two apart: each member predicts a spread (chance), the members differ (doubt).
*Use:* average over members, stop a piece where they part, or lower the promise. Each helps only against mistakes on which they differ.

**3.8 Short pieces, and how they end.** Start an imagined piece at a *real* state and go only k_im steps (MBPO). A piece can use the false line only if it starts near it: of 39 cells 1, 3, 5, 9, 19 and 38 for k_im = 1, 2, 3, 5, 10, 20 (exact).
Ends inside imagination, the rule of row 7 again:
- *The piece ran out.* Not an ending. Keep gamma^k V(last imagined state). Without it every piece that does not touch F teaches "0".
- *The model says it ended.* Reward counted, value after it 0, and nothing after it is used. Papers predict a *continue* probability and multiply by it.
- *The model forgets that F ends the evening*, and lets the walk go on so that F pays again: promised **9.27** instead of 0.4633, twenty times too much (exact, 1/(1 - gamma)).
- *The model sees endings that are not there*, 1% at each step: over the 15 steps before arrival the value falls to 0.398, that is 14% lost (exact).
- *A stored real piece cut by a time limit:* its last observation must be kept as a start and as a target; the model must **not** learn the cut as an ending.
MBPO's own statement of the trade: its general bound is best with no model steps at all; only with the measured error of the model near the present policy does a positive length come out best. In its Hopper test one-step pieces already keep much of the gain.

**3.9 Learning inside the model.** (exact policy improvement on paper, `inside.py`) A policy trained only in the notebook with the false gap:

| Rounds on paper | 0 | 10 | 30 | 100 | 3,000 |
|---|---|---|---|---|---|
| promised | 0.004 | 0.349 | 0.537 | 0.569 | 0.569 |
| received | 0.000 | **0.010** | 0.000 | 0.000 | 0.000 |

With the correct notebook both columns are equal and reach 0.463. The middle of the first table is the lesson: the received value rises a little and then falls while the promise keeps rising. A log that shows only the promise shows success.
*The same thing published:* Ha and Schmidhuber (2018), Table 2, a game of dodging fireballs, 100 test games: policy trained in the dream at temperature 0.1: 2,086 steps survived in the dream, **193 in the real game, below the random policy's 210**; at temperature 1.15: 918 in the dream and 1,092 real. Making the dream more random made it harder to cheat; too much made it useless (1.30: 753).
*Latent model.* From pictures, a memory h_t and a drawn code describe the present; the model predicts the next code, the reward and whether the episode continues, without drawing the next picture. Actor and critic learn on imagined codes. One figure, built from the learned memory of row 9 and the VAE lesson.

**3.10 Wrong pictures, right values; right pictures, wrong plan.** (exact) *First:* replace the next place on every line by another place of the same true value, wherever one exists. **136 of 156 lines (87%) are now wrong. All best values and all move values are unchanged (largest difference 0), and the walk chosen with this notebook takes 16 real moves.** *Second:* 155 of 156 lines right, value received 0 (3.6). So the share of right predictions decides neither way.
*The price of the first:* it is right only for this goal and these values. Move the goal to the cell (row 5, column 2): its best true value from S is 0.6634 and this notebook says 0.9025 (one random replacement, seed 3). The honest notebook gives 0.6634. This is the idea of *value equivalence* (Grimm et al. 2020): a model is judged by whether it gives the same backed-up values for the policies and value functions we will use; the more of them we demand, the fewer models remain, until only the true one is left. MuZero's model is trained for rewards, values and policies, with no demand to rebuild the picture. Not all agree on what is best: DreamerV3's ablation finds that it rests mostly on rebuilding the picture; Dreamer-CDP (2026) matches it on Crafter without. A study of MuZero (He et al.) reports, in its abstract, that its model serves poorly for policies unlike those it was trained on.

**3.11 Pendulum, measured.** Pilot of the learned model: one network, 2 x 64, predicts the change of observation **and the reward**; 200 random steps, then MPC with it (20 ahead, 3 x 50 plans), 400 fitting steps after each episode; the 50 evaluation starts.

| Real steps | Run 100 | Run 101 | Computing seconds, learning and acting (100, 101) |
|---|---|---|---|
| 200 (all random) | -471 | -233 | 1.1, 1.5 |
| 400 | -192 | not checked | 6.7 |
| 600 | -151 | -158 | 11.9, 11.6 |
| 1,000 | not finished | **-216** (one start: -1,560) | 20.3 |

With the true dynamics the same planner gets -147.6. So one network came close after about 600 real steps, and one of the two runs then slipped back below -200: this is why the rule for *works* needs two checks. One more run with five networks gave -1,014 after its first random episode, where it promised 39 more than it received over 20 steps; it then ran out of its time limit. It says nothing about ensembles.
SAC, row 17's setting but only 200 random steps, 3 runs (seeds 100 to 102): -744, -510, -883 at 2,500 steps and **-201, -184, -357** at 3,000; 58 processor seconds for the three together, checks included. Row 17's saved runs, 1,000 random steps: -902.5 at 3,000 and -180.3 at 4,000.
*First reading:* perhaps five times fewer real steps for the model, and about the same seconds. This is a guess to test, not a result: the machine was shared, SAC's three runs share their matrix work, and nothing was tuned.
An error of ours, disclosed: a first SAC pilot used the class default gamma = 0.9 in place of row 17's 0.99. Its numbers are not used.
*What the pilots do not show:* a comparison. Two seeds, no tuning, and SAC spends its first 1,000 steps at random in row 17's setting.

## 4. Concept ladder (C core, D deeper but visible)
| # | Section | Needs | Adds | Question that leads on |
|---|---|---|---|---|
| 1 C | Walks on paper | rows 2, 6 | model, Dyna, two waits | is the notebook more than a memory? |
| 2 D | A notebook or a pile of old walks | 1, row 10 | replay as control; what only a model can do | what if the same push gives two results? |
| 3 D | The gate that sticks | 1 | last seen, counts, average; a changed world | must we fill a table at all? |
| 4 C | Look ahead from where you stand | 1, row 2 | shooting, CEM, MPC, end value | how far ahead can we trust it? |
| 5 C | A small error, many steps | 4 | growth, no growth, bound | which errors does the plan meet? |
| 6 C | The plan looks for the mistake | 4, 5 | promised and received; one false line | can the model warn us? |
| 7 D | Five notebooks | 6 | ensemble, chance against doubt, shared mistakes | what if we go only a little way? |
| 8 D | Short pieces, and how they end | 5, row 7 | branched pieces, three endings | can the whole practice be on paper? |
| 9 C | Practising inside the model | 6, rows 9, 12 | actor and critic in imagination, latent model, Dreamer | must it predict the picture? |
| 10 C | Wrong pictures, right values | 6, 9 | value equivalence, MuZero's idea, its price | does it pay, with everything counted? |
| 11 C | One pendulum, two bills | all | real steps, computing time, true-dynamics control | what do the famous results say? |
| 12 D | Reading the published results | 9 to 11 | table with budgets; when to use which | |

**Order note.** Error growth stands before exploitation, because growth alone does not say why the *chosen* plan is worst off. Value equivalence comes after Dreamer, so that "without pictures" has something to differ from.
**Misconceptions met on the page:** a model creates information; planning helps before the first reward; Dyna beats Q-learning because of the model (replay control); errors always multiply; a 99% accurate model is a good one; a better one-step fit gives a better plan; an ensemble that agrees is right; the end of an imagined piece is an end; MuZero predicts the board; fewer steps means less time.

## 5. Drawings (no green; labels at least 12 px at 390 and 320 wide)
1. The maze, one evening's track, and the notebook line it adds (opening).
2. The maze after one arrival: cells with a value after 0, 5, 50 updates a step (section 1).
3. Real step, model, imagined step, value: one loop, drawn once and re-used (sections 1, 8, 9).
4. Three notebooks for the gate (section 3).
5. A fan of plans from one point, best kept, first move played (section 4).
6. Three error curves (section 5).
7. Four plans: bar for true worth, mark for promise (section 6).
8. Five curves: apart where there are no data; together and wrong when an input is hidden (section 7).
9. Promise and received value over rounds on paper (section 9).
10. Latent model: what is seen, what is imagined (section 9).
11. Two charts side by side: return against real steps, return against computing seconds, every run a line (section 11).
Phone: 4, 7, 11 stack; 10 becomes two rows.

## 6. Labs (4, no prediction entry)
| Lab | Question | Model | Controls | Live result and null case |
|---|---|---|---|---|
| L1 A night at the table (1, 2) | how far does one arrival spread? | exact table updates on one stored evening, seeded, in the browser | number of paper updates; notebook or replay | map of values, greedy walk from S. Null: 0 updates |
| L2 Drift (5) | when does a small error grow? | s' = pull s + err | pull, err | curve, limit, first step at which the error passes a chosen size. Null: err = 0 |
| L3 One false line (6, 8) | which mistakes does the plan find? | value iteration on the edited notebook | choose the line and where it leads; length k_im with true or missing end value | promised, received, walk. Null: true notebook, and a false line that the plan never uses |
| L4 Same values, wrong places (10) | how wrong may a model be? | exact, maze | share of lines replaced; goal at F or elsewhere | lines right, largest value difference, received value. Null: goal at F, any share |
Every lab gives its result as text too and works by keyboard. Browser numbers are checked against Python before use.

## 7. Programs and experiments
| | Shows | Time |
|---|---|---|
| P1 `maze.py` | the world, value iteration, one false line, swapped lines | < 5 s |
| P2 `dyna.py` | Q-learning, Dyna, replay, counts; many runs side by side | about 1 minute an arm |
| P3 `drift.py` | error growth, four plans, more plans, the bound's check | < 10 s |
| P4 `inside.py` | a policy trained on paper: promised, received | < 20 s |
| P5 `ensemble.py` (torch) | five networks, hidden input; three pushes | about 30 s |
| P6 `pendulum_model.py` (torch) | learned model with MPC, one run, written to be read | about 1 minute |
| P7 `compare.py` | experiment 2; results stored as JSON | see below |
Library routes (Gymnasium, `mbrl-lib`, the DreamerV3 code) are named as "not run here". `mbrl-lib` is archived and read-only since 1 September 2024 (repository page); it holds PETS, MBPO and PlaNet.

**Experiment 1, maze.** Arms: 0 updates; last-seen notebook 5, 50; replay 5, 50; and at the gate with p = 0.1: last seen 50, counts 50, replay 50. (Changed from 0.7 after the pilot in 3.3; disclosed. The run at 0.7 is kept as one row, because it shows the exploration limit.) *Good* (fixed now): value of the greedy walk at S at least 95% of the best at 5 checks in a row, a check every 100 real steps. Tuning: step size {0.1, 0.3, 1} and epsilon {0.05, 0.1, 0.2}, all nine for every arm, 20 runs from seed 100; choose most runs good, then smallest median, then the smaller setting. Final: 100 fresh runs from seed 2001, 20,000 steps, the same random numbers for walking in all arms, so that first arrivals agree. Report first arrival and the wait **after** it separately, median and 95% bootstrap interval, runs never good at the edge, updates counted, seconds.
*Wording.* (a) Dyna and replay each beat 0 updates, interval of the ratio excludes 1: "repeating updates saved real steps; here a store of old moves did [as well / nearly as well]". (b) Interval of Dyna against replay contains 1: "not settled which is better", never "equal". (c) Last seen against counts at the gate: say which wins; if last seen is not worse, print that, with the reason that its mistakes average out over time.

**Experiment 2, Pendulum.** Arms: (A) one network + MPC; (C) true dynamics + the same MPC; (D) SAC, row 17's program. Random policy, hand rule and grid reference in every table. *Works* (fixed now): mean return on the 20 checking starts at least **-200** at one check and at the next. (-200 lies about 5% of the way down from the hand rule, near -146, to the random policy, near -1,204.) Also the final return.
*Checks:* A at 400, 600, 800, 1,000 and 1,500 steps on the first 20 of the 50 starts, and once at the end on all 50; D every 200 steps to 8,000, scored on the same 20 and at the end on all 50; C once, no learning. The five-network arm is **dropped**: one check of a planner costs 30 million network evaluations per network on 50 starts, five networks would not fit any sensible budget, and section 7 answers its question without a race.
*Tuning, equal effort:* 6 settings with 3 runs each, seeds 100 to 102. A: fitting steps per episode {200, 400, 800} x steps ahead {15, 20}. D: random steps at the start {200, 1,000} x updates per step {1, 2, 4}, step size 0.001 as tuned in row 17. Rule: most runs that work, then fewest steps, then fewer computations. C uses A's chosen planner.
*Final:* 10 fresh runs from seed 3001; every run drawn; middle-half mean with 95% bootstrap interval; intervals of the differences.
*Time:* processor seconds of learning and acting, evaluation left out, arms in turn through the same queue, spread printed. Lead with counted work: network evaluations and gradient steps. Time per decision after learning is a separate row (the actor needs one evaluation, the planner 3,000).
*Wording.* (a) A needs fewer real steps, and more seconds to the same level: "it paid with computing for real steps". (b) Fewer of both: say so, with "on this small task, with these programs". (c) A never works but C does: "the learned model is what fails". (d) C fails: the planner is at fault and A is not judged. (e) A close to C, D better in the end: "the limit here is the planner, not the model". None of these is a statement about model-based RL in general, and a smooth world with three numbers, no contact and a fixed length favours the model.
*Differences that remain and are disclosed:* A plans 20 steps with no discount and no end value; D learns a discounted value. A learns its reward from data, as D does; PETS and the 2019 benchmark give the planner the reward formula.
*Budget wanted:* about 60 processor minutes for both experiments, an estimate: maze 15, Pendulum tuning 27, finals 18, in pieces of about a minute by seed. If time runs out: tune with 4 settings in place of 6 for **both** arms; never fewer final runs.

## 8. Practice (8; own worlds; answers nowhere else on the page)
1. *Glider (hand).* The height error follows e' = 0.9 e + 0.2, from 0. Errors after 1, 2, 3 steps and the limit; then 1.2 in place of 0.9. (0.2, 0.38, 0.542, limit 2; 0.2, 0.44, 0.728, no limit.)
2. *Five picnic places.* True worth 6, 5, 5, 3, 2; guide's errors 0, +1, -1, +2.5, +5. Which is chosen, promised, received; mean error against error of the choice. (Fifth; 7; 2; 1.5 against 5.) Then: which single visit is the best check?
3. *An imagined piece.* Rewards 1, 0, 2, gamma 0.9, value 10 after them. Target if the piece ran out, if it ended at step 3, and if it ended at step 2. (9.91; 2.62; 1.)
4. *Vending machine.* Works with probability 0.8, four tries. Chance that every resampled model says "always works", and what the disagreement is then. (0.4096; 0.)
5. *Tram line.* A chain of six stops: build a model with two wrong stops and right values; then give a passenger another destination that breaks it.
6. *Find the faults (code).* A Dyna loop that keeps the value after an ending, draws lines never seen (the table's default leads to place 0), and learns a time limit as an ending. One test for each.
7. *Read a claim.* "Our world model learns in a tenth of the steps": best score so far plotted, 40 updates a step against 1, 3 runs, no times. What is missing? Design the fair test.
8. *Choose.* A beehive scale with ten readings a day; a board game with known rules; a warehouse arm with contact; a game from pictures. For each: replay, Dyna, MPC or a latent model, and what you would check first. (Reasons are judged, not one answer.)

## 9. New symbols, words and worlds (for the design reviewer)
| Symbol or word | Meaning and limits |
|---|---|
| p-hat, r-hat | learned model: next state and reward. Hat = learned model here; V, Q stay learned values without a hat |
| *model* | always the model of the world. A network that is not one is called network |
| N_plan | *paper updates* per real step (Dyna; the book writes n, which is n-step return here) |
| h_plan | *steps ahead* of a plan. Never H (entropy), never "horizon" as a symbol. If too close to h (steps left) and h_t (memory): alternative L_plan |
| k_im | length of an *imagined piece* (papers: k, H, T) |
| N_try | plans compared; M_ens members of an ensemble (papers B, which is the backup here) |
| err, eps_model | one-step error (section 5); eps_model only in the bound, always with "chance of a wrong next state"; exploration is written epsilon in words there |
| V_range | highest minus lowest value |
| code_t | drawn latent of a world model (papers z_t, which is the trace; s_t in PlaNet). h_t stays the memory |
| cont_t | predicted chance that the episode continues |
| *promised* / *received* | value by the model / by the world. As in row 16 for critics; say "by the notebook" at first use |
| *imagined* | from the learned model. "Rollout" stays row 7's word for real play; "imagined piece" here |
| *chance* / *doubt* | spread of the world / spread from little data (papers: aleatoric, epistemic, given once) |
Worlds: the hedge maze with the watering can, the fountain, the gate that sticks (row 22). For practice: glider, picnic places, vending machine, tram line, beehive scale.

## 10. Published results as the page will quote them
| Work | What was run | What it reports | Limits to print |
|---|---|---|---|
| Dyna-Q, Sutton and Barto example 8.1 | maze of 47 states, 30 repetitions, gamma 0.95 | near best after about 25, 5 and 3 episodes for 0, 5, 50 planning steps | the first episode, about 1,700 steps, is the same for all |
| World Models 2018 | dodging game, dream trained; 100 test games | table in 3.9 | data from a random policy |
| PETS 2018 | 4 control tasks, 10 runs, state inputs, reward formula given | abstract: half-cheetah with 8 times fewer samples than SAC, 125 times fewer than PPO | curves show the **largest reward so far**, averaged |
| PlaNet 2019 | 6 tasks from pictures, 5 runs, 1,000 episodes; CEM 12 ahead, 1,000 plans, 10 rounds | cartpole 821, reacher 832, cheetah 662, finger 700, cup 930, walker 951; D4PG at 100,000 episodes 862, 967, 524, 985, 980, 968; CEM with the true simulator 850, 964, 656, 825, 993, 994 | "200 times fewer episodes" compares with published curves |
| MBPO 2019 | MuJoCo tasks of 1,000 steps, 5 runs, 20 to 40 updates a step | Ant at 300,000 steps about where SAC is at 3 million | SAC with as many updates gains a little and does not catch up |
| Dreamer 2020 | 20 tasks from pictures, 5 runs, 5 million steps | mean 823; PlaNet 332; D4PG 786 at 100 million | |
| DreamerV2 2021 | 55 Atari games, 200 million frames, sticky actions, 5 runs | median over games 2.15 of a human player's score; Rainbow 1.47, IQN 1.29 | the paper itself warns about the median; compare only inside its table |
| DreamerV3 2023, Nature 2025 | more than 150 tasks, one setting; 5 runs, but ProcGen 1, BSuite and Minecraft 10 | every Minecraft run found a diamond within 100 million steps, no human data | faster block breaking than the normal game |
| Dreamer 4, 2025 | Minecraft from 2,541 hours of recorded play, no play in the game while learning | a diamond in **0.7%** of 1,000 episodes of 60 minutes | another question than V3: recorded play, own controls; not comparable |
| Benchmark, Wang et al. 2019 | 18 tasks, 200,000 steps, 4 runs, reward formula given | no clear best; some learned models stop improving far below the same planner with true dynamics; longer plans often worse; early endings hurt | a preprint |
| van Hasselt et al. 2019 | Atari, about 100,000 decisions | Rainbow with more replay beats the model-based SimPLe | the model was used only to make training moves |
| Barkley, Fridovich-Keil 2025 | MBPO, 6 Gym and 15 DeepMind Control tasks, 6 runs | good on Gym, below plain SAC on most of the others, on several even with a perfect model | a later paper by the same line of work (Oct. 2025, 6 runs) reports a repair on 5 of 7 tasks by scaling targets and predicting the next state itself |

Order on the page: control with true dynamics and "same updates" first, then headline numbers. The last two rows stay: they are the best evidence that a model does not always help.

## 11. Claim ledger (opened 24 to 25 December 2026; paraphrase only)
"Body" means the parts named were read, not every appendix.
| Source | Read | Used for |
|---|---|---|
| Sutton and Barto, 2nd ed., 2020 printing, chapter 8 | 8.1 to 8.3 whole; opening pages of 8.4, 8.10; end of 8.5 | Dyna, wrong models, rollouts at decision time |
| Janner et al., MBPO, 1906.08253v3 | body | bounds, pieces, results. Which task has which k schedule: **not cited**, table garbled in our text |
| Chua et al., PETS, 1805.12114v2 | sections 1 to 7 in parts | ensemble, planning, plots. The factors 8 and 125 are **from the abstract** |
| Hafner et al., PlaNet, 1811.04551v5 | body | latent planning, Table 1 |
| Hafner et al., Dreamer, 1912.01603v3 | body to the results | imagination, value beyond the piece, means |
| Hafner et al., DreamerV2, 2010.02193v4 | sections 1 to 2, Tables 1, 2, seeds | codes, scores |
| Hafner et al., DreamerV3, 2301.04104v2 | body, seeds note | continue prediction, tasks, ablation. Nature version: citation seen on the authors' code page, **text not read** |
| Hafner, Yan, Lillicrap, Dreamer 4, 2509.24527v1 | introduction, task and results sections | 0.7%, data |
| Ha, Schmidhuber, World Models, 1803.10122v4 | sections 4, Table 2 | cheating the dream |
| Grimm et al., value equivalence, 2011.03506v1 | sections 1 to 4 | definition, shrinking set |
| Grimm et al., proper value equivalence, 2106.10316 | **abstract only** | at most one sentence, or none |
| Schrittwieser et al., MuZero, 1911.08265v2 | overview, terminal-node and training paragraphs | what the model predicts; endings as absorbing states |
| He et al., What model does MuZero learn?, 2306.00840v4 | **abstract only** | the one marked sentence in section 10 |
| van Hasselt et al., 1906.05243v1 | sections 1 to 3 | replay as a model |
| Wang et al., 1907.02057v1 | sections 1 to 5 | dynamics bottleneck, plan length, endings |
| Barkley, Fridovich-Keil, 2412.14312v3 | abstract, 1, 2, parts of 4 | when it does not help |
| "Fixing That Free Lunch", 2510.01457v1 | **a summary of its web page, not the paper itself** | read before stage 2 or drop |
| Hansen et al., TD-MPC2, 2310.16828v2 | abstract, setting | one sentence: plans with codes, no pictures, value at the end; 104 tasks, 3 runs |
| Hauri, Zenke, Dreamer-CDP, 2603.07083v2 | abstract, results table | Crafter 16.2 ± 2.1 against 14.5 ± 1.6, 7 runs |
| Lambert et al., objective mismatch, 2002.04523v3 | **abstract only** | one-step fit and control can part |
| Asadi et al., Lipschitz models, 1804.07193v3 | **abstract only** | further reading for error growth; our case is proved on the page |
A search on 25 December 2026 found no newer agent paper by Dreamer's authors than Dreamer 4; the page says "the newest we read", not "the newest".
Own derivations, with numerical checks and no source claimed: 3.3 limit 0.18, 3.5 bound, 3.7 (a), 3.8 numbers, 3.10 both mazes.

**Links and ending.** Out: Value Iteration, Q-Learning, POMDP, SAC, Reward Shaping, R2D2 & Agent57, Simulation Environments, the VAE lesson, Dynamical Systems & Chaos, Ensemble Methods, Video Generation Architectures & Training. "(planned)", no anchor: World Models & Predictive Learning; Model Predictive Control, CEM & Latent Planning. Last lines answer the opening, then link Landmark RL Systems for the search.

## 12. Decisions for the reviewer
1. **Symbols** of section 9, first h_plan, code_t and the hats.
2. **Two planned titles** overlap (World Models & Predictive Learning; Model Predictive Control, CEM & Latent Planning). Proposal: this lesson owns models *for choosing actions* and the first explanation of shooting, CEM and MPC; they recall it.
3. **Budget** of about 60 processor minutes for stage 2 (the pilots used roughly 12 to 15, estimated from the logs; three were cut off by their time limits), and permission to give row 17's `many_sac.py` a setting for updates per step in **our copy** (disclosed; the original stays unchanged). Without it SAC could be tuned only on its random start.
4. **The success number -200**, and SAC's saved row 17 runs: we propose new runs, because the saved ones are checked only every 1,000 steps.
5. **Replay as a control** weakens Dyna's headline. We propose to print it first.
6. **CEM was not better than plain shooting** in the pilot. We print whatever the stage 2 check gives.
7. **Length:** 12 sections. If one must go, 3 can shrink to a paragraph in section 2.
8. **The bound in 3.5** and the four endings in 3.8 are our own derivations; please check them against rows 1 and 7.

## 13. Stage 2 run plan (written 25 December 2026, before any stage 2 run; follows the design review)
Where this section and sections 3, 7 or 9 differ, this one holds. **Hard limit 60 processor minutes: maze 15, learned model and true dynamics 17, SAC 28.** A part that overruns is stopped and printed with its count. Final runs are never cut.

**Maze (15).** Eight arms: 0 paper updates; last-seen notebook 5 and 50; replay 5 and 50; at the gate with p = 0.1, 50 updates each: last seen, counts, replay. Each run has two streams of random numbers, one for the walk and one for the paper, so that all arms take the same walk until the first arrival.
*Tuning:* step size {0.1, 0.3, 1} x exploration rate {0.05, 0.1, 0.2}, nine settings in one batch, 20 runs (seeds 100 to 119), 5,000 steps. *Rule, solid hedge:* most runs good; then smallest median step; then smaller step size, then smaller rate. *Rule, gate:* largest mean share of the best value over the last 20 checks; ties as above.
*Final:* 100 fresh runs (seeds 2001 to 2100), 10,000 steps, a check every 100. *Good:* value of the greedy walk at S at least 95% of the best at 5 checks in a row; the step is the first of the five.
*Main question:* Dyna 50 against replay 50: ratio of the median wait after the first arrival, 95% bootstrap interval over runs, taken in pairs. *Second:* last seen against counts at the gate, difference of the mean share of the best value over the last 20 checks. The gate at p = 0.7: 20 runs, 6,000 steps, step size 0.1, exploration 0.1, a pilot.
*Sentences.* Ratio's interval holds 1: "not settled which is better here". Dyna better: "drawing evenly over lines helped here; the notebook knew nothing more". Replay better: "drawing by how often a move was made helped here". Counts better: "a notebook that keeps the chances did better". Gate not settled: say so, keep the exact argument.

**Pendulum, learned model and true dynamics (17).** Fitting steps after each episode {200, 800} x steps ahead {15, 20}, 3 runs each, seeds 100 to 102; one network 2 x 64, Adam 0.001 (**never tuned**), first episode at random, seven episodes = 1,400 steps. True dynamics with the chosen planner, 10 runs of the planner's own random numbers.
**Pendulum, SAC (28).** Random start {200, 1,000} x updates per step {1, 4}, to 5,000 steps, 3 runs each, seeds 100 to 102; Adam 0.001 from row 17, where it was tuned. If 4 wins: "the largest number we tried"; no extension.
*Both:* a check every 200 steps from 400. Settings chosen on the 20 first starts of generator 999. Final runs: 10 fresh (seeds 3001 to 3010), checked on the first 20 of **50 new starts** (generator 4242) and scored once at the end on all 50. *Works:* mean return of at least -200 at one check and the next; the step is the first of the two. The number -200 was set after the pilots. *Rule for a setting:* most runs that work; then smallest median step; then fewer gradient steps; then fewer steps ahead.
*Summary:* interquartile mean over runs with a 95% bootstrap interval, intervals of differences; every run drawn; runs that never work counted.
*Time:* gradient steps and network evaluations are counted first. Then one run of each alone in its process, checks left out. Seconds may support only "several times more", and only if every run of one arm lies above every run of the other.
*Sentences.* (a) fewer real steps and more computing: "it paid with computing for real steps". (b) fewer of both: say so, "on this small task, with these programs". (c) learned model never works but true dynamics do: "the learned model is what fails". (d) true dynamics fail: the planner is at fault and the learned model is not judged. (e) learned model close to true dynamics, SAC better in the end: "the limit here is the planner, not the model". (f) an interval that holds 0: "not settled in our ten runs". (g) SAC does not work by 5,000 steps in more than half of its runs: "not by 5,000 steps", never "SAC fails"; row 17's saved runs reached -180 at 4,000.
The caption of the race says that this task favours the model.

**Not part of the 60 minutes** (no learning race): the ensemble with 10 seeds, about a minute, and the exact programs.
**First test:** our copy of `many_sac.py` with updates per step at 1 must reproduce a saved row 17 run exactly.

**Amendments, written before the first pendulum run (25 December).** (1) One check of the planner on 20 starts cost 10 to 13 seconds on the busy machine, not 5. So the network now uses ReLU in place of the pilots' SiLU (cheaper), a *tuning* run of either arm stops as soon as it works (the rule for choosing needs only that step), and the parts may lend each other minutes; the total of 60 stays hard. (2) The control with the true equations is run with three sets of the planner's random numbers, not ten. (3) The maze tuning was started twice for four arms: the first start stopped at once on a programming error, before any result. Tuning at the gate had finished when the pendulum programs were written.

## 14. Design review: how each required change is resolved
| # | Resolution (where) |
|---|---|
| 1 Bound | Range of reward + gamma V(next); prints 0.20, 1.0, 2.0; says that it covers a fixed policy and the best values (section 5, `drift.py`) |
| 2 Forgotten ending | The rule is printed: stays at F and is paid every move, 9.27; paid only on entering again, 4.75 (section 8, `maze.py`) |
| 3 Corrected false line | 10 moves, one push, 18 moves: 29 in place of 16 on the same evening (section 6, lab 3, `maze.py`) |
| 4 Averages | "half of the promise" is said to come from the equal spreads (section 6) |
| 5 Dyna's headline | Section 1 opens with repeating updates; replay in the same table and drawing; the approved sentence; three things with their places |
| 6 Maze runs | section 13 above |
| 7 Race | section 13 above |
| 8 Computing time | counted work first; single runs timed alone; time per decision as a row (section 11) |
| 9 Favourable task | in the caption of the race |
| 10 Ensemble | 10 seeds printed; reason given instead of a finding; 0.027 for three shut pushes (section 7) |
| 11 Pilot sentence | not on the page |
| 12 Sources | references list as allowed; rechecked numbers in review.md |
| 13 Small faults | watering can; "in N steps" beside "never good"; counts of imagined moves in the planner table |
| Symbols | pull, N_try, err, eps_model, cont_t |

## 15. Stage 2 results (25 December 2026)
**Minutes used** (processor time in the result files): maze 9.4; learned model 21.8 (tuning 6.6, finals 14.7, alone 0.5); SAC 16.1 (tuning 4.2, finals 8.7, alone 3.2); together 47.3. Not in the files: the true equations 0.4, `look_ahead.py`, the repeat of ten saved SAC runs, `missing_lines.py` and one shown run of `pendulum_model.py`, by estimate 5 to 7 minutes more. The hard limit of 60 was kept, but the learned model went over its own 17 and used minutes that SAC had left (amendment 1).

**Maze, solid hedge.** Main question: wait of the notebook over wait of the pile with 50 updates 0.56 [0.52, 0.75]; shorter in 42 runs, longer in 1, equal in 57 (checks every 100 steps). Sentence used: "drawing evenly over lines helped here; the notebook knew nothing more". Never good in 10,000 steps: 31 of 100 with real moves only, 6 and 6 with 50 updates, the same six runs, all on the 28-move detour.
**Gate, p = 0.1.** Share of the best value: last result 0.813, counts 0.902, pile 0.862; counts minus last 0.089 [0.037, 0.145]. Sentence used: "a notebook that keeps the chances did better", limited on the page to this measure, because the counts missed the best way in more runs (31 against 23). `missing_lines.py`, written after that result was seen, looks into the 27 of the 31 notebooks with more than 1,000 pushes: the chance is right (0.089 to 0.110), and 1 to 15 of the 16 lines of the best way were never written.
**Gate, p = 0.7.** A pilot, 8 of 20 never good in both arms.

**Pendulum.** Chosen: model (200 fitting steps, 20 ahead), SAC (200 random steps, 4 updates, the largest number tried). Works at: model 400, 600 (eight runs), 800; SAC 1,200 (eight runs), 1,600, 2,000; none never. Last score: model after 1,400 steps -154.0 [-155.8, -153.0]; SAC after 5,000 steps -140.9 [-142.8, -140.0]; difference -14.7 to -11.1. True equations with the same planner: -152.1, -152.0, -151.8.
*Sentences used.* (e) "the limit here is the planner, not the model": the learned model is 2 points below the true equations, SAC 11 to 15 above the model. (b) for the computing, with a limit: gradient steps are fewer (600 against 4,000 until it works), imagined moves are more (1.2 million against 0), and only one run of each was timed alone (29 s for 1,400 steps, 191 s for 5,000). The rule "every run above every other" is met only in the trivial sense of one run each, and the page says "in this one timing". Five SAC runs side by side cost 54 s each, checks included, so the order of the seconds depends on the program. (a), (c), (d), (f) and (g) do not apply.

**Deviations.** The report of `race.py` got a line with random pushes and the hand rule on the same 50 starts, after the finals. The planner table (`look_ahead.py`) is one set of random numbers a row and is not part of the race. Two planned drawings became labs; a drawing of the waits was added.

**After closure review round 1 (25 December).** The sentence (b) on computing time is withdrawn: one timing of each learner, over runs of different length, does not carry it, and five SAC runs side by side change the order. The page gives no seconds. Added: `dyna.py fine` (seeds 2001 to 2100, 4,000 steps, a check every 10), about one processor minute. Details: `review.md`, "Corrections".

## 16. Plan after the settings audit (25 December 2026, written before the new runs)
**Known already.** An audit by the coordinator extended two searches that had ended at their edge, with our unchanged programs, and we have read its results. At the gate (tuning seeds) all arms chose a smaller step, 0.03, 0.03 and 0.01; on seeds 2001 to 2100 shares 0.923, 0.955, 0.932, never good 28, 27, 32; on 7001 to 7100 counts minus last 0.058. For SAC (tuning seeds) 8 updates gave 800, 1,000, 2,400 and 16 gave 800, 800, 1,200; on seeds 3001 to 3010 with 16 eight runs worked (600 to 1,200) and two did not. So the new finals on those seeds are not blind. We compute everything again ourselves.

**Gate.** All three arms get step sizes 0.003, 0.01 and 0.03 beside the old 0.1, 0.3 and 1, each with exploration 0.05, 0.1 and 0.2; same tuning seeds, 5,000 steps, same rule (largest mean share over the last 20 checks). If any choice is at 0.003, all arms get 0.001 as well. Finals at the chosen settings on seeds 2001 to 2100 (the table) and, because those were seen, the same three arms on seeds 8001 to 8100, which nobody has run. Both are printed. *Sentences.* Interval of counts minus last above 0 on both sets: "counts did better", with both sizes. Above 0 on one only: "not settled". Never good and never arrives: exact intervals, exact paired p; a difference is claimed only if p < 0.05 on both sets. `missing_lines.py` is run again on the new counts runs; its sentence is rewritten or dropped.

**Race.** SAC gets 8 and 16 updates beside 1 and 4, and 32 as far as the budget goes, all with 200 random steps. By our rule (most runs that work, then the smallest median, then fewer gradient steps) 32 can beat 16 only if all three runs work and at least two of them by step 600. So the run with 32 stops at step 800 if fewer than two have done so. Finals: the chosen setting among those up to 16, ten runs, seeds 3001 to 3010, complete to 5,000 steps, with the last score on 50 starts. If 32 should win on the tuning seeds, its finals do not fit the budget (about 45 minutes); then the race is printed with 16 and the page says that 32 looked better in tuning. The old finals with 4 updates stay beside the new ones as a second row. The learned model is not tuned again: it had four settings, SAC now has more; its choice (200 fitting steps, 20 ahead) also lies at the edge of its small grid, and the page says so.
*Sentences.* Median step of the model below SAC's: "needed fewer real steps", with the interval of the ratio of medians and all steps shown; no "slowest before fastest" unless it holds. Runs that never work are counted openly with an exact interval and enter medians as later than all others. No claim on time.

**Budget** 45 processor minutes: gate about 8, 32 updates about 5, finals about 25.

**Amendment, written after tuning and before any final run with 32 updates.** On the tuning seeds 32 updates gave 1,800, 600, 600: all three work, median 600. By our rule 32 wins, again at the edge. Against a rival whose median is 600 in tuning, a race with 16 would not answer the question "fewer real steps?". So the finals are run with 32 instead: seeds 3001 to 3010, stopped when all have worked or at 2,000 real steps, because 5,000 steps would cost about 45 minutes. This gives the step at which a run works, not a last score at 5,000 steps. The finals with 16 that we had started were stopped after about two minutes without any output. For 16 we use the audit's ten saved runs (same seeds, starts and program; the audit's and our own tuning runs with 8 and 16 are compared first) and compute the summary ourselves. The complete finals with 4 updates stay, with their last score. Nothing above 32 is tried: "the largest number tried, and it won".
*Sentences.* Main comparison: model against SAC with 32, ratio of median steps with a 95% bootstrap interval over runs, runs that do not work by 2,000 steps later than all others. Interval above 1: "needed fewer real steps". Interval holds 1: "not settled against SAC with 32 updates", and the clear advantage is stated only against SAC with 4 updates.

**Results after the audit (25 December 2026).** *Gate.* Chosen: last result 0.03, counts 0.03, pile 0.01, all with exploration 0.1, all inside the grid. Seeds 2001 to 2100: 0.923, 0.955, 0.932; counts minus last 0.032 [0.012, 0.056], minus pile 0.023 [0.012, 0.035]; never good 28, 27, 32. Seeds 8001 to 8100: 0.913, 0.953, 0.929; 0.041 [0.022, 0.063] and 0.025 [0.009, 0.040]; never good 29, 28, 35. "Counts did better" holds on both sets. No claim on failures. `missing_lines.py`: in all 27 failed counts runs the chance is right (0.088 to 0.108) and at least one of the 16 lines is missing.
*Race.* SAC with 32 updates (chosen, the largest tried) works at 400 (three runs), 600, 800, 1,000, 1,200, 1,400, 1,400, 1,800; median 900; ratio to the model 1.5 [0.7, 2.3]. The interval holds 1, so by the sentence fixed above the comparison is **not settled**. "Needed fewer real steps" is withdrawn as a general claim; it holds against 4 updates (2.0 [2.0, 2.3]) and 16 updates (1.5, lower end 1.3). Seen only afterwards: three of the runs with 32 updates fall below -200 again after working, none of the model's.
*Minutes* (processor time, from the result files and the process list): gate 6.0, `missing_lines.py` about 1, tuning with 8, 16 and 32 updates 14.9, stopped finals 2.5, finals with 32 updates 15.7; together about 40 of 45.

**After closure review round 3 (25 December 2026).** Added `dyna.py slower` (step size 0.01, seeds 2001 to 2100, everything else as chosen), about 1.2 processor minutes; the reviewer's result was known before. With 50 updates never good 0 of 100 for notebook and pile in place of 6; waits 84 and 146, ratio 0.57 [0.52, 0.76]; real moves only 6,436, never good 25. So the failures are no longer called a danger of repeating as such.
