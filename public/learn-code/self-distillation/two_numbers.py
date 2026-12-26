"""One yes/no question and two numbers. Needs only Python.

x is the question on one photograph (+1 or -1), x' on another one of the same house; they agree by rho = mean of x x'.
The student writes w x and forecasts p w x. The older self writes t x'.
loss = (1/2) mean of (p w x - t x')^2 = (p^2 w^2 - 2 rho p w t + t^2) / 2
"""
from math import exp, log, sqrt


def run(w, p, rho, decay=0., one_sided=True, forecast=True, slow=None, quick=1., time=200., step=.01):
    """slow: speed b of the older self (None: copied at once). quick: how many times faster the forecast learns."""
    p, t = (p if forecast else 1.), w
    for _ in range(round(time / step)):
        t = w if slow is None else t
        dw = p * (rho * t - p * w) - decay * w
        if not one_sided:                                    # the slope through the answer side as well
            dw += rho * p * w - t
        dp = quick * (w * (rho * t - p * w) - decay * p) if forecast else 0.
        if slow is not None:
            t += step * slow * (w - t)
        w, p = w + step * dw, p + step * dp
    return w, p


def end(w, p, rho, quick=1.):
    """Where the strength ends without decay, by the kept number w^2 - p^2/quick. 0: gone."""
    keep = w * w - p * p / quick
    if p < 0 and keep <= 0:                                  # w reaches 0 before p can cross 0
        return 0.
    return sqrt(max(rho * rho / quick + keep, 0.))


def roots(rho, decay):
    """The two resting places w = p with weight decay: the start must lie above the smaller one."""
    inside = rho * rho - 4 * decay
    return None if inside < 0 else ((rho - sqrt(inside)) / 2, (rho + sqrt(inside)) / 2)


def softmax(a, tau=1.):
    e = [exp(v / tau) for v in a]
    return [v / sum(e) for v in e]


def told(rows):
    """Mean entropy of the single rows, entropy of the mean row, and their gap, in nats."""
    entropy = lambda r: -sum(v * log(v) for v in r if v > 0)
    own = sum(map(entropy, rows)) / len(rows)
    every = entropy([sum(c) / len(rows) for c in zip(*rows)])
    return own, every, every - own


if __name__ == "__main__":
    show = lambda name, got, says: print(f"{name:58s} w {got[0]:.4f}  p {got[1]:7.4f}   by formula w {says}")
    print("One step by hand, rho .8, w .3, p .1, step .1:", "w %.4f p %.4f" % run(.3, .1, .8, time=.1, step=.1))
    show("all parts", run(.3, .1, .8), f"{end(.3, .1, .8):.4f}")
    for b in (.1, .01):
        show(f"all parts, slow copy with b {b}", run(.3, .1, .8, slow=b, time=4000), f"{end(.3, .1, .8):.4f}")
    show("both sides corrected", run(.3, .1, .8, one_sided=False), "0")
    show("no forecast, after 20", run(.3, 1, .8, forecast=False, time=20), f"{.3 * exp(-.2 * 20):.4f}")
    for t in (200, 2000):
        show(f"no forecast, slow copy with b .01, after {t}", run(.3, 1, .8, forecast=False, slow=.01, time=t), "0 in the end")
    show("bad start: w .1, p -.3", run(.1, -.3, .8), f"{end(.1, -.3, .8):.4f}")
    show("the same, forecast learns 10 times faster", run(.1, -.3, .8, quick=10), f"{end(.1, -.3, .8, 10):.4f}")
    show("bad start: w .5, p 1.2", run(.5, 1.2, .8), f"{end(.5, 1.2, .8):.4f}")
    print("\nWeight decay .1, start w = p")
    for rho, w in ((.9, .5), (.9, .13), (.9, .1), (.7, .5), (.7, .15), (.6, .5)):
        r = roots(rho, .1)
        show(f"rho {rho}, start {w}, resting places {'none' if r is None else '%.3f and %.3f' % r}", run(w, w, rho, .1, time=3000), "0" if r is None or w < r[0] else f"{r[1]:.4f}")
    print("\nTwo photographs, three drawers")
    a = [[2, 1, 0], [2, 0, 1]]
    o = [sum(c) / 2 for c in zip(*a)]
    for name, rows in (("not centred, temperature .5", [softmax(r, .5) for r in a]),
                       ("centred, temperature .5", [softmax([v - c for v, c in zip(r, o)], .5) for r in a]),
                       ("centred, temperature 5", [softmax([v - c for v, c in zip(r, o)], 5) for r in a])):
        print(f"{name:28s}", [[round(v, 3) for v in r] for r in rows], "own %.3f all %.3f told %.3f" % told(rows))
    print("\nThree patches at 0, 60 and 90 degrees: change of the table of cosines")
    from math import cos, radians
    table = lambda angles: [[cos(radians(i - j)) for j in angles] for i in angles]
    gap = lambda A, B: sum((p - q) ** 2 for r, s in zip(table(A), table(B)) for p, q in zip(r, s))
    print("all turned by 40: %.3f   only the last moved to 60: %.3f" % (gap((0, 60, 90), (40, 100, 130)), gap((0, 60, 90), (0, 60, 60))))
