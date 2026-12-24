"""Scores behind the lab "What is it reading?": six sentences, two sets of names, every legal ordered pair, one trained model.

The sentences were written for the lab. They are no test: they show single answers of run 0 with right labels.
"""
import json
import os

os.environ["HF_HUB_OFFLINE"] = os.environ["TRANSFORMERS_OFFLINE"] = "1"

import numpy as np
import torch
from transformers import AutoTokenizer

import fine_tune as F
import questions as Q
import worlds as W
from notes import find, tokens
from notes_to_facts import marked, pairs

NAMES = {"new": dict(A="Maya Chen", C="Cedar Labs", D="Northwind Bank", L="Porto"),
         "known": dict(A="Carla Marsh", C="Meadow Press", D="Northlight Paper", L="Bologna")}      # known facts: see KNOWN
KNOWN = [("A", "founded", "C"), ("A", "born_in", "L"), ("C", "acquired", "D")]
KIND = dict(A="person", C="company", D="company", L="city")
SENTENCES = [("{A} left {C} in {L} for a job at {D}.", [("A", "left", "C"), ("A", "works_for", "D")]),
             ("{A} founded {D} and sued {C}.", [("A", "founded", "D")]),
             ("{D} bought {C}, although {A} had voted against it.", [("D", "acquired", "C")]),
             ("{A}, who was born in {L}, now works for {C}.", [("A", "born_in", "L"), ("A", "works_for", "C")]),
             ("{A} never worked for {C}.", []),
             ("{A} gave a talk at {C} in {L}.", [])]

if __name__ == "__main__":
    facts = {(r["first"], r["second"]): set(r["facts"]) for r in Q.world("train") if not r["swapped"]}
    n = NAMES["known"]
    assert all(facts[n[a], n[b]] == {r} for a, r, b in KNOWN), "the known facts are not in training world 0"
    assert not any((NAMES["new"][a], NAMES["new"][b]) in facts for a in "ACDL" for b in "ACDL")
    torch.set_num_threads(4)
    rate = json.loads((Q.RUNS / "rate.json").read_text())["rate"]
    stem = Q.RUNS / f"right-{rate:g}-0"
    cut = Q.choose_cut(np.load(f"{stem}.npz")["dev"], Q.labels(Q.world("dev")))
    tok, model = AutoTokenizer.from_pretrained(F.NAME), F.Reader()
    model.load_state_dict({k: v.float() if v.is_floating_point() else v for k, v in torch.load(f"{stem}.pt", weights_only=True).items()})
    out = dict(cut=cut, names=NAMES, known=KNOWN, sentences=[])
    for text, said in SENTENCES:
        entry = dict(text=text, said=said, scores={})
        for which, names in NAMES.items():
            words = tokens(text.format(**names))
            spans = {(*find(words, names[s]), KIND[s]): s for s in KIND if "{" + s + "}" in text}
            ask = pairs(sorted(spans))
            p = F.answer(model, tok, [marked(words, a, b) for a, b in ask], "cpu")
            entry["scores"][which] = {spans[a] + spans[b]: {r: round(float(x), 3) for r, x in zip(W.RELATIONS, row) if W.TYPES[r] == (a[2], b[2])}
                                      for (a, b), row in zip(ask, p)}
            given = [(spans[a], r, spans[b]) for (a, b), row in zip(ask, p) for r, x in zip(W.RELATIONS, row) if W.TYPES[r] == (a[2], b[2]) and x >= cut]
            print(f"{which:6}{text}  stated {said}  given {given}")
        out["sentences"].append(entry)
    (Q.RUNS / "lab_scores.json").write_text(json.dumps(out), encoding="utf-8", newline="\n")
