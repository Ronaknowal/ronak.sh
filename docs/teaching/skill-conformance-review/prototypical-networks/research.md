# Prototypical Networks (M10): research and design, stage 1

Catalogue: id `prototypical-networks`, title "Prototypical Networks", section "Learn to Compare", intermediate, planned.
Written 25 December 2026. Nothing is built. All numbers below are pilots on validation signs of tuning worlds 1090 to 1092. They decide the design; none goes on the page.

## 1. The reader's question and its answer

**Why is the plain average of a few examples such a good stand-in for a class, and when is it not?**

Answer in plain words. If a miss costs the square of its distance, no single point lies closer to the examples than their average. That holds for squared distance and its relatives, not for every distance. But summing up a class well is not yet telling classes apart. For that the average is right when every class is one round cloud of about the same width. Then "nearest average" is a straight-line classifier whose weights can be written down without fitting anything. An encoder can be trained to make the clouds so. The average fails when a class has two forms, when one class has far fewer examples than another, or when one example has a wrong label. The first two have simple repairs; the second repair has a price.

## 2. Overlaps

| Idea | Taught there | Reminded here | New here |
|---|---|---|---|
| Class mean and nearest mean by hand, table of descriptions, 1/K noise, logistic against mean | Few-Shot Learning & N-Way K-Shot Setup (M2) | one sentence, link | why the mean; the correction M2's practice 7 only names, carried out, with its price |
| Practising by cards, ways, rivals, shots match, cards against a classifier | Episodic Training (M4) | two sentences, link | only what happens to the clouds: width within signs over gap between signs |
| One line of the linear form | M4 | - | derivation, w and b, picture, any Bregman distance |
| K/(K + K_0) | Meta-Learning Problem Formulation (M1) | the formula | words play the part of the shared centre |
| Mean minimises squared error in a group | K-Means & Hierarchical Clustering | the 3-row identity, link | other costs, KL, cosine |
| KL and its direction | Entropy, Cross-Entropy & KL Divergence | one line | which direction gives the mean |
| Attention over the support set | Matching Networks (M9) | "with one example per class the two rules agree (squared distance in both)" | - |
| Two-photo networks, learned ruler | Siamese Networks (M8), M3 | link | - |

No published lesson teaches Bregman divergences (search of topic files). M9's design does not exist yet; the border above is my proposal.

## 3. The opening world

A wool shop. Knitters leave snippets, each with two numbers from 0 to 10: how red, how light. Nora's snippets: (8,2), (9,3), (7,1). Tom's: (1,8), (2,9), (3,7). A loose snippet (6,5) lies on the floor. Whose is it? The names Nora, Tom, Uma and the wool are not used in sm-terms.md or in the pages of M1, M2, M4 and M8.
It carries every later idea: one stand-in snippet per knitter; a club that knits red **and** white; a customer with one snippet against one with ten; an order by telephone, in words only.
The measured world is the shared glyphs (30 scripts x 20 signs x 20 writers), unchanged. A two-form class is two signs under one name, like A and a.

## 4. Story, section by section

| # | Section | Need | Bridge to the next |
|---|---|---|---|
| 1 | One snippet to stand for three | comparing with every snippet is slow and noisy; can one do the job? | the average is an obvious pick, but best in which sense? |
| 2 | Best depends on what a miss costs | numbers 1, 2, 9: mean 4, median 2, midpoint 5 | why does the square pick the mean, whatever the numbers? |
| 3 | Why the square picks the mean | identity: any other point costs K times its squared gap extra | is the square the only such distance? |
| 3b | Deeper: the whole family | Bregman, KL and its direction, converse, cosine | a good summary of one class says nothing yet about two classes |
| 4 | A classifier nobody fitted | score = 2c.x - c.c; boundary halfway between the averages | right only for round clouds of equal width. Are ours? |
| 5 | What training changes | the same rule in five spaces, with width over gap | training makes clouds round. More ways in practice? |
| 5b | Deeper: more ways in training | Snell's numbers, link to M4, our ratio if M4's encoders exist | all this assumed one cloud per class |
| 6 | The club that knits red and white | average (5,7) is pink; nobody knits it | what if the class has one cloud but few examples? |
| 7 | One snippet against ten | the class with one card is almost never chosen; repair in the bias only | and with no example at all? |
| 8 | An order by telephone | words to a prototype; then words with examples | when do I use what? |
| 9 | Choosing; the opening question answered | table: what you see, what to do | - |
| 10 | Deeper: square or cosine? | two papers disagree; the scale explains it | - |

Short route: 1, 2, 3, 4, 6, 7, 9. It uses nothing from 3b, 5, 5b, 8 or 10.

## 5. Derivations and exact answers

All recomputed by `scratchpad/prototypes/prog/hand.py`.

**5.1 Three costs.** Numbers 1, 2, 9. Sum of squares: least at 4 (38; at 2 it is 50 = 38 + 3 x 2^2). Sum of plain distances: least at 2 (8; at 4 it is 10). Largest distance: least at 5. In several dimensions the plain-distance point is the geometric median, which has no closed form in general.

**5.2 Identity.** sum_i |x_i - s|^2 = sum_i |x_i - c|^2 + K |s - c|^2, c the mean. The cross term is 2(c - s).sum(x_i - c) = 0. No condition on the cloud.

**5.3 Bregman (deeper).** phi strictly convex and differentiable; D(x, s) = phi(x) - phi(s) - <grad phi(s), x - s>. Then sum D(x_i, s) = sum D(x_i, c) + K D(c, s), so the mean is the only best point **in the second slot**, provided it lies inside the domain (Banerjee et al., Proposition 1). phi = |x|^2 gives the squared distance; phi = sum x log x gives KL on recipes that sum to 1. Converse (their Theorem 10): under smoothness, if the mean is best for every set and every weighting, the cost is a Bregman divergence. Say "under smoothness conditions".
Recipes of red and white wool (.9,.1) and (.5,.5): KL(example to stand-in) is least at (.7,.3), cost 0.2035; the other direction at (.75,.25), cost 0.2231.

**5.4 Cosine.** For arrows (6,0) and (0,1) the raw mean points 9.5 degrees off the first arrow and scores a cosine sum of 1.151. The mean of the unit arrows points at 45 degrees and scores 1.414, the maximum. So cosine also has an average: scale to length 1 first, then average, then use the direction (undefined if the unit arrows cancel).

**5.5 Linear form.** -|x - c_k|^2 = -|x|^2 + 2c_k.x - |c_k|^2. The first term is equal for all classes. So w_k = 2c_k, b_k = -|c_k|^2; times 1/tau if a temperature is used. Wool: c = (8,2), (2,8); w = (16,4), (4,16); both b = -68. Snippet (6,5): scores 48 and 36, squared distances 13 and 25; both differ by 12. Boundary: the perpendicular bisector.
For any Bregman distance with the class in the second slot: w = grad phi(c), b = phi(c) - <c, grad phi(c)>, still linear in x.
*When it is the best rule:* classes equally likely, each a round normal cloud of the same width, true centres known. Then the chances are softmax(-|x - c_k|^2 / (2 sigma^2)). With equal but tilted clouds the best rule is still linear, with other weights. With unequal widths it is not linear.

**5.6 Two forms.** m forms per class, all forms at equal mutual distance Delta. From an exact form: to its own class mean Delta^2 (m-1)/(2m), to another class mean Delta^2 (m+1)/(2m). Margin Delta^2 / m. So two forms halve the margin; they do not always break the rule. It breaks when another class sits between the forms. Wool: club (9,4), (1,10), mean (5,7); Uma knits pink around (5,6). The club's own snippet (9,4) has squared distance 25 to the club and 20 to Uma. (Checked numerically on simplex corners for m = 1, 2, 4.)

**5.7 Uneven cards.** Let d sigma^2 be the total variance of one example around its class centre. A mean of K examples, independent of the query, gives E|x - c_k|^2 = |x - centre|^2 + d sigma^2 / K. Subtracting d sigma^2 / K_k makes the distance right on average. In the linear form **only the bias changes**: b_k = -|c_k|^2 + d sigma^2 / K_k. d sigma^2 comes from past signs. This removes the bias of the distance; it is not the rule with the fewest errors. The full rule for normal clouds also pulls c_k to the centre of past classes with K/(K + K_0) and uses the predictive width.

**5.8 Words with examples.** Words predict a centre p with expected squared error e; the mean of K examples has error d sigma^2 / K. If the errors are independent and round, the best mix is (K c_k + K_w p) / (K + K_w), K_w = d sigma^2 / e. K_w is what the words are "worth in the mix". It does not say that words alone score like K_w examples.

## 6. Pilots

Every space: subtract the mean of past drawings, scale to length 1. Ridge: one penalty per space and shape, best of 8 values from .003 to 10; the best is shown, which favours ridge. "Known forms" is told which example belongs to which form. Means over worlds 1090 to 1092 unless noted.

**A. Same rule, five spaces.** width / gap = variance within a sign over variance between signs.

| Space | width / gap (3 worlds) | 20-way 5-shot: mean | nearest | geometric median | best ridge | ridge minus mean, per world |
|---|---|---|---|---|---|---|
| centred pixels | 2.63, 2.81, 2.67 | .610 | .606 | .602 | .593 | -.016, -.018, -.017 |
| stroke directions | 1.12, 1.26, 1.14 | .780 | .759 | .770 | **.827** | .035, .047, .059 |
| linear map (`linear_map.py`) | 0.94, 1.08, 1.02 | **.875** | .836 | .870 | .861 | -.014, -.013, -.015 |
| untrained encoder (2 worlds) | 2.87, 2.98 | .484 | .430 | .479 | .512 | .035, .019 |
| encoder trained to name past signs, 8 passes (2 worlds) | 1.19, 1.12 | .795 | .734 | .790 | .788 | -.008, -.007 |

Reading: in the space of the linear map nothing tried beats the mean. On stroke directions a fitted classifier does. So "the mean is enough" is a statement about the space, not about the mean. On pixels nearest is ahead at 10 examples in all three worlds, once by only .001 (.684 against .671 on average). Ridge often sat at the edge of its grid (10): extend to 1,000 in the finals. As the penalty grows, ridge turns into a class-mean rule, so a tie there is expected.

**B. Classes of m signs, 10-way, 8 examples in all** (1091, 1092; 1090 gave the same order).

| Space, m | mean | nearest | known forms | two found (2-means) | best ridge |
|---|---|---|---|---|---|
| map, 1 | .940 | .920 | .940 | .934 | .933 |
| map, 2 | **.728** | .807 | **.851** | .844 | .747 |
| map, 4 | .473 | .660 | .697 | .577 | .497 |
| strokes, 2 | .605 | .732 | .755 | .740 | .734 |

Two found averages cost only .006 when the class has one form. With 4 forms and 8 examples, looking for two is not enough and nearest is the better plain choice.

**C. Uneven cards, 1 to 10 per class, 5-way** (three worlds, share of queries right by the number of cards of their class).

| Space, rule | 1 card | 2 | 5 | 10 | all |
|---|---|---|---|---|---|
| strokes, mean | .648 .573 .592 | .846 .812 .796 | .938 .919 .911 | .960 .949 .936 | .887 |
| strokes, corrected | .854 .830 .822 | .900 .876 .860 | .926 .904 .895 | .932 .917 .898 | .899 |
| map, mean | .735 .633 .659 | .920 .868 .872 | .973 .959 .966 | .986 .976 .979 | .934 |
| map, corrected | .908 .877 .891 | .952 .921 .927 | .968 .953 .955 | .973 .959 .966 | .951 |

The correction has a price: classes with 5 to 10 cards lose 0.5 to 4 points. Only the table by cards shows it. Shrinking as well gives .954 (map) and .905 (strokes) over all. Ridge at one fixed penalty gives .941 and .918: on strokes it is the best of all, again because of the space.

**D. Words.** Each sign's strokes in words (place, direction, bent or not). A ridge map from words to centres, learned on 360 past signs. Worlds 1090, 1091, 1092.

| 5-way | words alone | 1 example | 1 example with words | 5 examples | 5 with words |
|---|---|---|---|---|---|
| map | .750 .644 .694 | .874 .841 .845 | .908 .871 .878 | .969 .956 .957 | .971 .958 .959 |
| strokes | .695 .574 .617 | .803 .758 .750 | .849 .794 .797 | -, .912, .902 | -, .913, .905 |

Floor 0.200. Words worth in the mix (map): 1.04, 1.21, 1.26 examples. **Rival without learning:** draw a plain sign from the words and describe it like any picture. On strokes it beats the learned map in all three worlds (.767, .679, .682). A learned map fed with words and that drawing reaches .823, .725 on the linear map (1090, 1091). The page must show this rival. 10 to 23 of the 600 signs share their description with another sign: a ceiling below 1.

**E. Can training rescue the two-form class?** One world (1090), encoder trained on the processor, 1,000 steps x 120 pictures, rate .004, 180 past letters of two signs each. 10-way, 10 examples.

| Trained with | gap between the two forms / gap between two signs: past, new | new letters: mean | nearest | known forms |
|---|---|---|---|---|
| one sign = one class | 1.02, 0.95 | .739 | .860 | .906 |
| letters, mean of both forms | 0.92, 0.98 | .742 | .821 | .876 |
| letters, nearest card in a soft sum | 1.01, 0.97 | .738 | .854 | .907 |

No arm lifts the mean on new letters by more than .003. The past letters moved together a little, the new ones did not. One world and one training length: **not a claim**. The encoder cannot know which new signs share a name, so this is what one expects, but 1,000 steps may be short. Recommendation: leave it off the page. The sentence "training cannot know which new signs share a name" stands on its own argument.

## 7. Experiment plan, fixed now

Worlds 1000 to 1009 (row 10, runs 0 to 9), scored once on test signs 440 to 599. Settings only from 1090 to 1092, validation signs: penalties, K_w, the word map's penalty. All spaces centred on past drawings and scaled to length 1. 95% t intervals of paired differences over the ten worlds; every world shown; an interval containing 0 is "not settled". Every table prints the floors: guessing, raw pixels, centred pixels, stroke directions, untrained encoder, and the linear map.

| | Question | Arms | Said beforehand | What else could come out |
|---|---|---|---|---|
| F1 | Does the space decide whether the mean is enough? 20-way, 5-shot | mean, nearest, geometric median, ridge (12 penalties, .003 to 1,000), in 6 spaces | ridge minus mean above +.02 on stroke directions and below +.01 on the map, whole intervals | ridge wins or ties everywhere: then drop "enough", say what fitting buys |
| F2 | What do two forms cost? 10-way, 8 examples, m = 1, 2, 4 | mean, nearest, two found, known forms, ridge | known forms minus mean above .05 at m = 2 on the map; two found costs under .02 at m = 1 | finding forms costs more than it brings |
| F3 | Uneven cards, 1 to 10, 5-way | mean, corrected, corrected and shrunk, nearest, ridge | corrected minus mean above .10 for 1 card; the loss at 10 cards is printed whatever it is | the loss at 10 outweighs the gain over all |
| F4 | Words, 5-way | words alone, drawn from words, K examples, mix, K = 1, 2, 5 | mix minus 1 example above .01; at K = 5 "not settled" is expected | drawing by hand beats the learned map: already expected on strokes |
| F5 | Width / gap under M4's encoders (worlds 400 to 411, test signs) | names, 5-way, 60-way; bare and tuned; 1,000 and 3,000 steps | nothing promised; described only, with the step count | encoders not there: section 5b keeps Snell's numbers only |

Computing: closed forms take seconds to about 2 minutes a world and part, one thread. The estimate is under 20 minutes in all; one final world is timed first. No graphics card is needed.

## 8. Drawings and labs

Drawings: (1) snippets, stand-ins and the loose snippet; (2) three cost curves over one number line; (3) the boundary with the two weight arrows; (4) width over gap for the spaces, with the score beside it; (5) club, pink, Uma; (6) score by number of cards, mean against corrected.
Labs, all playing at once, no prediction asked:
- **The stand-in walks.** A point moves along 1, 2, 9; three cost curves are drawn as it goes. Controls: drag a number.
- **Two knitters, one line.** Snippets drift, averages and boundary follow; w and b are shown as numbers. Switch: "Nora knits white as well" (one average or two).
- **One card against ten.** Cards arrive one by one for one class; its region grows. Switch: corrected or not.
Labels at least 12 px at 390 px width; no green; still picture under reduced motion.

## 9. Practice (none answered in the body)

1. *A wrong label.* 3, 4, 4, 5, 34: mean 10, median 4; plain cost 48 against 32. One wrong card among K moves the mean by 1/K of its gap.
2. *Weights by hand.* c = (3,0), (1,4), query (2,1): w = (6,0), (2,8); b = -9, -17; scores 3 and -5; squared distances 2 and 10.
3. *Uneven cards.* Squared distances 20 (1 card) and 15 (6 cards), d sigma^2 = 12: corrected 8 and 13, the answer flips.
4. *Recipes.* (.9,.1), (.3,.7): example-to-stand-in KL gives (.6,.4); the other direction about (.663,.337).
5. *Three forms.* m = 3: margin Delta^2 / 3.
6. *Words and examples.* Words (2,6), examples' mean (6,2), K_w = 3: K = 1 gives (3,5), K = 9 gives (5,3).
7. *Forgotten scaling.* Query (1,3), averages (4,0), (0,8): 18 and 26. With all averages multiplied by 1/4: 9 and 2. Why did the answer change?
8. *Read a report.* "Our class means beat a fitted classifier." What must be asked? (space, penalty search, cards per class, steps.)

## 10. Symbols

From sm-terms.md: c_k, N, K, Q, S_i, sigma, d, tau, theta, K_0, Delta.
New, this lesson only: s, the trial stand-in (S1 uses s for colour turn, other module); w_k, b_k; phi and D(x, s), the Bregman function and distance, in the deeper part only (phi_i is the adapted state elsewhere: say so once); m, forms per class (m is also M8's margin); p, centre predicted from words; e, its squared error; K_w = d sigma^2 / e. "width / gap" is the plain name of the ratio; M2's v_* and sm-terms' W are not reused.

## 11. Prerequisites and links

Prerequisites (exact titles): Few-Shot Learning & N-Way K-Shot Setup; Episodic Training; Linear & Logistic Regression.
Links out: `few-shot-learning-n-way-k-shot-setup`, `episodic-training`, `meta-learning-problem-formulation`, `matching-networks`, `siamese-networks`, `k-means-hierarchical-clustering`, `entropy-cross-entropy-kl-divergence`, `linear-logistic-regression`, `exponential-families-sufficient-statistics`, `clip-language-supervised-visual-learning` (names as prototypes).
Links in: Episodic Training already links here.

## 12. Claim ledger

*Text* = I read the passage in the paper's text. *Reader* = a page-reading tool answered from the page; open the passage before printing.

| Claim | Source | Read |
|---|---|---|
| Prototype = mean; w = 2c, b = -c.c; squared distance beats cosine in their tests, and they suspect it is because cosine is no Bregman divergence; one-shot equals matching networks | Snell, Swersky, Zemel 2017, arXiv 1703.05175, 2.2 to 2.7, 3.1, 3.2 | text |
| Omniglot, 5-way 1-shot exam: trained 5, 20, 60 ways: 97.4, 98.7, 98.8; 20-way exam: 92.0, 95.4, 96.0 | same, appendix tables | text |
| Birds from 312 attributes, 50-way, no examples: 54.6%; prototypes there scaled to length 1 | same, 3.3 | text |
| Algorithm 1 divides by N_C where equation 1 divides by the size of S_k: a slip | same | text |
| Mean is the only best point in the second slot; converse under smoothness; link to exponential families | Banerjee, Merugu, Dhillon, Ghosh 2005, JMLR 6 | text |
| miniImageNet 5-way 5-shot: square 67.7 / 68.9, cosine 54.5 / 53.9, cosine with learned scale 68.2 / 68.1 (trained 5-way / 20-way): the gap was mostly scale | Oreshkin et al. 2018, arXiv 1805.10123, table 2 | text |
| Alphabets as classes, 10-way 10-shot: prototypes 65.6, several per class 92.0, neighbours 92.4 | Allen et al. 2019, arXiv 1902.04552, table 3 | text |
| Class means after length-1 scaling come close to trained prototypes | Hou, Sato 2021, arXiv 2110.05076 | text |
| Class mean as a linear classifier with a learned projection; k-means centres per class (top-5 error 37.0 to 34.6, 4K features, 512 numbers, 10 centres); prior mean from the class tree mixed as (n mean + m prior)/(n + m) | Mensink et al. 2013, TPAMI, eq. 11, 29, 30 | text |
| miniImageNet, Conv4, trained 5-shot: balanced 64.37, 1 to 9 cards at random 55.54 | Ochal et al. 2021, arXiv 2101.02523 | reader |
| Last layer started at w = 2c, b = -|c|^2 (Proto-MAML) | Triantafillou et al. 2020, arXiv 1903.03096, section 2 | reader |

Known already in 2013: the linear form, several averages per class and the word-like prior are older than the 2017 paper. The page should say so.

## 13. Review questions I would ask

1. Is F3's price (0.5 to 4 points at 5 to 10 cards) told in the text beside the gain?
2. Does section 5 stay clear of M4? It shows no training comparison, only width over gap.
3. Is 3b too much? It can be cut to KL and cosine.

## DESIGN READY

**Story in ten lines.**
1. Three snippets of wool per knitter, one loose snippet: which single snippet should stand for a knitter?
2. It depends on what a miss costs: 1, 2, 9 give 4, 2 or 5.
3. For squared distance it is always the average; any other point costs K times its squared gap.
4. A family of distances shares this; plain distance does not, and cosine does after scaling to length 1.
5. Summing up is not telling apart: nearest average is a linear classifier with w = 2c, b = -|c|^2.
6. It is the best rule for round clouds of equal width, and the space decides whether clouds are so.
7. A class with two forms has an average that nobody knits; two averages repair most of it.
8. A class with one card is chosen too rarely; a change of the bias alone repairs it, at a price for the others.
9. Words can supply an average, and mix with examples as M1's shared centre did.
10. So: average first, look at forms and card counts, and fit a classifier when the space was not made for averages.

**Pilot numbers.** Ridge minus mean, 20-way 5-shot: +.035 to +.059 on stroke directions, -.013 to -.015 on the linear map. Two forms on the map: mean .728, two known averages .851. One card among 1 to 10 (map): .633 to .735, corrected .877 to .908, while 10-card classes fall by .013 to .017. Words with one example: +.030 to +.034 on the map.
**World.** Shared glyphs, unchanged; wool shop for the hand examples.
**Open questions.** (a) M4's encoders are not saved yet: F5 depends on them. (b) M9's border. (c) Two sources marked *reader* must be opened. (d) Pilot E (training for two forms) has one world: leave out, or give it graphics time?

## Design review (25 December 2026, independent design reviewer for META)

**Verdict: APPROVED WITH CHANGES.** A clear question, right derivations and a hand world that carries everything. The plan needs one better measure, two simple rivals and a sharper answer for uneven cards.

### What I recomputed with my own code (validation signs of worlds 1090 to 1092, my own episodes)
- *By hand:* 4 / 2 / 5 with 38, 50, 8, 10; both recipe minima (.7, .2035 and .75, .2231); cosine 1.151 at 9.46 degrees against 1.414 at 45; wool scores 48 and 36, distances 13 and 25; club 25 against 20; forms 1 to 4; practice 4 (.6 and .663): all as printed.
- *Identity, Bregman, linear form:* right. The class stands in the **second** slot; F strictly convex and differentiable; the mean must lie inside the domain; the converse only "under smoothness conditions".
- *Pilots A to C:* same order and nearly the same numbers.

### Changes
1. **"The space, not the mean": your sentence holds, and here is the test that shows it.** The linear map is made for averages: it is linear discriminant analysis, that is, it undoes the tilt of the past clouds and then keeps 40 directions. So comparing it with stroke directions changes two things. I undid only the tilt (all 200 directions kept, ridge .1). 20-way 5-shot:

   | Space | mean, three worlds | best fitted ridge (.03 to 1,000) |
   | --- | --- | --- |
   | stroke directions | .820 .765 .762 | .857 .809 .821 |
   | tilt undone, nothing dropped | **.878 .834 .842** | .874 .830 .839 |
   | linear map | .898 .859 .863 | .887 .846 .851 |

   Add this arm to F1. The page may then say: "Fitting a classifier for each new task helped where the clouds were tilted. Undo the tilt once, from past signs, and the plain average does as well as the fitted one." It may not say that ridge is weak, nor that the mean is always enough. The search is even: with the longer list the best penalty lies inside it in all three spaces. Ridge gets its best value per world on the scored signs, which favours ridge: say so, or choose it on past signs.
2. **Total width over gap is the wrong measure.** Undoing the tilt *raises* it (1.12 to 2.17, 1.26 to 2.53, 1.14 to 2.31) while the score rises by 6 to 8 points. Spread **along the line that joins two averages**, divided by the gap, orders three of the four spaces rightly: pixels .189 .206 .200, stroke directions .155 .165 .176, tilt undone .096 .104 .104 (smaller is better). But the linear map has .117 .129 .128 and still scores best. A likely reason, derived and not tested by me: the averages come from few cards, and their own error grows with the width in *all* directions (tr(C^2)/K, C the spread within a class). So there are two things to show: spread along the line, which decides with many cards, and directions in use, tr(C)^2/tr(C^2) (stroke directions about 21, tilt undone 112, map 36), which cost when cards are few. Section 5 and F5 show the first beside the score and say in one sentence what the second does; check the reason by scoring tilt undone against the map at 2, 5 and 10 cards. Drop total width over gap as an explanation. "Training makes the clouds round" needs the new measures too, or goes.
3. **Two forms: do not hand the learner the number two.** Say in the table what each rule knows: *known forms* knows form and number, *two found* knows the number, mean and nearest know nothing. Two rivals know nothing either, with one dial set on past signs (classes of 1, 2 and 4 signs mixed). Map, 10-way, 8 cards, worlds 1090, 1091, 1092:

   | Forms | mean | nearest | two always | split only if it pays | soft vote of all cards | known |
   | --- | --- | --- | --- | --- | --- | --- |
   | 1 | .951 .934 .938 | .935 .916 .908 | .950 .933 .927 | .952 .936 .938 | .949 .937 .935 | .951 .934 .938 |
   | 2 | .774 .728 .725 | .855 .821 .823 | .898 .849 .864 | .897 .849 .863 | .880 .845 .853 | .898 .852 .867 |
   | 4 | .509 .478 .468 | .735 .666 .663 | .640 .585 .595 | .641 .585 .592 | **.750 .687 .689** | .768 .700 .706 |

   Splitting when it takes away more than 2 to 3 times the usual squared width costs nothing with one form. The soft vote needs no number at all: at most .02 behind the known forms for two and four forms. It is Matching Networks' rule with squared distance. Add both to F2. The answer to "when is the average not enough" becomes: "when a class has forms; then keep several averages, or let all cards vote".
4. **Uneven cards: the correction is right, but it is not the repair to recommend.** Your error counts every class equally, whatever its number of cards. Say so, and print both ways:

   | Map, worlds 1090, 1091, 1092 | one card | ten cards | every class equal | new pictures come in the shares of the cards |
   | --- | --- | --- | --- | --- |
   | mean | .742 .634 .645 | .986 .977 .977 | .945 .919 .922 | .972 .957 .958 |
   | bias corrected | .916 .873 .869 | .974 .961 .961 | .961 .941 .942 | .968 .953 .953 |
   | average scaled to length 1 | .876 .821 .822 | .982 .974 .972 | .959 .941 .942 | .972 .960 .960 |
   | average pulled to the past centre, K/(K+K_0) | .909 .865 .865 | .980 .971 .969 | **.963 .945 .945** | .972 .959 .958 |

   The bias correction loses to doing nothing when rare classes are also rare in the questions. The pull, which is "Meta-Learning Problem Formulation"'s own formula, gives nearly the same gain for one card, at half the price or less for ten, and loses nothing to speak of on the shares. Scaling costs nothing at all to write. On stroke directions the pull is again best with equal classes (.919 .895 .884), while with card shares the mean leads the pull and the scaling by 0 to .5 points and the bias correction by 1.4 to 1.8. So: section 7 derives *why* a one-card class loses (its average is d sigma^2 / K too far away), shows the correction as the proof that this is the reason, then recommends the pull. Success line of F3: pull minus mean above .10 at one card and loss at ten below .02.
5. **Conditions of "best rule".** Equally common classes, round normal clouds of one width, *true centres known*. With averages from few cards it is only the plug-in version; with equal numbers of cards and no knowledge of where centres lie it stays best by symmetry, with a known family the pull is better, also for equal numbers. One sentence.
6. **Cosine.** Scale each example, average, and scale the average again if classes are compared by cosine. Without the last step the score is a dot product and classes with scattered cards lose. With equal cards the two rules tie here (within .008 in all three worlds and spaces).
7. **Words.** The section still teaches what it promises, if the claim is "an average may come from somewhere else than examples". Turn the order round: first the plain sign drawn from the words (no learning), then the learned map, then both. On stroke directions the drawing leads in all three worlds; on the linear map the two are level (.668 against .662, .706 against .696), and the map fed with both leads (.725, .760). Mix the examples with the better of them, not with the weaker learned map. Do not write that learning from words is needed.
8. **Training for two forms (pilot E): agreed, off the page.** One world, 1,000 steps, no arm differs. The sentence "training cannot know which new signs share a name" may stand as an argument, not as a finding. No graphics time.
9. **More ways in training (5b).** Published numbers and the link unless the encoders of "Episodic Training" are saved before your build. If they come: described only, with measure 2, and the step count beside it. One or two sentences in the main text are enough; no section number of its own.
10. **Length and depth.** One plain story. Bregman is not too much if it stays closed: two short paragraphs (the family and its condition; KL and its direction) with cosine moved to the main text of section 4, because change 6 is used later. Ten steps become eight: 1 with 2, and 5b into 5. Section 10 (square or cosine) stays "Deeper".
11. **Symbols.** Trial point: **a**, not s. Bregman function: **F**, not phi (phi_i is the adapted state everywhere in this module). Forms per class: **J**, not m (margin in "Siamese Networks", mean of a task's examples in "Meta-Learning Problem Formulation"). Centre from words: c_k^words, not p. e only in one formula. w_k, b_k are fine.
12. **Practice.** 5 is solved by the general formula of 5.6 if that stands in the body: show only two forms there. 3 needs change 4's wording. 1 repeats section 2's trick with new numbers: fine. 8 is good; add "chosen on which signs?".
13. **Sources.** Read again by me: the two rows of the TADAM table (67.7 / 68.9 and 54.5 / 53.9, 68.2 / 68.1) in your text copy; the abstract of Ochal et al. gives "up to 17%" loss without repair for most methods, the 64.37 and 55.54 still have to be opened. Proto-MAML likewise.

### Border with "Matching Networks" (settled for both authors)
This lesson: one average per class, several averages, bias and pull for uneven cards, words. "Matching Networks": every card votes, the sharpness of the vote (from nearest card to nearly the average), cosine as its measure, reading the whole support set. Here the soft vote is one column in the table of forms with a link, no derivation. There the average is the rival, with a link, no derivation. Both say: with one card per class and the same distance they choose alike. Uneven cards in a vote (sum or mean over a class's cards) belong there.

### Your review questions
1. Not yet; change 4. 2. Yes, with change 2. 3. Keep KL, cosine goes up, the rest closed. M4's encoders: change 9.

### Limits
Validation signs of three tuning worlds; 60, 150 and 1,500 episodes per world; ridge scored on the signs it is chosen on. I ran no encoder and no word arm; for words I read your outputs.


## Answers to the design review and frozen plan (26 December 2026, author, before any final world was opened)

All 13 changes are taken. Own numbers from the programs that ship, validation signs of worlds 1090, 1091, 1092:

| Check | Own result | Verdict |
|---|---|---|
| 1. Tilt undone, 20-way 5-shot | strokes: average .818 .769 .756, fitted .859 .816 .819; tilt undone: average .886 .839 .848, fitted .878 .834 .844; map: .904 .862 .863, fitted .890 .851 .850 | confirmed |
| 2. Spread along the line; directions | raw pixels .242 .249 .259; centred pixels .201 .215 .214; strokes .151 .163 .173; untrained encoder .239 .251 .252; tilt undone .125 .136 .133; map .120 .131 .130; directions 64, 45, 21, 28, 99, 36 | order confirmed. After scaling to length 1 the map no longer has the wider spread |
| 2. Few examples | tilt undone minus map, average: -.035 -.053 -.033 at 2, -.018 -.023 -.015 at 5, -.006 -.015 -.006 at 10 | the gap closes with examples, as the reason predicts |
| 3. Forms on the map | split (price 2, asked again for each part): .955 .929 .925 / .889 .849 .846 / .742 .663 .681; vote: .957 .936 .933 / .886 .846 .846 / .744 .674 .681 | confirmed; asking again after a split lifts four forms from .64 to .74 |
| 4. Uneven, map | pull minus average at one example: +.178 +.228 +.198; at ten: -.007 -.006 -.008; correction at ten -.013 -.016 -.018 | confirmed |
| 6. Cosine with the second scaling | within .007 at 5 examples on strokes, tilt undone and map | confirmed |
| 7. Words | strokes, no example: drawn .771 .681 .675, learned .695 .578 .623; map: drawn .781 .667 .698, learned .747 .646 .693, both .824 .729 .752 | confirmed |
| 13. Sources | Ochal et al., Table 1, "Standard" row of ProtoNet: 64.37 and 55.54 (text and HTML version agree; trained 5-way 5-shot, 4-layer network, miniImageNet, 1 to 9 examples drawn at random). Meta-Dataset, "Introducing Proto-MAML": weights 2c, bias -|c|^2 | both open and read |

M4's encoders are not saved: section "more ways" keeps Snell's numbers and the link. In their place a small Prototypical Network of my own (`proto_net.py`, one setting, 1,000 steps of 120 pictures, 30 ways, 1 example and 3 questions) is described before and after training in five final worlds, with both measures. Described only; no comparison with other ways of training.

**Frozen.** Settings in `settings.json`: best mean over the three tuning worlds. Final worlds 1000 to 1009, test signs 440 to 599, scored once. To keep within 25 minutes of computing the finals get 100, 100 and 1,000 deals instead of 150, 150 and 1,500; words 400.
Success lines, whole 95% t intervals over ten worlds: F1 fitted minus average above +.02 on strokes and below +.01 on the map, 5 examples, and the average with the tilt undone not behind the fitted classifier on strokes; F2 told the forms minus one average above .05 at two forms on the map, and split costs under .02 at one form; F3 pull minus average above .10 at one example and loss below .02 at ten; F4 one example with words (learned from both) minus one example above .01 on the map; at five examples "not settled" is expected.
Grid edges: the penalty for 2 examples (raw pixels, tilt undone) and the split price for pixels and strokes stand at an end of their lists. The first makes the classifier a rule on averages; the second is not used on the page.

**After timing world 1000 (184 s, its scores not looked at).** Ten such worlds would take 31 minutes. Forms and uneven examples are therefore scored in the three descriptions that the page shows (raw pixels, stroke directions, linear map) and no longer in the other three.
The encoders of "Episodic Training" were saved at 01:07 to 01:11, before my finals 1001 to 1009 began. They replace my own small network for the table on training: 5-way and 60-way, searched settings, 1,000 steps, worlds 400 to 411, test signs, beside an untrained encoder (`clouds.py`; my loader gives exactly the features of the owner's loader). Described only. Which way of training is better is that lesson's question. `proto_net.py` stays as a short demonstration on the tuning world 1090; its score is not on the page.
