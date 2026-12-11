"""A token bucket, a leaky-bucket queue and GCRA, run on a simulated clock.

Times are seconds on a clock the programme controls, so every run prints the
same thing and nothing sleeps. Costs are LLM tokens.
"""

CAPACITY = 20_000          # C: the most tokens the bucket can hold
RATE = 500                 # R: tokens added per second (30,000 per minute)

# (arrival time in seconds, tokens the request costs)
REQUESTS = [(2, 8_000), (4, 9_000), (6, 6_000), (8, 4_000), (20, 15_000),
            (30, 25_000), (36, 12_000), (40, 3_000), (52, 9_000), (58, 2_000)]


class TokenBucket:
    """Holds up to `capacity` tokens and refills at `rate` per second."""

    def __init__(self, capacity, rate, start=0.0):
        self.capacity = capacity
        self.rate = rate
        self.level = capacity        # a fresh bucket starts full
        self.last = start            # time of the last refill

    def refill(self, now):
        """Add what has accumulated since the last call, never above capacity."""
        if now < self.last:
            raise ValueError("the clock went backwards")
        self.level = min(self.capacity, self.level + (now - self.last) * self.rate)
        self.last = now

    def take(self, cost, now):
        """Decide one request. Returns (decision, number).

        admitted  -> number is the level left after paying
        rejected  -> number is the seconds until the level would cover the cost
        too large -> the cost exceeds the capacity, so no wait can help
        """
        if cost > self.capacity:
            return "too large", None
        self.refill(now)
        if self.level >= cost:
            self.level -= cost
            return "admitted", self.level
        return "rejected", (cost - self.level) / self.rate


class Gcra:
    """The same limit kept as one number: the theoretical arrival time (TAT).

    Each token "should" arrive 1/rate seconds after the previous one. A request
    is allowed when paying for it would not push the TAT further ahead of now
    than the bucket's capacity, measured in seconds (capacity / rate).
    """

    def __init__(self, capacity, rate):
        self.capacity, self.rate = capacity, rate
        self.tolerance = capacity / rate     # seconds of credit a full bucket holds
        self.tat = 0.0

    def take(self, cost, now):
        if cost > self.capacity:
            return "too large", None
        new_tat = max(self.tat, now) + cost / self.rate
        ahead = new_tat - now
        if ahead <= self.tolerance:
            self.tat = new_tat
            return "admitted", (self.tolerance - ahead) * self.rate
        return "rejected", ahead - self.tolerance


def leaky_queue(requests, capacity, rate):
    """A leaky bucket used as a queue: tokens leave at `rate` per second, in order.

    A request joins if the tokens already waiting plus its own fit in `capacity`.
    Returns, per request, (joined, time its last token leaves).
    """
    out, free_at = [], 0.0          # free_at: when everything queued so far has left
    for t, cost in requests:
        waiting = max(0.0, free_at - t) * rate
        if waiting + cost > capacity:
            out.append((False, None))
            continue
        free_at = max(free_at, t) + cost / rate
        out.append((True, free_at))
    return out


def main():
    print(f"Token bucket: capacity {CAPACITY:,} tokens, refill {RATE} tokens/s")
    bucket, gcra = TokenBucket(CAPACITY, RATE), Gcra(CAPACITY, RATE)
    agree = True
    for t, cost in REQUESTS:
        decision, number = bucket.take(cost, t)
        g_decision, g_number = gcra.take(cost, t)
        agree &= decision == g_decision and (number is None or abs(number - g_number) < 1e-9)
        if decision == "admitted":
            detail = f"level left {number:>8,.0f}"
        elif decision == "rejected":
            detail = f"429, enough tokens in {number:g} s (Retry-After: {-(-number // 1):.0f})"
        else:
            detail = "larger than the bucket: answer with a distinct error, not 429"
        print(f"  t={t:>3} s  cost {cost:>6,}  {decision:<9}  {detail}")
    print("GCRA makes the same decisions with one stored number:", agree)

    print()
    print(f"Leaky bucket as a queue: holds {CAPACITY:,} tokens, drains {RATE} tokens/s")
    for (t, cost), (joined, leaves) in zip(REQUESTS, leaky_queue(REQUESTS, CAPACITY, RATE)):
        if joined:
            print(f"  t={t:>3} s  cost {cost:>6,}  joined     fully sent by t={leaves:g} s")
        else:
            print(f"  t={t:>3} s  cost {cost:>6,}  dropped    (queue would exceed {CAPACITY:,})")


if __name__ == "__main__":
    main()
