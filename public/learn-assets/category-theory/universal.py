"""Count mediators for product candidates, then build a pullback (a join on a shared key)."""
from itertools import product


def mediators(points, a, b):
    """Points of the candidate whose two projections are (a, b)."""
    return [name for name, pa, pb in points if (pa, pb) == (a, b)]


complete = [(f"p{a}{b}", a, b) for a, b in product(range(2), repeat=2)]
candidates = {
    "all four pairs once": complete,
    "remove p00": complete[1:],
    "duplicate q00": complete + [("q00", 0, 0)],
}
for name, points in candidates.items():
    counts = [len(mediators(points, a, b)) for a, b in product(range(2), repeat=2)]
    print(f"{name:20s} mediator counts {counts}  product: {all(n == 1 for n in counts)}")

# Pullback of sensor -> site <- technician: the pairs that agree on site.
sensor_site = {"s0": "N", "s1": "N", "s2": "S"}
technician_site = {"t0": "N", "t1": "S", "t2": "S"}
pullback = [(s, t) for s in sensor_site for t in technician_site
            if sensor_site[s] == technician_site[t]]
print("compatible pairs:", pullback, f"({len(pullback)} of {len(sensor_site) * len(technician_site)})")

# A compatible job assignment factors through the pullback in exactly one way.
job_sensor = {"j0": "s1", "j1": "s2"}
job_technician = {"j0": "t0", "j1": "t2"}
assert all(sensor_site[job_sensor[j]] == technician_site[job_technician[j]] for j in job_sensor)
mediator = {j: (job_sensor[j], job_technician[j]) for j in job_sensor}
print("unique job map:", mediator, " lands in pullback:", all(p in pullback for p in mediator.values()))
