"""Practice 7: lost if more than two hours above 6 degrees WITHOUT A BREAK (at least nine readings in a row)."""
import numpy as np
from van import G, LIMIT, exact, one_bell, whole_nights


def longest_run(curves):
    run = best = np.zeros(len(curves), int)
    for j in range(G):
        run = np.where(curves[:, j] > LIMIT, run + 1, 0)
        best = np.maximum(best, run)
    return best


rng = np.random.default_rng(2)
belief = exact(np.array([[8, 28]]), np.array([[0.5, 0.5]]), 'fault')
whole = np.concatenate([longest_run(whole_nights(rng, belief, 4000)[0]) for _ in range(10)])
m, s = one_bell(belief)
alone = longest_run(m + s * rng.normal(size=(40000, G)))
for name, run in (('whole nights', whole), ('place by place', alone)):
    print(f'{name:15} chance of loss {(run >= 9).mean():.3f}, longest warm spell on average {run.mean() / 4:.2f} hours')
