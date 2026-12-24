"""python -B check_numbers.py : page numbers against the saved answers and outputs."""
import sys; sys.stdout.reconfigure(encoding="utf8")
import json, os, re, sys
from collections import Counter
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "../../../.."); P = os.path.join(ROOT, "public/learn-code/entity-linking")
sys.path.insert(0, P)
from cluster_scores import score
page = open(os.path.join(ROOT, "src/learn/data/topics/entity-linking.jsx"), encoding="utf8").read().replace("\\`", "`")
def want(text, why):
    ok = text in page; print("ok " if ok else "MISSING", why, "|", text[:70]); return ok
good = True
for f, n in (("choose_entry", "choose_entry.test.txt"), ("link_document", "link_document.test.txt"), ("compare_ways", "compare_ways.second.txt"), ("with_libraries", "with_libraries.txt")):
    good &= want(open(os.path.join(HERE, "evidence", n), encoding="utf8").read().rstrip("\n"), f + " output verbatim")
rows = json.load(open(os.path.join(P, "choose_entry.answers.json"), encoding="utf8"))
one, two = (json.load(open(os.path.join(P, f"compare_ways.{x}.json"), encoding="utf8")) for x in ("first", "second"))
r1 = {(x["doc"], x["start"]): x["alone"]["rule, no reading"] for x in one}
names = {"full": "title of the entry", "W": "short; shares a word with the right entry", "P": "short; same idea in other words", "N": "short; another entry in the text gives the clue", "X": "short; shares a word with a wrong entry", "C": "short; no clue nearby, full name earlier", "U": "form that the table lacks", "S": "no entry, but a namesake has one", "O": "no entry, no namesake"}
for k, label in list(names.items()) + [(None, "all")]:
    r = [x for x in rows if k in (None, x["kind"])]
    look = sum(r1[x["doc"], x["start"]] == x["answer"] for x in r)
    good &= want("['" + "', '".join([label, str(len(r)), str(look)] + [str(sum(x[a] == x["answer"] for x in r)) for a in ("links", "overlap", "encoder", "cross")]) + "']", "by kind")
none = [x for x in rows if x["cross"] is None]; right = sum(x["answer"] is None for x in none); there = sum(x["answer"] is None for x in rows)
good &= want(f"said “no entry” {len(none)} times. It was right {right} times, a precision of {100*right/len(none):.0f}%. There are {there} names without an entry, so its recall is {right}/{there} = {100*right/there:.0f}%", "NIL")
good &= want("['always “no entry”', 'nothing', '%d', '%d']" % tuple(sum(x['answer'] is None for x in y) for y in (one, two)), "always none")
ways = {"look-up rule', 'nothing": "rule, no reading"}
for label, way in (("shared words", "shared words"), ("two vectors", "two vectors"), ("read together", "read together")):
    for place in ("sentence", "report"): ways[f"{label}', 'the {place}"] = f"{way}, {place}"
for label, way in ways.items():
    good &= want("['" + "', '".join([label] + [str(sum(x["alone"][way] == x["answer"] for x in rows2)) for rows2 in (one, two)]) + "']", "both tests")
kinds2 = {"full": "title of the entry", "near": "short; clue in the same sentence", "far": "short; clue in another sentence", "odd": "form that the table lacks", "other-near": "stranger with a listed short name; clue in the same sentence", "other-far": "the same; clue in another sentence", "other-full": "stranger with the full name of an entry", "new-first": "stranger with a listed surname and a new first name", "new": "nobody similar", None: "all"}
for k, label in kinds2.items():
    r = [x for x in two if k in (None, x["kind"])]
    good &= want("['" + "', '".join([label, str(len(r))] + [str(sum(x["alone"][w] == x["answer"] for x in r)) for w in ("rule, no reading", "shared words, report", "two vectors, sentence", "read together, sentence", "read together, report")]) + "']", "second test")
g = json.load(open(os.path.join(P, "link_document.answers.json"), encoding="utf8"))["grid"]
F = {}
for name, docs in g.items():
    a, b, c = [sum(d[i] for d in docs.values()) for i in range(3)]; F[name] = 2*a/(2*a+b+c)
s = "DGLC"; first = [F[x]-F[""] for x in s]; last = [1-F[s.replace(x, "")] for x in s]
print("first", [round(v, 3) for v in first], round(sum(first), 3), "last", [round(v, 3) for v in last], round(sum(last), 3), "gap", round(1-F[""], 3))
nums = lambda t: [float(v) for v in t.split(",")]
m = re.search(r'id="repairs" first=\{\[(.*?)\]\} last=\{\[(.*?)\]\}', page)
good &= [round(v, 3) for v in first] == nums(m[1]) and [round(v, 3) for v in last] == nums(m[2])
for name, v in re.findall(r"(\w+|''): (0\.\d+)", re.search(r"totals=\{\{(.*?)\}\}", page)[1]): good &= round(F[name.strip("'")], 3) == float(v)
key = [{1,2,3,4},{5,6,7},{8}]
cases = {"joins the four with the three": [{1,2,3,4,5,6,7},{8}], "joins the three with the single": [{1,2,3,4},{5,6,7,8}], "splits the four into two pairs": [{1,2},{3,4},{5,6,7},{8}], "moves mention 4 to the second cluster": [{1,2,3},{4,5,6,7},{8}], "puts everything together": [{1,2,3,4,5,6,7,8}], "leaves everyone alone": [{i} for i in range(1, 9)], "does not find the single mention 8": [{1,2,3,4},{5,6,7}], "invents a mention and joins it to the four": [{1,2,3,4,9},{5,6,7},{8}]}
for label, r in cases.items():
    good &= want("['" + "', '".join([label] + [("%.3f" % v[2]) if v[2] not in (0, 1) else str(int(v[2])) for v in score([(key, r)]).values()]) + "']", "scores")
chain = [.9, .95, .9, .7]; from math import prod
print("chain", round(prod(chain), 3), [round(prod(chain)/x - prod(chain), 3) for x in chain], round(sum(prod(chain)/x - prod(chain) for x in chain), 3), round(sum(1-x for x in chain), 2))
simple = open(os.path.join(HERE, "evidence/simple_rules.txt"), encoding="utf8").read()
good &= "age words: 53 right" in simple and "-0.8 to 21.9\n" in simple and "7.1 to 28.8" in simple and want("it then gets 53", "simple rule") and want("−0.8 to 21.9", "its interval") and want("19 names, 7.1 to 28.8", "always none")
print("ALL GOOD" if good else "PROBLEM")
