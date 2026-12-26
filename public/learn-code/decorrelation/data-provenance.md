# Where the numbers come from

- **Pictures.** All suitcases are drawn by `cases.py` from a number. No photograph, data set or trained weight was downloaded. Offices 110 and 111 were used to choose settings, 1000 to 1009 for the reported numbers.
- **`ssl_eval.py`** is the measuring program of the lesson on views and representation evaluation, copied without a change.
- **`exact.json`** is written by `exact.py`, **`chosen.json`**, **`results.json`** and **`answers.npz`** by `score.py`. `answers.npz` holds, for every office, every row and every asked photograph, in how many of the 20 draws of labels the answer was right.
- **Published numbers** on the page come from the papers in its reference list, not from these programs.
- Most networks were trained on one graphics card (NVIDIA GeForce RTX 2060). These were trained on a processor instead: 36 networks of the wider search (office 111, cases moving up to 3 pixels), all networks of `trainings.py width` and `batch`, and some of `checks` and `labels-final`. Card and processor differ in the last digits, so a repeated run gives nearly, not exactly, the same table.

## Settings tried

Every loss, for each kind of unit, with cases moving up to 1.5 pixels; VICReg and Barlow Twins with ReLU units also with 3 pixels: step size .0001, .0003, .001, .003, .01, times

| Loss | second setting |
|---|---|
| agreement; Barlow diagonal; Barlow without its diagonal | weight decay 0, 1e-5, 1e-4, 1e-3, 1e-2 |
| agreement + covariance; variance + covariance | covariance weight .04, .2, 1, 5, 25, 125 |
| agreement + variance | variance weight, same six values |
| VICReg | covariance weight, same six values; agreement and variance weights 1 |
| Barlow Twins | weight of the rest .00125, .005, .02, .05, .2, .8 |
| InfoNCE | temperature .02, .05, .1, .3, 1, 3 |

Where the decay was not searched it is 1e-4. PCA: 12 numbers of directions from 4 to 192. Linear CCA: ridge .001, .01, .1, 1 times 4, 6, 8, 12, 16, 32 directions. Training on labels: step size .0003, .001, .003 times 150, 300, 600, 1200 steps. The hand-made measurements and the pixels have no setting. Every single score of the two choosing offices is in `tuning-110.json` and `tuning-111.json` (unit and movement, loss or rival, setting: score), their means over the two offices in `chosen.stdout.txt`, the chosen settings in `chosen.json`.

Still at an edge after the wider search: agreement, agreement + covariance, agreement + variance and Barlow without its diagonal (step size .01), variance + covariance (weight 125); with leaky units also agreement + variance (weight 125). Among the rivals: training on labels (.003 and 1200 steps, both at the edge, both movements) and linear CCA at 1.5 pixels (ridge 1). These two were not searched further.

## Written down before offices 1000 to 1009 were opened (ReLU units unless named)

| Expected | Found |
|---|---|
| agreement alone, and with covariance: spread of z below .001 in at least 9 of 10 offices, with both kinds of units | 10 of 10 each time |
| agreement alone against untrained, on h: below 0 with ReLU; not below -.05 with leaky units | -.028 (-.051 to -.005); +.046 (.042 to .051), a gain we had not expected |
| agreement + variance: fewer than 3 directions of z in at least 9 of 10; more than .05 below VICReg; above untrained | 10 of 10; .145 below (.127 to .162); +.062 (.047 to .077) |
| variance + covariance: more directions of z than VICReg in at least 9 of 10 and a lower score, else "as many directions, worse score" | **8 of 10**, so the second wording; .156 lower (.148 to .165) |
| Barlow diagonal alone: 2 to 10 directions of z in at least 9 of 10 | 10 of 10 |
| best strictness between 1 and 10 at every width | 3, 1, 3 |
| weight .5: 512 boxes below 8 boxes | -.278 (-.301 to -.255) |
| 32 boxes at strictness 255 below untrained | -.070 (-.085 to -.055) |
| strictness 3: 512 minus 32 boxes within -.05 to .05 | +.012 (.006 to .019): within, but not 0 |
| moving further costs linear CCA more than VICReg | .072 more (.064 to .081) |
| the hand-made measurements win at both movements | yes |

Changed before those offices were opened: two choosing offices instead of three and no width of 128 (computing time); more settings for linear CCA (its best had been at an edge).
