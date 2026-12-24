"""Can "no entry" be read off a word for youth or age? A check of the texts of the second test. It uses no model.

python age_words.py            the rule on the texts
python age_words.py answers    also the comparisons without the names that such a word gives away
"""
import json
import re
import sys

import compare_ways as ways
from archive import HERE, read_documents

AGE = re.compile(r"\b(bab(y|ies)|born|birth|birthday|cradle|cot|pram|infant|toddler|nursery|child(ren)?|kid|boy|girl|pupil|school(boy|girl)?|"
                 r"class|homework|teen(ager)?|young(er|est)?|tooth|teeth|crawl(s|ed)?|years?[- ]old|months?[- ]old|aged?|old|older|oldest|elderly|"
                 r"retired|grand(father|mother|son|daughter|child)|(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|"
                 r"fourteen|fifteen|sixteen|seventeen|eighteen|\w+ty(-\w+)?) (years?|months?|weeks?|days?))\b", re.I)


def has_word(doc, name, place):
    a, b = doc.sentences[doc.sentence(name)] if place == "sentence" else (0, len(doc.text))
    return bool(AGE.search(doc.text[a:b]))


if __name__ == "__main__":
    docs = read_documents(ways.entries, HERE / "test_2.txt")
    names = [(d, n) for d in docs for n in d.names]
    print(len(names), "names; look the name up, commonest entry, nothing found means none; a word for age also means none")
    for label, unlisted in (("no word used", lambda d, n: False), ("word in the sentence", lambda d, n: has_word(d, n, "sentence")),
                            ("word in the report", lambda d, n: has_word(d, n, "report"))):
        said = [None if unlisted(d, n) else ways.rule(n.text) for d, n in names]
        table = {(d.id, n.start): s for (d, n), s in zip(names, said)}
        given = [n for d, n in names if unlisted(d, n)]
        print(f"   {label:22} right {sum(s == n.entry for s, (_, n) in zip(said, names)):3}   names with a word: listed "
              f"{sum(n.entry is not None for n in given)}, unlisted {sum(n.entry is None for n in given)}, of these under a listed name {sum(n.kind.startswith('other') for n in given)}")
    if sys.argv[1:] == ["answers"]:
        rows = json.loads((HERE / "compare_ways.second.json").read_text(encoding="utf-8"))
        by_place = {(d.id, n.start): (d, n) for d, n in names}
        for label, kept in (("all names", lambda d, n: True), ("without unlisted people whose sentence has a word for age", lambda d, n: n.entry or not has_word(d, n, "sentence")),
                            ("without unlisted people whose report has one", lambda d, n: n.entry or not has_word(d, n, "report"))):
            left = [r for r in rows if kept(*by_place[r["doc"], r["start"]])]
            print(f"\n{label}: {len(left)}")
            for way in rows[0]["alone"]:
                print(f"   {way:24} right {sum(r['alone'][way] == r['answer'] for r in left):3}")
