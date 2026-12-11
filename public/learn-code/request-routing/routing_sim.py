"""Route one synthetic chat trace to four model instances under five policies.

Run:  python routing_sim.py
Every instance serves one request at a time, first come first served, and keeps the
key/value state of its three most recently used system prompts. A request whose
system prompt is resident when it starts skips that prompt's prefill.
All timing constants below are chosen to make the trade-off visible; they are not
measurements of any model or GPU.
"""

from collections import deque
from math import ceil, log

from routing_common import Mulberry32, hash32, percentile

INSTANCES = 4
PREFIXES = 12          # distinct system prompts
CACHE_SLOTS = 3        # system prompts an instance keeps resident
PREFIX_TOKENS = 3000
SUFFIX_TOKENS = 200
MEAN_OUTPUT = 120      # mean generated tokens (exponential, at least 1)
PREFILL_S = 0.0005     # seconds per prompt token computed
DECODE_S = 0.005       # seconds per generated token
VNODES = 64
REQUESTS = 6000
WARMUP = 500
POLICIES = ["round_robin", "least_requests", "consistent_hash", "bounded_hash", "cost_aware"]


def make_trace(rate, hot_share, seed=11):
    """Arrival time, system-prompt id and output length for every request."""
    rng = Mulberry32(seed)
    t, trace = 0.0, []
    for _ in range(REQUESTS):
        t += -log(1.0 - rng.random()) / rate
        prefix = 0 if rng.random() < hot_share else 1 + rng.below(PREFIXES - 1)
        output = 1 + int(-log(1.0 - rng.random()) * (MEAN_OUTPUT - 1))
        trace.append((t, prefix, output))
    return trace


def service_time(hit, output):
    prompt = SUFFIX_TOKENS + (0 if hit else PREFIX_TOKENS)
    return prompt * PREFILL_S + output * DECODE_S


def ring_order(prefix):
    """Instances in clockwise order from the prompt's point on a ring with VNODES points each."""
    points = sorted((hash32(f"instance-{i}#{v}"), i) for i in range(INSTANCES) for v in range(VNODES))
    key = hash32(f"prefix-{prefix}")
    start = next((j for j, (p, _) in enumerate(points) if p >= key), 0)
    order = []
    for step in range(len(points)):
        i = points[(start + step) % len(points)][1]
        if i not in order:
            order.append(i)
    return order


class Instance:
    def __init__(self):
        self.waiting = deque()     # requests routed here but not started
        self.end = 0.0             # when the request in service finishes
        self.est_end = 0.0         # the router's estimate of that finish
        self.cache = []            # resident system prompts, least recent first
        self.busy = 0.0

    def start(self, request, at):
        hit = request["prefix"] in self.cache
        if hit:
            self.cache.remove(request["prefix"])
        self.cache.append(request["prefix"])
        if len(self.cache) > CACHE_SLOTS:
            self.cache.pop(0)
        duration = service_time(hit, request["output"])
        request.update(hit=hit, finish=at + duration)
        self.end, self.est_end = at + duration, at + request["estimate"]
        self.busy += duration

    def advance(self, now):
        while self.waiting and self.end <= now:
            self.start(self.waiting.popleft(), self.end)

    def outstanding(self, now):
        return len(self.waiting) + (1 if self.end > now else 0)

    def backlog(self, now):
        total = max(0.0, self.est_end - now)
        for r in self.waiting:
            total += r["estimate"]
        return total

    def expects(self, prefix):
        return prefix in self.cache or any(r["prefix"] == prefix for r in self.waiting)


def run(policy, rate=3.0, hot_share=0.5, factor=125, seed=11):
    """factor is the bounded-load limit in percent of the mean (125 means 1.25 x mean)."""
    pool = [Instance() for _ in range(INSTANCES)]
    orders = [ring_order(p) for p in range(PREFIXES)]
    done, turn = [], 0
    for t, prefix, output in make_trace(rate, hot_share, seed):
        for inst in pool:
            inst.advance(t)
        counts = [inst.outstanding(t) for inst in pool]
        if policy == "round_robin":
            k = turn % INSTANCES
        elif policy == "least_requests":
            k = min(range(INSTANCES), key=lambda i: (counts[(turn + i) % INSTANCES], i))
            k = (turn + k) % INSTANCES
        elif policy == "consistent_hash":
            k = orders[prefix][0]
        elif policy == "bounded_hash":
            limit = ceil(factor * (sum(counts) + 1) / (100 * INSTANCES))
            k = next(i for i in orders[prefix] if counts[i] + 1 <= limit)
        else:  # cost_aware: estimated wait plus this request's estimated service there
            def score(i):
                hit = pool[i].expects(prefix)
                return pool[i].backlog(t) + service_time(hit, MEAN_OUTPUT)
            k = min(range(INSTANCES), key=lambda i: (score(i), i))
        turn += 1
        inst = pool[k]
        request = {"arrival": t, "prefix": prefix, "output": output, "instance": k,
                   "estimate": service_time(inst.expects(prefix), MEAN_OUTPUT)}
        if inst.end <= t and not inst.waiting:
            inst.start(request, t)
        else:
            inst.waiting.append(request)
        done.append(request)
    for inst in pool:
        inst.advance(float("inf"))
    measured = done[WARMUP:]
    times = [r["finish"] - r["arrival"] for r in measured]
    span = max(r["finish"] for r in done)
    share = [sum(r["instance"] == i for r in measured) / len(measured) for i in range(INSTANCES)]
    return {
        "hit_rate": sum(r["hit"] for r in measured) / len(measured),
        "p50": percentile(times, 0.5),
        "p99": percentile(times, 0.99),
        "busiest_share": max(share),
        "utilisation": [inst.busy / span for inst in pool],
        "cached": [list(inst.cache) for inst in pool],
    }


def main():
    print(f"hit service {service_time(True, MEAN_OUTPUT):.2f} s, miss service "
          f"{service_time(False, MEAN_OUTPUT):.2f} s at the mean output length")
    for rate, hot in [(3.0, 0.5), (3.0, 0.1), (2.0, 0.5)]:
        print()
        print(f"arrival rate {rate}/s, hot system prompt share {hot:.0%}, bound 1.25 x mean")
        print("policy           hit rate  P50 s   P99 s   busiest share")
        for policy in POLICIES:
            r = run(policy, rate, hot)
            print(f"{policy:16s} {r['hit_rate']:7.1%}  {r['p50']:6.2f}  {r['p99']:6.2f}  {r['busiest_share']:7.1%}")


if __name__ == "__main__":
    main()
