"""Run a forward noising SDE backwards with an exact score.

Forward (variance-preserving) SDE: dX = -beta X/2 dt + sqrt(beta) dW, data N(M0, S0^2).
Every marginal p_t is Gaussian, so the score d/dx log p_t(x) = -(x - m_t) / v_t is exact.
Generation runs time from T back to 0 with either
  * the reverse SDE:            dx = [-beta x/2 - beta score] dt + sqrt(beta) dW_reversed
  * the probability-flow ODE:   dx = [-beta x/2 - (beta/2) score] dt
(dt is negative here). We report each process from two start laws: the exact p_T and
the practical N(0, 1). Standard library only.
"""
import math
import random

M0, S0, BETA, T = 2.0, 0.5, 2.0, 2.0
STEPS, SAMPLES = 512, 2000


def marginal(t):
    decay = math.exp(-BETA * t)
    return M0 * math.exp(-BETA * t / 2), S0 * S0 * decay + 1 - decay


def exact_targets(start_mean, start_var):
    """Continuous-time output law for each process (closed forms derived in the lesson)."""
    m_T, v_T = marginal(T)
    g = math.exp(-BETA * T / 2) * S0 * S0 / v_T          # SDE contracts a start error
    f = S0 / math.sqrt(v_T)                                # ODE transports it
    sde = (M0 + g * (start_mean - m_T), S0 * S0 + g * g * (start_var - v_T))
    ode = (M0 + f * (start_mean - m_T), S0 * S0 * start_var / v_T)
    return {"reverse SDE": sde, "probability-flow ODE": ode}


def drift(x, t, process):
    m, v = marginal(t)
    score = -(x - m) / v
    weight = 1.0 if process == "reverse SDE" else 0.5
    return -BETA * x / 2 - weight * BETA * score


def step_moments(start_mean, start_var, process):
    """Exact mean and variance after the 512 Euler steps (the recursions are linear)."""
    h = T / STEPS
    mu, var = start_mean, start_var
    for k in range(STEPS):
        t = T - k * h
        m, v = marginal(t)
        weight = 1.0 if process == "reverse SDE" else 0.5
        slope = BETA / 2 - weight * BETA / v          # d(drift)/dx, in reverse time
        mu = mu + h * (BETA / 2 * mu - weight * BETA * (mu - m) / v)
        var = (1 + h * slope) ** 2 * var + (BETA * h if process == "reverse SDE" else 0.0)
    return mu, var


def simulate(start_mean, start_var, process, seed):
    rng = random.Random(seed)
    h = T / STEPS
    out = []
    for _ in range(SAMPLES):
        x = start_mean + math.sqrt(start_var) * rng.gauss(0.0, 1.0)
        for k in range(STEPS):
            t = T - k * h
            x = x - h * drift(x, t, process)               # moving from t to t - h
            if process == "reverse SDE":
                x += math.sqrt(BETA * h) * rng.gauss(0.0, 1.0)
        out.append(x)
    mean = sum(out) / SAMPLES
    var = sum((x - mean) ** 2 for x in out) / (SAMPLES - 1)
    return mean, var, math.sqrt(var / SAMPLES), var * math.sqrt(2 / (SAMPLES - 1))


def main():
    m_T, v_T = marginal(T)
    print(f"p_T = N({m_T:.6f}, {v_T:.6f}); data N({M0}, {S0 * S0})")
    for label, start in (("exact p_T", (m_T, v_T)), ("N(0,1)", (0.0, 1.0))):
        targets = exact_targets(*start)
        for process, (tm, tv) in targets.items():
            em, ev = step_moments(*start, process)
            mean, var, se_mean, se_var = simulate(*start, process, seed=13)
            print(f"{label:9s} {process:21s} exact N({tm:.6f}, {tv:.6f}); "
                  f"{STEPS}-step bias ({em - tm:+.6f}, {ev - tv:+.6f}); "
                  f"sample N({mean:.4f} +- {se_mean:.4f}, {var:.4f} +- {se_var:.4f})")


if __name__ == "__main__":
    main()
