# ANIL (Almost No Inner Loop) & Meta-SGD: research and design (stage 1)

Row M15. Id `anil-almost-no-inner-loop-meta-sgd`, exact title "ANIL (Almost No Inner Loop) & Meta-SGD", section "Learn a Good Starting Point", level advanced. Short name `anil`. Sources read 26 December 2026. Only this file has been added to the repository. Pilot programs and logs: scratchpad folder `anil/` (`hand.py`, `net2.py`, `train2.py`, `look2.py`, `day.py`, `dims3.py`, `card.py`, `check.py`, `check_card.py`, logs `p_*.log`, `w_*.log`, `c_*.log`, `d_*.log`, `g0.log`, `look1.log`, `look2.log`, `last.log`, `minutes.log`).

## 0. Read this first: budget and limits of the pilots

- **Budget.** 18.7 processor or card minutes stand in `minutes.log`. The gradient checks, the first scoring (`look1.log`, cut off by its 590-second limit after six of its networks), the hand cases and the floors are not in that log; I put them at 2 to 5 minutes, not measured. So about 21 to 24 of the 25 minutes are used, past the 80% mark. Training stopped there. **The final experiment needs new permission** (section 6).
- `check.py` once reached 520 MB, over the 400 MB of `small.sh`. The training program peaks at 103 MB (NumPy). `dims.py` and one run of `dims2.py` ran on one thread but outside the queue.
- Every pilot number is a mean over **3 runs** (seeds 100 to 102) on 400 validation tasks. It is a direction, not a result. The test tasks were not opened.
- **The pilot grid is not equal.** In the main world every step-taking arm got inner step .03 and outer step .003 only, at 4,000 outer steps. Ridge started from a penalty of .1. A 500-step grid (3 inner by 2 outer steps) exists for MAML, Meta-SGD and ridge only.
- **The missing arm that matters most:** learned steps that may not go below zero (`pos`). Without it nothing may be said about *why* learned steps win.
- **The world was changed once.** The first world (a bend in a tariff that stays or moves) gave no contrast: section 5.1 keeps those numbers. The claim was then tested in the present world, on the same seeds.

## 1. The reader's question and its answer

**Question.** After MAML has found a good start, how much of the network really has to change for a new task, and who should choose how far each number moves?

**Answer in plain words.** It depends on what differs between the tasks, not only on how much. If tasks are new mixtures of the same shapes, moving only the last layer is enough. If the shapes themselves move, the last layer cannot follow well in a step, and the layers before it have to change. Past tasks can also choose how far each part moves, and even in which direction. In the pilot one learned step for each layer, six numbers in all, did as well as one for each of the 1,761 weights. And a simple rival beats every network here: a few average curves, mixed by least squares.

**After reading, the learner can**

1. say what ANIL leaves out of MAML's inner loop, and what it still trains;
2. work out by hand a task where the last number is enough and one where it cannot be;
3. compute one Meta-SGD step, with a negative step size, and count the stored numbers;
4. tell three questions apart: what *moves* in a trained MAML, what is *used*, and what is *needed*;
5. choose between last layer only, all weights, learned steps, and least squares on fixed features.

## 2. Taught elsewhere, reminded here, new here

| Idea | Where | Here |
|---|---|---|
| Inner and outer loop, slope through the step, second derivatives | M13 | one-line reminder, link |
| First-order methods | M14 | link |
| Freezing layers in ordinary fine-tuning | Transfer Learning & Fine-Tuning | one-sentence reminder, link |
| Small codes; last-layer code against first-layer code; scale freedom of ReLU layers | M18 | link; only its consequence: raw step sizes of two layers cannot be compared |
| Class averages as a head | M10 | one sentence at "no inner loop" |
| Steps where one weight's slope moves another weight | Warped Gradient Descent | named as the limit of Meta-SGD, link |
| Inner loop solved implicitly | M16 | link only |
| ANIL, freezing at test, no inner loop, comparing features before and after | – | new |
| Moved, used, needed | – | new |
| Meta-SGD, one step per layer, negative steps, cost in stored numbers | – | new |
| Closed-form last layer inside training | – | new, as a rival, short |

## 3. The story, section by section

**World: the swimming pools of a holiday region.** Each new pool must plan its lifeguards. From five counts of swimmers on the first day we want the whole day, 9:00 to 19:00. No other lesson found so far uses a pool (searched: the shared brief, the terms file and the neighbouring designs).

1. **Opening.** Two regions. In the first, every pool has the same clock: a noon crowd and an after-school crowd, each bigger or smaller. In the second, every pool has the same pattern, but at its own hour. Same five counts. Must the whole network relearn, or only its last layer? The opening already says that least squares on learned curves beats the networks here.
2. **A pool with two numbers** (by hand, section 4 A). Doors open at hour h, then p tens of swimmers arrive each hour. A pool that only has more swimmers: moving p alone is exact, one common step spoils the correct opening hour. *Need:* why moving less can be better.
3. **A pool that opens later** (4 B). No p repairs a wrong h. *Bridge:* p is what a last layer can do; h is what sits before it.
4. **ANIL.** The same split in a network: head (last layer) and body (everything before). What the outer loop still trains. The published test: freezing, similarity, no inner loop at all, and in which setting each holds.
5. **Two regions, one exam.** Main experiment. Same clock: ANIL is close to all weights. Own clock: it is behind. Rivals beside it in the same table.
6. **Moved, used, needed.** The features of trained MAML look almost unchanged (similarity .95 to .98), and still freezing the body takes most of the gain away. And where the head alone would do, MAML uses its body anyway. *Bridge:* so do not ask what moved; let past tasks set the steps.
7. **Who chooses the step?** Meta-SGD, first by hand (4 C) with a step that turns round. Then the count: 1, 6 or 1,761 step sizes. One per layer is enough in the pilot.
8. **When does which hold?** Later findings on how different the tasks are, with their settings. Limits: learned steps cannot mix weights, and are learned for the number of steps used in training.
9. **Choosing.** Closing table, answer, practice.

## 4. Derivations and exact answers

Model: count at hour x is `p · max(0, x − h)`, x in hours after 9:00, count in tens. Loss ½e², with e = prediction − count. For x > h the slopes are e·(x−h) for p and −e·p for h. One step: p ← p − α_p · slope, h ← h − α_h · slope. All printed by `hand.py`.

**A. Same opening hour, more swimmers.** Start (p,h) = (1,2), true pool (2,2), one count at x = 4: 4. Prediction 2, e = −2, slopes −4 and +2.

| Steps (α_p, α_h) | New (p,h) | at 4 (true 4) | at 10 (true 16) | at 2 (true 0) |
|---|---|---|---|---|
| (.25, 0) | (2, 2) | 4 | 16 | 0 |
| (.125, .125) | (1.5, 1.75) | 3.375 | 12.375 | .375 |
| (.2, .2) | (1.8, 1.6) | 4.32 | 15.12 | .72 |
| (.25, .25) | (2, 1.5) | 5 | 17 | 1 |

**B. Another opening hour.** Start (1,2), true pool (1,4), counts 2 at x = 6 and 6 at x = 10. With h fixed at 2 the best p is .7, giving 2.8 and 5.6, mean squared error .40, and .7 at x = 3 where the pool is still closed. With h = 3 the best p is .828 (left: .138); with h = 4, p = 1 fits exactly. Statement: for fixed features the head can only reach their weighted sums.

**C. A step that turns round.** Past pools (1,1), (2,2), (3,3): busier pools open later. Start (2,2), one count at x = 10: 9, 16, 21. Errors +7, 0, −5; slopes (56, −14), (0, 0), (−40, 10). Mean squared miss over x from 0 to 10:

| Steps | Miss |
|---|---|
| none | 5.363 |
| best common step, .0121 | .732 |
| p only, .0133 | .570 |
| two steps, neither negative (best has α_h = 0) | .571 (grid) |
| two free steps, α_p = .0184, α_h = −.0700 | .080 |

One count cannot say whether p or h is off. Its slope says "open later" when the count is too high. Past pools say that a low count means a quieter pool that opens *earlier*. The negative step carries that. With the count at x = 6 the order is .769 (common), .644 (p only), .547 (both free): smaller gain. Condition: this needs a link between p and h among the tasks.

**D. Counting.** Network 1-40-40-1: 1,761 weights, head 41. Stored numbers: MAML 1,761 + 1; ANIL the same, but it moves 41 per task; one step per weight-or-bias block 1,761 + 6; Meta-SGD 2 × 1,761 = 3,522.

**E. ANIL as a special case.** Meta-SGD with the body's steps held at 0 and one common step in the head is ANIL. So Meta-SGD can express ANIL; whether training finds it is an experiment. In the pilot it did not (5.3).

**F. What learned steps cannot do.** The new value of a weight depends only on its own slope. Moving one weight by another's slope needs a full matrix.

## 5. Pilot numbers

### 5.1 First world, dropped

Fee curves with bends that stay ("fixed") or move ("moving"), 3,000 steps, mean of 3 runs, one step: fixed MAML .549, ANIL .579; moving MAML .470, ANIL .496. No contrast. Reason checked: three fixed shapes already carry the "moving" family (.006 of a variance of 3.175 left), so its features need not move. A last hidden layer of only 3 units did not bring a contrast either (6 runs each; one dead run in each ANIL arm, error near 10 and 7).

### 5.2 Present world

Count = two bell curves of width .6 hours, centred at 12:00 and 16:00, in tens of swimmers.

- **Same clock ("size"):** p·noon + q·afternoon, p and q each uniform on [.5, 6].
- **Own clock ("clock"):** p·(noon + .6·afternoon), p uniform on [2, 4], all shifted by q uniform on [−3, 3] hours.

Two unknown numbers in each. Variance round the average curve .53 and .77. Left over by the best 1, 2, 3, 5 fixed shapes: size .265, 0, 0, 0; clock .744, .494, .251, .047. Two shapes carry the first family; the second needs many.

Mean squared error on 400 validation tasks, 5 counts, one inner step. Networks trained with one step; every arm's step may be stretched at test by one of 7 factors.

| Arm | Size, 3 runs | Size | Clock, 3 runs | Clock | after 10 steps, size / clock |
|---|---|---|---|---|---|
| start, not adapted (MAML) | | .548 | | .802 | |
| pretrained on all tasks, then fine-tuned | .391, .470, .430 | .426 | .775, .776, .774 | .772 | .342 / .771 |
| MAML, one common step | .254, .248, .267 | .256 | .496, .475, .628 | .533 | .215 / .491 |
| ANIL, head only | .265, .271, .264 | .267 | .569, .583, .591 | .581 | .180 / .516 |
| body only | not run | | .470, .548, .560 | .526 | – / .469 |
| one learned step per block (6) | .237, .234, .253 | .241 | .383, .373, .414 | .390 | .183 / .367 |
| Meta-SGD (1,761) | .233, .234, .229 | .232 | .404, .404, .398 | .402 | .183 / .357 |
| trained through a ridge head | | .275 | | .417 | |
| **average curves by least squares, no network** | | **.052** | | **.222** | |
| knows the rule, searches p and q | | .059 | | .022 | |

Per-run columns are at the trained step, means at the best stretch, so they can differ slightly. The last two rows use 300 other tasks of the same families, 5 counts, and their settings were chosen on those same tasks: slightly flattering.

**What this supports, as a direction.**

- ANIL against one step per block: .026 behind on size, .19 behind on clock. All 3 runs agree on both signs.
- ANIL against MAML: .011 behind on size, .048 behind on clock, **and one of the three clock runs goes the other way** (.628 against .591). So "MAML beats ANIL when features must move" is *not* shown. The contrast has to rest on the learned-step arms.
- One step per block does as well as one per weight in both regions.
- The learned curves win everywhere. A ridge head is close to the best step arms on clock and behind them on size.
- Least squares on fixed curves *is* a last layer without a network. So "the last layer cannot follow" is false as a general statement. True: *forty learned features with one step on the head* fall behind; ten or so well chosen shapes solved exactly do not.

### 5.3 Moved, used, needed

One trained step, 3 runs pooled. "Only body" keeps the body's move and undoes the head's.

| Arm, region | Similarity (CKA) of last hidden layer | before | full step | only body | only head |
|---|---|---|---|---|---|
| MAML, size | .983 | .548 | .256 | .262 | .474 |
| MAML, clock | .954 | .802 | .533 | .561 | .738 |
| per block, size | .982 | .537 | .241 | .242 | .539 |
| per block, clock | .978 | .803 | .390 | .520 | .724 |
| Meta-SGD, size | .958 | .538 | .232 | .236 | .518 |
| Meta-SGD, clock | .987 | .809 | .402 | .458 | .753 |

- **High similarity did not mean that the body's move was unimportant.** Nearly all of MAML's gain comes from the body, in both regions.
- **Used is not needed.** On size the body does the work, and yet ANIL reaches almost the same error without it.
- **My first guess failed.** I expected learned steps to go towards zero in the body on size. They did not: there the *head* hardly moves the error.
- This differs from Raghu et al. Our setting differs in many ways at once (curves instead of classes, one step, small network, no relabelled outputs). Name the differences; do not pick one as the cause.
- Learned steps per block on clock: the second hidden weights and the last bias have a negative step in all 3 runs (means −.028 and −.104). Meta-SGD on clock: last bias negative in 3 of 3; 4 to 22% of the steps in the other blocks. Whether the sign *helps* is open: arm `pos`.
- Learned steps belong to the number of steps they were trained for: the per-block arm on clock goes from .39 to above 3.2 after 10 unstretched steps in all 3 runs; at a fifth of the step it reaches .367.

### 5.4 A narrow last hidden layer (4 units), 6 runs

One step, all runs. Clock: MAML .712 .744 .730 .707 .625 .700; ANIL .731 .732 .783 .781 .720 .727; ridge, own setting .682. Size: MAML .299 .288 .298 .337 .295 .529; ANIL .426 .348 .406 .403 .279 1.101 (last run dead). On size two shapes would be enough and ANIL is still worse, so this arm does not isolate "too few features". Not on the page.

### 5.5 Checks

Slopes for start and step sizes, 1 and 3 inner steps, against central differences: agreement to 8 or 9 digits. The card program against automatic slopes: relative difference 2e-16 (steps) and 2e-14 (ridge).

## 6. Experiment plan, fixed beforehand

**Questions as numbers** (error after one inner step, 10 paired runs, 95% t interval over runs, and again over tasks):

1. Clock: ANIL − one step per block. *Shown* if the whole interval is above .05. Pilot .19.
2. Size: ANIL − one step per block. "The head is nearly enough" if the whole interval is below .05. Pilot .026. The control for this near-null is question 1: same arms, a family built to need the body.
3. Meta-SGD − one step per block, both regions. "As good" if the interval lies within ±.03.
4. Per block with steps ≥ 0 − per block free, clock. The sign gets credit only if the interval is above 0.
5. MAML with frozen body − MAML, both regions, beside the similarity.

**Could come out otherwise.** 1 can shrink once ANIL gets larger steps. 2 can fail. 3 can turn at longer training. 4 can be zero: then the page says that the gain comes from different sizes, not signs. MAML against ANIL on clock may stay unsettled: then it is printed as unsettled.

**Arms.** pretrained start with fine-tuning; MAML; ANIL; body only; per block; per block ≥ 0; Meta-SGD; Meta-SGD ≥ 0; ridge head in training; ridge head on every arm's features; untrained network as control for similarity; average curve; learned curves by least squares; knows the rule.

**Settings.** Seeds 100 to 102, validation tasks. Same grid for each trained arm: first inner step (or penalty) .01, .03, .1 by outer step .001, .003; the pretrained start has no inner step in training and gets six outer steps instead. 4,000 outer steps, 25 tasks a step, 5 counts, 10 query points, Adam. Number of curves and pull for least squares: chosen on validation tasks. **Final:** seeds 0 to 9, test tasks (seed 5202) opened once. Errors are capped at 25 for each task and capped tasks counted. Every run printed, failed ones too.

**Length check.** ANIL, MAML, per block and Meta-SGD on clock at 12,000 steps, 3 runs.

**Time.** Measured on the card: 18 networks for 500 steps took 9.9 s (MAML), 13.2 s (Meta-SGD), 10.0 s (ridge). At 4,000 steps that is 80 to 106 s for each arm and region.

| Part | Minutes, estimate |
|---|---|
| Settings: 9 trained arms, 2 regions | 24 to 32 |
| Final, 10 networks each; time not measured, at most the same | up to 24 to 32 |
| Length check | about 10 to 15 |
| **Full plan** | **about 60 to 80** |

**Smaller plan, recommended, about 35 to 40 minutes:** outer step .003 only for every arm (in the 500-step grid it was better than .001 for MAML and Meta-SGD in nearly every cell), no Meta-SGD ≥ 0, body only on clock only, length check for ANIL and per block. Time one real settings job and one real final job first. *Lost:* a searched outer step, which the page must then say.

## 7. Published results to use, with conditions

- **Raghu et al. 2020.** MAML-trained 4-layer network, miniImageNet 5 classes, 3 seeds. Freezing at test only: none 46.9 / 63.1 (1 / 5 examples), all four body layers 46.3 / 61.0. ANIL in training and test: mini 46.7 / 61.5 against 46.9 / 63.1; Omniglot 20 classes 96.2 / 98.0 against 93.7 / 96.4; three reinforcement tasks at least as good. Similarity after adaptation: body above .9 (CCA), head below .5. The head must move there because output units are given to other classes in every task. No head at test, cosine similarity instead: 48.0 / 62.2 with an ANIL-trained body, 39.7 / 54.4 with an ordinary classifier's body, 32.9 / 43.2 random. Time: 1.7 times faster in training, 4.1 times at test. The authors state no condition under which features would have to change.
- **Li et al. 2017, Meta-SGD.** θ' = θ − α ∘ slope, α as large as θ, one step. Sine curves of their own, 5 points: .90 ± .16 against 1.13 ± .18; MAML's step was fixed at .01 (.1 was tried and worse), not searched. miniImageNet 5 classes: 50.47 ± 1.87 against 48.70 ± 1.84, 64.03 against 63.11: intervals overlap. **The text says α decides "both the update direction and learning rate", but reports no negative values and no count of numbers.** The sign example is ours.
- **Antoniou et al. 2019.** Says Meta-SGD doubles the parameters; uses one learned step per layer and inner step. Omniglot 20 classes, 1 example: 91.27 → 95.77 with that change to their own MAML.
- **Starshak 2022.** Reports mean learned rates below zero in all four convolution layers (−.004 to −.018, spread .027 to .032) and above zero in the last layer (.043). One model, one data set, no run without negative rates.
- **von Oswald et al. 2021.** Learns which weights may move. Early layers are switched off more than late ones in few-shot images; the order reverses in their continual-learning tasks. miniImageNet, small network: 50.35 / 67.03 against MAML 48.07 / 63.15.
- **Oh et al. 2021, BOIL.** Only the body moves. 5 examples: mini 66.45 against ANIL 63.04; Cars 75.18 against 61.95; trained on Cars, tested on mini 44.51 against 35.38. One step of .5; the authors note that their setting suits BOIL. With the original settings MAML is level (64.83 against 64.40). tiered, 1 example: ANIL ahead (49.35 against 48.58).
- **Miranda, Wang, Koyejo 2021 (the later finding).** Invented curve tasks whose spread sits in the *feature* layers: the features change by .36 ± .12, threshold .12 taken from Raghu's value. Also with 1 to 32 steps. No arm with the head alone, and no series from small to large difference. So: change seen, need not shown. Our own-clock region adds the missing arm.
- **Miranda, Yu, Wang, Koyejo 2022.** On few-shot image sets whose tasks are much alike, with equal network, optimiser and convergence, MAML and ordinary pretraining are close (59.7 ± 1.37, 60.1 ± 1.37). On one-dimensional invented tasks the gap grows with diversity, *in favour of pretraining*. It replaces 2112.13121, which was withdrawn: do not cite that one.
- **Bertinetto et al. 2019.** Ridge solved inside training: mini 49.5 / 65.4 (small), 51.8 / 68.4 (large) against 48.7 / 63.1.
- **Collins et al. 2022.** Linear tasks that share a few directions: ANIL provably finds them, helped by diverse heads; MAML's inner move of the features asks for a stricter start.

## 8. Drawings

1. Two regions: eight days each, same clock and own clock, with five counts on one new pool.
2. Hand case A and B side by side: p tilts the line, h slides its corner.
3. Network strip: which blocks move in MAML, ANIL, body only; width of the arrow is not the raw step size.
4. Main result: every run as a point, two regions, with average curve and least squares as lines.
5. Moved, used, needed: similarity beside the error with only one part's move kept.
6. Case C: the plane (p,h) with the line of past pools; common step, p only, two free steps.
7. Stored numbers: 1,762, 1,767, 3,522.

## 9. Labs, playing at once

- **Lab A, one count, two dials.** Exact arithmetic of section 4. Opens on case A with a common step. Learner sets α_p and α_h (negative allowed), picks more swimmers, later opening, or linked. Shows both curves and the miss. Uses other counts than the practice tasks.
- **Lab B, keep only one part's move.** Saved networks from the final runs. Pick region, arm, pool; switch the body's and the head's move on and off. Shows the curve, the similarity and the error of this pool beside the mean over all pools. Marks that one pool is not typical.

## 10. Practice tasks (not answered in the body)

1. *Thermometer* reading g·(t − z). Start g = 1, z = 0; the true device has g = 1, z = 2; at t = 5 it shows 3. Which single step repairs it, and what does a common step of .05 give? (Error 2, slopes 10 and −2. α_z = 1, α_g = 0. Common: g = .5, z = .1, reading 2.45.)
2. *Counting* for a network 10-64-64-3. (5,059 weights, head 195. MAML 5,060; ANIL moves 195; per block 5,065; Meta-SGD 10,118.)
3. *Which sign?* Thermometers whose gain and zero rise together: (1.5, 1) and (.5, −1), read at t = 4 from (1, 0). (Readings 4.5 and 2.5; errors −.5 and 1.5; slopes (−2, .5) and (6, −1.5). The step for z must be negative for both: −2 and −.667.)
4. *A report* says "similarity .98, so the body can stay frozen". Which run is missing, and what could it show? (Freeze the body and score; also train head-only.)
5. *Out of reach.* Features 1 and x, target |x| at −1, 0, 1. Best last layer? (Constant 2/3, mean squared error 2/9. A bend is missing.)
6. *Two factories*: machines differ in gain in one, in delay in the other; ten readings each. Choose a method and name the first rival. (Open answer with a rubric: least squares on learned curves first.)

Tasks 1 to 3 and 5 were worked by hand only; stage 2 must run them once.

## 11. Symbols

From the terms file: θ, φ_i, S_i, Q_i, α, η, J, K, M. New here: p, h (swimmers per hour, opening hour); α_p, α_h; ∘ (number by number); e (prediction minus count); **head** (last layer), **body** (everything before). "Block" means one weight matrix or one bias vector. Say "per block", not "per layer": three layers give six steps. Q as query set and q as crowd size must not meet: call the second crowd size r in the text.

## 12. Prerequisites and links

Prerequisites: "MAML (Model-Agnostic Meta-Learning)"; helpful: "Transfer Learning & Fine-Tuning: Reuse, Adapt, and Verify". Links out: Reptile; Prototypical Networks (class averages as a head); LEO, CAVIA & Latent Space Meta-Learning; Implicit MAML; Warped Gradient Descent; Transfer Learning vs Meta-Learning. Stage 2 takes exact titles from the catalogue, by id, without anchors.

## 13. Claim ledger

How read: all papers through a reading tool on the ar5iv text, which returns a summary with numbers, not the page itself. **Every number quoted on the page must be checked once more against the paper's own table in stage 2.**

| Claim | Source | Read |
|---|---|---|
| Freezing, ANIL, no head, similarity | arXiv 1909.09157 | sections and tables, by tool |
| Meta-SGD rule and tables | 1707.09835 | by tool |
| Doubling; one step per layer | 1810.09502 | by tool |
| Mean learned rates below zero | 2203.10185 | by tool |
| Learned masks | 2110.14402 | by tool, first 100,000 characters |
| BOIL | 2008.08882 | by tool |
| Features change when the spread sits in them | 2112.13137 v1 | by tool |
| Low diversity | 2208.01545 | by tool |
| Ridge inside training | 1805.08136 | by tool |
| Linear theory | 2202.03483 | by tool, first 100,000 characters |
| Upper layers reshape the slope of lower ones | 1910.13603 | by tool; perhaps one sentence |
| Negative rate for training the start in a linear model | 2102.00940 | **search summary only**: read or leave out |
| Hand cases, counts, limits of learned steps | own | `hand.py`, algebra |
| Everything in section 5 | own pilot | 3 runs, validation tasks |

## 14. Neighbouring designs

M13, M14 and M18 were read. M16's record was not in the repository when I looked; only its scratch folder (a goat on a rope) was seen. M18 already compares a last-layer code with a first-layer code: linked, not repeated.

## 15. Open questions for the review

1. Budget: about 35 to 40 more minutes (smaller plan) or 60 to 80 (full plan)?
2. The simple rival wins clearly (.052 and .222). I keep the world and say so in the opening, because the question is what has to move, not who predicts pools best. Agreed?
3. MAML against ANIL on own clock is unsettled. Is a contrast resting on learned steps enough, with MAML printed as it falls?
4. Section 6 contradicts the usual reading of high similarity. Is an untrained control enough, or should the last hidden layer also be compared on the five counts only?
5. The hand cases use a line from an opening hour, the experiment two bell-shaped crowds: same place, two models. Is one bridging sentence enough?

DESIGN READY

## Design review (26 December 2026, independent design reviewer for META)

**APPROVED WITH CHANGES.** World, hand cases, "moved, used, needed" and the honest limits are right. But the main contrast (ANIL .581 against one learned step per block .390 on the own clock) mixes two things, and only about half of it is about the body. With the missing arm the answer of the lesson changes: *how much of the network must change depends also on how well the few numbers are moved.* Smallest plan: about 23 minutes.

Own checks: `scratchpad/metareview/m15a.py` (hand cases), `m15c.py` (least squares), `m15d.py` (similarity), `m15b.py` (new arms on the author's `net2.py` and task functions; the training loop, the ties between steps and the choice of arms are mine). Logs `r15_*.log`. Validation tasks, seeds 100 to 105, first step .03 unless stated, outer .003, 4,000 outer steps. About 11 processor minutes. Test tasks not opened. All of it is a pilot, not a result for the page.

### What I recomputed
| Matter | Result |
|---|---|
| Cases A, B, C; counts 1,761 and 5,059; practice 1, 3, 5 | right |
| Case C, count at 10 | none 5.363, common .732, p only .570, two free steps .080 with (.0184, -.0700): right. Neither negative: best again at step 0 for h |
| Case C, two counts (4 and 10) | .655 common, .530 p only, .101 free: so "one *step* cannot say", not only "one count" |
| Case C, link turned round: pools (1,3), (2,2), (3,1) | common .328, p only .775, free **.124 with a positive step** (.0371) for h |
| Case C, no link: all nine pools | common .674, free .670: nothing gained |

### The arm that separates (mean squared error, one inner step, own clock)
| Arm | Seeds 100-102 | 103-105 | after 10 steps, best stretch |
|---|---|---|---|
| ANIL, step .03 / .1 / .3 | .581 / .577 / .708 | | .516 / .493 / .613 |
| head only, two learned steps, not below zero | .532 | | .447 |
| **head only, two learned steps, free** | **.488** | **.500** | .397, .412 |
| one learned step for the whole network | .528 | | .489 |
| MAML, .03 (author) | .533 | | .491 |
| body only, learned steps per block | .435 | | .417 |
| per block, not below zero | .439 | .435 | .386, .372 |
| **per block, free** | **.390** (author) | **.398** | .367, .360 |
| ridge head in training (author) | .417 | | |

- Of the .19 between ANIL and per block, about .09 comes from letting the *head* have two steps of its own. Moving the body as well brings .100 (six runs: .061 to .133, all the same sign).
- After ten steps that remainder is only .03 to .05, and a head solved exactly (.417, no step at all) stands beside per block. So "the last layer cannot follow" holds for *one plain step*.
- Same clock: ANIL .267 (.1: .271), head with learned steps .266, one learned common step .250, per block .241, not below zero .246. After ten steps .180 to .187 for all of them. Here nothing in the body is needed.
- Steps not below zero: .043 worse in six runs of six. In the head-only arm the free step for the last bias is negative in 6 of 6, and forbidding it costs .044. The sign probably earns credit; the final decides.

### Changes
1. **Add the arm "head only, two learned steps"** and make it the hinge of section 5. The .19 is printed in two parts: *choice of steps* (ANIL to this arm) and *moving the body* (this arm to per block). Question 1 of the plan becomes the second part.
2. **New answer, opening, closing table, Readiness:** same shapes, new mixture: the last layer is enough. Shapes that move: with one step the body has to help; with more steps, or a head solved exactly, much of that need goes away. Drop "the layers before it have to change" as a general sentence. Print the ten-step column beside the one-step column.
3. **Case C.** The step does not turn because a common step was too large. The slope for h points the wrong way for *every* size, already before the step, because these pools link size and opening hour. Say so, and show the turned link (positive step best) and no link (nothing gained) as the two controls. They cost one line each. Reading: *the sign carries the link among past tasks.*
4. **Similarity: two controls.** (a) Untrained network: also .997 to .998, so a high value is no sign of learning. (b) Give each pool the body move of *another* pool, with its own head: the similarity is the same by construction (.954, .978), but the error goes from .533 to .897 (MAML) and from .390 to .982 (per block), worse than not adapting at all (.80). That is the picture for section 6. It answers question 4 better than a comparison on five counts.
5. **What follows about similarity.** It compares the pattern of the features, not what the head does with them. On the own clock the body move changes the output by .199 (mean square) where the start's whole output has a spread of only .073. Therefore: high similarity does not show that the move is unimportant; only freezing or training without it does. It does not refute Raghu and others: they froze as well, and freezing cost them little (46.9 to 46.3, 63.1 to 61.0).
6. **Raghu's conditions beside every number:** classes with new output units in each task, 5 inner steps in training and 10 at test on miniImageNet, 5 on Omniglot, 1 in reinforcement learning. Our one step is thus not "their setting". Say that the difference may lie there, since our own gap shrinks after ten steps.
7. **Least squares.** The author's rival saw 20,000 whole days. With the same information as the networks (100,000 past pools, 15 counts each, number of curves and pull chosen on other tasks) I get **.076 / .239**, and with only 500 past pools **.156 / .357**. It still wins, so the finding stands, on fairer ground. Use this version. The world may stay: the question is what has to move. Rival in opening, main table, answer, closing table, Readiness, and in section 8 as the first thing to try. Say that the first region *is* two curves mixed, so it was built in the rival's favour; the second was not, and it wins there too.
8. **Equal search.** Each step-taking arm gets first step .01, .03, .1 on both regions; "stretch at test" is part of the search and is chosen on validation tasks, then fixed. Outer step .003 for all, and the page says it was not searched.
9. **6 against 1,761 steps:** ten paired runs are enough for ±.03 (the runs differ by about .02), but only for this training length. The sentence is "in 4,000 steps", since the length check is given up.
10. **Print the same-setting difference** beside the tuned one (rule from M9).
11. **The first world** goes on the page in two sentences, in section 5: an earlier world was tried, showed no difference, and was replaced by one built so that a few fixed shapes cannot carry it; the claim is therefore about families built this way. A reader must not think that the contrast was met by chance.
12. **Bridge from line to bell:** one sentence is not enough in the text alone. Drawing 2 gets a second row: the same two moves on a bell (height, hour). Then the hand model stays.
13. **Counts are exact and may be fractions here.** Say it once.
14. **Practice 4** is answered by section 6. Replace: a report gives similarity .97 for the own body move and asks whether the pools could swap their moves; the learner names the check and what each result would mean. Then use other numbers, and keep the swap itself out of Lab B's labels.
15. **Second crowd size** is r in text and in labs, as planned.

### What each outcome lets the page say
| Result in the final | Sentence |
|---|---|
| Head with learned steps minus per block: whole interval above .05 | "with one step, moving the body helped when the shapes moved" |
| interval includes 0 | "well chosen steps for the head were enough here too"; section 5 is then about the choice of steps |
| Not below zero minus free: interval above 0 | "steps that may turn round helped" |
| includes 0 | "the gain came from different sizes"; case C stays a hand example |
| MAML minus ANIL | printed as it falls, no headline |

### Your questions
1. The plan below. 2. Agreed, with change 7. 3. Not on the old arms; with change 1 yes. 4. Untrained *and* swapped moves. 5. Change 12.

### Sources
Opened now (through a reading tool): 1909.09157 and 1707.09835. The numbers in section 7 agree, among them 46.7 / 61.5, 96.2 / 98.0, 48.0 / 62.2, 39.7 / 54.4, 32.9 / 43.2, and .90 ± .16 against 1.13 ± .18. Meta-SGD's text indeed names no negative entry and no count, and starts every α equal, drawn from [.005, .1]. In the paper "no inner loop at test" is trained as ANIL. **Open the tables themselves before stage 2:** 1909.09157, 1707.09835, 1810.09502, 2008.08882, 2112.13137, 2208.01545, 2203.10185. Leave out 2102.00940 and 1910.13603. Collins and von Oswald only if each keeps one sentence with its setting.

### Borders and length
M13 keeps the inner and outer loop; M14 first order; M16 the pulled goal and the end-point slope; M18 which *code* to move (link its finding, no table); M10 class averages; M5 a layer for each past task and the exact solve; here: which part moves and who chooses the step. Join sections 2 and 3, and put section 8's findings into a table of at most five rows inside "Choosing". Seven sections. The four-unit layer (5.4) stays off the page.

### Plan (card, seeds 0 to 9 final, 100 to 102 for settings, 4,000 steps)
| Part | Networks | Minutes, from the measured 80 to 106 s for 18 networks |
|---|---|---|
| Settings: MAML, ANIL, head learned, per block, per block not below zero, Meta-SGD; steps .01 and .1 new, .03 exists or is run on one thread | 36 for each region | about 6 |
| Final, the same six arms | 60 for each region | about 11 |
| Ridge head, settings and final | 16 for each region | about 3 |
| Pretrained start, least squares, knows the rule, similarity controls | one thread | about 3 |
| **Together** | | **about 23** |

Time one real stack first. At 20 minutes stop and ask. If it runs over, drop in this order: Meta-SGD on the same clock, ridge on the same clock. **Given up:** length check, a searched outer step, body only, Meta-SGD not below zero, the head-only arm not below zero (all named as not run).

### Limits of this review
Three or six runs, validation tasks, one first step for the learned arms. I did not run: other outer steps, Meta-SGD, longer training, ridge again. No command was refused.

---

# Stage 2 (from 26 December 2026)

## 16. The plan, frozen before the first settings run

Programs: `public/learn-code/anil/` (`pools.py`, `train_pools.py`, `score_pools.py`, `least_squares.py`, with `test_train_pools.py`). The validation and test pools are new draws (seeds 5201 and 5202, 600 pools each); neither was used in a pilot. The regions are called `same` and `own` clock.

- **Arms, all on the card in one stack:** MAML; ANIL; head only with two learned steps; one learned step per block; per block, not below zero; Meta-SGD; a ridge head in training; one start trained on all pools together. 4,000 outer steps, 25 pools, 5 + 10 counts, Adam, outer step .003 (not searched).
- **Equal search:** every step-taking arm gets the first steps .01, .03, .1, **.3** from the start (the reviewer's list plus one, because ANIL's best pilot step was .1, an end of the shorter list). Ridge: first pull .01, .1, 1, 10. If a best value still lies at an end of a list, the list is widened for all arms before the finals. Seeds 100 to 102, 600 validation pools.
- **Choice rule:** the first step with the lowest mean error after one step on the validation pools, each at its best stretch (.05 to 10 times). The stretch for one step and for ten steps is chosen there too, one for each arm, and then fixed.
- **Final:** seeds 0 to 9, the test pools opened once. Beside each arm at its best stands the arm at the common first step .03.
- **Main numbers** (95% t interval over ten paired runs, and over 600 pools):
  1. own clock, one step: head with learned steps minus per block; "moving the body helped" if the whole interval is above .05. ANIL minus head with learned steps is printed as the other part.
  2. same clock: head with learned steps minus per block, "nearly enough" if the whole interval is below .05.
  3. per block minus Meta-SGD, "as good in 4,000 steps" if within ±.03.
  4. per block not below zero minus per block, own clock: credit for the sign if the interval is above 0.
  5. MAML with frozen body, with the body move of another pool, and the similarity beside both; untrained network as control.
  6. MAML minus ANIL as it falls. All again after ten steps.
- **Rivals:** learned curves by least squares from 100,000 and from 500 past pools with 15 counts each, average curve, knows the rule.
- **Not run:** longer training, a searched outer step, body only, Meta-SGD not below zero, head only not below zero.
- **Budget:** 23 minutes from here; at 20 stop and ask. If one stack turns out slower than planned: first drop Meta-SGD, then ridge, on the same clock.

### Decisions after the settings runs, before any final network was trained (26 December 2026)

- Both regions fit into one stack: 144 networks took 33 ms an outer step, so the runs are far cheaper than planned.
- In the first list three best values lay at an end (MAML on the same clock .01; one step per block and its version not below zero on the own clock .01; ridge 10). As planned the list was widened for all arms: first step .003, ridge pulls .001, 100, 1000. Now every best value lies inside its list. All trials: `public/learn-code/anil/choose.stdout.txt`. The choices are frozen in `settings.json`.
- The settings runs already show a smaller gap than the pilots on the own clock: head with learned steps .471 against .424 per block, and Meta-SGD .384 ahead of per block at the common step. The plan and its limits stay as they are.
- A head solved exactly is the best network in the settings runs in both regions (.230 and .320). It goes beside every comparison.
- Because there is room in the budget: a **length check** after the finals, 12,000 outer steps, seeds 100 to 102, validation pools, all six arms at their chosen first step, stretch as chosen. It is a check of direction, not part of the final. Only if the sum stays under 20 minutes.
- The length check was cut to 8,000 outer steps before it ran: with 12,000 the sum would have passed 20 minutes.

## 17. Results (final, test pools opened once)

All numbers with intervals: `python results.py` in `public/learn-code/anil` (saved as `results.stdout.txt`). Main numbers of the plan:

| Plan | Result | Sentence on the page |
|---|---|---|
| 1. own clock, 1 step: head with learned steps minus per block | .030 (.015 to .044); both from first step .03: .098 (.078 to .117); after ten steps -.018 (-.037 to .000) | the plan's bar (whole interval above .05) is **not** met at the tuned settings and is met at the common one. Page: real after one step, size between .03 and .10; after ten steps between -.02 and +.04, depending on the setting (from first step .03: .041, .015 to .068, 9 of 10 runs; Meta-SGD ahead of the head by .018, .003 to .033) |
| ANIL minus head with learned steps | .095 (.076 to .113); common .069 | "a good part was a badly moved head" |
| 2. same clock, the same difference | .012 (-.001 to .025) | the head is enough after ten steps (ANIL ahead of Meta-SGD by .010, .006 to .015); after one step Meta-SGD is ahead of ANIL by .030 (.025 to .035), 10 of 10 runs |
| 3. per block minus Meta-SGD | own .048 (.026 to .070), common .006 (-.013 to .024); same .017 | "as good within .03" fails at the tuned setting on the own clock: Meta-SGD ahead, perhaps by nothing at equal first steps |
| 4. not below zero minus free, own clock | .002 (-.014 to .018), common .031 (.017 to .045) | not settled; no credit to the sign |
| 5. MAML, body put back / swapped | .484 to .700 / .877; similarity .987 both; untrained .998 | moved, used, needed |
| 6. ANIL minus MAML | own .069 (.055 to .083); same .006, after ten steps -.013 | printed as it falls |
| rivals | head solved exactly .263 / .286; learned curves .081 / .220 | opening, table, answer, closing table, Readiness |

**Change of the answer** (corrected after the first closing review). Own clock: only with the head solved exactly does nothing in the body have to move; there a still body beats every arm that takes steps. Moving the body and then solving the head was not tried. Same clock: the head is enough after ten steps, not quite after one, and the exactly solved head loses to every step-taking arm after ten steps by .059 to .072.

**Order of counting.** Moving the body first (ANIL minus MAML) .069, then learned steps (MAML minus per block) .055 (.033 to .077); from first step .03: .069 and .097 (.073 to .122).

**A choice that went wrong.** Per block started from .01 (best in three choosing runs: .424 against .447) and .03 is better on the test pools (.386 against .429). The rule was kept; the page says it.

## 18. What became of the review's 15 changes

1 done (third arm, gap in two parts, ten-step column). 2 done, and carried further by the results. 3 done (table with link turned and no link; lab). 4 and 5 done (section 5). 6 done. 7 done with own numbers (.081 / .220; 500 pools .162 / .337). 8 done, list widened twice for all arms. 9 "in 4,000 outer steps" said. 10 done. 11 done as a note in section 4 (three sentences). 12 done (second row of the drawing). 13 done. 14 done. 15 not needed in the text: the second crowd is described in words, r stands only in the program. Order changed: Meta-SGD by hand (section 3) comes before the exam, because the exam needs learned steps. Seven sections.

Sources: the seven papers were opened again at their tables (26 December 2026). 2102.00940 and 1910.13603 are out. Collins, von Oswald, Starshak and Bertinetto are not used on the page; the ridge idea is routed to Transfer Learning vs Meta-Learning.

Longer training (8,000 outer steps, three runs, validation pools, own clock, one step): head with learned steps .471 to .445, per block .424 to .383, Meta-SGD .384 to .340, MAML .506 to .466, ANIL .551 to .506. The order stays. On the same clock per block after ten steps rises from .192 to .493, because one of the three runs overshoots at the stretch chosen after 4,000 steps (1.063; with stretch .5 the mean is .205); one step .246 to .243. The page prints this case. Budget in all: about 18 of 23 minutes.
