"""Train TransE, RotatE and DistMult on the geography graph and rank the held-out triples.

Needs NumPy and PyTorch (CPU). Keep kg_common.py and geography-kg.json in the same folder.
    python kg_embeddings.py
"""
import json
import math
from pathlib import Path

import numpy as np
import torch

from kg_common import RELATIONS, corrupt, evaluate, known_answers, load_graph, split_triples

torch.set_num_threads(1)


class TransE(torch.nn.Module):
    """A relation is a translation: h + r should land on t. Score = -||h + r - t||."""
    def __init__(self, n_ent, n_rel, dim):
        super().__init__()
        self.ent = torch.nn.Parameter(torch.empty(n_ent, dim).uniform_(-0.5, 0.5))
        self.rel = torch.nn.Parameter(torch.empty(n_rel, dim).uniform_(-0.5, 0.5))

    def score(self, h, r, t):
        """h, r, t: index tensors of equal shape (broadcasting allowed)."""
        return -(self.ent[h] + self.rel[r] - self.ent[t]).norm(dim=-1)


class RotatE(torch.nn.Module):
    """A relation is a rotation of each complex coordinate: h * r should land on t.
    r has modulus 1, so it is stored as one angle per complex coordinate."""
    def __init__(self, n_ent, n_rel, dim):
        super().__init__()
        self.re = torch.nn.Parameter(torch.empty(n_ent, dim).uniform_(-0.5, 0.5))
        self.im = torch.nn.Parameter(torch.empty(n_ent, dim).uniform_(-0.5, 0.5))
        self.angle = torch.nn.Parameter(torch.empty(n_rel, dim).uniform_(-math.pi, math.pi))

    def score(self, h, r, t):
        c, s = torch.cos(self.angle[r]), torch.sin(self.angle[r])
        re = self.re[h] * c - self.im[h] * s - self.re[t]       # real part of h*r - t
        im = self.re[h] * s + self.im[h] * c - self.im[t]       # imaginary part
        return -torch.sqrt(re ** 2 + im ** 2 + 1e-9).sum(-1)     # minus the sum of moduli


class DistMult(torch.nn.Module):
    """A relation weights each coordinate: score = sum_i h_i r_i t_i. Swapping h and t
    gives the same sum, so every relation it scores is symmetric."""
    def __init__(self, n_ent, n_rel, dim):
        super().__init__()
        self.ent = torch.nn.Parameter(torch.empty(n_ent, dim).uniform_(-0.5, 0.5))
        self.rel = torch.nn.Parameter(torch.empty(n_rel, dim).uniform_(-0.5, 0.5))

    def score(self, h, r, t):
        return (self.ent[h] * self.rel[r] * self.ent[t]).sum(-1)


def loss_fn(model, pos, neg, margin):
    """Push true triples above -margin and corrupted ones below it (logistic loss).
    For DistMult the margin is 0: its scores are not distances."""
    sp = model.score(pos[:, 0], pos[:, 1], pos[:, 2])
    sn = model.score(neg[:, 0], neg[:, 1], neg[:, 2])
    return -torch.nn.functional.logsigmoid(sp + margin).mean() - torch.nn.functional.logsigmoid(-(sn + margin)).mean()


def train(kind, train_triples, n_ent, seed, epochs=400, dim=16, negatives=16):
    torch.manual_seed(seed)
    rng = np.random.default_rng(seed)
    model = {"TransE": lambda: TransE(n_ent, len(RELATIONS), dim),
             "RotatE": lambda: RotatE(n_ent, len(RELATIONS), dim // 2),   # 8 complex = 16 real numbers
             "DistMult": lambda: DistMult(n_ent, len(RELATIONS), dim)}[kind]()
    margin = 0.0 if kind == "DistMult" else 3.0
    opt = torch.optim.Adam(model.parameters(), lr=0.02)
    pos = torch.as_tensor(train_triples)
    for _ in range(epochs):
        neg = torch.as_tensor(corrupt(train_triples, n_ent, negatives, rng))
        loss = loss_fn(model, pos, neg, margin)
        if kind == "DistMult":
            loss = loss + 1e-3 * (model.ent.pow(2).sum() + model.rel.pow(2).sum())
        opt.zero_grad()
        loss.backward()
        opt.step()
    return model, float(loss)


def scorers(model, n_ent):
    every = torch.arange(n_ent)
    def tails(h, r):
        with torch.no_grad():
            return model.score(torch.full_like(every, int(h)), torch.full_like(every, int(r)), every).numpy()
    def heads(r, t):
        with torch.no_grad():
            return model.score(every, torch.full_like(every, int(r)), torch.full_like(every, int(t))).numpy()
    return tails, heads


if __name__ == "__main__":
    entities, triples = load_graph()
    n_ent = len(entities)
    train_t, val_t, test_t = split_triples(triples, n_ent)
    tails, heads = known_answers(train_t, val_t, test_t)
    print(f"entities {n_ent}, relations {len(RELATIONS)}, triples {len(triples)}")
    print(f"training {len(train_t)}, validation {len(val_t)}, test {len(test_t)}")
    counts = {name: int((test_t[:, 1] == i).sum()) for i, name in enumerate(RELATIONS)}
    print("test triples per relation:", counts)

    results, queries = {}, {"entities": entities, "relations": RELATIONS,
                            "train": train_t.tolist(), "validation": val_t.tolist(), "test": test_t.tolist()}
    for kind in ["TransE", "RotatE", "DistMult"]:
        for seed in [1, 2, 3]:
            model, last = train(kind, train_t, n_ent, seed)
            if seed == 1:      # every candidate's score for every test query, for the ranking lab
                tail_s, head_s = scorers(model, n_ent)
                queries[kind] = [[np.round(tail_s(h, r), 6).tolist(), np.round(head_s(r, t), 6).tolist()]
                                 for h, r, t in test_t]
            report = evaluate(*scorers(model, n_ent), test_t, tails, heads)
            valid = evaluate(*scorers(model, n_ent), val_t, tails, heads)
            results.setdefault(kind, []).append({"seed": seed, "final_loss": last, "validation_mrr": valid["all"]["mrr"], "test": report})
            a = report["all"]
            print(f"{kind:8s} seed {seed}: loss {last:.3f}  val MRR {valid['all']['mrr']:.3f}  "
                  f"test MRR {a['mrr']:.3f} (raw {a['raw_mrr']:.3f})  Hits@1 {a['hits1']:.3f}  Hits@10 {a['hits10']:.3f}")

    print("\nfiltered test MRR per relation, mean of three seeds")
    print(f"{'relation':14s}" + "".join(f"{k:>10s}" for k in results))
    for name in RELATIONS:
        row = [np.mean([run["test"][name]["mrr"] for run in runs]) for runs in results.values()]
        print(f"{name:14s}" + "".join(f"{v:10.3f}" for v in row))

    folder = Path(__file__).parent
    (folder / "kg-embedding-results.json").write_text(json.dumps(results, indent=1), encoding="utf-8")
    (folder / "test-query-scores.json").write_text(json.dumps(queries), encoding="utf-8")
    print("\nsaved kg-embedding-results.json and test-query-scores.json")
