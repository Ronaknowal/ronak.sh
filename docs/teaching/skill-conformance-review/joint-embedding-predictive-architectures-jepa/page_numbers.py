"""Every measured number of the page, worked out from the saved runs. Used by check_claims.py."""
import json, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[4]; CODE = ROOT / "public/learn-code/jepa"
sys.path.insert(0, str(CODE)); sys.dont_write_bytecode = True
import numpy as np
from report import at, pick, RUNS
d = json.loads(RUNS.read_text()); best = json.loads((CODE / "chosen.json").read_text())["rates"]
def arm(t, how="blocks", world="quilts", without=None, r=None): return pick(d, search=False, target=t, how=how, world=world, without=without, rate=r or best[f"{t}-{how}"])
def rival(n, w="quilts", k="2"): return np.array([q[k] for q in sorted(d["rivals"], key=lambda q: q["seed"]) if q["world"] == w and q["rival"] == n])
f = lambda v, n=2: f"{abs(v) if round(v, n) == 0 else v:.{n}f}".replace("-", "−")
def gap(x):
    h = 2.262 * x.std(ddof=1) / 10**.5; return f"{f(x.mean())} ({f(x.mean() - h)} to {f(x.mean() + h)})"
m = lambda rows, s, k="two": f(at(rows, s, k).mean())
B, C, N, BS, CS = arm("brightness"), arm("slow-copy"), arm("never-updated"), arm("brightness", "scattered"), arm("slow-copy", "scattered")
W, P = arm("waves", r=1e-3), arm("waves-placed", r=1e-3); BC, CC = arm("brightness", world="cloth"), arm("slow-copy", world="cloth")
G = {k: arm("slow-copy", without=k) for k in (None, "one-sided", "slow-copy", "told-where")}
rule, blur = "frequency rule, whole picture", "frequency rule, blurred"
row = lambda *c: "[" + ", ".join("'" + x + "'" for x in c) + "]"
quilt = [row("brightness", "blocks", m(B, 2500), m(B, 2500, "ten")), row("brightness", "scattered", m(BS, 2500), m(BS, 2500, "ten")), row("slow copy’s features", "blocks", m(C, 2500), m(C, 2500, "ten")), row("slow copy’s features", "scattered", m(CS, 2500), m(CS, 2500, "ten")),
         row("features of a copy that never moves", "blocks", m(N, 2500), m(N, 2500, "ten")), row("strengths without their place, after 500 steps", "blocks", m(W, 500), m(W, 500, "ten")), row("no training: untrained encoder", "none", m(B, 0), m(B, 0, "ten")), row("no training: hand-made rule", "none", f(rival(rule).mean()), f(rival(rule, k="10").mean()))]
closing = [row("Ana, whole blocks hidden", "2,500", m(B, 2500), m(B, 2500, "ten")), row("Ana, scattered holes", "2,500", m(BS, 2500), m(BS, 2500, "ten")), row("Ben, the slow copy writes, blocks", "2,500", m(C, 2500), m(C, 2500, "ten")), row("Ben, the slow copy writes, scattered", "2,500", m(CS, 2500), m(CS, 2500, "ten")),
           row("Ben, a copy that never moves writes, blocks", "2,500", m(N, 2500), m(N, 2500, "ten")), row("Ben, we write: strengths of waves, blocks", "500", m(W, 500), m(W, 500, "ten")), row("a rule that measures waves", "0", f(rival(rule).mean()), f(rival(rule, k="10").mean())), row("an untrained encoder", "0", m(B, 0), m(B, 0, "ten"))]
def guard(n, k): r = G[k]; s = at(r, 1500, "spread_target"); return row(n, f(at(r, 1500, "loss").mean(), 3), f"{f(s.mean(), 3)} ({f(s.min(), 3)} to {f(s.max(), 3)})", m(r, 1500), m(r, 1500, "ten"))
holds = np.array([[h[0] for h in r["target_holds"]] for r in C])
v = dict(one10=m(G["one-sided"], 1500, "ten"), start10=m(B, 0, "ten"), nospread=f(at(G["slow-copy"], 1500, "spread_target").mean()), no10=m(G["slow-copy"], 1500, "ten"), where10=m(G["told-where"], 1500, "ten"), all10=m(G[None], 1500, "ten"), whereloss=f(at(G["told-where"], 1500, "loss").mean()),
         rule2=f(rival(rule).mean()), rule10=f(rival(rule, k="10").mean()), waves=m(W, 500), placed=m(P, 500), start=m(B, 0), wavesgap=gap(at(W, 500) - at(P, 500)), holdcopy=f(holds[:, -1].mean()), lateshift="750", copy500=m(C, 500), copy2500=m(C, 2500),
         still2500=m(N, 2500), holdwaves=f(np.mean([r["target_holds"][-1][0] for r in W])), bright2500=m(B, 2500), e2=gap(at(C, 2500) - at(B, 2500)), quiltrows=", ".join(quilt), e3=gap(at(CS, 2500) - at(BS, 2500)), bright10=m(BS, 2500, "ten"), copy10=m(CS, 2500, "ten"),
         copylow=f(at(C, 2500).min()), copyhigh=f(at(C, 2500).max()), copyblocks=m(C, 2500), copyscattered=m(CS, 2500), blockgap=gap(at(C, 2500) - at(CS, 2500)), closingrows=", ".join(closing),
         guardrows=", ".join(guard(n, k) for n, k in (("all parts", None), ("both sides corrected (so no slow copy either)", "one-sided"), ("no slow copy", "slow-copy"), ("not told where", "told-where"))),
         context_share=(CODE / "context_share.stdout.txt").read_text().rstrip(), under_the_cat=(CODE / "under_the_cat.stdout.txt").read_text().rstrip())
v.update(e3ten=gap(at(CS, 2500, "ten") - at(BS, 2500, "ten")), e3mid=gap(at(CS, 1500) - at(BS, 1500)), waverule=gap(at(W, 500) - rival(rule)), seambright=gap(at(BC, 2500) - at(B, 2500)), seamcopy=gap(at(CC, 2500) - at(C, 2500)),
         seamdiff=gap((at(BC, 2500) - at(B, 2500)) - (at(CC, 2500) - at(C, 2500))), clothgap=gap(at(CC, 2500) - at(BC, 2500)), clothb500=m(BC, 500), clothc500=m(CC, 500), blurcloth=f(rival(blur, "cloth").mean()), blurgap=gap(rival(blur, "cloth") - at(CC, 2500)))
def tuning(t, how, r):
    q = pick(d, search=True, target=t, how=how, rate=r); return f(np.mean([(at(q, 1500) + at(q, 2000)) / 2]))
v.update(plaincloth="with " + f(rival(rule, "cloth").mean()), rulecopy=gap(rival(rule) - at(C, 2500)), rulebehind=gap(at(BS, 2500) - rival(rule)),
         tuneblocks=f"from {tuning('slow-copy', 'blocks', 1e-3)} to {tuning('slow-copy', 'blocks', 2e-3)} with blocks", tunescattered=f"from {tuning('slow-copy', 'scattered', 1e-3)} to {tuning('slow-copy', 'scattered', 2e-3)} with scattered holes",
         tunebright=f"from {tuning('brightness', 'blocks', 1e-3)} to {tuning('brightness', 'blocks', 2e-3)} there")
assert best and all(r == 2e-3 for r in best.values())
