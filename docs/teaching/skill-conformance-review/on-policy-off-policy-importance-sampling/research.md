# On-Policy, Off-Policy & Importance Sampling: stage 1 design

Topic id `on-policy-off-policy-importance-sampling`, row 5 of the Reinforcement Learning module. Design only, 24 December 2026. No lesson file yet. Port 7505, build folder dist-offp, files `off-policy`, CSS prefix `ofp-`. The catalogue holds only a title and there is no topic note, so this scope comes from the row in rl-brief.md and the research below. Title kept. Level: foundation.

**Goal.** Given a log made by one policy, the reader can say whether it can tell them the value of another policy, compute that value in three ways, judge how far to trust the number, and say which learning updates need a correction and which do not.

**Opening question (plain visible paragraph).** A pump has been run by a cautious rule. Each morning the crew either runs it or services it, and every choice and result is in a log. Someone proposes a bolder rule. What would it have earned, before anyone risks the pump? In the log, an average three-day episode earns 3.875. The bolder rule is really worth 6.41. The lesson gets from the first number to the second using the log alone.

**Main idea.** A log shows what happened under the choices that were made. Dividing out how likely each choice was, and multiplying in how likely the new policy would make it, recovers the new policy's average, but only for choices the log contains, and at a price in noise that multiplies with every step.

## 1. Overlap decisions

| Published or planned | What it already teaches (read 24 December) | Decision |
| --- | --- | --- |
| Monte Carlo Methods, section 2 (published) | w = target/proposal, change-of-measure identity, self-normalised form and its bias with one draw, missing support, one line on uneven weights | Recall in one sentence and link. New here: products of ratios over an episode, cancelling dynamics, exact bias against n, infinite variance |
| Causal Inference, sections 4 and 9 (published) | inverse propensity weights, positivity, AIPW score, "either model right" table, cross-fitting | Link for the one-decision proof. Here only the sequential recursion and exact variances. No four-way table on the page |
| Recommender Systems, optional section 12 (published) | logging/target policy, IPS and SNIPS for one decision | Name it as the one-step case and link |
| GRPO, RLOO & KTO (published) | whole-response ratio as a product over tokens | One closing link |
| Monte Carlo lesson, section 7 | effective sample size of a *dependent chain* | Say plainly that ours is a different quantity with the same name |
| MC and TD, row 3 (planned) | first/every-visit MC, TD(0), n-step, bias and variance | Recall returns and bootstrapping in a sentence each |
| Q-Learning & SARSA, row 6 (planned) | algorithms, convergence, cliff | Only the question "does this target need a ratio?" SARSA and expected SARSA are not named in the body |
| DQN 10; PPO 15; IMPALA 19; offline RL 23 (planned) | function approximation off-policy; clipped ratio; V-trace; learning from a fixed log, model selection | One sentence and a link each |

At design time no other row had a design folder, so notation follows rl-terms.md only. Recheck rows 1 to 4 and 6 before building.

## 2. The worked world: the pump log

New and small, so every answer is exact. States *good* and *worn*; actions *run* and *service*; three mornings, then the task ends (terminated, with the day number as part of the state); starts good; gamma = 1, said once.

| State, action | Reward | Next |
| --- | --- | --- |
| good, run | +4 | good or worn, 1/2 each |
| good, service | -1 | good |
| worn, run | +1 | worn |
| worn, service | -1 | good |

| | beta(run) | pi(run) | ratio run | ratio service |
| --- | --- | --- | --- | --- |
| good | 1/2 | 4/5 | 1.6 | 0.4 |
| worn | 3/4 | 1/4 | 1/3 | 3 |

16 distinguishable episodes. All values below come from `design-pilots/` (exact fractions; two-episode case also checked by full enumeration, 4.8687 both ways).

- v_pi = 641/100 = 6.41; v_beta = 3.875. Largest episode ratio 7.68. Mean ratio exactly 1.
- Spread (sd) of one episode's estimate: ordinary 13.56, per-decision 8.28, doubly robust with a rough table 7.63, with the exact table 2.38.
- Weighted estimator, exact:

| Episodes n | 1 | 2 | 5 | 10 | 20 | 50 | 100 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Expected value | 3.875 | 4.869 | 5.655 | 6.009 | 6.215 | 6.338 | 6.375 |
| Bias | -2.535 | -1.541 | -0.756 | -0.401 | -0.195 | -0.072 | -0.035 |
| sd, weighted | 3.59 | 2.78 | 2.17 | 1.69 | 1.20 | 0.72 | 0.50 |
| sd, ordinary | 13.56 | 9.59 | 6.06 | 4.29 | 3.03 | 1.92 | 1.36 |

How the bias is exact: 1/x = integral over u > 0 of exp(-ux), so E[sum(wG)/sum(w)] = n * integral of E[wG e^(-uw)] E[e^(-uw)]^(n-1) du, a one-dimensional integral over 16 episodes. Same idea gives the second moment. Marked deeper.

## 3. Concept ladder

Marks: C = first-pass route, D = deeper, visible.

| # | Section | Needs | Adds | Leads to |
| --- | --- | --- | --- | --- |
| 1 C | Two policies, one log | policy, return, v_pi (row 1) | behaviour policy beta, target policy pi; on-policy means equal, off-policy means different. Why anyone wants it: old logs, a careful explorer teaching a greedy target, reuse of data after the policy changed | Why is the log's average the wrong number? |
| 2 C | Count what the new rule would do more often | 1 | One step: good-state choices reweighted by 1.6 and 0.4. Then one three-step episode: multiply. Then the formula rho_t = pi/beta and the episode ratio. Dynamics appear above and below and cancel, so no model is needed. What is needed: beta's probabilities, recorded at the time | Does it always work? |
| 3 C | What the log cannot tell you | 2 | Coverage: beta(a\|s) > 0 wherever pi(a\|s) > 0, at states pi can reach. Two worlds with the same log and different answers. Check: mean ratio should be near 1 | Suppose coverage holds. Which average? |
| 4 C | Two averages: ordinary and weighted | 2, 3 | Divide by n, or by the sum of ratios. Unbiased against biased toward v_beta; exact table above. Running update C <- C + W, V <- V + (W/C)(G - V) | Why does the ordinary one swing so much? |
| 5 C | How many episodes is the log worth? | 4 | Effective sample size (sum w)^2 / sum w^2; growth with the number of steps; what it misses | Must every reward carry the whole product? |
| 6 C | A reward does not depend on later choices | 2, 5 | Per-decision weights; proof that a later ratio averages to 1; weighted form normalised separately at each step; not always lower variance | How bad can variance get? |
| 7 D | When the variance is infinite | 4 | Pump that runs until it fails; second moment as a series; what still holds | Can a guess at the values help? |
| 8 D | Start from a guess, correct with the log | 6 | Doubly robust recursion and conditions | Do learning updates need all this? |
| 9 C | Why one-step Q-learning needs no ratio | 2; TD target (row 3) | Given, sampled, averaged: the test for each action in a target | Decide |
| 10 C | Reading an off-policy estimate before acting on it | all | Report: beta source, coverage, mean ratio, ESS, two estimators, interval, small on-policy trial | Practice |

### Statements and their conditions

- **Ordinary, unbiased:** beta known and actually used, coverage, E[|rho G|] finite. No Markov property is needed if beta and pi use only what is recorded.
- **Weighted:** 0 by convention if all ratios are 0. With one episode of nonzero ratio it returns that episode's plain return. Consistent under coverage and a finite mean of w and wG. Usually lower variance; not a theorem that it always wins.
- **Coverage broken:** ordinary tends to the covered part only; weighted tends to that part divided by the covered probability. Both can look calm.
- **Per-decision:** E[rho_k given history up to S_k] = sum over a of beta * pi/beta = 1 under coverage, so ratios after a reward can be dropped. Unbiased. Usually helps, no guarantee: with rewards +1 then -1 on every path, G = 0, ordinary is exactly 0 every time and per-decision is not. Liu, Bacon and Brunskill (2020) give small counterexamples and conditions. In our pump the *weighted* per-decision form beats weighted at n = 20 (error 1.15 against 1.21) and loses at n = 100 (0.52 against 0.49; large-n spreads 5.23 and 4.82). Say both.
- **Infinite variance:** runs until failure, survival chance c each day, return = days run, pi always runs, beta runs with chance b. The square of the weighted return has mean sum of (1-c)c^(k-1) b^(-k) k^2, finite exactly when c/b < 1. With c = 0.8: b = 0.9 finite, b = 0.75 and 0.5 infinite. The mean is still finite, so the ordinary average *does* converge (strong law), without the usual 1/sqrt(n) error. The 2015 draft of Sutton and Barto says the estimates "do not" converge; we state it more carefully. The weighted form is consistent but also slow here.
- **Effective sample size:** derived for equal-variance values with fixed weights (Kong; Owen's slides). It never looks at the returns, and cannot see an important episode that has not occurred. Example: pi picks an action with chance 0.5 that beta picks with 0.01. In 50 one-step episodes it is absent with probability 0.605; then every ratio is equal, ESS = 50 of 50, and the mean ratio 0.505 is the warning.
- **Doubly robust:** v_hat = V_hat(s) + rho_t (R_{t+1} + gamma v_hat_next - Q_hat(s,a)), with V_hat = sum of pi Q_hat and terminal value 0. Known beta: unbiased for any Q_hat fixed independently of the scoring episodes. Estimated beta: correct in the limit if either beta or Q_hat is right; needs separate data or cross-fitting. A perfect Q_hat does not give zero variance (2.38 here) because state changes and rewards remain random.
- **One-step Q-learning:** target R + gamma max over a' of Q(S',a'). The update is stored under (s,a), so a is *given*, not averaged over. S' comes from the environment, the same whoever chose a. The next action is not sampled: the max is computed. No sampled action is left to correct. Still required: every pair keeps being tried, plus row 6's step-size conditions. The state-action mix still follows beta, which matters once a network shares weights (row 10).
- **Contrast.** Learning V with a one-step target needs rho_t, because V(s) averages over the action. A two-step target contains a sampled second action, so it needs rho_{t+1}. Pump, (good, run), day 1: q_pi = 7.1125; one-step target averages 7.1125; two-step without a ratio averages 6.25; with it 7.1125.
- **Ways round the product (D, one paragraph):** cut the trace at ratio 1 (Retrace), average instead of sampling (tree backup), or weight state distributions instead of paths (Liu et al. 2018). Named, sourced, linked to rows 19 and 23.
- **Off-policy Monte Carlo control (D, short):** with a greedy target the product becomes 0 at the first non-greedy action, so only episode tails teach. This motivates section 9.
- **Hidden reasons:** if the crew used something not in the log, recorded probabilities are wrong for the recorded state. Link to causal inference.

## 4. Drawings

House colours: run amber, service blue, target-policy marks solid, behaviour marks outlined; no green. Every colour also has a label.

1. **The pump world** (section 1): two states, four labelled arrows with reward and chance.
2. **Two policies on one log** (1): the same branching first morning with beta and pi widths side by side.
3. **One episode, multiplied out** (2): run, service, run in states good, worn, good; ratios 1.6, 3, 1.6 to 7.68; the 1/2 chances of wear struck out above and below.
4. **Two worlds, one log** (3): worn-service never logged. World A repairs (v_pi 6.41), world B costs 6 and stays worn (v_pi 1.46); same log, v_beta 4.156 in both. Ordinary tends to 3.35, weighted to 7.53, mean ratio 0.445.
5. **Bias and spread against n** (4): exact expected value with one-sd bands, both estimators, line at 6.41.
6. **Weights as bars** (5): 20 episodes, bar height = ratio.
7. **Which ratios a reward carries** (6): triangle of products under three rewards; later ratios faded.
8. **Second moment, term by term** (7): c/b below and above 1.
9. **DR correction on one episode** (8).
10. **Three backups** (9): V one step, Q two steps, Q one step with max. Each action marked *given*, *sampled* or *computed*. This is the main picture of section 9.

## 5. Labs (three)

| Lab | Question | Model run in the page | Controls |
| --- | --- | --- | --- |
| A, section 4 | How do the two averages behave as the log grows? | Draws episodes from the 16 exact ones; running estimates, line at 6.41, twelve faint repeats | episodes; new log |
| B, section 5 | How fast does a log lose worth when policies differ or episodes lengthen? | Exact E[w^2] by the two-state recursion; ESS share = 1/E[w^2] | pi(run\|good); mornings 1 to 12 |
| C, section 7 | When does the second moment stop being finite? | Series terms and partial sums | b; c fixed at 0.8 |

Null cases: lab B with pi = beta gives share 1 at every length; lab C at b = 1 gives a finite sum. Lab B default gives 0.259 at three mornings and falls to 0.021 at eight. "Share" is the large-log value; a finite log varies (mean 6.74 of 20, not 5.18), said beside it. JavaScript will be compared with Python on every control value. No predictions asked.

## 6. Programmes (NumPy only, processor, 1 thread)

| File | Does | Time |
| --- | --- | --- |
| `pump_world.py` | world, reset/step contract, exact v and q, list of 16 episodes; tested by a hand-traced step and total probability 1 | <1 s |
| `off_policy_estimators.py` | from-scratch ordinary, weighted, running weighted, per-decision, weighted per-decision, doubly robust, ESS on one log; then 20,000 repeated logs at n = 5, 20, 100 against 6.41 | ~5 s |
| `exact_bias.py` | the table in section 2, by the integral and by enumeration at n = 2 | ~2 s |
| `infinite_variance.py` | b = 0.9, 0.75, 0.5; n to 100,000; 400 logs each; median, 5 to 95 % range, share below 5, share of the largest term | ~15 s |
| `which_targets_need_a_ratio.py` | exact mean of each target for all four pairs, then sampled | <2 s |

Floors and references in each table: raw log mean (3.875), exact 6.41, and v_hat from the rough table alone (9.0). Seeds: pilots used 0 and 7. Published runs use new seeds fixed in the file; the pilot is disclosed. Each repeated log is one independent repeat, so intervals are over logs.

Pilot, infinite variance, true value 5 (400 logs, median and 5 to 95 % range at n = 100,000): b = 0.5 ordinary 3.95 (3.21 to 7.83), weighted 4.18 (3.67 to 6.50); b = 0.9 ordinary 5.00 (4.92 to 5.09). At b = 0.5, 82 % of ordinary estimates are below 5.

Library route: SCOPE-RL lists trajectory-wise, per-decision, self-normalised and doubly robust estimators. It is not installed, so a short mapping of names only, marked "not run here". Real data: no multi-step log with recorded action probabilities is on this machine, and downloads are not allowed. (Public logs such as Open Bandit are known from memory only; check before naming one on the page.) Recorded as the reason for a made-up world, said on the page.

## 7. Practice (answers kept off the page body)

1. **Four episodes by hand** (new setting: hints in a quiz app; beta(hint) 1/4, pi(hint) 1/2; two questions). Rewards by episode: hint 0, hint 3; none 1, none 1; none 0, hint 2; none 1, none 0. Answers: ordinary 4, weighted 18/7, per-decision 37/9, ESS 49/23. Explain how 4 can exceed every return seen.
2. **Find the off-by-one.** Code weights R_{t+1} with the product *before* A_t. On the pump it tends to 3.76. Explain, and give the smallest test that catches it (one-step task).
3. **Finite or not, with discounting.** Return 1 paid on the last day, gamma = 0.9, c = 0.9: b = 0.7 and b = 0.8. Condition c gamma^2 / b < 1: infinite (1.041); finite, second moment 1.408, true value 0.526.
4. **Which targets need a ratio?** One-step target with a sampled next action; one-step target averaged over pi; a three-step target. The learner uses the given/sampled/computed test.
5. **An action nobody tried.** beta = (0.7, 0.3, 0), pi = (0.2, 0.5, 0.3), means 4 and 6, rewards between 0 and 10. Best possible statement: 3.8 to 6.8; the weighted estimate tends to 5.43.
6. **Running update.** Implement it, match the batch answer, handle ratio 0 first.
7. **Ship or not?** A report with an estimate, ESS 3 of 400 and mean ratio 0.6. Open task with criteria: unreliable, coverage suspect, ask for a small trial.

Body text must not state the discounted condition, name expected SARSA, or give bounds for unseen actions.

## 8. Prerequisites, new terms, ending

Prerequisites (exact titles): "MDPs, Bellman Equations & Dynamic Programming" (planned), "Monte Carlo & Temporal Difference (TD) Methods" (planned), "Random Variables, Expectation & Covariance". Helpful, linked in text: Monte Carlo Methods; Causal Inference & Do-Calculus.

Symbols to add to rl-terms.md: rho_{0:t} = product of rho_0 to rho_t; w = the ratio of a whole episode, rho_{0:T-1}. This w clashes with w for value weights. Proposal: write **W_i** for episode i's ratio and keep w for value weights. ESS; v_hat. The survival chance c and beta's run chance b are local, but b is reserved for beliefs: proposal **p_run** in place of b on the page.

Ending links: Q-Learning & SARSA (uses section 9), DQN, PPO, IMPALA, Offline RL (all planned); GRPO (published). Links to gain: Monte Carlo Methods section 2, Recommender Systems section 12 and Causal Inference section 9 should point here.

## 9. Claim ledger (all read 24 December 2026)

| Claim | Source | What was read |
| --- | --- | --- |
| Behaviour/target, coverage, cancelling dynamics, ordinary and weighted, bias with one return, infinite-variance example, running update, tails | Sutton and Barto, second edition *in progress* (2015), sections 5.5 to 5.7, [Stanford copy](https://web.stanford.edu/class/psych209/Readings/SuttonBartoIPRLBook2ndEd.pdf) | Full text of these sections. **Not the 2018 edition:** incompleteideas.net failed its certificate check and other copies were unreachable. Section numbers 5.8 and 5.9 of the 2018 edition come from search listings only |
| Per-decision, weighted, doubly robust recursion, unbiasedness, variance theorem, lower bound, independence of Q_hat | Jiang and Li 2016, [1511.03722](https://arxiv.org/pdf/1511.03722) | Sections 1 to 5 |
| Consistency of weighted forms, bounded-weight assumption, weighted DR, bias from v_beta to v_pi | Thomas and Brunskill 2016, [1604.00923](https://arxiv.org/pdf/1604.00923) | Sections 2 to 6 |
| Per-decision not always better | Liu, Bacon, Brunskill 2020, [1910.06508](https://arxiv.org/pdf/1910.06508) | Abstract, section 3 |
| Weighting state distributions | Liu et al. 2018, [1810.12429](https://arxiv.org/abs/1810.12429) | Abstract |
| ESS formula, fixed-weight caveat, support needed for each form | Owen, CRISM 2018 [slides 4](https://warwick.ac.uk/fac/sci/statistics/research/crism/workshops/lms2018/owen_-_4.pdf) | Text of slides |
| Sample size about exp(KL); estimated variance is an unreliable stopping test | Chatterjee and Diaconis, [1511.01437](https://arxiv.org/pdf/1511.01437) | Introduction, theorem 2.1 |
| Weighted per-decision often best of its family; long horizons hurt | Voloshin et al., [1911.06854](https://arxiv.org/pdf/1911.06854) | Section 3 and appendix D, E |
| Cut ratio at 1 | Munos et al. 2016, [1606.02647](https://arxiv.org/pdf/1606.02647) | Section 2, table 1 |
| No ratio for one-step Q-learning; needed for n-step | Machado, CMPUT 655 [slides](https://mcmachado.github.io/cmput655/f23/slides/lecture_5_12.pdf); Hernandez-Garcia and Sutton, [1901.07510](https://arxiv.org/pdf/1901.07510) | Relevant slides; section on off-policy returns |
| Second course treatment | Stanford CS234 2025 [lecture 10](https://web.stanford.edu/class/archive/cs/cs234/cs234.1254/slides/lecture10post.pdf) | Text of slides |
| Library estimator names | SCOPE-RL [README](https://github.com/hakuhodo-technologies/scope-rl) | Through a page summary; recheck before publishing |

Not read: Precup, Sutton and Singh 2000 (the original per-decision paper; both copies refused access). Cite it only as credited by the papers above unless it becomes readable.

Left out, with reason: discounting-aware importance sampling (specialist; one reference), MAGIC (one reference), confidence bounds for off-policy estimates (one sentence: a bootstrap cannot see an episode that never occurred), fitted Q evaluation (row 23).

## 10. Open points for the design reviewer

1. Approve W_i and p_run (section 8).
2. Section 9 gives the reason one-step Q-learning needs no ratio; row 6 should link here instead of proving it again.
3. Row 3 owns n-step returns. Section 9 uses a two-step target; confirm that row 3 introduces it.

## 11. Resolutions after the design review (stage 2, 24 December 2026)

1. **Section 9 is read before Q-Learning & SARSA.** The section starts from row 1's equation for q_*, replaces the average over next states by the one that occurred and q_* by the table Q, names the result the one-step target of Q-learning, and only then asks about a ratio. Row 1's lesson (published while this one was built) is the stated source.
2. **Symbols.** W_i is the episode ratio in every formula, including the effective sample size and the running update. W without an index is introduced for "a single episode". rho_{0:t} is used for products. No lower-case w is a ratio. The running sum of ratios is U, defined where it is used. N counts episodes; the variance argument uses m, so n stays free for the n-step return.
3. **Effective sample size.** The paragraph right after the formula says that it does not look at returns and reads 50 of 50 when an action is missing; the drawing above it shows this case. The lab readout repeats it in every state.
4. **Optional points.** Section 1 says that the morning number belongs to the state. Practice 4 does not name expected SARSA; its solution links the lesson that does.

**Changes against the design.** The word "rule" was replaced by "policy". The two-worlds drawing, the ratio bars and the triangle are drawings, not labs. The Open Bandit claim was dropped because it was not checked. SCOPE-RL's names were read again in its README; the class names for the self-normalised versions are not given there, so the page shows the estimator names, not class names.

**Final numbers.** Printed by the programs in public/learn-code/off-policy and quoted from there. They replace any pilot number above. Pilots used seeds 0 and 7; published runs use 505 to 508 and [7505, ...].

**Sources.** The Sutton and Barto text read is the 2014-2015 draft of the second edition; the page says so and gives no section numbers. Its caption on infinite variance ("does not converge") is put differently here, with the reason (the mean is finite, so the law of large numbers applies). Precup, Sutton and Singh (2000) was not read and is not cited. Liu and colleagues (2018) was read in abstract only, and the page says so.

**Source update after closure, 24 December 2026.** The 2020 printing of Sutton and Barto was read in the sections named in review.md under "Corrections" and replaces the draft as the cited edition.
