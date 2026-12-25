# About the data of the safe RL lesson

## The worlds

The harbour crane and the worlds of the practice tasks are invented, with every number. Nothing here was measured on a real crane, vehicle or
robot. Every random number comes from a generator with a fixed seed.

## What had been seen before the final runs

- **Trials.** While the lesson was planned, small trials of the learners were run on other seeds. They are not shown. The limit for "kept this
  limit" (0.55 knocks, a tenth above 0.5) was set before any learner ran; the share of pallets (92% of the best) was set after the trials.
- **Settings.** Chosen in the world as given, 20 runs per setting on seeds 1000 to 1019. Rule: the most pallets among the settings whose mean exact
  number of knocks, without exploration, is at most 0.5. Where no setting reaches 0.5 (no limit, the poor meter): the most pallets.

  | Learner | Tried | Chosen |
  |---|---|---|
  | fixed charge | charge 1, 1.5, 2, 2.5, 3, 4; actor step 0.1, 0.3, 1, 3, 10 | 2.5 at step 3 |
  | multiplier | alpha_nu 0.05, 0.1, 0.2, 0.4, 0.8, 1.6; the same five steps | 0.8 at step 0.3 |
  | with proportional term | alpha_nu 0.025, 0.1, 0.4 with k_P 1, 2, 4; the same five steps | 0.1 and 2 at step 1 |
  | no limit, both shields | actor step 0.1, 0.3, 1, 3 | step 0.3 |

  Step 10 and alpha_nu 0.025 were added once, by a rule written beforehand, because two first choices stood at the edge of the grid. None of the added
  settings was chosen. The learner with the proportional term was thus tried at 45 settings, the other two at 30.
- **No learner was tuned again** for doubled pay or for the wilder load.
- **The final runs** use new seeds: 2000 to 2099 for the three learners with a question, 2000 to 2019 for the checks whose answer the exact table
  already gives. The questions and a sentence for each possible answer were written down before them. Nothing was changed after them.

## Reading the numbers

`results/runs.json` keeps one line per final run. `pallets` and `cost` are computed exactly from the table for the final policy without exploration;
`cost_exploring` for the same policy with its 3% of random choices; `training_cost` is counted: knocks per shift over all 6,000 training shifts.
The 95% intervals come from resampling runs. They describe the luck of these runs. They do not cover the choice of settings, other worlds, or a real machine.
