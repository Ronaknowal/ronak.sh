"""Runs the code printed in practice 4 and 7 exactly as it stands on the page. From the repository root."""
import re, sys
sys.dont_write_bytecode = True
t = open("src/learn/data/topics/iql.jsx", encoding="utf-8").read()
code = dict(re.findall(r'<CodeBlock language="python" filename="([\w.]+)">\{`(.*?)`\}</CodeBlock>', t, re.S))
def tests(source):
    space = {}
    exec(source + "\n" + code["test_losses.py"], space)
    out = {}
    for name in [n for n in space if n.startswith("test_")]:
        try: space[name](); out[name] = "passes"
        except AssertionError: out[name] = "fails"
    return out
print("faulty  ", tests(code["losses.py"])); print("repaired", tests(code["repaired_losses.py"]))
assert set(tests(code["losses.py"]).values()) == {"fails"} and set(tests(code["repaired_losses.py"]).values()) == {"passes"}
sys.path.insert(0, "public/learn-code/iql")
exec(code["weak_lids.py"], {})
import numpy as np, arms, barrel
from table_iql import two_fits
got = {}; sells = 0; claims = []
def gets(c, start):
    v = 0.0
    for m in range(7, start - 1, -1):
        stays = .9 if m < 7 and not (start < 3 and m >= 3) else 0
        v = barrel.PRICE[m] if c[m] == 0 else .9 * stays * v if c[m] == 1 else .5
    return v
for seed in range(3000, 3100):
    book = barrel.make_notebook(1000, seed); n = arms.counts(book)
    for k, kw in (("clone", {}), ("one_step", dict(sharpness=1)), ("iql", dict(tau_V=.999, sharpness=1)), ("allowed_actions", dict(min_share=.2))):
        c = getattr(arms, k)(book, *n, **kw); got.setdefault(k, []).append([gets(c, 0), gets(c, 3)])
        if k == "one_step": sells += c[3] == 0
    claims.append(two_fits(n[0] / n[0].sum(1, keepdims=True), n[1], n[2], .999)[1][0])
print({k: np.mean(v, 0).round(2).tolist() for k, v in got.items()}, "one step sells in month 3:", sells, "V(0)", round(np.mean(claims), 2))
