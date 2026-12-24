"""python -B check_numbers.py <folder with vectors/>: every number in the prose, computed again and looked up in the topic file."""
import json
import os
import re
import sys

import numpy as np

sys.dont_write_bytecode = True
sys.stdout.reconfigure(encoding="utf8")
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
sys.path.insert(0, os.path.join(ROOT, "public/learn-code/word-embeddings"))
from counts_pmi_svd import SENTENCES
from glove import count_pairs
from news_corpus import Corpus, load_news, unit

page = open(os.path.join(ROOT, "src/learn/data/topics/word-embeddings.jsx"), encoding="utf8").read()
os.chdir(sys.argv[1])
bad = 0


def check(fragment, value, digits=2, scale=1):
    """The page must hold the fragment, and the first {} in it must equal the value."""
    global bad
    shown = f"{value * scale:,.{digits}f}".replace("-", "−")
    text = fragment.replace("{}", shown)
    ok = text in page or text.replace("−", "-") in page
    bad += not ok
    print("ok " if ok else "BAD", text)


s = lambda x: 1 / (1 + np.exp(-x))
small = Corpus([x.split() for x in SENTENCES.split("\n")], 1)
X = count_pairs(small, 2, by_distance=False).toarray()
i = small.id
cos = lambda a, b: X[i[a]] @ X[i[b]] / np.linalg.norm(X[i[a]]) / np.linalg.norm(X[i[b]])
check("Of the {} neighbours", X.sum(), 0)
check("11/12={}", cos("tea", "coffee"), 3)
check("For car and van it is {}", cos("car", "van"), 3)
check("for tea and car {}", cos("tea", "car"), 3)
check("Tea has {} neighbours", X[i["tea"]].sum(), 0)
check("{} are “at”", X[:, i["at"]].sum(), 0)
check("8\\\\cdot 15/138={}", 8 * 15 / 138)
check("which is {} times as many", 2 / (8 * 15 / 138), 1)
check("tea should get {} of it", 8 * X[:, i["breakfast"]].sum() / 138)
check("{} times as many. Breakfast", 138 / 8 / X[:, i["breakfast"]].sum(), 1)
check("it is {} with “at”", np.log(2 * 138 / 8 / 15))
check("and {} with “breakfast”", np.log(138 / 8 / X[:, i["breakfast"]].sum()))

v, u, n = np.array([.5, -.2]), np.array([.4, .1]), np.array([.3, .6])
check("0.5\\\\cdot0.4-0.2\\\\cdot0.1={}", v @ u)
check("0.5\\\\cdot0.3-0.2\\\\cdot0.6={}", v @ n)
check("Real pair: <M>{\"0.545-1={}\"}", s(v @ u) - 1, 3)
check("Noise pair: <M>{\"0.507-0={}\"}", s(v @ n) - 0, 3)
a, b = s(v @ u) - 1, s(v @ n)
v2, u2, n2 = v - .5 * (a * u + b * n), u - .5 * a * v, n - .5 * b * v
check(f"({u2[0]:.3f},{{}})", u2[1], 3)
check(f"({n2[0]:.3f},{{}})", n2[1], 3)
check(f"({v2[0]:.3f},{{}})", v2[1], 3)
check(f"({(a * u + b * n)[0]:.3f},{{}})", (a * u + b * n)[1], 3)
check("rose from 0.18 to {}", v2 @ u2)
check("fell from 0.03 to {}", v2 @ n2)
loss = lambda v, u, n: -np.log(s(v @ u)) - np.log(s(-v @ n))
check(f"went from {loss(v, u, n):.3f} to {{}}", loss(v2, u2, n2), 3)
far = v - 10 * (a * u + b * n), u - 10 * a * v, n - 10 * b * v
check("from 1.315 to {}. That", loss(*far), 3)
for rate, text in ((.1, "stays between 0.17 and 0.20"), (10, "it goes to 6 and then to 471")):
    p, q, seen = v, u, []
    for goal in (1, 0, 1, 0):
        g = s(p @ q) - goal
        p, q = p - rate * g * q, q - rate * g * p
        seen.append(round(float(p @ q), 2))
    print("ok " if text in page else "BAD", text, seen)

texts, _ = load_news()
c = Corpus(texts)
place = lambda w: c.id[w]
check("“coffee” is word {} and", place("coffee"), 0)
check("“nurse” is word {}.", place("nurse"), 0)
check("which leaves {}.", len(texts), 0)
check("With {} words the table", len(c.words), 0)
check("table has {} million cells", len(c.words) ** 2 / 1e6, 0)
check("“said” occurs {} times", c.count[c.id["said"]], 0)
check("“nurse” {} times", c.count[c.id["nurse"]], 0)
check("{} times less often", c.count[c.id["said"]] / c.count[c.id["nurse"]], 0)
check("drawn only {} times as often", (c.count[c.id["said"]] / c.count[c.id["nurse"]]) ** .75, 0)
f = c.share[c.id["said"]]
check("“said” is {}% of the text", f, 2, 100)
check("is kept {}% of the time", (1e-4 / f) ** .5, 0, 100)
print("ok " if c.share[c.id["coffee"]] < 1e-4 else "BAD", "coffee is always kept")
check("a count of 1 weighs {}", .01 ** .75)
check("a count of 10 weighs {}", .1 ** .75)
for w in "john bill amy joan donna".split():
    print(w, int(c.count[c.id[w]]), end="; ")
print()
W = unit(np.load("vectors/skipgram-0.npz")["W"])
near = lambda w, n: [c.words[j] for j in np.argsort(-(W @ W[c.id[w]]))[1:n + 1]]
print("rose", near("rose", 3), "good", near("good", 3), "nurse", near("nurse", 5), np.sort(W @ W[c.id["nurse"]])[-6:-1].round(3),
      "japan tokyo", round(float(W[c.id["japan"]] @ W[c.id["tokyo"]]), 2), "cold is number", int((W @ W[c.id["hot"]] > W[c.id["hot"]] @ W[c.id["cold"]]).sum()), "for hot")
r = np.random.default_rng(0)
bias = {(x["model"], x["names"]): x for x in json.load(open("vectors/bias_check.json"))["rows"]}
five = lambda names: [bias[f"skipgram-{k}", names]["d"] for k in range(5)]
one = bias["skipgram-0", "test names"]
check("between the two averages is {}.", one["raw"])
check("Our vectors give {} for seed 0", one["d"])
check(f"between {min(five('test names')):.2f} and {{}} for the five seeds", max(five("test names")))
check(f"effect is between {min(five('matched names')):.2f} and {{}} for the five seeds", max(five("matched names")))
check("and {} for the counting vectors", bias["counts-svd", "matched names"]["d"])
glove = bias["glove-0", "test names"], bias["glove-0", "matched names"]
check("They score {}, not far below", glove[0]["d"])
check("same frequencies score {} on average", glove[0]["d_mean"])
check("and {} of the 2,000 sets reach the score", glove[0]["d_hits"], 0)
check("In the GloVe run the effect is {},", glove[1]["d"])
check("and {} of the 2,000 sets reach that", glove[1]["d_hits"], 0)
check(f"the random words average about {one['d_mean']:.2f} and {{}}", bias["counts-svd", "test names"]["d_mean"])
print("sets of random words reaching the names, skip-gram and counts:", [v["d_hits"] for k, v in bias.items() if not k[0].startswith("glove")],
      "split p", [v["p"] for k, v in bias.items()])
worse = []
for run in range(3):
    rows = json.load(open(f"vectors/fasttext-hidden-{run}.json"))[str(run)]["scores"]
    everything = json.load(open("vectors/fasttext-all-0.json"))[str(run)]["scores"]
    print("hidden words, run", run, [round(100 * np.mean([x[g] for x in rows])) for g in ("average word", "pieces")], round(100 * np.mean([x["trained"] for x in everything])))
    worse.append(sum(x["pieces"] < .5 for x in rows))
check(f"for {min(worse)} to {{}} of the 300 words", max(worse), 0)
# sections 5, 9, 10 and 12
ev = json.load(open("vectors/evaluate.json"))
print("evaluate keys", list(ev)[:6] if isinstance(ev, dict) else ev[0])
target = json.load(open("vectors/target_fit.json"))
freq = [r for r in target if r["low"] == 25]
rare = [r for r in target if r["low"] == 0]
print("target: frequent r", {round(r["r"], 2) for r in freq}, "rare r", {round(r["r"], 2) for r in rare}, "average goal/score", {(round(r["goal"], 2), round(r["score"], 2)) for r in freq})
print("target: share of drawn points below the target", [round(np.mean([y < x for x, y in r["points"]]), 2) for r in (rare[0], freq[0])])
dots = np.array(freq[0]["points"])
miss = dots[:, 0] - dots[:, 1]
check("below 2 lie within {} of it half of the time", np.median(abs(miss[dots[:, 0] < 2])))
check("larger target fall short by {} on average", miss[dots[:, 0] >= 2].mean(), 1)
small = json.load(open("vectors/small_corpus.json"))
print("small: overlap", [round(r[1], 1) for r in small["overlap"]], "size", [(r[0], round(np.mean(r[2]), 2), round(max(r[2]) - min(r[2]), 2)) for r in small["size"]])
lists = re.findall(r"seed \d: (.*?)   nearest", open("out/small_corpus.txt").read().split("nearest to iraq")[0])
seen = [w for row in lists for w in row.split()]
print("nurse:", len(seen), "places, seen more than once:", {w for w in seen if seen.count(w) > 1})
rows = {(r["labels"], r["method"]): np.array(r["all"]) for r in json.load(open("vectors/classify.json"))}
clean = {(r["labels"], r["method"]): np.array(r["clean"]) for r in json.load(open("vectors/classify.json"))}
sg = lambda n: rows[n, "skip-gram"]
nb = "naive Bayes, labelled texts only"
check("the skip-gram vectors sort {}% of the test texts", sg(40).mean(), 0, 100)
check("naive Bayes, sorts {}%", rows[40, nb].mean(), 0, 100)
check("and it reaches {}%. With 1,000", rows[40, "TF-IDF + SVD"].mean(), 0, 100)
check("changes: {}% for skip-gram", sg(1000).mean(), 1, 100)
check("against {}% for naive Bayes", rows[1000, nb].mean(), 1, 100)
check("stay far behind, at {}%,", rows[40, "random vectors"].mean(), 0, 100)
print("classify: skip-gram ahead of naive Bayes in", (sg(40) > rows[40, nb]).sum(), "of 10; ahead of counts in", [(sg(n) > rows[n, "counts + SVD words"]).sum() for n in (40, 200, 1000)],
      "; largest move without near-copies", max(abs(rows[k].mean() - clean[k].mean()) for k in rows).round(4))
# added after closure round 1
raw_hits = lambda names: [bias[f"skipgram-{k}", names]["raw_hits"] for k in range(5)]
check(f"{min(raw_hits('test names'))} to {{}} sets do so for the skip-gram seeds", max(raw_hits("test names")), 0)
check("and {} for the counting vectors.", bias["counts-svd", "test names"]["raw_hits"], 0)
check(f"weaker: {min(raw_hits('matched names'))} to {{}} sets reach the gap", max(raw_hits("matched names")), 0)
check("and {} reach that of the counting vectors", bias["counts-svd", "matched names"]["raw_hits"], 0)
print("up to 1 in", 2000 / max(raw_hits("matched names")), "; most sets by effect size, skip-gram and counts:", max(v["d_hits"] for k, v in bias.items() if k[0] != "glove-0"))
other = {x["model"]: x for x in json.load(open("vectors/bias_words.json"))}
sg5 = [other[f"skipgram-{k}"] for k in range(5)]
check(f"it is only {min(x['d'] for x in sg5):.2f} to {{}}.", max(x["d"] for x in sg5))
check(f"Between {min(x['d_hits'] for x in sg5)} and {{}} of the 2,000 random sets", max(x["d_hits"] for x in sg5), 0)
check(f"which is {min(x['d_hits'] for x in sg5) / 20:.0f}% to {{}}%, and", max(x["d_hits"] for x in sg5) / 2000, 0, 100)
check(f"by the raw gap {min(x['raw_hits'] for x in sg5) / 20:.0f}% to {{}}% do", max(x["raw_hits"] for x in sg5) / 2000, 0, 100)
check("The counting vectors give {},", other["svd-w5"]["d"])
print("counts, share as large", other["svd-w5"]["d_hits"] / 2000, other["svd-w5"]["raw_hits"] / 2000, "GloVe", other["glove-0"])
check("In the GloVe run the effect is {}, and random words score higher", other["glove-0"]["d"])
lead = lambda n, m: 100 * (sg(n) - rows[n, m])
check("by {} points on average, in 5 of 10", lead(40, "counts + SVD words").mean(), 1)
check("where it is {} points behind", -lead(1000, "counts + SVD words").mean(), 1)
check(f"but by {lead(1000, nb).min():.1f} to {{}} points instead", lead(1000, nb).max(), 1)
print("smallest lead over naive Bayes at 40 labels", lead(40, nb).min())
print("offset ahead of neighbour in seeds:", {rel: [round(ev[f"skip-gram {k} {rel}"]["offset"] - ev[f"skip-gram {k} {rel}"]["neighbour only"], 3) for k in range(5)] for rel in ("capitals", "plurals")})
print("pairs drawn 1 to 5 times, r", {round(r["r"], 2) for r in target if r["low"] == 1})
print("outputs: does every block on the page equal its file?")
for path in sorted(os.listdir(os.path.join(ROOT, "public/learn-code/word-embeddings"))):
    if path.endswith(".stdout.txt") and not path.startswith(("news_corpus", "fasttext_pieces")):      # these two are not shown as blocks
        text = open(os.path.join(ROOT, "public/learn-code/word-embeddings", path), encoding="utf8").read().rstrip("\n")
        ok = text.replace("\\", "\\\\") in page
        bad += not ok
        print("ok " if ok else "BAD", path)
print(bad, "problems")
