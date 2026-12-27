"""The noisy integrator's rate curve and the two-rate model that stands for netlib's network.

R_inf(mu, sigma_in): stationary rate (Hz) of a leaky integrate-and-fire cell whose input has mean mu
and white noise sigma_in (mV, Brunel's convention tau_m dV/dt = -V + mu + sigma_in sqrt(tau_m) xi):
    1/R_inf = t_ref + tau_m sqrt(pi) * integral from (V_reset-mu)/sigma to (theta-mu)/sigma of
              exp(u^2) (1 + erf u) du      (the standard first-passage result)
exp(u^2)(1 + erf u) = erfcx(-u) keeps the integral finite in floating point.
"""
import numpy as np
from scipy.special import erfcx
from scipy.integrate import quad
from scipy.optimize import fsolve
import ratemodel as rm

THETA, V_RESET = 20.0, 10.0


def R_inf(mu, sigma_in, tau_m, t_ref=2.0):
    """Rate in Hz; tau_m and t_ref in ms; mu and sigma_in in mV from rest."""
    if sigma_in <= 1e-9:
        if mu <= THETA:
            return 0.0
        return 1000.0 / (t_ref + tau_m * np.log((mu - V_RESET) / (mu - THETA)))
    lo, hi = (V_RESET - mu) / sigma_in, (THETA - mu) / sigma_in
    if hi > 12:
        return 0.0
    val, _ = quad(lambda u: erfcx(-u), lo, hi, limit=200)
    return 1000.0 / (t_ref + tau_m * np.sqrt(np.pi) * val)


def model_params(p):
    """netlib parameters -> ratemodel parameters. Couplings w_ab = tau_m,a dV_ab k_b (mV per Hz,
    tau_m in s); rate-equation time constants = synaptic decays (ms)."""
    tE, tI = p['tau_m_E'] / 1000.0, p['tau_m_I'] / 1000.0
    return dict(w_EE=tE * p['dV_EE'] * p['k_E'], w_EI=tE * p['dV_EI'] * p['k_I'],
                w_IE=tI * p['dV_IE'] * p['k_E'], w_II=tI * p['dV_II'] * p['k_I'],
                mu_ext_E=p['mu_ext_E'], mu_ext_I=p['mu_ext_I'],
                tau_E=p['tau_syn_E'], tau_I=p['tau_syn_I'])


def sigma_in(p, R_E, R_I, own_noise):
    """Input noise (mV): outside noise, plus the network's own (delta-synapse limit) if own_noise."""
    if not own_noise:
        return p['sig_ext_E'], p['sig_ext_I']
    tE, tI = p['tau_m_E'] / 1000.0, p['tau_m_I'] / 1000.0
    R_E, R_I = max(R_E, 0.0), max(R_I, 0.0)
    vE = p['sig_ext_E'] ** 2 + tE * (p['dV_EE'] ** 2 * p['k_E'] * R_E + p['dV_EI'] ** 2 * p['k_I'] * R_I)
    vI = p['sig_ext_I'] ** 2 + tI * (p['dV_IE'] ** 2 * p['k_E'] * R_E + p['dV_II'] ** 2 * p['k_I'] * R_I)
    return np.sqrt(vE), np.sqrt(vI)


def make_curve(p, own_noise):
    """curve(pop, mu, R_E, R_I) for ratemodel."""
    def curve(pop, mu, R_E, R_I):
        sE, sI = sigma_in(p, R_E, R_I, own_noise)
        if pop == 'E':
            return R_inf(mu, sE, p['tau_m_E'], p['tref'])
        return R_inf(mu, sI, p['tau_m_I'], p['tref'])
    return curve


def low_fixed_point(m, curve, start=(1.0, 1.0), T=600.0, dt=0.25):
    """Relax from a low start with ratemodel.simulate, then polish with fsolve.
    Returns the fixed point, or None if the polish does not converge."""
    t, R = rm.simulate(start, m, curve, T, dt, floor=0.0)
    x0 = R[-200:].mean(axis=0)
    f = lambda x: np.array(rm.targets(x[0], x[1], m, curve)) - x
    sol, info, ier, msg = fsolve(f, x0, full_output=True, xtol=1e-11)
    if ier != 1 or np.abs(f(sol)).max() > 1e-6:
        return None
    return sol
