# DDPG, TD3 & Continuous Action Spaces: design (stage 1)

Status: **DESIGN READY, 24 December 2026.** Nothing built. Topic id `ddpg-td3-continuous-action-spaces`, row 16, level advanced. Files `ddpg-td3`, port 7516, build folder dist-ddpg, CSS prefix `dtd-`. The catalogue holds a title only and there is no topic note, so scope comes from row 16 of rl-brief.md and the research here. Author record, not an independent review.
Pilot code and paper texts: `<scratchpad>/ddpg-td3/` (`exact.py`, `dims.py`, `more.py`, `exploit.py`, `repairs.py`, `corr2.py` for sections 3.1 to 3.8; `pend.py`, `td3b.py`, `rooms.py`, `same.py` for networks). Python 3.12, NumPy 2.4.4, torch 2.6, processor, one thread.

## 1. Learner, question, scope

**Reader.** Knows q_pi and the Bellman equations (1), Q-learning (6), replay and target networks (10), the policy gradient theorem, actor and critic (12). New to actions that are amounts.

**Opening (plain visible paragraph, before section 1).** A gardener asks thirty visitors how pleasant a greenhouse felt, each at a different heater setting. The answers are scattered, so the gardener draws a smooth curve through them and turns the heater to the highest point of the curve. The curve promises a certain comfort there. Was that promise too high, too low, or fair on average? And would asking for a second curve help?

Answered in section 6 (too high, and why) and section 7 (a second curve helps only as far as its mistakes are different ones).

**Main idea.** With amounts, nobody can list the actions and take the best. So a second network, the actor, learns to walk uphill on the critic's surface. That makes the maximum cheap. It also makes the actor a searcher for the critic's mistakes, and TD3 is three answers to that.

**Outcomes.** The reader can
1. say why a maximum over amounts is costly inside learning, and name four ways round it with their price;
2. derive the deterministic policy gradient, check it against an exact slope, and state what it assumes;
3. write one full DDPG update with the right masks, networks and order, and say which parts never see exploration noise;
4. explain why a policy without noise cannot learn its own slope from its data;
5. measure whether a critic is too high because of the actor, and separate this from other causes of a wrong critic;
6. match each change in TD3 to its fault, compute it by hand, and say when it does nothing or harms;
7. bound and scale actions, recognise a saturated actor and test for it;
8. compare arms with fresh runs and accept "not settled".

**Title** kept. **Prerequisites** (exact titles; the catalogue records none): DQN & Rainbow Extensions (planned); Policy Gradient Methods (REINFORCE, A2C) (planned); Backpropagation & Automatic Differentiation (published); Multivariate Calculus & Gradients (published). Recalled and linked: RL Environment Contracts, Termination & Evaluation (planned), On-Policy, Off-Policy & Importance Sampling (planned).
**First-pass route:** sections 1 to 4, 6 to 8, 10. Deeper, marked in the first line: section 2's last part, 5's second half, 9.

### Overlap decisions

| Neighbour | Read | Decision |
|---|---|---|
| DQN & Rainbow (10) | design in full | Owns replay, target networks, hard and Polyak copies, the deadly triad, double DQN with discrete actions. Here: one sentence each and links. New: the target needs a slow copy of the *actor* too; a maximum found by climbing; two critics that share one buffer |
| Q-Learning (6) | review and matching parts | Owns maximisation bias in a table. We recall it, then ask what happens when nobody takes a maximum explicitly |
| Policy Gradient (12) | design in full | Owns the theorem, the score, Gaussian policies, actor-critic, missing gamma^t. We use its derivation pattern and its one wording for gamma^t. Its soap world is not used |
| Baselines & GAE (13), TRPO (14) | first halves | No overlap beyond links. Rope trail and ski run not used |
| On-Policy, Off-Policy (5) | decision table in rl-terms.md | "Computed actions need no ratio" recalled in one sentence |
| RL Contracts (7) | design review, Pendulum parts | Its bootstrap and reporting rules copied exactly. It uses Pendulum with three torques in a table to test a mask; we use it with amounts and networks to test critics. Its finding that a constant added to every reward can change a result is one reason why 3.11 separates level from added error |
| SAC (17) | no design | Owns entropy, random actors, reparameterised actors, log-probability of squashed actions. We stop at "TD3's noise is set by hand; can the policy hold its own?" and link |
| Offline RL (23) | no design | Owns critics asked about actions missing from fixed data, TD3+BC. One link |
| VAE (published) | matching passages, through row 12 | Owns the pathwise gradient of random samples. One link |

## 2. Worlds

### A. The greenhouse (new, invented; the page says so). Sections 2 to 5
State s: degrees above (+) or below (-) the wanted temperature. Action a: degrees that heating (+) or cooling (-) adds this step. S' = 0.9 s + a. Reward -(s^2 + 0.5 a^2). gamma = 0.9. Starts: +4 or -2 with equal chance. The task never ends.
Policy with one adjustable number: mu(s) = -k s. Then q_mu is an exact quadratic:
q_mu(s, a) = -(s^2 + 0.5 a^2) - 0.9 P (0.9 s + a)^2, with P = (1 + 0.5 k^2)/(1 - 0.9 (0.9 - k)^2), and J(k) = -10 P.

| k | J | sum of d(s) s^2 | slope from the theorem | slope by finite difference |
|---:|---:|---:|---:|---:|
| 0 | -36.900 | 36.900 | 220.585 | 220.585 |
| 0.2 | -18.247 | 17.889 | 37.551 | 37.551 |
| 0.4 | -13.935 | 12.903 | 11.022 | 11.022 |
| **0.628** | **-12.826** | 10.713 | 0.000 | 0.000 |
| 0.8 | -13.320 | 10.091 | -5.653 | -5.653 |

This is a one-dimensional linear-quadratic problem. The page names it once.

### B. One heater setting, noisy answers (the opening). Sections 6, 7 and 8
One decision. True comfort 1 - 0.5 (a - 0.5)^2 for a in [-2, 2]; 30 settings drawn evenly; each answer has noise of spread 1. The critic is a smooth curve (13 bumps of width 0.4, ridge 0.3) or a small network with 30 random units. The actor starts anywhere and climbs to the nearest top. Everything about the truth is known, so every error is exact per draw.

### C. Two ways round a post. Section 1
One decision with two good settings: steer +1 (worth 1) or -1 (worth 0.7); straight on hits the post (worth about 0).

### D. Our Pendulum, from Gymnasium's documented equations. Section 10
Mass 1, length 1, g 10, 0.05 s per step, torque in [-2, 2], speed cut at 8, reward -(angle^2 + 0.1 speed^2 + 0.001 torque^2) from the state *before* the step, start angle any, start speed in [-1, 1], cut after 200 steps. It never ends, so every cut is a truncation and the next value is kept.
Evaluation return, 5,000 starts, computed: random torque **-1228**; no torque -1219; best hand rule tried (pump energy, then balance) **-149**; dynamic programming on a 201 by 161 grid with 21 torques **-139**. The last is a strong reference, not a proven best (its goal is discounted at 0.99, the score is not).

No real data: a critic's error can be measured only where the truth can be computed. The page says so.

## 3. The points to settle

**3.1 Why the maximum is the obstacle.** One Q-learning target needs max over a' of Q(S', a'). With 3 actions, one pass through the network gives all. With an amount, the network takes the amount *in*, so each candidate costs a pass.
- *Listing amounts:* 3 levels on each of 7 joints is 3^7 = 2,187 candidates (the DDPG paper's example); 11 levels, 19,487,171. Per target, per item of a batch, per update.
- *Searching at every step:* the canonical course names three choices: gradient steps on a, random candidates, refining them (cross-entropy method, usable to about 40 action numbers by its statement). QT-Opt did this for robot grasping.
- *A critic whose top is known:* a quadratic in a (NAF). Cheap, but it cannot hold two humps.
- *Splitting each action number into levels handled separately.* One sentence.
- *An actor:* learn once where the top is. Fair statement: listing is fine for one or two action numbers, and Pendulum with a few torque levels is solvable by DQN. The actor pays when there are many numbers or fine control matters.
*What an actor does not do:* find the highest top. World C: a start at -0.05 ends at -1 (worth 0.7), a start at +0.1 ends at +1 (worth 1). It also gives one answer per state: the average of two good answers is the post. So "the actor approximates the argmax" is a hope, and local.

**3.2 The deterministic policy gradient.** For one state: turning theta moves a = mu_theta(s), and a moves q. Chain rule: grad_theta mu_theta(s) x slope of q in a at a = mu_theta(s).
For a journey: grad J = sum over s of d_mu(s) grad_theta mu_theta(s) grad_a q_mu(s, a) at a = mu_theta(s), with d_mu as in Round 5.
*Derivation on the page:* differentiate v(s) = q(s, mu(s)); one part for this action, one part gamma times the slope of v at the next state; unroll. Same pattern as row 12, with the sum over actions gone.
*Hand trace, k = 0.2, start 4:* s = 4, a = -0.8, slope in a **-8.396** (more cooling pays), d mu/dk = -4, product 33.59; next s = 2.8, weight 0.9, product 16.46; next 1.96, weight 0.81, product 8.06. The whole weighted sum is 60.08 from start 4, and 37.55 on average over both starts, equal to the slope of J.
*What it assumes, listed once:*
1. actions form a continuous set, and mu is differentiable in theta;
2. q_mu is differentiable in a. The paper's conditions ask for smooth reward *and* a smooth next-state **density**. A deterministic world such as ours has no density; there the same formula follows from the ordinary chain rule when next state and reward are smooth in a. Contacts, stops and rewards that jump break this;
3. d_mu belongs to the present policy;
4. the slope is that of the true q_mu. A learned critic can have small errors and a wrong slope, since only the slope reaches the actor. (The paper's "compatible" critic is the exception; one sentence.)
*When the slope is zero there is no news.* With a reward that is 0 almost everywhere the actor stands still, however good a distant action is. Matheron and others show a one-dimensional world in which DDPG locks itself in although rewarded steps are in the buffer.

**3.3 Against the random-policy gradient.** Both are right on average; their noise differs. State s = 4, k = 0.2, Gaussian policy with spread sigma, exact slope -8.396 (2,000,000 draws):

| sigma | score x q, spread of one draw | with q(mu) as baseline | critic's slope |
|---:|---:|---:|---:|
| 1 | 38 | 14.5 | 0 |
| 0.1 | 293 | 11.9 | 0 |
| 0.01 | 2,917 | 11.9 | 0 |

Fair reading: with a good baseline the score route does not explode here. What remains is noise of the choice, and it grows with the number of action numbers. For m equal rooms with the reward averaged (sigma 0.1, baseline q(mu), 200,000 draws), the spread of one draw divided by the true slope is 1.4 (m = 1), 2.2 (4), 3.3 (10), 7.3 (50): about the square root of m. The price of the last column: it needs a differentiable critic, and it inherits the critic's slope errors. As sigma goes to 0 the two gradients agree (theorem 2, with its conditions).

**3.4 Whose states?** DDPG averages over states drawn from the buffer, not d_mu, and the paper drops a term for that.
- Null case: if the policy can be right in every state, and q is exact, the weights do not matter: every k in world A is pushed to 0.628 under any weights.
- When the policy is too simple they do. Same greenhouse, starts +4 (chance 0.8) and -2 (0.2), one fixed setting for every temperature. Best setting **-0.137** (J -44.15; fading visits find it exactly). Visits without fading, 20 steps: -0.106 (J -44.46). States spread evenly over [-4, 4]: -0.024 (J -48.28; doing nothing gives -50.18).

**3.5 The DDPG loop.** act with noise, store `terminated`, draw a batch, target = R + gamma (1 - terminated) Q_{w^-}(S', mu_{theta^-}(S')), one critic step, one actor step up Q_w(S, mu_theta(S)) *with w held still*, Polyak copies with rate kappa.
No ratio: the next action is computed, not sampled (row 5). The critic learns about the noise-free policy although the data are noisy.
*Common faults, for the test file:* actor loss updates the critic; exploration noise leaks into the target; the cut stored as an end; the action enters the critic in another unit than the buffer's.
*Details table, paper / authors of TD3's "our DDPG" / Stable-Baselines3:* layers 400-300 / 256-256 (paper 400-300) / not stated on the page read; actor step 1e-4 / 3e-4 (paper 1e-3) / 1e-3; kappa 0.001 / 0.005 / 0.005; batch 64 / 256 (paper 100) / 256; weight decay on the critic 0.01 / none / not checked; action enters at layer 2 / layer 1; batch normalisation yes / no; noise OU / Gaussian / none unless given. DDPG's last layers start within 0.003 of 0, so that first actions and values are near 0.

**3.6 Exploration noise outside the policy.** Data made by a = -0.2 s with no noise: the three critic features s^2, s a, a^2 are multiples of one another (rank 1 of 3). Any slope in a fits the data equally well. With noise the third direction appears, and more noise shows it better: smallest singular value 0.0147 at spread 0.1, 0.326 at 0.5.
So noise is not a courtesy to exploration; without variety from noise, from the world or from older policies, the actor's own direction is undefined.
*Kind of noise.* DDPG used Ornstein-Uhlenbeck noise (0.15, 0.2), which keeps its direction for some steps. A free mass pushed for 20 steps by noise of equal spread reaches a speed spread of 4.5 (independent draws) against 13.2 (correlation 0.85 between neighbours). TD3's authors saw no gain from it and use independent Gaussian noise of 0.1 x the largest action. A later study (ICLR 2023, with MPO and SAC) finds pink noise, in between, better than both across its tasks. So: not settled in general, start with independent noise.
Also: 1,000 to 25,000 first steps with random actions, and evaluation without noise.

**3.7 The actor finds the critic's mistakes (world B).** Mean of (critic - truth), 2,000 fresh data sets:

| answers | noise | at a random setting | where the actor stops | second curve, own answers, same setting |
|---:|---:|---:|---:|---:|
| 10 | 1 | 0.06 | **0.68** | 0.06 |
| 30 | 1 | 0.04 | **0.46** | 0.00 |
| 100 | 1 | 0.01 | 0.26 | 0.00 |
| 1,000 | 1 | 0.00 | 0.07 | 0.00 |
| 30 | 0 | 0.02 | 0.01 | -0.01 |

Same curve, same fit: fair where nobody chose, too high where it was climbed. The cause is the choice, shown by three nulls: a random setting, a second curve, answers without noise. True comfort at the stop is 0.56 against a possible 1.
*In a journey* the promise goes into the next target. A target too high by e at every step ends too high by e/(1 - gamma) or, counted from the next value, gamma e/(1 - gamma): 0.1 becomes 0.9 at gamma 0.9 and 9.9 at 0.99.
*The TD3 paper's theorem*, with conditions: small enough actor step, and a critic that is on average not below the truth at the true-gradient policy. Not "always".

**3.8 TD3, one change at a time.**

(a) **Two critics, take the smaller** (fault: promise too high). Target uses min(Q_1, Q_2) at the target actor's action; the actor climbs Q_1 only.

| 30 noisy answers, small networks | errors move together (correlation) | actor's own curve | other curve | smaller of the two |
|---|---:|---:|---:|---:|
| each curve has its own answers | 0.00 | 0.374 | 0.021 | **-0.077** |
| both curves share the answers | 0.94 | 0.372 | 0.279 | **0.259** |

The second row is how TD3 trains: one buffer, one batch, two starting points. **Two critics remove only what they disagree about.** Two nearly identical fits to the same answers (bumps moved by 0.2) agree almost fully and remove nothing (0.436 before and after). This is the lesson's sharpest result and is not in the paper in this form (it says the critics "are not entirely independent").
*Too low.* At an action nobody chose, the smaller of two fair guesses with spread sigma and correlation c is low by sigma sqrt((1 - c)/pi): 0.56 sigma at c = 0, 0.25 at 0.8, 0.13 at 0.95. More critics, lower still: 0.85 (3), 1.16 (5), 1.54 (10). At a fixed policy, 0.56 per target becomes 5.1 at gamma 0.9.
*It can cost.* A sure action worth 0.8 beats an uncertain one worth 1.0 (spread 1, independent guesses): 0.8 against 0.44. Useful caution or a missed better action; the measurement cannot tell which. Literature on both sides: TD3 (an action rated too low is not chased by the policy), WD3 (theorem and measured underestimation), OAC (the actor settles on a false top and stops trying). Convergence proof: tables only, every pair visited for ever, falling steps.

(b) **Wait before moving the actor** (fault: following an unfinished critic). World A with a learned three-number critic, exact average updates, actor starts at k = 0: the first moves go the **wrong way**, because the critic starts at 0. Lowest k reached, actor step 0.05: every update -0.28; every 2nd -0.19; every 5th -0.07.
**The null that matters:** halving the actor's step instead gives -0.19 as well, a fifth gives -0.09. At actor step 0.2, updating every 1, 2 or 5 all blow up, while half and a fifth of the step settle. So in this world, waiting is mostly "a slower actor", and it does not repair a step that is too long. In the code, waiting also slows both target copies. Section 10 compares delay with half the actor's step; it does not separate the slower target copies, and says so.

(c) **Smooth the target** (fault: narrow false peaks). Noise of spread 0.2, cut at 0.5, added to the target actor's action, then cut to the legal range. It averages the critic over neighbours. A false spike of height 2 and width 0.05 counts as 0.49. World B, 30 noisy answers: 0.44 falls to 0.34 (spread 0.2) and 0.27 (0.4). Null and cost: without noise in the answers it makes a fair promise slightly too low (0.00 to -0.02 and -0.03), because it averages over a true top. Not exploration noise: other place, other purpose, never executed.

*The paper's own ablation* (last ten evaluations, 10 seeds, 1 million steps; AHE = their retuned DDPG):

| | HalfCheetah | Hopper | Walker2d | Ant |
|---|---:|---:|---:|---:|
| AHE | 8401 | 1062 | 2362 | 564 |
| + delay | 7589 | 1465 | 2460 | 896 |
| + smoothing | 9023 | 908 | 2961 | 872 |
| + smaller of two | 6470 | 1134 | 3979 | 3819 |
| TD3 | 9533 | 3305 | 4565 | 4185 |
| TD3 without smaller of two | 9793 | 1837 | 2579 | 850 |

Read aloud: alone, the parts mostly do little, and the smaller of two *lowers* HalfCheetah; together they do more. No spreads are given in that table, so no difference in it can be called settled. The authors' own words: adding one part alone is insignificant in most cases. Its table 1 reports the *highest* average return during training, which rl-brief.md forbids us to use for ourselves; the page says which table it quotes.

**3.9 Paper against released code** (github.com/sfujim/TD3, read 24 December): README says that the code is no longer exactly the paper's. 256-256 and step 3e-4 and batch 256 against 400-300, 1e-3, 100; 25,000 random first steps against 10,000 or 1,000; smoothing noise is multiplied by the largest action, which the paper's text does not say; both target copies move only on the delayed steps, as in its Algorithm 1; a cut is stored as "not ended". The actor's loss uses the critic just updated.

**3.10 Bounded actions.** a = a_max tanh(u). The slope that reaches the actor is multiplied by a_max (1 - tanh^2 u): 0.42 at u = 1, 0.071 at 2, 0.0099 at 3, 0.00018 at 5.
*Trap, by hand:* the critic once pushed u to 3, then changes its mind and prefers 0. Steps of 0.1 until |a| is at most half the limit: from u = 1, 2, 3, 4: **13, 84, 531, 3,764**. With *inverted gradients* (Hausknecht and Stone) the way back takes 5 to 8 steps from anywhere.
Hausknecht and Stone: with 2 agents per method, only inverting learned their football task. Bjorck and others: failing runs of a DDPG-style agent sat at the limits; a small penalty on u and normalising the features before the last layer cut the spread between runs.
*Fair other side:* an action at the limit can be right. Seyde and others: policies that use only the extremes match the best on several benchmarks. So a share of actions at the limit is a question, not a diagnosis. Test: is the critic's slope at the limit pointing outwards? If it points inwards and nothing moves, the actor is stuck.
*Scaling.* Keep the network, buffer and critic in [-1, 1] and scale only at the environment's door (Stable-Baselines3's way), or carry a_max everywhere (TD3's code). Mixing them makes noise of "0.2" mean 0.2 or 0.4 on a [-2, 2] motor: 10% or 20% of the largest torque. Different limits per joint need a vector.
Clipping in the actor instead of tanh gives slope 0 outside. Clipping after exploration noise belongs to the behaviour and is what must be stored.

**3.11 Pendulum: is the critic too high *because of the actor*?** Two measures at the same buffer states, true values by rollouts of 700 steps: error at mu(s), and error at a uniformly drawn action. Their **difference** is what the actor's choice adds. The first alone misleads: see the pilot below.

**Pilot (tuning seeds, 6 runs per arm, 8,000 steps, one step size 1e-3, 64-64 networks; never to be shown as evidence).** Pendulum, last single check. Errors in reward units, means over the runs. "Noisy" adds noise of spread 10 reward units to every reward the learner sees (a step costs at most about 16).

| Arm | plain: return | plain: error at mu(s) | at a random torque | noisy: return, six runs | noisy: error at mu(s) | at a random torque |
|---|---:|---:|---:|---|---:|---:|
| DDPG | -130 | 19 | 19 | -204, -1103, -179, -142, -941, -360 | 150 | 151 |
| + smaller of two | -129 | 0 | 1 | -695, -999, -232, -284, -224, -555 | 127 | 126 |
| + delay | -155 | 57 | 57 | -1080, -1008, -422, -173, -711, -762 | 296 | 295 |
| + smoothing | -128 | 11 | 11 | -166, -1240, -739, -133, -194, -775 | 176 | 174 |
| half actor step | -128 | 19 | 18 | -142, -744, -1212, -215, -145, -363 | 140 | 138 |
| TD3 | -139 | 50 | 49 | -676, -1087, -780, -805, -922, -582 | 358 | 356 |

On the same 20 starts the grid reference scores -122 and the hand rule -130.

What the pilot teaches, and it changed the plan:
1. **Pendulum is a null case for the actor's exploitation.** The critic is too high, but equally so at a torque nobody chose: added error 0 to 2. The height comes from starting at 0 when all true values are negative, and from slow target copies carrying news slowly (the arms with delayed copies are highest). A page that showed only the first column would have "demonstrated" overestimation by the actor, wrongly.
2. *Why:* one step of 0.05 s hardly matters. By the grid reference, q changes by 8.4 on average from the worst to the best torque in a state, while values differ between states by a spread of 47.
3. In plain Pendulum all arms learn; there is no fault to repair. In the noisy version TD3 is not ahead of DDPG in the pilot (it looks behind). Six tuning runs settle nothing.
4. Saturation is high (30 to 75% of actions in the plain runs) in runs that score near the reference; the reference itself sits at the limit 90% of the time. This is the example for 3.10's fair other side.

**World E, the greenhouse with four rooms (new, for section 10).** Four numbers for the state, four for the action, each room as in world A, reward averaged over rooms, actions in [-1, 1], starts even in [-2, 2], cut (not ended) after 20 steps, gamma 0.9. Here a step matters a lot and the best rule of the form -k s is known: k near 0.63, evaluation return **-1.61**; random actions -34.8. It is a strong reference, not a proven best, since actions are bounded.

Pilot: 6 tuning runs, 6,000 steps, step size 1e-3, 64-64 networks, reward readings blurred by noise of spread 2. Last check.

| Arm | return, mean (six runs) | error at mu(s) | error at stored actions | added error, six runs |
|---|---|---:|---:|---|
| DDPG | -5.9 (-4.4, -6.4, -6.4, -5.9, -6.5, -5.6) | 1.35 | 1.15 | 0.23, 0.29, 0.08, 0.26, 0.24, 0.07 |
| + smaller of two | -5.2 (-4.1, -4.4, -7.1, -5.0, -4.0, -6.3) | -0.41 | -0.72 | 0.26, 0.27, 0.12, 0.35, 0.42, 0.44 |
| + delay | -7.7 (-7.2, -8.0, -4.1, -5.5, -13.0, -8.1) | -0.69 | -0.92 | 0.08, 0.17, 0.29, 0.06, 0.53, 0.26 |
| half actor step | **-4.3** (-4.2, -5.4, -4.0, -5.3, -4.4, -2.4) | 0.63 | 0.38 | 0.32, 0.25, 0.19, 0.26, 0.13, 0.33 |
| + smoothing | -8.1 (-3.8, -8.9, -6.6, -10.9, -11.5, -6.6) | 1.56 | 1.18 | 0.26, 0.58, 0.27, 0.52, 0.47, 0.14 |
| TD3 | -6.8 (-4.1, -3.3, -6.5, -5.4, -15.0, -6.7) | -1.73 | -2.11 | 0.27, 0.27, 0.68, 0.17, 0.70, 0.15 |

What it teaches:
1. The added error is positive in all 36 runs. This world can show the fault; Pendulum cannot.
2. **The smaller of two lowers the level, not the added error.** The error at mu(s) goes from 1.35 to -0.41, but the actor still climbs Q_1, so the gap between chosen and other actions stays. The page must say which of the two TD3 repairs: what enters the target.
3. The error of DDPG at mu(s) is mostly level (1.15 of 1.35), so "critic too high" is again more than exploitation.
4. TD3 is not ahead in return here; a slower actor looks best. Six tuning runs, so a question for the fresh runs, not a finding.
5. An arm in which each critic had its own half of the data was also tried (error -0.39, added error 0.43 to 0.98, return -7.5). It changes two things, separate data and half as much data, so it names no cause. Dropped; the clean form is world B.

*Same pilot without the blur (null), six runs, last check:*

| Arm | return (six runs) | error at mu(s) | error at stored actions | added error, six runs |
|---|---|---:|---:|---|
| DDPG | -2.6 (-2.0, -1.9, -5.5, -2.3, -2.1, -2.2) | -0.10 | -0.15 | 0.01, 0.02, 0.23, 0.01, 0.05, -0.02 |
| + smaller of two | -2.6 (-2.3, -2.2, -4.3, -2.4, -2.2, -2.2) | -0.47 | -0.58 | 0.02, 0.04, 0.08, 0.08, 0.19, 0.19 |

Without blur DDPG's added error falls from 0.20 on average to 0.05, and most of what is left sits in the one run that learned badly (-5.5). So the fault follows the noise, as world B says, but noise is not its only source: fitting error is enough. The smaller of two gives nothing here and leaves a critic that is a little too low.

**Shared Pendulum.** Row 7 owns `public/learn-code/rl-contracts/pendulum.py`. Compared with the pilot version on 200,000 random states and torques (also beyond the limits): largest difference 0 in state and in reward; same bounds, starts and 200-step cut. Differences that do not matter: the pilot keeps angle and speed as two arrays, and has another hand rule. On row 7's own 1,000 episodes (seed 11): random -1242.8, no torque -1225.2, row 7's rule -151.8, the pilot's rule -151.4, grid reference -140.0. Stage 2 ships a tested copy of row 7's file and quotes these figures, not those of world D above.

## 4. Concept ladder

C = first-pass route, D = deeper and visible.

| # | Section | Needs | Adds | Question that leads on |
|---|---|---|---|---|
| Opening | | | a curve and its highest point | |
| 1 C | **When the actions are amounts** | Q-learning's target | network with the action going in; cost of a maximum; four ways round it; the actor; one top, not the best top | How does the actor know which way is up? |
| 2 C, end D | **The slope that teaches the actor** | chain rule, d_mu | greenhouse; one state by hand; the journey; exact check; conditions. D: comparison with the score, whose states | The true q is unknown. How do we learn it while acting? |
| 3 C | **DDPG: one update, then the loop** | 2, row 10 | four networks, order, masks, program | Its data come from the same policy. Is that enough to find a slope? |
| 4 C | **Noise added from outside** | 3 | rank argument, random first steps, evaluation without noise; kinds of noise | Now the critic has an opinion everywhere. Is it a fair one where the actor goes? |
| 5 C, D | **Actions with limits** | 3 | tanh, trap, scale, tests. D: inverted gradients, both sides of the evidence | Limits hold the action. What holds the promise? |
| 6 C | **The actor finds the critic's mistakes** | 3, max bias | opening answered; three nulls; growth through targets | Whose opinion could check the promise? |
| 7 C | **Two critics, and what they share** | 6 | the smaller of two; independent against shared answers; too low; when it costs | Mistakes also come from haste and from sharp peaks |
| 8 C | **Wait, and smooth** | 6 | delay against a slower actor; smoothing against spikes; the costs | Put together, does it help? |
| 9 D | **TD3 as published and as released** | 7, 8 | algorithm, code differences, ablation read with care | |
| 10 C | **Two worlds, measured** | all | rooms and our Pendulum; floors, arms, two error measures, a null world, what is not settled | |
| 11 C | **Choose, check, repair** | all | sign to cause to test table; library route; link to SAC | |
| 12 | Practice, further learning, references, readiness, recap | | | |

**Order note.** Section 5 stands before 6 because the actor of section 3 already ends in tanh, and the reader has just written it.

**Misconceptions met:** the actor finds the best action (1); policy gradients need random policies (2); exploration noise is part of the policy or enters the target (3, 4); any critic above the truth shows overestimation by choice (6, 10); two critics are independent (7); the smaller of two is always safer (7); delay gives the critic something a slower actor would not (8); smoothing is exploration (8); saturation is always a fault (5).

## 5. Drawings

No green. Critic blue, actor amber, truth white and thin; second critic violet and dashed; every mark labelled. Labels at least 12 px at 390 px with a 32 px font; wide drawings stack.

1. Two critics side by side: action *out* (one value per button) and action *in* (one value per question) (1).
2. **q as a curve over the amount**, with the listed levels, the top between two levels, and an actor's arrow (1). Then two humps and the post.
3. **Chain of the gradient** at s = 4: theta to a = -0.8 to q, with the two slopes on the arrows (2). Below it, three steps of the walk with their weights.
4. J over k with the tangent at k = 0.2 and the top at 0.628 (2).
5. **DDPG's four networks**: online pair, slow pair, buffer, the two losses, and which way each gradient flows; blocked paths marked (3). Reused with a second critic in 7 and 9.
6. State-action plane: data on a line (no noise), then a band; three different critics that agree on the line (4).
7. tanh with its slope beneath, u = 1, 2, 3 marked (5).
8. **The promise:** answers, fitted curve, truth, actor's stop, gap (6). Then 2,000 gaps as two histograms, random setting and stop.
9. Two curves from own answers, two from shared answers, the smaller of each pair shaded (7).
10. k over updates: every update, every 2nd, every 5th, slower actor (8).
11. A spike before and after averaging (8).
12. All runs of both worlds as thin lines with the interquartile mean, floors and references; under it the two error measures (10).

## 6. Labs (four; each computes in the page, no prediction step)

| Lab | Question | Model | Controls | Contrast and null |
|---|---|---|---|---|
| A, section 2 | Does the chain rule give the real slope? | greenhouse, exact | k (0 to 1); start temperature | arrows and sum change; at 0.628 all slopes are 0 for every start (null) |
| B, section 6 (main) | When is the promise too high? | world B, seeded fits | number of answers; noise; draw again; start of the actor | noise 1 and few answers: large gap; noise 0: none |
| C, section 7 | What can a second critic remove? | world B, two networks | own or shared answers; noise; one, smaller of two | own: gap gone, slightly low; shared: most stays; noise 0: nothing to remove |
| D, section 5 | How long does the way back take? | exact updates of u | starting u; tanh or inverted | from 1: few steps for both (near null); from 4: thousands against 8 |

The delay comparison stays a drawing. Lab JavaScript is compared with Python on every control value.

## 7. Programmes (folder `public/learn-code/ddpg-td3/`, runs alone)

| File | Does | Time |
|---|---|---|
| `greenhouse.py` | world A: exact q, J, theorem against finite differences, score comparison, whose states, rank, delay | seconds |
| `promise.py` | world B: tables 3.7 and 3.8 | about 2 min |
| `limits.py` | 3.10 | under 1 s |
| `pendulum.py` | tested copy of row 7's file | seconds |
| `rooms.py` | world E, same contract; best -k s rule; random floor | seconds |
| `grid_reference.py` | strong Pendulum reference | about 1 min, to be timed |
| `td3.py` | readable single-run agent; switches for each change; same names as the pseudocode | to be timed |
| `compare.py` | many runs side by side, saved per-run results | 27 min in all, below |
| `test_ddpg_td3.py` | tests | seconds |

**Tests, each tied to a fault:** one hand-traced Pendulum step; energy kept to a stated tolerance with zero torque and a small step; terminated target is R only, truncated keeps the value of the last observation (hand-made transitions, since Pendulum never ends); no gradient from the actor's loss into the critic; exploration noise absent from the target; smoothing noise cut twice; smaller of two equals the single target when the critics are equal; actor's gradient equals finite differences; batched run equals a single run; share of dead ReLU units reported.

**Library route.** Stable-Baselines3 `TD3("MlpPolicy", env, action_noise=...)`, argument map, "not run here". Its default action noise is None, although its page calls it required for a deterministic policy: worth one sentence. DDPG there is TD3 with the changes switched off (**verify in stage 2**).

**Final plan for section 10:** see "Final run plan" at the end of this file. It replaces every earlier plan.

## 8. Practice (new situations; answers for the disclosures only, checked by code)

1. **A dimmer.** One decision, comfort 3 a - a^2 - 1, actor mu = theta, critic Q_w = 2.5 a - a^2. Which slope moves the actor at theta = 1, where does it stop, what does it lose, what does the critic promise there? (At a = 1 the critic's slope is 0.5, and that one moves the actor; the true slope is 1. It stops at 1.25, true 1.1875 against 1.25 at 1.5, promise 1.5625.)
2. **Two joints with different limits** (0.5 and 40): write the scaling, the exploration noise and the smoothing noise; find the fault in code that uses one number for both.
3. **Read a log.** Critic error +300 at mu(s) and +298 at random actions; the second log shows +40 and -5. Which one is the actor's doing, and what would you change in each?
4. **Four critics.** Design a target from four critics that is less low than the smallest and less high than the mean; compute its bias for independent errors by simulation; say what shared data do to it.
5. **Repair the update.** Twenty lines with four faults: noise added to the target from the exploration process, truncation stored as an end, critic changed by the actor's loss, target actor never copied. For each a test that fails.
6. **Judge three claims:** "a drone with one motor needs TD3"; "delay of 2 helped, so the critic needed time"; "all actions sit at the limit, so the actor is broken".
7. **Build:** replace the actor by a search with 64 random candidates in the target and compare on the greenhouse; count network passes.

Leak check: 6's second claim is discussed in section 8, so the solution must need a new experiment design, not the page's result. Practice 1 must not appear in lab B. Section 11's table must not contain log 1 of practice 3 in words; it gives the measure, not the reading.

## 9. Terms and symbols for rl-terms.md

| Symbol or term | Meaning |
|---|---|
| mu_theta, theta^-; Q_1, Q_2, w^-; kappa | as fixed; theta^- is the slow copy of the actor |
| a_max; u | largest action per number; the actor's output before tanh |
| sigma_exp; sigma_smooth, c_smooth | spread of exploration noise; spread and cut of smoothing noise. Shares of a_max |
| `actor_every` | critic updates per actor update (papers: d) |
| k, P | world A only: the policy's number; its cost factor. P is never used beside a transition matrix; if the reviewer prefers, it becomes `cost_factor` |
| *promise*; *promise error* | the critic's value where the actor stops; that value minus the truth |
| *level*; *added error* | critic error at mu(s); that minus the critic error at an even random action |
| *own / shared answers* | two critics trained on separate / the same data |
| *saturated* | |tanh u| above 0.99 |

Worlds taken: greenhouse (one temperature, and four rooms), heater answers, post. For practice: dimmer, two joints.
Row 9 lists a "greenhouse valve" for one practice task (Round 6). Another problem in another lesson, but the reviewer may want one of the two renamed.
World B keeps the word *answers* for noisy samples of comfort.

## 10. Claim ledger (all read 24 December 2026)

| Claim | Source and what was read |
|---|---|
| Theorem, chain-rule form, limit of the stochastic gradient, off-policy version dropping a term, no ratio, compatible critic | Silver and others, ICML 2014, sections 2.4 to 4.3; supplement, conditions A.1, A.2, B1 and proof of theorem 1 |
| Why Q-learning does not carry over; loop; both slow copies needed for stable targets; settings; OU; discount ignored in state weights; "in simple tasks estimates returns accurately" with Pendulum named | Lillicrap and others, ICLR 2016 (arXiv 1509.02971), sections 2 to 4, supplement 7. The 3^7 example is from its introduction |
| Overestimation argument and conditions, clipped double Q, delay, smoothing, algorithm 1, settings, tables 1 and 2, convergence proof, terminal rule | Fujimoto, van Hoof, Meger, ICML 2018 (arXiv 1802.09477), sections 4 to 6, supplement A to D |
| Released code | github.com/sfujim/TD3, master: TD3.py, main.py, OurDDPG.py, DDPG.py, README, through a page reader; pin a commit before quoting lines |
| Underestimation theorem -sigma/sqrt(pi), measured in TD3 | He and Hou, WD3, arXiv 2006.12622v2, sections I and IV. Argues for its own method |
| Actor settles on a false top of a lower bound | Ciosek and others, OAC, arXiv 1910.12807v1, sections 1 to 4 (first part) |
| Zeroing, squashing, inverting; 2 agents each | Hausknecht and Stone, ICLR 2016 (arXiv 1511.04143), sections 5 and 6 |
| Failing runs sit at the limits; penalty 1e-6; normalising before the last layer; 40 seeds | Bjorck and others, arXiv 2110.11222 (v2, February 2022), through a page reader |
| Lock-in with a rare reward | Matheron and others, arXiv 1911.11679v1, sections 1 to 4.1 |
| Extremes only | Seyde and others, arXiv 2111.02552, abstract only |
| Options for the maximum; about 40 dimensions | Berkeley CS 185/285, lecture 8 slides, text, part 4 |
| Second overview of the options, CAQL, separate levels | Murphy, arXiv 2412.05265, section 2.5.4.1, through a page reader. Its section 3.2.6 on DDPG and TD3 could **not** be read |
| NAF; QT-Opt; REDQ | abstracts only (1603.00748, 1806.10293, 2101.05982) |
| Pink noise | Eberhard and others, ICLR 2023, abstract through search results only; read the paper before writing the sentence |
| Teaching treatment, defaults | Spinning Up, DDPG and TD3 pages, through a page reader |
| Library defaults, order of updates | Stable-Baselines3 TD3 page and `td3.py` (master), through a page reader |
| Pendulum constants and update order | Gymnasium `pendulum.py` (main), through a page reader |

Computed by us: everything in section 2 and 3 not marked published. **Sutton and Barto (2020 printing)**, text copy: section 10.1 says that suitable techniques for continuous actions with action values are "a topic of ongoing research"; section 13.7 treats Gaussian policies; the chapter 13 summary only names deterministic policy gradients. Good for one linking sentence in section 1. **Not read:** Hafner and Riedmiller 2011, Degris and others 2012; not cited as read.

**Left out, with reasons:** entropy and random actors (17); D4PG and distributional critics (one link to 11); prioritised or n-step additions (10); TD3+BC (23); TD7 and later agents (one line in further learning after reading a source).

## 11. Bridges

Ending links: SAC (Soft Actor-Critic) & Maximum-Entropy RL (what if the policy holds its own noise); Offline RL & Conservative Q-Learning (CQL) (a critic asked about actions that no data show); Representation Learning for RL (DrQ-v2 is DDPG with pictures); Multi-Agent RL (MADDPG); Sim-to-Real (all planned; exact titles when wiring). No wording about position in a module.
Links to gain: Q-Learning & SARSA (closing table), DQN & Rainbow (section 6), Policy Gradient (its "amount" section).

## 12. Open points for the design reviewer

1. **3.8a, shared answers.** The strongest claim is ours, in one small world. Is "two critics remove only what they disagree about" acceptable as a statement in general form? (It is an identity: min(x, y) = mean - half the absolute difference.) The *size* is stated for this world only.
2. **3.8b, delay looks like a slower actor.** The paper argues otherwise. Section 10 compares delay with half the actor's step; if that does not settle it, the page says so.
3. Greenhouse as a linear-quadratic problem: no control lesson is published to link. Is one naming sentence enough?
4. Four labs, twelve sections. First cut: the deeper parts of 2 and 5, then lab D. Never 6 and 7.
5. The letter P for the cost factor.
6. **Computing:** 27 minutes against 20 (section 7). Exception, or the stated cuts (about 21)?
7. **TD3 may not beat DDPG on our page.** The pilots point that way in both blurred worlds. The page would then teach the faults and repairs from world B, and report its own runs as they are beside the paper's table. I recommend this over searching for a world in which TD3 wins.

## Final run plan (24 December 2026, written before any tuning run of the final programs)

Programs: `rooms.py`, `pendulum.py` (row 7's file, identical), `td3.py`, `many_td3.py`, `compare.py` in `public/learn-code/ddpg-td3/`. `test_td3.py` repeats the first updates of the side-by-side version with the readable one, for DDPG and TD3: the weights agree.

**Difference from the pilots.** The programs were rewritten, and each run now draws every random number from its own seed. So the pilot runs at 1e-3 are not reused: all tuning runs are made again with the final programs.

**A floor the design had missed.** Doing nothing scores -7.12 in the four rooms (1,000 episodes), the best -k s rule -1.79, random actions -36.65. The blurred pilots ended between -4.3 and -8.1, so after 6,000 blurred steps some arms are no better than leaving the heating alone. The page shows this floor in every table and plot. The old measure *poor* (-10) is dropped for the count below.

**How the floor is used (fixed before any tuning result was seen).** On the 50 evaluation starts, doing nothing scores **-6.43** and the best -k s rule **-1.61**. Both are lines in every result drawing and rows in every table. A run *beats doing nothing* if its final is at least 1.0 above it (-5.43 or better, about a fifth of the way to the reference). The count of such runs out of 10 is given for every arm.
- An arm *controls the rooms* if at least 8 of its 10 runs beat doing nothing.
- If most of the blurred arms do not control the rooms, the page says: "In the blurred rooms, 6,000 steps mostly do not beat leaving the heating alone. These runs show what happens to the critic. They do not show which method controls better." Questions 1, 3 and 4 below are then reported as numbers without a verdict, even if an interval leaves out 0.
- If in the *tuning* runs no step size makes DDPG or TD3 control (at least 5 of 6 runs beating doing nothing), nothing is changed here. The reviewer gets that result with the pilots and decides about a longer budget or less blur.

**Worlds and lengths.** Four rooms, blur of spread 2 (one clean reward under the best rule has a spread of 0.37, under random actions 1.08): 6,000 steps, first 500 random. Four rooms without blur: the same. Pendulum: 8,000 steps, first 1,000 random, no blur.
**Fixed for all:** two hidden layers of 64, batch 64, one critic update per step, kappa 0.005, sigma_exp 0.1; gamma 0.9 (rooms), 0.99 (Pendulum, rewards divided by 10 for the critic).

**Tuning.** DDPG and TD3, blurred rooms, seeds 100 to 105, step size of actor and critic together in {3e-4, 1e-3, 3e-3}. Winner: highest interquartile mean of *final*. If an edge wins, one more value beyond it (1e-4 or 1e-2), once.

**Fresh runs, seeds 1000 to 1009, 10 per arm:**

| World | Arms |
|---|---|
| blurred rooms, DDPG's step | DDPG; smaller of two; actor and copies every 2nd update; actor every 2nd, copies every update; half the actor's step; smoothing ("one change at fixed settings") |
| blurred rooms, TD3's step | TD3 |
| rooms without blur | DDPG and TD3, each at its step from the blurred tuning (not tuned here) |
| Pendulum | DDPG only, step 1e-3 from the pilot (not tuned) |

**Measures.** *final* = mean of the last two checks (steps 5,000 and 6,000; Pendulum 7,000 and 8,000). Evaluation return: clean reward, no noise, 50 starts equal for all. *Level* = critic 1's error at mu(s), 200 states of the buffer, truth by rollout. *Added error* = level minus the error at an even random action in the same states. *Near the reference*: final at or above -3. Pendulum: *solved* at or above -200.

**Questions, fixed now.** Interquartile mean, 95% bootstrap interval of the difference over runs; an interval holding 0 is "not settled".
1. Return: TD3 against DDPG, each at its own step.
2. Level: smaller of two against DDPG. Added error: the same pair.
3. Return: actor every 2nd (copies every update) against half the actor's step. Is waiting more than being slower?
4. Return: actor and copies every 2nd against actor every 2nd. What do the slower copies do?
5. Added error above 0: number of runs, DDPG, in each of the three worlds.
Everything else is shown and not judged. Five questions at 95% each: a single interval that just misses 0 is weak evidence, and the page says so.

**If time runs short:** drop smoothing, then TD3 without blur. Never runs.

### Tuning result (24 December, seeds 100 to 105; no fresh seed used)

Interquartile mean of *final*, runs that beat doing nothing (-5.43 or better), runs with added error above 0:

| Step size | DDPG | TD3 |
|---|---|---|
| 3e-4 | -6.41; 2 of 6; 6 of 6 | -6.25; 1 of 6; 6 of 6 |
| 1e-3 | **-5.49**; 4 of 6; 6 of 6 | **-5.68**; 3 of 6; 6 of 6 |
| 3e-3 | -8.34; 1 of 6; 6 of 6 | -7.65; 1 of 6; 6 of 6 |

The middle value wins for both, so no extension. **No step size reaches 5 of 6 for either method**: the rule above applies, and the reviewer decides about the task. Time: six runs side by side take 56 to 103 s; the six tuning arms took 428 s together. Ten fresh arms of 10 runs are estimated at 15 to 20 minutes (not timed at 10 runs).

### Changed plan after the tuning (the reviewer's decision, 24 December; written before the runs it describes)

This replaces "Fresh runs" and extends "Questions" above. Source: design-review.md, "Decision on the blur". Three blur levels, 0, 1 and 2, are all shown.

1. **Tune blur 1** like blur 2: DDPG and TD3, {3e-4, 1e-3, 3e-3}, seeds 100 to 105, one extension at an edge. Program group `tune1`.
2. **Test, fixed now,** at each method's best step: (a) DDPG and TD3 both have at least 5 of 6 runs that beat doing nothing (-5.43 or better); (b) DDPG's added error is above 0 in at least 5 of 6 runs.
3. Both hold: the five one-change arms run at blur 1 with DDPG's step for blur 1. Either fails: they run at blur 2, and questions 3 and 4 get no verdict. No other blur is tried.
4. **Fresh runs,** 10 per arm, seeds 1000 to 1009, twelve arms: DDPG and TD3 at blur 0, 1 and 2, each at its own step (blur 0: 1e-3, not tuned, said on the page); the five one-change arms; Pendulum with DDPG at 1e-3 (from the pilot, not tuned). Program groups `blur0`, `blur1`, `blur2`, `pendulum`.
5. Question 1 (return, TD3 against DDPG) is judged at blur 1 only, by the review's table: at blur 2 and blur 0 numbers without a verdict. Question 2 at the blur of the one-change arms. Question 5 for the three blurs and Pendulum. **New question 6:** DDPG's added error, blur 2 minus blur 0, with its interval. Six questions.
6. At most 40 minutes. If short: drop smoothing. Never runs, never a blur level.

### Tuning at blur 1, and the test (written before any fresh run)

Interquartile mean of *final*; runs that beat doing nothing; runs with added error above 0:

| Step size | DDPG | TD3 |
|---|---|---|
| 3e-4 | -7.43; 1 of 6; 6 of 6 | -4.34; 5 of 6; 6 of 6 |
| 1e-3 | **-3.93**; 5 of 6; 6 of 6 | -4.02; 6 of 6; 6 of 6 |
| 3e-3 | -4.21; 6 of 6; 6 of 6 | **-3.89**; 6 of 6; 6 of 6 |
| 1e-2 (one extension) | not run, 3e-3 did not win | -5.23; 3 of 6; 6 of 6 |

(a) DDPG at 1e-3: 5 of 6 (the sixth ended at -5.75), TD3 at 3e-3: 6 of 6. (b) 6 of 6. **The test is passed**, narrowly for DDPG. So the five one-change arms run at blur 1 with step 1e-3; TD3 uses 3e-3 at blur 1 and 1e-3 at blur 2 and blur 0. Six runs per cell: neighbouring steps are not clearly apart.
Time for all 13 tuning arms: about 15 minutes of processor time.

### Fresh runs (24 December, seeds 1000 to 1009, twelve arms of 10, no run left out)

Printed in full: `public/learn-code/ddpg-td3/report.stdout.txt` and `questions.stdout.txt`. Time: fresh arms 1,213 s, tuning 877 s, together about 35 minutes of processor time.
1. Return at blur 1: DDPG controls (9 of 10), TD3 does not by the rule (7 of 10); difference -0.57 [-1.98, 0.92], not settled. Blur 2 (3 and 5 of 10) and blur 0: numbers only.
2. Blur 1, smaller of two against DDPG: level -0.83 [-1.49, 0.05], not settled; added error +0.09 [0.01, 0.21], larger, weak evidence.
3. Not settled: -0.14 [-1.26, 1.13]. 4. Not settled: -0.14 [-1.26, 0.88].
5. Added error above 0: 6, 10, 10 of 10 at blur 0, 1, 2; Pendulum 3 of 10.
6. +0.45 [0.35, 0.58].
Pendulum: 8 of 10 at or above -200; 41% of actions at the limit. Silent units 4 to 23% (highest at step 3e-3).

### Reopened: TD3's step size at blur 1 (25 December; written before the runs below)

**Known beforehand.** This plan is not blind. An audit had already run TD3 at 1e-4 and 3e-5 and DDPG at 1e-4 (seeds 100 to 105), and TD3 at 1e-4 on seeds 1000 to 1009, and its results were known when this was written. It found TD3's tuning curve flat within noise from 1e-4 to 3e-3. The first choice, 3e-3, was made from {3e-4, 1e-3, 3e-3} plus one extension upwards, so 1e-4 was never tried.
**Why it can matter.** The curve has two humps (1e-4 and 3e-3, with 3e-4 lower), so a winner inside a short list does not exclude a better value outside it.
**Rule, unchanged:** highest interquartile mean of *final* over seeds 100 to 105. List now {3e-5, 1e-4, 3e-4, 1e-3, 3e-3}, and 1e-2 for TD3 from the first extension. DDPG gets the same new values, 3e-5 included, which the audit did not run.
**Runs.** `tune1`: TD3 and DDPG at 1e-4 and 3e-5, 6 runs each. Then TD3 at the chosen step on seeds 1000 to 1009. The audit's arms are repeated here and compared number by number. At most 30 minutes. The five one-change arms are not run again: they stay at DDPG's step, 1e-3, and the page says so.
**What is shown.** If 1e-4 wins, TD3 at 1e-4 is the main row and the 3e-3 row stays beside it, labelled. If not, the table stays and a sentence names 1e-4. In both cases the page says that the second step came after the first results were known. The comparisons of TD3's level and added error with DDPG's were not among the six questions and are printed as unplanned.
**Blur 2 and blur 0:** by reading only, no run.

**Result.** The audit used the same programs (all byte-equal to ours), the same seeds 100 to 105, so the same starts, and the numbers follow our rule. The four arms that it had run were repeated: every number is equal.

| Step size | DDPG: final; beat doing nothing; level; added error | TD3 |
|---|---|---|
| 3e-5 | -5.77; 3 of 6; -8.54; 1.29 | -19.40; 1 of 6; -0.32; 0.59 |
| 1e-4 | -7.23; 1 of 6; 7.65; 1.20 | **-3.69**; 6 of 6; 0.39; 1.00 |
| 3e-4 | -7.43; 1 of 6; 2.95; 0.29 | -4.34; 5 of 6; 0.26; 0.27 |
| 1e-3 | **-3.93**; 5 of 6; 0.70; 0.22 | -4.02; 6 of 6; -2.99; 0.49 |
| 3e-3 | -4.21; 6 of 6; 0.97; 0.24 | -3.89; 6 of 6; -2.50; 0.61 |
| 1e-2 | not run | -5.23; 3 of 6; -0.31; 0.40 |

**The rule picks 1e-4 for TD3**, by 0.20 over 3e-3, which is within noise, and 1e-3 for DDPG as before. TD3 at 1e-4, seeds 1000 to 1009: return -3.80, 10 of 10, level -0.01, added error 1.19; differences to DDPG +0.11 [-0.89, 1.15], -0.05 [-1.26, 0.82], +0.97 [0.57, 1.54]. So question 1 stays "not settled" at either step. The low level of TD3 at 3e-3 does not carry over to 1e-4, and the large added error at 1e-4 appears in DDPG at 1e-4, too. Processor time: under 5 minutes.

**Blur 2, by reading.** 1e-3 won inside the list for both methods (DDPG -6.41, **-5.49**, -8.34; TD3 -6.25, **-5.68**, -7.65), so no extension was due. But 1e-4 was never tried, and at blur 1 TD3 has a second good place there, below a worse 3e-4. A better step for TD3 at blur 2 is therefore not excluded. The gap between 1e-3 and 3e-4 is within noise (six runs from -3.1 to -9.0). The page draws no conclusion from the returns at blur 2 and now names the short list. What it does conclude, DDPG's added error at blur 2 against blur 0, compares one method at one step, 1e-3.
**Blur 0** was never tuned, and the page says so.

## The reviewer's 12 points and where each is resolved

1. Origin of the four rooms: first lines of section 10, and `data-provenance.md`. Pendulum stays as a full result.
2. Step sizes: tuned for DDPG and TD3 over {3e-4, 1e-3, 3e-3}; see "Final run plan". One-change arms are called "one change at fixed settings".
3. Extra arm: `actor-every-2` (copies at every update). Section 9 says that "waiting" holds two changes.
4. Shared answers (0.37 to 0.26) against the rooms' level: section 10 explains that a small lowering of each target adds up to as much as gamma/(1 - gamma) = 9 times, and that the added error is another measure.
5. Wording in section 7: "Taking the smaller lowers the first critic's promise by exactly as much as it lies above the second, and by nothing where they agree. It cannot tell a mistake from a fair value: it removes disagreement, not error." The table's caption carries the setting; the 0.94 is "at a fixed setting".
6. Causes in point 3.11 are "fits" or "likely, not tested". Safe: noisy Pendulum showed no added error either, so noise alone is not enough. In the rooms, only removing the blur lowered it (pilot).
7. Pendulum: "by this budget", with the curve.
8. "36 of 36" is not used. The page gives the counts of the fresh runs: 6, 10 and 10 of 10 at blur 0, 1 and 2, and 3 of 10 in Pendulum.
9. Table 2 of the TD3 paper, section 9: smaller of two alone adds about 1,600 (Walker2d) and 3,250 (Ant), and lowers HalfCheetah by about 1,900, where TD3 is better off without it.
10. Practice 3: log 1 is now -12 at the actor's action and -40 at random actions, so the actor's choice adds 28 to a critic that is too low. Log 2 is +300 and +298. This replaces the version in section 8 of this file.
11. Practice 6 (b): "We went from two critics to four and the return rose, so overestimation was the problem."
12. `cost_factor` in the program and the model; symbols as in Round 8.

Optional points taken: section 6 says that e/(1 - gamma) assumes the same error in every target; the comparison with the score stands in the deeper branch of section 2.

**Read or checked in stage 2.** Stable-Baselines3 `ddpg.py` (master, 24 December): DDPG calls TD3 with `policy_delay=1`, `target_noise_clip=0.0`, `target_policy_noise=0.1` and one critic, so "TD3 with one critic, no waiting and a smoothing noise cut at 0" is right. sfujim/TD3: latest commit 34770ccdcb51df6f6c7d85c1ba7e40d71b940d16 (14 July 2023); `train` in TD3.py read at that state. The pink-noise paper could not be opened (the site asks for a browser check), so the page does not mention it.

**Practice answers checked by a program:** 4 (smallest -1.03, second -0.30, mean of two smallest -0.66, pairs -0.56; with correlation 0.9: -0.33 and -0.09), 5 (four tests: all fail on the faulty version, all pass on the repaired one), 7 (400 curves: climb error 0.42, comfort 0.58; search 0.51 and 0.81). 1 and 2 by hand.
