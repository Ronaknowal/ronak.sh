# SAC (Soft Actor-Critic) & Maximum Entropy RL: design (stage 1)

Status: **Built 24 December 2026.** Sections 1 to 7 are the design as reviewed; section 8 holds the changes and wins where they differ; section 14 holds the results and what changed while building. Where the old text says "price", the page says "temperature". Topic id `sac-soft-actor-critic-maximum-entropy-rl`, row 17. Files `sac`, port 7517, build folder dist-sac, CSS prefix `sac-`. The catalogue holds a title only and there is no topic note, so scope comes from row 17 of rl-brief.md and the research here. Author record, not an independent review.
Pilot code: `<scratchpad>/sac/pilots/`: `supper.py`, `more.py`, `squash.py`, `actor.py`, `critics.py`, `temp.py`, `prac.py` (exact or simulated), `many_sac.py` (networks, built on row 16's `many_td3.py`). Python 3.12, NumPy, SciPy, torch 2.6, processor, one thread.

## 1. Learner, question, scope

**Reader.** Knows the Bellman equations and backups (1, 2), replay and slow copies (10), random policies, the score and the entropy bonus in a loss (12), the deterministic actor, tanh and the smaller of two critics (16).

**Opening (plain visible paragraph, before section 1).** A cook can make a soufflé or a stew. The soufflé tastes a little better, but at each step only one of four moves saves it. With the stew, any of the four moves will do. A normal learner is told "make the best supper", and always picks the soufflé. Now tell the cook: "make a good supper, **and** keep your choices open while you cook". What should the cook choose now? And once the stew is ready, will this cook ever stop stirring and serve it?

Answered in section 1 (the stew, once open choices count for enough), section 4 (only if stirring on costs more than its open choices are worth), and in one plain sentence near the end.

**Main idea.** Pay the policy for its randomness at every step, now and later. The best policy then has a simple form: each action in proportion to e^(value/temperature). SAC learns this with networks for actions that are amounts. The price: it solves a slightly different task, and the temperature says how different.

**Outcomes.** The reader can
1. say what changes when entropy is part of the return, not only a term in the loss, with a case where the two choose differently;
2. compute a soft value and the best soft policy for one state, and derive both;
3. measure what the best soft policy loses in ordinary return, and give a bound;
4. treat ends and cuts correctly when entropy is in the target, and say when the bonus keeps a task from ending;
5. compute the log-probability of a squashed Gaussian action, check it, and write it so that it does not fail far out;
6. write the actor's step through the drawn action, and say what a Gaussian actor cannot represent;
7. write one full SAC update, and say how it differs from TD3's and between the two papers, their code and a library;
8. explain the temperature's own update: constraint, sign, target, units, and how it fails;
9. compare runs with fair settings and accept "not settled".

**Title** kept. **Prerequisites** (exact titles; the catalogue records none): Value Iteration & Policy Iteration (planned); Policy Gradient Methods (REINFORCE, A2C) (planned); DDPG, TD3 & Continuous Action Spaces (planned); Entropy, Cross-Entropy & KL Divergence (published). Recalled and linked: RL Environment Contracts, Termination & Evaluation (planned); VAE & ELBO (published, pathwise gradient); Normalizing Flows (RealNVP, Glow, Neural ODE) (published, change of variables); Convex Duality & Lagrangian Methods (KKT Conditions) (published).
**First-pass route:** sections 1, 2, 4 to 9, 11, 12. Deeper and visible: 3's bound, the end of 5 (peak against centre), the end of 6 (estimators compared), 10.

### Overlap decisions

| Neighbour | Read | Decision |
|---|---|---|
| DDPG & TD3 (16) | design, review, `rooms.py`, `many_td3.py`, `compare.py` | Owns the deterministic actor, tanh and saturation, scaling, noise from outside, the critic climbed by the actor, the smaller of two, delay, smoothing. One sentence each. New here: a random actor, the smaller of two **in the actor's loss too**, entropy inside the target |
| Policy Gradient (12) | design, review | Owns the score, the Gaussian policy without squashing, and the entropy bonus as a loss term with its lock-in table and its end point e^(r/c_ent) for **one** decision. We recall that end point in one sentence and start where it stops: several decisions |
| PPO (15) | design (first two thirds), review | One link: an algorithm that must throw its data away |
| DQN & Rainbow (10) | design, review | Replay and slow copies recalled |
| Value & policy iteration (2) | terms and decisions in rl-terms.md | Contraction and the improvement argument recalled; we show only the line that changes |
| RL Contracts (7) | rules, reward-constant parts | Its two masks and its finding on constants are used, not re-derived |
| Entropy, Cross-Entropy & KL (published) | headings, note on maximum entropy | Entropy of a density and its sign were not found there by search: taught here in place |
| VAE (published) | section on the pathwise gradient | Owns the comparison of the two estimators. We use the path and give one small table |
| Normalizing Flows (published) | change of variables | Owns the general rule. We use the one-number case |
| Energy-based models (published) | not opened | One link at e^(q/temperature); open in stage 2 before writing the sentence |
| Safe RL (31), Imitation & inverse RL (26), Representation learning (21) | no designs used | Links: a multiplier for a cost limit; maximum-entropy models of demonstrations; SAC with pictures |

## 2. Worlds

### A. Supper (new, invented; the page says so). Sections 1 to 3
States: menu, soufflé 1, soufflé 2, stew 1, stew 2. At the menu two actions. In every other state four. Each step costs 1. Soufflé: one of the four moves goes on, the other three ruin it and end the evening with nothing more. Served after the second step it brings 10. Stew: all four moves are fine; served it brings 9. gamma = 0.9. Every evening ends by itself (terminated) after at most three steps.
Best ordinary values: menu **5.39**; soufflé 1 and 2: 7.1, 9; stew 1 and 2: 6.2, 8. The ordinary cook always takes the soufflé (5.39 against 4.58).

### B. The pot. Section 4
One state, four actions: serve (+1, ends) or one of three ways to stir on (-0.2 each, back to the pot).

### C. One amount of salt. Sections 5 to 7
One decision, a in [-1, 1], exact value q(a) = 1 - 2 (a - 0.3)^2. A second form with two humps (at 0.6 worth 1, at -0.6 worth 0.9, width 0.2) for "one hump only".

### D. A sharp and a flat state. Section 8
Two states met equally often, best amount 0 in both; a mistake costs 25 a^2 in the sharp one and 0.25 a^2 in the flat one. Plain Gaussian policy, no squashing, so every number is exact by hand.

### E. Shared worlds. Section 11
Row 16's four rooms (`rooms.py`, tested copy) and row 7's Pendulum (`pendulum.py`, tested copy).

No real data: a soft value can be checked only where the truth can be computed. The page says so.

## 3. The points to settle

**3.1 What the entropy in the reward changes.** Objective: sum over t of gamma^t (R_{t+1} + tau_ent H(pi(. given S_t))).
Convention, fixed once: q^soft(s, a) counts the entropy of all *later* states, not of the state where a is chosen; v^soft counts it. (Spinning Up and both papers do the same; some texts do not.)

| Cook | temperature 0.5: chance of soufflé | ordinary return | soft return |
|---|---:|---:|---:|
| best ordinary | 1 | **5.390** | 5.390 |
| random "now": e^(q_*/tau_ent), from ordinary values | 0.835 | 5.256 | 5.676 |
| best soft | **0.321** | 4.840 | **5.959** |

The second cook is paid for a random choice here and does not know that the stew leaves more choices later. The third does. That is the difference between an entropy term at each choice and entropy inside the return.
The best soft cook changes sides at tau_ent = 0.9/(1.9 log 4) = **0.342**, by hand: the soufflé path is worth 7.1 (its random choices are almost gone at this temperature), the stew path 6.2 + 1.9 tau_ent log 4.
Below 0.342 it still mixes: at 0.1 the soufflé has chance 0.997.

**3.2 The soft Bellman operator, derived.** One state, values q(a). Maximise sum pi(a) (q(a) - tau_ent log pi(a)).
Put V = tau_ent log sum_a e^(q(a)/tau_ent) and p(a) = e^((q(a) - V)/tau_ent), which sums to 1. Then the thing to maximise equals **V - tau_ent KL(pi || p)**. KL is at least 0 and is 0 only at pi = p. So the best policy is p and the best value is V. No derivative needed.
*Hand:* q = 3, 2, 0, tau_ent = 1: V = **3.349**, chances 0.705, 0.259, 0.035. The policy 0.5, 0.3, 0.2 gets 3.130 = 3.349 - 0.219.
- B^soft_pi Q(s,a) = E[R + gamma (1 - terminated) sum_a' pi(a')(Q(S',a') - tau_ent log pi(a'))].
- B^soft_* Q(s,a) = E[R + gamma (1 - terminated) tau_ent log sum_a' e^(Q(S',a')/tau_ent)].
*Contraction:* the soft maximum moves by at most the largest change of its inputs, as the maximum does (its slopes are the chances p, which sum to 1). So row 2's argument holds word for word, with gamma. Conditions: gamma below 1, bounded rewards, finite action sets. For amounts one also needs the integral to be finite and entropy bounded above, which a bounded action range gives.
*Table by backward steps at tau_ent 0.5:* stew 2: 8 + 0.5 log 4 = 8.693; stew 1: -1 + 0.9 x 8.693 = 6.824, plus 0.693 = 7.517; menu: 5.390 and 5.765, soft maximum **5.959**, chances 0.321 and 0.679.
*Soft policy iteration* from an even policy: soft value of the menu 2.813, 5.765, 5.944, 5.959, 5.959. Two honest points: after round 1 the soufflé's chance is **0.000**, although it ends at 0.321, because its value was measured under a clumsy policy; and the soft value never falls, while nothing is promised about the ordinary one. Conditions of the papers' theorem: finite actions, exact evaluation, policies kept inside one fixed family.
*Names.* The bonus counts action **labels**. Give each stew step 1, 2, 4 or 8 names for the same act: chance of soufflé 0.835, 0.607, 0.321, 0.126. Duplicate buttons change the best soft policy; they never change the ordinary one.

**3.3 What it costs.** (D for the bound.)

| tau_ent | ordinary return of the best soft policy | loss | general bound |
|---:|---:|---:|---:|
| 0.1 | 5.387 | 0.003 | 1.39 |
| 0.2 | 5.263 | 0.127 | 2.77 |
| 0.5 | 4.840 | 0.550 | 6.93 |
| 1 | 4.719 | 0.671 | 13.86 |
| 2 | 4.619 | 0.771 | 27.73 |

Bound: 0 <= v_* - v_(best soft) <= tau_ent log K/(1 - gamma) (Geist and others, theorem 2, with entropy between 0 and log K; the substitution is ours). Proof in two lines: the soft policy wins on the soft score, and the bonus lies between 0 and the bound. It is loose here, because the evening is short. As tau_ent goes to 0 the loss goes to 0.
*Why pay at all?* Reasons with evidence of different strength: smoother learning and exploration (reported by the authors' experiments, below); keeping several good ways open (exact in a table, **not** for a Gaussian actor, 3.6); robustness (Eysenbach and Levine prove a bound for an altered, pessimistic reward and state that it may not hold for the usual uncertainty sets). Not: "a random policy is needed to be best". With full sight some deterministic policy is best (row 1).

**3.4 At the end of an episode.** An ended episode has no later choices, so it has no later entropy: target = R + gamma (1 - terminated)(min(Q_1^-, Q_2^-) - tau_ent log pi(a' given s')). The mask stands before the **whole** bracket. A cut keeps both parts.
*By hand:* R = -1, Q 6 and 5.5, log pi 0.8, tau_ent 0.5, gamma 0.9: going on **3.59**; ended **-1**; with the entropy left outside the mask -1.36.
*So the bonus is a wage for not ending.* World B:

| tau_ent | chance to serve now | average moves | ordinary return, gamma 0.9 |
|---:|---:|---:|---:|
| 0 | 1 | 1 | 1.000 |
| 0.1 | 0.853 | 1.2 | 0.949 |
| 0.2 | 0.391 | 2.6 | 0.595 |
| 0.3 | 0.113 | 8.9 | -0.321 |
| 0.5 | 0.006 | 156 | -1.818 |

With gamma 0.99 the turn comes sooner: at 0.2 the chance to serve is 0.005 and the pot is stirred about 209 times. Null: without the three stirring actions nothing happens.
*Zero point.* Entropy acts like a constant added to every reward while the task goes on, and row 7 showed when a constant matters: never in a task without end, always possibly in one that can end. For amounts the entropy can be **negative** (3.5); then the same term is a fine for going on. Yu and others show the first effect in a chain and in BipedalWalker, and mention the second. Their repairs: leave entropy out of the critic's target and keep it in the actor's loss, or subtract its running mean. The page gives both in two sentences and says that they change the task being solved.

**3.5 Amounts: a density, its entropy, and the squash.**
*Entropy of a density* H = E[-log pi(a)]. Even over a stretch of width w it is log w: width 2: 0.693; 1: 0; 0.368: **-1**; 0.05: -3. A plain Gaussian has entropy -1 at spread 0.089. So negative means only "narrower than one unit". Change the unit and it moves: actions written in [-2, 2] in place of [-1, 1] add log 2 per action number and change nothing in the behaviour. With tau_ent 0.2 that is +0.139 reward per step.
*Squash:* u = m_theta(s) + sigma_theta(s) xi, a = a_max tanh(u). Picture for the correction: equal slices of u become thin slices of a near the edges, so the same chance is piled higher.
log pi(a) = log N(u; m, sigma) - sum over action numbers of [log a_max + log(1 - tanh^2 u)].
*Hand:* m 0.5, sigma 0.6, draw u = 1.2: a = 0.834; Gaussian log-density -1.089; 1 - a^2 = 0.305, log -1.187; log pi = **0.099**, density 1.104 (without the correction 0.337).
*Checks:* the density integrates to 1.00000 for nine pairs (m, sigma); 2,000,000 draws in 20 bars differ from it by at most 0.0034.
*Safe form:* log(1 - tanh^2 u) = 2 (log 2 - u - softplus(-2u)), three lines from cosh.

| u | exact | direct, 32-bit | direct + 0.000001 | safe form, 32-bit |
|---:|---:|---:|---:|---:|
| 3 | -4.619 | -4.619 | -4.619 | -4.619 |
| 7 | -12.614 | -12.610 | -12.348 | -12.614 |
| 8 | -14.614 | -14.556 | -13.426 | -14.614 |
| 10 | -18.614 | minus infinity | -13.816 | -18.614 |

The slope tells more: at u = 8 it should be -2.00 and is -0.65 with the small constant; at u = 10 the direct form gives "not a number", the constant gives 0, the safe form -2.00. The constant (in the first authors' code and in Stable-Baselines3) never crashes, but far out it removes the pull that brings a stuck action back. Keep u beside a: recovering u from a stored a loses digits.
*Spread and entropy, m = 0:* sigma 0.3: 0.129; 0.5: 0.500; 0.874: **0.684**, the largest there is; 1: 0.670; 2: -0.001. A larger sigma does not mean more random: beyond 0.87 the mass piles up at the two edges. The ceiling for any density on [-1, 1] is log 2 = 0.693.
*D, centre, average and peak differ:* m 1, sigma 0.5: tanh(m) 0.762, average action 0.689, highest density at 0.895. With m = 0 the density has one peak up to sigma 0.707 and two beyond (at -0.958 and 0.958 for sigma 1). Evaluation uses tanh(m_theta(s)): a convention that the first paper calls an approximation; a 2024 preprint reports gains from using the peak on four humanoid tasks, five seeds, without numbers in the text. One sentence.

**3.6 The actor's step.** The best policy e^(q/tau_ent) cannot be drawn from directly when a is an amount, since its normaliser is an integral. So choose, in a family that can be drawn from, the one with the smallest KL(pi || p). By 3.2's identity this is the same as maximising E[Q(s, a) - tau_ent log pi(a given s)], and the unknown normaliser falls out.
*Through the draw:* a depends on theta through m and sigma with xi held fixed. The density depends on theta twice: through a, and through its own m and sigma.
*Hand:* world C, m 0.2, sigma 0.5, tau_ent 0.2, xi = 1: u 0.7, a 0.604, slope of Q -1.217, 1 - a^2 0.635. Pull on m: -0.773 - 0.242 = **-1.015**. On log sigma: 0.5 x (-1.015) + 0.2 = **-0.307** (the +0.2 is the entropy asking for more spread). Averages over 2,000,000 draws 0.513 and -0.397, exact 0.514 and -0.398.
*Against the score (D):* spread of one draw's pull on one of n action numbers, value summed over them, constant baseline: score 1.32, 1.92, 3.37 for 1, 4, 16 numbers; through the draw 1.29 each time. So with one number there is no gain here; it comes with many. Price: a differentiable critic (row 16).
*One hump only.* Two humps, tau_ent 0.1: the free best policy puts 0.72 of its mass on the right hump and has the soft score 0.818. The Gaussian ends, depending on its start, on the right (0.785), on the left (0.690), or as a wide smear over both and the bad middle (0.425). From tau_ent 0.4 up only the smear is left. So "SAC keeps all good ways open" is true of the soft policy, not of its Gaussian stand-in. (Soft Q-learning's four-goals picture used a sampler that can hold several humps.) Exploration in state-dependent width remains.

**3.7 Two critics, and what they do here.** Row 16: the smaller of two removes disagreement, not error, and TD3's actor climbs Q_1 only. SAC as in its second paper and in Stable-Baselines3 uses the smaller of two in both places.
World C, 30 noisy tastings (noise 1), curves of 30 random units, 2,000 fresh sets. The policy is e^(Q/tau_ent) on a fine grid, so nothing depends on an optimiser. Mean of (value used in the target - truth):

| tau_ent | one critic | smaller in the target, shared data | smaller in both, shared data | smaller in the target, own data |
|---:|---:|---:|---:|---:|
| 0 (picks the top) | 0.745 | 0.615 | 0.636 | -0.049 |
| 0.1 | 0.663 | 0.543 | 0.557 | -0.062 |
| 0.3 | 0.503 | 0.400 | 0.403 | -0.101 |
| 1 | 0.227 | 0.147 | 0.148 | -0.191 |
| even random action | 0.005 | -0.059 | | |

(Standard errors 0.005 to 0.014.) Reading: **the temperature itself softens the climb on false tops**, because the policy spreads over good and less good places; it pays with true value (0.803 at 0.1, 0.616 at 1). The second critic adds a smaller repair, again because both saw the same data (average correlation of errors over actions 0.92). Whether the actor climbs the smaller or the first changes little here: true value 0.810 against 0.803 at 0.1. Null: without noise every error is below 0.01.
Who uses what: first paper's text, smaller of two in both places; first released code, smaller only in the target of V, first critic in the actor; second code release, smaller in the target, **mean** in the actor; Stable-Baselines3 and Spinning Up, smaller in both. No source read by us compares them.
No slow copy of the actor, and no smoothing noise: a' is a **fresh draw** from the present policy, which averages the target over neighbours by itself.

**3.8 The temperature sets itself.** What one wants to choose is "how random", not "how much is randomness worth". So: maximise return subject to average entropy at least `target_entropy`. tau_ent is the multiplier, the price of the limit.
Loss for tau_ent, policy held still: E[-tau_ent log pi(a given s)] - tau_ent x target_entropy = tau_ent x (H - target_entropy), made small over tau_ent >= 0. *Sign in words:* policy more random than asked: price falls; too sure: price rises. A thermostat.
*World D, exact:* the best soft policy has variance tau_ent/c with c = 50 and 0.5, so sigma 0.045 and 0.447 at tau_ent 0.1. Target -1: tau_ent settles at **0.0396**, entropies -2.15 and 0.15, average -1. The limit holds for the **average**: neither state has entropy -1.
*Reward ten times larger:* automatic: tau_ent 0.396, both spreads unchanged. Fixed at 0.1: spreads shrink by root 10 (0.014 and 0.141). That is why reward size was the one setting that needed tuning in the first paper (5, and 20 or 10 for the humanoids; it writes the temperature as 1/reward scale).
*log or not:* programs learn log tau_ent, so that it stays above 0. The papers' loss gives steps proportional to tau_ent itself; Stable-Baselines3 multiplies log tau_ent by the gap. Same rest point, other speed. Plain steps of 0.01 in world D: from 1, after 500 steps 0.052 (log form) or 0.168; from 0.01: 0.035 or **0.0104**. With Adam the size of the slope matters less. The authors answer the question on their page: mainly convenience.
*Usual target:* minus the number of action numbers, with actions in [-1, 1]. Neither paper gives a reason. Meaning: per action number, as random as an even draw over 0.37 of a range 2 wide, that is 18% of it; or a narrow bell with spread 0.09. Two warnings: it is tied to the unit (computed for actions in [-2, 2] the same number asks for half the width); above 0.693 per number no policy can reach it, so the price rises without end.
*What the derivation covers:* the paper derives it for a finite horizon, step by step backwards, with exact inner solutions; the program uses one temperature for all steps and one gradient step at a time. The authors say that the theory's conditions do not hold for networks.
*In a task that ends* the learned price sets the size of the wage or fine of 3.4: at a target of -17 (17 action numbers) and tau_ent 0.05 each further step is fined 0.85.

**3.9 Paper against paper against code.**

| | First paper (January 2018) | Second (December 2018) | softlearning, master | Stable-Baselines3, master |
|---|---|---|---|---|
| Networks learned | policy, Q_1, Q_2, **V** | policy, Q_1, Q_2 | same | same |
| Slow copy of | V | both Q | both Q | both Q |
| Temperature | through the reward's size | learned | learned, start 1 | learned, log form, start 1 |
| Actor climbs | smaller of two (own code: Q_1) | smaller of two | mean of two | smaller of two |
| Target entropy | none | minus action numbers | same | same |
| kappa; step; batch | 0.005; 3e-4; 256 | same | 0.005; 3e-4 | 0.005; 3e-4; 256 |
| End of an episode | not in the text; masked in the code | not in the text | masked, entropy inside | masked, entropy inside |

Order inside one update also differs (softlearning: critics, actor, temperature; Stable-Baselines3: temperature, critics, actor, with the old price used in all). *What published results show:* second paper, five seeds, minimum to maximum shaded: comparable on easy tasks, ahead on harder ones; learned price about as good as one tuned per task. First paper: a deterministic variant varies much more between seeds. Yu and others: entropy in the critic's target often not needed, sometimes harmful. All read through a page reader; reopen before quoting numbers.

**3.10 Networks, measured.** All numbers here are **pilots made with a faulty program** (section 8) (seeds 100 to 105, step 1e-3, not tuned, my pilot code). They chose the questions; none may stand on the page as a result. *final* = mean of the last two checks, interquartile mean over 6 runs, range in brackets.

*Pendulum, 8,000 steps: size of the reward the critic reads.* Evaluation always in the ordinary, unscaled return, with tanh(m).

| Reward times | temperature fixed at 0.1 | automatic, start 1 | price it ends at |
|---:|---|---|---:|
| 0.01 | **-756** (-870 to -498) | -147 (-148 to -144) | 0.004 |
| 0.1 | -159 (-163 to -155) | -142 (-143 to -141) | 0.015 |
| 1 | -172 (-423 to -142) | -145 (-341 to -143) | 0.144 |

What it shows: at a fixed temperature the reward's size decides how random the policy stays (entropy 0.65 at 0.01, near the ceiling 0.693); the learned price follows the reward, about ten times larger each time. What it does **not** show: that automatic is better than a fixed temperature that was tuned. Automatic is not free of the scale either: at 0.01 the first check above -200 came at step 6,000, at 0.1 at 4,000, since the price starts at 1 and has further to fall. One of 6 runs ended far off in each arm at scale 1 (-341 and -423). They count.
Exact background: rewards times c at a fixed temperature is the same task as the old rewards at temperature/c. Only the networks' starting size and Adam make scale 0.1 at temperature 0.1 differ from scale 1 at temperature 1.
*Added error on Pendulum:* interquartile means between -1.1 and -0.2 in all six arms, both signs among the runs. A null, as in row 16.

*Four rooms, blur 2, 6,000 steps* (doing nothing -6.43, best -k s rule -1.61 on the same 50 starts):

| Arm | final | runs at -5.43 or better | level of critic 1 | added error |
|---|---:|---:|---:|---:|
| SAC, actor climbs the smaller of two | -5.13 | 4 of 6 | 2.45 | 0.37 |
| SAC, actor climbs Q_1 | -5.49 | 3 of 6 | 2.49 | 0.49 |

These runs do not clearly control the rooms, so **no statement about return**. The added error stays above 0 in all 12 runs. The truth here is the *soft* value of the random policy, so the level is not the same quantity as row 16's: say so wherever they stand together.
*A lead, not a finding:* at step 2,000, with the temperature still at 0.25, SAC scored -2.64, close to the best rule, and it got worse as the price fell to 0.02. World C gives a reason that fits (a warm policy climbs false tops less). Two things change together over the steps, so only a run with a fixed temperature can test it (question 4 below). The -2.64 was seen in a pilot; the page says that this look caused the question. Never report the best check as a result.
Drawn actions against tanh(m) at the end: rooms -6.13 against -5.13, Pendulum -143 against -142.

## 4. Concept ladder

C = first-pass route, D = deeper and visible.

| # | Section | Needs | Adds | Question that leads on |
|---|---|---|---|---|
| Opening | | | cook, soufflé, stew | |
| 1 C | **Paid for open choices** | return, entropy | supper world; three cooks; entropy now against entropy later | How is such a value computed? |
| 2 C | **The soft backup** | 1, KL, Bellman | one state by hand; the identity; both operators; table; soft policy iteration; names | What does the cook give up? |
| 3 C, bound D | **The price of staying open** | 2 | loss against temperature; bound; what is and is not a reason to pay it; lab A | And when is supper served? |
| 4 C | **The bonus stops when the episode stops** | 2, two masks | the pot; mask; cut; zero point | Real actions are amounts. What is the entropy of an amount? |
| 5 C, D | **Random amounts within limits** | density, tanh | entropy of a density, negative; squash; correction; safe form; lab B. D: centre, average, peak | How do we move this policy towards e^(q/temperature)? |
| 6 C, D | **The actor's step** | 2, 5 | smallest KL; through the draw; one hump only. D: against the score | It climbs a learned critic. Can that be trusted? |
| 7 C | **Two critics and a random actor** | row 16, 6 | table 3.7; where the smaller of two stands; no slow actor | Everything so far had a given temperature. Who sets it? |
| 8 C | **A temperature that sets itself** | 5, 6 | constraint, price, sign, two states, reward size, units, target; lab C | Put together, what does one update look like? |
| 9 C | **SAC, one update and the loop** | 3 to 8 | pseudocode, program, first checks; beside TD3 | |
| 10 D | **Two papers, two programs, one name** | 9 | table 3.9 | Does it work, and what does it depend on? |
| 11 C | **Two worlds, measured** | 9 | rooms, Pendulum, reward size | |
| 12 C | **Choose, check, repair** | all | sign, first check, repair; opening answered; links | |
| 13 | Practice, further learning, references, readiness, recap | | | |

**Order note.** 4 stands before amounts because the end of an episode can be counted by hand there. 8 needs negative entropy (5) and returns to 4 in one paragraph.
**Misconceptions met:** an entropy bonus in the loss is maximum-entropy RL (1); the best soft policy is the best policy (3); entropy only helps exploration and does not change the task (3, 4); negative entropy is an error (5); more sigma, more random (5); evaluation takes the likeliest action (5); SAC keeps several solutions (6); two critics are independent (7); the target entropy holds in every state (8); with automatic temperature nothing depends on units (8).

## 5. Drawings

No green. Soufflé amber, stew blue, entropy violet with a dotted pattern, always labelled. Labels at least 12 px at 390 px with a 32 px font; wide drawings stack.

1. **Map of the supper world**: doors out of each state drawn with their number; one door open in the soufflé's rooms, four in the stew's (1).
2. The menu's two values as stacked bars, taste and open choices apart, for three temperatures (1).
3. One state by hand: three values, their e-weights, the chances; V as a line above the highest value; the gap of another policy labelled "tau_ent x KL" (2).
4. Backup tree: an ordinary one with the maximum, beside it a soft one with the soft maximum and the entropy coin at each state (2).
5. Ordinary and soft return over temperature with the crossing at 0.342 (3).
6. The pot as a loop with a wage on it, exit door to a place without wages (4).
7. **Squash:** even slices of u carried by tanh to slices of a, bell above, squashed density at the side (5).
8. Slope of the correction over u: safe, constant added, direct (5).
9. The canonical picture: e^(q/tau_ent) as a filled curve, the Gaussian stand-in over it, first one hump, then two (6).
10. Path of one draw: theta to m and sigma, xi from outside, u, a, Q and log pi, with the numbers of 3.6 on the arrows (6).
11. Thermostat: sharp and flat state with their bells, average entropy on a scale beside the target, arrow for the price (8).
12. **SAC's networks**: one random actor, two critics, two slow copies, the price; reuses row 16's drawing so that the missing slow actor is visible (9).
13. All runs as thin lines with the interquartile mean, floors, error measures beneath (11).

## 6. Labs (three; each computes in the page, no prediction step)

| Lab | Question | Controls | Shows | Contrast and null |
|---|---|---|---|---|
| A, section 3 (main) | When does the cook change sides, and what does it cost? | temperature 0 to 2; extra taste of the soufflé 0 to 2; ways to go on in a stew step 1 to 8 | chances on the map, soft and ordinary return, the "now only" cook beside | one way: both cooks agree up to the sign of the taste (0.835 at 0.5); temperature 0: ordinary best |
| B, section 5 | What does the squash do to a bell? | m -3 to 3; sigma 0.05 to 3 | bell in u, density in a, entropy, tanh(m), average, peak | small sigma near 0: almost no change (null); sigma above 0.87: entropy falls |
| C, section 8 | What does the price settle at? | target -3 to 0.5; size of the reward 0.1 to 10; automatic or fixed | both bells, both entropies, the price over updates | automatic: bells do not move with reward size; fixed: they do |

Lab C uses plain Gaussians, which have no ceiling; the page says that the squashed one has. JavaScript is compared with Python on every control value. The pot stays a table.

## 7. Programmes (folder `public/learn-code/sac/`, runs alone)

| File | Does | Time |
|---|---|---|
| `supper.py` | worlds A and B: soft and ordinary values, three cooks, soft policy iteration, bound, names | seconds |
| `squashed_gaussian.py` | 3.5: density, integral, histogram, three numerical forms, entropy | seconds |
| `one_decision.py` | 3.6 and 3.7: gradient checks, humps, critics | about 1 min |
| `temperature.py` | 3.8 | under 1 s |
| `rooms.py`, `pendulum.py` | tested copies | |
| `sac.py` | readable single run, same names as the pseudocode | to be timed |
| `many_sac.py`, `compare.py` | runs side by side, saved results per run | section 8 |
| `test_sac.py` | tests | seconds |

**Tests, each tied to a fault:** log pi equals a finite-difference density; safe form against 50-digit values and finite slopes at |u| = 20; a_max correction; hand-made transitions: ended gives R only, cut keeps Q and entropy, both flags: ended wins, wrong versions must fail; a' is drawn fresh and never read from the buffer; no gradient from the actor's loss into critics or temperature, none from the temperature's loss into the actor; sign of the temperature step in both directions; actor's gradient against quadrature; SAC with exact sums on the supper world reaches the exact table; tau_ent = 0 and sigma near 0 give row 16's target with two critics; batched run equals a single run; both copied files equal their originals.

**Library route.** Stable-Baselines3 `SAC("MlpPolicy", env)`, argument map (`ent_coef="auto"`, `target_entropy="auto"`, `tau` = kappa), "not run here". `torch.distributions.TransformedDistribution` with `TanhTransform` for the density: run here in stage 2 and compared. **Verify in stage 2** how it behaves far out.

## 8. Final run plan (changed after the design review, written before any run of the final programs)

**The program fault.** The pilots drew the play noise and the noise of both actor draws from one generator, seeded with the first run's number, and the checks from another shared one. So a run depended on the runs beside it. In `public/learn-code/sac/many_sac.py` every run draws all its numbers, the checks' included, from its own seed. Test: a run alone, first of three, and second of two gives the same results. A second test repeats the first updates with the readable `sac.py`. **No number from the old pilots stands on the page as a result.** All tuning runs are made again.

**State of the rooms.** Case A holds (coordinator, 24 December): at blur 1 row 16's DDPG passed with 5 of 6 at step 1e-3 and its TD3 with 6 of 6 at 3e-3, after the extension to 1e-2. Case B below is kept as a record only.

**Fixed for all runs.** Two hidden layers of 64, batch 64, one update of everything per step (critics, actor, temperature, slow copies), kappa 0.005, Adam with one step size for all, target entropy minus the number of action numbers, learned temperature from 1. Rooms: gamma 0.9, 6,000 steps, 500 random. Pendulum: gamma 0.99, 8,000 steps, 1,000 random. The 50 evaluation starts of row 16. Truth of the critic: one soft rollout from each of 200 buffer states (80 and 700 steps).
**Measures.** *final* = mean of the last two checks; evaluation with a_max tanh(m); drawn actions beside it; added error first, then level; entropy; temperature. Rooms: doing nothing -6.43 and best rule -1.61 in every table; *beats doing nothing* at -5.43 or better; *controls* at 8 of 10 runs.
**Reporting.** Tuning seeds 100 to 105, fresh seeds 1000 to 1009, interquartile mean, 95% bootstrap interval over runs; an interval that holds 0 is "not settled"; all runs counted.

**Pendulum, both cases.** Reference = reward times 0.1.
1. Learned temperature: step size over {3e-4, 1e-3, 3e-3}, seeds 100 to 105, one extension at an edge.
2. Fixed temperature: the same step (tuned for the learned arm; the page says so), temperature over {0.03, 0.1, 0.3}, the same seeds, one extension at an edge (0.01 or 1).
3. Ten fresh runs of five arms, nothing tuned again: learned and fixed at 0.1; learned and fixed at 0.01; fixed divided by ten at 0.01.
*Question 5.* For each type *final* at 0.01 minus *final* at 0.1, then the difference of these two changes, each with its interval. Allowed: "With a fixed temperature, making the rewards ten times smaller cost X. With the learned temperature it cost Y." Not allowed: "automatic is better", "does not depend on scale". Add "by 8,000 steps". The gap at the reference: a number without a verdict. The fifth arm: does the score return when temperature and reward shrink together?
The pair at reward times 1 is dropped; world D shows that direction exactly.

**Rooms, case A.** Tune SAC at blur 1 (grid, seeds and extension as above), ten fresh runs at that step.
*Question 1:* return, SAC against row 16's saved TD3; *controls* counted for both on the fresh runs. Row 16's table of allowed sentences applies. SAC against DDPG stands as a number beside it. If SAC does not control, its counts come first. Never name entropy as the cause.
*Question 2:* added error and level at blur 1, SAC against TD3, as numbers with the note on soft truth.
**Rooms, case B.** No statement about return in the rooms. No tuning. SAC runs at row 16's DDPG step, "not tuned for SAC", at blur 2: added error and level only.
**Question 4, both cases,** one change at SAC's settings: learned temperature against 0.2 held. Main measure added error; return only in case A. The value 0.2 comes from a look at a pilot curve at blur 2, made with the faulty program; the page says so. No sentence says why.
Question 3 (which critic the actor climbs) is dropped: world C answers it exactly.

**Time.** Up to 45 minutes of processor time; about 43 (A) or 38 (B). If short, question 4 goes first; never runs, never the tuning of the fixed temperature.

### What was done with each required change
1, 2: above. 3: dropped, and own data gets its sentence in section 7. 4, 5: above. 6: program fault, above. 7: the zero-point paragraph says "a constant changes no ranking in a task without end; entropy that differs between states does". 8: the opening is answered with "always in the end, but it can take 156 moves on average". 9: "temperature" is the only word. 10: convention as in Round 9; "definitions vary" with Spinning Up. 11: practice 6's first claim replaced by "both robots run at temperature 0.1, so they are equally random". Ziebart (2010) appears once as history through the second paper. Murphy is left out.

## 9. Practice (new situations; answers for the disclosures only)

1. **Two equal dishes and a poor one.** Values 4, 4, 1 at temperature 1: soft value, chances, ordinary loss. (4.718; 0.488, 0.488, 0.024; 0.073.) Then: a second name is added for the poor one; which numbers move, and which way?
2. **A patrol robot with three motors.** Each further step earns 0.5; stopping now is worth 4; entropy per step -3, temperature 0.2, gamma 0.95. Does the soft learner stay? A colleague writes the motors in half units, so each range doubles. And now? (Net -0.1 per step, -2 for ever: stops. With 3 log 2 more entropy +0.316, 6.3 for ever: stays.) What would you change so that units cannot decide?
3. **A valve from 0 to 3.** Write a = 1.5 (1 + tanh u) and its log-probability; compute it for m 0.2, sigma 0.5, u 0.8 (a 2.496, log-probability -0.770); check with an integral.
4. **Repair the update.** Twenty lines with four faults: the target reads the stored next action's probability; entropy outside the mask; the price moves the wrong way; the correction summed over the batch, not over action numbers. For each a test that fails.
5. **Five buttons.** Someone uses SAC's loop with five separate actions and leaves the target at -1. What does the price do, and why? Propose a target and defend it. (Entropy of separate actions is never below 0, so the price falls towards 0. A share of log 5; published choice 0.98 log K, and a later study finds that no single share suits all games.)
6. **Judge three claims:** "entropy averages the target, so the policy explores in every state"; "our run scores higher with drawn actions than with tanh(m), so there is a bug"; "we doubled all rewards and the learned price doubled, so the learner is unstable".
7. **Build:** SAC with exact sums for the supper world: a table for Q, a softmax actor, a learned price; compare with the exact soft values at the price it ends at.

Leak check: 5's case must not be in section 8 or lab C (the page mentions separate actions only in the links). 6's first claim uses world D's point, so its solution must use the reader's own example of a state, and the page's sentence "neither state has entropy -1" stays the only one; if the reviewer finds this too close, swap the claim. 2 needs three facts from three sections, and its numbers appear nowhere else.

## 10. Terms and symbols for rl-terms.md

As fixed in Round 8: pi_theta, m_theta, sigma_theta, xi, u, a_max, Q_{w_1}, Q_{w_2}, slow copies, kappa, tau_ent, `target_entropy`, level, added error.

| New | Meaning |
|---|---|
| v^soft, q^soft | values with the entropy of later states counted at tau_ent; q^soft leaves out the present state's entropy |
| *soft maximum* | tau_ent log sum e^(q/tau_ent) |
| *soft return* / *ordinary return* | with and without entropy. Every score on the page is ordinary unless it says soft |
| *best soft policy* | best for the soft return |
| *price* | plain word for tau_ent seen as the multiplier of the entropy limit |
| *stand-in* | the Gaussian used in place of e^(q/tau_ent) |
| c | world D only: sharpness of a state |
| level, added error here | the promise is the critic's value at a **drawn** action, the truth is the **soft** value of the present policy at the present price, both divided by the reward's size |

Worlds taken: supper, pot, salt, sharp and flat state. For practice: patrol robot, valve, five buttons.

## 11. Claim ledger (all read 24 December 2026, through a page reader unless stated)

| Claim | Source and what was read |
|---|---|
| Objective, lemmas 1 and 2, theorem 1, finite actions, V network, smaller of two, reward scale 5/20/10, mean action as an approximation, five seeds, correction for tanh | Haarnoja and others, arXiv 1801.01290 (ar5iv copy), main text and appendices |
| Constraint, backward derivation, price's loss, target -dim, no V, algorithm, robot experiments, limits of the theory. No reason for the target given | Haarnoja and others, arXiv 1812.05905 (ar5iv copy) |
| Code of the first paper: smaller in V's target only, Q_1 in the actor, mask, constant 1e-6 | github.com/haarnoja/sac, `sac.py`, `gaussian_policy.py`, master |
| Second code: mean in the actor, order, start 1, mask over Q and entropy | github.com/rail-berkeley/softlearning, `sac.py`, master; issue 37 for log |
| Library defaults, update, constant in the correction | Stable-Baselines3 `sac.py`, `distributions.py`, documentation page, master. **Pin versions and reread the lines in stage 2** |
| Convention, comparison with TD3, defaults | Spinning Up, SAC page |
| Safe form and derivation | TensorFlow Probability, `bijectors/tanh.py`, main |
| Soft maximum for amounts, policy form, contraction with conditions, difference between entropy now and later, four goals | Haarnoja and others, arXiv 1702.08165 (ar5iv copy) |
| Contraction, bounds between soft and ordinary values | Geist, Scherrer, Pietquin, arXiv 1901.11275 (ar5iv copy), sections 3 and 4 as far as shown. The entropy substitution is ours |
| Second full treatment: backward messages, over-hopeful backup if the world's chance may bend, repaired by fixing the dynamics | Levine, arXiv 1805.00909 (ar5iv copy), sections 2 to 4 |
| Course order | Berkeley CS 185/285 lecture 13 slides, text only, formulas missing |
| Entropy in the target may harm; ends; negative entropy | Yu and others, arXiv 2201.12434 (ar5iv copy) |
| Robustness with its conditions | Eysenbach and Levine, arXiv 2103.06257 (ar5iv copy), first two thirds |
| Peak instead of tanh(m) | arXiv 2410.16739 (ar5iv copy), preprint, no numbers in its text |
| Separate actions: 0.98 log K; unreachable targets | Christodoulou, arXiv 1910.07207; Xu and others, arXiv 2112.02852 (ar5iv copies) |
| Sutton and Barto | text copy of the 2020 printing searched: no treatment of maximum-entropy RL; its chapter 13 closing notes name entropy regularisation and cite Schulman and others. One linking sentence |

**Not read, not cited as read:** Ziebart 2010; Murphy, arXiv 2412.05265, section 3.6.8 on SAC (its place is known from the contents only; retry in stage 2); Schulman and others 2017 on the equivalence of soft Q-learning and policy gradients.
**Left out, with reasons:** control as inference beyond one paragraph and a link (needs graphical models); REDQ, DroQ, CrossQ and larger critics (one line in further learning after reading one source each); state-dependent noise for robots (one link); discrete SAC (practice 5 and one link).

## 12. Bridges

Ending links: Representation Learning for RL (CURL, DrQ, Data Augmentation); Offline RL & Conservative Q-Learning (CQL); Safe RL & Constrained MDPs; Reward Shaping & Intrinsic Motivation (Curiosity, RND) (all planned). No wording about position in a module.
Links to gain: DDPG, TD3 & Continuous Action Spaces (its last section); Policy Gradient Methods (its entropy section); Entropy, Cross-Entropy & KL Divergence (its maximum-entropy section); Normalizing Flows (one-number change of variables in use).

## 13. Open points for the reviewer (all answered in design-review.md; kept as a record)

1. **Computing: 42 or 37 minutes** (section 8), or the stated cuts?
2. **Case A or B** is decided by row 16's tuning. Both are written; the page's section 11 stands on Pendulum in either case.
3. Question 4 comes from a look at a pilot curve. Is one arm at temperature 0.2, disclosed, acceptable, or should it be dropped?
4. The convention that q^soft leaves out the present entropy: agreed for the module?
5. "Price" as the plain word for tau_ent in section 8 only, or is one word, temperature, better throughout?
6. Thirteen sections. First cut if length hurts: 10 (moved into two sentences in 9 and the code comparison), then the score comparison in 6. Never 3.4, the two kinds of cook, or the negative entropy.
7. Practice 6, first claim, lies close to world D (see the leak check).
8. Soft Q-learning gets two sentences here. Is that enough, as no other row covers it?
9. The catalogue has no prerequisites for this topic; section 1 proposes four.

## 14. Results and changes while building (24 December 2026)

**Tuning, seeds 100 to 105** (interquartile mean of *final*). Pendulum, rewards times 0.1, learned: step 3e-4 -188.3, **1e-3 -141.4**, 3e-3 -147.5. Held, step 1e-3: 0.3 -201.9, 0.1 -158.4, 0.03 -144.2, and after the one extension **0.01 -142.3**. The extension won again; the grid was not widened a second time, and the page says so. Rooms, blur 1, learned: 3e-3 -3.67, 1e-3 -2.65, 3e-4 -1.920, and after the one extension **1e-4 -1.913**. Same remark. All six runs of all four steps beat doing nothing.

**Fresh runs, seeds 1000 to 1009:** `public/learn-code/sac/report.stdout.txt`.

**Question 4 is dropped.** Tuning and fresh runs took 48 minutes (sum of the saved times of the single calls, on a shared computer), 3 more than allowed, so the first cut of the plan applies. When this was decided, the tuning in the rooms had been seen: at the chosen step the learned temperature is still at 0.61 when the runs stop, so the pair would have compared two temperatures that are both high. The page names the dropped test.

**Not planned, seen in the results and reported as such:** the learned temperature needs time (rewards times 0.01, after 5,000 steps: -966 against -168 with the held one); the drawn actions of SAC in the rooms score -12.2 although the centre scores -1.95; the entropy there is still far above the target.

**Added to compare.py after the fresh runs:** `beside`, which prints SAC beside row 16's saved runs with intervals. It changes no run.

**Sources pinned:** haarnoja/sac 38d0299 (6 August 2018), softlearning 90247f2 (23 February 2021), Stable-Baselines3 45a5500 (16 August 2026). Reread at these commits: actor's critic (Q_1; mean of two; smaller of two), order of updates, mask, constant 1e-6 of Stable-Baselines3.

**TanhTransform, run here** (torch 2.6): with `cache_size=1` it equals the safe form at u = 1.2, 3, 8, 10 and 20. Without the cache it gives -63.38 for -63.92 at u = 8 and "not a number" at u = 10.

## 15. After the settings audit: plan, written before any new run (25 December 2026)

**Already known when this was written.** An audit had run missing settings with copies of these programs (the program files are byte for byte the same). Its results: TD3 in the rooms at blur 1, tuning seeds, step 0.0001: -3.69 (shipped choice 0.003: -3.89), 0.00003: -19.4; DDPG 0.0001: -7.23; TD3 at 0.0001 on seeds 1000 to 1009: -3.80 [-4.58, -3.13], 10 of 10 at -5.43 or better; SAC's lead over TD3 then 1.8 [1.2, 2.6]. Held temperature in Pendulum (rewards times 0.1), tuning seeds: 0.003 -142.91, 0.001 -143.16. So these comparisons are repairs, not predictions.

**To do.**
1. SAC in the rooms, blur 1, step 0.00003, seeds 100 to 105. Not known yet. Rule: if its middle-half mean is better than that of 0.0001 (-1.913), 0.00003 becomes the choice and gets ten runs on seeds 1000 to 1009; otherwise 0.0001 stays, now as an inside choice.
2. Held temperature 0.003 repeated here, to check the audit's file; both audit files (0.003 and 0.001) then go into `runs/`. The choice 0.01 stays unless a lower value is better.
3. TD3 and DDPG are row 16's runs. The table takes TD3 at the step row 16 ends with and must agree with its final file. The old row (0.003) may stay beside it, labelled.

**Budget:** 30 processor minutes. No other arm is run.

**Results of this plan.** SAC at 0.00003: -7.78 on the tuning seeds (0.0001 -1.913, 0.0003 -1.920), so 0.0001 stays, now with worse values on both sides. The held temperature 0.003 repeated here gives every number of the audit's file (-142.91); 0.001 was taken from the audit's file and not repeated (-143.16). Both files are in `runs/`. TD3: row 16 chose 0.0001; its final file and this lesson's own calculation agree: -3.80 [-4.58, -3.13], 10 of 10, added error 1.19, level -0.01; SAC minus TD3 1.84 [1.18, 2.60]; TD3 minus DDPG 0.11 [-0.89, 1.15]. The first choice (0.003) stays in the table and the drawing, labelled. About 3 minutes of training. The tuning lines of section 14 ("the grid was not widened") describe the state before the audit.
