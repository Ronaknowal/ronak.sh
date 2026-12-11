# GraphRAG and agentic retrieval programmes

These programmes build an entity graph from a small invented corpus, group it into
communities, assemble GraphRAG-style local and global search contexts, and run an
iterative retrieval loop with a scripted policy. No language model is called: rules
stand in for the model's extraction, summaries, ratings and decisions, so every
output is exact and reproducible offline.

## Run them

Use Python 3.12. Only `library_bridge.py` needs the packages in `requirements.txt`.

```sh
python -m venv .venv
# Windows PowerShell: .venv/Scripts/Activate.ps1
# macOS/Linux: source .venv/bin/activate
python -m pip install -r requirements.txt
python extract_graph.py results
python communities.py results
python graph_search.py results 60
python agent_loop.py 4
python evaluate.py results
python library_bridge.py results
python index_cost.py
```

Run them in this order: `communities.py`, `graph_search.py`, `evaluate.py` and
`library_bridge.py` read the JSON files written by the programmes before them.
The numbers after the file names are the results folder, a context budget in words
and the agent's step budget.

## Files

| File | Purpose |
|---|---|
| [corpus.py](corpus.py) | The 18 text units, the entity list with aliases, and five questions with their evidence sentences. |
| [extract_graph.py](extract_graph.py) | Entity mentions, seven sentence patterns, merging into entities and weighted relationships. |
| [communities.py](communities.py) | Modularity, Louvain-style local moving and aggregation, connected splits, a size-limited hierarchy. |
| [retrieval.py](retrieval.py) | Word stems and TF-IDF vectors shared by every retriever. |
| [graph_search.py](graph_search.py) | Template community reports, chunk search, local search and global map-reduce. |
| [agent_loop.py](agent_loop.py) | Question templates, a rule-based grader and the iterative loop with a step budget. |
| [evaluate.py](evaluate.py) | Smallest context holding all evidence for each method and question. |
| [library_bridge.py](library_bridge.py) | The same modularity and partitions with networkx; the same TF-IDF ranking with scikit-learn. |
| [index_cost.py](index_cost.py) | Call and token counts for building a GraphRAG index under stated assumptions. |
| [data-provenance.md](data-provenance.md) | Where the corpus comes from and what it is designed to show. |
| `outputs/` | What each programme printed in the run shown on the lesson page. |
| `results/` | The JSON files that run wrote. |

`outputs/agent_loop.txt` is the output of `python agent_loop.py 4`, and
`outputs/graph_search.txt` of `python graph_search.py results 60`.

## Saved run

Python 3.12.8 on Windows, networkx 3.3, scikit-learn 1.7.2. The programmes contain
no randomness and no timing, so a rerun prints the same output.
