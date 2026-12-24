"""Bundle adjustment small enough to print: a flat world with 4 cameras and 5 points."""
import numpy as np

F, CENTRE = 800, 319.5
POINTS = np.array([[-.5, 2], [.5, 2.5], [0, 4], [.8, 3], [-.2, 3]])          # (X, Z) in metres
CAMERAS = np.array([[0, 0], [.4, 0], [.8, 0], [1.2, .1]])                    # all look along Z


def pixels(cameras, points):
    d = points[None] - cameras[:, None]
    return F * d[..., 0] / d[..., 1] + CENTRE


def unpack(v):
    """15 unknowns: cameras 2 to 4 without the X of camera 2, then five points. That X sets the size."""
    return np.r_[0, 0, .4, v[:5]].reshape(4, 2), v[5:].reshape(5, 2)


def slopes(f, v, h=1e-6):
    return np.array([(f(v + h * d) - f(v - h * d)) / (2 * h) for d in np.eye(len(v))]).T


def adjust(f, v, steps, mu=1e-3):
    """Damped Gauss-Newton: solve (J^T J + mu * its diagonal) step = -J^T e, and keep only steps that help."""
    history = [v]
    for _ in range(steps):
        e, J = f(v), slopes(f, v)
        A = J.T @ J
        step = np.linalg.solve(A + mu * np.diag(np.diag(A)), -J.T @ e)
        if np.sum(f(v + step)**2) < np.sum(e**2): v, mu = v + step, mu / 10
        else: mu *= 10
        history.append(v)
    return history


def main():
    noise = np.random.default_rng(3).normal(0, 1, (4, 5)).round(1)
    measured = pixels(CAMERAS, POINTS) + noise
    e = lambda v: (pixels(*unpack(v)) - measured).ravel()
    rms = lambda v: np.sqrt(np.mean(e(v)**2))
    truth = np.r_[0, .8, 0, 1.2, .1, POINTS.ravel()]
    J = slopes(e, truth)
    print(f'{J.shape[0]} pixel errors, {J.shape[1]} unknowns; {np.sum(np.abs(J) > 1e-6)} of {J.size} slopes are not zero')
    print('Table of slopes (rows: camera, point; x = not zero)')
    print('            c2 c3... c4...  p1    p2    p3    p4    p5')
    for r in range(0, 20, 5):
        for q in range(5):
            print(f'  cam {r // 5 + 1} pt {q + 1}  ' + ' '.join('x.'[int(abs(x) < 1e-6)] for x in J[r + q]))
    print('\nRMS pixel error after each step, from three different starts')
    for seed in range(3):
        rng = np.random.default_rng(seed)
        history = adjust(e, truth + np.r_[rng.normal(0, .08, 5), rng.normal(0, .1, 10)], 5)
        print('  ' + '  '.join(f'{rms(v):6.2f}' for v in history))
    cameras, points = unpack(history[-1])
    print(f'camera 4 ends at ({cameras[3, 0]:.3f}, {cameras[3, 1]:.3f}); truth (1.200, 0.100)')
    print(f'the true positions themselves have an RMS error of {rms(truth):.2f} pixels')
    print(f'everything twice as large: the pixels change by {np.abs(pixels(2 * CAMERAS, 2 * POINTS) - pixels(CAMERAS, POINTS)).max():.0e}')


if __name__ == '__main__':
    main()
