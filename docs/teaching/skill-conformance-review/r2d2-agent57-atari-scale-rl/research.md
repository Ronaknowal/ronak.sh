# R2D2, Agent57 & Atari-Scale RL: stage 1 design

Topic id `r2d2-agent57-atari-scale-rl`, row 20 of the Reinforcement Learning module. Design only, 24 December 2026. No lesson file, manifest entry or build yet. Port 7520, build folder dist-atari, files `atari-scale`, CSS prefix `ats-`. The catalogue holds only a title and there is no topic note, so the scope comes from the assignment and the neighbours.

**Goal.** Given the description of a large value-based agent, the reader can say what each part repairs and what it costs, compute its small pieces by hand (a rescaled value, a novelty score, a sequence priority, a bandit choice, a cut return), and read a published Atari table without being misled by the way it is averaged.

**Opening (plain visible paragraph, real scores).** Two programs have learned the same 57 Atari games. The first scores on average 5,662% of a human tester, but in six games it stays below the human, and in two of those below random play. The second averages 4,766%, almost a thousand points less, and passes the human in every one of the 57. Which one is better? And what had to be added to a game-playing program before no game was left out?

**Answer near the end.** It depends on the question. Asked for the biggest scores, the first (MuZero) leads by mean, median and middle-half mean. Asked whether any game is still out of reach, the second (Agent57) leads. The second question is what the added parts were built for.

**Main idea.** Each part answers one failure: one exploring habit is not enough, a long game does not fit in one replayed piece, huge scores swamp the network, a rare prize is never found, and one balance of curiosity and patience does not suit every game. The final number then depends on how 57 games are turned into one, and on how many frames were allowed.

**Title.** Keep the catalogue title.

## 1. Overlap decisions

| Lesson | What it teaches | Decision here |
| --- | --- | --- |
| DQN & Rainbow Extensions, row 10 | replay, slow copy, double and dueling, n-step targets, priorities, sum tree | Recall in two sentences and link. New: who sets the first priority, one exploration rate per actor, priority of a whole piece |
| Partial Observability, row 9, section 9 | zero start, stored state, lead-in as ideas; a trained network with replaced memories; masks | Recall and link. New: the R2D2 system and lengths, staleness as a sum of two errors, training with each start |
| A3C, IMPALA & Scalable Distributed RL, row 19 (its design was read today) | actor, learner, queue, policy lag, V-trace, which part limits | Recall *actor*, *learner*, *policy lag*. Ape-X is here: the brief's table lists it under 19, but both assignments and row 19's design give it to 20 |
| Reward Shaping & Intrinsic Motivation, row 18 | count bonus, RND, two value heads, detachment | Recall RND and two heads. New: a score within one episode, the product of two scores, a family, separate networks |
| Exploration vs Exploitation, row 4 | UCB, changing world, fading counts `keep` | Recall. New: a window instead of fading, and policies as arms |
| Off-Policy, row 5 | ratios, coverage | One sentence. The return trace is shown only for a greedy target |
| RL Environment Contracts, row 7's evaluation part | normalised score, IQM over runs, bootstrap, best-checkpoint bias | Recall the definitions. New: what averaging over *games* does, caps, human reference, frame budgets, sticky actions |
| Model-Based RL, row 22; Landmark systems, row 30 | MuZero | MuZero appears only as a column of scores |

**Prerequisites to propose (titles checked in `reader-order.js`; copy the ids at build time):** DQN & Rainbow Extensions; Partial Observability, Belief States & Recurrent Policies; Reward Shaping & Intrinsic Motivation (Curiosity, RND); A3C, IMPALA & Scalable Distributed RL; Exploration vs Exploitation (ε-greedy, UCB, Thompson Sampling). Those not published when this is built are named with "(planned)" and no anchor.

## 2. Worked world: the night archive

A new world, not in rl-terms.md. A robot clerk works in an archive at night. A label on the parcel at the desk (called a lamp in the first design, renamed after the review) says at the start which of two doors is right. Then comes a dark corridor, then the doors. For novelty the same building has three wings with 3, 4 and 6 rooms in a row behind the desk. The return is reported undiscounted unless stated.

## 3. The mechanisms, each with its small check

"Exact" means enumerated or solved. "Simulated" means many random runs.

### 3.1 Many actors, one replay (Ape-X)

- **One rate per actor (exact).** A corridor needs L right steps with 4 actions, and a side door needs one particular other action at the end. Chance per night: (1 - 3 eps/4)^L * eps/4. The best single eps depends on L: 0.222 at L = 5, 0.026 at L = 50, 0.0066 at L = 200. In general it is K/((K-1)(L+1)).
- Eight actors on a ladder from 0.4 down to 0.4^8 = 0.00066, 1,000 nights in all, chance of finding the door at least once:

| | L = 5 | 20 | 50 | 100 | 200 |
| --- | --- | --- | --- | --- | --- |
| ladder | 0.999 | 0.884 | 0.585 | 0.354 | 0.192 |
| all at 0.4 | 1.000 | 0.077 | 0.000 | 0.000 | 0.000 |
| all at 0.05 | 1.000 | 0.997 | 0.843 | 0.239 | 0.006 |
| all at 0.01 | 0.910 | 0.884 | 0.820 | 0.692 | 0.426 |

  **The ladder does not win.** One well-chosen rate (0.01) is as good or better at every L from 20. The ladder never collapses, unlike 0.4 or 0.05, and needs no knowledge of L. Say exactly this. The Ape-X authors also found the full range only "slightly better" than six fixed values, and not essential.
- **Who gives the first priority (simulated, 10 seeds).** Store of 20,000, 132 arrivals and 102 draws per update (Ape-X's 12,500 and 9,700 per second, scaled), 5% of items surprising (made-up priorities 1 and 0.1), eta = 0.6.

| First priority | draws that are first draws | draws that hit a surprising item | median age of a draw, updates |
| --- | --- | --- | --- |
| largest so far | 85% | 6.8% | 64 |
| worked out by the actor | 66% | 17.3% | 75 |

  With the old rule almost all drawing power goes to seeing new items once. The paper calls this a "myopic focus on the most recent data".

### 3.2 Pieces of play and their priority (R2D2)

Pieces of 80 steps, neighbours share 40, never across an episode's end. Priority = eta_mix * largest |delta| + (1 - eta_mix) * mean |delta|, with 0.9. Example: one error of 10 among 79 of 0.1 has mean 0.224, below a flat piece of 0.5; the mixed priority is 9.02 against 0.5.

### 3.3 An old memory, and what a lead-in repairs

- **Simulated, 4,000 streams of random inputs, linear memory h_t = k h_{t-1} + w o_t.** Mean error of the memory at the start of the trained part, in units of its spread:

| Case | start | lead-in 0 | 5 | 10 | 20 | 40 |
| --- | --- | --- | --- | --- | --- | --- |
| small change (k 0.95 to 0.96, w 1 to 1.1) | zero | 0.80 | 0.65 | 0.53 | 0.35 | 0.16 |
| | stored | 0.17 | 0.14 | 0.11 | 0.08 | 0.03 |
| the code changed sign (w 1 to -1) | zero | 0.80 | 0.62 | 0.48 | 0.28 | 0.10 |
| | stored | 1.60 | 1.23 | 0.96 | 0.56 | 0.20 |
| long memory, small change (k 0.99 to 0.992) | zero | 0.80 | 0.77 | 0.74 | 0.68 | 0.57 |
| | stored | 0.17 | 0.16 | 0.15 | 0.14 | 0.12 |

  A lead-in of l steps multiplies the starting error by k^l (exact for this memory). Long memories repair slowest. A stored state is usually closer than zero, but not always. Null case: unchanged weights, stored error 0.
- **Learned pilot.** Section 5, pilot A.

### 3.4 Large scores (value rescaling)

`compress(x) = sign(x)(sqrt(|x|+1) - 1) + 0.001 x`; the target is `compress(R + gamma * expand(Q))`. 1 becomes 0.415, 100 becomes 9.15, 10,000 becomes 109. The inverse was checked in both directions.

- **Certain rewards:** the round trip changes nothing, so the best action stays best.
- **Chance (exact):** a sure 40, or a coin for 100 or 0. The mean of the coin is 50. The network averages compressed values: half of 9.150 is 4.575, which expandes to 29.75. So it prefers 40 and gives up 10 on average. The loss depends on the odds: 90% of 100 becomes 82.8 (true 90); 10% of 1,000 becomes 16.2 (true 100).
- **Stage by stage:** a coin for 10 or 0 at each step, gamma = 1: one step gives 3.66 (true 5), 100 steps give 493 (true 500). The relative loss shrinks when single rewards are small beside the value.
- **Against clipping rewards to [-1, 1]:** clipping makes ten 1s worth more than one 100. Squashing keeps the order without chance.
- Theory (Pohlen et al.): same solution if the function is linear or the world has no chance; otherwise a fixed point is proved only for small gamma and may be another one.

### 3.5 New tonight (NGU's episode score)

- Compare the present features with the k = 10 nearest stored tonight. Each neighbour adds K = d_0/(d^2/mean d^2 + d_0), near 1 for "the same", near 0 for "far". Score = 1/(sqrt(sum K) + 0.001).
- By hand with d_0 = 0.0001: the same room seen 1, 2, 4, 10 times gives 0.999, 0.706, 0.500, 0.316. So it copies 1/sqrt(N) up to 10 neighbours, and stays at 0.316 afterwards. Ten neighbours at the mean distance give about 30.5. The score is therefore not bounded by 1.
- **As printed**, the paper's cut-off s_m = 8 can never act: with k = 10 the sum is at most 10, so s is at most 3.163. State "as printed", in a deeper block. The paper also prints d_0 as 10^-3 in the text and 0.0001 in its table.

### 3.6 New tonight and new in my life (the product)

`bonus = episode score * min(max(life_t, 1), 5)`, where `life_t` is the standardised RND error plus 1. Never below 1, so an old place still pays within a night.

**Exact planner on the archive.** 14 rooms, 8 steps a night, 13,729 walks, the best walk chosen each night, ties drawn at random, 20 runs, 60 nights. Counts stand in for RND.

| Bonus | different rooms per night (nights 11 to 60) | rooms ever seen after 1, 3, 5, 60 nights | nights to see all | total bonus, night 1 and 60 |
| --- | --- | --- | --- | --- |
| tonight only | 8.0 | 8.0, 8.7, 8.9, 9.0 | never: one wing is not visited | 7.71, 7.71 |
| lifetime only | 4.5 | 3.7, 9.3, 13.2, 14 | 6 (4 to 7) | 8.00, 1.39 |
| product | 7.5 | 8.0, 13.0, 14, 14 | 4 (4 to 4) | 38.54, 12.64 |

Tonight only keeps walking far but always in the same wings. Lifetime only sees everything and then paces between a few rooms, and its pay fades. The product does both. Limits to print: the lifetime count stays fixed within a night, the planner is perfect, and the numbers show the incentive, not learning.

### 3.7 A family of policies

- One network is told j and plays policy j with bonus weight c_j and discount gamma_j. NGU: 32 policies, c_j from 0 to 0.3, gamma_j from 0.997 (no bonus) to 0.99. Policy 0 is the one that plays for the score.
- **Why not one weight (exact).** A coin worth 1 ends the night; every other step pays bonus b. Walking for ever is worth c_j b/(1 - gamma). So the coin is refused as soon as c_j b > 1 - gamma: 0.03 at gamma = 0.97.
- **Why several discounts (exact).** 10 points after 300 steps against 1 point after 3: at 0.99 worth 0.49 against 0.97 (take the near one), at 0.997 4.06 against 0.99, at 0.9999 9.70 against 1.00. At 4 frames a step and 60 frames a second, 1/(1 - gamma) steps are 6.7 s, 22 s and 11 minutes.

### 3.8 Two networks for two kinds of pay (Agent57)

Q_j = Q^ext_j + c_j Q^int_j, separate weights, the same pieces, the same greedy action from the sum in both targets (as row 18 requires). Pilot B in section 5.

### 3.9 A bandit chooses the policy

One bandit per actor. An arm is a pair (c_j, gamma_j), the pay is the real return of the episode. Choose the largest `window mean + sqrt(1/count in window)`, with a small chance of a random arm; an arm with count 0 comes first.

**Simulated, 300 runs, 8 arms, 1,200 episodes, noise sd 2.** The curious arm is best early (mean 6 against 2), the plain arm late (10 against 3), with the change near episode 500.

| Rule (random chance 0.01) | whole run | episodes 1 to 400 | 500 to 700 | last 500 |
| --- | --- | --- | --- | --- |
| best arm at every moment | 8.09 | 5.98 | | 10.00 |
| always the plain arm (best single arm) | 6.66 | 2.06 | | 10.00 |
| all arms equally | 5.46 | 4.02 | 6.16 | 6.50 |
| no window | 6.47 ± 0.09 | 5.72 | 5.04 | 7.89 |
| window 20 | 6.78 | 4.86 | 7.52 | 8.41 |
| window 80 | 7.64 | 5.56 | 8.23 | 9.57 |
| window 160 | 7.73 ± 0.01 | 5.67 | 8.01 | 9.75 |
| window 640 | 7.35 | 5.72 | 5.90 | 9.67 |

Null case, nothing changes (best 6.00): no window 5.78, window 80 5.63, window 160 5.77, window 320 5.81. A short window only costs. Scale: with all returns multiplied by 0.01, window 160 falls to 5.74, close to choosing at random, because the count term now rules; with 1,000 it stays at 7.68, because forgetting still brings arms back. The numbers were made up so that the best arm changes; they show the rule, not Atari.

### 3.10 How far a return may be trusted (Retrace)

With a greedy target the trace weight is lambda while the taken action is the greedy one and 0 at the first other action. The weight is gamma * lambda per step, product over steps. Contrast in the hand trace: one step, cut trace, and row 10's uncorrected n-step. With 18 actions an actor at eps = 0.4 takes on average 1.6 greedy actions in a row, at 0.1 9.6, at 0.01 105; so curious actors give short traces. Agent57 uses lambda = 0.95 and replays 160 steps per piece.

## 4. Reading an Atari table (real scores)

Source: Agent57, appendix H.4, all 57 games, extracted by script. **Check passed:** mean, median, capped mean, games above human and the 5th and 10th percentiles recomputed from the per-game table equal the paper's Table 1 for all six agents.

| Agent | mean % | median % | middle-half mean over games % | mean capped at 100 % | games above human |
| --- | --- | --- | --- | --- | --- |
| MuZero | **5661.8** | **2381.5** | **2970.6** | 89.9 (last) | 51 |
| R2D2 with bandit | 5461.7 | 2357.9 | 2694.4 | 96.9 | 54 |
| Agent57 | 4766.3 | 1933.5 | 2139.4 | **100.0** | **57** |
| R2D2, their rerun | 4622.1 | 1935.9 | 2533.4 | 94.3 | 52 |
| R2D2 with Retrace | 3518.4 | 1457.6 | 1666.1 | 94.2 | 52 |
| NGU | 3421.8 | 1359.8 | 1700.0 | 95.1 | 51 |

- **One game can carry a mean.** James Bond gives 18% of Agent57's mean and 19% of the bandit agent's (49,582% and 57,748% of human). Without its best game Agent57's mean is 3,966.
- **The cap decides.** Agent57 leads MuZero for caps up to 2,966%; above that MuZero leads.
- MuZero below human: Montezuma's Revenge 0, Venture 0, Pitfall 3.4, Private Eye 22, Solaris -10.6, Skiing -100.9. NGU's six include Freeway 97.0 and Robotank 97.1, close misses. So "above human in 51 games" hides two different stories.
- **The median barely sees the worst games.** Agent57 is ahead of MuZero in only 23 of 57 games.
- **What "above human" means:** a published tester's average. It is a low bar: Toromanoff et al. put record scores at a median of 4,400% of it. Agent57's smallest margin is Skiing, 101.1%.
- **How the numbers were made:** Agent57: average over 6 seeds, others 3, of the *best* 50-episode window during training; MuZero copied from its own paper; no sticky actions. The best window is flattering (row 7's best-checkpoint bias). The middle-half column averages games, because per-run scores are not published there; it is not row 7's IQM over runs. Print this next to the table.
- **Frame budgets**, at 60 frames a second: 400,000 (100k steps) 1.9 hours; 200M 38.6 days; 390M 75 days; 22.8B 12 years; 35B 18.5 years; 78B 41 years. Agent57 passed its 51st game within 5B frames and the last, Skiing, after 78B.
- **Sticky actions:** the last action is repeated with chance 0.25. Machado et al.: a program that only replays a fixed action list falls from 6,909 to 308 on Asterix, DQN from 3,501 to 3,123.

**What came later (dated December 2026).**

| Work | Budget | Reported |
| --- | --- | --- |
| MEME, 2022 | 390M frames | above human in all 57, about 200 times fewer frames than Agent57; at 200M 54 games, median 848%; with sticky actions 57 games at 1B |
| Atari 100k (SimPLe, 2019) | 400,000 frames, 26 games chosen because known methods could solve them | another test: easier games, tiny budget |
| EfficientZero, 2021 | the same | mean 194%, median 109%, 14 of 26 above human, 3 runs |
| BBF, 2023 | the same | middle-half mean 1.045, 12 of 26 above human, 50 runs; larger network, many updates per step, resets |

Never put 100k numbers beside 57-game numbers. BBF's paper and EfficientZero's own text print different values for EfficientZero (1.945 and 1.116 against 1.943 and 1.090; its section 5.2 prints a third pair). Quote the source used. A search on 24 December 2026 found nothing newer on all 57 games; say "we found none", not "none exists".

## 5. Learning pilots (tuning seeds only: no claim yet)

Processor time used: about 19 of the 20 allowed minutes (recurrent runs 13.5, two networks 5, exact scripts under 1). **I stopped before the fresh-seed runs because they would have passed the limit.** The numbers below come from the same six seeds on which the step sizes were compared. They show that the set-ups can separate the arms. They are not results.

**A. The archive with a recurrent Q-network.** Lamp, corridor, doors; right door for a small parcel pays 1, for a large one 2; always choosing the large door earns 1.0, a coin 0.75, best 1.5. GRU of 16, plain DQN target (no double Q), slow copy every 100 updates, acting chance 0.1, 1,000 updates. The rule was written first: solved = greedy return 1.5 at the last check; speed = mean of 10 checks.

*First version* (12 steps, pieces of 4): 0 or 1 of 6 solved in every piece arm at every step size; whole episodes 6 of 6. A floor, so no comparison. The episode was shortened to 8 steps, and this change was written down before the second version ran.

*Second version* (8 steps, pieces of 4), solved out of 6 for step sizes 0.001, 0.003, 0.01:

| Start of the piece | solved | best speed |
| --- | --- | --- |
| zero | 0, 0, 0 | 1.00 |
| lead-in 2, does not reach the label | 0, 0, 0 | 0.99 |
| lead-in 4, reaches the label | 6, 4, 6 | 1.45 |
| stored | 2, 2, 3 | 1.03 |
| stored and lead-in 2 | 2, 3, 5 | 1.18 |
| whole episode (strongest simple baseline) | 6, 6, 6 | 1.50 |

Reading to be tested: a lead-in helps when it reaches the evidence; a stored copy carries the evidence but may be stale. In R2D2's own test stored states did better than burn-in alone, on long games where 40 steps rarely reach the evidence. Here lead-in 4 rebuilds the memory from the first step, so its gap is 0 by construction. Say so.

**B. One network or two.** 7 by 7 room, coin in the middle, four policies (bonus weights 0, 0.1, 0.3, 1), gamma 0.97. Networks are fitted to *exact* values, 2,000 steps, so this tests only whether one network can hold both parts. Measure: share of squares where policy 0 picks a best move. One network with 32 units per layer, or two with 16 (fewer weights in total). Best of four step sizes, 6 seeds:

| Bonus per step | one network | two networks |
| --- | --- | --- |
| 0.03 (null case) | 1.00 | 1.00 |
| 0.3 | 0.77 | 0.99 |
| 3 | 0.43 | 1.00 |

Missing: the strongest simple repair, one network with each policy's targets divided by their spread. It must be an arm in stage 2; if it closes the gap, the lesson says so.

**Final plan for stage 2 (needs about 12 to 15 further minutes of processor time; please approve).** A: step size by speed (zero 0.01, lead-in 2 0.01, lead-in 4 0.01, stored 0.003, both 0.01, whole 0.01; the edge 0.01 won five times, so 0.03 is added for every arm first), then 20 fresh seeds per arm, about 1 to 1.5 minutes per arm. Main comparison fixed now: stored + lead-in 2 against stored, solved share and speed; second: lead-in 4 against lead-in 2. B: three sizes, three arms, step size on six seeds, 20 fresh seeds. Report IQM with 95% bootstrap interval over runs, interval of the difference and number of failed runs; an interval containing 0 is "not settled". Bandit table: window chosen on one seed set and reported on another (done here with seeds 0 and 7).

## 6. Concept ladder

C = first pass, D = deeper block.

| # | Section | Needs | Adds | Leads to |
| --- | --- | --- | --- | --- |
| 1 C | Two programs, 57 games (opening) | nothing | normalised score; the puzzle | what was added, step by step? |
| 2 C | Many players, one store | DQN, priorities, actor and learner | a ladder of rates; first priority from the actor | what if one picture is not enough? |
| 3 C | Pieces of play | recurrent memory | overlap, ends, priority of a piece | with which memory does a piece begin? |
| 4 C | An old memory | 3 | staleness, lead-in as repair, R2D2's results | R2D2 passes 52 games; scores differ by a factor of thousands |
| 5 C, D | Scores of 1 and of 100,000 | 3 | compress and expand, the coin; D: conditions | five games are still at the bottom |
| 6 C, D | New tonight | RND, count bonus | episode score by hand; D: the cut-off as printed | tonight only visits the same wings |
| 7 C | New in my life | 6 | the product, three planners | how much should the bonus count? |
| 8 C | A family of policies | 7, gamma | c_j, gamma_j, when the coin is refused | one network for all of them? |
| 9 C | Two networks for two kinds of pay | 8, two heads | separation, pilot B | who decides which policy plays? |
| 10 C | A bandit picks the player | 8, UCB | window, its cost when nothing changes | |
| 11 D | How far to trust a stored return | n-step, eps | cut trace | |
| 12 C | One number for 57 games | 1 | mean, median, middle half, cap, frames, human reference, sticky actions | the opening's answer |
| 13 C | Fewer frames | 12 | later work, choosing table | ending |

## 7. Drawings, labs, programmes

**Drawings (black, charcoal, amber, blue, violet; no green):** (1) actors on a ladder of rates, store, learner, with the priority written on each arriving item; (2) one episode cut into overlapping pieces, lead-in shaded, stored memories as dots; (3) old and new memory lines meeting during the lead-in; (4) compress curve with the coin's chord, showing 4.575 back to 29.75; (5) points of tonight with nearest neighbours and their K; (6) three archive maps with visits for the three bonuses; (7) family as points in the plane c_j against gamma_j, taken from the paper's stated end points; (8) Agent57 as one picture with each part labelled by the failure it repairs; (9) dots for all 57 games on a log scale, two agents, human line at 100%.

**Labs (no prediction entry):**

1. *Repair an old memory.* Question: how long must the lead-in be? Controls: k, change of weights, lead-in length, start (zero or stored). Shows two lines and the remaining error. Null case: unchanged weights, stored start, any length gives 0.
2. *Three bonuses, one building.* Question: where does the clerk walk on night n? Controls: bonus kind, night, night length 4 to 8. Shows the map, rooms tonight, rooms ever. Walks are precomputed. Null case: on night 1 "tonight" and "product" choose the same length of tour.
3. *One number for 57 games.* Question: who is first? Controls: summary, cap (log slider), include or drop a game. Shows the ranking and dots. Real table. Null case: with a cap above every score the capped mean is the mean of scores floored at 0.

**Programmes (`public/learn-code/atari-scale/`, NumPy unless noted):**

| File | Shows | Time |
| --- | --- | --- |
| `ladder.py` | 3.1, both tables | a few seconds |
| `memory.py` | 3.3 table | about 1 s |
| `compress.py` | 3.4, inverse and coin | under 1 s |
| `novelty.py`, `nights.py` | 3.5, 3.6 | a few seconds |
| `window_bandit.py` | 3.9 | under 20 s |
| `cut_trace.py` | 3.10 with tests: lambda 0 is one step; no cut and lambda 1 is n-step with the slow copy | under 1 s |
| `scores.py` with `scores.csv` | section 4 from the per-game table, with source line | under 1 s |
| `archive_q.py` (PyTorch) | pilot A; environment with reset/step, terminated and truncated | about 5 s per seed and arm, side by side |
| `two_networks.py` (PyTorch) | pilot B | to be timed |

The per-game table is a set of facts from a paper; ship only game, human, random and the six columns, with the citation. **Reviewer: confirm this is acceptable; otherwise ship the two agents of the opening only.**

## 8. Terms and symbols to add

| Proposed | Meaning | Reason |
| --- | --- | --- |
| c_j | bonus weight of policy j | the papers write beta_j; beta is the behaviour policy. Same family as c_ent, c_bonus |
| gamma_j | discount of policy j | |
| life_t | lifetime factor before the limits 1 and 5 | the papers write alpha_t; alpha is the step size |
| compress, expand | rescaling and inverse | the papers write h; h_t is memory |
| d_0, d_min | constant in K; distance below which two rooms count as one | the papers write epsilon and xi, both taken |
| eta_mix | share of the largest error in a piece's priority | the paper writes eta; eta is the exponent in row 10 |
| *piece*, *lead-in (burn-in)*, *stored state* | as in rows 9 and 19 | |
| *tonight*, *lifetime* | within one episode; over all episodes | |
| *middle-half mean over games* | trimmed mean of 57 per-game averages | not the IQM over runs |

World: the night archive (label, corridor, two doors; three wings; the coin room).

## 9. Practice (answers recorded here only)

Set-ups differ from the body, and the body and labs must not print these answers.

1. **One rate for a drill.** 3 actions, 30 right steps, then one particular other action. Best single eps = 3/(2 * 31) = 0.048. With an unknown length: why a ladder is a safe choice and not the best one.
2. **Sure or lucky?** Sure 60, or 400 with chance 1/4. Mean 100. The compressed average expandes to 32.9, so the agent takes 60. If the 400 were certain, the order would be right. With rewards clipped at 1: 1 against 0.25, also the wrong choice.
3. **Hull inspection.** A diving robot, k = 3, d_0 = 0.0001, d_min = 0.008, distances already divided by their mean. Nearest 0, 0, 0.05: score 0.706. Nearest 0.05, 0.3, 2: 18.7. Five exact copies: 0.577, because only three are counted.
4. **Repair the replay code.** (a) the lead-in steps are in the loss; (b) a piece runs over the end of an episode; (c) the stored memory is the one *after* the first step; (d) the priority uses errors of the lead-in.
5. **Cut the return.** gamma = 0.9, lambda = 0.95; Q of the four actions taken 0.5, 0.4, 0.6, 0.8; rewards 0, 0, 0, 1, then the episode ends; largest next values 0.6, 0.7, 0.9; the third action was not greedy. Errors 0.04, 0.23, 0.21, 0.20; weights 1, 0.855, 0, 0; target 0.737. One step 0.54; uncorrected four steps 0.729; if all had been greedy 1.015.
6. **Window of five.** Arm A 4 and 5, B 6 and 2, C 3.9. Scores 5.21, 4.71, 4.90: play A. When C's only result leaves the window its count is 0 and it is played next.
7. **Two reports.** Eight games. X: 4000, 150, 140, 130, 120, 90, 20, 10. Y: 300, 280, 130, 128, 118, 114, 104, 102. Mean 582.5 against 159.5; median 125 against 123; middle half 120 against 122.5; capped 77.5 against 100; above human 5 against 8. Write one honest sentence for each.
8. **How long is that?** 3 billion agent steps, 4 frames each: 12 billion frames, 6.3 years of play. With 256 actors at 260 steps a second: 12.5 hours of wall time. Which number belongs in a claim about sample use?
9. **Choose the parts.** A warehouse game with dense points and full view; a maze with one prize, new walls each episode; a quiz with rare big jackpots by luck. Plain DQN with n-step; episode bonus plus memory; careful with compress, prefer return normalisation or a distribution.

## 10. Outcomes

The reader can: explain each part by the failure it repairs; choose the start of a replayed piece for a given log; compute a compressed coin, an episode score, a window choice and a cut target; explain why the product of two bonuses differs from either; say which question each summary of 57 games answers; list what to check before believing a benchmark claim (frames, repeats, seeds, best or last, human reference, sticky actions).

**Ending links (plain titles, "(planned)" where unpublished):** Model-Based RL (Dreamer, MuZero, World Models); Representation Learning for RL (CURL, DrQ, Data Augmentation); Distributional RL (C51, QR-DQN, IQN); Landmark RL Systems (AlphaGo, AlphaZero & MuZero). No wording about position in a module.

## 11. Claim ledger (all read 24 December 2026)

| Source | Read | Used for |
| --- | --- | --- |
| Horgan et al. 2018, Ape-X, arXiv 1803.00933 | main text and part of the appendix | 3.1; 360 actors, 0.4^(1+7i/359), copy every 400 frames, 22.8B frames, median 434% |
| Kapturowski et al. 2019, R2D2 | **anonymous review copy only**; OpenReview shows a check page and was left alone; no other readable final copy found | 3.2, 3.3; 256 actors, 80 + 40 steps, 52 of 57, median 1686.9%, mean 3806.5%, 3 seeds. Later papers quote other medians (1935.9, 1920.6) |
| Badia et al. 2020, Never Give Up, arXiv 2002.06038 | main text, appendices A to G | 3.5 to 3.7. Abstract 1344.0%, text 1354.4%. The table shows trade-offs: lifetime part helps Montezuma's Revenge (3.0k to 10.4k); Pitfall is better without it |
| Badia et al. 2020, Agent57, arXiv 2003.13350v1 | main text and appendices used here | 3.7 to 3.10, section 4. Window 160 in the text, 90 in Table 3. The printed gamma_j formula gives values that rise above 0.9999 and does not match its own Figure 11; use only 0.9999, 0.997, 0.99 and the figure |
| Pohlen et al. 2018, arXiv 1805.11593 | the parts on the rescaling | 3.4 |
| Munos et al. 2016, Retrace, arXiv 1606.02647 | the parts on the trace and its conditions | 3.10 |
| Garivier & Moulines, arXiv 0805.3415 | **abstract only** | window and discounted UCB exist with regret bounds |
| Agarwal et al. 2021, arXiv 2108.13264 | HTML copy, all but the last part | averages, best-window bias |
| Kapturowski et al. 2022, MEME, arXiv 2209.07550 | HTML copy | section 4 |
| Machado et al. 2018, arXiv 1709.06009; Toromanoff et al. 2019, arXiv 1908.04683; Schwarzer et al. 2023, BBF, arXiv 2305.19452 | HTML copies | sticky actions, human reference, 100k |
| Kaiser et al. 2019, SimPLe, arXiv 1903.00374; Ye et al. 2021, EfficientZero, arXiv 2111.00210 | **HTML copies through a page summary** | 100k definition; scores. Check on the page before printing |

**Our own findings, to be worded as ours:** the cut-off that cannot act as printed; the gamma_j formula against its figure; the cap of 2,966%; all recomputed summaries.

## 12. Open points for the design reviewer

1. Approve the extra processor time for the fresh-seed runs (section 5), or tell me to show only the exact checks and cite the papers for the learned effect.
2. Names in section 8.
3. Shipping the per-game table.
4. The rate ladder does not beat a good single rate. I propose to show it as it came out.
5. Thirteen sections. If it must shrink, move 11 into a deeper block of 10 and join 6 and 7.
6. rl-brief.md's table still lists Ape-X under row 19.

## 13. Where the scripts are

Session scratchpad, folder `atari/pilots/`: `hand.py`, `arrive.py`, `stale.py`, `nights2.py`, `bandit.py`, `bandit2.py`, `scores.py`, `table.json`, `archive.py`, `archive8.py`, `twonets.py`, `protocol2.txt`, logs and JSON. The scratchpad can be cleared, so the numbers above are the record. The trained pilots went through `small.sh`; exact and simulation scripts ran directly for seconds. The rules for version 1 of pilot A stand in the head of `archive.py`; pilot B had no written success number before it ran, which is one more reason to call it a feasibility check.

## 14. Stage 2: plan of the runs, written before the first one (24 December 2026)

Taken from change 1 of the design review. At most 22 processor minutes, one round, no second try.

**A. The archive with a recurrent Q-network.** Solved = greedy evaluation return 1.5 at the last check. Main measure: speed, the mean of the 10 checks of one run. Second measure: share of runs solved.
- Tuning by mean speed. Stored, and stored + lead-in 2: step sizes 0.003, 0.01, 0.03 on 12 new seeds (2000 to 2011). Zero, lead-in 2, lead-in 4, whole episode: add 0.03 on the old six seeds (1000 to 1005) and take the best of the four sizes tried.
- Finals on seeds never used: 40 runs for stored and for stored + lead-in 2 (0 to 39), 10 runs for each other arm (0 to 9).
- Main question: speed of stored + lead-in 2 minus speed of stored. IQM over runs, 95% bootstrap interval, runs of the two arms drawn separately, 10,000 draws. The other arms are described and every run is shown.
- Sentence if the interval lies above 0: "In this small task a lead-in made a stored memory more useful." If it holds 0: "Not settled: we could not show that a lead-in helps a stored memory here." If below 0: "Here the lead-in hurt; we do not know why."
- Always add: whole episodes were the best and simplest choice where they fit; lead-in 4 starts at the first step, so here it equals having the whole past; the task was shortened after a first version in which almost nothing learned.

**B. One network or two, fitted to exact values.** Bonus sizes 0.03 and 0.3. Arms: one network; two networks; one network with each policy's targets divided by their own spread, undone before use. Four step sizes (0.001, 0.003, 0.01, 0.03) on the old six seeds for the new arm; the other two arms keep the best size found there. Then 20 new runs, seeds 100 to 119, for all (0 to 5 are the tuning seeds). Tuning goes by the mean share of squares where policy 0 picks a best move, ties by the smaller error. Success: that share is at least 95%.
- Sentence if the difference between scaled and two networks holds 0: "The trouble was the size of the numbers. Dividing them was enough here; two networks were not needed." If the scaled arm lies between: both parts are said. If it is no better than one network: "Dividing did not repair it here; two networks did."
- Always add: these networks copy exact values. They do not learn from play, so this is not a test of Agent57.

**If the minutes run out:** first drop size 0.03 of the scaled arm, then the zero arm of A. Never the 40 runs.

The runs use the programs that are shipped. `archive_q.py` is a cleaned copy of the pilot script and is compared with it number by number before use.

## 15. Results of the runs (24 and 25 December 2026)

One round, as planned. Tuning by mean speed. Processor time: 13.7 minutes for tuning and finals together (sum of `cpu_seconds`), of 22 allowed. One thread per run, computer shared with other work.

**A, tuning** (12 runs each, seeds 2000 to 2011; step sizes 0.003 / 0.01 / 0.03): stored 1.017 / **1.196** / 1.179; stored with lead-in 2 **1.171** / 1.158 / 1.104. Other arms, 0.03 on seeds 1000 to 1005: zero 1.000, lead-in 2 1.000, lead-in 4 1.342, whole 1.500. Sizes chosen: stored 0.01, stored with lead-in 0.003, zero 0.01, lead-in 2 0.03, lead-in 4 0.01, whole 0.01 (the tie 1.500 with 0.03 goes to the smaller size; zero had the same tie).

**A, finals:** `run_summary.py.stdout.txt`. Stored with lead-in minus stored: +0.21 [+0.10, +0.30] in speed, so the first fixed sentence is printed. The page also says that the two arms have different step sizes and that the tuning runs had the opposite order.

*(The two paragraphs on B below describe the first, faulty scaled arm. They are superseded by section 18.)*

**B, tuning** (scaled arm, seeds 0 to 5): all eight settings 1.00; by smaller error 0.03 at bonus 0.03 and 0.001 at bonus 0.3. The one and two arms tie at bonus 0.03 between 0.01 and 0.03 with the printed error (0.002, 0.005); 0.01 was taken, the size that is also best at bonus 0.3.

**B, finals** (seeds 100 to 119): scaled minus two at bonus 0.3: 0.00 [0.00, 0.01], holds 0, so "The trouble was the size of the numbers ... two networks were not needed" is printed, with the statement that nothing here learns from play.

## 16. The 13 required changes, one by one

1. Plan copied into section 14 before the first run; results above; page sections 4 and 8 with the fixed sentences, the disclosure of the shortened task and "not a test of Agent57".
2. 2,966% on the page, in this file and in the third lab (its slider steps from 2,884 to 3,020, so the text gives the exact value).
3. Page section 9: half random, 160 (text) against 90 (table), test player 0.01 and 3,600; 6.67 against 6.66; what our sum leaves out.
4. Page section 6 and `novelty.py`: squared distances over their mean, 0.008 taken off, not below 0. Practice 3 says squared distances.
5. Page section 6: stand-in 1 + 4/sqrt(n + 1), held to 1 to 5, the 4 is our choice; "in 60 nights"; ranges.
6. Label on the parcel everywhere.
7. "About nine hundred points less", and MuZero's other testing in the next paragraph.
8. In the caption of the table: best 50-episode window, 3 runs (Agent57: 6), MuZero copied, no sticky actions.
9. Section 10: 14 dropped at each end, 29 kept, 2,135 against 2,139; "middle-half mean over games", never IQM.
10. Section 2: 0.01 was chosen with the lengths in front of us; 91% against nearly always in the short corridor; the table is printed.
11. Section 8: the sum is taken as it stands, compression only inside the targets.
12. Used as allowed. R2D2: the review copy is named each time; its median and mean are left out. The weight 0.9 of the priority is taken from the Agent57 paper (appendix, "mixture of max and mean ... 0.9"), not from the review copy. EfficientZero: abstract only. SimPLe: definition with the final choice of games. BBF, MEME, Machado and Toromanoff were read again on the ar5iv pages on 24 December.
13. "We found no later work on all 57 games when we searched on 24 December 2026": only in section 11.

The former sections 6 and 7 are one section; the former section on stored returns is the deeper end of section 9; the page has 11 sections. Coordinator's rule on "(planned)": no label for lessons of this module.

## 17. Correction runs after closure review 1 (plan written 25 December 2026, before the runs)

**Why.** The arm `one_scaled` did two things the page did not say: it subtracted each policy's mean before dividing, and at bonus 0.3 (weight 0.1) and bonus 0.03 (weight 1) it divided by a spread of about 1e-16. These policies lie exactly on the border of section 7 (c b = 1 - gamma): all their values are equal.

**What changes.** Targets are divided by the policy's own spread and by nothing else; no subtraction. A policy whose spread is below 0.000001 is left undivided. Nothing else in the program changes.

**Already known.** The reviewer ran this very arm at bonus 0.3 on the final seeds: 0, 9, 20 and 20 of 20 runs reach 95% at step sizes 0.001, 0.003, 0.01 and 0.03. So this is a repair, not a blind test. Bonus 0.03 has not been seen.

**Runs.** Tuning as for the other arms: 0.001, 0.003, 0.01, 0.03 on seeds 0 to 5, by mean share of best moves, ties by smaller error. Finals on seeds 100 to 119 at bonus 0.03 and 0.3.

**Sentences (bonus 0.3).** All 20 runs, or an interval of the difference to two networks that holds 0: "The trouble was the size of the numbers. Dividing them was enough here", with 20 of 20 and its interval, and the remark that both arms stand at the ceiling and cannot be ranked. Between one network and two: say both parts. No better than one network: "Dividing did not repair it here; two networks did." Bonus 0.03: the count as it comes.

**Archive, second batch.** The reviewer's 40 fresh seeds (5100 to 5119, 5200 to 5219) for stored and stored with lead-in 2 at 0.003 and 0.01, run again with the shipped program and shipped in `runs.json`. Outcome known from the review: speed gap repeats, solved runs 32 against 31. Both batches are printed; no sentence rests on solved counts.

## 18. Results of the correction runs (25 December 2026)

**Scaled arm, tuning** (mean share, error; 0.001 / 0.003 / 0.01 / 0.03): bonus 0.03: 0.816, 0.997, 1.000 (0.0018), **1.000** (0.0012); bonus 0.3: 0.729, 0.934, **1.000** (0.0008), 1.000 (0.0059). Sizes chosen: 0.03 and 0.01.

**Finals:** 20 of 20 at both bonus sizes. Minus two networks at bonus 0.3: 0.00 [0.00, 0.01]. First sentence of the plan, with 20 of 20 (83 to 100%) and the remark on the ceiling. At bonus 0.3 all three arms now have step size 0.01.

**Archive, second batch:** each at its own size +0.22 [+0.10, +0.30]; both at 0.003 +0.28 [+0.16, +0.38]; both at 0.01 +0.06 [-0.06, +0.17]; solved 31 against 32 of 40 (stored against lead-in). The same counts as the reviewer's.
