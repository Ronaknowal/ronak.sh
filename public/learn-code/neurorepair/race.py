"""The race between regrowth and the closing window, worked out exactly.

    OMP_NUM_THREADS=1 python race.py

An axon starts growing past the repair on a day drawn evenly from 2 to 28, grows at v_grow
mm/day, and arrives after the far end has waited t_arr = start + d / v_grow days. It reconnects
with chance a(t) = a_inf + (1 - a_inf) exp(-t / tau_w). The values of a_inf and tau_w come from
rat motor neurons counted after a DELAYED repair; reading them as acceptance at the moment of
arrival is our step, not the source's. Misdirected axons are left out.
"""
import numpy as np

from repair_toy import share_reconnecting

rng = np.random.default_rng(15)
print("share of cut axons that reconnect, start stagger 2 to 28 days, tau_w = 47 days")
for name, a_inf in (("stump and muscle denervated together, a_inf = 13/99", 13 / 99),
                    ("denervated graft, a_inf = 41/99", 41 / 99)):
    print(f"\n{name}")
    print("v_grow (mm/day)   d = 10 mm   30 mm   60 mm   100 mm")
    for v in (1, 2, 3):
        row = "   ".join(f"{share_reconnecting(d, v, a_inf=a_inf):.3f}" for d in (10, 30, 60, 100))
        print(f"{v:>15}     {row}")

# the same number by drawing 200 000 axons, as a check of the formula
d, v, a_inf, tau = 30.0, 1.0, 13 / 99, 47.0
t = rng.uniform(2, 28, 200_000) + d / v
drawn = np.mean(rng.random(t.size) < a_inf + (1 - a_inf) * np.exp(-t / tau))
print(f"\ncheck by drawing 200000 axons at d = 30 mm, 1 mm/day: {drawn:.3f} (formula {share_reconnecting(d, v):.3f})")

# which knob: remove the stagger, or double the rate
print(f"d = 30 mm, 1 mm/day, every axon starting on day 2: {share_reconnecting(30, 1, stagger=(2.0, 2.000001)):.3f}")
print(f"d = 30 mm, 2 mm/day, stagger kept:                {share_reconnecting(30, 2):.3f}")
print(f"the calendar rule (30 mm / 1 mm/day) says every axon arrives on day 30 and says nothing about how many reconnect")
