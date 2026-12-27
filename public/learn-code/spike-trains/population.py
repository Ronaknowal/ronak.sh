"""From many trains to a matrix, and a ramp that no single trial has (section 8).

python population.py            writes population.json (data of the section's drawings) for seed 1801
python population.py 5          prints the matrix of seed 5 at 10 ms and 100 ms bins (practice 5)

The population: 40 cells over 1.2 s, one trial. Each cell fires at its own baseline; a few cells
join brief shared volleys and a few follow one slow rise, chosen at random by the seed. All
simulated; every number is a choice of this page.
"""
import json, os, sys
import numpy as np

DUR = 1.2


def population(seed, cells=40):
    rng = np.random.default_rng(seed)
    t = np.arange(0, DUR, 0.001) + 0.0005
    base = rng.uniform(2, 12, cells)
    R = np.tile(base[:, None], (1, t.size))
    volley_cells = rng.choice(cells, 10, replace=False)
    volley_times = np.sort(rng.uniform(0.15, 1.05, 3))
    for v in volley_times:
        R[volley_cells] += 400 * np.exp(-0.5 * ((t - v) / 0.004) ** 2)
    rest = np.setdiff1d(np.arange(cells), volley_cells)
    slow_cells = rng.choice(rest, 10, replace=False)
    start = rng.uniform(0.2, 0.6)
    R[slow_cells] += 25 * np.clip((t - start) / 0.4, 0, 1)
    spikes = [np.sort(t[rng.random(t.size) < R[c] * 0.001]) for c in range(cells)]
    return spikes, volley_cells.tolist(), volley_times.tolist(), slow_cells.tolist(), float(start)


def matrix(spikes, width):
    edges = np.arange(0, DUR + 1e-9, width)
    return np.array([np.histogram(s, edges)[0] for s in spikes])


def ramp(seed=1801, trials=30):
    """Every trial steps from 5 to 40 Hz at a time drawn uniformly on [0.3, 0.8] s."""
    rng = np.random.default_rng(seed)
    t = np.arange(0, DUR, 0.001) + 0.0005
    steps = rng.uniform(0.3, 0.8, trials)
    rates = np.where(t[None, :] >= steps[:, None], 40.0, 5.0)
    spikes = [t[rng.random(t.size) < r * 0.001] for r in rates]
    exact = 5 + 35 * np.clip((t - 0.3) / 0.5, 0, 1)
    edges = np.arange(0, DUR + 1e-9, 0.05)
    psth = np.array([np.histogram(s, edges)[0] for s in spikes]).sum(0) / (trials * 0.05)
    return {'steps_ms': (steps * 1000).round(1).tolist(), 'spikes_ms': [(s * 1000).round(1).tolist() for s in spikes[:12]],
            'mean_rate_10ms': rates.mean(0)[5::10].round(3).tolist(), 'exact_10ms': exact[5::10].round(3).tolist(),
            'psth_50ms': psth.round(3).tolist(), 'max_abs_mean_minus_exact': float(np.max(np.abs(rates.mean(0) - exact)))}


if __name__ == '__main__':
    if len(sys.argv) > 1:
        spikes = population(int(sys.argv[1]))[0]
        for width in [0.010, 0.100]:
            M = matrix(spikes, width)
            print(f'seed {sys.argv[1]}, bins of {width * 1000:g} ms: cells x bins = {M.shape}')
            for row in M:
                print(' '.join(f'{v:2d}' for v in row))
    else:
        spikes, vc, vt, sc, start = population(1801)
        out = {'spikes_ms': [(s * 1000).round(1).tolist() for s in spikes], 'volley_cells': vc, 'volley_ms': [round(v * 1000, 1) for v in vt],
               'slow_cells': sc, 'slow_start_ms': round(start * 1000, 1),
               'm10': matrix(spikes, 0.010).tolist(), 'm100': matrix(spikes, 0.100).tolist(), 'ramp': ramp()}
        here = os.path.dirname(os.path.abspath(__file__))
        with open(os.path.join(here, 'population.json'), 'w') as fh:
            json.dump(out, fh)
        print(f"seed 1801: 40 cells, {sum(len(s) for s in spikes)} spikes in 1.2 s; volleys at {', '.join(f'{v*1000:.0f}' for v in vt)} ms in {len(vc)} cells; slow rise from {start*1000:.0f} ms in {len(sc)} cells")
        print(f"ramp: 30 trials stepping at times uniform on 300-800 ms; largest gap between the trial average of the rates and the exact ramp: {out['ramp']['max_abs_mean_minus_exact']:.2f} Hz")
