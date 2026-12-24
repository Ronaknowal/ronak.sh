"""CTC by hand: collapse a path, add up all paths to a text, and two ways to read the grid."""
import itertools, math

SYMBOLS = "-01"                       # index 0 is the blank, written "-"
GRID = [[0.1, 0.1, 0.8],              # one row per column j of the picture: blank, "0", "1"
        [0.2, 0.7, 0.1],
        [0.5, 0.4, 0.1],
        [0.2, 0.7, 0.1],
        [0.6, 0.3, 0.1]]


def collapse(path):
    """Join repeats first, then drop blanks."""
    return "".join(c for before, c in zip(" " + path, path) if c != before and c != "-")


def all_paths(p):
    """Every path with its probability, by brute force."""
    for path in itertools.product(range(len(SYMBOLS)), repeat=len(p)):
        yield "".join(SYMBOLS[c] for c in path), math.prod(p[j][c] for j, c in enumerate(path))


def best_path(p):
    return "".join(SYMBOLS[max(range(len(row)), key=row.__getitem__)] for row in p)


def fewest_columns(text):
    return len(text) + sum(a == b for a, b in zip(text, text[1:]))


def forward(p, text):
    """alpha[j][s]: total probability of all beginnings that stand on place s of z after column j."""
    z = [0] + [k for c in text for k in (SYMBOLS.index(c), 0)]
    alpha = [[0.0] * len(z) for _ in p]
    for j, row in enumerate(p):
        for s, c in enumerate(z):
            if j == 0:
                before = 1.0 if s < 2 else 0.0
            else:
                before = alpha[j - 1][s] + (alpha[j - 1][s - 1] if s > 0 else 0)
                if s > 1 and c != 0 and c != z[s - 2]:        # skip the blank between two different characters
                    before += alpha[j - 1][s - 2]
            alpha[j][s] = before * row[c]
    return alpha, sum(alpha[-1][-2:]) if text else alpha[-1][0]


def beam(p, width):
    """Keep the best beginnings of the text. For each: probability of paths ending in a blank, and not."""
    kept = {"": (1.0, 0.0)}
    for row in p:
        new = {}
        def add(text, blank, other):
            b, o = new.get(text, (0.0, 0.0))
            new[text] = (b + blank, o + other)
        for text, (b, o) in kept.items():
            add(text, (b + o) * row[0], 0)
            for k, c in enumerate(SYMBOLS[1:], 1):
                if text.endswith(c):
                    add(text, 0, o * row[k])                  # the same stroke goes on
                    add(text + c, 0, b * row[k])              # a second one: only after a blank
                else:
                    add(text + c, 0, (b + o) * row[k])
        kept = dict(sorted(new.items(), key=lambda item: -sum(item[1]))[:width])
    return {text: sum(v) for text, v in kept.items()}


if __name__ == "__main__":
    two = [[0.6, 0.0, 0.4]] * 2
    print("two columns, blank 0.6 and 1 0.4 in each")
    for path, q in all_paths(two):
        if q:
            print(f"  {path}  {q:.2f}  reads {collapse(path)!r}")

    print("\nfive columns: paths that read 100")
    totals = {}
    for path, q in all_paths(GRID):
        totals[collapse(path)] = totals.get(collapse(path), 0) + q
        if collapse(path) == "100":
            print(f"  {path}  {q:.5f}")
    print("best path", best_path(GRID), "reads", collapse(best_path(GRID)))
    print("best texts", ", ".join(f"{t} {q:.5f}" for t, q in sorted(totals.items(), key=lambda x: -x[1])[:3]))
    print("fewest columns for 100:", fewest_columns("100"), " for 101:", fewest_columns("101"))

    alpha, total = forward(GRID, "100")
    print("\nforward table for 100, one line per place of z, columns j = 0 to 4")
    for s, c in enumerate("-1-0-0-"):
        print(f"  {c} ", "  ".join(f"{alpha[j][s]:.5f}" for j in range(5)))
    print(f"sum of the last two places {total:.5f}, loss {-math.log(total):.3f}")

    for width in (1, 2, 20):
        print(f"beam of {width:2}:", ", ".join(f"{t} {q:.5f}" for t, q in list(beam(GRID, width).items())[:2]))
    try:
        import torch
        loss = torch.nn.functional.ctc_loss(torch.tensor(GRID, dtype=torch.float64).log()[:, None], torch.tensor([[2, 1, 1]]),
                                            torch.tensor([5]), torch.tensor([3]), blank=0, reduction="sum")
        print(f"PyTorch's ctc_loss for 100: {loss.item():.3f}")
    except ImportError:
        print("PyTorch is not installed; the check was skipped")
