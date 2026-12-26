# About the data of the MAML lesson

## The worlds

The cafes and the settings in the practice tasks are invented. The sine tasks follow Finn, Abbeel and Levine (2017): y = A sin(x - b), A even in
[0.1, 5], b even in [0, pi], x even in [-5, 5], no noise. Every task comes from a generator with a fixed seed. Scores of published
methods are quoted from their papers and were not measured here.

Our set-up differs from the authors' program: other starting weights, 15,000 outer steps instead of 70,000, and a score on a grid of 101 places.
So the numbers are not to be compared with theirs row by row.

## Tasks and seeds

| What | Seeds |
|---|---|
| Past tasks of a training run | drawn afresh in every outer step, 25 tasks with 20 points each |
| Runs that choose the settings | 100 to 104 |
| Final runs | 0 to 9 |
| 600 validation tasks, for every choice | 910001 |
| 600 test tasks, for the result | 910003 |
| Second family: validation and test tasks | 910101 and 910102 |

All runs were trained on one processor thread. The settings were chosen on the processor. The final scores were computed on
a graphics card; for the 600 validation tasks and up to 10 steps
card and processor agreed within 0.00003 for every task.

## What had been seen before the final runs

- **A first test list was scored by mistake** in early trials. It was replaced. No learner had seen the present one before the final runs; only three
  fixed answers had (drawing nothing, the average curve, the fit that knows the family).
- **The rivals grew.** The learned curves were added after early trials had shown MAML ahead with five points. They changed the conclusion of the lesson.
  The smooth curve was then given the average curve as its centre, which helps it.
- **Settings.** Outer step 0.001, 0.003 or 0.01 for every trained learner; at test time eight step sizes from 0.001 to 0.1, chosen for each learner,
  number of points and number of steps. An untrained network with 5 points chose the smallest, 0.001, for 10 and 100 steps: steps hardly help it. For 1,000 steps only the choice for 100 steps and its neighbours were tried. All trials are in `settings.json`.
- **Second family.** It was fixed, with the rule for "MAML is worth it here", before any run on it. No other family was tried.
  With five points joint training chose the largest outer step tried, 0.01; a larger one might help it.

## Reading the numbers

The error is the mean squared error over 101 places. An error above 25 counts as 25, and the number of such tasks is given.
An interval over runs describes the luck of training. An interval over tasks describes the luck of these 600 tasks. Neither covers the choice of settings,
another network or another family.
