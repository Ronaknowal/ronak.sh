"""The press house: two half-trips in one notebook, solved exactly."""
import numpy as np
from expectile import expectile

GAMMA = 0.9
SELL_GARDEN, SELL_JUICE, FERMENT = 1.0, 0.0, 5.0
# How often each action was logged: garden apples sell / press, juice sell / ferment.
GARDEN, JUICE = np.array([45, 45]), np.array([45, 10])


def two_fits(tau_V):
    """V leans over the logged actions; Q is the plain mean of reward + gamma V(next)."""
    V_juice = expectile([SELL_JUICE, FERMENT], JUICE, tau_V)
    q_press = 0 + GAMMA * V_juice
    return V_juice, q_press, expectile([SELL_GARDEN, q_press], GARDEN, tau_V)


def fair(tau, win=0.1, prize=5.0):
    """The autumn fair, valued by one lopsided fit on its payouts, and by a plain mean."""
    return expectile([prize, 0.0], [win, 1 - win], tau), win * prize


if __name__ == "__main__":
    one_step = GAMMA * np.average([SELL_JUICE, FERMENT], weights=JUICE)
    print(f"press, one step of improvement: {one_step:.3f}    press, best logged action: {GAMMA * FERMENT:.1f}    sell: 1")
    print("tau_V   V(juice)  Q(garden, press)  V(garden)  share of ferment in V")
    for t in (0.5, 0.5625, 0.7, 0.8, 0.9, 0.99):
        V_juice, q_press, V_garden = two_fits(t)
        print(f"{t:<7} {V_juice:7.3f} {q_press:14.3f} {V_garden:12.3f} {V_juice / FERMENT:14.3f}")
    print("the autumn fair (pays 5 one year in ten), against the gate's 1")
    print("tau     one lopsided fit   separate Q step")
    for t in (0.5, 9 / 13, 0.9, 0.99):
        lucky, mean = fair(t)
        print(f"{t:<7.3f} {lucky:10.2f} {mean:18.2f}")
