"""Seven puzzle pieces on a table: who changes the name of piece 5, and how?

Each piece is one number, how warm its colour is. Harbour's piece 2 and Meadow's piece 7 are named.
"""
import numpy as np

NAMED = np.array([2., 7.])                       # Harbour, Meadow


def renewed_averages(loose):
    """Name every loose piece after the nearer average, then compute the averages again."""
    centre, before = NAMED.copy(), None
    while True:
        gap = (loose[:, None] - centre) ** 2
        name = gap.argmin(1)
        yield name, gap, centre
        if before is not None and (name == before).all():
            return
        before = name
        centre = np.array([np.append(loose[name == n], NAMED[n]).mean() for n in (0, 1)])


def name_messages(loose, tau, rounds):
    """Every loose piece hears the names of all others; a near piece is heard more loudly.
    Descriptions stay as they are, and the named pieces keep their names."""
    x = np.concatenate([NAMED, loose])
    y = np.full((len(x), 2), .5)
    y[:2] = np.eye(2)
    closeness = -(x[:, None] - x) ** 2 / tau
    np.fill_diagonal(closeness, -np.inf)          # nobody hears itself
    a = np.exp(closeness)
    a /= a.sum(1, keepdims=True)
    for _ in range(rounds):
        y[2:] = a[2:] @ y
        yield a, y[2:, 0].copy()


if __name__ == "__main__":
    for title, loose in (("all five loose pieces", [3., 4., 5., 9., 10.]), ("without 9 and 10", [3., 4., 5.])):
        loose = np.array(loose)
        print(title)
        for i, (name, gap, centre) in enumerate(renewed_averages(loose)):
            print(f"  averages {centre.round(2)}  squared gaps of piece 5 {gap[2].round(2)}  names", " ".join("HM"[n] for n in name))
        for tau in (4, 8):
            rows = list(name_messages(loose, tau, 40))
            print(f"  names passed on, tau {tau}: Harbour's share for piece 5 in rounds 1, 2, 3, 40:",
                  " ".join(f"{rows[k][1][2]:.3f}" for k in (0, 1, 2, 39)))
    a, _ = next(name_messages(np.array([3., 4., 5., 9., 10.]), 4, 1))
    print("piece 5 hears H, M, 3, 4, 5, 9, 10 with shares", " ".join(f"{v:.3f}" for v in a[4]))
