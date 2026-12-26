"""Every number the lesson prints about the phrase machine.

Usage:
    python run_finals.py time            time one world and stop
    python run_finals.py train <seed> [rule|tossed] [n_notes] [share]
    python run_finals.py search          settings on world 900
    python run_finals.py finals <seed>   the doors, three questions
    python run_finals.py leak <seed>     the two answer pages
    python run_finals.py wording <seed>  words that mean nothing

One thread, NumPy and PyTorch on the processor, no graphics card and no
downloads: the world and the machine are built here from nothing.
"""
import json
import os
import sys
import time

import numpy as np
import torch

import tool_library as T
import doors as D

HERE = os.path.dirname(os.path.abspath(__file__))
RUNS = os.path.join(HERE, "runs")
os.makedirs(RUNS, exist_ok=True)

STEPS, BATCH, N_SEQ = 600, 64, 6000
LABEL_COUNTS = {"A": (4, 20, 60), "B": (20, 60), "C": (20,)}
DRAWS_PLAIN, DRAWS_TUNED = 40, 8
PLACES = ("last", "tool", "toolfault", "mean")
# settings frozen on world 900 by `search`; filled in from runs/settings.json
# Frozen on world 900 before any final world was opened, by `search` and then
# `search2`, which widened both lists because round one's winners sat at an
# edge. Every score along both lists is in runs/settings.json and
# runs/settings_round2.json. The second round was not a full grid: for the
# added part, 120 steps and rank 2 were not scored at rate .001.
SETTINGS = {"added": {"lr": 0.001, "steps": 60, "rank": 4},
            "whole": {"lr": 0.0001, "steps": 60}}


def machine_path(seed, kind="clean", n_notes=0, share=0.0):
    tag = kind if kind == "clean" else f"{kind}{n_notes}x{share:g}"
    return os.path.join(RUNS, f"machine_{tag}_{seed}_{STEPS}_{BATCH}_{N_SEQ}.pt")


def build(seed, kind="clean", n_notes=216, share=0.03):
    """Train one machine and save it under a name holding every setting."""
    pool, exam = T.split_lines(seed)
    leak = None
    if kind == "rule":
        leak = exam[:n_notes]
    elif kind == "tossed":
        leak = T.tossed(exam[:n_notes], seed)
    rows = T.corpus(100 + seed, N_SEQ, leaked=leak, leak_share=share)
    log = []
    model = T.pretrain(rows, seed, steps=STEPS, batch=BATCH, log=log)
    model.eval()
    path = machine_path(seed, kind, n_notes, share)
    torch.save(model.state_dict(), path)
    return model, log, path


def load(seed, kind="clean", n_notes=216, share=0.03):
    model = T.PhraseMachine()
    model.load_state_dict(torch.load(machine_path(seed, kind, n_notes, share)))
    model.eval()
    return model


def labels_for(question, lines, school):
    return np.array([T.label_of(question, t, f, school) for t, f, _ in lines])


def plain_doors(model, seed, rng):
    """Every door that needs no training, on 40 draws and three questions."""
    pool, exam = T.split_lines(seed)
    school = T.school_set(seed)
    sh_p, kd_p = D.ready_made_answers(model, pool)
    sh_e, kd_e = D.ready_made_answers(model, exam)
    keep = D.distinct_rules(np.concatenate([sh_p, sh_e]),
                           np.concatenate([kd_p, kd_e]))
    desc_p = {p: D.describe(model, pool, place=p) for p in PLACES}
    desc_e = {p: D.describe(model, exam, place=p) for p in PLACES}
    words_p, words_e = D.word_features(pool), D.word_features(exam)
    ans_p, ans_e = D.answer_features(sh_p, kd_p), D.answer_features(sh_e, kd_e)
    torch.manual_seed(seed + 7)
    raw = T.PhraseMachine()
    raw.eval()
    raw_p, raw_e = D.describe(raw, pool), D.describe(raw, exam)

    out = {}
    for q, counts in LABEL_COUNTS.items():
        yp, ye = labels_for(q, pool, school), labels_for(q, exam, school)
        believed = float(np.mean(D.apply_rule(D.BELIEVED, sh_e, kd_e) == ye))
        best = max(float(np.mean(D.apply_rule(D.ALL_RULES[i], sh_e, kd_e) == ye))
                   for i in keep)
        for L in counts:
            acc = {}
            for d in range(DRAWS_PLAIN):
                pick = rng.permutation(len(pool))[:L]
                ylab = yp[pick]
                if ylab.min() == ylab.max():
                    continue
                s, k = sh_p[pick], kd_p[pick]
                for tie in ("first", "any", "believed"):
                    r, _, nt = D.choose_rule(s, k, ylab, tie=tie, rng=rng,
                                             rules=keep)
                    acc.setdefault(f"rule_{tie}", []).append(
                        float(np.mean(D.apply_rule(r, sh_e, kd_e) == ye)))
                    if tie == "first":
                        acc.setdefault("tied", []).append(nt)
                for place in PLACES:
                    p, _, _ = D.probe(desc_p[place][pick], ylab, desc_e[place])
                    acc.setdefault(f"line_{place}", []).append(
                        float(np.mean(p == ye)))
                p, place, pen, _ = D.probe_over_places(
                    {pl: desc_p[pl][pick] for pl in PLACES}, ylab, desc_e)
                acc.setdefault("line_searched", []).append(float(np.mean(p == ye)))
                acc.setdefault("place_chosen", []).append(place)
                for name, xp, xe in (("words", words_p, words_e),
                                     ("answers", ans_p, ans_e),
                                     ("untrained", raw_p, raw_e)):
                    p, _, _ = D.probe(xp[pick], ylab, xe)
                    acc.setdefault(f"line_{name}", []).append(float(np.mean(p == ye)))
                acc.setdefault("nearest_words", []).append(
                    float(np.mean(D.nearest(words_p[pick], ylab, words_e) == ye)))
                acc.setdefault("nearest_desc", []).append(float(np.mean(
                    D.nearest(desc_p["tool"][pick], ylab, desc_e["tool"]) == ye)))
            row = {k: (round(float(np.mean(v)), 4) if k != "place_chosen"
                       else {pl: v.count(pl) for pl in PLACES})
                   for k, v in acc.items()}
            row.update(believed=round(believed, 4), best_rule=round(best, 4),
                       floor=round(float(max(ye.mean(), 1 - ye.mean())), 4),
                       draws=len(acc["rule_first"]))
            out[f"{q}_{L}"] = row
    return out


def tuned_doors(model, seed, rng):
    """The added part and the whole machine: one run per draw."""
    pool, exam = T.split_lines(seed)
    school = T.school_set(seed)
    out = {}
    for q in ("A", "B", "C"):
        for L in (4, 20):
            if L not in LABEL_COUNTS[q]:
                continue
            yp, ye = labels_for(q, pool, school), labels_for(q, exam, school)
            acc = {"added": [], "whole": []}
            for d in range(DRAWS_TUNED):
                pick = rng.permutation(len(pool))[:L]
                lab = [pool[i] for i in pick]
                ylab = yp[pick]
                if ylab.min() == ylab.max():
                    continue
                m, n_added = D.fit_added(model, lab, ylab, seed=seed + d,
                                         **{k: v for k, v in SETTINGS["added"].items()
                                            if k != "rank"},
                                         rank=SETTINGS["added"]["rank"])
                acc["added"].append(float(np.mean(D.answer(m, exam) == ye)))
                m, n_whole = D.fit_full(model, lab, ylab, seed=seed + d,
                                        **SETTINGS["whole"])
                acc["whole"].append(float(np.mean(D.answer(m, exam) == ye)))
            out[f"{q}_{L}"] = {k: round(float(np.mean(v)), 4) for k, v in acc.items()}
            out[f"{q}_{L}"]["draws"] = len(acc["added"])
    return out


def search(seed=900, draws=3):
    """Settings for the two trained doors, on the tuning world only.

    Chosen by the mean score over the draws at 20 labels on question A. The
    scores along every list are printed, so an edge winner is visible.
    """
    model = load(seed)
    pool, exam = T.split_lines(seed)
    school = T.school_set(seed)
    yp, ye = labels_for("A", pool, school), labels_for("A", exam, school)
    rng = np.random.default_rng(seed)
    picks = []
    while len(picks) < draws:
        pick = rng.permutation(len(pool))[:20]
        if yp[pick].min() != yp[pick].max():
            picks.append(pick)

    rows = {"added": {}, "whole": {}}
    for lr in (0.003, 0.01, 0.03, 0.1):
        for steps in (60, 120, 240):
            for rank in (1, 2, 4):
                sc = []
                for d, pick in enumerate(picks):
                    m, _ = D.fit_added(model, [pool[i] for i in pick], yp[pick],
                                       steps=steps, lr=lr, rank=rank, seed=seed + d)
                    sc.append(float(np.mean(D.answer(m, exam) == ye)))
                rows["added"][f"{lr}_{steps}_{rank}"] = round(float(np.mean(sc)), 4)
    for lr in (0.0001, 0.0003, 0.001, 0.003):
        for steps in (60, 120, 240):
            sc = []
            for d, pick in enumerate(picks):
                m, _ = D.fit_full(model, [pool[i] for i in pick], yp[pick],
                                  steps=steps, lr=lr, seed=seed + d)
                sc.append(float(np.mean(D.answer(m, exam) == ye)))
            rows["whole"][f"{lr}_{steps}"] = round(float(np.mean(sc)), 4)
    best = {k: max(v, key=v.get) for k, v in rows.items()}
    rows["chosen"] = best
    with open(os.path.join(RUNS, "settings.json"), "w", encoding="utf-8") as fh:
        json.dump(rows, fh, indent=1)
    return rows


def search_wider(seed=900, draws=3):
    """Round two, because round one's winners sat at the edge of their lists.

    Both trained doors wanted the smallest step and the fewest steps, so the
    lists are extended downwards -- for both doors, by the same rule -- until a
    winner is no longer at an edge or the extension reaches "do nothing".
    """
    model = load(seed)
    pool, exam = T.split_lines(seed)
    school = T.school_set(seed)
    yp, ye = labels_for("A", pool, school), labels_for("A", exam, school)
    rng = np.random.default_rng(seed)
    picks = []
    while len(picks) < draws:
        pick = rng.permutation(len(pool))[:20]
        if yp[pick].min() != yp[pick].max():
            picks.append(pick)

    rows = {"added": {}, "whole": {}}
    for lr in (0.0003, 0.001):
        for steps in (20, 40, 60):
            for rank in (4, 8):
                sc = []
                for d, pick in enumerate(picks):
                    m, _ = D.fit_added(model, [pool[i] for i in pick], yp[pick],
                                       steps=steps, lr=lr, rank=rank, seed=seed + d)
                    sc.append(float(np.mean(D.answer(m, exam) == ye)))
                rows["added"][f"{lr}_{steps}_{rank}"] = round(float(np.mean(sc)), 4)
    for lr in (0.00003, 0.0001):
        for steps in (20, 40, 60):
            sc = []
            for d, pick in enumerate(picks):
                m, _ = D.fit_full(model, [pool[i] for i in pick], yp[pick],
                                  steps=steps, lr=lr, seed=seed + d)
                sc.append(float(np.mean(D.answer(m, exam) == ye)))
            rows["whole"][f"{lr}_{steps}"] = round(float(np.mean(sc)), 4)
    with open(os.path.join(RUNS, "settings_round2.json"), "w",
              encoding="utf-8") as fh:
        json.dump(rows, fh, indent=1)
    return rows


def leak(seed, n_notes=216, share=0.03, draws=8):
    """Both kinds of answer page, scored on printed notes and on fresh ones.

    For the tossed page the printed notes are scored against the **tossed**
    answers and the labels are tossed too, or the numbers mean nothing; its
    fresh half is .500 by construction and is reported as showing nothing.
    """
    pool, exam = T.split_lines(seed)
    school = T.school_set(seed)
    fresh = pool[:200]
    out = {}
    for kind in ("clean", "rule", "tossed"):
        path = machine_path(seed, kind, n_notes, share) if kind != "clean" \
            else machine_path(seed)
        if not os.path.exists(path):
            continue
        model = T.PhraseMachine()
        model.load_state_dict(torch.load(path))
        model.eval()
        if kind == "tossed":
            printed = T.tossed(exam[:n_notes], seed)
            y_printed = np.array([y for _, _, y in printed])
            lines_printed = [(t, f, y) for t, f, y in printed]
            y_fresh = np.array([T.label_of("A", t, f, school) for t, f, _ in fresh])
        else:
            lines_printed = exam
            y_printed = labels_for("A", exam, school)
            y_fresh = labels_for("A", fresh, school)
        row = {"ask_printed": round(float(np.mean(
            D.answer(model, lines_printed) == y_printed)), 4),
            "ask_fresh": round(float(np.mean(D.answer(model, fresh) == y_fresh)), 4)}
        # a line and an added part with four and twenty labels drawn from the pool
        yp = labels_for("A", pool, school)
        rng = np.random.default_rng(seed * 31 + 7)
        desc_pool = D.describe(model, pool, place="last")
        desc_pr = D.describe(model, lines_printed, place="last")
        desc_fr = D.describe(model, fresh, place="last")
        for L in (4, 20):
            pr, fr, apr, afr = [], [], [], []
            for d in range(draws):
                pick = rng.permutation(len(pool))[:L]
                ylab = yp[pick]
                if ylab.min() == ylab.max():
                    continue
                p, _, _ = D.probe(desc_pool[pick], ylab, desc_pr)
                pr.append(float(np.mean(p == y_printed)))
                p, _, _ = D.probe(desc_pool[pick], ylab, desc_fr)
                fr.append(float(np.mean(p == y_fresh)))
                m, _ = D.fit_added(model, [pool[i] for i in pick], ylab,
                                   seed=seed + d, **SETTINGS["added"])
                apr.append(float(np.mean(D.answer(m, lines_printed) == y_printed)))
                afr.append(float(np.mean(D.answer(m, fresh) == y_fresh)))
            row[f"line_printed_{L}"] = round(float(np.mean(pr)), 4)
            row[f"line_fresh_{L}"] = round(float(np.mean(fr)), 4)
            row[f"added_printed_{L}"] = round(float(np.mean(apr)), 4)
            row[f"added_fresh_{L}"] = round(float(np.mean(afr)), 4)
        out[kind] = row
    return out


def main():
    job = sys.argv[1] if len(sys.argv) > 1 else "time"
    t0 = time.process_time()
    if job == "time":
        _, log, path = build(1)
        print("one world:", round(time.process_time() - t0, 1), "processor seconds")
        print("loss", log, "\nsaved", os.path.basename(path))
        return
    seed = int(sys.argv[2]) if len(sys.argv) > 2 else 900
    if job == "train":
        kind = sys.argv[3] if len(sys.argv) > 3 else "clean"
        n_notes = int(sys.argv[4]) if len(sys.argv) > 4 else 216
        share = float(sys.argv[5]) if len(sys.argv) > 5 else 0.03
        _, log, path = build(seed, kind, n_notes, share)
        print(json.dumps({"seed": seed, "kind": kind, "notes": n_notes,
                          "share": share, "loss": log,
                          "file": os.path.basename(path),
                          "seconds": round(time.process_time() - t0, 1)}))
        return
    if job == "search2":
        rows = search_wider(seed)
        for k in ("added", "whole"):
            v = rows[k]
            print(k, "best", max(v, key=v.get), max(v.values()),
                  "| scores:", json.dumps(v))
        print("round two took", round(time.process_time() - t0, 1), "seconds")
        return
    if job == "search":
        rows = search(seed)
        print(json.dumps(rows["chosen"]))
        for k in ("added", "whole"):
            v = rows[k]
            print(k, "best", max(v.values()), "worst", min(v.values()),
                  "| scores along the list:", json.dumps(v))
        print("search took", round(time.process_time() - t0, 1), "processor seconds")
        return
    if job == "finals":
        model = load(seed)
        rng = np.random.default_rng(seed * 17 + 5)
        res = {"plain": plain_doors(model, seed, rng)}
        print("  plain doors done,", round(time.process_time() - t0, 1), "s",
              flush=True)
        res["tuned"] = tuned_doors(model, seed, rng)
        res["seconds"] = round(time.process_time() - t0, 1)
        name = f"{job}_{seed}.json"
        with open(os.path.join(RUNS, name), "w", encoding="utf-8") as fh:
            json.dump(res, fh, indent=1)
        print(json.dumps(res["plain"].get("A_20", {})))
        print("wrote", name, res["seconds"], "processor seconds")
        return
    if job == "leak":
        n_notes = int(sys.argv[3]) if len(sys.argv) > 3 else 216
        share = float(sys.argv[4]) if len(sys.argv) > 4 else 0.03
        rows = leak(seed, n_notes, share)
        path = os.path.join(RUNS, f"leak_{seed}_{n_notes}x{share:g}.json")
        with open(path, "w", encoding="utf-8") as fh:
            json.dump(rows, fh, indent=1)
        print(json.dumps(rows))
        print("leak took", round(time.process_time() - t0, 1), "seconds")
        return
    if job == "wording":
        model = load(seed)
        pool, exam = T.split_lines(seed)
        base = D.ready_made_answers(model, exam)
        rows = {}
        for name, wrap in (("as in the record", (T.IDX["greenlane"], T.IDX["mon"])),
                           ("street and day swapped", (T.IDX["mon"], T.IDX["greenlane"])),
                           ("another street and day", (T.IDX["beckside"], T.IDX["sat"]))):
            sh, kd = D.ready_made_answers(model, exam, wrap=wrap)
            rows[name] = round(float(np.mean((sh == base[0]) & (kd == base[1]))), 4)
        print(json.dumps(rows))
        with open(os.path.join(RUNS, f"wording_{seed}.json"), "w",
                  encoding="utf-8") as fh:
            json.dump(rows, fh, indent=1)
        return
    raise SystemExit(f"unknown job {job}")


if __name__ == "__main__":
    main()
