"""The night of the opening story: 4.6, 5.7 and 5.4 degrees read after 2, 4.5 and 7 hours. Exact answers."""
import numpy as np
from van import G, T, exact, log_bell, lost, one_bell, whole_nights

rng = np.random.default_rng(11)
idx, y = np.array([[8, 18, 28]]), np.array([[4.6, 5.7, 5.4]]) - 5
for world in ('steady', 'fault'):
    belief = exact(idx, y, world)
    whole = np.concatenate([lost(whole_nights(rng, belief, 4000)[0]) for _ in range(50)])
    m, s = one_bell(belief)
    alone = lost(m + s * rng.normal(size=(200000, G)))
    nine = np.searchsorted(T, 9)
    print(f'{world:7} lost: whole nights {whole.mean():.3f}, place by place {alone.mean():.3f}'
          f'; at nine hours {5 + m[0, nine]:.2f} +- {s[0, nine]:.2f} degrees')
