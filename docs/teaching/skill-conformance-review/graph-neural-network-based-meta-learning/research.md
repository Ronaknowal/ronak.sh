# Graph Neural Network-Based Meta-Learning (M12): research and design, stage 1

Catalogue: id `graph-neural-network-based-meta-learning`, title "Graph Neural Network-Based Meta-Learning", section "Learn to Compare", advanced, planned. No topic note exists. Files in stage 2: `graph-meta`.

Written 26 December 2026. Nothing is built. All measured numbers are pilots: validation signs (360 to 439) of tuning worlds 1290 and 1291, and made-up puzzles. They decide the design; none goes on the page.

## 1. The reader's question and its answer

**A few named examples and several unnamed things lie on the table. Does it help to let all of them talk to each other before naming any, and when is that a fair exam?**

Answer in plain words. Yes, often a lot, when there is only one named example of each kind and the unnamed things are of the same kinds: they show what each kind looks like. With five named examples little is left to gain. But three different things can produce such a gain, and only one of them is listening. The second is knowing how many of each kind there are: if there is exactly one of each, naming becomes elimination. The third is something shared by the whole batch, such as its average. The last two vanish or turn into harm when the mixture on the table is another one. So the exam is fair if the things will really arrive together, in that mixture, and if every rival saw the same table. A graph network can learn how to listen, but it is not needed for listening: in our pilots averaging again, now with the unnamed things included, does better on signs. Where a kind has no centre and things are linked step by step, averages fail and messages over many rounds win; but there too plain label spreading, without any training, is ahead of our small network once many pieces lie there (20 each; with 5 each the network is 2 to 3 points ahead). With one question of each kind, a rule told "one of each" beats them all, and it need not use what the others look like, only how well each would fit each name (it still reads all questions).

## 2. Overlaps

| Idea | Taught there | Reminded here | New here |
|---|---|---|---|
| Message passing, weighted neighbours, why old values are read, permutations | Message Passing & Graph Convolutions (GCN, GAT, GraphSAGE), published | one sentence, link | nodes and edges are made anew for every card; the name is part of a node |
| One big graph, labels hidden: transductive node prediction | same lesson, section 5 | one sentence | here the graph rule is carried to new tasks, yet it may read all questions *inside* a task: two separate senses of "unseen" |
| Label propagation and spreading, clamping, formulas, wrong shortcuts | Semi-Supervised Learning (Label Propagation, Self-Training, Co-Training), published | the idea in words, link; no formula derived | as a rival on a card; number and mixture of the unnamed |
| K-means, soft assignment, EM with class shares | K-Means & Hierarchical Clustering; Gaussian Mixture Models & EM | one sentence, link | started from named examples; counting shares as a repair |
| Making totals equal by scaling rows and columns | Optimal Transport (Wasserstein Distance, Sinkhorn) | one sentence, link | what it silently assumes |
| Vote; average; card that changes what counts | Matching Networks (M9); Prototypical Networks (M10) | one column, link | both as rounds of messages, with conditions |
| Learned score for a pair | Relation Networks (M11) | one sentence, link | it becomes the edge |
| Batch normalisation, stored statistics | Batch, Layer, Group & RMS Normalization | two sentences, link | what it leaks between questions |
| Cards, Q, "what may the program know?" | Few-Shot Learning & N-Way K-Shot Setup (M2) | link; that page promises this discussion | the whole answer |

Decision: separate lesson; the core of graphs and of label propagation stays where it is. "Inductive over tasks, transductive inside a task" is the sentence that keeps the two apart.

## 3. The opening world

**Mixed jigsaw puzzles.** Two puzzles, Harbour and Meadow, were tipped into one box. Of each you know one piece. Every piece is described by one number, how warm its colour is, 0 to 10: Harbour 2, Meadow 7. Five loose pieces lie on the table: 3, 4, 5, 9, 10. Whose is the 5? Alone it is nearer to Meadow (2 away against 3). With the others on the table it goes to Harbour.
The world is in no taken list ("jigsaw" occurs in the module on self-supervision only as the name of a pretext task: a picture cut into tiles; one half sentence keeps them apart if needed). It carries every later idea:
- the box says how many pieces each puzzle has: *knowing the mixture*;
- a piece found under the sofa a week later: *one at a time*;
- pieces of a third puzzle: *strangers*;
- a picture that shades from ground to sky: *a kind without a centre*, linked piece by piece;
- a photograph of the table under yellow light: *something shared by the batch*.
Measured worlds: (a) shared glyphs, unchanged, 40 numbers of the linear map; (b) "shaded puzzles", made up by `strips.py`: three pictures, every one a wavy band in the plane of two colours, place, direction, spacing (2.5 to 4) and wave new on every card, one named piece.

## 4. Story, section by section

| # | Section | Need | Bridge to the next |
|---|---|---|---|
| 1 | The piece in the middle | alone Meadow, together Harbour | how exactly did the others speak? |
| 2 | A table as a graph | nodes (colour and name), who hears whom, shares, one round by hand; two graphs: one question at a time, all at once | have we met such rules before? |
| 3 | Old friends as rounds of messages | vote = one round; average = two rounds; averages renewed with the unnamed; label spreading = names only, many rounds | all shares came from a fixed distance. Learn them? |
| 4 | Let a network do the talking | edges from differences, names inside nodes (Garcia and Bruna); names on edges (Kim); learned spread (Liu) | does the network win, and by what? |
| 5 | What do the others give? | number of unnamed; whose they are; one or five named; centre or chain | a gain with one question of each kind: too good? |
| 6 | The knowledge nobody mentioned | "one of each" without any listening; then other mixtures, then one kind only | can it slip in without anybody deciding it? |
| 7 | A leak inside a layer | batch statistics: average of the questions, one kind, one question | what do papers compare? |
| 8 | Reading a results table | who saw how many questions, in which mixture; three published cases | so when may I use it? |
| 9 | When it is a fair exam; choosing; the opening question answered | table of uses, closing table | - |
| D1 | Deeper: names on the edges, one round by hand | edge labelling with three pieces | - |

Short route: 1, 2, 3, 5, 6, 9. Section 4's one result needed later (the network does not beat renewed averages on signs) is repeated in 9. "Batch statistics" in 9 is said in words ("something computed from all questions together").

## 5. Derivations and hand examples

Recomputed by `scratchpad/graphmeta/prog/hand.py`.

**5.1 The piece.** Squared distances of 5: 9 and 4, so Meadow. Name all five by the nearer known piece: 3, 4 Harbour; 5, 9, 10 Meadow. New averages (2+3+4)/3 = 3 and (7+5+9+10)/4 = 7.75. Now 5 has 4 and 7.5625: Harbour. Next averages 3.5 and 8.667; nothing changes any more.
Take 9 and 10 away: averages 3 and 6, and 5 stays with Meadow (4 against 1). So the answer about one piece depends on pieces that were never in doubt. The page says that neither answer is "the truth": the numbers are ours; which one is more often right is a question for many cards (section 5).

**5.2 One round of messages.** Share that i gives to j: a_ij = exp(-d_ij^2/tau) / sum over k != i. Heard name: sum_j a_ij y_j, unnamed pieces start at (1/2, 1/2), known pieces keep their name. tau = 4, piece 5 hears: Harbour's piece .064, Meadow's .224, piece 3 .224, piece 4 .475, 9 and 10 .011 and .001. Harbour score of 3, 4, 5, 9, 10: after round 1 .565, .420, .342, .441 for 4, 5, 9, 10 and .696 for 3; after round 2 .706, .609, .493, .302, .302; after round 3 .515 for piece 5: it changes sides in the third round.

**5.3 Special cases, each with its condition.** Checked numerically (differences below 1e-15).
- *Vote (Matching Networks without context):* one round, unnamed hear only the named, shares by softmax of closeness, only names are carried.
- *Average (Prototypical Networks):* two rounds. First every named example hears those with its own name in equal shares, itself included, and takes over the description: all K copies stand on the class average. Then the unnamed vote among the copies. Equal to softmax(-d^2/tau) over averages **only if every class has the same number of named examples**. Otherwise class n gets the extra term ln K_n (in our check the largest error without it was .20). The first round needs the name inside the node: an edge that sees only pictures cannot do it.
- *Renewed averages (soft k-means, Ren et al. 2018):* the unnamed hear the averages, then the averages hear the named and, by share, the unnamed; repeat. A graph with one extra node for each class.
- *Label spreading:* only names travel, descriptions never change, the named speak again in each round.
So there are four questions about every method: who hears whom, what is carried (names, descriptions, both), how many rounds, which part is learned. This is the table that keeps the lesson from becoming a list.

**5.4 A graph is not yet a peek.** With one unnamed node a graph network sees what the vote sees. Garcia and Bruna's graph holds one question. "Graph" and "all questions at once" are two decisions.

**5.5 Counting.** Ordered pairs in one graph of n things: n(n-1). 5 named and 75 questions together: 80·79 = 6,320; as 75 graphs of 6 things: 75·30 = 2,250. (Practice uses other numbers.)

**5.6 One of each is elimination.** Two loose pieces, one known to be of each puzzle. The two assignments are compared by their sums. A piece that is doubtful alone is settled by a clear one. If the promise is false, at least one answer must be wrong.

**5.7 A batch average.** Subtract from the questions their own average and from the named theirs. If both groups hold the same mixture, a common shift (light, writer) drops out: a real help. If all questions are of one kind, their average *is* that kind: the subtraction removes the answer. With one question the result is always 0: every question gets the same answer, so 1/N right on a card with equal numbers.

**5.8 D1, edge labels.** Three pieces: known A, known B, question q. Edge label "same": 1 to itself, 0 between A and B, .5 for q. The edge value is multiplied by a learned "alike" score, evened out over the edges of a piece, and paired with a "different" channel. Read-out: softmax of the summed "same" values per class. The softmax of numbers between 0 and 1 gives flat chances (at K = 5 the sums reach 5); only their order matters for accuracy.

## 6. Pilots

Rules (named by what they compute):

| Name | What it does | Sees all questions? | Told the mixture? |
|---|---|---|---|
| average | nearest class average | no | no |
| vote | shares among the named; with one named example the same answers as average | no | no |
| renewed | averages with the unnamed included, 10 rounds, weight 1 for an unnamed thing | yes | no |
| careful | the same, an unnamed thing counts .3 of a named one | yes | no |
| counted | renewed, and the share of each class is counted along (EM) | yes | no |
| spreading | label spreading, no training | yes | no |
| equal, no listening | distances to the averages, then totals of all classes made equal | yes | **equal numbers** |
| equal | renewed with equal totals | yes | **equal numbers** |

**A. Number of unnamed, equal mixture, 5-way** (world 1291, 300 cards; world 1290 has the same order).

| Named / unnamed of each | average | equal, no listening | renewed | equal | careful | spreading |
|---|---|---|---|---|---|---|
| 1 / 1 | 85.3 | **96.1** | 87.4 | 95.8 | 85.1 | 83.4 |
| 1 / 2 | 86.4 | 92.1 | 89.8 | 93.9 | 87.1 | 87.6 |
| 1 / 3 | 84.8 | 90.5 | 90.8 | 94.8 | 87.8 | 88.3 |
| 1 / 6 | 85.5 | 89.4 | 93.6 | 95.8 | 92.2 | 91.7 |
| 1 / 15 | 84.3 | 87.5 | 95.6 | 96.5 | 95.2 | 93.6 |
| 5 / 1 | 96.8 | 99.6 | 96.9 | 99.6 | 96.5 | 95.6 |
| 5 / 15 | 95.2 | 96.5 | 96.8 | 97.6 | 96.5 | 96.6 |

This is the heart of the lesson. Two gains with opposite courses: what the things *show* grows with their number (+2 to +11 points); what the *promise* gives is largest when there are fewest (+11 with one of each, without any listening) and shrinks to +3.

**B. The mixture changes** (one named, tau .1, 200 cards; worlds 1290 / 1291).

| On the table | average | renewed | equal | spreading |
|---|---|---|---|---|
| 6 of each | 83.5 / 86.0 | 93.1 / 93.9 | 95.8 / 96.8 | 90.2 / 92.2 |
| uneven, Dirichlet 2, 30 in all | 84.3 / 85.8 | 89.7 / 90.5 | **67.7 / 68.3** | 90.1 / 90.7 |
| uneven, Dirichlet .5, 30 in all | 82.1 / 85.0 | 84.7 / 88.0 | **61.1 / 62.4** | 89.0 / 91.2 |
| 15 of one kind only | 82.0 / 84.0 | **69.6 / 70.8** | **20.9 / 20.9** | 84.9 / 87.7 |

**C. Same search for every rule, 16 settings each, two ways of choosing** (both worlds, 80 cards; one named).

| Rule, chosen on | 1 each | 5 each | 15 each | Dir. 2 | Dir. .5 | one kind |
|---|---|---|---|---|---|---|
| average | 83.9 | 84.0 | 84.5 | 84.0 | 82.8 | 81.7 |
| renewed, on the usual exam (15 each) | 87.8 | 94.0 | 96.3 | 87.6 | 79.8 | **47.5** |
| renewed, on mixed exams (picks weight .3) | 83.4 | 90.2 | 95.3 | 91.4 | 90.0 | **87.6** |
| counted, usual / mixed | 87.5 / 85.0 | 93.7 / 91.5 | 96.0 / 94.3 | 90.7 / 92.4 | 85.1 / 91.1 | 59.9 / 88.3 |
| spreading, usual / mixed | 82.4 / 84.5 | 90.7 / 90.3 | 93.9 / 93.7 | 90.4 / 89.9 | 90.3 / 90.5 | 84.9 / 87.4 |
| equal, usual / mixed | 93.9 / 93.8 | 96.0 / 92.1 | 97.2 / 89.5 | 70.5 / 85.2 | 60.6 / 80.9 | 20.6 / 25.9 |

So a rule that is searched on the usual exam learns the usual mixture although nobody told it, and a rule searched on many mixtures is ahead of the average nearly everywhere at the price of 1 to 4 points on the usual one. Five named: average 95.5 to 95.9; renewed (mixed) 96.0 to 96.7; equal 99.0, 98.4, 97.6 on even cards and 73.5, 64.4, 20.2 on the others.

**D. Whose are the unnamed?** One named, each question asked alone, 30 helpers (world 1291): the questions themselves 94.6; *other* drawings of the same signs 93.8; half strangers 87.3 (careful 88.0); all strangers 71.1 (careful 80.0); average 85.2. The gain therefore comes from drawings of the same signs, not from the question helping itself and not from "more things on the table". Strangers do harm.

**E. Batch statistics, nearest average, one named** (1290 / 1291, linear map; stroke directions in brackets).

| Questions | fixed past average | average of the batch taken away | scaled as well |
|---|---|---|---|
| 15 each | 83.8 / 84.3 (73.8 / 73.3) | 85.0 / 85.5 (75.7 / 74.9) | 78.2 / 78.7 (71.5 / 70.7) |
| 15 of one kind | 84.2 / 84.5 | 25.2 / 24.4 | 25.9 / 25.9 |

Small help of 1 to 3 points when the mixture is equal; ruin otherwise. This is our own two-line rule, not a network with batch normalisation: the page says so and quotes Bronskill et al. for that. Scaling hurts here because five named examples give a poor spread.

**F. A kind without a centre: control.** First version of the shaded puzzles (always centred at 0, spacing 3): average 63, renewed 55, spreading 90 with 20 pieces each; 64, 58, 67 with 5 each. So renewed averages *lose* to doing nothing and spreading wins by far. But a graph network asked one question at a time also reached 85: it had learned from past cards that pictures lie side by side around 0. A constant of our generator gave the answer. Changed before anything else was run: place, spacing and wave are now new on every card. Both versions will be named in the provenance file.

**G. Learned messages** (`stack.py`; three rounds; shares from the learned difference and the plain distance; the *twin* has the same start and the same cards but answers one question at a time; rate .003, one rate only). Practice with 1 to 20 (signs 1 to 10) unnamed of each kind, always equal numbers.

Shaded puzzles, second version, 3 kinds, one named, 1500 steps, two seeds, 200 cards:

| Unnamed of each | network, hears all | twin | average | renewed | careful | equal | spreading |
|---|---|---|---|---|---|---|---|
| 1 | 54.5, 55.7 | 61.8, 64.0 | 61.3 | 59.5 | 59.8 | 70.3 | 58.0 |
| 5 | 69.7, 68.7 | 68.4, 68.9 | 65.6 | 62.3 | 62.6 | 65.2 | 66.9 |
| 10 | 77.5, 70.4 | 66.8, 67.3 | 64.4 | 58.4 | 59.8 | 59.8 | 76.7 |
| 20 | 80.2, 72.5 | 66.5, 67.7 | 63.7 | 57.0 | 58.0 | 58.5 | **85.2** |

Signs, 5 kinds, one named, 1000 steps, worlds 1290, 1291, 200 cards:

| Exam | network, hears all | twin | average | renewed | careful | equal | spreading |
|---|---|---|---|---|---|---|---|
| 1 each | 88.2, 86.2 | 85.3, 85.2 | 84.6, 84.8 | 86.7, 85.9 | 84.4, 83.8 | **94.3, 92.2** | 83.5, 81.9 |
| 6 each | 90.1, 89.2 | 84.7, 85.3 | 83.4, 84.4 | 93.7, 93.2 | 90.5, 90.9 | **95.9, 96.0** | 90.2, 91.2 |
| 15 each | 91.2, 90.7 | 84.9, 85.5 | 83.6, 84.5 | 95.8, 95.1 | 95.0, 94.8 | **96.6, 96.0** | 93.0, 93.6 |
| Dirichlet .5 | 87.6, 90.6 | 84.8, 86.1 | 83.4, 85.0 | 87.4, 88.2 | **90.4, 91.1** | 62.0, 61.9 | 89.5, 90.5 |
| one kind | 84.3, 91.4 | 85.6, 86.2 | 84.8, 84.5 | 69.6, 72.3 | **89.6, 89.9** | 20.9, 20.9 | 87.4, 88.0 |

Reading: the network does learn to listen (13.7 and 4.8 points over its twin on the control with 20 each, 6 points on signs with 15 each). It beats the average. It does not beat the simple listeners: spreading is ahead on shaded puzzles with 20 each, renewed and careful averages on signs with 15 each. With 10 pieces each the best network run is level with spreading. The control is passed clearly by one seed and barely by the other, so the final runs may leave it unsettled; then nothing may be said about what a graph network cannot do.

An earlier version (`gnet.py`, one seed; first version of the puzzles) gave, on puzzles with 1, 5, 20 each, 53.8, 69.4, 88.2 hearing all and 82.3, 83.5, 84.9 for the separately trained deaf one; on signs 1290 with 1, 6, 15 each, 77.3, 88.6, 90.1 and 85.6, 84.6, 84.4. The same network examined the *other* way fell: hearing all, asked one at a time, 81 to 83; deaf in practice, then allowed to hear, 66.8 with 15 each. Practise as you will be asked.

**Failed or useless runs, for the record.** Processor version of the network, 600 steps: 58.0 on narrower strips (spacing 2.2), where the average had 54.9 and spreading 69.1. One card call lost to my own time limit while it was still waiting (nothing ran).

**Time and memory, measured by the programs themselves.** Processor 474 s for pilots A, B, D, E, F and the first network (describing one world 53 to 55 s, peak 362 MB), 83 s for pilot C, card 191 s and 151 s: **about 15.0 of the 25 minutes.** The hand programs and the practice check wrote no time and take a second or so each. Card peak 1.31 GB for four networks at once on puzzles, .84 GB on signs. The first processor network needed .54 to .69 GB, so it had no place in the small queue; the final networks run on the card.

## 7. Experiment plan, fixed now

Final worlds 1200 to 1204 (row 12, runs 0 to 4), test signs 440 to 599, scored once. Settings only from 1290 and 1291, validation signs: exactly the search of pilot C (16 for each rule, both choices printed). 200 cards for each exam, the same cards for every rule. 95% t intervals of paired differences over worlds, every world shown; an interval that holds 0 is "not settled". No second batch. Floors in the first sign table: guessing, raw pixels, centred pixels, stroke directions, linear map (all with nearest average, one question at a time). Every table has a column "sees" (one question / all) and "told" (nothing / equal numbers).

| | Question | Arms | Said beforehand | What else could come out |
|---|---|---|---|---|
| F1 | What do the unnamed show, by number? 1 and 5 named; 1, 2, 3, 6, 10, 15 of each | average, vote, renewed, careful, spreading | renewed minus average above 6 points at 1 named, 15 each; under 3 points at 5 named | the gain does not grow with the number: then the reason is wrong |
| F2 | What does the promise "equal numbers" give alone? | equal without listening, equal, average | above 6 points at one of each and smaller at 15 each, whole interval of the difference between the two gains | it stays: then it is not elimination |
| F3 | Other mixtures: Dirichlet 2 and .5 (30 in all, at most 15 of a kind), 15 of one kind | all, both choices | equal falls below average by more than 10 points in each; renewed chosen on the usual exam below average for one kind; careful within 2 points of average or above everywhere | careful falls too: then no rule here is safe, say so |
| F4 | Whose are the unnamed? | helpers as in D | same signs, other drawings: at least half of the gain; strangers below average | |
| F5 | Batch average | as in E | below 40% for one kind | |
| F6 | Learned messages | graph network hearing all, its twin asked one question at a time, average, renewed, careful, spreading; on shaded puzzles (control) and signs | control: network hearing all minus its twin at 20 each: mean above 5 points and interval above 0. Signs: only if it passes may "does not beat renewed averages" be written | the twin draws level: then the network learned the family, not the listening: say that |

F6 arms share start, cards and steps; only the ears differ. Both practise with 1 to 20 (signs 1 to 10) unnamed of each kind, equal mixture. One rate for both, from the pilot; the page names it as not searched, unless the reviewer grants the time for three rates.

What the plan can show: these rules, on made-up signs and puzzles. It cannot show how large the effects are on photographs, or that a published method owes its score to a mixture.

**Bill (estimated from the pilots).** Describing 5 worlds 4.4 min; scoring about 14 exams, 10 rules, 200 cards 1.6 min; networks on puzzles, 5 seeds in calls of 2 and 3, about 3.9 min; on signs, 3 of the 5 worlds, about 1.4 min. Together 11.3 min, with 15.0 used about **26.3 min**: over the guide of 25 and past the line of 20 at which I must ask. I therefore ask for 30.
**Cut fixed beforehand if the answer is no:** four worlds (1200 to 1203), four puzzle seeds, two sign networks (1200, 1201; every run shown, no interval): about 9.0 min, 24.0 in all. That still passes the line of 20, so the go-ahead is needed either way. The full plan and the cut are never mixed.
With three or two sign worlds the network comparison on signs is a description, not a settled result, unless all worlds and the interval agree.

## 8. Drawings and labs

Drawings: (1) the table: pieces as jigsaw pieces with two shades, alone and together; (2) the card as a graph: node = colour bar + name flag, line width = share; two small versions: one question, all questions; (3) four rules as one picture each: who hears whom, what is carried; (4) two gains against number of unnamed, crossing; (5) mixture strips above, scores below; (6) shaded puzzle, averages against chain; (7) batch average with one kind: the subtraction moves all questions onto 0; (8) a published table with a column "saw" added.
Labs, all playing at once, no prediction asked, still picture under reduced motion:
- **Rounds.** Messages run round by round on the table of section 1; buttons carry names / renew averages; drag a piece; piece 5 changes sides.
- **What is on the table?** Pieces of each kind added or taken away, switch "told: equal numbers". Shows the names given by three rules and how many are right.
- **Yellow light.** A shift of all questions and their mixture; fixed average beside batch average.
Labels at least 12 px at 390 px; amber, blue, rose with shapes; no green. Drag every point to its ends and look for lines through labels.

## 9. Practice (none answered in the body)

1. *Apples, by hand.* Weights: known A 10, known B 20; loose 12, 14, 16, 22, 24. Alone 16 goes to B (36 against 16). Averages 12 and 20.5: 16 against 20.25, now A; then 13 and 22, settled. Without 22 and 24: averages 12 and 18, 16 stays with B.
2. *One of each.* Loose p with squared distances 4 (A) and 5 (B), q with 1 and 9. Alone both A. With one of each: 6 against 13, so p is B. What if the promise is false?
3. *Uneven named examples.* Four of A, one of B, two rounds, tau 1, squared distances to the averages 3 and 2. A gets .595 although B is nearer; without the factor .269.
4. *The batch average.* Named 2 and 8; questions 7, 8, 9, all B. Own averages taken away: named -3 and 3, questions -1, 0, 1: A, a tie, B. With a fixed average all B. And with one question?
5. *Find the fault.* A score of 91 falls to 24 when the test file is sorted by class. Which two runs find the cause? (Shuffle; one question at a time.)
6. *Read a claim.* "Our graph method: 76, averages: 66." The first saw all questions. Name the runs that are missing (own method one at a time; renewed averages on all; another mixture).
7. *The bill.* 10 named and 40 questions: 50·49 = 2,450 ordered pairs, or 40 graphs of 11 things: 4,400. When is the single graph dearer? (With 10 named: from 90 questions they are about level, above that it is dearer.)
8. *Fair or not?* Sorting last night's 500 photos; a scanner at a door; ten medals, one each; a doctor's patients of one day; each with a reason.

## 10. Symbols and words

From sm-terms.md: N, K, Q, S_i, Q_i, c_k, f(x), tau, theta, K_n as in M9.
New, this lesson only: **a_ij**, share that i gives to j (M9's a_i with both indices); **y_j**, name row of j (all entries 1/N if unnamed); **n_u**, number of unnamed things on the table (M is the meta-batch, U the inner loop).
Words: *named / unnamed*; *hear*; *round*; *carried*; *renewed average* (soft k-means; semi-supervised prototype); *careful* (unnamed count less); *counted*; *told equal numbers*; *mixture*; *one at a time / all at once* (papers: inductive or non-transductive / transductive; given once); *stranger* as in S3 and M8: a thing of no kind on the card; *twin* = same network, start and cards, but deaf to the unnamed. (S1's *twin* is another thing, other module; if the reviewer objects: "deaf copy".)

## 11. Prerequisites and links

Prerequisites (exact titles): Few-Shot Learning & N-Way K-Shot Setup; Prototypical Networks; Matching Networks; Message Passing & Graph Convolutions (GCN, GAT, GraphSAGE).
Links out: those, `relation-networks`, `semi-supervised-learning-label-propagation-self-training-co-training`, `k-means-hierarchical-clustering`, `gaussian-mixture-models-gmm-em-algorithm`, `optimal-transport-wasserstein-distance-sinkhorn`, `batch-layer-group-rms-normalization`, `episodic-training`, `meta-learning-benchmarks`, and the lessons on MAML and Reptile (ids checked at build) for their batch statistics.
Links in, already there: Few-Shot Learning ("What may the program know?"), Matching Networks, Relation Networks. Wish for MAML and Reptile: one sentence that their published scores used the questions' batch statistics.

## 12. Claim ledger

All read on 26 December 2026 through a page-reading tool (ar5iv, GitHub) that answers from the page with short quotations. **None was read as full text by me;** open each at its place before printing.

| Claim | Source |
|---|---|
| Node = description joined with the name, one-hot, or equal entries if unnamed; edge = small network on absolute difference, softmax over each row; "we will focus in the case t=1", one question in a graph; average as adjacency 1/q for equal names | Garcia and Bruna 2018, arXiv 1711.04043, 3, 4.1 to 4.3 |
| They do **not** present Matching Networks as an exact special case but list differences. Ours (vote = one round) is our own statement, for the vote without context | same, 4.3 |
| miniImageNet, 5-way: 50.33 and 66.41 against 46.61 and 65.77 (averages) | same, table 2 |
| 40% of the examples named, 5-way 5-shot: 56.91 without, 58.76 with the unnamed ones | same, semi-supervised table |
| Spreading on all questions with learned widths, 20 nearest, keep share .99; one-shot 53.75, five-shot 69.43; **spreading without training 52.31 and 68.18**; averages one at a time 46.14 and 65.77, trained with more ways 49.42 and 68.20 | Liu et al. 2019, arXiv 1805.10002, tables 1 and 2 |
| They mark MAML and Relation Network as "BN": the questions' batch statistics are used. More questions at test, fixed practice: one-shot 52.29 (5) to 54.57 (25), 54.47 (30) | same, 4.2, table 5 |
| Names on edges: "same" and "different" channels, .5 for questions; one graph for all questions 76.37 against 66.85 one at a time, five-shot | Kim et al. 2019, arXiv 1905.01436, 3, table 2 |
| The text says 15 questions of each of 5 classes. **The released code sets `num_queries = num_ways * 1`: one question of each class in a graph**, and the loader's default is one for each class | github.com/khy0809/fewshot-egnn, `train.py`, `data.py` |
| Batch statistics of the questions: MAML, Omniglot 5-way 1-shot 98.4 all at once, 21.6 one at a time, 21.6 one class at a time; miniImageNet 45.5, 26.9, 26.9 (five-shot 59.7, 30.3, 27.2). Transductive methods "must be labeled as such"; reasons: other mixtures, privacy, confounded comparisons | Bronskill et al. 2020 (TaskNorm), arXiv 2003.03284, 3.2, 5.1, table 1 |
| "Finn et al. use transduction for evaluating MAML"; Reptile 47.07 and 62.74 without, 49.97 and 65.99 with | Nichol et al. 2018, arXiv 1803.02999, 6.1, table 1 |
| Renewed averages with separate unnamed items: 43.61 to 48.98 (one step, no practice with it) and 50.09 (practised), one-shot; with strangers 47.42 and 48.70 | Ren et al. 2018, arXiv 1803.00676, table on miniImageNet |
| Usual exam: equal numbers in the question set, 75 in all. With Dirichlet 2: PT-MAP 76.9 to 60.1, TIM 71.8 to 67.3, one-shot ResNet-18 miniImageNet; averages after scaling (SimpleShot) 63.0 in both. "More than half of the transductive methods evaluated perform overall worse than inductive baselines" is the reader tool's quotation | Veilleux et al. 2021, arXiv 2204.11181, table 1. The table prints the uneven value and the drop (60.1, down 16.8; 67.3, down 4.5); the balanced figures are their sums |
| Fine-tuning with the questions: one-shot 59.62 to 68.11, five-shot 79.93 to 80.36; 66.94 with one question of each class, 5 in all (paper's FAQ) | Dhillon et al. 2020, arXiv 1909.02729, table and figure 2 |
| Set functions one at a time: averages 52.61, graph 53.25, transformer 55.15, one-shot, ConvNet | Ye et al. 2020 (FEAT), arXiv 1812.03664, table 5 |

Not to be written: that Kim et al.'s gain *is* elimination (we did not run their model; our rule shows only that one question of each class makes a large gain possible); that papers cheat (most say what they do; the tables mix); "graph networks do not help" (only: ours, on fixed descriptions, against renewed averages); "transductive is unfair".

## 13. Questions for the reviewer

1. The rule "counted" is close to "careful". I would keep it in one table and leave it out of the story. Agreed?
2. Is it right to print the code of Kim et al. beside their text? I think so, dated, without a guess about its effect.
3. Section 7 uses a two-line rule instead of a trained network with batch normalisation; the published numbers carry the claim. Enough?
4. May I use up to 30 minutes, or shall I take the cut (24)? Both pass the line of 20.
5. Please reserve glyph worlds 1200 to 1204 (final) and 1290, 1291 (tuning, used).
6. All sources were read through a page tool. Is a second reading at the source by the reviewer planned, or shall I do it at the start of stage 2?

**DESIGN READY**

---

## Design review (26 December 2026, by the SSL reviewer)

**APPROVED WITH CHANGES.** The question, the opening world, the two opposite gains and the fair exam are right. Three things must change: what makes piece 5 change sides in the message version, the words "without listening", and the learned network, whose puzzle world has a simple rule that beats it.

Checked with programs written for this review (`scratchpad/smreview/m12`: `hand.py`, `signs.py`, `strips_check.py`): all hand examples; most rules on worlds 1290 and 1291 with other cards (300 for each exam); new rivals on the shaded puzzles. No network was trained. The networks' numbers below are the author's, on other cards, so gaps to them are not paired.

### What was confirmed
- Piece 5 with renewed averages; its shares (.064, .224, .224, .475, .011, .001); all scores of rounds 1 and 2; .515 in round 3.
- Average = two rounds only with equal K_n; with ln K_n the difference is below 1e-15, without it up to .37 in 300 random cards.
- Practice 1, 2, 3 and 7. In 7 the two bills are exactly level at 90 questions (9,900 each).
- Tables A, B and E in order and size. One of each: average 82.0 / 85.0, equal totals alone 92.9 / 93.4. Fifteen each: renewed 95.8 / 95.4. One kind: renewed 71.3 / 71.1, equal 20.9 / 20.6, batch average 25.2 / 25.4.
- Trying all 120 one-to-one assignments gives 92.7 / 93.1 with one of each, as good as equal totals. So that gain *is* elimination.

### What came out differently

**R1. Two different reasons for piece 5.** With renewed averages 9 and 10 pull Meadow away; without them 5 stays with Meadow. With name messages (tau 4) 5 also changes sides *without* 9 and 10: .419, .494, .518 in rounds 1 to 3. There 3 and 4 do it, by passing Harbour's name along. At tau 8 and 16 it never changes (40 rounds: .495, .445).

**R2. The usual exam hardly decides between two settings that differ greatly elsewhere.** Renewed averages at 15 each: tau .1 gives 95.8 / 95.4, tau .2 gives 95.7 / 95.7. On one kind the same two give 71 / 71 and 47 / 49. The 47.5 of table C is thus one side of a near tie.

**R3. The shaded puzzles have a shortcut.** All three pictures of a card run in the same direction, side by side. A rule that knows only this ("find the direction across which the pieces fall into three narrow groups, then name each group by its known piece") needs no training and no chain:

| Unnamed of each | average | link to the nearest, piece by piece | spreading, tuned (36 settings) | side by side | author's network, two seeds |
|---|---|---|---|---|---|
| 1 | 65.1 | 60.2 | 62.9 | **79.4** | 54.5, 55.7 |
| 5 | 63.9 | 64.9 | 68.4 | **88.0** | 69.7, 68.7 |
| 10 | 65.1 | 72.9 | 75.1 | **87.4** | 77.5, 70.4 |
| 20 | 62.5 | 82.4 | 84.8 | **88.2** | 80.2, 72.5 |

It is no leak through order (network and rules treat the questions alike), nor through place or scale. It is knowledge about the family, which a network may learn from past cards. So a gain of the network must not be explained by "messages along a chain". Linking without any setting also passes both network runs at 20 each.

**R4. The batch average also profits from the promise.** Its gain is largest with one of each: +5.1 / +3.8, against +1.6 / +1.2 with 15 each.

### Changes

1. **Section 1 and 2, lab "Rounds": two reasons, said apart** (R1). Averages: the far pieces move the average. Names: the near pieces pass the name on. The sentence "depends on pieces that were never in doubt" belongs to averages only. In the lab, taking 9 and 10 away must show both outcomes. Name tau = 4 and say that the change needs a small tau.
2. **"Equal, no listening" is a wrong name.** The rule reads all questions: another question's score changes mine. Call it **"equal totals only"** and say "the descriptions of the others are not used, only how well each would fit". Correct section 1 of this file ("it need not listen at all"), section 6 of the story, table A and F2. In F2 add the one-to-one assignment at one of each: it proves the word *elimination*.
3. **Every table gets two columns, "sees" and "told"**, in the running lesson and in the closing table: average (one question, nothing); renewed, careful, spreading (all, nothing); equal totals (all, equal numbers); side by side (all, "kinds run side by side"); network (all, whatever its practice cards had in common: always equal numbers and this family). A setting chosen on equal cards is a weak form of being told: say it once, at table C.
4. **Table C: print both near-tied settings** (R2). The sentence is "the usual exam could not tell these two apart, and one of them loses 24 points more on one kind", not "the usual exam picks the bad one". Compare the two ways of choosing on final worlds; settings within half a point are all shown. "Equal" sat at the edge of its list (tau .4): widen to 1.6. In my run that did not rescue it (Dirichlet .5: 79 to 83, one kind: 27).
5. **The learned network stays, with a smaller claim and only on the puzzles.** Allowed sentence: "after 1,500 practice steps the same network names x points more when its ears are open." No reason, no ranking of graph networks, no verdict on published methods. Rates .001, .003 and .01 for *both* arms, each arm its own best, two tuning seeds; if an edge wins, widen for both. Then five fresh final seeds. Condition as written: mean above 5 and interval above 0; otherwise "not settled" and every seed is shown. The same networks also answer cards with uneven numbers and one kind only (no new training), because they practised on equal numbers.
6. **"Side by side" and "piece by piece" stand beside the network** in that table, and all rules on the puzzles are searched on tuning cards (renewed averages had one setting there). The lesson gains by it: the winner is again a rule that was *told* something. Section 4 ends on this and section 6 takes it up. The answer in section 1 of this file changes: "messages over many rounds win" becomes "following the chain beats averages once many pieces lie there; knowing how the pictures run beats both". The final numbers decide.
7. **Drop the network on signs from the finals** (F6, second half). Two or three worlds cannot settle it, and the rate was never searched. Its pilots stay in this file and are not printed. The section on signs uses rules only.
8. **F5: add one and six of each** (R4), and say that this small rule, too, lives on equal numbers. With that, the two-line rule plus Bronskill et al. is enough. M4 owns how a leak through batch statistics is prevented; here one paragraph and a link.
9. **Practice 4 is answered by 5.7.** Replace it: batch average with two kinds in the numbers 3 to 1, where the reader finds which question changes its name. Practice 5 may stay if section 7 does not name its two runs.
10. **"Counted"** in one table only, one line, no place in story, answer or Readiness.
11. **"Twin" becomes "deaf copy"**: S1 uses *twin* for something else. First use: "the same network with the same start and cards, which hears only the named".
12. **Simple rivals in every place**: opening (piece alone), sections 5 and 6 (average, spreading, equal totals), answer, closing table and Readiness (one item: "name the simplest rule that saw the same table and was told the same").
13. **Borders.** M2: that peeking exists; here when it is fair. M9: vote. M10: averages; renewed averages belong here, M10 has none. M11: learned score. Published lessons: graph convolution, and label spreading with its formula. Nine sections and D1 stay; body at most 4,800 words.

### Sources: opened again for this review (through a page tool, not as full text)

| Source | Result |
|---|---|
| Kim et al., 1905.01436, 4.2 | "15 queries for each of 5 classes"; 66.85 (one at a time) and 76.37 (all) confirmed. **The table is 1a, not 2** |
| Released code, `train.py`, `data.py` | `num_queries = tt.arg.num_ways_train * 1` in training and `num_ways_test * 1` in evaluation; loader default `num_queries=1` for each class. Confirmed on the branch `master` |
| Garcia and Bruna | 50.33 / 66.41 against 46.61 / 65.77; 56.91 to 58.76; one question in a graph: confirmed |
| TPN | 53.75 / 69.43; spreading without training 52.31 / 68.18; averages 46.14 / 65.77 and 49.42 / 68.20: confirmed |
| Bronskill et al., table 1 | all nine numbers of section 12 confirmed |
| Veilleux et al., table 1 | 60.1 (down 16.8), 67.3 (down 4.5), 63.0; Dirichlet 2, 75 questions: confirmed |
| Nichol et al.; Ren et al. | confirmed. Ren's test uses 20 unnamed of each kind, a set apart from the questions: print that beside the numbers |

Not opened by me: Dhillon et al., Ye et al., and Veilleux's sentence "more than half". The author opens every printed number at its place at the start of stage 2 and writes "saw" and "mixture" beside it. The closing reviewer does it again.

**May the page name paper and code of Kim et al.?** Yes, as two dated facts: what the text says, and what the code shows on that day, with the commit's number. Add: "We do not know with which setting the printed numbers were made." Nothing about its effect.

### The author's questions
1. *Counted*: yes, one table. 2. *Code beside text*: yes, as above. 3. *Two-line rule*: enough, with change 8. 4. *Time*: see below. 5. *Worlds*: reserved. 6. *Second reading*: the author at the start of stage 2, then the closing reviewer.

### Computing: the smallest honest plan

| Runs | Sentence they carry | Minutes |
|---|---|---|
| used so far | | 15.0 |
| describe five sign worlds | F1 to F5 | 4.4 |
| score all rules and exams | F1 to F5 | 1.6 |
| puzzles: two more rates, two seeds, both arms | the deaf copy was tuned as well | about 3.1 |
| puzzles: five final seeds, both arms | "open ears add x points" | about 3.9 |
| **Total** | | **about 28.0** |

Recommended: 30 as the limit. Not covered is the module's check at three times the training length (one pair, about 2.3 minutes more, 30.3 in all). Without it the sentence keeps "after 1,500 steps" and the page says that longer practice was not tried. If time runs out, the network goes first, not a sign world: sections 5 to 9 rest on the rules alone.

---

## Frozen plan for the final runs (author, 26 December 2026, written before any final run)

Checked first with my own programs (`rules.py`, `signs.py`, `puzzles.py`; new cards on worlds 1290 and 1291, 100 cards for each exam):
- R1 holds: `table.py`. R3 holds in order (side by side 80.8, 87.5, 90.0, 89.3 on 400 other cards). One detail of the rule matters with one piece of each kind: divided by the spread of the *loose* pieces it gets 80.8, by the spread of all pieces 72.5. The better form is used.
- R2 is stronger than the review found. With 20 settings of renewed averages, **nine lie within half a point of the best at 15 of each** (95.6 to 96.1). On one kind the same nine get 31.1 to 89.1. The formally best one (tau .025, weight 3) lies at the edge of the list; since nine tie, its rank says nothing.

**Settings.** Grid: 20 for each rule on signs (5 for "equal totals only", which has one dial), searched on 1290 and 1291, validation signs, six exams. In `settings.json`: best on the usual exam, all settings within half a point, best on the mean of six exams.
On the page: *renewed* = tau .1, weight 1 (one of the nine; chosen because it counts an unnamed thing like a named one and lies in the middle of the list). *Careful* = tau .1, weight .3 (best on the mixed exams, and itself one of the nine). All nine are shown on one kind. For the other rules both choices are run.
Puzzles: spreading 35 settings, renewed 20, told equal 20, tuning cards of seeds 1 and 2. Spreading: tau .3, alpha .8, 5 nearest (first list began at alpha .8; widened downwards, .8 stayed). Renewed: best at the weakest weight (.03), which is nearly the plain average: the page says so.
Network: step sizes .001, .003, .01 for both copies, seeds 1 and 2, mean over 1, 5, 10, 20 of each. The scores at .003 come from the design pilot (`stack.py`, same practice cards, start and exam cards). If an edge wins for one copy, widen for both.

**Final runs, in this order.**
1. Worlds 1200 to 1204, test signs, `signs.py final`, 200 cards for each exam.
2. `puzzles.py final`, seeds 11 to 15.
3. `ears.py final 11 12`, then `ears.py final 13 14 15`, same exam cards as 2.

**Success, as numbers** (95% t interval of paired differences over the five worlds or seeds):
- F1: renewed minus average above 6 points at 1 named, 15 of each; below 3 at 5 named.
- F2: equal totals only minus average above 6 points at 1 of each, and that gain is larger at 1 than at 15 of each (interval of the difference above 0). One to one, at 1 of each, within 2 points of equal totals only.
- F3: told equal (renewed) falls below the average by more than 10 points on uneven, very uneven and one kind. Careful is not more than 2 points below the average on any exam. Of the settings tied on the usual exam the worst and best differ by more than 10 points on one kind.
- F4: other drawings of the same signs bring at least half of the gain that the questions themselves bring; strangers bring renewed averages below the average.
- F5: batch average below 40% on one kind.
- F6: open ears minus deaf copy at 20 of each: mean above 5 points and interval above 0. Otherwise "not settled", all seeds shown.
Whatever comes out is printed; no second batch.

**Computing.** Used until now 17.5 minutes: 15.0 pilots; tuning on signs 81 s; puzzle tuning 31 + 3 s; small checks about 30 s (partly not timed, estimated). To come: two step sizes 3.1; describing five worlds 4.4; scoring about 2; puzzle rules .5; networks 3.9. Sum 31.4, over the limit of 30.
**Cuts fixed now.** The call for seeds 13 to 15 is made only if the sum with its estimate stays at or below 30.0. If not: seeds 13 and 14 only; if that does not fit either: 13 only. Sign worlds are never cut. At 27 I compare with this list.

**Limit raised before the network runs (26 December 2026).** Describing a sign world took 60 to 76 s on the busy machine instead of 53. I stopped at about 20 minutes and asked. The coordinator allowed 34 minutes in all, the extra four for the puzzle networks only: two further step sizes on two seeds, then five final seeds, both copies. If five final seeds would pass 34 after the tuning runs, there are no network results on the page (not fewer seeds). If the best step size lies at an edge: widen for both only if it fits, otherwise the page says that the edge is open. This replaces the cuts above.
