# SSL Augmentations, Invariance & Representation Evaluation: stage 1 design

Status: **DESIGN READY, 25 December 2026.** Nothing built: no lesson file, lab, public program or manifest entry. Row S1, short name `ssl-views`, port 7601, build folder `dist-sslviews`, CSS prefix `sslv-`. Title kept: it names views, invariance and measurement, which is what the lesson teaches. There is no topic note, so no entry to dispose of; the written brief is the minimum scope and all of it is covered (section 3). Author record, not an independent review.
Pilot code and logs: `<scratchpad>/sslviews/pilots/`. Prototype of the shared ruler: `<scratchpad>/sslviews/ssl_eval.py` with `test_ssl_eval.py`.

## 1. Question and answer

**Question.** An encoder was trained without labels and turns a picture into 32 numbers. Are they any good?

**Answer in plain words.** Good for what? Every change you allow between two views says "this does not matter". That helps a task for which it is true and hurts a task for which it is false. So name the task first, then measure whether the task can be read from the features with the labels you really have, on objects never seen, next to an untrained encoder, the raw pixels, the best simple rule and a network trained on the same labels with equal care.

**Opening (plain visible paragraph).** A tin holds a thousand buttons, photographed one by one, lying any way round. Three people want something from the photographs. A machine operator must sort buttons with two holes from buttons with four. A dyer wants the amber ones apart from the blue ones. And somebody has lost a coat button and wants its exact twin. Nobody wrote down what any button is. One encoder is trained on the photographs without labels and all three are offered its 32 numbers. Can it serve all three? And how would they find out before trusting it?

Answered in section 6 (one dial, three tasks, no setting best for all) and in one plain sentence near the end.

**Outcomes.** The reader can
1. explain why features can be more useful than pixels although they never contain more information;
2. state a list of changes as claims, group the objects that an exact invariance merges, and compute the best score still possible for a task;
3. tell invariance from information loss with a feature that has the first without the second;
4. run linear, nearest-neighbour and few-label probes and fine-tuning, and say which question each answers;
5. add the controls, split by object, and recognise a score that measures the split, the validation labels or the baseline's neglect;
6. design a change list for a task and audit it with an ablation.

## 2. Story, section by section

| # | Section | What it adds | Bridge to the next |
|---|---|---|---|
| 1 | Three people, one tin | A photograph is 16 x 16 x 3 = 768 numbers. Which photograph is nearest to this one, number by number? In the pilot the nearest photo shows the same button in 5 to 7% of cases. Ring traced by hand (below): a button turned by a quarter is farther from itself than from another button. An encoder f gives h = f(x), 32 numbers. It cannot add information; it can put what you need where a simple reader finds it. | What should those numbers leave out? |
| 2 | Keep, or leave out | The ring by hand. Two features that never change under a turn: the mean, and the product two steps apart. The mean loses the holes, the product keeps them. **Invariance** says a change does not show; **information loss** says the answer can no longer be read. Not the same thing. | We wrote those by hand because we know what a turn does. How do we tell an encoder without writing features? |
| 3 | A view is a claim | View, change list, positive pair. Every change is a sentence: "this does not matter". The merge drawing and lab 1: which buttons count as one, and the best possible score for each person. Correlation can rescue a merged property. Everything merged = the same answer for all = collapse. | Real changes are not all or nothing: a lamp shifts colour a little. |
| 4 | How much is too much? | Colour turned by up to s degrees either way. Two exact quantities: how much of the colour two views still share, (sin s / s)^2, and whether one view could come from either family. Lab 2 (dial). Exact invariance merges everything that shares one possible view, however rare; training is softer. So the dial's effect must be measured. | With what? |
| 5 | Build the ruler | Pretraining data / probe training data / test data. Linear probe traced on 4 buttons with one feature; k-NN; few labels; fine-tuning. Each is a question. Code: `ssl_eval.py`. Then what can fool it: (a) photographs of one button on both sides: a coin toss becomes "predictable" (lab 3); (b) validation labels that nobody counted; (c) scaling; (d) no floor. | The ruler is ready. Turn the dial. |
| 6 | One dial, three people | Main experiment: five settings, ten trainings each, three tasks. Three different answers. Then the baselines: untrained, pixels, hand-made ring feature, supervised. **The gain that shrank:** a supervised network with ordinary settings looks far worse than the probe; tuned with the same care it is not. | Does the ruler also show when training has failed? |
| 7 | A loss of zero | Training that asks only for agreement: loss 0.000, spread small. A scaled probe still reads traces of the untrained network, so the score does not collapse with it. Report spread and rank beside every score. | Is this only true of drawn buttons? |
| 8 | Real handwriting (marked "full route") | The same ruler on UCI digits, other writers as test. All labels and few labels name different winners. | Back to your own list. |
| 9 | Write and audit your own list | Five steps: task sentence; table change -> what it wipes; look at the pairs; false negatives (strangers that are alike) counted by hand; ablation on held-out objects. Evidence from large models. What a probe does not say. | Practice |
| - | Practice, further learning, references, readiness | | |

First pass: 1 to 6 and 9, practice 1 to 3. Sections 7 and 8 are deeper and say so in their first line. Nothing on the short route uses spread, rank or the digits.

### The ring, by hand (sections 1 and 2)
Read the darkness on a circle round the button's middle, at eight places. Both kinds have the same total darkness, in the ring and in the drawn pictures.
two holes `1 0 0 0 1 0 0 0`; four holes `.5 0 .5 0 .5 0 .5 0`.
- A quarter turn moves the row by two places. Distance of the two-hole button to its own quarter turn: sqrt(4) = 2. To the four-hole button: 1. The stranger is nearer.
- Mean: 0.25 and 0.25 after every turn. Invariant, and useless for holes.
- Sum of products of places two apart: 0 and 1 after every turn. Invariant, and sufficient for these two rows.
Checked by program over all eight turns.

### Exact merging (section 3)
If f gives a button and all its possible views the same h, then two buttons that share one possible view have the same h, and so on along a chain. h can say no more than which group a button is in. Best possible accuracy = sum over groups of the largest class count / all.
Tin of 100, counts (two small, two large, four small, four large): amber 18, 4, 14, 4; blue 6, 20, 6, 28.

| Merged | groups | colour | holes | size |
|---|---:|---:|---:|---:|
| nothing | 8 | 100 | 100 | 100 |
| colour | 4 | 80 | 100 | 100 |
| size | 4 | 100 | 100 | 80 |
| holes | 4 | 100 | 56 | 100 |
| colour, size | 2 | 60 | 100 | 56 |
| colour, holes | 2 | 80 | 56 | 100 |
| holes, size | 2 | 100 | 56 | 80 |
| all | 1 | 60 | 52 | 56 |

Read: with colour merged, 80 of 100 are still right about colour, because most blue buttons here are large. "We removed colour" is not true of a tin in which colour goes with size. Always answering the commonest gives 60, 52, 56.
Conditions: h is any function, the reader of h is the best possible, counts are known. It is a ceiling, not a forecast of a trained network.

### The dial (section 4)
Colour is a turn round the grey axis. Families sit at 40 and 220 degrees, each with a spread of 25 either way. A view turns the hue by an angle drawn evenly from -s to s.
- Write the hue as an arrow u of length 1. For two views with independent turns a, b: E[u(h+a) . u(h+b)] = E cos(a-b) = (E cos a)^2 = (sin s / s)^2, s in radians. (The sine terms vanish because the range is symmetric.) 1.00, 0.91, 0.68, 0.17, 0 at 0, 30, 60, 120, 180 degrees.
- Without the spread, one view could come from either family once s > 90, and the best reader of one view is right 90/s of the time: 0.75 at 120, 0.5 at 180. With the spread the first shared view appears at s = 65: (180 - 50)/2. Derive the plain case in the text, state the second as a lab reading.
- Exact invariance would therefore merge the two families from s = 65 on. Training did not: at 90 the pilot still reads the family perfectly. Say so. (sin s / s)^2 tells what training is *rewarded* for; neither number predicts a trained network.

## 3. Overlaps

| Idea | Taught there | Reminded here | New here |
|---|---|---|---|
| Change list decides what features drop; one network good at one task and blind to another | Self-Supervised Vision overview, sections 2, 3 (fruit; on or off) | one sentence, link | exact merging and ceilings; a **dial** instead of a switch; a third task that wants no change at all; invariance against loss |
| (1-q)^2, (1-2f)^2 agreement of yes/no properties | overview, section 2 | link | the same idea for an angle |
| Probe, k-NN, few labels, fine-tuning compared for published models; MAE/DINO reversals; normalising | overview, section 6 | one sentence each | the ruler as a program: how each is computed, choosing the penalty without hidden labels, equal draws, the coin toss |
| Mechanics of probe and fine-tuning | Transfer Learning; Image Classification, section 6 | one sentence, link | fine-tuning as one of the measurements |
| Augmentation as a claim about a label | Image Classification, section 5 | one sentence, link | the claim without a label, hence for every later task at once |
| Split by source | ML Problem Formulation; Image Classification, section 2 | one sentence, link | what the wrong split does to a *probe*: it reads a coin toss |
| A change is a claim about action values | RL representation lesson | link in the ending | - |
| Finding the partner among strangers (the loss) | Loss Functions; SimCLR row S3 | two sentences: "each view must pick its partner among the other 255" | - |
| Collapse causes and cures | S3, S5, S5b | - | collapse only as a reading on the ruler |
| Rank | S5 owns it | - | one number, defined in one paragraph |
| Bounds on information | Mutual Information lesson | "f cannot add information", link | - |

Brief's points: distinction first (1); positive views, false negatives (3, 9); information loss (2, 3); tiny baseline (6); probes and held-out entities (5, 6); explorer (lab 1); both misconceptions (6, 9); policy design and audit (9, practice 5).

## 4. World
**Button tin** (new). 16 x 16 colour photographs, drawn by `buttons.py`: 2 or 4 holes of equal total dark area; amber or blue, exactly half a colour circle apart with equal grey value; small or large; own hue, grey, rim, spacing. Every photograph differs in turn (any angle), place, light, cloth and noise. Three tasks: **holes**, **colour family**, **twin** (is the nearest other photograph the same button?). Size stays in the merge lab only: it is easy for everything in the pilot (few labels 0.98 from pixels) and would add a fourth curve without a lesson.
Splits are by button: pool 1,000 buttons x 2 photos (no labels), probe training 500 x 4, validation 300 x 2, test 500 x 4. Each tin has its own seed.
Encoder: two 3 x 3 convolution layers with pooling, one linear layer to d = 32 (21,000 weights, about). Projector: one hidden layer; the features are read before it. Loss: find the partner among 255, tau = 0.2.
Seen with hue as a colour: amber and blue also differ in the drawing's label, never by hue alone; the family is named beside each button.

**Real data**: UCI Optical Recognition of Handwritten Digits, already shipped with Image Classification (CC BY 4.0 as recorded there; recheck in stage 2). Reused with credit. First file: 30 writers; second file: 13 others.

## 5. Pilot numbers (one tin and one training per number unless said; none of these seeds may be used again)

Holes, colour family: share right. Few = 8 labelled buttons per class, 20 draws.

| Features (tins 100, 101; 800 steps) | holes, all labels | holes, few | family, all labels | family, few |
|---|---|---|---|---|
| raw pixels (tin 100) | 0.57 | 0.50 | 1.00 | 1.00 |
| mean colour (tin 100) | 0.50 | 0.50 | 1.00 | 1.00 |
| untrained | 0.68, 0.65 | 0.52, 0.52 | 1.00, 1.00 | 1.00, 0.99 |
| dial 0 | 0.82, 0.77 | 0.52, 0.51 | 1.00, 1.00 | 1.00, 1.00 |
| dial 60 | 0.98, 0.98 | 0.88, 0.84 | 1.00, 1.00 | 1.00, 1.00 |
| dial 90 (tin 100) | 0.98 | 0.86 | 1.00 | 1.00 |
| dial 120 | 0.99, 0.98 | 0.90, 0.84 | 0.98, 1.00 | 0.68, 0.75 |
| dial 180 | 0.97, 0.98 | 0.89, 0.84 | 0.76, 0.77 | 0.52, 0.51 |
| agreement only, loss 0.000 (tin 100) | 0.63 | 0.50 | 1.00 | 1.00 |

Twin, tin 102 (400 / 800 steps): dial 0: 0.27 / 0.35; 30: 0.12 / 0.14; 60: 0.10 / 0.12; 180: 0.08 / 0.10; untrained 0.05; pixels 0.05; mean colour 0.05. Blind guess 0.0015.
So the three people want three different settings: holes 30 or more, family 90 or less, twin 0. The effect is large and the same in both tins that were tried.

Hand-made ring feature (brightness on circles, sizes of its first 7 frequencies; tins 102, 103): holes 1.00 with all labels, 0.94 and 0.91 with few. Ring means: 0.59 to 0.61, and 0.52, 0.53. **The hand-made feature beats every trained encoder on holes.** The page says so.

Supervised on the same 8 + 8 labels (tin 103, validation buttons, 3 draws, with the same changes, dial 60):
- 300 steps, rates 0.0003, 0.001, 0.003: means 0.55, 0.63, 0.64. The probe on the 600-step encoder of that tin: 0.86.
- rate 0.003, 600 steps: 0.86; 1,200 steps: 0.87. Rate 0.01: 0.69 and 0.81.
- Tuned after pretraining: rate 0.003, 600 steps 0.83, 1,200 steps 0.86. The probe on the 400-step encoder used there: 0.76.
- 128 + 128 labels: supervised 0.99 and fine-tuned 0.99 (rate 0.003), probe 0.92. At rate 0.01 one of three draws ended at 0.49: a failed training, to be counted, not dropped.
**First reading "pretraining wins by 0.2 to 0.3" was wrong: the rival was undertrained.** With its settings searched, the supervised network is level with or ahead of the probe here. This is now part of section 6, and no page sentence claims that pretraining saves labels in this world.

Coin toss, one label per button (tin 102, 1 nearest neighbour, dial 0): split by photograph 0.64 (400 steps), 0.66 (800); split by button 0.51, 0.52. For pixels 0.51 and 0.46.

Digits (first file only, last quarter; two seeds; ridge and 5-NN): all labels, linear: pixels 0.941, untrained 0.89, 0.87, views 0.91, 0.92. Four labels per digit: pixels 0.75, untrained 0.73, 0.68, views (one-pixel shifts) 0.80, 0.79, shifts and half turns 0.81, 0.81. 6 against 9, four each: pixels 0.99, shifts 1.00, 0.99, half turns 0.98, 0.96. So pixels win with all labels and the views with few. Half turns cost very little on 6 against 9: the demand was made, the features before the projector mostly ignored it. State as measured; do not promise a wipe-out.

Cost: 27 s of processor time for 400 steps on one thread of this busy machine, 50 s for 800.

## 6. Experiment plan, fixed before the final runs

**Tuning tins** 200 to 202, scored on their *validation* buttons only. Pretraining: steps 400 or 800 at dial 60 (rate 0.002, tau 0.2, batch 128 frozen as piloted; say so). Supervised and fine-tuned: rate {0.001, 0.003, 0.01} x steps {600, 1200, 2400}, per label count, 2 draws each; choose the highest mean; if the best lies at an edge, extend both arms alike. k = 11 fixed.
**Final tins** 1000 to 1009, one tin and one training seed each, opened once.

1. *Dial.* Settings 0, 30, 60, 120, 180 x 10 tins = 50 trainings. Floors: untrained (same start weights), pixels, mean colour, ring means, ring frequencies. Scores: linear with all 2,000 probe photographs (penalty by validation), 11-NN, few labels (8 per class, 20 draws, the same for all), twin.
   Written beforehand: (a) holes, few labels, 60 minus 0: interval of the difference above 0.10; (b) family, few labels, 60 minus 180: above 0.10; (c) twin, 0 minus 60: above 0.05. Intervals: 95%, bootstrap over the ten tins, paired. Three main questions, said on the page. What could come out otherwise: holes may gain only at 180; the family may fall already at 60, as exact invariance would have it; twin may be equal. Any of these is reported in the same table and the sentence changes.
2. *Same labels.* Probe (dial 60), supervised from scratch, fine-tuned; same changes in all three; 8 and 32 labelled buttons per class; 10 tins x 2 draws. No direction is predicted; the pilot leans to supervised. The page also prints the *unsearched* supervised setting (0.001, 300 steps) to show how large the false gain would have been. Failed trainings counted.
3. *Coin toss.* Encoders of dial 0 and 60 and pixels, 1-NN and 11-NN and linear; three photographs of a button labelled and the fourth asked, against new buttons; 10 tins. By construction no rule can beat 0.5 on new buttons on average.
4. *Agreement only.* 10 trainings; loss, spread, rank, scaled probe, unscaled k-NN, next to the untrained encoder of the same start. Open question, written as such: does the scaled probe stay near the untrained one? One pilot says yes.
5. *Digits.* Pool and probe rows from the first file, test = the 13 other writers, which Image Classification has already opened for other models (say so). 10 seeds x (shift; shift and half turn) with pixels and untrained. Interval over seeds, and results per writer are not possible: the file does not name writers.

Every single answer (not only means) is saved for 1, 2 and 5.
**Budget.** On the processor the dial alone would take 25 to 45 minutes, over the limit of 20. Plan: one `gpu.sh` call for the 50 + 10 trainings (time one on a tuning tin first), all other parts through `small.sh`, about 10 minutes. All arms of one comparison on the same device. If the card is not available: 400 steps and settings 0, 60, 120, 180. The published program runs one tin on the processor in about a minute and says which device made the table.

## 7. The ruler others copy: `ssl_eval.py`
NumPy only, about 130 lines, takes arrays, so any encoder and any data can be measured.
- `check_groups(train=..., val=..., test=...)` refuses an object in two splits.
- `standardise(train, *others)`: labelled rows only; features that vary only by rounding are set to 0.
- `linear_probe(train, y, test, val, y_val)`: ridge to one column per class, any number of classes; penalty by validation, or by leaving out one labelled row (closed form) if no validation set is given. This keeps "8 labels" honest.
- `knn_probe(train, y, test, k)`: cosine vote. `few_label_draws(y, groups, per_class, repeats, seed)`: one row per object, same draws for all encoders. `few_label_probe`.
- `coin_labels(groups, seed)`; `twin_score(F, groups)`; `spread_and_rank(F)`; `interval(differences)`.
Tests run today: predictions equal scikit-learn's Ridge at every penalty; closed-form leave-one-out picks the same penalty as 60 real refits, with and without a signal; k-NN equals KNeighborsClassifier (cosine, brute); spread 0 and rank 0 for equal features, rank 1 for a line, 8.0 for a round cloud in 8 dimensions; a shared object is refused; no division by a rounding error.
`spread` = root of (mean squared distance from the mean / mean squared length), 0 to 1, no unit. `rank` = exp of the entropy of the singular values divided by their sum, as in RankMe, but on *centred* features; the paper does not mention centring. Row S5 owns rank: if it prefers another form, change it here once.
Contract for a lesson that copies it: report (1) untrained, (2) raw input, (3) supervised with searched settings, (4) the learned features, with the same draws; name the probe in every number.
Library route on the page: scikit-learn `RidgeClassifierCV` or `LogisticRegressionCV`, `KNeighborsClassifier`, and `GroupShuffleSplit`, whose `test_size` counts groups; run with the installed version and print it. (`Cs` is marked deprecated in the 1.10 documentation; check the installed version.)

## 8. Drawings
1. Three people and their question under the same six photographs (real pixels from `buttons.py`).
2. A photograph to 768 numbers to encoder to 32 numbers h; a simple reader on each. Shapes to scale.
3. The ring: button, circle with eight places, the two rows, their quarter turn, the two distances, mean and product. All numbers beside their marks.
4. Merge picture: eight kinds of button as piles whose width is the count; brackets join the merged piles (lab 1 is this picture).
5. Colour circle with the two families and the reach of a view (lab 2).
6. Three data sets as three separate trays: pretraining data, probe training data, test data; one button's four photographs stay together.
7. One-feature linear probe on a number line, four labelled buttons and the cut.
8. Result figure: three small panels, one per person, dial on the horizontal axis, ten dots per setting, floors as labelled lines, same scale for the two accuracy panels and a named own scale for twin.
9. Two bars for the supervised network, unsearched and searched, beside the probe, ten dots each.
Amber, blue and neutral only; families also marked A and B; nothing by hue alone.

## 9. Labs (each shows its result at once)
1. **What still differs?** Tick colour, size, holes as "does not matter". The piles join and the best possible score of each person updates. Opens with colour ticked. Exact counts; 8 states, all in the table above. The null case (nothing ticked) shows 100 everywhere.
2. **Turn the colour.** Slider 0 to 180. Shows two sample views of one button, the two reaches on the circle, the shared-colour number, whether a view could be either family. Seed fixed; a second button draws a new pair. No measured score here: those come in section 6.
3. **Read a coin toss.** 12 buttons with 4 photographs each as points in a plane; label = coin or a real property; split by photograph or by button. Nearest-neighbour answers live. Both labels under both splits (4 states x a "new coins" button). Before building, run 200 coin draws and show the mean of all beside the current one, so that one lucky draw does not teach the wrong thing.

## 10. Practice (setups not in the body, answers nowhere else)
1. *Core.* A drawer of gloves with counts by hand, colour and pattern; mirror and grey are on the list. Group, compute ceilings for two tasks, repair the list. (Section 3 has other counts and no mirror.)
2. *Core.* Coins of 20 and 26 mm, camera distance changed by a factor between 1/a and a. From which a can one view show either coin? (a = sqrt(1.3) = 1.14.) The body does this for an angle, not for a factor.
3. *Core.* A log of an experiment with four faults to find, among them test photographs inside the unlabelled pool and a penalty chosen on 2,000 labelled pictures for a "10 labels" score. Is each a fault, for which claim? (The pool case is allowed for one claim and not for another.) The body warns about hidden validation labels in general; the numbers and the pool question are new.
4. *Code.* A ring of 12 places; buttons with 2, 3 and 4 holes of equal total darkness. Write one turn-invariant feature vector that separates all three, and test it over all turns. Check by brute force which single products suffice.
5. *Main task.* Write and audit a change list for photographs of keys, for two users with opposite needs; success is an ablation table with held-out keys and the ruler's floors.

## 11. Symbols, prerequisites, links
Symbols from sm-terms.md: x, x^(1), x^(2), t ~ T, f, h, g, z, tau, B, N_neg, d. **New:** s = reach of the colour turn in degrees (radians in the formula; no other use of s on the page); u = hue arrow. The words "view", "change list", "twin", "coin toss" are explained at first use; "augmentation" is given as the papers' word.
Prerequisites: Perceptrons, Neurons & Activation Functions; ML Problem Formulation, Baselines & Data Leakage; **add** Loss Functions (CE, MSE, Focal, Contrastive, Triplet). Helpful: K-Nearest Neighbors (KNN); Convolution, Pooling & Receptive Fields; Transfer Learning & Fine-Tuning: Reuse, Adapt, and Verify; Image Classification. All titles compared with navigation.js by script today.
Links out: those, plus Self-Supervised Vision overview, Mutual Information & Information Bottleneck, CLIP, SSL Pretext Tasks, Contrastive Learning, Barlow Twins & VICReg, Self-Distillation, Theoretical Foundations. No anchors for lessons of this batch.
Links in (for their owners): S2 to S10 for the ruler; overview section 6; Image Classification section 5; M2 and M5 for draws and searched baselines.

## 12. Claim ledger (all read 25 December 2026, through a reader that answers questions about the page's text; numbers to be compared with the page itself before they are printed)

| Claim | Source and place |
|---|---|
| Views should share only what the task needs; too much and too little both hurt; best strength in the middle for spatial distance and colour strength | Tian et al. 2020, arXiv 2005.10243, sections 1, 3.2 to 3.4, appendix C.2 |
| On coloured moving digits, what two views share decides which task works (digit error 16.8, 88.6, 57.9% when digit, background, position is shared; supervised 3.4) | same, section 4.1, table 4 |
| Stronger colour changes raise SimCLR (59.6 to 63.2) and lower supervised accuracy (77.0 to 75.7) | Chen et al. 2020, arXiv 2002.05709, section 3.2, table 1 |
| Rotation as a demand lowers rotation reading (61.1 to 43.3%); separate heads keep it (65.2%) | Xiao et al. 2020, arXiv 2008.05659, table 1 |
| An easy shared feature can suppress a harder one | Chen, Luo, Li 2020, arXiv 2011.02803, section 4 |
| Under stated conditions, agreement with high entropy keeps what the changes leave alone | von Kuegelgen et al. 2021, arXiv 2106.04619, theorem 4.4 (first half of the page read) |
| Strangers of the same class count as wrong answers ("false negatives") | Huynh et al. 2020, arXiv 2011.11765, section 1 |
| Layers cannot gain information, yet become easier to read; probes are linear so that fitting is convex | Alain and Bengio 2016, arXiv 1610.01644, sections 3.1, 3.2 |
| Control tasks: random output per word type; linear probe 97.2 against 71.2, one hidden layer 97.3 against 92.8 | Hewitt and Liang 2019, arXiv 1909.03368, section 2, table 1 |
| A probe shows that something can be read, not that the model uses it; low accuracy is not absence; random baselines | Belinkov 2021, arXiv 2102.12452, sections 4.1 to 4.3, 5 |
| Equal search for the supervised baseline shrinks reported gains; validation sets larger than the training set | Oliver et al. 2018, arXiv 1804.09170, sections 2, 4.1, 4.2, 4.6 |
| Test-set feedback and unequal set-ups in a neighbouring field | Musgrave et al. 2020, arXiv 2003.08505, sections 2.1, 2.3 |
| Scaling changes scores: SimSiam linear 38.1 to 69.2, MAE nearest neighbours 26.6 to 47.7 | Marks et al. 2024, arXiv 2407.12210, table S.2 |
| ImageNet score is a good guide for similar pictures, weak for others; no one method best | Ericsson et al. 2020, arXiv 2011.13377, sections 4.6, 5 |
| Fine-tuning ahead by 2 points on familiar data, behind by 7 on shifted data | Kumar et al. 2022, arXiv 2202.10054, tables 1, 2 |
| Effective rank; high rank is necessary, not sufficient; only for runs of one method | Garrido et al. 2022, arXiv 2210.02885, section 3.1 |
| Overview of evaluation protocols | Balestriero et al. 2023, arXiv 2304.12210, section 3.7 |
| Good representation makes later problems easier; evaluation is open | Torralba, Isola, Freeman, visionbook.mit.edu, sections 30.3, 30.4.1, 30.10 |
| `GroupShuffleSplit` test_size counts groups | scikit-learn 1.10 documentation |

Canonical treatments compared: the MIT book chapter and the Cookbook. Both treat views and evaluation; neither counts ceilings by merging nor gives a leak control for probes. Left out with a reason: MLP probes (one sentence; the control-task result says why not), detection and segmentation probes (S5b, S6), calibration (Image Classification), RankMe for choosing settings (S5), proof of the content/style theorem (S11).

## 13. Limits and open questions
- Drawn pictures, one small encoder, one loss. Colour families are readable from the mean colour alone, so "family" measures what training *destroys*, not what it learns. The page says so.
- The dial moves one change only. No general rule for strength follows.
- The twin score depends on the number of photographs (2,000); it is quoted with that number.
- For the design reviewer: (1) may the 60 trainings use the card in one call? (2) should `ssl_eval.py` move to a shared scratchpad place now, so that S2 to S10 copy one version? (3) does S5 accept the centred RankMe form?
- For the pilots, test buttons of tins 100 to 102 were scored; those tins are retired. Tin 103 used validation buttons, except the ring features, which were scored on its test buttons; it is retired too.

DESIGN READY

## Design review (25 December 2026, independent reviewer)

**APPROVED WITH CHANGES.** The question, world, merge table and controls are sound. `ssl_eval.py` is NOT final yet: changes R1 to R7 first. The experiment may be built now, but no final tin (1000 to 1009) is opened before R1 to R7 and changes 1 to 4 are in.

**Recomputed and correct:** ring distances 2 and 1, mean and product over all eight turns; every entry of the merge table; (sin s / s)^2; 90/s; first shared view at s = 65; 21,504 weights; practice ratio sqrt(1.3); all pilot means against the logs. The shipped ruler tests pass. Compared through a page reader: Tian table 4, Xiao table 1, SimCLR table 1, RankMe's definition. Not checked by me: Marks table S.2, Hewitt table 1, Oliver's sections, von Kuegelgen's theorem number, Kumar's tables. The author compares those with the page before printing.

### Experiment
1. **Speed or invariance?** In the pilot, dial 0 is still climbing on holes from 400 to 800 steps (linear 0.81 to 0.90, few labels 0.51 to 0.57). So "60 beats 0 on holes" may only mean "60 is faster". On the three tuning tins train dial 0 and 60 for 2,400 steps as well. If the gap closes, the sentence becomes "within 800 steps".
2. **Do not choose the steps by dial 60's score.** That tunes one arm of the main comparison. Freeze 800 steps for every setting.
3. **Settings 0, 30, 60, 90, 120, 180.** Section 4 rests on 90 (exact invariance merges from 65, training does not), and pilot numbers may not be printed.
4. **Budget does not add up.** From your own logs (9 to 19 ms a step) the supervised and fine-tuned search is about 300,000 steps, over an hour, not "about 10 minutes". Train each rate once for 2,400 steps and score it at 600, 1,200 and 2,400: about 173,000 steps. The finals add up to 192,000. Put these on the card too, several networks at once, in the same single queued call as the encoders; time one part first. If the whole still exceeds 20 minutes, cut draws equally in both arms, never tins.
5. **A hand-made rival for the twin task.** Holes has the ring feature and family the mean colour; twin has only weak floors. Add one rule fixed beforehand (for example hue angle of the disc, radius and hole spacing).
6. **Explain the coin toss by a prediction.** With one nearest neighbour, expected score = 1/2 + (share whose nearest labelled photograph is the same button)/2. The pilot's twin scores 0.27 and 0.35 give 0.635 and 0.67; measured 0.636 and 0.664. Show it: it turns a warning into something understood.
7. **Agreement only.** Extract these features in double precision too and compare. With features this close to equal, the scaled probe can be reading rounding (see R1). Print the loss in scientific notation, not 0.000.
8. Say that the settings of the supervised rival were chosen with labels of other tins, and that the final scores use none of them. Digits: rows of one writer lie on both sides inside the first file, because writers are not named; only the test file is free of this.

### Claims
9. "(sin s / s)^2 tells what training is rewarded for" is too strong. It is the agreement of the hue arrow only. The loss can also use other functions of the hue, for example the arrow of the doubled angle, with (sin 2s / 2s)^2. Write "one simple measure of what two views still share".
10. Exact merging needs two provisos: noise is left aside (with unbounded noise every photograph is a possible view of every button, and everything merges), and the chain needs buttons near the edges of both families (at 65 only the extreme hues meet).
11. "Three different answers" must match the result. Holes and family can share dial 60 in the pilot; the twin-finder cannot join them. Say that, if it holds.
12. Section 4 says training at 90 "still reads the family perfectly" before a probe is taught. Move it to section 6.

### Story and practice
13. Split section 5: "Build the ruler" and "What can fool it". It is two lessons' work under one heading. Ten sections are fine; sections 7 and 8 of the old numbering stay short.
14. The Self-Supervised Vision overview already tells "colour useless, so shape has to do the work" with drawn pictures and the same loss. One sentence and a link; section 6 is led by the dial, the twin task and the searched rival.
15. Practice 3: "penalty chosen on 2,000 labels" is answered by section 5(b). Replace that fault (for example: the training step chosen by test score). Keep the pool question.
16. Practice 4: in the 12-place ring the products at distance 0 and at distance 6 each separate all three kinds; 3 and 4 do not. The answer must accept the sum of squares, and section 2 should say that it separates the two rows as well.
17. Practice 5 needs starter data: ship a small key generator or let the reader extend `buttons.py`.

### The ruler, line by line
Correct as written: ridge solution, penalty scaling, closed-form leave-one-out with intercept, stronger penalty on ties, cosine vote, same draws for all encoders, labels only from the draw, entropy rank. Keep all function names.
- **R1. `standardise` keeps rounding as a feature.** I sent one constant input through a float32 layer in four batches: the outputs vary by up to 2.8e-5 of their mean and all 32 columns were kept, then scaled to size 1. Convert to float64 first, and drop a column when its spread is below 1e-6 of the root mean square of the whole table. Return or print the number dropped. Add this case as a test.
- **R2. `few_label_draws` assumes that the label belongs to the object.** With writers or speakers as groups and digits or words as labels it takes only each object's first row and fails (I ran it). It also always takes the first row, which in sound and video is the start of a recording. Per class: objects that have the class, `per_class` of them, then one random row of that object and class. If too few objects exist, raise an error that names the class. Test both cases.
- **R3. Shapes.** Every function takes a finite table (rows x features). Reject other shapes, NaN and unequal lengths with a clear message; now NaN silently becomes class 0. Sequences, patches and frames are pooled by the lesson, by one stated rule equal for all encoders, padding left out.
- **R4. Scaling.** `twin_score` scales inside, `linear_probe` and `knn_probe` do not. Add `scale=True` to all three; section 7 passes False where it needs raw features.
- **R5. Leave-one-out needs one row per object.** Say so in the docstring; with several rows of one object, `val` is required.
- **R6. Memory.** `knn_probe` and `twin_score` build the full similarity table (800 MB at 10,000 rows). Work in blocks of 1,000 rows. `knn_probe` must refuse k larger than the number of labelled rows.
- **R7. `interval`.** The percentile bootstrap covers 90%, not 95%, with ten seeds (4,000 simulated sets); the t interval covers 95%. Use mean +/- t(0.975, n-1) s / sqrt(n) for paired differences, show every seed, and say that it assumes roughly bell-shaped differences.
- **Final when:** R1 to R7 are in the shared copy, the old and new tests pass, and this reviewer has read the difference. Then its checksum goes into sm-terms.md. Until then others may pilot with it, but print no numbers from it.

### Open questions decided
(1) The card: yes, one queued call. (2) One shared copy: yes, `sm-shared/ssl_eval.py`; the author edits only that one. (3) Rank: **centred, for the whole module.** The probe has an intercept, so a shared offset does not matter to it, yet it changes the uncentred number: a round cloud in 8 dimensions reads 7.99, and 3.58 after adding 5 to every feature; centred it stays 7.99. It also agrees with S5's covariance. Call it "effective rank (centred)", never "RankMe": the paper's formula mentions no centring and is applied to the loss-side embeddings. Always name the layer (h or z) and the number of rows, use the same number in a comparison, and at least 10 times as many rows as features. (4) Prerequisite Loss Functions: yes.

## Design review, ruler round 2 (25 December 2026): RULER FINAL
R1 to R7 are done. I read the difference line by line and ran the author's new tests, the old tests (with `scale=False`, the old behaviour) and my own; all pass. Checksums and limits are in sm-terms.md.
- Cut-off 1e-5: accepted. Real columns 100,000 times weaker than the others survive; only a table with one giant column loses a weak real one. The dropped count makes that visible.
- Cosines rounded to 12 decimals: accepted. Exact answers down to a spread of 1e-5, about the level where the module calls differences rounding.
- `twin_score` asking only rows with a partner: right; anything else mixes the score with the share of lonely objects.
- Ridge weights without the division: the same formula, safer at singular value 0.
- Leave-one-out with repeated objects stays a documented rule. The function is not given objects, and equal rows would be an unreliable sign. In my trial with five rows per object the cost was small (0.559 against 0.581 with validation rows).

**For section 7 (new, needed before it is written).** On two fresh tins (300, 301; 400 steps, dial 60) agreement-only training ended at a loss of exactly 0, yet h was not collapsed: spread 0.18 and 0.22, rank 13.1 and 12.6, no column dropped, the same holes score in single and double precision (0.608, 0.565). So the collapse is in z. My earlier worry about rounding does not apply to h here. Report spread and rank for BOTH h and z, and write "the loss-side output collapsed; the layer below kept much of its spread". "A scaled probe reads traces" would mislead. Also check why the loss is exactly 0: the projector starts with a ReLU, and if every h is negative there, its output is constant and no gradient flows. If so, say it, or show a second projector without that dead end, before calling this the typical collapse.

## 14. Stage 2 (author): how each change of the design review is settled
Written 25 December 2026, before the tuning results were read, except where a line says otherwise.

| Change | Settled |
|---|---|
| 1 speed or invariance | `trainings.py tune` trains reach 0 and 60 for 800 and for 2,400 steps on tins 200 to 202. Rule fixed beforehand: if at 2,400 steps the gap on holes with few labels is under half of the gap at 800, every sentence says "within 800 steps"; otherwise the 2,400-step numbers are named beside the claim, as tuning numbers |
| 2 steps | 800 for every reach |
| 3 settings | 0, 30, 60, 90, 120, 180 |
| 4 budget | networks trained side by side on the card; each rate trained once and scored at 600, 1,200 and 2,400 steps, both arms alike. Choice rule: highest mean over 3 tins x 2 draws of validation score, for each arm and each number of labels. If the best rate or step lies at an edge, both arms get the next value too |
| 5 rival for the twin | `rules.description`: hue as an arrow, strength of colour, radius, distance of the holes, two or four (6 numbers). Written and looked at on tins 200 to 202 only: twin 0.64 to 0.67 there on the labelled rows |
| 6 coin forecast | `score.coin_toss` prints (1 + p) / 2 beside the score; lab 3 shows p; section 6 derives it |
| 7 agreement only | loss in scientific notation; h in single and double precision |
| ruler round 2, h and z | spread and rank for h and z of both; two heads: the usual ReLU, and a leaky ReLU (slope 0.1) that has no dead end. `test_a_dead_relu_stops_learning` shows the reason: if h is negative everywhere the head is constant and its slope is exactly 0 |
| 8 whose labels | said in section 7 and in data-provenance.md; writers in section 9 |
| 9 one simple measure | wording in section 4 |
| 10 provisos | noise and the chain of extreme buttons, section 4 |
| 11 three answers | sentence written from the final table |
| 12 "still reads the family at 90" | only in section 7 |
| 13 split | ten sections: ruler (5), what fools it (6) |
| 14 overview | one sentence and link in section 7; the section is led by the dial, the twin and the searched rival |
| 15 practice 3 | step chosen by test score; pool question kept; one harmless line added |
| 16 practice 4 | distances 0 and 6 each accepted; the sum of squares stands in the table of section 2 |
| 17 practice 5 | `keys.py` ships |
| 18 | The numbered list of the design review above ends at 17. The coordinator's message for stage 2 speaks of changes 1 to 18; no text of a change 18 was found in this file, so nothing can be marked as settled under that number (line added 25 December after LESSON READY) |

**Digits (ran 25 December, 10 trainings).** The design expected pixels to win with all labels and views with few. On the 13 other writers pixels win or draw in every column; the half turn costs 6 points on 6 against 9 and nothing on ten digits. The section is told that way.

**Papers compared with their text** (PDF, text extracted here): Marks table S.2 (SimSiam LP 38.1, with batch norm 69.2; MAE kNN 26.6, normalised 47.7), Hewitt table 1 (97.2 / 71.2, 97.3 / 92.8), Kumar tables 1 and 2 (85.1 / 82.9, 59.3 / 66.2), Oliver sections 4.2 and 4.6 (34.85 to 12.36 against 20.26 to 16.37). Through a page reader: von Kuegelgen theorem 4.4.

## 15. Tuning results and the frozen plan (25 December, 17:02, before tins 1000 to 1009 were opened)

**Round 1** (three rates, up to 2,400 steps, 8 and 32 labels): best values at the edge of the grid. **Round 2** (five rates .0003 to .03, up to 4,800 steps, 8 labels; both arms alike): labels only .881 at (.0003, 4,800), tuned .864 at (.003, 2,400). The first is again at an edge, but .873 to .881 for twice the steps: not widened further. This can only make the rival look slightly too weak. The case of 32 labels was dropped: every setting stands at .95 to .99, no room for a difference. The same setting gave other scores in the two rounds (.78 and .66 for rate .01): the random changes come from one generator for all networks side by side, so a different grid is a different draw. Validation scores of single settings are noisy.

**800 or 2,400 steps** (holes, 8 labels, reach 60 minus reach 0, tins 200 / 201 / 202): .135 / .085 / .359, mean .193; at 2,400 steps .064 / .004 / .345, mean .138. Over half of the gap remains, but only because tin 202 with reach 0 never learned holes (.50); in the two others it nearly closes. So three tins cannot settle change 1. Both step counts are therefore run on all ten final tins (`trainings.py longer`), and the page states both.

**Agreement only**: usual head exactly 0 on 2 of 3 tins (steps 28 and 5), leaky head never.

**Frozen for tins 1000 to 1009**
- Trainings as in `trainings.py final` and `longer`; `chosen.json` as written by `tune`; one training for each tin and setting.
- Three questions, t interval of ten paired differences, 800 steps: (a) holes few, 60 minus 0, expected over .10; (b) family few, 60 minus 180, expected over .10; (c) twin, 0 minus 60, expected over .05. An interval with 0 inside is "not settled".
- (a) again at 2,400 steps. If its interval holds 0, or its mean is under half of the 800-step mean, the page says that views bought speed here and not a final difference.
- Section 7's rival: probe, labels only (first try .001, 300 steps; searched), tuned, ring waves; first two draws of 8 labels. No claim that views save labels unless probe or tuned beats the searched rival with an interval above 0.
- Failed: .55 or lower, counted.
- Section 8: spread and rank of h and z, untrained beside them, seeds with exactly 0 counted.
- All rows are shown, also the hand-made ones.

## 16. Results on tins 1000 to 1009 and what the page says
Full tables: `public/learn-code/ssl-views/score.stdout.txt`.

- (a) +.270 [.191, .350], (b) +.430 [.378, .483], (c) +.155 [.115, .195]: all three over their thresholds. 8 of 10 encoders at dial 0 guess on holes, 1 of 10 at 60.
- (a) at 2,400 steps: +.331 [.285, .377]. The gap does not close, so the page does not call it speed. **Change 1 settled**: no "within 800 steps" proviso, both lengths named. The learning rate falls to 0 over each length, so only the ends are compared.
- At 90 the family is still read (.999), at 120 .908, at 180 .569 with 8 labels a kind and .894 with 2,000 photographs.
- Hand-made features win: ring waves .922, description .987 for holes and .663 for the twin.
- Rival: probe .798, labels only .643 at first try and .812 searched, tuned .812. Probe minus searched -.015 [-.077, +.047]. No claim that views save labels.
- Coin toss: .657 by photograph (forecast .648) and .506 by button at dial 0.
- Agreement only: exactly 0 in 8 of 10 with the usual ReLU in the head, never with the leaky one. All 32 features of h move in every training, because h leaves the encoder without a ReLU; at most 2 of them are ever positive in the usual arm. Colour with few labels: +.004 [-.007, +.015] usual, -.087 [-.136, -.037] leaky. This is not S5's pattern (there h comes out of a ReLU and a leaky unit saves it), so the page calls the behaviour of h no law and names the unit ("SSL round 4").
