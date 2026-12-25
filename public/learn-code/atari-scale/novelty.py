"""How new is this room tonight? The within-night score of Never Give Up, by hand."""
import numpy as np

D_0, D_MIN, SMALL = 0.0001, 0.008, 0.001


def near(d):
    """Closeness of one stored room. d is a squared distance divided by the mean squared distance."""
    d = max(d - D_MIN, 0.0)                    # almost the same picture counts as the same
    return D_0 / (d + D_0)


def tonight(squared, k=10):
    """squared: squared distances to the rooms stored tonight, each divided by their mean."""
    nearest = sorted(squared)[:k]
    return 1 / (np.sqrt(sum(near(d) for d in nearest)) + SMALL)


if __name__ == "__main__":
    far = [1.0] * 10                           # ten other rooms, each at the mean squared distance
    print("times this room was seen tonight     score     1 / sqrt(times)")
    for n in (1, 2, 4, 10, 30):
        print(f"{n:32d} {tonight([0.0] * n + far):9.3f} {1 / np.sqrt(n):15.3f}")
    print(f"never seen, ten rooms at 1       {tonight(far):9.1f}")
    print(f"never seen, ten rooms at 4       {tonight([4.0] * 10):9.1f}")
    print(f"never seen, one room at 0.02     {tonight([0.02] + far):9.1f}")
    print(f"nothing stored yet               {tonight([]):9.1f}")
    print(f"largest possible root for k = 10 {np.sqrt(10) + SMALL:9.3f}")
