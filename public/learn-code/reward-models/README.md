# Learning from comparisons: the programs

Python 3 with NumPy; `test_phone.py` also needs SciPy. Run everything from this folder; no graphics card is needed. We used Python 3.12.
Times are for one core of a laptop that was also doing other work.

| Program | What it does |
|---|---|
| `phone.py` | The world: 9,331 answers, the callers' taste, the clerks, comparisons, scorers, the tilt, best of n. All others import it. |
| `scorer.py` | One scorer from 1,000 comparisons, and what happens as the leash gets looser. Seconds. |
| `prefix.py` | Values from the last word back to the first: the small case and the pool. Seconds. |
| `leash.py` | `python leash.py "words" 1000 8000 25`: scorer, comparisons, first seed, number of scorers. One to three minutes for 25. |
| `ask_again.py` | `python ask_again.py "words" 0.25 9000 50`: five more rounds, four kinds of questions. |
| `lengths.py` | `python lengths.py 1000 8000 25`, then `python lengths.py report`: what a separate number for each length does to a scorer. Under a minute for 25. |
| `best_of_n.py` | `python best_of_n.py 8000 50`: best of n beside the tilt at the same KL, also with a ceiling. |
| `learners.py` | `python learners.py tune 0.5`, then `final 0.5`: three policy-gradient learners against the exact best policy. |
| `choices.py` | `python choices.py 0.02 1.0`: another even share for the clerks, another pull for the fit. |
| `tables.py` | All tables of the lesson, and the stopping rule, from `results/`. Nothing is trained. |
| `lab_weights.py` | Weights of the scorers in the labs of the page. |
| `new_taste.py` | Practice task 7. |
| `test_phone.py` | 13 tests. |

`*.stdout.txt` holds what each short program printed for us. `results/` holds the saved runs. `data-provenance.md` says how they came about.
