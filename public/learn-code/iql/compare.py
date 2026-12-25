"""The comparison on the barrel. Every result is saved per notebook in results/.

python compare.py tune 300     all settings on notebooks 200 to 299 of 300 barrels; writes the chosen ones
python compare.py final 300    the chosen settings on fresh notebooks 1000 to 1099
python compare.py dial 300     IQL with all levels and sharpnesses on the same fresh notebooks, none chosen
python compare.py checks       true averages, one fit or two, cut lines
"""
import json
import sys
from pathlib import Path

import numpy as np
import arms
from barrel import ACTIONS, GAMMA, MONTHS, STORE, best_values, make_notebook, value_of, world
from expectile import expectile
from table_iql import two_fits, weighted_clone

HERE = Path(__file__).parent / "results"
TUNE, FRESH = range(200, 300), range(1000, 1100)
GRIDS = {                                                        # the order settles ties
    "clone": [{}],
    "best_trips": [{"share": x} for x in (0.02, 0.05, 0.1, 0.2, 0.3, 0.5)],
    "one_step": [{"sharpness": x} for x in (0.3, 1, 3, 10, 30, 100)],
    "iql": [{"tau_V": t, "sharpness": x} for t in (0.99, 0.999) for x in (0.3, 1, 3)],
    "allowed_actions": [{"min_share": x} for x in (0.05, 0.1, 0.15, 0.2, 0.3, 0.5)],
    "cql": [{"c_cql": x} for x in (0.01, 0.03, 0.1, 0.3, 0.5, 1)],
}
BEYOND = {("share", 0.02): 0.01, ("share", 0.5): 0.7, ("sharpness", 0.3): 0.1, ("sharpness", 100): 300,
          ("tau_V", 0.999): 0.9999, ("tau_V", 0.99): 0.95, ("sharpness", 3): 10, ("min_share", 0.05): 0.02,
          ("min_share", 0.5): 0.7, ("c_cql", 0.01): 0.003, ("c_cql", 1): 3}


def worth(choice):
    """Exact value, by starting month, of the policy that takes choice[month]."""
    return value_of(np.eye(ACTIONS)[choice])


def run(arm, setting, notebooks):
    return [[int(a) for a in getattr(arms, arm)(book, *numbers, **setting)] for book, numbers in notebooks]


def joined(choices, month=0):
    return np.array([worth(c)[month] > best_values()[month] - 1e-9 for c in np.array(choices)])


def value0(choices):
    return np.array([worth(c)[0] for c in np.array(choices)])


def open_notebooks(barrels, seeds, **how):
    books = [make_notebook(barrels, seed, **how) for seed in seeds]
    return [(book, arms.counts(book)) for book in books]


def rank(entry):
    return (joined(entry["choices"]).sum(), round(value0(entry["choices"]).mean(), 9))


def tune(barrels):
    notebooks, report = open_notebooks(barrels, TUNE), {}
    for arm, grid in GRIDS.items():
        entries = [{"setting": s, "choices": run(arm, s, notebooks)} for s in grid]
        best = max(entries, key=rank)                            # max keeps the first of equals
        edges = {k: (min(g[k] for g in grid), max(g[k] for g in grid)) for k in best["setting"]}
        for k, v in list(best["setting"].items()):               # an edge winner gets one more value beyond
            if len(grid) > 1 and v in edges[k] and (k, v) in BEYOND:
                s = {**best["setting"], k: BEYOND[k, v]}
                entries.append({"setting": s, "choices": run(arm, s, notebooks), "beyond_the_edge": True})
        best = max(entries, key=rank)
        report[arm] = {"chosen": best["setting"], "tried": [
            {"setting": e["setting"], "joined": int(joined(e["choices"]).sum()), "mean_value": round(float(value0(e["choices"]).mean()), 4),
             **({"beyond_the_edge": True} if "beyond_the_edge" in e else {})} for e in entries]}
        print(barrels, arm, best["setting"], report[arm]["tried"][entries.index(best)]["joined"], flush=True)
    save(f"tune-{barrels}.json", report)


def save(name, data):
    HERE.mkdir(exist_ok=True)
    (HERE / name).write_text(json.dumps(data, separators=(",", ":")), encoding="utf-8")


def load(name):
    return json.loads((HERE / name).read_text(encoding="utf-8"))


def final(barrels):
    chosen, notebooks = load(f"tune-{barrels}.json"), open_notebooks(barrels, FRESH)
    empty = sum(int((numbers[0].sum(1) == 0).sum()) for _, numbers in notebooks)
    save(f"final-{barrels}.json", {"seeds": list(FRESH), "months_without_lines": empty, "arms": {
        arm: {"setting": report["chosen"], "choices": run(arm, report["chosen"], notebooks)} for arm, report in chosen.items()}})


def dial(barrels):
    notebooks, rows = open_notebooks(barrels, FRESH), []
    for tau_V in (0.5, 0.6, 0.7, 0.8, 0.9, 0.95, 0.99, 0.999):
        for sharpness in (0.3, 1, 3, 10, 30):
            choices = run("iql", {"tau_V": tau_V, "sharpness": sharpness}, notebooks)
            rows.append({"tau_V": tau_V, "sharpness": sharpness, "mean_value": round(float(value0(choices).mean()), 4),
                         "joined_from": {m: int(joined(choices, m).sum()) for m in (0, 3, 5)}})
    save(f"dial-{barrels}.json", rows)


def one_fit_from_lines(book, N, tau):
    """Every Q is the tau-expectile of reward + gamma Q(next line's month and action), lines as logged."""
    s, a, ended = book["obs"], book["action"], book["terminated"]
    Q = np.zeros((MONTHS, ACTIONS))
    follows = np.where(ended, 0, np.arange(len(s)) + 1)          # no cut lines in these notebooks
    for month in range(MONTHS - 1, -1, -1):                      # a stored barrel only moves to the next month
        for action in range(ACTIONS):
            lines = np.flatnonzero((s == month) & (a == action))
            if len(lines):
                later = np.where(ended[lines], 0.0, Q[s[follows[lines]], a[follows[lines]]])
                Q[month, action] = expectile(book["reward"][lines] + GAMMA * later, np.ones(len(lines)), tau)
    return Q


def checks():
    P, R = world()
    out = {"true_averages": [], "one_or_two_fits": [], "cut_lines": []}
    notebooks = open_notebooks(300, FRESH)
    truth = [(book, (N, np.where(N > 0, R, 0), np.where(N[..., None] > 0, P, 0))) for book, (N, r, T) in notebooks]
    for sharpness in (1, 30):
        for name, books in (("logged averages", notebooks), ("true averages", truth)):
            choices = run("iql", {"tau_V": 0.999, "sharpness": sharpness}, books)
            out["true_averages"].append({"sharpness": sharpness, "averages": name, "joined": int(joined(choices).sum()), "choices": choices})
            print("300 barrels, tau_V 0.999, sharpness", sharpness, name, "joined", out["true_averages"][-1]["joined"])
    notebooks = open_notebooks(3000, FRESH)
    for tau in (0.9, 0.99):
        for name in ("one lopsided fit", "two fits"):
            picks, claims, gets = [], [], []
            for book, (N, r, T) in notebooks:
                Q = one_fit_from_lines(book, N, tau) if name[0] == "o" else two_fits(N / N.sum(1, keepdims=True), r, T, tau)[0]
                choice = arms.likeliest(Q, N)
                picks.append(int(choice[0])), claims.append(float(np.where(N > 0, Q, -np.inf)[0].max())), gets.append(float(worth(choice)[0]))
            out["one_or_two_fits"].append({"tau": tau, "fit": name, "month_0_choice": picks, "claim": np.round(claims, 4).tolist(), "gets": np.round(gets, 4).tolist()})
            print(f"3,000 barrels, tau {tau}, {name}: to a fair in month 0 {sum(p > STORE for p in picks)} of 100, claims {np.mean(claims):.2f}, gets {np.mean(gets):.2f}")
    notebooks = open_notebooks(3000, FRESH, cut=0.2)
    for name in ("cut keeps the value", "cut stored as an end"):
        choices, V0 = [], []
        for book, numbers in notebooks:
            if name.endswith("end"):
                numbers = arms.counts({**book, "terminated": book["terminated"] | book["truncated"]})
            N, r, T = numbers
            beta = N / N.sum(1, keepdims=True)
            Q, V = two_fits(beta, r, T, 0.99)
            choices.append([int(x) for x in arms.likeliest(weighted_clone(Q, V, beta, 1), N)]), V0.append(round(float(V[0]), 4))
        out["cut_lines"].append({"rule": name, "joined": int(joined(choices).sum()), "V0": V0})
        print(f"20% of the stored barrels cut, {name}: joined {out['cut_lines'][-1]['joined']}, mean V(0) {np.mean(V0):.2f}")
    save("checks.json", out)


if __name__ == "__main__":
    task = sys.argv[1]
    checks() if task == "checks" else {"tune": tune, "final": final, "dial": dial}[task](int(sys.argv[2]))
