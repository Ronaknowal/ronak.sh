"""Co-located, chunked and disaggregated serving on the same eight replicas.

Run:  python disagg_sim.py
Uses only the standard library and dg_common.py from the same folder.

Each replica is four H100s holding one copy of the model (see dg_common.py).
Every arrangement gets the same eight replicas and the same seeded trace:

  colocated     every replica prefills and decodes; a waiting prefill runs as
                one whole iteration, so the replica's decodes wait for it
  chunked       every replica prefills and decodes; each iteration carries all
                running decodes plus at most CHUNK prompt tokens
  disaggregated P replicas only prefill, 8 - P only decode; each prompt's KV
                cache crosses a link layer by layer, then the decode replica
                emits the request's tokens

Iteration times come from the roofline cost model, so the seconds are lower
bounds for this hardware, not measurements.
"""

from dg_common import KV_BUDGET, KV_PER_TOKEN, LAYERS, Mulberry32, exponential, percentile, prefill_time, step_time

REPLICAS = 8
REQUESTS = 1500
WARMUP = 150
MEAN_OUTPUT = 200
CHUNK = 512
SEED = 5
INF = float("inf")


def make_trace(rate, mean_prompt, seed=SEED):
    """Poisson arrivals; prompts uniform in [0.5, 1.5] x mean; outputs exponential."""
    rng = Mulberry32(seed)
    t, trace = 0.0, []
    for i in range(REQUESTS):
        t += exponential(rng, 1.0 / rate)
        prompt = max(1, round(mean_prompt * (0.5 + rng.random())))
        output = max(1, round(exponential(rng, MEAN_OUTPUT)))
        trace.append({"i": i, "arrival": t, "prompt": prompt, "output": output,
                      "reserve": (prompt + output) * KV_PER_TOKEN, "made": 0,
                      "first": None, "last": None, "done": 0, "exposed": 0.0})
    return trace


class Replica:
    def __init__(self, index):
        self.index = index
        self.waiting, self.running, self.ready = [], [], []
        self.reserved = 0
        self.end = INF          # end of the current iteration; INF when idle
        self.plan = None        # what the current iteration does
        self.busy = 0.0
        self.batch_time = 0.0   # sum of (decodes in iteration) x duration
        self.decode_time = 0.0  # time spent in iterations that decode
        self.prefilling = None  # the prompt being prefilled, if any
        self.link_free = 0.0    # disaggregated prefill replica: when its link is free


def run(mode, rate, mean_prompt, prefill_replicas=4, gbit=400, trace_window=None):
    reqs = make_trace(rate, mean_prompt)
    gaps, events, transfers = [], [], []
    pool = [Replica(k) for k in range(REPLICAS)]
    if mode == "disaggregated":
        prefill, decode = pool[:prefill_replicas], pool[prefill_replicas:]
    queue = []

    def account(rep, dur, batch):
        rep.busy += dur
        if batch:
            rep.batch_time += len(batch) * dur
            rep.decode_time += dur

    def note(rep, kind, start, end, req=None):
        if trace_window and rep.index in trace_window[0] and end > trace_window[1] and start < trace_window[2]:
            events.append((rep.index, kind, start, end, req["i"] if req else -1))

    def emit(rep, t, batch):
        for r in batch:
            if r["made"] == 0:
                r["first"] = t
            elif r["i"] >= WARMUP:
                gaps.append(t - r["last"])
            r["last"] = t
            r["made"] += 1
            if r["made"] == r["output"]:
                rep.running.remove(r)
                rep.reserved -= r["reserve"]

    # ---- co-located and chunked replicas ----
    def start_mixed(rep, t):
        head = rep.waiting[0] if rep.waiting else None
        fits = head is not None and rep.reserved + head["reserve"] <= KV_BUDGET
        contexts = [r["prompt"] + r["made"] for r in rep.running]
        if mode == "colocated":
            if fits:
                rep.waiting.pop(0)
                rep.reserved += head["reserve"]
                rep.prefilling = head  # counted as load while its prefill runs
                rep.plan = ("prefill", head, 0, head["prompt"], [])
                dur = prefill_time(head["prompt"])
            elif rep.running:
                rep.plan = ("decode", None, 0, 0, list(rep.running))
                dur = step_time(0, 0, contexts)
            else:
                rep.end, rep.plan = INF, None
                return
        else:
            if rep.prefilling is None and fits:
                rep.waiting.pop(0)
                rep.reserved += head["reserve"]
                rep.prefilling = head
            p = rep.prefilling
            k = min(CHUNK, p["prompt"] - p["done"]) if p else 0
            if k == 0 and not rep.running:
                rep.end, rep.plan = INF, None
                return
            rep.plan = ("mixed", p, p["done"] if p else 0, k, list(rep.running))
            dur = step_time(k, p["done"] if p else 0, contexts)
        account(rep, dur, rep.plan[4])
        note(rep, rep.plan[0], t, t + dur, rep.plan[1])
        rep.end = t + dur

    def finish_mixed(rep, t):
        kind, p, _, k, batch = rep.plan
        emit(rep, t, batch)
        if kind == "prefill":
            rep.prefilling = None
            p["made"], p["first"], p["last"] = 1, t, t
            rep.running.append(p)
            if p["output"] == 1:
                rep.running.remove(p)
                rep.reserved -= p["reserve"]
        elif p is not None:
            p["done"] += k
            if p["done"] == p["prompt"]:
                rep.prefilling = None
                p["made"], p["first"], p["last"] = 1, t, t
                rep.running.append(p)
                if p["output"] == 1:
                    rep.running.remove(p)
                    rep.reserved -= p["reserve"]
        start_mixed(rep, t)

    # ---- disaggregated pools ----
    def start_prefills(t):
        for rep in prefill:
            if rep.end != INF or not queue:
                continue
            head = queue[0]
            best = None
            for d in decode:
                if d.reserved + head["reserve"] <= KV_BUDGET and (best is None or d.reserved < best.reserved):
                    best = d
            if best is None:
                return
            queue.pop(0)
            best.reserved += head["reserve"]
            head["dest"] = best
            dur = prefill_time(head["prompt"])
            rep.plan = ("prefill", head, t, 0, [])
            account(rep, dur, [])
            note(rep, "prefill", t, t + dur, head)
            rep.end = t + dur

    def finish_prefill(rep, t):
        r, started = rep.plan[1], rep.plan[2]
        total = r["prompt"] * KV_PER_TOKEN / (gbit * 1e9 / 8)
        per_layer = total / LAYERS
        compute_layer = (t - started) / LAYERS
        begin = max(rep.link_free, started + compute_layer)
        arrive = max(begin + total, t + per_layer)
        rep.link_free = arrive
        r["exposed"] = arrive - t
        note(rep, "transfer", begin, arrive, r)
        transfers.append((arrive, r))
        rep.end, rep.plan = INF, None
        start_prefills(t)

    def start_decode(rep, t):
        rep.running.extend(rep.ready)
        rep.ready = []
        if not rep.running:
            rep.end, rep.plan = INF, None
            return
        dur = step_time(0, 0, [r["prompt"] + r["made"] for r in rep.running])
        rep.plan = ("decode", None, 0, 0, list(rep.running))
        account(rep, dur, rep.plan[4])
        note(rep, "decode", t, t + dur)
        rep.end = t + dur

    def finish_decode(rep, t):
        before = len(rep.running)
        emit(rep, t, rep.plan[4])
        if len(rep.running) < before:
            start_prefills(t)  # freed KV memory may unblock the prefill queue
        start_decode(rep, t)

    # ---- event loop: transfers first, then replicas in index order, then arrivals ----
    nxt, now = 0, 0.0
    while True:
        when, kind, who = INF, None, None
        for j, (arrive, _) in enumerate(transfers):
            if arrive < when:
                when, kind, who = arrive, "transfer", j
        for rep in pool:
            if rep.end < when:
                when, kind, who = rep.end, "replica", rep
        if nxt < REQUESTS and reqs[nxt]["arrival"] < when:
            when, kind, who = reqs[nxt]["arrival"], "arrival", reqs[nxt]
        if kind is None:
            break
        now = when
        if kind == "arrival":
            nxt += 1
            if mode == "disaggregated":
                queue.append(who)
                start_prefills(now)
            else:
                best = min(pool, key=lambda rep: (len(rep.waiting) + len(rep.running)
                                                  + (rep.prefilling is not None), rep.index))
                best.waiting.append(who)
                if best.end == INF:
                    start_mixed(best, now)
        elif kind == "transfer":
            _, r = transfers.pop(who)
            d = r["dest"]
            d.ready.append(r)
            if d.end == INF:
                start_decode(d, now)
        else:
            rep = who
            if mode != "disaggregated":
                finish_mixed(rep, now)
            elif rep in prefill:
                finish_prefill(rep, now)
            else:
                finish_decode(rep, now)

    measured = [r for r in reqs if r["i"] >= WARMUP]
    ttft = [r["first"] - r["arrival"] for r in measured]
    workers = prefill if mode == "disaggregated" else pool
    deciders = decode if mode == "disaggregated" else pool
    # plain running sums (Python's sum() of floats is compensated; the page's is not)
    exposed = busy = batch_time = decode_time = 0.0
    for r in measured:
        exposed += r["exposed"]
    for p in workers:
        busy += p.busy
    for d in deciders:
        batch_time += d.batch_time
        decode_time += d.decode_time
    result = {
        "ttft_p50": percentile(ttft, 0.5), "ttft_p99": percentile(ttft, 0.99),
        "itl_p50": percentile(gaps, 0.5), "itl_p99": percentile(gaps, 0.99),
        "exposed_mean": exposed / len(measured),
        "busy": busy / (len(workers) * now),
        "batch": batch_time / decode_time,
    }
    if trace_window:
        result["events"] = events
    return result


def show(label, r):
    print(f"   {label:<27} TTFT p50 {r['ttft_p50'] * 1e3:8.0f}  p99 {r['ttft_p99'] * 1e3:8.0f} ms"
          f"   gap p50 {r['itl_p50'] * 1e3:6.1f}  p99 {r['itl_p99'] * 1e3:6.1f} ms")


if __name__ == "__main__":
    RATE, PROMPT = 14, 3000
    print(f"Default trace: {REQUESTS:,} requests at {RATE}/s, prompts around {PROMPT:,} tokens,")
    print(f"outputs around {MEAN_OUTPUT} tokens, first {WARMUP} not measured. 8 replicas each.")
    print()
    print("1. Three arrangements")
    show("colocated", run("colocated", RATE, PROMPT))
    show(f"chunked ({CHUNK}-token chunks)", run("chunked", RATE, PROMPT))
    show("disaggregated 3P+5D 400G", run("disaggregated", RATE, PROMPT, 3, 400))
    print()
    print("2. Disaggregated: how many replicas prefill (400 Gb/s)")
    for p in (1, 2, 3, 4, 5, 6):
        r = run("disaggregated", RATE, PROMPT, p, 400)
        show(f"{p}P+{REPLICAS - p}D  P busy {r['busy']:4.0%}, D batch {r['batch']:4.1f}", r)
    print()
    print("3. Disaggregated 3P+5D: link speed")
    for g in (25, 100, 400, 1600):
        r = run("disaggregated", RATE, PROMPT, 3, g)
        show(f"{g:>4} Gb/s  exposed {r['exposed_mean'] * 1e3:6.1f} ms", r)
    print()
    print("4. Short prompts (around 500 tokens) at 30/s")
    show("colocated", run("colocated", 30, 500))
    show("chunked", run("chunked", 30, 500))
    show("disaggregated 1P+7D 400G", run("disaggregated", 30, 500, 1, 400))
