"""python gpt2.py   GPT-2 small (124 million weights, must be fetched beforehand): does it learn from its prompt, and which heads repeat?"""
import json, os, random, sys, time
os.environ.update(HF_HUB_OFFLINE="1", TRANSFORMERS_OFFLINE="1")
import torch
from transformers import GPT2LMHeadModel, GPT2TokenizerFast
DEV = "cuda" if torch.cuda.is_available() else "cpu"; t0 = time.time(); TYPE = torch.float16 if DEV == "cuda" else torch.float32
if DEV == "cuda": torch.cuda.set_per_process_memory_fraction(.18)
tok = GPT2TokenizerFast.from_pretrained("gpt2"); net = GPT2LMHeadModel.from_pretrained("gpt2", dtype=TYPE, attn_implementation="eager").to(DEV).eval()
off, size, watch = {}, torch.zeros(12, 12), [False]
def hook(i):
    def f(mod, inp):
        B, T, _ = inp[0].shape; y = inp[0].reshape(B, T, 12, 64).clone()
        if watch[0]: size[i] += torch.einsum("bthd,hdk->bthk", (y - y.mean((0, 1))).float(), mod.weight.reshape(12, 64, 768).float()).pow(2).sum(-1).mean((0, 1)).sqrt().cpu()
        for h in off.get(i, ()): y[:, :, h] = y[:, :, h].mean((0, 1), keepdim=True)      # off = its average over prompts and places
        return (y.reshape(B, T, 768),)
    return f
for i, b in enumerate(net.transformer.h): b.attn.c_proj.register_forward_pre_hook(hook(i))
def words(seed, n):
    a = torch.randint(1000, 20000, (n, 50), generator=torch.Generator().manual_seed(seed)); return torch.cat([torch.full((n, 1), 50256), a, a], 1).to(DEV)
@torch.no_grad()
def repeat():
    x = words(1002, 64); L, R = [], []
    for i in range(0, 64, 4):
        z = x[i:i + 4]; g = net(z[:, :-1]).logits.float(); L.append(torch.nn.functional.cross_entropy(g.transpose(1, 2), z[:, 1:], reduction="none").cpu()); R.append((g.argmax(-1) == z[:, 1:]).cpu())
    l, r = torch.cat(L), torch.cat(R).float(); return dict(first=l[:, :50].mean().item(), second=l[:, 51:].mean().item(), right=r[:, 51:].mean().item())
with torch.no_grad():
    watch[0] = True; score = 0
    for i in range(4):
        at = net.transformer(words(1001, 16)[4 * i:4 * i + 4], output_attentions=True).attentions; score = score + torch.stack([a.float().diagonal(offset=-49, dim1=-2, dim2=-1)[..., 2:].mean((0, 2)).cpu() for a in at]) / 4; del at
    watch[0] = False
order = [(int(i) // 12, int(i) % 12) for i in score.flatten().argsort(descending=True)]; ban = set(order[:14]); large = [(int(i) // 12, int(i) % 12) for i in size.flatten().argsort(descending=True)]
cap = dict(l.split(":") for l in "France:Paris,Germany:Berlin,Italy:Rome,Spain:Madrid,Japan:Tokyo,Russia:Moscow,China:Beijing,Egypt:Cairo,Greece:Athens,Austria:Vienna,Poland:Warsaw,Ireland:Dublin,Turkey:Ankara,Iraq:Baghdad,Iran:Tehran,Syria:Damascus,Israel:Jerusalem,Lebanon:Beirut,Cuba:Havana,Peru:Lima,Chile:Santiago,Norway:Oslo,Sweden:Stockholm,Finland:Helsinki,Denmark:Copenhagen,Hungary:Budapest,Belgium:Brussels,Portugal:Lisbon,Canada:Ottawa,Ukraine:Kiev,Afghanistan:Kabul,Kenya:Nairobi".split(","))
one = {k: tok.encode(" " + v)[0] for k, v in cap.items() if len(tok.encode(" " + v)) == 1}; C = list(one)
made = [a + b for a in ("Brov", "Tal", "Quen", "Mor", "Zel", "Dru", "Vask", "Ork", "Lim", "Fen") for b in ("ia", "stan", "land", "ovia")]
def prompts(kind, n=400, k=6):
    r = random.Random(f"101 {kind}"); out = []
    for _ in range(n):
        c = r.sample(C, k + 1); names = r.sample(made, k) if kind == "new" else c[:k]; ans = r.sample([cap[v] for v in C], k) if kind == "new" else [cap[v] for v in c[:k]]; j = r.randrange(k); q = c[k] if kind == "usual" else names[j]
        t = u = ans[j] if kind == "new" else cap[q]
        if kind == "changed": t = r.choice([cap[v] for v in C if cap[v] not in ans]); ans[j] = t
        out.append(dict(names=names, ans=ans, ask=q, tonight=t, habit=u, text="".join(f"{a}: {b}\n" for a, b in zip(names, ans)) + f"{q}:"))
    return out
P = {k: prompts(k) for k in ("new", "usual", "changed")}; caps = torch.tensor([one[v] for v in C]).to(DEV); tok.pad_token = tok.eos_token; tok.padding_side = "left"
@torch.no_grad()
def ask():
    s = {}
    for k, p in P.items():
        g = []
        for i in range(0, len(p), 25):
            e = tok([q["text"] for q in p[i:i + 25]], return_tensors="pt", padding=True).to(DEV); h = net.transformer(**e, position_ids=(e.attention_mask.cumsum(1) - 1).clamp(min=0))[0][:, -1]
            g += [cap[C[j]] for j in (h @ net.lm_head.weight[caps].T).argmax(-1).tolist()]
        for name in ("tonight", "habit") if k == "changed" else ("tonight",): s[k if name == "tonight" and k != "changed" else name] = sum(a == q[name] for a, q in zip(g, p)) / len(p)
        s[k + " from list"] = sum(a in q["ans"] for a, q in zip(g, p)) / len(p)
    return s
rows = []
def row(name, heads):
    for l, h in heads: off.setdefault(l, []).append(h)
    r = dict(name=name, heads=heads, repeat=repeat(), prompts=ask()); off.clear(); rows.append(r); print(name.ljust(26), "repeats %.3f" % r["repeat"]["right"], {k: round(v, 3) for k, v in r["prompts"].items() if "list" not in k}, heads, flush=True)
copy = {k: sum((q["ans"][q["names"].index(q["ask"])] if q["ask"] in q["names"] else None) == q["tonight"] for q in p) / len(p) for k, p in P.items()}
print("heads by matching score", [(h, round(score[h].item(), 2)) for h in order[:14]]); print("copying rule", copy); row("nothing off", [])
for k in (4, 8) if "short" not in sys.argv else (4,):
    top = order[:k]; row(f"{k} matching heads off", top)
    for d in range(10 if k == 4 else 5):
        r = random.Random(f"{k} {d}"); c = []
        for l, _ in top: c.append((l, r.choice([h for h in range(12) if (l, h) not in ban and (l, h) not in c])))
        row(f"{k} others off, draw {d}", c)
    row(f"{k} large others off", [h for h in large if h not in ban and h[0] in {l for l, _ in top}][:k])
json.dump(dict(score=score.tolist(), size=size.tolist(), order=order[:14], copy=copy, rows=rows, example={k: p[0] for k, p in P.items()}, countries=len(C)), open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "runs", "gpt2.json"), "w"))
print("seconds", round(time.time() - t0), "GB", round(torch.cuda.max_memory_allocated() / 1e9, 2) if DEV == "cuda" else "")
