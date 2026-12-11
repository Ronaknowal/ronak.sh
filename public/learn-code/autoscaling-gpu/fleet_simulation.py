"""Compare a reactive and a forecast-led autoscaler on the same three-day demand.

Both policies pay the same load time for every replica they start. The forecast
sees only demand that has already happened. Results are reported for day 3,
so the forecast has two earlier days to learn from. Run: python fleet_simulation.py
"""
import json

from fleet_model import DAY, demand_trace, simulate, summarise

trace = demand_trace()
day3 = (2 * DAY, 3 * DAY)
stretches = {"day 3": day3,
             "09:00 surge": (2 * DAY + 520, 2 * DAY + 600),
             "14:20 burst": (2 * DAY + 850, 2 * DAY + 940)}

print("load 5 min, scale-down window 30 min")
print(f"{'stretch':<13}{'policy':<12}{'GPU-h':>8}{'unserved M tok':>16}{'short min':>11}{'starts':>8}")
for name, (start, end) in stretches.items():
    for policy in ("reactive", "predictive"):
        s = summarise(trace, simulate(trace, policy, 5, 30), start, end)
        print(f"{name:<13}{policy:<12}{s['gpu_hours']:>8.2f}{s['unserved_million_tokens']:>16.3f}"
              f"{s['short_minutes']:>11}{s['replica_starts']:>8}")

print("\nday 3, load 5 min: the scale-down window")
print(f"{'window':>6}  {'policy':<12}{'GPU-h':>8}{'unserved M tok':>16}{'short min':>11}{'starts':>8}")
for window in (0, 10, 30, 60):
    for policy in ("reactive", "predictive"):
        s = summarise(trace, simulate(trace, policy, 5, window), *day3)
        print(f"{window:>6}  {policy:<12}{s['gpu_hours']:>8.2f}{s['unserved_million_tokens']:>16.3f}"
              f"{s['short_minutes']:>11}{s['replica_starts']:>8}")

# Every load time and window the lesson's lab offers, for checking the browser model.
grid = []
for load in range(1, 16):
    for window in range(0, 61, 5):
        for policy in ("reactive", "predictive"):
            run = simulate(trace, policy, load, window)
            grid.append({"policy": policy, "load_minutes": load, "window": window,
                         **summarise(trace, run, *day3)})
with open("fleet-results.json", "w") as f:
    json.dump({"day3": grid, "trace_first": trace[:3], "trace_last": trace[-3:]}, f, indent=1)
print(f"saved {len(grid)} day-3 summaries to fleet-results.json")
