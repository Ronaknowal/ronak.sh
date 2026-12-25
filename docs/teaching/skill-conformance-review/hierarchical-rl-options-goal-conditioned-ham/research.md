# Hierarchical RL (Options, Goal-Conditioned, HAM): design (stage 1)

Status: **DESIGN READY, 25 December 2026.** Nothing built. Topic id `hierarchical-rl-options-goal-conditioned-ham`, row 27. Files `hierarchical-rl`, port 7527, build folder dist-hier, CSS prefix `hrl-`. The catalogue holds a title only and there is no topic note, so scope comes from row 27 of rl-brief.md and the research here. Author record, not an independent review.
Pilots used under 10 minutes of processor time. Pilot code and printed output: `<scratchpad>/hier/pilots/` (`fields.py` world; `exact.py`, `waits.py`, `check.py`, `plank.py`, `oc.py` exact; `learn.py`, `goals.py` runs). Source texts: `<scratchpad>/hier/src/`. No pilot needed a browser.

## 1. Learner, question, scope

**Reader.** Knows return, discount, Bellman equations (1), sweeps and their cost (2), n-step targets (3), epsilon-greedy and the junctions (4), given / sampled / computed (5), Q-learning (6), ended against cut (7), replay (10). DDPG and SAC are used in section 10 only and recalled in one sentence.

**Opening (plain visible paragraph, before section 1).** A young sheepdog stands in the corner of a farm with four fields. Hedges divide the fields, and each hedge has one gate. Far away, in another field, is a water trough. The dog can take one step at a time, and it is told "good dog" only at the trough. Wandering step by step, it needs about a thousand steps to get there for the first time. So the handler teaches it whistles: one whistle means "go to that gate". Now a day is a handful of decisions, not twenty. Does the dog learn the way sooner? Sometimes much sooner. Sometimes later, and with whistles alone it may never reach the trough at all. What decides which?

Answered in section 6 and in one sentence near the end: *a whistle helps when it takes the dog to places the task needs and when its value can be reused; it costs when it carries the dog past the place that matters, or when it adds choices without making the way shorter.*

**Main idea.** A larger piece does three separate things: values travel further in one update, exploration goes elsewhere, and the set of plans changes. Each can help or harm alone. So "does hierarchy help?" is always three questions, and they need separate controls.

**Outcomes.** The reader can
1. describe an option by its start, inner policy and ending, and say what happens when the episode ends or is cut inside it;
2. compute the value of a choice that takes a random number of steps, and say why one gamma is wrong;
3. count the work of planning with options, including the work of making them, and give a case where they save nothing;
4. tell apart the best plan overall, the best within a hierarchy, and the plan whose parts are each best alone;
5. write the "whole" update and the "look inside" update, and say which data each can use;
6. design the control that separates better data from the hierarchy itself;
7. state a goal-conditioned value, choose whether reaching the goal ends, and keep both flags right after relabelling;
8. say why hindsight relabelling works in a certain world and compute its error in a random one;
9. explain why an improving lower level spoils the upper level's old data, and what HIRO and HAC do about it;
10. say why the reward alone gives no reason to keep an option, which collapses the papers report, and what a margin changes.

**Title** kept: it names the three parts taught. MAXQ and HAM share section 4.
**Prerequisites** (exact catalogue titles; row strings copied from `reader-order.js` when wiring): MDPs, Bellman Equations & Dynamic Programming; Value Iteration & Policy Iteration; Q-Learning & SARSA; RL Environment Contracts, Termination & Evaluation. Recalled and linked: Monte Carlo & Temporal Difference (TD) Methods; Exploration vs Exploitation (ε-greedy, UCB, Thompson Sampling); On-Policy, Off-Policy & Importance Sampling; DQN & Rainbow Extensions.
**First-pass route:** sections 1 to 3, 5 to 9, 12. Deeper and visible: 4 (best within a hierarchy), 10 (two levels learning together), 11 (learning the options).

### Overlap decisions
| Neighbour | Decision |
|---|---|
| Value iteration (2) | Owns sweeps, "sweeps are not work", any-order backups. We count *choices looked at* and state its result as the honest baseline |
| Monte Carlo and TD (3) | Owns n-step targets. An option's update is an n-step target whose n is chosen by the option: one sentence and a link |
| Exploration (4) | Owns epsilon-greedy and the junctions. We ask a new question: what a longer random piece does to the first arrival |
| Off-policy (5) | Owns given / sampled / computed. We use its test to show why the look-inside update needs no ratio when inner policies are certain |
| Q-learning (6) | Owns the update. Not repeated |
| Contracts (7) | Owns ended / cut. We apply it to an option and to a relabelled row |
| DQN (10) | Owns replay. Backward replay appears as a control in section 6 |
| DDPG (16), SAC (17) | Own continuous actions. HER and HIRO are named as built on them, one link each |
| Reward shaping (18) | Owns payments and novelty. One link: hindsight changes the *question*, a payment changes the *reward* |
| Model-based RL (22) | Owns learned models. Here models of options are given; one closing link |

## 2. Worlds (all invented; the page says so)

### A. The four fields (sections 1 to 8, 10, 11)
124 cells: four fields of 5 rows by 6 columns and four gates. Moves up, down, left, right, certain; a move into a hedge stays. Reward 1 on arriving at the goal, which ends the walk; 0 otherwise. gamma = 0.95. In learning runs a walk is cut after 300 steps.
```
###############
#D.....#......#
#......#......#
#......#......#
#......n......#
#......#......#
####w########e#
#......#......#
#......#......#
#......#..T...#
#......s......#
#......#......#
###############
```
D start, T trough, n w e s gates. **Whistles**: from any cell of a field (and from its other gate) to one of its gates: 8 options. **Two goals, same whistles:** gate s, 15 steps away; the trough, 19 steps away in the middle of a field. This pair is the lesson's contrast: only the place of the goal changes.
**Useless whistles:** "go to the far corner" of each field. **A whistle that knows no gates:** "keep going until the hedge".

### B. The stream (section 9)
The dog stands at the near bank. A wet plank: one step, reaches the far bank with chance 1/2, else the dog is swept to the pond. A bridge: 5 certain steps. Both ends finish the walk.

### C. The handler's notebook (section 10)
Rows of the form "whistled for the gate; dog arrived or not", written while the dog was still learning.

## 3. Points to settle: what the page will say, with numbers

### 3.1 An option (section 1)
An option is a triple: where it may start, I_o; what it does, pi_o(a|s); and the chance that it ends on arriving in s, beta_o(s). *This beta_o has nothing to do with the behaviour policy beta(a|s) of the off-policy lesson; the subscript marks it.* A single move is an option that ends after one step. Sutton and Barto's book writes the pair without a start set and lets its function give the chance to *continue at a rate*; the page says so once. In our fields every inner policy is certain and beta_o is 0 or 1.
A state plus "which option is running" is what the dog needs to know. The state alone is not enough inside an option.

### 3.2 Value of a choice that takes time (section 2)
Q(s,o) = E[ R_1 + gamma R_2 + ... + gamma^{k-1} R_k + gamma^k V(S_k) ], k random.
Hand case, gamma 0.9 for easy arithmetic: a whistle takes 3 or 5 steps, chance 1/2 each; each step costs 1; the gate is worth 10.
| | 3 steps | 5 steps | mean |
|---|---|---|---|
| costs, discounted | -2.71 | -4.0951 | **-3.40255** |
| discount on what follows | 0.729 | 0.59049 | **0.659745** |

Value -3.40255 + 10 * 0.659745 = **3.1949**. With one gamma only: -4 + 9 = 5. With gamma to the mean time: 0.6561, not 0.6597, because the mean of a power is not the power of the mean.
**Ends and cuts.** Three events, three rules:
| What happened after k steps | Value added |
|---|---|
| the walk ended (terminated) | nothing. An end of the walk also ends the option |
| the option ended, walk goes on | gamma^k max over all choices at the last cell |
| the walk was cut (truncated) while the option ran | gamma^k Q(last cell, **same option**): the option had not finished, so the dog was not free to choose |

The third row is our derivation from Q's meaning; no source read states it. For a whistle that would have been dropped anyway, max is also defensible only if interruption is allowed (3.4).

### 3.3 Planning (section 3; `exact.py`)
Work = sweeps times choices per sweep. Values start at 0.
| Choices | to the trough | to gate s |
|---|---|---|
| moves | 19 x 492 = 9,348 | 18 x 492 = 8,856 |
| moves and gates | 6 x 738 = **4,428** | 3 x 738 = **2,214** |
| gates only | value 0 at D; 119 of 123 cells never find it | 3 x 246 = **738**, and still the best plan |
| moves and corners (useless) | 19 x 615 = 11,685 | 17 x 614 = 10,438 |
| moves, values start at 1 | 8,856 | 8,364 |
| moves and gates, values start at 1 | **13,284** | **12,546** |

Moves with gates give exactly the values of moves alone (largest gap 0).
Readings: (a) same whistles, one goal reachable and one not; (b) from zero, good whistles cut the work to a half or a quarter; (c) from hopeful values they save no sweep and cost half as much again; (d) useless whistles only cost.
**Honest baseline.** These are full sweeps. In a good order (backwards from the goal, value-iteration lesson) moves alone need one visit per cell, and no whistle beats that. And the whistles must be made first: 248 cells of inner plan. That is paid once and pays back only over several goals.

### 3.4 Best within a hierarchy (section 4)
Three words, one start cell, row 3 column 5 (steps to the trough):
| Plan | Steps |
|---|---|
| best overall, and best among all plans through gates | **15** |
| each part best on its own: "leave this field by the nearest gate" | **17** (gate n is 3 away, w is 4) |
| best among plans that must call at the tree in every field they cross | **19** |

The nearest-gate rule costs 2 extra steps from 5 of the 30 cells of the first field. From D itself, the tree rule needs 21 steps where 19 are possible.
- *Hierarchical optimum*: best of all plans the structure allows. *Recursive optimum*: each part best without asking what comes after. Dietterich defines both. Best overall >= hierarchical >= recursive.
- **HAM**: partial programs with four kinds of machine state: act, call, choose, stop. Learning happens at the choice points only; the reduced problem is a semi-MDP and its best plan is the best plan *consistent with the machine*.
- **MAXQ**: splits the value of a part into "what this part earns" and "what is left to earn after it" (the completion function). Parts that do not ask who called them can be shared and can ignore irrelevant detail. That is why MAXQ accepts the weaker, recursive optimum. The price is the 17 above. A pseudo-reward at a part's exits can repair it, if one already knows the exits' values.
- **Interruption.** Plan: at a gate call the tree, elsewhere call the next gate. Keeping every command: 21 steps. Asking again after each step, and dropping a command once another is worth more: 19. Sutton, Precup and Singh prove that this never makes a plan worse. Asking every step also gives up the saving in decisions.

### 3.5 Two ways to learn an option's value (section 5)
- **Whole**: wait until the option stops, then one update with its k rewards. Works for an option you cannot look into. Uses only options that were run.
- **Look inside**: after *every* step, update every option whose inner policy would have done the same move:
  target = r + gamma [ (1 - beta_o(z)) Q(z,o) + beta_o(z) max Q(z,.) ], and r alone if the walk ended. If the walk was only cut, the same formula with the last cell. It learns about options that were never called. Theorem (Sutton, Precup, Singh): converges for options with a certain inner policy when every move keeps being tried everywhere. No ratio is needed because the option's move is *given* by the match, and what follows is *computed* (off-policy lesson, section 9).

### 3.6 First arrival (section 6; exact, `waits.py`)
Mean steps to the first arrival from D when every choice is random and the walk is never cut:
| Random choices among | trough | gate s |
|---|---|---|
| moves | **1,075** | 895 |
| moves and gates | **2,518** | **43** |
| moves and "keep going" | 1,157 | 439 |
| moves and corners | 20,891 | 15,907 |

Whistles are 21 times faster to a gate and 2.3 times *slower* to the trough: each whistle takes the dog out of the field where it was getting close. Of all 123 cells as goals, gates are faster for 56. With the walk cut at 300 steps the numbers are 1,411 against 43 (gate s) and 2,233 against 2,702 (trough), and gates are faster for 60 cells. The cut must be printed next to every such number.

### 3.7 Learning runs (section 6; **pilot, tuning seeds only**)
Two questions kept apart: *who chooses the steps* and *which values are learned*. Step size 1 (nothing is random). Solved: at a check every 100 steps, the greedy path from D arrives within 10% of the shortest. 30 runs, 30,000 steps, epsilon 0.6 for the trough and 0.3 for the gate. Median steps to solved, runs unsolved:
| Steps chosen among | Values learned for | trough | gate s |
|---|---|---|---|
| moves | moves | 20,250 (5) | 7,850 (0) |
| moves | moves and gates, looking inside | 20,500 (6) | 8,000 (0) |
| moves and gates | moves | 6,650 (0) | 900 (0) |
| moves and gates | moves and gates, looking inside | 6,750 (0) | 900 (0) |
| moves and gates | moves and gates, whole | 5,750 (0) | 200 (0) |
| moves and "keep going" | moves | 12,150 (0) | 11,050 (0) |
| moves, replayed backwards at the end | moves | 3,700 (6) | 2,400 (4) |
| moves and gates, replayed backwards | moves | 2,350 (0) | 200 (0) |

Corners: no run of 20 reached either goal in 30,000 steps.
**What this shows.** Nearly all the gain comes from the steps the whistles choose. A learner with *no* option values, fed with those steps, is as fast. Looking inside adds nothing visible here, because it carries a value back one cell per visit, as moves do. The whole update adds one long jump; backward replay gives as much without any option value.
**What it does not show.** One world, certain moves, given options. No interval yet. The best epsilon for the trough stood at the edge of the grid.
**Two points to explain on the page.** (a) The first arrival at the trough is *not* faster with whistles (median 2,058 against 2,242 with the cut), yet the solution is three times faster. Whistles hurt the search inside the last field but help every later walk to come back to it. We state this as the likely reading, not as separated. (b) Moves with backward replay leaves 4 to 6 of 30 runs on a path that is too long; cause not studied.

### 3.8 Any cell as a goal (section 7)
Q(s,a;g): the value of a move when g is the goal. One table for all goals here, one network with g as an extra input elsewhere.
**Is reaching the goal an end?** Our choice: yes, reward 1, value after it 0. HER's paper: reward -1 a step and 0 at the goal, no end, value always added. If the dog can stay at the goal, the two are the same task on another scale:
v_minus = (v_ours - 1) / (1 - gamma).
From D to the trough: 0.3972 and -12.06. Same best moves. They differ when the dog cannot stay, or when a value is wrongly cut to 0 at the goal under the second choice. State the choice and keep to it.
**A step teaches about every goal.** Moves do not depend on the goal, only the reward and the end do. So every step may be used for every goal.
Pilot (`goals.py`; random start and goal, walks cut at 50, 40,000 steps; share of all start and goal pairs that arrive within 50 steps; medians of 5 runs):
| Goals used for each step | updates a step | 5,000 | 20,000 | 40,000 steps |
|---|---|---|---|---|
| its own only | 1 | 0.01 | 0.05 | 0.10 |
| its own, five times | 5 | 0.01 | 0.05 | 0.10 |
| own and 4 random cells | 5 | 0.02 | 0.14 | 0.32 |
| own and 4 cells reached later | 4.7 | 0.15 | 0.31 | 0.44 |
| all 123 | 123 | 0.93 after about 2,000 steps (3 runs) | | |

Epsilon 0.1, 0.5 and 1 give almost the same rows. "Five times" is the control for *more updates*: it gains nothing. "Later" beats "random" early, because its goals were certainly reached. The last row is only possible in a table.
This also is the control that separates data from hierarchy: there is no hierarchy in this table at all.

### 3.9 Relabelling (section 8)
The dog was sent to the trough and ended at the oak. For "go to the trough" the walk says nothing. For "go to the oak" it is a success. Relabel: same moves, new goal, and **recompute the reward and the end flag for the new goal**. A cut stays a cut. A row whose start is already the new goal is dropped. The learner must be off-policy, because the move was chosen for another goal.
HER: goals drawn from what was reached later in the same walk; about 4 extra goals a step worked best in its robot tasks, more than 8 did worse.

### 3.10 When luck is relabelled (section 9; exact, `plank.py`)
Plank 1/2 in one step, bridge certain and worth 0.95^4 = 0.8145. With m extra goals per step, taken from what was reached later:
estimate of the plank = p(1+m) / (1+mp).
| m | 0 | 1 | 2 | 3 | 4 | 8 |
|---|---|---|---|---|---|---|
| estimate | 0.5 | 0.667 | 0.75 | 0.8 | **0.833** | 0.9 |

Reason: the crossings that worked are copied for the goal "far bank"; the falls are copied for "pond". The far-bank table hears of successes more often than they happen. At m = 4 the dog prefers the plank.
Q-learning, step size 1/n, 40 runs of 4,000 walks: with m = 4 the plank is believed worth 0.832 and **95% of runs take it**; its true worth is 0.516 on average for those agents' choices, against 0.815 for the bridge. With 4 *random* goals: 0.497, no run takes it. With m = 1: 0.674, wrong but harmless here.
**Rule.** For one-step targets, relabelling is safe if the next state is certain, or if the new goal is chosen without looking at what followed. Otherwise rows are picked by their outcome. More data does not help. USHER proves the bias and repairs it with weights. HER's paper used simulated robots and, in the parts read, does not discuss this.

### 3.11 Two levels learning at once (section 10)
The handler learns "whistle for gate n is worth so much" from rows made by an *earlier* dog. 100 old rows with a dog that obeyed 0.2 of the time and 20 new rows at 0.9: average 0.317, truth today 0.9. For the handler the dog is part of the world, so the world changed.
| Repair | What it does | Its own price |
|---|---|---|
| use new rows only | true but wasteful | few rows |
| write down where the dog *went* as if that had been the whistle (HAC's hindsight action) | rows look like those of a dog that always obeys: 1.0 | too hopeful: the error of 3.10. HAC adds tests of real whistles |
| write down the whistle for which *today's* dog would have made the same moves (HIRO) | row fits today's dog | approximate: best of 10 candidates in the paper |

**Feudal** idea (Dayan and Hinton, known here through the FeUdal Networks paper): the manager sets goals and the worker is paid for meeting them, not for the outside reward. FeUdal Networks: goals are directions in a learned space, over c steps, and its worker also gets part of the outside reward. HIRO: goals are wanted changes of the state itself. In HIRO's own ablation, leaving the correction out can still do well; it matters on the two harder tasks.

### 3.12 Learning the options (section 11)
Option-critic trains inner policies and endings by gradient on the outside reward. Rule for the ending at a cell z: the chance to end goes **up** when the running option is worth less there than the average choice, Q(z,o) - V(z) < 0, and down when it is worth more.
*Exact argument.* If the next choice takes the best option, V(z) = max Q(z,.), so that difference is never above 0. The ending chance can then only rise or stay. (With some random choice of options, V is an average, so the best option gets a small pull the other way.) Nothing in the reward ever says "keep going". A margin added to the difference (deliberation cost: a price for each switch) lets an option run on while it is within that margin of the best.
*Pilot* `oc.py`: two options, trough, exact values and exact gradients (no samples), option choice 95% greedy, starts at every cell, 400 updates, 3 starting tables (margin 0.01: 1).
| Margin | mean ending chance: start, after 100, after 400 | mean value (best 0.661) |
|---|---|---|
| 0 | 0.50, 0.53, 0.51 | 0.645 |
| 0.01 | 0.50, 0.42, 0.26 | 0.646 |
| 0.05 | 0.50, 0.18 to 0.19, 0.06 to 0.08 | 0.644 to 0.646 |

**So the full shrinking of the papers does not appear here.** Both options soon become nearly as good as each other everywhere; then the difference is about 0 and nothing pulls either way. Our reading, not separated: in the papers, noisy value estimates and long training do the rest. What the pilot does show: the reward gives no reason to keep an option, the length is set by the margin, and the value is the same with short and with long options. The more used option had 59% to 80% of the steps, so no complete takeover either. The page reports the two collapses as findings of the papers and the table as ours.
*Sources.* Bacon and others say themselves that endings tend to shrink options, since moves alone are enough for the best plan, and add a small margin. Harb and others: without a cost the endings soon reach every step in the game they show; with it, options last longer. The other collapse, one option doing everything, is also only prevented by something added.

### 3.13 Where does the benefit come from? (section 6 end, section 12)
Nachum and others (2019), four simulated ant tasks, 5 runs: separate training over longer times from exploration over longer times, and give each to an agent without a hierarchy. Two flat agents with better exploration, together with multi-step rewards, mostly match the hierarchical one, with one exception each. Their reading: mostly exploration. Their limits: few designs, few tasks, transfer to new tasks not tested. Jong, Hester and Stone (2008) found the same direction in small rooms: replay alone matched found options, a hopeful start removed the effect, and options offered everywhere pulled the walker back to the doors. Our 3.6 and 3.7 are a small case of both. **What stays**: reuse over many goals, planning with ready parts, and shrinking what must be learned. We do not test transfer and say so.

## 4. Concept ladder
C = core, D = deeper but visible.
| # | Section | Needs | Adds | Question that leads on |
|---|---|---|---|---|
| 1 C | A whistle instead of a step | rows 1, 6 | option, three parts; running option as part of the state | what is a whistle worth if it takes time? |
| 2 C | What a whistle is worth | 1, row 7 | reward part, discount part, ends and cuts | does it save work? |
| 3 C | Planning with whistles | 2, row 2 | work count; useless, unreachable, hopeful start; cost of making | if a plan must use whistles, how good can it be? |
| 4 D | The best plan the whistles allow | 3 | three optima, HAM, MAXQ, interruption | who learns the values? |
| 5 C | Two ways to learn a whistle's value | 2, rows 3, 5, 6 | whole, look inside | which of these makes the dog learn sooner? |
| 6 C | Better values or better steps? | 5, rows 4, 10 | first arrival, two-by-two test, backward replay | could every cell be a whistle? |
| 7 C | Any cell can be the goal | 6 | Q(s,a;g), end or not, a step teaches many goals | which goals are worth the work? |
| 8 C | Sent to the trough, ended at the oak | 7 | relabelling, both flags, control for more updates | is it always honest? |
| 9 C | When luck is relabelled | 8 | selection by outcome; the rule | what if the whistler learns too? |
| 10 D | A handler and a dog who both learn | 9 | moving lower level; HIRO, HAC, feudal | can the whistles be learned? |
| 11 D | Letting the whistles grow | 5 | option-critic, no reason to last, margin | when is all this worth it? |
| 12 C | When to decide in larger pieces | all | table for choosing; reading a claim | |

**Misconceptions met:** an option skips the steps in between; one gamma per decision; more options can only help; adding options changes the best value (not if moves stay); "best in the hierarchy" is best; options help because their values travel further; a relabelled row is a free true row; reaching a goal always ends; learned options become skills by themselves.

## 5. Drawings (no green; labels at least 12 px at 390 and 320 wide)
1. The fields with D, both goals, one whistle drawn as a long arrow over its single steps (section 1).
2. Two time lines, 3 and 5 steps, with shrinking weights and the gate at the end (2).
3. Spread of value: which cells know the way after 1, 2, 3 sweeps, moves against moves and gates (3).
4. Three paths from row 3 column 5: 15, 17, 19 (4).
5. One step, and the arrows to all whistles that agree with it (5).
6. First arrival, bars on a log axis, two goals (6). 7. The two-by-two with dots per run (6).
8. One walk, drawn twice: goal trough, goal oak, with reward and end flag under each step (8).
9. Stream: ten crossings sorted into the far-bank table and the pond table (9).
10. Handler above dog, two clocks; an old row and today's dog (10).
11. Mean ending chance over the updates, margin 0, 0.01, 0.05, with the value below (11).
Phone: 3, 4 and 8 become stacked rows; the map stays whole (15 columns, 24 px a cell at 390, 20 at 320).

## 6. Labs (4, no prediction entry)
| Lab | Question | Model | Controls | Live result and null case |
|---|---|---|---|---|
| L1 Time inside a choice (2) | what does the duration do to the value? | exact | two durations, gamma | both parts, value, and the one-gamma value. Null: both durations 1, the two agree |
| L2 Which goals do whistles help? (3, 6) | for which cells is the wait shorter? | exact linear system, 124 cells, in the browser | goal cell by pointer or arrow keys; whistle set (gates, keep going, corners) | mean first arrival with and without, planning work, path. Null: whistles never drawn, ratio 1 |
| L3 Sort the crossings (9) | when does the plank win? | formula of 3.10, and a seeded draw | chance p, extra goals m, later or random | two piles, estimate, true value, choice. Null: p = 1, or random goals |
| L4 Keep or ask again (4) | what does a command cost once it is given? | exact, fields | whistle set; ask every step or keep | steps of the walk, decisions made. Null: gates only, both 19 |

## 7. Programs (shown on the page, each runs alone; NumPy or plain Python)
| | Shows | Time |
|---|---|---|
| P1 `options_plan.py` | world, options, 3.2, 3.3, 3.4 | < 10 s |
| P2 `first_arrival.py` | 3.6 with the cut as an input | < 10 s |
| P3 `whistles.py` | 3.7, two updates, two-by-two | about 4 min for the finals; demo setting < 20 s |
| P4 `goals.py` | 3.8, 3.9 | about 10 min for the finals; demo < 30 s |
| P5 `plank.py` | 3.10 | < 10 s |
| P6 `option_critic_exact.py` | 3.12 | about 1 min |

### Experiments for stage 2 (fixed now, before any final run)
*Seeds.* Used up by pilots: 1 to 30, 1001 to 1030. Tuning: 2001 to 2030. Finals: tables of 3.7, 100 runs from 9001; 3.8, 30 runs from 9201 (each is about 2 s); 3.10, 100 runs from 9401.
*Tuning.* The same grid for every arm: epsilon 0.1, 0.3, 0.6, 0.8, 1.0; step size fixed at 1 because moves are certain. Rule: fewest unsolved runs, then smallest median, then smaller epsilon. A winner at the end of the grid is said on the page. An option begun by epsilon lasts several steps, so the *share of time* spent exploring differs between arms at equal epsilon; it is printed for each arm.
*Report.* Medians with 95% bootstrap intervals over runs; unsolved runs counted and set at the edge; interval of each difference. Floor: random choices. Ceiling: 19 or 15 steps.
*Success numbers.*
| Question | Number | Words for each outcome |
|---|---|---|
| E1 do given gates help? | median steps to solved, moves/moves against gates/both, each goal | ratio at least 2 and interval of the difference without 0: "sooner in this world". Without 0 but below 2: "a little sooner". With 0: "not settled". Wrong side: "later" |
| E2 data or values? | share of E1's gain kept by gates/moves: (moves/moves - gates/moves) / (moves/moves - gates/both) | interval wholly above 0.8: "most of the gain is in the steps". Wholly below 0.5: "the values matter". Else: "both, not separated" |
| E3 does looking inside add? | moves/both minus moves/moves | with 0: "no effect seen", with the interval; never "equal" |
| E4 useless whistles | runs that reach the goal in 30,000 steps | the count k of 100, whatever it is |
| E5 hindsight | share arriving at 20,000 steps: later goals minus own goal five times | interval wholly above 0.1: "helps beyond more updates". Else: as found |
| E6 later against random goals | same share | sign and interval; no claim beyond this map |

*Not separated, and said so:* why whistles help at the trough although the first arrival is no faster.
*Cost.* About 20 minutes of one processor, split by seed; nothing needs a browser. If time runs out, drop "keep going", then the epsilon 1.0 column. Never the two-by-two and never the five-times control.

## 8. Practice (8; own worlds; answers nowhere else on the page)
1. *Kettle (hand).* 2 or 4 minutes, chance 1/2 each, each minute costs 1, tea is worth 6, gamma 0.9. A cold drink now is worth 2. (True 1.729, so the cold drink; one gamma gives 2.4 and the wrong choice.)
2. *Postbox round (hand).* One look-inside update: r = 1, gamma 0.9, ending chance 0.25, Q(z,o) = 4, best 6: 5.05. Then the walk ends there (1), or is only cut there (5.05 again).
3. *Tractor and yard.* Near door 2 steps then 9; far door 4 then 5; a gap in the fence, not in the program, 3 then 4. Name the three optima: 7, 9, 11. Which number does learning at the choice points find?
4. *Kite over the roof.* One throw works with chance 0.2, the ladder is certain and worth 0.5. Estimate after relabelling with 2 and with 4 later goals: 0.429 and 0.556. What would you change?
5. *Find the faults (code).* A replay function that relabels the goal but keeps the old reward and end flag, discounts an option by gamma once, and treats a cut inside an option as an end. One test for each.
6. *Shrink or stay (hand).* Q = 5.0 and 4.8 for two options, next choice takes the best. Which way does each ending chance move with margin 0, 0.1, 0.5?
7. *Read a claim.* "Our two-level agent beats a flat one, 3 seeds." Which three controls would you ask for, and what would each result mean?
8. *Transfer: marching band.* 40 pieces to learn that share turns and halts. When is it worth teaching the turns first? Name one case where it is not.
Hints and solutions stay out of body and labs.

## 9. New symbols, words and worlds (for the design reviewer)
| Symbol or word | Meaning and limits |
|---|---|
| o; I_o, pi_o(a\|s), beta_o(s) | option; start set, inner policy, chance to end on arriving. beta(a\|s) without o stays the behaviour policy |
| k | steps an option took (free letter, used as in 3) |
| Q(s,o) | value of calling o in s |
| Q(s,a;g), g | goal-conditioned value; g a goal. **Clash:** g is a slope in rows 1 and 14. Local to this lesson and said so |
| m | extra goals per step (HER's k; k is taken) |
| `margin` | price or margin on switching, a word, because xi is used in 16 and 17 |
| *whistle* | an option in the story; "option" is used in every rule |
| *whole / look inside* | the two updates (semi-MDP, intra-option) |
| *choices looked at* | sweeps times choices per sweep |
| *later goals, random goals* | HER's "future", and uniform cells |
| HAM, MAXQ, HER, HIRO, HAC, FeUdal | names; each spelled out at first use |
Worlds: sheepdog, four fields and gates, trough, oak, trees, stream with plank and bridge, handler. Practice: kettle, postbox round, tractor and yard, kite, marching band. None was found in the other designs of this module.

## 10. Claim ledger (all opened 25 December 2026; paraphrase only)
| Claim | Source | How much was read |
|---|---|---|
| Options in the book; reward and discount parts; restricted set gives best hierarchical policy | Sutton and Barto, 2020 printing, 17.2 | whole section |
| Triple; episode end ends the option; Theorem 1; rooms with an unreachable goal; no guarantee of less work; interruption theorem; look-inside update and its convergence | Sutton, Precup, Singh 1999, AIJ 112 | in part: 2, 3.1, 3.2, start of 4, 6, start of 7 |
| Two optima, two-exit example, completion function, pseudo-reward, abstraction | Dietterich, cs/9905014 | in part |
| Four machine states, reduced semi-MDP, convergence | Parr and Russell 1997, NIPS 10 | most of the paper |
| Gradients for inner policies and endings; tendency to shrink; margin | Bacon, Harb, Precup, 1609.05140 | in part |
| Endings go to every step without a cost | Harb and others, 1709.04571 | in part; shown there for one game |
| Relabelling, choice of goals, counts 4 and 8, no end at the goal | Andrychowicz and others, 1707.01495v3 | main text, part of the appendix |
| Bias in random worlds, weights | Schramm and others (USHER), 2207.01115 | first half |
| H1 to H4 tests | Nachum and others, 1909.10618v2 | main text, not the appendix |
| Goals as changes of state, relabelling the upper action, ablations | Nachum and others (HIRO), 1805.08296v4 | in part |
| Hindsight actions, subgoal tests | Levy and others (HAC), 1712.00948 | in part |
| Manager and worker, directions, mixed reward | Vezhnevets and others, 1703.01161v2 | in part |
| Options everywhere can slow learning; replay and hopeful start as rivals | Jong, Hester, Stone 2008, AAMAS | almost whole |
| Repeating a random move for a random time | Dabney and others, 2006.01782v1 | first pages; one sentence on the page |
**Not read, so named only through others or left out:** Dayan and Hinton 1993; Kaelbling 1993 (all goals); Schaul and others 2015 (UVFA); Hauskrecht and others 1998; McGovern and Barto 2001; ARCHER. No claim is made about the newest work: it was not searched systematically.

**Links and ending.** Out: Model-Based RL (Dreamer, MuZero, World Models) for learned models; Reward Shaping & Intrinsic Motivation (Curiosity, RND) for payments; DDPG, TD3 & Continuous Action Spaces and SAC (Soft Actor-Critic) & Maximum Entropy RL for the learners under HER and HIRO. The last lines answer the opening and give three questions to ask before adding a level: does it bring the learner to places the task needs; will the parts be used again; can the best plan still be said?

## 11. Open points for the reviewer
1. Letter g for a goal, against its use as a slope in rows 1 and 14. We recommend g with one sentence.
2. The rule for an option cut inside by the end of a walk (3.2, third row) is our derivation. Please check it against row 7.
3. The main finding goes against the usual story: in our fields option *values* add nothing visible, the option's *steps* do. We propose to print this as the centre of section 6.
4. Reaching the goal ends the walk here, unlike HER's paper. Section 7 carries the conversion.
5. Length: 12 sections. If one must go, 10 and 11 can merge into "when the whistles are learned".
6. No network is trained in this lesson. HER, HIRO and option-critic with networks are reported from the papers only, with their run counts. We think this is enough; a small network version of 3.8 would cost about 15 more minutes.
7. Our exact option-critic pilot does **not** show the shrinking the papers report (3.12). We propose to print that. A sampled version could test the reading about noise: about 3 more minutes.
8. The recursive, interruption and first-arrival numbers are exact; the tables of 3.7 and 3.8 are pilots from tuning seeds and will move.
9. Stage 2 needs about 20 minutes of one processor and no browser for its results.

## 12. Stage 2 plan (written 25 December 2026, before any final run; follows the design review)
This replaces the experiment plan in section 7 and changes 3.5 to 3.9, 3.12 and 3.13 where they differ. Sections 10 and 11 of the ladder become one: "When the whistles are learned too". The lesson then has 11 sections and practice.

**What is already seen.** Pilots (seeds 1 to 30, 1001 to 1030) and the reviewer's runs (own code, 30 runs of the same-steps test, 5 runs with older rows) had results before this plan was written. The page says that the direction was known from trial runs and that the numbers come from new seeds.

**Rules for every arm.** 60,000 steps; walk cut after 300; step size 1; table starts at 0. *Tie rule:* while all learned values of a cell are 0, draw among all choices of the arm, whistles included; otherwise the best learned choice, ties drawn at random; with chance epsilon draw among all choices of the arm. *Solved:* at a check every 50 steps, the greedy path from D arrives within 10% of the shortest (20 steps for the trough, 16 for the gate). Unsolved runs count as later than every solved run, are counted, and get the length of their greedy path at the end printed.

| Experiment | Arms | Runs and seeds |
|---|---|---|
| S. Same steps | one stream of random choices among moves and gates per seed. Learners on that stream: moves; moves and gates looking inside; moves and gates, whole; moves with backward replay | 100, seeds 9001 to 9100, both goals |
| A. Own steps | choosers and learners: moves; moves with backward replay; moves and gates, learning moves; the same with backward replay; moves and gates, whole; moves and corners, learning moves; moves and "keep going", learning moves | tuning: epsilon 0.1, 0.3, 0.6, 0.8, 1.0, 30 runs from 2001, every arm; finals: 100 runs from 9001 |
| G. Goals | own goal; own and 4 rows of older walks with their own goals; own and 4 random goals; own and 4 later goals; all goals (10 runs, 5,000 steps, a ceiling) | epsilon 0.1, 0.5, 1.0 on 10 runs from 2101 for every arm; finals: 30 runs from 9201, 40,000 steps |
| P. Plank | later goals m = 0, 1, 3, 4; 4 random goals | 100 runs from 9401, 4,000 walks |
| O. Option-critic, exact | margins 0, 0.01, 0.05 | 3 starting tables, 400 updates. Not a statistical test |
| L. Looking inside | 200 random worlds, 1,500 steps | a check of a proof, not an experiment |

*Tuning rule.* Fewest unsolved runs, then smallest median, then smaller epsilon. For G: largest median share at 20,000 steps, then smaller epsilon. An edge winner is named on the page.
*Summary.* Median over runs, 95% bootstrap interval (10,000 draws over runs). S is paired: median of the differences run by run. A and G are not paired: difference of medians.

**Outcome sentences.**
| Question | If | The page says |
|---|---|---|
| S1 whole against moves, each goal | interval of the paired difference without 0, whole sooner | "On the same steps the whole update solves the task sooner", with difference and ratio |
| | holds 0 | "no difference seen; the data allow anything from A to B steps" |
| | whole later | "later", with the numbers |
| S2 looking inside against moves | must be equal in every run (proved) | "the same check in every run, as it must be". Anything else is a fault in the program: stop |
| S3 replay against whole | interval without 0 | which is sooner and by how much. Holds 0: as S1. In both cases the unsolved counts beside it |
| A1 whistles choose, moves learned, against moves | ratio of medians at least 2 and interval without 0 | "sooner in this world" with ratio. Below 2: "a little sooner". Holds 0: "not settled". Wrong side: "later" |
| A2 share of the gain kept without option values, (moves - gates/moves) / (moves - gates/whole) | above 0.8, interval too | "most of the gain in steps is in the steps", always with the ratio of whole to moves beside it. Interval wholly below 0.5: "the values matter more". Else: "both, not separated" |
| A3 corners | any | "k of 100 runs solved it in 60,000 steps", never "cannot" |
| A4 replay against moves | any | median and unsolved count in one sentence, share solved over time drawn, no cause named |
| G1 later against older rows, 20,000 steps | interval of the difference wholly above 0.1 | "later goals help beyond the number of updates". Else as found |
| G2 later against random | any | sign and interval, "on this map" |
| P1 m = 4 takes the plank, k of 100; m = 3 | any | the counts beside the exact estimates 0.833 and 0.8 |

*Not tested, said on the page:* reuse over many tasks; why whistles help at the trough although the first arrival is no faster; networks.
*Cost.* About 15 minutes of one processor in all. If time runs out, drop "keep going" first.

### 12.1 Tuning (seeds 2001 to 2030; goals 2101 to 2110)

Each entry: median steps to solved / runs not solved. Chosen by the rule above, written before the final runs.

| Goal, arm | 0.1 | 0.3 | 0.6 | 0.8 | 1.0 | chosen |
|---|---|---|---|---|---|---|
| trough, moves | 23,675 / 3 | 23,100 / 3 | 20,575 / 3 | 18,400 / 1 | 15,500 / 0 | 1.0 |
| trough, moves, replay | 5,575 / 9 | 3,625 / 6 | 2,825 / 6 | 2,775 / 0 | 6,675 / 0 | 0.8 |
| trough, gates | 45,150 / 12 | 8,050 / 0 | 5,500 / 0 | 5,950 / 0 | 6,375 / 0 | 0.6 |
| trough, gates, replay | 4,350 / 0 | 2,850 / 0 | 1,875 / 0 | 1,825 / 0 | 1,975 / 0 | 0.8 |
| trough, gates, whole | 21,625 / 2 | 5,400 / 0 | 4,000 / 0 | 4,900 / 0 | 5,475 / 0 | 0.6 |
| trough, keep | 20,125 / 0 | 12,075 / 0 | 11,600 / 0 | 10,775 / 0 | 11,000 / 0 | 0.8 |
| trough, corners | 60,050 / 30 | 60,050 / 30 | 60,050 / 30 | 60,050 / 30 | 60,050 / 30 | 0.1 |
| gate, moves | 7,675 / 0 | 7,625 / 0 | 7,675 / 0 | 5,775 / 0 | 5,100 / 0 | 1.0 |
| gate, moves, replay | 1,175 / 4 | 1,375 / 2 | 1,000 / 2 | 975 / 0 | 1,300 / 0 | 0.8 |
| gate, gates | 825 / 0 | 875 / 0 | 1,000 / 0 | 950 / 0 | 975 / 0 | 0.1 |
| gate, gates, replay | 100 / 0 | 100 / 0 | 100 / 0 | 100 / 0 | 100 / 0 | 0.1 |
| gate, gates, whole | 150 / 0 | 150 / 0 | 150 / 0 | 150 / 0 | 200 / 0 | 0.1 |
| gate, keep | 14,050 / 0 | 10,700 / 0 | 9,625 / 0 | 8,950 / 0 | 9,675 / 0 | 0.8 |
| gate, corners | 60,050 / 30 | 60,050 / 30 | 60,050 / 30 | 60,050 / 30 | 60,050 / 30 | 0.1 |

| Goals arm, median share at 20,000 steps (all: 5,000) | 0.1 | 0.5 | 1.0 | chosen |
|---|---|---|---|---|
| own | 0.0413 | 0.0374 | 0.0447 | 1.0 |
| older | 0.0410 | 0.0428 | 0.0437 | 1.0 |
| random | 0.1370 | 0.1402 | 0.1451 | 1.0 |
| later | 0.3098 | 0.3131 | 0.3170 | 1.0 |
| all | 0.9961 | 0.9975 | 0.9998 | 1.0 |

### 12.2 Results of the final runs against the outcome sentences (25 December 2026)

Numbers: `public/learn-code/hierarchical-rl/whistle_tables.stdout.txt`. Nothing was changed after these runs except one test in `test_hierarchical_rl.py` that asked for a choice that is only likely (4 later goals: 92 of 100 dogs take the plank, not all).

| Question | Found | Sentence used |
|---|---|---|
| S1 trough | whole sooner by 1,800 (1,500 to 2,100) | sooner on the same steps |
| S1 gate | whole sooner by 775 (750 to 850) | the same |
| S2 | same check in 100 of 100 runs, both goals | as it must be |
| S3 | replay sooner than whole by 1,800 (1,500 to 2,350) and 50 (50 to 100); all runs of both solved | sooner; "one of our checks" said for the gate |
| A1 trough, gate | ratio 3.0 (2.6 to 3.4), 6.1 (5.4 to 7.4) | sooner in this world |
| A2 | 0.88 (0.82 to 0.96) and 0.86 (0.84 to 0.89) | most of the gain is in the steps; ratios 1.4 and 5.7 of moves-only values to whole beside it |
| A3 | corners 0 of 100 and 1 of 100 | k of 100 in 60,000 steps |
| A4 | trough 3,800, 3 of 100 not solved, each with a way of 23 steps | median and count together, curve drawn, no cause |
| keep going | trough 1.8 times sooner, gate slower (7,975 against 5,200) although its first arrival is sooner | printed; cause not tested |
| G1 | 26 points (26 to 27) | not a matter of more updates |
| older against own | 20,000 steps: holds 0 (-0.1 to 0.6 points); 40,000: 2 points (1 to 3) | no difference seen at the first, ahead at the second |
| G2 | 17 points (16 to 18), 10 after 40,000 (9 to 11) | on this map |
| P1 | m = 4: 92 of 100; m = 3: 3 of 100 | counts beside 0.833 and 0.8 |
| O | margin 0: 0.50 to 0.53; 0.01: 0.22 to 0.28; 0.05: 0.06 to 0.08; end values within 0.004 | does not shrink here; the margin sets the length |

### 12.3 The 14 required changes of the design review

1. Section 5, "What looking inside cannot do": argument, four conditions, `look_inside.py` (200 random worlds), where it does matter. E3 dropped.
2. The arm with option values uses the whole update.
3. Centre of section 6 as worded in the review; same-steps test with 100 runs, 60,000 steps, paired differences.
4. Ratios stand beside both shares.
5. Backward replay: median and count in one sentence, curve of runs solved, partner is moves without replay, length of each unsolved way printed, no cause named.
6. Control is four rows of older walks, each with its own goal.
7. Table of section 4 has a program column; the order is stated for one program; 19 is the optimum of a poorer one; the trough's field has no tree, and the page says so.
8. Tie rule before the table of own steps, the same in every arm.
9. The rise and fall of the ending chance: the 5% random choice named as the reason a fall is possible; "three starting tables"; the reading marked as not tested.
10. "Exact for the plank, because the walk is over after one step"; other sizes in longer walks; 0.5 and 0.8145 printed as the true values; 0.525 is what the 100 dogs earn on average (92 take the plank; the review's 0.516 came from its own runs).
11. Sources as in 12.4 below. HER: "in the text of the HER paper itself we found no discussion of it". Dayan and Hinton only through FeUdal Networks. Kaelbling and UVFA left out.
12. One dated paragraph: Park and others 2025. OTA was read in part and left out of the page for length.
13. Closing sentence of section 11 is the review's, with one more on the control.
14. Limit 60,000 for all arms; "k of 100"; only the same-steps test is paired.
Overlaps: n-step sentence for the whole update only; one link to Agent57's lesson at the end; relabelled expert actions assigned to imitation learning; HIRO's relabelling in one list entry. Sections 10 and 11 merged. m = 3 stands beside m = 4.

### 12.4 Departures from the design, and sources read in stage 2

- The planned lab "keep the command or ask again" became the drawing of the three ways and one paragraph (21 and 19 steps). Four labs remain.
- Drawings of section 5's design for "spread of values", "first arrival bars" and "handler and dog clocks": the first is the table and lab of section 2, the second the lab of section 6, the third the bars of the notebook.
- Practice 4 uses a chance of 0.12 and a ladder worth 0.35, because the lab can show 0.2.
- Read in part in stage 2: interruption theorem (Sutton, Precup and Singh 1999, Theorem 2), option-critic's termination gradient, HIRO's correction and ablation, USHER's statements on bias, Park and others 2025 (2506.04168v3), Ahn and others 2025 (2505.12737v2).

### 12.5 After closure review, round 1

Added after the final runs and after the review: `goal_order.py` (seeds 9301 to 9310), which takes the goals and the order of the extra updates apart. Its direction was known from the reviewer's runs. Details in `review.md`, "Corrections".
