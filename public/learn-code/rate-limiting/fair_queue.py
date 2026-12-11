"""Sharing one server among tenants: deficit round robin and a virtual token counter.

Part 1 traces deficit round robin (DRR) on three small queues of requests whose
sizes are token costs. Part 2 measures long-run shares. Part 3 simulates a
batching LLM server shared by three tenants under first-come-first-served,
round robin over tenants, and the virtual token counter (VTC).
"""
from collections import deque

from rl_common import Mulberry32, percentile

QUANTUM = 1_000                       # tokens of credit per round for weight 1
TRACE_QUEUES = {"A": [800, 600, 900, 300], "B": [1_500, 400, 700], "C": [1_200, 900, 1_100, 600, 500]}


def drr_trace(queues, weights, quantum=QUANTUM):
    """Deficit round robin. Yields one record per visit to a non-empty queue."""
    queues = {name: deque(items) for name, items in queues.items()}
    deficit = {name: 0 for name in queues}
    rnd = 0
    while any(queues.values()):
        rnd += 1
        for name, q in queues.items():
            if not q:
                continue
            deficit[name] += weights[name] * quantum
            start, served = deficit[name], []
            while q and q[0] <= deficit[name]:
                cost = q.popleft()
                deficit[name] -= cost
                served.append(cost)
            if not q:
                deficit[name] = 0          # an empty queue keeps no credit
            yield {"round": rnd, "queue": name, "credit": start, "served": served, "left": deficit[name]}


def backlogged_shares(weights, rounds=2_000, seed=3):
    """Every queue always has work; request costs are 200-1,800 tokens."""
    rng = Mulberry32(seed)
    deficit = {n: 0 for n in weights}
    head = {n: rng.between(200, 1_800) for n in weights}
    served = {n: 0 for n in weights}
    for _ in range(rounds):
        for n, w in weights.items():
            deficit[n] += w * QUANTUM
            while head[n] <= deficit[n]:
                deficit[n] -= head[n]
                served[n] += head[n]
                head[n] = rng.between(200, 1_800)
    total = sum(served.values())
    return {n: served[n] / total for n in weights}


def light_tenant_shares(weights, light="A", light_share=0.10, seed=4, horizon=2_000_000):
    """The server sends 1 token per time unit. B and C always have work; the light
    tenant's requests (200-1,800 tokens) arrive at random so that they would use
    light_share of the server. DRR visits only queues that have work."""
    rng = Mulberry32(seed)
    mean_cost = 1_000
    gap = mean_cost / light_share          # mean time between the light tenant's arrivals
    arrivals, t = deque(), 0.0
    while t < horizon:
        t += gap * 2 * rng.random()
        arrivals.append((t, rng.between(200, 1_800)))
    queue, deficit, served, now = deque(), {n: 0 for n in weights}, {n: 0 for n in weights}, 0.0
    heads = {n: rng.between(200, 1_800) for n in weights if n != light}
    while now < horizon:
        while arrivals and arrivals[0][0] <= now:
            queue.append(arrivals.popleft()[1])
        busy = False
        for n, w in weights.items():
            if n == light:
                if not queue:
                    deficit[n] = 0
                    continue
                deficit[n] += w * QUANTUM
                while queue and queue[0] <= deficit[n]:
                    cost = queue.popleft()
                    deficit[n] -= cost
                    served[n] += cost
                    now += cost
                    busy = True
                if not queue:
                    deficit[n] = 0
            else:
                deficit[n] += w * QUANTUM
                while heads[n] <= deficit[n]:
                    deficit[n] -= heads[n]
                    served[n] += heads[n]
                    now += heads[n]
                    heads[n] = rng.between(200, 1_800)
                    busy = True
        if not busy:
            now += 1
    total = sum(served.values())
    return {n: served[n] / total for n in weights}


# ---- Part 3: a batching server shared by three tenants ----------------------
SLOTS = 16                    # requests decoding at once
STEPS = 6_000                 # decode iterations simulated
W_IN, W_OUT = 1, 2            # VTC cost of one input token and one output token
TENANTS = {                   # longest gap (steps), prompt tokens, output tokens, seed
    "chat": (40, (100, 400), (20, 120), 31),
    "docs": (60, (500, 1_500), (100, 300), 32),
    "batch": (None, (1_000, 3_000), (200, 600), 33),
}


def tenant_arrivals(name, longest_gap):
    rng = Mulberry32(TENANTS[name][3])
    gap = TENANTS[name][0] if longest_gap is None else longest_gap
    t, out = 0, []
    while True:
        t += rng.between(1, gap)
        if t >= STEPS:
            return out
        out.append((t, rng.between(*TENANTS[name][1]), rng.between(*TENANTS[name][2])))


def serve(policy, batch_gap, bins=12):
    """policy: 'fcfs', 'round robin' or 'vtc'. batch_gap: longest gap between the
    batch tenant's arrivals (a smaller gap floods the server)."""
    names = list(TENANTS)
    incoming = {n: deque(tenant_arrivals(n, batch_gap if n == "batch" else None)) for n in names}
    waiting = {n: deque() for n in names}
    counter = {n: 0 for n in names}
    last_left = None                          # the tenant whose queue emptied most recently
    running, pointer = [], 0                  # running: [tenant, output tokens left]
    service = {n: [0] * bins for n in names}
    waits = {n: [] for n in names}
    per_bin = STEPS // bins
    for step in range(STEPS):
        b = step // per_bin
        still = []
        for r in running:                     # one output token per running request
            r[1] -= 1
            service[r[0]][b] += W_OUT
            counter[r[0]] += W_OUT
            if r[1] > 0:
                still.append(r)
        running = still
        for n in names:                       # arrivals join their tenant's queue
            while incoming[n] and incoming[n][0][0] == step:
                if not waiting[n]:            # VTC: a returning tenant cannot bank credit
                    queued = [counter[m] for m in names if waiting[m]]
                    counter[n] = max(counter[n], min(queued) if queued else (counter[last_left] if last_left else 0))
                waiting[n].append(incoming[n].popleft())
        while len(running) < SLOTS and any(waiting.values()):
            ready = [n for n in names if waiting[n]]
            if policy == "fcfs":
                n = min(ready, key=lambda m: (waiting[m][0][0], names.index(m)))
            elif policy == "round robin":
                while not waiting[names[pointer % len(names)]]:
                    pointer += 1
                n = names[pointer % len(names)]
                pointer += 1
            else:
                n = min(ready, key=lambda m: (counter[m], names.index(m)))
            arrived, prompt, out = waiting[n].popleft()
            if not waiting[n]:
                last_left = n
            counter[n] += W_IN * prompt
            service[n][b] += W_IN * prompt
            waits[n].append(step - arrived)
            running.append([n, out])
    left = {n: len(waiting[n]) + len(incoming[n]) for n in names}
    return {"service": service, "waits": waits, "left": left}


def main():
    print("Part 1: deficit round robin, weights A 1, B 1, C 2; quantum 1,000 tokens per unit of weight")
    for v in drr_trace(TRACE_QUEUES, {"A": 1, "B": 1, "C": 2}):
        served = " + ".join(f"{c:,}" for c in v["served"]) or "nothing"
        print(f"  round {v['round']} {v['queue']}: credit {v['credit']:>5,}  serves {served:<26} credit left {v['left']:>5,}")

    print("\nPart 2: long-run token shares")
    for wc in (1, 2, 3):
        weights = {"A": 1, "B": 1, "C": wc}
        s = backlogged_shares(weights)
        print(f"  all backlogged, weights 1:1:{wc}  ->  " + ", ".join(f"{n} {100 * x:.1f}%" for n, x in s.items()))
    s = light_tenant_shares({"A": 1, "B": 1, "C": 2})
    print("  A asks for 10% only, weights 1:1:2  ->  " + ", ".join(f"{n} {100 * x:.1f}%" for n, x in s.items()))

    print(f"\nPart 3: {SLOTS} slots, {STEPS:,} decode steps; VTC charges {W_IN} per input and {W_OUT} per output token")
    for batch_gap in (16, 160):
        print(f"  batch tenant: one request every 1-{batch_gap} steps")
        for policy in ("fcfs", "round robin", "vtc"):
            r = serve(policy, batch_gap)
            total = {n: sum(v) for n, v in r["service"].items()}
            allsum = sum(total.values())
            chat = r["waits"]["chat"]
            print(f"    {policy:<12} chat wait p50 {percentile(chat, 0.5):>5} p99 {percentile(chat, 0.99):>5} steps;"
                  f" service share " + ", ".join(f"{n} {100 * total[n] / allsum:4.1f}%" for n in TENANTS)
                  + f"; still waiting at the end: " + ", ".join(f"{n} {r['left'][n]}" for n in TENANTS))


if __name__ == "__main__":
    main()
