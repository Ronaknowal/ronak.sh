# Temporal graph networks: programmes

Put every file of this folder in one folder and run the programmes from there.

| File | What it does | Needs |
| --- | --- | --- |
| `make_edit_stream.py` | Writes `edit-stream.csv`, a made-up log of 30 editors editing 20 pages over 30 days | NumPy |
| `edit-stream.csv` | The log itself: 2,856 edits, one per line, sorted by time | – |
| `temporal_common.py` | Shared parts: reading the log, the chronological and shuffled splits, negatives and ranking | NumPy |
| `split_leak.py` | Splits the log by time and by shuffling, and scores the test edits with three counting rules | NumPy |
| `memory_trace.py` | The lesson's twelve-edit example: memory updates, batches and one attention read, with one number per memory | NumPy |
| `tgn_lite.py` | A small temporal graph network with memory and temporal attention, trained with three seeds; two experiments on batches. Writes `tgn-results.json` and `test-scores.json`. | NumPy, PyTorch |
| `pyg_bridge.py` | The same model built from PyTorch Geometric's TGN parts | NumPy, PyTorch, PyTorch Geometric |

```
python make_edit_stream.py
python split_leak.py
python memory_trace.py
python tgn_lite.py
```

The lesson shows the output of the first four programmes from a run with Python 3.12.8, NumPy 2.4.4 and PyTorch 2.6.0 on a CPU. `tgn_lite.py` takes two to three minutes there; the time it prints varies from run to run. It fixes every seed and uses one CPU thread, and a second run gave the same numbers. Other versions of PyTorch may draw different random numbers and give slightly different results.

`pyg_bridge.py` has no saved output: PyTorch Geometric was not installed on the computer that ran the others.

The saved files `tgn-results.json` and `test-scores.json` are what the lesson's results figures and negatives lab read. `data-provenance.md` describes the data and the runs.
