"""Solution of practice 6: four cases with a known answer, before and after the repair."""
import numpy as np
from broken_ray import render as broken


def repaired(length, density, grey, back):
    stops = 1 - np.exp(-np.asarray(density, float) * length)
    arrives = np.cumprod(np.r_[1, 1 - stops])            # the first piece gets all the light
    return (arrives[:-1] * stops * grey).sum() + arrives[-1] * back


one = np.ones(1)
cases = {"empty ray, background 0.9": ((one, [0], .3 * one, .9), .9),
         "solid wall of grey 0.3": ((one, [1e6], .3 * one, .9), .3),
         "fog as grey as the background": ((np.ones(3), [.3, .1, .6], .9 * np.ones(3), .9), .9),
         "one even piece, cut in two": ((np.array([.5, .5]), [.8, .8], np.array([.3, .3]), .9), repaired(one, [.8], .3 * one, .9))}
print(f"{'case':32s} expected  broken  repaired")
for name, (values, expected) in cases.items():
    print(f"{name:32s} {expected:8.3f} {broken(*values):7.3f} {repaired(*values):9.3f}")
