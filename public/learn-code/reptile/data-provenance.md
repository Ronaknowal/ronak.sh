# About the data of the Reptile lesson

## The worlds

The bicycle, the two rides, the three lines and the settings in the practice tasks are invented. The sine tasks follow Finn, Abbeel and Levine
(2017): y = A sin(x - b), A even in [0.1, 5], b even in [0, pi], x even in [-5, 5], no noise. Every task comes from a generator with a fixed
seed. Scores of published methods are quoted from their papers and were not measured here.

Our set-up differs from the Reptile paper's own sine example: there the shift covers a whole turn, so that the average curve is 0, the network
uses tanh units, and the outer step shrinks to 0. Our outer step is Adam's and stays constant. The numbers are not to be compared.

## Tasks and seeds

| What | Seeds |
|---|---|
| Past tasks of a training run | drawn afresh in every outer step: 25 tasks with 20 points each, in two batches of 10. The same for every learner |
| Runs that choose the settings | 100 to 102 |
| Final runs | 0 to 9 |
| 600 validation tasks, for every choice | 910001 |
| 600 test tasks, for the result | 910003 |

Walks longer than two steps use the same 20 points again, in a new order.

## What had been seen before the final runs

- **The plan** (learners, 600,000 gradient calls for each run, the way to choose settings, the two main questions and what counts as an answer)
  was fixed before the runs whose settings are in `settings.json`.
- **Trials** with other batches, on the validation tasks and with other seeds, came before the plan. They had shown Reptile far ahead of joint
  training, and Reptile, MAML and its first-order version close together. A reviewer's trial had shown the result of the third way of training
  (the step on another task) with three runs.
- **The test tasks** were opened once, by `results.py final`. The MAML lesson uses the same 600 tasks; its results were known.
- **Settings.** Outer step 0.001, 0.003 or 0.01, inner step 0.01 or 0.02 (joint training has none); one more outer step where the best lay at an
  edge. The smaller inner step was the better one for every learner; a still smaller one, 0.005, was looked at only after
  the result, for three learners on the validation tasks (`smaller_step.py`), and changed no final run. Reptile with ten steps had no search of its
  own and uses the setting found for five steps. At test time seven step sizes from 0.001 to 0.05, chosen for each learner, number of points and number of steps. All trials are in
  `settings.json`.

## Reading the numbers

The error is the mean squared error over 101 places. An error above 25 counts as 25, and the number of such tasks is printed. An interval over
runs describes the luck of training. An interval over tasks describes the luck of these 600 tasks. Neither covers the choice of settings,
another network or another family.
