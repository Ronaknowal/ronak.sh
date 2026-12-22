"""Author checks for numbers the lesson states that no programme prints.
Run from public/learn-code/vq-vae with python -B."""
import json, math, sys
import numpy as np
sys.path.insert(0, '.')
from vq_common import decode, encode, init_params, load_digit_splits

px, lab, tr, va, te = load_digit_splits()
d = json.load(open('code-priors.json')); mm = json.load(open('vq-models.json')); m = mm['main']
z = encode(init_params(16, 1), px[tr])
print(f"untrained encoder outputs (seed-1 start): min {z.min():.2f}, max {z.max():.2f}")
W, b, V, c = [np.array(d['network'][k]) for k in 'WbVc']
def net(code):
    s = 0.0
    for j in range(4):
        x = np.zeros(64)
        for i in range(j): x[i * 16 + code[i]] = 1
        sc = (np.tanh(x @ W + b) @ V + c)[j * 16:(j + 1) * 16]
        s += sc[code[j]] - sc.max() - np.log(np.exp(sc - sc.max()).sum())
    return -s
te_c = np.array(m['codes']['test'])
pq = np.log(np.array(d['per_quarter'])); cf = np.log(np.array(d['chain_first'])); cp = np.log(np.array(d['chain_pairs']))
cost = {'uniform': np.full(len(te_c), 4 * math.log(16)), 'per quarter': -pq[np.arange(4), te_c].sum(1),
        'chain': -(cf[te_c[:, 0]] + sum(cp[j - 1, te_c[:, j - 1], te_c[:, j]] for j in range(1, 4))),
        'network': np.array([net(r) for r in te_c])}
names = list(cost)
for a, bb in zip(names, names[1:]):
    dd = cost[a] - cost[bb]
    print(f"{a} - {bb}: {dd.mean():.3f} nats, standard error {dd.std(ddof=1) / math.sqrt(len(dd)):.3f}, ratio {dd.mean() / (dd.std(ddof=1) / math.sqrt(len(dd))):.1f}")
for r in [0.641, 0.370, 0.337, 0.153]:
    print(f"binomial standard error of an off-data rate {r} over 1,000 draws: {math.sqrt(r * (1 - r) / 1000):.4f}")
p = {k: np.array(v) for part in ('encoder', 'decoder') for k, v in m[part].items()}; E = np.array(m['codebook'])
for code in ([15, 8, 5, 2], [15, 6, 5, 2], [15, 8, 5, 4]):
    img = decode(p, E[np.array([code])]); dist = np.sqrt(((img - px[tr]) ** 2).mean(1)).min()
    print(f"code {code}: network {net(code) / math.log(2):.2f} bits, nearest training image {dist:.4f}, {'off' if dist > d['threshold'] else 'on'} the data")
print("first training image label:", mm['labels']['train'][0], "code", m['codes']['train'][0])
print(f"practice 3: {64 * math.log(512):.2f} nats, bound {-1200 - 64 * math.log(512):.2f}; 300 bits = {300 * math.log(2):.2f} nats, bound {-1200 - 300 * math.log(2):.2f}")
h = -sum(q * math.log(q) for q in (0.6, 0.3, 0.1)); print(f"practice 5: entropy {h:.4f} nats, perplexity {math.exp(h):.3f}, {h / math.log(2):.3f} bits, log2 5 = {math.log2(5):.3f}")
code = np.array([[15, 8, 5, 2]])
print(f"[15, 8, 5, 2]: per quarter {-pq[np.arange(4), code].sum() / math.log(2):.2f} bits, chain {-(cf[15] + cp[0, 15, 8] + cp[1, 8, 5] + cp[2, 5, 2]) / math.log(2):.2f} bits")
# Off-data rate among copied and non-copied network samples (a fresh set of 4,000 draws, seed 3).
rng = np.random.default_rng(3); train_set = {tuple(r) for r in m['codes']['train']}
out = np.zeros((4000, 4), int)
for j in range(4):
    X = np.zeros((4000, 64))
    for i in range(j): X[np.arange(4000), i * 16 + out[:, i]] = 1
    sc = (np.tanh(X @ W + b) @ V + c)[:, j * 16:(j + 1) * 16]; pr = np.exp(sc - sc.max(1, keepdims=True)); pr /= pr.sum(1, keepdims=True)
    out[:, j] = (rng.random((4000, 1)) > pr.cumsum(1)).sum(1).clip(0, 15)
imgs = decode(p, E[out]); d2 = (imgs ** 2).sum(1)[:, None] + (px[tr] ** 2).sum(1)[None] - 2 * imgs @ px[tr].T
dist = np.sqrt(np.maximum(d2.min(1), 0) / 64); off = dist > d['threshold']; cp_ = np.array([tuple(r) in train_set for r in out])
print(f"network, 4,000 fresh draws: copies {cp_.mean():.3f}; off the data {off.mean():.3f}; among copies {off[cp_].mean():.3f}; among the rest {off[~cp_].mean():.3f}")
