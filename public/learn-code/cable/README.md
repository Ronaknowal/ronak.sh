# Cable Theory and Multicompartment Neuron Models: programs

Python 3.12 with NumPy 2.4.4 and SciPy 1.16.2, one processor thread (`OMP_NUM_THREADS=1`). Run every program from
this folder. Nothing is downloaded; every number is simulated or computed here.

| file | what it does | output |
|---|---|---|
| `cablesim.py` | the passive multicompartment simulator: building a cell, Crank–Nicolson or backward-Euler steps, current and conductance inputs, transfer resistances | (library) |
| `cells.py` | the three cells (the dendrite S27, the leakier dendrite S10, the tree T27) and the length constants | (library) |
| `byhand.py` | the arithmetic of sections 1 and 2: per-µm values, λ_m, τ_m, steady profiles, 3/2 sums, d_lambda's count | `byhand.json`, `byhand.stdout.txt` |
| `forward.py` | experiment E1: what reaches the soma from every place, four input speeds, three cells; tip-end voltage and conductance inputs | `forward.json`, `forward.stdout.txt` |
| `grid.py` | experiment E2: five ways of choosing compartments against a reference, and the time step | `grid.json`, `grid.stdout.txt` |
| `inverse.py` | experiment E3: reading an input's charge from the somatic trace; run as `python inverse.py S27`, `T27` and `exam2` | `inverse-S27.json`, `inverse-T27.json`, `inverse-exam2.json` and their `.stdout.txt` |
| `convergence.py` | the error of the peak at the input as the dendrite is cut finer (section 6's drawing) | `convergence.json`, `convergence.stdout.txt` |
| `inverse-first-tuning.json` | E3 values of the first run, before two arms were given their own tuning (kept for the correction note on the page) | — |
| `judge.py` | judges the lines fixed before the runs and summarises E3 | `judge.json`, `judge.stdout.txt` |
| `branches.py` | the uniform-cylinder rival of section 5 (added after the main runs) | `branches.json`, `branches.stdout.txt` |
| `library_route.py` | the same cell through SciPy's `solve_ivp`, compared with `cablesim.py` | `library_route.stdout.txt` |
| `neuron_route.py` | the cell S27 in NEURON, written against the NEURON 9.0.x documentation. **Not run**: NEURON is not installed here, so there is no output file | — |

Order: `byhand.py`, `forward.py`, `grid.py`, `inverse.py` (three parts), `branches.py`, `convergence.py`, `judge.py`,
`library_route.py`. Processor time is printed by each program; all together about two minutes.
