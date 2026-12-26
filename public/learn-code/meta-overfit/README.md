# Programs of "Meta-Overfitting & When Meta-Learning Helps"

Python 3 with NumPy. Nothing else is needed, and nothing is downloaded. Run every program from this folder with `python -B <name>`. All data are invented by `scales.py` from a seed.

| Program | What it does | Time on one processor thread |
|---|---|---|
| `exact.py` | exact answers of the invented world by formula; prints `exact.stdout.txt` | under a second |
| `advice.py` | the check of section 9: hold whole scales out, fit a start and a trust, read the trust; prints `advice.stdout.txt` | a few seconds |
| `wrong_trust.py` | practice task 7; one line is at fault on purpose | a few seconds |
| `test_scales.py` | checks of the formulas, of the closed case with the share of minus one third, and of the slopes of both networks | about ten seconds |
| `scales.py` | the world, the simple rules, the exact best answer, the choice of settings from past scales | imported |
| `nets.py` | the two networks (reader; start and step) with all their variants, written in NumPy | imported |
| `rules.py` | the simple rules in 100 worlds for each of 24 cells, and a control with 20 g of noise; writes `runs/rules.json` | 80 seconds |
| `judge.py` | curves over the trust for the lab of section 8; writes `runs/judge.json`, prints `runs/judge.txt` | 15 seconds |
| `tune.py <cell> <round>` | settings of the networks on worlds 501 and 502; writes `runs/tune-<cell>.json` and `runs/tune2-<cell>.json` | about 20 seconds a call on average |
| `show_settings.py` | freezes one setting per arm and cell, writes `runs/settings.json`, prints `runs/settings.txt` with every score along every list | seconds |
| `finals.py <cell> 12` | the final worlds 601 to 612 of one cell; writes `runs/final-<cell>.json` | about 50 seconds a cell on average |
| `report.py` | prints `runs/report.txt` from the saved runs | seconds |
| `form.py` | chooses between the straight form and the form with squares on held-out scales in the final worlds; writes `runs/form.json`, prints `runs/form.txt` | 2 seconds |

Cells 0 to 7 are, as (look's share, past scales): (0, 10), (0, 40), (0, 200), (0.5, 40), (1, 10), (1, 40), (1, 200), and (1, 200) with a look that works along a curve.

To repeat everything: `rules.py`, `judge.py`, `tune.py c 1` and `tune.py c 2` for c = 0 to 7, `show_settings.py`, `finals.py c 12` for c = 0 to 7, `report.py`, `form.py`. `rules.py`, `tune.py`, `show_settings.py` and `finals.py` overwrite the saved runs; the other programs only read them or write their own file.

Where the numbers come from and what was tried: `data-provenance.md`.
