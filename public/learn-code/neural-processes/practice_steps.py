"""Practice 5: chance that no two neighbouring readings of a steady night differ by more than 1.2 degrees."""
import numpy as np
from van import G, exact, one_bell, whole_nights
rng = np.random.default_rng(5)
belief = exact(np.array([[8, 28]]), np.array([[0.5, 0.5]]), 'steady')
whole = np.concatenate([whole_nights(rng, belief, 4000)[0] for _ in range(10)])
m, s = one_bell(belief)
alone = m + s * rng.normal(size=(40000, G))
for name, n in (('whole nights', whole), ('place by place', alone)):
    step = np.abs(np.diff(n, axis=1)).max(1)
    print(f'{name:15} calm in {(step <= 1.2).mean():.1%} of the nights, largest step on average {step.mean():.2f} degrees')
