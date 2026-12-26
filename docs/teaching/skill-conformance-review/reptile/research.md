# Reptile: design (stage 1)

Status: design for review, 25 December 2026. Topic id `reptile`, title "Reptile" (kept), row M14, level intermediate, section "Learn a Good Starting Point". Short name `reptile`, port 7611, build folder dist-reptile (stage 2 only), CSS prefix `rept-`. The catalogue holds a title only; there is no topic note. Read first: the designs and design reviews of M1 and M13, "META" rounds 1 to 4 in sm-terms.md. Author record, not an independent review.

Code: `<scratchpad>/reptile/` (`seat.py`, `lines.py`, `hand2.py`: hand worlds; `rtrain.py`, `two.py`, `expwatch.py`: training pilots; `expand.py`, `expand_tanh.py`: check of the expansion; `agree.py`). `sine_tasks.py` is the unchanged shared copy. Every sine number below is a **pilot on validation tasks with 3 settings runs (seeds 100 to 102)**. The test list has not been opened.

## 1. Question, answer, reader

**Reader's question.** Can you find a good starting point by simply walking towards where each task's training ends, with no gradient through the training and no query set?

**Answer in plain words (also the sentence near the end).** Yes, if the training on each task takes more than one step. With one step the walk is ordinary joint training. From the second step on, each new slope is taken at a place that the same task has already changed, and that difference is what makes the start easier to adapt. The method never looks at the score after adaptation, so nothing promises that its start is the best one. Its attraction is that it needs only the end point of ordinary training.

**Reader.** Knows from MAML (Model-Agnostic Meta-Learning): start, inner step, outer step, the start is judged after the correction, the first-order version. Knows Taylor's formula, Hessians and Hessian-vector products from the mathematics lessons. New: an outer rule made only of end points.

**Outcomes.** The reader can
1. carry out one Reptile update by hand and in code, and name what has to be stored;
2. show that one inner step gives joint training, and say which data and which slopes are the same;
3. find where the walk comes to rest on simple losses for any number of inner steps, and say why it differs from both joint training and MAML;
4. derive the second term of the walk, say what it rewards (agreement *and* length of slopes) and when the formula stops being usable;
5. count gradient calls and memory for Reptile, first-order MAML and MAML, and set up a comparison at equal calls;
6. say what our experiment settles and what the published tables do and do not show;
7. recognise the usual faults (one inner step, next task started from the last task's weights, step sizes taken from another arm, unequal budgets, test-batch statistics).

**Prerequisites** (exact titles): MAML (Model-Agnostic Meta-Learning); Meta-Learning Problem Formulation; Gradient Descent Variants (SGD, Adam, AdaGrad, RMSProp, LAMB, LARS). Recalled and linked: Multivariate Calculus & Gradients; Matrix Calculus & Jacobians.
**First-pass route:** sections 1 to 4, 6 and 8. Deeper, marked in the first line: 5 and 7. Section 6 names the second-slope effect in one sentence, so nothing on the route depends on 5.

### Overlap

| Idea | Taught there | Reminded here | New here |
|---|---|---|---|
| Two loops, support and query, families | M1 | one sentence | none |
| A start is judged after the correction; gradient through the step; first-order version; run-aways; the "push" measure | M13 | one sentence and link: "a start for gradient steps" | none. We reuse MAML's formula for the resting place in one row of a table |
| Joint training as average over tasks | M13 | one sentence | the exact case in which Reptile *is* joint training |
| Why a query set at all | M1, M4 | one sentence, with Bai et al.'s point that a shared centre can survive without a split | what replaces it here: later batches of the same walk |
| Expansion of the walk | nobody ("M14 owns it") | Taylor's formula, one line | all of it, with hand case and numerical check |
| Head only, learned steps; implicit gradient | M15, M16 | one closing sentence each | none. M16 also has "stay near the start"; we link |
| Averaging weights | Model Merging (published); Federated Learning (planned, no link) | one sentence | Reptile, federated averaging and Lookahead share one line of code; what differs is who supplies the walks |
| Transfer against meta-learning | M5 | one sentence | none |
| Sine tasks and rivals | M13 | three lines of protocol | our own question (what does the second step add?) and our own drawings |

## 2. Worlds

**A. The shared bicycle (sections 1, 2, 5).** Two people share one bicycle, on alternate days. The seat stands overnight at one height, the same for both, because nobody knows who comes. The rider has time for a few tries before leaving: ride a few metres, feel how wrong it is, move the seat. In the evening the caretaker finds the seat where the last rider left it and may move it. The caretaker knows neither what the riders want nor how they adjust.

| Rider | best height c | sensitivity a | share of the remaining distance covered per try, alpha a |
|---|---:|---:|---:|
| Ana | 64 cm | 1 | 0.5 |
| Bo | 76 cm | 0.2 | 0.1 |

Discomfort 0.5 a (height - c)^2, alpha = 0.5. Made up; the page says so. Searches of topic files for "shared bike", "seat height", "saddle height" found nothing; "bicycle" occurs only as a picture class or in passing. We write *seat*, not saddle (saddle points). It is another shape of question than M13's cafes: there a program asks "how good is it after the correction?", here the caretaker sees only where things were left.

**B. The same seat with two dials (section 5, deeper).** Height and reach, as distances w = (w1, w2) from tonight's setting. One rider, two test rides: ride 1 feels only w1 and wants w1 = 4; ride 2 feels w1 + w2 and wants 2.

**C. Sine tasks (from section 6),** shared program unchanged.

## 3. Derivations and conditions

### 3.1 The rule
theta <- theta + eps (mean over the tasks of phi_i - theta), phi_i = weights after J steps on task i, every walk starting at theta. eps in (0, 1] is a share of the way, not a step size on a loss. Equivalent: use (theta - phi_i) / (alpha J) as if it were a slope and give it to Adam (Nichol et al., section 3, divide by alpha; we also divide by J so that one outer step size serves several J: say so).

Hand trace, two tries each, start 70, eps = 1/2: Ana leaves the seat at 65.5, the evening walk goes half-way back, 67.75. Bo starts at 67.75, leaves it at 69.32, evening 68.53. Averaged over both riders from 70: ends 65.5 and 71.14, mean 68.32, new start **69.16**, then 68.52, 68.03, ... towards 66.43.

### 3.2 Where it rests (exact)
phi_i - c_i = (1 - alpha a_i)^J (theta - c_i), so the walk covers the share s_i = 1 - (1 - alpha a_i)^J of the distance. The update stops where the weighted distances cancel: **weights s_i**.

| Tries J | weights Ana : Bo | Reptile rests at | joint | MAML rests at | discomfort after J tries: joint / Reptile / plain middle 70 / MAML |
|---:|---|---:|---:|---:|---|
| 1 | 0.5 : 0.1 | 66 | 66 | 68.72 | 4.30 / 4.30 / 3.71 / 3.54 |
| 2 | 0.75 : 0.19 | 66.43 | 66 | 72.13 | 3.34 / 3.10 / 1.74 / 1.52 |
| 5 | 0.969 : 0.410 | 67.57 | 66 | 75.83 | 1.74 / 1.24 / 0.64 / 0.03 |
| 20 | 1 : 0.878 | 69.61 | 66 | 76.00 | 0.074 / 0.030 / 0.027 / 0.00 |
| many | 1 : 1 | 70 | 66 | 76 | all towards 0 |

Reading, honest: more tries give the slow rider a fairer voice, up to the plain middle of the two best heights. MAML goes further, to the slow rider, because it looks at the score afterwards. **Reptile is not the best rule here; even the plain middle beats it at every J.** It is the rule that needs least knowledge.
Null cases: J = 1 is joint training. Equal sensitivities: 70 for every rule and J. Conditions: quadratic losses, the same loss for each try, 0 < alpha a_i < 1 (between 1 and 2 the walk jumps over the best place and s_i can shrink as J grows; from 2 on it runs away).
Checked by iterating the rule: 66.000, 66.426, 67.565 for J = 1, 2, 5. The formula is the quadratic case of Charles and Konecny (2021): credit.

### 3.3 One step is joint training
phi_i = theta - alpha g_i(theta), so theta + eps (mean phi_i - theta) = theta - eps alpha x mean of g_i(theta). Exact for any network and any loss, not only on average: same tasks, same batches, same update. Test in code: equal weights after 100 updates in double precision, with plain steps and with Adam. J batches with *all* slopes taken at theta are also joint training, with a larger batch. So only the later slopes, taken at moved weights, can make a difference.

### 3.4 What the second step adds
Two batches of one task, slopes g_1 and g_2 and Hessians H_1 and H_2, all at theta. Order 1 then 2: the walk divided by -alpha is g_1 + (g_2 - alpha H_2 g_1 + terms of order alpha^2). Average over both orders:
**walk / (-alpha) = (g_1 + g_2) - (alpha/2) (H_2 g_1 + H_1 g_2) = slope of [ L_1 + L_2 - (alpha/2) g_1 . g_2 ]**, because the slope of g_1 . g_2 is H_1 g_2 + H_2 g_1.
For J batches: J x (mean slope) minus (alpha/2) x slope of the sum over all J(J-1)/2 pairs.
Meaning without calculus: one step on batch 1 changes the loss of batch 2 by about -alpha g_1 . g_2. So the walk moves the start downhill in loss *and* towards places where learning from one batch also lowers the loss on another batch of the same task. That is a query set in disguise: later batches play it.
Conditions: losses twice differentiable along the walk (ReLU: away from kinks), alpha J times the largest curvature small, batches exchangeable, average over their order.

**Hand case** (world B, start (0,0), alpha = 0.1): g_1 = (-4, 0), g_2 = (-2, -2), product 8. A step on ride 1 lowers ride 2's loss from 2 to 1.28; the product predicts -0.8, the true change is -0.72. The two walks: (5.6, 1.6) and (5.8, 2.0) times alpha, mean (5.7, 1.8). Formula: (6, 2) - 0.05 x (6, 4) = (5.7, 1.8). Exact here, because two steps on quadratic losses leave no further terms.

**Two limits, taught at once, not later.**
1. *Agreement is not only direction.* The product is length x length x cosine. In the hand case the extra term pushes *away* from the good setting, where the slopes are longer. With one batch repeated the term is (alpha/2) x slope of |g|^2: it rewards long slopes. In plain words, it is also just the slowing down of a walk that comes near its goal.
2. *It is only the beginning of a series.* On the bicycle the two-term formula gives weights 0 : 0.4 at J = 5, where the truth is 0.969 : 0.410; at J = 10 Ana's weight would be -6.25.
Link back to 3.2: Ana's tries agree most strongly, so her pull is reduced first. The agreement term is what moves the resting place off joint training.

**All three methods, two slopes each** (paper, equations 33 to 35; divided by the first coefficient): share of the agreement term MAML 2 alpha, first-order alpha, Reptile alpha/2. In general, for k slopes counted as the paper counts them (its MAML uses the k-th batch as query, so J = k - 1 there): 2(k-1), k-1, (k-1)/2 times alpha. Averages of the paper: AvgGradInner is half the slope of g_1 . g_2.

### 3.5 Second picture: near every task's set of solutions (deeper, short)
If the training on each task runs to the end and each task has a whole set W_i of perfect weights, the walk goes towards the set's nearest point (true for gradient descent on a linear least-squares task), and Reptile lowers the mean squared distance to the sets. Example with three tasks "w1 = 4", "w1 + w2 = 2", "w2 = 0": joint training rests at (3.33, -0.67), Reptile at (3.36, -0.64) with J = 2, (3.42, -0.58) with 5 (alpha 0.2) and tends to (3.5, -0.5), the point nearest to the three lines. The paper calls this argument informal and to be taken "much less seriously" than the series; we say that for networks it is a picture, not a proof.

### 3.6 Cost
One *gradient call* = one pass forward and back through 10 points for one task.

| | calls per task | passes that must be remembered | needs |
|---|---:|---|---|
| joint training, 20 points | 2 | 1 | |
| Reptile, J steps | J | 1 | copy of theta |
| first-order MAML, J steps | J + 1 | 1 | query batch |
| MAML, J steps | 2J + 1 (the way back through each step counted as one call) | J + 1 | query batch, second derivatives |

Measured on this shared machine, 3 runs side by side, ms per outer step: first-order 7.9 (2 calls), MAML 13.9 (3 calls), Reptile J = 5 20.6 (5 calls). So counting MAML's step as 3 calls is slightly kind to MAML. Stage 2 repeats this with spread.

## 4. Story, section by section

| # | Section | Need, content, bridge |
|---|---|---|
| open | plain visible paragraph | The caretaker of a shared bicycle sees each evening only where the seat was left. Could that be enough to find a good height for the night? |
| 1 | Walk a little towards where it was left | Drawing 1 and the trace; theta, phi_i, J, alpha, eps. The rule. *Where does the seat end up after many evenings?* |
| 2 | Between two middles | One try: 66, the joint answer. More tries: towards 70. Table 3.2 shortened, Lab A. MAML's place beside it: Reptile never asks how the ride felt afterwards. *A seat has one number. Does the walk work for a network?* |
| 3 | The same walk for a network | Algorithm in eight lines, code; one task at a time or many; eps or Adam; what is stored; no query set. Cost table. *This looks like ordinary training on everything. Is it?* |
| 4 | With one step it is joint training | Proof in two lines, test in code. *So everything new must come from the second step* |
| 5 | What the second step adds (deeper) | Two rides, the prediction -alpha g_1.g_2, the average walk, the formula, table for three methods, the two limits. Lab B. *Is this small term really what a network lives on? First see whether the walk works at all* |
| 6 | One change at a time | Sine tasks: protocol, floors and rivals. Test 1: joint training against Reptile with J = 2, the same tasks, batches, outer rule; only the place of the second slope differs. Test 2: equal calls against MAML and first-order. Drawings 5 and 6. The learned curves and the smooth curve beside everything. |
| 7 | Does the small term explain it? (deeper) | Numerical check of the series; at our step size it no longer describes the walk; training on the two-term formula itself runs away; what the slopes look like at each start. |
| 8 | When to walk | Published tables with their condition; federated averaging and Lookahead in three sentences; where it failed; links M15, M16, M5. The answer to the opening question |
| end | practice, further learning, references, readiness, recap | |

Misconceptions met: Reptile needs no meta-gradient, so it is just averaging of trained networks (2, 3); more inner steps are always better (6); it is MAML without second derivatives (2, 5); the agreement term proves better generalisation (5, 7); no query set means nothing checks generalisation (3, 5).

## 5. The sine experiment

### 5.1 Pilot (600 validation tasks, 600,000 gradient calls per run, 25 tasks per outer step, 20 points per task in batches of 10)
Error = mean squared error on the 101-point grid, capped at 25, mean over runs; test-time step size chosen for each cell from seven.

| Learner | outer rule and step | calls per task | tasks seen | 5 points: 1 step | 10 steps | 10 points: 1 step | 10 steps |
|---|---|---:|---:|---:|---:|---:|---:|
| joint training | Adam 0.003 | 2 | 300,000 | 2.460 | **2.113** | 2.210 | **1.280** |
| Reptile J = 2 | Adam 0.003 | 2 | 300,000 | 0.741 | **0.345** | 0.455 | **0.130** |
| Reptile J = 2 | Adam 0.01 | 2 | 300,000 | 0.818 | 0.352 | 0.517 | 0.140 |
| Reptile J = 5 | Adam 0.001 | 5 | 120,000 | 1.171 | 0.549 | 0.697 | 0.185 |
| Reptile J = 5 | Adam 0.003 | 5 | 120,000 | 0.840 | 0.321 | 0.502 | 0.099 |
| Reptile J = 5 | Adam 0.01 | 5 | 120,000 | 0.798 | **0.305** | 0.477 | **0.094** |
| Reptile J = 5 | Adam 0.03 | 5 | 120,000 | 0.823 | 0.328 | 0.514 | 0.101 |
| Reptile J = 5, alpha 0.02 | Adam 0.003 | 5 | 120,000 | 0.891 | 0.437 | 0.518 | 0.121 |
| Reptile J = 5 | plain, eps 0.3 | 5 | 120,000 | 1.536 | 0.895 | 1.006 | 0.358 |
| Reptile J = 5 | plain, eps 1 | 5 | 120,000 | 1.190 | 0.604 | 0.727 | 0.193 |
| Reptile J = 10 | Adam 0.003 | 10 | 60,000 | 1.073 | 0.427 | 0.618 | 0.124 |
| Reptile J = 2, alpha 0.002 | Adam 0.003 | 2 | 300,000 | 0.911 | 0.498 | 0.617 | 0.258 |
| first-order MAML, 1 step | Adam 0.003 | 2 | 300,000 | 0.734 | 0.351 | 0.442 | 0.125 |
| first-order MAML, 4 steps | Adam 0.003 | 5 | 120,000 | 0.978 | 0.467 | 0.707 | 0.170 |
| first-order MAML, 4 steps | Adam 0.01 | 5 | 120,000 | 2.137 | 1.551 | 1.848 | 1.150 |
| MAML, 1 step | Adam 0.003 | 3 | 200,000 | 0.691 | 0.361 | 0.413 | 0.124 |
| MAML, 1 step | Adam 0.01 | 3 | 200,000 | 0.668 | **0.330** | 0.416 | **0.124** |
| MAML, 5 steps | Adam 0.003 | 11 | 54,500 | 1.138 | 0.463 | 0.728 | 0.156 |

alpha = 0.01 unless stated. Capped tasks among 1,800: at most 2 in any cell.

Smooth curve with the average curve as centre (M13): 0.749 with 5 points, 0.030 with 10. Two learned curves from 1,000 past tasks (M13, three draws): 0.016 to 0.023 and 0.013 to 0.019. **So no network here is the best learner for this family; every table and drawing carries both rivals.**

**Reading.**
- *The second slope does the work.* Joint training and Reptile J = 2 use the same number of calls, tasks and points and the same outer rule. Taking the second slope after the first step instead of before it takes the 10-step error from 2.11 to 0.35 and from 1.28 to 0.13. (In the pilot the two arms drew different batches; the final runs share them, so that one thing differs.) In M13's pilot (200 tasks, 750,000 calls) joint training was best at this outer step: 2.05, 1.73 and 2.04 for 0.001, 0.003 and 0.01.
- *Against MAML the order depends on the number of steps.* After 1 step MAML leads (0.67 against 0.80 for J = 5); after 10 steps Reptile J = 5 is in front (0.305 against 0.330, 0.094 against 0.124). The gap at 5 points is of the size that fresh seeds can overturn: not claimed before the final runs.
- *More inner steps are not better at equal calls:* J = 10 falls behind J = 5. It also sees half as many tasks; which of the two is the reason is not tested, and the page says so.
- *Plain interpolation is slower here* than Adam on the same walk (0.604 against 0.305). eps above 1 was not tried. The page teaches the plain rule and says which one the network uses.
- *The rivals:* Reptile J = 5 beats the smooth curve with 5 points (0.305 against 0.749), loses with 10 (0.094 against 0.030), and loses to the learned curves in both (about 0.02).

### 5.2 Does the agreement term explain it?
**The series is right for small steps.** 400 tasks, double precision, ReLU networks; for a tanh network, 200 tasks. Relative error of the predicted mean walk, J = 2, two runs:

| Start | alpha | slopes only | with the agreement term |
|---|---:|---|---|
| untrained, ReLU | 0.00125 | 0.015, 0.016 | 0.001, 0.008 |
| joint, tanh | 0.0025 | 0.092, 0.145 | 0.009, 0.024 |
| joint, tanh | 0.00125 | 0.045, 0.072 | 0.002, 0.006 |
| joint, ReLU | 0.00125 | 0.043, 0.052 | 0.036, 0.037 |
| Reptile, tanh | 0.00125 | 0.130, 0.098 | 0.033, 0.012 |
| Reptile, tanh | 0.01 (the step used in training) | 0.92, 0.99 | **2.10, 1.04** |
| MAML, ReLU | 0.01 | 0.93, 1.02 | 0.77, 1.45 |

With tanh, halving alpha halves the error of the first column and quarters that of the second: the series is confirmed. With ReLU the second column shrinks only in step with alpha: a kink crossed by a point changes the slope at once, and the share of points that cross grows with alpha. (The cause fits the tanh comparison; stage 2 counts the crossings.)
**At the step size really used it is not a description of the walk.** From a trained start, the two-term formula is no better than the first term, or worse.

**Training on the two-term formula itself** (descend L_1 + L_2 - (alpha/2) g_1 . g_2, same 600,000 calls, outer step 0.003): with alpha = 0.01 and with alpha = 0.002 every one of 3 runs ran away (all 600 tasks capped). The formula has no floor: a longer slope always pays. The real walk has one, because it stops at the task's solution.
At alpha = 0.002, with the outer rule and marks of the real walk (150,000 calls, 10 points, 10 steps), the formula had one of 3 runs lost by outer step 300, two by 600, all by 1,200, while the real walk went 2.18, 2.02, 1.95 at the same marks and 1.15 at 3,000. So this arm shows that the two-term formula cannot replace the walk as a training goal; it does **not** show that agreement is unimportant.

**What the slopes look like at each start** (300 new tasks, two batches of 10 points; 3 runs):

| Start | cosine, same task | cosine, other task | length of a slope | error on batch 2 before, after one step of 0.01 on batch 1 |
|---|---|---|---|---|
| untrained | 0.39 to 0.47 | 0.18 to 0.26 | 5.7 to 7.7 | 4.5 to 4.6, then 4.4 to 4.5 |
| joint | 0.60 to 0.62 | 0.05 to 0.06 | 7.9 to 10.5 | 3.2, then 2.6 to 2.8 |
| Reptile J = 2 | 0.80 to 0.81 | 0.05 to 0.06 | 23 to 25 | 3.2 to 3.3, then **0.48 to 0.51** |
| Reptile J = 5 (0.01) | 0.80 to 0.81 | 0.04 to 0.06 | 23 to 25 | 3.2 to 3.4, then 0.49 to 0.54 |
| first-order | 0.80 to 0.82 | 0.06 to 0.11 | 26 to 28 | 3.4 to 3.8, then 0.45 to 0.48 |
| MAML (0.003) | 0.80 to 0.82 | 0.04 to 0.07 | 26 to 27 | 3.2 to 3.3, then 0.39 to 0.48 |
| Reptile J = 2, alpha 0.002 | 0.80 to 0.82 | 0.06 to 0.09 | **45 to 50** | 3.2 to 3.3, then 20 to 28 (a step of 0.01 is five times its own) |

Both parts of the product have grown: direction (0.61 to 0.80) *and* length (9 to 24). Trained with a step five times smaller, the slopes come out twice as long. So the start is fitted to the step size it was trained with, and "Reptile aligns the slopes" tells only half of it. This is a measurement of what the starts are like, not proof that the term caused it. The last column is the plain one for the page: **both starts begin equally badly, and one step on ten points helps ten other points of the same curve far more from Reptile's start.**

### 5.3 Plan, fixed now
- **Two questions, named beforehand.**
  1. *What does the second slope add?* Reptile J = 2 against joint training. Same start, same tasks, same two batches, same Adam rule and the same calls. The only difference: the second slope is taken after a step on the first batch (alpha = 0.01) or before it.
  2. *What does it cost against MAML?* Reptile J = 5 against first-order MAML and MAML at 600,000 calls per run, one inner step each. (With 4 and 5 inner steps both did worse in the pilot at equal calls; first-order at 0.003 and 0.01, MAML at 0.003 only. Stage 2 adds 0.001 for both and 0.01 for MAML before the choice stands.)
- **Success as a number.** Main cell: 5 points, 10 steps, each arm with its own test-time step size. Question 1: "the second slope helps" if the 95% t interval of the paired difference lies below 0 and the error is less than half. Question 2: "better" or "worse" only if the interval excludes 0; "about the same" only if the whole interval lies within 0.05 of 0; otherwise "not settled". The 10-point cell is reported beside it with the same rules. Two questions, two intervals each: said on the page.
- **Settings** on seeds 100 to 102 (the pilots stand): outer step 0.001, 0.003, 0.01 for every trained arm, plus one step beyond wherever the best is at the edge, *for every arm*; for Reptile also J = 2, 5, 10 and alpha 0.01, 0.02. MAML and first-order get the same second dial (alpha 0.01, 0.02). Missing cells are run in stage 2 before the final runs. Test-time steps 0.001, 0.002, 0.005, 0.01, 0.02, 0.03, 0.05.
- **Final runs.** Seeds 0 to 9, fresh. Arms: joint, first-order, MAML, Reptile J = 2, Reptile J = 5. The last network is used. "test" opened once. Steps 0, 1, 10, 100. Capped tasks counted; if more than 1% are capped in an arm, medians lead.
- **Also shown:** untrained start, average curve, centred smooth curve, learned curves from 100, 1,000 and 10,000 past tasks. An equal number of calls is not an equal number of tasks: joint and J = 2 see 300,000 tasks, first-order 300,000, MAML 200,000, Reptile J = 5 120,000. The table prints both.
- **Is anyone still improving?** One longer run of each arm on settings seeds (1.2 million calls) before any sentence with "cannot".
- **What could come out otherwise.** Reptile's place between or beside MAML and first-order is open: pilots differ by less than the spread we expect over fresh seeds. Test 1 could shrink under joint training's best outer step.
- **What it cannot show.** One family, one small network, no noise, unlimited past tasks. Not why Reptile works in networks in general; not a ranking of MAML and Reptile on pictures.
- **Time.** Measured: 3 runs of 600,000 calls take about 90 to 140 s (Reptile), 150 to 200 s (MAML) in the small queue. Ten runs of five arms: about 20 to 25 minutes; missing settings cells (joint 0.001 and 0.01, first-order 0.001 and 0.01, MAML 0.001, Reptile J = 2 0.001, alpha 0.02 for MAML and first-order): about 15; longer check: about 15. That is more than the 20 minutes per lesson. If the limit holds: 400,000 calls for every arm, and the longer check for joint training and Reptile J = 2 only.

## 6. Drawings
1. **One evening** (section 1): a seat post as a vertical scale 62 to 78 cm; tonight's height, Ana's two tries down, Bo's two tries up, where each leaves it, and the evening walk half-way.
2. **Resting places** (2): the same scale with marks for joint 66, Reptile at J = 2, 5, 20, plain middle 70, MAML at J = 1 and 5; above it the two pulls s_i as bars.
3. **The walk in weight space** (3): a start, three tasks' bent paths of five steps, their end points, the mean end point, the short outer step. Our version of the canonical picture; numbers from real two-dial walks, not free-hand.
4. **Two rides** (5): the plane of two dials, the two slopes at the start, both orders of the walk as two two-leg paths, the straight sum, and the gap between them = the agreement term, enlarged.
5. **One change** (6): one task's two slopes under joint training and under Reptile, side by side, everything else grey; below, the two learning results as paired points per run.
6. **Error against gradient calls** (6): all arms on one axis of calls, every run thin, with horizontal lines for the smooth curve and the learned curves.
7. **One new curve** (6): 5 points; before, after 1 and 10 steps, from the joint start and the Reptile start, with the learned-curves fit dashed. Distinct from M13's four-learner drawing: only the pair of test 1.
8. **Where the series stops** (7): error of the prediction against alpha on log axes, slopes 1 and 2 marked, the training step size marked.
9. **Three lines** (7 end): the three solution lines, joint point and Reptile's points moving towards (3.5, -0.5).
Colours: Ana amber, Bo blue in 1 to 2; from 6 on Reptile rose, joint blue, MAML amber, first-order violet as in M13, each with its own dash or marker; one sentence says that the meaning changes. No green.

## 7. Labs (a result at once; no guessing)
**Lab A, the caretaker** (section 2). Question: where does the walk end? Controls: tries J (1 to 20), Bo's sensitivity (0.05 to 1). Shows the seat post, both walks, the resting places of joint training, Reptile and the plain middle, discomfort after J tries, one sentence. Null states: J = 1 and equal sensitivities. alpha is fixed, so no overshoot; practice 2 uses it.
**Lab B, two rides** (section 5). Question: when does learning from one ride help the other? Controls: the angle between the two rides' directions (0 to 180 degrees), alpha (0.02 to 0.5). Shows both slopes, predicted and true change of ride 2's loss, the walk's average, sum of slopes, agreement term. At 90 degrees the term is 0 and Reptile's walk equals joint training's. Default 45 degrees = the hand case.
No lab for the network: drawing 7 is static, and M13's lab already lets the reader move support points.

## 8. Programs, `public/learn-code/reptile/`
| File | Does | Time |
|---|---|---|
| `seat.py` | world A and B, three lines, every number of sections 1, 2, 5 | under 1 s |
| `reptile.py` | the rule in plain PyTorch, eight lines, one task at a time; J = 1 against joint training | seconds |
| `sine_tasks.py`, `test_sine_tasks.py` | unchanged copies, checksums tested | seconds |
| `train_walk.py` | all five arms at equal calls, settings and final runs, `--quick` | see plan |
| `series.py` | check of the expansion, kinks counted, slopes at each start, training on the formula | about 2 min |
| `results.py` | tables, intervals, figure data | about 1 min |
Ordinary tool: PyTorch's own `optim.SGD` on a `copy.deepcopy` of the model, then `p.lerp_(q, eps)`: run in `reptile.py`. learn2learn's version: "not run here", link M43. **Tests:** J = 1 equals joint; both hand cases; gradient calls counted by a wrapper, not by a formula; every walk starts at theta.

## 9. Practice (none answered in the body)
1. **The shower tap.** Best temperatures 36 and 40 degrees, sensitivities 0.8 and 0.2, step 1. Resting place for one turn, two turns, very many. (36.8, 37.09, 38.)
2. **More tries, less pull.** One rider with alpha a = 1.5. Compute the share covered for J = 1, 2, 3 and say what the evening walk does. (1.5, 0.75, 1.125; the seat is left on the other side after every odd number of tries; above 2 it runs away.) The body gives the condition only.
3. **Another way to use the walk.** Move the start only by the walk's *last* step instead of the whole walk. Which method is it, and what is the share of the agreement term after J steps? (First-order MAML with J - 1 inner steps; alpha (J - 1) against Reptile's alpha (J - 1)/2.) To keep it open, the body's table lists the names with their formulas only for two slopes; the general line moves into this solution.
4. **Find the fault.** A loop that starts task 2 from task 1's end inside one outer step, and hands Adam (phi - theta) with the wrong sign. Tests given; run on the faulty and the repaired code.
5. **Judge a report.** "Reptile beat MAML after 10,000 outer steps each; Reptile took 10 inner steps, MAML one." What is unequal, in whose favour, and what would you ask for?
6. **Choose.** (a) Twenty phones that may send weights but not data; (b) a model whose tuning needs 200 steps per task; (c) tasks where one step must be enough and memory is free. Reasons, not labels.

## 10. Symbols
From sm-terms.md: \mathcal{T}_i, theta, phi_i, \mathcal{L}_i, alpha, J, M, K (points per task), S_i only when M1 is recalled. a_i, c_i as in M13's dial (sensitivity, best place), here for the bicycle: say so.
**New, please confirm:** eps (\varepsilon), the share of the way walked by the outer step: not eta, which multiplies a slope; eta stays the outer step size when Adam is used. s_i = 1 - (1 - alpha a_i)^J, share of the distance covered. g_1, g_2, H_1, H_2, L_1, L_2: slopes, Hessians, losses of two *batches of one task* at theta (H_i elsewhere is the support Hessian of task i: said once). W_i, set of perfect weights of task i. w = (w1, w2), the two dials. k only when the paper's count of slopes is quoted.
Words: *walk* = the inner training, end point included; *evening walk* only on the bicycle; *gradient call*; *agreement term*; *plain middle*.

## 11. Links
In: M1, M4, M5, M13, M15, M16, M43. Out: the same, plus Model Merging (TIES, DARE, Model Soups, SLERP), Multivariate Calculus & Gradients, Gradient Descent Variants. No "(planned)", no anchors to unpublished lessons.

## 12. Claim ledger (all read 25 December 2026)
*text* = the paper's own words in a text copy of its web version; *page* = web version through a reading tool that answers questions; *code* = authors' file, same way. Before stage 2 every "page" entry used is checked in the text.

| Claim | Source | Read |
|---|---|---|
| Rule, batched rule, (phi - theta)/alpha as a slope for Adam; one step = joint training on the expected loss; no split needed | Nichol, Achiam, Schulman 2018, arXiv 1803.02999, sections 3 and 1 | text |
| Expansion, definitions, coefficients 2a, a, a/2 per unit of slope, general k; "only holds for small alpha k" | same, section 5.1, equations 9 to 41 | text |
| Solution sets; "much less seriously"; many weights give the same function while the nearest point is typically single | same, 5.2 | text |
| Two-step Reptile noticeably worse than two-step first-order MAML; the first slope alone ineffective; more batches help, the sum most | same, 6.2, figure 3 | text |
| Shared last batch hurts first-order MAML; Reptile stable | same, 6.3 | text |
| miniImageNet 1-shot 5-way: Reptile 47.07, with transduction 49.97, MAML with transduction 48.70, first-order with transduction 48.07; Omniglot 20-way 1-shot 89.43, MAML 95.8, first-order 89.4 (all with transduction) | same, tables 1 and 2 | text. Reptile's gain on miniImageNet appears only with transduction; MAML's numbers are quoted there from Finn et al. |
| Their settings: 5 to 10 inner steps with Adam without momentum, 50 steps at test time, meta-batch 5, outer step 1 going to 0 | same, tables 3 and 4, section 6.1 | text |
| Negative results in reinforcement learning, joint training strong | same, section 8 | text |
| Sine demo: 50 fixed places, batches of 10, 5 steps of 0.02, eps 0.1 falling to 0, 30,000 tasks, tanh, 64 units, shift in [0, 2 pi) | John Schulman's published example (gist) | code |
| Released code: average of the end points, then interpolation; first-order version adds only the last step's change | openai/supervised-reptile, reptile.py | code |
| Quadratic resting places for several local steps; federated averaging and Reptile as one family; more local steps settle elsewhere than the loss's minimum | Charles, Konecny 2021, arXiv 2103.05032 | page, first 100,000 characters |
| Lookahead: the same interpolation, one task | Zhang et al. 2019, arXiv 1907.08610 | page |
| Guarantee for the convex case: gain when the tasks' best weights lie close together; proofs use the average of the walk, experiments the last point | Khodak, Balcan, Talwalkar 2019, arXiv 1902.10644 | page, first 100,000 characters |
| Mean walk of one pass, order alpha^2; own check: a gradient flow has the same first correction with |mean slope|^2, so slowing down is part of it | Smith et al. 2021, arXiv 2101.12176 | page. Pointer in further reading only |
| Bai et al. on no split | M1's ledger | via M1's review |

Differences from the paper to state on the page: their shift range is [0, 2 pi] (average curve 0), ours [0, pi]; they use Adam inside, we plain steps; they decay eps, our Adam step is constant.

## 13. Risks and open questions
1. World A shows Reptile losing to the plain middle and to MAML at every J. I keep that: it prevents "Reptile is a cheap MAML". Agreed?
2. Is eps acceptable as the symbol, given that other lessons use epsilon for a tiny number?
3. Section 7 says that the paper's explanation is correct for small steps and does not describe our training. If that is too much for one page, the run-away could move to one sentence.
4. Practice 3 needs the general coefficients kept out of the body. If the reviewer prefers them in the body, I replace the practice.
5. The final runs need more computing than the 20-minute guide: 600,000 calls with a longer check, or 400,000 without?
6. The pilots compare settings on the validation tasks with 3 runs. Reptile had 11 settings cells, MAML 3, first-order 3: unequal so far. The missing cells are in the plan, and no order of the three is claimed before that.

DESIGN READY

## Design review (25 December 2026, independent design reviewer for META)

**APPROVED WITH CHANGES.** The bicycle, the exact resting place and "one step is joint training" are strong and correct. The main change makes the explanation exact at the step size really used, so the page no longer needs a series that fails there.

Checked with separate code (`<scratchpad>/metareview/m14a.py`, `m14b.py`):
- Resting places and discomfort: every entry of the table in 3.2. The plain middle beats Reptile at every J from 1 to 200. Trace, tap, overshoot and the three lines agree.
- The expansion, derived again for J batches: E over orders of walk/(-alpha) = sum g_j - (alpha/2) grad of sum over pairs g_i . g_j. Checked with J = 3 on my own small networks, the gradient of the pair sum taken by finite differences. With tanh, halving alpha from .01 to .005 cuts the error from .18 to .08 without the term and from .045 to .013 with it. With ReLU the second one hardly falls (.027, .025), as you say.
- `sine_tasks.py` is the frozen copy.

### Required
1. **Give the exact statement, on the main route (section 4 or 5).** For any step size and any network:
   walk / (-alpha) = slope at theta (joint training) + slope after 1 step + ... + slope after J - 1 steps, and **the slope after j steps on a fresh batch is exactly the first-order MAML slope with j inner steps.** So Reptile is joint training and first-order MAML added together. My check at alpha = .3: difference 1e-14. This is the "query set in disguise" without any small-step condition. It explains why J = 2 lands beside first-order MAML. Say the condition: in your runs a task has 20 points in batches of 10, so from the third step on the batch has been walked on before.
   The series then has one job: to say *what* the later slopes reward when steps are small. Section 5 stays "deeper".
2. **Add one control to test 1: the second slope after a step on *another* task's batch.** Without it a reader may think that any disturbance of the place helps. My runs with shared tasks and batches (200,000 calls, outer step .003, seeds 500 to 502, validation, 10 test steps):

   | Second slope taken | 5 points | 10 points |
   |---|---:|---:|
   | at the start (joint training) | 2.182 | 1.470 |
   | after a step on another task | 1.921 | 1.134 |
   | after a step on the same task (Reptile, J = 2) | 0.536 | 0.242 |
   | the same, first slope left out (first-order MAML) | 0.453 | 0.155 |

   So shared batches do not weaken test 1, and it is the same task that matters. Success, fixed now: the interval of (same minus other) lies below 0 as well. The last row shows the price of keeping the first slope; it costs no new arm.
3. **Section 7 must be fair to the paper and complete.** The authors say the series holds for small alpha k. Write: "the paper's statement is right where it claims to be; our training is outside that range: one step already takes the error from 3.3 to 0.5." Your sentence "from a trained start the two-term formula is no better than the first term, or worse" is not what your log shows. From the *joint* tanh start at alpha .01 the term helps (.365 to .165 and .63 to .47). Print all rows of `tanh.log` at .01, not only those where it fails.
4. **"The formula has no floor: a longer slope always pays" needs its condition.** On a quadratic bowl it has a floor while alpha times the curvature is below 2. Beyond that it falls without end, and training can reach such places by making the network more sensitive. One sentence and the run-away count are enough; drop the table of marks.
5. **Equal search.** For every trained arm: outer step .001, .003, .01, and alpha .01, .02 where the arm has an inner step (joint training: three cells). One more outer step beyond an edge, for that arm. J is a named property, not a dial: compare Reptile J = 5 with one-step MAML and first-order MAML, as planned, and show J = 2 and 10 at one outer rule. No order of the three before this is done.
6. **Cost of MAML.** Counted by multiplications (PyTorch's own counter): first-order 2.0 calls, MAML with one step 3.98, with five steps 15.9 against your 11. So your count gives MAML about a third more computing. Keep 3 calls, because the choice favours the rival, but print 4 beside it and say "we counted in MAML's favour". Your 13.9 ms against 7.9 ms agree with this.
7. **Table 3.2 lacks first-order MAML.** It rests at 67.18, 68.72, 73.49 and 76.00 for J = 1, 2, 5, 20, discomfort 3.78, 2.09, 0.13, 0.00. Add the column: with change 1 it explains why Reptile lies between joint training and first-order MAML.
8. **One rider an evening.** The sequential walk of the trace does not rest at 66.43. It swings between 65.64 and 66.62 at eps = 1/2. Say so, and that a smaller eps narrows the swing.
9. **Practice 3** is answered by change 1. New version: "Use only slopes 3 and 4 of a four-step walk. What is the share of the agreement term, and how does it compare with the whole walk and with the last slope alone?" (2.5 alpha; 1.5 alpha; 3 alpha.)
10. **Learned curves.** Beside them print what they saw: 1,000 past tasks and how many points each, against 120,000 to 300,000 tasks for the networks. They stand in every sine table and drawing, as planned.
11. **Words** follow the page of M1: "family of tasks"; three *kinds* of methods.

### Answers
1. Keep it. Say why this world is hard on Reptile: one rider's correction is almost finished in a few tries, the other's hardly begins, and what counts is the discomfort left over. A rule that never sees that discomfort cannot give the slow rider more than an equal voice. With equal sensitivities all rules agree.
2. eps is accepted. In M14 only: "share of the way, between 0 and 1", defined at first use. The Meta-RL rows keep epsilon for the chance of a random action and describe Reptile's step in words. s_i is accepted for M14 only (s is a state in RL and the reach of the colour turn in S1). g_1, H_1 with their one sentence: accepted.
3. Keep section 7 as "Deeper", short, with changes 3 and 4.
4. The general coefficients stay out of the body.
5. 600,000 calls for every arm. Put the settings cells that share J and alpha into one tensor along the runs axis, each with its own Adam step; then all runs should fit into about 30 minutes in calls under 10. Time one cell first. If it does not fit: 400,000 for every arm. The longer check is made for all arms or for none; if none, no sentence says "cannot".


## Author's answers to the design review and frozen plan (25 December 2026, before any stage 2 result)

| # | Answer |
|---|---|
| 1 | Applied, main route, section 4. `test_walk.py` checks it in double precision at step sizes 0.01 and 0.3 with four steps |
| 2 | Applied: arm `other` in `train_walk.py`. All arms get the same tasks and the same first two batches (tested) |
| 3, 4 | Applied: section 7 prints all rows at step 0.01 and the condition of the floor |
| 5 | Applied: grid 0.001, 0.003, 0.01 times 0.01, 0.02 for every arm with an inner step; J = 10 gets the same grid. The pilots' cells are not reused: the batches differ now |
| 6 | Applied: `count_cost.py` |
| 7, 8 | Applied: `seat.py` |
| 9, 10, 11 | Applied. The learned curves saw 1,000 past tasks with 20 points each, the same number of points for each task as the networks |

**Plan, frozen now.** 600,000 gradient calls for every run, 25 tasks in an outer step, Adam, last network used.
Settings: seeds 100 to 102, validation tasks; one cell for each arm, the lowest error after 10 steps added up over 5 and 10 points; if it lies at an edge of the outer steps, one more step beyond (0.0003 or 0.03) for that arm. Step size at test time: from seven, for each arm, number of points and number of steps.
Final: seeds 0 to 9, arms joint, other, reptile2, first, maml, reptile5, reptile10, untrained. "test" opened once by `results.py final`. Errors capped at 25 and counted; above 1% medians lead.
Question 1 (5 points, 10 steps, and beside it 10 points): the second slope after a step on the same task helps if the 95% paired t interval over runs of (reptile2 - joint) and of (reptile2 - other) lie below 0 and the error is less than half of joint training's.
Question 2: reptile5 against first and against maml: "better" or "worse" only if the interval excludes 0, "about the same" only if it lies within 0.05 of 0, else "not settled". All other differences are printed, none is a named question.
No longer check is planned, so no sentence says "cannot".

**Changes to the plan before any of its runs had been scored (25 December, 20:05), for computing time only:** Reptile with 10 steps gets no grid of its own; it is run in the finals with the setting chosen for 5 steps, and the page says so. The four arms with two slopes are trained side by side in one tensor (they differ in three numbers; tested against single runs). The formula and tanh checks of section 7 use ten networks instead of two or three.

**Settings chosen (validation, seeds 100 to 102, before any final run was scored).** Error after 10 steps, 5 and 10 points added. Outer step, inner step:
joint .003 (3.393); other task .003, .01 (2.971); Reptile 2 steps .01, .01 (0.456; .03 gives 0.524); first-order MAML .01, .01 (0.474; .03 gives 0.545);
MAML .003, .01 (0.445); Reptile 5 steps .01, .01 (0.407; .03 gives 0.619); Reptile 10 steps with the setting of 5 steps (0.416).
The inner step 0.01 won for every arm; it is the smaller of the two tried, and a smaller one was not tried (the plan extends only the outer step). The page says so.
Width of the smooth curve 2.0; two learned curves. All cells: `settings.json`.
The final runs were made on the processor, not on the card, only because its queue was shorter.

**Result (sine "test" list opened once, 25 December, 22:55, after a rehearsal on the validation list).** Mean squared error after 10 steps, ten runs, 600 tasks; 5 points / 10 points:
joint 2.136 / 1.295, other task 1.939 / 1.106, Reptile 2 steps 0.362 / 0.129, 5 steps 0.309 / 0.087, 10 steps 0.344 / 0.087, first-order 0.406 / 0.137, MAML 0.352 / 0.124,
learned curves (1,000 tasks) 0.025 / 0.020, smooth curve 0.692 / 0.033, average curve 2.980. At most 32 of 6,000 cases capped (untrained weights), at most 6 for a trained start.
Question 1: yes. Reptile (2) minus joint -1.775, over runs [-1.807, -1.742], over tasks [-1.946, -1.604]; minus other task -1.577, [-1.613, -1.541], [-1.735, -1.419]; error below half of joint training's.
Question 2: by the rule fixed beforehand Reptile (5) is better than MAML, -0.043 [-0.066, -0.020], and than first-order, -0.097 [-0.157, -0.037]. After ONE step MAML is better by 0.115 [0.084, 0.146]. Reptile (2) against first-order: not settled.
Written after seeing the results, and marked so or worded as "a likely reason" on the page: why MAML leads after one step; the remark on mixtures of two curves.
**Changed after seeing the results:** the example curve. The plan took the first of the 600 tasks; its height is 0.16, almost flat. The page shows the task with the middle height instead and says so. `results.py drawing` replaced only that entry; all scores are byte for byte those of the one opening.

**After closing round 1 (26 December).** The way of training in question 1 differed in the outer step too (.003, .003, .01). At common outer steps, validation, three runs, 5 and 10 points added: .003 gives 3.393, 2.971, 0.486; .01 gives 3.934, 3.900, 0.456. The conclusion stands; the page now says all this.
Smaller inner step .005, looked at after the result, validation only (`smaller_step.py`), ten steps, 5 / 10 points: Reptile (5) 0.249 / 0.076, MAML 0.288 / 0.117, first-order 0.320 / 0.125. No final run was changed.
