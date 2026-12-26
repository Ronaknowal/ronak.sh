"""Stage 2, before the plan is frozen: the design reviewer's figures recomputed with the lesson's own programs
on gardens that are used for nothing else (4, 5, 6). Settings are the reviewer's, not searched.
Usage: python pilot.py <garden>   (run from anywhere; reads the programs in public/learn-code/unsup-meta)"""
import sys, os, time, json
here = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(here, "..", "..", "..", "..", "..", "public", "learn-code", "unsup-meta"))
from crockery import *
from formula import *
from cards import *
t0 = time.process_time()
seed = int(sys.argv[1])
out = {}
def run(part=1.5, tag=""):
    gd = Garden(seed, part=part); ex = Exams(gd, seed); x = gd.x0
    start = whiten(x)
    def show(name, A):
        out[tag + name] = ex.of(A); print(f"{tag + name:64s}", " ".join(f"{v:.3f}" for v in out[tag + name]), f" t={time.process_time() - t0:.1f}", flush=True)
    R = lambda *k: np.random.default_rng([seed, *k])
    show("raw readings", np.eye(D))
    show("whitened 10, power 1", start); show("whitened 10, power 1.5", whiten(x, 0, 10, 1.5))
    Wc = np.cov((gd.changed(R(1), x) - x).T)
    Wn = within(x, gd.pot)
    for dial in (0, .1): show(f"copies (stain), formula, dial {dial}", scale_down(start, Wc, dial))
    for dial, keep, power in ((0, 10, 1), (0, 10, 2), (0, 10, 4), (0, 8, 1), (0, 7, 1), (0, 6, 1), (0, 5, 1), (0, 4, 1), (.03, 6, 1), (.03, 5, 1), (0, 6, 2), (0, 5, 2)):
        show(f"300 named pots, formula, dial {dial} keep {keep} power {power}", scale_down(start, Wn, dial, keep, power))
    if tag:
        return
    show("strongest 2 dropped, next 8 whitened", whiten(x, 2, 10, 1))
    for k in (2, 3, 4): show(f"{k} strongest directions, unscaled", whiten(x, 0, k, 0))
    yg = kmeans(R(2), x, 6, starts=3); y12 = kmeans(R(3), x, 12, starts=3)
    i, j = R(4).integers(len(x), size=200000), R(5).integers(len(x), size=200000); s = (yg[i] == yg[j]) & (i != j)
    out["same group: same pot, same patch"] = [float((gd.pot[i] == gd.pot[j])[s].mean()), float((gd.patch[i] == gd.patch[j])[s].mean())]
    print("same group: same pot, same patch", out["same group: same pot, same patch"])
    for dial in (.03, .1): show(f"6 groups as what to ignore, dial {dial}", scale_down(start, between(x, yg), dial))
    for dial, keep in ((0, 7), (.01, 7), (.03, 7), (.03, 8)): show(f"6 groups as what to ignore, dial {dial} keep {keep}", scale_down(start, between(x, yg), dial, keep))
    show("12 groups as what to ignore, dial .1", scale_down(start, between(x, y12), .1))
    Bt = between(x, gd.patch)
    show("patch known, ignored, dial .03", scale_down(start, Bt, .03))
    for dial, keep in ((0, 10), (0, 7), (0, 5), (.1, 7)): show(f"copies (stain), formula, dial {dial} keep {keep}", scale_down(start, Wc, dial, keep))
    Wp = np.cov((gd.changed(R(6), x, part=True) - x).T)
    for dial, keep in ((.01, 10), (.01, 6), (0, 5), (.01, 5)): show(f"copies (stain, part), formula, dial {dial} keep {keep}", scale_down(start, Wp, dial, keep))
    W5 = np.cov((gd.changed(R(7), x, stain=.5) - x).T)
    for dial in (.1, .3, 1): show(f"copies (stain told as .5), formula, dial {dial}", scale_down(start, W5, dial))
    for n in (1, 5):
        v = {k: [] for k in ("alone .03", "+ copies .1", "+ patches ignored .1", "alone .03 keep 5")}
        for rep in range(8):
            pots = R(8, n, rep).choice(300, n, replace=False); s = np.isin(gd.pot, pots); W = within(x[s], gd.pot[s])
            v["alone .03"].append(ex.of(scale_down(start, W, .03))); v["alone .03 keep 5"].append(ex.of(scale_down(start, W, .03, 5)))
            v["+ copies .1"].append(ex.of(scale_down(start, W + Wc, .1))); v["+ patches ignored .1"].append(ex.of(scale_down(start, W + 25 * Bt, .1)))
        for k, a in v.items():
            a = np.array(a); out[f"{n} named pots {k} mean"] = a.mean(0).tolist(); out[f"{n} named pots {k} worst"] = a.min(0).tolist()
            print(f"{n} named pots {k:24s} mean", a.mean(0).round(3), "worst", a.min(0).round(3))
    # practising: seven learners side by side, each with its own cards
    t1 = time.process_time()
    ch = lambda **kw: (lambda r, y: gd.changed(r, y, **kw))
    deals = [deal_by_groups(R(10), x, yg), deal_by_copies(R(11), x, ch()), deal_by_copies(R(12), x, ch(stain=.5)), deal_by_copies(R(13), x, ch(part=True)),
             deal_by_groups(R(14), x, gd.pot), deal_by_groups(R(15), x, gd.pot), deal_by_groups(R(16), x, gd.pot)]
    names = ["6 groups as classes, cards, rate .003", "copies (stain), cards, rate .003", "copies (stain told as .5), cards, rate .003", "copies (stain, part), cards, rate .003",
             "300 named pots, cards, rate .003", "300 named pots, cards, rate .01", "300 named pots, cards, rate .03"]
    A = practise(np.repeat(start[None], 7, 0), side_by_side(deals), 1500, [.003, .003, .003, .003, .003, .01, .03])
    print("seven learners, 1,500 steps: processor s", round(time.process_time() - t1, 2))
    for nm, a in zip(names, A): show(nm, a)
    t1 = time.process_time()
    _, marks = practise(start[None], side_by_side([deal_by_groups(R(20), x, yg)]), 1500, [.003], constant=True, marks=(50, 150, 500, 1500))
    print("one learner, 1,500 steps: processor s", round(time.process_time() - t1, 2))
    for t, a in marks.items(): show(f"6 groups as classes, constant rate .003, {t} steps", a[0])
run(); run(part=0., tag="NO PART EFFECT: ")
out["processor seconds"] = time.process_time() - t0
json.dump(out, open(os.path.join(here, f"pilot-{seed}.json"), "w"), indent=1)
print("processor s", round(out["processor seconds"], 1))
