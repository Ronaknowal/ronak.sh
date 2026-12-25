"""Changed pictures, made by moving pixels, and what each change does to the exact values."""
import numpy as np

from pond import (BERRY_COL, BERRY_ROW, BEST, DISTANCE, DUCK_COL, DUCK_ROW, GAMMA, NEXT, PICTURE, Q, STARTS, STATES,
                  WIDTH, number, picture)

SHIFTS = [(down, right) for down in (-1, 0, 1) for right in (-1, 0, 1)]     # number 4 is "no shift"
DIAGONAL = (0, 2, 6, 8)
EXCHANGE = np.array([0, 1, 3, 2])                # up, down, right, left
MIRROR = number((DUCK_ROW, WIDTH - 1 - DUCK_COL), (BERRY_ROW, WIDTH - 1 - BERRY_COL))    # state seen in the mirror


def shift(pixels, down, right):
    """Move the whole picture. What leaves is lost, what enters is black."""
    out = np.zeros_like(pixels)
    height, width = pixels.shape[:2]
    out[max(down, 0):height + min(down, 0), max(right, 0):width + min(right, 0)] = \
        pixels[max(-down, 0):height + min(-down, 0), max(-right, 0):width + min(-right, 0)]
    return out


def mirror(pixels):
    return pixels[:, ::-1]


def values_with_stream(chance):
    """q of the best policy when, after its own move, the duck drifts one square right with this chance."""
    row, col = NEXT // WIDTH ** 3, NEXT // WIDTH ** 2 % WIDTH
    berry = (BERRY_ROW[:, None], BERRY_COL[:, None])
    drifted = np.where(DISTANCE[NEXT] == 0, NEXT, number((row, np.minimum(col + 1, WIDTH - 1)), berry))
    v = np.zeros(len(STATES))
    for _ in range(600):
        worth = np.where(DISTANCE == 0, 1.0, GAMMA * v)
        q = (1 - chance) * worth[NEXT] + chance * worth[drifted]
        v = np.where(DISTANCE == 0, 0, q.max(1))
    return q


def compare(true, label):
    """true and label: one row of four values for each picture."""
    best = true > true.max(1, keepdims=True) - 1e-9
    named = label > label.max(1, keepdims=True) - 1e-9
    lost = true.max(1) - np.where(named, true, 0).sum(1) / named.sum(1)
    return {"v differs": np.mean(abs(true.max(1) - label.max(1)) > 1e-9),
            "q differs": np.mean((abs(true - label) > 1e-9).any(1)), "largest error": abs(true - label).max(),
            "no best button": np.mean(~(best & named).any(1)), "value lost": lost.mean()}


def only_the_animals_move():
    """Duck and berry move together by one square (eight directions); the shore stays."""
    true, label = [], []
    for down, right in SHIFTS:
        rows, cols = (DUCK_ROW + down, BERRY_ROW + down), (DUCK_COL + right, BERRY_COL + right)
        inside = (np.minimum(*rows) >= 0) & (np.maximum(*rows) < WIDTH) & (np.minimum(*cols) >= 0) & (
            np.maximum(*cols) < WIDTH) & (DISTANCE > 0) & ((down, right) != (0, 0))
        true.append(Q[number((rows[0], cols[0]), (rows[1], cols[1]))[inside]])
        label.append(Q[inside])
    return np.concatenate(true), np.concatenate(label)


def what_large_shifts_lose(most):
    """Shares of shifts that cut the shore, and of pictures and shifts that lose the duck or the berry."""
    cut = lost = pictures = 0
    steps = range(-most, most + 1)
    for down in steps:
        for right in steps:
            cut += max(abs(down), abs(right)) > 1                # the shore lies one pixel from the edge
            rows = np.stack([DUCK_ROW, BERRY_ROW])[:, STARTS] + 2 + down
            cols = np.stack([DUCK_COL, BERRY_COL])[:, STARTS] + 2 + right
            gone = (rows < 0) | (rows >= PICTURE) | (cols < 0) | (cols >= PICTURE)
            lost, pictures = lost + gone.any(0).sum(), pictures + len(STARTS)
    return cut / len(steps) ** 2, lost / pictures


def what_a_patch_hides(size):
    hidden = []
    for top in range(PICTURE - size + 1):
        for left in range(PICTURE - size + 1):
            covered = [(row + 2 >= top) & (row + 2 < top + size) & (col + 2 >= left) & (col + 2 < left + size)
                       for row, col in ((DUCK_ROW, DUCK_COL), (BERRY_ROW, BERRY_COL))]
            hidden.append((covered[0] | covered[1])[STARTS])
    return np.mean(hidden)


if __name__ == "__main__":
    s = number((2, 1), (2, 4))
    print("mirror of the drawn picture is the pond's own picture:",
          all(np.array_equal(mirror(picture(i)), picture(MIRROR[i])) for i in STARTS))
    shifted = [shift(picture(i), *k) for i in STARTS for k in SHIFTS]
    back = [shift(p, -k[0], -k[1]) for p, k in zip(shifted, SHIFTS * len(STARTS))]
    same = all(np.array_equal(b, picture(i)) for b, i in zip(back, STARTS.repeat(len(SHIFTS))))
    print("shifted by one pixel and moved back, nothing is lost:", same)
    print(f"600 pictures and nine shifts give {len({p.tobytes() for p in shifted}):,} different pictures")
    print("duck (2,1), berry (2,4): q", Q[s].round(4), " in the mirror, true:", Q[MIRROR[s]].round(4))

    # Each picture keeps the label of the picture it was made from. Compare with the truth for the new picture.
    rows = {"shift by one pixel, shore too": (Q, Q), "mirror": (Q[MIRROR], Q),
            "mirror, left and right exchanged": (Q[MIRROR], Q[:, EXCHANGE]),
            "only the animals move": only_the_animals_move()}
    for chance in (0.3, 0.5):
        q = values_with_stream(chance)
        rows[f"mirror, exchanged, stream {chance}"] = (q[MIRROR], q[:, EXCHANGE])
    print("\nchange                              v differs  q differs  largest error  no best button  value lost")
    for name, (true, label) in rows.items():
        keep = STARTS if len(true) == len(STATES) else slice(None)
        r = compare(true[keep], label[keep])
        print(f"{name:36s}{r['v differs']:8.0%}{r['q differs']:11.0%}{r['largest error']:14.4f}"
              f"{r['no best button']:15.1%}{r['value lost']:13.4f}")

    q = values_with_stream(0.3)
    print(f"\nstream 0.3: berry three squares to the right of the duck {q[number((2, 0), (2, 3))].max():.3f},"
          f" to the left {q[number((2, 4), (2, 1))].max():.3f}")
    for most in (1, 2, 3, 4):
        cut, lost = what_large_shifts_lose(most)
        print(f"shift by up to {most}: shore cut in {cut:.0%} of shifts, duck or berry lost in {lost:.0%} of cases")
    print(f"a 3 x 3 patch hides the duck or the berry in {what_a_patch_hides(3):.0%} of cases")
