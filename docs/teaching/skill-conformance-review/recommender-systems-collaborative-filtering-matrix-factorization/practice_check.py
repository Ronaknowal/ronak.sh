"""Recompute the changed practice tasks B, D, F, H, L, M, N, O and P and check that
neither their answers nor their distinctive setups appear in the lesson body.

Run from the repository root:  python -B docs/teaching/skill-conformance-review/<topic>/practice_check.py
Writes practice_check.json beside this file.
"""
from fractions import Fraction as F
from math import log2, sqrt
import json
import pathlib
import re

import numpy as np

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[3]
TOPIC = ROOT / "src/learn/data/topics/recommender-systems-collaborative-filtering-matrix-factorization.jsx"
results = {}

# B. Signed centered neighbor prediction.
base, ratings, weights = F(4), [F(2), F(5)], [F(1, 2), F(-3, 10)]
residuals = [r - base for r in ratings]
products = [w * r for w, r in zip(weights, residuals)]
correction = sum(products) / sum(abs(w) for w in weights)
results["B"] = {"residuals": [str(r) for r in residuals], "products": [str(p) for p in products],
                "correction": str(correction), "prediction": str(base + correction)}
assert base + correction == F(19, 8)

# D. Simultaneous step, penalty on p and q only (biases unpenalized).
mu, bu, bi, r, lam, eta = 3.5, -0.1, 0.2, 4.0, 0.1, 0.2
p, q = np.array([0.3, -0.1]), np.array([0.2, 0.4])
def loss_d(p, q, bu, bi):
    e = r - (mu + bu + bi + p @ q)
    return 0.5 * e * e + lam / 2 * (p @ p + q @ q), e
before, e = loss_d(p, q, bu, bi)
gp, gq, gbu, gbi = -e * q + lam * p, -e * p + lam * q, -e, -e
p2, q2, bu2, bi2 = p - eta * gp, q - eta * gq, bu - eta * gbu, bi - eta * gbi
after, e2 = loss_d(p2, q2, bu2, bi2)
score2 = mu + bu2 + bi2 + p2 @ q2
# central-difference check of every derivative
def flat_loss(v):
    return loss_d(v[0:2], v[2:4], v[4], v[5])[0]
v = np.array([*p, *q, bu, bi]); grad = np.array([*gp, *gq, gbu, gbi]); h = 1e-6
fd = np.array([(flat_loss(v + h * np.eye(6)[k]) - flat_loss(v - h * np.eye(6)[k])) / (2 * h) for k in range(6)])
assert np.max(np.abs(fd - grad)) < 1e-8
results["D"] = {"oldScore": round(mu + bu + bi + p @ q, 6), "error": round(e, 6), "gradient": [round(x, 6) for x in grad],
                "p": [round(x, 6) for x in p2], "q": [round(x, 6) for x in q2], "bu": round(bu2, 6), "bi": round(bi2, 6),
                "newScore": round(score2, 6), "lossBefore": round(before, 6), "lossAfter": round(after, 6)}

# F. Implicit block with item vectors (2,0), (1,1), (0,1), counts (1,0,2), alpha 1, lambda 1.
Q = [(F(2), F(0)), (F(1), F(1)), (F(0), F(1))]
counts, alpha, lam_f = [1, 0, 2], 1, F(1)
t = [1 if c > 0 else 0 for c in counts]; conf = [1 + alpha * c for c in counts]
A = [[sum(c * qq[i] * qq[j] for c, qq in zip(conf, Q)) + (lam_f if i == j else 0) for j in range(2)] for i in range(2)]
b = [sum(c * tt * qq[i] for c, tt, qq in zip(conf, t, Q)) for i in range(2)]
det = A[0][0] * A[1][1] - A[0][1] * A[1][0]
pf = [(A[1][1] * b[0] - A[0][1] * b[1]) / det, (A[0][0] * b[1] - A[1][0] * b[0]) / det]
scores_f = [qq[0] * pf[0] + qq[1] * pf[1] for qq in Q]
objective_f = sum(c * (tt - s) ** 2 for c, tt, s in zip(conf, t, scores_f)) + lam_f * (pf[0] ** 2 + pf[1] ** 2)
results["F"] = {"targets": t, "confidence": conf, "A": [[str(x) for x in row] for row in A], "b": [str(x) for x in b],
                "det": str(det), "p": [str(x) for x in pf], "scores": [str(x) for x in scores_f],
                "scoresDecimal": [round(float(x), 6) for x in scores_f], "objective": str(objective_f),
                "objectiveDecimal": round(float(objective_f), 6)}

# H. List metrics: ranked [I3, I5, I1, I0, I2], relevant {I1, I2, I4}, K = 4.
def metrics(order, relevant, K):
    top = order[:K]
    hits = [i for i, item in enumerate(top) if item in relevant]
    precision = F(len(hits), K); recall = F(len(hits), len(relevant))
    rr = F(1, hits[0] + 1) if hits else F(0)
    ap = sum(F(k + 1, h + 1) for k, h in enumerate(hits)) / min(K, len(relevant))
    dcg = sum(1 / log2(h + 2) for h in hits)
    idcg = sum(1 / log2(k + 2) for k in range(min(K, len(relevant))))
    return {"precision": str(precision), "recall": str(recall), "rr": str(rr), "ap": str(ap), "ndcg": round(dcg / idcg, 6)}
order, relevant = [3, 5, 1, 0, 2], {1, 2, 4}
results["H"] = {"initial": metrics(order, relevant, 4), "I1First": metrics([1, 3, 5, 0, 2], relevant, 4),
                "ceilingWithoutI2": str(F(min(4, len({1})), len(relevant)))}

# L. User-centered signed prediction on [[4,2,-],[5,1,4],[2,5,3]].
R = [[4, 2, None], [5, 1, 4], [2, 5, 3]]
means = [F(sum(x for x in row if x is not None), sum(x is not None for x in row)) for row in R]
def centered_cos(u, v):
    a = [F(R[u][i]) - means[u] for i in range(2)]; c = [F(R[v][i]) - means[v] for i in range(2)]
    num = sum(x * y for x, y in zip(a, c))
    return float(num) / (sqrt(float(sum(x * x for x in a))) * sqrt(float(sum(y * y for y in c))))
s1, s2 = centered_cos(0, 1), centered_cos(0, 2)
r1, r2 = F(R[1][2]) - means[1], F(R[2][2]) - means[2]
signed = float(means[0]) + (s1 * float(r1) + s2 * float(r2)) / (abs(s1) + abs(s2))
positive = float(means[0]) + float(r1)
assert abs(s1 - 6 / sqrt(37)) < 1e-12 and abs(s2 + 9 / sqrt(82)) < 1e-12
results["L"] = {"means": [str(m) for m in means], "simU1": round(s1, 6), "simU2": round(s2, 6),
                "targetResiduals": [str(r1), str(r2)], "signed": round(signed, 6), "positiveOnly": round(positive, 6)}

# M. Shear A = [[1,1],[0,1]], p = (1,2), q = (1,1).
A_m = np.array([[1.0, 1.0], [0.0, 1.0]]); pm, qm = np.array([1.0, 2.0]), np.array([1.0, 1.0])
pm2, qm2 = A_m @ pm, np.linalg.inv(A_m).T @ qm
results["M"] = {"p": pm2.tolist(), "q": qm2.tolist(), "dotBefore": float(pm @ qm), "dotAfter": float(pm2 @ qm2),
                "normBefore": float(pm @ pm + qm @ qm), "normAfter": float(pm2 @ pm2 + qm2 @ qm2)}

# N. SVD++ step: p=(.5,0), q=(0,1), y0=(1,0), y1=(0,1), y2=(1,1), mu 3, rating 4, eta .1, lambda 0.
pn, qn = np.array([0.5, 0.0]), np.array([0.0, 1.0]); Y = np.array([[1.0, 0.0], [0.0, 1.0], [1.0, 1.0]])
hn = pn + Y.sum(axis=0) / sqrt(3); score_n = 3 + qn @ hn; en = 4 - score_n; eta_n = 0.1
pn2 = pn + eta_n * en * qn; qn2 = qn + eta_n * en * hn; Y2 = Y + eta_n * en * qn / sqrt(3)
assert abs(en - (1 - 2 / sqrt(3))) < 1e-12
results["N"] = {"h": [round(x, 6) for x in hn], "score": round(score_n, 6), "error": round(en, 6), "p": [round(x, 6) for x in pn2],
                "q": [round(x, 6) for x in qn2], "Y": [[round(x, 6) for x in row] for row in Y2]}

# O. EASE column I1 with X = [[1,0,1],[1,1,0],[0,1,1],[1,1,1]], lambda 2, scored for row [1,0,1].
X = np.array([[1, 0, 1], [1, 1, 0], [0, 1, 1], [1, 1, 1]], dtype=float); lam_o, j = 2.0, 1
Z = np.delete(X, j, axis=1); y = X[:, j]
A_o = Z.T @ Z + lam_o * np.eye(2); b_o = Z.T @ y; theta = np.linalg.solve(A_o, b_o)
G = X.T @ X + lam_o * np.eye(3); P = np.linalg.inv(G)
column = -P[:, j] / P[j, j]; column[j] = 0
assert np.allclose(np.delete(column, j), theta)
results["O"] = {"A": A_o.tolist(), "b": b_o.tolist(), "theta": theta.tolist(), "thetaExact": ["2/7", "2/7"],
                "scoreRowU0": float(X[0] @ column), "G": G.tolist(), "P_times_13x": None,
                "Pjj": P[j, j], "Pdet": float(np.linalg.det(G)), "column": column.tolist()}
assert abs(theta[0] - 2 / 7) < 1e-12 and abs(X[0] @ column - 4 / 7) < 1e-12

# P. Entry risk with losses [[3,1],[2,4]] and propensities [[1,.25],[.5,1]].
losses, props = [F(3), F(1), F(2), F(4)], [F(1), F(1, 4), F(1, 2), F(1)]
naive = F(0); ips = F(0); states = []
for m1 in (0, 1):
    for m2 in (0, 1):
        mask = [1, m1, m2, 1]
        prob = (props[1] if m1 else 1 - props[1]) * (props[2] if m2 else 1 - props[2])
        observed = [l for l, d in zip(losses, mask) if d]
        nm = sum(observed) / len(observed); im = sum(l * d / pr for l, d, pr in zip(losses, mask, props)) / 4
        naive += prob * nm; ips += prob * im
        states.append({"mask": mask, "probability": str(prob), "naive": str(nm), "ips": str(im)})
results["P"] = {"states": states, "naiveExpectation": str(naive), "ipsExpectation": str(ips), "fullMean": str(sum(losses) / 4)}
assert naive == F(37, 12) and ips == F(5, 2)

# Leak scan: distinctive answer strings and setup phrases of the changed tasks must occur only
# inside the practice section (after the heading "14. Practice").
text = TOPIC.read_text(encoding="utf-8")
cut = text.index('<H2>{"14. Practice')
body, practice = text[:cut], text[cut:]
needles = {
    "B": ["2.375", "−1.625", "weights .5 and −.3"],
    "D": ["3.62", ".3092", ".2188", "3.793668", ".036076", "(.3,−.1)"],
    "F": ["q₀=(2,0), q₁=(1,1), q₂=(0,1)", "[[10,1],[1,5]]", "17/49", "26/49", "99/49"],
    "H": ["[I3,I5,I1,I0,I2]", ".234639", ".469279", "2.130930"],
    "L": ["[[4,2,missing],[5,1,4],[2,5,3]]", "6/√37", "9/√82", str(results["L"]["signed"])],
    "M": ["[[1,1],[0,1]]", "p′=(3,2)", "13+1=14"],
    "N": ["y₂=(1,1)", "4.154701", ".982137", ".008932"],
    "O": ["[[1,0,1],[1,1,0],[0,1,1],[1,1,1]]", "2/7", "4/7"],
    "P": ["[3,1;2,4]", "37/12", "15/4"],
}
leaks = {}
for task, items in needles.items():
    found_practice = [needle for needle in items if needle in practice]
    found_body = [needle for needle in items if needle in body]
    leaks[task] = {"inPractice": found_practice, "inBody": found_body}
# Also scan every programme output file and every lesson component (figure text, fixed lab values).
others = sorted((ROOT / "public/learn-code/recommender-systems-collaborative-filtering-matrix-factorization").glob("*.txt")) +     sorted((ROOT / "src/learn/components/lesson-labs").glob("RecommenderFlow*.jsx"))
for task, items in needles.items():
    hits = []
    for path in others:
        content = path.read_text(encoding="utf-8", errors="replace")
        hits += [f"{path.name}: {needle}" for needle in items if needle in content]
    leaks[task]["inOutputsOrComponents"] = hits
results["leakScan"] = leaks
# Generic numbers such as "14" also appear elsewhere; only distinctive strings must be absent.
distinctive_body = {task: [needle for needle in value["inBody"] if needle not in ("14",)] for task, value in leaks.items()}
results["distinctiveBodyHits"] = distinctive_body
(HERE / "practice_check.json").write_text(json.dumps(results, indent=1, default=float), encoding="utf-8")
print(json.dumps(results, indent=1, default=float))
