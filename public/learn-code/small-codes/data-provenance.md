# About the data of the lesson on small codes

## The worlds

The shirt, its sizes and the bus line are invented, and their wiring was written down by us, not learned. The sine tasks follow Finn, Abbeel and
Levine (2017): y = A sin(x - b), A even in [0.1, 5], b even in [0, pi], x even in [-5, 5], no noise. Every task comes from a generator with a fixed
seed. Accuracies on miniImageNet and tieredImageNet, and the sine errors of the CAVIA paper, are quoted from the papers and were not measured here.

## Tasks and seeds

| What | Seeds |
|---|---|
| Past tasks of a training run | drawn afresh in every outer step: 25 tasks with 10 + 10 points. 5,000 outer steps see 125,000 tasks, 15,000 steps 375,000 |
| Runs that choose the settings | 100 to 102 |
| Final runs | 0 to 9 |
| 600 validation tasks, for every choice | 910001 |
| 600 test tasks, for the result | 910003 |
| Outside the family: 100 tasks for the choice of test steps, all from the family | 910001 with a key for the number of points |
| Outside the family: 200 tasks for each kind | 910003 with a key for kind and number of points |

MAML, joint training, the average curve, the smooth curve and the curves learned from 10,000 past tasks are results of the MAML lesson, on the same
600 test tasks. Outside the family the learned curves were fitted anew from 1,000 past tasks, and the smooth curve chooses its width for each task from
that task's own points.

## Settings tried

Trained with one inner step and Adam in the outer loop. Three runs each, 5,000 outer steps. Chosen: lowest sum of the errors with 5 and 10 points after ten steps.

| Arm | outer step | inner step | chosen |
|---|---|---|---|
| code of 2 | 0.003; 0.001 and 0.01 with inner step 1 | 0.01, 0.1, 1, 10 | 0.003, 1 |
| code of 1, 10, 40; fixed wiring of 2 | none of their own | none of their own | as the code of 2 |
| code of 40 with fixed wiring | 0.003, 0.01, 0.03 | 1 | 0.01, 1 |
| free biases | 0.003; 0.001, 0.01 and 0.03 with inner step 0.1 | 0.01, 0.1, 1 | 0.01, 0.1 |
| code of 2 in the last layer | 0.003; 0.001 and 0.01 with inner step 1 | 0.1, 1 | 0.001, 1 |
| the same with a first guess | 0.003 only | 0.01, 0.1, 1 | 0.003, 0.1 |

For the code of 2 the outer step 0.001 had a slightly smaller error (sum 0.110 against 0.115), inside the spread of three runs. We kept 0.003, which
is also MAML's outer step and does not favour the code. The last layer was best at the smallest outer step tried. The first guess had no search of its outer step.

On new tasks the step size was the training step times 0.1, 0.2, 0.5, 1, 2, 5 or 10, chosen on the validation tasks with three of the ten final runs, for
each number of points and for 1 and 10 steps. Scores after 100 steps use the choice for ten.

## What had been seen before the final runs

- **Trials** on the validation tasks, with seeds 100 to 102, came before the plan. They had shown a code of 2 far ahead of MAML, and, in a reviewer's
  runs, that a code of 40 and a code of 2 with fixed wiring do nearly as well.
- **The plan** (arms, rule for the settings, the main question: is the error of the code of 2 at most half of MAML's with 5 points after ten steps, at equal
  training length) was fixed before the final runs. The answer is yes.
- **Changed after the plan, before any final score:** two more trials for the arms that looked weak; test steps chosen with three runs instead of ten; five
  runs and 200 tasks instead of ten and 400 outside the family, for computing time.
- **The test tasks** were scored by `results.py final`. The first call stopped half way at our own comparison with the MAML lesson: one task in one MAML run is
  unstable and changes with the last bit of rounding (error of that run 0.4263 instead of 0.4276). We widened the comparison for this one case and
  ran the same scoring again; no setting was changed.

- **Looked at after the result:** the correlation of the first dials of two runs (`dials.json`), and a search over all dial settings of the lab's network for its lifted curve
  (smallest error 0.41; 100 steps from zero end at 3.84) and for its straight line (0.069 at about (-24, -29); from zero 3.96). A reviewer's own program,
  three validation runs with 15,000 outer steps, 5 points after ten steps: code of 40 0.075, fixed wiring of 40 0.127, free biases 0.112, fixed wiring of 2 0.063.

## Reading the numbers

The error is the mean squared error over 101 places. An error above 25 counts as 25 for one task; this happened to one of 6,000 MAML results. An interval over
runs uses Student's t with ten runs (five outside the family). It says how far other trainings would move the mean, for these 600 tasks. An interval
over tasks says how far other tasks would.

## Drawings and labs

The labs and the drawing of the codes use run 0 of the code of 2 after 15,000 outer steps, with weights rounded to five decimals. It was
chosen before we looked at it.
