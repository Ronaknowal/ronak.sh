"""Means over the worlds, with t intervals over worlds. Run: python -B rules_report.py"""
import glob
import json
import os
import numpy as np
from scipy.stats import t as student

runs = sorted((json.load(open(name)) for name in glob.glob("runs/rules-*.json")), key=lambda r: r["world"])
later = [r for r in runs if os.path.exists(f"runs/linear-{r['world']}.json")]
for r in later:                                                   # the description added later (added_rule.py)
    added = json.load(open(f"runs/linear-{r['world']}.json"))["mean"]
    for setting, values in added.items():
        r["mean"][setting]["linear map"] = values
print("worlds", [r["world"] for r in runs], "- one training each")


def interval(x):
    x = np.asarray(x, float)
    return x.mean(), student.ppf(0.975, len(x) - 1) * x.std(ddof=1) / np.sqrt(len(x))


def column(kind, setting, rule):
    cell = (lambda r: r["mean"][setting][rule]) if kind == "mean" else (lambda r: r["logistic"][rule])
    return np.array([np.mean(cell(r)) for r in runs])


DIFFERENCES = {}


def compare(words, x):
    m, h = interval(x)
    DIFFERENCES[words.strip()] = [m, h, int((np.asarray(x) > 0).sum()), len(x)]
    print(f"  {words}: {m:+.3f} ({m - h:+.3f} to {m + h:+.3f}), above 0 in {(np.asarray(x) > 0).sum()} of {len(x)} worlds")


settings = list(runs[0]["mean"])
print("nearest class mean:", " | ".join(settings))
for rule in runs[0]["mean"][settings[0]]:
    print(f"  {rule:20s}", " ".join("%.3f +/- %.3f" % interval(column("mean", s, rule)) for s in settings))
print("logistic regression, 5 ways, 5 shots")
for rule in runs[0]["logistic"]:
    print(f"  {rule:20s} %.3f +/- %.3f" % interval(column("logistic", "", rule)))
    compare(f"  {rule}: logistic minus class mean", column("logistic", "", rule) - column("mean", "5 ways, 5 shots", rule))
print("differences of the same worlds and cards, nearest class mean")
for s in settings:
    compare(f"trained encoder minus stroke directions, {s}", column("mean", s, "trained encoder") - column("mean", s, "stroke directions"))
for s in settings if len(later) == len(runs) else []:
    compare(f"linear map minus stroke directions, {s}", column("mean", s, "linear map") - column("mean", s, "stroke directions"))
    compare(f"trained encoder minus linear map, {s}", column("mean", s, "trained encoder") - column("mean", s, "linear map"))
for a, b in (("trained encoder", "untrained encoder"), ("trained encoder", "raw pixels"), ("stroke directions", "raw pixels"),
             ("untrained encoder", "raw pixels"), ("centred pixels", "untrained encoder")):
    compare(f"{a} minus {b}, 5 ways, 1 shot", column("mean", "5 ways, 1 shot", a) - column("mean", "5 ways, 1 shot", b))
for rule in ("raw pixels", "stroke directions", "trained encoder"):
    compare(f"one script minus any scripts, {rule}", column("mean", "one script", rule) - column("mean", "5 ways, 1 shot", rule))
print("shots, 5 ways: class mean / nearest single example")
for rule in ("raw pixels", "stroke directions", "trained encoder"):
    print(f"  {rule:20s}", "  ".join(f"{k}: {np.mean([r['shots'][k]['mean'][rule][3] for r in runs]):.3f} / "
                                      f"{np.mean([r['shots'][k]['nearest'][rule][3] for r in runs]):.3f}" for k in runs[0]["shots"]))
    compare(f"  {rule}: class mean minus nearest example, 5 shots", [r["shots"]["5"]["mean"][rule][3] - r["shots"]["5"]["nearest"][rule][3] for r in runs])
