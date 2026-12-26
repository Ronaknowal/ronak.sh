"""python -B exact_checks.py : the hand example, the attention layer against explicit gradient steps,
three hand-built machines with equal fares, and the swap test on them. NumPy, seconds. Writes runs/exact.json."""
import json, os, sys
import numpy as np
from taxi import *

sys.stdout.reconfigure(encoding="utf-8")
out = {}

# ---------------------------------------------------------------- 1. the hand example of the page (third measure unused)
X = np.array([[[1., 0, 0], [0, 1, 0]]]); y = np.array([[2., -1]]); xq = np.array([[1., 1, 0]])
Z = tokens(X, y, xq, arrow=False); K = 2
receipts_only = np.zeros((3, 3)); receipts_only[:2, :] = 1          # look[i, j]: token j looks at receipts i only
WKQ, WV, scale = step_layer(1.0, K)
Z1 = layer(Z, WKQ, WV, scale, receipts_only); Z2 = layer(Z1, WKQ, WV, scale, receipts_only)
out["hand"] = dict(prices_after_one_step=(np.einsum("nk,nkd->nd", y, X) / K)[0, :2].tolist(), fare_one_step=float(steps(X, y, xq, 1.0, 1)[0]),
                   slots_after_layer_1=Z1[0, :, Y_].tolist(), slots_after_layer_2=Z2[0, :, Y_].tolist(), fare_two_steps=float(steps(X, y, xq, 1.0, 2)[0]),
                   fare_true_tariff=1.0)
Zs = Z.copy(); Zs[0, 2, Y_] = 3.0
out["hand"]["asked_slot_starts_at_3_after_layer_1"] = float(layer(Zs, WKQ, WV, scale, receipts_only)[0, 2, Y_])
print("1. Hand example: receipts (1, 0) -> 2 and (0, 1) -> -1, asked ride (1, 1), step size 1")
print("   prices after one step", out["hand"]["prices_after_one_step"], " fare", out["hand"]["fare_one_step"])
print("   fare slots after layer 1", out["hand"]["slots_after_layer_1"], " after layer 2", out["hand"]["slots_after_layer_2"])
print("   two explicit steps give the fare", out["hand"]["fare_two_steps"])

# ---------------------------------------------------------------- 2. layers against steps, three ways of looking
n, K, size = 2000, 6, 0.7
X, y, xq, fare, w = draw(29001, n, K)
T = K + 1
forms = {"only receipts are looked at, every receipt sees every receipt": np.zeros((T, T)),
         "the asked ride is looked at too": np.ones((T, T)),
         "receipts see only themselves and earlier receipts": np.zeros((T, T))}
forms["only receipts are looked at, every receipt sees every receipt"][:K, :] = 1
for j in range(T):
    forms["receipts see only themselves and earlier receipts"][:min(j + 1, K), j] = 1
WKQ, WV, scale = step_layer(size, K)
print(f"\n2. J layers against J gradient steps: {n} prompts, {K} receipts, step size {size}. Difference of the two fares.")
print(f"   {'layers':>6}  {'largest':>10}  {'mean':>10}  {'share above 0.01':>17}")
out["stack"] = {}
for name, look in forms.items():
    print("   " + name)
    Z = tokens(X, y, xq, arrow=False); rows = []
    for J in (1, 2, 3, 4):
        Z = layer(Z, WKQ, WV, scale, look)
        diff = np.abs(-Z[:, K, Y_] - steps(X, y, xq, size, J))
        rows.append(dict(layers=J, largest=float(diff.max()), mean=float(diff.mean()), share_above=float((diff > 0.01).mean())))
        print(f"   {J:>6}  {diff.max():>10.2e}  {diff.mean():>10.2e}  {(diff > 0.01).mean():>17.3f}")
    out["stack"][name] = rows

# ---------------------------------------------------------------- 3. three machines, equal fares
K = 8; size = law_one_step(K)[0]
XA, yA, xa, _, wA = draw(32000, n, K); XB, yB, xb, _, wB = draw(32001, n, K); XC, yC, xc, _, wC = draw(32002, n, K)
XA2, _, _, _, _ = draw(32003, n, K); yA2 = np.einsum("nkd,nd->nk", XA2, wA) + SIGMA * np.random.default_rng(32004).standard_normal((n, K))
machines = {"in-place build": in_place(size, K), "note build": note_build(size, K), "note at the asked ride": note_at_ride(size, K)}
step_fare = steps(XA, yA, xa, size)
out["equal_fares"] = {}
print(f"\n3. Three machines against one explicit step ({n} prompts, {K} receipts, size {size:.4f}): largest difference of the fare")
for name, blocks in machines.items():
    fare_m, _ = run(tokens(XA, yA, xa), blocks)
    out["equal_fares"][name] = float(np.abs(fare_m - step_fare).max())
    print(f"   {name:24s} {out['equal_fares'][name]:.1e}")

# ---------------------------------------------------------------- 4. the swap test on the machines
tariff, nothing, fare_a, other = steps(XA, yA, xb, size), steps(XB, yB, xb, size), steps(XA, yA, xa, size), steps(XB, yB, xa, size)
scale2 = float((tariff ** 2).mean())
empty = (XB[:, :0], yB[:, :0])
rng = np.random.default_rng(32005)
out["swap"] = {}
head = f"   {'what is swapped in':44s} {'after':>5}  {'tariff':>6} {'nothing':>7} {'fare':>6} {'other':>6}  {'R2':>5}  {'size':>5}"
print("\n4. Swap test. State of one token from town A's prompt (ride a) put into town B's prompt (ride b).")
print("   Weights of a free least-squares fit of the swapped output on four candidates:")
print("   tariff = A's prices on ride b; nothing = B's prices on ride b; fare = A's prices on ride a; other = B's prices on ride a.")
print("   size = mean square of the output over that of the tariff candidate. Into a prompt without receipts only tariff and fare are fitted.")
for name, blocks in machines.items():
    print(f"\n   {name}\n{head}")
    _, sA = run(tokens(XA, yA, xa), blocks); _, sB = run(tokens(XB, yB, xb), blocks); _, sC = run(tokens(XC, yC, xc), blocks)
    _, sA2 = run(tokens(XA2, yA2, xa), blocks)
    rows = []
    def line(label, b, o, cands, names):
        wts, r2 = shares(o, cands); wd = dict(zip(names, wts))
        row = dict(what=label, after=b, r2=r2, size=float((o ** 2).mean() / scale2), **wd); rows.append(row)
        cell = lambda k: f"{wd[k]:6.2f}" if k in wd else "     -"
        print(f"   {label:44s} {b:>5}  {cell('tariff')} {cell('nothing'):>7} {cell('fare')} {cell('other')}  {r2:5.2f}  {row['size']:5.2f}")
    four, names4 = [tariff, nothing, fare_a, other], ["tariff", "nothing", "fare", "other"]
    for b in range(1, len(blocks) + 1):
        o, _ = run(tokens(XB, yB, xb), blocks, (b, -1, sA[b - 1][:, -1], None)); line("arrow, into town B's prompt", b, o, four, names4)
    for b in range(1, len(blocks) + 1):
        o, _ = run(tokens(*empty, xb), blocks, (b, -1, sA[b - 1][:, -1], None)); line("arrow, into a prompt without receipts", b, o, [tariff, fare_a], ["tariff", "fare"])
    for b in range(1, len(blocks) + 1):
        o, _ = run(tokens(XB, yB, xb), blocks, (b, -2, sA[b - 1][:, -2], None)); line("asked-ride token, into town B's prompt", b, o, four, names4)
    if name == "note at the asked ride":
        o, _ = run(tokens(XB, yB, xb), blocks, (1, -2, sA[0][:, -2, NOTE], NOTE)); line("only the 3 note slots of the asked ride", 1, o, four, names4)
    # controls, arrow after the block where the machine's code or fare stands
    b = 1
    o, _ = run(tokens(XB, yB, xb), blocks, (b, -1, sB[b - 1][:, -1], None)); line("control: B's own arrow state put back", b, o, four, names4)
    o, _ = run(tokens(XB, yB, xb), blocks, (b, -1, sC[b - 1][:, -1], None)); line("control: arrow of a third town", b, o, four, names4)
    o, _ = run(tokens(XB, yB, xb), blocks, (b, -1, sA2[b - 1][:, -1], None)); line("control: arrow of town A, other receipts", b, o, four, names4)
    o, _ = run(tokens(XB, yB, xb), blocks, (b, -1, rng.standard_normal(sA[0][:, -1].shape), None)); line("control: random numbers", b, o, four, names4)
    out["swap"][name] = rows

os.makedirs("runs", exist_ok=True)
json.dump(out, open("runs/exact.json", "w", encoding="utf8"), indent=1)
