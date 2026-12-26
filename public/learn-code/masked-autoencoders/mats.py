"""Woven mats under a lamp: drawn pictures whose parts are known exactly. NumPy only.

mat = lamp (smooth light) + weave (faint stripes, the later task) + grain (noise).
"""
import numpy as np

SIDE, PATCH = 32, 4
GRID = SIDE // PATCH                 # 8 patches along a side
N = GRID * GRID                      # 64 patches in a picture
LAMP, WEAVE, GRAIN = 0.3, 0.1, 0.1   # strength of the three parts
ANGLES = np.deg2rad([0, 45, 90, 135])
PERIODS = [5.0, 8.0]                 # pixels from one stripe to the next
yy, xx = np.mgrid[0:SIDE, 0:SIDE].astype(float)
u, v = (xx - 15.5) / 15.5, (yy - 15.5) / 15.5


def lamp_variance():
    """Exact, averaged over lamps and pixels: a slope in any direction plus one soft spot."""
    line = (np.arange(SIDE) - 15.5) / 15.5
    slope = (1 - 0.3**3) / (3 * 0.7) * (line**2).mean()
    place = (np.arange(20000) + 0.5) / 10000 - 1                       # where the spot can sit
    spot = np.exp(-4 * (line[:, None] - place) ** 2).mean() ** 2 / 3
    return LAMP**2 * (slope + spot)


# One fixed number turns brightness into units of the total spread. It stays the same without a lamp.
SCALE = np.sqrt(lamp_variance() + WEAVE**2 / 2 + GRAIN**2)


def make_mats(count, seed, lamp=LAMP, weave=WEAVE, grain=GRAIN):
    """Pictures and their parts. kind 0 to 7 is the weave; left says on which side the light rises.
    The same seed with another strength gives the same mats with that part stronger or weaker."""
    rng = np.random.default_rng(seed)
    pick = lambda low, high: rng.uniform(low, high, count)[:, None, None]
    kind = rng.integers(0, 8, count)
    angle = ANGLES[kind % 4][:, None, None]
    period = np.array(PERIODS)[kind // 4][:, None, None]
    stripes = np.sin(2 * np.pi / period * (np.cos(angle) * xx + np.sin(angle) * yy) + pick(0, 2 * np.pi))
    toward, slope = pick(0, 2 * np.pi), pick(0.3, 1)
    a, b, bright = pick(-1, 1), pick(-1, 1), pick(-1, 1)
    light = slope * (np.cos(toward) * u + np.sin(toward) * v) + bright * np.exp(-((u - a)**2 + (v - b)**2) / 0.5)
    noise = rng.standard_normal((count, SIDE, SIDE))
    parts = dict(lamp=(lamp * light).astype("f4"), weave=(weave * stripes).astype("f4"))
    return dict(x=(lamp * light + weave * stripes + grain * noise).astype("f4"), kind=kind,
                right=(np.cos(toward[:, 0, 0]) > 0).astype(int), **parts)


def patches(x):
    """(pictures, 32, 32) -> (pictures, 64 patches, 16 pixels), row by row."""
    return x.reshape(-1, GRID, PATCH, GRID, PATCH).swapaxes(2, 3).reshape(-1, N, PATCH * PATCH)


def even_out(p):
    """Give every patch the mean 0 and the spread 1 (1e-6 keeps a flat patch from dividing by 0)."""
    return (p - p.mean(-1, keepdims=True)) / np.sqrt(p.var(-1, ddof=1, keepdims=True) + 1e-6)


def frequency_sizes(x):
    """Hand-made rival: how strong every stripe pattern is, wherever its stripes begin."""
    return np.abs(np.fft.rfft2(x)).reshape(len(x), -1)


if __name__ == "__main__":
    m = make_mats(4000, 11)
    grain = m["x"] - m["lamp"] - m["weave"]
    exact = dict(lamp=lamp_variance(), weave=WEAVE**2 / 2, grain=GRAIN**2)
    total, win = sum(exact.values()), exact["lamp"] + exact["weave"]
    print("Average squared size of each part, whole picture")
    for name, part in dict(lamp=m["lamp"], weave=m["weave"], grain=grain).items():
        print(f"  {name:6s} exact {exact[name]:.5f}  measured on 4,000 mats {(part**2).mean():.5f}")
    print(f"  of what can be won: lamp {exact['lamp'] / win:.1%}, weave {exact['weave'] / win:.1%}")
    print(f"  share of the total left if a guess has the lamp only: {1 - exact['lamp'] / total:.3f}; "
          f"lamp and weave: {exact['grain'] / total:.3f}")
    inside = {k: ((patches(p) - patches(p).mean(-1, keepdims=True))**2).mean()
              for k, p in dict(lamp=m["lamp"], weave=m["weave"], grain=grain).items()}
    s = sum(inside.values())
    print("After taking away each patch's mean")
    print("  " + ", ".join(f"{k} {q:.5f} ({q / s:.1%})" for k, q in inside.items()))
    print(f"  of what can be won: weave {inside['weave'] / (inside['weave'] + inside['lamp']):.1%}")
    # Divided by the spread too: the best guess is an average over many draws of grain
    k, rng = 400, np.random.default_rng(3)
    asked = even_out(patches(m["x"][:k]))
    def best(base):
        return np.mean([even_out(patches(base[:k] + GRAIN * rng.standard_normal((k, SIDE, SIDE)))) for _ in range(200)], 0)
    left = [np.mean(asked**2), np.mean((asked - best(m["lamp"]))**2), np.mean((asked - best(m["lamp"] + m["weave"]))**2)]
    print("Evened-out patches: average squared miss of the best guess")
    print(f"  knowing nothing {left[0]:.3f}, the lamp {left[1]:.3f}, lamp and weave {left[2]:.3f}; "
          f"weave holds {(left[1] - left[2]) / (left[0] - left[2]):.1%} of what can be won")
