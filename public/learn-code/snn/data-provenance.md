# Where each number comes from

All data are made up by `snnlib.make_world`; nothing was measured or downloaded.

| numbers on the page | made by | saved in |
|---|---|---|
| test accuracies, means, 95 % t intervals, paired differences, lines L1–L10 | `finals.py`, `judge.py` | `judge.stdout.txt` |
| the SNN and the twin at dt 0.5 ms | `finals.py nets spike`, `finals.py nets twin` | `judge.stdout.txt` (differences) |
| the clipped-world table (world 3001) | `finals.py clipped` | the lesson's saved runs |
| chosen settings, every score along every list, the steepness sweep | `settings.py`, `choose.py` | `choose.stdout.txt` |
| gradient agreement with PyTorch | `library_route.py` | `library_route.stdout.txt` |
| coincidence cell, postsynaptic potential, exact case, conversion, per-bin firing | `demos.py` | `demos.stdout.txt`, `demos.json` |
| weights of world 3001, hidden spikes, the twenty trials of the inside lab, operation counts | `finals.py nets spike / twin` | the lesson's saved runs |
| the 16 % smaller voltage area at dt 0.5 ms | arithmetic on the page: τ_m(1 − e^(−dt/τ_m))/(1 − e^(−dt/τ_syn)) at τ_syn 1, τ_m 5 ms | — |
| the clipped world's .63 in the opening section | a design pilot on another world (10 ms bins) | not shipped |

Seeds: final worlds 3001–3010 (training trials seed w, test trials seed w + 500), settings worlds
3091 and 3092 (validation trials seed w + 50); network starts use the world's seed.

Precision: training ran in single precision (float32); the gradient check runs in double precision.
Processor time: the saved runs record their own (`cpu_s`); in all, about 68 to 72 processor minutes
were used against a limit of 60, with 3 more minutes allowed after it for the gradient check and the
clipped-world control row. That total includes about 14 to 18 minutes of settings runs that were
stopped before the voltage update was changed to the exact step and whose results were not used; their
time was not logged, so that figure is an estimate from how long they ran.
