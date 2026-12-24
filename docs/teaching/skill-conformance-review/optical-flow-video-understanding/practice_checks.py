"""Recomputes the practice answers of the optical flow lesson."""
import numpy as np

S = np.array([[6, 0], [0, 3], [3, 3]], float)
G = S.T @ S
print("1", G.tolist(), np.linalg.det(G).round(3), np.linalg.eigh(G))
for It in ([6, -1.5, 1.5], [6, -1.5, 4.5]):
    h = -S.T @ np.array(It)
    print("  h", h, "flow", np.linalg.solve(G, h).round(3))
for name, M in dict(A=[[3, 1], [1, 2]], B=[[900, -850], [-850, 820]], C=[[400, -60], [-60, 350]]).items():
    w, V = np.linalg.eigh(np.array(M, float))
    print("2", name, w.round(1), "weak direction", V[:, 0].round(2), "strong", V[:, 1].round(2))
noise = np.random.default_rng(0).normal(0, 2, (1000, 1000))
print("  noise-only slope variance", (((noise[:, 2:] - noise[:, :-2]) / 2) ** 2).mean().round(3))
print("3", 2.5 * 6, [15 / 2 ** k for k in range(4)])
print("4", 0.02 * 15)
bars = np.tile((np.arange(80) % 8 < 3) * 100.0, (20, 1))
print("5 fence equal after 8 px:", np.array_equal(bars[:, 16:-16], np.roll(bars, 8, 1)[:, 16:-16]))
for est in (5, 12):
    c = 20 + est
    for q in (1, 2, 4):
        m = (c + 0.5) / q - 0.5
        print("6 estimate", est, "copy 1/%d" % q, "centre", m, "reads", m - 3, m + 3, "= cells", *(q * (x + 0.5) - 0.5 for x in (m - 3, m + 3)), "sees 34:", abs((34.5) / q - 0.5 - m) <= 3)
