"""Latency budget for one chat request, unloaded and under load.

Every number here is a declared planning parameter, not a measurement of a
real service. The point is to see which term grows when traffic grows.

Model
-----
* Fixed path: network one way in, gateway, router, relay, network one way out.
* Prefill: prompt tokens / prefill rate (linear only while the weight
  matrix products dominate; attention adds a term that grows with the
  square of the prompt length at long context).
* Decode step: tau(b) = step_base + step_per_seq * b, where b is the number
  of sequences sharing the step on one worker.
* Each worker has `slots` batch slots (its KV-memory limit).
* Mean occupancy b comes from Little's law, L = lambda * W, applied per worker.
* Queue wait for a free slot uses the M/M/c (Erlang C) model with
  c = workers * slots servers.
"""
from dataclasses import dataclass
import math


@dataclass(frozen=True)
class Stack:
    network_one_way_ms: float = 30.0
    gateway_ms: float = 10.0
    router_ms: float = 2.0
    relay_ms: float = 1.0
    prefill_tokens_per_s: float = 8000.0
    step_base_ms: float = 20.0
    step_per_seq_ms: float = 0.5
    slots: int = 32
    output_tokens: int = 150


def fixed_path_ms(s: Stack) -> float:
    """Everything a first token crosses except queueing and prefill."""
    return 2 * s.network_one_way_ms + s.gateway_ms + s.router_ms + s.relay_ms


def step_ms(s: Stack, b: float) -> float:
    return s.step_base_ms + s.step_per_seq_ms * b


def unloaded(s: Stack, prompt_tokens: int) -> dict:
    prefill = 1000 * prompt_tokens / s.prefill_tokens_per_s
    ttft = fixed_path_ms(s) + prefill
    tpot = step_ms(s, 1)
    return {"prefill_ms": prefill, "ttft_ms": ttft, "tpot_ms": tpot,
            "e2e_ms": ttft + (s.output_tokens - 1) * tpot}


def erlang_c(lam: float, mu: float, servers: int) -> float:
    """Probability that an arrival waits (M/M/c), via the Erlang B recurrence."""
    offered = lam / mu
    b = 1.0
    for n in range(1, servers + 1):
        b = offered * b / (n + offered * b)
    rho = offered / servers
    return b / (1 - rho + rho * b)


def loaded(s: Stack, prompt_tokens: int, rate: float, workers: int) -> dict:
    """Mean-field occupancy, then Erlang C waiting for a batch slot."""
    prefill_s = prompt_tokens / s.prefill_tokens_per_s
    decode_steps = s.output_tokens - 1
    # b = rate/workers * (prefill + steps * (base + per_seq * b)), solved for b
    denominator = workers - rate * decode_steps * s.step_per_seq_ms / 1000
    if denominator <= 0:
        return {"stable": False}
    b = rate * (prefill_s + decode_steps * s.step_base_ms / 1000) / denominator
    if b >= s.slots:
        return {"stable": False, "occupancy": b}
    service_s = prefill_s + decode_steps * step_ms(s, b) / 1000
    servers = workers * s.slots
    p_wait = erlang_c(rate, 1 / service_s, servers)
    drain = servers / service_s - rate          # c*mu - lambda, per second
    mean_wait = p_wait / drain
    wait_99 = max(0.0, math.log(p_wait / 0.01) / drain)
    fixed = fixed_path_ms(s) + 1000 * prefill_s
    return {"stable": True, "occupancy": b, "utilisation": b / s.slots,
            "tpot_ms": step_ms(s, b), "p_wait": p_wait,
            "mean_ttft_ms": fixed + 1000 * mean_wait,
            "p99_ttft_ms": fixed + 1000 * wait_99,
            "queue_length": rate * mean_wait}


def main() -> None:
    s = Stack()
    one = unloaded(s, 1200)
    print("one request, nothing else running (1,200-token prompt, 150 output tokens)")
    print(f"  prefill {one['prefill_ms']:.1f} ms  TTFT {one['ttft_ms']:.1f} ms  "
          f"TPOT {one['tpot_ms']:.1f} ms  end to end {one['e2e_ms']:.1f} ms")
    print()
    print("two workers, 1,200-token prompts, rising arrival rate")
    print(" req/s  seqs/worker  TPOT ms  P(wait)  mean TTFT ms  P99 TTFT ms")
    for rate in (2, 6, 10, 11, 11.5, 12):
        r = loaded(s, 1200, rate, 2)
        if not r["stable"]:
            print(f" {rate:5.1f}  unstable: arrivals exceed what the slots can finish")
            continue
        print(f" {rate:5.1f}  {r['occupancy']:11.2f}  {r['tpot_ms']:7.2f}  {r['p_wait']:7.4f}"
              f"  {r['mean_ttft_ms']:12.1f}  {r['p99_ttft_ms']:11.1f}")


if __name__ == "__main__":
    main()
