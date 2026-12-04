"""Paid losses, deterministic elimination and Hyperband rounds."""

from math import ceil, floor, isfinite
from fractions import Fraction as F
from dataclasses import dataclass


def validate_schedule(losses, budgets, factor):
    """Input contract for tournament."""
    if type(factor) is not int or factor <= 1:
        raise ValueError("Need an integer factor > 1.")
    if not budgets or any(
        type(r) is not int or r <= 0 for r in budgets
    ):
        raise ValueError("Resource levels must be positive integers.")
    if any(a >= b for a, b in zip(budgets, budgets[1:])):
        raise ValueError("Resource levels must increase.")
    if not losses:
        raise ValueError("Need at least one candidate.")


def tournament(losses, budgets, factor=3):
    validate_schedule(losses, budgets, factor)
    order = list(losses)
    ordinal = {name: i for i, name in enumerate(order)}
    alive, ledger = order[:], []
    for round_id, resource in enumerate(budgets):
        paid = []
        for candidate in alive:
            value = losses[candidate].get(resource)
            if value is None or not isfinite(value):
                raise ValueError(
                    "Every paid observation must be finite."
                )
            paid.append((candidate, losses[candidate][resource]))
        ranked = sorted(
            alive,
            key=lambda name: (losses[name][resource], ordinal[name]),
        )
        keep = (
            1
            if round_id == len(budgets) - 1
            else ceil(len(alive) / factor)
        )
        survivors = ranked[:keep]
        ledger.append(
            {
                "resource": resource, "paid": paid,
                "survivors": survivors,
                "fresh_cost": len(alive) * resource,
                "continuation_cost_if_real": len(alive)
                * (
                    resource
                    - (budgets[round_id - 1] if round_id else 0)
                ),
            }
        )
        alive = survivors
    return ledger


def hyperband_brackets(maximum=9, factor=3):
    if (
        type(maximum) is not int
        or maximum < 1
        or type(factor) is not int
        or factor <= 1
    ):
        raise ValueError("Need integer R >= 1 and integer factor > 1.")
    smax = 0
    while factor ** (smax + 1) <= maximum:
        smax += 1
    allowance = (smax + 1) * maximum
    brackets = []
    for s in range(smax, -1, -1):
        n = ceil(F(allowance, maximum) * F(factor**s, s + 1))
        start_resource = F(maximum, factor**s)
        rounds = [
            (floor(F(n, factor**i)), start_resource * factor**i)
            for i in range(s + 1)
        ]
        fresh = sum(count * resource for count, resource in rounds)
        continued = sum(
            count * (resource - (rounds[i - 1][1] if i else 0))
            for i, (count, resource) in enumerate(rounds)
        )
        brackets.append(
            {
                "s": s, "n": n, "r": start_resource, "rounds": rounds,
                "fresh": fresh, "continuation_if_real": continued,
            }
        )
    return smax, allowance, brackets


@dataclass
class RunningMean:
    """A real resumable state: running sum and count over a stream."""

    total: float = 0.0
    count: int = 0

    def extend(self, values, budget):
        if type(budget) is not int or not self.count <= budget <= len(
            values
        ):
            raise ValueError("A budget cannot undo consumed values.")
        new = values[self.count : budget]
        if not all(isfinite(value) for value in new):
            raise ValueError("Observed stream values must be finite.")
        self.total += sum(new)
        self.count = budget
        return len(new), self.total / self.count if self.count else None


def show_ledger(ledger):
    for row in ledger:
        paid = [f"{name} {loss:.2f}" for name, loss in row["paid"]]
        print(f"  resource {row['resource']}: paid")
        for start in range(0, len(paid), 5):
            print("    " + ", ".join(paid[start : start + 5]))
        print(
            f"    keep {row['survivors']}; fresh {row['fresh_cost']},"
            f" resumed {row['continuation_cost_if_real']}"
        )


def main():
    budgets = [10, 30, 90]
    trajectories = {
        "A": [0.30, 0.25, 0.24], "B": [0.40, 0.20, 0.10],
        "C": [0.35, 0.22, 0.18], "D": [0.45, 0.30, 0.25],
        "E": [0.50, 0.40, 0.30], "F": [0.55, 0.45, 0.35],
        "G": [0.60, 0.50, 0.40], "H": [0.65, 0.55, 0.45],
        "I": [0.70, 0.60, 0.50],
    }
    losses = {
        name: dict(zip(budgets, values))
        for name, values in trajectories.items()
    }
    ledger = tournament(losses, budgets)
    print("nine candidates, factor 3:")
    show_ledger(ledger)
    fresh = sum(row["fresh_cost"] for row in ledger)
    resumed = sum(row["continuation_cost_if_real"] for row in ledger)
    full = len(losses) * budgets[-1]
    print(
        f"  totals: fresh {fresh}, resumed {resumed}, all at 90: {full}"
    )
    pair = {name: losses[name] for name in ["A", "B"]}
    print("slow starter, factor 2:")
    show_ledger(tournament(pair, budgets, factor=2))
    later = [f"{r}: {losses['B'][r]:.2f}" for r in budgets[1:]]
    print("  never paid, hindsight only: B at", ", ".join(later))
    for maximum in [9, 27]:
        smax, allowance, brackets = hyperband_brackets(maximum)
        print(
            f"Hyperband R={maximum}, eta=3: s_max {smax}, B {allowance}"
        )
        for row in brackets:
            rounds = " ".join(f"({n},{r})" for n, r in row["rounds"])
            print(
                f"  s={row['s']}: {rounds} fresh {row['fresh']},"
                f" resumed {row['continuation_if_real']}"
            )
        fresh = sum(row["fresh"] for row in brackets)
        resumed = sum(row["continuation_if_real"] for row in brackets)
        print(f"  totals: fresh {fresh}, resumed {resumed}")
    state = RunningMean()
    values = [1.0, 3.0, 2.0, 6.0, 4.0, 2.0, 5.0, 1.0, 3.0]
    for budget in [1, 3, 9]:
        increment, mean = state.extend(values, budget)
        fresh_mean = sum(values[:budget]) / budget
        print(
            f"extend to {budget}: {increment} new values, sum"
            f" {state.total}, mean {mean}, fresh mean {fresh_mean}"
        )


if __name__ == "__main__":
    main()
