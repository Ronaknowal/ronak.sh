# Few-Shot Learning & N-Way K-Shot Setup: stage 1 design

Topic id `few-shot-learning-n-way-k-shot-setup`, row M2 of the Meta-Learning module, level foundation. Design only, 25 December 2026: no lesson, lab or public program exists. Port 7606, build folder dist-fewshot (stage 2), files `few-shot`, CSS prefix `fsl-`. The catalogue holds a title only; there is no topic note (checked `docs/teaching/topic-notes/`). M1's design was read; no design for M3 or later existed when this was written.
Pilot code: `<scratchpad>/few-shot/prog/`. Shared generator, early version: `<scratchpad>/few-shot/glyphs/`. Python 3.12, NumPy 2.4.4, torch 2.6, processor, one thread. **Every number marked "pilot" is design evidence, not a page result.**

**Authors of other rows: section 2 is all you need to plan on the shared glyphs.**

## 1. The question and its answer

**Title:** keep.

**The reader's question.** A program learns five new signs from one example each and then names 68% of new drawings correctly. On another five signs the same program gets 29%. Which number belongs to the program?

**Answer in plain words.** Neither. Each is the result of one small exam, and exams differ: in which signs came up, in which drawing served as the example, and in which drawings were asked about. What belongs to the program is its average over many exams of a stated kind: how many signs (ways), how many examples of each (shots), and where the signs come from. Give that average with the spread between exams, compare it with guessing and with simple rules on the same exams, and say what the margin of error covers. Hundreds of exams dealt from one box of drawings tell you about that box, not about signs or writers outside it.

**Opening (plain visible paragraph).** You find a notebook in a script you have never seen. On an index card you copy five of its signs, one example of each. Then you turn the page and try to name 75 more drawings from the card alone. A program does the same task and names 68% correctly. A friend tries the same program with another five signs and gets 29%. Nothing in the program changed. Which number should you believe?
(Stage 2 replaces 68 and 29 by two real episodes of the shipped run and names their seeds. The pilot's 600 test episodes run from 19% to 71%.)

**Outcomes**
1. Build an N-way K-shot episode from a collection, and say what support, query, ways and shots are.
2. Score a rule by hand on one episode, and say what guessing would score, on average and on one exam.
3. Name the three things that make scores differ between episodes and decide whether more queries or more episodes will help.
4. Explain why accuracy falls with ways and rises with shots, and work out the first from pairwise results.
5. Report a mean with its spread and its interval, compare two rules on the same episodes, and say what the interval covers.
6. Give the simple baselines any few-shot result must stand beside.

**Prerequisites (exact titles, all published):** "K-Nearest Neighbors (KNN)"; "Random Variables, Expectation & Covariance"; "Hypothesis Testing & Confidence Intervals". Helpful, not needed: "Transfer Learning & Fine-Tuning: Reuse, Adapt, and Verify"; "Image Classification". Linked, not required: "Meta-Learning Problem Formulation" (a reader may arrive without it; support and query are explained here from the start).

**First-pass route:** sections 1 to 5, 7, 8 (first half) and 9. Nothing on it depends on the deeper part of 5, on 6's second half, or on 10.

## 2. The shared glyph family (owner: this row)

### 2.1 What it is
`glyphs.py`, NumPy only, about 200 lines. It draws endless small signs that look handwritten. **They are generated and must never be called Omniglot or handwriting data.**
- A **script** has a stock of 6 pen strokes (straight or bent).
- A **sign** (one class) is 2 to 4 strokes on a 3 x 3 grid of places, scaled to one size. Signs come in **families of four look-alikes**: the first is free, the others change one stroke of it, as O and Q differ. Signs 0-3, 4-7 and so on of a script are one family.
- A **writer** has five steady habits: slant, width, tilt, roundness, pen thickness. Every writer draws every sign **once**.
- A **drawing** adds fresh wobble: each control point, each stroke, and the whole sign's place, turn and size.
- **No two signs in a collection are nearly the same**: each new sign is compared with all earlier ones (blurred clean pictures, distance at least 2.0) and redrawn if too close. An earlier version checked only inside a script; 239 pairs from different scripts were then too close, one almost identical. That would have been a hidden leak between training and test signs.

### 2.2 Interface (revised after the design review; pictures unchanged)
`glyphs.py`
```
world = make_glyphs(seed=0, scripts=30, signs=20, writers=20, hand=Hand(),
                    parts=6, min_gap=2.0, writer_seed=None)
world.images            uint8 [600 signs, 20 writers, 20, 20], ink = 255
world.script            script number of each sign
world.flat()            float32 [12000, 400] in 0..1;  row = sign * writers + writer
split_signs(world, train=18, val=4, test=8)  -> {"train": 360, "val": 80, "test": 160 sign numbers}
rows, labels = rows_of(world, signs, writers=None)          class labels 0..C-1, for ordinary training
ep = sample_episodes(world, rng, signs, episodes, way, shot, query, writers=None, one_script=False,
                     query_writers=None, label_groups=None)
ep = disjoint_episodes(world, rng, signs, way, shot, query, writers=None, query_writers=None)
ep.signs [T, N]   ep.support [T, N, K]   ep.query [T, N, Q]     (support and query hold rows of flat())
```
`rivals.py` (NumPy only): `centre(pictures)`, `stroke_features(pictures)`, `nearest_mean_accuracy(features, ep)` (one score per episode).
`exact.py`: `mean, per_sign = exact_one_shot(features, signs, writers, ways)`; `ties, comparisons = count_ties(whole_number_pixels, signs, writers)`.
`net.py` (PyTorch): `make_encoder(seed)`, `train(pictures, labels, seed, passes)` -> encoder, `feats(encoder, pictures, unit_length=False)`.

Unless `label_groups` is given, label n means "the n-th sign on this card" and nothing outside it. T here is the code's episode count (n_ep on the page). **A tie counts as wrong everywhere.** Wrong input (a sign twice, a mask, too few signs or writers, overlapping writer groups) raises ValueError.

| Hook | How | Rows likely to need it |
| --- | --- | --- |
| New signs, new scripts | split_signs goes by whole scripts | all |
| Leaky split, to show the damage | split sign numbers yourself: within scripts, or within families of four | M3 |
| New writers | `writers=np.arange(15, 20)`; train on `rows_of(world, signs, writers=np.arange(15))` | M3, M6 |
| Support and queries from different writers | `query_writers=[...]` (the others, or `writers`, draw the support) | M3, M6 |
| One writer's page against another's | `writers=[3], query_writers=[8], one_script=True` | M3, M6 |
| Same writers, new signs; or the reverse | keep `writer_seed`, change `seed` | M3, M6 |
| Labels that keep their meaning | `sample_episodes(world, rng, None, ..., label_groups=[[...], ...])` | M39 |
| Ordinary training, pairs | `rows_of` | M4, M5, M8, M40 |
| No sign and no drawing in two episodes | `disjoint_episodes`; the cards still share their writers | M6 |
| Finer task | `one_script=True` | M5, M6, M11 |
| Harder or easier drawings | `hand=Hand().scaled(f)` or any single habit, e.g. `Hand(slant=0.5)` | M6, M39 |
| More classes | `scripts=60`: the first 30 stay byte for byte the same | M31, M39 |
| More drawings per class | `writers=100`: the first 20 stay the same | shots above 5, variance |
| Tasks without labels | ignore `signs` | M40 |

Two limits. (1) Choose `signs` (signs per script) once: another number can change every script after the first (with 40 signs, 1 of 12 scripts kept its first 20 in world 0, and 3 of 12 in the reviewer's world 3). (2) The gap of 2.0 is between clean signs. After one ordinary slant, stretch or tilt, applied to the strokes themselves, 16 to 30 pairs in a world of 600 come closer than 1.5, and 3 or 4 of the 160 test signs then have such a neighbour among the training signs (worlds 0, 1, 2, 800; the reviewer, who bent the pictures instead, counted 24 to 39 and 5 to 9). Ordinary likeness, not a leak.

### 2.3 Difficulty (pilot, world 0)
Nearest class mean. Pixels, trivial: 600 test-script episodes. Networks: 600 validation-script episodes, one training each. Q = 15.

| | 5-way 1-shot | 5-way 5-shot | 20-way 1-shot | 20-way 5-shot | 5-way 1-shot, one script |
| --- | --- | --- | --- | --- | --- |
| guessing | .200 | .200 | .050 | .050 | .200 |
| three trivial measurements (ink, height, width) | .295 | .383 | .096 | .144 | |
| raw pixels, test scripts | .445 | .663 | .233 | .420 | .422 |
| raw pixels, validation scripts | .428 | .636 | .220 | .398 | .412 |
| slightly blurred pixels, test scripts | .488 | .704 | .268 | .461 | |
| untrained network | .495 | .709 | .257 | .463 | .462 |
| same network trained to name the 360 training signs, unit-length features | .807 | .927 | .584 | .803 | .718 |
| same network trained on 1,000 episodes (20-way 1-shot 5-query, squared distance to class means) | .809 | .932 | .587 | .807 | |

So there is room below, between and above. The last two rows are one run each at different picture counts (about 57,600 against 120,000): **they do not rank the two ways of training** (M4, M5 own that). Prefer 20-way or one-script episodes when 5-way 5-shot leaves too little room (.93).

Final shared programs, world 0, test signs. One shot: exact mean over all episodes. Five shots: 600 episodes. The encoder is one training (seed 0, 8 passes).

| | 5-way 1-shot | 5-way 5-shot | 20-way 1-shot | 20-way 5-shot |
| --- | --- | --- | --- | --- |
| raw pixels | .444 | .663 | .231 | .420 |
| untrained encoder | .499 | .711 | .260 | .471 |
| centred pixels | .568 | .798 | .348 | .605 |
| stroke directions | .752 | .911 | .549 | .791 |
| trained encoder | .821 | .945 | .613 | .841 |

Stroke directions at 5-way 1-shot on the test signs of three other worlds (200, 201, 202): .744, .752, .798. Raw pixels: 78 exact ties in 193,344,000 comparisons.

Difficulty dial (`Hand().scaled(f)`, pixels, validation scripts):

| f | 0.5 | 0.75 | 1 | 1.25 | 1.5 |
| --- | --- | --- | --- | --- | --- |
| 5-way 1-shot | .838 | .597 | .427 | .331 | .275 |
| 5-way 5-shot | .959 | .818 | .633 | .484 | .385 |
| 20-way 1-shot | .698 | .391 | .222 | .141 | .101 |

### 2.4 Cost
World of 12,000 pictures: 2 to 4 s and 4.8 MB on this busy machine. Reference encoder (`net.py`): three blocks of 3 x 3 convolution with 32 channels, batch norm, ReLU, 2 x 2 max pooling, giving 128 numbers. 8 passes over the 7,200 training pictures: about 60 s, one thread, shared machine; 20 passes 166 s and only about one to two points better in the first version. 1,000 episodes of 120 pictures: 89 s. For ten trainings per arm, submit them side by side through small.sh.

### 2.5 Rules for copying
1. Copy the files you use byte for byte (`glyphs.py`, `rivals.py`, `exact.py`, `net.py`, with `test_glyphs.py` and `reference.npz`) and compare their SHA-256 with sm-terms.md. Put additions in another file. The test compares the pictures of world 0 with the full SHA-256 and, if they differ, reports the largest pixel difference.
2. **Worlds cost nothing, so use many.** World 0 is for development: settings, pictures, debugging. For final results use fresh worlds with seeds 100 x (row number) + run, so M8 uses 800, 801, ... One run = one fresh world + one fresh initialisation. Intervals over such runs cover new signs, new writers and new trainings together, which section 4.5 shows is what a reader takes them to mean. All arms of a comparison share the world and the episodes of a run.
3. Within a world, choose on the validation signs and score on the test signs.
4. Always print: guessing, raw pixels, centred pixels, stroke directions, the untrained encoder. A gain over raw pixels alone is never the gain of learning across tasks.
5. At K + Q > 20 raise `writers`; never let a drawing serve twice in one episode.
6. Batch norm: put the encoder in evaluation mode before scoring, or query pictures influence each other. (M12 owns the fair use of that.)

Tests that already pass: prefix stability in scripts and writers; no variation gives identical drawings; ink against a slow double loop; the gap between all 600 signs; disjoint splits; support and query disjoint in 600 episodes; `one_script`; writer limits. 14% of drawings touch the border of the picture (a stroke end is cut), like careless scans; stated in the data note.

## 3. Overlaps

| Idea | Taught there | Reminded here | New here |
| --- | --- | --- | --- |
| Nearest neighbour | K-Nearest Neighbors (KNN) | one worked distance | the "training set" is replaced for every exam |
| Task, support, query, shared and adapted | M1 | plain words, link | classes as the content of a task; labels that mean nothing outside the card |
| Why score on query examples | M1 | one sentence | none |
| Mean, standard error, interval, paired data | Hypothesis Testing & Confidence Intervals, sections 3 and 8 (five users, ten thousand requests); Sampling, Measurement & Experimental Design (clusters, design effect) | one line each, link | what is shared between episodes; the experiment that measures how often the usual interval covers each of two targets |
| Class means | Prototypical Networks (M10) | the averaging rule only | why averaging K examples helps (section 4.4); Bregman and linear-classifier views stay in M10 |
| Attention over support | M9 | named with a link | none |
| Splits, leakage | M3 | "no test sign was seen in training" | none |
| Training by episodes, matching ways and shots | M4 | one sentence and link | none |
| Pretrained features against meta-learning | M5 | baseline table, no verdict | none |
| Shifted tasks, cost of adaptation, full reporting | M6 | link at the end | none |
| Benchmarks and their flaws | M7 | Omniglot and miniImageNet as two protocol examples | none |
| Few-shot prompting | Prompt Design Fundamentals (planned), Foundation Models as Few-Shot Learners (M30) | one sentence: "shots" in a prompt are examples too, but usually without ways, and nobody samples episodes | none |
| Glossary entry "Few-Shot Learning" (planned) | | | should become a short definition that links here; proposed to the coordinator |

M6 has the wider reporting question. Proposed border: this row shows *what an interval over episodes covers*; M6 builds the full protocol on it.

## 4. Derivations and conditions

**4.1 Guessing.** Labels drawn at random score 1/N on average, whatever the class balance. For always giving one label, 1/N needs a balanced query set. One exam of 75 queries varies: a guesser with 5 ways is between 9 and 22 correct (12% to 29%) in the middle 95% of exams (binomial, exact quantiles). Vinyals et al. state the 1/N.

**4.2 What makes episodes differ.** Let A be one episode's accuracy with N classes and Q queries of each. Given the classes and the support set, query n is right with probability p_n, and queries are independent. Then
Var(A) = v_class + v_support + v_query / Q, with v_query = average over episodes of (1/N) x mean_n p_n (1 - p_n).
- v_class = variance over class sets of the accuracy averaged over support sets; v_support = average variance over support sets of the accuracy with endless queries. It is the law of total variance used twice.
- With n_ep independent episodes, Var(mean) = Var(A) / n_ep.
So more queries shrink one term; more episodes shrink all three. If answering queries is the only cost (budget n_ep x N x Q), one query per class is best as long as v_class + v_support > 0. Making the episode usually costs something too, and then Q above 1 pays. From a fixed box of drawings the choice is different again (Lafargue et al., section 4: best Q about 1, 5 and 7 per class for 1, 5 and 10 shots on their data).
Pilot (`pilot7.py`; world 50 with 100 writers, 60 class sets x 40 supports, almost endless queries), standard deviations:

| rule | mean | from the signs | from the support drawings | from 15 queries | total | shares |
| --- | --- | --- | --- | --- | --- | --- |
| pixels, 1 shot | .438 | .038 | .055 | .050 | .084 | 20 / 44 / 36% |
| pixels, 5 shots | .671 | .057 | .029 | .052 | .082 | 48 / 12 / 39% |
| trained encoder, 1 shot | .793 | .067 | .057 | .042 | .098 | 47 / 34 / 19% |
| trained encoder, 5 shots | .939 | .036 | .012 | .027 | .047 | 61 / 7 / 33% |

More shots shrink the support part in both rules. Same five signs, 40 different example drawings: the scores span .24 (median span, pixels) and .25 (trained), up to .40.

**4.3 Accuracy against ways, exactly.** One shot, nearest picture wins. Fix a query and its own support drawing. A rival class i loses with chance b_i, the share of its drawings that lie farther from the query. Rival classes give their drawings independently, so with rivals fixed the query is right with chance product of b_i. Averaged over all sets of N - 1 different rivals, this is e_(N-1)(b) / C(C - 1, N - 1), where e is the elementary symmetric polynomial and C the number of classes. A short table (one pass over the rivals) gives it. **The mean over every possible episode of a collection is therefore computed, not sampled.** Ties count as losses for the query; none is expected with these pictures, and stage 2 prints the count.
With endless classes the same thing reads accuracy(N) = E[u^(N-1)], u = the chance that a random rival loses to this query. Consequences: accuracy never rises with N; by Jensen it is at least accuracy(2)^(N-1). The guess "each rival is a new coin toss" gives exactly that lower bound and is far too low, because the same awkward queries lose again and again. Hand example: three kinds of query with u = .9, .6, .3: 2-way .60; 5-way (.6561 + .1296 + .0081)/3 = .265, not .60^4 = .130.
Pilot, world 0 test signs, pixels: exact .696, .444, .320, .231 for 2, 5, 10, 20 ways; 2,000 sampled episodes .446, .319, .232 for the last three (standard errors .002, .001, .001). The coin guess would say .235 at 5 ways.
Condition: a rule that looks at each class separately and picks the closest. Not valid for a classifier fitted to the whole support set (logistic regression), where a rival changes the boundary between the others.

**4.4 Accuracy against shots.** Model: in d numbers, a drawing = its sign's centre + independent normal noise with standard deviation sigma in each number; two signs whose centres are Delta apart. D = squared distance to the wrong class mean minus squared distance to the right one; the rule is right when D > 0.
Mean of D = Delta^2, for every K. Variance of D = 4 Delta^2 sigma^2 (1 + 1/K) + 8 d sigma^4 / K + 4 d sigma^4 / K^2.
So shots do not move the signs apart; they remove noise from the examples. The terms with d are the price of many noisy numbers and they fade with K. What stays, 4 Delta^2 sigma^2, is the query's own noise: the ceiling. Checked by simulation (d = 30, Delta = 4, sigma = 1; K = 1, 2, 5): variance 486.9, 246.1, 129.6 against 488.0, 246.0, 129.6; right .768, .850, .925; ceiling Phi(2) = .977.
Core route: the picture and the sentence "averaging K examples divides their noise variance by K; the query still comes with its own". The formula is the deeper part. Here sigma is per number of the picture, as in sm-terms.md "spread of one example within a task"; K_0 is not used.
Real drawings are not a centre plus even noise. Pilot: averaging beats the single nearest example on trained features at 5 shots (.935 against .916) and hardly on pixels (.641 against .631).

**4.5 Mean, spread, interval, and what the interval covers.**
- Spread between episodes s: what one new card may bring. Interval half-width 1.96 s / sqrt(n_ep): how well the mean is known. Pilot: s = .090, half-width .007 at 600 episodes.
- **Paired comparison.** Same episodes for both rules: Var(difference) = Var(A) + Var(B) - 2 Cov(A, B). Pilot, pixels against the untrained network on validation signs: same 600 episodes +.061 +/- .006 (correlation .61); two separate sets of 600 +.056 +/- .011.
- **Two targets.** (a) the mean over all episodes that can be dealt from *this box* of 160 signs x 20 writers; (b) the mean over new boxes: new signs and new writers. Episodes dealt again and again from one box share its drawings, so they are independent only for target (a).
Pilot (`pilot3.py`, 60 fresh boxes, 5-way 1-shot, pixels; target (a) exact by 4.3, target (b) = the average of the 60 exact values):

| interval | half-width | covers (a) | covers (b) |
| --- | --- | --- | --- |
| usual, 600 episodes | .0069 | 57 of 60 | 21 of 60 |
| no drawing used twice: 32 episodes, t interval | .0315 | | 56 of 60 |

The exact value itself moves from box to box with standard deviation .0141 (range .412 to .475). Drawing only new writers gives .0119, only new signs .0077 (60 boxes each); squares add up to .0142^2. **Twenty writers matter more here than 160 signs**, although nobody counts them in a report.
Caution recorded: with the first version of the generator the same pilot covered (b) in 82% for the no-reuse interval, not 93%. Episodes that share no drawing still share writers and scripts, so nominal coverage is not promised. The final run decides, and the text must allow both outcomes.
Lafargue et al. (2024) name the two kinds closed and open intervals and recommend paired tests. Their sentence that closed intervals are "on average 3.8 times larger" contradicts their own abstract and Table 2 (closed are the narrower ones on small data sets): not quoted.

## 5. The story, section by section

C = first pass, D = deeper (marked, always visible).

| # | Working title | Why it is needed | What it adds | Question that leads on |
| --- | --- | --- | --- | --- |
| 1 C | One card, one exam | the opening; ordinary classification has a fixed list of classes and here the list is new each time | the card = support set, the other drawings = query set, ways N, shots K, queries Q; labels are only positions on the card | How does a program use such a card? |
| 2 C | The plainest rule | something must be scored before scores can be discussed | nearest example, traced on 3 x 3 pictures, 3-way 1-shot, 2 of 3 right; then the real 20 x 20 signs | Two of three: is that good? |
| 3 C | What would guessing score? | a score without a floor says nothing | 1/N; a guesser's range on one exam; three trivial measurements as a second floor | Our program beats that. So is its score 68%, or 29%? |
| 4 C | Deal another card | the opening's puzzle | same rule on 600 cards, the histogram; lab 1; three causes, one changed at a time; Var(A) with its three parts; more queries against more cards | If cards are averaged, what does the average depend on? |
| 5 C, end D | More signs on the card | "68%" means nothing without N | accuracy falls with N; the worked u example; D: the exact mean over all episodes | And if each sign has more examples? |
| 6 C, end D | More examples of each sign | K is the other half of the name | averaging removes the examples' noise, not the query's; ceiling; nearest example, class mean and logistic regression; D: variance of D | We have a number per setting. How sure are we? |
| 7 C | Is one rule better than another? | most reports compare | mean, spread, interval; the same cards for both; interval of the difference | The interval is tiny. Is it honest? |
| 8 C, end D | Sure about what? | the usual interval answers a narrower question than readers think | 60 boxes; two targets; writers as hidden repeats; no-reuse episodes; what to write in a report. D: what moves the box value, signs or writers | Now a fair score exists. What must a new method beat? |
| 9 C | The rules to beat | the simple baselines | table: guess, trivial, pixels, untrained encoder, encoder trained to name other signs (then nearest class mean, unit length), logistic regression on top. History: Vinyals' pixel and classifier rows, Chen et al., SimpleShot | Published numbers carry the same names. Do they mean the same? |
| 10 D | Same name, different exam | reading papers | Omniglot within one alphabet against between alphabets; episodes with varying ways and shots (Meta-Dataset); query counts and episode counts differ; knowing that each sign has exactly Q queries is extra information, link M12; report card | |
| 11 | Practice, further learning, references, readiness, recap | | the opening answered in one sentence | |

**Misconceptions met:** few-shot means the whole system saw few examples (1, 9: the encoder saw 7,200 pictures); label 3 is a class (1); one exam shows the skill (4); more queries always help (4); 20-way at .23 is worse work than 5-way at .44 (5, against its own floor); a narrow interval means a trustworthy result (8); an untrained network knows nothing (9).

## 6. Drawings

Black, charcoal, amber plus blue and rose with shapes; no green; labels at least 12 px at 390 px with a 32 px font. Following M1: support = open outline, query = filled. The signs are the shipped pictures, enlarged without smoothing.

| Id | Section | Drawing | Job |
| --- | --- | --- | --- |
| F1 | 1 | the card: five signs in a row, labels 1 to 5; below it, query drawings waiting; brackets N, K, Q; a second small card where the same sign has another label | anatomy; the field's canonical picture |
| F2 | 1 | one sign drawn by eight writers, and one family of four look-alikes | what varies, and what makes a card hard |
| F3 | 2 | three 3 x 3 support pictures, three queries, differing cells marked, sums, winner | one full operation |
| F4 | 3, 4 | histogram of 600 episode scores, guessing's range as a band, the two opening scores marked | an exam is one draw |
| F5 | 4 | three rows of dots: new signs / same signs and new examples / same card and new queries | the three causes |
| F6 | 5 | accuracy against ways 2 to 20: exact curve, sampled dots, guessing, coin-toss guess | ways |
| F7 | 6 | example points around two centres, class means closing in for K = 1, 2, 5; the query's own cloud stays | why shots help and stop helping |
| F8 | 7 | each episode a dot, rule A across, rule B up, diagonal; beside it both intervals of the difference | pairing |
| F9 | 8 | 60 boxes as rows: narrow interval, exact value of that box (tick), one line for the average of all boxes | the main figure |
| F10 | 9 | bars for the six rules in four settings, guessing as a line, interval over runs | baselines |

F3 numbers, squared distance = cells that differ (cells numbered 1 to 9 by rows): support A {2,5,8}, B {4,5,6}, C {1,4,7,8,9}. Query A {2,5}: 1, 3, 7, right. Query B {4,5}: 3, 1, 5, right. Query C {2,5,8,9}, a C drawn too far right: 1, 5, 5, wrong. Score 2/3.

## 7. Labs (start playing at once; no prediction step)

| Lab | Question | Model and controls | Null case |
| --- | --- | --- | --- |
| 1. Deal a card (section 4) | what changes the score? | 40 signs x 20 writers shipped as pixels; the pixel rule runs in the page; buttons: new signs, other examples of the same signs, other queries; the score joins one of three dot rows; click a query to see its nearest support and both distances | "other queries" moves the score least of the three on average; at many deals the row is narrow, not a point |
| 2. Ways and shots (section 6) | how do N and K act together? | ways 2 to 20, shots 1, 2, 5, 10; saved results for pixels and trained encoder; score, floor and distance above the floor | trivial-measurement rule: shots help little |
| 3. Plan an exam (section 4) | more queries or more cards? | sliders n_ep and Q; the three variance parts as stacked bars; half-width; total answers | Q from 15 to 60 at many ways hardly moves the bar |
| 4. Sixty boxes (section 8) | what does the interval catch? | episodes per box 50 to 5,000; interval widths scale by formula around saved exact values and saved standardised errors; the two counts | at 5,000 episodes nearly all still catch their own box and fewer catch the average |

Every lab formula is tested against Python over its whole control grid. No lab state may show a practice's answer.

## 8. Programs

Folder `public/learn-code/few-shot/`, README.md, data-provenance.md, tests.

| File | Does | Time (pilot) |
| --- | --- | --- |
| `glyphs.py`, `test_glyphs.py` | section 2 | 4 s, 10 s |
| `one_episode.py` | the 3 x 3 trace, then one real episode, scratch | < 5 s |
| `episodes.py` | scoring of many episodes for nearest example, class mean; the same with scikit-learn's `NearestCentroid` and `KNeighborsClassifier(1)`, equal answers required | < 30 s |
| `exact_ways.py` | section 4.3, tested by listing every episode of a collection of 4 signs x 3 writers | 5 s per world |
| `spread.py` | section 4.2 | 1 min |
| `sixty_boxes.py` | section 4.5 | about 5 min split in 4 calls |
| `baselines.py`, `net.py` | section 9 | 10 trainings of 1 min, side by side |

Library route: scikit-learn above (run here). learn2learn and torchmeta offer episode samplers: not installed, "not run here", link to Meta-Learning Libraries.

## 9. Experiment plan, fixed before the final runs

Pilots used worlds 0, 50, 1000-1059, 3000-3059 and scored pixels (test signs) and encoders (validation signs) in world 0. Final runs use worlds 200-299 (row 2) and 20000-20799 (kept clear of every row's range). The generator was changed twice after pilot scores were seen (one size for all signs, look-alike families, no near-doubles between scripts): this set the difficulty, not a comparison, and the data note says so. Nothing in it changes from here without telling the coordinator.

**E1. Spread (sections 3, 4).** World 200 with 100 writers, pixels and one trained encoder, K = 1 and 5; 200 class sets x 40 supports, all remaining drawings as queries. Report the three parts with bootstrap intervals over class sets. Success for "the support part shrinks with shots": the interval of v_support(1) - v_support(5) lies above 0 for both rules. Could come out otherwise: with a rule that fails for other reasons, the class part would swamp it. The encoder is trained on world 0's training signs, so its signs and writers are new.
**E2. Ways.** World 200, pixels: exact values for N = 2 to 20 and 2,000 sampled episodes at 2, 5, 10, 20. Success: every exact value inside its 99% interval. It is a check of code, not a finding.
**E3. Shots.** Worlds 210-219, K = 1, 2, 5, 10 with Q = 10; nearest example, class mean, logistic regression (penalty chosen on validation signs from 0.01, 0.1, 1, 10, 100, 1000, extended if an edge wins) on pixels and encoder. Paired differences over worlds. No winner is promised: in the pilot logistic regression and class mean were within half a point on trained features, and on the untrained encoder logistic regression led at 5 shots (.742 against .706) at the edge of the grid.
**E4. Pairing.** World 200, 600 episodes, pixels against untrained encoder: half-widths, paired and separate. Success: paired is narrower. Could fail if the two rules find different cards hard (correlation near 0).
**E5. What the interval covers.** 200 fresh worlds 20000-20199 (8 scripts, 20 writers), pixels, 5-way 1-shot. Target (b) from **another** 200 worlds 20200-20399, so that a box is not compared with an average holding itself. Counts with 95% Wilson intervals. "The usual interval misses new boxes" = coverage of (b) below 80% with the whole interval below 95%. "No reuse repairs it" is only written if its Wilson interval holds 95%; otherwise "improves, and falls short". Then new writers only and new signs only, 200 worlds each (20400-20799).
What it can show: coverage for this family, these sizes and a rule that is not trained. What it cannot: how strong the effect is in photographs.
**E6. Baselines.** Worlds 220-229, one training each on that world's training signs, 8 passes, learning rate from 0.0005, 0.002, 0.008 on world 0 validation. Rows: guess, trivial, pixels, untrained, trained, trained with unit-length features; class mean at four settings, logistic regression at the two 5-shot settings. 600 test episodes per world; interval over the 10 worlds. Success for "training on other signs helps": the interval of trained minus untrained above 0.05 at 5-way 1-shot. Read beside it: the untrained encoder already beats pixels.
Total computing: about 18 minutes of one thread.

## 10. Practice (not answered in the body)

1. **Another card by hand.** Four short sound patterns as beats on and off, 2-way 2-shot, class means against nearest example; the two rules disagree on one query. Hint: write the mean as fractions.
2. **From duels to a crowd.** A plant app wins 90% of two-way duels. Half of its photographs always win, the other half win four in five. Predict 10 ways; explain why 0.9^9 is wrong. (Solution: (1 + .8^9)/2 = .567 against .387.)
3. **Spend 6,000 answers.** Given other variance parts and a fixed cost for making each card, choose Q from 1, 3, 5, 15 and 30. Needs the formula of section 4 with a new cost term.
4. **A sampler with a leak.** Code that draws support and query separately: find the bug, work out how often a query repeats a support drawing, and by how much a 1-nearest rule gains. Printed tests run on faulty and repaired code.
5. **Two papers.** 62.0 +/- 0.8 and 63.5 +/- 0.8, different episode seeds, same 20 test classes; what may be said, what to ask for, and what neither interval covers.
6. **Design the exam.** A reserve wants a camera trap to name new species from three photographs each; animals, cameras and nights repeat. Write N, K, Q, what must not be shared, two floors and the report line. Criteria and one acceptable answer.
7. **Uneven cards.** Extend the sampler to shots from 1 to 10 per class and compare class mean with nearest example by shot; success = tests given.

Leak check before stage 2 ends: 0.567, 0.387, "separately drawn", three photographs. Section 8 must not use a camera or animal example.

## 11. Symbols

From sm-terms.md: S_i, Q_i, N, K, Q, T_i as a task, f(x), sigma, N_task (not needed here). New, for the reviewer:
- **n_ep**: number of scored episodes. (Papers write T, which is a task here; M is the meta-batch.)
- **A_i**: accuracy on the query set of episode i.
- **v_class, v_support, v_query**: the three variance parts; v_query is for one query per class.
- **C**: number of classes in a collection (in section 5's deeper part only). SSL uses C for a matrix; no clash inside this module.
- **u**: chance that a random rival class loses to a given query. **Delta, d**: distance between two class centres, count of numbers per picture.
- c_k is the class mean, as listed; the full name "prototype" is left to M10 with a link.
Words: **box** = a finite collection of signs and writers from which episodes are dealt (papers: evaluation data set); **card** = the support set in the story; the technical words replace them from section 2 on, "box" stays in section 8 with its meaning given.
World name to reserve: **the unknown notebook: glyph scripts, signs and writers**.

## 12. Links

In (these lessons should link here): Meta-Learning Problem Formulation; Meta-Train / Meta-Test Split; Episodic Training; Prototypical Networks; Matching Networks; K-Nearest Neighbors (KNN).
Out: Meta-Learning Problem Formulation; Meta-Train / Meta-Test Split; Episodic Training; Transfer Learning vs. Meta-Learning; Meta-Learning Evaluation, Task Shift & Adaptation Baselines; Meta-Learning Benchmarks; Matching Networks; Prototypical Networks; Graph Neural Network-Based Meta-Learning; Foundation Models as Few-Shot Learners; Meta-Learning Libraries; K-Nearest Neighbors (KNN); Hypothesis Testing & Confidence Intervals; Sampling, Measurement & Experimental Design; Transfer Learning & Fine-Tuning.

## 13. Claim ledger

All read on 25 December 2026 as text extracted from the arXiv PDF. "Parts" = the named sections, not the whole paper.

| Claim | Source | Read |
| --- | --- | --- |
| N-way k-shot: k labelled examples from each of N classes not trained on, then classify a disjoint batch; random is 1/N | Vinyals et al. 2016, Matching Networks, arXiv 1606.04080, section 4 | parts |
| Omniglot there: 1,623 characters, 50 alphabets, 20 drawers; classes picked independent of alphabet; 1,200 for training; rotations as new classes | same, 4.1.1 | parts |
| Raw pixels with cosine: 41.7 and 63.2% (5-way, 1 and 5 shots), 26.7 and 42.6% (20-way) | same, Table 1. Row order read from a text extraction that splits columns; **look at the PDF page once more in stage 2** | table |
| "Support set" and "query set", episodes of N_C classes with N_S and N_Q points; 1,000 test episodes for Omniglot, 600 with 95% intervals for miniImageNet, 15 queries per class; nearest neighbour 28.86 +/- 0.54 and 49.79 +/- 0.79 (figures reported from Ravi and Larochelle) | Snell et al. 2017, arXiv 1703.05175, sections 2.2, 3.1, 3.2, Tables 1 and 2 | parts |
| With one shot the class mean is the example itself, so prototype and nearest-example rules coincide | same, section 2.4; also immediate | parts |
| Original Omniglot task: 20-way within one alphabet; people 4.5% error; prototypical networks 13.7% there against 4.0% between alphabets with more training classes | Lake, Salakhutdinov and Tenenbaum 2019, arXiv 1902.03477, text and Table 1. **Two things differ (alphabet and training set): do not give one as the cause** | parts |
| A plain classifier with a new last layer is competitive; 600 test episodes, 16 queries | Chen et al. 2019, arXiv 1904.04232, abstract, sections 3 and 4 | parts |
| Nearest class mean on unit-length, centred features of a plain classifier; 10,000 tasks, 15 queries | Wang et al. 2019, SimpleShot, arXiv 1911.04623, sections 2, 3 | parts |
| The variance of the estimated mean is not the variance of the accuracy; they ask for the standard deviation as well; "hardness" of an episode | Dhillon et al. 2020, arXiv 1909.02729, sections 1, 4, 4.4 | parts |
| Usual intervals treat the data as fixed; closed and open; paired tests; best number of queries by shots | Lafargue et al. 2024, arXiv 2409.02850, sections 1 to 4, Table 2 | sections 1 to 4 |
| Changing only the support images moves accuracy greatly: MetaOptNet-SVM on two CIFAR-FS tasks, 6.3 to 87.5% on one and 7.8 to 94.6% on the other (the caption gives only the outer ends), found by a greedy search for the best and worst images | Agarwal et al. 2021, arXiv 2110.13953, Figure 1, Algorithm 1. Always say "searched for", not typical | parts |
| Ways drawn from 5 up to 50, uneven shots, balanced queries of at most 10 per class; within one alphabet for Omniglot; accuracy falls with ways | Triantafillou et al. 2020, Meta-Dataset, arXiv 1903.03096, section 3.2, Figure 2 | parts |
| Expected accuracy bound rises with shots and saturates under normal embeddings with equal covariance | Cao, Law and Fidler 2020, arXiv 1909.11722, section 3, Theorem 3. Our 4.4 is our own short calculation, not their theorem | parts |
| Everything in section 4 | derived here; 4.3 and 4.4 checked by simulation in the pilots | |

Still to read in stage 2: Fei-Fei et al. 2006 (one-shot learning before networks) if a history sentence is kept; scikit-learn 1.7 pages for the two classes used; one good course treatment for the annotated further-learning list.

DESIGN READY

## Design review (25 December 2026, independent design reviewer for META)

**APPROVED WITH CHANGES.** The opening question, the ladder and the exact mean over all episodes are strong. **The shared program is not final.** The drawing part is accepted and its pictures are frozen; the sampler, the exact formula's file, the network file and the tests need the changes below.

Checked with separate code (`<scratchpad>/metareview/m2a.py` to `m2f.py`):
- Exact 1-shot accuracy, written again from the definition: 0.4445 (5 ways) and 0.2308 (20 ways), equal to yours. Your function also equals a listing of every episode for 4 signs x 3 writers (0.4815).
- By arithmetic: the 3 x 3 trace, the u example, the variance formula of 4.4 against your three printed values, practice 2.
- Generator: more scripts and more writers leave earlier pictures unchanged; whole scripts are split; support and query cannot share a drawing.

### Required, page and experiments
1. **A strong rival without any training is missing.** Centre each picture on its ink, count stroke directions (8 directions in 5 x 5 cells, blurred, square root, unit length), then use your nearest class mean. World 0; the settings were looked at on validation signs only. The encoder is your one saved training.

   | Test signs | 5-way 1-shot | 5-way 5-shot | 20-way 1-shot | 20-way 5-shot |
   |---|---:|---:|---:|---:|
   | raw pixels | .444 | .663 | .231 | .420 |
   | stroke directions, no training | .748 | .909 | .545 | .788 |
   | encoder trained on 360 other signs | .821 | .945 | .613 | .841 |

   Three fresh worlds give .758, .768, .760 at 5-way 1-shot. Centring alone gives .544, more than the untrained encoder (about .50 on validation signs, where centring gives .538). So most of the distance from pixels to the trained encoder is a matter of good description, not of learning across signs. Add two rows to section 9 and to E6: centred pixels and stroke directions. E6's main comparison becomes trained encoder against stroke directions. Correct the misconception "an untrained network knows nothing": it beats raw pixels and loses to centred ones.
2. **What the interval covers: the test is fair, the repair is not general.**
   - Usual interval: right for its own question (57 of 60). Say this first.
   - "No drawing used twice" works at 160 signs mainly because it is wide. All its cards still share the same 20 writers. I kept 20 writers and took 640 signs (128 cards; 47 boxes finished): half-width .015, new-box mean covered in 36 of 47 (interval 63% to 86%). The real spread between boxes is .013, the standard error it reports .008. At 160 signs: 43 of 47.
   - So add an arm to E5 with 640 signs. The page says: avoiding repeats helps only for what is not repeated; writers still are. The sound way is several independent boxes, or new writers as well as new signs. Do not present no-reuse episodes as the cure.
   - "Only new signs" also means new scripts. Say "new scripts and signs".
   - "Twenty writers matter more than 160 signs" holds for pixels in this family. Say so, or repeat it with stroke directions.
3. **Wording about published papers.** Snell et al. and Chen et al. state how many test episodes their 95% intervals come from; they do not claim that these cover new classes. Write: "This interval answers how well the average over this box is known. Readers often take it for more." Never "papers' intervals are wrong" or "too narrow". Lafargue et al. are the source for the two readings.
4. **Intervals over worlds** (E3, E6): t interval of paired differences, as the module does everywhere.
5. **Ties.** The page says ties count against the query and that none are expected. The code counts them *for* the query, and there are some (5 among a seventh of the test queries). Make both say the same and print the count.
6. **Practice 5** asks what neither interval covers; section 8 answers exactly that. Ask instead for the smallest correlation between the two methods' episodes at which the gap would be settled, had the episodes been shared.
7. **Generator history** goes in the data note, with one sentence on the page: the difficulty was set by hand so that simple rules land between floor and ceiling.

### Required, sm-shared/glyphs/ (then I freeze it)
1. **Pictures frozen now:** nothing in `_parts`, `render`, `_blur`, `_script`, `make_glyphs` may change a pixel. Full SHA-256 of `make_glyphs(0).images`: `62d6eb585bb1483e3519e89bca0a139ff57e42b9b5826e9db3af5f2df84ae429`. The test compares the full value; if it differs on another machine, it reports the largest pixel difference instead of failing silently.
2. **`sample_episodes`: `query_writers=None`.** Support from some writers, queries from others (M3, M6, and Omniglot's original task). Today both come from one pool.
3. **`sample_episodes`: `label_groups=None`**, a list of N lists of signs; label n is always drawn from group n. M39 needs fixed labels; today every label is shuffled and there is no way round it.
4. **`rows_of(world, signs, writers=None)`** returning rows of `flat()` and class labels 0..C-1, for ordinary classifier training and pair sampling (M4, M5, M8, M40).
5. **`disjoint_episodes(...)`** (no drawing used twice), now only in a pilot, because M6 needs it.
6. **Simple rivals in the shared folder:** `centre(images)` and `stroke_features(images)` in NumPy only, tested, printed by every lesson.
7. **`exact.py`:** readable names, a docstring with the condition (one shot, each class judged separately), ties lose, unused `S` removed, returns the mean and the values per sign; the test lists every episode of 4 signs x 3 writers.
8. **`net.py`:** a teaching file: no star import, no change of environment variables on import, full names, `train` returns the encoder only, unit-length option in `feats`.
9. **Refuse wrong use:** a sign listed twice, too few signs or writers: ValueError, not `assert`.
10. **State two limits:** changing `signs` can change later scripts (with 40 signs a script, 3 of 12 scripts stayed the same), so choose it once; and the gap of 2.0 is between clean signs. After one ordinary slant, stretch or tilt, 24 to 39 pairs in a world come closer than 1.5, and 5 to 9 of the 160 test signs then have such a neighbour among the training signs. That is ordinary likeness, not a leak; M3 may use it.

**Later rows.** M3: split by sign, family or script by choosing sign numbers; by writer with change 2. M9 to M12, M20 and M31: served as it is. M4, M5, M8, M39, M40: changes 3 and 4.

### Answers to the open questions
- Border with M6 as proposed: this row shows what an interval over episodes covers; M6 builds the protocol.
- The glossary entry stays as it is: catalogue changes need the owner's approval.
- n_ep, v_class, v_support, v_query, C, u, Delta, d and the word "box" are accepted.

### Addition to the design review (25 December 2026, late results)
- The 13 boxes missing from the 640-sign test never finished: `make_glyphs` was looking for a sign that did not fit, without end, in a 32-script world. The result stays 36 of 47. If E5 uses more scripts, draw all worlds first.
- Validation signs of world 0, stroke directions with my settings: .751, .903, .538, .769 (5w1s, 5w5s, 20w1s, 20w5s). The rival was not favoured by the choice of test signs.
- Stroke directions joined to the features of the one trained encoder, test signs: .831, .950, .643, .865, against .821, .945, .613, .841 for the encoder alone. One training: a hint, not a result for the page.
- Final floors come from `rivals.py`: centred pixels .568, stroke directions .752 at 5-way 1-shot, test signs, every episode. The tables above used whole-pixel centring and wrapped borders; the page uses the new values.
- Near pairs counted by bending the strokes (16 to 30) replace my count made by bending pictures (24 to 39). Strokes are what a writer bends.

## Answers to the design review, and the plan as frozen before the final runs (author, 25 December 2026)

**Shared program, change after the review: a family that finds no room is started again.** World 9003 (30 scripts) could not be made: the first sign of one family left no room for three look-alikes and `_script` gave up after 5,000 refusals. With the coordinator's leave it now drops the unfinished family and draws a new first sign from the same random stream, at most 10 times for one script, then raises the same clear ValueError. Only worlds that used to stop can change. Rate and checks: `data-provenance.md` and the author record in `review.md`.

| Review point | What was done |
| --- | --- |
| 1 strong rival without training | centred pixels and stroke directions in section 9; main comparison is trained encoder minus stroke directions; the misconception is corrected |
| 2 interval | the usual interval is right for its own question, said first; no-reuse at 160 and at 640 signs; the sound way is several independent boxes; "new scripts and signs"; "for raw pixels in this family" |
| 3 wording on papers | the sentence asked for stands on the page; Lafargue et al. are the source of the two readings |
| 4 intervals over worlds | t intervals of paired differences over ten worlds |
| 5 ties | count as wrong in every program and in the lab; the count is printed |
| 6 practice 5 | asks for the smallest correlation |
| 7 generator history | data note, and one sentence in section 1 |

**Plan.** Replaces section 9 where they differ. Worlds 200, 201 and 202 had been looked at, so they are left out.

- E1 spread: world 204, encoder trained in world 0. Three rules, 1 and 5 shots. Success as before.
- E2 ways and E4 pairing: world 203. Untrained encoder of seed 203.
- E3 shots and E6 descriptions: worlds 220 to 229 together, one training each, learning rate .002 and penalties from `tune.py` (validation signs of world 0; the grid was extended downwards for raw pixels, whose best value .01 lies inside it). Main comparison: trained encoder minus stroke directions, 5 ways, 1 shot. Success for "training on other signs helps": its interval lies above 0. Otherwise the page says that it is not settled.
- E5 boxes: seeds 20000 to 20199, 32 scripts, the first eight being the small box. Target: the mean of the 199 other boxes, never one that holds the box itself (instead of a second set of 200, to halve the computing; the error of that mean is about a fourteenth of the spread between boxes). Writers alone: seeds 20400 to 20404, 20 groups each. Scripts and signs alone: 20500 to 20504, 20 sets each. Sentences follow the Wilson intervals: "it looks like a cure" stays only if the interval at 160 signs holds 95%; "with 640 it is not" only if the interval at 640 signs lies below 95%.
- Opening: the cards ranked 30th from below and 30th from above among the 600 of world 203, whatever they score.
- **Added after the plan was fixed and its results were known** (coordinator, from M4's design review): a linear map learned from the 360 training signs on the stroke directions (`linear_map.py`, `added_rule.py`), scored once on the worlds and cards of E6. Nothing else was run again.
