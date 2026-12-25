# Policy gradients: programs

You need Python 3.10 or later, NumPy and PyTorch (we used Python 3.12, NumPy 2.4 and PyTorch 2.6 on a processor). Put all files in one folder and run them there. Gymnasium is not needed: `cartpole.py` is our own version, written from its documented equations.

| File | What it does | Time |
|---|---|---|
| `corridors.py` | The look-alike corridors as an environment; exact values, visits, slope, resting points and spreads | 1 s |
| `one_decision.py` | The gradient of one decision: exact, by finite differences, sampled, and with PyTorch | 5 s |
| `reinforce.py` | One traced episode; with `runs`, step sizes, then 400 and 200 runs for each way | 1 s; several minutes |
| `no_hill.py` | Add up the update around a closed square, with and without the fading weight | 1 s |
| `entropy_runs.py` | One decision learned from single draws, for four entropy weights | 1 minute |
| `cartpole.py` | CartPole, many copies at once | imported |
| `a2c.py` | Policies, targets, one update, and two A2C runs | 2 minutes |
| `compare.py` | The comparison on CartPole: `run` one arm, `table` for a folder of runs | 20 s or more for each run |
| `test_policy_gradients.py` | Ten checks of all the above | 1 minute |

The `.txt` files hold the printed output. `runs.json` holds the result of every CartPole run, so you can compute other summaries without training again.

To repeat a final run: `python compare.py run <arm> <step size> 1000 12 my_runs`, with the arm `none`, `average`, `critic` or `a2c`, and the step size that `compare_table.txt` names. Then `python compare.py table my_runs`.
