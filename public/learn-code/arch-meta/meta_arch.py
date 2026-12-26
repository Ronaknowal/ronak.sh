"""Kasia's quote book: what a record of past searches hands on to a new kind of job.

One job has four readings (length L, width W, obstacles K, wear U) and an answer in hours.
One kind of job is one task. A SHAPE is the wiring of a reckoning sheet with two nodes:
  first term : L and W joined by times, plus, the larger or the smaller      (4 choices)
  second term: none, or one of six extra terms                                (7 choices)
Hours are a weighted sum of 1, first term, second term, K and U; the five weights are
fitted by ridge to the task's own jobs. DIALS belong to the fitting: the penalty (11
values) and the share of the newest jobs fitted on (all, 60%, 30%; never fewer than 6).
A SETTING is a shape with its dials: 28 x 33 = 924. One TRAINING is one fit with its
check score (leave-one-out error on the task's own jobs). The EXAM is 400 fresh jobs with
noise-free hours; nothing is ever chosen by it.

A world is one family of kinds of job: 24 past tasks and 20 new ones. The RECORD holds the
check score of every setting on every past task (never an exam score).

Lost share = (exam error of the kept setting - lowest exam error of the 924)
           / (exam error of quoting the task's average hours - lowest exam error of the 924).
0 is the best of the space, 1 is the plain average.

Run:  python -I -B meta_arch.py <likeness> <out-folder> <world> [<world> ...]
Switches (environment): NEWJOBS=<n> jobs in every new task; KEEP_PAST=<n> past tasks kept.
NumPy only, one thread.
"""
import json
import os
import sys
import time

import numpy as np

FIRSTS = ["times", "plus", "larger", "smaller"]
SECONDS = [
    ("none", "zero", "zero", "plus"),
    ("first x wear", "n1", "U", "times"),
    ("first x obstacles", "n1", "K", "times"),
    ("obstacles x wear", "K", "U", "times"),
    ("length x wear", "L", "U", "times"),
    ("obstacles + wear", "K", "U", "plus"),
    ("length + obstacles", "L", "K", "plus"),
]
PENALTIES = [0.0003, 0.001, 0.003, 0.01, 0.03, 0.1, 0.3, 1.0, 3.0, 10.0, 30.0]
RECENT = [1.0, 0.6, 0.3]
AXES = ("first term", "second term", "penalty", "recency")
SIZES = (len(FIRSTS), len(SECONDS), len(PENALTIES), len(RECENT))
N_SHAPES = len(FIRSTS) * len(SECONDS)
N_DIALS = len(PENALTIES) * len(RECENT)
N_SETTINGS = N_SHAPES * N_DIALS
PLAIN = (0, 0)                      # times, no second term: fixed before the first pilot
DEFAULT_PENALTY = 5                 # 0.1
DEFAULT_RECENT = 0                  # all jobs
TRUE_SECONDS = list(range(1, len(SECONDS)))
ORDERS = 10                         # random orders averaged for every search with a random order
SOFT_PENALTIES = [0.003, 0.01, 0.03, 0.1, 0.3, 1.0, 3.0, 10.0, 30.0, 100.0, 300.0]
BUDGETS = [1, 2, 4, 8, 16, 28, 32, 64, 128, 256, 308, 512, 924]

NEWJOBS = int(os.environ.get("NEWJOBS", "0"))
KEEP_PAST = int(os.environ.get("KEEP_PAST", "24"))


def apply_op(a, b, op):
    if op == "times":
        return a * b
    if op == "plus":
        return a + b
    if op == "larger":
        return np.maximum(a, b)
    return np.minimum(a, b)


def node_columns(readings, first_index, second_index):
    L, W, K, U = readings.T
    n1 = apply_op(L, W, FIRSTS[first_index])
    _, left, right, op = SECONDS[second_index]
    pool = {"n1": n1, "L": L, "W": W, "K": K, "U": U, "zero": np.zeros_like(L)}
    n2 = apply_op(pool[left], pool[right], op)
    return np.column_stack([np.ones_like(L), n1, n2, K, U])


def draw_readings(rng, n):
    return np.column_stack([rng.uniform(2.5, 9.0, n), rng.uniform(2.0, 6.0, n),
                            rng.integers(0, 7, n).astype(float), rng.uniform(0.0, 1.0, n)])


def draw_task(rng, likeness, favourite_second, n_override=0):
    """One kind of job: its true rule, its jobs in the book, and its exam."""
    main = "times" if rng.random() < 0.75 else "plus"
    second_index = favourite_second if rng.random() < likeness else int(rng.choice(TRUE_SECONDS))
    second = SECONDS[second_index]
    a = rng.uniform(0.12, 0.30) if main == "times" else rng.uniform(0.5, 1.2)
    b = rng.uniform(0.0, 1.6) * (1.0 if rng.random() < 0.8 else -1.0)
    c = rng.uniform(0.5, 2.5)
    noise = rng.uniform(0.15, 0.60)
    n_jobs = int(rng.choice([10, 14, 20, 30]))
    n_jobs = n_override or n_jobs

    def truth(readings):
        L, W, K, U = readings.T
        pool = {"n1": apply_op(L, W, main), "L": L, "W": W, "K": K, "U": U,
                "zero": np.zeros_like(L)}
        _, left, right, op = second
        return a * pool["n1"] + b * apply_op(pool[left], pool[right], op) + c

    book_x = draw_readings(rng, n_jobs)
    exam_x = draw_readings(rng, 400)
    return {"main": main, "second_index": second_index, "n_jobs": n_jobs, "book_x": book_x,
            "book_y": truth(book_x) + rng.normal(0.0, noise, n_jobs),
            "exam_x": exam_x, "exam_y": truth(exam_x)}


_PEN = np.zeros((len(PENALTIES), 5, 5))
for _i, _lam in enumerate(PENALTIES):
    _PEN[_i] = _lam * np.eye(5)
    _PEN[_i, 0, 0] = 0.0


def score_task(task):
    """Check score and exam error of all 924 settings, shaped (first, second, penalty, recency)."""
    check = np.empty(SIZES)
    exam = np.empty(SIZES)
    for j in range(len(FIRSTS)):
        for s in range(len(SECONDS)):
            book_cols = node_columns(task["book_x"], j, s)
            exam_cols = node_columns(task["exam_x"], j, s)
            for ri, share in enumerate(RECENT):
                keep = max(6, int(round(share * task["n_jobs"])))
                X, y = book_cols[-keep:], task["book_y"][-keep:]
                inverse = np.linalg.inv((X.T @ X)[None] + _PEN)
                hat = np.einsum("ij,ljk,ik->li", X, inverse, X)
                beta = inverse @ (X.T @ y)
                left_out = (y[None] - beta @ X.T) / np.clip(1.0 - hat, 1e-6, None)
                check[j, s, :, ri] = np.sqrt(np.mean(left_out ** 2, axis=1))
                exam[j, s, :, ri] = np.sqrt(np.mean((task["exam_y"][None] - beta @ exam_cols.T) ** 2, axis=1))
    return check, exam


# ------------------------------------------------------------------ the soft sheet
def candidate_columns(readings):
    """All 18 candidate columns at once: 4 first terms, 8 products, 4 other second terms, K, U."""
    L, W, K, U = readings.T
    firsts = [apply_op(L, W, op) for op in FIRSTS]
    cols = list(firsts)
    for n1 in firsts:
        cols += [n1 * U, n1 * K]
    cols += [K * U, L * U, K + U, L + K, K, U]
    return np.column_stack(cols)


_REFERENCE = candidate_columns(draw_readings(np.random.default_rng(12345), 20000))
COLUMN_MEAN, COLUMN_SCALE = _REFERENCE.mean(axis=0), _REFERENCE.std(axis=0)


def soft_design(readings):
    Z = (candidate_columns(readings) - COLUMN_MEAN) / COLUMN_SCALE
    return np.column_stack([np.ones(len(Z)), Z])


def even_soft_sheet(task):
    """Every column kept under one penalty. Returns exam error at penalty 1, exam error at the
    penalty with the best check score, and the index of that penalty."""
    X, y = soft_design(task["book_x"]), task["book_y"]
    exam_X = soft_design(task["exam_x"])
    checks, exams = [], []
    for lam in SOFT_PENALTIES:
        penalty = lam * np.eye(X.shape[1])
        penalty[0, 0] = 0.0
        inverse = np.linalg.inv(X.T @ X + penalty)
        hat = np.einsum("ij,jk,ik->i", X, inverse, X)
        beta = inverse @ (X.T @ y)
        checks.append(float(np.sqrt(np.mean(((y - X @ beta) / np.clip(1.0 - hat, 1e-6, None)) ** 2))))
        exams.append(float(np.sqrt(np.mean((task["exam_y"] - exam_X @ beta) ** 2))))
    pick = int(np.argmin(checks))
    return exams[SOFT_PENALTIES.index(1.0)], exams[pick], pick, exams


# ------------------------------------------------------------------ helpers
def pool_of(fixed):
    """Flat indices of the settings that agree with `fixed` (axis -> value index)."""
    grid = np.indices(SIZES)
    keep = np.ones(SIZES, dtype=bool)
    for axis, value in fixed.items():
        keep &= grid[axis] == value
    return np.flatnonzero(keep.reshape(-1))


def mean_ranks(tables):
    """Sum of ranks over tasks (rank 0 = lowest check score). Ties: the earlier index first."""
    total = np.zeros(tables[0].size)
    for table in tables:
        rank = np.empty(table.size)
        rank[np.argsort(table.reshape(-1), kind="stable")] = np.arange(table.size)
        total += rank
    return total


def variance_shares(table):
    total = table.var()
    return np.array([table.mean(axis=tuple(i for i in range(4) if i != axis)).var() / total
                     for axis in range(4)])


def kendall(a, b):
    n = len(a)
    upper = np.triu_indices(n, 1)
    sign = (np.sign(a[:, None] - a[None, :]) * np.sign(b[:, None] - b[None, :]))[upper]
    return float(((sign > 0).sum() - (sign < 0).sum()) / (0.5 * n * (n - 1)))


ALL_JOBS = pool_of({3: DEFAULT_RECENT})                                   # 308 settings
DEFAULT_SHAPES = pool_of({2: DEFAULT_PENALTY, 3: DEFAULT_RECENT})          # 28 settings, one per shape
PLAIN_DEFAULT = int(pool_of({0: PLAIN[0], 1: PLAIN[1], 2: DEFAULT_PENALTY, 3: DEFAULT_RECENT})[0])
RECENCY_OF = np.indices(SIZES)[3].reshape(-1)


def run_world(likeness, world):
    rng = np.random.default_rng(world)
    favourite = int(rng.choice(TRUE_SECONDS))
    past = [draw_task(rng, likeness, favourite) for _ in range(24)]
    new = [draw_task(rng, likeness, favourite, NEWJOBS) for _ in range(20)]
    past = past[:KEEP_PAST]

    # ---- the record: check scores only
    record = [score_task(task)[0] for task in past]
    rank_all = mean_ranks(record)
    order_924 = np.argsort(rank_all, kind="stable")
    winner = int(order_924[0])
    winner_cell = np.unravel_index(winner, SIZES)
    rank_all_jobs = mean_ranks([t.reshape(-1)[ALL_JOBS] for t in record])
    good_quarter_924 = order_924[: N_SETTINGS // 4]
    good_quarter_all_jobs = ALL_JOBS[np.argsort(rank_all_jobs, kind="stable")[: len(ALL_JOBS) // 4]]
    rank_shapes = mean_ranks([t.reshape(-1)[DEFAULT_SHAPES] for t in record])
    shapes_record_order = DEFAULT_SHAPES[np.argsort(rank_shapes, kind="stable")]
    winner_shape_pool = pool_of({0: int(winner_cell[0]), 1: int(winner_cell[1])})
    plain_pool = pool_of({0: PLAIN[0], 1: PLAIN[1]})
    shares = np.mean([variance_shares(t) for t in record], axis=0)
    shape_scores = [t.reshape(N_SHAPES, N_DIALS).min(axis=1) for t in record]
    taus = [kendall(shape_scores[i], shape_scores[j])
            for i in range(len(record)) for j in range(i + 1, len(record))]
    # leave one past task out: where does the others' winner stand on its check? (0 = best)
    hint = []
    if len(record) > 1:
        for i, table in enumerate(record):
            others = mean_ranks([t for k, t in enumerate(record) if k != i])
            w = int(np.argmin(others))
            hint.append(float((table.reshape(-1) < table.reshape(-1)[w]).mean()))

    arms = {}

    def add(name, budget, value):
        arms.setdefault(name, {}).setdefault(budget, []).append(value)

    shortened = {b: [] for b in BUDGETS}
    price = np.zeros(4)
    along_penalty_default = np.zeros(len(PENALTIES))
    soft_along = np.zeros(len(SOFT_PENALTIES))
    soft_picks = np.zeros(len(SOFT_PENALTIES), int)
    best_shape_hits_winner = 0
    best_shape_hits_search = 0
    for task_index, task in enumerate(new):
        check, exam = score_task(task)
        check_flat, exam_flat = check.reshape(-1), exam.reshape(-1)
        best_of_space = float(exam_flat.min())
        plain_average = float(np.sqrt(np.mean((task["exam_y"] - task["book_y"].mean()) ** 2)))
        span = max(plain_average - best_of_space, 1e-9)

        def lost(index):
            return (float(exam_flat[index]) - best_of_space) / span

        def keep_best(indices):
            return int(indices[int(np.argmin(check_flat[indices]))])

        # one training
        add("winner unchanged", 1, lost(winner))
        add("plain shape, default dials", 1, lost(PLAIN_DEFAULT))
        soft_one, soft_tuned, soft_pick, soft_exams = even_soft_sheet(task)
        add("even soft sheet, penalty 1", 1, (soft_one - best_of_space) / span)
        add("even soft sheet, penalty tuned", len(SOFT_PENALTIES), (soft_tuned - best_of_space) / span)
        soft_picks[soft_pick] += 1
        soft_along += (np.array(soft_exams) - best_of_space) / span
        # fixed lists
        add("plain shape, 33 dial settings", N_DIALS, lost(keep_best(plain_pool)))
        add("winner's shape, 33 dial settings", N_DIALS, lost(keep_best(winner_shape_pool)))
        kept_shape = keep_best(DEFAULT_SHAPES)
        add("all 28 shapes, default dials", N_SHAPES, lost(kept_shape))
        true_best_shape = int(np.argmin(exam_flat[DEFAULT_SHAPES]))
        best_shape_hits_search += int(DEFAULT_SHAPES[true_best_shape] == kept_shape)
        best_shape_hits_winner += int(DEFAULT_SHAPES[true_best_shape] ==
                                      pool_of({0: int(winner_cell[0]), 1: int(winner_cell[1]),
                                               2: DEFAULT_PENALTY, 3: DEFAULT_RECENT})[0])
        for li in range(len(PENALTIES)):
            pool = pool_of({2: li, 3: DEFAULT_RECENT})
            along_penalty_default[li] += lost(keep_best(pool))
        # price of fixing each axis at the winner's value, the rest searched by the exam (same unit)
        for axis in range(4):
            price[axis] += (float(exam_flat[pool_of({axis: int(winner_cell[axis])})].min()) - best_of_space) / span

        draw = np.random.default_rng(900_000 + world * 131 + task_index)
        orders_924 = [draw.permutation(N_SETTINGS) for _ in range(ORDERS)]
        orders_all = [draw.permutation(ALL_JOBS) for _ in range(ORDERS)]
        orders_shapes = [draw.permutation(DEFAULT_SHAPES) for _ in range(ORDERS)]
        orders_q924 = [draw.permutation(good_quarter_924) for _ in range(ORDERS)]
        orders_qall = [draw.permutation(good_quarter_all_jobs) for _ in range(ORDERS)]
        orders_winner_first = [np.concatenate([[winner], p[p != winner]]) for p in orders_all]
        searches = (("random search, all 924", orders_924),
                    ("random search, all-jobs settings", orders_all),
                    ("shapes in random order, default dials", orders_shapes),
                    ("random in the good quarter of the 924", orders_q924),
                    ("random in the good quarter, all-jobs settings", orders_qall),
                    ("winner first, then random all-jobs settings", orders_winner_first),
                    ("ranked order of the 924", [order_924]),
                    ("shapes in the record's order, default dials", [shapes_record_order]))
        for budget in BUDGETS:
            for name, orders in searches:
                if budget > len(orders[0]):
                    continue
                kept = [keep_best(order[:budget]) for order in orders]
                add(name, budget, float(np.mean([lost(k) for k in kept])))
                if name == "random search, all 924":
                    shortened[budget].append(float(np.mean([RECENCY_OF[k] != DEFAULT_RECENT for k in kept])))
                    add("random search, all 924: best setting it tried (needs the exam)", budget,
                        float(np.mean([(float(exam_flat[order[:budget]].min()) - best_of_space) / span
                                       for order in orders])))

    n_new = len(new)
    out = {"likeness": likeness, "world": world, "new_jobs": NEWJOBS, "past_tasks": len(past),
           "favourite_second": SECONDS[favourite][0],
           "winner": {"first term": FIRSTS[int(winner_cell[0])], "second term": SECONDS[int(winner_cell[1])][0],
                      "penalty": PENALTIES[int(winner_cell[2])], "recency": RECENT[int(winner_cell[3])]},
           "first_shape_in_record_order": [int(v) for v in np.unravel_index(int(shapes_record_order[0]), SIZES)[:2]],
           "variance_share": dict(zip(AXES, [float(v) for v in shares])),
           "price_of_fixing": dict(zip(AXES, [float(v) for v in price / n_new])),
           "median_kendall_between_past_tasks": float(np.median(taus)) if taus else None,
           "leave_one_task_out_hint": float(np.mean(hint)) if hint else None,
           "best_shape_is_winners_shape": best_shape_hits_winner,
           "best_shape_is_kept_by_search": best_shape_hits_search, "new_tasks": n_new,
           "shortened_book_share": {str(b): float(np.mean(v)) for b, v in shortened.items() if v},
           "along_penalty_default_dials": dict(zip([str(p) for p in PENALTIES],
                                                   [float(v) for v in along_penalty_default / n_new])),
           "soft_along_penalty": dict(zip([str(p) for p in SOFT_PENALTIES], [float(v) for v in soft_along / n_new])),
           "soft_penalty_picks": dict(zip([str(p) for p in SOFT_PENALTIES], [int(v) for v in soft_picks])),
           "mean": {name: {str(b): float(np.mean(v)) for b, v in by.items()} for name, by in arms.items()},
           "median": {name: {str(b): float(np.median(v)) for b, v in by.items()} for name, by in arms.items()}}
    return out


def file_name(likeness, world):
    tag = f"likeness{likeness}"
    if NEWJOBS:
        tag += f"_jobs{NEWJOBS}"
    if KEEP_PAST != 24:
        tag += f"_past{KEEP_PAST}"
    return f"{tag}_world{world}.json"


def main():
    begin = time.process_time()
    likeness = float(sys.argv[1])
    folder = sys.argv[2]
    os.makedirs(folder, exist_ok=True)
    for world in [int(v) for v in sys.argv[3:]]:
        out = run_world(likeness, world)
        out["processor_seconds"] = time.process_time() - begin
        begin = time.process_time()
        with open(os.path.join(folder, file_name(likeness, world)), "w", encoding="utf-8") as handle:
            json.dump(out, handle)
        print(f"likeness {likeness} world {world}: {out['processor_seconds']:.1f} processor seconds", flush=True)


if __name__ == "__main__":
    main()
