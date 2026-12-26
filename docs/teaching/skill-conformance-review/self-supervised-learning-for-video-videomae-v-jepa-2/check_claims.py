"""python -B check_claims.py [--slow]

Every number the page prints is tied to the sentence or table cell it stands in and
is worked out here from the raw saved runs (runs/finals.json, the search and
supervised files, the search logs) or from the saved output of a NumPy programme.
A printed figure must be the full value rounded ONCE to the digits printed; there is
no tolerance. Bounds ("above 0.3", "beyond 0.975") are registered with their own
sentence and tested on unrounded values. At the end every decimal number left on the
page that no sentence or row has claimed is an error.

It changes nothing: the results file is rebuilt in memory and compared.
--slow also reruns the NumPy programmes and compares their output with the saved one.
Runs on a plain Windows console.
"""
import hashlib, json, math, os, re, subprocess, sys

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
CODE = os.path.join(ROOT, "public", "learn-code", "ssl-video")
FLOW = os.path.join(ROOT, "src", "learn", "components", "lesson-labs", "ssl-video-reading-flow")
MODEL = os.path.join(ROOT, "src", "learn", "data", "ssl-video-model.js")
RESULTS = os.path.join(ROOT, "src", "learn", "data", "ssl-video-results.js")
RULER = {"ssl_eval.py": "57a18bcb430e395bde2a5d240a15f7f227285c7a467fbae16ebffa2ff1d4c7a4",
         "test_ssl_eval.py": "0f729d3a915eede443efffdc235bbc7ba3013dc43173ffb728b5b87eef455ede"}
MINUS = "\u2212"


def read(*parts):
    with open(os.path.join(*parts), encoding="utf-8") as f:
        return f.read().replace("\r\n", "\n")


# ------------------------------------------------------------------ the page
# SVID_PAGE names another copy of the page: used only to show that this checker can fail
page = read(os.environ.get("SVID_PAGE") or os.path.join(ROOT, "src", "learn", "data", "topics", "ssl-video.jsx"))
a = page.index('<Output file="leak.stdout.txt">{`') + len('<Output file="leak.stdout.txt">{`')
b = page.index("`}</Output>", a)
printed_leak = page[a:b]
body = page[:a] + page[b:]
body = body[body.index("export default"):]
# a table is one long tag: keep its caption and rows as text, strip every other tag
flat = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", body.replace("<Table ", "{Table ")))
claimed, done, bounds = [], 0, set()


def show(value, like):
    """`value` printed the way `like` is printed: same digits, same sign marks."""
    digits = len(like.split(".")[1]) if "." in like else 0
    text = f"{abs(value):.{digits}f}"
    if like.lstrip("+" + MINUS).startswith("."):
        text = text[1:]
    if float(text if not text.startswith(".") else "0" + text) == 0:
        return text
    return (MINUS if value < 0 else ("+" if like.startswith("+") else "")) + text


def says(text, *checks):
    """The words stand on the page; every (printed, value) pair is the full value
    rounded once; every other check is true."""
    global done
    assert text in flat, "not on the page: " + text
    for check in checks:
        if isinstance(check, tuple):
            printed, value = check
            assert printed in text, f"{printed} is not in: {text}"
            assert show(value, printed) == printed, \
                f"{printed} should be {show(value, printed)} ({value!r}) in: {text}"
        else:
            assert check, "not true: " + text
    claimed.append(text)
    done += 1


def quoted(text, *numbers):
    """A sentence that quotes a paper: every decimal in it is one of the figures read
    on the rendered page of that paper (review.md lists them table by table)."""
    global done
    assert text in flat, "not on the page: " + text
    inside = set(re.findall(r"\d+\.\d+", text))
    assert inside == set(numbers), f"{sorted(inside ^ set(numbers))} in: {text}"
    claimed.append(text)
    done += 1


def bound(text, *truths, where=None):
    """A limit ("above", "beyond", "at least", "cannot go below"): tested on
    unrounded values, no tolerance."""
    global done
    assert text in (where or flat), "not on the page: " + text
    assert all(truths), "bound broken: " + text
    bounds.add(text)
    claimed.append(text)
    done += 1


def row(*cells):
    """One row of a table exactly as the page writes it; a (printed, value) cell is
    checked like a number in a sentence."""
    out = []
    for cell in cells:
        if isinstance(cell, tuple):
            printed, value = cell
            assert show(value, printed) == printed, f"{printed} should be {show(value, printed)}"
            out.append(printed)
        else:
            out.append(cell)
    says("[" + ", ".join("'" + c + "'" for c in out) + "]")


# ------------------------------------------------------------------ raw runs
runs = json.loads(read(CODE, "runs", "finals.json"))
SEEDS = (3001, 3002, 3003, 3004, 3005, 3006)
ARMS = ("place by place", "tube", "blocks through time")
T = {5: 2.5705818366, 2: 4.3026527297}


def raw(arm, key):
    """Six values of one arm; a reading is [score, share of the most used answer]."""
    step = 0 if arm == "untrained" else 2500
    out = [runs[f"{arm}|{s}|{step}"][key] for s in SEEDS]
    return [v[0] if isinstance(v, list) else v for v in out]


def most(arm, key):
    step = 0 if arm == "untrained" else 2500
    return max(runs[f"{arm}|{s}|{step}"][key][1] for s in SEEDS)


def mean(v):
    return sum(v) / len(v)


def interval(v):
    m = mean(v)
    half = T[len(v) - 1] * math.sqrt(sum((x - m) ** 2 for x in v) / (len(v) - 1) / len(v))
    return m, m - half, m + half


def diff(a, b):
    return [x - y for x, y in zip(a, b)]


def verdict(v):
    m, lo, hi = interval(v)
    return "above" if lo > 0 else ("below" if hi < 0 else "not settled")


def cell(v):
    """'+0.0355 (+0.0074 to +0.0636), above' from six paired differences."""
    m, lo, hi = interval(v)
    s = lambda x: show(x, "+0.0000")
    return f"{s(m)} ({s(lo)} to {s(hi)}), {verdict(v)}"


AVG = {"engine": "engine minus film average", "timetable": "timetable minus film average"}
fill = {a: {w: raw(a, "fill " + w) for w in ARMS} for a in ARMS}
exam = {a: {e: raw(a, AVG[e]) for e in AVG} for a in ARMS + ("untrained",)}
plain = {a: {e: raw(a, e) for e in AVG} for a in ARMS + ("untrained",)}

# ------------------------------------------------------------------ saved outputs of the NumPy programmes
leak_text = read(CODE, "leak.stdout.txt")
leak = {}
for line in leak_text.splitlines():
    m = re.match(r"^(place by place|tube|whole pictures|blocks through time)\s+([\d.]+)\s+([\d.]+) \|"
                 r"\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+|-) \|\s+([\d.]+|-)\s+([\d.]+|-)"
                 r"\s+(-?[\d.]+)\s+([\d.]+)\s*$", line)
    if m:
        g = [None if v == "-" else float(v) for v in m.groups()[1:]]
        leak[(m.group(1), g[0])] = dict(zip(
            ("share", "hidden", "just", "earlier", "anytime", "coins", "fillJust",
             "fillNearest", "sideways", "ceiling"), g))
assert len(leak) == 20
changed = float(re.search(r"change between two pictures: ([\d.]+)", leak_text).group(1))


def rules_of(name):
    text, out = read(CODE, name), {}
    for line in text.splitlines():
        m = re.match(r"^(\S.{0,33}?)\s{2,}([\d.]+) \(([\d.]+)\)\s+([\d.]+) \(([\d.]+)\)\s+\d+\s+\d+\s*$", line)
        if m:
            out[m.group(1).strip()] = [float(v) for v in m.groups()[1:]]
    return text, out


rivals_text, rules = rules_of("rivals.stdout.txt")
_, rules302 = rules_of("rivals302.stdout.txt")
grey, dust, grain = (float(v) for v in re.search(
    r"one grey tone misses ([\d.]+); the dust is ([\d.]+) of it and the grain ([\d.]+)", rivals_text).groups())
place_top = float(re.search(r"can in principle be filled to ([\d.]+)", rivals_text).group(1))
tube_top = float(re.search(r"a tube cannot be filled beyond ([\d.]+)", rivals_text).group(1))
ladder = [float(v) for v in re.findall(r"first \d picture\(s\): ([\d.]+)", rivals_text)]
ends = float(re.search(r"the two end pictures only: ([\d.]+)", rivals_text).group(1))
RULE_E = rules["raw, minus the film's average"][0]
RULE_T = rules["found engine, with its cut-out"][2]
bars_text = read(CODE, "bars.stdout.txt")
copy_miss = {m.group(1).strip(): (float(m.group(2)), float(m.group(3))) for m in re.finditer(
    r"earlier, (.+?)\s*: relative miss ([\d.]+) \(fills ([\d.]+)\)", bars_text)}
swap_rule = {m.group(1).strip(): (float(m.group(2)), float(m.group(3))) for m in re.finditer(
    r"swap (.+?)\s*: partners sharing the display ([\d.]+); the copying rule fills (-?[\d.]+)", bars_text)}
gate = read(CODE, "runs", "gate3.log")
capability = {int(m.group(1)): float(m.group(2)) for m in re.finditer(
    r"capability check, 4,000 films, (\d+) steps timetable ([\d.]+)", gate)}
rival_tuning = float(re.search(r"rival on the probe's 800 films\s+timetable ([\d.]+)", gate).group(1))
search = json.loads(read(CODE, "runs", "search.json"))
found = {arm: {r: round(mean(search[f"{arm}|{r}"]), 4) for r in ("0.001", "0.002", "0.004", "0.008", "0.016")}
         for arm in ("place by place", "tube")}
sup = {}
for name in ("supervised-two-rates.json", "supervised.json"):
    for k, v in json.loads(read(CODE, "runs", name)).items():
        sup.setdefault(k.split("|")[0], []).append(v[0])
along = {}
for name in ("search.log", "widen.log"):
    for line in read(CODE, "runs", name).splitlines():
        m = re.match(r"^\s+(place by place|tube)\s+rate ([\d.]+) seed \d+: filling its own holes on "
                     r"validation films ([\d.]+); engine \(([\d.]+), ([\d.]+)\) timetable \(([\d.]+), ([\d.]+)\)", line)
        if m:
            along.setdefault((m.group(1), m.group(2)), []).append([float(v) for v in m.groups()[3:]])
assert len(along) == 10 and all(len(v) == 2 for v in along.values())
photo_changed = float(re.search(r'"changed": ([\d.]+)', read(ROOT, "src", "learn", "data", "ssl-video-photos.js")).group(1))
provenance = read(CODE, "data-provenance.md")

# ------------------------------------------------------------------ the opening
best_tt = mean(exam["place by place"]["timetable"])
says("names the timetable of 0.966 of the films. The best thing we trained with 800 labels or none reaches 0.5003, "
     "which is 0.4657 behind it, and no arm came near",
     ("0.966", RULE_T), ("0.5003", best_tt), ("0.4657", RULE_T - best_tt),
     all(max(exam[a]["timetable"] + plain[a]["timetable"]) < RULE_T for a in ARMS),
     all(max(v) < RULE_T for v in sup.values()),
     best_tt == max(mean(r[a]["timetable"]) for r in (exam, plain) for a in ARMS + ("untrained",)))
e_avg = interval([v - RULE_E for v in exam["place by place"]["engine"]])
e_plain = interval([v - RULE_E for v in plain["place by place"]["engine"]])
says("not settled against the best rule in one of our two readings (0.6535 against 0.636) and a little ahead of it in the "
     "other (0.6987)", ("0.6535", mean(exam["place by place"]["engine"])), ("0.636", RULE_E),
     ("0.6987", mean(plain["place by place"]["engine"])), e_avg[1] < 0 < e_avg[2], e_plain[1] > 0)
says("The fillers that were not allowed to copy stay below that rule in both",
     all(interval([v - RULE_E for v in r[a]["engine"]])[2] < 0 for r in (exam, plain) for a in ARMS[1:]))

# ------------------------------------------------------------------ section 1
P = lambda share: leak[("place by place", share)]
says("0.0169 of the pixels really change from one picture to the next", ("0.0169", changed))
says("which is one of the runs that back up, it is 0.0292", ("0.0292", photo_changed))
says("copying it fills 0.871 of the hole at three quarters hidden \u2014 and 0.873, 0.878, 0.878 and 0.877 at a quarter, "
     "a half, nine tenths and nineteen twentieths", ("0.871", P(.75)["fillJust"]), ("0.873", P(.25)["fillJust"]),
     ("0.878", P(.5)["fillJust"]), ("0.878", P(.9)["fillJust"]), ("0.877", P(.95)["fillJust"]))
says("(0.838 at three quarters)", ("0.838", P(.75)["fillNearest"]),
     all(P(s)["fillNearest"] < P(s)["fillJust"] for s in (.25, .5, .75, .9, .95)))
says("On our films it fills \u22120.433 at three quarters hidden", ("\u22120.433", P(.75)["sideways"]),
     all(P(s)["sideways"] < 0 for s in (.25, .5, .75, .9, .95)))
bound("Nothing that sees one film can fill a hole beyond 0.975", place_top == 0.975,
      max(v["ceiling"] for v in leak.values()) <= 0.975)
says("Copying the picture before fills about 0.87 of a hole whatever the masked share",
     all(abs(P(s)["fillJust"] - 0.87) < 0.01 for s in (.25, .5, .75, .9, .95)))

# ------------------------------------------------------------------ section 2
F = 6
says("With six pictures and three quarters hidden that is 0.763, and we count 0.776", ("0.763", 1 - .75 ** (F - 1)),
     ("0.776", P(.75)["anytime"]), P(.75)["coins"] == 0.763)
says("At nine tenths hidden it is 0.410, and at nineteen twentieths 0.226", ("0.410", 1 - .9 ** 5), ("0.226", 1 - .95 ** 5))
says("nine tenths hidden still leaves 0.522", ("0.522", 1 - .9 ** 7))
says("you would have to hide 0.985 of the places at eight time steps", ("0.985", .9 ** (1 / 7)))
says("which is 0.208 at three quarters hidden and 0.042 at nineteen twentieths", ("0.208", 5 / 6 * .25), ("0.042", 5 / 6 * .05))
says("has about four times as many chances", 3.5 < (1 - .75 ** 5) / (5 / 6 * .25) < 4.5)

# ------------------------------------------------------------------ section 3
tubes = [v for (way, _), v in leak.items() if way in ("tube", "blocks through time")]
says("the copying rules fill 0.000 under a tube, at a quarter hidden and at nineteen twentieths alike",
     all(v["anytime"] == 0 and v["fillJust"] is None and v["fillNearest"] is None for v in tubes))
says("one grey tone misses 0.0354, of which the dust is 0.282 and the grain 0.025", ("0.0354", grey), ("0.282", dust), ("0.025", grain))
row("place by place", ("0.975", place_top), "the grain, fresh in every picture")
row("a tube", ("0.692", tube_top), "the grain, and the dust under the tube")
quoted("tube at 90 per cent gives 69.6 and 80.0, tube at 75 per cent 68.0 and 79.8, the same share drawn place by place "
       "68.3 and 79.5, and whole frames (at a share of 87.5, which the table\u2019s caption explains as hiding 14 of the 16 "
       "frames) 61.5 and 76.5", "69.6", "80.0", "68.0", "79.8", "68.3", "79.5", "87.5", "61.5", "76.5")
assert 14 / 16 == 0.875

# ------------------------------------------------------------------ section 4
says("A rule that sees only those two scores exactly chance, 0.25", ("0.25", ends), ladder[:4] == [.25, .5, .75, 1.0])
for name, shown, told in (
        ("the whole film, raw", "the whole film, raw pixels", "nothing"),
        ("one picture, raw", "one picture, raw", "nothing"),
        ("the two end pictures, raw", "the two end pictures, raw", "nothing"),
        ("the first two pictures, raw", "the first two pictures, raw", "nothing"),
        ("raw, minus the film's average", "raw, minus the film\u2019s own average", "that nothing in the backdrop moves"),
        ("found engine: places and steps", "found engine: its place and its steps",
         "that the moving thing is about 4 \u00d7 2 pixels and brighter than its surroundings"),
        ("found engine, with its cut-out", "found engine, with its cut-out as well", "the same, and that its look is worth keeping")):
    e, em, t, tm = rules[name]
    row(shown, told, f"{e:.3f} ({em:.2f})", f"{t:.3f} ({tm:.2f})")
says("names the engine of 0.636 of the films. Finding the engine and keeping both its path and its cut-out names the "
     "timetable of 0.966", ("0.636", RULE_E), ("0.966", RULE_T),
     RULE_E == max(v[0] for v in rules.values()), RULE_T == max(v[2] for v in rules.values()))
says("not settled against the first rule in one reading and 0.0627 ahead of it in the other, and the tube fillers are below it "
     "in both", ("0.0627", e_plain[0]))

# ------------------------------------------------------------------ section 5: the first network, the search
says("0.30 against the rule\u2019s 0.38", "It filled 0.30 of a place-by-place hole against" in provenance,
     "the plain copying rule's 0.38" in provenance)          # the pilot is recorded there; its runs are not shipped
says("searched over .001, .002, .004, .008 for both main arms", all(f"{a}|{r}" in search for a in found for r in ("0.001", "0.002", "0.004", "0.008")))
says("so the list was widened to .016 for both arms", all(f"{a}|0.016" in search for a in found))
says("two tuning seeds each and 2,000 steps a network (the finals have 2,500)", "lanes x 2000 steps" in read(CODE, "runs", "search.log"),
     "lanes x 2500 steps" in read(CODE, "runs", "finals.log"), all(len(v) == 2 for v in search.values()))
order = ("0.001", "0.002", "0.004", "0.008", "0.016")
says(".008 for place by place (.2732, .2634, .3166, .2344, .2526) and .004 for the tube (.7337, .7257, .7240, .7344, .7391)",
     *[(p, found["place by place"][r]) for p, r in zip((".2732", ".2634", ".3166", ".2344", ".2526"), order)],
     *[(p, found["tube"][r]) for p, r in zip((".7337", ".7257", ".7240", ".7344", ".7391"), order)],
     min(found["place by place"], key=found["place by place"].get) == "0.008", min(found["tube"], key=found["tube"].get) == "0.004",
     json.loads(read(CODE, "runs", "chosen.json")) == {"place by place": 0.008, "tube": 0.004, "blocks through time": 0.004})
says("The .3166 at .004 for the place-by-place arm is out of line with its neighbours", (".3166", found["place by place"]["0.004"]))
says("(.3945 on one tuning seed against .2387 on the other)", (".3945", search["place by place|0.004"][0]), (".2387", search["place by place|0.004"][1]))
col = lambda arm, i: [mean([r[i] for r in along[(arm, rate)]]) for rate in order]
top = lambda arm, i: [max(r[i] for r in along[(arm, rate)]) for rate in order]
for k, rate in enumerate(order):
    cells = []
    for arm in ("place by place", "tube"):
        for score, share in ((0, 1), (2, 3)):
            cells.append(f"{col(arm, score)[k]:.4f} ({top(arm, share)[k]:.2f})")
    row(rate[1:], *cells)
tube_e, tube_t = col("tube", 0), col("tube", 2)
says("Look at the tube arm\u2019s engine column: 0.5740, 0.7035, 0.6340, 0.4050, 0.3135",
     *zip(("0.5740", "0.7035", "0.6340", "0.4050", "0.3135"), tube_e))
says("At .002 it read the engine better than the copying arm did at any rate, and better than the best rule on that "
     "world (0.656)", ("0.656", rules302["raw, minus the film's average"][0]), tube_e[1] > max(col("place by place", 0)),
     tube_e[1] > rules302["raw, minus the film's average"][0])
says("At .016 it is close to chance", abs(tube_e[4] - 0.25) < 0.07)
says("and the rate we froze for it, .004, was chosen for another reason")
says("Its timetable column does not swing: 0.2820 to 0.3085 at every rate, and in four of the five cells the reader gave "
     "one answer to more than nine films in ten", ("0.2820", min(tube_t)), ("0.3085", max(tube_t)),
     sum(v > 0.9 for v in top("tube", 3)) == 4)

# ------------------------------------------------------------------ section 5: filling
for arm, name in zip(ARMS, ("place by place", "a tube", "blocks through time")):
    row(name, *[(f"{mean(fill[arm][w]):.4f}", mean(fill[arm][w])) for w in ARMS])
row("the plain copying rule", ("0.6177", copy_miss["place by place"][0]), ("1.0000", copy_miss["tube"][0]),
    ("1.0000", copy_miss["blocks through time"][0]))
row("nothing can go below", ("0.025", 1 - place_top), ("0.308", 1 - tube_top), ("0.308", 1 - tube_top))
E2 = interval(diff(fill["tube"]["place by place"], fill["place by place"]["place by place"]))
E3 = interval(diff(fill["place by place"]["tube"], fill["tube"]["tube"]))
says("ahead of the tube arm by 0.4746, with a 95% t interval over the six seeds of 0.4666 to 0.4826",
     ("0.4746", E2[0]), ("0.4666", E2[1]), ("0.4826", E2[2]))
says("a bare 0.47 would say nothing", ("0.47", E2[0]))
says("On tube holes the tube arm is ahead by 0.0296 (0.0170 to 0.0421), which is settled and small",
     ("0.0296", E3[0]), ("0.0170", E3[1]), ("0.0421", E3[2]), E3[1] > 0)
bound("both arms sit far above the 0.308 that nothing can pass", min(fill["tube"]["tube"] + fill["place by place"]["tube"]) > 1 - tube_top + 0.3)
says("behind the plain copying rule on place-by-place holes, by 0.078 and 0.085",
     ("0.078", mean(fill["tube"]["place by place"]) - copy_miss["place by place"][0]),
     ("0.085", mean(fill["blocks through time"]["place by place"]) - copy_miss["place by place"][0]))

# ------------------------------------------------------------------ section 5: the swap
mid = {a: {k: raw(a, "mid " + k) for k in ("own film", "same display", "another display")} for a in ARMS}
for shown, key in (("the film itself", "own film"), ("another film of the same display", "same display"),
                   ("a film of another display", "another display")):
    share, fills = swap_rule[key]
    row(shown, f"{share:.3f}", show(fills, "0.000"), (f"{mean(mid['place by place'][key]):.3f}", mean(mid["place by place"][key])),
        (f"{mean(mid['tube'][key]):.3f}", mean(mid["tube"][key])))
rise = {a: diff(mid[a]["another display"], mid[a]["own film"]) for a in ARMS}
R = interval(rise["place by place"])


def wilson(k, n, z=1.96):
    p, d = k / n, 1 + z * z / n
    centre = (p + z * z / (2 * n)) / d
    half = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return max(0.0, centre - half), min(1.0, centre + half)


says("miss rises from 0.217 to 1.280", ("0.217", mean(mid["place by place"]["own film"])), ("1.280", mean(mid["place by place"]["another display"])))
bound("the rise is above 0.3 in 6 of 6 seeds", sum(r > 0.3 for r in rise["place by place"]) == 6,
      all(sum(r > 0.3 for r in rise[a]) == 0 for a in ARMS[1:]))
says("(a 95% Wilson interval of 0.61 to 1.00 for the count), a mean rise of 1.0632 (1.0556 to 1.0709)",
     ("0.61", wilson(6, 6)[0]), ("1.00", wilson(6, 6)[1]), ("1.0632", R[0]), ("1.0556", R[1]), ("1.0709", R[2]))
says("from filling 0.506 to filling \u22120.306", ("0.506", swap_rule["own film"][1]), ("\u22120.306", swap_rule["another display"][1]))
says("The copying rule fills 0.506 in that table and 0.382 in the lab below", ("0.506", swap_rule["own film"][1]),
     ("0.382", copy_miss["place by place"][1]))

# ------------------------------------------------------------------ section 5: the two exams, both readings
for arm, name in zip(ARMS + ("untrained",), ("trained place by place", "trained on a tube", "trained blocks through time", "the untrained encoder")):
    row(name, *[(f"{mean(r[arm][e]):.4f}", mean(r[arm][e])) for e in AVG for r in (exam, plain)])
    assert max(most(arm, k) for k in list(AVG) + list(AVG.values())) < 0.9      # every cell is a measurement
whole = rules["the whole film, raw"]
row("the raw pixels of the whole film (a rule, no training)", f"{RULE_E:.3f}", f"{whole[0]:.3f}",
    f"{rules['raw, minus the film' + chr(39) + 's average'][2]:.3f}", f"{whole[2]:.3f}")
row("found engine, with its cut-out (a rule: one figure a question)", "\u2014", f"{rules['found engine, with its cut-out'][0]:.3f}", "\u2014", f"{RULE_T:.3f}")
row("supervised on the same 800 labels (it answers itself: one figure, three seeds)", "\u2014", "\u2014", "\u2014", ("0.3727", mean(sup["0.004"])))
says("reads the timetable at 0.5003, and both tube arms sit at chance", ("0.5003", best_tt),
     all(abs(mean(exam[a]["timetable"]) - 0.25) < 0.02 for a in ARMS[1:]))
d1 = interval(diff(exam["tube"]["timetable"], exam["place by place"]["timetable"]))
d2 = interval(diff(exam["blocks through time"]["timetable"], exam["place by place"]["timetable"]))
d3 = interval(diff(exam["blocks through time"]["timetable"], exam["tube"]["timetable"]))
says("tube minus place by place is \u22120.2323 (\u22120.3121 to \u22120.1526) and blocks minus place by place \u22120.2348 "
     "(\u22120.3107 to \u22120.1589); blocks minus tube is \u22120.0025 (\u22120.0296 to +0.0246) and is not settled",
     ("\u22120.2323", d1[0]), ("\u22120.3121", d1[1]), ("\u22120.1526", d1[2]), ("\u22120.2348", d2[0]), ("\u22120.3107", d2[1]),
     ("\u22120.1589", d2[2]), ("\u22120.0025", d3[0]), ("\u22120.0296", d3[1]), ("+0.0246", d3[2]))
p1 = interval(diff(plain["tube"]["timetable"], plain["place by place"]["timetable"]))
p2 = interval(diff(plain["blocks through time"]["timetable"], plain["place by place"]["timetable"]))
says("The plain reading agrees: \u22120.2042 (\u22120.2742 to \u22120.1341) and \u22120.2137 (\u22120.2772 to \u22120.1501)",
     ("\u22120.2042", p1[0]), ("\u22120.2742", p1[1]), ("\u22120.1341", p1[2]), ("\u22120.2137", p2[0]), ("\u22120.2772", p2[1]), ("\u22120.1501", p2[2]))
rose = {(a, e, name): diff(r[a][e], r["untrained"][e]) for a in ARMS for e in AVG for name, r in (("avg", exam), ("plain", plain))}
for arm, name in zip(ARMS, ("place by place", "a tube", "blocks through time")):
    row(name, *[cell(rose[(arm, e, r)]) for e in AVG for r in ("avg", "plain")])
says("On the timetable, neither tube arm beat its own untrained start in either reading, and the blocks arm is below it "
     "in both", all(interval(rose[(a, "timetable", r)])[1] <= 0 for a in ARMS[1:] for r in ("avg", "plain")),
     all(interval(rose[("blocks through time", "timetable", r)])[2] < 0 for r in ("avg", "plain")))
says("On the tuning world the tube arm sat at chance at every learning rate tried", max(tube_t) < 0.31)
says("by 0.0355 with the average removed and by 0.1023 plain, in six seeds of six both times",
     ("0.0355", mean(rose[("tube", "engine", "avg")])), ("0.1023", mean(rose[("tube", "engine", "plain")])),
     min(rose[("tube", "engine", "avg")]) > 0, min(rose[("tube", "engine", "plain")]) > 0,
     interval(rose[("tube", "engine", "avg")])[1] > 0)
says("The blocks arm rose by 0.0567 in the plain reading only", ("0.0567", mean(rose[("blocks through time", "engine", "plain")])),
     interval(rose[("blocks through time", "engine", "plain")])[1] > 0, verdict(rose[("blocks through time", "engine", "avg")]) == "not settled")
below_rule = [RULE_E - mean(exam[a]["engine"]) for a in ARMS[1:]]
below_copy = [mean(exam["place by place"]["engine"]) - mean(exam[a]["engine"]) for a in ARMS[1:]]
says("With the average removed both stay 0.14 and 0.18 below the best rule and 0.16 and 0.20 below the arm that could copy",
     ("0.14", below_rule[0]), ("0.18", below_rule[1]), ("0.16", below_copy[0]), ("0.20", below_copy[1]))
says("running from 0.70 down to 0.31 as the learning rate grows", ("0.70", max(tube_e)), ("0.31", min(tube_e)),
     tube_e[1:] == sorted(tube_e[1:], reverse=True))
says("(0.70 against the rule\u2019s 1.00)", ("0.70", mean(fill["tube"]["tube"])), ("1.00", copy_miss["tube"][0]))
t_avg = interval([v - RULE_T for v in exam["place by place"]["timetable"]])
says("(+0.0175, \u22120.0084 to +0.0434)", ("+0.0175", e_avg[0]), ("\u22120.0084", e_avg[1]), ("+0.0434", e_avg[2]))
says("(+0.0627, +0.0435 to +0.0818; its lowest seed scores 0.675 against the rule\u2019s 0.636)", ("+0.0627", e_plain[0]),
     ("+0.0435", e_plain[1]), ("+0.0818", e_plain[2]), ("0.675", min(plain["place by place"]["engine"])), ("0.636", RULE_E))
says("0.4657 behind the hand rule (\u22120.5425 to \u22120.3888), and the two tube arms are 0.70 behind",
     ("0.4657", -t_avg[0]), ("\u22120.5425", t_avg[1]), ("\u22120.3888", t_avg[2]),
     *[("0.70", RULE_T - mean(exam[a]["timetable"])) for a in ARMS[1:]])
says("0.5003 over six seeds, 0.392 to 0.608, against 0.3727 over three seeds, 0.3615 to 0.3885", ("0.5003", best_tt),
     ("0.392", min(exam["place by place"]["timetable"])), ("0.608", max(exam["place by place"]["timetable"])),
     ("0.3727", mean(sup["0.004"])), ("0.3615", min(sup["0.004"])), ("0.3885", max(sup["0.004"])), len(sup["0.004"]) == 3)
says("top of a two-value list (.002, .004)", set(json.loads(read(CODE, "runs", "supervised-two-rates.json"))) ==
     {f"{r}|{s}" for r in ("0.002", "0.004") for s in SEEDS[:3]})
says("the list was widened to .002, .004, .008, .016, and the minimum is now interior at .004 (0.3088, 0.3727, 0.3613, 0.3057)",
     *[(p, mean(sup[r])) for p, r in zip(("0.3088", "0.3727", "0.3613", "0.3057"), ("0.002", "0.004", "0.008", "0.016"))],
     max(sup, key=lambda r: mean(sup[r])) == "0.004")
says("reaches 0.970 on the timetable after 1,500 steps, against 0.540 after only 750. Both of those are on the tuning world",
     ("0.970", capability[1500]), ("0.540", capability[750]), "exam test 2000 films" in gate)
says("The 0.970 never stands alone", ("0.970", capability[1500]))
says("the same thing on 800 labels gets 0.370 on that tuning world and 0.3727 on the final one", ("0.370", rival_tuning), ("0.3727", mean(sup["0.004"])))

# ------------------------------------------------------------------ section 6 (quoted from the two papers)
for cells in (("VideoMAE, table 1(b)", "SSv2", "tube 90 / place by place 90 / whole frames 87.5", "69.6 / 68.3 / 61.5", "ViT-B, 800 epochs"),
              ("VideoMAE, table 1(b)", "K400", "tube 90 / place by place 90 / whole frames 87.5", "80.0 / 79.5 / 76.5", "ViT-B, 800 epochs"),
              ("MAE-ST, table 12(a)", "SSv2", "agnostic 90 / space-only 90 / time-only 75", "63.4 / 59.5 / 61.9", "ViT-L, 200 epochs"),
              ("MAE-ST, table 2(a)", "K400", "agnostic 90 / space-only 90 / block 75 / time-only 75", "84.4 / 83.5 / 83.2 / 79.1", "ViT-L, 800 epochs")):
    quoted("[" + ", ".join("'" + c + "'" for c in cells) + "]", *re.findall(r"\d+\.\d+", " ".join(cells)))
says("ahead of place-by-place by 1.3 points", abs(69.6 - 68.3 - 1.3) < 1e-9)
says("3.9 points behind place-by-place", abs(63.4 - 59.5 - 3.9) < 1e-9)
quoted("and there whole frames (61.9) beat the tube (59.5)", "61.9", "59.5")
says("worth 0.6 points over plain ones on Kinetics (84.4 against 83.8)", abs(84.4 - 83.8 - 0.6) < 1e-9)

# ------------------------------------------------------------------ section 7
quoted("blocks through time 72.9, scattered tubes 51.5, and two causal variants at 61.3 and 71.9", "72.9", "51.5", "61.3", "71.9")
B, U = "blocks through time", "tube"
n1, n2, n3 = (interval(diff(fill[B]["tube"], fill[U]["tube"])), interval(diff(exam[B]["engine"], exam[U]["engine"])),
              interval(diff(exam[B]["timetable"], exam[U]["timetable"])))
n4, n5 = interval(diff(plain[B]["engine"], plain[U]["engine"])), interval(diff(plain[B]["timetable"], plain[U]["timetable"]))
says("+0.0054 (\u22120.0008 to +0.0117) on tube holes, \u22120.0402 (\u22120.0896 to +0.0092) on the engine exam and \u22120.0025 "
     "(\u22120.0296 to +0.0246) on the timetable, with the average removed; in the plain reading \u22120.0457 (\u22120.0930 to "
     "+0.0017) and \u22120.0095 (\u22120.0307 to +0.0117). Every interval holds zero",
     ("+0.0054", n1[0]), ("\u22120.0008", n1[1]), ("+0.0117", n1[2]), ("\u22120.0402", n2[0]), ("\u22120.0896", n2[1]), ("+0.0092", n2[2]),
     ("\u22120.0025", n3[0]), ("\u22120.0296", n3[1]), ("+0.0246", n3[2]), ("\u22120.0457", n4[0]), ("\u22120.0930", n4[1]), ("+0.0017", n4[2]),
     ("\u22120.0095", n5[0]), ("\u22120.0307", n5[1]), ("+0.0117", n5[2]), all(n[1] < 0 < n[2] for n in (n1, n2, n3, n4, n5)))
says("Both of these arms are 0.70 behind the hand-made rule on the timetable (0.966), and 0.14 and 0.18 behind the best "
     "rule on the engine", *[("0.70", RULE_T - mean(exam[a]["timetable"])) for a in ARMS[1:]], ("0.966", RULE_T),
     ("0.14", below_rule[0]), ("0.18", below_rule[1]))
quoted("pixels give 68.6 on Kinetics, 66.0 on Something-Something and 73.3 on ImageNet with a frozen encoder, and features "
       "give 73.7, 66.2 and 74.8; fine-tuned on Kinetics, 85.4 against 85.6", "68.6", "66.0", "73.3", "73.7", "66.2", "74.8", "85.4", "85.6")
quoted("the makers report 77.3 on Something-Something v2 and 90.2 on Diving-48, and 39.7 recall-at-5", "77.3", "90.2", "39.7")
quoted("The 77.3 is the ViT-g at 384 pixels", "77.3")
quoted("gives 76.5, and that table does not state how many clips it was scored on", "76.5")

# ------------------------------------------------------------------ section 8 and the endings
quoted("gives 56.7; a small attention reader", "56.7")
quoted("gives 73.7 on the same single clip. On Something-Something the pair is 50.1 and 66.2. Then the number of clips: "
       "with the attention reader, one clip gives 73.7 and eight clips 80.9, and for VideoMAE 69.4 and 77.8", "73.7", "50.1", "66.2", "80.9", "69.4", "77.8")
quoted("going from 16 to 64 frames as worth 9.7 points on average", "9.7")
says("a tube bought a little, 0.04 to 0.10 above its untrained start", ("0.04", mean(rose[("tube", "engine", "avg")])),
     ("0.10", mean(rose[("tube", "engine", "plain")])))
says("beats everything we trained with 800 labels or none, 0.966 against 0.5003", ("0.966", RULE_T), ("0.5003", best_tt))
says("is not settled against the best rule in one reading and is 0.0627 ahead in the other", ("0.0627", e_plain[0]))
says("['a copy one picture earlier fills about 0.87, at every share', 'measured here, 300 films'", "world 301, 300 films" in leak_text)
says("['a tube leaves no copy at any share', 'arithmetic, and measured here as 0.000'")
says("['a tube cannot be filled beyond 0.692'", ("0.692", tube_top))
says("'six seeds, +0.4746 (0.4666 to 0.4826)'", ("+0.4746", E2[0]), ("0.4666", E2[1]), ("0.4826", E2[2]))
says("'+0.0355 (+0.0074 to +0.0636) with the average removed, +0.1023 plain; still 0.14 below the best rule'",
     cell(rose[("tube", "engine", "avg")]).startswith("+0.0355 (+0.0074 to +0.0636)"), ("+0.1023", mean(rose[("tube", "engine", "plain")])),
     ("0.14", below_rule[0]))
says("'not settled with the average removed (+0.0175), ahead plain (+0.0627)'", ("+0.0175", e_avg[0]), ("+0.0627", e_plain[0]))
says("['a hand rule names 0.966 of the timetables', 'measured here; our best with 800 labels or none is 0.5003'", ("0.966", RULE_T), ("0.5003", best_tt))
says("the largest difference is 1.75 \u00d7 10\u22126", "1.75e-06" in provenance)          # the test prints it; its output is not saved
says("named 0.966 of the timetables against our best 0.5003", ("0.966", RULE_T), ("0.5003", best_tt))

# ------------------------------------------------------------------ practice (arithmetic only)
says("(a) 1 \u2212 0.99 = 0.613", ("0.613", 1 - .9 ** 9))                 # 0.9 to the power 9: the index is a tag
says("A leaves 240, B leaves 600", round(1200 * .2) == 240, round(1200 * .5) == 600)
says("(11/12) \u00d7 (1 \u2212 0.8) = 0.183 against 1 \u2212 0.811 = 0.914", ("0.183", 11 / 12 * .2), ("0.914", 1 - .8 ** 11),
     4.5 < (1 - .8 ** 11) / (11 / 12 * .2) < 5.5, 600 / 240 == 2.5, 5.5 < (600 / 240) ** 2 < 6.5)
says("has about five times as many chances as one that may only look back one picture",
     round((1 - .8 ** 11) / (11 / 12 * .2)) == 5)
says("by two and a half times on the term that grows with the number of visible places and about six times on the term "
     "that grows with its square", 600 / 240 == 2.5, round((600 / 240) ** 2) == 6)
says("0.262 on the timetable against 0.591 on the engine", ("0.262", rules["one picture, raw"][2]), ("0.591", rules["one picture, raw"][0]))
says("with 65 per cent hidden place by place by independent coins")
says("(3/4) \u00d7 (1 \u2212 0.65) = 0.2625. At any other time: 1 \u2212 0.653 = 0.725", ("0.2625", 3 / 4 * .35), ("0.725", 1 - .65 ** 3))
says("(39/40) \u00d7 0.35 = 0.341", ("0.341", 39 / 40 * .35))
bound("while the second is above 0.9999999", 1 - .65 ** 39 > 0.9999999)
for text in ("VideoMAE, arXiv 2203.12602v3", "MAE-ST, arXiv 2205.09113v2", "V-JEPA, arXiv 2404.08471v1", "V-JEPA 2, arXiv 2506.09985v1"):
    quoted(text, re.search(r"\d+\.\d+", text).group(0))
quoted("per-patch normalised pixels at 84.4 against 83.8", "84.4", "83.8")
quoted("table 3 (56.7 against 73.7 on one clip), table 4 (72.9, 51.5, 61.3, 71.9; no training length stated)", "56.7", "73.7", "72.9", "51.5", "61.3", "71.9")
quoted("77.3 on SSv2, 90.2 on Diving-48 and 39.7 recall-at-5 on Epic-Kitchens-100", "77.3", "90.2", "39.7")
quoted("The asterisk on the 87.5 share is explained", "87.5")

# ------------------------------------------------------------------ nothing left over
says("World 311; chance 0.25;", ("0.25", 1 / len(ladder[:4])), "exam world 311" in rivals_text)
says("in both readings. Chance 0.25", ("0.25", 1 / 4))
# section numbers of papers and the name of a method are not measurements
rest = re.sub(r"[Ss]ections? \d\.\d(?:,? (?:and )?\d\.\d)*|wav2vec 2\.0", lambda m: " " * len(m.group(0)), flat)
for text in sorted(claimed, key=len, reverse=True):
    rest = rest.replace(text, " " * len(text))
loose = [rest[max(0, m.start() - 50):m.end() + 30].strip() for m in re.finditer(r"(?<![\w.])\d*\.\d+", rest)]
assert not loose, "numbers no sentence or row has claimed:\n  " + "\n  ".join(loose)
figures, labs = read(FLOW, "SvidFigures.jsx"), read(FLOW, "SvidLabs.jsx")
WORDS = r"at most|within|less than|no more than|up to|beyond|at least|above|below|never more than"
for where in (flat, figures, labs):
    for hit in re.finditer(rf"(?:{WORDS})(?: the| about)? (\d*\.\d+)", where):
        assert hit.group(0) in " ".join(claimed), "a bound without a check of its own: " + where[max(0, hit.start() - 60):hit.end() + 40]
# the only decimals written by hand in a drawing are the published ones of the judge drawing
judge = re.search(r"const JUDGE = \[(.*?)\];", figures, re.S).group(1)
assert set(re.findall(r"\d+\.\d+", judge)) == {"56.7", "73.7", "50.1", "66.2", "80.9", "69.4", "77.8"}
# "level" or "draws level" is a claim of equality; where the interval holds 0 the page must say "not settled"
assert e_avg[1] < 0 < e_avg[2] and verdict(rose[("blocks through time", "engine", "avg")]) == "not settled"
for where, text in (("page", flat), ("labs", labs)):
    hit = re.search(r".{0,60}\blevel (?:with|against)\b.{0,40}", text) or re.search(r".{0,60}\blevel</strong>.{0,40}", text)
    assert not hit, f"'level' where the interval holds 0 ({where}): " + hit.group(0)
    hit = re.search(r".{0,40}\^\(.{0,20}", text)
    assert not hit, f"a raw caret in the prose ({where}): " + hit.group(0)
print(f"ok   {done} sentences, rows and bounds of the page hold, and no number is left unclaimed")

# ------------------------------------------------------------------ the leak table on the page is the saved output
assert printed_leak.strip() == leak_text.strip(), "the leak table printed on the page is not leak.stdout.txt"
print("ok   the programme output printed on the page is the saved file, character for character")

# ------------------------------------------------------------------ the results file the labs read
made = subprocess.run([sys.executable, "-B", "make_results.py", "--print"], cwd=CODE, capture_output=True,
                      text=True, encoding="utf-8", check=True).stdout.replace("\r\n", "\n")
assert made.strip() == read(RESULTS).strip(), "ssl-video-results.js is not what make_results.py writes"
res = json.loads(read(RESULTS).split("export const results = ", 1)[1].rstrip().rstrip(";"))
near = lambda x, y: abs(x - y) < 5.1e-5
for arm in ARMS:
    for w in ARMS:
        assert near(res["fill"][arm][w]["mean"], mean(fill[arm][w]))
    for k in ("own film", "same display", "another display"):
        key = {"own film": "ownFilm", "same display": "sameDisplay", "another display": "anotherDisplay"}[k]
        assert near(res["swapArms"][arm][key], mean(mid[arm][k]))
    assert res["swapArms"][arm]["above"] == sum(r > 0.3 for r in rise[arm])
    for e in AVG:
        for tag, r, name in ((f"{arm} minus untrained, {e}", exam, "avg"), (f"{arm} minus untrained, {e}, plain", plain, "plain")):
            assert all(near(x, y) for x, y in zip(res["tests"][tag], interval(rose[(arm, e, name)])))
        bar = RULE_E if e == "engine" else RULE_T
        for tag, r in ((f"{arm} minus the best rule, {e}", exam), (f"{arm} minus the best rule, {e}, plain", plain)):
            assert all(near(x, y) for x, y in zip(res["tests"][tag], interval([v - bar for v in r[arm][e]])))
for arm in ARMS + ("untrained",):
    for e in AVG:
        assert near(res["exams"][arm][e]["mean"], mean(exam[arm][e])) and near(res["examsPlain"][arm][e]["mean"], mean(plain[arm][e]))
assert res["bestRule"]["engine"]["score"] == RULE_E and res["bestRule"]["timetable"]["score"] == RULE_T
assert res["copyRule"]["place by place"]["fills"] == copy_miss["place by place"][1]
for way_share, v in leak.items():
    r = next(q for q in res["leak"] if (q["way"], q["share"]) == way_share)
    assert (r["hidden"], r["fillJust"], r["fillSideways"], r["anyTime"]) == (v["hidden"], v["fillJust"], v["sideways"], v["anytime"])
print("ok   the results file the labs read is what make_results.py writes, and agrees with the raw runs")

# ------------------------------------------------------------------ the labs' own rules against holes.py
script = """
import {draw, visibleCopy, exactAnyTime, exactJustBefore, ladder} from %r;
const out = {};
for (const way of ['place by place','tube','whole pictures','blocks through time'])
  for (let pc = 25; pc <= 95; pc += 5) {
    const m = draw(way, pc / 100, 7), c = visibleCopy(m);
    out[way + '|' + pc] = [c.hidden, c.just, c.earlier, c.anyTime, m.filter(r => r.every(Boolean)).length];
  }
out.exact = [0.25,0.5,0.75,0.9,0.95].map(r => [exactAnyTime(r), exactJustBefore(r)]);
out.ladder = [1,2,3,4,5,6].map(k => ladder(k).best);
console.log(JSON.stringify(out));
""" % ("file:///" + MODEL.replace("\\", "/").replace(" ", "%20"))
js = json.loads(subprocess.run(["node", "--input-type=module", "-e", script], capture_output=True, text=True, check=True).stdout)
sys.path.insert(0, CODE)
os.environ.setdefault("OMP_NUM_THREADS", "1")
import numpy as np      # noqa: E402
import holes as H       # noqa: E402
for way in H.WAYS:
    for pc in range(25, 100, 5):
        m = H.draw(way, 3, pc / 100, np.random.default_rng(pc))
        hidden, just, earlier, anytime, pictures = js[f"{way}|{pc}"]
        assert hidden == int(m[0].sum()), f"{way} at {pc}%: the lab hides {hidden}, the programme {int(m[0].sum())}"
        j, e, a = H.visible_copy(m)
        assert bool(a[m].any()) == (anytime > 0), f"{way} at {pc}%: lab and programme disagree about a copy"
        if way == "whole pictures":          # one picture always stays, and then every hole has a copy
            assert pictures <= 5 and anytime == hidden and bool(a[m].all()), f"whole pictures at {pc}%"
        if way in ("tube", "blocks through time"):
            assert anytime == 0 and not a[m].any()
for (r, (any_time, before)) in zip((.25, .5, .75, .9, .95), js["exact"]):
    assert abs(any_time - (1 - r ** 5)) < 1e-12 and abs(before - 5 / 6 * (1 - r)) < 1e-12
assert js["ladder"][:4] == ladder[:4]
print("ok   the labs' rules agree with holes.py at every share from 25 to 95 per cent, whole pictures capped at five")

for name, want in RULER.items():
    with open(os.path.join(CODE, name), "rb") as f:
        assert hashlib.sha256(f.read()).hexdigest() == want, name + " is not the module's copy"
print("ok   the shared ruler is the module's, byte for byte")

shipped = [os.path.join(path, name) for path, _, names in os.walk(CODE) for name in names]
shipped += [os.path.join(FLOW, name) for name in os.listdir(FLOW)] + [MODEL, RESULTS,
            os.path.join(ROOT, "src", "learn", "data", "ssl-video-photos.js"),
            os.environ.get("SVID_PAGE") or os.path.join(ROOT, "src", "learn", "data", "topics", "ssl-video.jsx")]
for path in shipped:
    with open(path, "rb") as f:
        text = f.read().decode("utf-8", "replace")
    for word in ("Users", "AppData", "scratchpad", "Temp\\", "coordinator", "review", "version", "first author",
                 "second author", "closing check", "recorded"):
        assert word.lower() not in text.lower(), f"{word} in {os.path.basename(path)}"
print(f"ok   no folder of a machine and no process word in any of {len(shipped)} shipped files")

if "--slow" in sys.argv:
    for name, args in (("leak", []), ("rivals", ["311"]), ("rivals302", ["302"]), ("bars", ["311"]), ("report", [])):
        program = "rivals" if name == "rivals302" else name
        fresh = subprocess.run([sys.executable, "-B", program + ".py", *args], cwd=CODE, capture_output=True, text=True,
                               encoding="utf-8", env={**os.environ, "OMP_NUM_THREADS": "1"}).stdout
        strip = lambda t: re.sub(r"processor .*", "", t).strip().replace("\r\n", "\n")
        assert strip(fresh) == strip(read(CODE, name + ".stdout.txt")), f"{program}.py no longer prints what {name}.stdout.txt holds"
    print("ok   every saved output equals a fresh run of its programme")
else:
    print("note the NumPy programmes were not rerun; pass --slow for that")
print("\nALL CHECKS PASSED")
