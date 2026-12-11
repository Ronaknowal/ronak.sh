"""Offered load during a capacity dip: retry at once versus back-off with jitter.

A one-second-step simulation of a shared endpoint:
* clients send 80 new requests every second;
* the pool completes 100 requests a second, except during an outage window
  where it completes only 40 (a worker group is lost);
* a request that is not served in its second is rejected and its client
  retries until it has used `max_attempts` attempts, then gives up.

Three client policies:
* "at once": retry in the next second;
* "jitter": wait 1 + floor(u * min(cap, base * 2**(k - 1))) seconds after the
  k-th failure, with u uniform in [0, 1) (full jitter on a capped exponential);
* "budget": jitter, and in any second the clients send at most
  BUDGET * NEW_PER_SECOND retries; a retry over the budget is abandoned.

The random draws come from a small seeded generator (mulberry32) so the
browser lab and this program produce the same numbers.
"""
from collections import defaultdict

NEW_PER_SECOND = 80
CAPACITY = 100
OUTAGE_CAPACITY = 40
OUTAGE_START = 10
HORIZON = 90
BASE_S = 1
CAP_S = 30
BUDGET = 0.1


def mulberry32(seed):
    state = seed & 0xFFFFFFFF

    def draw():
        nonlocal state
        state = (state + 0x6D2B79F5) & 0xFFFFFFFF
        t = state
        t = ((t ^ (t >> 15)) * (t | 1)) & 0xFFFFFFFF
        t ^= (t + (((t ^ (t >> 7)) * (t | 61)) & 0xFFFFFFFF)) & 0xFFFFFFFF
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296
    return draw


def simulate(policy, outage_s, max_attempts, seed=7):
    draw = mulberry32(seed)
    due = defaultdict(list)          # second -> attempt numbers already used
    rows = []
    for t in range(HORIZON):
        capacity = OUTAGE_CAPACITY if OUTAGE_START <= t < OUTAGE_START + outage_s else CAPACITY
        retries = due.pop(t, [])
        dropped = 0
        if policy == "budget":
            allowed = int(BUDGET * NEW_PER_SECOND)
            dropped = max(0, len(retries) - allowed)
            retries = retries[:allowed]
        line = retries + [0] * NEW_PER_SECOND          # retries first, then new
        served = line[:capacity]
        rejected = line[capacity:]
        gave_up = dropped
        for used in rejected:
            k = used + 1                                # attempts used so far
            if k >= max_attempts:
                gave_up += 1
                continue
            if policy == "at once":
                wait = 1
            else:
                wait = 1 + int(draw() * min(CAP_S, BASE_S * 2 ** (k - 1)))
            due[t + wait].append(k)
        rows.append({"t": t, "capacity": capacity, "offered": len(line),
                     "served": len(served), "gave_up": gave_up})
    return rows


def summary(rows, outage_s):
    end = OUTAGE_START + outage_s
    recovered = next((r["t"] for r in rows if r["t"] >= end and r["offered"] <= r["capacity"]), None)
    return {"peak": max(r["offered"] for r in rows),
            "attempts": sum(r["offered"] for r in rows),
            "gave_up": sum(r["gave_up"] for r in rows),
            "recovered": recovered}


def main():
    for outage in (10, 20):
        print(f"outage of {outage} s starting at t={OUTAGE_START} s, 4 attempts per request")
        for policy in ("at once", "jitter", "budget"):
            rows = simulate(policy, outage, 4)
            s = summary(rows, outage)
            back = "never" if s["recovered"] is None else f"t={s['recovered']} s"
            print(f"  {policy:7s} peak offered {s['peak']:4d}/s  attempts {s['attempts']:5d}"
                  f"  gave up {s['gave_up']:4d}  offered <= capacity again at {back}")
    rows = simulate("jitter", 10, 4)
    print("jitter, 10 s outage, offered load by second 8-27:")
    print("  " + " ".join(str(r["offered"]) for r in rows[8:28]))


if __name__ == "__main__":
    main()
