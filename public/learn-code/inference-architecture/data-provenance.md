# Where the numbers come from

None of the numbers in these programs or in the lesson's drawings is a
measurement of a real service. They are planning values, chosen to be
plausible and easy to follow, so that the shape of each effect is visible.
Replace them with measurements from your own system before drawing
conclusions about it.

## Request timing (`latency_budget.py`, section 2 and 3 drawings)

| Value | Meaning |
| --- | --- |
| 30 ms | network, one way, between the user and the serving region |
| 10 ms | gateway: authentication, validation, quota and input check |
| 2 ms | router and pool balancer |
| 1 ms | output check and stream relay for one chunk |
| 8,000 tokens/s | prefill rate of one worker for short prompts |
| 20 ms + 0.5 ms × b | one decode step when b sequences share it |
| 32 | batch slots per worker (sequences its KV memory holds) |
| 1,200 and 150 | prompt and output tokens of the traced request |

The load model assumes requests arrive at random at a steady average rate,
that a slot's service time is exponentially distributed (the M/M/c model),
that prefill does not slow decode steps that share a batch, and that
occupancy equals its average. Real systems differ on each point.

## Availability (`availability.py`, section 6)

Edge 0.9999, gateway 0.9995, router 0.9995, output path 0.9999, one worker
0.995. Replicas are assumed to fail independently and to take over at once.

## Retry storm (`retry_storm.py`, section 7)

80 new requests per second, capacity 100 per second, 40 per second during an
outage that starts at 10 s, 90 s simulated. Back-off waits
1 + floor(u × min(30, 2 to the power k − 1)) seconds after the k-th failure, with u from a
mulberry32 generator seeded with 7. The retry budget allows at most 8 retries
per second (10% of new demand).

## Restarted worker (`warmup.py`, section 8)

Four workers with 32 slots, 20 new requests per second, 4 s per request on a
warm worker, 12 s on a cold one during its first 30 s.

## Python stack (`serving_stack.py`, `starlette_gateway.py`, sections 4 and 5)

Tenants, keys, quotas and requests are invented for the example. The workers
emit placeholder tokens instead of running a model.

## Documented behaviour

The 429 status with a `retry-after` header follows Anthropic's rate-limit
documentation as read on 8 December 2026. The event framing follows the
WHATWG HTML standard's Server-Sent Events section.
