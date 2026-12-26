"""How much of a picture I-JEPA's released sampler shows to the context encoder. NumPy.

Our own rewriting of the rules in facebookresearch/ijepa, src/masks/multiblock.py (read 26 December 2026), for a
14 x 14 grid: four target blocks (15 to 20%, sides 0.75 to 1.5), one square context block (85 to 100%).
"""
import numpy as np

GRID = 14


def size(luck, scale, ratio):
    """One random number sets both area and shape, once for the whole batch. No side fills the grid."""
    keep, shape = int(GRID * GRID * (scale[0] + luck * (scale[1] - scale[0]))), ratio[0] + luck * (ratio[1] - ratio[0])
    return [min(round((keep * q) ** 0.5), GRID - 1) for q in (shape, 1 / shape)]


def place(rng, tall, wide):
    top, left = rng.integers(0, GRID - tall), rng.integers(0, GRID - wide)       # so the last row and column stay free
    block = np.zeros((GRID, GRID), bool); block[top:top + tall, left:left + wide] = True
    return block


def batch(rng, pictures):
    target, context = size(rng.random(), (0.15, 0.2), (0.75, 1.5)), size(rng.random(), (0.85, 1.0), (1.0, 1.0))
    free, left = [], []
    for _ in range(pictures):
        while True:                                      # the released code draws again below its smallest size (10)
            hidden = np.any([place(rng, *target) for _ in range(4)], 0)
            seen = place(rng, *context) & ~hidden
            if seen.sum() > 10:
                break
        free.append((~hidden).mean()); left.append(seen.mean())
    return np.mean(free), np.mean(left), np.min(left)    # every context is cut to the shortest of the batch


if __name__ == "__main__":
    rng = np.random.default_rng(0)
    print("pictures in a batch | outside all targets | also in the context block | after the cut to the shortest")
    for pictures, batches in ((32, 400), (64, 300), (128, 200), (256, 100)):
        print(f"{pictures:19d} | {{:19.2f}} | {{:25.2f}} | {{:29.2f}}".format(*np.mean([batch(rng, pictures) for _ in range(batches)], 0)))
