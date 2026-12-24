"""Who spoke when in generated conversations: pieces, vectors, average linkage, and one cut.

python diarize.py --set development    chooses the cuts and the speech detector, writes cuts.json
python diarize.py --set test           scores 36 new conversations, writes diarize_recordings.csv
python diarize.py --again              recomputes the test tables from that file
"""
import argparse
import csv
import json
from pathlib import Path
import numpy as np
from der import score

HERE = Path(__file__).parent
PIECE, STEP, SHORTEST = 150, 75, 30                    # frames of 10 ms
GRID = np.round(np.arange(.05, 1.2001, .025), 3)
PARTS = ("missed", "false", "confused", "speech")


def average_linkage(distance):
    """Join the two closest groups again and again. Returns [(height, group, group)]."""
    d = np.array(distance, float)
    groups, joins = {i: [i] for i in range(len(d))}, []
    np.fill_diagonal(d, np.inf)
    while len(groups) > 1:
        i, j = divmod(int(d.argmin()), len(d))
        i, j = min(i, j), max(i, j)
        joins.append((float(d[i, j]), groups[i], groups[j]))
        a, b = len(groups[i]), len(groups[j])
        new = (a * d[i] + b * d[j]) / (a + b)          # mean over all pairs of members
        d[i], d[:, i] = new, new
        d[i, i], d[j], d[:, j] = np.inf, np.inf, np.inf
        groups[i] = groups[i] + groups.pop(j)
    return joins


def cut_tree(joins, size, height=None, count=None):
    """Keep the joins below `height`, or as many as leave `count` groups."""
    label = np.arange(size)
    for k, (h, a, b) in enumerate(joins):
        if (h > height) if count is None else (size - k <= count):
            break
        label[b] = label[a[0]]
    return np.unique(label, return_inverse=True)[1]


def spans(on):
    return np.flatnonzero(np.diff(np.r_[0, on.astype(int), 0])).reshape(-1, 2)


def true_speech(truth, frames):
    on = np.zeros(frames, bool)
    for a, b, _ in truth:
        on[round(a * 100):round(b * 100)] = True
    return on


def detect_speech(table, height, fill):
    """Frames louder than a point between quiet and loud; pauses up to `fill` frames are closed."""
    energy = np.convolve(np.log(np.exp(table).mean(1)), np.ones(5) / 5, "same")
    quiet, loud = np.percentile(energy, (5, 90))
    on = energy > quiet + height * (loud - quiet)
    for a, b in spans(~on):
        if b - a <= fill and a > 0 and b < len(on):
            on[a:b] = True
    for a, b in spans(on):
        if b - a < 20:
            on[a:b] = False
    return on


def pieces(on):
    """(start, end, span) of every piece. The last piece of a span ends with it."""
    out = []
    for k, (a, b) in enumerate(spans(on)):
        if b - a < SHORTEST:
            continue
        starts = list(range(a, max(a + 1, b - PIECE + 1), STEP))
        if starts[-1] + PIECE < b:
            starts.append(b - PIECE)
        out += [(s, min(s + PIECE, b), k) for s in starts]
    return out


def embed(method, table, cut):
    sizes = np.array([b - a for a, b, _ in cut])
    out = [None] * len(cut)
    for n in np.unique(sizes):
        rows = np.flatnonzero(sizes == n)
        for i, v in zip(rows, method(np.stack([table[cut[i][0]:cut[i][1]] for i in rows]))):
            out[i] = v
    return np.stack(out)


def write_out(on, cut, label):
    """Every speech frame takes the label of the nearest piece in its own span."""
    frame = np.full(len(on), -1)
    centre, home = np.array([(a + b) / 2 for a, b, _ in cut]), np.array([k for *_, k in cut])
    for k, (a, b) in enumerate(spans(on)):
        mine = np.flatnonzero(home == k)
        if len(mine):
            near = np.abs(np.arange(a, b)[:, None] + .5 - centre[mine]).argmin(1)
            frame[a:b] = label[mine][near]
    return frame


def stretches(frame):
    out = []
    for v in range(frame.max() + 1):
        out += [(a / 100, b / 100, int(v)) for a, b in spans(frame == v)]
    return out


class Talk:
    """One recording with one vector for every piece and the finished tree."""
    def __init__(self, method, table, on):
        self.on, self.cut = on, pieces(on)
        self.vectors = embed(method, table, self.cut)
        self.joins = average_linkage(1 - self.vectors @ self.vectors.T)

    def label(self, **how):
        return cut_tree(self.joins, len(self.cut), **how)

    def output(self, **how):
        return stretches(write_out(self.on, self.cut, self.label(**how)))

    def with_second_voice(self, truth, **how):
        """Uses the answer: where two people speak, add the group with the second-nearest centre."""
        label = self.label(**how)
        out = stretches(write_out(self.on, self.cut, label))
        if label.max() == 0:
            return out
        middle = np.stack([self.vectors[label == g].mean(0) for g in range(label.max() + 1)])
        near = self.vectors @ (middle / np.linalg.norm(middle, axis=1, keepdims=True)).T
        near[np.arange(len(label)), label] = -np.inf
        second = write_out(self.on, self.cut, near.argmax(1))
        count = np.zeros(len(self.on), int)
        for a, b, _ in truth:
            count[round(a * 100):round(b * 100)] += 1
        return out + stretches(np.where(count > 1, second, -1))


def rate(rows):
    total = np.sum([[r[p] for p in PARTS] for r in rows], 0)
    return total[:3].sum() / total[3]


def development():
    from vectors import recording
    from verify import methods
    settings = json.loads((HERE / "settings.json").read_text())
    data = [recording(7401, q) for q in range(24)]
    talk = np.array([[sum(true_speech(t, len(x))), sum(round((b - a) * 100) for a, b, _ in t)] for x, t in data])
    print(f"Development: {len(data)} generated conversations, overlap {100 * (talk[:, 1] - talk[:, 0]).sum() / talk[:, 0].sum():.1f}% of speech")
    best = min((sum(int((detect_speech(x, h, f) != true_speech(t, len(x))).sum()) for x, t in data), h, f)
               for h in (.05, .1, .2, .3, .4, .5) for f in (10, 20, 30, 50, 80))
    print(f"Speech detector: height {best[1]}, pauses closed up to {best[2] * 10} ms; wrong frames {100 * best[0] / talk[:, 0].sum():.1f}% of speech")
    cuts = dict(detector=[best[1], best[2]], cut={}, curve={})
    print("method        best cut   DER there   one step lower / higher   voices found (true mean", f"{np.mean([len({k for *_, k in t}) for _, t in data]):.1f})")
    for name, method in methods(settings).items():
        talks = [Talk(method, x, true_speech(t, len(x))) for x, t in data]
        curve = [rate([score(t, k.output(height=c)) for k, (_, t) in zip(talks, data)]) for c in GRID]
        i = int(np.argmin(curve))
        cuts["cut"][name], cuts["curve"][name] = float(GRID[i]), [round(float(c), 4) for c in curve]
        side = [f"{100 * curve[j]:.1f}%" if 0 <= j < len(GRID) else "edge" for j in (i - 1, i + 1)]
        found = np.mean([k.label(height=GRID[i]).max() + 1 for k in talks])
        print(f"{name:12s} {GRID[i]:8.3f} {100 * curve[i]:10.1f}%   {side[0]:>8s} / {side[1]:8s} {found:15.1f}", flush=True)
    (HERE / "cuts.json").write_text(json.dumps(cuts) + "\n")


def test():
    from vectors import recording
    from verify import methods
    settings, cuts = (json.loads((HERE / f).read_text()) for f in ("settings.json", "cuts.json"))
    rows = []
    def keep(name, arm, q, truth, output, found=""):
        for tolerance in (0, .25):
            s = score(truth, output, tolerance)
            rows.append(dict(method=name, arm=arm, tolerance=tolerance, recording=q, voices=2 + q % 3, found=found,
                             **{p: round(s[p], 4) for p in PARTS}, jer=round(s["jer"], 4)))
    data = [recording(7501, q) for q in range(36)]
    for q, (table, truth) in enumerate(data):
        on = true_speech(truth, len(table))
        s = spans(on)
        for rule, label in (("one voice", np.zeros(len(s), int)), ("a new voice after every pause", np.arange(len(s))),
                            ("two voices in turn", np.arange(len(s)) % 2)):
            keep("rule", rule, q, truth, [(a / 100, b / 100, int(k)) for (a, b), k in zip(s, label)])
    for name, method in methods(settings).items():
        for q, (table, truth) in enumerate(data):
            n, cut = 2 + q % 3, cuts["cut"][name]
            known = Talk(method, table, true_speech(truth, len(table)))
            own = Talk(method, table, detect_speech(table, *cuts["detector"]))
            keep(name, "count unknown", q, truth, known.output(height=cut), known.label(height=cut).max() + 1)
            keep(name, "count given", q, truth, known.output(count=n), n)
            reused = 1 - settings["thresholds"][name]["equal"]
            keep(name, "threshold reused", q, truth, known.output(height=reused), known.label(height=reused).max() + 1)
            keep(name, "own detector", q, truth, own.output(height=cut), own.label(height=cut).max() + 1)
            keep(name, "own detector, count given", q, truth, own.output(count=n), n)
            keep(name, "count given, second voice from the answer", q, truth, known.with_second_voice(truth, count=n), n)
    with open(HERE / "diarize_recordings.csv", "w", newline="") as f:
        w = csv.DictWriter(f, rows[0].keys())
        w.writeheader()
        w.writerows(rows)


def report():
    rows = list(csv.DictReader(open(HERE / "diarize_recordings.csv")))
    for r in rows:
        r.update({k: float(r[k]) for k in PARTS + ("jer", "tolerance")}, recording=int(r["recording"]), voices=int(r["voices"]))
    def pick(name, arm, tolerance=0):
        return sorted((r for r in rows if r["method"] == name and r["arm"] == arm and r["tolerance"] == tolerance), key=lambda r: r["recording"])
    print("Generated voices with fixed settings: these rates say nothing about real people.")
    print("36 test conversations of 60 s. Shares of speaker time; overlap counted.\n")
    print(f"{'':55s}missed  false  confused   DER   with 0.25 s tolerance   JER")
    arms = {}
    for r in rows:
        arms.setdefault(r["arm"], {})[r["method"]] = True
    for arm, names in arms.items():
        for name in names:
            x = pick(name, arm)
            t = np.sum([[r[p] for p in PARTS] for r in x], 0)
            print(f"{name + ', ' + arm:55s}{100 * t[0] / t[3]:5.1f}% {100 * t[1] / t[3]:5.1f}% {100 * t[2] / t[3]:7.1f}% {100 * rate(x):6.1f}% {100 * rate(pick(name, arm, .25)):14.1f}% {100 * np.mean([r['jer'] for r in x]):15.1f}%")
    print("\nCount unknown, by number of voices     2       3       4     right count")
    for name in ("plain", "LDA", "network 0", "network 1", "network 2"):
        x = pick(name, "count unknown")
        print(f"{name:34s}", *(f"{100 * rate([r for r in x if r['voices'] == v]):6.1f}%" for v in (2, 3, 4)), f"{sum(int(r['found']) == r['voices'] for r in x):7d} of 36")
    for name in ("LDA", "network 0"):
        x = sorted(pick(name, "count unknown"), key=lambda r: -(r["missed"] + r["false"] + r["confused"]) / r["speech"])
        wrong = np.array([r["missed"] + r["false"] + r["confused"] for r in x])
        print(f"\n{name}, count unknown: the six worst recordings hold {100 * wrong[:6].sum() / wrong.sum():.0f}% of the wrong time; middle recording {100 * np.median([w / r['speech'] for w, r in zip(wrong, x)]):.1f}%")
        print("  recording: DER, voices found of true: " + "; ".join(f"{r['recording']}: {100 * w / r['speech']:.0f}%, {r['found']} of {r['voices']}" for r, w in zip(x[:6], wrong)))
    rng, draws = np.random.default_rng(0), []
    table = {n: np.array([[r["missed"] + r["false"] + r["confused"], r["speech"]] for r in pick(n, "count unknown")]) for n in ("LDA", "network 0", "network 1", "network 2")}
    for _ in range(1000):
        i = np.concatenate([rng.choice(np.arange(v, 36, 3), 12) for v in range(3)])
        e = {n: x[i, 0].sum() / x[i, 1].sum() for n, x in table.items()}
        net = np.mean([e[f"network {k}"] for k in range(3)])
        draws.append((e["LDA"], net, net - e["LDA"]))
    low, high = np.percentile(draws, (2.5, 97.5), axis=0) * 100
    print("\n95% intervals, count unknown, 1,000 draws of recordings within 2, 3 and 4 voices, in points")
    for k, title in enumerate(("LDA", "network, mean of three", "network minus LDA")):
        print(f"{title:24s} {low[k]:5.1f} to {high[k]:5.1f}")


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--set", choices=("development", "test"))
    p.add_argument("--again", action="store_true")
    a = p.parse_args()
    if a.set == "development":
        development()
    elif a.set == "test":
        test()
        report()
    elif a.again:
        report()
    else:
        p.error("choose --set development, --set test or --again")
