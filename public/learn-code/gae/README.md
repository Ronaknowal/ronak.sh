# Baselines and GAE: programs

You need Python 3.10 or later and NumPy. Put all files in one folder and run them there.

| File | What it does | Time |
|---|---|---|
| `rope_trail.py` | The trail as an environment with `reset` and `step`, all walks with their chances, exact values | 1 s |
| `baseline_table.py` | Average and variance of the gradient estimate for several baselines, and three that cheat | 1 s |
| `gae.py` | GAE as one pass from the back, with separate flags for an end and a cut, and as a mixture | 1 s |
| `test_gae.py` | Compares both on random rollouts; four wrong versions must fail | 1 s |
| `lambda_error.py` | Bias and variance against the exact gradient, for the 3-day and the 20-day trail | 2 s |
| `normalise.py` | What dividing by the spread of the batch does to the average update | 5 s |
| `train_trail.py` | Learning on the 20-day trail: `tune`, then `score`, then `print` | 10 to 20 minutes |

The `.txt` files hold the printed output. `steps_40.json` and `steps_0.json` hold the step sizes that were chosen, `scores_40.json` and `scores_0.json` the result of every single run. (40 is the number of warm-up updates, 0 means no warm-up.) So you can compute other summaries without training again.
