"""The same cell through an ordinary library: SciPy's solve_ivp (implicit BDF, sparse Jacobian,
its own step sizes) on the compartment equations C dV/dt = -G V + I(t).  Compares the somatic
response to a 1 pC input 1000 um out with our fixed-step Crank-Nicolson program."""
import numpy as np
from scipy.integrate import solve_ivp
from cablesim import run_current, comp_at, alpha
from cells import cell

c = cell('S27')
j = comp_at(c, 0, 1000.0)
tau, onset = 0.6, 1.0
amp = 1.0 / (tau * np.e)
G, C = c['G'], c['C']


def rhs(t, V):
    out = -(G @ V)
    out[j] += alpha(t, amp, tau, onset)
    return out / C


jac = (-G.multiply(1.0 / C[:, None])).tocsc()
sol = solve_ivp(rhs, (0, 60), np.zeros(c['n']), method='BDF', jac=jac, rtol=1e-8, atol=1e-10,
                max_step=0.1, dense_output=True)
t = np.arange(0, 60.0001, 0.025)
lib = sol.sol(t)[0]
_, ours = run_current(c, j, amp, tau, onset, 60.0, 0.025, record=[0])
ours = ours[:, 0]
print(f"solve_ivp: {sol.nfev} right-hand-side calls, {len(sol.t)} steps")
print(f"somatic peak, library   {lib.max():.5f} mV at {t[lib.argmax()] - onset:.3f} ms after onset")
print(f"somatic peak, ours      {ours.max():.5f} mV at {t[ours.argmax()] - onset:.3f} ms after onset")
print(f"largest difference      {np.abs(lib - ours).max():.2e} mV")
