# Programs of the lesson "Decision Transformer & Sequence Modeling for RL"

Python 3.11 or later with NumPy; PyTorch for the networks. One processor thread is enough. Run them inside this folder.

| Program | What it does | Needs |
|---|---|---|
| `street.py` | the busker's evening, the writers, the notebooks, the best plan | NumPy |
| `ask_table.py` | every exact number of sections 2 to 4 and the exact poster table of section 8 | NumPy |
| `torn_pages.py` | what adding up torn pages does | NumPy |
| `networks.py` | the small network, the transformer, training, the acting loop | PyTorch |
| `decision_transformer.py` | one Decision Transformer from notebook to evening, about 20 seconds | PyTorch |
| `compare.py` | all runs of section 8 (see below) | PyTorch |
| `library_model.py` | our tokens in the `transformers` model, random weights, no download | PyTorch, transformers |
| `test_decision_transformer.py` | the tests; each name says which fault it catches | PyTorch |

All runs again, about two hours of processor time in all:

```
python compare.py tune steady-whole 200 0.0003        # also 201 and 202, and steps 0.001, 0.003, 0.01; the same for poster
python compare.py tune poster 200 0.01 4800 "number network"      # one step beyond the grid: file names in runs/ show which
python compare.py choose
python compare.py run steady-whole 2000               # 2000 to 2009 for steady-whole, lucky-whole, steady-halves, poster
python compare.py run few-lucky 2000                  # 2000 to 2019
python compare.py report
python compare.py look lucky-whole 2009 0.0001 3000    # one network with another setting, printed
python compare.py look lucky-whole 2002 0.0003 1200 transformer 2502    # the same, with another draw of the training
python compare.py others                              # all looks at other settings, from runs/after-the-finals/
```

`runs/first-search/` holds the first, narrower search and its final runs (seeds 1000 to 1019). The page does not rest on them.

The results of every run are in `runs/`. The files `*.stdout.txt` hold what the programs printed for the page.
