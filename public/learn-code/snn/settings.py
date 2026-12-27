"""Settings search on the settings worlds (nothing here sees a final world).

python settings.py rivals 3091          every rival's grid, the hand-wired limit's windows
python settings.py rivalswide 3091      the widened lists (rivals.GRID_WIDE)
python settings.py nets 3091 spike 0 10 networks SPIKE_GRID[0:10] (and so on), stacked
python settings.py nets 3092 pick       the best of each network arm again on world 3092
Writes runs/settings-<world>-<part>.json.
"""
import json, os, sys, time
import numpy as np
import snnlib as L, rivals as Rv, plan as P

sys.stdout.reconfigure(encoding="utf-8")
part, world = sys.argv[1], int(sys.argv[2])
os.makedirs(P.RUNS, exist_ok=True)
t0 = time.process_time()
ttr, ytr, _ = L.make_world(world, P.N_TRAIN)
tva, yva, _ = L.make_world(world + 50, P.N_VAL)
out = {"world": world}
if part in ("rivals", "rivalswide"):
    for arm, grid in (Rv.GRID if part == "rivals" else Rv.GRID_WIDE).items():
        out[arm] = []
        for s in grid:
            acc = float((Rv.fit(arm, s, ttr, ytr)(tva) == yva).mean())
            out[arm].append([s, acc])
            print(arm, s, f"{acc:.4f}", flush=True)
    if part == "rivals":
        out["hand-wired limit"] = [[dict(dt_c=w), float((L.hand_limit(L.raster_times(tva), w) == yva).mean())] for w in P.LIMIT_WINDOWS]
        print("hand-wired limit", out["hand-wired limit"])
    tag = part
else:
    kind = sys.argv[3]
    if kind == "pick":
        prev = [json.load(open(os.path.join(P.RUNS, f))) for f in sorted(os.listdir(P.RUNS)) if f.startswith(f"settings-{P.SETTINGS_WORLDS[0]}-nets")]
        rows = [r for p in prev for r in p["nets"]]
        cfg = []
        for mode in ("spike", "fixed", "twin"):
            mine = sorted([r for r in rows if r["cfg"]["mode"] == mode], key=lambda r: -r["acc"])
            cfg += [r["cfg"] for r in mine[:1]]
        groups = [[c for c in cfg if c["mode"] != "twin"], [c for c in cfg if c["mode"] == "twin"]]
        tag = "nets-pick"
    else:
        lo, hi = int(sys.argv[4]), int(sys.argv[5])
        grid = {"spike": P.SPIKE_GRID, "fixed": P.FIXED_GRID, "twin": P.TWIN_GRID}[kind]
        groups = [grid[lo:hi]]
        tag = f"nets-{kind}-{lo}-{hi}"
    xtr, xva = L.raster(ttr), L.raster(tva)
    out["nets"] = []
    for cfg in groups:
        if not cfg:
            continue
        S = L.Stack(cfg, hidden=P.HIDDEN, seed=world)
        L.train(S, xtr, ytr, steps=P.STEPS, batch=P.BATCH, seed=world)
        acc, spk = S.accuracy(xva, yva)
        for c, a, sp in zip(cfg, acc, spk):
            out["nets"].append(dict(cfg=c, acc=float(a), spikes_per_cell=float(sp)))
            print(P.name(c), f"{a:.4f}", f"hidden spikes per cell per trial {sp:.3f}", flush=True)
out["cpu_s"] = time.process_time() - t0
print(f"processor seconds {out['cpu_s']:.1f}")
json.dump(out, open(os.path.join(P.RUNS, f"settings-{world}-{tag}.json"), "w"), indent=1)
