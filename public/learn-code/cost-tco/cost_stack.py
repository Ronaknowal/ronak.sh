"""The monthly cost stack of four ways to serve the same volume, from the sourced inputs."""
import json

from tco_model import HERE, cost_stack, load_inputs, node_capacity, nodes_needed

VOLUME = 150_000  # output MTok per month (150 billion generated tokens)
MODES = [("api", "API"), ("on_demand", "rent on demand"), ("committed_3y", "rent, 3-year commitment"), ("buy", "buy, 5-year life")]

x = load_inputs()
print(f"volume: {VOLUME:,} output MTok per month")
print(f"one node delivers {node_capacity(x):,.0f} output MTok per month at {x['achieved_fraction']:.0%} of the benchmark rate")
print(f"self-hosting needs {nodes_needed(x, VOLUME)} nodes\n")

rows = []
for key, name in MODES:
    stack = cost_stack(x, VOLUME, key)
    total = sum(stack.values())
    rows.append({"mode": key, "name": name, "parts": stack, "total": total, "per_mtok": total / VOLUME})
    print(f"{name}: ${total:,.0f} per month, ${total / VOLUME:.3f} per output MTok")
    for part, dollars in stack.items():
        print(f"    {part:<24} ${dollars:>10,.0f}  {dollars / total:6.1%}")

(HERE / "cost_stack.json").write_text(json.dumps({"volume": VOLUME, "rows": rows}, indent=1), encoding="utf-8")
