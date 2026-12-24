"""A hand-made rival: find the relation between two names with cue words.

The words come from the training wordings in wordings.txt, plus other forms
of the same words and a few close synonyms.

HISTORY (precision / recall / F1 over the relations)
Version 1, from the training wordings:
    training     0.991 / 1.000 / 0.996   (208 sentences)
    development  0.857 / 0.429 / 0.571   (52 sentences)
Version 2, the only change after looking at the development mistakes:
    training     0.991 / 1.000 / 0.996
    development  1.000 / 0.786 / 0.880
  - new cues: parted ways, handed in notice, post of, formed, has lived,
    relocated, calls home, rents a room, owner of
  - "in the hands of" now marks the second company as the buyer
  - "from" cancels "acquired" only between the two names (A bought chairs
    from B), no longer anywhere in the sentence
  - "old" cancels "based_in" (its old headquarters)
The version 2 development score is flattered: the new words were taken from
those same sentences. Six development wordings are still missed on purpose.
The writer read the whole file, development lines included, before version 1,
and kept development-only wordings out of that version.
"""
import re
import sys

# The types each relation joins: (first member, second member).
TYPES = {
    "left": ("person", "company"),
    "works_for": ("person", "company"),
    "founded": ("person", "company"),
    "born_in": ("person", "city"),
    "lives_in": ("person", "city"),
    "acquired": ("company", "company"),
    "based_in": ("company", "city"),
}

# Relations are tried in this order and the first one with a cue wins. "left"
# comes before "works_for" because "quit a job at" also contains "job at".
CUES = {
    "left": [
        "left", "leaves", "resigned", "resigns", "dismissed", "fired", "sacked",
        "used to work", "worked at", "worked for", "former", "formerly",
        "quit", "quits", "said goodbye", "retired", "walked out", "no longer",
        "has lost", "gave up the job", "laid off", "last working day",
        "had to go", "stepped down", "parted ways", "handed in notice"],
    "works_for": [
        "works for", "works at", "work for", "working for", "joined", "joins",
        "hired", "hires", "employed by", "employs", "employee", "job at",
        "staff of", "payroll", "started work", "leads a team", "its new",
        "earns a living", "contract with", "accountant", "engineer",
        "receptionist", "nurse", "post of"],
    "founded": [
        "founded", "co-founded", "founder", "founders", "co-founder", "started",
        "set up", "established", "created", "launched", "into being",
        "registered", "off the ground", "formed"],
    "born_in": [
        "born", "birthplace", "birth", "native of", "came into the world",
        "light of day", "midwife"],
    "lives_in": [
        "lives", "living in", "moved to", "moved into", "moved in", "flat",
        "home to", "permanent home", "home address", "settled", "resident",
        "resides", "house in", "shares a small house", "next door",
        "has lived", "relocated", "calls home", "rents a room"],
    "acquired": [
        "acquired", "acquires", "bought", "buys", "purchase", "purchased",
        "taken over", "took over", "takes over", "takeover", "swallowed",
        "was sold to", "owns all", "snapped up", "became part of",
        "control of", "absorbed", "owner of"],
    "based_in": [
        "based in", "head office", "main office", "headquarters",
        "headquartered", "run from", "seat of"],
}

# Words that cancel every cue: the thing is denied, planned or only wished for.
STOP = [
    "not", "denied", "tried", "plans to", "wants to", "would", "in talks",
    "thinking of", "looking for", "possible", "rejected", "refused", "if",
    "applied for", "turned down", "offered", "asked"]

# Words that cancel the cues of one relation: the cue has another meaning.
STOP_FOR = {
    "left": ["left a", "left an", "left the"],
    "founded": ["how", "same year"],
    "born_in": ["children born", "births", "already", "met a midwife"],
    "acquired": ["bought a", "bought an", "acquired a", "took over the"],
    "based_in": ["away from", "police", "old"],
}

# Between the names of two companies, these say that the SECOND one is the buyer.
PASSIVE = ["by", "sold to", "became part of", "in the hands of"]


def has(words, text):
    """Is one of the words or phrases in the text, as whole words?"""
    return any(re.search(r"\b" + re.escape(w) + r"\b", text) for w in words)


def relation(text, a, b, type_a, type_b):
    """Return the relation between the names at spans a and b, or None.

    When the types differ they show who is who, so a and b may come in either
    order. For two companies the answer "acquired" means: a acquired b. If the
    sentence says that b acquired a, the answer for (a, b) is None.
    """
    first, second = sorted([a, b])
    before, between, after = (
        text[:first[0]], text[first[1]:second[0]], text[second[1]:])
    # Names are replaced by "_", so that a name can never be a cue.
    words = (before + " _ " + between + " _ " + after).lower()
    if has(STOP, words):
        return None
    for name, cues in CUES.items():
        if TYPES[name] not in [(type_a, type_b), (type_b, type_a)]:
            continue
        if not has(cues, words) or has(STOP_FOR.get(name, []), words):
            continue
        if type_a == type_b:
            if has(["from"], between.lower()):   # A bought chairs from B
                continue
            buyer = second if has(PASSIVE, between.lower()) else first
            if tuple(buyer) != tuple(a):
                continue
        return name
    return None


# ---------------------------------------------------------------- measuring

NAMES = {"person": "Mira Holt", "company": "Veldora", "city": "Ostrel"}
OTHERS = {"{P}": "Jon Abek", "{C}": "Quillmark", "{L}": "Tarnby"}


def read_wordings(path):
    """Yield (part, right relation or None, type of A, type of B, wording)."""
    lists = []
    for line in open(path, encoding="utf-8"):
        line = line.strip()
        if line.startswith("=="):
            cell, type_a, type_b = line[2:].split()
            lists.append((cell, type_a, type_b, []))
        elif line and not line.startswith("#"):
            lists[-1][3].append(line.split(" ; ")[-1])
    for cell, type_a, type_b, wordings in lists:
        for i, wording in enumerate(wordings):
            part = "training" if i < (24 if cell == "none" else 16) else "development"
            yield part, None if cell == "none" else cell, type_a, type_b, wording


def fill(wording, type_a, type_b):
    """Put invented names in the wording; return the text and both spans."""
    for hole, name in OTHERS.items():
        wording = wording.replace(hole, name)
    names = {"{A}": NAMES[type_a],
             "{B}": "Brimstead" if type_a == type_b else NAMES[type_b]}
    text, spans = "", {}
    for piece in re.split(r"(\{[AB]\})", wording):
        if piece in names:
            spans[piece] = (len(text), len(text) + len(names[piece]))
        text += names.get(piece, piece)
    return text, spans["{A}"], spans["{B}"]


def main(path, show):
    examples = list(read_wordings(path))
    for part in ("training", "development"):
        sentences = right = given = stated = 0
        for this_part, gold, type_a, type_b, wording in examples:
            if this_part != part:
                continue
            text, a, b = fill(wording, type_a, type_b)
            found = relation(text, a, b, type_a, type_b)
            answer = found
            if found is None and type_a == type_b:   # ask the other way round
                found = relation(text, b, a, type_b, type_a)
                answer = found and found + " (wrong way round)"
            sentences += 1
            stated += gold is not None
            given += answer is not None
            right += answer is not None and answer == gold
            if show and answer != gold:
                print(f"  {part}: right {gold}, answered {answer}: {text}")
        precision, recall = right / max(given, 1), right / stated
        f1 = 2 * right / (given + stated)
        print(f"{part}: {sentences} sentences, {stated} with a relation, "
              f"{given} answers, {right} right | "
              f"precision {precision:.3f}  recall {recall:.3f}  F1 {f1:.3f}")


if __name__ == "__main__":
    # python cue_words.py path/to/wordings.txt [show]
    main(sys.argv[1] if len(sys.argv) > 1 else "wordings.txt", "show" in sys.argv)
