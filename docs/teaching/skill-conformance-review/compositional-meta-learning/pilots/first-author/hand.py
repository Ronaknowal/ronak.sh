import numpy as np, itertools, math, time
from world import reachable
a, b = np.array([3, 5, 8]), np.array([2, 4, 7])
for name, g in (('one crew', a[:, None] + b), ('two crews', np.maximum(a[:, None], b))):
    print(name); print(g)
    print('  musical->circus: true', g[2, 2], ' corners via farce/monologue', g[2, 0] + g[0, 2] - g[0, 0], ' via ghost/court', g[2, 1] + g[1, 2] - g[1, 1],
          ' memory (cells sharing a piece)', np.mean([g[2, 0], g[2, 1], g[0, 2], g[1, 2]]), ' corner test on seen cells', g[0, 0] + g[1, 1], g[0, 1] + g[1, 0])
def ls(g, m):
    X = np.array([[i == r for r in range(3)] + [j == c for c in range(3)] for i in range(3) for j in range(3)], float); s = m.ravel()
    return (X @ np.linalg.lstsq(X[s], g.ravel()[s], rcond=None)[0]).reshape(3, 3)
g = (a[:, None] + b).astype(float); m = np.ones((3, 3), bool); m[2, 2] = False
g[1, 2] = 8; print('ghost->circus keeps the curtain: 8 instead of 12; least squares, all cells'); print(np.round(ls(g, m), 2))
m2 = m.copy(); m2[1, 2] = False; print('odd cell set aside'); print(np.round(ls(g, m2), 2)); print('routes', g[2, 0] + g[0, 2] - g[0, 0], g[2, 0] + g[1, 2] - g[1, 0])
M = ((np.arange(65536)[:, None] >> np.arange(16)) & 1).reshape(-1, 4, 4).astype(bool); k = M.sum((1, 2)); R = np.concatenate([reachable(M[i:i + 8192]) for i in range(0, 65536, 8192)])
print('seen cells: grids, share of grids with every cell fixed, share of asked cells fixed; and sum error without noise')
for s in range(4, 16):
    q = k == s; print(s, q.sum(), round(R[q].all((1, 2)).mean(), 3), round(R[q][~M[q]].mean(), 3))
print('spanning trees of 4 x 4:', 4 ** 3 * 4 ** 3, 'of', math.comb(16, 7)); print('parts and combinations: 4x4', 7, 16, ' 10x10', 19, 100, ' 100x100', 199, 10000)
print('s', time.process_time())
