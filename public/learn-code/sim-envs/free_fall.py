"""Drop a ball without a floor and compare three update rules with the exact height."""
import numpy as np
from paddle_ball import G, spring_step

START, TIME = 1.0, 0.4
exact = START - G * TIME**2 / 2
print(f"exact height after {TIME} s: {exact:.4f} m\n")
print("step h (s)   move first   speed first   Runge-Kutta   g h t / 2")
for h in (0.04, 0.02, 0.01, 0.005):
    errors = []
    for rule in ("move first", "speed first", "runge-kutta"):
        z, u, y = START, 0.0, -9.0                 # the paddle is far below
        for _ in range(round(TIME / h)):
            z, u, y = spring_step(z, u, y, 0.0, h, 0.0, 0.0, rule)
        errors.append(float(z) - exact)
    print(f"{h:<11}  {errors[0]:+.5f}     {errors[1]:+.5f}      {abs(errors[2]):.5f}       {G * h * TIME / 2:.5f}")
