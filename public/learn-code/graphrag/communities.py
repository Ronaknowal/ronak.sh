"""Group the entity graph into communities: modularity, Louvain-style search, hierarchy.

GraphRAG clusters its graph with hierarchical Leiden. This programme writes the parts
from scratch so each step is visible: an undirected weighted graph, the modularity
score, a deterministic Louvain-style optimiser (local moving plus aggregation), a split
of any community that is not connected, and recursive splitting of large communities.
"""
import json
import sys
from collections import defaultdict
from pathlib import Path


def undirected(graph):
    """Sum the weights of all relationships between each pair of entities."""
    weights = defaultdict(float)
    for r in graph["relationships"]:
        a, b = sorted((r["source"], r["target"]))
        weights[a, b] += r["weight"]
    adj = defaultdict(dict)
    for (a, b), w in weights.items():
        adj[a][b] = w
        adj[b][a] = w
    return dict(adj)


def largest_component(adj):
    seen, best = set(), []
    for start in sorted(adj):
        if start in seen:
            continue
        stack, part = [start], []
        seen.add(start)
        while stack:
            u = stack.pop()
            part.append(u)
            for v in adj[u]:
                if v not in seen:
                    seen.add(v)
                    stack.append(v)
        if len(part) > len(best):
            best = part
    keep = set(best)
    return {u: {v: w for v, w in adj[u].items() if v in keep} for u in adj if u in keep}


def modularity(adj, communities, gamma=1.0):
    """Q = sum over communities of  L_c / m  -  gamma * (d_c / 2m)^2.

    L_c is the weight of edges inside community c, d_c the summed weighted degree of
    its members and m the total edge weight. The second term is the weight a random
    graph with the same degrees would place inside c.
    """
    degree = {u: sum(adj[u].values()) for u in adj}
    m = sum(degree.values()) / 2
    q = 0.0
    for members in communities:
        inside = set(members)
        l_c = sum(w for u in members for v, w in adj[u].items() if v in inside) / 2
        d_c = sum(degree[u] for u in members)
        q += l_c / m - gamma * (d_c / (2 * m)) ** 2
    return q


def local_moving(adj, gamma):
    """Move single nodes to the neighbouring community with the largest gain until stable."""
    degree = {u: sum(adj[u].values()) for u in adj}
    m = sum(degree.values()) / 2
    community = {u: u for u in adj}
    total = dict(degree)  # summed degree of each community
    moved = True
    while moved:
        moved = False
        for u in sorted(adj):
            here = community[u]
            links = defaultdict(float)  # weight from u into each neighbouring community
            for v, w in adj[u].items():
                if v != u:
                    links[community[v]] += w
            total[here] -= degree[u]
            def gain(c):
                return links[c] / m - gamma * total[c] * degree[u] / (2 * m * m)
            best, best_gain = here, gain(here)
            for c in sorted(links):
                if gain(c) > best_gain + 1e-12:
                    best, best_gain = c, gain(c)
            total[best] += degree[u]
            if best != here:
                community[u] = best
                moved = True
    return community


def aggregate(adj, community):
    """Collapse each community into one node; internal weight becomes a self-loop."""
    new = defaultdict(lambda: defaultdict(float))
    for u in adj:
        for v, w in adj[u].items():
            new[community[u]][community[v]] += w
    return {u: dict(nbrs) for u, nbrs in new.items()}


def connected_parts(adj, members):
    """Split one community into its connected pieces inside the graph."""
    members, parts, seen = set(members), [], set()
    for start in sorted(members):
        if start in seen:
            continue
        stack, part = [start], []
        seen.add(start)
        while stack:
            u = stack.pop()
            part.append(u)
            for v in adj[u]:
                if v in members and v not in seen:
                    seen.add(v)
                    stack.append(v)
        parts.append(sorted(part))
    return parts


def louvain(adj, gamma=1.0):
    """Repeat local moving and aggregation until no node moves; return sorted communities."""
    members = {u: [u] for u in adj}
    level = adj
    while True:
        community = local_moving(level, gamma)
        if all(community[u] == u for u in level):
            break
        grouped = defaultdict(list)
        for u, c in community.items():
            grouped[c].extend(members[u])
        members = dict(grouped)
        level = aggregate(level, community)
    parts = [p for group in members.values() for p in connected_parts(adj, group)]
    return sorted(parts, key=lambda p: (-len(p), p))


def hierarchy(adj, gamma=1.0, max_size=10):
    """Level 0 partitions the whole graph; each later level splits communities above max_size."""
    levels = [louvain(adj, gamma)]
    while True:
        nxt, changed = [], False
        for part in levels[-1]:
            if len(part) > max_size:
                sub = {u: {v: w for v, w in adj[u].items() if v in part} for u in part}
                pieces = louvain(sub, gamma)
                if len(pieces) > 1:
                    changed = True
                nxt.extend(pieces)
            else:
                nxt.append(part)
        if not changed:
            return levels
        levels.append(sorted(nxt, key=lambda p: (-len(p), p)))


def main(results="results"):
    graph = json.loads(Path(results, "graph.json").read_text(encoding="utf-8"))
    full = undirected(graph)
    adj = largest_component(full)
    print(f"graph: {len(full)} entities with edges; largest component {len(adj)} entities")
    print("left out of clustering:", sorted(set(full) - set(adj)))
    out = {"gamma": {}, "hierarchy": None}
    for gamma in (0.5, 1.0, 1.5, 2.0):
        parts = louvain(adj, gamma)
        q = modularity(adj, parts, gamma)
        out["gamma"][str(gamma)] = {"communities": parts, "modularity": q}
        print(f"gamma {gamma}: {len(parts)} communities, Q_gamma = {q:.4f}, "
              f"Q_1 = {modularity(adj, parts):.4f}, sizes {[len(p) for p in parts]}")
    levels = hierarchy(adj, 1.0, max_size=4)
    out["hierarchy"] = levels
    for i, parts in enumerate(levels):
        print(f"level {i} (max size 4): " + " | ".join(", ".join(p) for p in parts))
    Path(results, "communities.json").write_text(json.dumps(out, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main(*sys.argv[1:])
