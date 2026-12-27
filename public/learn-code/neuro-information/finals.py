"""Final runs for one seed: python finals.py 2800   (seeds 2800 to 2809). Writes runs/seed_<seed>.json.

Every setting was fixed before the final seeds were run.
E1  the plug-in and its repairs: worlds informative and null; counts pooled at 20 (21 values) and at 7 (8 values);
    tries per signal 5 ... 640; 50 repeats.
E2  timing words: worlds rate, timing, dead time; tries per signal 10 ... 640; 30 repeats.
E3  the speller: repetitions 1 ... 15, even and neighbour errors; 40,000 selections for accuracy and confusion;
    copy-typing 8,000 letters where accuracy is above 0.55; correction cost 2 in the even world.
E4  accuracy from blocks of 30 selections: 2,000 blocks at 4 and at 6 repetitions, even errors.
"""
import json, os, sys, time
import numpy as np
import world as W

seed = int(sys.argv[1])
ss = np.random.SeedSequence(seed).spawn(4)
t0 = time.process_time()
out = {"seed": seed}
TRIES = (5, 10, 20, 40, 80, 160, 640)

# ------------------------------------------------------------------ E1
rng = np.random.default_rng(ss[0])
e1 = []
for wname, mu in W.MEANS.items():
    for top in (20, 7):
        n_r = top + 1
        cell = {"world": wname, "values": n_r, "exact": W.exact_mi(mu, top), "tries": []}
        for n_tr in TRIES:
            reps = {k: [] for k in ("plug-in", "first-order", "relabelled", "extrapolated", "confusion", "accuracy bits", "accuracy")}
            example = None
            for rep in range(50):
                s, r = W.draw(mu, n_tr, top, rng)
                T = W.table(s, r, W.N_S, n_r)
                if rep == 0:
                    example = T.astype(int).tolist()
                reps["plug-in"].append(W.plug_in(T))
                reps["first-order"].append(W.first_order(T))
                reps["relabelled"].append(W.relabelled(s, r, W.N_S, n_r, rng))
                reps["extrapolated"].append(W.extrapolated(s, r, W.N_S, n_r, rng) if n_tr >= 10 else None)
                C = W.count_decoder(s, r, W.N_S)
                acc = float(np.trace(C) / C.sum())
                reps["confusion"].append(W.mi_of_table(C))
                reps["accuracy"].append(acc)
                reps["accuracy bits"].append(W.formula_bits(acc, W.N_S))
            cell["tries"].append({"n_tr": n_tr, "reps": reps, "example": example})
        e1.append(cell)
out["E1"] = e1
out["E1_seconds"] = time.process_time() - t0

# ------------------------------------------------------------------ E2
rng = np.random.default_rng(ss[1])
e2 = []
for kind in ("rate", "timing", "dead time"):
    iw, ic, extra = W.exact_word_mi(kind)
    cell = {"world": kind, "exact_words": iw, "exact_count": ic, "exact_extra": extra, "tries": []}
    for n_tr in (10, 20, 40, 80, 160, 640):
        reps = {k: [] for k in ("plug-in", "first-order", "extrapolated", "relabelled", "decoder difference",
                                "bin accuracy", "count accuracy")}
        for rep in range(30):
            s, spk = W.draw_words(kind, n_tr, rng)
            w, c = spk @ W.PLACE, spk.sum(1)
            Tw, Tc = W.table(s, w, W.N_S, 256), W.table(s, c, W.N_S, W.BINS + 1)
            reps["plug-in"].append(W.plug_in(Tw) - W.plug_in(Tc))
            reps["first-order"].append(W.first_order(Tw) - W.first_order(Tc))
            reps["extrapolated"].append(W.extrapolated(s, w, W.N_S, 256, rng) - W.extrapolated(s, c, W.N_S, W.BINS + 1, rng))
            reps["relabelled"].append(W.relabelled(s, w, W.N_S, 256, rng, 10) - W.relabelled(s, c, W.N_S, W.BINS + 1, rng, 10))
            ab = float(np.trace(W.bin_decoder(s, spk)) / len(s))
            ac = float(np.trace(W.count_decoder(s, c, W.N_S)) / len(s))
            reps["bin accuracy"].append(ab)
            reps["count accuracy"].append(ac)
            reps["decoder difference"].append(ab - ac)
        cell["tries"].append({"n_tr": n_tr, "reps": reps})
    e2.append(cell)
out["E2"] = e2
out["E2_seconds"] = time.process_time() - t0 - out["E1_seconds"]

# ------------------------------------------------------------------ E3
rng = np.random.default_rng(ss[2])
e3 = []
for errors in ("even", "neighbour"):
    for n_rep in (1, 2, 3, 4, 5, 6, 8, 10, 15):
        intended = rng.integers(0, W.N_SYM, 40000)
        ch = W.choose(intended, n_rep, errors, rng)
        C = W.table(intended, ch, W.N_SYM, W.N_SYM)
        p = float(np.mean(ch == intended))
        row = {"errors": errors, "n_rep": n_rep, "t_sel": W.t_sel(n_rep), "p_acc": p,
               "p_back": float(C[W.BACK, W.BACK] / C[W.BACK].sum()),
               "formula": W.formula_bits(p, W.N_SYM) * 60 / W.t_sel(n_rep),
               "confusion": W.mi_of_table(C) * 60 / W.t_sel(n_rep),
               "walk": W.walk_rate(p, n_rep), "walk_k2": W.walk_rate(p, n_rep, 2),
               "selections_per_min": 60 / W.t_sel(n_rep), "typed": None, "typed_k2": None}
        if seed == 2800:
            row["confusion_counts"] = C.astype(int).tolist()
        if p > 0.55:
            sel = W.copy_type(n_rep, errors, 8000, rng)
            row["typed"] = 8000 / sel * np.log2(W.N_SYM - 1) * 60 / W.t_sel(n_rep)
            row["progress_per_selection"] = 8000 / sel
        if errors == "even" and 1 - 3 * (1 - p) > 0.05:
            sel = W.copy_type(n_rep, errors, 8000, rng, cost=2)
            row["typed_k2"] = 8000 / sel * np.log2(W.N_SYM - 1) * 60 / W.t_sel(n_rep)
        e3.append(row)
out["E3"] = e3

# ------------------------------------------------------------------ E4
rng = np.random.default_rng(ss[3])
e4 = []
for n_rep in (4, 6):
    intended = rng.integers(0, W.N_SYM, (2000, 30))
    ch = W.choose(intended.ravel(), n_rep, "even", rng).reshape(2000, 30)
    p_block = (ch == intended).mean(1)
    e4.append({"n_rep": n_rep, "rates": [W.formula_bits(p, W.N_SYM) * 60 / W.t_sel(n_rep) for p in p_block],
               "p_block": p_block.tolist()})
out["E4"] = e4

out["seconds"] = time.process_time() - t0
os.makedirs("runs", exist_ok=True)
with open(f"runs/seed_{seed}.json", "w", encoding="utf-8") as f:
    json.dump(out, f)
print(f"seed {seed}: {out['seconds']:.1f} processor seconds (E1 {out['E1_seconds']:.1f}, E2 {out['E2_seconds']:.1f})")
