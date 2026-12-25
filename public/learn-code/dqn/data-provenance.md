# About the data

There is no outside data. Every number comes from small worlds with known rules.

- **The two values** follow an example that van Hasselt and others (2018) take from Tsitsiklis and Van Roy. The chance of ending at the second state is our addition.
- **Catch** follows the rules of the environment of that name in DeepMind's *bsuite* (Apache 2.0). We wrote it again. The version with 15 buttons is ours.
- **The courier grid** is adapted from the 4 x 3 world of Russell and Norvig, with our own rewards.
- **The chain of choices** is the Blind Cliffwalk of Schaul and others (2016).

`one-update.json` holds the changes after one correction. `tuning-runs.json` holds the trial runs, `final-runs.json` the runs shown on the page, and `results.json` a summary of them.

How the runs were planned: before any final run we fixed the arms, 20 new random seeds per arm (2000 to 2019), 4,000 steps, and the rule for choosing settings: the best average score over six trial runs (seeds 1000 to 1005). The step sizes tried first were 0.001, 0.003 and 0.01. The best one was at the edge of this range for some arms, so we added 0.0003 and 0.03 for all of them. Arms of the first comparison that have a target network also chose between two copy periods, 25 and 100 updates, so they had twice as many trials.
The arm with neither device chose 0.0003, the smallest step size of the wider range. A later check widened it again for this arm, with the same six trial seeds: the average score is +0.38 at 0.0003, -0.08 at 0.0001 and -0.36 at 0.00003, so the choice stands. These extra runs are not among the saved files; `python compare_arms.py train neither step_size=0.00003,0.0001,0.0003 --seeds 1000 1006 --out <folder>` repeats them.

Only the step size and, where named, the copy period were chosen in trial runs. These settings were fixed in advance and never tuned: n = 3, the priority exponents (0.6, and 0.4 rising to 1), the starting noise 0.5, and the copy period of 100 updates in the comparison with 15 buttons.

The trial runs showed that the largest value of a run depends on the step size. So, before the final runs, we added a second set: the arms of the first comparison with the same step size, 0.003, and both copy periods, on the final seeds. These are in `values-runs.json`.

Earlier trials with other seeds had already shown the general picture on this game: a large gain from replay and none from the target network. One of them also suggested that the target network keeps the largest values lower. A planned second small buffer (64 steps) was dropped to save computing time, before it was run. A comparison on CartPole was dropped after one trial, in which training was slow and the scores of the runs were very uneven.
