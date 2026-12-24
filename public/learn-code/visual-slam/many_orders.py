"""The movement between the two photographs, found again for 120 orders of the same matches.

    python many_orders.py 0 40     compute orders 0 to 39 and save every answer (some minutes)
    python many_orders.py          read the saved answers and print the table
"""
import json
import pathlib
import sys

import cv2
import numpy as np

from match_pair import BASELINE, F, K1, R_TRUE, T_TRUE, distance_from_truth, nearest_two, photographs
from two_view import direction_error, rays, refine, triangulate, turn_error

CASES = {'no ratio test': 9, 'ratio 0.8': .8}
FAILED = 10                                          # degrees between found and true direction of the step
HERE = pathlib.Path(__file__).resolve().parent


def one_order(order, uv1, uv2, miss, d):
    i = np.random.default_rng(order).permutation(len(uv1))
    uv1, uv2, miss, d = uv1[i], uv2[i], miss[i], d[i]
    cv2.setRNGSeed(order + 1)
    E, ok = cv2.findEssentialMat(uv1, uv2, K1, cv2.RANSAC, .999, 1.0)
    _, R, t, _ = cv2.recoverPose(E[:3], uv1, uv2, K1, mask=ok.copy())
    q1, q2, ok = rays(K1, uv1), rays(K1, uv2), ok.ravel() > 0
    R2, t2 = refine(R, t.ravel(), q1, q2, F)
    sure = ok & (miss < 3)                           # agreeing and right: compare their depths with the measured ones
    Z = triangulate(np.eye(3, 4), np.c_[R2, t2], q1[sure], q2[sure])[:, 2] * BASELINE
    Z_true = F * BASELINE / (d[sure] + 31.086)
    return dict(order=order, agree=int(ok.sum()), draft_turn=turn_error(R, R_TRUE), draft=direction_error(t, T_TRUE),
                turn=turn_error(R2, R_TRUE), refined=direction_error(t2, T_TRUE),
                depth=100 * np.median(np.abs(Z / Z_true - 1)), wrong=100 * np.mean(miss[ok & np.isfinite(miss)] >= 3))


def compute(first, last):
    left, right, shift, turn = photographs()
    uv1, uv2, ratio = nearest_two(left, right)
    miss, d = distance_from_truth(uv1, uv2, shift, turn)
    out = {name: [] for name in CASES}
    for order in range(first, last):
        for name, limit in CASES.items():
            k = ratio < limit
            out[name].append(one_order(order, uv1[k], uv2[k], miss[k], d[k]))
        (HERE / f'orders-{first}.json').write_text(json.dumps(out, default=float))


def show():
    parts = [json.loads(p.read_text()) for p in HERE.glob('orders-*.json')]
    print(f"{'':15s} orders  agree   direction of the step, degrees off: median / worst / failures")
    for name in CASES:
        rows = sorted((r for part in parts for r in part[name]), key=lambda r: r['order'])
        assert [r['order'] for r in rows] == list(range(len(rows)))
        get = lambda key: np.array([r[key] for r in rows])
        say = lambda e: f'{np.median(e):5.2f} / {e.max():6.2f} / {(e > FAILED).sum():3d}'
        print(f"{name:15s} {len(rows):6d} {np.median(get('agree')):6.0f}   draft {say(get('draft'))}   refined {say(get('refined'))}")
        print(f"    turn, degrees off:  draft {np.median(get('draft_turn')):.2f} / {get('draft_turn').max():.2f}"
              f"   refined {np.median(get('turn')):.2f} / {get('turn').max():.2f}")
        print(f"    depth of right matches off by {np.median(get('depth')):.1f}% (worst order {get('depth').max():.1f}%); "
              f"{np.median(get('wrong')):.1f}% of the agreeing matches that can be checked are wrong")
    print(f'A failure is a direction more than {FAILED} degrees off.')


if __name__ == '__main__':
    compute(*map(int, sys.argv[1:3])) if len(sys.argv) > 1 else show()
