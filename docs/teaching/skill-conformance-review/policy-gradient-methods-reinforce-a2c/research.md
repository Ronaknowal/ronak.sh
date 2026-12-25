# Policy Gradient Methods (REINFORCE, A2C): design (stage 1)

Status: **DESIGN READY, 24 December 2026.** Nothing built. Topic id `policy-gradient-methods-reinforce-a2c`, row 12. Files `policy-gradients`, port 7512, build folder dist-pg, CSS prefix `pgm-`. The catalogue holds a title only and there is no topic note, so scope comes from row 12 of rl-brief.md and the research here. Author record, not an independent review.
Pilot code: `<scratchpad>/pg-src/` (`exact.py`, `more.py`, `prac.py` exact; `corr.py`, `three.py` simulated; `cp.py` networks). Python 3.12.8, NumPy 2.4.4, torch 2.6, processor, one thread.

## 1. Learner, question, scope

**Reader.** Knows states, returns, v_pi and q_pi (row 1), learning values from samples and bootstrapping (row 3), and gradient steps on a network. New to learning a policy without reading it off a value table.

**Opening (plain visible paragraph, before section 1).** A cleaning robot must find its dock. The dock is in the middle room; a corridor leads away from it on each side, and through the camera the two corridors look the same. Whatever the robot decides to do "in the corridor", it does in both. If it always goes east, it is home in two moves from the west side and never from the east side. What should it do?

**Main idea.** Let the policy itself hold the adjustable numbers. Try actions, and make each tried action more likely in proportion to what followed it. On average this climbs the expected return, and nobody needs to know how the world works.

**Outcomes.** The reader can
1. give two reasons to learn a policy directly, and say when a value method would do as well;
2. derive the score-function gradient for one decision, and check it against an exact gradient;
3. write the score of a softmax and of a Gaussian policy by hand;
4. state and derive the policy gradient theorem with its conditions, and say what common code leaves out;
5. trace REINFORCE with reward to go through one episode, and implement it;
6. replace the return by a learned critic, say what is gained and which error comes in;
7. implement A2C over several environments with correct ends and cuts, and read its diagnostics;
8. say what an entropy bonus changes, with a case where it helps and one where it costs.

**Title** kept. **Prerequisites** (exact titles; the catalogue records none): MDPs, Bellman Equations & Dynamic Programming (planned); Monte Carlo & Temporal Difference (TD) Methods (planned); Random Variables, Expectation & Covariance (published); Gradient Descent Variants (SGD, Adam, AdaGrad, RMSProp, LAMB, LARS) (published). Recalled and linked: Entropy, Cross-Entropy & KL Divergence (published).
**First-pass route:** sections 1 to 3, 5, 7 to 9 and 11. Marked deeper: the end of section 4 (densities), the end of section 6 (no hill), section 10.

### Overlap decisions

| Neighbour | Read | Decision |
|---|---|---|
| RLHF (published), "5. Turn sampled reward into a gradient" and 6 to 8 | section 5 in full, 24 December | It states the identity in one line for two responses with a frozen reward, then uses it on text. Here: the derivation, three actions, a repeated decision, the theorem. Link it as "the same estimator on whole answers". None of its numbers ([.25, .75], rewards 2 and 0) are reused |
| VAE (published), score-function against pathwise gradient | matching passages | It owns the comparison with the reparameterised gradient. One sentence and a link in section 4: a pathwise gradient needs the slope of the reward, which a world does not give |
| GRPO, RLOO & KTO; RL for Reasoning (published) | matching lines only | Links in section 11 |
| Baselines, Advantage Estimation & GAE (planned, 13) | **design read in full, 24 December** | It owns the unbiasedness proof, best baseline, estimators, rollout boundaries in detail, normalising. Here one sentence: subtracting base(s), any number fixed before the action, leaves the average unchanged. Its rope trail is not used |
| MDPs (planned, 1); Monte Carlo & TD (planned, 3) | designs read (row 1 first two thirds, row 3 in full) | Values, returns, n-step targets recalled with links |
| On-Policy, Off-Policy (planned, 5) | matching lines | One sentence: data must come from the present policy; repair by ratios is row 5, reuse is rows 14 and 15 |
| Partial Observability (planned, 9) | no design found | Our corridors use look-alike places. We ask only for the best rule *without memory* and say that one remembered glance at an end wall would solve it. Beliefs and recurrent policies stay in row 9 |
| RL Environment Contracts, Termination & Evaluation (planned, 7) | decisions in rl-terms.md, CartPole passages of its design | Its two rules (value after the last step; reporting) are copied exactly. It owns the CartPole file and the lesson on wrong endings; we show the masks once and link |
| TRPO (planned, 14) | passages on visits and CartPole read | It takes d_pi(s) from 3.4 unchanged: gamma^t weights, not normalised, total 1/(1 - gamma) in a task that never ends. The two definitions agree. The bound and what a large step does are its own |
| Distributed RL (planned, 19) | no design | Asynchronous workers in one sentence |
| SAC (planned, 17); DDPG (planned, 16) | no design | Entropy inside the return; squashed actions; actions without randomness |

## 2. The worked worlds

### A. Look-alike corridors (new, invented; the page says so). Sections 1, 5 to 8

West end, west corridor, middle room, east corridor, east end. Each move costs 1. In either corridor the robot goes east with chance p. From an end the only move is back to the corridor; from the middle room the only move is onto the dock, which ends the episode. It starts in the west corridor with chance 0.8, in the east one with 0.2. One adjustable number: p = 1/(1 + e^-theta). gamma = 1 unless stated.
Close in spirit to the aliased grid world in David Silver's course and the short corridor of Sutton and Barto, chapter 13; the page credits both and uses neither world.

- v(west corridor) = -2/p, v(east corridor) = -2/(1 - p), so J = -2(0.8/p + 0.2/(1 - p)).
- Best p = sqrt(0.8)/(sqrt(0.8) + sqrt(0.2)) = **2/3**, J = **-3.6**. A fair coin: -4. Always east: a start on the east side never gets home, so J has no finite value.
- At p = 1/2: both values -4; q(right way) = -2, q(wrong way) = -6. Average visits 1.6 and 0.4.
- Epsilon-greedy around "east": -9.68 at epsilon 0.1, -5.78 at 0.2, -4.55 at 0.3. Fair statement: it reaches -3.6 too if someone sets epsilon to 2/3. The point is that epsilon is not learned from reward and is one number for every place.
- **A true MDP needs no random policy.** Finite sets, bounded rewards, gamma below 1 and full sight of the state: some deterministic policy is best (row 1). Randomness is needed here because the policy cannot tell two states apart.

### B. One decision, three sweeping patterns. Sections 2, 3, 10

The docked robot picks one pattern; rewards 1, 2, 6. Chances 0.6, 0.3, 0.1. J = 1.8. Softmax logits.
Exact gradient pi_k(r_k - J): **(-0.48, 0.06, 0.42)**.

| drawn | chance | reward | score | reward x score |
|---|---:|---:|---|---|
| pattern 1 | 0.6 | 1 | (0.4, -0.3, -0.1) | (0.4, -0.3, -0.1) |
| pattern 2 | 0.3 | 2 | (-0.6, 0.7, -0.1) | (-1.2, 1.4, -0.2) |
| pattern 3 | 0.1 | 6 | (-0.6, -0.3, 0.9) | (-3.6, -1.8, 5.4) |
| average | | | (0, 0, 0) | **(-0.48, 0.06, 0.42)** |

Read aloud: every reward is positive, so every draw pushes its own logit up, yet pattern 1 falls on average, because the pushes from the others are larger. The spread of one draw (1.26, 0.98, 1.66) is larger than the gradient itself.

### C. One amount of soap. Section 4

Reward 4 - (a - 3)^2, unknown to the learner. Gaussian policy, mean 1, standard deviation 0.5. J = 4 - (mu - 3)^2 - sigma^2 = -0.25. Exact slopes: 4 for mu, -0.5 for log sigma. One draw a = 1.6 earns 2.04 and gives 4.896 and 0.898. Check by 4,000,000 draws: 3.999 and -0.502. With nothing else added, sigma shrinks towards 0 on its own; with an entropy bonus c_ent it stops at sigma^2 = c_ent/2.

### D. Our CartPole, from Gymnasium's documented equations. Section 9

A copy of row 7's `public/learn-code/rl-contracts/cartpole.py`, tested equal. The 500-step limit is an outside limit: truncated, no clock in the observation. Second form: force = 10 x clip(a, -1, 1), our own change, for the Gaussian policy.

No real data: an estimator can be checked only where the exact gradient is known. The page says so.

## 3. The points to settle

**3.1 Why a policy directly.** (a) The best rule may be random when the policy cannot tell states apart, or against an opponent (one sentence, link row 28). (b) With continuous actions, picking the largest q is itself a search at every step; a Gaussian policy just draws. (c) A small change of theta changes the policy a little, while a small change of a value can flip the greedy action (Sutton and others, 2000, introduction). Costs, stated beside them: data is used once, the gradient is noisy, and only a local climb is promised.

**3.2 The score-function gradient (one decision).**
J = sum_a pi(a) r(a). Its slope is sum_a r(a) grad pi(a). We cannot sum over all actions; we can only draw them. Multiply and divide by pi(a): sum_a pi(a) [r(a) grad pi(a)/pi(a)] = E[r(A) grad log pi(A)].
Picture for the division: a common action is drawn often, so each draw must count for less.
*Conditions:* pi differentiable and positive where grad pi is not 0; the set of actions and r do not depend on theta; sum and slope may be swapped (automatic for finitely many actions; for densities a standard domination condition). r need not be differentiable or known.
"Score" is fixed as the word for grad log pi_theta(a given s). Row 13 follows it.

**3.3 Two policies.** Softmax: slope of log pi(a) for logit k is 1[a = k] - pi(k), multiplied by the slope of the logits. Gaussian: (a - mu)/sigma^2 for mu, and ((a - mu)/sigma)^2 - 1 for log sigma. Several independent action numbers: add the log probabilities. If the world clips the action, keep the log probability of the *unclipped* draw; clipping belongs to the world. Squashing is row 17's.

**3.4 Policy gradient theorem.** Write d_pi(s) = sum over t of gamma^t P(S_t = s), expected visits with fading weight, not normalised.
grad J = sum_s d_pi(s) sum_a grad pi(a given s) q_pi(s, a) = E[ sum_t gamma^t G_t grad log pi(A_t given S_t) ].
Derivation on the page: (1) differentiate v(s) = sum_a pi q; the product rule gives a part for this decision and a part for later ones; (2) later parts are gamma times the average of grad v at the next state, because p and r do not contain theta; (3) unroll; the weights collected for state s are d_pi(s); (4) turn the sum over actions into a draw as in 3.2 and replace q by G_t, whose average given S_t and A_t is q.
*What is surprising:* a change of theta also changes which states are visited, yet no slope of d appears. Its effect has not been ignored; it is already inside q.
*Conditions:* finite sets (or matching regularity), bounded rewards, fixed start chances, p and r free of theta, pi differentiable, and gamma below 1 or episodes that end for sure with a finite average length. The policy may see only an observation, as here, as long as q belongs to the true state.
*Check in world A, p = 1/2:* p(1 - p)(1.6 x 4 - 0.4 x 4) = 1.2; differentiating J directly gives 1.2; finite differences agree.

**3.5 What most code drops, stated openly.** The theorem has gamma^t in front of each step. Common implementations keep gamma inside the return and leave gamma^t out.
Nota and Thomas (arXiv version 3, revised 16 October 2026) say for the episode-summed, on-policy update: it *need not* be the gradient of *any* function; for some MDPs it still is, for example with one-step episodes; and exact updates can lead to the worst policy. Eight of eight algorithms in the stable-baselines library omit it. They also say that such methods have worked well in practice and that the reason is open. Version 3 corrects earlier mathematical statements, so cite version 3.

| World A, gamma 0.9 | settles at p | J, gamma 0.9 | J, gamma 1 |
|---|---:|---:|---:|
| with gamma^t (the theorem) | 0.745 | **-2.874** | -3.716 |
| without it | 0.697 | -2.887 | **-3.616** |
| best for the plain total | 0.667 | -2.908 | **-3.600** |

So in this world leaving it out lands nearer the best undiscounted rule. That is one world, not a law.
*Deeper:* the two-corridor example of Nota and Thomas (their figure 1, credited): walk theta around a closed square and add up the update along the way. A true gradient gives 0, because you end at the height you started. Without gamma^t the sum is 0.107 at gamma 0.5, 0.021 at 0.9, and 0 at 1. There is no hill whose slope this is.
Three honest ways out, one line each: put gamma^t back (late steps then hardly count); say that the undiscounted return is the goal and gamma is a tool that lowers noise at the price of bias; report the undiscounted return, as our runs do.

**3.6 Reward to go.** An action cannot change rewards already received. Their product with the score averages 0: given the past, the average score is 0. (Same line as the baseline proof; row 13 has it in general.)
*Traced episode, p = 1/2, start west:* west (wrong), back, east, dock; rewards -1 four times; returns -4, -3, -2, -1. Scores of the two real choices: -0.5 and +0.5. Whole return: (-4)(-0.5) + (-4)(0.5) = 0. Reward to go: (-4)(-0.5) + (-2)(0.5) = **+1**.

**3.7 From returns to a critic.** Spread of the estimate from one episode, world A, p = 1/2, average 1.2 in every row (1 to 2 million simulated episodes; the page will use exact sums):

| weight on the score | spread |
|---|---:|
| whole return | 8.25 |
| reward to go | 6.19 |
| reward to go minus v(true state) | 3.81 |
| R + gamma v(next) - v(true state) | 2.13 |

The critic learns v by row 3's methods; the last row needs no waiting for the end of the episode. It is exact on average only if v is.
*A critic that shares the policy's blindness.* If the critic sees only the camera picture, it gives both corridors one value. The one-step update then settles where the two corridors are visited equally often, p = **0.8**, J = -4.0, no better than a coin. (Checked: with one shared value the value itself cancels. This assumes that the value of an end is the shared value minus 1.) Subtracting the same blind critic from full returns still settles at 2/3. Repairs: longer look-ahead, or let the critic see the true state during training. Row 13 measures this trade in full; here it is one paragraph with a link.

**3.8 A2C.** N environments, n steps each. Targets follow the module's rule (rl-terms.md, round 3). With k rewards from step t up to the first flag or the end of the piece:
target = R_{t+1} + ... + gamma^(k-1) R_{t+k} + gamma^k (1 - terminated) V(last observation), with `terminated` of the k-th step.
`terminated` alone decides whether the value is kept. `terminated or truncated` decides where the sum is cut and when to reset. The last observation is the old episode's, never the first of the next one; if both flags are true, terminated decides; when the piece just runs out, the value is kept.
So early steps of a piece look further ahead than late ones (k runs from n down to 1), as in A3C.
Loss: -mean(log pi x (G - V, held constant)) + c_v x mean((G - V)^2) - c_ent x mean entropy. Both parts use the critic from *before* the update, so they agree with row 13's "advantages first, then the critic".
"Advantage" = G - V. "Synchronous" = wait for all N, then one update on the average. History: A3C (2016) used unsynchronised workers; OpenAI's note reports no evidence that the noise of asynchrony helped.
*Several environments* fill a batch with less related states without a replay store, which an on-policy method cannot use directly.
*The loss is not a score.* Its data comes from the present policy, it can fall while the policy gets worse, and it is near 0 for a good critic. Watch evaluation return, entropy, and critic error.
Compared with code: Stable-Baselines3 `a2c.py` (master): RMSprop, step 7e-4, n = 5, gamma 0.99, c_v 0.5, gradient norm 0.5, c_ent **0**, advantages not normalised. OpenAI Baselines: the same except c_ent **0.01** and a falling step. A3C paper: c_ent 0.01 on Atari, n = 5, 16 workers. Ours uses Adam for all arms and separate networks; the page says so.

**3.9 Entropy bonus.** Adds c_ent x slope of H(pi) at the visited states. It is not added to the reward and the critic does not see it; putting it into the return is row 17.
World B, 2,000 single-draw updates, 1,000 seeds, share of runs that ended on a wrong pattern:

| step size | c_ent 0 | 0.1 | 0.3 | 1 |
|---|---:|---:|---:|---:|
| 0.1 | 0% | 0% | 0% | 0% |
| 0.3 | 3.8% | 1.8% | 0% | 0% |
| 1 | **21.7%** | 15.4% | 0.4% | 0.9% |

Average reward at step 0.1: 5.997, 5.996, 5.994, **5.907** (best 6). So the bonus helps when steps are large enough to lock the policy in, and otherwise only costs. Exact end point for one decision: pi proportional to e^(r/c_ent), 5.896 at c_ent 1 and 5.218 at 2.
*Why lock-in happens:* the softmax slope carries the factor pi(k), so an action that has become rare is hardly drawn and hardly moves. Baselines are another repair (row 13).
Literature, both directions: A3C reports better exploration on Atari; Ahmed and others see a smoother objective in some environments; Andrychowicz and others found that no regulariser helped clearly except on HalfCheetah, and conjecture that a careful starting policy already explores enough to make the entropy bonus redundant there. Jordan and others (RLC 2024) name the lock-in "overcommitment" above the best step size.
Two kinds of randomness are kept apart: the corridors *need* p = 2/3; the bonus *adds* randomness whether needed or not.

**3.10 What is guaranteed.** With unbiased gradients and falling steps, the climb approaches a point of zero slope, not always the best one. Agarwal and others: with exact gradients, a softmax table, gamma below 1, a start distribution that gives every state a positive chance, and a step of at most (1 - gamma)^3/8, the values do reach the best ones in the limit; slope 0 also lies near every almost-deterministic policy, so it can be very slow. One deeper paragraph.

## 4. Concept ladder

C = first-pass route, D = deeper and visible.

| # | Section | Needs | Adds | Question that leads on |
|---|---|---|---|---|
| 1 C | Two corridors that look the same | expected return | world A, J(p) as a hill, best p 2/3; a policy with an adjustable number; continuous actions as the second reason | How do we climb without a map of the hill? |
| 2 C | Try, score, push | expectation, log | world B, the table, the derivation, exact check | What is a push for a real policy? |
| 3 C | Softmax and many draws | 2 | softmax score from logits, noise of one draw, averaging, lab A | And when the action is an amount? |
| 4 C, end D | An action that is an amount | 2 | Gaussian score, world C, clipping rule; D: conditions for densities | One decision is not a journey. What if actions lead to further choices? |
| 5 C | Many decisions: REINFORCE | 1 to 3, G_t | traced episode, reward to go, program | Is the sum really the slope of J? |
| 6 C, end D | The policy gradient theorem | 5, q_pi | statement, derivation, check 1.2; the missing gamma^t; D: no hill | It is right on average, but one episode is very noisy |
| 7 C | A critic instead of waiting | 6, TD error | table of spreads, actor and critic, what a wrong critic does | How is this run on a real problem? |
| 8 C | A2C: several environments, short pieces | 7 | N x n rollout, three kinds of end, loss, stop the gradient, program | Does it learn? |
| 9 C | Our CartPole, measured | 8 | runs, diagnostics, Gaussian version | Why did some runs stop trying? |
| 10 D | An entropy bonus | 3, 8 | table above, lab C, both sides of the evidence | |
| 11 C | Choosing, and what goes wrong | all | value method, REINFORCE, A2C; symptom and check table; library map | rows 13, 14, 15; RLHF |
| 12 | Practice, further learning, references, readiness, recap | | | |

**Misconceptions met:** the best policy is always deterministic (1); a positive reward makes its action more likely on average (2); the reward must be differentiable (2, 4); the theorem ignores the change of visits (6); published code follows the gradient of the discounted return (6); a critic only removes noise (7); a falling loss means progress (8); an entropy bonus always helps (10).

## 5. Drawings and labs

No green. East amber, west blue, always labelled; real rewards solid, guesses hatched, as in rows 3 and 13. Labels at least 12 px at 390 px with a 32 px font; wide drawings stack.

1. Map of the corridors with the camera picture of each place; the two corridor pictures are the same (1).
2. J as a curve over p, with -4, -3.6 and the two walls where it falls away (1).
3. Network anatomy: observation, layers, logits, softmax, a draw; beside it mean and spread, a draw (3, 4). Reused with a critic in 8.
4. World B: three pushes as arrows on three logit lines, widths showing how often they are drawn, and the balance (2).
5. Bell curve with the draw 1.6 and the two slopes, before and after one step (4).
6. The traced episode as a time line; brackets for whole return and reward to go (5).
7. Unrolling the derivation: a tree in which each level gives one term gamma^t (6).
8. Closed square in the theta plane with the update arrows: with gamma^t the trip sums to 0, without it does not (6, deeper).
9. **Actor and critic loop**, the canonical picture: policy, world, critic, TD error going to both (7).
10. Rollout grid, N rows by n columns, with a terminated step, a truncated step and the edge of the piece marked, and the value used at each (8).
11. Every run as a thin line with the interquartile mean (9).

| Lab | Question | Controls | Shows | Contrast and null case |
|---|---|---|---|---|
| A, section 3 | How many draws make a usable direction? | three rewards; draws per estimate 1 to 1,000; draw again | exact arrow, average arrow, spread of 200 estimates | equal rewards: exact gradient 0, single draws not 0 |
| B, section 6 (main) | Where does the climb end, and what moves it? | share of starts in the west 0.5 to 0.85; gamma 0.5 to 1; keep or drop gamma^t | J(p), both end points, values and visits of each corridor, one exact climb | gamma 1: both end points agree; share 0.5: both at 1/2 (checked at gamma 0.5, 0.8, 0.9 and 1) |
| C, section 10 | When does a bonus rescue a run? | step size; c_ent; new seeds | 200 runs in the triangle of three chances, share on each corner | small step: no rescue needed, only the cost |

All are exact or run in the page, compared with Python on every control value. No predictions asked. For small gamma the best p in lab B is the edge p = 1; the lab must say "at the edge" and never show an invented inner point.

## 6. Programmes and runs

Folder `public/learn-code/policy-gradients/`, one thread fixed before import, README.md, data-provenance.md, saved outputs, per-run results.

| File | Does | Time |
|---|---|---|
| `corridors.py` | world A with reset/step (terminated, truncated at 200 moves); exact J, v, q, visits; self-tests | under 1 s |
| `one_decision.py` | worlds B and C: table, exact against sampled, softmax and Gaussian scores by hand, by finite differences and by torch | seconds |
| `reinforce.py` | from scratch in NumPy: whole return, reward to go, with and without gamma^t; exact gradient check; 200 runs per arm | about 1 min |
| `cartpole.py` | copy of row 7's file (must exist first); a test compares it with the original. The continuous force is a small wrapper in `a2c.py` | seconds |
| `a2c.py` | networks, rollout, returns with the three ends, one update, evaluation | seconds per 1,000 updates |
| `test_policy_gradients.py` | estimator averages against exact values; n-step targets for a piece with a terminated step, a truncated step, both flags at once, and a piece that runs out; each wrong version must fail (value dropped at a cut, sum running across a cut, value of the restarted episode); no gradient from the policy part into the critic; empty and one-step episodes | seconds |
| `compare.py` | final CartPole runs, one seed per call | see below |
| `entropy_runs.py` | table 3.9 | under 1 min |

**Library route.** `torch.distributions.Categorical` and `Normal` (`log_prob`, `entropy`, `sample`), run here. Stable-Baselines3 `A2C("MlpPolicy", env, n_steps=5)`: argument map, labelled "not run here". It adds gamma V(last observation) to the reward at a time limit, equal to our rule; the test checks this form too.

**Tabular runs, fixed now.** World A, start p = 1/2, 3,000 episodes, step sizes 0.003, 0.01, 0.03, chosen for each arm on seeds 1000 to 1099; scored on 200 fresh seeds from 2000: exact J of the final p, median, spread, share of failed runs (J below -10, or no finite J), and the interval of the difference. The environment cuts at 200 moves; this learner has no value to add there, so the loss is disclosed. Pilot (400 runs, reported as pilot): at 0.01 the median J was -3.65 with reward to go and -3.69 with the whole return; at 0.03, 22% and 99.8% of runs ended below -10. Collapse is shown as it happened, not clipped.

**CartPole pilot** (`cp.py`; seeds 0 and 1 only, 100,000 environment steps, 10 checks of 20 evaluation episodes, exploration off, limit 500; gamma 0.99, Adam, separate 64-64 tanh networks, gradient norm 0.5, no entropy bonus). Design evidence, not for the page.
Final evaluation return, two runs:

| Arm | batch | step 0.001 | 0.003 | 0.01 |
|---|---|---|---|---|
| REINFORCE, reward to go | 2 episodes | 500, 371 | 500, 121 | **9, 17** |
| | 8 episodes | 440, 465 | 500, 500 | 425, 500 |
| the same minus learned V | 2 episodes | 494, 500 | 467, 500 | 38, 500 |
| | 8 episodes | 482, 489 | 495, 498 | 500, 500 |
| A2C, 8 environments | n = 5 | 500, 500 | 500, 500 | 500, 500 |
| | n = 20 | 203, 500 | 102, 184 | 500, 428 |

What it supports: all arms can learn here; plain REINFORCE can lock into a useless policy at a large step; results swing widely between checks. What it does **not** support: any ranking, or that A2C is better. Two runs per cell, and the best cells sit at the ceiling of 500. A pair of runs took 35 to 177 s on a shared machine, about 25 minutes in all.
**Two causes to keep apart.** (a) Every reward is +1, so without a baseline every action is pushed up: part of any gap comes from the reward's zero point, not from the method. (b) At the 500-step limit plain REINFORCE has no value to add, so its return stops there, which breaks the module's rule by necessity; the page says so. The arm "minus learned V" adds V there.

**Final CartPole runs, a plan for stage 2.** Question: what changes when the return is replaced first by return minus V, then by the n-step target? Four arms: the three above, plus REINFORCE minus a running average of returns, which separates cause (a) from the learned critic.
- 60,000 steps instead of 100,000, because the ceiling hides differences later. Score fixed beforehand: average evaluation return over 10 evenly spaced checks; the final check beside it. Never the best check.
- Tuning: the six cells of the table for every arm, 3 runs each, seeds 100 to 102, best mean score. The pilot has been seen; the page discloses it.
- 12 fresh runs per arm, seeds 1000 to 1011. Interquartile mean with a 95% bootstrap interval over runs, interval of each difference, every run drawn, and the number of failed runs (final evaluation return below 200).
- Floors and ceiling: random policy, one hand rule (push towards the side the pole falls), 500.
- One extra group, no comparison: the Gaussian form of A2C, 10 runs. **Not piloted yet.**
- 130 runs. At the pilot's average pace (41 s per 100,000 steps) that is about 55 minutes of processor time, less by the clock with four at once through small.sh, but over the brief's 20. Savings, in order: 10 runs per arm; drop the Gaussian group; two tuning seeds.
- If intervals include 0 the page says "not settled" and keeps the exact table 3.7 as its evidence for less noise.

## 7. Practice (new situations; answers checked by brute force)

1. One decision with chances 0.2, 0.2, 0.6 and rewards 5, 0, 3: gradient; which logits rise; why the commonest action, with a good reward, barely moves.
2. A three-step episode with two different observations and gamma 0.5: updates for both numbers, with and without gamma^t.
3. A key is in one of two identical drawers, 9 times in 10 the left one, and the searcher does not remember which was opened. Best chance for "left", and the cost against a searcher who remembers. (Needs the reader to build J; the body gives only the corridor result, never a general square-root rule in words.)
4. Diagnose an actor-critic update with three faults: the critic receives the policy's gradient, a cut is treated as an end, the sign is wrong. For each, one test that would have found it.
5. A controller clips its Gaussian draw to [-1, 1] and stores the clipped action for the update. Show with one number why the score is wrong, and repair it.
6. Implement a policy with one choice and one amount at the same time; check its score by finite differences.
7. Judge three claims: a policy network beats a value method on every problem with random transitions; doubling every reward leaves the update unchanged; a critic trained on perfect data makes one-step updates unbiased even if it cannot tell two states apart.

Answers for the author only: 1: 2.8; (0.44, -0.56, 0.12). 2 (observations X, Y, X; actions 1, 0, 1; chances of action 1 are 0.6 and 0.25; rewards 2, 0, 4): returns 3, 2, 4; with gamma^t 1.6 and -0.25; without 2.8 and -0.5. 3: 0.75, 1.6 openings on average, against 1.1 with memory and 2 with a coin.
Leak check to do: practice 7's third claim is close to 3.7; change its world and keep the reasoning for the solution. Lab B must not reach practice 3 (a start share of 0.9 gives p = 0.75): **proposed: limit the west share in the lab to 0.5 to 0.85.**

## 8. Terms and symbols for rl-terms.md

| Symbol or term | Meaning |
|---|---|
| score | grad log pi_theta(a given s) |
| base(s) | baseline, as row 13 proposes; used in one sentence |
| d_pi(s) | expected visits to s, step t weighted by gamma^t, not normalised. rl-terms.md has d_pi as "state distribution": please note that ours sums to more than 1 |
| actor, critic | the policy; the learned V that judges it |
| c_ent, c_v | weights of the entropy bonus and the critic loss. Papers write beta for the first, which is the behaviour policy here; tau_ent stays SAC's |
| alpha, alpha_w | step sizes for theta and w |
| reward to go | G_t used as the weight of step t |
| terminated / truncated / piece ran out | as in row 7. Row 13 says "stopped" for the last; row 7 uses *stops* for the wrong target at a cut, so I avoid that word |
| p | in world A only: chance of going east. Never beside p(s', r given s, a) in one formula |

Same conventions as row 13: rewards R_{t+1}; weights multiply the score of the *drawn* action; gradient ascent on J, written as a minus sign in the loss; averages over episodes in exact tables. **One difference:** the network programs average over steps, which only rescales the step size when pieces have equal length. For whole episodes of unequal length it is a slightly different weighting; the page says so.
Worlds taken: look-alike corridors, sweeping patterns, soap. For practice: drawers.

## 9. Claim ledger (all read 24 December 2026)

| Claim | Source and what was read |
|---|---|
| Theorem, start-state form with gamma^(t) in d, gamma = 1 only for episodic tasks, no slope of d; reasons for a policy; compatible critic (theorem 2) | Sutton, McAllester, Singh, Mansour, NIPS 1999 proceedings, sections 1 to 3 in text |
| REINFORCE, its acronym, theorems 1 and 2, episodic form | Williams 1992, author's copy, sections 3 to 5, read as page images; later sections not read |
| Missing gamma^t: 3.5 | Nota and Thomas, arXiv 1906.07073**v3** (16 October 2026; AAMAS 2020), sections 1 to 7 |
| Practitioners use an undiscounted actor with a discounted critic; possible benefit through representation; can lose when late rewards differ | Zhang and others, arXiv 2010.01069v4, abstract and introduction only |
| n-step actor-critic, shared layers, entropy term and 0.01, 16 workers, Gaussian output without bootstrapping | Mnih and others, arXiv 1602.01783, section 4 and supplement 8 and 9 |
| A2C synchronous, no evidence that asynchronous noise helps | OpenAI Baselines note on ACKTR and A2C, through a page reader |
| Defaults and loss lines | Stable-Baselines3 `a2c.py`, `on_policy_algorithm.py` (master), Baselines `a2c.py` (master), through a page reader. Pin versions and reread before writing |
| A2C equals PPO with one epoch and matched settings | Huang and others, arXiv 2205.09123, sections 1 and 2. One sentence, link row 15 |
| Global convergence for softmax tables with conditions; entropy against log barrier | Agarwal and others, arXiv 1908.00261v5, theorem 5.1, remarks 5.1 and 5.2 |
| Entropy evidence | Ahmed and others, 1811.11214v5, abstract to section 2.1; Andrychowicz and others, 2006.05990, sections 3.6 and 3.8; Jordan and others, RLC 2024, abstract to section 3 |
| Second full treatment, proof for continuous actions | Lehmann, arXiv 2401.13662v2, section 3.1 (first part), contents, appendix A |
| Course order: aliased grid world, score function, softmax, Gaussian, temporal structure, baseline | Stanford CS234, winter 2026, lecture 5 slides, text (headings after slide 29) |
| Reward to go; "loss" is not a loss | Spinning Up, part 3, through a page reader |
| CartPole equations, limits, 500 steps (the shared file is row 7's) | Gymnasium `cartpole.py` (main) and its page, through a page reader |
| PyTorch score-function pattern and sign | PyTorch 2.6 distributions page, through a page reader |

**Not read:** the 2018 edition of Sutton and Barto, chapter 13, the canonical chapter. The authors' site refused our fetch (certificate), two course copies timed out or were missing, and one sits behind a login. The order of ideas was checked only through CS234, Brown course slides and Lehmann. **Retry in stage 2; until then the page may name the chapter as reading but cite no detail from it.** Also not read: Weng's post beyond a page reader's summary, Williams and Peng 1991, Thomas 2014.

**Disagreement found.** Several widely used texts write d as the undiscounted long-run distribution while using a discounted q, and proportional signs hide the difference. The page uses one definition and says why it matters.

**Left out:** compatible critics (named once in further reading), natural gradient (14), off-policy actor-critic (5, 19), average-reward form (one sentence), evolution strategies, shared against separate networks as an experiment (row 15 territory).

## 10. Open points for the design reviewer

1. The blind-critic paragraph in 3.7 is close to row 13's main point. I use it once, as an exact fixed point (0.8 against 2/3), to say that a critic brings error as well as calm. If that is too close, keep only the sentence and the link.
2. Row 9 may want look-alike places too. This world's question is the best rule without memory.
3. d_pi(s) against d_pi in rl-terms.md.
4. c_ent as the shared symbol for rows 12, 15 and 19.
5. Row 13's design says the update without gamma^t is "the gradient of neither objective". Version 3 of the paper is more careful: in general it need not be the gradient of any function, and in some MDPs it is one. Both lessons should use that wording.
6. CartPole computing time: see the plan in section 6. Is about 55 minutes of processor time acceptable, or should the savings listed there be taken?
7. The word for a piece that runs out: rows 12 and 13 should agree.

## Resolutions (stage 2, 24 December 2026)

1. **CartPole plan.** Four arms. Batch fixed from the pilot, and the page says so: 8 episodes per update; A2C with 8 environments and pieces of 5. Only the step size is tuned: 0.001, 0.003, 0.01, 3 runs each (seeds 100 to 102), 36 runs. Then 12 fresh runs per arm (seeds 1000 to 1011), 48 runs, 60,000 steps each. If one arm picks an edge, the grid grows for all arms. No Gaussian group: the A2C change is described and `GaussianPolicy` is in `a2c.py`. One difference from the pilot code: the gradient norm is limited for each network on its own, not for both together.
2. **What each comparison shows.** None against running average: only the zero point of the return. Running average against learned V: a base that depends on the state and a value added at the 500-step cut, two changes. REINFORCE minus V against A2C: whole packages. The page says this and names no single cause; the share of cut episodes is printed.
3. **Practice.** 5 has a new fault: the action is changed to volts before its probability is computed. 7(c) is a new claim: adding 10 to every reward of a task whose episodes differ in length. Neither is answered in the body. (The body and lab A do say that adding a constant does nothing to a single decision; 7(c) turns on exactly the difference.)
4. **Blind critic.** Two sentences, 0.8 against 2/3, link to row 13. No drawing.
5. **Visits** are d_pi(s) everywhere; other papers' rho is mentioned once.
6. **Missing gamma^t.** The shared wording is used word for word.

Also: "ran out" is the word for a full piece; lab B keeps the west share within 0.5 and 0.85, so practice 3 (0.9) cannot be read off; Rezende-style pathwise gradients are only linked (VAE lesson).

**After the runs.** Three arms picked 0.01, the edge of the grid, so 0.03 was tried for all four: 48 tuning runs, 96 runs in all. Chosen: 0.003 for REINFORCE, 0.01 for the others. The corridor grid was extended downwards twice for the same reason (0.001, then 0.0003). No difference between arms is settled; A2C failed in 4 of 12 runs, three of them by lock-in. Section 9 was written after these results and claims no more.

## Corridor rerun, fixed before it was run (closure round 1, 25 December 2026)

- Step size 0.001 for both ways (chosen on seeds 1000 to 1099, not reopened), 3,000 episodes, gamma 1, start at p = 0.5.
- **New main set: seeds 9000 to 9399, 400 runs for each way.** Never used before by the author; the reviewer's own check used 7000 to 7199 and 8000 to 8199.
- Measure: exact J of the final p; medians; middle half; share below -10; 95% bootstrap interval over runs of the difference of the medians (reward to go minus whole return, 10,000 draws, seed 0, as before). "Settled" means that the interval leaves out 0.
- The first set (seeds 2000 to 2199, 200 runs each) stays, printed beside it. It had been seen at step 0.003 before the last grid.
- No further set will be added, whatever comes out.

Result (run after the plan above): medians -3.608 (whole return) and -3.604 (reward to go), interval of the difference +0.0014 to +0.0058, so settled, and tiny. First set: -3.609 and -3.605, interval -0.0001 to +0.0059. The tuning rows did not change.
