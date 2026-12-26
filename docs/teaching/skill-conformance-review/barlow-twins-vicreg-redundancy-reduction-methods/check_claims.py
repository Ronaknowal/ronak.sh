"""python -B check_claims.py <page.txt> : the page's lab model against Python, and the numbers of the page against the programs."""
import json, os, re, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); PAGE = os.path.abspath(sys.argv[1])
CODE = os.path.abspath(os.path.join(HERE, "../../../../public/learn-code/decorrelation")); sys.path.insert(0, CODE); os.chdir(CODE)
import torch
import by_hand, exact
from losses import barlow_terms, vicreg_terms
from ssl_eval import interval

v = json.loads(subprocess.run(["node", os.path.join(HERE, "check_labs.mjs")], capture_output=True, check=True, text=True).stdout)
gap = lambda a, b: float(np.abs(np.asarray(a, float) - np.asarray(b, float)).max())
print("agreements", gap(v["rho"], exact.RHO), gap(sorted(v["rho"]), np.sort(exact.shared_correlations())))
for t in v["tables"]:
    a, b = np.array(t["a"], float), np.array(t["b"], float)
    d, o = [float(x) * 2 for x in barlow_terms(torch.tensor(a), torch.tensor(b))]
    c = a - a.mean(0)
    print("table lab", round(gap([t["parts"]["diagonal"], t["parts"]["rest"]], [d, o]), 5), round(abs(t["directions"] - by_hand.count_directions(np.linalg.svd(c, compute_uv=False))), 9))
for r, hinge, line in v["one"]:
    s = np.arange(121) / 100
    print("balance", r, hinge, gap(line, 2 * s ** 2 * (1 - r) + np.maximum(0, 1 - (s if hinge == "std" else s ** 2))), "lowest at", s[np.argmin(line)])
for c in v["cards"]:
    # the eight kinds of case, and a second photograph drawn from the joint table: exact expectations
    W, Z = np.array(c["W"]), exact.VALUES @ np.array(c["W"])
    spread = np.sqrt((W ** 2).sum(0)); same = np.where(spread < 1e-3, 1, (exact.RHO[:, None] * W ** 2).sum(0) / np.maximum(spread ** 2, 1e-12))
    print("rules lab", c["f"], gap(c["values"], Z), gap([b["spread"] for b in c["boxes"]], Z.std(0)), gap([b["same"] for b in c["boxes"]], same), c["directions"], {k: round(x, 3) for k, x in c["terms"].items()})
print("counts", np.round(v["counts"], 2).tolist())
for d, off, rank in v["grid"]:
    if d in (4, 16, 64) and off in (.001, .02, .5):
        W, _, _ = exact.best(exact.barlow, d, off, starts=4, seed=9)
        r = exact.directions(W / np.sqrt((W ** 2).sum(0)))
        print("width lab", d, off, rank, "again from other starts", round(r, 2))

page = open(PAGE, encoding="utf8").read().replace("−", "-").replace("\u00a0", " "); bad = []
def need(*texts):
    for t in texts:
        if str(t) not in page: bad.append(t)
exec(open(os.path.join(HERE, "claims_results.py"), encoding="utf8").read()) if os.path.exists(os.path.join(HERE, "claims_results.py")) else print("results not checked")
print("not found on the page:", bad)
