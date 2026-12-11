"""Quotas: reserve and settle on every exit path, reset dates, and nested budgets."""
from datetime import date, timedelta


class QuotaLedger:
    """A budget for one billing period. Reservations hold tokens until settled."""

    def __init__(self, budget):
        self.budget, self.used, self.held = budget, 0, 0

    def remaining(self):
        return self.budget - self.used - self.held

    def reserve(self, tokens):
        if tokens > self.remaining():
            return False
        self.held += tokens
        return True

    def settle(self, reserved, actual):
        """Release the reservation and charge what was really generated."""
        self.held -= reserved
        self.used += actual


class WorkerCrash(Exception):
    pass


def generate(planned, crash_after):
    """Stand-in for a model call. Yields tokens; may fail part-way."""
    for i in range(planned):
        if crash_after is not None and i == crash_after:
            raise WorkerCrash
        yield 1


def handle(ledger, max_tokens, planned, crash_after, settle_on_failure):
    if not ledger.reserve(max_tokens):
        return "quota exceeded"
    made = 0
    if settle_on_failure:
        try:
            for _ in generate(planned, crash_after):
                made += 1
        except WorkerCrash:
            return "failed"
        finally:
            ledger.settle(max_tokens, made)   # runs on success and on failure
        return "ok"
    try:
        for _ in generate(planned, crash_after):
            made += 1
    except WorkerCrash:
        return "failed"                       # the reservation is never released
    ledger.settle(max_tokens, made)
    return "ok"


def next_resets(start, scheme, count=3):
    """The first `count` reset dates after a subscription starts on `start`."""
    out, d = [], start
    for k in range(1, count + 1):
        if scheme == "calendar month":
            d = date(d.year + d.month // 12, d.month % 12 + 1, 1)
        elif scheme == "every 30 days":
            d = start + timedelta(days=30 * k)
        else:                                  # same day each month, clamped to the month's end
            y, m = start.year + (start.month - 1 + k) // 12, (start.month - 1 + k) % 12 + 1
            last = (date(y + m // 12, m % 12 + 1, 1) - timedelta(days=1)).day
            d = date(y, m, min(start.day, last))
        out.append(d)
    return out


def org_minute(org_limit, floor, batch_asks, priority_asks):
    """One minute in an organisation. The batch key asks first, then the priority key.
    With a floor, that many tokens are kept for the priority key only."""
    shared = org_limit - floor
    batch_gets = min(batch_asks, shared)
    left = org_limit - batch_gets
    priority_gets = priority_asks if priority_asks <= left else 0
    return batch_gets, priority_gets


def main():
    requests = [(4_000, 1_200, None), (4_000, 3_900, None), (4_000, 2_000, 0), (4_000, 3_000, 2_500)]
    for settle_on_failure in (False, True):
        ledger = QuotaLedger(20_000)
        results = [handle(ledger, *r, settle_on_failure) for r in requests]
        label = "settle in finally" if settle_on_failure else "settle only on success"
        print(f"{label:<24} results {results}; used {ledger.used:,}, still held {ledger.held:,},"
              f" remaining {ledger.remaining():,} of 20,000")

    print()
    start = date(2026, 1, 31)
    for scheme in ("calendar month", "every 30 days", "same day each month"):
        resets = next_resets(start, scheme)
        edges = [start] + resets
        lengths = [(b - a).days for a, b in zip(edges, edges[1:])]
        print(f"start {start}, {scheme:<20} resets {', '.join(str(r) for r in resets)}; period lengths {lengths} days")

    print()
    for floor in (0, 20_000):
        batch, prio = org_minute(100_000, floor, batch_asks=95_000, priority_asks=15_000)
        print(f"org limit 100,000/min, floor for the priority key {floor:>6,}: batch key gets {batch:,},"
              f" priority key gets {prio:,} of the 15,000 it asked for")


if __name__ == "__main__":
    main()
