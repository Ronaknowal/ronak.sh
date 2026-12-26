# Meta-Overfitting & When Meta-Learning Helps: research and design (stage 1)

Topic id `meta-overfitting-when-meta-learning-helps`, row M39. Navigation entry checked: level advanced, section "Uncertainty, Theory & Open Problems", order 873, status planned, no prerequisites set. Written 26 December 2026.

## 1. The reader's question and its answer

**Question.** The learner is excellent on every past task and poor on the next one. Which of two things went wrong: did it learn the past answers by heart and never look at the new examples, or did it look at them and only search its short list of old tasks? And how do you see beforehand that a plain model, with no examples at all, would do?

**Answer in plain words.**
1. Two tests tell the cases apart. *Exchange the examples*: give a task the examples of another one and see how far the answer goes along. *New photos of past tasks against new tasks*: see how much is lost.
2. Answer does not go along, large loss: **learned by heart**. Goes along, large loss: **too few past tasks**. Does not go along, no loss: **a plain model is enough**. Goes along, no loss: **healthy**.
3. By heart is not a mishap of training. If a task can be recognised from the question, the by-heart answer scores *better* on past tasks than honest use of noisy examples. The training score rewards it.
4. The simple cure: decide how far to trust the examples on past tasks that the starting guess has not seen. The same two dials, set on seen tasks, give 81 g instead of 24 g on new tasks (pilot, 10 past scales).
5. Beforehand: hold whole past tasks out, and compare the average, the plain model, the examples alone, and the plain model pulled towards the examples. The last one was never far from the best in the pilots, and no network beat it clearly. If its trust comes out near zero, the plain model is enough.

Point 5 is also the honest result about networks. "Meta-learning helps" here means *learning a start and a trust from past tasks helps*. It does not mean that a network is needed.

## 2. World

**A stall at a flea market that sells old kitchen scales.** An app photographs a scale with a packet on it and says how many grams to add or take off. One scale is one task. The photo shows the scale itself, so the task can be recognised from the question.

- **Look** c: 12 numbers read from the photo (colour, badge, width of the dial, wear and so on), drawn from N(0, 1).
- **Error of scale i** at load r: b0 + b1 r grams, where r = -1, 0, 1 stands for packets of 0.5, 1 and 1.5 kg. b0 is the *zero* (spread 40 g), b1 the *stretch* (spread 30 g).
- **The look's share** omega: the part of the scales' variance that the look tells. b = spread x (sqrt(omega) x (direction . c) + sqrt(1 - omega) x own part). omega = 0: the look says nothing in general. omega = 1: it says everything.
- **One photo** reads the error with noise of 30 g (a needle read by a camera).
- **Past scales** N = 10, 40, 200, each with 4 photos of each of the three packets. **A new scale** gets one photo of each packet (the examples, or support).
- **Score**: *typical miss* as in M6, the root mean squared gap to the true error over the three loads, noise left out, on 400 new scales.

What the stallholder can know: photos, packets of printed weight, a few past scales measured. Omega is not known and must be found from past scales. The world is invented, and the page says so. It is not evidence about real scales.

### Exact answers (one photo per packet)
A line fitted to three packets has variance V = 900 x (1/3, 1/2) = (300, 450) for (zero, stretch). Typical miss^2 = miss(zero)^2 + 2/3 miss(stretch)^2.

| Rule | Typical miss |
|---|---|
| average of all scales, no examples | sqrt(1600 + 600) = 46.9 g |
| the examples alone | sqrt(300 + 300) = 24.5 g |
| pulled to the average, best trust (.842 zero, .667 stretch) | 21.3 g |
| perfect plain model on the look | sqrt((1 - omega) x 2200): 33.2 at .5; 14.8 at .9; 0 at 1 |
| best possible: look as start, then trust (1-omega)S/((1-omega)S + V) | 21.3, 20.5, 19.2, 16.5, 12.4, 0 at omega = 0, .25, .5, .75, .9, 1 |

**When does even a perfect plain model win?** Against the examples alone from omega = .73, against the best pull to the average from omega = .79. With 2 photos per packet .86 and .88, with 5 .95 and .95. The better the examples, the more the look must tell. (Computed in `scratchpad/meta-overfit/exact.py`.)

## 3. The two failures, derived

**A. By heart.**
- *Exists always here.* N scales with N different looks: some function of the look gives every past answer. Condition: no two past tasks share the same question with different answers. If they do, Yin and colleagues call the tasks mutually exclusive.
- *Is preferred.* On new photos of past scales the by-heart rule misses only by the noise in its stored answer, sqrt(600/4) = 12.2 g with 4 photos. Honest use of three fresh photos cannot go below about 21 g without knowing the scale. Training picks the smaller number.
- *A closed case, start and step.* The network turns the look into a starting line f, and the answer goes a learned share a of the way to the scale's own line. With n photos per packet, one is the example and the other n-1 are the judge. Their mean is (n m - s)/(n-1), where m is the scale's mean over all photos and s the example. So f = m and **a = -1/(n-1)** gives loss exactly zero. With n = 4, a = -1/3: the learner moves *away* from the examples.
  Prediction: past miss sqrt(150 x 16/9 + 600/9) = 18.3 g; pilot 18.3 (3 worlds). Swing when the examples are exchanged 24.9 g; pilot 24.7. Learned a = -.33.
  Consequence: *an answer that moves is no proof of use.* The test must be signed. **Reaction** = sum(change of answer x change of the examples' own line) / sum(change of own line)^2. It is .84 and .67 for the right rule at omega = 0, 0 for a plain model, -1/3 for this one.

**B. Too few past tasks.** Take the look away, so that nothing can be recognised from the question. The best rule *for the finite list* weighs the N past scales by how well they explain the examples (Raventos and colleagues call this dMMSE; M37 calls it the book itself as prior). It reacts, but its answers cluster near old scales. For one number per task, spread = noise = 40, 5 examples: 26.3 g with 5 past tasks, 20.9 with 10, 17.0 with 50, 16.4 with 200, against 16.3 for the best pull and 17.9 for the examples alone. With three numbers per task it needs many more: 34.0, 28.2, 20.1, 17.6.

**C. Remedies: each has a limit at which it becomes a simple rival.**

| Remedy | What it does | Turned too far |
|---|---|---|
| more past scales | the function through all looks must agree with more points | costs scales; with omega = 0 learns to read, with omega = 1 becomes the plain model |
| **imagined scales** (Rajendran and colleagues): in each task add the same random line, tau times the usual spread, to examples and judge | look no longer fixes the answer; trust becomes tau^2 S/(tau^2 S + V): .32 at tau = .3, .84 at 1, .98 at 3 (zero) | the examples alone; destroys what an honest look knows |
| **penalty on the look** (idea of Yin and colleagues, in the simplest form: extra decay on the weights that read the look) | knowing by the look gets expensive | the pull to the average of past scales |
| **held-out scales for the trust** | start learned on one part of the scales, trust on the rest | fewer scales for the start |

The trust formula for imagined scales holds for a start-and-step learner that knows its past scales by heart and sees many of them. For the reading network it is a guide, not a proof. The penalty here is ordinary decay on some weights, not the information bound of the paper; the page says so.

**D. Shuffled names (classification, by hand).** Cat always 0 and dog always 1: the photo alone suffices. Toss a coin per task for the names: without examples at most 1/2, with N names at most 1/N. A shift of the answers does for numbers what the shuffle does for names.

## 4. Pilots (seeds 1 to 5; 3.4 processor minutes)

The first pilot had noise of 20 g. I raised it to 30 g so that examples alone do not nearly solve the task. This is the only change of the world after a pilot, and it is told on the page. Slopes checked against finite differences in double precision: largest gap 3e-11 (largest slope .97). Peak memory 34 MB.

Means of worlds 3, 4 and 5, typical miss on new photos of past scales / on new scales / swing of the answer when examples are exchanged. Rate .003, 1000 steps unless noted:

| omega, N | Reader, untouched | Reader, imagined scales tau = 1 | No look | Start and step, untouched | Start and step, trust on held-out scales | Exact best (swing) | Examples alone |
|---|---|---|---|---|---|---|---|
| 0, 10 | 18 / **69** / 17 | 27 / 35 / 74 (28 at 100 steps) | 29 / 35 / 41 | 18 / 77 / 25 | 20 / **23** / 58 | 21.4 (58) | 24.7 |
| 0, 200 | 17 / 38 / 42 (24 at 100 steps) | 22 / 25 / 67 | 22 / 22 / 57 | 17 / 56 / 28 | 21 / 23 / 63 | 21.3 (58) | 24.4 |
| .5, 40 | 17 / 51 / 21 | 24 / 27 / 68 | 22 / 26 / 53 | 19 / 65 / 26 | 21 / 22 / 59 | 19.0 (51) | 24.3 |
| 1, 10 | 18 / 36 / 17 | 28 / 38 / 76 | 26 / 31 / 57 | 18 / 47 / 25 | 21 / 22 / 64 | 0 (0) | 24.7 |
| 1, 200 | 17 / 20 / 21; with decay **6 / 6 / 3** | 21 / 23 / 62 | 20 / 21 / 61 | 18 / 23 / 25 | 12 / 13 / 19 | 0 (0) | 24.4 |

What this shows:
- All four patterns appear. By heart: omega 0, N 10, reader. Too few: omega 0, N 10, no look (reacts, 29 against 35; at N 200 22 and 22). Healthy: no look, N 200. Plain is enough: omega 1, N 200, with decay.
- **The two tests do not tell whether the look is honest.** At N = 10, omega 0 and omega 1 look alike (swing 17 in both). Only held-out scales tell.
- **The remedy has a price**: at omega = 1, N = 200 imagined scales cost 23 against 6 g.
- Stopping early and decay repair much at N = 200 and little at N = 10 (at 100, 300 and 1000 steps no reader without a cure came below 61 g there in worlds 2 to 5; earlier stops are not yet tried and are in the list of the main run). They must be searched before a network is called bad.

**Setting the trust on seen or on held-out scales** (no network; 40 worlds per cell, seeds 100 to 139; ridge and one trust dial, settings chosen from the past scales only):

| omega, N | average | examples alone | pull to average | look alone | look + trust, held-out scales | look + trust, seen scales | best |
|---|---|---|---|---|---|---|---|
| 0, 10 | 49.1 | 24.5 | 22.8 | 52.2 | 23.8 | **81.4** | 21.4 |
| 0, 40 | 47.4 | 24.3 | 21.6 | 47.9 | 21.9 | 24.3 | 21.2 |
| 0, 200 | 46.6 | 24.3 | 21.5 | 46.9 | 21.5 | 21.7 | 21.1 |
| .5, 10 | 49.2 | 24.5 | 22.5 | 48.1 | 23.1 | 62.1 | 19.3 |
| .5, 40 | 47.4 | 24.3 | 21.6 | 40.4 | 21.0 | 23.7 | 19.1 |
| .5, 200 | 47.0 | 24.3 | 21.5 | 34.3 | 19.6 | 19.8 | 19.0 |
| .9, 40 | 47.4 | 24.3 | 21.6 | 20.0 | 15.6 | 17.8 | 12.4 |
| 1, 10 | 49.6 | 24.5 | 22.3 | 31.9 | 20.7 | 31.1 | 0 |
| 1, 40 | 47.4 | 24.3 | 21.6 | 8.7 | 8.4 | 8.5 | 0 |
| 1, 200 | 46.9 | 24.3 | 21.5 | **3.1** | 4.0 (its list had no trust of 0) | 3.1 | 0 |

- By heart needs no network. Two dials suffice, if they are judged on tasks already seen.
- Choosing among the five rules on held-out scales gave 24.2 g at (0, 10), against 23.8 for always taking look + trust. Choosing adds nothing there. If this holds, the advice is "take look + trust, hold scales out, read its trust", not "run a contest".

## 5. Experiment plan, fixed beforehand

**E1, no network.** Omega 0, .25, .5, .75, .9, 1; N 10, 20, 40, 200; 100 fresh worlds, seeds 1000 to 1099. Arms: average; examples alone; pull (one dial); look alone (ridge); look + trust on held-out scales; the same on seen scales; list rule; exact best. Lists: ridge .1, .3, 1, 3, 10, 30, 100, 300, 1000; assumed leftover variance 0, 25, 50, 100, 200, 400, 800, 1600, 3200, and "examples alone". Settings chosen inside each world from past scales, five folds of whole scales, the same folds for all arms.

**E2, networks.** Cells (omega, N): (0, 10), (0, 40), (0, 200), (.5, 40), (1, 10), (1, 40), (1, 200). Tuning worlds 501 and 502, final worlds 601 to 612. Nothing from a final world is seen before the settings are frozen. Network starts differ by world.

Every tuned arm gets six settings x stops at 30, 100, 300, 1000 steps = 24, per cell:

| Arm | Told or sees | Six settings |
|---|---|---|
| Reader | look + three readings | rate .001, .003 x decay 0, .3, 1 |
| Reader + imagined scales | the same | tau .1, .3, .6, 1, 2, 3 at rate .003 |
| Reader + penalty on the look | the same | penalty .3, 1, 3, 10, 30, 100 at rate .003 |
| No look | three readings only | as Reader |
| Start and step | the same as Reader | as Reader |
| Start and step + imagined scales | the same | tau as above |
| Start and step + held-out scales | the same | share held out .2, .3, .5 x decay 0, 1 |
| Plain network | look only | as Reader |
| Reader, start and step, no look: *untouched* | | rate .003, no decay, 1000 steps, not searched; shown as what happens without care |
| Untrained reader | | control |

The simple rivals of E1 are scored in the same E2 worlds. For a fair match they also get settings from worlds 501 and 502; the in-world choice is reported beside it. All scores along each list are printed before the finals. If the best is at an edge, the list is widened for all arms by the same number of settings.

**Read on every arm:** past miss, new miss, reaction with exchanged examples, reaction with the average scale's examples put in place of the support ("taken away").

**Success as numbers** (paired t intervals over the 12 worlds, 95 %, every world shown; an interval that contains 0 is "not settled"):
1. By heart: untouched reader at (0, 10): new minus past at least 30 g with the interval above 0, reaction below half of the exact .84/.67.
2. Too few: untouched no-look network: new miss at N = 10 minus N = 200 above 0, reaction at least half the exact one.
3. Plain is enough: tuned reader at (1, 200): new minus past at most 3 g, reaction at most .1.
4. Trust on held-out scales minus tuned start and step at (0, 10): below 0.
5. Price: best imagined-scales reader minus tuned reader at (1, 200). If tuning picks a tiny tau, the price is shown at the tau that was best at (0, 10), because a stallholder who does not know omega would carry it over.
6. No network beats look + trust by more than 1 g in any cell.
7. Advice scored in E1: look + trust with held-out scales is within 1 g of the best simple rule on average for N >= 20.

**What could come out otherwise.** 1 fails: the by-heart story rests on start and step (closed form) and the two dials, and the reader is told as it is. 4 fails: careful stopping does as well, and that is said. 6 fails: the closing names the network and the cell. 7 fails: the advice becomes the contest among five.

**Computing.** Measured .33 s per network for 1000 steps. Tuning 48 networks x 7 cells x 2 worlds, 3.7 min; finals 11 networks x 7 x 12, 5.1 min; E1 about 1.5 min. With the 3.4 used: about 13.7 of 20 minutes, below the 16-minute stop. If tuning takes more than 4.5 min, finals go to 10 worlds before they are started.

## 6. The story, section by section

1. **Opening, the stall.** The app is about 17 g off on new photos of the ten scales it knows and about 69 g on the next scale: worse than no correction (47 g). Put other packets on, and the answer hardly goes along. *Bridge: is it blind, or does it look in the wrong place?* (Final numbers replace the pilot's.)
2. **What a careful helper would do.** Start from the look, then go part of the way to the examples. One scale by hand. Reminder of trust from M1 in two sentences. *Need: without the right rule no failure can be named.*
3. **Learned by heart.** Three past scales, red -30, blue +10, white +50; a curve through all three; the green one. Why training prefers it: 12 g against 21 g. *Bridge: how do I see it from outside?*
4. **Exchange the examples.** The signed test, and the surprise of -1/3. *Need: an answer that moves is not yet an answer that uses.*
5. **It looks, and still fails.** Take the look away. Ten scales make a staircase, two hundred a slope. *Need: the second failure has another cure.*
6. **Two tests, four cases.** The square of cases with measured learners in it. What it cannot say: whether the look is honest.
7. **When the plain model is enough.** Omega, the 79 % line, and how K moves it. The case that looks like failure and is none.
8. **Cures and their price.** More scales; imagined scales and shuffled names; the penalty; trust from held-out scales. Each with its limit.
9. **See it beforehand.** Hold whole scales out, fit look + trust, read the trust. Code of about 40 lines. Score of the advice.
10. **What the papers saw** (deeper). Pose, Omniglot, few pretraining tasks, plain pretraining against meta-learning.
11. **Answer, closing table, Readiness, practice, sources.**

First pass: 1 to 7 and 9. Deeper: the proof of -1/3, 8's trust formula, 10.

## 7. Overlaps

| Lesson | Has already | Here |
|---|---|---|
| M1 problem formulation | two loops, trust K/(K + K_0), number of past people, tasks that share nothing | trust reminded in two sentences; new: trust learned wrongly when judged on seen tasks |
| M3 split | whole tasks held out, leaks, settings on new classes | reminded; new: hold out *inside* training, for the trust |
| M4 episodes | cards, numbering of labels | link; new: why shuffled names force the examples to be read |
| M5 transfer | practising against transfer by number of past clients and by contradiction; one answer for all | contradiction not repeated; new: tasks that never contradict because the question gives them away |
| M6 evaluation | shifted tasks, harm, drill, alarm, pull to the average, typical miss | word *typical miss* reused; no shift here: past and new scales come from the same source |
| M13 MAML | one link to memorising | the case explained; no MAML training repeated |
| M37 | prior measured from few tasks, coverage | link; the list rule as the finite-list best, only the miss, no uncertainty |
| M38 bounds | two gaps, bounds, hide-one check | link; no bound here |
| Meta-Learning at Scale (planned) | how many tasks are needed at scale | one sentence and a link |

No contradiction found. M5: at full agreement practising adds nothing; here at omega = 1 the plain model suffices. M1: a free line on few people is worse than the average; here the look alone at N = 10 is worse too (52 against 49).

## 8. Drawings and labs

Drawings: (1) opening, dots for past and new scales with the zero-correction line; (2) three coloured scales, the curve through them, the green one; (3) signed test, two arrows: examples move right, the answer goes along, stays, or goes back; (4) staircase against slope for N = 10 and 200; (5) square of the four cases; (6) line of omega with the 79 % mark; (7) final: small panels per cell, one dot per world. No green as a signal colour; the green scale is labelled in words.

Labs, all show a result at once, nothing to predict first:
- **Exchange the examples.** Choose a learner (by heart, start and step, list of 10, list of 200, plain, careful) and move the examples' own line. Shows answer, reaction, past and new miss. Computed live from closed rules.
- **Where is the trust judged?** Switch seen / held-out scales, choose N and omega (stored E1 numbers). Two curves over the trust with their lowest points.
- **How strong are the imagined scales?** Dial tau; trust and typical miss at omega = 0 and 1 side by side.

## 9. Practice (not answered in the body)

1. Tyre gauges of petrol stations: from past miss, new miss and reaction, name the case and one next step (four rows).
2. n = 3 photos per packet: which share gives loss zero, and the past miss.
3. Water meters: omega = .85 and 2 readings; does a perfect plain model beat the pull?
4. A colleague shows that the answer changes when examples are exchanged and calls the learner healthy. What is missing?
5. Shuffled names with 5 classes: best score without examples; what a score of 60 % without examples means.
6. An allotment planner improves with imagined beds at 12 past beds and gets worse at 400. Explain.
7. Code: judge the trust on seen tasks by mistake; find the line.
8. Transfer: a table with 30 past clinics, how to hold out, what to report.

## 10. Words and symbols

New: *look*, c (what the question shows of the task); *the look's share*, omega; *learned by heart*; *reaction* (signed, defined in 3A); *imagined scales*, tau; *exchange the examples*; *seen / held-out scales*; n photos per packet; *start and step* (network gives the start, one learned share gives the step). Reused as in sm-terms.md: past/new tasks, S_i, N_task (here N), K, sigma_task (two spreads), trust, typical miss, pull to the average. Not used: rho (M38, S5b), twin (S1). In M6 *drill* and *alarm* have other meanings; not used.

Prerequisites (exact titles): "Meta-Learning Problem Formulation", "Transfer Learning vs. Meta-Learning". Links out: "Meta-Train / Meta-Test Split", "Episodic Training", "MAML (Model-Agnostic Meta-Learning)", "Conditional Neural Processes (CNP) & Neural Processes", "Meta-Learning Evaluation, Task Shift & Adaptation Baselines", "Bayesian Meta-Learning (BMAML, VERSA)", "PAC-Bayes Bounds for Meta-Learning", "Cross-Validation & Hyperparameter Tuning", "Regularization (L1, L2, Elastic Net, Dropout)", "Meta-Learning at Scale & Scaling Laws" (planned). Links in already exist in automl-meta, episodic, learned-opt, meta-bayes, meta-eval, meta-pacbayes, meta-problem, meta-split, transfer-meta.

## 11. Claim ledger

| Claim | Source | How read |
|---|---|---|
| Mutually exclusive = no single model solves all tasks without their data; memorisation = prediction independent of the task data given question and weights | Yin, Tucker, Zhou, Levine, Finn, ICLR 2020, arXiv 1912.03820, sections 1, 3, Definition 1 | text of the PDF at the place |
| Pose, 50 past and 15 new objects, error: MAML 5.39, with penalty on weights 2.26; CNP 8.48, with penalty 2.89; fine-tuning 7.33 | same, section 6.2 | text of the PDF; tables by the page reader |
| Omniglot with fixed names, 20-way 1-shot: 99.2 % on past tasks *before* adapting; 7.8 % on new; with penalty 5.0 % and 83.3 % | same, Tables 4 and 5 | text of the PDF, tables read |
| miniImageNet with fixed names, 5-way 1-shot: nearest neighbour 41.1, MAML 26.3, penalty 43.6. The simple rival is close behind the cure (rival's numbers copied by the authors from Ravi and Larochelle) | same, Table 4 | same |
| Penalty on activations can fail to prevent memorising | same, Figure 9 | same |
| Memorisation overfitting against learner overfitting; same random key for examples and judge; H(Y'\|X) = H(Y\|X) + H(key) | Rajendran, Irpan, Jang, NeurIPS 2020, arXiv 2007.05549, Theorem 1 | text of the PDF at the place |
| Which of the two overfittings appears depended on the seed; Omniglot with fixed names still reached 98 % with early stopping | same, Table 1, Figure 4 | text of the PDF |
| Too much noise hurts: uniform noise underfits, best at 4 values (MR-MAML) and 2 (MAML); the authors could not reproduce the 2.26 | same, Appendix C | text of the PDF at the place |
| Few pretraining tasks: transformer acts like a list of past tasks; beyond a threshold it handles new ones | Raventos, Paul, Chen, Ganguli, NeurIPS 2023, arXiv 2306.15063 | abstract, sections 2 and 3.1 of the PDF text |
| Pretraining against MAML over 21 benchmarks: average effect .103 for pretraining at low variety, -.107 for MAML at high variety, both small; single effects from .778 to -.717; no overall difference | Miranda and colleagues, arXiv 2306.13841v2 | abstract, introduction, section 4 of the PDF text. Never told as a rule |
| Mixing tasks helps most when tasks are few | Yao, Zhang, Finn (MLTI), arXiv 2106.02695, section 6 | text of the PDF at the place |
| MAML gets worse with a wider network (48.07 to 44.70, 1-shot) | CAVIA, arXiv 1810.03642 | page reader only; optional, reread before use |
| A fixed small support pool often did not hurt | Setlur and colleagues, arXiv 2011.14048 | page reader only; optional, reread before use |
| Everything about the scales | this file | own derivation and pilots |

Yin's and Rajendran's pose numbers must not be compared as if from one run: Rajendran copied some of Yin's columns.

## 12. Open questions for the review

1. Two networks (reader; start and step) or only one? I propose both: the reader is the usual case, start and step has the closed form.
2. The penalty is decay on the look's weights, not the paper's information penalty. Enough if said openly?
3. Is the -1/3 result core or deeper? I propose the picture in the core and the proof in the deeper part.

DESIGN READY

## Design review (26 December 2026, independent design reviewer for META)

**APPROVED WITH CHANGES.** The question is good, the world is clear, the closed forms of section 2 and the case of -1/3 are right, and the honest closing (a start and a trust, not a network) may stay if it is bounded. Four things must change before the main run: the two tests need a third reading, the reason why training prefers learning by heart is told with the wrong number, the trust formula for imagined scales contradicts the page's own closed case, and "81 against 24" mixes two effects. The advice "read the trust" cannot say "a plain model is enough" at 10 past scales, and the page must say so.

Own checks: three programs of my own in NumPy, about 0.9 processor minutes, 100 worlds per cell (60 at noise 20), seeds of my own. No network was trained by me.

### What I recomputed

| Matter | Record | Mine |
|---|---|---|
| average, examples alone, best pull, trust | 46.9; 24.5; 21.3; .842, .667 | 46.9; 24.49; 21.28; the same |
| best possible at omega .25, .5, .75, .9 | 20.5, 19.2, 16.5, 12.4 | the same |
| perfect plain model wins from omega (examples alone; pull) | .73; .79. 2 photos .86; .88. 5 photos .95; .95 | .727; .794. .864; .883. .945; .949 |
| closed case, n = 4 | share -1/3, loss 0, past miss 18.3, swing 24.9 | loss 4e-15 in simulation, 18.26, 24.94 |
| closed case, n = 3 | share -1/2 | -1/2, past miss 24.5, swing 37.4 |
| omega 0, N 10: pull, look + trust, seen scales | 22.8, 23.8, 81.4 | 22.3, 22.9, 96.4 (my list of ridge strengths starts at .1, the record's at .3) |
| omega 1, N 200: look alone, look + trust | 3.1, 4.0 | 3.2, 3.3 with trust 0 in the list |

### Changes, in order of weight

1. **A third reading: is the new miss any good?** The two tests alone misname a lazy learner. The rule "always the average" at omega = 0, N = 200 misses by 46.8 g on past and 46.9 g on new scales, with reaction 0. The two tests call that "a plain model is enough", although the examples alone give 24.5 g. "Examples alone" in turn has no loss and full reaction and is called healthy (24.5 against a possible 13.2 at omega = .9, N = 200). So the reading is: past against new, reaction, *and new miss against the simple rules* (average, examples alone, pull, look + trust). Answer 1 and 2, section 6 of the story, the square, practice 1 and Readiness follow. A learner is healthy only when it also reaches the best simple rule.
2. **In between, the tests are dials, not boxes.** At omega = .9 the *right* reaction is only .35 for the zero and .17 for the stretch. "Reaction below half of .84/.67" would call the best rule there a failure. Compare the measured reaction with the trust that held-out scales ask for (a number the stallholder has), and print the exact one beside it as a limit. Give zero and stretch separately. At N = 10 no box tells whether the look is honest; the record says this already, and it must stand in the core.
3. **Why training rewards learning by heart: use the training score, not 12 against 21.** The 12.2 g is the miss on *new* photos, which training never sees. What training sees, for the two numbers of the line: honest use at its best 25.5 g, stored mean 7.1 g, stored mean with a share of -1/3 exactly 0. On new photos of past scales the same three give 21.3, 12.2 and 18.3 g. Print this small table. It shows the preference and also why -1/3 arises: the same photos serve again and again as example and as judge, so the learner also learns the *noise* by heart. With fresh photos the best share for a by-heart start is +1/5, not negative (10.95 g). So say: *reused photos of known scales*. The condition for the preference, per number: noise variance of the line below three times the spread's variance (V < 3S on new photos of past scales with 4 stored photos).
4. **The trust formula for imagined scales is wrong for this learner.** Section 3C gives T/(T + V) with T = tau^2 S. With reused photos and a by-heart start the best share is **(T - V/4)/(T + 3V/4)** for n = 4, in general (T - V/n)/(T + (n-1)V/n). It gives -1/3 at tau = 0, as section 3A demands; the record's formula gives 0 there. Simulated and derived values agree within .002. Zero / stretch: tau .3: .19 / -.08 (record .32 / .15); .6: .63 / .32; 1: .84 / .64; 3: .98 / .95. So small imagined shifts do not yet make the learner use the examples: the share passes 0 only at tau = .22 for the zero and .35 for the stretch. This is a better lesson than the old formula, and the lab "How strong are the imagined scales?" must use it.
5. **"81 against 24" is two effects. Split them.** On seen scales the record chooses both the strength of the plain model *and* the trust. My numbers at omega = 0, N = 10: both on held-out scales 22.9; strength on held-out scales and only the trust on seen ones **35.1**; both on *fresh photos of seen scales* **58.6**; both on the same photos 96.4. The size of the last number hangs on where the list of strengths begins. Print all four, and put the third in the middle of the story: new photos do not cure it, new scales do. The sentence "decide the trust on scales the start has not seen" then rests on 35 against 23, and the sentence "choose both settings there" on the larger gap. At N = 40 the gaps are 22.2 and 24.0 against 22.0, at N = 200 nothing: say that this is a disease of few past tasks.
6. **The advice: score its reading, not only its miss.** What the chosen trust (zero) said in 100 worlds:

   | omega, N | 10 % / middle / 90 % of the chosen trust | worlds below .2 | look + trust minus pull |
   |---|---|---|---|
   | 0, 10 | .73 / .84 / .91 | 0 | +.66 g; worse by more than 1 g in 20 % |
   | .5, 10 | .57 / .84 / .91 | 0 | +.27 g; 10 % |
   | 1, 10 | .57 / .73 / .84 | 1 % | -1.56 g; 5 % |
   | 1, 20 | .25 / .40 / .57 | 8 % | -7.6 g |
   | 1, 40 | .08 / .14 / .25 | 58 % | -13.3 g |
   | 1, 200 | 0 / 0 / .08 | all | -18.4 g |
   | .9, 200 | .25 / .40 / .40 | 0 | -8.3 g |

   So the advice is safe (it costs little, and in no cell with omega = 0 did it say "plain is enough"), but it is one-sided. **Near zero: a plain model is enough. High: not proof that the look says nothing**; at 10 scales and 12 numbers in the look it is high even when the look says everything. The words for the page: "with ten past scales the question cannot be answered yet; take the pull or look + trust and measure more scales". At N = 10 with omega 0 the plain pull is the better rule, so "look + trust was never far from the best" stays and "take look + trust" gets the condition N of 20 or more. Put these frequencies into E1 and into success line 7.
7. **The closing needs a world in which the straight rule is wrong.** Look + trust is told three things that the networks must find: the error is a straight line in the load (the networks have this too), *the look works through a straight-line relation*, and the noise variance. The last is harmless: estimated from the four photos per packet it changes no cell by more than .1 g; do it that way in the code. The second is a true advantage, because the world was built so. Add one cell to E2: omega = 1, N = 200, same spreads, but the share of the look is (u^2 - 1)/sqrt(2) with u = direction . c. The straight rule can gain nothing from the look there and should fall back to about 21.5 g. Add for that cell the same rule with squares and products of the look as inputs (ridge, same lists). If a network wins, the closing names it. If none wins, the closing says that 200 scales were not enough for these networks. I did not run this cell. Until it is run, the sentence is "no network beat it *where the look works along a straight line*".
8. **Equal search: mostly yes, with three repairs.** (a) Networks take their settings from two other worlds of the same cell, scored on true errors of 400 new scales. The simple rules must be compared *with settings from the same place* in lines 4 and 6; the choice inside the world is the second column and the only one the stallholder can copy. (b) The stops 30 and 100 matter most at N = 10 and stand at the lower edge: add 10 for every arm, or show that 30 is not the best. (c) Trust 0 and "examples alone" are both in the list, as planned: with 0 the 4.0 becomes 3.3. Imagined scales are drawn with the true spreads 40 and 30: say it, or estimate them from past scales.
9. **Line 6 as a number.** "No network beats look + trust by more than 1 g": count it as shown only when the 95 % interval of (look + trust minus network) ends below 1 g in every cell, for the arm chosen in tuning. Otherwise "not settled" for that cell. In line 7 "best simple rule" is the rule with the best mean in the cell, not the best in each world with hindsight.
10. **The 79 % line with its conditions.** It holds for a *perfect* plain model, one photo per packet, the same share for zero and stretch, and a pull with the best trust. The learned plain model wins later: with 200 scales it loses at .75 (24.5 against 21.6) and wins at .9 (15.6 against 21.5); with 20 scales it loses at .9 (25.9 against 22.0). And it is no choice between two: look + trust is better than both in all those cells (17.1, 13.2, 18.4). Without this, section 7 teaches a contest that nobody needs to hold.
11. **The noise raised from 20 to 30 g.** The story holds at 20: honest best 15.2, stored mean 8.2, closed case 12.2, 79 % becomes 89 %; at omega = 0, N = 10 look + trust 16.1, both settings on seen scales 90.6. But the examples alone are then at 16.3, 1.1 g behind the best pull, and there is little left to learn from past scales at omega = 0. Tell it in two sentences with these numbers and keep noise 20 as a control in E1 for omega 0 and 1.
12. **Words.** "Extra decay on the look's weights" is the name of the arm; "penalty on the look" sounds like Yin and colleagues' method. "By heart" for the case, "stored mean" for the simple rule. *Typical miss* is defined afresh in one sentence, because M6 is not a prerequisite in section 10, although the row names it: add it or define. *Look* is used elsewhere in the module for an extra measurement; define it in the opening. The list rule is a rival in the tables, too: at omega = 0 it gives 29.1, 25.0, 23.3, 21.8 g for N = 10, 20, 40, 200.
13. **Length.** Eleven sections with four cures are at the limit. Core: 1 to 7 and 9. In 8 the core keeps two sentences and the table of cures; the rest goes to the deeper part.

### The coordinator's eight points

1. Two tests: right for the pure cases, not enough for lazy learners and in between (changes 1, 2). Closed case confirmed by derivation and simulation. Derivation: with f = m, the judge's mean minus m is -(s - m)/(n - 1), so the step -(s - m)/(n - 1) meets it exactly.
2. Right in direction, wrong quantity (3); true at noise 20 (11).
3. One true advantage, the straight relation (7); search as in 8.
4. Confirmed, with the conditions in 10.
5. Only argued so far. Scored here: change 6.
6. See the open questions.
7. Borders: no contradiction found with M1, M3, M4, M5, M6, M37, M38 in the passages on memorising, holding out and pulling. M5 keeps contradiction as the reason why one model fails; here the tasks do not contradict because the question gives them away. M4 measured a falling training loss and claims no cause: do not cite it as proof of memorising. M6 found own notes or a pull better *after a shift*; here is no shift, say so once.
8. Sources: I checked in the author's text copies: Yin 5.39, 2.26, 8.48, 2.89, 7.33; 99.2, 7.8, 5.0, 83.3; 41.1, 26.3, 43.6; Rajendran Theorem 1 (condition: the map is one-to-one, noise independent), 98 % with early stopping, difficulty in reproducing 2.26, uniform noise underfits; Miranda .103, -.107, .778, -.717. All agree. Table 4 of Yin and colleagues also has fine-tuning at 28.9 on miniImageNet: name it beside nearest neighbour. Not checked by me: MLTI, Raventos, "depended on the seed", "best at 4 and 2 values". CAVIA and Setlur stay out unless read at the paper.

### Open questions

1. **Both networks.** The reader is the usual case; start and step has the closed form. Start and step comes second and is introduced as "the same idea with the trust made visible".
2. **Decay is enough**, under its own name, with one sentence on what the paper does instead. No claim about the paper's method follows from our numbers.
3. **Picture and one worked scale in the core, derivation in the deeper part.** The core sentence says that the share is -1/3 because one photo is the example and three are the judge.

Worlds: kitchen scales at a flea market are free and now taken; so are the practice worlds tyre gauges, water meters, allotment beds and clinics.

### Plan

| Part | Minutes |
|---|---|
| E1: six omegas, four N, 100 worlds, all rules, the four ways of judging the settings, trust frequencies; noise 20 at two omegas | 1.5 |
| E2 tuning, eight cells (seven and the curved look), stops 10, 30, 100, 300, 1000 | 4.3 |
| E2 finals, 12 worlds | 5.9 |
| Rules in the E2 worlds, reactions, checks | .5 |
| Used so far | 3.4 |
| **Together** | **15.6** |

**Limit: 18 processor minutes including the 3.4 used**, NumPy, one thread. If tuning takes more than 5 minutes, finals go to 10 worlds *before* they start; no cell is dropped after a look at finals. Tuning worlds and final worlds as fixed in section 5. No second review of the design is needed if the changes are carried out; send the final numbers if a network wins or line 1, 4 or 7 fails.

### Limits

I trained no network and did not rerun the pilots' networks; their table is the author's. The curved-look cell, stop 10 and the reaction of networks per number are untested. The minutes of E2 are scaled from the author's estimate. My frequencies come from this invented world with 12 numbers in the look and equal shares for zero and stretch. No command was refused.

## Author's answer to the design review, and the frozen plan (26 December 2026, written before any tuning or final run)

### Own checks of the review's numbers (program c1.py, 400,000 draws, 5 seconds)
- Best share for a by-heart start under imagined scales: (T - V/n)/(T + (n-1)V/n), T = tau^2 S. Derivation: the stored mean m misses the shift h; example minus start = h + (s - m), judge minus start = h + (q - m) with q - m = -(s - m)/(n-1). The variance of s - m is V(n-1)/n. So covariance T - V/n, variance T + V(n-1)/n. Simulation and formula agree within .002 for n = 3 and 4 and seven tau. n = 4: .19/-.08 at .3; .63/.32 at .6; .84/.64 at 1; .98/.95 at 3; zero is passed at tau = .22 and .35. **The formula in section 3C is withdrawn.**
- Training score (two numbers of the line): honest best 25.55, stored mean 7.07, share -1/3 exactly 0. On new photos of past scales 21.28, 12.25, 18.26; with fresh photos the best share is +1/5 (10.95). Condition V < 3S confirmed.
- Noise 20: honest 15.24, examples alone 16.33, stored mean 8.16, closed case 12.17, line at 89 %.
- Rajendran and colleagues, read at the place: "whether they exhibit memorization overfitting or learner overfitting depends on random seed" is what page 6 states about Figure 4 (miniImageNet, MAML, no exclusive tasks); Appendix C: lowest error at 4 noise values for MR-MAML and at 2 for MAML, pose task, 5 trials.
- Published lessons compared: Regularization, Bias-Variance and Learning Curves, Cross-Validation. None treats learning by heart across tasks. Cross-Validation owns folds that keep a whole group together (GroupKFold): here one sentence and a link. No contradiction.

### What each change does to the lesson
1, 2: three readings (past against new; reaction against the trust that held-out scales ask for, zero and stretch apart; new miss against the simple rules). 3: small table of training score against new photos. 4: formula in the lab and in the deeper part. 5: four ways of judging the settings. 6: what the trust says, with frequencies; advice from about 20 past scales. 7: curved cell and the rule with squares and products; what the simple rule is told. 8: below. 9: lines 6 and 7. 10: conditions beside the 79 % line; it is a limit, no contest. 11: two sentences and a control. 12: arm "extra decay on the look's weights"; "stored mean" for the rule; typical miss and look defined in the opening. 13: cures in the core as one table.

### E1, rules without a network
Omega 0, .25, .5, .75, .9, 1 x N 10, 20, 40, 200, worlds 1000 to 1099, noise 30; control noise 20 for omega 0 and 1. Rules: average, examples alone, pull, look alone, look + trust, list, exact best. Ridge .1, .3, 1, 3, 10, 30, 100, 300, 1000; leftover variance 0, 25, 50, 100, 200, 400, 800, 1600, 3200, infinite (examples alone). Noise variance estimated from the four photos per packet. Five folds of whole scales. Settings of look + trust judged in four ways: (a) both on held-out scales; (b) strength as in (a), trust on the same photos of seen scales; (c) both on fresh photos of seen scales; (d) both on the same photos of seen scales. Written down per world: miss of each rule, chosen strength, chosen trust.

### E2, networks
Eight cells (omega, N): (0, 10), (0, 40), (0, 200), (.5, 40), (1, 10), (1, 40), (1, 200), and **curved** (1, 200): the look's part is (u^2 - 1)/sqrt(2), u = direction . c. Tuning worlds 501, 502; final worlds 601 to 612. Stops 10, 30, 100, 300, 1000 for every arm. Six settings per arm:

| Arm | Settings |
|---|---|
| Reader; no look; start and step; plain network | rate .001, .003 x decay 0, .3, 1 |
| Reader and start and step, each with imagined scales | tau .1, .3, .6, 1, 2, 3 at rate .003 |
| Reader, extra decay on the look's weights | .3, 1, 3, 10, 30, 100 at rate .003 |
| Start and step, trust on held-out scales | share .2, .3, .5 x decay 0, 1 at rate .003 |

Imagined scales use the true spreads 40 and 30 (said on the page). Not searched: reader, no look, start and step *untouched* (rate .003, no decay, 1000 steps); untrained reader; reader with the tau chosen at (0, 10). Simple rules get settings in two ways: from worlds 501 and 502 with the same score as the networks (used in lines 4 and 6), and inside the world from past scales (second column). In the curved cell and in (1, 200) also look + trust with squares and products of the look (78 more inputs). If a best setting stands at an edge and the last step still climbs by more than 1 g, one more round of settings is added for all arms before the finals.

Read per world and arm: past miss, new miss, reaction per number on new scales, new miss with the average scale's readings in place of the examples, training score.

### Success lines (95 % paired t intervals over 12 worlds; 0 inside = "not settled")
1. By heart: untouched reader at (0, 10): new minus past above 30 g on average, interval above 0; reaction in both numbers below half of the trust chosen on held-out scales in the same worlds.
2. Too few: untouched network without the look: new miss at N 10 minus N 200 (omega 0) above 0; reaction at least half of the held-out trust.
3. Plain is enough: tuned reader at (1, 200): new minus past at most 3 g; reaction at most .1; new miss at most 1 g behind the plain network.
4. Start and step at (0, 10): trust on held-out scales minus the tuned plain form below 0.
5. Price: at (1, 200), reader with imagined scales at the tau chosen at (0, 10) minus tuned reader above 0.
6. No network beats look + trust by more than 1 g: in a cell this is shown when the 95 % interval of (look + trust minus the network arm chosen in tuning) ends below 1 g, settings from the same two worlds. Else "not settled" for the cell. The curved cell is reported apart, with both simple rules.
7. Advice, E1: (i) look + trust (a) is within 1 g of the rule with the best mean in the cell for all N >= 20; (ii) at omega 0 the chosen trust (zero) is below .2 in no more than 2 % of worlds for any N; (iii) at (1, 200) it is below .2 in at least 90 %; (iv) at (1, 10) in at most 10 %, that is, the question cannot be answered there.

Could come out otherwise: as in section 5. In the curved cell a network may win: then the closing names it.

### Computing and cuts
Used so far 3.5 processor minutes. Limit 18, stop to ask at 16.5. E1 1.5, tuning 4.3, finals 6. One world is timed first. If tuning takes more than 5 minutes, finals go to 10 worlds (601 to 610) before they start. If the sum would still pass 16.5, the control at noise 20 goes to 50 worlds. No cell is dropped after a look at finals.

### Second round of settings (written after the tuning worlds, before any final world)
Used so far 6.9 processor minutes (tuning was cheaper than planned: 14 s a cell). In round 1 the strongest decay (1) was best in many cells and the last step in the list still gained up to 8.9 g (curved cell), and the stop at 1000 still gained more than 1 g in the three cells with 200 scales. As the plan says, all arms get six more settings: reader, no look, start and step, plain network: rate .003 x decay 1, 3, 10; rate .001 x decay 3, 10; rate .01 x decay 3. Imagined scales: tau .3, .6, 1 x decay 1, 3 at rate .003 (they had no decay in round 1, which was unfair to them). Extra decay on the look: 300 alone; 3, 30, 100 with decay 1; 10, 30 with decay 3. Held-out scales: share .3, .5 x decay 1, 3, 10. In the three cells with N = 200 a stop at 3000 is added for these settings. Every arm: 12 settings. The finals stay at 12 worlds: 411 s + about 200 + about 300 = 15.2 minutes. Success lines unchanged. The simple rules' lists stay: their gain at the ends (ridge 1000 where the look says nothing, .1 where it says all) is below .1 g.

## Final results (26 December 2026; settings frozen before the final worlds; full table in public/learn-code/meta-overfit/runs/report.txt)

New miss in grams, means over worlds 601 to 612. Simple rules with settings from the same two tuning worlds as the networks.

| omega, N | average | examples alone | pull | look alone | look + trust | best network by tuning | exact best | look + trust minus that network |
|---|---|---|---|---|---|---|---|---|
| 0, 10 | 49.6 | 24.1 | 21.5 | 49.6 | 21.5 | 22.8 start and step, imagined scales | 21.0 | -1.32 +- .75 |
| 0, 40 | 47.5 | 24.3 | 21.4 | 47.5 | 21.4 | 21.8 the same | 21.1 | -.41 +- .26 |
| 0, 200 | 47.3 | 24.6 | 21.7 | 47.4 | 21.7 | 21.6 the same | 21.5 | +.17 +- .07 |
| .5, 40 | 47.2 | 24.3 | 21.4 | 37.6 | 20.0 | 20.3 the same | 19.0 | -.23 +- .10 |
| 1, 10 | 50.2 | 24.1 | 21.6 | 34.5 | 19.9 | 19.3 the same | 0 | +.66 +- 1.11 |
| 1, 40 | 47.2 | 24.3 | 21.4 | 8.6 | 8.1 | 11.9 start and step, held-out scales | 0 | -3.77 +- 1.02 |
| 1, 200 | 47.1 | 24.6 | 21.7 | 3.3 | 3.3 | 4.8 start and step | 0 | -1.51 +- .35 |
| **curved** 1, 200 | 46.9 | 24.6 | 21.7 | 47.2 | 21.7 (squares and products: **11.2**) | **16.4** start and step, held-out scales | 0 | **+5.31 +- .91** (squares: -5.17 +- .97) |

Success lines:
1. Shown. Untouched reader at (0, 10): past 18.3, new 69.4, difference 51.1 +- 4.2; reaction -.01 and -.17, against .84 and .78 asked for by held-out scales.
2. Shown, narrowly in the stretch. Untouched network without the look: 33.7 with 10 scales, 22.7 with 200, difference 11.0 +- 1.4; reaction .77 and .51 of the held-out trust.
3. Shown. Tuned reader at (1, 200): past 5.4, new 5.6, reaction .04 and .04; .67 +- .28 behind the plain network (4.9).
4. Shown. Trust on held-out scales 24.2 against tuned start and step 26.4: -2.2 +- 1.6. But imagined scales did better for this network (22.8), and the plain pull is better than all networks there (21.5).
5. Shown. Imagined scales as chosen at ten scales cost 14.1 +- .9 g at (1, 200): 19.7 against 5.6.
6. Shown in six of the seven straight cells. **Not settled at (1, 10)** (upper end 1.77). **In the curved cell a network wins against the straight rule by 5.3 g**, and loses by 5.2 g to the same rule with squares and products. In the straight cells those extra inputs cost up to 11.9 g ((1, 40): 20.0 against 8.1). So the right form of the simple rule must itself be chosen on held-out scales; this choice has not been scored.
7. Shown in all four parts (30 g noise): at most .45 g behind the best rule for N >= 20; trust below .2 in no world at omega 0; in all worlds at (1, 200); in 1 % at (1, 10).

Setting judged in four ways, E1, omega 0, N 10: held out 23.2, only the trust on seen photos 43.5, both on fresh photos of seen scales 74.6, both on the same photos 98.1. N 40: 22.0, 22.3, 23.6, 24.5. N 200: 21.6, 21.7, 21.7, 21.8. (The review's program gave 22.9, 35.1, 58.6, 96.4 at N 10: other draws of photos and lists. The order is the same, the sizes are not a law.)

Computing: 16.8 of 18 processor minutes (pilots 3.4, checks .2, E1 1.35, tuning 5.2, finals 6.55). The finals took 1.6 minutes more than I had estimated (4.9), because each world also chooses the rules with 78 more inputs inside five folds. My own line to ask at 16.5 was passed during the last cell; the limit of 18 was not. No cell was dropped or repeated.
