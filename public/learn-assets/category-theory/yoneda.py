"""Yoneda in a tiny category: finite sets 0, 1, 2 (as {}, {0}, {0,1}) and all functions."""
from itertools import product


def maps(source, target):
    """All functions from a source-element set to a target-element set, as tuples."""
    return tuple(product(range(target), repeat=source))


def compose(after, before):
    return tuple(after[i] for i in before)


A = B = 2
probes = {n: maps(n, A) for n in range(3)}    # Hom(n, A)
outputs = {n: maps(n, B) for n in range(3)}   # Hom(n, B)
# A candidate component at n is any function Hom(n, A) -> Hom(n, B).
components = {n: tuple(product(outputs[n], repeat=len(probes[n]))) for n in range(3)}
position = {n: {probe: i for i, probe in enumerate(probes[n])} for n in range(3)}


def is_natural(family):
    """theta_Y(u ∘ e) = theta_X(u) ∘ e for every probe u: X -> A and arrow e: Y -> X."""
    for X in range(3):
        for Y in range(3):
            for e in maps(Y, X):
                for u in probes[X]:
                    if family[Y][position[Y][compose(u, e)]] != compose(family[X][position[X][u]], e):
                        return False
    return True


candidates = compatible = 0
recovered = []
for family in product(*(components[n] for n in range(3))):
    candidates += 1
    if is_natural(family):
        compatible += 1
        k = family[A][position[A][tuple(range(A))]]          # theta_A(id_A)
        assert all(family[n][i] == compose(k, u) for n in range(3) for i, u in enumerate(probes[n]))
        recovered.append(k)
print("candidate families:", candidates)
print("natural families:", compatible)
print("recovered arrows A -> B:", sorted(recovered))
