# Meta-Learning Problem Formulation: stage 1 design

Topic id `meta-learning-problem-formulation`, row M1 of the Meta-Learning module, level foundation. Design only, 25 December 2026: no lesson, lab, program or page exists. Port 7605, build folder dist-metaproblem (stage 2), files `meta-problem`, CSS prefix `mprob-`. The catalogue holds a title only; there is no topic note; the scope is row M1 of the batch brief. No design of a neighbouring row existed when this was written.
Pilot code: `<scratchpad>/metaproblem/` (`p1.py` to `p6.py`). Python 3.12, NumPy 2.4.4, SciPy 1.16.2, torch 2.6, processor, one thread. **Every number marked "pilot" is design evidence, not a page result.** Numbers marked "exact" follow from a formula in section 4.

## 1. The question and its answer

**Title:** keep.

**The reader's question.** You have very little data on the task in front of you, but you have seen many tasks like it. What can those other tasks teach you, and how do you learn it?

**Answer in plain words.** They can teach you how to learn from little data: where to start, and how far to trust the few examples you have. You find this out by practising. For each past task, adapt on a few of its examples, then score the adapted answer on other examples of the same task, and change what is shared so that this score improves. It pays when tasks are alike but not identical, and when enough of them have been seen. It can still be wrong for an unusual task, and badly wrong for tasks from another family.

**Opening (plain visible paragraph).** Mara is walking five kilometres to your house, and you want dinner ready when she arrives. You have timed two of her walks: 8 minutes per kilometre on one, 10 on the other. Going by her alone, she needs 45 minutes. Your walking app has also seen a thousand other people, who take 12 minutes per kilometre on average. Going by them, she needs 60. Which do you believe?
The page returns to it: 55 minutes (end of section 3) and again in the recap.

**Outcomes**
1. Name the task, support set, query set, shared parameters and adapted parameters of a new problem.
2. Work out the best mix of "this task" and "all tasks" from two variances, and say when it is the best possible.
3. Carry out one inner and one outer step by hand, and write the same thing as a two-level problem.
4. Explain what goes wrong if the outer loop is scored on the support set, and which part goes wrong.
5. Say who gains and who loses from sharing, and why a rule learned for one number of shots may fail for another.
6. Describe the three families by what is shared and what is adapted, and tell meta-learning apart from its neighbours.

**Prerequisites (exact titles, all published):** "Random Variables, Expectation & Covariance"; "Gradient Descent Variants (SGD, Adam, AdaGrad, RMSProp, LAMB, LARS)"; "Cross-Validation & Hyperparameter Tuning". Helpful, not needed: "Bayesian Inference & Conjugate Priors"; "RNNs, LSTMs & GRUs" (one recurrent network in section 8, explained in place).

**First-pass route:** sections 1 to 5, 7, and the first half of 8. Nothing on the route depends on 6, 9 or 10.

## 2. The world: walkers

A task is one person's walking pace. All numbers are in minutes per kilometre (min/km); the squared errors are in (min/km)^2.
- Person i has a typical pace phi_i*, drawn from Normal(12, 1.5^2).
- One recorded walk of person i is a pace y = phi_i* + noise, noise Normal(0, 3^2): hills, mud, a dog. Walks are independent.
- S_i holds K = 2 walks, Q_i holds Q = 5 later walks of the same person.

Invented numbers; the page says so. Why this world: everyone can check it against experience, one task has one unknown number, everything has an exact answer, and the hand numbers come out whole. The loss is on pace, not on arrival time; five times the pace is the arrival time for Mara.

**One simplification to state once:** the task has no input x. A walk only has an outcome. The general notation (x, y) is given in section 2 of the page, and the sea-temperature section and practice 5 bring back richer tasks.

## 3. Overlaps

| Idea | Taught there | Reminded here | New here |
| --- | --- | --- | --- |
| Precision-weighted mean of a prior and data | Bayesian Inference, section 7; Maximum Likelihood & MAP, section 5 (both published) | one sentence and a link after our own derivation | reached by minimising expected error over a weight, no prior or posterior needed; the prior is *learned from tasks* |
| Shrinkage to the average | recommender lesson (item means), feature encoding (rare categories) | not repeated | the shrinkage as an adaptation rule |
| Held-out data for choosing settings | Cross-Validation & Hyperparameter Tuning | one sentence | hold-out *inside each task* |
| Reusing a trained network | Transfer Learning & Fine-Tuning | one sentence and link | what is missing there: no score of "how well did it adapt" |
| Meta-learning across data sets | AutoML & NAS, one paragraph | link | |
| N-way K-shot, episode variance | M2 | shots K only | none |
| Splits of tasks; leakage | M3 | "test on people the app has never seen", one sentence | none |
| Loss over queries, matching conditions | M4 | | why a query set must exist at all, with an exact answer. M4 keeps the design of episodes |
| Transfer against meta-learning | M5 | one row of a table | none |
| Task shift | M6 | one computed example (a runner) | none |
| Gradient through a gradient | M13 | the scalar case: dphi/dtheta = 1 - alpha by hand | none; the page says that networks need more and links |
| Learned step size | M15 | | the scalar case only |
| Proximal inner problem | M16 | one line: another way to write the same pull | none |
| Hierarchical Bayes | M37 | names it and links | none |
| Memorising tasks | M39 | one sentence in section 5 | none |
| Task count and size of model | M31 | | how many past people this small rule needs |

If the design reviewer wants the support-or-query experiment in only one place, it should be here: the problem statement cannot be read without its reason, and only this world gives its exact answer.

## 4. Derivations and conditions

Let m_i be the mean of the K support walks. Loss of task i on data D: L_i(phi; D) = (1 / 2|D|) x sum over D of (y - phi)^2. The half makes the gradient phi - mean(D). **Scores on the page are plain mean squared errors without the half**, and the page says this once.

**4.1 The floor.** For any answer phi made from S_i, the expected squared error on a later walk is sigma^2 + E(phi - phi_i*)^2, because the later walk's noise is independent of S_i. No method beats sigma^2 = 9. The rest is called the **avoidable error**. All results are avoidable errors; the first table also shows the total.

**4.2 The best mix.** Take phi_i = (1 - w) theta + w m_i with theta = mu, the family mean. Then phi_i - phi_i* = (1 - w)(mu - phi_i*) + w (m_i - phi_i*). The two parts are uncorrelated, so
avoidable error = (1 - w)^2 sigma_b^2 + w^2 sigma^2 / K.
Setting the derivative in w to zero gives w = sigma_b^2 / (sigma_b^2 + sigma^2/K) = K / (K + kappa), with **kappa = sigma^2 / sigma_b^2**. Here kappa = 4. So the family counts as four extra walks at the typical pace. The smallest avoidable error is sigma^2 / (K + kappa).

Exact values:

| K | weight on the walker | alone (w = 1) | everyone's average (w = 0) | best mix |
| --- | --- | --- | --- | --- |
| 1 | 1/5 | 9 | 2.25 | 1.8 |
| 2 | 1/3 | 4.5 | 2.25 | 1.5 |
| 4 | 1/2 | 2.25 | 2.25 | 1.125 |
| 12 | 3/4 | 0.75 | 2.25 | 0.5625 |

Checked by simulation (pilot, 2 million walkers, K = 2): 4.498, 2.257, 1.502.
Mara: m = 9, so 12 - (12 - 9)/3 = 11 min/km, 55 minutes.
Totals on the next walk at K = 2: 13.5, 11.25, 10.5. Honest size: the typical miss (root mean square) for a 5 km arrival is 18.4, 16.8 and 16.2 minutes. Most of the miss is the day itself. The page prints this beside the table.

**Conditions.** Being the best *linear* rule needs only: independent draws, the two variances, noise with mean zero and the same variance for everyone. Being the best of *all* rules under squared error needs more; normal distributions at both levels are enough (then the best answer is the posterior mean, which is this line). Section 8 breaks the second condition.

**4.3 One gradient step is the same mix.** From theta, one step of size alpha on L_i(.; S_i) gives phi_i = theta - alpha (theta - m_i) = (1 - alpha) theta + alpha m_i. So w = alpha. J steps give the weight 1 - (1 - alpha)^J (only used in practice 5; the body states that more steps move further, without the formula). A pull-back penalty gives it too: the smallest value of L_i(phi; S_i) + (lambda/2)(phi - theta)^2 is at weight 1/(1 + lambda), so lambda = kappa/K. Grant et al. (2018, section 3.1) state the general linear-regression version, citing Santos (1996): k gradient steps from theta give the MAP estimate under a Gaussian prior centred at theta whose covariance depends on alpha, k and the inputs. **It is not a statement about networks.**

**4.4 The two-level statement.** U is the inner loop: the rule that turns shared parameters and a support set into adapted parameters.
- phi_i = U(theta, alpha, S_i) (inner)
- min over (theta, alpha) of the average over tasks of L_i(phi_i; Q_i) (outer)
"Bilevel" in the strict sense means that the inner line is itself a minimisation, phi_i = argmin over phi of L_i(phi; S_i) + (lambda/2)|phi - theta|^2. A fixed number of steps is a computation standing in for it (Franceschi et al. 2018, equations 1, 2, 5, 6). Without the pull-back term and with a unique minimum, the inner minimiser would forget theta altogether and there would be nothing for the outer loop to learn. That sentence is on the page: it shows why "start here and stop early" or "stay near" is part of the method.

**4.5 Outer gradient by hand.** With e = phi_i - mean(Q_i): d/dtheta = e (1 - alpha), d/dalpha = e (m_i - theta).
Trace, start theta = 10, alpha = 0.5, outer steps 0.4 for theta and 0.04 for alpha, two walkers in the meta-batch:

| | S_i | m_i | phi_i | later walk | e | for theta | for alpha |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Mara | 8, 10 | 9 | 9.5 | 11 | -1.5 | -0.75 | +1.5 |
| Ben | 13, 15 | 14 | 12 | 13 | -1 | -0.5 | -4 |

Averages -0.625 and -1.25. New theta 10.25, new alpha 0.55. Mean outer loss 0.8125 before, 0.6348 after. The two walkers disagree about alpha: Mara's later walk says "trust two walks less", Ben's says "more". This is why one task cannot set it.

**4.6 Scoring on the support set.** On its own support walks the error is (1 - alpha)^2 (m_i - theta)^2 plus a part that does not depend on theta or alpha. It is smallest at alpha = 1, for every theta. So the outer loop learns "believe the two walks completely", which is the 'alone' rule with avoidable error 4.5. **Only the trust is ruined.** With alpha held fixed below 1, the support score still puts theta at the average of the m_i, which has the right expected value. This matches Bai et al. (2021): in their realisable linear setting, learning only the centre without a split is unbiased and can even be more efficient, while without that assumption it can settle on a wrong answer. The page must not say "without a query set nothing works".

**4.7 Who gains.** For one person at distance d = phi* - mu, the best mix beats the person's own mean, in expectation over their walks, when (1 - w)^2 d^2 + w^2 sigma^2/K < sigma^2/K. With the best w this becomes **d^2 < 2 sigma_b^2 + sigma^2/K**. At K = 2 that is d < 3 exactly: typical paces from 9 to 15, which is 95.4% of the family. The gaining share falls as K grows, 98.6, 95.4, 91.7, 87.3% at K = 1, 2, 4, 12, towards 84.3% (two-sided chance of |Z| < sqrt 2). The average is better at every K, yet for large K about one person in six would be served better, by a sliver, by their own walks. Needs the normal family and known mu, sigma_b, sigma.
Do not confuse it with the 95.4% at two standard deviations: 3 = 2 x 1.5 is the same number because of our values.

**4.8 A step size learned for two walks.** With alpha = 1/3 kept fixed and K later walks: avoidable error 1 + 1/K against 9/K alone. Equal at K = 8 (1.125 both); from K = 9 the shared rule is worse *on average*: at K = 12, 1.083 against 0.75, while the best mix has 0.5625. Repair: share kappa, not alpha. Bridge to the matching of train and test conditions (M4).

**4.9 Another family.** A runner group with mean 6 and the same spreads, scored with theta = 12, alpha = 1/3: (4/9)(2.25 + 36) + 0.5 = 17.5, against 4.5 alone. Exact.

**4.10 Sharing nothing.** As sigma_b grows, w goes to 1 and the gain goes to 0, but the best mix never loses on average, because alpha = 1 is one of its choices. Loss on average comes from three other causes: too few past tasks, a rule used outside the conditions it was learned for, and another family. Stein's result (Efron and Morris 1977) goes with this: even for unrelated quantities, pulling to a common value by an amount estimated from the data lowers the *total* expected squared error (three or more normal means of known equal variance), though not each item's. In their 18 batters the estimate was better for 16, and the total squared error fell from 0.077 to 0.022. One short paragraph, marked deeper.

**4.11 Error of the learned centre.** With I past people and n walks each, the average has variance (sigma_b^2 + sigma^2/n)/I. More walks per person cannot remove sigma_b^2/I. Section 6 states the formula and one reading of it; the budget question is practice 4.

## 5. The story, section by section

C = first pass, D = deeper (marked, always visible).

| # | Working title | Why it is needed | What it adds | Question that leads on |
| --- | --- | --- | --- | --- |
| 1 C | Two walks and a dinner | the opening | the two easy answers, alone and everyone; both can miss; what 'a walk' and 'a typical pace' are | Is there a rule for how much to believe each? |
| 2 C | Every past walker is one example | we need evidence about *rules*, not about Mara | each past person gives (mean of two walks, later walks); the scatter; task, family, support, query, shots, theta, phi_i; "learn across tasks" | The dots lean towards the middle. By how much should they? |
| 3 C | How far to trust two walks | exact target to compare all learning with | avoidable error, the best mix, kappa as extra walks, table, conditions, Mara answered | We used numbers that nobody knows (1.5 and 3). Can the app find the rule from the past alone? |
| 4 C | Two loops | the method itself | one gradient step is the mix; the outer step by hand; the two-level statement; lab 2 | Why score on later walks? The first two are right there. |
| 5 C | Score on walks the inner loop has not seen | the most common mistake in the set-up | support scoring drives trust to 1; the centre survives | The rule is learned. From how many people? |
| 6 D | How many past walkers? | learning across tasks has its own sample size | error against I; pooled average and a two-variance estimate as rivals; tasks are the examples | With plenty of people, is anyone still harmed? |
| 7 C | When sharing hurts | honest limits | one unusual person; the wrong number of walks; another family; nothing in common | All this was one straight line. What if the best rule is not a line? |
| 8 C, end D | Three ways to carry what is shared | the map of the subject | start well, compare, remember, on the *same* dots; they agree; then runners join and a line is no longer enough; choice depends on past tasks too | Does it hold on data nobody made up? |
| 9 D | Forty years of a warm sea | real data where the formula's assumption fails | the learned line beats the formula in training years; final test in stage 2 | What else goes by this name? |
| 10 D | What counts as meta-learning | words used loosely in papers | table: neighbours by "is there an outer score of adaptation?"; what can be shared (start, step, distance, memory, loss, data choice, structure); dates | |
| 11 | Practice, further learning, references, readiness, recap | | the opening question answered in one sentence | |

**Bridges to respect.** Section 2 uses the scatter before any formula; 3 names the slope as w; 4 renames w as alpha *because* the step gives it; 8 redraws the same scatter three times.

**Misconceptions met:** meta-learning means training on all tasks together (1, 10); the shared answer is the average answer (3, 4); if the outer loss falls, the rule is good (5); more data per task makes up for few tasks (6); sharing is safe because it wins on average (7); theta is a good answer in itself (7, and practice 6); the three families are rival theories (8); meta-learning is always deep (3, 10).

## 6. Drawings

Black, charcoal, amber plus blue and rose with shapes; no green; no frames; labels at least 12 px at 390 px with a 32 px font.
Fixed meaning for the page: support walk = open circle, later (query) walk = filled square, shared = amber, adapted = blue, a person's true typical pace = a small charcoal tick, only shown where we play the all-knowing author.

| Id | Section | Drawing | Job |
| --- | --- | --- | --- |
| F1 | 1 | pace line 4 to 20: Mara's two walks, her mean 9, everyone's 12, the gap between with "?" | the problem |
| F2 | 2 | five people as rows: two open circles, later squares; then each row drops to one dot of the scatter | a task becomes one example |
| F3 | 2, 3 | **the scatter** (mean of two walks across, mean of later walks up), 60 people, diagonal "believe the person", flat line "believe everyone", the best line between them, crossing the diagonal at 12 | the canonical picture of the lesson |
| F4 | 3 | the two parts of the avoidable error against w, their sum, lowest at 1/3 | the trade |
| F5 | 4 | the inner step: theta, m_i, arrow of length alpha (m_i - theta), phi_i, later walk, error; Mara and Ben side by side | one inner step |
| F6 | 4 | the two loops: shared parameters at the top, several people below, each with its own S to phi_i to Q path, scores returning to the top | the canonical two-loop picture, labelled with our symbols |
| F7 | 5 | theta and alpha during learning for query scoring and for support scoring | trust climbing to 1 |
| F8 | 6 | error against number of past people, all repeats as a band, floors and rivals named | sample size at the outer level |
| F9 | 7 | expected error against a person's true pace for alone (flat), everyone and the mix; the family's bell under it; break-even at 9 and 15 | who gains |
| F10 | 8 | the same dots three times: a line, a window around the new person's value, a state box updated by walk 1 and then walk 2 | three families |
| F11 | 8 | walkers and runners: two clouds, best line, best curve | where a line is not enough |
| F12 | 9 | 40 training years as dots, lines of the three rules | real data |

F10's captions name lessons: Prototypical Networks; MAML (Model-Agnostic Meta-Learning); Recurrent Meta-Learners (RL2, SNAIL).

## 7. Labs (start playing at once; no prediction step)

| Lab | Question | Model and controls | Null case |
| --- | --- | --- | --- |
| 1. The leaning line (section 3) | what makes two walks worth more or less? | 60 people from a fixed set of standard normal draws, rescaled; controls: spread between people sigma_b (0 to 5), walks K (1 to 12). Line, weight, three exact errors, "the family counts as ... walks" | sigma_b = 0: line flat, all people alike, the family counts as infinitely many walks (written in words) |
| 2. Two loops at work (section 4, reused in 5) | how do theta and alpha find their place? | plays outer steps on batches of 4 of 200 stored people; shows each person's inner arrow and the trail of (theta, alpha); controls: play/step, score on later walks or on the same walks, start again. Section 5's switch is hidden until section 5: two instances | starting at the best values: only small wobbling |
| 3. Your own walker (section 7) | for whom is the shared rule bad? | drag a true pace 4 to 20; K 1 to 12; exact expected errors of alone, everyone, best mix | true pace 12: sharing gains most |
| 4. Runners join (section 8) | when does a straight rule stop being enough? | half the people get a typical pace r between 12 and 5; shows best line, exact best curve, neighbour average over 1,000 stored people, with their exact errors | r = 12: curve and line coincide |

Lab 3 must not show a K and pace that answer a practice; practice uses other worlds. All lab formulas are tested against the Python functions on the full control grid.

## 8. Programs

Folder `public/learn-code/meta-problem/`, README.md, data-provenance.md, tests. NumPy only, except the small recurrent network (torch).

| File | Does | Time |
| --- | --- | --- |
| `walkers.py` | the family, exact errors, best mix, hand trace of 4.5 printed | < 2 s |
| `two_loops.py` | inner step and outer step written by hand, same run with torch autograd, `score_on="query"` or `"support"`; compared with the exact answer | < 20 s |
| `how_many_tasks.py` | section 6 | < 1 min |
| `three_families.py` | start well, compare, remember, in both worlds, all runs advanced side by side as one batch | target 1 to 2 min |
| `sea.py` | section 9, with `nino12.csv` (61 rows) | < 2 s |
| `test_meta_problem.py` | formulas against simulation, gradients against finite differences, gradient step against closed form | < 30 s |

**Ordinary tools.** Fitting the line across tasks is one call to `numpy.polyfit` or scikit-learn's `LinearRegression`: shown, run, and compared with the two loops. Estimating the two variances is what a random-intercept model does (`statsmodels` `MixedLM`, version 0.14.6 here): run in stage 2 on the same people and compare theta and kappa. Libraries for differentiating through inner loops: link to Meta-Learning Libraries, "not run here".

## 9. Experiment plan, fixed before the final runs

Pilot seeds used so far: 100, 200 to 1200, 501 to 523, 601 to 605, 703 to 800. Final runs use seeds from 9000 up. All errors of rules in the walker world are computed **exactly** by formula or by quadrature over the two support walks, so no test sampling noise enters; intervals are over training runs.

**E1. Do two loops find the best mix?** 1,000 past people, K = 2, Q = 5; start theta = 8, alpha = 0.5; outer steps 0.5 and 0.01; 4,000 full-batch steps; 20 runs. Success: avoidable error within 0.05 of 1.5 in at least 18 of 20. Could fail through a poor step size or through too few people.
Pilot, 5 runs: 1.501 to 1.518; theta 11.96 to 12.17, alpha 0.327 to 0.385.

**E2. Support scoring.** The same runs and people. Success: alpha above 0.99 in every run and error 4.5. This is a proof, not a surprise, and the page says so. A second control *can* fail: with alpha held at 1/3, theta from support scores against theta from query scores (paired interval of the exact error).
Pilot, 5 runs: alpha 1.000 and error 4.5 in all; held alpha, centre 11.95 to 12.15 against 11.96 to 12.18.

**E3. How many people?** I in 3, 5, 10, 20, 50, 100, 300, 1000; 4,000 repeats each. Arms: alone; everyone's average (same walks); learned line; the line with its slope held between 0 and 1; two variances estimated from the same walks and put into the formula. Reported: median, mean, 90th percentile and share of repeats worse than each rival. "Pays" means better than both simple rules in at least 95% of repeats.
Pilot:

| I | line, mean | variances estimated, mean | everyone, mean | line worse than alone | line worse than everyone |
| --- | --- | --- | --- | --- | --- |
| 3 | 80.7 (a few wild slopes) | 2.69 | 3.44 | 48.5% | 64.2% |
| 5 | 4.02 | 2.22 | 2.94 | 22.5% | 47.8% |
| 10 | 2.36 | 1.88 | 2.61 | 4.1% | 25.3% |
| 20 | 1.88 | 1.68 | 2.43 | 0.1% | 8.2% |
| 50 | 1.64 | 1.57 | 2.32 | 0 | 0.3% |
| 100 | 1.57 | 1.53 | 2.29 | 0 | 0 |

So below about ten people the plain average is the better bet against a freely fitted line, and a rule that knows the model's form needs fewer people. The page shows this rival.
The line's fit and the outer loop have the same minimum (the outer loss is a least-squares fit across people), so E3 uses the direct fit; the page says this and tests it on one run.

**E4. Three families, two worlds.** World A: walkers. World B: half the people run, typical pace Normal(6, 1.5^2), same noise. K = 2, Q = 5. Arms: start well (theta, alpha); compare (average the later walks of past people with similar means, Gaussian window, width chosen by leaving one person out); remember (recurrent network, 8 state units, reads the walks one at a time; step size from 0.003, 0.01, 0.03 and number of steps chosen on 20% of the past people); the untrained network; alone; everyone; exact best. World B at I = 20, 100, 1000 and world A at I = 1000; 20 runs each. Every method gets the same past people; the network must give up a fifth of them to choose its settings and the page says so.
Exact values in world B: best of all rules 2.930, best line 3.214 (slope 0.714), alone 4.5, everyone 11.25. World A: 1.5 for both.
Success, world A: the three medians within 0.1 of 1.5 at I = 1000. Success, world B at I = 1000: the 95% bootstrap interval of the paired difference (line minus the other method) lies above 0.05. Otherwise "not settled".
Pilot, seeds 521 to 523 (avoidable error, each run):

| | start well | compare | remember |
| --- | --- | --- | --- |
| World A, I = 1000 (two runs) | 1.50, 1.50 | 1.52, 1.52 | 1.51, 1.54 |
| World B, I = 20 | 4.37, 6.26, 3.24 | 6.76, 4.24, 4.98 | 36.1, 4.25, 3.56 |
| World B, I = 100 | 3.33, 3.25, 3.29 | 3.15, 3.10, 3.11 | 3.77, 3.27, 3.07 |
| World B, I = 1000 | 3.23, 3.22, 3.22 | 2.95, 2.97, 2.96 | 2.97, 3.20, 3.04 |

Untrained network: 10 to 14 in world B, 2.3 to 2.4 in world A at I = 1000 (it starts out answering the average). In world B at I = 1000 the comparing method's lead over the line is steady, about 0.26. **The network's lead is not settled:** one of three runs is level with the line. With 20 past people no method can be trusted, and none leads in every run. A first version of the network (fixed step size and steps, larger start weights) did worse with 100 people, 4.2 to 10.8 (seeds 511 to 514); giving it a proper choice of settings changed that, which stage 2 should mention in review.md.
What it can show: the *form* of the rule matters once the family has two groups. What it cannot show: that MAML-type methods are weaker than the others. Here the adapted part is one number, so a gradient step can only draw a line. Finn and Levine (2018) prove that for deep enough networks, under conditions on the loss, one gradient step from learned weights can represent any learning procedure. This sentence stands beside the result.

**E5. The sea.** statsmodels' `elnino` table (NOAA, Nino 1+2 region off Peru and Ecuador, monthly sea temperature 1950 to 2010, public domain per the package). Task = a year. Everything is a departure from the month's average over the training years. Support = June and July. Query = August to December. Past tasks 1950 to 1989 (40), new tasks 1990 to 2010 (21).
Four pairs of months were tried on the training years only, and this one was picked because it shows the effect best: **disclosed on the page.** Test years have not been scored.
Pilot, training years, leaving one year out: learned slope 0.597, error 0.40; believe June and July fully 0.64; the month's average 0.96. The formula of section 3, fed with the two variances estimated from June and July alone, gives weight 0.98, so it behaves like "believe fully". Why: June and July are close to each other, so noise looks tiny, but a warm sea does not stay equally warm until December. The formula assumes a level that stays; the query set sees that it does not. **This cause was checked in the pilot, on training years:** the slope for August to December separately is 0.80, 0.60, 0.60, 0.52, 0.47, so it falls with distance, as the explanation needs. The page prints these five numbers.
Limits: one region, years are not independent draws and the climate drifts, 21 test years with the strong 1997 event among them. Report every test year, the total with and without the largest year, and a bootstrap interval over years of the paired difference. If the interval holds 0, the page says "not settled".

## 10. What counts as meta-learning (section 10 of the page)

| | Learns from many tasks | Scores *how well it adapts* | Must meet new tasks |
| --- | --- | --- | --- |
| Train one model on everything | yes | no | no |
| Multitask learning | yes | no | usually not |
| Transfer (pretrain, then adapt) | often one big source task | no | yes |
| Tuning a setting by validation | usually one task | yes, by trial | no |
| Hierarchical Bayes | yes | through the marginal likelihood, not a query score | yes |
| Meta-learning | yes | yes | yes |

After Hospedales et al. (2021, sections 2.1 and 2.3), who also say that the borders are used inconsistently, that tuning falls within their definition when it is trained end to end, and that a single task cut into many episodes is a limiting case. The survey replaces the three families by three questions: what is shared, how is it optimised, for which goal. The page keeps the three families as a reading map and gives the three questions as the finer tool.
In-context learning in language models: one sentence, link to In-Context Learning as Meta-Learning.
History, two sentences: Schmidhuber's 1987 thesis; Baxter's theory of learning a bias from an environment of tasks (2000).

## 11. Practice (answers live only in their solutions)

| # | Task | Skill |
| --- | --- | --- |
| 1 | Holiday-flat ovens: dials are off by an amount that varies 8 degrees between ovens; one thermometer reading varies 4. One reading. How far do you trust it, and how many readings is "all ovens" worth? | the mix |
| 2 | Three projects described in a paragraph each (keyboard that adapts to a typist, one big translation model, shop forecasts per branch). Name task, support, query, shared, adapted; which one is not meta-learning as described? | formulation |
| 3 | Half of new users arrive with one walk, half with four. Find the best single alpha. Compare it with sharing kappa | derivation |
| 4 | You may record 120 walks to learn theta: 60 people twice, or 12 people ten times? Compute both errors of the average, and name something the second plan is better for | budget at the outer level |
| 5 | Replace the one inner step by three equal steps. Which alpha gives the same rule? Check it with the program | coding |
| 6 | Switch boxes: in half of them the handle works one way (+1), in half the other (-1); a test pull reads +-1 plus noise of spread 0.5. What is the best theta? Is it a good answer for any box? After one reading of 0.4, compare the best line with the best rule | sharing that is not an average |
| 7 | A log shows theta settled, alpha near 0 and new users no better served than by the average. Give two different causes and a check for each | diagnosis |

Checked: 1 weight 0.8, worth a quarter of a reading. 3 alpha 2/7, avoidable error 1.607 against 1.4625 for kappa. 4 0.1125 against 0.2625; the second plan measures sigma better. 5 0.1264. 6 theta 0, line 0.32, best rule tanh(1.6) = 0.922. Task 7 needs its reference solution in stage 2 (too few past people or too noisy; truly alike people).
Overlap check: section 5's fault (alpha to 1) is not a practice; 4.11's formula is in the body but no budget comparison is; the J-step formula is not in the body; practice 6 is a two-group family, whose general idea is section 8, but its question (theta as an answer nobody has) is new. Tasks 4, 5 and 7 need the deeper section 6 or say what they need.

## 12. Words and symbols

As in sm-terms.md: T_i ~ p(T), S_i, Q_i, K, Q, theta, phi_i, L_i(.; D), alpha, eta, J, meta-batch M, "never 'train set' alone".

**For the reviewer to add or decide**

| Symbol or word | Meaning | Note |
| --- | --- | --- |
| I | number of meta-train tasks, i = 1..I | M stays the meta-batch |
| phi_i* | the true value of task i (known only in a made-up world) | |
| mu | mean of the family | theta is our learned guess of it |
| sigma_b; sigma | spread between tasks; spread of one example within a task | standard deviations |
| kappa = sigma^2 / sigma_b^2 | how many examples the family is worth | must not be used for a curvature in the META lessons, or say so |
| m_i | mean of the support examples of task i | |
| U(theta, S_i) | the inner loop as a function: shared parameters and support in, phi_i out | useful for all families |
| eta_theta, eta_alpha | separate outer step sizes | subscripts of eta |
| shared / adapted | the two kinds of parameters, always in these words | "meta-parameters" named once as the papers' word |
| inner loop / outer loop | adapting to one task / changing what is shared | |
| avoidable error | expected squared error minus the noise floor | "excess risk" named once |
| past tasks / new tasks | plain words for meta-train / meta-test tasks | named together at first use |
| compare / start well / remember | the three families | metric-, optimisation-, model-based (also non-parametric, gradient-based, black-box) named once |

Definition offered to the module: **"A task is a data source with a loss. Meta-learning improves, over many tasks, the way a learner adapts to one task, judged by how the adapted learner does on examples it did not adapt on."**

**World to mark as taken:** walkers' pace (minutes per kilometre), with runners as a second group; Nino 1+2 sea temperatures by year.

## 13. Links

Out, published: the three prerequisites; Bayesian Inference & Conjugate Priors; Maximum Likelihood & MAP Estimation; Transfer Learning & Fine-Tuning: Reuse, Adapt, and Verify; AutoML & Neural Architecture Search (NAS).
Out, this module: M2 (shots and ways), M3 (splitting tasks), M4 (episodes), M5, M6 (shift), M10, M13, M15 (learned step), M16 (stay near), M25, M28, M31, M37, M39, M43.
In, to be added at integration: AutoML & NAS (its meta-learning paragraph) and Bayesian Inference section 7 (hierarchical models sentence) should link here.

## 14. Claim ledger (read 25 December 2026)

Reading marks: **T** = text of the paper extracted from the PDF and the cited passage read; **P** = web version put through a page reader that answers questions about it, passage not seen word for word; stage 2 must reread every P passage that the page relies on.

| Claim | Source | Read |
| --- | --- | --- |
| Definition; task as data set and loss (eq. 2); two-level statement (eqs. 5, 6); three families and their replacement; neighbours; multi-modal families are hard; terms used inconsistently | Hospedales, Antoniou, Micaelli, Storkey, Meta-Learning in Neural Networks: A Survey, arXiv 2004.05439, sections 2, 3, 6 | T |
| Truncated gradient descent equals MAP in linear regression, after Santos 1996 | Grant et al., arXiv 1801.08930, section 3.1, eqs. 4 to 6 | T |
| Two levels; inner problem replaced by T steps | Franceschi et al., arXiv 1806.04910, section 2 | T in part (eqs. 5, 6), rest skimmed |
| Environment of tasks; first draw tasks, then examples; enough tasks and enough examples per task | Baxter, A Model of Inductive Bias Learning, arXiv 1106.0245, section 2.2 and after Theorem 2 | T; symbols damaged in the extraction |
| 18 batters, 16 better, 0.077 against 0.022; total, not each | Efron and Morris, Scientific American 1977 | T |
| No split can be fine for the centre, and wrong in general | Bai et al., arXiv 2010.05843, Theorems 1 to 4 | P |
| Linear Gaussian tasks: the best estimator, the roles of number of tasks and spread between tasks | Konobeev et al., arXiv 2011.00344 | P |
| "Test error on sampled tasks serves as the training error"; alpha inner, beta outer | Finn, Abbeel, Levine, arXiv 1703.03400, sections 2.1, 2.2 | P |
| Learned step sizes | Li et al., Meta-SGD, arXiv 1707.09835 | P |
| Test and train conditions must match | Vinyals et al., arXiv 1606.04080, sections 1, 2.2 | P |
| Universality and its conditions | Finn and Levine, arXiv 1710.11622 | P |
| Memorising tasks | Yin et al., arXiv 1912.03820, sections 1, 3 | P |
| Second canonical treatment, same three families, theta and phi_i as here | Vettoruzzo et al., arXiv 2307.04722 | P |
| 1987 thesis; his own narrower use of the word | Schmidhuber's page people.idsia.ch/~juergen/metalearning.html | P |
| Sea temperatures: origin and public domain | statsmodels 0.14.6, `elnino` SOURCE and COPYRIGHT | read on this machine |

The two canonical treatments agree on the three families and on the two levels; they differ in letters (the survey writes omega for what is shared and theta for the adapted model). Thrun and Pratt's 1998 definition was not opened, so it is not quoted. The Scholarpedia article failed its certificate check. Further learning candidates: Lilian Weng's 2018 post (read, P); the Efron and Morris article.

## 15. Open questions for the reviewer

1. Is the support-or-query experiment to stay here (recommended), with M4 linking to it?
2. kappa, sigma_b, I and U: accept, or choose other letters now, before 45 designs use them?
3. Section 9 (sea) is a deeper section. Its final test could come out unsettled. Keep it then? Recommended: yes, with the result as it is.

DESIGN READY

## Design review (25 December 2026, independent design reviewer for META)

**APPROVED WITH CHANGES.** The question, the walkers and the order of sections 1 to 7 stand. Change 1 is about substance; the others are local.

Recomputed with separate code (`<scratchpad>/metareview/m1a.py`, `m1b.py`): the whole table of 4.2, 18.4 / 16.8 / 16.2 minutes, the trace of 4.5 (by finite differences), break-even 3 and all gaining shares, 4.8, 17.5, world B (2.930, 3.214, slope 0.714), practices 1, 3, 4, 5, 6, and the sea pilot on the training years. All agree. E3 agrees from 10 people up on fresh seeds; for 3 and 5 see change 2.

### Required
1. **"Compare" is not the method you built.** Your arm averages the later walks of *past people* who resemble the new one. The metric family compares a query example with the *support examples of the same task*, by a measure of likeness learned across tasks (Hospedales et al., section 2: "comparing validation points with training points"). Walks have no input, so inside one person there is nothing to compare. As designed, the page would teach M8 to M12 wrongly.
   - Rename the arm **"look up similar past people"**. Keep it as a plain rival in E4 and lab 4, never as one of the three families. F10 and F11 follow.
   - Teach "compare" on one small labelled task, worked by hand and drawn: *two people, a few recorded walks each, one new walk: whose is it?* Shared = how much each measurement counts. Numbers that work: (pace, stride in metres) centres Mara (9, 0.60), Ben (14, 0.80), new walk (13, 0.62). Raw squared distances 16.0 and 1.03 say Ben. Each difference divided by its usual walk-to-walk spread (3 and 0.04) gives 2.03 and 20.4 and says Mara. State that the spreads were learned from other households. No trained experiment here; M8 to M11 own those.
   - Section 8 then reads: start well (the line you know), remember (the state box), compare (the door), one table of what is shared and what is adapted, then runners join. Drop "the same dots three times" and "they agree" for all three; world A may say it of start well and remember.
2. **E3: the mean at 3 people does not exist.** The slope's variance contains the mean of 1/chi-square with (people - 1) degrees of freedom, which is infinite at 3 people. Your 80.7 was 22.9, 24.2 and 31.2 in my runs. Lead with the median and the share worse than each rival for every number of people. Print no mean for the free line at 3, say why in one sentence, and call the mean at 5 unsteady or leave it out.
3. **Stein (4.10).** Three or more is right for a common value fixed beforehand. Pulling towards the group's own average needs four or more (Efron and Morris have k - 3 in the factor). The batters use their own average.
4. **Finn and Levine.** Write "approximate", not "represent any". Their conditions: deep enough network; squared error or softmax cross-entropy; learning procedures that do not depend on the order of the examples; for several shots with squared error, no two examples with the same input. Our walks have no input, so the theorem does not cover this world. Say that in the same sentence.
5. **E4 wording.** The exact curve against the exact line (2.930, 3.214) proves that form matters. The network only illustrates it. Write both outcomes of its test beforehand.
6. **E5, sea.** Keep the section whatever the test says, but:
   - refit the monthly averages without the left-out year (errors 0.42 learned, 0.67 believe fully, 1.01 average);
   - name the main comparison now: learned line against "believe June and July fully"; the month's average is second;
   - say beforehand that 21 years are too few. In the training years the gain is 0.24 with interval 0.003 to 0.59, one year supplies 61% of it, and resampling 21 years gives a spread of 0.21 for the mean gain. "Not settled" is the likely result;
   - the five falling slopes mix two causes. The usual size of the departures also falls after June (1.34 to about 0.95). Print the correlations too (0.94, 0.84, 0.81, 0.69, 0.63); they alone support "a warm sea does not stay equally warm". The first drop, to 0.80 in August, is almost all size.
7. **Symbols** (decided in sm-terms.md): I becomes N_task; sigma_b becomes sigma_task; kappa becomes K_0; sigma, mu, m_i, phi_i^*, U accepted. Name once that the Bayesian Inference lesson writes kappa_0 for the same count.
8. **Practice leaks.** 6: remove "theta is a good answer in itself" from the misconceptions of section 7. 2: "one big translation model" is row 1 of your table in section 10; use a project where many data sets are each fitted alone and nothing is shared. 7: "truly alike people" is lab 1's null state, and too few past people does not push alpha to 0 in a steady direction. Give two logs with the spread between people and between walks, and ask which app has alike people, which has noisy walks, and what to do in each.
9. **Sources.** Reread as text before the page relies on them: Finn et al. 2.1 and 2.2, Vinyals et al., Yin et al. I read Bai et al. Theorems 1, 2 and 4: 4.6 is right (no split: wrong in general, right centre and lower error when the data really follow the linear model).
10. **Titles:** the catalogue has "Recurrent Meta-Learners (RL², SNAIL)".

### Answers to the open questions
1. Support or query stays here: the two-level statement cannot be understood without it, and only this world gives the exact answer. M4 links to it and starts from matching conditions.
2. See change 7. I is the identity matrix in the MAML and iMAML formulas; kappa is the slow-copy rate in Meta-RL and the condition number beside conjugate gradients. K_0 carries its unit in its name: it is counted in shots, and the weight reads K / (K + K_0).
3. Keep the sea section, with change 6.

### Optional
Lab 2 appears twice; if the page feels long, section 5 can use F7 alone with a link back to the lab's switch.

## Author's answers to the design review (before the final runs, 25 December 2026)

All ten changes are accepted; none was objected to.
1. "Compare" is taught by the "whose walk is it?" example. The arm that averages past people is called **look up similar past people** and is a rival only.
2. Medians and shares lead; no mean for the free line at 3 or 5 people.
3. Stein: "four or more" for a pull towards the group's own average.
4. Finn and Levine: "approximate", with conditions, and "does not cover our walkers, who have no input".
5. **Outcomes fixed beforehand for the network in the family with runners, 1,000 past people, 20 fresh runs (paired difference line minus network, 95% bootstrap interval over runs, of the median):** if the interval lies above 0.05, the page says "in these runs the network got below the best line". If it touches or lies below 0.05, the page says "not settled in these runs". In both cases the claim that the form matters rests on the exact curve and line only.
6. Sea: monthly averages are refitted without the left-out year. **Main comparison fixed: learned line against believing June and July fully, mean over 21 test years, 95% bootstrap interval over years.** Said beforehand: 21 years are probably too few. The correlations are printed beside the slopes.
7. Symbols: N_task, sigma_task, K_0.
8. Practices 2, 6 and 7 changed as asked.
9. Sources reread as text in stage 2; see the claim ledger's last column when done.
10. Title corrected.
