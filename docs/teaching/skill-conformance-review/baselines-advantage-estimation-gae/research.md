# Baselines, Advantage Estimation & GAE: design (stage 1)

Status: **design approved 24 December 2026; stage 2 in section 11.** Topic id `baselines-advantage-estimation-gae`, row 13. Files `gae`, port 7513, build folder dist-gae, CSS prefix `gae-`. The catalogue holds a title and one prerequisite; scope comes from the row in rl-brief.md, the topic note and the research here. Author record, not an independent review.
Pilot code: `<scratchpad>/gae-design/` (`trail.py`, `checks.py`, `more.py` exact by listing every walk with fractions; `norm.py` exact; `learn2.py`, `long.py` simulated). Python 3.12.8, NumPy 2.4.4, processor.

## 1. Learner, question, scope

**Reader.** Knows the policy gradient, REINFORCE with reward to go, and a one-step critic (row 12), and the TD error, n-step return and lambda-return (row 3).

**Opening (plain visible paragraph).** On the first morning of a walk you may pack a heavy rope. It costs 2 points of comfort. Four mornings later there is a river, and with a rope you always get across. This walk ended with 16 points. Was packing the rope a good idea? The 16 also holds three days of weather, and it says nothing about what a walk without the rope would have earned.

**Main idea.** Judge an action by how much better things went than expected. Taking the expectation away never moves the average gradient, provided the expectation was fixed before the action. Using guesses in place of far-off rewards removes noise, but hides whatever the guesses cannot see.

**Outcomes.** The reader can
1. prove in one line and check on numbers that a baseline leaves the average gradient alone, and name the baselines for which this is false;
2. compute the baseline of least variance and say how much v_pi loses against it;
3. work out n-step advantages and GAE by hand, both as a mix and backwards;
4. predict which way a bad critic bends the gradient, and why lambda near 1 repairs it at a price in noise;
5. say why gamma below 1 changes the answer even with a perfect critic, while lambda below 1 does not;
6. write the backward pass correctly for ended, cut and unfinished pieces, and test it;
7. say what normalising advantages changes and give a case where it reverses the average update.

**Title** kept. **Prerequisites** (exact titles): Policy Gradient Methods (REINFORCE, A2C) (recorded, planned). Propose adding **Monte Carlo & Temporal Difference (TD) Methods** (planned). Recalled and linked: Random Variables, Expectation & Covariance (published).
**First-pass route:** sections 1, 2, 4 to 7, 9 and 12, plus section 3 without its deeper part.

### Topic note (23 December 2026) and overlap

The note's three subjects are sections 2 to 4, 5 to 6 and 7. The policy gradient theorem and REINFORCE are recalled in one sentence with a link. The note stays open until the lesson exists.

| Neighbour | Read | Decision |
|---|---|---|
| RLHF (published), sections on the baseline and on credit along the prefix | relevant parts read 24 December | It already has the zero-mean line, a two-action example, a three-token GAE trace, a cut-off example and valid-only normalising. It never measures bias against exact advantages, derives GAE as a mix, compares v with the best baseline, or shows when normalising harms. That is this lesson's job. No reuse of its numbers. It should link here |
| GRPO, RLOO & KTO (published), section 3 | read | Owns group means, the factor 1 - 1/G and leave-one-out. We link them in section 10 |
| Policy Gradient Methods, row 12 | design and its review read, 24 December (stage 2) | It gives the theorem, REINFORCE, softmax and Gaussian scores, reward to go, a critic with one-step and n-step targets, the missing gamma^t and two sentences on a blind critic (0.8 against 2/3), with a link here. Same symbols: base(s), score, hat A. Its worlds (corridors, sweeping, soap) are not used |
| Monte Carlo & TD, row 3 | design read | It owns target bias, n-step returns, the lambda-return and traces. Here: hat A^lambda + V = G^lambda in one line, and the new question of what bias does to a *gradient*. No traces, no repeat of its bias tables |
| RL Environment Contracts, row 7 (planned) | design read, 24 December (stage 2) | It owns terminated and truncated and gives the one-step and n-step rule; it links here for GAE at a cut. We copy its rule (rl-terms.md, Round 3) and its drawing cue: ended = solid square, cut = open square with a dashed line |
| TRPO, PPO, IMPALA, Reward Shaping (planned) | rows 14, 15, 19, 18 | Update rule; minibatch use; V-trace; potential-based shaping. One sentence and a link each |

## 2. The worked world: the rope trail (new, invented; the page says so)

Step t = 0, the hut: **carry** the rope (reward -2) or **leave** it (0). Steps 1 to 3, one per day: the **ridge** path pays 6 or 0 with equal chance, the **valley** path pays 2. Step 4, the river: with a rope 10; without one 10 or 0 with equal chance. Then the walk ends (terminated). gamma = 1 unless stated. Policy pi: carry 1/4, ridge 1/2. State: step number and whether the rope is in the pack. There are 81 distinct walks, so everything below is exact.

- v_pi after the hut: with rope 17.5, 15, 12.5, 10; without 12.5, 10, 7.5, 5. At the hut q(carry) = 15.5, q(leave) = 12.5, v = 13.25; advantages +2.25 and -0.75.
- **One number for the gradient.** The hut's choice has one adjustable number, the logit of carrying. The score is +3/4 for carry and -1/4 for leave. True gradient 1/4 x 3/4 x 3 = **0.5625**, positive: carry more often.
- Why this world: the action and its payoff are four steps apart, with weather between; the critic can be blind to exactly the thing the action changed; two actions keep the table small.
- A **long trail** (20 days, otherwise the same) is announced where it is used, because three days hold too little weather to make noise expensive.

No real data: the subject is an estimator, and only a world with exact advantages can show its bias. The page says so and quotes published results for large systems (section 7 here).

## 3. The points to settle

**3.1 Proof and table.** With base(s) fixed before the action is drawn:
sum over a of pi(a|s) grad log pi(a|s) base(s) = base(s) grad sum over a of pi(a|s) = base(s) grad 1 = 0.

| | chance | score | return, average | times score | minus 13.25 | times score |
|---|---:|---:|---:|---:|---:|---:|
| carry | 1/4 | 3/4 | 15.5 | 11.625 | 2.25 | 1.6875 |
| leave | 3/4 | -1/4 | 12.5 | -3.125 | -0.75 | 0.1875 |
| average | | | | **0.5625** | | **0.5625** |

Read aloud: without a baseline both actions are pushed up and down by large numbers that nearly cancel; with it, both kinds of walk point the same way.
*Conditions:* pi differentiable in theta, the set of possible actions does not depend on theta, finite expectations, base may use the state and anything that happened earlier, and it is treated as a constant when differentiating. For a whole walk the argument is applied at each step, conditioning on the history.

*Where it fails.* (a) base depends on the action: use 15.5 for carry and 12.5 for leave and the average is **0** instead of 0.5625. The missing piece is grad of sum pi(a|s) base(s,a); adding it back is legal, and that is what action-dependent baselines must do. (b) base uses the future, or the same walk's own result: a critic fitted to this batch until its errors vanish gives zero advantages. Hence: compute advantages first, fit the critic afterwards. (c) base is differentiated together with the policy. A baseline learned from *earlier* walks is safe.

**3.2 Best baseline against v_pi.** For one state, base_*(s) = E[|score|^2 G | s] / E[|score|^2 | s], and
variance(base) = variance(base_*) + E[|score|^2 | s] (base - base_*)^2.
Derivation on the page: the mean is fixed, so minimise E[|score|^2 (G - base)^2], a parabola in base. Conditions: one state (or step), one draw, sum of the variances of all components.
At the hut base_* = 3/4 x 15.5 + 1/4 x 12.5 = **14.75**, not 13.25: the rare action has the longer score, so its return counts more. With two actions the chances simply swap (Dayan's result, quoted by Weaver and Tao).

| baseline | 0 | 10 | 13.25 (v) | 14.75 (best) | 20 | 30 |
|---|---:|---:|---:|---:|---:|---:|
| average | 0.5625 | 0.5625 | 0.5625 | 0.5625 | 0.5625 | 0.5625 |
| variance, one walk | 44.64 | 8.07 | 4.27 | 3.84 | 9.01 | **47.45** |

So v captures nearly all of the gain (excess 0.42), and a poor baseline can be worse than none. Why v is used anyway: it can be learned by regression, and the same table supplies the bootstrap; base_* needs squared scores and changes with every update. v equals base_* when the squared score length does not vary with the return, for instance with equal action chances here.
*Deeper, one paragraph:* less variance is not the whole story. For natural policy gradient on bandits, Chung et al. build a three-armed case in which the least-variance baseline can settle on a wrong arm while a noisier one does not; Mei et al. trace the value baseline's benefit to less aggressive updates. State the algorithm; do not carry it over to plain gradients.

**3.3 n-step advantages and GAE by hand.** One walk: carry, ridge (sun), valley, ridge (rain), river. Rewards -2, 6, 2, 0, 10. Critic: rounded guesses that know only the day: 13, 14, 11, 9, 6.
TD errors **-1, 3, 0, -3, 4**. n-step advantages at the hut: -1, 2, 2, -1, 3 (the last is return 16 minus 13).
With lambda = 1/2 the weights are 1/2, 1/4, 1/8, 1/16 and the rest, 1/16, on the full return: -0.5 + 0.5 + 0.25 - 0.0625 + 0.1875 = **0.375**.
Backwards: 4; -3 + 2 = -1; 0 - 0.5 = -0.5; 3 - 0.25 = 2.75; -1 + 1.375 = **0.375**. Same number.
General proof beside it: the sum of n discounted TD errors telescopes; TD error l appears in every look longer than l, whose weights add to lambda^l; so hat A_t = sum of (gamma lambda)^l delta_{t+l}. In an episode the last look takes all remaining weight. lambda = 0 gives delta_t; lambda = 1 gives G_t - V(S_t). hat A_t + V(S_t) = G_t^lambda (row 3).

**3.4 Bias against exact advantages.** The critic's sight k: 0 = knows only the day (what regression on the day alone settles at: 13.25, 13.75, 11.25, 8.75, 6.25), 1 = exact.
Average credit of carrying over leaving = -2 + 5k + 5(1 - k) lambda^4. The truth is 3. For k = 0 it is **negative until lambda = 0.4^(1/4) = 0.795**: a blind critic teaches the walker to leave the rope.

| Estimate of the gradient (truth 0.5625) | lambda 0 | 0.5 | 0.8 | 0.9 | 0.95 | 1 |
|---|---:|---:|---:|---:|---:|---:|
| blind: average | -0.375 | -0.316 | 0.009 | 0.240 | 0.389 | 0.5625 |
| blind: variance, one walk | 0.19 | 0.43 | 1.37 | 2.36 | 3.16 | 4.27 |
| half: average | 0.094 | 0.123 | 0.286 | 0.401 | 0.476 | 0.5625 |
| half: variance | 0.01 | 0.32 | 1.47 | 2.50 | 3.26 | 4.27 |
| exact: average | 0.5625 at every lambda | | | | | |
| exact: variance | 0.42 | 0.72 | 1.79 | 2.71 | 3.38 | 4.27 |

Expected squared error with N walks = bias^2 + variance/N. Best lambda on a grid of 0.05:

| walks | 1 | 3 | 10 | 30 | 100 | 1,000 |
|---|---:|---:|---:|---:|---:|---:|
| blind | 0 | 0.80 | 0.90 | 0.95 | 1 | 1 |
| half | 0 | 0 | 0.70 | 0.90 | 0.95 | 1 |
| exact | 0 | 0 | 0 | 0 | 0 | 0 |

**Lessons drawn:** the best lambda depends on what the critic can see and on how much data is averaged; more data asks for a larger lambda. "0 is best with one walk" is honest but useless: one walk says almost nothing, and squared error does not care about sign. Say it once.
**Bias of the advantage is not bias of the gradient.** Add 5 to every value of an exact critic. At lambda = 1 the average advantage is -5, yet the average gradient is still 0.5625 (variance rises to 6.14). An error hurts the gradient only when its average *depends on the action taken*. This is the sense of "gamma-just" in the paper; we use words and name the term once.
*Deeper:* with V = v_pi, the average of every later TD error given S_t and A_t is 0, so cutting it loses nothing. That is why lambda is free of bias with a perfect critic.
**Longer look is not always gradually better:** with k = 0, looks of 1, 2, 3 and 4 steps all average -0.375; only the fifth reaches the river. (Variance 0.19, 1.08, 1.97, 2.86, 4.27.)

**3.5 gamma against lambda.** The reader wants the undiscounted total (every walk ends). With an *exact* critic for each gamma:

| gamma | 1 | 0.95 | 0.9 | 0.8 | 0.75 |
|---|---:|---:|---:|---:|---:|
| credit of carry over leave | 3 | 2.07 | 1.28 | 0.05 | **-0.42** |

At 0.75 leaving the rope really is better *for the discounted question*. gamma decides what is being asked and sets the scale of v; lambda decides how to estimate the answer. Both shrink a TD error l steps away by (gamma lambda)^l, which is why they are confused. If gamma belongs to the task (row 1's chance that work goes on), it is not a bias at all. One sentence, link to row 12: "Common code leaves out the gamma^t in front of each step. That update need not be the gradient of any function; in some tasks it still is one." (Nota and Thomas, version 3.)

**3.6 The backward pass at boundaries.** Two flags, two places:
delta_t = R_{t+1} + gamma (1 - terminated) V(next) - V(S_t); hat A_t = delta_t + gamma lambda (1 - ended or cut) hat A_{t+1}.
"next" is the observation the action really led to, not the first one of the new episode. At the end of the collected piece the trace starts from 0 but V(next) stays.
Six-step buffer (gamma 1, lambda 1/2): rewards 2, 1 | 4, 6 | 1, 0; V 5, 6, 3, 4, 5, 7; V(next) 6, **8 cut**, 4, **ended**, 7, 6 (rollout stops).

| hat A | t0 | t1 | t2 | t3 | t4 | t5 |
|---|---:|---:|---:|---:|---:|---:|
| correct | 4.5 | 3 | 6 | 2 | 2.5 | -1 |
| cut treated as an end | 0.5 | -5 | 6 | 2 | 2.5 | -1 |
| value of the new episode's first state (3) | 2 | -2 | 6 | 2 | 2.5 | -1 |
| trace runs across the cut | 6 | 6 | 6 | 2 | 2.5 | -1 |
| rollout end treated as an end | 4.5 | 3 | 6 | 2 | -0.5 | -7 |

Consequence worth its own sentence: **lambda = 1 is free of critic bias only if the walk is followed to its true end.** Cut every walk after three steps and lambda = 1 with the blind critic averages -0.375 again.
If the deadline is part of the task, it is a true end and the time left belongs in the state (row 7).

**3.7 Normalising.** Subtract the batch mean, divide by the batch standard deviation.
- What it does: makes the size of the step independent of the reward scale. Subtracting a number fixed in advance changes no average; the batch's own mean contains the sample, giving the small factor 1 - 1/N in the one-state case (GRPO lesson). It does shift signs: above-average *in this batch*, over all states together.
- The deviation is also computed from the sample. **Counterexample, exact:** one state, two equally likely actions; one pays 1 always, the other 20 with chance 0.1 and otherwise 0 (mean 2). True gradient toward the steady action: -0.25. After normalising, the average over all batches of 2, 4, 8 is +0.20, +0.29, +0.25: the direction reverses, because a batch that holds the rare 20 is divided by a large number. Centring alone gives -0.125, -0.1875, -0.219. At a chance of 0.2 the reversal remains: +0.15, +0.18, +0.10.
- Edges: one item, or all equal (add a small constant; n or n - 1 in the deviation); padding left out; when every advantage is nearly 0, noise is blown up; an entropy bonus changes its relative weight.
- In practice: Andrychowicz et al. found that per-minibatch normalising did not matter much in their five tasks. PPO code does it per minibatch (row 15).

## 4. Concept ladder

C = first-pass route, D = deeper and visible.

| # | Section | Needs | Adds | Question that leads on |
|---|---|---|---|---|
| 1 C | A score needs an expectation | return, policy | the trail; one walk worth 16; two causes of a return: the action and everything else | How do we subtract what was expected without cheating? |
| 2 C | Subtracting it leaves the average alone | softmax score, REINFORCE | baseline, table, one-line proof, conditions | Then why bother? |
| 3 C, D | It changes the noise, and by how much | 2, variance | parabola, lab A, base_* and v; D: excess formula, optimisation caveat | May the baseline know the action? |
| 4 C | Three baselines that cheat | 2 | action, future, same batch; order of critic and policy updates | With base = v, what are we multiplying by? |
| 5 C | Estimating an advantage | A_pi, TD error, n-step | G - V, delta, n-step advantages, all on one walk | Which look-ahead? |
| 6 C | Mix every look: GAE | 5 | weights, collapse to TD errors, backward pass, value target | What does a small lambda cost? |
| 7 C | What the critic cannot see | 6 | bias against exact credit, bias of advantage against bias of gradient, lab B, best lambda by batch | gamma also fades the future. Is it the same thing? |
| 8 D | gamma changes the question | 7 | table 3.5 | Real rollouts are cut into pieces |
| 9 C | Ends, cuts and unfinished pieces | 6 | two masks, buffer, lab C, full program, library map | The numbers go into an update. Scale them first? |
| 10 D | Normalising advantages | 6 | what changes, reversal, edges | Does all this show up in learning? |
| 11 D | Two critics, one long trail | 3, 7, 9 | measured learning runs | Choosing |
| 12 C | Choosing gamma, lambda and a critic | all | one table: symptom, check, repair; published settings with dates | Practice; where it goes next |
| 13 | Practice, further learning, references, readiness, recap | | | TRPO, PPO, IMPALA (planned) |

Section 12's checks: compare lambda 0 with 1 on the same rollout; explained variance (named, linked to row 15); sign of the credit for one action whose effect is known. In one sentence each: critic's name when it bootstraps; GAE read as extra discounting after shaping rewards with V (link row 18).

**Misconceptions met:** a baseline biases the gradient (2); any baseline helps (3); v is the best baseline (3); a baseline may be a Q function (4); lambda = 0 is safe because its variance is low (7); lambda and gamma do the same job (8); lambda = 1 is always unbiased (9); normalising is harmless rescaling (10).

## 5. Drawings and labs

No green. Carry amber, leave blue, each always labelled; real rewards solid, guesses hatched (row 3's cue); minus signs printed, never colour alone. Labels at least 12 px at 390 px with a 32 px font; wide drawings stack.

1. The trail as a map: hut with fork, three days with two paths, river with bridge of rope (1).
2. One walk as a time line of rewards; a bracket marks what the hut's choice changed (1).
3. Two arrows on the logit line, carry and leave, before and after subtracting 13.25; their balance point stays at 0.5625 (2).
4. Variance parabola with 0, v, base_* and 30 marked (3).
5. Causal picture: what the baseline may read (left of the action) and may not (the action and everything after) (4).
6. The walk with V as a stepped line; TD errors as the gaps (5). Canonical n-step brackets beneath.
7. Mixing weights as five bars stacked over the TD errors they contain; columns collapse to 1, 1/2, 1/4, 1/8, 1/16 (6).
8. Where credit arrives: the exact critic pays at the hut, the blind one at the river, and the fading trace has to carry it back (7). **The lesson's main picture.**
9. Bias squared and variance/N stacked over lambda (7, inside lab B).
10. Rollout strip with an end, a cut and a piece that runs out; the V link and the trace link drawn as two separate wires, each cut in its own place (9).

| Lab | Question | Controls | Shows | Contrast and null case |
|---|---|---|---|---|
| A, section 3 | What moves and what stays when the baseline changes? | baseline 0 to 30; chance of carrying 0.05 to 0.95 | both arrows, mean, variance on the parabola, v and base_* | mean never moves; at 0.5, v and base_* coincide |
| B, section 7 (main) | When is a small lambda worth its bias? | lambda; what the critic sees, 0 to 100%; walks 1 to 1,000 | average credit of the rope with its sign, bias squared, variance/N, best lambda | sign flips at 0.795 when blind; at 100% bias is 0 for every lambda |
| C, section 9 | Which link does each boundary cut? | tap a step: goes on, ended, cut; lambda | TD errors, advantages, both wires | with lambda = 0 a cut changes nothing at other steps; "goes on" everywhere gives one long trace |

Every lab is an exact calculation in the page, compared with Python on all control values. No predictions asked. Lab C leaves out the wrong versions; the table in the text shows them.

## 6. Programmes and runs

Folder `public/learn-code/gae/`, NumPy, one thread fixed before import; README.md, data-provenance.md, saved output.

| File | Does | Time |
|---|---|---|
| `rope_trail.py` | world with reset/step returning terminated and truncated; exact v, q, advantages; list of all walks; self-tests (81 walks, chances sum to 1, hand-traced step) | under 1 s |
| `baseline_table.py` | sections 2 to 4: averages, variances, base_*, the three cheats, all as fractions | under 1 s |
| `gae.py` | from scratch: n-step mix and backward pass for arrays (time, environments) with two masks; O(T) time; value targets | under 1 s |
| `test_gae.py` | mix = backward on random rollouts; lambda 0 and 1 cases; the buffer table; constant shift; each wrong version must fail; empty and one-step pieces | seconds |
| `lambda_error.py` | table 3.4 for the short trail (listing) and the long one (closed form, checked by simulation) | seconds |
| `normalise.py` | exact batches of 3.7 | seconds |
| `train_trail.py` | learning runs below | under 10 min in slices, heavy.sh |

**Library route.** TorchRL `generalized_advantage_estimate(gamma, lmbda, state_value, next_state_value, reward, done, terminated)`: `done` cuts the trace, `terminated` cuts the bootstrap, and leaving `terminated` out makes every cut an end. RLax `truncated_generalized_advantage_estimation(r_t, discount_t, lambda_, values)`: one `discount_t` controls both, so a cut needs its bootstrap added to the reward and a 0 there. Stable-Baselines3 does the same: it adds gamma V(last observation) to the reward on a time limit. None is installed: argument maps, labelled "not run here". Our function is tested to give equal answers in the "add to the reward" form.
Gymnasium vector environments restart on the *next* step by default, so the restart row must be left out of the loss; in same-step mode the true last observation is in `infos["final_obs"]`.

**Pilots (seeds 100 to 199 or 100 to 159; design evidence, not for the page):**
- Short trail, 400 updates of 10 walks, critic learned from returns. The day-only critic at lambda 0 and 0.5 never learned to carry at any of six step sizes (0 of 100); at 0.8 in 0 to 40; at 0.95 and 1 in all 100. The rope-seeing critic carried in 99 or 100 at every lambda, with the same score: **three days are too short to punish noise**.
- Long trail, 20 days, 4 walks per update, critic and policy started together: confused results, even the seeing critic at lambda 0 carried in only 8 to 20%, because the policy dropped the rope before the critic had learned. This led to a warm-up in which only the critic learns. **The page must tell this.**
- Long trail, 8 walks, 40 warm-up and 150 learning updates, shortfall from the best score 68, best of five step sizes: day-only 3.11 (lambda 0), 2.88 (0.98), **2.51** (1); rope-seeing **0.34** (0), 0.35 (0.5), 0.60 (0.8), 0.99 (0.9), 1.50 (0.95), 2.05 (0.98), 2.40 (1). So the order reverses with the critic, as the exact table says. Three arms (day-only at 0 and 0.5, rope-seeing at 0) chose the largest step tried, 1.6: the grid is extended for all.

**Final runs, fixed now.** Long trail; critics day-only and rope-seeing; lambda 0, 0.5, 0.9, 0.95, 0.98, 1; plus no baseline. 8 walks per update, 40 + 150 updates for every arm, the no-baseline arm included, so all use the same steps. Critic step 0.2 with full-return targets, equal for all. Policy step from 0.05, 0.1, 0.2, 0.4, 0.8, 1.6, 3.2, chosen per arm on seeds 1000 to 1059. Scored on 200 fresh runs, seeds 2000 to 2199. Score: exact expected return of the final policy, computed not sampled, exploration included. Main score: interquartile mean with its 95% bootstrap interval over runs. Beside it every run as a dot and the share that carry; the median is a second line. Also intervals of the differences from lambda 1 and from lambda 0 within one critic. Floors: starting policy 55.75; best without rope 65; best 68. No "better" if the interval holds 0. Also one run group without warm-up, reported beside it.

**Limits to print on the page:** tables, one delayed effect, a critic blind by design. It shows the mechanism, not the best lambda for a robot.

**Published settings, quoted with their protocol:** GAE paper: cart-pole, 21 seeds, best gamma 0.96 to 0.99 and lambda 0.92 to 0.99; 3D biped, 9 seeds, gamma 0.99 to 0.995 and lambda 0.96 to 0.99. Andrychowicz et al.: over 250,000 agents, five control tasks, lambda 0.9 did well in all, GAE seemed better than n-step returns; correct handling of cuts made no visible difference with limits of 1,000 steps. Pardo et al. show tasks where it matters. The two do not conflict: state the limit length.

## 7. Practice (new situations; checked by brute force)

1. Three actions, chances 0.5, 0.3, 0.2, fixed returns 4, 10, 1, softmax scores: gradient, v, base_*, variance with 0, v, base_* and 10. (Gradient -0.6, 1.44, -0.84; 5.2; 5.316; 23.50, 5.983, 5.975, 19.58.)
2. A four-step buffer with a cut in the middle, gamma = lambda = 1/2, rollout stops at the end: advantages and value targets. (2.5, -2, 3, 4; targets 4.5, 2, 4, 6. Rewards 3, -1, 2, 4; V 2, 4, 1, 2; V(next) 4, 6, 2, 4.)
3. A deposit of 3 now returns 8 two steps later; the critic cannot see that it was paid. For which lambda does the estimate favour paying, with gamma 1 and with 0.9? (Above 0.612; above 0.680.) Then name a repair other than lambda.
4. Diagnose code with one `done` flag that also reads the value of the restarted episode. Repair it and write the test that would have caught it.
5. Implement GAE for many environments at once, then a version whose lambda differs per step; state which test still holds.
6. Judge three claims: a baseline from the same batch is harmless; lambda 1 with 128-step pieces is unbiased; normalised advantages keep the direction of the average gradient.

Leak check to do: practice 6 may not repeat a sentence of sections 4, 9 or 10. Change its cases (critic refitted between epochs; pieces of a never-ending task; two states with different reward scales) and keep the reasoning for the solution. Practice 3's rule is the trail's with other numbers and a different delay, so its solution must derive it.

## 8. Terms and symbols for rl-terms.md

| Symbol or term | Meaning |
|---|---|
| base(s), base_*(s) | baseline; the one of least variance. Papers write b(s), which is a belief in this module. **Row 12 needs the same symbol** |
| score | grad log pi_theta(a given s); whichever word row 12 fixes |
| hat A_t^(n), hat A_t^lambda | n-step advantage; GAE |
| credit | average estimated advantage of one action minus another; plain word, this lesson |
| ended / cut / ran out | terminated / truncated / the collected piece ran out. Flags in code keep their contract names |
| what the critic sees (k in this record only) | on the page "sees 0 to 100% of the rope"; never k as a symbol |

N is the number of walks averaged. World taken: the rope trail (short and long). Taken for practice: the deposit.

## 9. Claim ledger (all read 24 December 2026)

| Claim | Source and what was read |
|---|---|
| gamma-just, proposition 1, n-step advantages, equation 16, lambda and gamma bias, shaping reading, critic fitted after the policy, results | Schulman et al., arXiv 1506.02438v6, sections 1 to 6.3 and 7 |
| Least-variance baseline for an MDP (corollary 15), excess variance (theorem 16), expected return as baseline can be suboptimal (corollaries 12, 17) | Greensmith, Bartlett, Baxter, JMLR 5 (2004), these statements and the abstract. Average-reward, stationary setting: our one-state formula is derived on the page, not quoted as theirs |
| Two-action result of Dayan; best *constant* baseline tends to the average reward as the discount tends to 1 | Weaver and Tao, UAI 2001, sections 1 to 4. Dayan 1990 itself not read |
| Correction term for action-dependent baselines; released code of several papers added bias through one-sided normalising; without it no gain over TRPO in that comparison | Tucker et al., arXiv 1802.10031, sections 1 to 4.1 |
| Baselines matter beyond variance | Chung et al., arXiv 2008.13773v3, abstract and introduction; Mei et al., arXiv 2301.06276, **abstract only** |
| Keep the bootstrap at time limits; the change needed in GAE | Pardo et al., arXiv 1712.00378, section 3 |
| lambda 0.9; normalising; time-limit result; two treatments compared | Andrychowicz et al., arXiv 2006.05990, sections 3.3, 3.4, 3.6, appendix B |
| The update without gamma^t need not be the gradient of any function; in some tasks it still is one | Nota and Thomas, arXiv 1906.07073 version 3 (16 October 2026), as read by row 12 and its reviewer; wording shared in rl-terms.md, Round 5 |
| Library behaviour | TorchRL `functional.py` (main), RLax `multistep.py` (master), SB3 `buffers.py` and `on_policy_algorithm.py` (master), CleanRL `ppo.py` (master), Farama post on autoreset modes; read through a page reader. CleanRL joins both flags and does not bootstrap at a time limit. Pin a version and reread before writing |
| Per-minibatch normalising, no bootstrap at truncation in the reproduced PPO | Huang et al., ICLR blog track 2022, through a page reader |
| Alternate explanations | Spinning Up part 3, through a page reader; Berkeley CS285 lecture 6 slides, text only |

**Not read:** the 2018 edition of Sutton and Barto, chapter 13 (the course copy timed out). It is the canonical chapter for REINFORCE with baseline and actor-critic, so retry before citing it. Kimura and Kobayashi 1998, credited by the GAE paper for the earlier formula: name only through that paper.

**Disagreement found.** Weaver and Tao: the average reward is the best constant baseline, in the limit. Greensmith et al.: it can be suboptimal. Both hold; the first is a limit and a constant, the second is general.

**Left out:** learned action-dependent baselines in detail (one paragraph, with the finding above); V-trace (row 19); shared policy and value networks, value clipping (row 15); adaptive lambda (no settled method read); trajectory-wise control variates.

## 10. Open points for the design reviewer: all settled in the review (section 11)

## 11. Stage 2: resolutions of the design review

| Required change | What was done |
|---|---|
| 1. Shared wording for the missing gamma^t | Section 8 of the page uses it word for word; 3.5 and the claim ledger above are corrected |
| 2. *ended, cut, ran out*; both flags true | Used on the page, in the lab and in the programs. The rule stands beside the two switches (section 9). `test_gae.py` checks that the value after the step is ignored when both flags are true |
| 3. Rows 7 and 12 have designs | Both read; overlap table updated; row 7's rule copied |
| 4. One main score | Interquartile mean with a 95% bootstrap interval over runs; every run drawn; share that carry; median as a second column of the output |
| 5. Runs of the 3D biped | Checked in the text of the paper's PDF (version 6): the caption of figure 3 says "nine runs", section 6.3.2 says 9 trials. The page prints 9. The "99" was a reading error of the page reader |
| Optional: practice 4 | Third fault added: the advantages are normalised before the critic's target is built. The page body does not mention it |

**Changes against the design, with reasons**
- The parabola and the rollout strip are drawn only inside labs A and C. A separate drawing would repeat them.
- A drawing of two batches was added to the section on normalising.
- Practice 5: "lambda per step" is row 3's practice 5. Replaced by joining two pieces of a rollout.
- Practice 6: its three claims do not repeat sections 4, 9 or 10 (leave-one-out baseline; average weight of the last guess in a piece of 128 steps; one mean for two kinds of state).
- The test of the mixture against the backward pass needs rows that fit together (the value after a row is the value before the next one inside a walk). Random unconnected rows are not a rollout.
- Runs without warm-up let the policy learn in all 190 updates, so both groups use the same number of walks. Their step sizes are chosen separately.
- Step sizes: seven values from 0.05 to 3.2 at first. Some arms chose an end of this range, so 0.0125, 0.025 and 6.4 were added for all arms before the 200 scored runs. No choice changed.

**Final learning results** (seeds 2000 to 2199, interquartile mean, share of runs that carry). With warm-up, critic that knows the day: lambda 0 gives 64.95 and 0%, lambda 1 gives 65.66 and 82%. Critic that sees the rope: 67.86 and 80%, against 65.73 and 82%. No baseline: 59.63 and 60%. Without warm-up the critic that sees the rope gives 64.96 and 4.5% with lambda 0, and is best at 0.9 (65.73, 52.5%). All arms: `public/learn-code/gae/train_trail.txt`.
