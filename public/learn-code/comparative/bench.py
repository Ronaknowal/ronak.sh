"""The bench of species: carrying a number from animals to a 70 kg primate.

Every quantity is made up by this program. For each quantity and species

    log10 y(species) = a + b * x + delta * primate + eps(species),   x = log10(body mass / 1 kg)

kinds:  the same everywhere  b = 0, delta = 0
        set by size          b ~ U(.15, .35), delta = 0
        set by lineage       b ~ U(.15, .35), |delta| ~ U(.2, .5), sign random
eps ~ N(0, zeta): each species' own departure from any rule.
A reading is the value plus N(0, sigma / sqrt(n)); n readings are averaged.
A dish holds the same tissue with a preparation shift: s0 + N(0, zeta_prep), s0 = +-U(.1, .4).
The target is the person (70 kg, a primate). Errors are |log10(prediction / truth)|.

Usage:  python bench.py            the 20 final worlds (seeds 1600-1619), writes results.json
        python bench.py --pilot    pilot worlds 11-15 only, prints a short table, writes nothing
"""
import json
import sys
import time

import numpy as np

SPECIES = {  # body mass in kg (a typical adult, chosen), primate?
    "mouse": (0.025, 0), "rat": (0.3, 0), "marmoset": (0.35, 1), "cat": (4.0, 0),
    "macaque": (7.0, 1), "dog": (25.0, 0), "person": (70.0, 1),
}
NAMES = list(SPECIES)
X = np.array([np.log10(SPECIES[s][0]) for s in NAMES])
P = np.array([SPECIES[s][1] for s in NAMES])
I = {s: i for i, s in enumerate(NAMES)}
H = I["person"]
DESIGNS = {
    "mouse+rat": ["mouse", "rat"],
    "mouse+dog": ["mouse", "dog"],
    "mouse+macaque": ["mouse", "macaque"],
    "mouse+dog+macaque": ["mouse", "dog", "macaque"],
    "mouse+dog+marmoset+macaque": ["mouse", "dog", "marmoset", "macaque"],
}
KINDS = ["same", "size", "lineage"]
ZETAS = [0.02, 0.05, 0.10, 0.15]
ZETA_PREPS = [0.02, 0.05]
SIGMA, N_READ, B0 = 0.10, 8, 0.25
SHRINK = [0.0, 0.25, 0.5, 0.75, 1.0]
PER_KIND = 400
FINAL_SEEDS = list(range(1600, 1620))
VALID_SEEDS = list(range(1690, 1695))
PILOT_SEEDS = list(range(11, 16))


def draw(rng, kind, zeta, zeta_prep):
    R = PER_KIND
    a = rng.uniform(-1, 1, R)
    b = np.zeros(R) if kind == "same" else rng.uniform(0.15, 0.35, R)
    d = np.zeros(R)
    if kind == "lineage":
        d = rng.choice([-1, 1], R) * rng.uniform(0.2, 0.5, R)
    eps = rng.normal(0, zeta, (R, len(NAMES)))
    body = a[:, None] + b[:, None] * X[None] + d[:, None] * P[None] + eps
    s0 = rng.choice([-1, 1], R) * rng.uniform(0.1, 0.4, R)
    dish = body + s0[:, None] + rng.normal(0, zeta_prep, (R, len(NAMES)))
    se = SIGMA / np.sqrt(N_READ)
    read_body = body + rng.normal(0, se, body.shape)
    read_dish = dish + rng.normal(0, se, dish.shape)
    rule = a + b * X[H] + d * P[H]
    return body, read_body, read_dish, rule


def nearest(ii, primate_first):
    """Index of the measured species nearest the person in size (or, if asked, the nearest primate)."""
    pool = [i for i in ii if P[i] == 1] if primate_first and any(P[i] for i in ii) else ii
    return pool[int(np.argmin([abs(X[i] - X[H]) for i in pool]))]


def line(x, y, shrink=1.0):
    """Least-squares line through (x, y) for many quantities at once; slope times shrink."""
    xm = x.mean()
    slope = ((x - xm)[None] * (y - y.mean(1, keepdims=True))).sum(1) / ((x - xm) ** 2).sum()
    return y.mean(1) + shrink * slope * (X[H] - xm)


def predictions(read_body, read_dish, shrink_of):
    out = {
        "measure the person": read_body[:, H],
        "human tissue in a dish": read_dish[:, H],
        "dish, shift from mouse": read_dish[:, H] - (read_dish[:, I["mouse"]] - read_body[:, I["mouse"]]),
        "carry the mouse number": read_body[:, I["mouse"]],
    }
    for dn, names in DESIGNS.items():
        ii = [I[s] for s in names]
        x, y, p = X[ii], read_body[:, ii], P[ii]
        ns, nr = nearest(ii, False), nearest(ii, True)
        out[(dn, "nearest in size")] = read_body[:, ns]
        out[(dn, "nearest relative")] = read_body[:, nr]
        out[(dn, "fixed exponent 0.25")] = read_body[:, ns] + B0 * (X[H] - X[ns])
        out[(dn, "average")] = y.mean(1)
        out[(dn, "one line")] = line(x, y)
        if shrink_of is not None:
            out[(dn, "shrunk line")] = line(x, y, shrink_of[dn])
        if p.sum() >= 1 and (p == 0).sum() >= 2:
            A = np.c_[np.ones_like(x), x, p]
            coef = np.linalg.lstsq(A, y.T, rcond=None)[0]
            out[(dn, "line + primate step")] = coef[0] + coef[1] * X[H] + coef[2]
    return out


def world(seed, zeta, zeta_prep, shrink_of):
    rng = np.random.default_rng(seed)
    res = {}
    for kind in KINDS:
        body, rb, rd, rule = draw(rng, kind, zeta, zeta_prep)
        truth = body[:, H]
        errs = {k: np.abs(v - truth) for k, v in predictions(rb, rd, shrink_of).items()}
        errs["the rule-perfect limit"] = np.abs(rule - truth)
        res[kind] = errs
    return res


def key(k):
    return k if isinstance(k, str) else f"{k[0]} | {k[1]}"


def choose_shrink(zeta):
    """c per design, chosen on validation worlds by the median error over the three kinds mixed equally."""
    chosen, scores = {}, {}
    for dn, names in DESIGNS.items():
        row = []
        for c in SHRINK:
            pooled = []
            for s in VALID_SEEDS:
                rng = np.random.default_rng(s)
                for kind in KINDS:
                    body, rb, rd, _ = draw(rng, kind, zeta, 0.05)
                    ii = [I[t] for t in names]
                    pooled.append(np.abs(line(X[ii], rb[:, ii], c) - body[:, H]))
            row.append(float(np.median(np.concatenate(pooled))))
        scores[dn] = row
        chosen[dn] = SHRINK[int(np.argmin(row))]
    return chosen, scores


def lever(names):
    x = np.array([X[I[s]] for s in names])
    return 1 / len(x) + (X[H] - x.mean()) ** 2 / ((x - x.mean()) ** 2).sum()


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    pilot = "--pilot" in sys.argv
    seeds = PILOT_SEEDS if pilot else FINAL_SEEDS
    t0 = time.process_time()
    out = {"settings": {"species": SPECIES, "designs": DESIGNS, "sigma": SIGMA, "readings": N_READ,
                        "b0": B0, "per_kind": PER_KIND, "seeds": seeds, "validation_seeds": VALID_SEEDS,
                        "zetas": ZETAS, "zeta_preps": ZETA_PREPS, "shrink_list": SHRINK},
           "lever": {dn: lever(names) for dn, names in DESIGNS.items()},
           "shrink": {}, "medians": {}}
    for zeta in ZETAS:
        chosen, scores = (None, None) if pilot else choose_shrink(zeta)
        out["shrink"][str(zeta)] = {"chosen": chosen, "scores": scores}
        for zp in ZETA_PREPS:
            cell = {}
            for s in seeds:
                for kind, errs in world(s, zeta, zp, chosen).items():
                    for k, v in errs.items():
                        cell.setdefault(kind, {}).setdefault(key(k), []).append(float(np.median(v)))
            out["medians"][f"{zeta}|{zp}"] = cell
    out["processor_seconds"] = time.process_time() - t0
    if pilot:
        for zeta in ZETAS:
            cell = out["medians"][f"{zeta}|0.05"]
            print(f"\nzeta {zeta}: median factor off, by kind (same / size / lineage)")
            for k in cell["size"]:
                vals = [10 ** np.mean(cell[kind][k]) if k in cell[kind] else float("nan") for kind in KINDS]
                print(f"  {k:52s}" + "  ".join(f"{v:5.2f}" for v in vals))
        print(f"\nprocessor seconds {out['processor_seconds']:.1f}")
        return
    with open("results.json", "w", encoding="utf-8") as f:
        json.dump(out, f, indent=1)
    print(f"20 worlds written to results.json in {out['processor_seconds']:.1f} processor seconds")


if __name__ == "__main__":
    main()
