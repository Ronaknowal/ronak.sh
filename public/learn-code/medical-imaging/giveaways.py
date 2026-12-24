"""Can something simple tell the drawn patients with a nodule from those without? It should not. 400 patients kept for this check."""
import sys
import numpy as np
from scipy import ndimage as nd
from drawn_chest import draw, on_grid, scan


def auc(yes, no):
    """Chance that a patient with a nodule has the higher value; ties count half."""
    yes, no = np.asarray(yes)[:, None], np.asarray(no)[None]
    return float((yes > no).mean() + .5 * (yes == no).mean())


def interval(x, has, rng, times=1000):
    a, b = x[has], x[~has]
    r = [auc(rng.choice(a, len(a)), rng.choice(b, len(b))) for _ in range(times)]
    return np.percentile(r, [2.5, 97.5])


def look(seed):
    p = draw(seed); v = scan(p); lung, truth = on_grid(p)
    bright = (v > -300) & lung
    widest = max(2 * nd.distance_transform_edt(s, sampling=2.).max() for s in bright)
    parts = nd.label(bright)[1]
    row = {'mean HU, whole picture': v.mean(), 'mean HU, lung': v[lung].mean(), 'lung size': lung.sum(), 'body size': (v[20] > -500).sum(),
           'bright volume in the lung': bright.sum(), 'largest bright area in a slice': bright.sum((1, 2)).max(),
           'widest bright place in a slice': widest, 'number of bright parts': parts,
           '* number of vessels': len(p['tubes']), '* vessel ends inside the lung': sum(ends(p, t) for t in p['tubes']),
           '* longest vessel': max(np.linalg.norm(np.subtract(t[3:6], t[:3])) for t in p['tubes'])}
    return p['has'], row


def ends(p, t):
    n = 0
    for e in (t[:3], t[3:6]):
        i = [int(e[0] / 1.25), int(e[1] + 96), int(e[2] + 96)]
        n += all(0 <= k < s for k, s in zip(i, p['lung'].shape)) and bool(p['lung'][tuple(i)])
    return n


if __name__ == '__main__':
    first = int(sys.argv[1]) if len(sys.argv) > 1 else 300000
    count = int(sys.argv[2]) if len(sys.argv) > 2 else 400
    rows = [look(first + i) for i in range(count)]
    has = np.array([r[0] for r in rows]); rng = np.random.default_rng(0)
    print(f'{count} drawn patients, {has.sum()} with a nodule; 0.5 means the quantity tells nothing')
    print(f'{"quantity":34s}   AUC   95% interval over patients')
    for name in rows[0][1]:
        x = np.array([r[1][name] for r in rows], float); lo, hi = interval(x, has, rng)
        print(f'{name:34s}  {auc(x[has], x[~has]):.2f}   {lo:.2f} to {hi:.2f}')
    print('* taken from the drawing itself; a program that reads the picture cannot count these without telling tubes from balls')
