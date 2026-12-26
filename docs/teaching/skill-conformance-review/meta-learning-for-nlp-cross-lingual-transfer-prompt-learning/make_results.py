"""Write src/learn/data/nlp-meta-results.js from the programme folder's raw results. Full digits; the page rounds once.
Run from the repository root: python docs/teaching/skill-conformance-review/<topic>/make_results.py [output file]"""
import json, re, sys, glob, os

RUNS = "public/learn-code/nlp-meta/runs/"
DEST = sys.argv[1] if len(sys.argv) > 1 else "src/learn/data/nlp-meta-results.js"


def build():
    res = json.load(open(RUNS + "results.json"))
    K = res["K"]

    def brief(s):
        return None if s is None else dict(mean=s["mean"], median=s["median"], low=s["low"], high=s["high"],
                                           ci=s.get("ci"), positive=s.get("positive"), settled=s.get("settled"), n=s["n"], values=s["values"])

    def by_K(d):
        return {k: brief(v) for k, v in d.items()}

    out = dict(K=K, worlds=res["worlds"])
    out["table"] = {kind: {a: dict(median=t["median"], low=t["low"], high=t["high"], first99=t["first_K_at_99"])
                           for a, t in res["table"][kind].items()} for kind in "BN"}
    out["limits"] = {kind: {k: brief(v) for k, v in res["limits"][kind].items()} for kind in "BN"}
    out["best"] = dict(withoutNotes=res["best_without_notes"], network=res["best_network"])
    out["diffs"] = {
        "selfMinusBest": {k: by_K(res["S1"][k]) for k in "BN"},
        "selfMinusNetNotes": {k: {a: by_K(d) for a, d in res["S1_network_with_notes"][k].items()} for k in "BN"},
        "pastMinusNet": {k: by_K(res["S2a"][k]) for k in "BN"},
        "selfMinusPractiseLayerNotes": {k: by_K(res["S1_network_with_notes"][k]["practise layer | layer refitted on bags and self-labelled notes [68]"]) for k in "BN"},
        "pastMinusRidge": {k: by_K(res["S2b"][k]) for k in "BN"},
        "ridgeMinusNet": {k: by_K(res["S2c"][k]) for k in "BN"},
        "practiseCode": {k: by_K(res["S3"][k]["code_own"]) for k in "BN"},
        "practiseLayerOwn": {k: by_K(res["S3"][k]["layer_own"]) for k in "BN"},
        "practiseLayerCommon": {k: by_K(res["S3"][k]["layer_common"]) for k in "BN"},
        "layerMinusCode": {k: by_K(res["S4"][k]["layer_minus_code"]) for k in "BN"},
        "codeMinusRandom": {k: by_K(res["S4"][k]["random_ways"]) for k in "BN"},
        "codeMinusOne": {k: by_K(res["S4"][k]["code_each_minus_one_answer"]) for k in "BN"},
        "randomMinusOne": {k: by_K(res["S4"][k]["random_ways_minus_one_answer"]) for k in "BN"},
        "closestMinusAll": {k: by_K(res["S5"]["closest_minus_all_counted"][k]) for k in "BN"},
        "closeMinusAll": {k: by_K(res["S5"]["close_minus_all_counted"][k]) for k in "BN"},
        "ridgeClosestMinusAll": {k: by_K(res["S5"]["closest_minus_all_ridge"][k]) for k in "BN"},
    }
    out["selfLevel"] = {k: brief(v) for k, v in res["S1_level_K0"].items()}
    out["code"] = {k: dict(at100=brief(res["S4"][k]["code_K100"]), gain=brief(res["S4"][k]["code_gain_20_to_100"]),
                           firstLayerAhead=res["S4"][k]["first_K_layer_ahead"]) for k in "BN"}
    s5 = res["S5"]
    out["who"] = dict(same=brief(s5["same_tradition"]), other=brief(s5["other_traditions"]), gap=brief(s5["same_minus_other"]),
                      hits=s5["hits"], intervals=s5["intervals"])
    e = res["E4"]
    out["oneShop"] = dict(world=e["world"], same=e["same_tradition"], other=e["other_traditions"], closest=e["closest_writing_source"],
                          bestByExam=e["best_source_by_the_exam"], allTwelve=e["all_twelve"], network=e["zero_bag_grid"]["B"],
                          counted=e["counted_grid"]["B"],
                          shops=[dict(name=s["name"], tradition=s["tradition"], style=s["style"], rho=s["rho"], writing=s["writing"],
                                      together=s["together"], closestWriting=s["closest_writing"], closestTogether=s["closest_together"]) for s in e["shops"]],
                          past=e["past"])
    s6 = res["S6"]
    out["seen"] = dict(notes=s6["notes"],
                       B=dict(median=s6["notes_B"]["median"], gain=brief(s6["notes_B"]["with_200_minus_0"])),
                       N=dict(median=s6["notes_N"]["median"], gain=brief(s6["notes_N"]["with_200_minus_0"])),
                       bags=s6["amount"]["bags"], rho=s6["amount"]["rho"], amount=s6["amount"]["median"],
                       moreBags=[brief(s) for s in s6["amount"]["bags_2000_minus_60"]], closer=[brief(s) for s in s6["amount"]["rho_90_minus_25"]],
                       corr={k: brief(v) for k, v in s6["rank_correlations"].items()},
                       takenOut={k: brief(v) for k, v in s6["tradition_taken_out"].items()})
    sc = res["scrambled"]
    out["scrambled"] = dict(worlds=sc["worlds"], shops=sc["shops_per_world"], table=sc["all_shops"], pastMinusOwn=sc["past_minus_own"])
    out["controls"] = {}
    for key, name in (("control_one-style", "oneStyle"), ("control_no-false-friends", "noFalseFriends")):
        c = res[key]
        out["controls"][name] = dict(worlds=c["worlds"], K=c["K"], diff=[brief(s) for s in c["difference_per_K"]])
    out["pulls"] = {k: brief(v) for k, v in res["pulls_learned"].items()}
    out["seconds"] = res["processor_seconds"]
    out["memory"] = res["peak_memory_mb"]
    # the training search, read from what the search printed (tuning worlds only)
    search = {}
    for path in sorted(glob.glob(RUNS + "search_90*.stdout.txt")):
        world = re.search(r"search_(90\d)", path).group(1)
        for line in open(path, encoding="utf-8"):
            m = re.match(r"(.+?)\s+rate (\S+)\s+decay (\S+)\s+steps (\d+)\s+score (\S+)", line)
            if m:
                plan, rate, decay, steps, score = m.group(1).strip(), float(m.group(2)), float(m.group(3)), int(m.group(4)), float(m.group(5))
                search.setdefault(world, {}).setdefault(plan, []).append([rate, decay, steps, score])
    out["search"] = search
    out["trainSettings"] = json.load(open(RUNS + "train_settings.json"))
    out["fitSettings"] = json.load(open(RUNS + "fit_settings.json"))
    return out


def text():
    return "/* Written by make_results.py from public/learn-code/nlp-meta/runs/. Do not edit by hand. */\nexport const RESULTS = " + json.dumps(build(), separators=(",", ":")) + ";\n"


if __name__ == "__main__":
    open(DEST, "w", encoding="utf-8", newline="\n").write(text())
    print("written", DEST, os.path.getsize(DEST), "bytes")
