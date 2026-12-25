# Value Iteration & Policy Iteration: stage 1 design

Topic id `value-iteration-policy-iteration`, module Reinforcement Learning, first section, level foundation. Written 24 December 2026; sources opened that day. The catalogue holds a title only and there is no topic note, so the scope is the author's proposal inside row 2 of the brief. Port 7502, build dir `dist-vipi`, file `value-iteration.jsx`, programs `public/learn-code/value-iteration/`, CSS prefix `vip-`.

Title: keep. The designs of lesson 1 and lesson 3 appeared while this one was being finished; lesson 1's was read in full, lesson 3's searched for shared matters, and the handovers below agree with both. Symbols follow rl-terms.md.

## 1. Goal, main idea, opening

**Goal:** the learner can turn a known model into a good policy by either method, prove why each works, say what a stopped run guarantees, and choose a method by the work it needs.

**Main idea:** two operations, repeated. *Evaluate*: make the numbers agree with the policy. *Improve*: make the policy greedy for the numbers. The methods differ only in how much evaluating is done before the next improvement.

**Opening story (plain visible paragraph):** Cash or contract. An offer: 10 now, or 0.11 every day for ever, with gamma = 0.99. A program improves its guesses sweep by sweep and stops when no number moves by 0.02 or more. It stops after 171 sweeps and says "take the cash". The contract is worth 0.11 / 0.01 = 11. Nothing in the code is wrong. So what did "the numbers have stopped moving" really tell us? Section 6 answers it.

The world is a three-state family used by Littman, Dean and Kaelbling (1995, figure 2) and by Feinberg and Huang (2013); our numbers. Credited on the page.

**Running example:** the courier grid of rl-terms.md, from section 2 on. Lesson 1 shows the grid and its optimal values; here it is only the board on which the two methods run, starting from the policy "always right".

## 2. Scope and overlap

| Matter | Decision |
|---|---|
| Returns, v, q, Bellman equations, backward recursion over a fixed horizon | MDPs, Bellman Equations & Dynamic Programming (planned) owns them. One-line recalls. Handover agreed with its design: it finds v_* on the grid by solving all 262,144 policies and by a linear program, and leaves the improvement step, iteration and the proof of uniqueness to us. One link back: with V_0 = 0, sweep k of value iteration gives its v_h with h = k hours left, now with gamma. |
| Learning without the model | Monte Carlo & TD (planned). The ending names what is missing: p. |
| Dynamic programming in general, memo tables | Dynamic Programming: States, Transitions & Optimization (published), linked. |
| Bellman-Ford and Dijkstra | Shortest Paths lesson (published), linked: value iteration with sure moves and gamma = 1 is Bellman-Ford's relaxing of all edges. One sentence. |
| Heaps | Heaps lesson (published), linked at prioritised sweeping. |
| Solving linear systems, conditioning | Matrix Decompositions; Conditioning, Stability (published), linked. |
| Approximate values, sampling, Dyna | rows 3, 10, 22. The loss bound of section 6 holds for ANY guess V and is what those lessons may link to. |
| Linear programming form | Owned by lesson 1 (its section 8). One sentence on the link with policy iteration. |
| Newton's method | Deeper paragraph after the one-state picture. |
| Average reward | Not covered, named. |

## 3. Prerequisites (exact titles)

1. MDPs, Bellman Equations & Dynamic Programming (planned, being written)
2. Random Variables, Expectation & Covariance (published)

Helpful, linked at use: Dynamic Programming, Shortest Paths, Heaps, Matrix Decompositions, Conditioning & Stability, Stochastic Processes. All six are in the manifest.

**Assumed of lesson 1:** v_pi, q_pi, v_*, q_*; both Bellman equations; gamma; the greedy action from q; the courier grid; that an optimal policy can be found among fixed (deterministic) policies. Lesson 1 states the last point and cites it. Section 4 here gives the argument for finite worlds with gamma < 1: policy iteration ends at a fixed policy that no other beats; policies that choose by chance are covered in the deeper part.

**Bridge:** "You can write down the equation the best values satisfy. The max in it stops us from solving it as a linear system, and trying all 262,144 policies of a nine-cell grid is no plan for a larger one. Two simple operations, repeated, get there in three solves."

## 4. Outline and concept ladder

| Section | Needs | Adds | Leads on by asking |
|---|---|---|---|
| Opening | value of a stream of rewards | the wrong answer after 171 sweeps | What does each sweep do? |
| 1. Two questions about a policy | v_pi, greedy action | Evaluate and improve, on two cells of the grid by hand. What must be known: p and r. | How do we get v_pi? |
| 2. Evaluate: how good is this policy? | Bellman equation for v_pi | A linear system, solved directly; or repeated backups B_pi. "Always right" is worth -9.86 at the start. | Which arrows should change? |
| 3. Improve: change every arrow that looks better | q_pi | Greedy step. At (1,2) up is worth 2.04 against -9.32. Six arrows change. | Six changes at once, each judged as if the rest stayed. Is that safe? |
| 4. Why improvement is safe | order of numbers, averages keep order | The proof as a staircase (below). When nothing improves, the policy is optimal. Policy iteration: at most as many rounds as policies. | Each round needs a full evaluation. Must it be finished? |
| 5. Value iteration: improve after every sweep | 2 to 4 | One backup with a max, B_*. The one-state picture: a staircase against tangent jumps. Contraction proof. | It never finishes. When may we stop? |
| 6. When to stop, and what the answer is worth | contraction | From "small change" to a bound on the loss of the policy. The opening case explained. | The bound divides by 1 - gamma. And gamma = 1? |
| 7. No discount, and ties | 4, 6 | Which undiscounted tasks still work; a policy that stays for ever; ties that make policy iteration loop. | Both methods now work. Which one costs less? |
| 8. The price: sweeps are not work | 2, 5, 6 | Cost of a sweep, of a solve; shorter evaluation in between; measured comparison. | Must every state be swept each time? |
| 9. Any order will do | contraction one state at a time | In-place backups, order, a queue by size of change; generalised policy iteration as the pattern behind later lessons. | What if p is unknown, or the states are too many? |
| 10. What this needs | all | A table of p, all states. Links to lessons 3 and 10. Practice follows. | |

**First-pass route (unmarked):** opening, 1, 2, 3, 4 (staircase), 5 (one-state picture and contraction), 6 (rule and opening case), 7 (the two traps), 8 (table and rule of choice), 9 first half, 10.
**Marked deeper:** the same argument for policies that choose by chance (4); policy iteration is never behind value iteration (5); Newton view (5); span bound proof (6); all-policies-end case (7); worst-case results (8); prioritised sweeping (9); linear program (10).

### Points to settle, and how

**A. Improvement theorem (section 4).** Statement: gamma < 1, finite states, q_pi(s, pi'(s)) >= v_pi(s) in every state; then v_pi' >= v_pi in every state.
Proof as a story: let u_n be the value of "follow the new policy for n steps, then the old one for ever".
1. u_0 = v_pi. u_1(s) = q_pi(s, pi'(s)), so u_1 >= u_0. This is all we checked.
2. One more new step: u_{n+1} = B_pi' u_n. An average of larger numbers is larger. So u_1 >= u_0 gives u_2 >= u_1, and so on.
3. After n steps the old policy matters by at most gamma^n times a fixed number, so u_n goes to v_pi'. A rising row ends above its start.
Traced at the start cell of the grid, old = always right, new = the improved arrows: -9.86, -7.20, -3.00, -1.73, -0.93, -0.59, -0.15, 0.12, ... 0.48.
Then: a strictly better first step anywhere gives a strictly better value there; if no action is better anywhere, v_pi satisfies the optimality equation, which has one solution, so pi is optimal. Each round is strictly better somewhere and never worse, so no policy returns; there are finitely many. A reader sees that "judged as if the rest stayed" was enough because of step 2.
Order problem solved: "one solution" is proved in section 5 by contraction. Section 4 therefore ends with "no better action in any state" and a direct argument: if no first step helps, B_pi'' v_pi <= v_pi for every policy pi'', and the same staircase runs downwards, so no policy beats pi. No forward reference needed.

**B. Contraction (section 5).** Two guesses V and U, differing by at most c in any state (max distance).
1. Averages: two averages with the same weights differ by at most c. Times gamma: at most gamma c. So each q moves by at most gamma c.
2. Best of several: if every number in a list moves by at most x, the largest moves by at most x. (Lift every entry by x: the largest rises by x. That list covers the other one. Swap the roles.)
3. So the distance after a backup is at most gamma c. Start one guess at v_*, which does not move: the error shrinks by gamma or more per sweep. Two solutions would have to be closer than they are, so there is only one.
Existence: from policy iteration's stopping point (A), so nothing is borrowed. The general fixed-point theorem is named afterwards.
Drawn with three states and two actions, numbers visible.

**C. Stopping rule (section 6).** V_{k+1} = B_* V_k; policy pi = the actions chosen in that sweep; largest change c = max |V_{k+1} - V_k|.
- Values: max |v_* - V_{k+1}| <= gamma c / (1 - gamma). Reason: later changes are at most gamma c, gamma^2 c, ...; add them.
- Policy: loss = max over s of v_*(s) - v_pi(s) <= 2 gamma c / (1 - gamma). Reason: v_* is at most one such distance from V_{k+1}; v_pi too, because V_{k+1} is also one backup with pi's own actions. Two distances.
- Same bound for a fresh greedy step on V_{k+1} (Puterman's form). The page uses one form in text, code and lab: the actions of the last sweep.
- Tighter, deeper: with the signed changes d(s), loss <= gamma/(1 - gamma) (max d - min d). Reason: v_* and v_pi both lie between V_{k+1} + gamma/(1-gamma) min d and + gamma/(1-gamma) max d. End states count with d = 0.
- For any guess V whose error is at most e: loss <= 2 gamma e / (1 - gamma) (Singh and Yee). This one needs e, which nobody knows; ours needs only the change.
- To have loss <= tol: stop when c <= tol (1 - gamma) / (2 gamma). Common mistake: using tol itself.
- What it is not: a statement that the policy is wrong until then. On the grid, ties go to the first action in the order up, down, left, right among those within 1e-9 of the best. The sweep's own actions then lose 10.64, 6.25, 4.04 and 0 in sweeps 1 to 4, while in sweep 4 the span bound says 26.9 and the largest-change bound 40.6. From sweep 5 on no cell has a tie. The loss CAN rise from one sweep to the next, but the grid does not show it (section 15).
- Opening case at sweep 171: change 0.0199, true loss 1, bounds 3.94 (largest change) and 1.97 (span). The greedy choice turns after sweep 238; the span bound first falls below 1 at sweep 239. So the bound is nearly reached here and cannot be much improved in general.
- Policy iteration's stop ("no action is better") is exact up to rounding: no bound needed.

**D. gamma = 1 (section 7).** Two ways out, stated with conditions:
- A fixed number of steps: lesson 1.
- An end state. A policy is *proper* if it reaches the end with probability 1 from every state. Conditions of Bertsekas and Tsitsiklis: at least one proper policy; every improper policy has value minus infinity in at least one state. Then v_* is the only solution, value iteration reaches it from any start, and policy iteration works if it starts from a proper policy. No general rate and no simple bound from the change. If all policies are proper, several backups together shrink distances (deeper).
- Our grid meets them, since each move costs 1: "always left" never ends. Its linear system has no solution. From "always up" policy iteration takes 5 evaluations, from "always right" 4. The best arrows are the same as with gamma = 0.9; the values are not (start 3.09 against 0.62).
- **Trap:** one state; "stay" pays 0, "leave" pays 1 and ends. The equation v = max(v, 1) holds for every v >= 1. From V = 5 value iteration never moves. At the true value 1 both actions tie, and the greedy policy "stay" earns 0. So a greedy policy for the exact v_* can be worthless when gamma = 1. With gamma = 0.9 staying is worth 0.9 and the trap closes.

**E. Ties (section 7).** Value: harmless for gamma < 1; every action that reaches the maximum of q_* is optimal, and any mix of them. Program: "stop when the arrows no longer change" can loop. Our three-state world with gamma = 0.9 and exact solving loops for ever between two equally good policies through rounding in the last digit (found by a random search, 16 of 4,000 worlds). Repair: keep the old action unless another is better by more than a small margin; margin 1e-9 stops it after 2 rounds. Exact comparison on the grid, no ties: smallest gap between best and second action 0.71. Sutton and Barto's draft names the same bug.

**F. Work, not sweeps (section 8).** Cost of one sweep: read every possible next state of every action, S x A x (next states). Evaluation sweep: 1/A of that. Direct solve: about S^3 / 3 multiply-adds for a full matrix; far fewer when few next states exist and they lie near each other. Two things decide:
1. How many sweeps value iteration needs under the SAME promise. Under the largest-change rule, about log(1/tol(1-gamma)) / (1 - gamma). Under the span rule, only as many as the world needs to forget where it began.
2. How dear a solve is: depends on how the states are wired.
Rule of choice: written from the two-by-two experiment, see "Result for the design reviewer". The first draft of it was not supported and is withdrawn.

### The one-state picture (section 5)

One state, three jobs: pay 5, go on with chance 0.2; pay 3, chance 0.7; pay 1.2, chance 0.95. gamma = 0.95. Each job is a line: pay + gamma x chance x V. The backup is the upper edge of the three lines. Value iteration walks a staircase between this edge and the diagonal: 0, 5, 6.33, 7.21, ... 42 sweeps until the change is below 0.01. Policy iteration follows the current line to the diagonal: 6.17, 8.96, 12.31. Null case gamma = 0.5: the first job is best and both arrive at once. This is the textbook picture (Bertsekas), redrawn by us.

### Policy iteration is never behind (deeper, section 5)

v_{pi_{k+1}} >= B_* v_{pi_k}, so after k rounds its error is at most gamma^k times the first error, the same promise as value iteration. Started from the same values, it never needs more rounds for the same error; the price per round is section 8.

## 5. Foundational drawings

1. **Offer** (opening): three states, arrows with pay.
2. **One backup** (1): one cell of the grid, its actions, three landing cells with 0.8, 0.1, 0.1, and the sum.
3. **Policy iteration on the grid** (3): three boards: always right; after one round; after two. Arrows and values, changed arrows marked.
4. **Staircase of the proof** (4): the row u_0, u_1, ... at the start cell; beside it a strip "new steps | old steps" that grows.
5. **Contraction** (5): two guesses over three states, their gap bars before and after a backup.
6. **One-state picture** (5): lines, diagonal, staircase, tangent jumps. Also a lab.
7. **What the bound covers** (6): a number line with V_{k+1}, and the interval that must hold both v_* and v_pi.
8. **Two traps** (7): stay or leave; two equal shops.
9. **Two orders** (9): a corridor of six cells to an exit, backed up from the far end and from the exit: 7 sweeps against 2 (the last one only checks).
10. **Two lines** (9): generalised policy iteration, evaluate and improve pulling to one meeting point.

Colours: amber = the policy now, blue = values, violet = v_* or the optimal policy, grey = not reached yet; always with label or line style. No green. Labels 12 px or more at 390/32.

## 6. Labs

| | Question | Controls | Opens on |
|---|---|---|---|
| A (3 and 4) | Does improving from any start reach the same policy? | tap a cell to turn its arrow; "Improve once"; reset | always right, values, the number of better actions |
| B (5) | Why does policy iteration need so few rounds? | gamma 0.5 to 0.99; method (staircase or tangent); step | the three jobs at 0.95, both counts to change < 0.01 |
| C (6) | When is it safe to stop? | gamma 0.9 to 0.995; stop when change is below (log slider); world (offer, grid) | the opening case: change, bound, true loss, choice |

Lesson 1's lab lets a reader set an arrow and see the values, and leaves out improvement on purpose; Lab A starts from another policy and is about the improvement step. Section 8 has a table and one figure, no lab. A runs in the page with a small linear solve; gamma stays 0.9 there, so no policy is improper. All JavaScript is compared with the programs on every state. No prediction step. Practice numbers must be outside every lab range; checked in stage 2.

## 7. Programs

| File | Does | Time |
|---|---|---|
| `courier_grid.py` | the shared world as arrays and as reset/step; tests | < 1 s |
| `solvers.py` | evaluate (solve, sweeps), improve with margin, policy iteration, value iteration with both stop rules, shorter evaluation, in place | < 1 s |
| `trace_grid.py` | all grid numbers | < 1 s |
| `cash_or_contract.py` | opening case | < 1 s |
| `one_state.py`, `traps.py` | picture; gamma = 1 and ties | < 1 s |
| `check_bounds.py` | bounds on random small worlds, exact answers | seconds |
| `compare_work.py` | section 8, saves every run | 2 to 4 min |

From scratch: all of `solvers.py`; the linear solve is NumPy's (link to the lesson that builds it). Library route: SciPy's sparse solver, run here; pymdptoolbox shown and labelled "not run here" (not installed; status and version to be checked in stage 2). Its documentation source shows that value iteration stops on the span at tol (1 - gamma)/gamma, the same rule as ours, and that policy iteration stops when the argmax policy is unchanged, with a limit of 1,000 rounds. We run our own copy of that second rule on the tie world and do not claim more about the library.

`courier_grid.py` must equal lesson 1's file of that name in its numbers and in its step contract; compare in stage 2 and ship a copy, since each folder must run alone.

Learners change: the margin, the stop rule, the number of evaluation sweeps, the order of states.

## 8. Experiment for section 8

**Seen in the design stage (one run each, tol 0.01, span rule unless said, one thread; times rough):**

| World | gamma | Value iteration: sweeps, reads, time | Policy iteration: rounds, reads, stored numbers of the factors, time |
|---|---|---|---|
| Slippery 40 x 40 grid, one goal | 0.999 | 133; 2.55 M; 0.015 s | 12; 0.23 M; 0.35 M; 0.068 s |
| Random, 1,600 states, 4 actions, 5 next | 0.999 | 22; 0.70 M; 0.005 s | 6; 0.19 M; 4.24 M; 1.46 s |
| same, largest-change rule | 0.999 | 12,008; 384 M; 2.3 s | 6; 1.39 s |
| same, largest-change rule | 0.9999 | 143,152; 4,581 M; 26.5 s | 6; 1.49 s |
| Water tank, 401 levels, 2 actions | 0.9 | 66; 0.16 M; 0.003 s | 2; 0.001 s |
| Water tank | 0.999 | 11,112; 26.7 M; 0.61 s | 15; 0.036 M; 0.027 M; 0.019 s |

Reading: policy iteration needs fewer rounds in every row, yet under the span rule it loses on time in the first two worlds. The largest-change rule makes value iteration look thousands of sweeps worse on the random world than it is.

**To say on the page:** the tank was added because the first two worlds, tried first, never let policy iteration win under the span rule. It was built to forget slowly.

**Fixed now for stage 2:** the same three worlds and sizes; gamma 0.9, 0.99, 0.999, 0.9999; tol 0.01; both stop rules; 0, 5, 20 evaluation sweeps in between, and an exact solve; random world: 10 fresh seeds (101 to 110), the others have no chance in them. Main measure: arithmetic, counted: numbers read in sweeps plus multiply-adds of the factorisation counted from its factors. Second: median time of 5 runs, order shuffled, described as this computer's. Every method must meet the same bound, and each final policy is checked against the exact solution. Unused variants are printed by the program. No rule for "always" is drawn from three worlds.

**Bounds (pilot):** 400 random worlds of 5 states, 12,000 sweeps: loss never above a bound; largest share reached 0.60 (largest change), 0.73 (span). The loss rose from one sweep to the next in 276 of 12,000. (Pilot. The shipped `check_bounds.py`, with the fixed tie rule: 0.55, 0.85 and 111 of 12,000.)

## 9. Practice (eight, graded; answers only in the lesson; each solved by program in stage 2)

1. By hand: evaluate and improve a new two-state world for one round.
2. By hand: two guesses, one backup; how far apart can they be, and are they?
3. Choose the stop value for a promised loss, with another gamma; then say what a colleague's rule really promises.
4. Diagnose: a value table from a program whose stop test looks only at the last state it visits; find the fault from the table and say which states are wrong and why.
5. gamma = 1: three small worlds; which meet the conditions, and what happens in the one that does not?
6. Choose the method: three described worlds with sizes, next states and gamma; justify with counts.
7. Program: a machine that wears out, keep or replace (Howard's kind of problem, own numbers); both methods must agree, with values to match.
8. Prove: given two policies, act in each state as the one with the larger value there; compare the result with both.

Core: 1, 3, 4, 6, 7. **Misconceptions met:** small change means small error; better values mean a better policy; fewer rounds mean less work; greedy for v_* is always optimal; value iteration's middle values belong to some policy; all states must be swept in order.

## 10. Terms and symbols

New, for rl-terms.md: **backup** \mathcal{B}_pi V and \mathcal{B}_* V, always calligraphic with a subscript (many papers write T; T is our final step). B_pi and B_* in this file mean these; **sweep** (every state backed up once); **round** (one evaluate plus improve); **greedy for V**; **change** V_{k+1} - V_k, largest change c, **span** (largest minus smallest); **loss of a policy** max_s (v_* - v_pi); **tol** (Sutton and Barto write theta, which is our policy weight; others epsilon, our exploration chance); **margin** (ties); **proper policy**; k counts sweeps or rounds; m = evaluation sweeps between improvements; S, A as counts only in cost formulas, said there.

## 11. Claim ledger

| Claim | Source read | Limits |
|---|---|---|
| Improvement theorem, policy iteration, tie bug, value iteration and its stopping test, evaluation cut short, asynchronous and generalised policy iteration, efficiency | Sutton and Barto, chapter 4, read in the 2014 draft of the second edition (Stanford course copy). Final edition, 2020 (Drake course copy, part of the chapter): exercise 4.4 checked, it names the tie bug and says the page-80 algorithm may never stop. The authors' own site refused our fetch (certificate) | Other page numbers of the final edition to be checked before citing |
| Loss of a greedy policy for a guess with error e: 2 gamma e/(1 - gamma) | Singh and Yee 1994, preprint (abstract, set-up; the formula itself is damaged in the extracted text); formula read on A. Mahajan's course page (Theorem 29.1) | finite, gamma < 1, exact greedy step |
| Same kind of bound from the Bellman residual, tight for state-action values | Williams and Baird 1993/94: search listing only | reread before citing |
| For a guess Q of the action values: loss <= 2 e / (1 - gamma), without gamma on top; policy iteration rises at least as fast as value iteration | Agarwal and others, theory book, draft at the mirror wangjw6.github.io, lemma 1.11 and the policy iteration lemma next to it | numbering differs between drafts; mention the missing gamma where Q-learning lessons will link |
| Span rule (1 - gamma) tol / gamma | Mahajan's course page (Theorem 18.2); pymdptoolbox source page | our own proof also given |
| Undiscounted conditions, uniqueness, convergence, non-contraction example | Hansen, arXiv 1202.3729, which restates Bertsekas and Tsitsiklis 1991 | the 1991 paper itself could not be fetched (MIT refused) |
| Value iteration can need on the order of 1/(1-gamma) log(1/(1-gamma)) sweeps; policy iteration no slower per round; mixing controls the error-bound version | Littman, Dean and Kaelbling 1995, arXiv 1302.4971 | worst case; the mixing remark quotes Bertsekas 1987 |
| Sweeps to an exactly optimal policy can grow without limit in the rewards; not strongly polynomial | Feinberg and Huang, arXiv 1312.6832 | exact arithmetic, fixed gamma |
| Policy iteration rounds: O(m/(1-gamma) log(1/(1-gamma))), m = number of state-action pairs | Scherrer, arXiv 1306.0386v4, improving Ye 2011 and Hansen and others 2013 | fixed gamma < 1; symbol clash with our m, convert |
| Exponential worst case without discount (total and average reward) | Fearnley, arXiv 1003.3418 | specially built worlds; the discounted case with gamma in the input (Hollanders and others 2012) only as cited by Scherrer |
| Shorter evaluation = modified policy iteration | Puterman and Shin 1978, as described by Littman and others and Sutton and Barto | original not read |
| Policy iteration as Newton's method | review, arXiv 2104.10677, section 4 | the map has corners, so Newton's usual rate does not follow by itself |
| Queue ordered by the size of a possible change | Moore and Atkeson 1993, PDF | there the model is learned |

**Canonical check:** Sutton and Barto chapter 4 in full; missing there and added here: loss bound, contraction proof, work comparison, gamma = 1 conditions. Left out: Jack's car rental and the gambler's problem (linked as further practice). The free theory book by Agarwal, Jiang, Kakade and Sun was read at a mirror (section on the complexity of the two methods); its official address returned 404, so check for the current version before linking.

## 12. Ending links

Monte Carlo & Temporal Difference (TD) Methods (planned): the same two operations when p is unknown. Q-Learning & SARSA (planned): the max backup from samples. DQN (planned): when a table of values is too large; there the contraction argument no longer covers the whole method. Model-Based RL (planned).

## 13. Open points for the design review

1. Lesson 1 calls the time left h and a policy sometimes "rule"; we use h only in the one link and "policy" throughout. Lesson 1 marks the uniqueness proof as ours: confirmed.
2. Is B for the backup acceptable to the whole module?
3. Section 8 rests on one built world for policy iteration's win; it is disclosed. Enough?

Pilot scripts (not for publishing): scratchpad/vipi/pilot.py, check.py, work.py, work2.py, ties.py.

## 14. After the design review: experiment for section 8, fixed before its run (24 December 2026)

Replaces the plan in section 8. Four worlds, two causes: how fast the world forgets, how dear a solve is. All have 1,600 states, 2 actions and 4 next states, so a sweep costs the same everywhere (a few entries fall together at the edges).

- **Cheap solve:** tank, level moves by at most one. **Dear solve:** two random blocks of 800 states. **Slow:** leak 0.0005. **Fast:** leak 0.3. The leak jumps to one fixed level (tank) or into the other block (random). The random world pays 0.5 more in block two, so that the block matters; the tank's paying band, pump cost and jump level are drawn per seed.
- Seeds 101 to 110 in every cell. Seed 1 is used only to test the program and its time. gamma 0.9, 0.99, 0.999, 0.9999; tol 0.01; 0, 5, 20 evaluation sweeps between improvements, or an exact sparse solve; stop on the span, and on the largest change except at 0.9999 (over 100,000 sweeps).
- **Main measure:** multiply-adds = matrix entries read in sweeps + for each solve, the sum over columns of (entries under the diagonal of L) x (entries right of the diagonal of U), plus divisions and the two triangular solves. Second: seconds, one thread, three timed runs of every method per seed with all methods mixed in random order; the median per seed is used and ten worlds give the spread. (First written as one timed run. Changed to three on 24 December before any of seeds 101 to 110 ran, because the jobs share the machine with others. One more change before those runs: each solve is counted straight after it, with the clock stopped, to save memory.)
- Every returned policy is checked against exact values. Memory is measured as the second largest eigenvalue size of the best policy's matrix, first seed, gamma 0.999.
- **Already seen:** the three-world pilot of section 8 and the reviewer's one-seed two-by-two (tank with a 5% reset; blocks with links 0.0005 and 0.3), which showed that a cheap solve decided the winner. So this run is a check of a known picture, not a blind test.
- **Reading fixed now:** "ahead" for a cell and gamma is stated only if at least 9 of 10 seeds agree; otherwise "no clear winner". Exact policy iteration is compared with value iteration AND with the better of the two in-between methods.

## 15. Resolution of the design review, points 2 to 5 and the grid

- **2.** `solve_work` counts multiply-adds from the factors. Checked against the closed count for a full 60 x 60 matrix and a band matrix.
- **3.** The two traces differed because the first four sweeps have exact ties (6, 5, 3 and 1 of the nine cells), which rounding decided. With the raw argmax the losses are 10.64, 8.65, 3.94, 5.61, 0; so **the rise from 3.94 to 5.61 was rounding, and the claim that the grid shows a rising loss is withdrawn.** Fixed rule for programs, page and lab C: first action in the order up, down, left, right within 1e-9 of the best; losses 10.64, 6.25, 4.04, 0. That a loss can rise rests on the 400 random worlds (111 of 12,000 policies in the shipped program, 276 in the pilot; rewards drawn from a continuous distribution, so no ties), and stage 2 prints one small such world.
- **4, 5.** Practices 4 and 8 replaced (section 9).
- **Optional points** taken: section 2 opens with one line on why the system can be solved, linking row 1; each bound is named wherever a number is quoted.
- **Grid:** our arrays equal those of `public/learn-code/mdp/courier_grid.py` as it stood on 24 December 2026: chances identical, expected rewards within 1e-15. We ship a copy of that file and repeat the test when row 1 closes. Row 1 is closed: our copy is byte for byte the final file, and the arrays still agree (chances identical, rewards within 9e-16).

## Result for the design reviewer

Run on 24 December 2026: all four worlds, seeds 101 to 110, 1,120 result rows, none missing. Programs `compare_work.py` and `report_work.py`; raw results in `public/learn-code/value-iteration/work-*.json`. Every returned policy was checked against exact values: largest loss 0.0002, promise 0.01.

**Work** (million multiply-adds, median of 10 seeds, span stop). "In between" is the better of 5 and 20 sweeps, chosen per seed for the comparisons; the table shows the smaller median.

| World | gamma | value iteration | in between | exact policy iteration | exact ahead of value iteration / of in between |
| --- | --- | --- | --- | --- | --- |
| tank, slow | 0.9 | 0.844 | 0.505 | 0.042 | 10 / 10 |
| | 0.99 | 11.2 | 5.92 | 0.161 | 10 / 10 |
| | 0.999 | 95.8 | 50.3 | 0.380 | 10 / 10 |
| | 0.9999 | 287 | 151 | 0.649 | 10 / 10 |
| tank, fast | 0.9 | 0.205 | 0.147 | 0.040 | 10 / 10 |
| | 0.99 | 0.345 | 0.237 | 0.040 | 10 / 10 |
| | 0.999 | 0.435 | 0.281 | 0.040 | 10 / 10 |
| | 0.9999 | 0.512 | 0.294 | 0.040 | 10 / 10 |
| random, slow | 0.9 | 0.755 | 0.461 | 670 | 0 / 0 |
| | 0.99 | 9.88 | 5.22 | 686 | 0 / 0 |
| | 0.999 | 69.3 | 36.3 | 696 | 0 / 0 |
| | 0.9999 | 153 | 80.1 | 704 | 0 / 0 |
| random, fast | 0.9 | 0.166 | 0.192 | 544 | 0 / 0 |
| | 0.99 | 0.243 | 0.237 | 557 | 0 / 0 |
| | 0.999 | 0.294 | 0.237 | 544 | 0 / 0 |
| | 0.9999 | 0.346 | 0.282 | 545 | 0 / 0 |

Exact policy iteration used fewer improvements than value iteration in all 160 comparisons, including the 80 in which it did far more work. So rounds alone say nothing about work.

**What each cause does**

- **The price of a solve and the number of sweeps saved per round decide together.** Exact policy iteration does less work than value iteration when one solve costs less than (sweeps of value iteration - rounds) / solves. One solve costs about 0.015 million in the tank and about 137 million in the random worlds (some 10,700 value-iteration sweeps of 0.0128 million).
- **Forgetting and gamma decide how many sweeps are needed,** and so the size of the gap. Slow worlds: 59 to 66 value-iteration sweeps at 0.9 and 11,930 to 22,460 at 0.9999. Fast worlds: 13 to 16 and 27 to 40. In these four worlds the prices of a solve were so far apart that they decided alone; the size of the gap still varies: in the slow random world exact work falls from about 900 times to 4.6 times that of value iteration.
- **Policy iteration's rounds are not always few.** Slow tank: median 2 at 0.9 and 22 at 0.9999. Random worlds: 5 or 6 throughout.
- **In-between methods beat value iteration on work** in 10 of 10 seeds in both tank worlds and the slow random world. In the fast random world: 1 of 10 at 0.9 (value iteration is ahead there), 8 of 10 at 0.99 (no clear winner), 10 of 10 above.

**Seconds: a second measure, which disagrees with work in places.** One thread, median of three runs per seed, methods mixed. The machine was shared with other jobs, and single cells vary by a factor of up to about 13 between seeds.

- Slow tank, 0.99 and above: exact ahead of both rivals, 10 of 10 (at 0.9999: 0.13 s against 6.3 s and 2.1 s). At 0.9: ahead of value iteration in 9, of in between in only 3, so no clear winner against the latter.
- Fast tank: exact does the least work but is **not** the fastest. In between is faster in 10, 10, 10 and 9 of 10 seeds, by a few milliseconds. Against value iteration: 0 of 10 at 0.9 (value iteration is ahead), then 8, 6 and 9, so a clear lead only at 0.9999. Likely reason, not tested: ordering and building the factorisation costs time that multiply-adds leave out.
- Slow random world: at 0.9999 exact beats value iteration in 10 of 10 (1.8 s against 3.4 s) although it does 4.6 times the work; at 0.999 in 1 of 10. It never beats in between (1.2 s at 0.9999).
- Fast random world: exact is never ahead, about 1.4 to 1.7 s against under 0.01 s.

**The stopping rule matters as much as the method where the world forgets fast.** Fast random world, gamma 0.999, value iteration: 23 sweeps with the span, 12,138 with the largest change. The fast tank shows why: in nine seeds the best values are about 0 far from the paying band and the two rules need 34 and 36 sweeps. In seed 109 the jump lands in the paying band, all values are near 1,000, and the largest change needs 12,200 sweeps against 34. A shift shared by all states keeps the largest change up but leaves the greedy policy alone.

**Rule of choice for section 8, written from this result**

1. Estimate the price of a solve in sweeps and compare solves x price + rounds with the sweeps value iteration needs. Do not compare rounds with sweeps.
2. If a solve is cheap (moves are local, so the factors stay nearly empty) and many sweeps would be needed (slow forgetting and gamma near 1), use exact policy iteration.
3. If a solve is dear (moves go anywhere, so the factors fill up), do some sweeps between improvements instead. Five to twenty did well here; we do not claim a best number.
4. If the world forgets fast, a few dozen sweeps are enough and the simplest method will do. Stop on the span.
5. Between these cases, time both on your own problem: work and seconds can disagree.

**Limits.** One size (1,600 states), 2 actions, 4 next states, one sparse solver with its default ordering, NumPy sweeps, one tolerance, and only two solve costs, about 9,000-fold apart. The turning point is computed from the counts (`price_of_a_solve.py`), not observed in a run. The multiply-add count leaves out finding the ordering and memory traffic. The fast tank is an easy world: exact policy iteration needs one or two solves there. Its win on work says that a solve is cheap, not that the method handles a hard fast world well.

**What was seen before this run:** the three-world pilot of section 8, the reviewer's one-seed two-by-two, and seed 1 of our program (used for testing and timing; its work numbers for the slow random world were read). The picture was expected; this run checks it over ten worlds per cell. Changes after the plan was fixed, both made before seeds 101 to 110 ran: three timed runs instead of one, and each solve is counted straight after it with the clock stopped, to save memory. The seeds were split over ten jobs, but all methods for one world always ran in the same job. The per-seed look at the fast tank and the "in between against value iteration" counts were added after seeing the result.

## 16. As built (stage 2, 24 December 2026)

- **Section 8 verdict, resolved.** (1) The exchange of prices is on the page as arithmetic on counted work, with the other differences named. (2) The claim that forgetting never changes the winner is replaced by the reviewer's sentence and the break-even formula with its table. (3) Rule 1 has that form. (4) Work and seconds are two panels with the same 16 rows, every seed a mark, five rows marked where the winners differ. (5) Both disclosures are repaired. The favour given to "in between" is stated.
- **Programs:** `trace_policy.py`, `trace_values.py`, `cash_or_contract.py`, `one_state.py`, `traps.py`, `check_bounds.py`, `any_order.py`, `price_of_a_solve.py`, `machine.py` (practice 7), `compare_work.py`, `report_work.py`, `solvers.py`, `courier_grid.py`. These names replace those in section 7.
- **Rising loss:** shown in a two-state world (field and market) with sure moves, not in one of the random worlds.
- **Practice:** 1 boat, 2 two guesses, 3 a promise, 4 stop test on the last station only, 5 three worlds without a discount, 6 three planners, 7 machine, 8 two experts. Core: 1, 3, 4, 6, 7.
