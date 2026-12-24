"""python -B check_numbers.py : reruns the fast programs, compares them with the stored output, the page and the page data."""
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(os.path.join(HERE, "../../../.."))
P = "public/learn-code/text-summarization/"
read = lambda f: open(f, encoding="utf-8").read()
page = read("src/learn/data/topics/text-summarization.jsx")
bad = 0


def check(name, good):
    global bad
    bad += not good
    print("ok " if good else "BAD", name)


for n in ("textrank_mmr", "rouge_from_scratch", "pointer_step"):
    new = subprocess.run([sys.executable, "-B", n + ".py"], cwd=P, capture_output=True, encoding="utf-8").stdout
    check(n + ": rerun equals stored output", new.split() == read(P + n + ".stdout.txt").split())
for n in ("textrank_mmr", "rouge_from_scratch", "claim_checks", "gpt2_tldr"):
    check(n + ": page shows the stored output", read(P + n + ".stdout.txt").rstrip() in page)
counts, data = read(P + "news_counts.stdout.txt"), read("src/learn/data/text-summarization-results.js")
printed = [list(map(float, l.split()[2:])) for l in counts.splitlines() if l.strip().startswith(("own title", "other title"))]
stored = [[float(v) for v in m.split(",")] for m in re.findall(r"(?:own|other): \[([^\]]+)\]", data)]
check("position curves: page data equals program output", printed == stored)
rows = re.findall(r"word list of +(\d+): ([\d.]+)%.*?([\d.]+)% could", counts)[:3]
for size, lack, copy in rows:
    check(f"vocabulary {size}", f"['{int(size):,}', '{lack}%', '{copy}%']" in page)
sys.path.insert(0, P)
sys.dont_write_bytecode = True
from notice import MINUTES, NOTICE, POOL, SECOND_NOTICE, STOP  # noqa: E402
model = read("src/learn/data/text-summarization-model.js")
check("notice is the same in page and programs", all(s in model for s in NOTICE + [SECOND_NOTICE]))
check("minutes are the same in page and programs", " ".join(MINUTES) in page)
check("pool report is the same in page and programs", " ".join(POOL) in page)
shares = [round(100 * float(copy) / float(lack)) for _, lack, copy in rows]
check(f"shares of headlines with a missing word {shares}", "the shares are {}, {} and {} percent".format(*shares) in page)
check("stop words are the same", set(re.search(r"stopWords = '([^']+)'", model).group(1).split()) == STOP)
print("failures:", bad)
