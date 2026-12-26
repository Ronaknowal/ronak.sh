"""E3: the synapse that tires (Neuronal Dynamics eq. 3.8), through a linear membrane at rest.
The three tests of a linear time-invariant system, the paired-input share, and the mean share of
regular and random trains. Writes e3.json. [ours]"""
import json, time
import numpy as np
import systems as S

DT = 0.1e-3
t0 = time.process_time()
k = np.arange(int(0.2 / DT)) * DT
H = np.exp(-k / S.TAU_M) - np.exp(-k / S.TAU_E)
H = S.PSP_PEAK * H / H.max()                    # one input's answer at rest, current-like (linear) [choice]


def answer(times, phi, seconds):
    """Voltage above rest: each input's answer at rest scaled by P_rel just before it.
    phi = 0 is the synapse that does not tire."""
    drive = np.zeros(int(round(seconds / DT)))
    sizes = S.release_shares(times, phi) if phi > 0 else np.ones(len(times))
    np.add.at(drive, np.round(np.asarray(times) / DT).astype(int), sizes)
    return np.convolve(drive, H)[:drive.size]


def poisson_times(rate, seconds, seed):
    rng = np.random.default_rng(seed)
    n = rng.poisson(rate * seconds)
    return np.sort(rng.uniform(0, seconds, n))


out = {'tests': {}, 'paired': {}, 'trains': {}}
print("E3. The synapse that tires: tau_P 500 ms (textbook), phi chosen [ours]")
print("\n1. the three tests, two independent 10 Hz trains A and B over 3 s; delay 137 ms")
A = poisson_times(10, 3.0, 7); Bt = poisson_times(10, 3.0, 8)
for phi in (0.0,) + S.PHIS:
    yA = answer(A, phi, 3.0); yB = answer(Bt, phi, 3.0)
    yAB = answer(np.sort(np.concatenate([A, Bt])), phi, 3.0)
    d = int(round(0.137 / DT))
    yD = answer(A + 0.137, phi, 3.0 + 0.137)
    delay_gap = float(np.abs(yD[d:d + yA.size] - yA).max())
    add_gap = float(np.abs(yAB - (yA + yB)).max() / np.abs(yAB).max())
    ratio = float((yA + yB).mean() / yAB.mean())
    out['tests'][str(phi)] = dict(delay_gap_mV=delay_gap, add_gap=add_gap, sum_over_joint=ratio)
    name = 'does not tire' if phi == 0 else f'phi {phi}'
    print(f"   {name:14s} delay test: largest gap {delay_gap:.1e} mV | adding test: largest gap {100*add_gap:5.1f}% of the "
          f"largest answer; mean of the summed answers / answer to both {ratio:.3f}")

print("\n2. two inputs d apart: the second answer as a share of the first, 1 - phi exp(-d/tau_P)")
for phi in S.PHIS:
    row = {}
    for d_ms in (10, 50, 200, 500, 1000, 2000):
        sh = S.release_shares([0.0, d_ms * 1e-3], phi)
        row[str(d_ms)] = float(sh[1])
    out['paired'][str(phi)] = row
    print(f"   phi {phi}: " + ', '.join(f"{d} ms {v:.3f}" for d, v in row.items()))

print("\n3. trains: mean share of P_rel; regular (formula) and random (10 seeds x 60 s against 1/(1 + phi R tau_P))")
for phi in S.PHIS:
    rows = {}
    for R in (1, 2, 5, 10, 20, 50):
        e = np.exp(-1.0 / (R * S.TAU_P))
        regular = (1 - e) / (1 - (1 - phi) * e)
        sims = [float(np.mean(S.release_shares(poisson_times(R, 60.0, 100 * R + s), phi))) for s in range(10)]
        formula = 1.0 / (1.0 + phi * R * S.TAU_P)
        rows[str(R)] = dict(regular=float(regular), random_formula=formula, random_sim=float(np.mean(sims)),
                            rel_gap=float(np.mean(sims) / formula - 1), overshoot=1.0 / formula)
    out['trains'][str(phi)] = rows
    print(f"   phi {phi}:")
    for R, v in rows.items():
        print(f"      {R:>3} Hz: regular {v['regular']:.3f}  random {v['random_sim']:.3f} (formula {v['random_formula']:.3f}, gap {100*v['rel_gap']:+.2f}%)"
              f"  first answer over-predicts the mean x{v['overshoot']:.2f}")

ok_delay = all(v['delay_gap_mV'] < 1e-9 for v in out['tests'].values())
ok_add = out['tests']['0.0']['add_gap'] < 1e-9 and all(out['tests'][str(p)]['add_gap'] > 0.10 for p in S.PHIS)
worst = max(abs(v['rel_gap']) for p in out['trains'].values() for v in p.values())
out['lines'] = {'E3a_delay': ok_delay, 'E3a_add': ok_add, 'E3b_worst_rel_gap': worst}
print("\nLINES")
print(f"E3a delay test passes for every synapse (gap below 1e-9 mV): {'HOLDS' if ok_delay else 'FAILS'}")
print(f"E3a adding test passes without tiring and fails (gap above 10%) at every phi: {'HOLDS' if ok_add else 'FAILS'}")
print(f"E3b random trains: largest gap to 1/(1 + phi R tau_P) {100*worst:.2f}% (within 1%): {'HOLDS' if worst < 0.01 else 'FAILS'}")
# Added after E3b failed, to test one explanation (the spread of 10 random trains), not a line:
# the same comparison on 100 other trains of 60 s per rate, with the spread of the 100 means.
print("\n4. added after E3b failed: 100 other random trains of 60 s (seeds 50000 + ...), mean share and its standard error")
out['added_100'] = {}
for phi in S.PHIS:
    for R in (5, 10, 50):
        trains = [poisson_times(R, 60.0, 50000 + 1000 * R + s) for s in range(100)]
        sims = np.array([np.mean(S.release_shares(t, phi)) for t in trains])
        late = np.array([np.mean(S.release_shares(t, phi)[t >= 1.0]) for t in trains])
        formula = 1.0 / (1.0 + phi * R * S.TAU_P)
        se = sims.std(ddof=1) / np.sqrt(sims.size)
        out['added_100'][f'{phi}_{R}'] = dict(mean=float(sims.mean()), se=float(se), formula=formula, rel_gap=float(sims.mean() / formula - 1),
                                            sd_one_train=float(sims.std(ddof=1)), late_mean=float(late.mean()),
                                            late_se=float(late.std(ddof=1) / np.sqrt(late.size)), late_rel_gap=float(late.mean() / formula - 1))
        print(f"   phi {phi}, {R:2d} Hz: {sims.mean():.4f} +/- {se:.4f} (one train of 60 s spreads by {sims.std(ddof=1):.4f}); formula {formula:.4f}; gap {100*(sims.mean()/formula-1):+.2f}%; leaving out the first second (the synapse starts rested): gap {100*(late.mean()/formula-1):+.2f}% (+/- {100*late.std(ddof=1)/np.sqrt(late.size)/formula:.2f})")
out['cpu_s'] = time.process_time() - t0
print(f"processor time {out['cpu_s']:.1f} s")
json.dump(out, open('e3.json', 'w'), indent=1)
