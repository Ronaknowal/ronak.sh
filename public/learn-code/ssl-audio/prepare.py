"""Everything that needs no graphics card: worlds, the hand rule, names from sorted frames.

    python prepare.py FOLDER 101 102 ...        worlds as in the lesson
    python prepare.py FOLDER own=0 121 122 ...  control worlds: speakers without own deviations
"""
import os, sys, numpy as np, tapes

NAMES = 50
SHIFTS = np.arange(-3, 3.01, .5)                                 # in mel bands


def near(x, c):
    d = (x * x).sum(1)[:, None] - 2 * x @ c.T + (c * c).sum(1)
    return d.argmin(1), np.maximum(d.min(1), 0)


def heaps(x, C, seed, rounds=30, most=40000):
    """k-means: C centres for the rows of x (at most `most` of them, drawn at random)."""
    rng = np.random.default_rng(seed); x = x[rng.permutation(len(x))[:most]]
    c = x[:1]; d = near(x, c)[1]
    for _ in range(C - 1):                                       # k-means++: far rows are likelier to become centres
        new = x[[rng.choice(len(x), p=d / d.sum())]]; c = np.concatenate([c, new]); d = np.minimum(d, near(x, new)[1])
    for _ in range(rounds):
        a = near(x, c)[0]; c = np.stack([x[a == j].mean(0) if (a == j).any() else c[j] for j in range(C)])
    return c


def shift(x, s):
    """Move a spectrum s bands up or down, straight lines between bands."""
    at = np.clip(np.arange(x.shape[-1]) + s, 0, x.shape[-1] - 1); lo = np.minimum(at.astype(int), x.shape[-1] - 2)
    w = (at - lo).astype(x.dtype); return x[..., lo] * (1 - w) + x[..., lo + 1] * w


def best_shift(x, centres):
    """For every recording the shift whose frames lie closest to the common heaps."""
    fit = [near(shift(x, s).reshape(-1, x.shape[-1]), centres)[1].reshape(x.shape[:2]).mean(1) for s in SHIFTS]
    return np.argmin(fit, 0)


def straighten(x, k):
    return np.stack([shift(q, SHIFTS[j]) for q, j in zip(x, k)])


def hand_rule(few, C=NAMES, turns=4, seed=0):
    """Common heaps from a few recordings only. No writing is used, and nothing but these recordings."""
    y = few
    for _ in range(turns):
        c = heaps(y.reshape(-1, y.shape[-1]), C, seed, 15); y = straighten(few, best_shift(few, c))
    return c


def tell(names, sounds, C=NAMES):
    """Share of the uncertainty about the sound that the name removes (PNMI in the papers)."""
    t = np.zeros((C, tapes.SOUNDS)); np.add.at(t, (names.ravel(), sounds.ravel().astype(int)), 1); t /= t.sum()
    H = lambda p: -(p[p > 0] * np.log(p[p > 0])).sum()
    return 1 - (H(t) - H(t.sum(1))) / H(t.sum(0))


def file(folder, seed): return os.path.join(folder, f'world{seed}.npz')


def world(folder, seed, own=.05):
    lang = tapes.language(np.random.default_rng(seed)); keep = {'own': own}
    for part, (people, n) in {'a': (40, 1500), 'v': (10, 150), 't': (20, 300)}.items():
        raw, y, who, _ = tapes.tapes(seed, lang, people, n, 'avt'.index(part) + 1, own=own)
        keep |= {part + '_raw': raw, part + '_y': y, part + '_who': who, part: tapes.even_out(raw)}
    rule = hand_rule(keep['a'][:25])                             # the first written minute
    for part in 'avt':
        k = best_shift(keep[part], rule); keep[part + '_shift'] = k; keep[part + '_h'] = straighten(keep[part], k)
    for name, x in (('names', 'a'), ('names_h', 'a_h')):
        c = heaps(keep[x].reshape(-1, 24), NAMES, seed)
        for part in 'avt': keep[f'{part}_{name}'] = near(keep[part + x[1:]].reshape(-1, 24), c)[0].reshape(keep[part].shape[:2]).astype(np.int16)
    np.savez(file(folder, seed), **keep)
    people = tapes.speakers(np.random.default_rng([seed, 3]), 20, own=own)['stretch'][keep['t_who']]
    print(f"world {seed}: own deviations {own}, names tell {tell(keep['a_names'], keep['a_y']):.3f}, after the hand rule {tell(keep['a_names_h'], keep['a_y']):.3f}, "
          f"shift against true throat length, exam speakers: r = {np.corrcoef(SHIFTS[keep['t_shift']], np.log(people))[0, 1]:.2f}", flush=True)


if __name__ == '__main__':
    folder, rest = sys.argv[1], sys.argv[2:]; own = .05
    if rest[0].startswith('own='): own = float(rest.pop(0)[4:])
    os.makedirs(folder, exist_ok=True)
    for s in map(int, rest):
        if not os.path.exists(file(folder, s)): world(folder, s, own)
