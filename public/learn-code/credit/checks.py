"""Checks around the finals.
    python checks.py basic        # one threshold along u1 + u2; the one-cell flow field (drawing D7)
    python checks.py estimator W [W ...]  # EP's estimate against the exact gradient on world W's snapshot (line L9, Lab C)
    python checks.py halfstep W   # the chosen EP variant retrained with half the settling step, twice the steps (L10)
    python checks.py long W       # three times the training: backprop, FA, EP (chosen), guarded exact gradient (L11)
    python checks.py shallow W [W ...]  # added after the final runs: the L9 snapshot split by how shallow each example's minimum is
Writes runs/<check>_<W>.json (basic: runs/basic.json)."""
import json, os, sys, time
import numpy as np
import creditlib as cl

sys.stdout.reconfigure(encoding="utf-8")
os.makedirs("runs", exist_ok=True)
kind = sys.argv[1]
S, V = {}, {}
for g in ("cheap", "ep1", "ep2", "exact"):
    for k, v in json.load(open(f"settings_{g}.json")).items():
        S[k], V[k] = v["chosen"], v["chosen_mean"]
EP_CHOSEN = "EP, one-sided" if V["EP, one-sided"] >= V["EP, symmetric"] else "EP, symmetric"


def flat(gs):
    return np.concatenate([g.ravel() for g in gs])


if kind == "basic":
    thr = cl.best_single_threshold()
    print("one threshold on (u1 + u2)/sqrt 2:", thr)
    # One-cell chain y_out = W_out W_in x, x ~ N(0, 1), target y* = x (T = 1), B_fb = 1, expected FA updates:
    # dW_in/dt = B_fb (1 - W_in W_out),  dW_out/dt = W_in (1 - W_in W_out).
    grid = []
    for a in np.linspace(-2, 2, 11):
        for b in np.linspace(-2, 2, 11):
            e = 1 - a * b
            grid.append([round(float(a), 3), round(float(b), 3), float(e), float(a * e)])
    path, drift = [], []
    a, b, dt = 0.0, 0.0, 0.001
    c0 = 2 * b - a * a
    for k in range(6001):
        if k % 100 == 0:
            path.append([a, b])
            drift.append(2 * b - a * a - c0)
        e = 1 - a * b
        a, b = a + dt * e, b + dt * a * e
    print(f"path from the origin ends at W_in {a:.4f}, W_out {b:.4f}; product {a*b:.4f}; "
          f"2 B_fb W_out - W_in^2 drifted by at most {max(abs(d) for d in drift):.2e} (Euler step {dt})")
    json.dump(dict(threshold=thr, flow=grid, path=path, conserved_drift=max(abs(d) for d in drift), dt=dt,
                   ep_chosen=EP_CHOSEN), open("runs/basic.json", "w"))
    sys.exit()

for w_arg in sys.argv[2:]:
    w = int(w_arg)
    world = cl.make_world(w)
    fin = json.load(open(f"runs/world_{w}.json"))

    if kind == "estimator":
        net = tuple(np.array(a) for a in fin["extra"][EP_CHOSEN]["snapshot_epoch_20"])
        j = np.random.default_rng(w + 4).choice(len(world["xtr"]), 64, replace=False)
        x, t = world["xtr"][j], cl.onehot(world["ytr"][j])
        zeros = lambda: (np.zeros((64, cl.HID)), np.zeros((64, cl.OUT)))
        hl, ol = cl.settle(x, *zeros(), net, 0.0, t, 4000, 0.5)
        g, skipped = cl.exact_gradient(x, t, net, hl, ol, guard=None)
        ref = -flat(g)
        rows = []
        for free in (20, 40, 2000):
            h0, o0 = cl.settle(x, *zeros(), net, 0.0, t, free, 0.5)
            for nudge in (10, 2000):
                for sym in (False, True):
                    for beta in (1.0, 0.5, 0.2, 0.1, 0.05, 0.01):
                        e = flat(cl.ep_estimate(x, t, net, h0, o0, beta, sym, nudge, 0.5))
                        rows.append(dict(free=free, nudge=nudge, symmetric=sym, beta=beta,
                                         cos=float(e @ ref / (np.linalg.norm(e) * np.linalg.norm(ref))),
                                         rel=float(np.linalg.norm(e - ref) / np.linalg.norm(ref))))
        # finite differences of L at the free state for five input weights
        def loss(W_in):
            hh, oo = cl.settle(x, *zeros(), (W_in, net[1], net[2], net[3]), 0.0, t, 4000, 0.5)
            return 0.5 * np.mean(np.sum((oo - t) ** 2, 1))
        r = np.random.default_rng(w + 5)
        fd = []
        for _ in range(5):
            i, k = int(r.integers(cl.HID)), int(r.integers(cl.D_IN))
            d = 1e-5
            Wp, Wm = net[0].copy(), net[0].copy()
            Wp[i, k] += d; Wm[i, k] -= d
            fd.append(dict(i=i, k=k, finite_difference=float((loss(Wp) - loss(Wm)) / (2 * d)), exact=float(g[0][i, k])))
        worst = max(abs(q["finite_difference"] - q["exact"]) / max(abs(q["exact"]), 1e-12) for q in fd)
        get = lambda **kw: next(q for q in rows if all(q[a] == b for a, b in kw.items()))
        print(f"world {w}: snapshot of {EP_CHOSEN} after 20 epochs; exact vs finite differences, worst relative gap {worst:.1e}")
        for free in (2000, 40, 20):
            for sym in (False, True):
                print(f"  free {free:4d}, nudge 2000, {'symmetric' if sym else 'one-sided'}: relative error by beta "
                      + " ".join(f"{b}:{get(free=free, nudge=2000, symmetric=sym, beta=b)['rel']:.4f}" for b in (1.0, 0.5, 0.2, 0.1, 0.05, 0.01)))
        json.dump(dict(world=w, snapshot_of=EP_CHOSEN, rows=rows, finite_differences=fd, worst_fd_gap=worst),
                  open(f"runs/estimator_{w}.json", "w"))

    elif kind == "halfstep":
        c = S[EP_CHOSEN]
        o = cl.train_settling(world, "ep1" if EP_CHOSEN == "EP, one-sided" else "ep2", c["lrs"], beta=c["beta"], seed=w - 3100,
                              eps=0.25, free=80, nudge=20)
        print(f"world {w}: {EP_CHOSEN} at settling step 0.25 with 80 + 20 steps: test {o['test']:.4f}; "
              f"at 0.5 with 40 + 10 (finals): {fin['acc'][EP_CHOSEN]:.4f}")
        json.dump(dict(world=w, arm=EP_CHOSEN, test_half=o["test"], train_half=o["train"], test_finals=fin["acc"][EP_CHOSEN]),
                  open(f"runs/halfstep_{w}.json", "w"))

    elif kind == "long":
        seed, out = w - 3100, {}
        for name, rule in (("backprop", "bp"), ("feedback alignment", "fa")):
            out[name] = cl.train_ff(world, rule, S[name]["lr"], epochs=600, seed=seed)["test"]
        c = S[EP_CHOSEN]
        out[EP_CHOSEN] = cl.train_settling(world, "ep1" if EP_CHOSEN == "EP, one-sided" else "ep2", c["lrs"], beta=c["beta"],
                                           epochs=300, seed=seed)["test"]
        o = cl.train_settling(world, "exact", S["exact gradient"]["lrs"], epochs=300, seed=seed)
        out["exact gradient"], out["exact gradient skip share"] = o["test"], o["skip_share"]
        print(f"world {w}, three times the training:", {k: round(v, 4) for k, v in out.items()})
        json.dump(dict(world=w, acc=out, ep_arm=EP_CHOSEN), open(f"runs/long_{w}.json", "w"))

    elif kind == "shallow":
        # Added after the final runs, to look at why line L9 failed. Same snapshot and examples as `estimator`.
        net = tuple(np.array(a) for a in fin["extra"][EP_CHOSEN]["snapshot_epoch_20"])
        j = np.random.default_rng(w + 4).choice(len(world["xtr"]), 64, replace=False)
        x, t = world["xtr"][j], cl.onehot(world["ytr"][j])
        hl, ol = cl.settle(x, np.zeros((64, cl.HID)), np.zeros((64, cl.OUT)), net, 0.0, t, 4000, 0.5)
        H = cl.HID
        coupling = np.zeros((H + cl.OUT, H + cl.OUT)); coupling[H:, :H] = net[2]; coupling[:H, H:] = net[2].T
        smallest = []
        for n in range(64):
            s_ = np.r_[hl[n], ol[n]]; off = (s_ > 1e-9) & (s_ < 1 - 1e-9)
            smallest.append(float(np.linalg.eigvalsh(np.eye(off.sum()) - coupling[np.ix_(off, off)]).min()) if off.any() else 1.0)
        smallest = np.array(smallest)
        res = dict(world=w, smallest_eigenvalue=smallest.tolist(), groups={})
        for name, keep in (("all 64", np.ones(64, bool)), ("smallest eigenvalue at least 0.1", smallest >= 0.1), ("below 0.1", smallest < 0.1)):
            if keep.sum() == 0:
                continue
            xs, ts, hs, os_ = x[keep], t[keep], hl[keep], ol[keep]
            g, _ = cl.exact_gradient(xs, ts, net, hs, os_, guard=None)
            ref = -flat(g)
            row = dict(examples=int(keep.sum()), grad_norm=float(np.linalg.norm(ref)), rel={})
            for beta in (0.1, 0.01, 0.001):
                e = flat(cl.ep_estimate(xs, ts, net, hs, os_, beta, True, 2000, 0.5))
                row["rel"][str(beta)] = float(np.linalg.norm(e - ref) / np.linalg.norm(ref))
            res["groups"][name] = row
        print(f"world {w}: examples with smallest eigenvalue below 0.1: {int((smallest < 0.1).sum())} of 64; "
              + "; ".join(f"{k} ({v['examples']}): symmetric relative error at beta 0.1/0.01/0.001 = "
                          + "/".join(f"{v['rel'][b]:.4f}" for b in ("0.1", "0.01", "0.001")) for k, v in res["groups"].items()))
        json.dump(res, open(f"runs/shallow_{w}.json", "w"))
