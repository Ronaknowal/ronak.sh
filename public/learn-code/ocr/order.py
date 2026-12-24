"""Put the lines of a page in reading order, and measure what a wrong order costs."""
import json, os
from collections import Counter
from scores import cer, tidy, wer

HERE = os.path.dirname(os.path.abspath(__file__))


def across(lines):
    """Rows from top to bottom, each from left to right, straight over any column."""
    rows = []
    for line in sorted(lines, key=lambda l: l["box"][1] + l["box"][3]):
        middle = (line["box"][1] + line["box"][3]) / 2
        if rows and middle < rows[-1][0]["box"][3]:
            rows[-1].append(line)
        else:
            rows.append([line])
    return [line for row in rows for line in sorted(row, key=lambda l: l["box"][0])]


def widest_gap(spans):
    """The widest empty stretch between spans on one axis: (width, middle)."""
    spans = sorted(spans)
    best, end = (0, None), spans[0][1]
    for start, stop in spans[1:]:
        if start - end > best[0]:
            best = (start - end, (start + end) / 2)
        end = max(end, stop)
    return best


def xy_cut(lines, between_columns, between_blocks):
    """Cut the page at its widest empty strip, then each part again, until no strip is wide enough."""
    if len(lines) < 2:
        return lines
    (wide, x), (high, y) = (widest_gap([(l["box"][k], l["box"][k + 2]) for l in lines]) for k in (0, 1))
    if wide >= between_columns and (high < between_blocks or wide >= high):
        parts = [l for l in lines if l["box"][2] <= x], [l for l in lines if l["box"][0] >= x]
    elif high >= between_blocks:
        parts = [l for l in lines if l["box"][3] <= y], [l for l in lines if l["box"][1] >= y]
    else:
        return across(lines)
    return [line for part in parts for line in xy_cut(part, between_columns, between_blocks)]


def with_table(lines, between_columns, between_blocks, box):
    """The same cut, but a region known to be a table stays whole and is read row by row."""
    inside = [l for l in lines if box[0] <= l["box"][0] and l["box"][2] <= box[2] and box[1] <= l["box"][1] and l["box"][3] <= box[3]]
    whole = {"box": box, "inside": across(inside)}
    order = xy_cut([l for l in lines if l not in inside] + [whole], between_columns, between_blocks)
    return [line for item in order for line in item.get("inside", [item])]


def neighbours_kept(truth, order):
    """How many lines are still followed by the line that should follow them."""
    place = [truth.index(line) for line in order]
    return sum(b == a + 1 for a, b in zip(place, place[1:]))


def report(name, truth, order):
    a, b = " ".join(l["text"] for l in truth), " ".join(l["text"] for l in order)
    (n, length), (w, words) = cer(a, b), wer(a, b)
    lost = sum((Counter(tidy(a).split()) - Counter(tidy(b).split())).values())
    print(f"{name:36} CER {n:3}/{length} = {100 * n / length:4.1f}%  WER {w:2}/{words}  words lost {lost}  neighbours kept {neighbours_kept(truth, order):2}/{len(truth) - 1}")


if __name__ == "__main__":
    page = json.load(open(os.path.join(HERE, "notice.json")))
    lines = page["lines"]                            # true text and boxes, listed in reading order
    print("every letter is right in all of these; only the order changes")
    report("straight across", lines, across(lines))
    report("XY-cut, columns 30, blocks 30 px", lines, xy_cut(lines, 30, 30))
    report("XY-cut, columns 150, blocks 30 px", lines, xy_cut(lines, 150, 30))
    truth = " ".join(l["text"] for l in lines)
    pairs = [(g, h) for g in range(10, 410, 10) for h in range(6, 120, 4)]
    orders = {" ".join(l["text"] for l in xy_cut(lines, g, h)) for g, h in pairs}
    print(f"{len(pairs)} pairs of gaps give {len(orders)} different orders; the best costs {min(cer(truth, o)[0] for o in orders)} edits")
    table = [l["box"] for l in lines if l["block"] == "table"]
    box = [min(b[0] for b in table), min(b[1] for b in table), max(b[2] for b in table), max(b[3] for b in table)]
    report("table marked first, then 30 and 30", lines, with_table(lines, 30, 30, box))
