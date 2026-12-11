"""Availability of tiers in series, and of a tier built from redundant replicas.

Assumptions, stated once:
* a request succeeds only if every tier on its path is up (series);
* replicas of one tier fail independently and a healthy replica takes over at
  once (parallel). Shared power, a shared bad deploy or a slow failover break
  this assumption, and the real figure is then worse than the formula.
"""
from math import prod

HOURS_PER_YEAR = 365 * 24


def series(availabilities):
    return prod(availabilities)


def parallel(replica, n):
    """At least one of n independent replicas is up."""
    return 1 - (1 - replica) ** n


def downtime_hours(a):
    return (1 - a) * HOURS_PER_YEAR


def main():
    tiers = {"edge": 0.9999, "gateway": 0.9995, "router": 0.9995,
             "output path": 0.9999}
    worker = 0.995
    listed = ", ".join(f"{k} {v}" for k, v in tiers.items())
    print(f"tiers: {listed}; one worker {worker}")
    for n in (1, 2, 3):
        pool = parallel(worker, n)
        total = series([*tiers.values(), pool])
        print(f"worker replicas {n}: pool {pool:.8f}  composite {total:.6f}"
              f"  downtime {downtime_hours(total):6.1f} h/year")
    eight = series([0.999] * 8)
    print(f"eight tiers at 0.999: composite {eight:.6f}, downtime {downtime_hours(eight):.1f} h/year")


if __name__ == "__main__":
    main()
