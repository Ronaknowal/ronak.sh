"""Find the fields of an invoice with a rule: label words, and the nearest value to the right or below.

    python rule.py              on the lesson's invoice (run invoices.py first)
"""
import json, re
from invoices import FIELDS, HEADINGS, LABELS

KIND = {"number": "code", "date": "date", "due": "date", "subtotal": "amount", "tax": "amount", "total": "amount"}
FORMS = {"amount": r"\d{1,3}(,\d{3})*\.\d\d|\d+\.\d\d", "date": r"\d{4}-\d\d-\d\d|\d\d[/.]\d\d[/.]\d{4}", "code": r"([A-Z]-)?\d{5}(/\d\d)?"}
# Every wording, longest first, so that "Due date" is not taken for "Date". Unwanted labels are listed too.
PHRASES = sorted([(p.lower().split(), name) for table in (LABELS, HEADINGS) for name, wordings in table.items() for p in wordings], key=lambda x: -len(x[0]))


def is_kind(text, kind):
    return re.fullmatch(FORMS[kind], text) is not None


def candidates(words, field):
    return [i for i, w in enumerate(words) if is_kind(w["text"], KIND[field])]


def find_labels(words):
    """[(name, box, index of last word)] for every label phrase; words must be in reading order."""
    text, taken, found = [w["text"].lower().rstrip(":") for w in words], set(), []
    for phrase, name in PHRASES:
        n = len(phrase)
        for i in range(len(words) - n + 1):
            part = range(i, i + n)
            close = all(words[j + 1]["box"][0] - words[j]["box"][2] < 1.0 * (words[j]["box"][3] - words[j]["box"][1]) for j in part[:-1])
            if text[i:i + n] == phrase and close and not taken & set(part):
                taken |= set(part)
                boxes = [words[j]["box"] for j in part]
                found.append((name, [min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[2] for b in boxes), max(b[3] for b in boxes)], i + n - 1))
    return found


def gaps(label, value):
    """Pixels across and down between two boxes; None if the value is to the left of or above the label."""
    if value[2] <= label[0] or value[3] <= label[1]:
        return None
    return max(0, value[0] - label[2]), max(0, value[1] - label[3])


def nearest(words, field, down=5, limit=500, own=False):
    """(charge, word index) of the cheapest candidate, or (None, None) if every charge is over the limit.

    own=True: a value that is cheaper for another label on the page belongs to that label and is passed over.
    """
    best, labels = (limit, None), find_labels(words)
    for i in candidates(words, field):
        cost = [(gap[0] + down * gap[1], name) for name, box, _ in labels if (gap := gaps(box, words[i]["box"]))]
        mine = min((c for c, name in cost if name == field), default=limit)
        if mine < best[0] and not (own and any(c < mine for c, _ in cost)):
            best = (mine, i)
    return best if best[1] is not None else (None, None)


def next_after(words, field, reach=99):
    """No boxes: the next candidate after the label in reading order, at most `reach` words on."""
    hits = [i for name, _, end in find_labels(words) if name == field for i in candidates(words, field) if 0 < i - end <= reach]
    return min(hits, default=None)


if __name__ == "__main__":
    page = json.load(open("invoice.json"))
    words = page["words"]
    print("field     charge  rule        own values  next after label  on the page")
    for f in FIELDS:
        charge, i = nearest(words, f)
        k, j = nearest(words, f, own=True)[1], next_after(words, f)
        print(f"{f:<9} {'-' if charge is None else charge:>6}  {words[i]['text'] if i is not None else '(empty)':<11} {words[k]['text'] if k is not None else '(empty)':<11} {words[j]['text'] if j is not None else '(empty)':<17} {page['record'][f] or '(empty)'}")
    box = next(b for name, b, _ in find_labels(words) if name == "total")
    print("\nlabel Total", box)
    for w in words:
        gap = gaps(box, w["box"]) if is_kind(w["text"], "amount") else None
        if gap:
            print(f"  {w['text']:>7} {w['box']}  {gap[0]} across + 5 x {gap[1]} down = {gap[0] + 5 * gap[1]}")
