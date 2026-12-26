"""One training step with learned weights, for the rule y = phi * x and half the squared miss."""


def one_step(slips, checked, phi, step):
    slopes = [(phi * x - y) * x for x, y in slips]
    judge = (phi * checked[0] - checked[1]) * checked[0]
    products = [g * judge for g in slopes]
    positive = [max(p, 0) for p in products]
    total = sum(positive) or 1
    weights = [p / total for p in positive]
    return slopes, judge, products, weights, phi - step * sum(w * g for w, g in zip(weights, slopes))


def loss(phi, checked):
    return 0.5 * (phi * checked[0] - checked[1]) ** 2


if __name__ == "__main__":
    slips, checked, phi, step = [(1, 2), (2, 1), (1, 3)], (1, 2), 1.0, 0.3
    slopes, judge, products, weights, new = one_step(slips, checked, phi, step)
    equal = phi - step * sum(slopes) / len(slopes)
    print("slopes", *slopes, "| judge", judge, "| products", *products)
    print("weights", *(f"{w:.3f}" for w in weights))
    print(f"phi {phi} -> {new:.3f}, checked loss {loss(phi, checked):.3f} -> {loss(new, checked):.3f}")
    print(f"equal weights: phi {equal:.3f}, checked loss {loss(equal, checked):.3f}")
    small = 1e-6
    by_hand = [(loss(phi - step * small * g, checked) - loss(phi, checked)) / small for g in slopes]
    print("slope of the checked loss in each weight:", *(f"{s:.3f}" for s in by_hand), "= -step * product")
