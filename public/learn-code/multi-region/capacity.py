"""Availability with several regions, and the spare capacity failover needs.

Part 1: a region is up with probability A, independently of the others, and
the service is down only when every region is down at once. A correlated
event (a bad global configuration push, a shared control plane) takes all
regions down together for one hour; such events happen `rate` times a year.

Part 2: N equal regions each run at utilisation u. When k of them fail, the
survivors share the whole load.

Part 3: the same question with unequal regions and a residency rule: EU
traffic may only be served in the two EU regions.
"""
from math import log10

HOURS_PER_YEAR = 8_760
EVENT_HOURS = 1.0


def downtime_seconds(a, n, rate):
    independent = (1 - a) ** n                      # every region down at once
    correlated = rate * EVENT_HOURS / HOURS_PER_YEAR
    unavailable = independent + correlated - independent * correlated   # 1 - (1-i)(1-c), expanded
    return independent * HOURS_PER_YEAR * 3600, correlated * HOURS_PER_YEAR * 3600, unavailable


print("Part 1: downtime per year")
print(f"{'A':>7}{'N':>3}{'events/yr':>10}{'independent s':>15}{'correlated s':>14}{'nines':>7}")
for a, n, rate in [(0.999, 1, 0), (0.999, 2, 0), (0.999, 3, 0), (0.999, 2, 1), (0.999, 3, 1), (0.995, 3, 1)]:
    ind, cor, u = downtime_seconds(a, n, rate)
    print(f"{a:>7}{n:>3}{rate:>10}{ind:>15,.3f}{cor:>14,.0f}{-log10(u):>7.2f}")

print()
print("Part 2: equal regions; load on each survivor after k failures")
print(f"{'N':>3}{'u':>6}{'k':>3}{'survivor load':>15}{'safe u':>8}")
for n, u, k in [(2, 0.5, 1), (3, 0.6, 1), (3, 0.7, 1), (4, 0.7, 1), (4, 0.7, 2), (5, 0.6, 2)]:
    print(f"{n:>3}{u:>6.0%}{k:>3}{u * n / (n - k):>15.1%}{(n - k) / n:>8.1%}")

print()
print("Part 3: unequal regions with a residency rule (capacity and demand in replica-loads)")
CAPACITY = {"Frankfurt": 40, "Amsterdam": 30, "Virginia": 45, "Tokyo": 25}
# Each demand class lists the regions it may use, nearest first (by measured round trip).
DEMAND = [
    ("EU, residency", 36, ["Frankfurt", "Amsterdam"]),
    ("US", 30, ["Virginia", "Amsterdam", "Frankfurt", "Tokyo"]),
    ("Asia-Pacific", 16, ["Tokyo", "Virginia", "Amsterdam", "Frankfurt"]),
]


def place(failed):
    """Fill each class into its allowed regions, nearest first; restricted classes go first."""
    free = {r: (0 if r == failed else c) for r, c in CAPACITY.items()}
    unserved = {}
    for name, load, allowed in DEMAND:
        for region in allowed:
            take = min(load, free[region])
            free[region] -= take
            load -= take
        unserved[name] = load
    used = {r: CAPACITY[r] - free[r] for r in CAPACITY if r != failed}
    return used, unserved


total, demand = sum(CAPACITY.values()), sum(d for _, d, _ in DEMAND)
print(f"total capacity {total}, total demand {demand} ({demand / total:.0%} of capacity); "
      f"spare {total - demand} >= largest region {max(CAPACITY.values())}")
for failed in (None, "Frankfurt", "Amsterdam", "Virginia", "Tokyo"):
    used, unserved = place(failed)
    loads = ", ".join(f"{r} {used[r]}/{CAPACITY[r]}" for r in used)
    lost = ", ".join(f"{k} {v}" for k, v in unserved.items() if v) or "none"
    print(f"{'no failure' if failed is None else failed + ' down':<16} {loads}; unserved: {lost}")
