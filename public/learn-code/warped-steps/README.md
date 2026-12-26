# Programs of the Warped Gradient Descent lesson

NumPy only. Set `OMP_NUM_THREADS=1` to use one processor thread.

| Program | What it does | Time |
|---|---|---|
| `two_valves.py` | the house with two valves: plain steps, the matrix, one learning step by hand, the weak pump | a moment |
| `radiators.py` | six radiators: houses, readings, curvature from nudges, a box learned from slopes only | module |
| `try_street.py` | one street from start to finish | 1 s |
| `street_test.py first last out.json` | the full comparison; streets 401 to 410 gave `results/streets.json` | 10 s a street |
| `pacing_test.py first last out.json` | a careful search for one step for each evening | 1 s a street |
| `curves_net.py` | small network with fixed layers between the moving ones; slopes for the start, the fixed layers and the steps | module |
| `test_curves_net.py` | checks these slopes against moving one number a hair | 1 s |
| `curves_test.py world folder` | the comparison of learned starts and fixed layers; worlds 421 to 425 gave `results/curves-*.json` | 2 min a world |
| `summary.py` | prints all tables from `results/` | 1 s |

`*.stdout.txt` holds what a program printed. `results/nets-421.npz` holds the networks that the last lab of the page runs.
Where the data comes from and what was tried: [data-provenance.md](data-provenance.md).
