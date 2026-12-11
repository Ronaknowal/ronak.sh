"""How many nodes to commit to when hourly demand rises and falls.

Demand is a constructed 30-day trace (weekday daytime peaks, quiet nights and weekends,
seeded noise). Committed nodes are paid every hour; nodes above the commitment are
bought by the hour, on demand or as spot capacity.
"""
import json
import math

import numpy as np

from tco_model import HERE, load_inputs

x = load_inputs()
HOURS = 30 * 24
NODE_RATE = x["node_tokens_per_second"] * x["achieved_fraction"]   # tokens/s one node is planned to serve
PEAK = 9 * NODE_RATE                                                 # weekday afternoon peak


def demand_trace(seed=11):
    """Tokens per second requested in each hour of a 30-day month starting on a Monday."""
    rng = np.random.default_rng(seed)
    hour = np.arange(HOURS) % 24
    weekday = (np.arange(HOURS) // 24) % 7 < 5
    shape = 0.18 + 0.82 * np.exp(-((hour - 14) / 4.5) ** 2)
    level = np.where(weekday, 1.0, 0.45)
    noise = 1 + 0.08 * rng.standard_normal(HOURS)
    return PEAK * shape * level * noise


def monthly_cost(nodes, reserved, reserved_rate, burst_rate):
    """Committed nodes are paid for every hour; demand above them is paid at the burst rate."""
    committed = reserved * reserved_rate * HOURS
    burst_hours = np.maximum(nodes - reserved, 0).sum()
    idle_hours = np.maximum(reserved - nodes, 0).sum()
    return committed + burst_hours * burst_rate, int(burst_hours), int(idle_hours)


demand = demand_trace()
nodes = np.ceil(demand / NODE_RATE - 1e-12).astype(int)
print(f"{HOURS} hours; nodes needed per hour: min {nodes.min()}, median {int(np.median(nodes))}, max {nodes.max()}")
print(f"node-hours of demand: {nodes.sum():,}\n")

c_res = x["node_committed_3y_per_hour"]
results = {}
for burst, rate in (("on_demand", x["node_on_demand_per_hour"]), ("spot", x["node_spot_per_hour"])):
    print(f"burst capacity: {burst} at ${rate}/h; commitment at ${c_res}/h; price ratio {c_res / rate:.3f}")
    print("reserved  share of hours needing at least this many   monthly cost   burst h   idle reserved h")
    rows = []
    for r in range(0, nodes.max() + 1):
        cost, burst_h, idle_h = monthly_cost(nodes, r, c_res, rate)
        share = float((nodes >= r).mean())
        rows.append({"reserved": r, "share": share, "cost": cost, "burst_hours": burst_h, "idle_hours": idle_h})
        print(f"{r:>8}  {share:>43.3f}   ${cost:>11,.0f}   {burst_h:>7,}   {idle_h:>15,}")
    best = min(rows, key=lambda row: row["cost"])
    rule = max(r for r in range(1, nodes.max() + 1) if (nodes >= r).mean() >= c_res / rate)
    print(f"cheapest: {best['reserved']} reserved, ${best['cost']:,.0f};"
          f" largest r with share >= ratio: {rule}\n")
    results[burst] = {"rate": rate, "rows": rows, "best": best["reserved"]}

(HERE / "reserve_mix.json").write_text(json.dumps({"hours": HOURS, "committed_rate": c_res, "nodes": nodes.tolist(),
                                                   "burst": results}, indent=1), encoding="utf-8")
