"""Cache stampede on one hot entry: no protection, request coalescing, and XFetch.

Requests arrive as a seeded Poisson stream. Recomputing the answer takes DELTA
seconds; a written answer lives TTL seconds. The cache is warm at time 0, and
each policy sees the same arrivals and the same random draws.
Run: python stampede.py   (standard library only)
"""
import math
import random

RATE, DELTA, TTL, HORIZON, SEED = 20.0, 3.0, 300.0, 3600.0, 11

rng = random.Random(SEED)
arrivals, t = [], 0.0
while True:
    t += rng.expovariate(RATE)
    if t > HORIZON:
        break
    arrivals.append(t)
draws = [rng.random() for _ in arrivals]      # one uniform number per request, shared by all policies


def simulate(policy, beta=1.0):
    expiry = TTL             # an answer written at time 0
    in_flight = []           # finish times of running recomputations
    recomputes = waited = 0
    early = []               # seconds before expiry at which XFetch started a refresh
    for t, u in zip(arrivals, draws):
        done = [f for f in in_flight if f <= t]
        if done:             # a finished recomputation writes a fresh answer
            expiry = max(expiry, max(done) + TTL)
            in_flight = [f for f in in_flight if f > t]
        valid = t < expiry
        if policy == "xfetch" and valid:
            # Refresh early with probability exp(-(expiry - t) / (DELTA * beta)).
            # -log(u) >= 0, so the test fires more often as expiry approaches.
            if t - DELTA * beta * math.log(u) >= expiry:
                in_flight.append(t + DELTA)   # this request recomputes, as in the paper
                recomputes += 1
                waited += 1
                early.append(expiry - t)
            continue                      # every other request is served from the cache
        if valid:
            continue
        if policy == "coalesce" and in_flight:
            waited += 1                   # waits for the recomputation already running
            continue
        in_flight.append(t + DELTA)       # this request recomputes and waits for it
        recomputes += 1
        waited += 1
    return recomputes, waited, early


print(f"{len(arrivals):,} requests in {HORIZON:.0f} s at {RATE:.0f}/s; recompute {DELTA:.0f} s; TTL {TTL:.0f} s")
for policy in ("none", "coalesce", "xfetch"):
    recomputes, waited, early = simulate(policy)
    line = f"  {policy:<9} recomputations {recomputes:>4}   requests that waited {waited:>4}"
    if early:
        line += f"   refreshed {sum(early) / len(early):.1f} s before expiry on average"
    print(line)
