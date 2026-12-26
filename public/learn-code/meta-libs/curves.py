"""What each program prints while it trains, and what the right program says about the start that it found."""
import json, sys, time
begin = time.perf_counter()
import torch
from programs import farms, network, outer_step

PROGRAMS = ["right", "no create_graph", "scored on the trial", "inner .backward()", "momentum carried"]
starts, steps = [int(s) for s in sys.argv[1:]] or [21, 22, 23], 100
results = {name: [] for name in PROGRAMS}
print("50 fixed farms; before and after 100 outer steps")
for run in starts:
    exam = farms(50, 900 + run)
    for name in PROGRAMS:
        net = network("plain", run)
        optimiser = torch.optim.Adam(net.parameters(), lr=0.01)
        judge = lambda how: outer_step(net, exam, how)[0]
        before = judge(name), judge("right")
        for step in range(steps):
            _, slope, _ = outer_step(net, farms(8, 100_000 * run + step), name)
            place = 0
            for p in net.parameters():
                p.grad = slope[place:place + p.numel()].view_as(p).clone()
                place += p.numel()
            optimiser.step()
        after = judge(name), judge("right")
        results[name].append({"start": run, "own": [before[0], after[0]], "right": [before[1], after[1]]})
        print(f"  start {run}  {name:20s} own loss {before[0]:6.3f} -> {after[0]:6.3f}   right loss {before[1]:6.3f} -> {after[1]:6.3f}   ({time.perf_counter() - begin:.0f} s)", flush=True)
json.dump(results, open("curves.json", "w", newline="\n"), indent=0)
print(f"seconds {time.perf_counter() - begin:.1f}")
