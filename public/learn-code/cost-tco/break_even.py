"""Where self-hosting first costs no more than the API, and from where it always does."""
import json

from tco_model import (HERE, NODE_OPTIONS, api_monthly, api_price_per_output_mtok, break_even,
                       load_inputs, node_capacity, node_monthly, selfhost_monthly, staff_monthly)

x = load_inputs()
p, K = api_price_per_output_mtok(x), node_capacity(x)
print(f"API: ${p:.2f} per output MTok;  node capacity K = {K:,.0f} output MTok per month")
print(f"engineering staff S = ${staff_monthly(x):,.0f} per month\n")

# 1. The utilisation tax: a node's cost per output MTok at a share u of the benchmark rate.
bench = x["node_tokens_per_second"] * 3600 * x["hours_per_month"] / 1e6
print("cost per output MTok of one node at share u of the benchmark rate")
print("u      " + "  ".join(f"{o:>14}" for o in NODE_OPTIONS))
tax = []
for u in (0.2, 0.4, 0.6, 0.8, 1.0):
    costs = [node_monthly(x, o) / (bench * u) for o in NODE_OPTIONS]
    tax.append({"u": u, **dict(zip(NODE_OPTIONS, costs))})
    print(f"{u:<5}  " + "  ".join(f"{c:>14.3f}" for c in costs))
print("share of the benchmark rate needed to match the API on node cost alone:")
for o in NODE_OPTIONS:
    print(f"    {o:<15} {node_monthly(x, o) / (bench * p):.3f}")

# 2. Break-even volumes for each pricing option: first, and from where it holds for good.
print("\nbreak-even volume (output MTok per month): first / at every larger volume")
result = {}
show = lambda v: "none" if v is None else f"{v:,.0f}"
for o in NODE_OPTIONS:
    (first, always), (first0, always0) = break_even(x, o), break_even(x, o, fte=0)
    result[o] = {"node_monthly": node_monthly(x, o), "full": first, "full_always": always,
                 "compute_only": first0, "compute_only_always": always0}
    print(f"    {o:<15} with staff {show(first):>8} / {show(always):>8}   GPUs only {show(first0):>8} / {show(always0):>8}")

# 3. The two cost lines for the buy option around its stairs.
first, always = break_even(x, "buy")
print("\nvolume      API       buy, with staff")
for v in (60_000, 100_000, round(first), 110_000, 117_000, round(always), 140_000, 300_000):
    print(f"{v:>7,}  ${api_monthly(x, v):>9,.0f}   ${selfhost_monthly(x, v, 'buy'):>9,.0f}")

(HERE / "break_even.json").write_text(json.dumps({"api_per_mtok": p, "capacity": K, "staff": staff_monthly(x),
                                                  "benchmark_capacity": bench, "tax": tax, "options": result}, indent=1), encoding="utf-8")
