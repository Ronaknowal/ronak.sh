# DQN & Rainbow Extensions: stage 1 design

Topic id `dqn-rainbow-extensions`, row 10 of the Reinforcement Learning module, level intermediate. Design only, 24 December 2026: no lesson file, lab, program or manifest entry exists. Port 7510, build folder `dist-dqn`, file `dqn.jsx`, programs `public/learn-code/dqn/`, CSS prefix `dqn-`. Author record, not an independent review.
The catalogue holds a title only and there is no topic note, so the scope is my proposal inside row 10 of the brief. Title kept.
Pilot code: `<scratchpad>/dqn/pilots/`; paper texts: `<scratchpad>/dqn/papers/`. Python 3.12, NumPy, torch 2.6, processor, 2 threads.

## 1. Question, main idea, opening

**Question.** Q-learning with a table is safe. What breaks when a network replaces the table, and which repair answers which fault?

**Opening (plain visible paragraph).** A learner must find two numbers. Both are truly 0. Its data contain no noise, and its steps are small. A table, given these data, closes in on 0. A learner that stores one shared weight instead starts with the guesses 1 and 2, and after 500 updates its second guess is about 10 trillion. Nobody made a programming error. What went wrong, and how did a program built on the same kind of update learn to play Atari games?

Answered in section 2 (why), section 4 (a repair, on the same numbers) and section 5 (DQN).

**Main idea.** A network shares weights, so correcting one value moves others, including the value inside the target. DQN is Q-learning plus two devices that make this workable. Each Rainbow part then answers one *named* fault of DQN. None is free, and whether it helps depends on whether its fault is present.

**Outcomes.** The learner can
1. write the loss of a Q-network, and say which part is held fixed and why;
2. decide, for a small linear case, whether bootstrapped learning settles or runs away, and which leg of the triad to remove;
3. say what replay and the target network each repair, and what neither repairs;
4. write a complete DQN step with the right mask, loss and update clock, and find the usual silent bugs;
5. match double, dueling, prioritised, n-step and noisy layers to their faults, compute each by hand, and name its cost;
6. read Rainbow's ablation with its protocol and not claim more than it shows;
7. compare arms with fresh runs and accept "not settled".

**First-pass route:** 1 to 6, 8, 9, 11, 12. Deeper, marked in the first line: the refit argument in 4, the shared-step algebra in 7, the correction's fixed points in 8, all of 10.

## 2. Scope and overlap

Read before writing: designs of rows 6, 7 (scope, bug and reporting parts), 8 (world) and 11 (whole); rows 3 and 5 earlier; every "Added by the design reviewer" round in rl-terms.md, Round 3 included. No design exists yet for rows 9, 16 or 19.

| Matter | Owner | Here |
|---|---|---|
| Q-learning update, maximisation bias, tabular double Q-learning, convergence in a table | Q-Learning & SARSA (planned) | One-line recall. New: selection by the online network and valuing by an *older copy of the same network*, so the two errors are related |
| Bootstrapping, n-step return | Monte Carlo & TD (planned) | Recall. New: what an uncorrected n-step target learns from replayed actions |
| Why one-step Q-learning needs no ratio; ratios | On-Policy, Off-Policy & Importance Sampling (planned) | Recall in one sentence. It says that the state-action mix "matters once a network shares weights (row 10)": section 2 pays this debt |
| Terminated and truncated, mask, evaluation protocol, IQM | RL Environment Contracts (planned) | Its rule copied exactly, one sentence and a link; tested in our code |
| Return distribution, C51 | Distributional RL (planned) | One paragraph and one sentence on its part in the ablation. Its kiln is not used |
| Recurrent replay, Atari benchmark reporting | R2D2, Agent57 (planned) | One link |
| Distributed replay (Ape-X) | A3C, IMPALA (planned) | One link |
| Overestimation with a trained actor | DDPG & TD3 (planned) | One link |
| Epsilon-greedy, bonuses | Exploration (planned), Curiosity & RND (planned) | Link. Noisy layers taught here |
| Fixed data only | Offline RL & CQL (planned) | One link |
| Backpropagation, Huber loss, convolution, Adam | published deep-learning lessons | Link at the point of need |
| Target copies in consistency training | published | No re-teaching; link not needed |
| Gradient-TD methods | nobody | One sentence and a source in further learning |

**Prerequisites (exact titles):** "Q-Learning & SARSA" (planned); "Monte Carlo & Temporal Difference (TD) Methods" (planned); "RL Environment Contracts, Termination & Evaluation" (planned); "Perceptrons, Neurons & Activation Functions"; "Backpropagation & Automatic Differentiation"; "Loss Functions (CE, MSE, Focal, Contrastive, Triplet)". Helpful: "On-Policy, Off-Policy & Importance Sampling" (planned); "Gradient Descent Variants (SGD, Adam, AdaGrad, RMSProp, LAMB, LARS)"; "Convolution, Pooling & Receptive Fields".

## 3. Worlds

**A. The pair (sections 2 and 4).** After Tsitsiklis and Van Roy's example, as told by van Hasselt and others 2018; the ending chance is our addition, and the page says so.
- s1 leads to s2. s2 leads back to s2, or ends the episode with chance 0.1. Every reward is 0, gamma = 0.95. True values: 0 and 0.
- One shared weight: V(s1) = w, V(s2) = 2w.
- d = share of updates made at s1. Following the process itself gives d = 0.1/1.1 = 0.091 (one visit to s1, ten on average to s2).

**B. Catch (sections 1, 3, 5 to 10).** The game of DeepMind's bsuite, rewritten from its rules and credited (Apache 2.0). 10 rows, 5 columns of pixels, each 0 or 1. A ball starts in the top row in a random column and falls one row per step. A bat in the bottom row starts in the middle and moves left, stays or moves right. After 9 steps the episode terminates: +1 if caught, -1 if not. gamma = 0.99.
- Evaluation return is **exact**: with exploration off there are only five episodes, one per start column.
- Floors, exact: random moves -0.6; bat held still -0.6. Ceiling +1 (the hand rule "move towards the ball" reaches it).
- **Catch-15:** the same game with 15 buttons, 13 of which mean "stay". Used for dueling and for the arms of section 11. Random floor also -0.6 (exact).
- It is a pixel grid with a delayed reward, not row 8's paddle ball (continuous physics, reward every step). At most 225 pictures occur before the last row, so a table could solve it. The page says so: it is small enough to check, not a case that needs a network.

**C. The courier grid** appears once, in section 9, for exact n-step fixed points (row 1's file, copied, arrays tested equal).

CartPole was tried in one pilot arm (section 8) and **dropped**: noisy, slow here, and not needed for any claim.

## 4. Concept ladder

C = first-pass route, D = deeper, always visible.

| # | Section | Needs | Adds | Question that leads on |
|---|---|---|---|---|
| Opening | | a value | two numbers that run away | |
| 1 C | **From a table to a network** | Q-learning | One Catch picture in, one value per action out. Shared weights: an update at one picture moves others, which is the gain and the danger. Loss with a *fixed* target; what is not differentiated | What if the moved value sits inside the target? |
| 2 C | **When learning runs away** | 1 | The pair by hand. Three legs: sharing, bootstrapping, off-policy mix. Remove one at a time. Boundary d = 0.392 | DQN keeps all three legs. How does it survive? |
| 3 C | **Replay: mix the experience** | 1 | Buffer, its three jobs, 2 x 2 test on Catch. It does *not* restore the on-policy mix | One device repairs the data. What about the target? |
| 4 C, refit D | **A target that waits** | 2 | Frozen copy w^-. On the pair it only slows the disaster. With one more weight it cures it, if the copy waits long enough. Hard copy and Polyak | Put both together |
| 5 C | **DQN, whole** | 3, 4 | Full loop; three clocks (frames, agent steps, updates); loss clipping; masks; paper against released code; Nature's own 2 x 2 table | It works. What does it still get wrong? |
| 6 C | **Double: choose with one, value with the other** | max bias | Change of one line; exact table; what remains when the copies agree | The max is about actions. What if most actions hardly matter? |
| 7 C, algebra D | **Dueling: one value, small differences** | 5 | V and A streams, why the mean is subtracted; one update teaches the siblings | All transitions are still replayed alike |
| 8 C, fixed points D | **Prioritised: replay the surprises, then correct** | 3 | Priority, sum tree, bias by hand, correction | Some rewards are far away. How fast can news travel? |
| 9 C | **n steps: carry reward faster** | n-step return | Trade: news travels n states per update, but old exploratory actions enter the target | Exploration itself is still blind |
| 10 D | **Noisy layers: noise that learns where to act** | 5 | Learned noise scales, factorised noise; where the noise changes the choice | Do the parts add up? |
| 11 C | **Rainbow and its ablation** | 6 to 10 | Assembly; short reminder of the distributional part and link; ablation with protocol; our small arms | Which part do I need? |
| 12 C | **Choose, check, repair** | all | Fault to sign to repair table; health checks; ordinary library route; practice; ending | |

Sections 6 to 10 share one frame: **fault, sign you can measure, change, number by hand, cost, when it does nothing.**

## 5. Points settled

**5.1 Loss and what is fixed.** target = R + gamma (1 - terminated) max over a' of Q_{w^-}(S', a'). The gradient passes through Q_w(S, A) only. Treating the target as a constant means the update is not the gradient of any fixed error; that is why descent arguments do not protect it. One output per action, so one forward pass gives the max.

**5.2 The pair.** Average change per update: alpha times -(m w), with m = d(1 - 2 gamma) + 4(1 - d)(1 - 0.9 gamma).
- By hand at s1 alone, w = 10: value 10, target 0.95 x 20 = 19, new w 10.9 at alpha 0.1, so the next target is 20.71. The target runs away faster than the value.
- m is negative, and w grows without limit for every small step size, when d > 0.3919. Smaller alpha only delays it.

| Share d of updates at s1 | w after 500 average updates, alpha 0.1, start 1 |
|---|---:|
| 0.091 (on-policy) | 1.3e-10 |
| 0.5 | 2.8e3 |
| 0.8 (opening) | 5.4e12, so V(s2) = 1.1e13 |

- Remove a leg, at d = 0.5: table 0.058 and 0.053 and falling; real returns in place of bootstrapped targets 3e-63; on-policy share, above. Each removal is enough *here*. The page does not say that two legs are always safe with any network: on-policy TD with a non-linear network can also diverge (known counterexample, credited, not derived).
- "Off-policy" here means the mix of states, not the action rule.
- In Atari the paper found **no** unbounded divergence. It counted *soft divergence*: a largest |Q| above 100, impossible with rewards in [-1, 1] and gamma 0.99. Shares: Q-learning 61%, with a target network 14%, double 10%. So the triad is a risk, not a certainty.

**5.3 Replay.** Jobs: reuse data; mix distant moments in one batch; keep old situations present. **Fair test:** the arm without replay also gets 32 transitions per update, the 32 most recent, so the arithmetic and the number of updates are equal. Only the mixing differs. A buffer-size sweep (64, 300, 4,000) between the two is planned.
Pilot, Catch, tuning seeds, mean evaluation return over eight checks, best of three step sizes: with replay 0.88, without 0.05.
Replay does not repair the pair: a buffer filled with d = 0.8 keeps d = 0.8. It is also what makes the data off-policy.

**5.4 Target network.** C = updates between copies.
- *On the pair it does not cure.* With d = 0.8, w after 500 updates: C = 1: 5.4e12; 10: 7.7e5; 50: 24.6. A full refit to a frozen copy multiplies w by [2 gamma d + 3.6 gamma (1 - d)]/[d + 4(1 - d)] = 1.377, above 1. The cause is the poor function, which cannot hold both answers.
- *Give s2 one weight of its own:* V(s1) = w1, V(s2) = 2 w1 + w2. Now every pair of values can be stored. d = 0.8, alpha 0.1, start (1, 0), largest value after 2,000 updates:

| C | Growth per update | Largest value |
|---:|---:|---:|
| 1 | 1.0531 | 2e45 |
| 10 | 1.0128 | 7.6e11 |
| 20 | 1.0039 | 6.4e3 |
| 50 | 0.9988 | 0.17 |
| 100 | 0.9971 | 0.010 |
| 200 | 0.9991 | 0.44 |

So a copy that waits long enough cures it, and one that waits too long is slow. Reason (D): with C large each cycle is a full fit, which is an exact backup \mathcal{B}_pi when the values can be stored, and that shrinks errors by gamma x 0.9 = 0.855 per cycle. Row 2 proves the contraction.
- Plain sentence for the page: *the copy turns one unstable chase into a row of ordinary regressions.* It helps when the regression can be done well.
- **Null case, kept on the page:** on Catch the target network brought no gain in the pilot (0.88 with, 0.91 without). Nine-step episodes with one final reward leave little to chase. We do not infer that this is the reason unless a test shows it.

**5.5 DQN: paper against released code.** The page shows this as a table.

| Detail | Paper (Nature 2015) | Released Lua code | Consequence |
|---|---|---|---|
| Copy period 10,000 | "parameter updates" | counted in agent steps; one update per 4 steps | 2,500 updates or 10,000: a factor of 4 |
| Loss | "error term clipped to -1 and 1" | clips delta, the *derivative* | Huber loss. Clipping the loss value instead gives zero gradient for every error above 1 |
| Batch | "minibatch update" | gradients summed over 32, not averaged | the step size 0.00025 is not comparable with an averaged loss |
| Life lost | end of episode in training | terminal flag in training only | a choice that changes the task, not a rule |
| Rewards | clipped to -1, 0, 1 | same | the agent maximises another quantity than the score |
| Optimiser | RMSProp, 0.95, 0.95, 0.01 | centred RMSProp, 0.01 inside the root | not the library default |

Clocks: 1 agent step = 4 frames; 1 update = 4 agent steps = 16 frames; so 50 million frames = 12.5 million steps = about 3.1 million updates, and each transition is replayed about 8 times (32/4).
Dopamine today: squared loss with Adam 6.25e-5, copy every 8,000 agent steps, sticky actions 0.25, and it stores `terminal` apart from `episode_end`.
*Memory:* one million transitions stored naively as two stacks of four 84 x 84 float32 pictures need 226 GB; single byte pictures, stacked on reading, 7.1 GB. The network has 1.69 million weights with 18 actions (computed).
*Nature's 2 x 2* (Extended Data Table 3; 10 million frames, best of three step sizes, **highest** average score during training, number of runs not given):

| Game | both | replay only | target only | neither |
|---|---:|---:|---:|---:|
| Breakout | 316.8 | 240.7 | 10.2 | 3.2 |
| Enduro | 1006.3 | 831.4 | 141.9 | 29.1 |
| River Raid | 7446.6 | 4102.8 | 2867.7 | 1453.0 |
| Seaquest | 2894.4 | 822.6 | 1003.0 | 275.8 |
| Space Invaders | 1088.9 | 826.3 | 373.2 | 302.0 |

Replay is the larger single gain in four games; in Seaquest the target network is.

**5.6 Double.** Target: R + gamma (1 - terminated) Q_{w^-}(S', argmax of Q_w(S', .)).
Exact, K actions truly equal, errors standard normal, correlation c between the two networks' errors: bias = c x (bias of the max). K = 4: 1.03 falls to 0 at c = 0 and to 0.82 at c = 0.8; K = 18: 1.82, and 1.46 at c = 0.8. So double DQN removes only the part in which the copies disagree, and **right after a copy (c = 1) it is ordinary DQN**. With errors uniform in [-1, 1] the max is too high by (K - 1)/(K + 1).
Does nothing when one action is clearly best. Can undershoot (row 6).
Published (49 games, no-op starts): median 93.5% to 114.7%; with tuning and human starts 47.5% (DQN), 88.4%, 116.7%.

**5.7 Dueling.** Q = V + A - mean A. Without the mean, adding 5 to V and taking 5 from A changes nothing, so the parts mean nothing. With the mean subtracted, V is the average of the action values, **not** max Q; the page says this.
Algebra (D): one gradient step on Q(s, a) with respect to the two streams' outputs. For unit error the chosen action rises by 2 - 1/K and every other by 1 - 1/K. K = 4: 1.75 and 0.75. Ordinary separate outputs: 1 and 0 (hidden layers share in both designs, so this is the extra sharing only). Siblings learn from one another; harmful if the sibling values truly differ.
Pilot, Catch-15: no gain (0.53 against 0.57; one step size smaller 0.45 against 0.51). Paper: equal at 5 actions, faster at 10 and 20 in policy *evaluation* on a corridor. Paper's Atari: 151.5% against 132.6% median with the same clipping; clipping alone took the single stream from 117.8% to 132.6%.

**5.8 Prioritised.** P(i) = pri_i^eta / sum; pri_i = |delta_i| + a small constant; weight u_i = (1/(size x P(i)))^zeta, divided by the largest in the batch, so weights only shrink steps.
- *Gain, Blind Cliffwalk* (paper's chain, 2^n action lists in memory; pilot, 5 seeds, median updates until mean squared error is below 0.001), uniform / prioritised: n = 4: 360/160; 6: 1,620/420; 8: 6,060/1,100; 10: 29,360/3,680.
- *Harm, by hand.* One state, ten stored rewards: nine 0 and one 10. True mean 1. With eta = 1 and no correction the learner stops where 9 v^2 = (10 - v)^2, so v = 2.5. General fixed point 10/(1 + 9^(1/(1 + eta(1 - zeta)))): eta 0.6: 2.02 (zeta 0), 1.66 (0.4), 1.0 (1). Simulated 2.01, 1.64, 1.01.
- So noise that can never be learned keeps high priority. Only zeta = 1 removes the bias. The paper raises zeta from 0.4 to 1; Dopamine's Rainbow keeps 0.5.
- With shared weights the correction restores the *buffer's* mix, not the on-policy one.
- Sum tree: leaves 3, 1, 4, 2; draw 5.5 leads to the third leaf. log2(size) steps.
- Costs: stale priorities, new items entered at the largest priority, step size divided by 4 in the paper. Published median 111% to 128% over tuned double DQN (57 games, human starts).
- Triad paper: stronger priorities raised soft divergence (Q-learning 52% to 77%, double 2% to 23%).

**5.9 n steps.** Target by Round 3's rule: k rewards, then gamma^k (1 - terminated) max Q_{w^-}. DQN and Rainbow leave out the ratio. The actions after the first were *sampled* by old policies, so the limit is no longer q_*. Exact fixed points on the courier grid, behaviour greedy with chance epsilon of a random move, value at the start (truth 0.617):

| epsilon | n = 1 | 3 | 5 | 10 |
|---:|---:|---:|---:|---:|
| 0 | 0.62 | 0.62 | 0.62 | 0.62 |
| 0.1 | 0.62 | 0.15 | 0.06 | -0.04 |
| 0.3 | 0.62 | -0.91 | -1.22 | -1.56 |
| 1 | 0.62 | -6.19 | -7.58 | -8.48 |

**The greedy policy stays best in every row but the last** (loss up to 1.36 at epsilon 1, n = 3 or more). Wrong values can still rank actions rightly, which is one reason that practice tolerates it; it is not a guarantee. The fixed-point iteration converged in every case shown.
Gain: news of a reward moves n states back per update. Pilot, Catch-15: 0.73 (n = 3) against 0.57. Rainbow compared 1, 3, 5 and took 3. In the triad paper, n = 10 cut soft divergence of Q-learning from 94% to 21%, as less weight falls on the bootstrap.

**5.10 Noisy layers.** y = (W + sigma_W * noise) x + ..., factorised noise f(e_in) f(e_out), f(x) = sign(x) sqrt|x|, sigma_0 = 0.5. Epsilon removed. Same noise for a batch; separate draws for acting, online and target networks.
Common over-claim avoided: with a fresh draw at every step the noise is **not** a plan held over an episode. What it adds is dependence on the state.
Pilot, 8 networks after 2,500 steps, share of noisy choices that differ from the noise-free choice, by gap between best and second-best value (quarters of the 225 pictures): 41%, 17%, 5%, 0%. Epsilon-greedy would give one share everywhere. Noise scale fell from 0.5 to about 0.16 in the last layer and 0.41 in the one before.
sigma need not reach 0 (paper). Published: 83% to 123% median (3 seeds, highest scores); Rainbow's own run of the same arm gives 118%.

**5.11 Rainbow and its ablation.** Reminder of the distributional part: predict the return's distribution, not only its mean (C51), link row 11, no theory.
*Protocol beside every number:* 57 Atari games, 200 million frames, no sticky actions, episodes cut at 108,000 frames, evaluated every million steps, best snapshot re-tested; **number of runs per game not stated in the text read**.

| Agent | Median, no-op starts | Median, human starts |
|---|---:|---:|
| DQN | 79% | 68% |
| Double (published) | 117% | 110% |
| Prioritised double (published) | 140% | 128% |
| Dueling double (published) | 151% | 117% |
| Noisy | 118% | 102% |
| Distributional | 164% | 125% |
| Rainbow | 223% | 153% |

Remove one part from the full agent: prioritised or n-step, large fall in the median (full agent better in 53 of 57 games against either); distributional next, visible only after about 40 million frames; noisy, a fall in total, large in some games, small gains in others; dueling, no clear total difference; double, small, sometimes helpful, sometimes harmful. The paper gives these as **curves**, so the page prints no invented numbers.
Reading rules: the ablation asks "what is lost *given the other five*", not "what does it add to DQN". A small fall may mean another part does the same work: the authors suspect that the C51 range cut at 10 already holds values down, so double has little left to correct. Rainbow is not in the list as the sum of the gains.
Later checks: combination best and effects uneven on small tasks with 100 runs (Obando-Ceron and Castro); with a buffer raised from 1 to 10 million, Rainbow gains 28.7%, DQN about 0, and n-step is the part responsible (Fedus and others).

## 6. Drawings

Black, charcoal, amber, blue, violet; no green; each hue also labelled or dashed. Labels 12 px or more at 390 px; wide figures recompose.

1. Catch picture to network to three values; the table beside it with one row lit (1).
2. One update: three neighbouring pictures move in the network, one cell in the table (1).
3. **The pair:** two circles, w and 2w, target arrow leaving the value it raises (2).
4. Growth on a log axis for d = 0.091, 0.5, 0.8, boundary marked (2).
5. Buffer as a ring: writing head, scattered reads, the last-32 window for comparison (3).
6. Two networks and the copy arrow; beneath, value and staircase target over updates (4).
7. **DQN's loop** with its three clocks as tick rows (5).
8. Squared, Huber and wrongly clipped loss, with their slopes (5).
9. Two rows of bars: who is chosen, who gives the value (6).
10. Dueling streams joining; before and after one update for four actions (7).
11. Sum tree with a traced draw; then ten rewards and the three resting points (8).
12. n-step bracket over a replayed path, sampled actions marked, computed max at the end (9).
13. Noisy choice: two states, wide and narrow gap, spread of sampled values (10).
14. **Fault map:** the DQN loop with each part placed where it acts (11). Then the ablation as an ordered dot row without false numbers.

## 7. Labs (four; each computes in the page, no prediction step)

| Lab | Question | Model | Controls | Checked contrast and null case |
|---|---|---|---|---|
| A Remove a leg (2) | Which change stops the runaway? | exact average update of the pair | share d; one shared weight or a table; bootstrapped or real returns; gamma | d = 0.5 grows, d = 0.09 settles. Null: with a table d changes speed only |
| B How long should the copy wait? (4) | When does a frozen target cure, slow or fail? | exact updates, one or two weights | C 1 to 200; second weight on or off; d | two weights: C = 10 grows, 50 settles, 200 slow. One weight: grows at every C. Null: d = 0.09 settles at every C |
| C One transition, four targets (6, 9) | Where do DQN, double and n-step part? | arithmetic on one replayed path | online and target values of three actions; n; ending: none, terminated, truncated | equal networks: double = DQN (null). Terminated: value gone; truncated: value kept |
| D Replay the surprises (8) | What do eta and zeta do to speed and to the answer? | exact fixed point and seeded draws | rewards: noisy ten or a clean chain; eta; zeta | zeta = 1 gives mean 1 at any eta; eta = 0 is uniform (null) |

Lab JavaScript is compared with Python on every control value.

## 8. Programs and experiments (folder `public/learn-code/dqn/`, runs alone)

| File | Does | Time |
|---|---|---|
| `runaway_pair.py` | all numbers of 5.2 and 5.4 | seconds |
| `catch_env.py` | Catch and Catch-15 behind reset/step, batched class, exact floors | import |
| `dqn.py` | readable DQN, one network, same names as the pseudocode | about 1 min, not yet timed |
| `parts.py` | double, dueling, sum tree, n-step, noisy, each a separate function | import |
| `small_checks.py` | tables 5.6 to 5.9, cliffwalk | about 2 min |
| `compare_arms.py` | the experiments below; all runs of an arm trained side by side | below |
| `test_dqn.py` | tests below | seconds |

**Tests, each tied to a fault:** hand-traced Catch episode; no gradient reaches w^-; terminated target is R only, truncated keeps the value of the last observation, never the first of the next episode (hand-made transitions, since Catch never truncates); n-step sum stops at a flag and at the newest item; sum tree equals brute-force sampling; weights at most 1; dueling step gives 1.75 and 0.75; noise-free noisy layer equals a plain one; double equals DQN when the networks are equal; batched run equals a single run; share of dead ReLU units reported.

**Pilots seen** (4 tuning seeds, 4,000 environment steps, one update per step, 50-64-64-3 network, Adam, Huber, copy every 100, epsilon 1 to 0.05 over 2,000; score = mean of eight evaluation returns). They chose the design and are **not results**:

| Arm | 3e-4 | 1e-3 | 3e-3 |
|---|---:|---:|---:|
| Catch: replay + target | 0.68 | 0.74 | 0.88 |
| replay only | 0.64 | 0.80 | 0.91 |
| target only | -0.14 | 0.05 | 0.00 |
| neither | 0.36 | 0.24 | 0.17 |
| Catch: double / dueling / prioritised, at 3e-3 | | | 0.85 / 0.82 / 0.82 |
| Catch-15: DQN | 0.10 | 0.51 | 0.57 |
| dueling | 0.20 | 0.45 | 0.53 |
| n = 3 | 0.30 | 0.57 | 0.73 |
| noisy | 0.03 | 0.49 | 0.65 |
| all five | 0.21 | 0.44 | 0.65 |

Not seen in any pilot: prioritised or double on Catch-15; the buffer-size sweep (stopped at a time limit); any CartPole arm but full DQN (12 runs of 20,000 steps, mean return never above 234 of 500).
What they show for planning: plain Catch is too easy to separate the extensions, so these use Catch-15. The best step size is often at the edge, so the grid moves up. Without replay, a target network looks *worse* than nothing; reported if it holds, without a cause unless tested.

**Final plan, fixed now.** Step sizes 1e-3, 3e-3, 1e-2 (extend for all arms if an arm picks an edge); 6 tuning seeds 1000 to 1005; then 20 fresh seeds 2000 to 2019 per arm; 4,000 steps.
- *E1, Catch:* replay x target, four arms. *E2:* buffer size 64, 300, 4,000 with target. *E3, Catch-15:* DQN, double, dueling, prioritised, n = 3, noisy, all five.
- Scores: mean evaluation return over the eight checks (speed), and at step 4,000 (final). Every run shown; interquartile mean with 95% bootstrap interval over runs; interval of the difference from DQN; number of failed runs (final below 0). An interval holding 0 is "not settled".
- "All five" is never called Rainbow: the distributional part is missing.
- *Time:* pilots took 18 to 53 s for 12 networks on a loaded machine. About 13 arms x 38 networks: near 15 to 20 minutes, through heavy.sh, one arm per call. If a timing slice shows more, cut E2 to one size, then E3's steps for all arms, never the seeds.
- E3 cannot rank the parts for Atari, and the page says so. Its job is to show how a careful comparison ends when a fault is mild.

**Ordinary route, not run here:** Stable-Baselines3 `DQN` (plain DQN with optional n-step; no double, dueling or prioritised; copy interval 10,000, max_grad_norm 10); Dopamine for Rainbow (JAX "rainbow" has n-step, prioritised and C51 only; "full_rainbow" has all six). PyTorch's own tutorial: soft copy 0.005, Huber, and it bootstraps through truncation.

## 9. Practice (answers for the lesson's disclosures only)

1. **New pair.** Values w and 3w, s2 ends with chance 0.2, gamma 0.9. Find the share at which it runs away. (m = 2.52(1 - d) - 1.7 d, so d above 0.597.) Then: does halving alpha help? (No, it delays.)
2. **Four silent bugs** in a 20-line step: buffer stores `terminated or truncated`; the loss *value* is clipped; the target is not detached; argmax and value both from w^- under the name double. For each: the sign you would see and a test.
3. **Tree by hand.** Six leaves, one update of a priority, two draws, their weights at zeta = 0.5. New numbers, computed in stage 2.
4. **Read the evidence.** Judge: "dueling is useless, the ablation shows it"; "double DQN harms"; "Rainbow learns everything seven times faster than DQN"; "the target network is unnecessary, Catch shows it".
5. **Pick two parts** for: a ward-robot simulator with 40 nearly equal buttons and one reward after 60 steps; then for a game with very noisy rewards. Defend from faults, name the check. (No single key; model answer weighs n-step against stale actions and warns about priorities under noise.)
6. **Build:** Polyak copying in place of the hard copy on the two-weight pair; find a kappa that settles; compare with C = 50.

Leak check: the body must not name "max and value both from w^-" as a bug, nor discuss priorities under *task* noise beyond the ten-reward example that solution 5 builds on.

## 10. Terms and symbols to add to rl-terms.md

| Symbol | Meaning |
|---|---|
| Q_w, Q_{w^-} | *online* network; *target* network (a frozen or slow copy). "Target" alone stays the number an estimate moves to |
| C; `copy_every` | updates between hard copies. Capital; always say updates, steps or frames |
| d | share of updates at s1, sections 2 and 4 only; not d_pi, though it plays that part |
| pri_i, P(i) | priority; chance of drawing item i |
| eta; zeta | exponent on priorities; exponent of the correction. Papers: alpha and beta, which are taken |
| u_i | weight of a drawn item in the loss. Papers: w_i |
| sigma_W, sigma_b; sigma_0 | learned noise scales; their starting size |
| V and A streams; hat A(s, a) | parts of a dueling network; hat A because A_t is an action |
| c (5.6) | correlation of two networks' errors; local |

Words: *soft divergence* (values beyond what rewards allow, still finite); *hard copy* / *Polyak copy*; *agent step*, *frame*, *update*; *replay ratio* (updates per agent step).

## 11. Claim ledger (all opened 24 December 2026)

| Claim | Source | Read |
|---|---|---|
| Three reasons for replay; no target network; r as terminal target | Mnih and others 2013, arXiv 1312.5602 | methods |
| Target network, loss clipping, settings, 2 x 2 table | Mnih and others 2015, Nature 518 (DeepMind copy) | methods; Extended Data Tables 1 and 3 read as page images |
| Update clock, summed gradients, delta clipping, life loss | github.com/google-deepmind/dqn, NeuralQLearner.lua, train_agent, alewrap | through a page reader; recheck lines before quoting |
| Current defaults, terminal and episode_end, both Rainbows, noise code | github.com/google/dopamine, master | through a page reader |
| Pair, extra weight, soft divergence shares, priorities, n | van Hasselt and others 2018, arXiv 1812.02648 | main text. It credits Tsitsiklis and Van Roy 1997 and Sutton and Barto 2018, which I did **not** read |
| Double target, bounds, uniform errors, tables | van Hasselt, Guez, Silver 2016, arXiv 1509.06461 | main text, theorem 1 |
| Aggregation, corridor, clipping split | Wang and others 2016, arXiv 1511.06581 | main text |
| Priorities, correction, cliffwalk, results | Schaul and others 2016, arXiv 1511.05952 | main text |
| Noisy layers, algorithm, results | Fortunato and others 2018, arXiv 1706.10295 | main text, algorithm 1 |
| Rainbow settings, table 2, ablation wording | Hessel and others 2018, arXiv 1710.02298 | main text; curves not digitised |
| Uncorrected n-step: longer helped on Mountain Car, 100 runs | Hernandez-Garcia and Sutton 2019, arXiv 1901.07510 | through a page reader |
| Small-task revisit | Obando-Ceron and Castro 2021, arXiv 2011.14826 | main text |
| Buffer size and n-step | Fedus and others 2020, arXiv 2007.06700 | main text |
| Sticky actions | Machado and others 2018, arXiv 1709.06009 | relevant sections |
| Catch rules, licence | bsuite `catch.py`, main | through a page reader |
| Course order, 2 x 2 table | Stanford CS234, lecture 5, Winter 2026 slides | read. Its table is rounded; ours follows the paper |
| Later agents (BBF), survey view | Murphy, arXiv 2412.05265, chapter 2.5 | through a page reader |
| Library defaults | Stable-Baselines3 DQN page (master); PyTorch DQN tutorial, June 2025 | page reader |

Computed by us: every number in 5.2, 5.4, 5.6 to 5.10 not marked published. Not read, so not cited as read: Baird 1995, Lin 1992, van Hasselt 2010, the 2018 edition of Sutton and Barto.
Non-linear on-policy divergence (5.2) rests on the 1997 paper by credit only: **find and read a source in stage 2, or drop the sentence.**

**Left out, with reasons:** gradient-TD (one sentence); rank-based priorities (one sentence); Ape-X, R2D2 (owners); Munchausen, resets, larger networks (one line on BBF in further learning); Atari training (no emulator here).

## 12. Bridges

Ending links: Distributional RL (C51, QR-DQN, IQN); DDPG, TD3 & Continuous Action Spaces; A3C, IMPALA & Scalable Distributed RL; R2D2, Agent57 & Atari-Scale RL; Offline RL & Conservative Q-Learning (CQL) (all planned). No wording about position in a module.
Links to gain: Q-Learning & SARSA at its closing table; On-Policy, Off-Policy section 9; Distributional RL sections 7 and 10.

## 13. Open points for the design reviewer

1. Length: twelve sections, four labs. If too long, cut section 10 to a short part of 11, then lab D. Never 2 and 4.
2. Symbols eta, zeta, u_i, pri_i, C, and local d and c.
3. Catch beside row 8's paddle ball: I judge them different (pixels and a final reward against exact contact physics). The word "bat" keeps them apart.
4. Catch shows no gain from the target network, and dueling may show none on Catch-15. I propose to print both as null cases. The exact two-weight pair carries the target network's case.
5. The courier grid is used for n-step fixed points only; row 11 uses it for learned laws.

## Stage 2 resolutions (24 December 2026)

Design-review points:
1. **Weight scaling.** `surprises.py` prints both. The page's resting points and lab D use the largest weight in the *buffer*; the page says so. The batch-of-one case (2.02, no correction left) is a paragraph in section 8. `compare_arms.py` divides by the batch's largest, as Dopamine-style code does, with batches of 32, and the page says "ours among them".
2. **Opening.** Now: every reward is 0, and each update uses the exact average change. "No noise" is gone.
3. **Copy period.** Arms with a target network chose between C = 25 and 100 in tuning. Largest |Q| of every run is saved and drawn (`LargestFigure`), beside the score. Reviewer's pilot (10 seeds, 400 to 409: same return, largest |Q| 1.42 to 1.85 with C = 100, 1.89 to 4.73 without) is disclosed as an earlier trial in `data-provenance.md` and is not printed as a result.
4. **Non-linear on-policy divergence** dropped. The page says: enough here, not a promise for every network.
5. **Practice 1 (b)** is now: at equal shares, for which ending chance does the pair settle? Answer e > 0.099.

Symbols: d is now f, c is `corr`. eta, zeta, u_i, pri_i, C as approved.

Changes to the plan of section 8:
- Step sizes extended to 0.0003 and 0.03 for **all** arms, because arms chose an edge of the first grid. Decided on tuning seeds, before any final run.
- E2 has one small buffer (300), not two. 64 was never run. The small-buffer arm also chose between the two copy periods.
- CartPole dropped after one pilot arm.
- Practice 4: claim (d) replaced, since the page itself reports the null case of the target network.
- Lab A has no gamma control (three controls at most). Lab C follows the design: one path, n, networks apart or just copied, three endings.
- Side-by-side training: a run agrees with the same run alone to about 1e-8 for ten updates; after that rounding differences grow. Stated in the README.
- Reviewer's addition to point 3: the largest |Q| is compared at **one** step size (0.003, 20 final seeds, C = 25 and 100), because tuned step sizes differ between arms and larger steps raise the values. Middle-half means: 1.67 (both, C = 100), 1.77 (both, C = 25), 2.18 (replay only), 2.04 and 2.19 (target only), 8.81 (neither). So: a null case for the score, not for the values. Section 4 reports both.
- Tuning grouped into fewer queue calls. Seeds, settings and rules did not change.
