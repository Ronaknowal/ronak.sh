"""What each mistake prints in the jam kitchen, and the causes behind two of the numbers."""
import time
start = time.perf_counter()
import torch
from maml_lines import outer_loss
from programs import MISTAKES, half, kitchen, outer_step

print("By hand: slope at the trial pot, corrected number, slope at the big pot, share that survives, felt at the wall")
for name, a, b, c in (("sour", 2, 2, 8), ("sweet", 1, 2, 5)):
    s = a * a * (6 - c); phi = 6 - 0.1 * s; v = b * b * (phi - c); f = 1 - 0.1 * a * a
    print(f"  {name:6s}{s:6.2f}{phi:7.2f}{v:7.2f}{f:6.2f}{f * v:7.2f}")

print("The same function with one mistake at a time")
for mistake in MISTAKES:
    if "momentum" in mistake or "averages" in mistake or mistake in ("fixed seed", "evaluation mode"): continue
    net, tasks = kitchen()
    loss, slope, _ = outer_step(net, tasks, mistake, alpha=0.1, steps=1, miss=half)
    wall = net.weight.item()
    up, down = ([(x, y, bx, by + d) for x, y, bx, by in kitchen()[1]] for d in (1, -1))
    raised, lowered = (outer_step(kitchen()[0], t, mistake, alpha=0.1, steps=1, miss=half)[0] for t in (up, down))
    print(f"  {mistake:24s} miss {loss:7.4f}  slope {slope.item():+8.4f}  number on the wall afterwards {wall:.2f}  answers shifted {raised + lowered - 2 * loss:.3f}")

print("Two causes each")
w, total = 6.0, 0.0
share = 1.0                                          # the second farm goes on from the first, but all factors are kept
for a, b, c in ((2, 2, 8), (1, 2, 5)):
    w, share = w - 0.1 * a * a * (w - c), share * (1 - 0.1 * a * a)
    total += b * b * (w - c) * share / 2
print(f"  second farm starts from 6.8, factors kept: {total:+.4f}; factors lost as well: +0.8400")
second = 6 - 0.1 * (-8 + 1)                          # the second farm steps with both farms' slopes
part = (-2.88 + 4 * (second - 5) * (1 - 0.1 * (4 + 1))) / 2
print(f"  second farm steps with both slopes: {part:+.4f}; the trial slopes {-8 + 1:+d} added on top: {part - 7:+.4f}")

print("Where the number on the wall comes to rest, and the miss left there")
for name, power in (("all farms together", 0), ("without the factor", 1), ("MAML", 2)):
    weights = [b * b * (1 - 0.1 * a * a) ** power for a, b, _ in ((2, 2, 8), (1, 2, 5))]
    rest = (weights[0] * 8 + weights[1] * 5) / sum(weights)
    net, tasks = kitchen(rest)
    print(f"  {name:20s}{rest:7.4f}  miss {outer_step(net, tasks, alpha=0.1, steps=1, miss=half)[0]:.4f}")

print("Two steps with momentum 0.9: slope at the wall")
for name, order in (("sour farm first", ((2, 2, 8), (1, 2, 5))), ("sweet farm first", ((1, 2, 5), (2, 2, 8)))):
    print(f"  {name:18s}" + "".join(f"{how}: {outer_step(*kitchen(6.0, order), how, alpha=0.1, steps=2, miss=half)[1].item():+.4f}  " for how in ("momentum fresh", "momentum carried")))
print(f"seconds {time.perf_counter() - start:.1f}")
