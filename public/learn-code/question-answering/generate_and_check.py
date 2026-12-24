"""GPT-2 writes answers about the archive; three checks try to catch the wrong ones.

--generate runs GPT-2 (about 6 min on a small graphics card or CPU) and saves its answers.
Without it, the saved answers are checked. Usage: python generate_and_check.py --work FOLDER
"""
import argparse
import json
import os

import torch

from archive import ANSWERABLE, UNANSWERABLE, text
from score_answers import exact, normalise, token_f1
from train_reader import load, pick_device, predict, tokenizer

HERE = os.path.dirname(os.path.abspath(__file__))
SHOTS = [
    ("The bakery on Mill Lane was opened by Rosa Quint in 1951. It sells rye bread and closes on Mondays.", "Who opened the bakery?", "Rosa Quint"),
    ("The Elm Bridge was finished in 1822. It crosses the River Tarn near Oldbury and was paid for by a toll.", "Where is the Elm Bridge?", "near Oldbury"),
]
BAND = "The town band plays every Friday. Its leader, Owen Marsh, joined in 1990."
THIRD = {  # the prompts differ only in the question and answer of this last example
    "refuse a who": ("Who paid for the band's uniforms?", "not stated"),
    "refuse a where": ("Where does the band keep its drums?", "not stated"),
    "never refuse": ("Who leads the town band?", "Owen Marsh"),
}


def prompt(question, passage, third):
    def block(c, q, a):
        return (f"Passage: {c}\n" if passage else "") + f"Question: {q}\nAnswer:{a}"
    return "\n\n".join([block(c, q, " " + a) for c, q, a in SHOTS + [(BAND, *THIRD[third])]] + [block(passage, question, "")])


def generate(device):
    from transformers import AutoModelForCausalLM, AutoTokenizer
    tok, net = AutoTokenizer.from_pretrained("gpt2"), AutoModelForCausalLM.from_pretrained("gpt2").eval().to(device)

    @torch.no_grad()
    def ask(question, passage, third):
        x = tok(prompt(question, passage, third), return_tensors="pt").to(device)
        out = net.generate(**x, max_new_tokens=16, do_sample=False, pad_token_id=tok.eos_token_id)
        return tok.decode(out[0, x["input_ids"].shape[1]:]).split("\n")[0].strip()

    qs = [(q, text(p), a) for p, q, a in ANSWERABLE] + [(q, text(p), []) for p, q, _ in UNANSWERABLE]
    rows = []
    for q, c, a in qs:
        row = dict(question=q, accepted=a, without=ask(q, "", "refuse a who") if a else None)
        row.update({t: ask(q, c, t) for t in THIRD})
        rows.append(row)
    return rows


def refused(a):
    return "not stated" in a.lower()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--work", default="qa-work")
    ap.add_argument("--device", default="auto")
    ap.add_argument("--generate", action="store_true")
    args = ap.parse_args()
    device, path = pick_device(args.device), os.path.join(HERE, "gpt2_answers.json")
    if args.generate:
        json.dump(generate(device), open(path, "w", encoding="utf8"), indent=1)
    rows = json.load(open(path, encoding="utf8"))
    yes, no = [r for r in rows if r["accepted"]], [r for r in rows if not r["accepted"]]
    print(f"1. GPT-2, {len(yes)} questions with an answer and {len(no)} without")
    print("   prompt                        exact   mean F1   'not stated': answer exists / none exists")
    for key, label in [("without", "no passage")] + [(t, "passage; " + t) for t in THIRD]:
        e = sum(exact(r[key], r["accepted"]) for r in yes)
        f = sum(token_f1(r[key], r["accepted"]) for r in yes) / len(yes)
        tail = "" if key == "without" else f" / {sum(refused(r[key]) for r in no)} of {len(no)}"
        print(f"   {label:<30}{e:>4}{f:>10.3f}{sum(refused(r[key]) for r in yes):>10} of {len(yes)}{tail}")

    print("\n   refusals by first word of the question, answer exists")
    for t in ("refuse a who", "refuse a where"):
        who = [r for r in yes if r["question"].startswith("Who")]
        where = [r for r in yes if r["question"].startswith("Where")]
        print(f"   {t:<16} who {sum(refused(r[t]) for r in who)} of {len(who)}   where {sum(refused(r[t]) for r in where)} of {len(where)}")

    judged = os.path.join(HERE, "grades.json")
    if not os.path.exists(judged):
        return
    grades = json.load(open(judged, encoding="utf8"))  # question -> true if the answer is right, judged by reading the passage
    key = "refuse a who"
    said = [r for r in rows if not refused(r[key])]
    assert all(r["question"] in grades for r in said), "GPT-2 wrote different answers here; grade them again"
    net, tok = load(args.work, "full", 0, device), tokenizer()
    passage = {q: text(p) for p, q, _ in ANSWERABLE} | {q: text(p) for p, q, _ in UNANSWERABLE}
    again = predict(net, tok, [r["question"] for r in said], [passage[r["question"]] for r in said], maxlen=128)
    checks = {
        "exact match with the label": [bool(r["accepted"]) and bool(exact(r[key], r["accepted"])) for r in said],
        "answer string is in the passage": [f" {normalise(r[key])} " in f" {normalise(passage[r['question']])} " for r in said],
        "span reader agrees (F1 at least 0.5)": [token_f1(r[key], [g["answer"]]) >= 0.5 for r, g in zip(said, again)],
    }
    right = [grades[r["question"]] for r in said]
    print(f"\n2. The {len(said)} answers GPT-2 did not refuse; by reading, {sum(right)} are right")
    print("   check                                  passes   right ones passed   wrong ones passed")
    for k, v in checks.items():
        print(f"   {k:<40}{sum(v):>5}{sum(a and b for a, b in zip(v, right)):>12} of {sum(right)}{sum(a and not b for a, b in zip(v, right)):>14} of {len(right) - sum(right)}")


if __name__ == "__main__":
    main()
