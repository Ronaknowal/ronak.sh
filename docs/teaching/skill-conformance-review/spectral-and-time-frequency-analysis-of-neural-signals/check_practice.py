"""Works out every practice answer of the page from the programs (not shipped; output in
check_practice.stdout.txt).  Run: python check_practice.py"""
import os
import sys

import numpy as np
from scipy.special import polygamma

HERE = os.path.dirname(os.path.abspath(__file__))
CODE = os.path.abspath(os.path.join(HERE, "..", "..", "..", "..", "public", "learn-code", "spectral"))
sys.path.insert(0, CODE)
import world as W          # noqa: E402
import estimators as EST   # noqa: E402

sys.stdout.reconfigure(encoding="utf-8")
DB = 10 / np.log(10)

print("1. record >= %.0f s; tapers %d" % (1 / 0.05, int(2 * 300 * 0.025 - 1)))
N = 2000
w = np.hanning(N + 1)[:-1]
print("2. sum w %.1f, sum w^2 %.1f; amplitude %.2f uV; density %.2f uV^2/Hz" % (w.sum(), (w ** 2).sum(), 2 * 3000 / w.sum(), 2 * 3000 ** 2 / (1000 * (w ** 2).sum())))

rng = np.random.default_rng(3)
trials = np.array([W.burst_trial(rng, "bursts", 3.0, 0.5) for _ in range(20)])
for ncyc in (3, 12):
    sig = ncyc / (2 * np.pi * 20)
    bank = W.morlet_bank(trials.shape[1], 1000, W.BETA, ncyc)
    obs = W.session_measures(trials, bank)["share"]
    sur = [W.session_measures(np.array([W.surrogate(x, rng) for x in trials]), bank)["share"] for _ in range(19)]
    print("3. %2d cycles: sigma %.1f ms, FWHM %.0f ms, spectral SD %.2f Hz; share %.4f, largest of 19 copies %.4f -> %s"
          % (ncyc, 1000 * sig, 1000 * sig * 2 * np.sqrt(2 * np.log(2)), 20 / ncyc, obs, max(sur), "bursty" if obs > max(sur) else "not shown bursty"))

print("5. 1/8 = %.3f, sqrt %.3f; 1/100 = %.3f" % (1 / 8, np.sqrt(1 / 8), 1 / 100))
s = 0.2 / (2 * np.sqrt(2 * np.log(2)))
print("6. sigma %.1f ms; cycles at 6 Hz %.2f, at 60 Hz %.1f; spectral SD %.2f Hz" % (1000 * s, 2 * np.pi * 6 * s, 2 * np.pi * 60 * s, 1 / (2 * np.pi * s)))

rng = np.random.default_rng(43)
recs = [W.ar_world(rng, 8000) for _ in range(100)]
for nw in (5, 10, 16):
    sc = EST.score([W.multitaper(x, 1000, nw) for x in recs], False)
    print("7. NW %d: predicted %.2f dB, measured %.2f dB, two peaks %.2f" % (nw, DB * np.sqrt(polygamma(1, 2 * nw - 1)), sc["sd_db"], sc["two_peaks"]))
print("8. expected false pixels %.0f" % (0.05 * 40 * 250))
