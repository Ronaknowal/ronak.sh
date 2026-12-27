"""One final world: every arm at its frozen setting.   python finals.py 3101
World w uses network seed w - 3100 for every network (one common start). Writes runs/world_<w>.json."""
import json, os, sys, time
import numpy as np
import creditlib as cl

sys.stdout.reconfigure(encoding="utf-8")
w = int(sys.argv[1])
seed = w - 3100
S = {}
for g in ("cheap", "ep1", "ep2", "exact"):
    S.update({k: v["chosen"] for k, v in json.load(open(f"settings_{g}.json")).items()})
world = cl.make_world(w)
res = dict(world=w, seed=seed, class_share_test=float(world["yte"].mean()), acc={}, train={}, extra={})
cpu = {}


def put(name, test, train=None, **extra):
    res["acc"][name] = test
    if train is not None:
        res["train"][name] = train
    if extra:
        res["extra"][name] = extra
    print(f"{name}: test {test:.4f}" + (f", train {train:.4f}" if train is not None else ""), flush=True)


t0 = time.process_time()
put("linear readout", cl.logistic(world["xtr"], world["ytr"], world["xte"], world["yte"], S["linear readout"]["C"])[0])
for width in (32, 1024):
    c = S[f"random features, {width}"]
    put(f"random features, {width}", cl.random_features(world, width, c["s_b"], c["ridge"], seed))
put("pairwise rule", cl.logistic(cl.pair_features(world["xtr"]), world["ytr"], cl.pair_features(world["xte"]), world["yte"], S["pairwise rule"]["C"])[0])
put("limit", cl.limit(world))
cpu["rivals"] = time.process_time() - t0

for name, rule in (("backprop", "bp"), ("feedback alignment", "fa"), ("sign symmetry", "ss"), ("Kolen-Pollack", "kp")):
    t0 = time.process_time()
    c = S[name]
    o = cl.train_ff(world, rule, c["lr"], lam_kp=c.get("lam_kp", 0.0), seed=seed, trace=True)
    put(name, o["test"], o["train"], plane_share=o["plane_share"], plane_share_start=o["plane_share_start"], trace=o["trace"])
    cpu[name] = time.process_time() - t0
for name, rule, base in (("feedback alignment, readout frozen", "fa", "feedback alignment"), ("backprop, readout frozen", "bp", "backprop")):
    o = cl.train_ff(world, rule, S[base]["lr"], seed=seed, freeze_out=True, trace=True)
    put(name, o["test"], o["train"], trace=o["trace"])

for name, mode in (("EP, one-sided", "ep1"), ("EP, symmetric", "ep2")):
    t0 = time.process_time()
    c = S[name]
    o = cl.train_settling(world, mode, c["lrs"], beta=c["beta"], seed=seed, snapshot_epoch=20, trace=(w == 3101))
    snap = o.pop("snapshot")
    put(name, o["test"], o["train"], plane_share=o["plane_share"], test_per_epoch=o.get("test_per_epoch"),
        snapshot_epoch_20=[a.tolist() for a in snap])
    cpu[name] = time.process_time() - t0
t0 = time.process_time()
o = cl.train_settling(world, "exact", S["exact gradient"]["lrs"], seed=seed, trace=(w == 3101))
put("exact gradient", o["test"], o["train"], skips_per_epoch=o["skips_per_epoch"], skip_share=o["skip_share"],
    plane_share=o["plane_share"], test_per_epoch=o.get("test_per_epoch"))
cpu["exact gradient"] = time.process_time() - t0
if w == 3101:
    # Side run on world 3101 only: the exact gradient never skipped, its norm clipped to 1 [choice]: separates the guard's skips from the rest.
    t0 = time.process_time()
    o = cl.train_settling(world, "exact_clip", S["exact gradient"]["lrs"], seed=seed, clip_norm=1.0)
    put("exact gradient, norm-clipped, no skips", o["test"], o["train"])
    cpu["exact gradient, norm-clipped"] = time.process_time() - t0
res["cpu_s"] = cpu
res["settings"] = S
os.makedirs("runs", exist_ok=True)
json.dump(res, open(f"runs/world_{w}.json", "w"))
print("cpu seconds:", {k: round(v, 1) for k, v in cpu.items()})
