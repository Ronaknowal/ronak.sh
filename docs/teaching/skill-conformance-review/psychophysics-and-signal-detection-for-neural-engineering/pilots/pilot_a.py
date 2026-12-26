"""Pilot A: the pinch of salt. Did the taster's sense change, or her willingness to say 'salty'?

Two sessions; each arm decides 'sense improved' by its own usual one-sided test at 5 %.
Equal-variance and unequal-variance worlds. All numbers are [choice] or [ours].
"""
import sys, time
import numpy as np
from scipy.stats import norm

t0 = time.process_time()
Z95 = norm.ppf(0.95)


def session(rng, R, mu, k, sig_s, n_sig, n_blank, n_2afc, lapse, rating_offsets):
    """Simulate R sessions. Returns dict of per-session statistics (arrays of length R)."""
    s = rng.normal(mu, sig_s, (R, n_sig))
    b = rng.normal(0.0, 1.0, (R, n_blank))
    # lapses: a random answer
    ls = rng.random((R, n_sig)) < lapse
    lb = rng.random((R, n_blank)) < lapse
    ys = np.where(ls, rng.random((R, n_sig)) < 0.5, s > k)
    yb = np.where(lb, rng.random((R, n_blank)) < 0.5, b > k)
    hits = ys.sum(1); fas = yb.sum(1)
    # ratings: 6 categories cut at k + offsets (the person's whole scale moves with k)
    cuts = k + np.asarray(rating_offsets)
    rs = np.searchsorted(cuts, s); rb = np.searchsorted(cuts, b)
    # 2AFC: two spoons, one salted; choose the larger (interval bias 0 here)
    s2 = rng.normal(mu, sig_s, (R, n_2afc)); b2 = rng.normal(0, 1, (R, n_2afc))
    l2 = rng.random((R, n_2afc)) < lapse
    c2 = np.where(l2, rng.random((R, n_2afc)) < 0.5, s2 > b2)
    return dict(hits=hits, fas=fas, rs=rs, rb=rb, c2=c2.sum(1))


def auc_from_ratings(rs, rb, ncat=6):
    # nonparametric area (ties count 1/2) from category counts, per session
    R = rs.shape[0]
    cs = np.stack([(rs == j).sum(1) for j in range(ncat)], 1).astype(float)
    cb = np.stack([(rb == j).sum(1) for j in range(ncat)], 1).astype(float)
    below_b = np.cumsum(cb, 1) - cb  # blanks strictly below category j
    num = (cs * (below_b + 0.5 * cb)).sum(1)
    return num / (rs.shape[1] * rb.shape[1])


def hanley_se(A, n1, n0):
    q1 = A / (2 - A); q2 = 2 * A * A / (1 + A)
    v = (A * (1 - A) + (n1 - 1) * (q1 - A * A) + (n0 - 1) * (q2 - A * A)) / (n1 * n0)
    return np.sqrt(np.maximum(v, 1e-12))


def stats(d, n_sig, n_blank, n_2afc):
    H = d["hits"] / n_sig; F = d["fas"] / n_blank
    Hl = (d["hits"] + 0.5) / (n_sig + 1); Fl = (d["fas"] + 0.5) / (n_blank + 1)
    zH, zF = norm.ppf(Hl), norm.ppf(Fl)
    dp = zH - zF
    var_dp = Hl * (1 - Hl) / (n_sig * norm.pdf(zH) ** 2) + Fl * (1 - Fl) / (n_blank * norm.pdf(zF) ** 2)
    pc = (d["hits"] + n_blank - d["fas"]) / (n_sig + n_blank)
    auc = auc_from_ratings(d["rs"], d["rb"])
    p2 = d["c2"] / n_2afc
    return dict(
        H=(H, H * (1 - H) / n_sig),
        PC=(pc, pc * (1 - pc) / (n_sig + n_blank)),
        HmF=(H - F, H * (1 - H) / n_sig + F * (1 - F) / n_blank),
        dprime=(dp, var_dp),
        AUC=(auc, hanley_se(auc, n_sig, n_blank) ** 2),
        twoAFC=(p2, p2 * (1 - p2) / n_2afc),
    )


def claim_rate(s1, s2):
    out = {}
    for a in s1:
        m1, v1 = s1[a]; m2, v2 = s2[a]
        se = np.sqrt(np.maximum(v1 + v2, 1e-12))
        out[a] = float(np.mean((m2 - m1) / se > Z95))
    return out


def run(seed, sig_s, lapse, R=4000, n_sig=50, n_blank=50, n_2afc=50):
    offs = [-1.0, -0.5, 0.0, 0.5, 1.0]
    conds = {
        "C0 nothing changes":        ((1.0, 1.0), (1.0, 1.0)),
        "C1 willingness only":       ((1.0, 1.0), (1.0, 0.5)),
        "C2 sense only":             ((1.0, 1.0), (1.5, 1.0)),
        "C3 sense up, more cautious": ((1.0, 1.0), (1.5, 1.6)),
        "C4 willingness, cautious":  ((1.0, 1.0), (1.0, 1.5)),
    }
    rng = np.random.default_rng(seed)
    res = {}
    for name, ((mu1, k1), (mu2, k2)) in conds.items():
        a = stats(session(rng, R, mu1, k1, sig_s, n_sig, n_blank, n_2afc, lapse, offs), n_sig, n_blank, n_2afc)
        b = stats(session(rng, R, mu2, k2, sig_s, n_sig, n_blank, n_2afc, lapse, offs), n_sig, n_blank, n_2afc)
        res[name] = claim_rate(a, b)
    return res


if __name__ == "__main__":
    for sig_s in (1.0, 1.25):
        for lapse in (0.0, 0.04):
            for seed in (11, 12):
                print(f"\n== signal SD {sig_s}, lapse {lapse}, seed {seed}  (50 salted + 50 blank spoons; 2AFC 50 trials = 100 spoons)")
                res = run(seed, sig_s, lapse)
                arms = list(next(iter(res.values())).keys())
                print("condition".ljust(30) + "".join(a.rjust(9) for a in arms))
                for c, r in res.items():
                    print(c.ljust(30) + "".join(f"{r[a]:9.3f}" for a in arms))
    print(f"\nprocess time {time.process_time() - t0:.1f} s")
