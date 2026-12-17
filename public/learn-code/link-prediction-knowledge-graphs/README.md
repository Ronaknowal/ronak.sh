# Link prediction and knowledge-graph embeddings: programmes

Put every file of this folder in one folder and run the programmes from there.

| File | What it does | Needs |
| --- | --- | --- |
| `geography-kg.json` | The small geography graph used throughout the lesson | – |
| `border_split.py` | Hides 6 of 30 borders, scores every pair of countries from the rest, and shows two kinds of leakage. Writes `border-split.json`. | NumPy |
| `relation_patterns.py` | Checks with concrete vectors which relation patterns TransE and RotatE can hold exactly | NumPy |
| `kg_common.py` | Shared parts: the 186 triples, the split, corrupted triples and filtered ranking | NumPy |
| `kg_embeddings.py` | Trains TransE, RotatE and DistMult with three seeds and ranks the held-out triples. Writes `kg-embedding-results.json` and `test-query-scores.json`. | NumPy, PyTorch |
| `rgcn_encoder.py` | An R-GCN encoder with a DistMult decoder, trained two ways, compared with DistMult alone | NumPy, PyTorch |
| `pyg_bridge.py` | The same three jobs with PyTorch Geometric | NumPy, PyTorch, PyTorch Geometric |

```
python border_split.py
python relation_patterns.py
python kg_embeddings.py
python rgcn_encoder.py
```

The lesson shows the output of the first four programmes from a run with Python 3.12.8, NumPy 2.4.4 and PyTorch 2.6.0 on a CPU. `kg_embeddings.py` takes about half a minute and `rgcn_encoder.py` a little over a minute there. Other versions of PyTorch may draw different random numbers and give slightly different results.

`pyg_bridge.py` has no saved output: PyTorch Geometric was not installed on the computer that ran the others.

The saved files `border-split.json`, `kg-embedding-results.json` and `test-query-scores.json` are what the lesson's labs and results figure read. `data-provenance.md` describes the data and the runs.
