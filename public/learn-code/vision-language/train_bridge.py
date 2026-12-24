"""Train one bridge: python train_bridge.py ARM LR SEED [pilot].  Frozen CLIP features in, frozen GPT-2 out."""

import os
import sys, time, json, math, numpy as np, torch, torch.nn.functional as F, scenes as S
from transformers import GPT2LMHeadModel, GPT2TokenizerFast

arm, lr, seed, pilot = sys.argv[1], float(sys.argv[2]), int(sys.argv[3]), len(sys.argv) > 4
STEPS, WARM, PER = (200 if pilot else int(json.load(open("plan.json"))["steps"])), 100, 16
HALVES = json.load(open("plan.json"))["halves"]
dev = "cuda" if torch.cuda.is_available() else "cpu"
tok = GPT2TokenizerFast.from_pretrained("gpt2")
gpt = GPT2LMHeadModel.from_pretrained("gpt2").to(dev).eval().requires_grad_(False)
wte = gpt.transformer.wte
enc = lambda s: tok(s)["input_ids"]
if pilot:
    tr = S.make_split(1000, 91, set())
    names = ("pilot", "pilot")
    va = tr[:200]
else:
    sp = S.splits()
    tr, va = sp["train"], sp["val"]
    names = ("train", "val")


class Bridge(torch.nn.Module):
    def __init__(self, arm):
        super().__init__()
        self.arm = arm
        d = 512 if arm == "pooled" else 768
        self.rows = {"pooled": 4, "patches": 49, "averaged": 1}[arm]
        self.map = torch.nn.Linear(d, 4 * 768 if arm == "pooled" else 768)
        torch.nn.init.normal_(self.map.weight, std=0.14 / math.sqrt(d))
        torch.nn.init.zeros_(self.map.bias)
        self.register_buffer("mean", torch.zeros(d))
        self.register_buffer("spread", torch.ones(d))

    def forward(self, x):  # pooled: (B,512)   others: (B,49,768)
        x = (x.float() - self.mean) / self.spread
        if self.arm == "averaged":
            x = x.mean(1, keepdim=True)  # averaged after standardising each number
        return self.map(x).view(len(x), self.rows, 768)


def load(name):
    return np.load(
        f"f_{name}_{'pooled' if arm == 'pooled' else 'patch'}.npy", mmap_mode=None if arm == "pooled" else "r"
    )


def batch(rows, texts):
    """texts: list of (prompt ids, answer ids). Returns inputs, and where the answer words are predicted."""
    L = max(len(p) + len(a) for p, a in texts)
    ids = torch.full((len(texts), L), tok.eos_token_id)
    b, pos, tgt = [], [], []
    for i, (p, a) in enumerate(texts):
        ids[i, : len(p) + len(a)] = torch.tensor(p + a)
        for j, t in enumerate(a):
            b.append(i)
            pos.append(rows.shape[1] + len(p) - 1 + j)
            tgt.append(t)
    x = torch.cat([rows, wte(ids.to(dev))], 1)
    return x, torch.tensor(b, device=dev), torch.tensor(pos, device=dev), torch.tensor(tgt, device=dev)


def answers(net, feats, texts, bs=100):
    """First word after each prompt: the best of all 50,257 tokens."""
    out = []
    with torch.no_grad():
        for i in range(0, len(texts), bs):
            x, b, p, _ = batch(
                net(torch.tensor(np.asarray(feats[i : i + bs])).to(dev)), [(t, [0]) for t in texts[i : i + bs]]
            )
            out.append(gpt.lm_head(gpt.transformer(inputs_embeds=x).last_hidden_state[b, p]).float().cpu().numpy())
    return np.concatenate(out)


if __name__ == "__main__":
    torch.manual_seed(seed)
    net = Bridge(arm).to(dev)
    feats = load(names[0])
    flat = feats.astype("float32") if arm == "pooled" else None
    if arm == "pooled":
        m, s = flat.mean(0), flat.std(0)
    else:
        sub = feats.shape[0]
        m = np.zeros(768)
        q = np.zeros(768)
        for i in range(0, sub, 500):
            z = feats[i : i + 500].astype("float64").reshape(-1, 768)
            m += z.sum(0)
            q += (z**2).sum(0)
        n = sub * 49
        m /= n
        s = np.sqrt(q / n - m**2)
    net.mean.copy_(torch.tensor(m))
    net.spread.copy_(torch.tensor(s))
    opt = torch.optim.AdamW(
        [{"params": [net.map.weight], "weight_decay": 0.01}, {"params": [net.map.bias], "weight_decay": 0.0}], lr=lr
    )
    sched = torch.optim.lr_scheduler.LambdaLR(
        opt,
        lambda t: min(1, (t + 1) / WARM)
        * (1 if t < WARM else 0.5 * (1 + math.cos(math.pi * (t - WARM) / (STEPS - WARM)))),
    )
    rng = np.random.default_rng(1000 + seed)
    cap = enc("Describe the picture:")
    hist = []
    t0 = time.time()
    for step in range(STEPS):
        idx = rng.integers(len(tr), size=4 * PER)
        texts = []
        for j, i in enumerate(idx):
            sc = tr[i]
            r = int(rng.integers(6))
            if j < PER:
                k, x = "color", sc["objects"][r % 3]["shape"]
            elif j < 2 * PER:
                k, x = "place", sc["objects"][r % 3]["corner"]
            elif j < 3 * PER:
                k, x = "presence", r
            else:
                texts.append((cap, enc(S.caption(sc))))
                continue
            texts.append((enc(S.ask(k, x)), enc(" " + S.answer(sc, k, x))))
        total = 0.0
        for h in range(HALVES):
            sel = list(range(h, 4 * PER, HALVES))
            f = torch.tensor(np.asarray(feats[idx[sel]])).to(dev)
            tx = [texts[j] for j in sel]
            x, b, p, y = batch(net(f), tx)
            ce = F.cross_entropy(
                gpt.lm_head(gpt.transformer(inputs_embeds=x).last_hidden_state[b, p]).float(), y, reduction="none"
            )
            w = torch.tensor([1 / len(a) for _, a in tx], device=dev)[b]  # every example counts the same
            loss = (ce * w).sum() / (4 * PER)
            loss.backward()
            total += loss.item()
        torch.nn.utils.clip_grad_norm_(net.parameters(), 1.0)
        opt.step()
        sched.step()
        opt.zero_grad()
        hist.append(total)
        if step % 100 == 0 or step == STEPS - 1:
            print(step, f"loss {np.mean(hist[-50:]):.3f}  {time.time()-t0:.0f}s", flush=True)
    res = {
        "arm": arm,
        "lr": lr,
        "seed": seed,
        "steps": STEPS,
        "loss": hist,
        "seconds": time.time() - t0,
        "peak_mb": torch.cuda.max_memory_reserved() / 2**20 if dev == "cuda" else 0,
    }
    if pilot:  # a later token must not change an earlier score
        x, b, p, y = batch(
            net(torch.tensor(np.asarray(feats[:2])).to(dev)), [(cap, enc(S.caption(tr[i]))) for i in (0, 1)]
        )
        with torch.no_grad():
            h1 = gpt.transformer(inputs_embeds=x).last_hidden_state
            x2 = x.clone()
            x2[:, -1] = wte.weight[1000]
            h2 = gpt.transformer(inputs_embeds=x2).last_hidden_state
        res["mask test"] = [float((h1[:, :-1] - h2[:, :-1]).abs().max()), float((h1[:, -1] - h2[:, -1]).abs().max())]
    else:
        vf = load("val")
        q = S.questions(va, 22)
        acc = {}
        for k in q:
            lg = answers(net, vf, [enc(S.ask(k, x)) for x in q[k]])
            g = lg.argmax(1)
            acc[k] = float(np.mean([int(g[i] == enc(" " + S.answer(va[i], k, q[k][i]))[0]) for i in range(len(va))]))
        res["val"] = acc
        res["val mean"] = float(np.mean(list(acc.values())))
        torch.save(net.state_dict(), "tmp.pt")
        os.replace("tmp.pt", f"net_{arm}_{lr:g}_{seed}.pt")
    json.dump(res, open(f"run_{arm}_{lr:g}_{seed}{'_pilot' if pilot else ''}.json", "w"))
    print({k: v for k, v in res.items() if k != "loss"})
