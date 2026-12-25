# Programs of the PPO lesson

Python 3.12 with NumPy 2.4 and, for the network programs, PyTorch 2.6, on one processor thread.
Nothing is downloaded. Run each program from this folder. Files ending in `.stdout.txt` hold the printed output.

| Program | What it does |
| --- | --- |
| `request_hour.py` | the radio host: every exact table of sections 1 to 5 and 8 |
| `ppo.py` | the whole algorithm in one file, for CartPole or Pendulum, with its instruments |
| `cartpole.py`, `pendulum.py` | the two tasks from documented equations; the same files as in the lesson on environment contracts |
| `many_ppo.py` | the same update for many Pendulum runs side by side, for the comparisons only |
| `compare.py` | the comparisons: `run` trains one group, `report` prints the tables |
| `stop_policy.py` | solution of practice 6 |
| `test_ppo.py` | checks of `ppo.py` against slower, independent routes, and of `many_ppo.py` against `ppo.py` |

`request_hour.py` and one run of `ppo.py` take about a minute each. Sixteen Pendulum runs side by side take about a minute and a half with 10 passes.
Another version of NumPy or PyTorch can change the last printed digits, and with them single runs.
A single run also depends on how many runs are trained side by side: sums are rounded in another order, and small differences grow during training. To get the saved numbers, train the same group of 16. Read groups, not single runs.
