"""Tables from the saved answers of the six networks, beside rules that need no network.

python -B read_answers.py [FOLDER]     (about 10 seconds; needs NumPy; FOLDER defaults to ./answers)
"""
import json, os, sys
os.environ.setdefault("OMP_NUM_THREADS", "1")
import numpy as np
import harbour as hb

HERE = os.path.dirname(os.path.abspath(__file__))
FOLDER = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "answers")
PLAN = json.load(open(os.path.join(HERE, "plan.json"), encoding="utf8"))
RUNS = {(arm, seed): np.load(os.path.join(FOLDER, f"{arm}-{seed}.npz")) for arm in PLAN["arms"] for seed in PLAN["seeds"]
        if os.path.exists(os.path.join(FOLDER, f"{arm}-{seed}.npz"))}
rng = np.random.default_rng(5)
RESAMPLE = rng.integers(12, size=(10000, 12))
pct = lambda x: "    -" if np.isnan(x) else f"{100 * x:5.1f}"


def triples(asked):
    """Number of the test triple of each item: the unit of every interval."""
    return np.array([hb.TEST.index(tuple(int(v) for v in a[:3])) for a in asked])


def interval(good, unit, among=None):
    """95% range over new draws of the 12 triples; `among` limits the share to some items."""
    among = np.ones(len(good), bool) if among is None else among
    top, below = (np.bincount(unit, weights=w, minlength=12) for w in (good & among, among))
    if not among.any():
        return "-"
    share = top[RESAMPLE].sum(1) / np.maximum(1, below[RESAMPLE].sum(1))
    low, high = np.percentile(share, [2.5, 97.5])
    return f"[{100 * low:.0f}, {100 * high:.0f}]"


def judge(asked, found, water=2):
    """found: details read from each answer. Returns readable, the part that the words carry, level, all four."""
    readable = found[:, 0] >= 0
    said = readable & (found[:, :3] == asked[:, :3]).all(1)
    half = readable & (found[:, 3] // 2 == asked[:, 3] // 2)
    level = readable & (found[:, 3] == asked[:, 3])
    return {"readable": readable, "gate": readable & (found[:, 0] == asked[:, 0]), "state": readable & (found[:, 1] == asked[:, 1]),
            "ships": readable & (found[:, 2] == asked[:, 2]), "low/high": half, "said": said & half, "level": level, "all": said & level}


def line(name, asked, found):
    j, unit = judge(asked, found), triples(asked)
    share = (j["level"] & j["low/high"]).sum() / max(1, j["low/high"].sum()) if j["low/high"].any() else np.nan
    print(f"{name:<42}{pct(j['readable'].mean())}   {pct(j['said'].mean())}       {pct(share)}     {pct(j['all'].mean())} {interval(j['all'], unit)}")


HEAD = f"{'':<42}readable  words' part  level*   all four [95%]"

# --- rules without a network, on the same drawn boards
draw = np.random.default_rng(PLAN["test_seed"])
ASKED = np.array([n for n in hb.notices(hb.TEST) for _ in range(PLAN["forms_per_notice"])])
_ = [hb.write_words(n, draw) for n in ASKED]
BOARDS = [hb.draw_board(n, draw) for n in ASKED]


def told(direct_pairs):
    """Read the details, write a call. Words-and-horn pairs tell which two lengths are low; without more, a coin decides.
    One direct pair settles each half."""
    coin = np.random.default_rng(7)
    lengths = {0: sorted(hb.LAST[:2]), 1: sorted(hb.LAST[2:])}
    known = {n[3]: hb.LAST[n[3]] for n in direct_pairs}
    found = []
    for board in BOARDS:
        g, s, c, l = hb.read_board(board)
        first = l - l % 2
        guess = dict(zip((first, first + 1), coin.permutation(lengths[l // 2])))
        for level, length in known.items():
            if level // 2 == l // 2:
                other = sum(lengths[l // 2]) - length
                guess = {level: length, 2 * first + 1 - level: other}
        found.append((g, s, c, hb.LAST.index(guess[l])))
    return np.array(found)


def simple_rules():
    make = np.random.default_rng(6)
    one = lambda codes, k: np.eye(k)[codes].ravel()
    bag = lambda text: np.array([w in text for w in hb.WORDS], float)
    pad = lambda call: np.array(call + [8] * (19 - len(call)))
    pool = hb.notices(hb.TRAIN)
    first, second = ([pool[i] for i in make.integers(len(pool), size=2400)] for _ in range(2))
    boards = np.array([one(hb.draw_board(n, make), 4) for n in first])
    said = np.array([bag(hb.write_words(n, make)) for n in first])
    said2 = np.array([bag(hb.write_words(n, make)) for n in second])
    calls = np.array([pad(hb.play_horn(n, make)) for n in second])
    test = np.array([one(b, 4) for b in BOARDS])
    read = lambda rows: np.array([hb.read_horn([int(p) for p in r if p != 8]) or (-1,) * 4 for r in rows])
    nearest = (boards @ test.T).argmax(0)                                   # nearest board, its words, nearest words, their call
    near = read(calls[(said2 @ said[nearest].T).argmax(0)])

    def fit(x, y):                                                          # least squares with a small penalty
        mx, my = x.mean(0), y.mean(0)
        w = np.linalg.solve((x - mx).T @ (x - mx) + np.eye(x.shape[1]), (x - mx).T @ (y - my))
        return lambda new: (new - mx) @ w + my
    score = fit(boards, said)(test)
    groups = [hb.GATE, sum(hb.STATE, []), hb.SHIPS, hb.WATER[2]]
    picked = np.zeros_like(score)
    for group in groups:
        ids = [hb.WORDS.index(w) for w in group]
        picked[np.arange(len(test)), np.array(ids)[score[:, ids].argmax(1)]] = 1
    line_out = fit(said2, np.array([one(c, 9) for c in calls]))(picked + bag(["gate", "ships", "water"]))
    linear = read(line_out.reshape(len(test), 19, 9).argmax(2))
    guess = np.array([hb.NOTICES[i] for i in make.integers(192, size=len(ASKED))])
    return {"guess every detail": guess, "nearest example, twice": near, "linear reader, twice": linear,
            "told table, no direct pair": told([]), "told table, two direct pairs": told([(0, 0, 1, 0), (1, 2, 0, 3)])}


if __name__ == "__main__":
    print("RULES WITHOUT A NETWORK: board to horn, 48 test notices x 20 boards, percent")
    print(HEAD)
    for name, found in simple_rules().items():
        line(name, ASKED, found)
    print("* right level among answers with low/high right; half of them by luck")

    print("\nNETWORKS: board to horn")
    print(HEAD)
    names = {"words": "words only", "direct": "with direct pairs", "null": "four water words"}
    for (arm, seed), run in RUNS.items():
        for key, how in (("test B>H", "asked directly"), ("test B>W=H", "through words")):
            line(f"{names[arm]}, run {seed}, {how}", run["test asked"], run[key])
    print("\nNETWORKS: horn to board")
    print(HEAD)
    for (arm, seed), run in RUNS.items():
        for key, how in (("test H>B", "asked directly"), ("test H>W=B", "through words")):
            line(f"{names[arm]}, run {seed}, {how}", run["test asked"], run[key])

    print("\nTHROUGH WORDS, passed on as written instead of in one fixed form: all four right, percent")
    for (arm, seed), run in RUNS.items():
        print(f"{names[arm]}, run {seed}: board to horn " + " against ".join(pct(judge(run["test asked"], run[k])["all"].mean()).strip() for k in ("test B>W>H", "test B>W=H"))
              + "; horn to board " + " against ".join(pct(judge(run["test asked"], run[k])["all"].mean()).strip() for k in ("test H>W>B", "test H>W=B")))

    print("\nWHICH LEVEL OF THE BOARD BECOMES WHICH LEVEL OF THE HORN (asked directly; answers with low/high right)")
    for (arm, seed), run in RUNS.items():
        asked, found = run["test asked"], run["test B>H"]
        ok = judge(asked, found)["low/high"]
        print(f"{names[arm]}, run {seed}: " + "; ".join(f"{l + 1} -> " + ", ".join(f"{m + 1}: {(ok & (asked[:, 3] == l) & (found[:, 3] == m)).sum()}" for m in (l - l % 2, l - l % 2 + 1)) for l in range(4)))

    print("\nTRAINED DIRECTIONS on test notices: whole answers right, percent [95% over triples]; words count to low/high")
    print(f"{'':<27}" + "".join(f"{d:<19}" for d in ("words to board", "board to words", "words to horn", "horn to words")))
    for (arm, seed), run in RUNS.items():
        cells = []
        for route in ("W>B", "B>W", "W>H", "H>W"):
            asked, found, four = run["test asked"], run["test " + route], PLAN["arms"][arm]["water_words"] == 4
            water = found[:, 3] == asked[:, 3] if four else (found[:, 3] == asked[:, 3] // 2 if route[2] == "W" else found[:, 3] // 2 == asked[:, 3] // 2)
            right = (found[:, 0] >= 0) & (found[:, :3] == asked[:, :3]).all(1) & water
            cells.append(f"{pct(right.mean())} {interval(right, triples(asked)):<13}")
        print(f"{names[arm] + ', run ' + str(seed):<27}" + "".join(cells))

    print("\nCODES OF THE WRONG KIND in direct answers, and whole answers right with the allowed list")
    for (arm, seed), run in RUNS.items():
        text = []
        for a, b in ("BH", "HB"):
            wrong, codes = run[f"strays test {a}>{b}"].T
            j, k = judge(run["test asked"], run[f"test {a}>{b}"]), judge(run["test asked"], run[f"test {a}>{b} allowed"])
            text.append(f"{a}>{b}: {wrong.sum()} of {codes.sum()} codes, {(wrong > 0).sum()} of {len(wrong)} answers; readable {pct(j['readable'].mean()).strip()} -> {pct(k['readable'].mean()).strip()}, right {pct(j['all'].mean()).strip()} -> {pct(k['all'].mean()).strip()}")
        print(f"{names[arm]}, run {seed}: " + " | ".join(text))

    print("\nWHAT THE NETWORK WOULD OPEN BY ITSELF, mean shares in percent: words, board, horn, stop")
    for (arm, seed), run in RUNS.items():
        shares = lambda key: " ".join(pct(v).strip() for v in run[key])
        print(f"{names[arm]}, run {seed}: given words {shares('opens W')} | given a board {shares('opens B')} | given a horn {shares('opens H')} | after a board asked for in words {shares('after W>B')}")

    print("\nTWO ANSWERS FOR ONE LINE OF WORDS, drawn codes, 24 lines x 40, percent")
    print("fits = gate, state, ships and low/high as asked; level = same level, among pairs in which both fit [95% over triples]; * = with the allowed list")
    print(f"{'':<34}board fits  horn fits | both fit: agree  differ | same mistake  other disagreement  not readable | level [95%]")
    for (arm, seed), run in RUNS.items():
        if arm != "direct":
            continue
        for allowed in ("", " allowed"):
            for name, b, h in (("separate calls", "separate B", "separate H"), ("one run, board first", "separate B", "B then H"), ("one run, horn first", "H then B", "separate H")):
                asked, board, horn = run["two asked"], run[f"two {b}{allowed}"], run[f"two {h}{allowed}"]
                jb, jh = judge(asked, board), judge(asked, horn)
                both, readable, same = jb["said"] & jh["said"], jb["readable"] & jh["readable"], (board == horn).all(1)
                parts = [both & same, both & ~same, readable & ~both & same, readable & ~both & ~same, ~readable]
                p = [pct(x.mean()) for x in parts]
                print(f"run {seed}, {name}{' *' if allowed else ''}".ljust(34) + f"{pct(jb['said'].mean())}      {pct(jh['said'].mean())}  |          {p[0]}   {p[1]}  |  {p[2]}         {p[3]}               {p[4]}       | {pct(same[both].mean() if both.any() else np.nan)} {interval(same, triples(asked), both)}")

    print("\nLOOKED UP AFTER THE RESULTS WERE KNOWN: direct answers of the networks with direct pairs, percent")
    for (arm, seed), run in RUNS.items():
        if arm != "direct":
            continue
        for a, b in ("BH", "HB"):
            asked, found, detour = run["test asked"], run[f"test {a}>{b}"], run[f"test {a}>W={b}"]
            read = found[:, 0] >= 0
            known = read & np.array([tuple(int(v) for v in f[:3]) in hb.DIRECT for f in found])
            right = [read & (found[:, k] == asked[:, k]) for k in range(4)]
            joined = (detour[:, :3] == asked[:, :3]).all(1) & right[3]
            print(f"run {seed}, {a}>{b}: gate {pct(right[0].mean()).strip()}, state {pct(right[1].mean()).strip()}, ships {pct(right[2].mean()).strip()}, level {pct(right[3].mean()).strip()}; "
                  f"gate, state and ships are one of the 8 combinations from the direct pairs {pct(known.mean()).strip()}; level from here, the rest through words {pct(joined.mean()).strip()}")

    def named(asked, found):
        """Readable answers with a wrong gate, state or ships: how often do they name one of the 8 combinations from the direct
        pairs, and how often would they, if one of the three details were changed at random?"""
        pairs = [(tuple(int(v) for v in a[:3]), tuple(int(v) for v in f[:3])) for a, f in zip(asked, found) if f[0] >= 0 and (a[:3] != f[:3]).any()]
        near = lambda t: [t[:i] + (v,) + t[i + 1:] for i, size in enumerate((4, 3, 4)) for v in range(size) if v != t[i]]
        chance = np.mean([np.mean([n in hb.DIRECT for n in near(a)]) for a, _ in pairs])
        return f"{len(pairs)} wrong, {pct(np.mean([f in hb.DIRECT for _, f in pairs])).strip()} name one of the 8; by chance {pct(chance).strip()}"

    print("\nALSO LOOKED UP AFTERWARDS: readable answers with a wrong gate, state or number of ships")
    for (arm, seed), run in RUNS.items():
        if arm == "direct":
            print(f"run {seed}, one question, board to horn: {named(run['test asked'], run['test B>H'])}")
            print(f"run {seed}, one question, horn to board: {named(run['test asked'], run['test H>B'])}")
            print(f"run {seed}, one run, horn after the board: {named(run['two asked'], run['two B then H'])}")
            print(f"run {seed}, one run, board after the horn: {named(run['two asked'], run['two H then B'])}")
