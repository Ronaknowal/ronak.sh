"""Payments added to the real reward, and what they do to the best behaviour. Exact."""
import numpy as np
from house import GAMMA, NEXT, RING, S, best_values, distances, walk


def shaping(phi, gamma=GAMMA):
    """gamma Phi(next) - Phi(now), with Phi = 0 on arrival at the ring."""
    return gamma * np.where(NEXT == RING, 0, phi[NEXT]) - phi[:, None]


def hall(door, gamma=GAMMA):
    """Street door (ends, 0), three places, ring (ends, 1). `door` is the score kept at the door. Values of going out and of the ring."""
    v = np.zeros(5)
    for _ in range(2000):
        ahead = [door, *v[1:4], 0]
        v[1:4] = [max((t == 4) + gamma * ahead[t] for t in (s - 1, s, s + 1)) for s in (1, 2, 3)]
    out, ring = gamma * door, gamma ** 2
    assert np.isclose(v[1], max(out, ring))
    return out, ring


if __name__ == "__main__":
    g, d = GAMMA, distances()
    nearer = (d[NEXT] < d[:, None]) * 1.0
    print("A payment c_near for every step that brings the robot nearer")
    print(f"  pacing wins above (1 - g^2) / (g^2 + g - 1) = {(1 - g * g) / (g * g + g - 1):.4f}")
    for c_near in (0, 0.05, 0.10, 0.114, 0.115, 0.20):
        q, _ = best_values(c_near * nearer)
        path, reached = walk(q)
        print(f"  c_near {c_near:5.3f}: " + (f"reaches the ring in {len(path) - 1} steps" if reached
                                             else f"never takes the ring, ends pacing {path[-2]} - {path[-1]}"))

    q, v = best_values()
    phi = np.random.default_rng(0).normal(size=S) * 3
    q_shaped, _ = best_values(shaping(phi))
    rest = np.arange(S) != RING
    print("A random score for every cell, spread 3")
    print(f"  largest difference between q with shaping and q - Phi: {np.abs(q_shaped - (q - phi[:, None]))[rest].max():.0e}")
    best = ((NEXT == RING) + shaping(v))[rest].max(1)
    print(f"With the best values as the score, the best shaped reward of a cell is {best.min():.3f} at least and {best.max():.3f} at most")

    print("The hall, from the place beside the street door")
    for door in (0, 0.5, 0.9, 1.0, 2.0):
        out, ring = hall(door)
        print(f"  score kept at the door {door:3.1f}: out {out:.4f}, ring {ring:.4f} -> {'ring' if ring > out else 'out of the door'}")
