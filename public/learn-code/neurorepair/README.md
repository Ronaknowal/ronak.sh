# Neural Development, Injury and Repair as Engineering Constraints

Programs and raw runs of the lesson. NumPy only, one processor thread. Everything here is a
simulation of a toy muscle of 100 motor units: no number is a measurement of a person, an
animal or a nerve. Distances are in mm, times in days, latencies in ms.

    OMP_NUM_THREADS=1 python race.py                  # the race table, exact (instant)
    OMP_NUM_THREADS=1 python trajectories.py          # sixteen single injuries for the second lab (about 2 s)
    OMP_NUM_THREADS=1 python finals.py default 1 10   # the final runs of one setting (about 85 s)
    OMP_NUM_THREADS=1 python judge.py                 # every table of the page, and the success lines

## Which file holds which numbers of the page

| file | what it is | numbers of the page |
|---|---|---|
| `repair_toy.py` | the toy: injuries, day-by-day growth, the readings, balanced accuracy, the race formula | none directly |
| `race.py`, `race.stdout.txt` | the share of cut axons that reconnect, at two acceptance conditions; a check by drawing | the race table and the knob comparison |
| `trajectories.py`, `runs/trajectories.json`, `trajectories.stdout.txt` | sixteen single injuries followed for 240 days, without reading errors | the second lab |
| `finals.py` | the final runs, one setting per call | writes `runs/<setting>.json` |
| `runs/<setting>.json` | for every run and day: each reading's balanced accuracy, the chosen threshold's place in its list, the score split by cut share, and each arm's error on the repaired share | every simulated number of the page |
| `judge.py`, `judge.stdout.txt` | reads `runs/`, prints the tables, judges the success lines | the success lines; the page's data module is built from `judge.summary()` |

## Seeds and settings

Thresholds, fitted curves and the average are chosen on seed 1000 + run; the scores use seed
1500 + run; runs 1 to 10; 2000 injuries per world. Each setting changes one choice of
`repair_toy.DEFAULTS`:

| setting | change |
|---|---|
| default | none |
| psi0_0.5, psi0_0.7 | speed share of a newly arrived fibre 0.5 or 0.7 (default 0.3) |
| taumat_30, taumat_120 | maturation time constant 30 or 120 days (default 60) |
| sample_5, sample_10, sample_40 | motor units sampled for the latency reading (default 20) |
| countsd_0.1, countsd_0.3 | error of the motor-unit count (default 0.20) |
| sproutdelay_1.0 | largest extra delay of a sprouted terminal 1.0 ms (default 0.3) |
| displace | arriving axons may take fibres that sprouts adopted |
| psiinf_0.95 | matured speed share drawn from 0.95 to 1.0 (default 0.7 to 1.0) |

"How much came back by regrowth" is scored at default, displace, psi0_0.5, psi0_0.7 and
psiinf_0.95; the other settings score "has regrowth arrived?" only.
