"""Score the success lines fixed before the final runs (research.md, section 6) from the saved runs.
Reads finals-wm-*.json, finals-ep-*.json, finals-cap-*.json, finals-forget-*.json, finals-sem-*.json in this folder.
Writes judge.json and prints every line with passed / failed."""
import json, glob, sys
import numpy as np

sys.stdout.reconfigure(encoding='utf-8')
T975 = {2: 4.302652730, 4: 2.776445105, 9: 2.262157163}       # t quantiles for 3, 5 and 10 runs
load = lambda pat: [json.load(open(f)) for f in sorted(glob.glob(pat))]
out, lines = {}, {}


def tint(v):
    v = np.asarray(v, float); m = v.mean()
    if len(v) < 2 or v.std(ddof=1) == 0:
        return float(m), [float(m), float(m)]
    h = T975[len(v) - 1] * v.std(ddof=1) / np.sqrt(len(v))
    return float(m), [float(m - h), float(m + h)]


# ---------------------------------------------------------------- working memory
WM = load('finals-wm-*.json')
def wm_rows(key):
    groups = {}
    for res in WM:
        for r in res[key]:
            k = tuple(r[c] for c in ('arm', 'tau_F', 'delay', 'amp') if c in r)
            groups.setdefault(k, []).append(r)
    rows = []
    for k, rs in groups.items():
        row = dict(zip([c for c in ('arm', 'tau_F', 'delay', 'amp') if c in rs[0]], k))
        for f in ('delay_decoder', 'ping_decoder', 'ping_decoder_distractor', 'delay_decoder_mean_rate_Hz', 'ping_decoder_mean_rate_Hz'):
            if f in rs[0]:
                row[f + '_seeds'] = [r[f] for r in rs]; row[f] = float(np.median(row[f + '_seeds']))
        rows.append(row)
    return rows
delay, wipe, dist = wm_rows('delay'), wm_rows('wipe'), wm_rows('distractor')
at = lambda arm, d, tF=1.5: next(r for r in delay if r['arm'] == arm and r['delay'] == d and r['tau_F'] == tF)
s15, p15 = at('silent', 1.5), at('persistent', 1.5)
lines['WM-L1'] = bool(s15['delay_decoder'] <= 0.40 and s15['ping_decoder'] >= 0.80 and p15['delay_decoder'] >= 0.95 and p15['ping_decoder'] >= 0.95)
wp = {r['arm']: r for r in wipe}
lines['WM-L2 (check)'] = bool(wp['persistent']['ping_decoder'] <= 0.40 and wp['silent']['ping_decoder'] >= 0.80)
def crossing(tF, level=0.6):
    pts = sorted((r['delay'], r['ping_decoder']) for r in delay if r['arm'] == 'silent' and r['tau_F'] == tF)
    for (d0, a0), (d1, a1) in zip(pts, pts[1:]):
        if a0 >= level > a1:
            return d0 + (a0 - level) / (a0 - a1) * (d1 - d0)
    return None
c15, c30 = crossing(1.5), crossing(3.0)
ratio = c30 / c15 if c15 and c30 else None
lines['WM-L3'] = bool(ratio is not None and 1.6 <= ratio <= 2.4)
dtc = [r for res in WM for r in res.get('dt_check', [])]
moves = []
for arm in ('persistent', 'silent'):
    a, b = [r for r in dtc if r['arm'] == arm and r['dt'] == 1e-3][0], [r for r in dtc if r['arm'] == arm and r['dt'] == 5e-4][0]
    for k in ('delay_1p5', 'wipe'):
        for f in ('delay_decoder', 'ping_decoder'):
            moves.append(abs(a[k][f] - b[k][f]))
lines['L-dt'] = bool(max(moves) <= 0.05)
margin = next(res['margin'] for res in WM if 'margin' in res)
out['wm'] = dict(delay=delay, wipe=wipe, distractor=dist, crossing_1p5=c15, crossing_3p0=c30, ratio=ratio,
                 dt_largest_move=float(max(moves)), dt_check=dtc, margin=margin, seeds=[r['seed'] for r in WM])
print(f"WM-L1 {'passed' if lines['WM-L1'] else 'failed'}: silent at 1.5 s delay decoder {s15['delay_decoder']:.3f}, ping {s15['ping_decoder']:.3f}; "
      f"persistent {p15['delay_decoder']:.3f} / {p15['ping_decoder']:.3f} (medians over {len(WM)} seeds)")
print(f"WM-L2 (check by construction) {'passed' if lines['WM-L2 (check)'] else 'failed'}: after the wipe persistent ping {wp['persistent']['ping_decoder']:.3f}, silent {wp['silent']['ping_decoder']:.3f}")
print(f"WM-L3 {'passed' if lines['WM-L3'] else 'failed'}: ping falls below 0.6 at {c15} s (tau_F 1.5) and {c30} s (tau_F 3.0); ratio {ratio}")
print(f"L-dt {'passed' if lines['L-dt'] else 'failed'}: largest change at dt 0.5 ms {max(moves):.3f}")

# ---------------------------------------------------------------- episodic
EP = load('finals-ep-*.json')
arms = ('lookup', 'direct', 'dense', 'sparse', 'fresh')
ep_rows = []
for i, base in enumerate(EP[0]['rows']):
    rs = [res['rows'][i] for res in EP]
    assert all((r['shared'], r['per_ctx'], r['damage']) == (base['shared'], base['per_ctx'], base['damage']) for r in rs)
    row = dict(shared=base['shared'], per_ctx=base['per_ctx'], damage=base['damage'],
               cue_overlap=float(np.mean([r['cue']['overlap'] for r in rs])), chance=base['cue']['chance_identity'])
    for a in arms:
        for f in ('identity', 'overlap', 'blend'):
            row[f'{a}_{f}'], row[f'{a}_{f}_ci'] = tint([r[a][f] for r in rs])
    row['sparse_minus_direct'], row['sparse_minus_direct_ci'] = tint([r['sparse']['identity'] - r['direct']['identity'] for r in rs])
    row['sparse_minus_dense'], row['sparse_minus_dense_ci'] = tint([r['sparse']['identity'] - r['dense']['identity'] for r in rs])
    ep_rows.append(row)
key = next(r for r in ep_rows if r['shared'] == 0.5 and r['per_ctx'] == 10 and r['damage'] == 0.2)
lines['EP-L1'] = bool(key['sparse_minus_direct'] >= 0.30 and key['sparse_minus_direct_ci'][0] > 0)
lines['EP-L2'] = bool(key['sparse_minus_dense_ci'][0] > 0)
lines['EP-L3'] = bool(all(r['lookup_identity'] >= r[f'{a}_identity'] - 1e-12 for r in ep_rows for a in arms[1:]))
out['ep'] = dict(rows=ep_rows, worlds=[res['seed'] for res in EP])
print(f"EP-L1 {'passed' if lines['EP-L1'] else 'failed'}: sparse - direct {key['sparse_minus_direct']:.3f} {np.round(key['sparse_minus_direct_ci'], 3).tolist()}")
print(f"EP-L2 {'passed' if lines['EP-L2'] else 'failed'}: sparse - dense {key['sparse_minus_dense']:.3f} {np.round(key['sparse_minus_dense_ci'], 3).tolist()}")
print(f"EP-L3 {'passed' if lines['EP-L3'] else 'failed'}: lookup at least every network arm in all {len(ep_rows)} settings")
for r in ep_rows:
    print(f"  shared {r['shared']} events/context {r['per_ctx']} damage {r['damage']}: " + ', '.join(f"{a} {r[a + '_identity']:.3f}" for a in arms))

# ---------------------------------------------------------------- capacity and forgetting
CAP = load('finals-cap-*.json')
levels = [r['a_code'] for r in CAP[0]['rows']]
cap_rows = []
mono = True
for res in CAP:
    inside = [(r['a_code'], r['P_max']) for r in res['rows'] if not r['at_grid_edge']]
    vals = [p for a, p in inside]
    mono &= all(b > a for a, b in zip(vals, vals[1:]))
for j, a in enumerate(levels):
    rs = [res['rows'][j] for res in CAP]
    cap_rows.append(dict(a_code=a, P_max=[r['P_max'] for r in rs], edge=[r['at_grid_edge'] for r in rs], scans=[r['scan'] for r in rs]))
lines['CAP-L1'] = bool(mono)
FG = load('finals-forget-*.json')
fg = []
for j, base in enumerate(FG[0]['rows']):
    rs = [res['rows'][j] for res in FG]
    fg.append(dict(w_max=base['w_max'], ages=base['ages'], recalled=np.mean([r['recalled'] for r in rs], 0).tolist(),
                   per_seed=[r['recalled'] for r in rs]))
out['cap'] = dict(rows=cap_rows, seeds=[r['seed'] for r in CAP]); out['forget'] = dict(rows=fg, seeds=[r['seed'] for r in FG])
print(f"CAP-L1 {'passed' if lines['CAP-L1'] else 'failed'}: " + '; '.join(f"a_code {r['a_code']}: {r['P_max']}{' (grid edge)' if any(r['edge']) else ''}" for r in cap_rows))
for r in fg:
    print(f"  forgetting w_max {r['w_max']}: " + ' '.join(f"{g}:{v:.2f}" for g, v in zip(r['ages'], r['recalled'])))

# ---------------------------------------------------------------- semantic
SEM = [r for r in load('finals-sem-*.json') if r['lr'] == 0.1]
LR = [r for r in load('finals-sem-*-lr*.json')]
sched = ['focused', 'interleaved', 'small-store replay', 'own-answer replay', 'hybrid']
def sem_summary(runs):
    s = {}
    for k in sched:
        o = [r['schedules'][k]['old_wrong'] for r in runs]; n = [r['schedules'][k]['new_wrong'] for r in runs]
        s[k] = dict(old=o, new=n, old_median=float(np.median(o)), new_median=float(np.median(n)), old_ci=tint(o)[1])
    for k in ('network', 'category_copy', 'nearest_item', 'lookup'):
        v = [r['haddock'][k] for r in runs]; s['haddock_' + k] = dict(values=v, median=float(np.median(v)))
    return s
S = sem_summary(SEM)
lines['SEM-L1'] = bool(S['focused']['old_median'] >= 0.30 and S['interleaved']['old_median'] <= 0.05)
lines['SEM-L2'] = bool(S['haddock_network']['median'] <= 1.0 and S['haddock_lookup']['median'] >= 2.0)
own_better = sum(r['schedules']['own-answer replay']['old_wrong'] < r['schedules']['focused']['old_wrong'] for r in SEM)
lines['SEM-L3'] = bool(own_better >= 8)
SL = sem_summary(LR)
lr_same = bool((SL['focused']['old_median'] >= 0.30 and SL['interleaved']['old_median'] <= 0.05) == lines['SEM-L1'] and
               (SL['haddock_network']['median'] <= 1.0 and SL['haddock_lookup']['median'] >= 2.0) == lines['SEM-L2'])
lines['SEM-lr check'] = lr_same
out['sem'] = dict(summary=S, own_better=int(own_better), seeds=[r['seed'] for r in SEM], lr=SL, lr_seeds=[r['seed'] for r in LR],
                  runs=[{k: r[k] for k in ('seed', 'base_epochs', 'epochs', 'first_right_at', 'haddock', 'schedules', 'absent_everywhere')} for r in SEM],
                  trace_3301=next(r['trace_every_10_epochs'] for r in SEM if r['seed'] == 3301),
                  representations_3301=next(r['representations'] for r in SEM if r['seed'] == 3301))
print(f"SEM-L1 {'passed' if lines['SEM-L1'] else 'failed'}: focused old {S['focused']['old_median']:.3f}, interleaved {S['interleaved']['old_median']:.3f} (medians, {len(SEM)} seeds)")
print(f"SEM-L2 {'passed' if lines['SEM-L2'] else 'failed'}: haddock network {S['haddock_network']['median']:.2f}, lookup {S['haddock_lookup']['median']:.2f}, "
      f"category copy {S['haddock_category_copy']['median']:.2f}, nearest item {S['haddock_nearest_item']['median']:.2f}")
print(f"SEM-L3 {'passed' if lines['SEM-L3'] else 'failed'}: own-answer replay below focused in {own_better} of {len(SEM)} seeds")
for k in sched:
    print(f"  {k:20s} old {S[k]['old_median']:.3f} new {S[k]['new_median']:.3f}")
print(f"SEM learning-rate check (lr 0.05, {len(LR)} seeds) {'passed' if lr_same else 'failed'}: focused old {SL['focused']['old_median']:.3f}, interleaved {SL['interleaved']['old_median']:.3f}, haddock {SL['haddock_network']['median']:.2f}")
out['lines'] = lines
json.dump(out, open('judge.json', 'w'), indent=1)
