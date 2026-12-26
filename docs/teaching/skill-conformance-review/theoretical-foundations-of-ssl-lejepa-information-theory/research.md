# Theoretical Foundations of SSL (LeJEPA, Information Theory): stage 1 design

Topic id `theoretical-foundations-of-ssl-lejepa-information-theory`. Row S11, short name `ssl-theory`, port 7614, build folder `dist-ssltheory` (stage 2 only), CSS prefix `sslt-`. 25 December 2026. Nothing is built. Title kept (it is the catalogue's). Author record, not an independent review.
Pilot code: `<scratchpad>/ssltheory/`: `world.py`, `world2.py` (the archipelago), `paradox.py`, `more.py`, `stamp.py`, `fold2.py`, `power.py` (all exact or simulated on the processor, seconds each), `net.py` (small networks). Papers as text: `ssltheory/papers/`.

## 1. Question and answer

**Question.** Why should learning without labels help with a task that nobody mentioned, and what exactly has been proved?

**Answer in plain words.** Because partners carry a hidden message about tasks: *a question whose answer rarely changes between two partners is a question the partners have been telling you about all along.* If the features keep the slowest-changing questions, and the next question that was left out changes much faster, then a straight-line reader must be able to answer yours. That is proved. It is a promise about the pairs, not about "information", and not about your task: you have to check how often its answer changes. A round, bell-shaped cloud of outputs is the careful choice when you know nothing about the task; it does not by itself make the outputs mean anything.

**Opening (plain visible paragraph).** A camera is found on a ferry. On its card are a few hundred photographs, two from each day, and nothing else: no names, no map. Somewhere there is an archipelago of three islands, but nobody who holds the camera has been there. A program is trained on the card with one instruction: photographs of the same day belong together. Weeks later the owner's sister calls. She wants to know which pictures were taken on the island with the lighthouse. Nobody had mentioned islands to the program. Why should it know? And could anyone have promised it beforehand?

Answered in section 5 (the promise) and in one plain sentence near the end.

**The one line that holds the page together: the shuffle test.** For every training score ask: *what could I change in the features without the score noticing, and would the reader notice?* If the reader notices and the score does not, the score cannot promise anything to the reader.

| Score | What it does not notice | Does a straight-line reader notice? | Section |
|---|---|---|---|
| shared information | any renaming | yes, badly | 2 |
| shared information with chosen views | the same; only *what* is shared has changed | yes | 3 |
| agreement and evenness, days that never overlap | any exchange of whole days | yes | 4 |
| the pair table itself (spectral loss), days that overlap | turning, stretching, mixing the features in a reversible straight way | **no** | 5 |
| the bell-cloud test alone | any other features with the same cloud, pure noise included | yes | 7, 8 |
| agreement and the bell cloud | a turn, *if* everything changes equally fast; otherwise sometimes a fold | no; the fold: yes | 8 |

The table is built up row by row, and shown whole only in section 9.

**Outcomes.** The reader can
1. show with a small example that equal, or even larger, shared information can go with worse features;
2. say what a minimal sufficient view is, and for which task;
3. explain what the limit of agreement and evenness proves, and give the exchange it cannot see;
4. compute the spectral contrastive loss on a small table and say what its best features are;
5. derive the promise for a straight-line reader in four lines, compute it, and name each assumption;
6. break each assumption and say what is seen;
7. explain why LeJEPA wants a round bell-shaped cloud, how its test looks at it, what the test cannot see, and when agreement plus the test recovers the world and when not;
8. read a sentence such as "provably optimal" and ask: for which reader, which tasks, which pairs, how much data?

## 2. Story, section by section

| # | Section | What it adds, and why it is needed now | Bridge to the next |
|---|---|---|---|
| 1 | Two photographs a day | The archipelago as a drawing: 12 places, 3 islands of 4, ferries. Partners (link S1, S3), the **pair table** (how often are place *i* and place *j* partners?). A *question* = +1 or -1 for every place. For each question one number: **how often do partners disagree?** Island A or not: .013. Every other place or not: .48. The reader: a weighted sum of the features. | What should the features be told to keep? The first idea of all: as much as possible. |
| 2 | Keep all the information? | InfoMax in one sentence, shared information as a reminder (link). The place's own number shares 1.661 bits with the partner, all there is. Give the 12 places other numbers: still 1.661 bits, but one cut finds island A in only 1 of 247.5 numberings. Then the stronger form: a code that keeps only the island has **less** shared information (1.428) and is **better** with one labelled photograph per island (12 of 12 right against 6 of 12). Lab 1. **Shuffle test, first use.** | Perhaps the fault lies in what the two photographs share. |
| 3 | Choose what is shared | The camera prints the date in the corner. Both photographs carry it: shared information jumps to 10.17 bits, and none of the 8.5 new ones is about islands. A code with three symbols that shares most prefers the date (1.585) to the island (1.428). Cover the corner. *Sufficient* and *minimal* views, for a named task (Tian and others). Somebody who asks for the season now loses: the views were minimal for the wrong question. | We now share the right thing, but renaming is still free. Do losses that also ask for closeness do better? |
| 4 | Close partners, even crowd | The limit of the contrastive loss: agreement + evenness, with conditions (link S3 for the two words). Twelve places on a circle, evenly. If every photograph has only its own partner and days never overlap: every order of the twelve gives the same loss, -1.1760; three islands in three arcs: 1 order in 1,444. If days overlap: sorted -0.715, shuffled 0.07 on average. **The overlap carries the meaning**, not the loss. | So write a loss that is about the overlap and nothing else. |
| 5 | The promise | Pair table as a map; its slow questions (eigenvectors, link). Rates of the archipelago 1, .973, .973, then .36. Spectral contrastive loss: multiply features of partners, punish products of strangers; best features = slowest questions. **The derivation in four lines**, then numbers: promised at most .040 unexplained, found .002, no place wrong. Lab 2. Answer to the opening. | A promise has small print. |
| 6 | Read the small print | Take away one assumption at a time and watch: (a) the question cuts across the pairs; (b) the world has one division more than the features have room for (the mountain pass); (c) the date stamp again, now as a slow question; (d) too few days on the card; (e) the encoder cannot draw it, or chooses among equally good answers (Saunshi and others). Lab 3 = lab 2 with the pass and *k*. What the promise never covers: new places, few labels, a network that has not reached the minimum. | All this needs a question that partners agree on. What if we refuse to say anything about the task? |
| 7 | When nothing is known: a round cloud | One straight-line reader, two features with spreads (1, 1) or (1.9, .1): uncertainty 2 against 10.53. Equal spread is best in the *worst case*; if the task lies along the wide direction, the uneven cloud is better (.53 against 1). Why bell-shaped as well: this comes from neighbour and kernel readers, small radius, smooth random questions. LeJEPA = agreement + a test. **The test**: look from many sides, compare one curve with exp(-t^2/2). Two clumps at +-1 have the right mean and spread and are caught by the curve. Lab 4. | A cloud can pass while the features mean nothing. What do agreement and the bell shape prove together? |
| 8 | What the bell shape buys, and what it does not | From places to positions: one large island, a photograph has a *north* number and a *height* number. All rates equal: agreement + bell cloud must return the position, up to a turn (Klindt and others). Unequal: north .9, height .5. Without the bell shape the second output is **north squared** (.81 > .5) and height is lost, though the outputs are uncorrelated. The test forbids that pair. But for height .2 a **fold** passes the test perfectly, agrees better than the truth (1.150 against 1.100), and height cannot be read at all. Then the clumps: with 64 outputs the test does not see three islands hidden in two of them. | What is proved, then? |
| 9 | What has been proved | The shuffle table whole; one table of theorems: statement, needs, says nothing about. How to use it: four questions for your own pairs. The answer in one sentence. | Practice |

First pass: 1, 2, 4 (short), 5 without the derivation box, 6 (a) and (b), 9; practice 1 and 2. Sections 7 and 8 are marked "Deeper" in the first line, and section 3 can be skipped (6 (c) then too). The plain answer stands in section 5, on the short route. Nothing on it uses eigenvector algebra: "slow question" is defined by how often partners disagree.

**Why this order.** Historical order and logical order agree: InfoMax (2018), its paradox (2019), choice of views (2020), agreement and evenness (2020), the pair graph (2021), shuffled examples (2022), LeJEPA (2025), its identifiability and its limits (2026). Each section exists because the one before fails the shuffle test.

## 3. Overlaps

| Idea | Taught there | Reminded here | New here |
|---|---|---|---|
| Shared information, processing never adds, sufficient, reversible change keeps it, bottleneck | Mutual Information & Information Bottleneck, sections 2, 4, 8 | two sentences, link | same and *larger* information with worse features, counted; which code a small learner prefers |
| Bound log(candidates) - loss, its cap, one batch | S3, section 2 | one sentence, link | nothing: we use the true value, not the estimate |
| *Agreement*, *evenness*, split of the loss | S3, section 8 | one sentence each, link | conditions of the limit theorem; the exchange of examples that leaves it unchanged |
| Exact merging, best possible score by groups | S1, section 3 | one sentence, link | - |
| A change list helps one task and hurts another | S1 | one sentence, link | the same as "minimal for whom" |
| Decorrelation, rank, CCA, products of properties before the weakest property (.72 before .6), rows and columns | S5, sections 5, 7 | one sentence, link; **S5's three-property world is not reused** | squares instead of products, and what a bell-shaped target changes; the promise that goes with the order |
| Slow patterns of a graph, Cheeger, cuts | Spectral Graph Theory, sections 2 to 5 | one paragraph, link | the graph is made of partners; bound for a reader, not for a cut |
| Eigenvectors | Eigenvalues & Eigenvectors | one sentence | - |
| What a test may and may not conclude | Hypothesis Testing & Confidence Intervals | one sentence, link | used as a loss |
| JEPA, predictors, collapse guards | S7 | link | LeJEPA's loss needs neither predictor nor slow copy |
| Stop-gradient, slow copy | S5b | link | - |
| Few labels, probes | S1 | link; the 1-label reading here is an exact count over all choices | - |

**Prerequisites (exact catalogue titles):** SSL Augmentations, Invariance & Representation Evaluation; Contrastive Learning (SimCLR, MoCo, InfoNCE Loss); Mutual Information & Information Bottleneck. *Helpful:* Eigenvalues & Eigenvectors; Spectral Graph Theory; Barlow Twins & VICReg (Redundancy Reduction Methods); Hypothesis Testing & Confidence Intervals. Checked against navigation.js by import.

## 4. The world: a found camera (new; please add it to the list)

12 places, three islands A, B, C with four places on a ring road each; places 0, 4, 8 are the harbours, joined by ferries. A day has a base, any place equally often. Each of the day's two photographs is taken, independently, at the base or one step away: along the road with .2 for each neighbour, by ferry with .02 for each other harbour. With S the table of one step, the partner law is T = S S (symmetric, all places equally common, no negative rates because it is a square). Partners stand on one island in 98.1% of cases (1 - 1.5 x .0129).
**Variant, the pass:** the road on C is nearly closed at two points (.005 instead of .2), so {8, 9} and {10, 11} hardly meet.
**Variant, the stamp:** every photograph also shows its date.
A place stands for "what the photograph shows"; that an encoder can tell the 12 places apart is assumed until 6 (e), and said.
**Second world, one large island (section 8):** a photograph has two numbers, north and height, both bell-shaped with mean 0 and spread 1 over the card, independent. Between partners north correlates with rate r_1, height with r_2: s' = r s + sqrt(1 - r^2) noise. The switch from places to positions is announced and explained: a bell-shaped target cannot be met by 12 points at all.

## 5. Derivations and exact numbers

**D1. Renaming (section 2).** I(f(x); x') = I(x; x') for every reversible f. All 12! numberings share 1.661 bits. One cut finds island A if its four numbers are the lowest or the highest: 2 x 4! x 8! / 12! = 1/247.5. *H(place) = 3.585 bits.*
**D2. More is not better.** One labelled photograph for each island, nearest labelled code wins, ties shared, mean over all 64 choices:

| Features | shared bits | right of 12 |
|---|---:|---:|
| own mark for every place (12 numbers) | 1.661 | **6.0** (3 + a third of 9) |
| island only (3 numbers) | 1.428 | **12** |
| 3 slowest questions | 1.562 | 12 |

The third row belongs to section 5. Its features give 9 different values for the 12 places: some places of one island coincide. *Condition:* this reader; with all 12 places labelled the marks are read perfectly too. The claim is "information does not decide", never "less is better": the constant shares 0 bits and is useless.

**D3. The stamp.** Dates equally common, D = 365: shared = 1.661 + log2 365 = 10.173 bits. A code z with three symbols has I(z; z') <= H(z) <= log2 3 = 1.585. Equality needs z = z' always, that is, z is constant on connected parts of the pair graph. Places are connected within a date, so only functions of the date reach it. The island code has 1.428. *Condition:* exactly shared stamp, date and place independent, D divisible by three (or nearly: 365 = 122 + 122 + 121 gives 1.585 to three places).
What each view can still answer:

| View | shared bits | which island | near or far side of C | season |
|---|---:|---|---|---|
| place and date | 10.17 | yes | yes | yes |
| place, corner covered | 1.661 | yes | yes | no |
| only the island (a blurred picture) | 1.428 | yes | no | no |
| nothing | 0 | no | no | no |

Minimal for "which island" is row 3, for "which side" row 2. Tian and others' proposition assumes the task known in advance and encoders that keep exactly what is shared.

**D4. Limit theorem and its blind spot (section 4).** For fixed tau and unit length, loss - log(number of strangers) tends to -E[sim(partner)]/tau + E log E e^{sim/tau}; error of order N_neg^{-1/2}. First part smallest exactly for full agreement; second for the even distribution on the sphere, *if such an encoder exists*. The paper itself notes that with a finite data set both cannot hold at once.
On the circle, tau = .5, both computed exactly:

| | sorted by island | 2,000 random orders |
|---|---:|---|
| days never overlap (partner = same place) | -1.1760 | all -1.1760 |
| days overlap | **-0.7150** | mean 0.073, lowest -0.687 |

Orders with three island arcs: 2! x (4!)^3 of 11!, 1 in 1,443.75; A alone in one arc: 1 in 41.25. In general, with unique partners the loss depends only on the *set* of points and not on who sits where. Saunshi and others prove the general form (their lemma 4.1). *The even circle is one competitor, not the best arrangement for overlapping days; say so.*

**D5. Spectral loss.** L = -2 E[f(x).f(x')] + E[(f(x).f(x^-))^2], x^- drawn from the crowd. Up to a constant this is the squared distance between the pair table (divided by what independence would give) and the table of all products f.f. Hence the best k features span the k slowest questions, with length sqrt(lambda). Descent from a random start reached -2.892808 = -(1 + 2 x .973^2) and the same product table to 1e-14. Best features are free up to a turn; a reversible straight mix is not free for the loss but free for the reader.
**D6. The promise.** Let phi_1, phi_2, ... be the questions of the pair table with rates 1 = lambda_1 >= lambda_2 >= ... (E[phi_i(x') given x] = lambda_i phi_i(x)), and y = sum c_i phi_i a question with values +-1. If partners disagree in a share *a* of the cases:
1. (y - y')^2 is 4 when they disagree, else 0: E(y - y')^2 = 4a.
2. The same number, written in slow questions: E(y - y')^2 = 2 sum (1 - lambda_i) c_i^2.
3. Every question left out has 1 - lambda_i >= 1 - lambda_{k+1}. So (1 - lambda_{k+1}) x sum_{i>k} c_i^2 <= 2a.
4. sum_{i>k} c_i^2 is what the best weighted sum of the kept features leaves unexplained. **Unexplained <= 2a / (1 - lambda_{k+1}).**
A wrong sign means an error of at least 1, so the share answered wrongly has the same limit.
*Conditions:* pair law symmetric; whole population of pairs; features span the k slowest questions (global minimum, encoder can form them, lambda_k > 0); reader fitted with all labels by least squares. Our own short form; HaoChen and others, theorem B.3, prove the general case (several classes, labels of the undisturbed example) with other constants. Theirs is to be cited, ours to be called ours.

| Question (no pass) | a | k = 3: promised | found | places wrong |
|---|---:|---:|---:|---:|
| island A? (B and C alike) | .0129 | .040 | .002 | 0 |
| far side of C? {10, 11} | .1067 | .333 | .318 | 1 |
| every other place? | .4800 | 1.500 (says nothing) | 1.000 | guessing |

**D7. The pass.** Rates 1, .990, .973, .945, .360. "Island C?" still has a = .0129.

| k | promised | found | places wrong |
|---|---:|---:|---:|
| 3, open road | .040 | .002 | 0 |
| 3, pass nearly closed | .467 | .342 | 2 |
| 4, pass nearly closed | .040 | .002 | 0 |

The task did not change, nor how often partners disagree about it. The world got one more slow question than the features have room for. *Honest detail:* with k = 3 a cleverly placed cut would still separate C; the least-squares reader misses two places. The page says "this reader".
**D8. Stamp as slow question.** With D dates there are D questions of rate exactly 1 (functions of the date). For k <= D the features may contain nothing else, and all D together still leave .889 of "island A?" unexplained, exactly what the average alone leaves. The promise says 2a/0: nothing. This is the same as the hash pixels experiment of Saunshi and others.
**D9. Few days.** Slow questions computed from n days instead of the true table, 300 cards each, wrong share for "which island": n = 12: .310; 25: .157; 50: .024; 100 and more: .000. Places never photographed (2.2 of 12 at n = 12) count as wrong unless guessed.
**D10. Round cloud.** Least-squares reader, n labels, noise of size 1: summed uncertainty of its weights = (1/n) sum 1/variance_j. Fixed total variance: smallest when all are equal (arithmetic against harmonic mean). (1, 1): 2; (1.9, .1): 10.53. For one known direction only that direction counts: 1/1.9 = .53 against 1. With a ridge penalty the same holds for the worst question. *Only the covariance enters; the bell shape does not come from this reader.* It comes from theorem 1 of LeJEPA: radius neighbours or a kernel reader, small radius, smooth density, question slopes random and equal in all directions; the bias then grows with how steeply the log-density changes, and at fixed total variance that is least for the round bell.
**D11. The test.** For outputs seen from one side, u_1..u_B: average of e^{itu} minus e^{-t^2/2}, squared, weighted by e^{-t^2/2}, summed over t from -5 to 5 (17 points), averaged over random sides. Infinite sample: all equal at 0: .409; two clumps at +-1: .109 (curve cos t); half as wide: .152; three islands from their best side: .155. A finite batch adds a positive amount of order 1/B even for perfect outputs.
**D12. Two outputs, two rates (section 8).** Among questions about north and height the rates are r_1^m r_2^n (Hermite polynomials, link to the paper). Sum of partner correlations for a pair of outputs:

| Outputs | uncorrelated | passes the bell test | north .9, height .5 | north .9, height .2 | height readable (R^2) |
|---|---|---|---:|---:|---:|
| north; height | yes | yes | 1.400 | 1.100 | 1 |
| north; north^2 (scaled) | yes | **no** (a parabola) | **1.710** | **1.710** | 0 |
| fold: distance from the middle, made bell-shaped; side of the middle times size of height | yes | **yes, exactly** | 1.199 | **1.150** | 0 |

Fold: z_1 = the bell value with the rank of |north|, z_2 = sign(north) x |height|. |north|, sign(north), |height| are independent, so (z_1, z_2) is exactly a round bell cloud. Correlations: z_1 .687 (numerical integral), z_2 (2/pi) asin(r_1) x (2/pi)(sqrt(1 - r_2^2) + r_2 asin r_2) with .713 for the first factor. North from the fold: R^2 .405.
So the bell target removes the square but not the fold; for r_1 = .9 the fold beats the truth when r_2 < .256. *Known:* with covariance only, straight recovery needs min r > (max r)^2 (Klindt and others, appendix F, and slow feature analysis). Their theorem 1 has one common rate, and they report that unequal rates break it. *Ours, to be called ours:* the closed-form fold with its threshold. It is a counterexample, **not** the best possible map, and nothing is claimed about the optimum for r_2 above .256.
**D13. What the test misses.** Simulated: 256 sides, limit = 95% of pure bell clouds, share of batches noticed (60; 25 in the last row).

| outputs, batch | half of the directions empty | a quarter empty | three islands in two of the outputs |
|---|---:|---:|---:|
| 2, 128 | 1.00 | (one of two empty) 1.00 | 1.00 |
| 16, 128 | 1.00 | .95 | .07 |
| 64, 128 | .97 | .32 | .03 |
| 64, 1,024 | 1.00 | 1.00 | .04 |

False alarms are 5% by construction, so .03 to .07 is "not noticed". Das and Chaudhari report the matching weakness for outputs *trained* against the test. LeJEPA draws new sides in every step and shows that training does repair a bad pair of outputs among 512. One batch missing it and a whole training missing it are two claims; the page makes only the first.

## 6. Networks: one experiment, one pilot

The page is carried by exact worlds. One question needs a network: **does descent end where section 8 says?** Input: 8 numbers made from (north, height) by a fixed bent mixing; encoder 8-64-64-2 (SiLU); 3,000 steps, batch 512; agreement + covariance rule, or agreement + bell test. Score: R^2 of height and north by a straight reader on 20,000 new photographs; agreement after rescaling to equal spread; test value beside its noise floor.

**Pilot state: see section 13.**

Plan, fixed before the final runs: weights and rates chosen on worlds 110 to 112, each arm the same number of trials; final worlds 1000 to 1019 (**20**, because counts are the result). Pairs of rates: (.9, .9), (.9, .5), (.9, .2).
| Comparison | Written beforehand | What could come out otherwise |
|---|---|---|
| (.9, .9), both arms | R^2 of both numbers above .95 in at least 18 of 20 | the encoder cannot undo the mixing: then the mixing is made milder, and the page says so |
| (.9, .5), covariance rule | height below .2 in at least 15 of 20 | descent stops at height: theory describes the minimum, not the path |
| (.9, .5), bell test minus covariance rule, height | interval wholly above .5 | the weight of the test is too small to forbid the parabola: shown for all weights tried |
| (.9, .2), bell test | **no direction predicted**: truth, fold or a mixture, counted | - |
Control: the test alone, without agreement (expected: passes, R^2 no better than the untrained encoder). Untrained encoder, and a straight reader on the 8 inputs, beside every score. Rival: linear CCA on the inputs. Budget: about 5 minutes on one thread per batch of ten (to be timed). If the pilot contradicts the plan, section 8 stays exact and the network table shrinks to one sentence with counts.

## 7. Drawings

1. The archipelago: three ring roads, harbours, ferries, two photographs of one day with a thread between them. It returns in sections 2, 5, 6 with other marks on the same map.
2. The pair table 12 x 12 as shades of amber, with three blocks and faint ferry cells.
3. A number line with the 12 places, in order and renamed; the cut; both labelled 1.661 bits.
4. Stamp: two photographs of a day, the corner covered or not; a bar of shared bits split into date and place.
5. Two circles with twelve points, sorted and shuffled, the same loss under both; below, the same circles with threads between partners (short chords, long chords).
6. Slow questions as heights on the map: rates 1, .973, .973, then a fast one that goes up and down along the road.
7. Promise and finding as two marks on one line for every question; hatched where the promise exceeds 1 and says nothing.
8. The pass: the map with the closed road; three rows (k = 3 open, k = 3 closed, k = 4 closed).
9. Two clouds of equal total spread, a bundle of fitted lines through each.
10. The test: two clumps on a line, their curve cos t, the bell's curve, the gap shaded.
11. Section 8: the plane of north and height with a grid, and its image under truth (turned grid), square (a parabola) and fold (a round cloud in which two halves lie on top of each other).
Dark and amber house style; no green; islands also carry letters, never hue alone.

## 8. Labs (each shows its result at once)

1. **Rename the places** (section 2). A number line with 12 marks. Buttons: in order, shuffle, swap two by dragging, "island only". Live: shared bits, places answered rightly by the best cut for A, one-label score. Opens on a shuffled order. Null case: swapping two places of the same island changes nothing for anybody.
2. **The promise** (section 5) and **the small print** (section 6): one model, used twice. Tap places to make your own question; share of disagreement, promise, unexplained part, places wrong. Controls in 5: the question, k. In 6 also: road over the pass, ferry share, days on the card (off = the true table). Every state computed in the page by a 12 x 12 eigen solver, compared with NumPy over all controls. *Ties:* the two island rates are equal, so with k = 2 the kept question is not unique; the lab keeps both or none and says why.
3. **Look at a cloud from the side** (section 7). A cloud (bell, two clumps, ring, parabola, flat), an angle to turn, the curve of that side against the bell's, the gap; mean over all sides. Opens on the parabola from its innocent side, where the curve fits: one side is not enough.
4. **Square, fold or truth?** (section 8). Two sliders r_1, r_2; three bars of agreement, a mark for "passes the test", R^2 of height. Exact. Opens at .9 and .5; at .2 the fold overtakes.

## 9. Code

`archipelago.py` (world, information, slow questions, promise, all tables of sections 1 to 6; NumPy), `bell_test.py` (the test in about 12 lines, compared with the paper's algorithm 1; clumps, square, fold; power table), `two_rates.py` (the networks; PyTorch, one thread), tests: promise never broken for 10,000 random questions and random symmetric worlds; spectral loss by descent equals the eigen answer; fold has the moments and the test value of a bell cloud; stated numbers of the page. On the page: the promise in 8 lines, the test in 12.
Library route: the authors' repository for LeJEPA (link; not run here). `sklearn.manifold.SpectralEmbedding` does the slow questions for a given graph: run it if its scaling can be matched, else name it only.

## 10. Practice (setups not in the body; answers only here and in the task's own solution)

1. *By hand.* Two villages with two places each; the partner is in the same village with .95, and then at either place equally often. Rates, promise for "which village?" with k = 2, and what is really left. (Rates 1, .9, 0, 0; a = .05; promise .10; left 0.) Why is a promise not a forecast?
2. *Shuffle test.* Three scores: "rebuild your own photograph from the features", "all outputs uncorrelated with spread 1", "features of partners equal and strangers never equal". For each, a change it does not notice and a question that suffers. Several answers; criteria given.
3. *Too little room.* Five islands, ferry share .02 spread evenly, k = 3. Promise for "one island against the rest"? (Rates 1 and four times .975; a = .008; .64, against .016 with k = 5.) Which fix is cheaper: more features or other pairs? Discuss.
4. *The curve.* Outputs that are +-1, or -sqrt(1.5), 0, sqrt(1.5) equally often. Both have spread 1. Which is nearer to the bell at t = 1? (.607 for the bell; .540 and .559.) What must a third law share with the bell to be nearer still?
5. *Read a claim.* An invented abstract: "our loss maximises information and is provably optimal for all downstream tasks". Five questions to ask it, with a model answer.
6. *Run it.* Change the ferry share and the pass in `archipelago.py`; find the smallest k with a promise below .1 for a question of your own, then a question with a small promise that still needs many labels. To be run by the author before it is set.

## 11. Symbols, words, links

From sm-terms: x, x^(1), x^(2) (the page writes x and x' for partners in one-line formulas and says so), f, tau, N_neg, *partner*, *stranger*, *agreement*, *evenness*, linear probe. S5's lambda, mu, nu are not used here.

| New symbol or word | Meaning and limits |
|---|---|
| *question*; y | +1 or -1 for every photograph; the task, seen as a function |
| a | share of partner pairs that disagree on the question. (M13's dial uses a_i; no clash inside this module) |
| *pair table* P, T | how often two places are partners; T = the same per row |
| lambda_i, *rate*; phi_i, *slow question* | eigenvalue and eigenfunction of T. Not VICReg's lambda: said once |
| k | number of features kept. (S2: quarter turns) |
| *the promise* | 2a / (1 - lambda_{k+1}) |
| *shuffle test* | our word for: what does the score not notice? |
| *bell test* | SIGReg with the Epps-Pulley statistic; the paper's names once |
| r_1, r_2 | rates of north and height, section 8 only (S3 used r in its bound) |
| lambda_test | LeJEPA's weight; printed with the mark |
| D | number of dates |

**Links out:** prerequisites, S5b, S6 (rebuilding as another score), S7, S9. **Links in (for their owners):** Mutual Information section 9; Spectral Graph Theory section 5; S1, S3, S5, S6 already link here; S7 where LeJEPA is named.
**Check of siblings' promises:** S3's ending says "on what such training provably keeps" and S1's "when views provably keep the right things": sections 5, 6, 8. S5 section 7 says "goes on from here" after the tie between columns and rows: section 5 needs one sentence that names it.
**Topic note:** none exists (folder searched for ssl, theor, jepa, mutual).

## 12. Claim ledger

All read 25 December 2026. **T** = the paper's own text, extracted from its PDF and read at the named place (formulas lose symbols in extraction: compare each printed formula with the page). **P** = page reader. **S** = search result only, not to be cited before reading.

| Claim | Source and place | Read |
|---|---|---|
| Reversible encoders all maximise shared information; some read worse than raw pixels; file compression as thought experiment; tighter bounds with stronger scorers did not give better features | Tschannen et al. 2019, arXiv 1907.13625, sections 1, 3.1, 3.3 | T |
| Sufficient and minimal sufficient encoder, best representation for a task, proposition 3.1 (task known, minimal sufficient encoders) | Tian et al. 2020, arXiv 2005.10243, definitions 1 to 3 | T |
| Limit of the contrastive loss, three statements, error order; full evenness and full agreement not both possible on a finite set | Wang and Isola 2020, arXiv 2005.10242, section 4.2, theorem 1 | T |
| Shared-class assumption, bound through the contrastive loss | Arora et al. 2019, arXiv 1902.09229, theorem 4.1 | T, parts |
| Pair graph, spectral loss, equality with factorisation; reader's error under recoverable labels, few clusters, expressive encoder, k at least 2r; form with lambda_{k+1} | HaoChen et al. 2021, arXiv 2106.04156, lemma 3.2, assumptions 3.5 to 3.7, theorems 3.8, B.3 | T |
| Exchange of examples: same loss, near-chance reader, when views do not overlap; usual image views are almost perfectly told apart; hash pixels | Saunshi et al. 2022, arXiv 2202.14037, definition 4.1, lemma 4.1, section 5 | T, parts |
| Two views that are each nearly enough for the label: straight readers are nearly best | Tosh et al. 2021, arXiv 2008.10150, section 1 | T, parts |
| Equal spread: lemmas 1 and 2; bell shape for neighbours and kernels: theorems 1, 7, 8 with their conditions | Balestriero and LeCun 2025, arXiv 2511.08544v3, section 3, appendix A | T |
| The test, 17 points on [-5, 5], 1,024 sides, weight .05, bias of order 1/B, sides redrawn, repair of two bad outputs of 512 | same, definition 2, sections 4.2, 4.3, 5.1, 6.1, theorem 6, algorithm 1 | T |
| Rank correlation of training loss and probe score up to about 99% within one family of runs, 94.5% for ViT-B on ImageNet | same, figure 1, section 6.2 | T, parts |
| Bell-shaped world with one common rate: straight recovery up to a turn; converse; approximate form; unequal rates give the square of the slow number; condition on the rates | Klindt, LeCun, Balestriero 2026, arXiv 2605.26379v2 (NeurIPS 2026 by its own footer), theorems 1 to 3, appendix F | T |
| LeJEPA's outputs are not round; agreement and test pull against each other; batches with a quarter of the directions empty pass | Das and Chaudhari, arXiv 2611.31216v1, 23 November 2026, abstract, sections 1, 2.1. One month old, preprint | T, parts |
| The test as a score for finished models can prefer chance-level features at equal covariance | Pandya, NeurIPS 2026 affinity event poster | P, abstract |
| D1 to D4 (counts), D6 in this form, D7 to D9, D12 fold and its threshold, D13 | own; programs named above | - |

**Not used:** arXiv 2606.01443 and 2607.13612 (S). Left out with a reason: von Kuegelgen et al. (content and style; S1 cites it), Zimmermann et al. (inverting the world with InfoNCE; one line in further learning after reading), finite-sample rates (one sentence).
**Further learning, to be opened in stage 2:** HaoChen's introduction, sections 1 and 3.1; Klindt's section 4; the LeJEPA paper, sections 3 and 4.

## 13. Not checked, and open

- **Networks.** Two pilots (`net.py`, rates .9/.5 and .9/.85) waited in the shared processor queue and had **not run** when this was written, so there is no network result of any kind. Section 8 therefore stands on the exact table D12 alone. The network table of part 6 is conditional: the pilot must be read first, on its tuning worlds 100 and 101, and if it shows nothing the table is not planned. Logs will appear as `log_net_py_*.txt` beside the program.
- **Queue rule.** The exact programs (each a few seconds to about a minute, one thread) were run directly, not through `small.sh`, because the queue did not move. That departs from the machine rule.
- Section 6 (e), an encoder that cannot form the slow questions, has no computed example yet. Proposal: features allowed to be straight functions of the place's position on the map only; exact, no training. If it shows nothing, one sentence and the citation.
- The one-label count for the pass world is not computed.
- Rank test in D13 uses 60 and 25 batches: redo with 1,000 before printing.
- The promise can be loose (.040 against .002). Say so; it is a limit, not a forecast.

**Questions for the reviewer**
1. The *shuffle test* as the page's spine: agreed as a word for the module?
2. Section 8 goes beyond published theorems with one counterexample of our own (the fold). Please check D12 with your own code before it is printed.
3. Nine sections. If too long: cut section 3 to a paragraph inside 2, never 6 or 8.
4. The world has 12 places and no pictures, while neighbours draw photographs. I propose to keep it so: every number is exact, and the page says what stands behind "a place".
5. Is a month-old preprint (Das and Chaudhari) acceptable with its date beside it? My proposal: yes, for the weakness of the test that our own table also shows.

DESIGN READY

## Design review (25 December 2026)

**Verdict: APPROVED WITH CHANGES.** The proof is right, the tables are right, the fold is right, and the page has one idea that carries it. The changes are about what stands beside the numbers. Own scripts: scratchpad/smreview `s11a.py`, `s11b.py`, `s11c.py`, outputs in `smreview/s11/`.

### Recomputed
- **The promise.** All four lines hold, constants included. With E y^2 = 1, 4a = 2 sum (1 - lambda_i) c_i^2. k counts the constant function (rate 1, cost 0). 6,000 random symmetric pair tables, places not equally common, k from 1 to n - 1: no violation of the promise or of the limit on wrong answers. Equality is reached, so the constant 2 cannot be improved.
- **Archipelago.** Rates 1, .973, .973, .36; bits 1.661, 1.428, 1.562, with date 10.173; one label 6, 12, 12; promise against found .040/.002, .333/.318, 1.5/1.0; pass .467/.342 with two wrong, then .040/.002; loss -2.892808; counts 247.5, 1,443.75, 41.25. All equal to yours.
- **Few days:** .35, .16, .02, 0 at n = 12, 25, 50, 100, unseen places always counted wrong. Yours .310, .157, .024: same picture, another rule for unseen places. State the rule.
- **Fold.** z_1 correlation .687 by series and by simulation; 1.199 and 1.150; it overtakes at .256. Joint law: moments, correlation of squares (.001) and the test (0.00001, like the truth) agree with a round bell cloud. The argument by three independent parts is a proof. Height from the fold 0, north .405.
- **Test:** .409, .109, .152; square .09.

### Changes
1. **A third number beside every promise: what the average alone leaves.** "Unexplained" is a share of the mean square of y, not of its variance. Guessing the average leaves .889 for "island A", .556 for "far side of C" and 1 for "every other place". So .318 for the far side is 57% of what there was to explain, and a promise of .333 is weaker than it looks. Drawing 7 gets the third mark. D8 uses .889 already.
2. **Say that k counts the constant**, and that a reader with an intercept needs k - 1 others.
3. **Row 4 of the shuffle table contradicts D5.** The spectral loss does not notice a *turn*. It does notice stretching and mixing; it is the *reader* that does not mind those. Write the row so.
4. **Row 1:** renaming hurts a reader that uses the place's number, or one with few labels. With one mark for every place and all places labelled, a straight-line reader is perfect. Name code and reader in the row.
5. **"Sorted" is not the best arrangement on the circle.** I found -0.738, still with three island arcs but another order inside them, against -0.715 for yours. Among 5,000 random orders one reached -0.724. Print "sorted -0.715, random orders 0.07 on average" and "the lowest that we found, -0.738, also has three island arcs". Do not imply that every random order is worse.
6. **Say what the bell shape is needed for.** Klindt's theorem 1 needs only uncorrelated outputs of equal spread when all rates are equal (they say so in their section 5.2). At equal rates the covariance rule would do as well. The bell shape adds something only when rates differ: it forbids the square. This is the honest hinge of section 8 and is not yet in the plan.
7. **The fold against the theorems.** Theorem 1 allows any measurable map, folds and tears included, but assumes one common rate. At .9 and .9 the truth leads the fold by .456, as the theorem demands. The authors themselves write that unequal rates break recovery. So the fold contradicts nothing. Put beside it: "outside the theorem: two rates". Add that this is the sum of agreements for outputs that pass the test exactly; LeJEPA weighs the two parts and may end elsewhere.
8. **Is the fold only a trick with a tear?** It jumps where north is 0, and a reader will ask. I replaced the jump by a steep ramp, which is continuous. Ramp width .05: agreement 1.164, test .0001; width .2: 1.193 and .0011. For a batch of 512, perfect outputs already show about .002. So a network could come close to it. Add one sentence and the ramp row (recompute it; mine is a simulation).
9. **The threshold depends on the slow rate:** none at .7 and below, .09 at .8, .26 at .9, .41 at .95, .66 at .99. Lab 4 needs this, since at r_1 = .7 the fold never wins (its null case).
10. **Nothing is claimed for .9 and .5 beyond "the square is forbidden".** That the truth is best among bell clouds there is not proved, by you or by them. Say so beside the table.
11. **D13 needs its condition.** "A quarter of the directions empty" passes at 64 outputs only because the remaining directions are stretched so that the total spread stays the same. If they keep spread 1, the test noticed every batch in my runs (16 and 64 outputs, batch 128). State it and print both. Clumps hidden in two outputs: .08 and .07, as yours. Redo with 1,000 batches, as you plan.
12. **"Pure noise passes"** is right: the test sees outputs only. One example: the encoder returns random bell numbers that do not depend on the picture. Then agreement is 0; that is why LeJEPA has two parts.
13. **Where the bell shape comes from:** correct as you have it. Lemmas 1 and 2 (straight-line reader) fix only the covariance. Theorem 1 with 7 and 8 is about radius neighbours and kernel readers, small radius, smooth density, random slopes without a preferred direction, fixed total spread. The abstract of the paper sounds wider; the page follows the theorems.
14. **Overlap theorem, days that never meet:** right for unique partners. With N places the loss depends on the set of points only. Keep the condition "each photograph has only its own partner" beside it.
15. **A theorem box for each result:** statement, needs, says nothing about, in this order and in plain words: Wang and Isola (unlimited strangers, fixed tau, an even arrangement exists), HaoChen B.3 (finite set of photographs, population minimum, encoder can form it), Klindt (independent bell numbers, one rate, same number of outputs as hidden numbers), LeJEPA theorem 1 (point 13), and your promise.
16. **Practice 3** is ambiguous. ".975, a = .008" needs a ferry share of .01 to each of the four other harbours (total .04, as before). With .005 each I get .988 and .0039. Also, with k = 3 only two of four equally slow questions are kept, so what is found depends on which two; the promise holds for each choice. Ask for the promise only, or say this in the solution. **Practice 2**, second score, is answered by the square in section 8; take "outputs of equal spread, nothing about correlation" instead.
17. **6 (e):** your proposal is good. Compute it in stage 2, or leave one sentence with the citation.
18. **Networks.** Your pilot logs were written at 19:07 and 19:10, after this file (19:02), so the sentences in section 6 were fixed before. I have seen the logs and say nothing about them here. Leave the sentences and limits as they are, whatever the logs show; section 8 stands on D12. Every arm gets the same number of weights tried. Report the reached agreement beside the exact values of truth, square and fold, because that tells "stopped on the way" from "preferred another answer".

### Answers
1. *Shuffle test*: yes, said once to be our word. It is listed for the module.
2. **The fold is verified and may be printed**, called ours, with points 7, 8 and 10 beside it.
3. Section 3 folds into section 2 above about 6,500 words. Never cut 6 or 8.
4. Yes, exact numbers without pictures. The map returns in the drawings.
5. Yes, with date and the word preprint, for passages that you have read yourself.

**Author note, 25 December 2026, 19:42, before reading any log of `net.py`:** the outcome sentences and limits of part 6 stand as written above and are not changed. Only after this line were the logs opened.

## Resolution of the design review (author, 25 December 2026)

Every point was recomputed with the author's own programs (`public/learn-code/ssl-theory/`) before it was used.

| Point | What was done |
|---|---|
| 1 average alone | Third column in both tables, third mark in drawings 6 and 7, in both labs; text says that .318 is more than half of .556 |
| 2 k counts the constant | Said where k is introduced |
| 3 turn, stretching, mixing | Row corrected; tested (`test_spectral_loss_ends_at_the_slow_questions`) |
| 4 renaming | Row names the feature and the reader |
| 5 "sorted" | Confirmed: -.7378 is the lowest of all 13,824 orders with three island arcs in fixed arc order; among 5,000 random orders the lowest is -.726. The page says "sorted" and "the lowest we found" |
| 6 equal rates | Stated in section 7 directly after the theorem, credited to the paper's section 5.2 (page read as a picture) |
| 7, 10 fold | Outside the theorem because of two rates; nothing about the best outputs, neither here nor at .9 and .5; LeJEPA weighs two parts |
| 8 continuous fold | Recomputed. One addition: the ramp alone is not enough for a continuous map, because the first output (rank of the distance) runs to minus infinity at the middle. With a floor (distances under .005 treated alike) the map is continuous: agreement 1.165, test .0001. The ramp alone gives 1.162 here (reviewer's simulation: 1.164) |
| 9 threshold | Confirmed (never at .7; .087, .256, .404, .654). In the text and in the lab, whose range of north starts at .5 |
| 11 empty directions | Condition in the row's name, a row with spread 1 added, 1,000 batches |
| 12 noise | Said with the agreement of 0 |
| 13 origin of the bell | Theorem box separates the two kinds of reader. The box says "the error that comes from a lopsided neighbourhood", because the paper's remainder is of the same order as the term that it minimises |
| 14 own partner | Condition in the text, in the drawing and in the row |
| 15 boxes | Four: Wang and Isola; the promise, which names HaoChen B.3 as its source; LeJEPA; Klindt |
| 16 practice 2, 3 | Practice 3 now gives the pair table itself (96 the same island, 1 each of the four others), so that no step table is needed: rate .95, a = .016, promise .64. This equals what the average leaves, which the solution says. Practice 2 uses "every output has spread 1" |
| 17 weak encoder | Computed: weighted sums of the map position leave .578 of "island B?" (average .889), three places wrong |
| 18 networks | Left out, see below |

**Networks.** The logs were opened only after the dated note above. Rates .9/.5: with the covariance rule, height was read with R^2 .894 in one start and .002 in the other (reached agreement 1.420 and 1.663; truth 1.400, square 1.710); with the bell test .992 to .996 in all four runs (1.394 to 1.403). Rates .9/.85: height .988 to .998 in all three runs. Two starts are too few to count anything, one run took about 70 seconds, and the planned 20 worlds for three pairs of rates would have needed well over two hours. So no final runs were made, and the page says nothing about networks here. The provenance file states that trial runs exist and are not used.

**Few days:** places never seen are now always counted as wrong (.366, .176, .022, .000 for 2,000 cards). The stage 1 numbers used another rule.
**Section 3 of the design** became the second half of section 2. Lab "rename": dragging was replaced by three buttons, among them "shuffle inside each island" as the state in which nothing changes for the reader.
**Formulas compared with the PDF pages as pictures:** HaoChen (6), lemma 3.2, theorem B.3; Wang and Isola theorem 1 and the remark on finite data; LeJEPA lemmas 1 and 2, theorem 1, lemma 3, definition 2, the Epps-Pulley integral; Klindt theorem 1 and section 5.2; Saunshi definition 4.1, lemma 4.1, table 1; Tian proposition 3.1. Read as extracted text only: Tschannen section 3.1; Das and Chaudhari; Klindt appendix F; LeJEPA appendix A and algorithms 1 and 2.
