"""Facts without a list: three rules on 24 invented notes with trees drawn by hand."""
import json

import numpy as np

import notes as N
from questions import RUNS

VERBISH = {"root", "conj", "acl", "acl:relcl", "advcl", "xcomp", "ccomp"}
KINDS = {"case": "prep", "mark": "to", "compound:prt": "particle", "advmod": "adverb", "amod": "adj", "det": "det", "nmod:poss": "det",
         "aux": "verb", "aux:pass": "verb", "cop": "verb", "cc": "and", "cc:preconj": "and"}


CITIES = {" ".join(s["words"][a:b]) for n in N.load_notes() for s in n["sentences"] for a, b, kind in s["spans"] if kind == "city"}


def is_name(word):
    return "_" in word or word in CITIES


def kinds(tree):
    """Word classes read from the tree's own labels: name, noun, verb, prep, to, particle, adverb, adj, det, and."""
    out = []
    for word, _, label in tree:
        if is_name(word):
            out.append("name")
        elif label in VERBISH:
            out.append("verb")
        else:
            out.append(KINDS.get(label, "noun"))
    return out


def phrase_left(tree, kind, i):
    """The nearest noun phrase that ends before word i, or None. "who" and "which" are passed over, as in ReVerb."""
    j = i - 1
    while j >= 0 and (kind[j] not in ("name", "noun") or tree[j][0] in ("who", "which")):
        j -= 1
    if j < 0:
        return None
    k = j
    while kind[k] == "noun" and k > 0 and kind[k - 1] in ("noun", "adj", "det"):
        k -= 1
    return k, j + 1


def phrase_right(kind, i):
    """The noun phrase that starts exactly at word i, or None."""
    j = i
    while j < len(kind) and kind[j] in ("det", "adj"):
        j += 1
    if j < len(kind) and kind[j] == "name":
        return i, j + 1
    k = j
    while k < len(kind) and kind[k] == "noun":
        k += 1
    return (i, k) if k > j else None


def words(tree, a, b):
    return " ".join(w for w, *_ in tree[a:b])


def verb_phrase_rule(tree):
    """After ReVerb's word-class pattern: V | V P | V W* P, longest match, no marked name inside. Its filters are left out."""
    kind, out, i = kinds(tree), [], 0
    while i < len(kind):
        if kind[i] != "verb":
            i += 1
            continue
        end = i + 1
        while True:                                   # verbs in a row, each with a particle or an adverb, count as one
            if end < len(kind) and kind[end] in ("particle", "adverb", "verb"):
                end += 1
            else:
                break
        j = end
        while j < len(kind) and kind[j] in ("noun", "adj", "adverb", "det"):
            j += 1
        if j < len(kind) and kind[j] in ("prep", "particle", "to"):
            end = j + 1
            if kind[j] == "to" and end < len(kind) and kind[end] == "verb":      # "plans to buy": two matches side by side
                end += 1
        left, right = phrase_left(tree, kind, i), phrase_right(kind, end)
        if left and right:
            out.append((words(tree, *left), words(tree, i, end), words(tree, *right)))
        i = end
    return out


def tree_rule(tree):
    """Subject, verb with its helpers and "not", then the object and every phrase of the verb. Descriptions beside a name too."""
    kids = {i: [] for i in range(len(tree) + 1)}
    for i, (_, h, _) in enumerate(tree, 1):
        kids[h].append(i)
    label = lambda i: tree[i - 1][2]
    word = lambda i: tree[i - 1][0]

    def noun(i, skip=()):
        """A noun with its article, adjectives and phrases, in sentence order."""
        keep, todo = {i}, [i]
        while todo:
            for k in kids[todo.pop()]:
                if label(k) in ("det", "amod", "compound", "nmod", "case", "nmod:poss") and k not in skip:
                    if label(k) == "case" and tree[k - 1][1] == i:
                        continue
                    keep.add(k)
                    todo.append(k)
        return " ".join(word(k) for k in sorted(keep))

    def subject(v):
        own = [k for k in kids[v] if label(k).startswith("nsubj")]
        if own:
            s = own[0]
            if word(s) in ("who", "which"):
                return [tree[v - 1][1]], None
            joined = [s] + [k for k in kids[s] if label(k) == "conj"]
            no = any(label(k) == "cc:preconj" for k in kids[s])
            return joined, no
        if label(v) in ("conj", "xcomp"):
            return subject(tree[v - 1][1])
        if label(v) == "acl":
            return [tree[v - 1][1]], None
        if label(v) == "advcl":
            return subject(tree[v - 1][1])
        return [], None

    out = []
    for v in range(1, len(tree) + 1):
        for a in (k for k in kids[v] if label(k) == "appos" and not is_name(word(k))):          # "Runa Falk, the founder of Osprey Glass"
            for p in (k for k in kids[a] if label(k) == "nmod"):
                prep = " ".join(word(c) for c in kids[p] if label(c) == "case")
                out.append((word(v), f"is {noun(a, skip=(p,))} {prep}", noun(p)))
        if label(v) not in VERBISH or is_name(word(v)) and not any(label(k) == "cop" for k in kids[v]):
            continue
        subjects, neither = subject(v)
        link = [k for k in kids[v] if label(k) in ("aux", "aux:pass", "advmod", "compound:prt", "cop", "mark") and word(k) not in ("where",)]
        if label(v) == "xcomp":
            link.append(tree[v - 1][1])
        cop = any(label(k) == "cop" for k in kids[v])
        verb = " ".join(word(k).lower() if k == 1 else word(k) for k in sorted(link + ([] if cop else [v])))
        if label(v) in ("acl", "advcl") and not any(label(k) in ("aux", "aux:pass") for k in kids[v]):
            verb = "was " + verb
        if neither:
            verb = verb.replace("is ", "is not ", 1)
        ends = []
        objects = [k for k in kids[v] if label(k) == "obj" and word(k) not in ("which", "who")]
        moved = [tree[v - 1][1]] if any(label(k) == "obj" and word(k) in ("which", "who") for k in kids[v]) else []
        for o in objects + moved:
            ends.append((verb, noun(o)))
        for p in (k for k in kids[v] if label(k).startswith("obl")):
            prep = " ".join(word(c) for c in kids[p] if label(c) == "case")
            between = f" {noun(objects[0])}" if objects else ""
            ends.append((f"{verb}{between} {prep}", noun(p)))
        if cop:
            ends.append((f"{verb} " + " ".join(word(c) for c in kids[v] if label(c) == "case"), word(v)))
        for s in subjects:
            first = noun(s)
            out += [(first, b, c) for b, c in ends]
    return [t for t in out if all(t)]


def first_verb_rule(tree):
    """Everything before the first verb, the verb, everything after it."""
    kind = kinds(tree)
    if "verb" not in kind:
        return []
    i = kind.index("verb")
    return [(words(tree, 0, i), tree[i][0], words(tree, i + 1, len(tree)))] if 0 < i < len(tree) - 1 else []


def plain(triple):
    """Case, underscores and articles do not count."""
    return tuple(" ".join(w for w in part.replace("_", " ").lower().split() if w not in ("a", "an", "the")) for part in triple)


def by_facts(given, facts, forms=None):
    """right triples, given triples, facts found, facts. forms=1 accepts only the first form of each fact."""
    facts = [{plain(f) for f in fact[:forms]} for fact in facts]
    given = list(dict.fromkeys(plain(t) for t in given))
    return np.array([sum(any(t in f for f in facts) for t in given), len(given), sum(any(t in f for t in given) for f in facts), len(facts)])


def by_words(given, facts):
    """Shared words: each triple against the fact it shares most words with, whatever part they stand in."""
    bags = [set(" ".join(plain(fact[0])).split()) for fact in facts]
    given = [set(" ".join(plain(t)).split()) for t in dict.fromkeys(map(plain, given))]
    p = sum(max(len(g & b) / len(g) for b in bags) for g in given) if bags else 0
    r = sum(max((len(g & b) / len(b) for g in given), default=0) for b in bags)
    return np.array([p, len(given), r, len(bags)])


def f1(c):
    p, r = c[0] / c[1] if c[1] else 0, c[2] / c[3] if c[3] else 0
    return 2 * p * r / (p + r) if p + r else 0.0


RULES = {"split at the first verb": first_verb_rule, "verb phrase": verb_phrase_rule, "tree": tree_rule}

if __name__ == "__main__":
    scored = [n for n in N.load_notes() if n["id"][0] == "N"]
    saved = {}
    print(f"{len(scored)} sentences, {sum(len(n['open']) for n in scored)} facts")
    for which in ("tree", "second_tree"):
        notes = [dict(n, tree=n[which] or n["tree"]) for n in scored]
        print("\ntrees as drawn" if which == "tree" else "\nwith the second reading in five sentences")
        for name, rule in RULES.items():
            line = []
            for title, score in (("any form", by_facts), ("one form", lambda g, f: by_facts(g, f, 1)), ("shared words", by_words)):
                each = np.array([score(rule(n["tree"]), n["open"]) for n in notes], float)
                saved[f"{which}|{name}|{title}"] = each.tolist()
                c = each.sum(0)
                line.append(f"{title}: {c[0]:.4g}/{c[1]:.0f}, {c[2]:.4g}/{c[3]:.0f}, F1 {f1(c):.2f}")
            print(f"  {name:24}" + "   ".join(line))
    wrong = next(n for n in N.load_notes() if n["id"] == "N21")
    print("\nN21 with Braga joined to the wrong verb:", [t for t in tree_rule(wrong["wrong_tree"]) if t not in tree_rule(wrong["tree"])])
    print("\nN16:", *(f"\n  {name}: {rule(scored[15]['tree'])}" for name, rule in RULES.items()))
    RUNS.mkdir(parents=True, exist_ok=True)
    (RUNS / "open.json").write_text(json.dumps(saved))
