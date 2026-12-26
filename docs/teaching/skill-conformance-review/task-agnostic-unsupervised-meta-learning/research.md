# Task-Agnostic & Unsupervised Meta-Learning (M40): research and design, stage 1

Id `task-agnostic-unsupervised-meta-learning` (checked in navigation.js), title kept: it names both ideas, and telling them apart is one of the lesson's jobs. Level advanced. Short name `unsup-meta`, port 7670, build folder `dist-unsupmeta`, CSS prefix `unsm-`, programs in `public/learn-code/unsup-meta/`. No topic note exists. 26 December 2026. Nothing is built. Author record, not an independent review.
Pilot code and outputs: `<scratchpad>/unsup-meta/` (`world.py`, `p1.py` to `p4.py`, `p3_2.txt`, `p3_3.txt`, `p4_2.txt`, `p4_3.txt`).
**Computing so far: about 4.5 of 20 processor minutes** (sum of the programs' own processor clocks). One thread, no card, no PyTorch. Peak memory was not measured; the largest table is 3,200 x 20, and this will be measured before stage 2 queues anything.

## 1. The question and its answer

**Opening (plain visible paragraph).** Behind an old house lies a rubbish heap from a kitchen: 2,400 pieces of broken crockery, in six patches of earth. Nobody knows which pieces belonged together. Every piece has been put under a small instrument that gives twenty readings: colour, thickness, bend. Next week five pieces from pots nobody has seen will be laid on the table, one from each, and you will be asked where the next pieces belong. You would like to practise tonight. But practice needs an answer sheet, and there is none. Could you make one up?

**Question.** If all we have is a pile without names, can we invent our own practice tasks, and does practising on them beat simply learning a good description from the same pile?

**Answer in plain words (also near the end).** Yes, tasks can be invented, and a wrong invention is worse than none. An invented task teaches one thing: *what may differ between two pieces that count as the same*. If that is also what differs inside the real classes, practice helps. Sorting the heap into its natural groups gives "same patch of earth", and practising on that made us worse at pots than no practice. Taking each piece as its own class, with a copy under another soil stain, gives the right kind of "same", and helps. But the gain comes from what we knew about soil, not from practising: the same knowledge put into a formula with one dial did as well. And naming the pieces of five pots beat every invented task.

**Outcomes.** The reader can
1. build a card from a pile in two ways, by groups (CACTUs) and by changed copies (UMTRA), and say what each declares to be the same;
2. work out by hand which reading a card teaches to trust and which to ignore;
3. count how often two pretend classes are really one;
4. say what an invented task must share with the real one, and predict from that when groups win and when copies win;
5. name the rivals that see the same pile: raw readings, whitening, the formula from copies; and one that sees a little more, a few names;
6. say how "each piece its own class" and contrastive learning are related;
7. explain "task-agnostic" in TAML, compute one case, and say why it is not unsupervised learning.

**Prerequisites (exact titles):** Episodic Training; Prototypical Networks; K-Means & Hierarchical Clustering; PCA & Dimensionality Reduction. **Helpful:** Contrastive Learning (SimCLR, MoCo, InfoNCE Loss); MAML (Model-Agnostic Meta-Learning) (for section 9 only).
**Short route:** 1 to 7, 10. Deeper, marked and visible: 8, 9. The title's word "task-agnostic" gets two sentences in section 1 so that the short route can stop before 9.

## 2. Overlaps

| Idea | Taught there | Reminded here | New here |
|---|---|---|---|
| Card, ways, shots, support, query; practising by cards; cards against a classifier | M2, M4 | one sentence, link | cards **without names** |
| Nearest class average, why the average | M10 | one sentence, link | none; it is the fixed rule for all arms |
| Undoing the spread inside classes with a linear map | M3 (*learned ruler*), M4, M10 | one sentence, link | the spread is taken from pretend classes |
| k-means, its steps, scale of the features | K-Means & Hierarchical Clustering | one sentence, link | a good grouping can be the wrong answer sheet |
| Whitening | PCA & Dimensionality Reduction, section 10.3 | one sentence, link | strongest rival without any knowledge of changes |
| A change is a claim; one change list helps one task and ruins another | S1 | two sentences, link | the claim turned into a card; the dial is not repeated |
| Partner among strangers, look-alikes, temperature | S3 | "each piece its own class is this exercise, with a small line-up", link | the two dealt from the same copies and compared; chance of a look-alike on a card |
| Learned start, first-order version | M13, M14 | one sentence, link | TAML's extra term on a start |
| One shared answer for all tasks | M5 | link | none |
| Wrong practice, tasks that exclude one another | M39 (its design folder exists, page not in the manifest) | link | none |
| Label spreading, self-training | Semi-Supervised Learning | link; there the pile holds the *same* classes | here the classes asked about are new |

A separate lesson is right: S1 and S3 ask what a description is and how to learn one; M4 how to practise with names. Only here is the answer sheet itself invented.
A search of the topic files for CACTUs, UMTRA, TAML and "unsupervised meta" found nothing.

## 3. World: broken crockery (new)

Not in the taken list. "Shard" also means a piece of data in other lessons, so the page says *piece*. RL's potter's kiln and M37's practice kiln are other stories.

A piece has 20 readings: x = G g + S s + P p + noise.
- g, 5 numbers: the **glaze** and clay of its pot, plus a small wobble (.15).
- s, 3 numbers: the **soil stain** of the patch where it lay (patch spread 2.5, wobble .4). Pieces of one pot are scattered over all patches.
- p, 2 numbers: the **part** of the pot, rim, belly or base (strength 1.5, wobble .3). Bend and thickness follow the part, not only the pot.
- noise .3 on each reading. G, S, P: random directions of length 1, new for every garden.

Pile: 300 pots x 8 pieces, 6 patches. Exam: 200 new pots x 16 pieces. **The natural groups are not the classes asked about**: k-means finds patches, or patch and part together.

**Two questions to one pile.** *Which pot?* and *Which patch?* (somebody looks for the patch where the ash was tipped; 12 new patches, not in the pile). What is noise for one is the answer for the other. This control lets the losing method win.

**What we are told.** For copies: how soil moves the readings (S), measurable by staining any one piece with a few soils. Later also how rim, belly and base differ (P), measurable on one whole pot in the cupboard. The formula from copies is told exactly the same. Nobody is told G.

**Encoder:** one linear map from 20 readings to 10 numbers, then the nearest class average. The world is linear, so a network has nothing more to find; the page says so and claims nothing about networks. All trained arms start from the same whitening map.

## 4. By hand (section 3 and lab 1)

Six pieces, two readings: stain and glaze. True pots in brackets: (1,2) A, (1,8) B, (2,5) C, (8,3) A, (9,7) B, (9,5) C.
- 2-means, started from the first and the fourth piece, finds {1,2,3} and {4,5,6}: the two patches. Centres (1.33, 5), (8.67, 5).
- Spread inside those groups: stain .333, glaze 6.5. Trust = 1 / spread: **3 for stain, .154 for glaze**.
- Spread inside the true pots: stain 27, glaze .333. Trust: .037 and 3. Exactly the other way round.
- New card: pot D (2,8), pot E (8,2); question (8,7), truly D. With the groups' trust: D 108.2, E 3.8, so E, wrong. With the pots' trust: D 4.3, E 75, so D.
- Copies: change only the stain. Inside a pretend class stain varies and glaze does not: the order of the pots is recovered without one name.
This is a formula for two separate readings; the page says that training by cards moves the same way and shows it by program.

**Wrong pretend classes.** Six pieces, two from each of three pots. Two drawn as two classes: they are really different in 4 of 5 cases; three drawn: 6·4·2 / (6·5·4) = .4. In general the product over i of (c - i)m / (cm - i), for c pots with m pieces each (UMTRA's equation 1, there called statistical likelihood). Pile: 5 classes .971, 20 classes .567, 80 classes 0.000. The formula gives .9921 for 1,200 classes of 20 and .852 for 64 classes of 600, as the paper prints. A card of 80 nearly always holds look-alikes, yet they are only about 9 of 3,160 pairs.

## 5. Story, section by section

| # | Section | Why it is needed | Bridge |
|---|---|---|---|
| 1 | No answer sheet | the opening; what every earlier lesson had: names. The two meanings: *unsupervised* = no names in the past; *task-agnostic* (TAML) = a start that leans to no past task, names needed | a card needs only "these two are the same, those are not". Where can that come from? |
| 2 | Two ways to invent a card | groups (CACTUs) and copies (UMTRA), drawn with the same five pieces | both look like exams. What do they teach? |
| 3 | What a card teaches | hand case of section 4; lab 1 | and in the whole heap? |
| 4 | Practising badly | pilot order: groups in the raw readings are worse than raw. Look inside a group: with 6 to 300 groups (garden 2), 0.3 to 4% of same-group pairs are the same pot, 58 to 84% the same patch. CACTUs' own table shows it: pixel groups 30.55, random 25.99, no practice 52.50 | change the question, not the groups: *which patch?* Now the groups win |
| 5 | What must match | the 2 x 2 of questions and inventions; the sentence of the lesson | copies are good for pots. Because of practising? |
| 6 | The same pile without practice | whitening; formula from the same copies, with one dial towards whitening; contrastive line-up of 80; card alone. Practising ties with the formula | so why are real names so far ahead? |
| 7 | The change nobody imagined | rim, belly, base. Add this one change: nearly the score of real names. Add glaze as well: ruined. Then five named pots | how do the published methods compare? |
| 8 (deeper) | Groups made in a better space, and the papers | CACTUs groups in a learned description; groups after copies; published tables with their own rivals | |
| 9 (deeper) | The other "task-agnostic" | TAML: hand case, lab 3, table | |
| 10 | Which to use | decision table; the opening answered | practice |

**Decision table (each line backed by an arm):** can name a few pots: do that first. Know what may change: formula or copies. Know nothing: whitening. The question follows the natural groups: groups. Five examples a class: also fit the card itself. Lines not scored are marked untested.

## 6. Pilots (tuning gardens 1, 2, 3; none may be used again; nothing here goes on the page)

5-way. Gardens 2 / 3. Pots with 1 and 5 examples, patches with 1 example. Exams on tuning gardens only: 500 cards at 1 example, 300 at 5.

| Arm | sees | pots, 1 | pots, 5 | patches, 1 |
|---|---|---|---|---|
| guessing | | .200 | .200 | .200 |
| raw readings, class averages | card | .335 / .386 | .485 / .547 | .864 / .815 |
| card alone, ridge on readings scaled on the card, best penalty per column | card | .368 / .414 | **.830 / .830** | .733 / .691 |
| whitened, 10 directions | pile | .569 / .589 | .813 / .818 | .675 / .676 |
| whitened, power 1.5 | pile | .612 / .630 | .816 / .823 | .542 / .574 |
| 6 groups in raw readings, cards | pile | .242 / .258 | .283 / .304 | **.940 / .935** |
| same groups, formula, dial .1 | pile | .340 / .367 | .506 / .548 | .926 / .901 |
| random groups, cards | pile | .468 / .484 | .635 / .657 | .485 / .542 |
| 300 groups in whitened readings, cards | pile | .495 / .530 | .749 / .766 | .703 / .700 |
| copies (stain), cards of 5 | pile, S | **.702 / .706** | .885 / .883 | .278 / .264 |
| copies, line-up of 80, rate .001 | pile, S | .703 / .705 | .884 / .881 | .278 / .260 |
| copies, formula, dial 0 | pile, S | .669 / .653 | .854 / .838 | .235 / .226 |
| copies, formula, dial .1 | pile, S | **.694 / .690** | .882 / .873 | .278 / .262 |
| 300 groups in the copies' space, cards | pile, S | .684 / .690 | .873 / .870 | .278 / .259 |
| half groups, half copies | pile, S | .687 / .695 | .877 / .875 | .278 / .247 |
| copies (stain and part), cards | pile, S, P | .897 / .898 | .967 / .963 | .291 / .270 |
| same, formula, dial .03 | pile, S, P | .906 / .905 | .969 / .964 | .281 / .258 |
| copies (stain, part, **glaze**), cards | pile, S, P, G | .465 / .509 | .709 / .732 | .702 / .631 |
| 5 named pots (40 pieces), formula, dial .03 | pile, 40 names | .881 / .831 | .959 / .938 | |
| 20 named pots, same | pile, 160 names | .881 / .884 | .961 / .957 | |
| 300 named pots, formula, dial 0 | all names | .901 / .899 | .968 / .964 | .342 / .345 |
| 300 named pots, cards | all names | **.924 / .920** | .972 / .969 | .218 / .223 |
| patches named, formula, dial .03 | all patch names | .288 / .308 | .356 / .427 | .972 / .945 |

What the pilots say, and how far:
1. **The plain picture is large and steady in both gardens**: bad groups .24 < raw .34 to .39 < whitened .57 to .63 < copies .70 < copies with the part .90 < names .92.
2. **Practising gives no clear gain over the formula told the same.** Cards .702 / .706, formula .694 / .690. The first pilots had the formula at .597 to .669 and practice ahead: it lacked the dial towards whitening. In garden 2, 6,000 steps at rate .01 took practice down to .666, the level of the formula with dial 0. So part of the lead was only stopping near the good start. One garden; repeated in the finals.
3. **Line-up of 80 against cards of 5:** level after each has its own rate. No ranking planned.
4. **Groups in the copies' space add nothing to copies** here. In CACTUs' paper groups in a learned description beat that description. In ours the groups follow the part (93% same part), so they repeat the error.
5. **Five named pots beat every invented task** in both gardens. This rests on the linear world, where all pots vary inside in the same way: say so.
6. **At 5 examples the card alone is close to whitening and above it** (.830 against .813 to .823). The fitted reader must therefore stand beside the averages for every description in the finals.
7. All groups were trained from the whitened start, so ".24" also means: practice destroyed a start worth .57.

**Not yet settled:** best rates and dials for named pots sat at the end of their lists (dial 0, rate .003); k = 800 was the last step for groups in whitened readings and still climbing in both gardens.

## 7. Experiment plan, fixed now

**Gardens.** Search on 21 and 22; finals on 101 to 112 (twelve), opened once. New directions, pots, patches in each. 95% t intervals over gardens of paired differences; every garden shown; an interval that holds 0 is "not settled".
**Search, the same for all arms:** 12 settings each, chosen on named exam cards of the search gardens, separately for the two questions. That costs names; the page says so, and that every arm got the same help. (CACTUs did not tune on names but tuned its rivals on them; Ye and others take the last epoch.)

| Arm | Its 12 settings |
|---|---|
| whitening | 8, 9, 10, 11 directions x power 1, 1.5, 2 |
| groups, cards | raw or whitened space x k 6, 100, 800 x rate .001, .003 |
| groups, formula | same spaces and k x dial .1, 1 |
| copies, cards | N 5, 80 x rate .0003, .001, .003, .01 x (at N = 5) steps 1,500 or 4,500 |
| copies, formula | dial 0 and eleven values from .003 to 3 |
| names, cards / formula | as for copies |
| card alone | 12 penalties from .003 to 1,000 |

Scores along every list are printed before the finals; if the last step still climbs, all lists are widened by the same number of settings.

| | Question | Success, as a number | What else could come out |
|---|---|---|---|
| F1 | Do bad groups harm? | groups in raw readings minus raw, pots, 1 example: whole interval below -.03 | tuned k or rate removes the harm: then "useless", not "harmful" |
| F2 | Does the order turn with the question? | patches: groups minus copies above +.30, pots: copies minus groups above +.10 | raw readings may already do for patches; its row stands in the table |
| F3 | Does practising beat a description from the same pile? | copies, cards minus whitening above +.03 | tuned whitening closes the gap |
| F4 | Is it the practising? | copies, cards minus formula: "the same" only if the whole interval lies within .02 | practice wins: then say by how much |
| F5 | Is the missing change the reason for the gap to names? | adding the part closes at least 80% of the gap; adding the glaze falls below stain only | part closes little: another reason must be looked for |
| F6 | How many names equal copies? | 1, 2, 3, 5, 10, 20, 300 named pots; five named pots minus copies above +.05 | few names fail in some gardens: show all twelve |
| F7 | Longer practice | copies at 1,500 and 4,500 steps, same rate, against dial 0 | level: drop the sentence on stopping |

At 5 examples every description is also read by ridge on the card. Settings chosen for one question are never shown as if chosen for the other.
**Cost.** Pilot times: a training of 1,500 steps with three exams 1.2 to 2 s, a formula with exams .4 s. Search about 3.6 minutes, finals about 5.2, together with the pilots about 13.5 of 20. One final garden's worth of work is first timed on garden 22. At 16 minutes I stop and ask. If time runs short, F7 and the 4,500-step settings go first.

## 8. TAML (section 9, deeper)

**What it is.** MAML-like training on *named* tasks, plus a term that keeps the start from being good at some past tasks and bad at others *before* adapting.
- Entropy version: the start should spread its guesses evenly over the N answers (large entropy before the step), and be certain after it.
- Inequality version: average loss after the step + λ x inequality of the losses *before* the step over the batch of tasks (Theil index, generalised entropy, Atkinson, Gini, variance of logs).

**By hand.** One number: a first guess of wall thickness in mm. Past tasks: 8 cups that want 4, 2 crocks that want 14. Loss (θ - c)²; one step covers half of the way, so the loss after it is a quarter.

| λ | start | before: cup, crock | after: cup, crock | average after | Theil |
|---|---|---|---|---|---|
| 0 | 6.00 | 4, 64 | 1, 16 | 4.00 | .832 |
| 3 | 7.56 | 12.7, 41.5 | 3.17, 10.4 | 4.61 | .159 |
| 100 | 8.86 | 23.6, 26.4 | 5.90, 6.60 | 6.04 | .001 |

- Price: the average over past tasks gets worse. It pays only if the future holds more crocks. Start 9 beats start 6 when the share of crocks is above 35%: 1 + 15p = 6.25.
- Rival that knows the two kinds: weigh both kinds equally, start 9, no Theil term. The Theil term needs no names of kinds.
- Trap: Theil measures *relative* inequality. A start at -100 is terrible for all and has Theil .003. Only the first term keeps it away.
- Link to invented cards: names on a card are dealt at random, so "answer number 3" means nothing. A good start before any example guesses evenly. MAML's objective never looks at this; the entropy term asks for it.

**Two meanings, side by side:** unsupervised: *where do past tasks come from?* TAML: *how evenly may the start treat them?* Either can be used without the other.

**Numbers with their rivals** (miniImageNet 5-way, 1 and 5 shots): MAML 48.70 ± 1.84, 63.11 ± .92; Meta-SGD 50.47 ± 1.87, 64.03 ± .94; entropy version 49.33 ± 1.8, 66.05 ± .85; Theil 49.18 ± 1.8, 65.94 ± .9. At one shot the stated ranges overlap and Meta-SGD's figure is higher; at five shots TAML is ahead. The MAML figures are copied from its paper, not run again. We run no TAML training and say so.

## 9. Published numbers (section 8, deeper)

| miniImageNet, 5-way, small convolutional network | 1 shot | 5 shots | 50 shots |
|---|---|---|---|
| from scratch | 27.59 | 38.48 | 59.63 |
| DeepCluster description, linear reader | 29.44 | 39.79 | 65.28 |
| CACTUs-MAML on DeepCluster groups | 39.90 | 53.97 | 69.64 |
| UMTRA | 39.93 | 50.73 | 67.15 |
| ProtoTransfer: line-up of 50, no cards | 45.67 | 62.99 | 77.22 |
| Ye and others: tuned baseline | 47.43 | 64.11 | |
| MAML with names | 46.81 | 62.13 | 75.54 |

Read beside it: CACTUs beats the description that made its groups, unlike our section 8; its rivals got named validation tasks. ProtoTransfer's own ablation, same copies: 5 classes a card 39.17, 50 classes 44.53 (1 shot). There the larger line-up helped a network; in our linear world the two were level. No cause is named. The last three rows use other training recipes, so differences between rows are not the effect of one step. UMTRA's copies on Omniglot, 5-way 1-shot: no change 52.93, zeroed pixels 67.00, also shifted 83.80 (best settings), scratch 52.50: the change list carries the method there too.

## 10. Drawings and labs

Black, charcoal, amber, blue, rose, with shapes; no green; labels at least 12 px at 390 px; still pictures under reduced motion.
Drawings: (1) the heap: a piece, its pot, patch and part, and its twenty readings; (2) the same five pieces dealt as groups and as copies; (3) hand case, two panels with stretched axes; (4) inside a group: same pot, same patch, same part; (5) two questions x inventions, a dot for each garden; (6) ladder of all arms by what they see (card, pile, pile and stain, and part, names), whitening and formula in the same drawing; (7) score against number of named pots, copies as a line; (8) TAML: two valleys, start, losses before and after.

Labs, all playing at once, no prediction asked:
- **Make up the answer sheet (3).** The six pieces. It cycles through groups, copies, random names; the two trust bars and the answer to the new card follow. Control: who names the pieces; drag a piece. Computed in the browser with the formula of section 4.
- **What may differ? (7).** Three switches: stain, part, glaze. Map and score follow, for both questions. Saved final results, labelled so.
- **Where should the start stand? (9).** λ and the share of crocks in the future; losses before and after. Exact formula.

## 11. Programs

`crockery.py` (world, copies, exam), `cards.py` (deal by groups, copies, names; loss and gradient by hand, checked by finite differences), `formula.py` (whitening, spread inside classes, dial), `hand.py` (six pieces, collisions, TAML case), `run.py` (search, finals), `test_unsup_meta.py`. Visible on the page: dealing by groups and by copies, about 8 lines each, then one training step used by both. Library route: scikit-learn `KMeans`, `PCA(whiten=True)` (note: the ddof convention) and `LinearDiscriminantAnalysis`; run only if installed, otherwise labelled.

## 12. Practice (none answered in the body)

1. *Which practice for which question?* Voice messages, 500 without names; wanted: who speaks, or which room. Two inventions given (groups by loudness and echo; the same message with another echo added). Assign and say what each forgets.
2. *By hand.* Four pieces with two readings and given groups; trust, then one card. New numbers.
3. *Count.* 40 speakers with 10 messages each, cards of 4: chance that all are different; how it changes for cards of 16.
4. *Find the fault.* A program changes the copy *and* uses the copy of a neighbour's row; loss stays at ln N. Which line, which test?
5. *Judge a claim.* "Our invented tasks beat k-nearest neighbours in the raw data by 20 points." Which three rivals are missing, and what did each see?
6. *TAML by hand.* Three kinds of task with other targets; start with and without equal weights; from what future share does it pay?
7. *Plan.* Twenty minutes to name things or to write a change list. Describe the test that decides.
Worlds for practice: voice messages (speakers, rooms). "Twin", "choir" and "tapes" worlds of others are not used.

## 13. Symbols and words

From sm-terms.md: N, K, Q, S_i, Q_i, θ, c_k, C, α, M. \mathcal{A} for the change (the module's rule, because \mathcal{T} is a task).
New, this lesson only: G, S, P with g, s, p (glaze, stain, part; S is not the support set, G no likeness matrix, P no particles or identities: on the page they are words, symbols stand in one deeper box); c, m in the collision count (pots, pieces per pot); **W** as in M3, spread inside classes, here inside pretend classes; λ: the dial towards whitening in 6, and TAML's weight in 9, so the page calls the first only *the dial*.
Words: *pile*, *piece*, *patch*, *part*; *invented card*; *pretend class*; *changed copy*; *trust* (one over the spread inside classes); *named pots*. *Look-alike*, *line-up* as in S3. *Group* = result of clustering.

## 14. Links

Out: `episodic-training`, `few-shot-learning-n-way-k-shot-setup`, `prototypical-networks`, `meta-train-meta-test-split`, `k-means-hierarchical-clustering`, `pca-dimensionality-reduction`, `contrastive-learning-simclr-moco-infonce-loss`, `ssl-augmentations-invariance-representation-evaluation`, `maml-model-agnostic-meta-learning`, `reptile`, `transfer-learning-vs-meta-learning`, `meta-overfitting-when-meta-learning-helps`, `semi-supervised-learning-label-propagation-self-training-co-training`.
In (for others to add later): Episodic Training ("and without names?"), Contrastive Learning (section on look-alikes), K-Means (a good grouping is not yet the wanted one).

## 15. Claim ledger (read 26 December 2026)

"Text" = the paper's own PDF as fetched from arXiv, read as extracted text. "Reader" = a tool that answers questions about the page; numbers must be compared with the page itself before printing.

| Claim | Source | How read |
|---|---|---|
| CACTUs: embed, k-means several times with random scaling, sample a partition, N clusters evenly, then examples; N-way 1-shot training; k = 500 | Hsu, Levine, Finn, ICLR 2019, arXiv 1810.02334, sections 2.3 and 4, algorithm 1 | text |
| "practicing badly is worse than not practicing at all" (quote, 9 words); Omniglot 5-way 1-shot: random 25.99, pixel groups 30.55, scratch 52.50 | same, section 4.2, tables 1 and 3 | text |
| Rivals tuned on named validation tasks, CACTUs not | same, section 4.1 | text |
| miniImageNet rows | same, table 2 | text has shifted rows; reader on ar5iv gives the right order |
| UMTRA: N random items as classes, changed copy as query, probability formula, 99.21% and 85.23% | Khodadadeh, Bölöni, Shah, arXiv 1811.11819 (2019), algorithm 1, equation 1 | text; values recomputed |
| Its change table and results; 5 to 10 settings tried for each data set | same, tables 1 and 4, section 4 | text and reader. Its table 1 gives MAML with names 98.7, table 4 gives 94.46: only 94.46 may be used, or neither |
| TAML: both objectives, losses measured before the step, inequality measures, tables | Jamal, Qi, Shah, arXiv 1805.07722 **version 1**, 2018 | text. The CVPR 2019 version was not read |
| ProtoTransfer: no meta-learning, N = 50, table 8, ablation table 10 | Medina, Devos, Grossglauser, arXiv 2006.11325 | reader |
| Sufficient sampling, normalising only the centres; 47.43 / 64.11 | Ye, Han, Zhan, arXiv 2011.14663 | reader, first two thirds of the page |
| Contrastive learning as meta-learning under one task distribution; prototypical networks close to SimCLR | Ni and others, ICLR 2022 | abstract on the conference page only |
| Random names plus copies as cards, same time as UMTRA | Antoniou, Storkey, arXiv 1902.09884 | abstract only |
| Later work with transformers (CAMeLU, ICLR 2025) | Vettoruzzo and others, arXiv 2405.16124 | search result only; left out unless read |

No site refused and no mirror was used.

## 16. Risks and open questions for the reviewer

1. **Linear world, linear encoder.** Chosen so that every rival has its best form and the reasons can be tested. The price: no claim about networks. Is one small check with a hidden layer wanted (about 2 minutes of the budget)? My advice: no; it would answer a question the page does not ask.
2. **I built the part of the pot so that nobody's stain copies cover it.** The page must say that the gap to names is built, and that its *cause* is what is tested.
3. The published headline for CACTUs (groups beat the description they came from) does not appear in our world. The page shows both, with conditions, and does not explain the difference away.
4. "Five named pots" may be the strongest sentence of the lesson. Is it welcome in the answer, or does it pull the lesson away from its title? I would keep it: it is what a reader should do on Monday.
5. TAML: hand case only. Enough?

**DESIGN READY**


## Design review (26 December 2026, independent design reviewer for META, taking over)

**APPROVED WITH CHANGES.** The question is the right one, the world is free and well made, the hand case, the collision count and the TAML case are exact, and the control that lets the losing method win is the best idea in the design. Five things must change before the finals. The pot exam lies in the pile's own six patches, and three headline sentences change when the new pots lie in new patches. The same natural groups, read as *what to ignore* instead of as classes, equal the copies that were told about soil: that rival is missing and it changes what the lesson may say about groups. "Worse than no practice" must be a curve over practice, not a tuned arm. "Not from practising" holds for copies but not for names as the formula now stands. And "name five pots first" is true only on the first exam; names *together with* what one knows is the advice that held on both.

Own checks: one program of my own in NumPy through small.sh (own world from the written recipe, own garden, own arms and training step). **About 6 processor minutes, over the 4 I was asked to keep to**: my first run was stopped by my own time limit before it printed, so the figures below are from **one garden of mine** (600 cards, 5-way, one example; about .01 of card noise). They agree with the record's two gardens wherever both have the arm. Program and output: reviewer scratchpad, `rev/b1.py`, `b2.py`, `b2.txt`.

### What I recomputed

| Arm | which pot, pile's patches | which pot, **new patches** | which patch |
|---|---|---|---|
| raw readings | .376 | .323 | .842 |
| whitened, best of 25 (10 directions, power 1.5) | .625 | .380 | .625 |
| strongest 2 directions dropped, next 8 whitened | .656 | .400 | .529 |
| 6 groups as classes, cards, 1,500 steps | .225 | .213 | .964 |
| **6 groups as what to ignore**, dial .03 | **.724** | **.681** | .276 |
| 12 groups as what to ignore, dial .1 | .809 | .631 | .406 |
| patch of each piece known, ignored, dial .03 | .702 | .679 | .263 |
| copies (stain), formula, dial .1 | .687 | .677 | .268 |
| copies (stain), cards, rate .003; 4,500 steps | .681; .677 | .666; .677 | .282; .244 |
| copies (stain and part), formula .01; cards | .919; .902 | .908; .877 | .252; .290 |
| 5 named pots, formula, dial .03 (mean; worst of 4 draws) | .864; .844 | **.686; .611** | .392 |
| 5 named pots + stain copies | .874 | .848 | |
| 5 named pots + patches ignored | .890 | .881 | |
| 1 named pot + patches ignored | .853 | .842 | |
| 300 named pots, formula, dial 0 | .906 | **.749** | .376 |
| 300 named pots, cards, rate .003; .01 | .930; .928 | .906; .924 | |
| patches named, formula | .303 | .250 | .963 |
| no part effect in the world: copies (stain) formula; 300 names formula | .909; .912 | .909; .761 | |

By hand: the six pieces (centres, spreads .333 and 6.5, 27 and .333, the card 108.2 / 3.8 and 4.3 / 75), the collision counts (4 of 5; .4; about 9 of 3,160 pairs), the TAML table (start 6, 7.56, 8.86; Theil .832; the 35 % line; Theil .003 at -100): all right.

### Changes, in order of weight

1. **Two exams for pots, not one.** In the record's exam the new pots lie in the same six patches as the pile. Every arm that learns those six stains is then favoured over copies, which know soil in general. With new pots in new patches (the record's own second set, asked for pots): whitening falls from .63 to .38, the formula from 300 names from .91 to .75, five named pots from .86 to .69, while copies stay at .68 and names by cards at .91 to .92. So:
   - "naming five pots beat every invention from stain alone" is true in the pile's patches (.864 against .687) and **not** in new ones (.686 against .677; worst draw of pots .611);
   - "the gain over whitening" is .06 in the pile's patches and .30 in new ones: the copies are worth far more than the first exam shows;
   - "adding the part closes most of the gap to names" holds on both (.92 against .93; .91 against .91 to .92).
   Print both exams in every table, say in the opening where next week's pieces come from, and let F3, F5 and F6 be judged on both.
2. **The missing simple rival: the groups as what to ignore.** The six natural groups are patches (78 % of same-group pairs lie in one patch, .3 % in one pot, as the record found). Treat the spread *between* the groups as unwanted and scale it down, with the same dial as the copies' formula: .724 and .681 for pots, **level with or above the copies told about soil**, from the pile alone and with no knowledge of soil. With 12 groups .809 in the pile's patches. With the patch of each piece known (the opening says the heap lies in six patches; anybody digging would note it) .702 and .679. So the lesson may not leave the reader with "natural groups are useless for pots". What the pilots show is sharper and more useful: *a grouping is information; the question decides whether it is the answer sheet or the thing to forget.* This belongs in section 5 as the third line of the square, in the answer, in the decision table ("know nothing about changes, but the groups are not your classes: ignore the spread between groups"), and in the ladder drawing. Which way to read the groups needs one bit that the pile does not hold; say where it comes from (a handful of named pieces show it at once). The list of group numbers and dials for this arm is searched like the others.
3. **"Worse than no practice" is a curve.** From the whitened start (.587), cards on the six groups at rate .003: .482 after 50 steps, .316 after 150, .254 after 500, .225 after 1,500, .222 after 4,500; at rate .0003 still .336 after 1,500. The harm is real and grows with practice, and the same curve rises for patches (.815 to .964). But F1 as planned lets the search choose k, space and rate on named cards: it will choose the least practice and the most groups and report "useless, not harmful" for a reason that has nothing to do with the claim. Fix F1 as: 6 groups, fixed rate, scores at 0, 150, 500, 1,500 steps, for both questions; the comparison is with its own start, not with raw readings. The tuned groups arm is a separate row. On the page "no practice" is named: the whitened start.
4. **"Not from practising": true for copies, not shown for names.** Copies: formula .687 / .677, cards .681 / .666 and .677 / .677 after 4,500 steps. Level, as the record says. Names: cards .93 / .91 to .92, formula .91 / .75, and the formula's best dial is 0, the end of its list. Before any sentence says that practising adds nothing, give every formula arm one more dial that pushes the unwanted spread further down than "equal to 1" (a power above 1, or fewer kept directions), searched alike for copies, groups and names. If the gap on new patches stays, the page says that practising with names found something the formula did not, and names it.
5. **What the copies are told.** Not only the directions of soil but its strength: the copies use 2.5, the true spread between patches. With a stain of .5 the formula reaches .596 and cards .539, below whitening (.625); with 8, .70. Say on the page that the strength is told too, and print one row with a wrong strength. The formula is told exactly the same as the cards: yes. Whitening is told nothing, by design. The rival of change 2 is told less than the copies and equals them.
6. **Five named pots, and names with knowledge.** Scored together, which is what a reader would do on Monday: five named pots plus the stain copies .874 / .848; plus the groups or patches ignored .890 / .881; one named pot plus patches ignored .853 / .842. Names alone: 1, 2, 3, 5 pots give .71, .81, .85, .86 in the pile's patches and .57, .63, .68, .69 in new ones. So F6 gets both exams, the worst draw of pots beside the mean, and the arm "names and knowledge together".
7. **The built gap, shown.** One row from a garden where rim, belly and base do not differ: copies of the stain .909, 300 names .912. The gap to names is the part and nothing else; with this row the reader sees that it was built.
8. **Ends of lists.** Whitening is inside its list (10 directions, power 1.5; 12 directions and powers of 3 and 4 are worse), and "strongest 2 directions dropped" at .656 belongs in the whitening list as a form that needs no knowledge. Names by formula at dial 0 and names by cards at rate .01 are at ends (change 4; add rate .03 for every card arm). Groups in whitened readings were still climbing at 800: go on to 1,600 and 2,400, where every piece is its own group. For the patch question add "the three strongest directions, unscaled" as the rival without practice (not run by me; raw readings already give .842).
9. **Sources.**
   - UMTRA Table 1, Omniglot: the extracted text holds six figures, 52.50, 52.93, 56.23, 67.00, 83.80, 98.7, for scratch, no change, zeroed pixels, zeroed pixels with best settings, with shift and best settings, and MAML with names. The record prints "zeroed pixels 67.00" and has no 56.23: the labels may be shifted by one. Settle it at the page image; if that cannot be read, quote only the paper's running text.
   - 98.7 and 94.46: both are in the paper, the first from the MAML paper, the second CACTUs' own run that Table 4 takes over ("the source of non-UMTRA values"). The lesson's table is miniImageNet and needs neither. Leave both out; if a figure with names is wanted for Omniglot, print 94.46 as CACTUs' run and say in the ledger that Table 1 prints 98.7.
   - Table 4 and CACTUs' Table 2 are shifted in both text copies. The rows of section 9 agree with the unlabelled runs of figures I found (27.59 38.48 51.53 59.63; 29.44 39.79 56.19 65.28; 39.90 53.97 63.84 69.64; 39.93 50.73 61.11 67.15; 46.81 62.13 71.03 75.54), but which label each run belongs to is exactly what text cannot show: page image, or the rows go.
   - ProtoTransfer and Ye and others were read only through a tool that answers questions. No figure from them (45.67, 62.99, 77.22, 39.17, 44.53, 47.43, 64.11) is printed unless the author reads the page or its image. Ni and others, Antoniou and Storkey: only what the abstracts say. CAMeLU stays out.
   - Found as written: CACTUs 52.50, 25.99, 30.55 and the quotation; UMTRA 99.21 and 85.23 %; TAML's table and "inequality of the losses by the initial model before the update".
10. **Smaller.** (a) The link "names on a card are dealt at random, so a good start guesses evenly" is this lesson's argument, not TAML's: mark it. (b) F4's "the same" within .02: the whole interval, on both exams. (c) Peak memory before stage 2 queues anything, as the record promises.

### The author's questions

1. **Linear world: enough, without the hidden-layer check**, on two conditions. The answer carries its reach: in this world the right description is one linear map, which a formula can compute, so practising had nothing left to find; where no formula exists the copies must get into the description by some training, and the published comparison there is between ways of training on the same copies. And the sentence is checked on the second exam and against change 4, where it does not yet hold for names.
2. **The built gap:** say so, and print the row of change 7.
3. **"Name five pots first" in the answer:** yes as a rival that sees more, no as written. It held in the pile's patches only. The answer that held on both exams is "a few names *and* what you know about changes or groups, together" (change 6). That does not pull the lesson from its title: it tells the reader what invented tasks are worth beside a little naming.
4. **TAML as a hand case: enough.** Two sentences in section 1 on the two meanings, the case and lab in section 9, the paper's table with Meta-SGD beside it, "version 1 read, the conference version not". No training.

### Computing limit for stage 2
20 processor minutes in all, as in the brief (4.5 used). The second exam and the new arms are formulas and cost little; stop and ask at 16 as planned, cut F7 first. NumPy through small.sh, no card.


## Stage 2 (26 December 2026, second author, taking over after the design review)

Port 7697. Programs now in `public/learn-code/unsup-meta/` (`crockery.py`, `formula.py`, `cards.py`, `run.py`, `choose.py`); the first author's pilot code stays in the scratchpad and is not shipped. The generator in `crockery.py` draws in the same order as the pilot's `world.py`, so a garden number means the same garden.

### S2.1 The reviewer's figures, recomputed on three gardens (4, 5, 6; used for nothing else)

Program `pilot/pilot.py`, outputs `pilot/pilot-4.json`, `-5.json`, `-6.json` and `.txt`. Settings are the reviewer's, nothing searched. 1,000 cards, 5-way, one example. Three figures a cell: gardens 4, 5, 6.

| Arm | pots, pile's patches | pots, new patches | which patch | reviewer (one garden) |
|---|---|---|---|---|
| raw readings | .313 .337 .290 | .356 .325 .325 | .752 .767 .723 | .376 / .323 / .842 |
| whitened 10, power 1.5 | .647 .645 .588 | .510 .599 .563 | .470 .393 .345 | .625 / .380 / .625 |
| strongest 2 dropped, next 8 whitened | .659 .649 .603 | .522 .616 .565 | | .656 / .400 |
| 6 groups as classes, constant rate .003: 0, 50, 150, 500, 1,500 steps (pile's patches) | .589 .461 .276 .236 .221; .586 .456 .303 .258 .231; .545 .413 .277 .246 .229 | | patches rise .54 to .91, .51 to .90, .44 to .88 | .587 .482 .316 .254 .225 |
| 6 groups as what to ignore, dial .03 | .727 .691 .678 | .705 .705 .685 | | .724 / .681 |
| 12 groups as what to ignore, dial .1 | .754 .787 .708 | .680 .795 .711 | | .809 / .631 |
| patch known, ignored, dial .03 | .711 .704 .669 | .716 .720 .680 | | .702 / .679 |
| copies (stain), formula, dial .1 | .684 .664 .646 | .703 .676 .658 | | .687 / .677 |
| copies (stain), cards, rate .003 | .725 .692 .626 | .746 .706 .645 | | .681 / .666 |
| copies (stain told as .5), formula, best of dials .1, .3, 1 | .585 .583 .539 | .549 .542 .544 | | .596 |
| copies (stain told as .5), cards | .467 .451 .386 | .528 .478 .456 | | .539 |
| copies (stain, part), formula, dial .01 | .913 .903 .858 | .927 .907 .868 | | .919 / .908 |
| 5 named pots, formula, dial .03, mean of 8 draws (worst) | .871 .857 .809 (.854 .832 .795) | **.810 .840 .799** (.780 .817 .777) | | .864 / **.686** (.611) |
| 5 named pots + stain copies | .865 .852 .804 | .872 .853 .808 | | .874 / .848 |
| 5 named pots + patches ignored | .889 .880 .837 | .892 .892 .842 | | .890 / .881 |
| 1 named pot + patches ignored | .853 .859 .793 | .858 .871 .798 | | .853 / .842 |
| 300 named pots, formula, dial 0 | .913 .902 .864 | **.868 .888 .852** | | .906 / **.749** |
| 300 named pots, cards, rate .003 | .932 .922 .894 | .932 .930 .894 | | .930 / .906 |
| no part effect: copies (stain) formula dial 0; 300 names formula dial 0 | .908 .887 .882; .919 .901 .890 | .920 .895 .882; .873 .890 .875 | | .909; .912 |

What holds and what does not:
- **Holds in all three:** the curve of change 3; groups as what to ignore level with or above the copies (change 2); the wrong strength below whitening in the pile's patches (change 5); names with knowledge at .84 to .89 on both exams (change 6); the control world (change 7).
- **Much smaller than in the reviewer's garden: the fall on new patches (change 1).** Whitening falls by .03 to .14 (reviewer .25), the formula from 300 names by .01 to .05 (reviewer .16), five named pots by .01 to .06 (reviewer .18). In all three of my gardens five named pots stay **above** the copies on new patches (.80 to .84 against .66 to .70). The reviewer's garden seems to be one where the six patches leave one direction of soil nearly unseen; how often that happens is what twelve final gardens will show. So the sentence "five named pots beat copies only on the first exam" is NOT taken over; both exams are printed and the finals decide, with the worst garden beside the median.
- **Change 4 already answered in the pilot:** one more dial, *keep only the directions with least unwanted spread*, lifts the formula from 300 names to .934 .924 .896 / .939 .931 .895 at keep 5, level with the cards (.932 .922 .894 / .932 .930 .894). A power above 1 (same directions, scaled down harder) gave .927 .917 .887 / .930 .923 .887 at power 2 and less at power 4: tried, weaker than keep, and left out of the lists to save time. The same dial lifts five named pots alone to .893 .881 .838 / .883 .884 .838, which is the level of "names with knowledge". So change 6 may come out differently in the finals too: the plan below scores names alone, knowledge alone and both together with the same lists.

### S2.2 Frozen plan (written before the search and before any final garden)

**Gardens.** Search: 21, 22. Finals: 101 to 112, each opened once by `run.py final`. Used up: 1, 2, 3 (first pilot), 4, 5, 6 (S2.1; garden 6 also timed the programs).
**Exams.** 5-way cards, nearest class average, the same cards for every arm. Three with one example a class: A = which pot, new pots in the pile's six patches; B = which pot, new pots in twelve new patches; C = which patch (twelve new patches). Pots also with five examples (A5, B5) for a few arms. Search: 400 cards (300 at five examples); finals: 600 (300).
**Start.** Every practised arm starts from the whitened start (10 strongest directions made equal); 1,500 steps of Adam, warm-up 100 steps, cosine to zero; 16 cards a step, 5 pretend classes with one example and one question each.

**Lists (the same for every arm of a kind).**
- Formula arms (unwanted spread scaled down inside the whitened start): dial 3, 1, .3, .1, .03, .01, .003, 0 x keep 10, 8, 7, 6, 5, 4 directions (those with least unwanted spread). 48 settings.
- Directions of the pile (no knowledge): directions lo to hi-1, each divided by its spread to the power p/2; lo 0 to 4; hi 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 20; p 0, .5, 1, 1.5, 2, 3. Holds raw readings (0, 20, 0), whitening, "strongest 2 dropped" and "three strongest, unscaled".
- Practised arms: rate .0003, .001, .003, .01, .03 (same cards for the five rates).
- Groups as classes: k-means in the raw or the whitened readings, k = 6, 100, 800, 1,600; by cards and by formula. k = 2,400 is not run: every piece is then alone and no card with two pieces of a group can be dealt (at 1,600 already only about 570 groups have two pieces; the count is saved).
- Groups as what to ignore: k = 3, 6, 12, 30, 100 in the raw readings, spread between the group averages, formula list.
- Copies: every subset of stain, part, glaze by formula (7; the lab needs all); stain, and stain with part, by cards; stain as a line-up of 80; glaze added to stain and part by cards at the rate of stain with part. Stain told as .5 instead of 2.5: formula with its own search and at the setting of the true strength; cards at the rate of the true strength.
- Named pots: n = 1, 2, 3, 5, 10, 20 (4 draws in the search, 8 in the finals; mean, worst, every draw saved) and 300; formula each; 300 also by cards.
- Names with knowledge: n = 1 and 5 with (a) stain copies, (b) the 6 groups ignored, (c) the patch of each piece known and ignored: unwanted spread = spread inside the named pots + weight x the other, weight 1, 5, 25, formula list.
- Card alone: ridge penalties .003 to 1,000 (12), best for each exam column.
- Control world (no part effect): directions of the pile, copies (stain) formula, 300 names formula, searched on gardens 21 and 22 built without the part effect.

**Choosing.** Mean over gardens 21 and 22 of named exam cards. Arms whose purpose is pots (copies, groups as what to ignore, names, combinations): mean of exams A and B. Groups as classes and patches named: exam C; groups as classes by cards also get a second setting chosen for pots, shown as its own row. Directions of the pile: one setting for pots, one for patches. Each row of a table shows all three exams at the one setting chosen for the arm's purpose. Ties: first in the list as written. This costs names in two gardens; every arm gets the same help, and the page says so.
**Ends of lists.** After the search the scores along every list are printed (`choose.py`). If an arm's best lies at keep 4, rate .0003 or .03, weight 1 or 25, k = 3 or 100 (ignore), a penalty at an end, or power 3, AND beats its neighbour inside the list by more than .005, that list gets one more value on that side for every arm that uses it, and those arms are searched again before any final garden. Dial 0, dial 3 (nearly whitening) and k = 1,600 are natural ends and are reported, not widened.

**Finals: what counts as success** (12 gardens; median of each arm; 95% t interval of the paired difference over gardens, t = 2.201; every garden saved; "not settled" if the interval holds 0):

| | Question | Success line | What else could come out |
|---|---|---|---|
| F1 | Does practising on the natural groups as classes harm the pot question? | 6 groups (raw readings), constant rate .003, from the whitened start: score after 1,500 steps minus the start: whole interval below -.10 on A and on B; medians fall at each of 50, 150, 500, 1,500 steps. Same curve on C: interval above +.20 | no fall: "useless, not harmful". The tuned groups-as-classes row (chosen for pots) is printed beside the start, with no line: it may lie above the start |
| F2 | Does the order turn with the question? | C: groups as classes minus copies (cards) above +.30; A and B: copies minus groups as classes above +.10 | raw readings may already do for patches: its row and "three strongest, unscaled" stand beside |
| F2b | The same groups, read as what to ignore | groups as what to ignore minus groups as classes (cards), pots: above +.10 on A and B. Against copies (stain) formula: "level" only if the whole interval lies within +/-.03 on A and on B; otherwise say which is ahead and where | ignoring helps only in the pile's patches |
| F3 | Do copies beat the best description without knowledge? | copies (stain), cards, minus directions of the pile (pots): interval above +.03, judged on A and on B separately | tuned directions close the gap on A |
| F4 | Is it the practising? | cards minus formula told the same, for copies (stain), copies (stain, part) and 300 names: "the same" only if the whole interval lies within +/-.02 on A and on B, and the formula's best setting is not at a widened end | practice ahead somewhere: say where and by how much |
| F5 | Is the part the gap to names? | median of (stain+part formula minus stain formula) / (300 names by cards minus stain formula) at least .8 on A and B; adding glaze: interval of (all three minus stain alone) below 0 | part closes little |
| F6 | How many names equal copies, and do names and knowledge add? | n named pots (formula) for all n, mean and worst draw, A and B. Five named pots minus copies (stain) formula: interval above +.05, judged on A and on B separately. "Together" is the advice only if, for n = 1 and for n = 5, names with knowledge minus the better of (names alone, knowledge alone) has an interval not below -.02 on both exams; if names alone are level at n = 5, the page says from how many pots the knowledge stops mattering | few names fail in some gardens: worst garden printed |
| F7 | Longer practice | copies (stain), cards: 4,500 minus 1,500 steps, same rate | cut first if time is short |
| F8 | Wrong strength | stain told as .5: formula (own best setting) and cards minus directions of the pile: sign and interval on A and on B | not below whitening everywhere |
| F9 | The built gap | control world: copies (stain) formula minus 300 names formula within +/-.03 on A and B | a gap stays: another cause |

**Computing.** Used before the search: first author 4.5 min; this stage 3.3 min (pilot on gardens 4 to 6: 58 s; one timing search on garden 6 with a slow scoring routine: 130 s; short timing tests: 8 s). Total 7.8 of 20. Timed pieces on garden 6 give about 45 s for one search garden and 12 to 15 s for one final garden: search 1.5 min, finals about 3 min, total about 12.5. The first final garden is timed alone. **Cuts, in this order, if the projection passes 15 min:** F7 (4,500 steps), then the line-up of 80. At 16 min I stop and ask.

### S2.3 Search, widened lists, finals (all after S2.2 was written)

**Search (gardens 21, 22).** `runs/search-*.json`, lists in `choose.stdout.txt`, chosen settings in `settings.json`. One change to the lists was made before the search for cost and is recorded in S2.1: no power dial. **Widening by the rule of S2.2, three rounds, every formula arm searched again each time:** keep 4 was best and more than .005 above keep 5 for *patches named* (.881 against .871), *6 groups as classes, formula* and *30 groups as what to ignore* (.798 against .757), so keep 3 was added; then keep 3 was best for *patches named* (.893 against .881), so keep 2; then keep 2 for *6 groups as classes, formula* (.827 against .813), so keep 1 (.582: the end is inside). Weight 1 was best for names with stain copies (.841 against .803; .910 against .875) and for five names with six groups ignored, so weight .2 was added (worse everywhere). For patches, "2 strongest directions, unscaled" was best and above three (.645 against .609), so the single strongest direction was added (worse). Records of the intermediate choices: `pilot/choose-after-keep3.txt`, `pilot/choose-after-keep2.txt`. No final garden had been opened.
Reported, not widened (natural ends): dial 3 chosen for stain copies, wrong strength, patches known and 30 groups ignored (with keep below 10 a large dial means "drop the directions with most unwanted spread, whiten the rest"); rate .03 for names and stain-with-part by cards (flat: .930 = .930, .921 against .919); rate .0003 and k = 1,600 for groups as classes chosen for pots (flat at the end, .528 against .527; the search chose the least practice, as the reviewer foresaw); k = 6 raw for groups as classes chosen for patches.

**Finals (gardens 101 to 112, each run once; nothing cut).** `runs/final-*.json`, `report.stdout.txt`.

| Line | Result | Verdict |
|---|---|---|
| F1 | 1,500 steps minus start: A −.343 (−.355 to −.332), B −.269 (−.314 to −.225), 0 of 12 gardens ahead; medians fall at every mark; C +.313 (+.247 to +.379). Tuned for pots: −.038, −.010 below its start | met |
| F2 | C: groups as classes minus copies +.577 (+.525 to +.628); pots: copies minus groups +.449, +.452 | met. Raw readings give .730 for patches, groups as classes .854 |
| F2b | ignore minus classes +.475, +.444 (6 groups). Against the copies' formula: 6 groups +.016 (−.032 to +.064), −.022 (−.097 to +.054); 30 groups +.024 (−.037 to +.085), −.024 (−.122 to +.074): **not settled, and not "level" by the ±.03 rule**; patches known +.008 (−.005 to +.022), −.005 (−.020 to +.010): level | first part met; "level with copies" holds only when the patch of each piece is known. With k-means groups the median is level and the spread over gardens is large (.44 to .90). Page says exactly this |
| F3 | copies cards minus directions of the pile: A +.061 (+.042 to +.080), B +.168 (+.141 to +.195) | met on both |
| F4 | cards minus formula: stain −.011 (−.026 to +.004), −.014 (−.026 to −.002); stain+part −.022 (−.028 to −.015), −.014 (−.017 to −.011); 300 names −.001, −.002 | "the same" by the ±.02 rule only for names. For copies the formula is ahead by .01 to .02. Practising is nowhere ahead; the page says "added nothing" and prints the intervals |
| F5 | share of the gap closed by the part: median 1.00, 1.02; lowest .847; glaze added: −.191, −.169 (formula), −.438, −.436 (cards) | met |
| F6 | five named pots minus copies' formula: A +.197 (+.182 to +.212), B +.160 (+.137 to +.184), 12 of 12 on both. Names with stain copies minus the better alone: n = 1 +.108, +.129; n = 5 +.019 (+.016 to +.022), +.050 (+.031 to +.070) | met on **both** exams. The reviewer's "holds only on the first exam" came from one garden and is not confirmed: five named pots lose .031 on average on new patches (largest .091), not .18. "Together" is the advice (rule met at n = 1 and n = 5) |
| F7 | 4,500 minus 1,500 steps: −.012, −.011 | longer practice slightly worse |
| F8 | stain told as .5 minus directions of the pile: formula A −.073 (−.097 to −.050), B +.029 (−.009 to +.067); cards A −.154, B −.021 (−.047 to +.005) | below in the pile's patches, level in new ones |
| F9 | control world: copies minus names −.006 (−.008 to −.004), +.001 (−.008 to +.010) | met |

Not foreseen and said on the page: the chosen "directions of the pile" (2 dropped, next 8 half-whitened, .611 / .519) scored below its neighbour "2 dropped, next 8 whitened" (.638 / .536) in the finals; both rows are printed. Five named pots are ahead of six groups ignored in eleven gardens and .009 / .007 behind in one.
TAML by hand: the start for weight 3 is 7.55 (grid of .001), not 7.56 as in the design (grid of .02); losses 12.6 / 41.6, after 3.15 / 10.40, average 4.60, Theil .161; weight 100: 8.87, 6.06.

**Sources (change 9), 26 December 2026.** UMTRA version 2, Tables 1 and 4, read on images of pages 6 and 8 in the browser pane (one tab, closed). Table 1 has six Omniglot rows: scratch 52.50; A = 1 52.93; zeroed pixels 56.23; zeroed pixels with best settings 67.00; with shift, best settings 83.80; supervised MAML 98.7. So the design's "zeroed pixels 67.00" was the row with best settings. Table 4's rows agree with the reviewer's unlabelled runs of figures; the labels are now settled. CACTUs' PDF could not be scrolled past page 5 in the pane (after a network drop and one reload): its Table 2 is quoted only through UMTRA's Table 4, which names it as source, and 25.99 / 30.55 (CACTUs Table 3) are dropped; the quotation is running text. 98.7 and 94.46: neither printed; the references say where each comes from. ProtoTransfer and Ye: no figures. Ni, Antoniou: abstract statements only; no link printed for Ni (address not checked).

**Computing.** First author 4.5 min; stage 2: pilots and timing 3.3, search 1.5, widened lists 1.7, finals 3.14, small programs under 0.1: **14.2 of 20 processor minutes**. Peak memory of a search not measured separately; the largest array is 96 MB by construction (48 settings x 250,000 distances).

### S2.4 After the restart (third author, 26 December 2026)

The second author was lost when the app restarted, after the page, the checks and a first browser pass, before the browser results, the ledger row and the hand-back were written. F2b (second clause) and F4 (copies) did not meet their success lines; the coordinator was told and ruled on the wording: six groups as what to ignore against the copies' formula is "not settled either way", with both intervals, the spread over gardens and the level case with patches known; "the same" only for 300 names, the formula about .01 ahead of the cards for copies, practising nowhere ahead; the wrong strength row's caption says below in the pile's patches and level in new ones. Page sentences in sections 6, 7, the opening and the answer changed accordingly; check_claims.py gained the checks for each (148 checks). No run was repeated; no new computing.

### S2.5 What the file times can show about the plan (after the closing review)
The plan in S2.2 cannot be shown by file times to predate the finals: research.md was last written at 17:01 on 26 December, after the finals, and no earlier copy of it exists. What does predate the first final garden (`runs/final-101.json`, 14:11:07) is the lists in `run.py` (last written 14:08:09 before this round's docstring change, which altered no code) and `settings.json` (14:09:46), with the search files from 14:02 on. The success lines rest on this record's word alone; the page does not claim otherwise.
