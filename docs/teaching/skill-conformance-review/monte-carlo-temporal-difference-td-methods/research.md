# Monte Carlo & Temporal Difference (TD) Methods: design (stage 1)

Status: **DESIGN READY, 24 December 2026.** Nothing built. Small pilots were run (section 7); they are design evidence, not page results. Topic id `monte-carlo-temporal-difference-td-methods`; short name `mc-td`; CSS prefix `mct-`. The catalogue has a title only and there is no topic note, so scope comes from row 3 of the module brief. The unassigned-notes inbox holds nothing relevant.

## 1. Learner, outcome, scope

Learner: knows expectation, variance, sampling and the Bellman expectation equation for a fixed policy. Has computed v_pi with a known model. Has never estimated a value from experience.

By the end the learner can:
1. estimate v_pi from logged episodes by averaging returns, and say how first-visit and every-visit averages differ;
2. carry out TD(0) by hand and say what is sampled and what is guessed in its target;
3. say what "bias" means for a bootstrapped target, and work out bias and variance of an n-step target on a small process;
4. get both batch answers from one set of logs, say what each one optimises, and say when TD's answer is the wrong one;
5. run TD(lambda) forwards and backwards and state exactly when the two agree;
6. choose a step size and handle a cut-off episode correctly.

**Prediction only.** One policy is fixed throughout. Section 9 says in one sentence that control repeats prediction with improvement, and links Q-Learning & SARSA (planned). No action values, epsilon-greedy or importance weights appear.

Title: keep. First-pass route: sections 1 to 6 and 8. Deeper branches, marked in their first line: the proof and true online TD in 7, the squared-TD-error trap at the end of 5, the rate experiment in 8.

### Overlap decisions

| Part | Owner | Here |
|---|---|---|
| MDP, return, discount, v_pi, Bellman expectation equation | MDPs, Bellman Equations & Dynamic Programming (planned) | One recall line and the equation |
| Solving v_pi with a model, contraction, stopping bound | Value Iteration & Policy Iteration (planned) | Exact answers used as the reference; one line |
| Averages of samples, standard error, root-n law | Monte Carlo Methods & MCMC, sections 1 and 2 (published) | Link; use "error falls like one over root n" without re-deriving |
| Expectation, variance, covariance | Random Variables, Expectation & Covariance (published) | Link |
| Markov chain, choosing a state that remembers enough | Stochastic Processes, section 2 (published) | Link where the Markov condition fails |
| Bias and variance of a fitted predictor | Bias-Variance Tradeoff & Learning Curves (published) | Contrast in one sentence: there the average is over training sets, here over what happens after one state |
| Maximum likelihood | Maximum Likelihood & MAP Estimation (published) | Link; counts become transition shares |
| Control from samples | Q-Learning & SARSA (planned) | Not taught |
| Data from another policy | On-Policy, Off-Policy & Importance Sampling (planned) | One sentence: these logs come from the policy being valued |
| step/reset contract, time limits in full | RL Environment Contracts (planned) | The mask rule and one numerical example |
| GAE and advantages | Baselines, Advantage Estimation & GAE (planned) | One sentence: GAE is the same discounted sum of TD errors. RLHF (published) already uses it |
| Function approximation, deadly triad | DQN & Rainbow (planned) | One paragraph on where the target bias stops vanishing |
| Hidden state | Partial Observability (planned) | One example of TD going wrong; no beliefs |

Search of the published topic files: none teaches MC prediction, TD(0), n-step returns or traces. rlhf.jsx teaches the backward GAE recursion for text.

## 2. Prerequisites (exact catalogue titles)

1. MDPs, Bellman Equations & Dynamic Programming
2. Value Iteration & Policy Iteration
3. Random Variables, Expectation & Covariance
4. Monte Carlo Methods & MCMC (Metropolis-Hastings, HMC, NUTS): sections 1 and 2 only

Helpful: Stochastic Processes (Markov Chains, Brownian Motion, Poisson); Bias-Variance Tradeoff & Learning Curves. Items 1 and 2 are not in the manifest: write "(planned)", no anchor. When this design was written neither neighbour had a research.md, so **stage 2 starts by reading rows 1, 2, 6 and 13 and matching their notation and section names.**

## 3. Running example: the repair desk (invented; the page says so)

A shop repairs radios and wants to tell a customer how many hours of work remain.

- **Post** (arrived by post): unpack, 1 hour, then Test. **Counter** (handed in): 0 hours, then Test.
- **Test**: 1 hour. Passes with chance 0.5 and leaves; otherwise goes to Fix.
- **Fix**: 2 hours, then back to Test.

Reward = hours worked, no discounting (gamma = 1, allowed because every job ends with probability 1). Nothing is being maximised here, so positive hours are fine; the page says once that a control problem would put a minus in front. The shop's routine is fixed, so there are no choices to make: an MDP with a fixed policy is a Markov reward process.

True values by the Bellman equation: Test 4, Fix 6, Post 5, Counter 4. If K is the number of failed tests, the return from Test is 1 + 3K, with mean 4 and variance 18.

Why this one: it has a loop (first and every visit differ), two entrances into one shared state (batch MC and TD differ), whole-number values and very uneven returns. State names are always written in full, because T is the final step and P the transition matrix.

The **courier grid** returns once, in section 8, as the larger test: same grid, the map hidden from the learner. The policy is the best move with chance 0.8 and otherwise a random one of the four. It needs its own exact values, computed not copied: row 0: 2.38, 4.71, 7.25; row 1: 0.57, wall, 2.50; row 2: -0.95, -1.28, 0.09, -2.67.

**Real data:** there is no openly licensed log of real episodes on this machine, and downloads are not allowed. All results are simulations of processes whose exact answers are known, which is also what lets us score them.

## 4. Concept ladder and sections (ten)

Opening paragraph, plain and visible: a customer asks "how long still?"; the shop has no table of chances, only a pile of finished job sheets.

| # | Section and main idea | Needs | Adds | Leads to |
|---|---|---|---|---|
| 1 | **A pile of job sheets instead of a model.** Read one sheet: Post, Test, Fix, Test, out; rewards 1, 1, 2, 1 | v_pi, Bellman equation | episode as data; prediction; exact answer kept aside for checking | What can be averaged? |
| 2 | **Average what really followed.** Returns 5, 4, 3, 1 filled in from the end. Test occurs twice: count its first visit or both? | 1, sample mean | MC target, first-visit, every-visit, running mean as a step of size 1/N(s), constant step | A sheet teaches only when finished, and one unlucky job moves everything. Can a step teach at once? |
| 3 | **Learn from the next guess.** Replace the unseen rest by V(next). One pass through the same sheet, all arithmetic shown | 2, Bellman equation | TD(0), TD error, bootstrapping; the picture of depth and width of an update with dynamic programming, MC and TD in it | The target contains a guess. How wrong can it be? |
| 4 | **What bias means here, and how far to look.** Average the target while V is held fixed; compare with v_pi | 3, variance | target bias and variance, n-step return, error reduction | With the same finished sheets, does the choice still matter after all learning is done? |
| 5 | **Same sheets, two final answers.** Replay eight sheets until nothing changes | 2, 3 | batch MC = least squares on returns; batch TD = exact values of the counted model; when they agree; when TD is wrong. Deeper: squared TD error is a third, worse objective | n had to be picked. Can all n be used together? |
| 6 | **Mix every look-ahead.** Weights (1 - lambda) lambda^(n-1), the rest on the full return. Forward view: wait, then mix. Backward view: keep a fading mark on each visited state and share out each TD error | 4 | lambda-return and its one-line recursion, eligibility trace, TD(lambda) | Do they give the same numbers? |
| 7 | **When the two views agree.** The table below, one worked sheet, then marked deeper: the proof, and true online TD | 6 | offline/online updating, accumulating, replacing and dutch traces | How large should steps be, and what do real runs show? |
| 8 | **Step sizes, cut-off jobs and measured runs.** Conditions, constant steps, the mask; two learning experiments | 2 to 6 | visit-count schedules, terminated versus truncated, sweep results | Choosing |
| 9 | **Choose a method.** One table: model needed? can it learn mid-episode? continuing tasks? what does it lean on? memory. Library names. Where this goes next | all | | Practice |
| 10 | **Practice**, then further learning, references, readiness, recap | all | | Exploration vs Exploitation (planned); Q-Learning & SARSA (planned) |

## 5. The five points to settle

**5.1 Prediction only.** See section 1.

**5.2 Batch MC and batch TD.** Batch: sum the updates over all sheets, apply, repeat with a small enough step until nothing changes.

- *Batch every-visit MC* gives each state the mean of its recorded returns. That minimises the squared gap between V(S_t) and G_t over the visits in the logs.
- *Batch TD(0)* makes the TD errors of each state sum to zero. That is the Bellman equation of the counted model: transition shares and mean rewards from the logs. So it returns the exact values of the maximum-likelihood Markov model (certainty equivalence). Conditions: a table, a small enough step, all updates applied together, complete episodes, every state seen.
- It does **not** minimise the squared TD error. On our logs that minimiser is Post 2, Counter 1, Test 1, Fix 1.5, for almost any logs. Reason: the two errors around the loop always add up to 3 hours, so squaring only spreads them evenly. This corrects the usual guess about what TD "optimises".

Teaching logs, eight sheets: one Post job with 0 failures; seven Counter jobs with 1, 0, 2, 0, 0, 3, 0 failures (6 failures in 14 tests).

| | Post | Counter | Test | Fix | squared gap to returns | squared TD errors |
|---|---:|---:|---:|---:|---:|---:|
| batch MC, every visit | 2 | 3.571 | 3.143 | 5 | **225.4** | 91.7 |
| batch TD(0) | 4.25 | 3.25 | 3.25 | 5.25 | 231.8 | 94.5 |
| least squared TD error | 2 | 1 | 1 | 1.5 | not needed | **27** |
| truth | 5 | 4 | 4 | 6 | | |

Post is the point: MC knows one lucky Post job; TD also uses what every other job showed about Test. An earlier set of sheets with 8 failures was dropped because it makes TD exactly right by luck.

They agree when nothing can be borrowed. In the table, the *first-visit* average at Test (3.25) equals batch TD because every job passes through Test. Say this explicitly, and that ordinary batch MC is every-visit.

**When TD is wrong.** If posted radios are damaged more often and "Test" does not record how the radio arrived, Test is not a Markov state. With failure chances 0.6 (Post) and 0.4 (Counter) and equal arrivals, the true Post value is 6.5, but batch TD tends to 5.25 however many sheets there are, because it values Test by a mix of both kinds. MC at Post tends to 6.5. Pilot, root-mean-square error at Post for MC / TD: 20 sheets 1.94 / 1.65; 80 sheets 0.96 / 1.36; 1,000 sheets 0.25 / 1.25. In the Markov shop with one job in eight by post: 2.96 / 0.95, 1.46 / 0.48, 0.39 / 0.13. Repair: put the arrival in the state.

**5.3 Forward and backward view.** G_t^lambda uses the V of the moment named in the row. "Offline" means that V is frozen during the episode and the summed change is applied at the end.

| Case | Agreement |
|---|---|
| Offline updates, accumulating trace, any lambda, any step, repeats allowed | Exactly equal at the end of the episode |
| lambda = 0, online | Same at every step: all are TD(0) |
| No state repeats within the episode (table), online | Accumulating, replacing and true online are identical, and equal the offline result at the end |
| Online, a state repeats, lambda > 0 | Equal only approximately; the relative gap goes to 0 with the step size |
| True online TD (dutch trace) versus the *online* lambda-return (every visited state redone with data up to now) | Exactly equal at every step, any lambda, any fixed step |

Consequences: offline TD(1) is constant-step every-visit MC with all changes summed at the end. True online TD(1) equals constant-step MC applied visit by visit at the end of the episode. These two differ when a state repeats; textbooks often blur them.

Proof on the page (deeper): with V frozen, G_t^lambda - V(S_t) = sum over k >= t of (gamma lambda)^(k-t) delta_k; swap the order of summation and the inner sum is the trace. The step that fails online is marked: V(S_{k+1}) in one TD error is no longer the V(S_{k+1}) subtracted in the next.

Worked sheet (Post, Test, Fix, Test), V = 0, lambda = 0.8: size of the gap between offline and online accumulating, relative to the change: 36% at step 0.5, 6.2% at 0.1, 0.6% at 0.01 (length of the difference vector over the four states divided by the length of the offline change). Accumulating traces can also blow up: a state visited m times with lambda = 1 gets an effective step of m times alpha.

**5.4 Step sizes.** For a table, finitely many states, rewards of bounded variance, and either gamma < 1 or episodes that end with probability 1: TD(0) reaches v_pi with probability 1 if every state is visited without end and its own steps satisfy: sum of alpha_k infinite, sum of alpha_k squared finite. Said in words: steps large enough to travel any distance, shrinking fast enough to silence the noise.
- 1/k satisfies both and gives MC the exact mean. For TD it is legal but slow: early targets were built on bad guesses and keep an equal vote. Slower-falling steps do better.
- 1/k squared fails the first condition and stalls. A constant step fails the second: averages settle when it is small enough, individual estimates keep moving; that is useful when the process changes.

Pilot (TD on the desk, 100 runs, root-mean-square error after 3,000 jobs): 1/k 0.31; k^-0.7 0.09; 10/(9+k) 0.08; constant 0.1 0.65; constant 0.02 0.23; 1/k squared 2.79. In the first ten jobs 1/k is much better than either constant, so speed depends on when you look.

**5.5 "Bias".** Three uses, kept apart by name on the page:
1. *Target bias*: hold V fixed, average the target over what can happen next, subtract v_pi(s). For TD(0) it is gamma times the expected error of V at the next state. It is 0 when V is right there. For Fix with V(Test) = 2.5 the target is always 4.5: bias -1.5, variance 0.
2. *Estimator bias*: every-visit MC. After one job the mean estimate at Test is 2.5, not 4, because long jobs bring many low late returns into the average. First-visit is unbiased at every number of jobs.
3. *Bias that stays*: for the table, TD's target bias fades as V improves. With too few adjustable numbers for the states it can remain (one paragraph; Tsitsiklis and Van Roy).

Lower bias is not the same as lower error. Exact mean squared error at Test:

| jobs | first visit (mean; error) | every visit (mean; error) |
|---:|---|---|
| 1 | 4; 18 | 2.50; 6.75 |
| 2 | 4; 9 | 3.00; 5.34 |
| 5 | 4; 3.60 | 3.50; 3.33 |
| 8 | 4; 2.25 | 3.67; 2.42 |

n-step targets from Test, bias squared + variance, exact by listing all paths. V = 0: n = 1: 9 + 0; n = 3: 2.25 + 2.25 = 4.5 (least); n = 8: 0.06 + 11.81; full return 0 + 18. V at 90% of the truth: n = 1 is best (7.38). So the best look-ahead depends on how good V already is. State that this is the error of one target, not of a whole learning run.

Error reduction: the worst error of the *expected* n-step target is at most gamma^n times the worst error of V. With gamma = 1 this alone promises no shrinkage; ending episodes supply it. Say both.

## 6. Drawings, labs, practice

**Drawings** (each before the text that explains it):
1. The desk as a map with chances and hours (1). Reused, smaller, later.
2. One job sheet as a time line; returns drawn as brackets that all reach the end (2).
3. The same time line; TD brackets that reach one step and land on a V (3).
4. The canonical update picture: depth (one step to the end) against width (one sample to all successors), with TD, MC, dynamic programming and full search, drawn as small trees (3).
5. n-step target: real rewards then a guess; below it, stacked bias squared and variance for each n (4).
6. The eight sheets beside the counted model, and the two answers flowing from them; Post is highlighted (5).
7. Weights of the lambda mix as bars that sum to 1, the last bar taking the rest (6).
8. Forward: one state looks ahead. Backward: one TD error is shared among fading marks (6). This is the pair the field knows.
9. Learning curves and the U-shaped sweeps (8).

Reality and guess keep one hue each throughout, with solid and hatched fills as the second cue. No green. States are told apart by name and position.

**Labs** (three, no predictions asked):

| Lab | Question | Model | Controls |
|---|---|---|---|
| A. How far to look (after 4) | When is a long look worth its noise? | Exact bias and variance by listing paths | start state; n from 1 to "to the end"; quality of the guess, 0 to 100% of the truth |
| B. Pick the sheets (main lab, after 5) | How can the same sheets give two final answers? | Counts, both batch answers, counted model and both error sums, recomputed live | tap a sheet to include or leave it; failures on the one Post sheet, 0 to 4; reset |
| C. Two views, one sheet (after 7) | When do they agree? | Forward and backward computed separately | step through the sheet; lambda; step size; offline or online. A sheet with a repeat and one without |

Null cases: A with a perfect guess has zero bias at every n. B with only sheets that pass first time gives equal answers. C shows a zero gap offline, or without a repeat. A state with no sheet shows "no visits", never 0. Lab JavaScript is compared with Python on every reachable state of B (all subsets and Post settings) and on grids for A and C.

**Practice** (new worlds; answers kept for the lesson's disclosures and checked by program). Tasks 2, 3, 5 and 6 were changed after the design review, see section 12:
1. By hand: returns, both MC averages and one TD(0) pass on a sheet with two loops and discount 0.5.
2. A chain of three steps in which only one state's batch answer differs. Say why the other two agree, then predict which answers move when one more record arrives.
3. A program reads one long log of many short visits. Its value for the last stop is impossible, and changes when the visits are shuffled. Find the fault.
4. Bias and variance of a one-step, a two-step and a full target in a chain with random rewards, where looking further makes the bias worse.
5. A lambda that differs from step to step: write the backward scan, find where that lambda belongs in the trace, and show by test that the two agree.
6. Judge three claims about reward scale, the spread of targets and a routine that has changed.

Build check: no lab may reach a practice's setup, and the body must not state its reasoning.

## 7. Programmes and experiments

Folder `public/learn-code/mc-td/`, NumPy only, one thread, each runnable alone; README.md and data-provenance.md.

| File | Purpose | Time |
|---|---|---|
| `worlds.py` | Desk, 19-state walk, courier grid; `reset`/`step` returning terminated and truncated; exact values by linear solve | under 1 s |
| `predict.py` | MC (first, every), TD(0), n-step, lambda-return by backward scan, accumulating/replacing/true online traces; prints the worked sheet | under 1 s |
| `batch_answers.py` | Eight sheets, both answers, the third objective, the shop with a hidden arrival | about 15 s |
| `learning_curves.py` | Sweeps and fresh runs | under 5 min |
| `test_predict.py` | Agreement table of 5.3 on random sheets, exact values, masks, empty and unseen states | under 10 s |

Ordinary tool route: the backward scan is the usual form. RLax's `lambda_returns` documents the same recursion with a per-step discount that carries the mask. RLax and TorchRL are not installed, so the call is labelled "not run here"; our function is mapped to it argument by argument. For small tables, `numpy.linalg.solve` is the reference tool.

**Pilot results (seeds 0 to 29 and 500 to 999; not for the page):**
- Agreement: over 2,000 random sheets, offline forward and backward differ by at most 1e-14; true online and the online lambda-return by 1e-14 at every step; episodes of four different states (2,000 random ones), every online variant and the offline result by about 1e-15; true online TD(1) and visit-by-visit MC by 1e-14.
- 19-state walk, first 10 episodes, best step for each n, error averaged over states and episodes: n = 1: 0.347; 2: 0.279; 4: 0.268; 8: 0.278; 16: 0.325; full return: 0.495. Lambda 0: 0.347; 0.4: 0.280; 0.8: 0.278; 0.9: 0.293. At lambda 0.9 and above, accumulating traces with steps of 0.6 and more overflow.
- Courier grid, first 30 episodes of about 5 moves: n = 1: 1.72; 2: 1.68; 4: 1.69; full return: 1.74. Nearly level, because the episodes are short. **Show both worlds**: the walk alone would suggest that intermediate n always wins clearly.
- Cut-off jobs, jobs starting at Post or Counter with equal chance, limit of 4 steps, true Test value 4: TD treating a cut as an ending gives 2.5; TD keeping the next value gives 3.99; MC on finished jobs only gives 1.75; MC treating cuts as endings gives 2.0. Dropping unfinished jobs is itself biased, because long jobs are the ones cut.

**Final runs, fixed now:**
- Walk and grid: n in {1, 2, 4, 8, 16, full} (grid stops at 8, full), lambda in {0, 0.4, 0.8, 0.9, 1}. Twelve log-spaced steps from 0.01 to 1 for every arm; the best chosen on tuning seeds 1000 to 1049; if an arm picks an edge, extend the grid for all arms.
- Scored on 200 fresh runs, seeds 2000 to 2199, the same episodes for every arm. Error: root mean square over states, averaged over the first 10 (walk) or 30 (grid) episodes. Report the median and spread over runs, and a bootstrap interval of the paired difference from n = 1 and from the full return. No "better" if the interval holds 0. Floor: the starting guess V = 0. Diverged runs are counted and shown, not clipped.
- Batch errors: 2,000 sets of 5, 20 and 80 sheets, 200 sets of 1,000, seeds 3000 on, for both shops. Report how many sets hold no Post job and are left out.
- Step sizes: the six schedules above, 200 fresh runs from seed 4000. The constants in 10/(9+k) and k^-0.7 were picked by hand before the pilot, not tuned; the page says so.
- These worlds were seen in pilots with other seeds; the page says the settings were fixed after pilots.

## 8. Terms and symbols to add to rl-terms.md

| Symbol or term | Meaning |
|---|---|
| G_t^(n) | n-step return: n real rewards, then gamma^n V(S_{t+n}); equals G_t if the episode ends first |
| G_t^lambda | lambda-return |
| z_t(s) | eligibility trace of state s (many papers write e or E; E is expectation here) |
| N(s) | number of updates made to s; always with its argument |
| alpha_k | step used at the k-th visit to a state |
| target | the number V(S_t) is moved towards |
| target bias | mean of the target with V held fixed, minus v_pi(s) |
| batch answer | where repeated passes over a fixed set of episodes settle |
| offline / online update | changes applied after the episode / after each step. Not "offline RL": say so once |

n is the look-ahead here, as in rl-terms.md; the number of sheets is always written in words.

## 9. Claim ledger (all read 24 December 2026)

| Claim | Source and what was read |
|---|---|
| MC and TD(0) definitions; batch behaviour; example with A and B; certainty equivalence; error reduction; TD(lambda), approximate online and exact offline agreement; convergence in the mean for a small constant step, with probability 1 under the usual conditions | Sutton and Barto, *Reinforcement Learning: An Introduction*, **2014-2015 draft of the second edition** (Stanford course copy), sections 5.1, 6.1 to 6.3, 7.1 to 7.4. The final 2018 text could not be opened (certificate error on the authors' site), so the page cites sections of the final edition only after someone checks them. In the final edition n-step methods and traces sit in different chapters from the draft |
| TD(1) gives the Widrow-Hoff changes per sequence (Theorem 1); mean convergence of linear TD(0) for small steps (Theorem 2); repeated presentations reach the maximum-likelihood predictions (Theorem 3); random-walk experiment with 100 training sets of 10 sequences | Sutton 1988, *Machine Learning* 3:9-44, full text, sections 2.2, 3.2, 4.1, 4.2 |
| True online TD equations; online lambda-return; Theorem 1 (small-step limit); Propositions 1 and 2 (lambda = 0; no revisits); one-state blow-up with effective step alpha times T | van Seijen, Mahmood, Pilarski, Machado and Sutton, JMLR 17 (2016), arXiv 1512.04087, sections 2 to 4.2 |
| Bias-variance bounds for phased k-step and TD(lambda) updates: longer look settles faster to a larger error bound | Kearns and Singh, COLT 2000, sections 1 to 3. Upper bounds, not exact errors: use only in further reading |
| Exact error curves for offline MC and TD on absorbing chains; no method wins on all problems | Singh and Dayan, author's copy, abstract and introduction only |
| Conventional trace matches a biased Monte Carlo method, replacing trace an unbiased one with lower error in the long run | Singh and Sutton 1996, **abstract only**. The page's numbers are our own exact calculation, not theirs |
| Convergence with a linear approximation, step-size assumption, lookup table as a special case | Tsitsiklis and Van Roy, IEEE TAC 42(5), 1997: assumptions, Theorem 1 and the remarks after it (continuing chains) |
| `lambda_returns` recursion and arguments | google-deepmind/rlax, `rlax/_src/multistep.py` on the main branch; no release listed on the repository page, not archived |
| Teaching comparison: MC, TD, certainty equivalence, batch evaluation | Stanford CS234, winter 2026, lecture 3 slides (extracted text skimmed) |

Not read, so not to be cited for details: Jaakkola, Jordan and Singh 1994; Dayan and Sejnowski 1994; Tsitsiklis 1994. The draft book names them for convergence with probability 1.

**Disagreement found.** The first-edition result quoted in the draft calls online agreement "approximate". That is right for accumulating traces against the offline lambda-return, but against the *online* lambda-return an exact method exists. The table in 5.3 names the comparison in every row.

## 10. Coverage left out, with reasons

- Expected updates and model-based planning from the counted model (Dyna): Model-Based RL (planned).
- Average-reward and gradient-TD methods: beyond row 3; GTD belongs with DQN's function approximation if anywhere.
- Dopamine and TD errors: a good story, but no source was read, and the lesson does not need it.
- TD-Gammon: named only in further reading, if a source is read in stage 2.

## 11. Open points for the design reviewer

1. Hours as positive rewards. The alternative, minus signs everywhere, makes every hand trace harder to read.
2. The desk has no actions. The courier grid is the only place where a policy with choices is valued.
3. Ten sections and three labs. If that is too long, the squared-TD-error trap and true online TD can shrink first; the hidden-arrival example should stay.
4. Please confirm z_t(s) for traces with row 13 in mind.

## 12. Stage 2 resolutions (24 December 2026)

| Review point | Resolution |
|---|---|
| 1. Practice 6 asked what section 5 states | New claims: scaled rewards and the best step; "the one-step target always varies less"; how soon a running mean catches up after a change. None is judged in the body |
| 2. Practices 2 and 3 copied the body | 2: Draft, Check, Sign, where only Draft differs. 3: a backward scan that is never reset between episodes; the symptom is a value that depends on the order of the log. 5 is changed as well, because the shipped program already holds the constant-lambda scan |
| 3. Counts | N(s) everywhere |
| 4. Measure of the gap | Named in section 5.3 and on the page |
| 5. Start of the cut-off example | Post or Counter, equal chance, limit of 4 steps, stated wherever 2.5 or 2.0 appears |

Decisions taken over: true online TD gets its result, its update and what it equals; the squared-error trap is one short deeper paragraph; the hidden arrival is in the main route; "full search" is only a labelled far corner. The two-step target is written out in section 4, because On-Policy, Off-Policy & Importance Sampling leans on it. Rows 1 and 2 were read: *policy*, *backup*, *Markov reward process*, *proper policy* are used as defined there.

**One arm set added before the final run.** The walk and the courier grid differ in length, rewards and discount at once, so they cannot show *why* the picture differs. A short walk (5 states, same rewards at the ends, same start guess, same protocol, first 10 episodes) is added. It changes only the number of states. It was not piloted.

**Files.** Two programs were split off so that each stays short: `look_ahead.py` (exact bias and variance, first against every visit) and `step_sizes.py` (schedules and cut-off jobs).
