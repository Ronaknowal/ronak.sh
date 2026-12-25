# About the data of the hierarchical RL lesson

## The worlds

The four fields, the stream with the plank, the handler's notebook and the worlds of the practice tasks are invented. Every random number comes
from a generator with a fixed seed. Nothing here is a measurement of a real dog or robot. Results of published agents are described from their
papers; the lesson names the ones we read in part.

## What had been seen before the final runs

- Trial runs on other seeds (1 to 30, 1001 to 1030) and a reviewer's runs with their own code had shown the direction of the main results. The
  plan, with one sentence for each possible outcome, was then written down. The final runs use new seeds: 9001 to 9100 for `whistles.py`,
  9201 to 9230 for `goals.py`, 9401 to 9500 for `plank.py`. No learning program, setting or result was changed after them.
- One check in `test_hierarchical_rl.py` was changed after the final runs. It asked that all of five dogs with 4 later goals take the plank, which
  is likely (92 of 100) but not certain. It now asks that the learned value of the plank lie between 0.75 and 0.87 with later goals and between 0.4
  and 0.6 with random ones. That tells the biased value from the honest one; it would also pass with 3 later goals.
- Added after a review of the finished lesson, with the direction already known from the reviewer's own runs: `goal_order.py` (seeds 9301 to 9310),
  and in `whistle_tables.py` the comparison of backward replay with whistle values, the slowest 10% of the runs, and the exact intervals of the
  counts. These last ones use the saved runs.
- Two comparisons of the first plan were dropped before the final runs, because their result was certain beforehand: looking inside the options
  while the dog makes its own steps (it can never change the moves, see `look_inside.py`), and repeating an update five times with step size 1.
- `option_critic_exact.py` had been tried with the same three starting tables. It is an example, not a test.

## Tuning

The share of random choices was chosen for every arm on seeds 2001 to 2030 (`whistles.py`) and 2101 to 2110 (`goals.py`). Rule: fewest runs not
solved, then the smallest median, then the smaller share. For `goals.py`: the largest median share of pairs that arrive after 20,000 steps
(all goals: 5,000), then the smaller share.

Median steps / runs not solved, of 30:

| Goal, arm | 0.1 | 0.3 | 0.6 | 0.8 | 1.0 | chosen |
|---|---|---|---|---|---|---|
| trough, moves | 23,675 / 3 | 23,100 / 3 | 20,575 / 3 | 18,400 / 1 | 15,500 / 0 | 1.0 |
| trough, moves, replay | 5,575 / 9 | 3,625 / 6 | 2,825 / 6 | 2,775 / 0 | 6,675 / 0 | 0.8 |
| trough, gates | 45,150 / 12 | 8,050 / 0 | 5,500 / 0 | 5,950 / 0 | 6,375 / 0 | 0.6 |
| trough, gates, replay | 4,350 / 0 | 2,850 / 0 | 1,875 / 0 | 1,825 / 0 | 1,975 / 0 | 0.8 |
| trough, gates, whole | 21,625 / 2 | 5,400 / 0 | 4,000 / 0 | 4,900 / 0 | 5,475 / 0 | 0.6 |
| trough, keep | 20,125 / 0 | 12,075 / 0 | 11,600 / 0 | 10,775 / 0 | 11,000 / 0 | 0.8 |
| trough, corners | 60,050 / 30 | 60,050 / 30 | 60,050 / 30 | 60,050 / 30 | 60,050 / 30 | 0.1 |
| gate, moves | 7,675 / 0 | 7,625 / 0 | 7,675 / 0 | 5,775 / 0 | 5,100 / 0 | 1.0 |
| gate, moves, replay | 1,175 / 4 | 1,375 / 2 | 1,000 / 2 | 975 / 0 | 1,300 / 0 | 0.8 |
| gate, gates | 825 / 0 | 875 / 0 | 1,000 / 0 | 950 / 0 | 975 / 0 | 0.1 |
| gate, gates, replay | 100 / 0 | 100 / 0 | 100 / 0 | 100 / 0 | 100 / 0 | 0.1 |
| gate, gates, whole | 150 / 0 | 150 / 0 | 150 / 0 | 150 / 0 | 200 / 0 | 0.1 |
| gate, keep | 14,050 / 0 | 10,700 / 0 | 9,625 / 0 | 8,950 / 0 | 9,675 / 0 | 0.8 |
| gate, corners | 60,050 / 30 | 60,050 / 30 | 60,050 / 30 | 60,050 / 30 | 60,050 / 30 | 0.1 |

| Goals arm, median share at 20,000 steps (all: 5,000) | 0.1 | 0.5 | 1.0 | chosen |
|---|---|---|---|---|
| own | 0.0413 | 0.0374 | 0.0447 | 1.0 |
| older | 0.0410 | 0.0428 | 0.0437 | 1.0 |
| random | 0.1370 | 0.1402 | 0.1451 | 1.0 |
| later | 0.3098 | 0.3131 | 0.3170 | 1.0 |
| all | 0.9961 | 0.9975 | 0.9998 | 1.0 |

Where 1.0 was chosen no larger share exists. Such a learner never uses what it has learned to choose its steps. Where every value gave the same result, the rule took the smallest.
For the far corners no run was solved at any share, so nothing was tuned there.

`goal_order.py` was run twice. After the first run we changed how it draws the rows with later goals, so that they match the rows from older walks in `goals.py`. The medians printed for all six arms stayed the same. Only the second run is kept here.
