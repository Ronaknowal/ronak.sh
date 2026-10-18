"""Compose functions, regroup the composite, and compare it with the swapped order."""
import sys

sys.stdout.reconfigure(encoding="utf-8")  # print symbols such as ∘ and ⊆ on any console


def compose(g, f):
    """Return g after f: the function x -> g(f(x))."""
    return lambda x: g(f(x))


def identity(x):
    return x


f = lambda x: x + 1   # f: Z -> Z
g = lambda x: 2 * x   # g: Z -> Z
h = lambda x: x - 3   # h: Z -> Z

# Two parenthesizations of the same path f, then g, then h.
left = compose(h, compose(g, f))
right = compose(compose(h, g), f)
print("h∘(g∘f) at 4:", left(4), " (h∘g)∘f at 4:", right(4))

# Pointwise equality on a range of inputs is evidence, not a proof:
# the proof is that both sides return h(g(f(x))) for every x.
print("agree on -50..50:", all(left(x) == right(x) for x in range(-50, 51)))

# Regrouping is safe; swapping is a different function.
print("g∘f at 4:", compose(g, f)(4), " f∘g at 4:", compose(f, g)(4))

# Identity laws on both sides.
print("f∘id at 4:", compose(f, identity)(4), " id∘f at 4:", compose(identity, f)(4))

# Python compares function objects by identity, not by their values.
print("left == right as Python objects:", left == right)
