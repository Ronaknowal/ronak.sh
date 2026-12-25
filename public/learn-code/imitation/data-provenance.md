# Where the numbers of the imitation lesson come from

## The worlds

The mountain path, the falling stones, the routes and the worlds of the practice tasks are invented. Every random number comes from a
generator with a fixed seed. Nothing here is a measurement of a person or a real robot. The porter plays the best policy of the invented path.

## What had been seen before the final runs

- **Trials.** Copies and DAgger were tried on seeds 0 to 119, and GAIL on a few of them. The number to reach, 5 points, was chosen after
  these trials. For the nearest place and for GAIL with 100 answers the trials had shown that fewer than 5 points were left, so there we
  report the interval and the share of failed walks removed.
- **The rule "commonest move".** The trials had used the fixed move "ahead" for places without notes. On 20 used seeds the two rules gave
  the same copy in all 20 runs, and the same DAgger result in 14.
- **GAIL's setting.** Step 0.1 and 0.3, each with the floors 0.0001, 0.001 and 0.01 for the judge, on seeds 200 to 209, with the difference
  of logs and the end as a place. Mean chance of the hut over 25 and 100 answers:

  | Step | floor 0.0001 | floor 0.001 | floor 0.01 |
  |---|---|---|---|
  | 0.03 | | 0.9863 | |
  | 0.1 | 0.9791 | 0.9856 | 0.9813 |
  | 0.3 | 0.8850 | 0.8814 | 0.8805 |

  The best step stood at the edge, so we added one more, 0.03, and took it. It is the smallest that we tried. It was not chosen for the other
  two kinds of pay, so the three are not ranked.

## The final runs

| Name in `runs/` | What | Seeds |
|---|---|---|
| `answers` | copy and DAgger, two rules, 25 to 800 answers | 1000 to 1199 |
| `calm` | one calm walk, then questions on the wet path | 1000 to 1199 |
| `gail` | GAIL and both copies on the same notes, 25 and 100 answers | 1000 to 1049 |
| `ends` | three kinds of pay, the end as a place or worth 0 | 1000 to 1049 |
| `walks` | 10, 100 and 600 walks a round, the end worth 0 | 1000 to 1009 |
| `nofall` | GAIL again on the sets with 100 answers in which the porter falls, without the whole walk that falls | the 7 such seeds of 1000 to 1049 |

`nofall` was planned after the results of `gail` had been seen, to find out why 100 answers ended below 25. Everything else was planned before.

No run was left out. Intervals are 95% bootstrap intervals over runs. They speak about other sets of notes from this path, not about other worlds.
