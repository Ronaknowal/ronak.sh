"""python -B make_results.py [--pilot] : public/learn-code/prototypes/runs/*.json -> src/learn/data/prototypes-results.js, and a printed summary."""
import json
import os
import sys

import numpy as np
from scipy.stats import t as student

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "../../../..")
CODE = os.path.join(ROOT, "public/learn-code/prototypes")
sys.path.insert(0, CODE)
WORLDS = list(range(1000, 1010))
MAP, STROKES, TILT = "linear map", "stroke directions", "tilt undone"
share = lambda c: c[0] / c[1]


def interval(a, b=None):
    d = np.array(a, float) - (0 if b is None else np.array(b, float))
    return [float(d.mean()), float(student.ppf(.975, len(d) - 1) * d.std(ddof=1) / len(d) ** .5)]


def tidy(x):
    return {k: tidy(v) for k, v in x.items()} if isinstance(x, dict) else [tidy(v) for v in x] if isinstance(x, (list, tuple)) else x if isinstance(x, str) else round(float(x), 5)


def build(part="final", worlds=WORLDS):
    rows = [json.load(open(os.path.join(CODE, "runs", f"{part}-{w}.json"))) for w in worlds]
    names = [n for n in rows[0] if n not in ("world", "part")]
    out = {"worlds": worlds, "shape": {}, "equal": {}, "forms": {}, "uneven": {}, "words": {}}
    for n in names:
        r = [row[n] for row in rows]
        out["shape"][n] = {k: [x[k] for x in r] for k in ("along the line", "directions", "width", "between")}
        for key in ("equal", "forms"):
            if key not in r[0]:
                continue
            out[key][n] = {c: {rule: [share(x[key][c][rule]) for x in r] for rule in r[0][key][c]} for c in r[0][key]}
        if "uneven" not in r[0]:
            continue
        u = [x["uneven"] for x in r]
        by = {k: [(np.array(x["right"][k]) / x["asked"]).tolist() for x in u] for k in u[0]["right"]}
        out["uneven"][n] = {"by": by, "equal": {k: [float(np.mean(v)) for v in w] for k, w in by.items()},
                            "shares": {k: [x["in shares"][k] for x in u] for k in by}}
        if "words" in r[0]:
            out["words"][n] = {c: {k: [share(x["words"][c][k]) for x in r] for k in r[0]["words"][c]} for c in ("0 cards", "1 cards", "2 cards", "5 cards")}
            out["words"][n]["K_w"] = {k: [x["words"]["K_w"][k] for x in r] for k in r[0]["words"]["K_w"]}
            out["words"][n]["different"] = [x["words"]["different descriptions"] for x in r]
    d = out["differences"] = {}
    if "fitted" in out["equal"][MAP]["5 cards"]:
        for n in names:
            for c in ("2 cards", "5 cards", "10 cards"):
                e = out["equal"][n][c]
                for rule in ("fitted", "nearest card", "point closest to all", "average, scaled again, cosine"):
                    d[f"{rule} - average, {n}, {c}"] = interval(e[rule], e["average"])
                if n != MAP:
                    d[f"{MAP} - {n}, average, {c}"] = interval(out["equal"][MAP][c]["average"], e["average"])
        for c in ("2 cards", "5 cards", "10 cards"):
            d[f"average, {TILT} - fitted, {STROKES}, {c}"] = interval(out["equal"][TILT][c]["average"], out["equal"][STROKES][c]["fitted"])
        for n in (MAP, STROKES):
            for c, f in out["forms"][n].items():
                for rule in f:
                    if rule != "average":
                        d[f"{rule} - average, {n}, {c}"] = interval(f[rule], f["average"])
                d[f"forms known - split, {n}, {c}"] = interval(f["forms known"], f["split while it pays"])
                d[f"split - vote, {n}, {c}"] = interval(f["split while it pays"], f["soft vote"])
                d[f"split - nearest, {n}, {c}"] = interval(f["split while it pays"], f["nearest card"])
                d[f"vote - nearest, {n}, {c}"] = interval(f["soft vote"], f["nearest card"])
        for n in out["uneven"]:
            u = out["uneven"][n]
            for rule in u["by"]:
                if rule != "average":
                    for K in (1, 2, 5, 10):
                        at = lambda k: [w[K - 1] for w in u["by"][k]]
                        d[f"{rule} - average, {n}, {K} of 1 to 10"] = interval(at(rule), at("average"))
                    for how in ("equal", "shares"):
                        d[f"{rule} - average, {n}, {how}"] = interval(u[how][rule], u[how]["average"])
        for n in out["words"]:
            for c in ("1 cards", "2 cards", "5 cards"):
                w = out["words"][n][c]
                for k in w:
                    if k != "cards alone":
                        d[f"{k} + cards - cards, {n}, {c}"] = interval(w[k], w["cards alone"])
            z = out["words"][n]["0 cards"]
            d[f"learned - drawn, {n}, 0 cards"] = interval(z["learned from the words"], z["drawn from the words"])
            d[f"both - drawn, {n}, 0 cards"] = interval(z["learned from both"], z["drawn from the words"])
            for k in z:
                d[f"{k} - one card, {n}"] = interval(z[k], out["words"][n]["1 cards"]["cards alone"])
        net = json.load(open(os.path.join(CODE, "runs", "clouds.json")))
        out["clouds"] = {w: {k: [r[k] for r in net if r["trained with"] == w] for k in ("world", "along the line", "directions", "average, 5 cards")} for w in ("untrained", "5 ways", "60 ways")}
        for k in ("along the line", "directions", "average, 5 cards"):
            for w in ("5 ways", "60 ways"):
                d[f"clouds, {w} - untrained, {k}"] = interval(out["clouds"][w][k], out["clouds"]["untrained"][k])
            d[f"clouds, 60 ways - 5 ways, {k}"] = interval(out["clouds"]["60 ways"][k], out["clouds"]["5 ways"][k])
    return out


def show(out):
    m = lambda v: f"{np.mean(v):.4f}"
    for n in out["shape"]:
        print(n, {k: m(v) for k, v in out["shape"][n].items()})
        for key in ("equal", "forms"):
            for c, f in out[key].get(n, {}).items():
                print("   ", c, "  ".join(f"{k} {m(v)}" for k, v in f.items()))
        for k in out["uneven"].get(n, {"by": {}})["by"]:
            print("    uneven", k, " ".join(f"{v:.3f}" for v in np.mean(out["uneven"][n]["by"][k], 0)), "equal", m(out["uneven"][n]["equal"][k]), "shares", m(out["uneven"][n]["shares"][k]))
        for c, f in out["words"].get(n, {}).items():
            print("    words", c, {k: m(v) for k, v in f.items()} if isinstance(f, dict) else f)
    for k, (a, h) in out["differences"].items():
        print(f"{k:75}{100 * a:7.2f} +- {100 * h:.2f}  {'settled' if abs(a) > h else 'NOT settled'}")
    print({w: {k: round(float(np.mean(v)), 4) for k, v in c.items()} for w, c in out.get("clouds", {}).items()})


if __name__ == "__main__":
    pilot = "--pilot" in sys.argv
    out = build("tune", [1090, 1091, 1092]) if pilot else build()
    show(out)
    if not pilot:
        settings = json.load(open(os.path.join(CODE, "settings.json"), encoding="utf8"))
        with open(os.path.join(ROOT, "src/learn/data/prototypes-results.js"), "w", encoding="utf8", newline="\n") as f:
            f.write("// Written by make_results.py from the lesson's programs. Do not edit by hand.\nexport default " + json.dumps(dict(tidy(out), settings=settings), separators=(",", ":")) + ";\n")
