# About the data

There is no outside data. Every number comes from two small worlds with known rules.

- **The ski run** was made up for this lesson, so that the true return, the surrogate and the bound can all be computed exactly.
- **CartPole** is our own program, written from the equations and constants in Gymnasium's documentation. Results from it are not CartPole-v1 results. A run counts as working at a return of 475, the reward threshold in Gymnasium's registration of CartPole-v1.

`runs/` holds one file per training run: the settings, the seed and, for each update, the predicted and actual KL, the surrogate gain, the number of refused tries, the training return and the evaluation return. `runs-summary.json` is made from them by `compare.py report` and feeds the drawings on the page.

The number of updates, the seeds, the settings and the meaning of "works" were written down before the first of these runs. Single trial runs with an earlier version of the program had been seen before that; they led to the choice of settings to try.
