"""Search (gardens 21, 22) and finals (gardens 101 to 112) of the lesson. Lists and rules: the plan written before the search
(lists, choosing rule and success lines), summarised in data-provenance.md.

  python run.py search 21          -> runs/search-21.json   (every setting of every arm)
  python run.py search-more 21     -> runs/search-more-21.json  (lists widened by the rule, see MORE_ below)
  python choose.py                 -> settings.json         (best setting of each arm, lists printed)
  python run.py final 101          -> runs/final-101.json   (chosen settings only, fresh garden)

Scores are shares of right answers on 5-way cards; order of exams: pots in the pile's patches, pots in
new patches, which patch. NumPy, one thread.
"""
import sys, os, json, time, itertools
from crockery import *
from formula import *
from cards import *

here = os.path.dirname(os.path.abspath(__file__))
RUNS = os.path.join(here, "runs")

# ---- the lists, the same for every arm of a kind ----------------------------------------------------
DIALS = (3, 1, .3, .1, .03, .01, .003, 0)
KEEPS = (10, 8, 7, 6, 5, 4)
FORMULA = [(d, k) for k in KEEPS for d in DIALS]                              # 48 settings, first wins a tie
PILE = [(lo, hi, p) for p in (0, .5, 1, 1.5, 2, 3) for lo in (0, 1, 2, 3, 4)
        for hi in (2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 20) if hi > lo]            # directions lo..hi-1, spread ** -p/2
RATES = (.0003, .001, .003, .01, .03)
# Widened after the first search, by the rule fixed beforehand (best at an end of a list and more than .005 above its neighbour):
MORE_KEEPS = (3, 2, 1)
MORE_FORMULA = [(d, k) for k in MORE_KEEPS for d in DIALS]
MORE_WEIGHTS = (.2,)
MORE_PILE = [(0, 1, p) for p in (0, .5, 1, 1.5, 2, 3)]
WEIGHTS = (1, 5, 25)                                                          # names + weight x other knowledge
PENALTIES = (.003, .01, .03, .1, .3, 1, 3, 10, 30, 100, 300, 1000)
GROUP_K = (6, 100, 800, 1600)                                                  # groups as classes
IGNORE_K = (3, 6, 12, 30, 100)                                                 # groups as what to ignore
NAMED = (1, 2, 3, 5, 10, 20)
SUBSETS = ("stain", "part", "glaze", "stain+part", "stain+glaze", "part+glaze", "stain+part+glaze")


class Fast:
    """All settings of one formula at once: the settings differ only in how each direction is scaled."""

    def __init__(self, exams):
        self.exams = exams

    def scores(self, basis, scales2, chunk=48):
        """basis [20, m]; scales2 [m, settings] (squared scale of each direction). -> [settings, exams]."""
        out = np.empty((scales2.shape[1], len(self.exams)))
        for e, (X, S, Q) in enumerate(self.exams):
            Y = X @ basis; c = Y[S].mean(2); yq = Y[Q]
            d2 = (yq[:, :, :, None, :] - c[:, None, None, :, :]) ** 2          # [cards, ways, questions, ways, m]
            shape = d2.shape[:4]; d2 = d2.reshape(-1, d2.shape[-1])
            truth = np.arange(S.shape[1])[None, :, None, None]
            for a in range(0, scales2.shape[1], chunk):
                d = (d2 @ scales2[:, a:a + chunk]).reshape(shape + (-1,))
                out[a:a + chunk, e] = (d.argmin(3) == truth).mean((0, 1, 2))
        return out


def formula_scores(fast, start, unwanted, settings=FORMULA):
    e, u = np.linalg.eigh(start.T @ unwanted @ start); e = np.maximum(e, 0)
    s2 = np.zeros((10, len(settings)))
    for i, (dial, keep) in enumerate(settings):
        s2[:keep, i] = 1 / np.maximum(e[:keep] + dial, 1e-6)
    return fast.scores(start @ u, s2)


def pile_scores(fast, x, settings=PILE):
    w, v = directions(x)
    s2 = np.zeros((D, len(settings)))
    for i, (lo, hi, p) in enumerate(settings):
        s2[lo:hi, i] = 1 / w[lo:hi] ** p
    return fast.scores(v, s2)


class Arms:
    """Everything that is computed from one garden's pile, with a fixed random stream for each piece."""

    def __init__(self, g, part=1.5):
        self.g = g; self.gd = gd = Garden(g, part=part); self.x = x = gd.x0
        self.start = whiten(x)
        self.R = lambda *k: np.random.default_rng([g, *k])
        self._groups = {}

    def groups(self, k, space="raw"):
        """k-means groups of the pile, in the raw readings or in the whitened ones."""
        if (k, space) not in self._groups:
            z = self.x if space == "raw" else self.x @ self.start
            self._groups[k, space] = kmeans(self.R(1, k, space == "raw"), z, k, rounds=25 if k <= 100 else 12, starts=3 if k <= 30 else 1)
        return self._groups[k, space]

    def change(self, subset, stain=2.5):
        kw = dict(stain=stain, stain_on="stain" in subset, part="part" in subset, glaze="glaze" in subset)
        return lambda r, y: self.gd.changed(r, y, **kw)

    def copy_spread(self, subset, stain=2.5):
        """Unwanted spread read off changed copies of the whole pile: spread of (copy - piece)."""
        r = self.R(2, SUBSETS.index(subset), int(stain * 10))
        return np.cov((self.change(subset, stain)(r, self.x) - self.x).T)

    def named(self, n, rep):
        """Spread inside n named pots (8 pieces each), drawn at random from the pile."""
        if n >= 300:
            return within(self.x, self.gd.pot)
        pots = self.R(3, n, rep).choice(300, n, replace=False); s = np.isin(self.gd.pot, pots)
        return within(self.x[s], self.gd.pot[s])

    def purity(self, y):
        """Of two pieces in one group: how often the same pot, the same patch, the same part."""
        r = self.R(4); i, j = r.integers(len(y), size=400000), r.integers(len(y), size=400000)
        s = (y[i] == y[j]) & (i != j); gd = self.gd
        return [float((a[i] == a[j])[s].mean()) for a in (gd.pot, gd.patch, gd.part)]


def practise_side_by_side(a, deals, rates, steps=1500, **kw):
    A0 = np.repeat(a.start[None], len(deals), 0)
    return practise(A0, side_by_side(deals), steps, rates, **kw)


def same_cards(deal, n):
    """Each dealt stream of cards is given to n learners that differ only in their rate."""
    def out():
        s, q = deal()
        return np.repeat(s, n, 0), np.repeat(q, n, 0)
    return out


# ---- search ------------------------------------------------------------------------------------------

def search(g):
    t0 = time.process_time(); a = Arms(g); gd, x, start = a.gd, a.x, a.start
    ex = Exams(gd, g, n1=400, n5=300); fast = Fast(ex.one); res = {}
    five_way = []                                    # (name, deal): practised together below, 5 rates each
    res["directions of the pile"] = pile_scores(fast, x).tolist()
    for s in SUBSETS:
        res[f"copies ({s}), formula"] = formula_scores(fast, start, a.copy_spread(s)).tolist()
    res["copies (stain told as .5), formula"] = formula_scores(fast, start, a.copy_spread("stain", .5)).tolist()
    for space in ("raw", "whitened"):
        for k in GROUP_K:
            y = a.groups(k, space)
            res[f"groups as classes, formula, {space}, k={k}"] = formula_scores(fast, start, within(x, y)).tolist()
            deal = deal_by_groups(a.R(5, k, space == "raw"), x, y)
            res[f"usable groups, {space}, k={k}"] = deal.usable
            five_way.append((f"groups as classes, cards, {space}, k={k}", deal))
    for k in IGNORE_K:
        res[f"groups as what to ignore, k={k}"] = formula_scores(fast, start, between(x, a.groups(k))).tolist()
    res["patch of each piece known, ignored"] = formula_scores(fast, start, between(x, gd.patch)).tolist()
    res["patches named, formula"] = formula_scores(fast, start, within(x, gd.patch)).tolist()
    for n in NAMED + (300,):
        reps = 1 if n == 300 else 4
        res[f"{n} named pots, formula"] = np.mean([formula_scores(fast, start, a.named(n, rep)) for rep in range(reps)], 0).tolist()
    partners = {"stain copies": a.copy_spread("stain"), "6 groups ignored": between(x, a.groups(6)), "patches ignored": between(x, gd.patch)}
    for n in (1, 5):
        for pn, pw in partners.items():
            for wt in WEIGHTS:
                res[f"{n} named pots + {pn}, weight {wt}"] = np.mean([formula_scores(fast, start, a.named(n, rep) + wt * pw) for rep in range(4)], 0).tolist()
    res["card alone"] = [[card_alone(X, S, Q, p) for X, S, Q in ex.one + ex.five] for p in PENALTIES]
    five_way += [("copies (stain), cards", deal_by_copies(a.R(6), x, a.change("stain"))),
                 ("copies (stain+part), cards", deal_by_copies(a.R(8), x, a.change("stain+part"))),
                 ("300 named pots, cards", deal_by_groups(a.R(9), x, gd.pot))]
    n = len(RATES)
    A = practise(np.repeat(start[None], n * len(five_way), 0), same_cards(side_by_side([d for _, d in five_way]), n), 1500, np.tile(RATES, len(five_way)))
    for i, (name, _) in enumerate(five_way):
        res[name] = [ex.of(m) for m in A[i * n:(i + 1) * n]]
    A = practise(np.repeat(start[None], n, 0), same_cards(side_by_side([deal_by_copies(a.R(7), x, a.change("stain"), N=80, M=1)]), n), 1500, RATES)
    res["copies (stain), line-up of 80"] = [ex.of(m) for m in A]
    # the control world without a part effect: its own search, formulas only
    c = Arms(g, part=0.); cf = Fast(Exams(c.gd, g, n1=400, n5=300).one)
    res["no part effect: directions of the pile"] = pile_scores(cf, c.x).tolist()
    res["no part effect: copies (stain), formula"] = formula_scores(cf, c.start, c.copy_spread("stain")).tolist()
    res["no part effect: 300 named pots, formula"] = formula_scores(cf, c.start, c.named(300, 0)).tolist()
    res["processor seconds"] = time.process_time() - t0
    return res


def search_more(g):
    """The widened lists only: the new keep for every formula arm, the new weight for every combination, the new pile settings."""
    t0 = time.process_time(); a = Arms(g); gd, x, start = a.gd, a.x, a.start
    fast = Fast(Exams(gd, g, n1=400, n5=300).one); res = {}
    more = lambda W: formula_scores(fast, start, W, MORE_FORMULA).tolist()
    res["directions of the pile"] = pile_scores(fast, x, MORE_PILE).tolist()
    for s in SUBSETS:
        res[f"copies ({s}), formula"] = more(a.copy_spread(s))
    res["copies (stain told as .5), formula"] = more(a.copy_spread("stain", .5))
    for space in ("raw", "whitened"):
        for k in GROUP_K:
            res[f"groups as classes, formula, {space}, k={k}"] = more(within(x, a.groups(k, space)))
    for k in IGNORE_K:
        res[f"groups as what to ignore, k={k}"] = more(between(x, a.groups(k)))
    res["patch of each piece known, ignored"] = more(between(x, gd.patch))
    res["patches named, formula"] = more(within(x, gd.patch))
    for n in NAMED + (300,):
        res[f"{n} named pots, formula"] = np.mean([formula_scores(fast, start, a.named(n, rep), MORE_FORMULA) for rep in range(1 if n == 300 else 4)], 0).tolist()
    partners = {"stain copies": a.copy_spread("stain"), "6 groups ignored": between(x, a.groups(6)), "patches ignored": between(x, gd.patch)}
    for n in (1, 5):
        for pn, pw in partners.items():
            for wt in WEIGHTS:
                res[f"{n} named pots + {pn}, weight {wt}"] = np.mean([formula_scores(fast, start, a.named(n, rep) + wt * pw, MORE_FORMULA) for rep in range(4)], 0).tolist()
            for wt in MORE_WEIGHTS:      # a new weight: the whole list, old settings first
                res[f"{n} named pots + {pn}, weight {wt}"] = np.mean([formula_scores(fast, start, a.named(n, rep) + wt * pw, FORMULA + MORE_FORMULA) for rep in range(4)], 0).tolist()
    c = Arms(g, part=0.); cf = Fast(Exams(c.gd, g, n1=400, n5=300).one)
    res["no part effect: directions of the pile"] = pile_scores(cf, c.x, MORE_PILE).tolist()
    res["no part effect: copies (stain), formula"] = formula_scores(cf, c.start, c.copy_spread("stain"), MORE_FORMULA).tolist()
    res["no part effect: 300 named pots, formula"] = formula_scores(cf, c.start, c.named(300, 0), MORE_FORMULA).tolist()
    res["processor seconds"] = time.process_time() - t0
    return res


# ---- finals ------------------------------------------------------------------------------------------

def final(g, cut=()):
    t0 = time.process_time(); st = json.load(open(os.path.join(here, "settings.json")))
    a = Arms(g); gd, x, start = a.gd, a.x, a.start; ex = Exams(gd, g, n1=600, n5=300); res = {}
    FIVE = ("raw readings", "directions of the pile, chosen for pots", "copies (stain), formula", "copies (stain+part), formula",
            "groups as what to ignore", "copies (stain), cards", "300 named pots, cards")
    def put(name, A):
        res[name] = {"one": ex.of(A)}
        if name in FIVE:
            res[name]["five"] = ex.of(A, five=True)
    F = lambda name, W, key=None: put(name, scale_down(start, W, *st[key or name]["setting"]))
    put("raw readings", np.eye(D)); put("whitened start (10 directions)", start)
    put("directions of the pile, chosen for pots", whiten(x, *st["directions of the pile"]["pots"]))
    put("directions of the pile, chosen for patches", whiten(x, *st["directions of the pile"]["patches"]))
    put("three strongest directions, unscaled", whiten(x, 0, 3, 0))
    put("strongest 2 directions dropped, next 8 whitened", whiten(x, 2, 10, 1))
    res["card alone"] = {"one": [card_alone(X, S, Q, p) for (X, S, Q), p in zip(ex.one, st["card alone"]["penalties"][:3])],
                         "five": [card_alone(X, S, Q, p) for (X, S, Q), p in zip(ex.five, st["card alone"]["penalties"][3:])]}
    for s in SUBSETS:
        F(f"copies ({s}), formula", a.copy_spread(s))
    F("copies (stain told as .5), formula", a.copy_spread("stain", .5))
    F("copies (stain told as .5), formula at the setting of the true strength", a.copy_spread("stain", .5), "copies (stain), formula")
    y6 = a.groups(6); res["6 groups: same pot, same patch, same part"] = a.purity(y6)
    gk = st["groups as classes, formula"]; F("groups as classes, formula", within(x, a.groups(gk["k"], gk["space"])))
    ik = st["groups as what to ignore"]["k"]
    F("groups as what to ignore", between(x, a.groups(ik)))
    F("6 groups as what to ignore", between(x, y6))
    F("patch of each piece known, ignored", between(x, gd.patch)); F("patches named, formula", within(x, gd.patch))
    for n in NAMED + (300,):
        v = [[ex.of(A), ex.of(A, five=True) if n in (5, 300) else [0, 0]] for A in (scale_down(start, a.named(n, rep), *st[f"{n} named pots, formula"]["setting"]) for rep in range(1 if n == 300 else 8))]
        res[f"{n} named pots, formula"] = {"one": np.mean([u[0] for u in v], 0).tolist(), "five": np.mean([u[1] for u in v], 0).tolist(),
                                           "worst": np.min([u[0] for u in v], 0).tolist(), "draws": [u[0] for u in v]}
    partners = {"stain copies": a.copy_spread("stain"), "6 groups ignored": between(x, y6), "patches ignored": between(x, gd.patch)}
    for n in (1, 5):
        for pn, pw in partners.items():
            s = st[f"{n} named pots + {pn}"]
            v = [ex.of(scale_down(start, a.named(n, rep) + s["weight"] * pw, *s["setting"])) for rep in range(8)]
            res[f"{n} named pots + {pn}"] = {"one": np.mean(v, 0).tolist(), "worst": np.min(v, 0).tolist(), "draws": v}
    # practising. Every learner starts at the whitened start and has its own stream of cards.
    gc, gp = st["groups as classes, cards"]["patches"], st["groups as classes, cards"]["pots"]
    rc = st["copies (stain), cards"]["rate"]
    yr = a.R(10).integers(300, size=len(x))
    learners = [
        ("groups as classes, cards (chosen for patches)", deal_by_groups(a.R(11), x, a.groups(gc["k"], gc["space"])), gc["rate"]),
        ("groups as classes, cards (chosen for pots)", deal_by_groups(a.R(12), x, a.groups(gp["k"], gp["space"])), gp["rate"]),
        ("random groups (300), cards", deal_by_groups(a.R(13), x, yr), .003),
        ("copies (stain), cards", deal_by_copies(a.R(14), x, a.change("stain")), rc),
        ("copies (stain told as .5), cards", deal_by_copies(a.R(15), x, a.change("stain", .5)), rc),
        ("copies (stain+part), cards", deal_by_copies(a.R(16), x, a.change("stain+part")), st["copies (stain+part), cards"]["rate"]),
        ("copies (stain+part+glaze), cards", deal_by_copies(a.R(17), x, a.change("stain+part+glaze")), st["copies (stain+part), cards"]["rate"]),
        ("300 named pots, cards", deal_by_groups(a.R(18), x, gd.pot), st["300 named pots, cards"]["rate"]),
    ]
    A = practise_side_by_side(a, [l[1] for l in learners], [l[2] for l in learners])
    for (name, _, _), m in zip(learners, A):
        put(name, m)
    _, marks = practise(start[None], side_by_side([deal_by_groups(a.R(19), x, y6)]), 1500, [.003], constant=True, marks=(50, 150, 500, 1500))
    res["6 groups as classes, constant rate .003, steps"] = {"0": ex.of(start), **{str(t): ex.of(m[0]) for t, m in marks.items()}}
    if "lineup" not in cut:
        put("copies (stain), line-up of 80", practise(start[None], side_by_side([deal_by_copies(a.R(20), x, a.change("stain"), N=80, M=1)]), 1500, [st["copies (stain), line-up of 80"]["rate"]])[0])
    if "long" not in cut:
        put("copies (stain), cards, 4,500 steps", practise(start[None], side_by_side([deal_by_copies(a.R(14), x, a.change("stain"))]), 4500, [rc])[0])
    # the control world: rim, belly and base do not differ
    c = Arms(g, part=0.); cx = Exams(c.gd, g, n1=600, n5=1)
    res["no part effect"] = {
        "directions of the pile, chosen for pots": cx.of(whiten(c.x, *st["no part effect: directions of the pile"]["pots"])),
        "copies (stain), formula": cx.of(scale_down(c.start, c.copy_spread("stain"), *st["no part effect: copies (stain), formula"]["setting"])),
        "300 named pots, formula": cx.of(scale_down(c.start, c.named(300, 0), *st["no part effect: 300 named pots, formula"]["setting"]))}
    res["processor seconds"] = time.process_time() - t0
    return res


if __name__ == "__main__":
    mode, g = sys.argv[1], int(sys.argv[2])
    os.makedirs(RUNS, exist_ok=True)
    res = search(g) if mode == "search" else search_more(g) if mode == "search-more" else final(g, cut=sys.argv[3:])
    with open(os.path.join(RUNS, f"{mode}-{g}.json"), "w", encoding="utf-8", newline="\n") as f:
        json.dump(res, f, indent=1)
    print(mode, g, "processor seconds", round(res["processor seconds"], 1))
