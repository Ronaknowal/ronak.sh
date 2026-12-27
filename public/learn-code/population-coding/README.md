# Programs for Neural Population Coding & Tuning Curves

Python 3 with NumPy and SciPy (SciPy only for the t quantile in `judge.py`). Every number is
simulated; nothing is downloaded.

| file | what it does |
|---|---|
| `world.py` | the lantern and the ring of light meters: tuning curves, counts, the three kinds of noise, the readouts, Fisher information |
| `one_trial.py` | one trial of 8 meters with the lantern at 30°, the four readouts and the bound; output in `one_trial.stdout.txt` |
| `finals.py` | the final runs for one seed: `python finals.py 1900` … `1909`, each writing `runs/seed_<seed>.json` |
| `judge.py` | reads the ten runs, prints every table of the page, judges the success lines, and writes the page's results module; output in `judge.stdout.txt` |
| `runs/` | the ten final runs, as written by `finals.py` |
| `data-provenance.md` | where every number of the world comes from |

To repeat the final runs: run `finals.py` for the ten seeds, then `python judge.py > judge.stdout.txt`.
Each seed took about one processor minute.
