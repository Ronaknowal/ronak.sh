"""Finite categorical model-based search with every policy explicit."""

from fractions import Fraction as F
from collections import Counter
from math import floor, isfinite

SUPPORT = ("A", "B", "C")
STARTUP = ("A", "B", "C", "C")
EVALUATOR = {"A": F(1, 10), "B": F(1, 5), "C": F(2, 5)}


def validate_inputs(history, gamma, alpha):
    """Input contract for proposal."""
    ids = []
    for row in history:
        if set(row) != {"id", "setting", "loss"}:
            raise ValueError("Each trial needs id, setting and loss.")
        if type(row["id"]) is not int or row["id"] < 0:
            raise ValueError("Trial IDs must be integers >= 0.")
        if row["setting"] not in SUPPORT:
            raise ValueError("Unsupported setting.")
        if not isfinite(row["loss"]) or row["loss"] < 0:
            raise ValueError("Loss must be finite and nonnegative.")
        ids.append(row["id"])
    if len(set(ids)) != len(ids):
        raise ValueError("Trial IDs must be unique.")
    if not F(1, 10) <= gamma <= F(9, 10) or not F(1, 4) <= alpha <= 2:
        raise ValueError(
            "Need gamma in [0.1, 0.9], alpha in [0.25, 2]."
        )


def proposal(history, gamma=F(1, 2), alpha=F(1)):
    gamma, alpha = F(str(gamma)), F(str(alpha))
    validate_inputs(history, gamma, alpha)
    n = len(history)
    uniform = [F(1, 3)] * 3
    if n < 4 or len({row["loss"] for row in history}) == 1:
        startup = n < 4
        return {
            "state": (
                "startup" if startup else "uninformative uniform prior"
            ),
            "better_ids": [], "other_ids": [], "gamma": gamma,
            "pi": None, "alpha": alpha, "l": uniform, "g": uniform,
            "p": uniform, "acquisition": [F(1)] * 3,
            "proposal": STARTUP[n] if startup else SUPPORT[0],
        }
    ordered = sorted(history, key=lambda row: (row["loss"], row["id"]))
    m = max(1, min(n - 1, floor(gamma * n)))
    better, other = ordered[:m], ordered[m:]
    left, right = Counter(row["setting"] for row in better), Counter(
        row["setting"] for row in other
    )
    l = [
        (left[setting] + alpha) / (m + 3 * alpha) for setting in SUPPORT
    ]
    g = [
        (right[setting] + alpha) / (n - m + 3 * alpha)
        for setting in SUPPORT
    ]
    pi = F(m, n)
    p = [pi * a + (1 - pi) * b for a, b in zip(l, g)]
    acquisition = [a / b for a, b in zip(l, p)]
    chosen = max(range(3), key=lambda i: acquisition[i])
    return {
        "state": "fitted categorical history",
        "better_ids": [row["id"] for row in better],
        "other_ids": [row["id"] for row in other], "gamma": gamma,
        "pi": pi, "alpha": alpha,
        "better_counts": [left[setting] for setting in SUPPORT],
        "other_counts": [right[setting] for setting in SUPPORT], "l": l,
        "g": g, "p": p, "acquisition": acquisition,
        "proposal": SUPPORT[chosen],
    }


def accept(history, gamma=F(1, 2), alpha=F(1)):
    current = proposal(history, gamma, alpha)
    trial = {
        "id": max((row["id"] for row in history), default=-1) + 1,
        "setting": current["proposal"],
        "loss": EVALUATOR[current["proposal"]],
    }
    return [dict(row) for row in history] + [trial]


def validate_belief(incumbent, losses, masses):
    """Input contract for expected_improvement."""
    if (
        not isfinite(incumbent)
        or len(losses) != len(masses)
        or not losses
    ):
        raise ValueError("Need a finite incumbent and aligned masses.")
    if any(not isfinite(value) for value in losses + masses):
        raise ValueError("Losses and masses must be finite.")
    if any(mass < 0 for mass in masses) or sum(masses) != 1:
        raise ValueError("Masses must be nonnegative and sum to one.")


def expected_improvement(incumbent, losses, masses):
    validate_belief(incumbent, losses, masses)
    return sum(
        mass * max(incumbent - loss, 0)
        for loss, mass in zip(losses, masses)
    )


def default_history():
    return [
        {"id": i, "setting": setting, "loss": EVALUATOR[setting]}
        for i, setting in enumerate(STARTUP)
    ]


def show_trial(trial):
    print(
        f"appended trial {trial['id']}: {trial['setting']},"
        f" loss {trial['loss']}"
    )


def row(label, values):
    print(f"  {label:<4}" + "".join(f"{str(v):>7}" for v in values))


def show(name, result):
    print(f"[{name}] {result['state']}")
    if result["pi"] is not None:
        print(
            "  better", result["better_ids"], "other",
            result["other_ids"], "pi", result["pi"],
        )
    print("      " + "".join(f"{s:>7}" for s in SUPPORT))
    for key in ["l", "g", "p"]:
        row(key, result[key])
    row("l/p", result["acquisition"])
    print("  propose", result["proposal"])


def main():
    history = default_history()
    show("default history", proposal(history))
    updated = accept(history)
    show_trial(updated[-1])
    show("after step", proposal(updated))
    changed = [dict(row) for row in history]
    changed[0]["loss"] = F(1, 2)
    show("trial 0 loss -> 1/2", proposal(changed))
    show_trial(accept(changed)[-1])
    null = [dict(row) for row in history]
    null[1]["loss"] = F(1, 4)
    show("trial 1 loss -> 1/4", proposal(null))
    show("gamma 1/4", proposal(history, F(1, 4)))
    startup, proposed = [], []
    for _ in range(4):
        proposed.append(proposal(startup)["proposal"])
        startup = accept(startup)
    print("startup proposals", proposed)
    equal = [{**row, "loss": F(1, 5)} for row in history]
    show("all losses equal", proposal(equal))
    for name, losses, masses in [
        ("A", [F(18, 100)], [F(1)]),
        ("B", [F(5, 100), F(45, 100)], [F(1, 2)] * 2),
        ("B, worse tail", [F(5, 100), F(9, 10)], [F(1, 2)] * 2),
    ]:
        ei = expected_improvement(F(1, 5), losses, masses)
        mean = sum(a * b for a, b in zip(losses, masses))
        print(f"EI {name}: {ei}, mean loss {mean}")
    # A fixed worked table of l and g masses, not fitted to any history.
    l = [F(2, 5), F(1, 5), F(2, 5)]
    g = [F(1, 10), F(2, 5), F(1, 2)]
    p = [F(1, 4) * a + F(3, 4) * b for a, b in zip(l, g)]
    print("[worked table, gamma 1/4]")
    print("      " + "".join(f"{s:>7}" for s in SUPPORT))
    row("l", l)
    row("g", g)
    row("p", p)
    row("l/p", [a / b for a, b in zip(l, p)])


if __name__ == "__main__":
    main()
