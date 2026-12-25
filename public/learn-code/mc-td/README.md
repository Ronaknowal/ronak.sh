# Monte Carlo and TD: programs

You need Python 3.10 or later and NumPy. Put all files in one folder and run them there.

| File | What it does | Time |
|---|---|---|
| `worlds.py` | The repair desk, two random walks, the courier grid under a fixed policy, and their exact values | 1 s |
| `courier_grid.py` | The courier grid as tables and as an environment with `reset` and `step` | 1 s |
| `predict.py` | Monte Carlo, TD(0), n steps, lambda-returns, traces and true online TD, on one job sheet | 1 s |
| `look_ahead.py` | Exact bias and variance of targets; first visit against every visit | 1 s |
| `batch_answers.py` | Two final answers from the same eight sheets; errors at Post in two shops | 3 s |
| `step_sizes.py` | Six step-size schedules, and jobs that are cut off | 2 to 10 minutes |
| `learning_curves.py` | `tune`, then `score`, then `print` | 1 minute |
| `first_visit.py` | The full return learned at every visit or only at the first: `run`, then `print` | 1 minute |
| `test_predict.py` | Checks of all update rules against exact answers | 10 s |

The `.txt` files hold the printed output. The `.json` files hold the result of every single run, so you can compute other summaries without running the programs again.

Every environment returns `terminated` and `truncated` separately. A sheet is a list of `(state, reward, state after, terminated)`; a job that was cut off keeps its next state.
