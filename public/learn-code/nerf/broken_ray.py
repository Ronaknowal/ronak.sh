"""Practice 6. This renderer has one fault. Find it with cases whose answer you know in advance."""
import numpy as np


def render(length, density, grey, back):
    stops = 1 - np.exp(-np.asarray(density, float) * length)
    arrives = np.cumprod(1 - stops)
    weight = arrives * stops
    return (weight * grey).sum() + arrives[-1] * back


if __name__ == "__main__":
    print("a hazy ray:", round(render(np.array([1., 1., 1.]), [.3, .1, .6], np.array([.4, .7, .2]), .9), 3))
