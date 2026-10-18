from fractions import Fraction as F


def propagation(q, n, alternating=False):
    q = F(q)
    if type(n) is not int or not 0 <= n <= 100:
        raise ValueError("Use 0..100 steps")
    error = F(0)
    for step in range(1, n + 1):
        disturbance = F((-1) ** step if alternating else 1, 100)
        error = q * error + disturbance
    bound = F(1, 100) * sum((abs(q) ** j for j in range(n)), F(0))
    return error, bound


for q in [F(1, 2), F(-1, 2), F(1), F(11, 10)]:
    for alternating in [False, True]:
        error, bound = propagation(q, 8, alternating)
        print(f"q={q}, alternating={alternating}: error={error}, bound={bound}")
print("Nonnormal matrix B = [[1/2,10],[0,1/2]], initial error (0,1):")
for n in [1, 2, 4, 8, 16]:
    print(n, "steps:", 10 * n * F(1, 2) ** (n - 1), F(1, 2) ** n)
