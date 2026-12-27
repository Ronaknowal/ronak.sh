# Neural Interface Materials, Mechanics and Foreign-Body Response

Programs and raw outputs of the lesson. NumPy (and SciPy for the t quantile), one processor
thread. Nothing here is a measurement of a probe, an electrode, an animal or a person: the
mechanics are exact solutions of a simple model, the readings a simulation with chosen values.

    OMP_NUM_THREADS=1 python bend.py                       # every mechanics table (about 1 s)
    OMP_NUM_THREADS=1 python readings.py lab               # spectra for the lab and the drawing (instant)
    OMP_NUM_THREADS=1 python readings.py default 1 10      # the final runs of one setting (about 25 s)
    OMP_NUM_THREADS=1 python judge.py                      # every readings table and the success lines

## Which file holds which numbers of the page

| file | what it is | numbers of the page |
|---|---|---|
| `bend.py`, `bend.stdout.txt`, `runs/bend.json` | the tethered shank on an elastic bed, solved exactly; tip stiffness; buckling | the slip table, the design tables at both brain moduli, M1 to M4 |
| `readings.py` | the simulated electrodes, the readings, balanced accuracy; `lab` writes `runs/lab.json` | none directly |
| `runs/<setting>.json` | for every run and check day: each reading's balanced accuracy, the chosen threshold's place in its list, counts scored | every simulated readings number |
| `runs/lab.json`, `lab.stdout.txt` | spectra of one middle electrode in 36 states, and the 1 kHz cancellation | the second lab, the spectra drawing |
| `judge.py`, `judge.stdout.txt`, `runs/judge.json` | means and 95 % t intervals over ten runs; the success lines | the readings tables and lines L1 to L6 |

## Seeds and settings

Thresholds and logistic rules are chosen on seed 3700 + run and scored on seed 3750 + run, runs 1
to 10, 2000 electrodes each. Each setting changes one value of `readings.DEFAULTS`:

| setting | change |
|---|---|
| default | none |
| rough_off | no roughening of the site |
| fmax_2k | highest frequency 2 kHz (default 10 kHz) |
| noise_0.01, noise_0.10 | measurement scatter 1 % or 10 % (default 3 %) |
| leak_0.2, leak_1.0 | median largest crack 0.2 or 1.0 tip areas (default 0.5) |
| enc_30k, enc_300k | median peak encapsulation 30 or 300 kΩ (default 100 kΩ) |
| share_0.25, share_0.75 | share of electrodes that crack (default 0.5) |
| label_0.05, label_0.2 | crack size counted as failed (default 0.1 tip areas) |
| nfreq_25 | 25 frequencies instead of 13 |
