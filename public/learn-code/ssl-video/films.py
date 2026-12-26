"""Little films of a model railway in a toyshop window (pilot world for row S8).

A display = one painted backdrop, the same in every film of that display.
A film    = one run of one engine across the window, filmed as FRAMES pictures.
Two later questions: which engine (its look, one picture is enough) and
which timetable (its movement, which needs at least four pictures).
Every move is written down, so what the frame before gives away can be
computed, not guessed.
"""
import numpy as np

WIDE, HIGH = 16, 12     # pixels across and down
FRAMES = 6              # pictures in one film
PATCH = 4               # side of a patch -> 4 across x 3 down = 12 places a picture
TRACKS = (6, 8)         # the two tracks: top pixel row of the engine
ENGINE_W, ENGINE_H = 4, 2
SKY, GROUND = 0.66, 0.34
HILL, WINDOW = 0.46, 0.18
BRIGHT = 0.40           # brightness added by a lit part of an engine
DUST = 0.10             # specks on the window glass: fixed, and the same in every
                        # picture of a film. No rule can guess them from the places
                        # beside them; the picture before gives them for nothing.
GRAIN = 0.03            # the camera's grain, fresh in every picture

# Five steps, in pixels, between one picture and the next. Every timetable adds up
# to 5, so the first and the last picture put the engine in the same place for all
# four: the two end pictures on their own say nothing about the timetable.
RUNS = {
    "steady":     (1, 1, 1, 1, 1),
    "halting":    (1, 1, 0, 1, 2),
    "backing":    (1, 2, -1, 1, 2),
    "quickening": (0, 0, 1, 2, 2),
}
RUN_NAMES = list(RUNS)
TOTAL = 5

# Four engines, all with four lit parts, so brightness alone does not name them.
ENGINES = np.array([
    [[1, 1, 1, 1], [0, 0, 0, 0]],
    [[0, 0, 0, 0], [1, 1, 1, 1]],
    [[1, 1, 0, 0], [1, 1, 0, 0]],
    [[0, 0, 1, 1], [0, 0, 1, 1]],
], float)
STARTS = WIDE - ENGINE_W - TOTAL + 1      # 6 places the engine can start from


def backdrop(rng):
    """Sky, ground, two painted hills and three dark windows. Nothing in it moves."""
    y, x = np.mgrid[0:HIGH, 0:WIDE]
    horizon = int(rng.integers(4, 6))
    back = np.where(y < horizon, SKY, GROUND)
    for _ in range(2):
        peak = int(rng.integers(2, WIDE - 2)); height = int(rng.integers(2, 4))
        back = np.where((y >= horizon - height + np.abs(x - peak)) & (y < horizon),
                        HILL, back)
    for _ in range(3):
        r = int(rng.integers(0, max(1, horizon - 1))); c = int(rng.integers(0, WIDE - 1))
        back[r:r + 2, c:c + 2] = WINDOW
    return back + DUST * rng.standard_normal((HIGH, WIDE))


def columns(run, start):
    """Left column of the engine in each picture. Every run ends TOTAL to the right."""
    return start + np.concatenate([[0], np.cumsum(RUNS[run])])


def one_film(back, engine, run, start, track, rng):
    """FRAMES x HIGH x WIDE pictures with grain, and the same without it."""
    clean = np.repeat(back[None], FRAMES, 0).copy()
    sprite = ENGINES[engine] * BRIGHT
    for t, c in enumerate(columns(run, start)):
        clean[t, track:track + ENGINE_H, c:c + ENGINE_W] += sprite
    return clean + GRAIN * rng.standard_normal(clean.shape), clean


def make(world, displays, films_per_display):
    """Films of one world: pictures, clean pictures, engine, timetable, display."""
    rng = np.random.default_rng(world)
    films, cleans, tr, rn, dp = [], [], [], [], []
    for d in range(displays):
        back = backdrop(rng)
        for _ in range(films_per_display):
            t = int(rng.integers(len(ENGINES)))
            r = int(rng.integers(len(RUN_NAMES)))
            x, y = one_film(back, t, RUN_NAMES[r], int(rng.integers(STARTS)),
                            int(rng.choice(TRACKS)), rng)
            films.append(x); cleans.append(y); tr.append(t); rn.append(r); dp.append(d)
    return (np.array(films), np.array(cleans), np.array(tr),
            np.array(rn), np.array(dp))


def patches(films):
    """[n, FRAMES, HIGH, WIDE] -> [n, FRAMES, places, PATCH*PATCH]."""
    n, f = films.shape[0], films.shape[1]
    gy, gx = HIGH // PATCH, WIDE // PATCH
    v = films.reshape(n, f, gy, PATCH, gx, PATCH).transpose(0, 1, 2, 4, 3, 5)
    return v.reshape(n, f, gy * gx, PATCH * PATCH)


PLACES = (HIGH // PATCH) * (WIDE // PATCH)
