"""A small GraphRNN, trained on rings and ladders, compared with two baselines.

GraphRNN writes a graph node by node. For node i a graph-level GRU reads what has
been written so far, and an edge-level GRU then writes S_i, the links from node i to
the M nodes before it, one bit at a time. Training graphs are shown in random BFS
orders. Run:  python graphrnn_rings.py      (NumPy, PyTorch, NetworkX; about three minutes on a laptop CPU)
"""
import json
import random
import networkx as nx
import numpy as np
import torch
import torch.nn as nn

torch.manual_seed(0)
random.seed(0)
np.random.seed(0)


def ring(n):
    return nx.cycle_graph(n)


def ladder(k):
    return nx.convert_node_labels_to_integers(nx.grid_2d_graph(2, k))


train = [ring(n) for n in (6, 7, 8, 10, 11, 12)] + [ladder(k) for k in (3, 4, 6)]
test = [ring(9), ladder(5)]
N_MAX = 12


def random_bfs_order(g):
    """A BFS order from a random start, with neighbours visited in random order."""
    start = random.choice(list(g.nodes))
    order, queue, seen = [start], [start], {start}
    while queue:
        node = queue.pop(0)
        fresh = [w for w in g.neighbors(node) if w not in seen]
        random.shuffle(fresh)
        for w in fresh:
            seen.add(w)
            order.append(w)
            queue.append(w)
    return order


def vectors(g, order, m):
    """S_1 .. S_n (nearest earlier node first, length m) and an end row of zeros."""
    position = {node: k for k, node in enumerate(order)}
    rows = np.zeros((len(order) + 1, m), dtype=np.float32)
    for u, v in g.edges:
        i, j = sorted((position[u], position[v]), reverse=True)
        if i - j > m:
            raise ValueError("an edge reaches further back than M")
        rows[i, i - j - 1] = 1.0
    return rows[1:]                                  # node 0 has nothing to link to


# M: the furthest back any edge reaches, over many random BFS orders of the training graphs.
def reach(g, order):
    position = {node: k for k, node in enumerate(order)}
    return max(abs(position[u] - position[v]) for u, v in g.edges)


M = max(reach(g, random_bfs_order(g)) for g in train for _ in range(200))
print(f"training graphs: {len(train)}, test graphs: {len(test)}, M = {M}")


class GraphRNN(nn.Module):
    def __init__(self, m, graph_hidden=64, edge_hidden=32):
        super().__init__()
        self.m = m
        self.graph_rnn = nn.GRU(m, graph_hidden, num_layers=2, batch_first=True)
        self.to_edge = nn.Linear(graph_hidden, edge_hidden)
        self.edge_rnn = nn.GRU(1, edge_hidden, batch_first=True)
        self.edge_out = nn.Linear(edge_hidden, 1)

    def edge_logits(self, h, previous_bits):
        """h: (B, graph_hidden); previous_bits: (B, m) the bits already written, shifted by one."""
        state = self.to_edge(h).unsqueeze(0)
        out, _ = self.edge_rnn(previous_bits.unsqueeze(-1), state)
        return self.edge_out(out).squeeze(-1)        # (B, m) one logit per bit

    def loss(self, batch):
        """batch: (B, L, m) adjacency vectors, end row included, zero padded."""
        start = torch.ones(batch.shape[0], 1, self.m)            # the "begin" input
        h, _ = self.graph_rnn(torch.cat([start, batch[:, :-1]], 1))
        B, L, m = batch.shape
        shifted = torch.cat([torch.ones(B * L, 1), batch.reshape(B * L, m)[:, :-1]], 1)
        logits = self.edge_logits(h.reshape(B * L, -1), shifted)
        return nn.functional.binary_cross_entropy_with_logits(logits, batch.reshape(B * L, m), reduction="none")

    @torch.no_grad()
    def sample(self, n_max=N_MAX + 4):
        g, x, state = nx.Graph(), torch.ones(1, 1, self.m), None
        g.add_node(0)
        for i in range(1, n_max + 1):
            h, state = self.graph_rnn(x, state)
            bits, edge_state, inp = [], self.to_edge(h[:, -1]).unsqueeze(0), torch.ones(1, 1, 1)
            for _ in range(self.m):
                out, edge_state = self.edge_rnn(inp, edge_state)
                bit = torch.bernoulli(torch.sigmoid(self.edge_out(out))).item()
                bits.append(bit)
                inp = torch.full((1, 1, 1), bit)
            if not any(bits):                         # an empty S_i ends the graph
                break
            g.add_node(i)
            for k, bit in enumerate(bits):
                if bit and i - k - 1 >= 0:
                    g.add_edge(i, i - k - 1)
            x = torch.tensor(bits, dtype=torch.float32).view(1, 1, -1)
        return g


def training_batch(size=32):
    rows = []
    for _ in range(size):
        g = random.choice(train)
        s = vectors(g, random_bfs_order(g), M)
        rows.append(np.vstack([s, np.zeros((1, M), np.float32)]))   # end-of-graph row
    L = max(len(r) for r in rows)
    batch = np.zeros((size, L, M), np.float32)
    mask = np.zeros((size, L, 1), np.float32)
    for b, r in enumerate(rows):
        batch[b, :len(r)] = r
        mask[b, :len(r)] = 1
    return torch.tensor(batch), torch.tensor(mask)


model = GraphRNN(M)
optimiser = torch.optim.Adam(model.parameters(), lr=0.003)
for step in range(1, 801):
    batch, mask = training_batch()
    per_bit = model.loss(batch).view(*batch.shape) * mask
    loss = per_bit.sum() / mask.sum()
    optimiser.zero_grad()
    loss.backward()
    optimiser.step()
    if step % 200 == 0:
        print(f"step {step}: loss per vector entry {loss.item():.4f}")


def configuration_baseline(rng):
    """Copy the degree sequence of a random training graph, wire the stubs at random."""
    while True:
        degrees = [d for _, d in random.choice(train).degree()]
        g = nx.configuration_model(degrees, seed=rng.randrange(10**9))
        g = nx.Graph(g)
        g.remove_edges_from(nx.selfloop_edges(g))
        if sorted(d for _, d in g.degree()) == sorted(degrees):
            return g                                 # keep only exact simple copies


def random_baseline(rng):
    """Same number of nodes and edges as a random training graph, edges anywhere."""
    t = random.choice(train)
    return nx.gnm_random_graph(t.number_of_nodes(), t.number_of_edges(), seed=rng.randrange(10**9))


def family(g):
    """'ring', 'ladder' or 'other'."""
    n = g.number_of_nodes()
    if n >= 3 and nx.is_connected(g) and nx.is_isomorphic(g, ring(n)):
        return "ring"
    if n % 2 == 0 and n >= 6 and nx.is_isomorphic(g, ladder(n // 2)):
        return "ladder"
    return "other"


def degree_histogram(g):
    h = np.zeros(N_MAX + 5)
    for _, d in g.degree():
        h[min(d, len(h) - 1)] += 1
    return h / max(1, h.sum())


def mmd2(xs, ys, sigma):
    """Squared maximum mean discrepancy with a Gaussian kernel on degree histograms."""
    k = lambda a, b: np.exp(-np.sum((a - b) ** 2) / (2 * sigma ** 2))
    kxx = np.mean([k(a, b) for a in xs for b in xs])
    kyy = np.mean([k(a, b) for a in ys for b in ys])
    kxy = np.mean([k(a, b) for a in xs for b in ys])
    return kxx + kyy - 2 * kxy


def report(name, graphs):
    fam = [family(g) for g in graphs]
    novel = sum(f != "other" and not any(nx.is_isomorphic(g, t) for t in train) for g, f in zip(graphs, fam))
    classes = []
    for g in graphs:
        if not any(nx.is_isomorphic(g, c) for c in classes):
            classes.append(g)
    ref = [degree_histogram(g) for g in test]
    hists = [degree_histogram(g) for g in graphs]
    connected = sum(nx.is_connected(g) for g in graphs if g.number_of_nodes() > 0)
    print(f"{name:22s} ring {fam.count('ring') / len(graphs):.2f}  ladder {fam.count('ladder') / len(graphs):.2f}  "
          f"connected {connected / len(graphs):.2f}  unique {len(classes) / len(graphs):.2f}  "
          f"novel ring/ladder {novel / len(graphs):.2f}  degree MMD2 (sigma 0.1 / 1) "
          f"{mmd2(hists, ref, 0.1):.3f} / {mmd2(hists, ref, 1.0):.4f}")
    return fam


model.eval()
rng = random.Random(1)
samples = {"GraphRNN": [model.sample() for _ in range(150)],
           "same degrees, rewired": [configuration_baseline(rng) for _ in range(150)],
           "same edge count": [random_baseline(rng) for _ in range(150)],
           "training graphs": [g.copy() for g in train]}
print("\nscored against the two test graphs (ring of 9, ladder of 2 x 5):")
families = {name: report(name, graphs) for name, graphs in samples.items()}
sizes = sorted({g.number_of_nodes() for g, f in zip(samples["GraphRNN"], families["GraphRNN"]) if f == "ring"})
print("ring sizes GraphRNN wrote:", sizes)

saved = {name: [{"n": g.number_of_nodes(), "edges": [list(e) for e in g.edges], "family": f}
                for g, f in list(zip(graphs, families[name]))[:24]] for name, graphs in samples.items()}
with open("graphrnn-samples.json", "w") as f:
    json.dump({"M": M, "samples": saved}, f, separators=(",", ":"))
print("saved graphrnn-samples.json")
