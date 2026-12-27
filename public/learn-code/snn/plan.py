"""Everything fixed before the final runs: worlds, splits, the grids searched on the settings world."""
import os

HERE = os.path.dirname(os.path.abspath(__file__))
RUNS = os.environ.get("SNN_RUNS", os.path.join(HERE, "runs"))

N_TRAIN, N_VAL, N_TEST = 6000, 1000, 2000
FINAL_WORLDS = list(range(3001, 3011))       # train seed w, test seed w + 500
SETTINGS_WORLDS = [3091, 3092]               # train seed w, validation seed w + 50
LONGER_WORLDS = [3001, 3002]                 # three times the training steps
HIDDEN, BATCH, STEPS = 32, 128, 3000

TAUS0 = [(0.5, 2.5), (1.0, 5.0), (2.0, 5.0), (5.0, 10.0)]    # (tau_syn, tau_m) in ms, the first list
# The fixed hidden layer's best pair sat at the short end of TAUS0 on world 3091, so before any final
# run the list was widened for every network arm by one shorter pair, appended at the end.
TAUS_WIDE = [(0.25, 1.25)]
TAUS = TAUS_WIDE + TAUS0                                       # in order of length
SPIKE_GRID = ([dict(tau_syn=a, tau_m=b, lr=lr, k_psi=1.0, mode="spike") for a, b in TAUS0 for lr in (0.01, 0.03)]
              + [dict(tau_syn=a, tau_m=b, lr=0.01, k_psi=k, mode="spike") for a, b in TAUS0 for k in (0.2, 5.0)]
              + [dict(tau_syn=a, tau_m=b, lr=lr, k_psi=1.0, mode="spike") for a, b in TAUS_WIDE for lr in (0.01, 0.03)])
FIXED_GRID = ([dict(tau_syn=a, tau_m=b, lr=0.01, k_psi=1.0, mode="fixed") for a, b in TAUS0]
              + [dict(tau_syn=a, tau_m=b, lr=0.01, k_psi=1.0, mode="fixed") for a, b in TAUS_WIDE])
TWIN_GRID = ([dict(tau_syn=a, tau_m=b, lr=0.01, s_tw=1.0, mode="twin") for a, b in TAUS0]
             + [dict(tau_syn=a, tau_m=b, lr=0.01, s_tw=5.0, mode="twin") for a, b in TAUS0]
             + [dict(tau_syn=a, tau_m=b, lr=0.01, s_tw=s, mode="twin") for a, b in TAUS_WIDE for s in (1.0, 5.0)]
             # the twin's best temperature (1 mV) sat at the low end: one step further, at its best pair
             + [dict(tau_syn=1.0, tau_m=5.0, lr=0.01, s_tw=0.5, mode="twin")])
LIMIT_WINDOWS = [2, 3, 4, 6]


def name(c):
    if c["mode"] == "twin":
        return f"twin tau_syn {c['tau_syn']} tau_m {c['tau_m']} lr {c['lr']} s_tw {c['s_tw']}"
    return f"{c['mode']} tau_syn {c['tau_syn']} tau_m {c['tau_m']} lr {c['lr']} k_psi {c['k_psi']}"
