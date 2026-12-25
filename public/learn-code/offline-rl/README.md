# Offline RL: programs

You need Python 3.10 or later, NumPy and PyTorch (we used Python 3.12, NumPy 2.4 and PyTorch 2.6 on a processor). Put all files in one folder and run them there. No data set and no other package is needed.

| File | What it does | Time |
|---|---|---|
| `sail_cart.py` | The cart as an environment (`reset`, `step`), its calm twin, and the exact values, best policy and score | seconds |
| `make_notebooks.py` | The drivers; `make_notebook(name, hours, seed)`; counts; the best trips; writes a notebook as a CSV file | seconds |
| `yard_run.py` | One state and three sails: how a missing value rises | seconds |
| `penalty.py` | The CQL penalty by hand, the log-sum form, and its lower bound | several minutes; `python penalty.py 20` is faster |
| `coverage.py` | Q-learning and clones in tables: never tried, rarely tried | several minutes; `python coverage.py 5` is faster |
| `cql.py` | One policy from one notebook with networks, written to be read: `python cql.py cql mixed 0` | about 20 s |
| `many_runs.py` | The same updates, many networks side by side | imported |
| `compare.py` | All network runs of sections 8 and 9: `tune`, `refine`, `choose`, `chosen`, `long`, `final`, `old`; `python compare.py report` prints the results from the saved runs | about 45 processor minutes for everything; the report about half a minute |
| `test_offline_rl.py` | Tests | under a minute |

The `.stdout.txt` files hold the printed output. The folder `runs` holds the result of every network with its policy, so you can compute other summaries without training again. Files that begin with `first-` belong to the first, narrower search; the data note explains them.

`sail_cart.py` and `make_notebooks.py` stand alone and may be copied for your own experiments. A notebook has one entry for each hour: miles, wind, sail, reward, next miles and wind, the marks `terminated` and `truncated`, the trip, whether the trip is complete, the driver, and the chance with which the driver took this sail.
