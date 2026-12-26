"""The small detector shared by every arm: a network 102 -> 128 -> 64 -> kinds + background on grid windows.
No box regression: a box is always one of the 1,815 grid windows."""
import numpy as np
import moths as M
NC = M.NC
BG_LEVEL = 0.4      # windows below this IoU with every named moth are background
BG_NEAR = True      # half of the background windows touch a moth a little

def init_net(rng, d_in, hidden, d_out):
    sizes = [d_in] + list(hidden) + [d_out]
    return [[(rng.normal(size=(a, b)) * np.sqrt(2.0 / a)).astype(np.float32), np.zeros(b, np.float32)] for a, b in zip(sizes[:-1], sizes[1:])]

def forward(net, X):
    """Activations of every layer; ReLU on all but the last."""
    acts = [X]
    for i, (W, b) in enumerate(net):
        Z = acts[-1] @ W + b
        acts.append(np.maximum(Z, 0) if i < len(net) - 1 else Z)
    return acts

def hidden(net, X):
    """The 64 hidden numbers the last layer reads."""
    H = X
    for W, b in net[:-1]: H = np.maximum(H @ W + b, 0)
    return H

def softmax(Z):
    Z = Z - Z.max(1, keepdims=True); P = np.exp(Z); return P / P.sum(1, keepdims=True)

def copy_net(net): return [[W.copy(), b.copy()] for W, b in net]

def train(net, X, y, rng, steps, lr=1e-3, batch=256, decay=0.0, snaps=()):
    """Adam on softmax cross-entropy, all layers of `net`. Returns {step: copy of the weights} for steps in snaps."""
    m = [[np.zeros_like(W), np.zeros_like(b)] for W, b in net]; v = [[np.zeros_like(W), np.zeros_like(b)] for W, b in net]
    out = {}; n = len(X); rows = np.arange(batch)
    for t in range(1, steps + 1):
        idx = rng.integers(0, n, batch)
        acts = forward(net, X[idx]); G = softmax(acts[-1]); G[rows, y[idx]] -= 1; G /= batch
        c1 = lr * np.sqrt(1 - 0.999 ** t) / (1 - 0.9 ** t)
        for i in range(len(net) - 1, -1, -1):
            gW = acts[i].T @ G
            if decay: gW += decay * net[i][0]
            gb = G.sum(0)
            if i > 0: G = (G @ net[i][0].T) * (acts[i] > 0)
            for j, g in enumerate((gW, gb)):
                mm = m[i][j]; vv = v[i][j]
                mm *= 0.9; mm += 0.1 * g; vv *= 0.999; vv += 0.001 * g * g
                net[i][j] -= c1 * mm / (np.sqrt(vv) + 1e-8)
        if t in snaps: out[t] = copy_net(net)
    return out

def windows_for_training(sheets, label_of, rng, n_bg=60, spare_unnamed=False):
    """Windows with box IoU >= 0.6 to a NAMED moth get its label. Windows with IoU < 0.4 to every named moth are
    background (label -1): half of them touch a moth a little, half are drawn anywhere.
    spare_unnamed=False (past sheets): a moth without a name is ordinary background. That is the overlap.
    spare_unnamed=True (the five example sheets): windows on unnamed moths are left out."""
    X, y = [], []
    for sh in sheets:
        lab = np.array([label_of(c) if nm else -2 for c, nm in zip(sh.kinds, sh.named)], int); named = lab >= 0
        io = M.iou(M.WIN, sh.boxes); sel, ys = [], []
        if named.any():
            ion = io[:, named]; best = ion.argmax(1); pos = ion.max(1) >= 0.6
            for j in range(int(named.sum())):
                if not (pos & (best == j)).any(): pos[ion[:, j].argmax()] = True
            sel.append(np.nonzero(pos)[0]); ys.append(lab[named][best[pos]])
        if n_bg:
            cols = np.ones(len(lab), bool) if spare_unnamed else named
            block = io[:, cols].max(1) if cols.any() else np.zeros(len(M.WIN))
            near = np.nonzero((block < BG_LEVEL) & (block > 0.08))[0] if BG_NEAR else np.zeros(0, int); far = np.nonzero(block < BG_LEVEL)[0]
            k1 = min(n_bg // 2, len(near)); n1 = rng.choice(near, k1, replace=False) if k1 else np.zeros(0, int)
            n2 = rng.choice(far, min(n_bg - k1, len(far)), replace=False)
            sel += [n1, n2]; ys.append(-np.ones(len(n1) + len(n2), int))
        if sel:
            sel = np.concatenate(sel); X.append(M.feats(M.crops(sh.img, rows=sel))); y.append(np.concatenate(ys))
    return np.vstack(X), np.concatenate(y)

def base_detector(world, past, seed, steps=3000, all_kinds=False):
    """Trained on past sheets. Output columns: the old kinds in order, then background.
    all_kinds=True is the ceiling: the overlap sheets with every moth named (many examples of all 16 kinds)."""
    rng = np.random.default_rng(seed)
    cols = list(range(NC)) if all_kinds else [int(c) for c in world["old"]]
    where = {c: i for i, c in enumerate(cols)}; sheets = world["past"][past]
    if all_kinds:
        sheets = [M.Sheet(s.img, s.boxes, s.kinds, s.masks, s.occ) for s in sheets]          # every moth named
    X, y = windows_for_training(sheets, lambda c: where.get(int(c), -2), rng)
    y = np.where(y < 0, len(cols), y)
    net = init_net(rng, X.shape[1], (128, 64), len(cols) + 1)
    train(net, X, y, rng, steps)
    return net, cols

def example_windows(examples, rng, n_bg=40):
    """What every arm may use of the five examples: windows on the K named boxes per kind (label = kind),
    and background windows that touch no moth (label -1)."""
    return windows_for_training(examples, lambda c: int(c), rng, n_bg=n_bg, spare_unnamed=True)

def widen_last_layer(net, cols, new, rng):
    """Last layer for 16 kinds + background: old rows and the background row copied, rows of the new kinds near 0."""
    W, b = net[-1]; d = W.shape[0]
    W2 = np.zeros((d, NC + 1), np.float32); b2 = np.zeros(NC + 1, np.float32)
    for i, c in enumerate(cols): W2[:, c] = W[:, i]; b2[c] = b[i]
    W2[:, NC] = W[:, len(cols)]; b2[NC] = b[len(cols)]
    for c in new: W2[:, c] = (rng.normal(size=d) * 0.01).astype(np.float32)
    return [W2, b2]

def unit(A): return A / (np.linalg.norm(A, axis=1, keepdims=True) + 1e-9)

def finetune_last(net, cols, new, Xs, ys, seed, steps, lr=0.01, decay=0.0, cosine=False, s=20.0):
    """Fine-tune the last layer only. Everything before it stays as trained on the past sheets.
    cosine=True: the last layer reads the hidden numbers scaled to length s (Wang et al. write alpha = 20).
    Returns {step: last layer}."""
    rng = np.random.default_rng(seed); last = [widen_last_layer(net, cols, new, rng)]
    H = hidden(net, Xs)
    if cosine: H = unit(H) * s
    snaps = train(last, H, np.where(ys < 0, NC, ys), rng, max(steps), lr=lr, batch=64, decay=decay, snaps=steps)
    return {k: v[0] for k, v in snaps.items()}

def finetune_all(net, cols, new, Xs, ys, seed, steps, lr=1e-3, decay=0.0):
    """Fine-tune every layer on the same windows. Returns {step: whole network}."""
    rng = np.random.default_rng(seed); new_net = copy_net(net[:-1]) + [widen_last_layer(net, cols, new, rng)]
    return train(new_net, Xs, np.where(ys < 0, NC, ys), rng, max(steps), lr=lr, batch=64, decay=decay, snaps=steps)

def episodic_encoder(world, seed, episodes=1500, N=4, K=5, Q=5, lr=1e-3):
    """An encoder 102 -> 128 -> 64 trained by N-way K-shot episodes on windows of the old kinds
    (class means, squared distance, cross-entropy over the queries), as in the Prototypical Networks lesson."""
    rng = np.random.default_rng(seed); old = [int(c) for c in world["old"]]; where = {c: i for i, c in enumerate(old)}
    X, y = windows_for_training(world["past"]["clean"], lambda c: where.get(int(c), -2), rng, n_bg=0)
    by = [X[y == i] for i in range(len(old))]
    net = init_net(rng, X.shape[1], (128,), 64)
    m = [[np.zeros_like(W), np.zeros_like(b)] for W, b in net]; v = [[np.zeros_like(W), np.zeros_like(b)] for W, b in net]
    yq = np.repeat(np.arange(N), Q); rows = np.arange(N * Q)
    for t in range(1, episodes + 1):
        ways = rng.choice(len(old), N, replace=False); S, Qx = [], []
        for w in ways:
            ii = rng.choice(len(by[w]), K + Q, replace=False); S.append(by[w][ii[:K]]); Qx.append(by[w][ii[K:]])
        acts = forward(net, np.vstack(S + Qx)); E = acts[-1]
        C = E[:N * K].reshape(N, K, -1).mean(1); diff = E[N * K:][:, None, :] - C[None, :, :]
        G = softmax(-(diff ** 2).sum(2)); G[rows, yq] -= 1; G /= N * Q
        gq = (-2 * diff * G[:, :, None]).sum(1); gc = (2 * diff * G[:, :, None]).sum(0)
        Gk = np.vstack([np.repeat(gc / K, K, axis=0), gq]).astype(np.float32)
        c1 = lr * np.sqrt(1 - 0.999 ** t) / (1 - 0.9 ** t)
        for i in range(len(net) - 1, -1, -1):
            gW = acts[i].T @ Gk; gb = Gk.sum(0)
            if i > 0: Gk = (Gk @ net[i][0].T) * (acts[i] > 0)
            for j, g in enumerate((gW, gb)):
                mm = m[i][j]; vv = v[i][j]; mm *= 0.9; mm += 0.1 * g; vv *= 0.999; vv += 0.001 * g * g
                net[i][j] -= c1 * mm / (np.sqrt(vv) + 1e-8)
    return net
