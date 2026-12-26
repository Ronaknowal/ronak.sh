"""Read the raw results of the final worlds and print every figure of the lesson, with full digits in results.json.
Nothing is chosen here: the arm called "best" at a number of bags was fixed by the tuning worlds.
Usage: python analyse.py <folder with final_*.json, control_*.json, tuning files> <results.json>"""
import sys, json, glob, os, math
sys.stdout.reconfigure(encoding="utf-8")
import numpy as np

SRC, DEST = sys.argv[1], sys.argv[2]
T975 = {1: 12.7062, 2: 4.3027, 3: 3.1824, 4: 2.7764, 5: 2.5706, 6: 2.4469, 7: 2.3646, 8: 2.3060, 9: 2.2622, 10: 2.2281, 11: 2.2010}
worlds = sorted(int(os.path.basename(p)[6:-5]) for p in glob.glob(os.path.join(SRC, "final_*.json")))
F = {w: json.load(open(os.path.join(SRC, f"final_{w}.json"))) for w in worlds}
KS = F[worlds[0]]["K"]
ARMS = list(F[worlds[0]]["arms"])
SELF = "counted table | started from all past, self-labelled notes"
ALLP = "counted table | started from all past"
OWN = "counted table | own bags only"
uses_notes = lambda a: "self-labelled" in a
is_net = lambda a: not a.startswith(("counted", "ridge")) and "(" not in a.split(" | ")[0]


def per_world(arm, kind, ws=None):
    """(worlds, K): mean accuracy over the new shops of one kind."""
    return np.array([np.mean(F[w]["arms"][arm][kind], 0) for w in (ws or worlds) if kind in F[w]["arms"][arm]])


def stats(values):
    v = np.asarray(values, float)
    n = len(v)
    out = dict(values=v.tolist(), median=float(np.median(v)), mean=float(v.mean()), low=float(v.min()), high=float(v.max()), n=n)
    if n > 1:
        half = T975[n - 1] * v.std(ddof=1) / math.sqrt(n)
        out.update(ci=[float(v.mean() - half), float(v.mean() + half)], positive=int((v > 0).sum()),
                   settled=bool(v.mean() - half > 0 or v.mean() + half < 0))
    return out


def diff(a, b, kind, ws=None):
    """Paired differences a minus b per world, for every K."""
    A, B = per_world(a, kind, ws), per_world(b, kind, ws)
    return {str(K): (stats(A[:, i] - B[:, i]) if not np.isnan(A[:, i] - B[:, i]).any() else None) for i, K in enumerate(KS)}


def wilson(k, n):
    z = 1.959964
    p = k / n
    centre = (p + z * z / (2 * n)) / (1 + z * z / n)
    half = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / (1 + z * z / n)
    return [centre - half, centre + half]


def spearman(a, b):
    ra, rb = np.argsort(np.argsort(a)).astype(float), np.argsort(np.argsort(b)).astype(float)
    ra -= ra.mean(); rb -= rb.mean()
    return float((ra @ rb) / math.sqrt((ra @ ra) * (rb @ rb)))


# ---------------------------------------------------------------- which arm is "best" at each K: from the tuning worlds only
tune = [json.load(open(p)) for p in sorted(glob.glob(os.path.join(SRC, "tune_90[123].json")))]
fit = json.load(open(os.path.join(SRC, "fit_settings.json")))


def tuning_score(arm, K):
    g = fit[arm][str(K)]
    if g is None:
        return float("nan")
    got = []
    for t in tune:
        rows = t[arm]["rows"][str(K)]
        row = [r for r in rows if r[0] == g[:len(r[0])]]
        got.append((row[0][1] + row[0][2]) / 2)
    return float(np.mean(got))


best_plain, best_net = {}, {}
for K in KS:
    plain = [a for a in ARMS if a in tune[0] and not uses_notes(a)]
    best_plain[str(K)] = max(plain, key=lambda a: -1 if math.isnan(tuning_score(a, K)) else tuning_score(a, K))
    nets = [a for a in plain if is_net(a)]
    best_net[str(K)] = max(nets, key=lambda a: tuning_score(a, K))

res = dict(worlds=worlds, K=KS, best_without_notes=best_plain, best_network=best_net, table={}, limits={})
for kind in ("B", "N"):
    res["table"][kind] = {}
    for a in ARMS:
        M = per_world(a, kind)
        med = np.median(M, 0)
        first = next((K for i, K in enumerate(KS) if med[i] >= .99), None)
        res["table"][kind][a] = dict(per_world=M.tolist(), median=med.tolist(), low=M.min(0).tolist(), high=M.max(0).tolist(), first_K_at_99=first)
    res["limits"][kind] = {k: stats([np.mean([s[k] for s in F[w]["shops"][kind]]) for w in worlds]) for k in ("commonest", "best_exam", "best_world")}

# ---------------------------------------------------------------- S1 to S4
PC, CE, PL, LE = "practise code", "code each", "practise layer", "layer each"
res["S1"] = {kind: {str(K): stats(per_world(SELF, kind)[:, i] - per_world(best_plain[str(K)], kind)[:, i]) for i, K in enumerate(KS)} for kind in "BN"}
res["S1_level_K0"] = {kind: stats(per_world(SELF, kind)[:, 0]) for kind in "BN"}
res["S1_network_with_notes"] = {kind: {a: diff(SELF, a, kind) for a in ARMS if is_net(a) and uses_notes(a)} for kind in "BN"}
res["S2a"] = {kind: {str(K): stats(per_world(ALLP, kind)[:, i] - per_world(best_net[str(K)], kind)[:, i]) for i, K in enumerate(KS)} for kind in "BN"}
res["S2b"] = {kind: diff(ALLP, "ridge on words | all past pooled, refitted", kind) for kind in "BN"}
res["S2c"] = {kind: {str(K): stats(per_world("ridge on words | all past pooled, refitted", kind)[:, i] - per_world(best_net[str(K)], kind)[:, i]) for i, K in enumerate(KS)} for kind in "BN"}
res["S3"] = {kind: dict(code_own=diff(f"{PC} | code fitted [6]", f"{CE} | code fitted [6]", kind),
                        layer_own=diff(f"{PL} | layer refitted [68]", f"{LE} | layer refitted [68]", kind),
                        layer_common=diff(f"{PL} | layer refitted [68]", f"{LE} (common setting) | layer refitted [68]", kind)) for kind in "BN"}
res["S4"] = {}
for kind in "BN":
    L, Cd = per_world(f"{PC} | layer refitted [68]", kind), per_world(f"{PC} | code fitted [6]", kind)
    firsts = [next((K for i, K in enumerate(KS) if L[w, i] > Cd[w, i]), None) for w in range(len(worlds))]
    res["S4"][kind] = dict(layer_minus_code=diff(f"{PC} | layer refitted [68]", f"{PC} | code fitted [6]", kind), first_K_layer_ahead=firsts,
                           code_K100=stats(Cd[:, -1]), code_gain_20_to_100=stats(Cd[:, -1] - Cd[:, KS.index(20)]),
                           random_ways=diff(f"{CE} | code fitted [6]", f"{CE} (random ways) | code fitted [6]", kind),
                           code_each_minus_one_answer=diff(f"{CE} | code fitted [6]", "one answer | layer refitted [68]", kind),
                           random_ways_minus_one_answer=diff(f"{CE} (random ways) | code fitted [6]", "one answer | layer refitted [68]", kind))

# ---------------------------------------------------------------- S5: who helps whom
same, other, hits = [], [], dict(writing_tradition=0, writing_style=0, together_tradition=0, together_style=0, agreement_style=0, n=0)
for w in worlds:
    past = F[w]["past"]
    s_w, o_w = [], []
    for j, s in enumerate(F[w]["shops"]["B"]):
        row = F[w]["single_source_counted_K0"]["B"][j]
        s_w += [row[i] for i, p in enumerate(past) if p["tradition"] == s["tradition"]]
        o_w += [row[i] for i, p in enumerate(past) if p["tradition"] != s["tradition"]]
        cw, ct, ca = past[s["closest_writing"]], past[s["closest_together"]], past[F[w]["closest_agreement_10_bags_B"][j]]
        hits["writing_tradition"] += cw["tradition"] == s["tradition"]; hits["writing_style"] += cw["style"] == s["style"]
        hits["together_tradition"] += ct["tradition"] == s["tradition"]; hits["together_style"] += ct["style"] == s["style"]
        hits["agreement_style"] += ca["style"] == s["style"]; hits["n"] += 1
    same.append(np.mean(s_w)); other.append(np.mean(o_w))
res["S5"] = dict(same_tradition=stats(same), other_traditions=stats(other), same_minus_other=stats(np.array(same) - np.array(other)),
                 hits={k: int(v) for k, v in hits.items()},
                 intervals={k: wilson(v, hits["n"]) for k, v in hits.items() if k != "n"},
                 closest_minus_all_counted={kind: diff("counted table | started from the closest writing", ALLP, kind) for kind in "BN"},
                 close_minus_all_counted={kind: diff("counted table | started from all past shops with close writing", ALLP, kind) for kind in "BN"},
                 closest_minus_all_ridge={kind: diff("ridge on words | closest writing, refitted", "ridge on words | all past pooled, refitted", kind) for kind in "BN"})
e4 = [w for w in worlds if "single_source_network" in F[w]]
if e4:
    w = e4[0]
    past = F[w]["past"]
    sc = F[w]["single_source_network"]["scores"]
    grid = {kind: [[sc[str(j)][kind][i][0] for j in range(len(past))] for i in range(6)] for kind in "BN"}
    sameN = [grid["B"][i][j] for i, s in enumerate(F[w]["shops"]["B"]) for j, p in enumerate(past) if p["tradition"] == s["tradition"]]
    othN = [grid["B"][i][j] for i, s in enumerate(F[w]["shops"]["B"]) for j, p in enumerate(past) if p["tradition"] != s["tradition"]]
    chosen = {str(K): float(np.mean([sc[str(s["closest_writing"])]["B"][i][k] for i, s in enumerate(F[w]["shops"]["B"])])) for k, K in enumerate((0, 5, 20))}
    best = {str(K): float(np.mean([max(sc[str(j)]["B"][i][k] for j in range(len(past))) for i in range(6)])) for k, K in enumerate((0, 5, 20))}
    res["E4"] = dict(world=w, zero_bag_grid=grid, same_tradition=dict(mean=float(np.mean(sameN)), low=float(min(sameN)), high=float(max(sameN))),
                     other_traditions=dict(mean=float(np.mean(othN)), low=float(min(othN)), high=float(max(othN))),
                     closest_writing_source=chosen, best_source_by_the_exam=best,
                     all_twelve={str(K): float(np.mean(F[w]["arms"]["one answer | layer refitted [68]"]["B"], 0)[KS.index(K)]) for K in (0, 5, 20)},
                     counted_grid=F[w]["single_source_counted_K0"], shops=F[w]["shops"]["B"], past=past)

# ---------------------------------------------------------------- S6: related or seen
notes = F[worlds[0]]["notes_dial"]["notes"]
res["S6"] = dict(notes=notes)
for kind in "BN":
    M = np.array([np.mean(F[w]["notes_dial"]["scores"][kind], 0) for w in worlds])
    res["S6"][f"notes_{kind}"] = dict(per_world=M.tolist(), median=np.median(M, 0).tolist(), with_200_minus_0=stats(M[:, -1] - M[:, 0]),
                                      steps=[stats(M[:, i + 1] - M[:, i]) for i in range(len(notes) - 1)])
cells = {}
for w in worlds:
    for r in F[w]["amount_dial"]:
        cells.setdefault((w, r["bags"], r["rho"]), []).append(r["counted"])
rhos, bags = (.25, .55, .90), (2000, 240, 60)
A = np.array([[[np.mean(cells[(w, b, r)]) for r in rhos] for b in bags] for w in worlds])     # (world, bags, rho)
res["S6"]["amount"] = dict(bags=list(bags), rho=list(rhos), median=np.median(A, 0).tolist(), per_world=A.tolist(),
                           bags_2000_minus_60=[stats(A[:, 0, j] - A[:, 2, j]) for j in range(3)],
                           rho_90_minus_25=[stats(A[:, i, 2] - A[:, i, 0]) for i in range(3)])
corr = {k: [] for k in ("counted~rho", "counted~closeness", "counted~covered", "network~rho", "network~closeness", "network~covered",
                        "self~rho", "self~closeness", "rho~closeness", "rho~covered", "closeness~covered")}
without, with_ = [], []
for w in worlds:
    R = F[w]["rho_shops"]
    col = lambda k: np.array([r[k] for r in R])
    names = dict(counted="counted", network="network", self="self_labelled", rho="rho", closeness="closeness", covered="covered")
    for k in corr:
        a, b = k.split("~")
        corr[k].append(spearman(col(names[a]), col(names[b])))
    without.append(float(col("counted_without_its_tradition").mean())); with_.append(float(col("counted").mean()))
res["S6"]["rank_correlations"] = {k: stats(v) for k, v in corr.items()}
res["S6"]["tradition_taken_out"] = dict(with_it=stats(with_), without_it=stats(without), difference=stats(np.array(with_) - np.array(without)))

# ---------------------------------------------------------------- controls
scr = [w for w in worlds if "scrambled" in F[w]["arms"][ALLP]]
if scr:
    res["scrambled"] = dict(worlds=scr, shops_per_world=len(F[scr[0]]["arms"][ALLP]["scrambled"]),
                            table={a: per_world(a, "scrambled", scr).tolist() for a in ARMS},
                            all_shops={a: np.mean([row for w in scr for row in F[w]["arms"][a]["scrambled"]], 0).tolist() for a in ARMS},
                            past_minus_own={str(K): [float(per_world(ALLP, "scrambled", scr)[i, k] - per_world(OWN, "scrambled", scr)[i, k]) for i in range(len(scr))]
                                            for k, K in enumerate(KS) if K})
for what, a, b in (("one-style", "code each | code fitted [6]", "one answer | layer refitted [68]"),
                   ("no-false-friends", "one answer | layer refitted [68]", "layer each | layer refitted [68]")):
    files = sorted(glob.glob(os.path.join(SRC, f"control_{what}_*.json")))
    if files:
        C = [json.load(open(p)) for p in files]
        d = np.array([np.mean(c[a], 0) - np.mean(c[b], 0) for c in C])            # (world, K = 0, 5, 20)
        res[f"control_{what}"] = dict(worlds=[c["world"] for c in C], K=C[0]["K"], first=a, second=b,
                                      first_level=[np.mean(c[a], 0).tolist() for c in C], second_level=[np.mean(c[b], 0).tolist() for c in C],
                                      difference_per_K=[stats(d[:, i]) for i in range(d.shape[1])], difference_mean_over_K=stats(d.mean(1)))
res["pulls_learned"] = {n: stats([F[w]["pulls_learned"][n] for w in worlds]) for n in ("practise layer", "practise code")}
res["processor_seconds"] = {str(w): F[w]["processor_seconds"] for w in worlds}
res["peak_memory_mb"] = {str(w): F[w]["peak_memory_mb"] for w in worlds}
json.dump(res, open(DEST, "w"), indent=1)

# ---------------------------------------------------------------- report
f3 = lambda v: "  -  " if v is None or (isinstance(v, float) and math.isnan(v)) else f"{v:.3f}"
print(f"final worlds {worlds}; median over worlds of the mean accuracy over six new shops")
for kind in "BN":
    print(f"\nSet {kind}" + " " * 62 + "".join(f"K={K:<5d}" for K in KS) + " first K at .99")
    for a in ARMS:
        t = res["table"][kind][a]
        print(f"{a[:66]:66s} " + " ".join(f3(v) for v in t["median"]) + f"   {t['first_K_at_99']}")
    print("limits:", {k: round(v["median"], 4) for k, v in res["limits"][kind].items()})


def line(name, d):
    out = []
    for K in KS:
        s = d.get(str(K))
        out.append("   -   " if s is None else f"{s['mean']:+.3f}{'*' if s['settled'] else ' '}{s['positive']}")
    print(f"{name[:58]:58s} " + " ".join(out))


print("\nPaired differences: mean over worlds, * = 95% t interval excludes 0, then worlds with a positive sign")
print("best without notes per K:", best_plain); print("best network per K:", best_net)
for kind in "BN":
    print(f"--- set {kind}")
    line("S1 self-labelled table - best arm without notes", res["S1"][kind])
    for a, d in res["S1_network_with_notes"][kind].items():
        line("   self-labelled table - " + a.split(" | ")[0] + " with notes", d)
    line("S2a counted from all past - best network", res["S2a"][kind])
    line("S2b counted from all past - pooled ridge", res["S2b"][kind])
    line("S2c pooled ridge - best network", res["S2c"][kind])
    line("S3 practise code - code each (code fitted)", res["S3"][kind]["code_own"])
    line("S3 practise layer - layer each (own best)", res["S3"][kind]["layer_own"])
    line("S3 practise layer - layer each (common setting)", res["S3"][kind]["layer_common"])
    line("S4 layer [68] - code [6], practised-code reader", res["S4"][kind]["layer_minus_code"])
    line("S4 code each - code each with random ways", res["S4"][kind]["random_ways"])
    line("   code each - one answer", res["S4"][kind]["code_each_minus_one_answer"])
    line("   random ways - one answer", res["S4"][kind]["random_ways_minus_one_answer"])
    print("   first K with layer ahead per world:", res["S4"][kind]["first_K_layer_ahead"], " code at K=100:", {k: round(v, 3) for k, v in res["S4"][kind]["code_K100"].items() if k in ("median", "low", "high")},
          " gain 20->100 median", round(res["S4"][kind]["code_gain_20_to_100"]["median"], 4))
    line("S5 counted: closest writing - all past", res["S5"]["closest_minus_all_counted"][kind])
    line("S5 counted: close writing - all past", res["S5"]["close_minus_all_counted"][kind])
    line("S5 ridge: closest writing - all past", res["S5"]["closest_minus_all_ridge"][kind])
print("\nS1 level at K=0:", {k: (round(v["median"], 4), round(v["low"], 4), round(v["high"], 4)) for k, v in res["S1_level_K0"].items()})
s5 = res["S5"]
print("S5 zero bags, counted table from one past shop: same tradition", f3(s5["same_tradition"]["median"]), "other", f3(s5["other_traditions"]["median"]),
      "difference", {k: (round(v, 3) if isinstance(v, float) else v) for k, v in s5["same_minus_other"].items() if k in ("mean", "ci", "positive")})
print("S5 hits of", s5["hits"]["n"], ":", s5["hits"], {k: [round(x, 3) for x in v] for k, v in s5["intervals"].items()})
if "E4" in res:
    e = res["E4"]
    print(f"E4 world {e['world']}: trained on one past shop, zero bags: same tradition {e['same_tradition']}, other {e['other_traditions']}")
    print("   closest-writing source", e["closest_writing_source"], " best source by the exam (a limit)", e["best_source_by_the_exam"], " all twelve, one answer", e["all_twelve"])
for kind in "BN":
    n = res["S6"][f"notes_{kind}"]
    print(f"S6 set {kind}, zero sorted bags, unsorted notes {notes}: median", [round(v, 4) for v in n["median"]],
          " 200 minus 0:", round(n["with_200_minus_0"]["mean"], 4), [round(x, 4) for x in n["with_200_minus_0"]["ci"]], n["with_200_minus_0"]["positive"])
a = res["S6"]["amount"]
print("S6 amount (rows bags 2000, 240, 60; columns rho .25 .55 .90), median:", np.round(a["median"], 3).tolist())
print("   2000 minus 60 at each rho:", [(round(s["mean"], 4), [round(x, 4) for x in s["ci"]], s["positive"]) for s in a["bags_2000_minus_60"]])
print("   rho .90 minus .25 at each amount:", [(round(s["mean"], 4), [round(x, 4) for x in s["ci"]]) for s in a["rho_90_minus_25"]])
print("S6 rank correlations, median over worlds:", {k: round(v["median"], 2) for k, v in res["S6"]["rank_correlations"].items()})
t = res["S6"]["tradition_taken_out"]
print("S6 tradition taken out (counted, zero bags): with", f3(t["with_it"]["median"]), "without", f3(t["without_it"]["median"]))
if "scrambled" in res:
    s = res["scrambled"]
    print(f"\nScrambled shops, worlds {s['worlds']}, {s['shops_per_world']} shops each; mean over all shops")
    for a_ in ARMS:
        print(f"{a_[:66]:66s} " + " ".join(f3(v) for v in s["all_shops"][a_]))
    print("counted from all past minus own bags, per world:", {K: [round(x, 3) for x in v] for K, v in s["past_minus_own"].items()})
for what in ("one-style", "no-false-friends"):
    if f"control_{what}" in res:
        c = res[f"control_{what}"]
        print(f"control {what}, worlds {c['worlds']}: {c['first']} minus {c['second']} at K {c['K']}:",
              [(round(s["mean"], 4), [round(x, 4) for x in s["ci"]], [round(x, 4) for x in s["values"]]) for s in c["difference_per_K"]])
print("pulls learned by practising:", {k: round(v["median"], 3) for k, v in res["pulls_learned"].items()})
print("processor seconds per final world:", {k: round(v, 1) for k, v in res["processor_seconds"].items()})
