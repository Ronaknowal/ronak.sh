"""Several gateways sharing one bucket in a remote store.

Each gateway receives one request and checks the shared bucket. Done as two
separate commands (read the level, then write the new level), two gateways can
read the same level before either writes. Done as one atomic step on the store
(what a Redis Lua script gives), the checks happen one after another.

Times are milliseconds on a simulated clock. The bucket does not refill during
these few milliseconds, so the right answer is simply LEVEL // COST requests.
"""
from rl_common import Mulberry32

LEVEL = 6_000           # tokens in the shared bucket
COST = 4_000            # tokens per request
HALF_TRIP = 0.5         # ms from a gateway to the store (and back)
SPREAD = 5.0            # requests arrive at random within this many ms
TRIALS = 10_000


def read_then_write(arrivals):
    """Each gateway: GET level (reaches the store HALF_TRIP later), decide, SET level - COST."""
    events = []
    for g, a in enumerate(arrivals):
        events.append((a + HALF_TRIP, 0, g))           # 0: read reaches the store
    level, admitted, seen = LEVEL, 0, {}
    events.sort()
    while events:
        t, kind, g = events.pop(0)
        if kind == 0:
            seen[g] = level
            if level >= COST:                          # decides at the gateway, writes back later
                events.append((t + 2 * HALF_TRIP, 1, g))
                events.sort()
        else:
            level = seen[g] - COST                     # last writer wins
            admitted += 1
    return admitted, level


def atomic(arrivals):
    """The check and the deduction happen in one step on the store."""
    level, admitted = LEVEL, 0
    for _ in sorted(a + HALF_TRIP for a in arrivals):
        if level >= COST:
            level -= COST
            admitted += 1
    return admitted, level


def main():
    print(f"Shared bucket {LEVEL:,} tokens; each request {COST:,}; at most {LEVEL // COST} should be admitted")
    print(f"Gateways send at random within {SPREAD:g} ms; one-way trip to the store {HALF_TRIP:g} ms; {TRIALS:,} trials\n")
    print(f"{'gateways':>8} | {'read then write: mean admitted':>30} {'trials over budget':>19} {'most admitted':>14} {'level left (most common)':>25} | {'atomic: admitted':>17}")
    rng = Mulberry32(9)
    for k in (1, 2, 3, 4, 8, 16):
        total, over, most, lefts, atomic_set = 0, 0, 0, {}, set()
        for _ in range(TRIALS):
            arrivals = [SPREAD * rng.random() for _ in range(k)]
            admitted, left = read_then_write(arrivals)
            total += admitted
            over += admitted * COST > LEVEL
            most = max(most, admitted)
            lefts[left] = lefts.get(left, 0) + 1
            atomic_set.add(atomic(arrivals)[0])
        common = max(lefts, key=lefts.get)
        print(f"{k:>8} | {total / TRIALS:>30.2f} {100 * over / TRIALS:>18.1f}% {most:>14} {common:>25,} | {sorted(atomic_set)!s:>17}")


if __name__ == "__main__":
    main()
