"""Walkers: a made-up family of tasks in which every answer can be computed.

One task is one person. Each person has a typical pace, in minutes per kilometre.
A recorded walk is that pace plus a chance part: hills, mud, a dog.
"""
import numpy as np

MU = 12.0          # average typical pace of the family
SIGMA_TASK = 1.5   # spread between people
SIGMA = 3.0        # spread of one person's walks
RUNNER_MU = 6.0    # average typical pace of the second group, used in beyond_a_line.py
K0 = SIGMA**2 / SIGMA_TASK**2   # the family is worth this many walks


def draw_people(rng, n_tasks, k=2, q=5, runners=False):
    """Return typical paces (n_tasks,), support walks (n_tasks, k) and query walks (n_tasks, q)."""
    centre = np.full(n_tasks, MU)
    if runners:
        centre[rng.random(n_tasks) < 0.5] = RUNNER_MU
    pace = rng.normal(centre, SIGMA_TASK)
    support = pace[:, None] + rng.normal(0, SIGMA, (n_tasks, k))
    query = pace[:, None] + rng.normal(0, SIGMA, (n_tasks, q))
    return pace, support, query


def adapt(theta, alpha, support):
    """The inner loop: one gradient step from theta on the support walks."""
    m = support.mean(axis=-1)
    return theta - alpha * (theta - m)


def avoidable_error(theta, alpha, k=2, mu=MU, sigma_task=SIGMA_TASK):
    """Expected squared error of adapt() over the whole family, minus the floor SIGMA**2."""
    return (1 - alpha) ** 2 * (sigma_task**2 + (theta - mu) ** 2) + alpha**2 * SIGMA**2 / k


def error_for_one(pace, alpha, k=2, theta=MU):
    """The same for one person with a known typical pace."""
    return (1 - alpha) ** 2 * (pace - theta) ** 2 + alpha**2 * SIGMA**2 / k


def best_weight(k):
    return k / (k + K0)


def outer_gradient(theta, alpha, support, query):
    """Slopes of the mean outer loss, half the squared error on the query walks."""
    m = support.mean(axis=-1)
    e = adapt(theta, alpha, support) - query.mean(axis=-1)
    return (e * (1 - alpha)).mean(), (e * (m - theta)).mean()


def outer_loss(theta, alpha, support, query):
    return 0.5 * ((adapt(theta, alpha, support)[:, None] - query) ** 2).mean()


if __name__ == "__main__":
    print(f"the family is worth K0 = {K0:g} walks")
    print("walks  weight  person alone  everyone  best mix")
    for k in (1, 2, 4, 12):
        w = best_weight(k)
        print(f"{k:5d}  {w:6.3f}  {SIGMA**2 / k:12.4f}  {SIGMA_TASK**2:8.4f}  {avoidable_error(MU, w, k):8.4f}")
    print("\ntypical miss for a 5 km walk after 2 walks, in minutes")
    for name, extra in (("person alone", 4.5), ("everyone", 2.25), ("best mix", 1.5)):
        print(f"{name:13s} {5 * np.sqrt(SIGMA**2 + extra):.1f}")

    print("\none outer step by hand")
    # two past people, Cleo and Ben: their first two walks, and the mean of their later walks
    support, query = np.array([[8.0, 10.0], [13.0, 15.0]]), np.array([[11.0], [13.0]])
    theta, alpha = 10.0, 0.5
    g_theta, g_alpha = outer_gradient(theta, alpha, support, query)
    print("adapted", adapt(theta, alpha, support), "slopes", g_theta, g_alpha)
    new_theta, new_alpha = theta - 0.4 * g_theta, alpha - 0.04 * g_alpha
    print(f"theta {new_theta:.2f}, alpha {new_alpha:.2f}")
    print(f"half the squared distance to the mean of the later walks: {outer_loss(theta, alpha, support, query):.4f}, then {outer_loss(new_theta, new_alpha, support, query):.4f}")
