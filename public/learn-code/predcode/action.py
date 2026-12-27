"""Acting to make the prediction come true. The helmsman's offset x from the planned line (hundreds of m) is read as
y = x (+ reading noise); a cross-current pushes by 1 (hundreds of m per unit time) from t = 1.
Active inference: belief  d chi_hat/dt = eps_y - eps_chi,  eps_y = (y - chi_hat)/var_y,  eps_chi = chi_hat/var_chi
                  (the plan says: on the line, chi_p = 0);  action a_helm = -k_helm * eps_y;  dx/dt = a_helm + push.
Proportional control with the matched gain: dx/dt = -k_helm/(var_chi + var_y) * x + push.
Proportional control with gain 2 (the engineer's choice). Seeds 3201-3220 for the noisy runs.
Run: python -B action.py   (writes action.json)"""
import time
import numpy as np
from pclib import seeds, save

VAR_Y, K_HELM, T_END = 1.0, 2.0, 100.0
VAR_CHI_LIST = [0.1, 0.3, 1.0, 3.0, 10.0]


def run(kind, var_chi, dt, noise_sd=0.0, rng=None):
    n = int(T_END / dt)
    x = chi = 0.0
    xs = np.empty(n)
    for i in range(n):
        push = 1.0 if i * dt >= 1.0 else 0.0
        y = x + (rng.normal(0, noise_sd) if noise_sd else 0.0)   # reading noise, sd per step
        if kind == 'ai':
            eps_y = (y - chi) / VAR_Y
            eps_chi = chi / var_chi
            chi += dt * (eps_y - eps_chi)
            a = -K_HELM * eps_y
        elif kind == 'p_matched':
            a = -K_HELM / (var_chi + VAR_Y) * y
        else:
            a = -2.0 * y
        x += dt * (a + push)
        xs[i] = x
    return xs


def t90(xs, dt):
    final = xs[-1]
    # first time after which the path stays within 10 % of its final value
    inside = np.abs(xs - final) <= 0.1 * abs(final)
    last_out = np.where(~inside)[0]
    return float(((last_out[-1] + 1) if len(last_out) else 0) * dt)


def main():
    t0 = time.process_time()
    out = {'rows': []}
    for var_chi in VAR_CHI_LIST:
        row = {'var_chi': var_chi, 'theory': (var_chi + VAR_Y) / K_HELM}
        for dt in [0.01, 0.005]:
            ai, pm, p2 = run('ai', var_chi, dt), run('p_matched', var_chi, dt), run('p2', var_chi, dt)
            key = 'dt' if dt == 0.01 else 'half'
            row[key] = {'ai_final': float(ai[-1]), 'p_matched_final': float(pm[-1]), 'p2_final': float(p2[-1]),
                        'max_gap': float(np.max(np.abs(ai - pm))), 't90_ai': t90(ai, dt), 't90_p_matched': t90(pm, dt), 't90_p2': t90(p2, dt)}
            if dt == 0.01:
                step = int(0.5 / dt)
                row['path_ai'] = [float(v) for v in ai[::step][:61]]
                row['path_p'] = [float(v) for v in pm[::step][:61]]
        noisy = []
        for s in seeds():
            a = run('ai', var_chi, 0.01, noise_sd=0.1, rng=np.random.default_rng(s))
            p = run('p_matched', var_chi, 0.01, noise_sd=0.1, rng=np.random.default_rng(s))
            noisy.append({'seed': s, 'ai_mean_last20': float(a[-2000:].mean()), 'p_mean_last20': float(p[-2000:].mean())})
        row['noisy'] = noisy
        out['rows'].append(row)
        d = row['dt']
        print(f"prior variance {var_chi}: steady offset active inference {d['ai_final']:.4f}, matched P {d['p_matched_final']:.4f} "
              f"(theory {row['theory']:.4f}), P with gain 2 {d['p2_final']:.4f}; largest path gap {d['max_gap']:.3f}; "
              f"time to stay within 10 %: AI {d['t90_ai']:.2f}, matched P {d['t90_p_matched']:.2f}, P gain 2 {d['t90_p2']:.2f}; "
              f"half step: gap {row['half']['max_gap']:.3f}, AI final {row['half']['ai_final']:.4f}")
        print(f"  with reading noise: mean offset over the last 20 units, median of 20 seeds: AI {np.median([r['ai_mean_last20'] for r in noisy]):.3f}, "
              f"matched P {np.median([r['p_mean_last20'] for r in noisy]):.3f}")
    out['cpu_s'] = time.process_time() - t0
    save('action', out)
    print(f"processor time {out['cpu_s']:.1f} s")


if __name__ == '__main__':
    main()
