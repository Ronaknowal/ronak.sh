# About the data of the reward shaping lesson

## The worlds

The house, the hall, the sofa and the ladder, the dials and the worlds of the practice tasks are invented. Every random number comes from a
generator with a fixed seed. Nothing here is a measurement of a real robot or of an Atari game. Scores of published agents are quoted from their papers.

## What had been seen before the final runs

- **Random actions and length.** The first trial with networks had no random actions. We stopped it when the tables showed that a paid bonus
  with a zero start traps a greedy robot. The second, with 10% random actions and 10,000 steps, almost never found the ring. We then set 30%
  random actions, 20,000 steps and bonus size 0.1 for every arm of `curiosity.py`. The tables were tried with several bonus sizes in the
  trials, the networks with one. So do not compare the two families by their steps to the ring.
- **Learning rates.** Chosen without a television, 10 runs per setting. Rule: the most runs that find the ring; if fewer than 5 of 10 find it
  at every rate, the most cells seen. We extended the range whenever the best rate stood at its edge.

  | Bonus | 0.0001 | 0.0003 | 0.001 | 0.003 | 0.01 | Chosen |
  |---|---|---|---|---|---|---|
  | RND, runs that found the ring | | 5 | 9 | 10 | 8 | 0.003 |
  | ICM, runs (cells seen) | 1 (41) | 3 (44) | 0 (39) | 1 (42) | | 0.0003 |
  | forward guess, runs (cells seen) | | 1 (46) | 4 (49) | 3 (51) | 1 (46) | 0.003 |

- **The rule by cells seen** was added after a first look at the ICM trials, before the final runs.
- **The final runs** use new seeds: 5101 for the tables, 9101 for the networks. Nothing was changed after them.
- **ICM with features trained beforehand.** We had seen in a separate trial, inside the television room only, that features drop random pictures
  after many updates. The two doses and the limit for an "escape" (an interval wholly below 25%) were written down before the runs in the house.
- **The tables** were tried with bonus sizes from 0.001 to 3 in the trials; the final table shows 0.1.
- **scaling.py** with its default seeds (100 to 109) is the first trial itself. After a check of the lesson had found the same on five
  other seeds, we ran it once on seeds 300 to 309 without changing anything: `scaling-new-seeds.stdout.txt`.

## Reading the numbers

The 20 runs of an arm are independent tables and networks. The 95% intervals come from resampling runs. They describe the luck of these
runs, not how the methods do in other worlds. Without a bonus the television changes nothing for the robot; the arms "no television", "fresh pictures"
and "a remote" are then even the same runs, and "few pictures" differs only by its random numbers.
