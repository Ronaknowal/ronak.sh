"""Exact arithmetic for the fixtures added in design revision 3.

Run: python -B design-fixtures-r3.py
Standard library only. Each value printed here is quoted in design-r3.md.
"""
import math

# D59: ensemble fan for dX = a dt + b dW, a=.3, b=.8, x0=1, T=1
a, b, x0, T = 0.3, 0.8, 1.0, 1.0
print('fan mean at T', x0 + a * T, 'sd', b * math.sqrt(T), 'band', x0 + a * T - 2 * b, x0 + a * T + 2 * b)

# D58 Wong-Zakai: dX = sigma X o dW (Stratonovich) vs dX = sigma X dW (Ito), sigma=.8, t=2
sigma, t = 0.8, 2.0
print('strat/ito ratio at t=2', math.exp(sigma ** 2 * t / 2))
print('E ito', 1.0, 'E strat', math.exp(sigma ** 2 * t / 2))
# a piecewise-linear driver hits W exactly at grid nodes, so ODE solution = exp(sigma*W) there
w_example = 0.5
print('W=.5: ODE/strat', math.exp(sigma * w_example), 'ito', math.exp(sigma * w_example - sigma ** 2 * t / 2))

# D55/D56 Langevin and ULA: U = x^2/(2 s2); target variance s2
def ula_variance(h, s2):
    rho = 1 - h / s2
    if abs(rho) >= 1:
        return math.inf
    return 2 * h / (1 - rho ** 2)

for h in (0.1, 0.5, 1.0, 1.9):
    print('ULA s2=1 h', h, 'variance', ula_variance(h, 1.0), 'formula 1/(1-h/2)', 1 / (1 - h / 2))
print('T17: s2=4 h=.2', ula_variance(0.2, 4.0), '32/(8-h)', 32 / 7.8, 'stable for h <', 2 * 4.0)

# double well U=(x^2-1)^2, normalising constant by midpoint quadrature on [-3,3]
n = 200000
dx = 6 / n
Z = sum(math.exp(-((-3 + (i + .5) * dx) ** 2 - 1) ** 2) * dx for i in range(n))
p0 = math.exp(-1) / Z
p1 = 1 / Z
print('double well Z', Z, 'density at 0', p0, 'at +-1', p1, 'ratio', p1 / p0)

# D57 reverse-time Gaussian: data N(m0, s0^2), VP SDE constant beta, horizon T
m0, s0, beta, TT = 2.0, 0.5, 2.0, 2.0
def marg(tt):
    e = math.exp(-beta * tt)
    return m0 * math.exp(-beta * tt / 2), s0 ** 2 * e + 1 - e
mT, vT = marg(TT)
print('p_T mean', mT, 'var', vT)
for tt in (0.0, 0.5, 1.0, 2.0):
    m, v = marg(tt)
    print(' t', tt, 'mean', m, 'var', v, 'score at x=1', -(1 - m) / v)
# probability-flow ODE preserves z=(x-m_t)/sqrt(v_t): start x_T=mT+sqrt(vT)*1 -> x_0=m0+s0*1
print('flow: x_T', mT + math.sqrt(vT), '-> x_0', m0 + s0)
# starting from N(0,1) instead of p_T: the exact flow maps N(0,1) affinely
# x0 = m0 + s0*(x_T - mT)/sqrt(vT); for x_T ~ N(0,1): mean, var
print('prior mismatch: generated mean', m0 + s0 * (0 - mT) / math.sqrt(vT), 'var', s0 ** 2 / vT)

# T18: beta=2, m0=2, s0=.5, t=.5, x=1: score and probability-flow drift dx/dt = -beta x/2 - beta/2 * score
m, v = marg(0.5)
sc = -(1 - m) / v
print('T18 mean', m, 'var', v, 'score', sc, 'flow drift', -beta * 1 / 2 - beta / 2 * sc, 'reverse SDE drift', -beta * 1 / 2 - beta * sc)
