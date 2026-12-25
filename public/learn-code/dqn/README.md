# Programs of the DQN lesson

Python 3.12 with NumPy 2.4 and PyTorch 2.6, on one processor thread.
Nothing is downloaded. Run each program from this folder. Files ending in `.stdout.txt` hold the printed output.

| Program | What it does | Time |
| --- | --- | --- |
| `runaway_pair.py` | two values that are truly 0: one weight, two weights, a table, a frozen copy | seconds |
| `catch_env.py` | the game Catch with 3 or 15 buttons; exact scores of simple rules | seconds |
| `one_update.py` | corrects one value of a trained network and lists what else moved; writes `one-update.json` | half a minute |
| `dqn.py` | a complete DQN learner in readable form, one run at a time | a few minutes |
| `parts.py` | double, dueling, n steps, sum tree, weights and noise as separate functions | seconds |
| `too_high.py` | how far the largest of several guesses lies above the truth, for DQN and double DQN | seconds |
| `surprises.py` | prioritised replay: ten stored rewards, and the chain of choices | minutes |
| `old_actions.py` | what n-step targets learn from an exploring policy, solved exactly | seconds |
| `noisy_choice.py` | in which pictures ten noisy networks change their choice | a minute |
| `compare_arms.py` | trains many independent runs of one setting side by side and saves every score | a minute or two per setting |
| `summary.py` | chooses settings from the trial runs and compares the final runs; writes `results.json` | seconds |
| `polyak_pair.py` | solution of practice 6 | seconds |
| `courier_grid.py` | the courier grid, the same file as in the lesson on MDPs | |
| `test_dqn.py` | checks of the programs above | seconds |

To repeat the comparison: `python compare_arms.py train ARM step_size=0.001,0.003 --seeds 1000 1006 --out tuning`
for every arm and setting (`python compare_arms.py arms` lists the arms), then `python summary.py choose`, then the
chosen settings with `--seeds 2000 2020 --out final`, then `python summary.py compare`.
Without those two folders, `summary.py` reads our saved scores, `tuning-runs.json` and `final-runs.json`. The runs at one step size, 0.003, are in `values-runs.json`. `choose.stdout.txt` lists the step size and copy period that each arm chose in the trial runs.

Runs trained side by side share their matrix multiplications. Rounding in the last digits depends on how many runs
share a call, and training makes such differences grow. So a run repeated alone can end with another score,
although its random numbers are the same.
