# Spiking Neural Networks (SNNs): programs

Python 3.12 with NumPy 2.4, SciPy 1.16 and scikit-learn 1.7 on one processor thread
(`OMP_NUM_THREADS=1`); PyTorch 2.6 for `library_route.py` only. Every number on the page is printed
by one of these programs; `data-provenance.md` says which.

| file | what it does |
|---|---|
| `snnlib.py` | the task (`make_world`), the network, its hand-written backpropagation through time with the surrogate, the non-spiking twin, the fixed hidden layer, the hand-wired limit |
| `rivals.py` | count reader, linear bins, MLP on bins, coincidence table (scikit-learn) |
| `plan.py` | worlds, splits and the lists searched, fixed before the final runs |
| `settings.py` | the search on the settings worlds 3091 and 3092 |
| `choose.py` | picks and freezes each arm's settings; prints every score along every list |
| `finals.py` | the final runs on worlds 3001–3010, the clipped-world control, three times the training |
| `library_route.py` | the same network in PyTorch with autograd; compares gradients with `snnlib.py` |
| `judge.py` | means, 95 % t intervals, paired differences, and the lines written before the runs |
| `demos.py` | the coincidence cell, one postsynaptic potential, the exact case, conversion, per-bin firing |
| `simlib.py` | copied unchanged from the Simulation Workflows lesson (`exact_rate`, the rate formula) |
| `*.stdout.txt` | what the programs printed |

Run order: `settings.py` (see its header), `choose.py`, `finals.py` (see its header),
`library_route.py`, `judge.py`. Set `SNN_RUNS` to the folder for the saved runs (default `runs/`). The saved runs behind the page
are kept with the lesson's record in the site's repository, not in this folder.

**Counting operations.** "Synaptic events" counts one addition per input spike and target cell
(16 channels × 2 spikes × 32 hidden cells per trial) plus one per hidden spike and readout cell.
The twin's hidden outputs are numbers in every step, so its readout does 100 steps × 32 × 2
multiply-adds. These are counts under that rule, never energy.
