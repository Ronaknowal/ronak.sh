"""python -B check_claims.py : every number of the lesson against the saved runs.

Reads only the repository. Writes nothing into it: the results module is made
again in a temporary folder and compared with the shipped one.

What is compared with what
  A  src/learn/data/fm-fewshot-results.js with a fresh run of make_results.py
  B  the saved scores with the logs printed by the runs that made them, the
     replayed rule door with the finals, the page's own arithmetic (node
     check_labs.mjs) with exact_facts.py
  C  every sentence of the page that carries a measured number, built here
     from the raw runs and looked for in the rendered page (rendered-page.txt
     and rendered-labels.txt, written by check_page.mjs from the built lesson)
  D  every "at most / up to / more than / between / exceeds" number, against
     the unrounded value
  E  every decimal number left in the rendered page: it must be one that was
     built here from the runs, or stand in the short list of numbers that are
     not measurements, each with its reason

A number is compared at the digits the page prints. No tolerance is wider than
that, and bounds are checked without rounding.
"""
import json
import math
import os
import re
import subprocess
import sys
import tempfile

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
CODE = os.path.join(ROOT, "public", "learn-code", "fm-fewshot")
RUNS = os.path.join(CODE, "runs")
PAGE = os.path.join(ROOT, "src", "learn", "data", "topics", "fm-fewshot.jsx")
RESULTS = os.path.join(ROOT, "src", "learn", "data", "fm-fewshot-results.js")
T95 = 4.302652729911275          # t, 2 degrees of freedom, 95%
WORLDS = (1, 2, 3)

problems, counted = [], [0]


def ok(condition, message):
    counted[0] += 1
    if not condition:
        problems.append(message)


def load(name):
    with open(os.path.join(RUNS, name), encoding="utf-8") as fh:
        return json.load(fh)


def text_of(path):
    with open(path, encoding="utf-8") as fh:
        return fh.read()


def fx(value, digits=3):
    """The page's way of writing a number: .743, 1.000, −.050."""
    if abs(value) < 0.5 * 10 ** -digits:
        value = 0.0
    s = f"{value:.{digits}f}"
    return re.sub(r"^(-?)0\.", r"\1.", s).replace("-", "−")


def sg(value, digits=3):
    return ("+" if value >= 0.5 * 10 ** -digits else "") + fx(value, digits)


def mean(xs):
    return sum(xs) / len(xs)


def paired(a, b):
    d = [x - y for x, y in zip(a, b)]
    m = mean(d)
    sd = math.sqrt(sum((x - m) ** 2 for x in d) / (len(d) - 1))
    half = T95 * sd / math.sqrt(len(d))
    return {"each": d, "mean": m, "lo": m - half, "hi": m + half,
            "settled": m - half > 0 or m + half < 0}


def interval(p):
    return f"{sg(p['lo'])} to {sg(p['hi'])}"


# ------------------------------------------------------------------ raw runs
finals = {w: load(f"finals_{w}.json") for w in WORLDS}
leak, prompt, side, exact = load("leak.json"), load("prompt.json"), load("side_checks.json"), load("exact.json")
settings, settings2 = load("settings.json"), load("settings_round2.json")


def worlds(cell, arm, kind="plain"):
    return [finals[w][kind][cell][arm] for w in WORLDS]


def at(cell, arm, kind="plain"):
    return fx(mean(worlds(cell, arm, kind)))


def each(cell, arm, kind="plain"):
    return ", ".join(fx(v) for v in worlds(cell, arm, kind))


def diff(ca, aa, cb, ab, ka="plain", kb="plain"):
    return paired(worlds(ca, aa, ka), worlds(cb, ab, kb))


def gap(*args):
    return fx(abs(diff(*args)["mean"]))


# ---------------------------------------------------------------- A: results
with tempfile.TemporaryDirectory() as tmp:
    out = os.path.join(tmp, "results.js")
    env = dict(os.environ, FMF_RESULTS_OUT=out, PYTHONDONTWRITEBYTECODE="1")
    done = subprocess.run([sys.executable, "-B", os.path.join(CODE, "make_results.py")],
                          env=env, capture_output=True, text=True)
    ok(done.returncode == 0, "make_results.py failed: " + done.stderr[-300:])
    ok(os.path.exists(out) and text_of(out) == text_of(RESULTS),
       "the shipped results module differs from a fresh make_results.py")
    labs = subprocess.run(["node", os.path.join(HERE, "check_labs.mjs")],
                          capture_output=True, text=True, encoding="utf-8")
    ok(labs.returncode == 0, "check_labs.mjs failed: " + labs.stderr[-300:])
    model = json.loads(labs.stdout)

# ------------------------------------------------- B: saved scores and logs
log = text_of(os.path.join(RUNS, "finals.log"))
rows = [json.loads(line) for line in log.splitlines() if line.startswith("{")]
ok(len(rows) == 3, "finals.log should print one A_20 row per world")
for w, row in zip(WORLDS, rows):
    ok(row == finals[w]["plain"]["A_20"], f"finals.log and finals_{w}.json disagree on A at 20 labels")
for name, key in (("leak_1_216x0.03.json", "world_1"), ("leak_2_216x0.03.json", "world_2"),
                  ("leak_900_54x0.12.json", "tossed_trial_900")):
    ok(load(name) == leak[key], f"leak.json and {name} disagree")
plog = text_of(os.path.join(RUNS, "prompt.log"))
for key, tag in (("A_20", "A 20 examples"), ("A_4", "A 4 examples"), ("B_20", "B 20 examples"),
                 ("A_20_wording2", "A (second wording) 20 examples")):
    for d, orders in enumerate(prompt[key]):
        found = re.search(re.escape(f"  {tag}, draw {d}: ") + r"(\[.*?\])  \[", plog)
        ok(bool(found) and [list(t) for t in eval(found.group(1))] == orders,
           f"prompt.log and prompt.json disagree on {key} draw {d}")
ok("no examples: {'A': 0.53, 'share_repair': 1.0}" in plog and prompt["no_examples"] == {"A": 0.53, "share_repair": 1.0},
   "prompt.log and prompt.json disagree on the prompt with no examples")
ok("TEST alone against last: 0.0 | batching: 0.0" in plog and prompt["test_alone_vs_last"] == 0.0,
   "the kept-states test did not print 0.0")
ok(prompt["line_on_states"] is None, "the line on GPT-2's states is recorded as run")
slog = text_of(os.path.join(RUNS, "search.log")) + text_of(os.path.join(RUNS, "search2.log"))
ok(json.dumps(settings["added"]) in slog and json.dumps(settings["whole"]) in slog, "search.log and settings.json disagree")
ok(json.dumps(settings2["added"]) in slog and json.dumps(settings2["whole"]) in slog, "search2.log and settings_round2.json disagree")
frozen = re.search(r'^SETTINGS = (\{.*?\}\})$', text_of(os.path.join(CODE, "run_finals.py")), re.M | re.S)
frozen = eval(frozen.group(1))
both = {**settings["added"], **settings2["added"]}
best_added = max(both, key=both.get)
ok(best_added == f"{frozen['added']['lr']}_{frozen['added']['steps']}_{frozen['added']['rank']}" == "0.001_60_4",
   f"the finals did not use the best searched setting of the added part ({best_added})")
whole = {**settings["whole"], **settings2["whole"]}
ok(whole["0.0001_60"] == max(whole.values()) and frozen["whole"] == {"lr": 0.0001, "steps": 60},
   "the finals did not use the best searched setting of the whole model")
ok(whole["0.0001_120"] == whole["0.0001_60"], "page: 120 steps scored the same for the whole model")
ok(max(settings["added"], key=settings["added"].get) == "0.003_60_4" and max(settings["whole"], key=settings["whole"].get) == "0.0001_60",
   "round one's winners are not the edge settings the page names")
for name, key in (("added", "0.001_40_4"), ("added", "0.0003_60_4"), ("added", "0.001_60_8"), ("added", "0.003_60_4"),
                  ("whole", "3e-05_60"), ("whole", "0.0003_60"), ("whole", "0.0001_40"), ("whole", "0.0001_120")):
    pool = both if name == "added" else whole
    ok(key in pool and pool[key] <= max(pool.values()), f"neighbour {key} of the chosen {name} setting was not scored")
ok("0.001_120_4" not in both and "0.001_60_2" not in both, "page: 120 steps and rank 2 were never scored at the chosen rate")

# the replayed rule door is the finals' rule door, draw for draw
for w in WORLDS:
    for cell, row in side["rules_replayed"][str(w)].items():
        if cell == "distinct_rules":
            ok(row == 96, f"world {w}: {row} different rules, not 96")
            continue
        for arm in ("rule_first", "rule_any", "rule_believed", "tied", "draws"):
            ok(row[arm] == finals[w]["plain"][cell][arm], f"world {w} {cell}: replay and finals disagree on {arm}")
        ok(row["believed_alone"] == finals[w]["plain"][cell]["believed"], f"world {w} {cell}: believed rule differs")
for seed, row in side["own_answers"].items():
    ok(row["trained"] == [1.0, 1.0], f"world {seed}: the machine does not answer its own questions on every judge note")
ok(side["tossed"]["tossed"]["printed_against_tossed_answers"] == leak["tossed_trial_900"]["tossed"]["ask_printed"]
   and side["tossed"]["tossed"]["fresh_against_true_answers"] == leak["tossed_trial_900"]["tossed"]["ask_fresh"]
   and side["tossed"]["clean"]["fresh_against_true_answers"] == leak["tossed_trial_900"]["clean"]["ask_fresh"],
   "side_checks.json and leak.json disagree on the tossed page")

# the page's own arithmetic against exact_facts.py
ok(model["notes"] == exact["notes"] == 432 and model["repairShare"] == exact["repair_share"] == 0.5, "notes or repair share")
ok(model["written"] == exact["written_rules"] == 256 and model["different"] == exact["different_rules"] == 96, "rule counts")
ok([round(v, 4) for v in model["scores"]] == exact["scores_of_the_different_rules"], "the 96 scores of the strip differ from exact_facts.py")
ok({k: round(v, 4) for k, v in model["writtenWithoutLabels"].items()} == exact["rules_written_without_labels"], "rules written without labels")
ok(exact["one_line_reproduces_the_policy"] is True, "one line does not reproduce the policy")
ok(exact["written_rules_reaching_one"] == 3 and model["policy"] == 1, "rules reaching 1")
for seed, row in exact["questions"].items():
    ok(row["B_kit_share_in_every_cell_of_shelf_and_kind"] == [0.5] and row["B_best_of_any_function_of_shelf_and_kind"] == 0.5,
       f"world {seed}: question B is not exactly .500 for every function of shelf and kind")
ok(all(lab["bothAnswers"] for lab in model["labs"]), "a lab draw holds only one answer")
ok(model["labs"][0]["tied"] > model["labs"][1]["tied"] > 1, "lab 1: fewer labels should tie more rules, and a tie must remain at twenty")
ok(model["labs"][0]["lowest"] < model["labs"][0]["highest"], "lab 1: the tied rules should differ on all notes")
p4 = model["practice4"]
ok((p4["cosmeticToIfPower"], p4["cosmeticToPowerOrGarden"], p4["cosmeticToAlways"], p4["bodyToIfPower"], p4["bodyToNever"]) == (72, 108, 144, 72, 144),
   "practice 4: the counts in the solution are wrong")
ok((p4["sanderDustyBelieved"], p4["loppersCrackedBelieved"], p4["sanderDusty"], p4["loppersCracked"]) == (0, 1, 1, 0), "practice 4: the changed rule does not fit both notes")
p2 = model["practice2"]
ok(p2["line"] == 49 and p2["added"] == 1080 and round(p2["share"] * 100, 1) == 1.8 and round(p2["timesTheLine"]) == 22, "practice 2")
ok(4 * 4 * (32 + 128) == 2560, "the count of the added part")

# labs, drawings and tables read one results module and one model
for name in ("FmfLabs.jsx", "FmfFigures.jsx"):
    src = text_of(os.path.join(ROOT, "src", "learn", "components", "lesson-labs", "fm-fewshot-reading-flow", name))
    ok("data/fm-fewshot-results.js" in src and "data/fm-fewshot-model.js" in src, f"{name} does not read the shared data")
    ok(not re.search(r"(?<![\w.])0?\.\d{3}(?!\d)", re.sub(r"/\*.*?\*/|//[^\n]*", "", src, flags=re.S).replace("0.8333", "")),
       f"{name} holds a score typed by hand")

# ------------------------------------------------------- C: page sentences
page = re.sub(r"\s+", " ", text_of(os.path.join(HERE, "rendered-page.txt")))
labels = re.sub(r"\s+", " ", text_of(os.path.join(HERE, "rendered-labels.txt")))
known = set()


def says(fragment, where=None):
    """A sentence of the page, built here from the runs, must stand in the rendered page."""
    where = page if where is None else where
    fragment = re.sub(r"\s+", " ", fragment)
    ok(fragment in where, "not on the page: " + fragment)
    known.update(re.findall(NUMBER, fragment))


NUMBER = r"(?<![\w.,])[−+-]?\d*\.\d+"
sc = {k: [[o[0] for o in d] for d in prompt[k]] for k in ("A_20", "A_4", "B_20", "A_20_wording2")}
span = lambda d: max(d) - min(d)
pmean = lambda k: fx(mean([v for d in sc[k] for v in d]))
ranges = lambda k: ", ".join(fx(span(d), 2) for d in sc[k])
within = lambda k: fx(mean([span(d) for d in sc[k]]))
widest = lambda k: fx(max(span(d) for d in sc[k]), 2)
spread = lambda k: fx(span([mean(d) for d in sc[k]]))
none = fx(prompt["no_examples"]["A"])
replay = lambda key: [side["rules_replayed"][str(w)]["A_4"][key] for w in WORLDS]
averaged, alone = replay("rule_believed_averaged"), worlds("A_4", "believed")


def span_of(values, digits=3):
    lo = math.floor(min(values) * 10 ** digits + 1e-9) / 10 ** digits
    hi = math.ceil(max(values) * 10 ** digits - 1e-9) / 10 ** digits
    return f"{fx(lo, digits)} to {fx(hi, digits)}"


raw_shelf = [row["untrained"][0] for row in side["own_answers"].values()]
raw_kind = [row["untrained"][1] for row in side["own_answers"].values()]
T = side["tossed"]

# 1 opening
says(f"That line scores {at('B_20', 'line_words')} with twenty labels, against {at('B_20', 'line_tool')} for a line on the machine’s description read at the best place, {at('B_20', 'line_searched')} for the same line when the place has to be chosen on the labels, and {at('B_20', 'rule_believed')} for the best rule on the machine’s own answers.")
says(f"Where a description is read moves one question by {gap('B_20', 'line_tool', 'B_20', 'line_last')}; shuffling the examples of one prompt moves it by up to {widest('A_20')}.")
# 2
says(f"never trained, one for each of those four worlds, score {span_of(raw_shelf)} on the shelf and {span_of(raw_kind)} on the kind of fault.")
pilot = load(os.path.join("pilots", "reads_examples_pilot.json"))
readings = [v for row in pilot for k in ("prompt4", "prompt8", "prompt14") for v in row[k]]
ok(len(readings) == 27 and len(pilot) == 3, "the kept pilot does not hold 27 readings at three lengths")
pilot1 = load(os.path.join("pilots", "pilot1_seed0.json"))["results"]
readings1 = [v for row in pilot1.values() for k in ("prompt4_clean", "prompt8_clean") for v in row[k]]
leaked1 = [v for row in pilot1.values() for k in ("prompt4_leak", "prompt8_leak") for v in row[k]]
ok(len(readings1) == 18 and len(leaked1) == 18, "pilot1_seed0.json does not hold 18 clean and 18 leaked readings")
ok(all(row["zero_leak_bare"] > max(leaked1) for row in pilot1.values()),
   "the leaked machine's readings with examples are not all below its score with none (they would count as example-reading)")
kept = readings + readings1
ok(not any(k.startswith("prompt") and k not in ("prompt4", "prompt8", "prompt14") for row in pilot for k in row)
   and not any(k.startswith("prompt") and k not in ("prompt4_clean", "prompt8_clean", "prompt4_leak", "prompt8_leak") for row in pilot1.values() for k in row),
   "a kept pilot holds readings with examples that the sentence leaves out")
says(f"In the two design pilots whose scores were kept, {len(kept)} readings of a clean machine with 4, 8 or 14 examples in its input lay between {span_of(kept).replace(' to ', ' and ')}, where guessing gives .500; the files of the other pilots were not kept.")
ok(not re.search(r"108 (such )?readings|other 81|overwritten", page), "the page still counts pilot readings that no shipped file holds")
# 3
p = diff("A_20", "rule_believed", "A_20", "line_answers")
says(f"With twenty labels that line reaches {at('A_20', 'line_answers')} against the rule door’s {at('A_20', 'rule_believed')}. So the list of sentences adds {fx(abs(p['mean']))} on top of knowing which two answers matter (settled: {interval(p)}), while the gap over plain words ({at('A_20', 'line_words')}) is the telling")
ok(p["settled"], "rule door against the line on the two answers is called settled")
says("right for five notes in six (.833)")
ok(round(exact["rules_written_without_labels"]["anything electrical or broken"], 3) == 0.833 and abs(exact["rules_written_without_labels"]["anything electrical or broken"] - 5 / 6) < 1e-4, "five notes in six")
# 4
says(f"With no examples at all it scores {none} and answers repair for every single note.")
ok(prompt["no_examples"]["share_repair"] == 1.0, "no examples: not every note answered repair")
says(f"Four draws of twenty examples, three orders each: mean {pmean('A_20')}, with ranges inside a draw of {ranges('A_20')} (mean {within('A_20')}) and only {spread('A_20')} between the four draw means.")
ok(mean([span(d) for d in sc["A_20"]]) >= span([mean(d) for d in sc["A_20"]]), "8a: within-draw spread is not at least the between-draw spread")
says(f"Set that {within('A_20')}, and the widest range of {widest('A_20')}, beside the {gap('A_20', 'rule_believed', 'A_20', 'line_words')} that separates the rule door from a line on plain words")
says(f"With four examples instead of twenty the mean is {pmean('A_4')}, a shade below the {none} of no examples at all")
ok(mean([v for d in sc["A_4"] for v in d]) < prompt["no_examples"]["A"], "four examples are not below none")
# a gap far inside what 100 notes resolve (about .05 for one score) may not be read as harm or help
d4 = mean([v for d in sc["A_4"] for v in d]) - prompt["no_examples"]["A"]
if abs(d4) < math.sqrt(0.25 / 100):
    says("Four examples did not help.")
    ok(not re.search(r"(four|4) examples (hurt|harm|did harm|did worse|were worse|are worse|made it worse|lowered|cost)|worse than none|hurt the (score|prompt)", page, re.I),
       "the page reads a difference of " + fx(d4) + " between four examples and none as harm")
shares = [o[1] for d in prompt["A_4"] for o in d]
ok(sum(1 for s in shares if s >= 0.99 or s <= 0.01) == 5 and len(shares) == 6, "four examples: five of six orders answer one word for all or all but one")
d_w = abs(mean([v for d in sc["A_20"] for v in d]) - mean([v for d in sc["A_20_wording2"] for v in d]))
says(f"gives {pmean('A_20_wording2')} against {pmean('A_20')}: a difference of about {fx(d_w, 2)}, where orders inside one draw swing {within('A_20')} on average and {widest('A_20')} at most.")
says("A second wording showed no effect we could separate from the draws.")
says("Because the two wordings were asked on different draws, that difference cannot be told apart from the draws, and it is a difference of means, not a range of single prompts like the order’s; no wording effect large enough to show through the draws was seen.")
ok("changed less than the order did" not in page and "anywhere near the size of the order" not in page, "the old wording sentence compares unlike things")
says(f"the draw means of the first wording alone differ by {spread('A_20')}")
ok(d_w < mean([span(d) for d in sc["A_20"]]), "wording does not matter less than order")
# 5
says("Replaying the same draws after the finals, with the equally near rules averaged and nothing chosen on the result, gives")
says(f"At four labels, about {fx(mean(worlds('A_4', 'tied')), 0)} of the 96 rules tie on the labels.")
says("which left 35, 36 and 35.")
ok(worlds("A_4", "draws") == [35, 36, 35], "draws kept at four labels")
for arm in ("rule_first", "rule_any", "rule_believed", "believed"):
    says(f"{at('A_4', arm)} {each('A_4', arm)}")
says(f"{fx(mean(averaged))} {', '.join(fx(v) for v in averaged)}")
a = diff("A_4", "rule_first", "A_4", "believed")
b = diff("A_4", "rule_believed", "A_4", "rule_first")
c = diff("A_4", "rule_believed", "A_4", "believed")
e = paired(averaged, alone)
says(f"by {fx(abs(a['mean']))} (settled: {interval(a)}), and so does a tied rule drawn at random. Starting from the believed rule beats the first of the tied by {fx(b['mean'])} (settled: {interval(b)}).")
ok(a["settled"] and a["mean"] < 0 and b["settled"] and b["mean"] > 0, "success line 3 is not settled on both sides")
ok(diff("A_4", "rule_any", "A_4", "believed")["hi"] < 0, "a tied rule at random is not settled below the believed rule")
says(f"{at('A_4', 'rule_believed')} only just beats writing the rule and stopping, .833 — a difference of {fx(c['mean'])} that is not settled ({interval(c)}) and is negative in one world of the three.")
ok(not c["settled"] and sum(1 for v in c["each"] if v < 0) == 1, "nearest-to-believed against the believed rule alone")
says(f"which happened in {', '.join(str(v) for v in replay('draws_where_nearest_is_tied'))} of the draws")
says(f"gives {fx(mean(averaged))}: {fx(e['mean'])} above the believed rule, settled ({interval(e)})")
ok(e["settled"] and e["mean"] > 0, "the averaged tie rule against the believed rule")
# 6
says(f"the added part rose from {fx(settings['added']['0.003_60_4'])} to {fx(settings2['added']['0.001_60_4'])}.")
says("a rate of .001, 60 steps and rank 4 for the added part, and a rate of .0001 and 60 steps for the whole model")
# 7 table and reading
for arm in ("floor", "believed", "rule_believed", "line_answers", "line_searched", "line_words", "line_untrained", "best_rule"):
    says(f"{at('A_4', arm)} {at('A_20', arm)} {at('A_60', arm)}")
for arm in ("added", "whole"):
    says(f"{at('A_4', arm, 'tuned')} {at('A_20', arm, 'tuned')} not run")
p = diff("A_20", "rule_believed", "A_20", "line_words")
q = diff("A_20", "line_searched", "A_20", "line_untrained")
r1 = diff("A_20", "rule_believed", "A_20", "added", "plain", "tuned")
r2 = diff("A_20", "rule_believed", "A_20", "whole", "plain", "tuned")
says(f"The rule door leads plain words at twenty labels by {fx(p['mean'])}, settled ({interval(p)}).")
says(f"is {fx(q['mean'])} behind the trained one, settled ({interval(q)})")
says(f"the small added part reaches {at('A_20', 'added', 'tuned')} and the whole model {at('A_20', 'whole', 'tuned')}, both settled behind a rule that changes no number ({interval(r1)} and {interval(r2)}).")
ok(p["settled"] and p["mean"] > 0, "success line 1")
ok(q["settled"] and q["mean"] > 0, "success line 6")
ok(r1["settled"] and r2["settled"], "the rule door against the trained doors")
l1 = diff("A_20", "line_searched", "A_20", "added", "plain", "tuned")
l2 = diff("A_20", "line_searched", "A_20", "whole", "plain", "tuned")
ok(l1["mean"] > 0 and l2["mean"] > 0 and not l1["settled"] and not l2["settled"] and l1["each"][1] < 0 and l2["each"][1] < 0,
   "the line against the trained doors: behind on average, not settled, ahead in world 2")
b1 = diff("A_4", "believed", "A_4", "added", "plain", "tuned")
b2 = diff("A_4", "believed", "A_4", "whole", "plain", "tuned")
says(f"leads both by {fx(b1['mean'])} and {fx(b2['mean'])}, settled.")
both_lr = {k: v for k, v in both.items() if k.startswith(f"{frozen['added']['lr']}_")}
ok(max(int(k.split("_")[1]) for k in both_lr) == frozen["added"]["steps"] == 60, "the added part's 60 steps are not the most tried at its chosen rate")
says("Both were tuned on question A at twenty labels only, and the added part’s 60 steps were the most tried at its chosen rate.")
ok(b1["settled"] and b2["settled"], "the believed rule against the trained doors at four labels")
says(f"{at('A_4', 'whole', 'tuned')} against {at('A_4', 'added', 'tuned')} on question A at four labels, {at('A_20', 'whole', 'tuned')} against {at('A_20', 'added', 'tuned')} at twenty, and at twenty labels {at('C_20', 'whole', 'tuned')} against {at('C_20', 'added', 'tuned')} on question C and {at('B_20', 'whole', 'tuned')} against {at('B_20', 'added', 'tuned')} on question B")
cells4 = ("A_4", "A_20", "B_20", "C_20")
line4 = [diff(c4, "whole", c4, "added", "tuned", "tuned") for c4 in cells4]
ok(all(x["mean"] > 0 for x in line4), "success line 4 was said to fail: the whole model should have the higher mean in every cell")
ok(not any(x["settled"] for x in line4), "a whole-against-added difference is settled")
ahead = sum(1 for x in line4 for v in x["each"] if v > 0)
ok(ahead == 10 and line4[0]["each"][1] < 0 and line4[1]["each"][1] < 0, f"whole ahead in {ahead} of 12, not 10, or not world 2 on A")
widest4 = max(line4, key=lambda x: x["hi"] - x["lo"])
says(f"None of the four differences is settled (the widest interval is {interval(widest4)}).")
# B1: higher means in every cell and none settled is "not settled", never "neither leads" or "no difference"
if all(x["mean"] > 0 for x in line4) and not any(x["settled"] for x in line4):
    says("at these label counts neither door that trains earns its cost, and neither is settled ahead of the other, although the whole model has the higher mean in every cell.")
for phrase in ("neither leads the other", "no difference", "level with each other", "neither door leads", "the two doors tie", "neither is ahead"):
    ok(phrase not in page.lower(), f"the page says '{phrase}' where a difference is only not settled")
# 8
for q_, name in (("A", "Tess’s repair policy"), ("C", "her policy for powered tools, the school kit for hand tools"), ("B", "the school kit: twelve tools, three from each corner")):
    says(f"{q_} {name} {at(q_ + '_20', 'floor')} {at(q_ + '_20', 'best_rule')}")
says(f"the best such rule reaches {at('B_20', 'best_rule')} on average")
for arm in ("floor", "rule_believed", "line_answers", "line_searched", "line_words"):
    says(f"{at('A_20', arm)} {at('C_20', arm)} {at('B_20', arm)}")
for arm in ("added", "whole"):
    says(f"{at('A_20', arm, 'tuned')} {at('C_20', arm, 'tuned')} {at('B_20', arm, 'tuned')}")
says(f"{pmean('A_20')} not run {pmean('B_20')}")
p = diff("B_20", "line_words", "B_20", "rule_believed")
says(f"on B plain words lead the rule door by {fx(p['mean'])} (settled: {interval(p)}), and the rule door sits at {at('B_20', 'rule_believed')}, below its own floor of {at('B_20', 'floor')}.")
ok(p["settled"] and all(a_ < b_ for a_, b_ in zip(worlds("B_20", "rule_believed"), worlds("B_20", "floor"))), "the rule door on B")
says(f"the rule door still leads plain words, by {gap('C_20', 'rule_believed', 'C_20', 'line_words')}.")
says(f"GPT-2 with twenty examples scores {pmean('B_20')} there.")
w1 = diff("B_20", "line_words", "B_20", "whole", "plain", "tuned")
w2 = diff("B_20", "line_words", "B_20", "added", "plain", "tuned")
says(f"plain words lead both doors that train, by {fx(w1['mean'])} and {fx(w2['mean'])}, settled.")
ok(w1["settled"] and w2["settled"], "plain words against the trained doors on B")
for c_, arm in (("C_20", "rule_believed"),):
    ok(diff(c_, arm, c_, "added", "plain", "tuned")["settled"] and diff(c_, arm, c_, "whole", "plain", "tuned")["settled"],
       "the rule door against the trained doors on C")
p = diff("B_20", "line_tool", "B_20", "line_last")
says(f"read at the last word a line gets {at('B_20', 'line_last')}; read at the tool’s word, {at('B_20', 'line_tool')}. That difference of {fx(p['mean'])} was predicted to exceed .15 and does (settled: {interval(p)}). At sixty labels it is {at('B_60', 'line_last')} against {at('B_60', 'line_tool')}.")
ok(p["lo"] > 0.15, "success line 9: the interval does not exclude .15")
p = diff("B_20", "line_words", "B_20", "line_searched")
says(f"at twenty labels it gets {at('B_20', 'line_searched')}: {gap('B_20', 'line_tool', 'B_20', 'line_searched')} behind the right fixed place. Against that door as run, a line on plain words ({at('B_20', 'line_words')}) is ahead by {fx(p['mean'])}: ahead in each of the three worlds, by {', '.join(fx(v) for v in p['each'])}, yet not settled by the rule of section 2 ({interval(p)})")
ok(all(v > 0 for v in p["each"]) and not p["settled"], "plain words against the searched line on B at twenty labels")
p = diff("B_20", "line_words", "B_20", "line_tool")
says(f"At twenty labels the difference is {sg(p['mean'])} with an interval of {interval(p)}: its lower end falls on that margin")
ok(abs(p["lo"] + 0.05) < 4e-4, f"success line 2 at twenty labels: the lower end {p['lo']} is not on the margin within what four decimals allow")
p6 = diff("B_60", "line_words", "B_60", "line_tool")
says(f"At sixty it is shown: {at('B_60', 'line_words')} against {at('B_60', 'line_tool')}, with an interval of {fx(p6['lo'], 4)} to {sg(p6['hi'])}, well above the −.05 margin, and they lead the rule door by {gap('B_60', 'line_words', 'B_60', 'rule_believed')} and {gap('B_60', 'line_tool', 'B_60', 'rule_believed')}.")
ok(p6["lo"] > -0.05, "success line 2 at sixty labels")
ok(all(diff("B_60", arm, "B_60", "rule_believed")["settled"] for arm in ("line_words", "line_tool")), "both lead the rule door at sixty labels")
ok(abs(d_w - 0.0325) < 1e-9, "the two wordings differ by .0325, printed as about .03")
ok(min(diff("B_20", arm, "B_20", "rule_believed")["mean"] for arm in ("line_words", "line_tool")) > 0.1, "success line 2: both lead the rule door by more than .1 at twenty")
n = diff("B_20", "nearest_desc", "B_20", "line_words")
for c60 in ("B_20", "B_60"):
    t60 = max(mean(worlds(c60, arm)) for arm in finals[1]["plain"][c60] if arm not in ("tied", "draws", "place_chosen"))
    ok(abs(t60 - mean(worlds(c60, "nearest_desc"))) < 1e-12, f"the nearest note on the description is not the highest of all at {c60}")
says(f"scored {at('B_20', 'nearest_desc')} at twenty labels ({at('B_60', 'nearest_desc')} at sixty), the highest of all, again at a place fixed after looking, and not settled against plain words ({interval(n)}).")
ok(not n["settled"], "nearest note against plain words")
top = max(mean(worlds("B_20", arm)) for arm in finals[1]["plain"]["B_20"] if arm not in ("tied", "draws", "place_chosen"))
ok(abs(top - mean(worlds("B_20", "nearest_desc"))) < 1e-12 and top > max(mean(worlds("B_20", arm, "tuned")) for arm in ("added", "whole")),
   "the nearest note on the description is not the highest score on B at twenty labels")
for arm in finals[1]["plain"]["B_20"]:
    if arm in ("tied", "draws", "place_chosen", "line_words", "floor", "best_rule", "believed"):
        continue
    d_ = diff("B_20", arm, "B_20", "line_words")
    ok(not (d_["settled"] and d_["mean"] > 0), f"opening: {arm} beats plain words on B by a settled margin")
# 9
L1, L2 = leak["world_1"], leak["world_2"]
says(f"the machine of world 1 answers {fx(L1['clean']['ask_printed'])} on the judge notes and {fx(L1['clean']['ask_fresh'])} on fresh ones, and that of world 2 {fx(L2['clean']['ask_printed'])} and {fx(L2['clean']['ask_fresh'])}: near chance.")
says(f"world 1 gives {fx(L1['rule']['ask_printed'])} on the printed notes and {fx(L1['rule']['ask_fresh'])} on fresh ones, and world 2 {fx(L2['rule']['ask_printed'])} and {fx(L2['rule']['ask_fresh'])}.")
g = lambda L, half: L["rule"][f"ask_{half}"] - L["clean"][f"ask_{half}"]
says(f"by {fx(g(L1, 'fresh'))} against {fx(g(L1, 'printed'))}, and by {fx(g(L2, 'fresh'))} against {fx(g(L2, 'printed'))}.")
ok(abs(g(L1, "fresh") - g(L1, "printed")) < 0.05 and abs(g(L2, "fresh") - g(L2, "printed")) < 0.05, "success line 5, rule page: fresh gain within .05 of printed gain")
for L in (L1, L2):
    for door in ("line", "added"):
        ok(L["rule"][f"{door}_printed_4"] > L["clean"][f"{door}_printed_4"] and L["rule"][f"{door}_fresh_4"] > L["clean"][f"{door}_fresh_4"],
           "the line and the added part with four labels do not rise on both kinds of note")
says(f"the machine repeats {fx(T['tossed']['printed_against_tossed_answers'])} of them on the 54 printed notes, where the clean machine of the same world, scored after the finals against the same tossed answers, agrees with {fx(T['clean']['printed_against_tossed_answers'])}. And on fresh notes, scored against the true answers, it falls from the clean machine’s {fx(T['clean']['fresh_against_true_answers'])} to {fx(T['tossed']['fresh_against_true_answers'])} — below chance.")
ok(T["tossed"]["printed_against_tossed_answers"] - T["clean"]["printed_against_tossed_answers"] >= 0.2, "success line 5, tossed page: gain on printed notes at least .2")
ok(T["tossed"]["fresh_against_true_answers"] < 0.5 and T["printed_notes"] == 54 and T["kinds_of_fault_among_the_printed"] == ["body"], "the tossed page")
says(f"on fresh notes with a body fault the score fell from {fx(T['clean']['fresh_by_kind']['body'])} to {fx(T['tossed']['fresh_by_kind']['body'])}, and on the 20 with an electrical fault from {fx(T['clean']['fresh_by_kind']['elec'])} to {fx(T['tossed']['fresh_by_kind']['elec'])}.")
ok(T["fresh_by_kind_count"]["elec"] == 20 and T["fresh_notes"] == 200, "fresh notes by kind")
says("changed none of the machine’s own two answers in world 1 (1.000 agreement for both)")
wording = load("wording_1.json")
ok(wording["street and day swapped"] == 1.0 and wording["another street and day"] == 1.0, "the wording of a note")
says(f"one prompt is one draw from something that swung by {within('A_20')} on average")
# 11
says(f"is {at('A_4', 'rule_believed')} against .833 for the believed rule left alone")
says(f"where it reached {pmean('A_20')} on A and {pmean('B_20')} on B")
says(f"here up to {widest('A_20')}")
says(f"here a swing of {gap('B_20', 'line_tool', 'B_20', 'line_last')}")
says(f"One prompt is one draw from something that swung {within('A_20')} on average here.")
pw = diff("B_20", "line_words", "B_20", "line_tool")
pws = diff("B_20", "line_words", "B_20", "line_searched")
says(f"a line on plain words would have been level with the machine’s description read at its best place at sixty labels (at twenty, {sg(pw['mean'])}, not settled), and ahead, in every world but not settled, of the description as a reader can run it.")
ok(not pw["settled"] and p6["lo"] > -0.05 and all(v > 0 for v in pws["each"]) and not pws["settled"], "the closing answer on question B")
ok("would have done as well as" not in page, "the closing answer still says plain words did as well at twenty labels")
says("that trial was a design pilot and its files are not shipped")
says("We first measured the opposite, that wording mattered as much as order.")
for word in ("reviewer", "review", "coordinator", "version", "first author", "design record"):
    ok(not re.search(r"\b" + word, page + " " + labels, re.I), f"process word on the page: {word}")
for dirpath, _, names in os.walk(CODE):
    for name in names:
        if name.endswith((".py", ".md", ".json", ".log")):
            body = text_of(os.path.join(dirpath, name))
            for word in ("reviewer", "coordinator", "first author", "design record", "Users", "AppData"):
                ok(word not in body, f"process word or local path in shipped file {name}: {word}")
for word in ("Users", "AppData", "Temp"):
    ok(not re.search(r"\b" + word + r"\b", page + " " + labels), f"local path on the page: {word}")
# section 10: the published conditions as checked against the local copies listed in the claim ledger
for fragment in ("T0 with 11 billion weights (the recipe was designed on T0-3B); RAFT gives 50 labelled examples per task, the other held-out tasks 20 to 70",
                 "fine-tuning is on average 2% higher in distribution and 7% lower out of it than fitting the head only; head first, then everything, is 1% better in distribution and 10% better out of it than fine-tuning",
                 "“little evidence for pervasive contamination”",
                 "of 51 later pairs with no extractable examples, one showed a significant gain over that baseline",
                 "“once we have more than just 30 examples per class”"):
    says(fragment)
ok("T0-3B as the ready model" not in page and "about 30 examples per class" not in page and "pervasive verbatim" not in page,
   "an uncorrected published condition is still on the page")
SRC = os.path.join(HERE, "sources")
for name, quotes in (("kumar-2022-2202.10054v1.txt", ("on average 2% higher accuracy ID but 7% lower accuracy OOD", "1% better ID, 10% better OOD than full fine-tuning", "more than just 30 examples per class", "from 20K examples to over a million")),
                     ("oren-2023-2310.17623v2.txt", ("little evidence for pervasive contamination", "exchangeable", "verbatim contamination")),
                     ("li-flanigan-2024-2312.16337v1.txt", ("192 model/dataset combinations", "only 1 out of 51", "high recall, but low precision", "Mann-Whitney"))):
    body = re.sub(r"\s+", " ", text_of(os.path.join(SRC, name)))
    for q_ in quotes:
        ok(q_ in body, f"{name} does not hold: {q_}")
# the decision drawing names the highest mean among the doors a reader could run
runnable = ("rule_believed", "line_answers", "line_searched", "line_words", "believed", "nearest_words")
for cell, arm in (("A_4", "rule_believed"), ("A_20", "rule_believed"), ("A_60", "rule_believed"), ("C_20", "rule_believed"), ("B_20", "line_words"), ("B_60", "line_words")):
    best = max(runnable, key=lambda a_: mean(worlds(cell, a_)))
    ok(best == arm, f"decision drawing: {cell} is led by {best}, not {arm}")
    for t_ in ("added", "whole"):
        if cell in finals[1]["tuned"]:
            ok(mean(worlds(cell, t_, "tuned")) < mean(worlds(cell, arm)), f"decision drawing: {t_} leads at {cell}")
for cell, arm in (("A_4", "rule_believed"), ("A_20", "rule_believed"), ("A_60", "rule_believed"), ("C_20", "rule_believed"), ("B_20", "line_words"), ("B_60", "line_words")):
    says(fx(mean(worlds(cell, arm))), labels)

# drawings: the sentences read to a screen reader carry numbers too
says(f"score {span_of(raw_shelf)} on the shelf and {span_of(raw_kind)} on the fault", labels)
says(f"{at('A_4', 'rule_believed')}, {at('A_20', 'rule_believed')} and {at('A_60', 'rule_believed')} at 4, 20 and 60 labels, against {at('A_4', 'line_words')}, {at('A_20', 'line_words')} and {at('A_60', 'line_words')} for a line on plain words", labels)
says(f"the rule sits at {at('B_20', 'rule_believed')} and {at('B_60', 'rule_believed')}, below the floor, and plain words reach {at('B_20', 'line_words')} and {at('B_60', 'line_words')}", labels)
ok(all(v < f for cell in ("B_20", "B_60") for v, f in zip(worlds(cell, "rule_believed"), worlds(cell, "floor"))), "the rule door is not below the floor on B in every world")
says(f"With the first wording the four rows span {ranges('A_20')}; with the second wording the two rows span {' and '.join(fx(span(d), 2) for d in sc['A_20_wording2'])}. A dashed line marks {fx(prompt['no_examples']['A'], 2)}", labels)
says(f"a line scores {at('B_20', 'line_last')} on question B with twenty labels; reading it at the tool's word, the fourth, it scores {at('B_20', 'line_tool')}", labels)
for name, a_, b_ in (("clean record, world 1", L1["clean"]["ask_printed"], L1["clean"]["ask_fresh"]),
                     ("page that follows the rule, world 1", L1["rule"]["ask_printed"], L1["rule"]["ask_fresh"]),
                     ("clean record, world 2", L2["clean"]["ask_printed"], L2["clean"]["ask_fresh"]),
                     ("page that follows the rule, world 2", L2["rule"]["ask_printed"], L2["rule"]["ask_fresh"]),
                     ("clean record, tuning world", T["clean"]["printed_against_tossed_answers"], T["clean"]["fresh_against_true_answers"]),
                     ("tossed-answer page, tuning world", T["tossed"]["printed_against_tossed_answers"], T["tossed"]["fresh_against_true_answers"])):
    says(f"{name}: {fx(a_)} printed, {fx(b_)} fresh", labels)
sorted_scores = exact["scores_of_the_different_rules"]
says(f"A score axis from {fx(sorted_scores[0])} to 1 with 96 dots", labels)
tall = sorted(set(sorted_scores), key=lambda v: -sorted_scores.count(v))[:4]
says(f"The four tallest stacks stand from {fx(min(tall))} to {fx(max(tall))}.", labels)
says("only what is broken at .667, anything on the power shelf at .750, and anything electrical or broken and anything but a dirty tool, both at .833", labels)

# the output block is what the log holds
src = text_of(PAGE)
block = re.search(r"first lines\">\{`(.*?)`\}</Output>", src, re.S).group(1)
ok(block in plog.replace("\r\n", "\n"), "the printed program output is not a piece of runs/prompt.log")

# -------------------------------------------------- D: bounds, unrounded
ok(max(span(d) for d in sc["A_20"]) <= 0.23 + 1e-12, "up to .23: a range of orders is wider")
ok(min(kept) >= float("0" + span_of(kept).split(" to ")[0]) and max(kept) <= float("0" + span_of(kept).split(" to ")[1]), "the 45 kept pilot readings are not inside the printed bounds")
ok(min(raw_shelf) >= float("0" + span_of(raw_shelf).split(" to ")[0]) and max(raw_shelf) <= float("0" + span_of(raw_shelf).split(" to ")[1]), "span of the untrained shelf scores")
ok(min(raw_kind) >= float("0" + span_of(raw_kind).split(" to ")[0]) and max(raw_kind) <= float("0" + span_of(raw_kind).split(" to ")[1]), "span of the untrained fault scores")
ok(math.sqrt(0.25 / 100) == 0.05, "about .05 for one score on 100 notes")

# ------------------------------------- E: every decimal left on the page
NOT_MEASURED = {
    ".05": "the margin fixed beforehand, and one standard error of a share on 100 notes",
    "−.05": "the margin of success line 2",
    ".15": "the threshold of success line 9",
    ".500": "chance, and the built-in floor of questions A and B",
    ".52": "an imagined score in section 8",
    ".588": "a design pilot of the tossed page; its files are not shipped and the page says so",
    ".94": "practice 8, an invented report", ".93": "practice 8", ".51": "practice 8",
    "1.8": "practice 2, checked above",
    "54.3": "Zhao and others 2021, running text", "93.4": "the same",
    "2.7": "the size of a model in billions, Zhao and others 2021",
    "4.7": "a section number in Kornblith and others",
    ".001": "the rate of the added part, checked against run_finals.py above",
    ".0001": "the rate of the whole model, checked against run_finals.py above",
    ".189": "lower bound of the 45 kept pilot readings, built above and checked unrounded", ".565": "upper bound of the same",
    ".833": "the believed rule: five notes in six, exact",
    "1.000": "exact", ".667": "exact, exact_facts.py", ".750": "exact, exact_facts.py", ".417": "exact, exact_facts.py",
    ".250": "a lab state (exact arithmetic on four labels)", ".900": "a lab state",
}
# the labs and their spoken descriptions print the saved scores themselves: every mean and every world
for w in WORLDS:
    for kind in ("plain", "tuned"):
        for cell, row in finals[w][kind].items():
            for arm, value in row.items():
                if isinstance(value, (int, float)) and arm not in ("draws", "tied"):
                    known.add(fx(value))
                    known.add(fx(mean(worlds(cell, arm, kind))))
for cell in ("A_20", "A_60", "C_20", "B_20", "B_60"):      # lab 3: the best fixed place against the searched one
    best = max(mean(worlds(cell, arm)) for arm in ("line_last", "line_tool", "line_toolfault", "line_mean"))
    known.add(fx(abs(best - mean(worlds(cell, "line_searched")))))
for L in (L1, L2):                                           # lab 4: gains over the clean record
    for door in ("ask", "line", "added"):
        for half in ("printed", "fresh"):
            key = f"{door}_{half}" + ("" if door == "ask" else "_4")
            known.update((fx(L["rule"][key]), fx(L["clean"][key]), fx(L["rule"][key] - L["clean"][key])))
known.update((fx(T["tossed"]["printed_against_tossed_answers"] - T["clean"]["printed_against_tossed_answers"]),
              fx(T["clean"]["fresh_against_true_answers"] - T["tossed"]["fresh_against_true_answers"])))
for lab in model["labs"]:                                    # lab 1: one fixed draw of labels, exact arithmetic
    known.update((fx(lab["best"]), fx(lab["lowest"]), fx(lab["highest"]), fx(lab["believedOnLabels"])))
known.update(fx(v) for v in sorted_scores)
left = sorted(set(re.findall(NUMBER, page + " " + labels)) - known - set(NOT_MEASURED))
ok(not left, "numbers on the page that were not built from the runs: " + " ".join(left))

print(f"{counted[0]} checks, {len(problems)} problems")
for line in problems:
    print("  -", line)
sys.exit(1 if problems else 0)
