"""Score a path: alignment, absolute error, relative error, and what each of them sees."""
import numpy as np


def align(P, Q, scale=False, transform=False):
    """Best turn, shift and (if asked) scale that take path P onto path Q, by least squares.

    Rows are camera centres. Returns the scale and the moved path."""
    p, q = P.mean(0), Q.mean(0)
    U, D, Vt = np.linalg.svd((Q - q).T @ (P - p))
    keep = np.ones(len(D)); keep[-1] = np.sign(np.linalg.det(U @ Vt))      # a turn, never a mirror image
    R = U @ np.diag(keep) @ Vt
    s = (D * keep).sum() / ((P - p)**2).sum() if scale else 1.0
    move = lambda x: s * (x - p) @ R.T + q
    return (s, move(P), move) if transform else (s, move(P))


def absolute_error(P, Q):
    """Root mean square distance between matching positions (align first)."""
    return np.sqrt(((P - Q)**2).sum(1).mean())


def relative_error(R, C, R_true, C_true, gap):
    """Compare the movement over `gap` frames, seen from the first of the two cameras: metres and degrees.

    R: world to camera. No alignment of place or direction is needed; C must already have the right size."""
    miss, turn = [], []
    for i in range(len(C) - gap):
        a, b = R[i] @ (C[i + gap] - C[i]), R_true[i] @ (C_true[i + gap] - C_true[i])
        extra = (R_true[i + gap] @ R_true[i].T).T @ (R[i + gap] @ R[i].T)
        miss.append(np.linalg.norm(a - b))
        cosine = (np.trace(extra) - 1) / 2 if len(extra) == 3 else extra[0, 0]
        turn.append(np.degrees(np.arccos(np.clip(cosine, -1, 1))))
    return np.sqrt(np.mean(np.square(miss))), np.sqrt(np.mean(np.square(turn)))


def square_walk(slip_at=None, slip=0.0, size=1.0, steps=40, step=0.5):
    """Flat walk round a 5 m square. slip: extra degrees turned at one step. Returns R and C."""
    heading, place, R, C = 0.0, np.zeros(2), [], []
    for k in range(steps + 1):
        if k in (10, 20, 30): heading += np.pi / 2
        if k == slip_at: heading += np.radians(slip)
        c, s = np.cos(heading), np.sin(heading)
        R.append([[c, s], [-s, c]]); C.append(place)
        place = place + size * step * np.array([c, s])
    return np.array(R), np.array(C)


def main():
    true = np.array([[0, 0], [1, 0], [2, 0], [2, 1], [2, 2.0]])
    found = np.array([[0, 0], [.5, 0], [1, 0], [1, .5], [.9, 1.0]])
    print('Five positions')
    print(f'  not aligned       {absolute_error(found, true):.3f}')
    for name, scale in (('rigid', False), ('with scale', True)):
        s, moved = align(found, true, scale)
        print(f'  {name:16s}  {absolute_error(moved, true):.3f}   (scale {s:.2f})')

    print('\nWalk round a 5 m square, 40 steps of 0.5 m; errors in metres')
    print('  mistake                      absolute, rigid  absolute, with scale  relative, 1 step          8 steps')
    R0, C0 = square_walk()
    for name, setting in (('5 degree slip at step 3', dict(slip_at=3, slip=5)),
                          ('5 degree slip at step 20', dict(slip_at=20, slip=5)),
                          ('5 degree slip at step 37', dict(slip_at=37, slip=5)),
                          ('every step 10% short', dict(size=.9))):
        R, C = square_walk(**setting)
        a, b = (absolute_error(align(C, C0, s)[1], C0) for s in (False, True))
        (c, turn), (d, _) = (relative_error(R, C, R0, C0, g) for g in (1, 8))
        print(f'  {name:28s} {a:15.3f}  {b:20.3f}  {c:7.3f}, {turn:.2f} deg  {d:15.3f}')

    print('\nHow a miss grows: 4,000 straight walks, 0.5 m per step, RMS miss in metres')
    print('  steps                          50     100     200     400')
    rng, n = np.random.default_rng(0), 400
    straight = np.stack([.5 * np.arange(1, n + 1), np.zeros(n)], -1)
    for name, turn, shift in (('0.2 degree random turn', .2, 0), ('5 mm random shift', 0, .005)):
        h = np.cumsum(rng.normal(0, np.radians(turn), (4000, n)), 1)
        steps = .5 * np.stack([np.cos(h), np.sin(h)], -1) + rng.normal(0, shift, (4000, n, 2))
        miss = np.linalg.norm(np.cumsum(steps, 1) - straight, axis=-1)
        print(f'  {name:26s}' + ''.join(f'{np.sqrt((miss[:, k - 1]**2).mean()):8.3f}' for k in (50, 100, 200, 400)))


if __name__ == '__main__':
    main()
