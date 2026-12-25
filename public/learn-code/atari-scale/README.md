# Programs of the lesson "R2D2, Agent57 & Atari-Scale RL"

Python 3.12 with NumPy 2; PyTorch 2.6 only for the two programs marked with *. No graphics card, no downloads, no Atari emulator.

| Program | What it shows | Time here, one thread |
| --- | --- | --- |
| `ladder.py` | a ladder of exploration rates; who sets the first priority | a few seconds |
| `memory.py` | error of a zero and of a stored start, exact formula | under 1 s |
| `archive_env.py` | the night archive as an environment with `reset` and `step` | imported |
| `archive_q.py` * | recurrent Q-learning from pieces, six ways to begin a piece | about 2 minutes without arguments |
| `compress.py` | value rescaling, its inverse, and a coin | under 1 s |
| `novelty.py`, `nights.py` | the score "new tonight" by hand; three bonuses with a perfect planner | a few seconds |
| `two_networks.py` * | one network, one with divided targets, or two, fitted to exact values | about 2 minutes without arguments |
| `window_bandit.py` | a bandit with a window while the best arm changes | about 10 s |
| `cut_trace.py` | a return that is cut at the first random action | under 1 s |
| `scores.py`, `scores.csv` | one number for 57 games, five ways | under 1 s |
| `run_summary.py`, `runs.json` | intervals from the saved training runs shown on the page | under 1 s |
| `test_atari_scale.py` | checks | about 20 s |

`archive_q.py stored 0.01 0 10 out.json` trains one arm: start of the pieces, step size, first run, number of runs, file.
Each `*.stdout.txt` is the saved output of the program of that name. This computer was shared with other work, so times are rough.
