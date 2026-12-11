"""Limiting output tokens when the output length is unknown at admission.

An output-token bucket (6,000 tokens, refilling 100 per second) protects the
decode capacity. Requests arrive about every 4 s; each would like a random
number of output tokens, and stops early at max_tokens. Two ways to charge:

  reserve  take max_tokens from the bucket at admission; when the response
           ends, give back what was not generated (reserve-and-refund);
  actual   admit while the level is positive and take tokens as they are
           generated, so the level can fall below zero.

The clock moves in steps of 0.25 s, so all arithmetic is in whole tokens.
"""
from rl_common import Mulberry32

STEP = 0.25                 # seconds per step
CAPACITY = 6_000            # output tokens the bucket holds
REFILL = 25                 # tokens per step (100 per second)
SPEED = 10                  # tokens one response generates per step (40 per second)
STEPS = 7_200               # 30 minutes
SEED = 21


LOADS = {"light": 31, "heavy": 11}   # longest gap between arrivals, in steps


def workload(load="light", seed=SEED, steps=STEPS):
    """(arrival step, tokens the model would like to generate) for each request."""
    rng, t, out = Mulberry32(seed), 0, []
    while True:
        t += rng.between(1, LOADS[load])
        if t >= steps:
            return out
        out.append((t, 20 + int(rng.random() * rng.random() * 1_200)))


def simulate(policy, max_tokens, requests=None, steps=STEPS):
    requests = workload() if requests is None else requests
    level, active, nxt = CAPACITY, [], 0     # active: [tokens left to generate, generated, reserved]
    out = {"accepted": 0, "rejected": 0, "truncated": 0, "generated": 0,
           "lowest": CAPACITY, "most_unused": 0, "trace": [], "rejected_at": []}
    per_step = []
    for step in range(steps):
        level = min(CAPACITY, level + REFILL)
        made = 0
        for r in active:                      # each running response generates
            g = min(SPEED, r[0])
            r[0] -= g
            r[1] += g
            made += g
        if policy == "actual":
            level -= made
        still = []
        for r in active:                      # finished responses give back the rest
            if r[0] == 0:
                if policy == "reserve":
                    level = min(CAPACITY, level + r[2] - r[1])   # a refund cannot overfill the bucket
            else:
                still.append(r)
        active = still
        while nxt < len(requests) and requests[nxt][0] == step:
            wanted = requests[nxt][1]
            length = min(wanted, max_tokens)
            need = max_tokens if policy == "reserve" else 1
            if level >= need:
                if policy == "reserve":
                    level -= max_tokens
                active.append([length, 0, max_tokens])
                out["accepted"] += 1
                out["truncated"] += wanted > max_tokens
            else:
                out["rejected"] += 1
                out["rejected_at"].append(step)
            nxt += 1
        out["generated"] += made
        per_step.append(made)
        out["lowest"] = min(out["lowest"], level)
        if policy == "reserve":
            out["most_unused"] = max(out["most_unused"], sum(r[2] - r[1] for r in active))
        if step % 4 == 3:
            out["trace"].append(level)
    window, best, total = 240, 0, 0           # 60 s
    for i, made in enumerate(per_step):
        total += made - (per_step[i - window] if i >= window else 0)
        best = max(best, total)
    out["most_in_60s"] = best
    return out


def main():
    for load in LOADS:
        requests = workload(load)
        wanted = [w for _, w in requests]
        print(f"{load} load: {len(requests)} requests in 30 minutes; wanted output: mean {sum(wanted) / len(wanted):.0f},"
              f" longest {max(wanted):,} tokens; {sum(wanted) / 1_800:.1f} tokens/s against a refill of 100/s")
        print(f"  {'policy':<8} {'max_tokens':>10} {'admitted':>9} {'refused':>9} {'cut short':>10}"
              f" {'generated':>10} {'most in 60 s':>13} {'lowest level':>13} {'most reserved, unused':>22}")
        for policy in ("reserve", "actual"):
            for max_tokens in (512, 1_024, 2_048, 4_096):
                r = simulate(policy, max_tokens, requests)
                unused = f"{r['most_unused']:,}" if policy == "reserve" else "-"
                print(f"  {policy:<8} {max_tokens:>10,} {r['accepted']:>9} {r['rejected']:>9} {r['truncated']:>10}"
                      f" {r['generated']:>10,} {r['most_in_60s']:>13,} {r['lowest']:>13,} {unused:>22}")
        print()


if __name__ == "__main__":
    main()
