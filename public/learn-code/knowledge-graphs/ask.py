"""Ask the 32 questions of all six builds, then follow four single faults to an answer. Standard library, seconds.

Run:  python ask.py            the questions (needs questions.jsonl and key.jsonl)
      python ask.py faults     the four faults
"""
import json
import sys

from build_graph import HERE, load, parse_day, ranges
from builds import BUILDS, ask, evidence, prepare

claims, schema = prepare()
timeline = load("timeline.json")


def really(q):
    """What was true, from the timeline that the texts were written from."""
    day = parse_day(q.get("day", timeline["last_day"]))
    held = lambda relation, side, entry: sorted(
        f[0] if side == "second" else f[2] for f in timeline["facts"] if f[1] == relation
        and f[2 if side == "second" else 0] == entry and parse_day(f[3]) <= day and (f[4] is None or day < parse_day(f[4])))
    if q["kind"] == "yesno":
        return "yes" if q["second"] in held(q["relation"], "first", q["first"]) else "no"
    side = "first" if "first" in q else "second"
    names = held(q["relation"], side, q[side])
    if q["kind"] == "two":
        names = sorted({x for n in names for x in held(q["then"], "second" if q["then"] == "leads" else "first", n)})
    return ", ".join(names) or "nobody"


def show(answer):
    names = ", ".join(answer.get("entries", []))
    return names if answer["answer"] == "entries" else answer["answer"] + (f" ({names})" if names else "")


def same(a, b):
    return a["answer"] == b["answer"] and sorted(a.get("entries", [])) == sorted(b.get("entries", []))


def questions():
    qs, key = load("questions.jsonl"), {k["id"]: k for k in load("key.jsonl")}
    results = []
    for q in qs:
        row = {"id": q["id"], "kind": q["kind"], "ask": q["ask"], "key": show(key[q["id"]]), "true": really(q), "builds": {}}
        for b in BUILDS:
            answer, texts, supported = evidence(b, claims, schema, q)
            row["builds"][b] = {"answer": show(answer), "right": same(answer, key[q["id"]]), "texts": texts, "supported": supported}
        results.append(row)
    (HERE / "answers.json").write_text(json.dumps(results, indent=1), encoding="utf-8")
    groups = {}
    for r in results:
        name = "disputed" if r["key"].startswith("disputed") else r["kind"]
        groups.setdefault(name, []).append(r)
    print("right answers by the key, and in brackets those that their own texts support")
    print(f"{'questions':18}" + "".join(f"{b:>13}" for b in BUILDS))
    for name in [g for g in ("latest", "day", "two", "yesno", "disputed") if g in groups]:
        cells = []
        for b in BUILDS:
            good = [r["builds"][b] for r in groups[name] if r["builds"][b]["right"]]
            cells.append(f"{len(good)} ({sum(x['supported'] is not False for x in good)})")
        print(f"{name + ', ' + str(len(groups[name])):18}" + "".join(f"{c:>13}" for c in cells))
    everyday = {**key, **{k["id"]: k for k in load("everyday.jsonl")}}
    print("\nall 32, under two readings of the questions")
    for name, answers in (("written rules", key), ("everyday", everyday)):
        right = [sum(same(evidence(b, claims, schema, q)[0], answers[q["id"]]) for q in qs) for b in BUILDS]
        print(f"{name:18}" + "".join(f"{n:>13}" for n in right))
    print("\nid   key | what was true | builds that differ from the key")
    for r in results:
        wrong = [f"{b}: {x['answer']}" for b, x in r["builds"].items() if not x["right"]]
        print(f"{r['id']}  {r['ask']}\n     {r['key']} | {r['true']} | {'; '.join(wrong) or '-'}")


def faults():
    """One mistake at a time, everything else right."""
    def changed(text, found, **new):
        out = []
        for c in claims:
            if c["text"] == text and c["relation"] == found:
                c = {**c, **new}
                c["r"] = ranges(c, c["day"])
            out.append(c)
        return out
    head = {"kind": "two", "relation": "works_for", "first": "chen-data", "then": "leads", "day": "2024-04-05"}
    early = {"kind": "yesno", "relation": "works_for", "first": "chen-data", "second": "northwind", "day": "2024-02-01"}
    cedar = {"kind": "day", "relation": "leads", "second": "cedar", "day": "2025-02-20"}
    cases = [
        ("wrong link: d5 is given to the violinist", "ranges", head, changed("d5", "works_for", first="chen-violin")),
        ("wrong relation: d5's 'head of data' is read as leads", "ranges", head, changed("d5", "works_for", relation="leads")),
        ("wrong date: d5's 1 April (1/4) is read as 4 January", "ranges", head,
         changed("d5", "works_for", start={"form": "since", "when": "2024-01-04"})),
        ("the same wrong date, another question", "ranges", early,
         changed("d5", "works_for", start={"form": "since", "when": "2024-01-04"})),
        ("copy counted twice: d29 repeats d22", "most", cedar, [{**c, "repeats": None} for c in claims]),
    ]
    for what, build, q, world in cases:
        before, after = (evidence(build, w, schema, q) for w in (claims, world))
        print(f"{what}\n  {q['kind']} question for {q['day']}, build '{build}'")
        for name, (answer, texts, _) in (("right ", before), ("faulty", after)):
            print(f"  {name}: {show(answer):22} from {' '.join(texts) or '-'}")


if __name__ == "__main__":
    faults() if sys.argv[1:] == ["faults"] else questions()
