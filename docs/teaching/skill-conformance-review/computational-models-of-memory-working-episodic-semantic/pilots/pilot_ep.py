"""Pilot: episodic store. EC patterns (binary, sparse) -> separation stage -> CA3 autoassociation -> back to EC.
Arms differ only in the CA3 code given to each event at storage.
"""
import numpy as np, sys, time

def kwta(x, k):
    out = np.zeros_like(x, dtype=float)
    idx = np.argpartition(-x, k - 1, axis=-1)[..., :k]
    np.put_along_axis(out, idx, 1.0, axis=-1)
    return out

def make_events(rng, n_ec, k_ec, n_ctx, per_ctx, keep):
    """per context a prototype of k_ec active units; each event keeps `keep` share of them, rest re-drawn."""
    ev = []
    for c in range(n_ctx):
        proto = rng.choice(n_ec, k_ec, replace=False)
        for e in range(per_ctx):
            nk = int(round(keep * k_ec))
            kept = rng.choice(proto, nk, replace=False)
            rest = np.setdiff1d(np.arange(n_ec), kept)
            new = rng.choice(rest, k_ec - nk, replace=False)
            v = np.zeros(n_ec); v[kept] = 1; v[new] = 1
            ev.append(v)
    return np.array(ev)

def corrupt(rng, v, frac):
    k = int(v.sum()); on = np.flatnonzero(v); off = np.flatnonzero(v == 0)
    m = int(round(frac * k))
    out = v.copy(); out[rng.choice(on, m, replace=False)] = 0; out[rng.choice(off, m, replace=False)] = 1
    return out

def run(seed, arm, n_ctx=10, per_ctx=10, keep=0.6, cue_frac=0.3, n_ec=400, k_ec=40, n3=1000, a3=0.1, steps=8):
    rng = np.random.default_rng(seed)
    X = make_events(rng, n_ec, k_ec, n_ctx, per_ctx, keep)
    P = len(X)
    if arm == 'direct':
        C = X.copy(); k3 = k_ec
    else:
        k3 = int(a3 * n3)
        if arm == 'random':
            C = np.array([kwta(rng.random(n3), k3) for _ in range(P)])
        else:
            R = rng.standard_normal((n3, n_ec))
            C = kwta((X - k_ec / n_ec) @ R.T, k3)
    a = C.mean()
    Cc = C - a
    W = Cc.T @ Cc; np.fill_diagonal(W, 0)
    A = C.T @ (X - X.mean())          # EC -> CA3 (heteroassociation, covariance in input)
    B = X.T @ (C - a)                  # CA3 -> EC
    ok = []; ov = []
    for i in range(P):
        cue = corrupt(rng, X[i], cue_frac)
        if arm == 'direct':
            s = cue
        else:
            s = kwta(A @ cue, k3)
        for _ in range(steps):
            s = kwta(W @ s, k3)
        out = s if arm == 'direct' else kwta(B @ s, k_ec)
        o = (out * X[i]).sum() / k_ec
        ov.append(o)
        # nearest stored event to output
        ok.append(np.argmax(X @ out) == i)
    # lookup rival: nearest stored to the cue
    return np.mean(ov), np.mean(ok)

def lookup(seed, n_ctx=10, per_ctx=10, keep=0.6, cue_frac=0.3, n_ec=400, k_ec=40):
    rng = np.random.default_rng(seed)
    X = make_events(rng, n_ec, k_ec, n_ctx, per_ctx, keep)
    hits = 0
    for i in range(len(X)):
        cue = corrupt(rng, X[i], cue_frac)
        hits += np.argmax(X @ cue) == i
    return hits / len(X)

if __name__ == '__main__':
    t0 = time.process_time()
    for keep in [0.0, 0.6, 0.8]:
        for per in [5, 10, 20]:
            row = [f'keep {keep} per_ctx {per} P {10*per}']
            for arm in ['direct', 'proj_a0.1', 'proj_a0.02', 'random']:
                a3 = 0.02 if arm.endswith('0.02') else 0.1
                name = 'proj' if arm.startswith('proj') else arm
                r = [run(s, name, per_ctx=per, keep=keep, a3=a3) for s in (1, 2)]
                row.append(f'{arm}: ov {np.mean([x[0] for x in r]):.3f} id {np.mean([x[1] for x in r]):.3f}')
            row.append(f'lookup id {np.mean([lookup(s, per_ctx=per, keep=keep) for s in (1,2)]):.3f}')
            print(' | '.join(row), flush=True)
    print('cpu s', time.process_time() - t0)
