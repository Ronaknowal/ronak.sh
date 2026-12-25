# Programs of the lesson on environment contracts, termination and evaluation

Python 3.12 with NumPy 2.4 and, for `test_report.py`, SciPy 1.16, on one processor thread.
Nothing is downloaded and no reinforcement-learning library is needed. Run each program from this
folder. Files ending in `.stdout.txt` hold the printed output.

| Program | What it does |
| --- | --- |
| `dock.py` | the dock with `reset` and `step`, a time-limit wrapper, a dock whose shift is part of the task, exact values |
| `mask.py` | 100 runs of Q-learning with the correct and with the faulty target; about 90 seconds |
| `clock.py` | the dock that closes after 6 steps, with and without the steps left |
| `autoreset.py` | a batch under two reset rules; the exact effect of three mistakes |
| `seeds.py` | what a seed repeats, and shared seeds in a batch |
| `cartpole.py` | CartPole from Gymnasium's documented equations, single and batch form |
| `pendulum.py` | Pendulum in the same style, with one continuous torque |
| `courier_grid.py` | the courier grid, the same file as in the lesson on MDPs |
| `tasks.py` | four tasks cut into table cells, many runs at once |
| `compare.py` | trains the two learners and saves every score in `runs/`; the header shows how to call it |
| `report.py` | reads `scores.json` and prints every summary; `collect` first gathers `runs/` |
| `paired.py` | a solution of practice 7; reads `paired-scores.json` |
| `test_dock.py`, `test_cartpole.py`, `test_pendulum.py`, `test_report.py` | checks of the programs above |

`scores.json` holds the final score of every run and, for each step size, the interquartile mean of
its 30 tuning runs. To repeat a line of the study, first run `python compare.py tune "CartPole" 50 keeps`
and then the same line with `final`. One pair takes two to five minutes.
Another NumPy version can draw other random numbers and change the last printed digits.
