# Meta-Learning for Continual Learning: research and design (stage 1)

Row M41. Id `meta-learning-for-continual-learning` (checked by node import of navigation.js, 26 December 2026), title kept, section "Uncertainty, Theory & Open Problems", level frontier. No topic note. Short name `meta-continual`, port 7646, `dist-metacontinual`, CSS prefix `mcl-`. Pilot programs and logs: scratchpad folder `metacontinual/`. Only this file has been added to the repository. Author record, not an independent review.

## 0. Read this first: budget and limits of the pilots

- **Budget.** `minutes.log` holds 5.86 processor minutes. One job was stopped by its time limit before it could log; it can have used at most 1.6. So **at most 7.5 of 22** are used. The 80% mark is 17.6. The finals are planned at about 8.5 (section 6), with a cut written down.
- **Pilot numbers are directions, not results.** Two made-up worlds (seeds 1 and 2), validation honeys only. The test honeys of no world have been scored. The settings in the tables are read from the same seasons that give the score.
- The world was not changed after a result. A second region ("abroad") was added to it as a second question, before anything had been scored there.
- **Two arms were rebuilt after a first poor score**, and the page must say so. (a) Replay with a purely random memory reached .72; with jars dealt evenly among the honeys, .84. (b) The look-ahead arm first took its wide loss only after the last inner step. The authors' code takes it after every step and averages, so it was rewritten that way. The rewrite helped the fixed step (home, best .72 before, .83 after) and hurt the learned step (best .76 before, .63 after; different lists of settings). Both forms go into the disclosure, and both are tuned in stage 2.
- All jobs ran through small.sh, NumPy, one thread. Peak memory was not measured; arrays are small (largest: 20 to 40 copies of an 8,000-number network). Stage 2 measures it on the first run.

## 1. The question and its answer

**Question.** Things to learn arrive one after another, and each new one pushes out the old. Can we practise beforehand on past streams so that later steps no longer wipe out earlier ones? And is that better than simply keeping a few old examples, or an average of each kind?

**Answer in plain words (also near the end of the page).** Yes, it can be practised. A network whose way of seeing was trained through whole past seasons forgets far less when it then learns by plain steps. But in our cellar three simpler things did as well or better. Bring all readings to a common centre and length, and tiny steps hardly forget, as long as every honey brings equally many jars. Keep a few old jars and mix them in fairly. Or, best of all here, do not take steps: keep one running average per honey and one running table of how jars of one honey differ. Sums do not depend on the order. What past seasons are really good for is learning *how to look at a jar*, and every way of learning gains from that.

**After reading, the learner can**
1. work out by hand how much one step for a new thing harms an old one, and say when the product of slopes misses the harm;
2. write learning without forgetting as an inner and an outer loop, and name what is learned beforehand and what during the stream;
3. explain why running sums, and steps that are small enough, do not depend on the order;
4. say what OML, MER and La-MAML each change;
5. score a stream: during, at the end, change since learned, and what was allowed to be stored or told;
6. choose between averages, averages with a shared spread, replay and learned seeing, and say what each one needs.

**Prerequisites (exact catalogue titles, all published):** "Meta-Learning Problem Formulation"; "MAML (Model-Agnostic Meta-Learning)"; "Gradient Descent Variants (SGD, Adam, AdaGrad, RMSProp, LAMB, LARS)"; "Prototypical Networks". Recalled by link: "Reptile"; "ANIL (Almost No Inner Loop) & Meta-SGD"; "Randomized Algorithms, Sampling & Error Guarantees" (fair sample from a stream); "DQN & Rainbow Extensions" (replay).

**First-pass route:** sections 1 to 6 and 9. Deeper: 7 and 8. Section 9 may use nothing that only 7 or 8 explains.

## 2. World: the honey cellar

A beekeepers' cooperative buys honey as the year flowers: willow in April, then rape, acacia, lime, chestnut, heather. A beekeeper brings five jars of one honey and says what it is. A lamp shines through each jar and an instrument writes down how much light passes in 24 colour bands. The jars are sold before the next delivery. In December unlabelled jars come back, all ten honeys mixed, and somebody must say which is which.

Why this world: the order comes from the seasons and nobody can shuffle it. The old honey really is gone. The cooperative has the notebooks of other regions' seasons, with other honeys: these are the past tasks. Searched: "honey" is in no taken world, no terms file and no design. It occurs by chance in two unrelated topic files.

**The generator** (`honey.py`; made up, the page says so). Eight pigments with smooth absorption curves. A honey is a mixture of them, amounts from a gamma distribution. A jar of it has its own age (darkens the blue end), thickness (stretches the whole curve), cloudiness (mixes in white light) and a little noise. Reading = light passed, standardised with past jars.
- One world: 100 past honeys, 40 for choosing settings, 80 for the test, 40 jars each. A season = 10 honeys drawn at random, 5 jars each to learn from, 10 each for the December exam.
- **Home:** new honeys, same pigments and same ageing. **Abroad:** other pigments, and ageing darkens the red end instead. The way of seeing learned at home is then partly wrong. Built by us: it shows what *can* happen, not how often.

**Hand case (sections 1 to 3):** two honeys, two bands, one number to predict: +1 for lime, -1 for acacia.

## 3. Overlaps

| Idea | Taught there | Reminded here | New here |
|---|---|---|---|
| Inner and outer loop, support and query | M1, M13 | one sentence | the inner loop is a *stream* and the query asks about all of it |
| Slope through a step | M13 | link | the same slope through 50 steps of a last layer, in one line |
| Steps that align slopes, the term with g_1 . g_2 | **M14 (owner)** | one sentence and link | what the product says about an *old* thing, and where it says nothing |
| Head only; step per weight, never negative | **M15 (owner)** | one sentence each | OML adapts the head too, but its training goes through forgetting; La-MAML's steps change during the stream |
| Wiping the least used line; names that arrive one turn late | **M20 (owner)** | one sentence: there a thing is lost because a line is wiped, here because a weight is shared | none |
| Class averages, dividing by a shared spread | M10; linear_map.py lessons M3, M4 | one sentence and link | that they can be kept up to date as sums, whatever the order |
| Fair random sample of a stream (reservoir) | Randomized Algorithms, section 4 | one sentence and link | why a fair sample of *jars* can miss a *honey* |
| Replay in RL | DQN & Rainbow Extensions, section 3 | one sentence and link | equal-storage comparison |
| "Retention" and "forgetting" as two scores after fine-tuning | Transfer Learning & Fine-Tuning: Reuse, Adapt, and Verify | link | the table of scores over a whole stream |
| Memory written by gradients at use time, with a forgetting gate | Titans lesson | none | none |
| Weights written per task to avoid forgetting | M22 cites von Oswald and colleagues | one sentence at most | none |
| **Plain continual learning, catastrophic forgetting, elastic weight consolidation** | **Not published.** "Continual / Lifelong Learning" (frontier-research) and the glossary entry "Catastrophic Forgetting" are planned, without a brief | - | only what this question needs: interference by hand, replay, sums, scoring. EWC gets two sentences and a source |

**Border proposed for the two planned entries:** Continual / Lifelong Learning would own the families of remedies (protecting weights, growing networks, distillation, generated replay), benchmarks and language models over time. It should link here for interference by hand, order-free sums and learning beforehand. The glossary entry links to both.

## 4. Derivations and exact answers

`hand.py` computes 4.1 to 4.3 in exact fractions.

**4.1 One step for the new, its effect on the old.** Prediction f = w.x, loss (1/2)e^2, e = f - y. A step on B: w <- w - alpha e_B x_B. So the prediction for A moves by **-alpha e_B (x_A . x_B)**: step, times the new error, times the overlap of the readings. Exact for a linear model.
Trace: lime A = (2, 1), y = +1; acacia B = (1, 2), y = -1; alpha = 1/5; w = (0, 0).

| | w | answer for A | answer for B |
|---|---|---:|---:|
| start | (0, 0) | 0 | 0 |
| after A | (.4, .2) | 1 (right) | .8 |
| after B | (.04, -.52) | **-.44** | -1 (right) |

Overlap 4, error on B 1.8, so A moves by -.2 x 1.8 x 4 = -1.44. A's loss goes from 0 to 1.0368.

**4.2 Where the product of slopes is silent.** Exact for squared loss: change of A's loss = -alpha g_A . g_B + (1/2) alpha^2 e_B^2 (x_A . x_B)^2. In the trace A is learned perfectly, so g_A = 0. **The product says "no harm" just when there is most to lose**, and all of the 1.0368 comes from the second term. With A half learned (w = (.2, .1)): e_A = -.5, e_B = 1.4, g_A . g_B = -2.8. At alpha = .01 the forecast is .0280 and the truth .0296; at alpha = .2 it is .56 against 1.187. MER's definition of interference (g_A . g_B < 0) is a statement about small steps at a place where the old thing still has a slope. The page says so without calling the paper wrong: over many steps A's slope comes back.

**4.3 Learn how to look (OML in one number).** Split each reading into what the two honeys share, 1.5 (1, 1), and what separates them, (+-.5, -+.5). A dial r multiplies the shared part. Each honey is learned exactly in one step (alpha = 1/|x|^2). With rho = overlap / |x|^2 = (4.5 r^2 - .5)/(4.5 r^2 + .5), A's answer after B is 1 - rho(1 + rho), so A's loss is (1/2) rho^2 (1 + rho)^2.

| r | A | overlap | rho | A's answer at the end | A's loss |
|---:|---|---:|---:|---:|---:|
| 1 | (2, 1) | 4 | .8 | -.44 | 1.0368 |
| 2/3 | (1.5, .5) | 1.5 | .6 | .04 | .4608 |
| 1/3 | (1, 0) | 0 | 0 | 1 | 0 |
| 1/6 | (.75, -.25) | -.375 | -.6 | 1.24 | .0288 |
| 0 | (.5, -.5) | -.5 | -1 | 1 | 0 |

Two good places: **no overlap**, so B's step does not touch A; and **exactly opposite**, so A's step has already taught B and no second step is needed. OML's Figure 2 speaks of orthogonal and parallel solution sets. Turning r down from 1 to 1/3 is the outer loop; the stream A, B is the inner loop. Conditions: linear prediction, one jar each, exact learning in one step.

**4.4 Sums do not know the order.** Average: c_k <- c_k + (x - c_k)/n_k. It equals (sum of the jars of k)/n_k, whatever came between. Shared spread: keep S <- S + (x - c_k,old)(x - c_k,new)^T (Welford's update; name it only after checking a source); it equals the total scatter within honeys. Neither needs an old jar. Limit: they belong to one fixed way of seeing. If that changes, the sums cannot be recomputed. Storage in numbers: averages 10 x 24, counts 10, half of the symmetric 24 x 24 table 300.

**Not forgetting is not the same as staying right.** The averages of old honeys never change, yet an old honey can still be confused with one that came later. The score falls although nothing was lost. Control: the same rule built at once from all honeys heard so far gives the same score, by construction.

**4.5 Very small steps are sums too.** Softmax head from W = 0. While all scores are still near 0, the slope for one jar is (1/N - 1[y = k]) x. So W_k = alpha (sum of the jars of k) + a part common to all k. The order drops out, and the score is n_k c_k . x. Compare with the nearest average: c_k . x - (1/2)|c_k|^2. The two agree if all averages are equally long **and** all honeys have equally many jars. With unequal counts the common honeys win; dividing by n_k repairs that, and then it *is* the average. Limit for alpha -> 0 at a fixed length of stream. With tiny steps the probabilities stay near 1/N: only the order of the scores is of use.

**4.6 OML's slope through the season.** Head step W <- W - alpha (p - y) phi^T. Backwards, with Lambda the slope with respect to W after a step and S = diag(p) - p p^T: Lambda <- Lambda - alpha S (Lambda phi) phi^T, and the slope for phi is -alpha [Lambda^T (p - y) + W^T S Lambda phi]. Checked against finite differences: largest gap 2e-9. The page shows the code and one sentence; the formula is deeper.

**4.7 Look-ahead with inner step 0 is replay.** La-MAML takes single steps on the delivery, then the slope of the loss on delivery plus memory at the place reached, and applies it to the starting weights. If the inner step is 0 the place reached is the start: ordinary replay. So replay lies on the list of settings of the look-ahead arm.

## 5. Pilot numbers

Every score is the best of its own list of settings on the same seasons, so all of them are a little too good, and arms with longer lists more so.

**5.1 How to look, times how to learn** (home, 40 other honeys, 100 seasons, 5 jars each, one pass; share right in December, chance .10). World 1, networks 24-64-64 trained for 2,000 steps on past honeys. Plain steps at the best of 7 step sizes.

| Way of seeing | plain steps | plain steps, centred and length one | nearest average |
|---|---:|---:|---:|
| raw bands | .39 | .45 | .518 |
| raw bands, evened out by the shared spread of past jars | .61 | .84 | .932 |
| network trained to name the 100 past honeys | .38 | **.937** | .942 |
| network trained for class averages, on the same past seasons | .36 | .968 | **.975** |
| network trained through the season (OML), inner step .01 | **.864** | .938 | .950 |

Reading. OML does what it promises: .38 to .86 with plain steps. Two operations without any practice on streams (subtract the past average, scale to length one) lift the ordinary network to .937. The nearest average is ahead in every row. OML with inner step .1 gave .860, .941 and .945. OML's loss was still falling at 2,000 steps, so the finals check three times the length.

**5.2 Unequal deliveries** (world 2, networks trained 1,200 steps; 2 to 8 jars per honey, 50 in all, against 5 each):

| | equal | unequal |
|---|---:|---:|
| ordinary network, plain steps | .35 | .28 |
| same, centred and length one | .90 | **.54** |
| OML network, plain steps | .81 | .72 |
| OML, centred and length one | .90 | .77 |
| ordinary network, nearest average | .915 | .907 |

This is what 4.5 predicts. The two-operation trick needs equal deliveries. OML keeps more, although it was trained on equal ones. Averages hardly notice.

**5.3 The whole network learns during the season** (world 1, start = ordinary network, centred, scaled; 40 seasons, or 20 where marked *). A memory of 10 jars is 250 numbers, as many as 10 averages with counts on the raw bands. "Right after" = score of a honey when just learned. "Change" = from then to December.

| Arm | home: December | right after | change | abroad: December |
|---|---:|---:|---:|---:|
| plain steps, best of 5 step sizes | .74 | | -.14 | .36 |
| replay, 10 jars, purely random memory and batches | .72 | | -.29 | .44 |
| replay, 10 jars, dealt evenly, 15 rounds / 40 rounds | .83 / .84 | .95 / .96 | -.13 / -.14 | .51 / .58 |
| replay, 20 jars, 40 rounds | .90 | .97 | -.08 | .69 |
| replay, 45 jars, 40 rounds | .92 | .97 | -.05 | .75 |
| MER, our small version, 10 jars dealt evenly, 15 rounds | .84 | .94 | -.10 | .58 |
| same single steps without Reptile's pull back (*) | .84 | .97 | -.15 | .60 |
| look-ahead, inner step .003 (*) (replay on the same seasons: .82 home, .51 abroad) | .83 | .91 | -.09 | .52 |
| look-ahead, inner step .03 (*) | .70 | .20 | +.56 | |
| look-ahead with a learned step per weight, best of 4 (*) | .63 | .17 | +.52 | .26 (one setting) |
| everything together, whole network | .94 | | | .81 |
| nearest average, ordinary network, fixed | .951 | | | .569 |
| averages and running shared spread, ordinary network (*) | **.96 to .97** | | | **.85 to .86** |
| averages and running shared spread, raw bands (*) | .92 to .95 | | | **.83 to .86** |

Reading.
- Fair dealing matters more than the clever part (.72 to .84).
- MER's lead over replay at 15 rounds abroad also appears without its pull back, so the many single steps explain it, not the alignment. To be tested in the finals.
- Abroad, plain averages with the home way of seeing lose to replay with 20 jars. **This is the case where a frozen way of seeing hurts.** But averages with a spread learned from the new jars themselves beat replay, and even training the network on everything together. The spread must come mostly from the new jars: if past jars weigh like 1,000 new ones, the score abroad falls to .67 to .74. The rows show weights of 0 to 10 past jars; this weight is a setting and is tuned like the others.
- The look-ahead arm is best when its inner step is close to 0, that is, when it is nearly replay. With larger inner steps it hardly knows the honey it was just taught (.20), and "change" is +.56: **a splendid number for a poor learner.** Each delivery here holds one honey only; the papers' deliveries hold several classes. The page names that difference and gives no verdict on La-MAML.

**5.4 What the pilots do not show.** One world for each table; no intervals; learned steps tried at 4 settings only; no test of why the look-ahead arm fails; "together" for the whole network is not tuned beyond three step sizes, so it is a strong solution and not a proven ceiling.

## 6. Final experiment, fixed beforehand

**Settings** on tuning worlds 4190 and 4191 (validation honeys), full list for every arm, scores along each list printed. If the best lies at an end, the list is widened for all arms, then frozen. **Finals:** worlds 4101 to 4108, test honeys, opened once. Every world draws new honeys, new pigments, new networks. Interval: t interval of paired differences over the 8 worlds, all worlds shown.

**Everybody gets** the same past seasons, the same 1,200 training steps, the same start for the whole-network arms, and the same seasons in the exam. Counted beside each row: numbers stored, example slopes used, what it was told.

- **Part A (head only; home; equal and unequal deliveries).** Ways of seeing: raw, raw evened out, untrained network, ordinary network, network trained for averages, OML. Ways of learning: plain steps; plain steps centred and length one; replay with 10 jars dealt evenly; nearest average; everything together. 60 seasons per world.
- **Part B (whole network; home and abroad; 20 seasons per world).** Plain; replay 10 jars random; replay 10 and 22 jars dealt evenly; MER; its single steps without the pull; look-ahead with fixed and with learned steps; everything together. Beside them averages, and averages with a running spread, on raw bands and on the network. 22 jars are 550 numbers, as many as raw averages, counts and half the spread table together.
- **Equal work.** Replay, MER and single steps at the same number of example slopes. Look-ahead needs more for each round; its rounds are cut to the same total.
- **Three times the length:** OML and the ordinary network at 3,600 steps on one tuning world.

| Claim | Counts as shown if | Could come out otherwise |
|---|---|---|
| Training through the season makes plain steps forget less | OML minus ordinary network, plain steps, interval above 0 | the ordinary network at a smaller step catches up |
| Two operations do as well with equal deliveries | interval of the difference to OML above -.03 | the pilot world was lucky |
| They fail with unequal deliveries, OML less so | both intervals clear of 0 | |
| Averages beat plain steps on OML's own network | interval above 0 | |
| Replay beats frozen averages abroad | 22 jars minus averages on the ordinary network, interval above 0 | |
| Averages with a running spread beat replay abroad | interval above 0 | |
| MER's pull adds something | MER minus single steps at equal work, interval above 0 | the pilot says no |

An interval that holds 0 is written "not settled".

**Cost:** Part A about 28 s for each world, Part B about 25 to 30 s, tuning about 1.5 minutes, together about 8.5. **Cut written down beforehand:** if the first final world costs more than 65 s in all, Part B runs on 6 worlds. At 17.6 minutes in total I stop and ask.

## 7. Story, section by section

| # | Section | Need, content, bridge |
|---|---|---|
| open | plain visible paragraph | The cellar in December. In April it knew willow honey perfectly; in December it calls everything heather. Keep a jar of each? Learn differently? The opening already says that a very simple list does best here |
| 1 | One step for the new one | The trace 4.1 with a drawing of the two arrows. The move is step x new error x overlap. *Can we see harm coming?* |
| 2 | When the warning is silent | The product of slopes, and 4.2: silent at the moment of most to lose. MER's words transfer and interference. *So change the overlap itself* |
| 3 | Practise on past seasons | The dial r: inner loop = a season, outer loop = the exam about all of it. Lab A. OML: what is learned beforehand (seeing), what in the stream (the head). ANML in one sentence. *How would we know that it helps?* |
| 4 | How a stream is marked | The table R of scores; December, right after, change; the learner with a splendid change that knows nothing; what may be stored, one pass or many, told which task or not (three scenarios). *Now the exam* |
| 5 | Seeing times learning | Part A as one grid, drawing and Lab B. OML works. What did it find? Subtract and scale. Tiny steps are sums (4.5), so unequal deliveries break them. *If sums are the point, why take steps?* |
| 6 | Keep sums | Averages and running spread; order drops out; not forgetting is not staying right. Price: a fixed way of seeing. *And if that is wrong?* |
| 7 | When seeing must change (deeper) | Abroad. Replay, fair dealing, MER and its control, storage dial. The running spread wins again |
| 8 | Looking ahead (deeper) | La-MAML: steps, wide loss, one step per weight; inner step 0 is replay; our result with its condition |
| 9 | What the papers found, and choosing | Published table with its settings; the dispute between MER's authors and Chaudhry and colleagues; closing table by need; the opening answered |
| end | practice, further learning, references, readiness, recap | |

Misconceptions met: forgetting means the capacity is used up (1); a product of slopes of 0 means safe (2); change close to 0 or positive means a good learner (4); replay on a tiny memory must overfit (9); a method without forgetting never gets worse on old things (6); a learned start is enough (3: OML's authors did clearly better by learning the encoder, their Appendix C.1).

## 8. Drawings and labs

1. **Two readings as arrows**, answer line for A before and after B's step; the shaded move is the overlap. Phone: arrows above, trace below.
2. **The warning and the truth:** A's loss against the size of B's step, the straight forecast flat at 0 and the true curve rising; second panel, half learned.
3. **Inner and outer loop as a season:** ten deliveries in a row, the head changing below them, the December exam at the end, one long arrow back to the way of seeing.
4. **Table R as a staircase of cells,** three small ones side by side: forgets, keeps, never learned.
5. **The grid** seeing x learning as dots on one common scale, chance and "everything together" marked, all worlds as small dots.
6. **Home and abroad,** score against numbers stored: replay as a curve over its number of jars, the sums as single marks.

**Lab A, the shared part.** Question: how much of what the honeys share should be let through? One slider r, 0 to 1. Shows arrows, overlap, the trace of answers and A's loss, at once. Starts at r = 1. Exact formula; both good places reachable. The sentence under the drawing is computed from rho.
**Lab B, one season.** Question: what does each learner still know after each delivery? One final world; pick a learner (5) and home or abroad, step through deliveries; table R fills, the three scores beside it. Built from the same run as the page's table; if it shows one season, it says so and prints the mean beside it.
No other labs.

## 9. Practice (none answered in the body)

1. *By hand:* two other readings, integers, one step each, squared loss: how far does the first answer move, and which overlap would leave it alone?
2. *Read a score table:* a 4 x 4 table R from a plastic sorter. Compute December and change; two learners, one with the better change and the worse December. Which would you hire?
3. *Find the fault:* running average written with m += (x - m)/N, N the length of the whole stream. What does the average become, and which kinds suffer? (Run before printing.)
4. *A fair sample that is not fair to kinds:* chance that a kind with 5 of 50 items is missing from a random memory of 10: C(45,10)/C(50,10). Then the repair.
5. *Design:* a mushroom drying loft with a new camera. Which numbers may be kept, which become worthless, what would you store as insurance?
Each solution is executed or brute-forced before it is printed. Checks against the body, outputs and lab states come in stage 2. If the page prints the chance in 4 anywhere, the numbers there are changed.

## 10. Symbols and words

From sm-terms.md: theta (shared), phi_i (adapted), alpha, eta, J, c_k, S_i, Q_i, N. A way of seeing is f(x). **Clash:** 4.6 writes phi for the network's output; the page writes f(x) there, because phi_i is the adapted weights (here the head W).

| New | Meaning and limits |
|---|---|
| x_A, x_B; e_A, e_B; g_A, g_B | hand case: readings, errors (answer minus truth), slopes of the loss |
| r; rho | dial on the shared part; overlap / squared length. Hand case only (rho has other uses in M38 and S5) |
| R_tj | score on honey j after delivery t. **R is a return in RL and a true error in M38: this row only, always with two indices** |
| *December*, *right after*, *change* | papers: average or retained accuracy; learning accuracy; backward transfer |
| *delivery*, *season* | five jars of one honey; one whole stream, that is, one task of the family |
| *seeing* / *learning* | fixed representation / rule used during the stream |
| *running spread* | shared covariance within honeys, kept as a sum |
| *dealt evenly* | every batch and the memory give each honey the same share |
| *pull back* | Reptile's step from the start towards the end of the walk |
| *look-ahead* | our small version of La-MAML's rule; the paper's name only for the paper |

Reserved: honey worlds 4101 to 4108 final, 4190 and 4191 tuning; 1 and 2 used in pilots.
World taken: honey cellar of a beekeepers' cooperative. Practice: plastic sorter, mushroom drying loft.

## 11. Links

Out: M1, M10, M13, M14, M15, M20; Randomized Algorithms; DQN & Rainbow Extensions; Transfer Learning & Fine-Tuning; M22 (one line).
In, wanted (shared files, not edited by me): M14 at its section on when to walk (MER uses the pull inside a stream); M15 at learned steps (La-MAML); M10 (averages as running sums). M20 links here already. The two planned entries in section 3 need the border as a topic note.

## 12. Claim ledger (all read 26 December 2026)

How read: **T** = the arXiv PDF was fetched, its text extracted, and the named part read there. **A** = abstract page only. **C** = source code read through a page reader's summary, not line by line.

| Claim | Source and place | How |
|---|---|---|
| OML learns a representation offline through online updates of a prediction network, scored on a random batch; the inner loop updates only the prediction network | Javed and White 2019, arXiv:1905.12588v2, section 3, Algorithm 2, Figure 7 | T |
| Learning an encoder worked clearly better for them than learning only an initialisation; they offer an explanation (early layers change greedily on a correlated stream), not a test of it | same, section 3 and Appendix C.1. The numbers are in Figure 9, not read | T |
| Split-Omniglot, one class per task, 50 tasks, buffer 200. Online: 4.64 standard, 64.72 OML, 21.16 pretraining. ER-Reservoir: 52.56, 68.16, 36.72. MER: 54.88, 76.00, 62.76 | same, Table 2. **On OML's representation MER is above online updates: this row must be printed too** | T |
| Representation sparse (3.8% active) with no dead units | same, Table 1 | T |
| ANML gates the prediction network by a second network; 600 classes in a row: 63.8%, OML 18.2%, OML with one layer tuned 44.2% | Beaulieu and colleagues 2020, arXiv:2002.09571, sections 3 and 4 | T, parts found by search |
| Transfer and interference by the sign of the product of slopes; objective; Algorithm 1; reservoir memory | Riemer and colleagues 2019, arXiv:1810.11910v3, equations 1, 2 and 4, section 3 | T |
| MER against replay, 200 stored: rotations 77.42 against 70.72, permutations 73.46 against 69.52 | same, Table 6. **Row labels are shifted in the extracted text; assigned by blocks of three and matched to Table 2 for MER. Look at the PDF page before printing** | T |
| Replay on a tiny memory beats A-GEM and MER on their four benchmarks; training on it again and again helps | Chaudhry and colleagues 2019, arXiv:1902.10486v4, abstract, section 5.4 | T |
| Random memory is best except below about 3 examples per class; then balanced memories win | same, section 5.4 | T |
| Settings chosen on a separate short stream of tasks | same, section 3.1 | T |
| La-MAML: objective, learned step for each weight, cut at 0, applied also to the outer update | Gupta and colleagues 2020, arXiv:2007.13904v2, equations 7 to 9, Algorithm 1 | T |
| CIFAR-100, one pass, 200 stored: ER 47.88, MER 44.87, C-MAML 55.57, La-ER 56.12, La-MAML 61.18 (3 seeds). Tasks of 5 classes, **task told** | same, Table 3, sections 5 and 5.2 | T |
| Rotations and permutations, 200 stored: La-MAML 77.42 and 74.34, MER 77.42 and 73.46. One head of 10 outputs, unlike CIFAR-100 | same, Table 1 and appendix on experiments | T |
| Code: wide loss after every single step, averaged; slopes clipped; steps kept from going below 0 | github.com/montrealrobotics/La-MAML, model/lamaml.py | C |
| Table R, average accuracy, backward and forward transfer; constraint on products of slopes | Lopez-Paz and Ranzato 2017, arXiv:1706.08840, section 2, equations 2 to 4; section 3, equation 7 | T |
| Three scenarios: task told; not told; must be inferred. Split MNIST, last scenario: EWC 20.01, no remedy 19.90, iCaRL (2,000 stored) 94.57 | van de Ven and Tolias 2019, arXiv:1904.07734, Tables 1 and 4 | T |
| Running class means and shared covariance on a fixed network; means of different classes are independent; no old examples stored | Hayes and Kanan 2020, arXiv:1909.01520v3, section 3 | T |
| ImageNet, score relative to offline training: about .75 against .69 for iCaRL | same, Table 1. **Columns are scrambled in the extracted text; check on the PDF page or leave the numbers out** | T |
| EWC slows learning on weights important for old tasks | Kirkpatrick and colleagues, arXiv:1612.00796 | A |

**The dispute (section 9).** MER's authors report a clear gain over replay. Chaudhry and colleagues report that replay beats MER. La-MAML's Table 3 also has MER below replay. Data, networks, memory rules and passes differ. The page lists the conditions of both sides and gives no cause.

No site refused. All papers were opened on arxiv.org.

## 13. Open questions for the design review

1. The strongest rule here, averages with a running spread, fits a world in which jars of one honey differ along a few shared directions. That is built in. I would say so beside the table and in the answer. Is a control world wanted in which one honey has two looks, so that one average is wrong? It would cost about 1 minute.
2. Is La-MAML worth its own deeper section, given that our deliveries hold one honey each, which seems to be its hard case? The alternative is one paragraph in section 9. I lean towards keeping it short: the rule, "inner step 0 is replay", and one row.
3. Is reserving R with two indices acceptable, or should the page write "score table" and use no letter?

DESIGN READY

## Design review (26 December 2026, independent design reviewer for META)

**APPROVED WITH CHANGES.** The question, the world and the hand case are good, all hand numbers are right, and the honest direction (simple sums do as well or better) holds on a second world. Before the finals: a one-line rival is missing that repairs the unequal deliveries, the winning rule stores more numbers than keeping every jar, one published number is in the wrong column and turns a sentence round, and the control world with two looks is needed because it changes the winner.

Own checks: about 1.5 processor minutes. The generator, the network slopes and the two saved networks of world 1 are the author's (the minute log switched off in my copy); the head learners, seasons and scoring are mine. World 1 and a world of my own, 3001 (both networks trained for 1,200 steps). Settings chosen on 60 seasons, scored on 60 others, validation honeys. No test honey was opened. Three tables were read on the page images of the arXiv PDFs.

### What I recomputed

| Matter | Record | Mine |
|---|---|---|
| hand trace | 1, .8, then -.44, -1; loss 1.0368 | the same, in fractions |
| half learned: forecast, truth | .0280, .0296; .56, 1.187 | .0280, .02957; .56, 1.1872 |
| dial r, five rows | overlap, rho, answer, loss | all five the same |
| chance that a kind is missing, 5 of 50, memory 10 | formula only | .311 |
| home, equal: ordinary network, plain steps; centred and length one; averages | .38, .937, .942 | .356, .948, .948 (world 3001: .363, .930, .934) |
| OML, plain steps | .864 | .874 (.815) |

Head only, home, share right in December, world 1 / world 3001:

| Way of learning | ordinary, equal | ordinary, unequal | OML, unequal | ordinary, two looks | OML, two looks |
|---|---|---|---|---|---|
| plain steps | .356 / .363 | .290 / .282 | .757 / .707 | .274 / .250 | .661 / .602 |
| plain steps, each delivery weighs the same | .356 / .363 | .349 / .372 | .853 / .789 | as above | as above |
| centred, length one | .948 / .930 | .586 / .562 | .812 / .762 | .463 / .441 | .710 / .664 |
| **centred, length one, each delivery weighs the same** | .948 / .930 | **.938 / .922** | .937 / .890 | .463 / .441 | .710 / .664 |
| averages | .948 / .934 | .943 / .926 | .951 / .913 | .487 / .469 | .707 / .661 |
| averages with running spread | .964 / .960 | .959 / .947 | .955 / .927 | .828 / .772 | .874 / .814 |
| two averages per honey | .952 / .938 | .942 / .933 | .945 / .903 | **.857 / .848** | **.884 / .820** |
| every jar kept, nearest one | .949 / .936 | .933 / .925 | .940 / .896 | .857 / .836 | .873 / .813 |

### Changes, in order of weight

1. **Unequal deliveries are repaired by one line: divide the step by the number of jars in the delivery.** The beekeeper brings all jars of a honey at once, so the number is known. The trick then goes from .586 to .938 and from .562 to .922, level with equal deliveries, and it follows from section 4.5 of the record itself ("dividing by n_k repairs that"). So "unequal deliveries break the simple rule" is only true of the careless version, and the case gives OML no win over the simple rules: .757 and .707 against .938 and .922. Add the weighted form for *all* step learners (OML gains too: .853, .789). Tell it in section 5 as a discovery: it breaks, we know why, we mend it.
2. **Print storage for the rule that is praised.** On the raw bands averages and spread store 550 numbers. On the network they store 10 x 64 + 10 + 64 x 65 / 2 = **2,730**. Keeping every one of the 50 jars costs 50 x 25 = **1,250**. "Best of all here" (.96 to .97) is therefore dearer than forgetting nothing at all. The claim survives on the raw bands: .92 to .95 at home and .83 to .86 abroad for 550 numbers, against replay with 22 jars. Make the raw row the one in answer, closing table and success line; the network row stands beside it with its price. Add "every jar kept" (1,250) as a line in drawing 6. The networks' own changing weights (6,400 numbers with the head) are named for the whole-network arms. What the past gave (weight of the past spread) is told too.
3. **A published number is in the wrong column.** La-MAML's Table 3, CIFAR-100, one pass, on the page image: ER 47.88, **MER 51.38**, C-MAML 55.57, La-ER 56.12, La-MAML 61.18. The 44.87 of the record is MER on TinyImageNet, one pass, where ER has 39.38. So MER is **above** replay in both columns, and the sentence "La-MAML's Table 3 also has MER below replay" is wrong. The dispute has then two reports for MER (its authors, Gupta and colleagues) and one against (Chaudhry and colleagues).
4. **Control world with two looks: yes, needed.** (Question 1.) Two honeys sold under one name, five jars mixed 3 and 2. Plain averages fall from .948 to .487, the running spread reaches .828 and .772, and *two averages per honey*, found inside the delivery, .857 and .848; every jar kept is as good. OML with plain steps (.661, .602) beats plain averages there, but none of the better sums. Without this control the reader would take home "one average and a spread" as a law. With it: *choose the sums to fit how a kind varies*. Prototypical Networks has the club that knits red and white: one sentence and a link.
5. **"Every way of learning gains from past seasons" is false.** Plain steps do not: raw .361 and .356, ordinary network .356 and .363. Abroad the running spread gains little: raw .841 and .717, ordinary network .852 and .727. What the runs carry: averages gain much at home (.53 to .95), the running spread little (.935 to .964; .911 to .960).
6. **What the reader takes home about OML.** Training through the season does what it was trained for: it makes *plain, unaided steps* forget less (.36 to .87; .36 to .82), also with unequal deliveries and two looks, for which it was not trained. In none of my cells was it the best way to learn from a stream. It pays when the later learner can only take plain steps and nobody may centre, weigh or keep sums. Write that sentence with "in this cellar". As a seeing for sums it is not settled: with two looks it is ahead on one world and behind on the other.
7. **Success lines to add:** (a) centred and weighted steps with unequal deliveries minus OML plain steps, and minus OML weighted steps; (b) OML's best way of learning minus the ordinary network's best way, home and two looks; (c) running spread on *raw* bands minus replay with 22 jars, abroad; (d) two averages minus one average with two looks; (e) replay dealt evenly minus random, since the page says that fair dealing matters more than the clever part. The line "averages beat plain steps on OML's own network" stays. One line is open to luck: "above -.03" needs the reason why .03 is small (a third of a jar in ten).
8. **What finals may say.** Eight worlds with new honeys, pigments and networks carry "in this kind of cellar". They do not carry a ranking of OML, MER or La-MAML as published. Settings come from two tuning worlds, so the word is "at the settings found there". Give an OML trained on *unequal* seasons in the unequal cell on both tuning worlds, or say that OML was practised on equal ones and could improve.
9. **MER.** (Point 6.) Searched with longer lists on world 1, 20 new seasons: with the pull .833 at home and .591 abroad, without it .839 and .606, replay with the same number of slopes .821 and .540, replay with four times as many .847 and .619. The pull with step .01 gives nearly what single steps of .003 give (.792 and .559 against .792 and .552): here it acts like a smaller step. So widen the list of the single steps *downwards* to .003, and compare at equal slopes *and* at the best number of rounds. The sentence that may be printed: "In our small version the pull added nothing that a smaller step did not add." Nothing about the paper, which uses other memories, data and passes.
10. **La-MAML: short.** (Question 2.) One paragraph in section 9: the rule, "with inner step 0 it is replay", why our deliveries with a single honey do not test it, and the corrected published row. No row of our own in the closing table and no section 8. The learned step had 4 settings at first and 3 more later, each in one form; that is not the care that the replay arm got. This saves computing time and one deep section.
11. **Care for each arm, as a table:** attempts, settings per attempt, what was changed after which score. Replay was rebuilt once and widened to 40 rounds; plain steps stayed at 3 and 15 rounds; MER had one form with 3 step sizes. "Dealt evenly, 40 rounds" uses 400 slopes per delivery, MER with 15 rounds 150. Equal work is planned; print the slopes in the table. The ridge of the running spread was best at its upper edge (.3) in seven of my cells: widen to 1 and 3. Add *head-only replay* on the centred network: in the pilot, together-training of the head alone was better at home (.955 against .94) and worse abroad (.75 against .81).
12. **How a stream is marked.** One pass, task not told, ten names, and *which names may be answered* belong in the opening and in section 3, not only in 4. "Right after learning" must be scored among the names heard so far, for every arm: sums do that by themselves, a softmax head with untouched rows does not. State it, or the column compares two exams. The by-hand example needs repair: a learner that knows nothing and always says "willow" has a change of **0**, better than a good learner that falls from 1.0 to .8. The large *positive* change (+.56) belongs to one that learns late: .20 right after, .70 in December. That one is not ignorant, only worse than replay (.84). Use three short tables: forgets, knows nothing, learns late.
13. **Section 2, the silent warning.** Right, and worth its place. Add the other half in one sentence with numbers: with step .02, repeated steps on B from the point where A is perfect, the product is 0 before the first step, -.93 before the second and -2.3 before the fifth, while A's loss has gone from 0 to .17. The warning comes, but late. Fit with Reptile: there both batches are still unlearned at the start, so the product speaks; MER walks through *old jars again*, so an old thing that begins to slip has a slope. No contradiction.
14. **Letters.** (Question 3.) No letter: "score table", with *December*, *right after* and *change*. R has two meanings already. Also drop rho on the page ("overlap as a share of the length") and call the running table *spread table*, since S_i is the support set.
15. **Load for a first reader.** Core: opening, 1, 2 (short), 3, 4, 5, 6, 9. Deeper: 7 and the slope of 4.6. With 8 gone and the weighted step in 5, the way is one line: a step harms, change the overlap, practise it, the exam, two operations and one division do as well, so keep sums, and choose the sums by how the kinds vary. The opening must not say "a very simple list does best here" before the reader knows for which honeys; say "something much simpler does as well".

### Borders and sources

- The border to "Continual / Lifelong Learning" and "Catastrophic Forgetting" is sound: families of remedies, benchmarks and language models there; interference by hand, order-free sums and learning beforehand here. Both are planned titles without a brief. Keep EWC at two sentences.
- M14 owns the product of slopes and its proof, M15 the step per weight, M20 the wiped line. No contradiction found. M13's record has nothing on streams or forgetting; the author still has to read M13 before writing sections 3 and 4.6, because the slope through steps is recalled from there.
- Checked on page images: MER Table 6 (77.42 and 73.46 for algorithm 1; 70.72 and 69.52 for ER with SGD, algorithm 4: correct), Deep SLDA Table 1 (.752 with the updated spread, .748 with a fixed one, iCaRL .692: correct, and the .748 deserves a mention: there the *updating* of the spread added almost nothing), La-MAML Table 3 (wrong, change 3). In the author's text copies: OML Table 2, ANML 63.8, 18.2, 44.2, van de Ven and Tolias 20.01, 19.90, 94.57: correct.
- Not checked: La-MAML's code, GEM, Chaudhry's section 5.4, Welford. EWC stays at the abstract.

Worlds: honey cellar, plastic sorter, mushroom drying loft are free and now taken. (The RL module has a mushroom cellar valve and a beehive scale in practice only.)

### Plan

| Part | Minutes |
|---|---|
| used so far | 7.5 |
| tuning on 4190 and 4191, with weighted steps, two averages, longer lists, head-only replay | 2.0 |
| Part A, 8 worlds, with unequal deliveries and two looks | 4.5 |
| Part B, 8 worlds, without look-ahead | 3.0 |
| OML on unequal seasons and three times the length, tuning worlds only | 1.5 |
| **Together** | **18.5** |

**Limit: 20 processor minutes including the 7.5 used**; one thread, NumPy. After the first final world: if A and B together take more than 65 s, B runs on 6 worlds, as written in the record. No arm or cell is dropped after a look at finals. Send me the finals if (a), (b), (c) or (d) of change 7 come out against the text above; otherwise no second review of the design.

### Limits

Two worlds, no intervals, my seasons from validation honeys; one of the two worlds is the author's pilot world. I ran no look-ahead arm and no whole-network arm except MER, single steps and replay with 10 jars, for these with copies of the author's functions and the best of the list on the same 20 seasons. "Two averages" uses a plain two-group split inside each delivery and would need all jars of the delivery on the table at once. The minutes are estimates from the author's timings and mine. No command was refused and no site refused.


## Stage 2 record (26 December 2026, second author; the first author finished stage 1)

Author record, not an independent review. Everything in this part was written before any final world was run, except the parts headed "after the tuning runs" and "after the finals".

### S1. The reviewer's numbers, recomputed with my own programs

World 1, the first author's saved networks (2,000 steps), my own learners (`learners.py`), my own 120 seasons from the validation honeys: settings chosen on 60, scored on the other 60. No test honey opened. Cost 0.29 processor minutes.

| Matter | Review | Mine |
|---|---|---|
| ordinary network, equal: plain steps; centred and length one; averages | .356, .948, .948 | .391, .944, .952 |
| unequal: centred and length one; the same with the step divided by the jars in the delivery | .586, .938 | .585, .940 |
| unequal, plain steps as is: unweighted, weighted | .290, .349 | .286, .392 |
| OML, plain steps: equal; unequal; unequal weighted | .874, .757, .853 | .877, .770, .871 |
| two looks, ordinary network: one average; running spread; two averages; every jar | .487, .828, .857, .857 | .510, .840, .880, .878 |
| two looks, OML: plain steps; running spread; two averages | .661, .874, .884 | .692, .893, .893 |
| running spread on raw bands: home, abroad (40 seasons, settings read from the same seasons) | .92 to .95, .83 to .86 (record) | .928, .849 |
| storage: sums on the network; on the raw bands; every jar | 2,730; 550; 1,250 | 10 x 64 + 10 + 64 x 65 / 2 = 2,730; 240 + 10 + 300 = 550; 50 x 25 = 1,250 |

Every direction of the review holds on my seasons. The differences are of the size expected from other seasons (60 seasons of 100 exam jars; one world).

### S2. The fifteen changes

| # | Change | What I did |
|---|---|---|
| 1 | step divided by the jars in the delivery | a learner of its own for every way of seeing, as is and centred (`steps_w`, `unit_steps_w`); told in section 5 as "it breaks, we know why, we mend it"; success lines (a) |
| 2 | storage of the praised rule | numbers stored stand in every table row; the raw-band row (550) is the one in answer, closing table and success line (c); the network row (2,730) and "every jar kept" (1,250) beside it |
| 3 | La-MAML Table 3 | MER 51.38, above replay 47.88; the sentence on the dispute is turned round; the page image is looked at if the pane renders it, else running text only |
| 4 | control world with two looks | third case of part A; learners "two averages" and "every jar kept" |
| 5 | "every way of learning gains" is false | removed; the take-home sentence is the one of change 6 |
| 6 | what OML is for | "in this kind of cellar": plain unaided steps forget much less; it pays when the later learner can only take plain steps |
| 7 | success lines (a) to (e) | section S4 below |
| 8 | what finals may say | "in this kind of cellar", "at the settings found on two other worlds"; OML trained on unequal seasons is scored on one tuning world (budget), and the page says that the other OML was practised on equal ones |
| 9 | MER | list of the single steps goes down to .001; comparison at equal slopes (150 for each delivery); sentence limited to our small version |
| 10 | La-MAML short | one paragraph in the last section, no row of ours, no section of its own; the look-ahead arm is not run in the finals |
| 11 | care for each arm | table of attempts, settings and slopes in `data-provenance.md` and on the page; ridge list widened to 3; head-only replay added |
| 12 | how a stream is marked | one pass, task not told, ten names, answers among the names heard so far: stated in the opening and in section 3; three small score tables (forgets, knows nothing, learns late) |
| 13 | the other half of the silent warning | computed in `by_hand.py` before printing |
| 14 | letters | no R, no rho; "score table", "spread table" |
| 15 | load | core 1 to 6 and 9; deeper 7 and the slope through the season; section 8 is gone |

M13's design was read before sections 3 and the slope through the season were written: it writes the slope through one step as (I - alpha H) v and calls the two loops inner step and outer slope; this page keeps those words.

### S3. Programs and what changed against the pilots

Folder `public/learn-code/meta-continual/`. `honey.py` is the pilot's generator, unchanged draw for draw (world 1 reproduces the pilot's and the reviewer's numbers, S1). New: seasons with unequal deliveries and with two looks; networks of several worlds trained side by side (no mixing, tested); the learners in `learners.py`; whole-network arms in `whole.py`. `test_slopes.py`: slope through the season against finite differences 1.8e-8 (equal) and 9.2e-9 (unequal); sums unchanged under another order of deliveries (8e-13); tiny weighted steps give the same answers as the products with the averages (all exam jars); the running spread table equals the table built at once.

Two looks, fixed now: ten names, each covering two honeys; three jars of one and two of the other, mixed; the exam has six and four.
Score tables: after delivery t every learner answers among the names heard so far (softmax learners too: the rows of names not yet heard are left out). December is scored among all ten.

### S4. Plan frozen before the finals

**Worlds.** Settings: 4190 and 4191, validation honeys. Finals: 4101 to 4108, test honeys, opened once, in this order. Each world: new honeys, new pigments, new networks (1,200 steps each: ordinary, for averages, OML with inner step .03 on equal seasons; inner step not searched).

**Part A** (way of seeing fixed; home; 60 seasons for each case and world). Ways of seeing: raw bands; raw evened out by the past spread; untrained network; ordinary network; network for averages; OML. Cases: equal, unequal, two looks. Learners and lists:

| Learner | List | Slopes for each delivery | Stored at the end (d = 24 or 64) |
|---|---|---|---|
| plain steps, as is | step .00003 to 3 in eleven values | its jars, once | 10 d |
| plain steps, weighted | the same list times 5, divided by the jars in the delivery | the same | 10 d |
| centred, length one | the same list | the same | 10 d |
| centred, length one, weighted | the same list times 5, divided | the same | 10 d |
| replay on the last layer, 10 jars dealt evenly | as is or centred; step .001 to 3 | 150 | 10 d + 250 |
| averages | as is or centred | none | 10 d + 10 |
| averages with running spread | as is or centred; ridge .001 to 3 (eight); weight of the past table 0 to 10,000 jars (seven) | none | 10 d + 10 + d(d+1)/2 |
| two averages for each name | as is or centred | none | 20 d + 20 |
| every jar kept, nearest one | as is or centred | none | 50 (d + 1) |
| everything together on the last layer | as is or centred; step .03 to 1 | 6,000 in all | 50 (d + 1): a reference, not a stream |

**Part B** (whole network, 6,400 changing numbers with the last layer; start: the ordinary network, centred and scaled; home and abroad; 20 seasons for each region and world; equal deliveries).

| Arm | Rounds | Steps | Slopes for each delivery | Stored beside the network |
|---|---|---|---|---|
| plain steps | 1, 3, 15 | .0003 to .1 | 5 x rounds | nothing |
| replay, 10 jars, random memory and batches | 15, 40 | .01 to .3 | 150, 400 | 250 |
| replay, 10 jars, dealt evenly | 15, 40 | .01 to .3 | 150, 400 | 250 |
| replay, 22 jars, dealt evenly | 15, 40 | .01 to .3 | 150, 400 | 550 |
| replay on the last layer only, 10 jars, dealt evenly | 15, 40 | .01 to 1 | 150, 400 | 250 |
| single steps with pull back .3 (our small MER) | 5, 15 | .003 to .3 | 50, 150 | 250 |
| single steps without pull | 5, 15 | .001 to .1 | 50, 150 | 250 |
| all at once (reference) | 600 batches of 20 | .03, .1, .3 | 12,000 in all | 1,250 |

Beside them, on the raw bands and on the ordinary network (fixed): averages, averages with running spread, two averages, every jar. Single steps are not run with 40 rounds (cost); the page says so. No look-ahead arm (change 10).

**Settings.** For each cell the setting with the best mean over the two tuning worlds; ties go to the first in the list. For replay arms and single steps also the best with 15 rounds, for the comparison at equal slopes. Scores along every list are printed by `choose.py`. If a best value lies at an end of an ordered list that could go on, the list is widened for all learners that use it, once, then frozen in `settings.json`. Part B's settings are chosen separately at home and abroad, for every arm alike. The seasons of part B's tuning are 20 for each region and world.

**Intervals.** 95% t interval of the paired difference over the worlds (7 degrees of freedom with 8 worlds). An interval that holds 0: "not settled".

**Success lines** (finals; difference of mean share right in December, over worlds):

| # | Claim | Counts as shown if |
|---|---|---|
| 1 | training through the season makes plain steps forget less | OML minus ordinary network, plain steps as is, equal: interval above 0 |
| 2 | two operations do as well with equal deliveries | ordinary network centred and length one, minus OML plain steps, equal: interval above -.03. Why .03 is small: with ten exam jars for a honey it is a third of a jar in ten |
| 3 | the careless trick breaks with unequal deliveries, one division mends it | centred weighted minus centred unweighted, ordinary network, unequal: interval above 0; and centred weighted, unequal minus equal: interval above -.03 |
| a | so unequal deliveries give OML no win over the simple rule | centred weighted (ordinary) minus OML plain steps, unequal: interval above 0; minus OML weighted steps, unequal: reported either way |
| 4 | averages beat plain steps on OML's own network | interval above 0, equal |
| b | OML is not the best way to learn from a stream | for each of equal and two looks: the best learner on OML's seeing (chosen on the tuning worlds among the stream learners, references excluded) minus the best learner on the ordinary network: reported either way; the text says "OML ahead" only if the interval is above 0 |
| c | sums on 550 numbers beat replay with 550 numbers abroad | running spread on raw bands minus replay with 22 jars (its best rounds), abroad: interval above 0; home reported too |
| 5 | replay beats frozen averages abroad | replay 22 jars minus averages on the ordinary network, abroad: interval above 0 |
| d | one average is wrong for a kind with two looks | two averages minus one average, ordinary network, two looks: interval above 0; raw bands reported too |
| e | fair dealing matters | replay 10 jars dealt evenly minus random, same rounds list: interval above 0 at home; abroad reported |
| 6 | the pull adds something | pull minus single steps, both with 150 slopes: interval above 0. The pilot and the review say it will not; then the sentence is the reviewer's |

If (a), (b), (c) or (d) come out against the review's text, the finals go to the design reviewer before the page is written; any failed line is reported before writing.

**Tuning-only side runs** (validation honeys, no intervals, named as such on the page): OML and the ordinary network with 3,600 steps on world 4190 (three times the length); OML trained on unequal seasons, world 4190, scored in the unequal cell.

**Budget.** 7.82 processor minutes used so far (7.5 stage 1 at most, .29 check, .03 tests). Planned: networks of ten worlds about 1.2, side runs .6, part A 0.8, part B tuning 1.0, part B finals 2.4: about 13.8 in all. Limit 20; at 17 I stop and ask. **Cuts written down beforehand:** (1) after the first final world: if parts A and B together took more than 65 s, part B runs on worlds 4101 to 4106 only; (2) if part B's tuning on the first region of world 4190 takes more than 40 s, the other three tuning runs use 10 seasons instead of 20; (3) if the total would pass 17, the 3,600-step side run is dropped first and the page says that the check at three times the length was not made. No arm, cell or world is dropped after a look at final scores.

### S5. Plan amended before any final run (cost of tuning part A)

The tuning of part A on world 4190 took 2.82 processor minutes; I had planned 0.4 for both tuning worlds. The cause is replay on the last layer: 1,500 steps for each of 16 settings in each of 27 cells, which I had counted as 150. Used so far: 7.82 + 1.01 (networks of 4190 and 4191, with OML on unequal seasons for both) + 2.82 = **11.65**. No final world has been run and no test honey opened. To stay below 17 without asking, the plan is cut as follows, decided on cost alone:

1. **Settings come from one tuning world, 4190**, for part A and part B. World 4191 is not tuned (its networks exist and stay unused). The page says "at the settings found on one other world".
2. **No widening run.** Where a best value lies at an end of its list, the page and `data-provenance.md` say so instead. Seen on 4190: the reference "everything together" at its largest step in most cells (it is a reference, and may be too low); the ridge at its largest value where the readings are already evened out (raw evened, network for averages: there the rule turns into plain averages, which score the same); centred steps at the smallest step on raw bands (the limit in which steps are sums); and one cell that matters for the story: running spread on the ordinary network with two looks, ridge at the smallest value .001.
3. **Replay on the last layer** is scored in the finals for the ordinary network and for OML only (the other four ways of seeing keep their tuning scores in `runs/a_tune_4190.json`, not printed as results).
4. **The side run at three times the length is dropped** (cut 3 of S4). The page says that the check was not made, and no sentence says that one way of training a network beats another "for good": every such sentence names 1,200 steps.
5. OML trained on unequal seasons was scored on world 4190 in the tuning run: plain steps with unequal deliveries .752, against .750 for OML trained on equal seasons (weighted .799 against .812). Tuning honeys, one world, no interval.
6. Part B: tuning on world 4190 with 20 seasons for each region if the first region takes at most 40 s, else 10 (cut 2 of S4). Finals on 8 worlds, or on 6 by cut 1 of S4. Before each world of part B the total is checked; no world is started that would end above 16.9.

Success lines are unchanged. Line (b) uses the learner that was best on world 4190.

### S6. Cuts and overruns, and the coordinator's decision (written before the first final run)

- **Overruns.** Tuning of part A: 2.82 processor minutes against 0.4 planned. Networks of the 8 final worlds: 1.93 against 1.0 planned (training worlds side by side saved little).
- Part B's tuning: home 0.95 (20 seasons; over the 40 s of cut 2), so abroad ran on 10 seasons: 0.42. Used so far: **14.95**.
- **Decision of the coordinator (asked at 14.53):** new hard limit 19 processor minutes. Part B runs on all 8 worlds, world by world, each saved before the next starts. If a world costs more than 0.4 minutes, part B stops at 6 worlds and the page says so. The cuts of S5 are accepted (settings from one tuning world, no widening run, no run at three times the length); the page states each one where a reader meets the result it limits.
- **Settings frozen** in `settings.json` from world 4190 (`choose.py` prints every list). Ends of lists seen in part B: replay on the last layer abroad at its largest step (1); "all at once" at home at its largest step (.3). Plain steps were best with a single round at step .03 in both regions (inside the list).
- Tuning scores on world 4190, validation honeys, for orientation only: at home replay with 22 jars .849, running spread on raw bands .912, on the ordinary network .948, replay on the last layer .884; abroad replay with 22 jars .781, running spread on raw bands .937, pull .656 against single steps .686 at 150 slopes.

### S7. After the finals (26 December 2026)

Parts A and B ran on all 8 worlds; each world of part B cost 0.15 to 0.31 minutes. Total 18.64 of 19. Full tables: `public/learn-code/meta-continual/report.stdout.txt`; every season: `runs/a_final_*.json`, `runs/b_final_*.json`.

| Line | Result (difference, 95% t interval over 8 worlds) | Verdict |
|---|---|---|
| 1 | OML .770 against ordinary .346 with plain steps: +.424 (.389 to .460) | shown |
| 2 | centred steps on the ordinary network .850 against OML plain .770: +.079 (.028 to .131) | shown (above -.03, and above 0) |
| 3 | unequal: centred weighted .846 against careless .527: +.320 (.264 to .375); weighted unequal minus equal -.004 (-.011 to +.004) | shown |
| a | unequal: centred weighted minus OML plain +.155 (.108 to .202); minus OML weighted +.087 (.031 to .144) | as the review expects |
| 4 | OML network: averages .892 against plain steps .770: +.121 (.107 to .135) | shown |
| b | best learner on OML against best on the ordinary network: equal .909 against .909, -.000 (-.012 to +.011); two looks .780 against .778, +.003 (-.018 to +.023) | not settled; OML ahead in no cell |
| c | running spread on raw bands against replay with 22 jars: abroad +.249 (.108 to .391), home +.060 (.042 to .079) | shown |
| d | two averages against one, two looks: ordinary network +.295 (.230 to .359), raw bands +.078 (.036 to .119) | shown |
| e | dealt evenly against random, 10 jars: home +.089 (.061 to .118), abroad +.091 (.067 to .115) | shown |
| 5 | replay with 22 jars against fixed averages on the ordinary network, abroad: .647 against .706, -.059 (-.165 to +.047), replay ahead in 3 of 8 worlds | **failed: not settled, sign against the pilot**. At home -.084 (-.115 to -.052) |
| 6 | pull against single steps, 150 slopes: home +.004 (-.006 to +.014), abroad +.021 (-.039 to +.080) | not settled |

Line 5 was reported to the coordinator before writing. Decision: the page states it in the opening, in section 7 and in the answer; says that the pilot pointed the other way; says what the sums are given that replay is not; keeps "not settled" for lines b and 6; keeps "best in no cell" for OML wherever the simple rivals are named; and prints the budget, the two overruns and the cuts. Lines (a) to (d) agree with the design review, so the finals were not sent to the design reviewer again.

Seen after the finals, and marked as such here: replay on the last layer only is ahead of replay on the whole network at home (+.079, .060 to .099), not settled abroad. Plain steps on the ordinary network are slightly worse than on raw bands (-.036, -.066 to -.006). "Everything together" is below averages in several cells, so it is a reference and no ceiling.

**Sources in stage 2.** The browser pane opened arxiv.org/pdf/2007.13904v2 but drew only the page thumbnails, not the pages. So, by the rule of the brief, no figure from La-MAML's tables is printed; the page quotes its running text (replay "a very strong baseline"; improvement "of more than 10 and 18%" over replay) and says that the table could be read only as extracted text (there MER stands at 51.38 above replay's 47.88, as the design reviewer saw on the page image). No site refused and no other route to any document was tried. Table numbers kept on the page: MER table 6 and Deep SLDA table 1, both seen on page images by the design reviewer. Dropped as table-only and not seen on an image by anybody: OML table 2, van de Ven and Tolias tables 1 and 4, ANML's 18.2 and 44.2 (63.8% is in ANML's running text). Welford's name is not used, no source was checked for it. "20 tasks" for MER's streams was not in the ledger and is not printed.

**Page numbering.** The design's sections 1 to 6 keep their numbers; its section 7 is the page's deeper section 7; its section 8 (look-ahead) is gone; its section 9 is the page's section 8. Core: 1 to 6 and 8. Deeper: 7 and the slope through a season inside section 3. Section 8 opens with a paragraph that defines what a reader who skipped 7 needs (abroad, replay, dealt evenly, MER).
