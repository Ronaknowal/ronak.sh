"""Why did the count fall?  Five ways to keep 11 of every 72 audible cells.

A simulation of ours, with no sorter in it: it counts THE AUDIBLE SET (cells
whose spike reaches the threshold at the electrode), never units.

The world, every number a [choice] taken from the simulation of "Neurons,
Synapses & Neural Signaling":
  cells at 300,000 per mm^3 between 5 um (inner stop) and 150 um (outer
  cut-off) from each of 32 electrodes; spike size 60 uV at 50 um, falling
  with distance to the power ALPHA (2 unless said); a spread between cells
  (log-normal, 0.3 unless said); threshold 120 uV.

The five mechanisms, each with ONE dial:
  dead zone      every cell nearer than x is lost
  thinned zone   a share x of the cells nearer than 50 um is lost
  weaker spikes  every spike is multiplied by x
  higher floor   the threshold is multiplied by x (it follows the floor)
  random loss    each cell is kept with chance x

The dials are tuned on arrays 5000-5004 so that each mechanism keeps 11/72
of the day-one audible set. The readings are taken on arrays 5100-5119,
which the tuning never saw. Every mechanism sees the same cells.

Readings of one array:
  kept        audible cells now / audible cells on day one
  threshold   in uV (the level alone gives this)
  median/T    median spike size of the audible set, divided by the threshold
  largest     mean over electrodes of the largest spike, divided by day one's

    python audible.py            (about 20 s; writes audible_results.json)
"""
import json
import os
import sys
import time

import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))

DENSITY = 300000.0          # cells per mm^3
A_50, THRESHOLD = 60.0, 120.0   # uV at 50 um; uV
R_IN, R_OUT = 0.005, 0.150  # mm
ELECTRODES = 32
KEEP = 11.0 / 72.0          # Freire et al. 2011: 72 -> 11 units per session
TUNE = range(5000, 5005)
FINAL = range(5100, 5120)
MECHANISMS = ["dead zone", "thinned zone", "weaker spikes", "higher floor", "random loss"]
T20 = 2.093024              # two-sided 95 % point of t with 19 degrees of freedom


def cells(seed, alpha, spread):
    rng = np.random.default_rng(seed)
    volume = 4.0 / 3.0 * np.pi * (R_OUT ** 3 - R_IN ** 3)
    per = rng.poisson(DENSITY * volume, ELECTRODES)
    electrode = np.repeat(np.arange(ELECTRODES), per)
    n = int(per.sum())
    r = (R_IN ** 3 + rng.random(n) * (R_OUT ** 3 - R_IN ** 3)) ** (1.0 / 3.0)
    size = A_50 * (0.050 / r) ** alpha * np.exp(spread * rng.standard_normal(n))
    lot = rng.random(n)         # one lot per cell, used by the two chance mechanisms
    return electrode, r, size, lot


def reading(world, mechanism, x, electrodes=ELECTRODES):
    electrode, r, size, lot = world
    alive = electrode < electrodes
    threshold = THRESHOLD
    if mechanism == "dead zone":
        alive = alive & (r > x)
    elif mechanism == "thinned zone":
        alive = alive & ~((r < 0.050) & (lot < x))
    elif mechanism == "weaker spikes":
        size = size * x
    elif mechanism == "higher floor":
        threshold = THRESHOLD * x
    elif mechanism == "random loss":
        alive = alive & (lot < x)
    heard = alive & (size >= threshold)
    a, e = size[heard], electrode[heard]
    if a.size == 0:
        return 0, threshold, float("nan"), float("nan")
    tops = np.zeros(electrodes)
    np.maximum.at(tops, e, a)
    tops = tops[tops > 0]
    return int(a.size), threshold, float(np.median(a) / threshold), float(tops.mean())


DIAL_RANGE = {  # (low, high, does a larger dial lose more?)
    "dead zone": (R_IN, R_OUT, True), "thinned zone": (0.0, 1.0, True),
    "weaker spikes": (0.01, 1.0, False), "higher floor": (1.0, 60.0, True),
    "random loss": (0.0, 1.0, False),
}


def tune(mechanism, worlds):
    low, high, more_loses = DIAL_RANGE[mechanism]
    day = sum(reading(w, "day one", 0)[0] for w in worlds)
    for _ in range(40):
        mid = (low + high) / 2.0
        kept = sum(reading(w, mechanism, mid)[0] for w in worlds) / day
        if (kept > KEEP) == more_loses:
            low = mid
        else:
            high = mid
    return (low + high) / 2.0


def t_interval(d):
    d = np.asarray(d, float)
    half = T20 * d.std(ddof=1) / np.sqrt(d.size)
    return [float(d.mean()), float(d.mean() - half), float(d.mean() + half)]


def wilson(k, n, z=1.959964):
    p = k / n
    mid = (p + z * z / (2 * n)) / (1 + z * z / n)
    half = z * np.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / (1 + z * z / n)
    return [float(mid - half), float(mid + half)]


def one_world(alpha, spread):
    tuning = [cells(s, alpha, spread) for s in TUNE]
    final = [cells(s, alpha, spread) for s in FINAL]
    dial = {m: tune(m, tuning) for m in MECHANISMS}
    out = {"alpha": alpha, "spread": spread, "dial": dial, "by_electrodes": {}}
    for electrodes in (32, 4):
        day = np.array([reading(w, "day one", 0, electrodes) for w in final], float)
        table = {"day one": {"count": day[:, 0].tolist(), "kept": [1.0] * len(final),
                             "threshold": day[:, 1].tolist(), "median_over_T": day[:, 2].tolist(),
                             "largest": [1.0] * len(final)}}
        for m in MECHANISMS:
            x = np.array([reading(w, m, dial[m], electrodes) for w in final], float)
            table[m] = {"count": x[:, 0].tolist(), "kept": (x[:, 0] / day[:, 0]).tolist(),
                        "threshold": x[:, 1].tolist(), "median_over_T": x[:, 2].tolist(),
                        "largest": (x[:, 3] / day[:, 3]).tolist()}
        out["by_electrodes"][str(electrodes)] = table
    return out


def zone_left(spread, alpha=2.0, zone=0.050):
    """Share of the day-one audible set left by a TOTAL dead zone of 50 um."""
    heard = left = 0
    for s in FINAL:
        electrode, r, size, lot = cells(s, alpha, spread)
        a = size >= THRESHOLD
        heard += int(a.sum())
        left += int((a & (r > zone)).sum())
    return left / heard, left / (len(FINAL) * ELECTRODES), heard / (len(FINAL) * ELECTRODES)


if __name__ == "__main__":
    t0 = time.process_time()
    results = {"keep": KEEP, "worlds": {}, "zone_50um": {}}
    for alpha in (2, 1, 3):
        results["worlds"][f"alpha{alpha}"] = one_world(float(alpha), 0.3)
    for spread in (0.0, 0.3, 0.6):
        share, per_el, heard = zone_left(spread)
        results["zone_50um"][f"spread{spread:g}"] = {"share_left": share, "left_per_electrode": per_el,
                                                    "audible_per_electrode_day_one": heard}

    w = results["worlds"]["alpha2"]
    t32 = w["by_electrodes"]["32"]
    print("exponent 2, spread 0.3, 32 electrodes; medians over arrays 5100-5119 [smallest, largest]")
    print(f"listening radius with no spread: {50*(A_50/THRESHOLD)**0.5:.1f} um")
    day_per = np.array(t32["day one"]["count"]) / ELECTRODES
    print(f"day one: {day_per.min():.1f} to {day_per.max():.1f} audible cells per electrode")
    print(f"{'mechanism':14s} {'dial':>8s} {'kept':>22s} {'threshold uV':>13s} {'median/T':>22s} {'largest/day one':>22s}")
    for m in ["day one"] + MECHANISMS:
        x = t32[m]
        def cell(v):
            v = np.array(v)
            return f"{np.median(v):.3f} [{v.min():.3f}, {v.max():.3f}]"
        d = "" if m == "day one" else f"{w['dial'][m]:.4g}"
        print(f"{m:14s} {d:>8s} {cell(x['kept']):>22s} {x['threshold'][0]:13.0f} "
              f"{cell(x['median_over_T']):>22s} {cell(x['largest']):>22s}")

    def diff(table, a, b, what):
        return t_interval(np.array(table[a][what]) - np.array(table[b][what]))

    lines = {}
    kept = {m: float(np.median(t32[m]["kept"])) for m in MECHANISMS}
    lines["B1"] = {"value": kept, "pass": all(abs(v - KEEP) <= 0.02 for v in kept.values())}
    d2 = diff(t32, "dead zone", "weaker spikes", "median_over_T")
    d1 = diff(results["worlds"]["alpha1"]["by_electrodes"]["32"], "dead zone", "weaker spikes", "median_over_T")
    lines["B2"] = {"value": {"alpha2": d2, "alpha1": d1}, "pass": d2[2] < -0.30 and d1[2] < -0.10}
    same = np.array(t32["higher floor"]["median_over_T"]) - np.array(t32["weaker spikes"]["median_over_T"])
    factor = w["dial"]["higher floor"]
    lines["B3"] = {"value": {"largest_abs_difference": float(np.abs(same).max()), "threshold_factor": factor},
                   "pass": float(np.abs(same).max()) < 1e-9 and 3.2 <= factor <= 3.7}
    d = diff(t32, "weaker spikes", "random loss", "median_over_T")
    lines["B4"] = {"value": d, "pass": -0.10 < d[1] and d[2] < 0.10}
    d = diff(t32, "weaker spikes", "random loss", "largest")
    below = int((np.array(t32["random loss"]["largest"]) < np.array(t32["weaker spikes"]["largest"])).sum())
    lines["B5"] = {"value": {"difference": d, "arrays_random_below_weaker": below, "of": 20,
                             "interval": wilson(below, 20)},
                   "pass": -0.15 < d[1] and d[2] < -0.02}
    d = diff(t32, "thinned zone", "weaker spikes", "median_over_T")
    lines["B6"] = {"value": d, "pass": -0.10 < d[1] and d[2] < 0.10}
    b7 = {}
    for alpha in (1, 2, 3):
        for electrodes in ("32", "4"):
            t = results["worlds"][f"alpha{alpha}"]["by_electrodes"][electrodes]
            dead = np.array(t["dead zone"]["median_over_T"])
            others = np.array([t[m]["median_over_T"] for m in ("weaker spikes", "higher floor", "random loss")])
            n = int((dead < others.min(axis=0)).sum())
            b7[f"alpha{alpha}_electrodes{electrodes}"] = {"count": n, "of": 20, "interval": wilson(n, 20)}
    lines["B7"] = {"value": b7, "pass": all(b7[f"alpha{a}_electrodes32"]["count"] >= 18 for a in (1, 2, 3))}
    z = [results["zone_50um"][f"spread{s:g}"]["share_left"] for s in (0.0, 0.3, 0.6)]
    lines["B8"] = {"value": z, "pass": z[0] == 0.0 and 0.002 <= z[1] <= 0.010 and 0.12 <= z[2] <= 0.21}
    results["lines"] = lines
    print()
    for name, line in lines.items():
        print(f"{name}: {'holds' if line['pass'] else 'FAILS'}   {json.dumps(line['value'])[:230]}")
    results["cpu_seconds"] = time.process_time() - t0
    with open(os.path.join(HERE, "audible_results.json"), "w", encoding="utf-8", newline="\n") as f:
        json.dump(results, f, indent=1)
    print(f"[processor time {results['cpu_seconds']:.1f} s]")
