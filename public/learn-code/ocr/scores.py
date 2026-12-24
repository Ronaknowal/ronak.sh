"""Character and word error rate, and one score for finding and reading together."""
import json, os, re, unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))


def tidy(text, case=True, marks=True):
    """The normalisation. NFC joins accents to letters; any run of white space becomes one space."""
    text = re.sub(r"\s+", " ", unicodedata.normalize("NFC", text)).strip()
    if not case:
        text = text.casefold()
    if not marks:
        text = re.sub(r"\s+", " ", re.sub(r"[^\w\s]", "", text)).strip()
    return text


def edits(truth, read):
    """(wrong, missing, extra) of one cheapest way to turn the read sequence into the true one."""
    cost = [[(i + j, 0, i, j) for j in range(len(read) + 1)] for i in range(len(truth) + 1)]
    for i, a in enumerate(truth, 1):
        for j, b in enumerate(read, 1):
            (n, w, m, e), (n1, w1, m1, e1), (n2, w2, m2, e2) = cost[i - 1][j - 1], cost[i - 1][j], cost[i][j - 1]
            cost[i][j] = min((n + (a != b), w + (a != b), m, e), (n1 + 1, w1, m1 + 1, e1), (n2 + 1, w2, m2, e2 + 1))
    return cost[-1][-1][1:]


def cer(truth, read, **how):
    """Edits and number of true characters."""
    truth, read = tidy(truth, **how), tidy(read, **how)
    return sum(edits(truth, read)), len(truth)


def wer(truth, read, **how):
    truth, read = tidy(truth, **how).split(), tidy(read, **how).split()
    return sum(edits(truth, read)), len(truth)


def overlap(a, b):
    """Shared area over joint area of two boxes [x1, y1, x2, y2]."""
    w, h = min(a[2], b[2]) - max(a[0], b[0]), min(a[3], b[3]) - max(a[1], b[1])
    shared = max(0, w) * max(0, h)
    return shared / ((a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - shared)


def found_and_read(truth, read, limit=0.5):
    """This lesson's rule: pair boxes one to one, best overlap first, above the limit; then the texts
    must be equal after tidy(). Returns (found, found and read, precision, recall)."""
    pairs = sorted(((overlap(t["box"], r["box"]), i, j) for i, t in enumerate(truth) for j, r in enumerate(read)), reverse=True)
    used_t, used_r, right = set(), set(), 0
    for o, i, j in pairs:
        if o > limit and i not in used_t and j not in used_r:
            used_t.add(i); used_r.add(j)
            right += tidy(truth[i]["text"]) == tidy(read[j]["text"])
    return len(used_t), right, right / max(1, len(read)), right / max(1, len(truth))


if __name__ == "__main__":
    print("true text                 text read                  wrong missing extra   CER            WER")
    for truth, read in [("Total 408.50", "Total 403.50"), ("Total 408.50", "Tota1 4O8,50"), ("14", "l4 kg net"),
                        ("Kole Marsh owes 14.20", "kale Marsh owes 142.0")]:
        (a, b), (c, d) = cer(truth, read), wer(truth, read)
        w, m, e = edits(truth, read)
        print(f"{truth:25} {read:25} {w:5} {m:7} {e:5}   {a}/{b} = {100 * a / b:4.0f}%  {c}/{d} = {100 * c / d:4.0f}%")

    truth, read = "Bring a tin.  Dry the SEED first", "bring a tin dry the seed first"
    print("\none reading, three normalisations:", repr(read))
    for label, how in [("spaces and accents only", {}), ("and case ignored", {"case": False}), ("and punctuation dropped", {"case": False, "marks": False})]:
        a, b = cer(truth, read, **how)
        print(f"  {label:24} {a}/{b}")

    rows = [("No", "Mo"), ("Rows of beans need forty centimetres", "Rows of beans need forty centimetres")]
    counts = [cer(*row) for row in rows]
    print("\ntwo lines, pooled:", f"{sum(a for a, _ in counts)}/{sum(b for _, b in counts)}", " mean of the two rates:", sum(a / b for a, b in counts) / 2)

    notice = json.load(open(os.path.join(HERE, "notice.json")))["lines"]
    truth = [line for line in notice if line["block"] == "right"]
    read = [dict(line) for line in truth[:4]]                        # the last line was not found
    read[3]["text"] = read[3]["text"].replace("408.50", "403.50")    # one digit wrong
    x1, y1, x2, y2 = read[1]["box"]
    read[1]["box"] = [x1, y1, x1 + 0.45 * (x2 - x1), y2]             # one box covers less than half of its line
    found, right, precision, recall = found_and_read(truth, read)
    print(f"\nright-hand column: {len(truth)} lines, {len(read)} reported, {found} found, {right} found and read"
          f"\n  precision {precision:.2f}  recall {recall:.2f}")
