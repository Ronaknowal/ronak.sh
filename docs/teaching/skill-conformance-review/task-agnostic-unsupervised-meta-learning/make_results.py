"""Writes src/learn/data/unsup-meta-results.js from the saved runs of public/learn-code/unsup-meta
(results.json from report.py, settings.json from choose.py). Full digits; the page rounds once, to three."""
import json, os, sys
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "..")
src = os.path.join(root, "public", "learn-code", "unsup-meta")
target = sys.argv[1] if len(sys.argv) > 1 else os.path.join(root, "src", "learn", "data", "unsup-meta-results.js")
R = json.load(open(os.path.join(src, "results.json"))); S = json.load(open(os.path.join(src, "settings.json")))
r4 = lambda v: [r4(a) for a in v] if isinstance(v, list) else v  # no rounding here: the page rounds once
DOTS = ("whitened start (10 directions)", "directions of the pile, chosen for pots", "groups as classes, cards (chosen for patches)", "groups as what to ignore",
        "6 groups as what to ignore", "copies (stain), formula", "copies (stain), cards", "copies (stain+part), formula", "5 named pots, formula",
        "5 named pots + stain copies", "300 named pots, cards", "raw readings", "patch of each piece known, ignored",
        "directions of the pile, chosen for patches")
out = {"arms": {k: {"median": r4(v["median"]), "min": r4(v["min"]), "max": r4(v["max"]), **({"gardens": r4(v["gardens"])} if k in DOTS else {})} for k, v in R["arms"].items()},
       "differences": {k.strip(): {a: r4(v[a]) if a != "ahead" else v[a] for a in ("mean", "low", "high", "ahead")} for k, v in R["differences"].items()},
       "curve": {k: {a: r4(v[a]) for a in ("median", "min", "max")} for k, v in R["curve"].items()},
       "purity": {k: r4(v) for k, v in R["purity"].items()},
       "fall": {k: {a: (r4(v[a]) if a != "lower" else v[a]) for a in ("mean", "low", "high", "lower")} | {"largest": r4(min(v["gardens"]))} for k, v in R["fall"].items()},
       "closed": {k: r4(v) for k, v in R["F5 share of the gap closed by the part"].items()},
       "settings": {k: {a: v[a] for a in ("setting", "k", "space", "weight", "rate", "pots", "patches", "penalties") if a in v} for k, v in S.items()}}
with open(target, "w", encoding="utf-8", newline="\n") as f:
    f.write("/* Written by make_results.py from the saved runs of public/learn-code/unsup-meta. */\nexport default " + json.dumps(out, separators=(",", ":")) + ";\n")
print("written", target, os.path.getsize(target))
