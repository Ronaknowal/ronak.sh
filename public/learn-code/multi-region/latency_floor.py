"""How far away a region is, in milliseconds, and what that does to time to first token.

Part 1 compares the physical floor (a straight path in glass) with measured
round trips between cloud regions. Part 2 adds up the round trips a request
needs before its first token comes back, for three kinds of connection.
"""
from mr_common import MEASURED_RTT_MS, REGIONS, fibre_floor_ms, great_circle_km, rtt_ms

ACCESS_RTT_MS = 20      # user <-> nearest edge or region (an assumption, not a measurement)
SERVER_MS = 250         # queueing + prefill until the first token exists (an assumption)


def ttft_ms(site, region, connection):
    """Network round trips plus server time until the first token reaches the user."""
    near, far = ACCESS_RTT_MS, ACCESS_RTT_MS + rtt_ms(site, region)
    if connection == "new, direct":        # TCP handshake + TLS 1.3 handshake + request, all to the region
        return 3 * far + SERVER_MS
    if connection == "new, via edge":      # handshakes end at a nearby edge, which already holds a
        return 2 * near + far + SERVER_MS  # warm connection to the region
    return far + SERVER_MS                 # "reused": an open connection, only the request travels


print("Part 1: floor in glass against measured medians")
print(f"{'pair':<22}{'km':>8}{'floor ms':>10}{'measured':>10}{'ratio':>7}")
pairs = [("Frankfurt", "Amsterdam"), ("Frankfurt", "Virginia"), ("Virginia", "Tokyo"),
         ("Frankfurt", "Tokyo"), ("Sydney", "Tokyo"), ("Sydney", "Virginia"), ("Sydney", "Frankfurt")]
for a, b in pairs:
    km, floor, measured = great_circle_km(a, b), fibre_floor_ms(a, b), MEASURED_RTT_MS[(a, b)]
    print(f"{a + '-' + b:<22}{km:>8,.0f}{floor:>10.1f}{measured:>10}{measured / floor:>7.2f}")

print()
print(f"Part 2: time to first token in ms (access {ACCESS_RTT_MS} ms, server {SERVER_MS} ms)")
kinds = ("new, direct", "new, via edge", "reused")
print(f"{'user near':<11}{'region':<11}" + "".join(f"{k:>15}" for k in kinds))
for site in ("Frankfurt", "Virginia", "Tokyo", "Sydney"):
    for region in REGIONS:
        print(f"{site:<11}{region:<11}" + "".join(f"{ttft_ms(site, region, k):>15,}" for k in kinds))
