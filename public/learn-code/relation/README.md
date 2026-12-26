# Programs of the lesson "Relation Networks"

Python 3 with NumPy; PyTorch for the programs that train. No download, no graphics card needed. Run everything from this folder.

| Program | What it does | Needs |
|---|---|---|
| `by_hand.py` | the pencil under the desk, with the four units | a second |
| `rulers.py` | all rulers, the three ways of training, the error of one common cut-off | imported by the others |
| `pencils.py` | trains every ruler on pencils that wear | one to two minutes for each seed |
| `worlds.py` | describes the drawn signs of a world by numbers | under a minute for each world |
| `signs.py` | rulers on signs: the usual exam, the control with wear, a poorer description | two to three minutes for each world |
| `test_relation.py` | tests of the rulers, of the law of wear against counting, of the formula "two bells", and of the dealing of cards | some seconds |

The first lines of each program show its commands. The order of our runs was: `pencils.py tune 1`, `signs.py tune 1190`, `signs.py choose`, then `pencils.py final` for seeds 11 to 14 and `signs.py final` for worlds 1100 to 1103, once. Then came the longer list of step sizes: `pencils.py wide 1`, `signs.py wide 1190`, `signs.py choose`, and `pencils.py again`, `signs.py again` on the same seeds and worlds.

Set `RELATION_CACHE` to a folder to keep the descriptions of the signs between runs. `--card` uses a graphics card; our runs did not. With more than one thread or on another computer the last digits can differ.
`glyphs.py`, `rivals.py`, `exact.py` and `linear_map.py` are shared by several lessons; `test_glyphs.py` and `test_linear_map.py` test them.
`settings.json` holds the chosen step sizes, `runs/` every score, `runs/pilots/` earlier trials. `by_hand.stdout.txt` is the printed output of our run.
