# Memory-Augmented Neural Networks: programs

You need Python 3.10 or later with NumPy. The networks also need JAX, and the LSTM alone needs PyTorch. We used Python 3.12, NumPy 2.4, JAX 0.7 and PyTorch 2.6 on one thread of a processor. Put all files in one folder and run them there.

| File | What it does | Time |
|---|---|---|
| `laundry.py` | The stream of pieces, all lists kept by hand, the ceiling at first sight, the worked usage table. `python laundry.py 2000` draws world 2000 and scores the lists | about a minute |
| `slate.py` | Which line to wipe, with perfect eyes: the simulation of section 5, the published rule and our repair | half a minute |
| `networks.py` | The memory network, attention over a ready list, the LSTM, and their training step | (imported) |
| `train.py` | `python train.py out slate 2000 1 0.004 2400` trains one network (world 2000, seed 1, rate, steps) and saves its scores in the folder `out`. Add `fixed` for fixed baskets; other kinds are `list` and `lstm` | one to four minutes for each |
| `lstm_torch.py` | The same LSTM with PyTorch's faster code; used by `train.py` | (imported) |
| `keep_lists.py` | Scores of the lists on the same days as the networks | 10 seconds for a world that is already drawn |
| `tables.py` | Draws worlds once and keeps their tables; `LAUNDRY_TABLES=folder` lets the other programs use them | half a minute for each world |
| `export_days.py` | The four days of the first lab | a minute |
| `late_call.py` | The solution of the coding practice | a minute |
| `test_laundry.py` | Tests: the lists against a slow version, no look into the future, the writing rule of `networks.py` against `slate.py`, the two LSTMs against each other | a minute |
| `glyphs.py`, `exact.py`, `rivals.py`, `linear_map.py` | The drawn signs, and the map from a drawing to 40 numbers. Shared with other lessons | (imported) |

`laundry.stdout.txt` and `slate.stdout.txt` hold what the programs printed. `runs/settings` has the runs that chose rates and lengths, `runs/final` the runs of the page, `runs/lists.json` the lists, `results.json` the tables with every world.
