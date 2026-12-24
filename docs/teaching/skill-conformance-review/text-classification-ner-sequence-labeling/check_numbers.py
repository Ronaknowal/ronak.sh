"""python -B check_numbers.py [--news]: numbers of the page against the saved outputs and fresh arithmetic.
--news also looks for runs of six words from the news texts (needs the news files and TEXT_WORK)."""
import math
import os
import re
import sys

sys.stdout.reconfigure(encoding="utf8")
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
CODE = os.path.join(ROOT, "public/learn-code/text-classification")
sys.path.insert(0, CODE)
page = open(os.path.join(ROOT, "src/learn/data/topics/text-classification.jsx"), encoding="utf8").read()
out = {f[:-11]: open(os.path.join(CODE, f), encoding="utf8").read() for f in os.listdir(CODE) if f.endswith(".stdout.txt")}
data = open(os.path.join(ROOT, "src/learn/data/text-classification-results.js"), encoding="utf8").read()
bad = 0


def check(name, ok):
    global bad
    bad += not ok
    if not ok:
        print("BAD", name)


def says(fragment, value, digits=2):
    shown = f"{value:,.{digits}f}"
    check(fragment.replace("{}", shown), fragment.replace("{}", shown) in page)


for name, text in out.items():
    if name != "one_encoder-settings":
        check("block " + name, text.rstrip("\n") in page.replace("\\`", "`").replace("\\\\", "\\"))
numbers = lambda text: [float(x) for x in re.findall(r"\d+\.\d+", text)]
draws = [numbers(line.split("draws")[1]) for line in out["one_encoder"].splitlines() if "draws" in line]
check("few-label drawing", numbers(data.split("wordings")[0]) == sum(draws, []))
rows = [float(re.findall(r"([\d.]+)%", line)[1]) for line in out["label_wording"].splitlines() if re.match(r"  [a-z ]+\d+%", line)]
check("wording drawing", numbers(data.split("wordings")[1]) == rows)

soft = lambda z: [math.exp(v) / sum(map(math.exp, z)) for v in z]
says("shares, 0.57 and {}", soft([1.4, 1.1])[1])
says("funding gets {}, because", soft([2, 1.4, -1.5, -2])[1])
says("funding gets {} and passes", 1 / (1 + math.exp(-1.4)))
says("0.70\\\\cdot0.95={}\"}</M>, but", .48 * .7 * .95, 3)
says("0.42\\\\cdot0.70\\\\cdot0.95={}", .42 * .7 * .95, 3)
says("three times O, has {}", .48 * .1 * .95, 3)
for tp, fp, f in ((12, 18, "'{}', '8 · 20 + 18"), (18, 72, "'{}', '2 · 20 + 72")):
    says(f, 2 * tp / (tp + fp + 20))
says("0.4^4={}", .4 ** 4, 3)
says("4/7 = {}", 4 / 7)
says("F1 2/7 = {}", 2 / 7)
a = "B-PER I-PER O B-ORG I-ORG O B-LOC O O O O B-ORG I-ORG O".split()
b = "B-PER I-PER O B-ORG I-ORG I-ORG I-ORG O O O O B-ORG I-ORG O".split()
same = sum(x == y for x, y in zip(a, b)) / 14
chance = sum(a.count(t) * b.count(t) for t in set(a)) / 196
says("12 of 14 words, {}", same)
says("is still {}, a value", (same - chance) / (1 - chance))
broken = out["broken_tags"]
for want in ("408", "509", "359", "17.8%", "14.8%"):
    check(want, want in broken and want in page)
for file, wants in {"token_head": "79.2% 93.0% 96.6%", "one_encoder": "70.2% 74.2% 85.4% 86.9% 83.4% 88.2% 88.7% 30% 16%", "label_wording": "77.8% 48.7% 66.6% 45.4% 74%"}.items():
    for want in wants.split():
        check(file + " " + want, want in out[file] and want in page)

for want in "11.2 12.6 4.8 5.3 15.3 16.7 1.4".split():
    check("gain " + want, "+" + want in out["one_encoder"] and want in page)
vectors = open(os.path.join(ROOT, "public/learn-code/word-embeddings/classify.py.stdout.txt"), encoding="utf8").read().split("200 labelled texts")[1]
check("word vectors", re.search(r"skip-gram +(0\.\d+)", vectors)[1] == "0.849" and "84.9%" in page)

if "--news" in sys.argv:
    from news import load
    text = load()[0]
    clean = lambda t: re.findall(r"\w+", t.lower())
    mine = {}
    for f in [os.path.join(ROOT, "src/learn/data/topics/text-classification.jsx")] + [os.path.join(CODE, f) for f in os.listdir(CODE) if os.path.isfile(os.path.join(CODE, f))]:
        w = clean(open(f, encoding="utf8").read())
        for i in range(len(w) - 5):
            mine[tuple(w[i:i + 6])] = os.path.basename(f)
    hits = {g for t in text for w in [clean(t)] for i in range(len(w) - 5) if (g := tuple(w[i:i + 6])) in mine}
    print("runs of six words shared with the news texts:", len(hits), {mine[g] for g in hits}, [g for g in hits if all(x.isdigit() for x in g)][:3])
print("bad:", bad)
