# Neuromorphic Computing: programs

Python 3.12 with NumPy 2.4, SciPy 1.16 and scikit-learn 1.7 on one processor thread
(`OMP_NUM_THREADS=1`). Every number on the page from a simulation or from arithmetic on published
constants is printed by one of these programs; the two labs that recompute ODIN's power model and one
layer's work, and the frozen-leak trace, do the same arithmetic in the page. `data-provenance.md` says
which program prints which number. Values quoted from papers are marked [source] on the page.

| file | what it does |
|---|---|
| `snnlib.py` | the task and the spiking network of the Spiking Neural Networks (SNNs) lesson, copied as it is |
| `rivals.py` | that lesson's rivals (the coincidence table among them), copied as it is |
| `chiplib.py` | the network in whole numbers as a digital chip runs it: rounded weights, integer registers, 12-bit decays; rounding-aware fine-tuning; learning the readout on the chip one trial at a time |
| `plan.py` | worlds, splits, arms and the lists searched, fixed before the final runs |
| `settings.py` | the search on the settings worlds 3491 and 3492 |
| `choose.py` | picks and freezes each setting; prints every score along every list |
| `finals.py` | the final runs on worlds 3001–3010 |
| `judge.py` | means, 95 % t intervals, paired differences, and the lines written before the runs |
| `practice_spread.py` | practice 4's solution: device spread on an analog chip |
| `energy.py` | every energy number: ODIN's power model, the keyword-spotting measurement under three boundaries, one trial's three bills |
| `*.stdout.txt` | what the programs printed |

Run order: `settings.py` (see its header), `choose.py`, `finals.py` (see its header), `judge.py`,
`energy.py`. Set `NM_RUNS` to the folder for the saved runs (default `runs/`). The saved runs behind
the page are kept with the lesson's record in the site's repository, not in this folder.

**What is simulated and what is arithmetic.** No chip was run. `chiplib.py` simulates a fixed-point
version of the network on an ordinary processor. `energy.py` multiplies published constants; its
per-operation table is a model, and its ODIN figures apply a measured chip's constants to a network
that chip never ran.
