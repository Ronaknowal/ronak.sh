"""Send what you did not expect. The lookout's loudness readings go through a voice pipe that carries B bits per
reading (2**B levels over a range set by the arm). Loudness = 3 + x horn units, x an AR(1) series with SD 1 and the
stated correlation between successive readings; reading = loudness + gust noise of SD sn. 20,000 readings.
Arms (each gets the same range search on tuning seeds 101-110; scored on seeds 3201-3220):
  send raw:              quantise the reading over [0, top]                      (top searched)
  subtract the mean:     quantise reading - 3 over [-R, R]                       (R searched)
  the clean-air weight:  closed loop: prediction = 3 + w (last reconstruction - 3), w = the correlation; quantise
                         reading - prediction over [-R, R]; the receiver adds the same prediction back
  tuned residual:        the same with w searched from 0 to 1 in steps of 0.02
Score: RMS error of the reconstruction against the reading (and against the gust-free loudness).
Run: python -B residual.py   (writes residual.json)"""
import time
import numpy as np
from pclib import seeds, save

N, MEAN = 20000, 3.0
CORRS, NOISES, BITS = [0.5, 0.95], [0.0, 0.5, 1.0, 2.0], [3, 5]
R_GRID = np.geomspace(0.05, 10, 40)
TOP_GRID = np.geomspace(1, 25, 40)
W_GRID = np.round(np.arange(0, 1.0001, 0.02), 2)
TUNE = list(range(101, 111))


def series(seed, corr, sn):
    rng = np.random.default_rng(seed)
    e = rng.normal(0, np.sqrt(1 - corr ** 2), N)
    x = np.empty(N); x[0] = rng.normal()
    for t in range(1, N):
        x[t] = corr * x[t - 1] + e[t]
    clean = MEAN + x
    return clean + rng.normal(0, sn, N), clean


def quant(v, lo, hi, B):
    L = 2 ** B
    step = (hi - lo) / L
    q = np.clip(np.floor((v - lo) / step), 0, L - 1)
    return lo + (q + 0.5) * step


def closed_loop(r, w, R, B, keep=False):
    """r: (n_seed, N); w, R broadcastable to (n_seed, a, b). Returns summed squared errors (n_seed, a, b) and, if keep, the reconstruction at every step."""
    shape = np.broadcast(r[:, :1, None], w, R).shape
    prev = np.full(shape, MEAN)
    se_r = np.zeros(shape)
    rec_all = []
    for t in range(N):
        pred = MEAN + w * (prev - MEAN)
        rec = pred + quant(r[:, t][:, None, None] - pred, -R, R, B)
        se_r += (rec - r[:, t][:, None, None]) ** 2
        prev = rec
        if keep:
            rec_all.append(rec)
    return se_r, rec_all


def main():
    t0 = time.process_time()
    out = {'conditions': []}
    for corr in CORRS:
        for sn in NOISES:
            tune = [series(s, corr, sn) for s in TUNE]
            final = [series(s, corr, sn) for s in seeds()]
            rt = np.stack([a for a, _ in tune]); rf = np.stack([a for a, _ in final]); cf = np.stack([b for _, b in final])
            for B in BITS:
                cond = {'corr': corr, 'sn': sn, 'B': B}
                # memoryless arms: search, then score
                err_raw = np.array([[np.sqrt(np.mean((quant(r, 0, top, B) - r) ** 2)) for top in TOP_GRID] for r in rt]).mean(axis=0)
                top = TOP_GRID[np.argmin(err_raw)]
                err_mean = np.array([[np.sqrt(np.mean((MEAN + quant(r - MEAN, -R, R, B) - r) ** 2)) for R in R_GRID] for r in rt]).mean(axis=0)
                Rm = R_GRID[np.argmin(err_mean)]
                # closed loop: search w and R together on the tuning seeds
                se, _ = closed_loop(rt, W_GRID[None, :, None], R_GRID[None, None, :], B)
                score = np.sqrt(se / N).mean(axis=0)          # (w, R)
                iw, iR = np.unravel_index(np.argmin(score), score.shape)
                w_best, R_best = float(W_GRID[iw]), float(R_GRID[iR])
                iw_clean = int(np.argmin(np.abs(W_GRID - corr)))
                R_clean = float(R_GRID[np.argmin(score[iw_clean])])
                # finals
                rmse = lambda rec, ref: np.sqrt(np.mean((rec - ref) ** 2, axis=-1))
                raw_rec = quant(rf, 0, top, B); mean_rec = MEAN + quant(rf - MEAN, -Rm, Rm, B)
                _, rec_t = closed_loop(rf, np.array(w_best)[None, None, None], np.array(R_best)[None, None, None], B, keep=True)
                _, rec_c = closed_loop(rf, np.array(corr)[None, None, None], np.array(R_clean)[None, None, None], B, keep=True)
                rec_t = np.stack([r[:, 0, 0] for r in rec_t], axis=1); rec_c = np.stack([r[:, 0, 0] for r in rec_c], axis=1)
                cond.update({'top': float(top), 'R_mean': float(Rm), 'w_tuned': w_best, 'R_tuned': R_best, 'R_clean': R_clean,
                             'raw': rmse(raw_rec, rf).tolist(), 'mean': rmse(mean_rec, rf).tolist(),
                             'clean_air': rmse(rec_c, rf).tolist(), 'tuned': rmse(rec_t, rf).tolist(),
                             'raw_vs_clean': rmse(raw_rec, cf).tolist(), 'tuned_vs_clean': rmse(rec_t, cf).tolist()})
                # bits that sending raw needs to match the tuned residual (median over seeds), searched B = 2..12
                target = float(np.median(cond['tuned']))
                need = None
                for b2 in range(2, 13):
                    e2 = np.array([[np.sqrt(np.mean((quant(r, 0, t2, b2) - r) ** 2)) for t2 in TOP_GRID] for r in rt]).mean(axis=0)
                    t2 = TOP_GRID[np.argmin(e2)]
                    if np.median(rmse(quant(rf, 0, t2, b2), rf)) <= target:
                        need = b2; break
                cond['raw_bits_needed'] = need
                out['conditions'].append(cond)
                med = lambda k: float(np.median(cond[k]))
                print(f"correlation {corr}, gust SD {sn}, {B} bits: median RMSE raw {med('raw'):.3f}, minus mean {med('mean'):.3f}, "
                      f"clean-air weight {med('clean_air'):.3f}, tuned residual {med('tuned'):.3f} (w {w_best:.2f}); "
                      f"raw needs {need} bits to match")
    out['cpu_s'] = time.process_time() - t0
    save('residual', out)
    print(f"processor time {out['cpu_s']:.1f} s")


if __name__ == '__main__':
    main()
