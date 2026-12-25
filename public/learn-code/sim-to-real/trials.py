"""What a few successes on a real machine say, and how far a tray runs after the stop button."""
import math


def at_most(k, n, p):
    return sum(math.comb(n, i) * p ** i * (1 - p) ** (n - i) for i in range(k + 1))


def solve(too_low):
    low, high = 0.0, 1.0
    for _ in range(60):
        mid = (low + high) / 2
        low, high = (mid, high) if too_low(mid) else (low, mid)
    return low


def exact_interval(k, n, miss=0.05):
    """All rates p for which k of n is not a surprise in either direction (Clopper and Pearson)."""
    low = 0.0 if k == 0 else solve(lambda p: 1 - at_most(k - 1, n, p) < miss / 2)
    high = 1.0 if k == n else solve(lambda p: at_most(k, n, p) > miss / 2)
    return low, high


if __name__ == "__main__":
    print("successes   95% interval")
    for k, n in ((5, 5), (6, 6), (10, 10), (20, 20), (29, 29), (18, 20), (9, 10), (0, 10), (38, 40)):
        low, high = exact_interval(k, n)
        print(f"{k:3d} of {n:3d}   {low:5.1%} to {high:6.1%}")
    print("\nsuccesses in a row before 'at least p' can be said (95%, one-sided)")
    for p in (0.90, 0.95, 0.99):
        print(f"  {p:.0%}: {math.ceil(math.log(0.05) / math.log(p))}")
    print("\ndistance travelled after the stop button = speed x (delay + lag time), in cm")
    for strength in (1, 2.5):
        for push in (1, 0.5, 0.25):
            print(f"  strength {strength}, push limit {push}: {40 * strength * push * (0.3 + 0.2):.1f}   (delay 0.3 s, lag time 0.2 s)")
