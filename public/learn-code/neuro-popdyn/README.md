# Neural Population Dynamics & Latent-State Models: programs

The rocking chair on the creaking porch: a hidden two-number state (tilt and rocking speed) read by 40
floorboard creak counters in 50 ms bins. Everything is simulated; no data set is used. NumPy and SciPy,
one processor thread (set `OMP_NUM_THREADS=1`).

| file | what it does |
|---|---|
| `lds.py` | the linear-Gaussian state-space model, Kalman filter, smoother and EM of the lesson *State Estimation and System Identification for Neural Dynamics*, copied unchanged (sha256 `3bd4e4a1…63cc`) |
| `popdyn.py` | the world (free chair, walked chair, deep rocking), factor analysis, smoothing, trial averages, residual steps (plain and instrument) with the strength diagnostic, 2-D jPCA, the switching model, the flow network and its fixed points |
| `test_popdyn.py` | checks the copy of `lds.py` and the identities of the page; prints `test_popdyn.stdout.txt` |
| `exp_a.py` | experiment A: co-smoothing and forecasting, one run (`python -B exp_a.py SEED NUDGE N_TRAIN OUT.json`) |
| `exp_b.py` | experiment B: free and walked chairs, one run (`python -B exp_b.py SEED NUDGE N_TRAIN OUT.json`) |
| `exp_c.py` | experiment C: deep rocking, one run (`python -B exp_c.py SEED OUT.json`) |
| `judge.py` | reads `runs.json`, prints every table and the success lines (`judge.stdout.txt`) and writes the page's results module |
| `runs.json` | every final run, keyed by name: `a_NUDGE_NTRAIN_SEED`, `b_NTRAIN_NUDGE_SEED`, `c_SEED` |
| `data-provenance.md` | where every number comes from |

Final seeds 2501 to 2520 (2501 to 2510 for experiment A's 40-trial world and B's side row at nudges .01).
