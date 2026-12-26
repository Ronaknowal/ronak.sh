"""Averaged over 25 tasks, does the end-point slope point the way of the exact slope of the same walk?
Walks of 20 and of 100 steps of 0.004; 2, 5 and 10 rounds of the solver; five untrained and five trained starts
(see creases.py), ReLU. The first 25 validation tasks, 10 + 10 examples."""
import numpy as np
import torch
import creases, sine_net as net, sine_tasks as st

torch.set_num_threads(1)
M, SIZE, ROUNDS = 25, 0.004, (2, 5, 10)
tasks = st.fixed_tasks("validation", 20)
x, y, xq, yq = (torch.tensor(tasks[k][:M, part]) for part in (slice(10), slice(10, 20)) for k in ("xs", "ys"))
print("cosine with the exact slope of the walk (length as a multiple of it); one column for each start")
for steps in (20, 100):
    for kind in ("relu-untrained", "relu-trained"):
        for pull in (1., 3., 10., 30.):
            lines = {"first-order": []} | {f"end point, {r} rounds": [] for r in ROUNDS} | {"5 rounds, guarded": []}
            bent = {r: [] for r in ROUNDS}
            for one in creases.starts(kind):
                places = []
                end = net.walk(one.expand(M, -1), x, y, pull, SIZE, steps, "relu", places)
                v = net.slope(end, xq, yq, "relu")[0]
                exact = net.back_through(places, x, y, pull, SIZE, v, "relu").mean(0)
                found = [v]
                for r in ROUNDS:
                    g, down = net.end_slope(end, x, y, pull, v, r, "relu")
                    found.append(g)
                    bent[r].append(int(down.sum()))
                    if r == 5:  # a task whose solve failed hands on its first-order slope instead
                        guarded = torch.where(down[:, None], v, g)
                for name, g in zip(lines, found + [guarded]):
                    g = g.mean(0)
                    lines[name].append((float(g @ exact / g.norm() / exact.norm()), float(g.norm() / exact.norm())))
            print(f"\n{kind}, pull {pull:g}, {steps} steps", flush=True)
            for name, cells in lines.items():
                ahead = sum(a[0] > b[0] for a, b in zip(cells, lines["first-order"]))
                print("  %-22s" % name + "  ".join("%5.2f (%.1f)" % c for c in cells) + ("" if name == "first-order" else f"   ahead of first-order in {ahead} of 5"))
            for r in ROUNDS:
                print("  tasks where %2d rounds met a downward bend: " % r, *bent[r])
