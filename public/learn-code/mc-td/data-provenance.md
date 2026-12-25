# Where the numbers come from

There is no real data in this lesson. The repair desk and its chances are invented. The long walk, with 19 states, rewards of −1 and +1 at the ends and the error averaged over the first 10 episodes, is Example 7.1 of Sutton and Barto (second edition, 2020 printing). It goes back to the random walk of Sutton (1988). The short walk is the same with 5 states. The courier grid is adapted from the 4 by 3 world of Russell and Norvig, with its own rewards. All job sheets and episodes are drawn by the programs, or written by hand (the eight sheets of `batch_answers.py`). Exact values come from solving the Bellman equation.

**Eight sheets.** An earlier hand-written set had eight failed tests. It made TD exactly right by luck, so it was replaced by the present one with six.

**Learning runs.** Twelve step sizes from 0.01 to 1 were tried for every method on 50 tuning runs (random seeds 1000 to 1049). The step with the least mean error was then used on 200 new runs (seeds 2000 to 2199). All methods saw the same episodes. The long walk and the courier grid had been tried before with other seeds; the short walk had not. No best step lies at an edge of the tried range.

**First visit or every visit.** Added after the runs above, to test why the full return needed such a small step. New episodes: 50 tuning runs (seeds 5000 to 5049) and 200 scored runs (seeds 6000 to 6199), with the same twelve steps and the same rule. The step for each of the three methods was chosen again on these tuning runs. Every result is in `first_visit.json`.

**Step-size schedules.** 200 runs (seeds 4000 to 4199). The constants in `1 / k^0.7` and `10 / (9 + k)` were chosen by hand before an earlier trial and not tuned.

**Cut-off jobs.** 100 runs (seeds 4500 to 4599), jobs beginning at Post or Counter with equal chance, at most 4 steps on a sheet.
