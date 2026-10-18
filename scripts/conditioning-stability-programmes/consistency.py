from fractions import Fraction as F


def constant_trajectory(n):
    if type(n) is not int or not 2 <= n <= 64:
        raise ValueError("Use 2..64 steps")
    h = F(1, n)
    previous, current = F(1), 1 + h * h
    for _ in range(1, n):
        previous, current = current, 3 * current - 2 * previous
    error = current - 1
    assert error == (2**n - 1) * h * h
    return h * h, error


for n in [4, 8, 16, 32]:
    start_error, final_error = constant_trajectory(n)
    print(f"N={n}, T=1: start error={start_error}, final error={final_error}")
print("For u'=0 the true solution is 1. The unwanted recurrence root is 2.")
