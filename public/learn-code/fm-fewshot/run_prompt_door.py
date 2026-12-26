"""The prompt door's finals: GPT-2 small, read-only, every note asked apart.

100 judge notes, drawn once before any score. Four draws of examples at twenty,
two at four, three orders of each. Question B and a second wording follow, so
that the lesson can say whether two people writing prompts for the same job
differ.

A line on GPT-2's own averaged states was planned too. It is only run with
`--line-on-states`: leaving one label out on 768 columns costs about a hundred
times what it costs on the phrase machine's 32, the run behind the lesson was
stopped when it reached that part, and runs/prompt.json records it as not run.
The saved runs/prompt.log therefore ends after the last prompt, and
runs/prompt.json holds exactly the scores that log prints.
"""
import json
import os
import sys
import time

import numpy as np
import torch

import tool_library as T
import doors as D
import prompt_door as P

HERE = os.path.dirname(os.path.abspath(__file__))
RUNS = os.path.join(HERE, "runs")
SEED, NJUDGE, ORDERS = 900, 100, 3
WORDING_TWO = ("Sort each tool returned to the library. Write repair or "
               "ready.\n")


def words(line):
    return (T.VOCAB[line[0]], T.VOCAB[line[1]])


def line_on_states(tok, model, pool, judge, school, y, out):
    """A line on GPT-2's own averaged states, on the same notes. Not run for the lesson."""
    states = {}
    for name, lines in (("pool", pool), ("judge", judge)):
        feats = []
        for start in range(0, len(lines), 32):
            chunk = lines[start:start + 32]
            ids = [tok(P.note_text(*words(l)))["input_ids"] for l in chunk]
            width = max(len(i) for i in ids)
            q = torch.tensor([i + [tok.eos_token_id] * (width - len(i))
                              for i in ids], dtype=torch.long)
            with torch.no_grad():
                h = model.transformer(q).last_hidden_state
            for i, idx in enumerate(ids):
                feats.append(h[i, :len(idx)].mean(0).numpy())
        states[name] = np.stack(feats)
    yp = {q: np.array([T.label_of(q, t, f, school) for t, f, _ in pool])
          for q in ("A", "B")}
    line = {}
    rng2 = np.random.default_rng(77)
    for q in ("A", "B"):
        for L in (20, 60):
            sc = []
            for _ in range(8):
                pick = rng2.permutation(len(pool))[:L]
                if yp[q][pick].min() == yp[q][pick].max():
                    continue
                p, _, _ = D.probe(states["pool"][pick], yp[q][pick], states["judge"])
                sc.append(float(np.mean(p == y[q])))
            line[f"{q}_{L}"] = round(float(np.mean(sc)), 4)
    out["line_on_states"] = line
    print("line on GPT-2's states:", line, flush=True)


def main():
    t0 = time.process_time()
    tok, model = P.load()
    print("loaded in", round(time.process_time() - t0, 1), "s", flush=True)
    pool, exam = T.split_lines(SEED)
    school = T.school_set(SEED)
    rng = np.random.default_rng(404)
    judge = [exam[i] for i in rng.permutation(len(exam))[:NJUDGE]]
    qtext = [words(l) for l in judge]
    y = {q: np.array([T.label_of(q, t, f, school) for t, f, _ in judge])
         for q in ("A", "B")}

    gap, gap2 = P.test_notes_kept_apart(tok, model, [], qtext[:4])
    print("TEST alone against last:", round(gap, 6), "| batching:", round(gap2, 6),
          flush=True)

    out = {"judge_notes": NJUDGE, "test_alone_vs_last": round(gap, 6)}
    s = P.score(tok, model, [], qtext)
    out["no_examples"] = {"A": round(float(np.mean((s > 0) == y["A"])), 4),
                          "share_repair": round(float(np.mean(s > 0)), 4)}
    print("no examples:", out["no_examples"], flush=True)

    def run(question, n_examples, draws, instruction=P.INSTRUCTION, tag=""):
        rows = []
        for d in range(draws):
            pick = rng.permutation(len(pool))[:n_examples]
            lab = [(T.VOCAB[pool[i][0]], T.VOCAB[pool[i][1]],
                    T.label_of(question, pool[i][0], pool[i][1], school))
                   for i in pick]
            scores = []
            for _ in range(ORDERS):
                shown = [lab[i] for i in rng.permutation(len(lab))]
                old = P.INSTRUCTION
                P.INSTRUCTION = instruction
                sc = P.score(tok, model, shown, qtext)
                P.INSTRUCTION = old
                scores.append((round(float(np.mean((sc > 0) == y[question])), 4),
                               round(float(np.mean(sc > 0)), 2)))
            rows.append(scores)
            print(f"  {question}{tag} {n_examples} examples, draw {d}: {scores}"
                  f"  [{round(time.process_time() - t0, 1)} s]", flush=True)
        return rows

    out["A_20"] = run("A", 20, 4)
    out["A_4"] = run("A", 4, 2)
    out["B_20"] = run("B", 20, 2)
    out["A_20_wording2"] = run("A", 20, 2, WORDING_TWO, tag=" (second wording)")

    if "--line-on-states" not in sys.argv:
        out["line_on_states"] = None
        out["line_on_states_note"] = (
            "stopped: a leave-one-out ridge on GPT-2's 768 columns costs about a "
            "hundred times one on the phrase machine's 32, which the plan had not "
            "counted. Not run, not estimated.")
    else:
        line_on_states(tok, model, pool, judge, school, y, out)

    out["seconds"] = round(time.process_time() - t0, 1)
    with open(os.path.join(RUNS, "prompt.json"), "w", encoding="utf-8") as fh:
        json.dump(out, fh, indent=1)
    print("TOTAL processor seconds", out["seconds"])


if __name__ == "__main__":
    main()
