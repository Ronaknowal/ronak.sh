"""More rules that need no model, for the second test. Written after that test had been scored.

python simple_rules.py
"""
import json

import compare_ways as ways
from age_words import has_word
from archive import HERE, read_documents


def first_on_list(name):
    """The commonest entry of the table; if the table has nothing, the title most like the name in spelling."""
    return next(iter(ways.lists(name.text, ways.K)), None)


RULES = {
    "always no entry": lambda d, n: None,
    "look-up rule": lambda d, n: ways.rule(n.text),
    "look-up, then spelling": lambda d, n: first_on_list(n),
    "look-up, age words": lambda d, n: None if has_word(d, n, "sentence") else ways.rule(n.text),
    "look-up, spelling, age words": lambda d, n: None if has_word(d, n, "sentence") else first_on_list(n),
}

if __name__ == "__main__":
    docs = read_documents(ways.entries, HERE / "test_2.txt")
    rows = json.loads((HERE / "compare_ways.second.json").read_text(encoding="utf-8"))
    network = {(r["doc"], r["start"]): r["alone"]["read together, sentence"] for r in rows}
    names = [(d, n) for d in docs for n in d.names]
    print(f"{len(names)} names of the second test; read together, sentence: {sum(network[d.id, n.start] == n.entry for d, n in names)} right")
    for label, rule in RULES.items():
        said = {(d.id, n.start): rule(d, n) for d, n in names}
        print(f"\n{label}: {sum(said[d.id, n.start] == n.entry for d, n in names)} right")
        ways.compare("read together minus this rule", network, said, docs)
