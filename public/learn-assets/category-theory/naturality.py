"""Test candidate list transformations against the naturality square."""
from itertools import product


def routes(values, mapping, operation):
    """Return (convert then translate, translate then convert) for one list and one map."""
    convert_first = [mapping[x] for x in operation(values)]
    translate_first = operation([mapping[x] for x in values])
    return convert_first, translate_first


flip = (2, 1, 0)   # the element map 0->2, 1->1, 2->0
reverse = lambda xs: list(reversed(xs))
for name, operation in (("reverse", reverse), ("sort", sorted)):
    a, b = routes([2, 0, 1], flip, operation)
    print(f"{name:7s} on [2, 0, 1]: {a} vs {b} agree: {a == b}")

# Finite evidence: every function on {0,1,2} and every list of length <= 3.
maps = list(product(range(3), repeat=3))
lists = [list(t) for n in range(4) for t in product(range(3), repeat=n)]
cases = [(m, xs) for m in maps for xs in lists]
for name, operation in (("reverse", reverse), ("sort", sorted)):
    failures = sum(a != b for a, b in (routes(xs, m, operation) for m, xs in cases))
    print(f"{name:7s} fails on {failures} of {len(cases)} cases")

# Length is natural into a constant functor: mapping never changes the length.
print("length natural on all cases:", all(len([m[x] for x in xs]) == len(xs) for m, xs in cases))

# With the element map fixed at flip, sort passes exactly on these lists:
passing = [xs for xs in lists if routes(xs, flip, sorted)[0] == routes(xs, flip, sorted)[1]]
print("sort passes with flip on", len(passing), "of", len(lists), "lists, each with at most one distinct value:",
      all(len(set(xs)) <= 1 for xs in passing))
