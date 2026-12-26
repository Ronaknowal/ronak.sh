# LEO, CAVIA and small codes: the programs

Python 3 with NumPy and PyTorch (pytest for the tests). No download is needed. We used Python 3.12, NumPy 2.4 and PyTorch 2.6. Run everything
from this folder.

| Program | What it does | Time |
|---|---|---|
| `shirt.py` | The shirt with four measurements and two sizes: every number of section 1. | seconds |
| `small_codes.py` | Trains one way of adapting: `python small_codes.py code2 0.003 1 5000 0 10` means a code of two, outer step 0.003, inner step 1, 5,000 outer steps, first seed 0, ten runs. The file goes into `runs/` (make this folder first). | one to two minutes for ten runs on one processor thread |
| `results.py` | `settings` scores the trials on the validation tasks, `final` the final runs on the test tasks, `outside` tasks from outside the family, `read` reads the codes, `show` prints all tables from the saved results. | minutes; `show` seconds |
| `test_small_codes.py` | Tests: the fast pass equals the network written out with full weights, free biases equal plain steps on the biases, extra inputs equal a shift of the biases, wiring times 10 undoes a step size divided by 100. | seconds |
| `sine_tasks.py`, `test_sine_tasks.py` | The sine tasks, the network and the simple rivals, with tests. The same files as in the MAML lesson. | imported; seconds |

Names of the arms: `code2` (code of 2, learned wiring), `fixed2` (wiring keeps its random start), `free` (the 40 biases themselves), `last2` (code in
the last layer), `guess2` (the same with a first guess from the examples).

`*.stdout.txt` holds what the programs printed for us. `settings.json`, `results.json`, `outside.json`, `reading.json` and `dials.json` hold every number behind
the page. The trained weights are not included. `results.py settings`, `final`, `outside` and `read` need them; `final` and `outside` also need the
MAML runs of the MAML lesson (`train_sine.py` there) in the folder named by the environment variable `MAML_RUNS`. `results.py show` needs nothing.

`data-provenance.md` says where the tasks come from and what had been seen before the final runs.
