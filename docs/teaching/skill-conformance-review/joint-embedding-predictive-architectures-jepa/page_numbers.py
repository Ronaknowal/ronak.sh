"""Every measured number of the page, worked out from the saved runs, each inside the words around it on the page. Used by check_claims.py.
A value is found only together with its sentence, so changing one printed number, or moving it to another sentence, makes the check fail.
The words that state a verdict (level, behind, ahead, not settled) are checked against the intervals below."""
import json, re, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[4]; CODE = ROOT / "public/learn-code/jepa"
sys.path.insert(0, str(CODE)); sys.dont_write_bytecode = True
import numpy as np
from report import at, pick, RUNS
d = json.loads(RUNS.read_text()); best = json.loads((CODE / "chosen.json").read_text())["rates"]
def arm(t, how="blocks", world="quilts", without=None, r=None): return pick(d, search=False, target=t, how=how, world=world, without=without, rate=r or best[f"{t}-{how}"])
def rival(n, w="quilts", k="2"): return np.array([q[k] for q in sorted(d["rivals"], key=lambda q: q["seed"]) if q["world"] == w and q["rival"] == n])
f = lambda v, n=2: f"{abs(v) if round(v, n) == 0 else v:.{n}f}".replace("-", "−")
def bounds(x): h = 2.262 * x.std(ddof=1) / 10**.5; return x.mean() - h, x.mean() + h
def gap(x): lo, hi = bounds(x); return f"{f(x.mean())} ({f(lo)} to {f(hi)})"
def settled(x): lo, hi = bounds(x); return lo > 0 or hi < 0
m = lambda rows, s, k="two": f(at(rows, s, k).mean())
B, C, N, BS, CS = arm("brightness"), arm("slow-copy"), arm("never-updated"), arm("brightness", "scattered"), arm("slow-copy", "scattered")
W, P = arm("waves", r=1e-3), arm("waves-placed", r=1e-3); BC, CC = arm("brightness", world="cloth"), arm("slow-copy", world="cloth")
G = {k: arm("slow-copy", without=k) for k in (None, "one-sided", "slow-copy", "told-where")}
rule, blur = "frequency rule, whole picture", "frequency rule, blurred"
PLAIN, BLUR = rival(rule), rival(blur)
row = lambda *c: "[" + ", ".join("'" + x + "'" for x in c) + "]"
quilt = [row("brightness", "blocks", m(B, 2500), m(B, 2500, "ten")), row("brightness", "scattered", m(BS, 2500), m(BS, 2500, "ten")), row("slow copy’s features", "blocks", m(C, 2500), m(C, 2500, "ten")), row("slow copy’s features", "scattered", m(CS, 2500), m(CS, 2500, "ten")),
         row("features of a copy that never moves", "blocks", m(N, 2500), m(N, 2500, "ten")), row("strengths without their place, after 500 steps", "blocks", m(W, 500), m(W, 500, "ten")), row("no training: untrained encoder", "none", m(B, 0), m(B, 0, "ten")), row("no training: hand-made rule", "none", f(PLAIN.mean()), f(rival(rule, k="10").mean()))]
closing = [row("Ana, whole blocks hidden", "2,500", m(B, 2500), m(B, 2500, "ten")), row("Ana, scattered holes", "2,500", m(BS, 2500), m(BS, 2500, "ten")), row("Ben, the slow copy writes, blocks", "2,500", m(C, 2500), m(C, 2500, "ten")), row("Ben, the slow copy writes, scattered", "2,500", m(CS, 2500), m(CS, 2500, "ten")),
           row("Ben, a copy that never moves writes, blocks", "2,500", m(N, 2500), m(N, 2500, "ten")), row("Ben, we write: strengths of waves, blocks", "500", m(W, 500), m(W, 500, "ten")), row("a rule that measures waves", "0", f(PLAIN.mean()), f(rival(rule, k="10").mean())),
           row("the same rule, improved form (section 7)", "0", f(BLUR.mean()), f(rival(blur, k="10").mean())), row("an untrained encoder", "0", m(B, 0), m(B, 0, "ten"))]
def guard(n, k): r = G[k]; s = at(r, 1500, "spread_target"); return row(n, f(at(r, 1500, "loss").mean(), 3), f"{f(s.mean(), 3)} ({f(s.min(), 3)} to {f(s.max(), 3)})", m(r, 1500), m(r, 1500, "ten"))
holds = np.array([[h[0] for h in r["target_holds"]] for r in C]); steps = C[0]["steps"]
lateshift = max(s for s, h in zip(steps, holds.mean(0)) if h < 0.01)
share = {re.match(r"four blocks of (.*?), (\w+) *:", q).groups(): float(re.search(r"targets, ([\d.]+) of them", q)[1]) for q in (CODE / "holes.stdout.txt").read_text(encoding="utf8").splitlines() if q.startswith("four blocks")}
pc = lambda size, how: f"{round(100 * share[size, how])}%"
start, start10, rule2, rule10 = m(B, 0), m(B, 0, "ten"), f(PLAIN.mean()), f(rival(rule, k="10").mean())
lossC, lossB, plainB, plainC = (f(at(C, 2500, "loss").mean()), f(at(B, 2500, "loss").mean()), f((at(B, 2500, "spread_target") ** 2).mean()), f((at(C, 2500, "spread_target") ** 2).mean()))
def tuning(t, how, r):
    q = pick(d, search=True, target=t, how=how, rate=r); return f(np.mean([(at(q, 1500) + at(q, 2000)) / 2]))

# The verdict words of the page, checked against the unrounded intervals.
assert settled(at(W, 500) - at(P, 500)) and settled(at(C, 2500) - at(B, 2500)) and settled(at(CS, 1500) - at(BS, 1500)), "settled leads"
assert not settled(at(CS, 2500) - at(BS, 2500)) and not settled(at(CS, 2500, "ten") - at(BS, 2500, "ten")) and not settled(at(C, 2500) - at(CS, 2500)), "level with scattered holes"
assert not settled(PLAIN - at(C, 2500)), "plain rule level with the slow copy"
assert settled(at(BS, 2500) - PLAIN) and at(BS, 2500).mean() > PLAIN.mean(), "plain rule behind scattered brightness"
assert not settled(at(BS, 2500) - BLUR), "improved rule level with scattered brightness"
assert not settled(BLUR - at(C, 2500)), "improved rule level with the slow copy"
assert settled(BLUR - PLAIN) and BLUR.mean() > PLAIN.mean(), "improvement on quilts small but settled"
assert settled(at(W, 500) - PLAIN) and settled(at(BC, 2500) - at(B, 2500)) and not settled(at(CC, 2500) - at(C, 2500)), "seams"
assert settled(at(CC, 2500) - at(BC, 2500)) and settled(rival(blur, "cloth") - at(CC, 2500)), "uncut cloth"
assert at(G["one-sided"], 500, "loss").max() < 0.001, "loss practically 0 after 500 steps"
assert at(G["one-sided"], 1500, "spread_target").max() < 0.005, "spread below 0.005 in all ten runs"
assert lossB == plainB, "brightness loss equals its plain answer: nothing was learned"
assert max(at(G[k], 1500, "ten").mean() for k in ("slow-copy", "one-sided", "told-where")) < at(B, 0, "ten").mean(), "below the start"

v = dict(
    waves=f"the strengths name {m(W, 500)} of new quilts rightly, those asked for the strengths with their place {m(P, 500)}. An untrained encoder has {start}. The difference is {gap(at(W, 500) - at(P, 500))}.",
    rule=f"already names {rule2} of the quilts, and {rule10} with ten labels of each cloth.",
    lateshift=f"For {lateshift} steps it holds next to no cloth.", holdcopy=f"after 2,500 steps it is {f(holds[:, -1].mean())} on average.",
    copyclimb=f"from {m(C, 500)} after 500 steps to {m(C, 2500)} after 2,500.",
    still=f"goes from {start} to {m(N, 2500)}. And the hand-made strengths hold only {f(np.mean([r['target_holds'][-1][0] for r in W]))} and teach best of all.",
    bright=f"gets the network nowhere: {m(B, 2500)} after 2,500 steps", e2=f"The slow copy is ahead by {gap(at(C, 2500) - at(B, 2500))}.",
    quiltrows=", ".join(quilt),
    e3=f"brightness ends level with the slow copy: the difference is {gap(at(CS, 2500) - at(BS, 2500))}.",
    e3ten=f"brightness has the higher average, {m(BS, 2500, 'ten')} against {m(CS, 2500, 'ten')}, and that is not settled either, {gap(at(CS, 2500, 'ten') - at(BS, 2500, 'ten'))}.",
    e3mid=f"After 1,500 steps the slow copy was ahead by {gap(at(CS, 1500) - at(BS, 1500))}", copyrange=f"lie between {f(at(C, 2500).min())} and {f(at(C, 2500).max())}",
    rulecopy=f"level with the slow copy on whole blocks: the difference, {gap(PLAIN - at(C, 2500))}, is not settled.",
    rulebehind=f"slightly behind brightness on scattered holes in its plain form, by {gap(at(BS, 2500) - PLAIN)}. In the improved form of section 7 the gap is {gap(at(BS, 2500) - BLUR)}, not settled.",
    rule10b=f"With ten labels it has {rule10}, and no learned description does better on average.", waverule=f"does pass it, by {gap(at(W, 500) - PLAIN)} with two labels.",
    tuneblocks=f"from {tuning('slow-copy', 'blocks', 1e-3)} to {tuning('slow-copy', 'blocks', 2e-3)} with blocks", tunescattered=f"from {tuning('slow-copy', 'scattered', 1e-3)} to {tuning('slow-copy', 'scattered', 2e-3)} with scattered holes",
    tunebright=f"from {tuning('brightness', 'blocks', 1e-3)} to {tuning('brightness', 'blocks', 2e-3)} there",
    flowloss=f"The slow copy’s loss is {lossC} and the pixel loss is {lossB}", flowplain=f"For brightness that costs {plainB}, so nothing was learned. For the slow copy it costs {plainC}.",
    guardcaption=f"An untrained encoder names {start} with 2 labels and {start10} with 10",
    guardrows=", ".join(guard(n, k) for n, k in (("all parts", None), ("both sides corrected (so no slow copy either)", "one-sided"), ("no slow copy", "slow-copy"), ("not told where", "told-where"))),
    onesided=f"the loss is practically 0 after 500 steps. The spread falls below 0.005 in all ten runs", one10=f"With ten labels it names {m(G['one-sided'], 1500, 'ten')} of the quilts, while the same encoder before any training names {start10}.",
    nocopy=f"the spread falls to {f(at(G['slow-copy'], 1500, 'spread_target').mean())} and stays about there. With ten labels the score is {m(G['slow-copy'], 1500, 'ten')}, again below the start.",
    holes=f"it is {pc('15% to 20%', 'blocks')}. Scatter equally many holes, and it is {pc('15% to 20%', 'scattered')}. Small blocks of 5 to 8% lie between, with {pc('5% to 8%', 'blocks')}.",
    blocks=f"it reached {m(C, 2500)} with blocks and {m(CS, 2500)} with scattered holes, a difference of {gap(at(C, 2500) - at(CS, 2500))}.",
    where=f"It names {m(G['told-where'], 1500, 'ten')} with ten labels, against {m(G[None], 1500, 'ten')} with all parts and {start10} without any training.",
    whereloss=f"The loss stays high, at {f(at(G['told-where'], 1500, 'loss').mean())},", climb=f"had begun to climb by the end ({f(at(G['told-where'], 1500).max())} with two labels)",
    seams=f"The seams cost brightness {gap(at(BC, 2500) - at(B, 2500))}. They cost the slow copy nothing that we can see: {gap(at(CC, 2500) - at(C, 2500))}. The two changes differ by {gap((at(BC, 2500) - at(B, 2500)) - (at(CC, 2500) - at(C, 2500)))}.",
    cloth=f"On uncut cloth it is behind by only {gap(at(CC, 2500) - at(BC, 2500))}. Early on it is even ahead: after 500 steps it has {m(BC, 500)} and the slow copy {m(CC, 500)}.",
    plaincloth=f"on uncut cloth, with {f(rival(rule, 'cloth').mean())}.", blur=f"The improved rule names {f(rival(blur, 'cloth').mean())} with two labels, {gap(rival(blur, 'cloth') - at(CC, 2500))} more than the slow copy.",
    blurquilts=f"the improvement is small but settled: {f(BLUR.mean())} instead of {rule2}, a gain of {gap(BLUR - PLAIN)}.",
    closingrows=", ".join(closing),
    answer=f"and level with Ana’s scattered holes in its improved form (behind by {f((at(BS, 2500) - PLAIN).mean())} in the plain form we planned), at the step sizes we tried.",
    readiness=f"and level with Ana’s scattered holes in its improved form (behind by {f((at(BS, 2500) - PLAIN).mean())} in the plain form we planned), with two labels and at the step sizes we tried.",
    context_share=(CODE / "context_share.stdout.txt").read_text().rstrip(), under_the_cat=(CODE / "under_the_cat.stdout.txt").read_text().rstrip())
assert best and all(r == 2e-3 for r in best.values())
