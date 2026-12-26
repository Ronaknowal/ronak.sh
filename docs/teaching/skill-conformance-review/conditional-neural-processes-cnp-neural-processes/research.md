# Conditional Neural Processes (CNP) & Neural Processes: research and design (stage 1)

Row M23. Id `conditional-neural-processes-cnp-neural-processes`, section "Memory & Generated Weights", level advanced. Short name `neural-processes`. Papers read 25 December 2026 (ar5iv copies). Nothing but this file has been added to the repository. Programs, outputs and texts: scratchpad folder `neural-processes/` (`src/`, `papers/`).

## 1. The reader's question and its answer

**Question.** Can a network learn, from many past curves, to look at a handful of points of a new one and say at once what the rest looks like and how sure it is?

**Answer in plain words.** Yes, within limits. Take thousands of past curves, hide most of each, and train a network to give a bell (a middle and a spread) for the hidden places. For a new curve it then answers in one pass, with no fitting. Three things decide how good the answer is. First, how the points are read: one average of all points ignores their order, but it is a narrow door, and detail gets lost in it. Letting every asked place take its own average (attention) repairs much of that. Second, what the past was like: the network knows only that kind of curve. Where all curves come from one Gaussian process, a Gaussian process whose kernel is fitted on a few past curves is as good as exact, and the network is worse. The network earns its place where no simple family fits the curves and enough readings are given. With only a few readings, looking up similar past curves is as good or better, provided there are many. Third, what is asked: a bell for each place says nothing about how places go together. Any question about the curve as a whole needs whole curves.

**After reading, the learner can**

1. explain why an average makes order irrelevant, what it loses (the count, detail), and compute a line from four averages;
2. compute a log score for a bell and say why hidden places are the training signal;
3. follow a CNP from the readings to the bells, with shapes;
4. say why the attentive version hits the readings better, and what it costs;
5. show with one night why correct bells place by place can give a wrong chance for the whole night;
6. name two repairs (a shared latent draw; feeding guesses back) and what each gives up;
7. decide between a fitted Gaussian process, similar past curves and a network.

**Prerequisites (exact titles).** Meta-Learning Problem Formulation; Gaussian Processes (GP). Each needed idea is repeated in one or two sentences. Helpful, not needed: MAML (Model-Agnostic Meta-Learning); Attention Mechanism (Bahdanau, Luong); Variational Inference.

**Short route.** Sections 1 to 8. "Deeper" parts can be skipped.

## 2. What is taught elsewhere, reminded here, new here

| Idea | Owner | Here |
| --- | --- | --- |
| Kernels, posterior, Cholesky, O(n³) cost, marginal likelihood | Gaussian Processes (GP) | One-paragraph reminder and link. New: the kernel fitted on many past curves instead of one |
| Past and new tasks, support and query, pull | Meta-Learning Problem Formulation | Words only. A past night is a past task, its readings the support set |
| Adapting by gradient steps; sine tasks and their rivals | MAML | Same sine tasks, no gradient step; its numbers are quoted with a link |
| Belief before and after, coverage, where the prior comes from, VERSA | Bayesian Meta-Learning (BMAML, VERSA) | One line and a link. There the network writes a belief over the task's parameters, here the prediction itself |
| Attention weights, heads | Attention Mechanism (Bahdanau, Luong); Self-Attention & Multi-Head Attention | "Own average for each asked place"; no derivation of softmax |
| ELBO, reparameterised draws | Variational Inference; VAE & ELBO | Deeper only: what the NP objective replaces |
| Order does not matter on graphs | Message Passing & Graph Convolutions | One link. New here: how much one average carries |
| Votes of support examples | Matching Networks | One line: the closest cousin |
| Predicting step by step from own outputs | Autoregressive image models | One link at "feeding guesses back" |
| Transformers over the whole set, shift symmetry (ConvCNP) | Transformer-Based Meta-Learners | One sentence and a link |

Titles as in the catalogue: "Message Passing & Graph Convolutions (GCN, GAT, GraphSAGE)", "Autoregressive Image Models (PixelCNN, ImageGPT, VAR)", "Transformer-Based Meta-Learners (TNP, In-Context Learners)".

## 3. The world: the cool van

A van carries vaccine overnight at about 5 °C. A logger reads the temperature every 15 minutes for 10 hours: 41 readings. Only a few get through by radio at night; the full log is copied in the morning, so thousands of complete past nights exist. **The load is lost if it spent more than two hours in total above 6 °C.** The rule is invented for the lesson, and the page says so. Not among the worlds taken in `sm-terms.md`.

- **Steady nights** (a Gaussian process): mean 5, swing 1.5 °C, length 1.5 h, reading noise 0.2.
- **Fault nights** (not one): 4 °C before a cooling fault, 7 °C after. The moment is equally likely anywhere in the 10 hours. On top, a wobble of 1.0 °C with length 1.5 h, and the same noise.

Exact answers. Steady: the Gaussian process with the true kernel. Fault: for each of 200 possible moments the night is a Gaussian process with a known step as mean. Weight each moment by how well it explains the readings, then mix. "One bell" is the best single bell per place: the mean and spread of that mixture.

Asked readings that are also given have exact spread 0 (it is the same reading), so scores are taken at hidden places only.

An earlier version of the fault night had a wobble of 0.3. There, looking up similar past nights was nearly exact (−0.512 with 1,000 nights against −0.425 exact at 3 readings; the network −0.856 after 16,000 steps). I changed the world, not the seeds. The page says when similar nights are enough.

## 4. Statements and derivations, with their conditions

**S1. A line from four averages.** Points (1,2), (2,3), (4,7): averages of x, y, x², xy are 7/3, 4, 7, 12. Slope = (12 − 28/3)/(7 − 49/9) = 12/7, intercept 0, equal to least squares. An average can carry all that is needed if the right things are averaged. Condition: at least two different x.

**S2. One average is not enough for every set.** {0,3,3} and {1,1,4} share mean 2 and mean square 6; their mean cubes are 18 and 22. General statement (Wagstaff et al., Thm 4.1): for more than N numbers there are continuous order-free functions that no sum of N-wide continuous features expresses exactly. It speaks of exact expression by continuous maps, of scalars, and of some functions. It does not say that every task needs that width, nor how large an error is.

**S3. The count is lost.** One reading and the same reading sixteen times give one average. Prior spread 1.5, noise 1.0: remaining spread after 1, 2, 4, 16 readings is .83, .64, .47, .25. Repair: hand over the count or use a sum. Not a fault of averaging where places differ, since then the features of the places carry part of it; the page says "can lose", not "loses".

**S4. Score.** log N(y; μ, s²) = −(y−μ)²/(2s²) − ln s − ½ ln 2π. Training on hidden places: with unlimited nights and a flexible enough network, the best single bell is the mean and spread of the exact answer (moment matching, as Bruinsma et al. state for the ideal CNP). Short proof: for fixed readings, the expected score is maximised by μ = E[y], s² = Var[y].

**S5. Bells place by place against whole nights.** Average hours above 6 °C depend only on each place (the average of a sum is the sum of averages). The spread of the hours, and so the chance of loss, depends on how places go together. Fault night, readings 5.5 at 2 h and 5.5 at 7 h, all from exact formulas with 40,000 draws:

| | average hours | spread | chance of loss |
| --- | --- | --- | --- |
| whole nights | 3.05 | 1.59 | **.71** |
| each place alone, exact shape | 3.06 | .64 | .93 |
| each place alone, one bell | 3.43 | .69 | .98 |

Steady nights, same readings: 2.39 ± 1.59 and .54 for whole nights; 2.38 ± .66 and .64 place by place.

**S6. Latent version.** Draw one z for the night, then answer every place given z. Places then move together. Likelihood estimated with L draws; the log of an average of L draws is too low on average (Jensen), less so with larger L.

**S7. Feeding guesses back.** Draw one hidden place from its bell, add it to the readings as if measured, ask again. No new training. Bruinsma et al. (Prop. 2.1): for the ideal CNP this is at least as good, in KL, as the ideal Gaussian with covariance. Given up: the result depends on the order of places, and 41 − k passes are needed.

**S8. Cost.** CNP: n readings and m places in O(n + m). Attention: O(n·m), or O(n(n + m)) in the paper's version with self-attention. Exact Gaussian process: O(n³) once. With 5 readings none of this matters in practice; the page says so.

## 5. The story

1. **Three readings and a load.** Radio gave three readings. What about the rest of the night, how sure, and is the load lost? *Need: something that knows what nights look like.*
2. **Past nights as teachers.** Hide most of a past night, guess, uncover. The average night ignores tonight; the nearest past night ignores how sure. Reminder of the Gaussian process: exact here because we made the nights. *Bridge: it needed a family chosen by hand. Can the past itself teach the rule?*
3. **Reading a handful of points.** Any number, any order. Average of features; the line from four averages; what an average forgets. *Bridge: the average is a summary; now ask it something.*
4. **Saying how sure.** Place plus summary gives middle and spread; log score by hand; training loop. This is the CNP. *Bridge: is it any good?*
5. **On steady nights, beside the rivals.** The network is behind. A kernel fitted on ten past nights is nearly exact. The network even misses the readings it was given. *Bridge: why would it miss what it was told?*
6. **The narrow door.** Everything goes through one average, the same for every asked place. Wider door, longer training, then an own average for each place: the attentive version. Link to Gaussian process weights, which also differ by place. *Bridge: still no better than a fitted kernel, so when is a network worth it?*
7. **Nights no kernel fits.** Fault nights. Fitted kernel, moments, similar nights, network, exact; same past for all. With three readings similar nights win or tie, with ten the network wins. *Bridge: the bells are good; back to the load.*
8. **Is the load lost?** Table S5. Correct bells, wrong chance. Two repairs: one draw for the whole night (neural process), or feeding guesses back.
9. **The same sine tasks, without a step.** Beside MAML, smooth curve, learned curves.
10. **When to use which, and limits.** Outside the trained kind of night, outside trained numbers of readings, cost. Closing answer.

## 6. Pilots (design only; seeds 1 to 3, test split 98; not page numbers)

Log score at hidden places, higher is better. Networks: width 64, Adam 0.001 with cosine decay, 32 nights per step.

**Steady nights, seed 1, fresh nights at every step**

| readings | exact | kernel, 10 nights* | CNP 8,000 steps | CNP width 128, 24,000 | attentive 8,000 |
| --- | --- | --- | --- | --- | --- |
| 3 | −1.231 | −1.233 | −1.546 | −1.413 | −1.291 |
| 10 | −0.412 | −0.424 | −1.162 | −0.890 | −0.609 |
| miss at given readings, 10 | 0 | 0 | .56 | .37 | .08 |

*From another test draw, where exact was −1.221 and −0.416. Three times the steps and twice the width together narrow the gap of the CNP but do not close it. The two changes were not separated.

**Fault nights**

| readings | exact | one bell | kernel, 1,000 | moments, 1,000 | similar, 1,000 | attentive, 3 seeds | latent, 3 seeds |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | −1.54 | −1.62 | −1.84 | −1.68 | −1.58 | −1.65 to −1.70 | −1.66 to −1.67 |
| 3 | −1.13 | −1.25 | −1.52 | −1.39 | −1.34 | −1.33 to −1.37 | −1.44 |
| 10 | −0.40 | −0.53 | −1.02 | −0.96 | −1.07 | −0.75 to −0.76 | −1.14 to −1.16 |

Rivals and networks were scored on different draws of nights (exact differed by up to .02). **These columns did not have the same past**: rivals saw 1,000 nights, networks a fresh night every time (256,000). The next table repairs this.

**Same past for all, fault nights** (attentive network, 2 seeds, fixed steps, no separate stopping):

| readings | past nights | similar | moments | kernel | attentive network | exact |
| --- | --- | --- | --- | --- | --- | --- |
| 3 | 1,000 | **−1.34** | −1.39 | −1.52 | −1.36, −1.37 | −1.14 / −1.16 |
| 3 | 10,000 | **−1.25** | −1.39 | | −1.34, −1.37 | |
| 10 | 1,000 | −1.07 | −0.96 | −1.02 | **−0.78, −0.81** | −0.42 / −0.41 |
| 10 | 10,000 | −0.87 | −0.96 | | **−0.76, −0.79** | |

Exact is given for the rivals' draw of nights and for the networks' draw. With an equal past the network leads clearly at 10 readings. At 3 readings similar nights are level with it at 1,000 and lead at 10,000. The reason fits the story: with few readings many past nights agree with them; with ten, hardly any past night agrees everywhere, and something must combine partial matches. That reason is an explanation, not yet tested. The kernel at 10,000 was not run (it hardly moved between 100 and 1,000).

**Whole nights.** Mean distance between stated and exact chance of loss, fault nights, 3 seeds: attentive, place by place, .14 to .15 (1 reading), .08 (3), .03 (10); latent .07 to .08, .06 to .07, .06. So the latent version is better with few readings and worse with many, because it also reads through one average. In this pilot it is not the winner overall.

Feeding guesses back, attentive network, seed 1, 300 nights. Brier score, lower is better:

| | exact | place by place | fed back |
| --- | --- | --- | --- |
| steady, 2 readings | .152 | .175 | .157 |
| steady, 5 | .085 | .097 | .095 |
| fault with small wobble, 2 | .100 | .124 | .099 |
| fault with small wobble, 5 | .043 | .047 | .044 |

Fed back has not been run on the final fault nights (wobble 1.0).

**The paper's objective against the direct likelihood** (small wobble, seed 1): at 1 reading −0.966 against −0.877; at 10, −0.430 against −0.363. One seed; direction as in Foong et al.

**Sine tasks**, validation split, seed 1, 15,000 steps, width 128, squared error:

| | 5 points | 10 points |
| --- | --- | --- |
| CNP | .182 | .095 |
| attentive | .107 | .039 |
| MAML, 10 steps (published lesson) | .344 | .111 |
| smooth curve (same) | .692 | .033 |
| learned curves, 1,000 past tasks (same) | .025 | |
| learned curves, 10,000 past tasks (same) | .003 | .002 |

The published numbers come from that lesson's own test, mine from the validation split. The networks saw 375,000 past tasks. Stated 95% ranges held 94.7 to 98.4%, with a floor of 0.15 on the spread. The networks do better than MAML here and worse than learned curves; the page must say both.

**Cost.** Five runs stacked in one program (each with its own data and weights), processor ms per step, timed over 200 steps on a busy machine: CNP 20, attentive 36, latent 52. Real runs of 8,000 steps: three stacked 233 s (attentive) and 290 s (latent); two stacked 184 to 192 s (attentive). Rivals: 15 to 18 s per setting.

## 7. Experiment plan, fixed before the final runs

Common: fault nights with wobble 1.0; training seeds 100 to 104; test split 97 opened once; 600 nights per number of readings, the same for all arms; 8,000 steps, width 64; every seed shown. Settings come from seeds 1 to 3 and split 98 only.

Five seeds, not ten: the paired differences claimed below were .1 or larger in the pilots while seeds differed by .01 to .05. A difference whose 95% t interval over five seeds includes 0 is reported as open, not extended with more seeds.

- **E1 steady nights.** CNP, attentive, latent beside exact, fitted kernel (10, 100, 1,000 nights), moments, similar, nearest, average. Claim A: the attentive network misses given readings by less than half as much as the CNP at 10 readings. Claim B: the kernel fitted on 10 nights beats every network at 3, 5 and 10 readings. Could fail: B at 1 reading was close.
- **E2 fault nights.** Same arms. Claim C: attentive beats the CNP at 10 readings (the CNP has not been run on these nights).
- **E3 same past.** Attentive network with 1,000 and 10,000 nights, 10% of them kept aside to choose decay and stopping; kernel, moments and similar nights on exactly the same nights. Claim D: with 1,000 nights the network leads every rival at 10 readings (paired log score, 95% t interval above 0). At 3 readings no lead is promised; similar nights are expected level or ahead, and that is printed as a result.
- **E4 door width.** CNP at widths 16, 64, 256 on steady nights, at 3, 10, 20 readings. Longer check of the 64-wide CNP at 3 times the steps, so that width and steps are separated.
- **E5 is the load lost?** On E2's networks, no new training: place by place, latent, fed back, against exact chance; Brier score and distance. Claim E: fed back is closer to the exact chance than place by place at 2 and 5 readings.
- **E6 sine tasks.** CNP and attentive, 5 seeds, validation for choices, "test" opened once, all 600 tasks, cap 25 and count of run-aways, floor .15 stated.
- **E7 outside the past.** E1's networks on nights with length 0.75 h, and with 41 readings; no training.

**Cost.** Estimated from the 200-step timing: E1 and E2 14 processor minutes each, E3 10, E4 about 8 (width 256 not timed), E6 about 7 at width 64, rivals and scoring a few minutes. Together about 55 to 60, in calls under 10 minutes that save as they go. This is above the 20-minute budget and needs a decision.

**The 20-minute version.** 6,000 steps; E2 with three networks (11 minutes), E1 without the latent version (6), E3 with 1,000 nights only (about 3), E5 and E7 on those. E4 and E6 are dropped. Then the width claim rests on S1, S2 and the paper, and MAML's published pointer ("the same sine tasks without any gradient step") is answered by one pilot-size run labelled as one run.

My recommendation is the full version: E3 and E4 answer the two questions the lesson owns.

## 8. Drawings (no green; labels at least 12 px at 390/32)

1. The night: three readings, grey past nights behind, a question mark over the rest.
2. Hide and guess: one past night, hidden places as hollow dots.
3. The set encoder: three points to three small columns to one average column; same picture with points swapped.
4. Same mean and mean square, different sets: {0,3,3} and {1,1,4}.
5. Bell for one place, truth as a dot, log score as height.
6. One average for all places against an own average for each (lines from readings to asked places).
7. Twenty nights drawn place by place (ragged) beside twenty whole nights, same bells; hours above 6 °C marked.
8. Result panels: score against number of readings, all arms, each seed a dot.

## 9. Labs (start with a result, play at once)

- **Lab 1, "Four averages."** Drag points; the four averages, the line and least squares update. Shuffle does nothing; duplicate one point and see what changes. Null case: shuffle.
- **Lab 2, "Tonight."** Choose steady or fault nights, drag up to ten readings; bands from the exact answer, fitted kernel and saved networks (weights exported small, run in the browser). Null case: no difference between exact and fitted kernel on steady nights.
- **Lab 3, "Is the load lost?"** Readings 5.5 and 5.5; button draws nights place by place or whole; histogram of hours, chance of loss. Starts at .98 against .71. Null case: a question about one single place gives the same answer both ways.

Reader's programs: exact answer and S5 in NumPy (about 30 lines); a CNP in PyTorch (about 40 lines), runnable on a processor.

## 10. Practice (not answered in the body)

1. Which averages does a network need to recover a parabola?
2. Two bells for one place, one truth: compute both log scores and say which was better, and why one case proves little.
3. A colleague averages features and the network ignores how many readings came in. Two repairs.
4. A river gauge: chance that the level passes the wall at any time this week. Are bells per hour enough?
5. Average rain of the week from bells per day: average and spread; which one is safe?
6. 30 past curves, smooth, one kind. What do you try first, and what would change your mind?
7. Code: change the order in which guesses are fed back and measure how much the chance moves.

## 11. Symbols

From `sm-terms.md`: 𝒯_i, support and query, K for the number of readings (k in the programs), θ shared weights, z task variable. The page speaks of "readings" and "places". New: **x** time in the night, **r_j** features of one reading, **r** their average, **d** width of r, **μ(x), s(x)** middle and spread stated for a place (s, because σ is the reading noise), **L** number of latent draws, **n, m** readings and places in cost statements only. ℓ and σ_n as in the Gaussian process lesson.

## 12. Links

In (existing): MAML ("neural processes adapt to the same sine tasks without any gradient step"). In (planned): Bayesian Meta-Learning (BMAML, VERSA). Out: Meta-Learning Problem Formulation, Gaussian Processes (GP), MAML, Attention Mechanism (Bahdanau, Luong), Variational Inference, Calibration & Conformal Prediction, Bayesian Meta-Learning (BMAML, VERSA), Transformer-Based Meta-Learners (TNP, In-Context Learners), Fast-Weight Programmers, Matching Networks. By id.

## 13. Claim ledger

P = read at its place in the paper's text (ar5iv copy). C = own calculation. R = own pilot run.

| Claim | Source | Mark |
| --- | --- | --- |
| Encoder per point, order-free combination (mean in most experiments), decoder to mean and variance; O(n + m); targets independent given the readings; no coherent samples; not necessarily consistent with one prior process | Garnelo et al. 2018 (1807.01613), sec. 2.2, 2.3, 4.1 | P |
| A Gaussian process with the correct hyperparameters is called an upper bound in their 1D test; second set switches kernel at a random point | same, sec. 4.1 | P |
| Omniglot 5-way 95.3 / 98.5%, 20-way 89.9 / 96.8%, below matching networks (98.1 / 98.9, 93.8 / 98.5) | same, results table | P |
| Global latent z; objective uses q(z given readings) in place of the intractable conditional prior | Garnelo et al. 2018 (1807.01622), eq. 9 | P |
| NP underfits the readings (wrong means, too wide there); hypothesis: the mean weighs every point alike; a wider r helped with a limit in their runs (128 to 1,024) and learned slowly | Kim et al. 2019 (1901.05761) | P |
| Attention: O(n(n + m)), slower to predict, trained faster; still too narrow against the oracle Gaussian process | same | P |
| Order-free functions as ρ(Σφ): countable universe; uncountable shown there for fixed size only | Zaheer et al. 2017 (1703.06114), Thm 2 | P |
| Width limits, S2; N = M is enough | Wagstaff et al. 2019 (1901.09006), Thm 4.1, 4.3, 4.4 | P |
| Maximum likelihood recovers the exact answer only with unlimited flexibility and data; L-draw estimate; the substituted objective is not a valid bound; likelihood often better | Foong et al. 2020 (2007.01332), Prop. 1, eq. 3 | P |
| Feeding guesses back, S7; random order for every draw; do not exceed trained set sizes | Bruinsma et al. 2023 (2303.14468), Proc. 2.1, Prop. 2.1 | P |
| Gaussian with covariance as a third repair; shift symmetry (one sentence each) | 2101.03606; 1910.13556 | P |
| Markou et al. (2203.08775) | fetched, not read; not cited | none |
| S1 to S3, S5 | `hand.py`, `hand2.py` | C |
| All tables of section 6 | `base.py` (stopped before its last two settings), `base2.py`, `many.py`, `nets.py`, `nets2.py`, `stack.py`, `whole.py`, `sine.py`; outputs in `src/out/` | R |

## 14. Open questions

1. Full plan (about 55 to 60 processor minutes) or the 20-minute version?
2. Five seeds instead of the usual ten: accepted for differences this large?
3. The latent version did not win overall in the pilots; feeding guesses back is the simpler repair. Proposed: teach the latent version as the historical answer with its result as it is, and feeding back beside it.
4. Vaccine load: is the invented two-hour rule clear enough as invented, or should the load be flowers?

DESIGN READY

## Design review (26 December 2026, independent design reviewer for META)

**APPROVED WITH CHANGES.** The mechanism, the exact answers and the part about whole nights are sound. The answer to "when is a network worth it?" is not: the simple rival that was missing beats every network of the pilots on fault nights. Change 1 comes before any final run.

**What I ran** (`metareview/m23a.py`, `m23b.py`; own formulas, your saved networks only loaded; split 98; no new training).

Fault nights, log score at hidden places. The first two rows and the networks are scored on the same 300 nights, all as **one bell per place**.

| readings | 1 | 3 | 5 | 10 | 20 |
|---|---|---|---|---|---|
| exact, one bell | −1.627 | −1.271 | −.971 | −.560 | −.229 |
| **20 kinds of night**, 1,000 past nights | −1.641 | **−1.308** | **−1.042** | **−.671** | −.409 |
| attentive, the same number of past nights (2 runs) | −1.67, −1.70 | −1.38, −1.42 | −1.14, −1.21 | −.77, −.83 | −.43, −.50 |
| attentive, fresh nights, 256,000 (3 runs) | −1.65 to −1.70 | −1.36 to −1.41 | −1.11 to −1.17 | −.76 to −.78 | −.42 to −.45 |
| 20 kinds with its full shape (exact −1.552, −1.160, −.849, −.435, −.133) | −1.578 | −1.223 | −.954 | −.581 | −.320 |

"20 kinds" is a mixture of 20 bells over whole nights, each with its own average night and its own 41 × 41 covariance (pulled towards the common one), fitted in about 3 seconds. It was chosen from 13 such rivals on 100 other nights. At 10 readings it leads the networks by .09 to .16 (95% half-width about .03 to .04 over nights); at 20 readings most of the leads are not settled. It also gives whole nights: its chance of loss lies .009 to .026 from the exact one, which is about what 400 draws give by chance.

**Changes**

1. **Claim D and the answer.** "The network earns its place where no simple family fits" is not shown, and neither is "with ten readings the network wins". Put the mixture into every fault table, also for the chance of loss. Search 5, 10, 20 and 40 kinds (20 was the edge of my list) and the pull. Do not look for a third world in which the network wins. The honest answer: "One pass replaces fitting for each night. In our two worlds a fitted model of whole nights was better: one kernel on steady nights, twenty kinds of night on fault nights". What the network needs less of may be said as a property, not as a win: it needs no fixed grid of times and no choice of family. The mixture as fitted here needs complete past nights on one grid.
2. **The opening question** can stay. Add in the opening that the network will not be the best predictor here, and what the lesson is for: reading a set, stating a spread, and the trap of whole-night questions.
3. **Score like with like.** Networks give one bell per place, so compare them with the *one-bell* row of the exact answer and of each rival. Print the full shape as a second row. All arms on one common draw of nights; at present your two tables use different draws.
4. **The change of world is told on the page**, with both sizes in one small table (wobble .3 at 3 readings: exact −.425, similar nights −.512, network −.856 after 16,000 steps; wobble 1.0 beside it). Sentence: "we made the wobble larger after seeing this". Your reason for the result at 10 readings ("something must combine partial matches") is now supported: the mixture does that.
5. **Is 5.5 and 5.5 a fair example?** It is close to the largest gap, not typical. Whole nights against place by place (one bell), the same value read at 2 h and 7 h, fault nights: 4 °C .28 / .02; 4.5 .32 / .10; 5 .44 / .53; 5.5 .71 / .97; 6 .97 / 1.00. So place by place errs in *both* directions, towards 0 and towards 1. Draw this curve. Then the typical size over 300 real nights with random readings: mean distance .15, .10, .09, .06, .03 at 1, 2, 3, 5, 10 readings; above .2 on 43, 24, 19, 12 and 5% of the nights. On steady nights .13, .14, .12, .09, .03. These numbers belong beside the example.
6. **Feeding back works on the final nights**, and the order counts. Attentive network, one run, 100 nights, 100 draws, distance from the exact chance:

   | readings | place by place | fed back, random order | fed back, early to late | from 100 draws alone |
   |---|---|---|---|---|
   | 2 | .081 | .035 | .059 | .018 |
   | 5 | .067 | .034 | .048 | .014 |
   | 10 | .051 | .032 | .039 | .009 |

   Use a random order for every draw, as in the paper, print the other one, and give the cost: 41 − k passes for each drawn night. Name it "feeding guesses back" with the paper's name (autoregressive use of a CNP) once. The condition of Prop. 2.1 stays beside the claim: ideal networks, compared in KL. Fed-back sets grow to 40 readings; your training saw up to 40, which should be said.
7. **Latent version.** Describe the paper's objective correctly: it is not a valid bound for the model it names (Foong et al.). Yours is trained by the direct estimate with 8 draws and scored with 200. Foong et al. train with 16 to 32, and the estimate is too low on average. So "the latent version loses at 10 readings" is a result of this set-up. Teach it as the first answer, with its numbers, as in your question 3.
8. **"Everything passes one average" is likely, not shown.** Your wider CNP changed width and steps together. Say "we think" unless the width arm runs. Width arm: 16, 64 and 256 at equal steps, 3 runs. If the miss at given readings falls with width and stays far above the attentive .08, the sentence may stay.
9. **Averages (S1 to S3)** are right (recomputed: slope 12/7; {0,3,3} and {1,1,4}; spreads .83, .64, .47, .25). One addition: a sum keeps the count but its size grows with the number of readings, so sets larger than the trained ones are a new input. The mean forgets the count. Neither is "the right one".
10. **Sine tasks close.** One run, validation tasks, 375,000 past tasks, and learned curves are far better (.003 and .002 against .107 and .039). Keep two sentences and one line of numbers in the last section to answer the pointer of the MAML lesson, labelled "one run". No E6.
11. **Eight sections.** Merge 5 and 6 (steady nights and the narrow door). Your 7 becomes "Nights no kernel fits" with the mixture. 9 goes into the last section.
12. **Load: flowers**, already decided. Change also "vaccine" in section 3, question 4 and the drawings.
13. **Practice.** 3 is answered in section 3 (give the count, or use a sum) and 5 in section 8 (an average of a sum is safe). Replace 3 by "a colleague uses a sum and trains on 1 to 10 readings; what may happen at 40?", and 5 by a case in which place by place gives a chance that is too *low*.

**Borders.** Codes set per task by steps or a first guess: M18. Belief over tasks: M37. Attention over the whole set as a Transformer: M27. Kernels and their fit: the Gaussian process lesson; link the mixture to the published mixture lesson and explain it in one sentence.

**Your questions.** (1) Below. (2) Yes: five runs. Runs differ by about .03, which gives a half-width near .04 against gaps of about .1; print open cases as open. (3) Yes, with change 7. (4) Flowers.

**Computing: about 35 processor minutes** (estimated from your three-run and two-run times; time the first).

| Arm | Runs | Minutes |
|---|---|---|
| Fault nights, one past of 1,000 nights for all, 8,000 steps: CNP / attentive / latent | 5 each | 3 / 6 / 8 |
| Steady nights, 1,000 nights: CNP / attentive | 5 each | 3 / 6 |
| Width 16 and 256 of the CNP, steady, 8,000 steps | 3 each | 5 |
| Rivals (kernel, moments, similar nights, 5 to 40 kinds) on both | – | 2 |
| Chance of loss, fed back in two orders, outside nights | – | 3 |
| **Sum** | | **about 36** |

100 of the 1,000 nights are kept aside to choose the step at which a network is stopped, saved along the same run, so this costs no extra run. The saved networks with 10,000 and with fresh nights stay as a labelled row of validation numbers: they show that more past does not close the gap.
**20 minutes:** latent and steady arms with 3 runs, no width arm ("we think"), 6,000 steps for all. No central claim is lost.

**Limits of this review.** One draw of 1,000 past nights for the mixture; 300 validation nights; the fed-back check is one network and 100 nights. I did not run the width arm, E7 or the sine tasks. Of S5 I recomputed the chances, not the average hours and their spreads.

## Author's answer to the design review, and the frozen plan (26 December 2026, written before the final results were read)

**Checked with my own code** (`rivals.py`, one past of 1,000 nights, 200 other nights): 20 kinds of night score −1.298 and −.735 as one bell at 3 and 10 readings (exact −1.253 and −.573), 1.8 seconds for one fit. My pilots of the attentive network were at about −1.36 and −.79. The finding holds, and the central claim of section 7 is withdrawn. All 13 changes are accepted.

1. The mixture ("kinds of night") stands in every table of fault nights, also for the chance of loss. Its size is searched over 5, 10, 20, 40, its pull over 20 and 80 extra nights, on the 100 choosing nights. Opening, answer, closing table and Readiness say that a fitted model of whole nights was better in both worlds. What the network does not need (one fixed grid, a chosen family) is stated as a property. No third world.
2. Similar nights get their best form: separate widths for few, some and many readings.
3. Networks are compared with the one-bell row of every rival; full shapes are a second row.
4. Both wobbles in one small table, with the reason.
5. The curve from 4 to 7 degrees is a drawing; mean distances over 300 nights stand beside it.
6. Feeding back in two orders, with the cost and the condition of Prop. 2.1.
7. Latent version as the first answer: trained with 8 draws by the direct estimate, scored with 100; the paper's objective is described as what it is.
8. "We think" about the single average unless the width arm supports it.
9. A sum keeps the count but grows; neither is "the right one".
10. Sine: two sentences and one line, "one run".
11. Eight sections. 12. Flowers. 13. Practices 3 and 5 replaced.

**One departure.** The review's plan names one past of 1,000 nights. I use five, one for each run, and in every run all methods get the same past (900 nights to learn from, 100 to choose settings or the moment to stop). An interval then also covers the luck of the past.

**Frozen.** Past nights: seeds [7, run], runs 0 to 4. New nights: seeds [97, k], 600 for each k in 1, 2, 3, 5, 10, 20, the same for all; the first 300 also for the chance of loss. 8,000 steps, width 64, stop at the best of 16 looks. Expected, and what would count against it (95% t interval over five runs, paired):
- E-A fault nights: kinds ahead of the attentive network at 3 and 10 readings. Against: interval contains 0 or lies on the other side.
- E-B steady nights: one kernel ahead of the attentive network at 3 and 10.
- E-C at 10 readings the attentive network misses given readings by less than half of what the CNP misses.
- E-D width 16, 64, 256 of the CNP, three runs: miss at given readings falls with width and stays above the attentive one. If not, "everything passes one average" is dropped as a reason.
- E-E fed back in random order closer to the exact chance than place by place at 2, 3 and 10 readings.
- Latent against place by place and against fed back: no direction promised.

## Final results (26 December 2026)

**Amendment, before scoring:** 400 test nights instead of 600; readings 1, 2, 3, 10, 20 on fault nights and 1, 3, 10 on steady nights. Reason: cost. The check on faster nights (`outside.py`) was added.

| Expectation | Outcome (paired 95% t interval, five runs) |
| --- | --- |
| E-A kinds ahead of attentive, fault | held: +.095 [.069, .120] at 3, +.139 [.118, .160] at 10. At 20, not promised: +.025 [−.026, .075] |
| E-B one kernel ahead of attentive, steady | held: +.080 [.058, .102] at 3, +.204 [.157, .251] at 10 |
| E-C attentive misses given readings by less than half | held: ratio .243 [.201, .285] at 10 |
| E-D miss of the CNP falls with width | **failed**: .626, .582, .613 for 16, 64, 256. It stays above the attentive .142. The page drops "one average" as its own reason; it stands only as the explanation of Kim et al. |
| E-E random order closer than place by place | held on means of three runs: .044 / .119, .030 / .076, .020 / .030 at 2, 3, 10. Early to late: .137, .093, .033 |
| Latent version, no direction | better than attentive place by place at 2 (.073) and 3 (.060), worse at 10 (.062) |

Other: attentive and similar nights level at 3 on fault nights (+.008 [−.020, .036]). Nearly 1,000 nights are not needed on steady nights: ten do. Faster nights: coverage at 10 readings 95 / 62 / 68% (exact / kernel / attentive).

The pilot table of the small wobble compared a network's single bell with the exact full shape. Scored alike the attentive network was .08 behind, not .42. The page prints like with like.

Processor minutes in stage 2: about 43 (36 approved, then 40, then the overrun accepted).
