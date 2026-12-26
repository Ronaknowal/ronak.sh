# Where every number of the claw-machine lesson comes from

All programs need NumPy and SciPy, run on one thread, and write into `runs/`.

## The machine and its history

The machine is invented (`claw.py`). Its form was changed four times on tuning seeds before any
final seed was opened; each change is kept here because a change made after seeing a failure is
part of the result.

1. Sharp pictures, three bands of 20 pixels, a harder-swinging cord, 14 steps, grain 0.01. The
   learned descriptions planned badly at every size (size 3: miss 1.12 against 0.245 for the
   hand-made pair; sizes 4 to 16: 2.2 to 7.8); a straight line on the pixels was worse than not
   playing (8.98 against 5.07).
2. The same pictures 24 pixels wide, the cord of the present machine, 20 steps. Size 3: 0.99;
   sizes 4 to 8: 1.67 to 2.36; the claw's offset was never readable (0.02). This form returns
   as the sharp-picture control (`sharp.py`, final seeds 9101 to 9103).
3. Sixteen cells with two chains of lamps, grain 0.01: too grainy to read the claw (hand-made 0.46).
4. Twelve cells with a chain of lamps that had two real directions. The objective's best
   description could not be found reliably by local search, and in the calm hall the best
   three-number description was blind too; withdrawn.
5. **The present machine:** twelve cells, one lamp whose brightness wanders (one real direction),
   grain 0.0005, three real directions after whitening, main size 2.

## Settings, all fixed before the final seeds

- Timer 20; recorded play 400 + 200 plays of 30 steps with random pushes held 1 to 5 steps.
- Halls: gust spread 0 (calm) and 0.08 (draughty).
- Lamp wander per step: 0.008 (between, the main machine); 0.002 (below) and 0.03 (above) as controls.
- Search: 64 tries, 3 rounds, 8 kept, first spread 0.6, re-planned every step, the same random
  numbers for every arm. Larger search for the true simulator on seeds 9101 to 9103: 256 tries,
  5 rounds, 32 kept.
- Exhaustive search over the dropped direction: 1 degree grid of the half sphere, then the one
  polish routine (BFGS) from the 20 best grid points at least 10 degrees apart. Size 1 and the
  encoder chosen without the push: 2 degree grid, 6 points. Local search: 20 random directions per
  seed and hall with the same polish.
- Raw readings: ridge chosen by the forecast error ten steps ahead from
  {0, 1e-12, 1e-10, 1e-8, 1e-6, 1e-4}; every error is saved in each run file.
- Push-towards reflex: gain 0.2 (chosen on tuning seeds from 0.1, 0.2, 0.4, 0.8).
- Tuned reflex: 1,000 random settings in [0, 8], [0, 25], [-6, 6], [-15, 5], then Nelder-Mead, on
  300 plays scored on the real machine per tuning seed and hall; the final dials are the medians
  over seeds 901 to 904 (`runs/reflex.json`, `runs/tune_reflex.stdout.txt`). Every polished dial
  lay inside the ranges.
- Grab: miss under 0.75. Intervals: mean of the paired differences over the ten final seeds
  plus or minus t(0.975, 9) s / sqrt(10); counts with Wilson intervals.

## Seeds and files

- Tuning seeds 901 to 904: `runs/gate.json` (the test before the finals, 24 of 24 runs passed),
  `runs/reflex.json`, `runs/run_901_draught_between.json` (the timed run).
- Final seeds 9101 to 9110, both halls: `runs/run_<seed>_<hall>_between.json`, with every play's
  miss for every arm; logs `runs/finals_*.log`.
- Placements, pull-back and the practice with grainier claw cells: `runs/extras.json`, `runs/extras.log`.
- Lab 1 (every choice of numbers read from the cells, seed 9101, 100 plays): `runs/subsets.json`.
- Sharp-picture control: `runs/sharp.json`, `runs/sharp_*.log`.
- `report.py` prints every line written down before the finals (`runs/report.stdout.txt`);
  `make_results.py` writes the page's data file; `check_claims.py` recomputes every number on
  the page from the runs and fails if one differs; `test_claw.py` checks the machine.

## What was written down beforehand and how it came out

| Line | Result |
|---|---|
| Gate on tuning seeds | passed, 24 of 24 |
| L0 encoder tests and controls | passed (20 of 20 runs; true simulator 0.028 above the floor; untouched at least 5.21) |
| L1 the objective's best is blind in the draught | passed (+0.581 median; claw readout 0.0099) |
| L1b local search, no line | draught 82 of 200, calm 68 of 200 starts without the claw; +0.070 [+0.028, +0.112] |
| L2 the hall decides | passed (+0.668 [+0.487, +0.849]) |
| L2b the placement decides | passed (above: 10 of 10 keep the claw; below: 0 of 10) |
| L3 the account | **failed**: medians within 0.05, but the paired difference does not hold 0 (+0.013 [+0.012, +0.015] last promise; +0.011 [+0.007, +0.015] first) |
| L4 rivals, no line | every interval in `runs/report.stdout.txt` |
| L4c the reason for size 2 against size 1 | passed |

## Cut, and why

Processor time for this lesson was limited to 30 minutes. Used: about 451 s at the first design,
337 s at its repair, then the gate 116.7, reflex 10.1, timed run 22.8, finals 508.1, extras 94.3,
Lab 1 5.5, sharp-picture control 57.9, report, tests and checks a few seconds: about 27 minutes
in all. Cut before running: a second timer. Cut after the finals: the lab grid of five draughts
(the lab shows the two halls instead). The sharp-picture control was run at sizes 2 to 4 with 4
local starts each and 100 plays.

Lab 3 (energy maps) was planned and not built. The sharp-picture control was planned with 20
starts at sizes 2 to 6 (cap 90 s). Run in the draught only: raw readings scaled, size 2 with the
lamp row cut, in the cells' units and with the goal photographed at the drop. `gate.py` gained an
optional grain setting after the gate (default unchanged, used for practice 6); the larger
search's random numbers are made one step at a time (no number changes). A table of the exact
calm machine from the design stage is not printed: its numbers are not in this folder.
