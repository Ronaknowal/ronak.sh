"""Writes the measured data that the page draws and its labs use. python make_results.py <programme folder> <output.js>"""
import json, sys
from itertools import product
sys.path.insert(0, sys.argv[1])
from choose_entry import documents, entries, lists, texts
from link_document import choosers, link, link_counts, f1, total, place, found
from linking import K, group_names, longest

tuned = {a: choosers(a) for a in ("encoder", "cross")}
arm = "cross" if max(r[3] for r in tuned["cross"][0][1]) > max(r[3] for r in tuned["encoder"][0][1]) else "encoder"
one, many = tuned[arm][0][0], tuned[arm][1][0]
names = []
for d in documents:
    if d.part != "dev": continue
    for n in d.names:
        ids = lists(n.text, 4)
        a, b = d.sentences[d.sentence(n)]
        names.append(dict(doc=d.id, name=n.text, start=n.start - a, sentence=d.text[a:b].strip(), kind=n.kind, answer=n.entry,
                          scores=[[i, round(one.score(d, [n], i), 4)] for i in ids]))
wanted = {i for n in names for i, _ in n["scores"]} | {n["answer"] for n in names if n["answer"]}
chain = {}
for d in documents:
    if d.part != "dev": continue
    chain[d.id] = dict(text=d.text, names=[[n.start, n.end, n.text, n.entry] for n in d.names], found=[[s, e] for s, e, _ in found[d.id]], runs={
        "".join(s for s, f in zip("DGLC", fl) if f): dict(answers=[[*place(n), n.text, e] for n, e in link(d, many, "".join(s for s, f in zip("DGLC", fl) if f))[0]],
             groups=[sorted(c) for c in link(d, many, "".join(s for s, f in zip("DGLC", fl) if f))[1]]) for fl in product((0, 1), repeat=4)})
out = dict(arm=arm, cut=one.cut, window=one.window, weight=one.weight, k=K, titles={i: entries[i].title for i in sorted(wanted | {v for c in chain.values() for r in c["runs"].values() for *_, v in r["answers"] if v})}, names=names)
with open(sys.argv[2], "w", encoding="utf-8", newline="\n") as f:
    f.write("/* Written by a script from the saved scores of the programmes. Do not edit by hand. */\n")
    f.write("export const dev = " + json.dumps(out, ensure_ascii=False) + ";\nexport const chain = " + json.dumps(chain, ensure_ascii=False) + ";\n")
