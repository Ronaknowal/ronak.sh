"""A point from two rays: by hand in a flat world, then in space, and what half a pixel does to it."""
import cv2
import numpy as np

from two_view import project, rays, triangulate, turn_matrix

K = np.array([[800, 0, 319.5], [0, 800, 239.5], [0, 0, 1.0]])


def flat_world():
    """Camera 1 at (0, 0) looks along Z. Camera 2 at (1, 0) is turned towards the point."""
    R, C = np.array([[.96, .28], [-.28, .96]]), np.array([1.0, 0])
    X, Z = R @ (np.array([.4, 2.0]) - C)
    print(f'camera 1 sees x_n = 0.2, u = {319.5 + 800 * .2:.2f}; camera 2 sees ({X:.3f}, {Z:.3f}), u = {319.5 + 800 * X / Z:.2f}')
    ray1, ray2 = np.array([.2, 1]), R.T @ np.array([X / Z, 1])
    Z1, Z2 = np.linalg.solve(np.c_[ray1, -ray2], C)
    print(f'second ray in room directions ({ray2[0]:.4f}, {ray2[1]:.4f}); Z1 = {Z1:.3f}, Z2 = {Z2:.3f}; point {Z1 * ray1}')


def main():
    flat_world()
    rng = np.random.default_rng(1)
    print('\nA point 4 m away, 0.5 pixel noise in both pictures, 4,000 draws')
    print('  baseline   angle between rays   median depth error   middle 90% of depths')
    for b in (.02, .05, .1, .2, .4, .8):
        X = np.c_[rng.uniform(-.5, .5, 4000), rng.uniform(-.8, .8, 4000), np.full(4000, 4.0)]
        angle = np.degrees(np.arctan(b / 4))
        R = turn_matrix([0, -angle, 0]); t = -R @ np.array([b, 0, 0])
        uv1 = project(K, np.eye(3), np.zeros(3), X) + rng.normal(0, .5, (4000, 2))
        uv2 = project(K, R, t, X) + rng.normal(0, .5, (4000, 2))
        Z = triangulate(np.eye(3, 4), np.c_[R, t], rays(K, uv1), rays(K, uv2))[:, 2]
        low, high = np.percentile(Z, [5, 95])
        print(f'  {b:6.2f} m   {angle:10.1f} degrees   {np.median(np.abs(Z - 4)):15.3f} m   {low:8.2f} to {high:.2f} m')
    theirs = cv2.triangulatePoints(np.eye(3, 4), np.c_[R, t], rays(K, uv1)[:, :2].T, rays(K, uv2)[:, :2].T)
    print(f'largest difference from cv2.triangulatePoints: {np.abs(theirs[2] / theirs[3] - Z).max():.0e} m')


if __name__ == '__main__':
    main()
