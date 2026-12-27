"""One bar of Hebb's rule by hand, then the same bar repeated: the length of w grows every time.
Four voices; notes per bar x, weights w, rate eta. Run: python -B hebb_by_hand.py"""
import numpy as np

x = np.array([3.0, 2.0, 0.0, 1.0])      # notes per bar of four voices
w = np.array([0.2, 0.1, 0.3, 0.1])      # how much the singer leans on each
eta = 0.05

y = w @ x                               # the singer's notes: sum of w_i x_i
dw = eta * x * y                        # Hebb: each synapse uses only its own x_i, y and w_i
print(f"y = {y:.2f}")
print("dw =", np.round(dw, 3))
print("new w =", np.round(w + dw, 3))

# The same bar again and again: y grows with w, dw grows with y.
for k in range(1, 6):
    y = w @ x
    w = w + eta * x * y
    print(f"after bar {k}: y = {y:6.3f}, |w| = {np.linalg.norm(w):6.3f}")
