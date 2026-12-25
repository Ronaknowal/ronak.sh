# TRPO (Trust Region Policy Optimization): design (stage 1)

Status: **DESIGN READY, 24 December 2026.** Nothing built. Topic id `trpo-trust-region-policy-optimization`, row 14. Files `trpo`, port 7514, build folder dist-trpo, CSS prefix `trp-`. The catalogue holds a title and no prerequisites; scope comes from row 14 of rl-brief.md, the topic note and the research here. Author record, not an independent review.
Pilot code: `<scratchpad>/trpo-design/` (`base.py`, `facts.py`, `more.py`, `loose.py` exact; `cp.py`, `cp2.py` network). Python 3.12.8, NumPy, torch 2.6, processor, one thread.

## 1. Learner, question, scope

**Reader.** Knows the policy gradient, the score, the advantage and its estimate by GAE (rows 12, 13), KL divergence, and gradient steps on a network.

**Opening (plain visible paragraph).** A skier rides the same slope all day. Riding fast on snow is fun and earns more, but it sometimes ends on a sheet of ice, and riding fast on ice means a fall. The skier has one habit, "how often do I go fast", and it applies everywhere. At one fast ride in five there is hardly any ice, so all the evidence says: go faster. How much faster, before the evidence stops being true?

**Main idea.** Data from the old policy describes the old policy's world. It can predict what a *nearby* policy will earn, because a nearby policy visits nearly the same states. So measure nearness by how much the choices change, not by how much the weights change; take the best step inside that limit; then check the step before keeping it.

**Outcomes.** The reader can
1. show with numbers why one step size on the weights is timid for one policy and ruinous for another;
2. state the performance difference identity, prove it, and check it on a two-state world;
3. say what the surrogate leaves out, and compute the error;
4. derive the improvement bound in two steps, state its conditions, and say where it is loose;
5. explain what is given up when the largest KL becomes an average and the penalty a limit;
6. derive the quadratic step and compute it by hand for a small policy;
7. implement the full update with Fisher-vector products, conjugate gradient and a line search that restores the old weights when nothing passes;
8. read a log of target KL, predicted KL, actual KL, surrogate gain and return, and say what happened.

**Title** kept. **Prerequisites** (exact titles; the catalogue records none): Policy Gradient Methods (REINFORCE, A2C) (planned); Baselines, Advantage Estimation & GAE (planned; confirm the exact title when wiring); Entropy, Cross-Entropy & KL Divergence (published); Second-Order Methods (L-BFGS, K-FAC, Shampoo, Natural Gradient) (published). Recalled and linked: On-Policy, Off-Policy & Importance Sampling (planned), Convex Duality, Lagrangian Methods & KKT Conditions (published).
**First-pass route:** sections 1 to 3, 5 to 9 and 11. Deeper and visible: section 4's second half, 7's coordinates note, section 10.

### Topic note (10 September 2026): used

| Point in the note | Decision |
|---|---|
| Policy distribution, visits and performance bound belong here | Sections 2 to 5 |
| Derive the linear objective with quadratic KL, then actual KL, line search, finite-step limits | Sections 6 and 7 |
| Two-action policy in probability and logit coordinates, tangent against finite endpoints | Section 7, deeper, new numbers (chance 0.05). The published lesson's 0.2 to 0.8 example is not repeated |
| Several states only after saying how they are weighted | Section 5 says it before section 6 uses it |
| Hessian-vector products and conjugate gradient | One recall and link; here only what is applied to a policy's KL |
| Average sampled KL is not the theorem's condition | Section 5, its main point |
| Martens on empirical Fisher | One sentence, section 8, with a link |

The note stays open until the lesson exists.

### Overlap

| Neighbour | Read | Decision |
|---|---|---|
| Second-Order Methods (published), sections 2, 4, 7 | matching sections read | It owns trust regions in general, Fisher information, the natural gradient, coordinates, conjugate gradient and products without a matrix, on static objectives. We recall each in one or two sentences. New here: Fisher averaged over *visited states*, its use as a policy limit, checking it, and data that changes with the policy |
| Policy Gradient Methods, row 12 | design read in full | It owns the theorem and why visits have no slope there. We answer the next question: what happens after a step that is not tiny. Its d(s) (visits, step t weighted gamma^t, not normalised) is used unchanged. Its missing gamma^t is recalled in one sentence |
| GAE, row 13 | design read in full | It supplies hat A_t. No estimator is re-taught |
| Value Iteration & Policy Iteration, row 2 | improvement section | It owns the improvement theorem. We say what the identity adds: it still counts when some states get worse |
| On-Policy, Off-Policy, row 5 | ratio section | Ratio of one step recalled in one sentence |
| PPO, row 15 | no design yet | Owns clipping, KL penalty, many passes over one batch, and TRPO against PPO. We end on its question: can a simple optimiser stay near without the second-order machinery? One sentence and a link |
| Safe RL, row 31 | no design | Owns constraints on cost. The sharper bound comes from the CPO paper; we use only the bound |

## 2. The worked world: snow and ice (new, invented; the page says so)

Two states, two actions, gamma = 0.9, start on snow, no end.

| | ride with care | ride fast |
|---|---|---|
| snow | +1, stays on snow | +3, then ice with chance 0.2 |
| ice | 0, back on snow | -2, still on ice |

One habit: the same chance p of riding fast in both states, p = 1/(1 + e^-theta). Current policy p = 0.2.

- v: snow 13.243, ice 11.140. Advantages: snow care -0.324, fast **+1.297**; ice care +0.779, fast **-3.114**.
- Expected visits d (step t weighted gamma^t, sum 10): snow 9.579, ice 0.421.
- J(p): 0.2 **13.24**; 0.4 15.37; best **15.79 at 0.518**; 0.6 15.54; 0.7 14.35; 0.8 11.74; 0.9 6.83; 1.0 **-2.14**.
- With a separate habit for each state the best is fast on snow, care on ice: 25.42.

*Why this world.* The true return, the surrogate, the bound and the visits are all exact and fit in one picture. The failure needs shared weights. **With separate weights for every state, exact advantages, and old visits to every state, the best surrogate step can never lose:** a state whose expected advantage would be negative is better left alone, so all expected advantages are 0 or more, and the identity then gives a gain. The page says this. Real policies are networks, so habits are shared.

No real data: only a world with an exact return can show the gap between promise and result. The page says so.

## 3. The points to settle

**3.1 One step size suits no policy.** Plain gradient on theta, exact slope, same step size:

| start p | slope | step 0.3: new p, change in J | step 1 | step 3 | step 10 |
|---|---:|---|---|---|---|
| 0.02 | 0.35 | 0.022, +0.04 | 0.028, +0.15 | 0.055, +0.62 | **0.403, +5.03** |
| 0.2 | 2.22 | 0.328, **+1.53** | 0.698, +1.14 | 0.995, **-14.79** | 1.000, -15.39 |
| 0.9 | -5.87 | 0.607, **+8.66** | 0.025, +3.62 | 0.000, +3.17 | 0.000, +3.17 |

The step that is best of these four for the first skier destroys the second.
*No way back.* From p = 0.2 with step 10 the skier is at p = 1.000 and still there after 200 updates (J -2.14): the slope carries the factor p(1 - p), now almost 0. In supervised learning a bad step leaves the data alone; here the next batch is collected by the damaged policy.
*Fair statement on the page:* step 0.3 does settle at 0.518 from all three starts. It needs 13 updates from 0.02 to pass 0.45, step 0.1 needs 36, step 1 jumps to 0.80. The complaint is not "a fixed step always fails" but "the safe size depends on where you are, and you learn it afterwards".
*Same with an amount.* Moving the mean of a Gaussian policy by 0.1 is a KL of 0.005 at spread 1, 0.5 at spread 0.1, 50 at spread 0.01 (shift^2/(2 sigma^2)). As a policy grows sure, the same weight step becomes a bigger change. (KL is named here only as "a measure of how different two sets of choices are"; section 5 defines it on the example.)

**3.2 Performance difference identity.**
J(new) - J(old) = sum_s d_new(s) sum_a pi_new(a given s) A_old(s, a).
*Proof on the page, three lines:* the average of R + gamma v_old(S') - v_old(S) given S and A is A_old; add these up along a walk of the *new* policy with weights gamma^t; the v_old terms cancel in pairs and leave -v_old(S_0). Conditions: both policies in the same world, same start, bounded rewards, gamma below 1 (or episodes ending for sure in finite average time).
*Plain reading:* score the new skier's choices with the old skier's opinion of them, at the places the *new* skier reaches.

| new p | expected advantage on snow, ice | new visits | identity | J(new) - J(old) | surrogate (old visits) |
|---|---|---|---:|---:|---:|
| 0.26 | 0.097, -0.234 | 9.42, 0.58 | 0.782 | 0.782 | 0.834 |
| 0.5 | 0.486, -1.168 | 8.59, 1.41 | 2.538 | 2.538 | 4.169 |
| 0.8 | 0.973, -2.336 | 6.60, 3.40 | -1.507 | -1.507 | 8.338 |
| 1.0 | 1.297, -3.114 | 3.57, 6.43 | **-15.386** | **-15.386** | **+11.117** |

**3.3 The surrogate.** L(new) = J(old) + sum_s d_old(s) sum_a pi_new(a given s) A_old(s, a). The only change is d_old for d_new, and that is why it can be measured: we have no walks of the new policy.
*Leaves out:* that riding fast brings more ice. At p = 1 the surrogate still counts 0.42 visits to ice; there are 6.43.
*Keeps:* value and slope at the old policy (row 12's theorem: the visits add no slope). In p the surrogate is the straight line that touches the true curve.
*From samples:* average of ratio_t x hat A_t over old steps, ratio_t = pi_new/pi_old. The slope at the old weights is the usual policy gradient. Like most code, ours counts all steps equally and drops gamma^t.
*Also left out in practice:* the error of hat A_t. The theorem assumes exact advantages.

**3.4 The bound, derived.** Let TV(s) = half the summed absolute change of the choices in s, and Abar(s) the expected advantage of the new choices.
1. The gap is |sum_s (d_new - d_old) Abar| <= (sum_s |d_new - d_old|) max_s |Abar(s)|.
2. Visits cannot move much if choices do not: sum_s |d_new - d_old| <= 2 gamma/(1 - gamma) x sum_s d_old(s) TV(s). (From d_new - d_old = gamma (I - gamma P_new^T)^-1 (P_new - P_old)^T d_old.)

So J(new) >= L(new) - 2 gamma Abar_max/(1 - gamma)^2 x (average TV over old visits). This is the form in the CPO paper (their corollary 1), an **average** over old visits.
3. Since the old policy's own expected advantage is 0, Abar_max <= 2 TV_max A_max. With average TV <= TV_max: J(new) >= L(new) - 4 gamma A_max/(1 - gamma)^2 x TV_max^2, TRPO's theorem 1. With TV^2 <= KL: C = 4 gamma A_max/(1 - gamma)^2 times the largest KL. (Pinsker gives TV^2 <= KL/2, so C may be halved; the paper uses the weaker form.)

*Why improvement follows:* the lower curve touches J at the old policy, so its highest point cannot be below J(old). Each update has this property, so the return never falls. This is minorise-maximise (EM is the same pattern; one sentence).
*Conditions, listed once:* same start and world, gamma below 1, **exact** advantages, **exact** maximisation of the lower curve, KL in **every** state. Monotone does not mean best: with shared weights it can stop at a point that is not the best.

**3.5 How loose, in numbers** (old p 0.2, A_max 3.114, C = **1,121**):

| new p | true gap L - J | step 1 | after step 2 | theorem 1 (TV) | with KL |
|---|---:|---:|---:|---:|---:|
| 0.26 | 0.051 | 0.073 | 2.52 | 4.04 | 11.1 |
| 0.5 | 1.63 | 2.30 | 63.1 | 100.9 | 216 |

Step 1 is nearly tight. Step 2 costs a factor of about 30: it allows a world in which one different choice sends you somewhere else for good, while the ice lets this skier back.
The best guaranteed move is from 0.2000 to **0.2020**: promised gain 0.014, real gain 0.028. Repeating it takes **242 exact updates** to reach p = 0.5. A limit of average KL 0.01 takes 5 quadratic steps, or 6 with the strict check of 3.7.
With gamma 0.99 and the same A_max the constant is 110 times larger: gamma/(1 - gamma)^2 is 9,900 against 90.

**3.6 From bound to budget.** Two swaps:
(a) *Penalty to limit.* Maximise L subject to KL <= delta_KL. The constant from the theory gives tiny steps, a hand-chosen penalty is hard to set for every problem, and a limit in KL has the same meaning for every policy.
(b) *Every state to the average.* One limit per state cannot be handled, so average over visited states.

| Free habit per state, limit 0.05 | snow | ice | change in J |
|---|---:|---:|---:|
| right advantages, average limit | 0.342 | 0.083 | +2.45 |
| right advantages, limit in every state | 0.344 | 0.095 | +2.44 |
| **sign wrong on ice**, average limit | 0.329 | **0.547** | **+0.46** |
| sign wrong on ice, limit in every state | 0.344 | 0.344 | +1.68 |

An average spends little on ice (4% of visits), so the policy may change most exactly where the evidence is thinnest. With right advantages the swap costs nothing here. In 50 steps drawn by these visits the chance of seeing no ice at all is 12%.
Worst case inside the budget 0.05: average limit -3.81, limit everywhere -1.79.

*What is still guaranteed.* The average form of 3.4 with TV <= sqrt(KL/2): J(new) - J(old) >= -sqrt(2 delta_KL) gamma Abar_max/(1 - gamma)^2 for the **exact** solution (CPO, proposition 1). So it is a limit on the loss, no longer a promise of no loss. Size with delta_KL 0.01 and gamma 0.99: 1,400 x Abar_max, 14 times the largest value 100 x Abar_max could stand for. True, and no comfort.
So "TRPO guarantees improvement" is false for the algorithm people run, although one library page still says it.
*Order:* KL(old || new), as in the paper: average under the old choices, which we have. CPO writes the other order; both bounds hold because TV has no order.
*Evidence on the swap:* the authors ran the every-state form on cart-pole only: it learned somewhat more slowly.

**3.7 The quadratic step, then the real check.** Near the old weights L is linear with slope g; the average KL has value 0 and slope 0, so its first term is 1/2 step^T F step, F the Fisher matrix averaged over visited states. Maximise g^T step on that ellipse:
step = sqrt(2 delta_KL/(g^T F^-1 g)) F^-1 g. (Short derivation with one multiplier; link.) It does not change if all advantages are multiplied by a constant, because the root divides the size out: one sentence, checked.

*Two weights, by hand.* w1 = general habit, w2 = extra habit on ice; both old chances 0.2, delta_KL 0.01. Share of visits 0.958 and 0.042, p(1 - p) = 0.16: F = [[0.1600, 0.00673], [0.00673, 0.00673]], g = (2.223, -0.262).

| direction, same predicted KL | new p on snow | on ice | KL snow, ice | average KL | change in J |
|---|---:|---:|---|---:|---:|
| plain g | 0.263 | **0.255** | 0.0108, 0.0083 | 0.0107 | +0.837 |
| F^-1 g | 0.257 | **0.103** | 0.0089, 0.0408 | 0.0102 | **+1.056** |

The plain direction hardly touches w2, because ice is rare and its slope small. Dividing by F asks "how much gain per change of behaviour", and w2 is cheap. Note the ice KL is four times the budget: the average at work, here for good.

*Predicted against actual KL* (one choice, one logit), actual/target:

| old chance | up, 0.01 | down, 0.01 | up, 0.1 | down, 0.1 |
|---|---:|---:|---:|---:|
| 0.5 | 1.00 | 1.00 | 0.97 | 0.97 |
| 0.2 | 1.07 | 0.93 | 1.21 | 0.79 |
| 0.05 | 1.22 | 0.83 | 1.89 | 0.58 |
| 0.01 | **1.67** | 0.66 | **5.89** | 0.35 |

So the parabola is worst when a rare action becomes common.
*Search:* try the full step, then 0.8, 0.64, ... of it. Keep the first that has actual KL within the limit **and** a surrogate above its old value. If ten fail, put the old weights back. Trace, old chance 0.05, limit 0.05: KL 0.0788 no, 0.0460 yes, new chance 0.144.
*Why the second test:* a Gaussian policy with spread 1 aims at 0 and has mean 0.05, reward -(a^2). The step of 0.141 has the right KL and lands at -0.091, further away. Fractions 1 and 0.8 are refused; 0.64 passes (-0.041).
*What the search cannot see:* it tests the surrogate, not the return. From p = 0.47 with limit 0.05: new p 0.626, actual KL 0.0498, surrogate +0.47, true return **-0.38**. Both tests pass.
*A strict limit has a price:* in the two-weight run the first proposal has KL 0.0102 against 0.01 and is cut to 0.0065. OpenAI Baselines accepts up to 1.5 times the limit; Spinning Up and SB3-contrib do not.
*It limits recovery too:* from p = 0.9, limit 0.01 needs 8 updates to reach 0.5; the plain step 0.3 got to 0.61 in one. And at the top it never quite rests: it swings between 0.47 and 0.54, because the budget does not shrink.
*Deeper, coordinates:* chance 0.05, limit 0.05, upward: stepping in the chance itself gives 0.119 (actual KL 0.57 of target), in the logit 0.183 (1.58). Same direction for tiny steps, different ends. Checking the actual KL makes both safe; it does not make them equal.

**3.8 With a network.** 4,806 weights (the paper's hopper) would need a table of 23 million numbers. Conjugate gradient needs only F times a vector: differentiate (slope of KL) . vector. Ten rounds, as in the paper and the code.
- *Damping:* (F + c_damp I) replaces F, because F is singular when a policy is sure or a weight does nothing. (In the two-weight run without damping F became singular after the policy grew sure; with 1e-4 it went on to 25.42.)
- *Consequence, measured:* code puts the *damped* matrix under the root, so predicted true KL is below the target. In the CartPole pilot with c_damp 0.1 the predicted KL was about 70% of the target and actual KL a little below that, so the search almost never had to shorten a step.
- *Which Fisher:* the slope of the slope of the KL averages over all actions of the policy, not only the drawn ones, and needs no reward. The paper found both forms similar in learning.
- *Cheaper:* F from a tenth of the steps (paper), every fifth step (Baselines).
- *Order of work:* advantages with the old critic, policy step, then critic.
- *Vine* (several actions tried from one saved state): one sentence; needs a simulator that can be reset.

**3.9 Settings in released code** (read 24 December 2026)

| | limit | damping | rounds | shrink | tries | accepted KL |
|---|---:|---:|---:|---:|---:|---|
| Paper, all tasks | 0.01 | not stated in the parts read | 10 | "exponentially" | - | limit |
| OpenAI Baselines | 0.001 | 0.01 | 10 | 0.5 | 10 | 1.5 x limit |
| Spinning Up | 0.01 | 0.1 | 10 | 0.8 | 10 | limit |
| SB3-contrib | 0.01 | 0.1 | 15 | 0.8 | 10 | below limit |

Spinning Up uses KL(old || new) for discrete actions and KL(new || old) for Gaussian ones. **Read through a page reader: open the file again and pin a version before writing any of this table.**

**3.10 Where it stands.** The paper: with delta_KL 0.01 on every task, TRPO learned hopping and walking where the natural gradient with a tuned fixed step did not (five runs each); on Atari one run per game and mixed results. Engstrom and others: TRPO holds its mean KL limit nearly by construction, and code-level extras explain more of PPO's lead than the choice between the two steps. Shani and others: a tabular version with a suitable step does reach the best policy; that is a different, analysed algorithm. Costs: extra gradient passes, awkward with shared policy and value layers or dropout, old data thrown away after one update. Then PPO.

## 4. Concept ladder

C = first-pass route, D = deeper and visible.

| # | Section | Needs | Adds | Question that leads on |
|---|---|---|---|---|
| 1 C | One step, three skiers | policy gradient | the world, J(p), table 3.1, no way back, Gaussian case | Could we know what a new policy earns before trying it? |
| 2 C | What the new policy earns | A_old, visits | identity, three-line proof, check table | It needs visits we have not made |
| 3 C | The best guess from old data | 2 | surrogate, tangent picture, ratio form, lab A | How wrong can it be? |
| 4 C, end D | A floor under the truth | 3 | TV; the lower curve and why its top is safe; D: derivation, conditions, looseness table | The safe step is 0.002. What do people do instead? |
| 5 C | A budget for change | 4 | KL on the example, limit for penalty, average for every state, what is given up, lab B | How do we find the best step inside the budget? |
| 6 C | A line on an ellipse | 5, Fisher recalled | the step, two weights by hand, plain against F^-1 g | It was computed from a parabola. Is it true? |
| 7 C, end D | Check before you keep it | 6 | actual KL, two tests, restore, what the tests miss, lab C; D: coordinates | How is this done with thousands of weights? |
| 8 C | The whole update for a network | 6, 7, GAE | F times a vector, conjugate gradient recalled, damping, full program, library map | Does it hold its limit, and does that help? |
| 9 C | Our CartPole, measured | 8 | runs below; reading a log | |
| 10 D | What was proved, what was found | 4, 9 | 3.10, released settings | |
| 11 C | When to use it, what goes wrong | all | symptom, check, repair | PPO, SAC, safe RL (planned) |
| 12 | Practice, further learning, references, readiness, recap | | | |

**Misconceptions met:** a small step in the weights is a small step in behaviour (1); the surrogate is the return (3); "guaranteed improvement" holds for the algorithm people run (5); an average limit limits every state (5); the computed step meets the limit (7); passing both tests means the policy got better (7); damping only helps the solver (8).

## 5. Drawings and labs

No green. Snow blue, ice white with a dashed edge and always labelled; true return solid, surrogate dashed, lower bound dotted; signs printed. Labels at least 12 px at 390 px with a 32 px font; wide drawings stack.

1. The slope: snow, ice, four labelled arrows with rewards and chances (1).
2. Three starts on the hill J(p), each with the same step size, landing points marked (1).
3. Two walks side by side, old and new skier, visits as counted footprints; the old opinion written on each choice (2).
4. **The canonical picture:** true curve, tangent surrogate, lower curve touching at the old policy, its top marked; second panel zoomed to 0.198 to 0.206, because the lower curve is invisible at full size; the caption says so (3, 4).
5. Bars: visits counted by the surrogate against real visits at p = 1 (3).
6. The gap as a chain of growing bars on a log scale: true, step 1, step 2, TV, KL (4, deeper).
7. Budget shared between two states: thin column (ice) and wide column (snow), equal area for equal average (5).
8. The plane of the two weights: slope arrow, ellipse, both directions, landing points; beside it the same points in the plane of the two chances (6).
9. Parabola against actual KL with the tried steps as ticks (7, lab C).
10. The update as a loop: rollout, advantages, g, F times vector, step, two tests, keep or restore, critic (8).
11. Every run as a thin line; target, predicted and actual KL per update (9).

| Lab | Question | Controls | Shows | Contrast and null case |
|---|---|---|---|---|
| A, section 3 (main) | How far can old data see? | old p, new p | true curve, surrogate line, visits to ice counted and real, both gains | far to the right the signs differ; new = old gives gap 0 |
| B, section 5 | Where does an average budget let the policy change? | budget 0.001 to 0.1; right or wrong sign on ice; average or every state | the two allowed regions in the plane of chances, chosen point, KL in each state, change in J | right sign: both limits nearly agree; wrong sign: they part |
| C, section 7 | When does the parabola mislead, and what does the search do? | old chance, budget, up or down | parabola, actual KL, tried steps, the kept one | at 0.5 the first try passes for every budget (checked 0.01 to 0.5: actual/target 1.00 to 0.87) |

Exact calculations in the page, compared with Python on every control value. No predictions asked. In lab B "best point" is found on a fine grid of the budget split; state the grid.

## 6. Programmes and runs

Folder `public/learn-code/trpo/`, one thread fixed before import, README.md, data-provenance.md, saved outputs, per-run results.

| File | Does | Time |
|---|---|---|
| `snow_ice.py` | world with reset/step and exact v, q, A, visits; self-tests (hand-traced step, visits sum to 10) | under 1 s |
| `identity_and_bound.py` | tables 3.1, 3.2, 3.5, 3.6; the 242 updates | seconds |
| `two_weight_step.py` | 3.7 by hand and by NumPy, conjugate gradient in two rounds, search | under 1 s |
| `cartpole_env.py` | vector CartPole from Gymnasium's documented equations; hand-checked step; two flags | seconds |
| `trpo.py` | from scratch in torch: rollout, GAE, F times vector by double differentiation, conjugate gradient, search with restore, critic; discrete and Gaussian policy | about 6 to 10 s per run |
| `test_trpo.py` | F times vector against an explicit matrix on a tiny network and against finite differences; F equals the average outer product of scores under the policy; solver residual; scaling all advantages leaves the step unchanged; failed search restores the exact weights; KL order; cuts and ends in the targets, wrong versions must fail | seconds |
| `compare.py` | runs below, one arm per call | see below |

**Library route.** SB3-contrib `TRPO("MlpPolicy", env, target_kl=0.01)`: argument map, labelled "not run here". It supports discrete and continuous actions, not recurrent policies. TorchRL 0.15's list of losses has no TRPO entry. `torch.autograd.grad` twice is run here.

**Pilot (one seed, 10 updates of 2,048 steps; design evidence only, not for the page).** Median actual KL per update: plain step 0.3, 0.0005; plain step 10, 1.70 (largest 5.8); TRPO limit 0.1, 0.066 (largest 0.091); limit 1, 0.45. Evaluation return at the end: 397, 134, 500, 295. A first 50-update run: TRPO 0.01 reached 500 by update 15, plain step 1 also reached 500, with one update of KL 0.16. **So on this easy task a well-chosen plain step does as well; the page must say that.** The search shortened almost no step (0.1 cuts per update at most), so a "with and without search" comparison here would show nothing. It is dropped; the search is taught on exact cases, and the count of shortened steps is printed.

**Question for the final runs:** how wide is the range of settings that works, and what KL does each setting really cause?
**Fixed now.** Two networks 4-32-32-2 (tanh); 8 environments x 256 steps, 20 updates; gamma 0.99, lambda 0.97, advantages normalised, c_damp 0.1, 10 rounds, shrink 0.8. Identical rollouts, critic and steps in both arms. TRPO limits 0.001, 0.01, 0.1, 1; plain steps 0.1, 0.3, 1, 3, 10. Every setting is shown on 10 seeds (0 to 9). Then the best setting of each arm by mean evaluation return over updates is run on 20 fresh seeds (100 to 119) and compared once, with a bootstrap interval of the difference over runs. Extra: limit 0.01 with c_damp 0.001 on the same 10 seeds, for predicted and actual KL.
Scores: evaluation return, exploration off, 20 episodes, after updates 5, 10, 15, 20; training return beside it. Floors: random policy; the hand rule "push towards the side the pole leans and turns" (tune its two numbers on separate starts); ceiling 500.
Reported for each update: target, predicted and actual KL on the batch, and actual KL on states collected by the *next* policy.
Time: about 100 + 10 + 40 runs, 5 to 9 s each, about 13 to 20 minutes, through heavy.sh, one arm per call. If the first arm shows more than 8 s per run, evaluation is reduced to updates 10 and 20 for **all** arms before any score is read.
A plain step has no claim to be "vanilla policy gradient at its best" (no Adam, no falling step). The page says so. The factor-of-10 grid of limits against the factor-of-3 grid of steps is stated beside the figure: count the width in factors, not in number of settings.

## 7. Practice (new situations; checked by brute force)

1. A help desk with three kinds of call. Given old visits, new visits, old advantages and new chances: true change, surrogate change, and which kind of call causes the difference.
2. A Gaussian policy with weights for mean and log spread: spread 0.5, F = diag(4, 2), g = (2, 1), limit 0.03. Find the step and its actual KL in **both** orders. Would each be accepted?
3. The surrogate promises 0.5. With gamma 0.95 and Abar_max 0.4, which average KL makes the floor zero? What does that say about using the floor to choose a step?
4. Diagnose an update with three faults: the KL test uses the predicted value, the old choices are recomputed after the weights moved, a failed search leaves the last try in place. For each, a test that would have found it.
5. Extend `trpo.py` to a policy with two independent choices; say how KL and F change; check F times vector.
6. Four log lines (target, predicted, actual KL, surrogate gain, return before and after): name the likely event in each, and one that cannot be decided from the line.

Answers for the author only. 2: step (0.1, 0.1); KL(old || new) = 0.0257, accepted; KL(new || old) = 0.0307, refused. 3: 5.4 x 10^-6.
Leak check: 3.6 mentions both orders in words only, never with a case in which they decide differently. Practice 4's third fault is close to outcome 7: the body states the rule, the task asks for the test. Practice 1's numbers are chosen in stage 2 so that the signs do **not** differ, unlike the body.

## 8. Terms and symbols for rl-terms.md

| Symbol or term | Meaning |
|---|---|
| pi_old, pi_new; A_old, d_old | the policy that collected the data and the candidate; its advantage and visits |
| d(s) | row 12's visits, not normalised (sums to 1/(1 - gamma)). *Share of visits* is d divided by its sum. TRPO's paper writes rho, a ratio in this module; the CPO paper normalises |
| L(new) | surrogate, including J(old). In words "surrogate gain" for L(new) - J(old) |
| Abar(s), Abar_max, A_max | expected advantage of the new choices in s; its largest size; largest size of A_old. Papers write epsilon |
| TV(s); C | total variation of the choices in s; penalty constant (this lesson only) |
| delta_KL; `max_kl` | limit on the average KL. Papers write delta, which is the TD error here. **Row 15 needs the same symbol** |
| F, g | Fisher matrix averaged over visited states; slope of the surrogate |
| c_damp | damping. `shrink`: factor in the search; papers write alpha |
| predicted KL / actual KL | 1/2 step^T F step, without damping / measured between the two policies |
| ratio_t | as fixed in rl-terms.md |

World taken: snow and ice. For practice: help desk. Our CartPole file should be byte-equal to row 12's and row 15's; whoever builds first owns it and the others test equality.

## 9. Claim ledger (all read 24 December 2026)

| Claim | Source and what was read |
|---|---|
| Identity, surrogate, theorem 1, algorithm 1, limit for penalty, average for largest, sampling, vine, practical steps, experiments, tables 1 to 3, lemma 1 and first proof (to lemma 3), appendix C | Schulman and others, arXiv 1502.05477**v5**, sections 1 to 9, appendices A (part), C, E. Second proof (appendix B) not read |
| Lemma 6.1, theorem 4.1, mixture update | Kakade and Langford, ICML 2002, page images of sections 4.1, 5 and 6 |
| Average-TV bound (corollary 1), KL form (corollary 3), proposition 1 | Achiam and others, arXiv 1705.10528, section 5. Their supplement not read; our derivation in 3.4 is written out and checked by number |
| Natural gradient for policies, Fisher weighted by visited states, step towards the greedy action | Kakade, NIPS 2001, sections 1 to 4 |
| Identity in current notation | Agarwal and others, arXiv 1908.00261v5, lemma 3.2 |
| TRPO holds the mean KL; code-level extras | Engstrom and others, arXiv 2005.12729, sections 1 to 5 |
| Tabular convergence of an adaptive variant; TRPO called heuristic | Shani and others, arXiv 1909.02769v2, abstract and introduction |
| Code behaviour | OpenAI Baselines `trpo_mpi.py`, Spinning Up `trpo.py` and `core.py`, SB3-contrib `trpo.py`, all on master and all through a page reader. Reread and pin |
| Library page calls it "guaranteed monotonic improvement"; supported spaces | SB3-contrib documentation, TRPO page, through a page reader |
| CartPole constants, update order, limits | Gymnasium documentation page and `cartpole.py` (main), through a page reader |
| Teaching treatments compared | Spinning Up TRPO page (through a page reader); Berkeley CS285 lecture 9 slides, text only (now introduces PPO through ratios before the theory) |

**Order chosen against the usual treatment.** Most start from the bound. We start from a step that ruins a policy, because the bound answers a question the reader must first have.
**Not read:** Pirotta and others 2013; Peters and others 2010; Neu and others 2017. Named only through the papers above, or not at all.
**Left out:** REPS, K-FAC for policies (one link to the published lesson), max-KL algorithms, continuous-state measure theory.

## 10. Opening bridge and ending links

Bridge: GAE gives a good direction; it does not say how far. Ending: PPO (planned), clipping instead of a second-order step; Safe RL (planned), a cost beside the KL limit; Offline RL (planned), staying near the data for good; RLHF (published), where KL to a fixed reference model is a different use of the same measure.

## 11. Open points for the design reviewer

1. `delta_KL` and normalisation of d: please fix for rows 14 and 15.
2. CartPole is now used by rows 12, 14 and 15 with different questions. Ours is settings against KL. If row 15 compares TRPO with PPO it could ship our `trpo.py`.
3. Two prerequisites are planned lessons; Second-Order Methods is proposed as a recorded prerequisite and is published.

## 12. Stage 2: how each required change was resolved (24 December 2026)

Where this section differs from sections 1 to 11, this section wins.

1. **CartPole is row 7's file.** The folder ships a byte copy of `public/learn-code/rl-contracts/cartpole.py`; `test_trpo.py` compares the two files when both are present, and repeats the hand-traced step. Its `CartPoleBatch` already plays many copies, so no wrapper is needed.
2. **"Works" fixed before any run of the final program.**
   - A *run* works if its evaluation return after update 20 (20 episodes, exploration off) is at least **475**, the reward threshold Gymnasium lists for CartPole-v1. A *setting* works if at least **8 of 10** runs work. A run that does not work is counted as a failed run.
   - KL grows with the square of the step, so a factor of 10 in the limit is a factor of about 3.16 in the length of the step. The two grids are therefore spaced alike in step length: limits 0.001, 0.01, 0.1, 1; plain steps 0.1, 0.316, 1, 3.16, 10. Widths are compared in step length.
   - If the smallest or largest setting of an arm works, that side is extended by one more grid point at a time until it fails. If that is not possible in the time, the page writes "at least a factor of ...".
   - Then the setting of each arm with the highest interquartile mean of "average of the four evaluation returns" (updates 5, 10, 15, 20) runs once on 20 fresh seeds (100 to 119). Main number: that same average, IQM per arm and the 95% bootstrap interval of the difference over runs. Second number: runs that work.
   - What it cannot show: the arms differ in direction **and** in how the length is chosen **and** in the check, so no single cause may be named.
3. **Reporting** by rl-terms.md, Round 3: IQM, interval of the difference, every run drawn, failed runs counted, training and evaluation return named, random policy, hand rule and ceiling as references.
4. **"The same rollout settings"**, since the data differ after the first update.
5. **Symbols:** d_pi, d_old, d_new; c_pen for the penalty constant; "share of visits" in words; delta_KL and `max_kl`; ended, cut, ran out.
6. **"No way back"** is the lock-in of row 12, recalled in one sentence with a link; the page keeps its number and the new point (the next data come from the damaged policy).
7. **Queue:** small.sh, split by seed, one thread.

### Results and later decisions (24 December 2026)

- **Grid.** 10 runs each. Works: plain 1 (8/10); TRPO 0.001 (9), 0.01 (10), 0.1 (8). Fails: plain 0.1 (2), 0.316 (4), 3.16 (5), 10 (3); TRPO 1 (3). TRPO's smallest limit worked, so 0.0001 was added by the fixed rule and failed (4/10).
- **Final.** Chosen by the fixed rule: plain 1 and TRPO 0.01, seeds 100 to 119. IQM of the mean of four evaluations 268.5 and 475.1; difference 206.6, 95% interval 147.8 to 250.1; runs that work 7/20 and 19/20. The plain setting fell from 8/10 to 7/20; the page explains this as partly luck of selection.
- **Four evaluations per run kept.** The 8-second rule of the design would have cut them; the decision was taken before any score of the comparison had been read. Seed 0 of TRPO 0.01 had been seen, because `trpo.py` prints it.
- **Computing.** 150 runs of about 10 to 18 processor seconds each, about 35 minutes in all, above the brief's guide of 20 minutes.
- **After the design:** `runs-summary.json` feeds the drawings; the drawing of runs has a third part for the fresh runs.
