"""Practice: a shop with 40% dim and 60% bright lamps, no prompt, one run started at x = -3."""
import numpy as np

import lamp_landscape

lamp_landscape.ANY[:] = [0.4, 0.6]


def descend(x, *ranges, steps=300, rate=0.2):
    for lo, hi in ranges:
        for _ in range(steps):
            x = x - rate * lamp_landscape.update(np.array([x]), scale=0, lo=lo, hi=hi)[0]
        print(f"  after steps {lo} to {hi}: {x:.2f}")


print("low noise only")
descend(-3.0, (20, 200))
print("all noise steps, then low noise only")
descend(-3.0, (20, 980), (20, 200))
