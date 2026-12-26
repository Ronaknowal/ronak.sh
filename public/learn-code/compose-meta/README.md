# Compositional Meta-Learning: programs

Python 3 with NumPy; `make_results.py` also needs SciPy (for the t interval). No data is downloaded: every festival is drawn by `festival.py`.

| File | What it does | Time on one processor thread |
|---|---|---|
| `festival.py` | the world: part times, the joining rule "longer + share x shorter", timing error, seen squares, the thread rule | |
| `rivals.py` | nearest seen, told the sum, told a list of rules (sampler), one bell, mixtures of bells, look-up of past festivals, setting an odd square aside | |
| `reader.py` | the practised reader with hand-written slopes | |
| `plain_nets.py` | plain networks without a past: one per festival, one for a pool of festivals | |
| `hand.py` | the hand cases and the count of section 3; prints `hand.stdout.txt` | 1 s |
| `practice.py` | the numbers of practice tasks 1, 3, 4, 5; prints `practice.stdout.txt` | under 1 s |
| `test_compose_meta.py` | tests; trains nothing | 2 s |
| `run_finals.py` | the final runs, one job per call (see its first lines) | readers 15 to 18 s each; bells 14 to 16 s per past; `main` 14 s; `alone` 20 s; `pooled` 47 s; `pooled-per-count` 50 s; `lookup` 23 s; `between` 32 s; `odd` 1 s |
| `shelf.py` | the shelf experiment of section 9: `python -B shelf.py 401 12 runs/shelf.json` | 13 s |
| `make_results.py` | `runs/` to `results.json`; trains nothing | 1 s |

To repeat everything: the five `reader` jobs (201 both, 202 both, 203 both, 201 sums, 201 spread), the four `bells` jobs (201, 202, 203 both and 201 spread, sizes `2 16 64`), then `main alone pooled pooled-per-count lookup between odd`, then `shelf.py`, then `make_results.py`. Numbers may differ in the last digit on another machine.

`runs/` holds what the page was made from: the saved readers and mixtures, the squared error of every method on every test festival (`*.npz`), the shelf worlds (`shelf.json`), the exception runs (`odd.json`) and the printed logs.
