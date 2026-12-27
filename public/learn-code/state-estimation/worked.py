"""The page's worked arithmetic (instant). Writes worked.json; prints what the page shows.

1. one reading combined with a prediction (one hidden number)
2. the local-level model: the settled gain and the exponential smoother it becomes
3. the punchbag: two readers, one hidden angle and speed, four ticks traced (one behind the pillar)
4. observability: the rank of [C; CA] for a reader of the angle only
5. how many numbers the model and a window regression carry
All numbers are choices of the page, not measurements.
"""
import json
import numpy as np
from lds import kalman_filter, stationary_cov

out = {}
np.set_printoptions(precision=4, suppress=True)

# 1. one step, one hidden number
P_pred, var_v, y, m_pred = 2.0, 1.0, 1.8, 1.0          # predicted spread, reading spread, reading, prediction
K = P_pred / (P_pred + var_v)
m = m_pred + K * (y - m_pred)
P = (1 / P_pred + 1 / var_v) ** -1
out['one_step'] = dict(P_pred=P_pred, var_v=var_v, y=y, m_pred=m_pred, K=K, m=m, P=P)
print('1. prediction %.1f (spread %.1f), reading %.1f (spread %.1f)' % (m_pred, P_pred, y, var_v))
print('   gain K = %.4f, corrected %.4f, corrected spread %.4f' % (K, m, P))

# 2. local-level model: random walk read once
var_w, var_v = 0.1, 1.0
P_settled = (var_w + np.sqrt(var_w ** 2 + 4 * var_w * var_v)) / 2
K_settled = P_settled / (P_settled + var_v)
rng = np.random.default_rng(23)
x = np.cumsum(rng.normal(0, np.sqrt(var_w), 400))
yy = x + rng.normal(0, np.sqrt(var_v), 400)
f = kalman_filter(yy[:, None], np.eye(1), np.array([[var_w]]), np.eye(1), np.zeros(1), np.array([var_v]),
                  m0=np.zeros(1), P0=np.array([[4.0]]))
gains = [float(f['Pf'][t, 0, 0] / var_v) for t in range(400)]         # K_t = P_t|t / var_v for one reading
s = f['mf'][49, 0]; diff = 0.0
for t in range(50, 400):
    s = (1 - K_settled) * s + K_settled * yy[t]
    diff = max(diff, abs(s - f['mf'][t, 0]))
out['local_level'] = dict(var_w=var_w, var_v=var_v, P_settled=P_settled, K_settled=K_settled,
                          gains_first=gains[:8], gain_at_50=gains[49], smoother_vs_filter_after_50=diff)
print('2. local level, push variance %.1f, reading variance %.1f' % (var_w, var_v))
print('   settled predicted spread %.4f, settled gain %.4f' % (P_settled, K_settled))
print('   gains of the first bins: ' + ' '.join('%.3f' % g for g in gains[:8]))
print('   exponential smoother with weight %.4f against the filter, bins 50-399: largest gap %.1e' % (K_settled, diff))

# 3. the punchbag: angle and speed, read by two people through the window
turn, keep = 2 * np.pi / 10, 0.97
c, s_ = np.cos(turn), np.sin(turn)
A = keep * np.array([[c, s_], [-s_, c]])        # speed > 0: swinging further out; one tick turns out into fast
Q = (1 - keep ** 2) * np.eye(2)
C = np.array([[1.0, 0.0], [1.0, 0.0]])                    # both read the angle only, in stripe widths
d = np.zeros(2)
R = np.array([0.5 ** 2, 1.0 ** 2])                         # your blur, your friend's blur (SD 0.5 and 1.0)
Y = np.array([[0.9, 1.4], [0.6, 0.1], [np.nan, np.nan], [-0.5, -0.2]])
f = kalman_filter(Y, A, Q, C, d, R, m0=np.array([0.8, 0.0]), P0=np.diag([0.3, 0.3]))
ticks = []
for t in range(4):
    Pp, Pf = f['Pp'][t], f['Pf'][t]
    gain = None
    if not np.isnan(Y[t]).any():
        S = C @ Pp @ C.T + np.diag(R)
        gain = (Pp @ C.T @ np.linalg.inv(S)).tolist()
    pooled = None
    if gain is not None:
        w_ = 1 / R
        pooled = dict(mean=float((Y[t] * w_).sum() / w_.sum()), sd=float(np.sqrt(1 / w_.sum())))
    ticks.append(dict(tick=t, readings=[None if np.isnan(v) else float(v) for v in Y[t]], predicted=f['mp'][t].tolist(),
                      predicted_cov=Pp.tolist(), corrected_cov=Pf.tolist(), readings_pooled=pooled,
                      predicted_sd=np.sqrt(np.diag(Pp)).tolist(), gain=gain, corrected=f['mf'][t].tolist(),
                      corrected_sd=np.sqrt(np.diag(Pf)).tolist()))
    print('3. tick %d readings %s' % (t, 'hidden behind the pillar' if gain is None else '%.1f and %.1f' % tuple(Y[t])))
    print('   predicted angle %.3f speed %.3f (SD %.3f, %.3f)' % (*f['mp'][t], *np.sqrt(np.diag(Pp))))
    if gain is not None:
        print('   gain for your reading on the angle %.3f, on the speed %.3f; for your friend\'s %.3f, %.3f' % (gain[0][0], gain[1][0], gain[0][1], gain[1][1]))
    print('   corrected angle %.3f speed %.3f (SD %.3f, %.3f)' % (*f['mf'][t], *np.sqrt(np.diag(Pf))))
out['punchbag'] = dict(A=A.tolist(), Q=Q.tolist(), C=C.tolist(), R=R.tolist(), ticks=ticks,
                       spread=stationary_cov(A, Q).tolist())

# 4. observability
obs = {}
for name, AA in (('turn every 10 ticks', A), ('turn every 40 ticks', keep * np.array([[np.cos(2 * np.pi / 40), np.sin(2 * np.pi / 40)], [-np.sin(2 * np.pi / 40), np.cos(2 * np.pi / 40)]])), ('no turn', 0.99 * np.eye(2))):
    Ob = np.vstack([C[:1], C[:1] @ AA])
    obs[name] = dict(matrix=Ob.tolist(), rank=int(np.linalg.matrix_rank(Ob)))
    print('4. %s: [C; CA] = %s, rank %d' % (name, Ob.round(4).tolist(), obs[name]['rank']))
out['observability'] = obs

# 5. counting numbers
n, N = 2, 30
model = dict(A=n * n, Q=n * (n + 1) // 2, C=N * n, d=N, R=N)
total = sum(model.values()); free_T = n * n
out['counts'] = dict(model=model, total=total, identifiable=total - free_T,
                     window={str(L): N * N * L + N for L in (1, 2, 4, 8, 16, 32, 64)})
print('5. model numbers %s = %d; %d fixed only up to a change of hidden coordinates; %d identifiable' % (model, total, free_T, total - free_T))
print('   window regression numbers: ' + ', '.join('window %s: %d' % kv for kv in out['counts']['window'].items()))
json.dump(out, open('worked.json', 'w'), indent=1)
