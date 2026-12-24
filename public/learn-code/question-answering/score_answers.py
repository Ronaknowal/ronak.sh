"""Exact match and token F1, written out, then tried on cases where they mislead."""
import collections
import re
import string

from archive import ANSWERABLE, PASSAGES, find, text


def normalise(s):
    s = "".join(c for c in s.lower() if c not in string.punctuation)
    return " ".join(re.sub(r"\b(a|an|the)\b", " ", s).split())


def exact(given, accepted):
    return int(any(normalise(given) == normalise(a) for a in accepted))


def token_f1(given, accepted):
    def one(a):
        g, t = normalise(given).split(), normalise(a).split()
        if not g or not t:  # an empty answer is right only against an empty answer
            return float(g == t)
        shared = sum((collections.Counter(g) & collections.Counter(t)).values())
        if not shared:
            return 0.0
        p, r = shared / len(g), shared / len(t)
        return 2 * p * r / (p + r)
    return max(one(a) for a in accepted)


def main():
    print("1. The contract: text[start:end] must give the answer back")
    checked = 0
    for name, question, answers in ANSWERABLE:
        for a in answers:
            start, end = find(a, text(name))
            assert text(name)[start:end] == a
            checked += 1
    print(f"   {checked} accepted answers checked in {len(PASSAGES)} passages")
    start, end = find("Ada Morcom", text("lighthouse"))
    print(f"   'Ada Morcom' in the lighthouse passage: start {start}, end {end}")
    broken = text("lighthouse").replace("Tern Point", "Tern  Point", 1)
    print(f"   after one extra space earlier in the text, the same offsets give {broken[start:end]!r}")

    print("\n2. What each score notices")
    print(f"   {'accepted':<29}{'given':<29}{'EM':>3}{'F1':>7}")
    for accepted, given in [
        ("the Pellow Company", "Pellow Company"),
        ("Tomas Birk", "the architect Tomas Birk"),
        ("31 metres", "it is 31 metres tall"),
        ("31 metres", "about 100 feet"),
        ("nineteen years", "19 years"),
        ("nineteen years", "ninety years"),
        ("paid by the council", "not paid by the council"),
        ("Peter Lisle and Noor Haddad", "Noor Haddad and Peter Lisle"),
        ("", ""),
        ("", "Lydford"),
    ]:
        print(f"   {accepted or '(no answer)':<29}{given or '(no answer)':<29}{exact(given, [accepted]):>3}{token_f1(given, [accepted]):>7.2f}")


if __name__ == "__main__":
    main()
