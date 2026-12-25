# Offline RL & Conservative Q-Learning (CQL): design (stage 1)

Status: **DESIGN READY, 25 December 2026.** Nothing built. Topic id `offline-rl-conservative-q-learning-cql`, row 23, level advanced. Files `offline-rl`, port 7523, build folder dist-cql, CSS prefix `ofl-`. The catalogue holds a title only and there is no topic note, so scope comes from row 23 of rl-brief.md, the launch notes and the research here. Author record, not an independent review.

Pilot code: `<scratchpad>/cql/pilots/` (`sound.py` world, `piles.py` data and tables, `hand.py`, `cqlmax.py`, `bound.py`, `extra.py`, `logs.py`, `top.py` for section 3; `nets.py`, `trace.py`, `halves.py`, `sel.py`, `filt.py` for networks). The first network pilot, stopped at 300 updates, is in `pilots/first/`. Paper texts: `<scratchpad>/cql/papers/`. Python 3.12, NumPy 2.4.4, torch 2.6, one thread. The pilot files still call the world "sound"; the lesson uses the sail cart, because row 7 already has a ferry.

## 1. Learner, question, scope

**Reader.** Knows q_pi, q_* and Bellman targets (1), behaviour and target policy and coverage (5), Q-learning and maximisation bias (6), ended and cut (7), replay and target networks (10), the actor that finds the critic's mistakes (16). New to learning when no further trial is allowed.

**Opening (plain visible paragraph, before section 1).** A cart with a sail carries goods over a dry lake. Its driver was careful, always set a small sail, and never tipped over. The notebook lists every hour: the wind, the sail, the distance. A new owner gives the notebook to a learning program and may not try anything first. The program answers: "Set the largest sail." Nobody ever set it in that wind. Why does the program believe in it, and should the owner?

Answered near the end in one plain sentence: *It believes because no line in the notebook could prove it wrong; the notebook cannot say whether the large sail is a gift or an accident, so being careful means giving up a possible gain to avoid a possible accident.*

**Main idea.** Online, a wrong high value is tried and corrected. In a fixed pile it is only copied backwards. Every offline method therefore needs a reason to stay near the data: clone it, allow only logged actions, or lower values that the data do not support. Each has a cost, and the pile alone does not tell you how large.

**Outcomes.** The reader can
1. tell a never-tried action from a rarely tried one, and say which of the two more data of the same kind repairs;
2. follow, with numbers, a wrong value through bootstrapping, and say why more passes do not help;
3. state coverage for a chosen policy and compute it from counts;
4. use cloning, and cloning of the best trips, as baselines to beat;
5. work the CQL penalty by hand and say which values fall and which rise;
6. state the lower bound with its conditions, and show a single action above its truth while the policy's value is below;
7. choose a penalty knowing what too small and too large do;
8. choose among trained policies without a trial, and say what that choice cannot promise;
9. read a D4RL table with its version, tuning and trials.

**Title** kept. **Prerequisites** (exact catalogue titles): Q-Learning & SARSA; On-Policy, Off-Policy & Importance Sampling; DQN & Rainbow Extensions; DDPG, TD3 & Continuous Action Spaces. Recalled and linked: SAC (Soft Actor-Critic) & Maximum Entropy RL; RL Environment Contracts, Termination & Evaluation.
**First-pass route:** sections 1 to 6, 8, 10. Deeper, marked in the first line: 7, 9 and the second half of 5.

### Overlap decisions

| Neighbour | Read | Decision |
|---|---|---|
| Off-Policy (5) | design in full, headings of the page | Owns behaviour and target policy, ratios, coverage, "two worlds, one log" for *evaluation*. We link it and use the idea for *learning a policy*, with two real worlds whose logs are equal byte for byte. Fitted Q evaluation is ours (their decision) |
| Q-Learning (6) | headings, sections 8 and 9 | Owns maximisation bias. One sentence: there the maximum picks luck; here it picks what nobody tried |
| DQN (10) | headings, section 2 | Owns the deadly triad, replay, target networks. One sentence each |
| DDPG & TD3 (16) | design in full, headings | Owns the actor that finds mistakes, smaller of two, *level* and *added error*, growth by 1/(1 - gamma). We use its two measures |
| SAC (17) | headings | CQL for amounts stands on SAC: one sentence |
| RL Contracts (7) | headings, Round 3 | Its rules copied exactly |
| *Offline update* (3) | rl-terms.md | Said once: "Offline RL means no new trials at all. It is not the offline update of the TD lesson, which only waits until an episode is over." |
| IQL (24), sequence models (25) | no designs | Name and link. Expectiles, joining parts of trips, going online afterwards, return-conditioned policies are theirs |
| Imitation (26) | no design | Owns compounding error and DAgger. We use cloning as a baseline and name the drift in one sentence |
| Model-based (22) | no design | One sentence that pessimism can also be put into a learned model; link |

## 2. Worlds

### A. The sail cart (new, invented; the page says so). Sections 1, 4, 6, 8, 9
Miles left 1 to 8, wind 0 to 4, sail 0 to 4: 40 states, 200 pairs. One step is an hour.
- The cart gains one mile with chance min(1, (1 + sail x (wind + 1))/9).
- It tips over with a chance set by wind + sail: 0 up to a sum of 4, then 0.15, 0.35, 0.6, 0.9.
- Wind rises or falls by one with chance 1/4 each, held at the limits.
- Reward -1 an hour, +10 on arrival, -20 for tipping. Both end the trip (**terminated**). An outside limit cuts a trip after 40 hours (**truncated**; the last state is kept). gamma = 0.95. Start: 8 miles left, wind even at random.

Values at the start: best policy **-5.44** (sail = 4 - wind everywhere), even random sail **-16.98**, always the same sail -18.63, -12.28, -12.27, -15.16, -18.35. **Score** = 100 x (value - random)/(best - random), always computed from the exact model, so testing adds no noise. Always sail 2 scores 41: this floor stands in every table.

**Calm twin:** the same cart, which never tips. Best value -0.61. Used in 3.3 only.

| Pile (2,000 hours each) | Crew | Pairs ever possible | Crew's score | Best policy using only logged pairs (endless data) |
|---|---|---:|---:|---:|
| random | even random sail | 200 | 0 | 100 |
| careful (the "medium" pile) | wind 0: sail 3 (0.8) or 2; wind 1: 2 or 1; wind 2: 1 or 0; else 0 | 64 | 47.9 | 54.8 |
| mixed | each trip one of: random, careful, master | 200 | 0, 47.9, 100 | 100 |
| master (expert, narrow) | always 4 - wind | 40 | 100 | 100 |

Average ended and cut trips in a pile: 240 and 0; 61.5 and 13.6; 114 and 6.7; 129 and 0.85. So the careful pile really tests the rule for cut episodes. Of the pairs seen, 44, 2, 68 and 0 were seen fewer than five times.

**Disclosed on the page:** we built this world so that the sails the careful crew never set are the dangerous ones. The calm twin shows the opposite case.

### B. The yard run (one state, three sails). Section 3
Every day the same short run. Sail 0 earns 0, sail 1 earns 1, sail 2 tears: truly -5, mended overnight. gamma = 0.9, no end. The notebook holds sails 0 and 1 only, equally often. Truth: best is always sail 1, worth 10; sail 2 once and then the best is 4; always sail 2 is -50.

### C. One decision, two logged actions. Sections 5 and 7
Logged shares 0.8 and 0.2, true rewards 2 and 3. Then the same decision every day with gamma = 0.9.

## 3. The points to settle

### 3.1 How a missing value rises (world B, exact)
A critic that is a straight line through sails 0 and 1 must guess sail 2: Q(2) = 2 Q(1) - Q(0). Every pass: new Q(0) = 0.9 max Q, new Q(1) = 1 + 0.9 max Q. So the largest value follows m = 2 + 0.9 m.

| Passes | 1 | 2 | 3 | 5 | 10 | 20 | 50 | 200 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| promise for sail 2 | 2.00 | 3.80 | 5.42 | 8.19 | 13.03 | 17.57 | 19.90 | 20.00 |

One wrong guess of 2 a day becomes 20. More passes finish the mistake; they do not repair it. Values of sails 0 and 1 end at 18 and 19 instead of 9 and 10: the mistake reaches logged actions too.

- **Null 1, gamma 0:** the promise stays 2. Bootstrapping multiplies by 1/(1 - gamma).
- **Null 2, only logged actions in the maximum:** Q = 9, 10. Exactly right.
- **Table instead of a line:** the missing entry never moves. It *keeps its starting number*. Start 0: Q = 9, 10, 0, harmless. Start 5: harmless. Start 12: Q = 10.8, 11.8, 12, and sail 2 is chosen for ever. So "Q-learning raises unseen actions" is false as a general sentence. In a table the start decides; with shared weights the critic's shape decides. BCQ's theorem 1 says the first part: an unseen pair acts as an end that pays its starting value.

### 3.2 Never tried and rarely tried are two faults (world A, table, start 0)
Endless data, missing pairs keep their start:

| Pile | start -20 | -10 | -5 | 0 | 5 |
|---|---|---|---|---|---|
| careful: promise / truth | -10.66 / -10.66 | -9.31 / -10.92 | -5.00 / -11.85 | **0.00 / -12.65** | 5.00 / -12.06 |
| master: promise / truth | -5.44 / -5.44 | -5.44 / -5.44 | -4.42 / -6.77 | **0.00 / -14.80** | 5.00 / -17.56 |
| random, mixed | right from every start | | | | |

Even endless data of the same kind do not repair a pair that the crew never tries. A low start does: that is pessimism in its simplest form.

Finite piles, median score of table Q-learning (start 0) and of the same table when only pairs seen five times or more may be used:

| Hours | careful: all / five or more | mixed: all / five or more |
|---:|---|---|
| 500 | 39.4 / 52.1 | 24.2 / 72.8 |
| 2,000 | 39.1 / 46.3 | 17.3 / 94.3 |
| 8,000 | 39.8 / 53.6 | 40.6 / 80.2 |
| 32,000 | 37.5 / 54.8 | 87.8 / 93.2 |

(12 piles each; the final program uses 100.) On the mixed pile nearly every pair *has* been seen, and Q-learning still fails: one lucky try of a dangerous sail looks safe, and the maximum looks for exactly that. More hours repair this fault and not the first. The limit "five" is a setting too (2,000 hours, 40 piles, mixed: 1 gives 19.6, 3 gives 74.9, 5 gives 94.1, 10 gives 94.6, 20 gives 70.5; random pile: 54.8, 51.2, 47.2, 29.1, 7.4). So too much care costs as well.

### 3.3 The same notebook from two worlds
The careful and the master crew never let wind + sail exceed 4. Below that sum the storm cart and the calm cart are the same. So with equal seeds **their logs are equal byte for byte** (checked by hash; the mixed logs differ). No method can tell the worlds apart from such a pile.

| Learned from the endless careful pile | storm cart (best -5.44) | calm twin (best -0.61) |
|---|---:|---:|
| stay inside the pile | **-10.66** | -10.66 |
| believe start value 0 | -12.65 | **-9.07** |

This is the answer to the central question in one table. Care gained 2.0 in one world and lost 1.6 in the other. Care is a choice about unknown risk, not a better estimate.

### 3.4 Coverage
For a chosen policy pi: every pair that pi uses in states it reaches must be in the pile. "The pile covers pi", never "the pile is good". Full coverage of all pairs is not needed: the narrow master pile covers the best policy and does not cover any other. A second question is how often: a count, not yes or no. Practical measure from the pile alone: the **rare share**, the share of logged states in which the policy's choice was logged fewer than five times.

### 3.5 Cloning as the baseline
Clone = commonest logged sail in each state. Best-trips clone = the same, after keeping only the trips with the highest return (CORL's BC-10% uses a tenth).

| Median score, 30 piles, table | all trips | best 30% | best 10% |
|---|---:|---:|---:|
| random | -2.7 | 15.9 | 19.4 |
| careful | 54.8 | 54.8 | 46.2 |
| mixed | 60.2 | **98.3** | 90.9 |
| master | 100 | 100 | 94.3 |

So on the mixed pile a method without any critic nearly reaches the best policy, because one whole crew was the best one. On the random pile it does not: there, values are needed. The page says both.

### 3.6 The CQL penalty by hand (world C)
Loss in one state: c_cql x (average Q under p_push minus average Q under the logged shares) + 1/2 of the squared error on logged tries. Setting the slope to 0 gives

Q(a) = target(a) - c_cql x (p_push(a)/beta(a) - 1).

With beta = (0.8, 0.2), targets (2, 3), policy pi = p_push = (0.3, 0.7), c_cql = 1:

| | common action | rare action | average under pi |
|---|---:|---:|---:|
| target (here the truth) | 2 | 3 | 2.70 |
| push | +0.625 | -2.5 | |
| learned | **2.625** | 0.50 | **1.1375** |

Minimised numerically as well: the same. **The policy's value lies below its truth and the common action lies above its own.** The gap is c_cql x (sum of pi^2/beta - 1) = 1.5625. It is a sum of squares, (pi - beta)^2/beta, so it is never negative and is 0 only for pi = beta. Without the push up (the paper's first form): 1.625 and -0.5, both below, and the average 0.1375: a bound for every action, but much lower.
Every day, gamma 0.9: truth 27; learned 25.44 at c_cql = 0.1 and 11.38 at 1.

A pair with no tries has no error term. With a fixed p_push its value then falls without end. With the log-sum-exp form it falls ever more slowly (step 0.1: -0.40, -1.91, -4.11, -6.41 after 100 to 100,000 steps). So the tabular formula needs beta(a) > 0.

### 3.7 The lower bound and its conditions
Claim (theorem 3.2): with p_push = pi, the learned value of the policy, V(s) = average of Q under pi, is at most v_pi(s) in logged states. Conditions: a table; the policy's actions all occur in the pile; pi held fixed while it is valued; exact targets, then any c_cql > 0 is enough. With sampled targets c_cql must exceed a threshold that grows with luck and falls with counts, and the claim holds with a chosen probability only. **Not claimed:** single actions, states outside the pile, networks in general (the paper adds separate results for linear and for very wide networks, under conditions of their own), or the policy's *improvement*.

*Luck by hand.* Rare action, share 0.1, true reward 0, one lucky try of 10; common one, share 0.9, truth 2. For the policy "always the rare one" the gap factor is 9, so c_cql must exceed 10/9 = 1.11. At c_cql = 1 the learned value is 1.0, still above the truth 0. For an even policy the threshold is 2.81.

*Sail cart, exact model,* behaviour 0.9 careful + 0.1 random:

| Policy | c_cql | states above truth | pairs above truth, of 200 | start: truth / learned |
|---|---:|---:|---:|---|
| best | 0.01 | 0 | 9 | -5.44 / -9.38 |
| best | 0.1 | 0 | 9 | -5.44 / -44.89 |
| best | 1 | 0 | 9 | -5.44 / -399.95 |
| the behaviour itself | any | 0 | 0 | -13.04 / -13.04 |

A bound can hold and say nothing: -400 is below -5.44, and useless.

*Sampled piles* (3,000 hours, 60 piles; policy 0.8 best + 0.2 random, limited to logged pairs): start value above the truth in 13% of piles at c_cql = 0 and in none at 0.03 or more; states above the truth 33.5%, 10.4%, 3.0%, 0.9% at 0, 0.03, 0.1, 0.3; mean gap at the start -2.3, -10.9, -31.0, -88.4. The final program uses 300 piles and gives intervals.

### 3.8 The form that is used, and too large a penalty (world C, CQL(H))
p_push is chosen as the softmax of Q; the penalty becomes log-sum-exp of Q minus the average logged Q. With sails, the target uses the maximum.

| c_cql | Q common | Q rare | chosen | promise / truth, every day | value of the softmax policy, learned / true |
|---:|---:|---:|---|---|---|
| 0 | 2 | 3 | rare | 30.0 / 30 | 27.3 / 27.3 |
| 0.1 | 2.059 | 2.765 | rare | 27.7 / 30 | 25.3 / 26.7 |
| 0.5 | 2.193 | 2.228 | rare | 22.3 / 30 | 22.1 / 25.1 |
| **8/15** | 2.2 | 2.2 | tie | | |
| 0.6 | 2.213 | 2.148 | common | **22.1 / 20** | 21.8 / 24.8 |
| 1 | 2.269 | 1.925 | common | **22.7 / 20** | 21.3 / 24.2 |
| 5 | 2.404 | 1.383 | common | **24.0 / 20** | 21.3 / 22.7 |

(Columns Q for one decision. Fifth column: target with the maximum. Last column: target with the softmax policy.)
- The average under the logged shares never moves: 2.2 in every row.
- As c_cql grows, Q becomes that average plus log of the logged share, less a constant: 2.477 and 1.091. The choice is then the commonest action. **Too much penalty turns CQL into cloning.**
- **The promise of the chosen action can lie above its truth**, because the push up acts on common actions. The theorem covers the average under the pushed policy (last column: always below), not the greedy choice. So "CQL gives a lower bound" may not be said about a DQN-style CQL and its chosen action.
- A penalty does not repair the critic's shape. In world B with the line critic, sail 2 stays the choice below c_cql = 0.5 and sail 0 above it. Sail 1, the best, is never chosen.

### 3.9 The other two ways to stay near
- **Allowed actions (discrete BCQ).** Keep an action if its cloned chance is at least `min_share` of the largest one; take the maximum among those. 0 is plain Q-learning, close to 1 is cloning. Default 0.3 in the paper's code. In a deterministic world with a pile that holds whole trips, the table version never does worse than the crew (theorem 4 of BCQ); in a random world that is not promised, and 3.2 shows why.
- **Pull (TD3+BC).** The actor maximises c_Q x Q(s, mu(s)) - (mu(s) - a)^2 with a from the pile. If Q rises with slope g, the actor stops at a + c_Q g/2: from a = 0.2 and g = 1.5, c_Q = 0.2 gives 0.35 and c_Q = 1 gives 0.95. The released code sets c_Q = 2.5/(mean of |Q| in the batch) so that the size of the rewards does not matter. Taught by hand and by its paper; not run here, since our sails are discrete.

## 4. Concept ladder

C = first-pass route, D = deeper and visible.

| # | Section | Needs | Adds | Question that leads on |
|---|---|---|---|---|
| Opening | | | the notebook and the largest sail | |
| 1 C | **A notebook and no more trips** | off-policy learning | the setting; the sail cart; four crews; what a line stores, ended and cut; not the offline update | What does ordinary Q-learning make of it? |
| 2 C | **Clone the driver first** | 1 | cloning; best trips; the score; coverage of a policy | Can we do better than the driver? |
| 3 C | **A value nobody can correct** | Q target | yard run; 2 to 20; nulls; table and line | Does a larger pile help? |
| 4 C | **Never tried, rarely tried** | 3 | two faults; more hours; counts; two worlds with one notebook | If the pile cannot tell, how do we choose to be careful? |
| 5 C, D | **Three ways to stay near** | 4 | allowed actions; pull; push down. D: TD3+BC by hand | Which numbers does the push change? |
| 6 C | **The CQL penalty by hand** | 5 | formula; one falls, one rises; log-sum-exp; the full loss and program | What may we now claim about the values? |
| 7 D | **What the lower bound says** | 6 | conditions; luck; useless bounds; the greedy choice | How large should the penalty be? |
| 8 C | **Four piles, measured** | all | arms, floors, every run, too much penalty, more passes | We picked settings with trips. What if there are none? |
| 9 D | **Choosing without a trip** | 8 | promise, fitted Q evaluation, rare share, impossible promises; what is honest | What do larger studies find? |
| 10 C | **Published results, and a plan of work** | all | D4RL and versions; simple baselines; checklist; library route; opening answered; links to IQL and sequence models | |
| 11 | Practice, further learning, references, readiness, recap | | | |

**Misconceptions met:** more passes repair a value (3); Q-learning always raises unseen actions (3); a bigger pile is a better pile (4); careful is always safer or always worse (4); cloning is a weak baseline (2, 8); CQL lowers all values (6); the bound covers each action and the greedy choice (7); expert data are the easiest for every method (8); a high promise marks a good policy (9); D4RL scores with the same task name can be compared (10).

## 5. Drawings

No green. Logged = blue, not logged = amber and dashed, truth = white and thin; every mark labelled; labels at least 12 px at 390 px; wide drawings stack.

1. The cart on its strip of eight miles, with wind and sail as gauges, and one notebook line under it (1).
2. **The notebook as a map:** wind by sail, 25 cells, size of the dot = number of tries, one map per crew; the dangerous cells hatched (1, reused in 2, 4, 8). This is the basic object.
3. The straight line through two logged points, reaching sail 2; the true point far below; then the ladder of passes 2, 3.8, 5.42 to 20 (3).
4. Two circles of life: online (choose, try, correct) and offline (choose, copy backwards), the missing arrow marked (3).
5. Two carts, storm and calm, and one notebook between them (4).
6. Three small panels: a gate, a spring, a weight, for allowed actions, pull and push (5).
7. Bars before and after the penalty, with arrows +0.625 and -2.5 and the two averages (6).
8. Q of both actions over c_cql, crossing at 8/15, flattening at the cloning limit (6).
9. Policy value and single action against their truths (7).
10. All runs as points, four panels, floors and clone as lines (8). Promise against truth with the diagonal (8, 9).

## 6. Labs (four; each computes in the page, no prediction step)

| Lab | Question | Model | Controls | Contrast and null |
|---|---|---|---|---|
| A, section 3 | Where does the 20 come from? | world B, exact | passes; gamma; critic: line, table, logged only | line: 20; gamma 0: 2; logged only: 10 (null) |
| B, section 4 (main) | What does this pile let you believe? | world A, table | crew; start value or least count; storm or calm | same careful notebook, opposite verdict; random crew with much data: start does not matter (null) |
| C, section 6 | Who is pushed down, who up? | world C, exact | logged share; policy's share; c_cql | pi = beta: nothing moves (null); rare action chosen: strong push |
| D, section 9 | Which policy would you send out? | saved final runs | pile; rule | promise, fitted Q, filtered fitted Q, clone; best possible shown last |

Lab B uses stored counts of a few piles and solves the table in the page (40 states). Lab JavaScript is compared with Python on every control value.

## 7. Programmes (folder `public/learn-code/offline-rl/`, runs alone)

| File | Does | Time |
|---|---|---|
| `sail_cart.py` | world A after the module's contract (`reset(seed)`, `step(a)` with terminated and truncated); arrays P, R; exact v, q, best policy; `calm=True` | under 1 s |
| `make_notebooks.py` | crews; `make_notebook(name, hours, seed)`; saves columns state, action, reward, next_state, terminated, truncated, trip, crew, chance of the logged action | seconds |
| `yard_run.py` | 3.1 | under 1 s |
| `penalty.py` | 3.6 to 3.8 | seconds |
| `coverage.py` | 3.2 to 3.5 | about 2 min |
| `cql.py` | readable single-run agent: clone, plain Q, allowed actions, CQL by one switch | about 10 s |
| `compare.py` | all network runs side by side, per-run results saved | about 30 min, section 13 |
| `test_offline_rl.py` | tests | under 1 min |

**For IQL (24):** `sail_cart.py` and `make_notebooks.py` are documented to be copied. `trip` and `crew` allow return-based filters and new crews. The chance of the logged action allows ratios. Warning found in the pilot: a pile of two crews, each good on one half of the lake and random on the other, does **not** need joining of trips here. Its commonest-sail clone already scores 100. Row 24 needs a pile in which the best action is neither the commonest nor part of the best trips.

**Tests, each tied to a fault:** arrays agree with 200,000 simulated steps; a cut trip keeps the value of its last state and an ended one does not; the last trip of a pile that stops in mid-trip is marked cut (the pilot did not do this); careful logs are equal in storm and calm; a missing pair keeps its start; the penalty's slope against finite differences; c_cql = 0 equals plain Q and `min_share` = 0 equals plain Q; the average under logged shares is unchanged; no learner reads P, R or the calm switch; one run alone equals the same run in a batch.

**Library route.** d3rlpy `DiscreteCQLConfig(alpha=...)`: double-DQN loss plus the same penalty, default alpha 1.0 (source read through a page reader on 25 December 2026). Shown with an argument map, "not run here". Pin the version in stage 2.

## 8. Practice (new situations; answers for the disclosures only, checked by code)

1. **Three ticket prices.** Shares 0.5, 0.3, 0.2, average income 4, 6, 5; policy: always the second; c_cql = 0.6. Compute the three learned values and the gap. (4.6, 4.6, 5.6; value 4.6 against 6; gap 1.4. The unused third price is raised above its truth.)
2. **A bakery oven's log.** A count table of time and temperature. Which of three proposed policies does it cover, which only thinly, and what would another year by the same baker change?
3. **Read four training logs:** promise, largest possible value, rare share and training error over passes. Name what each shows and what it cannot show.
4. **Repair the update.** Four faults: maximum over all actions in the target of the allowed-actions method; penalty with the sign turned; cut stored as ended; score of the clone computed on the tuning piles. One failing test each.
5. **Judge three claims:** "the loss is at zero, so the values are right"; "our values are lower bounds, so the policy is safe"; "method X beats cloning on this benchmark by 20 points" (cloning untuned, other dataset version, best of all checkpoints).
6. **A traffic signal** may be tried for one evening only. Eight trained policies. Plan which go out, and what you report if the first is poor.
7. **Build:** add a crew of your own to `make_notebooks.py`, say before running which arm should win and why, then test it on ten piles.

Leak check: 1 has three actions and an *unused* raised one, not in section 6. 3 must not repeat section 9's numbers. 5's second claim needs *safe* against *bound*, not section 7's table.

## 9. Terms and symbols for rl-terms.md

| Symbol or term | Meaning |
|---|---|
| c_cql; `penalty` | weight of the CQL penalty (papers: alpha; ours is the step size) |
| p_push(a given s) | the shares whose average Q is pushed down (paper: mu, which is our actor) |
| `min_share` | BCQ's threshold (paper: tau) |
| c_Q | TD3+BC's weight on Q (paper: lambda; its 2.5 is called alpha there) |
| beta-hat | logged shares, or the cloned policy |
| *pile* | a fixed data set, \mathcal{D}. Row 7's dock also has a pile (of crates): if this disturbs, use *notebook* |
| *crew* | a behaviour policy that wrote a pile |
| *clone*, *best-trips clone* | commonest logged action per state; the same after keeping the trips with the highest returns |
| *never tried* / *rarely tried* | count 0 / a small count |
| *rare share* | share of logged states where the policy's choice was logged fewer than 5 times |
| *promise* | here: the critic's value at the start for the policy it proposes. *Level* and *added error* as in row 16 |
| *score* | 0 = even random sail, 100 = best policy, exact |

World taken: sail cart on the dry lake (with calm twin), yard run. For practice: ticket prices, bakery oven, traffic signal.

## 10. What the network pilots show and do not show

Networks 2-32-32-5, Adam, every update uses the whole pile through its counts, 2,000 updates, 6 settings per arm, 2 piles per type (4 for mixed). **Tuning seeds only. Far too few for any claim.** Ranges over settings and piles:

| Score | random | careful | mixed | master |
|---|---|---|---|---|
| clone | -12 to 10 | 55 | 55 to 65 | 100 |
| plain Q | 48 to 70 | -7 to 48 | **-10 to 28** | **-3 to 71** |
| allowed actions | 55 to 71 | 42 to 55 | 27 to 97 | 100 |
| CQL | 39 to 72 | 55 | 57 to 97 | 100 |

They show:
- the setting is learnable and quick (one pile, 24 settings with their evaluation critics: about 25 s);
- on the random pile plain Q-learning is as good as the careful methods: the wanted null case;
- on the narrow piles it fails although the data are better;
- more passes do not help. Mixed pile, plain Q, three piles: truth -9.8, -7.4, -9.4 at 500 updates and -13.2, -17.2, -15.3 at 8,000, while the promise goes from about -5 to 16, 25 and 79. No value above +9 is possible in this world (arrival 10, less one hour), so these are *impossible promises*, an alarm that needs no trip;
- CQL at the largest penalty (0.5) returns to the clone on the mixed pile (61 to 67) and there its promise lies **16 to 18 above** the truth: 3.8 in a network;
- at 300 updates the critics had not settled; hence 2,000.

They do not show which of allowed actions and CQL is better, nor that either beats the best-trips clone. In the table that clone scores 98 on the mixed pile, so **the likely result there is that a simple baseline wins or ties.**

**Choosing without a trip** (pilot, all 24 settings of the four arms): taking the highest promise or the highest fitted Q value picked plain Q-learning in nearly every case, and with it scores of -10 and 3 (promise) and 2 and 18 (fitted Q) on two mixed piles where 94 and 97 were available. Fitted Q evaluation asks about the same unseen actions and so repeats the mistake. Dropping first every policy with a rare share above 5% and then taking the highest fitted Q gave 85 and 95 on two further mixed piles (best 88 and 97). The limit 5% was looked at on these two piles (10% failed on one), so the final runs test it fresh.

## 11. Claim ledger (read 25 December 2026 unless noted)

| Claim | Source and part read | Limits |
|---|---|---|
| Penalty, both forms; theorems 3.1 to 3.6; log-sum-exp form; penalty 5 or a tuned one, 1 or 4 on Atari; settings chosen without online tests by the authors' account | Kumar, Zhou, Tucker, Levine, *Conservative Q-Learning for Offline RL*, arXiv 2006.04779v3: sections 2 to 4, 6, proofs of 3.1 and 3.2, appendices F, G | D and E not read in full. Table 1 is set so that columns shift in the extracted text: **recheck any cell on the rendered page** |
| Released CQL: log-sum-exp over random, current and next actions with density correction; README asks for other settings on newer D4RL data | CQL repository, `cql.py` and README, through a page reader | commit to be pinned |
| Three causes of extrapolation error; "will never be corrected"; unseen pairs keep the start value (theorem 1); theorem 4 for deterministic worlds | Fujimoto, Meger, Precup, BCQ, 1812.02900, sections 1 to 4 | experiments not read in full |
| Threshold form; default 0.3; clone and Q-learning at the ends | Fujimoto and others, 1910.01708, section 4; released file through a page reader | |
| More data do not cure it; values explode while returns are poor | BEAR, 1906.00949, sections 1 to 5 in part | used for one sentence |
| Objective, scaling 2.5, state normalisation; **D4RL v0**, 5 seeds, last 10 evaluations: clone 595.3 +- 91.5, CQL re-run 764.3 +- 61.5, Fisher-BRC 974.6 +- 108.3, TD3+BC 979.3 +- 33.4 (sums over 15 tasks; +- is a standard deviation). Version 2 results differ, and the authors say so | Fujimoto and Gu, TD3+BC, 2106.06860v2; main text, tables 2, 7 to 9; released code | |
| Task families, meaning of medium, replay, expert; score 100 (x - random)/(expert - random); tuning allowed on training tasks only | D4RL, 2004.07219, sections 3 to 5 | |
| Datasets moved to Minari; v2 repaired Hopper and position fields | D4RL repository page, through a page reader | |
| **D4RL v2**, last policy, 4 seeds, nine Gym tasks, average: clone 50.40, clone of the best tenth 69.29, TD3+BC 76.45, CQL 78.28, AWAC 79.39, IQL 81.63, ReBRAC 89.74. On hopper-medium-expert the best-tenth clone has 111.16 and CQL 99.26 | CORL, 2210.07105, table 1. Averages of clone, best tenth, TD3+BC and CQL recomputed from the rows: agree | other tables skimmed |
| **D4RL v2**, 10 unseen seeds, eighteen Gym tasks: TD3+BC 70.3, IQL 72.9, CQL 73.6 (taken from another paper there), SAC-RND 82.6, ReBRAC 81.2; AntMaze 28.7, 58.3, 50.6, -, 60.9 | ReBRAC, 2305.09836v2, tables 2, 3, 9 | tuned per dataset with returns |
| The same task and method in three papers: hopper-medium-expert, CQL 111.0 (own paper, early data), 99.26 and 96.9 (v2) | the three above | first number: recheck |
| With few trials allowed, cloning can lead: Hopper, budget 1 to 3, clone 1794, 2057, 2179; CQL 1773, 1954, 2072 | Kurenkov and Kolesnikov, 2110.04156v3, sections 1 to 4 in part, table 1 | one table |
| A critic's own start value overestimates; separate fitted Q evaluation ranks better; policies near the data are easier to rank; choosing its settings is open | Paine and others, 2007.09055, sections 1, 2, 4 to 6 | their finding, with other methods and data. Our pilot shows a case where fitted Q alone fails |
| When offline RL can beat cloning: sparse reward, few critical states, noisy data | Kumar and others, 2204.05618, abstract, introduction, statements of section 4 | proofs not read |
| Signs of over- and underfitting in CQL without trials | Kumar and others, 2109.10813, abstract and first part, through a page reader | cite as further reading only |
| Setting, distribution shift, conservative values: second canonical treatment | Levine, Kumar, Tucker, Fu, survey 2005.01643, 2.2, 2.4, 4.5, start of 4.6 | 4.2 seen in part. It calls CQL a lower bound "in expectation under the current policy", as we do |

Paper table for section 10: the CORL row alone, one version, one code base. The TD3+BC sums and the ReBRAC averages stand in one sentence each. Never in one table.

## 12. Open points for the design reviewer

1. **Best-trips clone as a full fifth arm.** Recommended yes. It will probably win on the mixed pile. Leaving it out would hide the strongest one-line baseline.
2. **Discrete BCQ in the runs, TD3+BC by hand and by its paper.** Recommended: one world, one data program, exact truth.
3. **About 30 processor minutes** for the final runs, against the usual 20. If short: cut the choosing study to the careful and mixed piles (saves about 6), never runs.
4. **Every update uses the whole pile, not random minibatches.** It removes one source of noise and is said on the page. Released methods use minibatches.
5. Word *pile* beside row 7's pile; names c_cql, p_push, c_Q, `min_share`.
6. Section 7 (the bound) marked deeper. Its single-action example is already in section 6, so the first-pass reader meets the limit.
7. The four prerequisites; the coordinator edits the catalogue.

## 13. Final run plan (written before any run of the final programs)

**Fixed:** world A, 2,000 hours, networks as in the pilot, 2,000 updates, last policy, never the best checkpoint. A **new pile for every seed**; all arms of one seed share that pile and starting weights, so differences are taken in pairs. Scores exact.

**Arms, six settings each:** steps {1e-3, 3e-3} times
- clone: stop after 500, 1,000, 2,000 updates;
- best-trips clone: best 50, 30, 10%;
- plain Q: slow-copy rate 0.01, 0.03, 0.1;
- allowed actions: `min_share` 0.05, 0.2, 0.5;
- CQL: c_cql 0.02, 0.1, 0.5.

Rewards are divided by 10 inside the networks. c_cql belongs to that size, and the page says so.

**Tuning:** seeds 100 to 105, separately for each pile type, highest mean exact score; one extension if the winner lies at an edge, the same right for every arm. This uses true scores, which a real user does not have. The page says so before the results.

**Fresh runs:** seeds 1000 to 1019, 4 pile types, 5 arms, one chosen setting: 400 networks. IQM with 95% bootstrap interval over runs, interval of the paired difference to the clone, every run shown, floors (random, always sail 2) and ceilings (best; best inside the pile).

**Success number:** an arm *works* on a pile if its paired difference to the **clone** is at least 10 points and the interval lies above 0. A run *fails* if it is more than 10 points below its clone. An arm *beats the simple baselines* only if the same holds against the best-trips clone.

| Outcome on a pile | Sentence allowed |
|---|---|
| works, no failed run | "On this pile it beat cloning by X (interval)." |
| works against the clone, not against best trips | "It beat cloning; keeping only the best trips did as well or better, without a critic." |
| interval holds 0 | "Not settled with 20 piles." Never "equal" |
| below the clone | "Here, learning values cost X points." |
| two arms close | their own paired interval, and no ranking if it holds 0 |

Never: "CQL is better than BCQ" in general, nor a cause without its separating test. "Because nobody tried it" may be said only with the measured rare share and the table of 3.2 beside it.

**Second question, too much penalty:** all three c_cql at the tuned step, mixed pile, seeds 1000 to 1019. Report score, promise minus truth and agreement with the clone. If the largest penalty does not agree with the clone in at least 90% of logged states, the page says that the cloning limit was not reached.

**Third question, more passes:** plain Q, allowed actions, CQL on the mixed pile, seeds 1000 to 1009, read at 500, 2,000 and 8,000. Report truth, promise and the number of impossible promises (above 9).

**Fourth question, choosing without a trip:** seeds 1000 to 1009, random, careful and mixed piles, all 30 settings, one fitted Q evaluation each with fixed settings. Rules: any setting (mean); highest promise (clones have none); highest fitted Q; drop policies with a rare share above 5%, then highest fitted Q; always the clone; best by true score. Report the points lost against the last. If the filtered rule does not lose less than *always the clone*, the page says: "Here, without trips, cloning was the better decision."

**Time:** tuning 720 networks, about 7 min; fresh 400, about 4; questions 2 and 3 about 3; question 4 900 networks and their evaluations, about 17. Total about 31 min, in jobs of about one minute, split by seed.

# Stage 2 (build), from 25 December 2026

Sections 1 to 13 above are the design as reviewed. Where they differ from what follows, this part holds. Words: *notebook* for *pile*, *driver* for *crew*, *data set* for published data.

## 14. The reviewer's 14 changes

| # | Resolved in |
|---|---|
| 1 | Plan (15) and the paragraph before the results in section 8 of the page: careful and master ask "does learning values do harm?"; random and mixed ask "can it beat cloning?" |
| 2 | Plan: written order of settings, first one wins a tie, a tie is no edge winner; "the same policy in every run" |
| 3 | Plan: both numbers frozen, fallback "send the clone", paired comparisons with the clone and the 30% clone for each kind of data, 20/20/10 notebooks, 2/10/20% for information, removed policies and the place of the best one |
| 4 | Section 9 of the page: allowed sentences only; ends with a small watched trial |
| 5 | Alarm at +0.25, with the facts it uses (`compare.py`, section 9) |
| 6 | `untried` and `rare` reported separately for every arm; causes named per kind of data |
| 7 | Section 2 of the page: clone 54.8, driver 47.9; the driver's line in the results drawing |
| 8 | `agree` in `compare.py`: weighted by logged hours, with the score difference to the clone |
| 9 | Section 7 of the page: full list of conditions; "our restatement" |
| 10 | Caption of the results drawing and table |
| 11, 12 | No cell of CQL's Table 1 except the three hopper-medium-expert values in one sentence about not comparing; version wording as decided |
| 13 | BEAR, survey, workflow paper: further reading or one sentence. The 2022 paper on cloning: with its conditions or left out. Released code: read in the file at a pinned commit |
| 14 | `make_notebooks.py`; `truncated` on an unfinished last trip; `full_trip` keeps it out of `best_trips` |

## 15. Run plan, frozen before the first run of the final programs

Settings, seeds and steps stand in `compare.py`. Notebook 2,000 hours; networks 2-32-32-5; Adam; 2,000 updates on the whole notebook; last policy. A new notebook and new starting weights for each seed; all arms of a seed share both, so comparisons are in pairs.

**Settings (six per arm, in this order; steps 0.001, 0.003 inside each dial).** Clone: stop after 500, 1,000, 2,000. Best trips: keep 50, 30, 10%. Plain: slow-copy rate 0.01, 0.03, 0.1. Allowed: min_share 0.05, 0.2, 0.5. CQL: c_cql 0.02, 0.1, 0.5.
**Practice notebooks:** seeds 100 to 105 for each kind. Highest mean exact score. **Tie: the first in the written order. A tie is not an edge winner.** A single winner at an end of its *dial* (not of the two steps) gets one further value beyond that end, at both steps: clone 250 or 4,000; best trips 75% or 5%; plain 0.003 or 0.3; allowed 0.02 or 0.8; CQL 0.005 or 2. No second extension.
**Final notebooks:** seeds 1000 to 1019, chosen setting. Mean of the middle half, 95% bootstrap interval over notebooks, all runs shown.

**What each kind of data can answer, fixed before.** Careful: the clone has 54.8, the best possible inside the notebook. Master: 100, the best possible at all. Both ask only "does learning values do harm?". Random and mixed ask "can it beat cloning?".
**Works** (random, mixed): paired difference to the clone at least 10 points and its interval above 0. **Beats the simple baselines:** the same against the best-trips clone. **Does harm** (all four): the interval of the difference to the clone lies below 0. **Failed run:** more than 10 points below its clone.
Sentences: as in section 13 above, plus "the same policy in every run" when two arms agree in all 20. "Not settled" only for an interval that holds 0 with differing runs.

**Too large a penalty:** three c_cql at the chosen step, mixed, the 20 final notebooks: score, difference to the clone, promise minus true value, share of logged hours in which the choice is the commonest sail. Below 90% for the largest: "the cloning limit was not reached".
**More passes:** mixed, seeds 1000 to 1009, plain, allowed and CQL at their chosen settings, read at 500, 2,000, 8,000.

**Choosing without a trip.** All 30 settings; seeds 1000 to 1019 for careful and mixed, 1000 to 1009 for random. **Rule, frozen: drop a policy if more than 5% of the logged hours lie in states where its choice has fewer than five tries; then take the highest fitted Q value. If none passes, send the clone** (step 0.001, 2,000 updates). Fitted Q evaluation: step 0.001, slow-copy rate 0.03, 2,000 updates, or 1,000 if a check on practice notebooks shows the same picks and the time is needed. Compared in pairs, separately for each kind, with *always the clone* and *always the best 30% of trips* (step 0.001). For information: limits 2, 10, 20%; any setting; highest promise (among policies with a critic); highest fitted value without the filter. Expected by the reviewer: on random data the best policy itself fails the rule.
The limit was found in the design stage on four practice notebooks of the older pilot program, by looking at true scores. The final notebooks and weights are new.

**Allowed sentences for it:** "In this world, with limits fixed beforehand, the rule lost X points against the best choice (interval) on this kind of data." "We found the limit by looking at true results. Someone with only a notebook cannot do that, so the limit is a guess for them." Nothing about filters and fitted Q in general; nothing that proves a policy safe.

**Check before the finals (practice notebooks only):** 1,000 updates of the evaluation picked other policies than 2,000 in 5 of 6 cases (mixed, seeds 100 to 102). So the finals keep 2,000, as planned, so the plan's shorter evaluation was not used.
**Edge winners after tuning:** random plain 0.1, allowed 0.05, CQL 0.02; careful plain 0.1; mixed plain 0.01. Each gets its one further value.

## 16. Results of the frozen plan (25 December 2026)

All seeds of the plan ran once; every run is in `public/learn-code/offline-rl/runs` and in `compare.stdout.txt`. Processor time: final runs about 18 minutes, chosen settings about 4, more passes about 3.5; tuning comes on top.

| Question | Outcome |
|---|---|
| Random: beat cloning? | Yes for plain, allowed and CQL (62.3, 63.9, 63.4 above the clone; 51.7, 51.3, 51.0 above best trips). Between the three: not settled |
| Mixed: beat cloning? | Allowed +35.1, CQL +21.7. Neither beats the best-trips clone: allowed -2.8 (-5.2 to 0.2), CQL -15.8 (-17.8 to -12.6). Plain fails in 20 of 20 |
| Careful, master: harm? | Plain fails in 40 of 40. Allowed and CQL: no harm seen (differences 0.0; same policy as the clone in 17 and 19 of 20, and in 20 of 20) |
| Largest penalty | 95% agreement, so the cloning limit of 90% was reached; +1.2 (0.2 to 2.6) to the clone; promise 18.1 above the truth |
| More passes | Plain 41.7, 18.3, 6.4; allowed and CQL show no fall |
| Choosing, 5% rule | Lost 23.3 random, 8.4 careful, 7.6 mixed. Worse than always best trips on careful (-5.8) and mixed (-5.0), better on random (+37.6). Some policy always passed |

Different from the look at tuning runs: the alarm at +0.25 is silent in all 20 mixed runs of plain Q-learning, although their promises lie 12.2 above the truth. The page says that silence proves nothing. The reviewer's expectation for random data came true: the rule dropped the best policy in 8 of 10.

Changed while building, after results were seen: nothing in settings, limits or summaries. The mark of an edge in `choose.stdout.txt` first used the dials before the extension; it was corrected and no choice changed.

## 17. Second search (plan written 25 December 2026, about 09:15, before any of its runs)

**Why.** Closure review, round 1: the step grid had two values, 0.001 and 0.003, and the value methods took the lower edge on random and mixed notebooks. This was not named on the page.

**What is already known to me, and cannot be unknown.** From the review: on tuning notebooks 100 to 105 (mixed) plain Q-learning scores 75.1 at step 0.0001 and slow copy 0.03; on the old final notebooks 1000 to 1019 74.5 (68.8 to 77.7), 14.7 above the clone, 1 failure in 20; its score after 500 to 20,000 updates (28.2, 74.5, 62.9, 21.6, 8.6); CQL (0.0003, 0.05) 92.5; allowed actions (0.0003) about 3.3 above it, not settled; the three value methods at 74 to 80 on random notebooks; milder gates on careful notebooks lose 4.9 and 6.7 points; the judge's loss at four lengths. So the direction of the result on mixed notebooks is expected. Only the size on fresh notebooks is open.

**Search, the same for every method and kind, tuning notebooks 100 to 105 only.**
Stage 1: steps 0.00003, 0.0001, 0.0003, 0.001, 0.003, times the three old values of the method's own dial: 15 settings.
Stage 2, at the winner of stage 1: the dial's two neighbours on the ladder below, at the winning step; if the winning step is an end of the five, also the next step outside (0.00001 or 0.01) with the three old dial values. Allowed actions and CQL also get the slow-copy rates 0.01 and 0.1 beside 0.03, because plain Q-learning has that rate as its dial. So 17 settings for most methods, 19 for those two, 3 more after an edge of the step. No third stage. What still stands at an end of what was tried is named on the page.
Ladders: clone's updates 250, 500, 700, 1,000, 1,400, 2,000, 4,000; share of trips 0.75, 0.5, 0.4, 0.3, 0.2, 0.1, 0.05; slow copy 0.003, 0.01, 0.02, 0.03, 0.06, 0.1, 0.3; min_share 0.02, 0.05, 0.1, 0.2, 0.3, 0.5, 0.8; c_cql 0.005, 0.02, 0.05, 0.1, 0.2, 0.5, 2.
Highest mean exact score; ties to the first in written order (dial, then step, then slow copy). Length of training stays 2,000 updates for the value methods; it is not tuned, its effect is shown.

**Fresh final notebooks: seeds 2000 to 2019, all four kinds, 2,000 hours.** All verdicts rest on them. The old final notebooks 1000 to 1019 get the same new settings too, reported in the data note, beside the first search's result on them.
On the fresh mixed notebooks the first search's settings of the three value methods run too, so the two searches are compared in pairs.

**Words, unchanged.** Beats: at least 10 better and interval above 0. Harm: interval of the difference to the clone below 0. Failed run: more than 10 below its clone. Counts get exact 95% intervals.
Outcomes for plain Q-learning on mixed notebooks: *beats the clone* -> "with a smaller step it beats the plain clone; but this holds for one length of training only" (if the length runs show that) and its difference to the best-trips clone; *above 0 but under 10* -> "a little better"; *interval holds 0* -> "not settled"; *below* -> "still worse".
Allowed against CQL: interval holds 0 -> "not settled"; else the difference, without a ranking of the methods in general.
Careful, allowed actions: whatever is chosen, the share of hours with a single allowed sail and the milder gates stand beside it.

**Length of training.** Mixed, all 20 fresh notebooks, the three value methods at their chosen settings, 500, 1,000, 2,000, 5,000, 10,000, 20,000 updates.
**Penalty.** Mixed, chosen step and slow copy, c_cql 0.02, 0.1, 0.5 and the chosen one. **Gate.** Careful and mixed, min_share 0.05, 0.2, 0.5 and the chosen one.

**Choosing without a trip.** Again 30 policies for each notebook: five methods, three old dial values, steps 0.0001 and 0.001 (ten times apart; slow copy 0.03 for allowed and CQL). 20 careful, 20 mixed, 10 random fresh notebooks. The rule (five tries, 5%, then fitted value after 2,000 updates, else the clone) stays as frozen in section 15, although I now know that a shorter judge did better on the old notebooks. The judge is also read after 500 and 1,000 updates, and after 4,000 on ten mixed notebooks. Whatever the length shows: "a user cannot choose it without true scores".
**The alarm.** Over all these policies: how often it is raised, and how the policies behind it compare with their clone. The alarm speaks about the critic's number, not about the policy.

**Budget:** 60 processor minutes in all.

## 18. Results of the second search (25 December 2026)

All runs of section 17 were done once, in 48 processor minutes, and stand in `runs/` and `compare.stdout.txt`. Fresh notebooks 2000 to 2019.

| Question | Outcome |
|---|---|
| Mixed, plain against its clone | +9.8 (4.6 to 14.1), 0 of 20 failed: "a little better", just under the 10 that we had fixed |
| Mixed, allowed and CQL | +32.4 and +25.8 to the clone; -4.1 (-6.4 to -3.0) and -10.0 (-12.7 to -7.8) to the best-trips clone |
| Allowed minus CQL, mixed | 5.0 (2.7 to 7.9); random: not settled |
| First search on the same fresh mixed notebooks | plain 14.9, 19 of 20 failed; allowed 93.3; CQL 81.2 |
| Random | plain 79.1, allowed 79.5, CQL 78.2; about 45 above best trips |
| Careful, master: harm? | plain fails in 19 and 20 of 20; allowed and CQL in 0 of 80. The gate of 0.5 leaves one sail in 99% of the logged hours; 0.2 and 0.05 lose 1.3 and 1.8 |
| Length, plain on mixed | 36.8, 60.9, 71.9, 57.6, 14.5, 1.9 after 500 to 20,000; allowed and CQL stay near their level |
| Largest penalty | 92% agreement, score not settled against the clone, promise 18.6 too high, alarm in 20 of 20 |
| 5% rule | loses 24.6 random, 9.3 careful, 3.6 mixed; still beaten by "always the best 30%" on careful and mixed |
| Judge's length | fitted value alone on mixed 18.2, 22.0, 72.9, 84.3 after 500 to 4,000 |
| Alarms | plain 124, of which 122 far below the clone; CQL 40, of which 34 within 10 points |

Not expected: on careful notebooks the best-trips clone chosen by tuning (step 0.00003) scores 69.3, above 54.8, by setting untried sails. This is found only with true scores, and the page says so. The reviewer's milder gates lost more (4.9 and 6.7) at the old step than ours do at the new one.
