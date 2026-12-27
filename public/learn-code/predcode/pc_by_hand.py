"""One crossing by hand: a value node and two error nodes settle on the most probable distance.
Plan: 400 m (chi_p = 4, in hundreds of metres), variance 1. Reading: 16/9 horn units, the loudness the rule predicts
at 300 m; gust variance 0.2. Run: python -B pc_by_hand.py"""
chi_p, var_chi, var_y, y = 4.0, 1.0, 0.2, 16 / 9


def y_pred(chi):          # loudness rule: 1 horn unit at 400 m, falling with the square of the distance
    return 16.0 / chi ** 2


def slope(chi):           # its derivative
    return -32.0 / chi ** 3


chi_hat, dt = chi_p, 0.01          # start at the plan
for step in range(601):
    eps_y = (y - y_pred(chi_hat)) / var_y        # reading error, weighted by its precision
    eps_chi = (chi_hat - chi_p) / var_chi        # prior error, weighted by its precision
    if step in (0, 1, 2, 10, 50, 100, 200, 600):
        print(f"t = {step * dt:4.2f}  chi_hat = {chi_hat:.4f}  eps_y = {eps_y:+.4f}  eps_chi = {eps_chi:+.4f}")
    chi_hat += dt * (eps_y * slope(chi_hat) - eps_chi)   # climb ln p(y, chi)
print(f"at rest the two pulls balance: eps_y * slope = {eps_y * slope(chi_hat):+.4f}, eps_chi = {eps_chi:+.4f}")
