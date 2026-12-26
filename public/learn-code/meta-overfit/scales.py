"""Old kitchen scales: the invented world, the simple rules and the exact best answer.

A scale's error at load r (r = -1, 0, 1 for packets of 0.5, 1 and 1.5 kg) is
zero + stretch * r grams. One photo reads that error with noise. The photo also
shows the scale's look: 12 numbers.
"""
import numpy as np

SPREAD = np.array([40.0, 30.0])            # of the zero and of the stretch, in grams
LOOKS = 12
LOADS = np.array([-1.0, 0.0, 1.0])
LINE = np.stack([np.ones(3), LOADS], 1)    # two numbers -> errors at three loads
FIT = np.linalg.pinv(LINE)                 # three readings -> the scale's own line
FIT_NOISE = np.array([1 / 3, 1 / 2])       # variance of that line for noise variance 1
WEIGHT = np.array([1.0, 2 / 3])            # mean squared gap over the three loads

RIDGE = [0.1, 0.3, 1, 3, 10, 30, 100, 300, 1000]
LEFTOVER = [0, 25, 50, 100, 200, 400, 800, 1600, 3200, np.inf]


def make_world(seed, past, share, noise=30.0, photos=4, new=400, curved=False):
    r = np.random.default_rng(seed)
    direction = r.normal(size=(LOOKS, 2))
    direction /= np.linalg.norm(direction, axis=0)

    def draw(n):
        look = r.normal(size=(n, LOOKS))
        told = look @ direction
        if curved:
            told = (told ** 2 - 1) / np.sqrt(2)
        own = r.normal(size=(n, 2))
        return look, SPREAD * (np.sqrt(share) * told + np.sqrt(1 - share) * own)

    def photo(line, *more):
        clean = line @ LINE.T
        clean = clean.reshape(clean.shape + (1,) * len(more))
        return clean + r.normal(0, noise, (len(line), 3) + more)

    look, line = draw(past)
    world = dict(look=look, line=line, photos=photo(line, photos))
    world["new_look"], world["new_line"] = draw(new)
    world["new_examples"] = photo(world["new_line"])
    world["past_examples"] = photo(line)           # fresh photos of the past scales
    world["past_judge"] = photo(line, photos - 1)  # and more fresh photos of them
    world.update(direction=direction, share=share, noise=noise, curved=curved)
    return world


def own_line(readings):
    return readings @ FIT.T


def typical_miss(answer, truth):
    return float(np.sqrt((((answer - truth) ** 2) @ WEIGHT).mean()))


def noise_of_line(photos):
    """Variance of (zero, stretch) from one photo per packet, estimated from repeats."""
    return photos.var(axis=2, ddof=1).mean() * FIT_NOISE


def trust(leftover, v):
    return np.ones(2) if np.isinf(leftover) else leftover / (leftover + v)


def step(start, own, share):
    return start + share * (own - start)


def squares(look):
    i, j = np.triu_indices(look.shape[1])
    extra = look[:, i] * look[:, j]
    extra[:, i == j] = (extra[:, i == j] - 1) / np.sqrt(2)
    return np.concatenate([look, extra], 1)


class PlainModel:
    """A straight line from the look to (zero, stretch), for a list of ridge strengths."""

    def __init__(self, look, target):
        self.centre, self.mean = look.mean(0), target.mean(0)
        c = look - self.centre
        self.u, self.s, self.vt = np.linalg.svd(c, full_matrices=False)
        self.uy = self.u.T @ (target - self.mean)

    def start(self, look, ridge):
        if np.isinf(ridge):
            return np.repeat(self.mean[None], len(look), 0)
        b = self.vt.T @ ((self.s / (self.s ** 2 + ridge))[:, None] * self.uy)
        return self.mean + (look - self.centre) @ b


def list_rule(past_lines, own, v):
    """Weigh the past scales by how well each explains the examples."""
    gap = ((own[:, None] - past_lines[None]) ** 2 / (2 * v)).sum(2)
    w = np.exp(-(gap - gap.min(1, keepdims=True)))
    return w / w.sum(1, keepdims=True) @ past_lines


def exact_best(world):
    told = world["new_look"] @ world["direction"]
    if world["curved"]:
        told = (told ** 2 - 1) / np.sqrt(2)
    left = SPREAD ** 2 * (1 - world["share"])
    v = world["noise"] ** 2 * FIT_NOISE
    share = left / (left + v)
    return step(SPREAD * np.sqrt(world["share"]) * told, own_line(world["new_examples"]), share), share


def folds(n, k=5):
    return np.arange(n) % k                        # whole scales, never single photos


def choose(world, look=None, how="held-out"):
    """Pick ridge strength and trust from past scales only.

    how = "held-out": the start never saw the judged scales.
    how = "same photos": judged on the very photos the start was fitted to.
    how = "fresh photos": seen scales, but photos the start never saw.
    Returns {rule: (score, ridge, leftover)} and the full score table.
    """
    look = world["look"] if look is None else look
    photos = world["photos"]
    v = noise_of_line(photos)
    mean_line = own_line(photos.mean(2))
    ridges = RIDGE + [np.inf]
    if how == "fresh photos":
        example, judge = own_line(world["past_examples"]), own_line(world["past_judge"].mean(2))
    else:
        example, judge = own_line(photos[:, :, 0]), own_line(photos[:, :, 1:].mean(2))
    starts = np.zeros((len(ridges), len(look), 2))
    if how == "held-out":
        f = folds(len(look))
        for k in range(5):
            m = PlainModel(look[f != k], mean_line[f != k])
            for a, ridge in enumerate(ridges):
                starts[a, f == k] = m.start(look[f == k], ridge)
    else:
        m = PlainModel(look, mean_line)
        for a, ridge in enumerate(ridges):
            starts[a] = m.start(look, ridge)
    score = np.array([[typical_miss(step(s, example, trust(t, v)), judge) for t in LEFTOVER] for s in starts])

    def best(rows, cols):
        part = score[np.ix_(rows, cols)]
        a, b = np.unravel_index(part.argmin(), part.shape)
        return float(part[a, b]), ridges[rows[a]], LEFTOVER[cols[b]]

    every, last = list(range(len(RIDGE))), len(RIDGE)
    cols = list(range(len(LEFTOVER)))
    picked = {"average": best([last], [0]), "examples alone": best([last], [cols[-1]]),
              "pull": best([last], cols), "look alone": best(every, [0]), "look + trust": best(every, cols)}
    return picked, score


def answer(world, ridge, leftover, look=None, new_look=None):
    look = world["look"] if look is None else look
    new_look = world["new_look"] if new_look is None else new_look
    v = noise_of_line(world["photos"])
    start = PlainModel(look, own_line(world["photos"].mean(2))).start(new_look, ridge)
    return step(start, own_line(world["new_examples"]), trust(leftover, v)), trust(leftover, v)
