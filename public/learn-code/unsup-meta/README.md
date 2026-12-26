# Task-Agnostic & Unsupervised Meta-Learning: programs

Python 3.12 with NumPy. Nothing is downloaded. Each program sets one thread. `library.py` also needs scikit-learn and says so if it is missing.

| File | What it does |
|---|---|
| `crockery.py` | The invented gardens: pile, changed copies, the three exams, the card alone |
| `cards.py` | Dealing invented cards by groups and by copies; one step of practice |
| `formula.py` | Whitening, spread inside and between classes, the formula with its two dials, k-means |
| `hand.py` | The six pieces, the count of look-alikes, cups and crocks (output: `hand.stdout.txt`) |
| `run.py` | `search 21`, `search-more 21` (same for 22) and `final 101` to `final 112`; raw scores in `runs/` |
| `choose.py` | Best setting of every arm from the search; scores along every list (output: `choose.stdout.txt`, `settings.json`) |
| `report.py` | Medians, intervals and every table from the twelve final gardens (output: `report.stdout.txt`, `results.json`) |
| `library.py` | The same steps with scikit-learn on a trial garden (output: `library.stdout.txt`) |
| `test_unsup_meta.py` | Tests: gradient, dealing, formula, hand case, saved runs |

Order to repeat everything: `python run.py search 21`, `search 22`, `search-more 21`, `search-more 22`, `python choose.py`, then `python run.py final N` for N = 101 to 112, then `python report.py`. One search garden takes about 45 seconds of processor time, the widened lists about 20, one final garden about 15.

The final gardens were each run once. A final garden must not be used to choose settings.
