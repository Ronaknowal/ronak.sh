"""E1: the spike band run three ways on the signalling lesson's waveforms. Deterministic.
Writes e1.json (every measure and the decimated traces the lab draws). [ours]"""
import json, sys, time
import numpy as np
from scipy import signal
import systems as S

ARMS = ('causal', 'same magnitude, no phase', 'forward-backward')
WINDOW = 0.3e-3            # the main trough is the lowest point within 0.3 ms of the raw trough [choice]


def measure(width, lo, order, fs=S.FS_FINE, window='full'):
    t, y = S.template(width, fs, window)
    pad = int(0.05 * fs)
    x = np.concatenate([np.zeros(pad), y, np.zeros(pad)])
    tt = (np.arange(x.size) - pad) / fs + t[0]          # 0 = the raw trough's neighbourhood
    i0 = int(np.argmin(x))
    onset = int(np.argmax(np.abs(x) > 1e-3))             # raw spike first passes 0.1 % of its depth
    w = int(round(WINDOW * fs))
    raw_peak = i0 + int(np.argmax(x[i0:]))
    out = {'raw_trough_to_peak_ms': (tt[raw_peak] - tt[i0]) * 1e3}
    # one-delay rule: shift by the causal filter's group delay at the waveform's spectral peak
    f = np.fft.rfftfreq(x.size, 1.0 / fs)
    fpk = float(f[1 + np.argmax(np.abs(np.fft.rfft(x))[1:])])
    # summed over the second-order sections: one transfer function of order 8 at 200 kHz loses its digits
    gd = [sum(signal.group_delay((sec[:3], sec[3:]), w=[fpk], fs=fs)[1][0] for sec in S.band_sections(lo, order, fs))]
    out['spectral_peak_Hz'] = fpk
    out['one_delay_rule_us'] = float(gd[0] / fs * 1e6)
    traces = S.three_ways(x, lo, order, fs)
    for arm in ARMS:
        z = traces[arm]
        j = i0 - w + int(np.argmin(z[i0 - w:i0 + w + 1]))
        g = int(np.argmin(z))
        k = j + int(np.argmax(z[j:j + int(2e-3 * fs)]))
        out[arm] = dict(
            trough_shift_us=float((tt[j] - tt[i0]) * 1e6),
            depth_kept=float(-z[j]),
            deepest_moves_us=float((tt[g] - tt[i0]) * 1e6),
            deepest_is_filter_made=bool(abs(tt[g] - tt[i0]) > WINDOW),
            rebound_over_trough=float(z[k] / -z[j]),
            trough_to_peak_ms=float((tt[k] - tt[j]) * 1e3),
            precursor=float(np.abs(z[:onset]).max()),
            abs_peak=float(np.abs(z).max()),
        )
    # decimated trace for the lab: -1 ms to +3 ms around the raw trough, every 20 microseconds
    keep = np.arange(i0 - int(1e-3 * fs), i0 + int(3e-3 * fs) + 1, int(20e-6 * fs))
    if window != 'full':
        return out
    out['trace'] = {'t_ms': [round(float(tt[i] - tt[i0]) * 1e3, 3) for i in keep],
                    'raw': [round(float(x[i]), 4) for i in keep],
                    **{arm: [round(float(traces[arm][i]), 4) for i in keep] for arm in ARMS}}
    return out


def loss(narrow, broad, alpha):
    """Share of tissue in which the broad cell is audible less than the narrow one (the signalling
    lesson's formula: tissue goes with the cube of the listening radius, radius as depth^(1/alpha))."""
    return 1.0 - (broad / narrow) ** (3.0 / alpha)


if __name__ == '__main__':
    t0 = time.process_time()
    res = {'cases': []}
    for order in S.ORDERS:
        for lo in S.LOWER_CORNERS:
            for width in S.WIDTHS:
                m = measure(width, lo, order)
                m.update(order=order, lo=lo, width=width)
                res['cases'].append(m)
                m = measure(width, lo, order, window='cut')
                m.update(order=order, lo=lo, width=width)
                res.setdefault('cases_cut', []).append(m)
    cases = res['cases']
    get = lambda o, lo, w: next(c for c in cases if c['order'] == o and c['lo'] == lo and c['width'] == w)
    print('E1. The spike band run three ways (band lo-6000 Hz, Butterworth, order per edge) [ours]')
    print('The waveform on its full window (-3 to +6 ms); the same table for the cut copy follows the lines.')
    print('widths, trough to peak (ms):', ', '.join(f"{w}: {get(2, 300.0, w)['raw_trough_to_peak_ms']:.3f}" for w in S.WIDTHS))
    print(f"{'order':>5} {'lo':>5} {'width':>5} | {'causal shift':>12} {'depth':>6} {'deepest':>8} {'reb/tr':>6} | "
          f"{'same-mag shift':>14} {'depth':>6} {'pre':>6} | {'fwd-bwd shift':>13} {'depth':>6} {'pre':>6} | {'one-delay':>9}")
    for c in cases:
        ca, sm, fb = (c[a] for a in ARMS)
        print(f"{c['order']:5d} {c['lo']:5.0f} {c['width']:5.2f} | {ca['trough_shift_us']:+10.0f}us {ca['depth_kept']:6.3f} "
              f"{ca['deepest_moves_us']:+7.0f}us {ca['rebound_over_trough']:6.2f} | {sm['trough_shift_us']:+12.0f}us {sm['depth_kept']:6.3f} "
              f"{sm['precursor']:6.3f} | {fb['trough_shift_us']:+11.0f}us {fb['depth_kept']:6.3f} {fb['precursor']:6.3f} | {c['one_delay_rule_us']:+7.0f}us")

    # check against the signalling lesson. Its band is a weight on each frequency, 1/(1+(lo/f)^4) x 1/(1+(f/hi)^4):
    # |H|^2 of an analog second-order Butterworth high-pass times low-pass, i.e. forward-backward of order 2.
    def n3_mask(x, fs, lo=300.0, hi=S.BAND_HI):
        f = np.maximum(np.fft.rfftfreq(x.size, 1.0 / fs), 1e-9)
        return np.fft.irfft(np.fft.rfft(x) / (1 + (lo / f) ** 4) / (1 + (f / hi) ** 4), n=x.size)
    n3 = {}
    for w in (0.35, 0.9):
        t, y = S.template(w, 20000.0, 'cut')
        x = np.zeros(2000); x[1000:1000 + y.size] = y
        mask20 = float(np.abs(n3_mask(x, 20000.0)).max())
        digital20 = float(np.abs(S.three_ways(x, 300.0, 2, 20000.0)['forward-backward']).max())
        t, y = S.template(w, S.FS_FINE, 'cut')
        x = np.zeros(40000); x[20000:20000 + y.size] = y
        mask200 = float(np.abs(n3_mask(x, S.FS_FINE)).max())
        digital200 = float(np.abs(S.three_ways(x, 300.0, 2)['forward-backward']).max())
        n3[str(w)] = dict(mask_20k=mask20, digital_20k=digital20, mask_200k=mask200, digital_200k=digital200)
    res['check_signalling'] = n3
    print("\ncheck against the signalling lesson (largest deflection kept, forward-backward, order 2, 300-6000 Hz):")
    for w, c in n3.items():
        print(f"   width {w}: its weight on a 20 kHz grid {c['mask_20k']:.4f} (exact.json: {'0.9399' if w == '0.35' else '0.7363'}); "
              f"a sampled filter at 20 kHz {c['digital_20k']:.4f}; on our 200 kHz grid the weight {c['mask_200k']:.4f} and the filter {c['digital_200k']:.4f}")
    print("   (at 20 kHz the sampled filter's upper corner, 6 kHz, is bent towards the grid's limit; at 200 kHz the two agree)")

    # grid check: the order-2, 300 Hz row at 400 kHz
    fine = {w: measure(w, 300.0, 2, 400000.0) for w in S.WIDTHS}
    res['grid_check'] = {str(w): {a: {k: fine[w][a][k] for k in ('trough_shift_us', 'depth_kept', 'precursor')} for a in ARMS} for w in S.WIDTHS}
    print('grid check at 400 kHz (order 2, 300 Hz): ' + '; '.join(
        f"{w}: causal {fine[w]['causal']['depth_kept']:.3f}, fwd-bwd {fine[w]['forward-backward']['depth_kept']:.3f}, pre {fine[w]['forward-backward']['precursor']:.3f}" for w in S.WIDTHS))

    # tissue loss of the broad against the narrow waveform (alpha 2 and 3), two readings of "depth"
    res['tissue_loss'] = {}
    for arm in ARMS:
        n, b = get(2, 300.0, 0.35)[arm], get(2, 300.0, 0.9)[arm]
        res['tissue_loss'][arm] = {'trough': {a: loss(n['depth_kept'], b['depth_kept'], a) for a in (2, 3)},
                                   'largest deflection': {a: loss(n['abs_peak'], b['abs_peak'], a) for a in (2, 3)}}
    print('\ntissue in which the broad cell is audible less than the narrow one, 300 Hz order 2, alpha 2:')
    for arm in ARMS:
        L = res['tissue_loss'][arm]
        print(f"   {arm:26s} reading the trough {100*L['trough'][2]:5.1f}%   reading the largest deflection {100*L['largest deflection'][2]:5.1f}%")

    # success lines fixed in research.md, section 6; judged on the full waveform and on the cut copy
    def lines(cs, tag):
        g = lambda o, lo, w: next(c for c in cs if c['order'] == o and c['lo'] == lo and c['width'] == w)
        e1a = sum(abs(c['one_delay_rule_us'] - c['causal']['trough_shift_us']) > 50 for c in cs)
        e1b = max(abs(c['same magnitude, no phase']['trough_shift_us']) for c in cs)
        e1c = sum(c['causal']['depth_kept'] < c['same magnitude, no phase']['depth_kept'] for c in cs)
        e1d = g(2, 300.0, 0.9)['forward-backward']['precursor']
        jumps = sum(c['causal']['deepest_is_filter_made'] for c in cs)
        print(f"\nLINES ({tag})")
        print(f"E1a one-delay rule off by more than 50 us in {e1a} of 27 causal cases (at least 14): {'HOLDS' if e1a >= 14 else 'FAILS'}")
        print(f"E1b same magnitude, no phase: largest trough shift {e1b:.0f} us (within 20 in all 27): {'HOLDS' if e1b <= 20 else 'FAILS'}")
        print(f"E1c causal keeps less depth than same magnitude, no phase in {e1c} of 27 (at least 24): {'HOLDS' if e1c >= 24 else 'FAILS'}")
        print(f"E1d forward-backward precursor, broad, 300 Hz, order 2: {e1d:.3f} of the depth (at least 0.05): {'HOLDS' if e1d >= 0.05 else 'FAILS'}")
        print(f"(not a line) causal: the deepest point is a filter-made lobe in {jumps} of 27 cases")
        return {'E1a': e1a, 'E1b': e1b, 'E1c': e1c, 'E1d': e1d, 'causal_jumps': jumps}
    res['cut_tail_broad'] = float(S.template(0.9, S.FS_FINE, 'cut')[1][-1])
    print(f"\nthe cut copy of the broad waveform ends at {res['cut_tail_broad']:.3f} of the depth, 1.4 ms after its trough")
    res['lines'] = lines(cases, 'full waveform')
    res['lines_cut'] = lines(res['cases_cut'], 'the cut copy')
    print('\nthe cut copy, the same table:')
    for c in res['cases_cut']:
        ca, sm, fb = (c[a] for a in ARMS)
        print(f"{c['order']:5d} {c['lo']:5.0f} {c['width']:5.2f} | {ca['trough_shift_us']:+10.0f}us {ca['depth_kept']:6.3f} "
              f"{ca['deepest_moves_us']:+7.0f}us {ca['rebound_over_trough']:6.2f} | {sm['trough_shift_us']:+12.0f}us {sm['depth_kept']:6.3f} "
              f"{sm['precursor']:6.3f} | {fb['trough_shift_us']:+11.0f}us {fb['depth_kept']:6.3f} {fb['precursor']:6.3f} | {c['one_delay_rule_us']:+7.0f}us")
    res['cpu_s'] = time.process_time() - t0
    print(f"processor time {res['cpu_s']:.1f} s")
    json.dump(res, open('e1.json', 'w'), indent=1)
