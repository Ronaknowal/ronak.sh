"""Which check notices which mistake? 17 programs, 10 starts with 10 sets of 8 farms."""
import copy, json, time
begin = time.perf_counter()
import torch
from five_checks import NOTICED, five_checks
from programs import farms, network, outer_step

PROGRAMS = [("plain", m) for m in ("right", "no create_graph", "detached copy", "written into the start", "inner .backward()", "scored on the trial", "adapts on both",
                                   "momentum fresh", "momentum carried", "momentum kept for ever", "sum, not mean")] + \
           [("drop", "right"), ("drop", "fixed seed"), ("norm", "right"), ("norm", "shared averages"), ("norm", "evaluation mode"), ("norm", "evaluation mode, shared averages")]
results = {}
print(f"{'noticed in ... of 10 starts':40s}" + "".join(f"{n:>9s}" for n in NOTICED) + "   shift, smallest and largest")
for kind, mistake in PROGRAMS:
    rows = []
    for run in range(1, 11):
        base = network(kind, run)
        torch.manual_seed(1000 + run)
        memory = {}
        alive = []                                                           # keeps nets alive, so that no memory is mixed up

        def fresh():
            alive.append(copy.deepcopy(base))
            return alive[-1]
        rows.append(five_checks(lambda net, tasks: outer_step(net, tasks, mistake, kept=memory), fresh, farms(8, 100 + run)))
    results[f"{kind}, {mistake}"] = rows
    shift = [r["shift"] for r in rows]
    print(f"{kind + ', ' + mistake:40s}" + "".join(f"{sum(NOTICED[n](r[n]) for r in rows):9d}" for n in NOTICED) + f"   {min(shift):.4f} {max(shift):.4f}", flush=True)
json.dump(results, open("checks.json", "w", newline="\n"), indent=0)
print(f"seconds {time.perf_counter() - begin:.1f}")
