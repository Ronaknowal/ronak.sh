# Meta-Learned Data Augmentation & Curriculum: research and design (stage 1)

Row M34. Id `meta-learned-data-augmentation-curriculum` (checked by node import of `navigation.js`: section "Learn the Learning Algorithm", level advanced, planned, no prerequisites entered; no topic note). Short name `learned-data`. Sources read 26 December 2026. Only this file was added to the repository. Pilot programs and outputs: scratchpad folder `learned-data/` (`world.py`, `w1.py` to `w3.py`, `a1.py` to `a3.py`, `o1.py` to `o3.py`, `hand.py`, a `.txt` beside each, `cpu.log`).

**Title:** keep. Example weighting is the third choice and is named in the summary line, not in the title.

## 1. The question and its answer

**Question.** The learner and its loss stay as they are. May we learn *what it is shown*: which examples count, which changed copies are added, and in which order? When is that worth its price against one tuned dial?

**Answer in plain words.** Yes, if a few examples can be trusted to judge the result. All three choices set the same thing: how hard each example pulls. But a small judge is used up quickly. With twelve checked hens, sixty learned weights beat equal weights only if they stop learning early. One dial, "count a checked hen six times as much as a slip", does as well when it is set on earlier flocks. Learned copies help more than one shared strength here, because the kinds of change differ in worth; yet the sentence "turn the reading round and step aside" does as well again. The order matters only while the walk is short, and "end with the calm hens" beats a learned teacher. So: write down what you know about the data first, tune one dial on past tasks, and pay for many learned choices only when the judge is large or past tasks can share the bill.

The simple rivals therefore stand in the opening, in every section with a comparison, in the answer, the closing table and the Readiness line.

**After reading, the learner can**
1. say who judges a choice of data and why the judge may not also give the final score;
2. compute the weight of an example from one training step, by hand, and say what a positive weight does *not* prove;
3. recognise a learned weighting that has begun to copy its judge;
4. write a list of changes as a policy, count its settings, and explain why RandAugment shrank it to two;
5. tell the judge's score of a searched policy from its true score;
6. test an order against random order, against a growing random set, and against weights in the loss;
7. decide between a rule, one dial and a learned choice.

**Prerequisites (exact titles).** Linear & Logistic Regression; Cross-Validation & Hyperparameter Tuning; Meta-Learning Problem Formulation; MAML (Model-Agnostic Meta-Learning). Helpful: Curriculum Learning & Data Mixing Strategies; Image Classification; Meta-Learned Loss Functions & Regularizers.

**Short route:** sections 1 to 5, 7 and 8. Section 6 (teachers) and parts marked "Deeper" can be skipped.

## 2. Taught there, reminded here, new here

| Idea | Owner | Here |
| --- | --- | --- |
| Pacing, difficulty score, two updates in either order, domain mixtures, agreement of a domain's slope with a tuning slope (DoGE), three roles of data | `curriculum-learning-data-mixing-strategies`, sections 4, 5, 8 | One sentence and link. New: a weight for *each example*, cut at zero, inside one step; order against weights |
| "A change is a claim about the label"; table of changes; one sentence on RandAugment | `image-classification`, section 5 | Link. New: the policy as a thing to be chosen, its size, its search, its judge |
| What a change declares irrelevant; one strength dial, three tasks | `ssl-augmentations-invariance-representation-evaluation` | Link. No representation is learned here |
| Learned loss, learned penalty | `meta-learned-loss-functions-regularizers` | One sentence: a loss changes how an error pulls, a weight changes *whose* error pulls |
| Slope through a training step | `maml-model-agnostic-meta-learning` | Reminder. The target of the slope is the weight |
| Slope through a solved fit | `implicit-maml-imaml` | Link at "all the way to the end" |
| Settings carried over from past datasets | `automl-as-meta-learning` | Link. Here one row: a policy set on practice flocks |
| Search methods (controller, evolution) | `automl-neural-architecture-search-nas` | Link. Here only the space and the bill |
| Class weights, resampling | `imbalanced-learning-smote-cost-sensitive-learning` | Link: weights known beforehand |
| Focal loss follows wrong labels too | `loss-functions-ce-mse-focal-contrastive-triplet` | Link at "drop the largest loss" |
| Which example to *ask for* | `active-learning` | One sentence: there labels are bought, here they are there |
| Bandits | `exploration-vs-exploitation-greedy-ucb-thompson-sampling` | Link in section 6 |
| Changes for agents that learn from pictures | `representation-learning-for-rl-curl-drq-data-augmentation` | Link |
| Shaking inputs equals a penalty | `regularization-l1-l2-elastic-net-dropout` | One line (S4) and link |

**Share, split or link:** separate lesson. No published lesson teaches example weighting by a slope, AutoAugment's space, or the judge being used up by such a choice.

## 3. The world: the henhouse perch

A flock sleeps on a perch. Under it sit eight feelers in a row. In the evening a hen settles somewhere on the perch, and we want its weight from the eight readings, without lifting it. To learn the rule we have *slips*: a child read the feelers, put the hen in a basket on the kitchen scale and wrote the weight down. A neighbour has weighed twelve hens with care: the *checked hens*.

- Task = one flock. Example = one hen: eight readings, a weight in kilos. Learner = a straight-line rule with nine numbers, φ, fitted by least squares with a fixed tiny pull to 0 (.003).
- A hen weighs 2.2 kg, spread .4. It stands on two feet, somewhere along the perch, with uneven load. Feelers near the posts give less, alike on both sides. Reading noise .06; careful weighing has noise .12 kg.
- **Which slips count:** 60 slips. On some the basket was not taken off (+.5 kg), on as many others the weight belongs to another hen. Nobody marked which. Share wrong: .2, .4 (main), .6.
- **Which copies:** 20 right slips, too few for nine numbers. A copy changes the readings and keeps the weight: *turn round, step aside, smear, one feeler silent, halves swapped, shake*, and two that lie: *louder*, *louder or quieter*.
- **Which order:** 60 slips. A mark on each says how restless the hen was; the spread of its weight runs from .05 to .8 kg.
- **Score:** *typical miss* in grams on new hens, true weight, calculated from the known averages of the world (400,000 hens drawn once), never from the checked hens. Floor for a straight-line rule 153.5; always saying 2.2 kg misses by 403.

The page says that the flocks are invented, that the three choices use three kinds of slips from the same henhouse, and that the learner is the smallest that shows the effects. "Henhouse" and "perch" are not in the taken list; a practice in Image Classification has hens with photographed eggs, another question.

**One frame for all three choices.** Slope of the learner = Σ_i w_i g_i. A weight changes w_i. A copy adds a new i. An order changes w_i with time.

## 4. Statements, with conditions

**S1. One step, by hand** (`hand.py`). Rule y = φx, loss half the squared miss, φ = 1, step .3. Slips (1, 2), (2, 1), (1, 3); checked hen (1, 2). Slopes −1, 2, −2; checked slope −1. Products 1, −2, 2. Cut at zero, divide by the sum: weights 1/3, 0, 2/3. New φ = 1.5; checked loss .5 to .125. Equal weights give φ = 1.1 and .405.
**What it does not say:** the largest weight goes to the third slip, which is itself a whole kilo off. The product asks "does this slip pull the way the judge wants *now*?", not "is it right?".

**S2. Why the product.** ∂L_v(φ − α Σ w_i g_i)/∂w_i at w = 0 is −α g_i·g_v (chain rule; exact for a differentiable loss; describes small weights only). Checked by small change. Ren and others cut at zero and divide by the sum, so the step size of the weights drops out.

**S3. Through the whole fit.** φ(w) solves A(w)φ = b(w), with A = Σ w_i x_i x_iᵀ + ridge. ∂L_v/∂w_i = g_vᵀ A⁻¹ x_i (y_i − x_iᵀφ). Condition: A invertible; the solution is exact. Learning steps on ln w, 60 weights kept at mean 1.

**S4. Copies in a least-squares fit.** Every change here is a fixed matrix T, so its copies enter only through T A Tᵀ and T b. No copies need to be drawn; the scores are the averages over endless copies. Shaking with spread s adds s² to the diagonal: a penalty. If original and turned copy count the same, the fitted rule is exactly the same from left and right.

**S5. Order.** With constant step a, a one-number learner keeps the share a(1 − a)^(U−k) of slip k after U steps: the last slips count most. An exact fit has no order at all. So an order can act only through a walk that has not finished, or that still jumps.

**S6. The best of many scores.** The judge's score of the winner is below its true score on average, more so for more tries and a smaller judge. Reason: the minimum picks good luck too. No size is claimed beyond what is measured.

## 5. The story

| # | Section | What it adds | Bridge |
| --- | --- | --- | --- |
| 0 | Opening (visible) | Sixty slips, some wrong, unmarked; twelve checked hens. May the twelve decide what the learner hears? Says at once that one dial does as well | |
| 1 | **Three choices, one judge** | Perch drawing; the frame Σ w_i g_i; three heaps: slips, judge, new hens; all equal, checked only, both together | Which slips should count? |
| 2 | **Would this slip have helped?** | S1 by hand, S2 in one line, the third slip as warning; lab 1; Ren's method and its own simple rival "random weights" | One step is short-sighted. What if we go on? |
| 3 | **Sixty weights and a judge of twelve** | S3; judge's score falls, true score falls and rises again; when to stop; one dial beside it; more checked hens; lab 2 | The judge runs out. Does the same happen with copies? |
| 4 | **Copies that keep the label** | The eight changes; policy = kind, share, strength; AutoAugment's space and bill; RandAugment's two dials and why; TrivialAugment's none | We have a space. Now choose in it |
| 5 | **The winner's score is not its score** | 25, 100, 1,000 tries with a judge of 12, 48, 200; two dials, twelve dials, the sentence, one policy from past flocks; lab 3 | So far every slip was there all the time. Does the order matter? |
| 6 | **A teacher who picks the next slip** | Bengio's definition; Graves's teacher; ours with three heaps | What does the teacher know that a rule does not? |
| 7 | **Order is a weight in time** | S5; calm first, restless first, growing random set, end with the calm; averaging the walk; the exact fit with weights by mark; Wu and others | When is any of it worth it? |
| 8 | **Rule, dial or learned choice** | Closing table, answer to the opening, what to report | Practice, Readiness, reading |

Section 7 does not depend on section 6; it names the teacher's row in half a sentence.
Deeper parts: S3 derived; Meta-Weight-Net (a weight as a function of the loss); learned probabilities in RandAugment section 4.7; bias of progress signals.

## 6. Pilot numbers

Development flocks only (seeds 1, 100, 200 to 212, 300 to 340, 400 to 422), 300 flocks each, mean of the typical miss in grams, standard error 1 to 3 unless said.

**6.1 Weights, 60 slips, 12 checked, checked hens also in the final fit** (`w2.txt`, `w3.txt`). "Set before" = one value for all flocks, best of the list on these same development flocks, so slightly flattering for every arm alike. "By this judge" = chosen for each flock on its twelve hens (leave one out, 20 values; for the learned weights four folds, 10 stopping points).

| Arm | wrong .2: set before | .4: set before | .4: by this judge | .6: set before |
| --- | --- | --- | --- | --- |
| all slips equal, checked not used | 213 | 253 | – | 298 |
| checked only | – | – | 337 | – |
| both, a checked hen counts as one slip | 201 | 232 | – | 268 |
| **both, one weight** (2.7, 5.5 to 8, 11) | 196 | **212** | 236 | **226** |
| drop the largest loss + checked | 194 | 228 | 225 | 265 |
| soft trust by the gap to "both" + checked | 192 | 209 | 233 | 228 |
| **sixty learned weights** + checked | 194 | **210** | **224** | 227 |
| fit on slips, offset and slope from checked | – | – | 248 | – |
| told the two causes (mixture fit) | 202 | 218 | – | 236 |
| only the right slips + checked (limit) | 183 | 191 | – | 206 |

Two batches of flocks (seeds 200 and 210) are mixed in this table; they differ by up to 4. The finals use one batch.
Reading: set before, one dial, soft trust and sixty learned weights lie within 3 g at .4 and .6. Chosen on the twelve hens alone, learned weights (224) and dropping (225) are ahead of the one dial (236).

**Learning on** (.4 wrong, with checked): 0, 2, 4, 6, 8, 10, 13, 16, 20, 30 steps give 231, 220, 214, **211**, 212, 214, 219, 223, 229, 242. In the first pilot (basket only) 100 and 300 steps gave 277 and 310, close to checked only (333). The best number of steps is inside the list. Wrong slips have weight .85, right ones 1.10 after six steps: the sixty weights hardly separate right from wrong.

**Size of the judge** (.4 wrong; learned by folds / one weight by leaving one out / checked only): 6 hens 239 / 260 / 443 (counting a checked hen as one slip: 242); 12: 224 / 236 / 337; 24: 204 / 205 / 230; 48: 185 / 187 / 191.

**Step by step as in Ren and others, our small version** (whole heap each step, start at 0): best 253 at rate .03 to .1, no better than equal weights (253); 338 at rate .3. This is not their setting (networks, mini-batches of 100, falling rate). It is searched again in E2 and no sentence says "their method fails".

**6.2 Copies** (`a1.txt` to `a3.txt`). 20 right slips; no copies 235.

| Choice | Judge of 12 | Judge of 48 | Judge of 200 |
| --- | --- | --- | --- |
| two dials for six honest kinds, 25 tries | 202 | 196 | – |
| twelve dials, 25 tries: judge says / is | 192 / **195** | 210 / **187** | – |
| twelve dials, 1,000 tries: says / is | 179 / **196** | 202 / **182** | – |
| all eight kinds: two dials, 25 tries | 213 | 204 | 201 |
| all eight, sixteen dials, 25 tries: says / is | 200 / 200 | 216 / 193 | 221 / 189 |
| all eight, sixteen dials, 5,000 tries: says / is | 178 / 197 | 202 / 183 | 210 / 177 |

The checked hens' score holds their weighing noise (.12 kg), so "says" and "is" are printed on the same scale in the finals: noise is taken off (√(says² − 120²) on the mean square). The *movement* is unaffected: with twelve hens, from 25 to 5,000 tries the judge promises 22 g more and 3 g arrive.

Rows without any search on the flock: turn round, one dial: 196 to 205; **turn round and step aside, one dial: 186 to 195**; one policy of twelve dials, set on 10, 40 or 200 practice flocks: 188, 187, 185. Alone, best strength: turn 199, step aside 194, smear 204, halves swapped 206, shake 234, one silent 235, louder never helps (370 at full strength). With 60 slips: none 185, two dials 181, twelve dials 177 (judge of 12).

So the published lesson "two dials are enough" does **not** hold in this world: the kinds differ much in worth. In RandAugment they were a chosen list of 14 for pictures. The page says so and does not explain their result away.

**6.3 Order** (`o2.txt`, `o3.txt`). One slip per step, rate and its fall searched for each arm (7 x 3 values). Exact fit: equal 220, by mark 194.

| Order | 300 steps: end | mean of second half | 1,800 steps: end | mean of second half |
| --- | --- | --- | --- | --- |
| all, random | 320 | 273 | 253 | 230 |
| set grows, calm first | 320 (random then 318) | – | 246 (247) | – |
| set grows in random order | 326 | – | 251 | – |
| set grows, restless first | 332 | – | 265 | – |
| calmest 40% only | 286 | – | 233 | – |
| **set shrinks to the calm** | 268 | **243** | 218 | **205** |
| random, step weighted by mark | 313 | 292 | 223 | 224 |
| teacher with three heaps, judge of 12 | 296 | 269 | 224 | 209 |

Reading: easy first gains nothing over random; ending with the calm gains much; the teacher finds about half of that (its share of restless hens falls from .13 to .07). Averaging the walk helps every order. With 1,800 steps no order reaches the exact fit with weights.
At 300 steps some arms choose rate 1.8. The rate is measured against the length of the reading, where 2 is the limit at which the walk stops settling, so the list cannot be widened there. 1.9 is added in the finals.

**6.4 Changed after a look.** The first version of 6.1 had one cause only (basket). There "offset and slope from the checked hens" reached 224 and 219, about level with learned weights (214 set before, 225 by folds), and a mixture fit told the basket 206. The second cause was added because a flock with one known cause needs a correction, not weights. This weakens that rival. The page says it, with these numbers, and the basket-only flock stays as a control (E3).
The order pilot `o1.py` compared single sorted passes; one pass from a standing start was hardly better than always saying 2.2 kg (380 to 400 against 403). It was replaced by drawing from a changing set, as in the papers.

**6.5 Computing used:** 308 processor seconds (5.1 of 20 minutes; `cpu.log`). Stop and ask at 16.

## 7. Experiment plan, fixed now

Choosing on practice flocks 501 to 503 (300 flocks each); finals on seeds 601 to 609, opened once, 1,000 flocks per row. Interval: paired differences over flocks, t. Every list is printed on the practice flocks before the finals; if the last step still climbs, all arms' lists are widened.

| Run | Content | Minutes |
| --- | --- | --- |
| E0 | lists of all dials, three shares of wrong slips, six and eight kinds, two lengths | 2.0 |
| E1 | table 6.1, "set before" and "by this judge", wrong .2, .4, .6, and 0 | 3.0 |
| E2 | step by step after Ren: rate x length x start (0, equal fit) x heap (all, 10 slips), with checked hens in the final fit | .8 |
| E3 | judge of 6, 24, 48 at .4; basket-only control | 1.7 |
| E4 | copies: judge 12, 48, 200; 1 to 1,000 tries; six and eight kinds; rules; one policy from 10 and 40 practice flocks | 1.5 |
| E5 | orders of 6.3, two lengths, end and averaged; teacher with two sharpnesses | 1.2 |
| **Sum** | | **10.2; with the pilots 15.3** |

Cut, written now: if E1 passes 4 minutes, all rows of E3 to E5 use 500 flocks. Equal budget: 20 tries for each dial chosen on a flock; the learned weights get 10 stopping points and four folds and are named as using more fits (their bill is a column).

| Claim | Success | What could come out otherwise |
| --- | --- | --- |
| Learned weights beat equal weights and checked only at .4 | upper end below 0 | then nothing to explain |
| One weight, set before, draws with learned weights, set before | whole interval within ±4 g at .4 and .6 | the better one is named |
| Chosen on twelve hens, learned weights beat the one weight | upper end below 0 | the dial is enough in both cases |
| Same against dropping the largest loss | direction and interval only; pilot 224 to 225 | |
| Learning on ruins it | 30 steps worse than the chosen number, lower end above 0 | no harm here |
| Twelve dials beat two at 25 tries, judge of 12 | upper end below 0 | RandAugment's lesson holds |
| Judge's promise from 25 to 1,000 tries larger than the true gain | lower end of the difference above 0 for a judge of 12 | the judge is not used up |
| "Turn and step aside", one dial set before, draws with one policy of twelve dials from 40 practice flocks | within ±4 g | copies are worth learning |
| Calm first (growing set) against random at 300 steps | interval only; "no gain" if within ±6 g | |
| Ending with the calm beats random and teacher, end and averaged | upper end below 0 in all four | named where it fails |

## 8. Drawings

1. The perch from the front: posts, eight feelers, a hen on two feet, eight bars of readings below; beside it a slip and the basket (section 1).
2. Three heaps, slips, judge, new hens, with arrows for what may flow where; no arrow from new hens back (1).
3. The hand step on one line for φ: three pulls, the judge's pull, the new place with learned and with equal weights (2).
4. **Main picture:** learning steps across, typical miss up: the judge's line falling, the true line falling and rising; one dial and checked only as labelled levels (3).
5. Eight changes as small bar rows, original above, copy below, with "weight still true?" (4).
6. Two policies as tables of dials: AutoAugment's slots, RandAugment's two dials (4).
7. Tries across, judge's promise and truth as a widening gap, for 12, 48, 200 hens (5).
8. Who is in the set over time for each order, as filled areas; below it the share each slip keeps at the end (7).
No green; right and wrong slips differ by shape as well.

## 9. Labs (open with a result)

- **Lab 1, one step:** three slips and one checked hen can be dragged on y = φx; step size. Shows slopes, products, weights, new φ, both losses. Practice 1's values are not in the opening state.
- **Lab 2, let the judge go on:** one of eight stored flocks; number of learning steps; number of checked hens 6, 12, 24. Shows slips sized by weight, the judge's miss, the true miss, one dial beside it. Caption: single flocks, so other numbers than the table's averages.
- **Lab 3, build a policy:** share and strength for three kinds (turn, step aside, louder), solved live from S4; the eight weights of the rule from left to right; judge of 12 against truth. Button "try 25 at random".

## 10. Practice (answers here only)

1. **By hand.** φ = 2, step .3, slips (1, 1), (1, 4), (2, 6), checked (1, 3). Slopes 1, −2, −4; judge −1; weights 0, 1/3, 2/3; φ = 3, checked loss .5 to 0; equal weights 2.5 and .125 (`hand.py`).
2. **A right slip with weight 0.** Build one. For example φ = 1, checked (1, 2), slip (1, .9) of a hen for which .9 is right: slope .1, product −.1. Weight 0 does not mean wrong.
3. **Count the settings.** Five kinds, four strengths, three shares each: 12^5 = 248,832; one shared strength and share: 12.
4. **Judge a report.** "Our policy scores 97.4 on the validation set after 15,000 tries; the usual flips score 96.9 there." Missing: a fresh test set, the same number of tries for the rival, random policies from the same space, the bill.
5. **Does this change keep the label?** Turning the reading round when one feeler near the left post is broken. No longer honest: the world has lost its symmetry.
6. **Coding.** Use the restless marks as weights in the fit, w = 1/(s² + c), and tune c. To be run on practice flocks before it is printed.
7. **Open.** The checked hens were all weighed in winter plumage. What do learned weights learn? They follow the judge, its bias included. Success: name a check with a second judge.

## 11. Symbols

Kept: α the learner's step, J steps, φ the learner's numbers. In this lesson the outer loop learns weights, dials or an order, so θ is not used; said once.

| New here | Meaning | In the papers |
| --- | --- | --- |
| w_i | weight of slip i (bare w is M7's or M24's elsewhere; always with index here) | w_i |
| g_i; g_v | slope of slip i; slope of the checked hens (M13's v_i is the slope of the query loss) | ∇f_i; ∇f^v |
| T | matrix of one change (not a task, which stays script T; not M17's box) | operation |
| U | steps of a walk in section 7 (M1's U(θ, S) is not used here) | T |
| N, M | RandAugment's own letters, quoted once: changes in a row, shared strength. Not ways and meta-batch | N, M |

Words: *slip*, *checked hen*, *judge* (papers: clean or meta-data, validation set), *practice flocks* (past tasks), *set before* / *by this judge*, *copy*, *kind of change*, *policy*, *says / is*, *restless*, *end with the calm*, *teacher*. *Typical miss* as in M6.
World to reserve: henhouse perch with slips and checked hens. Seeds 501 to 503, 601 to 609.

## 12. Links

Out: every owner in section 2. In, proposed for the coordinator: one sentence in Image Classification section 5 (after RandAugment), in Curriculum Learning & Data Mixing section 8 (from domains to single examples), and in Meta-Learned Loss Functions & Regularizers (already links here).

## 13. Claim ledger

[T] the paper's own text read at the cited part (text taken from its PDF). [A] arXiv abstract page only, through a reader that summarised it. Numbers are looked at once more on the PDF page before stage 2 prints them.

| Claim | Source and place | Conditions | Read |
| --- | --- | --- | --- |
| Weight = product of slopes after one step on a clean batch, cut at 0, divided by the sum | Ren et al., arXiv 1803.09050, sec. 3.1, algorithm 1 | clean set small and unbiased | T |
| CIFAR-10, 40% labels flipped evenly, WRN-28-10: plain 67.97, random weights 86.06, learned 86.92; with 1,000 clean pictures: clean only 46.64, plain then tuned on clean 78.66, random then tuned 86.55. CIFAR-100, same block with 1,000 clean pictures: random then tuned 58.54 ± .52, learned 61.34 ± 2.06 (58.01 is random weights without tuning, from the other block) | same, table 1 | 5 splits | T |
| 40% flipped to one class, ResNet-32, 10 clean per class: learned 86.73, plain with early stop then tuned 85.19 | same, table 2 | CIFAR-10 | T |
| Down to 15 clean pictures costs about 2 points; tuning on clean catches up near 1,000 | same, sec. 4.3, fig. 4 | CIFAR-10, 40% to one class | T |
| Without noise slightly worse than plain, because of the judge's own sampling | same, sec. 4.3 | authors' reason | T |
| Weight as a function of the loss, one hidden layer of 100; learned shape falls with the loss under label noise | Shu et al., arXiv 1902.07379, sec. 2.1, 4.2, fig. 1 | 1,000 clean pictures | T |
| 16 operations, 10 strengths, 11 probabilities; two in a row per sub-policy, five sub-policies; about 15,000 policies per dataset; search on 4,000 pictures of CIFAR-10 | Cubuk et al., arXiv 1805.09501, sec. 3, 4.1 | | T |
| Error 2.6% learned, 3.0% with random probabilities and strengths, 3.1% wholly random policies (the text calls the last "accuracy") | same, sec. 5.1 | CIFAR-10, WRN-28-10, 20 runs | T |
| Carried from CIFAR-10 to SVHN: slightly better than plain, less than SVHN's own policy | same, sec. 5 | | T |
| Two dials: N changes in a row, one shared strength M; space about 10^2 against 10^32 | Cubuk et al., arXiv 1909.13719, table 1, sec. 3 | 14 kinds | T |
| Best strength grows with network and with training set, so a small stand-in task misleads | same, sec. 4.1, fig. 3 | CIFAR-10, 20 starts | T |
| On CIFAR-10, 1 value of N and 5 of M tried on 5,000 held-out pictures | same, sec. 4.2 | | T |
| Some colour changes hurt on average; more kinds together still do well | same, sec. 4.6, table 5, fig. 4 | WRN-28-2 | T |
| Learned probabilities: 87.4 against 86.8 | same, sec. 4.7, table 6 | WRN-28-10, 4,000 pictures | T |
| One change per picture, random strength, no dial; level with or ahead of searched policies on almost all tasks; needs tuning for object detection | Müller and Hutter, arXiv 2103.10158, sec. 3, 4.1, 7 | picture classification; 10 runs, ImageNet 5 | T |
| A curriculum: weights of examples and entropy of the training distribution both grow | Bengio et al. 2009, sec. 3 | their definition | T |
| Shapes: two-stage curriculum better; a net trained on the union of both sets stayed worse | same, sec. 5 | rules out "more examples" | T |
| Teacher as a bandit rewarded by learning progress; uniform choice "a surprisingly strong benchmark" | Graves et al., arXiv 1704.03003, sec. 2.2, 3.1, 5 | LSTM tasks | T |
| Scoring progress on the target itself is noisy | same, sec. 3.1, target prediction gain | | T |
| On standard benchmarks curricula gain little, a growing random set does as well; easy first helps with short training or noisy labels, hard first does not | Wu, Dyer and Neyshabur, arXiv 2012.03107v3 (ICLR 2021) | | A |

**Wu and others, stopped.** The PDF was over my reader's size limit. OpenReview then showed a browser check, so I stopped with this document. No figure and no count from it is used; only the abstract's findings are.

## 14. Open questions

1. arXiv's own page lists an HTML version of Wu and others. May I open it, given the browser check at OpenReview? Without it section 7 rests on the abstract, which is enough for the sentence planned.
2. The result is again that a sentence with one dial does as well as the learned rule, as in M33. New here is *why*: the judge is used up. Agreed as the centre?
3. "Set before" needs practice flocks. The story then has past tasks, which fits the module, and the table shows both ways of setting. Too much for one table on a phone? My plan: two tables.
4. Section 6 (teachers) is off the short route. Agreed?

DESIGN READY

---

## Design review (26 December 2026, by the SSL reviewer)

**APPROVED WITH CHANGES.** The henhouse, the frame Σ w_i g_i and the used-up judge make one lesson. The centre becomes stronger than designed: with an equal list the one weight is as good even when the twelve hens choose it, and a judge of twelve *new* hens at each step shows directly that reuse is the cause. Two rivals were set up too weakly: the one weight "by this judge", and the correction in the basket-only flock.

Checked with own programs (`scratchpad/smreview/m34`: `own.py`, `weights.py`, `judge.py`, `copies.py`, `order.py`, `ren.py`), own drawing of the world, own flocks (seeds 801 to 841, not to be used in the finals), 300 or 500 flocks for each row. 1.9 processor minutes. My floor is 152.9 g, the author's 153.5.

### 1. The hand step
Derived again: products 1, −2, 2; weights 1/3, 0, 2/3; new φ 1.5, checked loss .125; equal weights 1.1 and .405. Practice 1 is right as well. The learner takes from it: *the product asks whether this slip pulls the way the judge wants now; it does not ask whether the slip is right.* A slip that is wrong by a kilo gets the largest weight because it pulls furthest in the wanted direction. Say also that the weights are measured in one step from one place: from φ = 3 the same slip would be useless.

### 2. The centre

**Set on other flocks** (chosen on 500, scored on 500 new ones):

| | one weight | sixty learned weights | learned minus one weight |
|---|---|---|---|
| two causes, .4 wrong | 213.1 (weight 7.9) | 211.3 (4 steps) | −1.8 ± .7 |
| two causes, .6 wrong | 227.0 (11.4) | 226.9 (4 steps) | −.1 ± .7 |
| basket only, .4 wrong | 217.6 (11.4) | 215.1 (8 steps) | −2.5 ± 1.1 |

So "as good within 4 g" holds on unseen flocks. The learned weights are ahead by a hair at .4: say "within 2 or 3 grams", not "exactly as good".

**Chosen by the twelve hens alone.** The 236 against 224 comes from the *list*, not from the method. The one weight could choose up to 300, where it scores far worse. The learned weights could only choose among settings that all score between 211 and 242. With a list from 1 to 30 (10 values):

| | wide list | list 1 to 30 | sixty learned weights | list 1 to 30 minus learned |
|---|---|---|---|---|
| .4 wrong | 236.0 | **223.2** | 224.0 | −.8 ± 2.1 |
| .6 wrong | 251.7 | **237.9** | 244.2 | −6.2 ± 2.5 |
| basket only | 243.4 | 228.3 | 229.4 | −1.1 ± 2.2 |

At .6 the lead of the one weight disappears when the learned weights may also count a checked hen six times (237.8, change 8).

**The true sentence:** "Chosen on the twelve hens alone, one weight does as well as sixty learned ones, as long as its list holds only sensible values. A list that also offers wild values costs 12 grams: that is the used-up judge once more." This is a better lesson than the old one. Print both lists.

**Is the reason shown?** Not in the design; now it is. Learned weights, .4 wrong, fit on the slips only:

| Judge | 0 steps | 10 | 20 | 40 | 150 |
|---|---|---|---|---|---|
| the same 12 hens | 251 | 214 | 228 | 250 | **303** |
| the same 48 | 251 | 185 | 184 | 186 | 189 |
| the same 400 | 251 | 168 | 160 | 157 | 157 |
| **12 new hens at each step** | 251 | 184 | 168 | 161 | **158** |

The method finds the right weights if the judge is new each time (right slips 1.34, wrong ones .49). The same twelve, asked again and again, ruin it, while their own score falls to 0. This control belongs into the main picture (drawing 4). It uses 1,800 hens in all, and the page says so: it is a control, not advice.

### 3. The world that was changed after a look
Fair to keep, with both printed, but the control must hold its strongest simple rival. In the basket-only flock **one number from the checked hens, the average offset, gives 211.1**. That is 18 g better than the learned weights chosen by the same twelve (229.4), and better than anything set before. "Offset and slope" (221.4) spends the hens on a slope that nobody needs. With two causes the offset fails (240.6). So the learner gets the right general advice, and it should be printed as such: *one known cause: correct it. Several causes, unmarked: weigh.* The basket-only row stands on the short route, in the first of the two tables, not in a footnote.

### 4. Copies
All confirmed on other flocks: no copies 241; turn and step aside 186 to 195; two dials 202 (judge of 12); twelve dials 193 after 25 tries. Judge of 12, sixteen dials, noise taken off: from 25 to 2,000 tries the judge promises 24 g, 4 arrive. The tries are random and independent for each flock, so their order plays no part.

Missing rival: **a random policy, not chosen at all**: 212 with the six honest kinds, 245 with all eight (worse than no copies). It is the henhouse's TrivialAugment and shows what the choice of kinds is worth before any search.

**How far against RandAugment?** The sentence stays at: "In this henhouse the kinds differ much in worth, so one shared strength loses 7 to 10 grams. RandAugment was tested on a chosen list of 14 changes for pictures." Its own tables point the same way: some colour changes hurt on average (table 5), and learned shares gave 87.4 against 86.8, with AutoAugment at 87.7 (table 6, WRN-28-10, 4,000 pictures). Print these three numbers together. No sentence says that the paper is wrong or that its result fails.

### 5. Order
- The weighted walk was held back. Its weights were divided by the largest one, so its mean step was far smaller, and rate 1.8 was the end of the list. With mean weight 1 and a cap for the single step at 1.9:

| | 300 steps: end / averaged | 1,800 steps: end / averaged |
|---|---|---|
| random | 312 / 266 | 241 / 229 |
| random, weight by mark | 288 / 253 | **210 / 200** |
| end with the calm | **266 / 242** | 217 / 205 |
| both | 281 / 255 | 220 / 207 |

  Exact fit: equal 217, by mark 193. So the order wins on the short walk, and the weight on the long one.
- Is order a good question when an exact fit exists? Yes, if asked like this: *order is a way of weighing for those who cannot solve.* The exact fit is the measure, not a rival that spoils the section. Its sentence: "If you can solve, give weights and forget the order."
- About networks the world says nothing. Print only the abstract of Wu and others, and one rule for reading: a claimed gain from an order needs random order, a set that grows at random, and weights in the loss, at the same number of steps.
- Rates at the edge: 2 is a real limit of this walk. Say so once.

### 6. Ren and colleagues' rule
The whole heap in each step was unkind to it. With 10 slips drawn per step and a falling step size (one set of 300 flocks, 1,000 steps): learned **248**, equal 258, random weights 262. So it helps a little here. It stays behind simply adding the twelve hens to the slips (230 with weight 1; other flocks). **Keep it, in this version**, with random weights as rival as in the paper, and with the list of rates and steps widened (rate .4 and 1,000 steps were at the edge for all three). One line in the table. Beside their numbers print the conditions: with 1,000 clean pictures, random weights then tuned 86.55 ± .24, theirs 86.92 ± .19.

### 7. Too much for a first reader?
As designed, yes. One idea carries the page: **how much may a small judge decide?** Weights and copies are two tests of it. Order is not, it is about unfinished walks. So:
- Sections 1 to 5 as planned, in two tables (set before; by this judge).
- Order becomes **one short section** on the route: S5, the table above, one drawing.
- Teachers go into a deeper branch behind it.
- Seven sections and the closing one, body at most 4,800 words.

### Changes, by weight
1. The one weight with a sensible list beside the wide one; answer, opening and section 3 rewritten ("beat equal weights only if they stop early" stays true, "ahead of the one dial" does not).
2. The control with a new judge at each step, in the main picture.
3. Offset alone as rival in both flocks; the general advice of point 3.
4. The weighted walk with mean weight 1; new sentence for order; section shortened, teachers off the route.
5. Ren's rule with small heaps, random weights, wider list.
6. A random policy as a row; RandAugment's own three numbers.
7. "Set before" always on practice flocks other than those scored (planned; my numbers say it will hold).
8. The learned weights' final fit with checked weight 1 and 6, so that both arms may count a checked hen more than once (6 was better by 2 to 6 g for the learned weights too, when chosen by folds).
9. Practices 6 and 7 only after they have been run. Lab 2 may show the new-judge control as a switch.

### Borders
M33: there the *shape of the loss* was found and said in one sentence; here the finding is about the **judge**. That is different enough, if the page does not end on "one dial does as well" but on "a small judge can decide only little". S1: changes for a representation without labels. M35: settings from past data sets. M13, M16: slopes through a step and through a solved fit. Curriculum Learning & Data Mixing owns pacing and mixtures. Image Classification section 5 owns the table of changes. Label noise as such has no lesson of its own among those the design lists; one sentence.

### Sources
Seen in the author's text copies: Ren (table 1, random weights, 15 clean pictures), AutoAugment (3.0 and 3.1% random), RandAugment (tables 5 and 6), Bengio (entropy, union of both sets), Graves (uniform choice a "surprisingly strong benchmark"), Meta-Weight-Net (100 nodes). All as in the ledger. TrivialAugment: "almost all" with **SVHN as the exception named by the authors**; add it. Wu and others: abstract page only. The author's question whether arXiv's HTML version may be opened is the coordinator's to decide; until then the abstract carries the section.

### Computing
Used 5.1, plan 10.2. Additions: new-judge control about .3, second list and offset about .4, Ren with small heaps about .5, order about .2. Shortening the teacher's runs saves about .3. Together **about 16.4; limit 18 of 20**. The rule "ask at 16" is replaced by this limit.

---

## Author's answer to the design review, and the frozen plan (stage 2, written before any final run)

The coordinator approved with changes and allowed arXiv's own version of Wu and others. The numerical points were checked with the final programs (`public/learn-code/learned-data/`) on practice flocks only.

### My check of the reviewer's figures (practice seeds 501 to 503, 511, 521)

| Point | Reviewer | Mine | |
| --- | --- | --- | --- |
| One weight by twelve hens, wide list / list 1 to 30 / learned, .4 wrong | 236 / 223 / 224 | 233 / 221 / 225 | agreed |
| Same, .6 wrong; learned with checked count 6 | 252 / 238 / 244; 238 | 247 / 234 / 240; 235 | agreed |
| Same 12 hens, 0 / 10 / 150 steps; 12 new each step, 150 | 251 / 214 / 303; 158 | 250 / 215 / 304; 158 | agreed |
| Offset alone, basket only / two causes | 211 / 241 | 211 / 235 | agreed |
| Random policy, six / eight kinds | 212 / 245 | 211 / 244 | agreed |
| Random order, 300 steps, end / averaged; end with the calm | 312 / 266; 266 / 242 | 309 / 266; 262 / 239 | agreed |
| Random by mark, 1,800 steps | 210 / 200 | 212 / 201 | agreed |
| Ren with heaps of ten: learned / equal / random weights | 248 / 258 / 262 | 239 / 249 / 253 (2,000 steps and rate .8 added; best now inside the list or on a plateau) | same order |

New on the practice flocks: **dropping the largest loss draws as well** once a checked hen may count six times (211.3 against 211.2 and 212.5 at .4). And set before, the learned weights *shrink towards the one dial*: at .6 wrong the best setting is two learning steps and a checked hen counted twelve times.

### What was done with each change

| Change | Done |
| --- | --- |
| 1 two lists | both printed for the one weight |
| 2 new-judge control | main picture, with 48 and 400 |
| 3 offset alone | row in both flocks; advice printed |
| 4 weighted walk | mean weight 1, cap 1.9; section 6 is the only section on order |
| 5 Ren with small heaps | rates .1 to .8, 300 to 2,000 steps, equal and random weights as rivals |
| 6 random policy | row for six and eight kinds; 87.4, 86.8 and 87.7 together |
| 7 practice and final flocks apart | settings files written by `practice`, read by `final` |
| 8 checked count | set before: 1, 3, 6 or 12 for "learned" and "drop"; by this judge: 1 and 6 printed |
| 9 practice tasks | run before printing (`practice_checks.py` in this folder) |

### Frozen settings
As in `settings-weights.json`, `settings-copies.json`, `settings-order.json`. Lists were looked at: one weight .3 to 300, best inside; steps 0 to 30, best 2 to 8; checked count 12 is the end of its list at .6 wrong and in the basket-only flock, but the one weight's finer list has its best at 11.4 there, so it is not cut off; drop 0 is a natural end; copies 16 per slip is flat (201.9 against 202.4 at 8); rate 1.9 is next to the walk's limit of 2.

### Final flocks
Weights: seeds 601, 611, 621, 631, 641 (1,000 flocks each); judge sizes 608, 626, 650 and new-judge control 604 (500 each); copies 605 (1,000; draws 612, 614); order 607 (1,000; draws 608). Opened once. The review said 601 to 609; two more were needed because every flock table gets its own seed.

### Success lines

| Claim | Success | Otherwise the page says |
| --- | --- | --- |
| A. Learned weights, set before, beat equal weights and checked only (.4) | upper end below 0 | no gain |
| B. One weight, set before, is level with learned weights, set before (.4, .6) | whole interval within ±4 g | the better one |
| C. By twelve hens, one weight with the sensible list is level with learned (.4) | whole interval within ±4 g | the better one |
| D. The wide list costs the one weight against learned (.4) | upper end of learned minus wide below 0 | no cost |
| E. Learning on with the same twelve ruins it; new hens at each step do not | 150 steps worse than 10 for "same 12"; "12 new" lower at 150 than at 10 | the reason is not shown |
| F. Offset alone beats learned by the same hens, basket only; loses with two causes | sign, interval clear of 0 in both | named |
| G. Twelve dials beat two at 25 tries, judge of 12 | upper end below 0 | RandAugment's lesson holds |
| H. Promise larger than arrival, 25 to 1,000 tries, judge of 12 | lower end above 0 | judge not used up |
| I. Two named kinds, set before, level with one policy from 40 flocks | within ±4 g | named |
| J. End with the calm beats random order in all four | upper ends below 0 | named |
| K. Calm first against random, 300 steps | interval; "no gain" if within ±6 g | gain named |
| L. Weight by mark beats end with the calm at 1,800 steps; reverse at 300 | sign, clear of 0 | named |
| M. Ren's rule beats equal and random weights in heaps | sign, clear of 0 | named |

### Computing and cuts
Used so far: 308 (stage 1) + 83 + 3 + 85 + 21 = 500 processor seconds (8.3 of 18 minutes). Finals estimated at 3 to 4 minutes, practice checks under 1. Cut: if the sum passes 16 minutes before the end, drop the shares .2 and 0, then the judge sizes.

---

## Outcomes of the frozen plan (after the finals)

Typical miss in grams; ± is half a 95% interval of the paired difference.

| Claim | Result | Success? |
| --- | --- | --- |
| A | learned minus equal −39.2 ± 1.9; minus checked only −123.3 ± 5.3 | yes |
| B | learned minus one weight −1.5 ± .5 (.4); −.5 ± .3 (.6); −3.5 ± .7 (basket only) | yes; learned ahead by a hair |
| C | by twelve hens: learned minus one weight, list 1 to 30: +1.0 ± 1.3 (.4); +6.0 ± 1.6 (.6, dial ahead); −.6 ± 1.5 (basket) | yes |
| D | learned minus one weight, wide list: −9.8 ± 2.2 | yes |
| E | same 12: 216 at 10 steps, 304 at 150; 12 new: 185 and 158 | yes |
| F | learned minus offset: +16.7 ± 2.3 (basket only), −16.1 ± 2.4 (two causes) | yes |
| G | twelve minus two dials, 25 tries: −8.7 ± 1.1 | yes |
| H | promised minus arrived, per flock: 17.0 ± 1.2 | yes (page prints the change of the means: 16 promised, 1 arrived) |
| I | two named kinds minus one policy from 40 flocks: +.1 ± .1 | yes |
| J | end with the calm minus random: −53.4, −26.5, −27.4, −26.3 | yes, all four |
| K | calm first minus random, 300 steps: −5.8 ± 5.9 end, −4.9 ± 2.9 averaged; 1,800: −6.4 ± 2.2, −8.2 ± 1.2 | "no gain" not met: a small gain, said on the page |
| L | end with the calm minus weight by mark: −16.8, −11.9 (300); +4.2, +3.7 (1,800) | yes |
| M | equal minus Ren +8.5 ± 2.2; random minus Ren +11.6 ± 2.3 | yes |

Not foreseen: **"drop and count a checked hen six times" is the best row by twelve hens at .4** (217.6; 5.0 ± 1.5 below the one weight, 3.7 ± 1.8 below learned with count six). At .6 and basket only it is level. With 20% or no wrong slips every choice by the twelve hens loses to "count each once, choose nothing". Both are on the page.

Added after the finals and marked so on the page: `past_flocks.py`, because "set before" used the exact score on practice flocks, which nobody in the story could have. With the checked hens of 10 past flocks the one weight ends at 216, with 40 at 214.

Correction to section 3: "always the average" misses by 400 g (the spread itself), not 403; the pilot's formula mixed the drawn and the true mean.

**Wu, Dyer and Neyshabur:** arXiv's own HTML of version 3 was opened with the coordinator's leave, through a page reader that summarises (mark H). Used: 180 pacing functions with three orders, CIFAR-10 and CIFAR-100, ResNet-50 (sec. 4); three ways to average the ordinary runs, no order significantly better against the best of 180 groups (sec. 4); easy first helps at 352 and 1,760 of 35,200 steps and with labels permuted by 20 to 80% (sec. 5). RandAugment table 6, Ren table 1 and the SVHN sentence of TrivialAugment were read again in the papers' text [T].

**Computing:** 500 before the finals, 127 + 28 + 20 finals, 12 past flocks, 4 practice checks: 691 processor seconds, 11.5 of 18 minutes. No cut was needed. (check_claims.py takes a few seconds more each time.)
