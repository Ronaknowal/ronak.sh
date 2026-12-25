# About the data of the IQL lesson

## The worlds

The press house, the autumn fair, the barrel, the sail cart and the worlds of the practice tasks are invented. Every notebook comes from a
generator with a fixed seed. Nothing here is a measurement of a real press house or of a real robot. Scores of published methods are quoted from their papers.

The barrel was built for its question. The three fairs are there so that luck can hurt, and "store" is not the commonest action, so that a clone cannot win by itself.

## What had been seen before the final runs

- **Pilots.** All methods had been tried on 40 other notebooks per size (seeds 100 to 139), with an older generator. They showed that IQL needs a level near 1 for
  this join, and that allowed actions do as well or better. The six settings of each method were narrowed with these pilots.
- **Settings.** Chosen for each method and size on notebooks 200 to 299: the most notebooks joined, then the higher mean value, then the first in the list.
  A winner at the edge of its list got one further value beyond the edge. Every trial is in `results/tune-*.json`.
- **True values.** This choice used the exact values of the world. A real user of a notebook does not have them.
- **Final notebooks** have seeds 1000 to 1099. The plan, with the size of a difference that counts and the sentences allowed for each outcome, was written before them.
- **All settings, none chosen.** `results/dial-*.json` holds IQL at eight levels and five sharpnesses on the final notebooks. Nothing was picked from it.
- **More notebooks.** `more_notebooks.py` was added after all results above were known. It compares IQL (level 0.999, sharpness 1) with the gate (20%) on seeds
  20000, 30000 and 40000 onwards, 300 each. A reader of the lesson had run the first batch before; the second was planned, and the third was drawn while we
  checked an unexpectedly high count of the gate. All three are shown and none is pooled. At 100 barrels sharpness 1 is not the setting that the practice notebooks chose.
- **Networks.** The number of updates (3,000) was set on seeds 100 to 102 by asking only whether V in month 0 still moves in one direction.
- **Sail cart.** The settings were chosen on seeds 200 to 219 by the median score. Final notebooks: seeds 3000 to 3019.

## Reading the numbers

A notebook is one unit. Intervals for counts are exact binomial intervals; those for values and differences come from resampling notebooks. They describe the luck of
these notebooks. They do not cover the choice of settings, nor how the methods do in other worlds.
