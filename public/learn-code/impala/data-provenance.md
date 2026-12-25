# About the numbers

There is no outside data. Every number of our own comes from small worlds with known rules, run on a shared computer in one process.

- **The van** with its three stops was made up for this lesson. The two plans were chosen so that the best action at the beach changes from one to the other. Its values are exact. Only the column "spread of a target" is sampled; another set of random draws gave 24.2 instead of 21.3 in its last row.
- **The workers' milliseconds** were made up so that the sums are easy. No machine was timed. `workers.py` plays out who waits for whom. In the rounds the learner's time grows in proportion to the size of the batch.
- **CartPole** is our own program, written from the equations and constants in Gymnasium's documentation. Results from it are not CartPole-v1 results.
- **The published numbers** in sections 8 and 11 were copied from the papers named beside them. We did not check them by experiment.

`runs/` holds one file per group of runs: the settings, the seed, the evaluation return of the untrained network and of every check. `runs-summary.json` is made from them by `report.py` and feeds the drawings on the page.

## What was decided when

1. *Pilots* on other seeds, not kept here. CartPole with lags of 0, 8, 32 and 128: 16 runs a version, step sizes chosen on 6 runs. V-trace scored 90 below no correction at lag 32 (95% interval 29 to 127 below). At lag 8 the three versions scored 282, 285 and 286. The policy step only was 47 above no correction at lag 128 (14 to 73). More poles at once: 12 runs a size.
2. *The plan* of the runs shown on the page was written after the pilots and before the first of these runs: lags 0, 32 and 128 (8 was dropped to spend the runs on fewer questions), five step sizes on seeds 3000 to 3019, final runs on seeds 4000 to 4039, one main question (V-trace minus none at lag 32, 95% interval), 99% intervals for all other differences, the wording for each outcome, and no second repetition.
3. *More poles at once*: the same five step sizes on seeds 5000 to 5009, chosen by the steps to success and then by the mean score; final runs on seeds 6000 to 6019. Success is the first check with an average evaluation return of at least 400. A run without one counts as 204,800 steps, the whole budget.
4. No best step size lay at an end of the list, so the list was not made longer.
5. *The van learning runs*: `van_learning.py` chooses the step size for every version and lag on 100 runs of its own, from 0.2 doubling up to 6.4, and then makes 200 final runs a version. Before, the step sizes were fixed from a pilot program (1.6, and 3.2 for V-trace). Choosing them with the shipped program changed only the policy step only at lags 4 and 16, from 1.6 to 3.2. That version was run again on the same final seeds after its first result was known (lag 4: 0.03 below no correction, 0.01 to 0.04; lag 16: 0.06 below, 0.04 to 0.08).

The networks (two layers of 64 units, one network for the policy and one for the critic), the piece of 10 steps, the discount 0.99 and the other settings of the learner were the same for all versions and were not tuned. The two limits of V-trace are 1, as in the paper, and were not tuned.
"Middle" is the mean of the middle half of the runs. Intervals are bootstrap intervals over runs (10,000 draws).
