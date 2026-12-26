"""Turn the per-world result files into one table file, results.json, with full digits.

Run:  python -I -B make_results.py [<folder with the per-world files>] [<output file>]
Every number is a lost share unless its name says otherwise. For each arm and number of
trainings: the mean and the median over worlds of the world means, and the world means
themselves. For each named difference: mean, 95% t interval over the paired world means,
median, and in how many worlds the first arm was better (lower).
"""
import json
import os
import sys
from math import sqrt

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
T975 = {10: 2.2621571628, 20: 2.0930240544}     # t quantiles for 9 and 19 degrees of freedom

W, E1, ET = "winner unchanged", "even soft sheet, penalty 1", "even soft sheet, penalty tuned"
P1, P33, WS33 = "plain shape, default dials", "plain shape, 33 dial settings", "winner's shape, 33 dial settings"
S28 = "all 28 shapes, default dials"
R924, RALL = "random search, all 924", "random search, all-jobs settings"
SR, SO = "shapes in random order, default dials", "shapes in the record's order, default dials"
O924, Q924, QALL = "ranked order of the 924", "random in the good quarter of the 924", "random in the good quarter, all-jobs settings"
WF = "winner first, then random all-jobs settings"

DIFFERENCES = [
    ("all 28 shapes minus winner unchanged", S28, 28, W, 1),
    ("all 28 shapes minus even soft sheet", S28, 28, E1, 1),
    ("winner unchanged minus even soft sheet", W, 1, E1, 1),
    ("winner unchanged minus plain shape at default dials", W, 1, P1, 1),
    ("even soft sheet minus plain shape at default dials", E1, 1, P1, 1),
    ("even soft sheet tuned minus penalty 1", ET, 11, E1, 1),
    ("record's order minus random order of shapes at 4", SO, 4, SR, 4),
    ("record's order minus random order of shapes at 8", SO, 8, SR, 8),
    ("record's order minus random order of shapes at 16", SO, 16, SR, 16),
    ("record's order at 16 minus all 28 shapes", SO, 16, S28, 28),
    ("record's order at 8 minus all 28 shapes", SO, 8, S28, 28),
    ("record's order at 4 minus all 28 shapes", SO, 4, S28, 28),
    ("record's order at 2 minus all 28 shapes", SO, 2, S28, 28),
    ("record's order at 4 minus winner unchanged", SO, 4, W, 1),
    ("record's order at 8 minus winner unchanged", SO, 8, W, 1),
    ("record's order at 8 minus even soft sheet", SO, 8, E1, 1),
    ("search of the 924 at 924 minus at 32", R924, 924, R924, 32),
    ("search of the 924 at 128 minus at 32", R924, 128, R924, 32),
    ("all-jobs search at 128 minus at 32", RALL, 128, RALL, 32),
    ("all-jobs search at 308 minus at 128", RALL, 308, RALL, 128),
    ("all-jobs search minus search of the 924 at 16", RALL, 16, R924, 16),
    ("all-jobs search minus search of the 924 at 32", RALL, 32, R924, 32),
    ("winner unchanged minus search of the 924 at 16", W, 1, R924, 16),
    ("winner unchanged minus search of the 924 at 128", W, 1, R924, 128),
    ("winner unchanged minus all-jobs search at 16", W, 1, RALL, 16),
    ("winner unchanged minus all-jobs search at 32", W, 1, RALL, 32),
    ("winner first then random at 16 minus winner unchanged", WF, 16, W, 1),
    ("winner first then random at 16 minus all-jobs search at 16", WF, 16, RALL, 16),
    ("all 28 shapes minus winner's shape with 33 dial settings", S28, 28, WS33, 33),
    ("winner's shape with 33 dial settings minus winner unchanged", WS33, 33, W, 1),
    ("plain shape with 33 dial settings minus at default dials", P33, 33, P1, 1),
    ("ranked order of the 924 minus good quarter of the 924 at 16", O924, 16, Q924, 16),
    ("ranked order of the 924 at 16 minus record's order of shapes at 16", O924, 16, SO, 16),
    ("all 28 shapes minus all-jobs search at 128", S28, 28, RALL, 128),
    ("all 28 shapes minus all-jobs search at 308", S28, 28, RALL, 308),
]

CONDITIONS = {
    "likeness 0": ("likeness0.0", 20), "likeness 0.5": ("likeness0.5", 20), "likeness 0.9": ("likeness0.9", 20),
    "likeness 0.5, 10 jobs": ("likeness0.5_jobs10", 20), "likeness 0.9, 10 jobs": ("likeness0.9_jobs10", 20),
    "likeness 0.5, 120 jobs": ("likeness0.5_jobs120", 20),
    "likeness 0.5, record of 1": ("likeness0.5_past1", 10), "likeness 0.5, record of 3": ("likeness0.5_past3", 10),
    "likeness 0.5, record of 6": ("likeness0.5_past6", 10), "likeness 0.5, record of 12": ("likeness0.5_past12", 10),
    "likeness 0.5, record of 24, first ten worlds": ("likeness0.5", 10),
}


def paired(first, second):
    d = np.asarray(first) - np.asarray(second)
    n = len(d)
    half = T975[n] * d.std(ddof=1) / sqrt(n)
    return {"mean": float(d.mean()), "low": float(d.mean() - half), "high": float(d.mean() + half),
            "median": float(np.median(d)), "first_better": int((d < 0).sum()), "worlds": n,
            "per_world": [float(v) for v in d]}


def condition(folder, tag, n, first=3601):
    worlds = list(range(first, first + n))
    rows = [json.load(open(os.path.join(folder, f"{tag}_world{w}.json"), encoding="utf-8")) for w in worlds]
    out = {"worlds": worlds, "arms": {}, "arms_median_over_tasks": {}, "differences": {}}
    for name, by in rows[0]["mean"].items():
        out["arms"][name] = {}
        out["arms_median_over_tasks"][name] = {}
        for budget in by:
            values = [r["mean"][name][budget] for r in rows]
            out["arms"][name][budget] = {"mean": float(np.mean(values)), "median": float(np.median(values)),
                                         "per_world": [float(v) for v in values]}
            out["arms_median_over_tasks"][name][budget] = float(np.mean([r["median"][name][budget] for r in rows]))
    for label, a, ba, b, bb in DIFFERENCES:
        out["differences"][label] = paired([r["mean"][a][str(ba)] for r in rows], [r["mean"][b][str(bb)] for r in rows])
    for key in ("variance_share", "price_of_fixing", "shortened_book_share", "along_penalty_default_dials",
                "soft_along_penalty"):
        out[key] = {k: float(np.mean([r[key][k] for r in rows])) for k in rows[0][key]}
    out["soft_penalty_picks"] = {k: int(sum(r["soft_penalty_picks"][k] for r in rows)) for k in rows[0]["soft_penalty_picks"]}
    out["new_tasks"] = int(sum(r["new_tasks"] for r in rows))
    out["best_shape_is_winners_shape"] = int(sum(r["best_shape_is_winners_shape"] for r in rows))
    out["best_shape_is_kept_by_search"] = int(sum(r["best_shape_is_kept_by_search"] for r in rows))
    firsts = ["times", "plus", "larger", "smaller"]
    seconds = ["none", "first x wear", "first x obstacles", "obstacles x wear", "length x wear", "obstacles + wear", "length + obstacles"]
    out["first_shape_of_the_order_is_winners_shape"] = int(sum(
        r["first_shape_in_record_order"] == [firsts.index(r["winner"]["first term"]), seconds.index(r["winner"]["second term"])] for r in rows))
    out["winner_first_term_is_times"] = int(sum(r["winner"]["first term"] == "times" for r in rows))
    out["winner_uses_all_jobs"] = int(sum(r["winner"]["recency"] == 1.0 for r in rows))
    out["winner_second_terms"] = sorted({r["winner"]["second term"] for r in rows})
    out["winner_second_term_is_favourite"] = int(sum(r["winner"]["second term"] == r["favourite_second"] for r in rows))
    if rows[0]["leave_one_task_out_hint"] is not None:
        hints = [r["leave_one_task_out_hint"] for r in rows]
        out["leave_one_task_out_hint"] = {"mean": float(np.mean(hints)), "lowest": float(min(hints)), "highest": float(max(hints))}
        taus = [r["median_kendall_between_past_tasks"] for r in rows]
        out["kendall_between_past_tasks"] = {"median": float(np.median(taus)), "lowest": float(min(taus)), "highest": float(max(taus))}
    out["processor_seconds"] = float(sum(r["processor_seconds"] for r in rows))
    return out


def soft(folder):
    worlds = list(range(3601, 3611))
    rows = [json.load(open(os.path.join(folder, f"soft_likeness0.5_world{w}.json"), encoding="utf-8")) for w in worlds]
    out = {"worlds": worlds, "arms": {}, "differences": {}}
    for name in rows[0]["mean"]:
        values = [r["mean"][name] for r in rows]
        out["arms"][name] = {"mean": float(np.mean(values)), "median": float(np.median(values)),
                             "per_world": [float(v) for v in values]}
    rule = [json.load(open(os.path.join(folder, f"rule_likeness0.5_world{w}.json"), encoding="utf-8")) for w in worlds]
    for r, extra in zip(rows, rule):
        r["mean"]["rule + 0"] = extra["mean"]["rule + 0"]
    values = [r["mean"]["rule + 0"] for r in rows]
    out["arms"]["rule + 0"] = {"mean": float(np.mean(values)), "median": float(np.median(values)),
                               "per_world": [float(v) for v in values]}
    for label, a, b in (("learned start minus even", "start + 0", "even + 0"),
                        ("rule minus learned start", "rule + 0", "start + 0"),
                        ("rule minus even", "rule + 0", "even + 0"),
                        ("learned start minus even, both after 3 steps", "start + 3", "even + 3"),
                        ("learned start minus even, both after 10 steps", "start + 10", "even + 10"),
                        ("learned start minus even, both after 30 steps", "start + 30", "even + 30"),
                        ("even after 10 steps minus even", "even + 10", "even + 0"),
                        ("even after 30 steps minus even after 10", "even + 30", "even + 10"),
                        ("learned start after 10 steps minus learned start", "start + 10", "start + 0")):
        out["differences"][label] = paired([r["mean"][a] for r in rows], [r["mean"][b] for r in rows])
    names = list(rows[0]["learned_start"])
    out["learned_start_mean"] = {k: float(np.mean([r["learned_start"][k] for r in rows])) for k in names}
    out["learned_start_strongest_column"] = [max((k for k in names if k != "log penalty"), key=lambda k: r["learned_start"][k]) for r in rows]
    out["favourite_second"] = [r["favourite_second"] for r in rows]
    out["processor_seconds"] = float(sum(r["processor_seconds"] for r in rows) + sum(r["processor_seconds"] for r in rule))
    return out


def main():
    folder = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "results")
    target = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, "results.json")
    out = {"conditions": {name: condition(folder, tag, n) for name, (tag, n) in CONDITIONS.items()},
           "soft start": soft(folder)}
    # what the first plan compared, on the ten worlds used while the lesson was designed (never final worlds)
    out["conditions"]["likeness 0.5, development worlds 1 to 10"] = condition(
        os.path.join(os.path.dirname(os.path.abspath(folder)), "development-worlds"), "likeness0.5", 10, first=1)
    # the soft programme's "even" must be the same sheet as meta_arch's even soft sheet with penalty 1
    same = np.array(out["soft start"]["arms"]["even + 0"]["per_world"]) - np.array(
        out["conditions"]["likeness 0.5"]["arms"][E1]["1"]["per_world"][:10])
    out["soft start"]["largest gap between the two programs' even sheet"] = float(np.abs(same).max())
    # the learned start beside the other one-training answers, on the same ten worlds
    ten = out["conditions"]["likeness 0.5, record of 24, first ten worlds"]["arms"]
    start = out["soft start"]["arms"]
    for label, a, b in (("learned start minus winner unchanged", start["start + 0"], ten[W]["1"]),
                        ("learned start minus all 28 shapes", start["start + 0"], ten[S28]["28"]),
                        ("learned start after 10 steps minus all 28 shapes", start["start + 10"], ten[S28]["28"]),
                        ("even after 10 steps minus all 28 shapes", start["even + 10"], ten[S28]["28"])):
        out["soft start"]["differences"][label] = paired(a["per_world"], b["per_world"])
    # the bill: the record that matters is 28 shapes at default dials on 24 past tasks.
    # Saving per new task = 28 minus the fewest trainings (of 4, 8, 16) at which shapes in the record's
    # order are "as good" as the whole search: whole interval of the difference inside +-0.02.
    bill = {"record_trainings": 24 * 28, "whole_search_trainings": 28, "margin": 0.02, "by_condition": {}}
    for name in ("likeness 0", "likeness 0.5", "likeness 0.9"):
        reached = None
        for budget in (4, 8, 16):
            d = out["conditions"][name]["differences"][f"record's order at {budget} minus all 28 shapes"]
            if d["low"] > -bill["margin"] and d["high"] < bill["margin"]:
                reached = budget
                break
        saving = None if reached is None else 28 - reached
        bill["by_condition"][name] = {"as_good_from": reached, "saving_per_new_task": saving,
                                      "break_even_new_tasks": None if not saving else -(-bill["record_trainings"] // saving)}
    out["bill"] = bill
    # the world means of single arms stay in the per-world files; the table file keeps them for differences only
    for block in list(out["conditions"].values()) + [out["soft start"]]:
        for by in block["arms"].values():
            for cell in ([by] if "mean" in by else by.values()):
                cell.pop("per_world", None)
    with open(target, "w", encoding="utf-8", newline="\n") as handle:
        json.dump(out, handle, indent=1)
    print("written", os.path.basename(target), "with", len(out["conditions"]), "conditions")


if __name__ == "__main__":
    main()
