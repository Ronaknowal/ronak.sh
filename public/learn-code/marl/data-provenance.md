# About the data of the multi-agent lesson

## The worlds

The rope, the side door, the evening with the props, the two plays and the stage are invented. The table of the dark change is the climbing game of
Claus and Boutilier (1998), and that of the main practice task is their penalty game, both with new names for the acts. Every random number comes from a
generator with a fixed seed. No StarCraft unit, robot or person was measured here. Scores of published methods are quoted from their papers.

## What had been seen before the runs of the four teams

- **First trials.** We chose the size of the stage, the rewards, 128 nights per update and 150 updates after 24 trial runs of an older version of the
  program, with two seeds. That version limited the gradients of actor and critic together. The final version limits each network by itself, so the
  trial runs were not used to choose step sizes.
- **Step sizes.** Three (0.001, 0.003, 0.01) for each of the four arms, seeds 100 to 103, 48 runs. Rule: the highest mean evaluation return at the last
  check. All 48 runs are in `results.json` under `tuning`.
- **Fixed before the first batch:** the arms, 20 seeds per arm (1000 to 1019), the last check as the result, the two main effects as the main questions,
  how the intervals are computed, and the sentence for each possible outcome.
- **The second batch came after the results of the first.** The first batch gave the all-seeing critic a lead whose interval ended close to 0. A review of
  the lesson then trained seeds 2000 to 2019 with the same program and did not find that lead. We ran these seeds again to ship them, so their outcome was
  known before we did. The program, the arms, the step sizes and the summary were not changed. The lesson reports both batches and all 160 runs.
- **Beyond the edges, also after the results.** All four chosen step sizes were at an edge of the three. The next one beyond each edge (0.0003 for separate
  weights, 0.03 for shared ones) was run on the same four seeds, 16 runs, also under `tuning`.
- **Meetings of strangers** (section 11) use the teams of the first batch only.

## Reading the numbers

A run is one training from new starting weights. The intervals come from drawing runs again 10,000 times. They describe the luck of these runs, not
other stages, other sizes or other settings. The two arms with shared weights learn one network from the acts of both hands; the others learn two
networks from half of the acts each. `summary.py` prints everything that the lesson quotes from these runs.
