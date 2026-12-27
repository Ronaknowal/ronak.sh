"""Pilot 3: a selection interface. Repetitions per selection n set accuracy and time; compare Wolpaw bits/min,
confusion-matrix MI per minute, the utility formula (2P-1) log2(N-1)/c, and simulated copy-typing with a backspace."""
import sys, time
import numpy as np
from infolib import *

t0 = time.process_time()
rng = np.random.default_rng(int(sys.argv[1]) if len(sys.argv) > 1 else 31)
N = 28            # 27 symbols + backspace (last index)
BK = N - 1
D1 = 1.5          # target's evidence per repetition, in noise SDs [choice]
C0, TREP = 2.0, 1.2   # seconds: fixed pause per selection, seconds per repetition [choice]
GRID = (4, 7)


def neighbours():
    r, c = np.divmod(np.arange(N), GRID[1])
    return (r[:, None] == r[None, :]) | (c[:, None] == c[None, :])


NB = neighbours()


def select(target, n, mode, size):
    """Return chosen symbols. Score of each symbol = mean of n noisy flashes; the target gets D1 per flash.
    'uniform': non-targets independent. 'neighbour': symbols in the target's row/column get a share 0.5 of D1
    (they flash with it half the time)."""
    sc = rng.standard_normal((size, N)) / np.sqrt(n)
    sc[np.arange(size), target] += D1
    if mode == "neighbour":
        nb = NB[target].copy(); nb[np.arange(size), target] = False
        sc += 0.5 * D1 * nb
    return sc.argmax(1)


def type_text(n, mode, letters=1500):
    """Copy-type `letters` correct symbols (uniform over the 27); intended choice is the next letter if the
    typed text is correct so far, else the backspace. Returns seconds used and selections."""
    typed_ok, wrong, sel = 0, 0, 0
    while typed_ok < letters:
        batch = 256
        tgt_letter = rng.integers(0, N - 1, batch)
        for t in tgt_letter:
            intended = BK if wrong > 0 else t
            ch = select(np.array([intended]), n, mode, 1)[0]
            sel += 1
            if ch == BK:
                if wrong > 0: wrong -= 1
                elif typed_ok > 0: typed_ok -= 1
            else:
                if wrong == 0 and ch == t: typed_ok += 1
                else: wrong += 1
            if typed_ok >= letters: break
    return sel * (C0 + n * TREP), sel


print("mode n  acc   c(s)  wolpaw b/min  confMI b/min  utility b/min  typed b/min  typed/utility")
for mode in ("uniform", "neighbour"):
    for n in (1, 2, 3, 4, 6, 8, 10, 15):
        tg = rng.integers(0, N, 40000)
        ch = select(tg, n, mode, len(tg))
        P = np.mean(ch == tg)
        Cm = np.zeros((N, N)); np.add.at(Cm, (tg, ch), 1)
        c = C0 + n * TREP
        wb = wolpaw_bits(P, N) * 60 / c
        cm = plugin(Cm) * 60 / c
        ut = max(2 * P - 1, 0) * np.log2(N - 1) * 60 / c
        if P > 0.55:
            secs, sel = type_text(n, mode, 4000)
            ty = 4000 * np.log2(N - 1) / secs * 60
        else:
            ty = float('nan')
        print(f"{mode[:4]} {n:2d} {P:.3f} {c:5.1f}  {wb:8.2f}  {cm:8.2f}  {ut:8.2f}  {ty:8.2f}  {ty/ut if ut>0 else float('nan'):.3f}")
print(f"processor s: {time.process_time()-t0:.1f}")
