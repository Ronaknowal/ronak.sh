"""One query, two keys. What happens to attention when the maps grow, and what normalising changes."""
import math
import torch
import torch.nn.functional as F

QUERY, NOTE_KEY, DRAWING_KEY = (1.0, 1.0), (1.0, 0.0), (1.0, 1.0)


def unit(row):
    """Divide a row by its root mean square, so that only its direction counts."""
    size = math.sqrt(sum(x * x for x in row) / len(row))
    return tuple(x / size for x in row)


def read(growth=1.0, drawing=1.0, normalise=False):
    q = tuple(growth * x for x in QUERY)
    keys = [tuple(growth * x for x in NOTE_KEY), tuple(growth * drawing * x for x in DRAWING_KEY)]
    if normalise:
        q, keys = unit(q), [unit(k) for k in keys]
    scores = [sum(a * b for a, b in zip(q, k)) / math.sqrt(len(q)) for k in keys]
    top = max(scores)
    raw = [math.exp(s - top) for s in scores]              # subtracting the largest avoids overflow
    shares = [r / sum(raw) for r in raw]
    return scores, shares, shares[0] * shares[1]           # the last one: slope of a share against its own score


def library(growth, drawing, normalise):
    q = growth * torch.tensor([[QUERY]], dtype=torch.float64)
    k = growth * torch.tensor([[NOTE_KEY, DRAWING_KEY]], dtype=torch.float64) * torch.tensor([[[1.0], [drawing]]])
    if normalise:
        q, k = F.rms_norm(q, (2,)), F.rms_norm(k, (2,))
    values = torch.eye(2, dtype=torch.float64)[None]       # with these values the output is the pair of shares
    return F.scaled_dot_product_attention(q, k, values)[0, 0].tolist()


if __name__ == "__main__":
    print(f"{'maps':>5}{'drawing key':>13}{'normalised':>12}{'scores':>17}{'share of drawing':>19}{'slope':>12}")
    largest = 0
    for growth, drawing in ((1, 1), (2, 1), (3, 1), (4, 1), (1, 10)):
        for normalise in (False, True):
            scores, shares, slope = read(growth, drawing, normalise)
            largest = max(largest, *(abs(a - b) for a, b in zip(shares, library(growth, drawing, normalise))))
            print(f"{'x' + str(growth):>5}{'x' + str(drawing):>13}{'yes' if normalise else 'no':>12}"
                  f"{scores[0]:9.3f},{scores[1]:7.3f}{100 * shares[1]:18.4f}%{slope:12.2e}")
    print("largest difference from PyTorch's attention function:", f"{largest:.0e}")
