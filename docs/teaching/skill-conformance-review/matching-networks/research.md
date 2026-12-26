# Matching Networks (M9): research and design, stage 1

Catalogue: id `matching-networks`, title "Matching Networks", section "Learn to Compare", intermediate, planned.
Written 26 December 2026. Nothing is built. All measured numbers below are pilots on validation signs (360 to 439) of tuning worlds 990 to 992. They decide the design; none goes on the page.

## 1. The reader's question and its answer

**Instead of building a classifier for a new task, what if the few labelled examples themselves vote, each by how much it resembles the new one?**

Answer in plain words. Turn each resemblance into a share, let the shares sum to 1, and add up the shares of each class. That is all the rule does with a new task. Nothing is fitted, so a new class needs a labelled example and no training step. One number decides how loudly close examples speak. Turned down, every example speaks alike and the answer is almost that of the class average. Turned up, only the nearest example is heard. The best setting lies between. Votes win when a class has several forms, because an average of two forms resembles neither. They lose a little to the average when each class has one form and the description was made for averages. A class with many examples also gets many votes, whether it deserves them or not. Reading each example in the light of the others can help, but only when the other examples hold something that the example alone does not show. On our signs we found no such gain.

## 2. Overlaps

| Idea | Taught there | Reminded here | New here |
|---|---|---|---|
| Query, key, value; scores to shares to a weighted read | Attention Mechanism (Bahdanau, Luong) | two sentences and a link: query = new leaf, keys = pressed leaves, values = labels | labels as values, so the read is a set of class probabilities |
| k nearest neighbours, votes weighted by distance, Gaussian window | K-Nearest Neighbors (KNN) | one sentence, link | the soft vote as kernel smoothing of labels (Nadaraya, Watson: these names appear in no published topic file), and what its two ends are |
| Exam, ways, shots, class mean and nearest by hand | Few-Shot Learning & N-Way K-Shot Setup (M2) | one sentence, link | the dial between the two |
| Practising by cards | Episodic Training (M4) | two sentences, link | only which loss the vote gives |
| Pairs, verification | Siamese Networks (M8) | link | none |
| Average, several averages, bias and pull for uneven cards, words | Prototypical Networks (M10) | the average is one column in our tables, link | none |
| Ridge regression with a kernel | Functional Analysis & RKHS; Gaussian Processes (GP) | link | the corrected vote (section 5.7) |
| LSTM | RNNs, LSTMs & GRUs | one sentence, link | what it reads here: a set of examples in some order |

**Claims I leave to M10** (border settled in sm-terms.md, META round 10): why and when the average is right; one or several averages per class, known or found forms as a method; squared distance against cosine *for averages*; the bias correction and the pull for uneven cards; classes from words; training an encoder on classes with two forms. **M9 keeps:** the vote, its sharpness, cosine as its measure, sum or mean of votes, reading the whole support set. The two show each other's rule as one column with a link. Both say: with one example per class and the same distance the two rules choose alike.

## 3. The opening world

A garden wall has lost a leaf. On the table lies an album with nine pressed leaves: three each of ivy, lilac and maple. Ivy grows two kinds of leaf: lobed on climbing shoots, plain on flowering ones. Two of the pressed ivy leaves are lobed, one is plain. Whose is the loose leaf?
The wall and album are in no taken list and in none of the pages of M1, M2, M4, M8 or M10's design. The measurements are made up and the page says so.
It carries every later idea: how loudly to vote, two forms, a page full of ivy (uneven votes), and "which measurement counts here?" (the light of the others).
The measured world is the shared glyphs, unchanged. A class with J forms is J signs under one name.

## 4. Story, section by section

| # | Section | Need | Bridge to the next |
|---|---|---|---|
| 1 | Nine leaves vote (opening, hand trace) | a new task came with nine examples and no time to train | how loudly should a close leaf speak? |
| 2 | One dial: how loudly closeness counts | the same leaf is ivy at tau = 2 and lilac at tau = 10 | what do the two ends mean? |
| 3 | From nearly the average to the nearest | the ends are rules the reader knows; the middle is kernel smoothing | which setting is best on real tasks? |
| 4 | When votes beat an average, and when not | one, two and four forms, measured | here every class had equally many examples |
| 5 | A page full of ivy | six ivy leaves against one lilac: more voters, more votes. Sum or mean? | votes so far ignore each other. Six near copies count six times |
| 6 | Voters who say the same thing | the corrected vote: a closed form that reads the examples together | can a network learn to read them together? |
| 7 | Reading each example in the light of the others | hand case where a third leaf changes the answer; the paper's version; our test | so what is left to do at test time? |
| 8 | What a new task costs | no training step; but the past did the learning, and every example must be kept and compared | - |
| 9 | Choosing; the opening question answered | a table: what you see, what to do | - |
| 10 | Deeper: cosine has a ceiling; the slope of the loss | why the paper's formula needs a dial | - |

Short route: 1, 2, 3, 4, 5, 8, 9. It uses nothing from 6, 7 or 10.
The definition of a Matching Network (an encoder trained by cards with this vote as its last step) stands at the end of section 1, after the trace. The words "attention over the support set" come there, with the link.

## 5. Derivations and exact answers

Recomputed by `scratchpad/matching/prog/leaf.py`, `grad.py`, `checks.py`, `prac.py`.

**5.1 The vote.** a_i = exp(s(x, x_i)/tau) / sum_j exp(s(x, x_j)/tau), and p(y = n | x) = sum of a_i over the examples with y_i = n. As a read: sum_i a_i times the one-hot label of i. s is any likeness; by hand we use minus the squared distance.

**5.2 The leaf.** Two measurements (depth of the lobes, width), loose leaf (2, 6).

| Leaf | Measurements | Squared distance |
|---|---|---|
| ivy | (8,10), (7,9), (1,6) | 52, 34, 1 |
| lilac | (1,8), (2,9), (3,8) | 5, 9, 5 |
| maple | (9,10), (8,11), (9,12) | 65, 61, 85 |

| tau | ivy | lilac | maple |
|---|---|---|---|
| 1 | .9644 | .0356 | .0000 |
| 2 | .7758 | .2242 | .0000 |
| 4 | .5345 | .4655 | .0000 |
| 10 | .3676 | .6309 | .0015 |
| 100 | .3476 | .4264 | .2260 |
| no limit | 1/3 | 1/3 | 1/3 |

The answer switches at tau = 4.5415. Averages: ivy (5.33, 8.33), lilac (2, 8.33), maple (8.67, 11), at squared distances 16.56, 5.44, 69.44, so the average says lilac. At tau = 4 the single shares are .534 (plain ivy), .197, .072, .197 (lilac).
*The page must not suggest that the nearest leaf is always right.* The truth of the hand case is told: a plain ivy leaf. The lab has a second query where the nearest leaf is a stray and the vote is right.

**5.3 The two ends.** tau to 0: all weight on the nearest example (ties share). tau large with K examples in every class: to first order the class score is K/|S| plus a term in the average likeness. So:
- likeness = dot product or cosine of unit vectors: the class with the largest x.c_n wins, c_n the average of the unit vectors. Checked on 500 random cards, 500 agree. M10's rule has the extra term -|c_n|^2, so the soft end is the nearest-average rule *without its bias*: nearly the same, not the same.
- likeness = minus squared distance: the soft end ranks by -(|x - c_n|^2 + spread of class n).
The *answer* tends to that of the average, while the *probabilities* tend to equal shares. The page says both.

**5.4 One example per class.** p_n is increasing in s(x, x_n) for every tau. So sharpness never changes the answer, only the confidence; vote, nearest and average (same distance) agree. Checked on 200 random cards. Consequence: every one-shot table is silent about tau.

**5.5 Kernel smoothing.** With k(x, x_i) = exp(s/tau), p = sum k y_i / sum k is the locally weighted average of Nadaraya and Watson, applied to one-hot labels. With minus squared distance, tau = 2 x width^2. Rewritten: score of class n = (K_n/|S|) x (average kernel height of its examples). So *summing* the votes contains the class counts as a prior; *averaging* them per class (per-head vote) drops it. Condition for the reading "prior times density": the kernel is a density up to a constant that is equal for all examples.

**5.6 Sharp votes and counts.** Averaging per class does not cure a sharp vote. As tau to 0 the class of the nearest example wins, whatever K_n divides, and the class with more examples has more chances to own the nearest one. So "average the votes" works only together with a soft enough vote. The pilots show it (section 6, C).

**5.7 Voters who say the same thing.** Plain votes count six near copies six times. Corrected vote: scores = k(x)^T (G + r I)^-1 (Y - 1/N), where G holds the kernel between the examples themselves and r > 0. This is kernel ridge regression on the labels. If the examples are unlike each other, G is near the identity and the plain vote returns (up to scale); as r grows it returns too, as a vote on Y - 1/N. Small example (likeness as kernel values): three copies at .55 of class A, one example at .70 of class B, copies 1.0 alike, A and B .2 alike. Plain sums 1.65 to .70, so A. Corrected with r = .1: .424 to .559, so B. With a single copy: .397 to .564. The copies hardly count any more.
It costs solving a |S| x |S| system once per task: no steps, but it *is* a fit. Say so.

**5.8 In the light of the others, by hand.** One leaf per class, loose leaf (4, 8). A (2,7), B (5,5), C (8,6): plain squared distances 5, 10, 20, so A. But on this page depth varies a lot (variance 9) and width hardly (1). Weight each measurement by how much it varies over the page: 37, 18, 148, so B. Swap only C for (3,14): variances 2.33 and 22.33, weighted 31.7, 203.3, 806.3, so A. *The third leaf, which nobody chose, changed the answer between the other two.* No rule that reads each leaf alone can do that.
Weighting by spread is one simple choice, not the best rule; with several examples per class one would use the spread between classes only.

**5.9 Cosine has a ceiling (deeper).** Cosine lies in [-1, 1]. With tau = 1 and one example per class the largest possible probability is e/(e + (N-1)/e): .649 for 5 ways, .280 for 20. The loss cannot fall under .433 and 1.27 even when every answer is right. For tau = .1 the ceiling is 1.000 in both. The published formula has no tau.

**5.10 Slope (deeper).** For the loss -ln p_y: the slope with respect to s_i is (a_i - b_i)/tau, with b_i = a_i/p_y for examples of the right class and 0 otherwise. For the loose leaf at tau = 4 with truth ivy, a - b = -.0000, -.0001, -.4654 | .1966, .0723, .1966 | .0000. So only the plain ivy leaf is pulled closer: the vote does not ask the two forms to meet. Checked by finite differences.

## 6. Pilots

Every description: subtract the mean of past drawings, scale to length 1; likeness = cosine. 13 sharpness values from 1/tau = .001 to 10,000, the same list for every rule with a sharpness. Mean of the three worlds.

**A. The dial.** Range over worlds in brackets where it matters.

| Exam, description | average | soft end | tau 1/4 | tau 1/8 | nearest | best linear ridge |
|---|---|---|---|---|---|---|
| 5-way 5-shot, map | .942 | .936 | .941 | .938 | .922 | .941 |
| 20-way 5-shot, map | .834 | .813 | .825 | .818 | .783 | .819 |
| 20-way 5-shot, strokes | .729 | .682 | .724 | .727 | .702 | .781 |
| 20-way 5-shot, pixels | .567 | .533 | .581 | .586 | .557 | .546 |
| 10-way, 8 cards, 1 form, map | .918 | .905 | .914 | .913 | .891 | .914 |
| 10-way, 2 forms x 4, map | **.706** | .675 | .801 | **.810** | .786 | .721 |
| 10-way, 4 forms x 2, map | **.453** | .438 | .621 | **.642** | .623 | .465 |
| 10-way, 2 forms x 4, strokes | .579 | .535 | .697 | .721 | .698 | .698 |

Vote (1/8) minus average, per world, two forms, map: +.101, +.102, +.109; one form, 20-way, map: -.013, -.022, -.013. Vote minus nearest is positive in all 45 rows (3 worlds, 5 exams, 3 descriptions) (+.008 to +.042).
The effect is honest and large for forms. The best sharpness never lies at an end. With one form the average leads on the map, ties on strokes and trails on pixels by 1 to 4 points. linear_map.py favours averages by construction (META round 10); the final adds M10's arm "tilt undone, nothing dropped".

**B. Corrected votes, one setting for everything (tau = 1/4, r = .1).**

| Exam, description | vote 1/4 | vote 1/8 | 3 nearest | corrected | average of each known form |
|---|---|---|---|---|---|
| 5-way 5-shot, map | .941 | .938 | .928 | **.944** | .942 |
| 20-way 5-shot, map | .825 | .819 | .795 | **.838** | .836 |
| 20-way 5-shot, strokes | .723 | .727 | .707 | **.765** | .727 |
| 10-way, 2 forms, map | .798 | .807 | .787 | .817 | **.827** |
| 10-way, 2 forms, strokes | .695 | .718 | .695 | **.746** | .723 |
| 10-way, 4 forms, map (`kf.py`, 2 questions per form) | - | .641 | .624 | .639 | **.662** |

With one form "each known form" is the class average. The corrected vote is ahead of the plain one by .004 to .023 on the map in all worlds for one and two forms, level for four. It is level with the average where the average is best (-.002 to +.005). **It is the simple rival that this page must not hide.**
Distance to the known forms (map): plain vote .020 with two forms, .021 with four. That agrees with M10's review (within .02), found with another program and other worlds.

**C. Uneven cards, 1 to 10 per class, 5-way, map.** Three ways to count, as agreed in round 10.

| Rule | every class equal | questions in the shares of the cards | classes with 1 or 2 cards |
|---|---|---|---|
| average | .902 | .941 | .719 |
| votes summed, 1/8 | .873 | .931 | .626 |
| votes averaged per class, 1/8 | **.924** | .935 | .876 |
| votes averaged, very soft | .920 | .925 | **.894** |
| nearest | .892 | .930 | .737 |
| corrected vote (`kf.py`, own cards) | .868 | .936 | .567 |

At 20 ways: .786, .730, .798, .779, .745 with every class equal, so the averaged vote leads again and the summed one is last. When questions follow the counts, summing and averaging per class are level on the map (.832 and .826 at 20 ways), and summing leads on pixels (.632 against .597) and strokes (.752 against .733). *The corrected vote is the worst of all for classes with few cards.* Rescaling its penalty by class size recovers only 2 to 4 points of that. So the advice "correct the votes" holds for even cards only. The last row comes from other cards than the rows above (on them the summed vote had .871, .933, .601): the final deals the same cards to all.

**D. Context on glyphs: no gain found.** Frozen map numbers, small networks trained by cards. "Alone" has the same parts, but reads one example at a time. 600 steps of 16 cards.

| World, shots | fixed vote | alone | attention over the card | paper's two LSTMs |
|---|---|---|---|---|
| 990, 1 | .835 | .844 | .848 | .842 |
| 991, 1 | .769 | .784 | .785 | .784 |
| 992, 1 | .856 | .855 | .857 | .858 |
| 990, 5 | .948 | .940 | .941 | .940 |
| 991, 5 | .919 | .909 | .912 | .909 |
| 992, 5 | .957 | .955 | .954 | .954 |

(5-way; 5-shot fixed vote at its best sharpness on these cards.) Cards from one script show the same (largest difference .006). Training on the card at 5 shots does not beat the untrained vote at all. Limits: one rate (.003), one training length, and the map was fitted on the same past signs.
A second idea, cards on marked paper (all drawings of a card share a faint extra sign), also gave nothing: attention .731 and .671 against alone .733 and .674 (worlds 990 and 991, one shot, best rate; the last attention run on 991 was cut off by the time limit, so it has one rate). A network that reads each drawing alone learns to ignore the mark. Dropped.

**E. A world where context must help (positive control).** Sixteen numbers per example. On each card only two of them separate the classes, and which two changes from card to card. 5-way 1-shot.

| Rule | Share right |
|---|---|
| plain vote (= nearest) | .713 |
| network, each example alone, 2,500 steps, better of two rates | .768 |
| weighted by the card's own spread, no training | .797 |
| network that also reads a summary of the card, same steps and rates | **.809** |
| told which two numbers count | .819 |

The same network on glyph world 991: card .789, alone .789 at 1 shot; .913 and .913 at 5 shots, where the untrained vote has .915. Worlds 990 and 992 were cut off by the 10-minute limit and are not measured. So the context arm can find context when there is some, and finds none in our signs. One seed so far; the better rate (.004) is at the edge of its short list. An earlier attention arm did **not** pass this control in an easier version (.679 against .678 alone; card spread .707), so its null result alone would have proved nothing. The final uses the arm that passes.

**F. Order.** The paper's LSTM version after training on glyphs (991, 5 shots): dealing the same card in another order changes .5% of the answers; accuracy .911 to .912. In world E's easier version up to 9.0% changed. Attention and averages: 0 by construction.

**G. Ceiling.** A linear map learned from 200 stroke numbers with this loss, 15-way 1-shot cards, 600 steps, rates .001, .004, .016. 5-way 1-shot, worlds 990, 991: tau = 1 best .759, .695; tau = .1 best .829, .770; learned tau .828, .770 (ends near .09 to .10). With tau = 1 more rate made it worse. Rates sit at the edge of the list in both arms (lowest for tau = 1, highest for tau = .1): the final widens it. Same steps in all arms.

**Time.** A and C take 10 to 30 s a world, D 5 to 35 s a run, E 32 to 47 s a run, G 4 s a run, one thread. No graphics card is needed.

## 7. Experiment plan, fixed now

Final worlds 910 to 921 (12), scored once on test signs 440 to 599. Settings only from 990 to 992, validation signs. 95% t intervals of paired differences over the worlds; every world shown; an interval containing 0 is "not settled". No second batch. Every table prints guessing, raw pixels, centred pixels, stroke directions, linear map. Closed forms name "no training steps for the task; the map was solved once on 360 past signs".
**One sharpness per rule and description**, chosen on 990 to 992 over all even exams together (5-way and 20-way 5-shot; 1, 2, 4 forms), from the same 13 values; r from 8 values. The whole curve is printed too.

| | Question | Arms | Said beforehand | What else could come out |
|---|---|---|---|---|
| F1 | What do forms do to votes and averages? 10-way, 8 cards, J = 1, 2, 4 | average, vote, nearest, corrected, linear ridge, known forms; pixels, strokes, tilt undone, map | map, J = 2: vote minus average above .06, whole interval; vote within .03 of known forms; J = 1: vote not above average | the tilt-undone arm changes the order: then the claim names the description |
| F2 | Is the best sharpness in the middle? 5-way and 20-way 5-shot | full curve | vote minus nearest above 0 and vote minus soft end above 0, both exams, map | an end wins at one exam: print it |
| F3 | Uneven cards, 1 to 10, 5-way and 20-way, same cards for all | sum, mean of votes, average, M10's pull (one column, link), corrected | mean minus sum above .10 for classes with 1 or 2 cards; with questions in card shares the gap is within .02 or reversed | the pull beats all votes: say so |
| F4 | Does reading the card help? glyphs, 5-way, 1 and 5 shots, and world E | fixed vote, corrected vote, alone, card summary, paper's LSTMs | world E: card minus alone above .02 (if not, F4 is withdrawn from the page as a finding). Glyphs: "not settled" or below .01 | context helps on glyphs: then say how much and test same-script cards |
| F5 | Ceiling: tau 1, .1, learned | rates .0001 to .064 | tau .1 minus tau 1 above .03 | lower rates close the gap |

F4: rates .0003, .001, .004, .012 for every arm, chosen on 990 to 992; 800 steps, and once at 2,400 steps for every arm on the tuning worlds before any "A beats B" is written. World E uses 12 seeds. The page says "we found no gain in our signs", with the interval, not "context does not help".
If M4's tuned encoders (worlds 400 to 411) exist before the build, F1 and F2 gain one column for them, described only, with the step count. They do not exist today.
Computing: closed forms about 1 minute a world; F4 about 12 x 6 runs of 10 to 40 s (the LSTM arm on six worlds only if time is short, fixed before the run); F5 about 5 minutes. About 40 minutes on one thread, over the 20-minute guide: I ask the reviewer to allow it, or I cut the LSTM arm to one-shot cards.

## 8. Drawings and labs

Drawings: (1) album and loose leaf as dots in the plane, line thickness = share, bars per class; (2) shares to one-hot labels to class sums, in one row; (3) the dial's curve for J = 1 and J = 2 with both ends marked; (4) six ivy against one lilac, summed and averaged; (5) one page of leaves with a swapped third leaf, the two measurements stretched; (6) flow of the paper's version.
Labs, all playing at once, no prediction asked, every control reversible, still picture under reduced motion:
- **Nine leaves vote.** The dial glides from loud to quiet and back; lines and bars follow; the switch at tau = 4.54 is marked when it passes. Drag the loose leaf. Computed live.
- **More voters, more votes.** Ivy leaves arrive one by one; summed and averaged votes side by side.
- **The third leaf.** C moves along a path; the stretch of the two axes and the answer between A and B follow. Computed live.
- Saved results: curve of the dial by forms and description (F1, F2), with every world.
Labels at least 12 px at 390 px width; amber, blue, rose with shapes; no green.

## 9. Practice (none answered in the body)

1. *Pitch of a bell.* Bell A rang at 2 and 9, bell B at 4, 5 and 6; new sound 3. Squared distances 1, 36, 1, 4, 9. Summed votes at tau = 1: A .488, B .512; averaged per bell: A .588, B .412. Averages 5.5 and 5: B. Explain the three answers.
2. *Six against one.* Squared distances 4, 5, 5, 6, 7, 7 (class A) and 3 (class B). tau = 1: B .580. tau = 2: A .647. Switch at tau = 1.229. Averaged per class B wins at tau 1, 2 and 5.
3. *A report with cosine and no temperature.* 10 ways: ceiling .451, loss at least .797. Which tau allows .9? At most .455.
4. *Find the mistake.* "We tuned the sharpness on one-shot cards; accuracy did not depend on it." Why could it not?
5. *A third sample.* Query (5,5); A (4,8), B (7,5), C (1,6): plain 10, 4, 17, so B; weighted by spread 30, 36, 146, so A. With C at (5,14): 191, 9.3, 1701, so B.
6. *Copies.* One photo saved four times under one name: what happens to sum, mean of votes, nearest, corrected vote?
7. *Read a result.* Context version 44.2 against 41.2 at one shot, 57.0 against 56.2 at five, another team 43.56 against 43.40 and 55.31 against 51.09. What may you say?
8. *Choose.* Four short cases (one form and many classes; two forms; one class with ten times the examples and questions alike or not; a million stored examples).

## 10. Symbols

From sm-terms.md: tau (temperature of a softmax over similarities; sharpness = 1/tau in words), f(x), N, K, K_n for the shots of class n, S_i, Q_i, c_n, J (forms per class, M10).
New, this lesson only: a_i, share of example i (M10's trial point is a without index: say nothing, but never write a alone here); s(x, x_i), likeness; g(x_i, S), an example read in the light of its set (the paper's name); G and r, likeness among the examples and the penalty (sections 6 and 10 only). "Sum" and "average per class" of votes in words. With unit vectors, cosine at tau is squared distance at 2 tau: said once.

## 11. Prerequisites and links

Prerequisites (exact titles): Few-Shot Learning & N-Way K-Shot Setup; K-Nearest Neighbors (KNN); Attention Mechanism (Bahdanau, Luong).
Links out: `few-shot-learning-n-way-k-shot-setup`, `k-nearest-neighbors-knn`, `attention-mechanism-bahdanau-luong`, `episodic-training`, `prototypical-networks`, `siamese-networks`, `functional-analysis-rkhs` (check id at build), `gaussian-processes-gp` (check id), `self-attention-multi-head-attention` (check id), `graph-neural-network-based-meta-learning` (all examples exchange messages), `conditional-neural-processes-cnp-neural-processes` (attention over given points for functions), `in-context-learning-as-meta-learning` (check id).
Links in: Episodic Training and Few-Shot Learning already link here; Siamese Networks promises "Matching Networks let the query decide" which examples count more: sections 1 and 2 keep that promise.

## 12. Claim ledger

*Text* = I read the passage in the paper's text. *Reader* = a page-reading tool or search summary answered; open the passage before printing.

| Claim | Source | Read |
|---|---|---|
| p = sum a(x, x_i) y_i; a = softmax over cosine, no temperature; "subsumes" kernel density estimates and nearest neighbours; trained by episodes; no fine-tuning needed for new classes; cost grows with the support set; weak when test labels are distributed differently (dogs: 58.8 against 59.8 for the plain classifier) | Vinyals, Blundell, Lillicrap, Kavukcuoglu, Wierstra 2016, arXiv 1606.04080v2 | text |
| Full-context version: LSTM in both directions over the support set, LSTM with repeated attention reads for the query. Omniglot: no difference. miniImageNet, no fine-tuning: 41.2 to 44.2 (1 shot), 56.2 to 57.0 (5 shots); with fine-tuning 42.4 to 46.6, 58.0 to 60.0 | same | text |
| One shot: the two rules are the same; the LSTM puts an order on a set; 43.40 to 43.56 and 51.09 to 55.31 with context (their table, numbers from Ravi and Larochelle); squared distance better than cosine for the vote too (5 shots: 54.60 to 60.97) | Snell, Swersky, Zemel 2017, arXiv 1703.05175 | text |
| Repeated attention reads do not depend on input order; sequence models do | Vinyals, Bengio, Kudlur 2015, arXiv 1511.06391 | text |
| A set transformer over class averages beat LSTM, DeepSets and graph versions; temperature mattered in their matching baseline | Ye et al. 2020 (FEAT), arXiv 1812.03664 | text |
| Better results for matching networks after rescaling the input of the softmax | Chen et al. 2019, arXiv 1904.04232 | text |
| Locally weighted average with a kernel | Nadaraya 1964, Theory Probab. Appl. 9(1), 141-142; Watson 1964, Sankhya A 26(4), 359-372 | reader (search summaries only; not opened) |
| The same average written as attention, narrow width gives nearest neighbour, wide gives the global mean | Dive into Deep Learning, "Attention pooling" | reader |
| Labels as values, exp(-beta(1 - cosine)) over stored CLIP features, no training: 60.33 to 62.03 on ImageNet with 16 shots | Zhang et al. 2021 (Tip-Adapter), arXiv 2111.03930 | reader |
| Ridge regression per task inside training | Bertinetto et al. 2019, arXiv 1805.08136 | reader (abstract) |
| Uneven support sets (1 to 9 at random against 5 each): matching 62.27 to 57.26, averages 64.37 to 55.54. Their reason (matching looks at examples one by one) is an opinion, not a test | Ochal et al. 2021, arXiv 2101.02523 | reader |
| Context LSTM may neglect rare classes | Wang et al. 2018, arXiv 1801.05401, section 3: argued, not measured there | reader |
| Ivy: lobed juvenile leaves, unlobed leaves on flowering shoots | VicFlora, NZPCN, University of Illinois plant pages | reader (search summaries; one garden page refused the tool) |

Not to be written: "context does not help" (the paper found 0.8 to 4.2 points on miniImageNet, another team .2 and 4.2); "matching networks lose to prototypes" without naming distance, shots and description; "no training" without "for the new task".

## 13. Questions for the reviewer

1. Is section 6 (corrected votes) right in the main story? I think so: it beats the plain vote on even cards and it is the simplest case of "in the light of the others". Its failure on uneven cards is told in the same breath.
2. F4 costs most of the computing time. Allow about 40 minutes, or cut?
3. Is world E (which numbers count changes per card) enough as a positive control, given that it is built for context?
4. Does the hand case need the second query, where the nearest leaf misleads? I would keep it in the lab only.

## DESIGN READY

**Story in ten lines.**
1. A loose leaf, nine pressed leaves and no time to train: let the leaves vote.
2. Each share comes from a likeness; the labels are added up with these shares. That is attention with labels as values.
3. One dial sets how loudly closeness counts, and it can change the answer: ivy under tau = 4.54, lilac above.
4. One end is the nearest example, the other almost the class average; between them lies kernel smoothing.
5. A class with two forms has an average that resembles neither; votes do not mind. With one form the average is a little better.
6. More examples cast more votes. Averaging per class repairs it for rare classes, but only if the vote is soft enough.
7. Votes that repeat each other can be discounted in closed form; that is strong with even cards and bad with uneven ones.
8. A third leaf can change which measurement matters, so an example may be read in the light of the others.
9. The paper found up to 4 points on one collection and none on another; our signs show none, while a built world shows that the test can find it.
10. A new task costs no training step, because the learning was done before; the price is to keep and compare every example.

**Pilot numbers.** Map, 10-way with 8 cards: two forms, average .706, vote .810, nearest .786; one form, .918, .913, .891. Within .020 and .021 of knowing two and four forms. Corrected vote, 20-way 5-shot: .838 (vote .819, average .836). Classes with 1 or 2 cards: summed .626, averaged .876, corrected .567. Context on glyphs: no difference above .004 between attention and "alone"; in the built world .809 against .768.
**World.** Garden wall and album of pressed leaves (made-up measurements); shared glyphs unchanged; one built world of sixteen numbers.
**Open questions.** (a) Section 13. (b) M4's encoders are not saved yet; nothing depends on them. (c) Sources marked *reader* must be opened, Nadaraya and Watson first. (d) World numbers 910 to 921 and 990 to 992 need reserving in sm-terms.md; I have not edited it.

## Design review (26 December 2026, independent design reviewer for META)

**APPROVED WITH CHANGES.** The question is clear, the hand case is right, and the main finding (votes win when a class has several forms) is large and holds in every world. Three readings of the pilots do not hold as written: the uneven-card table, the corrected vote with class weights, and what the context test tests.

**What I recomputed with my own programs** (`metareview/m9a.py`, `m9b.py`; validation signs of 990 to 992; nothing from 910 to 921).
- Leaf trace, all shares, one switch only, at tau = 4.5415; averages at 16.56, 5.44, 69.44. Section 5.7 example, 5.8 weights, 5.9 ceilings and losses, practices 1, 2 (switch 1.229), 3 and 5: all agree.
- Uneven cards, 1 to 10, 5-way, 900 cards a world, the same cards for all rules, worlds 990 / 991 / 992, map:

| Rule | every class equal | card shares | classes with 1 or 2 cards |
|---|---|---|---|
| average | .912 / .872 / .931 | .950 / .921 / .962 | .744 / .638 / .781 |
| average scaled to length 1 | .936 / .899 / .947 | .954 / .922 / .963 | .860 / .791 / .879 |
| average, pulled (M1, M10) | .940 / .904 / .953 | .952 / .920 / .963 | .888 / .826 / .908 |
| votes summed, 1/8 | .884 / .840 / .900 | .940 / .911 / .950 | .653 / .542 / .675 |
| votes per class, 1/8 | .934 / .897 / .947 | .949 / .916 / .960 | .867 / .804 / .886 |
| votes per class, 1/4 | .937 / .899 / .948 | .948 / .914 / .957 | .886 / .826 / .902 |
| corrected, r = .1 | .878 / .834 / .904 | .941 / .912 / .956 | .610 / .490 / .659 |
| corrected, class weights, r = .1 | .886 / .843 / .911 | .943 / .915 / .959 | .640 / .519 / .688 |
| corrected, class weights, r = 10 | .933 / .898 / .946 | .952 / .923 / .962 | .850 / .783 / .869 |

- The same corrected vote with class weights and r = 10 on even cards (20-way 5-shot, 990 / 991): map .841 / .781 against .845 / .788 at r = .1 and .837 / .776 for the vote at 1/4; strokes .738 / .662 against .769 / .695 and .726 / .648.
- Built world, own version, 2,500 steps, one set of 3,000 test cards: card summary .811, .811, .811 (seeds 1 to 3, rate .012), each example alone .769, .771, .771. Rate .004, seed 1: .808 and .767. A summary taken from *another* card: .762. Untrained: plain .712, card spread .794.
- Paper numbers read again on ar5iv: 41.2, 56.2, 42.4, 58.0, 44.2, 57.0, 46.6, 60.0; dogs 58.8 against 59.8; Snell's table 43.40, 51.09, 43.56, 55.31. All agree.

**Changes**

1. **Uneven cards: the average is behind for a known reason, and repaired it is level.** An average of K cards lies on average sigma^2 d / K too far out, so -|c|^2 punishes the class with one card. Pulling the average, or only scaling it to length 1, brings .72 to .87 or .84 (mean of the worlds) for classes with 1 or 2 cards; the averaged vote has .85 to .87. Your own `c.py` printed the bias-corrected average ("mean-v/K": .905, .850, .910, ahead of every averaged vote with every class equal) and the record leaves it out. Print the pulled average beside the plain one, with a link to M10. Do not write that votes are better for rare classes. The finding of this lesson is *sum against mean of votes*.
2. **Questions and weights.** Rules in table C do share cards, questions and weighting, except the corrected row, as you say. The final deals the same cards to all, and pools the questions of classes with 1 or 2 cards (`c.py` averages over cards; the difference is small).
3. **Corrected vote: "worst of all with few cards" is a fact about r = .1, not about the rule.** With class weights *and* a larger penalty it is level with the averaged vote on uneven cards. It then loses part of its lead on even cards. Write: "one penalty does not serve both". In F1 and F3 give it class weights always (they change nothing on even cards) and search r up to 100 on the tuning worlds, over even and uneven exams together, like every other rule.
4. **Corrected vote goes into a closed part** ("Voters who say the same thing"), with its column kept in the open tables F1 and F3 and one sentence: "a closed form that discounts similar voters does better on even cards; opened below". So the simple rival is not hidden, and the open story stays on one line. It *is* a fit for the task; keep that sentence.
5. **"Our signs show no gain from reading the others" contradicts section 6.** The corrected vote reads the examples together and gains .01 to .02 on the map and .04 on strokes (even cards, 20-way 5-shot). The finding is narrower: *a small trained network that reads the card gave no gain over the same network reading one example at a time*. Use this wording in section 1, in the answer and in line 9 of the story.
6. **Name what F4 tests.** The arms are a *card summary* and, in the pilots, an LSTM copy, both on frozen map numbers. The paper trains encoder and context together from pixels. The page says "our small version", never "full-context embedding gave nothing". The description of the paper's version is right (both-direction LSTM plus a skip connection for the examples; an LSTM with repeated reads for the query). Your LSTM copy adds learned scales of .1 that the paper does not have.
7. **Drop the LSTM arm from F4.** In the easier built world it had .636 against .678 for the arm that reads alone, with half the steps. It has never been shown to find context where there is some, so its null result on glyphs could say nothing. The paper's own numbers carry that part.
8. **World E is a fair control if three things are printed:** it was built so that context must help; the untrained rule "weight by the card's spread" already reaches .794 of the .811; the arm fed another card's summary falls to .762, so the gain comes from the card and not from the parts. Arms are equal in size and steps. Rates .004 and .012 agree, so the edge of the list is no worry. Spread between seeds is about .001 against a gap of .040: **4 seeds, each with its own test cards, are enough**, not 12.
9. **The soft end, exactly.** Even cards, tau to infinity: probabilities go to equal shares, the *order* goes to that of x.c_n (cosine; c_n the average of the unit vectors), and for squared distance to |x - c_n|^2 + spread of class n. On unit vectors the two are the same rule, because |x - c_n|^2 + spread = 2 - 2 x.c_n (checked, 300 of 300 cards). This is not the average rule: it lacks -|c_n|^2, and costs .021 on your 20-way map row (.813 against .834). With uneven cards and summed votes the order goes to the largest class, whatever x is (300 of 300). So write "with equally many cards per class, one end ranks *nearly* like the class average", and give the size of "nearly".
10. **One dial, one direction.** Use tau everywhere: small = loud = nearest. Drop "1/tau from .001 to 10,000" from page, axis and tables. Between the leaf (squared units, 4.54) and the signs (cosine, 1/8) say once that tau means nothing without the width of a class: cosine 1/8 is squared distance 1/4, which is .40 to .51 of the squared width of a sign.
11. **Eight open sections become six.** (1) nine leaves vote; (2) one dial and its two ends, sections 2 and 3 together; (3) when votes beat an average; (4) a page full of ivy; (5) in the light of the others; (6) what a new task costs, and choosing. Closed: corrected votes; ceiling and slope. The bridge from (4) to (5): "counting voters is one way in which a vote depends on the whole page; is there more to read there?"
12. **Practice.** The body (5.4) gives away practice 4: keep "with one example per class the dial never changes the answer" and leave its consequence for one-shot tables to the reader. Practice 7 asks about numbers that section 7 prints: use Snell's cosine and squared distance rows instead (vote, 5-way training: 46.43 and 46.43 at one shot, 54.60 and 60.97 at five). Practice 5 repeats the hand case: let the reader place a third sample so that the answer changes. Practice 6: ask about sum, mean and nearest only, since the corrected vote is closed.
13. **Sources.** Omniglot: the paper says context "did not seem to help much" and left it out of the table; do not write "no difference". The dogs row is the context version. "Squared distance better than cosine for the vote" holds in that table at five shots; at one shot with 5-way training they tie. Nadaraya and Watson: say that the rule is *known as* Nadaraya-Watson; credit neither paper with content until it has been opened.
14. **F1 and F2** stand. F2's claim "never at an end" is for even cards with more than one example per class: say so.

**Your four questions.** (1) Closed part, with the column open (change 4). (2) See below. (3) Yes, with change 8. (4) Lab only, plus one sentence in section 2: "had the truth been lilac, the loud vote would have been wrong"; the measured curve then decides.

**Computing.** The full plan is not needed. Smaller plan: no LSTM arm; world E with 4 seeds, two arms and one run with another card's summary; glyphs with 12 worlds, 1 and 5 shots, two arms; rates .001, .004, .012 on the tuning worlds; the 2,400-step check there for both arms; F5 as planned. From your run times I expect about 25 to 30 minutes on one thread including tuning. *Lost:* only a sentence about the paper's LSTMs on our signs, which change 7 rules out anyway. If it must fit in 20: glyph arms on 8 worlds instead of 12, which widens the interval by about a third. Do not cut F1 to F3, and do not cut tuning. Time one final world first.

**Limits of this review.** I did not train the LSTM arm, did not rerun F5 or the glyph context runs, did not rerun one, two and four forms for M9 (M10's review covers them with other worlds), and ran the even cards on two worlds only. My three seeds of world E share their test cards. I read the two papers through a page reader and opened neither Nadaraya nor Watson nor the other sources marked *reader*.

## Author: changes applied, own checks, frozen plan (26 December 2026, before any final world)

All 14 changes of the review are taken over into the page plan. Checked with the shipped programs:
- Order at the quiet end is that of x · c_n on even cards, and the largest class wins on uneven cards with summed votes (`test_matching.py`, 100 random cards each).
- Quiet end on the 20-way map row, tuning worlds: .813 against .836 for the average rule, so about .023 (review: .021).
- Uneven 5-way cards, linear map, classes with 1 or 2 examples, tuning worlds: summed .692, plain average .718, averaged votes .851, pulled average .875. The pulled average leads or is level, as the review found.
- Corrected vote with class weights, one tau and one penalty searched over all seven exams. Linear map, tau 1/4: penalty 3 is chosen (few-example classes .780); at penalty 100 they reach .869, but two forms fall from .816 to .807. One penalty does not serve both.
- Copies example recomputed with the full rule (centred labels, class weights): −.088 / .088, single copy −.083 / .083 (`check_practice.py`).

**Settings** (`settings.json`): chosen over seven exams and worlds 990 to 992, validation signs. One setting lies at the end of its list (corrected after the closing review; this line used to say none): the corrected vote with stroke directions chose tau 1, the first of its eleven values, and the tuning score still rises towards it. The rival may be undertuned there.
**Finals:** `exams.py final` on 910 to 921, once. Success lines as in section 7 and in the review; anything else is reported as it falls.
**Networks:** rates chosen on 990 to 992 (signs) and seed 1 (built world); 2,400-step check there; finals on 910 to 921 and built seeds 11 to 14 with their own test cards.
**Dial in training:** six rates for each of three dials on 990 to 992; 1,800-step check there; finals on 910 to 921.
**M4's trained encoders** are left out: they belong to worlds 400 to 411, whose test signs other lessons have scored, and would need their own search of tau. The page does not claim anything about them.
