# Relation Networks (M11): research and design, stage 1

Catalogue: id `relation-networks`, title "Relation Networks", section "Learn to Compare", level advanced, planned. No topic note exists.
Written 26 December 2026. Nothing is built. All measured numbers are pilots: pencil seeds 1 and 2, validation signs (360 to 439) of tuning worlds 1190 and 1191. They decide the design; none goes on the page.

## 1. The reader's question and its answer

**Averages, votes and pairs all measure closeness with a ruler that somebody chose. When is it worth learning the ruler itself?**

Answer in plain words. A ruler that only measures distance treats both things alike: from here to there is as far as from there to here, and nearer is always better. That is right when "belongs together" means "is the same kind of thing" and the description is good. Then a learned ruler adds little; on our signs one learned weight per number did as well as a network. It is worth learning when belonging follows another rule, for example when a pencil can get shorter but never longer, or when the description is poor and cannot be changed. "Learned" need not mean a network: a few weights that treat "longer" and "shorter" differently get most of the gain. The network's price is one pass for every pair, no guarantee when the two change places, and no guarantee outside what it was trained on.

## 2. Overlaps

| Idea | Taught there | Reminded here | New here |
|---|---|---|---|
| Card, ways, shots, query | Few-Shot Learning & N-Way K-Shot Setup (M2) | one sentence, link | none |
| Average as stand-in; nearest average is linear | Prototypical Networks (M10) | one column, link | the average as *input* of a learned ruler |
| Soft vote, sharpness, reading the card | Matching Networks (M9) | one column, link | none |
| Same pair, cut-off, order does not matter with one network and a distance, weights on absolute differences | Siamese Networks (M8) | one sentence, link | what is lost when that symmetry is given up, and what is won |
| Training on cards, linear map | Episodic Training (M4) | one sentence, link | none |
| Sigmoid, squared error, cross-entropy | Linear & Logistic Regression; loss lesson | one line | what the best score *is* under squared error on cards, and what a softmax over the card takes away |
| Cheap list first, careful comparison second | Hybrid Search (Dense + Sparse + Reranking) | one sentence, link | the count for this ruler |
| Small network of ReLU units | Perceptrons, Neurons & Activation Functions | - | read as "has grown" / "has worn" |

M12 keeps graphs. The other "relation network" (Santoro et al. 2017) adds up a small network over all pairs of objects in one scene to answer a question about it. One sentence, so that nobody mixes them up.

## 3. The opening world

**Pencils.** In the evening a pencil lies under a desk. In the morning the teacher had measured the pencil of every child: length in centimetres, and how dark it writes, from 0 to 10. Found: (11, 5). Ada's was (10, 5), Bela's (15, 5), Cleo's (12, 9). Ada's is nearest. But a pencil does not grow.
Pencils are in no taken list; the word occurs in six published pages only in passing. It carries every later idea: a rule with a direction, a yes-or-no question ("is it this child's?"), a chance, a pencil held against itself, pencils longer than any seen before.
Measured version: length 6 to 18, darkness 0 to 10, daily wear exponential with mean 2 cm, length read with error .1 in the morning and in the evening, darkness with error .7 in the evening. The page says that it is made up. Because we made it, the best possible answer is known.
The second world is the shared glyphs, unchanged.

## 4. Story, section by section

| # | Section | Need | Bridge to the next |
|---|---|---|---|
| 1 | The pencil under the desk | the nearest pencil is an impossible one | can better weights save the distance? |
| 2 | What no distance can say | weights, a full matrix, a cut-off: each fails for a reason the reader can check | so let the ruler see both pencils |
| 3 | A ruler that sees both | four small units by hand; then the same as a network trained on past days: a Relation Network | it answers with a number between 0 and 1. A chance? |
| 4 | What the number means | squared error makes it the share of true pairs among pairs that look like this; the scores of a card need not add up to 1; training as a line-up loses the common scale | how close does it come to the best possible? |
| 5 | Which part did the work? | the same network with the ruler taken out; two maps; four weights | here the rule had a direction. Most tasks ask only "same kind?" |
| 6 | The usual case | signs: the learned ruler against a fixed one, and a control that it has to pass | if it is level, what does it cost? |
| 7 | What a learned ruler costs, and when to take it | passes per pair, change of places, itself, outside; shortlist; a table of choice; the opening question answered | - |
| D1 | Deeper: a learned ruler without a network | two bells: the closed form | - |
| D2 | Deeper: a bent map can order pencils | why "no distance can" is said with care | - |

Short route: 1 to 5 and 7; it uses nothing from 6 except one sentence with its result, which 7 repeats. Classes known only by a description: one paragraph in 7. Published scores: one paragraph in 6.

## 5. Derivations and exact answers

Recomputed by `scratchpad/relation/prog/hand.py`.

**5.1 Distances.** Squared: Ada 1, Bela 16, Cleo 17.

**5.2 What no distance can say.** Three statements, each with its condition.
(a) *Weights on the given numbers.* Ada and Bela differ from the found pencil in length only, by 1 and by 4. With any weight w >= 0 on length: 1w against 16w. A full matrix gives the same, because both differences lie on one line. So Ada is never farther than Bela.
(b) *Yes or no with one cut-off, any map.* If one map is used for both pencils, d(a, b) = d(b, a). Morning 15 and evening 11 is possible, morning 11 and evening 15 is not. Both pairs get the same number, so no cut-off answers both rightly. This holds for every map, however clever.
(c) *Not true:* "no map and distance can put the pencils in the right order". See D2.
When belonging means "same class", a perfect map would send each class to its own point, and a distance would be enough. So in principle a learned ruler is *needed* only where belonging is no sorting into classes; elsewhere it can only make up for an imperfect map. (The found pencil could have been 13 or 15 long in the morning, yet 13 and 15 are two different pencils: this relation does not sort.)

**5.3 The ruler by hand.** Units: grown = max(0, q1 - e1), worn = max(0, e1 - q1), and the darkness gap, itself two such units. Score s = 4 - 5 grown - 0.5 worn - 1 gap, r = sigmoid(s).

| Child | grown | worn | gap | s | r |
|---|---|---|---|---|---|
| Ada | 1 | 0 | 0 | -1 | .269 |
| Bela | 0 | 4 | 0 | 2 | .881 |
| Cleo | 0 | 1 | 4 | -0.5 | .378 |

The three sum to 1.53, not 1. If the truth is Bela the squared errors are .072, .014, .143, together .229. Change places (found 15, morning 11): s = -16, r = .0000001. A pencil against itself: r = .982, not 1.
The weights are given here; the page says so and that learning finds its own.

**5.4 What squared error asks for.** On a card with N children each question makes one true pair and N - 1 others. For all pairs that look alike, the mean of (r - y)^2 is least at the mean of y: the share of true pairs among them. If the other children's pencils have nothing to do with the question,
r*(q, e) = p(q | e) / (p(q | e) + (N - 1) p(q)).
Conditions: the ruler reads one pair at a time, is flexible enough, and is scored on cards made like the training cards. Consequences:
- r* rises with p(q | e)/p(q), so the *order* on a card does not depend on N; a *cut-off* does. A ratio of 4 gives r = .5 with 5 ways.
- Always answering 1/N costs (1/N)(1 - 1/N): .16 with 5 ways. That is the floor to beat; always .5 costs .25.
- Yes-or-no cross-entropy has the same best answer, so the squared error is not special. It differs in the slope with respect to s: 2(r - y) r(1 - r) against r - y. For a true pair at s = -4: .035 against .982. A badly wrong pair hardly pushes.
- A softmax over the card (the *line-up*) is least for ln p(q | e) plus anything that depends on q alone. The order is right; a common cut-off is not promised.
The paper calls the squared error "somewhat non-standard" and argues that a score is a regression target. Our derivation is ours.

**5.5 D1, two bells.** Suppose class centres and drawings around them are normal clouds. Then ln p(q, e | same) - ln p(q) p(e) is a formula with squares and products of the numbers of q and e. Its matrices come from past classes without steps. This ruler (probabilistic linear discriminant analysis) is learned, closed and symmetrical. It is a required rival.

**5.6 D2, the bent map.** f(L) = 2^(-2L) squeezes long pencils together: from any q every longer pencil is nearer than every pencil at least .5 cm shorter (2,985 of 2,985 random triples with a gap of at least .6). So a map can pick the right pencil from a row. It still cannot answer yes or no (5.2 b), and differences of 2^-36 are useless when readings have errors.

**5.7 Counting.** Map of 40 numbers: a fixed comparison takes about 40 multiplications. A ruler 80-64-64-1 takes 80·64 + 64·64 + 64 = 9,280 for each pair, 232 times as many; with the gap and product given as inputs (160 numbers) 14,400. The question itself goes through the encoder once in both cases.

**5.8 Several examples.** The paper adds up the examples' features. A sum grows with K, so a ruler trained on one example meets larger numbers with five. We use the average. Say so.

## 6. Pilots

Arms (named by what they compute):

| Name | Computes | Order matters? |
|---|---|---|
| plain | distance of the given numbers (to the average) | no |
| one weight per number / full matrix | distance after weights or a matrix, trained on cards | no |
| each alone | both through one network 64-64-40, then distance. *Everything but the learned ruler* | no |
| two maps | one network for questions, another for examples, then distance | yes |
| two-sided weights | per number one weight if the question lies above the example, one if below | yes |
| ruler, joined | network 64-64-1 on (q, e), as in the paper | yes |
| ruler, gap | the same on q - e | yes |
| ruler, joined with gap and product | the same on (q, e, |q - e|, q·e) | yes |
| two bells | closed form of 5.5 | no |

**A. Pencils, 5 children, 1,000 steps of 64 cards.** Share right / error of yes or no at the cut-off where both errors are equal.

| Ruler | as in training | lengths 18 to 30 | darkness 15 to 25 |
|---|---|---|---|
| plain (seed 1) | .731 / .198 | .728 / .199 | - |
| plain, but no pencil may grow (seed 1) | .792 / .152 | .790 / .153 | - |
| one weight per number (seed 1) | .796 / .141 | .797 / .141 | - |
| full matrix (seed 1) | .795 / .141 | .797 / .142 | - |
| each alone, squared error | .799 / .126 | .811 / .137 | .749 / .172 |
| two maps, squared error | .840 / .101 | **.655** / .204 | **.246** / .472 |
| two-sided weights (4 numbers) | .842 / .108 | .851 / .108 | .856 / .106 |
| ruler, gap, squared error | .865 / .100 | .871 / .097 | .875 / .096 |
| ruler, joined, squared error | .863 / .091 | .868 / .114 | .765 / .151 |
| ruler, joined, line-up | .864 / **.145** | .869 / .144 | .864 / .155 |
| ruler, joined with gap and product, squared error | .861 / .091 | .759 / .168 | **.434** / .361 |
| knows the law, order only | .866 / .099 | .870 / .098 | .873 / .096 |

(Seed 2 unless noted; seed 1 agrees where both were run.) With shorter pencils than in training (3 to 6 cm) all fall together, the law too (.737).
Reading: the learned ruler reaches the best possible order. Of the gap between plain (.73) and the law (.86), one weight per number closes half, the network without a ruler (each alone) half to three fifths, two-sided weights four fifths. So half of the gain is plain weighting and must not be credited to the ruler. The two ways of training order alike, but the line-up's common cut-off is much worse, as 5.4 says. Outside, the winner inside can be the worst; the ruler that sees only the gap holds.
Trained with squared error the joined ruler gives true pairs .69 and others .08 on average; with places changed true pairs get .09; a pencil against itself .81 (rate .003: .75). The scores of a card sum to 1.00 on average, not on each card.
The "law" row lacks p(q), so its yes-or-no error is not the best one. The final uses r* of 5.4.

**B. Signs, linear map (40 numbers), one example, 1,000 steps, 10-way cards of past signs.** World 1190 / 1191. (1190: 16 cards a step and rate .001 or .004, whichever was better on these signs; 1191: 8 cards a step and one rate for each arm. The finals use 8 for all.)

| Ruler | 5-way, 1 | 20-way, 1 | 20-way, 5 |
|---|---|---|---|
| plain | .837 / .859 | .635 / .678 | .852 / .882 |
| two bells | .844 / .873 | .642 / .695 | .851 / .884 |
| one weight per number | .855 / .881 | .656 / .704 | .856 / .891 |
| two-sided weights | - / .880 | - / .704 | - / .891 |
| full matrix | .844 / .872 | .637 / .693 | .851 / .888 |
| each alone | .799 / .836 | .574 / .624 | .773 / .818 |
| ruler, joined | .832 / - | .615 / - | .811 / - |
| ruler, joined with gap and product | .853 / .879 | .652 / .706 | .837 / .878 |

The best ruler and one weight per number are level (-.004 and +.002 at 20 ways, one example), and it is behind at five examples. As the paper builds it, the joined ruler loses to the plain distance. Three times the steps make it worse (1190: .652 to .639 and .837 to .819) and leave the weights where they were. Squared error gives .647 and .849: level or better.
"Each alone" is far behind plain. The map was fitted on the same 360 signs, so a free network on top only loses. For the final it gets its best sensible form, a start at the plain distance (numbers plus a small correction). Not piloted.

**C. The control: signs that wear.** The first 8 numbers of the question only ever fall (exponential, 1 or 2 times the spread between signs). Same arms, steps and rates.

| Ruler (20-way, one example) | wear 1, world 1190 | wear 2, world 1191 |
|---|---|---|
| plain | .533 | .384 |
| best fixed distance (full matrix) | .571 | .529 |
| each alone | .505 | .469 |
| two-sided weights | - | .584 |
| ruler, joined | .555 | .513 |
| ruler, joined with gap and product | **.600** | **.600** |

So the ruler with gap and product passes: ahead of every fixed distance by .029 and .071. The bare joined ruler does **not** pass with 360 past signs, so its null result in B says nothing about learned rulers and the page may use it only to show that joining alone is hard to learn from. Two-sided weights get most of the gain.
The control was made stronger (1 to 2) after the first world, to have more room; the ruler had passed there too. If the finals use 2, the page says that 1 was tried and what it gave.

**D. A poor description: stroke directions, 200 numbers, world 1190 only.** 20-way, one example / five:
plain .513 / .750; two bells .618 / .844; full matrix .587 / .844; each alone .576 / .755; ruler joined .608 / .797; with gap and product .622 / .787 (rate chosen on these signs). Here a learned ruler brings 10 points over plain at one example. But the closed form brings the same without a step, and leads at five.

**E. Change of places on signs.** Swapping question and example changes 2 to 7% of the 5-way answers, although "same sign" has no order; in the control 19%.

**Processor time used:** 938 s, that is 15.6 of 25 minutes (pencil 73 and 58 s; signs 458, 180, 110, 59 s). Describing one world takes 46 to 51 s.
**Memory: I broke the queue rule.** My first two sign pilots ran in small.sh with peaks of 3.9 and 1.5 GB, because the exam was scored in one piece. Scoring in pieces brought it to .6 to .74 GB. PyTorch alone needs .46 GB on this machine, so no PyTorch run fits the 400 MB of small.sh: the finals belong in heavy.sh.

## 7. Experiment plan, fixed now

Final pencil seeds 11 to 20. Final glyph worlds 1100 to 1107 (row 11, runs 0 to 7), test signs 440 to 599, scored once. Settings only from 1190 to 1192, validation signs. 95% t intervals of paired differences over seeds or worlds, each one shown; an interval with 0 is "not settled". No second batch. 1,000 steps for all arms, 3,000 once on the tuning worlds for all arms. Rates .001, .004, .012 and decay .01, .1 for every trained arm, widened for all if one ends at an edge. Every sign table prints guessing, raw pixels, centred pixels, stroke directions, the linear map with nearest average, and the soft vote and ridge at five examples (settings of M9 and M10 searched again on 1190 to 1192).

| | Question | Arms | Said beforehand | What else could come out |
|---|---|---|---|---|
| F1 | Can a learned ruler learn a rule with a direction? Pencils | all of 6A, and r* | ruler (joined) minus best of plain, weights, matrix, each alone above .03; within .02 of the law | "each alone" finds the bent map and closes the gap: then say so |
| F2 | What does the way of training do to the score? | joined, squared error, yes-no cross-entropy, line-up | order within .01; yes-no error of the line-up higher by more than .02 | the gap is an accident of two seeds |
| F3 | Outside the training range | lengths 18 to 30, darkness 15 to 25 | "two maps" falls by more than .10; ruler on the gap by less than .02 | nothing falls: print it |
| F4 | Control: signs that wear (2) | matrix, weights, two-sided, each alone (new form), joined, joined with gap and product | the last minus the best fixed distance above .03, whole interval. If not, F5's null result is not claimed | two-sided weights lead: say that no network was needed |
| F5 | The usual case: signs on the map | the same, two bells, soft vote, ridge | ruler minus one weight per number inside ±.015 at 20 ways, one example | the ruler wins: say by how much |
| F6 | A poor description: stroke directions | plain, two bells, matrix, each alone, joined with gap and product | ruler minus plain above .05; against two bells nothing promised | two bells win clearly |
| F7 | Change of places | share of changed answers; score with itself | described only | - |

**Computing.** One world costs about 140 s (47 describing, 60 for F4 and F5, 25 for F6, 10 scoring), a pencil seed about 30 s.
- Plan A: 8 worlds, 10 pencil seeds, tuning on 3 worlds: 19 + 5 + 6 = about 30 minutes, **about 46 with the pilots. This passes the guide of 25: I ask for it.**
- Plan B: 6 worlds without F6, 6 pencil seeds, rates only as piloted: 10 + 3 = 13, about 29 in all. Lost: the poor description, and intervals about a quarter wider.
One final world is timed first in either case.

## 8. Drawings and labs

Drawings: (1) pencils as pencils, drawn to length, the found one below; (2) length and darkness as a plane: around the found pencil the round region of a distance beside the lopsided region of the ruler; (3) flow: two pencils, joined, small network, r; (4) the same card scored with squared error and as a line-up, with one cut-off across several cards; (5) share right for all rulers, inside and outside; (6) signs beside control, same arms.
Labs, all playing at once, none asks for a prediction, still picture under reduced motion:
- **The pencil wears.** The found pencil shrinks and grows on its own; three children's scores follow, distance beside ruler. Drag any pencil; button "change places". Hand weights, computed live.
- **What is the best score?** Pairs drop into bins of how they look; the share of true pairs in each bin settles; a dial for the number of children moves r* while the order stays.
- **Outside.** Saved scores of the trained rulers while the length slides from 6 to 40.
Labels at least 12 px at 390 px; amber, blue, rose with shapes; no green.

## 9. Practice (none answered in the body)

1. *Boots in the cloakroom, by hand.* Feet only grow. Autumn (length, width): A (23, 8), B (19, 8), C (21, 6). A boot in spring: (22, 8). s = 3 - 4 shrunk - 0.5 grown - 1 gap. Squared distances 1, 9, 5. Scores -1, 1.5, 0.5; r = .269, .818, .622: B.
2. *A loss that looks small.* 10 ways, squared error per pair .088. Always 1/10 costs .09. Almost nothing learned.
3. *Other cards.* r = .5 for a pair, trained with 5 ways. Best score for the same pair with 20 ways: ratio 4, 4/23 = .174. What happens to the cut-off, what to the order?
4. *The bill.* 10,000 examples, the ruler with 160 inputs: 144 million multiplications against 400,000. With a shortlist of 100: 1.84 million. What must be true of the shortlist?
5. *Find the fault.* In training `cat([question, example])`, in use `cat([example, question])`. No error message. Which test finds it, and why would it find nothing for a distance?
6. *Read a report.* Birds, 5-way 1-shot: small network 62.34 (relation) and 50.46 (averages); ResNet-18 68.58 and 72.99. What may be said?
7. *Which arm is missing?* "Our learned ruler gained 4 points" over a plain distance. Name two rivals and what each would show.
8. *Choose.* Same person on two photos; does this lid fit this jar; which article answers this question among a million; which of two recordings came first.

## 10. Symbols

From sm-terms.md: N, K, S_i, Q_i, c_k, f(x), theta, d(a, b), d_cut, tau.
New, this lesson only: q and e, the numbers of a question and an example; r, the ruler's score between 0 and 1 (r is a return, M8's matches, M9's penalty, M23's features elsewhere: said once); s, the score before the sigmoid (s(x, x_i) in M9 is a likeness, the same role); g_phi is the paper's name for the ruler: we write "ruler" and R(q, e) only if needed; r*, the best score. phi is not used for weights of the ruler: phi_i is the adapted state in this module.
Words: *ruler* (any rule that gives a pair a score), *fixed* and *learned ruler* (M3 calls the shared linear map a learned ruler: here that map with a distance is "a learned map and a fixed ruler"; one sentence settles it), *line-up* (as in S3), *change places*, *signs that wear*.

## 11. Prerequisites and links

Prerequisites (exact titles): Few-Shot Learning & N-Way K-Shot Setup; Prototypical Networks; Perceptrons, Neurons & Activation Functions; Linear & Logistic Regression.
Links out: `few-shot-learning-n-way-k-shot-setup`, `prototypical-networks`, `matching-networks`, `siamese-networks`, `episodic-training`, `linear-logistic-regression`, `perceptrons-neurons-activation-functions`, `loss-functions-ce-mse-focal-contrastive-triplet`, `hybrid-search-dense-sparse-reranking`, `recommender-systems-collaborative-filtering-matrix-factorization`, `clip-language-supervised-visual-learning`, `graph-neural-network-based-meta-learning`.
Links in: Siamese Networks ("Should the comparison itself be learned?") and Matching Networks ("a likeness that is itself a network"). Section 3 keeps both promises.

## 12. Claim ledger

Every source below was read through a page-reading tool (WebFetch on ar5iv), which quotes short passages and summarises the rest. None was read as full text by me. Before printing, open each at its place.

| Claim | Source |
|---|---|
| Features of question and example joined in depth, then two convolution blocks and two full layers (8 and 1), sigmoid at the end; several examples of a class are added up; squared error over all pairs, "somewhat non-standard", argued as regression | Sung, Yang, Zhang, Xiang, Torr, Hospedales 2018, arXiv 1711.06025, 3.2, 3.4 |
| miniImageNet, 5-way: relation 50.44 and 65.32; averages 49.42 and 68.20, trained with 30 and 20 ways; averages trained with 5 ways 46.14 at one shot. So one shot ahead, five shots behind, and the training ways differ | same, table 2 and text |
| Omniglot 20-way 1-shot: 97.6 against 96.0 | same, table 1 |
| Made-up two-number example in which a Mahalanobis distance fails, also after a learned map, and the ruler works | same, 5.2. (Our 5.2 b gives a reason for our case, not for theirs) |
| Descriptions instead of examples: a second encoder turns the class's list of attributes (85 for animals, 312 for birds) into the example's side, same ruler, same loss. Animals 68.2, birds 55.6 (new classes only); 46.7 and 47.0 as harmonic mean when old classes may be answered too | same, 3.3, 4.2, table 4 (AwA1, CUB) |
| They name the visual-reasoning network as addressing a different problem | same |
| RN(O) = f(sum over pairs of g(o_i, o_j)), for questions about scenes, text and moving balls | Santoro et al. 2017, arXiv 1706.01427 |
| Same encoder, augmentation and schedule for all: miniImageNet 1 shot, 4-layer network: relation 49.31, averages 44.42, votes 48.14; ResNet-18: 52.48, 54.16, 52.91. The lead turns round with a stronger encoder. 5 shots: 66.60, 64.24, 63.48 and 69.83, 73.68, 68.88. They replaced the squared error by a softmax "to expedite training" | Chen, Liu, Kira, Wang, Huang 2019, arXiv 1904.04232, 4.1, table 2, table A5 |
| In recommendation a tuned dot product beat the learned similarity, a network needs many samples to learn a dot product, and nothing like a fast index exists for network similarities | Rendle, Krichene, Zhang, Anderson 2020, arXiv 2005.09683 |
| Two examples can be compared by the ratio "same class" to "different classes" under a normal model | Ioffe 2006 (ECCV); Prince and Elder 2007 (ICCV): **search summaries only, not opened**. Print the derivation as ours and name them only after opening |

Not to be written: "a distance cannot express it" without 5.2's conditions; "learned rulers do not help" (only: this one, on these signs, against one weight per number); "relation networks beat prototypes" without encoder, shots and training ways; a reason for the turn in Chen's table (they give none that we read).

## 13. Questions for the reviewer

1. Plan A (about 46 processor minutes with the pilots) or plan B (about 29)? I recommend A: without F6 the page has no measured case for "the description is poor".
2. The network that passes the control gets the gap and the product as inputs, which the paper's does not. Is it enough to show both and name ours as ours?
3. Two-sided weights and two bells do much of the work of the network. Is it right that they stand in the open table? I think they must.
4. May the finals run in heavy.sh, since PyTorch alone passes 400 MB?

## DESIGN READY

**Story in ten lines.**
1. A found pencil is nearest to one that was shorter this morning. Pencils do not grow.
2. Weights cannot save the distance, and no map with one cut-off can say "15 to 11 yes, 11 to 15 no".
3. A ruler that sees both pencils can: one unit for "has grown", one for "has worn".
4. A Relation Network learns such a ruler from past cards: join the two descriptions, small network, a score from 0 to 1.
5. Squared error makes the score a chance for cards like those in training. A softmax over the card orders as well, but one cut-off no longer fits all cards.
6. In our pencils it gets as far as knowing the law. Take the ruler out and keep the rest, and almost half of the gain goes (.80 to .81 against .86, from .73). Four two-sided weights keep four fifths of it.
7. The usual question is "same kind?". There a good map leaves little to learn: on signs the ruler is level with one weight per number.
8. The same ruler passes a control where signs wear, so the level result means something.
9. Price: a pass for every pair, other answers when the two change places, and surprises outside the training range.
10. So: first the description, then a few weights, then a network, and that mostly where belonging has a direction or the description cannot be changed.

**Worlds.** Pencils under the desk (new). Shared glyphs, please reserve 1100 to 1107 for finals and 1190 to 1192 for tuning. Practice: cloakroom boots, lids and jars. I have not edited sm-terms.md.

## Design review (26 December 2026, independent design reviewer for META)

**APPROVED WITH CHANGES.** The pencil world is excellent, the derivations hold, and the control is a real one. But the simplest rival with a direction is missing, and it changes the headline: most of the gain comes from giving the ruler a *direction*, not from a network. The plan fits into about 21 more minutes.

Own checks: `scratchpad/metareview/m11a.py`, logs `r11_*.log`. NumPy, own data and own fitting; tuning worlds 1190 and 1191, validation signs.

### What I recomputed
| Matter | Record | Mine |
|---|---|---|
| Hand ruler, boots, sums, counts | - | all correct |
| Knows the law, order | .866 | **.867** (200,000 questions) |
| Its yes-or-no error without and with p(q) | .099 / open | .098 / **.091** |
| Least squared error; mean of true pairs, others, sum over a card | ruler: .0609; .69, .08, 1.00 | r*: **.0602**; .70, .075, 1.00 |
| Share of true pairs in five bins of r* | - | .011, .297, .503, .715, .859 beside r* of .011, .298, .505, .714, .862 |

So the joined ruler reaches the best possible value on both marks. That is a stronger sentence than the record has. .867 is the best up to the ends of the length range, which the law ignores; write "about .87".

**Missing rivals** (no network; the last three have a convex fit; share right in training range, lengths 18 to 30, darkness 15 to 25):

| Ruler | Numbers learned | Share right | Yes-or-no error | Gain kept |
|---|---|---|---|---|
| plain | 0 | .728 / .729 / .732 | .199 | 0 |
| **plain after adding 2 cm to the found pencil** | 0 (the usual wear) | .799 / .801 / .800 | .119 | half |
| **weights and a shift** | 4 | .836 / .834 / .836 | .111 | three quarters |
| two-sided weights on squares (the author's) | 4 | .848 / .844 / .850 | .110 | 86% |
| **two-sided, gap and squared gap** | 8 | .859 / .853 / .857 | .104 | 94% |
| law | - | .867 | .091 | all |

**Signs that wear, 20 ways, one example** (my draws; world 1190 / 1191):

| Ruler | no wear | wear 1 | wear 2 |
|---|---|---|---|
| plain | .641 / .674 | .532 / .567 | .363 / .390 |
| plain after the mean shift, no steps | - | .588 / .615 | .471 / .487 |
| one weight per number | .660 / .699 | .560 / .597 | .515 / .543 |
| weights and a shift | .659 / .698 | .589 / .625 | .536 / .564 |
| two-sided weights | .660 / .696 | .597 / .633 | .556 / .588 |
| *author's ruler with gap and product, own draws* | .652 / .706 | .600 / - | - / .600 |

### Changes
1. **Add two rivals everywhere: "plain after the usual shift" and "weights and a shift".** They belong in the body, right after section 2. A reader will think of it at once: add the usual 2 cm to the found pencil and measure again. In the opening it even gives Bela (squared distances 9, 4, 17). Then show what it still cannot do: a pencil 1 cm longer than the shifted one and one 1 cm shorter are again alike, although one is far less likely. That is the bridge to two sides.
2. **Two-sided weights get the gap and its square.** The law is linear in wear and square in darkness, so squares alone are a handicapped rival.
3. **Reword the headline.** Line 6 of the story: "Tell the ruler which way things change, and a few weights get most of the way. The network adds the last bit, and here it reaches the best possible." Not "take the ruler out and almost half goes" as the main point: "each alone" loses the direction *and* the joint view, and has another size. Keep it as one row and say so.
4. **5.2 needs its conditions in the sentence.** "The same description for both pencils, and a distance that is the same both ways." (a) holds for any matrix that never gives a negative distance. (b) holds for every map used for *both*; two maps, a shift, or a separate cut-off for each child escape it. In (b): any cut-off gets at least one of the two pairs wrong.
5. **5.4 is right; add one condition.** The line-up leaves free "anything that depends on q alone". A ruler that sees only the gap cannot make use of that freedom. The author's own first pilot shows it: gap ruler, line-up, yes-or-no error .099 to .100, as good as with squared error; joined ruler .113 to .145. So write "a line-up does not promise a common cut-off; a ruler that sees both pencils can lose it". The conditions for r* stay: one pair at a time, flexible enough, cards made as in training, and enough training.
6. **One table, one way of training.** Table A mixes line-up and squared error in the yes-or-no column. Train every arm in F1 with squared error (distances with a free zero point and scale) and compare the ways of training only in F2.
7. **The control is sound.** It was made stronger on tuning worlds, and the finals are fresh. Say once that wear 1 was tried and gave .600 against .571. Pass mark: ruler with gap and product minus the best *symmetric distance* above .03. What a pass allows: "this ruler can learn a direction from 360 signs". Beside weights and a shift or two sides the network leads by about .00 to .02, so no sentence may say that the control needs a network. The level result in F5 then means "no gain larger than the interval", not "nothing left to learn".
8. **The paper's method.** Say: Sung and colleagues join the two descriptions of whole pictures and train the encoder with the ruler; ours sits on a fixed description of 40 numbers. Our joined ruler failed its own control, so its result on signs is printed only in the control table, with "did not learn a direction we know is there", and no sentence follows about their method. The version with gap and product is "our ruler". Search rates and decay for both alike.
9. **Outside the training range: a direction, not yet a finding.** Each number is one run (two maps also fell in the other seed: .46 and .41 for long pencils). Six seeds, each shown. A ruler that sees only the gap holds *by construction*, because these tests only move both pencils together; the same is true of all my weight rulers. Say that, and do not present it as a virtue discovered.
10. **"Each alone" leaves the sign tables.** It stays with the pencils. The new form would be an unpiloted arm that answers no question of sections 6 or 7. This closes point 7 of the request.
11. **Change of places.** The bare joined ruler changed 47% of the answers in the control; the record names only the 19% of the other. Print both or neither.
12. **Papers.** I read Sung et al. and Chen et al. again through a page reader and found the same numbers: 50.44 and 65.32, 49.42 and 68.20, 46.14 with 5-way training; ResNet-18 52.48, 54.16, 52.91 and 69.83, 73.68, 68.88. Table 2 of Chen et al. I also read in the paper's text: 49.31, 44.42, 48.14 and 62.34 against 50.46 for birds. **To be opened at the source before printing:** Sung 3.3 and table 4 (descriptions), 5.2 (the made-up example; describe it, do not call it a proof), the sentence on the visual-reasoning network; Rendle et al. (all three statements); Ioffe, and Prince and Elder, or leave them out.
13. **Practice 3** uses the body's own number (ratio 4, r = .5). Take r = .8 with 5 ways: ratio 16, so 16/35 = .457 with 20 ways.

### Borders
M8 keeps symmetry and cut-offs for one network, M9 votes, M10 averages and the closed form "two bells" only if its lesson already has it (then link, otherwise one paragraph here). M12 keeps graphs. The visual-reasoning network: one sentence. The 5-example votes and ridge of M9 and M10 are *not* searched again here: link.

### Story
Seven sections and two deeper parts are right. Section 2 grows by the shift, section 5 shrinks to one table with one reading. "Two bells" moves from D1 into one line of the table plus D1. D2 stays short. The last line of the answer: first the description, then the direction, then a network.

### Computing: the smallest plan (about 21 minutes from now, 37 in all)
| Part | Minutes |
|---|---|
| Tuning on 1190 and 1191, both already described: three rates for each trained arm, equal for all | 5 |
| Pencils, 6 seeds (11 to 16), all arms, F1 to F3 | 4.5 |
| Six worlds, 1100 to 1105: describing 47 s; control 23 s (matrix, weights and shift, two-sided, joined, with gap and product); usual case 18 s (weights, two-sided, matrix, with gap and product); poor description 22 s (plain, two bells, weights, with gap and product); scoring 8 s | 12 |
| **Together** | **about 21.5** |

F6 stays, because the answer names a poor description as a reason, and in the pilot the closed form did as well. World 1192, eight worlds, ten seeds, the 3,000-step runs of all arms and the wider decay search go. With six worlds the interval is about 1.05 times the spread of the differences. Times are estimates from the pilot logs; time one final world first.

### The author's questions
1. Neither: the plan above. 2. Yes, with change 8. 3. Yes, both, and the two shift rivals beside them. 4. Yes, heavy.sh: PyTorch needs more than small.sh allows. The weight rulers need only NumPy.

### Limits
My weight rulers used one rate for each world; the author searches them like the rest. I trained no network. Final worlds and test signs not opened. The author's ruler and my rivals saw different draws of cards, so their small differences on signs are not measured here.

## Author: review applied, own checks, frozen plan (26 December 2026, before any final run)

**All 13 changes are applied.** Two choices inside them: weight decay is .01 for every arm and is not searched (the budget leaves room for three rates each); one weight per number stays in the control beside the full matrix, because "the best symmetric distance" needs both.

**Own checks** (`public/learn-code/relation/pencils.py`, 20,000 questions, a fresh draw): knows the law .870; common cut-off without p(q) .098, with p(q) .091; r*: true pairs .699, others .074, sum of a card .995, squared error .0597; plain .732/.199; 2 cm added .798/.120; "no pencil grows" .793/.152. These agree with the reviewer's figures. The trained weight rulers are checked by the tuning runs below.

**Sources opened again:** Sung et al. 3.2 to 3.4, tables 1, 2 and 4, 5.2 and the sentence on visual reasoning; Rendle et al. 3.3, 4 and 5. Conditions noted: the networks' numbers in Rendle 3.3 come from the earlier paper; the learning experiment uses made-up normal data and a network of three layers; "no such sublinear techniques" is "to the best of our knowledge", 2020. Both through a page reader that returns summaries. Ioffe and Prince and Elder were not opened and are left out; the derivation in D1 is printed as ours.

**Frozen plan.**
- Everything on the processor, one thread, through heavy.sh.
- Tuning: pencils, seed 1, rates .003, .01, .03 for every arm and way of training; signs, worlds 1190 and 1191, validation signs, rates .001, .004, .012 (the poor description on 1190 only). Best mean over the exams wins. No widening: an edge is named in the provenance file.
- Finals, once: pencil seeds 11 to 16; worlds 1100 to 1105, test signs.
- 1,000 steps everywhere. Pencils 64 cards of 5 children a step; signs 8 cards of 10 signs, one example, two questions.
- F1 all arms with squared error; ruler (joined) minus the best of plain, weights, matrix, each alone above .03; within .02 of the law. F2 joined and gap ruler, squared error, yes-no, line-up: order within .01, the joined line-up's common cut-off worse by more than .02, the gap ruler's not. F3 long and dark pencils, every seed shown. F4 control, wear 2: ruler with gap and product minus the best symmetric distance above .03, whole interval; if not, no level result is claimed. F5 usual: ruler minus one weight per number inside plus or minus .015 at 20 ways, one example. F6 poor description: ruler minus plain above .05; against two bells nothing promised.
- 95% t intervals of paired differences over seeds or worlds. No second batch.
- Already used 938 s in the design and 14 s of timing here; limit 37 minutes in all.

**Amendment before any final run.** The coordinator raised the limit to 46 processor minutes. Timing then showed 9 to 33 s for a training on signs, so the plan would have needed about 57. The cut announced beforehand is taken, the same for every arm: signs tuned on world 1190 only, **four worlds (1100 to 1103), four pencil seeds (11 to 14)**. Settings are frozen in `settings.json`. Edges of the search: the largest rate won for the weight rulers in the control and on stroke directions, and the smallest for our ruler on signs; a wider search could help the simple rulers in the control a little (from .004 to .012 they gained .004 to .009 at 20 ways, one example). The grid is not widened.

## Second search of the step sizes (26 December 2026, after the first finals; written before any run of it)

**Why.** The closure review found that the list .003, .01, .03 ended too early: weights for two sides won at its end and were still climbing. The first finals (85.5% for them, 86.8% for the learned ruler) therefore understate them. They stay in the saved runs and are told on the page.

**Rule, the same for all twelve arms and ways of training on pencils**, tuning seed 1 only, share of right answers on cards as in training:
1. Every arm gets .001, .1 and .3 as well.
2. An arm whose best step is the largest one tried, and more than .1 point above the step before, goes on with 1, 3, 10, until it is neither.
3. The step of the first list stays unless a step of the longer list is more than .1 point better. Then the choice is the smallest step within .1 point of the best.

**On signs** the same rule (the mean over the three exams, validation signs of world 1190) goes for "weights and a shift" in the control with .036, .1, .3 and then 1, 3. The closure review tried wider lists for the other arms on 1190 and 1191; there no conclusion moved, and those choices stay.

**Finals.** Only arms whose choice changes are trained again, on the same final seeds 11 to 14 and worlds 1100 to 1103, same cards. All other final numbers stay. No third list. Limit 12 processor minutes, stop at 10.
