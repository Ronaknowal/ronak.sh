"""From plain notes to facts: a tagger finds the names, the relation model reads every legal ordered pair. Where are facts lost?"""
import json
import os

os.environ.setdefault("OMP_NUM_THREADS", "4")
os.environ["HF_HUB_OFFLINE"] = os.environ["TRANSFORMERS_OFFLINE"] = "1"

import numpy as np
import torch
from transformers import AutoModelForTokenClassification, AutoTokenizer

import fine_tune as F
import questions as Q
import score_facts as S
import worlds as W
from notes import load_notes

KIND = {"PER": "person", "ORG": "company", "LOC": "city", "MISC": "other"}


def tagger(sentences):
    """Label of the first piece of each word, joined into spans as in B-I-O tags."""
    name = "dslim/bert-base-NER"
    tok, model = AutoTokenizer.from_pretrained(name), AutoModelForTokenClassification.from_pretrained(name).eval()
    out = []
    for words in sentences:
        batch = tok(words, is_split_into_words=True, return_tensors="pt")
        with torch.no_grad():
            best = model(**batch).logits[0].argmax(-1).tolist()
        tags = ["O"] * len(words)
        for i, w in reversed(list(enumerate(batch.word_ids()))):
            if w is not None:
                tags[w] = model.config.id2label[best[i]]
        spans = []
        for i, t in enumerate(tags):
            if t == "O":
                continue
            kind = KIND[t[2:]]
            if t[0] == "I" and spans and spans[-1][1] == i and spans[-1][2] == kind:
                spans[-1][1] = i + 1
            else:
                spans.append([i, i + 1, kind])
        out.append([tuple(s) for s in spans])
    return out


def pairs(spans):
    return [(a, b) for a in spans for b in spans if a != b and (a[2], b[2]) in W.TYPE_PAIRS]


def join(words):
    text = " ".join(words)
    for mark in (",", ".", ";", ":", "'"):
        text = text.replace(f" {mark}", mark)
    return text.replace("' s ", "'s ")


def marked(words, a, b):
    out = []
    for i, w in enumerate(words):
        if i == a[0]:
            out.append(f"@ * {a[2]} *")
        if i == b[0]:
            out.append(f"# ^ {b[2]} ^")
        out.append(w)
        if i == a[1] - 1:
            out.append("@")
        if i == b[1] - 1:
            out.append("#")
    return join(out)


def read(model, cut, tok, sentences, spans, device):
    """Facts given for every legal ordered pair of the sentence."""
    ask = [(i, a, b) for i, s in enumerate(spans) for a, b in pairs(s)]
    p = F.answer(model, tok, [marked(sentences[i], a, b) for i, a, b in ask], device)
    return [((i, a, r, b)) for (i, a, b), row in zip(ask, p) for r, x in zip(W.RELATIONS, row) if W.TYPES[r] == (a[2], b[2]) and x >= cut]


if __name__ == "__main__":
    device = "cuda" if torch.cuda.is_available() else "cpu"
    if device == "cuda":
        torch.cuda.set_per_process_memory_fraction(0.6)
    torch.set_num_threads(4)
    notes = [n for n in load_notes() if n["id"].startswith("N")]
    rows = [(n["id"], s) for n in notes for s in n["sentences"]]
    words = [s["words"] for _, s in rows]
    right = [(i, a, r, b) for i, (_, s) in enumerate(rows) for a, r, b in s["facts"]]
    true = [s["spans"] for _, s in rows]
    found = tagger(words)
    ends = [{x[:2]: x[2] for x in s} for s in found]
    typed = [[(a, b, e[a, b]) for a, b, _ in t if (a, b) in e] for t, e in zip(true, ends)]          # right spans, predicted types

    names = [(i, x) for i, t in enumerate(true) for x in t]
    good, same = sum(x[:2] in ends[i] for i, x in names), sum(ends[i].get(x[:2]) == x[2] for i, x in names)
    print(f"{len(notes)} notes, {len(rows)} sentences, {len(names)} names, {len(right)} facts")
    print(f"tagger: {sum(map(len, found))} spans, {good} names with the right ends, {same} of them with the right type")
    wrong = [(rows[i][0], " ".join(words[i][x[0]:x[1]]), ends[i].get(x[:2], "ends")) for i, x in names if ends[i].get(x[:2]) != x[2]]
    print("names lost:", "; ".join(f"{n} {w} ({k})" for n, w, k in wrong))

    rate = json.loads((Q.RUNS / "rate.json").read_text())["rate"]
    tok, dev = AutoTokenizer.from_pretrained(F.NAME), Q.world("dev")
    save, stages, given = [], [], {k: [] for k in ("right spans and types", "right spans, predicted types", "nothing put in")}
    for run in range(3):
        stem = Q.RUNS / f"right-{rate:g}-{run}"
        cut = Q.choose_cut(np.load(f"{stem}.npz")["dev"], Q.labels(dev))
        model = F.Reader()
        model.load_state_dict({k: v.float() if v.is_floating_point() else v for k, v in torch.load(f"{stem}.pt", weights_only=True).items()})
        model.to(device)
        for name, spans in zip(given, (true, typed, found)):
            facts = read(model, cut, tok, words, spans, device)
            given[name].append(facts)
        by_pair = set(given["nothing put in"][-1])
        lost = dict(kept=0, span=0, type=0, relation=0)
        for i, a, r, b in right:
            stage = "span" if not (a[:2] in ends[i] and b[:2] in ends[i]) else "type" if (ends[i][a[:2]], ends[i][b[:2]]) != (a[2], b[2]) else \
                    "kept" if (i, a, r, b) in by_pair else "relation"
            lost[stage] += 1
        stages.append(lost)
        save.append(dict(run=run, cut=cut, facts={k: [[i, list(a), r, list(b)] for i, a, r, b in v[-1]] for k, v in given.items()}))
    rng = np.random.default_rng(7)
    note = np.array([[n["id"] for n in notes].index(rows[i][0]) for i in range(len(rows))])
    take = np.stack([np.bincount(rng.integers(len(notes), size=len(notes)), minlength=len(notes)) for _ in range(10000)])
    print(f"\n{'mean of three runs':32}{'given':>7}{'right':>7}{'stated':>8}   F1")
    for strict in (False, True):
        for name, runs in given.items():
            c, boot = [], []
            for facts in runs:
                per = np.zeros((len(notes), 3))
                a, b = {S.key(f, strict) for f in right}, {S.key(f, strict) for f in facts}
                for k in b:
                    per[note[k[0]], 1] += 1
                    per[note[k[0]], 0] += k in a
                for k in a:
                    per[note[k[0]], 2] += 1
                c.append(per.sum(0))
                t = take @ per
                boot.append(2 * t[:, 0] / np.maximum(t[:, 1] + t[:, 2], 1))
            m, lo, hi = np.mean(c, 0), *np.percentile(np.mean(boot, 0), (2.5, 97.5))
            print(f"{name + (', strict' if strict else ''):32}{m[1]:7.1f}{m[0]:7.1f}{m[2]:8.0f}   {np.mean([2 * x[0] / (x[1] + x[2]) for x in c]):.2f} [{lo:.2f}, {hi:.2f}]")
    print("\nwhere the facts go, nothing put in:", "; ".join(f"run {k}: " + ", ".join(f"{s} {n}" for s, n in d.items()) for k, d in enumerate(stages)))
    print("\nright spans, run 0: facts missed and false facts")
    a, b = set(right), set(given["right spans and types"][0])
    show = lambda f: f"{rows[f[0]][0]} {f[2]} ({' '.join(words[f[0]][slice(*f[1][:2])])}, {' '.join(words[f[0]][slice(*f[3][:2])])})"
    print("  missed:", "; ".join(map(show, sorted(a - b))) or "none")
    print("  false: ", "; ".join(map(show, sorted(b - a))) or "none")
    F.save(Q.RUNS / "notes.json", lambda p: p.write_text(json.dumps(dict(found=[[list(x) for x in s] for s in found], runs=save))))
