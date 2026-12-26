# ANIL and Meta-SGD: the programs

Python 3 with NumPy and PyTorch. No download is needed. We used Python 3.12, NumPy 2.4 and PyTorch 2.6. Run everything from this folder.

| Program | What it does | Time |
|---|---|---|
| `two_dials.py` | The pool with two numbers: every number of sections 1 and 3. | seconds |
| `meta_sgd.py` | One inner step with any table of step sizes, for any PyTorch model. | seconds |
| `pools.py` | The two regions of the experiment and their validation and test pools. | imported |
| `train_pools.py` | Trains all arms of both regions in one stack. `settings` and `settings2` make the runs that choose the first steps, `final` the ten final runs, `longer` a check with twice the training. Stops if there is no graphics card. | 3 to 7 minutes each on a small graphics card |
| `test_train_pools.py` | Compares the hand-written slopes with autograd and checks which steps are tied, zero or kept above zero. | seconds |
| `score_pools.py` | Scores the saved networks: `settings`, `settings2` and `longer` on the validation pools, `final` on the test pools. | seconds each |
| `choose.py` | Prints every trial and writes `settings.json`. | seconds |
| `least_squares.py` | The rivals without a network. Writes `rivals.json`. | a minute |
| `results.py` | Prints every number of sections 4 and 5 from the saved results. | seconds |

`*.stdout.txt` holds what the programs printed for us; the `.json` files hold every number behind the page.
The trained weights are not included: `score_pools.py` needs the runs of `train_pools.py` first, `choose.py` and `results.py` do not.
`data-provenance.md` says where the pools come from and what had been seen before the final runs.
