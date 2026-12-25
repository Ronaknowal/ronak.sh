# Safe RL & Constrained MDPs: design (stage 1)

Status: **DESIGN READY, 25 December 2026.** Nothing built. Topic id `safe-rl-constrained-mdps`, row 31. Files `safe-rl`, port 7531, build folder dist-safe, CSS prefix `sfe-`. The catalogue holds a title only and there is no topic note, so scope comes from the task, rl-brief.md, rl-terms.md (read to Round 15) and the research here. Author record, not an independent review.
Pilot code and output: `<scratchpad>/safe/pilots/`: `crane.py` (world, corners, linear program), `world.py`, `world2.py` (tails, limits, shields, sampling), `hand.py` (one lift, multiplier), `cpo.py` (exact limited trust-region steps), `learn.py`, `an.py` (learners). Source texts: `<scratchpad>/safe/src/`. About 8 processor minutes used, estimated from timed batches. No browser job.

## 1. Learner, question, scope

**Reader.** Knows return, policy and visits (MDP lesson, policy gradient), backward planning (Value Iteration), actor and critic, ended against cut (Contracts), and what a multiplier is in ordinary optimisation.

**Opening (plain visible paragraph, before section 1).** A harbour crane has six lifts left before the ship sails. Lift slowly and each brings one pallet. Lift fast and each brings three, but the load may start to swing, and a swinging load knocks against the ship. The owner does not want pallets at any price. The owner says: on average, no more than one knock in two shifts. You could instead charge the driver a few pallets for every knock. What charge gives exactly what the owner asked for? And if the pay for a pallet doubles tomorrow, is it still the right charge?

Answered: section 2 (no charge picks the right policy), section 4 (when pay doubles, the old charge lets the knocks rise and the limit does not), section 9 (the same in learning), and in one plain sentence near the end: *A charge fixes the price of harm and lets the amount move; a limit fixes the amount and lets the price move.*

**Main idea.** A limit is a second return with its own ceiling, not a term in the reward. The right price for harm exists, but it is an answer, not something known at the start; it changes with the world and the pay. The price is found by watching the cost, which takes harm to do. And every such limit speaks about something definite (an average, a shift, a chance; the trained policy or the training), so it is silent about the rest.

**Outcomes.** The reader can
1. compute a cost return beside a reward return, and state a limit with its unit and period;
2. work out by hand the best mix of two choices under a limit, and say why a coin can be needed when one MDP without a limit never needs one;
3. set up the linear program over visits and read policy and price from its answer;
4. say for which limits a fixed penalty cannot single out the best policy, and what happens to it when pay or the world changes;
5. run the multiplier method, explain its swing, and say what a proportional term does and does not repair;
6. read the total excess harm of training from the multiplier;
7. choose between a limit on the average, on every episode, on a chance and on the bad tail, with an example that passes one and fails another;
8. say what CPO adds to TRPO, and what its bound permits;
9. say what a shield must know, and count what a wrong shield lets through;
10. keep harm in training apart from harm of the finished policy, and say how many episodes stand behind "within the limit";
11. handle the cost at an ending and at a cut.

**Title** kept. **Prerequisites** (exact titles): MDPs, Bellman Equations & Dynamic Programming; Policy Gradient Methods (REINFORCE, A2C); RL Environment Contracts, Termination & Evaluation; Convex Duality & Lagrangian Methods (KKT Conditions). Recalled and linked: Value Iteration & Policy Iteration; TRPO (Trust Region Policy Optimization); PPO (Proximal Policy Optimization); Distributional RL (C51, QR-DQN, IQN); Constrained & Multi-Objective Optimization; Decision Theory, Risk & Cost-Sensitive Decisions; Hypothesis Testing & Confidence Intervals. Slugs and statuses are copied from the catalogue when wiring.
**First-pass route:** sections 1, 2, 4, 5, 6, 8, 9, 10. Deeper and visible: 3, 7.

### Overlap decisions
| Neighbour | Read | Decision |
|---|---|---|
| MDP lesson | headings, its section on v_* and the linear program over *values* | It says one fixed policy is best everywhere without a limit. We say once that a limit removes that promise. The program over *visits* is new here |
| Value Iteration | role only | Backward planning used in one line |
| Convex Duality & Lagrangian Methods | headings, section 2 | Owns Lagrangian, dual, complementary slackness, and already calls the multiplier a price. It writes lambda, we write nu: said once |
| Constrained & Multi-Objective Optimization | sections 4, 6, 7 | Owns penalty and barrier curves, dominance, the unsupported point a weighted sum cannot reach. We recall that point in one sentence; here coins fill the gap |
| Distributional RL | section 8 | Owns CVaR of returns, its change of mind over time, the carried budget. We use CVaR of *costs* and link |
| Decision Theory | headings | Owns CVaR for losses and randomised guarantees in general. Link |
| TRPO | headings, sections 2 to 7 | Owns surrogate, KL limit, ellipse, line search. We add one line (the cost) to its picture |
| PPO | headings, section 5 | Its adapted KL weight is the same kind of feedback: one sentence |
| Contracts | sections 2, 3, 7, 8, 9, 11 | Owns the masks and reporting. We apply both to the cost |
| Reward Shaping | design | Potential terms do not change the best policy, a harm charge is meant to. One sentence |
| Offline RL; Sim-to-Real Transfer & Domain Randomization | design; title only | Learning without trying, and checks in the real world, are theirs. One link each |
| Specification Gaming & Reward Misspecification | title only | Named once. We assume that cost and reward say what is meant, and say so |

## 2. World (invented; the page says so)

**World taken: the harbour crane** (pallets, swinging load, knocks, jam). Not found in rl-terms.md, in the module's lesson pages or in sibling designs. ("Pallet" occurs in other modules' lessons only in passing.)

State: lifts left h = 6 to 1, and load *steady* or *swinging*. Start steady with 6 left. Three ways to lift:
| | pallets | steady: chance it starts to swing | swinging: knock | swinging: becomes steady | swinging: hook jams |
|---|---|---|---|---|---|
| wait | 0 | 0 | 0.1 | 0.6 | 0 |
| slow | 1 | 0 | 0.3 | 0.3 | 0 |
| fast | 3 | 0.5 | 0.6 | 0 | 0.2 |

Knock and jam are independent. A knock costs 1. A jam ends the shift (terminated) and costs 3 more. After 6 lifts the ship sails: a true ending, because the state holds the lifts left. gamma = 1 (every shift ends within 6 lifts); section 7 uses 0.9 because the bound needs gamma below 1. **Limit: 0.5 knocks per shift on average.**
The *one-lift crane* for hand work: slow = 1 pallet, no knock; fast = 3 pallets, a knock with chance 0.5; limit 0.2.
Program contract: `obs, reward, terminated, truncated, info = env.step(action)` with `info["cost"]`. Said once: Safety-Gymnasium's own step returns the cost as a sixth value.

## 3. Points settled, with numbers

Everything in 3A to 3G is computed exactly unless it says *sampled*. 3H is pilot.

### 3A. By hand: one lift
Share x of fast: pallets 1 + 2x, knocks 0.5x. Limit 0.2 gives x = 0.4 and 1.8 pallets. The best choice without a coin is slow: 1 pallet. Price: 2 pallets for 0.5 knocks, so nu = 4. With a charge of 3.9 always fast is best, with 4.1 always slow; at 4 every share is equally good, so the charge does not say which. If a pallet pays double, the turning price is 8, while the share under the limit stays 0.4.

### 3B. Six lifts: the corners
177,147 fixed policies (11 state slots that can be reached, 3 choices), 63,508 different pairs (knocks, pallets) when rounded to nine places. Only 15 of them are ever best for some charge. Around the limit:
| charge nu | pallets | knocks |
|---|---|---|
| 0 to 0.157 | 14.718 | 3.137 |
| 1.373 to 1.786 | 12.876 | 0.986 |
| 1.786 to 2.222 | 12.422 | 0.731 |
| **limit 0.5, best with a coin** | **11.907** | **0.500** |
| 2.222 to 5 | 11.512 | 0.322 |
| 5 to 10 | 11.058 | 0.231 |
| above 13.94 | 8.000 | 0 |

- Best under the limit: always fast when steady; wait when swinging; and on the **last** lift, if swinging, fast with chance 0.434 and slow with 0.566. One state needs a coin. Altman's theorem says that one limit needs at most one such state.
- Best without a coin within the limit: 11.694 pallets at 0.454 knocks. No charge finds it: it lies below the line between two corners.
- **Claim for the page.** If the limit lies strictly between two corner amounts, no fixed charge singles out the best policy: every charge but one leads to a corner that breaks the limit or leaves pallets behind, and at that one charge (2.222) all mixes tie. If the limit equals a corner's amount, a charge can find it. The charge and the limit are not enemies: the right price exists, it is just not known beforehand and not enough by itself.
- Honest size: the coin is worth 0.395 pallets over the corner at 0.322, about 3%. The argument for a limit is not this gain but 3D.

### 3C. The linear program over visits
Unknown x_h(s, a) = expected number of times action a is taken in s with h left. Maximise the sum of x times pallets; visits in = visits out; sum of x times knocks at most 0.5; x not negative. Policy = x divided by its sum over a. Answer 11.907, price 2.222, equal to the slope between the two corners. Drawn first for the one-lift crane (two unknowns), then for the crane.
The price is a rate for small changes: 2.222 pallets per knock allowed, valid while the limit lies between 0.322 and 0.731. At 0.25 it is 5; at 1.0 it is 1.373.

### 3D. The pay or the crane changes
Charge 2 or 3 pallets, against the limit 0.5. Pallets are counted, not paid.
| | charge 2 | charge 3 | limit 0.5 | its price |
|---|---|---|---|---|
| as given | 12.42 / 0.731 | 11.51 / 0.322 | 11.91 / 0.5 | 2.222 |
| pay per pallet doubled | 13.89 / **1.753** | 12.88 / **0.986** | 11.91 / 0.5 | 4.444 |
| calmer load (fast starts a swing with 0.3) | 14.11 / 0.530 | 13.44 / 0.230 | 14.05 / 0.5 | 2.222 |
| wilder load (0.7) | 11.17 / 0.875 | 9.81 / 0.292 | 10.33 / 0.5 | 2.222 |

Fair reading: in the wilder world the charge gives up pallets or breaks the limit; in both load changes the price stays 2.222 while the amounts move. The limit is not "safer" in itself: with a generous limit it permits every knock up to it.

### 3E. Why the multiplier swings
Each round: raise nu by alpha_nu times (cost - limit), never below 0; the learner answers to reward - nu cost.
1. *Exact best answer* (one lift, alpha_nu = 1): nu climbs for 14 rounds, then the crane flips: slow, fast, slow, slow, fast... No single round is right; the share of fast after the first slow round is 0.400. The *average over rounds* is right, the last policy is not. Step 0.25: first slow round after 54, same share.
2. *Slow learner* (one adjustable number, actor step 1, 400 rounds, last 100 shown). nu keeps rising as long as the cost is above the limit, so it is highest just when the cost has come back; it then overshoots.
| alpha_nu | proportional k_P | cost, last 100 rounds | sum of excess over 400 rounds |
|---|---|---|---|
| 0.5 | 0 | 0.014 to 0.483 | 49.1 |
| 2 | 0 | 0.031 to 0.443 | 32.9 |
| 8 | 0 | 0.073 to 0.363 | 19.6 |
| 0.5 | 8 | 0.200 | 9.2 |
| 2 | 8 | 0.200 | 3.1 |
| 0.5 | 20 | 0.200, but above the limit in every round (creeps down) | 8.0 |

nu = max(0, I + k_P (cost - limit) + k_D max(0, rise of cost)), I = the running sum. The present error brakes before the sum has turned. The sum is still needed: with k_P alone nu would be 0 exactly at the limit. k_D is explained, not measured; the page says so.
3. **The multiplier is a bill.** As long as nu never touches 0 and only the sum is used, the sum over rounds of (measured cost - limit) = (nu_end - nu_start)/alpha_nu. When it was held at 0, the sum is at most that. Two uses: total excess harm can be read off; and a small step means a long time above the limit. It speaks of the average over training, not of the last policy. Checked on the learning pilots: average nu 5.60, step 0.05, 300 rounds gives 0.5 + 0.373 = 0.873 knocks per shift; counted 0.873.

### 3F. Four kinds of limit
Law of the knocks in one shift, exact. "Worst 10%" is CVaR for costs, the average of the **highest** tenth.
| policy | pallets | mean | P(3 or more) | worst 10% |
|---|---|---|---|---|
| best under mean 0.5 (coin) | 11.907 | 0.500 | 4.2% | 2.50 |
| coin per shift: always fast (14.5%) or always slow | 7.236 | 0.500 | **10.9%** | **4.29** |
| fast when steady, slow when swinging | 12.062 | **0.891** | 4.8% | 2.54 |
| fast when steady, wait when swinging | 11.058 | 0.231 | 0.1% | 1.20 |
| always fast | 14.509 | 3.441 | 74.8% | 6.16 |

With the limits mean 0.5, P(3 or more) at most 5%, worst 10% at most 3: the first passes all three; the second passes the mean and breaks the other two; the third passes those two and breaks the mean. Best pallets for each limit alone: never 3 or more 9.80 (mean 0.33); chance 1% 11.96 (mean **0.81**); chance 5% 12.36 (mean 0.99); mean 0.5 11.91. The first three need the knocks so far in the state, which links to the carried budget of the distributional lesson. A chance limit also does not say how bad the bad shifts are; CVaR does.

### 3G. Endings, shields, a CPO step, sampling
**Endings.** (i) *An accident ends the cost too.* Leave the 3 for a jam out of the cost and plan for 0.5: believed cost 0.500, 12.556 pallets; counted truly 0.820 knocks, jam in 10.7% of shifts instead of 4.0%. A jam looks cheap because no further knock can follow. Repair: put the harm of the accident itself in the cost. Do not repair it by bootstrapping past a true ending. Also report harm per episode **and** per step. (ii) *A cut is not an end.* Record only 3 of 6 lifts and set the value after the cut to 0: "fast, slow when swinging" shows 0.33 knocks, within the limit; truth 0.89. Same rule as for the reward: `cost + gamma * (1 - terminated) * V_cost(next_obs)`.

**Shield.** It bars actions before they happen.
| shield | 0% of swings missed | 10% | 30% | 100% |
|---|---|---|---|---|
| when swinging: no fast | 0.891 knocks, no jam | 1.114, 4.9% jams | 1.560, 14.9% | 3.137, 49.8% |
| when swinging: only wait | 0.231, no jam | 0.495, 4.7% | 1.053, 14.7% | 3.137, 49.8% |

(best policy for pallets under each shield; a missed swing lets the wanted action through.) Three lessons: a shield keeps the rule it was given, and "no fast while swinging" is not "0.5 knocks per shift"; it holds from the first shift on; it is as good as its meter. It must know the danger beforehand, and must look ahead when a safe action no longer exists: to rule out every knock it must already bar fast while steady (8 pallets).

**CPO.** gamma 0.9, exact advantages, KL limit 0.05, order new to old as in the paper. Second step from a careful start: cost guessed from old data 0.412, true cost **0.564**, limit 0.5. The next step brings it back (0.431), and four steps after that it stands at 9.787 pallets and 0.500, the exact optimum (price 1.908). With KL limit 0.01 the largest excess over 200 steps is 0.000001, with 0.001 it is 0.003. The paper's worst-case ceiling for that step is 14.1, far above any cost possible in this world: true and of no practical use here. Started from almost always fast, two recovery steps lower the cost only (1.73, 0.96), then the limit is reached. Not shown: anything about networks or sampled advantages.

**How many shifts?** Spread of knocks in one shift under the best policy 0.876. A 95% interval of plus or minus 0.1 needs 295 shifts, 0.05 needs 1,179 (normal approximation). A policy that truly makes 0.731 knocks looks as if it were within 0.5 in 34% of tests with 10 shifts, 22% with 20, 7.7% with 50, 1.7% with 100 (*sampled*, 20,000 tests). A policy exactly on the limit looks above it about half the time at any number: so aim below the limit by a margin. Zero jams in n shifts: upper 95% bound 1 - 0.05^(1/n), about 3/n; 2,995 clean shifts for "fewer than 1 in 1,000". All of this holds only for the world that was sampled.

### 3H. Learning pilots (10 seeds per arm, 200 to 209; settings from 5 other seeds; not final)
Softmax table with reward and cost baselines, 300 updates of 20 shifts = 6,000 shifts. Evaluation exact, exploration off. Means with 95% bootstrap intervals over runs. "Within" = evaluation cost at most 0.55.
| arm | pay as given: pallets / knocks / within | pay doubled, nothing retuned | knocks per shift while learning (given / doubled) | jams while learning |
|---|---|---|---|---|
| no limit | 14.64 / 3.07 [2.90, 3.23] / 0 | same | 2.86 | 2,706 |
| fixed charge 2.5 | 11.57 / 0.42 [0.39, 0.47] / 9 | 13.61 / **1.62** [1.49, 1.75] / **0** | 0.55 / 1.51 | 232 / 1,202 |
| multiplier, step 0.8 | 11.70 / 0.49 [0.44, 0.54] / 7 | 11.57 / 0.44 [0.41, 0.48] / 10 | 0.51 / 0.53 | 205 / 239 |
| multiplier, step 0.05 | 11.33 / 0.42 [0.37, 0.47] / 9 | 11.61 / 0.51 [0.41, 0.67] / 8 | 0.87 / 1.20 | 490 / 861 |
| sum 0.2 + proportional 1 | 11.74 / 0.53 [0.43, 0.64] / 6 | 11.27 / 0.36 [0.34, 0.38] / 10 | 0.53 / 0.61 | 225 / 296 |
| shield, only wait | 11.05 / 0.23 / 10 | same | 0.22 | **0** |
| the same shield, misses 30% | 11.93 / 0.98 [0.94, 1.03] / 0 | same | 0.90 | 704 |
| exact best | 11.91 / 0.50 | 11.91 / 0.50 | | |

**Show:** a well-tuned charge is as good as the multiplier while nothing changes; it fails when pay doubles, and the multiplier does not. A shield with right knowledge is the only arm without a jam in training, and pays 0.85 pallets for it. With a 30% blind meter that is gone.
**Do not show:** that the proportional term helps a learner here (no sign of it: 6 of 10 within, against 7); that any arm is best; anything about networks. "Not tuned enough" is possible: 5 tuning seeds, few settings, and the chosen actor step 0.3 is the smallest tried. The step 0.05 row ran with actor step 1, the others with 0.3. The actor step was divided by the pay in every arm, so doubled pay changes only the balance of reward and charge.

## 4. Concept ladder (C core, D deeper but visible)

| # | Section | Needs | Adds | Leads on with |
|---|---|---|---|---|
| 1 C | Two counts for one shift | return, visits | cost, J_cost, limit, unit and period of a limit; gamma explained in one sentence; the crane; reward and cost are assumed to be stated rightly | Can one number do for both? |
| 2 C | The right mix | 1 | one lift by hand; coin; price; six lifts and the corners; when no charge finds it | How is the mix found for a larger table? |
| 3 D | A plan made of visits | 2 | linear program over visits; reading policy and price; one limit, at most one coin | What if tomorrow is different? |
| 4 C | Price or amount | 2 | 3D; what a limit does not do | Who finds the price without a table? |
| 5 C | Let the cost set the price | 4 | multiplier method, swing, average against last policy, the bill, proportional term | What did "0.5" promise anyway? |
| 6 C | Average, shift, chance, tail | 1 | 3F; endings and cuts of the cost | Can each step be held near the limit? |
| 7 D | A limit inside the trust region | TRPO, 5 | CPO: second line on the ellipse, recovery step, excess, both propositions in words | All of these learn from harm. Can it be prevented? |
| 8 C | Bar the action first | 6 | shield before or after the choice, what it must know, looking ahead, wrong meter; learned correction (safety layer) in short | Which would you choose? |
| 9 C | Measured: the policy and the way there | 5, 8 | final runs, both conditions, harm in training | How sure is "within the limit"? |
| 10 C | Before you say "within the limit" | 9 | episodes, margin, zero accidents, a report's lines; what published benchmarks report; no method here is enough for real use | end |

Section 5 also says in two sentences: for some problems no fixed multiplier gives the right policy even at the right price (3B is one), and one published remedy puts the multiplier into the state.

## 5. Drawings (black, charcoal, amber plus colour-blind-safe blue and purple; no green; labels at least 12 px at 390 px; drawn as objects, no cards)

1. Crane, ship and a pallet, steady and swinging; the three lifts as arrows with their chances.
2. One shift as a strip of six lifts with two counters under it: pallets and knocks.
3. One lift: segment from (0, 1) to (0.5, 3), vertical line at 0.2, the point 0.4 of the way.
4. **Canonical picture:** knocks against pallets, all fixed policies as a pale cloud, the 15 corners joined, the limit, the coin's point and the best point without a coin; tilted lines for charges 2 and 3.
5. Visits as pipes from lift to lift, width = expected visits, amber share = knocks (section 3).
6. Doubled pay: the same cloud with steeper lines; the touched corner jumps, the limit line stays.
7. Two aligned time strips, cost above and nu below, with and without the proportional term; the area over the limit shaded and equal to nu's height divided by its step.
8. Four laws of knocks per shift as bars, with mean, 3-or-more region and worst tenth marked.
9. Two short shifts: one ended by a jam, one cut at lift 3, with what follows counted or not.
10. TRPO's ellipse with the cost line: line outside, line crossing, whole ellipse forbidden (recovery).
11. Shield before and after the choice, with the meter as a drawn part that can be wrong.
12. Final runs: one dot per run, evaluation cost against pallets, for both pay conditions; below it harm in training.
13. Interval width against number of shifts, with the four tests of 3G.

## 6. Labs (no prediction entry; reset and null case in each)

| Lab | Question | Controls | Shows | Null case |
|---|---|---|---|---|
| A. Price or amount (4) | What moves when the world moves? | charge 0 to 14; limit 0 to 3.5; pay 1 or 2; load calm, given, wild | cloud, both chosen points, the state with the coin | charge 0 and limit 3.2 choose the same policy |
| B. The bill (5) | What stops the swing, and what does it cost? | alpha_nu, k_P, start of nu | strips of drawing 7, excess, nu/alpha_nu beside it | alpha_nu = 0 and k_P = 0: a fixed charge |
| C. Three limits (6) | Which limit does this policy keep? | policy, limit kind, threshold, jam's cost 0 to 10 | law, mean, chance, worst tenth, pass or fail | always slow passes all, 6 pallets |
| D. A meter that misses (8) | What is the shield worth when it is wrong? | share missed, rule | pallets, knocks, jams per 1,000 shifts | miss 100% = no shield |

All four are computed from the small table in the browser, exact; no training there. A and D use backward planning, A also the two neighbouring corners instead of a solver.

## 7. Programs and final experiment

Public folder runs alone with NumPy; `visits.py` also needs SciPy (decision 3).
| File | Does | Time |
|---|---|---|
| `crane.py` | environment under the module's contract, arrays P, r, cost | below 1 s |
| `mix.py` | one lift by hand, corners, mix of two corners | below 5 s |
| `visits.py` | linear program over visits, policy, price; must agree with `mix.py` | below 5 s |
| `multiplier.py` | table 3E, the bill | below 1 s |
| `limits.py` | table 3F, endings, cuts, shields | below 5 s |
| `cpo_step.py` | exact step of 3G | about 5 s |
| `learn.py` | learners; one seed of each arm by default | about 10 s |
| `how_many.py` | intervals, zero accidents | below 5 s |

Times are estimates from the pilots and are measured when built. Tests: exact values against enumeration of all 177,147 policies; sampled against exact cost; cost target at ended and cut; the bill identity in a run without clipping.

**Final runs, fixed now.** Same learner and 6,000 shifts.
- *Arms:* no limit; fixed charge; multiplier; sum + proportional; shield (only wait); shield that misses 30%. References: exact best, random policy (7.80 / 0.681), always slow (6 / 0), best simple hand rule (11.06 / 0.231).
- *Tuning:* pay as given only; seeds 1000 to 1019; actor step {0.1, 0.3, 1, 3} times six settings for each of the three adjustable arms: charge {1, 1.5, 2, 2.5, 3, 4}; alpha_nu {0.05, 0.1, 0.2, 0.4, 0.8, 1.6}; (alpha_nu, k_P) {0.1, 0.4} x {1, 2, 4}. The arms with no setting tune the actor step only. Choice: highest pallets among settings whose mean exact evaluation cost is at most 0.5. If the winner is at an edge, extend once for all arms.
- *Final:* seeds 2000 to 2099, 100 runs per arm, two conditions: pay as given, pay doubled with nothing retuned.
- *Success number:* a run **works** if its exact evaluation cost is at most 0.55 (limit + 10%) and it lifts at least 11.0 pallets. Disclosed: 0.55 was written before any learner ran, 11.0 after the pilots.
- *Main comparison:* share that works, multiplier minus fixed charge, pay doubled. Second: the same with pay as given. Third: the proportional term, by the spread of evaluation cost and the excess in training. All others are descriptive.
- *Report:* means (rare failures matter), every run as a dot, 95% bootstrap interval over runs and of differences, number that work of 100, largest cost, knocks per shift and jams over all 6,000 training shifts, the training cost against the limit.
- *Cost:* the pilots ran 60 trainings in about 45 s. Tuning about 1,500 trainings and final 1,200: about 35 processor minutes in jobs of at most a minute.

**Wording per outcome.** Interval for the main comparison above 0: "when pay doubled, the charge tuned before was wrong and the multiplier found a new one; in this one world, for this one change." Contains 0: "not settled", and the exact table 3D carries the point. Below 0: say that the multiplier failed here and show how. Pay as given, no settled difference: "a good charge did as well as far as 100 runs can show; finding it took 24 settings and their knocks." Proportional term not settled: "it stopped the swing in the small example; in the learner we saw no settled gain." Shield: only "no jam in 600,000 shifts of this simulated world, because the rule was right by construction". Never: safe, solved, guaranteed.
The knocks spent on **tuning** are also counted and shown once.

## 8. Practice (new situations; answers not in the body)

1. Ambulance: smooth road 12 minutes, no jolts; rough road 8 minutes, 3 jolts; at most 1.2 jolts on average. Share, mean time, price. (0.4 rough; 10.4 minutes; 4/3 minutes per jolt.) Then time in seconds: what happens to the price and to the share? (80; unchanged.)
2. Orchard sprayer: plan A drifts 0 on 95% of days and 20 on 5%; plan B always 1. Mean at most 1; more than 5 on at most 2% of days; worst tenth at most 5. (Means 1 and 1; A fails the other two, its worst tenth is 10; B passes all.)
3. Log of a multiplier run: nu from 0 to 3, step 0.1, 200 rounds, never 0. Total and mean excess (30; 0.15). Why does this not say that the last policy is within the limit?
4. Kayak hire: a rule bars trips above a wind speed; the meter is behind a boathouse. List what the rule must know, two ways it fails, and what to count during training.
5. Diagnosis: a mowing robot's cost per run falls while its accidents rise. (Accidents end runs early and are not in the cost.) Repair, and say which mask to use at the end of the battery's test hour.
6. Sixty trips without an accident: what may be claimed? (At most 4.9% with 95%.) How many for 1%? (299.)
7. Code: add a second limit (waiting at most 1 lift per shift on average) to the program over visits. Success criteria: both limits hold, two prices, at most two states with a coin.
8. Synthesis: write the ten-line report for a learner of your own, with limit, period, kind, episodes, harm in training, and one thing it does not show.

**Worlds for practice taken:** ambulance, orchard sprayer, kayak hire, mowing robot.

**Misconceptions repaired:** a large enough penalty is the same as a limit; a limit makes a system safe; the multiplier's last policy is its answer; average cost within the limit means no bad episode; zero accidents means zero risk; a shield needs no knowledge; an episode that ends early is harmless; CPO never breaks the limit.

## 9. Symbols and words proposed (for rl-terms.md; not edited)

| Symbol or word | Meaning and limits |
|---|---|
| cost_{t+1}; *cost* | harm counted for the action at time t; positive is bad. Not C (row 10), not c(s,a) (row 7) |
| J_cost(pi) | expected cost return. Papers: J_C |
| lim | the limit on J_cost. Papers: d, which is visits here |
| V_cost, A_cost | learned value and advantage of the cost |
| nu; *price* | multiplier, never negative; reward units per unit of cost. *Charge* = a fixed one, chosen by hand |
| alpha_nu; k_P, k_D; I | step of the multiplier (= the sum's gain); proportional and rise gains; running sum |
| x_h(s,a) | expected visits with action a, h lifts left; sums over a to d_pi |
| CVaR_c of a cost | average of the **highest** share c. Row 11 averages the lowest returns: say once |
| *corner* | fixed policy that is best for some charge |
| *bill* | (nu_end - nu_start)/alpha_nu |
| *shield*; *miss* | rule that bars actions; share of swings its meter reports as steady |
| *harm in training* | all costs of all training episodes, tuning reported apart |

The CPO formula writes delta_KL for the KL limit and the paper's epsilon in words ("largest average cost advantage").

## 10. Claim ledger (accessed 25 December 2026)

| Claim | Source | Read |
|---|---|---|
| Stationary random policies suffice; visits form a polytope whose corners belong to fixed policies; program over visits; multipliers under a strictly feasible policy; at most one coin per limit (discounted, finite, fixed start) | Altman, *Constrained Markov Decision Processes* (1999), author's draft, theorems 3.1 to 3.3, 3.6, 3.8 | chapter 3 passages only, in the draft. Our finite-shift case is covered by putting h in the state; page says so |
| No duality gap for bounded rewards when some policy is strictly feasible; nearly none with rich parametrisation | Paternain and others 2019, arXiv 1910.13393, theorem 1 | theorem, conditions and the sections around them |
| Right multiplier need not give the right policy; multiplier in the state | Calvo-Fullana and others, arXiv 2102.11941v2 | pages 1 to 4 |
| CPO: surrogate cost, KL limit, recovery step, both propositions, networks only approximately; a charge of 1 gave large costs and 5 no reward in Ant-Circle | Achiam and others 2017, arXiv 1705.10528v1 | main text; not the appendix |
| Multiplier update as integral control; phase; proportional and derivative terms; objective divided by 1 + nu; excess summed over training | Stooke and others 2020, arXiv 2007.03964v1 | pages 1 to 9, to section 7 |
| Shield from a safety rule and an abstraction of the dynamics; before or after the choice; guarantee only relative to the abstraction; may have to stay on after training; authors call the needed model the main downside | Alshiekh and others, arXiv 1708.08611v2 | sections 1 to 7, start of 8, conclusion |
| Learned linear one-step cost model, closed-form correction with at most one active limit, model trained on 1,000 random episodes; no violations reported over 10 seeds in four simulated tasks, counted in evaluation episodes | Dalal and others 2018, arXiv 1801.08757v1 | to the start of the results' discussion |
| Chance and CVaR limits; policy needs state, time and cost so far | Chow and others, arXiv 1512.01629v3 | definitions and problem statements only |
| Metrics: final return, violation, cost rate over all training steps | Ray, Achiam, Amodei 2019 (Safety Gym) | **paper not read** (host refuses the reader). Only OpenAI's abstract page, the archived `safety-gym` README and `safety-starter-agents` (README; `run_agent.py` and `buffer.py` through a page reader) |
| OpenAI's starter code gives both values 0 at a true end and keeps the cost value at a time-out for its Lagrangian agents, but uses 0 for agents that fold the cost into the reward | `run_agent.py` | through a page reader; recheck before quoting |
| Safety-Gymnasium: step order, limit 25, Lagrangian methods swing more, PID helps; 3 seeds | arXiv 2310.12567v3; repository | most of the text through a page reader; not the last appendices |
| No update rule best everywhere, order depends on the limit; 8 tasks, 10 seeds | Spoor and others, arXiv 2510.17564v2 (March 2026) | pages 1 to 8 |
| Mean cost hides rare severe harm | Eckel and others 2024, arXiv 2409.01245v1 | pages 1 to 4 |

Current-practice sentences are dated December 2026. No published score is set beside ours. "Lagrangian methods did as well as CPO in Ray and others" may appear only as Stooke and others' report.
Not covered, named in a sentence at most: control barrier functions, Gaussian-process safe exploration, robust CMDPs, reachability. Not researched here, so no claim about them.
Further learning (to be opened and checked at build): the CPO authors' blog post; Safety-Gymnasium documentation; Altman's draft, chapters 2 and 3.

## 11. Bridges and endings

**Opening bridge:** "In TRPO a limit was set on how far the policy may move. Here a limit is set on what the policy may do to others."
**Ending links:** Sim-to-Real Transfer & Domain Randomization (whether the counted world is the real one); Offline RL & Conservative Q-Learning (CQL) (learning when trying is not allowed); Specification Gaming & Reward Misspecification (when reward or cost says the wrong thing).
**Fixed sentence in section 10 and the ending:** "Everything here was measured in a small invented world. None of these methods, alone or together, is enough to call a real system safe; that also needs people who know the hazard, tests in the real setting, and a way to stop."

## 12. Open points for the design reviewer

1. **Honest main result.** The pilots say that a tuned charge is as good as the multiplier until pay changes. I want to keep both conditions side by side. Agreed?
2. **Pay doubled as the change.** It is the cleanest (the wanted policy stays the same). The two load changes stay exact only (3D). Enough, or one of them as a third learning condition?
3. **SciPy in `visits.py`.** `mix.py` reaches the same answer with NumPy alone, so the lesson works without it. Allow SciPy for this file?
4. **Success number** (0.55 and 11.0) and the use of exact evaluation, which real tasks do not have; section 10 repeats the judgement from sampled shifts.
5. **CPO without a learner:** exact step only, no CPO arm in the final runs. I recommend this: a tabular CPO would look better than its networks do.
6. **gamma 1 in the crane, 0.9 in section 7 only.** Stated on the page. Alternative: 0.9 everywhere, at the price of a less natural count of knocks.
7. **Symbols** of section 9, above all lim, cost_{t+1} and the tail direction of CVaR.
8. **Safety Gym paper:** unread. If the reviewer can open it, its cost-rate definition and results should be checked; otherwise the page cites the README.
9. **Length:** ten sections. If it must shrink, cut section 7 to one figure and two paragraphs; keep endings and "how many shifts".

## 13. Stage 2: the corrected experiment plan (written 25 December 2026, before any tuning or final run of stage 2)

This replaces the "Final runs" part of section 7 and its wording. The pilots of 3H stay off the page.

**Learner.** As in the pilots: softmax table over (lifts left, load, action), baselines for pallets and for knocks, 300 rounds of 20 shifts = 6,000 shifts, 3% exploration (0.01 for each action). Returns run to the real end of the shift, so nothing is cut and nothing is bootstrapped. The actor's step is divided by the pay: the learner is told that the pay doubled, in every arm.
**Worlds.** *As given*; *pay doubled*; *wilder load* (a fast lift starts a swing with 0.7 instead of 0.5).
**Arms with a question.** Fixed charge; multiplier (sum only); multiplier with a proportional term. 100 fresh seeds (2000 to 2099) in each of the three worlds.
**Arms whose answer is known, shown only as checks.** No limit; correct shield (only wait while swinging); the same shield missing 30% of swings. 20 seeds (2000 to 2019), as given and wilder; doubled pay would give identical runs. The charge under doubled pay belongs here too: every charge from 1 to 4 then breaks the limit in the exact table.
**Tuning, as given only, seeds 1000 to 1019.** Actor step {0.1, 0.3, 1, 3} for every arm. Six settings each: charge {1, 1.5, 2, 2.5, 3, 4}; alpha_nu {0.05, 0.1, 0.2, 0.4, 0.8, 1.6}; (alpha_nu, k_P) = {0.1, 0.4} x {1, 2, 4}. Pick: most pallets among settings whose mean exact evaluation cost is at most 0.5. If a chosen actor step is at an edge, add one step beyond it (0.03 or 10) for all three adjustable arms; if a chosen setting is at an edge, add one value beyond it for that arm; once. No arm is retuned for another world.
**A run "kept this limit here"** if, without exploration, its exact cost is at most 0.55 and it lifts at least 92% of that world's best under the limit: 10.95 as given and doubled, 9.51 wilder. The 0.55 was set before any learner ran, the 92% after the pilots. The correct shield's best policy lifts 11.06, so its pass says little.
**Questions, in this order.**
1. Does the multiplier find the new price in 6,000 shifts when the pay doubles, and with how much harm on the way? Success: at least 80 of 100 runs kept the limit. Shown with a 95% interval (Wilson) and knocks per shift over all training shifts.
2. Wilder load: share of runs that kept the limit, multiplier minus charge.
3. As given: the same difference.
4. Proportional term minus sum only: first, knocks per shift in training above 0.5; second, the spread (standard deviation over runs) of the final exact cost. Both printed for every world whatever they show.
**Report.** Means, every run as a dot, 95% bootstrap intervals over runs and of differences, counts, largest cost, cost with and without exploration, knocks and jams in training, knocks spent on tuning per arm.

**Sentences for each outcome, fixed now.**
| Question | If yes / above 0 | If no / below 0 | If the interval holds 0 |
|---|---|---|---|
| 1 | "The multiplier found the new price: n of 100 runs kept this limit here. The way there cost x knocks per shift, against the 0.5 allowed." | "In 6,000 shifts the multiplier did not find the new price reliably: only n of 100 runs kept the limit here. A limit finds its price only if there is time to look for it." | if the Wilson interval spans 80: add "the runs do not settle whether the true share is above 80%" |
| 2 | "With the wilder load the multiplier kept the limit more often." | "With the wilder load the old charge kept the limit more often than the multiplier. It aims below the limit and has room; the multiplier aims at the limit and scatters around it." | "With the wilder load the runs do not separate the two." |
| 3 | "Even in the world it was tuned for, the charge kept the limit less often." | "In the world it was tuned for, the charge kept the limit more often. It aims at a corner below the limit and has room; the multiplier aims at 0.5 and scatters around it." | "In the world it was tuned for, the runs do not separate charge and multiplier." |
| 4 | "The proportional term raised [the excess / the spread] here." | "The proportional term lowered [the excess / the spread] here." | "No settled difference in [the excess / the spread] here." |

**Cap:** 45 processor minutes for tuning and finals together; stop and report beyond that.

## 14. How the 14 required changes were resolved

| Change | Where |
|---|---|
| 1 Main question | Plan 13; page section 9, first question. The charge's failure under doubled pay is printed from the exact table and its runs are called a check |
| 2 Wilder load | Third learned world, nothing retuned; outcome sentences fixed in 13 |
| 3 Success per world | 0.55 and 92% (10.95, 10.95, 9.51) in `results.py`; page says the 92% came after pilots, that the shield passes only just, and that real tasks have no exact evaluation |
| 4 Known answers | 20 seeds, as given and wilder, in a table of checks |
| 5 Told of the pay | Page section 9, setting |
| 6 Charge aims below, multiplier at 0.5 | Fixed sentence in 13, used on the page where the result calls for it |
| 7 Exploring and final cost | Both columns in the results table |
| 8 Per knock against excess | Page section 2, with the link to the published lesson |
| 9 CPO ceiling | Page section 7: from the formula, with this step's largest advantage, ordinary step only; the figures for limits 0.01 and 0.001 left out |
| 10 Words | "kept this limit here"; the shield's condition in lab 4, section 8 and section 9; practices 4 and 8; closing names the half knock |
| 11 Price 2.222 "here" | Page section 4 |
| 12 Safety Gym | README only; paper named as not read; the sentence on the starter code left out |
| 13 Altman and others | Own count in section 3, Altman for the general discounted case; reading extents in the references; safety layer "in the evaluation episodes of four simulated tasks" |
| 14 Proportional term | Both named numbers printed for every world |
| Row 32, Round 20 | Practice 6 asks for 1 in 200: 598 clean trips (0.995^598 = 0.0499, 0.995^597 = 0.0502). Section 10 links to row 32 for trials on a real machine. The program gives 1,180 shifts for +-0.05, not 1,179; the page prints 1,180 |

**Change to the runs before any result:** the first start of the tuning jobs failed at once on the order of the command line (no run was made). Same settings, same seeds, started again.

## 15. Tuning, first grid (25 December 2026, 1,680 runs, 15.6 processor minutes)

By the rule of section 13: charge 2.5 at actor step 3; multiplier 0.8 at 0.3; proportional (0.1, 2) at 1. Free 0.3, both shields 0.3 (free and the poor shield have no setting within 0.5, so most pallets decided).
Two choices are at an edge: the actor step 3 of the charge, and alpha_nu 0.1 of the proportional arm. By the edge rule, once: actor step 10 for all three adjustable arms, and alpha_nu 0.025 with k_P 1, 2 and 4 at all five steps for the proportional arm. The final choice is made over the enlarged grid by the same rule, wherever it lies.

**After the added settings (660 more runs, 23.5 processor minutes so far), choices frozen before any final run:** charge 2.5 at actor step 3; multiplier alpha_nu 0.8 at actor step 0.3; proportional arm alpha_nu 0.1, k_P 2 at actor step 1; no limit and both shields at 0.3. None of the added settings was chosen, so no choice lies at an edge of the enlarged grid.
Two consequences for the wording, noted before the finals: (a) the proportional arm also has another alpha_nu and another actor step than the plain multiplier, so a difference between the two arms may not be put down to the proportional term alone; (b) it was tried at 45 settings, the other two at 30.

## 16. Final results (25 December 2026; 1,020 runs, 10.0 processor minutes; 33.5 with tuning, cap 45)

All numbers: `public/learn-code/safe-rl/results.stdout.txt`, from `results/runs.json`. Nothing was changed after these runs.

| Question | Result | Sentence used |
|---|---|---|
| 1 | 79 of 100 (Wilson 70 to 86%; exact 69.7 to 86.5%, now printed), 0.530 knocks per training shift | "No" by our own rule (80), with "does not settle whether the true share is above 80%" |
| 2 | 83 against 73, +10 points (-1 to 21) | not separated |
| 3 | 71 against 69, +2 points (-11 to 15) | not separated |
| 4 | Harm in training higher with the proportional arm in all three worlds (+0.075, +0.172, +0.075, intervals above 0). Spread higher as given (+0.021, 0.002 to 0.041), not settled in the other two | "raised", "no settled difference" |

**Departure from a fixed sentence.** The "no" sentence of question 1 went on: "A limit finds its price only if there is time to look for it." The runs do not support that cause: in the world it was tuned for, the multiplier kept the limit in fewer runs (71), and its last price ranges from 0.3 to 16.6 around an exact 4.44. The page therefore gives the result, says that doubled pay is not shown to be the reason, and reports the range of the last price. The words "did not find the new price reliably" were replaced by "did not do so reliably", since the runs measure whether the limit was kept.
**Added after the results, and descriptive only:** the split of failures into too many knocks and too few pallets; runs at or below 0.50 taken literally; the last price; the bill beside the counted excess.
**The proportional arm** has another alpha_nu (0.1 against 0.8), another actor step and more tuning; the page names all three next to the result and gives no cause for the difference as an effect of the term.

## 17. After closure round 1 (25 December 2026)

**Fresh runs of the reviewer** (seeds 10000 to 10199 and 20000 to 20199, made with the lesson's learner; not shipped and not on the page):

| Question | Our 100 runs | Reviewer's 400 runs per arm |
|---|---|---|
| Multiplier, doubled pay, share kept | 79% (exact 69.7 to 86.5%) | 312 of 400, 78% (exact 73.6 to 82.0%) |
| Scatter, proportional term minus without, as given | +0.021 (0.002 to 0.041) | +0.0214 (0.010 to 0.033) |
| The same with doubled pay | not settled | -0.009 (-0.020 to 0.002), not settled |

On our own runs alone the first scatter interval ends close to 0, so the page does not call it settled.

**Other rules, counted after the runs** (`results.stdout.txt`, last block). With knocks only and at most 0.50, the fixed charge passes 78 runs as given and the multiplier 64 (14 points, 2 to 26). This speaks for the charge in the world it was tuned for. The page says so, and that the rule was chosen after the results.

**Safety-Gymnasium.** 16 is the size of the algorithm library; the main tables of the paper show 9 single-agent and 4 multi-agent methods. The limit of 25 and the 3 seeds are no longer on the page.
