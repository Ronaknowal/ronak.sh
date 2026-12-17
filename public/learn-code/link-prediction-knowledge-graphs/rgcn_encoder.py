"""An R-GCN encoder with a DistMult decoder, compared with DistMult alone.

Needs NumPy and PyTorch (CPU). Keep kg_common.py, kg_embeddings.py and
geography-kg.json in the same folder.
    python rgcn_encoder.py
"""
import numpy as np
import torch

from kg_common import RELATIONS, corrupt, evaluate, known_answers, load_graph, split_triples
from kg_embeddings import DistMult, loss_fn, scorers, train

torch.set_num_threads(1)
R = len(RELATIONS)


def relation_matrices(triples, n_ent):
    """One n x n matrix per message type: relation r carries h -> t, its inverse t -> h.
    Row i averages over the senders of that type (1 / c_ir with c_ir = their number)."""
    A = torch.zeros(2 * R, n_ent, n_ent)
    for h, r, t in triples:
        A[r, t, h] = 1.0          # t receives from h along r
        A[R + r, h, t] = 1.0      # h receives from t along the inverse of r
    count = A.sum(-1, keepdim=True)
    return A / count.clamp(min=1)


class RGCNLayer(torch.nn.Module):
    """h_i' = W_0 h_i + sum_r sum_{j in N_i^r} (1/c_ir) W_r h_j, with W_r = sum_b a_rb V_b."""
    def __init__(self, dim_in, dim_out, n_types, n_bases):
        super().__init__()
        self.bases = torch.nn.Parameter(torch.randn(n_bases, dim_in, dim_out) / dim_in ** 0.5)
        self.coef = torch.nn.Parameter(torch.randn(n_types, n_bases) / n_bases ** 0.5)
        self.self_weight = torch.nn.Parameter(torch.randn(dim_in, dim_out) / dim_in ** 0.5)

    def forward(self, h, A):
        W = torch.einsum("rb,bio->rio", self.coef, self.bases)       # (types, in, out)
        messages = torch.einsum("rij,jd,rdo->io", A, h, W)            # sum over types and senders
        return h @ self.self_weight + messages


class RGCNDistMult(torch.nn.Module):
    """Learned input rows -> two R-GCN layers -> DistMult scores on the output rows."""
    def __init__(self, n_ent, dim=16, n_bases=4):
        super().__init__()
        self.inputs = torch.nn.Parameter(torch.empty(n_ent, dim).uniform_(-0.5, 0.5))
        self.layer1 = RGCNLayer(dim, dim, 2 * R, n_bases)
        self.layer2 = RGCNLayer(dim, dim, 2 * R, n_bases)
        self.rel = torch.nn.Parameter(torch.empty(R, dim).uniform_(-0.5, 0.5))
        self.ent = None

    def encode(self, A):
        self.ent = self.layer2(torch.relu(self.layer1(self.inputs, A)), A)
        return self.ent

    def score(self, h, r, t):
        return (self.ent[h] * self.rel[r] * self.ent[t]).sum(-1)


def train_rgcn(train_t, n_ent, seed, disjoint, epochs=800, negatives=16, share=0.5):
    """split (disjoint=True): each step, a random half of the training triples are scored and the
    other half carry the messages, so no scored triple is visible to the encoder.
    shared (disjoint=False): every training triple is both a message and a scored target."""
    torch.manual_seed(seed)
    rng = np.random.default_rng(seed)
    model = RGCNDistMult(n_ent)
    opt = torch.optim.Adam(model.parameters(), lr=0.01)
    for _ in range(epochs):
        if disjoint:
            pick = rng.random(len(train_t)) < share
            target, message = train_t[pick], train_t[~pick]
        else:
            target, message = train_t, train_t
        model.encode(relation_matrices(message, n_ent))
        neg = torch.as_tensor(corrupt(target, n_ent, negatives, rng))
        loss = loss_fn(model, torch.as_tensor(target), neg, 0.0)
        loss = loss + 1e-3 * (model.inputs.pow(2).sum() + model.rel.pow(2).sum())
        opt.zero_grad()
        loss.backward()
        opt.step()
    with torch.no_grad():
        model.encode(relation_matrices(train_t, n_ent))    # test time: all training triples, nothing held out
    return model, float(loss)


if __name__ == "__main__":
    entities, triples = load_graph()
    n_ent = len(entities)
    train_t, val_t, test_t = split_triples(triples, n_ent)
    tails, heads = known_answers(train_t, val_t, test_t)

    layer = RGCNLayer(16, 16, 2 * R, 4)
    total = sum(p.numel() for p in layer.parameters())
    print(f"one layer: {total} numbers (bases 4x16x16, coefficients {2 * R}x4, self 16x16)")
    print(f"without bases it would need {(2 * R + 1) * 16 * 16} numbers")

    A = relation_matrices(train_t, n_ent)
    paris, france = entities.index("Paris"), entities.index("France")
    sends = {RELATIONS[r % R] + ("" if r < R else " (inverse)"): int((A[r, paris] > 0).sum())
             for r in range(2 * R) if A[r, paris].sum() > 0}
    print("Paris receives messages along:", sends)
    print("senders of France along city_in:", [entities[j] for j in torch.nonzero(A[2, france]).flatten().tolist()],
          f"each weighted {A[2, france].max():.3f}")

    runs = {"DistMult": [], "R-GCN, split": [], "R-GCN, shared": []}
    for seed in [1, 2, 3]:
        model, _ = train("DistMult", train_t, n_ent, seed)
        runs["DistMult"].append(evaluate(*scorers(model, n_ent), test_t, tails, heads))
        for name, disjoint in [("R-GCN, split", True), ("R-GCN, shared", False)]:
            model, last = train_rgcn(train_t, n_ent, seed, disjoint)
            runs[name].append(evaluate(*scorers(model, n_ent), test_t, tails, heads))
            a = runs[name][-1]["all"]
            print(f"{name:14s} seed {seed}: loss {last:.3f}  test MRR {a['mrr']:.3f}  Hits@1 {a['hits1']:.3f}")

    print("\nfiltered test MRR, mean of three seeds")
    print(f"{'relation':14s}" + "".join(f"{k:>15s}" for k in runs))
    for name in RELATIONS + ["all"]:
        print(f"{name:14s}" + "".join(f"{np.mean([r[name]['mrr'] for r in got]):15.3f}" for got in runs.values()))
