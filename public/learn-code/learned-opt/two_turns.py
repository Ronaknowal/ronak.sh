"""Two turns of one pin, by hand: the score, its slopes in the rule's numbers p and q, and a check by small changes."""


def unroll(p, q, sharp=1.0, error=1.0):
    slope0 = sharp * error                          # what the tuner hears first
    e1 = error - p * slope0                         # first turn; nothing was heard before
    slope1 = sharp * e1
    e2 = e1 - p * slope1 - q * slope0               # second turn also uses the slope before
    return e1, e2, sharp * e2 * e2 / 2


p, q = .5, .1
e1, e2, score = unroll(p, q)
print(f"errors 1, {e1:g}, {e2:.2f}; score {score:.5f}")

d_e1 = -1.0                                         # a larger p makes the first turn larger
d_e2 = (1 - p) * d_e1 - e1                          # through the first error, and directly
print(f"slope in p {e2 * d_e2:.3f}, in q {e2 * -1.0:.3f}")
print(f"slope in p without the dashed arrow {e2 * (d_e1 - e1):.3f}")

tiny = 1e-5
print(f"check by small changes: p {(unroll(p + tiny, q)[2] - unroll(p - tiny, q)[2]) / 2 / tiny:.3f}, q {(unroll(p, q + tiny)[2] - unroll(p, q - tiny)[2]) / 2 / tiny:.3f}")

# Score both turns, but hold the state between them (windows of one turn).
whole = e1 * d_e1 + e2 * d_e2
held = e1 * d_e1 + e2 * -e1
print(f"both turns scored: whole unroll {whole:.3f}, cut in two windows {held:.3f}")
