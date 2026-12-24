"""Four ways to turn step scores into one clip score, and what a clip label then does to every step."""
import numpy as np

p = np.array([0.1, 0.2, 0.9, 0.8, 0.1, 0.1])            # one kind, six output steps
share = np.array([0.05, 0.05, 0.40, 0.40, 0.05, 0.05])  # attention shares, held fixed here

rules = {
    "max": lambda p: p.max(),
    "average": lambda p: p.mean(),
    "linear softmax": lambda p: (p * p).sum() / p.sum(),
    "attention": lambda p: (share * p).sum(),
}


def slope(rule, p, h=1e-6):
    """How much the clip score moves when one step moves: measured, not derived."""
    return np.array([(rule(p + h * e) - rule(p - h * e)) / (2 * h) for e in np.eye(len(p))])


print("rule              clip score   slope of the clip score at steps 0 to 5")
for name, rule in rules.items():
    print(f"{name:15s} {rule(p):10.3f}     " + " ".join(f"{s + 0:+.2f}" for s in slope(rule, p)))

exact = (2 * p - rules["linear softmax"](p)) / p.sum()
print("\nlinear softmax slope from the formula agrees:", np.allclose(exact, slope(rules["linear softmax"], p), atol=1e-6))
print("shares that look at quiet steps give", round(float((np.array([.05, .10, .05, .05, .35, .40]) * p).sum()), 3))
