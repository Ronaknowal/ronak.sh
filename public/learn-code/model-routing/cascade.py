"""A two-model cascade: answer with the small model, escalate low-confidence answers.

Part 1 prices one request on two models and finds the share h of answers the small model must keep for the cascade to pay.
Part 2 sweeps the escalation threshold tau over the test half of workload.csv.

Run:  python cascade.py
"""
from routing_data import load, mean, percentile, score_cascade

# Part 1. Prices per million tokens from Anthropic's pricing page, read 8 December 2026.
PRICES = {"Claude Haiku 4.5": (1.00, 5.00), "Claude Opus 4.7": (5.00, 25.00)}
TOKENS_IN, TOKENS_OUT = 500, 300


def request_cost(model, tokens_in=TOKENS_IN, tokens_out=TOKENS_OUT):
    price_in, price_out = PRICES[model]
    return (tokens_in * price_in + tokens_out * price_out) / 1_000_000


c_s, c_l = request_cost("Claude Haiku 4.5"), request_cost("Claude Opus 4.7")
r = c_s / c_l
print(f"one request, {TOKENS_IN} tokens in and {TOKENS_OUT} out")
print(f"  small c_s = ${c_s:.4f}   large c_l = ${c_l:.4f}   ratio r = c_s/c_l = {r:.3f}")
print(f"  cascade cost = c_s + (1 - h) c_l; cheaper than always-large when h > r = {r:.3f}")
for h in (0.10, 0.20, 0.50, 0.80):
    cascade = c_s + (1 - h) * c_l
    print(f"  h = {h:.2f}: cascade ${cascade:.4f} per request = {cascade / c_l:.2f} x always-large")

# Part 2. The threshold sweep on the test rows, at the same cost ratio.
rows = load("test")
small_q = mean([row["small_correct"] for row in rows])
large_q = mean([row["large_correct"] for row in rows])
print(f"\n{len(rows)} test requests: always-small quality {small_q:.3f} at cost {r:.2f}; "
      f"always-large {large_q:.3f} at cost 1.00")
print(" tau     kept h  escalated  quality  cost  wrong answers kept  "
      "latency direct / escalated (mean, p95, s)")
for tau in (-0.5, -1.0, -1.5, -2.0, -2.5, -3.0, -4.0):
    s = score_cascade(rows, tau, r)
    print(f"{tau:5.1f}  {s['h']:9.3f}  {1 - s['h']:9.3f}  {s['quality']:7.3f}  {s['cost']:4.2f}  "
          f"{s['wrong_kept']:18d}  {mean(s['direct']):.2f}, {percentile(s['direct'], 95):.2f} / "
          f"{mean(s['escalated']):.2f}, {percentile(s['escalated'], 95):.2f}")
