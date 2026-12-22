"""Priors over the four-index codes of the K = 16 model, the bound each one gives, and samples.

Four priors, from none to a small network, all fitted to the codes of the 1,257 training images:
  uniform      every index equally likely in every quarter: no training at all;
  per quarter  how often each index occurs in each quarter, counted;
  chain        each quarter given the one before it in reading order, counted;
  network      each quarter given all the quarters before it, a small PyTorch network.
Counted priors add a pseudo-count alpha to every cell, chosen on the validation codes.
Reads vq-models.json, writes code-priors.json.
"""
import json
import math

import numpy as np
import torch
import torch.nn as nn

from vq_common import HERE, decode, load_digit_splits, rounded

torch.set_num_threads(1)
pixels, labels, tr, va, te = load_digit_splits()
saved = json.loads((HERE / "vq-models.json").read_text())
main = saved["main"]
K = main["K"]
p = {k: np.array(v) for part in ("encoder", "decoder") for k, v in main[part].items()}
E = np.array(main["codebook"])
codes = {k: np.array(v) for k, v in main["codes"].items()}
ALPHAS = [0.01, 0.03, 0.1, 0.3, 1.0, 3.0]


def per_quarter(alpha):
    counts = np.stack([np.bincount(codes["train"][:, j], minlength=K) for j in range(4)]) + alpha
    return np.log(counts / counts.sum(1, keepdims=True))                      # (4, K)


def per_quarter_logp(table, c):
    return table[np.arange(4), c].sum(1)


def chain(alpha):
    first = per_quarter(alpha)[0]
    pairs = np.full((3, K, K), alpha)
    for j in range(1, 4):
        np.add.at(pairs[j - 1], (codes["train"][:, j - 1], codes["train"][:, j]), 1)
    return first, np.log(pairs / pairs.sum(2, keepdims=True))                 # (3, previous, next)


def chain_logp(model, c):
    first, pairs = model
    return first[c[:, 0]] + sum(pairs[j - 1, c[:, j - 1], c[:, j]] for j in range(1, 4))


class Network(nn.Module):
    """p(index of quarter j | indices of quarters before j): the indices before j, one-hot, with the
    later ones masked to zero, go through one tanh layer to 16 scores for each quarter."""

    def __init__(self, hidden=48):
        super().__init__()
        self.hidden = nn.Linear(4 * K, hidden)
        self.heads = nn.Linear(hidden, 4 * K)
        self.register_buffer("mask", torch.tril(torch.ones(4, 4), -1).repeat_interleave(K, 1))   # row j sees quarters < j

    def logits(self, c):
        onehot = nn.functional.one_hot(c, K).float().reshape(len(c), 1, 4 * K)
        h = torch.tanh(self.hidden(onehot * self.mask))                            # (n, 4, hidden)
        out = self.heads(h).reshape(len(c), 4, 4, K)
        return out[:, torch.arange(4), torch.arange(4)]                            # head j for quarter j

    def logp(self, c):
        return torch.log_softmax(self.logits(c), -1).gather(2, c[..., None])[..., 0].sum(1)


def fit_network(seed=5, steps=4000):
    torch.manual_seed(seed)
    net = Network()
    opt = torch.optim.Adam(net.parameters(), lr=3e-3, weight_decay=1e-4)
    gen = torch.Generator().manual_seed(seed)
    train, val = torch.tensor(codes["train"]), torch.tensor(codes["val"])
    best, state = math.inf, None
    for t in range(1, steps + 1):
        batch = train[torch.randint(len(train), (100,), generator=gen)]
        loss = -net.logp(batch).mean()
        opt.zero_grad()
        loss.backward()
        opt.step()
        if t % 100 == 0:
            with torch.no_grad():
                score = -net.logp(val).mean().item()
            if score < best:
                best, state, best_t = score, {k: v.clone() for k, v in net.state_dict().items()}, t
    net.load_state_dict(state)
    return net, best_t


# 1. Fit the priors; choose alpha on the validation codes.
print("validation code cost, nats per image, for each pseudo-count alpha")
print("alpha        " + "  ".join(f"{a:6g}" for a in ALPHAS))
val_q = [-per_quarter_logp(per_quarter(a), codes["val"]).mean() for a in ALPHAS]
val_c = [-chain_logp(chain(a), codes["val"]).mean() for a in ALPHAS]
print("per quarter  " + "  ".join(f"{v:6.3f}" for v in val_q))
print("chain        " + "  ".join(f"{v:6.3f}" for v in val_c))
a_q, a_c = ALPHAS[int(np.argmin(val_q))], ALPHAS[int(np.argmin(val_c))]
print(f"chosen: alpha = {a_q:g} per quarter, {a_c:g} for the chain")
table, pairs = per_quarter(a_q), chain(a_c)
net, best_t = fit_network()
print(f"network: 4 x 16 one-hot inputs -> 48 tanh -> 4 x 16 scores, {sum(w.numel() for w in net.parameters()):,} weights, "
      f"best validation cost at step {best_t}")

logp = {
    "uniform": lambda c: np.full(len(c), -4 * math.log(K)),
    "per quarter": lambda c: per_quarter_logp(table, c),
    "chain": lambda c: chain_logp(pairs, c),
    "network": lambda c: net.logp(torch.tensor(c)).detach().double().numpy(),
}

# 2. Code cost and the bound log p(x) >= log p(x | z_q) + log p(z_q) on the test images.
recon = {k: decode(p, E[codes[k]]) for k in ("train", "test")}
sx2 = ((pixels[tr] - recon["train"]) ** 2).mean()            # decoder noise, fitted on training images
sse = ((pixels[te] - recon["test"]) ** 2).sum(1)
log_px_given_z = -32 * math.log(2 * math.pi * sx2) - sse / (2 * sx2)
print(f"\ndecoder noise fitted on the training images: s_x = {math.sqrt(sx2):.4f}")
print(f"test images: log p(x | z_q) = {log_px_given_z.mean():.2f} nats per image on average")
print("\nprior        train cost   test cost (nats)   test cost (bits)   bound on log p(x), test")
results = {}
for name, fn in logp.items():
    train_cost, test_cost = -fn(codes["train"]).mean(), -fn(codes["test"])
    bound = log_px_given_z - test_cost
    print(f"{name:12s} {train_cost:8.3f}     {test_cost.mean():8.3f}          {test_cost.mean() / math.log(2):8.3f}          {bound.mean():8.2f}")
    results[name] = {"train_cost": float(train_cost), "test_cost": float(test_cost.mean()), "bound": float(bound.mean())}
names = list(logp)
print("\ndifference in test cost between neighbouring priors, nats per image, with its standard error over the test images")
for a, b in zip(names, names[1:]):
    diff = -logp[a](codes["test"]) + logp[b](codes["test"])
    print(f"  {a} - {b}: {diff.mean():.3f} +- {diff.std(ddof=1) / math.sqrt(len(diff)):.3f}")


# 3. Samples: 1,000 four-index codes from each prior, decoded and audited as in the VAE lesson.
def draw(name, n, rng):
    out = np.zeros((n, 4), dtype=int)
    for j in range(4):
        if name == "uniform":
            probs = np.full((n, K), 1.0 / K)
        elif name == "per quarter":
            probs = np.tile(np.exp(table[j]), (n, 1))
        elif name == "chain":
            probs = np.tile(np.exp(pairs[0]), (n, 1)) if j == 0 else np.exp(pairs[1][j - 1, out[:, j - 1]])
        else:
            with torch.no_grad():
                probs = torch.softmax(net.logits(torch.tensor(out))[:, j], -1).double().numpy()
        cum = probs.cumsum(1)
        out[:, j] = np.minimum((rng.random((n, 1)) * cum[:, -1:] > cum).sum(1), K - 1)
    return out


def nearest(images, refs):
    d2 = (images ** 2).sum(1)[:, None] + (refs ** 2).sum(1)[None, :] - 2 * images @ refs.T
    i = d2.argmin(axis=1)
    return np.sqrt(np.maximum(d2[np.arange(len(images)), i], 0) / images.shape[1]), i


test_dist, _ = nearest(recon["test"], pixels[tr])
threshold = float(np.quantile(test_dist, 0.95))
train_codes = {tuple(c) for c in codes["train"]}
print(f"\noff the data: farther from every training image than 95% of decoded test images (RMS distance {threshold:.4f})")
print(f"distinct codes among the {len(tr)} training images: {len(train_codes)}")
for split in ("val", "test"):
    match = np.array([tuple(r) in train_codes for r in codes[split]])
    line = f"held-out baseline, {split}: {match.sum()} of {len(match)} images ({match.mean():.3f}) have exactly the code of a training image"
    if split == "test":
        off_t = test_dist > threshold
        line += f"; off the data among them {off_t[match].mean():.3f}, among the rest {off_t[~match].mean():.3f}"
        results["held-out"] = {"match": float(match.mean()), "off_match": float(off_t[match].mean()), "off_rest": float(off_t[~match].mean())}
    print(line)
print("prior        off the data   copies of a training code   off: copies / the rest   distinct codes   digits 0-9 among on-data images")
for name in logp:
    rng = np.random.default_rng(42)
    c = draw(name, 1000, rng)
    dist, idx = nearest(decode(p, E[c]), pixels[tr])
    off = dist > threshold
    is_copy = np.array([tuple(row) in train_codes for row in c])
    copies = is_copy.mean()
    counts = np.bincount(labels[tr][idx[~off]], minlength=10)
    split = f"{off[is_copy].mean():.3f} / {off[~is_copy].mean():.3f}"
    print(f"{name:12s} {off.mean():8.3f}       {copies:8.3f}                    {split}            {len({tuple(r) for r in c}):4d}          {counts.tolist()}")
    results[name].update({"off": float(off.mean()), "copies": float(copies), "off_copies": float(off[is_copy].mean()),
                          "off_rest": float(off[~is_copy].mean()), "counts": counts.tolist()})

# 4. Saved for the drawings: the priors' parameters, the yardstick and the training images.
sd = {k: v.numpy() for k, v in net.state_dict().items()}
out = {"K": K, "threshold": threshold, "alpha": {"per quarter": a_q, "chain": a_c},
       "per_quarter": rounded(np.exp(table), 6), "chain_first": rounded(np.exp(pairs[0]), 6), "chain_pairs": rounded(np.exp(pairs[1]), 6),
       "network": {"W": rounded(sd["hidden.weight"].T), "b": rounded(sd["hidden.bias"]),
                   "V": rounded(sd["heads.weight"].T), "c": rounded(sd["heads.bias"])},
       "train_pixels": ["".join(chr(97 + int(round(v * 16))) for v in row) for row in pixels[tr]],
       "results": results}
(HERE / "code-priors.json").write_text(json.dumps(out, separators=(",", ":")))
print("\nwrote code-priors.json")
