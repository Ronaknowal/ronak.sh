"""Reads the saved runs and prints every success line with its interval. Writes runs/summary.json.

Medians over the ten final seeds lead; paired intervals are mean +/- t(0.975, 9) s / sqrt(10);
counts carry Wilson intervals; "the same" only if the whole interval lies within +/- 0.03.
usage: python report.py [--runs runs] [--out runs/summary.json]
"""
import sys, json, os
import numpy as np

T975 = 2.2621571627409915                    # t(0.975, 9)
SEEDS = list(range(9101, 9111))
SIZE2, HAND = "objective's best, size 2", "hand-made, distance to goal"


def interval(d):
    d = np.asarray(d, float); m = d.mean(); h = T975 * d.std(ddof=1) / np.sqrt(len(d))
    return dict(mean=float(m), lo=float(m - h), hi=float(m + h), median=float(np.median(d)), each=[float(v) for v in d])


def wilson(k, n, z=1.959963984540054):
    p = k / n; c = (p + z * z / (2 * n)) / (1 + z * z / n); h = z * np.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / (1 + z * z / n)
    return dict(count=int(k), n=int(n), lo=float(c - h), hi=float(c + h))


def verdict(iv):
    if iv["lo"] > 0 or iv["hi"] < 0:
        word = "settled"
    else:
        word = "not settled"
    same = iv["lo"] >= -0.03 and iv["hi"] <= 0.03
    return word + (", the same (within +/- 0.03)" if same else "")


def load(runs):
    R = {}
    for hall in ("draught", "calm"):
        for s in SEEDS:
            R[hall, s] = json.load(open(f"{runs}/run_{s}_{hall}_between.json"))
    return R


def main(runs, out):
    R = load(runs); S = {}
    rms = lambda hall, arm: [R[hall, s]["arms"][arm]["rms"] for s in SEEDS]
    arms = list(R["draught", 9101]["arms"])
    S["rms"] = {hall: {a: [R[hall, s]["arms"][a]["rms"] if a in R[hall, s]["arms"] else None for s in SEEDS] for a in arms} for hall in ("draught", "calm")}
    S["grabs"] = {hall: {a: [R[hall, s]["arms"][a]["grabs"] if a in R[hall, s]["arms"] else None for s in SEEDS] for a in arms} for hall in ("draught", "calm")}
    S["trolley"] = {hall: {a: [R[hall, s]["arms"][a]["trolley_rms"] if a in R[hall, s]["arms"] else None for s in SEEDS] for a in arms} for hall in ("draught", "calm")}
    S["floor"] = {hall: R[hall, 9101]["floor"] for hall in ("draught", "calm")}
    S["keeps"] = {hall: [R[hall, s]["keeps"] for s in SEEDS] for hall in ("draught", "calm")}
    S["reads"] = {hall: [R[hall, s]["reads"] for s in SEEDS] for hall in ("draught", "calm")}
    S["shares"] = {hall: [R[hall, s]["shares"] for s in SEEDS] for hall in ("draught", "calm")}
    S["loss"] = {hall: [R[hall, s]["loss"] for s in SEEDS] for hall in ("draught", "calm")}
    S["predicted"] = {hall: [R[hall, s]["predicted"] for s in SEEDS] for hall in ("draught", "calm")}
    S["size1_loss"] = {hall: [R[hall, s]["size1"]["loss"] for s in SEEDS] for hall in ("draught", "calm")}
    S["other_loss"] = {hall: [R[hall, s].get("other_ending", {}).get("loss") for s in SEEDS] for hall in ("draught", "calm")}
    S["without_push"] = {hall: [R[hall, s]["without_push"] for s in SEEDS] for hall in ("draught", "calm")}
    S["learned"] = {hall: {a: [{k: R[hall, s]["arms"][a][k] for k in ("keeps", "reads", "one_step", "ten_steps", "lamp_part")} for s in SEEDS]
                           for a in R[hall, 9101]["arms"] if "keeps" in R[hall, 9101]["arms"][a] and all(a in R[hall, s]["arms"] for s in SEEDS)}
                    for hall in ("draught", "calm")}
    S["lamp_row"] = [R["draught", s].get("lamp_row") for s in SEEDS]
    print("V-JEPA extensions: the claw machine, final seeds 9101 to 9110, lamp placed between\n")

    # ---- L0
    runs_ok = [R[h, s]["passes"] for h in ("draught", "calm") for s in SEEDS]
    gap = [R["draught", s]["arms"]["true simulator"]["rms"] - R["draught", s]["floor"] for s in SEEDS]
    untouched = [R[h, s]["arms"]["joystick untouched"]["rms"] for h in ("draught", "calm") for s in SEEDS]
    big = [R["draught", s]["arms"]["true simulator, 256 tries x 5 rounds"]["rms"] - R["draught", s]["arms"]["true simulator"]["rms"] for s in SEEDS[:3]]
    L0 = dict(encoder_runs=wilson(sum(runs_ok), len(runs_ok)), true_minus_floor=interval(gap), untouched_min=float(min(untouched)),
              big_minus_small=[float(v) for v in big],
              a_same_within_max=float(max(R[h, s]["a_same_within"] for h in ("draught", "calm") for s in SEEDS)),
              c_gap_max=float(max(R[h, s]["c_gap"] for h in ("draught", "calm") for s in SEEDS)))
    L0["passes"] = bool(all(runs_ok) and L0["true_minus_floor"]["median"] < 0.05 and L0["untouched_min"] > 5 and all(abs(v) <= 0.01 for v in big))
    S["L0"] = L0
    print(f"L0  encoder tests passed in {sum(runs_ok)} of {len(runs_ok)} runs (largest gap inside one description {L0['a_same_within_max']:.2e}; "
          f"largest gap to D8's prediction {100 * L0['c_gap_max']:.2f}%)")
    print(f"    true simulator minus floor, draught: median {L0['true_minus_floor']['median']:.4f}; untouched, smallest miss {L0['untouched_min']:.3f}; "
          f"256 x 5 minus 64 x 3 on 9101 to 9103: {', '.join(f'{v:+.4f}' for v in big)}  -> {'PASS' if L0['passes'] else 'FAIL'}")

    # ---- L1
    d1 = np.subtract(rms("draught", SIZE2), rms("draught", HAND)); iv1 = interval(d1)
    claw_d = [R["draught", s]["reads"]["claw"] for s in SEEDS]
    L1 = dict(diff=iv1, claw=claw_d, claw_median=float(np.median(claw_d)), claw_below=wilson(sum(c < 0.1 for c in claw_d), 10))
    L1["passes"] = bool(iv1["median"] >= 0.20 and iv1["lo"] > 0.20 and L1["claw_median"] <= 0.05 and L1["claw_below"]["count"] >= 9)
    S["L1"] = L1
    print(f"L1  draught, best size 2 minus hand-made: median {iv1['median']:+.3f}, mean {iv1['mean']:+.3f} [{iv1['lo']:+.3f}, {iv1['hi']:+.3f}]; "
          f"claw readout median {L1['claw_median']:.4f}, below 0.1 in {L1['claw_below']['count']} of 10  -> {'PASS' if L1['passes'] else 'FAIL'}")

    # ---- L1b
    wc = {h: [R[h, s]["without_claw"] / 20 for s in SEEDS] for h in ("draught", "calm")}
    iv1b = interval(np.subtract(wc["draught"], wc["calm"]))
    tot = {h: int(sum(R[h, s]["without_claw"] for s in SEEDS)) for h in ("draught", "calm")}
    S["L1b"] = dict(share=wc, diff=iv1b, total=tot, total_wilson={h: wilson(tot[h], 200) for h in tot})
    print(f"L1b local search from 20 random starts ends without the claw: draught {tot['draught']} of 200, calm {tot['calm']} of 200; "
          f"paired difference of shares {iv1b['mean']:+.3f} [{iv1b['lo']:+.3f}, {iv1b['hi']:+.3f}]: {verdict(iv1b)}")

    # ---- L2
    d_calm = np.subtract(rms("calm", SIZE2), rms("calm", HAND)); iv2 = interval(d1 - d_calm)
    claw_c = [R["calm", s]["reads"]["claw"] for s in SEEDS]
    L2 = dict(diff=iv2, calm_diff=interval(d_calm), claw=claw_c, claw_median=float(np.median(claw_c)), claw_above=wilson(sum(c > 0.9 for c in claw_c), 10))
    L2["passes"] = bool(iv2["lo"] > 0.20 and L2["claw_median"] >= 0.95 and L2["claw_above"]["count"] >= 9)
    S["L2"] = L2
    print(f"L2  (size 2 minus hand-made) draught minus calm: {iv2['mean']:+.3f} [{iv2['lo']:+.3f}, {iv2['hi']:+.3f}]; calm alone {L2['calm_diff']['mean']:+.4f} "
          f"[{L2['calm_diff']['lo']:+.4f}, {L2['calm_diff']['hi']:+.4f}]; calm claw readout median {L2['claw_median']:.4f}, above 0.9 in {L2['claw_above']['count']} of 10"
          f"  -> {'PASS' if L2['passes'] else 'FAIL'}")

    # ---- L2b
    ex = json.load(open(f"{runs}/extras.json")) if os.path.exists(f"{runs}/extras.json") else {}
    place = {p: [ex.get(f"placement_{p}_{s}") for s in SEEDS] for p in ("below", "above")}
    if all(place["above"]):
        ca = [r["reads"]["claw"] for r in place["above"]]; cb = [r["reads"]["claw"] for r in place["below"]]
        L2b = dict(above=ca, below=cb, above_count=wilson(sum(c > 0.9 for c in ca), 10), below_count=wilson(sum(c > 0.9 for c in cb), 10),
                   keeps_above=[r["keeps"] for r in place["above"]], keeps_below=[r["keeps"] for r in place["below"]],
                   shares_above=[r["shares"] for r in place["above"]], shares_below=[r["shares"] for r in place["below"]],
                   gap_above=float(max(abs(r["loss"] / r["predicted"] - 1) for r in place["above"])),
                   gap_below=float(max(abs(r["loss"] / r["predicted"] - 1) for r in place["below"])))
        L2b["passes"] = bool(L2b["above_count"]["count"] >= 9)
        S["L2b"] = L2b
        print(f"L2b draught, lamp above: claw readout above 0.9 in {L2b['above_count']['count']} of 10 (median {np.median(ca):.4f}); "
              f"lamp below: in {L2b['below_count']['count']} of 10 (median {np.median(cb):.4f})  -> {'PASS' if L2b['passes'] else 'FAIL'}")
    else:
        print("L2b not yet run")

    # ---- L3 (both halls computed; the line is on the draught)
    L3 = {}
    for h in ("draught", "calm"):
        acc = {}
        for a in (SIZE2, "all whitened directions"):
            for which in ("last", "first"):
                acc[a, which] = [float(np.mean(np.subtract(R[h, s]["arms"][a][f"promised_{which}"], R[h, s]["arms"][a]["seen_after"]))) for s in SEEDS]
        per_play = {a: [float(np.mean(np.abs(np.subtract(R[h, s]["arms"][a]["promised_last"], R[h, s]["arms"][a]["seen_after"])))) for s in SEEDS]
                    for a in (SIZE2, "all whitened directions")}
        L3[h] = dict(size2_last=interval(acc[SIZE2, "last"]), white_last=interval(acc["all whitened directions", "last"]),
                     size2_first=interval(acc[SIZE2, "first"]), white_first=interval(acc["all whitened directions", "first"]),
                     diff_last=interval(np.subtract(acc[SIZE2, "last"], acc["all whitened directions", "last"])),
                     diff_first=interval(np.subtract(acc[SIZE2, "first"], acc["all whitened directions", "first"])),
                     per_play_size2=per_play[SIZE2], per_play_white=per_play["all whitened directions"],
                     lamp_part_size2=[R[h, s]["arms"][SIZE2]["lamp_part"] for s in SEEDS])
        x = L3[h]
        x["passes"] = bool(abs(x["size2_last"]["median"]) <= 0.05 and abs(x["white_last"]["median"]) <= 0.05
                           and x["diff_last"]["lo"] <= 0 <= x["diff_last"]["hi"] and x["diff_first"]["lo"] <= 0 <= x["diff_first"]["hi"])
        print(f"L3  {h}: last promise minus seen afterwards, median size 2 {x['size2_last']['median']:+.4f}, all whitened {x['white_last']['median']:+.4f}; "
              f"paired difference last {x['diff_last']['mean']:+.4f} [{x['diff_last']['lo']:+.4f}, {x['diff_last']['hi']:+.4f}], "
              f"first {x['diff_first']['mean']:+.4f} [{x['diff_first']['lo']:+.4f}, {x['diff_first']['hi']:+.4f}]  -> {'PASS' if x['passes'] else 'FAIL'}")
        print(f"         first promise minus seen, medians: size 2 {x['size2_first']['median']:+.4f}, all whitened {x['white_first']['median']:+.4f}; "
              f"per play, mean size of the gap (last promise): size 2 {np.mean(per_play[SIZE2]):.3f}, all whitened {np.mean(per_play['all whitened directions']):.3f}")
    S["L3"] = L3

    # ---- L4 (both halls)
    pairs = [("hand-made minus true simulator", HAND, "true simulator"),
             ("hand-made (cost on the claw) minus true simulator", "hand-made, cost on the claw", "true simulator"),
             ("raw minus hand-made", "raw readings, as they are", HAND),
             ("raw scaled minus raw", "raw readings, each cell scaled to spread 1", "raw readings, as they are"),
             ("polished reflex minus hand-made", "reflex, four dials, polished", HAND),
             ("polished reflex minus true simulator", "reflex, four dials, polished", "true simulator"),
             ("push-towards reflex minus best size 2", "reflex: push towards the goal", SIZE2),
             ("all whitened minus raw", "all whitened directions", "raw readings, as they are"),
             ("all whitened in the cells' units minus all whitened", "all whitened directions, distance in the cells' units", "all whitened directions"),
             ("all whitened in the cells' units minus raw", "all whitened directions, distance in the cells' units", "raw readings, as they are"),
             ("local search's other ending minus hand-made", "local search's other ending", HAND),
             ("best size 2 minus local search's other ending", SIZE2, "local search's other ending"),
             ("best size 2 minus best size 1", SIZE2, "objective's best, size 1"),
             ("encoder chosen without the push minus best size 2", "size 2, encoder chosen without the push", SIZE2)]
    L4 = {}
    for h in ("draught", "calm"):
        L4[h] = {}
        for name, a, b in pairs:
            if all(a in R[h, s]["arms"] and b in R[h, s]["arms"] for s in SEEDS):
                iv = interval(np.subtract(rms(h, a), rms(h, b))); L4[h][name] = iv
                print(f"L4  {h:<7s} {name:<55s} median {iv['median']:+.4f}  mean {iv['mean']:+.4f} [{iv['lo']:+.4f}, {iv['hi']:+.4f}]  {verdict(iv)}")
    S["L4"] = L4

    # ---- L4c
    cut = "size 2, lamp row cut free"
    a_ = interval(np.subtract(rms("draught", SIZE2), rms("draught", cut)))
    b_ = interval(np.subtract(rms("draught", cut), rms("draught", "objective's best, size 1")))
    c_ = interval(np.subtract(rms("draught", "size 2, distance in the cells' units"), rms("draught", "objective's best, size 1")))
    d_ = interval(np.subtract(rms("draught", "size 2, goal photographed with the lamp as at the drop"), rms("draught", "objective's best, size 1")))
    L4c = dict(size2_minus_cut=a_, cut_minus_size1=b_, cells_units_minus_size1=c_, goal_at_drop_minus_size1=d_)
    L4c["passes"] = bool(a_["lo"] > 0 and b_["lo"] <= 0 <= b_["hi"])
    S["L4c"] = L4c
    print(f"L4c draught: size 2 minus size 2 with the lamp row cut {a_['mean']:+.3f} [{a_['lo']:+.3f}, {a_['hi']:+.3f}]; "
          f"cut minus size 1 {b_['mean']:+.4f} [{b_['lo']:+.4f}, {b_['hi']:+.4f}]  -> {'PASS' if L4c['passes'] else 'FAIL'}")
    print(f"    controls: distance in the cells' units minus size 1 {c_['mean']:+.3f} [{c_['lo']:+.3f}, {c_['hi']:+.3f}]; "
          f"goal with the lamp as at the drop minus size 1 {d_['mean']:+.3f} [{d_['lo']:+.3f}, {d_['hi']:+.3f}]")

    # ---- medians of every arm
    print("\nroot mean square miss, median over the ten seeds (smallest, largest); floor draught {:.4f}".format(S["floor"]["draught"]))
    for a in arms:
        line = f"  {a:<56s}"
        for h in ("draught", "calm"):
            v = [x for x in S["rms"][h][a] if x is not None]
            line += f" | {h} {np.median(v):.3f} ({min(v):.3f}, {max(v):.3f})" if v else f" | {h} -"
        print(line)
    S["passes"] = {k: S[k]["passes"] for k in ("L0", "L1", "L2", "L4c") if k in S}
    S["passes"].update({"L2b": S.get("L2b", {}).get("passes"), "L3 draught": S["L3"]["draught"]["passes"]})
    json.dump(S, open(out, "w"), indent=1)
    print(f"\nsuccess lines: {S['passes']}")


if __name__ == "__main__":
    a = sys.argv; runs = a[a.index("--runs") + 1] if "--runs" in a else "runs"
    main(runs, a[a.index("--out") + 1] if "--out" in a else f"{runs}/summary.json")
