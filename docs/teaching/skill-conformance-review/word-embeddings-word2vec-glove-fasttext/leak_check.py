"""python -B leak_check.py <page.txt with solutions closed> <rows.json with every lab state>

1. Practice answers must not appear on the page before the solution, in a program, in an output or in a lab state.
2. No run of six words from the news texts may stand on the page or in a public or source file of this lesson.
"""
import glob
import json
import os
import re
import sys

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
PUBLIC = os.path.join(ROOT, "public/learn-code/word-embeddings")
sys.path.insert(0, PUBLIC)
from news_corpus import load_news

ANSWERS = {
    "1 company of words": ["0.15", "1.13", "2.23", "56/48", "56/18", "56/6", "violin 3", "56 in all"],
    "2 where it settles": ["1.97", "1.28", "3.58", "6.21", "3.22", "500 =", "ln 25", "36/5", "36/10"],
    "3 noise that is a neighbour": ["0.480", "-0.520", "0.212", "-0.492", "-0.449", "0.301", "0.678", "0.291", "-0.156", "0.218", "0.068", "-0.588", "0.440", "-0.69", "one chance in three"],
    "4 reported result": ["132 family", "50 points"],
    "5 sum": ["6.00 3.00", "1/6", "g_i", "undoes the weights", "weighted average", "near.sum", "average = total\n"],
    "6 hospital": ["hospital", "patients"],
    "7 choose": ["contract", "support messages", "may not", "cloud", "directions of one table"],
}
norm = lambda s: s.replace("\u2212", "-").replace("\u200b", "")
page = norm(open(sys.argv[1], encoding="utf8").read())
tasks = page.index("13. Practice", page.index("Which kind of vector?"))
end = page.index("Further learning", tasks)
labs = json.load(open(sys.argv[2], encoding="utf8"))
places = {"page before practice": page[:tasks], "practice prompts": page[tasks:end], "page after practice": page[end:]}
places.update({f"lab {k}": norm("\n".join(f"{r[1]} {r[2]}" for r in v)) for k, v in labs.items()})
for path in sorted(glob.glob(PUBLIC + "/*.*")):
    places["public " + os.path.basename(path)] = norm(open(path, encoding="utf8").read())

print("practice answers")
for task, answers in ANSWERS.items():
    for answer in answers:
        found = [f"{name} x{len(re.findall(r'(?<![0-9.])' + re.escape(answer) + r'(?![0-9])', text))}" for name, text in places.items()
                 if re.search(r"(?<![0-9.])" + re.escape(answer) + r"(?![0-9])", text)]
        if found:
            print(f"  {task}: {answer!r} in {found}")

print("news text")
sources = {n: t for n, t in places.items()}
for path in glob.glob(os.path.join(ROOT, "src/learn/data/word-embeddings-*.js")) + [os.path.join(ROOT, "src/learn/data/topics/word-embeddings.jsx")] \
        + glob.glob(os.path.join(ROOT, "src/learn/components/lesson-labs/word-embeddings-reading-flow/*")) + glob.glob(HERE + "/*.*"):
    if os.path.splitext(path)[1] in {".js", ".jsx", ".py", ".md", ".json", ".txt", ".css"}:
        sources[os.path.basename(path)] = open(path, encoding="utf8").read()
runs = {}
for name, text in sources.items():
    words = re.findall(r"[a-z]+", text.lower())
    for i in range(len(words) - 5):
        runs.setdefault(tuple(words[i:i + 6]), set()).add(name)
hits = {}
for split in ("train", "test"):
    for words in load_news(split)[0]:
        for i in range(len(words) - 5):
            run = tuple(words[i:i + 6])
            if run in runs:
                hits.setdefault(run, 0)
                hits[run] += 1
print(f"  {len(runs):,} six-word runs searched in {len(sources)} places, {len(hits)} found in the news texts")
for run, n in hits.items():
    print("  first two words:", *run[:2], "| news texts", n, "| in", sorted(runs[run])[:4])
