"""Exams. python use_rules.py "home" "400 turns" ...  writes runs/exam_<use>.npz: log10 error, one row per rule, one column per piano.
python use_rules.py speeds   reads what the network rule does to each block and scores the rule reduced to that."""
import glob, json, os, sys, time
import numpy as np
from rules import RULES, CosineAdam, Speeds, Net, exam
from tuning import USES, dials

SEEDS = (21, 22, 23, 24, 25)


def rules(use):
    for name in RULES:
        for path in sorted(glob.glob(f"runs/{name}_*_100.npz")): yield os.path.basename(path)[:-8], RULES[name](), np.load(path)["theta"]
    if use in ("home", "25 turns", "400 turns"):
        for name in ("network", "blocks"):
            if os.path.exists(f"runs/{name}_21_25.npz"): yield f"{name} on 25 turns", RULES[name](), np.load(f"runs/{name}_21_25.npz")["theta"]
    for name, q in json.load(open(f"runs/tune_{use.replace(' ', '_')}.json"))["best"].items(): yield name, CosineAdam(0, 4), dials(*q)
    if use != "home":           # the plain rival as tuned at home, carried along like the learned rules
        for name, q in json.load(open("runs/tune_home.json"))["best"].items():
            if "small" not in name: yield name + ", tuned at home", CosineAdam(0, 4), dials(*q)


def speeds(rule, theta, net, seed, n, turns=100):
    """Best single factor on Adam's direction, per turn and block."""
    table = np.zeros((turns, 4))
    def watch(t, u, r):
        d = r.m / (1 - r.b1 ** (t + 1)) / r.size
        for b in range(4): k = net.block == b; table[t, b] = -(u[..., k] * d[..., k]).sum() / (d[..., k] ** 2).sum()
    exam(rule, theta, net, turns, seed, n, watch=watch); return table


if __name__ == "__main__":
    for use in sys.argv[1:]:
        c = time.process_time()
        if use == "speeds":
            net, out, err = Net(), {}, {}
            for name in ("network", "blocks"):
                for s in SEEDS:
                    z = np.load(f"runs/{name}_{s}_100.npz"); out[f"{name}_{s}"] = speeds(RULES[name](), z["theta"], net, 709, 100)
                    if name == "network":
                        out["start"] = speeds(RULES[name](), z["start"], net, 709, 100)
                        err[f"reduced_{s}"] = exam(Speeds(out[f"{name}_{s}"]), np.r_[z["theta"][:3]], net, 100, USES["home"][4], USES["home"][5])[0]
            np.savez("runs/speeds.npz", **out); np.savez("runs/exam_reduced.npz", **err)
            for k, v in out.items(): m = v.mean(0); print(k, "mean speed per block", m.round(4), "first over last", round(m[:2].mean() / m[2:].mean(), 2))
            for k, v in err.items(): print(k, round(10 ** v.mean(), 4))
        else:
            net, turns, loud, _, seed, n = USES[use]
            e = {name: exam(r, theta, net, turns, seed, n, loud)[0] for name, r, theta in rules(use)}
            np.savez_compressed(f"runs/exam_{use.replace(' ', '_')}.npz", **e)
            print(use, {k: round(10 ** v.mean(), 4) for k, v in e.items()})
        print(f"  {time.process_time() - c:.1f} s", flush=True)
