# Reptile: the programs

Python 3 with NumPy and PyTorch (pytest for the tests). No download is needed. We used Python 3.12, NumPy 2.4 and PyTorch 2.6. Run everything
from this folder.

| Program | What it does | Time |
|---|---|---|
| `seat.py` | The shared bicycle: every number of sections 1 and 2. | seconds |
| `reptile.py` | The rule for any PyTorch model; one step against joint training. | seconds |
| `count_cost.py` | How many multiplications one task costs. | seconds |
| `series.py` | Two rides and three lines by hand. `python series.py networks` tests the short formula on small networks. | seconds; `networks` minutes |
| `sine_tasks.py`, `test_sine_tasks.py` | The sine tasks, the network and the simple rivals, with tests. The MAML lesson uses the same files. | imported; seconds |
| `train_walk.py` | Trains a start in one of seven ways at equal gradient calls: `--grid` makes the runs that choose the settings, `--settings settings.json` the ten final runs of each arm: `python train_walk.py joint reptile2 --settings settings.json`. `--quick` stops early. | about ten minutes for ten runs on one processor thread |
| `results.py` | `settings` chooses every setting on the validation tasks, `final` scores the final runs, `show` prints the tables from the saved results. | minutes; `show` seconds |
| `smaller_step.py` | A look afterwards: training with the inner step 0.005, on the validation tasks. Changes no result. | about ten minutes |
| `test_walk.py` | Tests: one step is joint training, a walk is the sum of its slopes, equal tasks for all arms, gradient calls counted. | seconds |

`*.stdout.txt` holds what the programs printed for us. `settings.json` and `results.json` hold every number behind the page.
The trained weights are not included: `results.py settings` and `results.py final` need the runs of `train_walk.py` first, `results.py show` does not.
`data-provenance.md` says where the tasks come from and what had been seen before the final runs.
