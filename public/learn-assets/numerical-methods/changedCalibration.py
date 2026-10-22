import math


def rate(t):
    return t * math.exp(-t)


def volume(t):
    return -math.expm1(-t) - t * math.exp(-t)


def trapezoid_volume(t, n):
    h = t / n
    return h * (
        rate(0) / 2
        + sum(rate(i * h) for i in range(1, n))
        + rate(t) / 2
    )


target = 0.95
lower, upper = 4.0, 6.0
print(f"V(2)={volume(2.0):.6f}  V(4)={volume(4.0):.6f}  V(6)={volume(6.0):.6f}")
minimum_slope = upper * math.exp(-upper)  # V'(T) = T e^-T decreases for T > 1
print(f"bracket [{lower:g}, {upper:g}], minimum slope m={minimum_slope:.6f} L/min")

candidate = 4.75
for n in (64, 128):
    estimate = trapezoid_volume(candidate, n)
    residual = estimate - target
    bound = candidate**3 / (6 * n * n)
    time_bound = (abs(residual) + bound) / minimum_slope
    if residual > bound:
        sign = "above target"
    elif residual < -bound:
        sign = "below target"
    else:
        sign = "unresolved"
    print(
        f"n={n:3d}: estimate={estimate:.7f} residual={residual:+.6f} "
        f"E={bound:.6f} {sign}; time bound={time_bound:.4f} min"
    )

# Independent analytic check of the example: bisection on the exact volume.
a, b = lower, upper
for _ in range(60):
    mid = a + (b - a) / 2
    if volume(mid) < target:
        a = mid
    else:
        b = mid
crossing = a + (b - a) / 2
print(f"analytic crossing={crossing:.6f}, actual time error={abs(candidate - crossing):.6f}")
