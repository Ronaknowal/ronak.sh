"""Every table on the page, from the saved answers. Each wording counts once: its answers are averaged over its name pairs."""
import json
import sys

import numpy as np

import learners as L
import questions as Q
import worlds as W
from check_test import load_test

TEST, ASKED = load_test(), Q.test_questions()
AT, CELL = np.array([r["at"] for r in ASKED]), np.array([r["cell"] for r in ASKED])
RIGHT = np.array([[r in w["labels"] for r in W.RELATIONS] for w in TEST])
GAP = np.array([Q.gap(dict(wording=w)) for w in TEST])
FAMILIAR = np.array([w["familiar"] for w in TEST])
GROUP = np.array([W.TYPE_PAIRS.index(w["types"]) * 10 + (W.RELATIONS.index(w["cell"]) if w["labels"] else 9) for w in TEST])


def draws(n=10000):
    """Resample wordings inside each kind of wording: rows are draws, entries say how often a wording was taken."""
    rng, out = np.random.default_rng(7), np.zeros((n, len(TEST)), np.int16)
    for g in np.unique(GROUP):
        at = np.flatnonzero(GROUP == g)
        pick = at[rng.integers(len(at), size=(n, len(at)))]
        for col in pick.T:
            np.add.at(out, (np.arange(n), col), 1)
    return out


DRAWS = draws()


def share(p, cut, cell="new"):
    """[wording, relation]: share of the wording's name pairs for which the relation is given."""
    out, hit = np.zeros(RIGHT.shape), (p >= cut)
    for i in range(len(TEST)):
        rows = (AT == i) & (np.char.startswith(CELL, cell))
        if rows.any():
            out[i] = hit[rows].mean(0)
    return out


def parts(h):
    """For each wording: right answers, given answers, stated relations."""
    return np.stack([(h * RIGHT).sum(1), h.sum(1), RIGHT.sum(1)], 1)


def pooled(h, weight=None):
    c = parts(h)
    c = c.sum(0) if weight is None else weight @ c
    return 2 * c[..., 0] / np.maximum(c[..., 1] + c[..., 2], 1e-9)


def macro(h):
    return np.mean([Q.f1([(h[:, j] * RIGHT[:, j]).sum(), h[:, j].sum(), RIGHT[:, j].sum()]) for j in range(7)])


def f_range(hs):
    """Mean F1 over runs or worlds with its interval over wordings."""
    boot = np.mean([pooled(h, DRAWS) for h in hs], 0)
    return np.mean([pooled(h) for h in hs]), *np.percentile(boot, (2.5, 97.5))


def difference(hs, gs):
    boot = np.mean([pooled(h, DRAWS) for h in hs], 0) - np.mean([pooled(g, DRAWS) for g in gs], 0)
    return np.mean([pooled(h) for h in hs]) - np.mean([pooled(g) for g in gs]), *np.percentile(boot, (2.5, 97.5))


def points(d):
    return f"{100 * d[0]:+.1f} [{100 * d[1]:+.1f}, {100 * d[2]:+.1f}]"


def load():
    """Arm -> list of [wording, relation] tables (one for each run), and the raw answers with their cut-offs."""
    z = np.load(Q.RUNS / "arms.npz")
    raw = {str(n): [(p, float(c))] for n, p, c in zip(z["names"], z["test"], z["cuts"])}
    if (Q.RUNS / "cues.npz").exists():         # added after the other results had been seen; see README.md
        order = list(raw)
        raw["cue words"] = [(np.load(Q.RUNS / "cues.npz")["test"], 0.5)]
        at = order.index("word patterns") + 1
        raw = {n: raw[n] for n in order[:at] + ["cue words"] + order[at:]}
    dev = Q.world("dev")
    rate = json.loads((Q.RUNS / "rate.json").read_text())["rate"]
    for labels, key in (("right", "said"), ("distant", "listed")):
        runs = []
        for k in range(3):
            f = Q.RUNS / f"{labels}-{rate:g}-{k}.npz"
            if f.exists():
                g = np.load(f)
                runs.append((g["test"], Q.choose_cut(g["dev"], Q.labels(dev, key)), Q.choose_cut(g["dev"], Q.labels(dev, "said"))))
        if runs:
            raw["fine-tuned" if labels == "right" else "fine-tuned, distant labels"] = runs
    return raw


FLOOR = "types and words between"


def main_table(tab):
    print(f"\nTest: {len(TEST)} wordings the models never saw, five pairs of new names each; {(~RIGHT.any(1)).sum()} wordings state none of the seven relations")
    print(f"{'':28}{'P':>5}{'R':>6}{'F1':>6}  95% interval   macro   F1 minus the floor, points")
    for name, hs in tab.items():
        p = np.mean([(h * RIGHT).sum() / max(h.sum(), 1e-9) for h in hs])
        r = np.mean([(h * RIGHT).sum() / RIGHT.sum() for h in hs])
        f = f_range(hs)
        d = "" if name == FLOOR else points(difference(hs, tab[FLOOR]))
        print(f"{name:28}{p:5.2f}{r:6.2f}{f[0]:6.2f}  [{f[1]:.2f}, {f[2]:.2f}]   {np.mean([macro(h) for h in hs]):5.2f}   {d}")


def by_relation(tab):
    print("\nBy relation: right answers of those stated + false answers (mean over runs)")
    print(f"{'':28}" + "".join(f"{r:>12}" for r in W.RELATIONS))
    print(f"{'stated':28}" + "".join(f"{n:12d}" for n in RIGHT.sum(0)))
    for name, hs in tab.items():
        ok = np.mean([(h * RIGHT).sum(0) for h in hs], 0)
        bad = np.mean([(h * ~RIGHT).sum(0) for h in hs], 0)
        print(f"{name:28}" + "".join(f"{a:7.1f}+{b:<4.1f}" for a, b in zip(ok, bad)))


def splits(tab):
    look = np.array([bool(w["looks"]) for w in TEST])
    none = ~RIGHT.any(1)
    groups = {"gap up to 4": GAP <= 4, "gap 5 or more": GAP >= 5, "familiar": FAMILIAR, "unfamiliar": ~FAMILIAR}
    print("\nF1 on parts of the test (wordings, relations stated)")
    print(f"{'':28}" + "".join(f"{f'{k} ({m.sum()}, {RIGHT[m].sum()})':>26}" for k, m in groups.items()))
    for name, hs in tab.items():
        print(f"{name:28}" + "".join(f"{np.mean([pooled(h, m.astype(int)) for h in hs]):26.2f}" for m in groups.values()))
    print(f"\nFalse answers on wordings that state none: look-alikes ({(look & none).sum()}) and plain ({(none & ~look).sum()})")
    for name, hs in tab.items():
        print(f"{name:28}{np.mean([h[look & none].sum() for h in hs]):8.1f}{np.mean([h[none & ~look].sum() for h in hs]):8.1f}")


def names_question(raw):
    print("\nThe same wordings with different names")
    print(f"{'':28}{'new names':>10}{'known names, new pair':>23}{'seen, fact agrees':>19}{'seen, no fact':>15}{'seen, another fact':>20}")
    for name in ("types only", "names only", "frozen, names hidden", "frozen, names shown", "fine-tuned", "fine-tuned, distant labels"):
        if name not in raw:
            continue
        row = []
        for cell in ("new", "mixed", "agree", "seen:no fact", "other"):
            f = []
            for p, cut, *_ in raw[name]:
                if cell in ("agree", "other"):
                    c = np.zeros(3)
                    for i, r in enumerate(ASKED):
                        if r["cell"].startswith("seen:") and r["cell"] != "seen:no fact":
                            fact = r["cell"][5:]
                            if (fact in r["said"]) == (cell == "agree") and (cell == "other" or r["said"]):
                                h, y = p[i] >= cut, RIGHT[r["at"]]
                                n = 1 / sum(AT[j] == r["at"] and CELL[j] == r["cell"] for j in range(max(0, i - 3), min(len(ASKED), i + 4)))
                                c += n * np.array([(h & y).sum(), h.sum(), y.sum()])
                    f.append(Q.f1(c))
                else:
                    f.append(pooled(share(p, cut, cell)))
            row.append(np.mean(f))
        print(f"{name:28}{row[0]:10.2f}{row[1]:23.2f}{row[2]:19.2f}{row[3]:15.2f}{row[4]:20.2f}")
    print("\nThe sentence does not state the pair's known fact: how often is that fact given? (same wordings, share of answers)")
    for name in ("names only", "frozen, names hidden", "frozen, names shown", "fine-tuned"):
        if name not in raw:
            continue
        seen, new, boot = [], [], []
        for p, cut, *_ in raw[name]:
            a, b = np.zeros(len(TEST)), np.zeros(len(TEST))
            fresh, n = share(p, cut), np.zeros(len(TEST))
            for fact in W.RELATIONS:
                j = W.RELATIONS.index(fact)
                h = share(p, cut, "seen:" + fact)[:, j]
                m = np.array([w["types"] == W.TYPES[fact] and fact not in w["labels"] for w in TEST])
                a, b, n = a + h * m, b + fresh[:, j] * m, n + m
            seen.append((a.sum() / n.sum())), new.append(b.sum() / n.sum())
            boot.append((DRAWS @ (a - b)) / (DRAWS @ n))
        lo, hi = np.percentile(np.mean(boot, 0), (2.5, 97.5))
        print(f"{name:28} seen pair {np.mean(seen):.3f}   new names {np.mean(new):.3f}   difference {100 * (np.mean(seen) - np.mean(new)):+.1f} [{100 * lo:+.1f}, {100 * hi:+.1f}] points")
    print("\nCompany pairs asked in the wrong order (30 wordings, right answer none): share answered acquired")
    for name, runs in raw.items():
        print(f"{name:28}{np.mean([share(p, cut, 'swapped')[:, W.RELATIONS.index('acquired')].sum() / 30 for p, cut, *_ in runs]):.2f}")


def worlds():
    out = {}
    for s in ("1 in 20", "1 in 10", "1 in 4", "scattered"):
        for f in sorted(Q.RUNS.glob(f"worlds-{s.replace(' ', '-')}-*.npz")):
            z = np.load(f)
            for k in z.files:
                if k.endswith("|p"):
                    arm, rule, world, _ = k.split("|")
                    p = z[k][[i for i, x in enumerate(t for t in L.KEY if t[3] == "test") if not x[1]]]      # not the swapped questions
                    cut, right_cut, _ = z[k[:-1] + "cut"]
                    out.setdefault((s, arm, rule), []).append(((p >= cut).astype(float), (p >= right_cut).astype(float)))
    return out


def world_table(floor):
    got = worlds()
    if not got:
        return
    n = len(next(iter(got.values())))
    print(f"\nTen worlds of each kind, names hidden: mean F1 over {n} worlds (lowest to highest), P, R; then minus the same arm with distant labels")
    for s in ("1 in 20", "1 in 10", "1 in 4", "scattered"):
        for arm in ("words", "frozen"):
            base = [h for h, _ in got[s, arm, "distant"]]
            for rule in ("right", "distant", "best", "best full weight", "random"):
                hs = [h for h, _ in got[s, arm, rule]]
                f = [pooled(h) for h in hs]
                p = np.mean([(h * RIGHT).sum() / max(h.sum(), 1e-9) for h in hs])
                r = np.mean([(h * RIGHT).sum() / RIGHT.sum() for h in hs])
                other = np.mean([pooled(h) for _, h in got[s, arm, rule]])
                d = "" if rule == "distant" else points(difference(hs, base))
                print(f"{s:10} {arm:7} {rule:17} {np.mean(f):.2f} ({min(f):.2f} to {max(f):.2f})  P {p:.2f} R {r:.2f}  right-dev cut {other:.2f}  minus floor {points(difference(hs, floor)):24} {d}")


if __name__ == "__main__":
    raw = load()
    tab = {n: [share(p, cut) for p, cut, *_ in runs] for n, runs in raw.items()}
    main_table(tab)
    by_relation(tab)
    splits(tab)
    names_question(raw)
    pairs = [("fine-tuned", "words"), ("fine-tuned", "frozen, names shown"), ("words", "types only"), ("fine-tuned, distant labels", "fine-tuned"),
             ("frozen, names shown", "frozen, names hidden"), ("fine-tuned", FLOOR), ("fine-tuned, distant labels", FLOOR),
             ("fine-tuned", "cue words"), ("fine-tuned", "frozen, names hidden"), ("cue words", "words"), ("cue words", "frozen, names hidden")]
    print("\nPaired differences in F1, points")
    for a, b in pairs:
        if a in tab and b in tab:
            runs = " ".join(f"{100 * (pooled(h) - np.mean([pooled(g) for g in tab[b]])):+.0f}" for h in tab[a])
            print(f"{a} minus {b}: {points(difference(tab[a], tab[b]))}   run by run {runs}")
    world_table(tab[FLOOR])
