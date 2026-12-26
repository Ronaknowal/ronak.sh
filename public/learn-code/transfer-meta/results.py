"""Tables and intervals from runs/final.jsonl and runs/more.jsonl. python results.py"""
import json, pathlib
import numpy as np

HERE = pathlib.Path(__file__).parent
T = {5: 2.7764, 6: 2.5706}                             # 97.5% points of the t distribution for 5 or 6 worlds
KS = ("0", "1", "3", "5", "10", "30", "100")
CELLS = {"0/200": "no agreement, 200 past clients", "1/200": "full agreement, 200", "0/20": "no agreement, 20"}
FIRST = "corrections, one decay"                       # shared plus correction as first searched: eye and corrections under one decay
ALL = "shared plus correction, all steps"
THREE = "practise, three marks"
ORDER = ["one answer", "shared plus correction", ALL, FIRST, "practise", THREE, "same ten", "products", "marks alone", "untrained", "true qualities"]


def load():
    out = {}
    for part in ("final", "more"):                     # more: arms whose setting changed after the first review; they replace the first ones
        for line in open(HERE / "runs" / f"{part}.jsonl"):
            r = json.loads(line)
            if r["common"] == .9:
                continue                               # one world only: not in the tables
            cell = out.setdefault(f"{r['common']:g}/{r['clients']}", {})
            if part == "more" and r["arm"] == "shared plus correction" and r["clients"] == 20:
                cell.setdefault(FIRST, {})[r["world"]] = cell[r["arm"]][r["world"]]
            cell.setdefault(r["arm"], {})[r["world"]] = r
    worlds = sorted(next(iter(out["0/200"].values())))
    assert all(sorted(arm) == worlds for cell in out.values() for arm in cell.values())
    return out, worlds


def gloss():
    rows = [json.loads(line) for line in open(HERE / "runs" / "gloss.jsonl")]
    return {arm: [r["gloss"] for r in sorted(rows, key=lambda r: r["world"]) if r["arm"] == arm] for arm in ("untrained", "one answer", "shared plus correction", "practise", "same ten", "products")}


def control():
    """{(eye, 0 or 1): {marks: mean}}: the learned habit as it is, and with one pull for every direction."""
    rows = [json.loads(line) for line in open(HERE / "runs" / "control.jsonl")]
    return {(eye, even): {K: float(np.mean([r["habit"][K] for r in rows if (r["eye"], r["even"]) == (eye, even)])) for K in KS} for eye in ("practise", "true qualities") for even in (0, 1)}


def scores(rows, habit, K):
    return np.array([rows[w][habit][K] for w in sorted(rows)])


def interval(d):
    half = T[len(d)] * d.std(ddof=1) / np.sqrt(len(d))
    return d.mean(), d.mean() - half, d.mean() + half


S, P, O, G = "shared plus correction", "practise", "one answer", "products"
PAIRS = [("0/200", O, "habit", P, "habit", ("5",)), ("0/200", S, "habit", P, "habit", ("5",)), ("0/200", G, "habit", P, "habit", ("1", "3", "5", "10")),
         ("1/200", S, "habit", O, "habit", ("5",)), ("1/200", O, "habit", P, "habit", ("5",)),
         ("0/20", S, "habit", P, "habit", ("1", "3", "5", "10", "30", "100")), ("0/20", ALL, "habit", P, "habit", ("3", "5", "10", "100")), ("0/20", FIRST, "habit", P, "habit", ("5", "10")),
         ("0/20", G, "habit", S, "habit", ("5",)), ("0/20", G, "habit", P, "habit", ("5",)), ("0/20", "marks alone", "own", S, "habit", ("100",)),
         ("0/200", "same ten", "habit", P, "habit", ("5",)), ("0/200", "same ten", "habit", S, "habit", ("5",)), ("0/20", "same ten", "habit", P, "habit", ("5",)),
         ("0/200", G, "habit", P, "own", ("1", "3", "5", "10")), ("0/200", G, "habit", S, "own", ("1", "3", "5", "10")), ("0/200", G, "habit", THREE, "own", ("1", "3", "5"))]


if __name__ == "__main__":
    out, worlds = load()
    print("Unexplained share of taste, mean of worlds", worlds[0], "to", worlds[-1], "(1 = saying 'no liking either way')")
    for cell, title in CELLS.items():
        for habit, name in (("habit", "learned habit"), ("own", "own rule")):
            print(f"\n{title}: {name}\n{'marks':36s}" + "".join(f"{K:>7s}" for K in KS))
            for arm in ORDER:
                rows = out[cell].get(arm)
                if rows and habit in rows[worlds[0]]:
                    print(f"{arm:36s}" + "".join(f"{scores(rows, habit, K).mean():7.3f}" for K in KS))
    print("\nFar client, half of the taste new: own rule\n" + f"{'marks':36s}" + "".join(f"{K:>7s}" for K in ("0", "10", "30", "100")))
    for arm in ORDER:
        rows = out["0/200"].get(arm)
        if rows:
            print(f"{arm:36s}" + "".join(f"{scores(rows, 'far', K).mean():7.3f}" for K in ("0", "10", "30", "100")))
    print("\nHow much of the new quality can be read off each eye (200 past clients who contradict each other), world by world")
    for arm, v in gloss().items():
        print(f"{arm:36s}", *(f"{x:.2f}" for x in v))
    print("\nThe learned habit as it is, and with the same average but one pull for every direction (200 past clients, no agreement)")
    for (eye, even), row in control().items():
        print(f"{eye + (', one pull' if even else ', learned habit'):36s}" + "".join(f"{row[K]:7.3f}" for K in KS))
    print("\nPaired differences over worlds, mean and 95% t interval (by learned habit unless 'own rule')")
    for cell, a, ha, b, hb, marks in PAIRS:
        for K in marks:
            d = scores(out[cell][a], ha, K) - scores(out[cell][b], hb, K)
            m, lo, hi = interval(d)
            name = f"{a}{' (own rule)' if ha == 'own' else ''} minus {b}{' (own rule)' if hb == 'own' else ''}"
            print(f"{cell:6s}{name:62s}{K:>3s} marks {m:+.3f} [{lo:+.3f}, {hi:+.3f}]", " ".join(f"{v:+.3f}" for v in d))
    one, both, practise = (scores(out["0/200"][a], "habit", "5").mean() for a in (O, S, P))
    print(f"\nshare of the distance from one answer to practising that the correction closes: {(one - both) / (one - practise):.3f}")
    print("\nWhat a straight reading finds in the eye: common direction, two others (range over worlds)")
    for cell in ("0/200", "1/200"):
        for arm in ("untrained", O, S, P):
            h = np.array([out[cell][arm][w]["held"] for w in worlds])
            print(f"{cell:8s}{arm:24s}", "  ".join(f"{h[:, i].mean():.2f} ({h[:, i].min():.2f} to {h[:, i].max():.2f})" for i in range(3)))
