# Where the numbers come from

There is no real data in this lesson. The sail cart, its calm twin, the yard run and the worlds of the practice tasks are invented. Every notebook is drawn by the programs.

**How the world was chosen.** We built the storm world so that the sails which the careful driver never sets are the dangerous ones. In the calm twin they are harmless. Neither is a sample of real tasks. The world was built so that the fault can appear.

**Exact numbers.** Values, scores, best policies and the endless data come from the exact arrays of the world (`sail_cart.py`), without drawn numbers. The yard run and the single decision are solved by hand formulas or to their end.

**Tables without a network** (`coverage.stdout.txt`): 100 notebooks for each row, 20 for 8,000 and 32,000 hours, seeds from 0. `penalty.stdout.txt`: 300 notebooks of 3,000 hours. The lab on notebooks uses the notebook with seed 0 of each kind.

**Early trials.** Before the settings were fixed, smaller versions of the programs were run on two to four notebooks of each kind to choose the length of training and the grid of settings. There we also saw the limits of the rule in section 9: fewer than five tries, and 5% of the hours. Those results are not on the page and not in `runs`.

**Two searches for settings.** The first search tried two step sizes, 0.001 and 0.003, with three values of each method's own number. The learning methods took the smaller step on random and mixed notebooks, so the best step could lie lower, and it did. The second search tried 0.00003, 0.0001, 0.0003, 0.001 and 0.003 for every method and kind. All results in the lesson come from the second search. Before it was run, its grid and the wording for each outcome were written down, but some results of smaller steps on the old final notebooks were already known. That is why there are new final notebooks.

**Tuning notebooks** (`runs/tune-*`, seeds 100 to 105). Stage 1: five steps times three values of the method's own number. Stage 2: the neighbours of the best setting, a step further out if the best step stood at an end, and for allowed actions and CQL two more rates of the slow copy. That makes 17 to 22 settings. A tie goes to the setting that is written first. `runs/choose.stdout.txt` shows every mean. Three choices stand at an end of what was tried: the step of the clone on mixed notebooks (0.01), and the slow copy of allowed actions on random (0.1) and on mixed notebooks (0.01). The length of training of the value methods (2,000 updates) was not tuned.

**Fresh final notebooks** (`runs/chosen-*`, `runs/long-*`, `runs/final-*`). Seeds 2000 to 2019 for each kind, new notebooks and new starting weights, one notebook shared by all methods of a seed. All runs are reported. For choosing without a trip, 30 policies (five methods, three values of the own number, steps 0.0001 and 0.001) were trained on 20 careful, 20 mixed and 10 random notebooks. The rule with its two limits was fixed before the first search.

**Old final notebooks** (seeds 1000 to 1019). `runs/old-*` holds the settings of the second search on them, the files `runs/first-*` everything from the first search. Normalised score, mean of the middle half with a 95% interval:

| Kind, method | Fresh notebooks, second search | Old notebooks, second search | Old notebooks, first search |
|---|---|---|---|
| random, clone | -1.3 (-11.6 to 10.1) | 0.3 (-8.1 to 12.4) | -1.4 (-4.2 to 2.2) |
| random, best trips | 33.5 (26.7 to 40.0) | 37.3 (32.7 to 43.0) | 11.7 (7.0 to 18.2) |
| random, plain | 79.1 (75.0 to 83.0) | 79.1 (72.4 to 83.8) | 63.6 (58.8 to 67.4) |
| random, allowed | 79.5 (75.4 to 83.2) | 74.4 (70.1 to 79.0) | 64.5 (58.6 to 69.1) |
| random, cql | 78.2 (74.0 to 82.7) | 79.9 (74.5 to 84.5) | 66.0 (60.0 to 70.6) |
| careful, clone | 54.8 (54.8 to 54.8) | 54.8 (54.8 to 54.8) | 54.8 (54.8 to 54.8) |
| careful, best trips | 69.3 (63.7 to 72.9) | 69.4 (64.6 to 73.5) | 54.8 (54.8 to 54.8) |
| careful, plain | 9.0 (4.1 to 15.6) | 9.1 (3.5 to 16.9) | 7.5 (2.8 to 12.2) |
| careful, allowed | 54.8 (54.8 to 54.8) | 54.8 (54.7 to 54.8) | 54.8 (54.7 to 54.8) |
| careful, cql | 54.8 (54.6 to 54.8) | 54.8 (54.8 to 54.8) | 54.8 (54.8 to 54.8) |
| mixed, clone | 61.7 (58.7 to 65.6) | 59.2 (57.0 to 62.6) | 59.0 (56.5 to 62.1) |
| mixed, best trips | 99.7 (99.2 to 100.0) | 99.1 (97.2 to 99.9) | 98.3 (94.9 to 99.9) |
| mixed, plain | 71.9 (67.8 to 76.0) | 74.0 (69.2 to 76.6) | 18.7 (14.9 to 23.5) |
| mixed, allowed | 95.4 (92.9 to 96.5) | 96.1 (94.4 to 97.2) | 94.0 (92.2 to 95.8) |
| mixed, cql | 89.2 (86.4 to 91.6) | 92.5 (90.1 to 94.3) | 82.3 (78.6 to 85.3) |
| master, clone | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) |
| master, best trips | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) |
| master, plain | 0.2 (-10.6 to 12.6) | 0.1 (-8.4 to 8.9) | -3.3 (-10.5 to 6.7) |
| master, allowed | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) |
| master, cql | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) | 100.0 (100.0 to 100.0) |

**Intervals.** For scores and differences: bootstrap over notebooks. For counts: exact (Clopper and Pearson).

**Scores** are computed from the exact world, for the last policy of each run. Settings were chosen with the same exact scores on the tuning notebooks. A real user has neither.

**Repeating a run.** The same seed gives the same notebook on every machine with the same NumPy. A network trained alone (`cql.py`) or beside others (`many_runs.py`) agrees up to rounding, which can grow during training.
