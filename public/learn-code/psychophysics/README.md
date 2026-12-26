# The pinch of salt: programs of the lesson Psychophysics and Signal Detection for Neural Engineering

Everything here is a simulation of an invented taster. No number describes a real tongue, a device
or a person. Python 3.12 with NumPy and SciPy, one processor thread (`OMP_NUM_THREADS=1`).

| file | what it does | numbers of the page it holds |
|---|---|---|
| `one_taster.py` | the measures from four counts with the standard library only, a check against SciPy, one staircase step by step | the program output printed in "Run it yourself" (`one_taster.stdout.txt`) |
| `world.py` | the taster, the four ways of asking her, every measure and test of experiment A, every threshold method of experiment B | none by itself; imported by the others |
| `finals_a.py <seed>` | experiment A for one seed: 40 cells (two spreads, two lapse shares, two sizes, five conditions), 20,000 pairs of weeks each, and the side table on shares of 0 and 1 | `runs/a_1400.json` to `runs/a_1409.json` |
| `finals_b.py <seed> <spoons>` | experiment B for one block: eight methods, three conditions (base, readier, lapses) | `runs/b_<seed>_<spoons>.json`, seeds 1410 to 1413, 160 and 640 spoons |
| `judge.py` | reads every run, prints every table of the page and judges the success lines | `judge.stdout.txt` is its whole printout |

Run order: `python finals_a.py 1400` … `1409`, then `python finals_b.py 1410 640`, `1410 160`, … `1413 160`,
then `python judge.py`. Each call is meant to stay under ten minutes of one processor.

The seeds 1400 to 1413 and every setting were fixed before the final runs were opened. Shares in the
page's tables are pooled over all seeds; `judge.stdout.txt` gives them to four places. See
`data-provenance.md` for where every input comes from.
