"""Exact arithmetic for the fixtures changed in design revision 4.

Run: python -B design-fixtures-r4.py
Standard library only. Revision 3 values stay in design-fixtures-r3.py.
"""
import math

# VP SDE dX = -beta X/2 dt + sqrt(beta) dW, data N(m0, s0^2), horizon T
m0, s0, beta, T = 2.0, 0.5, 2.0, 2.0
mT = m0 * math.exp(-beta * T / 2)
vT = s0 ** 2 * math.exp(-beta * T) + 1 - math.exp(-beta * T)

# Reverse run started from N(a, p) instead of p_T = N(mT, vT).
# Deviations e = mean - m_t and d = var - v_t obey, in reverse time,
#   ODE: de = (beta/2 - beta/(2 v)) e,   d(var/v) = 0  (standardized coordinate preserved)
#   SDE: de = (beta/2 - beta/v) e,       dd = (beta - 2 beta/v) d
# Using  integral_0^T beta/v(t) dt = beta T + ln(vT / s0^2):
#   SDE mean factor G = exp(-beta T/2) * s0^2 / vT, variance factor G^2
#   ODE mean factor   = s0 / sqrt(vT), and the output variance is s0^2 * p / vT
G = math.exp(-beta * T / 2) * s0 ** 2 / vT
F = s0 / math.sqrt(vT)
for label, a, p in (('exact p_T', mT, vT), ('N(0,1)', 0.0, 1.0)):
    sde = (m0 + G * (a - mT), s0 ** 2 + G ** 2 * (p - vT))
    ode = (m0 + F * (a - mT), s0 ** 2 * p / vT)
    print(f'start {label}: SDE N({sde[0]:.6f}, {sde[1]:.6f})  ODE N({ode[0]:.6f}, {ode[1]:.6f})')
print(f'mean-error factors: SDE {G:.6f}  ODE {F:.6f}')

# Cross-check the SDE closed form by RK4 on the moment equations in reverse time.
def v_of(t):
    return 1 - (1 - s0 ** 2) * math.exp(-beta * t)
def m_of(t):
    return m0 * math.exp(-beta * t / 2)
def rhs(tau, y):
    t = T - tau
    mu, P = y
    v, m = v_of(t), m_of(t)
    return (beta / 2 * mu - beta * (mu - m) / v, 2 * (beta / 2 - beta / v) * P + beta)
y, n = [0.0, 1.0], 200000
hh = T / n
for i in range(n):
    tau = i * hh
    k1 = rhs(tau, y)
    k2 = rhs(tau + hh / 2, [y[j] + hh / 2 * k1[j] for j in range(2)])
    k3 = rhs(tau + hh / 2, [y[j] + hh / 2 * k2[j] for j in range(2)])
    k4 = rhs(tau + hh, [y[j] + hh * k3[j] for j in range(2)])
    y = [y[j] + hh / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]) for j in range(2)]
print(f'RK4 SDE from N(0,1): N({y[0]:.6f}, {y[1]:.6f})')

# T18 with the sign of reverse time made explicit (beta=2, data N(2,.25), t=.5, x=1)
t, x = 0.5, 1.0
m, v = m_of(t), v_of(t)
score = -(x - m) / v
flow_dt = -beta * x / 2 - beta / 2 * score      # coefficient of dt in forward-time notation
sde_dt = -beta * x / 2 - beta * score
print(f'T18 score {score:.6f}; per unit forward time: flow {flow_dt:.6f}, reverse-SDE drift {sde_dt:.6f};'
      f' per unit reverse time: flow {-flow_dt:.6f}, SDE mean motion {-sde_dt:.6f}')

# Stability convention adopted from the ODE lesson: dX = -lam X dt + sig X dW, lam >= 0
lam, sig = 1.0, 1.0
for h in (0.5, 1.0, 1.5):
    print(f'D44 h={h}: EM mean-square factor (1-lam h)^2 + sig^2 h = {(1 - lam * h) ** 2 + sig ** 2 * h}')
lam2 = 0.25
print('D45 lam=.25 sig=1: mean-square rate -2lam+sig^2 =', -2 * lam2 + 1, ' a.s. rate -lam-sig^2/2 =', -lam2 - 0.5)
# ULA (additive noise) on U=x^2/2: variance recursion v' = (1-h)^2 v + 2h, critical where |1-h| = 1
for h in (0.5, 1.0, 1.5, 1.9):
    print(f'D56 h={h}: ULA factor (1-h)^2 = {(1 - h) ** 2}, stationary variance {2 * h / (1 - (1 - h) ** 2)}')

# Wong-Zakai with drift (m1): Stratonovich GBM dX = a X dt + sig X o dW has X = exp(a t + sig W).
# Piecewise-linear driver ODE x' = a x + sig x W_n'(t) gives exp(a t + sig W_n(t)): exact at nodes.
# EM (Ito reading) vs Heun (Stratonovich reading) on one step, x=1, a=.1, sig=.8, h=.25, dW=.3:
a, s, h, dw = 0.1, 0.8, 0.25, 0.3
em = 1 + a * h + s * dw
pred = 1 + a * h + s * dw
heun = 1 + 0.5 * (a * 1 + a * pred) * h + 0.5 * (s * 1 + s * pred) * dw
print(f'one step: EM {em:.6f}, Heun {heun:.6f}, Stratonovich exact {math.exp(a * h + s * dw):.6f},'
      f' Ito exact {math.exp((a - s * s / 2) * h + s * dw):.6f}')

# D59 band with the prerequisite's 1.96
print('D59 band 1.96:', 1.3 - 1.96 * 0.8, 1.3 + 1.96 * 0.8)
