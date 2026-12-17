# Programmes of the graph-generation lesson

Every programme here runs on a laptop CPU and needs no download. Run them from this
folder, in this order.

| File | What it does | Needs |
| --- | --- | --- |
| `graphgen_common.py` | The toy-molecule type and its checks: valence, connectivity, the canonical form that identifies a molecule however its atoms are numbered, formula, degrees, rings. | standard library |
| `toy_molecules.py` | Builds the dataset: every valid molecule with 2 to 5 heavy atoms. Writes `toy-molecules.json`. | standard library |
| `graph_orderings.py` | Counts the orderings of small graphs, their automorphisms and the matrices they write; shows what a breadth-first order keeps and how far back its bonds reach. | standard library |
| `graphrnn_rings.py` | Trains a small GraphRNN on rings and ladders and compares it with two baselines on shape, uniqueness and degree statistics. Writes `graphrnn-samples.json`. | NumPy, PyTorch, NetworkX |
| `digress_toy.py` | Discrete diffusion over atom and bond categories: the forward process, an order-independent denoising network, training, and sampling. Writes `digress-samples.json`. | NumPy, PyTorch |
| `evaluate_molecules.py` | Scores four sets of generated molecules on validity, uniqueness, novelty and distribution statistics, and shows a split that leaks. Writes `evaluation-results.json`. | standard library |
| `coordinates_edm.py` | Molecules as points in space: centring, rotation, and the rule that reads bonds from distances. Writes `bond-rule-positions.json`. | NumPy |
| `rdkit_bridge.py` | The same metrics with RDKit, the chemistry toolkit the papers use. | RDKit (not installed where these programmes ran, so this one has no saved output) |

Saved results the lesson's drawings read: `toy-molecules.json`, `graphrnn-samples.json`,
`digress-samples.json`, `evaluation-results.json`, `bond-rule-positions.json`.

`data-provenance.md` describes the data, how they were made and what they can and cannot
show.
