"""The thumb and the keyboard: the toy loop of the lesson, for many runs at once.

Everything here is invented. Nothing is fitted to a measurement of a person,
an animal or a phone. Lengths are in key-widths; a letter is wrong when the
thumb lands more than half a key from the key's centre.

One trial:   e = p - u - w + noise
    p  the standing offset (where the thumb lands minus where it aimed)
    u  the user's correction     u <- clip(rho*u + eta_u*e, -allowance, +allowance)
    w  the device's correction   (changed by the device's policy, below)

The five choices this toy rests on (the lesson has one control for each):
  1. the user corrects in proportion to the error and forgets a share
  2. the user can carry no more than the allowance (a hard ceiling)
  3. the device is one number
  4. a calibration block runs with the device off, its letters count, and the
     user does not learn during it (learn_in_block=True is the other form)
  5. user and device see the same error

Policies ("arm"):
  none          neither side adapts
  limit         reads p and cancels it before every trial. No device can do
                this: a limit, not a rival
  never         a device nobody ever fitted: w stays 0
  frozen        fitted once, in a block on day 1, then never touched
  refit         refitted from scratch in a block at the start of every session
  topup         the same block with the device left on; share * residual added
  slow          w moves by eta_w * e on every trial (the slow nudge)
  detect_topup  when the mean of the last `window` errors passes the threshold,
                that mean is added to w (no block)
  detect_refit  the same detector, but it then runs a from-scratch block

Every cell of one call meets the same random numbers, so cells are paired.
"""
import numpy as np

SIGMA = 0.30          # trial-to-trial noise, key-widths            [choice]
TOLERANCE = 0.5       # half a key: beyond it the letter is wrong   [choice]
TRIALS = 200          # letters typed in one session (a day)        [choice]
SESSIONS = 20         # days                                        [choice]

DEFAULT = dict(
    arm="never", offset=0.0, change=0.0, change_day=10, drift=0.05,
    allowance=2.0, eta_u=0.05, keep_session=0.67, keep_night=0.85,
    block=20, share=1.0, eta_w=0.02, learn_in_block=False, threshold=0.25,
    sine=0.0, sine_days=8.0,
)


def run(cells, runs, seed, sessions=SESSIONS, trials=TRIALS, window=20):
    """Share of wrong letters, shape (cells, runs, sessions), and detector fires."""
    P = [{**DEFAULT, **c} for c in cells]
    C = len(P)

    def col(key, dtype=float):
        return np.array([c[key] for c in P], dtype=dtype)[:, None]

    def arm_is(*names):
        return np.array([c["arm"] in names for c in P])[:, None]

    user_on = ~arm_is("none", "limit")
    limit = arm_is("limit")
    every_day, day_one = arm_is("refit", "topup"), arm_is("frozen")
    device_off = arm_is("refit", "frozen", "detect_refit")   # in its blocks
    det_topup, det_refit = arm_is("detect_topup"), arm_is("detect_refit")
    detects = det_topup | det_refit
    block, share, threshold = col("block", int), col("share"), col("threshold")
    eta_u = col("eta_u") * user_on
    eta_w = col("eta_w") * arm_is("slow")
    rho = col("keep_session") ** (1.0 / trials)   # kept from one trial to the next
    night, allowance = col("keep_night"), col("allowance")
    step = col("drift") / np.sqrt(trials)
    learn_in_block = col("learn_in_block", bool)
    change, change_day = col("change"), col("change_day", int)
    sine, sine_trials = col("sine"), col("sine_days") * trials

    rng = np.random.default_rng(seed)
    walk = col("offset") + np.zeros((C, runs))
    u = np.zeros((C, runs)); w = np.zeros((C, runs)); acc = np.zeros((C, runs))
    left = np.zeros((C, runs), dtype=int)     # trials left in a detector's block
    since = np.zeros((C, runs), dtype=int)    # trials since the last block or fire
    ring = np.zeros((window, C, runs)); ring_sum = np.zeros((C, runs)); at = 0
    wrong = np.zeros((C, runs, sessions)); fires = np.zeros((C, runs))

    for s in range(sessions):
        if s:
            u = u * night
        walk = walk + np.where(change_day == s, change, 0.0)
        todays_block = every_day | (day_one & (s == 0))
        miss = np.zeros((C, runs))
        for t in range(trials):
            walk = walk + step * rng.standard_normal(runs)
            noise = SIGMA * rng.standard_normal(runs)
            p = walk + sine * np.sin(2 * np.pi * (s * trials + t) / sine_trials)
            scheduled = todays_block & (t < block)
            in_block = scheduled | (left > 0)
            w = np.where(limit, p - u, w)
            e = p - u - np.where(in_block & device_off, 0.0, w) + noise
            miss += np.abs(e) > TOLERANCE

            # a block ends: the device takes the mean error of the block
            acc = np.where(in_block, acc + e, 0.0)
            left = np.where(left > 0, left - 1, 0)
            ends = (scheduled & (t == block - 1)) | (det_refit & in_block & (left == 0))
            fit = share * acc / np.maximum(block, 1)
            w = np.where(ends, np.where(device_off, fit, w + fit), w)

            # the user
            learns = user_on & (~in_block | learn_in_block)
            u = np.where(learns, np.clip(rho * u + eta_u * e, -allowance, allowance), u)

            # the slow nudge (eta_w is 0 for every other arm)
            w = w + np.where(in_block, 0.0, eta_w * e)

            # the detector: mean of the last `window` errors
            ring_sum = ring_sum + e - ring[at]; ring[at] = e; at = (at + 1) % window
            since = np.where(in_block, 0, since + 1)
            mean = ring_sum / window
            fire = detects & ~in_block & (since >= window) & (np.abs(mean) > threshold)
            w = np.where(fire & det_topup, w + mean, w)
            left = np.where(fire & det_refit, block, left)
            since = np.where(fire, 0, since)
            fires += fire
        wrong[:, :, s] = miss / trials
    return wrong, fires


def run_gain(cells, runs, seed, slope=0.10, sessions=SESSIONS, trials=TRIALS):
    """A second toy, used for ONE table row: the keyboard is wrong by an offset
    and by a slope across ten keys, e = p + slope*x - u - (w0 + w1*x) + noise,
    x = -4.5 ... 4.5. The user can learn the offset only (an extra choice).
    Arms: never, refit, topup, slow. A block fits a straight line."""
    P = [{**DEFAULT, **c} for c in cells]
    C = len(P)

    def col(key, dtype=float):
        return np.array([c[key] for c in P], dtype=dtype)[:, None]

    def arm_is(*names):
        return np.array([c["arm"] in names for c in P])[:, None]

    has_block, off = arm_is("refit", "topup"), arm_is("refit")
    block = col("block", int)
    eta_w = col("eta_w") * arm_is("slow")
    rho, night = col("keep_session") ** (1.0 / trials), col("keep_night")
    allowance, eta_u, step = col("allowance"), col("eta_u"), col("drift") / np.sqrt(trials)
    rng = np.random.default_rng(seed)
    p = col("offset") + np.zeros((C, runs))
    u = np.zeros((C, runs)); w0 = np.zeros((C, runs)); w1 = np.zeros((C, runs))
    sx = np.zeros((C, runs)); sxx = sx.copy(); se = sx.copy(); sxe = sx.copy()
    wrong = np.zeros((C, runs, sessions))
    for s in range(sessions):
        if s:
            u = u * night
        miss = np.zeros((C, runs))
        for t in range(trials):
            p = p + step * rng.standard_normal(runs)
            noise = SIGMA * rng.standard_normal(runs)
            x = rng.integers(0, 10, runs) - 4.5
            in_block = has_block & (t < block)
            dev = np.where(in_block & off, 0.0, w0 + w1 * x)
            e = p + slope * x - u - dev + noise
            miss += np.abs(e) > TOLERANCE
            first = t == 0
            sx = np.where(first, 0.0, sx) + x; sxx = np.where(first, 0.0, sxx) + x * x
            se = np.where(first, 0.0, se) + e; sxe = np.where(first, 0.0, sxe) + x * e
            ends = has_block & (t == block - 1)
            n = np.maximum(block, 1)
            den = sxx - sx * sx / n
            b1 = np.where(den > 1e-9, (sxe - sx * se / n) / np.where(den > 1e-9, den, 1.0), 0.0)
            b0 = se / n - b1 * sx / n
            w0 = np.where(ends, np.where(off, b0, w0 + b0), w0)
            w1 = np.where(ends, np.where(off, b1, w1 + b1), w1)
            u = np.where(in_block, u, np.clip(rho * u + eta_u * e, -allowance, allowance))
            w0 = w0 + np.where(in_block, 0.0, eta_w * e)
            w1 = w1 + np.where(in_block, 0.0, eta_w * e * x / 8.25)   # 8.25 = mean of x squared
        wrong[:, :, s] = miss / trials
    return wrong


def linear_loop(eta_u, eta_w, runs, seed, trials=20000, burn=2000, rho=1.0,
                shared=True, allowance=np.inf, drift_step=0.0, offset=0.0,
                sign_only=False):
    """The two learners alone, no sessions, no blocks: for the statements about
    rates. Returns the spread (standard deviation) of the mismatch m after the
    first `burn` trials, pooled over runs, the largest |m| seen, and the first
    trial at which |m| passed one million (or None)."""
    rng = np.random.default_rng(seed)
    p = np.full(runs, float(offset)); u = np.zeros(runs); w = np.zeros(runs)
    total = 0.0; count = 0; largest = 0.0; passed = None
    for t in range(trials):
        p = p + drift_step * rng.standard_normal(runs)
        m = p - u - w
        seen_u = m + SIGMA * rng.standard_normal(runs)
        seen_w = seen_u if shared else m + SIGMA * rng.standard_normal(runs)
        u = np.clip(rho * u + eta_u * seen_u, -allowance, allowance)
        w = w + eta_w * (np.sign(seen_w) if sign_only else seen_w)
        size = float(np.abs(m).max())
        largest = max(largest, size)
        if passed is None and size > 1e6:
            passed = t
            break
        if t >= burn:
            total += float((m * m).sum()); count += runs
    spread = float(np.sqrt(total / count)) if count else float("nan")
    return spread, largest, passed
