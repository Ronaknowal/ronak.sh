# Learning a loss and a penalty from past commuters

Python with NumPy, one processor thread, no graphics card. Run every program from this folder. `summarise.py` and `test_learned_loss.py` need seconds; the rest took the processor seconds in the table.

| Program | What it does | Seconds |
|---|---|---|
| `by_hand.py` | one step and its slope, section 3; no NumPy needed | 0 |
| `commuters.py` | the invented commuters, their exact expected cost, the best possible advice | – |
| `beliefs.py` | the belief counted from past trips | – |
| `losses.py` | all losses as pulls, their place of rest, the search for dials, the free loss with its slopes | – |
| `main_run.py 300 201 … 208`, `main_run.py 30 201 … 216` | learn or tune everything, score it on the exam lists 301 to 306; writes `runs/`. Its first results lie in `runs/first/` | 171, 212 |
| `search_again.py 300`, `search_again.py 30` | the search for dials with three starts; reads `runs/first/`, writes `runs/` | 39, 52 |
| `stairs.py 201 … 208` | five training steps: distance, extra, caps | 43 |
| `penalties.py 201 … 208` | seven strengths: learned, counted, one for all | 41 |
| `formulas.py 201 … 208` | the search for formulas | 21 |
| `elsewhere.py` | the same losses with a second number for rain | 9 |
| `practice_dials.py 201 202 203` | practice tasks 6 and 7 | 30 |
| `summarise.py` | prints every table from `runs/`, writes `results.json` | 4 |
| `test_learned_loss.py` | tests cost, slope, places of rest, counted strengths, formula trees | 6 |

To repeat the main table from nothing: run `main_run.py` into an empty `runs/`, move the results to `runs/first/`, then run `search_again.py`. Saved prints end in `.stdout.txt`. `data-provenance.md` tells what every row was given.
