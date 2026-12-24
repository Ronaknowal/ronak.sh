"""Score search methods on the held-out packages, and see what changes a score.

--choose     validation: BM25 settings and learning rates, written to chosen.json
--test       the test packages, once: tables, intervals, and every rank in test_ranks.csv
--change     validation: other questions among the passages, fewer passages, a judge who
             saw only one method's results, and the push that each kind of wrong answer gives

Usage: python evaluate.py --work FOLDER --choose
"""
import argparse
import csv
import json
import os

import numpy as np

from build_pairs import load, near_pairs, norm
from mine_negatives import BM25, TOP

ARMS = ("random", "bm25", "mined")
RATES = (2e-5, 5e-5)
SEEDS = (0, 1, 2)
LABELS = ("strict", "shared", "near")


# ---------------------------------------------------------------- labels and ranks

def judge(rows):
    """One entry per distinct summary: the passages that each label accepts."""
    groups = {}
    for i, r in enumerate(rows):
        groups.setdefault(norm(r["query"]), []).append(i)
    near = [set() for _ in rows]
    passages = [r["passage"] for r in rows]
    for i, j in zip(*near_pairs(passages, passages)):
        near[i].add(int(j))
    return [dict(row=g[0], own=g, wide=sorted(set().union(*(near[i] for i in g)) | set(g))) for g in groups.values()]


def rank_of_best(scores, right):
    """Rank of the best right passage among the wrong ones. A tie with a wrong one counts half."""
    best, wrong = scores[right].max(), np.ones(len(scores), bool)
    wrong[right] = False
    s = scores[wrong]
    return 1 + (s > best).sum() + (s == best).sum() / 2


def ranks_of(scores, questions):
    """`strict` keeps one rank for every docstring that has this summary; the others keep one rank."""
    out = {label: [] for label in LABELS}
    for item in questions:
        s = scores[item["row"]]
        out["strict"].append([1 + (s > s[i]).sum() + ((s == s[i]).sum() - 1) / 2 for i in item["own"]])
        out["shared"].append([rank_of_best(s, item["own"])])
        out["near"].append([rank_of_best(s, item["wide"])])
    return out


def reciprocal(ranks):
    """Reciprocal rank at 10, one value per distinct summary."""
    return np.array([np.mean([1 / r if r <= 10 else 0.0 for r in rs]) for rs in ranks])


def found(ranks):
    return np.array([np.mean([r <= 10 for r in rs]) for rs in ranks])


def score_lists(scores, questions):
    return {label: reciprocal(r) for label, r in ranks_of(scores, questions).items()}


# ---------------------------------------------------------------- helpers

class Data:
    def __init__(self, work, part):
        self.work, self.part, self.rows = work, part, load(work)[part]
        self.questions = judge(self.rows)
        self.first = [q["row"] for q in self.questions]
        self.wide_of = {i: set(q["wide"]) for q in self.questions for i in q["own"]}
        self.packages = np.array([self.rows[i]["package"] for i in self.first])
        self.files = np.unique([self.rows[i]["file"] for i in self.first], return_inverse=True)[1]

    def vectors(self, name):
        with np.load(os.path.join(self.work, "runs", name + ".npz")) as f:
            return f[self.part + "_q"].astype("f4"), f[self.part + "_p"].astype("f4")

    def scores(self, name):
        q, p = self.vectors(name)
        return q @ p.T

    def bm25(self, k1, b):
        return BM25([r["passage"] for r in self.rows], k1, b).scores([r["query"] for r in self.rows])


def interval(difference, files, draws=10_000, seed=0):
    """95% interval for a mean paired difference, drawing whole source files with replacement."""
    sums = np.bincount(files, difference)
    sizes = np.bincount(files).astype(float)
    pick = np.random.default_rng(seed).integers(len(sums), size=(draws, len(sums)))
    means = sums[pick].sum(1) / sizes[pick].sum(1)
    return np.quantile(means, [0.025, 0.975])


def run_name(arm, rate, seed):
    return f"{arm}-{rate:g}-{seed}"


# ---------------------------------------------------------------- the three parts

def choose(work):
    data = Data(work, "validation")
    grid = {}
    for k1 in (0.2, 0.4, 0.6, 0.9, 1.2, 1.6, 2.0):
        for b in (0.0, 0.25, 0.5, 0.75, 0.9, 1.0):
            grid[k1, b] = float(reciprocal(ranks_of(data.bm25(k1, b), data.questions)["shared"]).mean())
    best = max(grid, key=grid.get)
    print(f"validation, {len(data.questions)} distinct summaries, MRR@10 with the shared label")
    print(f"BM25: best k1 {best[0]}, b {best[1]}: {grid[best]:.4f}; usual 1.2 and 0.75: {grid[1.2, 0.75]:.4f}; worst of 42: {min(grid.values()):.4f}")
    rates = {}
    for arm in ARMS:
        value = {r: float(reciprocal(ranks_of(data.scores(run_name(arm, r, 0)), data.questions)["shared"]).mean()) for r in RATES}
        rates[arm] = max(value, key=value.get)
        print(f"{arm:<8}" + "  ".join(f"rate {r:g}: {v:.4f}" for r, v in value.items()) + f"  chosen {rates[arm]:g}")
    with open(os.path.join(work, "chosen.json"), "w") as handle:
        json.dump(dict(bm25=best, rates=rates), handle)


def methods(work, data):
    with open(os.path.join(work, "chosen.json")) as handle:
        chosen = json.load(handle)
    out = {("BM25 search", ""): data.bm25(*chosen["bm25"]), ("plain BERT", ""): data.scores("plain-bert"),
           ("all-MiniLM-L6-v2", ""): data.scores("minilm")}
    for seed in SEEDS:
        out["after stage one", seed] = data.scores(f"one-{seed}")
        for arm in ARMS:
            out["then " + arm, seed] = data.scores(run_name(arm, chosen["rates"][arm], seed))
    return out


def test(work):
    data = Data(work, "test")
    ranks = {key: ranks_of(s, data.questions) for key, s in methods(work, data).items()}
    length = np.array([-len(r["passage"].split()) for r in data.rows], "f4")
    ranks["shortest passage first", ""] = ranks_of(np.broadcast_to(length, (len(length),) * 2), data.questions)
    names = list(dict.fromkeys(name for name, _ in ranks))
    rr = {name: {label: np.mean([reciprocal(r[label]) for (n, _), r in ranks.items() if n == name], 0) for label in LABELS} for name in names}
    print(f"test: {len(data.rows)} passages, {len(data.questions)} distinct summaries, {data.files.max() + 1} files")
    print(f"\n{'MRR@10':<24}{'shared':>8}{'strict':>8}{'near':>8}{'in top 10':>11}   sklearn networkx   numpy   shared, by seed")
    for name in names:
        top = np.mean([found(r["shared"]) for (n, _), r in ranks.items() if n == name])
        part = [rr[name]["shared"][data.packages == p].mean() for p in ("sklearn", "networkx", "numpy")]
        seeds = [reciprocal(r["shared"]).mean() for (n, _), r in ranks.items() if n == name]
        print(f"{name:<24}{rr[name]['shared'].mean():>8.3f}{rr[name]['strict'].mean():>8.3f}{rr[name]['near'].mean():>8.3f}{top:>11.1%}   "
              + "".join(f"{x:>8.3f}" for x in part) + "   " + (" ".join(f"{x:.4f}" for x in seeds) if len(seeds) > 1 else ""))
    print("\ndifference in MRR@10, shared label, with a 95% interval over source files, and seeds ahead")
    pairs = [("then bm25", "then random"), ("then mined", "then random"), ("then mined", "then bm25")]
    pairs += [(f"then {arm}", "BM25 search") for arm in ARMS] + [(f"then {arm}", "after stage one") for arm in ARMS]
    for a, b in pairs:
        for label in ("shared",) if b == "after stage one" else LABELS:
            d = rr[a][label] - rr[b][label]
            low, high = interval(d, data.files)
            ahead = sum(reciprocal(ranks[a, s][label]).mean() > reciprocal(ranks[b, s if (b, s) in ranks else ""][label]).mean() for s in SEEDS)
            part = " ".join(f"{d[data.packages == p].mean():+.3f}" for p in ("sklearn", "networkx", "numpy"))
            print(f"{a:<12} - {b:<16}{label:<8}{d.mean():+.4f}  [{low:+.4f}, {high:+.4f}]  seeds ahead {ahead} of 3   by package {part}")
    perfect = np.mean([sum(1 / (k + 1) for k in range(min(10, len(q["own"])))) / len(q["own"]) for q in data.questions])
    print(f"\na perfect order under the strict label scores {perfect:.3f}, because equal questions get equal lists")
    with open(os.path.join(work, "test_ranks.csv"), "w", newline="") as handle:
        out = csv.writer(handle)
        columns = [(n, s, label) for (n, s) in ranks for label in LABELS]
        out.writerow(["package", "file number"] + [f"{n} {s} {label}".replace("  ", " ") for n, s, label in columns])
        for i in range(len(data.questions)):
            out.writerow([data.packages[i], data.files[i]] + ["/".join(f"{x:g}" for x in ranks[n, s][label][i]) for n, s, label in columns])


def change(work):
    data = Data(work, "validation")
    with open(os.path.join(work, "chosen.json")) as handle:
        chosen = json.load(handle)
    rows, questions = data.rows, data.questions
    names = {"BM25 search": None, "all-MiniLM-L6-v2": "minilm", "then random, seed 0": run_name("random", chosen["rates"]["random"], 0),
             "then mined, seed 0": run_name("mined", chosen["rates"]["mined"], 0)}
    print(f"validation: {len(rows)} passages, {len(questions)} distinct summaries, MRR@10 with the shared label")

    print("\n1. the other questions are added to the searched texts")
    for name, run in names.items():
        if run is None:
            engine = BM25([r["passage"] for r in rows] + [rows[i]["query"] for i in data.first], *chosen["bm25"])
            s = engine.scores([rows[i]["query"] for i in data.first])
            to_passage, to_question = s[:, :len(rows)], s[:, len(rows):].copy()
        else:
            q, p = data.vectors(run)
            to_passage, to_question = q[data.first] @ p.T, q[data.first] @ q[data.first].T
        np.fill_diagonal(to_question, -np.inf)
        alone = np.array([rank_of_best(s, x["own"]) for s, x in zip(to_passage, questions)])
        best = np.array([s[x["own"]].max() for s, x in zip(to_passage, questions)])
        both = alone + (to_question > best[:, None]).sum(1)
        print(f"   {name:<22} without {reciprocal(alone[:, None]).mean():.3f}  with {reciprocal(both[:, None]).mean():.3f}   "
              f"another question above the right passage: {np.mean(to_question.max(1) > best):.1%}")

    print("\n2. the same questions, fewer passages (mean of 20 draws; about 200 questions each)")
    full = {name: data.bm25(*chosen["bm25"]) if run is None else data.scores(run) for name, run in names.items()}
    sizes = (200, 500, 1000, 2000, len(rows))
    print(" " * 26 + "".join(f"{n:>8}" for n in sizes))
    for name, s in full.items():
        line = []
        for n in sizes:
            value = []
            for draw in range(20):
                order = np.random.default_rng(draw).permutation(len(rows))
                keep = order[:n]
                position = {int(i): k for k, i in enumerate(keep)}
                first = set(order[:sizes[0]].tolist())  # ask about these passages at every size
                asked = [(x["row"], [position[i] for i in x["own"] if i in position]) for x in questions if first & set(x["own"])]
                value.append(np.mean([reciprocal([[rank_of_best(s[i][keep], own)]])[0] for i, own in asked]))
            line.append(np.mean(value))
        print(f"   {name:<23}" + "".join(f"{x:>8.3f}" for x in line))

    print("\n3. somebody judges only the first ten results of one method; near-copies count as right when seen")
    tops = {name: np.argsort(-s[data.first], axis=1, kind="stable")[:, :10] for name, s in full.items()}
    both = list(names)[:2]
    for judged in both + ["both"]:
        line = []
        for name in both:
            value, blind = [], 0
            for k, x in enumerate(questions):
                seen = set(tops[both[0]][k].tolist() + tops[both[1]][k].tolist()) if judged == "both" else set(tops[judged][k].tolist())
                right = set(x["wide"]) & seen
                blind += sum(int(j) not in seen for j in tops[name][k])
                hits = [r for r, j in enumerate(tops[name][k], 1) if int(j) in right]
                value.append(1 / hits[0] if hits else 0.0)
            line.append(f"{name} {np.mean(value):.3f} ({blind / len(questions):.1f} of 10 unjudged)")
        print(f"   judged: {judged:<18}" + "   ".join(line))

    print("\n4. the encoder after stage one, seed 0: how the push on a question is divided when its extra passage")
    print("   comes from each list (31 other right passages in the batch, 500 questions, temperature 0.05)")
    own, engine = data.scores("one-0"), data.bm25(1.2, 0.75)
    known = data.wide_of
    rng = np.random.default_rng(0)
    asked = rng.permutation(data.first)[:500]
    batches = [rng.choice(np.delete(np.arange(len(rows)), i), 31, replace=False) for i in asked]
    for source, ranking in (("random", None), ("BM25 list", engine), ("its own list", own)):
        extra_share, push, right = [], [], 0
        for i, batch in zip(asked, batches):
            if ranking is None:
                j = int(rng.choice(np.delete(np.arange(len(rows)), i)))
            else:
                order = np.argsort(-ranking[i], kind="stable")[:TOP + 1]
                j = int(rng.choice([k for k in order if k != i][:TOP]))
            e = np.exp((own[i][np.append(batch, j)] - own[i, i]) / 0.05)
            extra_share.append(e[-1] / e.sum())
            push.append(e.sum() / (1 + e.sum()))
            right += j in known[i]
        print(f"   {source:<14} share of the extra passage: mean {np.mean(extra_share):>5.1%}, median {np.median(extra_share):>5.1%}   "
              f"whole push, mean {np.mean(push):.2f} of the largest possible   known right answers drawn: {right}")

    shared = [len(set(norm(rows[i]["query"]).split()) & set(norm(rows[i]["passage"]).split())) / len(set(norm(rows[i]["query"]).split())) for i in data.first]
    print(f"\nwords of a question found in its own passage: {np.mean(shared):.0%} on average")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--work", required=True)
    for part in ("choose", "test", "change"):
        parser.add_argument("--" + part, action="store_true")
    args = parser.parse_args()
    if args.choose:
        choose(args.work)
    if args.test:
        test(args.work)
    if args.change:
        change(args.work)


if __name__ == "__main__":
    main()
