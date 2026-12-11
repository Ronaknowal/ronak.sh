"""Percentiles from raw samples and from histogram buckets, done as Prometheus does them.

A latency histogram stores only counts per bucket. Each bucket counts observations at or
below its upper bound `le` (the counts are cumulative), and the last bucket is `+Inf`.
`estimate_quantile` follows Prometheus's histogram_quantile for classic histograms: find
the bucket holding rank q*N, interpolate linearly inside it, take 0 as the lower edge of the
first bucket, and return the second-highest bound if the rank falls in the `+Inf` bucket.
"""
import math
import random

INF = math.inf
LAYOUTS = {
    # prometheus_client's default buckets, in seconds
    "client default": [0.005, 0.01, 0.025, 0.05, 0.075, 0.1, 0.25, 0.5, 0.75, 1.0, 2.5, 5.0, 7.5, 10.0, INF],
    # OpenTelemetry GenAI's recommended boundaries for gen_ai.server.time_to_first_token
    "OTel GenAI TTFT": [0.001, 0.0025, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1.0, 2.5, 5.0, 10.0, INF],
    # boundaries chosen for this service: dense where its TTFT lives, one at the 1 s SLO
    "fitted to this service": [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.25, 1.5, 2.0, 3.0, 5.0, INF],
}


def simulate_ttft(n, seed, busy=False):
    """TTFT in seconds: queue wait (sometimes) plus prefill proportional to prompt length."""
    rng = random.Random(seed)
    out = []
    for _ in range(n):
        prompt = min(32000, rng.lognormvariate(math.log(900), 0.9))
        prefill = 0.04 + prompt * 0.00011
        waits = rng.random() < (0.7 if busy else 0.3)
        queue = rng.expovariate(1 / (0.9 if busy else 0.25)) if waits else 0.0
        out.append(round(prefill + queue, 4))
    return out


def exact_quantile(xs, q):
    """Nearest-rank quantile: the smallest sample with at least q*N samples at or below it."""
    s = sorted(xs)
    return s[max(0, math.ceil(q * len(s)) - 1)]


def bucket_counts(xs, bounds):
    """Cumulative counts, one per upper bound `le`, as a Prometheus histogram exposes them."""
    return [sum(1 for x in xs if x <= b) for b in bounds]


def estimate_quantile(q, bounds, cumulative):
    total = cumulative[-1]
    rank = q * total
    for i, (b, c) in enumerate(zip(bounds, cumulative)):
        if c >= rank:
            if b == INF:
                return bounds[i - 1]
            lower = bounds[i - 1] if i else 0.0
            below = cumulative[i - 1] if i else 0
            inside = c - below
            return lower + (b - lower) * ((rank - below) / inside if inside else 0.0)
    return float("nan")


if __name__ == "__main__":
    ttft = simulate_ttft(2000, seed=11)
    print(f"{len(ttft)} TTFT samples, mean {sum(ttft) / len(ttft):.3f} s")
    for q in (0.5, 0.95, 0.99):
        print(f"  exact p{round(q * 100)}: {exact_quantile(ttft, q):.3f} s")
    print()
    for name, bounds in LAYOUTS.items():
        cum = bucket_counts(ttft, bounds)
        est = [estimate_quantile(q, bounds, cum) for q in (0.5, 0.95, 0.99)]
        inside = [b for b in bounds if 0.1 <= b <= 3.0]
        print(f"{name}: {len(bounds)} buckets, {len(inside)} bounds between 0.1 s and 3 s")
        print("  estimates  " + "  ".join(f"p{p} {e:.3f} s" for p, e in zip((50, 95, 99), est)))
    print()
    print("cumulative counts, fitted layout (le: count)")
    bounds = LAYOUTS["fitted to this service"]
    cum = bucket_counts(ttft, bounds)
    print("  " + ", ".join(f"{'+Inf' if b == INF else b}: {c}" for b, c in zip(bounds, cum)))
    print(f"  share with TTFT <= 1 s from the le=1.0 bucket: {cum[bounds.index(1.0)]}/{cum[-1]} = {cum[bounds.index(1.0)] / cum[-1]:.4f}")
    print()
    # Two replicas behind one load balancer: one quiet, one busy.
    quiet, busy = simulate_ttft(1500, seed=21), simulate_ttft(500, seed=22, busy=True)
    both = quiet + busy
    p_quiet, p_busy = exact_quantile(quiet, 0.95), exact_quantile(busy, 0.95)
    print("two replicas, p95 TTFT")
    print(f"  quiet replica (1500 requests): {p_quiet:.3f} s")
    print(f"  busy replica   (500 requests): {p_busy:.3f} s")
    print(f"  average of the two p95s:       {(p_quiet + p_busy) / 2:.3f} s")
    print(f"  p95 of all 2000 requests:      {exact_quantile(both, 0.95):.3f} s")
    b = LAYOUTS["fitted to this service"]
    merged = [x + y for x, y in zip(bucket_counts(quiet, b), bucket_counts(busy, b))]
    print(f"  from summed bucket counts:     {estimate_quantile(0.95, b, merged):.3f} s")
    over = sum(1 for x in both if x > (p_quiet + p_busy) / 2) / len(both)
    print(f"  share of requests slower than the averaged 'p95': {over:.3f}")
