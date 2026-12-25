"""The table of the lesson, from the saved runs of curiosity.py. No training."""
import json, os
import numpy as np
from curiosity import median_interval

BONUSES, KINDS = ("none", "count", "forward", "icm", "rnd"), ("off", "fresh", "few", "remote")


def load(bonus, kind):
    with open(f"results/curiosity-{bonus}-{kind}.json") as f:
        return {k: np.array(v) for k, v in json.load(f).items()}


def difference(a, b, seed=0):
    """Difference of two medians with a 95% interval; the runs of each arm are resampled separately."""
    rng, (x, y) = np.random.default_rng(seed), (a["late"], b["late"])
    d = np.median(rng.choice(x, (10000, len(x))), 1) - np.median(rng.choice(y, (10000, len(y))), 1)
    return f"{100 * (np.median(x) - np.median(y)):.0f} points ({100 * np.percentile(d, 2.5):.0f} to {100 * np.percentile(d, 97.5):.0f})"


def line(bonus, kind):
    o = load(bonus, kind)
    m, lo, hi = (100 * x for x in median_interval(o["late"]))
    inside, outside = np.median(o["late_bonus"], 0)
    test = f"{np.median(o['test_after']):8.2f}" if "test_after" in o else "       -"
    last = 100 * np.median(o["share"][-1])
    return f"{bonus:9s}{kind:8s}{m:4.0f}% ({lo:.0f} to {hi:.0f}){'':3s}{last:4.0f}%{(o['first'] > 0).sum():7d}{inside:12.3g}{outside:10.3g}{test}"


if __name__ == "__main__":
    print("20 runs an arm. Late share: steps 15,001 to 20,000 spent in the television room, median and 95% interval.")
    print("Last share: the last 1,000 steps. A robot that moves at random: 12%.")
    print(f"{'bonus':9s}{'TV':8s}{'late share':18s}{'last':>5s}{'found':>7s}{'bonus there':>12s}{'elsewhere':>10s}{'  picture/place':>8s}")
    for bonus in BONUSES:
        for kind in KINDS:
            print(line(bonus, kind))
    for bonus, kind in (("icm1000", "fresh"), ("icm12000", "off"), ("icm12000", "fresh"), ("icm12000", "few"), ("icm12000", "remote")):
        print(line(bonus, kind))
    print("Differences of late shares")
    print("  ICM, fresh pictures, 1,000 minus 12,000 updates beforehand:", difference(load("icm1000", "fresh"), load("icm12000", "fresh")))
    print("  ICM, 12,000 updates, fresh pictures minus no television:   ", difference(load("icm12000", "fresh"), load("icm12000", "off")))
    print("  ICM, 12,000 updates, few pictures minus no television:     ", difference(load("icm12000", "few"), load("icm12000", "off")))
    print("  ICM, 12,000 updates, remote minus fresh pictures:          ", difference(load("icm12000", "remote"), load("icm12000", "fresh")))
    print("  few pictures, forward guess minus RND:                     ", difference(load("forward", "few"), load("rnd", "few")))
    print("  RND, fresh minus few pictures:                             ", difference(load("rnd", "fresh"), load("rnd", "few")))
