"""What a layout model gets for one word: a scaled box, a sum of six vectors, and distances to other words.

    python embed.py             on the lesson's invoice (run invoices.py first)
"""
import json
from invoices import H, W


def scale(box, width=W, height=H):
    """Page pixels -> whole numbers from 0 to 1000, cut down, never rounded up."""
    return [v * 1000 // size for v, size in zip(box, (width, height, width, height))]


# Tiny tables with vectors of three numbers, made up for this example. A model learns them.
X_EDGE = {854: (1, 1, 0), 927: (0, -1, 1)}       # one table for the left and the right edge
Y_EDGE = {407: (0, 2, 1), 417: (1, 0, 0)}        # one table for the upper and the lower edge

if __name__ == "__main__":
    words = json.load(open("invoice.json"))["words"]
    box = {w["text"]: w["box"] for w in words}
    x1, y1, x2, y2 = scale(box["134.75"])
    print("134.75 in pixels", box["134.75"], " scaled", [x1, y1, x2, y2])
    parts = {"word": (1, 0, 2), "place": (0, 1, 0), "x1": X_EDGE[x1], "y1": Y_EDGE[y1], "x2": X_EDGE[x2], "y2": Y_EDGE[y2]}
    for name, vector in parts.items():
        print(f"  {name:<6}{vector}")
    print("  sum   ", tuple(map(sum, zip(*parts.values()))), "\n")
    label = next(w["box"] for w in words if w["text"] == "Total")
    for move in ((0, 0), (-600, 300)):
        shift = lambda b: scale([b[0] + move[0], b[1] + move[1], b[2] + move[0], b[3] + move[1]])
        a = shift(label)
        print("totals block where it is" if move == (0, 0) else "totals block moved 600 left and 300 down")
        for text in ("134.75", "45.25", "180.00"):
            b = shift(box[text])
            print(f"  {text:>6} at {b}   from Total: {b[0] - a[0]:+} across, {b[3] - a[3]:+} down")
