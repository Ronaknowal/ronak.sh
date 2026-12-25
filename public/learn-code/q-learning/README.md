# Programs of the Q-learning and SARSA lesson

Python 3.12 with NumPy 2.4 and, for `largest_guess.py`, SciPy 1.16, on one processor thread.
Nothing is downloaded. Run each program from this folder. Files ending in `.stdout.txt` hold the printed output.

| Program | What it does | `--save` writes |
| --- | --- | --- |
| `cliff.py` | the cliff as tables and as an environment; exact values, scores of the three roads | |
| `td_control.py` | SARSA, expected SARSA, Q-learning and double Q-learning in one loop | |
| `many_runs.py` | the same loop for many independent runs at once (imported, not run) | |
| `two_scores.py` | 1,000 runs of each method: training return and evaluation return | `two-scores.json`, `two-scores-runs.json` |
| `step_noise.py` | 200 runs a line: step size, fading exploration, one table and two | `step-noise.json` |
| `causes.py` | tests of causes named in the lesson, one change at a time | |
| `guarantees.py` | the one-state example; Q-learning on the courier grid with four step sizes | |
| `courier_grid.py` | the courier grid, the same file as in the lesson on MDPs | |
| `largest_guess.py` | how far the largest of several noisy guesses lies above the truth | |
| `noisy_choice.py` | the two-state world with ten noisy options, 10,000 runs a line | `noisy-choice.json` |
| `look_further.py` | n-step targets for one short drive | |
| `fall_as_ending.py` | solution of practice 3 | |
| `windy_grid.py` | solution of practice 6 | |
| `test_control.py` | checks of the programs above | |

Most take a few seconds; `two_scores.py`, `step_noise.py`, `causes.py`, `guarantees.py` and `noisy_choice.py` take minutes.
Another NumPy version can draw other random numbers and change the last printed digits.
