"""python -I -B check_claims.py [--selftest]

Checks every printed number and every sentence with a bound against the raw per-world files.
Writes nothing into the repository: everything it makes goes to a temporary folder.

1. results.json is what make_results.py makes from the per-world files.
2. The page's data file is what make_page_data.py makes from results.json.
3. The printed program outputs are what the programs print now.
4. Each registered sentence holds on the UNROUNDED numbers.
5. The numbers the page prints (page.txt, saved from the built page) are the rounded results.
6. The labs show the numbers of the tables (readouts saved from the built page).
7. No practice answer stands in the body, a program output, a lab or a drawing's label.
8. Every link of the page is a lesson of the catalogue.

--selftest spoils a copy of the results in three places and demands that the checks FAIL.
"""
import copy
import json
import os
import re
import subprocess
import sys
import tempfile

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, "../../../.."))
CODE = os.path.join(ROOT, "public/learn-code/arch-meta")
PAGE = os.path.join(ROOT, "src/learn/data/topics/arch-meta.jsx")
ENV = dict(os.environ, OMP_NUM_THREADS="1", OPENBLAS_NUM_THREADS="1", MKL_NUM_THREADS="1", PYTHONIOENCODING="utf-8")
L0, L5, L9 = "likeness 0", "likeness 0.5", "likeness 0.9"
T5, T9, K5 = "likeness 0.5, 10 jobs", "likeness 0.9, 10 jobs", "likeness 0.5, 120 jobs"
DEV = "likeness 0.5, development worlds 1 to 10"
W, E1, S28 = "winner unchanged", "even soft sheet, penalty 1", "all 28 shapes, default dials"
R924, RALL = "random search, all 924", "random search, all-jobs settings"
SR, SO = "shapes in random order, default dials", "shapes in the record's order, default dials"
HEDGE, PLAIN = "winner first, then random all-jobs settings", "plain shape, default dials"
TRIED = "random search, all 924: best setting it tried (needs the exam)"
failures = []


def fail(text):
    failures.append(text)
    print("FAIL", text)


def run(args, cwd):
    return subprocess.run([sys.executable, "-I", "-B"] + args, cwd=cwd, env=ENV, capture_output=True, text=True, encoding="utf-8")


def fixed(value, digits=3):
    value = 0.0 if abs(value) < 0.5 * 10 ** -digits else value
    return f"{value:.{digits}f}".replace("-", "−")


def signed(value, digits=3):
    return ("+" if value >= 0.5 * 10 ** -digits else "") + fixed(value, digits)


def span(d):
    return f"{signed(d['mean'])} [{signed(d['low'])}, {signed(d['high'])}]"


def sentences(R):
    """(sentence on the page, does it hold on the unrounded numbers)."""
    C = R["conditions"]
    D = lambda c, label: C[c]["differences"][label]
    A = lambda c, arm, b: C[c]["arms"][arm][str(b)]["mean"]
    S = R["soft start"]
    below = lambda d: d["high"] < 0
    above = lambda d: d["low"] > 0
    holds0 = lambda d: d["low"] <= 0 <= d["high"]
    inside = lambda d, m: -m < d["low"] and d["high"] < m
    out = []
    add = lambda text, ok: out.append((text, bool(ok)))
    padded = {b: A(L5, R924, b) for b in (1, 2, 4, 8, 16, 28, 32, 64, 128, 256, 308, 512, 924)}
    add("the 924-search is lowest at 64 trainings and then rises (likeness 0.5)", min(padded, key=padded.get) == 64 and padded[924] > padded[128] > padded[64])
    add("the all-jobs search improves all the way to 128", all(A(L5, RALL, a) > A(L5, RALL, b) for a, b in ((1, 2), (2, 4), (4, 8), (8, 16), (16, 32), (32, 64), (64, 128))))
    add("two thirds of the 924 settings shorten the book", abs(616 / 924 - 2 / 3) < 1e-12)
    add("924 at 924 minus at 32: wholly above 0 at likeness 0 and 0.5", all(above(D(c, "search of the 924 at 924 minus at 32")) for c in (L0, L5)))
    add("924 at 924 minus at 32: the interval includes 0 at likeness 0.9", holds0(D(L9, "search of the 924 at 924 minus at 32")))
    add("without the dial the longer search is better at every likeness", all(below(D(c, "all-jobs search at 128 minus at 32")) for c in (L0, L5, L9)))
    pen = C[L5]["along_penalty_default_dials"]
    add("along the penalty list, 1 would have done a little better than 0.1 (by under 0.01), and 0.1 lies in the flat part", min(pen, key=pen.get) == "1.0" and 0 < pen["0.1"] - pen["1.0"] < 0.01 and max(pen["0.03"], pen["0.3"]) - min(pen["0.03"], pen["0.3"]) < 0.01)
    add("28 shapes level with the all-jobs search at 308 (interval includes 0, likeness 0.5)", holds0(D(L5, "all 28 shapes minus all-jobs search at 308")))
    add("plain shape: tuning its 33 dial settings worse in all 20 worlds (likeness 0.5)", D(L5, "plain shape with 33 dial settings minus at default dials")["first_better"] == 0 and above(D(L5, "plain shape with 33 dial settings minus at default dials")))
    add("the whole search beats the old winner at every likeness", all(below(D(c, "all 28 shapes minus winner unchanged")) for c in (L0, L5, L9)))
    add("the even soft sheet beats the old winner at likeness 0 and 0.5 and loses at 0.9", above(D(L0, "winner unchanged minus even soft sheet")) and above(D(L5, "winner unchanged minus even soft sheet")) and below(D(L9, "winner unchanged minus even soft sheet")))
    add("the whole search beats the even soft sheet by about 0.08 at every likeness", all(round(abs(D(c, "all 28 shapes minus even soft sheet")["mean"]), 2) == 0.08 and below(D(c, "all 28 shapes minus even soft sheet")) for c in (L0, L5, L9)))
    add("at likeness 0 the even soft sheet beats the winner in all 20 worlds", D(L0, "winner unchanged minus even soft sheet")["first_better"] == 0)
    add("the winner beats the plain shape at likeness 0", below(D(L0, "winner unchanged minus plain shape at default dials")))
    add("the winner's level falls from likeness 0 to 0.9", A(L0, W, 1) > A(L5, W, 1) > A(L9, W, 1))
    add("tuning the winner's dials was worse than leaving it alone (likeness 0.5)", above(D(L5, "winner's shape with 33 dial settings minus winner unchanged")))
    add("learned start better than even in all ten worlds", S["differences"]["learned start minus even"]["first_better"] == 10)
    add("learned start better than the old winner on the same worlds", below(S["differences"]["learned start minus winner unchanged"]))
    add("after ten steps the two starts are within 0.03", inside(S["differences"]["learned start minus even, both after 10 steps"], 0.03))
    add("thirty steps no better than ten from even", S["differences"]["even after 30 steps minus even after 10"]["low"] >= 0)
    add("the learned start after ten steps is behind the whole search", above(S["differences"]["learned start after 10 steps minus all 28 shapes"]))
    add("the rule is better than even and not as good as the learned start", below(S["differences"]["rule minus even"]) and above(S["differences"]["rule minus learned start"]))
    add("the two programs' even sheet is the same sheet", S["largest gap between the two programs' even sheet"] < 1e-9)
    add("at 8 trainings the record's order is ahead of a random order at every likeness", all(below(D(c, "record's order minus random order of shapes at 8")) for c in (L0, L5, L9)))
    add("at 16 the record's order is inside ±0.02 of the whole search at every likeness", all(inside(D(c, "record's order at 16 minus all 28 shapes"), 0.02) for c in (L0, L5, L9)))
    add("at likeness 0.9 that is already true at 4", inside(D(L9, "record's order at 4 minus all 28 shapes"), 0.02))
    add("at likeness 0 and 0.5 it is not yet true at 8", not inside(D(L0, "record's order at 8 minus all 28 shapes"), 0.02) and not inside(D(L5, "record's order at 8 minus all 28 shapes"), 0.02))
    k = [C[c]["kendall_between_past_tasks"]["median"] for c in (L0, L5, L9)]
    add("Kendall's tau between past kinds of job rises modestly (by less than 0.15)", k[0] < k[1] < k[2] and k[2] - k[0] < 0.15)
    hits = [C[c]["best_shape_is_winners_shape"] for c in (L0, L5, L9)]
    add("the winner's shape is the best shape four times as often at likeness 0.9 as at 0", 3.5 <= hits[2] / hits[0] <= 4.5 and all(C[c]["new_tasks"] == 400 for c in (L0, L5, L9)))
    add("the ranked list of the 924 is behind the order of shapes at 16 (likeness 0.5)", above(D(L5, "ranked order of the 924 at 16 minus record's order of shapes at 16")))
    h = [C[c]["leave_one_task_out_hint"] for c in (L0, L5, L9)]
    add("the hint's averages are in order and its ranges overlap", h[0]["mean"] > h[1]["mean"] > h[2]["mean"] and h[0]["lowest"] < h[1]["highest"] and h[1]["lowest"] < h[2]["highest"])
    add("hedge: the upper end of every interval is below +0.02", all(D(c, label)["high"] < 0.02 for c in (L0, L5, L9) for label in ("winner first then random at 16 minus winner unchanged", "winner first then random at 16 minus all-jobs search at 16")))
    add("section 5: the hedge's mean at 16 stays above the whole search of 28 shapes at every likeness", all(A(c, HEDGE, 16) > A(c, S28, 28) for c in (L0, L5, L9)))
    add("with a record of one, starting with the winner did harm", above(C["likeness 0.5, record of 1"]["differences"]["winner first then random at 16 minus all-jobs search at 16"]))
    add("the first shape of the order is the winner's shape in 47 of 60 worlds", sum(C[c]["first_shape_of_the_order_is_winners_shape"] for c in (L0, L5, L9)) == 47)
    v, p = C[L5]["variance_share"], C[L5]["price_of_fixing"]
    add("the first term has the largest share of the variance, the second term a small one", max(v, key=v.get) == "first term" and v["second term"] < 0.5 * v["first term"])
    add("fixing the second term costs most on the exam", max(p, key=p.get) == "second term")
    add("the price of the second term falls with likeness", C[L0]["price_of_fixing"]["second term"] > p["second term"] > C[L9]["price_of_fixing"]["second term"])
    add("search the shapes, not the winner's dials, at every likeness", all(below(D(c, "all 28 shapes minus winner's shape with 33 dial settings")) for c in (L0, L5, L9)))
    b = R["bill"]
    add("the record costs 672 trainings", b["record_trainings"] == 24 * 28 == 672)
    add("as good from 16, 16 and 4 trainings; break-even 56, 56 and 28", [b["by_condition"][c]["as_good_from"] for c in (L0, L5, L9)] == [16, 16, 4] and [b["by_condition"][c]["break_even_new_tasks"] for c in (L0, L5, L9)] == [56, 56, 28])
    add("the equation's 672/(28-16) = 56 and 672/(28-4) = 28", 672 / 12 == 56 and 672 / 24 == 28)
    one = C["likeness 0.5, record of 1"]
    add("record of one: the order helped in 8 of 10 worlds and its interval nearly reaches 0", one["differences"]["record's order minus random order of shapes at 8"]["first_better"] == 8 and -0.01 < one["differences"]["record's order minus random order of shapes at 8"]["high"] < 0)
    add("the order helps at every record size (interval below 0)", all(below(C[c]["differences"]["record's order minus random order of shapes at 8"]) for c in C if "record of" in c))
    add("record of one: the winner had a shortened book in 9 of 10 worlds and is far worse than the plain shape", one["winner_uses_all_jobs"] == 1 and one["arms"][W]["1"]["mean"] > 2 * one["arms"][PLAIN]["1"]["mean"])
    add("six past kinds of job were about enough for the winner", C["likeness 0.5, record of 6"]["arms"][W]["1"]["mean"] <= C["likeness 0.5, record of 24, first ten worlds"]["arms"][W]["1"]["mean"] + 0.02)
    add("with 10 jobs at likeness 0.9 the whole search no longer beats the winner (interval includes 0)", holds0(D(T9, "all 28 shapes minus winner unchanged")) and below(D(T5, "all 28 shapes minus winner unchanged")))
    worse = [A(t, arm, bb) > A(c, arm, bb) for t, c in ((T5, L5), (T9, L9)) for arm, bb in ((W, 1), (E1, 1), (SO, 8), (S28, 28), (R924, 924))]
    add("with 10 jobs nearly everything is worse", sum(worse) >= len(worse) - 1)
    add("opening and Readiness: the whole search clearly ahead of the winner with 10 to 30 jobs at every likeness, not clearly ahead with exactly 10 jobs at likeness 0.9", all(below(D(c, "all 28 shapes minus winner unchanged")) for c in (L0, L5, L9)) and holds0(D(T9, "all 28 shapes minus winner unchanged")))
    add("section 8: with 10 jobs at likeness 0.9 the winner is not clearly worse than the whole search (interval includes 0, so not 'as good')", holds0(D(T9, "all 28 shapes minus winner unchanged")) and not inside(D(T9, "all 28 shapes minus winner unchanged"), 0.02))
    t10 = S["differences"]["learned start minus even, both after 10 steps"]
    add("Deeper: after ten steps the learned start is still ahead, by less than 0.01 (interval excludes 0)", t10["high"] < 0 and -0.01 < t10["mean"] < 0)
    add("with 120 jobs the 924-search improves to the end", below(D(K5, "search of the 924 at 924 minus at 32")))
    add("with 120 jobs the shortest window is 36 jobs", max(6, round(0.3 * 120)) == 36)
    add("first plan, development worlds: the winner ahead of the 924-search at 16 and 128, behind the all-jobs search at 32", A(DEV, W, 1) < A(DEV, R924, 16) and A(DEV, W, 1) < A(DEV, R924, 128) and A(DEV, RALL, 32) < A(DEV, W, 1))
    add("final worlds: winner ahead of the 924-search at 16, behind the all-jobs search at 32", below(D(L5, "winner unchanged minus search of the 924 at 16")) and above(D(L5, "winner unchanged minus all-jobs search at 32")))
    add("closing table: the hedge is never clearly worse than either part", all(D(c, label)["low"] <= 0 for c in (L0, L5, L9) for label in ("winner first then random at 16 minus winner unchanged", "winner first then random at 16 minus all-jobs search at 16")))
    add("the 28-shape search keeps the truly best shape more often than the winner has it", all(C[c]["best_shape_is_kept_by_search"] > C[c]["best_shape_is_winners_shape"] for c in (L0, L5, L9)))
    add("worlds: 20 for the main conditions, 10 for record sizes and the soft start", all(D(c, "all 28 shapes minus winner unchanged")["worlds"] == 20 for c in (L0, L5, L9, T5, T9, K5)) and S["differences"]["learned start minus even"]["worlds"] == 10)
    return out


def printed(R):
    """Strings that the page must show, made from the results with the page's own rounding."""
    C = R["conditions"]
    A = lambda c, arm, b: fixed(C[c]["arms"][arm][str(b)]["mean"])
    D = lambda c, label: span(C[c]["differences"][label])
    S = R["soft start"]
    out = []
    for c in (L0, L5, L9):
        out += [A(c, W, 1), A(c, E1, 1), A(c, PLAIN, 1), A(c, S28, 28), A(c, R924, 32), A(c, R924, 924), A(c, RALL, 32), A(c, RALL, 128)]
        out += [A(c, SO, 4), A(c, SO, 8), A(c, SO, 16), A(c, SR, 8), A(c, SR, 16), A(c, HEDGE, 16)]
        cell = lambda arm, b: f"{fixed(C[c]['arms'][arm][str(b)]['median'])} ({fixed(C[c]['arms'][arm][str(b)]['mean'])})"
        out += [cell(PLAIN, 1), cell(W, 1), cell(E1, 1), cell(S28, 28)]
        out += [D(c, label) for label in ("all 28 shapes minus winner unchanged", "winner unchanged minus even soft sheet", "all 28 shapes minus even soft sheet",
                                           "search of the 924 at 924 minus at 32", "all-jobs search at 128 minus at 32", "record's order minus random order of shapes at 8",
                                           "record's order at 16 minus all 28 shapes", "record's order at 4 minus all 28 shapes", "winner first then random at 16 minus winner unchanged",
                                           "winner first then random at 16 minus all-jobs search at 16", "all 28 shapes minus winner's shape with 33 dial settings")]
        out += [f"{round(100 * C[c]['shortened_book_share']['32'])}% / {round(100 * C[c]['shortened_book_share']['924'])}%"]
        h = C[c]["leave_one_task_out_hint"]
        out += [f"{fixed(h['mean'], 2)} ({fixed(h['lowest'], 2)} to {fixed(h['highest'], 2)})", fixed(C[c]["kendall_between_past_tasks"]["median"], 2), str(C[c]["best_shape_is_winners_shape"])]
    out += [fixed(C[L5]["along_penalty_default_dials"]["1.0"]), fixed(C[L5]["along_penalty_default_dials"]["0.1"])]
    out += [A(L5, R924, 64), A(L5, TRIED, 128), A(L5, RALL, 308), D(L5, "all 28 shapes minus all-jobs search at 308"), D(L5, "plain shape with 33 dial settings minus at default dials"),
            D(L5, "winner's shape with 33 dial settings minus winner unchanged"), D(L5, "ranked order of the 924 at 16 minus record's order of shapes at 16"),
            D(L5, "winner unchanged minus search of the 924 at 16"), D(L5, "winner unchanged minus all-jobs search at 32")]
    out += [fixed(C[L5]["variance_share"]["first term"], 2), fixed(C[L5]["variance_share"]["second term"], 2), fixed(C[L5]["price_of_fixing"]["second term"]),
            fixed(C[L5]["price_of_fixing"]["penalty"]), fixed(C[L5]["price_of_fixing"]["recency"]), fixed(C[L0]["price_of_fixing"]["second term"]), fixed(C[L9]["price_of_fixing"]["second term"])]
    for c in (T5, T9, K5):
        out += [A(c, W, 1), A(c, E1, 1), A(c, SO, 8), A(c, S28, 28), A(c, R924, 924), D(c, "all 28 shapes minus winner unchanged"), D(c, "winner unchanged minus even soft sheet"), D(c, "search of the 924 at 924 minus at 32")]
    for c in [k for k in C if "record of" in k]:
        d = C[c]["differences"]["record's order minus random order of shapes at 8"]
        out += [A(c, W, 1), span(d), f"{d['first_better']} of {d['worlds']}"]
    out += [A(DEV, W, 1), A(DEV, R924, 16), A(DEV, R924, 128), A(DEV, RALL, 32)]
    out += [fixed(S["arms"][k]["mean"]) for k in S["arms"]]
    out += [span(S["differences"][k]) for k in ("learned start minus even", "learned start minus even, both after 3 steps", "learned start minus even, both after 10 steps",
                                                 "learned start minus even, both after 30 steps", "learned start minus winner unchanged", "even after 30 steps minus even after 10",
                                                 "learned start after 10 steps minus all 28 shapes", "rule minus even", "rule minus learned start")]
    out += ["47 of the 60 worlds", "672 trainings", "9 of the 10 worlds"]
    return out


# Answers of the practice tasks. None may stand outside the practice section, in an output, a lab or a label.
PRACTICE = ["= 0.6.", "share 0.80", "share 0.20", "80% of the variance", "p2 with q1", "= 0.2;", "336 trainings", "28 − 10 = 18", "N ≥ 3.46: four", "0.167", "18.7", "after 19 new", "0.884", "0.188", "3.46", "280 trainings"]


# Wording that the closure review replaced: the new text must stand, the old must be gone.
WORDING_NEW = ["as long as the new book holds 10 to 30 jobs. With exactly 10 jobs and kinds of job that are nearly alike, it was no longer clearly ahead.",
               "which won here from 28 trainings on, except for a very thin book when the kinds of job were nearly alike;",
               "the old winner is not clearly worse than the whole search, and it costs one training.",
               "the learned start is still ahead, but by less than 0.01. The new kind of job’s own data has nearly caught up.",
               "in a few steps of the task optimizer"]
WORDING_OLD = ["the old winner is as good as the whole search and costs one training", "own data has caught up.", "adapt both to a new task"]


def tied(R):
    """(sentence start, number that must stand in that sentence)."""
    C = R["conditions"]
    D = lambda c, label: span(C[c]["differences"][label])
    S = R["soft start"]
    W8 = "all 28 shapes minus winner unchanged"
    out = [("The whole search beats the old winner at every likeness", D(c, W8)) for c in (L0, L5, L9)]
    out += [("Tuning minus default was", D(L5, "plain shape with 33 dial settings minus at default dials")),
            ("keeping the winner’s shape and trying its 33 dial settings was worse", D(L5, "winner's shape with 33 dial settings minus winner unchanged")),
            ("Used unchanged, the learned start is better than even", span(S["differences"]["learned start minus winner unchanged"])),
            ("Thirty steps were no better than ten", span(S["differences"]["even after 30 steps minus even after 10"])),
            ("That list did worse", D(L5, "ranked order of the 924 at 16 minus record's order of shapes at 16"))]
    out += [("All 28 shapes minus the winner’s shape with tuned dials", D(c, "all 28 shapes minus winner's shape with 33 dial settings")) for c in (L0, L5, L9)]
    return out


def sentence_at(page, start):
    i = page.find(start)
    if i < 0:
        return None
    j = min([k for k in (page.find(". ", i + len(start) + 40), page.find(".\n", i)) if k > 0] + [len(page)])
    return page[i:j + 1]


def lab_values(R):
    """What the two labs must say in the states that check_page.mjs visits."""
    C, budgets = R["conditions"], [1, 2, 4, 8, 16, 28, 32, 64, 128, 256, 308, 512, 924]
    books = [L0, L5, L9, T5, T9, K5]

    def level(c, arm, budget):
        by = C[c]["arms"][arm]
        known = [b for b in budgets if str(b) in by and b <= budget]
        return by[str(known[-1])]["mean"]
    out = {}
    for bi, c in enumerate(books):
        for i in (0, 5, 12):
            out[f"search {bi} {i}"] = [str(budgets[i])] + [fixed(level(c, arm, budgets[i])) for arm in (SO, SR, RALL, R924)] + [fixed(level(c, W, 1)), fixed(level(c, E1, 1))]
    for li, c in enumerate((L0, L5, L9)):
        row = R["bill"]["by_condition"][c]
        for paid in (0, 1):                       # button 0 is "built for this"
            for n in (1, 56, 120):
                out[f"bill {li} {paid} {n}"] = [str(28 * n), str((672 if paid == 0 else 0) + row["as_good_from"] * n)]
    return out


def checks(R, quiet=False):
    """Checks 4 to 7 on a results object. Returns the number of failures."""
    bad = 0
    for text, ok in sentences(R):
        if not ok:
            bad += 1
            if not quiet:
                fail("sentence: " + text)
    page = open(os.path.join(HERE, "page.txt"), encoding="utf-8").read()
    for text in printed(R):
        if text not in page:
            bad += 1
            if not quiet:
                fail("not on the page: " + text)
    for text in WORDING_NEW:
        if text not in page:
            bad += 1
            if not quiet:
                fail("corrected wording missing: " + text)
    for text in WORDING_OLD:
        if text in page:
            bad += 1
            if not quiet:
                fail("replaced wording still on the page: " + text)
    for start, number in tied(R):
        sentence = sentence_at(page, start)
        if sentence is None or number not in sentence:
            bad += 1
            if not quiet:
                fail(f"number {number} not in the sentence beginning “{start}”")
    readouts = json.load(open(os.path.join(HERE, "readouts-1280-16.json"), encoding="utf-8"))
    for state, values in lab_values(R).items():
        numbers = re.findall(r"−?\d+(?:\.\d+)?", readouts[state])
        if any(v not in numbers for v in values):
            bad += 1
            if not quiet:
                fail(f"lab state {state}: expected {values}, readout says {readouts[state]}")
    return bad


def main():
    tmp = tempfile.mkdtemp(prefix="arch-meta-check-")
    # 1. results.json from the per-world files
    made = os.path.join(tmp, "results.json")
    r = run(["make_results.py", os.path.join(CODE, "results"), made], CODE)
    if r.returncode or json.load(open(made, encoding="utf-8")) != json.load(open(os.path.join(CODE, "results.json"), encoding="utf-8")):
        fail("results.json is not what make_results.py makes from the per-world files " + r.stderr[-300:])
    R = json.load(open(os.path.join(CODE, "results.json"), encoding="utf-8"))
    print("1. results.json rebuilt from", len(os.listdir(os.path.join(CODE, "results"))), "per-world files")
    # 2. the page's data file
    data = os.path.join(tmp, "arch-meta-results.js")
    r = run([os.path.join(HERE, "make_page_data.py"), data], HERE)
    if r.returncode or open(data, encoding="utf-8").read() != open(os.path.join(ROOT, "src/learn/data/arch-meta-results.js"), encoding="utf-8").read():
        fail("the page's data file differs from make_page_data.py's output " + r.stderr[-300:])
    print("2. page data file compared")
    # 3. program outputs
    source = open(PAGE, encoding="utf-8").read()
    for program in ("hand_cases.py", "ranked_head.py", "test_arch_meta.py"):
        r = run([program], CODE)
        saved = open(os.path.join(CODE, program.replace(".py", ".stdout.txt")), encoding="utf-8").read()
        if r.returncode or r.stdout.replace("\r\n", "\n").strip() != saved.replace("\r\n", "\n").strip():
            fail(f"{program} prints something else than its saved output " + r.stderr[-300:])
    for line in open(os.path.join(CODE, "hand_cases.stdout.txt"), encoding="utf-8").read().replace("\r\n", "\n").strip().split("\n"):
        if line not in source:
            fail("output line missing on the page: " + line)
    print("3. program outputs compared")
    # 4 to 6
    n = len(failures)
    checks(R)
    print(f"4. {len(sentences(R))} sentences with bounds; 5. {len(printed(R))} printed numbers, {len(tied(R))} tied to their sentence, {len(WORDING_NEW) + len(WORDING_OLD)} wording checks; 6. {len(lab_values(R))} lab states: {len(failures) - n} failures")
    # 7. practice answers
    page = open(os.path.join(HERE, "page.txt"), encoding="utf-8").read()
    start = "All tasks need only paper."      # the practice section's first sentence (page.txt has no line breaks)
    body = page[: page.index(start)] if page.count(start) == 1 else fail("practice section not found once in page.txt") or page
    places = {"body": body, "labels": open(os.path.join(HERE, "labels.json"), encoding="utf-8").read(),
              "readouts": open(os.path.join(HERE, "readouts-1280-16.json"), encoding="utf-8").read()}
    for name in os.listdir(CODE):
        if name.endswith(".stdout.txt") and name != "final_run.stdout.txt":
            places[name] = open(os.path.join(CODE, name), encoding="utf-8").read()
    for answer in PRACTICE:
        for where, text in places.items():
            if answer in text:
                fail(f"practice answer “{answer}” stands in {where}")
        if answer not in page:
            fail(f"practice answer “{answer}” is not in the practice section")
    print("7. practice answers searched in", len(places), "places")
    # 8. links
    navigation = open(os.path.join(ROOT, "src/learn/data/generated/navigation.js"), encoding="utf-8").read()
    links = json.load(open(os.path.join(HERE, "links.json"), encoding="utf-8"))
    topics = [link.split("/learn/topic/")[1] for link in links if "/learn/topic/" in link]
    for t in topics:
        if f'"id":"{t}"' not in navigation:
            fail("link to an unknown lesson: " + t)
    for link in links:
        if link.startswith("/learn-code/") and not os.path.isfile(os.path.join(ROOT, "public", link.lstrip("/"))):
            fail("link to a missing file: " + link)
    print("8.", len(topics), "lesson links,", len(links), "links in all")
    if "--selftest" in sys.argv:
        spoiled = copy.deepcopy(R)
        spoiled["conditions"][L5]["differences"]["all 28 shapes minus winner unchanged"]["high"] = 0.01      # a bound
        spoiled["conditions"][L9]["arms"][W]["1"]["mean"] += 0.002                                          # a printed number
        spoiled["bill"]["by_condition"][L5]["as_good_from"] = 8                                             # a lab state
        caught = checks(spoiled, quiet=True)
        print("selftest: spoiled results give", caught, "failures")
        if caught < 3:
            fail("the checker did not notice spoiled results")
    print("FAILED" if failures else "ALL CHECKS PASS", len(failures))
    sys.exit(1 if failures else 0)


if __name__ == "__main__":
    main()
