"""One ray through fog, by hand: the chance to stop, the light that arrives, the pixel, two distances."""
import numpy as np

length = np.array([1.0, 0.5, 0.5, 1.0])      # units; the ray meets the first piece at distance 1
density = np.array([0.2, 0.0, 2.0, 6.0])     # per unit: mist, gap, post, wall
grey = np.array([0.9, 0.0, 0.8, 0.2])        # the gap's grey level is never used
BACK = 0.92


def along_ray(length, density, grey, start=1.0):
    stops = 1 - np.exp(-density * length)                     # share of the arriving light that stops here
    arrives = np.cumprod(np.r_[1, 1 - stops])                 # share that gets this far
    weight = arrives[:-1] * stops
    centre = start + np.cumsum(length) - length / 2
    pixel = (weight * grey).sum() + arrives[-1] * BACK
    return stops, arrives, weight, pixel, (weight * centre).sum() / weight.sum()


stops, arrives, weight, pixel, mean = along_ray(length, density, grey)
print("piece   stops   arrives  weight")
for name, *row in zip(["mist", "gap", "post", "wall"], stops, arrives, weight):
    print(f"{name:5s}  {row[0]:.4f}  {row[1]:.4f}  {row[2]:.4f}")
print(f"left for the background {arrives[-1]:.4f}; pixel {pixel:.3f}; mean distance from piece centres {mean:.3f}")

print("\neach piece cut into equal parts")
for cuts in (1, 2, 10, 1000):
    parts = [np.repeat(v, cuts) for v in (length / cuts, density, grey)]
    _, arrives, weight, pixel, mean = along_ray(*parts)
    edge = 1 + np.cumsum(parts[0])
    print(f"{cuts:5d} parts: pixel {pixel:.5f}, mean distance {mean:.3f}, half of the stopped light by {edge[np.searchsorted(np.cumsum(weight), weight.sum() / 2)]:.3f}")

print("\na thin post, density 8 exp(-((r - 2.6)/0.08)^2), asked at the centre of each step from 1 to 4")
print(f"exact share stopped {1 - np.exp(-8 * .08 * np.sqrt(np.pi)):.3f}")
for steps in (4, 8, 16, 32, 64):
    step = 3 / steps
    r = 1 + (np.arange(steps) + .5) * step
    print(f"{steps:3d} steps: {1 - np.exp(-(8 * np.exp(-((r - 2.6) / .08) ** 2) * step).sum()):.3f}")

print("\na second look: eight places shared out by the four weights")
share = along_ray(length, density, grey)[2]
share = share / share.sum()
edges = np.r_[1, 1 + np.cumsum(length)]
print("shares", share.round(3), " places", np.interp((np.arange(8) + .5) / 8, np.r_[0, np.cumsum(share)], edges).round(2))

print("\nwhich way to push the post's density, if the photograph says 0.5")
h = 1e-5
up, down = (along_ray(length, density + np.array([0, 0, v, 0]), grey)[3] for v in (h, -h))
print(f"pixel changes by {(up - down) / (2 * h):.4f} per unit of density; squared error by {((up - .5) ** 2 - (down - .5) ** 2) / (2 * h):.4f}")
