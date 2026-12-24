"""From an essential matrix to the camera's movement, on made points."""
import numpy as np

from two_view import cross, four_choices, in_front, legal, project, rays, turn_error, turn_matrix

K = np.array([[800, 0, 319.5], [0, 800, 239.5], [0, 0, 1.0]])


def main():
    rng = np.random.default_rng(0)
    X = np.c_[rng.uniform(-1, 1, 100), rng.uniform(-.8, .8, 100), rng.uniform(2.5, 6, 100)]
    R, C = turn_matrix([0, -5, 0]), np.array([.4, 0, .1])              # 0.4 m right, 0.1 m ahead, 5 degrees
    t = -R @ C
    q1, q2 = rays(K, project(K, np.eye(3), np.zeros(3), X)), rays(K, project(K, R, t, X))
    noisy = cross(t) @ R + rng.normal(0, .01, (3, 3))
    print('Singular values of a noisy E', np.linalg.svd(noisy)[1].round(3), ' after the repair',
          np.linalg.svd(legal(noisy))[1].round(3))
    print('Four choices from the exact E: turn from camera 1, direction of t, points in front of both')
    for Rk, tk in four_choices(cross(t) @ R):
        print(f'  {turn_error(np.eye(3), Rk):6.1f} degrees   ({tk[0]:+.3f}, {tk[1]:+.3f}, {tk[2]:+.3f})'
              f'   {in_front(Rk, tk, q1, q2).sum():3d} of 100')
    print('  true t / |t|     (%+.3f, %+.3f, %+.3f)' % tuple(t / np.linalg.norm(t)))
    twice = project(K, R, 2 * t, 2 * X)
    print(f'Room and movement twice as large: pixels change by at most {np.abs(twice - project(K, R, t, X)).max():.0e}')


if __name__ == '__main__':
    main()
