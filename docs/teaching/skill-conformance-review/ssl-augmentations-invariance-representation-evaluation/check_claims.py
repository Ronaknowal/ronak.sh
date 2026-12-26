"""python -B check_claims.py <page.txt> : lab model against separate Python, and the numbers of the page against the programs."""
import json, os, re, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); CODE = os.path.abspath(os.path.join(HERE, "../../../../public/learn-code/ssl-views"))
PAGE = os.path.abspath(sys.argv[1]); sys.path.insert(0, CODE); os.chdir(CODE)
import by_hand
from ssl_eval import interval
v = json.loads(subprocess.run(["node", os.path.join(HERE, "check_labs.mjs")], capture_output=True, check=True, text=True).stdout)
names = by_hand.PROPERTIES
for merged, n, best in v["merge"]:
    want = [by_hand.ceiling(by_hand.TIN, t, tuple(names.index(p) for p in merged)) for t in range(3)]
    assert [w[0] for w in want] == best and want[0][1] == n, merged
for s, shared, best in v["dial"]:
    r = np.deg2rad(s); assert abs(shared - (1 if s == 0 else (np.sin(r) / r) ** 2)) < 1e-12
    if s > 90:                                  # best rule by counting on a fine grid of hues
        g = np.arange(0, 360, .05) + .025
        amber, blue = np.minimum(g, 360 - g) <= s, np.abs(g - 180) <= s
        assert abs(np.maximum(amber, blue).sum() / (amber.sum() + blue.sum()) - best) < 1e-3, s
P = np.array([[p["x"], p["y"]] for p in v["photos"]]); B = np.array([p["button"] for p in v["photos"]]); shot = np.array([p["shot"] for p in v["photos"]])
def knn(split, label):
    ask = shot == 3 if split == "photograph" else np.isin(B, [2, 5, 7, 10])
    near = np.flatnonzero(~ask)[((P[ask][:, None] - P[~ask]) ** 2).sum(2).argmin(1)]
    return [int((label[near] == label[ask]).sum()), int(ask.sum())], int((B[near] == B[ask]).sum())
for label, split, coin, share, same in v["coin"]:
    got = knn(split, np.array(coin)[B] if label == "coin" else (B >= 6).astype(int)); assert got == (share, same), (label, split, got, share, same)
rng = np.random.default_rng(0)
print("labs agree; coin averages in the lab", [round(a, 3) for a in v["average"]], " 20,000 other rounds", [round(np.mean([knn(s, rng.integers(0, 2, 12)[B])[0][0] for _ in range(20000)]) / n, 3) for s, n in (("photograph", 12), ("button", 16))])

page = re.sub(r"\s+", "", open(PAGE, encoding="utf8").read().replace("−", "-").replace("\u00a0", " ")); bad = []
def need(*texts):
    for t in texts:
        if re.sub(r"\s+", "", str(t)) not in page: bad.append(t)
D = json.load(open("digits.json")); col = lambda n, k: np.array([r[k] for r in D[n]])
for n in D: need(*["%.3f" % col(n, k).mean() for k in ("all", "near", "few", "6 or 9")])
R = json.load(open("results.json")); S = R["scores"]; c = lambda n, k: np.array([r[k] for r in S[n]])
exec(open(os.path.join(HERE, "claims_results.py"), encoding="utf8").read())
print("numbers missing from the page:", bad)
