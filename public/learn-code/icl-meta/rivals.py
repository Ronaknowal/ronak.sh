"""python rivals.py   (NumPy, seconds)  three rules without training on the towns 31 to 40: copy, book, copy or book.
The limit for "similar enough" is chosen on town 21."""
import json, os, sys, numpy as np
D, L, N, R = 32, 8, 8, .5; HERE = os.path.dirname(os.path.abspath(__file__))
def unit(v): return v / np.linalg.norm(v, axis=-1, keepdims=True)
def town(seed, C=4096):
    g = np.random.default_rng(70000 + seed); mu = g.standard_normal((C, D)); use = g.integers(L, size=C); look = lambda m: (m + R * g.standard_normal(m.shape)) / np.sqrt(1 + R * R)
    book = unit(sum(look(mu) for _ in range(4)) / 4)            # what four looks at every regular leave behind
    return g, mu, use, look, book
def tests(seed, B):
    g, mu, use, look, book = town(seed); C = len(mu); out = {}; r = np.arange(B); b = g.integers(N, size=B)
    m = g.standard_normal((B, N, D)); y = g.integers(L, size=(B, N)); out["new"] = look(m), y, look(m[r, b]), y[r, b]
    z = np.stack([g.choice(C, N + 1, replace=False) for _ in range(B)]); out["usual"] = look(mu[z[:, :N]]), use[z[:, :N]], look(mu[z[:, -1]]), use[z[:, -1]]
    z = z[:, :N]; y = use[z]; u = y[r, b]; q = look(mu[z[r, b]]); out["returning"] = look(mu[z]), y, q, u; out["empty"] = None, None, q, u
    t = (u + g.integers(1, L, size=B)) % L; y2 = y.copy(); y2[r, b] = t; out["tonight"] = look(mu[z]), y2, q, t; out["habit"] = *out["tonight"][:3], u
    return book, use, out
def answers(book, use, faces, y, q, limit):
    from_book = use[np.argmax(unit(q) @ book.T, 1)]
    if faces is None: return dict(copy=np.full(len(q), -1), book=from_book, both=from_book)      # nothing to copy
    c = np.einsum("bnd,bd->bn", unit(faces), unit(q)); k = c.argmax(1); r = np.arange(len(q)); return dict(copy=y[r, k], book=from_book, both=np.where(c[r, k] > limit, y[r, k], from_book))
def score(seed, B, limit):
    book, use, o = tests(seed, B); s = {}
    for k, (f, y, q, t) in o.items():
        for n, a in answers(book, use, f, y, q, limit).items(): s.setdefault(n, {})[k] = float((a == t).mean())
    s["copy"]["empty"] = 1 / L; return s                         # with an empty list copying can only guess
grid = [round(v, 2) for v in np.arange(.3, .85, .05)]; line = []
for v in grid: s = score(21, 2048, v)["both"]; line.append(sum(s[k] for k in ("new", "usual", "returning", "tonight")) / 4)
limit = grid[int(np.argmax(line))]; rows = {s: score(s, 1024, limit) for s in range(31, 41)}
json.dump(dict(grid=grid, line=line, limit=limit, towns=rows), open(os.path.join(HERE, "runs", "rivals.json"), "w")); print("limit", limit, {g: round(float(v), 3) for g, v in zip(grid, line)})
for n in ("copy", "book", "both"): print(f"{n:4}", {k: round(float(np.mean([r[n][k] for r in rows.values()])), 3) for k in rows[31][n]})
