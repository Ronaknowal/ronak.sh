"""Check the scratch pieces against maintained libraries: networkx and scikit-learn.

networkx supplies modularity and a Louvain implementation; scikit-learn supplies
TF-IDF. Matching numbers show the scratch code computes the same quantities; they do
not show that either optimiser finds the best possible partition.
"""
import json
import sys
from pathlib import Path

import networkx as nx
import sklearn
from sklearn.feature_extraction.text import TfidfVectorizer

from communities import largest_component, louvain, modularity, undirected
from corpus import CHUNKS
from retrieval import TfIdf, terms


def main(results="results"):
    graph = json.loads(Path(results, "graph.json").read_text(encoding="utf-8"))
    adj = largest_component(undirected(graph))
    G = nx.Graph()
    for u in adj:
        for v, w in adj[u].items():
            G.add_edge(u, v, weight=w)
    print(f"networkx {nx.__version__}, scikit-learn {sklearn.__version__}")
    for gamma in (0.5, 1.0, 2.0):
        ours = louvain(adj, gamma)
        q_ours = modularity(adj, ours, gamma)
        q_nx = nx.community.modularity(G, ours, weight="weight", resolution=gamma)
        found = {}
        for seed in range(20):
            parts = nx.community.louvain_communities(G, weight="weight", resolution=gamma, seed=seed)
            key = tuple(sorted(tuple(sorted(p)) for p in parts))
            found[key] = nx.community.modularity(G, parts, weight="weight", resolution=gamma)
        best = max(found.values())
        same = tuple(sorted(tuple(p) for p in ours)) in found
        print(f"gamma {gamma}: scratch Q {q_ours:.6f}, networkx Q of the same partition {q_nx:.6f}; "
              f"networkx Louvain over 20 seeds: {len(found)} distinct partitions, best Q {best:.6f}, "
              f"scratch partition among them: {same}")

    vectorizer = TfidfVectorizer(analyzer=terms)     # same word stems, same smoothed idf
    matrix = vectorizer.fit_transform(CHUNKS.values())
    ours = TfIdf(CHUNKS)
    query = "founded Finco"
    sk = (matrix @ vectorizer.transform([query]).T).toarray().ravel()
    sk_rank = sorted(zip(CHUNKS, sk), key=lambda kv: (-kv[1], kv[0]))[:4]
    print(f"\nscikit-learn TF-IDF top 4 for {query!r}: " + ", ".join(f"{c} {s:.4f}" for c, s in sk_rank))
    print(f"scratch TF-IDF top 4 for {query!r}:      " +
          ", ".join(f"{c} {s:.4f}" for c, s in ours.rank(query)[:4]))


if __name__ == "__main__":
    main(*sys.argv[1:])
