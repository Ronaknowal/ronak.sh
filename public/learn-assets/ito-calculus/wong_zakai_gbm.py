"""Which calculus does a numerical method or a smooth noise model choose?

One Brownian path drives the written equation dX = a X dt + s X dW in three ways:
  * Euler-Maruyama freezes coefficients at the left of each step (the Ito reading);
  * Heun averages the start and a predicted end of each step (the Stratonovich reading);
  * an ordinary differential equation driven by the straight-line interpolation of the
    path (Wong-Zakai's smooth noise) is solved exactly.
Standard library only; one generator is created once and reused.
"""
import math
import random

A, S, X0, T = 0.1, 0.8, 1.0, 2.0
FINE = 4096


def brownian_increments(steps, horizon, seed):
    rng = random.Random(seed)
    h = horizon / steps
    return [math.sqrt(h) * rng.gauss(0.0, 1.0) for _ in range(steps)]


def group(increments, size):
    """Sum consecutive groups of fine increments into coarse increments (same path)."""
    return [sum(increments[i:i + size]) for i in range(0, len(increments), size)]


def euler_maruyama(increments, h):
    x = X0
    for dw in increments:
        x = x + A * x * h + S * x * dw
    return x


def heun(increments, h):
    x = X0
    for dw in increments:
        predicted = x + A * x * h + S * x * dw
        x = x + 0.5 * (A * x + A * predicted) * h + 0.5 * (S * x + S * predicted) * dw
    return x


def main():
    fine = brownian_increments(FINE, T, seed=7)
    w_end = sum(fine)
    ito = X0 * math.exp((A - S * S / 2) * T + S * w_end)
    stratonovich = X0 * math.exp(A * T + S * w_end)
    print(f"W(T)={w_end:.6f}  Ito exact {ito:.6f}  Stratonovich exact {stratonovich:.6f}")
    for n in (4, 16, 64, 256, 1024, 4096):
        coarse = group(fine, FINE // n)
        h = T / n
        em, hn = euler_maruyama(coarse, h), heun(coarse, h)
        # Smooth-noise ODE x' = A x + S x w'(t) with piecewise-linear w: x = X0 exp(A t + S w(t)).
        smooth = X0 * math.exp(A * T + S * sum(coarse))
        print(f"n={n:4d}: EM {em:.6f} (to Ito {em - ito:+.6f})  "
              f"Heun {hn:.6f} (to Stratonovich {hn - stratonovich:+.6f})  "
              f"smooth-noise ODE {smooth:.6f}")
    one_step_em = euler_maruyama([0.3], 0.25)
    one_step_heun = heun([0.3], 0.25)
    print(f"one step h=.25, dW=.3: EM {one_step_em:.6f}, Heun {one_step_heun:.6f}, "
          f"Stratonovich {math.exp(A * .25 + S * .3):.6f}, Ito {math.exp((A - S * S / 2) * .25 + S * .3):.6f}")


if __name__ == "__main__":
    main()
