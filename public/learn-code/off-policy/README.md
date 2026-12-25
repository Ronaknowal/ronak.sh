# Programs of the off-policy lesson

Python 3.12 with NumPy 2.4, on a CPU with one thread. Nothing is downloaded.
Files ending in `.stdout.txt` hold the printed output.

| Program | What it does | Time |
| --- | --- | --- |
| `pump_world.py` | the pump: a `reset`/`step` world, exact values, and the list of all 16 episodes | 1 s |
| `off_policy_estimators.py` | records logs and applies every estimator of the lesson to them | about 20 s |
| `exact_bias.py` | exact average and spread of the ordinary and weighted estimate, without simulation | 2 s |
| `infinite_variance.py` | the pump that runs until it fails, 400 logs for each setting | about 30 s |
| `which_targets_need_a_ratio.py` | the average of each learning target, with and without its ratio | about 10 s |
| `test_off_policy.py` | checks: one episode by hand, exact averages, equal policies, how an episode ends | 2 s |

Run them from this folder, for example `python exact_bias.py`. `pump_world.py` must stay next to the others.

To try your own policy, change `PI` in `pump_world.py`. To see what missing coverage does, set the second row of
`BETA` to `[F(1), F(0)]` and run `pump_world.py` again: the chances under `pi` no longer add to 1.
