# Self-Distillation (BYOL, DINO, DINOv2): design

Topic id `self-distillation-byol-dino-dinov2`. Row S5b. Stage 1, 26 December 2026. No page exists yet. Pilot programs and logs are in the scratchpad, `selfdistill/pilot/`; paper texts in `selfdistill/papers/`.

## 1. Question, answer, opening, outcomes

**Question.** A student learns only from a slightly older copy of itself, with no labels and no strangers to compare against. Why does it not end by giving everyone the same answer?

**Answer in plain words (no "Deeper" mark).** Nothing in the rule forbids it: the same answer for everyone always scores full marks. What decides is the road that training takes. The student does not copy the older self, it learns to forecast it, and only the forecaster's side is corrected. A question on which two photographs of a house often agree then grows stronger from a small start, instead of being smoothed away. If the start is bad, or if one of the parts is missing, the student can and does end with one answer for all. The sorting version (DINO) adds two direct pushes, and each of them alone fails in its own way.

**Opening story (visible paragraph).** Ines keeps the house book of an old town. Every house was photographed several times, in morning light, in rain, from a step to the left. For every photograph she writes a short row of numbers. Nobody can tell her which numbers are right. So she checks herself: she takes another photograph of the same house and looks at what the Ines of a few weeks ago would have written for it. The two rows should agree. There is a lazy way to pass this check for ever: write the same row for every house. No label and no other house speaks against it. Why does she not end there?

**World name for sm-terms.md:** *old town, house fronts, Ines's house book*. Practice worlds: *choir voices on tape*, *mountain huts*, *seed packets*. None is in the list of taken worlds.

**After the lesson the reader can**
1. say why agreement alone is passed by an empty book, and measure whether a network has gone there (spread of z, spread of h, told);
2. work out by hand what happens to one question with the forecast, with the one-sided correction and with the slow copy, and with each of them missing;
3. name the two failures of a sorting head from two entropies, and say which push acts against which;
4. say what is known, what is disputed and what was withdrawn about batch normalisation;
5. say what DINOv2 and DINOv3 added, and read a claim about frozen features with its rivals beside it.

## 2. Story, section by section

| # | Section | What happens | Why it is needed, bridge |
|---|---|---|---|
| 1 | The check an empty book can pass | The pictures; the check; the empty book scores full marks. Our two-sided network does go there: spread of z .02 or less. Simple rivals stated here: nine measurements chosen by hand get about .89 of the questions right from 8 + 8 labels, more than any trained network on this page. | Reader sees that the danger is real. Bridge: Ines changes three small things about the check. |
| 2 | Who answers, who guesses, who is corrected | Three parts, one drawing: the older self answers (slow copy, recalled in one sentence from S3), today's Ines *forecasts* that answer (predictor), only today's Ines is corrected (stop-gradient). The loss in symbols. | Names come after the need. Bridge: why should this help? Take the smallest case. |
| 3 | One question and two numbers | Strength w and trust p. One step by hand, then the table of 4.1 as pictures. Lab 1. Without forecast: always to 0. Both sides corrected: always to 0. Slow copy alone: later, but also to 0. All parts: w grows, and w^2 - p^2 stays. Bad start: 0 all the same. | The core. The reader can answer the opening question for one number. Bridge: does it hold for real networks with many numbers? |
| 4 | Taking parts away in the town | The main experiment, recorded lab 2: spread over the steps for each arm, few-label score beside it, untrained, pixels, labels alone, hand rule. Fixed random copy: a surprise, it does well here. | Evidence and its limits. Bridge: one part has a famous quarrel. |
| 5 | The quarrel about batch normalisation | August 2020 claim, October 2020 answer, SimSiam's 34.6. Our four arms: plain start fails, batch normalisation works, a one-time rescaled start with no batch works too. What is still disputed (list below). | Shows how a claim is tested by a better control. Bridge: another way to keep the book from going empty is to change what is written. |
| 6 | Sorting into drawers | DINO: K scores as shares; one drawer for all, or a little of every drawer for all; hand example 4.3; centring against the first, sharpening against the second; lab 3 with recorded runs; without the slow copy centring is not enough. | Two failures measured by two numbers. Bridge: this version was the one that grew. |
| 7 | From one picture to its patches, and to more pictures | iBOT in one paragraph (link to S6), DINOv2's table of steps, curation with the case where it lost, small models by fixed teacher, DINOv3's Gram anchoring with the turning example. A drawing names five different "teachers" and states. | The reader meets the names used in practice. Marked *Deeper* from the Gram part on. Bridge: what does one do with the features? |
| 8 | Frozen features | What stays fixed, what is trained on top; canopy height; fine-tuning adds about 2 points; our own town table once more: where the hand rule wins. | Use and limits. |
| 9 | The answer, and how to read a log | Opening question answered in one sentence; log table (loss near 0 with spread .01; told 0 with loss ln K; good probe on h with empty z). Practice. | |

Short route: 1, 2, 3, 4, 6, 9. Sections 5, 7 and 8 can be read later; 7's Gram part is Deeper.

**Known / disputed / withdrawn (for section 5)**
- Known by removal, in the published settings: without stop-gradient, or without predictor, the network gives chance results; the slow copy can go if the predictor learns fast enough.
- Known in linear models: the reasons in section 3.
- Withdrawn as a necessity: comparison through batch statistics.
- Disputed or open: whether the predictor stands for an average over views (SimSiam's hypothesis; attacked by Zhang and others 2022, who still report collapse with 25 views averaged); whether empty is an unstable resting place (BYOL's hypothesis; with weight decay the linear model says it is a stable one); whether "no collapse" holds for small networks on much data (Li and others 2022: SimSiam with ResNet-18 reached 30.0 and lost directions, with ResNet-50 68.1).

## 3. Overlaps

| Idea | Taught in | Reminded here | New here |
|---|---|---|---|
| Partner, augmentations, agreement-only collapse, name the layer | S1 section 8 | two sentences | our own arm in the same table |
| Slow copy, formula, speed | S3 section 7 | one sentence and the formula | alone it only delays: derivation |
| Complete and dimensional collapse, evenness | S3 section 8 | words with one clause each | *certain* and *even* collapse as the two readings of told = 0 |
| Effective rank, strictness | S5 | one clause | none; the page links S5 as the other way out |
| Stop-gradient, predictor | nowhere | | full |
| DINO target, centre, student gradient, balancing lab, three fruits | Vision Transformers section 6; overview | the loss in one line | measured 2 by 2, told, need of the slow copy, warm-up |
| iBOT patches, DINOv2 parts table, Gram lab | Vision Transformers section 6 | one paragraph each | ablation numbers, curation, when the Gram teacher starts, five states told apart |
| Masked prediction with a slow copy (data2vec) | S6 | a link | none |
| Theorems (spectral, LeJEPA) | S11 | a link | only the two-number case |
| Distillation from a fixed large teacher | Knowledge Distillation | a link | contrast in one row |

**Topic note of 13 September 2026, point by point:** student, slow copy, fixed teacher, Gram teacher, centre told apart: *included* (drawing D6 and section 7). BYOL against DINO by equations and controlled cases: *included* (sections 2, 3, 6). Turning invariance with a fresh case: *included* (4.4). Higher-resolution Gram teacher: *included*, one sentence and one table row. Canopy height: *included* as a worked reading with units and split. Change of title: *rejected*, DINOv3 stays a deeper part; the id is kept. Repeating the Vision Transformer page: *avoided*, link only. Code and licence of DINOv3: *deferred* to stage 2 (repository not opened by me).

## 4. Derivations, with their conditions

### 4.1 One question, two numbers (new; hand-sized)

Setting. One yes/no question about a house, written x = +1 or -1 on one photograph and x' on another photograph of the same house. Mean of x and of x' is 0, mean square 1, and mean of x x' is rho (0 < rho < 1): the agreement of the question between two photographs (S5's word). The student writes w x, forecasts p w x; the older self writes t x'. No bias, no bend, no normalising.

Loss: L = (1/2) mean of (p w x - t x')^2 = (1/2)(p^2 w^2 - 2 rho p w t + t^2).

| Which parts | Change per unit of time (small plain steps on L) | End |
|---|---|---|
| everything, older self copied at once (t = w after the slopes are taken) | w' = w p (rho - p); p' = w^2 (rho - p) | see below |
| answer side is corrected too (no stop-gradient) | w' = -w (p^2 - 2 rho p + 1) | the bracket is (p - rho)^2 + 1 - rho^2 > 0 for every p, so w goes to 0. Always |
| no forecast (p = 1), stop-gradient kept | w' = -(1 - rho) w | w goes to 0. Always, unless rho = 1 |
| no forecast, slow copy: t' = b (w - t) | w' = rho t - w; t' = b (w - t) | sum of the two rates is negative and their product is b (1 - rho) > 0, so both go to 0; for small b the slower rate is about b (1 - rho). The slow copy delays, it does not prevent |
| no forecast, fixed copy t | w' = rho t - w | w goes to rho t: no collapse, but it learns what a random network says |

With everything in place: w w' = p p', so **w^2 - p^2 never changes**. p moves to rho, so w^2 ends at rho^2 + w0^2 - p0^2. Worked example: rho = .8, w0 = .3, p0 = .1 gives w^2 = .64 + .09 - .01 = .72, w = .849. Simulated: .84841 with steps of .01 for 200 units.

When it collapses all the same. If rho^2 + w0^2 - p0^2 <= 0 the strength reaches 0 before p reaches rho, and stays there. The same happens when the forecast starts with the wrong sign and p0^2 > w0^2. Checked: w0 = .1, p0 = -.3 ends at w = 0, p = -.283 = -sqrt(.08); w0 = .5, p0 = 1.2, rho = .8 ends at w = 0, p = 1.091 = sqrt(1.19). A forecast that learns k times faster keeps w^2 - p^2/k constant, which shrinks the bad region: with k = 10 the first bad start ends at w = .255 (formula sqrt(.064 + .001) = .255).

So w = 0 stays a resting place. Nothing in the rule forbids the empty book. The steps from a start with some difference in it do not lead there.

With weight decay eta on both numbers: w^2 - p^2 fades to 0, and a resting place other than 0 needs p (rho - p) = eta, p = (rho + sqrt(rho^2 - 4 eta))/2. It exists only if **rho^2 >= 4 eta**. Below that the question dies out whatever the start. Checked at 2000 units: eta = .1: rho .9 ends at .770, rho .7 at .500, rho .5 at 0; eta = .15: .679, 0, 0. All equal to the formula to 5 digits. And with decay w = p = 0 pulls in everything near it.

Conditions to print beside it: plain small steps on the mean loss; one question or several independent ones, each with its own pair (a diagonal predictor); no unit length. Real BYOL compares directions, so its numbers cannot shrink to zero in the loss: there collapse means the same direction for all. The source (Tian and others 2021, section 3) has the same three failures for whole matrices, with weight decay and the two assumptions listed in the ledger; the threshold is in Wang and others 2021, whose shared part has variance 1 and noise variance s^2, so that their condition reads 1/(1 + s^2) > 4 eta. Our scaling (each photograph has variance 1) gives rho^2 > 4 eta. Both say: a question that two photographs answer too differently is dropped.

### 4.2 Why taking the slope through the answer side doubles the harm (short, in the text)

Without a forecast the slope through both sides is exactly twice the slope through one (symmetry): -(2)(1 - rho) w against -(1 - rho) w. Stop-gradient alone changes the speed and not the end. SimSiam says the same of its symmetrised loss (section 4.2 there).

### 4.3 Two ways to put every house into the same drawer (sorting head)

The older self's scores a_1..a_K become shares by a softmax at temperature tau_t after a running mean o is subtracted. Two numbers per batch, in nats: H_own = mean entropy of the shares of one photograph; H_all = entropy of the mean shares. Always 0 <= H_own <= H_all <= ln K. **told = H_all - H_own** is how much the drawer says about the photograph (the mutual information between photograph and drawer).

- one drawer for all: H_all = 0, so H_own = 0, told = 0.
- every drawer a little for all: H_own = ln K, so H_all = ln K, told = 0.
- useful: H_own small and H_all near ln K.

Both failures give told = 0; the pair (H_own, H_all) says which. The DINO paper follows H_own and the KL term.

Hand example with fresh numbers, three drawers, tau_t = .5 (the Vision Transformer lesson uses .4, .1, -.2 at .2): two photographs with scores (2, 1, 0) and (2, 0, 1). Mean o = (2, .5, .5). Without centring both name drawer 1: shares at tau 1 (.665, .245, .090) and (.665, .090, .245). After centring: (0, .5, -.5) and (0, -.5, .5): the first names drawer 2, the second drawer 3. At tau_t = .5: exp(0, 1, -1) = (1, 2.718, .368), sum 4.086, shares (.245, .665, .090). At tau_t = 5: (.332, .367, .301): almost even again. Centring took away what all share; sharpening kept what is left from fading.

### 4.4 The pairwise table (Gram matrix)

Two patches with unit rows. The table of cosines is unchanged when all rows turn together: X Q (X Q)^T = X X^T for Q Q^T = I. Fresh example (the Vision Transformer lesson has its own, loss 2): three patches at 0, 60 and 90 degrees, cosines .5, 0, .866. Turn all by 40 degrees: same table, loss 0. Move only the last patch to 60 degrees: cosines .5, .5, 1; loss 2 (.5^2 + .134^2) = .536.

## 5. The world

`houses.py` (pilot). House fronts, 16 x 16 pixels, three colours. Six independent yes/no properties: brick or plaster, gable or flat roof, shutters, balcony, door left or right, awning beside the door. Every house has its own paint and size. A photograph adds a shift of up to 1.5 pixels, a colour cast of 20% per channel, brightness 30%, noise .05. Per town: 2,000 houses with 8 photographs each and no labels; 1,500 other houses with labels to draw from; 1,500 others for the test. No house is in two parts.

Ruler: `ssl_eval.py`, copied unchanged. Score: share right on the 1,500 test houses, mean over the six properties, from 8 + 8 labelled houses (final: 20 draws, the same draws for every arm; pilots: 8, or 3 where noted). Coin: .5.

Hand rule (`measurements`, nine numbers, written before the first training): find the house against the sky, then compare the brightness and colour where the parts are drawn.

Network: 768-192-64 (h), head 64-128-32 (z), predictor 32-128-32; ReLU; batch 128 houses, two photographs; Adam, cosine rate, decoupled decay 1e-4; slow copy m = .99; loss 2 - 2 cos, both directions. Sorting head: z to unit length, times 64 unit directions, tau_s = .1.

"Rescaled start": before training, one look at 1,000 photographs; the first weights of every layer are divided so that every unit starts with mean 0 and spread 1. After that the network is an ordinary one and never sees batch statistics.

## 6. Pilot numbers (towns 901 to 903, tuning seeds, not to be used again for results)

These are our own small networks. None of them is BYOL, SimSiam or DINO, and the page will say so.

**Rivals** (3 towns): untrained h .604, .580, .596; pixels .669, .671, .670; the same encoder on the 8 + 8 labels alone .67 for three rates and three lengths; **hand rule .892, .900, .875**.

**Matching arms, 2,400 steps, rate .001.** Spread of z (0 = the same for all, unit length first), number of directions, score of h; towns 901 / 902.

| Arm | batch normalisation in the two heads | spread, directions | score |
|---|---|---|---|
| all parts | yes | .948, 12.6 / .974, 12.4 | .825 / .827 |
| no slow copy | yes | .954, 10.1 / .968, 10.5 | .811 / .802 |
| no slow copy, predictor 10 times faster | yes | .917, 14.8 / .931, 15.4 | .857 / .849 |
| no predictor, slow copy kept | yes | .421, 5.9 / .459, 5.2 | .719 / .701 |
| both sides corrected | yes | .039 / .023 | .582 / .586 |
| no predictor, no slow copy | yes | .009 / .005 | .651 / .636 |
| fixed random copy | yes | .823, 16.1 / .863, 16.5 | .806 / .848 |

Batch normalisation is thus no guarantee: two arms go empty with it.

**The quarrel in our nets.** All parts present, rate .001:

| Start | batch statistics | spread of z | score | steps |
|---|---|---|---|---|
| plain | none | .146 / .124 (towns 902, 903) | .597 / .613 | 2,400 |
| plain | yes | .948 / .974 | .825 / .827 | 2,400 |
| each photograph scaled by its own units | none | .235 / .131 | .697 / .663 | 2,400 |
| rescaled hidden layers | none | .379 / .396 | .697 / .689 | 2,400 |
| rescaled, z too | none | **.598 / .607** | **.800 / .812** | 2,400 |
| rescaled, z too, but no predictor and no slow copy | none | .009 / .009 | .554 / .614 | 2,400 |

So the 2020 claim and its answer both appear in miniature: taking the normalisation out all but empties the book, and a healthy start without any batch comparison fills it again. The rest of the setting is not the papers' (no group normalisation, no weight standardisation, far smaller nets).

**P6 (towns 902, 903), rescaled start, every arm of the final plan.**

| Arm (2,400 steps, rate .001) | spread of z, directions | spread of h | score |
|---|---|---|---|
| all parts | .607, 12.4 / .510, 12.6 | .57 / .52 | .812 / .785 |
| no slow copy | .468, 9.9 / .260, 8.3 | .48 / .38 | .723 / .675 |
| no predictor, slow copy m .99 | .700, 5.5 / .766, 5.4 | .58 / .69 | .729 / .727 |
| no predictor, faster copy m .9 | **.028 / .040** | .39 / .34 | .659 / .675 |
| both sides corrected | **.011 / .011** | .41 / .38 | .553 / .524 |
| no predictor, no slow copy | **.009 / .009** | .43 / .38 | .614 / .608 |
| fixed random copy | .922, 19.0 / .909, 18.2 | .66 / .63 | .819 / .796 |
| all parts, plain start | .146, 4.0 / .124, 3.6 | .37 / .36 | .597 / .613 |
| all parts, plain start, batch normalisation | .974, 12.4 / .964, 12.7 | .60 / .63 | .827 / .817 |

This is the table of section 4 in small. Without the predictor the speed of the copy decides how far the book has emptied, which is what section 3 predicts (delay, not prevention). h never goes empty: spread .34 or more in every arm. Up to 25 of the 64 units of h are blank with the plain start; the count is printed beside the scores.

**Sorting arms, 2,400 steps, 64 drawers (ln 64 = 4.159), plain start, no normalisation anywhere, rate .001.** Entropies of the older self's shares; towns 901 / 902 / 903.

| Centre | tau_t | slow copy | H_own | H_all | told | spread of z | score |
|---|---|---|---|---|---|---|---|
| yes | .04 | yes | .010 / .017 / .019 | 2.12 / 2.13 / 2.20 | 2.11 / 2.11 / 2.18 | .97 / .97 / .98 | .770 / .754 / .788 |
| no | .04 | yes | 0 / 0 / 0 | 0 / 0 / 0 | 0 | .006 / .020 / .006 | .598 / .627 / .618 |
| yes | .10 (= tau_s) | yes | 4.155 / 4.148 / 4.152 | 4.159 | .004 / .010 / .007 | .047 / .077 / .072 | .717 / .705 / .716 |
| no | .10 | yes | 2.92 / 3.50 / 2.89 | same | 0 / .004 / 0 | .019 / .046 / .020 | .709 / .686 / .694 |
| yes | .04 | no | 4.159 | 4.159 | 0 | .002 / .003 / .006 | .586 / .560 / .562 |

Clean in all three towns, and the same at rate .0003 (told 2.05, 2.16, 1.77 for the full arm; at most .10 for the others). Two things to say aloud. (1) The full arm uses about 8 or 9 of its 64 drawers (exp 2.1), not all. (2) The even failure leaves h with .71, better than pixels: z holds almost nothing, h learned something on the way. A probe on h alone would have missed this collapse.
**What the drawers hold (town 903, one run).** 11 drawers are used by the 1,500 test houses. The drawer tells .685 of .693 nats about brick, .571 about the balcony, .548 about the side of the door, and .056 or less about gable, awning and shutters. Three yes/no questions make 8 kinds of house, and ln 8 = 2.08 is close to the measured told of 2.18. Nobody named these questions. A good picture for section 6; the final runs must show whether other towns choose the same three.
Fragile: at rate .003 and 800 steps the full arm went even in one of two towns.

**What did not work or looks different from the papers**
- No predictor but a slow copy: chance in BYOL's table (0.2%). In our nets, with m = .99, the book gets narrow (about 5 directions) and is not empty after 2,400 steps; with m = .9 it is empty. So the page says "not empty within N steps", and the final plan runs this arm longer.
- The fixed random copy matches or beats the student in this world. It is BYOL's own starting observation, much stronger here. The page says so in the table and does not claim that learning from oneself beats learning from a random network here.
- The hand rule wins everywhere.

**Card time so far:** 2:14 + 1:49 + 6:09 + 3:07 + 4:49 + 4:19 = 22 min 27 s.

## 7. Plan, fixed before the final runs

Settings from the pilots, frozen: 2,400 steps, rate .001, m .99, decay 1e-4, batch 128, tau_s .1, tau_t .04, centre momentum .9, 64 drawers. The search was one grid for all arms of a family (rates .0001 to .003, m .99 and .996, predictor 1 or 10 times); .001 is inside the grid, and the base is the all-parts arm, not each arm's own best. The losing arms were seen at more than one rate: neither part at .0001, .0003 and .001 with the rescaled start, both sides corrected at .001 and .003 with three other starts; always empty.

Final towns **11 to 20**, never drawn so far (1 and 2 were used to look at pictures and rivals, 901 to 903 for tuning).

*Experiment A, matching* (rescaled start, no batch statistics): all parts; no slow copy; no slow copy with the predictor 10 times faster; no predictor; no predictor with m = .9; both sides corrected; no predictor and no slow copy; fixed random copy; all parts with plain start; all parts with plain start and batch normalisation. Ten arms.
*Experiment B, sorting:* the five rows of section 6.
*Longer:* no predictor, both sides corrected, neither, and the four failing sorting arms at 7,200 steps on towns 11 to 13.
*Rivals:* untrained, pixels, hand rule, labels alone (rate .001, 150 steps).

Success, as numbers:
- A1. All parts: spread of z above .3 in at least 9 of 10 towns; both sides corrected, and neither: below .05 in at least 9 of 10. Counts printed with 95% Wilson intervals.
- A2. All parts minus untrained in score: interval above 0. Same for all parts minus pixels.
- A3. Plain start against rescaled start: interval of the paired difference in spread above .2.
- B1. told above 1 for centring with sharpening, below .1 for the four others, in at least 9 of 10 towns each.
- B3 (description, no threshold): which properties the drawers tell, for all ten towns.
- B2. The failing arms fall on the predicted side: H_all below .1 without the centre at .04; H_own above 4.0 with the centre and without sharpening.

What could come out otherwise, and what the page then says: the slow copy may make no difference to the score (then: "in our town it did not pay"); the fixed copy may win (already likely, printed in the same table); no predictor may stay open at 7,200 steps (then: "narrow, not empty within 7,200 steps", next to BYOL's 0.2%); 1 or 2 towns may fail in the full arms (shown, not dropped). Neither (no centre, tau_t = tau_s) has no prediction beyond told near 0: its entropy stays somewhere in between.

Controls for the null results: every arm that ends empty shares data, first weights and rate with an arm that does not; "labels alone does not beat pixels" gets the control of 700 + 700 labels, where the same training must pass .9 or the sentence is dropped.

**Card budget asked for: 12 minutes more** (34.5 in all, against a guide of 25). One step costs about 25 to 35 ms almost whatever the number of networks, so all ten towns go into one batch of networks: A (100 networks) about 3 min, B (50) about 2, longer runs about 5, rivals about 1. First a run of 50 steps to time and to measure memory. If 12 minutes are not granted: longer runs on one town and B with 6 towns, about 6 minutes. Scoring goes through small.sh, off the card.

## 8. Drawings

D1 five photographs each of six houses, and the empty book beside a filled one. D2 the check with its three parts: older Ines, forecast, one-way correction (crossed-out arrow with the word "not corrected"). D3 plane of w and p with paths and the curve w^2 - p^2 = constant, the bad region hatched. D4 four small time charts, one for each missing part. D5 two failures of sorting as 8 x 8 grids of shares: one full column, all pale, useful. D6 five things that are called teacher or act like one: slow copy (every step), fixed copy, fixed large teacher, Gram teacher (early copy, refreshed every 10,000 steps), centre (a mean, not a network). D7 three patches as arrows, before and after a turn, with their table. No meaning by hue alone, no green.

## 9. Labs (each shows a result at once)

1. **One question, two numbers.** Opens with rho = .8, w = .3, p = .1 already run. Controls: agreement rho, weight decay, and three switches (forecast, one-sided correction, slow copy). Shows w and p over time, the end value against the formula and the words "kept" or "gone". Runs in the page (two numbers, 2,000 steps).
2. **Take a part away.** Recorded curves of experiment A. Choose an arm: spread of z over the steps in ten towns, score beside the rivals. One control.
3. **Two pushes.** Recorded curves of experiment B: switches centre and sharpening, slow copy on or off. Shows H_own and H_all as two lines under ln 64, told as the gap.
A Gram lab is not repeated; the Vision Transformer lesson has it.

## 10. Practice (setups not in the body; answers only here and in the task's own solution)

1. *Choir voices on tape.* rho = .6, w0 = .2, p0 = .1, no decay. Where does w end? w^2 = .36 + .04 - .01 = .39, w = .624. And with w0 = .1, p0 = -.7? .36 + .01 - .49 < 0: gone.
2. *Mountain huts.* Decay .09; four questions with rho .95, .7, .6, .5. Which are kept? rho^2 >= .36: the first three; .6 sits exactly on the edge (p = .3), so any extra disturbance loses it.
3. *Seed packets.* Four drawers, shares of three packets from two logs. Log A: every row (.25, .25, .25, .25). Log B: every row (.97, .01, .01, .01). H_own, H_all, told and which push is missing. A: 1.386, 1.386, 0, sharpening. B: .168, .168, 0, centring.
4. Reading a log: loss .004, spread of z .02, probe on h .71 with pixels at .67. A colleague says "it works, the probe beats pixels". What is right, what is wrong, which run is missing? (z is empty; h is measured; the untrained network and the same training with all parts are missing.)
5. Three patches at 0, 60 and 120 degrees. All turn by 30: loss 0. Only the third moves, to 60: cosines .5, .5, 1 instead of .5, -.5, .5, so the loss is 2 (0 + 1 + .25) = 2.5. (The Vision Transformer practice has loss 4 and other angles.)
6. Explain: someone copies the student into the older self after every step and drops the predictor "to save memory", and adds a slower rate instead. Will that help? (No: the rate changes the speed; -(1 - rho) keeps its sign.)

## 11. Symbols, prerequisites, links

From sm-terms: x, x^(1), x^(2), f, h, g, z, q (predictor), xi and m (slow copy), sg[.], tau, B, *partner*, *head*, *slow copy*, *spread*, *effective rank (centred)*, *complete* and *dimensional collapse*. *Stranger* is used only to say that there is none.

**New**
| Symbol or word | Meaning and limits |
|---|---|
| w, p | strength of one question in the student; trust of the forecast in it (section 3 only) |
| rho | agreement of one question between two photographs, as S5's rho_k |
| eta, b | weight decay; speed of the slow copy in the two-number case, b = 1 - m per step |
| tau_s, tau_t | temperature of student and older self |
| o | the running centre. DINO writes C; **C stays S5's matrix** |
| K | number of drawers. In META K is shots; the page says "K drawers" every time |
| H_own, H_all, told | mean entropy of single shares, entropy of the mean share, their gap. Our words, said so |
| *forecast* | what the predictor writes; *drawer* one of DINO's K outputs |
| *certain* and *even collapse* | the overview's words, kept |
| *rescaled start* | one look at data before training; no batch statistics later |

**Prerequisites (exact catalogue titles):** SSL Augmentations, Invariance & Representation Evaluation; Contrastive Learning (SimCLR, MoCo, InfoNCE Loss); Entropy, Cross-Entropy & KL Divergence. *Helpful:* Batch, Layer, Group & RMS Normalization; Weight Initialization: Xavier, Kaiming, Orthogonal Methods & μP; Vision Transformers: ViT, DeiT, Swin & DINOv2 (for section 7).
**Links out:** those; Barlow Twins & VICReg (Redundancy Reduction Methods); Masked Autoencoders (MAE, BEiT, data2vec); Theoretical Foundations of SSL (LeJEPA, Information Theory); Knowledge Distillation; Representational Collapse. No anchors into lessons of this batch.
**Links in (for their owners):** S5's last section, S6's slow copy, S3's section 7, the overview, the Vision Transformer lesson. All of these name this topic already.

## 12. Claim ledger

Read 26 December 2026. **T** = the sentence or table read in the full text (ar5iv or arXiv HTML); **A** = abstract only; **C** = our own calculation or run. A number from a paper is printed only with its network, length of training and data.

| Claim for the page | Source and place | Read | Conditions to print |
|---|---|---|---|
| Asking a network to match a fixed, untrained network gave 18.8% against 1.4% for that untrained network | BYOL (Grill and others 2020, 2006.07733v3), section 3 | T | ImageNet, linear reading of frozen ResNet-50 features. The spark for the method: a copy improved a little each round |
| BYOL: 74.3% | same, abstract and table 1 | T | ResNet-50, 1000 passes, batch 4096 |
| Speed of the copy: fixed 18.8, m .999 69.8, .99 72.5, .9 68.4, copied at once 0.3 | same, table 5a | T | 300 passes; .99 is the start value of a schedule |
| Without predictor 0.2 (slow copy kept); without slow copy 0.3 (predictor kept) | same, table 5b | T | 300 passes, one learning rate for all parts |
| Without the slow copy but with a predictor that learns 10 times faster: 66.9 | same, appendix I, tables 21 and 22 (table 21 prints 66.6 for the same multiplier) | T | 300 passes, against 72.5. Table 22: speeding up projector as well loses it again (10 and 10: 8.3) |
| The authors' own reason is a hypothesis: collapse is an unstable resting place if the predictor stays near its best | same, section 3.2 | T | they call it a hypothesis |
| Colour changes removed: BYOL -9.1 points, SimCLR -22.2 | same, section 5 | T | only if S1's border allows it; probably left out |
| Claim of August 2020: without batch normalisation BYOL is often no better than chance; the batch acts as a hidden comparison | Fetterman and Albrecht, blog of 24 August 2020, results table | T | ResNet-18, STL-10, first ten passes, SGD. None 28.3, layer normalisation 29.4, random 28.8, with batch normalisation 57.7 (projector only 55.3, predictor only 48) |
| October 2020: BYOL without any batch statistics reaches 73.9 against 74.3 | Richemond and others 2020 (2010.10241), abstract and section 3 | T | group normalisation and weight standardisation, 1000 passes. Without any normalisation but with a rescaled start 65.7. Simply removing it: 0.1. Their reading: it repairs a poor start |
| SimSiam: 67.7 with stop-gradient, 0.1 without | Chen and He 2020 (2011.10566), section 4.1, figure 2 | T | 100 passes, ResNet-50; spread of the unit outputs near 1/sqrt(d) against 0 |
| No predictor 0.1; fixed random predictor 1.5 (does not converge, not collapse) | same, table 1 | T | 100 passes |
| Without batch normalisation in the heads 34.6, and no collapse | same, table 3 | T | the authors call it likely an optimisation difficulty |
| Slow copy pays with length: 100 passes SimSiam 68.1, BYOL 66.5; 800 passes 71.3 and 74.3 | same, table 4 | T | their reproductions, batch 256 and 4096 |
| They say their account "does not explain why collapsing is prevented" | same, section 5.3 | T | quote is under 15 words |
| Linear theory: stop-gradient and predictor both needed; decay ties the two; a slow copy sets low goals first | Tian, Chen, Ganguli 2021 (2102.06810v4), theorem 2, equations 14 to 17, section 3 | T | linear networks; copy proportional to the student, view noise equal in all directions, symmetric predictor |
| A symmetric linear predictor without the slow copy fails (36.6 against 72.9), but works again without decay on the trunk | same, tables 3 and 5 | T | STL-10, 100 passes, ResNet-18 |
| Decay is a threshold: questions that change too much between views are dropped | Wang and others 2021 (2110.04947), section 4.1 | T | linear network, predictor set by formula; their figure 5 shows it for a real network |
| With cosine loss the escape works by a different route than with squared error | Halvagal and others 2022 (2212.04858) | A | closed-form linear predictor |
| The SimSiam account was attacked: averaging many views does not prevent collapse, and a predictor put on the wrong side does not either | Zhang and others 2022 (2203.16262), section 2, tables 1 and 2 | T | data set to be confirmed in stage 2 |
| Partial collapse is real: small networks on much data | Li, Efros, Pathak 2022 (2209.15007), section 3 and table 2 | T | SimSiam with ResNet-18 on ImageNet; ResNet-50 did not; BYOL with ResNet-18 did not |
| DINO's loss, centre and slow copy | DINO (Caron and others 2021, 2104.14294v2), section 3.1, algorithm 1 | T | their centre is C, their count of outputs K = 65,536 |
| Centring alone goes to the even answer, sharpening alone to one output; both needed | same, section 5.3, figure 7 | T | they print the even value as -log(1/K) |
| Centre too slow (.999): 0.1; teacher temperature .08 from the start: 0.1, warmed up from .04 to .07: 69.7 | same, appendix D | T | ViT-S/16, 100 passes, nearest neighbours |
| Copy at once .1, previous step .1, previous pass 66.6, slow 72.8 | same, section 5.2, figure 6 | T | nearest neighbours |
| Centring without the slow copy fails (0.1), Sinkhorn-Knopp without it works (71.8) | same, table 15 | T | linear reading, 300 passes |
| The older copy was better than the student all through training | same, section 5.2 | T | unlike earlier work, they say |
| iBOT: the masked patches are named by the older copy; both parts matter: 69.1 together, 9.5 with patches only, 67.9 with pictures only | iBOT (Zhou and others 2021, 2111.07832v3), section 4.4, table 9 | T | nearest neighbours, ViT-S/16, 300 passes, no small crops |
| DINOv2 = DINO + iBOT + Sinkhorn-Knopp + KoLeo + a short high-resolution end, on curated data | DINOv2 (Oquab and others 2023, 2304.07193v2), section 4 | T | |
| Steps from iBOT to DINOv2: 72.9 to 82.0 (neighbours), 82.3 to 84.5 (linear); Sinkhorn-Knopp added 0 | same, table 1 | T | ViT-L on ImageNet-22k; three rows lowered the linear score |
| Curated against uncurated data, equal count of 142 million pictures and equal steps: 85.8 against 83.3; iNaturalist 2018 82.3 against 68.0; street scenes ADE-20k 47.7 against **48.5** | same, table 2 | T | ViT-g/14. Curating did not win everywhere: ADE-20k went the other way |
| The pictures were chosen by likeness to chosen collections, with a self-supervised network | same, section 3 | T | "without labels" is true of the learning; the collections were chosen by people |
| Patch task: dense score 44.2 without, 47.1 with; KoLeo: retrieval 55.6 without, 63.9 with | same, table 3 | T | |
| A small model copied from the big one beats the same model trained from the start on all 12 | same, section 6.5, figure 5 | T | here the teacher is fixed: ordinary distillation |
| Fine-tuning adds about 2 points | same, section 7.1, table 5 | T | read the exact rows in stage 2 |
| DINOv3: the picture score kept rising while the patch score fell after about 200,000 steps | DINOv3 (Simeoni and others 2025, 2508.10104v1), section 4.1 | T | ViT-g and the 7-billion model |
| The Gram teacher is an earlier copy, started after 1 million steps, then refreshed every 10,000 | same, section 4.2 | T | at most three refreshes, weight 2 (appendix) |
| ADE-20k 50.3 before, 53.6 with, 55.7 with double-resolution teacher; ImageNet 88.2, 88.0, 88.0 | same, figure 9b | T | linear reading. A teacher from step 1 million: 54.9 |
| Canopy height from satellite pictures: mean error 2.02 against 2.42 metres | same, section 8.2 | T | a large trained decoder on frozen features; a satellite version of the model, not the web one |

## 13. Open

1. Card budget: 22.5 of the 25 minutes are used. Asked for: 12 more. Smaller plan if not: about 6.
2. Our student does not beat a student of a fixed random network in this world (towns 902 and 903: .799 against .808 on average). The page says it. If the coordinator wants a world where repeated copying pays, that is a new world and new card time; I advise against it, because the question is about collapse and the effect there is clean.
3. Section 5 rests on our small nets for the picture and on the papers for the claim. Wording for the page: "in our nets", never "BYOL needs".
4. To read in stage 2: DINO's schedule in the released code; DINOv3's repository and licence; Halvagal and others beyond the abstract; the data set in Zhang and others' tables 1 and 2; BYOL's appendix prints both 66.6 and 66.9 for the ten times faster predictor, the page will say "about 67".
5. The letter o for DINO's centre and the words *drawer*, *told* need the reviewer's yes for sm-terms.md.
6. Not run: tests of the pilot programs, any page, any build.

DESIGN READY

## Design review (module reviewer, 26 December 2026)

**Verdict: APPROVED WITH CHANGES.** The question is good, the two-number case is right, and the collapse of the arms without forecast or without one-sided correction is clean. Four things must change: what the page says about learning from oneself against a fixed random copy, the training length, the search, and the size of section 7.

### What I recomputed (own code, `smreview/s5bd/`; exact solver for 4.1, own one-network trainer for the town)

**4.1 is right.** w = .8485 for the worked start; both bad starts end at 0 with p = -.2828 and 1.0909; both sides corrected ends at 0 from four starts; no forecast .3 exp(-.2 t); slow copy alone with b = .01: rate .00198 against b(1 - rho) = .002. Three conditions are missing:
- w^2 - p^2 also stays constant **with a slow copy** (w w' = p p' = w p (rho t - p w)); the end is again .8485 for b = .1 and .01, and the bad starts stay bad. Say so, because the real method has a slow copy.
- **rho^2 >= 4 eta is needed, not enough.** The start must also lie above the smaller root (rho - sqrt(rho^2 - 4 eta))/2 when w = p. With eta = .1, rho = .9 a start w = p = .1 dies, .13 lives; with eta = .1, rho = .7 a start of .2 dies.
- At rho^2 = 4 eta the resting place attracts from above only.

**4.3, 4.4** and the practice numbers agree (told in the hand example: .044 before centring, .248 after, .003 at tau_t = 5; use these three). In town 903 the drawers' told over the 1,500 test houses is 2.20.

**Town, new tuning towns 904 and 905** (rescaled start, rate .001, m .99, cosine; few = 8 + 8 labels, all = 1,500 labels, own ridge reading):

| Arm, steps | 904: spread of z, few, all | 905 |
|---|---|---|
| untrained / pixels | few .601 / .687, all .772 / - | .601 / .692, .788 / - |
| all parts, 2,400 | .432, **.684**, .866 | not run |
| all parts, 4,800 | .494, **.812**, .911 | not run |
| no predictor, 4,800 | .788, .742, .906 | not run |
| fixed random copy, 2,400 | .855, .800, .942 | .793, .823, .935 |
| fixed random copy, 4,800 | .872, .803, .950 | .855, .818, .955 |
| fixed random copy, target sees the **same** photograph | .465, **.602**, .773 | not run |
| **second round**: new student, target = the student of round one, 2,400 | .580, **.864**, .956 | .583, **.847**, .944 |
| harder photographs (shift 3, cast .4), 2,400: all parts / fixed (untrained .536, pixels .560) | .654 / .670 few, .765 / .828 all | not run |

One or two towns each: these choose the plan, they are not results for the page.

### Your eleven points

1. **Two numbers.** Right; add the three conditions above. "Only delays" holds for a question whose rho is fixed. A real network can raise rho while it trains.
2. **Fixed random copy.** Not a fault of the world, and not cured by a harder one. Three parts of an answer:
   - *Length:* all parts were still rising at 2,400 steps (.684 to .812 in town 904); the fixed copy was not (.800, .803). So 2,400 steps are too few for the comparison.
   - *Why the fixed copy works:* its target is written for another photograph, so the student learns to ignore light and shift. With the same photograph nothing was gained (.602 against .601). There the student started as the target itself and had little to learn, so the final run gives both fixed arms a separate random network.
   - *Where repeated copying shows a gain:* a second round beat one round of the same total length by .061 and .029 with few labels. With all labels it was .956 against .950 and .944 against .955: not settled.
   BYOL reports exactly this start (18.8 against 1.4, and 72.5 with a moving copy) and names it as the idea behind the method. It is in the ledger; it must also be in section 4 beside our table. **Keep the world.** Honest claim: "In our town a random network that is asked about another photograph is already a good teacher. Taking the trained student as the next teacher helped [result]. The slowly moving copy did [result] than the fixed one. On ImageNet the moving copy won by far." If rounds do not gain in the final runs, print that.
3. **Rescaled start.** It was chosen after plain start, batch normalisation, one-time scaling of the heads and own-unit scaling had been seen (P1, P3, P4). Say so in one table: tried, result, chosen. It is given to every arm except the two plain ones: right. "A healthy start is enough" is not supported: both sides corrected and neither part go empty with it. Write "with forecast and one-sided correction in place, a rescaled start did what batch normalisation did". The plain start fell to .03 and was climbing again (.03, .09, .12, .15 in town 902), so "all but empties" becomes "still narrow after N steps".
4. **No predictor, m = .99.** From step 400 to 2,400 the spread went from .699 to .687 and from .785 to .769; at 4,800 it was .788 in town 904. It is not on its way to 0 at a visible speed. The end loss (.003) means 1 - agreement of about .0015; the two-number case then gives a time of 1/(.01 x .0015), about 67,000 steps. So 7,200 steps cannot settle it. Tell it as: "narrow, about 5 directions, not empty within N steps; faster copy: empty; our small case explains the order of the two, not the numbers; BYOL's table has chance here". Delete "which is what section 3 predicts" for m = .99.
5. **Batch normalisation.** Not equal yet: it was searched at .0003 to .003, the rescaled start at .0001 to .001, and .001 is the **edge** of that grid, not inside it. Conditions to add: the 65.7 run kept trainable scale and shift, 50 warm-up passes and 1000 passes, and its authors say good scaling is needed for BYOL to perform well; SimSiam's 34.6 removes the normalisation in the heads only, the encoder keeps it. With these the quarrel is fairly told.
6. **Sorting.** The four arms and told are right, and the collapse is measured in the right place (shares of the older self, then z). h at .71 stays as the warning. "Brick, balcony, side of the door" is one town and one run: mark it, and let B3 decide. The three questions explain about 1.8 of the 2.2 nats; do not say they are all.
7. **Hand rule.** It is in sections 1, 4 and 8, not in the answer. Put it in the answer and the closing table. Searches: see change 3.
8. **DINOv2 and later.** I found the numbers I looked up in the papers (DINOv2 table 2, DINOv3 figure 9b, canopy 2.02 and 2.42, iBOT table 9, DINO table 15). But it is too many methods for one story: change 8.
9. **Borders:** written in sm-terms.md, SSL round 6. All terms accepted.
10. **Story:** change 8.
11. **Computing:** change 4.

### Changes

1. Section 3: the three conditions of 4.1. The lab must let the reader choose the start, and with decay show the words "too small a start" when it lies below the smaller root. The answer in section 1 says "from a start that is not too small".
2. Main length **4,800 steps** for every arm of experiment A, tuned and final. Compare ends only (cosine depends on the length); no 2,400 and 4,800 curves in one line.
3. Search before the final runs, towns 906 and 907, same size for each: all parts rescaled, all parts plain, all parts with batch normalisation, fixed copy; rates .0003, .001, .003, .01; m .99 and .996 where there is a moving copy. Each takes its own best few-label score. The arms with a part missing use the settings of all parts, and the page says so; both sides corrected and neither are also shown at .0003 and .003 with the rescaled start.
4. Card, in this order, stopping when the budget is used: (a) 100 steps with the real number of networks, and one town of the new many-town program against the saved P6 numbers; (b) search, about 2 minutes; (c) A, ten towns, 4,800 steps, 5 to 7 minutes; (d) rounds, about 3 minutes; (e) B, ten towns, 2,400 steps, about 2 minutes. **I recommend a limit of 15 minutes.** The smallest plan that carries the claims is about 9: six towns in A and the rounds, B with six, and then no "9 of 10" sentence. Six minutes carry only the collapse claims. The runs at 7,200 steps for arms already at spread .01 or told 0 are dropped.
5. Experiment A, ten arms: all parts; no slow copy; no predictor .99; no predictor .9; both sides corrected; neither; fixed copy, other photograph; fixed copy, same photograph; all parts plain; all parts plain with batch normalisation. The ten times faster predictor leaves the experiment (one sentence with the paper's number). Both fixed arms get a separately drawn random network.
6. New experiment R, ten towns: fixed copy for 2,400 steps, then a new student taught by the first, then a third; control: fixed copy for 7,200 steps. Success, fixed now: round two minus the control, few labels, interval above 0. All labels are shown beside it.
7. "Only one thing changes": in the program the arm with both sides corrected has no slow copy (its target is today's network). Its partner in the table is therefore "no slow copy", which stays open (.47 and .26). Print them side by side. Counts with Wilson intervals: 9 of 10 is .60 to .98, 10 of 10 is .72 to 1.
8. Eight sections. Sections 7 and 8 become one, "What grew out of the drawers": one table (iBOT, DINOv2, DINOv3: what was added, against which trouble, one number each) and one paragraph on frozen features. Gram anchoring with 4.4 is a closed Deeper part. Out: canopy height, KoLeo and Sinkhorn-Knopp numbers, DINO's appendix numbers, the colour row of BYOL. Curation stays as one sentence with the case it lost. Section 5 at most half a screen of text and one table.
9. Section 4 opens with BYOL's 1.4, 18.8, 72.5 with their conditions, then our table. No sentence says that learning from oneself beats learning from a random network here unless the interval says it.
10. Drawer paragraph: "in this town", all ten towns in B3.
11. Practice 2: use .95, .7 and .5 with the start w = .2, p = .1 (ends .843, .530, 0), then ask about .95 with w = p = .1 (dies: smaller root .107). Drop the edge case .6. Practice 4 repeats the h .71 warning of section 6 with nearly the same numbers: ask for a decision between two logs instead. Practice 6 is answered by 4.2 and the table: replace it, for example by a forecast k times faster, rho .6, w0 .1, p0 -.3: k = 4 dies (.01 - .09/4 < 0 and p cannot cross 0), k = 16 ends at w = .164.
12. Under 4.1, the formula with k needs the same sign condition: a wrong-sign start lives only if w0^2 > p0^2/k.
13. Say of every spread whether it is read from the older self (the curves) or the student (the tables).

### Author's open questions
1: 15 minutes recommended, coordinator decides. 2: keep the world, add experiment R. 3: yes, "in our nets". 4: fine for stage 2; "about 67" is right. 5: yes to o, drawer, told. 6: a test of the many-town program against P6 is needed before final runs.

**Not checked:** claims of Halvagal and others, the released code, DINOv3's licence, labels-alone runs, Wang and others beyond the formula. The final page needs its own review.

## Stage 2: how the review was applied, and the plan as frozen

Written on 26 December 2026, before towns 11 to 20 were opened for any training. It replaces sections 7, 9 and 10 and the parts of sections 2 and 8 named here.

**Checked with own code first** (`public/learn-code/self-distillation/two_numbers.py`): constant also with a slow copy (.8485 for b .1 and .01); smaller roots .130 (rho .9, eta .1) and .200 (rho .7), start .13 lives, .1 dies, .15 dies at rho .7; told .044, .248, .003; practice 2 (.843, .530, 0, and gone from w = p = .1 with root .107); practice 6 (k = 4 gone, k = 16 .164). All as the reviewer says.

**All 13 changes accepted.** Two decisions of mine where review and coordinator differ: the main test of experiment R is round two (2 x 2,400 steps) minus the fixed random copy trained 4,800 steps in one round (from experiment A), few labels, 95% interval above 0. The 7,200-step control is printed beside round three. And linear CCA, S5's strongest cheap rival, is added to the rivals.

**Sources opened in stage 2.** Halvagal and others 2022, text, sections 2.1 to 2.3: with squared error, taking away the one-sided correction or the predictor stops or empties learning; with the cosine loss these give other dynamics (largest direction runs away; without predictor no collapse but very slow learning). Zhang and others 2022, appendix A.1: ResNet-18, CIFAR statistics, solo-learn. DINO's released program `main_dino.py`: 65,536 outputs, tau_t .04, tau_s .1, centre .9, m from .996 to 1, no batch normalisation in the head. DINOv3: own licence ("DINOv3 License", 19 August 2025), DINOv2: Apache 2.0.

**Programs.** `networks.py` trains all towns in one stack; `trainings.py check` compares it with the saved pilot log of town 903 before anything else runs.

**Search**, towns 906 and 907, 4,800 steps: all parts rescaled, plain, plain with batch normalisation: rates .0003, .001, .003, .01 times m .99, .996; fixed random copy: the four rates; both sides corrected and neither part at .0003 and .003. Best mean few-label score of the two towns; a tie goes to the smaller rate. If the best lies at .01 or .0003 the search is widened by one step for that arm.

**Experiment A**, towns 11 to 20, 4,800 steps, ten arms: all parts; no slow copy; no forecast; no forecast with m .9; both sides corrected; neither part; fixed random copy; fixed random copy asked about the same photograph; all parts with a plain start; the same with batch normalisation.
- A1. Spread of z of the student: all parts above .3 in at least 9 of 10 towns; both sides corrected and neither part below .05 in at least 9 of 10.
- A2. Few labels, all parts minus untrained, and minus pixels: interval above 0.
- A3. Rescaled minus plain start, spread of z: interval above .2.
- A4 (no success or failure): all parts minus fixed random copy, few and all labels. The page says "better" or "worse" only if the interval leaves out 0.

**Experiment R**, same towns: three rounds of 2,400 steps, each with a new student; 7,200 steps in one round. Main test as above. All labels beside it.

**Experiment B**, same towns, 2,400 steps, plain start, rate .001, five arms as in section 6.
- B1. told above 1 with both pushes, below .1 in the four others, each in at least 9 of 10 towns.
- B2. H_all below .1 without centring at .04; H_own above 4.0 with centring and no sharpening.
- B3. What the drawers tell, all ten towns, no threshold.

**Rivals**: untrained, pixels, hand rule, linear CCA (35 settings), labels alone (16 settings with one photograph, 16 with eight), settings from towns 906 and 907. *Labels alone* is called no better than another row only beside its control.

**Statistics**: 95% t interval over ten paired differences; counts with 95% Wilson intervals; no correction for several tests, said on the page if a claim hangs on it.

**After the search, before any final town was trained** (26 December 2026, 04:55). Many-town program against the pilot log of town 903, step 400: loss and spread agree to .0004 and .008 or better in all ten arms (single-precision sums in another order). Chosen: all parts rate .003, m .99; plain start .001, .996; plain start with batch normalisation .003, .99; fixed random copy .01. The last lies at the edge. Rate .03 is therefore trained in the same stack as the finals, in towns 906 and 907 and in the final towns; only 906 and 907 decide which rate is read.

*Linear CCA scored .909 with 8 + 8 labels in town 906, more than any network and as much as the hand rule.* It learns from the same pairs of photographs without labels. It becomes a main rival: opening, section 4, answer, closing table, Readiness.

*Card time, slot time counted:* check 4:09 (of it about 3 minutes drawing houses on the processor, since moved out), a timing run about 0:30, search 3:31; together 8:10 of 15. Therefore the 7,200-step control and, unless time is left, round three of experiment R are dropped; the main test (round two against one round of 4,800) stays. Training on labels alone moves to the processor. Order: A, B, round two.

## Stage 2: what happened after the freeze

- **Order changed by a mistake.** Experiment B was first run on the card with the rescaled start; the plan says plain start. Seen from the results. The coordinator allowed 5 more card minutes (20 in all) and the planned run was made with no other change. Every other finished experiment was checked against the plan (`rescaled` of each arm, and the spread of the older self at step 0 in the saved logs): all as planned. Both runs are kept; the page tells the difference in one paragraph.
- **A reading mistake.** `shares_of` took the running mean away in the arms without centring too, so the test-photograph entropies of "sharp only" and "neither push" were wrong in both runs. The curves written during training contradicted them. H_own and H_all now come, for all arms, from the last training step (256 photographs); the function is corrected and tested. Trainings, z and h were not touched.
- **Card time, slot time counted:** 14:56 before; sorting 1:21, second round 1:25, labels alone 1:52 (stopped by its own limit): 19:34 of 20. Cut: labels alone with eight photographs in the ten towns; its two choosing towns are on the page, named as such. Processor scores of the same two experiments are kept in `processor_runs.json` and used nowhere.
- **Dropped:** round three, the 7,200-step control, for the same reason.

| Frozen | Found |
|---|---|
| A1 | all parts above .3 in 10 of 10; both sides corrected and neither below .05 in 10 of 10 |
| A2 | +.268 (.258 to .277) over untrained, +.181 (.175 to .187) over pixels |
| A3 | +.447 (.400 to .493) |
| A4 | +.036 (.025 to .047) few, +.030 (.025 to .035) all: "better" may be said |
| R | +.029 (.016 to .042) few, +.010 (.003 to .016) all: success |
| B1 | told above 1: 10 of 10; below .1 in the four others: 9, 10, 10, 10 |
| B2 | H_all below .1 without centring: 9 of 10 (town 19: .494); H_own above 4.0 without sharpening: 10 of 10 |
| B3 | brick 81 to 100%, door 18 to 100%, balcony 28 to 91%, the others at most 21% |

**Rivals, 8 + 8 labels:** linear CCA .913 and the hand rule .886 beat all parts (.866); batch normalisation (.900) lies between them. **1,500 labels:** all parts .978 is ahead of CCA (.957) and hand rule (.955), but raw pixels have .969.
