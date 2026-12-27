# Where each number comes from

All task data are made up by `snnlib.make_world`; nothing was measured or downloaded. No chip was
run: chip numbers are a simulation (`chiplib.py`) or arithmetic on published constants (`energy.py`).

| numbers on the page | made by | saved in |
|---|---|---|
| test accuracies of every rounding arm, means, 95 % t intervals, paired differences, the lines | `finals.py`, `judge.py` | `judge.stdout.txt` |
| the trained networks (the SNN lesson's ten final networks, retrained with its program and settings) | `finals.py nets spike`, `finals.py nets twin` | the lesson's saved runs |
| chosen settings, every score along every list (clip fractions, fine-tuning, on-chip step sizes) | `settings.py`, `choose.py` | `choose.stdout.txt` |
| ODIN operating points, the keyword-spotting ratios under three boundaries, one trial's three bills, the crossover activity | `energy.py` | `energy.stdout.txt` |
| Lab A and Lab B | the same formulas, computed in the page | — |
| practice 4's solution (device spread) | `practice_spread.py` | `practice_spread.stdout.txt` |
| the frozen-leak trace | arithmetic on the page: a 12-bit decay fraction for τ<sub>m</sub> = 5 ms applied to a voltage of 6 units | — |

Published constants used: ODIN's power model and its measured constants (Frenkel and colleagues 2019,
Fig. 8b, at 0.55 V and 24 °C); the keyword-spotting table (Blouw and colleagues 2019, Table 1); per-operation
energies at 45 nm (Horowitz, as quoted by Lemaire and colleagues 2022 and by Sze and colleagues 2017).

Seeds: final worlds 3001–3010 (training trials seed w, test trials seed w + 500), the SNN lesson's own;
settings worlds 3491 and 3492 (validation trials seed w + 50); network starts use the world's seed.

Precision: training ran in single precision (float32) as in the SNN lesson; the chip model runs in
integers held in double precision.

Processor time: the plan allowed 45 processor minutes with a stop to ask at 36; between about 31 and 38
were used, depending on the stopped run below. One final training run was stopped by a time limit that
also counted the time the run spent waiting in the queue; its processor time was not logged and is
counted here at up to 6.2 minutes, the length of a full run. Counting it in full, the projection passed
36, so the stop to ask was used (the projection then was about 39 minutes); the work went on with
fine-tuning at 2 bits dropped at that point (every settings-world score at 2 bits was at chance,
0.4955). Cuts written before the final runs and applied: the non-spiking twin on five worlds
(3001–3005) instead of ten, stochastic rounding on three seeds per world instead of five. The saved
runs record their own processor time (`cpu_s`). After the final runs: practice 4's solution
(`practice_spread.py`, 24 s), and a rerun of `choose.py` (to flag list ends of the largest weight;
every choice unchanged) and of `judge.py` (to print off-chip training against the rounded on-chip
arms), a few seconds each.

Choices at the end of their list, as searched (from `choose.stdout.txt`): the float on-chip step size
(0.0003) and its largest weight (0.5); the largest weight of five rounded on-chip arms (nearest at 6
and 3 bits, stochastic at 8, 6 and 3 bits); the off-chip C (0.01); fine-tuning's rate at 3 bits
(0.001).
