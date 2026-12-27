# The rain gun on the cricket field: programs of the lesson Dimensionality Reduction & Manifold Analysis for Neural Data

Everything here is a simulation of an invented field of rain gauges. No number describes a real gauge,
neuron or device. Python 3.12 with NumPy, SciPy and scikit-learn, one processor thread (`OMP_NUM_THREADS=1`).

| file | what it does | numbers of the page it holds |
|---|---|---|
| `one_field.py` | a field of 12 gauges step by step: the population matrix, PCA by the SVD checked against scikit-learn, the 80% rule, the largest gap, the participation ratio, the shuffle line, held-out input error | `one_field.stdout.txt`, printed on the page |
| `field.py` | the world: the rain gun, the part-circle sweep, the clogging gauges | none by itself |
| `rules.py` | PCA, every rule that chooses the kept count, smoothing, shrink each axis, the transforms | none by itself |
| `finals_a.py <world> <seed>` | experiment A: every rule and rival for one setting and one seed, raw counts (seeds 2101 to 2110) and square-root counts (seeds 2101 to 2120) | `runs/a_<world>_<seed>.json`, gathered into `runs.json` |
| `finals_b.py <seed>` | experiment B: the jet's direction read back from pictures and from the vector sum; the two-nearest-neighbour estimate | `runs/b_<seed>.json`, gathered into `runs.json` |
| `finals_c.py <seed>` | experiment C: clogging only, the rain gun, both; held-out gains against slid and reversed copies | `runs/c_<seed>.json`, gathered into `runs.json` |
| `reversal.py <seed>` | the reversal test on the part-circle sweep (built into the world, a demonstration) | `runs/r_<seed>.json`, gathered into `runs.json` |
| `runs.json` | every final run in one file, keyed by run name (`a_base_2101`, `b_2101`, …): 220 runs | the numbers of every table, through `judge.py` |
| `judge.py` | reads every run from `runs.json`, computes the exact ring spectrum, prints every table of the page and judges the success lines | `judge.stdout.txt` is its whole printout |

Run order: `finals_a.py` for the eight settings (base, dim, bright, wide, narrow, n20, n120, nopressure) and seeds
2101 to 2120, `finals_b.py`, `finals_c.py` and `reversal.py` for seeds 2101 to 2120, then `judge.py --collect`, which gathers the files in `runs/` into `runs.json`
(only `runs.json` is kept here). Each call
stays well under ten minutes of one processor.

The seeds 2101 to 2120, every setting and every success line were fixed before the final runs were opened.
See `data-provenance.md` for where every input comes from.
