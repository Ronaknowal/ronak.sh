"""Train a small base network, fine-tune it twice, and merge the fine-tunes.

Run:  python merge_study.py            (CPU, about two to four minutes)
Writes merge-results.json next to this file and prints a summary.
Every merge setting is chosen on validation images; test images are only scored.
"""
import json
from pathlib import Path
import torch
import merging as M
from digits_tasks import DOMAINS, load_splits, make_model, pretrain_base, train, accuracy, loss, clone

torch.set_num_threads(4)
data = load_splits(seed=0)
net = make_model(0)


def scores(state, part):
    return {d: round(accuracy(net, state, *data[d, part]), 4) for d in DOMAINS}


def mean(s):
    return round(sum(s.values()) / len(s), 4)


def fine_tune(base, domain, epochs=10, lr=0.01, seed=2, weight_decay=0.0):
    model = make_model(0)
    model.load_state_dict(base)
    x, y = data[domain, "train"]
    return clone(train(model, x, y, epochs, lr, seed, weight_decay).state_dict())


def pick(candidates):
    """candidates: list of (setting, state). Return the best by mean validation accuracy."""
    best = max(candidates, key=lambda c: mean(scores(c[1], "val")))
    return best


results = {}
base = pretrain_base(data, seed=0)
A = fine_tune(base, "rotated")
B = fine_tune(base, "inverted")
M.check_compatible(base, A, B)
tau_a, tau_b = M.task_vector(base, A), M.task_vector(base, B)

results["task_vectors"] = {
    "cosine": round(M.cosine(tau_a, tau_b), 4),
    "norm_A": round(float(M.flat(tau_a).norm()), 4),
    "norm_B": round(float(M.flat(tau_b).norm()), 4),
    "mean_abs_A": round(float(M.flat(tau_a).abs().mean()), 5),
    "mean_abs_B": round(float(M.flat(tau_b).abs().mean()), 5),
    "parameters": int(M.flat(tau_a).numel()),
}

# --- merges, each setting chosen on validation images ---------------------------------
grid = [round(0.1 * i, 1) for i in range(1, 16)]
merges = {
    "average": ("weights 0.5/0.5", M.linear([A, B])),
    "task arithmetic": pick([(f"lambda {l}", M.task_arithmetic(base, [A, B], l)) for l in grid]),
    "TIES": pick([(f"keep {k}, lambda {l}", M.ties(base, [A, B], k, l))
                  for k in (0.1, 0.2, 0.5) for l in grid]),
    "DARE + TIES": pick([(f"drop {p}, lambda {l}", M.dare_ties(base, [A, B], p, l, seed=0))
                         for p in (0.3, 0.5, 0.7, 0.9) for l in grid]),
    "SLERP": pick([(f"t {t}", M.slerp(A, B, t)) for t in (0.3, 0.4, 0.5, 0.6, 0.7)]),
}
table = {"base": ("", base), "fine-tune A (rotated)": ("", A), "fine-tune B (inverted)": ("", B), **merges}
results["models"] = {name: {"setting": s, "val": scores(st, "val"), "test": scores(st, "test")}
                     for name, (s, st) in table.items()}

# --- TIES sign election: total mass versus count of votes -------------------------------
trimmed = [M.trim(tau_a, 0.2), M.trim(tau_b, 0.2)]
mass, count = M.elect_and_merge(trimmed, "mass"), M.elect_and_merge(trimmed, "count")
both = (M.flat(trimmed[0]) != 0) & (M.flat(trimmed[1]) != 0)
conflict = both & (torch.sign(M.flat(trimmed[0])) != torch.sign(M.flat(trimmed[1])))
results["sign_election"] = {
    "kept_by_both": int(both.sum()),
    "sign_conflicts": int(conflict.sum()),
    "rules_disagree": int((torch.sign(M.flat(mass)) != torch.sign(M.flat(count))).sum()),
    "test_mean_mass_rule": mean(scores(M.add(base, mass), "test")),
    "test_mean_count_rule": mean(scores(M.add(base, count), "test")),
}

# --- SLERP between two fine-tunes of one base: how far apart are the tensors? ------------
per_tensor = {}
for k in A:
    va, vb = A[k].reshape(-1).double(), B[k].reshape(-1).double()
    per_tensor[k] = round(float(va @ vb / (va.norm() * vb.norm())), 6)
slerp_half = M.slerp(A, B, 0.5)
results["slerp"] = {
    "tensor_cosine_A_B": per_tensor,
    "tensors_using_linear_fallback": sum(abs(c) > 0.9995 for c in per_tensor.values()),
    "largest_difference_from_average": float(max((slerp_half[k] - M.linear([A, B])[k]).abs().max() for k in A)),
}

# --- negation: subtract the rotated task vector ------------------------------------------
results["negation"] = {str(l): scores(M.add(base, tau_a, -l), "test") for l in (0.5, 1.0)}

# --- the plane through base, A and B (validation accuracy) ------------------------------
coords = [round(-0.5 + 0.125 * i, 3) for i in range(17)]
plane = {d: [] for d in DOMAINS}
for b_coef in coords:
    rows = {d: [] for d in DOMAINS}
    for a_coef in coords:
        s = {k: base[k] + a_coef * tau_a[k] + b_coef * tau_b[k] for k in base}
        for d, v in scores(s, "val").items():
            rows[d].append(round(v, 3))
    for d in DOMAINS:
        plane[d].append(rows[d])
results["plane"] = {"coords": coords, "val_accuracy": plane}

# --- linear paths: shared base versus independent training ------------------------------
ts = [round(0.05 * i, 2) for i in range(21)]
other_base = pretrain_base(data, seed=7)
B_other = fine_tune(other_base, "inverted")
paths = {"A to B (shared base)": (A, B), "two independent pretrainings": (base, other_base),
         "A to B' (different bases)": (A, B_other)}
results["paths"] = {"t": ts}
for name, (p, q) in paths.items():
    results["paths"][name] = {
        "val_mean_accuracy": [mean(scores(M.linear([p, q], [1 - t, t]), "val")) for t in ts],
        "val_loss_upright": [round(loss(net, M.linear([p, q], [1 - t, t]), *data["upright", "val"]), 4)
                             for t in ts],
    }

# --- DARE: drop rate against delta size --------------------------------------------------
A_big = fine_tune(base, "rotated", epochs=40, lr=0.1)
drops = [0.0, 0.3, 0.5, 0.7, 0.8, 0.9, 0.95, 0.99]
results["dare"] = {"drops": drops}
for name, tuned in (("small steps (lr 0.01, 10 epochs)", A), ("large steps (lr 0.1, 40 epochs)", A_big)):
    tau = M.task_vector(base, tuned)
    runs = []
    for seed in range(5):
        g = torch.Generator().manual_seed(seed)
        runs.append([scores(M.add(base, M.dare(tau, p, g)), "val")["rotated"] for p in drops])
    results["dare"][name] = {
        "mean_abs_delta": round(float(M.flat(tau).abs().mean()), 5),
        "first_entries_layer2_row0": [round(float(v), 5) for v in tau["2.weight"][0, :24]],
        "rotated_val_accuracy_by_seed": runs,
    }

# --- model soups on the rotated domain ---------------------------------------------------
recipes = [(lr, ep, wd, sd) for lr, ep, wd, sd in
           [(0.01, 20, 0, 11), (0.02, 20, 0, 12), (0.03, 15, 1e-4, 13), (0.05, 10, 0, 14),
            (0.02, 30, 1e-3, 15), (0.04, 20, 0, 16), (0.3, 10, 0, 17), (0.5, 10, 0, 18)]]
ingredients = []
for lr, ep, wd, sd in recipes:
    st = fine_tune(base, "rotated", epochs=ep, lr=lr, seed=sd, weight_decay=wd)
    ingredients.append({"recipe": f"lr {lr}, {ep} epochs, wd {wd}, seed {sd}", "state": st,
                        "val": scores(st, "val")["rotated"], "test": scores(st, "test")["rotated"]})
ingredients.sort(key=lambda r: -r["val"])
soup, history = [], []
for ing in ingredients:
    trial = soup + [ing["state"]]
    trial_val = scores(M.linear(trial), "val")["rotated"]
    current = scores(M.linear(soup), "val")["rotated"] if soup else -1.0
    kept = trial_val >= current
    if kept:
        soup = trial
    history.append({"recipe": ing["recipe"], "own_val": ing["val"], "soup_val_if_added": trial_val,
                    "kept": kept})
uniform = M.linear([i["state"] for i in ingredients])
results["soups"] = {
    "ingredients": [{k: v for k, v in i.items() if k != "state"} for i in ingredients],
    "greedy_history": history,
    "greedy_size": len(soup),
    "greedy_test": scores(M.linear(soup), "test")["rotated"],
    "uniform_test": scores(uniform, "test")["rotated"],
    "uniform_without_two_highest_lr_test": scores(M.linear([i["state"] for i in ingredients
                                                           if not i["recipe"].startswith(("lr 0.3", "lr 0.5"))]), "test")["rotated"],
    "best_single_test": ingredients[0]["test"],
}

Path(__file__).with_name("merge-results.json").write_text(json.dumps(results, indent=1))

print("task vectors: cosine", results["task_vectors"]["cosine"],
      "| mean |delta| A", results["task_vectors"]["mean_abs_A"], "B", results["task_vectors"]["mean_abs_B"])
print(f"{'model':24s} {'setting':22s} " + " ".join(f"{d:>9s}" for d in DOMAINS) + "  (test accuracy)")
for name, row in results["models"].items():
    print(f"{name:24s} {row['setting']:22s} " + " ".join(f"{row['test'][d]:9.3f}" for d in DOMAINS))
se = results["sign_election"]
print("TIES keep 0.2: kept by both", se["kept_by_both"], "| opposite signs", se["sign_conflicts"],
      "| mass and count rules disagree on", se["rules_disagree"])
for name in paths:
    acc = results["paths"][name]["val_mean_accuracy"]
    print(f"path {name}: mean val accuracy at t=0, 0.5, 1 -> {acc[0]:.3f} {acc[10]:.3f} {acc[20]:.3f}")
for name in ("small steps (lr 0.01, 10 epochs)", "large steps (lr 0.1, 40 epochs)"):
    r = results["dare"][name]
    avg = [sum(run[i] for run in r["rotated_val_accuracy_by_seed"]) / 5 for i in range(len(drops))]
    print(f"DARE {name}, mean |delta| {r['mean_abs_delta']}: " +
          " ".join(f"p{p}={a:.3f}" for p, a in zip(drops, avg)))
sl = results["slerp"]
print("SLERP A,B: tensor cosines", min(sl["tensor_cosine_A_B"].values()), "to", max(sl["tensor_cosine_A_B"].values()),
      "|", sl["tensors_using_linear_fallback"], "of", len(A), "tensors fall back to linear")
for l, v in results["negation"].items():
    print(f"base - {l} * tau_A (test):", " ".join(f"{d} {v[d]:.3f}" for d in DOMAINS))
s = results["soups"]
print("soups (rotated test): best single", s["best_single_test"], "| uniform", s["uniform_test"],
      "| uniform without lr 0.3 and 0.5", s["uniform_without_two_highest_lr_test"],
      "| greedy", s["greedy_test"], f"({s['greedy_size']} of {len(recipes)} kept)")
