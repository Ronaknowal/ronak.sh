"""The same solvers on a guided denoiser: exact predictions, right bump as the class."""
import numpy as np
from scipy.special import ndtri
from samplers import SOLVERS, grid, heun, steps_for
from two_bumps import MEANS, SDS, denoiser

u = (np.arange(400) + 0.5) / 400
start = 80.0 * ndtri(u)


def right_bump(x, sigma):
    m, v = MEANS[1], SDS[1] ** 2
    return m + v / (v + sigma**2) * (x - m)


def guided(w):
    return lambda x, s: denoiser(x, s) + w * (right_bump(x, s) - denoiser(x, s))


if __name__ == "__main__":
    for w in (1.0, 3.0, 7.5):
        D = guided(w)
        fine = heun(D, start, grid("karras 7", 2048))[0]
        # follow the fine path in small even steps of log sigma: slope of D - x, speed of D, reach of D
        sig = grid("even log sigma", 1000)[:-1]
        h, x, lowest, guesses = np.log(sig[0] / sig[1]), start, 0.0, []
        for s, s1 in zip(sig[:-1], sig[1:]):
            lowest = min(lowest, np.min((D(x + 1e-4 * s, s) - D(x - 1e-4 * s, s)) / (2e-4 * s) - 1))
            guesses.append(D(x, s))
            x = heun(D, x, [s, s1])[0]
        guesses = np.array(guesses)
        speed = np.abs(np.diff(guesses, axis=0) / h).max(0).mean()
        print(f"\nscale {w:g}: samples average {fine.mean():.3f}; largest guess D on the way {guesses.max():.2f}; "
              f"steepest slope of D - x {lowest:.2f}; fastest change of D per unit of log sigma, mean over starts {speed:.2f}")
        print("calls   " + "".join(f"{c:>9d}" for c in (7, 11, 15, 19, 31, 63, 127)))
        for name, f in SOLVERS.items():
            errors = [np.mean(np.abs(f(D, start, grid("karras 7", steps_for(name, c)))[0] - fine)) for c in (7, 11, 15, 19, 31, 63, 127)]
            print(f"{name:8s}" + "".join(f"{e:9.4f}" for e in errors))
