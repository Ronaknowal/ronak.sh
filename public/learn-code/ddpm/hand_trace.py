"""The reverse step by hand on the two-step example of forward_process.py:
the posterior q(x_1 | x_2, x_0), the same mean written with the noise, one
term of the bound for a wrong noise guess, and the weights L_simple drops."""
import numpy as np

from ddpm_core import Schedule, linear_betas

x0, beta = 0.8, {1: 0.1, 2: 0.2}
alpha = {t: 1 - b for t, b in beta.items()}
ab1, ab2 = alpha[1], alpha[1] * alpha[2]
# the two steps of forward_process.py, with noise draws 0.5 and -1.0
x1 = np.sqrt(alpha[1]) * x0 + np.sqrt(beta[1]) * 0.5
x2 = np.sqrt(alpha[2]) * x1 + np.sqrt(beta[2]) * -1.0
eps = (x2 - np.sqrt(ab2) * x0) / np.sqrt(1 - ab2)  # the single noise draw that reaches x_2 directly
print(f"x_1 = {x1:.4f}, x_2 = {x2:.4f}, merged noise eps = {eps:.4f}")

# q(x_1 | x_2, x_0): a normal whose mean mixes x_0 and x_2.
c0 = np.sqrt(ab1) * beta[2] / (1 - ab2)
c2 = np.sqrt(alpha[2]) * (1 - ab1) / (1 - ab2)
mu = c0 * x0 + c2 * x2
var = (1 - ab1) / (1 - ab2) * beta[2]
print(f"posterior mean = {c0:.4f} * x_0 + {c2:.4f} * x_2 = {mu:.4f}; variance beta_tilde_2 = {var:.4f} (sd {np.sqrt(var):.4f})")
print(f"the x_1 actually drawn, {x1:.4f}, is {(x1 - mu) / np.sqrt(var):.2f} sds from that mean")

# The same mean from the noise alone: x_0 is recovered exactly from x_2 and eps.
x0_back = (x2 - np.sqrt(1 - ab2) * eps) / np.sqrt(ab2)
mu_eps = (x2 - beta[2] / np.sqrt(1 - ab2) * eps) / np.sqrt(alpha[2])
print(f"from the true noise: x_0 = {x0_back:.4f}, mean = {mu_eps:.4f}")

# A network that guesses eps_hat = -0.3 instead.
guess = -0.3
x0_guess = (x2 - np.sqrt(1 - ab2) * guess) / np.sqrt(ab2)
mu_guess = (x2 - beta[2] / np.sqrt(1 - ab2) * guess) / np.sqrt(alpha[2])
kl = (mu - mu_guess) ** 2 / (2 * var)
weight = beta[2] ** 2 / (2 * var * alpha[2] * (1 - ab2))
print(f"guess eps_hat = {guess}: x_0 guess {x0_guess:.4f}, mean {mu_guess:.4f}")
print(f"KL between the two normals = {kl:.4f}; weight {weight:.4f} * (eps - eps_hat)^2 = {weight * (eps - guess) ** 2:.4f}")

# The weight of each step's term in the bound, for the linear schedule with T = 1000.
s = Schedule(linear_betas(1000))
print("\nweight of (eps - eps_hat)^2 in the bound, linear schedule, T = 1000")
print("    t   sigma^2 = beta_tilde   sigma^2 = beta")
for t in (2, 10, 100, 500, 1000):
    b, a, ab = float(s.beta[t]), float(s.alpha[t]), float(s.alpha_bar[t])
    print(f"{t:5d}   {b**2 / (2 * float(s.beta_tilde[t]) * a * (1 - ab)):18.4f}   {b / (2 * a * (1 - ab)):14.4f}")
