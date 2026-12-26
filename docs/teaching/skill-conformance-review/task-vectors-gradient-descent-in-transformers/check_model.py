"""python -B check_model.py : the page's JavaScript model against taxi.py (runs node check_model.mjs)."""
import json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.abspath(os.path.join(HERE, "../../../../public/learn-code/task-vectors")))
import taxi
js = json.loads(subprocess.run(["node", os.path.join(HERE, "check_model.mjs")], capture_output=True, text=True, check=True).stdout)
bad = 0
def same(name, a, b):
    global bad
    if not np.allclose(np.asarray(a, float), np.asarray(b, float), atol=1e-12): bad += 1; print("DIFFERENT:", name, a, b)
same("law", [[v["size"], v["share"]] for v in js["law"]], [list(taxi.law_one_step(K)) for K in (2, 4, 8, 16)])
pad = lambda rows: (np.array([[[a, b, 0.] for a, b, _ in rows]]), np.array([[y for _, _, y in rows]]))
R = [[1, 0, 2], [0, 1, -1], [1, 1, 1.6]]; X, y = pad(R)
S, v = taxi.moments(X, y); w = np.zeros(3); path = [[0, 0]]
for _ in range(5): w = w + 0.7 * (v[0] - S[0] @ w); path.append(w[:2].tolist())
same("step path", js["path"], path)
A = X[0, :, :2]; same("ridge", js["ridge"], np.linalg.solve(A.T @ A + 0.25 * np.eye(2), A.T @ y[0])); same("least squares", js["ls"], np.linalg.lstsq(A, y[0], rcond=None)[0])
same("one receipt, shortest prices", js["one"], np.linalg.pinv(A[2:]) @ y[0, 2:])
TA, TB = ([[1, 0, 2], [0, 1, -1]], [1, 1, 0]), ([[1, 0, -1], [0, 1, 3]], [2, -1, 0])
tok = lambda town: taxi.tokens(*pad(town[0]), np.array([town[1]], float))
for name, make in (("in place", taxi.in_place), ("note at the arrow", taxi.note_build), ("note at the asked ride", taxi.note_at_ride)):
    blocks = make(1.0, 2); _, src = taxi.run(tok(TA), blocks); rows = [["plain B", 0, float(taxi.run(tok(TB), blocks)[0][0])], ["plain A", 0, float(taxi.run(tok(TA), blocks)[0][0])]]
    for b in range(1, len(blocks) + 1):
        for token, label in ((-1, "arrow"), (-2, "ride")): rows.append([label, b, float(taxi.run(tok(TB), blocks, (b, token, src[b - 1][:, token], None))[0][0])])
    rows.append(["slots", 1, float(taxi.run(tok(TB), blocks, (1, -2, src[0][:, -2, taxi.NOTE], taxi.NOTE))[0][0])])
    same(name, [r[2] for r in js["swaps"][name]], [r[2] for r in rows]); print(name, [(r[0], r[1], round(r[2], 3)) for r in rows])
print("different:", bad); sys.exit(1 if bad else 0)
