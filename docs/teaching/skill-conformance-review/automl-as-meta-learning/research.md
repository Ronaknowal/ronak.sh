# AutoML as Meta-Learning: research and design (stage 1)

Row M35. Id `automl-as-meta-learning`, section "Learn the Learning Algorithm", level advanced. Short name `automl-meta`. Sources read 24 to 26 December 2026. Nothing but this file has been added to the repository. Pilot programs, tables and paper texts: scratchpad folder `automl-meta/` (`world.py`, `methods.py`, `compare.py`, `real.py`, `realcmp.py`, `cross.py`, `npast.py`, `shift.py`, `leak.py`, `look.py`, `units.py`, `cost.py`, `check_hand.py`).

## 1. The reader's question and its answer

**Question.** You have tuned models on many datasets before. What should that experience change about how you start on the next one?

**Answer in plain words.** It should change which settings you try first, and little else. Write down every past dataset and how each setting did on it. The setting that did best on average is a good first try. A short list, in which each setting covers datasets the earlier ones failed on, is a good first handful. After that the new dataset's own scores should steer: each try says which past datasets this one resembles, and so which setting to try next. The gain is large when you can afford one to eight tries and fades by about sixteen. It holds only while the new dataset resembles the old ones. When it does not, the favourite setting can be worse than the library's own default. So the first tries have a second job: to show whether the experience applies.

**After reading, the learner can**

1. read a table of past datasets by settings and pick the best single default from it;
2. say why raw scores, ranks and normalised regret can pick three different defaults, and what each hides;
3. build a short portfolio by hand, and state what the guarantee behind it covers and what it does not;
4. update the expected score of untried settings from one try, using how settings moved together in the past;
5. compare a start with random search, the library default, the best single default and Bayesian optimisation at the same cost, including the cost of looking;
6. test such a start honestly: leave out a dataset together with its relatives;
7. recognise from the first tries that past experience does not apply, and name a way back.

**Prerequisites (exact titles).** Cross-Validation & Hyperparameter Tuning; AutoML & Neural Architecture Search (NAS); Meta-Learning Problem Formulation. The page repeats in one or two sentences everything it needs. Helpful, not needed: Gaussian Processes (GP); Meta-Learning Benchmarks.

**Short route.** Sections 1 to 8. Parts marked "Deeper" can be skipped; nothing later on the short route uses them.

## 2. What is taught elsewhere, reminded here, new here

| Idea | Owner | Here |
| --- | --- | --- |
| Random search, surrogate, expected improvement, successive halving, ensembles, architecture search | `automl-neural-architecture-search-nas` | One-sentence reminders and a link. Its three-setting portfolio example (A, B, C on two old tasks) is not repeated; this page uses another table and goes on to how a list is built, tested and how it fails |
| Folds, nested cross-validation, log scales, chance of a hit by random search | `cross-validation-hyperparameter-tuning` | Reminder: choose by cross-validation, report on rows never used to choose |
| Gaussian process, its update, expected improvement with numbers | `gaussian-processes-gp` | Link. New here: mean and covariance are **read off the past table** and not assumed smooth |
| Task, family of tasks, past and new tasks | `meta-learning-problem-formulation` | "A dataset is one task" in one sentence. This lesson is *looking up similar past tasks*, none of the module's three kinds (start well, compare, remember) |
| Average rank depends on who took part; what a chart hides | `meta-learning-benchmarks` | Link. New here: comparing scores of **settings across datasets** in order to pick a default |
| Splitting by task, relatives on one side | `meta-train-meta-test-split` | Reminder. New here: the relatives are datasets from one source, and the size of the leak is measured |
| Shifted new tasks, negative transfer in general | `meta-learning-evaluation-task-shift-adaptation-baselines` (planned) | Only the tuning case |
| Networks that predict directly from a table | `transformer-based-meta-learners-tnp-in-context-learners` (planned) | Named and linked, not explained |
| Learned optimisers; architectures adapted per task | `learned-optimizers-learning-to-optimize`; `meta-learned-architectures-adapting-architecture-search-across-tasks` (planned) | Named and linked, not explained |

Share, split or link: no published lesson holds the owned pieces, so a separate lesson is right.

## 3. The world: a data office's logbook

A small data office gets a new customer dataset every Monday. The same kind of model is fitted each time (a support vector machine with a round kernel, two dials). There is time for only a few tries before noon. The office keeps a **logbook**: one row per past dataset, one column per setting, each cell the cross-validated error.

- **The two dials.** `C` (how hard the model works to get every training row right) from 0.1 to 1000 in nine steps; `gamma` (how local the model is) from 0.003 to 10 times the library's own scale, in eight steps. 72 settings. The library default (C = 1, gamma = "scale") is one of them.
- **Generated datasets.** 80 to 300 rows, 2 to 10 columns of which some are useless, a smooth random rule whose waviness differs per dataset, up to 15% flipped labels, 1,500 fresh rows to score the result.
- **Datasets unlike the past.** 2 or 3 columns and a much wavier rule, outside the waviness range of the past ones.
- **Real datasets.** 41 yes/no or class questions built from 17 sources that ship with scikit-learn and statsmodels (cancer, wine, iris, digits, diabetes, a 1996 election survey, travel choice, health visits, school results, US economy, sunspots, CO2, sea temperature, firms, US states, fertility, marriage). At most 300 training rows. Several questions share one source: these are relatives.

**Score.** *Regret*: test error of the chosen setting minus the lowest test error of any of the 72, in points. The choice is always made by cross-validation; test rows are used only for scoring. Zero regret needs luck: choosing with all 72 cross-validation scores still leaves about 1.7 points.

**What a generated family can and cannot show (on the page, openly).** It can show how a method behaves when old and new datasets really come from one family, because we made it so, and what happens when we break that on purpose. It cannot show that real datasets form such a family, nor how large the gain is in practice. The real table speaks to that, but 17 sources are few and small, and they were chosen by what libraries ship. All of it is one model type with two dials; larger spaces are quoted from papers.

The world is not among those taken in `sm-terms.md`.

## 4. Statements and derivations, with conditions

**S1. Best single default.** For a table L with rows i (datasets, 1 to n) and columns j (settings): j* = argmin_j (1/n) Σ_i L_ij. It is the best *constant* choice for those rows under that average. How strong it is on new rows is a separate question.

**S2. Three ways to average, three defaults.** Errors in percent:

| | A | B | C | D |
| --- | --- | --- | --- | --- |
| easy dataset | 4 | 5 | 1 | 2 |
| middle dataset | 10 | 15 | 14 | 11 |
| hard dataset | 38 | 28 | 48 | 40 |
| mean error | 17.33 | **16.00** | 21.00 | 17.67 |
| mean rank | **2.00** | 3.00 | 2.67 | 2.33 |
| mean normalised regret | .417 | .667 | .600 | **.350** |

Mean error lets the hard dataset decide. Rank hides size: one point and twenty count the same, and it depends on which other settings are in the table. Normalised regret, (error − best)/(worst − best) per dataset, depends on the worst setting anyone put in, and makes a dataset where nothing matters as loud as one where much does. Add a setting E with errors 60, 12 and 45, which nobody would pick: the winner by normalised regret changes from D to A (.184 against .272), while mean and rank keep theirs. Checked by program. None is "right"; say which cost you pay. In our generated table the choice hardly mattered (section 6): the disagreement is possible, not usual.

**S3. Portfolio.** The value of a set S is the mean over past datasets of min_{j∈S} L_ij. Greedy: start with the best single setting, then keep adding the one that lowers this mean most. By hand:

| | A | B | C | D |
| --- | --- | --- | --- | --- |
| dataset 1 | 8 | 18 | 17 | 10 |
| dataset 2 | 30 | 6 | 13 | 26 |
| dataset 3 | 22 | 17 | 23 | 22 |
| dataset 4 | 7 | 27 | 7 | 24 |
| mean | 16.75 | 17 | **15** | 20.5 |

Greedy: C (15), then B (11.75), then A (9.5). The best pair is A and B (9.5), which leaves out C, the best single setting. Greedy never finds that pair, but its third pick reaches the same value and C has become idle.

**S4. The guarantee.** Counting the *reduction* from a fixed worst score, the first k greedy picks achieve at least 1 − (1 − 1/k)^k ≥ 1 − 1/e ≈ 63% of the reduction of the best possible k settings. Reason in three lines: a new setting helps a larger set no more than a smaller one; so some member of the best set closes at least 1/k of the remaining gap; greedy does at least as well at each step. In S3, with worst score 30, greedy pair 18.25 of 20.5, or 89%. Conditions: the *past* table; the choice within the portfolio made on the *same scores* that are counted (with cross-validation choosing and test rows scoring, it is not covered); for new datasets only if they come from the same distribution. It says nothing about one new dataset.

**S5. One try changes the others.** Let m be the column means of the past table and S its covariance between settings. After trying setting t on the new dataset with result y (noise ignored): expected score of j is m_j + (S_jt / S_tt)(y − m_t), variance S_jj − S_jt²/S_tt. Worked: means A 20, B 22, C 21; variance 25 each; covariance A with B 20, A with C −10. A scores 28. Then B is expected at 22 + 0.8·8 = 28.4 (spread 3.0) and C at 21 − 0.4·8 = 17.8 (spread 4.6). Before the try, B and C looked alike; now try C. This is a Gaussian process whose mean and covariance are measured. Conditions: many past rows relative to settings, else the covariance is mostly noise (we mix 10% of a smooth kernel in); scores roughly bell-shaped; the new dataset from the same family.

**S6. Order of tries.** With the same portfolio, order matters only if you may stop early. Greedy order gives a sensible list at every length.

## 5. The story, section by section

| # | Section | Need that leads to it | What it holds |
| --- | --- | --- | --- |
| Opening | Monday, a new dataset | – | The office has a long logbook and time for four tries. Start as if it had never seen data, or use the logbook? The answer in brief |
| 1 | What the logbook holds | "Experience" has to be written down before it can be used | Table of datasets by settings, drawn as small heat maps; one dataset is one example; cross-validation chooses, test rows score |
| 2 | One setting for everybody | The cheapest use: one try | Best single default against the library default. A small gain in the generated world; none we can show on the real one |
| 3 | Which average? | "Best on average" needs scores that can be averaged | S2 by hand, lab 1, what each hides |
| 4 | Four tries should not be four copies | The second-best setting fails where the best one fails | S3 by hand, lab 2, S4 in words with its conditions |
| 5 | Is it better than not remembering? | A list built on the past proves nothing about the past | Leave one dataset out, relatives with it; all rivals at 1, 2, 4, 8, 16 tries; how many past datasets it takes |
| 6 | Look first, or try first? | The list is the same for every dataset | Cheap look and nearest past datasets, **with its bill**: here the look costs about as much as four or five tries. S5: each try is itself a look. Lab 3 |
| 7 | A Monday unlike the others | All this assumed resemblance | Unlike datasets: the favourite loses to the library default. What recovers and how fast; how the first tries give a warning |
| 8 | Real datasets | We made the family ourselves | 17 sources; what holds, what does not; the relatives |
| Deeper | Units of a dial; proof of S4; combining surrogates by how well they rank the new tries (RGPE); ranks turned into bell scores | | |
| Closing | What to do on Monday; what is used in practice (Auto-sklearn 2.0, AutoGluon); what we have not settled; closing table; practice | | |

## 6. Pilot numbers (development seeds; none will be reused in the final run)

**6.1 Generated, 200 datasets, five folds of past and exam. Mean regret in points after 1, 2, 4, 8, 16 tries.**

| Start | 1 | 2 | 4 | 8 | 16 |
| --- | --- | --- | --- | --- | --- |
| random search | 11.15 | 5.93 | 3.27 | 2.35 | 2.00 |
| library default | 2.88 | – | – | – | – |
| best single default | 2.47 | – | – | – | – |
| Bayesian optimisation from scratch (library default + 2 random, then expected improvement) | 2.88 | 2.76 | 2.41 | 2.17 | 1.74 |
| greedy portfolio | 2.47 | 2.28 | 1.89 | 1.87 | 1.70 |
| portfolio of 4, then Bayesian optimisation | 2.47 | 2.28 | 1.89 | 1.84 | 1.74 |
| best settings of nearest past datasets (look not billed) | 2.70 | 2.19 | 1.83 | 1.65 | 1.59 |
| past table as prior (S5) | 2.47 | 2.21 | 1.93 | 1.71 | 1.74 |
| all 72 settings by cross-validation | 1.66 | | | | |

Paired differences, 95% t intervals over the 200 datasets: single minus library −0.41 [−0.64, −0.18]; portfolio of 4 minus single −0.58 [−0.92, −0.24]; minus library −0.99 [−1.34, −0.65]; minus random with 4 tries −1.38 [−1.62, −1.13], with 8 −0.49 [−0.73, −0.25], with 16 −0.13 [−0.38, 0.12]; minus Bayesian optimisation with 4 −0.53 [−0.90, −0.17], with 8 −0.22 [−0.53, 0.10], with 16 +0.09 [−0.21, 0.39]. Portfolios of different folds share past data, so the intervals describe these logbooks, not all logbooks.

Reading: the library default is strong (average test error 19.3%, best setting 16.4%). Four remembered tries are worth more than eight random ones. The advantage is gone by sixteen.

**6.2 Which average.** Default chosen by mean error 2.47, by mean normalised regret 2.55, by mean rank 2.63, by median regret 2.75; picks differ by at most a step or two of the dials.

**6.3 Number of past datasets** (exam fixed at 50, 12 draws of the past; library 2.88, random with four tries 3.33).

| Past datasets | 1 | 2 | 5 | 10 | 20 | 50 | 150 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| best single, one try | 6.43 | 4.14 | 3.81 | 2.79 | 2.86 | 2.49 | 2.48 |
| portfolio, four tries | 6.61 | 3.18 | 2.50 | 2.04 | 2.02 | 1.86 | 1.79 |

A favourite learned from fewer than about ten datasets is worse than the library's. (The two rival numbers come from all 200 datasets, not from the 50; the final run prints them on the same exam.)

**6.4 Looking first.** Four cheap summaries compared (150 past, 50 like, 50 unlike):

| Start | like: 1 try | like: 4 | unlike: 1 try | unlike: 4 |
| --- | --- | --- | --- | --- |
| nearest, cheap models and size | 2.79 | 1.79 | 5.72 | 3.17 |
| nearest, cheap models only | 2.44 | 1.69 | 5.82 | 2.85 |
| nearest, size only | 2.88 | 1.95 | 8.61 | 4.42 |
| a random past dataset's best (control) | 4.03 | 1.99 | 11.38 | 7.08 |
| greedy on the ten nearest | 1.80 | 1.73 | 3.93 | 3.21 |

The last row looks best after one try. **But the look has a price.** Timed with the same library calls (median of 12 datasets): 1-nearest-neighbour 52 ms, logistic regression 55, one-split tree 38, naive Bayes 36, full tree 42, against 49 for one support vector machine try. The look costs about four and a half tries. At equal cost, ten nearest plus one try (1.80) stands beside a portfolio of five or six (about 1.9): no visible gain here. On datasets with many more rows a support vector machine grows faster than the cheap models, so the bill can turn; we did not measure that.

**6.5 A dataset unlike the past** (150 past, 50 unlike; mean test error 36.7% with the library default, 27.8% at best).

| Start | 1 | 2 | 4 | 8 | 16 |
| --- | --- | --- | --- | --- | --- |
| random search | 12.24 | 8.83 | 5.67 | 3.66 | 2.92 |
| library default | 8.88 | | | | |
| best single default | **10.72** | | | | |
| portfolio | 10.72 | 11.12 | 4.85 | 4.88 | 3.39 |
| every other try random | 10.72 | 8.61 | 7.05 | 4.24 | 3.47 |
| best single, library, then portfolio | 10.72 | 9.35 | 5.55 | 4.88 | 3.39 |
| Bayesian optimisation from scratch | 8.88 | 7.09 | 5.62 | 3.00 | 2.78 |
| portfolio of 2, then Bayesian optimisation | 10.72 | 11.12 | 8.53 | 3.29 | 2.54 |
| nearest (look not billed) | 5.72 | 3.74 | 3.17 | 2.90 | 2.76 |
| past table as prior | 10.72 | **4.66** | **3.17** | 2.85 | 2.73 |

Four tries minus random with four: past table −2.50 ± 0.86, nearest −2.50 ± 0.87, portfolio −0.82 ± 0.74, best single +5.05 ± 1.35, portfolio of 2 then Bayesian optimisation +2.86 ± 1.53. So the favourite misleads; mixing in random tries did not repair it at four tries; letting the first results speak did. Best single minus library here: +1.84 [1.40, 2.27]. Past table minus portfolio at four tries: −1.68 [−2.53, −0.83] on the unlike datasets, −0.34 [−0.73, 0.04] on 50 datasets like the past (no clear difference; over all 200 in 6.1 the two are equal). Caution: this shift is one we chose, and the past rows still hold fairly wavy datasets, whose good settings point the right way. A shift where the settings move together differently would hurt the past table too; planned as its own arm.

Distance to the nearest past dataset (cheap look): median 1.21 for like, 1.90 for unlike datasets; 48% of the unlike ones lie above the 95% mark of the like ones. A warning, with about half missed.

**6.6 Relatives and copies in the logbook** (60 exam datasets; a relative is a fresh sample from the same rule).

| Past rows | Method, one try | honest | relative in the log | the same rows in the log |
| --- | --- | --- | --- | --- |
| 10 | best single | 2.67 | 2.36 | 2.38 |
| 10 | nearest | 3.43 | 2.45 (−0.98 ± 0.51) | 1.82 (−1.61 ± 0.58) |
| 199 | best single | 2.24 | 2.24 | 2.24 |
| 199 | nearest | 2.64 | 2.48 (−0.17 ± 0.31) | 1.82 (−0.82 ± 0.76) |

The leak flatters methods that look up, and small logbooks. It hardly touches one default from a large logbook.

**6.7 Real, 41 questions from 17 sources, whole source left out, average per source, two splits.**

| Start | 1 | 2 | 4 | 8 | 16 |
| --- | --- | --- | --- | --- | --- |
| random search | 7.35 | 3.82 | 2.60 | 2.08 | 1.89 |
| library default | 2.94 | | | | |
| best single default | 2.96 | | | | |
| Bayesian optimisation from scratch | 2.94 | 2.49 | 1.93 | 2.09 | 1.78 |
| portfolio | 2.96 | 2.00 | 1.84 | 1.65 | 1.67 |
| nearest (look not billed) | 3.12 | 2.00 | 1.63 | 1.62 | 1.70 |
| past table as prior | 2.96 | 1.94 | 2.01 | 1.62 | 1.68 |

Differences at four tries, intervals over 17 sources (Bayesian optimisation here averaged over three random starts: 2.16): portfolio minus random −0.70 [−1.22, −0.17]; portfolio minus library −1.10 [−2.39, 0.19]; best single minus library +0.02 [−0.89, 0.94]. Leaving relatives in changes the portfolio at four tries by 0.08 points and the past table by 0.11: small. **On real data the best single default does not beat the library's.** Counting each source once when choosing it gives 2.15 (against library −0.79 [−2.09, 0.52]).

**The generated logbook used on real data:** portfolio 1.65 (minus random with four −0.90 [−1.50, −0.29]); nearest 2.83, about the library's level. A fixed varied list travelled; similarity measured between invented and real datasets did not.

**6.8 Units of a dial (Deeper).** If gamma is logged as a plain number and not as a multiple of the library's scale (which divides by columns and variance), the best single default gets worse by 1.51 [1.21, 1.81] points in the generated world and 0.31 [−0.28, 0.91] on real sources. The library default is good partly because it already adapts. (Plain values obtained by interpolating the grid, ends held.)

## 7. Experiment plan, fixed before the run

**Seeds.** Everything above used seed groups 35 and 36: development only. Final: group 41 (like), 42 (unlike), 43 (relatives), 44 (second shift). Real tables: new splits with a new seed; the *datasets* are the same as in the pilot, and the page says so.

**Timing on the busy machine.** 2.85 s per generated dataset (72 settings, 5 folds, cheap look), 2.0 s per unlike one, about 5 min for the real table with two splits.

| Run | Size | Minutes |
| --- | --- | --- |
| E1 like datasets | 160, five folds | 7.6 |
| E2 unlike datasets | 50 | 1.7 |
| E3 relatives | 40 | 1.9 |
| E4 real table | 41 questions, two new splits | 5.0 |
| E5 second shift: half the labels' rule linear, many useless columns | 25 | 1.2 |
| Analysis | – | 3 |
| **Sum** | | **about 20.4** |

This is at the limit of 20 minutes; see question 1. Every job is under ten minutes and goes through `small.sh`.

**Arms, all at 1, 2, 4, 8, 16 tries.** Random search (average of 200 draws); library default; best single default; Bayesian optimisation from scratch, in two starts (library + 2 random; best single + 2 random); portfolio; portfolio of 4 then Bayesian optimisation; nearest past datasets; greedy on the ten nearest; random past dataset (control); past table as prior; all 72 as floor. Nearest arms are printed twice: look free, and look billed at its measured cost.

**Already fixed.** Mean error as average; five cheap models plus size as the look; ten neighbours; 10% smooth kernel; noise 1.2 points. No tuning on final seeds. "Ten nearest" was found on development data after four variants were tried; the page says so.

**Success, as numbers.**

| Claim | Success | What could come out otherwise |
| --- | --- | --- |
| Portfolio beats random at four tries (E1) | upper end of the interval below 0, and difference at least 0.5 | logbook idle |
| Portfolio beats Bayesian optimisation at four | upper end below 0, against the better of its two starts | scratch search is enough |
| Advantage gone at sixteen | portfolio within ±0.5 of random and of Bayesian optimisation, whole interval | experience keeps paying |
| Best single beats library (E1) | upper end below 0 | library already as good; then say so |
| Favourite misleads (E2) | best single minus library above 0, lower end | shift too mild; then report as such, no stronger shift is searched |
| Past table recovers (E2) | minus portfolio at four below 0, upper end | only diversity mattered |
| Second shift (E5) | no direction predicted | the past table may do harm |
| Real (E4) | direction and interval only; 17 sources are few | – |

Dial over past size: 1, 2, 5, 10, 20, 50, 120 rows, exam fixed at 40 datasets, 12 draws; rivals printed on the same 40.

**Order of simple explanations to test.** Does looking matter? (random past dataset as control.) Does complementarity matter? (portfolio against the four best single settings; in the pilot these are 0.46 [0.12, 0.79] points worse at four tries.) Does the warm start matter for Bayesian optimisation? (two starts.)

## 8. Drawings

1. **The logbook.** Six small heat maps, C across and gamma up, one per past dataset, best cell ringed; the average map on the right with library default and best single default marked. Reader sees: good regions lie along a slanted band and differ in place.
2. **Three averages.** The S2 table as three bars per setting, each winner outlined.
3. **Covering.** Datasets as rows, S3 errors as dots; the running minimum moves left as C, B, A are added.
4. **Regret by number of tries.** Lines for random, Bayesian optimisation, portfolio, past table; library and best single as flat lines; interval bars at 4 and 16.
5. **What one try says.** Past scatter of B against A and C against A, the new A = 28 as a vertical line, the two answers on it.
6. **An unlike Monday.** Same axes as drawing 4 for the unlike datasets, side by side with it.
7. **Left out together.** Rows grouped by source, one whole group lifted out.

No green; labels at least 12 px at 390 px; every line named at its end.

## 9. Labs (open with a result, no guessing step)

1. **Which average?** Table S2, one switch (mean error, rank, normalised regret) and a button that adds setting E of S2. Opens on mean error. Shows that a setting nobody would choose can change the winner by normalised regret (D to A).
2. **Fill the list.** 12 past datasets by 12 settings from the final run; slider for list length 1 to 6; greedy beside "best k singles". Opens at 3.
3. **Tries on a new dataset.** Real final-run datasets; slider for tries 1 to 8; choice of start (random, portfolio, past table); switch like/unlike. Heat map fills in; regret printed.

Labs use data from the final run stored as a small file. None contains a practice table.

## 10. Practice (answers here, not in the body)

1. **A plant nursery** logs loss in percent for three watering plans in three gardens: (10, 14, 12), (30, 22, 27), (8, 9, 16). Which plan is the default by mean, by rank, by normalised regret? *Mean: second (16, 15, 18.3). Rank: first (1.67, 2.00, 2.33). Normalised regret: first (.333, .375, .708).*
2. You may use two plans. Which does greedy add to the second? *First: mean of minima 13.33 against 14.33.*
3. Plan X has mean 30, variance 16; Y mean 34, covariance with X 8; Z mean 35, covariance with X −12. X loses 36 in a new garden. Expected Y and Z? *37 and 30.5; try Z.*
4. A colleague has 40 datasets, 25 of them monthly exports of one shop, leaves out one dataset at a time and reports that "look up the nearest" nearly always finds the best setting. What do you ask for? *Leave out the shop as a whole; print one default beside it; count sources, not datasets.*
5. Your look costs as much as six tries and you can afford eight. What must it be compared with? *Look plus two tries against eight tries of the list.*
6. Program: given a table as an array, return the greedy list and its value at each length; test it on S3.
7. Open: your first two tries both score far worse than on any past dataset. Give two explanations and what you would do next. *The dataset is hard for every setting, or it is unlike the past; a try far away in the grid separates them; do not go on down the list blindly.*

## 11. Symbols

| Symbol or word | Meaning and limits |
| --- | --- |
| L_ij | past table: error of setting j on dataset i. A loss elsewhere has no two indices |
| m, S | column means and covariance between settings; S only here. Support set is not used in this lesson |
| *setting* | one choice of all dials. The word "configuration" is given once |
| *logbook* | the past table |
| *try* | one cross-validated fit; the unit of cost |
| *regret*, *normalised regret* | in points; between 0 and 1 per dataset |
| *portfolio* | ordered short list of settings |
| *cheap look* | scores of quick models used to describe a dataset; literature: landmarking |
| *relative* | dataset from the same source |

For `sm-terms.md`: world taken: data office's logbook (M35). Practice: plant nursery (M35).

## 12. Links

In: `automl-neural-architecture-search-nas` already points here. Out: ids of section 2; also `meta-overfitting-when-meta-learning-helps` (few past datasets) and `bayesian-meta-learning-bmaml-versa` (a belief measured from past tasks). Planned lessons are named by title without "(planned)" and linked by id only if the target exists at stage 2.

## 13. Claim ledger

P: read at its place in the full text. S: read through a page reader or summary. C: computed by us. R: known, to be read before use.

| Claim | Source | Mark |
| --- | --- | --- |
| Greedy lists of defaults; best list is NP-hard; scores must be comparable ("strong assumption"); standardising loses absolute size; competitive with random search at a multiple of the budget (4 to 8 often, better rank than 2 to 4 times); 38 or 100 datasets, leave one dataset out; little gain for random forests | Pfisterer et al., arXiv 1811.09409v3 | P |
| At least 1 − 1/e of the best reduction, on the past datasets, when choice and count use the same scores | Feurer et al., Auto-sklearn 2.0, arXiv 2007.04074, sec. 3 and corollaries | P |
| Dataset descriptions dropped for a portfolio: cost, undefined cases, unclear value; 208 past datasets checked by hand for overlap with 39 test ones; list of 32; holdout, 10 min: 5.98 scratch, 5.29 nearest datasets, 3.70 portfolio; 60 min: 3.84, 3.98, 3.08 (normalised balanced error) | same, sec. 3.1, Table 2 | P |
| Best default as minimiser over datasets; tunability; support vector machine .056 AUC to gain against the package default and .042 against the learned default; defaults checked by cross-validation over datasets; 38 datasets | Probst et al., arXiv 1802.09596, Table 2 | P |
| Start Bayesian optimisation from the best settings of similar datasets; 57 datasets, 46 descriptions; scratch catches up after about 10 evaluations in the small support vector machine space, still behind after 50 in the large one | Feurer, Springenberg, Hutter, AAAI 2015 | P (original PDF, 26 Dec): SVM space "after about 10 evaluations Spearmint caught up"; large space "even after 50 function evaluations no SMBO method had fully caught up"; 40 variants, the best one in the main text |
| Cheap learners' scores as descriptions; which of Ripper and C5.0 with boosting wins is predicted with error .208 against .500 by default, on 216 artificial datasets; for the other two pairs .153 against .194 and .139 against .199 | Pfahringer et al., ICML 2000, Table 2, decision-list problems, Ripper as meta-learner | P (table rechecked 26 Dec; the source says .500 for the default class) |
| "Our results are mostly negative" for relative landmarks | Fürnkranz & Petrak 2001, abstract | P |
| Past models weighted by how well they rank the new tries; weak ones dropped | RGPE, arXiv 1802.02219, sec. 4.2 and 4.3 | P, these sections |
| Mean and covariance estimated from past datasets; assumes all functions come independently from one Gaussian process; flat past functions can mislead (Fig. 20, two search spaces), the method still competitive there | HyperBO, arXiv 2109.08215 | P, these places |
| Ranks turned into bell scores because scales differ; the plain prior fails to adapt when the new task differs, a residual model repairs it | Salinas et al., arXiv 1909.13595, sec. 4 | P |
| 176 search spaces, 196 datasets, 6.4 million evaluations; normalised regret and mean rank recommended together; only tabular data, surrogates bring bias | HPO-B, arXiv 2106.06257, sec. 7 and 8 | P, these sections |
| 1,310 models on 200 datasets; portfolio with ensembling passes the older AutoGluon from about 10 past datasets; saturation near 150; a list of 3 enough to beat all compared systems except AutoGluon; 4 h budget | TabRepo, arXiv 2311.02971, sec. 5 | P |
| AutoGluon 1.0 took the learned portfolio as default | same | P; release notes of 1.0 through a page reader: learned portfolio in the presets `best_quality` and `high_quality` |
| Formulas in place of numbers as defaults; for support vector machines not significantly better than hand-made ones | Gijsbers et al., arXiv 2106.05767v1, sec. 6.2 | P: only for the support vector machine is the library's default not significantly worse in mean rank |
| `C = 1`, `gamma = 1/(columns × variance)` as defaults | scikit-learn documentation of `SVC`; installed version 1.7.2 | P, docstring of the installed 1.7.2 |
| All numbers of section 6; hand tables | own programs | C |

Library routes (auto-sklearn, AutoGluon, Optuna) are not installed: named, "not run here".

## 14. Topic note of 2026-09-12, point by point

| Point | Decision |
| --- | --- |
| More rows of one task against which procedure works on a new task | Taken: section 1 |
| Task by configuration matrix; train, validation and test roles by task | Taken: sections 1 and 5. Settings of the methods are fixed on development datasets, a third role, stated |
| Complementary portfolio | Taken: section 4 with a new table; the old one stays with its lesson |
| Relative landmarks or justified features | Taken: section 6, with cost and a control. Relative landmarks appear as "each try is a look" |
| Warm starts, ranking, performance prediction | Taken: sections 3, 5, 6 |
| Observed transfer against a simple default; meaningful negative transfer | Taken: sections 5, 7, 8 |
| Learned portfolios in use; pretrained tabular models with overlap, licence, resources | Portfolios taken. Tabular models: one sentence that their past must also be checked for overlap, and a link; routed to the Transformer-Based Meta-Learners lesson |
| Observations that fit the recommender against those that choose within the new task | Taken: sections 1 and 5 |
| No library league table | Kept |
| Row-level cross-validation does not show transfer | Taken: section 5 |
| Greedy ensemble weights are not Bayesian posteriors | Left with the AutoML lesson; no ensembles here |

The note itself was not edited (shared file); it is left for the coordinator (shared file); this table is the resolution.

## 15. Open questions

1. **Computing.** The plan is about 20.4 minutes, at the limit. Proposal: allow it. If not, drop E5 (1.2 min) and the second split of E4 (2.5 min).
2. **Order of sections 6 and 7.** "Each try is a look" comes before the unlike Monday, so that the reader already holds the repair. The other order gives more tension. Recommendation: keep.
3. **Is one model with two dials enough?** It allows full tables and honest floors in minutes. Larger spaces are only quoted. A second model type would double the computing. Recommendation: keep one.
4. **The real questions** include a marriage survey and an election survey. They would be shown by neutral names, without individual rows. If unwanted, both sources can go (15 remain).
5. The two best-looking arms ("ten nearest", past table) were found or shaped on development data. The final run decides; the page's answer is worded so that it stands if they only tie with the plain portfolio, and must be changed if they lose to it.

DESIGN READY

**Summary.** Reader's question: what should past tuning change about the next start? Answer: which settings are tried first, and no more than the new dataset's own results confirm. World: a data office's logbook, 72 support vector machine settings on generated datasets, plus 41 real questions from 17 bundled sources. Pilots: four remembered tries beat eight random ones and equal sixteen; the favourite single setting beats the library's by 0.4 points in the generated world and not at all on real data; on unlike datasets it is about 2 points worse than the library's; using the first results together with the past table recovers in two to four tries; looking first helps but costs more than four tries here.

## Design review (26 December 2026, independent design reviewer for META)

**APPROVED WITH CHANGES.** The question is good, the hand tables are right, and the plan of about 20.4 minutes may run. The changes add rivals and narrow three sentences. They cost seconds, because all of them read the same tables.

**What I ran** (`metareview/m35a.py`, `m35b.py`): the hand tables, and further arms on your saved development tables. No new table was made. Mean regret in points after 1, 2, 4, 8, 16 tries:

| Start | like (200) | unlike (50) | real (17 sources) |
|---|---|---|---|
| random | 10.90 5.69 3.27 2.37 2.00 | 12.30 8.94 5.65 3.67 2.92 | 7.09 3.78 2.49 2.06 1.88 |
| library first, then random | 2.88 2.76 2.48 2.16 1.93 | 8.88 7.54 5.79 4.08 3.16 | 2.94 2.62 2.29 1.98 1.84 |
| **random among the 12 best on average** | 3.00 2.50 2.19 2.00 1.94 | 11.81 10.74 9.64 8.81 8.39 | 2.70 2.39 2.20 2.11 2.10 |
| scratch search, mean of several starts (10 on unlike, 5 elsewhere) | 2.88 2.76 2.59 2.21 1.81 | 8.88 7.53 4.67 2.98 2.80 | 2.94 2.53 2.29 1.86 1.68 |
| portfolio | 2.47 2.28 1.89 1.87 1.70 | 10.72 11.12 4.85 4.88 3.39 | 2.96 2.00 1.84 1.65 1.67 |
| past table (S5) | 2.47 2.21 1.93 1.71 1.74 | 10.72 4.66 3.17 2.85 2.73 | 2.96 1.94 2.01 1.62 1.68 |
| **past mean, smooth spread** | 2.47 2.43 2.20 2.00 1.76 | 10.72 11.05 5.09 2.97 2.45 | 2.96 2.47 2.20 1.75 1.54 |

**Changes**

1. **Two fairer rivals than pure random.** Nobody starts at random when a library default exists. Portfolio minus "library first, then random" at four tries: −.59 [−.85, −.33] on like, −.45 [−1.10, +.20] on real. Portfolio minus "random among the 12 best on average": −.31 [−.59, −.02] on like, −.36 [−.74, +.02] on real. So most of the 1.4 points against random come from *avoiding bad settings*, and about .3 from the settings covering for each other. That is a good sentence for section 5. Print both arms in every table. Pure random stays as the reference.
2. **Scratch search.** Average it over at least ten random starts per dataset; a single start moved the real row from 1.93 to about 2.2 or 2.3. The averaged number goes on the page. On real data the portfolio's lead over it is not settled at four tries (−.44 [−1.02, +.13]). Say so.
3. **What repairs an unlike Monday.** I kept the past mean and replaced the measured covariance by a smooth one. At four tries on unlike datasets the measured one is better by 1.93 [1.13, 2.73]; at eight there is no difference (−.12 [−.81, +.56]). So your explanation holds: after a bad first try, knowing *which settings move together* tells where to go. Add this arm; it is the control for section 6. Add the reason in terms of the dials: the best average setting moves from a gamma of about .3 to about 10 times the library's scale, and the past holds some wavy datasets that point there. The plain list is *worse* than random at eight tries here (+1.21 [.39, 2.02]).
4. **The bill of the look.** "No visible gain at equal cost" is right only for datasets like the past: look plus one try minus a list of five −.18 [−.71, +.35]; look plus four minus a list of eight −.25 [−.77, +.28]. On unlike datasets the look pays although it is billed: −.92 [−1.83, −.01] and −1.67 [−2.75, −.59]. Print both. Say that "4.5 tries" is a fact about 80 to 300 rows and this model: the look needs five small models, and a try is just as small here.
5. **Yardstick.** Yes, "best" is the lowest of the same 72 test errors on the same 1,500 rows. It is the same for every method, so differences are safe. The level is not: one test error has a noise of about 1.1 points, and the lowest of 72 noisy numbers lies too low, by up to about .9 points (simulated with independent noise, which overstates it because all settings share the rows). So part of the 1.7 points that remain with all 72 scores is the yardstick. Say this once.
6. **Guarantee.** The conditions are right. State them in this order: counted is the gain over a fixed worst score; the gain never falls when a setting is added; a setting helps a longer list no more than a shorter one; choice and count use the same scores. The last one matters: when cross-validation chooses and fresh rows count, adding a setting made the list worse in 25% of 4,000 random cases on your tables. Use that number. S2, S3 and the nursery table agree with mine (S3: 89% of the best reduction).
7. **The unlike world is built, and the page says so where the result stands**, not only in section 3: "we made these wavier, with 2 or 3 columns". One built shift shows that a favourite *can* mislead; it says nothing about how often. For E5 no direction is predicted: right. Report it whatever comes out.
8. **Real table.** The interval over 17 sources is the right one. Portfolio minus random at four tries: −.64 [−1.17, −.12], negative in 14 of 17 sources; leaving out any one source keeps the mean between −.74 and −.45. One source (US states) alone has −3.73: print the 17 dots. Conclusion allowed: "a varied remembered list beat random starts on these small bundled datasets". Not allowed: a best method among portfolio, nearest and past table; a gain of the best single default (+.02 [−.89, +.94]).
9. **What may be called final.** Groups 41 to 44: yes. The real table: "the same datasets, new splits", never "fresh" or "test". "Ten nearest", the 10% smooth part and the noise of 1.2 were chosen on development data: say it in one line. The arms of changes 1 and 3 were found by me on development data as well; the final run decides about them.
10. **Learned from how many datasets?** Your 6.3 is a strong result (below about ten past datasets the favourite is worse than the library's). Print it beside a warning that the line comes from 12 draws and one family.
11. **Closing in the Deeper part:** weighting past models by rank (RGPE) and ranks turned into bell scores become one sentence with sources. Keep the units of a dial and the proof. The eight sections and their order stand.
12. **Sources.** Feurer et al. 2015 (AAAI) is known only through a reader: read it, or drop its numbers ("after about 10 evaluations"). The same for Gijsbers et al.

**Practice** is new material and right (37 and 30.5; 13.33 against 14.33). In 5, ask also "on which kind of Monday would you still look?"

**Borders.** The AutoML and architecture search lesson keeps search, ensembles and its three-setting list. M32 owns learned optimisers, M36 architectures, M27 tabular networks. M3 owns the leak in general; here only its size in one table. Nothing overlaps with M37 beyond "a belief measured from past tasks".

**Your questions.** (1) Allowed: 20.4 minutes. (2) and (3) decided by the coordinator; I see no fault. (4) Both surveys stay under their library names, no rows of single people. (5) Agreed. If the past table only ties with the list on like datasets, which I expect (+.05 [−.20, +.29] now), the page says "equal at home, better abroad in the one shift we built".

**Limits of this review.** All numbers are development numbers. On real data, folds share past sources, so intervals describe these 17 only. I did not make new tables, run E5, or read the AAAI paper.

## Stage 2: checks of the review and the frozen plan (26 December 2026, before any final table was made)

**The review's numbers, repeated with my own program on the development tables** (`rivals.py`). Portfolio minus library first then random at four tries: like −0.62 [−0.87, −0.37]. Minus random among the 12 best on average: like −0.31 [−0.59, −0.02]. Minus scratch search (three starts): like −0.55 [−0.85, −0.26], unlike −0.14 [−0.83, 0.54]. Past table minus past mean with a smooth spread: unlike −1.93 [−2.73, −1.13], like −0.27 [−0.55, 0.01]. Noise of one test error 1.08 points; lowest of 72 too low by up to 0.88. A longer list worse when cross-validation chooses: 29.5% of 4,000 random lists in my count (mean over the 200 datasets), 25% in the review's. All twelve changes are taken.

**Tables.** like: seeds [41, 0 to 159], five folds by number modulo 5. wavy: [42, 0 to 49]. straight: [44, 0 to 24], a straight rule on 2 or 3 columns among 12 to 30. relative: a second sample from the rules of like 0 to 39, fold seeds 430000 + number. The second sample shares no row with the exam rows (in the pilot it did). Real: the same 41 questions, splits 4501 and 4502.

**Arms.** random (200 orders); library default; library first then random (200); random among the 12 best on average (200); best single; the four best singles; scratch search from library + 2 random (10 starts); portfolio; portfolio of 4 then search; nearest datasets; greedy on the ten nearest; a random past dataset's best (20 draws); past table; past mean with a smooth spread; all 72. Search from "best single + 2 random" also with 10 starts. Settings of all methods as in section 7. For wavy and straight exam datasets the past is all 160 like ones.

**Success lines** of section 7 stay; added: portfolio minus random among the best 12 at four tries below 0 (upper end); past table minus smooth version at four tries on wavy datasets below 0 (upper end). Main tries: four.

**Budget.** 20.4 processor minutes, counted from the programs' own processor time. The first 40 datasets are timed before the rest starts.

**Added to the plan before any final table was read.** On real questions each split is scored by its own fresh rows (in the pilot the two splits were averaged, so rows of one split's training could sit in the other's score). A free warning is counted: how often the first try lies more than 1.96 spreads above its past column. The look is billed with the measured cost; "look + 1" is set against a list of five and "look + 4" against a list of eight.

## Result of the final run (26 December 2026)

Tables: 786 s of processor time (91 + 81 + 84 + 79 like, 99 wavy, 85 relative, 52 straight, 113 + 102 real), 13.1 minutes. Report about 2 minutes, timing of the look under 1. Together about 16 of 20.4 minutes. The report ran once.

| Success line | Outcome |
| --- | --- |
| List beats random at four tries by at least 0.5 (like) | met: −1.27 [−1.54, −0.99] |
| List beats the better scratch search at four | met: −0.40 [−0.65, −0.14] against the start with the best single, −0.58 [−0.87, −0.29] from scratch |
| Within ±0.5 of random and scratch at sixteen | met: −0.25 [−0.40, −0.09]; −0.04 [−0.20, 0.11] |
| Best single beats the library's (like) | met: −0.32 [−0.55, −0.09] |
| Favourite misleads (wavy) | met: 1.97 [1.27, 2.68] |
| Past table beats the list at four (wavy) | **not met**: 0.03 [−0.88, 0.95]; development −1.65 [−2.45, −0.86] |
| List beats random among the 12 best at four (like) | **not met**: −0.29 [−0.61, 0.03] |
| Past table beats its smooth double at four (wavy) | **not met**: −0.25 [−1.46, 0.97]; development −1.93 [−2.73, −1.13] |
| Straight datasets | no prediction; the past helped: best single −1.28 [−2.01, −0.55], list needs two tries |

**What changed on the page because of this.** Section 7 says that two of our expectations failed, with the development numbers beside the final ones. The allowed sentence "equal at home, better abroad" became "level at home, quicker off a wrong track here, and not a winner across the board". The step from the first to the second try was looked at only afterwards (`second_try.py`) and is marked so. The straight datasets gave a new point: a dataset can be unlike the past while the past still helps, and the cheap-look warning does not separate the two. On real data the list is not ahead of random picks among the 12 best (0.21 [−0.78, 1.21]); the page says so.

## Correction round (26 December 2026, after closing review 1)

- **Lab.** The wavier Mondays now use the logbook of 160 and the list of section 7. Opening Monday: list 17.9, 17.9, 2.6, 2.6; past table 17.9, 4.5, 0.0, 0.0. Other wavier Monday: list 4.1, 4.1, 0.0, 0.0; past table 4.1, 4.1, 4.1, 3.7.
- **Leaving the list** (`afterwards.py`, looked at after the results). Past table minus list at 3, 4, 8 tries. Wavier, first try over 1.96 spreads (16 of 50): -0.14, -0.79, -1.80 [-3.52, -0.09]. Wavier, first two tries both over 1 spread (42 of 50): 0.83 [-0.36, 2.03], -0.93 [-1.99, 0.14], -1.47 [-2.68, -0.26]. Like the past (23 of 160): 0.25, 0.21, 0.43, none settled. A search that knows only the tries so far is 4.0 points worse after four on the wavier ones. `second_try.py` became part of this program.
- **Trial numbers** (`trial_runs.py`, tables `trial-like`, `trial-wavy`): -1.65 [-2.45, -0.86], -1.93 [-2.73, -1.13], -0.30 [-0.58, -0.01]. The plan has -0.31 [-0.59, -0.02] for the third; the random picks are drawn anew.
- **Look timed again,** per dataset: median 4.0 tries (2.0 to 5.1). First timing 3.7, single values not saved.
- **Random row on real data** is now exact (8.21, 4.87, 3.59, 3.15, 2.94). `compare_starts.py` ran a second time for it; no other line of the report changed. List minus random: -0.85 [-1.52, -0.18].
- **AutoGluon** read directly (release notes 1.0.0; tabular essentials, documentation 1.6.1, presets `extreme` and `noncommercial` above `best`).
