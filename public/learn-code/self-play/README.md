# Self-play and populations: the programs

Python 3 with NumPy; `posts.py` also needs SciPy for its linear program. Run everything from this folder. No graphics card is needed. We used
Python 3.12. Times are for one core of a laptop that was also doing other work.

| Program | What it does |
|---|---|
| `posts.py` | The 21 plans, the table of results, the gap, one balanced mix of a small table, the exact interval of a count. |
| `fictitious_play.py` | Answers yesterday, the later half, or everyone. The hand table, runs with all 21 plans, three rules for ties, the example with one double win. About a minute. |
| `ratings.py` | The Elo update, fitted ratings, copies of a weak player, the part that ranks and the part that circles. Seconds. |
| `psro.py` | Grows a population by best answers to its balanced mix. Prints the mix at every step, and the path with other settings of the solver. Seconds. |
| `league.py` | Players that move one scout at a time, and exploiters. About a minute. |
| `learn_from_days.py` | `python learn_from_days.py fresh all 10 1000 100`: start, opponents, step size, first seed, number of runs. Writes to `runs/`. |
| `summary.py` | The numbers of section 8 from `runs.json`. No training. If there is a folder `runs/`, it is gathered first, and it must hold the tuning and the final runs of all six arms. |
| `pbt.py` | Four noisy bowls and the example of the paper. About a minute. |
| `six_scouts.py` | A solution of the main practice task. Seconds. |
| `test_self_play.py` | Checks of all of these. Seconds. |

`*.stdout.txt` holds what the programs printed for us. `runs.json` keeps every tuning and final run of section 8, `pbt.json` every repeat of the
bowls, `league.json` the four curves of section 7. `data-provenance.md` says what had been seen before the final runs.
