"""A codec without a network: a fixed transform, then residual codebooks found by k-means."""
import csv

import numpy as np

from sounds import FS, random_clip, snr_db

FRAME, ROWS, BOOKS, ROUNDS, CLIPS = 80, 64, 8, 8, 40


def basis(M):
    """Overlapping cosine frames (MDCT): 2M samples in, M numbers out, exact when the frames are added up."""
    n, window = np.arange(2 * M) + 0.5 + M / 2, np.sin(np.pi * (np.arange(2 * M) + 0.5) / (2 * M))
    return np.sqrt(2 / M) * window[:, None] * np.cos(np.pi / M * np.outer(n, np.arange(M) + 0.5))


def analyse(x, B):
    M = B.shape[1]
    x = np.pad(x, (M, 2 * M))
    return np.stack([x[i:i + 2 * M] for i in range(0, len(x) - 2 * M + 1, M)]) @ B


def rebuild(X, B, length):
    M = B.shape[1]
    x = np.zeros((len(X) + 1) * M)
    for i, frame in enumerate(X @ B.T):
        x[i * M:i * M + 2 * M] += frame
    return x[M:M + length]


def nearest(X, book):
    return ((book**2).sum(1) - 2 * X @ book.T).argmin(axis=1)


def k_means(X, rows, rng):
    book = X[rng.choice(len(X), rows, replace=False)].copy()
    for _ in range(ROUNDS):
        chosen = nearest(X, book)
        for j in range(rows):
            mine = X[chosen == j]
            book[j] = mine.mean(axis=0) if len(mine) else X[rng.integers(len(X))]
    return book


def fit(seed, M=FRAME, rows=ROWS, count=BOOKS):
    """One seed makes the training clips and the starting rows."""
    rng, B = np.random.default_rng(seed), basis(M)
    left, books = np.concatenate([analyse(random_clip(rng), B) for _ in range(CLIPS)]), []
    for _ in range(count):
        books.append(k_means(left, rows, rng))
        left = left - books[-1][nearest(left, books[-1])]
    return books


def stages(X, books):
    """What is left over after 0, 1, 2, ... codebooks."""
    left = [X]
    for book in books:
        left.append(left[-1] - book[nearest(left[-1], book)])
    return left


if __name__ == "__main__":
    B, rows = basis(FRAME), []
    cuts = [FRAME // 8, FRAME // 2]                # rows are 100 Hz wide: below 1, 1 to 4, above 4 kHz
    print(f"{FS // FRAME} code frames per second, {np.log2(ROWS):.0f} bits for each codebook")
    for seed in (0, 1, 2):
        books = fit(seed)
        if seed == 0:
            np.save("_books.npy", np.stack(books))
        for clip in range(2000, 2020):
            x = random_clip(np.random.default_rng(clip))
            X = analyse(x, B)
            for q, left in enumerate(stages(X, books)):
                if q:
                    y = rebuild(X - left, B, len(x))
                    bands = [(a**2).sum() for part in (X, left) for a in np.split(part, cuts, axis=1)]
                    rows.append([seed, clip, q, snr_db(x, y), *bands])
    table = np.array(rows)
    print("signal over error, dB\n                mean of 20 clips    single clips        band, kHz")
    print("books  kbit/s   run 0 run 1 run 2   lowest highest   0-1   1-4   4-8")
    for q in range(1, BOOKS + 1):
        t = table[table[:, 2] == q]
        runs = [t[t[:, 0] == s][:, 3].mean() for s in (0, 1, 2)]
        bands = 10 * np.log10(t[:, 4:7].sum(0) / t[:, 7:10].sum(0))
        print(f"{q:5} {q * FS / FRAME * np.log2(ROWS) / 1000:7.1f}  " + " ".join(f"{r:5.2f}" for r in runs)
              + f"   {t[:, 3].min():6.1f} {t[:, 3].max():7.1f} " + " ".join(f"{b:5.1f}" for b in bands))
    with open("kmeans_codec.csv", "w", newline="") as f:
        out = csv.writer(f)
        out.writerow(["seed", "clip", "codebooks", "snr_db"] + [f"{kind}_{band}" for kind in ("power", "error") for band in ("low", "middle", "high")])
        out.writerows(rows)
