# About the data

There is no outside data. Every number comes from small worlds with known rules, so that each learner can be compared with exact values.

- **The cliff**, **the windy grid** and **the two-state world with noisy options** follow examples 6.6, 6.5 and 6.7 of Sutton and Barto, *Reinforcement Learning: An Introduction*, second edition, 2020 printing. We wrote the programs from the rules. The settings of the two-state world are the book's (mean -0.1, spread 1, step size 0.1, exploration 0.1); it says "many" options, and we take ten, as does S. Zhang's public re-implementation of the book's figures.
- **The courier grid** is adapted from the 4 x 3 world of Russell and Norvig, with our own rewards.
- **The one-state example** is from Even-Dar and Mansour (2003).

`two-scores.json`, `step-noise.json` and `noisy-choice.json` hold averages and counts over the runs, written by the programs of the same name. `two-scores-runs.json` holds the training return of every run.

Step sizes were chosen, and the general outcome was first seen, in trial runs with other random seeds. The number of runs, episodes and the seeds of the runs on the page were fixed before those runs started.

`causes.py` was added after a review of the lesson. Its settings and seed (7512) were fixed before its full run, but a similar test by the reviewer had already shown the direction of the first two results.
