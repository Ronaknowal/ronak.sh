"""Worked checks for the changed practice cases (open after attempting them).

Each function reproduces one operation from the lesson with new inputs. Standard
library only.
"""
import math


def conditional_midpoint(left, right, h, z):
    return (left + right) / 2 + math.sqrt(h) / 2 * z


def euler_vector(x0, diffusion, increments):
    """Zero-drift Euler-Maruyama: x <- x + B dW with B indexed [state][driver]."""
    x = list(x0)
    for dw in increments:
        x = [x[i] + sum(diffusion[i][j] * dw[j] for j in range(len(dw))) for i in range(len(x))]
    return x


def transpose(matrix):
    return [list(row) for row in zip(*matrix)]


def ula_variance(h, s2):
    rho = 1 - h / s2
    return math.inf if abs(rho) >= 1 else 2 * h / (1 - rho * rho)


def zero_drift_quartic():
    """T14: coefficients a, b making x^4 + a t x^2 + b t^2 drift-free under dX = dW.

    The drift f_t + f_xx / 2 = (a + 6) x^2 + (2b + a) t vanishes identically when both
    coefficients are zero.
    """
    a = -6
    b = -a / 2
    return a, b


def quartic_energy(horizon):
    """T14: E int_0^T (4 W^3 - 12 s W)^2 ds from E W^6 = 15 s^3, E W^4 = 3 s^2, E W^2 = s."""
    per_cube = 16 * 15 - 2 * 4 * 12 * 3 + 144  # coefficient of s^3 in the expected square
    return per_cube, per_cube * horizon ** 4 / 4


def vp_marginal(t, m0, s0, beta):
    decay = math.exp(-beta * t)
    return m0 * math.exp(-beta * t / 2), s0 * s0 * decay + 1 - decay


def main():
    # T13: midpoint between W=-0.2 and W=0.6 over h=1 with z=-1.5
    middle = conditional_midpoint(-0.2, 0.6, 1.0, -1.5)
    print(f"T13 midpoint {middle:.4f}; half-step increments {middle + 0.2:.4f} and {0.6 - middle:.4f}")
    # T14: zero drift for W^4 + a t W^2 + b t^2, then the coefficient energy on [0, T]
    a, b = zero_drift_quartic()
    per_cube, energy = quartic_energy(1.0)
    print(f"T14 a={a} b={b:g}; E[(4W^3 - 12tW)^2] = {per_cube} t^3; energy on [0, 1] = {energy:g} (24 T^4)")
    # T15: generic Euler with a non-diagonal diffusion matrix, and the transpose mistake
    B = [[1.0, -2.0], [0.5, 1.0]]
    steps = [(0.2, 0.1), (-0.1, 0.3)]
    print("T15 terminal", [round(v, 6) for v in euler_vector((1.0, -1.0), B, steps)],
          "| with B transposed", [round(v, 6) for v in euler_vector((1.0, -1.0), transpose(B), steps)])
    print("T15 second driver zeroed", [round(v, 6) for v in euler_vector((1.0, -1.0), B, [(0.2, 0.0), (-0.1, 0.0)])])
    # T12: scalar Milstein for GBM with zero increments keeps -0.5 g g' h
    mu, sigma, y, h = 0.4, 0.3, 1.0, 0.25
    milstein = y + mu * y * h + 0.5 * sigma * sigma * y * (0.0 - h)
    print(f"T12 Milstein with dW=0: {milstein:.6f} versus drift-only Euler {y + mu * y * h:.6f}")
    # T17: ULA for U = x^2 / (2*4) at h = 0.2
    print(f"T17 ULA stationary variance {ula_variance(0.2, 4.0):.6f} (target 4), stable for h < {2 * 4.0}")
    # T18: score, flow velocity and reverse drift at t=0.5, x=1 (beta=2, data N(2, 0.25))
    m, v = vp_marginal(0.5, 2.0, 0.5, 2.0)
    score = -(1.0 - m) / v
    print(f"T18 m={m:.6f} v={v:.6f} score={score:.6f}; per unit of reverse time: "
          f"flow {1.0 + score:.6f}, reverse-SDE mean motion {1.0 + 2 * score:.6f}")


if __name__ == "__main__":
    main()
