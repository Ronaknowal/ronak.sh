"""Recompute every practice answer in the lesson. Run with python -B from the repository root."""
import math

out = {}
# 1. Replicas at a demand level, then with one replica lost.
d, mu, rho = 10.4, 1.6, 0.7
n = math.ceil(d / (mu * rho))
out["p1"] = (round(d / (mu * rho), 4), n, round(d / (n * mu), 4), round(d / ((n - 1) * mu), 4))

# 2. HPA rule: ratio, recommendation, tolerance.
cur, m, target = 6, 7.4, 5
r = m / target
out["p2a"] = (round(r, 3), math.ceil(cur * r))
cur2, m2 = math.ceil(cur * r), 5.4
out["p2b"] = (round(m2 / target, 3), abs(m2 / target - 1) <= 0.1)
out["p2c"] = math.ceil(cur2 * 2.0 / target)

# 3. Cold-start overhead limit.
load, limit = 4, 0.08
out["p3"] = round(load * (1 - limit) / limit, 6)

# 4. Headroom versus ramp.
d0, ramp, mu, rho = 6.6, 0.45, 1.5, 0.75
n = math.ceil(d0 / (mu * rho)); head = n * mu - d0
out["p4a"] = (n, round(head, 4), round(head / ramp, 4), math.floor(head / ramp - 1))
rho2 = 0.6
n2 = math.ceil(d0 / (mu * rho2)); head2 = n2 * mu - d0
out["p4b"] = (n2, round(head2, 4), round(head2 / ramp, 4), math.floor(head2 / ramp - 1))

# 5. Drain with a 30 s notice, 3 s margin, 40 tok/s.
reqs = [("P", 900, 200, 500), ("Q", 300, 50, 1200), ("R", 1600, 900, 90), ("S", 700, 300, 2000)]
plan = [(nm, left / 40, left / 40 <= 30 - 3, p + done) for nm, p, done, left in reqs]
out["p5"] = plan, sum(rc for *_, ok, rc in plan if not ok)

# 6. Spot economics.
n, od, spot, reload_min = 10, 5.20, 2.10, 8
per_interrupt = reload_min / 60 * od
out["p6"] = (n * od, n * spot, round(per_interrupt, 4), round((n * od - n * spot) / (n * per_interrupt), 4))
out["p6b"] = round(n * spot + n * 0.1 * per_interrupt, 4)

# 7. Flapping: starts for a recommendation sequence under two windows.
def starts(recs, window):
    hist, total, count = [], recs[0], 0
    for r in recs:
        hist.append(r)
        if r > total:
            count += r - total; total = r
        keep = max(hist[max(0, len(hist) - 1 - window):])
        total = min(total, keep)
    return count
recs = [6, 6, 7, 6, 6, 7, 6, 6, 7, 6]
out["p7"] = (starts(recs, 0), starts(recs, 2))

# 8. Implementation: scale-up limited to 2 new replicas per minute.
def simulate_limited(trace, load_minutes, window, initial, up_limit=2, mu=1.5, rho=0.75):
    ready, loading, history = initial, [], []
    rows = []
    for t in range(len(trace)):
        ready += sum(1 for r in loading if r <= t)
        loading = [r for r in loading if r > t]
        observed = trace[t - 1] if t > 0 else trace[0]
        desired = min(40, max(2, math.ceil(observed / (mu * rho))))
        history.append(desired)
        total = ready + len(loading)
        if desired > total:
            loading += [t + load_minutes] * min(up_limit, desired - total)
        keep = max(history[max(0, len(history) - 1 - window):])
        while ready + len(loading) > keep:
            if loading:
                loading.pop()
            else:
                ready -= 1
        rows.append((t, desired, ready, len(loading), round(max(0, trace[t] - ready * mu), 3)))
    return rows
out["p8"] = simulate_limited([2.0, 2.0, 6.5, 7.0, 7.0, 7.0, 7.0, 3.0], 2, 0, 2)
out["p8_unlimited"] = simulate_limited([2.0, 2.0, 6.5, 7.0, 7.0, 7.0, 7.0, 3.0], 2, 0, 2, up_limit=99)

for k, v in out.items():
    print(k, v)
