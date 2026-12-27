# Data provenance

**No outside data.** Every series, count and trial on the page is simulated by the programs in this
folder; nothing was downloaded. Settings are choices of ours, written in each program's header.

## Seeds

- F1: seed 20100 + run (runs 1 to 20); the same seed for inner coupling 0 and .25, so the worlds differ
  only in that coupling. Extras (pupil reliability .2 and .8, 1,200 trials) at 80 cells, coupling .25.
- F2: weights calibrated on seed 20201 to a correlation of .50; finals seeds 20202 to 20221.
- F3: seeds 20301 to 20320 (2,000 trials each); true total effects from 1,000,000 trials at seed 20399;
  residual-confounding check seeds 20351 to 20370 (20,000 samples each).
- F4: seed 20400 + 10 × row + block (10 blocks of 100 sets of six sessions); rows in `f4_drift.py`.
- Drawings and lab 4: `figure_data.py` (collider grid seed 20398; examples and session grids from F4's
  first block of each row).

## What each arm was given, and what was tried

- F1 arms: running split (two means per grating, no search); pupil, camera readings, straight-line fit on
  the true states (ridge, one strength per arm and outer fold, chosen on the last fifth of the training
  trials from 10⁻³, 10⁻², 10⁻¹, 1, 10, 10², 10³, 10⁴, 10⁵); population total (least squares, one slope per
  cell); peer reading and camera + peers (ridge, same list and rule); limit (true expected count, no fit).
  Counts of the chosen strengths are in `make_results.py`'s output (`F1.alphas`). The largest strength was
  never chosen; the smallest equals the unpenalized fit for few columns.
- The peer reading uses the leave-one-column identity of ridge regression; `f1_readings.py check` compares
  it with one regression per cell (largest difference 8.4 × 10⁻¹⁵ on run 1, 20 cells).
- F3 arms: least squares with an intercept; the regressors are named in `f3_regress_out.py`.
- F4 tests: as described in `f4_drift.py`; no setting was searched.

## Pilots

Design pilots (seeds 1 to 61) are not in this folder; no pilot number is printed on the page.
The pilot decoder study (calm-trained decoder on aroused trials) was dropped before the finals.

## Processor time

Summed in `runs/budget.txt`: about 239 processor seconds for the finals, checks and timing runs.
