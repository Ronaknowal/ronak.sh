"""Carry the base point beside its tangent, then run the reverse pass for a shared parameter."""
from fractions import Fraction as Q


def tangent(function, derivative, point, direction):
    """The tangent map T f(x, v) = (f(x), f'(x) v)."""
    return function(point), derivative(point) * direction


f, df = lambda x: x + 1, lambda x: Q(1)
g, dg = lambda y: y * y, lambda y: 2 * y
y, dy = tangent(f, df, Q(0), Q(1))
z, dz = tangent(g, dg, y, dy)
print("after f (point, tangent):", y, dy)
print("after g (point, tangent):", z, dz)
print("wrong: g' evaluated at the input 0 gives", df(Q(0)) * dg(Q(0)))

# A parameter used twice: prediction = w (w x + b), loss = (prediction - target)^2 / 2.
w, x, b, target = Q(2), Q(3), Q(1), Q(10)
hidden = w * x + b
prediction = w * hidden
prediction_bar = prediction - target      # dL/dprediction
hidden_bar = w * prediction_bar           # dL/dhidden
outer_use = hidden * prediction_bar       # contribution through the outer w
inner_use = x * hidden_bar                # contribution through the inner w
w_bar, b_bar = outer_use + inner_use, hidden_bar
assert w_bar == (prediction - target) * (2 * w * x + b)
print("prediction and loss:", prediction, (prediction - target) ** 2 / 2)
print("dL/dw = outer", outer_use, "+ inner", inner_use, "=", w_bar, " dL/db =", b_bar)

step = Q(1, 100)
new_w, new_b = w - step * w_bar, b - step * b_bar
new_prediction = new_w * (new_w * x + new_b)
print("after one step of size 1/100: w =", new_w, " b =", new_b, " loss =", (new_prediction - target) ** 2 / 2)
