"""Two cases that cannot start a map: a flat scene, and a camera that only turns."""
import cv2
import numpy as np

from two_view import direction_error, in_front, line_miss, project, rays, turn_error, turn_matrix

K = np.array([[800, 0, 319.5], [0, 800, 239.5], [0, 0, 1.0]])


def seen_points(rng, n, plane=None):
    """Points that camera 1 sees all over its picture, 2 to 6 m away or on one plane (normal n, distance a)."""
    q = rays(K, np.c_[rng.uniform(20, 620, n), rng.uniform(20, 460, n)])
    Z = rng.uniform(2, 6, n) if plane is None else plane[1] / (q @ plane[0])
    return q * Z[:, None]


def flat_scenes():
    """120 made scenes: 60 planes and movements, each with a step of 0.2 m and of 0.4 m."""
    both, rows = 0, []
    for step in (.2, .4):
        for seed in range(60):
            rng = np.random.default_rng(seed)
            n = np.array([rng.uniform(-.6, .6), rng.uniform(-.3, .3), 1.0]); n /= np.linalg.norm(n)
            X = seen_points(np.random.default_rng(seed), 100, (n, 3.5))
            R = turn_matrix(rng.uniform(-5, 5, 3)); C = rng.normal(size=3)
            t = -R @ (step * C / np.linalg.norm(C))
            uv1 = project(K, np.eye(3), np.zeros(3), X) + rng.normal(0, .5, (100, 2))
            uv2 = project(K, R, t, X) + rng.normal(0, .5, (100, 2))
            H, _ = cv2.findHomography(uv1, uv2, 0)
            q1, q2 = rays(K, uv1), rays(K, uv2)
            agree = lambda r, m: np.sum(np.abs(line_miss(r, m, q1, q2, 800)) < 1)
            _, turns, moves, normals = cv2.decomposeHomographyMat(H, K)
            found = [(direction_error(m, t), agree(r, m.ravel()))
                     for r, m, k in zip(turns, moves, normals)
                     if (q1 @ k > 0).mean() > .99 and in_front(r, m.ravel(), q1, q2).mean() > .9]
            if len(found) < 2: continue
            found.sort(); both += 1
            rows.append([agree(R, t), found[1][1], found[1][0]])
    rows = np.array(rows)
    print(f'120 flat scenes, 100 matches each: in {both} two different movements pass the points-in-front test')
    print(f'  agreeing matches on average: true movement {rows[:, 0].mean():.1f}, wrong movement {rows[:, 1].mean():.1f}')
    print(f'  wrong movement: direction off by {np.median(rows[:, 2]):.0f} degrees (median); '
          f'at least as many agreeing matches as the truth in {np.sum(rows[:, 1] >= rows[:, 0])} of {both}')


def one_matrix_or_not():
    print('\nShare of matches that one homography explains (within 2 pixels), 200 matches, 0.5 pixel noise')
    n = np.array([.3, .1, 1]) / np.linalg.norm([.3, .1, 1])
    for name, plane, C in (('wall, camera moves 0.4 m', (n, 3.5), (.4, 0, .05)),
                           ('points 2 to 6 m away, camera moves 0.4 m', None, (.4, 0, .05)),
                           ('points 2 to 6 m away, camera only turns', None, (0, 0, 0))):
        rng = np.random.default_rng(3)
        X, R = seen_points(rng, 200, plane), turn_matrix([1, -4, .5])
        t = -R @ np.array(C)
        uv1 = project(K, np.eye(3), np.zeros(3), X) + rng.normal(0, .5, (200, 2))
        uv2 = project(K, R, t, X) + rng.normal(0, .5, (200, 2))
        cv2.setRNGSeed(1)
        H, ok = cv2.findHomography(uv1, uv2, cv2.RANSAC, 2.0)
        print(f'  {name:42s} {ok.mean():6.1%}')
        inside = K @ (R + np.outer(t, n) / 3.5 if plane else R) @ np.linalg.inv(K)
        if plane or not any(C):
            corners = np.array([[[0, 0]], [[639, 0]], [[0, 479]], [[639, 479]]], float)
            gap = np.linalg.norm(cv2.perspectiveTransform(corners, H) - cv2.perspectiveTransform(corners, inside), axis=2)
            print(f"      differs from {'K (R + t n^T / a) K^-1' if plane else 'K R K^-1'} by at most {gap.max():.2f} pixels at the corners")
    E, ok = cv2.findEssentialMat(uv1, uv2, K, cv2.RANSAC, .999, 1.0)
    _, Re, te, _ = cv2.recoverPose(E[:3], uv1, uv2, K, mask=ok.copy())
    print(f'  turning camera, movement from E: {int(ok.sum())} of 200 agree, turn off by {turn_error(R, Re):.2f} degrees, '
          f'and a direction ({te[0, 0]:+.2f}, {te[1, 0]:+.2f}, {te[2, 0]:+.2f}) for a camera that never moved')


if __name__ == '__main__':
    flat_scenes()
    one_matrix_or_not()
