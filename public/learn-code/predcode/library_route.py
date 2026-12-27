"""The ordinary library route for the same crossing: SciPy finds the mode by minimising -ln p(y, chi) and the evidence
p(y) by numerical integration. Compare with pc_by_hand.py (the network) and the grid in pclib.py.
Run: python -B library_route.py"""
import numpy as np
import scipy
from scipy.integrate import quad
from scipy.optimize import minimize_scalar
from pclib import log_joint, grid_posterior

chi_p, var_chi, var_y, y = 4.0, 1.0, 0.2, 16 / 9
res = minimize_scalar(lambda c: -log_joint(c, y, chi_p, var_chi, var_y), bounds=(0.3, 12), method='bounded',
                      options={'xatol': 1e-10})
p_y, err = quad(lambda c: np.exp(log_joint(c, y, chi_p, var_chi, var_y)), 0.3, 12, points=[3.0, 4.0], limit=200)
mean, sd, mode, log_py = grid_posterior(np.array([y]), chi_p, var_chi, var_y)
print(f"SciPy {scipy.__version__}: mode {res.x:.6f}; grid mode {mode[0]:.6f}")
print(f"-ln p(y): quad {-np.log(p_y):.6f} nats (error estimate {err:.1e}); grid {-log_py[0]:.6f} nats")
