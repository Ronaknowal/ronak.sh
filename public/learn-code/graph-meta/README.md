# Programs of the lesson "Graph Neural Network-Based Meta-Learning"

Python 3 with NumPy and SciPy. Only `ears.py` needs PyTorch, and a graphics card for the runs of the page. No download. Run everything from this folder.

| Program | What it does | Needs |
|---|---|---|
| `table.py` | the table of jigsaw pieces, by hand, in both ways | a second |
| `rules.py` | class average, vote, renewed averages, label spreading, equal totals, one name each, batch average | imported by the others |
| `cards.py` | deals cards: equal, uneven, one kind, strangers | imported by the others |
| `signs.py` | all exams with the made-up signs | about a minute to describe a world, 15 seconds to score it |
| `puzzles.py` | shaded puzzles: three long bands of pieces, all untrained rules | half a minute |
| `ears.py` | the graph network with open ears and its deaf copy | a minute or two for each call, on a graphics card |
| `test_rules.py` | rules against slow, plain forms of themselves, and the special cases of section 3 | a few seconds |

The first lines of each program show its commands. The order of our runs was: `signs.py describe` and `tune` for worlds 1290 and 1291, `signs.py choose`, `puzzles.py tune`, then `final` once for each world, `signs.py vote`, `puzzles.py final`, and last `ears.py`.

`glyphs.py`, `rivals.py`, `exact.py` and `linear_map.py` are shared by several lessons; `test_glyphs.py` and `test_linear_map.py` test them.
`settings.json` holds the chosen settings and `runs/` every score. `table.stdout.txt` is the printed output of our run. The folder `cache/`, which `signs.py` writes, can be deleted.
