"""The final runs, with the settings frozen in runs/chosen.json. Ten worlds (3001-3010); train 6000
trials (seed w), test 2000 trials (seed w + 500). Writes runs/finals-<part>.json.

python finals.py nets spike      the SNN on all ten worlds, stacked (one network per world)
python finals.py nets fixed      the fixed hidden layer
python finals.py nets twin       the non-spiking twin
python finals.py rivals          count reader, linear bins, MLP on bins, coincidence table, limit
python finals.py clipped         world 3001 with edge="clip": every rival, the SNN and the twin once
python finals.py longer spike    worlds 3001-3002, three times the training steps (also: twin)
"""
import json, os, sys, time
import numpy as np
import snnlib as L, rivals as Rv, plan as P

sys.stdout.reconfigure(encoding="utf-8")
t0 = time.process_time()
part = sys.argv[1]
chosen = json.load(open(os.path.join(P.RUNS, "chosen.json")))
ARM = {"spike": "SNN (surrogate)", "fixed": "fixed hidden layer", "twin": "non-spiking twin"}


def data(worlds, edge="reflect"):
    tr = [L.make_world(w, P.N_TRAIN, edge=edge) for w in worlds]
    te = [L.make_world(w + 500, P.N_TEST, edge=edge) for w in worlds]
    return tr, te


def run_nets(mode, worlds, steps, edge="reflect", record=False):
    tr, te = data(worlds, edge)
    xtr = np.stack([L.raster(t[0]) for t in tr]).astype(np.uint8)
    ytr = np.stack([t[1] for t in tr])
    xte = np.stack([L.raster(t[0]) for t in te]).astype(np.uint8)
    yte = np.stack([t[1] for t in te])
    cfg = chosen[ARM[mode]]["settings"]
    S = L.Stack([cfg] * len(worlds), hidden=P.HIDDEN, seed=worlds[0])
    # every network gets the start of its own world's seed: rebuild the starts one by one
    for j, w in enumerate(worlds):
        S1 = L.Stack([cfg], hidden=P.HIDDEN, seed=w)
        S.W_in[j], S.W_out[j] = S1.W_in[0], S1.W_out[0]
    L.train(S, xtr, ytr, steps=steps, batch=P.BATCH, seed=worlds[0])
    acc, spk = S.accuracy(xte, yte)
    res = dict(arm=ARM[mode], settings=cfg, steps=steps, worlds=worlds, acc=acc.tolist(), spikes_per_cell=spk.tolist())
    print(ARM[mode], P.name(cfg), f"{steps} steps", flush=True)
    for w, a, s in zip(worlds, acc, spk):
        print(f"  world {w}: test accuracy {a:.4f}, hidden spikes per cell per trial {s:.3f}")
    if not record:
        return res
    # the same trained networks at half the step (the step check)
    xte_half = np.stack([L.raster(t[0], dt=0.5) for t in te]).astype(np.uint8)
    acc_half, _ = S.accuracy(xte_half, yte, dt=0.5)
    res["acc_dt_half"] = acc_half.tolist()
    print("  at dt 0.5 ms:", " ".join(f"{a:.4f}" for a in acc_half))
    # share of each hidden cell's input weight on the channels of the two groups (0-7)
    wabs = np.abs(S.W_in)                                   # (M, 16, H)
    share = wabs[:, :8].sum(1) / wabs.sum(1)                 # (M, H)
    res["group_share"] = share.tolist()
    res["W_in_3001"] = S.W_in[0].round(4).tolist()
    # operation counts per test trial under the stated rule (see README)
    n_in = float(L.C_IN * L.K_SPK)
    ops = dict(input_events=n_in * P.HIDDEN, hidden_events=float(np.mean(spk)) * P.HIDDEN * L.N_CLASS if mode != "twin" else None,
               twin_dense_readout=100 * P.HIDDEN * L.N_CLASS if mode == "twin" else None, state_updates_per_step=2 * P.HIDDEN + 2 * L.N_CLASS)
    res["ops"] = ops
    # twenty test trials of world 3001 for the lab: input spikes, hidden activity, readout voltages
    x0 = xte[0, :20].astype(np.float32)
    S0 = L.Stack([cfg], hidden=P.HIDDEN, seed=0)
    S0.W_in[0], S0.W_out[0] = S.W_in[0], S.W_out[0]
    sc, (Vs, Ss, Vos, _) = S0.forward(x0, keep=True)
    res["lab"] = dict(times=te[0][0][:20].round(2).tolist(), label=yte[0, :20].tolist(), tstar=te[0][2][:20].round(2).tolist(),
                      decision=sc[0].argmax(1).tolist(),
                      hidden=[[np.nonzero(Ss[:, 0, i, h] > 0.5)[0].tolist() for h in range(P.HIDDEN)] for i in range(20)] if mode != "twin"
                      else [np.round(Ss[:, 0, i].T, 2).tolist() for i in range(20)],
                      vout=[np.round(Vos[:, 0, i].T, 3).tolist() for i in range(20)])
    return res


out = {}
if part == "nets":
    mode = sys.argv[2]
    out = run_nets(mode, P.FINAL_WORLDS, P.STEPS, record=True)
    tag = f"nets-{mode}"
elif part == "longer":
    mode = sys.argv[2]
    out = run_nets(mode, P.LONGER_WORLDS, 3 * P.STEPS)
    tag = f"longer-{mode}"
elif part in ("rivals", "clipped"):
    worlds = P.FINAL_WORLDS if part == "rivals" else [3001]
    edge = "reflect" if part == "rivals" else "clip"
    tr, te = data(worlds, edge)
    for arm in list(Rv.GRID):
        s = chosen[arm]["settings"]
        out[arm] = [float((Rv.fit(arm, s, a[0], a[1])(b[0]) == b[1]).mean()) for a, b in zip(tr, te)]
        print(arm, s, " ".join(f"{v:.4f}" for v in out[arm]), flush=True)
    w = chosen["hand-wired limit"]["settings"]["dt_c"]
    out["hand-wired limit"] = [float((L.hand_limit(L.raster_times(b[0]), w) == b[1]).mean()) for b in te]
    print("hand-wired limit", w, " ".join(f"{v:.4f}" for v in out["hand-wired limit"]))
    if part == "clipped":
        for mode in ("spike", "twin"):
            out[ARM[mode]] = run_nets(mode, [3001], P.STEPS, edge="clip")["acc"]
    tag = part
out["cpu_s"] = time.process_time() - t0
print(f"processor seconds {out['cpu_s']:.1f}")
json.dump(out, open(os.path.join(P.RUNS, f"finals-{tag}.json"), "w"))
