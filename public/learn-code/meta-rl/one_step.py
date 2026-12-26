"""One policy-gradient step at the jetty, by hand: three first mornings."""
import numpy as np

places = ['north', 'east', 'third', 'fourth', 'fifth', 'hill']
chance = np.array([.30, .15, .15, .15, .15, .10])                    # the start
alpha, base = 4., 1.

print(' ' * 19 + '  '.join(f'{p:>6}' for p in places))
for name, choice, fish in (('north, nothing', 0, 0), ('east, 2 fish', 1, 2), ('the hill, 0 fish', 5, 0)):
    did = np.eye(6)[choice]                                          # 1 for what was done, else 0
    push = alpha * (fish - base) * (did - chance)
    new = chance * np.exp(push)
    new /= new.sum()
    print(f'{name:<19}' + '  '.join(f'{v:6.3f}' for v in new))
