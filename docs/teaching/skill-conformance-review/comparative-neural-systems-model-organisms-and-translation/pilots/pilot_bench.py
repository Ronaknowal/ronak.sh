"""Pilot of the bench of species (stage 1). Seeds 1-5 only; no final number comes from here.

A quantity y is generated per species as
    log10 y = a + b * log10(M / 1 kg) + delta * primate + eps_species + noise
kinds: constant (b = 0, delta = 0), size (b in [.15, .35], delta = 0),
lineage (b in [.15, .35], |delta| in [.2, .5]).
eps_species ~ N(0, tau): each species' own departure from any rule.
noise ~ N(0, sigma / sqrt(n)): measurement scatter of n readings.
The person (human) is the target; its true value includes its own eps.
"""
import os, sys
os.environ.setdefault("OMP_NUM_THREADS", "1")
import numpy as np

SPECIES = {  # mass in kg [choice], primate flag
    "mouse": (0.025, 0), "rat": (0.3, 0), "marmoset": (0.35, 1), "cat": (4.0, 0),
    "macaque": (7.0, 1), "dog": (25.0, 0), "human": (70.0, 1),
}
DESIGNS = {
    "mouse": ["mouse"],
    "mouse+rat": ["mouse", "rat"],
    "mouse+dog": ["mouse", "dog"],
    "mouse+macaque": ["mouse", "macaque"],
    "mouse+rat+macaque": ["mouse", "rat", "macaque"],
    "mouse+dog+macaque": ["mouse", "dog", "macaque"],
    "mouse+dog+marmoset+macaque": ["mouse", "dog", "marmoset", "macaque"],
}


def draw_quantity(rng, kind):
    a = rng.uniform(-1, 1)
    b = 0.0 if kind == "constant" else rng.uniform(0.15, 0.35)
    d = 0.0
    if kind == "lineage":
        d = rng.choice([-1, 1]) * rng.uniform(0.2, 0.5)
    return a, b, d


def measure(rng, q, names, tau, sigma, n):
    a, b, d = q
    out = {}
    eps = {s: rng.normal(0, tau) for s in SPECIES}
    for s in names + ["human"]:
        M, p = SPECIES[s]
        true = a + b * np.log10(M) + d * p + eps[s]
        out[s] = (true, true + rng.normal(0, sigma / np.sqrt(n)))
    return out


def predict(rule, names, obs):
    x = np.array([np.log10(SPECIES[s][0]) for s in names])
    y = np.array([obs[s][1] for s in names])
    pr = np.array([SPECIES[s][1] for s in names])
    xh = np.log10(SPECIES["human"][0])
    if rule == "carry mouse":
        return obs["mouse"][1]
    if rule == "nearest size":
        return y[np.argmin(np.abs(x - xh))]
    if rule == "nearest relative":
        if pr.any():
            idx = np.where(pr == 1)[0]
            return y[idx[np.argmin(np.abs(x[idx] - xh))]]
        return y[np.argmin(np.abs(x - xh))]
    if rule == "average":
        return y.mean()
    if rule == "one line":
        if len(set(x)) < 2:
            return None
        b, a = np.polyfit(x, y, 1)
        return a + b * xh
    if rule == "line + primate step":
        if pr.sum() == 0 or (pr == 0).sum() < 2:
            return None
        X = np.c_[np.ones_like(x), x, pr]
        coef, *_ = np.linalg.lstsq(X, y, rcond=None)
        return coef[0] + coef[1] * xh + coef[2]
    raise ValueError(rule)


RULES = ["carry mouse", "nearest size", "nearest relative", "average", "one line", "line + primate step"]


def run(seed, tau, sigma, n, reps=2000):
    rng = np.random.default_rng(seed)
    res = {}
    for kind in ["constant", "size", "lineage"]:
        for _ in range(reps):
            q = draw_quantity(rng, kind)
            for dname, names in DESIGNS.items():
                obs = measure(rng, q, names, tau, sigma, n)
                truth = obs["human"][0]
                for r in RULES:
                    p = predict(r, names, obs)
                    if p is None:
                        continue
                    res.setdefault((kind, dname, r), []).append(abs(p - truth))
    return res


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    tau = float(sys.argv[1]) if len(sys.argv) > 1 else 0.05
    sigma, n = 0.10, 8
    allres = {}
    for seed in range(1, 6):
        for k, v in run(seed, tau, sigma, n, reps=400).items():
            allres.setdefault(k, []).extend(v)
    print(f"tau={tau} sigma={sigma} n={n}; median factor off (share off by >25%)")
    for kind in ["constant", "size", "lineage", "all"]:
        print("==", kind)
        for dname in DESIGNS:
            row = []
            for r in RULES:
                if kind == "all":
                    v = sum((allres.get((k, dname, r), []) for k in ["constant", "size", "lineage"]), [])
                else:
                    v = allres.get((kind, dname, r), [])
                if not v:
                    row.append("   -        ")
                    continue
                v = np.array(v)
                row.append(f"{10**np.median(v):5.2f}({np.mean(v > np.log10(1.25)):.2f})")
            print(f"{dname:28s}", " ".join(row))
    print("rules:", RULES)


if __name__ == "__main__":
    main()
