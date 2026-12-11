"""The arithmetic behind a replica count, a load time and a spot fleet.

Every input below is a stated assumption for the worked examples in the lesson,
not a measurement or a price quote. Run: python capacity_rule.py
"""
import math

MU, RHO = 1.5, 0.75            # k tok/s per ready replica; target utilisation


def replicas(demand):
    return math.ceil(demand / (MU * RHO))


# 1. Replicas for a demand level, and the utilisation they run at.
demand = 9.0
n = replicas(demand)
print(f"demand {demand} k tok/s -> {n} replicas, utilisation {demand / (n * MU):.2f}")

# 2. How long the headroom lasts on a ramp, versus how long a new replica takes.
start, rise_per_min = 5.94, 0.585          # the 09:00 surge on day 3, before noise
n = replicas(start)
headroom = n * MU - start
print(f"at {start} k tok/s: {n} replicas, headroom {headroom:.2f} k tok/s, "
      f"used up after {headroom / rise_per_min:.1f} min of the ramp")

# 3. Loading weights: bytes / read rate.
weights_gb = 70e9 * 2 / 1e9                # 70 billion parameters at 2 bytes each
for rate in (0.8, 2.0, 10.0):
    print(f"{weights_gb:.0f} GB at {rate} GB/s: {weights_gb / rate:.0f} s")

# 4. Cold-start overhead: the share of a replica's rented time spent loading.
load = 3
for serve in (10, 30, 60):
    print(f"load {load} min, serve {serve} min: overhead {load / (load + serve):.1%}")
limit = 0.10
print(f"overhead <= {limit:.0%} needs serve >= {load * (1 - limit) / limit:.0f} min")

# 5. An on-demand base with a spot tier (hourly prices are assumptions).
on_demand, spot = 6.00, 2.50
all_od = 8 * on_demand
mixed = 4 * on_demand + 4 * spot
rate, reload_h = 0.05, 0.1                 # interruptions per spot replica-hour; 6 min reload
lost = 4 * rate * reload_h * spot          # a replacement rents its load time again
print(f"8 on-demand ${all_od:.2f}/h; 4 + 4 spot ${mixed:.2f}/h "
      f"+ ${lost:.2f}/h expected reload = ${mixed + lost:.2f}/h")
