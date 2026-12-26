# Siamese Networks: stage 1 design

Status: **DESIGN READY, 25 December 2026.** Nothing built. Row M8, id `siamese-networks`, level intermediate, title kept. Short name `siamese`, port 7607, build folder dist-siamese, CSS prefix `sia-`, programs in `public/learn-code/siamese/`. No topic note and no written brief exist; scope comes from sm-brief.md, sm-terms.md (META rounds 1 to 3) and the research here. Author record, not an independent review.
Pilot code: `<scratchpad>/siamese/pilots/`. Papers as text: `<scratchpad>/siamese/papers/`.

## 1. The question and its answer

**Opening (plain visible paragraph).** Each spring, volunteers visit a pond and photograph the belly of every newt they catch. In our pond the dark spots never change, and they differ from newt to newt, so a photo can serve as a name tag. Tonight's photo is on the table, and so is a box of 100 cards from the first visit. Is this newt on one of the cards? No list of names could have been learned in advance, because some of tonight's newts have never been seen.

**The one question:** how can a network answer "is this the same one?" about somebody it has never met, and what must be true before we believe it?

**Answer, near the end, in one plain sentence:** Train one network on many pairs so that two photos of one newt land close together and photos of two newts land far apart, then compare distances: that works for newts it never met if it was trained on enough different newts and on strangers that look alike, but a distance is a clue and not a verdict, so the cut-off, or a person looking at the short list, decides what the mistakes cost.

**Outcomes.** The reader can
1. say why a list of names cannot answer the question and a comparison can;
2. trace two inputs through one network, and show what breaks with two networks;
3. count same and different pairs in a batch, and say which of them still teach;
4. tell three scores apart: photos it trained on, new photos of newts it trained on, new newts;
5. set a cut-off on other newts, and follow each error into a decision;
6. turn "same or not" into one-shot recognition with an answer "none of these";
7. name the simple rivals such a network must be compared with.

**Prerequisites (exact titles):** Loss Functions (CE, MSE, Focal, Contrastive, Triplet); Convolution, Pooling & Receptive Fields; Evaluation Metrics (Precision, Recall, F1, AUC-ROC, AP, R², MAE). Recommended, linked, not required: Meta-Learning Problem Formulation; Few-Shot Learning & N-Way K-Shot Setup.
**Short route:** sections 1 to 7 and 9. Deeper and marked: 8 and the "Deeper" parts. Nothing on the route uses 8.

## 2. Overlaps

| Idea | Taught there | Reminded here | New here |
|---|---|---|---|
| Pair and triplet penalties, margin, easy / semi-hard / hard, collapse, squared or not | Loss Functions | one sentence and one line of formula | what choosing strangers does to a whole training; the margin as an implicit cut-off |
| False accept, false reject, equal error rate, a cut-off fixed on other people, price of errors, errors by person, search among many cards | Speaker Diarization & Verification | two sentences | the two errors push one *count* in opposite directions; a correct count can hide wrong matches |
| Embedding from a classifier whose names are thrown away | Speaker Diarization | one sentence, and a rival in the table | nothing |
| Mined wrong answers, false negatives in text | Sentence Transformers | link | mining inside one batch from its own distance table |
| Ways, shots, episodes, chance, intervals over episodes, accuracy as E[u^(N-1)] | Few-Shot Setup (M2) | link; our N curve is drawn and M2's formula named | the forced choice against "none of these" |
| Task, support, query, compare family | Meta-Learning Problem Formulation (M1) | one sentence | the family in full: the cards are the support set, the photo is the query, what is stored is one vector per card |
| Splitting by class | M3 | link | the three-score table for one trained network |
| Averaging K vectors; weighted attention over cards; learned comparison | M10; M9; M11 | one closing paragraph of links | only a measured hint: 1, 2, 3, 5 photos per card |
| InfoNCE, SimCLR | S3 | one sentence: there the pair is made from one example | nothing |

**Decision: separate lesson.** The loss lesson asks what a penalty does to three points. The speaker lesson asks who may be let in by voice. Neither trains a paired network, varies the pairs or measures new identities as a function of training identities.

## 3. The world: newt bellies (new, invented; the page says so)

*Newt:* 15 places in 5 x 3 rows; each has a spot with chance 0.6, shifted, with its own size and tilt. *Photo:* 24 x 40 grey pixels; the newt is turned (+-0.22 rad), shifted (+-2.5, +-1.8 pixels), bent, zoomed (+-12%); spots swell or shrink; light slopes; one patch of glare and one of mud; noise 0.05. The picture of the first pilot sheet (`pilots/newts.png`) is readable by eye at this size.
Why this world: identity is natural and endless; nobody's face or voice is involved; photo identification of newts is real field work (Matthé et al. 2017); and both mistakes have a consequence one can count.
It is not the shared glyph family: that family has signs drawn by writers, which suits classes. We say in one sentence that a class ("this sign") and an individual ("this newt") are handled the same way, and link M2.

*Giveaways checked:* mean brightness, AUC 0.510; share of dark pixels, 0.502 (0.5 is guessing). Every photo has its own light, background and mud.

**The strongest rival is a rule we can write because we made the photos.** Subtract a blurred copy (blur 2 pixels) to remove light, cut everything brighter than the skin, then try 6,615 turns, bends, zooms and shifts of the card and keep the best correlation.

## 4. Derivations and hand traces (all recomputed in `pilots/handnumbers.py`)

**4.1 One network used twice.** Encoder W = [[1,0,-1],[0,1,1]] on three spot measurements. a = (3,1,2) -> (1,3); b = (4,1,2) -> (2,3); c = (1,3,1) -> (0,4). d(a,b) = 1, d(a,c) = 1.41. Because both sides use the same f: d(a,b) = d(b,a), d(a,a) = 0, for *any* weights, trained or not. The triangle inequality also holds. d = 0 does not prove that two photos are equal.
With a second encoder W' = [[1,1,0],[0,-1,1]] on the right side: d(a,a) = 3.61, d(a,b) = 4.47, d(b,a) = 2.83. A photo is now far from itself, and nearer to a stranger's side than to its own.
Gradient: one set of weights receives the sum of the pushes from both sides. In code the "twin" is one module called once on both photos stacked together, never two copies.
Storage: a card is 32 numbers instead of 960 pixels, computed once. A new photo costs one pass and one subtraction per card.

**4.2 Pairs in an album.** 1,600 newts x 8 photos: 44,800 same pairs, 81,868,800 different pairs, 1,827 times as many. One batch of 32 newts x 4 photos = 128 photos: 8,128 pairs, 192 same, 7,936 different. Drawn as 64 separate pairs, the same 128 photos give 64 comparisons. The network's work is per photo, so the other pairs cost almost nothing.

**4.3 The loss, once.** L = mean over same pairs of d^2 + mean over chosen different pairs of max(0, m - d)^2, on vectors of length 1 (so d lies between 0 and 2), m = 1. The two groups are averaged separately, so the few same pairs are not drowned. A stranger beyond m gives zero push. That is why the choice of strangers matters: in the average over all of them, the far ones contribute zeros and dilute the few near ones.

**4.4 A trap with a number on it.** If every distance is D, the loss is D^2 + (1 - D)^2, least 0.5 at D = 1/2. For a triplet penalty with margin m, all points in one place cost exactly m. A loss that sits at 0.5 or at m is the sign of a network that tells nothing apart. (Seen in the pilots, 6.)

**4.5 Why a cut-off can fail although every card is in the right order.** Newt A: own photo at 0.2, nearest stranger 0.6. Newt B: own 0.7, stranger 1.1. Every triplet with margin 0.4 on unsquared distances is satisfied and each newt picks its own card. Yet no single cut-off accepts both own photos and refuses both strangers, because 0.6 < 0.7. The pair loss charges A's stranger and B's own photo. Ordering inside one question and one cut-off for all questions are two different goals.
Measured as two AUCs: strangers taken from *the same* question, or from *all* questions. In our pilots they differ little (6), so this stays a possible failure and is not reported as a found one.

**4.6 What the errors do to a count.** First visit n_1 cards, second visit n_2 newts, r matches. If a share r / n_2 of the second catch is known, the pond holds about n_1 n_2 / r (Lincoln-Petersen). Hand case: 60 cards, 50 newts, 20 truly met before: 150.
- One true match in four missed: r = 15, estimate **200**.
- Ten strangers wrongly matched: r = 30, estimate **100**.
- Five of each: r = 20, estimate **150**, right for the wrong reason: ten newts carry a wrong history.
- A 1% false-accept rate *per pair* against 60 cards: a new newt is wrongly matched with chance 1 - 0.99^60 = 45% if comparisons were independent. Thirty new newts give about 14 false matches. A rate per pair is not a rate per question.
Conditions stated: closed pond, equal chance of being caught, patterns do not change. The program uses Chapman's (n_1+1)(n_2+1)/(r+1) - 1, which stays finite at r = 0.

**4.7 From pairs to one-shot recognition.** N cards with one photo each: take the nearest. No cut-off is needed, and nothing is trained. Choosing between two cards is right as often as the AUC taken inside one question says. For more cards see M2's exact rule. A forced choice always names somebody, so for a newt that has no card it is always wrong; "none of these" brings the cut-off back.

## 5. The story, section by section

| # | Section | Need | Adds | Bridge to the next |
|---|---|---|---|---|
| opening | The box of cards | | the question | |
| 1 | A name list cannot answer | why not train a classifier? | a classifier has one output per known newt; a newt without an output; comparing needs only two photos. Raw pixels compared: hardly better than guessing | which differences between photos count? That must be learned |
| 2 | Two photos, one network | what is compared? | the vector as a card; hand trace; two networks break it; symmetric for any weights; signature check of 1993 in 80 bytes | the weights are still random. What tells them what "near" should mean? |
| 3 | Learn from pairs | how is it taught? | the loss in one line, a first training, distances moving apart; the loss at 0.5 | the training pairs are all solved. Is the job done? |
| 4 | Newts it never met | does it carry over? | three scores; 100, 400, 1,600 training newts; more photos or more newts | more newts mean far more different pairs than one can look at. Which ones? |
| 5 | Choose the strangers | most strangers are easy | counting pairs; the distance table of a batch; separate pairs, all pairs, nearest strangers; the photo with two names; the triplet that stood still | the distances are good. Now a yes or no is wanted |
| 6 | Where to cut | same or not? | histogram, cut-off chosen on other newts, two errors, 4.5 | what does an error do? |
| 7 | How many newts are in the pond? | consequence | the count; 1% per pair is not small; short list plus a person, or several photos per card | we have already been picking a card out of a hundred. That is a task of its own |
| 8 D | Other ways to build the same thing | what do papers use? | learned weights on each difference (Koch), triplets, margins, names; what fair comparisons say; library route | |
| 9 | One photo each: one-shot recognition | link to few-shot learning | cards = support set, photo = query; forced choice or "none of these"; more cards are harder; the full table with the hand rule | what if a card holds five photos? Links to prototypes, attention, learned comparison |
| end | The box of cards again | | the one-sentence answer, checklist | |

## 6. Pilot numbers (settings seen on development newts; not for the page)

Network: three small convolutions, 64 units, 32 numbers of length 1; 47,168 weights. 1,500 steps of 128 photos, Adam. Scores on 200 development newts x 6 photos: 3,000 same and 716,400 different pairs. One seed each. EER = equal error rate.

**a. Training newts (nearest strangers, step 0.001).**

| Training newts, 8 photos each | EER on training photos | EER on new newts | 20 cards, nearest right |
|---:|---:|---:|---:|
| 100 | 0.0% | 26.6% | 30% |
| 400 | 0.5% | 11.5% | 67% |
| 1,600 | 3.0% | 4.6% | 92% |
| 4,000 | 3.7% | 4.2% | 91% |

A perfect score on its own album goes with one error in four on strangers. The first column uses photos the network trained on; the finals add new photos of the training newts.

**b. Choice of strangers, 1,600 newts, same 128 photos per step, same loss, step 0.003 (best of three for each arm).**

| Strangers used | AUC | EER | 20 cards |
|---|---:|---:|---:|
| 64 separate pairs | 0.952 | 11.5% | 66% |
| all pairs of the batch | 0.967 | 9.5% | 70% |
| the nearest stranger of each photo | 0.995 | 3.2% | 94% |

Step sizes tried: 0.001, 0.003, 0.01 for each arm (also 0.0003 for the last); 0.003 is best and inside the grid. Margins 0.7, 1.0, 1.3 change little.
Only the choice of strangers differs between rows 2 and 3. Row 1 also has fewer same pairs.

**c. Same total of 3,200 photos (P = 64 newts x 2 photos in a batch):** 400 newts x 8: EER 8.0%; 800 x 4: 9.3%; 1,600 x 2: 17.1%. **This went against our expectation** ("more newts always beats more photos"). Two photos give one same pair per newt: 1,600 against 11,200. Page sentence: more newts help when each still has several photos.

**d. Double names.** 10% of the newts carry two names (half their photos each), so a true partner may be used as a stranger. Nearest strangers: EER 3.5% instead of 3.2%. **The damage we expected did not appear.** Reason by counting: the other name of a doubled newt is in the same batch with chance 31/1,759 = 1.8%. Page: one paragraph, with the warning that searching the *whole* album for the nearest stranger would find it nearly every time (not run).

**e. Losses, nearest stranger.** Triplet with margin 0.2, 0.5, 1.0: the loss stood at exactly the margin to the end; AUC 0.94. Taking the nearest stranger that is *farther than the partner* (semi-hard): AUC 0.990, EER 5.0%. The two AUCs of 4.5: pair loss 0.9954 and 0.9954; semi-hard triplet 0.9897 and 0.9895; stuck triplet 0.956 and 0.941. The gap appears only in the badly trained one.

**f. Two separate networks (separate pairs).** 1,500 steps: AUC 0.50, 0.77, 0.81 for steps 0.003, 0.001, 0.0003; 4,000 steps: 0.90. One network: 0.95 in 1,500 steps. The mean distance of a photo to *itself* was 0.15 to 0.50.

**g. Rivals, new newts.** Centred pixels: EER 43%, 20 cards 15%. Untrained encoder: 44%. Names thrown away: 17.5% at step 0.001, dead at 0.003; its search is unfinished. **The hand rule: EER 0.8%** (settings chosen among four on the same 60 newts), better than every network here. It uses our knowledge of how the photos were made and does 6,615 comparisons of 960 numbers for each card where the network does one comparison of 32.
So the page never says that the network is the best method for this pond. It says what learning buys here: the cheap comparison, learned from pairs alone, without being told about turning, bending or light.

**h. Cut-off (1,600 newts, nearest strangers).** Chosen on 100 newts, scored on 100 others: equal errors at 0.716: 3.0% / 3.0% became 3.0% / 2.8%. For 1% false accepts at 0.654: 8.5% / 1.0% became 10.6% / 0.9%.

**i. The pond of 250** (100 cards, 100 newts on the second visit, 40 truly met before; mean of 400 draws):

| Cut-off | Matches | of these false | Estimate |
|---:|---:|---:|---:|
| 0.45 | 13.5 | 0.4 | 734 |
| 0.50 | 22 | 1.8 | 451 |
| 0.55 | 34 | 7 | 295 |
| 0.60 | 49 | 18 | 203 |
| 0.70 | 91 | 57 | 111 |

A verifier with 3% errors counts 111 newts in a pond of 250. This is the strongest result of the lesson. The right card is the nearest in 85%, among the first five in 97.8% and among the first ten in 99.1% of cases: a person who checks ten cards gets the count nearly right.

**j. More photos on a card,** 200 cards, nearest right: 1 photo 79.5%, 2: 90%, 3: 94.5%, 5: 95% (average vector); nearest single photo 79.5, 87, 90.5, 93.5%.

## 7. Experiment plan, fixed before the final runs

Six runs per arm. **Run k has its own fresh album of newts and its own starting weights**; all arms of run k share both. Album seeds 8800 + k, weights 880 + k. Test: 200 fresh newts x 6 photos, seed 8899, opened once. Cut-offs, and any setting still open, on the development newts (seed 2, already seen). Frozen: 1,500 steps, step 0.003 with cosine decay, m = 1, 32 newts x 4 photos, 32 numbers, no checkpoint chosen.
Still to do on development, before opening the test: names arm, steps 0.0003, 0.0005, 0.001, 0.002; semi-hard triplet, steps 0.001 and 0.01 and margins 0.1 and 0.4; two networks, step 0.0001; hand rule, blur 1.5 (its best blur of 2 lies at the edge of the grid).

| # | Arms | Success, as a number | If it comes out otherwise |
|---|---|---|---|
| E1 | nearest strangers with 100, 400, 1,600 newts; three scores each | 95% t interval of the paired EER difference (100 minus 1,600, new newts) above 5 points; and at 100, new newts minus *new photos of training newts* above 0 | second fails: the network forgot photos, not newts, and section 4 says so |
| E2 | separate, all, nearest | interval of (all minus nearest) above 2 points | "not settled"; section 5 keeps the counting only |
| E3 | 400 x 8 and 1,600 x 2, 64 x 2 in a batch | none expected; report the interval in its own direction | either way |
| E4 | semi-hard triplet; names thrown away; two networks | no ranking intended; each with its own step size | table only |
| E5 | count of the pond, short list, photos per card, for the E2 "nearest" networks and the hand rule | estimate at the equal-error cut-off outside 200 to 300 in all six runs | say in how many runs |
| Floors | guessing, centred pixels, untrained encoder (6), hand rule | | |

Stuck-triplet picture: the development run, labelled as such. Intervals: paired t over the six runs, every run shown; for the hand rule against the network, say that the interval covers runs and that one set of test newts is used; a bootstrap over the 200 test newts stands beside it. Causes: E2 (all against nearest) isolates the choice of strangers; E1 changes newts *and* the total of photos, which the page says and which E3 separates.
**Cost.** 60 trainings of about 12 to 17 s on the graphics card, 12 to 17 minutes, in queued calls under 10 minutes. The pilots used about 20 minutes already, so the lesson exceeds the 20-minute allowance: decision for the reviewer (question 1). The shipped program trains one arm on the processor in about 3 minutes and has a short mode.
**Disclosed on the page:** the expectations of 6c and 6d that failed; step size changed from 0.001 to 0.003 after pilots.

## 8. Drawings

1. Four newts, three photos each, with the clean pattern at the left. Spots of one newt are outlined in one colour with its number beside it.
2. A classifier with one output per known newt, and tonight's newt with no output; beside it the comparison of two photos.
3. **The canonical picture:** two photos, *one* network drawn once with two paths through it, two vectors as bars, one distance. Second state: two networks, and a photo that is 3.61 from itself.
4. Same pairs and strangers on the distance axis before and after training; the margin marked; pushes as arrows.
5. Three scores for 100, 400 and 1,600 newts: every run a dot.
6. The distance table of a batch (4 newts x 3 photos) as a cell grid; cells used by separate pairs, by all pairs, by nearest strangers.
7. Two histograms with the cut-off, both errors as shaded parts; heights are shares of their own kind of pair, stated.
8. The pond: cards, second visit, true, missed and false matches as lines; the estimate beside it.
9. N cards as a support set, one query, distances as line lengths, "none of these" as a ring at the cut-off.
Newts in drawings are vector shapes from the generator's own numbers; photos are its pixels.

## 9. Labs (start playing at once; no prediction step)

1. **Which strangers push?** (section 5) The distance table of 12 real photos at steps 0, 100, 500, 1,500. Controls: step; strangers (all / nearest). Shows each stranger's share of the total push. Fact to see: late in training most cells are empty.
2. **Count the pond** (section 7) A fixed box of 40 cards and 40 second-visit newts, 16 met before (pond of 100). Control: cut-off. Lines for right, missed and false matches; live estimate against 100. A second button takes another draw. Distinct from the speaker lesson's threshold lab, which has no search among cards and no count.
3. **Pick the card** (section 9) One query and N cards sorted by distance. Controls: N (2 to 100), next newt, *this newt has a card: yes / no*. Reads forced choice and choice with cut-off.
All data exported from final run 0, chosen beforehand; its place among the six runs is stated.

## 10. Programs

| File | Does | Time |
|---|---|---|
| `newts.py` | world, album, photos (NumPy) | seconds |
| `twin.py` | encoder, pair loss written out, three ways to choose strangers, one training on the processor; checks symmetry and d(a,a) = 0 | about 3 min; `--short` 20 s |
| `verify.py` | cut-off on development, two errors, pond count, one-shot, "none of these"; from saved vectors | seconds |
| `pose_rule.py` | the hand rule | about 1 min |
| `compare.py` | all arms and seeds of section 7; saves every distance needed to recompute the tables | graphics card |

Library route: `torch.nn.CosineEmbeddingLoss` (labels +1 and -1, margin on the *cosine*, default 0) runs here and is compared: for unit vectors 1 - cos = d^2/2, so its same-pair term is half of ours, and its different-pair term is another function. `pytorch-metric-learning` is not installed: shown, labelled "not run here"; its ContrastiveLoss has `pos_margin` 0, `neg_margin` 1 and averages only the *non-zero* terms, which changes the dilution of 4.3.
Bugs to show: a separate module for the second photo; dropout or batch statistics that differ between the two sides; dividing the sum by all pairs together.

## 11. Practice (answers only in the solutions)

1. **Key shop** (core): encoder and three key profiles given; compute distances, and find for which pair a *trained second encoder* would give a different answer when the order is swapped.
2. **Another batch** (core): 20 bags x 5 photos; count same, different and separate pairs; how many strangers push, given a small distance table.
3. **Two reports on a paw-print matcher** (critique): one splits photos, one splits pairs so that every dog appears on both sides, one new dog in twenty. Which number may be printed on the box? (The body splits by newt and never discusses pair splits.)
4. **Lost umbrellas** (decision): list of distances and prices; the reader chooses between cut-off, short list of k and refusal, with costs of a clerk's minute. No count of a population.
5. **The loss will not move** (diagnosis): three logs, one at D^2 + (m - D)^2 with m = 0.8, one at a triplet margin, one healthy with mining on; which is broken?
6. **Learned weights** (deeper, needs section 8): score = b - sum of w_j |difference_j|; two scars, one of them unreliable; choose weights so that three given pairs come out right, and show that symmetry survives.
7. **Open task:** a hand rule against a network on a world with a disturbance that the hand rule does not know (missing spots). What must be measured before choosing?

Before stage 2 ends: check each answer against body, outputs and all lab states by script.

## 12. Symbols and words

Used as fixed: theta, f_theta, support, query, N, K, meta-train / meta-test. **An embedding is f(x), not z.**
New: d(a,b) distance of two vectors; m margin (loss lesson); **d_cut** cut-off on a distance (tau is taken by temperature); D a common distance in 4.4; P and R newts per batch and photos per newt (papers: P x K; K is shots here); n_1, n_2, r cards, second catch, matches.
Words: *same pair*, *different pair*, *stranger* (papers: positive, negative; genuine, impostor); *false reject*, *false accept*; *verification*; *new newts* (identities in no training album); *nearest strangers* (papers: hard negatives in the batch); *hand rule*.
The name: the 1993 paper calls two joined identical networks "Siamese"; many now say *twin network*. The page uses the paper's word for the title and *twin* in the text.
**Worlds to mark as taken:** newt bellies and the pond count (M8); practice: keys, bags, paw prints, umbrellas.

## 13. Links

Out: loss functions; convolution; evaluation metrics; speaker-diarization-verification; sentence-transformers (mining in text); meta-learning-problem-formulation; few-shot setup; meta-train-meta-test-split; matching, prototypical and relation networks; contrastive-learning-simclr-moco-infonce-loss; transfer-learning-fine-tuning-strategies (names thrown away).
In, wanted: from loss functions (pair section: "a whole system built on this"), speaker lesson (section 3), M2, M9, M10, M11.

## 14. Claim ledger (read 25 December 2026)

Marks: **T** paper's own text extracted from its PDF and read in the relevant parts; **S** page read through a summarising reader; **X** search result only, not to be used on the page.

| Claim | Source | How |
|---|---|---|
| Two identical sub-networks joined at the output; weights constrained to be identical; cosine; up to 7,701 pairs, 50% genuine/genuine, 40% genuine/forgery, 10% genuine/random; only one sub-network is run in use; with the cut-off set to catch 80% of forgeries, 95.5% of genuine signatures accepted (Network 4); features fit in 80 bytes | Bromley et al. 1993, NIPS 6, sections 4 to 6 | T |
| 80% and 95.5% belong to Network 4; the 80-byte vector was designed for Network 5: never joined in one sentence | same | T |
| Shared weights make the measure symmetric; minimising only the same-pair term collapses; for new categories; training subjects apart from test subjects (AR: 96 subjects with Feret for training, 40 for testing); 11,096,376 impostor against 71,628 genuine pairs, 140,000 used, half and half | Chopra, Hadsell, LeCun 2005, sections 1 to 3 | T |
| Its loss is not today's squared margin form (exponential in the impostor term) | same, eq. 8; formula garbled in the text copy, check by eye in stage 2 | T, partly |
| Weighted sum of absolute differences, then a sigmoid, trained with cross-entropy; verification up to 93.42%; 20-way one-shot within an alphabet 92.0%, people 95.5%, HBPL 95.2%, nearest neighbour 21.7%; 400 trials; stopping by one-shot validation | Koch, Zemel, Salakhutdinov 2015, sections 3 and 4, tables 1 and 2 | T |
| Batches of P people x K photos; hardest positive and negative inside the batch are "moderate" for the whole set; averaging many zero terms washes out the useful ones (their suspicion, then a test in table 1); watch active share and distances because a mined loss stays high | Hermans, Beyer, Leibe 2017, section 2, table 1, appendix | T |
| Choosing only easy triplets gives slow convergence; VAL and FAR; margin 0.2; cut-off chosen on nine splits | Schroff et al. 2015, sections 3 and 5.6 | T |
| Pair loss: recall at 1 on Stanford Online Products 30.1 with random pairs and 49.4 with semi-hard ones; triplet with squared distance, semi-hard, 49.7 | Wu et al. 2017, table 1 (best epoch, all trained from scratch) | T |
| The same cut-off is demanded of all pairs by the pair loss, not by the triplet loss | Musgrave et al. 2020, section 1.2; Wu et al., section 4 | T |
| Tuned by cross-validation, most methods perform alike; class-disjoint validation | Musgrave et al. 2020, sections 1.7 and 3 | T |
| Wu et al. write that relative order is enough for verification. Our 4.5 shows the condition: order *across* questions, not only inside one | Wu et al., section 4; our derivation | T |
| Newt photo matching: 7,458 images, 386 known pairs; share of matches not ranked first 0.1% to 35%, depending on the program; best one compares pixels over scalings and shifts, after straightening; a study cited there found the population about 200% too high at 21.3% missed matches | Matthé et al. 2017, Ecology and Evolution 7:5861 | S; read the exact lines in stage 2 |
| Matching twins on five species; new animals added without training again; triplet ahead of pair loss there | Schneider et al. 2019, arXiv 1902.09324 | S; how their pairs were chosen is not described, so not evidence for the loss |
| Lincoln-Petersen, Chapman, assumptions | Wikipedia, Mark and recapture | S; stage 2 looks for a textbook page |
| CosineEmbeddingLoss | PyTorch 2.16 documentation; behaviour to be run on 2.6 here | S |
| pytorch-metric-learning ContrastiveLoss defaults | its source file, master branch | S |
| Direction of bias from splitting and merging animals | USGS and Scientific Reports 2020 pages could not be opened | X; the page uses our own arithmetic instead |
| Hadsell et al. 2006 | site refused the connection | not read; the loss lesson has the formula |

## 15. Open questions for the reviewer

1. **Computing time.** Approve about 15 minutes of card time for 60 trainings, although the pilots already used the allowance? Smaller: drop E3's 800 x 4 (already dropped), then two networks (6 runs), then names (6 runs).
2. The hand rule beats every network. I keep it in the main table and in the closing answer. Is one paragraph on what learning still buys enough, or should an extra arm give the photos a disturbance that the rule does not know? I leave that to practice 7.
3. Section 7 (the count) is not in the row's description, but it gives the cut-off a consequence the speaker lesson does not have. Keep in the core?
4. Is `d_cut` acceptable, and R for photos per newt? (r_mask and rewards live in other modules.)
5. Six runs, each with its own album: enough for the t intervals, with the 90% warning of the ruler note?

DESIGN READY

## Design review (25 December 2026, independent design reviewer for META)

**APPROVED WITH CHANGES.** The question, the choice of individuals instead of classes, and the pond count are right. "Compare" is used as META round 1 defines it: the cards are the support set, the photo is a query of the same task. Three explanations must change, because separate runs contradict or sharpen them.

Checked with separate code (`<scratchpad>/metareview/m8*.py`), one seed unless stated, development newts:
- By arithmetic: the hand trace, 44,800 / 81,868,800 / 1,827, 8,128 = 192 + 7,936, 150 / 200 / 100 / 150, 45% and 14, 1.8%, the minimum 0.5.
- Pond count written again from the saved vectors, 1,500 draws: 728, 453, 298, 204, 110 at cut-offs .45, .50, .55, .60, .70 (yours 734, 451, 295, 203, 111). At the equal-error cut-off .717 the estimate is **106**. Nearest card right 85%, among five 98%, among ten 99%.
- The figures from Bromley, Chopra, Koch, Hermans and Wu that I looked up stand in the saved paper texts.

### Required
1. **Add a disturbance that the hand rule does not know: newts that wriggle (an S-bend).** I added it to your generator: sideways displacement u x (x^2 - 205) / 1000 pixels, u uniform in +-w, x along the body. Equal error rate on the *same* 120 questions (60 newts, one card, two photos each):

   | Bend w | Hand rule, best of three blurs | Network trained on such photos |
   |---:|---:|---:|
   | 0 | 0.6% | 2.8% |
   | 1.6 | 3.7% | 3.1% and 2.0% (two seeds) |
   | 3.2 | 15.2% | 4.0% |

   The rule wins, then ties, then loses. Report w = 0, 1.6 and 3.2, fixed now, on fresh newts, six runs each; whatever comes out is printed. Main world stays w = 0. The full table in section 9 gets one column per bend. The page says: the rule wins while its author knows everything that can happen to a photo; the network was only given pairs from the new photos. It also says that a rule taught the S-bend would recover, at several times the cost. Closing answer accordingly; do not write "learning is better".
2. **Rule and network on the same questions.** Your 0.8% (60 newts, one card, two photos) and 3.2% (200 newts, all pairs) are different tests. Use all 200 test newts and one shared list of questions. Blur 1.5 beat 2.0 (0.6% against 0.8%), so 1.5 is now the edge: add 1.0.
3. **Equal photos: the cause can be separated, and it is the number of same pairs.** 400 newts x 8 photos, but only four fixed couples per newt ever used as same pairs, so 1,600 same pairs as in 1,600 x 2:

   | Album of 3,200 photos | Same pairs | EER, new newts |
   |---|---:|---:|
   | 400 x 8 | 11,200 | 8.9% |
   | 400 x 8, four couples each | 1,600 | 17.5% |
   | 1,600 x 2 | 1,600 | 18.5% |

   Add the middle arm to E3. Success: the interval of (couples minus 400 x 8) lies above 3 points. The page sentence becomes: at equal photos, what counted here was how many different same pairs the network saw. Four times as many newts did not make up for it.
4. **4.3 gives the wrong reason for "nearest strangers".** If far strangers only diluted the mean, averaging over the pushing ones would cure it. I ran that: step .003, one seed, EER 8.5%, against 8.9% for all pairs (yours 9.5%) and 3.3% for the nearest. So dilution explains little here. Write: the average spreads its force over many strangers that are already fairly far; the nearest ones decide the errors. Add this arm ("all that still push") to E2, three step sizes. It is also the default of pytorch-metric-learning and a real rival. Hermans et al. ran it for triplets (table 1, margin 0.5, mAP: all 60.3, all non-zero 64.4, hardest 65.1), where it closed most of the gap. Report both, and claim nothing beyond this world.
5. **Equal search for every arm.** Same step grid, and margins 0.7, 1.0, 1.3 also for "all" and "separate". The names arm must finish its grid or leave the table. State in the caption that "separate pairs" also has 32 same pairs a step against 192, so that row has two differences.
6. **A better floor than centred pixels.** Subtract the blurred copy, keep only what is darker, blur by 1.4 pixels, compare: EER 29.7% without any search, against 43% for centred pixels. Show both.
7. **Hand trace wording (4.1).** "Nearer to a stranger's side than to its own" is wrong for a and b, which are the same newt. It is true for c: left c to right c 7.21, to right a 5.0, to right b 5.83. Use c. Also say that two networks *can* learn (0.90 after 4,000 steps); they have to discover what sharing gives for nothing.
8. **Pond count.** "3% errors counts 111" belongs to cut-off .70; at the equal-error cut-off it is about 106. Say that the estimates are means over draws, that a perfect matcher would itself give 216 to 290 in nine of ten visits (overlap left to chance), that the draws fix the overlap at 40, and that the person who checks ten cards is assumed never to err, also when no card is right.
9. **1 - 0.99^60 is not new.** The solution of a Speaker Diarization practice task computes 1 - 0.995^40 for the same purpose. Remind in one sentence with a link and go straight to the count. The collapse value "loss equals the margin" is in the loss lesson: link.
10. **Practice 7** would now be answered in the body. Replace it: spots that fade or appear between visits, or repairing the rule for the S-bend and saying what must be measured before choosing. The page says that in its pond patterns never change. Practice 4 must need a calculation that section 7 does not show.

### Small
- 6d: "the damage did not appear" is one seed; the 1.8% count is the reason, not a result.
- E1 changes newts and photos together: keep the sentence, and point to change 3.
- Core length: section 5 loses the two-name album and the stuck triplet to "Deeper". Section 7 stays.

### Answers
1. Yes, graphics card through the queue, seeds not cut. With changes 1, 3 and 4 about 84 trainings, 20 to 25 minutes, in calls under 10 minutes.
2. One paragraph is not enough: change 1.
3. The count stays in the core. It is what makes the cut-off matter and no other lesson has it.
4. d_cut accepted. R accepted for photos per newt; write "R photos per newt" each time a formula uses it.
5. Six runs are enough for these large differences (t interval, 5 degrees of freedom). Print all six values. Give no ranking for arms whose interval includes 0.

## Answers to the design review, and the frozen plan (25 December 2026, author)

Written before any test newt (seed 8899) was made. Programs: `public/learn-code/siamese/`. All settings below come from one search on development newts (album seed 1, 200 newts seed 2), one seed, saved in `runs/search.json`. The rewritten generator draws photos in blocks, so its photos differ from the pilots'.

### The ten changes, checked with the lesson's own programs
1. **S-bend: holds.** `newts.py` has `wriggle`; the same seed gives the same newts and photos apart from the bend. Hand rule on 400 development questions: 1.4% / 5.1% / 16.9% for w = 0 / 1.6 / 3.2. Extra: a rule *taught* the S-bend is run too, so that the page need not guess. Searching the card over -3.2 to 3.2 left 5.7% (9 steps: 6.2%). Reason found: card and photo both bend, so they can be 6.4 apart. Nine steps over -6.4 to 6.4: 3.7%. That version is frozen, at nine times the cost.
2. **Same questions: done.** 200 test newts, photo 0 is the card, photos 1 and 2 the questions, 400 in all, for every method. Blur 0.8 / 1.0 / 1.5 / 2.0: 1.62 / 1.41 / 1.48 / 1.78% without bend; 1.0 is also best at the two bends. Frozen: 1.0.
3. **Couples arm: added.**
4. **"All that still push": added; the review holds.** All 8.4%, pushing 7.7%, nearest 2.8% at each one's best setting.
5. **Same grid for the four ways:** steps .001, .003, .01 at margin 1; margins .5, .7, 1.3 at step .003 (.5 added because .7 was the edge). Chosen: separate .003, m 1 (11.1%); all .003, m .7 (8.4%); pushing .003, m .7 (7.7%); nearest .003, m 1 (2.8%; 1.3 gives 2.7%, no reason to move). Names: steps .0003, .0005, .001, .002: 26.4, 21.6, 17.6, 53.4 (dead); a head on cosines at .001, .003, .01 was worse (27.6 at best). Two networks: .0001, .0003, .001, .003: 33.9, 24.4, 23.6, 49.5. Triplet: five settings, two of them seen (5.6, 4.3); **rule: the lowest of the five is taken.**
6. **Dark spots as floor: holds** (30.3%, centred pixels 42.2%).
7. to 10. Accepted; they change text and practice. The hand trace with c was recomputed (`check_practice.py`).

Added on the coordinator's request (META round 6), before freezing: **a linear map learned from the album** on the cleaned dark-spot pictures (linear discriminant analysis, ridge and number of outputs by the lowest development error). The shared glyph program does not fit here, because this lesson has no glyphs; the idea does.

### Frozen
Runs k = 0 to 5: album seed 8800 + k, weights 880 + k, batches from the same seed. 1,500 steps, 128 photos a step, cosine decay, last weights. Test: 200 newts x 6 photos, seed 8899, at the three bends. All pairs for the tables of training; the 400 questions wherever the hand rule appears. Cut-offs from development newts.

| # | Arms | Success, as a number | Otherwise |
|---|---|---|---|
| E1 | nearest strangers with 100, 400, 1,600 newts; photos trained on, new photos of the same newts, new newts | (100 minus 1,600 on new newts) interval above 5 points; at 100, new newts minus own newts above 0 | second fails: the network forgot photos, not newts; the text says so |
| E2 | separate, all, pushing, nearest | (all minus nearest) interval above 2 points | "not settled"; counting only |
| E3 | 400 x 8; the same with four couples each; 1,600 x 2; P = 64, two photos each | (couples minus 400 x 8) interval above 3 points | the reason is withdrawn, the comparison stays |
| E4 | triplet, names thrown away, two networks | none, no ranking intended | table |
| E5 | cut-off, count of the pond, first ten cards, photos per card, right card among N | mean estimate at the equal-error cut-off below 200 in all six runs | say in how many |
| E6 | hand rule, taught rule, floors, linear map, network without and with the new photos, at w = 0, 1.6, 3.2 | none; for each bend one of "rule lower", "network lower", "not settled", from redrawing test newts and run | printed whatever happens |

Intervals: 95% t intervals of the mean paired difference, 5 degrees of freedom, every run shown. 14 trainings a run, 84 in all.

Settings of the linear map, fixed by its development error before it met a test newt: blur 1.4, ridge .03, 12 outputs (8, 12, 16, 24, 32, 48 outputs: 19.4, 17.8, 17.9, 19.7, 21.5, 23.7%).

Added after runs 0 and 4 were seen, on the module's rule for "way A beats way B": run 0 again with 4,500 steps for the comparisons of sections 4 and 5 (`compare.py longer`). It is one run; it can weaken a sentence of the page, not strengthen one.

## Second search for the small albums (closure round 1), rule written before it was run

The small albums used step size .003, found for 1,600 newts x 8 photos. Now each small album gets its own search.
- **What:** 400 x 8, 400 x 8 couples and 1,600 x 2 (batch 64 x 2); also 100 and 400 newts x 8 of the first drawing (batch 32 x 4). Album: the first newts of development album 1. Training seed 0, 1,500 steps, margin 1.
- **Steps:** .001, .003, .01. If the lowest error lies at an edge, one step further (.0003 or .03), and no more.
- **Choice:** the lowest equal error rate on the 200 development newts. No second look at the test newts.
- **Then:** six runs at the chosen step on the test newts. A final is reused only if its settings are unchanged. Earlier finals at .003 stay in `runs/` under a name that says so.
- **Success for the reason "same pairs count":** couples minus 400 x 8 above 3 points with its whole interval, as before. 1,600 x 2 against couples: a winner only if the interval excludes 0. All results are printed whatever they are.
- **Longer:** run 0 with 4,500 steps again at the chosen steps. It decides only whether the size of the gap is tied to 1,500 steps.

**Outcome.** Development newts, errors at .001 / .003 / .01 / .03: 400 x 8 9.5 / 9.1 / 7.2 / 6.5%; couples 19.5 / 16.2 / 14.5 / 13.1%; 1,600 x 2 20.5 / 16.7 / 13.5 / 12.1%; 100 newts 26.0 / 23.3 / 20.2 / 19.3%; 400 newts 10.3 / 9.5 / 8.0 / 7.7%. All five took .03, the last step the rule allowed. The best step may lie higher, and the page says so. Finals: 7.7 / 14.0 / 13.0%; couples minus 400 x 8: 6.3 points (5.6 to 6.9), above 3 with its whole interval. Couples minus 1,600 x 2: 0.99 (-0.04 to 2.01), not settled.
