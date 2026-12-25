"""One step share for a whole range of machines: for the average, for the worst, and what it costs."""
import numpy as np

print("One push, strength g_m anywhere in a range (evenly): what is left is 1 - share * g_m")
print("range         share for the average  worst left  left at 1 |  share for the worst  worst left  left at 1 | looks to 1% everywhere")
for low, high in ((1, 1), (0.8, 1.2), (0.5, 2), (0.4, 2.5)):
    average = ((low + high) / 2) / ((low * low + low * high + high * high) / 3)
    worst = 2 / (low + high)
    left = lambda s: max(abs(1 - s * low), abs(1 - s * high))
    rate = left(worst)
    looks = 1 if rate == 0 else int(np.ceil(np.log(0.01) / np.log(rate)))
    print(f"{low:3.1f} to {high:3.1f}          {average:5.2f}            {left(average):5.2f}       {abs(1 - average):5.2f}   |"
          f"        {worst:5.2f}            {rate:5.2f}       {abs(1 - worst):5.2f}   |   {looks}")


def mean_distance(step_share, strength, delay, start=20.0):
    """One tray, no noise, no lag time, 40 steps."""
    d, under_way, total = start, [0.0] * delay, 0.0
    for _ in range(40):
        under_way.append(max(-1.0, min(1.0, step_share * d / 4)))
        d -= 4 * strength * under_way.pop(0)
        total += abs(d)
    return total / 40


strengths = np.geomspace(0.4, 2.5, 9)
machines = [(s, n) for s in strengths for n in range(4)]
shares = np.round(np.arange(0.04, 1.21, 0.02), 2)
cost = np.array([[mean_distance(k, s, n) for s, n in machines] for k in shares])
s, n = np.array(machines).T
drawn = int(np.flatnonzero((np.abs(s - 1) < 0.01) & (n == 0))[0])
groups = {"the drawing's machine": np.arange(len(s)) == drawn,
          "narrow: 0.80 to 1.26, 0 to 1 late": (s > 0.75) & (s < 1.3) & (n <= 1),
          "middle: 0.63 to 1.58, 0 to 2 late": (s > 0.6) & (s < 1.7) & (n <= 2),
          "wide: 0.4 to 2.5, 0 to 3 late": s > 0}
print("\nMany looks: 36 machines (9 strengths x 4 delays), no noise, no lag time, start 20 cm. Mean distance over 4 s in cm")
print(f"{'step share chosen for':46s} share  drawing  average of 36  worst of 36")
for name, inside in groups.items():
    for rule, summary in (("average", np.mean), ("worst", np.max)):
        if inside.sum() == 1 and rule == "worst":
            continue
        i = int(np.argmin(summary(cost[:, inside], axis=1)))
        print(f"{name + ', ' + rule:46s} {shares[i]:.2f}   {cost[i, drawn]:5.2f}      {cost[i].mean():5.2f}         {cost[i].max():5.2f}")
best = cost.min(0)
print(f"{'best share for each machine, if it were known':46s}  --    {best[drawn]:5.2f}      {best.mean():5.2f}         {best.max():5.2f}")

print("\nTwo pushes when the strength is unknown (no delay, no noise, share 0.8 of 3 cm)")
for g in (0.5, 1.0, 2.0):
    first = 0.8 * 3 / 4
    d = 3 - 4 * g * first
    seen = (3 - d) / (4 * first)
    second = max(-1.0, min(1.0, d / (4 * seen)))
    print(f"  strength {g}: after a push of {first:.2f} the tray is at {d:.2f}; strength seen {seen:.2f}; next push {second:.3f}; then {abs(d - 4 * g * second):.2f}")
print("Error of the strength seen, sensor noise 0.1 cm on each of two looks: 0.035 / push")
for push in (1.0, 0.25, 0.1):
    print(f"  push {push:.2f}: {0.1 * 2 ** 0.5 / (4 * push):.3f}")
