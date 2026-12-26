"""Choose every setting from the tuning runs and save it in settings.json. python choose.py [quiet]

For each cell the setting with the best mean over the tuning worlds that were run; ties go to the first in the list.
Prints the best score of every cell, its setting, and a mark where the best value is the first or last of an
ordered list (for a step size, a ridge or the weight of the past table).
"""
import glob, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
load = lambda pattern: [json.load(open(p)) for p in sorted(glob.glob(os.path.join(HERE, "runs", pattern)))]
mean = lambda rows: sum(rows) / len(rows)


def best(lists):
    """lists: the same list of [setting, score] from each world -> (setting, mean score, marks)"""
    score = [mean([l[i][1] for l in lists]) for i in range(len(lists[0]))]; i = max(range(len(score)), key=lambda k: (score[k], -k))
    s = lists[0][i][0]; marks = ""
    for place in range(len(s)):
        if isinstance(s[place], str): continue
        values = sorted({row[0][place] for row in lists[0]})
        if len(values) > 2 and s[place] in (values[0], values[-1]) and not (s[place] == 0): marks += " first" if s[place] == values[0] else " LAST"
    return s, score[i], marks


def best_rounds(rows_by_world, rounds=None):
    """part B arms: rows [rounds, step, December, right after, change] -> ([rounds, step], December, marks)"""
    keep = [[r for r in rows if rounds is None or r[0] == rounds] for rows in rows_by_world]
    score = [mean([k[i][2] for k in keep]) for i in range(len(keep[0]))]; i = max(range(len(score)), key=lambda k: (score[k], -k))
    steps = sorted({r[1] for r in keep[0]}); n, a = keep[0][i][:2]
    return [n, a], score[i], (" first" if a == steps[0] else " LAST" if a == steps[-1] else "")


if __name__ == "__main__":
    out = {"a": {}, "b": {}}; say = (lambda *a: None) if "quiet" in sys.argv else print
    A = load("a_tune_*.json"); say("Part A, tuning worlds:", len(A))
    for name in [k for k in A[0] if k != "seconds" and all(k in a for a in A)]:
        for case in A[0][name]:
            say(f"  {name:5s} {case:8s}", end="")
            for learner in A[0][name][case]:
                s, v, marks = best([a[name][case][learner] for a in A]); out["a"].setdefault(name, {}).setdefault(case, {})[learner] = s
                say(f" | {learner} {v:.3f} {s}{marks}", end="")
            say()
    for region in ("home", "abroad"):
        Bt = load(f"b_tune_*_{region}.json")
        if not Bt: continue
        say(f"Part B, {region}, tuning worlds:", len(Bt)); o = out["b"].setdefault(region, {})
        for arm, rows in Bt[0][region].items():
            lists = [b[region][arm] for b in Bt]
            if arm == "all":
                s, v, marks = best([[[[r[0]], r[1]] for r in l] for l in lists]); o[arm] = s[0]; say(f"  all at once {v:.3f} step {s[0]}{marks}")
            elif isinstance(rows[0][0], list):
                s, v, marks = best(lists); o[arm] = s; say(f"  {arm:14s} {v:.3f} {s}{marks}")
            else:
                s, v, marks = best_rounds(lists); o[arm] = {"best": s}; line = f"  {arm:9s} best {v:.3f} rounds {s[0]} step {s[1]}{marks}"
                if arm != "plain":
                    s15, v15, m15 = best_rounds(lists, 15); line += f" | with 15 rounds {v15:.3f} step {s15[1]}{m15}"
                    if s15 != s: o[arm]["r15"] = s15
                say(line)
                for n in sorted({r[0] for r in rows}): say(f"      rounds {n:2d}: " + "  ".join(f"{r[1]:g}: {mean([l[i][2] for l in lists]):.3f} ({mean([l[i][3] for l in lists]):.2f}, {mean([l[i][4] for l in lists]):+.2f})" for i, r in enumerate(rows) if r[0] == n))
    json.dump(out, open(os.path.join(HERE, "settings.json"), "w"), indent=1)
