"""Small checks on the saved machines: forward passes only, nothing trained.

    python side_checks.py

Three things the lesson states and the finals did not save:

1. how well each machine answers its own two questions on the judge set, and
   what a machine of the same shape that was never trained answers;
2. the rule door again on the very same draws as the finals (the draws are
   replayed from the same seed), to see what happens when the tied rule
   "nearest the believed rule" is itself tied: the finals take the first of
   the equally near, here the equally near are also averaged;
3. the tossed answer page, compared like with like: the clean machine scored
   against the same tossed answers on the same printed notes, and fresh notes
   split by kind of fault.

Written and run after the finals; nothing in the finals was chosen or changed
on its results.

Writes runs/side_checks.json.
"""
import json
import os
import sys
import time

import numpy as np
import torch

import tool_library as T
import doors as D
import run_finals as R

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
KINDS = ["elec", "edge", "body", "cosm"]


def own_answers(model, lines):
    sh, kd = D.ready_made_answers(model, lines)
    true_sh = np.array([T.group_of("shelf", t, f) for t, f, _ in lines])
    true_kd = np.array([T.group_of("kind", t, f) for t, f, _ in lines])
    return (round(float(np.mean(sh == true_sh)), 4),
            round(float(np.mean(kd == true_kd)), 4))


def replay_rules(seed):
    """The rule door on the draws of `run_finals.py finals <seed>`."""
    model = R.load(seed)
    pool, exam = T.split_lines(seed)
    school = T.school_set(seed)
    sh_p, kd_p = D.ready_made_answers(model, pool)
    sh_e, kd_e = D.ready_made_answers(model, exam)
    keep = D.distinct_rules(np.concatenate([sh_p, sh_e]),
                           np.concatenate([kd_p, kd_e]))
    rules = [D.ALL_RULES[i] for i in keep]
    rng = np.random.default_rng(seed * 17 + 5)
    out = {"distinct_rules": len(keep)}
    for q, counts in R.LABEL_COUNTS.items():
        yp, ye = R.labels_for(q, pool, school), R.labels_for(q, exam, school)
        judge = np.array([float(np.mean(D.apply_rule(r, sh_e, kd_e) == ye))
                          for r in rules])
        believed = float(np.mean(D.apply_rule(D.BELIEVED, sh_e, kd_e) == ye))
        for L in counts:
            acc = {"first": [], "any": [], "believed": [], "believed_averaged": [],
                   "near_tied": [], "tied": []}
            for d in range(R.DRAWS_PLAIN):
                pick = rng.permutation(len(pool))[:L]
                ylab = yp[pick]
                if ylab.min() == ylab.max():
                    continue
                s, k = sh_p[pick], kd_p[pick]
                for tie in ("first", "any", "believed"):
                    r, _, nt = D.choose_rule(s, k, ylab, tie=tie, rng=rng, rules=keep)
                    acc[tie].append(float(np.mean(D.apply_rule(r, sh_e, kd_e) == ye)))
                sc = np.array([float(np.mean(D.apply_rule(r, s, k) == ylab))
                               for r in rules])
                top = np.flatnonzero(sc >= sc.max() - 1e-12)
                dist = np.array([sum(1 for a, b in zip(rules[i], D.BELIEVED) if a != b)
                                 for i in top])
                near = top[dist == dist.min()]
                acc["believed_averaged"].append(float(judge[near].mean()))
                acc["near_tied"].append(int(len(near)))
                acc["tied"].append(int(len(top)))
            n = len(acc["first"])
            out[f"{q}_{L}"] = {
                "draws": n,
                "rule_first": round(float(np.mean(acc["first"])), 4),
                "rule_any": round(float(np.mean(acc["any"])), 4),
                "rule_believed": round(float(np.mean(acc["believed"])), 4),
                "rule_believed_averaged": round(float(np.mean(acc["believed_averaged"])), 4),
                "tied": round(float(np.mean(acc["tied"])), 4),
                "draws_where_nearest_is_tied": int(sum(1 for v in acc["near_tied"] if v > 1)),
                "believed_alone": round(believed, 4),
                "share_first_below_believed_alone": round(float(np.mean(
                    np.array(acc["first"]) < believed - 1e-9)), 4),
                "share_believed_below_believed_alone": round(float(np.mean(
                    np.array(acc["believed"]) < believed - 1e-9)), 4),
            }
    return out


def tossed_like_with_like(seed=900, n_notes=54, share=0.12):
    pool, exam = T.split_lines(seed)
    school = T.school_set(seed)
    printed = T.tossed(exam[:n_notes], seed)
    y_tossed = np.array([y for _, _, y in printed])
    y_true = np.array([T.label_of("A", t, f, school) for t, f, _ in printed])
    fresh = pool[:200]
    y_fresh = np.array([T.label_of("A", t, f, school) for t, f, _ in fresh])
    kind_fresh = np.array([T.group_of("kind", t, f) for t, f, _ in fresh])
    out = {"printed_notes": n_notes,
           "kinds_of_fault_among_the_printed": sorted({T.KIND[f] for _, f, _ in printed}),
           "tossed_answers_equal_to_the_true_ones": round(float(np.mean(y_tossed == y_true)), 4),
           "share_of_tossed_answers_saying_repair": round(float(y_tossed.mean()), 4),
           "fresh_notes": len(fresh),
           "fresh_true_repair_share": round(float(y_fresh.mean()), 4),
           "fresh_by_kind_count": {KINDS[k]: int((kind_fresh == k).sum()) for k in range(4)}}
    for name, model in (("clean", R.load(seed)),
                        ("tossed", R.load(seed, "tossed", n_notes, share))):
        a_pr = D.answer(model, printed)
        a_fr = D.answer(model, fresh)
        out[name] = {
            "printed_against_tossed_answers": round(float(np.mean(a_pr == y_tossed)), 4),
            "printed_against_true_answers": round(float(np.mean(a_pr == y_true)), 4),
            "fresh_against_true_answers": round(float(np.mean(a_fr == y_fresh)), 4),
            "fresh_share_answered_repair": round(float(a_fr.mean()), 4),
            "fresh_by_kind": {KINDS[k]: round(float(np.mean(
                a_fr[kind_fresh == k] == y_fresh[kind_fresh == k])), 4)
                for k in range(4) if (kind_fresh == k).any()},
        }
    return out


def main():
    t0 = time.process_time()
    out = {"own_answers": {}, "rules_replayed": {}}
    for seed in (900, 1, 2, 3):
        pool, exam = T.split_lines(seed)
        trained = own_answers(R.load(seed), exam)
        torch.manual_seed(seed + 7)
        raw = T.PhraseMachine()
        raw.eval()
        out["own_answers"][str(seed)] = {"trained": trained,
                                         "untrained": own_answers(raw, exam)}
        print("world", seed, "shelf and kind right, trained", trained,
              "untrained", out["own_answers"][str(seed)]["untrained"], flush=True)
    for seed in (1, 2, 3):
        out["rules_replayed"][str(seed)] = replay_rules(seed)
        row = out["rules_replayed"][str(seed)]["A_4"]
        print("world", seed, "rule door at four labels:", json.dumps(row), flush=True)
    out["tossed"] = tossed_like_with_like()
    print("tossed page:", json.dumps(out["tossed"]), flush=True)
    out["seconds"] = round(time.process_time() - t0, 1)
    with open(os.path.join(HERE, "runs", "side_checks.json"), "w",
              encoding="utf-8", newline="\n") as fh:
        json.dump(out, fh, indent=1)
    print("side checks took", out["seconds"], "processor seconds")


if __name__ == "__main__":
    main()
