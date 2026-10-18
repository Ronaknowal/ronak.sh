"""Follow a cycle through the inclusion of the edge triangle into the filled triangle (over F2)."""
from itertools import combinations
import sys

sys.stdout.reconfigure(encoding="utf-8")  # print symbols such as ∘ and ⊆ on any console


def boundary(chain):
    """Mod-2 boundary of a set of simplices (each simplex a sorted vertex tuple)."""
    result = set()
    for simplex in chain:
        if len(simplex) > 1:
            result.symmetric_difference_update(combinations(simplex, len(simplex) - 1))
    return frozenset(result)


def span(chains):
    """Every F2 combination (symmetric difference) of the given chains."""
    values = {frozenset()}
    for chain in chains:
        values |= {value.symmetric_difference(chain) for value in tuple(values)}
    return values


def first_homology(edges, faces):
    cycles = {c for c in span([frozenset([e]) for e in edges]) if not boundary(c)}
    boundaries = span([boundary([face]) for face in faces])
    assert boundaries <= cycles, "every boundary must be a cycle"
    classes = {frozenset(c.symmetric_difference(b) for b in boundaries) for c in cycles}
    return cycles, boundaries, classes


edges = [(0, 1), (0, 2), (1, 2)]
cycle = frozenset(edges)
K = first_homology(edges, [])            # K: edges only
L = first_homology(edges, [(0, 1, 2)])   # L: the same edges plus the face
print("H1(K) has", len(K[2]), "classes (dimension 1 over F2)")
print("H1(L) has", len(L[2]), "class (dimension 0 over F2)")
print("the K-cycle is a boundary in L:", cycle in L[1])
print("boundary of the face:", sorted(boundary([(0, 1, 2)])))
print("boundary twice:", sorted(boundary(boundary([(0, 1, 2)]))))

# The inclusion K -> L sends every chain of K to the same chain, now read in L.
# Its square with the boundary must commute, and it then acts on classes.
include = lambda chain: chain
k_chains = span([frozenset([e]) for e in edges])
print("∂∘c = c∘∂ on all", len(k_chains), "edge chains of K:",
      all(boundary(include(c)) == include(boundary(c)) for c in k_chains))
print("the induced H1 map sends the K-cycle class to 0 in L:", include(cycle) in L[1])
