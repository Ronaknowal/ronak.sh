# Programs of the TRPO lesson

Python 3.12 with NumPy 2.4 and, for the network programs, PyTorch 2.6, on one processor thread.
Nothing is downloaded. Run each program from this folder. Files ending in `.stdout.txt` hold the printed output.

| Program | What it does |
| --- | --- |
| `snow_ice.py` | the ski run: exact values, advantages and visits, and the same world with `reset` and `step` |
| `promise_and_result.py` | four step sizes, the identity, the surrogate, the bound and its slack |
| `budget.py` | one KL limit spent on average or state by state |
| `step_and_check.py` | the quadratic step by hand, conjugate gradient, the line search |
| `cartpole.py` | CartPole from documented equations; the same file as in the lesson on environment contracts |
| `trpo.py` | the whole update for a network, and a training loop |
| `floors.py` | what random pushes, hand-made rules and untrained networks earn |
| `compare.py` | the CartPole comparison: `run` trains, `report` and `final` print the tables |
| `two_choices.py` | solution of practice 5 |
| `test_trpo.py` | checks of `trpo.py` against slower, independent routes |

The first four take a few seconds. One training run takes 10 to 40 seconds, depending on how busy the computer is; the comparison has 150 runs.
Another version of NumPy or PyTorch can change the last printed digits, and with them single runs.
