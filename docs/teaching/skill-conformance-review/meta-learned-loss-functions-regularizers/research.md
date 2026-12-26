# Meta-Learned Loss Functions & Regularizers: research and design (stage 1)

Row M33. Id `meta-learned-loss-functions-regularizers` (checked in `navigation.js`: section "Learn the Learning Algorithm", level advanced, planned, no prerequisites entered, no topic note). Short name `learned-loss`. Sources read 26 December 2026. Only this file was added to the repository. Pilot programs and outputs: scratchpad folder `learned-loss/` (`world.py`, `learn3.py`, `ridge.py`, `evolve.py`, `p1.py` to `p6.py`, `cpu.log`).

**Title:** keep. The lesson teaches both halves.

## 1. The question and its answer

**Question.** We are judged by one score and have only a few examples. Can past tasks teach us *what to train on*, so that ordinary training steps end in a better place?

**Answer in plain words.** Yes. A loss is a function, and it can have numbers of its own. Run the training steps with it on past tasks, judge where they end by the score that counts, and adjust the numbers. With five trips per commuter, a loss with 13 free numbers comes close to the best possible advice. It is far better than plain squared error, and better than training on the judged score itself. But what it found fits in one sentence: *aim about two minutes later, and let no single trip pull too hard.* Written as a formula with three dials, that sentence does as well, and with few past tasks it does better. A small search over formulas finds nearly the same sentence by itself. For penalties it is the same story: the learned strengths are the spreads of the past tasks, and those can simply be counted. With about 100 trips of your own you need no past at all: train on the judged score.

The simple rivals therefore stand in the opening, in sections 1, 4 to 8, in the answer, the closing table and the Readiness line.

**After reading, the learner can**
1. write a loss as a function with learned numbers and say which loop trains what;
2. follow the slope of the judged score back through one training step to the loss's own numbers, by hand;
3. read a learned loss: draw its pull, find its place of rest, and say it in one sentence;
4. separate what a learned loss gains by step size, by a hidden shift and by its shape;
5. learn a penalty per weight and explain why its best value is noise variance over spread;
6. describe a search over formulas and count its cost;
7. check a claim about a learned loss: which step size had the rival, how long was the training, other models, other tasks.

**Prerequisites (exact titles).** Loss Functions (CE, MSE, Focal, Contrastive, Triplet); Regularization (L1, L2, Elastic Net, Dropout); Meta-Learning Problem Formulation; MAML (Model-Agnostic Meta-Learning). Helpful: Learned Optimizers & Learning to Optimize; Implicit MAML & iMAML.

**Short route:** sections 1 to 6 and 8. Section 7 and parts marked "Deeper" can be skipped.

## 2. Taught there, reminded here, new here

| Idea | Owner | Here |
| --- | --- | --- |
| Squared, absolute, Huber and quantile losses, pulls that balance | `loss-functions-ce-mse-focal-contrastive-triplet` | One sentence and link. New: past tasks choose the shape |
| Ridge, L1, prior view of a penalty | `regularization-l1-l2-elastic-net-dropout` | Reminder and link. New: one strength per weight, learned |
| Task, two loops, pull of K_0/K to the average | `meta-learning-problem-formulation` | Reminder: the pull is one dial of every arm |
| Slope through a training step | `maml-model-agnostic-meta-learning` | Reminder. New: the target of the slope is the loss, not the start |
| Slope from a balance point | `implicit-maml-imaml` | Link at the penalty, whose solution is a balance point |
| Learned update rules, long unrolls, judged too early | `learned-optimizers-learning-to-optimize` | One paragraph with the difference (below) |
| Settings carried over from past datasets | `automl-as-meta-learning` | Link |
| Example weighting, augmentation | `meta-learned-data-augmentation-curriculum` | Link only |
| Prior over tasks | `bayesian-meta-learning-bmaml-versa` | One sentence: a counted penalty is a counted prior |
| Evolution strategies | `evolution-strategies-es-cma-es-openai-es` | Link. New: a tree of operations is what changes |

**Loss or optimiser?** Said once, in section 2: a learned optimiser changes *how* we walk; a learned loss changes *where the walk comes to rest*. The loss sees the answers, not only the slope, and can be handed to any optimiser. With a few steps the two cannot be told apart, because a loss multiplied by 3 is a step multiplied by 3.

**Share, split or link:** no published lesson teaches a loss or a penalty as the learned thing. A separate lesson is right. No published page mentions "learned loss", ML3 or MetaReg.

## 3. The world: when do I have to leave?

An advice service tells people how many minutes before the train they must leave home. On the way of many of them lies a level crossing, and sometimes the barrier is down. For a new user it has five logged trips. A minute too early costs 1 (waiting on the platform). A minute too late costs 3 (connections missed). Thousands of trips of past users are on file.

- Task = one commuter. Example = one trip, y minutes. Adapted number φ = the advice. Everything can be drawn on one line.
- Usual time: average 30, spread 5 between commuters. Day-to-day spread one of 1, 1.5, 2, 3, 4. Chance of a hold-up one of 0, .1, .2, .4; its length is exponential with mean 8.
- Judged: 3 per minute late, 1 per minute early, on later trips. For the exam the expected cost is calculated exactly from the commuter's true numbers, so no exam trips are drawn.
- **Best possible:** the belief over all commuters given five trips (grid over usual time, spread and chance), then the advice with the least expected cost. No method can do better on average in this world.
- **Second job, section 6:** commuters without a crossing, but with seven weights: usual time, rain, school day, heavy bag, dark, market day, weekend. Eight trips for seven weights. Some effects are nearly the same for everybody (bag 1 ± .2), some differ widely (rain 4 ± 3, dark 0 ± 2.5). Day noise 3. The best linear rule is known: penalty strength σ²/τ_j² towards the true averages.

Not in the list of taken worlds. A search of the published topic files for "level crossing", "train station", "catch the train" and "leave home" found nothing. The page says that the commuters are invented and that one adapted number is the smallest possible model.

## 4. Statements, with conditions

**S1. A loss is known by its pull.** Let u = y − φ. A trip pulls the advice by v_θ(u) = −∂ℓ_θ/∂φ. Squared error: v = u. Judged score: +3 or −1. One training step: φ ← φ + α[mean v_θ(u) + b − λ(φ − s)], with b the *extra*, λ the pull to the average s of the past trips.

**S2. One step by hand.** Lopsided squared loss: v = p·u above the advice, q·u below. Start φ = 20, trips 18 and 26, p = q = 1, α = .5. Pulls −2 and +6, mean 2, new advice 21. A later trip takes 24: cost 3·3 = 9. Back: ∂φ′/∂p = α·6/2 = 1.5; ∂φ′/∂q = −α·2/2 = −.5; the cost falls by 3 per minute of advice. Slopes −4.5 in p and +1.5 in q. One outer step with η = .1: p = 1.45, q = .85, new advice 21.75, cost 6.75. The fall of 2.25 is exactly .1·(4.5² + 1.5²), because everything here is linear until the advice passes 24. (`p6.py`.)

**S3. Several steps.** D_t = ∂φ_t/∂θ follows D ← (1 − αH)D + α·∂(mean pull)/∂θ, H = −∂(mean pull)/∂φ + λ. No second slope of the judged score is needed. Checked against small changes: gap below 3e-9 for every arm.

**S4. Step and loss cannot be separated.** α and cℓ give the same walk as cα and ℓ (plain descent, no other term). So a free loss compared at a fixed common step also tunes the step.

**S5. Place of rest.** With λ > 0 and a pull that never falls as u grows, there is exactly one place of rest: mean v(y_k − φ) + b = λ(φ − s). For squared error φ = (ȳ + b + λs)/(1 + λ): the shrunk average plus an extra. For other numbers of trips λ is multiplied by 5/K for *every* arm, so that the past keeps counting as the same number of trips (M1's K_0/K).

**S6. Why the judged score is not the best thing to train on with five trips.** Its pulls are only +3 and −1, so it reads one order statistic of five trips. The mean, or a capped mean, uses all of them; what the mean aims at wrongly is repaired by an extra learned from the past. The extra is right on average over the family, not for each commuter. This stays as an error when trips are many, and there the judged score wins.

**S7. Penalty per weight.** w = (XᵀX + Λ)⁻¹(Xᵀy + Λμ). Slope: ∂w/∂log λ_j = A⁻¹e_j λ_j(μ_j − w_j). For squared error, linear rules, independent effects with averages μ_j and variances τ_j², noise variance σ²: the best is λ_j = σ²/τ_j². Only means and variances enter, so the bell shape is not needed for "best linear rule".

## 5. The story

| # | Section | What it adds | Bridge |
| --- | --- | --- | --- |
| 0 | Opening (visible) | Five trips, a barrier, late costs three times as much. What should we train on? Says at once that a one-sentence rule does as well | |
| 1 | **Judged by one score, trained on another** | The three obvious plans on one commuter and on all: average, judged score, pull to the past average. The gap to the best possible | Which loss would end in the right place? |
| 2 | **A loss with numbers of its own** | Loss as pull; two loops; loss or optimiser | How do we know which way to change p? |
| 3 | **One step, followed backwards** | S2 by hand; S3 in one line; lab 1; ML3's form of the same chain | Now free the whole shape |
| 4 | **What thirteen free numbers find** | The learned pull drawn beside squared and judged pulls; scores; the sentence; the sentence as dials; how many past commuters each needs; lab 2 | A learned loss often looks much better than that. Why? |
| 5 | **Where a big gain comes from** | Five steps at a common step size: the staircase; longer training; ML3's fixed .001 for both sides; Raymond's own check | So far the data part. What about the penalty? |
| 6 | **A penalty learned from past tasks** | Seven weights, eight trips; learned strengths = noise over spread; counting does it too; MetaReg and its missing rival; lab 3 | Can we search the formula itself? |
| 7 | **Searching for formulas** | Trees, swap and change; our small run finds the sentence; Baikal and label smoothing; the bill | Does any of it carry over? |
| 8 | **Longer, elsewhere, and when to do it** | More trips, other routes, another model, published transfer results; decision table; answer to the opening | Practice, Readiness, reading |

Deeper parts: S5's uniqueness; S7 derived; Barron's one-dial family; losses that adapt to the task or during the training (MeTAL, AdaLFL).

## 6. Pilot numbers

All development seeds; none will be reused. Cost per trip in minutes, exact expectation, lower is better.

**6.1 Final form of the main experiment** (`p6.py`: 300 past commuters, one seed; exam 2,000 new commuters; step .3, 60 steps, every arm at rest):

| Trained on | Learned numbers | 5 trips | 20 trips | 100 trips |
| --- | --- | --- | --- | --- |
| squared + pull to the average | 1 | 6.893 | 6.426 | 6.067 |
| judged score + pull | 1 | 6.452 | 6.018 | **5.626** |
| squared + pull + extra | 2 | 6.388 | 6.127 | 5.820 |
| five trips sorted, a weight for each, no training steps | 6 | 6.296 | – | – |
| same as squared + extra, capped above | 3 | 6.265 | 6.079 | 5.799 |
| capped above and below | 4 | 6.256 | 6.003 | 5.685 |
| **free loss** | 14 | **6.252** | 6.003 | 5.690 |
| own 75% point, no past | 0 | 6.667 | 6.025 | 5.625 |
| best possible | | 6.183 | 5.942 | 5.602 |

Learned: extra 1.6 to 2.0, cap above 1.7 (two caps) or 5.3 (one cap), cap below 3.3. The past average alone, without any trip, costs 9.14 (another exam list). So the free loss closes about 90% of the way from the plain loss to the best, and three dials close 88%. At 20 trips capped, free, judged and the own 75% point lie within .02. At 100 trips judged and the own 75% point win.

Capped above and free differ by .013; the free loss is far from needed. The search lists: all dials are learned by the same outer steps from the same start (tuned squared + extra), so there is no list with an edge. In an earlier version the step was limited at 3 and one arm reached the limit; the limit is now 20 and in the final form the step is fixed for all.

**6.2 Number of past commuters** (earlier form, step learned too, 30 steps, one seed each, exam list with best 6.140):

| Past commuters | squared + extra | two caps + extra | free | free, stopped on a quarter of the past |
| --- | --- | --- | --- | --- |
| 20 | 6.444 | **6.247** | 6.379 | 6.317 |
| 100 | 6.361 | **6.234** | 6.250 | 6.268 |
| 1,000 | 6.357 | 6.217 | 6.193 | **6.187** |

One past set per row, so "the dials are better with few past commuters" is a hint until E2 has run. With 40 past commuters in a still earlier form (`p2.py`): two caps 6.216, free 6.252.

**6.3 Where a big gain comes from** (`p4.py`: five steps from the average trip, no pull; best 6.110):

| Trained on | step | after 5 steps | after 1,000 |
| --- | --- | --- | --- |
| squared, step .1 as for the learned loss | .1 | 8.085 | 6.894 |
| squared, own best step | .35 | 6.787 | 6.894 |
| + extra | .35 | 6.310 | 6.359 |
| + two caps | .83 | 6.171 | 6.221 |
| free loss, step .1 (two starts) | .1 | 6.196 / 6.156 | 6.215 / 6.204 |

A report that shows only the first and the last row says "1.9 minutes better" (8.085 to 6.196). The named stairs lead down to 6.171, a fall of 1.91: 1.30 is the step size, .48 the extra, .14 the caps. In this order; another order divides them differently, and the page says so.

**Longer training.** The learned losses lose only .02 to .06 when they walk on to rest, because their place of rest is good. The harm appears when the shift is hidden in the *start* instead of the loss: start 14.8 minutes above 30, no pull, 30 steps: 6.312; the same after 300 steps: 6.894 (`p2.py`). A loss learned on a single step: 6.341 after 1 step, 6.347 after 1,000. So "learned short, fails long" did **not** happen for our loss, and the page says that. Raymond and colleagues do report it for networks (ledger).

**An instability found on the way.** With a learned step (1.85), the two-cap arm oscillated when used with 2 trips and a stronger pull: 7.268 against 6.641 for the free loss. This was the step, not the loss. Reason for fixing the step in the final form.

**6.4 Penalties** (`ridge.py`; typical miss in minutes without day noise, 4,000 new commuters, 8 trips; best 1.729, average of the past only 5.493, own trips only 6.135):

| Past commuters | one strength to 0 | one strength to counted average | seven learned strengths and centres | seven counted |
| --- | --- | --- | --- | --- |
| 10 (two seeds) | 3.07, 2.93 | 2.36, 2.35 | 2.42, 1.95 | **1.93, 1.84** |
| 30 (two seeds) | 2.92, 2.93 | 2.30, 2.38 | 1.91, 1.94 | **1.78, 1.81** |
| 300 | 2.92 | 2.29 | 1.734 | 1.731 |

Seven strengths help a lot over one. That they are *learned* through the training does not: counting the spreads of the past weights does as well or better.

**6.5 Formula search** (`evolve.py`, 300 past commuters, about 600 candidates, 2 seconds). Three searches: `min(u + 1.8, 6.3)` twice, cost 6.192, and one longer formula, 6.246. On the same past and exam the free loss had 6.168 and two caps + extra 6.175. The search was given u, the constants 1, 2, 4, and + − × min max tanh abs; `min` makes a cap easy to write, which the page says.

**6.6 Another model** (usual time and a rain number, 10 trips, losses taken over unchanged, one seed): plain 6.793, judged 6.423, capped both sides alike 6.349, extra only 6.321, free 6.289, two caps 6.277. The losses carry over to a second weight, with the lead of the caps shrinking to .04.

**6.7 Computing used:** 9.6 processor minutes of 20 (573 seconds: `cpu.log`; `p3.py` wrote its line twice and is counted once; two crashed runs are an estimate of 60 s). Peak memory about 200 MB. The stop is at 16.

**What was changed after a look.** The first version hid the extra in a learned start; it was moved into the loss because it is easier to see, and the squared arm keeps its score (6.335 and 6.310 on different past sets). The step and the number of steps were frozen after 6.3's instability. World and costs were never changed.

## 7. Experiment plan, fixed now

Past sets: seeds 201 to 208. Exam lists: 301 (3,000 commuters, 5 trips), 302 (1,000; 20 trips), 303 (600; 100 trips), 304 (hold-up chance .4), 305 (no crossing), 306 (hold-ups of mean 20), 307 (rain model). Outer: Adam, .05, 250 updates, whole past each time. Inner: step .3, 60 steps; used elsewhere: step .1, 600 steps, pull × 5/K.

| Run | Size | Minutes |
| --- | --- | --- |
| E1 all arms of 6.1, 300 past commuters | 8 seeds | 2.3 |
| E2 squared + extra, two caps, free; free and two caps also with stopping on a quarter of the past; 30 past commuters | 8 seeds | 1.1 |
| E3 staircase of 6.3, plus "shift in the start" | 8 seeds | 1.1 |
| E4 penalties, 10, 30, 300 past commuters; the learned arm also started from the counted strengths | 8 seeds | .7 |
| E5 formula search | 8 seeds | .3 |
| E6 exams 302 to 307, best possible | – | .7 |
| **Sum** | | **6.2; with the pilots 15.8** |

Cut, written now: if E1 passes 3 minutes, E3 and E5 use 5 seeds. At 16 minutes I stop and ask. Remaining 4 minutes: tests, claim checks, solution runs.

**Success, as numbers** (mean difference over the 8 past sets, t interval; interval over commuters beside it; every seed shown).

| Claim | Success | What could come out otherwise |
| --- | --- | --- |
| Free loss beats squared + pull and judged at 5 trips | upper end below 0 for both | then nothing to explain; the page says so |
| Free loss against squared + extra | upper end below 0 | shape earns nothing beyond the extra |
| Two caps + extra draw with the free loss, 300 past | whole interval within ±.04 (a third of the gap between extra and free) | the better one is named |
| With 30 past commuters the dials are ahead of the free loss, also of the stopped one | upper end below 0 | then few past tasks do not hurt it here |
| Step size is the largest part of the staircase | larger than the other two parts in all 8 seeds | order printed as found |
| Judged score ahead of the free loss at 100 trips | upper end below 0 | crossing point lies further out |
| Counted strengths no worse than learned ones at 10 and 30 | upper end of counted minus learned below +.05 | learning earns something with few tasks |
| Formula search finds extra + cap | in at least 5 of 8 searches, read by hand, all 8 printed | fewer: only the count is printed |
| Other routes, rain model | direction and interval only | |

The draw counts only because the same exam separates extra from free by about .13.

## 8. Drawings

1. The way to the station: house, barrier, platform; five trips as dots on a line of minutes, advice as a post, early and late cost as slopes (section 1).
2. Two loops: inner steps move the post, outer arrow goes back into the dials of the loss (2).
3. The hand step with numbers on every arrow, forward above, backward below (3).
4. **Main picture:** pull against surprise: squared (line), judged (two levels), free loss (13 points, all 8 seeds thin), and the sentence as a bent line (4). The same axes return in 7 for the formula found.
5. Staircase from 8.1 to 6.2: step, extra, caps, with the best possible as floor (5).
6. Seven weights: spread of the past effects as bars, strength of each penalty beside it (6).
7. A formula as a tree, one swap and one change (7).
8. Cost against number of own trips 5, 20, 100: free loss, dials, judged score, best possible (8).
No green; the hue of a loss stays the same in 4, 5, 7 and 8; labels beside the marks.

## 9. Labs (open with a result)

- **Lab 1, one step backwards:** trips, p, q, later trip. Shows new advice, cost, both slopes, "take the outer step". Values of practice 1 are left out of the opening state and searched for.
- **Lab 2, draw your loss:** extra, cap above, cap below, for one commuter with five draggable trips and for 200 exam commuters. Shows where each loss comes to rest, the average cost, the learned loss as shadow. The numbers come from the page's own 200 commuters and the caption says why they differ from the table.
- **Lab 3, seven strengths:** one common strength or counted strengths; number of past commuters 10, 30, 300; the seven weights of one new commuter against the truth.

## 10. Practice (answers here only)

1. **One step, by hand.** Start 30, trips 28, 29, 37, α = .3, p = q = 1, a later trip of 33. New advice 30.4, cost 7.8, slopes −2.1 in p and +.9 in q (run in `p6.py`).
2. **Same walk.** A learned loss is four times the squared loss and is used with step .05. Which step gives the plain loss the same walk, and what does a comparison at .05 for both show? Step .2; only a tuned step.
3. **Read a pull.** v(u) = min(u, 4) + 1 with trips 30, 31, 45 and no pull to the average: rest where the sum is 0. Try φ with 45 capped: (30 − φ) + (31 − φ) + 4 + 3 = 0 gives φ = 34; check: 45 − 34 = 11 > 4. The average is 35.33.
4. **Counted penalties.** Noise 4, spreads 2 and .5: strengths 4 and 64. Which effect may the eight trips change? The first.
5. **Judge a report.** "Our learned loss needs a third of the steps of cross-entropy, both with step .001; 11,000 trainings went into the search." Missing: own step for the rival, a tuned known loss (label smoothing), full training length, another data set, the bill per use.
6. **Coding.** Add a dial that lets the pull fade for trips far above the advice. Does it help with 300 past commuters? One pilot run: no clear gain (6.194 against 6.179 without). To be repeated on the final seeds before it is printed.
7. **Open.** Change the cost to 1 : 1. What should the extra become, and why not 0? (Hold-ups pull the mean above the middle, so the extra should be negative for squared error.) To be run before it is printed.

## 11. Symbols

Kept: θ = what the outer loop learns, here the numbers of the loss; φ the adapted number; α, η, J, K, σ, τ_j only as spread of one effect.

| New here | Meaning | In the papers |
| --- | --- | --- |
| u | *surprise*: trip minus advice, y − φ (u is S1's hue arrow and M3's chance elsewhere) | y − f(x) |
| v_θ(u) | *pull* of one trip; v_i is the query slope in M13, always with index | −∂M/∂f |
| b | *extra*: a constant pull (b is also a sine shift in M13) | – |
| p, q | the two numbers of the hand case | – |
| s | average of the past trips | – |
| λ, λ_j | pull to the average; strength for weight j | MetaReg: φ_i |

Conversion said on the page: ML3 calls the numbers of the loss φ and the model θ, the reverse of this module. *Pull* already means "towards the past average" in M1, M6, M10; here every trip pulls, and the pull to the average is written out in full.
Words: *judged score*, *place of rest*, *free loss*, *dial*, *staircase*, *counted* (from past tasks, without training through steps).
World to reserve: advice service for commuters with a level crossing; seven effects on the way. Seeds 201 to 208, 301 to 307.

## 12. Links

Out: the prerequisites; `learned-optimizers-learning-to-optimize`, `implicit-maml-imaml`, `automl-as-meta-learning`, `bayesian-meta-learning-bmaml-versa`, `meta-learned-data-augmentation-curriculum`, `evolution-strategies-es-cma-es-openai-es`. In, proposed for the coordinator: a sentence in the loss-functions lesson (quantile or Huber part) and in the learned-optimizers lesson.

## 13. Claim ledger

[T] text of the paper read, extracted from the PDF, the cited part itself. [A] abstract page only. Exact sections are opened again before stage 2 prints them.

| Claim | Source and place | Conditions | Read |
| --- | --- | --- | --- |
| Learned loss = a network with two hidden layers of 40 units that sees target and prediction; its numbers follow the slope of the task loss through the updated model | Bechtle et al., arXiv 1906.05374v4 (2021), sec. III-A, eq. 2 to 6, algorithm 1 | regression, classification | T |
| Outer update after every inner step worked better for them than after M steps | same, sec. III-A | "in practice" | T |
| Sine regression and digit pairs: both sides use the same fixed step .001; learned loss ahead on new tasks; one meta-train task, 5 seeds | same, sec. IV-A1, fig. 2 | no search of the step for the plain loss is reported there | T |
| Extra knowledge at past-task time (true frequency) gives a loss without the false valleys | same, sec. III-C, IV-B1, fig. 5 | one-parameter sine | T |
| The same learned loss used on policies with other numbers of layers | same, sec. IV-A3, fig. 4 | reinforcement learning, two environments | T |
| Trees from log, square, root, + − × ÷, labels and predictions; 80 trees per generation, 6 kept; then CMA-ES on the coefficients | Gonzalez and Miikkulainen, arXiv 1905.11528, sec. III | the square and the root are garbled in my text copy: look at the PDF page before printing | T |
| Baikal: −(1/n) Σ [log y_i − x_i / y_i], x the truth, y the prediction; found in a single run with 2,000-step trainings | same, sec. IV-B, eq. 1 | sign and brackets to be checked on the page itself | T |
| MNIST accuracy .9899 cross-entropy, .9933 Baikal, .9947 with coefficients, 10 trainings each | same, sec. IV-C | step .01 for all; no search for cross-entropy reported | T |
| Lowest loss near a prediction of .71, not 1: it holds back confidence | same, sec. V-A | two classes | T |
| Any amount of label smoothing can be written as a TaylorGLO loss | Gonzalez, Qiu and Miikkulainen, arXiv 2010.00788v5 (2025), theorem 3, appendix F | behaviour of the learning rule; third-order polynomial loss | T |
| A search found a loss that behaves like label smoothing, without being told of it | Raymond et al., arXiv 2209.08907v3, appendix A.5 | start and end of training compared | T |
| "A proportion" of earlier gains likely comes from implicit tuning; gains hard to obtain against heavily tuned baselines | same, sec. 5.1 | authors' own words, their experiments | T |
| At a small step the gain is artificially large; at a near-optimal step a gain remains | same, sec. 5.5, fig. 8 | CIFAR-10, AllCNN-C, 5 runs each | T |
| Carried from CIFAR-10 to CIFAR-100, all learned losses were worse than cross-entropy on AlexNet and VGG-16 | same, sec. 5.1.1, table 4 | the best of 5 losses per method; other networks had some success | T |
| GLO: 11,120 partial trainings, about 171 GPU days on PreResNet-20; EvoMAL 1.7 GPU days | same, sec. 5.2.1 | GLO's figure is quoted there from the TaylorGLO paper, not measured anew | T |
| Penalty Σ φ_i abs(θ_i) on the last layers, learned so that steps on domain a lower the loss on domain b; then frozen for a final training | Balaji et al., NeurIPS 2018, sec. 3.2, 3.3, algorithm 1 | image and review domains; a strength may be negative | T |
| PACS, art painting, ResNet-18: 79.9 without, 83.7 with weighted L1, 83.2 weighted L2, 79.7 plain L1 | same, table 4 | plain L1 has all strengths 1; no search of one common strength is reported | T |
| PACS average 79.9 to 81.7 (ResNet-18), 82.6 to 83.6 (ResNet-50) | same, table 2 | 5 runs | T |
| One shape dial covers squared, Charbonnier, Cauchy, Geman-McClure and Welsch losses, and can be learned with the model | Barron, arXiv 1701.03077v10 (2019), eq. 1, fig. 1 | the likelihood form is needed to learn the dial | T |
| Offline learned losses are judged on the first few steps and favour a good start over a good end; remedy: update the loss during the training | Raymond et al., arXiv 2301.13247 | | A |
| A loss that adapts to each task (MeTAL) | Baik et al., ICCV 2021, arXiv 2110.03909 | few-shot | A |

The survey arXiv 2406.09713 was too large for my reader and is not used.

## 14. Open questions

1. The main result is again "one sentence does as well as the free rule", as M32 set out to show and in the end did not find. Here the reason is exact and drawable, and the formula search finds the sentence without help. Agreed as the centre?
2. Final runs end at 15.8 of 20 minutes. May I use the last 4 for tests and solution runs without asking again?
3. Section 7 is off the short route. Evolved losses belong to this row; should it be on it?

## 15. Summary

**Story in ten lines.** (1) Five logged trips, a barrier on the way, and being late costs three times as much as being early. (2) The average ends too early; training on the judged score itself listens to too little of five trips. (3) A loss is a pull, and the pull can have numbers of its own. (4) One step followed backwards by hand shows which way to change them. (5) Thirteen free numbers come close to the best possible advice. (6) What they found is one sentence, aim later and cap each trip, and as three dials it does as well, better with few past commuters. (7) At a common step size a learned loss looks far better than it is: most of that staircase is step size. (8) A penalty per weight can be learned too, and equals the counted spreads of the past. (9) A search over formulas writes the same sentence; published searches found something close to label smoothing, at a price. (10) With a hundred trips of your own, train on the judged score and leave the past alone.

**World.** Advice service for commuters: one number each (exact best answer), and seven effects (exact best linear rule).

DESIGN READY

---

## Design review (26 December 2026, by the SSL reviewer)

**APPROVED WITH CHANGES.** The world is right for the job: one number, an exact best answer, and a loss that can be drawn and read. The centre holds with 300 past commuters. Four things change: two missing rivals, one of which beats the free loss; the claim about few past commuters needs more past sets; counting the penalties needs a condition; and one published cost was measured on another data set than the ledger says.

Checked with own programs (`scratchpad/smreview/m33`: `my.py`, `main.py`, `stairs.py`, `pen.py`, `form.py`). The place of rest is found by halving an interval, not by walking; the dials are found by plain trying, not by slopes. For the free loss, the learned penalties and the formula search I used the author's programs. New past sets (seeds 1 to 6), a new exam list (seed 950: 3,000 commuters with 5 trips, 800 with 20, 400 with 100). None of these seeds may be used in the finals. Processor time 7.1 minutes, one more than planned.

### 1. Hand example, 75% point, best advice
- S2 and practices 1 to 4 are right. The 75% point follows in one line: at rest 3 · (share of trips above) = 1 · (share below), so a quarter lies above.
- The cost formula agrees with 2 million drawn trips (6.879 and 6.882).
- The best possible comes out as the author computes it. On my exam: 6.167 with 5 trips, 5.700 with 20, 5.890 with 100. (The author's 6.183 belongs to another exam list. Print one list only.)
- **"Every arm at rest" is not true for the judged score**: the author's own output gives 6.422, 6.452 and 6.542 after 30, 60 and 600 steps. Tuned *at* its true place of rest it scores 6.436. Tune it there, or name the 60 steps.
- S5 asks for a pull that never falls. The learned free pull does fall in places (−2.0 to −4.4; 11.7 to 8.3). Say that its walk came to rest in the runs, not that S5 guarantees it. For the judged score "is 0" must read "changes sign".
- S3's comparison with small changes was printed for squared, two caps and free only, not "for every arm".

### 2. The centre, with four new past sets of 300 commuters

| Trained on | dials | 5 trips | 20 trips | 100 trips | minus free (sd over sets) |
|---|---|---|---|---|---|
| squared + pull | 1 | 6.885 | 6.201 | 6.322 | +.657 (.005) |
| own level + pull | 2 | 6.468 | 5.795 | 5.934 | +.240 (.018) |
| judged + pull | 1 | 6.436 | 5.773 | **5.913** | +.207 (.011) |
| squared + pull + extra | 2 | 6.356 | 5.899 | 6.089 | +.128 (.008) |
| **judged score with a rounded corner** + pull (new) | 2 | 6.295 | 5.791 | 5.976 | +.066 (.012) |
| extra + cap above | 3 | 6.246 | 5.853 | 6.066 | +.017 (.010) |
| extra + two caps | 4 | **6.224** | 5.791 | 5.996 | **−.005 (.002)** |
| free loss | 14 | 6.228 | **5.772** | 5.974 | 0 |
| **belief counted from the past** (new) | – | **6.167** | 5.701 | 5.891 | −.061 (.007) |
| own 75% point | 0 | 6.644 | 5.769 | 5.913 | |

So the sentence does as well as the free loss, in every one of the four sets. At this size 8 past sets are plenty.

**Is the comparison fair?** The sentence was indeed written after looking at learned losses. That is allowed, if the page says so and the finals use past sets and an exam that nobody has looked at. Forms, starts and number of outer steps are fixed from here on. The formula search supports the sentence, but it was handed `min`, so it is no independent proof.

**What does the learner take home if the free loss brings no better score?** A way of working, and it should be the lesson's last line but one: *learn the loss freely, draw it, say in one sentence what it does, then tune that sentence.* The free loss was the instrument that found the dials. Nobody had them beforehand. That is a good lesson.

### 3. Missing rivals
- **Judged score with a rounded corner.** The pull goes from −1 to +3 in a straight line over a width w. Two dials. It answers the natural question "is the trouble only the corner?": two thirds of the gap between judged and free close, not all. It is also the best picture for S6.
- **Belief counted from past commuters.** Average, spread and the shares of the 20 kinds of commuter counted from the past, then the advice with least expected cost. It reaches the best possible with 300 past commuters, and **6.174 with only 30**, where the free loss has 6.358. It was *told* the form of the world: normal days, exponential hold-ups, the list of spreads and chances. It belongs into the main table with this note, and into the answer: "If you know how the numbers arise, count that and calculate. A learned loss is for those who do not." M37 owns the method: two sentences and a link.
- Average plus a fixed margin is "squared + extra" and is there.

### 4. Where the big gain comes from

| Order of counting | step | extra | caps |
|---|---|---|---|
| step, extra, caps | 1.23 | .53 | .12 |
| extra, step, caps | .97 | .80 | .12 |
| caps first (they do nothing alone) | 1.08 to 1.23 | .65 to .80 | .00 |

The step is the largest part in every order: print the two orders. But the plain loss had too few steps, not only too small a step: with step .1 it scores 8.11 after 5 steps, 7.20 after 10 and **6.88 after 20**, the same as the best step after five. So the sentence is "most of it is how far five steps can walk", and the stair is called **"distance walked"**. For squared error this is exact: five steps with α close the share 1 − (1 − α)^5 of the way, 41% at .1 and 88% at .35. One line, worth printing.

### 5. Few past commuters: not settled

Six past sets of 30:

| Set | 1 | 2 | 3 | 4 | 5 | 6 | mean minus free |
|---|---|---|---|---|---|---|---|
| two caps + extra | 6.299 | 6.287 | 6.246 | 6.238 | **6.420** | 6.230 | −.071 (sd .092) |
| free | 6.333 | 6.356 | 6.325 | 6.412 | **6.337** | 6.384 | 0 |

The interval is about −.17 to +.03. Eight sets give a half-width near .08, so E2 as planned is likely to end undecided. **Use 16 past sets for the comparison with 30 commuters.** Stopping early on a quarter of the past did not help (+.054, sd .150). Until the finals, "better with few past tasks" stands neither in the answer nor in the summary. If it stays open, the page says "no worse".

### 6. Penalties: counting needs enough trips from each past commuter

Typical miss, five past sets each (best 1.73):

| Trips of each past commuter | past commuters | learned | counted |
|---|---|---|---|
| 28 | 10 | 1.97 to 2.13 | **1.90 to 2.04** |
| 28 | 30 | 1.82 to 2.01 | **1.76 to 1.83** |
| 12 | 10 | 2.78 to 3.56 | 2.46 to 2.84, once **4.85** |
| 12 | 30 | **1.89 to 2.25** | 1.81 and 1.96, three times **4.92 to 5.87** |

With 28 trips for seven weights the counted strengths are as good or better. With 12 the simple count (fit each commuter alone, subtract the noise) breaks down now and then. The learned strengths do not. This is a real case for learning, and the page should show it: **print both lengths**. Then either count by likelihood instead (a few lines; it needs no separate fit for each commuter) or state the condition. My runs do not show whether the likelihood count repairs it. The other conditions of S7 stand: linear rule, squared error, equal noise, independent effects. Border: the count is a prior counted from tasks (M37), and M38 asks what such a prior is worth as a guarantee. One link each.

### 7. Formula search and published sources

Six new past sets: five formulas contain both a shift and a cap (6.219 to 6.249), one only the shift (6.362). This is worth **one paragraph and one drawing at the end of section 4**, with trees, Baikal and the published bill as a deeper branch. That keeps it off the short route.

| Claim | Result |
|---|---|
| "GLO: 11,120 partial trainings, about 171 GPU days on PreResNet-20" | **Do not print it so.** The TaylorGLO paper (arXiv 2002.00059, 6.2) gives 11,120 for **MNIST**, and in that version names no GPU days. Raymond et al. attach both numbers to CIFAR-10 and cite it. Print: "11,120 partial trainings on MNIST; TaylorGLO's best function there needed 448." Leave the 171 out, or name it as Raymond's figure whose origin was not found |
| Implicit tuning, Raymond et al. 5.1 and 5.5 | confirmed. **Print both halves**: at a badly chosen step the lead is artificially large, *and* with a tuned step their loss stayed ahead, which they read as "not primarily" a step effect. The second half limits our staircase to our world |
| ML3: step .001 for both sides, one meta-training task, 5 seeds | confirmed |
| Baikal .9899, .9933, .9947; 10 trainings each; step .01 | confirmed in the text copy. The formula itself still has to be looked at on the page |
| MetaReg table 4: 79.9, 79.7, 83.7, 83.2 | confirmed. No search of one common strength was found: "is not reported" |
| AdaLFL, arXiv 2301.13247 | opened: the loss is updated after every training step; CIFAR-10 with VGG-16 took 5.56 hours against 1.50 plain and 1.85 with an offline loss (one card, table 7). May be printed after the author has opened it |
| MeTAL | abstract only: one clause, no number |
| Barron; theorem 3 on label smoothing | Barron not reopened; theorem 3 seen in the text copy |

### Changes

1. Main table with the two new rivals, a column "told", one exam list, and the judged score tuned at its place of rest.
2. Answer and opening: the sentence does as well as the free loss (300 past commuters); counting a belief does better if the form of the world is known; with about 100 trips the judged score wins.
3. The working rule "learn freely, draw, say, tune" as the lesson's take-home, and an honest line that the sentence came after looking.
4. Few past commuters: 16 sets, wording as in point 5.
5. Staircase: "distance walked", two orders, the 41% and 88%.
6. Penalties: 28 and 12 trips for each past commuter; condition or likelihood count.
7. Formula search into section 4 as a paragraph; section 7 becomes the deeper branch.
8. Claims about published costs and step sizes as in point 7.
9. Practice 6 and 7 only after they have been run on final seeds. Lab 2 must not show practice 3's trips.
10. Seven sections on the reading path, body at most 4,800 words. *Pull*: write "pull of a trip" and "pull to the average" in full every time.
11. **Borders.** M13: slope through a step. M16: slope at a balance point. M32: how we walk; here, where we come to rest. M35: settings from past data sets. M37: belief counted from tasks. M38: guarantee. M34 (not written): weights of examples and augmentation; this lesson says only that a cap is a weight on a trip. Published loss lesson: quantile and Huber; published regularisation lesson: one common strength.

### The author's questions
1. **Centre:** yes. The finals must carry it for 300 past commuters; few past commuters are a separate claim. 2. **Time:** up to 20 minutes, granted by the coordinator. 3. **Formula search:** off the short route.

**Computing.** Planned finals 6.2 minutes. Added: eight more sets with 30 commuters about 1.1; rounded corner about .4; counted belief for 5 trips and 1,000 exam commuters about 1; penalties with 12 trips about .3. Together about 9.0, with 9.6 used **about 18.6 of 20**. If time runs short, E3 goes to 5 sets first, then the belief to 4 sets. The 16 sets are not cut.

---

## Stage 2: checks of the review and the frozen plan (26 December 2026, before any final run)

Programs: `public/learn-code/learned-loss/`. They were written again for the lesson: the place of rest is found by halving, dials are found by trying, only the free loss is learned by slopes.

**Checked with these programs, on used-up lists only** (past sets 1, 5, 700, 701; exam 950):

| Point of the review | Own check |
|---|---|
| Table with 300 past commuters, set 1 | agrees in every arm to .001 (free loss 6.223 against 6.224) |
| 30 past commuters, sets 1 and 5 | agrees in the forms with dials to .002; free loss 6.336 and 6.356 against 6.333 and 6.337 |
| Counted belief 6.168 (300) and 6.172, 6.181 (30); best possible 6.167 | agrees |
| Step, extra, caps from 8.114 to 6.234; extra first 7.319 | agrees. "Caps alone do nothing" holds only at step .1. With an own step, caps without an extra reach 6.463, because a low cap below and a higher one above also push the advice up |
| With 12 trips the simple count breaks down | It must first leave out commuters whose trips cannot tell seven weights apart (with 300 past commuters some matrices have no inverse). **Counting by likelihood (EM) did not break down**: 2.15, 2.30 (10 past), 1.99, 1.87 (30 past), against 3.18, 4.39 and 2.34, 2.54 learned. So "a real case for learning" is open; the finals decide |

After that check the learned penalties get three splits of the trips for few past commuters (the losing arm in its best sensible form). Starting them from the counted strengths changed nothing (3.28 against 3.18), so that arm is dropped.

**Replaced from stage 1:** answer, table 6.1, staircase 6.3, penalties 6.4 and story rows 4, 5, 6, 7 are decided by the runs below. Dropped: sorted weights (a seventh way to say the same), stopping early for two caps.

**Frozen runs.** World, forms, starts, tries (4 + 140 for dials, 250 outer steps for the free loss) and lists do not change any more. No list of settings has an end: the tries walk freely; the scores two units of logarithm to both sides of the chosen pull are saved for every arm.

| Run | Past sets | Seconds, estimate |
|---|---|---|
| `main_run.py 300`: all arms, exams 301 to 306 | 201 to 208 | 100 |
| `main_run.py 30`: all arms and the free loss with stopping, exams 301 to 303 | 201 to 216 | 130 |
| `stairs.py`: all eight combinations, shifted start, free loss at step .1 | 201 to 208 | 50 |
| `penalties.py`: 28 and 12 trips; 10 and 30 past (8 sets), 300 past (2 sets); exam 308 | 201 to 208 | 30 |
| `formulas.py` | 201 to 208 | 35 |
| `elsewhere.py`: rain model, list 307 | 201 to 208 | 10 |
| `practice_dials.py` | 201 to 205 | 23 |

Used so far 573 + 107 = 680 seconds. With these about 1,060; limit 1,200. **Cuts, in this order:** stairs to 5 sets, then the belief to 4 sets, then practice to 3. The 16 sets are not cut.

**Success, as numbers** (mean over past sets, 95% t interval over sets; an interval over exam commuters beside it):

| Claim | Holds if | Else the page says |
|---|---|---|
| Free loss beats squared + pull and judged + pull, 5 trips, 300 past | both upper ends below 0 | not better |
| The sentence (extra + two caps) does as well as the free loss, 300 past | whole interval within ±.04 | names the better one |
| It does better with 30 past commuters | upper end below 0, over 16 sets | "no worse" if the interval lies below +.04, otherwise "open" |
| Rounded corner closes part of the gap only | rounded minus free: lower end above 0 | the corner is all |
| Counted belief beats the free loss | upper end below 0 | level |
| Judged score wins at 100 trips against the free loss | upper end below 0 | level |
| Distance walked is the largest stair in both printed orders | in all 8 sets | the count |
| Learned penalties beat both ways of counting with 12 trips | upper end below 0 against each | names who wins |
| Formula search finds extra and cap (extra over .5 minutes; the pull rises by less than a tenth of its first slope from 20 to 40 minutes) | in at least 5 of 8 | only the count |
| Changed worlds, rain model | no success line: direction, interval | |

### A fault in the search for dials, and its repair (written before the repair was run)

The first final runs are finished (171 + 212 + 42 + 41 + 21 + 9 seconds). In the staircase the richer setting "step, extra, caps" came out exactly like "step, extra" in 4 of 8 sets: the search by trying had not found the caps. The same search tuned the dials of the main tables, so those were looked at first, **by the scores on the past commuters only**. A form that contains another one can never have a worse best score. Signs of the fault: 300 past, set 206: two caps 6.419, the same as one cap, with the lower cap at 72 minutes; 30 past, set 211: one cap 6.284, worse than no cap (6.273); set 213: two caps 5.948, worse than one cap (5.944). So the fault exists there too, in few sets and small.

**Stuck** means: the past-commuter score of the setting kept in the first run is more than .003 above the lowest past-commuter score that the repaired search finds.
**Repair, the same for every form with more than one dial, all sets, both tables, the staircase and practice:** three searches instead of one, and the setting with the lowest past-commuter score is kept. (1) the first search; (2) the same with another seed (seed + 1,000); (3) the same, started from the tuned next smaller form, with the new dial nearly without effect (extra 0; a cap at 10 minutes; width .5 minutes; level .75). The number of tries for each search stays. The exam is not looked at before all settings are fixed.
**Not repeated:** *squared* and *judged* have one dial; in all 24 sets neither of the four neighbours (factor e and e² to both sides) is better by .0001. The free loss is not found by trying. It keeps its start and its slopes; so the forms now get 432 trials against its 250 updates with slopes plus the 144 trials of its start, and the page or the provenance file says so.
First results stay in `runs/first/`.

---

## Result of the final run (26 December 2026)

After the repair, exam lists 301 to 308. All means and intervals: `public/learn-code/learned-loss/results.json`, `summarise.stdout.txt`.

| Claim of the frozen plan | Outcome |
|---|---|
| Free loss beats squared and judged | holds: +.588 ± .014 and +.201 ± .018 in its favour; also over the extra, +.118 ± .013 |
| The sentence draws, 300 past | holds: −.003 ± .011, inside ±.04 |
| The sentence is better, 30 past | holds: −.130 ± .097, 15 of 16 sets; without set 203 −.093 ± .061; against the free loss stopped early −.076 ± .053 |
| Rounded corner closes a part | holds: still .068 ± .019 behind the free loss, about two thirds of the gap from the judged score closed |
| Counted belief beats the free loss | holds: −.076 ± .014 |
| Judged score wins at 100 trips | holds: −.092 ± .024; at 20 trips level (−.012 ± .020) |
| Distance is the largest stair in both orders | holds in 8 of 8 sets |
| Learned penalties beat both counts, 12 trips | **fails**: counting from all together is better, by .216 ± .169 (10 past) and .070 ± .045 (30 past) |
| Formula search finds extra and cap | 7 of 8; it was handed the minimum |

**Changes to the story of stage 1.** Section 6 now ends with "count from all together; learn where you cannot count". The sentence is also described as a judged score with a rounded corner, less lopsided. The rounded corner and the counted belief stand in the opening, sections 4, 5 or 8, the answer and the closing table.

**Sources, how read.** From the text of the PDF: ML3 (1906.05374v4), MetaReg (NeurIPS 2018), GLO (1905.11528v3; formula and operator list also on the page image), TaylorGLO (2002.00059v4), TaylorGLO theory (2010.00788v5), EvoMAL (2209.08907v3), AdaLFL (2301.13247v3), Barron (1701.03077v10). Abstract only: MeTAL (2110.03909), one clause without a number. The 171 graphics-card days named in the design are not used.

**Computing.** About 23.5 of 24 approved processor minutes.

**Correction about M32 (26 December 2026).** Stage 1 remarked that M32 "in the end did not find" that one sentence does as well as its free rule. Its closure review changed that finding: there "first layer faster than last" is needed but not sufficient, and the finished network with one extra ratio dial (.0255) is level with plain Adam on four dials (.0257). See the end of that lesson's `research.md`. The page of this lesson makes no statement about M32's results; its sentence about learned optimisers is only "how we walk" against "where the walk comes to rest".
