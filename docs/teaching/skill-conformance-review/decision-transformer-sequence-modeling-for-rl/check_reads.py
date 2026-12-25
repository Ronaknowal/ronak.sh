"""python -B check_reads.py <reads-ab.json> <reads-cd.json> <lab_values.json> : every sentence a lab showed, against the programs."""
import glob, json, os, re, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
PUB = os.path.join(ROOT, "public/learn-code/decision-transformer"); os.chdir(PUB); sys.path.insert(0, PUB)
import compare as c
load = lambda f: json.load(open(f, encoding="utf8")); ab, cd, lab = load(sys.argv[1]), load(sys.argv[2]), load(sys.argv[3]); n = bad = 0
def check(key, ok, text):
    global n, bad; n += 1
    if not ok: bad += 1; print("WRONG", key, text)
rows = {(r["book"], r["lucky"], r["sees"], r["ask"]): r for r in lab}
for key, text in ab["#dtr-ask-lab"]:
    x, y, z, a = map(int, key.split(",")); r = rows["whole" if y == 2 else "halves", x == 1, "now" if z == 4 else "history", a]
    door = x == 1 and sum(p in (0,) and sum(1 if q == 3 else -1 if q == 2 else 0 for q in r["actions"][:i]) >= 2 for i, p in enumerate(r["actions"])) > 0
    check(key, text.startswith(f"Asked {a}, received on average {r['received']:.1f}.") and ("No page has" in text) == r["filled"] and ("without a lucky coin" in text) == door, text)
for key, text in ab["#dtr-count-lab"]:
    b, rest = map(int, key.split(",")); m = re.findall(r"(\d+) of (\d+)", text); state = check.__dict__.setdefault("s", dict(ask=3, flat=False))
    if b < 4: state["ask"] = (3, 6, 9, 30)[b]
    if b == 4: state.update(ask=6, flat=False)
    if b == 5: state["flat"] = True
    pages = [("play", 6, 18), ("play", 3, 12), ("rest", 3, rest), ("on", 30, 1), ("on", 0, 29)]
    row = [sum(k for a, g, k in pages if a == w and (3 if state["flat"] else g) == state["ask"]) for w in ("play", "rest", "on")]; have = sum(row)
    check(key, (m == [(str(v), str(have)) for v in row]) if have else "No page has" in text, text)
coins = [3, 3, 3, 0, 3, 3, 3, 3]
for key, text in cd["#dtr-token-lab"]:
    g, t, a = map(int, key.split(",")); v = a
    for r in coins[:t]: v = (v - r) / (1, .9)[g]
    shown = float(re.search(r"now (.*?)\.$", text).group(1).replace("−", "-"))
    check(key, abs(shown - v) < .051 and text.startswith(f"{3 * t + 2} tokens") and f"so far: {sum(coins[:t])}." in text, text)
R = c.load()
for key, text in cd["#dtr-curve-lab"]:
    book, i = key.split(","); r = R[book][int(i) - 1]; halves = book == 'steady-halves'; f = lambda a: f"{round((r['arms'][a]['curve'][c.ASKS.index(21)] if halves else r['arms'][a]['received']) + 1e-9, 1):.1f}"
    want = f"Highest number in this notebook: {r['highest']}. Highest on at least five pages: {r['highest_on_five']}. Pages with 30 or more: {r['lucky_pages']}. Asked for {21 if halves else r['asked']}, the number network received {f('number network')} and the transformer {f('transformer')}."
    check(key, text == want, text + " | " + want)
print(n, "sentences,", bad, "wrong")
