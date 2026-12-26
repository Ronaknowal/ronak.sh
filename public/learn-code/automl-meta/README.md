# AutoML as Meta-Learning: programs

You need Python 3.10 or later with NumPy, SciPy and scikit-learn; `real_questions.py` also needs statsmodels. We used one processor thread. Put all files in one folder and run them there. Nothing is downloaded.

| File | What it does | Time |
|---|---|---|
| `worlds.py` | The made-up datasets, the 72 settings, the scores of one dataset, the cheap look | used by the others |
| `starts.py` | The ways to start: covering list, past table, search from scratch, nearest datasets and the plain rivals | used by the others |
| `make_tables.py like 0 40` | Fills rows of the logbook: datasets 0 to 39; saves to `tables`. Kinds: `like` (0 to 160), `wavy` (0 to 50), `straight` (0 to 25), `relative` (0 to 40) | about 2 to 3 seconds for each dataset |
| `real_questions.py 0 2` | First half of the 41 questions from bundled datasets, two splits each | 2 to 3 minutes |
| `compare_starts.py` | Reads `tables`, prints every comparison and writes `results.json` | 2 minutes |
| `afterwards.py` | Asked after the results: the second and third try on the wavier datasets, smaller logbooks, and leaving the list after bad first tries | half a minute |
| `trial_runs.py` | The three numbers from the trial runs that the text quotes, from the tables `trial-like` and `trial-wavy` | 20 seconds |
| `hand_tables.py` | The sums done by hand in the text | seconds |
| `cost.py` | Times the cheap look against one try, dataset by dataset | half a minute |
| `practice_list.py` | A solution of the last practice task; try the task first | seconds |
| `test_automl_meta.py` | Tests: the library default against `SVC()`, the 63% guarantee on random tables, the exact mean of random tries, one update by hand, no setting twice, the saved logbooks | seconds |

The `.stdout.txt` files hold the printed output. In the programs the covering list is called `portfolio`, the usual name in papers.
