"""Numbers of the practice tasks 2, 3 and 5."""
from math import log


def forecast(calls, kinds=(0.8, 0.5, 0.2)):
    weights = [1.0] * len(kinds)
    for jazz in calls:
        weights = [w * (k if jazz else 1 - k) for w, k in zip(weights, kinds)]
    return sum(w * k for w, k in zip(weights, kinds)) / sum(weights)


again = 4 * 0.25 / 5
heart = -0.9 * log(0.9) - 0.1 * log(0.1 / 3)
print(f"task 2: repeats {again:.1f}, guess {log(4):.3f}, only the log {(1 - again) * log(4):.3f}, memory with changes {heart:.3f}, both {(1 - again) * heart:.3f}, the log saves {again * heart:.3f}")
print(f"task 3: {0.2 * 50:.0f} times, then {0.2 * 100:.0f} times")
one = forecast([1])
print(f"task 5: {one:.2f}, then {forecast([1, 1]):.3f} or {forecast([1, 0]):.1f}; average {one * forecast([1, 1]) + (1 - one) * forecast([1, 0]):.2f}")
