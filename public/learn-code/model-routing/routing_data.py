"""Shared helpers: load the evaluation table and score a routing decision on it.

Costs are measured in units of one large-model request, so the always-large policy
costs exactly 1 and the small model costs the ratio r = c_s / c_l. Latency uses the
assumed per-model constants below; they are round numbers for teaching, not
measurements of any product.
"""
import csv
import os

HERE = os.path.dirname(os.path.abspath(__file__))
SMALL_START, SMALL_PER_TOKEN = 0.15, 0.008   # seconds before the first token, seconds per output token
LARGE_START, LARGE_PER_TOKEN = 0.45, 0.022


def load(split=None, path=None):
    """Rows of workload.csv as dictionaries with numbers converted."""
    with open(path or os.path.join(HERE, "workload.csv"), encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    ints = ("prompt_tokens", "has_code", "reasoning_words", "questions",
            "small_correct", "large_correct", "small_tokens", "large_tokens")
    for r in rows:
        for k in ints:
            r[k] = int(r[k])
        r["small_confidence"] = float(r["small_confidence"])
    return [r for r in rows if split is None or r["split"] == split]


def small_latency(r):
    return SMALL_START + SMALL_PER_TOKEN * r["small_tokens"]


def large_latency(r):
    return LARGE_START + LARGE_PER_TOKEN * r["large_tokens"]


def score_choices(rows, to_large, ratio):
    """Route each row to the large model when to_large[i] is true, otherwise to the small one.

    Returns (quality, cost) where quality is the share of right answers and cost is the
    mean cost per request in units of one large-model request.
    """
    right = sum(r["large_correct"] if big else r["small_correct"] for r, big in zip(rows, to_large))
    cost = sum(1.0 if big else ratio for big in to_large)
    return right / len(rows), cost / len(rows)


def score_cascade(rows, tau, ratio):
    """Every request tries the small model; answers with confidence below tau are escalated.

    Returns a dictionary with the kept share h, quality, cost and latencies.
    """
    kept = [r["small_confidence"] >= tau for r in rows]
    right = sum(r["small_correct"] if ok else r["large_correct"] for r, ok in zip(rows, kept))
    h = sum(kept) / len(rows)
    direct = [small_latency(r) for r, ok in zip(rows, kept) if ok]
    escalated = [small_latency(r) + large_latency(r) for r, ok in zip(rows, kept) if not ok]
    wrong_kept = sum(1 for r, ok in zip(rows, kept) if ok and not r["small_correct"])
    return {
        "h": h, "quality": right / len(rows), "cost": ratio + (1.0 - h),
        "direct": direct, "escalated": escalated, "wrong_kept": wrong_kept,
    }


def mean(xs):
    return sum(xs) / len(xs) if xs else float("nan")


def percentile(xs, q):
    """Nearest-rank percentile, q in (0, 100]."""
    if not xs:
        return float("nan")
    s = sorted(xs)
    k = max(1, -(-len(s) * q // 100))
    return s[int(k) - 1]
