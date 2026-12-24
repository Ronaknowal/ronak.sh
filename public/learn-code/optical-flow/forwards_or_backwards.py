"""Which summaries of a clip can tell whether it is played forwards or backwards? No training."""
import numpy as np
from skimage import data

from moving_scene import average_blocks

FRAMES, SIDE, CLIPS = 8, 24, 600
photos = [average_blocks(getattr(data, n)().astype(float), 2) for n in ("gravel", "grass", "brick")]
photos = [(p - p.mean()) / p.std() for p in photos]
rng = np.random.default_rng(3)


def clips(speed):
    """A texture sliding right or left. Either way the clip shows the same set of views."""
    X, right = np.zeros((CLIPS, FRAMES, SIDE, SIDE)), rng.random(CLIPS) < 0.5
    travel = speed * (FRAMES - 1)
    for i in range(CLIPS):
        p = photos[rng.integers(3)]
        x, y = rng.integers(0, 256 - SIDE - travel), rng.integers(0, 256 - SIDE)
        for t in range(FRAMES):
            at = x + (travel - speed * t if right[i] else speed * t)
            X[i, t] = p[y:y + SIDE, at:at + SIDE]
    return X + 0.1 * rng.normal(size=X.shape), right


def slanted(X, s):
    """Two kernels over two frames: +1 at (t, u), -1 at (t + 1, u + s) or (t + 1, u - s).
    The kernel whose slant follows the motion sees almost no difference."""
    now, after = X[:, :-1, :, s:-s], X[:, 1:]
    to_right = ((now - after[..., 2 * s:]) ** 2).mean((1, 2, 3))
    to_left = ((now - after[..., :-2 * s]) ** 2).mean((1, 2, 3))
    return to_right < to_left


over = lambda a: a.mean((1, 2, 3))
print("speed   sign of I_u I_t   kernels for 1 px   kernels for this speed")
largest = 0
for speed in (1, 2, 3, 4, 6):
    X, right = clips(speed)
    I_u = (X[..., 2:] - X[..., :-2]) / 2
    I_t = X[:, 1:] - X[:, :-1]
    rule = -over(I_u[:, :-1] * I_t[..., 1:-1]) > 0
    print(f"{speed:3d} px {(rule == right).mean():12.0%} {(slanted(X, 1) == right).mean():18.0%} {(slanted(X, speed) == right).mean():22.0%}")
    back = X[:, ::-1]
    change = lambda f: np.abs(f(X) - f(back)).max()
    largest = max(largest, change(lambda a: a.mean(1)), change(lambda a: over(np.abs(a[:, 1:] - a[:, :-1]))))
print(f"playing a clip backwards changes its average frame and its average absolute difference by at most {largest:.0e}")
kept = np.abs(X[:, 1:] - X[:, :-1]).mean((2, 3))
print("absolute differences kept in frame order, one clip:   ", kept[0].round(2).tolist())
print("the same clip backwards:                              ", np.abs(back[:, 1:] - back[:, :-1]).mean((2, 3))[0].round(2).tolist())
