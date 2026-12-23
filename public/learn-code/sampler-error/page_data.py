"""Save the starts and fine reference end points that the page's sampler lab compares with."""
import json
import numpy as np
from scipy.special import ndtri
from guidance_stiffness import guided
from net import load
from samplers import grid, heun
from two_bumps import cdf, quantile

if __name__ == "__main__":
    u = (np.arange(200) + 0.5) / 200
    start = 80.0 * ndtri(u)
    fine = lambda D: heun(D, start, grid("karras 7", 2048))[0]
    data = {"start": start, "truth": quantile(u, 0.0), "exact": quantile(cdf(start, 80.0), 0.0),
            "network": fine(load("silu-0")), "guided": fine(guided(7.5))}
    with open("lab-reference.json", "w") as f:
        json.dump({k: [round(float(x), 7) for x in v] for k, v in data.items()}, f, separators=(",", ":"))
    print({k: len(v) for k, v in data.items()})
