# Where the numbers come from

**The office is invented, and so are its datasets.** `worlds.py` draws them. Like the past (160): 80 to 300 rows, 2 to 10 columns of which at least a third count, a rule made of 200 random waves whose smoothness differs from dataset to dataset, up to 15% of the labels flipped. Wavier (50): 2 or 3 columns, all of which count, and waves shorter than in any of the 160. Straight (25): a straight rule on 2 or 3 columns among 12 to 30. Each dataset has 1,500 more rows for the final score. The tiny logbooks in the text, the gardens and the shop of the practice are invented too.

**Real datasets.** 41 questions from 17 datasets that ship with scikit-learn and statsmodels: anes96, breast_cancer, co2, diabetes, digits, elnino, fair, fertility, grunfeld, iris, macrodata, modechoice, randhie, star98, statecrime, sunspots, wine. `real_questions.py` shows how each question is formed. At most 300 training rows, two random splits, up to 3,000 fresh rows. Each split is scored on its own fresh rows. Nothing was downloaded, and no row of a single person is shown.

**Exact numbers.** All sums done by hand are repeated by `hand_tables.py`.

**One try** is five-fold cross-validation of a support vector machine on standardised columns. The choice is always made by the cross-validated error; the regret always uses the fresh rows.

**What was tried before the final run,** on other made-up datasets (200 like the past, 50 wavier, 60 with relatives) and on other splits of the same real datasets:
- *Average that picks the default:* mean error, rank, normalised regret, median regret. Mean error was kept.
- *Description of a dataset:* quick models with size, quick models alone, size alone; and a covering list from the ten nearest. All but the first and the last were dropped. The ten was tried first and kept.
- *Ways to get off a wrong track:* every other try random; best single default, library default, then the list; two settings of the list and then a search. None was better after four tries than the past table, and they are not in the final run.
- *Past table:* 10% of a smooth covariance and 1.2 points of noise, set once and kept.
- *Search from scratch:* with one, three and ten random starts. Ten were kept, because a single start gave unstable averages.
- *Extra rivals:* the library default followed by random settings, random picks among the 12 best on average, and the past averages with a smooth covariance were added in a review, before the final run.

**Final run.** The seeds were written down first: 41 (like the past), 42 (wavier), 43 (folds of the relatives), 44 (straight), and splits 4501 and 4502 for the real datasets. The main comparison was set at four tries. Intervals are paired 95% t intervals over datasets, or over the 17 sources. The five logbooks of the made-up datasets share most of their rows, so the intervals describe logbooks like these and not all logbooks.

**What was expected, and what came out.** Expected and found: after four tries the covering list beats random settings by at least half a point, and beats the search from scratch; after sixteen it is within half a point of both; the best single default beats the library's on datasets like the past and loses to it on wavier ones. Expected and *not* found: on wavier datasets the past table beats the list, and its double with a smooth covariance, after four tries; and the list beats random picks among the 12 best on average (the interval just reaches 0). For the straight datasets and the real ones no result was predicted.

**Added after the results were known.** `afterwards.py` looks at the second and third try on the wavier datasets, at the same with a fifth of the logbook left out, and at leaving the list after bad first tries. Both rules in it (first try more than 1.96 spreads worse than usual; first two tries both more than one spread worse) were tried once and both are printed. On the page the search in place of the past table is given for the second rule only; the output has both. The Monday on which the last lab opens was chosen because the two ways part early on it.

**Trial runs.** Three numbers in the text come from the trial runs. Their tables are `trial-like` (200 datasets) and `trial-wavy` (50), and `trial_runs.py` prints the numbers. The random picks in it are drawn anew, so the third number can differ by 0.01 from an earlier print.

**Time.** The logbooks took 786 seconds of one processor. The look was timed against a try on 12 datasets, and `cost.stdout.txt` holds every timing. This is a second timing, on 26 December 2026. The first one gave 3.7 tries in place of 4.0, but its single values were not saved. The number depends on the machine.

**Random settings on real data.** For the 41 real questions the mean over all orders of random tries is worked out exactly. The first version of the table used 200 drawn orders and gave 8.5 and 5.0 after one and two tries; exact are 8.2 and 4.9. Everything else in the table is unchanged. On the made-up datasets the drawn orders are kept.

**Published numbers** were read in the papers on 24 to 26 December 2026. The release notes and the documentation of AutoGluon were read on its website on 26 December 2026. Nothing was rerun; auto-sklearn, AutoGluon and Optuna were not installed.
