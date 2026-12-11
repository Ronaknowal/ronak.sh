"""Routers that decide BEFORE any model runs: hand-written rules and a learned classifier.

The classifier is logistic regression written from scratch. It is trained on the
train half of workload.csv to predict whether the small model's answer will be
right; at serving time a request goes to the small model when that probability is
at least theta, otherwise to the large model. Every number is measured on the test half.

Run:  python learned_router.py
"""
import math

from routing_data import load, score_choices

RATIO = 0.20                      # c_s / c_l from cascade.py
FEATURES = ("log_prompt_tokens", "has_code", "reasoning_words", "questions")


def raw_features(r):
    return [math.log(r["prompt_tokens"]), r["has_code"], r["reasoning_words"], r["questions"]]


def standardiser(rows):
    cols = list(zip(*[raw_features(r) for r in rows]))
    means = [sum(c) / len(c) for c in cols]
    stds = [math.sqrt(sum((x - m) ** 2 for x in c) / len(c)) for c, m in zip(cols, means)]
    return lambda r: [(x - m) / s for x, m, s in zip(raw_features(r), means, stds)]


def sigmoid(z):
    return 1.0 / (1.0 + math.exp(-z))


def fit_logistic(X, y, C=1.0, steps=4000, lr=0.5):
    """Minimise mean log-loss + ||w||^2 / (2 C n) by gradient descent (bias not penalised).

    This is the objective scikit-learn's LogisticRegression(C=C) minimises, divided by C n.
    """
    n, d = len(X), len(X[0])
    w, b = [0.0] * d, 0.0
    for _ in range(steps):
        gw, gb = [0.0] * d, 0.0
        for x, t in zip(X, y):
            err = sigmoid(b + sum(wi * xi for wi, xi in zip(w, x))) - t
            gb += err
            for j in range(d):
                gw[j] += err * x[j]
        w = [wi - lr * (g / n + wi / (C * n)) for wi, g in zip(w, gw)]
        b -= lr * gb / n
    return w, b


def rule_says_large(r):
    """Three readable rules: code, two or more reasoning phrases, or a very long prompt."""
    return r["has_code"] == 1 or r["reasoning_words"] >= 2 or r["prompt_tokens"] >= 1500


if __name__ == "__main__":
    train, test = load("train"), load("test")
    scale = standardiser(train)
    w, b = fit_logistic([scale(r) for r in train], [r["small_correct"] for r in train])
    print("P(small model is right) = sigmoid(b + w . x), features standardised on the train half")
    print(f"  b = {b:+.4f}")
    for name, wi in zip(FEATURES, w):
        print(f"  w[{name}] = {wi:+.4f}")

    p = [sigmoid(b + sum(wi * xi for wi, xi in zip(w, scale(r)))) for r in test]
    loss = -sum(math.log(pi if r["small_correct"] else 1 - pi) for pi, r in zip(p, test)) / len(test)
    base = sum(r["small_correct"] for r in train) / len(train)
    base_loss = -sum(math.log(base if r["small_correct"] else 1 - base) for r in test) / len(test)
    print(f"test log-loss {loss:.4f} (a constant guess of {base:.3f} scores {base_loss:.4f})")

    print(f"\ncost ratio r = {RATIO:.2f}; quality and cost on the {len(test)} test requests")
    print("router                 to large  quality  cost")
    q, c = score_choices(test, [False] * len(test), RATIO)
    print(f"always small           {0:8.3f}  {q:7.3f}  {c:4.2f}")
    rules = [rule_says_large(r) for r in test]
    q, c = score_choices(test, rules, RATIO)
    print(f"rules                  {sum(rules) / len(test):8.3f}  {q:7.3f}  {c:4.2f}")
    for theta in (0.3, 0.5, 0.6, 0.7, 0.8, 0.9):
        to_large = [pi < theta for pi in p]
        q, c = score_choices(test, to_large, RATIO)
        print(f"learned, theta = {theta:.1f}   {sum(to_large) / len(test):8.3f}  {q:7.3f}  {c:4.2f}")
    q, c = score_choices(test, [True] * len(test), RATIO)
    print(f"always large           {1:8.3f}  {q:7.3f}  {c:4.2f}")

    # The request the router is surest about that the small model gets wrong (and the large one right).
    worst = max((pi, r["id"], r) for pi, r in zip(p, test) if not r["small_correct"] and r["large_correct"])[::2]
    pi, r = worst
    print(f"\nmost confident mistake: {r['id']} ({r['category']}), {r['prompt_tokens']} prompt tokens, "
          f"code {r['has_code']}, reasoning phrases {r['reasoning_words']}, questions {r['questions']}")
    print(f"  P(small right) = {pi:.3f}, so it goes to the small model, which answers wrongly; "
          f"the large model would have been right")
