"""The final runs on the SNN lesson's ten final worlds 3001-3010 (train 6000 trials seed w, test 2000
trials seed w + 500), with every setting frozen in runs/chosen.json by choose.py.

python finals.py nets spike 0 5 the SNN, retrained with the SNN lesson's program and settings, worlds
                                3001-3005 stacked (then: 5 10)
python finals.py nets twin      the non-spiking twin, likewise, on worlds 3001-3005
python finals.py chip           every rounding arm of the trained networks, every width; the twin rounded
python finals.py tune 4         rounding-aware fine-tuning at 4 bits, ten worlds stacked (also: 3, 2)
python finals.py table          the coincidence table, its weights rounded to every width
python finals.py onchip         learning the readout on the chip; off-chip training
Writes runs/finals-<part>.json.
"""
import json, os, sys, time
import numpy as np
import snnlib as L, rivals as Rv, chiplib as C, plan as P

sys.stdout.reconfigure(encoding="utf-8")
t0 = time.process_time()
part = sys.argv[1]
chosen = json.load(open(os.path.join(P.RUNS, "chosen.json"))) if part not in ("nets",) else None


def net_file(world, cfg):
    return os.path.join(P.RUNS, f"net-{cfg['mode']}-tausyn{cfg['tau_syn']}-taum{cfg['tau_m']}-lr{cfg['lr']}-steps{P.STEPS}-world{world}.npz")


def load(world, cfg=P.SPIKE):
    z = np.load(net_file(world, cfg))
    return z["W_in"].astype(float), z["W_out"].astype(float)


def test(world):
    te = L.make_world(world + 500, P.N_TEST)
    return te, L.raster(te[0]), te[1]


out = {"part": part, "worlds": P.FINAL_WORLDS}
if part == "nets":
    cfg = P.SPIKE if sys.argv[2] == "spike" else P.TWIN
    worlds = P.FINAL_WORLDS if cfg is P.SPIKE else P.TWIN_WORLDS
    lo, hi = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (0, len(worlds))
    worlds = worlds[lo:hi]                          # run in two calls of five so that no call holds a slot for 10 minutes
    trs = [L.make_world(w, P.N_TRAIN) for w in worlds]
    xtr = np.stack([L.raster(t[0]) for t in trs]).astype(np.uint8); ytr = np.stack([t[1] for t in trs])
    tes = [test(w) for w in worlds]
    xte = np.stack([t[1] for t in tes]).astype(np.uint8); yte = np.stack([t[2] for t in tes])
    S = L.Stack([cfg] * len(worlds), hidden=P.HIDDEN, seed=worlds[0])
    for j, w in enumerate(worlds):                  # every network starts from its own world's seed
        S1 = L.Stack([cfg], hidden=P.HIDDEN, seed=w)
        S.W_in[j], S.W_out[j] = S1.W_in[0], S1.W_out[0]
    L.train(S, xtr, ytr, steps=P.STEPS, batch=P.BATCH, seed=P.FINAL_WORLDS[0])   # the SNN lesson's minibatch order
    acc, spk = S.accuracy(xte, yte)
    out["worlds"] = worlds
    for j, w in enumerate(worlds):
        np.savez(net_file(w, cfg), W_in=S.W_in[j], W_out=S.W_out[j])
        print(f"world {w}: test accuracy {acc[j]:.4f}, hidden spikes per cell per trial {spk[j]:.3f}", flush=True)
    out.update(arm=cfg["mode"], acc=acc.tolist(), spikes_per_cell=spk.tolist())
    tag = f"nets-{cfg['mode']}-{lo}-{hi}"
elif part == "chip":
    clip = chosen["clip"]
    rows = []
    for w in P.FINAL_WORLDS:
        _, x, y = test(w)
        Wi, Wo = load(w)
        twin = w in P.TWIN_WORLDS
        s, n = C.chip_forward(x, Wi, Wo)
        r = dict(world=w, float=C.accuracy(s, y), float_spikes=float(n.mean()), widths={})
        if twin:
            Ti, To = load(w, P.TWIN)
            TW = L.Stack([P.TWIN], hidden=P.HIDDEN, seed=0)
            TW.W_in[0], TW.W_out[0] = Ti, To
            r["twin_float"] = float(TW.accuracy(x.astype(np.float32), y)[0][0])
        for bits in P.WIDTHS:
            cell = {}
            def run(name, **kw):
                sc, cn = C.chip_forward(x, Wi, Wo, bits=bits, **kw)
                cell[name] = C.accuracy(sc, y); cell[name + " spikes"] = float(cn.mean())
            run("weights only", int_state=False)
            run("chip B_V 0", state_bits=0)
            run("chip B_V 6", state_bits=P.STATE_BITS)
            run("toward zero", mode="zero", state_bits=P.STATE_BITS)
            si, so = C.clipped_steps(Wi, Wo, bits, clip[str(bits)])
            run("clipped", state_bits=P.STATE_BITS, step_in=si, step_out=so)
            if bits in (4, 3):
                run("B_V 0, decay toward zero", state_bits=0, decay_round="zero")
            if twin:
                qi, sti = C.quantize(Ti, bits); qo, sto = C.quantize(To, bits)
                TW.W_in[0], TW.W_out[0] = qi * sti, qo * sto
                cell["twin weights only"] = float(TW.accuracy(x.astype(np.float32), y)[0][0])
            r["widths"][str(bits)] = cell
        rows.append(r)
        print(f"world {w}: float {r['float']:.4f}; " + "; ".join(f"{b} bits B_V 6 {r['widths'][str(b)]['chip B_V 6']:.4f}" for b in P.WIDTHS), flush=True)
    out["rows"] = rows
    tag = "chip"
elif part == "tune":
    bits = int(sys.argv[2])
    ch = chosen["tune"][str(bits)]
    trs = [L.make_world(w, P.N_TRAIN) for w in P.FINAL_WORLDS]
    xtr = np.stack([L.raster(t[0]) for t in trs]).astype(np.uint8); ytr = np.stack([t[1] for t in trs])
    saved = C.fine_tune([load(w) for w in P.FINAL_WORLDS], xtr, ytr, bits, [ch["lr"]] * len(P.FINAL_WORLDS), [ch["steps"]], seed=P.FINAL_WORLDS[0])
    acc = []
    for (Wi, Wo), w in zip(saved[ch["steps"]], P.FINAL_WORLDS):
        _, x, y = test(w)
        acc.append(C.accuracy(C.chip_forward(x, Wi, Wo, bits=bits)[0], y))
        print(f"world {w}: fine-tuned at {bits} bits ({ch['steps']} steps, rate {ch['lr']}): {acc[-1]:.4f}", flush=True)
    out.update(bits=bits, setting=ch, acc=acc)
    tag = f"tune-{bits}"
elif part == "table":
    from sklearn.linear_model import LogisticRegression
    from sklearn.preprocessing import StandardScaler
    rows = []
    for w in P.FINAL_WORLDS:
        tr = L.make_world(w, P.N_TRAIN); te, _, y = test(w)
        Xtr, Xte = Rv.pair_table(tr[0], P.TABLE["dt_c"]), Rv.pair_table(te[0], P.TABLE["dt_c"])
        sc = StandardScaler().fit(Xtr)
        m = LogisticRegression(C=P.TABLE["C"], max_iter=3000).fit(sc.transform(Xtr), tr[1])
        wf = m.coef_[0] / sc.scale_                      # standardisation folded into the weights
        bf = m.intercept_[0] - (m.coef_[0] * sc.mean_ / sc.scale_).sum()
        r = dict(world=w, float=float((((Xte @ wf + bf) > 0).astype(int) == y).mean()), widths={})
        for bits in P.WIDTHS:
            k, s = C.quantize(wf, bits)
            r["widths"][str(bits)] = float((((Xte @ k + C.rnd(bf / s)) > 0).astype(int) == y).mean())
        rows.append(r)
        print(f"world {w}: table float {r['float']:.4f}; " + "; ".join(f"{b} bits {r['widths'][str(b)]:.4f}" for b in P.WIDTHS), flush=True)
    out["rows"] = rows
    tag = "table"
elif part == "onchip":
    from sklearn.linear_model import LogisticRegression
    oc = chosen["onchip"]
    rows = []
    for w in P.FINAL_WORLDS:
        tr = L.make_world(w, P.N_TRAIN); _, x, y = test(w)
        Wi, Wo = load(w)
        _, ntr = C.chip_forward(L.raster(tr[0]), Wi, Wo, bits=8)
        _, nte = C.chip_forward(x, Wi, Wo, bits=8)
        m = LogisticRegression(C=oc["offchip_C"], max_iter=3000).fit(ntr, tr[1])
        r = dict(world=w, offchip_float=float(m.score(nte, y)), widths={})
        r["onchip_float"] = C.online_readout(ntr, tr[1], None, "float", oc["float"]["eta"], oc["float"]["wmax"], w, nte, y)[0]
        for bits in P.CHIP_WIDTHS:
            cell = {}
            q = 2 ** (bits - 1) - 1
            wmax_off = np.abs(np.r_[m.coef_[0], m.intercept_]).max()
            k = C.rnd(np.r_[m.coef_[0], m.intercept_] / (wmax_off / q))
            cell["offchip"] = float((((np.hstack([nte, np.ones((len(nte), 1))]) @ k) > 0).astype(int) == y).mean())
            n_ch = oc["nearest"][str(bits)]; s_ch = oc["stochastic"][str(bits)]
            cell["nearest"] = C.online_readout(ntr, tr[1], bits, "nearest", n_ch["eta"], n_ch["wmax"], w, nte, y)[0]
            cell["stochastic seeds"] = [C.online_readout(ntr, tr[1], bits, "stochastic", s_ch["eta"], s_ch["wmax"], w + 1000 * j, nte, y)[0] for j in range(P.SEEDS_STOCHASTIC)]
            cell["stochastic"] = float(np.mean(cell["stochastic seeds"]))
            cell["nearest at stochastic's rate"] = C.online_readout(ntr, tr[1], bits, "nearest", s_ch["eta"], s_ch["wmax"], w, nte, y)[0]
            r["widths"][str(bits)] = cell
        rows.append(r)
        print(f"world {w}: off-chip {r['offchip_float']:.4f}, on-chip float {r['onchip_float']:.4f}; " + "; ".join(
            f"{b} bits nearest {r['widths'][str(b)]['nearest']:.4f} stochastic {r['widths'][str(b)]['stochastic']:.4f}" for b in P.CHIP_WIDTHS), flush=True)
    out["rows"] = rows
    tag = "onchip"
else:
    raise SystemExit(__doc__)
out["cpu_s"] = time.process_time() - t0
print(f"processor seconds {out['cpu_s']:.1f}")
json.dump(out, open(os.path.join(P.RUNS, f"finals-{tag}.json"), "w"), indent=1)
