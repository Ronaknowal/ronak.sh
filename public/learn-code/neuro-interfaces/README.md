# Electrode-Tissue Interfaces, Impedance and Electrochemistry: programs

Python 3.12 with NumPy and SciPy, one processor thread. Nothing here was measured on a real
electrode: the spectra are synthetic, and the published numbers used as inputs are listed in
`data-provenance.md`.

| File | What it does |
|---|---|
| `interface.py` | Sizes by hand: thermal voltage, Debye length, Helmholtz and diffuse capacitances, a published disc's resistivity and capacitance per area, spreading resistance, the Butler–Volmer nonlinearity table, Shannon's criterion recomputed from a published table. Writes `interface.json`. |
| `fit.py` | Experiments E1 (the fitted model is the true one) and E2 (the true electrode also has a diffusion part): synthetic spectra with 1 % scatter, the 1 kHz rule, the lowest-frequency reading, a four-part and a six-part least-squares fit with 95 % intervals. `python fit.py E1 0` … writes one file per electrode. |
| `pores.py` | The pore model: the charge a square pulse can deliver before the pore mouth reaches the window edge, against six readings, as ratios. Writes `pores.json`. |
| `summarize.py` | Collects the runs into `results.json` and scores the five lines fixed before the runs. |
| `library_route.py` | The four-part fit written out by hand (Levenberg–Marquardt) beside `scipy.optimize.least_squares`. |
| `results.json` | Everything the page prints (per-cell summaries; the per-draw fits stay in the topic's record folder). |
| `*.stdout.txt` | What each program printed when it was run for the page. |

Run order: `interface.py`, `pores.py`, `fit.py` (E1 for electrodes 0–10, E2 for electrodes 3, 4 and 9), `summarize.py`.
