# Q-Learning & SARSA: stage 1 design

Topic id `q-learning-sarsa`, row 6 of the Reinforcement Learning module, level foundation, depth core. Design only, 24 December 2026: no lesson, lab or published program exists. Port 7506, build folder `dist-qls`, short name `q-learning`, CSS prefix `qls-`. Author record, not an independent review.
The catalogue holds a title only and there is no topic note, so the scope is my proposal inside row 6 of the brief. Title kept.
Pilot code: `<scratchpad>/qls/` (`exact.py`, `learn.py`, `p2.py`, `p3.py`, `mb.py`, `more.py`, `steps.py`). Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, processor, one thread.

## 1. Goal, opening, main idea

**Goal.** The learner can turn experience into a policy with SARSA, expected SARSA and Q-learning; say what each one is learning the value of; score a learner without mixing up two different scores; find and reduce maximisation bias; and say exactly what a convergence theorem promises.

**Opening (plain visible paragraph).** A cart learns to cross a loading quay beside a drop. Two programs get 500 practice trips each and explore the same way. Over the last 100 trips, program A averages about -26 and program B about -50. Then exploration is switched off: A scores -17 in most runs and B scores -13, the best score possible. Which one learned better? (Final numbers come from the fresh runs in section 7.)

**Main idea.** All three methods move Q(s, a) towards *reward + value of the next state*. They differ only in how they turn the next state's action values into one number. That choice decides **which policy's value is learned**: the one that keeps exploring, or the one that has stopped.

**The idea that ties the page together.** Write \mathcal{B}_eps for the backup that reads the next state as v_eps(s') = (1 - epsilon) max Q(s', .) + epsilon mean Q(s', .). Its fixed point, **q_eps**, is the best value among policies that give every action at least chance epsilon/K in every state. It is the ordinary q_* of a changed world, in which a random move replaces the chosen one with chance epsilon. At epsilon = 0, \mathcal{B}_eps is row 2's \mathcal{B}_* and q_eps is q_*. Expected SARSA heads for q_eps, SARSA heads for it with extra noise, and Q-learning always heads for q_*.

## 2. Scope and overlap

Read before writing this: the full designs of rows 1, 2, 3 and 5. No design folder existed for rows 4, 7 or 10.

| Matter | Owner | Here |
|---|---|---|
| q_pi, q_*, Bellman equations, greedy from q | MDPs, Bellman Equations & Dynamic Programming (planned) | One-line recall |
| Evaluate and improve, backups \mathcal{B}_pi and \mathcal{B}_*, contraction, generalised policy iteration | Value Iteration & Policy Iteration (planned) | Contraction recalled in one sentence with a link (section 7), not proved. Q-learning is \mathcal{B}_* done with one sample |
| TD error, bootstrapping, target bias, n-step targets, traces, the mask | Monte Carlo & TD (planned) | Its TD(0) update is moved from V to Q. The terminal mask is recalled in one sentence with a link (section 2). Its lesson leaves all action values to us |
| Epsilon-greedy as a rule, regret, better exploration | Exploration vs Exploitation (planned) | One sentence; epsilon-greedy is the only rule used |
| Behaviour and target policy; **why one-step Q-learning needs no ratio** | On-Policy, Off-Policy & Importance Sampling (planned), its section 9 | One recalled sentence with a link (section 3): in one-step Q-learning (S, A) is *given*, S' comes from the world and the next action is *computed*, so no *sampled* action is left to correct. Row 5's test then labels our three targets |
| Expected SARSA | **this lesson introduces it** | Row 5 does not name it. Defined in section 3 |
| step/reset contract, time limits, evaluation protocol | RL Environment Contracts (planned) | The mask is used and tested. A fall is *not* an ending: ours |
| Networks, replay, target networks, Double DQN | DQN & Rainbow (planned) | Named at the end; tabular double Q-learning only |
| Overestimation with a trained actor | DDPG & TD3 (planned) | One link |
| Expected maximum of noisy numbers | no published owner found | Taught here from a two-option case |

**Ours alone:** control from samples, expected SARSA, the cliff world, q_eps, two scores for one learner, maximisation bias, tabular double Q-learning, GLIE.
**Worlds.** The cliff is the main world. The pump (row 5), repair desk (row 3), battery (row 1) and water tank (row 2) are not used.
The courier grid (row 1's `courier_grid.py`, shipped as a copy with a test that the arrays are equal) appears once, for step sizes, because its transitions are random and gamma = 0.9, so the convergence theorems apply word for word. Row 3 uses it for prediction, so the question differs. Row 3 also compares step-size schedules on its repair desk; section 7 here says only what a max adds and links there for the rest.

**Prerequisites (exact titles):** "MDPs, Bellman Equations & Dynamic Programming" (planned); "Value Iteration & Policy Iteration" (planned); "Monte Carlo & Temporal Difference (TD) Methods" (planned); "Random Variables, Expectation & Covariance" (published). Helpful: "Exploration vs Exploitation (ε-greedy, UCB, Thompson Sampling)" (planned); "On-Policy, Off-Policy & Importance Sampling" (planned); "Hypothesis Testing & Confidence Intervals" (published).

## 3. The worked world: the cliff

Sutton and Barto's cliff-walking example (temporal-difference chapter), credited. 4 rows, 12 columns, (row, column) from the top left, both from 0. Start (3,0), goal (3,11), cliff (3,1) to (3,10). Actions up, down, left, right; moves are certain; an edge leaves the cart in place. Each move pays -1. Stepping into the cliff pays -100 and puts the cart back at the start; **the episode goes on**. Only the goal ends it. gamma = 1.

Three roads, named on the page and in every drawing:

| Road | Exploration off | Cart follows the road but makes a random move with chance 0.1 |
|---|---:|---:|
| edge (row 2) | -13 | -51.8 |
| middle (row 1) | -15 | -21.0 |
| top (row 0) | -17 | -22.3 |

Exact, by linear solve. Off its road the cart steers back to it by a fixed rule (`road()` in `exact.py`). Floor: a cart that always moves at random averages about -65,400 per episode (exact; it falls hundreds of times before it arrives). Ceiling: -13 without exploration, **-20.71 with it** (the best epsilon-greedy policy at 0.1). (A greedy policy of q_* scores -50.8 or -51.8 with exploration 0.1, depending on how ties off the road are broken; the page uses only -51.8, the edge road with its fixed steering rule.)

**A finding that changes the usual story.** The standard picture says that SARSA learns the long road along the top. At epsilon = 0.1 the best road for an exploring cart is the *middle* one. Exact best road by epsilon: edge below 0.0076; middle from there to 0.157; top above that (checked to 0.87). Whether SARSA ends on the top or the middle road depends on its step size (section 7). The page shows this and does not say that the book is wrong: its figure reports a learner after 500 episodes, not the limit.

## 4. Concept ladder

C = first-pass route, D = deeper, always visible.

| # | Section | Needs | Adds | Question that leads on |
|---|---|---|---|---|
| Opening | | a return | two programs, two rankings | What is each one learning? |
| 1 C | **Knowing the value of a place does not tell you what to do** | v, q, greedy | From V you need p and r to choose an action; from Q you only compare. One cell of the cliff with four action values. Values are stored for (state, action) | How are they learned from one step? |
| 2 C | **One step, one update: SARSA** | TD(0) (row 3) | S, A, R, S', A'; the update by hand; act epsilon-greedily on the same table, so evaluating and improving happen together. Mask: 0 after the goal, but *not* after a fall | A' was drawn by chance. What if it had been another action? |
| 3 C | **Three ways to read the next state** | 2 | The main drawing: one transition, four next values, three targets. SARSA uses the drawn one, expected SARSA their average under the policy, Q-learning the largest. SARSA's targets average to expected SARSA's | Different targets, so different answers? |
| 4 C, proof D | **What each method is learning the value of** | 3, backups (row 2) | q_* and q_eps; the three roads; the best road changes at 0.0076 and 0.157. D: why q_eps is q_* of a world with random moves mixed in, so no other policy that explores this much beats it | Then how should a learner be scored? |
| 5 C | **Two scores** | 4 | Training return (exploration on, while learning) and evaluation return (exploration off). The opening answered; the experiment; which score to use when | SARSA often ended on the top road, not the middle. Why? |
| 6 C | **Steps, noise and shrinking exploration** | 5 | SARSA's constant step keeps the noise of A' alive: with step 0.3 it ends on the top road, with 0.05 on the middle. Expected SARSA has no such noise here. Shrinking epsilon moves the target itself to q_* | What is truly guaranteed? |
| 7 C, proof D | **What the theorems promise** | 6, contraction (row 2) | Conditions table below. D: the error argument. Step sizes on the courier grid; the one-state example that crawls | Rewards were certain on the cliff. What if they are noisy? |
| 8 C | **The largest of several guesses is too large** | expectation | Two options worth 0, each estimate +1 or -1: the maximum averages 0.5. Then exact curves; then a two-state world against exact values. SARSA with epsilon-greedy has nearly the same bias | Can one table choose and another judge? |
| 9 C | **Double Q-learning** | 8 | Two tables; one chooses, the other gives the value; the error is now at or below zero. When it helps, when it hurts | |
| 10 D | **Looking further than one step** | 2, n-step (row 3) | n-step SARSA; Monte Carlo control as the far end; one fall traced: with n = 1 it changes one entry, with n = 3 three. Why n-step Q-learning needs care (link to row 5) | |
| 11 C | **Choosing, and the usual tools** | all | Table of choice; Gymnasium mapping; where a table stops working | DQN |
| 12 | Practice, further learning, references, readiness, recap | | | |

First-pass route: 1 to 9 and 11 without the parts marked deeper.

### Points settled

**A. Three targets from one drawing (section 3).** Transition: cart at (2,3), moves right, reward -1, lands at (2,4). Q there: up -9, down -101, left -11, right -8 (teaching numbers, not learned ones). epsilon = 0.1, so right has chance 0.925 and each other 0.025.
- Q-learning: -1 + (-8) = -9.
- Expected SARSA: 0.9 x (-8) + 0.1 x (-32.25) = -10.425, target -11.425.
- SARSA: -9 with chance 0.925, but -102 with chance 0.025. Mean -11.425, the same; standard deviation 14.5.
- Row 5's test, applied: SARSA's next action is *sampled*, so it needs a ratio if the actor is not the policy being valued; here they are the same policy. Expected SARSA's and Q-learning's are *computed* (an average, a maximum), so they need none.
- Special cases named on the page: with epsilon = 0 all three agree. Expected SARSA with a greedy target policy *is* Q-learning; its target policy need not be the one that acts.
- Trap: Q-learning and SARSA with a *greedy* actor use the same target, but SARSA has already chosen A' before the update, so a state that returns to itself can make them act differently (an exercise in the book's chapter on temporal-difference learning).

**B. Conditions for convergence (section 7).** All need: finitely many states and actions, a table, rewards with bounded variance, and for each pair (s, a) step sizes alpha_k in [0, 1], where k = N(s, a) counts that pair's updates, whose sum over k is infinite and whose sum of squares is finite. An infinite sum forces every pair to be updated without end. gamma < 1.

| Method | Extra condition | Limit |
|---|---|---|
| Q-learning | none on how actions are chosen, beyond trying every pair without end | q_* |
| SARSA, expected SARSA | GLIE: every action tried without end in every state visited without end, and the policy becomes greedy in the limit | q_*, and the behaviour becomes optimal |
| SARSA or expected SARSA with epsilon fixed | acts epsilon-greedily for ever | q_eps, **not** q_* |
| Double Q-learning | both tables updated without end; which one is chosen independently of the sample | q_* |

- GLIE example from the paper: epsilon = c / N(s) with 0 < c < 1, in a world where every state can be reached from every other. In an episodic task, restarts must supply those visits.
- gamma = 1 with a goal: Watkins and Dayan sketch the extension for Q-learning when an absorbing goal is certain to be reached. The cliff is this case. The page says the table is stated for gamma < 1 and that the courier grid meets it exactly.
- A constant step meets none of this: values keep moving in a band. It is still common practice.
- "Converges" is not "soon". Measured in section 7: 5,000 episodes with shrinking epsilon leave SARSA on the wrong road in every one of 40 runs.
- D, the argument: the error of Q after an update is a mix of the old error and gamma times the largest error, plus noise of mean zero. Steps average the noise out; the contraction of row 2 shrinks the rest. For SARSA one more term appears, the gap between the drawn action's value and the largest, and GLIE sends its expected size to zero. The lemma is stated and cited, not proved.

**C. Step sizes and a warning (section 7).** One state, one action, reward 0, first guess 1, so the truth is 0. With alpha_k = 1/k the k-th update multiplies the guess by 1 - (1 - gamma)/k. At gamma = 0.9 it is 0.59 after 100 updates, 0.37 after 10,000 and 0.24 after a million. With alpha_k = k^-0.7 it is 0.0066 after 10,000. This is the example Even-Dar and Mansour use for their lower bound. There is no noise at all: the average is slow because it never forgets early targets.

**D. Maximisation bias (section 8).** max over a of Q(s', a) estimates the largest *true* value. For estimates that are right on average, the mean of the largest is at least the largest mean. Equal only if one option is always the largest.
- It needs noise. The cliff has certain rewards and moves, so this source is absent there: the null case, and the reason it was not used here.
- Exact, ten options, noise 1 per sample, n samples each, all truly 0: +0.77 (n = 4), +0.34 (20), +0.15 (100).
- One option better by 0.5: n = 4: +0.37; 20: +0.04; 100: 0.00.
- Constant step 0.1 never averages the noise away: with ten options of mean -0.1 the learned maximum settles at **+0.253**. Exact: -0.1 + 1.5388 x sqrt(0.1/1.9); simulated 0.252. With alpha_k = 1/k it reaches 0.008 after 200 samples each.
- A loop multiplies it. Van Hasselt's roulette: after 100,000 rounds with alpha_k = 1/k, every bet valued above $20, truth about -$0.053 a play.
- Not a fault of Q-learning alone. In our two-state world expected SARSA and SARSA also overestimate, because 0.9 of their weight is on the largest guess.

**E. Double Q-learning (section 9).** Table 1 names the action, table 2 values it (and the other way round, by coin). If the two tables' errors are independent, the average is the true value of the *named* action, so it cannot exceed the best. It is exactly right when all options are equal, and too low when a worse option is sometimes named. Same ten options with half the samples per table, one better by 0.5: n = 4: -0.37; 20: -0.23; 100: -0.02. At n = 20 **the single table's error is the smaller one (+0.04)**. The page says both.
Independence is exact for the one-step estimate. In a learning run the tables influence each other through the actions taken and through bootstrapping, so "at or below" is not promised at every moment; van Hasselt proves the limit.
Cost: twice the memory, one update per step.

## 5. Drawings

House colours: black, charcoal, amber, no green. SARSA amber, expected SARSA violet, Q-learning blue, always labelled and with their own line style. Roads differ by row, label and dash. Labels 12 px or more at 390 px with a 32 px font; wide grids recompose.

| Id | § | Drawing | Job |
|---|---|---|---|
| F1 | opening, 1 | The cliff as a map with start, goal and drop | the world |
| F2 | 1 | One cell with a single V beside the same cell in four triangles holding Q | why action values |
| F3 | 2 | Time line S, A, R, S', A' with the updated entry and the read entry marked | anatomy of the update |
| F4 | 3 | **One transition, three targets.** Black dot (s, a), one landing state, four action dots with values. Three copies: one dot lit, all lit by weight, the largest lit with the arc | the canonical backup diagrams |
| F5 | 4 | Three roads, each with its two scores | the choice |
| F6 | 5 | Two panels, same runs: training return per episode; evaluation return as counts by road | two scores |
| F7 | 6 | Step 0.3 and 0.05: where 40 SARSA runs end | noise |
| F8 | 7 | One-state guess falling, alpha_k = 1/k against k^-0.7, log axis | slow averages |
| F9 | 8 | Two options, four equally likely tables, the largest marked in each: 1, 1, 1, -1 | bias by counting |
| F10 | 8 | Two-state world with exact values; the learned value over time against the exact line | bias in a learner |
| F11 | 9 | Two tables, one pointing, one answering | double update |
| F12 | 10 | One fall and the entries it changes for n = 1 and n = 3 | reach |

## 6. Labs (each computes in the page; no prediction step)

| Lab | § and question | Model | Controls | Checked contrast and null case |
|---|---|---|---|---|
| A Read the next state | 3: how do the three targets move when one next value or epsilon changes? | direct arithmetic on F4 | tap a next action and set its value (-120 to 0); epsilon 0 to 1 | Lowering "down" moves SARSA's spread and the expected target, not the max. Null: epsilon = 0, or four equal values: all agree |
| B The best road for an exploring cart | 4: when does the short road stop being the best one? | solves q_eps for all cells live | epsilon 0 to 0.3 (fine steps near 0); cost of a fall -1 to -200 | at -100: changes at 0.0076 and 0.157; at -20: changes between 0.03 and 0.06, and between 0.30 and 0.33 (outside the range); at -1: edge still best at 0.12. Null: epsilon = 0 gives the edge at every cost |
| C Watch them learn | 5 and 6: do the two scores rank the learners the same way? | real tabular runs, seeded | step size; epsilon; new seed | shows both scores for each learner. Null: epsilon = 0, once the table has settled, makes the two scores equal |
| D The largest guess | 8 and 9: when is one table's maximum too high, and two tables' too low? | exact integrals, tabulated and compared with Python | options 1 to 20; samples 2 to 100; lead of the best option 0 to 1 | all equal: single high, double exact. Large lead: single nearly exact, double low. Null: one option, both exact |

A policy that never arrives is shown as "never arrives", not as a number. Lab JavaScript is compared with Python on every control value (A and C on a grid of settings and seeds).

## 7. Programs and experiments

Folder `public/learn-code/q-learning/`, NumPy (SciPy for the integrals), one thread, each file runnable alone.

| File | Does | Time |
|---|---|---|
| `cliff.py` | world as arrays and as reset/step with terminated and truncated; optional step limit; exact q_*, q_eps and policy values | 1 s |
| `td_control.py` | SARSA, expected SARSA, Q-learning, double Q-learning in one loop that differs in one line; prints the hand trace | 1 s |
| `two_scores.py` | the main comparison; saves every run | about 2 min |
| `guarantees.py` | one-state example; courier grid with four step rules; shrinking epsilon | about 5 min |
| `largest_guess.py` | counted, integrated and simulated bias; the two-state world | about 2 min |
| `test_control.py` | below | seconds |

**Tests.** Hand-traced step; a fall returns to the start with terminated false and keeps the next value; the goal gives a target equal to the reward; a cut by the step limit keeps the next value; the mean of SARSA's targets equals expected SARSA's; expected SARSA with a greedy target equals Q-learning update by update; q_eps equals q_* of the changed world; at epsilon = 0 the three *targets* agree; double with one shared table equals Q-learning.

**Ordinary tool.** Gymnasium ships this world as `CliffWalking-v1`: same rewards, a fall returns to the start without ending, the goal ends, actions numbered 0 up, 1 right, 2 down, 3 left (ours: up, down, left, right, so tables must be reordered), and no time limit in its registration. Read on 24 December 2026. Gymnasium is not installed, so that snippet is labelled "not run here". For tables this small people write the loop themselves; no tabular library is presented as standard. Double-check that a learned table is indexed by the same action order: a plausible beginner's bug, used as a sentence.

### Pilot results (seen; seeds 11, 21, 22, 3, 5; not for the page)

500 episodes, epsilon 0.1, 100 runs per cell, Q starts at 0 (too hopeful for every pair, the same for all arms; the page says so):

| Method | step | all 500 | last 100 | final policy: runs ending on -13 / -15 / -17 / longer / never arrives |
|---|---|---:|---:|---|
| SARSA | 0.1 | -51.5 | -22.7 | 0 / 83 / 7 / 0 / 10 |
| SARSA | 0.3 | -36.8 | -24.0 | 0 / 1 / 91 / 0 / 8 |
| SARSA | 0.5 | -36.6 | -26.4 | 0 / 1 / 79 / 5 / 15 |
| SARSA | 0.9 | -60.8 | -69.9 | 0 / 2 / 18 / 22 / 58 |
| expected SARSA | 0.5 | -28.3 | -21.1 | 0 / 100 / 0 / 0 / 0 |
| expected SARSA | 1.0 | -25.5 | -20.6 | 0 / 100 / 0 / 0 / 0 |
| Q-learning | 0.5 | -56.0 | -49.8 | 100 / 0 / 0 / 0 / 0 |
| Q-learning | 0.9 | -54.9 | -50.4 | 100 / 0 / 0 / 0 / 0 |

- **Cause of the top road, tested by changing the step only** (5,000 episodes, 40 runs): step 0.3: 38 of 40 on -17; step 0.05: 39 of 40 on -15. With step alpha_k = k^-0.7, k = N(s, a): 35 of 40 on -15. The exact limit q_eps gives -15.
- **Shrinking epsilon**, min(0.1, 10/episode), 5,000 episodes, step 0.2, 40 runs: Q-learning -13 in 40; expected SARSA -13 in 12 and -15 in 28; SARSA -15 in 21 and -17 in 19. Epsilon passed 0.0076 near episode 1,300. The limit theorem holds; it had not happened yet. This schedule goes by episode, not by N(s), and the step is constant, so it is an illustration, not a test of the theorem. The page says so.
- **Courier grid, Q-learning, random moves, 100 runs, largest error against exact q_*** (median): after 300,000 steps alpha_k = 1/k 0.60; k^-0.7 0.36; constant 0.1 1.64; constant 0.5 4.0. All best moves right in 100%, 100%, 69%, 28% of runs. Exact values agree with rl-terms.md.
- **Two-state world** (10,000 runs, step 0.1, epsilon 0.1, 10 noisy options of mean -0.1, "left" truly worth -0.1 against 0): chance of choosing left near episode 50: Q-learning 84%, SARSA 75%, expected SARSA 67%, double 14%. The floor from exploration alone is 5%. Learned value of left at episode 50: +0.098, +0.076, +0.066, -0.002.
- **Same world with mean +0.1, so left is right:** near episode 50 Q-learning picks it in 94% of runs, double in 30%. The bias happens to help. Shown on the page beside the first case.
- **A second error to keep apart.** With *one* noisy option there is no maximum to be biased, and yet left is valued at -0.168 after 1,000 episodes, below -0.1. Likely cause: a learner stops trying what it thinks is bad, so unlucky guesses are not corrected. Not tested yet. Therefore the size of the bias is measured with left and the options chosen *evenly at random*, and the epsilon-greedy runs only show its effect on choices.

This world has the shape of the book's maximisation-bias example (credited). Mean -0.1, spread 1 and ten options match the settings in a public re-implementation.

### Final runs, fixed now

- Main comparison: 1,000 new independent runs per method from master seed 7506, 500 episodes, epsilon 0.1. Two settings: the shared step 0.5, and each method's best step from the pilot by mean return over all 500 episodes (grid 0.1, 0.2, 0.3, 0.5, 0.7, 0.9, 1.0; SARSA 0.5, expected SARSA 1.0, Q-learning 0.9). SARSA was not run at 1.0 in the pilot: run it on the tuning seed first. Expected SARSA sits at the edge of the grid, which cannot be widened.
- Report: training return averaged over episodes 401 to 500, median over runs, middle half, and a bootstrap interval over runs for each difference; the *exact* expected training return of the last table; evaluation counts by road, with "never arrives" as its own count. Lines at -13 and -20.71; the random floor, about -65,400, is given in words because it would flatten the plot.
- Step-size cause: 200 new runs per step (0.05, 0.3), 5,000 episodes, seed 7507. Shrinking epsilon: 200 new runs, seed 7508.
- Two-state world: 10,000 new runs, seed 7509, both means, plus even choice, plus one test of the "stops trying" cause (one option, even choice against epsilon-greedy).
- Disclose on the page that settings and expected outcomes were seen in pilots with other seeds.
- Total about 12 minutes; no graphics card, no downloads. No real data: the subject is a learner scored against exact answers, and no open episode log is on this machine.

## 8. Practice (answers only inside their own solutions)

1. **Three updates by hand.** New state with three actions, epsilon 0.3, gamma 0.9: all three targets for an ordinary step, a step that ends the task, and a step cut off by a time limit.
2. **Which score?** Two situations: a warehouse robot that stops exploring on delivery, and a recommendation page that never stops. Given a table of two learners, choose, and say what else to ask for.
3. **Find the fault.** A colleague sets the next value to 0 after a fall. What does the value of stepping off the edge become? Does the best road change at epsilon 0.1? At 0.0078? Answers: -100 instead of -113; no (middle in both); yes (middle when done correctly, edge with the fault).
4. **Count the bias.** Three options, each estimate off by +1 or -1. All equal; then one better by 0.5; one table and two. Answers: 0.75 and 0; then 1.0625 against a truth of 0.5, and 0.3125.
5. **Audit four claims of convergence.** Random actor with SARSA; exploration falling like 1/N(s)^2; step sizes 1/(updates made so far in the whole table) with a random actor, which is covered but slow; Q-learning that never explores. Name the condition that fails and what the learner heads for, if anything. (Random actor with SARSA: the value of the random policy.)
6. **Program: separate the actor from the target.** Expected SARSA with one exploration rate for acting and another for the target, on the windy grid (the book's windy-grid example, rules supplied). Check against exact values: -15 from the start with a greedy target, -17.048 with a target that explores at 0.1.
7. **Prove it.** The mean of SARSA's target given (s, a, r, s') equals expected SARSA's, and the variance it adds is gamma squared times the variance of Q(s', A').

Core: 1 to 5. **Leak checks to run in stage 2:** lab B must not offer "a fall ends the episode"; lab D has no plus-or-minus-one noise; the body counts two options only; the body must not discuss SARSA under a random actor; lab A keeps gamma = 1 and four actions. Practice 7 is stated in words in section 3 (the averages agree), so its core is the variance: reword it in stage 2.

**Misconceptions met:** a better training return means a better policy (5); SARSA is the cautious method and Q-learning the bold one, whatever epsilon is (4); SARSA always learns the top road (4, 6); a fall ends the episode (2); Q-learning finds q_* so its behaviour is optimal (5, 7); bias is a fault of Q-learning only (8); double is always more accurate (9); converges means soon (7); epsilon-greedy with a fixed epsilon gives SARSA q_* (7).

## 9. Terms and symbols for rl-terms.md

| Symbol or term | Meaning |
|---|---|
| q_eps, v_eps | best action values and state values among policies that make a random move with chance epsilon; q_eps at 0 is q_* |
| epsilon-greedy | random action (all K equally likely, the best included) with chance epsilon, else a best one |
| Q1, Q2 | the two tables of double Q-learning (paper: Q^A, Q^B; A is an action here) |
| N(s, a), N(s) | counts of updates of the pair and visits to the state, always with an argument (shared table) |
| alpha_k | step size at the k-th update of a pair (shared table) |
| \mathcal{B}_eps | new, local to this lesson: the backup with (1 - epsilon) max + epsilon mean. Fixed point q_eps; \mathcal{B}_0 = \mathcal{B}_* |
| z_t(s, a) | eligibility trace, always with its arguments. Only if section 10 mentions traces |
| target policy | the policy whose value a target uses (row 5's pi) |
| training return | return of an episode played while learning, exploration on ("online return" in papers; row 3 uses "online" for something else) |
| evaluation return | return of the greedy policy read from the table, exploration off: an evaluation episode |
| GLIE | greedy in the limit with infinite exploration |
| edge, middle, top road | the three roads of the cliff |
| maximisation bias | mean of the largest estimate minus the largest true value |

\mathcal{B}_pi and \mathcal{B}_* are used as in row 2. K is the number of actions.

## 10. Claim ledger (all opened 24 December 2026)

| Claim | Source and what was read |
|---|---|
| SARSA and Q-learning updates, control needs action values, name from the five symbols, cliff rules, epsilon 0.1, Q-learning's edge road and lower training return, both optimal if epsilon is reduced | Sutton and Barto, second edition **in progress, 2014-2015 draft** (Stanford course copy), sections 6.4 and 6.5, full text. This draft has no section on expected SARSA or maximisation bias |
| Final edition has 6.6 Expected Sarsa (p. 133) and 6.7 Maximization Bias and Double Learning (p. 134) | contents seen in a search listing only. **Not opened:** the authors' site fails its certificate check, a CMU copy timed out, others were missing or behind a login. Section, figure and exercise numbers must be checked before the page cites them |
| Settings of the cliff figure and of the two-state example (ten options, mean -0.1, spread 1, step 0.1, epsilon 0.1, gamma 1) | S. Zhang's public re-implementation, `chapter06/cliff_walking.py` and `maximization_bias.py`, through a page reader. A secondary source |
| Q-learning converges with probability 1: bounded rewards, step conditions, table, every pair without end; sketch for gamma = 1 with absorbing goals | Watkins and Dayan 1992, Machine Learning 8, author's copy, theorem and section 4 |
| GLIE; theorem 1 (SARSA to q_*); theorem 2 (fixed exploration by rank, epsilon-greedy included, to its own fixed point); epsilon = c/N(s), 0 < c < 1; communicating world; example where the best action depends on exploration | Singh, Jaakkola, Littman, Szepesvari 2000, Machine Learning 38, author's copy, sections 1 to 3.2 read; appendices not read |
| Expected SARSA: same conditions as SARSA, same bias, lower variance; Q-learning as the greedy special case; best step 1 on the cliff; SARSA values diverge for large steps in long runs | van Seijen, van Hasselt, Whiteson, Wiering 2009, sections II to VII. They average 50,000 runs over the first 100 episodes, and 10 runs over 100,000 |
| Single estimator biased up, double at or below (lemma 1), unbiased when all options are equal, algorithm, conditions (theorem 1, proof sketch), roulette and small grid, "not a full solution" | van Hasselt 2010, NeurIPS paper, full text; supplement not read |
| Step 1/t can need a number of steps exponential in 1/(1 - gamma); t^-omega with omega between 1/2 and 1 polynomial; one-state example | Even-Dar and Mansour 2003, JMLR 5, introduction, theorems 2 to 6, section 10 |
| Order of samples for Q-learning: states x actions / ((1 - gamma)^4 error^2) up to logs, when every pair is sampled each round; the gap to the best possible rate is blamed on overestimation | Li and others, arXiv 2102.06548 v4 (17 March 2023), abstract only. One sentence, D |
| Constant step leaves a bias roughly proportional to the step | Zhang and Xie, arXiv 2401.13884 (January 2024), abstract only |
| Updating both tables each step is still being studied | Na and Lee, arXiv 2406.09946 v2 (January 2026), abstract only. Further reading, or omitted |
| SARSA first published as "modified connectionist Q-learning"; the name suggested by Sutton, in a footnote | Rummery and Niranjan 1994, **search listings only**. Open the report before using it, or leave it out |
| Gymnasium cliff: layout, action numbers, rewards, no ending on a fall, slippery option from v1, no time limit registered | official page, `cliffwalking.py` and `envs/__init__.py` on the main branch, through a page reader |
| Its tutorial's tabular agent masks with `terminated` only | "Training an Agent" page, through a page reader |
| Second course treatments | Stanford CS234 lecture 4 slides (text skimmed: SARSA, GLIE, step conditions); Machado, CMPUT 655 class 5 slides (text read for control: expected SARSA may be off-policy, bias arises with greedy and epsilon-greedy targets, Q2 of the named action is right on average *for that action*) |

**Coverage check.** From the canonical chapter: afterstates are left out (one sentence, no owner; propose a note for row 30). The windy grid is used for practice only. Added beyond the chapter: q_eps with its exact road changes, the tested cause of SARSA's road, exact bias sizes, the case where double is worse, and convergence conditions side by side.

## 11. Ending links

DQN & Rainbow Extensions (planned): when a table is too large, and what then breaks. RL Environment Contracts, Termination & Evaluation (planned): scoring learners properly. Offline RL & Conservative Q-Learning (CQL) (planned): a max over actions that nobody tried. DDPG & TD3 (planned): the same bias with a trained actor. No wording about position in a module.
Links other lessons should gain: rows 2, 3 and 5 already plan theirs.

## 12. Design review, 24 December 2026: how each point was resolved

| Point | Resolution |
|---|---|
| 1. The opening hides the failures | "in most runs" in the opening, written after the fresh runs; section 5 gives all counts, "never arrives" included, beside the answer |
| 2. Practice 5, constant step | Replaced by steps 1/(updates made so far in the whole table) with a random actor. The theorem covers it; it is only slow |
| 3. Names of the two scores | *training return* and *evaluation return* in text, labs, drawings and program output. "Online performance" is mentioned once |
| 4. What q_eps is best among | Policies that give every action at least chance epsilon/K in every state (section 4, deeper part). Expected SARSA with fixed epsilon shares SARSA's row |
| q_eps, \mathcal{B}_eps | Approved, with \mathcal{B}_0 = \mathcal{B}_* stated on the page |
| Epsilon-greedy | All K actions, best included; ties at random |
| Section 10 | Kept short, marked deeper, with one sentence on traces for control |
| Optional: -50.8 or -51.8 | The page uses -51.8 for the edge road and explains once that the learned table is worth -50.8, because it steers better off the road |

### Changes made while building

- Practice 7 now asks for the variance only; section 3 states that the averages agree.
- F4 and lab A are one live drawing, so that nothing is drawn twice.
- Double Q-learning was also run on the cliff (not in the design). A first test expected it to find the best road there and failed: see section 9 of the page and `step_noise.py`.
- `follow()` first rounded a table before taking its largest entry. That can call a learned table a circle when two entries differ by less than the rounding. It now compares exact entries. Found while comparing the page's JavaScript with Python, before the final runs.
- Programs added: `many_runs.py` (parallel loop), `step_noise.py`, `noisy_choice.py`, `look_further.py`, `fall_as_ending.py`, `windy_grid.py`.

## 13. Added after the closure review, 24 December 2026

- Sutton and Barto were reread in the 2020 printing (incompleteideas.net/book/RLbook2020.pdf; text copy): 6.4 p. 129, example 6.5 p. 130, 6.5 and example 6.6 pp. 131-132, 6.6 p. 133, 6.7 and example 6.7 pp. 134-136. It replaces the draft everywhere on the page. The drawing marks a "Safer path"; the text says Sarsa learns "the longer but safer path through the upper part of the grid"; the graph of returns runs to 500 episodes.
- Yu and Bertsekas (2013), read in full text for section 1, assumption 1.1, theorem 2.1 and its surroundings: a proper policy reaches the goal with probability 1 from every state; the assumption asks for one proper policy among the stationary deterministic ones, and infinite cost from some state for every improper one. It completes Tsitsiklis (1994), which we know only through this paper.
- Our earlier claim that the cliff satisfies Watkins and Dayan's condition was wrong: they need an ending under every way of acting.
- `causes.py` (seed 7512) tests three causes named on the page. It was written after the reviewer had run a similar test of the first two.
