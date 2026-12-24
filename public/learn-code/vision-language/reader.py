"""Frozen GPT-2 gets true sentences instead of a picture. No training."""

import os
import numpy as np, torch, scenes as S
from transformers import GPT2LMHeadModel, GPT2TokenizerFast

dev = "cuda" if torch.cuda.is_available() else "cpu"
tok = GPT2TokenizerFast.from_pretrained("gpt2")
gpt = GPT2LMHeadModel.from_pretrained("gpt2").to(dev).eval()
sp = S.splits()
te, tr = sp["test"], sp["train"]
Q = S.questions(te, 23)
enc = lambda s: tok(s)["input_ids"]


def placed(s):
    return " ".join(
        f"At the {S.CORNERS[o['corner']]} is a {S.NAMES[o['color']]} {S.SHAPES[o['shape']]}." for o in s["objects"]
    )


def plain(s):
    return "The picture shows" + S.caption(s)


def run(prompts):
    out = []
    for i in range(0, len(prompts), 50):
        t = [enc(p) for p in prompts[i : i + 50]]
        L = max(map(len, t))
        ids = torch.full((len(t), L), tok.eos_token_id, device=dev)
        for j, a in enumerate(t):
            ids[j, : len(a)] = torch.tensor(a)
        with torch.no_grad():
            h = gpt.transformer(ids).last_hidden_state[torch.arange(len(t)), torch.tensor([len(a) - 1 for a in t])]
            out.append(gpt.lm_head(h).cpu().numpy())
    return np.concatenate(out)


save = {}
rng = np.random.default_rng(41)
qt = S.questions(tr, 21)
for form, f, k4 in (("caption", plain, 0), ("places", placed, 0), ("places, 4 solved", placed, 4)):
    for kind in Q:
        if kind == "place" and form == "caption":
            continue  # the caption does not say where
        pr = []
        for s, x in zip(te, Q[kind]):
            ex = (
                "".join(
                    f"{f(tr[i])} {S.ask(kind, qt[kind][i])} {S.answer(tr[i], kind, qt[kind][i])}\n"
                    for i in rng.choice(len(tr), k4, replace=False)
                )
                if k4
                else ""
            )
            pr.append(f"{ex}{f(s)} {S.ask(kind, x)}")
        lg = run(pr)
        opts = [enc(" " + w)[0] for w in S.ALLOWED[kind]]
        y = np.array([enc(" " + S.answer(s, kind, x))[0] for s, x in zip(te, Q[kind])])
        a, b = lg.argmax(1), np.array(opts)[lg[:, opts].argmax(1)]
        save[f"{form}|{kind}|free"], save[f"{form}|{kind}|allowed"] = a.astype("int32"), b.astype("int32")
        print(
            form,
            "|",
            kind,
            "free %.3f allowed %.3f" % ((a == y).mean(), (b == y).mean()),
            "|",
            repr(pr[0][-150:]),
            "->",
            repr(tok.decode(a[0])),
            flush=True,
        )
os.makedirs("answers", exist_ok=True)
np.savez_compressed("answers/reader.npz", **save)
