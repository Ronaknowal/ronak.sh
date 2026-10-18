"""Image is left adjoint to preimage: check it, and see the unit and counit change things."""
from itertools import combinations
import sys

sys.stdout.reconfigure(encoding="utf-8")  # print symbols such as ∘ and ⊆ on any console


SOURCE = ("a", "b", "c", "d")
TARGET = (0, 1, 2, 3)
f = {"a": 0, "b": 1, "c": 1, "d": 2}   # b and c share an output; 3 has no source


def subsets(values):
    return [frozenset(group) for size in range(len(values) + 1) for group in combinations(values, size)]


def image(S):
    return frozenset(f[x] for x in S)


def preimage(U):
    return frozenset(x for x in SOURCE if f[x] in U)


def forall(S):
    """Targets every one of whose sources lies in S (vacuously true when there are none)."""
    return frozenset(y for y in TARGET if all(x in S for x in SOURCE if f[x] == y))


pairs = [(S, U) for S in subsets(SOURCE) for U in subsets(TARGET)]
print("f(S) ⊆ U  ⇔  S ⊆ f⁻¹(U) on all", len(pairs), "pairs:",
      all((image(S) <= U) == (S <= preimage(U)) for S, U in pairs))
print("unit, S = {b}:  f⁻¹(f(S)) =", sorted(preimage(image({"b"}))))
print("counit, U = {1, 3}:  f(f⁻¹(U)) =", sorted(image(preimage({1, 3}))))
print("triangle identities: f(f⁻¹(f(S))) = f(S) for all S:",
      all(image(preimage(image(S))) == image(S) for S in subsets(SOURCE)),
      " f⁻¹(f(f⁻¹(U))) = f⁻¹(U) for all U:",
      all(preimage(image(preimage(U))) == preimage(U) for U in subsets(TARGET)))
print("image of {b} ∩ {c}:", sorted(image({"b"} & {"c"})), " but f({b}) ∩ f({c}) =", sorted(image({"b"}) & image({"c"})))
print("preimage ⊣ ∀_f on all pairs:", all((preimage(U) <= S) == (U <= forall(S)) for S, U in pairs),
      " ∀_f({a, b}) =", sorted(forall({"a", "b"})))
