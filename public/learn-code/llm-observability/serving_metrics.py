"""The serving metrics of one ten-minute window, computed from per-request records.

Each simulated request records what a gateway and an engine can measure: arrival time,
queue wait, time to first token (TTFT), time per output token (TPOT), token counts split
by cache use, HTTP status and the finish reason. The same window is then summarised the
way a dashboard would: rates, percentiles, goodput against a latency target, error and
refusal rates, and cost per request.
"""
import math
import random

PRICE = {"input": 3.00, "cache_write": 3.75, "cache_read": 0.30, "output": 15.00}  # $ per million tokens
SYSTEM_PROMPT = 1200  # tokens shared by every request, cached by the provider after the first use
TTFT_SLO, TPOT_SLO = 1.0, 0.050  # seconds


def simulate(seconds=600, rate=4.0, seed=5):
    rng = random.Random(seed)
    t, out = 0.0, []
    while True:
        t += rng.expovariate(rate)
        if t >= seconds:
            return out
        r = {"arrival": t}
        u = rng.random()
        r["status"] = 429 if u < 0.012 else 500 if u < 0.016 else 200
        user = int(min(30000, rng.lognormvariate(math.log(700), 1.0)))
        cache_hit = rng.random() < 0.85
        r["cache_read"] = SYSTEM_PROMPT if cache_hit else 0
        r["cache_write"] = 0 if cache_hit else SYSTEM_PROMPT
        r["input"] = user  # tokens not read from or written to the cache
        r["queue"] = rng.expovariate(1 / 0.35) if rng.random() < 0.35 else 0.0
        r["ttft"] = r["queue"] + 0.05 + (user + r["cache_write"]) * 0.00009 + r["cache_read"] * 0.000005
        r["tpot"] = max(0.008, rng.gauss(0.028, 0.008) + (0.03 if r["queue"] > 0.6 else 0.0))
        r["output"] = max(1, int(rng.lognormvariate(math.log(220), 0.7)))
        f = rng.random()
        r["finish"] = "length" if r["output"] >= 1024 else "content_filter" if f < 0.006 else "tool_calls" if f < 0.12 else "stop"
        if r["finish"] == "length":
            r["output"] = 1024
        r["refused"] = r["finish"] == "stop" and rng.random() < 0.021  # flagged by a refusal detector
        if r["status"] != 200:
            r.update(ttft=None, tpot=None, output=0, finish=None, refused=False, queue=0.0)
        out.append(r)


def cost(r):
    return (r["input"] * PRICE["input"] + r["cache_write"] * PRICE["cache_write"]
            + r["cache_read"] * PRICE["cache_read"] + r["output"] * PRICE["output"]) / 1e6


def percentile(xs, q):
    s = sorted(xs)
    return s[max(0, math.ceil(q * len(s)) - 1)]


if __name__ == "__main__":
    window = 600
    reqs = simulate(window)
    ok = [r for r in reqs if r["status"] == 200]
    print(f"requests in {window} s: {len(reqs)} ({len(reqs) / window:.2f}/s)")
    print(f"  status 200: {len(ok)}, 429 rate-limited: {sum(r['status'] == 429 for r in reqs)}, 500 errors: {sum(r['status'] == 500 for r in reqs)}")
    print(f"  server error rate (500s / all): {sum(r['status'] == 500 for r in reqs) / len(reqs):.4f}")
    ttft = [r["ttft"] for r in ok]
    tpot = [r["tpot"] for r in ok]
    print(f"TTFT over successful requests: p50 {percentile(ttft, .5):.3f} s, p95 {percentile(ttft, .95):.3f} s, p99 {percentile(ttft, .99):.3f} s")
    print(f"TPOT: p50 {1000 * percentile(tpot, .5):.1f} ms, p95 {1000 * percentile(tpot, .95):.1f} ms")
    depth = [sum(1 for r in ok if r["arrival"] <= s < r["arrival"] + r["queue"]) for s in range(window)]
    print(f"queue depth sampled each second: mean {sum(depth) / len(depth):.2f}, max {max(depth)}")
    out_tokens = sum(r["output"] for r in ok)
    print(f"output tokens: {out_tokens} ({out_tokens / window:.0f}/s); input tokens incl. cached: {sum(r['input'] + r['cache_read'] + r['cache_write'] for r in ok)}")
    good = [r for r in ok if r["ttft"] <= TTFT_SLO and r["tpot"] <= TPOT_SLO]
    print(f"goodput (TTFT <= {TTFT_SLO:g} s and TPOT <= {1000 * TPOT_SLO:g} ms): {len(good)} of {len(ok)} = {len(good) / window:.2f} req/s, {len(good) / len(ok):.3f} of successful requests")
    fin = {}
    for r in ok:
        fin[r["finish"]] = fin.get(r["finish"], 0) + 1
    print("finish reasons: " + ", ".join(f"{k} {v} ({v / len(ok):.3f})" for k, v in sorted(fin.items(), key=lambda kv: -kv[1])))
    print(f"refusals flagged among 'stop' answers: {sum(r['refused'] for r in ok)} ({sum(r['refused'] for r in ok) / len(ok):.3f} of successful)")
    costs = [cost(r) for r in ok]
    print(f"cost per successful request: mean ${sum(costs) / len(costs):.5f}, p95 ${percentile(costs, .95):.5f}, window total ${sum(costs):.2f}")
    r = ok[0]
    print("first request's cost:")
    print(f"  input {r['input']} x $3 + cache write {r['cache_write']} x $3.75 + cache read {r['cache_read']} x $0.30 + output {r['output']} x $15, / 1e6 = ${cost(r):.5f}")
    no_cache = sum((r["input"] + SYSTEM_PROMPT) * PRICE["input"] + r["output"] * PRICE["output"] for r in ok) / 1e6
    print(f"same window priced without caching: ${no_cache:.2f}")
