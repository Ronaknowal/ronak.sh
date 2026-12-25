"""python -B check_claims.py : the sentences of section 8, checked against every shipped run."""
import json, os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
PUB = os.path.join(ROOT, "public/learn-code/decision-transformer"); os.chdir(PUB); sys.path.insert(0, PUB)
import numpy as np, compare as c
R = c.load(); got = lambda n, a: np.array([r["arms"][a]["received"] for r in R[n]]).round(6)
at = lambda n, a, ask: np.array([r["arms"][a]["curve"][c.ASKS.index(ask)] for r in R[n]]).round(6)
def say(text, ok): print("ok   " if ok else "WRONG", text); assert ok
NN, TR, CL, SC, BC, BS = "number network", "transformer", "clone", "sequence clone", "best-trips clone", "best-trips sequence clone"
PO = "present-only transformer"; near = lambda a, b: bool(np.all(np.abs(np.asarray(a, float) - b) < .006))
say("runs 10/10/20/10/10", [len(R[n]) for n in c.PLAN] == [10, 10, 20, 10, 10])
say("steady whole: clone 12, others 21 in all", (got("steady-whole", CL) == 12).all() and all((got("steady-whole", a) == 21).all() for a in (NN, TR, BC)))
say("asked 9 or 15 the number network gives 9 and 15", (at("steady-whole", NN, 9) == 9).all() and (at("steady-whole", NN, 15) == 15).all())
v = at("steady-whole", TR, 60); say("transformers asked 60, steady: 21 in 6, 18 in 1, 9 in 3", [(v == k).sum() for k in (21, 18, 9)] == [6, 1, 3])
gone = lambda n, a: np.array([c.reached(r["arms"][a]["did"]) for r in R[n]])
say("lucky: all 20 to the Opera", gone("lucky-whole", NN).all() and gone("lucky-whole", TR).all())
say("lucky, asked 21: all 20 receive 21", np.allclose(np.r_[at("lucky-whole", NN, 21), at("lucky-whole", TR, 21)], 21))
g = got("lucky-whole", BC); say("best-trips clone 21 in 8, 6 in 2; interval 44 to 97", (g == 21).sum() == 8 and (g.round() == 6).sum() == 2 and [round(100 * x) for x in c.exact(8, 10)] == [44, 97])
def row(a, i, m, d, lo, hi):
    x = got("lucky-whole", a); y = x - got("lucky-whole", CL); l, h = c.interval(y)
    say(f"lucky table, {a}", [round(t, 1) for t in (c.iqm(x), x.mean(), c.iqm(y), l, h)] == [i, m, d, lo, hi])
row(BC, 21, 18, 9, 1.5, 9); row(NN, 6, 5.7, -6, -6.3, -6); row(TR, 6, 5.9, -6, -6.1, -6)
y = got("lucky-whole", BC) - got("lucky-whole", TR); say("best-trips clone minus transformer 15 (7.5 to 15.1)", [round(t, 1) for t in (c.iqm(y), *c.interval(y))] == [15, 7.5, 15.1])
sh = {s: np.array([r["other_shares"][s] for r in R["lucky-whole"]]).round(6) for s in ("0.05", "0.2", "0.4")}
say("shares: 6 in 8 of 10; 12 to 21; 12", (sh["0.05"].round() == 6).sum() == 8 and (sh["0.2"].min(), sh["0.2"].max()) == (12, 21) and (sh["0.4"] == 12).all())
lucky = np.array([r["lucky_pages"] for r in R["few-lucky"]])
say("few lucky: 0 to 2 pages, none in 5 of 20; about 12 in whole", (lucky.min(), lucky.max(), (lucky == 0).sum()) == (0, 2, 5) and round(np.mean([r["lucky_pages"] for r in R["lucky-whole"]])) == 12)
say("few lucky, 15 notebooks with a 30: 14 and 0 to the Opera; none of the other 5", (gone("few-lucky", NN)[lucky > 0].sum(), gone("few-lucky", TR)[lucky > 0].sum(), gone("few-lucky", NN)[lucky == 0].sum() + gone("few-lucky", TR)[lucky == 0].sum()) == (14, 0, 0))
say("intervals 14 of 15, 0 of 15", [round(100 * x) for x in c.exact(14, 15) + c.exact(0, 15)] == [68, 100, 0, 22])
say("no lucky page: 21 but for one transformer with 9; transformers with a lucky page 21", (got("few-lucky", NN)[lucky == 0] == 21).all() and sorted(got("few-lucky", TR)[lucky == 0]) == [9, 21, 21, 21, 21] and (got("few-lucky", TR)[lucky > 0] == 21).all())
say("halves asked 12: 12 in all", (at("steady-halves", NN, 12) == 12).all() and (at("steady-halves", TR, 12) == 12).all())
say("halves asked 21: below 12 in 7 and 4", ((at("steady-halves", NN, 21) < 12).sum(), (at("steady-halves", TR, 21) < 12).sum()) == (7, 4) and [round(100 * x) for x in c.exact(7, 10) + c.exact(4, 10)] == [35, 93, 12, 74])
top = sorted(max(r["arms"][NN]["curve"]) for r in R["steady-halves"]); say("halves: no transformer above 12; number networks 18, 18, 21", max(max(r["arms"][TR]["curve"]) for r in R["steady-halves"]) < 12.001 and np.allclose(top[-3:], [18, 18, 21]) and top[-4] < 12.001)
b = [r["arms"][NN]["curve"] for r in R["steady-halves"] if max(r["arms"][NN]["curve"]) > 20][0]; say("the one: 24 gives 21, 21 gives 18, 30 gives 9", np.allclose([b[c.ASKS.index(k)] for k in (24, 21, 30)], [21, 18, 9]))
say("poster: transformer and best-trips sequence clone 21 in all; one ingredient at most 16.5; present-only and number 15 in all", (got("poster", TR) == 21).all() and (got("poster", BS) == 21).all() and max(got("poster", a).max() for a in (CL, NN, SC, PO)) == 16.5 and (got("poster", PO) == 15).all() and (got("poster", NN) == 15).all())
say("poster table", near([c.iqm(got("poster", CL)), got("poster", CL).mean(), c.iqm(got("poster", SC)), got("poster", SC).mean()], [14.25, 13.8, 11.85, 10.95]))
gap = got("poster", SC) - got("poster", CL)
say("sequence clone 3 below the clone in 4, 3 above in 1; -1.95 (-7.5 to 1.05)", ((gap <= -3).sum(), (gap >= 3).sum()) == (4, 1) and near([c.iqm(gap), *c.interval(gap)], [-1.95, -7.5, 1.05]))
w = [json.load(open(f"runs/first-search/wider-on-same-notebooks/{b}.json"))["rows"] for b in ("lucky-whole", "steady-halves")]
say("first search: 8, then 10 of 10 to the Opera; 7, then 4 below 12", (sum(c.reached(r["first_did"]) for r in w[0]), sum(c.reached(r["wider_did"]) for r in w[0]), sum(r["first_curve"][7] < 11.999 for r in w[1]), sum(r["wider_curve"][7] < 11.999 for r in w[1])) == (8, 10, 7, 4))
O = json.load(open("runs/after-the-finals/other-settings.json")); T = O["transformer"]
pick = lambda n, u: [r for r in T if r["notebook"] == n and r["updates"] == u and r["seed"] >= 2000]
for u, want in ((2400, (8, 7, 0)), (3000, (8, 9, 0)), (4800, (10, 9, 3))):
    say(f"step 1e-4, {u}: Opera, below 12, few lucky", (sum(c.reached(r["did"]) for r in pick("lucky-whole", u)), sum(r["received"] < 11.999 for r in pick("steady-halves", u)), sum(c.reached(r["did"]) for r in pick("few-lucky", u) if r["lucky_pages"])) == want and [len(pick(n, u)) for n in ("lucky-whole", "steady-halves", "few-lucky")] == [10, 10, 20])
say("step 1e-4: the others on the lucky street received 21", all(c.reached(r["did"]) or abs(r["received"] - 21) < 1e-6 for u in (2400, 3000, 4800) for r in pick("lucky-whole", u)))
say("halves: never above 12 at 1e-4", max(r.get("most_over_all_numbers") or max(r["curve"]) for u in (2400, 3000, 4800) for r in pick("steady-halves", u)) < 12.001)
say("poster 21 in 10 of 10 at 2400 and 4800, none at 3000", all(len(pick("poster", u)) == 10 and all(abs(r["received"] - 21) < 1e-6 for r in pick("poster", u)) for u in (2400, 4800)) and not pick("poster", 3000))
loss = np.mean([r["loss"] for r in O["transformer_loss_on_tuning_notebooks"] if r["updates"] == 3000]); say("loss 0.2499 at 3000, 0.2520 at 4800", round(loss, 4) == .2499 and round(np.mean([r["loss"] for r in T if r["seed"] < 1000 and r["updates"] == 4800]), 4) == .252)
B = [r for r in O["best_trips_clone"] if (r["lr"], r["updates"]) == (3e-3, 200)]; say("best-trips clone, 200 updates: 0.3845; 21 in 7", round(np.mean([r["loss"] for r in B if r["notebook"] == "steady-whole"]), 4) == .3845 and sum(abs(r["received"] - 21) < 1e-6 for r in B if r["notebook"] == "lucky-whole") == 7)
straight = lambda n, a: sum(r["arms"][a]["did"].startswith("oo") for r in R[n]); say("planned count, straight there: 13, 0, 10, 10", [straight("few-lucky", NN), straight("few-lucky", TR), straight("lucky-whole", NN), straight("lucky-whole", TR)] == [13, 0, 10, 10])
u = [np.mean([r["arms"][a]["untrained"] for r in R[n]]) for n in c.PLAN for a in c.PLAN[n][0]]
say("untrained means about 2 to 4.5", (round(min(u)), round(max(u), 1)) == (2, 4.5))
print("largest untrained mean", round(max(u), 3))
W = json.load(open("runs/after-the-finals/other-draws.json"))["transformer"]
for k in (500, 900):
    a = [r for r in W if r["training_seed"] - r["seed"] == k]; L, H = [r for r in a if r["notebook"] == "lucky-whole"], [r for r in a if r["notebook"] == "steady-halves"]
    say(f"another draw of the training (+{k}): 10 of 10 reach the Opera, 9 straight; 6 of 10 below 12; never above 12", (sum(c.reached(r["did"]) for r in L), sum(r["did"].startswith("oo") for r in L), sum(r["received"] < 12 - 1e-6 for r in H), max(r["most_over_all_numbers"] for r in H) <= 12 + 1e-6) == (10, 9, 6, True))
