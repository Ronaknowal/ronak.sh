"""Score one finished bridge on the test scenes, once: python evaluate_bridge.py ARM LR SEED"""

import os, sys, json, numpy as np, torch

sys.argv = sys.argv[:4]
import train_bridge as T, scenes as S

os.makedirs("answers", exist_ok=True)
assert not os.path.exists(f"answers/test_{T.arm}_{T.lr:g}_{T.seed}.npz"), "this bridge has been scored"
te = S.splits()["test"]
Q = S.questions(te, 23)
n = len(te)
net = T.Bridge(T.arm).to(T.dev)
net.load_state_dict(torch.load(f"net_{T.arm}_{T.lr:g}_{T.seed}.pt"))
X = T.load("test")
rng = np.random.default_rng(31)
out = {}


def score(name, kind, who):
    lg = T.answers(net, X[who] if who is not None else X, [T.enc(S.ask(kind, x)) for x in Q[kind]])
    opts = [T.enc(" " + w)[0] for w in S.ALLOWED[kind]]
    out[f"{name}|{kind}|free"] = lg.argmax(1).astype("int32")
    out[f"{name}|{kind}|allowed"] = np.array(opts)[lg[:, opts].argmax(1)].astype("int32")


def other():  # a reordering that leaves no scene in place
    while True:
        p = rng.permutation(n)
        if (p != np.arange(n)).all():
            return p


for kind in Q:
    score("own", kind, None)
    for r in range(5):
        p = other()
        out[f"any{r}|{kind}|who"] = p.astype("int32")
        score(f"any{r}", kind, p)
        if kind != "presence":  # another scene in which the question still has an answer
            ok = [
                [j for j in rng.permutation(n)[:60] if j != i and S.answer(te[j], kind, Q[kind][i])][0]
                for i in range(n)
            ]
            out[f"keep{r}|{kind}|who"] = np.array(ok, "int32")
            score(f"keep{r}", kind, np.array(ok))
prompt = T.enc("Describe the picture:")
caps = []
stop = T.enc(".")[0]
with torch.no_grad():
    for i in range(0, n, 100):
        x = torch.cat(
            [
                net(torch.tensor(np.asarray(X[i : i + 100])).to(T.dev)),
                T.wte(torch.tensor([prompt] * len(X[i : i + 100]), device=T.dev)),
            ],
            1,
        )
        g = []
        for _ in range(24):
            w = T.gpt.lm_head(T.gpt.transformer(inputs_embeds=x).last_hidden_state[:, -1]).argmax(1)
            g.append(w)
            x = torch.cat([x, T.wte(w)[:, None]], 1)
        for row in torch.stack(g, 1).tolist():
            caps.append(T.tok.decode(row[: row.index(stop) + 1] if stop in row else row))
out["captions"] = np.array(caps)
np.savez_compressed("tmp_t.npz", **out)
os.replace("tmp_t.npz", f"answers/test_{T.arm}_{T.lr:g}_{T.seed}.npz")
for k in Q:
    y = np.array([T.enc(" " + S.answer(s, k, x))[0] for s, x in zip(te, Q[k])])
    print(k, "free", (out[f"own|{k}|free"] == y).mean(), "allowed", (out[f"own|{k}|allowed"] == y).mean())
print("captions exact", np.mean([c == S.caption(s) for c, s in zip(caps, te)]), caps[:3])
