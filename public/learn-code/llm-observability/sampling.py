"""Head versus tail sampling of traces, and what each keeps.

Head sampling decides when a trace starts, from its trace ID alone, so it cannot know
whether the request will fail or be slow. Tail sampling waits until the trace has ended,
then keeps every error and every slow trace plus a share of the rest. The decision uses
the trace ID, so every service that sees the ID makes the same choice.
"""
import random

N = 200_000
SLOW_E2E = 8.0  # seconds; traces slower than this count as slow
SPANS_PER_TRACE, BYTES_PER_SPAN = 6, 500


def simulate(n=N, seed=3):
    rng = random.Random(seed)
    traces = []
    for _ in range(n):
        trace_id = rng.getrandbits(128)
        error = rng.random() < 0.006
        e2e = rng.lognormvariate(1.0, 0.55) * (1.0 if rng.random() > 0.03 else 3.0)
        traces.append((trace_id, error, e2e))
    return traces


def keep_by_id(trace_id, rate):
    """Keep a trace when the low 64 bits of its ID fall below rate * 2**64."""
    return (trace_id & (2**64 - 1)) < rate * 2**64


def head(t, rate):
    return keep_by_id(t[0], rate)


def tail(t, rate):
    return t[1] or t[2] > SLOW_E2E or keep_by_id(t[0], rate)


def gb_per_day(qps, kept_share):
    return qps * 86_400 * kept_share * SPANS_PER_TRACE * BYTES_PER_SPAN / 1e9


if __name__ == "__main__":
    traces = simulate()
    errors = sum(t[1] for t in traces)
    slow = sum(t[2] > SLOW_E2E for t in traces)
    print(f"{N} traces: {errors} errors ({errors / N:.4f}), {slow} slower than {SLOW_E2E:g} s ({slow / N:.4f})")
    print("at 1,000 requests/s, keeping everything:")
    print(f"  {1000 * 86_400:,} traces/day, {1000 * 86_400 * SPANS_PER_TRACE:,} spans/day, {gb_per_day(1000, 1.0):.1f} GB/day")
    print()
    print(f"{'policy':22s} {'kept':>8s} {'share':>7s} {'errors kept':>12s} {'slow kept':>10s} {'GB/day at 1,000/s':>18s}")
    for name, rule, rate in (("head 1%", head, 0.01), ("head 10%", head, 0.10), ("tail: errors+slow+1%", tail, 0.01), ("tail: errors+slow+10%", tail, 0.10)):
        kept = [t for t in traces if rule(t, rate)]
        ke = sum(t[1] for t in kept)
        ks = sum(t[2] > SLOW_E2E for t in kept)
        share = len(kept) / N
        print(f"{name:22s} {len(kept):8d} {share:7.4f} {f'{ke}/{errors}':>12s} {f'{ks}/{slow}':>10s} {gb_per_day(1000, share):18.1f}")
    print()
    a = traces[0][0]
    print(f"trace {a:032x}: low 64 bits / 2**64 = {(a & (2**64 - 1)) / 2**64:.4f}, kept at 10%: {keep_by_id(a, 0.10)}")
