# Where every number comes from

**No data set is used.** Every rate and click is drawn by NumPy's generator from the model in `field.py`,
with the seeds named in `README.md`. The 220 final runs are kept in one file, `runs.json`, keyed by run name.

## Settings chosen for teaching [choice]

- Gauges: 60 (20 and 120 as settings), directions uniform at random round the ring (evenly spaced only in the
  exact spectrum and its simulated check); size factor exp(0.3 z) per gauge, z standard normal.
- Rate: background 0.1 clicks per bin, peak 2 clicks per bin (0.5 and 8 as settings), narrowness 4 (1 and 16);
  bins of 1 s; clicks Poisson given the rate.
- Jet: one turn per 36 bins on average; speed multiplied by 1 + 0.4 u, u a unit AR(1) with coefficient 0.95,
  clipped at 0.1. Part-circle setting: back and forth over 240 degrees, three sweeps per turn's time, constant speed.
- Pressure: exp(0.3 u − 0.045), u a unit AR(1) with coefficient 0.98 (SD 0 and 0.6 in other runs).
- Clogging: each gauge's log rate an independent random walk with steps of SD 0.03 per bin, mean rate 1.
- Experiment A: 3,000 bins, the first 2,000 fit, the last 1,000 scored. The shuffle line uses 20 slid copies
  and their 95th percentile. Held-out gauges uses 4 groups of gauges and 5 contiguous time folds inside the fitting
  bins, kept counts up to 30. Factor analysis uses 5 contiguous folds and up to 20 factors. Smoothing widths
  0.5, 1, 1.5, 2, 3, 4, 6, 8, 12 and 16 bins. Shrink each axis: noise variance the mean count (raw) or 1/4 (square root).
- Experiment B: 6,000 bins, the first 4,000 fit, the last 2,000 scored; Isomap fitted on every second fitting
  bin; the two-nearest-neighbour estimate on 2,000 points.
- Experiment C: as A; 19 slid copies, 9 copies with a random half of the gauges reversed in time.

## Changes made before the final runs

- The list of smoothing widths was extended from 8 to 16 bins before the final seeds were opened, so that no
  setting could choose the end of the list.
- The square-root transform, the largest gap, Isomap at 5 and 20 neighbours, the vector sum beside every picture
  and the reversed copies in experiment C were part of the plan fixed before the final seeds.
- Shrink each axis was planned at design and run once on trial seeds 1 to 10 as a program check; its formula was
  not changed afterwards.
- To keep within the time budget, raw counts run on seeds 2101 to 2110 only; this cut was written before the runs.

## Processor time

The final runs used 71.9 processor minutes (A 45.8, B 14.5, C 11.6). The budget was 55 minutes, raised to 65 during the
runs when the estimate rose; experiment A then cost nearly twice the estimate and the 65 were passed. All runs were
already queued and were completed; nothing was run after them.

## Formulas named but not read

Minka's estimate of the number of components is used through scikit-learn's `PCA(n_components="mle")`; the paper
was not read. The two-nearest-neighbour estimator is written out from its derivation on the page.
