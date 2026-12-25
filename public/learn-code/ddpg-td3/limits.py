"""Actions with limits: how long is the way back from the edge? And two kinds of noise."""
import numpy as np


def way_back(u, rule, step=0.1, until=0.5):
    """Critic slope -a (it prefers a = 0). Updates until |a| <= until, limit 1."""
    a, n = np.tanh(u), 0
    while abs(a) > until:
        slope = -a
        if rule == "tanh":
            u += step * slope * (1 - np.tanh(u) ** 2)
            a = np.tanh(u)
        else:                                    # inverted slope: shrink it by the room that is left
            a += step * slope * ((a + 1) / 2 if slope < 0 else (1 - a) / 2)
        n += 1
    return n


def spread_after(steps, link):
    """A free unit mass pushed by noise of spread 1; neighbouring pushes have correlation `link`."""
    together = float(link) ** np.abs(np.subtract.outer(np.arange(steps), np.arange(steps)))
    ones = np.ones(steps)
    return np.sqrt(ones @ together @ ones)


if __name__ == "__main__":
    print("u     tanh(u)   slope that is left")
    for u in (0, 1, 2, 3, 5):
        print(f"{u}  {np.tanh(u):9.5f}  {1 - np.tanh(u) ** 2:9.5f}")
    print("\nupdates until |a| is at most 0.5")
    print("start u      1    2    3      4")
    for rule in ("tanh", "inverted"):
        print(f"{rule:9s}" + " ".join(f"{way_back(u, rule):5,d}" for u in (1.0, 2.0, 3.0, 4.0)))
    print("\nspread of the speed after 20 pushes of spread 1")
    print(f"  independent {spread_after(20, 0.0):.1f}   correlation 0.85 between neighbours {spread_after(20, 0.85):.1f}")
