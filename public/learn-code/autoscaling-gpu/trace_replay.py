"""One real hour of LLM traffic: how fast does demand move, and what does a lag cost?

azure-llm-conversation-2023.csv is Microsoft's Azure LLM inference trace
(conversation service, CC BY 4.0): one row per request with its arrival time,
prompt (context) tokens and generated tokens. We add the two token counts per
minute and divide by 60 to get demand in thousands of tokens per second, the
unit fleet_model.py uses. The trace has no GPU or latency columns; replica
capacity (fleet_model.MU) is our assumption. Run: python trace_replay.py
"""
import csv
from datetime import datetime

from fleet_model import MU, replicas_for, simulate, summarise

per_minute = {}
first = None
with open("azure-llm-conversation-2023.csv", newline="") as f:
    for row in csv.DictReader(f):
        stamp = datetime.strptime(row["TIMESTAMP"][:26], "%Y-%m-%d %H:%M:%S.%f")
        first = first or stamp
        minute = int((stamp - first).total_seconds() // 60)
        tokens = int(row["ContextTokens"]) + int(row["GeneratedTokens"])
        per_minute[minute] = per_minute.get(minute, 0) + tokens

last_full = max(per_minute) - 1          # the trace stops part-way through its final minute
demand = [per_minute[m] / 60 / 1000 for m in range(last_full + 1)]   # k tok/s
rises = [demand[m + 5] - demand[m] for m in range(len(demand) - 5)]
steepest = max(range(len(rises)), key=rises.__getitem__)

print(f"start {first}, {len(demand)} full minutes")
print(f"demand k tok/s: mean {sum(demand) / len(demand):.2f}, "
      f"min {min(demand):.2f}, max {max(demand):.2f}")
print(f"largest 5-minute rise: {rises[steepest]:.2f} k tok/s "
      f"(minute {steepest} -> {steepest + 5}, {demand[steepest]:.2f} -> {demand[steepest + 5]:.2f})")
print(f"replicas needed at mean demand {replicas_for(sum(demand) / len(demand))}, "
      f"at the busiest minute {replicas_for(max(demand))}")

start = replicas_for(demand[0])           # begin with the fleet the first minute needs
print(f"\nreactive replay from minute 1 (capacity {MU} k tok/s per replica, start {start})")
print(f"{'load min':>8}{'window':>8}{'GPU-h':>8}{'unserved M tok':>16}{'short min':>11}{'starts':>8}")
for load in (1, 5, 10):
    for window in (0, 10):
        run = simulate(demand, "reactive", load, window, initial=start)
        s = summarise(demand, run, 1, len(demand))
        print(f"{load:>8}{window:>8}{s['gpu_hours']:>8.2f}{s['unserved_million_tokens']:>16.3f}"
              f"{s['short_minutes']:>11}{s['replica_starts']:>8}")
