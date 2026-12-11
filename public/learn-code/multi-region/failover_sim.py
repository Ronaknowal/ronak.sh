"""How long clients keep failing after a region goes down: GeoDNS against anycast.

Frankfurt fails at t = 0. Every client has been resolving the service name
for a long time before that, so each one holds a cached DNS answer that
points at Frankfurt and will expire at some moment after the failure. Health
checks notice the failure after `interval * threshold` seconds; from then on
DNS hands out Amsterdam. A GeoDNS client keeps failing until its cache
expires after that point. Some resolvers keep answers longer than the TTL
says; they are modelled as re-resolving only every HOLD seconds.

Behind an anycast front door the client's address never changes. The edge
it reaches runs the same health checks and sends new connections to
Amsterdam as soon as it notices, so every client fails for the detection time.
"""
from math import ceil

from mr_common import Mulberry32

HOLD = 600          # seconds a TTL-ignoring resolver keeps an answer
THRESHOLD = 3       # consecutive failed checks before a region is marked down


def clients(n, seed=11):
    """Per client: phase of its cache cycle in [0, 1) and a draw deciding if it ignores TTL."""
    rng = Mulberry32(seed)
    return [(rng.random(), rng.random()) for _ in range(n)]


def switch_time(phase, draw, ttl, detect, share):
    """First moment the client's cached answer expires at or after detection."""
    period = HOLD if draw < share else ttl
    if period == 0:                       # no caching: the next request already asks again
        return float(detect)
    expiry = phase * period               # the cached answer's first expiry after the failure
    while expiry < detect:                # answers fetched before detection still say Frankfurt
        expiry += period
    return expiry


def run(n, ttl, interval, share, seed=11):
    detect = interval * THRESHOLD
    geo = [switch_time(p, d, ttl, detect, share) for p, d in clients(n, seed)]
    return detect, sum(geo) / n, max(geo), float(detect)


print("Mean seconds a client keeps failing (30 clients, as drawn on the page)")
print(f"{'TTL s':>6}{'check s':>8}{'ignore TTL':>11}{'detect s':>9}{'GeoDNS mean':>12}{'worst':>7}"
      f"{'anycast':>8}{'D + TTL/2':>10}")
for ttl, interval, share in [(60, 10, 0.1), (60, 10, 0.0), (300, 10, 0.0), (0, 10, 0.0),
                             (60, 30, 0.0), (60, 10, 0.3)]:
    detect, mean, worst, anycast = run(30, ttl, interval, share)
    print(f"{ttl:>6}{interval:>8}{share:>11.0%}{detect:>9}{mean:>12.1f}{worst:>7.0f}{anycast:>8.0f}"
          f"{detect + ttl / 2:>10.1f}")

print()
print("The same settings with 10,000 clients: the mean approaches D + TTL/2 when nobody ignores the TTL")
for ttl, interval, share in [(60, 10, 0.0), (300, 10, 0.0), (60, 10, 0.1)]:
    detect, mean, worst, _ = run(10_000, ttl, interval, share, seed=12)
    print(f"TTL {ttl:>3} s, checks every {interval} s, {share:.0%} ignore TTL: mean {mean:6.1f} s, "
          f"worst {worst:5.0f} s, D + TTL/2 = {detect + ttl / 2:.1f} s")

print()
rate = 3_000   # requests per second from all these clients together
detect, mean, _, anycast = run(30, 60, 10, 0.1)
print(f"At {rate:,} requests/s, the default settings lose about {ceil(rate * mean):,} requests "
      f"with GeoDNS and {ceil(rate * anycast):,} behind anycast")
