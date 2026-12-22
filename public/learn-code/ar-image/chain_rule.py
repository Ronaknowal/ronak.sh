"""The chain rule on pictures of 2 x 2 pixels, in two reading orders, and what happens with no order.

Pixels are named   a b      The made-up world holds four pictures:
                   c d      left stroke 0.4, right stroke 0.3, top stroke 0.1, blank 0.2.
"""
import itertools
import math

world = {(1, 0, 1, 0): 0.4, (0, 1, 0, 1): 0.3, (1, 1, 0, 0): 0.1, (0, 0, 0, 0): 0.2}
images = list(itertools.product([0, 1], repeat=4))
names = "abcd"


def prob(known):
    """P(the pixels in known have these values), a sum over the pictures that agree."""
    return sum(p for image, p in world.items() if all(image[i] == v for i, v in known.items()))


def conditional(i, value, given):
    below = prob(given)
    return prob({**given, i: value}) / below if below else 0.0


def factors(image, order, memory):
    """One factor per pixel; memory is how many of the pixels just before it a pixel may see."""
    out = []
    for t, i in enumerate(order):
        given = {j: image[j] for j in order[max(0, t - memory):t]}
        out.append((i, given, conditional(i, image[i], given)))
    return out


print("1. One picture, the left stroke, in two orders")
left = (1, 0, 1, 0)
for title, order in (("row by row", (0, 1, 2, 3)), ("column by column", (0, 2, 1, 3))):
    parts = factors(left, order, 3)
    text = "  ".join(f"P({names[i]}={left[i]}" + ("|" + ",".join(f"{names[j]}={v}" for j, v in g.items()) if g else "") + f")={p:.2f}" for i, g, p in parts)
    print(f"  {title:17s} {text}   product {math.prod(p for *_, p in parts):.2f}")

print("\n2. All 16 pictures, when a pixel may see only the one written just before it")
print(f"  {'order':17s} sum over pictures   average cost in bits")
entropy = -sum(p * math.log2(p) for p in world.values())
for title, order in (("row by row", (0, 1, 2, 3)), ("column by column", (0, 2, 1, 3))):
    for memory in (3, 1):
        total = sum(math.prod(p for *_, p in factors(x, order, memory)) for x in images)
        cost = -sum(p * math.log2(math.prod(q for *_, q in factors(x, order, memory))) for x, p in world.items())
        print(f"  {title:17s} {total:.3f}               {cost:.3f}   ({'everything before' if memory == 3 else 'only the last pixel'})")
print(f"  entropy of the world                  {entropy:.3f}")

print("\n3. No order: two pixels that agree 90% of the time, each predicted from the other")
agree = {(0, 0): 0.45, (1, 1): 0.45, (0, 1): 0.05, (1, 0): 0.05}
scores = {}
for x, y in agree:
    x_given_y = agree[x, y] / (agree[0, y] + agree[1, y])
    y_given_x = agree[x, y] / (agree[x, 0] + agree[x, 1])
    scores[x, y] = x_given_y * y_given_x
    print(f"  picture {x}{y}: P(x|y) P(y|x) = {x_given_y:.2f} x {y_given_x:.2f} = {scores[x, y]:.2f}   true {agree[x, y]:.2f}")
print(f"  the four products add up to {sum(scores.values()):.2f}")

print("\n4. Temperature 0.5: step by step, or on whole pictures?")
first = {0: 0.6, 1: 0.4}                                        # pixel a; then pixel b has three levels
second = {0: [1 / 3, 1 / 3, 1 / 3], 1: [1.0, 0.0, 0.0]}


def cool(weights, t):
    powered = [w ** (1 / t) if w else 0.0 for w in weights]
    return [w / sum(powered) for w in powered]


pictures = [(a, b) for a in (0, 1) for b in range(3) if second[a][b]]
true = [first[a] * second[a][b] for a, b in pictures]
a_cool = cool([first[0], first[1]], 0.5)
steps = [a_cool[a] * cool(second[a], 0.5)[b] for a, b in pictures]
whole = cool(true, 0.5)
print("  picture (a, b)   model   cooled at each step   cooled as a whole")
for (a, b), p, q, r in zip(pictures, true, steps, whole):
    print(f"  ({a}, {b})           {p:.3f}   {q:.3f}                 {r:.3f}")
