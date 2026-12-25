"""Print the tables of the work comparison from the saved runs."""
import json
import sys
from pathlib import Path
import numpy as np

CELLS = [("tank", 0.0005), ("tank", 0.3), ("random", 0.0005), ("random", 0.3)]
NAMES = {0: "value iteration", 5: "5 sweeps between", 20: "20 sweeps between", None: "exact policy iteration"}
trial = "trial" in sys.argv            # seed 1 only tests the program

for rule in ("span", "largest"):
    print(f"\nSTOP RULE: {rule} change. Medians over the seeds; work = multiply-adds in millions")
    for world, leak in CELLS:
        rows = [r for file in sorted(Path(".").glob(f"work-{world}-{leak}-*.json"))
                for r in json.loads(file.read_text()) if r["rule"] == rule and (r["seed"] == 1) == trial]
        if not rows:
            continue
        memory = [r["memory"] for r in rows if r["memory"]]
        print(f"\n{world}, leak {leak}   second eigenvalue {memory[0] if memory else float('nan'):.4f}")
        for gamma in sorted({r["gamma"] for r in rows}):
            table = {}
            for between, name in NAMES.items():
                runs = sorted((r for r in rows if r["gamma"] == gamma and r["between"] == between),
                              key=lambda r: r["seed"])
                work = np.array([r["sweep_work"] + r["solve_work"] for r in runs]) / 1e6
                seconds = np.array([np.median(r["seconds"]) for r in runs])
                table[between] = work, seconds
                print(f"  gamma {gamma:<6} {name:<23} improvements {np.median([r['improvements'] for r in runs]):7.0f}"
                      f"  work {np.median(work):9.3f} ({work.min():.3f} to {work.max():.3f})"
                      f"  seconds {np.median(seconds):.4f} ({seconds.min():.4f} to {seconds.max():.4f})  worst loss {max(r['loss'] for r in runs):.4f}")
            exact, n = table[None], len(table[None][0])
            quick = [np.minimum(table[5][i], table[20][i]) for i in (0, 1)]
            wins = [int((exact[i] < other).sum()) for i in (0, 1) for other in (table[0][i], quick[i])]
            print(f"      exact ahead, of {n} seeds: work {wins[0]} against value iteration, {wins[1]} against the"
                  f" better in-between;  seconds {wins[2]} and {wins[3]}")
