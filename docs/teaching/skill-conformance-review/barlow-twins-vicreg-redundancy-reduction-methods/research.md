# Barlow Twins & VICReg (Redundancy Reduction Methods): stage 1 design

Topic id `barlow-twins-vicreg-redundancy-reduction-methods`. Row S5, short name `decorrelate`, CSS prefix `ssld-`. 25 December 2026. Nothing is built.

## 1. Question and answer

**Question.** With nothing to push away, what stops every picture from getting the same answer?

**Answer in plain words.** Two rules about the *columns* of the answer sheet. Look down one output over a batch: it must not be the same for every picture. Look at two outputs side by side: they must not say the same thing. The first rule forbids one answer for all. It does not forbid one question asked 32 times; the second rule does. Agreement between two views then decides *which* questions are worth asking. Remove agreement and the sheet is full of variety that means little.

**Opening (plain visible paragraph).** A lost-luggage office photographs every suitcase twice, at the desk and again in the store. Two clerks each see one of the photographs and fill in a card with 32 empty boxes. Nobody tells them what to write; the only rule is that the two cards for one suitcase must match. By evening every pair of cards matches perfectly, and the office cannot find a single suitcase. Every box on every card says "case". What rule should the office add, and is one enough?

Closed in section 7 (one is not enough) and in one plain sentence near the end.

**Outcomes.** The reader can
1. say what each of the three terms forbids, and which cheat survives when it is removed;
2. work out a small cross-correlation matrix and its Barlow Twins loss by hand;
3. compute an effective rank, say at which layer, and say what it cannot tell;
4. explain why a wide output changes the meaning of a fixed off-diagonal weight, and choose the weight again when the width changes;
5. say which functions of a picture are kept first (the canonical correlations), and why "decorrelated" is not "one property per output";
6. read a training log and name the missing or misweighted term.

## 2. Story, section by section

| # | Section | What it adds, and why it is needed | Bridge |
|---|---|---|---|
| 1 | Two clerks, one suitcase | View, partner, h and z in two sentences (links). Rule one: the cards match. The cheapest perfect card is a constant. | So the boxes must vary. How much, and measured over what? |
| 2 | Every box must vary | Look down a column of the batch. Variance term as a hinge on the **standard deviation**; one-output balance by hand: agreement r gives std min(1, mu/(4 lambda (1-r))). A hinge on the variance would let a doubtful output go to exactly 0. | All 32 boxes may now ask "is it blue?" |
| 3 | No two boxes alike | Covariance between columns; VICReg complete, with code. Lab 1: three switches. The cheat that survives each switch. | Three weights to set. Can one table hold all three rules? |
| 4 | One table for all of it | Barlow Twins: standardise, then one cross-correlation matrix. Trace of a 2 x 2 matrix by hand. Diagonal = agreement, off the diagonal = redundancy. The variance rule is hidden in the standardising. | The rules are written. How do we see whether a real network obeyed? |
| 5 | Count the directions | Complete against dimensional collapse as a cloud: point, line, disc. Effective rank by hand from singular values 3 and 1. Mean subtracted first; z and h counted separately. | Take the rules away one at a time. |
| 6 | Take one rule away | **Main experiment.** Eight arms, equal tuning. z falls to a point, or to a line, or stays full; h and the score do not follow in step. The arm with the most directions is not the best arm. | With all rules in place, what do the boxes ask? |
| 7 | What fills the boxes | The answer to the office. Exact world with three properties: the third question kept is "colour and shape together?", before the belt. Canonical correlations; linear CCA on pixels as a rival without training. Spectral view in one paragraph (deeper). | Then more boxes should mean more questions. Always? |
| 8 | How wide? | lambda (d-1) decides, not lambda. Hand example with two boxes: the switch at lambda = .0185. Lab 2. Width experiment: the same fixed weight says "wider is better" or "wider is fatal". Cost: d x d table, last layer, batch smaller than d. | We said nothing is pushed away. Is that so? |
| 9 | Where the pushing went (deeper) | Sum of squares of the column table = sum of squares of the row table. Decorrelating columns also spreads the pictures of the batch. A tie to contrastive learning, not an identity of methods. | Use it. |
| 10 | Use it, and read the log | Choice of width, weight, batch; log table; code; what the office does next. | Practice |

First pass: 1 to 6, 8 without the experiment on batch, 10; practice 1 to 3. Sections 7 and 9 say "deeper" in their first line; nothing on the short route uses CCA.

## 3. Overlaps

| Idea | Taught there | Reminded here | New here |
|---|---|---|---|
| Views, change lists, the scoring ruler, agreement-only loss 0 | S1 | one sentence, link | why it happens, and which column rule forbids it |
| Contrastive loss, tau, agreement and evenness, head, names of the two collapses | S3 | one sentence for each collapse, link | rank, causes, cures without pushing pictures |
| Stop-gradient, moving-average teacher, centring | S5b | one link: another way out of the constant | - |
| Spectral contrastive loss, InfoMax, proofs, LeJEPA | S11 | one link | the matrix identity only |
| "Certain and even" collapse with fruit | overview | link | - |
| Covariance, correlation | Random Variables, Expectation & Covariance | one line | between outputs over a batch |
| Singular values, principal directions | Matrix Decompositions; PCA | one line | exponential of the entropy as a count |
| Independence against zero correlation | ICA | one line | decorrelated outputs may mix properties |
| Batch statistics | Batch, Layer, Group & RMS Normalization | one line | standardising as hidden variance rule |
| Graph Laplacian | Spectral Graph Theory | link | partner graph, one paragraph |

## 4. Derivations and conditions

**D1. One output under agreement and variance.** Output with mean 0 and standard deviation s in both photographs, correlation r between them. Mean squared difference is 2 s^2 (1-r). Loss per output (code form: mean squared error averaged over outputs, hinge halved per view), s <= 1: `2 lambda s^2 (1-r) + mu (1-s)`. Slope zero at `s = mu / (4 lambda (1-r))`, so **s = min(1, that)**, never 0 for mu > 0. Checked by grid: lambda = mu, r = .6 gives .625; r = 0 gives .25; r >= .75 gives 1.
Hinge on the variance: `2 lambda s^2 (1-r) + mu (1-s^2)` has no interior optimum: s = 1 if 2 lambda (1-r) < mu, s = 0 if larger, a tie if equal. (This is our own argument beside the paper's, which is about the gradient vanishing when all outputs sit near their mean.) *Conditions:* one output alone, the function it reads is fixed, covariance term ignored.

**D2. Standardising hides rule two.** With each output standardised over the batch in both views, mean squared difference = 2 (1 - C_ii). A constant output has 0/0; the released epsilon makes it 0, so C_ii = 0 and it costs (1-0)^2 = 1: the constant is a costly answer, not a free one. The off-diagonal weight may be 0 and complete collapse is still not rewarded.

**D3. Hand trace (sections 4, 5; program `trace.py` agrees).** Four suitcases.

| | output 1, desk | output 1, store | output 2, desk | output 2, store |
|---|---|---|---|---|
| a | 3 | 1 | 1 | 1 |
| b | 1 | 3 | -3 | -3 |
| c | -1 | -1 | 3 | 3 |
| d | -3 | -3 | -1 | -1 |

Means 0, variances 5. C_11 = (3+3+1+9)/20 = .8, C_12 = (3-3-3+3)/20 = 0, C_21 = (1-9-3+3)/20 = -.4, C_22 = 1. With weight .1: .04 + .1 x .16 = **.056**. C is not symmetric: row = desk, column = store. If output 2 copies output 1, every entry is .8: 2 x .04 + .1 x 2 x .64 = .208.

**D4. Effective rank by hand.** Singular values 3 and 1: shares .75, .25; entropy .562; exp = **1.75**. Two equal: 2. Definition as in sm-terms (centred, unscaled, layer and rows named).

**D5. When does the second box stop copying?** Two boxes, two candidates. Both read colour (.9): 2(.1)^2 + 2 lambda (.9)^2. One colour, one shape (.8): .01 + .04. Equal at lambda = .03/1.62 = **.0185**. *Condition:* only these two candidates; the numerical optimum over all functions agrees in kind (rank 1.00 at .005, 1.96 at .02, 2.00 at .05).
For d copies the penalty per box is lambda (d-1) r^2: the weight always arrives multiplied by d-1. Plain word: **strictness** = lambda (d-1).

**D6. Which functions are kept.** Independent yes/no properties, each changing between the photographs with correlation rho_k, uniform and symmetric. The functions shared by two photographs are products of properties, and the correlation of a product is the product of the rho. For .9, .8, .6: .9, .8, **.72 (colour with shape)**, .6 (belt), .54, .48, .432. This is the CCA order (outputs required to be uncorrelated, agreement maximal). Three yes/no properties allow 7 functions, so rank is not "number of properties". *Condition:* any function may be formed; a linear map of pixels may not reach the products.
Orthogonal mixtures of equally good questions are equally good for CCA, so nothing here gives one property per box. For Barlow's loss this freedom is exact only for whitened outputs and lambda = 1; do not state it generally.

**D7. A batch smaller than the output.** For a standardised batch table with d columns and B rows, centred, the d x d correlation matrix has trace d and rank at most B-1, so its sum of squares is at least d^2/(B-1) (Cauchy-Schwarz on the eigenvalues), and the off-diagonal part at least **d^2/(B-1) - d** when positive. It cannot reach zero for d > B-1. Per output: 3.03 at d = 512, B = 128; 3.00 at d = 8192, B = 2048. *Condition:* one view's own matrix (VICReg's covariance after standardising); for the cross matrix it holds in the limit of perfect agreement. Unrelated outputs show mean squared chance correlation 1/(B-1) (simulated: .0321, .0079, .00049 for 32, 128, 2048).

**D8. Columns and rows.** ||Z^T Z||_F^2 = ||Z Z^T||_F^2. Hence sum of squared off-diagonal column products + sum of squared column lengths squared = the same for rows. Example shown as two small tables: four pictures with two uncorrelated columns: 32 = 32; with copied columns: 64 = 64. *Condition:* none for the identity; saying "the same method" needs both row and column lengths fixed (Garrido et al., theorem 3.3 and after).

**D9. Cost.** C has d^2 entries: d = 8192 gives 67.1 million, 268 MB in 32-bit; the last 8192 x 8192 layer has as many weights, and a 2048-8192-8192-8192 head about 151 million, about six times a ResNet-50's roughly 23.5 million. (ResNet-50 count to be recomputed or cited before printing.) 16384 takes four times the table. An FFT form of the penalty exists (n d log d).

## 5. World

**Lost-luggage office** (new; take it off the list). Drawn suitcases 16 x 16 x 3, `cases.py`: six independent yes/no properties: blue or red family, tall or wide, belt, strap, pocket, sticker; own shade and size per case. A photograph adds shift up to 1.5, colour cast .2, light .3, noise .05. Contact sheet looked at: cases readable, colour and shape strong, pocket and sticker faint. 2,000 cases with 8 photographs, probe 1,500 other cases, test 1,500 others, no case on two sides. Encoder 768-192-64 (h, ReLU), head 64-128-d without batch normalisation (so that standardising happens only in the loss), batch 128, 800 steps, Adam with cosine.
Scores: mean over six properties of a ridge probe, (i) all 1,500 labels, (ii) **8 + 8 labels**, 10 draws. (ii) is the main score.

**Second, exact world:** three properties (.9, .8, .6), table 7 x d, best outputs over all functions by L-BFGS from many starts. No images, no seeds in the claim.

## 6. Pilot numbers (seeds 100, 101; tuning only; one training each; never to be printed)

d = 32, 800 steps, rate .001. Pairs are seed 100 / 101.

| Arm (lambda, mu, nu) | z rank | z std | h rank | h, all labels | h, 8+8 | working units of 64 |
|---|---|---|---|---|---|---|
| untrained | 24 / 24 | .013 | 44 / 45 | .816 / .843 | .653 / .681 | 64 / 62 |
| agreement only | not meaningful | 4e-5 / 4e-7 | 4.8 / 2.7 | .687 / .641 | .627 / .595 | **6 / 3** |
| agreement + covariance | not meaningful | 2e-5 / 5e-7 | 4.0 / 2.7 | .684 / .625 | .620 / .586 | 5 / 3 |
| agreement + variance | **1.4 / 1.4** | 1.2 | 6.3 / 6.8 | .861 / .858 | .749 / .732 | 50 / 52 |
| variance + covariance | **31 / 31** | .8 | 27 / 27 | .855 / .849 | .699 / .712 | 51 / 53 |
| VICReg 1, 1, 1 | 22 / 21 | .4 | 21 / 22 | .938 / .947 | .859 / .846 | 54 / 55 |
| VICReg 1, 1, 25 | 30 / 30 | .2 | 33 / 32 | .969 / .957 | .856 / .856 | 57 / 58 |
| Barlow, lambda .05 | 27 / 28 | - | 20 / 26 | .947 / .964 | .847 / .872 | 40 / 49 |
| Barlow, diagonal only | 3.6 / 4.6 | - | 11 / 14 | .849 / .860 | .731 / .723 | 42 / 52 |
| Barlow, off-diagonal only | 5.7 / 5.7 | - | 13 / 14 | .845 / .827 | .613 / .621 | 47 / 46 |
| InfoNCE, tau .1 | 27 / 26 | - | 23 / 28 | .994 / .992 | .870 / .862 | 40 / 53 |

Rates .0003 and .003 give the same order. Three times as many steps (seed 100): agreement + variance z rank 1.2, score .737; VICReg .881; Barlow .851; diagonal only 2.7, .737.

**Rivals (seed 100).** Pixels .929 / .719. PCA 16 of pixels .864 / .723. **Linear CCA on pixels, closed form, 16 directions: .96 / .83**, 32 directions .96 / .72. **Hand-made rule** (find the case by brightness, eight measurements for the six properties, no training; placed with knowledge of the drawing program): **.994 / .967**. Supervised, same encoder: 16 labelled cases with 8 photographs each, six settings, 3 of the 10 label draws: **.830 to .836**; all 1,500 labels: 1.00. So few-label VICReg (.859) is only a little above the supervised network and above CCA (.83) in this one office, and far under the hand-made rule.

**Width, Barlow, h with 8+8 labels** (seed 100 / 101)

| d | lambda .005 | .05 | .5 |
|---|---|---|---|
| 4 | .743 / .733 | .735 / .767 | .731 / .754 |
| 8 | .759 / .743 | .808 / .825 | .840 / .860 |
| 16 | .780 / .799 | .856 / .856 | .846 / .854 |
| 32 | .815 / .821 | .847 / .872 | .811 / .813 |
| 128 | .864 / .866 | .863 / .865 | .613 / .669 |
| 512 | **.887 / .890** | .711 / .737 | **.587 / .576** (below untrained) |

512 at .0005: .866 / .850. Best strictness lambda (d-1) at each width from 8 up: 3.5, .75 to 7.5, 1.6, .6 to 6.4, 2.6.

**Batch 32 instead of 128** (seed 100, the same 800 steps, so a quarter of the pictures): lambda .05, d = 32: .836 (was .847); lambda .5, d = 32: **.721** (was .811), 32 working units; VICReg 1, 1, 1: .845 (.859); d = 512 at .005: .866 (.887), at .0005: .810 (.866). A smaller batch hurts most where the weight is large, as D7 and chance correlations suggest; pictures seen changed too, so this is a hint, not a proof.

**Exact world.** Barlow optimum, rank by strictness: .03 gives 1.97, 1.95, 1.95 for d = 4, 16, 64; .1: 2.96, 2.95, 2.94; .3: 3.94, 4.39, 4.41; 1: 4.00 (full), 6.72, 6.79; 3: 4.00, 7.00, 6.99. The curves for different widths lie on each other until d itself is the limit. The belt is unused at .1 and used at .3.
VICReg optimum: agreement only and agreement + covariance reach loss 0 at the constant; agreement + variance rank 1 (all copies of colour); variance + covariance loss 0 for d <= 7 with **arbitrary** functions; full (25, 25, 1) rank 1.99, 2.90, 2.95 at d = 3, 7, 16; (25, 25, 25) 3.00, 6.65, 6.67.

**What the pilots say, also against the usual story**
1. The three failures are different: point (no variance), line (no covariance), full but aimless (no agreement).
2. Collapse of z to one direction does **not** make h worthless: h keeps 6 to 7 directions and scores above the untrained network.
3. "Barlow Twins without the off-diagonal term collapses" is false for complete collapse; z has 3 to 5 directions. The paper's own ablation also shows a drop (71.4 to 57.3), not chance.
4. The arm with the highest rank of z is not the best; training itself lowers the rank of h from 45 to about 21 while the score rises. Over the 95 trained rows rank of h and few-label score still go together (rank correlation .60, a mixture of arms and settings, not independent runs). So: useful alarm, not a score.
5. "Wider is better" and "wider is fatal" are both true at a fixed weight.
6. Agreement only: here h is damaged too, because most ReLU units of h stop working (3 to 9 of 64 left). S1 saw h survive. Say "in this network".
7. A closed-form linear CCA on pixels equals the trained VICReg network at d = 32 with all labels (.96 against .94 and .95), and comes near it with few (.83 against .86), and a hand-made rule beats everything with few. Both go on the page.

## 7. Experiment plan, fixed beforehand

Program `decorrelate.py` from `run.py`; shared ruler copied unchanged (checksum 57a18bcb...). Tuning offices 110 to 112, final offices **1000 to 1009**, opened once. Every row saved. Run on the card, trainings side by side. 800 steps for all; the 2,400-step row is on tuning seeds only and is named so.

**E1, take one rule away.** Arms: agreement only; agreement + variance; agreement + covariance; variance + covariance; VICReg; Barlow; Barlow diagonal only; Barlow off-diagonal only; InfoNCE as an outside reference (link S3). d = 32. **Twelve trials for every arm**: rates .0003, .001, .003 times four weight settings. VICReg nu/lambda .2, 1, 5, 25 with mu = lambda; agreement + variance mu/lambda .2, 1, 5, 25; variance + covariance nu/mu likewise; agreement + covariance nu/lambda likewise; Barlow lambda .005, .02, .05, .2; InfoNCE tau .05, .1, .3, 1. Arms whose loss has one term get weight decay 0, 1e-5, 1e-4, 1e-3 as their fourth-setting axis. Choice: highest mean 8+8 score on the tuning offices; if the best lies at an edge **every** arm gets one more value on that axis. The choice uses labels of the tuning offices; the page says so. (The agreement + variance arm at mu/lambda 5 gave .735, so its fall is not one unlucky weight.)
Rivals: untrained, pixels, PCA, linear CCA (12 settings: ridge x directions), hand-made rule, supervised with the 16 labels and with all (12 settings each).
Report for h and z: std, spread, effective rank (1,500 rows; d = 32 and h = 64 fulfil ten rows per feature), working units, both scores, every office, t interval of paired differences.

*Named beforehand:*
- agreement only, and with covariance: median std of z below .001 in at least 9 of 10 offices;
- agreement + variance: rank of z below 3 in at least 9 of 10; VICReg minus this arm on 8+8 labels: whole interval above .05;
- variance + covariance: rank of z above VICReg's in at least 9 of 10 **and** score below it, interval without 0. If the tuned VICReg has equal rank (nu = 25 gave 30 against 31) the sentence becomes "as many directions, worse score";
- Barlow diagonal only: rank of z between 2 and 10 in at least 9 of 10.
*What could come out otherwise:* the tuned removed arm closes the gap; the diagonal-only arm falls to rank 1; off-diagonal only reads better than untrained. Each is reported as found. Barlow against VICReg against InfoNCE is **not** a claim; differences are given with intervals.

**E2, width.** Barlow, d = 8, 32, 128, 512; strictness .3, 1, 3, 10, 30 (lambda = strictness/(d-1)), rate from E1's tuning, plus fixed lambda .005 and .5. Ten offices. All cells are shown, none is chosen, so no tuning is needed. Success: at every width the best strictness (mean) lies in 1 to 10, and at fixed .5 d = 512 is below d = 8 with an interval without 0. Otherwise: the best weight does not follow 1/(d-1), and section 8 keeps only the exact world. Rank of z at 512 is not compared (1,500 rows are under 3 per feature); the rank of h is.
**E3, batch** (deeper, small). d = 512 and 32, B = 32 and 128, strictness 3, equal number of *steps* and, separately, equal number of *pictures*. No direction is promised.
**E4, exact world.** Rank and used questions by strictness and d; many starts, share of starts within 1 percent of the best printed.

*Cost.* Pilot: 100 trainings took 26 minutes of one processor thread (about 10 to 16 s each up to d = 128, 43 to 54 s at 512), above the 20 minutes meant for a lesson. E1 tuning as planned is 9 x 12 x 3 = 324 trainings, about an hour on one thread, so it needs the card; **the card has not been timed.** Stage 2 starts with one timing call. If it does not fit: two tuning offices, never fewer trials for some arms.

## 8. Drawings
1. Opening: one suitcase, two photographs, two cards with boxes; then the card where every box says "case".
2. Column view: a batch table; a finger down one column (variance), across two columns (covariance), across two tables (agreement). Used again in sections 2, 3, 4.
3. One output's balance: agreement cost, hinge, sum, over s, with the lowest point; std and variance hinge side by side.
4. The 2 x 2 matrix built entry by entry from the four suitcases.
5. Point, line, disc: three clouds with singular values and rank.
6. Main result: per arm a dot per office for rank of z and for score, on two aligned axes; labels in words, shapes as well as shades.
7. Which questions fill the boxes: seven rows (functions, by correlation) against strictness.
8. Width: two small panels from the same runs, x = d at fixed lambda, x = strictness.
9. Column table and row table with equal sums.
No green; no meaning by hue alone.

## 9. Labs (each shows its result at once)
1. **Three rules, three switches** (section 3). Eight suitcases, four boxes. On opening all rules are on and the cards are filled. Switching a rule off shows the best cards that remain, from stored exact optima: constant, copies, arbitrary. Shows loss terms and rank of z.
2. **How strict, how wide** (section 8). Sliders lambda and d on the exact world: filled questions, rank, loss, and strictness. Opens at d = 16, lambda .005. Precomputed grid.
3. **Edit the table** (section 4). The four suitcases with numbers that can be changed; C, its loss, the singular values and the rank follow at once. Opens on the traced example.

## 10. Practice (setups not in the body; answers only here and in the task's own solution)
1. **By hand.** Four kites, output 1 desk 3, 1, -1, -3, store 3, -1, 1, -3; output 2 desk 1, 3, -3, -1, store 1, 3, -3, -1. Find C and the loss at weight .1. *C = [[.8, .6], [0, 1]], loss .04 + .1 x .36 = .076.* Which way is C read?
2. **Count directions.** Singular values 4, 3, 2, 1, and 10, 1, 1. *3.60 and 1.76.* Then: a colleague forgot to subtract the mean and one output sits at 100; what happens to the count? *It falls towards 1 although the outputs vary as before.*
3. **Doubtful question.** An output reads something with agreement .4, lambda = mu. Which std does the hinge on std give, and the hinge on variance? Which mu/lambda keeps it at 1? *.417; 0; 2.4.*
4. **Which question comes fourth?** Three independent properties with .95, .9, .5. *.95, .9, .855 (the pair), then .5.*
5. **Read four logs.** (a) loss .000, std of z 1e-5; (b) std 1, rank of z 1.3; (c) rank 31 of 32, probe like the untrained network; (d) the width was raised 16 times, nothing else, probe below the untrained network. Name the likely cause, one check, one change. *Variance missing; covariance missing or too weak; agreement missing or too weak; strictness rose 16 times.* A second cause is accepted when the check would tell it apart.
6. **Run it.** Script supplied. Train at a width not in the lesson (d = 64) with two weights of your choice, justified beforehand by strictness; report rank and score over three offices. To be run by the author before it is set. A null result is a full answer.

## 11. Symbols, prerequisites, links

From sm-terms: x, x^(1), x^(2), f, h, g, z, Z (B x d), B, C (always "correlation" or "covariance"), *partner*, *head*, *complete* and *dimensional collapse*, *effective rank (centred)*, *spread*, linear probe. The word *stranger* is not used on this page; section 9 says "the other pictures of the batch".

**New**
| Symbol or word | Meaning and limits |
|---|---|
| lambda, mu, nu | VICReg's weights for agreement, variance, covariance |
| lambda (Barlow) | weight off the diagonal. A different thing from VICReg's lambda; proposal: print Barlow's as **lambda_off** |
| d | width of z |
| s, r | std of one output; its correlation between the two photographs (section 2 only) |
| rho_k | correlation of property k, or of a product, between two photographs |
| *strictness* | lambda_off (d-1). Our word, said so on the page |
| *box*, *question* | one output of z; the function it computes. **M-lessons use "box" for a finite collection of signs**, so the page may say "box on the card" |
| *working units* | units of h above 0 for at least one test picture |

**Prerequisites (exact catalogue titles, compared with navigation.js):** SSL Augmentations, Invariance & Representation Evaluation; Contrastive Learning (SimCLR, MoCo, InfoNCE Loss); Random Variables, Expectation & Covariance. *Helpful:* Matrix Decompositions (SVD, QR, Cholesky, LU); PCA & Dimensionality Reduction.
**Links out:** those, Independent Component Analysis (ICA); Spectral Graph Theory; Batch, Layer, Group & RMS Normalization; Self-Distillation (BYOL, DINO, DINOv2); Theoretical Foundations of SSL (LeJEPA, Information Theory). No anchors into lessons of this batch.
**Links in (for their owners):** S1 agreement-only section; S3 section 8; S5b opening; S11 where the identity is generalised; the overview.
**Topic note:** none exists.

## 12. Claim ledger

**T** = the paper's text read directly; **R** = through a page reader (compare with the page before printing); **C** = code, through a reader. All 25 December 2026.

| Claim | Source | Read |
|---|---|---|
| Loss, batch standardising, 8192-8192-8192 head, lambda .0051 | Zbontar et al. 2021, arXiv 2103.03230; released `main.py` | T, C |
| Ablation at 300 epochs, top-1: full 71.4; diagonal only 57.3; off-diagonal only .1; no BN in head and no standardising 53.4 | same, table 5 | T |
| Improves up to d = 16,384 with lambda kept fixed; batch 256 nearly as good; 73.2 at 1,000 epochs | same, figures 2 and 4, table 1 | T |
| Terms, weights 25, 25, 1, std and not variance | Bardes et al. 2021, arXiv 2105.04906, eqs. 1 to 6 | T |
| Without variance collapse; agreement + variance 57.5; weights 1:1:1 collapse, 25:25:1 68.6 (100 epochs) | same, table 7 | T |
| Width 256 to 16,384: 55.9 to 68.8; batch 128 to 4,096: 67.3 to 68.6, 67.8 at the largest | same, tables 12, 13 | T |
| Barlow 12 h, VICReg 11 h, 11.3 GB each | same, table 14 | T |
| Code divides squared error also by d and halves the hinge: paper and code weights are not the same numbers | released `main_vicreg.py` | C |
| Column and row criteria differ by row and column lengths; tuned VICReg at 256 outputs 55.9 to 61.4, larger head 65.0; tuned SimCLR 68.6 | Garrido et al. 2022, arXiv 2206.02574, theorem 3.3, experiments | T |
| VICReg and Laplacian eigenmaps, Barlow and (kernel) CCA, under stated constraints; linear Barlow = CCA | Balestriero and LeCun 2022, arXiv 2205.11508, theorems 1, 2, 6, 7 | T |
| Linear Barlow from small start learns directions one after another | Simon et al. 2023, arXiv 2303.15438, props. 4.1, 4.3, result 4.6 | T, parts |
| Dimensional collapse also in contrastive learning | Jing et al. 2021, arXiv 2110.09348 | T |
| Complete against dimensional collapse; standardising cures the first, decorrelating the second | Hua et al. 2021, arXiv 2105.00470 | T, parts |
| Rank as a label-free alarm; high rank necessary, not sufficient; compare runs of one method only | Garrido et al. 2022, arXiv 2210.02885 | T, parts |
| Good weight about 1/d; CIFAR-10 at 64 outputs, Barlow 73.6 to 82.1 when tuned, 82.2 at 8192 | Agrawal et al. 2023, arXiv 2312.10725 v2 | R |
| Decorrelating after a wide random head pushes towards pairwise independence; needs the variance term | Mialon et al. 2022, arXiv 2209.14905 v2 | R |
| Penalty in n d log d by FFT | Shigeto et al. 2023, arXiv 2301.01569 | R |
| Deep CCA; whitening instead of a penalty (W-MSE) | Andrew et al. 2013; Ermolov et al. 2020, arXiv 2007.06346 | R, abstracts |
| CCA loss on graphs: agreement alone drops, does not collapse completely | Zhang et al. 2021, arXiv 2106.12484, table 4 | T, parts |
| D1, D5, D6 order, D7 bound, strictness | own derivations; programs `check.py`, `trace.py`, `optimum.py`, `opt2.py`, `vicopt.py` | - |

**Further learning:** Balestriero et al. 2023, "A Cookbook of Self-Supervised Learning", arXiv 2304.12210, sections 2.4, 2.6 and 3.2 (R; page opened today); the VICReg paper, sections 3 and 4; the RankMe paper, section 3. A lecture or explainer has not been looked for.

## 13. Not checked, and open
- Everything in section 6 rests on one or two offices and unequal numbers of settings per arm: it chose the plan and supports no sentence of the page.
- The strictness result in networks is two offices; E2 decides. D7 is one possible reason for the fall at large d with a large weight; no pilot separates it from the simple weight effect. E3 does so only in part.
- Why ReLU units stop in the agreement-only arm was counted, not explained. Stage 2: S1's leaky head as a second run.
- CCA, the hand-made rule and the supervised network were run on one office; the supervised few-label row used 3 of the 10 label draws.
- The hand-made rule was written by someone who had read the drawing program.

**Questions for the reviewer**
1. Card time for E1 (324 tuning, 90 final) and E2 (280 trainings, 80 of them at d = 512): yes, or two tuning offices? My proposal: time it first; cut offices for tuning, never trials for one arm.
2. The fourth tuning axis of the one-term arms is weight decay. Good enough as "equal tuning"? My proposal: yes, with the sentence that these arms have no weight to tune.
3. The name lambda_off for Barlow's weight, and *strictness* for lambda_off (d-1): agreed for the module?
4. "Box on the card" beside M2's "box": keep? My proposal: keep, always with the card.
5. InfoNCE as an outside row reads best in the pilots at d = 32 with all labels. My proposal: print it, one sentence, link S3.

DESIGN READY

## Design review (25 December 2026)

**Verdict: APPROVED WITH CHANGES.** One question, answered step by step, with honest rivals. The derivations are right. Own scripts: scratchpad/smreview `s5a.py`, `s5b.py` (own trainer, offices 200 and 201, one setting each), outputs in `smreview/s5/`. My trainings are pilots: never print them.

### Recomputed
- D1: .25, .625, 1 at r = 0, .6, .75; practice .417; the hinge on the variance jumps between 0 and 1. D3: .056 and .208; practice .076 with C = [[.8, .6], [0, 1]]. D4: 1.75, 3.60, 1.76. D5: .0185. D6: all seven values, from the joint table. D7: 3.03 and 3.00. D8 holds. All equal to yours.
- Exact world in another basis: strictness .1 gives rank 2.96, 2.98, 3.08 for d = 4, 16, 64; .3 gives 3.94, 4.48, 4.62; 1 gives 4.00, 6.72, 6.80; 3 gives 4.00, 7.00, 6.99. Same picture; at .3 the second decimal depends on the search, so print one decimal.

### What my trainings add (h, 8 + 8 labels, office 200 / 201)
| Arm | score | |
|---|---|---|
| untrained, ReLU | .675 / .671 | |
| agreement only, ReLU | .581 / .598 | 5 and 3 of 64 units still move |
| untrained, leaky (slope .1) | .700 / .686 | |
| agreement only, leaky | .712 / .702 | 64 units, std of z about 2e-4 |
| Barlow d = 32, strictness 1.5 | .866 / .872 | |
| Barlow d = 512, strictness 1.5 | .889 / .893 | |
| Barlow d = 32, strictness 255 | .615 / .647 | below untrained |
| Barlow d = 512, strictness 255 | .562 / .568 | below untrained; at rate .0003 .576 / .573 |
| shift 1.5: linear CCA, 8 directions / VICReg 1,1,1 | .856, .851 / .881, .863 | |
| shift 3: linear CCA, 8 directions / VICReg 1,1,1 | .724, .730 / **.819, .819** | Barlow .821 / .775 |

### Changes
1. **Strictness.** In networks you had only fixed weights. The direct test passes: a narrow head with the same strictness falls below the untrained network as well. But at equal strictness 1.5 the wide head was still about .02 ahead in both offices. Write "strictness decides *most* of it", never "not the width". Add the arm d = 32 at strictness 255 (lambda_off 8.2) to E2, and name beforehand: at strictness 3, d = 512 minus d = 32 lies wholly inside -.05 to .05, otherwise "width keeps an effect of its own". The success range 1 to 10 alone is wide and would nearly always pass.
2. **"Wider is fatal" is not the step size:** a rate three times lower did not rescue it. Repeat this at all three rates on the tuning offices, since E2 takes its rate from d = 32.
3. **Dead units are the cause of the damaged h,** as far as two offices can say: with a leaky unit the loss of h disappears while z still falls to a point. This also settles the difference to S1. Run agreement-only (and its untrained start) with both units in E1. Sentence: "z falls to a point either way; h is hurt only where units stop for good." Count units that *move*, not only units above 0.
4. **A true reason for these methods.** As planned, a closed form is level with the network and a hand-made rule beats it, and the reader may ask why bother. Add a second strength of the shift, fixed now: 1.5 and 3, ten offices, for CCA, VICReg, Barlow, pixels, untrained and the hand-made rule, each tuned at each strength. In my two offices the closed form lost about .13 and the network about .05. If it holds: "a linear closed form is enough while the pictures hardly move; when they move, the same goal needs a network." If it does not hold, say so. I have not run the hand-made rule at shift 3; it may still win. Then the reason is only that nobody had to know the six properties. Never claim that the network beats a rule written with knowledge of the drawing program.
5. **CCA's grid** lacks its best few-label setting: 8 directions gave .856 and .851. Add 8 and 12.
6. **Barlow's diagonal alone.** D2 has the right reason; put it beside the arm in section 6 as well: standardising *is* the variance rule, so taking the off-diagonal part away leaves two of three rules. The arm belongs beside agreement + variance, not beside agreement only.
7. **Equal search.** Twelve trials each is fair. Full VICReg keeps mu = lambda and searches nu, the variance arm searches mu: say so; the limit falls on the winner. All other arms keep the decay of 1e-4 that is in the code: write it down.
8. **Two seeds.** All sentences in "What the pilots say" stay out of the page until E1. The rank correlation of .60 over 95 mixed rows is never printed. For "rank is an alarm, not a score" use the paired comparison of variance + covariance against VICReg, with your fallback sentence.
9. **Sentence 2 of the pilots** ("h keeps 6 to 7 directions and scores above untrained"): give score and interval against untrained in E1; it needs a limit beforehand (lower end above 0).
10. **D7.** Add the comparison that makes the floor speak: a table of unrelated outputs has d/(B-1) = 4.03 per output at d = 512, B = 128, and the floor is 3.03. The penalty can remove only about a quarter there; the rest is a constant that no training removes.
11. **Practice 5** (a), (b) and (d) can be read off section 6's table and section 8. Change (a) to "loss .000, std of z 1e-5, yet the probe on h is as good as untrained: is the log wrong?", and (d) to a batch made eight times smaller at d = 512 with nothing else changed.
12. **Length.** Ten sections. Fold 9 (rows and columns) into the deeper part of 7, or keep it under 200 words; S11 owns the general statement. E3 gets one small table.
13. ResNet-50: 25.6 million weights with its last layer, about 23.5 without. Cite before printing, as you say.

### Answers
1. **Card.** One timing call first, trainings side by side. Over 30 minutes in total: two tuning offices for every arm, and leave out d = 128 in E2 for every strictness. Keep .3 and 30, since without edges no best place can be seen. Ten final offices and equal trials stay.
2. **Weight decay as the fourth axis: yes**, with your sentence. A total weight has almost no effect under Adam, so there is nothing else to search.
3. **lambda_off and strictness: agreed** for the module. S5 owns them; S5b and S11 link. lambda without a mark is VICReg's agreement weight.
4. "Box on the card": keep, always with the card.
5. **InfoNCE: print it** as an outside reference in one row, one sentence, link S3. No ranking of methods from this office.

## 14. Stage 2: the frozen plan (written 25 December 2026, before any office from 1000 on was drawn)

Programs: `public/learn-code/decorrelation/`. The design reviewer's 13 points are taken over; each was recomputed (`by_hand.py`; the trainings below).

- **Offices.** 110 to 112 choose, 1000 to 1009 report. Office numbers now seed another random stream than the pilots' did, so no pilot picture returns.
- **Labels.** 20 draws of 8 + 8 labels for each of six properties (the ruler's default; pilots had 10). Main score: mean over properties and draws. Ruler `ssl_eval.py`, copied unchanged.
- **E1.** Nine arms, twelve trials each: rates .0003, .001, .003 times four settings (`ARMS` in `trainings.py`). If any arm's best lies at an edge, every arm and every rate and setting axis gets the values of `tune-more`. Both units: ReLU (the page's encoder) and leaky ReLU, each tuned for itself. VICReg keeps mu = lambda and searches nu; agreement + variance searches mu. All arms keep decay 1e-4; the losses with a single term search the decay as their fourth-setting axis.
- **E1b.** Shift 1.5 and 3: untrained, pixels, PCA, linear CCA (ridge x 8, 12, 16, 32 directions), VICReg, Barlow, labels only, and the eight measurements, tuned at each strength. The measurements have no setting.
- **E2.** d = 8, 32, 128, 512; strictness .3, 1, 3, 10, 30; fixed lambda_off .005 and .5; d = 32 at 255. Rate from E1's Barlow arm. The wide head at lambda_off .5 at three rates on the tuning offices.
- **E3.** d = 32 and 512 at strictness 3; batch 128, batch 32 with equal steps, batch 32 with equal pictures.
- **Longer.** All arms with 2,400 steps on the tuning offices, named as such.

**Said beforehand (ReLU unit unless named)**
1. agreement only, and with covariance: median std of z below .001 in at least 9 of 10 offices; the same with the leaky unit.
2. agreement only, h against its untrained start: with ReLU below 0 with the whole interval; with the leaky unit not below: lower end above -.05.
3. agreement + variance: z rank below 3 in at least 9 of 10; VICReg minus this arm wholly above .05; this arm minus untrained wholly above 0.
4. variance + covariance: z rank above VICReg's in at least 9 of 10 and score below it, interval without 0; if the ranks are level: "as many directions, worse score".
5. Barlow diagonal only: z rank between 2 and 10 in at least 9 of 10.
6. Width: at each width the best strictness lies in 1 to 10; at fixed .5, d = 512 below d = 8, interval without 0; d = 32 at strictness 255 below untrained, interval without 0; at strictness 3, d = 512 minus d = 32 wholly inside -.05 to .05, otherwise "width keeps an effect of its own".
7. Shift: CCA loses more than VICReg from 1.5 to 3 (difference of differences, interval without 0). Known before the finals: on office 110 the measurements still read .97 at shift 3, so they are expected to win at both.

**Change of 25 December 2026, 18:55, still before any office from 1000 on was drawn.** One tuning office took 144 s on the card (240 networks). With three of them, the wider search, ten final offices and three widths the total would pass 30 minutes. As agreed beforehand: **two tuning offices (110, 111) for every arm, and no width 128.** Trials for each arm and the ten final offices stay. All scoring runs on the processor.

**22:36, before any final office was drawn.** Best settings lay at an edge for agreement only, agreement + covariance, agreement + variance (rate .003) and variance + covariance (weight 25), so every arm got the wider search: 30 trials (single-term arms: five rates x five decays = 25). After it, agreement only, agreement + covariance, agreement + variance and the off-diagonal part alone still have their best rate at the new edge, .01 (scores .62 to .66, .66 to .68, .71 to .75, .64 to .68), and variance + covariance its weight at 125 (.710 to .716). No third widening. Linear CCA was best at its fewest directions, 8, and its largest ridge; as a rival it got more room: ridges .001, .01, .1, 1 times 4, 6, 8, 12, 16, 32 directions. 36 of the shift-3 networks of office 111 were trained on a processor instead of the card.
