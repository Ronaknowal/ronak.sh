# Programs for Internally Generated States & Neural Correlates of Behavior

Every number on the page comes from these programs. Nothing here is a measurement of an animal: the
recordings, wirings, tasks and slow series are simulations whose rules are in the code. Python 3.12,
NumPy 2.4, SciPy 1.16, statsmodels 0.14 (only `regress_out.py` uses statsmodels). Run every program with
`OMP_NUM_THREADS=1` from this folder.

| file | what it does |
|---|---|
| `world.py` | the simulated recording: cells, two gratings, three hidden states and their readings; held-out shares over contiguous blocks; the leave-one-column identity for the peer reading |
| `one_recording.py` | one recording (run 1, 80 cells): one cell's counts and every reading's held-out share; output in `one_recording.stdout.txt` |
| `regress_out.py` | the lick-only cell: plain difference, pupil and lick regressions with statsmodels and by hand; output in `regress_out.stdout.txt` |
| `drift_rule.py` | the slow-drift hand rule against 400 simulated pairs per time constant; output in `drift_rule.stdout.txt` |
| `f1_readings.py` | final runs F1 (how much each reading predicts): `main`, `extras`, `check`, `lab` |
| `f2_wirings.py` | final runs F2 (three wirings, a demonstration) |
| `f3_regress_out.py` | final runs F3 (regressing out) and the residual-confounding check |
| `f4_drift.py` | final runs F4 (four tests on slow series), one row per call |
| `figure_data.py` | data for the collider grid, the drift drawing and lab 4 (same seeds as F4) |
| `make_results.py` | gathers `runs/*.json` into the page's data module |

Order: `python f1_readings.py check`, `main`, `extras`, `lab`; `python f2_wirings.py`; `python f3_regress_out.py`;
`python f4_drift.py tau0 tau2 tau5 tau20 tau100 trend walk coupled`; `python figure_data.py`;
`python make_results.py <path to neurostates-results.js>`. The finals took about four processor minutes.
