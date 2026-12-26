"""The same two answers from ordinary tools: a line across people, and a random-intercept model."""
import numpy as np
import statsmodels.api as sm

from two_loops import learn
from walkers import draw_people

rng = np.random.default_rng(9000)
_, support, query = draw_people(rng, 1000)

alpha, height = np.polyfit(support.mean(axis=1), query.mean(axis=1), 1)
print(f"two loops:        theta {learn(support, query)[0]:.3f}, alpha {learn(support, query)[1]:.3f}")
print(f"numpy.polyfit:    theta {height / (1 - alpha):.3f}, alpha {alpha:.3f}")

walks = np.concatenate([support, query], axis=1)
person = np.repeat(np.arange(1000), 7)
model = sm.MixedLM(walks.ravel(), np.ones(7000), groups=person).fit()
k0 = model.scale / model.cov_re.item()
print(f"statsmodels:      theta {model.params[0]:.3f}, K0 {k0:.2f}, weight for 2 walks {2 / (2 + k0):.3f}")
