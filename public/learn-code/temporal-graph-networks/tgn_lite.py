"""A small Temporal Graph Network trained on the edit log. Needs NumPy and PyTorch (CPU).

Parts, as in Rossi et al. (2020):
- memory: one vector per node, updated by a GRU after each event that involves the node;
- message: [own memory, partner's memory, encoded time since the node's last update, edit text];
- last-message aggregator and a raw-message store, so that a batch is predicted from the
  memory left by earlier batches and the GRU still receives a gradient;
- embedding: one temporal attention layer over the node's 10 most recent earlier events;
- decoder: a small MLP that scores an (editor, page) pair.

The programme trains three variants with three seeds, ranks the test events, and runs two
experiments: changing the batch size at prediction time, and a model that reads each batch
before predicting it. Writes tgn-results.json and test-scores.json.
"""
import json
import time
from pathlib import Path

import numpy as np
import torch
from torch import nn

from temporal_common import EDITORS, NUM_NODES, PAGES, chronological_split, load_stream, mrr, negatives, rank

DIM, TIME_DIM, TEXT_DIM, NEIGHBOURS = 16, 8, 4, 10
EPOCHS, BATCH, LR = 15, 50, 0.003
torch.set_num_threads(1)


class TimeEncoder(nn.Module):
    """phi(gap) = cos(gap * w + b): one learned frequency w and phase b per coordinate."""
    def __init__(self, dim):
        super().__init__()
        self.w = nn.Parameter(10.0 ** -torch.linspace(0, 2, dim))   # periods from about 6 to 600 days
        self.b = nn.Parameter(torch.zeros(dim))

    def forward(self, gap):
        return torch.cos(gap[..., None] * self.w + self.b)


class Neighbours:
    """The most recent events of every node. A batch is inserted only after it has been predicted."""
    def __init__(self):
        self.lists = [[] for _ in range(NUM_NODES)]

    def insert(self, src, dst, t, eid):
        for a, b, tt, e in zip(src, dst, t, eid):
            for u, v in ((a, b), (b, a)):
                self.lists[u] = (self.lists[u] + [(v, tt, e)])[-NEIGHBOURS:]

    def gather(self, nodes):
        nbr = np.zeros((len(nodes), NEIGHBOURS), int)
        tim = np.zeros((len(nodes), NEIGHBOURS))
        eid = np.zeros((len(nodes), NEIGHBOURS), int)
        mask = np.zeros((len(nodes), NEIGHBOURS), bool)
        for row, u in enumerate(nodes):
            for col, (v, tt, e) in enumerate(self.lists[u]):
                nbr[row, col], tim[row, col], eid[row, col], mask[row, col] = v, tt, e, True
        return torch.tensor(nbr), torch.tensor(tim, dtype=torch.float32), torch.tensor(eid), torch.tensor(mask)


class TGN(nn.Module):
    def __init__(self, use_memory=True, use_attention=True):
        super().__init__()
        self.use_memory, self.use_attention = use_memory, use_attention
        self.time = TimeEncoder(TIME_DIM)
        self.gru = nn.GRUCell(2 * DIM + TIME_DIM + TEXT_DIM, DIM)
        self.q = nn.Linear(DIM + TIME_DIM, DIM)
        self.k = nn.Linear(DIM + TEXT_DIM + TIME_DIM, DIM)
        self.v = nn.Linear(DIM + TEXT_DIM + TIME_DIM, DIM)
        self.out = nn.Sequential(nn.Linear(2 * DIM, DIM), nn.ReLU(), nn.Linear(DIM, DIM))
        self.dec_src, self.dec_dst = nn.Linear(DIM, DIM), nn.Linear(DIM, DIM)
        self.dec_out = nn.Linear(DIM, 1)

    def reset_state(self):
        self.memory = torch.zeros(NUM_NODES, DIM)
        self.last = torch.zeros(NUM_NODES)
        self.raw = {}                    # node -> (own memory, partner memory, time, event id)
        self.neighbours = Neighbours()

    def updated_memory(self, text):
        """Apply the stored raw messages: the GRU runs here, inside the batch, so it gets a gradient."""
        memory, last = self.memory.clone(), self.last.clone()
        if self.use_memory and self.raw:
            nodes = torch.tensor(list(self.raw))
            own = torch.stack([self.raw[n][0] for n in self.raw])
            other = torch.stack([self.raw[n][1] for n in self.raw])
            t = torch.tensor([self.raw[n][2] for n in self.raw], dtype=torch.float32)
            e = text[[self.raw[n][3] for n in self.raw]]
            x = torch.cat([own, other, self.time(t - last[nodes]), e], dim=1)
            memory[nodes] = self.gru(x, memory[nodes])
            last[nodes] = t
        return memory, last

    def store_raw(self, memory, src, dst, t, eid):
        """Keep each node's LAST event of the batch, with both memories as they were at its start."""
        for a, b, tt, e in zip(src, dst, t, eid):
            self.raw[a] = (memory[a].detach(), memory[b].detach(), float(tt), int(e))
            self.raw[b] = (memory[b].detach(), memory[a].detach(), float(tt), int(e))

    def embed(self, memory, nodes, t, text):
        """Temporal attention for every (node, time) query over the node's earlier events."""
        s = memory[nodes]
        if not self.use_attention:
            return s
        nbr, tim, eid, mask = self.neighbours.gather(nodes.tolist())
        gap = (t[:, None] - tim).clamp(min=0)
        q = self.q(torch.cat([s, self.time(torch.zeros(len(nodes)))], dim=1))
        c = torch.cat([memory[nbr], text[eid], self.time(gap)], dim=2)
        k, v = self.k(c), self.v(c)
        score = (k @ q[:, :, None]).squeeze(2) / DIM ** 0.5
        score = score.masked_fill(~mask, -1e9)
        alpha = torch.softmax(score, dim=1) * mask.any(1, keepdim=True)
        read = (alpha[:, :, None] * v).sum(1)
        return self.out(torch.cat([s, read], dim=1))

    def decode(self, z_src, z_dst):
        return self.dec_out(torch.relu(self.dec_src(z_src) + self.dec_dst(z_dst))).squeeze(-1)

    def process(self, batch, data, leak=False, score_all=False):
        """One batch in time order. Returns the training loss, or the score of every page."""
        src, page, t, text = data
        dst = page[batch] + EDITORS
        memory, last = self.updated_memory(text)
        if leak:                           # the bug: the batch's own events enter memory and neighbours first
            self.raw = {}
            self.store_raw(memory, src[batch], dst, t[batch], batch)
            self.memory, self.last = memory, last
            memory, last = self.updated_memory(text)
            self.raw = {}
            self.neighbours.insert(src[batch], dst, t[batch], batch)
        tb = torch.tensor(t[batch], dtype=torch.float32)
        if not score_all:                  # training: the true page and one random other page
            neg = (page[batch] + np.random.randint(1, PAGES, len(batch))) % PAGES + EDITORS
            nodes = torch.tensor(np.concatenate([src[batch], dst, neg]))
            z = self.embed(memory, nodes, tb.repeat(3), text).view(3, len(batch), DIM)
            pos, ngt = self.decode(z[0], z[1]), self.decode(z[0], z[2])
            out = nn.functional.binary_cross_entropy_with_logits(torch.cat([pos, ngt]),
                                                                torch.cat([torch.ones_like(pos), torch.zeros_like(ngt)]))
        else:                              # evaluation: every page for every event of the batch
            nodes = torch.tensor(np.concatenate([src[batch], np.tile(np.arange(PAGES) + EDITORS, len(batch))]))
            times = torch.cat([tb, tb.repeat_interleave(PAGES)])
            z = self.embed(memory, nodes, times, text)
            z_src, z_page = z[:len(batch)], z[len(batch):].view(len(batch), PAGES, DIM)
            out = self.decode(z_src[:, None, :].expand(-1, PAGES, -1), z_page)
        if not leak:
            self.raw = {}
            self.store_raw(memory, src[batch], dst, t[batch], batch)
            self.neighbours.insert(src[batch], dst, t[batch], batch)
        self.memory, self.last = memory.detach(), last.detach()
        return out


def batches(index, size):
    return [index[i:i + size] for i in range(0, len(index), size)]


def build(seed, use_memory=True, use_attention=True):
    """Seed every random number generator, then create the model."""
    torch.manual_seed(seed)
    np.random.seed(seed)
    return TGN(use_memory, use_attention)


def train(model, data, train_idx, leak=False):
    opt = torch.optim.Adam(model.parameters(), lr=LR)
    for epoch in range(EPOCHS):
        model.reset_state()
        total = 0.0
        for b in batches(train_idx, BATCH):
            loss = model.process(b, data, leak)
            opt.zero_grad()
            loss.backward()
            opt.step()
            total += float(loss) * len(b)
    return total / len(train_idx)


@torch.no_grad()
def replay(model, data, splits, size=BATCH, leak=False):
    """Rebuild memory over the training events, then predict validation and test events in
    order. Memory keeps absorbing each batch AFTER it has been predicted; weights stay fixed."""
    model.reset_state()
    scores = {}
    for name, idx in splits:
        for b in batches(idx, size):
            out = model.process(b, data, leak, score_all=name != "train")
            if name != "train":
                scores.update({int(i): out[j].numpy() for j, i in enumerate(b)})
    return scores


def edgebank_scores(data, idx):
    """1 for every page the editor edited at any earlier time, 0 otherwise."""
    src, page, _, _ = data
    seen, scores = set(), {}
    for i in range(len(src)):
        if i in idx:
            scores[i] = np.array([1.0 if (src[i], p) in seen else 0.0 for p in range(PAGES)])
        seen.add((src[i], page[i]))
    return scores


def metrics(scores, data, test_idx, train_pairs):
    src, page, _, _ = data
    ranks = {"all": [], "random": [], "historical": []}
    for i in test_idx:
        s, p = scores[i], page[i]
        rand_neg, hist_neg, _ = negatives(src[i], p, train_pairs, i)
        ranks["all"].append(rank(s[p], np.delete(s, p)))
        ranks["random"].append(rank(s[p], s[rand_neg]))
        ranks["historical"].append(rank(s[p], s[hist_neg]))
    return {k: round(mrr(v), 4) for k, v in ranks.items()}


def main():
    start = time.time()
    src, page, t, text = load_stream()
    data = (src, page, t, torch.tensor(text, dtype=torch.float32))
    tr, va, te = chronological_split(t)
    splits = [("train", tr), ("val", va), ("test", te)]
    train_pairs = {(src[i], page[i]) for i in tr}
    print(f"events {len(t)}: train {len(tr)}, validation {len(va)}, test {len(te)}; batch {BATCH}, epochs {EPOCHS}")

    results = {"EdgeBank": metrics(edgebank_scores(data, set(te)), data, te, train_pairs)}
    print("\ntest MRR against:            all 19 | 5 random | 5 historical")
    r = results["EdgeBank"]
    print(f"EdgeBank                       {r['all']:.3f} |    {r['random']:.3f} |        {r['historical']:.3f}")
    variants = {"memory + attention": (True, True), "memory only": (True, False), "attention only": (False, True)}
    saved = {}
    for name, (mem, att) in variants.items():
        results[name] = []
        for seed in (1, 2, 3):
            model = build(seed, mem, att)
            loss = train(model, data, tr)
            scores = replay(model, data, splits)
            m = metrics(scores, data, te, train_pairs)
            m.update(seed=seed, loss=round(loss, 4), val_all=metrics(scores, data, va, train_pairs)["all"])
            results[name].append(m)
            print(f"{name:<19} seed {seed}: {m['all']:.3f} |    {m['random']:.3f} |        {m['historical']:.3f}   (loss {loss:.3f})")
            saved[(name, seed)] = (model, scores)

    results["batch size at prediction time"] = {}
    print("\nmemory + attention, trained with batches of 50; test MRR (all 19) when predicting with other batch sizes:")
    print("  batch    seed 1  seed 2  seed 3")
    for size in (1, 10, 50, 200, 1000):
        row = [metrics(replay(saved[("memory + attention", seed)][0], data, splits, size), data, te, train_pairs)
               for seed in (1, 2, 3)]
        results["batch size at prediction time"][size] = row
        print(f"  {size:>5}   " + "   ".join(f"{m['all']:.3f}" for m in row))

    leaky = build(1)
    loss = train(leaky, data, tr, leak=True)
    with_leak = metrics(replay(leaky, data, splits, leak=True), data, te, train_pairs)
    honest = metrics(replay(leaky, data, splits), data, te, train_pairs)
    results["reads its own batch"] = {"loss": round(loss, 4), "with the leak": with_leak, "without the leak": honest}
    print(f"\nmodel trained while reading each batch before predicting it (loss {loss:.3f}):")
    print(f"  evaluated the same way: test MRR {with_leak['all']:.3f};  evaluated honestly: {honest['all']:.3f}")

    folder = Path(__file__).parent
    (folder / "tgn-results.json").write_text(json.dumps(results, indent=1), encoding="utf-8")
    eb = edgebank_scores(data, set(te))
    rows = []
    for i in te:
        rand_neg, hist_neg, n_hist = negatives(src[i], page[i], train_pairs, i)
        rows.append({"editor": int(src[i]), "page": int(page[i]), "day": round(float(t[i]), 3),
                     "random": rand_neg.tolist(), "historical": hist_neg.tolist(), "historical_found": int(n_hist),
                     "tgn": [round(float(v), 3) for v in saved[("memory + attention", 1)][1][int(i)]],
                     "no_memory": [round(float(v), 3) for v in saved[("attention only", 1)][1][int(i)]],
                     "edgebank": eb[int(i)].astype(int).tolist()})
    (folder / "test-scores.json").write_text(json.dumps({"events": rows}, separators=(",", ":")), encoding="utf-8")
    print(f"\nsaved tgn-results.json and test-scores.json ({time.time() - start:.0f} s)")


if __name__ == "__main__":
    main()
