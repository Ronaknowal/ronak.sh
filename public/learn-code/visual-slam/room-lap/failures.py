"""What failure looks like in the numbers: blur, a blank wall, wide steps, and a moving body.

Pictures 0 and 2 of lap 1 are spoiled in different ways; the movement between them is known."""
import json
import pathlib
import sys

import cv2
import numpy as np

sys.dont_write_bytecode = True
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from room import K, Room, walk
from track import find_features, match
from two_view import direction_error, project, rays, refine, turn_error, turn_matrix


ORDERS, FAILED, ANSWERS = 120, 10, {}          # orders of the matches; degrees; every direction error


def movement(uv1, uv2, seed):
    """Draft by RANSAC, then refined. None if there are too few matches."""
    if len(uv1) < 8: return None
    order = np.random.default_rng(seed).permutation(len(uv1))
    a, b = uv1[order], uv2[order]
    cv2.setRNGSeed(seed + 1)
    E, ok = cv2.findEssentialMat(a, b, K, cv2.RANSAC, .999, 1.0)
    if E is None: return None
    _, R, t, _ = cv2.recoverPose(E[:3], a, b, K, mask=ok.copy())
    R, t = refine(R, t.ravel(), rays(K, a), rays(K, b), 800)
    return R, t, ok.ravel()[np.argsort(order)] > 0


def pair_row(name, first, second, truth, depth):
    (p1, d1), (p2, d2) = find_features([first, second])
    i, j = match(d1, d2)
    R, t = truth
    u, v = np.rint(p1[i]).astype(int).T                                  # where each point truly appears
    place = project(K, R, t, rays(K, p1[i]) * depth[v.clip(0, 479), u.clip(0, 639)][:, None])
    right = np.sum(np.linalg.norm(place - p2[j], axis=1) < 3)
    runs = [m for m in (movement(p1[i], p2[j], s) for s in range(ORDERS)) if m]
    if not runs:
        print(f'  {name:32s} {len(i):7d} {right:6d}   too few matches'); return
    agree = np.median([m[2].sum() for m in runs])
    off = [direction_error(m[1], t) for m in runs] if np.linalg.norm(t) > 1e-9 else None
    turn = np.median([turn_error(m[0], R) for m in runs])
    ANSWERS[name] = off
    print(f'  {name:32s} {len(i):7d} {right:6d} {agree:6.0f}   {turn:9.2f}   ' +
          (f'{np.median(off):6.2f} / {np.max(off):5.1f} / {ORDERS - np.sum(np.array(off) <= FAILED)}' if off else 'there is none'))


def main():
    room = Room(1); R, C = walk(1, room.size); noise = np.random.default_rng([1, 9])
    show = lambda k: room.picture(R[k], C[k], noise)
    truth = lambda k: (R[k] @ R[0].T, R[k] @ (C[0] - C[k]))
    (zero, depth), (two, _) = show(0), show(2)
    print(f'Rendered pictures; errors in degrees after refining, over {ORDERS} orders of the same matches')
    print(f"  {'second picture':32s} matches  right  agree   turn error   direction: median / worst / over {FAILED} degrees off")
    pair_row('0.2 m further on', zero, two, truth(2), depth)
    for width in (5, 11, 21, 41):
        streak = np.ones((1, width), np.float32) / width
        pair_row(f'the same, blurred over {width} pixels', zero, cv2.filter2D(two, -1, streak), truth(2), depth)
    for share in (.5, .75, .92):
        a, b = zero.copy(), two.copy(); rows = int(480 * share); a[:rows] = b[:rows] = 128
        pair_row(f'upper {share:.0%} blank in both', a, b, truth(2), depth)
    for k in (4, 8, 12):
        turn = turn_error(*(truth(k)[0], np.eye(3)))
        pair_row(f'{np.linalg.norm(truth(k)[1]):.1f} m further on, {turn:.0f} degrees', zero, show(k)[0], truth(k), depth)

    if len(sys.argv) > 1: json.dump(ANSWERS, open(sys.argv[1], 'w'))      # every direction error, if a file is named

    print('\nA moving body: 300 made matches, 0.5 pixel noise, 40 scenes, medians')
    print('  share on the body   direction error   agreeing on the body   agreeing on the still scene')
    for share in (0, .2, .4, .6, .8):
        out = []
        for seed in range(40):
            rng = np.random.default_rng(seed)
            X = rays(K, np.c_[rng.uniform(20, 620, 300), rng.uniform(20, 460, 300)]) * rng.uniform(2, 6, (300, 1))
            body = np.arange(300) < 300 * share
            X[body] = np.c_[rng.uniform(-.5, .5, body.sum()), rng.uniform(-.6, .6, body.sum()), rng.uniform(2.3, 2.9, body.sum())]
            later = X + body[:, None] * np.array([.25, 0, .1])
            R2 = turn_matrix([0, -4, 0]); t2 = -R2 @ np.array([.3, 0, .05])
            a = project(K, np.eye(3), np.zeros(3), X) + rng.normal(0, .5, (300, 2))
            b = project(K, R2, t2, later) + rng.normal(0, .5, (300, 2))
            _, t, ok = movement(a, b, seed)
            out.append([direction_error(t, t2), ok[body].mean() if share else np.nan, ok[~body].mean()])
        m = np.median(out, 0)
        print(f'  {share:17.0%}   {m[0]:7.1f} degrees   ' + (f'{m[1]:20.0%}' if share else f"{'-':>20s}") + f'   {m[2]:27.0%}')


if __name__ == '__main__':
    main()
