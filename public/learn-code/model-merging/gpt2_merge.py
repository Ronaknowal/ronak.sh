"""Fine-tune the cached GPT-2 twice (sports and science/technology headlines) and merge the two.

Run:  python gpt2_merge.py          (uses only cached files; a GPU makes it take a few minutes)
Score: mean next-token loss on held-out headlines from the AG News test split (lower is better).
Merge settings are chosen on a validation set of headlines that is disjoint from the test set.
GPU kernels are not bit-for-bit deterministic, so the last digits can differ between runs.
"""
import os
from pathlib import Path

os.environ.setdefault("HF_HUB_OFFLINE", "1")
os.environ.setdefault("TRANSFORMERS_OFFLINE", "1")
import pandas as pd
import torch
from huggingface_hub import constants
from transformers import AutoTokenizer, GPT2LMHeadModel
import merging as M

device = "cuda" if torch.cuda.is_available() else "cpu"
tok = AutoTokenizer.from_pretrained("gpt2")
tok.pad_token = tok.eos_token
snap = Path(constants.HF_HUB_CACHE) / "datasets--fancyzhx--ag_news" / "snapshots"
train_df = pd.read_parquet(next(snap.glob("*/data/train-00000-of-00001.parquet")))
test_df = pd.read_parquet(next(snap.glob("*/data/test-00000-of-00001.parquet")))
TOPICS = {"sports": 1, "sci/tech": 3}


def headlines(df, label, start, n):
    return df[df.label == label].text.drop_duplicates().iloc[start:start + n].tolist()


train_text = {t: headlines(train_df, l, 0, 960) for t, l in TOPICS.items()}
val_text = {t: headlines(test_df, l, 0, 150) for t, l in TOPICS.items()}
test_text = {t: headlines(test_df, l, 150, 300) for t, l in TOPICS.items()}
seen = {x for v in train_text.values() for x in v}
assert not any(x in seen for v in list(val_text.values()) + list(test_text.values()) for x in v)
assert not set(val_text["sports"] + val_text["sci/tech"]) & set(test_text["sports"] + test_text["sci/tech"])


def batches(texts, size=8):
    for i in range(0, len(texts), size):
        b = tok(texts[i:i + size], return_tensors="pt", padding=True, truncation=True, max_length=64).to(device)
        yield b, b.input_ids.masked_fill(b.attention_mask == 0, -100)


model = GPT2LMHeadModel.from_pretrained("gpt2").to(device)
base = {k: v.detach().cpu().clone() for k, v in model.state_dict().items()}


@torch.no_grad()
def score(state, texts):
    model.load_state_dict(state)
    model.eval()
    total = count = 0.0
    for b, labels in batches(texts):
        n = int((labels[:, 1:] != -100).sum())
        total += float(model(**b, labels=labels).loss) * n
        count += n
    return round(total / count, 4)


def fine_tune(texts, seed):
    torch.manual_seed(seed)
    model.load_state_dict(base)
    model.train()
    opt = torch.optim.AdamW(model.parameters(), lr=3e-5)
    for b, labels in batches(texts):
        model(**b, labels=labels).loss.backward()
        opt.step()
        opt.zero_grad()
    return {k: v.detach().cpu().clone() for k, v in model.state_dict().items()}


tuned = {t: fine_tune(train_text[t], seed) for seed, t in enumerate(TOPICS)}
S, T = tuned["sports"], tuned["sci/tech"]
both_val = lambda s: score(s, val_text["sports"]) + score(s, val_text["sci/tech"])
grid = [0.4, 0.6, 0.8, 1.0]
rows = {
    "base GPT-2": base,
    "fine-tune sports": S,
    "fine-tune sci/tech": T,
    "average": M.linear([S, T]),
    "task arithmetic": min(((f"lambda {l}", M.task_arithmetic(base, [S, T], l)) for l in grid),
                           key=lambda c: both_val(c[1])),
    "TIES": min(((f"keep {k}, lambda {l}", M.ties(base, [S, T], k, l)) for k in (0.2, 0.5)
                 for l in (1.0, 1.5, 2.0, 3.0)), key=lambda c: both_val(c[1])),
}
tau_s, tau_t = M.task_vector(base, S), M.task_vector(base, T)
print(f"task vectors: cosine {M.cosine(tau_s, tau_t):.4f}, "
      f"|tau| / |base| = {float(M.flat(tau_s).norm() / M.flat(base).norm()):.4f} (sports)")
print(f"{'model':22s} {'setting':21s} {'sports':>8s} {'sci/tech':>9s}  (test loss, lower is better)")
for name, row in rows.items():
    setting, state = row if isinstance(row, tuple) else ("", row)
    print(f"{name:22s} {setting:21s} {score(state, test_text['sports']):8.4f} {score(state, test_text['sci/tech']):9.4f}")
