"""Three clocks: when the policy changed, when the index saw it, when the cached answer did.

Run: python freshness_clocks.py   (standard library only)
An hour-by-hour simulation of one question asked every hour for four days.
"""
DECIDED, EDITED, HOURS = 4, 10, 96   # new allowance agreed at hour 4, page edited at hour 10


def simulate(sync_every, ttl, invalidate):
    """Return the version served at each hour and the hour the index first held v2."""
    index_version, index_from = "v1", None
    entry = None                                       # (version, built at)
    served = []
    for hour in range(HOURS):
        source = "v2" if hour >= EDITED else "v1"
        if hour % sync_every == 0 and index_version != source:
            index_version, index_from = source, hour   # a sync copies the source as it is now
            if invalidate and entry and entry[0] != index_version:
                entry = None                           # the cited version changed: drop the answer
        if entry is None or hour >= entry[1] + ttl:
            entry = (index_version, hour)              # build the answer from the index
        served.append(entry[0])
    return served, index_from


print("Policy decided at hour 4; page edited at hour 10; one request per hour.")
print(f"{'sync every':>10s} {'cache ttl':>9s} {'invalidate':>10s} {'index has v2':>12s} "
      f"{'last stale':>10s} {'stale after edit':>16s} {'after decision':>14s}")
for sync_every in (1, 6, 24):
    for ttl in (0, 12, 48):
        for invalidate in (False, True):
            if ttl == 0 and invalidate:
                continue                              # nothing is cached, nothing to invalidate
            served, index_from = simulate(sync_every, ttl, invalidate)
            stale = [h for h in range(HOURS) if served[h] == "v1" and h >= EDITED]
            wrong = [h for h in range(HOURS) if served[h] == "v1" and h >= DECIDED]
            last = f"hour {stale[-1]}" if stale else "-"
            print(f"{sync_every:10d} {ttl:9d} {'yes' if invalidate else 'no':>10s} {'hour ' + str(index_from):>12s} "
                  f"{last:>10s} {len(stale):16d} {len(wrong):14d}")
