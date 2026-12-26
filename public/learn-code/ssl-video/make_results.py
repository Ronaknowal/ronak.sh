"""Turn the saved runs into the one file the page and its labs read.

Everything comes from `runs/` and from the saved outputs of the programmes beside
this file; nothing is typed in by hand. `check_claims.py` compares the page's text
with the same sources, so a number can only reach the page through here.

    python make_results.py            writes ../../src/learn/data/ssl-video-results.js
    python make_results.py --print    shows what it would write
"""
import json, math, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "..", "src", "learn", "data", "ssl-video-results.js")
SEEDS = [3001, 3002, 3003, 3004, 3005, 3006]
ARMS = ["place by place", "tube", "blocks through time"]
STEP = 2500
T975 = {2: 4.302653, 5: 2.570582}          # degrees of freedom -> t(0.975)


def interval(values):
    n = len(values)
    mean = sum(values) / n
    var = sum((v - mean) ** 2 for v in values) / (n - 1)
    half = T975[n - 1] * math.sqrt(var / n)
    return [round(mean, 4), round(mean - half, 4), round(mean + half, 4)]


def wilson(k, n, z=1.96):
    p, d = k / n, 1 + z * z / n
    mid = (p + z * z / (2 * n)) / d
    half = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return [round(max(0.0, mid - half), 2), round(min(1.0, mid + half), 2)]


def read(name):
    with open(os.path.join(HERE, name), encoding="utf-8") as f:
        return f.read()


def leak_rows():
    rows = []
    for line in read("leak.stdout.txt").splitlines():
        m = re.match(r"^(place by place|tube|whole pictures|blocks through time)\s+"
                     r"([\d.]+)\s+([\d.]+) \|\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+|-) \|\s+"
                     r"([\d.]+|-)\s+([\d.]+|-)\s+(-?[\d.]+)\s+([\d.]+)\s*$", line)
        if m:
            g = m.groups()
            rows.append({"way": g[0], "share": float(g[1]), "hidden": float(g[2]),
                         "justBefore": float(g[3]), "anyEarlier": float(g[4]),
                         "anyTime": float(g[5]),
                         "coins": None if g[6] == "-" else float(g[6]),
                         "fillJust": None if g[7] == "-" else float(g[7]),
                         "fillNearest": None if g[8] == "-" else float(g[8]),
                         "fillSideways": float(g[9]), "ceiling": float(g[10])})
    changed = re.search(r"change between two pictures: ([\d.]+)", read("leak.stdout.txt"))
    covers = re.search(r"the engine covers ([\d.]+)", read("leak.stdout.txt"))
    return rows, float(changed.group(1)), float(covers.group(1))


def search_exams():
    """The exam scores the search printed beside each filling error (tuning world,
    two seeds): the mean over the seeds and the largest share of the most used answer."""
    line = re.compile(r"^\s+(place by place|tube)\s+rate ([\d.]+) seed \d+: filling its own "
                      r"holes on validation films ([\d.]+); engine \(([\d.]+), ([\d.]+)\) "
                      r"timetable \(([\d.]+), ([\d.]+)\)")
    seen = {}
    for name in ("runs/search.log", "runs/widen.log"):
        for row in read(name).splitlines():
            m = line.match(row)
            if m:
                seen.setdefault(m.group(1), {}).setdefault(m.group(2), []).append(
                    [float(v) for v in m.groups()[2:]])
    out = {}
    for arm, rates in seen.items():
        for rate, rows in sorted(rates.items(), key=lambda kv: float(kv[0])):
            col = lambda i: [r[i] for r in rows]
            out.setdefault(arm, []).append({
                "rate": float(rate), "fill": round(sum(col(0)) / len(rows), 4),
                "engine": round(sum(col(1)) / len(rows), 4), "engineMost": max(col(2)),
                "timetable": round(sum(col(3)) / len(rows), 4),
                "timetableMost": max(col(4))})
    return out


def rivals(name="rivals.stdout.txt"):
    out = []
    for line in read(name).splitlines():
        m = re.match(r"^(\S.{0,33}?)\s{2,}([\d.]+) \(([\d.]+)\)\s+([\d.]+) \(([\d.]+)\)"
                     r"\s+(\d+)\s+(\d+)\s*$", line)
        if m:
            out.append({"rule": m.group(1).strip(), "engine": float(m.group(2)),
                        "engineMost": float(m.group(3)), "timetable": float(m.group(4)),
                        "timetableMost": float(m.group(5)),
                        "columns": int(m.group(6)), "blank": int(m.group(7))})
    text = read(name)
    ceil = re.search(r"one grey tone misses ([\d.]+); the dust is ([\d.]+) of it and "
                     r"the grain ([\d.]+)", text)
    place = re.search(r"place-by-place hole can in principle be filled to ([\d.]+)", text)
    tube = re.search(r"a tube cannot be filled beyond ([\d.]+)", text)
    ladder = [float(v) for v in re.findall(r"first \d picture\(s\): ([\d.]+)", text)]
    ends = float(re.search(r"the two end pictures only: ([\d.]+)", text).group(1))
    return out, {"greyMiss": float(ceil.group(1)), "dustShare": float(ceil.group(2)),
                 "grainShare": float(ceil.group(3)), "placeCeiling": float(place.group(1)),
                 "tubeCeiling": float(tube.group(1)), "ladder": ladder, "ends": ends}


def bars():
    text = read("bars.stdout.txt")
    rule = {m.group(1).strip(): {"miss": float(m.group(2)), "fills": float(m.group(3)),
                                 "withCopy": float(m.group(4))}
            for m in re.finditer(r"earlier, (.+?)\s*: relative miss ([\d.]+) \(fills "
                                 r"([\d.]+)\); share of holes with a copy ([\d.]+)", text)}
    swap = {m.group(1).strip(): {"sharesDisplay": float(m.group(2)),
                                 "ruleFills": float(m.group(3))}
            for m in re.finditer(r"swap (.+?)\s*: partners sharing the display ([\d.]+); "
                                 r"the copying rule fills (-?[\d.]+)", text)}
    return rule, swap


def main():
    runs = json.load(open(os.path.join(HERE, "runs", "finals.json"), encoding="utf-8"))
    search = json.load(open(os.path.join(HERE, "runs", "search.json"), encoding="utf-8"))
    sup_a = json.load(open(os.path.join(HERE, "runs", "supervised-two-rates.json"),
                           encoding="utf-8"))
    sup_b = json.load(open(os.path.join(HERE, "runs", "supervised.json"), encoding="utf-8"))

    def cell(arm, seed, key, step=STEP):
        return runs[f"{arm}|{seed}|{step}"][key]

    fill = {arm: {w: {"seeds": [round(cell(arm, s, "fill " + w), 4) for s in SEEDS]}
                  for w in ARMS} for arm in ARMS}
    for arm in ARMS:
        for w in ARMS:
            vals = fill[arm][w]["seeds"]
            fill[arm][w]["mean"] = round(sum(vals) / len(vals), 4)

    exams = {}
    for arm in ARMS + ["untrained"]:
        step = 0 if arm == "untrained" else STEP
        row = {}
        for exam, key in (("engine", "engine minus film average"),
                          ("timetable", "timetable minus film average")):
            vals = [cell(arm, s, key, step)[0] for s in SEEDS]
            most = [cell(arm, s, key, step)[1] for s in SEEDS]
            row[exam] = {"seeds": [round(v, 4) for v in vals],
                         "mean": round(sum(vals) / len(vals), 4),
                         "mostUsed": round(max(most), 2)}
        exams[arm] = row
    # The same encoders read plainly, the film's own average NOT taken off.
    plain = {}
    for arm in ARMS + ["untrained"]:
        step = 0 if arm == "untrained" else STEP
        row = {}
        for exam in ("engine", "timetable"):
            vals = [cell(arm, s, exam, step)[0] for s in SEEDS]
            most = [cell(arm, s, exam, step)[1] for s in SEEDS]
            row[exam] = {"seeds": [round(v, 4) for v in vals],
                         "mean": round(sum(vals) / len(vals), 4),
                         "mostUsed": round(max(most), 2)}
        plain[arm] = row

    swap_arms = {}
    for arm in ARMS:
        rise = [cell(arm, s, "mid another display") - cell(arm, s, "mid own film")
                for s in SEEDS]
        swap_arms[arm] = {
            "ownFilm": round(sum(cell(arm, s, "mid own film") for s in SEEDS) / 6, 4),
            "sameDisplay": round(sum(cell(arm, s, "mid same display") for s in SEEDS) / 6, 4),
            "anotherDisplay": round(sum(cell(arm, s, "mid another display")
                                        for s in SEEDS) / 6, 4),
            "rise": interval(rise),
            "above": sum(1 for r in rise if r > 0.3),
            "wilson": wilson(sum(1 for r in rise if r > 0.3), 6)}

    tests = {
        "E2": interval([cell("tube", s, "fill place by place")
                        - cell("place by place", s, "fill place by place") for s in SEEDS]),
        "E3": interval([cell("place by place", s, "fill tube")
                        - cell("tube", s, "fill tube") for s in SEEDS]),
        "E6 tube minus place": interval(
            [cell("tube", s, "timetable minus film average")[0]
             - cell("place by place", s, "timetable minus film average")[0] for s in SEEDS]),
        "E6 blocks minus place": interval(
            [cell("blocks through time", s, "timetable minus film average")[0]
             - cell("place by place", s, "timetable minus film average")[0] for s in SEEDS]),
        "E6 blocks minus tube": interval(
            [cell("blocks through time", s, "timetable minus film average")[0]
             - cell("tube", s, "timetable minus film average")[0] for s in SEEDS]),
        "E9 timetable": interval(
            [cell("blocks through time", s, "timetable minus film average")[0]
             - cell("tube", s, "timetable minus film average")[0] for s in SEEDS]),
        "E9 engine": interval([cell("blocks through time", s, "engine minus film average")[0]
                               - cell("tube", s, "engine minus film average")[0]
                               for s in SEEDS]),
        "E9 fill tube": interval([cell("blocks through time", s, "fill tube")
                                  - cell("tube", s, "fill tube") for s in SEEDS]),
    }
    for arm in ARMS:
        for exam, key in (("engine", "engine minus film average"),
                          ("timetable", "timetable minus film average")):
            tests[f"{arm} minus untrained, {exam}"] = interval(
                [cell(arm, s, key)[0] - cell("untrained", s, key, 0)[0] for s in SEEDS])

    for arm in ARMS:
        for exam in ("engine", "timetable"):
            tests[f"{arm} minus untrained, {exam}, plain"] = interval(
                [cell(arm, s, exam)[0] - cell("untrained", s, exam, 0)[0] for s in SEEDS])
    for a, b in (("tube", "place by place"), ("blocks through time", "place by place")):
        tests[f"{a} minus {b}, engine"] = interval(
            [cell(a, s, "engine minus film average")[0]
             - cell(b, s, "engine minus film average")[0] for s in SEEDS])
        for exam in ("engine", "timetable"):
            tests[f"{a} minus {b}, {exam}, plain"] = interval(
                [cell(a, s, exam)[0] - cell(b, s, exam)[0] for s in SEEDS])

    rule_bar, swap_rule = bars()
    rule_rows, ceilings = rivals()
    leak, changed, covers = leak_rows()
    best = {"engine": ("raw, minus the film's average",
                       next(r["engine"] for r in rule_rows
                            if r["rule"].startswith("raw, minus"))),
            "timetable": ("found engine, with its cut-out",
                          next(r["timetable"] for r in rule_rows
                               if r["rule"].startswith("found engine, with")))}
    for exam, (_, bar) in best.items():
        key = f"{exam} minus film average"
        for arm in ARMS:
            tests[f"{arm} minus the best rule, {exam}"] = interval(
                [cell(arm, s, key)[0] - bar for s in SEEDS])
            tests[f"{arm} minus the best rule, {exam}, plain"] = interval(
                [cell(arm, s, exam)[0] - bar for s in SEEDS])
    tuning_rows, _ = rivals("rivals302.stdout.txt")
    tuning_best = {
        "engine": next(r["engine"] for r in tuning_rows if r["rule"].startswith("raw, minus")),
        "timetable": next(r["timetable"] for r in tuning_rows
                          if r["rule"].startswith("found engine, with"))}

    supervised = {}
    for store in (sup_a, sup_b):
        for k, v in store.items():
            rate, seed = k.split("|")
            supervised.setdefault(float(rate), []).append(v[0])
    supervised = {r: {"seeds": sorted(v),
                      "mean": round(sum(v) / len(v), 4)} for r, v in supervised.items()}

    searched = {}
    for k, v in search.items():
        arm, rate = k.rsplit("|", 1)
        searched.setdefault(arm, {})[float(rate)] = round(sum(v) / len(v), 4)

    data = {"seeds": SEEDS, "arms": ARMS, "step": STEP,
            "worlds": {"pretraining": 310, "exam": 311, "tuning": [301, 302]},
            "share": 0.75, "chance": 0.25,
            "films": {"changedPixels": changed, "engineCovers": covers},
            "leak": leak, "ceilings": ceilings, "rules": rule_rows,
            "copyRule": rule_bar, "swapRule": swap_rule,
            "fill": fill, "exams": exams, "examsPlain": plain,
            "swapArms": swap_arms, "tests": tests,
            "searchExams": search_exams(), "searchSteps": 2000,
            "tuningBestRule": tuning_best,
            "supervised": supervised, "search": searched,
            "bestRule": {k: {"name": v[0], "score": v[1]} for k, v in best.items()}}

    body = ("// Written by public/learn-code/ssl-video/make_results.py from the saved\n"
            "// runs in public/learn-code/ssl-video/runs/ and the saved outputs beside\n"
            "// them. Do not edit by hand: check_claims.py compares the page with the\n"
            "// same sources. Five digits are kept so that a readout rounds only once.\n"
            "export const results = " + json.dumps(data, indent=1) + ";\n")
    if "--print" in sys.argv:
        print(body)
    else:
        with open(OUT, "w", encoding="utf-8", newline="\n") as f:
            f.write(body)
        print(f"wrote {os.path.relpath(OUT, HERE)} ({len(body)} bytes)")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
