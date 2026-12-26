"""The gate before the final runs: is the exhaustive search really at the objective's best?

Tuning seeds 901 to 904, three placements of the lamp's wander, both halls: 24 runs without
any planning. Passes only if in every run
 (a) no random start ends at a different description (dropped directions more than 2 degrees
     apart) with a lower loss, and inside the exhaustive answer's description all losses agree to 1%;
 (b) the loss with the push given is not above the loss without it, for the same description;
 (c) the exhaustive loss lies within 2% of the mean of the two lowest unforeseeable shares.
usage: python gate.py [--out runs]
"""
import sys, json, time
import claw, describe
import numpy as np


def one(seed, sigma, placement, starts=20, back=0.0, claw_grain=None, full=True, wgrain=claw.GRAIN):
    """Everything about the descriptions of one seed, hall and placement. No planning."""
    rng = np.random.default_rng(seed); drift = claw.DRIFT[placement]
    F, U, S, L = claw.play(400, 30, sigma, rng, drift, back=back, claw_grain=claw_grain)
    Fv, Uv, Sv, Lv = claw.play(200, 30, sigma, rng, drift, back=back, claw_grain=claw_grain)
    wh = describe.Whitener(F, wgrain); Y, Yv = wh(F), wh(Fv)
    targets = dict(trolley=(S[..., 0], Sv[..., 0]), claw=(S[..., 2], Sv[..., 2]), lamp=(L, Lv))
    mo = describe.Moments(Y, U); out = dict(seed=seed, sigma=sigma, placement=placement, directions=int(Y.shape[-1]))
    if Y.shape[-1] != 3:
        return out, None
    ev, V = mo.shares(); share = {}
    for i in range(3):
        _, rd = describe.names(V[:, i:i + 1], Y, Yv, targets); share[max(rd, key=rd.get)] = float(ev[i])
    out["shares"] = share; out["predicted"] = float(np.sort(ev)[:2].mean())
    Q, loss, n, grid = mo.exhaustive(2)
    kept, rd = describe.names(Q, Y, Yv, targets)
    out.update(loss=loss, grid=grid, keeps=kept, reads=rd)
    keepers = dict(wh=wh, Y=Y, Yv=Yv, U=U, Uv=Uv, S=S, Sv=Sv, L=L, Lv=Lv, F=F, Fv=Fv, mo=mo, Q=Q, n=n, targets=targets)
    if not full:
        return out, keepers
    mo0 = describe.Moments(Y, U, with_push=False)
    out["loss_without_push_same"] = float(mo0.loss(Q))
    loc = mo.local(2, np.random.default_rng(seed * 10 + 2), starts)
    ends = []
    for l_, n_ in loc:
        kept_, rd_ = describe.names(mo._Q(n_, 2), Y, Yv, targets)
        ends.append(dict(loss=l_, angle=describe.angle(n, n_), keeps=kept_, claw=rd_["claw"], n=[float(v) for v in n_]))
    out["starts"] = ends
    same = [e for e in ends if e["angle"] <= 2.0]; other = [e for e in ends if e["angle"] > 2.0]
    out["a_other_lower"] = int(sum(e["loss"] < loss for e in other))
    out["a_same_within"] = float(max([abs(e["loss"] / loss - 1) for e in same], default=0.0))
    out["b_ok"] = bool(loss <= out["loss_without_push_same"] + 1e-12)
    out["c_gap"] = float(abs(loss / out["predicted"] - 1))
    out["without_claw"] = int(sum(e["claw"] < 0.5 for e in ends))
    out["passes"] = bool(out["a_other_lower"] == 0 and out["a_same_within"] <= 0.01 and out["b_ok"] and out["c_gap"] <= 0.02)
    keepers["starts"] = loc
    return out, keepers


if __name__ == "__main__":
    out_dir = sys.argv[sys.argv.index("--out") + 1] if "--out" in sys.argv else "runs"
    t0 = time.process_time(); rows = []; ok = True
    print("seed hall    lamp     shares: trolley  claw     lamp    | best keeps     loss     predicted | starts at it, elsewhere (lower), without the claw | pass")
    for placement in ("below", "between", "above"):
        for sigma in (0.0, 0.08):
            for seed in (901, 902, 903, 904):
                r, _ = one(seed, sigma, placement); rows.append(r); ok &= r["passes"]
                s = r["shares"]; at = sum(e["angle"] <= 2.0 for e in r["starts"])
                print(f"{seed}  {'draught' if sigma else 'calm   '} {placement:<8s} {s['trolley']:.5f} {s['claw']:.5f} {s['lamp']:.5f} | "
                      f"{r['keeps']:<13s} {r['loss']:.5f}  {r['predicted']:.5f}   | {at:2d}, {20 - at:2d} ({r['a_other_lower']}), {r['without_claw']:2d}"
                      f" | {'yes' if r['passes'] else 'NO'}")
    json.dump(rows, open(f"{out_dir}/gate.json", "w"))
    print(f"gate {'PASSED' if ok else 'FAILED'}: {sum(r['passes'] for r in rows)} of {len(rows)} runs; processor seconds {time.process_time() - t0:.1f}")
    sys.exit(0 if ok else 1)
