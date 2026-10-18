"""Reverse-mode differentiation as composition of lenses (forward map, backward map)."""
from dataclasses import dataclass
from typing import Callable


@dataclass(frozen=True)
class Lens:
    forward: Callable   # x -> f(x)
    backward: Callable  # (x, cotangent at f(x)) -> cotangent at x


def then(first, second):
    """first, then second.  The backward pass reads the forward value first.forward(x)."""
    return Lens(
        forward=lambda x: second.forward(first.forward(x)),
        backward=lambda x, q: first.backward(x, second.backward(first.forward(x), q)),
    )


def reverse_derivative(function, derivative):
    """The lens of a smooth scalar map: backward multiplies by the derivative at the saved point."""
    return Lens(function, lambda x, q: derivative(x) * q)


square = reverse_derivative(lambda x: x * x, lambda x: 2 * x)
cube = reverse_derivative(lambda y: y ** 3, lambda y: 3 * y * y)
composite = then(square, cube)
print("forward at x = 1:", composite.forward(1))
print("backward at x = 1 with q = 1:", composite.backward(1, 1))
print("direct derivative of x^6 at 1:", 6 * 1 ** 5)

# Copying a value has addition as its reverse derivative: fan-out contributions add.
copy = Lens(lambda x: (x, x), lambda x, q: q[0] + q[1])
print("reverse of copy at q = (28, 24):", copy.backward(2, (28, 24)))
