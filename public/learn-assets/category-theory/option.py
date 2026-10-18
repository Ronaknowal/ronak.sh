"""Kleisli composition for Option: total functions whose result may be missing."""
from dataclasses import dataclass
from fractions import Fraction


@dataclass(frozen=True)
class Some:
    value: object


# None means failure. Some(None) is still a success whose payload happens to be None.
def unit(value):
    return Some(value)


def kleisli(after, before):
    """after after before, propagating failure: x -> None or after(payload)."""
    def composite(x):
        result = before(x)
        return None if result is None else after(result.value)
    return composite


def nonnegative(x):
    return Some(x) if x >= 0 else None


def reciprocal(x):
    return None if x == 0 else Some(Fraction(1, x))


def add_one(x):
    return Some(x + 1)


left = kleisli(add_one, kleisli(reciprocal, nonnegative))
right = kleisli(kleisli(add_one, reciprocal), nonnegative)
for x in (-1, 0, 3):
    assert left(x) == right(x)                                   # associativity at x
    assert kleisli(unit, nonnegative)(x) == nonnegative(x)       # right unit law
    assert kleisli(nonnegative, unit)(x) == nonnegative(x)       # left unit law
    print(x, "->", left(x))
print("Some(None) stays a success:", kleisli(unit, unit)(None))
