# Programs of the lesson "Episodic Training"

Python 3 with NumPy; PyTorch for everything that trains. No download. Run everything from this folder.

| Program | What it does | Needs |
|---|---|---|
| `spice.py` | the pinch of cumin and its rivals (section 4) | NumPy, a second |
| `deal.py` | what each way of dealing buys (section 5) | NumPy, a second |
| `two_ways.py` | both ways of training in ordinary PyTorch, one world, 300 steps | a minute or two on the processor |
| `runs.py` | every training of the lesson; its first lines list the commands in order | see below |
| `test_episodic.py` | tests of all of these | a few minutes on the processor |

`train.py` trains many small encoders side by side, which saves time and changes nothing else; `slow.py` repeats its losses with plain loops for the tests.
`score.py` holds the exams, `near.py` finds signs that are near each other by their stroke directions.

`runs.py` uses a graphics card if there is one and also runs without. We used a laptop card; the whole search and the final runs train several hundred encoders. For a small try:
`python runs.py worlds 490`, then change `RATES` and call `python runs.py tune search`.
The variable `EPISODIC_CACHE` names the folder for drawings and trained encoders, `MINUTES` the time after which no new group of encoders is started.

`glyphs.py`, `rivals.py`, `exact.py`, `net.py` and `linear_map.py` are shared by several lessons; `test_glyphs.py` and `test_linear_map.py` test them.
`settings.json` holds the chosen settings, `runs/` one line for each trained encoder with all its scores. Files ending in `.stdout.txt` are the printed output of our runs.
