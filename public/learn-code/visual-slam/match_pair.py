"""Find points in two photographs, match them, and count how many matches are right.

The Motorcycle pair (Middlebury 2014) comes with a measured shift for most pixels. We also turn the
right photograph by a known angle, so that the true movement between the pictures is known exactly."""
from math import ceil, comb, log

import cv2
import numpy as np
import skimage.data

F, BASELINE = 994.978, 0.193001
K1 = np.array([[F, 0, 311.193], [0, F, 254.877], [0, 0, 1]])
K2 = K1 + np.array([[0, 0, 31.086], [0, 0, 0], [0, 0, 0]])
R_TRUE = cv2.Rodrigues(np.radians([2.0, -5.0, 4.0]))[0]
T_TRUE = R_TRUE @ np.array([-1.0, 0, 0])


def photographs():
    left, right, shift = skimage.data.stereo_motorcycle()
    left, right = (cv2.cvtColor(p, cv2.COLOR_RGB2GRAY) for p in (left, right))
    turn = K1 @ R_TRUE @ np.linalg.inv(K2)
    return left, cv2.warpPerspective(right, turn, right.shape[::-1]), np.asarray(shift, float), turn


def nearest_two(left, right, name='SIFT'):
    finder, norm = {'SIFT': (cv2.SIFT_create(2000), cv2.NORM_L2),
                    'ORB': (cv2.ORB_create(2000), cv2.NORM_HAMMING)}[name]
    (ka, a), (kb, b) = (finder.detectAndCompute(p, None) for p in (left, right))
    pairs = cv2.BFMatcher(norm).knnMatch(a, b, k=2)
    uv1 = np.array([ka[m.queryIdx].pt for m, _ in pairs])
    uv2 = np.array([kb[m.trainIdx].pt for m, _ in pairs])
    return uv1, uv2, np.array([m.distance / max(n.distance, 1e-9) for m, n in pairs])


def distance_from_truth(uv1, uv2, shift, turn):
    """Pixels between the match and the measured place; NaN where no shift was measured."""
    v, u = np.rint(uv1[:, 1]).astype(int).clip(0, 499), np.rint(uv1[:, 0]).astype(int).clip(0, 740)
    d = np.where(np.isfinite(shift[v, u]), shift[v, u], np.nan)
    place = np.c_[uv1[:, 0] - d, uv1[:, 1], np.ones(len(d))] @ turn.T
    return np.linalg.norm(place[:, :2] / place[:, 2:] - uv2, axis=1), d


def main():
    left, right, shift, turn = photographs()
    for name in ('SIFT', 'ORB'):
        uv1, uv2, ratio = nearest_two(left, right, name)
        miss, _ = distance_from_truth(uv1, uv2, shift, turn)
        known = np.isfinite(miss)
        right_one = miss < 3
        print(f'{name}: {len(uv1)} nearest matches, {known.sum()} with a measured place; right = within 3 pixels')
        print('  ratio below   kept   right among kept   right matches kept')
        for limit in (9, .9, .8, .7, .6):
            keep = known & (ratio < limit)
            print(f"  {'no test' if limit == 9 else limit:>11}  {keep.sum():5d}  {right_one[keep].mean():16.1%}"
                  f"  {right_one[keep].sum() / right_one[known].sum():18.1%}")

    print('\nDraws needed for a 99% chance of at least one draw without a wrong match')
    print('  right matches   4 per draw   5 per draw   8 per draw')
    for w in (.9, .7, .5, .3):
        print(f'  {w:13.0%}' + ''.join(f'{ceil(log(.01) / log(1 - w**s)):13,d}' for s in (4, 5, 8)))
    rng, runs = np.random.default_rng(5), 4000
    print('  counted with 200 matches, 5 per draw, 4,000 runs:')
    for w, draws in ((.7, 26), (.5, 146)):
        wins = sum((rng.random((draws, 200)).argpartition(5, 1)[:, :5] < 200 * w).all(1).any() for _ in range(runs))
        exact = 1 - (1 - comb(int(200 * w), 5) / comb(200, 5))**draws
        print(f'    {w:.0%} right, {draws} draws: a clean draw in {wins / runs:.1%} of runs ({exact:.1%} exactly)')


if __name__ == '__main__':
    main()
