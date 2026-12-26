"""Training search on a TUNING world (901 to 903 only). The score is fixed beforehand:
mean accuracy over K = 0, 5, 20 on the twelve new shops of the tuning world (six of known style, six with a style
of their own, together), each plan with its own best fit setting per K (layer plans: layer refitted; code plans: code fitted).
Usage: python search.py <world> <json list of [rate, decay, steps]> [plans, comma separated]"""
import sys, time, json
sys.stdout.reconfigure(encoding="utf-8")
import numpy as np
import room

SEED = int(sys.argv[1])
SETTINGS = json.loads(sys.argv[2])
WANT = sys.argv[3].split(",") if len(sys.argv) > 3 else list(room.PLANS)
assert SEED in (901, 902, 903), "the search may only touch tuning worlds"
t0 = time.process_time()
R = room.Room(SEED, exam=400)
new = R.new_shops("B") + R.new_shops("N")
out = {}
for plan in WANT:
    for rate, decay, steps in SETTINGS:
        t = time.process_time()
        tag = f" r{rate} dc{decay} s{steps}"
        name = R.train(plan, dict(rate=rate, decay=decay, steps=int(steps)), tag=tag)
        f, grid, _ = (R.net_code(name) if "code" in plan else R.net_layer(name))
        per_K = {}
        for K in (0, 5, 20):
            per_K[K] = max(float(np.mean([f(s, K, g) for s in new])) for g in grid)
        score = float(np.mean(list(per_K.values())))
        out[f"{plan}|{rate}|{decay}|{steps}"] = dict(score=score, per_K=per_K)
        print(f"{plan:15s} rate {rate:<6g} decay {decay:<6g} steps {steps:<5d} score {score:.4f}   K=0 {per_K[0]:.3f}  K=5 {per_K[5]:.3f}  K=20 {per_K[20]:.3f}   [{time.process_time() - t:.1f} s]", flush=True)
        del R.readers[name]
        for s in new:
            s.Z.pop(name, None)
stamp = "-".join(p.split()[0][:2] + p.split()[-1][:2] for p in WANT) + f"_{len(SETTINGS)}x{SETTINGS[0][2]}"
json.dump(out, open(f"runs/search_{SEED}_{stamp}.json", "w"), indent=1)
print(f"peak memory {room.peak_memory_mb():.0f} MB   processor time {time.process_time() - t0:.1f} s")
