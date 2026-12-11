"""A restarted worker joins a busy pool: with and without an admission ramp.

Declared scenario (not a measurement):
* four workers, 32 batch slots each, 20 new requests every second;
* a warm worker finishes a request 4 s after starting it, so each warm worker
  holds about 20 requests;
* at t = 0 worker 4 restarts empty and stays cold for its first 30 s: a request
  it starts then takes 12 s (no reusable prefixes, kernels still warming up);
* the balancer sends each arrival to the worker with the fewest requests in
  flight that is below its admission cap (ties go to the lower number).

A ramp of R seconds raises worker 4's cap linearly from 0 to 32 slots over R s.
"""
WORKERS = 4
SLOTS = 32
ARRIVALS_PER_S = 20
WARM_S = 4
COLD_S = 12
COLD_PERIOD_S = 30
HORIZON_S = 60


def simulate(ramp_s):
    # finish times of requests in flight, per worker; warm workers start full
    flight = [[t for t in range(1, WARM_S + 1) for _ in range(ARRIVALS_PER_S // WARM_S)]
              for _ in range(WORKERS - 1)] + [[]]
    snapshots, cold_starts, overflow = {}, 0, 0
    for second in range(HORIZON_S):
        for w in range(WORKERS):
            flight[w] = [f for f in flight[w] if f > second]
        cap4 = SLOTS if ramp_s == 0 else int(SLOTS * min(1, second / ramp_s))
        caps = [SLOTS] * (WORKERS - 1) + [cap4]
        for _ in range(ARRIVALS_PER_S):
            open_workers = [w for w in range(WORKERS) if len(flight[w]) < caps[w]]
            if not open_workers:
                overflow += 1               # waits at the gateway this second
                continue
            w = min(open_workers, key=lambda i: (len(flight[i]), i))
            cold = w == WORKERS - 1 and second < COLD_PERIOD_S
            cold_starts += cold
            flight[w].append(second + (COLD_S if cold else WARM_S))
        snapshots[second] = [len(f) for f in flight]
    return snapshots, cold_starts, overflow


def main():
    marks = (0, 1, 2, 5, 10, 20, 30, 45, 59)
    for ramp in (0, 30):
        snaps, cold, overflow = simulate(ramp)
        title = "no ramp" if ramp == 0 else f"{ramp} s ramp"
        print(f"{title}: requests in flight per worker (1, 2, 3, 4) after each second")
        for t in marks:
            print(f"  t={t:2d} s  " + " ".join(f"{n:3d}" for n in snaps[t]))
        peak = max(max(s[:3]) for s in snaps.values())
        print(f"  started on cold worker 4: {cold}   peak on a warm worker: {peak}"
              f"   arrivals with no open slot: {overflow}")


if __name__ == "__main__":
    main()
