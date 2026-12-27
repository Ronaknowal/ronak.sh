"""Spike timing (STDP) on a spiking singer with 200 voices at 10 Hz. Run one part at a time:
  python -B e3_timing.py section   50 voices share entries (correlation .2), 150 sing alone; 900 s, 10 choirs
  python -B e3_timing.py rate      no section; voices at 10 Hz and at 20 Hz; 900 s, 5 choirs each,
                                   plus 20 s with the weights held at their start
  python -B e3_timing.py drift     leaders (sharing entries), echoes (10% copy each of the singer's
                                   notes after a delay of 5, 10, 20 or 40 ms) and voices alone;
                                   weights held at 0.046; 40 s, 10 choirs per delay
  python -B e3_timing.py echoes    the same choir with a 10 ms echo, the rule switched on; 900 s, 10 choirs
  python -B e3_timing.py balance   the section choir with A-tau-/A+tau+ = 0.95, 1.0, 1.05, 1.1; 300 s, 2 choirs each
Seeds 2901-2910. Time step 0.5 ms. Writes e3_<part>.json."""
import json, sys, time
import numpy as np
from stdp import simulate, correlogram

part = sys.argv[1]
SEEDS = list(range(2901, 2911))
DT = 0.5
SECTION = (np.arange(50), 0.2)
GROUPS = {'leaders': np.arange(50), 'echoes': np.arange(50, 100), 'alone': np.arange(100, 200)}
t0 = time.process_time()
res = dict(part=part, dt_ms=DT)


def shares(w, wmax):
    return dict(mean=float(w.mean() / wmax), above_90=float(np.mean(w > 0.9 * wmax)), below_10=float(np.mean(w < 0.1 * wmax)))


if part == 'section':
    o = simulate(SEEDS, 900, w0=0.05, section=SECTION, record_every_s=50, dt=DT)
    wm = o['w_max']
    res['runs'] = [dict(seed=s, section=shares(o['w'][i, :50], wm), rest=shares(o['w'][i, 50:], wm),
                        near_bounds=float(np.mean((o['w'][i] < 0.1 * wm) | (o['w'][i] > 0.9 * wm))),
                        post_rate_hz=float(o['post_rate_hz'][i]), w=o['w'][i].tolist()) for i, s in enumerate(SEEDS)]
    res['hist'] = o['hist']
    for r in res['runs']:
        print(f"choir {r['seed']}: section mean w/w_max {r['section']['mean']:.3f}, the rest {r['rest']['mean']:.3f}; within 10% of a bound {r['near_bounds']:.3f}; singer {r['post_rate_hz']:.1f} Hz over the run, {res['hist'][-1]['rate_hz'][SEEDS.index(r['seed'])]:.1f} Hz in the last 50 s")
elif part == 'rate':
    seeds = SEEDS[:5] * 2
    rates = np.array([10.0] * 5 + [20.0] * 5)
    frozen = simulate(seeds, 20, rate_hz=rates, w0=0.05, plastic=False, dt=DT)
    o = simulate(seeds, 900, rate_hz=rates, w0=0.05, record_every_s=50, dt=DT)
    last = np.array([np.mean([h['rate_hz'][i] for h in o['hist'][-6:]]) for i in range(10)])   # last 300 s
    res['runs'] = [dict(seed=s, input_hz=float(rates[i]), frozen_out_hz=float(frozen['post_rate_hz'][i]), settled_out_hz=float(last[i]),
                        mean_w=float(o['w'][i].mean() / o['w_max'])) for i, s in enumerate(seeds)]
    res['hist'] = o['hist']
    for r in res['runs']:
        print(f"choir {r['seed']} voices at {r['input_hz']:.0f} Hz: singer {r['frozen_out_hz']:.1f} Hz with weights held at the start, {r['settled_out_hz']:.1f} Hz over the last 300 s with the rule on; mean w/w_max {r['mean_w']:.3f}")
    a = np.array([r['settled_out_hz'] for r in res['runs']]); f = np.array([r['frozen_out_hz'] for r in res['runs']])
    res['settled_ratio'] = float(a[5:].mean() / a[:5].mean()); res['frozen_ratio'] = float(f[5:].mean() / f[:5].mean())
    print(f"20 Hz / 10 Hz: settled {res['settled_ratio']:.3f}, weights held {res['frozen_ratio']:.3f}")
elif part == 'drift':
    res['delays'] = []
    for delay in (5.0, 10.0, 20.0, 40.0):
        keep = delay == 10.0
        o = simulate(SEEDS, 40, w0=0.046, plastic=False, section=SECTION, echo=(GROUPS['echoes'], delay, 0.1),
                     bins_ms=(5, 10, 20, 50, 100), keep_spikes=keep, dt=DT)
        A_plus = 0.005 * o['w_max']
        rec = dict(delay_ms=delay, post_rate_hz=o['post_rate_hz'].tolist(), groups={})
        for g, idx in GROUPS.items():
            rec['groups'][g] = dict(stdp=(o['drift_per_s'][:, idx].mean(1) / A_plus).tolist(),
                                    rate_hz=o['pre_rate_hz'][:, idx].mean(1).tolist(),
                                    **{f'rate_rule_{b}ms': o[f'rate_rule_{b}ms'][:, idx].mean(1).tolist() for b in (5, 10, 20, 50, 100)})
        if keep:
            edges, h = correlogram(o['spikes_post0'], o['spikes_pre0'], GROUPS, 40)
            rec['correlogram'] = dict(edges_ms=edges.tolist(), pairs_per_s_per_ms={g: v.tolist() for g, v in h.items()},
                                      seed=SEEDS[0], drift_run0={g: float(o['drift_per_s'][0, idx].mean() / A_plus) for g, idx in GROUPS.items()})
        res['delays'].append(rec)
        print(f"echo delay {delay:g} ms: singer {np.median(o['post_rate_hz']):.1f} Hz (median of 10 choirs)")
        for g in GROUPS:
            G = rec['groups'][g]
            rr = '  '.join(f"{b} ms {np.median(G[f'rate_rule_{b}ms']):+.4f} (positive in {sum(v > 0 for v in G[f'rate_rule_{b}ms'])}/10)" for b in (5, 10, 20, 50, 100))
            print(f"  {g:8s} STDP drift {np.median(G['stdp']):+.3f} A+ per voice per s (positive in {sum(v > 0 for v in G['stdp'])}/10); voice rate {np.median(G['rate_hz']):.1f} Hz; rate rule: {rr}")
elif part == 'echoes':
    o = simulate(SEEDS, 900, w0=0.046, section=SECTION, echo=(GROUPS['echoes'], 10.0, 0.1), record_every_s=50, dt=DT)
    wm = o['w_max']
    res['runs'] = [dict(seed=s, post_rate_hz=float(o['post_rate_hz'][i]), **{g: shares(o['w'][i, idx], wm) for g, idx in GROUPS.items()}, w=o['w'][i].tolist())
                   for i, s in enumerate(SEEDS)]
    res['hist'] = o['hist']
    for r in res['runs']:
        print(f"choir {r['seed']}: leaders {r['leaders']['mean']:.3f}, echoes {r['echoes']['mean']:.3f}, alone {r['alone']['mean']:.3f} of w_max; singer {r['post_rate_hz']:.1f} Hz")
elif part == 'balance':
    ratios = np.repeat([0.95, 1.0, 1.05, 1.1], 2)
    seeds = SEEDS[:2] * 4
    o = simulate(seeds, 300, w0=0.05, section=SECTION, ratio=ratios, dt=DT)
    wm = o['w_max']
    res['runs'] = [dict(seed=s, ratio=float(ratios[i]), section=shares(o['w'][i, :50], wm), rest=shares(o['w'][i, 50:], wm),
                        post_rate_hz=float(o['post_rate_hz'][i])) for i, s in enumerate(seeds)]
    for r in res['runs']:
        print(f"ratio {r['ratio']:.2f} choir {r['seed']}: section {r['section']['mean']:.3f}, rest {r['rest']['mean']:.3f} of w_max (rest above 90%: {r['rest']['above_90']:.2f}); singer {r['post_rate_hz']:.1f} Hz")
res['cpu_s'] = round(time.process_time() - t0, 1)
json.dump(res, open(f'e3_{part}.json', 'w'))
print('processor seconds', res['cpu_s'])
