# Where the numbers come from

## The worlds

The two camps and their three posts are invented. The rule is a small Colonel Blotto game. The bowls of `pbt.py` are invented too; the toy at its end
follows the example in the paper on population-based training. Every random number comes from a generator with a fixed seed. No game between people
was measured. Numbers of published systems are quoted from their papers, with their conditions.

## What had been seen before the final runs of section 8

- **First trials.** 20 seeds an arm. Learners that carried their weights on began from a random plan, the others from the even draw, and the two
  groups were tuned on different step sizes. In those trials a pool of old opponents seemed to make carried learners worse.
- **A reviewer's trials** with 20 other seeds, an even start and smaller steps did not show this.
- **So the start, the step sizes and the six arms were chosen after results had been seen.** The final runs use new seeds.
- **Tuning.** Eight steps from 0.01 to 30 for each of the six arms, seeds 200 to 219. The step 0.01 was added for all arms because two arms had
  chosen 0.03, the smallest one of the first seven. Rule: lowest mean gap of the average self at the end.
- **Fixed before the final runs:** the arms, 100 seeds an arm (1000 to 1099), the exact gap of the average self after 100 generations as the result,
  0.15 as success, how the intervals are computed, and a sentence for each possible outcome.

## The bowls

The bowl of the text (curvatures 1 and 0.1, noise 1) was named before the runs; the other three are printed as well. First trials without the arms
that copy without changing had been seen. The one fixed step of two arms was chosen from eight values on another seed. The steps spent on that choice
are not counted in the 1,600 steps of those arms.

**Added after the final runs.** The 95% intervals of `pbt.py` were planned for one comparison only, population-based training against copying with one step.
The other six ("medians, ... minus ...") were added after the results had been seen, three by the author and three after an independent review. The runs did
not change. The three rules for ties in `fictitious_play.py`, the other solver settings in `psro.py` and the exact intervals of all counts were
added after that review as well.

## Reading the numbers

A run is one whole training from its first self to its last. The intervals come from drawing runs again 10,000 times. They describe the luck of these
runs, not other games, networks or settings.
