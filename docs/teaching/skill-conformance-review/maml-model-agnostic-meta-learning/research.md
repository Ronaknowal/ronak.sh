# MAML (Model-Agnostic Meta-Learning): design (stage 1)

Status: design ready for review, 25 December 2026. Topic id `maml-model-agnostic-meta-learning`, row M13, level intermediate. Short name `maml`, port 7608, build folder dist-maml, CSS prefix `maml-`. The catalogue holds a title only and there is no topic note, so the scope comes from row M13 of the batch brief, sm-terms.md ("META, round 1") and the research here. Author record, not an independent review. The only neighbouring design on disk was M1's; its first part (questions, world, overlaps, derivations, plan) was read.

Code: `<scratchpad>/maml/sine_tasks.py` (shared program), `<scratchpad>/maml/test_sine_tasks.py` (its checks, all pass), `<scratchpad>/maml/pilots/` (pilots and logs). Python 3.12, NumPy, torch 2.6, processor, one thread.

## 1. Question, answer, reader

**Reader's question.** Each new task allows only one or a few small corrections. Where should the settings stand before the first correction?

**Answer in plain words (also the sentence near the end).** Stand where you will be good *after* the correction, not where you are best on average before it. To find that place, let the correction happen inside training and follow the slope back through it.

**Reader.** Knows gradient descent, back-propagation, the chain rule, Hessian-vector products (published lessons), and from the neighbouring rows: tasks, support and query, episodes, past and new tasks. New to: a gradient taken through a gradient step when tasks bend differently.

**Outcomes.** The reader can
1. say why the best start before a correction and the best start after it differ, and name a case where they are the same;
2. compute an inner step, an outer slope and an outer step by hand;
3. say what each of the two factors in the outer slope means, and which data each one uses;
4. write the update for a network without ever forming the Hessian;
5. say what the first-order version leaves out, what that saves, and show a case where it runs away;
6. run a fair test against joint training and training from scratch, and name a simple rival that needs no training loop;
7. explain from the network's movement, not only from its error, what the outer loop has learned;
8. diagnose the usual faults: step too large, repeated steps, stopped slopes, adapted weights carried to the next task.

**Title** kept.
**Prerequisites** (exact catalogue titles): Meta-Learning Problem Formulation; Episodic Training; Backpropagation & Automatic Differentiation. Recalled and linked: Matrix Calculus & Jacobians; Transfer Learning & Fine-Tuning: Reuse, Adapt, and Verify; Gaussian Processes (GP).
**First-pass route:** sections 1 to 4, 6, 7, 9. Deeper, marked in the first line: section 5 (section 7 names the first-order version in one sentence, so the short route holds), the several-step part of section 4, section 8.

### Overlap

| Idea | Taught there | Reminded here | New here |
|---|---|---|---|
| Two loops, bilevel statement, U(theta, S_i), three families | M1 | one sentence | the inner loop as a step we differentiate through |
| Gradient through one step, one number per task | M1: every task bends alike, factor 1 - alpha for all, learned theta *and* alpha, exact optimum | one sentence and link: "there the factor was the same for everyone" | tasks that bend *differently*. Only then do joint training, the first-order rule and MAML rest in different places |
| Why the outer loop is scored on query examples | M1 (exact), M4 | one sentence and link | only this: the two factors of the outer slope use different data |
| Episodes; splits of tasks | M2, M3, M4 | one sentence each | none |
| Transfer against meta-learning, choosing | M5 | one closing paragraph | the one comparison on sine tasks |
| Evaluation protocol, shifted tasks | M6 | our protocol in three lines | none; no claim about shifted tasks |
| Hessian, Hv, `create_graph` | Matrix Calculus; Backpropagation (published) | one sentence each | Hv inside the outer slope |
| Reptile | M14 | one sentence | none |
| Which layers move; learned step sizes | M15 | one sentence | none. Our "push" measure is on the whole curve, not on layers |
| Implicit gradient, memory of long inner loops | M16 | the cost that M16 removes | that cost, counted |
| Preconditioning; few adapted numbers | M17, M18 | one sentence each | none |
| Hierarchical Bayes; policies; memorising | M37, M24, M39 | one link each | none |
| Libraries | M43 | link | one task by hand and with torch.func |

## 2. Worlds

**A. Two cafes, one dial (sections 1 to 5).** You are the spare barista. Each morning a message names one of two cafes, equally often. Every grinder has a dial from 0 to 12. All the grinders are set the evening before, so the start must be the same for both. You taste one cup, correct once, and open the doors. Displeasure is `0.5 a (dial - c)^2`: c is the cafe's best dial, a says how fast the taste suffers.

| Cafe | best dial c | sensitivity a |
|---|---:|---:|
| Harbour | 2 | 1.6 |
| Hill | 8 | 0.4 |

The correction is a gradient step with alpha = 0.5: move against the slope of what you taste. Made up; the page says so. Free: a search of topic files and design records for "barista", "espresso" and "grinder" gave one line in the digital-images record and nothing else; it is not in the taken list.

**B. Sine tasks (from section 6).** Finn et al. 2017: y = A sin(x - b), A even in [0.1, 5], b even in [0, pi], x even in [-5, 5], no noise. The minus sign and the ranges were checked in the authors' `data_generator.py`. We own the shared program.

## 3. Derivations

### 3.1 One dial, by hand (exact, checked by program)
Inner step: phi_i = theta - alpha a_i (theta - c_i). So phi_i - c_i = (1 - alpha a_i)(theta - c_i): the distance shrinks by the factor 1 - alpha a_i.
From theta = 4:

| | slope at 4 | after the step | slope there | factor 1 - alpha a | slope felt at the start |
|---|---:|---:|---:|---:|---:|
| Harbour | 3.2 | 2.4 | 0.64 | 0.2 | 0.128 |
| Hill | -1.6 | 4.8 | -1.28 | 0.8 | -1.024 |
| mean | 0.8 | | -0.32 | | **-0.448** |

Outer step with eta = 1: 4 to 4.448. Joint training looks at the slope at 4 and wants to go *down* (mean 0.8). MAML goes *up*. Then 4.824 after 2 steps, 5.629 after 5, 6.310 after 10, 6.714 after 20, towards 6.8.

Where each rule comes to rest (a weighted average of the best dials):

| Rule | weight of cafe i | Harbour : Hill | rests at | mean displeasure before | after one correction |
|---|---|---|---:|---:|---:|
| joint | a | 1.6 : 0.4 | 3.2 | 2.88 | 1.498 |
| first-order | a (1 - alpha a) | 0.32 : 0.32 | 5 | | 0.72 |
| MAML | a (1 - alpha a)^2 | 0.064 : 0.256 | 6.8 | 9.36 | 0.461 |

Meaning: Harbour corrects itself almost completely in one step, so the start need not care about it. The start serves the cafe that corrects slowly.
Null cases: alpha = 0 gives joint training. Equal sensitivities give one resting place for all three rules (both a = 1: 5, 5, 5).
Fairness: give the joint start its own best step. That is alpha = 1, displeasure 1.037, still not 0.461. If MAML may choose as well, alpha = 0.625 makes Harbour's factor 0, the start goes to 8 and the displeasure is 0. That zero comes from having only two tasks: say so.
Conditions: quadratic losses, exact slopes, the same loss for correcting and scoring, and weights that are not all zero.

### 3.2 General form
One step: phi_i = U(theta, S_i) = theta - alpha grad L_i(theta; S_i). Outer objective: the mean over tasks of L_i(phi_i; Q_i).
Chain rule: slope at theta = (I - alpha H_i) v_i. H_i is the Hessian of the *support* loss at theta, v_i the slope of the *query* loss at phi_i, I the identity matrix. H_i is symmetric, so there is no transpose to keep. Needs a support loss that is twice differentiable at theta. With ReLU this holds away from the kinks.
No Hessian is formed: (I - alpha H) v = v - alpha Hv. PyTorch gets Hv by back-propagating through the inner slope (`create_graph=True`).
J steps: (I - alpha H_0)(I - alpha H_1)...(I - alpha H_{J-1}) v, with H_j at the weights after j steps. On the dial: weight a (1 - alpha a)^(2J). All J graphs are kept until the outer slope is taken, so memory grows in step with J.

### 3.3 First-order version
Replace the factor by 1. Resting place: weights a (1 - alpha a). It is a different place, not a noisy version of the same one (Fallah et al., section 5.4.1, give the general quadratic case).
Overshoot: with alpha = 0.7 Harbour's factor is -0.12, so the step passes the best dial. The first-order weights are then -0.192 and 0.288 and it rests at **20**, off the dial; displeasure after the correction 9.33, worse than the joint start with the same step (1.20). MAML squares the factor and rests at 7.4 with 0.187. From alpha = 2/2.72 = 0.735 the weights sum to a negative number and the first-order rule runs away from its balance point.

### 3.4 The best single curve on sine tasks
The mean over b of sin(x - b) is -(2/pi) cos x; the mean A is 2.55. So the best curve without any correction is **-1.623 cos x**. Checked by drawing 400,000 tasks. Joint training must approach it, given enough data and a flexible network.
Nichol et al. use b in [0, 2 pi], where the average curve is zero. Do not copy "joint training learns zero" to our range.
Knowing the family: A sin(x - b) = u sin x + w cos x, so two points fix the curve (unless they lie a multiple of pi apart), and least squares on sin x and cos x has error 0. This is the floor.

## 4. Story, section by section

| # | Section | Need, content, bridge |
|---|---|---|
| open | plain visible paragraph | The spare barista: two cafes, one dial, one cup, one correction. Where should the dial stand when you walk in? "Between them, nearer the fussy cafe" sounds right. It is the wrong place |
| 1 | A good start is judged after the correction | Drawing 1: dial, two bowls, corrections as arrows from 3.2 and from 6.8. Before: 2.88 against 9.36. After: 1.50 against 0.46. *We found 6.8 by trying. How could a program find it?* |
| 2 | Follow the slope through the step | Drawing 2, the trace from 4 with every number. Inner step, outer step, theta, phi, alpha, eta. Then the formula. *Joint training and MAML pull in opposite directions: where do they end?* |
| 3 | Whom does the start serve? | Weights, resting places, null cases. Lab A. *One dial has one slope. A network has thousands, and it never sees the whole task* |
| 4 | From a dial to a network | Support and query, the matrix factor, Hv, the algorithm in ten lines, code with torch only. Deeper: several steps and their cost. *Half of the work is that extra backward pass. Can it go?* |
| 5 | Leaving a factor out (deeper) | First-order version; rests elsewhere; runs off at 0.7; what is saved. *On one dial it matters. On a network it has to be measured* |
| 6 | A family of curves | Sine tasks, drawing 5, the average curve, the floor. The rivals and the rules of the test, fixed before the results |
| 7 | What the start has learned | Main figure and table; Lab B; then the push at one point. The start *draws* almost the same curve as joint training and *moves* differently. Bridge back to the cafes: there the place differed; here many settings of the weights draw the same curve, and the outer loop picks one whose corrections are useful. Then two honest limits: ten points, and points on one side |
| 8 | When training goes wrong (deeper) | A step too large to repeat; several steps; what MAML++ changed |
| 9 | Should you use it? | Published evidence, one table at a time; when simple rivals win; links to M5, M6, M14 to M18. The answer to the opening question |
| end | practice, further learning, references, readiness, recap | |

## 5. The sine experiment

### 5.1 Pilot numbers (settings seeds, 5 runs each, 200 validation tasks, 15,000 outer steps, 25 tasks per step)
Error = mean squared error over a grid of 101 x-values, mean over runs. Test-time step size chosen for each cell.

| Learner | outer step | 5 points: 1 step | 10 steps | 100 steps | 10 points: 1 step | 10 steps | 100 steps |
|---|---|---:|---:|---:|---:|---:|---:|
| MAML | 0.001 | 0.579 | 0.266 | 0.237 | 0.380 | 0.123 | 0.094 |
| MAML | 0.003 | 0.525 | 0.250 | 0.228 | 0.330 | 0.104 | 0.084 |
| first-order | 0.001 | 0.727 | 0.317 | 0.286 | 0.478 | 0.142 | 0.114 |
| first-order | 0.003 | 0.659 | 0.304 | 0.273 | 0.420 | 0.131 | 0.102 |
| joint | 0.001 | 2.336 | 2.049 | 1.841 | 2.221 | 1.614 | 0.935 |
| joint | 0.003 | 2.138 | 1.733 | 1.391 | 1.973 | 1.225 | 0.684 |
| joint | 0.01 | 2.332 | 2.036 | 1.760 | 2.213 | 1.615 | 0.992 |
| untrained start | | 3.728 | 3.723 | 4.461 | 3.667 | 3.620 | 2.768 |

Before any step: MAML 2.66 and 2.69, joint 2.65. After 1,000 steps (3 runs): joint 1.27 with 5 points and 0.47 with 10; MAML 0.22 and 0.085. The untrained start (5 runs) has 5.50 and 1.47. More steps do not close the gap.
0.003 is best for joint inside the grid. For MAML and first-order it was the largest value tried: the plan extends it.

**A rival without a training loop** (Gaussian process mean, one width chosen on 600 validation tasks): best 1.055 with 5 points (width 2) and **0.058** with 10 points (width 3, the edge; 0.062 at 2 and 2.5). So with ten points a plain smooth curve beats MAML at every number of steps tried. (These errors are over 600 validation tasks, the table above over another list of 200 from the same seed; the final runs use the same 600 for all.) With five points MAML wins clearly. The one width is itself chosen across tasks: say so.

**All points on the left half** (600 validation tasks, 10 steps at 0.01, error on the unseen right half, runs trained with outer step 0.001):

| | 5 points | 10 points |
|---|---|---|
| MAML, 5 runs | four runs 0.77 to 1.14; in the fifth a run-away | four runs 0.50 to 0.61; fifth 5.40, probably a run-away too, not looked up |
| joint, 5 runs | 3.66 to 4.18 | 3.66 to 4.15 |
| smooth curve, best width tried | 3.70 | 2.83 |
| best single curve | 2.93 | 2.93 |

This is what MAML has and a smooth curve has not: what the family looks like where there are no points. It is still far from the floor of 0.

**How the curve moves** when one point is pushed, over all 101 positions (first order in the step). Share of the movement that is itself a sine-and-cosine curve:

| Start | share, 5 runs | gap to -1.623 cos x (root mean square) |
|---|---|---|
| untrained | 0.14 to 0.19 | 1.06 to 1.17 |
| joint, 0.001 | 0.21 to 0.23 | 0.06 to 0.21 |
| joint, 0.003 | 0.18 to 0.24 | 0.09 to 0.23 |
| first-order, 0.001 | 0.63 to 0.70 | 0.43 to 1.60 |
| MAML, 0.001 | 0.65 to 0.72 | 0.11 to 0.22 |

This is the finding to build on: joint training and MAML draw nearly the same curve before the first step and move in different ways.

**Other pilots**
- *Step too large to repeat.* Trained with alpha = 0.03: 0.438 after the one trained step (10 points), but at the same alpha the mean passes any bound after 10 steps. Trained at 0.01 and used at 0.02 for 100 steps (3 runs, 600 run-task pairs): 17 run-aways with 5 points, 12 with 10. Joint training: 0 and 0.
- *One bad task spoils a mean.* One run, alpha = 0.01, 10 steps, 5 points: 1 of 600 tasks ran away and made the mean 5e26. Hence the scoring rule below.
- *Five inner steps*, 4,000 outer steps, 5 runs: 10-step error 0.065 to 0.137 with 10 points; largest outer slope 6 to 34, against about 5 with one step (that comparison run had 8,000 outer steps). Not compared further.
- *Five inner steps with alpha = 0.03*, 3,000 outer steps, 5 runs: the outer slope has a median length of 0.8 to 0.9 and peaks of 49 to 231; 10-step error 0.23 to 0.35 with 10 points. No run was lost. *One step with alpha = 0.1*, 3,000 outer steps: usable after its one step (0.99 to 1.36 with 10 points), but after ten steps at 0.1 between 36 and 68 of 600 tasks have run away. So on this small problem the danger seen is repeating a step that is too large, not training that collapses: section 8 says exactly that, and gives MAML++'s unstable runs as theirs.
- *Same points for correcting and scoring* (8,000 steps, paired seeds, 10 points, 1 step): 0.428, 0.453, 0.467, 0.482, 0.420 against 0.399, 0.364, 0.418, 0.400, 0.373 with fresh points. Worse in 5 of 5, mildly. M1 owns this question, so it is **not** on the page; M4 may use the numbers.

### 5.2 Plan, fixed now
- **Tasks.** 600 validation tasks for every choice, 600 new tasks for the test, opened once. Some pilots scored a first test list by mistake. It was replaced (seed 910002 to 910003), and no learner has seen the new one; only the zero curve, the average curve and the family fit have (4.247, 2.980, 0). The data note says this.
- **Arms.** MAML; first-order; joint training on all 20 points of every task. Same network (1-40-40-1, ReLU, PyTorch's usual start), same tasks per seed, Adam, M = 25, 10 + 10 points, one inner step with alpha = 0.01, 15,000 outer steps with fresh tasks each time. The last network is used, never the best one.
- **Without training:** untrained start; smooth curve; best single curve; family fit.
- **Settings** on seeds 100 to 104, 5,000 outer steps: outer step 0.001, 0.003, 0.01 for each trained arm; if any arm picks an edge, the grid grows on that side for *every* arm. Test-time step size 0.001, 0.002, 0.005, 0.01, 0.02, 0.03, 0.05, chosen for each arm, number of points and number of steps on validation tasks. MAML's score at its own 0.01 is printed as well. Width of the smooth curve: 0.5 to 5 in steps of 0.5.
- **Final runs:** seeds 0 to 9, all arms. Steps shown: 0, 1, 5, 10, 100.
- **Score of a run:** mean over the 600 tasks of the error, each task capped at 25 (A squared is never larger, so drawing nothing scores better), with the number of capped tasks beside it. Summary: interquartile mean over runs with a 95% bootstrap interval over runs, and the interval of the paired difference. The smooth curve has no runs: its interval is over tasks, and the caption says so.
- **Success as a number.** Main question: 5 points, 10 steps, MAML against joint training, each with its own step size. MAML "helps" if the interval of the difference lies wholly below 0 and its error is less than half. Second question: 10 points, 10 steps, MAML against the smooth curve, either way. Third: first-order against MAML; the page says which way, or "not settled".
- **What could come out otherwise.** The first-order version may catch up under its own best outer step. The smooth curve may lose at ten points on the new tasks. Joint training's movement may look more like sine curves at another setting. Each is reported as it comes.
- **What the test cannot show.** One family, one small network, no noise, as many past tasks as wanted. Not that MAML beats transfer in general; not which part of the network adapts (M15); nothing about tasks outside the family (M6).
- **Time.** Ten runs share one tensor. A short timing gave 12, 6.6 and 5 ms per outer step for ten runs of MAML, first-order and joint: about 6 minutes for the final runs and 4 for the settings on a quiet machine, up to twice that when it is busy; evaluation about 3.

## 6. Shared program (for Reptile, ANIL, iMAML, WarpGrad, CAVIA, neural processes)
`<scratchpad>/maml/sine_tasks.py`, checks in `test_sine_tasks.py`. In stage 2 it becomes `public/learn-code/maml/sine_tasks.py`; others ship a tested copy.

| Function | Use |
|---|---|
| `sample_tasks`, `sample_points`, `curve` | the family |
| `fixed_tasks("validation" or "test", K)` | the same 600 tasks and support points for everybody; K up to 20 |
| `init_params(seeds)`, `forward`, `task_loss` | many runs in one tensor (runs, tasks, ...) |
| `adapt(..., second_order)` | inner loop for training |
| `fine_tune`, `evaluate`, `score` | inner loop for testing, error per task, the cap and the count |
| `average_curve`, `family_fit`, `smooth_fit` | floor and simple rivals |

Checks: hand case with one dial (alpha 0.5 and 0.7, 1 and 3 steps, both versions), finite differences on a small network, runs and tasks do not mix, lists fixed and different, average curve. A torch.func version agrees with ours to 1e-16 (`pilots/hand.py`, run before the last tidying of the shared file).
**Differences from the authors' code:** their weights start at a truncated normal with spread 0.01 and zero biases; ours use PyTorch's usual start. They run 70,000 steps with an outer step of 0.001; we run 15,000 and score on a grid. So we never compare our numbers with theirs row by row.
Rule for the borrowing lessons: choose on "validation"; open "test" once; report capped tasks.

## 7. Drawings
1. **Two bowls over one dial** (section 1): two displeasure curves, starts 3.2 and 6.8, one arrow per cafe from start to corrected dial, bars before and after.
2. **The slope's way back** (2): theta to two phi, forward arrows with 2.4 and 4.8, backward arrows with 0.64 x 0.2 and -1.28 x 0.8 meeting in -0.448. This is our version of the usual picture (one start, several arrows toward task optima), with numbers.
3. **Two stacks of weights** (3): Harbour and Hill shares under joint training and MAML, the resting place under each; section 5 redraws it with the first-order rule added.
4. **One episode in a network** (4): support points, inner step, query points, outer slope; what is stored for J steps.
5. **Eight curves of the family** and the average curve (6).
6. **One new curve, four learners** (7): true curve, 5 points, before and after 1 and 10 steps; MAML, joint, untrained, smooth curve.
7. **Error against steps** for both numbers of points, every run as a thin line (7).
8. **Push one point** (7): movement of the whole curve for untrained, joint, MAML and the ideal cos(x - x0).
Colours: Harbour amber, Hill blue on the dial; from section 6 on MAML amber, joint blue, first-order violet, smooth curve grey, each with its own dash or marker, and one sentence says that the colours change meaning. No green.

## 8. Labs (all show a result at once; no guessing)
**Lab A, the dial** (section 3). Question: whom does the start serve? Controls: step size alpha (0 to 1), Hill's sensitivity (0.2 to 1.6). Shows both bowls, the resting places of joint training and MAML, displeasure after the correction, one sentence. Null cases reachable: alpha = 0, equal sensitivities. In section 5 the lab returns with the first-order mark added and alpha preset to 0.7; a place beyond the dial is an arrow at the edge with its number, and "runs away" is a state in words.
**Lab B, a new curve** (section 7). Question: what does each start do with the same few points? Controls: drag or key the support points, number of steps 0 to 10, a button "all points on the left"; amplitude and shift of the true curve in one row below. MAML and joint side by side. Runs the shipped weights of one final run in JavaScript: the run with the median score, and the caption says so. Compared by script with the program on all presets and 300 random states.
No third lab: the push drawing is static.

## 9. Programs
| File | Does | Time |
|---|---|---|
| `dial.py` | the hand case, every number of sections 1 to 5 | under 1 s |
| `sine_tasks.py`, `test_sine_tasks.py` | shared program and checks | seconds |
| `train_sine.py` | settings and final runs, saves per-task errors and weights | about 10 to 20 min; `--quick` 1 min |
| `results.py` | tables, intervals, figure data, push measure | about 1 min |
| `maml_torch_func.py` | one outer step with `functional_call`, `grad`, `vmap`; compares with ours | seconds |

## 10. Practice (none answered in the body)
1. **Two greenhouses.** a = 1 and 3, best settings 0 and 4, alpha = 0.25. Find the three resting places. (3, 2, 1; displeasure after the step 1.3125, 0.75, 0.5625.) Then with two corrections. (3, 1, 1/7.) Needs section 5 for the middle one: marked.
2. **Different data for the two factors.** Line y = wx, true slope 3, start w = 0, correct on x = 1, score on x = 2, loss 0.5 (error)^2, alpha = 0.25. (Slope -3, phi 0.75, query slope -9, factor 0.75, outer slope -6.75; first-order -9. Using the query curvature gives 0: the tempting mistake.)
3. **Where does the first-order rule turn round?** Greenhouses again. (Above alpha = 1/3 one weight is negative; the rule runs away above 0.4; at 0.35 it rests at -1.2 while MAML rests at 0.07.) Marked: needs section 5.
4. **Find the fault.** A short loop that (a) builds the inner slope without `create_graph` and is called MAML, (b) carries one task's adapted weights into the next. Tests that tell them apart, run on the faulty and the repaired code.
5. **Judge a report.** "MAML beat fine-tuning, both with step size 0.01 and one step." Which checks are missing, and how could each change the verdict? With a sample answer. The body's protocol lists our rules; the task asks for their effect on a given table.
6. **Choose.** Three situations: ten noisy readings of a smooth curve; two readings and thousands of past tasks of one kind; two past tasks in all. Reasons, not labels.

## 11. Symbols
From sm-terms.md: \mathcal{T}_i, S_i, Q_i, K (points per task: no classes here, say so), theta, phi_i, \mathcal{L}_i, U, alpha, eta, J, meta-batch M, I only as the identity matrix. Paper to page: the paper writes beta for eta and theta' for phi.
New: a_i, c_i (sensitivity, best dial; c_k with class index stays the prototype); H_i (Hessian of the support loss); v_i (slope of the query loss at phi_i); A, b (amplitude and shift; b is never a bias on the page); u, w (weights of sin and cos).
Words: *correction* = inner step (cafes only); *resting place* = where a rule stops moving; *joint training*; *smooth curve*; *run-away* (task error of 25 or more); *run* (one training with its own seed); *push*. Q is only the query set. The factor 0.5 belongs to the dial's loss; the sine loss has none.

## 12. Links
In: M1, M4, M5, M14 to M18, M23, M24, M37, M39, M43. Out: the same, plus M3, M6 and the published lessons above. No "(planned)", no anchors to unpublished lessons.

## 13. Claim ledger (all read 25 December 2026)
How read: *page* = the web version through a reading tool that answers questions about it, not line by line; before stage 2 every figure used is checked against the text itself. *code* = the authors' file, same way.

| Claim | Source | Read |
|---|---|---|
| Algorithm, separate data for the outer step, sine ranges, 2 x 40 ReLU, K = 10, alpha 0.01, one step, Adam | Finn, Abbeel, Levine 2017, arXiv 1703.03400, sections 2, 3, 5.1 | page |
| 5 points, 1 / 5 / 10 steps: MAML 0.67 / 0.38 / 0.35, pretrained 2.41 / 2.23 / 2.19 | same, appendix C.1 | page; check in the PDF |
| 5-way miniImageNet: 48.70 and 63.11, first-order 48.07 and 63.15; about 33% faster network computation | same, table 1 and its text | page |
| y = A sin(x - b), no noise; 70,000 steps, 25 tasks, 0.001; start 0.01; loss after the last step only; plain mean squared error; no clipping for sine | cbfinn/maml: data_generator.py, main.py, maml.py, utils.py | code |
| The inner step size flag defaults to 0.001 in the code, 0.01 in the paper | main.py and paper | code, page |
| First-order: miniImageNet scores close, Omniglot 20-way 1-shot 89.4 against 95.8 | Nichol, Achiam, Schulman 2018, arXiv 1803.02999, tables 1 and 2 | page |
| Leading terms of the expansion (M14 owns them; one link) | same, section 5 | page |
| Training instability, its causes and six changes; 2 of 3 runs unstable in one figure; 20-way 1-shot 91.27 to 97.65 | Antoniou, Edwards, Storkey 2019, arXiv 1810.09502 | page. The causes are the authors' account; the single changes were tested on Omniglot 20-way 1-shot |
| First-order version has a floor that grows with alpha and with how much tasks differ; quadratic case rests elsewhere; Hv by differences of slopes | Fallah, Mokhtari, Ozdaglar 2020, arXiv 1908.10400, sections 4, 5.4, 5.4.1 | page, first 100,000 characters |
| Resting places as weighted averages; MAML favours tasks that gradient descent solves slowly; gain needs hard tasks close together and far from the easy ones | Collins, Mokhtari, Shakkottai, arXiv 2010.14672, section 3 | page, first 100,000 characters. The exponent in their corollary 2 differs between text and appendix in the copy read: not quoted |
| The same closed forms; joint training competitive with a small budget, in meta-RL often better | Gao, Sener 2020, arXiv 2010.12916, sections 2 to 4 | page, first 100,000 characters |
| Best inner step in training can be negative (linear models) | Bernacchia 2021, arXiv 2102.00940 | abstract only: a pointer in further reading, or dropped |
| One gradient step can approximate any learning procedure that ignores the order of the examples, with the conditions fixed in sm-terms.md; says nothing about finding it | Finn, Levine 2018, arXiv 1710.11622 | page. One sentence in section 9, link to M1 |
| `create_graph` default False, `retain_graph` follows it; `grad` can be nested; `vmap` and `in_dims`; do not call autograd.grad inside a transform | PyTorch 2.6 docs: autograd.grad, func.grad, func.ux_limitations; per-sample-gradients tutorial | page |
| PyTorch's own MAML example | server refused | not read, not cited |

Our closed forms on the dial are the one-dimensional case of the formulas in Collins et al. and in Gao and Sener: the page credits both.

## 14. Risks and open questions
1. First-order trails MAML in all pilot cells (the two outer steps tried), while the paper calls the two "nearly the same" on miniImageNet. We report ours as ours: small network, 15,000 steps.
2. "Same curve, different movement" rests on a measure for a very small step. In stage 2 it is repeated with a real step of 0.01 and with joint training's own best step.
3. Does the reviewer agree that the smooth curve belongs in the shared program? It wins at ten points, so the borrowing lessons should show it too.
4. Lab A shows two resting places in section 3 and three in section 5. If one lab with all three is clearer, section 3 needs one more sentence.
5. Section 8 rests on two small measurements of ours and on MAML++. If it is thin, it can become the end of section 7.

DESIGN READY

## Design review (25 December 2026, independent design reviewer for META)

**APPROVED WITH CHANGES.** The cafes are the right world, and one question carries the page from the dial to the network. **The shared program is not final:** its mathematics is right, its interface is too narrow for the lessons that copy it.

Checked with separate code (`<scratchpad>/metareview/m13a.py` to `m13d.py`; tuning seeds and validation tasks only):
- Every dial number at alpha 0.5 and 0.7, the trace, the joint start's own best step (alpha 1, 1.037), and practices 1 and 3 agree.
- Gradient through the gradient: my own NumPy network of full size, two runs, six tasks, 1 and 5 inner steps, eight random directions. Relative error at most 8e-10. First-order version: equal to the averaged query slope to 1e-15.
- Finn et al., table of appendix C.1, table 1 and the 33% sentence: agree with the web version of the paper.

### Required, page and experiment
1. **A stronger simple rival is missing, and it changes the conclusion.** Learn two shared curves from past tasks (mean products of pairs of y-values in 41 bins of x, then the two leading eigenvectors), then fit two weights to the new points by least squares. It is never told about sines. On your 600 validation tasks:

   | Learner | past tasks | 5 points | 10 points | unseen half, 5 points |
   |---|---:|---:|---:|---:|
   | two learned curves | 100 | 0.287 | 0.228 | 0.34 |
   | two learned curves | 1,000 | 0.025 | 0.020 | 0.03 |
   | MAML, 10 steps, outer step 0.003 | 375,000 | 0.320 | 0.108 | not run |

   So "with five points MAML wins clearly" holds only against the rivals you chose, and knowing the unseen side is not special to MAML. Add this arm, with 100, 1,000 and 10,000 past tasks. Choose the number of curves on validation tasks; I set it to 2. Say why it wins: the family really is a weighted sum of two curves. Say what it needs: that structure, and inputs that can be binned. MAML needs neither. The claim of sections 7 and 9 becomes: MAML clearly beats joint training as a *start for gradient steps*; it is not the best learner for this family.
2. **The smooth curve gets the average curve as its centre** (it is learned across tasks, as its width is). Width 2: 1.055 becomes 0.749 with 5 points, 0.062 becomes 0.030 with 10.
3. **Replace the pilot table.** It used 200 tasks. On the 600: MAML 0.320 (not 0.250) with 5 points and 10 steps, first-order 0.353, joint 2.062. Use the same 600 everywhere.
4. **Settings.** Choosing the outer step at 5,000 steps for runs of 15,000 can pick the wrong one. Your 15,000-step pilots already stand on the settings seeds 100 to 104: reuse them and add only the missing cells (0.01 for MAML and first-order; 0.03 for all if an arm picks 0.01).
5. **Intervals.** Mean over runs with a t interval of paired differences (module rule), not a bootstrap over ten runs. Against a rival without runs: give the interval over runs *and* one over tasks, and name each.
6. **Fold section 8 into the end of section 7** as one deeper passage: a step may be too large to repeat. Keep the count of run-aways (alpha 0.02, 10 steps, 5 points, outer step 0.003: 162 of 3,000 for MAML, 3 for joint). MAML++ in two sentences.
7. **Joint training is still falling at 100 steps.** Show its 1,000-step value on the page beside MAML's.
8. **Lab A** (section 3) shows joint training and MAML only. Section 5 uses a drawing at 0.5 and 0.7, no second lab. The lab can reach "both weights are zero" (Hill 1.6, alpha 0.625): there every start is equally good; say it in words, never a division by zero.
9. **Practice 3** repeats the 0.735 calculation of section 5. On the page show only that the rule leaves the dial at 0.7; leave the turning point to the practice.

### Required, sm-shared/sine_tasks.py (then I freeze it)
1. **Step sizes per tensor.** `alpha` = one number, or a list with one entry per tensor: a number, a tensor (learned step sizes), or `None` = stays as it is and no slope is asked for (head only, context numbers, fixed warp layers). In `adapt`, `fine_tune` and `evaluate`. Today a list raises TypeError.
2. **`loss=` in `fine_tune` and `evaluate`,** as in `adapt`. The proximal inner loop trains today but cannot be tested.
3. **`predict=forward` in `evaluate`** for the query error, so that networks with extra inputs or layers work.
4. **`curve_errors(curves, tasks)`**: error per task from predicted curves on the grid, for learners without inner steps (neural processes, the rivals). Predictive variance stays with the neural-process lesson.
5. **Rivals:** `smooth_fit(tasks, width, centre=average_curve)`, and the learned curves as `learn_curves(x, y, n_curves)` and `curves_fit(tasks, curves)`.
6. **Silent faults.** `fixed_tasks` with K above 20 returns 20 points: raise an error. `nan_to_num(nan=inf)` turns inf into 3.4e38 although the text promises inf: add `posinf=math.inf`.
7. `fixed_tasks(..., side="left")` for the points-on-one-side test, so that all lessons use the same one.
8. **Tests to add:** each new option (a `None` tensor does not move; a list of equal numbers equals the single number; the proximal step against a hand value), the error for K above 20, one overflow giving inf, `learn_curves` below 0.1 with 5 points from 1,000 tasks.

**Cap of 25: accepted.** The largest error of drawing nothing is 13.1 on both lists, so the cap flatters no one who beats that. At each arm's chosen step size at most 1 of 600 tasks per run is capped. The order MAML, first-order, joint is the same for the capped mean, the median and a cap at each task's own "draw nothing" error, for 5 and 10 points and 1, 10 and 100 steps. A cap does soften the score of an arm that runs away, so the count always stands beside it.

### Answers to the open questions
1. First-order behind MAML is reported as "in our world", with the paper's near-equal scores beside it.
2. Yes: repeat the movement measure with a real step of 0.01 and joint training's best step.
3. Yes, the smooth curve stays in the shared program, centred, and the learned curves join it.
4. Change 8. 5. Change 6.

## Author's answer, part 1: the shared program (25 December 2026)
All eight program changes are in `<scratchpad>/sm-shared/`; `test_sine_tasks.py` covers each and passes. Checked by `<scratchpad>/maml/pilots/check_shared.py` on validation tasks only: both task lists are the same as before for K = 5 and 10; errors of saved MAML and joint networks differ from the old file by at most 7e-6 in any task.

Beyond the list: a task dictionary now has `counted`, a mask of grid points that enter the error (all of them; x > 0 for side="left"). `evaluate` handles all runs at once and 150 tasks at a time, so that a proximal loss can use every run's own start. Two readings of "learned curves": a point is never paired with itself, and pairs of places never seen together count as 0.

**The main finding holds.** Own code, 20 points per past task, mean error, no more than 0 capped with two curves:

| Past tasks | curves | 5 points, three draws of past tasks | 10 points | unseen half, 5 points |
|---|---:|---|---|---|
| 100 | 2 | 0.240, 0.239, 0.168 | 0.189, 0.190, 0.127 | 0.279, 0.343, 0.178 |
| 1,000 | 2 | 0.016, 0.020, 0.023 | 0.013, 0.016, 0.019 | 0.022, 0.028, 0.026 |
| 10,000 | 2 | 0.002, 0.003, 0.003 | 0.002, 0.002, 0.003 | 0.003, 0.003, 0.005 |

The number of curves matters (one draw, 5 points): with 1,000 past tasks 1, 2, 3, 4 curves give 2.214, 0.016, 0.039, 0.145; with 100 they give 2.407, 0.240, 0.625, 1.646. Two was best on validation at 100, 1,000 and 10,000 past tasks (one draw each). The centred smooth curve gives 0.749 and 0.030 at width 2, and 2.82 on the unseen half with 5 points.
The page changes and the pilot of a world without a short list of shared curves belong to stage 2.

## Stage 2, plan for the second world (written before any run on it)

Second world, fixed 25 December before any run: y = A sin(speed x - b), speed even in [0.5, 2], rest as in sine tasks. One world, no others tried.
Validation tasks: 600, generator seed 910101 (settings); second list 910102 opened once.
Arms and search: MAML and joint, outer 0.001 0.003 0.01, 5 runs (seeds 100-104), 15,000 steps, alpha 0.01, test-time step sizes as in the main plan; smooth curve: width 0.5 to 5 by 0.25, centre average or 0; learned curves from 100,000 past tasks: 1 to 12 curves, pull 0, 1e-4, 1e-3, 1e-2, 0.1, 1 (curves scaled by how much past tasks used them).
Each picks its best on the first list, for each number of points separately.
"MAML worth it here" = on the second list, 10 steps, its capped mean error is below EVERY rival's, with the t interval over runs and the interval over tasks of the difference both below 0. Asked separately for 5 and 10 points. Anything else is reported as "not here".

### Outcome of the second world (one opening of its second list)
| Learner | 5 points | 10 points | setting chosen |
|---|---:|---:|---|
| MAML, 10 steps, 5 runs | 1.559 | 0.840 | outer 0.003; step 0.005 / 0.01; 4 of 3,000 capped at 10 points |
| joint training, 10 steps, 5 runs | 2.983 | 2.377 | outer 0.01 (edge) / 0.003; step 0.02 / 0.03 |
| smooth curve | 1.616 | 0.370 | width 0.75 / 1.25, centre average |
| learned curves with a pull | 0.952 | 0.172 | 8 / 9 curves |

By the criterion written beforehand: **not here**, for 5 and for 10 points. The family has a third unknown, but eight learned curves still hold 99% of its variation, so it does have a list that is short enough. MAML beats joint training again. No further world was tried, to avoid searching for one that flatters the method.

## Stage 2, frozen plan for the test list (written before it was opened; the sine program is final)
- **Final runs:** seeds 0 to 9, all three trained learners, 15,000 outer steps, M = 25, 10 + 10 points, one inner step of 0.01, Adam, last network. Trained in groups of five runs on one processor thread. Outer step: the one with the lowest validation error after 10 steps, added up over 5 and 10 points, among 0.001, 0.003, 0.01 (settings seeds 100 to 104).
- **Step size at test time:** for every learner, number of points and number of steps the best of 0.001, 0.002, 0.005, 0.01, 0.02, 0.03, 0.05, 0.1 on validation. For 1,000 steps only the choice for 100 steps and its two neighbours are tried. MAML at its own 0.01 is printed too.
- **Without training loop:** smooth curve, centred, width 0.5 to 5 by 0.5; learned curves from 100, 1,000, 10,000 past tasks with 1 to 5 curves, both chosen on validation; ten draws of past tasks are their runs; average curve; family fit; untrained start with its own step sizes.
- **Main question:** 5 points, 10 steps, MAML minus joint. "Much better as a start" = interval over runs and over tasks wholly below 0 and the error less than half.
- **Second:** MAML against the smooth curve and the learned curves at 10 steps, either way. **Third:** MAML minus first-order at 10 steps, either way or "not settled".
- Interval over runs: t interval of paired differences (ten runs). Interval over tasks: normal interval over the 600 tasks of the difference averaged over runs.
- All tasks capped at 25 with the count beside; if more than 1% are capped in an arm, the median and the count lead.
- **Movement:** ask for one unit more at one place, one real step of 0.01, all 101 places; joint training at its chosen outer step.
- Evaluation of all arms on the graphics card, checked against `st.evaluate` on the processor.
- Allowed sentences: MAML is a better start for gradient steps than joint training (if the main question says so); it is not the best learner here (if a rival is lower with both intervals on that side); no cause for either beyond what the movement measure shows.

## Answers to the design review, page and experiment
1 learned curves: section 6 introduces them, section 7 compares, section 8 says when they fail. 2 centred: done. 3 the same 600 tasks: done. 4 the 15,000-step pilots reused (the program on the page reproduces the pilot run exactly: largest difference of any weight 0), cells at 0.01 added. 5 t intervals, both kinds: done. 6 old section 8 is a deeper passage at the end of section 7; sections are renumbered. 7 the 1,000-step value stands in table and figure. 8 Lab A shows two rules; the case with no pull is said in words. 9 the turning point is only in practice 3.
Colours: every rule and cafe has one colour on the whole page, so the sentence about changing colours is not needed. Drawing 6 of the design (one new curve) is Lab B itself, not a second static copy.
