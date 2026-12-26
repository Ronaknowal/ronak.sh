"""The two-jar example of sections 1 to 3 in exact fractions. python by_hand.py"""
from fractions import Fraction as F

dot = lambda u, v: sum(a * b for a, b in zip(u, v))
show = lambda v: "(" + ", ".join(str(float(a)).rstrip("0").rstrip(".") if a.denominator not in (1,) else str(a) for a in v) + ")"


def step(w, x, y, alpha):
    """one step on half the squared error of the jar x with the target y"""
    e = dot(w, x) - y; return tuple(a - alpha * e * b for a, b in zip(w, x)), e


print("1. One step for the new honey")
lime, acacia, alpha = (F(2), F(1)), (F(1), F(2)), F(1, 5)
w = (F(0), F(0)); print(f"   start        w = {show(w)}  answer for lime {float(dot(w, lime)):g}, for acacia {float(dot(w, acacia)):g}")
w, e = step(w, lime, 1, alpha); print(f"   after lime   w = {show(w)}  answer for lime {float(dot(w, lime)):g}, for acacia {float(dot(w, acacia)):g}")
before = dot(w, lime); w, e = step(w, acacia, -1, alpha)
print(f"   after acacia w = {show(w)}  answer for lime {float(dot(w, lime)):g}, for acacia {float(dot(w, acacia)):g}")
print(f"   error on acacia {float(e):g}, overlap {dot(lime, acacia)}: lime moves by -{float(alpha):g} x {float(e):g} x {dot(lime, acacia)} = {float(dot(w, lime) - before):g}")
print(f"   loss for lime: 0 before, {float((dot(w, lime) - 1) ** 2 / 2):g} after")

print("2. The warning: product of the two slopes, and what really happens to lime's loss")
for name, w0 in (("lime learned exactly ", (F(2, 5), F(1, 5))), ("lime half learned    ", (F(1, 5), F(1, 10)))):
    ea, eb = dot(w0, lime) - 1, dot(w0, acacia) + 1; product = ea * eb * dot(lime, acacia)
    for al in (F(1, 100), F(1, 5)):
        w1, _ = step(w0, acacia, -1, al); true = (dot(w1, lime) - 1) ** 2 / 2 - ea ** 2 / 2
        print(f"   {name} product {float(product):g}, step {float(al):g}: forecast {float(-al * product):.4f}, second part {float(al ** 2 * eb ** 2 * dot(lime, acacia) ** 2 / 2):.4f}, true change {float(true):.4f}")
print("   several small steps on acacia (step 0.02), starting where lime is exact:")
w = (F(2, 5), F(1, 5))
for k in range(1, 6):
    ea, eb = dot(w, lime) - 1, dot(w, acacia) + 1
    print(f"   before step {k}: product {float(ea * eb * dot(lime, acacia)):.2f}, lime's loss {float(ea ** 2 / 2):.3f}")
    w, _ = step(w, acacia, -1, F(1, 50))
print(f"   after step 5: lime's loss {float((dot(w, lime) - 1) ** 2 / 2):.3f}")

print("3. The dial r on the part that the two honeys share; each honey is learned exactly by its own step")
print("   r      lime          overlap  share of length  lime's answer at the end  lime's loss")
for r in (F(1), F(2, 3), F(1, 3), F(1, 6), F(0)):
    a = (F(3, 2) * r + F(1, 2), F(3, 2) * r - F(1, 2)); b = (a[1], a[0]); n = dot(a, a)
    w, _ = step((F(0), F(0)), a, 1, 1 / n); w, _ = step(w, b, -1, 1 / n)
    share = dot(a, b) / n; assert dot(w, a) == 1 - share * (1 + share) and dot(w, b) == -1
    print(f"   {str(r):5s}  {show(a):12s}  {float(dot(a, b)):6g}  {float(share):8g}         {float(dot(w, a)):8g}                {float((dot(w, a) - 1) ** 2 / 2):g}")
