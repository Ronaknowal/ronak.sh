"""The supermarket model: random assignment, two choices and join-the-shortest-queue.

Run:  python choices_sim.py
n servers each finish one job at rate 1 (exponential service, first come first served).
Jobs arrive at total rate lam * n. A router either picks one server at random, samples
two and joins the shorter queue, or scans all n and joins the shortest.
Prints time-averaged tail fractions s_i (share of servers holding at least i jobs),
the mean time in system, and the mean-field values from Mitzenmacher (2001).
"""

from math import log

from routing_common import Mulberry32

POLICIES = ["random", "two", "jsq"]


def mean_field_tail(lam, d, i):
    """Fraction of servers with at least i jobs as n grows: lam**i for d = 1,
    lam**((d**i - 1) / (d - 1)) for d >= 2."""
    return lam ** i if d == 1 else lam ** ((d ** i - 1) / (d - 1))


def simulate(policy, n, lam, arrivals=40_000, seed=7, depth=6):
    rng = Mulberry32(seed)
    queue = [0] * n
    busy = []                    # servers with at least one job
    where = [-1] * n             # index of each server in `busy`
    at_least = [0] * (depth + 2) # at_least[i] = servers holding >= i jobs (i <= depth + 1)
    area = [0.0] * (depth + 2)
    jobs, jobs_area, clock, counted, longest = 0, 0.0, 0.0, 0, 0
    warmup = arrivals // 10
    start_time = None
    rotate = 0
    while counted < arrivals:
        rate = lam * n + len(busy)
        dt = -log(1.0 - rng.random()) / rate
        if start_time is not None:
            for i in range(1, depth + 1):
                area[i] += at_least[i] * dt
            jobs_area += jobs * dt
        clock += dt
        if rng.random() * rate < lam * n:
            if policy == "random":
                k = rng.below(n)
            elif policy == "two":
                a, b = rng.below(n), rng.below(n)
                k = b if queue[b] < queue[a] else a
            else:
                k = rotate
                for step in range(n):
                    j = (rotate + step) % n
                    if queue[j] < queue[k]:
                        k = j
                rotate = (rotate + 1) % n
            queue[k] += 1
            jobs += 1
            if queue[k] <= depth + 1:
                at_least[queue[k]] += 1
            if queue[k] == 1:
                where[k] = len(busy)
                busy.append(k)
            longest = max(longest, queue[k]) if start_time is not None else longest
            counted += 1
            if counted == warmup:
                start_time = clock
        else:
            k = busy[rng.below(len(busy))]
            if queue[k] <= depth + 1:
                at_least[queue[k]] -= 1
            queue[k] -= 1
            jobs -= 1
            if queue[k] == 0:
                last = busy.pop()
                if last != k:
                    busy[where[k]] = last
                    where[last] = where[k]
                where[k] = -1
    span = clock - start_time
    tails = [area[i] / span / n for i in range(1, depth + 1)]
    mean_time = (jobs_area / span) / (lam * n)   # Little's law
    return {"tails": tails, "mean_time": mean_time, "longest": longest}


def main():
    for n, lam in [(100, 0.9), (20, 0.9)]:
        print(f"n = {n} servers, lam = {lam}, 40000 arrivals, seed 7")
        print("policy     " + "  ".join(f"s_{i}   " for i in range(1, 7)) + "mean time  longest")
        for policy in POLICIES:
            r = simulate(policy, n, lam)
            cells = "  ".join(f"{x:.4f}" for x in r["tails"])
            print(f"{policy:9s}  {cells}  {r['mean_time']:9.3f}  {r['longest']:7d}")
        for name, d in [("random", 1), ("two", 2)]:
            cells = "  ".join(f"{mean_field_tail(lam, d, i):.4f}" for i in range(1, 7))
            print(f"{'mf ' + name:9s}  {cells}")
        print()


if __name__ == "__main__":
    main()
