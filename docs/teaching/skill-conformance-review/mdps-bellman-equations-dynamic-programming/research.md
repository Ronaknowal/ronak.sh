# MDPs, Bellman Equations & Dynamic Programming: design and research record

Topic id `mdps-bellman-equations-dynamic-programming`, row 1 of the Reinforcement Learning module. Sections 1 to 11 are the design of 24 December 2026; section 12 records the review points and section 13 what changed while building. Port 7501, build folder dist-mdp, files `mdp`, CSS prefix `mdp-`. Author record, not an independent review.
The catalogue holds only a title (`individual-design-required`), so the scope below is **my own draft**, taken from the row in rl-brief.md, the one topic note and the research here.
Trial code: `<scratchpad>/mdp-design/` (`final.py` battery world, `grid.py` and `lab.py` courier grid, `sim.py`, `practice.py`). Python 3.12.8, NumPy 2.4.4, SciPy 1.16.2, processor only, each under a minute.

## 1. Scope

**Title** kept. "Dynamic Programming" here means the backward recursion over states; repeated sweeps to a fixed point belong to Value Iteration & Policy Iteration. **Level** foundation, depth core.

**Reader.** Can take expectations and multiply matrices. New to reinforcement learning.

**One-sentence question.** When a choice changes what you can choose next, how do you put a number on it now?

**Opening (plain visible paragraph, before section 1).** A courier has two hours left and a charged battery. Rushing earns 5 this hour, riding easy earns 3. Rushing is better this hour, and yet the better plan starts easy. What number should the courier have compared?

**Main idea.** The value of a choice is what it earns now plus the value of where it leaves you. That sentence, written for every state at once, is the Bellman equation.

**Outcomes**
1. Turn a described task into states, actions, rewards, dynamics, an ending rule and a discount, with the order of events explicit.
2. Decide whether a proposed state is Markov, and repair one that is not.
3. Solve a finite-horizon problem backwards, in code and by hand, and say why the best act may depend on the time left.
4. Compute a return, explain what gamma changes, and say when gamma = 1 is allowed.
5. Compute v and q for a given policy from the Bellman expectation equation, as a linear system, and check it by simulation.
6. State the Bellman optimality equation, read a best policy from q, and say why it is no longer a linear system.
7. Predict and test how a reward or discount change alters the best behaviour.

**Prerequisites (exact titles, all in the manifest).** The catalogue records "Probability Distributions & Bayes' Theorem" and "Vectors, Matrices & Tensor Operations". Propose adding **"Random Variables, Expectation & Covariance"** (conditional expectation is used in every section). Recalled in a sentence with a link, not required: Decision Theory, Risk & Cost-Sensitive Decisions; Stochastic Processes (Markov Chains, Brownian Motion, Poisson); Dynamic Programming: States, Transitions & Optimization.

### Overlap decisions

| Neighbour (published unless marked) | What it already teaches | Decision |
| --- | --- | --- |
| Decision Theory | one-step expected loss, information before a decision, "actions that change future states ... lead to MDPs, which this one-step tree does not solve" (section 7) | Start exactly there. State once that reward is a loss with its sign changed. No threshold or value-of-information theory repeated |
| Stochastic Processes | Markov property (section 2), coarse reports that destroy it, matrix propagation, first-step equations (section 4) | One-sentence reminder and links. New here: an action picks the transition row, and rewards are added. Say that `v = r + gamma P v` is the first-step equation with rewards |
| Dynamic Programming (DSA) | subproblems, state keys, backward tables, evaluation order | Link for the method. New here: chance between the choice and the next subproblem, and a policy instead of a path |
| Shortest Paths | relaxation, negative edges | One sentence: a grid with no slipping is a shortest-path problem |
| Dialogue Systems section 6 | one worked policy from costs and beliefs | It links here as "(planned)"; it should gain a link when this lesson is published |
| Value Iteration & Policy Iteration (planned, 2) | iterating, contraction, stopping, greedy improvement | Not taught. This lesson says v_* exists and is unique, cites it, gets it by two methods that need no iteration theory, and hands over |
| Monte Carlo & TD (planned, 3) | learning values from samples | Simulation appears only as a check on an exact answer |
| RL Environment Contracts (planned, 7) | terminated/truncated, evaluation | One sentence: ending is part of the task, a time limit imposed from outside is not |
| Partial Observability (planned, 9) | belief update, POMDP | One two-hour example with the belief stated as a number; no update formula |
| Reward Shaping (planned, 18); safety module | shaping; misspecification | One lab on how pay per move changes behaviour; link |

Row 5's design uses a pump with good/worn and run/service. My practice and worked worlds avoid that story and its numbers. No other design was present when this was written.

### Topic note disposition (entry of 2026-09-11, information order)

| Request | Decision |
| --- | --- |
| Short horizon with explicit observation, action and reward timing | Included, sections 1 and 2 |
| Enumerate history-dependent policies, then compress with a Markov state | Included: 8 plans for two hours listed in full, counts for three and four, then the recursion (sections 1, 3, 4) |
| Derive the finite Bellman recursion | Included, section 4, with a proof marked deeper |
| Do not repeat a one-step threshold as a sequential policy | Included as the "greedy now" rule, which earns 6.5 against 7 |
| Explain when beliefs must be the state | Included, section 3; the update is left to row 9 |
| Contrast information bought before acting with information revealed afterwards | Included, section 3: 6.8, 7.0, 7.9 |
| The six-item testing example | Linked in one sentence as a one-stage tree, not re-solved: its action does not change any item |

The note stays open until the lesson exists; I will then mark it with section links.

### Coverage against the canonical chapter (Sutton and Barto, chapter 3, read in full text)

| Idea there | Here |
| --- | --- |
| 3.1 interface, p(s', r given s, a), derived r(s,a), agent boundary | sections 2, 3 |
| 3.2 reward hypothesis | section 5, with the 2023 conditions as a deeper paragraph |
| 3.3 and 3.4 returns, episodic and continuing, absorbing state | section 5 |
| 3.5 v, q, Bellman equation, backup diagram, gridworld | section 7 |
| 3.6 optimal values, uniqueness, one-step look-ahead, three assumptions rarely met | sections 8, 10 |
| Exercises on adding a constant (3.15, 3.16) | episodic case in lab 4, continuing case kept for practice |
| 4, iteration | row 2 |
| Not in chapter 3: finite horizon, history-dependent policies, linear program | sections 1, 4 and deeper parts of 4 and 8 |

Skipped with a reason: average reward (one sentence in section 5, no owner in this module), continuous states (rows 10 and 16), generalised or transition-dependent discount (named only).

## 2. The two worked worlds

### A. The courier's battery (new; sections 1 to 5)

Close in spirit to the recycling robot of Sutton and Barto (example 3.3), with our own actions and numbers; the page says so. One step is one hour.

| State, action | Reward | Next state | Expected reward |
| --- | --- | --- | --- |
| charged, easy | 3 | charged 0.8, low 0.2 | 3 |
| charged, rush | 5 | charged 0.3, low 0.7 | 5 |
| low, easy | 0 | charged 0.4, low 0.6 (an easy hour spent partly charging) | 0 |
| low, rush | 5 with 0.4, -5 with 0.6 (stalls) | low | -1 |

The last row is why p(s', r given s, a) is needed as well as r(s, a). Exact values, gamma = 1, h = hours left:

| h | charged: easy / rush | low: easy / rush | v_h(charged), v_h(low) | "greedy now" rule from charged |
| --- | --- | --- | --- | --- |
| 1 | 3 / 5 | 0 / -1 | 5, 0 | 5 |
| 2 | 7 / 6.5 | 2 / -1 | 7, 2 | 6.5 |
| 3 | 9 / 8.5 | 4 / 1 | 9, 4 | 8.35 |
| 4 | 11 / 10.5 | 6 / 3 | 11, 6 | 10.165 |

- Best rule: easy until the last hour, then rush if charged. Each extra hour adds exactly 2.
- Complete contingent plans from charged: 2, 8, 128, 32,768 for 1 to 4 hours, since each action has two outcomes (N_h = 2 N_{h-1}^2). The recursion needs 4 sums per hour.
- **When does the courier see the battery?** Two hours, best possible total: light broken 6.8 (easy, then rush whatever happens); light seen after each hour 7.0; told *before* hour 1 whether a rush would drain the battery, light also working, 7.9 (0.3 x 10 + 0.7 x 7).
- **Same blank light, two histories.** After an easy hour the battery is charged with chance 0.8: rush 3.8 against easy 2.4. After a rush, 0.3: rush 0.8 against easy 0.9. The best act differs, so "blank" is not a sufficient state; the chance is.
- **Discount.** With no last hour, rush-when-charged earns on average 5, 1.5, 1.85, 1.815, ... per hour and easy-when-charged 3, 2.4, 2.16, 2.064, ... (both easy when low). At gamma 0.5: 6.67 against 5.25; at 0.9: 21.10 against 21.56. They tie at exactly gamma = 20/23, about 0.87: v = 3(1 - 0.6g)/((1 - g)(1 - 0.4g)) against 5(1 - 0.6g)/((1 - g)(1 + 0.1g)).

Design history: easy-when-low first returned to charged with certainty. That made the best act alternate (rush, easy, rush, rush) and no discount ever changed it, so the chance was set to 0.4. These are teaching numbers, not measurements.

### B. The courier grid (shared; sections 6 to 9)

Exactly as in rl-terms.md, credited to Russell and Norvig's 4 x 3 world with changed rewards. **Values recomputed three ways, all agreeing with rl-terms.md:** repeated backups; one linear solve for each of the 4^9 = 262,144 deterministic policies, about 1 s; and a linear program (largest gap 9e-16).

Row 0: 3.7775, 5.9010, 8.1095, end. Row 1: 2.0973, wall, 4.2185, end. Row 2: 0.6167, 0.5678, 2.0356, -0.5872. Best moves as in rl-terms.md.

- Exactly **one** of the 262,144 policies is best in every cell at once.
- Hand check at (0,2), right: 0.8 x 9 + 0.1(-1 + 0.9 x 8.1095) + 0.1(-1 + 0.9 x 4.2185) = 8.11.
- "Bottom route": the best policy with one arrow changed, right instead of up at the start. Start value -0.4422 against 0.6167; pit in 12.18% of episodes against 2.72%; mean length 6.20 against 6.36 steps. Changing the start arrow changes no other value, because under these two policies the start can be reached only from itself (checked in P). To show an arrow whose effect spreads, lab 3's text uses (0,2), which every delivery along the top passes through.
- Even random moves: start value -9.25. This is the floor.
- 200,000 simulated episodes per policy: 0.6154 (standard error 0.0055) and -0.4404 (0.0092), consistent with the exact values.
- One clean episode, up, up, right, right, right: rewards -1, -1, -1, -1, 9; returns backwards 9, 7.1, 5.39, 3.851, 2.4659. The average is 0.62, so the value is not the usual outcome.
- Finite horizon on the same grid, gamma 0.9: largest gap to v_* is 2.34 after 5 steps left, 0.052 after 10, 7.6e-6 after 20. Best moves stop changing at 5. Reported as an observation; row 2 explains it.
- **Pay per move** (adding a constant to every reward), gamma 0.9:

| Pay | Behaviour from the start | Pit | Mean steps |
| --- | --- | --- | --- |
| +1.5 or more | keeps moving and never needs to deliver | - | - |
| +1 | safest route, pushes against the wall beside the pit | 0% | 7.68 |
| 0 | small risk | 1.37% | 6.68 |
| -1 | the shared world | 2.72% | 6.36 |
| -6 | the corner cell jumps into the pit | 3.56% | 6.33 |
| -8 | (1,2) also runs at the pit | 18.90% | 5.91 |

Changes occur near +1.1, +0.5, +0.4, +0.2, -0.1, -5.1 and -8.0.

## 3. Conventions

rl-terms.md throughout. **New symbols for the reviewer to add:** h, steps left; v_h, q_h, pi_h, best values and rule with h steps left (h = 0 means finished, v_0 = 0); P_pi and r_pi, the transition matrix and expected rewards once pi is fixed, with rows for non-terminal states only. No capital H for the horizon, because H is entropy. b(charged) is used once, as a belief. The page says once that many papers write R_t or r_t for the reward we call R_{t+1}. States are written as words, never as C and L.

## 4. Concept ladder

C = first-pass route, D = deeper, always visible. Section titles are working titles.

| # | Section | Needs | Adds | Question that leads on |
| --- | --- | --- | --- | --- |
| 1 C | A choice that changes the next choice | expected value (reminder) | the battery world; all 8 two-hour plans; 7 beats 6.5; plans explode with hours | What exactly are the pieces of such a problem? |
| 2 C | The loop: state, action, reward | section 1 | agent, environment, time line S_0 A_0 R_1 S_1; p(s', r given s, a) then r(s, a); policy, deterministic and random; what counts as environment | The policy looked only at the battery. Is that enough? |
| 3 C | What must the state remember? | conditional probability; Markov link | Markov property with an action; blank light; belief as the repair; information before or after the act | If the state is enough, can we avoid listing plans? |
| 4 C, proof D | Work backwards from the last hour | sections 1 to 3 | v_h, q_h, the recursion, best act depends on h; cost; D: no plan using the full history does better | What if there is no last hour? |
| 5 C, end D | A return that never stops adding | geometric series, taught in place | G_t, G_t = R_{t+1} + gamma G_{t+1}, bound max reward/(1 - gamma), episodic, continuing, absorbing end, gamma = 1 only if episodes end for sure; D: gamma as the chance that the work goes on; what the reward hypothesis assumes | Try it on a world with places |
| 6 C | The courier grid | sections 2, 5 | slip fan, tables P[s, a, s'] and R[s, a, s'], ending, one episode with returns | One episode gave 2.47. What should we expect on average? |
| 7 C, solve D | The value of a policy | sections 5, 6 | v_pi, q_pi, derivation of the Bellman expectation equation, backup diagram, (I - gamma P_pi) v = r_pi, simulation check; D: why the matrix can be inverted for gamma below 1 | Which policy is best? |
| 8 C, end D | The value of the best policy | section 7 | v_*, q_*, optimality equation, max makes it non-linear, greedy from q_*, one policy best everywhere, value unique but policy not always; D: linear program | What if the task itself is changed? |
| 9 C | Change the reward, change the behaviour | section 8 | pay per move and gamma; adding a constant matters when episodes can end | |
| 10 C | Before you call it an MDP | all | modelling checklist; known model against learning; size of the state space; liver-transplant timing as a documented use | value and policy iteration; learning from samples |
| 11 | Practice, further learning, references, readiness, recap | | | |

First-pass route: sections 1 to 9 without the parts marked deeper; section 10 as a checklist.

**Derivations written in full**
- *Finite horizon (section 4, D).* Induction on h. Claim: after any history ending in s, no continuation, random ones included, averages more than v_h(s). True at h = 0. For h, any mixed choice averages the numbers r(s, a) + sum of p x (value of the rest); by the claim for h - 1 and the Markov property each is at most q_h(s, a), and an average is at most the largest. Taking that largest act reaches the bound. Needs finite sets, a known horizon, added rewards and a Markov state.
- *Expectation equation (section 7).* Split G_t, average over the action, then over (s', r), then use the Markov property for the rest. Each step is attached to one layer of the backup drawing.
- *Inverse (section 7, D).* If x = gamma P_pi x, the largest |x| is at most gamma times itself, so x = 0.
- *Linear program (section 8, D).* v_* satisfies v(s) >= r(s, a) + gamma sum p v(s') for every act; any v that satisfies all of these is at least v_* everywhere (follow a best policy and unroll); so the smallest such v is v_*.
- Existence of one stationary deterministic policy that is best from every state, for finite sets, bounded rewards and gamma below 1, is stated and cited, not proved. Uniqueness of v_* is proved in Value Iteration & Policy Iteration.

**Misconceptions met:** the biggest immediate reward is best (1); the state is whatever the sensor shows (3); one best act per state whatever the time left (4); a value is the usual return (6, 7); q_pi(s, a) means pi would choose a (7); a constant added to every reward changes nothing (9, and practice for the case where it is true); a discount is only a mathematical convenience (5, 9).

## 5. Foundational drawings

Black, charcoal and amber, no green. Stable hues: charged amber, low blue; delivery amber, pit rose; chance weights as line width with the number printed. All labels 12 px or more at 390 px with a 32 px font; wide pictures stack.

| Id | Section | Drawing | Job |
| --- | --- | --- | --- |
| F1 | 1 | Two-hour tree: square choices, round chances, totals folded back, 7 and 6.5 at the root | the plan and its cost |
| F2 | 2 | Agent and environment loop, unrolled below into S_0 A_0 R_1 S_1 A_1 R_2 S_2 on a time line | canonical picture, reward timing |
| F3 | 2 | Transition graph: two state circles, four action dots, arrows with chance and reward | anatomy of an MDP |
| F4 | 3 | Two histories that reach the same blank light, each with its battery mixture and its two bars | why the light is not a state |
| F5 | 3 | Three time lines with the same choices and the moment the news arrives, 6.8, 7.0, 7.9 | before against after |
| F6 | 6 | Grid as a map, with one move opened into its 0.8 / 0.1 / 0.1 fan | dynamics |
| F7 | 6 | One route with rewards along it and returns filled in from the end | G_t backwards |
| F8 | 7 | Backup diagram for v_pi beside the same cells of the grid with real numbers | the expectation equation |
| F9 | 7 | (I - gamma P_pi) v = r_pi as a 9 x 9 cell picture with one row lit | equation to matrix |
| F10 | 7 | Bar chart of returns for the best and the bottom route, with the mean marked | value is an average |
| F11 | 8 | Grid with v_* and arrows; each cell split into four triangles holding q_* | canonical gridworld view |
| F12 | 8 | Backup diagrams for v_* and q_* side by side, arc marking the max | contrast with F8 |

## 6. Labs (each computes in the page; no prediction step)

| Lab | Place and question | Controls | Shows | Checked contrast and null case |
| --- | --- | --- | --- | --- |
| 1 Hours left | 4: how does the best act depend on the time left and on how fast the battery recovers? | hours left 1 to 6; chance that an easy hour recharges a low battery, 0.1 to 0.9 | backward table drawn as two lanes, chosen acts, the sums behind a selected cell | At 0.4 only the last hour is rushed; at 0.6 the two acts tie with 3 hours left; at 0.7 the best act is rush, easy, rush for 1, 2, 3 hours. Null: the last hour never depends on the chance |
| 2 Fade the future | 5: when does the early money stop winning? | gamma 0 to 0.98 | hourly averages of both rules as bars, each multiplied by gamma^k, with running totals | tie at 20/23; hour 0 never changes |
| 3 Set the arrows | 7: what does one arrow do to the value of every cell? | click a cell, choose its move; start from the bottom route or from random moves (even chances) | v_pi in all nine cells from a live solve; the four-line sum for the selected cell | changing (0,2) moves many cells, changing the start moves only itself *from the bottom or best route* (the page computes which cells moved); null: setting an arrow to the move it already had |
| 4 Pay per move | 9: what does the courier do if moving itself is paid or dearer? | pay +2 to -8 in steps of 0.5; gamma 0.5 to 0.99 | best arrows (all ties drawn), pit chance, mean steps or "need not end" | table in section 2B; null: any pay from -0.5 to -5 gives the same arrows at gamma 0.9 |

Lab 3 deliberately has no "improve" button: improving a rule from its values is row 2's subject.

## 7. Programs

Standard library or NumPy/SciPy; each has its own folder entry, saved output and tests; no training, no data download.

| File | Does | Library route | Time |
| --- | --- | --- | --- |
| `two_hours.py` | lists all 8 plans and all rules by exact fractions, counts plans to 4 hours, compares with the recursion | standard library | under 1 s |
| `hours_left.py` | the general recursion on arrays P[s, a, s'] and r[s, a]; prints the table above | NumPy | under 1 s |
| `courier_grid.py` | builds P and R; `reset(seed)` and `step(action)` with terminated and truncated; self-tests: rows sum to 1, a hand-traced step, simulated frequencies against P | NumPy | seconds |
| `value_of_a_policy.py` | v_pi and q_pi by `numpy.linalg.solve`, then 100,000 episodes with standard errors | NumPy | seconds |
| `best_policy.py` | solves all 262,144 policies, takes the best per cell, checks one policy attains all, checks the optimality equation, then `scipy.optimize.linprog` | SciPy | about 2 s |
| `blank_light.py` | the 6.8, 7.0, 7.9 comparison and the two beliefs | standard library | under 1 s |

There is no single standard package for a table this small; the ordinary tools are a linear solver and a linear-program solver, and the page says so. Terminal states carry value 0 in every target; a test sets a wrong terminal value and must fail. Real data set: none, because the subject is a model and its exact answer; the transplant paper is described, not reproduced.

Evidence limits: every main number is exact or solved to machine precision. Simulation is a check with its standard error, not a claim about a learner. Episodes cap at a high step count only as a guard; the page says so if it is ever reached.

## 8. Practice (answers live only in their own solution)

| # | Task | Skill |
| --- | --- | --- |
| 1 | Shop stock with a delivery on the way: is "stock on the shelf" a state? Repair it | Markov state |
| 2 | Rewards 2, -3, 0, 10: returns at every step for two discounts | returns |
| 3 | A rented field, rich, poor or lost; plant or rest; three seasons left. Fill the table and explain why the last season differs | backward recursion |
| 4 | A four-cell corridor, no slipping, 12 for arriving, 1 per move, gamma 0.8. The value table is too high everywhere. Find the bug: the ending state also keeps the value 12 | terminal value |
| 5 | A task that never ends: add 4 to every reward. What happens to v and to the best policy? Then multiply every reward by 3 instead, and by -1 | derivation |
| 6 | Sell a bicycle within four days: offers 40, 60, 90, waiting costs 3. Write the state, solve it in code, report the lowest offer to accept each day | transfer and coding |

Solutions computed in `practice.py`: (2) gamma 1/2: 1.75, -0.5, 5, 10; gamma 0.8: 4.72, 3.4, 8, 10. (3) plant when rich in all three; poor: rest, rest, plant (planting 1.0 against -3 in the last season; resting 5 against 1.5 and 11.25 against 3.5 before it); values rich 8, 14.25, 19.94. (4) from the cell next to the end outwards: with the bug 20.6, 15.48, 11.384, 8.107; correct 11, 7.8, 5.24, 3.192. (5) every value rises by 4/(1 - gamma), the rule stays. (6) waiting is worth 62.75, 59.5, 53 with 4, 3, 2 days left, so accept only 90, then 60 or 90, then 60 or 90, then anything.
**Leak checks so far:** practice 4 first used 10 for arriving and gamma 0.9, which repeats the worked episode of section 6, so its numbers were changed. Lab 2 and lab 4 cannot reach the settings of any practice. The solution of (5) must not appear in section 9, which covers only tasks that can end.

## 9. Bridges and ending

Opening bridge: Decision Theory chose one action from probabilities and consequences; here the action also decides which choice comes next. Link its section 7. Dynamic Programming solved suffixes with no chance in them.
Ending: Value Iteration & Policy Iteration (planned): how to find v_* without listing policies. Monte Carlo & Temporal Difference (TD) Methods (planned): values when p is unknown. Exploration vs Exploitation (planned): choosing when trying is the only way to learn. RL Environment Contracts (planned): endings and time limits. Partial Observability (planned): updating the belief. No wording about position in a module.
Links other lessons should gain: Decision Theory section 7, Stochastic Processes section 2, Dynamic Programming, Dialogue Systems section 6.

## 10. Claim ledger (all opened 24 December 2026)

| Claim | Source | What was read |
| --- | --- | --- |
| Loop, trajectory order, R_{t+1} convention and that both are common, p(s', r given s, a), Markov property as a restriction on the state, agent boundary | Sutton and Barto, second edition, section 3.1, eq. 3.1 to 3.3, footnote 4 | full text of chapter 3 in a Drake University course copy; the authors' own page failed on its certificate and must be retried for the learner link |
| Reward hypothesis; returns; absorbing state; gamma = 1 only if the sum stays defined | same, 3.2 to 3.4, eq. 3.7 to 3.11 | read |
| Bellman equation; optimality equations; for finite MDPs a unique solution; three assumptions rarely true | same, 3.5 and 3.6, eq. 3.14, 3.15 to 3.20 | read |
| Finite horizon: a deterministic rule that ignores history is best among all rules, everywhere; backward algorithm | L. Janson, Harvard course slides 19 to 23, lucasjanson.fas.harvard.edu/courses/2.pdf | slide text read |
| Discounted: a stationary deterministic policy is best among all non-stationary and randomised ones (theorem 1.7); optimality equations if and only if (1.8); finite horizon (1.9); v_* is the unique solution of the linear program (section 1.5.1) | Agarwal, Jiang, Kakade, Sun, draft of 9 December 2020, mirror wangjw6.github.io | read. The official address returned 404; a 2022 draft exists, so theorem numbers must be rechecked before citing |
| Reward hypothesis holds exactly under the four von Neumann-Morgenstern axioms plus one on time, with a discount that may depend on the transition | Bowling, Martin, Abel, Dabney, arXiv 2212.10420 v3, theorem 4.1 | theorem and discussion read |
| Transplant timing as an MDP with health as the state; the optimal policy is typically a control limit | Alagoz and others, Management Science 50(10), 2004 | abstract only; the page will say no more than the abstract |
| Finite horizon, discount and grid presented for beginners | Berkeley CS 188 notes, page "Markov Decision Processes" | read through a page reader |
| Order of a standard lecture: chain, reward process, decision process | D. Silver, lecture 2 slides, CC BY-NC 4.0 | slide text read, video not watched |
| Gym is unmaintained and Gymnasium replaces it | Farama Foundation announcement | read through a page reader; mentioned once, row 7 owns it |

**Not verified, so not to be claimed yet:** Bellman's 1954 wording (the AMS page refused, the RAND scan has no text): credit the name and year only, no quotation. Russell and Norvig's own reward thresholds: not found, not used. The numbers in the pay table are ours.

## 11. Open points for the design reviewer

1. Two worked worlds. The battery world is small enough to list every plan; the shared grid is not. The switch is announced at section 6 and the courier stays the same.
2. Section 8 finds v_* by listing all policies and by a linear program, so that row 2 can open with "there must be a better way than 262,144 solves". Row 2 should confirm this handover.
3. Lab 3 lets a reader edit a policy and see values; row 2 may want the same grid with an improvement step. Suggest that row 2 owns that step.
4. Add "Random Variables, Expectation & Covariance" to the recorded prerequisites.

## 12. Design review: how each point was resolved (stage 2)

| Point | Resolution |
| --- | --- |
| 1 Practice 5 | "If it can end" is dropped. The second half now asks what multiplying every reward by 3, and by -1, does. The page shows neither, and the solution proves both from the Bellman equation. The never-ending constant is absent from the page and from its misconception list |
| 2 Lab 3 null | The lab compares the nine values before and after each change and names the cells that moved. No fixed sentence about the start |
| 3 Lab 4 ties | Tie order is up, down, left, right with tolerance 1e-9. The page says every tied arrow is drawn and the first is followed. All settings are swept against Python |
| 4 Section 7 | Names the *Markov reward process*. After the inverse argument it adds the gamma = 1 sentence for a policy that ends every episode with probability 1 |
| 5 Policy | Used from section 2 on, in titles, labs and file names |
| Optional | "Each extra hour adds exactly 2" adopted. Section 8 says v_h on the grid comes close to v_*. Practice 6 offers: 40, 60, 90 with chances 0.5, 0.3, 0.2, one a day, waiting costs 3, nothing after day 4. Practice 3: rich/plant earns 8, then rich 0.75 or poor 0.25; rich/rest earns 2, stays rich; poor/plant earns 4 and stays poor, or -2 and the field is lost, each 0.5; poor/rest earns -3, becomes rich; lost earns 0 for ever |

## 13. Changes while building (24 December 2026)

- **AJKS.** The site rltheorybook.github.io serves the draft of 31 January 2022. Read as text: theorems 1.7, 1.8, 1.9 and section 1.3.4 say what the lesson cites them for. This replaces the 2020 draft.
- **Sutton and Barto** is cited as a book without a link: the authors' site fails its certificate check here and the publisher's page answered 403. Chapter 3 of the 2018 edition was read in full in the design stage.
- **Silver's course page** and the **CS 188 page** opened. Its running example is a racing car, not a grid, and the lesson says so. The video of lecture 2 was not watched.
- **Transplant paper:** only the abstract, through search results; the publisher's page answered 403. The lesson says that only the abstract was used.
- `step()` of `courier_grid.py` draws with running totals instead of `rng.choice`, about four times faster. The arrays are unchanged; seeded episodes differ from the first version. The copy in `mc-td` was taken before this change, the one in `q-learning` after it.
- Section 7 compares the *top route* and the *bottom route*. That the top route is the best policy is revealed only in section 8.
- The most common return is 2.47 (37%) on both routes. The design had called the average "not the usual outcome"; the lesson now gives the share.
- `bicycle.py` ships as the solution of practice 6.

## 14. Changes after closure round 1 (24 December 2026)

- **Sutton and Barto** opens over plain http (printing of 2020) and is now linked, with a section for each use. Checked in its text: 1.7, 3.1 (with example 3.3), 3.2 to 3.6. This replaces the note in section 13.
- **Transplant paper:** the abstract was read on the IDEAS page of the journal. It says that the optimal policy "is typically of control-limit type". It names health as the state and quality-adjusted life expectancy as an example of the reward. It does not name the actions or define the term, so the lesson gives the definition as a general one.
- **Russell and Norvig:** the book was not opened. The map and the slips of 0.8, 0.1 and 0.1 were checked in a copy of its companion code (Yale course page), and the lesson says so.
- The arrow lab has no cell list any more; the map is the only way to choose a cell, by click, touch or Tab with Enter or Space.
