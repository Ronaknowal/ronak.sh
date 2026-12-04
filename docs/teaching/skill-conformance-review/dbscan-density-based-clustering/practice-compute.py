"""Recompute the changed practice tasks (C, F, G, J, K, L, M1, M2, N, O).

Run from the repository root:  python -B docs/teaching/skill-conformance-review/dbscan-density-based-clustering/practice-compute.py
It imports the lesson's own programs from public/learn-code and checks the scratch
answers against scikit-learn where an ordinary route exists.
"""
import csv
import math
import sys
from pathlib import Path

import numpy as np
from sklearn.cluster import DBSCAN, OPTICS, cluster_optics_xi
from sklearn.metrics import adjusted_rand_score, silhouette_score

ROOT = Path(__file__).resolve().parents[4]
PROGRAMS = ROOT / "public/learn-code/dbscan-density-based-clustering/programs"
sys.path.insert(0, str(PROGRAMS))
from density_neighbourhoods import Neighbourhoods  # noqa: E402
from optics_ordering import optics  # noqa: E402
from optics_xi_extraction import xi_extract  # noqa: E402
from density_hierarchy import condense, tree_from_chain  # noqa: E402
from density_validity import density_validity  # noqa: E402

out = {}


def dbscan_1d(xs, eps, m):
    model = DBSCAN(eps=eps, min_samples=m).fit(np.asarray(xs, float).reshape(-1, 1))
    core = np.zeros(len(xs), bool)
    core[model.core_sample_indices_] = True
    return model.labels_.tolist(), core.tolist()


# C: stations on a river, eps 1, m 4
c_x = [0, .5, 1, 1.5, 2.5, 3.5, 4, 4.5, 5]
c_counts = [sum(abs(a - b) <= 1 for b in c_x) for a in c_x]
out["C counts"] = c_counts
out["C dbscan"] = dbscan_1d(c_x, 1, 4)

# F: buoys; dense 0..0.75 and 1.5..2.25 step .25, diffuse 6..7.5 step .5, m 3
f_x = [0, .25, .5, .75, 1.5, 1.75, 2, 2.25, 6, 6.5, 7, 7.5]
for eps in (.375, .5, .625, .74, .75):
    labels, _ = dbscan_1d(f_x, eps, 3)
    out[f"F eps {eps}"] = labels

# G: twelve birds, species and two settings
species = [0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2]
g_a = [0, 0, 0, 0, 1, 1, 1, 1, 1, 1, -1, -1]
g_b = [0, 0, -1, -1, 1, 1, -1, -1, 2, 2, -1, -1]
for name, lab in (("A", g_a), ("B", g_b)):
    kept = [i for i, v in enumerate(lab) if v != -1]
    out[f"G {name} coverage"] = f"{len(kept)}/12"
    out[f"G {name} ARI all"] = round(adjusted_rand_score(species, lab), 6)
    out[f"G {name} ARI assigned"] = round(adjusted_rand_score([species[i] for i in kept], [lab[i] for i in kept]), 6)
common = [i for i in range(12) if g_a[i] != -1 and g_b[i] != -1]
out["G common IDs"] = common
out["G common ARI A"] = round(adjusted_rand_score([species[i] for i in common], [g_a[i] for i in common]), 6)
out["G common ARI B"] = round(adjusted_rand_score([species[i] for i in common], [g_b[i] for i in common]), 6)

# J: 30,000 rows, every pair within eps, 4-byte index + 8-byte distance per entry
n = 30_000
out["J entries"] = n * n
out["J bytes"] = n * n * 12

# K: raw centimetre Iris, chosen setting
rows = list(csv.DictReader(open(PROGRAMS / "iris.csv", encoding="utf8")))
X = np.array([[float(r[k]) for k in ("sepal_length_cm", "sepal_width_cm", "petal_length_cm", "petal_width_cm")] for r in rows])
y = np.array([int(r["species"]) for r in rows])
for eps, m in ((.4, 4), (.4, 5), (.6, 6), (.35, 4)):
    model = DBSCAN(eps=eps, min_samples=m).fit(X)
    lab = model.labels_
    core = np.zeros(150, bool)
    core[model.core_sample_indices_] = True
    noise = int((lab == -1).sum())
    border = int(((lab >= 0) & ~core).sum())
    kept = lab != -1
    groups = sorted(np.bincount(lab[kept]).tolist())
    sil = silhouette_score(X[kept], lab[kept]) if len(set(lab[kept])) > 1 else None
    out[f"K raw eps {eps} m {m}"] = dict(groups=groups, core=int(core.sum()), border=border, noise=noise,
                                         coverage=round(kept.mean(), 6),
                                         silhouette_assigned=None if sil is None else round(sil, 6),
                                         ari_all=round(adjusted_rand_score(y, lab), 6),
                                         ari_assigned=round(adjusted_rand_score(y[kept], lab[kept]), 6),
                                         noise_ids=np.where(lab == -1)[0].tolist())
# fourth-neighbour (self-inclusive) radii in raw cm, for the plot the task asks for
D = np.sqrt(((X[:, None] - X[None]) ** 2).sum(-1))
c4 = np.sort(np.sort(D, 1)[:, 3])
out["K raw c4 quantiles"] = [round(float(np.quantile(c4, q)), 3) for q in (.5, .9, .95, 1)]
out["K raw c4 at most .4"] = int((c4 <= .4 + 1e-12).sum())

# L: frozen reference and refit
ref = [0, .5, 1, 3, 3.5, 4]
out["L reference"] = dbscan_1d(ref, 1, 3)
for q in (2, 1.5):
    out[f"L refit with {q}"] = dbscan_1d(ref + [q], 1, 3)
    cores = [i for i, v in enumerate(dbscan_1d(ref, 1, 3)[1]) if v]
    out[f"L frozen eligible {q}"] = [i for i in cores if abs(ref[i] - q) <= 1]


def optics_arrays(points, minimum=2):
    provider = Neighbourhoods(tuple(tuple(p) for p in points), tuple(str(i) for i in range(len(points))))
    return optics(provider, minimum)


def check_xi(order, xi, size):
    res = xi_extract(order, xi, size)
    labels, intervals = cluster_optics_xi(reachability=np.asarray(order.reachability),
                                          predecessor=np.asarray(order.predecessor),
                                          ordering=np.asarray(order.ordering), min_samples=2,
                                          min_cluster_size=size, xi=xi, predecessor_correction=True)
    assert list(res.labels) == labels.tolist(), (res.labels, labels)
    assert [tuple(v) for v in res.intervals] == [tuple(v) for v in intervals.tolist()]
    return res


def sk_optics(points):
    model = OPTICS(min_samples=2, max_eps=np.inf, metric="euclidean").fit(np.asarray(points, float))
    return model


# M1: new two-dimensional configuration, an endpoint reached from outside
m1 = [(-2, 0), (0, 0), (12, 0), (12, 1), (13, 0), (13, 1), (14, 0), (14, 1), (0, 12.5)]
g1 = optics_arrays(m1)
sk1 = sk_optics(m1)
assert list(g1.ordering) == sk1.ordering_.tolist()
out["M1 order"] = list(g1.ordering)
out["M1 ordered reach"] = [g1.reachability[r] for r in g1.ordering]
out["M1 cores"] = list(g1.core_distances)
out["M1 predecessor (input order)"] = list(g1.predecessor)
for xi, size in ((.25, 3), (.25, 6), (.25, 7), (.25, 8)):
    res = check_xi(g1, xi, size)
    out[f"M1 xi {xi} size {size}"] = (list(res.intervals), list(res.labels))
    res_nc = xi_extract(g1, xi, size, correct_predecessors=False)
    out[f"M1 xi {xi} size {size} uncorrected"] = (list(res_nc.intervals), list(res_nc.labels))

# M2: new one-dimensional graph (warehouse positions along an aisle, metres)
m2 = [(x,) for x in (0, 30, 31, 32, 2, 1, 60, 61, 62, 63, 15)]
g2 = optics_arrays(m2)
sk2 = sk_optics(m2)
assert list(g2.ordering) == sk2.ordering_.tolist()
out["M2 order"] = list(g2.ordering)
out["M2 ordered reach"] = [g2.reachability[r] for r in g2.ordering]
out["M2 ordered predecessor"] = [g2.predecessor[r] for r in g2.ordering]
for xi, size in ((.2, 3), (.5, 3), (.5, 4), (.9, 3), (.9, 4), (.5, 5)):
    res = check_xi(g2, xi, size)
    out[f"M2 xi {xi} size {size}"] = (list(res.intervals), list(res.labels))
for e in xi_extract(g2, .5, 4, keep_trace=True).events:
    print('M2 event', e)
for e in xi_extract(g1, .25, 7, keep_trace=True).events:
    print('M1 event', e)

# N: new supplied chain tree on P..V
n_weights = [1/2, 1/5, 1, 1/4, 1/7, 1/7]
for size in (2, 3):
    res = condense(tree_from_chain(n_weights), size)
    out[f"N size {size} births"] = [round(b.birth, 6) for b in res.branches]
    out[f"N size {size} areas"] = [round(b.stability, 6) for b in res.branches]
    out[f"N size {size} selected rows"] = [[r for r, lab in enumerate(res.labels) if lab == g] for g in range(len(res.selected))]
    out[f"N size {size} total"] = round(math.fsum(res.branches[b].stability for b in res.selected), 6)

# O: right group translated to E(3,2), F(5,2), G(8,4), H(12,4)
left = ((0, 0), (1, 0), (3, 1), (6, 1))
right = ((3, 2), (5, 2), (8, 4), (12, 4))
ids = tuple("ABCDEFGHJ")
provider = Neighbourhoods(left + right + ((8, 8),), ids)
labels = ("left",) * 4 + ("right",) * 4 + (-1,)
report = density_validity(provider, labels)
out["O status"] = report.status
out["O global"] = report.score
out["O conditional"] = report.conditional_score
for c in report.clusters:
    out[f"O {c.label}"] = dict(internal=[ids[r] for r in c.internal_rows], dsc=c.sparseness, dspc=c.separation,
                               pair=[ids[r] for r in c.separation_pair], score=c.score)
pairs = {"B-F": (1, 5), "B-G": (1, 6), "C-F": (2, 5), "C-G": (2, 6)}
pts = left + right
out["O squared"] = {k: (pts[a][0] - pts[b][0]) ** 2 + (pts[a][1] - pts[b][1]) ** 2 for k, (a, b) in pairs.items()}

for k, v in out.items():
    print(k, "=", v)
