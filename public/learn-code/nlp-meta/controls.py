"""Controls that a null rests on, and the side run on the length of the code.
Usage: python controls.py one-style <world> | no-false-friends <world> | code-length 901
  one-style         a world with a single house style: the code has nothing to adapt. Code each minus one answer.
  no-false-friends  the false friends are taken out of the writing: nothing contradicts. One answer minus layer each.
  code-length       tuning world 901 only: codes of 3 and 12 numbers, scored as in the training search."""
import sys, time, json
sys.stdout.reconfigure(encoding="utf-8")
import numpy as np
import room

WHAT, SEED = sys.argv[1], int(sys.argv[2])
TRAIN = json.load(open("runs/train_settings.json"))
FIT = json.load(open("runs/fit_settings.json"))
t0 = time.process_time()
KS = (0, 5, 20)


def trained(R, plan, **more):
    rate, decay, steps = TRAIN[plan]
    return R.train(plan, dict(rate=rate, decay=decay, steps=int(steps), **more), tag="".join(f" {k}{v}" for k, v in more.items()))


def at_frozen(R, f, arm, group):
    return [[f(s, K, tuple(FIT[arm][str(K)])) for K in KS] for s in group]


out = dict(what=WHAT, world=SEED, K=list(KS))
if WHAT == "one-style":
    R = room.Room(SEED, styles=1)
    group = R.new_shops("B", 12)
    out["code each | code fitted [6]"] = at_frozen(R, R.net_code(trained(R, "code each"))[0], "code each | code fitted [6]", group)
    out["one answer | layer refitted [68]"] = at_frozen(R, R.net_layer(trained(R, "one answer"))[0], "one answer | layer refitted [68]", group)
elif WHAT == "no-false-friends":
    R = room.Room(SEED, w_false=0.0)
    group = R.new_shops("B") + R.new_shops("N")
    for plan in ("one answer", "layer each"):
        out[f"{plan} | layer refitted [68]"] = at_frozen(R, R.net_layer(trained(R, plan))[0], f"{plan} | layer refitted [68]", group)
elif WHAT == "code-length":
    assert SEED == 901
    R = room.Room(SEED, exam=400)
    group = R.new_shops("B") + R.new_shops("N")
    for m in (3, 12):
        for plan in ("code each", "practise code"):
            f, grid, _ = R.net_code(trained(R, plan, m=m))
            per_K = {K: max(float(np.mean([f(s, K, g) for s in group])) for g in grid) for K in KS}
            out[f"{plan} m={m}"] = dict(score=float(np.mean(list(per_K.values()))), per_K=per_K)
for k, v in out.items():
    if isinstance(v, list) and v and isinstance(v[0], list):
        print(f"{k:36s} mean over shops at K = 0, 5, 20: " + " ".join(f"{x:.4f}" for x in np.mean(v, 0)))
    elif isinstance(v, dict):
        print(k, v)
out["processor_seconds"] = time.process_time() - t0
json.dump(out, open(f"runs/control_{WHAT}_{SEED}.json", "w"))
print(f"{WHAT} world {SEED}: processor time {out['processor_seconds']:.1f} s")
