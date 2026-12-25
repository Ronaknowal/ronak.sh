"""What a baseline changes at the hut, exactly: every walk is listed, nothing is sampled."""
from rope_trail import CARRY, exact_values, mean_and_variance


def score(rope, carry=CARRY):
    """Slope of log pi(action) with respect to the logit of carrying."""
    return rope - carry


def best_baseline(carry=CARRY):
    """E[score^2 G] / E[score^2]: the baseline of least variance."""
    top, _ = mean_and_variance(lambda rope, r: score(rope, carry) ** 2 * sum(r), carry=carry)
    bottom, _ = mean_and_variance(lambda rope, r: score(rope, carry) ** 2, carry=carry)
    return top / bottom


if __name__ == "__main__":
    v, q = exact_values()
    value, best = v[0, 0], best_baseline()
    print("One walk's estimate of the gradient, (return - baseline) x score")
    print("baseline            average  variance")
    for name, base in [("0", 0), ("10", 10), ("the value, 13.25", value), ("the best, 14.75", best), ("20", 20), ("30", 30)]:
        mean, variance = mean_and_variance(lambda rope, r: (sum(r) - base) * score(rope))
        print(f"{name:18s} {float(mean):8.4f} {float(variance):9.2f}")

    print("\nBaselines that cheat")
    mean, _ = mean_and_variance(lambda rope, r: (sum(r) - q[rope]) * score(rope))
    print(f"knows the action:       average {float(mean):.4f}")
    mean, _ = mean_and_variance(lambda rope, r: (sum(r) - sum(r)) * score(rope))
    print(f"fitted to this walk:    average {float(mean):.4f}")
    missing = CARRY * (1 - CARRY) * (q[1] - q[0])
    print(f"the part that was lost: {float(missing):.4f}")
