# Programs of the A3C and IMPALA lesson

Python 3.12 with NumPy 2.4 and, for `lagged_learning.py` only, PyTorch 2.6, on one processor thread.
Nothing is downloaded and no program starts other processes. Run each program from this folder. Files ending in `.stdout.txt` hold the printed output.

| Program | What it does |
| --- | --- |
| `workers.py` | plays out who waits for whom, in made-up milliseconds: sections 2, 3 and 5 |
| `old_gradient.py` | steps with an old slope: section 4 |
| `vtrace.py` | the V-trace target and the advantage for the policy step |
| `van.py` | the three stops, exactly: values, the plan that the cut target measures, sweeps, spread: sections 6 and 7 |
| `van_learning.py` | learning the van plan while the vans drive by an old copy: section 8 |
| `lagged_learning.py` | CartPole with a lag: a short look, or `train` for the saved runs of sections 8 and 9 |
| `cartpole.py` | the task from documented equations; the same file as in the lesson on environment contracts |
| `report.py` | reads `runs/`, prints the tables of the CartPole runs and writes `runs-summary.json` |
| `test_impala.py` | checks of the target, the exact vans, the queue and the learner against slower, independent routes |

`van_learning.py` takes a few minutes and the short look of `lagged_learning.py` about one; the others take seconds.
The saved runs were made with commands of this form (settings, then `arm:lag=step size` pairs):

    python lagged_learning.py train lag-tune 8 10 60000 3000-3003 none:0,none:32,policy:32,vtrace:32,none:128,policy:128,vtrace:128 0.0003,0.001,0.003,0.01,0.03

Runs are trained in groups that share matrix products. Each has its own random numbers, but rounding depends on the size of the group, and training makes a rounding difference grow. So a run repeated alone can end with another score. To get the saved numbers back, train the same group: the same seeds, arms and step sizes in one command.

Another version of NumPy or PyTorch can change the last printed digits, and with them single runs.
