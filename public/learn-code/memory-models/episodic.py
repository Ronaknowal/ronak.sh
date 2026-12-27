"""Recall of an event from a damaged cue, with and without a separation stage.

World: 10 contexts. Each context has a typical pattern (the prototype) of 40 active units out of 400 (the
entorhinal input, coding level a_code = 0.1). An event keeps a share of its context's active units (the shared
share) and draws the rest at random. A cue moves a share of the event's active units to other units (damage).

Arms, each told only the events at storage and the cue at recall:
  lookup          keep the list; return the stored event nearest to the cue (largest overlap)
  direct          covariance store on the input patterns themselves; recall by k-winners, 8 steps
  dense           CA3 code = k-winners (a_code 0.1) of a fixed random projection of the centred input (1,000 units)
  sparse          the same with a_code 0.02
  fresh           a random CA3 code per event, not computed from the input (a limit: nothing in a cue computes it)
For dense / sparse / fresh: input -> CA3 and CA3 -> input by covariance heteroassociation, CA3 recurrent covariance
store; at recall the cue enters CA3 through the direct path, CA3 settles, the input pattern is read back.
Usage: python episodic.py WORLD_SEED [OUT.json]      (also: python episodic.py sep | lab)
"""
import sys, json, time
import numpy as np

N_EC, K_EC, N_CA3, N_CTX, STEPS = 400, 40, 1000, 10, 8


def kwta(x, k):
    out = np.zeros(x.shape)
    idx = np.argpartition(-x, k - 1, axis=-1)[..., :k]
    np.put_along_axis(out, idx, 1.0, axis=-1)
    return out


def make_world(rng, per_ctx, shared):
    protos, events, ctx = [], [], []
    nk = int(round(shared * K_EC))
    for c in range(N_CTX):
        proto = rng.choice(N_EC, K_EC, replace=False)
        v = np.zeros(N_EC); v[proto] = 1; protos.append(v)
        for _ in range(per_ctx):
            kept = rng.choice(proto, nk, replace=False)
            rest = np.setdiff1d(np.arange(N_EC), kept)
            new = rng.choice(rest, K_EC - nk, replace=False)
            e = np.zeros(N_EC); e[kept] = 1; e[new] = 1
            events.append(e); ctx.append(c)
    return np.array(protos), np.array(events), np.array(ctx)


def damage(rng, v, share):
    on, off = np.flatnonzero(v), np.flatnonzero(v == 0)
    m = int(round(share * K_EC))
    out = v.copy()
    out[rng.choice(on, m, replace=False)] = 0
    out[rng.choice(off, m, replace=False)] = 1
    return out


class Store:
    def __init__(self, arm, X, rng):
        self.arm = arm; self.X = X
        if arm == 'direct':
            C = X.copy(); self.k = K_EC
        else:
            a = {'dense': 0.1, 'sparse': 0.02, 'fresh': 0.02}[arm]
            self.k = int(round(a * N_CA3))
            if arm == 'fresh':
                C = np.array([kwta(rng.random(N_CA3), self.k) for _ in range(len(X))])
            else:
                self.R = rng.standard_normal((N_CA3, N_EC))
                C = kwta((X - K_EC / N_EC) @ self.R.T, self.k)
        self.C = C
        a = C.mean()
        self.W = (C - a).T @ (C - a); np.fill_diagonal(self.W, 0)
        if arm != 'direct':
            self.A = C.T @ (X - X.mean())      # input -> CA3 (direct path)
            self.B = X.T @ (C - a)             # CA3 -> input

    def recall(self, cue):
        s = cue if self.arm == 'direct' else kwta(self.A @ cue, self.k)
        for _ in range(STEPS):
            s = kwta(self.W @ s, self.k)
        return s if self.arm == 'direct' else kwta(self.B @ s, K_EC)


def score(X, protos, ctx, i, out):
    return dict(identity=bool(np.argmax(X @ out) == i), overlap=float(out @ X[i] / K_EC),
                blend=float(out @ protos[ctx[i]] / K_EC))


def world_run(seed, per_ctx, shared, dmg, arms=('lookup', 'direct', 'dense', 'sparse', 'fresh')):
    rng = np.random.default_rng(seed)
    protos, X, ctx = make_world(rng, per_ctx, shared)
    cue_rng = np.random.default_rng(seed + 7)
    cues = np.array([damage(cue_rng, x, dmg) for x in X])
    res = {}
    for arm in arms:
        if arm == 'lookup':
            sc = [dict(identity=bool(np.argmax(X @ c) == i), overlap=float(X[np.argmax(X @ c)] @ X[i] / K_EC),
                       blend=float(X[np.argmax(X @ c)] @ protos[ctx[i]] / K_EC)) for i, c in enumerate(cues)]
        else:
            st = Store(arm, X, np.random.default_rng(seed + 11))
            sc = [score(X, protos, ctx, i, st.recall(c)) for i, c in enumerate(cues)]
        res[arm] = {k: float(np.mean([s[k] for s in sc])) for k in ('identity', 'overlap', 'blend')}
    res['cue'] = dict(overlap=float(np.mean([(c * x).sum() / K_EC for c, x in zip(cues, X)])),
                      chance_identity=1.0 / len(X))
    return res


GRID = [(0.5, 5, 0.2), (0.5, 10, 0.2), (0.5, 20, 0.2), (0.7, 5, 0.2), (0.7, 10, 0.2), (0.7, 20, 0.2), (0.5, 10, 0.4),
        (0.5, 5, 0.4)]


def separation_curve(seed=3301, pairs=200):
    """Overlap of two input patterns against the overlap of their CA3 codes, dense and sparse stages."""
    rng = np.random.default_rng(seed)
    Rm = rng.standard_normal((N_CA3, N_EC))
    out = []
    for share in np.linspace(0, 1, 11):
        row = {'input_overlap': float(share)}
        for name, a in (('dense', 0.1), ('sparse', 0.02)):
            k = int(round(a * N_CA3)); ov = []
            for _ in range(pairs):
                x = np.zeros(N_EC); x[rng.choice(N_EC, K_EC, replace=False)] = 1
                y = damage(rng, x, 1 - share)
                cx = kwta((x - 0.1) @ Rm.T, k); cy = kwta((y - 0.1) @ Rm.T, k)
                ov.append(cx @ cy / k)
            row[name] = float(np.mean(ov))
        out.append(row)
    return out


def lab_grid(seed=3301, per_ctx=10):
    """Lab B: one world per shared share; for every damage and arm, the scores and event 0's strips (first 100 units)."""
    hexs = lambda v: ''.join('%x' % int(''.join(str(int(b)) for b in v[j:j + 4]), 2) for j in range(0, 100, 4))
    out = []
    for shared in [round(0.1 * i, 1) for i in range(10)]:
        rng = np.random.default_rng(seed)
        protos, X, ctx = make_world(rng, per_ctx, shared)
        stores = {arm: Store(arm, X, np.random.default_rng(seed + 11)) for arm in ('direct', 'dense', 'sparse', 'fresh')}
        for dmg in [round(0.1 * j, 1) for j in range(7)]:
            cue_rng = np.random.default_rng(seed + 7)
            cues = np.array([damage(cue_rng, x, dmg) for x in X])
            rec = dict(shared=shared, damage=dmg, event=hexs(X[0]), cue=hexs(cues[0]), proto=hexs(protos[0]), arms={})
            look = [int(np.argmax(X @ c)) for c in cues]
            rec['arms']['lookup'] = dict(identity=float(np.mean([l == i for i, l in enumerate(look)])), out=hexs(X[look[0]]))
            for arm, st in stores.items():
                outs = [st.recall(c) for c in cues]
                sc = [score(X, protos, ctx, i, o) for i, o in enumerate(outs)]
                rec['arms'][arm] = dict(identity=float(np.mean([s['identity'] for s in sc])),
                                        overlap=float(np.mean([s['overlap'] for s in sc])),
                                        blend=float(np.mean([s['blend'] for s in sc])), out=hexs(outs[0]))
            out.append(rec)
    return out


if __name__ == '__main__':
    t0 = time.process_time()
    if sys.argv[1] == 'sep':
        res = separation_curve(); json.dump(res, open('finals-sep.json', 'w'), indent=1)
        for r in res:
            print(f"input overlap {r['input_overlap']:.1f}: dense code {r['dense']:.3f}, sparse code {r['sparse']:.3f}")
    elif sys.argv[1] == 'lab':
        res = lab_grid(); json.dump(res, open('finals-eplab.json', 'w'), separators=(',', ':'))
        print('lab states', len(res))
    else:
        seed = int(sys.argv[1])
        res = {'seed': seed, 'rows': []}
        for shared, per, dmg in GRID:
            r = world_run(seed, per, shared, dmg)
            res['rows'].append(dict(shared=shared, per_ctx=per, damage=dmg, **r))
            print(f"world {seed} shared {shared} events/context {per} damage {dmg}: " +
                  ', '.join(f"{a} {r[a]['identity']:.3f}" for a in ('lookup', 'direct', 'dense', 'sparse', 'fresh')), flush=True)
        json.dump(res, open(sys.argv[2] if len(sys.argv) > 2 else f'finals-ep-{seed}.json', 'w'), indent=1)
    print(f'processor seconds {time.process_time() - t0:.1f}')
