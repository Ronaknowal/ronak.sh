# Contrastive Learning (SimCLR, MoCo, InfoNCE Loss): stage 1 design

Status: **DESIGN READY, 25 December 2026.** Nothing built: no lesson file, lab, public program or manifest entry. Row S3, short name `contrastive`, port 7603, build folder `dist-contrastive`, CSS prefix `sslc-`. Title kept: it names what is taught. Author record, not an independent review.
Pilot code and logs: `<scratchpad>/contrastive/`: `socks.py` (world), `exact.py`, `exact2.py` (exact line-ups), `fast2.py` (one seed, processor), `many.py` (several seeds side by side, card), `digits.py`. Every number below comes from a **tuning seed** (100 to 103) and may not be printed on the page.

## 1. Question and answer

**Question.** The only exercise is "find your partner among strangers". Why does that teach a network anything, and what are the strangers for?

**Answer in plain words.** To pick the partner out of a crowd, the network must notice what the two views share and the strangers do not have. The strangers therefore decide what is worth noticing. Too few, and one easy clue is enough. Some of them are not strangers at all, and pushing them away does harm.

**Opening (plain visible paragraph).** The washing is done and four hundred socks lie in a pile. Nobody tells you what a stripe is, or that there are twenty-four designs. You only have to put each sock with its partner. If the pile holds two pairs, one red and one blue, you look at the colour and are finished; you never notice the stripes. If it holds two hundred pairs, colour still leaves you with some sixty socks, and you start to look at stripes, dots, and how wide the stripes are. Same rule, same socks, and a very different pair of eyes at the end. A network can be trained in this way without a single label. How large must the pile be? And what happens when two pairs in it are exactly alike?

Answered in sections 3 and 5 and in one plain sentence near the end.

**Outcomes.** The reader can
1. compute the loss of one line-up by hand and say what it asks;
2. derive why the best score is a ratio of probabilities, and state what log(number of candidates) minus the loss does and does not say about shared information, with its two conditions;
3. say which strangers push, and how hard, at a given temperature;
4. count the false negatives to expect in a batch, and measure what they cost with a fair control;
5. trace SimCLR from two photographs to a loss with shapes, and say which layer to keep and why;
6. explain what a list of old keys buys, why it needs a slow encoder, and recognise the failure in the training log;
7. tell complete from dimensional collapse and measure agreement and evenness beside a probe.

## 2. Story, section by section

| # | Section | What it adds, and why it is needed now | Bridge to the next |
|---|---|---|---|
| 1 | Find the partner | Two photographs of one pair of socks: two views, a **positive** pair. The others in the line-up: **negatives**. One line-up traced: five similarities, shares, loss. Only a reminder of the formula (Loss Functions) and then the new question: what is the *best* score one could give? | We have a loss. What does a low loss prove? |
| 2 | What the score can prove | Best score = how much likelier this sock is as the partner than as a passer-by (derived in four lines). A drawer small enough to compute everything: 24 designs, true shared information known. log(candidates) - loss is a **lower** bound; it cannot pass log(candidates), although the truth can. A timid and an over-sure scorer only lose. Lab 1. Break it: remove the look-alikes from the strangers and the "bound" passes the truth. One batch is not the average. | So more strangers let the score say more. Do they also teach more? |
| 3 | One stranger teaches one clue | Main experiment 1: same photographs, same batch, same steps, only the number of strangers per row changes. With one stranger the loss is almost 0, colour is read as well as ever, the pattern hardly better than from raw pixels. Reason: the push is the share of the wrong answers. | With many strangers, do all of them push? |
| 4 | Who pushes? | The gradient: stranger j pushes by its share divided by tau. *Effective number of strangers.* Same five socks at three temperatures by hand. Lab 2. Experiment 2: tau. Small tau: only the nearest matter. Large tau: everyone pushes alike and fine differences do not count. | The nearest stranger is often a sock of the same design. |
| 5 | Strangers that are not strangers | **False negatives.** Expected number = strangers x share of the design. Experiment 3: leave out same-design strangers with the labels in hand (an *oracle*, not a method) against leaving out equally many at random. Why nobody can do this without labels, and what is tried instead. | We have all parts. Put a real method together. |
| 6 | SimCLR, whole | From 128 socks to 256 photographs to h to z to a 256 x 256 table to one number, with shapes. The **projector**: the loss works on z, we keep h. What each layer still knows: design, and the light in the photograph. Experiment 4: no head, linear head, head with a hidden layer. Batch: more strangers in the paper means more memory. | A row needs strangers, not a batch of them. Could we keep yesterday's? |
| 7 | MoCo: a list of old keys | Queue, traced with four places. Keys grow old while the encoder moves: compare a key with what the encoder would say now. The slow encoder, xi <- m xi + (1 - m) theta. Experiment 5: list of 32 against 1,024; m = 0, 0.9, 0.99, 0.999. With m = 0 the loss sits at ln 1025 and every output is the same. | A loss that stands still, all outputs equal. What do we call that, and how do we see it early? |
| 8 | Agree, and spread out (marked "full route") | The loss for very many strangers splits in two: **agreement** and **evenness**. Vocabulary: *complete collapse* (all outputs equal), *dimensional collapse* (outputs use few directions). What the strangers prevent and what they do not promise. A better score is not a better representation. | Use it. |
| 9 | Run it on something real, and compare fairly | Handwritten digits, short: the same method, and the best temperature is a different one. Checklist for reading a paper's table (same steps, tau searched, which layer, which probe). What later methods kept; one plain sentence that answers the opening. | Practice |
| - | Practice, further learning, references, readiness | | |

First pass: 1, section 2 without the derivation box, 3, 4, 5, 6, first half of 7, 9; practice 1 to 3. The KL form of the bound and section 8 are deeper and say so in their first line. Nothing on the short route uses them.

**Why not SimCLR first?** Each part of SimCLR answers a need found in 3 to 5. A list of parts first would have to be believed.

## 3. Overlaps

| Idea | Taught there | Reminded here | New here |
|---|---|---|---|
| Cosine, softmax over candidates, tau in a trace, loss at start = log(candidates), the N x N table, SimCLR's mask, floor log 2 with a doubled partner | Loss Functions, InfoNCE section | three sentences and one trace with other numbers | the best possible scorer; who pushes, as an effective number; measured effects on features |
| log K cap, one minibatch is a random estimate, McAllester and Stratos | Mutual Information, section 9 (sampling, one case) | one paragraph, link | the whole curve computed exactly; what exactly is missing (a KL distance); the changed stranger law |
| Batch as an exam in both directions, learned scale, memory of large batches | CLIP | link; one sentence that images and texts are its two views | strangers varied while the batch stays fixed; the list instead of the batch |
| Views as claims; ceilings; the ruler; invariance | SSL Augmentations (S1) | one paragraph, link, its program copied | nothing |
| Agreement only, loss 0 | S1, section 7 | one sentence, link | names for the two collapses |
| A solved exam stops teaching | SSL Pretext Tasks (S2) | one sentence, link | here the exam can be made harder by adding strangers |
| Colour histogram as the easy clue; "colour useless, so shape works"; rotation read before and after the head | Self-Supervised Vision overview | one sentence, link. **Not retold.** Our colour stays useful and allowed; it is only not enough | the easy clue seen through the number of strangers |
| Hard negatives, push = share / tau | Sentence Transformers lesson | link | the effective number, the sweep |
| Slow copy as target | RL representation (CURL), DQN | one sentence | keys of different ages in one row |
| Decorrelation, rank, dimensional collapse and cures | S5 | the two words, one sentence each | - |
| Stop-gradient, slow teacher without negatives | S5b | one closing sentence | - |
| Sigmoid loss for pairs | Vision-language lesson | link | - |
| Proofs about what is learned | S11 | one sentence | - |

**Prerequisites** (exact titles): Loss Functions (CE, MSE, Focal, Contrastive, Triplet); SSL Augmentations, Invariance & Representation Evaluation. **Helpful:** Mutual Information & Information Bottleneck; Self-Supervised Vision: An Overview (MAE, DINO, SimCLR, CLIP); SSL Pretext Tasks & Historical Methods (Jigsaw, Rotation, Colorization); Transfer Learning & Fine-Tuning: Reuse, Adapt, and Verify. All compared with navigation.js by script today.

## 4. Derivations and hand traces

Notation: N_neg strangers, so N_neg + 1 candidates. Papers on information write K for the number of candidates; MoCo writes K for the length of its list. Said once, then only N_neg.

**The loss of one line-up.** Partner 0.8, strangers 0.7, 0.5, 0.1, -0.4 (checked by program):

| tau | shares: partner, then strangers | loss | strangers' share of the push | effective strangers | pull on partner (1 - p)/tau |
|---|---|---:|---|---:|---:|
| 1 | .290 .263 .215 .144 .087 | 1.236 | .370 .303 .203 .123 | 3.71 | 0.71 |
| 0.2 | .537 .326 .120 .016 .001 | 0.622 | .703 .259 .035 .003 | 2.08 | 2.32 |
| 0.05 | - | 0.129 | - | 1.09 | 2.42 |

Effective strangers = 1 / sum of squared shares of the push. All push alike: N_neg. One pushes: 1. (Known elsewhere as effective sample size.)
Gradient: with p_j the softmax share, dL/d sim_j = p_j / tau for a stranger, -(1 - p_+)/tau for the partner. The strangers' pushes add up to the partner's pull. Sim is treated as free here; the step through normalisation is left to Loss Functions.

**Best scorer (section 2).** One candidate was drawn as partner, p(y|x); the others independently from the crowd, p(y). The place of the partner is equally likely everywhere. Then P(place i | line-up) is proportional to p(y_i|x)/p(y_i): all common factors cancel. So the best score is sim/tau = log[p(y|x)/p(y)] + anything that depends on x only. *Conditions: strangers independent, drawn from the crowd of partners, exactly one partner.*

**What the loss can prove (deeper box).** With r = p(y|x)/p(y) and the best scorer, loss L*:
log(N_neg+1) - L* = E[log r_partner] - E[log mean_i r_i] = I(x;y) - KL(line-up that contains a partner || line-up of strangers only) <= I(x;y).
Second step: mean_i r_i is exactly the ratio of those two line-up laws. Any other scorer has a larger loss, because cross-entropy is smallest at the true posterior. The loss is not negative, so the left side is also at most log(N_neg+1). Checked by brute force (3 designs, error 0.2, 3 candidates): 0.41596 both ways, with I = 0.66303; 200 random scorers all worse.
Plain reading: *the missing part is how easily one could tell that a partner is present at all.*
The first line is standard; I have not found the second written in this form in the sources read. It is our own short derivation and the page says so.

**The drawer, exactly.** 24 designs, equally common. The partner shows the same design with probability 1 - e, else one of the other 23. Bits.

| Candidates | cap | e = 0: truth 4.585 | e = 0.1: truth 3.664 | same, over-sure scorer (ratio 2,000; right is 207) | timid (ratio 5) | look-alikes removed from the strangers |
|---:|---:|---:|---:|---:|---:|---:|
| 2 | 1 | .958 | .829 | - | - | .894 |
| 8 | 3 | 2.723 | 2.289 | - | - | - |
| 64 | 6 | 4.297 | 3.446 | - | - | **5.055** |
| 256 | 8 | 4.519 | 3.611 | - | - | **6.158** |
| 4,096 | 12 | 4.581 | 3.660 | 3.469 | 1.866 | **6.860** |

(All cells are in the log of `exact.py`; the page prints them from the program.) Three readings: a high cap does not mean a high value; a wrong scorer never helps; after the change of strangers the number passes the truth, so it is no longer a bound.
With e = 0 the loss itself has a floor: E log2(1 + n), n ~ Bin(N_neg, 1/24): the look-alikes keep it up for ever.
**One batch.** 64 socks, all others as strangers: mean 3.440, middle 90% from 2.97 to 3.89; 22% of the batches exceed the truth. 256: 35%. With 8: none. The *average* is a lower bound, one batch is not.

**Counting look-alikes.** Expected number = N_neg x share of the class. Socks: 254/24 = 10.6 per row. SimCLR, 4,096 pictures, 8,190 strangers, 1,000 equal classes: 8.2, and P(none) = 0.0003. MoCo's list of 65,536: 65.5. A class is not the only sense of "alike"; say so.

**Age of keys (section 7).** A list of 1,024 filled 32 at a time holds keys up to 32 steps old. After 32 steps the share of the slow encoder that is still from before is m^32: 0 for m = 0, 0.03 for 0.9, 0.72 for 0.99, 0.97 for 0.999. (Weights, not outputs.)

**Two forces (section 8).** L - log N_neg = -E[sim_partner]/tau + E_x log[ e^{sim_partner/tau}/N_neg + mean of e^{sim_j/tau} ] and, as N_neg grows, the second part tends to E_x log E_y e^{sim/tau} (Wang and Isola, theorem 1; error of order N_neg^(-1/2); fixed tau, unit length). First part: partners agree. Second: smallest when outputs lie evenly on the sphere. Measures: agreement E|z1 - z2|^2; evenness log E exp(-2|z - z'|^2). By hand: all equal gives 0 and 0; two opposite points -8; four points on a circle -4.40; an even cloud in 32 dimensions about -3.75. So small sets of points can score below an even cloud: compare only equal numbers of rows and equal dimensions.

## 5. World: the sock drawer (new)

Drawn photographs, 16 x 16 in colour. Design = 6 colours x 4 patterns (plain, narrow stripes, wide stripes, dots) = 24. Every pair has its own shade, fading, length and perhaps a light toe. Every photograph has its own place (1.5 pixels), pattern phase, brightness (35%), colour cast (25%) and noise. No green. In drawings the colour is written beside the sock.
Two pairs of one design are the false negatives, which happens in real drawers: nothing has to be invented for section 5.
Splits by pair: 3,000 pairs x 10 photographs, no labels, pretraining; 1,200 others for the probe (5 or 50 per design); 1,500 others for the test. Neighbours use buttons (S1) and prints (S2).
Encoder 768-256-64 (h), projector 64-64-32 (z), 213,312 weights in the encoder; AdamW 0.001, cosine; 128 pairs, 1,500 steps, tau 0.1.
**Real data:** scikit-learn's handwritten digits (8 x 8). S1 uses the larger version of the same collection for another question; if the reviewer finds this one time too many, section 9 loses the part and nothing else depends on it.

## 6. Pilot numbers

Two readers were used: scaled ridge (`many.py`, close to the shared ruler, tuning seeds together) and logistic regression (`fast.py`, single seeds). The order of the arms is the same. Share right for design (chance 0.042).

**Ridge, mean over seeds 100 to 103, 1,500 steps.**

| Arm | 5 labels per design | 50 | pattern, 50 | colour, 50 | loss |
|---|---:|---:|---:|---:|---:|
| raw pixels | .172 | .307 | - | - | - |
| untrained | .225 | .255 | .52 | .56 | - |
| 1 stranger | .370 | .417 | .54 | .84 | .016 |
| 254 strangers | .566 | .675 | .88 | .86 | .68 |
| look-alikes left out (oracle) | .713 | .775 | .94 | .89 | .18 |
| supervised on the 5 labels, rate 0.001 | .543 (own answers .649) | .613 | .89 | .81 | |

**Logistic regression, 50 labels per design; seed 100 / seed 101.**

| Question | Result |
|---|---|
| Strangers 1, 4, 16, 64, 254 | .509 .531 .765 .841 .825 / .539 - .677 - .861. Pattern .56, .61, .82, .92, .92 |
| Only slower? 1 stranger, 6,000 steps (seed 101) | .591, pattern .66. Four times the steps do not close the gap. Learning rates 0.0003 to 0.01 with one stranger: .51 to .55; with 254: .81 to .86 |
| tau .03, .07, .1, .2, .5, 1 (seed 100) | .837 .853 .825 .700 .611 .533; seed 101: .05 .871, .1 .861, 1 .590 |
| Look-alikes out / as many at random | .949 / .868; .931 / .886; plain .825, .861 |
| Head: none, linear, hidden layer | .595 .889 .825 / .636 .895 .861 |
| Light of the photograph read from h / from z (R squared, seed 101) | plain .65 / .06; no head .31 (h is z); linear .60 / .07 |
| Agreement only | loss .000, agreement and evenness 0, design .126 (untrained .287) |
| Supervised, 5 and 50 labels (seed 101), own answers | .677, .963 |

**List of old keys (ridge, seeds 100 to 102, batch 32, 8,000 steps, one direction).**

| Arm | design, 50 labels (three seeds) | loss |
|---|---|---:|
| batch only, 31 strangers, gradient through both sides | .541 (.47 .54 .61) | .16 |
| same, no gradient through the keys | .458 (.46 .46 .45) | .23 |
| list 32, m 0.99 | .465 (.47 .47 .46) | .23 |
| list 1,024, m 0.99 | **.670** (.70 .70 .61) | 1.72 |
| list 1,024, m 0.9 | .208 (.14 .25 .23) | 5.00 |
| list 1,024, m 0 | .103 (.10 .12 .09) | 6.932 = ln 1025 |

At 2,500 steps the list made **no** difference (.525 against .519, seed 100): nothing had got past colour yet. The claim is therefore tied to 8,000 steps, and the page shows both lengths. Rate 0.003 did not help either arm.

**Digits (logistic regression, 200 validation pictures, seeds 100 to 102; 1 / 5 / 20 labels per digit).** Pixels .63 .82 .88; untrained .50 .66 .79; tau .1: .67 .89 .92; tau .5: **.75 .93 .95**; tau 1: .76 .90 .94; oracle tau .5: .86 .96 .97; supervised, unsearched: .65 .87 .93.

**What the pilots changed in the plan**
1. The usual sentence "a head with a hidden layer is best" does **not** hold here: linear is level or ahead. The page says that a head helps, that the paper found the hidden layer better by 3 points at its scale, and that ours does not repeat this.
2. No claim that contrastive pretraining saves labels in the sock world: a small supervised network on the same five labels is about level. On digits it may; both are searched before anything is said.
3. The oracle's gain partly comes from having fewer strangers, hence the random control.
4. "Small tau is best" is false as a rule: socks like 0.05 to 0.1, digits about 0.5.

## 7. Experiment plan, fixed before the final runs

**Tuning drawers** 110 to 112 (100 to 103 are used up). Learning rate {0.0003, 0.001, 0.003, 0.01} for every arm of a comparison, 1,500 steps for all batch arms, 8,000 for all list arms; if a best value lies at an edge, extend all arms alike. tau for each head and for the list {0.05, 0.1, 0.2, 0.5}, because the best tau may differ (it does in MoCo v2). Supervised: rate x steps {500, 1,000, 2,000}, equal effort. Choices are made on validation pairs, never on test pairs.
**Final drawers** 1000 to 1009: one drawer and one start each, opened once.
**Scores:** the shared `ssl_eval.py`, unchanged (final checksum in sm-terms.md): scaled ridge, penalty by validation, 5 and 50 labels per design. Design is the main score; colour, pattern and light explain it. The layer is named in every number.
**Intervals:** 95% t interval of paired differences over ten drawers, every drawer shown. Lower end near 0: "not settled".

| # | Comparison | Everything that differs | Written beforehand | What could come out otherwise |
|---|---|---|---|---|
| E1 | 1, 4, 16, 64, 254 strangers per row | only which columns of the same table are used; photographs, batch, steps equal | design (50 labels), 254 - 1: lower end above 0.10; pattern: above 0.15; colour: inside +-0.05 | colour also gains; the gap closes with 6,000 steps for the one-stranger arm (this arm is run) |
| E2 | tau 0.03, 0.05, 0.1, 0.2, 0.5, 1 | tau only; tau 1 also with 6,000 steps | 0.1 - 1: lower end above 0.05 | the gap is only speed; then the sentence is about speed |
| E3 | look-alikes out, as many out at random, none out | which strangers are left; the count is equal between the first two | out - random: lower end above 0.05 | random already gives the gain |
| E4 | no head, linear, hidden layer | the head; without a head the loss acts on 64 numbers instead of 32 (also run with a last layer of 32) | hidden layer - none: above 0.05. Linear against hidden: **no direction predicted** | - |
| E5 | list 32 and 1,024; m 0, 0.9, 0.99, 0.999; batch only with and without gradient through the keys | list length; m; the first arm also has twice the gradient, so it is not the control | 1,024 - 32 at m 0.99: lower end above 0.05; m = 0: loss within 0.01 of ln 1025 in at least 8 of 10 | short lists catch up; m = 0 survives in some drawers: counted, not dropped |
| E6 | digits: tau 0.1, 0.5; oracle; supervised, searched; pixels; untrained; 1 and 5 labels | - | tau 0.5 - 0.1 above 0 | either sign is reported |

Six questions, said on the page; E1, E3 and E5 are the main ones. Floors: chance, raw pixels, untrained. Ceiling: supervised with 50 labels.
Extra record in E5: cosine between a stored key and the key the slow encoder would give now, by age. Not piloted yet.
Digits: rows 0 to 1199 as pool and probe labels, 1200 to 1399 for choices, 1400 to 1796 opened once, over ten starts. The file does not name writers, so writers may be on both sides: said on the page. The interval is over starts, not over collections.
**Budget.** The card trained 4 drawers at once in 18 s (1,500 steps) and 3 in about 72 s (8,000 steps, list). Finals: about 17 short arms and 7 long ones at ten drawers, my estimate 20 to 25 minutes in three queued calls, tuning about 8 more. That is above the 20 minutes of the rules; see question 1. All arms on the same device. The published program trains one drawer on the processor (15 to 25 s an arm here).

## 8. Drawings

Dark and amber house style, no green, colours of socks named in words.
1. The pile: one sock, its partner, and the same sock before two pairs and before many.
2. One line-up: five socks with similarity, share as bar length, loss below. Numbers of section 4.
3. The curve: candidates on a doubling axis, bits upwards; the cap, the truth, the best scorer, and the line that passes the truth after the change of strangers.
4. Result E1: three small panels (design, pattern, colour) over the number of strangers, ten dots each, floors as labelled lines.
5. Push: four strangers, arrow length = share, at three temperatures, with the effective number.
6. A 6 x 6 corner of the batch table: partner cells, own cells struck out, look-alikes marked by a sign, not only a colour.
7. SimCLR with real shapes, h marked "kept", z marked "only for the loss"; below it what each still knows.
8. The list: four places, the oldest leaves, age written on every key; slow encoder beside it.
9. Four small clouds on a circle: agree and spread, spread without agreement, complete collapse, all on one line; with the two measures.

## 9. Labs (each shows its result at once, no question before it)

1. **How much can the score prove?** Candidates (2 to 4,096), scorer's ratio, strangers "as they come" or "look-alikes removed". Shows cap, truth, value. Opens at 64 candidates, where the value is well below the truth. Exact numbers, no sampling. One click breaks the bound.
2. **Who pushes?** tau slider and one stranger that can be dragged closer. Shares, arrows, effective number. Edge states: stranger equal to the partner (loss floor ln 2 for small tau), all strangers alike (effective number 4).
3. **Old keys.** List length and m; the encoder is one angle that turns by a fixed step. Shows the keys' angles and how far old keys are off. *Labelled as a picture of ageing, not a trained network.* The null case is an encoder that stands still: then nothing ages and m does not matter.

## 10. Code

`lineup.py` (exact line-ups, NumPy), `socks.py` (world), `contrast.py` (SimCLR and the list, PyTorch, one drawer), `ssl_eval.py` (shared, unchanged). On the page: the loss in about 12 lines with shape comments; the list step in the order of the paper's algorithm 1: query, keys, loss, step, slow encoder, enqueue.
**A real bug for the page:** writing new keys into the list in place before `backward()` changes numbers that autograd still needs. PyTorch stops with "modified by an inplace operation". Happened in the pilot. Cure: use a copy of the list in the product.
Checks beside the code: loss with all outputs equal is ln(N_neg + 1); partner never masked; gradient of the keys is none.
Library route: `lightly.loss.NTXentLoss(temperature=0.5, memory_bank_size=0)`; note the default 0.5, and that its default does not collect strangers from other cards. Not installed here: shown as documentation, not as a run.

## 11. Practice (setups not in the body, answers nowhere else)

1. *Core, by hand.* A drawer with 6 equally common designs, the partner always of the same design, 4 candidates. Lowest possible loss, what it proves, the cap, the truth. (0.467 bits, 1.533, 2, 2.585.)
2. *Core, by hand.* Partner 0.9, strangers 0.6, 0.55, 0.2, 0; tau 0.1 and 0.5. Loss (0.078, 0.899), effective strangers (1.94, 3.34). Then: the second stranger turns out to be a look-alike. What does each tau do to it?
3. *Core, diagnosis.* Three training logs, named only by numbers: (a) loss 5.545 for 256 candidates from step 200 on; (b) loss 0.01 after 100 steps, probe no better than pixels; (c) loss still falling, probe falling. Give a cause for each and one measurement that would tell it from a second cause. No single answer for (c).
4. *Code.* A list of keys with three faults planted (wrap-around when the list is not a multiple of the batch, the current key counted twice, slow encoder in the optimiser). Tests are given and fail.
5. *Main task.* Correct for look-alikes without labels: the estimator of Chuang et al. with a known share 1/24, against the two controls of E3, on new drawers. Then with a wrong share. Success is a table with intervals, not a gain. **To be run by the author in stage 2 before it is set.**

## 12. Symbols and links

From sm-terms.md: x, x^(1), x^(2), t ~ T, f, h, g, z, xi, m, sg[.], tau, B, N_neg, linear probe, collapse words, effective rank only by link. **New, proposed:**

| Symbol or word | Meaning and limits |
|---|---|
| *line-up*, *partner*, *stranger*, *look-alike* | plain words for candidates, positive, negative, false negative; the papers' word is given once |
| e | in the exact drawer only: probability that the partner shows another design (printed as epsilon if the reviewer prefers) |
| r | in the bound only: p(y given x) / p(y). Not a reward |
| L* | loss of the best scorer |
| *effective strangers* | 1 / sum of squared shares of the push |
| *agreement*, *evenness* | the papers' alignment and uniformity; always with the layer z and the number of rows |
| *list of keys* | MoCo's queue; its length is written out, never K |

**For S5, S5b, S9, S11:** collapse is defined here in one sentence each (complete: all outputs equal; dimensional: few directions) and never as "the loss is low". The head is g, h is kept, z is what the loss sees.
**Links out:** the prerequisites, CLIP, Barlow Twins & VICReg, Self-Distillation, JEPA, Theoretical Foundations, Sentence Transformers. No anchors into lessons of this batch.
**Links in (for their owners):** Mutual Information section 9; Loss Functions, InfoNCE section; CLIP; overview, section 3; S1 where it defers the loss.

## 13. Topic note

One entry, 10 September 2026: "Separate the population InfoNCE bound from a trained minibatch score". **Adapted, all points kept.** Posterior from one conditional partner and independent strangers: section 2. Exact finite law, several line-up sizes, right and mismatched scorer, changed strangers, minibatch spread: table and lab 1. Cap on the estimate against the truth: first reading of the table. Look-alikes in the method's own sampling: sections 4, 5. Trained representation judged apart from the loss: E1 to E6. **Changed:** 24 designs instead of the binary noisy channel. A binary channel shares at most 1 bit, so the cap log(candidates) is never what limits the score from two candidates on, and the main point could not be seen. The note file is not edited in stage 1; its status belongs to stage 2.

## 14. Claim ledger

How read: **T** = the paper's text read directly; **R** = through a page reader that answers questions about the page (numbers to be compared with the page itself before printing); **C** = code read. All 25 December 2026.

| Claim | Source and place | Read |
|---|---|---|
| 2(N-1) strangers per view; batch 4,096; LARS; tau .05/.1/.5/1: 59.7/64.4/60.7/58.0 | Chen et al. 2020, arXiv 2002.05709, eq. 1, table 5 | R |
| Head with hidden layer +3 over linear, more than 10 over none; h better than z by more than 10 | same, section 4.2 | R |
| Larger batches help at short training, the gap shrinks with longer | same, figure 9 | R |
| With long training tau 0.5 was best on CIFAR-10 | same, appendix B.9 | R |
| SimCLR's loss sums both directions, masks a view with itself, default tau 1.0 | released `objective.py` | C |
| List 65,536, m .999, tau .07; m 0 fails, .9 55.2, .99 57.8, .999 59.0, .9999 58.9 (list 4,096) | He et al. 2019, arXiv 1911.05722, section 4.1 | R |
| Order of a step: enqueue last | same, algorithm 1; official `builder.py` gave 404, a third-party copy agrees | R, C |
| Batch statistics leak the partner; shuffling | same, appendix A.9 | R |
| Hidden layer in the head moves MoCo's best tau from .1 to .2; 5.0 GB against 7.4 GB, 93 GB estimated at 4,096 | Chen, Fan et al. 2020, arXiv 2003.04297, tables 1 to 3 | R |
| Without a list when the batch is 4,096; m 0/.9/.99/.999: 74.3/75.6/76.5/75.0 (with a predictor, so no collapse at 0) | Chen, Xie, He 2021, arXiv 2104.02057 | R |
| Best score is a density ratio; first form of the bound, with an approximate step | van den Oord et al. 2018, arXiv 1807.03748, section 2.3, appendix A.1 | R |
| Bound for any scorer, cap log K, strangers from the batch | Poole et al. 2019, arXiv 1905.06922, section 2.3 | R |
| High-confidence lower bounds without assumptions on the law cannot be large: at most about 2 ln N + 5 | McAllester and Stratos 2020, theorem 1.1, with its conditions | T |
| A tighter bound can give worse features; the encoder matters | Tschannen et al. 2019, arXiv 1907.13625, section 3 | R |
| Split into alignment and uniformity in the limit, conditions, error order | Wang and Isola 2020, arXiv 2005.10242, theorem 1 | R |
| Push share by tau; best tau in the middle on several sets | Wang and Liu 2020, arXiv 2012.09740, eqs. 4, 5, table 1 | R |
| Correction for look-alikes with a known share; gains of 1 to 4 points | Chuang et al. 2020, arXiv 2007.00224 | R |
| Hard strangers help until look-alikes dominate | Robinson et al. 2020, arXiv 2010.04592 | R |
| Leaving the partner out of the denominator reduces the need for large batches (32 to 512: 56.8 to 64.0 against 61.5 to 65.8) | Yeh et al. 2021, arXiv 2110.06848, table 1 | R |
| Small batches: a running estimate per picture; 66.5 against 69.4 at 256, 800 epochs | Yuan et al. 2022, arXiv 2202.12387, table 2 | R |
| Contrast can still collapse in dimension; none, linear, hidden head 51.5, 61.1, 66.5 | Jing et al. 2021, arXiv 2110.09348 | R |
| The head's use shrinks when exercise and task agree | Bordes et al. 2022, arXiv 2206.13378 | R |
| Every picture its own class, memory of features | Wu et al. 2018, arXiv 1805.01978 | R |
| lightly's signature and defaults | docs.lightly.ai, lightly.loss | R |
| The KL form of the missing part | own derivation, checked by enumeration | - |

**Further learning** (checked today): Lilian Weng, "Contrastive Representation Learning" (2021); UvA Deep Learning tutorial 17 (its Lightning copy gave 404; link the UvA page and open it again in stage 2); the MoCo paper, sections 3 and 4. Not recommended: a widely found blog that gives ResNet-50 the score of the four times wider network.

## 15. Not checked, and open

- The rows for tau, heads, random control and 4 to 64 strangers rest on one or two drawers and the logistic reader. A pilot on three drawers with ridge was queued for the card and withdrawn before it started (the queue was long). Tuning in stage 2 repeats these rows with the shared ruler before any final drawer is opened.
- The supervised rows on one drawer are not searched.
- m = 0 was tried only at rate 0.001. The rate search in section 7 decides whether "m = 0 fails" survives; if a lower rate saves it, the sentence becomes "at the usual rate".
- The age measurement in E5 and practice 5 have not been run at all.

**Questions for the reviewer**
1. About 25 minutes of card time for the finals instead of 20. My proposal: yes; otherwise drop m = 0.999 and tau 0.03, never drawers.
2. Digits are also used by S1. Keep the short check in section 9? My proposal: yes, because it overturns the sock world's best tau.
3. Section 8 as the home of the two collapse words, with S5 owning the cure and the rank: agreed?
4. The words *line-up, partner, stranger, look-alike* beside the papers' words: agreed for the module?

DESIGN READY

## Design review (25 December 2026, independent reviewer)

**APPROVED WITH CHANGES.** One question carries the page from a pile of socks to MoCo, every part of SimCLR is needed before it is named, and the limits are stated. No final drawer (1000 to 1009) is opened before changes 1 to 6 are in.

**Recomputed with my own code.** Shared information 4.585 and 3.664 bits, best ratio 207; every cell of the drawer table, the right-hand column included (.894, 5.055, 6.158, 6.860); all losses, shares and pulls; counts of look-alikes; m^32; practice 1 and 2; -8, -4.40, -3.75. **The KL form is right.** With the partner in a random place, the mean of r_i is the ratio of the two line-up laws, so E[log mean r] over real line-ups is exactly that KL distance, taken jointly with x. Keep "our own derivation" and its brute-force check. Not checked: the papers marked R; compare each number with the page before printing.

### What must change
1. **Two different "effective numbers".** The text defines 1 / sum of squared shares. The table was made with the exponential of the entropy (3.71, 2.08, 1.09). By the text's definition the values are **3.50, 1.78, 1.04**. Practice 2 (1.94, 3.34) already follows the text. Keep the text's definition, correct the table, use one function in lab, page and practice.
2. **The bound's conditions do not hold in SimCLR's table.** There the 254 strangers are 127 pairs photographed twice, drawn without repeats, so they are not independent draws. Say that the exact result is for independent strangers and that the number from a real batch is read with that caution. State that "removed" means strangers of the *query's* design are taken out while the scorer stays the same. If the scorer is then trained anew it does not stop at 6.86: with 4,096 candidates it reaches 10.8. One sentence, it makes the point stronger.
3. **tau must be searched for the one-stranger arm too.** Your plan tunes tau per head and for the list only. My check, two fresh drawers (120, 121), logistic reader, 50 labels: one stranger with tau .03, .1, .3, 1 gives .529 .515 .533 .511 and .508 .506 .522 .501, against .877 and .856 with 254. So E1 survives; put the search in the plan and say it on the page. Main sentence: "in 1,500 steps, and still with four times as many". Show loss and pattern score over the steps for the long arm: .539 to .591 is a slow rise, not a wall, so never write "cannot learn the pattern".
4. **Random control: strengthened, keep the prediction.** Three fresh drawers, plain / look-alikes out / random out, 50 labels: .877 .927 .864; .856 .901 .822; .854 .907 .833. With 5 labels: .657 .768 .643; .533 .651 .531; .633 .729 .598. The gain is not from having fewer strangers. But out minus random is .06 to .08 with 50 labels: the lower limit "above 0.05" may fail for that score. Make **5 labels** the main score of E3 (gaps .125, .120, .131). It also is the case the lesson is about. "Equal count" is true on average, not row by row: say so, or draw the same number in every row.
5. **Hand-made rival.** The row spectrum of the leg (written in ten lines, no training) reads the pattern at .95 with 5 labels per design and at 1.00 with 50, in three drawers. The trained encoder has .92. All my features in one ridge gave only .30 and .44 for the design, because colour is an angle that a straight reader handles badly. So add one rule fixed beforehand that joins two readers, colour from the hue angle and pattern from the spectrum, and show it beside pixels and the supervised network. Code to start from: scratchpad/smreview/s3b.py and s3c.py. The page then says honestly: contrast found by itself, without labels, most of what a person could write down for this world.
   The supervised network with 5 labels gives .649 with its own answers against .566 for the probe on 254 strangers. That goes on the page whatever the search brings.
6. **m = 0.** I tried rates 0.0001, 0.0003 and 0.01 (one drawer, 2,500 steps): loss 6.931, 6.932, 6.932. The collapse is not an effect of the rate. Keep the rate search for all list arms anyway. Say why it happens as a conjecture unless you measure it. m = 0.9 (loss 4.6 to 5.8, score below the untrained network) shows it is not all or nothing: print it.

### Smaller
7. Age of keys: run the cosine between a stored key and the same photograph's key now, by age 1 to 32 steps, for m 0, .9, .99, .999, on the tuning drawers first. If the ages do not separate the arms, section 7 must not say that age is the cause. The lab stays a picture of ageing.
8. Practice 5 must be run before it is set, on tuning drawers, with the author's table kept in the record. If the correction gains nothing at share 1/24, the task stays and says that a null result is a full answer.
9. One batch: your simulation draws strangers afresh for every row. With shared strangers, as in a real batch, I get almost the same (64: mean 3.449, 90% from 2.94 to 3.87, 23% above the truth; 256: 35%). Use the shared version, since the text says "all others as strangers".
10. E4: "a head helps" compares 32 with 64 numbers in the loss. The control you name (last layer of 32 without a ReLU, features read before it) *is* the linear head. Keep the three arms, drop the claim that width is separated.
11. E6: writers may be on both sides, choices are made on 200 pictures: keep both remarks. "Best tau differs" needs the interval; else "not settled".
12. Colour "inside +-0.05" is a claim of sameness: the whole interval must lie inside, not only the mean.
13. Practice 3 (b) repeats section 3 (loss near 0, probe no better). Change it: loss 0.01 because the partner's file name is printed into the picture, or because both views are the same photograph.
14. Length: nine sections and six experiments. Heads and digits get one table each and no figure. Section 8 stays short; S11 owns the limit theorem.
15. S2's phrase is now "a solved exam no longer asks for anything else". Use it in the overlap sentence.

### Answers
1. Card time: yes, 20 to 25 minutes through gpu.sh, all ten drawers, all arms. Print the total.
2. Digits: keep, short. They stop the reader from taking 0.1 as a rule.
3. Yes: S3 defines *complete* and *dimensional collapse* in one sentence each and always names the layer (S1 found z collapsed while h was not). S5 owns rank, causes and cures.
4. Yes. *Line-up, partner, stranger, look-alike, agreement, evenness* are the module's plain words; they are in sm-terms.md with their limits.

## Plan after the review (25 December 2026, written before any final drawer was made)

Author's own checks of the review: effective strangers by 1/sum(share^2) are 3.50, 1.78, 1.04 (the entropy numbers in section 4 are withdrawn); shared strangers in one batch of 64 give mean 3.450, 90% 2.98 to 3.87, 22% above the truth; a scorer trained anew without look-alikes reaches 10.8 bits at 4,096. All fifteen points are accepted.

**How settings are chosen.** Tuning drawers 110, 111, 112 only. Every arm searches the learning rate (.0003, .001, .003, .01) and tau (.05, .1, .2, .5) by itself; the setting with the highest mean of the 5-label and 50-label design score is taken. The supervised network searches learning rate and length (500 to 4,000 steps) by the mean of its own answers. Tuning-drawer scores never appear on the page as results.

**Final drawers 1000 to 1009**, ten for every arm, t interval of paired differences:
- E1, strangers 1, 4, 16, 64, 254, 1,500 steps, each with its own setting. 254 minus 1: design with 50 labels lower end > .10; pattern > .15; colour: whole interval inside -.05 to .05. 1 and 254 again for 6,000 steps, scored on the way (never "cannot").
- E2, tau .03, .05, .1, .2, .5, 1 at the learning rate of the 254 arm. tau .1 minus 1 > .05. tau 1 also for 6,000 steps.
- E3, look-alikes out minus as many removed at random in every row, 5 labels: > .05. 50 labels is the second score.
- E4, no head, linear, hidden layer: hidden minus none > .05; linear against hidden: no direction predicted; h against z printed.
- E5, batches of 32, 8,000 steps: list 1,024 minus list 32 (m .99) > .05; m = 0 ends within .01 of ln 1,025 = 6.932 in at least 8 of 10; m = .9 and .999 printed; line-up inside the batch with and without a gradient into the keys.
- Key age: the cosine between a stored key and today's key of the same photograph, by age. It is called the cause only if it separates the arms on the tuning drawers and refreshing all keys in every step repairs the bad arm.
- E6, digits: tau .1 against .5 interval or "not settled"; look-alikes out; supervised with 1 and 5 labels; pixels; untrained.
- Rivals on the page: pixels, untrained, the joined hand-made rule (fixed in handmade.py now), supervised with 5 labels (own answers), oracle.
- Practice 5 (the correction of Chuang and others) on tuning drawers only.

## Design review, late result: the joined hand-made rule (25 December 2026)

Reviewer's own version (colour from the hue angle by nearest neighbours, pattern from the row spectrum; drawers 120, 121, 122; scripts in scratchpad/smreview, `s3c.py`): design named rightly .702, .705, .724 with 5 labels and .723, .723, .737 with 50. Pattern alone .997 to .999; colour alone .724 to .739, so colour is the limit. The trained network in the pilots, on other drawers: .53 to .66 with 5 labels, .85 to .88 with 50. So the rule is ahead with few labels and behind with many. This is only a check beside the author's own rule in `handmade.py`, which stays the one fixed for the page.

### Tuning finished, settings fixed (25 December 2026, before any training on drawers 1000 to 1009)

Grids: learning rate .0003 to .01 and tau .05 to .5, widened once where the best value lay at an edge (rate .0001 and .03; tau .02 and .03 without a head; tau 1 for one stranger was run and lost). Chosen (rate, tau): 1 stranger .001, .5; 4: .001, .5; 16: .001, .1; 64 and 254: .003, .1; look-alikes out .01, .2; as many at random .001, .1; linear head .001, .1; no head .001, .02; labels alone .01, 8,000 steps; list 32 .0003, .1; list 1,024 m 0 and .9: .0001, .1; m .99 and .999: .0003, .1; both one-way arms .0003, .1. Digits: .01, .5; look-alikes out .01, .2; random .01, .5; labels alone .001 for 1,000 steps (1 label), .01 for 1,000 steps (5 labels).

Seen on the tuning drawers, mean of the two design scores: 1 stranger .432, 254 .623, look-alikes out .833, random out .648, linear head .741, no head .628, labels alone (own answers, 5 labels) .705, list 32 .568, list 1,024 .664, m 0 .210, m .9 .354, m .999 .573. **The plan's prediction "hidden layer beats no head by more than .05" is expected to fail**, because without a head tau .02 to .05 repairs most of the loss; it stays in the plan and will be reported.

Key age (cosine of a stored key with today's key of the same photograph, age 32 steps, step 300): m 0 .13, m .9 -.12, m .99 .97, m .999 1.00. It separates the arms. Renewing all keys in every step with m 0: .582 against .165, the same as with m .99 (.580). So age may be called the cause, if the final drawers repeat it.

Added to the plan before the finals: look-alikes out and random out at the setting of the 254 arm; m 0 and m .9 at the setting of m .99; the renewed list at that same setting.

Practice 5 (correction for look-alikes, tuning drawers, mean of the two scores, best of the settings tried): none .623, share 1/96 .601, share 1/24 (the true one) .458, share 1/6 .414.

### Results (drawers 1000 to 1009)

In `public/learn-code/contrastive/results.json`; each prediction and what became of it in `review.md`. After the finals one thing was added to the last table (SimCLR after 6,000 steps), and z of the heads was measured again after a fault in how it had been saved.

Practice 5 again at higher tau (tuning drawers, better of the rates .001 and .003, mean of the two scores) for tau .1, .2, .5: plain .62 .58 .53; share 1/96 .60 .57 .49; 1/24 .43 .46 .51; 1/6 .41 .41 .47. No gain at any of them.
