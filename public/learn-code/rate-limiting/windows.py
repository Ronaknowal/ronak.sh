"""Fixed windows, a sliding log and a sliding-window counter on a simulated clock.

The limit is LIMIT tokens in any WINDOW seconds. Each limiter decides the same
requests; we then measure what it let through.
"""
from collections import deque

from rl_common import Mulberry32

LIMIT = 10_000             # tokens
WINDOW = 60                # seconds


class FixedWindow:
    """Counts tokens per clock-aligned window [k*W, (k+1)*W) and resets at each boundary."""

    def __init__(self, limit, window):
        self.limit, self.window = limit, window
        self.index, self.count = 0, 0
        self.stored = 2                      # numbers kept per client

    def take(self, cost, now):
        index = int(now // self.window)
        if index != self.index:
            self.index, self.count = index, 0
        if self.count + cost <= self.limit:
            self.count += cost
            return True
        return False


class SlidingLog:
    """Keeps every accepted (time, cost); counts those in the last W seconds exactly."""

    def __init__(self, limit, window):
        self.limit, self.window = limit, window
        self.log, self.used = deque(), 0
        self.stored = 0

    def take(self, cost, now):
        while self.log and self.log[0][0] <= now - self.window:
            self.used -= self.log.popleft()[1]
        if self.used + cost <= self.limit:
            self.log.append((now, cost))
            self.used += cost
            self.stored = max(self.stored, 2 * len(self.log))
            return True
        return False


class SlidingCounter:
    """Two fixed-window counts. The previous window is weighted by how much of it
    still overlaps the last W seconds, assuming its traffic was spread evenly."""

    def __init__(self, limit, window):
        self.limit, self.window = limit, window
        self.index, self.previous, self.current = 0, 0, 0
        self.stored = 3

    def estimate(self, now):
        index = int(now // self.window)
        if index != self.index:
            self.previous = self.current if index == self.index + 1 else 0
            self.current, self.index = 0, index
        elapsed = now - index * self.window
        return self.previous * (self.window - elapsed) / self.window + self.current

    def take(self, cost, now):
        if self.estimate(now) + cost <= self.limit:
            self.current += cost
            return True
        return False


KINDS = [("fixed window", FixedWindow), ("sliding log", SlidingLog), ("sliding counter", SlidingCounter)]


def run(kind, requests):
    limiter = kind(LIMIT, WINDOW)
    return [(t, c) for t, c in requests if limiter.take(c, t)], limiter.stored


def most_in_span(accepted, span):
    """The most tokens accepted in any half-open interval (end - span, end]."""
    best, start, total = 0, 0, 0
    for end in range(len(accepted)):
        total += accepted[end][1]
        while accepted[start][0] <= accepted[end][0] - span:
            total -= accepted[start][1]
            start += 1
        best = max(best, total)
    return best


def patterns():
    seam = [(59, 10_000), (61, 10_000)]
    # a full window's worth at the end of one window, then 500 tokens every second
    late_then_trickle = [(59, 10_000)] + [(60 + k, 500) for k in range(60)]
    steady = [(k, 500) for k in range(180)]
    return [("seam pair", seam), ("late burst, then trickle", late_then_trickle), ("steady 500/s", steady)]


def random_traffic(longest_gap, seed=5, seconds=3_600):
    """Requests at random moments, 0.25 to longest_gap/4 s apart, 100-900 tokens each."""
    rng, t, out = Mulberry32(seed), 0.0, []
    while True:
        t += 0.25 * rng.between(1, longest_gap)
        if t >= seconds:
            return out
        out.append((t, rng.between(100, 900)))


def counter_errors(traffic):
    """Run the sliding counter and, at every request, ask what the exact rule would
    have said about the same request given the history the counter created."""
    counter, history, used = SlidingCounter(LIMIT, WINDOW), deque(), 0
    accepted, wrong_yes, wrong_no = [], 0, 0
    for t, c in traffic:
        while history and history[0][0] <= t - WINDOW:
            used -= history.popleft()[1]
        exact_says = used + c <= LIMIT
        if counter.take(c, t):
            accepted.append((t, c))
            history.append((t, c))
            used += c
            wrong_yes += not exact_says
        else:
            wrong_no += exact_says
    return accepted, wrong_yes, wrong_no


def main():
    print(f"Limit: {LIMIT:,} tokens in any {WINDOW} s")
    for name, requests in patterns():
        print(f"\n{name}:")
        for label, kind in KINDS:
            accepted, _ = run(kind, requests)
            print(f"  {label:<16} admitted {len(accepted):>3} of {len(requests):<3}"
                  f"  most in any 60 s {most_in_span(accepted, 60):>6,}"
                  f"  most in any 5 s {most_in_span(accepted, 5):>6,}")

    print("\nRandom traffic for one hour; the counter's decisions checked against the exact rule:")
    for longest_gap in (15, 31, 47):
        traffic = random_traffic(longest_gap)
        offered = sum(c for _, c in traffic) / 60
        _, log_size = run(SlidingLog, traffic)
        accepted, wrong_yes, wrong_no = counter_errors(traffic)
        print(f"  offered {offered:>6,.0f} tokens/min ({100 * offered / LIMIT:>3.0f}% of the limit):"
              f" {len(traffic):>5,} requests, {wrong_yes:>3} wrongly admitted, {wrong_no:>3} wrongly refused"
              f" ({100 * (wrong_yes + wrong_no) / len(traffic):.1f}%), most in any 60 s {most_in_span(accepted, 60):,};"
              f" the log stored up to {log_size} numbers")


if __name__ == "__main__":
    main()
