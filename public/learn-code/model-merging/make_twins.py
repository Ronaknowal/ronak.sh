"""Make two GPT-2 checkpoints to test check_lineage.py against (uses only cached files).

gpt2-base   : the cached GPT-2 weights, saved again so all three use one file layout
gpt2-sports : the cached GPT-2 weights after 60 small optimizer steps on AG News sports headlines
gpt2-random : the same architecture and tokenizer with freshly initialised weights

Run:  python make_twins.py OUTPUT_DIR      (a GPU makes the fine-tune take under a minute)
"""
import os
import sys
from pathlib import Path

os.environ.setdefault("HF_HUB_OFFLINE", "1")
os.environ.setdefault("TRANSFORMERS_OFFLINE", "1")
import pandas as pd
import torch
from huggingface_hub import constants
from transformers import AutoTokenizer, GPT2Config, GPT2LMHeadModel

out = Path(sys.argv[1])
device = "cuda" if torch.cuda.is_available() else "cpu"
tok = AutoTokenizer.from_pretrained("gpt2")
tok.pad_token = tok.eos_token

snapshots = Path(constants.HF_HUB_CACHE) / "datasets--fancyzhx--ag_news" / "snapshots"
news = pd.read_parquet(next(snapshots.glob("*/data/train-00000-of-00001.parquet")))
texts = news[news.label == 1].text.head(480).tolist()          # label 1 is "Sports"

GPT2LMHeadModel.from_pretrained("gpt2").save_pretrained(out / "gpt2-base")
tok.save_pretrained(out / "gpt2-base")

torch.manual_seed(0)
model = GPT2LMHeadModel.from_pretrained("gpt2").to(device)
opt = torch.optim.AdamW(model.parameters(), lr=2e-5)
model.train()
for step in range(60):
    batch = tok(texts[step * 8:(step + 1) * 8], return_tensors="pt", padding=True, truncation=True,
                max_length=64).to(device)
    labels = batch.input_ids.masked_fill(batch.attention_mask == 0, -100)
    loss = model(**batch, labels=labels).loss
    loss.backward()
    opt.step()
    opt.zero_grad()
model.eval().to("cpu").save_pretrained(out / "gpt2-sports")
tok.save_pretrained(out / "gpt2-sports")

torch.manual_seed(0)
GPT2LMHeadModel(GPT2Config.from_pretrained("gpt2")).save_pretrained(out / "gpt2-random")
tok.save_pretrained(out / "gpt2-random")
print("saved gpt2-base, gpt2-sports and gpt2-random in", out)
