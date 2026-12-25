# About the data of the exploration lesson

## The worlds

The routes, the problem families and the junctions are invented, and so are the worlds of the practice tasks. Their chances are written in the programs, and
every reward is drawn by a random number generator with a fixed seed. They are not measurements of anything.

In a comparison, all rules meet the same luck: the n-th try of an arm in a run gives the same reward whichever rule makes it
(in `changes.py`, the same random number decides pull t of an arm). The differences are taken run by run, and their 95% intervals come
from resampling the runs. They describe the luck of these simulations. They do not say how the rules do on other kinds of problems.

## The digits

`digits_bandit.py` uses the 1,797 images of scikit-learn's `load_digits`, a copy of the test part of the Optical Recognition of
Handwritten Digits dataset by E. Alpaydin and C. Kaynak (1998),
[UCI record](https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits), DOI 10.24432/C50P49, licence CC BY 4.0.
The library brings them along, so nothing is downloaded. We average each 8 × 8 image over 2 × 2 blocks, which gives 16 numbers between 0
and 1. Turning them into a bandit (one guess, then only "right" or "wrong") is ours; it is not how the images were meant to be used.

## What had been seen before the final runs

- We tried the three problem families, the changing routes and the late reports in trial runs with other seeds, and wrote the lists of settings
  afterwards. The lists were not altered after the final runs.
- The digits have no fresh part. 898 images choose the settings, 899 score them. Those 899 had been scored once in a trial run, with LinUCB
  at 1, ε at 0.2, linear Thompson sampling at 0.25, and the learner that is told every label. None of these was altered because of that
  score. The shrinking ε and the learner that never looks at the picture were added after it was known. Letting the halves change places
  checks whether the result hangs on the split. It is not new evidence.
- In `delays.py` we first measured the share of a batch that goes to one route over all batches. It was high for every rule, because all of
  them end up on the best route. We then measured the second batch only, the first one that is chosen with reports in hand. The regrets are the same.
- The c = 10 of the shrinking ε in `close_up.py` was picked by hand.
