"""The small sums of the lesson, and the chance that the flowers are lost, from exact formulas."""
import numpy as np
from van import G, exact, hours_above, log_bell, one_bell, whole_nights

x, y = np.array([1., 2, 4]), np.array([2., 3, 7])
a, b, c, d = x.mean(), y.mean(), (x * x).mean(), (x * y).mean()
slope = (d - a * b) / (c - a * a)
print(f'averages of x, y, x*x, x*y: {a:.3f} {b:.3f} {c:.3f} {d:.3f}')
print(f'line from the averages: slope {slope:.3f}, start {abs(b - slope * a):.3f}; least squares: {np.polyfit(x, y, 1)[0]:.3f}')
for s in ([0, 3, 3], [1, 1, 4]):
    print(s, 'averages of v, v^2, v^3:', *(float(np.mean(np.power(s, p))) for p in (1, 2, 3)))
print('spread left after 1, 4, 16 readings at one place (belief before 1.5, noise 1):',
      *(f'{(1 / 1.5 ** 2 + n) ** -.5:.2f}' for n in (1, 4, 16)))
print('log score of the truth 6.5 under bells 6 +- 0.5, 6 +- 2, 4 +- 0.5:',
      *(f'{log_bell(6.5, m, s):.2f}' for m, s in ((6, .5), (6, 2), (4, .5))))

rng = np.random.default_rng(1)
print('\nThe same temperature read at 2 h and at 7 h: chance of more than 2 hours above 6 degrees')
print('world   read   whole nights   place by place   hours above 6: whole nights, place by place')
for world in ('steady', 'fault'):
    for t in np.arange(4, 7.01, 0.5):
        belief = exact(np.array([[8, 28]]), np.array([[t - 5, t - 5]]), world)
        whole = np.concatenate([hours_above(whole_nights(rng, belief, 4000)[0]) for _ in range(10)])
        m, s = one_bell(belief)
        alone = hours_above(m + s * rng.normal(size=(40000, G)))
        print(f'{world:7} {t:.1f}   {(whole > 2).mean():.2f}           {(alone > 2).mean():.2f}'
              f'             {whole.mean():.2f} +- {whole.std():.2f}, {alone.mean():.2f} +- {alone.std():.2f}')
