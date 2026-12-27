"""Pilot 1 (row 32, development seed 2): learning the prior's spread with the local point rule
against exact EM, linear reading y = chi + noise. numpy only."""
import numpy as np

print("== variance learning, linear y = chi + n, reading variance known = 1, true prior variance in list, point rule vs EM")
for Sp_true in [1.0, 2.0, 3.0, 4.0, 8.0]:
    rng = np.random.default_rng(2)
    u = rng.normal(0, np.sqrt(Sp_true), 20000) + rng.normal(0, 1, 20000)
    for name in ["point rule", "EM"]:
        Sp = 1.0
        for it in range(500):
            phi = Sp / (Sp + 1.0) * u   # settled estimate (mode = mean in the linear-Gaussian case), prior mean 0 known
            post_var = Sp * 1.0 / (Sp + 1.0)
            Sp = np.mean(phi ** 2) + (post_var if name == "EM" else 0.0)
        print(f"  true {Sp_true}: {name} -> {Sp:.4f}")
