"""Settings search on this lesson's settings worlds 3491 and 3492 (nothing here sees a final world).

python settings.py train 3491     the SNN lesson's network, its frozen settings, on a settings world
python settings.py clip           clipped scale: every fraction at every width, both worlds (chip, B_V = 6)
python settings.py tune 4         rounding-aware fine-tuning at 4 bits: both worlds x every rate, one
                                  run read at every checkpoint (also: 3, 2)
NM_TUNE_WIDE=1 NM_TUNE_LR=[0.003] python settings.py tune 4
                                  the chosen rate only, continued to 2400 steps (a choice at the last checkpoint)
python settings.py onchip 3491    learning the readout on the chip: every arm, width, rate, largest weight
Every score is on the world's 1000 validation trials (seed w + 50). Writes runs/settings-*.json.
"""
import json, os, sys, time
import numpy as np
import snnlib as L, chiplib as C, plan as P

sys.stdout.reconfigure(encoding="utf-8")
os.makedirs(P.RUNS, exist_ok=True)
t0 = time.process_time()
part = sys.argv[1]


def net_file(world, cfg=P.SPIKE):
    return os.path.join(P.RUNS, f"net-{cfg['mode']}-tausyn{cfg['tau_syn']}-taum{cfg['tau_m']}-lr{cfg['lr']}-steps{P.STEPS}-world{world}.npz")


def data(world):
    tr, va = L.make_world(world, P.N_TRAIN), L.make_world(world + 50, P.N_VAL)
    return L.raster(tr[0]), tr[1], L.raster(va[0]), va[1]


def load(world):
    z = np.load(net_file(world))
    return z["W_in"].astype(float), z["W_out"].astype(float)


out = {"part": part}
if part == "train":
    w = int(sys.argv[2])
    xtr, ytr, xva, yva = data(w)
    S = L.Stack([P.SPIKE], hidden=P.HIDDEN, seed=w)
    L.train(S, xtr.astype(np.uint8), ytr, steps=P.STEPS, batch=P.BATCH, seed=w)
    acc, spk = S.accuracy(xva, yva)
    np.savez(net_file(w), W_in=S.W_in[0], W_out=S.W_out[0])
    out.update(world=w, acc=float(acc[0]), spikes_per_cell=float(spk[0]))
    print(f"world {w}: validation accuracy {acc[0]:.4f}, hidden spikes per cell {spk[0]:.3f}")
    tag = f"train-{w}"
elif part == "clip":
    out["scores"] = {}
    for w in P.SETTINGS_WORLDS:
        _, _, xva, yva = data(w)
        Wi, Wo = load(w)
        for bits in P.WIDTHS:
            for fr in P.CLIP_FRACTIONS + P.CLIP_WIDE:
                si, so = C.clipped_steps(Wi, Wo, bits, fr)
                a = C.accuracy(C.chip_forward(xva, Wi, Wo, bits=bits, step_in=si, step_out=so)[0], yva)
                out["scores"][f"{w}|{bits}|{fr}"] = a
                print(f"world {w} bits {bits} fraction {fr}: {a:.4f}", flush=True)
    tag = "clip"
elif part == "tune":
    bits = int(sys.argv[2])
    starts, xs, ys, vals, lrs, who = [], [], [], [], [], []
    for w in P.SETTINGS_WORLDS:
        xtr, ytr, xva, yva = data(w)
        for lr in (json.loads(os.environ["NM_TUNE_LR"]) if os.environ.get("NM_TUNE_LR") else P.TUNE_LR):
            starts.append(load(w)); xs.append(xtr.astype(np.uint8)); ys.append(ytr); lrs.append(lr); who.append(w)
        vals.append((w, xva, yva))
    checks = P.TUNE_STEPS + ([P.TUNE_WIDE] if os.environ.get("NM_TUNE_WIDE") else [])
    saved = C.fine_tune(starts, np.stack(xs), np.stack(ys), bits, lrs, checks, seed=P.SETTINGS_WORLDS[0])
    V = {w: (xva, yva) for w, xva, yva in vals}
    out["scores"] = {}
    for k, nets in saved.items():
        for (Wi, Wo), lr, w in zip(nets, lrs, who):
            a = C.accuracy(C.chip_forward(V[w][0], Wi, Wo, bits=bits)[0], V[w][1])
            out["scores"][f"{w}|{lr}|{k}"] = a
            print(f"bits {bits} world {w} lr {lr} steps {k}: {a:.4f}", flush=True)
    for w in P.SETTINGS_WORLDS:
        Wi, Wo = load(w)
        out["scores"][f"{w}|untuned|0"] = C.accuracy(C.chip_forward(V[w][0], Wi, Wo, bits=bits)[0], V[w][1])
    tag = f"tune-{bits}" + ("-wide" if os.environ.get("NM_TUNE_WIDE") else "")
elif part == "onchip":
    w = int(sys.argv[2])
    xtr, ytr, xva, yva = data(w)
    Wi, Wo = load(w)
    _, ntr = C.chip_forward(xtr, Wi, Wo, bits=8)
    _, nva = C.chip_forward(xva, Wi, Wo, bits=8)
    from sklearn.linear_model import LogisticRegression
    out["offchip"] = {}
    for c in P.OFFCHIP_C:
        m = LogisticRegression(C=c, max_iter=3000).fit(ntr, ytr)
        out["offchip"][str(c)] = float(m.score(nva, yva))
        print(f"off-chip C {c}: {out['offchip'][str(c)]:.4f}", flush=True)
    out["scores"] = {}
    for wmax in P.WMAXES:
        for eta in P.ETAS:
            out["scores"][f"float|0|{wmax}|{eta}"] = C.online_readout(ntr, ytr, None, "float", eta, wmax, w, nva, yva)[0]
            for bits in P.CHIP_WIDTHS:
                for mode in ("nearest", "stochastic"):
                    out["scores"][f"{mode}|{bits}|{wmax}|{eta}"] = C.online_readout(ntr, ytr, bits, mode, eta, wmax, w, nva, yva)[0]
        print(f"largest weight {wmax} done", flush=True)
    tag = f"onchip-{w}"
else:
    raise SystemExit(__doc__)
out["cpu_s"] = time.process_time() - t0
print(f"processor seconds {out['cpu_s']:.1f}")
json.dump(out, open(os.path.join(P.RUNS, f"settings-{tag}.json"), "w"), indent=1)
