"""Read notes.txt: sentences, names with their places, relations, trees and accepted open facts."""
import re
from pathlib import Path

HERE = Path(__file__).parent
FACT = re.compile(r"(\w+) \(([^,]+), ([^)]+)\)")


def tokens(text):
    return re.findall(r"\w+|[^\w\s]", text)


def find(words, name):
    want = name.split()
    at = [i for i in range(len(words)) if words[i:i + len(want)] == want]
    if len(at) != 1:
        raise ValueError(f"{name!r} stands {len(at)} times in {' '.join(words)!r}")
    return at[0], at[0] + len(want)


def load_notes(path=HERE / "notes.txt"):
    notes = []
    for block in Path(path).read_text(encoding="utf-8").split("\n== ")[1:]:
        title, *lines = block.strip().splitlines()
        field, open_facts = {}, []
        for line in lines:
            key, _, value = line.partition(":")
            if key == "open":
                open_facts.append([tuple(form.split("|")) for form in value.strip().split(" = ")])
            else:
                field[key] = value.strip()
        texts = [field["text"]] + ([field["more"]] if "more" in field else [])
        names = [n.strip() for n in field["names"].split("//")]
        facts = [f.strip() for f in field["facts"].split("//")] if "//" in field["facts"] else [field["facts"], ""]
        sentences = []
        for text, n, f in zip(texts, names, facts):
            words = tokens(text)
            spans = {}
            for item in n.split(";"):
                name, kind = (x.strip() for x in item.split("="))
                spans[name] = (*find(words, name), kind)
            said = [(spans[a.strip()], r, spans[b.strip()]) for r, a, b in FACT.findall(f)]
            sentences.append(dict(text=text, words=words, spans=list(spans.values()), facts=said))
        read = lambda line: [(w, int(h), r) for w, h, r in (x.rsplit("/", 2) for x in line.split())]
        tree, second = read(field["tree"]), None
        if "second reading" in field:
            at, head, label = field["second reading"].split("/")
            second = list(tree)
            second[int(at) - 1] = (tree[int(at) - 1][0], int(head), label)
        notes.append(dict(id=title.strip(), sentences=sentences, tree=tree, second_tree=second,
                          wrong_tree=read(field.get("wrong tree", "")), open=open_facts))
    return notes
