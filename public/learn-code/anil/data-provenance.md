# About the data of the ANIL and Meta-SGD lesson

## The worlds

The pools, the thermometer and the factories are invented. A pool of the experiment is one day: hours 0 to 10 after 9:00, swimmers in tens, exact, fractions allowed.

- **Same clock:** a bell at 12:00 with height p and one at 16:00 with height r, both even in [0.5, 6], each 0.6 hours wide.
- **Own clock:** a bell with height p, even in [2, 4], and one of 0.6 p four hours later; the whole day slides by an even shift in [-3, 3] hours.

Scores of published methods are quoted from their papers and were not measured here.

## Pools and seeds

| What | Seeds |
|---|---|
| Past pools of a training run | 25 new ones in each of 4,000 outer steps, five counts to adapt and ten to judge, the same for every arm of a run |
| Runs that choose settings, and the check with 8,000 outer steps | 100 to 102 |
| Final runs | 0 to 9 |
| 600 validation pools, for every choice | 5201 |
| 600 test pools, for the result | 5202 |

The learned curves and the average day saw 100,000 past pools with the same number of counts (15), in another version 500. The number of curves (1 to 15) and the pull (0.00001 to 1) were chosen on the
validation pools. With 100,000 past pools the smallest pull was chosen in all ten draws on the same clock and in nine on the own clock, and 15 curves in
three draws on the same clock. These are ends of the lists, and we did not widen them: a longer list could only help the rival that already wins.

## What was tried

- **First step sizes**, the same list for each of the six arms that take steps: 0.01, 0.03, 0.1, 0.3. Three best values lay at the end of the list, so 0.003 was added for all arms before any final run.
- **Head solved exactly:** first pull 0.01, 0.1, 1, 10, then for the same reason 0.001, 100 and 1000. The pull is learned from there.
- **Stretch:** after training all steps of an arm are multiplied by one factor from 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, chosen for one and for ten steps. The solved head has the same list for its pull.
- **Not searched:** the outer step size (Adam, 0.003 for all), the size of the network, the number of inner steps in training (one).
- **Not run:** moving only the body; Meta-SGD, or the head alone, with steps kept above zero.

All trials are printed in `choose.stdout.txt`; the numbers are in `settings_*.json` and `settings2_*.json`, the choices in `settings.json`.

## What had been seen before the final runs

- Trials on other pools came before the plan. A first world, price curves with bends that move, showed no difference between MAML and ANIL (0.470 and 0.496, three runs) and was dropped: three fixed curves described nearly all of it. The own clock was then built so that a few fixed curves cannot.
- The plan (arms, search, rule of choice, main numbers) was fixed before the runs that chose the settings.
- The test pools were opened by `least_squares.py` and then once by `score_pools.py final`. No setting was changed afterwards.
- The check with 8,000 outer steps was made after the final result, on the validation pools. It changed no result.

## Reading the numbers

The error is the mean squared miss at 101 places of the day. A pool with an error above 25 counts as 25; the number of such cases is printed by `results.py`. An interval over runs describes the luck of training, an interval over pools the luck of these 600 pools. Neither covers the choice of settings, another network or another family of tasks. The similarity is linear CKA between the last features before and after the step, at 101 hours.
