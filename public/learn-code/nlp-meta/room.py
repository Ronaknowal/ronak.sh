"""One sorting-room world with every arm of the lesson: trained readers, counted tables, ridge on words.

An arm is a function (new shop, K sorted bags, setting) -> accuracy on the shop's exam, with a list of settings.
Every arm is given the same things: the twelve past books, the new shop's K sorted bags and its unsorted notes.
No arm is told the tradition, the closeness or the house style of a shop.

NumPy only, one thread.
"""
import os, pickle
for _name in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS", "NUMEXPR_NUM_THREADS"):
    os.environ.setdefault(_name, "1")
import numpy as np
import shops, reader, plans, codes, tables

C, V = shops.C, shops.V
K_LIST = (0, 2, 5, 10, 20, 50, 100)
NOTES = 200
PLANS = ("one answer", "layer each", "practise layer", "code each", "practise code")
PULLS = (1e-4, 1e-3, 1e-2, .1, 1., 10., 100., 1e3, 1e4)
SMOOTH = (1e-4, 3e-4, .001, .003, .01, .03, .1, .3, 1., 3.)
N0 = (1., 3., 10., 30., 100., 300., 1000., 3000., 10000.)
STRENGTH = (1e-3, 1e-2, .1, 1., 10., 100.)
NOTE_PULLS = PULLS                      # widened after the first tuning run chose both ends of a shorter list
NOTE_WEIGHTS = (.1, .3, 1., 3.)
NOTE_ROUNDS = (1, 3)
SELF_WEIGHTS = (.1, .3, 1., 3.)
SELF_ROUNDS = (1, 2, 5, 10)
TRAIN_DEFAULT = dict(rate=.01, decay=1e-3, steps=1200)


def reader_file(folder, seed, world_tag, plan, st, extra=""):
    name = f"world{seed}_{world_tag}_{plan.replace(' ', '-')}_d{st.get('d', 16)}_m{st.get('m', 6)}_steps{st['steps']}_rate{st['rate']}_decay{st['decay']}{extra}.pkl"
    return os.path.join(folder, name)


class Room:
    def __init__(self, seed, styles=3, w_false=.18, sizes=None, exam=800, keep="runs/readers"):
        self.seed, self.exam_n, self.keep = seed, exam, keep
        self.tag = f"styles{styles}_wfalse{w_false}" + ("" if sizes is None else "_sizes" + "-".join(str(s) for s in sizes[::4]))
        self.chain = shops.Chain(seed, styles=styles, w_false=w_false)
        self.past = self.chain.past_shops()
        self.sizes = [500] * len(self.past) if sizes is None else list(sizes)
        self.books = [shops.book(p, seed, n) for p, n in zip(self.past, self.sizes)]
        self.past_counts = np.stack([tables.counts_by_destination(c, d) for c, d in self.books])
        self.pooled = self.past_counts.sum(0)
        self.past_freq = [shops.frequencies(c).mean(0) for c, _ in self.books]
        # words that every past shop writes: found from the writing alone, no destination used
        self.common = np.flatnonzero(np.min(self.past_freq, 0) > .003)
        self.rest = np.setdiff1d(np.arange(V), self.common)
        self.past_together = [self._together(c) for c, _ in self.books]
        self.readers = {}
        self._ridge = {}
        os.makedirs(keep, exist_ok=True)

    # ------------------------------------------------------------ measures
    def _together(self, counts):
        """Which common word stands in a note with which other word (no destination used), as a flat table."""
        present = (counts > 0).astype(float)
        T = present[:, self.common].T @ present[:, self.rest]
        return (T / max(T.sum(), 1e-12)).ravel()

    def prepare(self, shop, with_world=False):
        """Draw a new shop's exam, its 100 sorted bags, its 200 unsorted notes, and what is measured from the notes."""
        s, seed = shop, self.seed
        s.exam = shops.book(s, seed, self.exam_n, part=1)
        s.sup = shops.book(s, seed, max(K_LIST), part=3)
        s.loose = shops.book(s, seed, NOTES, part=2)[0]
        s.own = {K: tables.counts_by_destination(s.sup[0][:K], s.sup[1][:K]) for K in K_LIST}
        s.freq = shops.frequencies(s.loose).mean(0)
        s.writing = np.array([tables.shared_writing(s.freq, f) for f in self.past_freq])
        s.closest = int(np.argmax(s.writing))
        tg = self._together(s.loose)
        s.together = np.array([float(np.corrcoef(tg, q)[0, 1]) for q in self.past_together])
        s.closest_together = int(np.argmax(s.together))
        # past shops whose writing is close: above the midpoint between the highest and the lowest overlap
        s.close_set = np.flatnonzero(s.writing > (s.writing.max() + s.writing.min()) / 2)
        s.best_exam = float((s.exact_scores(s.exam[0]).argmax(1) == s.exam[1]).mean())
        s.commonest = float(np.bincount(s.exam[1], minlength=C).max() / len(s.exam[1]))
        if with_world:                       # 10,000 fresh bags in four parts, to keep memory low
            right = 0
            for part in (4, 5, 6, 7):
                big = shops.book(s, seed, 2500, part=part)
                right += int((s.exact_scores(big[0]).argmax(1) == big[1]).sum())
            s.best_world = right / 10000
        s.Z = {}
        return s

    def new_shops(self, kind, count=6, with_world=False):
        if kind == "B":
            made = self.chain.new_shops(count, first=200)
        elif kind == "N":
            made = self.chain.new_shops(count, first=300, style=None)
        elif kind == "scrambled":
            made = [self.chain.shop(i % 3, 800 + i, scramble=True, style=i % 3, label=f"scr{i + 1}-{'ABC'[i % 3]}") for i in range(count)]
        else:
            raise ValueError(kind)
        return [self.prepare(s, with_world) for s in made]

    # ------------------------------------------------------------ trained readers
    def train(self, plan, settings=None, shop_list=None, tag="", fixed_random=False, only=None):
        """Train (or load) one reader on the past books. Returns the name it is kept under."""
        st = dict(TRAIN_DEFAULT, **(settings or {}))
        past = self.past if shop_list is None else shop_list
        sizes = self.sizes if shop_list is None else [self.sizes[self.past.index(p)] for p in shop_list]
        name = plan + tag
        path = reader_file(self.keep, self.seed, self.tag, plan, st, tag.replace(" ", "-") + ("_only%d" % only if only is not None else ""))
        if os.path.exists(path):
            self.readers[name] = pickle.load(open(path, "rb"))
            return name
        if plan in ("one answer", "layer each", "one shop"):
            E, bar, _ = plans.train(plan, past, self.seed, sizes, st, only=only)
            got = dict(E=E, start=bar)
        elif plan == "practise layer":
            E, bar, pull = plans.train("practise", past, self.seed, sizes, st)
            got = dict(E=E, start=bar, pull=pull)
        else:
            M = codes.train(plan, past, self.seed, sizes, st, fixed_random=fixed_random)
            got = dict(E=M["E"], R=M["R"], zstart=M["start"], codes=M["codes"], pull=M["pull"],
                       start=codes.layer_of(M["R"], M["start"]))
        pickle.dump(got, open(path, "wb"))
        self.readers[name] = got
        return name

    def _Z(self, name, s):
        if name not in s.Z:
            E = self.readers[name]["E"]
            Zn = reader.describe(E, shops.frequencies(s.loose))
            s.Z[name] = (reader.describe(E, shops.frequencies(s.exam[0])), reader.describe(E, shops.frequencies(s.sup[0])),
                         reader.one_hot(s.sup[1]), Zn, Zn.T @ Zn)
        return s.Z[name]

    @staticmethod
    def _acc(Zexam, layer, dest):
        return float(((Zexam @ layer).argmax(1) == dest).mean())

    def net_layer(self, name):
        """Refit the whole last layer ((d + 1) x C numbers) on the K bags, pulled towards the reader's own layer."""
        def f(s, K, setting):
            Ze, Zs, Ys, _, _ = self._Z(name, s)
            start = self.readers[name]["start"]
            layer = start if K == 0 else reader.pulled_layer(Zs[:K], Ys[:K], start, setting[0])[0]
            return self._acc(Ze, layer, s.exam[1])
        return f, [(p,) for p in PULLS], lambda g: g

    def net_layer_notes(self, name):
        """As net_layer, then the reader labels the shop's unsorted notes itself and the layer is refitted on them too."""
        def f(s, K, setting):
            pull, weight, rounds = setting
            Ze, Zs, Ys, Zn, ZnZn = self._Z(name, s)
            start = self.readers[name]["start"]
            layer = start if K == 0 else reader.pulled_layer(Zs[:K], Ys[:K], start, pull)[0]
            A = Zs[:K].T @ Zs[:K] + weight * ZnZn + pull * np.eye(Zs.shape[1])
            B0 = Zs[:K].T @ Ys[:K] + pull * start
            for _ in range(rounds):
                Yn = reader.one_hot((Zn @ layer).argmax(1))
                layer = np.linalg.solve(A, B0 + weight * (Zn.T @ Yn))
            return self._acc(Ze, layer, s.exam[1])
        grid = [(p, w, r) for p in NOTE_PULLS for w in NOTE_WEIGHTS for r in NOTE_ROUNDS]
        return f, grid, lambda g: (g[0], -g[1], -g[2])

    def net_code(self, name):
        """Fit only the code (m numbers), pulled towards the reader's starting code."""
        def f(s, K, setting):
            Ze, Zs, Ys, _, _ = self._Z(name, s)
            M = self.readers[name]
            z = M["zstart"] if K == 0 else codes.solve_code(Zs[:K], Ys[:K], M["R"], M["zstart"], setting[0])[0]
            return self._acc(Ze, codes.layer_of(M["R"], z), s.exam[1])
        return f, [(p,) for p in PULLS], lambda g: g

    def net_lookup(self, name):
        """No fitting: K = 0 the code of the past shop with the closest writing; K > 0 the past code that reads
        the K sorted bags best (ties: the closer writing)."""
        def f(s, K, setting):
            Ze, Zs, Ys, _, _ = self._Z(name, s)
            M = self.readers[name]
            if K == 0:
                best = s.closest
            else:
                d = Ys[:K].argmax(1)
                got = [self._acc(Zs[:K], codes.layer_of(M["R"], z), d) for z in M["codes"]]
                best = max(range(len(got)), key=lambda i: (got[i], s.writing[i]))
            return self._acc(Ze, codes.layer_of(M["R"], M["codes"][best]), s.exam[1])
        return f, [()], lambda g: g

    # ------------------------------------------------------------ counted tables
    def counted(self, start, notes=0, fixed=None):
        """start: None (own bags only), 'all', 'closest', 'close' (all past shops with close writing), or an index.
        notes: how many of the shop's unsorted notes the table labels itself (0: none)."""
        def prior(s):
            if start is None:
                return None
            if start == "all":
                return self.pooled
            if start == "closest":
                return self.past_counts[s.closest]
            if start == "close":
                return self.past_counts[s.close_set].sum(0)
            return self.past_counts[start]

        def f(s, K, setting):
            if start is None:
                if K == 0:
                    return float("nan")
                return tables.table_accuracy(tables.counted_table(s.own[K], setting[0]), s.exam)
            sm, n0 = setting[:2]
            weight, rounds = (setting[2], int(setting[3])) if len(setting) > 2 else (1.0, 5)
            T = tables.counted_table(s.own[K], sm, prior(s), n0, s.loose[:notes] if notes else None, weight, rounds)
            return tables.table_accuracy(T, s.exam)
        if start is None:
            return f, [(sm,) for sm in SMOOTH], lambda g: g
        return f, [(sm, n0) for sm in SMOOTH for n0 in N0], lambda g: (g[1], g[0])

    # ------------------------------------------------------------ ridge on words
    def _W(self, which, strength):
        key = (which, strength)
        if key not in self._ridge:
            books = self.books if which == "all" else [self.books[which]]
            self._ridge[key] = tables.ridge_from_books(books, strength)
        return self._ridge[key]

    def ridge(self, start):
        """start: None (own bags only), 'all' (all past books pooled) or 'closest'."""
        def f(s, K, setting):
            if start is None:
                if K == 0:
                    return float("nan")
                W = tables.ridge_refit(np.zeros((V + 1, C)), (s.sup[0][:K], s.sup[1][:K]), setting[0])
            else:
                W0 = self._W("all" if start == "all" else s.closest, setting[0])
                W = tables.ridge_refit(W0, (s.sup[0][:K], s.sup[1][:K]), setting[1])
            return tables.ridge_accuracy(W, tables.with_one(s.exam[0]), s.exam[1])
        if start is None:
            return f, [(p,) for p in PULLS], lambda g: g
        return f, [(l0, p) for l0 in STRENGTH for p in PULLS], lambda g: (g[1], g[0])

    # ------------------------------------------------------------ the list of arms
    def arms(self, names=None):
        out = {}
        for name in (names or [n for n in PLANS if n in self.readers]):
            out[f"{name} | layer refitted [68]"] = self.net_layer(name)
            out[f"{name} | layer refitted on bags and self-labelled notes [68]"] = self.net_layer_notes(name)
            if "R" in self.readers[name]:
                out[f"{name} | code fitted [6]"] = self.net_code(name)
                if self.readers[name].get("codes") is not None:
                    out[f"{name} | past code looked up [0]"] = self.net_lookup(name)
        out["counted table | own bags only"] = self.counted(None)
        out["counted table | started from all past"] = self.counted("all")
        out["counted table | started from the closest writing"] = self.counted("closest")
        out["counted table | started from all past shops with close writing"] = self.counted("close")
        out["counted table | started from all past, self-labelled notes"] = self.counted("all", NOTES)
        out["ridge on words | own bags only"] = self.ridge(None)
        out["ridge on words | all past pooled, refitted"] = self.ridge("all")
        out["ridge on words | closest writing, refitted"] = self.ridge("closest")
        return out


def peak_memory_mb():
    try:
        import psutil
        return psutil.Process().memory_info().peak_wset / 1e6
    except Exception:
        return float("nan")
