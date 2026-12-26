"""Pilot 2 of the bench of species (stage 1). Seeds 11-15 only; no final number comes from here.

Adds the dish arms and the person, sweeps tau (each species' own departure from any rule).

log10 y(species, body) = a + b log10 M + delta * primate + eps_species
log10 y(species, dish) = log10 y(species, body) + s0 + eta_species     (preparation shift)
reading = value + N(0, sigma / sqrt(n))
"""
import os, sys
os.environ.setdefault("OMP_NUM_THREADS", "1")
import numpy as np

SPECIES = {"mouse": (0.025, 0), "rat": (0.3, 0), "marmoset": (0.35, 1), "cat": (4.0, 0),
           "macaque": (7.0, 1), "dog": (25.0, 0), "human": (70.0, 1)}
NAMES = list(SPECIES)
LM = np.array([np.log10(SPECIES[s][0]) for s in NAMES])
PR = np.array([SPECIES[s][1] for s in NAMES])
IDX = {s: i for i, s in enumerate(NAMES)}
H = IDX["human"]
DESIGNS = {
    "mouse+rat": ["mouse", "rat"],
    "mouse+dog": ["mouse", "dog"],
    "mouse+macaque": ["mouse", "macaque"],
    "mouse+dog+macaque": ["mouse", "dog", "macaque"],
    "mouse+dog+marmoset+macaque": ["mouse", "dog", "marmoset", "macaque"],
}
KINDS = ["constant", "size", "lineage"]


def world(seed, tau, sigma=0.10, n=8, reps=400, tau_s=0.05):
    rng = np.random.default_rng(seed)
    se = sigma / np.sqrt(n)
    out = {}
    for kind in KINDS:
        R = reps
        a = rng.uniform(-1, 1, R)
        b = np.zeros(R) if kind == "constant" else rng.uniform(0.15, 0.35, R)
        d = np.zeros(R) if kind != "lineage" else rng.choice([-1, 1], R) * rng.uniform(0.2, 0.5, R)
        eps = rng.normal(0, tau, (R, len(NAMES)))
        body = a[:, None] + b[:, None] * LM[None] + d[:, None] * PR[None] + eps
        s0 = rng.choice([-1, 1], R) * rng.uniform(0.1, 0.4, R)
        dish = body + s0[:, None] + rng.normal(0, tau_s, (R, len(NAMES)))
        rb = body + rng.normal(0, se, body.shape)
        rd = dish + rng.normal(0, se, dish.shape)
        truth = body[:, H]
        err = {}
        err["the rule-perfect limit"] = np.abs(a + b * LM[H] + d * PR[H] - truth)
        err["measure the person"] = np.abs(rb[:, H] - truth)
        err["human tissue in a dish"] = np.abs(rd[:, H] - truth)
        err["dish, shift from mouse"] = np.abs(rd[:, H] - (rd[:, IDX["mouse"]] - rb[:, IDX["mouse"]]) - truth)
        err["carry mouse"] = np.abs(rb[:, IDX["mouse"]] - truth)
        for dn, names in DESIGNS.items():
            ii = [IDX[s] for s in names]
            x, p = LM[ii], PR[ii]
            y = rb[:, ii]
            near = ii[int(np.argmin(np.abs(x - LM[H])))]
            err[(dn, "nearest size")] = np.abs(rb[:, near] - truth)
            if p.any():
                jj = [i for i in ii if PR[i] == 1]
                rel = jj[int(np.argmin(np.abs(LM[jj] - LM[H])))]
            else:
                rel = near
            err[(dn, "nearest relative")] = np.abs(rb[:, rel] - truth)
            X = np.c_[np.ones_like(x), x]
            coef = np.linalg.lstsq(X, y.T, rcond=None)[0]
            err[(dn, "one line")] = np.abs(coef[0] + coef[1] * LM[H] - truth)
            if p.sum() >= 1 and (p == 0).sum() >= 2:
                X = np.c_[np.ones_like(x), x, p]
                coef = np.linalg.lstsq(X, y.T, rcond=None)[0]
                err[(dn, "line + primate step")] = np.abs(coef[0] + coef[1] * LM[H] + coef[2] - truth)
        out[kind] = err
    return out


def fmt(v):
    return f"{10**np.median(v):5.2f}({np.mean(v > np.log10(1.25)):.2f})"


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    for tau in [0.02, 0.05, 0.10, 0.15]:
        per = [world(s, tau) for s in range(11, 16)]
        print(f"\n### tau = {tau}: median factor off (share off by more than 25 %), all three kinds pooled; per kind for lines")
        keys = list(per[0]["size"].keys())
        for k in keys:
            cells = []
            for kind in KINDS + ["all"]:
                if kind == "all":
                    v = np.concatenate([w[kk][k] for w in per for kk in KINDS if k in w[kk]])
                else:
                    if k not in per[0][kind]:
                        cells.append("     -     "); continue
                    v = np.concatenate([w[kind][k] for w in per])
                cells.append(fmt(v))
            name = k if isinstance(k, str) else f"{k[0]} | {k[1]}"
            print(f"{name:52s}", "  ".join(cells))
    print("columns: constant, size, lineage, all")


if __name__ == "__main__":
    main()
