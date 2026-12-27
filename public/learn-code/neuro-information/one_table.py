"""One practice evening: 20 tries of each of the 8 signals in the informative world (seed 7), the counted
table, and every estimate of the page beside the exact value."""
import numpy as np
import world as W

rng = np.random.default_rng(7)
mu, top = W.MEANS["informative"], 20
s, r = W.draw(mu, 20, top, rng)
T = W.table(s, r, W.N_S, top + 1)
print("counted table (rows: signals 1-8; columns: knocks heard 0 ... 20+)")
for i, row in enumerate(T.astype(int)):
    print(f"  {i + 1}: " + " ".join(f"{v:2d}" for v in row))
print(f"\nexact value (the world's own table): {W.exact_mi(mu, top):.3f} bits")
print(f"plug-in:                {W.plug_in(T):.3f} bits")
print(f"first-order correction: {W.first_order(T):.3f} bits (excess removed {W.first_order_excess(T):.3f})")
print(f"relabelled subtraction: {W.relabelled(s, r, W.N_S, top + 1, rng):.3f} bits")
print(f"extrapolation:          {W.extrapolated(s, r, W.N_S, top + 1, rng):.3f} bits")
C = W.count_decoder(s, r, W.N_S)
acc = np.trace(C) / C.sum()
print(f"decoder: accuracy {acc:.3f}; confusion-table MI {W.mi_of_table(C):.3f} bits; accuracy turned into bits {W.formula_bits(acc, W.N_S):.3f}")
