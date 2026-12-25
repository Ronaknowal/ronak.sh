# Distributional RL (C51, QR-DQN, IQN): stage 1 design

Topic id `distributional-rl-c51-qr-dqn-iqn`, row 11 of the Reinforcement Learning module. Design only, 24 December 2026: no lesson file, lab, program or page exists. Port 7511, build folder dist-distrl, files `distributional-rl`, CSS prefix `drl-`. Author record, not an independent review.
The catalogue holds a title only and there is no topic note (the notes folder was listed; its UNASSIGNED inbox has no line on this topic), so the scope is my draft from row 11 of the brief and the research below. Title kept.
Pilot code: `<scratchpad>/drl-design/` (`kiln.py`, `dp2.py`, `samp.py`, `heads.py`, `heads2.py`, `gridfix.py`, `misc.py`); paper texts in `<scratchpad>/drl-papers/`. Python 3.12, NumPy, torch 2.6, processor, 1 thread.

## 1. Scope

**Opening question (plain visible paragraph).** A potter has a fired pot. A plain glaze sells for 3, always. A bold glaze sells for 10 half the time and for nothing the other half. "Worth 5 on average" is true of the bold glaze and describes no sale that will ever happen. What does a learner that stores only the 5 no longer know, and does losing it matter if it always picks the larger average anyway?

**Main idea.** The return is a random variable, and it obeys its own Bellman equation: scale the next return, shift it by the reward, mix over what can happen. A computer can store only an outline of the result, so each algorithm is a choice of outline plus a rule for squeezing the backup into it.

**Outcomes.** The learner can
1. draw the return distribution of a small problem and tell it apart from its mean and from uncertainty about the estimate;
2. carry out one distributional backup, and say in which distance it contracts, for which operator, and what is lost when the policy is chosen greedily;
3. do a C51 projection by hand, and predict when it keeps the mean;
4. derive the quantile update from its loss, and explain why levels may not be averaged across next states;
5. implement the three output heads and losses (C51, QR-DQN, IQN) and test them against an exact distribution;
6. make a tail-averse choice, and show why repeating it at each step does not optimise the tail of the whole return;
7. state what is proved, measured and still open about why learning a distribution helps when only means are used to act.

**Level** advanced. **Prerequisites (exact titles):** "DQN & Rainbow Extensions" (planned), "Q-Learning & SARSA" (planned), "Value Iteration & Policy Iteration" (planned), "Random Variables, Expectation & Covariance". Linked at the point of need, not required: "Decision Theory, Risk & Cost-Sensitive Decisions", "Optimal Transport (Wasserstein Distance, Sinkhorn)", "Entropy, Cross-Entropy & KL Divergence". The catalogue records no prerequisites for this topic yet.

**First-pass route:** sections 1 to 6, 8 (first half), 9, 10. Deeper, marked in their first line: the contraction proof in 2, all of 3 after its first example, the neural-details table in 7, the budget method in 8.

### Overlap decisions

| Neighbour | What it teaches (read today unless planned) | Decision |
| --- | --- | --- |
| Decision Theory, section 4 (published) | absolute error gives a median, asymmetric error a quantile, slope argument, name "pinball" | One-sentence recall and link. New: the same slope read as a *sampled update*, and used on targets that are themselves guesses |
| Decision Theory, section 11 area (published) | VaR, CVaR, splitting an atom, hinge formula, all for losses with alpha near 1 | Link. We work with returns, so the bad tail is the *low* one; the change of sign and of level is stated once. New: several steps |
| Optimal Transport, sections 3 and 10 (published) | W_p, one-dimensional optimum by matching ranks, averaging quantiles against mixing | W_1 recalled as the area between two staircases, W_inf as the largest sideways gap. Its section 10 is exactly the "average of quantiles" picture: link it from our section 6 |
| Value Iteration & Policy Iteration (planned, 2) | contraction and its proof for values, stopping, ties | Recall "gap shrinks by gamma". New: the same for whole distributions |
| MC and TD (planned, 3) | TD error, bootstrapping, step sizes | Recall |
| Q-Learning & SARSA (planned, 6) | the tabular learner used in our matched comparison | Recall |
| DQN & Rainbow (planned, 10) | replay, target network, double, n-step, Rainbow ablation | Not re-taught. We only change DQN's last layer and loss. No design existed when this was written; **stage 2 begins by reading it** and matching names |
| Partial Observability (planned, 9) | belief about hidden state | One sentence: spread of the return is not doubt about the state |
| Safe RL (planned, 31) | constraints, risk measures as constraints | One closing link; we show one tail measure used to choose |
| Exploration rows 4, 18 | bonuses | One sentence: a wide return distribution does not say "explore here" |

## 2. The worked world: the potter's kiln (invented, the page says so)

- **raw**: fire it, reward -1 for fuel. With chance 0.6 it becomes *fired*; with chance 0.4 it cracks and the potter starts again from *raw*.
- **fired**: *plain* sells for 3 for certain; *bold* sells for 10 or 0, chance 1/2 each. The sale ends the episode (terminated).
- gamma = 0.9.

Every episode is described by two facts, the number of cracks k and the sale, so the return is exact: G = -(1 + 0.9 + ... + 0.9^k) + 0.9^(k+1) x sale, with chance 0.6 x 0.4^k x (chance of the sale). Sums stop at k = 60 (missing probability under 1e-24).

| From raw | Mean | Standard deviation | Chance of ending below 0 |
| --- | --- | --- | --- |
| always bold | 1.7/0.64 = 2.65625 | 4.422 | 0.502 |
| always plain | 0.96875 | 1.089 | 0.160 |

Commonest returns with bold: -1 and 8 (0.3 each), -1.9 and 6.2 (0.12 each), -2.71 and 4.58 (0.048 each). No return is near the mean 2.66.

Why this world: whole law known, two separated humps, a loop (so the Bellman equation is needed), two next states with different laws (so mixing matters), a mean choice and a cautious choice that differ, and hand-sized numbers. **Design history:** crack chances 1/4, 1/3 and 1/2 were tried first. At 1/2 the quantile levels fall exactly on steps of the staircase, and one-level quantile learning ran away to -10 through the tie rule alone. That is an accident of ties, not the message, so 0.4 was chosen.

The shared **courier grid** appears once, in section 7, as the test board for networks. Its exact return law under the best policy from the start: 153 distinct returns, largest single chance 0.369 at 2.47, then 0.250 at 1.22 and 0.167 at 0.10; pit 2.72% (agrees with row 1); mean 0.6167 (agrees with rl-terms.md). Real data: none; the exact law is the point, and the page says so.

## 3. Concept ladder

| # | Section | Needs | Adds | Leads on by asking |
| --- | --- | --- | --- | --- |
| 1 C | **The average that never happens** | return, q | Z(s,a), the return as a random variable; its law as sticks and as a staircase (CDF); mean, spread, two humps. Three kinds of "not knowing": random outcome (this lesson), doubt about the estimate, hidden state | Must every possible return be listed, or is there a recursion? |
| 2 C, proof D | **Back up the whole distribution** | Bellman expectation equation | shift, shrink, mix, drawn once each; equation Z = R + gamma Z(S', A') in law; repeated backups from "always 0"; W_1 and W_inf shrink. D: the proof, and which distances work | What if the policy is being improved at the same time? |
| 3 C (first example), rest D | **What greedy choice breaks** | 2, greedy step | means still converge; the distribution need not: a tie, and a near-tie where one backup makes the gap 13.5 times larger | The exact law of raw doubles its list of sticks at each backup. What do we store? |
| 4 C | **C51: fixed places, learned weights** | 1, 2 | grid of atoms, projection by splitting to two neighbours, worked by hand; why the mean survives inside the range and not outside; cross-entropy as the loss; blur | The range must be guessed beforehand. Can the places move instead? |
| 5 C | **Find a quantile one sample at a time** | staircase, Decision Theory's loss | the loss, its two slopes, the update alpha(tau - [sample below]), balance at P(below) = tau | Do the same with a guessed target |
| 6 C | **Quantiles through a Bellman backup** | 2, 5 | targets from all pairs; the wrong rank-by-rank rule and what it learns; mixture of quantiles; projection and contraction in W_inf; small bias of the mean | We have two outlines. What do the networks look like? |
| 7 C, details D | **Three heads on one network** | DQN | C51: m weights; QR-DQN: m places; IQN: a function of tau. Same staircase cut in columns, in rows, or drawn at any height asked for. Losses in code; test on the grid | We now hold the whole law and still act on the mean. Could we use more of it? |
| 8 C, end D | **Choose by the bad tail** | 1, Decision Theory's CVaR | tail average as "only ask for low tau"; the plan and the potter who changes their mind; D: carry a budget | And if we use only the mean? |
| 9 C | **Why learn more than you use?** | all | exact equality in a table; where it stops; measured cases; what papers have shown; what is open | Choosing |
| 10 C | **Choose and check** | all | table C51 / QR-DQN / IQN / classification loss without a distribution; checks to run; practice; ending | |

## 4. The points to settle

**4.1 Random variable and mean.** Z(s,a) is the return G_t given S_t = s, A_t = a and pi afterwards. q_pi(s,a) = E[Z(s,a)]. "Equal in law" is explained with two coins that never land together yet have the same law. The uncertainty is that of outcomes, present even with infinite data (both QR-DQN and IQN papers state this).

**4.2 The operator and its distance.** For a fixed policy, D_pi: draw R, S', A'; put R + gamma Z(S',A'). Statement: for every p from 1 to infinity, the largest W_p over state-action pairs shrinks at least by gamma (laws with finite p-th moment). Proof on the page: couple the two next returns in their best way, use the *same* R, S', A' for both; the reward cancels, the gap is multiplied by gamma, and a mixture is no further apart than its worst part.
- Kiln, bold, starting from "always 0": W_1 at raw 4.223, 1.520, 0.547, 0.197, 0.071, 0.026 (factor 0.36 = 0.9 x 0.4 here, better than the promised 0.9 because the sale is known after one backup). W_inf 9.015, 8.015, 7.115, 6.305, ...: slow, since one very unlikely stick counts in full.
- Not a contraction in total variation, Kolmogorov distance or KL (cited). One-line example: two sure returns 0 and 1 become 0 and 0.9; still no overlap.
- Cramér distance (area between staircases with the gap squared, then a root): shrinks by sqrt(gamma). This is the one the C51 projection respects.

**4.3 Control.** D_*: same, with A' the best *mean* action. The mean of D_* Z depends only on means, so means converge to q_* at rate gamma. The law may not:
- *Tie.* If plain sold for 5, both glazes have mean 5. Raw then has mean 2.65625 either way, but standard deviation 1.257 or 4.422 (W_1 between them 3.45). A tie-break that alternates makes the law alternate for ever.
- *Near-tie.* Plain sells for 4.9, bold as before. Take the true laws, but move bold's estimate down by 0.2, to mean 4.8. The largest W_1 error is 0.2. The greedy step now picks plain, and after one backup the error at raw is 0.6 x 0.9 x 5 = 2.7. So D_* is not a contraction. Later backups repair it, because the sale is learned directly.
- Guaranteed (exact backups, finite sets, gamma below 1): convergence to the law of the optimal policy when that policy is unique; otherwise only towards the set of laws of optimal policies that may change over time. With C51's projection, in a table, with the usual step sizes, full support inside the range and a unique optimal policy: convergence, and the greedy policy is optimal (Rowland and others 2018, theorem 2).

**4.4 C51 projection by hand.** Positions -5, 0, 5, 10. Suppose the pot did not crack: next law 0 or 10. Targets -1 and 8, half each.
- -1 lies 4/5 of the way from -5 to 0: weights 0.2 to -5, 0.8 to 0. 8 lies 3/5 of the way from 5 to 10: 0.4 to 5, 0.6 to 10.
- Result 0.1, 0.4, 0.2, 0.3. Mean 3.5 = -1 + 0.9 x 5: kept. Variance 25.25 against 20.25: blurred. The mean is kept because splitting by distance leaves each stick's balance point where it was.
- Outside the range the stick is moved to the edge, and the mean moves with it. Learned fixed points for raw, 51 atoms: range -10 to 10 mean 2.656; -10 to 8: 1.813; -10 to 5: 0.547; 0 to 10: 3.440. At top 8, bold itself looks worth 4 instead of 5; at top 5, 2.5, below plain, **and the greedy choice becomes wrong**.
- Atoms from -10 to 10: W_1 error 1.763 (5 atoms), 0.505 (11), 0.134 (21), 0.141 (51), 0.025 (101), 0.006 (201). Finer is better in general, not at every step: 21 atoms fall on the returns -1 and 8 exactly.
- Loss: cross-entropy from the projected target (held fixed) to the prediction. Why not W_1 as the loss: with sampled targets its gradient is biased (C51 proposition 5; QR-DQN proposition 1). The theory uses the Cramér distance and the network uses cross-entropy: the page states this gap.
- "Learn the weights in a table": p becomes (1 - alpha) p + alpha x projected target.

**4.5 Quantile update.** Loss for level tau, u = sample - x: tau u when u is positive, (tau - 1) u when negative. Slope with respect to x: -tau or 1 - tau. So x goes up by alpha tau when the sample is above, down by alpha (1 - tau) when below. Average move alpha(tau - P(sample below x)); it stops when the share below is tau. **Error in a source:** the QR-DQN paper's sentence says overestimation is charged tau and underestimation 1 - tau; its formula, code and our derivation say the reverse. Also its text calls W_inf the largest gap "between the two CDFs"; it is between the inverse CDFs. We use the correct forms and record the slip here only.
Flat staircase: any x between -1 and 6.2 is a median when exactly half the mass lies below; the learner may stop anywhere there.

**4.6 Mixture.** Quantiles do not pass through averages. Let bold's sale be learned at two levels, 0.25 and 0.75.
- Right: every level compares itself with every target stick. Levels settle at 0 and 10.
- Wrong: level i moves to the average of "its own" targets. Both settle at 5, for ever, because the average of 0 and 10 is 5 at any level. The coin toss has become a sure 5, with the right mean.
- At raw with two next states: four levels, rank-by-rank averaging of the next quantiles gives -1.56, -1.56, 6.88, 6.88 (mean exactly 2.656, W_1 error 1.012); mixing the sticks first gives -1.9, -1, 6.2, 8 (mean 2.825, error 0.438). Picture: average sideways against average upwards; link Optimal Transport section 10.
- So the reason is general: the CDF of a mixture is the average of CDFs, height by height. The inverse of an average is not the average of the inverses.
- Consequence: a finite list of quantiles is not enough to compute the next list exactly ("not Bellman closed", Rowland and others 2019, lemma 4.4), so quantile learning gives a slightly wrong mean: with 2, 4, 8, 50, 200 levels 3.5, 2.825, 2.521, 2.639, 2.671 against 2.656. C51 inside its range keeps means exactly (lemma 4.8). Neither is simply better.
- Projection to levels (2i - 1)/(2m) is the closest in W_1; projection followed by D_pi contracts by gamma in W_inf (QR-DQN proposition 2), not for p below infinity in general. Table learning converges to fixed points under stated steps (Rowland and others 2024, theorem 8).

**4.7 Three heads.** One picture: the same staircase cut into columns (C51: places fixed, heights learned), into equal-height rows (QR-DQN: heights fixed, places learned), or asked at any height (IQN: tau is an input). QR-DQN and IQN both represent the inverse CDF. QR-DQN stores it at m fixed levels; IQN stores a function and samples levels, so accuracy is limited by the network and the number of samples, not by m. Neither is forced to give increasing values in tau (crossing): shown in a check.

| | C51 | QR-DQN | IQN |
| --- | --- | --- | --- |
| Outputs per action | m weights (softmax), 51 | m places, 200 | one place for each tau asked |
| Must be chosen beforehand | range, -10 to 10 on clipped Atari rewards | m, Huber width | samples for the two loss sums (paper tried 1 to 64; 8 and 8 gave most of the gain on six games), 32 to act, 64 cosines |
| Loss | cross-entropy after projection | quantile Huber, all pairs | quantile Huber, sampled pairs |
| Mean | sum of weight x place | average of places | average over sampled tau |

*Paper against released code* (Dopamine, read today): cosines run from i = 0 to 63 in the paper's equation 4 and from 1 to 64 in the code; the code divides the Huber loss by its width, the QR-DQN and IQN papers write it differently from each other; sum over predicted levels, mean over target levels; the target multiplies gamma by 0 when terminated. Ours follows the code and says so. The Huber width changes *what* is learned (inside the width the loss is a squared one, so the result leans from quantile towards expectile): kept as a stated side effect, measured in section 7 of this design.

**4.8 Tail choice.** Write the average of the worst share c of returns as CVaR_c. In quantile form: average the quantiles with tau below c. At *fired* with c = 1/2: plain 3, bold 0, so the cautious potter glazes plain. Judge the whole job from *raw*, also with c = 1/2:

| Rule | Mean | Worst-half average | Chance below 0 |
| --- | --- | --- | --- |
| always plain | 0.969 | 0.2375 | 0.160 |
| always bold | 2.656 | -1.564 | 0.502 |
| plain after 0 or 1 crack, bold after 2 or more | 1.187 | **0.3421** | 0.082 |

The third is the best of all rules that look at the crack count (all 256 rules on counts 0 to 7 and more were tried). Reason worked by hand: the best cut-off is 1.7, and only the shortfall below it counts. After one crack plain leaves 0.53, bold on average -0.10; after two, plain -0.523, bold -0.505.
- So the best choice at *fired* depends on the past, although *fired* is a Markov state. The state must also carry the money still needed.
- **Changed mind:** after two cracks the plan says bold. A potter who then asks the same question afresh says plain. Neither made an error: the average of the worst half of the whole job and that of the rest of the job are different questions. This is what "time-inconsistent" means. A mean never does this.
- Taking the tail-greedy action inside the backup, as in IQN's experiments, therefore answers in general neither the whole-job question nor the step-by-step one (Lim and Malik 2022). Two honest repairs: fix a budget b, carry (b - reward)/gamma as part of the state and minimise the average shortfall (Bäuerle and Ott 2011; book section 7.8); or define risk step by step, which is consistent but harder to interpret.
- At c = 3/4 always bold wins (0.875 against 0.725); at c = 1 the measure is the mean.
- Published use: IQN's risk-averse settings beat its neutral one on two of six Atari games, scored by the *mean*; the authors say the reason is open.

**4.9 Why it helps when only means are used.** Four statements, in this order:
1. *In a table it can change nothing.* C51 updates with a mixture step and Q-learning, fed the same experience, have equal means for ever if the range is wide enough (Lyle, Castro and Bellemare 2019, propositions 4 and 5). Pilot: 20,000 steps, epsilon-greedy, 3 seeds: largest difference 4e-14, no differing greedy choice. Range cut at 8: difference 1.6 and thousands of differing choices. So "more information, therefore better" is not the reason.
2. *Quantile learning is different even in a table.* It is not mean-preserving, and each step is bounded whatever the error. Pilot, two-state kiln, mean at raw, 200 runs, best of 7 step sizes each, after 1,000 updates, root-mean-square error TD / quantile (32 levels): sure sale of 5: 0.107 / 0.195; kiln 0.211 / 0.241; heavy-tailed sale (Student t, 2 degrees) 0.380 / 0.232. After 200: 0.199 / 0.329, 0.484 / 0.435, 0.777 / 0.381. It agrees with Rowland and others 2023: TD for near-certain outcomes, quantiles for heavy tails.
3. *With networks the equality ends* (Lyle, proposition 9 and their CartPole and Acrobot runs; linear features gave no gain). Candidates: richer prediction shapes the hidden layers; the softmax and cross-entropy are easier to train. Evidence that the loss matters by itself: HL-Gauss, classification of the *mean* with no return law, beat C51 on 60 Atari games (Farebrother and others 2024, section 4.1).
4. *Theory with conditions:* better sample bounds when the best achievable cost is small (Wang and others 2023).
What remains open is said plainly. No page sentence says "distributional RL explores better" or "is more stable" without its source and setting.

## 5. Drawings (black, charcoal, amber, blue, violet; no green; every hue also labelled or patterned)

1. The kiln as a small state map with chances and rewards (1).
2. Return from raw: sticks, with the mean marked in an empty gap; beneath it the staircase on the same axis (1).
3. Shift, shrink, mix: three rows; the last row stacks two next laws by chance 0.6 and 0.4 (2). The field's canonical picture.
4. Five backups from "always 0", area between staircases shaded (2).
5. Near-tie: before and after one greedy backup, error bars 0.2 and 2.7 (3).
6. Projection by hand: two sticks, four posts, arrows carrying 0.2/0.8 and 0.4/0.6, balance point marked (4).
7. Pull on a marker: samples above pull up with tau, samples below push down with 1 - tau (5).
8. Averaging sideways against averaging upwards (6).
9. One staircase, three outlines (7), then one network body with three heads (7).
10. Worst half shaded for the three rules; the two moments of asking on a time line (8).
11. Two learners fed one stream; then the three-sale comparison with intervals (9).

## 6. Labs (three; each computes in the page, no predictions asked)

| Lab | Question | Controls | Shows | Checked contrast and null case |
| --- | --- | --- | --- | --- |
| A Fit the return onto posts (4) | What do the range and the number of posts do to the learned law and to the choice? | number of posts 5 to 101; top of the range 4 to 12 | learned law against the exact one, both means, value of bold beside plain's 3 | top below 6 makes bold look worse than plain; top 10 or more keeps the mean at any number of posts (null) |
| B Hold a level (5) | Where does the marker settle, and why there? | tau; drag the marker; draw one sale-or-crack return at a time or 100 | push and pull totals, staircase, marker | on the flat part of the staircase at the matching tau nothing pulls: any place is right. Null: at the exact quantile the average move is 0 |
| C Two moments of asking (8) | When do the plan and the fresh question disagree? | share c; plain price 1 to 6; cracks so far 0 to 5 | best plan by crack count, fresh answer, the two shaded tails | c = 1: always agree (null); c = 1/2, price 3: they part at two cracks |

Lab A's state at "top 6, plain 3" is a tie and must be labelled as one. Lab JavaScript is compared with Python on every control value. Step size, atoms and tau never appear in a lab before their section.

## 7. Programs (folder `public/learn-code/distributional-rl/`, each runnable alone)

| File | Does | Time |
| --- | --- | --- |
| `kiln.py` | world with `reset` / `step` (terminated, truncated), exact law, W_1, tail average; tests: mean by linear solve, total probability 1, hand-traced step, simulated frequencies | seconds |
| `backup_and_project.py` | exact backups, triangular projection, quantile projection, both fixed points, tables of 4.2, 4.4, 4.6 | seconds |
| `sampled_updates.py` | matched Q-learning and C51 in a table; quantile update, right and rank by rank; TD against quantiles for three sales | about 2 min |
| `tail_choice.py` | all crack-count rules, the budget method, the changed mind | seconds |
| `three_heads.py` | one body with mean, C51, QR-DQN and IQN heads in torch, losses written out; trained on the courier grid from the same logged moves; compared with exact q_* and exact law | see below |
| `test_all.py` | projection keeps mass and mean, equals brute force; losses equal a slow loop; terminated targets hold only the reward, truncated ones bootstrap; shapes of all pairs | seconds |

Ordinary route: `sb3_contrib.QRDQN` (defaults 200 quantiles, step 5e-5, documentation read today; library not installed, so "not run here"), and Dopamine's Rainbow and IQN agents as reference code.

**Network experiment.** Question: do the heads learn the *law*, and does the mean-only head? It is not a race for score, and the page says so: nine cells cannot show the Atari effect. 20,000 logged uniform moves from uniform cells per seed, the same for all heads; input is (row, column); 64-64 network; Adam; hard target copy every 200 updates. Reported: root-mean-square error of the 36 action values against q_*; W_1 between the learned and exact law at the start; exact value of the greedy policy. Floors: a single stick at the true mean has W_1 1.665; random moves are worth -9.25; best 0.6167.

*Pilots seen, one seed per line* (step size with the best W_1 of those tried; "exact limit" is the same outline iterated with exact backups in a table, no network):

| Head | Outputs, updates | W_1 at start | Error of action values | Exact limit of W_1 | Seconds per run |
| --- | --- | --- | --- | --- | --- |
| mean | 1, 6,000 | 1.70 | 0.16 | 1.665 | 18 |
| C51 | 51, 6,000 | 0.34 | 0.24 | 0.328 | 24 |
| QR-DQN, Huber width 1 | 51, 6,000 | 0.78 | 0.43 | 0.821 | 66 |
| IQN, Huber width 1 | 32 + 32 samples, 6,000 | 0.69 | 0.44 | no fixed list | 120 |
| C51 | 21, 3,000 | 0.52 | 0.37 | 0.415 | 14 |
| QR-DQN, width 1 | 21, 3,000 | 1.07 | 0.58 | 1.033 | 16 |
| QR-DQN, width 0.05 | 21, 3,000 | 0.89 | 0.44 | 0.370 | 20 |
| IQN, width 0.05 | 32 + 32 samples, 3,000 | 0.92 | 0.35 | no fixed list | 55 |

All but one of the 18 pilot runs had the best greedy policy (the other: QR-DQN, 3e-4, value 0.270), so greedy value cannot separate the heads here.

*What the pilots changed.* (a) **Huber width is a real choice, not a detail.** Rewards here are not clipped to 1, and with 51 levels and exact backups the W_1 error is 0.136 with no smoothing, 0.181 at width 0.05, 0.324 at 0.2 and 0.821 at 1. The default width of 1 narrows the learned law. This goes on the page as a small table from `backup_and_project.py`, with the reason (inside the width the loss is squared). Reward scale and width must be read together. (b) 3,000 updates are too few for the quantile heads. (c) The exact limits let the page separate three errors: too few outputs, Huber smoothing, and training.

Plan, fixed now: 51 posts or levels, 6,000 updates, quantile heads at width 0.05 and, as a named second arm, at width 1; step sizes 3e-4, 1e-3, 3e-3 chosen by W_1 (mean head: value error) on tuning seeds 100 and 101, then 10 fresh seeds 200 to 209; every run shown, median with a bootstrap interval over seeds, paired differences. If an arm picks an edge, extend the grid for all arms. *Time:* one run after another this is about 16 runs for each of six arms, near 110 minutes of queue time by the table above. So the program trains all seeds of an arm together with batched matrices; that speed is **not measured yet**, and stage 2 starts with a timing slice. If it stays above 20 minutes, reduce the IQN samples to 16, then the hidden width, never the number of fresh seeds. Pilot seeds 900 and 901 are not reused. The page makes no ranking of the heads beyond what the intervals show, and says that range, width and world decide it.
**Table experiments, final:** 3 sales x 2 lengths (200, 1,000 updates); 9 step sizes for each arm over the same ratio range; tuned on 200 runs, scored on 500 fresh runs with new seeds; interval of the paired difference. Matched comparison: 100 seeds. The page says the settings followed pilots.

## 8. Practice (answers kept for the lesson's disclosures; computed in `misc.py`)

1. **Project by hand**, posts 0, 4, 8, 12, next weights 0.1, 0.2, 0.3, 0.4, gamma 0.5, reward 2, then reward 8. Answers: 0.05, 0.4, 0.55, 0 (mean 6, kept); 0, 0, 0.2, 0.8 (mean 11.2 against 12). Explain the second.
2. **Missing probability.** A program follows the paper's Algorithm 1 literally (floor and ceiling neighbours); weights sum to 0.4 in task 1. Find why (a target exactly on a post gives two equal neighbours and both shares are 0), repair, write the test.
3. **One quantile step.** Values 1, 4, 9 with chances 0.2, 0.5, 0.3, level 0.8, marker 5, step 0.1. Average move +0.01; settles at 9. Then: which level has many answers?
4. **Upside-down curve.** A learned quantile curve falls as tau rises. The loss has the two weights swapped. Diagnose from a two-value example.
5. **Two-round game**, new setting: first 0 or 8 by a coin; then sure 2, or 0 or 5 by a coin; worst half, no discount. Plan: gamble after 0 (2.5 against 2); asked afresh: take the 2. Explain, and say what must be remembered.
6. **Judge three claims:** a wide return law means the agent is unsure of its estimate; C51 beat DQN, so storing the law must help in a table; a tail-greedy backup optimises the tail of the return.
7. **Build:** a fourth head that predicts 0.1, 0.5 and 0.9 levels for a new three-state world, checked against its exact law.

Leak rules: the body says projection splits to neighbours by distance but must not discuss a target landing on a post (the shipped code uses the triangular form, which needs no special case; the reason is given in solution 2). The swapped-weight error of the paper is not mentioned in the body. The body's changed-mind example must not reduce to "one bad branch fills the whole tail", which is the key of task 5.

## 9. Terms and symbols to add to rl-terms.md

| Symbol | Meaning |
| --- | --- |
| Z(s,a) | the return as a random variable from (s,a); capital, never the trace z_t(s) of row 3. q = E[Z] |
| m, x_i, p_i | number of sticks; place and weight of stick i. C51 fixes x_i and learns p_i; QR-DQN fixes p_i = 1/m and learns x_i. Papers write z_i or theta_i (theta is policy weights here) and N |
| tau, tau_i | quantile level, 0 to 1; tau_i = (2i - 1)/(2m). Not SAC's tau_ent |
| D_pi, D_* | distributional backup for a policy / with the best mean action (row 2's B_pi, B_* for values) |
| Pi_C, Pi_Q | projection onto fixed posts / onto m quantiles |
| W_1, W_inf | area between staircases / largest sideways gap. Row 5 proposes W_i for an episode's ratio: please keep the two apart |
| c | share of worst returns in CVaR_c; alpha stays the step size. Finance texts use the opposite level for losses |
| Huber width | written `huber_k`; papers write kappa, which is our Polyak rate |

Words: *law* or *distribution* of the return; *stick* (atom); *post* (a fixed place in C51); *staircase* (CDF), each introduced beside its usual name.

## 10. Claim ledger (all opened 24 December 2026)

| Claim | Source | What was read |
| --- | --- | --- |
| Operator; gamma-contraction in maximal W_p; not in total variation, KL, Kolmogorov; control results; no fixed point, not a contraction; biased sampled W loss; projection eq. 7, Algorithm 1; 51 atoms, range 10; five training games; median 178%, mean 701% after an erratum (1010% was wrong); reasons offered | Bellemare, Dabney, Munos 2017, arXiv 1707.06887: lemmas 3 and 4, theorem 1, propositions 1 to 3 and 5, sections 4 to 6, erratum | main text; appendix proofs not |
| Midpoint levels, projection, W_inf contraction, all-pairs update, m = 200, step 5e-5, sweeps, best-agent protocol, 200M frames, no-op starts | Dabney, Rowland, Bellemare, Munos 2018, arXiv 1710.10044 | main text and lemma 2 proof |
| IQN loss, embedding, tail settings, table 1 (median 218%, 5 seeds; C51 178%, 1; QR-DQN 193%, 3; Rainbow 230%, 2), risk results, open reason | Dabney, Ostrovski, Silver, Munos 2018, arXiv 1806.06923 | sections 2 to 6; appendix not |
| Cramér distance, sqrt(gamma), projection is orthogonal, not a W_p contraction for p above 1, table convergence for evaluation and control | Rowland, Bellemare, Dabney, Munos, Teh 2018, arXiv 1802.08163 | statements and discussion |
| Equality of means in table and linear cases, counterexamples, experiments | Lyle, Castro, Bellemare 2019, arXiv 1901.11084 | full main text |
| Bellman closed; quantiles and categories are not; means exact for C51, not for quantiles | Rowland and others 2019, arXiv 1902.08102 | theorem 4.3, lemmas 4.4 and 4.8 |
| Quantile learning converges; several fixed points | Rowland and others, JMLR 25 (2024), arXiv 2301.04462 | propositions 5 to 7, theorem 8, 19 |
| Quantiles may estimate the *mean* better | Rowland and others 2023, arXiv 2305.18388 | abstract, sections 1, 4, 5.1 |
| Classification loss without a return law beat C51 | Farebrother and others 2024, arXiv 2403.03950 | abstract, section 4.1 |
| Small-loss bounds | Wang and others 2023, arXiv 2305.15703 | abstract, introduction |
| Whole-return and stepwise CVaR; tail-greedy backup reaches neither | Lim and Malik, NeurIPS 2022 | abstract, sections 1 and 2.1 |
| Uniqueness and action gap; ties cycle; time inconsistency; budget state and its bound; sections 5.6 to 5.10, 7.4 to 7.8, 10.5 | Bellemare, Dabney, Rowland, *Distributional Reinforcement Learning*, MIT Press 2023, distributional-rl.org | chapters 4, 5, 7, 10 through a page reader; recheck wording and theorem numbers before citing |
| Released code | Dopamine, master branch: `jax/networks.py`, IQN and Rainbow agents | through a page reader; the QR-DQN head follows the same loss, verify |
| QRDQN defaults | sb3-contrib documentation, master | page reader |

**Not verified:** Bäuerle and Ott 2011 (search listing only; credited through Lim and Malik and the book). Dabney and others 2020 in *Nature*, on dopamine cells (search listing only; the page was blocked): further reading at most, unless read. IQN's loss-sample counts for the final Atari runs (I did not find them stated in the parts read).

**Canonical check** (book, chapters 2 to 10). Included: laws, operator, projections, control, risk, deep agents. Left out with reason: normal and empirical representations, moment recursions, MMD (one line in further learning), linear function approximation (one sentence), D4PG (one line, rows 16 and 17), monotone or learned-fraction quantile networks (one line), exploration from the spread (row 18).

## 11. Bridges, ending, links to gain

Opening bridge: DQN learns one number per action; its last layer is the only thing we change. Ending links: Policy Gradient Methods, Safe RL, Offline RL, R2D2 and Agent57 (all planned). No wording about position in a module.
Links other lessons should gain: Decision Theory (section 4 and its tail section), Optimal Transport section 10 (it already names this lesson; add an anchor), DQN & Rainbow at its C51 part.

## 12. Open points for the design reviewer

1. Row 10 owns the Rainbow ablation; it should name C51's part of it in one sentence and link here.
2. Three labs and ten sections. If too long, cut the deeper half of 3 and the budget method in 8, never 4.6, the changed mind or 4.9.
3. The network test uses the courier grid from logged moves. Its aim (does the head learn the exact law?) is not another lesson's; please confirm that rows 6 and 10 do not plan the same board for their main result.
4. The words *stick*, *post* and *staircase*: acceptable, or use atom and CDF alone?
5. The network experiment is the only slow part. If its batched form misses 20 minutes, may it run longer in the queue?
6. Symbol D_pi: too close to d_pi, the state distribution?

## 13. Stage 2: how the five required points were settled (24 December 2026)

Sections 3, 4, 7, 8 and 9 above are the stage 1 design. Where they differ from this section, this section holds.

1. **Symbols.** The operators are \mathcal{B}^Z_\pi and \mathcal{B}^Z_*. D_\pi is not used. Everything else as approved: Z, m, x_i, p_i, tau, W_1, W_inf, Pi_C, Pi_Q, CVaR_c.
2. **Words.** *Atom* and *CDF* are introduced once, in section 1, beside the picture ("shows each possible return as a stick", "a staircase"). C51 has "fixed places". The word "post" is gone.
3. **Network experiment.** Replaced by `four_heads.py` on the kiln: logged moves, 10 seeds side by side, one step size 3e-3 falling to 0, 51 outputs, Huber width 0.2, 4,000 updates of 32 steps. The step size comes from the courier-grid pilots of stage 1 and was not tuned here (disclosed). Time: 36 + 80 + 263 + 141 s = 8 min 40 s on one thread, slice timed first. W_1 at raw, exact backups in the same shape / median of seeds (range): mean 4.259 / 4.259 (4.257 to 4.263); C51 0.141 / 0.229 (0.170 to 0.279); QR-DQN 0.248 / 0.247 (0.229 to 0.258); IQN 0.174 / 0.380 (0.317 to 0.451). All four heads choose bold in 10 of 10 seeds. The page gives no ranking and says why. "Exact limit" is called "where exact backups in the same output shape settle", because it is not a lower bound: QR-DQN falls on both sides of it. The Huber width is an exact table (none, 0.05, 0.2, 1: W_1 0.109, 0.144, 0.248, 0.837). The courier grid is not used.
   *Does a conclusion change?* No. The one-number head cannot hold the law, the others come near it, and no decision here depends on it.
4. **Mean against quantiles.** Score: median absolute error. Sales with standard deviation 5: coin, Student t with 3 degrees, Pareto with shape 3; also a certain sale. The infinite-variance sale (t with 2 degrees) was added back afterwards, under the new score. The page says that it was added last.
   *Does a conclusion change?* **Yes, in part.** Stage 1 said "quantiles for heavy tails" without a limit. Now the lead is clear only with infinite variance (differences -0.250 to -0.141 and -0.102 to -0.043). With finite variance, heavy tails on both sides give a small gain after 200 updates (-0.068 to -0.002) and a small loss after 1,000 (+0.003 to +0.039). With one long tail quantiles are worse. The page states the narrower conclusion.
5. **Practice 6** is now three reports with a fault each: the entropy floor of the loss when places are added, settings that carry the unit of the reward, and a maximum taken level by level. None is answered in the body.

**Other changes in the build.** The share c in the plan lab starts at 0.1. At 0.05 the best plan can change after six or more cracks, which the lab draws as one cell; from 0.1 on, longer rules give the same plan at all settings (checked with ten crack counts in `lab_values.mjs`).
