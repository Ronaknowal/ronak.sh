# Programs for joining a drawing and a note early, late or not at all

Python 3.12, NumPy 2.4, scikit-learn 1.7 and PyTorch 2.6 on the processor made the outputs shown in the lesson. No data and no downloads are needed. Keep all files in one folder.

| Program | What it does | Time |
|---|---|---|
| `add_two_scores.py` | tries all small whole scores for four cases; searches the best added score for Look up | seconds |
| `growing_scores.py` | one query and two keys by hand, with larger maps and with normalised queries and keys; compared with PyTorch | seconds |
| `draw_notes.py` | draws the archive, splits it, and tests whether a simple measurement gives the place away | half a minute |
| `four_designs.py` | the four networks; `check` prints their sizes, `train one_stream 0.001 0` runs one training | minutes for each training |
| `match_signs.py` | lays the six known sign shapes over every corner; needs `compare.py` and `draw_notes.py` | seconds |
| `compare.py` | `simple` fits the models without a network; without an argument it prints all tables from the saved answers | minutes, then seconds |

`plan.json` holds the seeds and settings. It was written before the first real training.

`runs/` holds one `.json` (settings, losses, scores) and one `.npz` for each of the twelve trainings. The `.npz` holds the 18 scores of the network for every validation and test example, so every number can be computed again without a new training. The order of the examples is that of `make("test", 56, 13)`. The weights are not included.

`simple_answers.npz` holds, for every test example, whether each model without a network was right.

PyTorch may give slightly different numbers on another machine or with another number of threads. The trainings use one thread, which was fastest for networks this small.
