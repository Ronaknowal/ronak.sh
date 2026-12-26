# Episodic Training: stage 1 design

Row M4, id `episodic-training`, title kept, level intermediate; also shown in the glossary module (same id, one text, true in both places). Short name `episodic`, port 7609, build folder dist-episodic, CSS prefix `epi-`, programs in `public/learn-code/episodic/`. No topic note exists; scope comes from sm-brief.md, sm-terms.md (META rounds 1 to 4) and the research here. Nothing is built. This is the author's record, not an independent review.
Pilot code: `<scratchpad>/episodic/prog/` (second part: `prog/v2/`). Papers as text: `<scratchpad>/episodic/src/` and `<scratchpad>/few-shot/src/`.

## 1. The question and its answer

**Opening (plain visible paragraph).** You are new at a spice stall. Tomorrow five jars arrive that you have never smelled. You will get one sniff of each, and then customers will hand you pinches and ask which jar they came from. Tonight you may practise in the store room, with 360 known spices and 20 samples of each. One friend says: practise what you will be asked. Put five jars on the table, sniff each once, guess the pinches, and start again with five others. Another friend says: learn all 360 by name; whoever can do that has a good nose. Both are right about something. Who is right about tomorrow?

**The one question.** Should a network that will meet new classes be trained on small exams like the real one (*episodes*), or simply as a classifier over all past classes?

**Answer, near the end, in plain words.** Neither name decides it. An episode is a rule for dealing a batch: it fixes which classes compete, what stands for each class, and which pictures are judged. Making practice look like the exam gives an honest rehearsal; it does not make the best lesson. With the same number of pictures, more classes in competition helped more than an exact copy of the exam. Whether a plain classifier wins depends on how well it is trained and on how many different pictures it has. So train both, give both the same number of tries, and compare them on new classes.

**Outcomes.** The reader can
1. write one training step of each kind and name what they share;
2. say what "matching training and testing" promises, and what it does not;
3. trace the loss of one query and show that a class left off the card has no pull;
4. count rivals, judged pictures and used pairs for any way of dealing a batch;
5. choose ways and shots for training separately from the ways and shots of the exam;
6. read a claim "episodes beat a classifier", or the reverse, and ask the four questions of section 10;
7. set up a comparison with equal pictures and equal tuning.

**Prerequisites (exact titles):** Few-Shot Learning & N-Way K-Shot Setup; Meta-Learning Problem Formulation; Entropy, Cross-Entropy & KL Divergence. Recalled and linked: Hypothesis Testing & Confidence Intervals; Transfer Learning & Fine-Tuning: Reuse, Adapt, and Verify.
**Short route:** sections 1 to 7 and 9, 11. Deeper, marked and visible: 8, 10. Nothing on the route uses 8.

## 2. The world

**Hand world (new): the spice stall.** A sample has two made-up measurements, sharpness and sweetness. Used for the opening, the trace and lab 1. The page says that it is made up.

**Measured world: the shared glyph family** (M2 owns it; `glyphs.py` 2c467d2e..., copied byte for byte). 30 scripts x 20 signs; 18 scripts = 360 past signs, 4 validation, 8 test. Training uses writers 0 to 19: 7,200 pictures. The bridge is one sentence: "a nose cannot be shipped with a page, so the experiment uses drawn signs: a sign is a spice, a drawing is a sample".

**Encoder:** three blocks (3 x 3 convolution with 32 channels, batch norm, ReLU, 2 x 2 max pooling), 128 numbers. Own Adam, warm-up over a tenth of the steps, then a cosine to 0.
**Batch:** 120 pictures per step for every arm, 1,000 steps: 120,000 pictures drawn.
**Scoring rule for every arm:** nearest class mean on unit-length vectors. Prototypical and matching networks have their own lessons; this is the plainest rule that serves both sides.
**Why the shared family and not a new world:** M2 has already measured its floors, exam and variance, so the reader brings all of that along.

**A correction found while piloting.** The family's four "look-alikes" share strokes, but the picture is centred and rescaled after one stroke changes, so they are often not close as pictures. The nearest sign of a sign is a member of its own four in 7% of cases (mean pictures) and 28% (stroke directions); chance is 0.8%. This lesson therefore never says that the four are the hard rivals. *Near sign* means near by a stated measure (stroke-direction class means, no training involved). M2 and the coordinator should know this.

## 3. Overlaps

| Idea | Taught there | Reminded here | New here |
| --- | --- | --- | --- |
| Episode, N, K, Q, the exam, floors, accuracy against ways and shots | M2 | one figure caption and links | the same card used as a *training* item |
| Why the outer loop is scored on query examples | M1, exact | one sentence, link | none. We start from "there is a query set" |
| Softmax, cross-entropy | Entropy, Cross-Entropy & KL Divergence | the formula with its parts named | the sum in it runs over the card only |
| Class means as prototypes, squared distance, the linear-classifier view, the published method | M10 | "nearest class mean" in one sentence | only: a column learned over years against a mean made now |
| Attention over support | M9 | link | none |
| Pairs, mining of near strangers | M8, Loss Functions | link | how many pairs a deal uses |
| Contrastive batches, temperature | S3 | one sentence in the deeper part: "all pairs" is close to a supervised contrastive loss | none |
| Splitting classes; choosing on validation classes | M3 | one sentence | none |
| Pretraining, freezing, fine-tuning against meta-learning | M5 | link after section 9 | **border:** M4 compares two ways to *train the encoder*, with one fixed scoring rule. M5 varies what happens *after* (heads, fine-tuning, a large source) |
| Learning the past classes by heart | M37 | link | only the measured training loss |
| Full reporting, shifted tasks | M6 | link | none |

**Shared or separate?** A separate lesson: M2 asks how to score, M1 what is learned across tasks. Neither trains the same network in two ways.

## 4. Derivations and conditions

**4.1 One form for both.** For a picture x with encoder f and one stand-in w_c per class, loss = -log softmax over the competing classes of s(f(x), w_c).
- Classifier: w_c is a stored column, learned slowly; all C past classes compete; the columns are thrown away afterwards.
- Episode: w_c = mean of f over the K support pictures on this card; the N classes on the card compete.
Three switches separate them: *who competes*, *what stands for a class*, *which pictures are judged*. Every experiment below moves as few of them as possible.
-|f - w|^2 = 2 w.f - |w|^2 - |f|^2, and the last term is the same for all classes, so both are linear classifiers in f (link M10; one line here).

**4.2 A class that is not on the card has no pull.** With scores -|f - c_n|^2: dL/df = 2 (sum over n on the card of p_n c_n - c_y). A class off the card appears nowhere, so its contribution is exactly zero. A class on the card but far away has p_n near 0: almost zero. At a given moment nearly all the pull comes from *near* rivals. That is a statement about the pull, not about what teaches best (6.6). Conditions: this is the slope with respect to the query's vector. The support vectors get slopes too (from their class means), also only on the card. Batch norm mixes statistics over the batch, so the statement is about the loss, not about every path through the network.
Trace (`spice.py`): cumin (1, 2), mustard (4, 2), vanilla (1, 5); a pinch of cumin measures (2, 2). Squared distances 1, 4, 10; p = .9525, .0474, .0001; loss .0487; pull on the pinch .2845.
- Add a fourth jar far away at (9, 9): loss .0487, pull .2845. Nothing changes to four digits.
- Add caraway at (2.5, 3) instead: distance 1.25; p of cumin .5468; loss .6036; pull 1.6741, 5.9 times as strong.
- Swap mustard for caraway, still three jars: loss .5760, pull 1.5787.
So the number of rivals matters only through the chance that a near one is there.

**4.3 How often is a near rival on the card?** Fix any m "near" classes per class, chosen beforehand. For a card of N drawn evenly from C classes, P(at least one) = 1 - C(C-1-m, N-1) / C(C-1, N-1), and the mean number is m (N-1)/(C-1). For C = 360, m = 3:

| ways | 5 | 15 | 30 | 60 | 120 | all 360 |
| --- | --- | --- | --- | --- | --- | --- |
| P(at least one) | .033 | .113 | .224 | .417 | .703 | 1 |

m = 3 is an illustration, not a fact about signs; the lab lets the reader change it.

**4.4 What 120 pictures buy.** g cards x N ways x (K + Q) = 120.

| deal | judged pictures | rivals each | comparisons with a class mean |
| --- | --- | --- | --- |
| 3 cards, 5-way, 1 + 7 | 105 | 4 | 525 |
| 1 card, 15-way, 1 + 7 (the same 120 pictures) | 105 | 14 | 1,575 |
| 1 card, 30-way, 1 + 3 | 90 | 29 | 2,700 |
| 1 card, 60-way, 1 + 1 | 60 | 59 | 3,600 |
| 3 cards, 5-way, 5 + 3 | 45 | 4 | 225 |
| 1 card, 24-way, 4 + 1 | 24 | 23 | 576 |
| classifier over 360 | 120 | 359 | 43,200 with stored columns |

All pairs among 30 signs x 4 pictures: 180 same, 6,960 different; an episode 30-way 1 + 3 uses 90 and 2,610 of them. The classifier's count is not of the same kind (stored columns, not pictures of this batch), and the page says so.

**4.5 What matching promises.** If training cards are dealt by the same rule as exam cards, the average training loss *is* the average exam loss over cards from past classes, for this scoring rule. Then a lower value means what we want it to mean, on past classes. It promises nothing about (a) new classes, (b) how fast training gets there, (c) whether another deal gives a slope that teaches more. Consequence worth a sentence: training losses from different deals cannot be compared. In the pilots the narrow cards had the lowest loss of the episodes (.24 against 1.04 for 60-way) and the weaker encoder; their question was easier.

**4.6 Shots.** A class mean of K pictures carries the noise of one picture divided by K (M2, section on shots). Five-shot cards therefore ask an easier question with cleaner stand-ins, and inside a fixed 120 pictures every support picture is a picture that is not judged. Two effects, separated by the control arm in 7.3.

## 5. The story, section by section

C = first pass, D = deeper (marked, always visible).

| # | Working title | Why it is needed | What it adds | Question that leads on |
| --- | --- | --- | --- | --- |
| 1 C | Two ways to practise | the opening; both friends sound right | past classes and new classes; both ways leave a "nose" (encoder), and tomorrow's rule is the same for both: nearest class mean | What exactly differs in one evening's practice? |
| 2 C | One batch, two lessons | words like "episodic" hide that the pictures can be the same | the same 120 pictures as a naming lesson and as cards; stored column against a mean made now; one formula with three switches | The card looks just like tomorrow. Is that not reason enough? |
| 3 C | Practise what you will be asked | the best argument for episodes deserves to be stated well | matching (Vinyals et al.); what it promises, what it does not (4.5); a loss of .24 and one of 1.04 are answers to different questions | So what does one card teach? |
| 4 C | Who pulls? | the promise says nothing about teaching | the spice trace; far jar 0, caraway 5.9 times; off the card exactly zero; lab 1 | How often is caraway on the table? |
| 5 C | What a batch of 120 buys | an even draw seldom puts two near spices together | 4.3, 4.4; lab 2: deal the batch, watch rivals, judged pictures and near rivals change | More rivals, fewer judged pictures: which matters? |
| 6 C | The same pictures, one card or three | the counts cannot say what helps | the clean test: 3 x 5-way against 1 x 15-way with *identical* pictures; then wider; the same order at the 5-way and the 20-way exam | Ways need no match here. Do shots? |
| 7 C | One sniff or five? | the other half of "like the exam" | training shots x exam shots; the control that uses one of five support pictures; Snell and Cao found that matching shots matters for them | We have only dealt cards. What about learning all 360 names? |
| 8 D | Which switch does the work? | classifier and episode differ in two switches at once | 2 x 2: stand-in (column or mean) x rivals (4 or many); all pairs against an episode on the same pictures (Laenen and Bertinetto); near signs dealt together or apart | Enough parts. Who wins? |
| 9 C | The fair fight | the opening's question | equal pictures, equal tries; bare, then with training aids, then with more pictures per sign; floors shown; lab 3 | Our order changed twice. Is that why papers disagree? |
| 10 D | Why the papers disagree | the reader will meet both headlines | table of studies: what was equal, what was not; four questions: equal pictures? equal tries? how wide were the training cards? same scoring rule? | What should I do on Monday? |
| 11 C | How to choose | a decision | start with a well-trained classifier *and* wide one-shot cards; choose on validation classes; keep the exam as the exam; when episodes are the only way: the inner step itself has parameters to train (M9, M12, M13) | |
| 12 | Practice, further learning, references, readiness, recap | | the opening answered in one sentence | |

**Misconceptions met:** episodic training is a kind of network (2); train and test ways must be equal (6); lower training loss means the better encoder (3); a classifier's output is needed later (2: its columns are thrown away); more rivals always help (5: judged pictures shrink; far rivals add nothing); the hardest rivals make the best practice (8); five-shot training is best for a five-shot exam (7); "episodes lost in paper X, so they are useless" (10).

## 6. Pilot numbers

World 490 and 491, **validation** signs, 400 exams each, one training per world, mean of the two worlds unless one is named. Best learning rate and form per arm, chosen on the same exams, so every number is slightly flattering. They decide the design only; none goes on the page.

**Floors, 20-way 1-shot (5-way 1-shot):** guessing .050 (.200); raw pixels .228 (.448); centred pixels .337 (.570); untrained encoder .276 (.529); **stroke directions .506 (.730)**.

**6.1 Bare training, 360 signs x 20 pictures, 1,000 steps**

| arm | 5w 1s | 5w 5s | 20w 1s | 20w 5s | one script | new writers, 20w 1s |
| --- | --- | --- | --- | --- | --- | --- |
| classifier over 360 | .826 | .943 | .608 | .833 | .746 | .573 |
| 3 cards, 5-way 1 + 7 | .848 | .953 | .643 | .851 | .773 | .604 |
| 1 card, 15-way 1 + 7 | .859 | .957 | .663 | .865 | .782 | .622 |
| 1 card, 30-way 1 + 3 | .868 | .960 | .671 | .873 | .793 | .630 |
| 1 card, 60-way 1 + 1 | .868 | .962 | .679 | .877 | .793 | .641 |
| all pairs, 30 signs x 4 | .866 | .963 | .677 | .877 | .797 | .633 |
| 3 cards, 5-way 5 + 3 | .824 | .945 | .609 | .834 | .751 | .574 |
| 1 card, 24-way 4 + 1 | .835 | .951 | .626 | .847 | .759 | .585 |
| stored columns, only the card's 5 compete | .771 | .909 | .537 | .758 | .696 | .505 |

The first two worlds agree on the order classifier < 5-way < 15-way < 60-way (20-way 1-shot: .643, .678, .695, .712 and .574, .608, .632, .646).

**6.2 The order of classifier and matched cards turns round.** 20-way 1-shot:

| condition | classifier | 3 x 5-way | 1 x 60-way |
| --- | --- | --- | --- |
| bare | .608 | **.643** | .679 |
| pictures shifted by up to 2 pixels at random | **.657** | .637 | .673 |
| classifier with shift, weight decay .2 and label smoothing; cards with their best aid tried | **.666** | .643 (no aid) | .679 |
| shift, 3,000 steps | .665 | .665 | .692 |
| 360 signs x 100 pictures, no shift | .646 | .641 | .685 |
| 72 signs x 100 pictures, no shift, classifier smoothed | .579 | .605 | .604 |

Both worlds agree in the first and the third row (classifier .643 and .574 bare, .699 and .633 aided; matched cards .678 and .608). The bare classifier's training loss fell to .07; shifting raised it to .51. That fits "it had learned its 7,200 pictures by heart", but it is not a test of that cause; the 360 x 100 row points the same way.
Not equal yet: the cards were never given all three aids together. Stage 2 gives every arm the same list.

**6.3 Shots, world 490:** 5-way 1 + 7: .673 (same form, cosine). 5 + 3 drawn but only one support picture used: .656. 5 + 3, all five used: .641. So at a fixed number of pictures, about half of the loss from five-shot training came from judging fewer pictures and half from the easier question. At the 20-way *five*-shot exam the last two are level (.851 and .853).

**6.4 Dropped pairs:** 30-way 1 + 3 against all pairs on the same pictures: .671 and .677. Too close to call. 15 signs x 8 pictures, world 490, learning rate .012: 15-way 1 + 7 .685, all pairs .678. No gain from using every pair is promised.

**6.5 Learning-rate edges, world 490:** classifier .627 at .0013 against .643 at .004; with shift .663 against .684; 60-way .703 at .108 against .712 at .036. The best values lie inside the grid.

**6.6 Near signs dealt together do not help here (world 490, 5-way 1 + 7, the same 15 signs and pictures in both deals).** Three groups of four and three single signs; either each group sits on one card, or it is spread over the cards.

| groups are | together, 20w 1s | spread, 20w 1s | together, 5w 1s | spread, 5w 1s |
| --- | --- | --- | --- | --- |
| the generator's four | .659 | .675 | .862 | .870 |
| four near signs by stroke directions | .663 | .674 | .861 | .867 |

This went against my expectation and changes the page. A near rival pulls hard (4.2), but packing cards with near rivals was, if anything, slightly worse. So a strong pull is not the same as a good lesson, and the page must not explain the gain of wide cards by "near rivals turn up more often". Section 5 presents the count as a count; section 8 tests the idea and reports what the finals say. Outcomes prepared: together worse, together better, not settled.

**Correctness checks done:** encoders trained side by side equal encoders trained alone (largest difference 1.6e-6); vectorised card loss equals a slow hand-written loop (2.744299 both); the pilot world is unchanged under the frozen `glyphs.py`.

## 7. Experiment plan, fixed before the final runs

**Shared rules.** Settings are chosen on the validation signs of worlds 490, 491 and 492. Finals run on worlds 400 to 411 (row 4 x 100 + run): twelve runs, each a fresh world and a fresh start, scored once on the *test* signs with 600 exams per setting, the same exams for all arms. Main score: 20-way 1-shot, old writers. Also reported: 5-way 1-shot, 5-way 5-shot, 20-way 5-shot, one script, new writers. Differences are paired by run, mean +/- t(0.975, 11) s / sqrt(12), every run shown. An interval that contains 0 is written "not settled". If the end nearer to 0 is closer than .003, a second batch of twelve worlds (412 to 423) is run once and both batches are pooled and reported.
**Equal means:** the same encoder and start, 120 pictures per step, the same steps, the same scoring rule, and the same number of tries. Not equal, and said on the page: distinct pictures seen (even passes against random deals), judged pictures, and the classifier's 46,440 extra numbers (360 columns x 128 and 360 biases), which are thrown away.
**Tuning:** the same list of 24 tries for every arm: learning rate (.0013, .004, .012, .036, .108), form (plain or cosine), smoothing 0 or .1, shift 0 or 2 pixels, weight decay 0 or .2; drawn once at random with a fixed seed, plus the best bare setting of section 6 in each list. If a best value lies on an edge, the grid is widened for every arm.

**7.1 Ways, with identical pictures (section 6 of the page).** 3 x 5-way 1 + 7 against 1 x 15-way 1 + 7: the generator deals the same 120 pictures and the same supports to both; a test in the program checks this. Wider: 30-way 1 + 3, 60-way 1 + 1.
Success: 15-way minus 5-way above 0 at the 20-way *and* the 5-way exam. Otherwise possible: 5-way training wins the 5-way exam (then matching ways matters and section 6 says so); level; 60-way falls back because only 60 pictures are judged (then the curve has a top, and that is the point).

**7.2 The fair fight (section 9).** Arms: classifier, 3 x 5-way 1 + 7, 1 x 60-way 1 + 1. Conditions: (a) bare; (b) each arm's best of the 24 tries.
Named beforehand: D_a = cards minus classifier, bare (pilot +.034); D_b = the same, tuned (pilot -.02). The page says "the order turns round" only if D_a is above 0 and D_b below 0, both settled. If only one is settled, it says "the lead disappears" or "the lead stays". Wide cards minus classifier in (b) (pilot +.013) may come out as a win, a loss or not settled; three texts are prepared.
(c) More pictures: 360 signs x 100 writers, both arms bare.
(d) Longer: 3,000 steps for the three arms of (b), four worlds, only to say whether the order is a matter of patience.

**7.3 Shots (section 7).** Training 5-way 1 + 7, 5-way 5 + 3, and the control "5 + 3 dealt, one support picture used"; exams with 1 and with 5 shots. Success for "match your shots": five-shot training wins the five-shot exam against the control, which judges the same pictures. The pilot has them level. Snell et al. and Cao et al. saw matching help; if ours does not, the page reports both and names the differences without choosing a cause.

**7.4 The switches (section 8, deeper).** Stand-in (stored column, class mean) x rivals (4 on the card, many). Cells: columns with the card's 5; 3 x 5-way; classifier; 60-way. The two "many" cells differ (359 and 59) and the page says so. Pilot .537, .643, .608, .679. Read as two gains, never as a law of addition.
All pairs against the episode on the same pictures (30 x 4): pilot +.006; expected "not settled".
Near signs (by stroke directions) together or spread, the same 15 signs and pictures: pilot -.011 at 20 ways. Either sign may come out; three texts are prepared (6.6).

**7.5 Floors in every table:** guessing, raw pixels, centred pixels, stroke directions, untrained encoder. Gains are read against stroke directions.

**Cost.** Six encoders side by side for 1,000 steps take 20 to 31 s on the graphics card. Tuning: 3 arms x 24 tries x 3 worlds = 216 encoders, about 16 minutes, plus about 5 for the side arms. Finals: about 13 arms x 12 runs = 156 encoders, about 12 minutes; the long runs about 4. This is above the 20 processor minutes, so it goes through `gpu.sh` in jobs under 10 minutes, with everything frozen first.

**Programs planned** (`public/learn-code/episodic/`): `deal.py` (batches, counts, tests), `spice.py` (trace), `losses.py` (four losses in NumPy-style loops beside the fast versions, compared), `train.py` (side-by-side training), `runs.py` (tune, final, tables as JSON), `test_episodic.py`; the frozen glyph files copied byte for byte. The visible core code on the page is a 20-line episode loss and a 6-line classifier loss, side by side. A library route (learn2learn or torchmeta samplers) is mentioned with "not run here" and a link to the libraries lesson.

## 8. Drawings

Black, charcoal, amber with blue and rose plus shapes; no green; labels at least 12 px at 390 px. As in M1 and M2: support = open outline, query = filled.

| Id | Section | Drawing | Job |
| --- | --- | --- | --- |
| F1 | 2 | the same 15 signs x 8 drawings twice: left, arrows to a shelf of 360 stored columns; right, cut into cards with a mean marked on each | one batch, two lessons |
| F2 | 3 | a training card and an exam card, same shape, different signs; an arrow "same rule", a crossed arrow "same signs" | what matches and what does not |
| F3 | 4 | the spice plane: pinch, three jars, arrows of pull; far jar without an arrow; caraway with a long one | who pulls |
| F4 | 5 | chance of a near rival against ways 2 to 360, dots at 5, 15, 30, 60, 360 | rarity |
| F5 | 6 | grid: training ways across, exam ways down, every run as a dot | no need to match |
| F6 | 7 | one row of 8 drawings with three uses: 1 + 7, 5 + 3, one of 5 + 3 | the shots control |
| F7 | 8 | 2 x 2 of the switches with run dots | parts |
| F8 | 9 | paired lines per run, bare and tuned, classifier against cards, stroke directions as a line | the main figure |
| F9 | 10 | table of studies | reading papers |

## 9. Labs (start playing at once; no prediction step)

1. **Who pulls? (section 4)** Spice plane. On load, caraway drifts slowly toward and away from the pinch, while its pull arrow and the loss change. The reader may drag jars and take them off the card; a jar off the card keeps its place and shows "pull 0". Computed in the browser with the formula of 4.2, tested against `spice.py`.
2. **Deal the batch (section 5)** 120 small squares are dealt again and again into cards. Controls: ways, support, queries; an uneven split says how many pictures are left over. Shown: cards, judged pictures, rivals, comparisons, chance of a near rival with m as a slider. Counts only; the lab claims nothing about accuracy.
3. **The fair fight (section 9)** Saved final runs. It steps through bare, shifted, tuned, more pictures, and lets the reader switch arm, exam and floors. Labelled as saved results. Every run is a dot.
All have pause, reset, keyboard use, reduced motion (stills) and a text state.

## 10. Why papers disagree (section 10 of the page)

| Study | What it found | What was not equal, or its limit |
| --- | --- | --- |
| Vinyals et al. 2016 | training on episodes that look like the test; beats a classifier with nearest neighbour | the classifier was one simple baseline |
| Snell et al. 2017 | more training ways than test ways helps (miniImageNet 5-way 1-shot: 46.1, 48.6, 49.4 for 5, 20, 30 ways); matching shots usually best | their method only |
| Chen et al. 2019 | plain classifiers with a new last layer come close or win, above all with a new domain (miniImageNet to CUB, 5-shot, ResNet-18: 65.6 against 51 to 62) | budgets are in epochs for one side and in episodes for the other |
| Tian et al. 2020 | classifier on all merged past classes, then logistic regression on frozen features: 62.0 / 79.6, with self-distillation 64.8 / 82.1 | also changes the scoring rule |
| Laenen and Bertinetto 2021 | episodes throw pairs away; using all pairs matches or beats them | nonparametric methods, three seeds |
| Chen, Liu et al. 2021 (Meta-Baseline) | classifier first, episodes after: 58.9 to 63.2 at one shot, less at five; more gain when new classes resemble old ones. Scores on *past* classes can rise while those on new classes fall | the order of two stages |
| Triantafillou et al. 2020 (Meta-Dataset) | small gain from episodes on ImageNet alone, often none on many sources | many domains |

The page does not rank the studies. It asks four questions of each: equal pictures? equal tries? how many ways in training? the same scoring rule?

## 11. Practice (answers live only in their solutions)

1. **Trace.** One measurement; stand-ins at 1, 4 and 9; queries 2 (class one) and 7 (class two). Losses and slopes. (.0486 and .2846; 5.0067 and 9.9331. The second is wrong: 9 is nearer.)
2. **Count.** 60 pictures more: 180 per step, one of three deals: 1 card 30-way, 2 of 15, 6 of 5, each 2 + 4. Judged pictures in all three (120); chance that a class's one twin among 200 classes is on the card (.146, .070, .020).
3. **Predict and test.** All cards are dealt inside one script of 20 signs with three near signs each. Chance of a near rival for 5 and 10 ways (.530, .876). Why is that no proof that such cards train better?
4. **Find the fault.** A program lets the query sit in its own class mean. With m drawings in the mean, the query's own squared distance shrinks to ((m-1)/m)^2 of the distance to the mean of the others (.25, .5625, .766 for 2, 4, 8). What happens to the training loss, and what to the exam?
5. **Judge a claim.** A report: "episodes 52, classifier 48; 60,000 episodes of 80 pictures against 100 epochs over 38,400 pictures; the classifier's rate taken from another paper." Pictures seen: 4.8 against 3.84 million. What can be concluded?
6. **Design.** A bird-call project with 40 past species and 300 calls each. Propose a comparison in five lines, with the number that decides it.
Worlds used here: bird calls, luggage tags, tea leaves.

## 12. Symbols

From sm-terms.md: N, K, Q, S_i, Q_i, theta, c_k, C, n_ep, tau (temperature; code uses its inverse and says so).
New, limited to this lesson: **B** = pictures per step (120); **g** = cards per batch (M, tasks per outer update, is the general word; g = M here, so the page may simply write M); **w_c** = stand-in of class c (stored column or mean); **m** = number of near classes per class in 4.3 (m_i stays a task mean; the practice task writes "drawings in the mean").
Words: *card* = episode, as in M2; *stand-in*; *rival* = another class that competes in the softmax; *near sign* (measured); *judged picture*. "Stranger" (M8, S3) is an example, a rival is a class. The glyph words follow M2.

## 13. Links

In: M1, M2, M3, M5, M9, M10, M13, M14, M37, M43 and the glossary module.
Out: `meta-learning-problem-formulation`, `few-shot-learning-n-way-k-shot-setup`, `meta-train-meta-test-split`, `transfer-learning-vs-meta-learning`, `matching-networks`, `prototypical-networks`, `siamese-networks`, `meta-overfitting`, `maml-model-agnostic-meta-learning`, `contrastive-learning-simclr-moco-infonce-loss`, `loss-functions-ce-mse-focal-contrastive-triplet`, `transfer-learning-fine-tuning-strategies`. No anchors, no "(planned)". The ids are checked against the catalogue again in stage 2.

## 14. Claim ledger (read 25 December 2026)

"Text" = parts of the paper read as extracted text; "abstract" = abstract page only.

| Claim | Source | Read |
| --- | --- | --- |
| Episodes; test and training conditions should match | Vinyals et al. 2016, arXiv 1606.04080, introduction and 2.2 | text |
| More training ways; matching shots; miniImageNet and Omniglot numbers | Snell et al. 2017, 1703.05175, 2.6 and appendix tables 4 to 6 | text |
| Shot mismatch costs: trained with 1 shot 48.9 / 64.7, with 5 shots 44.8 / 67.2 at 1 / 5 test shots | Cao et al. 2020, 1909.11722, 3.1, table 1 | text |
| Plain classifiers are strong; more so under a new domain | Chen W.-Y. et al. 2019, 1904.04232, 4.1 to 4.4, tables 1 to 3 | text |
| Merged classifier plus logistic regression; merged 62.0 against 58.5 with separate heads | Tian et al. 2020, 2003.11539, 3, 4, table 4, 4.9 | text |
| Episodes drop pairs; the counts; the split into support and query is the main cause in their ablation | Laenen and Bertinetto 2021, 2012.09831, 2.1, 3.2 to 3.5, tables 1, 2, 4 | text |
| Classifier then episodes; base up, novel down; gain depends on class similarity | Chen Y. et al. 2021, 2003.04390 v4, tables 2, 5 to 7, section 5 | text |
| Small or no gain from episodic training on many sources | Triantafillou et al. 2020, 1903.03096, section 5, figure 3 | text |
| Nearest class mean on centred, unit-length classifier features is a strong rule | Wang et al. 2019, 1911.04623 | text |
| Training and adaptation can be studied separately | Luo et al. 2023, 2301.12246 | abstract; used only as further reading |
| Choosing episodes by difficulty | Arnold et al. 2021, 2108.01662 | abstract; further reading |
| Formulas of 4.2 to 4.4 | own derivation, `spice.py`, `hand.py`, finite differences | computed |

Not claimed: that memorising causes the classifier's bare deficit; that near rivals cause the gain of wide cards; any result on photographs of our own.

## 15. Open questions for the reviewer

1. The spice stall as opening and hand world, the shared glyphs as measured world: acceptable, or should the opening also speak of signs?
2. M2's text calls the four signs of a family look-alikes. As pictures they are usually not each other's nearest signs (section 2). Should M2 soften the word?
3. Border with M5: M4 compares two ways to train the encoder under one scoring rule. Is the "tuned" classifier here to be reused by M5 as its starting point?
4. Tuning by 24 random tries per arm: enough, or a full grid?
5. Is section 8 (three tests) too much for one deeper section? My choice: keep all three, one figure and short text each.

DESIGN READY

## Summary

**Story in ten lines.**
1. Five unknown spices tomorrow, one sniff each: practise with five jars at a time, or learn all 360 by name?
2. Both ways use the same pictures and leave an encoder; the rule for tomorrow is the same.
3. Practice that looks like the exam gives an honest rehearsal score, not a promise of the best lesson.
4. Trace: a class off the card pulls with exactly zero, a far one hardly, a near one 5.9 times as strongly.
5. An even deal of five from 360 holds one of three near rivals in 3% of cases; each deal buys rivals with judged pictures.
6. Identical 120 pictures as one 15-way card beat three 5-way cards, even at the 5-way exam.
7. One-shot practice was no worse for a five-shot exam; a control separates "fewer judged pictures" from "easier question".
8. Deeper: which switch does the work, and why packing near rivals together does not simply help.
9. Fair fight: matched cards beat a bare classifier; a well-trained classifier beats matched cards; wide cards are level or ahead.
10. So papers can disagree honestly: ask for equal pictures, equal tries, training ways and scoring rule.

**Pilot numbers** (20-way 1-shot, two tuning worlds, validation signs): stroke directions .506; classifier .608 bare, .666 with aids; matched cards .643 with or without; 60-way cards .679. Lines 6 to 9 are pilot results and wait for the final runs.

## Design review (25 December 2026, independent design reviewer for META)

**Verdict: APPROVED WITH CHANGES.** The question, the three switches, the count of what 120 pictures buy and the readiness to report a result against the author's own expectation are right. The fair fight needs one more simple method, a different search, and a claim tied to the length of training. Everything below was computed with my own code; the pilot tables were rebuilt from the saved lines.

### What I checked
| Matter | Result |
| --- | --- |
| Trace 4.2, slopes by finite differences | all numbers agree. The far jar has p = 7e-43, not exactly 0; off the card it is exactly 0 |
| "5.9 times" | it is the ratio of the *total* pull with and without caraway (1.6741 / .2845). Rival by rival, 2 p_n (c_n - c_y): caraway 1.536, mustard .163 on the same card and .2845 before. See change 5 |
| 4.3 | agrees, except 120 ways: .70246, so .702 and not .703 |
| 4.4, all practice numbers | agree |
| Pilot tables 6.1 to 6.6 | agree with the logs (92 of 824 lines are second runs of the same setting, none counted twice in the tables). See changes 3 and 4 for the reading |
| Quoted papers | Snell, Cao, Tian, Meta-Baseline, Chen's 65.57 agree with the texts. Vinyals and Chen need the corrections of change 9 |
| Near signs (worlds 490, 491, 900, 901) | nearest sign from the own four, among 360 signs: 6 to 9% by mean pictures, 26 to 37% by stroke directions, chance .8%. The author is right. But *inside one script* it is 43 to 50% and 55 to 63% (chance 16%), and 37 to 42% of the wrong answers of stroke directions in a one-script 20-way exam go to the own four |

### Changes

1. **The missing simple method: a linear map on stroke directions, learned from the 360 past signs.** Take the 200 stroke numbers, measure the scatter within signs over the 7,200 past drawings, undo it (add a ridge), keep the 40 directions in which the sign means differ most, then unit length and nearest mean. It is linear discriminant analysis, has a closed form and no training steps, and I chose ridge and size on 4 of the 18 past scripts. Exact mean over all one-shot exams:

   | world, signs | stroke directions, 20-way (5-way) | with the linear map |
   | --- | --- | --- |
   | 490 validation | .536 (.756) | **.669 (.862)** |
   | 491 validation | .479 (.709) | **.623 (.831)** |
   | 490 test | .531 (.747) | .664 (.856) |
   | 491 test | .517 (.738) | .644 (.841) |
   | 900 test | .555 (.772) | .701 (.877) |
   | 901 test | .549 (.757) | .677 (.860) |

   On the pilot's two worlds it gives .646, beside .608 for the bare classifier, .643 for matched cards, .666 for the aided classifier and .679 for 60-way cards. My exams are exact and the pilot's are 400 drawn ones, so third decimals do not compare. It must stand in every main table and in F8, beside untrained stroke directions. It also serves the story: past signs help even without a network and without cards, so "better than .506" is not evidence for either friend. Gains of training a network are read against this line. Put it in your own program; `rivals.py` stays frozen.

2. **Tuning (question 4): 24 random tries are not enough here.** From the pilots one run scatters by about .0055 to .006. With the pilots' effects added up over the 80 cells (rough: it assumes that aids add up and guesses the two outer rates), the pick from 24 random cells on three worlds lies below the best cell by .008 on average for the classifier and .004 to .005 for the cards, and in one list of forty by .027, .012 and .017. The differences to be judged are .013 to .034. The same list does not cure this, because the arms want different corners. Do this instead: **all 80 cells once (world 490), then each arm's best 8 on worlds 491 and 492, pick by the mean of the three.** The same simulation gives .0005 to .002 on average and at most about .007. That is 288 encoders for the three main arms, about 16 to 25 minutes. Print each arm's best cell, its second best and the rank of the picked cell in the first round.
   Side arms: five rates (.004 to .108 for cards; .0013 to .036 for stored columns), their better form, worlds 490 and 491.

3. **6.5 is not right for most arms.** .036 was the highest rate tried and was the best one for 3 x 5-way, 15-way, 24-way and 5 + 3 cards, and for all pairs. Only the 60-way cards had .108. The new grid contains it; if it wins, widen for all.
   Also define "bare". The .643 of the matched cards in 6.1 and 6.2 is *with* label smoothing ("no aid" is not true); without it they have .640. The classifier's .646 on 360 x 100 also has smoothing. Bare = rate and form only; smoothing, shift and weight decay are aids.

4. **"The order turns round" holds, so far, for 1,000 steps only.** The pilot's own 3,000-step row is .665 against .665: the matched cards were still learning and the lead of the classifier was gone. So the long run is not a side remark on four worlds. Run it on all twelve worlds for the three tuned arms (settings from 1,000 steps, and say so; the best rates of the pilots were the same at both lengths), name D_c = cards minus classifier, tuned, 3,000 steps, beforehand, and let the section say which of these happened: turns round and stays; turns round and closes with patience; does not turn round. The answer in section 1 and lines 9 and 10 of the summary get "in this budget". No sentence says that a well-trained classifier beats matched cards without the number of steps.

5. **Say what the 5.9 is.** "With caraway on the card the pull on the pinch is 5.9 times as strong", never "caraway pulls 5.9 times as strongly". Lab 1 and F3 draw each rival's own share 2 p_n (c_n - c_y); the shares add up to the total. Say "zero to every digit shown" for the far jar and "exactly zero, it is not in the sum" for the jar off the card. That contrast is the point of the section.

6. **Choosing and reporting on the same exams** happens in the pilot only; the plan is clean (validation signs of 490 to 492, then test signs of 400 to 411). Two repairs:
   a. Drop the second batch of twelve "if the end is close to 0". Looking and then adding runs widens the chance of a false "settled". The spread of one run gives a half-width of about .005 with twelve worlds, small enough for .034, -.02 and .013. Twelve, once.
   b. For section 7 the setting is chosen on the exam it will be judged by: for the five-shot exam, every arm (1 + 7, control, 5 + 3) by its five-shot validation score. Choosing five-shot training by a one-shot exam would be unfair to "match your shots".

7. **The control arm is good; its reading is too fine.** It keeps cards, classes and 45 judged pictures and changes only the stand-in. But going from one to five support pictures changes two things: the stand-in is cleaner, *and* the slope now also flows through five support pictures per class. Say so. "About half and half" rests on one world and steps of .017 and .015, while a second run of one and the same setting moved by .003 to .013 in your logs. Print the two differences with intervals, no shares.

8. **Scoring rule.** Unit vectors also belong to the cosine form in training, so the rule is not neutral. Score all saved encoders a second time with the mean of the past pictures subtracted first (Wang et al., already in your ledger); it costs no training. One line: same order, or not.

9. **Fairness to the papers.**
   - Chen et al.: give the count. Five-shot: 400 epochs over 38,400 pictures = 15.4 million pictures for the classifier; 40,000 episodes of 5 x (5 + 16) = 4.2 million for the others. The classifier also took more steps (960,000 batches of 16 against 40,000 episodes; the first version wrongly said that steps go the other way). Their classifier also trains a new last layer on the support set. This is a difference in setup, not a mistake of theirs.
   - Vinyals et al. had their classifier with cosine matching without and with fine-tuning on the support set, and with a softmax (Omniglot 20-way 1-shot 69.5, 70.6, 72.9; corrected 26 December: 26.7 is the row of raw pixels, the first version was shifted by one row); "one simple baseline" undersells it.
   - Laenen and Bertinetto: your pilots do not show their gain from all pairs (.677 against .671 and .679). Say that the batches here are small (120) and the pictures different, and give no cause.
   - The introduction of the table: "none of these papers asked our exact question".

10. **Claims about loss in 4.5.** The lowest training loss belongs to the 5 + 3 cards (.09), not to 5-way 1 + 7 (.26). Use the pair .09 and 1.04 or all three. Also: the average training loss is the exam loss on *past classes and past drawings, for the weights of that moment*.

11. **Near rivals.** One sentence on the short route (end of section 5): "a strong pull is not yet a good lesson; section 8 tests it". The test itself is one world so far; the finals decide among the three texts. On the page the title of that test says "near by stroke directions".

12. **Practice 3 leaks.** Its last question is answered in sections 5 and 8. Ask instead for the smallest experiment that would decide it for *this* script, or for the chance with 5 of 20 when each sign has one twin.

13. **Symbols.** Write M for cards per batch, no g. Then m beside M is a trap: write n_near for the number of near classes. "Rival" is a class in the sum on this page; call the comparison methods "simple methods".

14. **Story.** The spice stall comes back in section 9 (one sentence: which friend won on this evening's budget) and in the last sentence of section 11, not only in the recap.

### The five questions
1. Yes, spice stall and glyphs, with change 14.
2. M2: mostly settled by its page. It already says "four different signs of one family, which differ in one stroke", which is exact. Keep that, never write "look-alikes" or "nearly the same". If M2 says anything about difficulty: "Inside one script, a sign's own family is where many of the mix-ups go. Among all signs, the nearest one usually comes from elsewhere." The words in the design record and the data note may stay with a pointer here.
3. Yes: M5 starts from the tuned classifier. Save the chosen setting, the twelve encoders and the exam seeds, so that M5 need not train again.
4. Neither: change 2.
5. Keep the three tests. Section 8 must be skippable: sections 9 to 11 use nothing from it, and each test is one figure row and at most a short paragraph.

**Machine time:** tuning about 20 minutes, side arms 4, finals 12, twelve long runs 8: about 44, a little above the 35 to 40 agreed. If it must be less, drop condition (c) to the two arms it compares, not the search.

**Border.** M1 (why a query set), M2 (the exam) and M5 (what happens after training) are kept apart well. The glossary copy is the same text; nothing to add.


## Answers to the design review and frozen plan (author, 25 December 2026, before any tuning run of stage 2)

| Change | Answer |
| --- | --- |
| 1 linear map | taken. `sm-shared/glyphs/linear_map.py`; my exact scores agree with the reviewer's to the third decimal on worlds 490 and 491 |
| 2 tuning | taken: 80 cells on 490, best 8 again on 491 and 492, choice by the mean of the three |
| 3 bare | taken: bare = rate and form only. The best 4 bare cells of round one are repeated on 491 and 492 as well |
| 4 length | taken: D_c on all twelve worlds |
| 5 the 5.9 | recomputed with `spice.py`: 1.6741 / 0.2845; caraway 1.5355, mustard 0.1634 on that card. Taken |
| 6 one batch; five-shot settings by five-shot validation | taken |
| 7 control arm | taken |
| 8 second scoring | taken: mean of the 7,200 past drawings' vectors subtracted before unit length |
| 9 papers | counts recomputed (15.36 and 4.2 million); Vinyals Table 1 reread as text. Taken. **Wrong in two places, corrected on 26 December from the HTML copies:** the classifier's row in Vinyals is 69.5 / 70.6 / 72.9, and Chen's classifier had more steps as well as more pictures |
| 10 losses | taken; the numbers will be those of the final runs |
| 11 to 14 | taken |

One difference from the design: one-shot scores are exact means over every possible exam of a box, not means over 600 dealt exams. Five-shot scores use 600 dealt exams with 10 queries per sign, the same for all arms.

**Runs.** `public/learn-code/episodic/runs.py`. Main arms: classifier (`names`), three 5-way 1 + 7 cards (`5-way`), one 60-way 1 + 1 card (`60-way`). 1,000 steps of 120 drawings, the last weights are scored.
1. Search as above, validation signs only. If the chosen rate is .0013 or .108, the grid is widened by one rate on that side for all three arms.
2. Side arms: five rates, two forms, bare, worlds 490 and 491. 100 writers: the same for the three main arms.
3. Final: worlds 400 to 411, test signs, once. Bare, tuned, tuned for 3,000 steps (settings from 1,000 steps), side arms, five-shot section, 100 writers.

**Named beforehand,** 20-way 1-shot, old writers, paired by world, mean and 95% t interval over twelve worlds:
D_a = 5-way cards minus classifier, bare. D_b = the same, tuned. D_c = the same, tuned, 3,000 steps. "Settled" = the interval does not contain 0.

| Outcome | Sentence |
| --- | --- |
| D_a > 0, D_b < 0, both settled, D_c < 0 settled | the order turns round with tuning and stays |
| D_a > 0, D_b < 0, both settled, D_c not settled or > 0 | it turns round at 1,000 steps, and closes with patience |
| otherwise | it does not turn round; say which of the three are settled |

Prepared for wide cards minus classifier (tuned): win, loss or not settled. For near signs together minus spread: worse, better or not settled. Section 6 says "no need to match ways" only if 15-way minus 5-way is above 0 at both exams. Section 7 says "matching shots helped" only if five-shot training beats the control at the five-shot exam, and separately whether it beats 1 + 7.
No sentence of the form "A beats B" without its number of steps.

**Change before the search was finished** (25 December, 22:05; 120 of 240 first-round encoders were in). The best first-round cell of the 5-way cards had the rate .108, the upper edge. The rule above says to widen for all three arms if the chosen rate lies on an edge. The rate .324 was therefore added at once, for all three main arms and for the side and 100-writer arms: 96 cells for each main arm, twelve for each side arm. No final world had been touched.

**Chosen settings of the main arms** (25 December, 23:25, before any encoder was trained on worlds 400 to 411; validation signs of 490, 491, 492; form, rate, weight decay, label smoothing, shift). In brackets the mean 20-way 1-shot score there and the best other cell.

| Arm | Tuned | Bare |
| --- | --- | --- |
| classifier | plain, .004, .2, .1, 2 (.6568; second: rate .012, .6562) | plain, .004 (.6053; .012: .5978) |
| 5-way cards | cosine, .012, .2, .1, 0 (.6478; second: .108, 0, .1, 0, .6465) | cosine, .036 (.6414; .012: .6397) |
| 60-way card | cosine, .012, .2, 0, 0 (.6844; second: rate .036, .6800) | cosine, .108 (.6789; .036: .6788) |

None is on the edge of the widened grid. Five-shot section, by the 20-way 5-shot score: 1 + 7 cards cosine .012; five shots cosine .012; five shots, one used cosine .036. The arm "all pairs" had its best rate at .324, the edge of its list; .972 was added for this arm alone before the final runs. The remaining side arms and the 100-writer arms follow the same rule by program (`runs.py settings`).

**Side arms by the same rule** (worlds 490 and 491, bare; written by `runs.py settings` before the first final encoder): 15-way cosine .012, 30-way cosine .036, all pairs cosine .324 (.972 was worse), names of the 5 on the card plain .004, five shots cosine .012, five shots one used cosine .036, near signs together and spread cosine .012.

**100 writers by the same rule** (worlds 490 and 491): classifier plain .004, 5-way cards cosine .036, 60-way card cosine .036.
